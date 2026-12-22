// Identical shaders on the phone and in the print (movie) renderer.
export const sheetVertex = `
uniform vec2 view;
out vec2 st;
void main() {
    vec2 q = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
    st = vec2(300., 533.3333) + .5 * q * view * vec2(1.,-1.);
    gl_Position = vec4(q,0.,1.);
}`;

export const sheetFragment = `
uniform sampler2D rag;
in vec2 st;
out vec4 color;

float pulp(vec2 p) {
    return texture(rag, p / 1024.).r - .5;
}
void main() {
    vec2 p = st * 2.15;
    float fleck = pulp(p);
    float tooth = fleck - pulp(p + vec2(.75,1.1));
    mat2 turn = mat2(.80,.60,-.60,.80);
    float flock = pulp(turn * p * .46) + .54*pulp(p*.171);
    float wash = .35*pulp(p*.061) + .4*pulp(turn * p * .023) + .67*pulp(p*.009);
    float fibres = .60 * fleck + tooth*.55 + flock*.42;
    vec2 q = (st-vec2(243.,413.)) / vec2(470.,716.);
    vec3 paper = vec3(.966,.945,.893);
    paper += vec3(.107,.123,.145)*fibres + vec3(.067,.089,.116)*wash;
    paper -= vec3(.018,.023,.027)*smoothstep(.12,1.32,length(q));
    color = vec4(paper,1.);
}`;

export const nibVertex = `
layout(location=0) in vec4 line;   // Animated contacts in the drawing
layout(location=1) in vec4 box;    // Rectangle on the frisket
layout(location=2) in vec4 nib;    // Corresponding contacts in that rectangle
layout(location=3) in vec4 paint;  // Width, flex, ink load, seed
uniform vec2 view;
out vec2 uv;
out vec2 st;
flat out vec2 variation;
void main() {
    // Subdivide along both paper axes; displacement vanishes at the contacts.
    int id = gl_VertexID;
    int i = id / 6;
    int v = id - 6*i;
    vec2 cell = vec2(i % 12,i / 12);
    vec2 corner = vec2(v==1 || v==4 || v==5 ? 1.:0.,
                       v==2 || v==3 || v==5 ? 1.:0.);
    vec2 pix = (cell+corner)*(box.zw/12.);
    vec2 k = nib.zw - nib.xy;
    vec2 d = pix - nib.xy;
    vec2 along = vec2(dot(k,d),k.x*d.y-k.y*d.x)/dot(k,k);
    vec2 t = line.zw - line.xy;
    float flex = paint.y * sin(clamp(along.x,0.,1.)*3.14159265);
    st = line.xy + along.x*t + (along.y*paint.x + flex) * vec2(-t.y,t.x);
    uv = (box.xy + pix) / 1024.;
    variation = paint.zw;
    vec2 q = (st - vec2(300.,533.3333)) * vec2(2.,-2.) / view;
    gl_Position = vec4(q,0.,1.);
}`;

export const nibFragment = `
uniform sampler2D rag;
uniform sampler2D atlas;
in vec2 uv;
in vec2 st;
flat in vec2 variation;
out vec4 color;

void main() {
    vec2 p = st / 1024.;
    float tooth = texture(rag,p * 2.15).r-.5;
    float puddle = texture(rag,uv * 1.19 + variation.y).r-.5;
    vec2 wobble = vec2(tooth,texture(rag,p.yx * 1.86).r-.5) * 1.30
                + vec2(puddle,texture(rag,p * .68).r-.5) * 1.45;
    vec3 tap = texture(atlas,uv + wobble / 1024.).rgb;
    float a = tap.r;
    vec2 pigment = tap.gb / max(.04,a);
    float load = .145*pigment.x + .079*pigment.y + variation.x;
    float dry = (.53+pigment.x) * (.124*tooth + .135*puddle);
    float rim = (1.-a)*.065;
    vec3 soot = vec3(.043,.048,.065) + load*vec3(.99,.94,.96) + dry + rim;
    float opacity = smoothstep(.014,.985,a);
    color = vec4(soot * opacity, opacity);
}`;
