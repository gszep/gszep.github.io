// Cache the air segment *after* refraction through the front wall. Moving
// pepper can be traced against this segment without retracing the glass.
uniform mat3 toView;
uniform mat2 roll;
in vec2 uv;
layout(location=0) out vec4 emptyMill;
layout(location=1) out vec4 entrance;
layout(location=2) out vec4 ray;
layout(location=3) out vec4 glints;

const float IOR=1.515;
const vec3 centre=vec3(0,72,0);

float glass(vec3 p){
  float r=length(p.xz);
  if(p.y>97. && p.y<130. && r>16.){
    // Ten broad optical flutes, deeper at the equator. Deform the actual
    // surface, not only its normals: two rays can exit on different lobes.
    // The fluted head drives the burr. The barrel and bridge stay put.
    float c=cos(twist),s=sin(twist);
    vec2 a=mat2(c,-s,s,c)*p.xz/r;
    vec2 a2=vec2(a.x*a.x-a.y*a.y,2.*a.x*a.y);
    float c5=a.x*(4.*a2.x*a2.x-2.*a2.x-1.);
    float groove=1.-min(1.,c5*c5);
    float band=smoothstep(97.,106.,p.y)*(1.-smoothstep(120.,130.,p.y));
    // Keep the circular inner bore shared with the collision shader.
    r+=1.46*groove*(.64+.36*groove)*band*smoothstep(16.,24.,r);
  }
  float d=wallDistance(vec2(r,p.y));
  return max(d,max(r-30.6,max(-p.y,p.y-130.1)));
}
vec3 normalAt(vec3 p){
  vec2 e=vec2(.105,0.);
  return normalize(vec3(glass(p+e.xyy)-glass(p-e.xyy),
                        glass(p+e.yxy)-glass(p-e.yxy),
                        glass(p+e.yyx)-glass(p-e.yyx)));
}
vec2 cylinder(vec3 p,vec3 d,float radius){
  float a=dot(d.xz,d.xz);
  if(a<1e-10)return length(p.xz)<radius?vec2(-1e4,1e4):vec2(1e4,-1e4);
  float b=dot(p.xz,d.xz);
  float h=b*b-a*(dot(p.xz,p.xz)-radius*radius);
  if(h<0.)return vec2(1000.,-1000.);
  return (-b+vec2(-1.,1.)*sqrt(h))/a;
}
// Bound axial rays too: looking straight into the foot, a ray may never
// intersect the sides of the cylinder.
vec2 bounds(vec3 p,vec3 d,float radius,float low,float high){
  vec2 span=cylinder(p,d,radius);
  if(abs(d.y)<.00001)return p.y<low || p.y>high?vec2(1.,-1.):span;
  vec2 caps=(vec2(low,high)-p.y)/d.y;
  return vec2(max(span.x,min(caps.x,caps.y)),min(span.y,max(caps.x,caps.y)));
}
// Return the closest opaque stop on this segment: drive rod, adjusting
// ball, its washer or the grinder under the floor of the pepper reservoir.
float hardware(vec3 p,vec3 d,out int kind){
  float t=1000.;
  kind=0;
  vec3 b=p-vec3(0.,135.3,0.);
  float s=dot(b,d), h=s*s-dot(b,b)+7.25*7.25;
  if(h>0. && -s-sqrt(h)>.001){t=-s-sqrt(h);kind=1;}
  float rod=cylinder(p,d,SHAFT).x;
  float y=p.y+rod*d.y;
  if(rod>.001 && rod<t && y>4. && y<136.){t=rod;kind=2;}
  float washer=cylinder(p,d,6.25).x;
  y=p.y+washer*d.y;
  if(washer>.001 && washer<t && y>129.8 && y<130.65){t=washer;kind=4;}
  if(p.y<=BOTTOM || d.y<0.){
    vec2 span=bounds(p,d,INSERT+.04,FACE-.04,BOTTOM+.04);
    float at=max(.001,span.x);
    for(int i=0;i<40 && at<min(t,span.y);i++){
      float gap=grinder(p+at*d);
      if(gap<.008){kind=3;return at;}
      at+=gap*.68;
    }
  }
  return t;
}
vec3 metal(vec3 p,vec3 d,int kind){
  vec3 n=normalize(vec3(p.x,0.,p.z));
  if(kind==1)n=normalize(p-vec3(0,135.3,0));
  vec3 bounce=toView*reflect(d,n);
  vec3 c=reflection(bounce,kind==1?1.1:2.3);
  if(kind==1){
    c=mix(c,vec3(.09,.049,.034),.4*(1.-smoothstep(-.73,-.38,bounce.y)));
    return .76*c+vec3(.016,.013,.012);
  }
  float brushing=random(vec2(floor(p.y*18.),.71));
  return .56*(c*.64+vec3(.24,.21,.19))*(.86+.23*brushing);
}
float fresnel(float cosI,float cosT,float eta){
  float rs=(eta*cosI-cosT)/(eta*cosI+cosT);
  float rp=(cosI-eta*cosT)/(cosI+eta*cosT);
  return (rs*rs+rp*rp)*.5;
}
void main(){
  emptyMill=vec4(0);entrance=vec4(0);ray=vec4(0);glints=vec4(0);
  vec3 p=centre+transpose(toView)*vec3(0,0,LENS);
  vec3 d=transpose(toView)*normalize(vec3(roll*((uv-.5)*FRAME),-LENS));
  vec2 span=bounds(p,d,31.5,-.5,143.);
  if(span.x>span.y)return;
  p+=d*max(0.,span.x);
  bool inside=false, hit=false;
  vec3 value=vec3(0), weight=vec3(1);
  for(int step=0;step<9;step++){
    int kind;
    float stop=hardware(p,d,kind);
    float limit=min(stop,bounds(p,d,32.,-1.,144.).y);
    float t=0.;
    bool surface=false;
    for(int k=0;k<72;k++){
      vec3 q=p+d*t;
      float gap=(inside?-1.:1.)*glass(q);
      if(gap<.009){
        // Refine crossings after the minimum stride past a grazing flute.
        if(gap<-.009)t+=gap;
        surface=true;break;
      }
      t+=max(step==0?.13:.035,gap*(q.y>97. && q.y<130.?.78:.97));
      if(t>=limit)break;
    }
    if(!surface)t=limit;
    if(inside){
      // Beer–Lambert attenuation in mm. The long paths in the thick flutes
      // and foot pick up more colour than the thin reservoir wall.
      vec3 transmittance=exp(-vec3(.0032,.0026,.003)*t);
      value+=weight*(1.-transmittance)*vec3(.27,.25,.25);
      weight*=transmittance;
    }else if(entrance.w==0. && p.y>=BOTTOM-.1 && p.y<=TOP+.1 && length(p.xz)<RADIUS+.1){
      entrance=vec4(p,t);
      ray=vec4(d,weight.r);
      glints=vec4(value,weight.g);
      emptyMill.a=weight.b;
    }
    p+=d*t;
    if(!surface){
      if(kind!=0 && stop<=limit){
        value+=weight*(kind==3?porcelain(p,d,toView):metal(p,d,kind));
        hit=true;
      }
      else if(hit)value+=weight*scene(toView*(p-centre),toView*d);
      weight=vec3(0);
      break;
    }
    hit=true;
    vec3 n=normalAt(p);
    if(dot(d,n)>0.)n=-n;
    float eta=inside?IOR:1./IOR;
    vec3 pass=refract(d,n,eta), bounce=reflect(d,n);
    if(dot(pass,pass)<.5){
      // Total internal reflection: keep the ray inside the glass.
      d=bounce;
      p+=n*.027;
    }else{
      float F=fresnel(-dot(n,d),-dot(n,pass),eta);
      value+=weight*F*reflection(toView*bounce,inside?1.8:.8);
      weight*=1.-F;
      inside=!inside;
      d=pass;
      p-=n*.027;
    }
  }
  if(!hit)return;
  value+=weight*photo(toView*d,3.);
  emptyMill.rgb=value;
  if(entrance.w==0.)emptyMill.a=1.;
}
