// The camera is above the downstream end of the reach. Cast first to
// the water, then along the refracted ray into the relief of the gravel.
uniform sampler2D surface,relief,gravel,canopy;
in vec2 uv;
out vec4 colour;

float level(vec2 p){return at(surface,p).r;}
float bed(vec2 p){
  return -depthOf(textureLod(relief,origin+p/GRID,0.).r);
}
vec2 slope(vec2 p){
  const float r=1.04;
  return vec2(level(p+r*X)-level(p-r*X),level(p+r*Y)-level(p-r*Y))/(2.*r);
}
vec3 trees(vec3 d){
  vec2 tex=vec2(.52+atan(d.x,-d.y)*.15915494,acos(clamp(d.z,-1.,1.))*.31830989);
  vec3 encoded=textureLod(canopy,tex,1.55).rgb;
  vec3 env=(exp2(encoded*16.)-1.)/32.;
  // Soft blue daylight through the overhanging leaves.
  vec3 sky=vec3(.72,.90,1.06);
  return min(vec3(40.),env*vec3(.92,1.,1.12)*1.85)+sky*.16;
}
float fresnel(float c){
  float t=sqrt(1.-(1.-c*c)/sq(1.333));
  return .5*(sq((c-1.333*t)/(c+1.333*t))+sq((1.333*c-t)/(1.333*c+t)));
}

void main(){
  vec2 screen=vec2(uv.x,1.-uv.y);
  vec2 local=plane(screen);
  vec2 p=(local+CENTRE-origin)*GRID;
  vec3 eye=normalize(vec3(-local.x,.9-local.y,1.2));
  vec2 contact=p+level(p)*eye.xy/eye.z;
  float z=level(contact);
  vec2 grad=slope(contact);
  vec3 normal=normalize(vec3(-grad,1.));
  vec3 into=refract(-eye,normal,1./1.333);
  vec2 run=into.xy/max(.25,-into.z);
  // Keep the near intersection when a ray grazes a taller adjacent stone.
  float distance=0.;
  for(int i=0;i<6;i++){
    float gap=z-distance-bed(contact+run*distance);
    distance=max(.02,distance+gap*.68);
  }
  vec2 rock=origin+(contact+run*distance)/GRID;
  vec3 albedo=texture(gravel,rock,-.28).rgb;
  albedo=max(vec3(.0),albedo*1.18-.18*dot(albedo,vec3(.30,.57,.13)));
  vec3 diffuse=albedo*albedo;
  // Approximate the area of a refracted pencil of sunlight at the bed.
  // Small footprints concentrate light. Clamp the gain at a fold.
  vec2 light=vec2(.38,.21)+.29*grad;
  vec2 a=dFdx(light),b=dFdy(light),x=dFdx(p),y=dFdy(p);
  mat2 rays=mat2(x+a*distance,y+b*distance);
  float focus=abs(determinant(mat2(x,y)))/max(.0001,abs(determinant(rays)));
  float caustic=clamp(focus,.28,3.);
  float veil=1.-exp(-.014*distance);
  diffuse*=vec3(1.14,1.10,1.08)*mix(1.,caustic,.56);
  diffuse*=exp(-distance*vec3(.038,.019,.011));
  diffuse+=vec3(.068,.133,.151)*veil;

  vec3 r=reflect(-eye,normal);
  vec3 env=trees(r);
  // A broad patch of open sky and the much smaller solar image.
  vec3 sun=normalize(vec3(-.28,-.77,.62));
  float h=max(0.,1.-dot(r,sun));
  env+=vec3(1.,.93,.79)*(4.*exp(-80.*h)+80.*exp(-2250.*h));
  float F=fresnel(clamp(dot(normal,eye),.0001,1.));
  vec3 radiance=mix(diffuse,env,F);
  radiance*=1.-.39*dot(uv-.5,uv-.5);
  // Soft roll-off retains the detail in wet highlights.
  vec3 mapped=radiance/(.81+max(vec3(0.),radiance-.39));
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5;
  colour=vec4(sqrt(mapped)+grain*.009,1.);
}
