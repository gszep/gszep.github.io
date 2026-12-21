// One texel per bite. Select a grain touching the intake, preferring the
// cutting circle. The number already eaten is the next free row of flakes.
uniform highp sampler2D positions;
out vec4 meal;
void main(){
  float closest=100.,size=0.;
  int chosen=-1,eaten=0;
  for(int j=0;j<ROWS;j++)for(int i=0;i<COLS;i++){
    vec4 p=texelFetch(positions,ivec2(i,j),0);
    if(p.w<=0.){eaten++;continue;}
    float gap=p.y-p.w-BOTTOM;
    if(gap>2.6)continue;
    float cost=gap+.38*abs(length(p.xz)-9.5);
    if(cost<closest){closest=cost;chosen=j*COLS+i;size=p.w;}
  }
  meal=vec4(float(chosen),float(eaten),size,0.);
}
