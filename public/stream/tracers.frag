// Tiny air pockets act as natural tracers. The GPU follows the same
// face velocities as the film. A few pairs drift off a shoal together.
uniform sampler2D water,parcels;
uniform float dt,time;
uniform bool start;
out vec4 next;
float hash(float x){return fract(4375.25*sin(x));}
void main(){
  float k=gl_FragCoord.x;
  vec4 bubble=texelFetch(parcels,ivec2(gl_FragCoord.xy),0);
  vec2 p=bubble.xy;
  float age=bubble.z+dt;
  if(start || age>1. || any(lessThan(p,vec2(0))) || any(greaterThan(p,dims))){
    float seed=floor(k*.5)*1.618+floor(time*8.)*.78;
    vec2 xy=vec2(hash(seed),hash(seed+29.1));
    p=(plane(xy)+CENTRE-origin)*GRID+vec2(hash(k+42.),hash(k+12.))*3.;
    age=start?hash(k+7.2):0.;
    bubble.w=pow(hash(1.73*k+seed),3.);
  }else{
    vec2 v=at(water,p).xy;
    p+=at(water,p+v*dt*72.).xy*dt*144.;
  }
  next=vec4(p,age,bubble.w);
}
