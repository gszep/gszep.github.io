uniform sampler2D object;
uniform vec2 windowSize, centre;
uniform float scale;
uniform mat2 roll;
in vec2 uv;
out vec4 colour;
void main(){
  vec2 film=(uv-.5)*windowSize/scale-centre;
  vec2 st=transpose(roll)*film/FRAME+.5;
  // Average subpixel reflections in the glass lip and the fluted edge.
  vec2 tap=.32*max(fwidth(st),1./vec2(textureSize(object,0)));
  vec4 mill=.25*(texture(object,st+tap)+texture(object,st-tap)
                +texture(object,st+vec2(tap.x,-tap.y))+texture(object,st+vec2(-tap.x,tap.y)));
  if(any(greaterThan(abs(st-.5),vec2(.5))))mill=vec4(0);
  vec3 c=mill.rgb;
  if(mill.a<1.){
    vec3 d=normalize(vec3(film,-LENS));
    c+=filmic(scene(vec3(0,0,LENS),d))*(1.-mill.a);
  }
  float grain=(random(gl_FragCoord.xy)-.5)*.022;
  colour=vec4(c*(1.-.56*dot(uv-.5,uv-.5))+grain,1.);
}
