uniform sampler2D object;
uniform vec2 windowSize, centre;
uniform float scale;
uniform mat2 roll;
in vec2 uv;
out vec4 colour;
void main(){
  vec2 film=(uv-.5)*windowSize/scale;
  vec2 st=transpose(roll)*(film-centre)/FRAME+.5;
  vec4 mill=texture(object,clamp(st,0.,1.));
  if(any(greaterThan(abs(st-.5),vec2(.5))))mill=vec4(0);
  vec3 c=mill.rgb;
  if(mill.a<1.){
    vec3 d=normalize(vec3(film,-LENS));
    c+=filmic(scene(vec3(0,0,LENS),d))*(1.-mill.a);
  }
  float grain=(random(gl_FragCoord.xy)-.5)*.022;
  colour=vec4(c*(1.-.56*dot(uv-.5,uv-.5))+grain,1.);
}
