// One signed volume flux per face. Both cells use the same face velocity
// and the surface elevation on its upstream side.
uniform sampler2D velocity,channel;
out vec4 water;
float flux(float speed,float h,float a,float b){
  return speed*clamp(h+(speed>0.?a:b),.08,9.6);
}
void main(){
  vec2 p=gl_FragCoord.xy;
  vec4 c=at(velocity,p),l=at(velocity,p-X),t=at(velocity,p-Y);
  vec4 h=at(channel,p);
  float change=flux(l.x,at(channel,p-X).y,l.z,c.z)
              +flux(t.y,at(channel,p-Y).z,t.z,c.z)
              -flux(c.x,h.y,c.z,at(velocity,p+X).z)
              -flux(c.y,h.z,c.z,at(velocity,p+Y).z);
  // A permeable margin damps outgoing disturbances outside the picture.
  float z=(c.z+change)*(.995-.35*border(p));
  water=vec4(c.xy,clamp(z,max(-2.25,.09-h.x),2.85),c.w);
}
