/* The material of the page: one liquid metal for everything, cold and silver until somebody touches it. */

const HEAD = `#version 300 es
precision highp float;`;

/** Screen in units: 2 of height, the middle at 0,0. */
const SCREEN = `uniform vec2 res;uniform float U,t;uniform sampler2D heat;
vec2 here(){return (gl_FragCoord.xy-.5*res)/U;}
float warmth(){return texture(heat,gl_FragCoord.xy/res).r;}`;

/** A white studio with dark flags: what makes silver look like silver. Each channel sees it a hair apart. */
const STUDIO = `
vec3 ramp(vec3 a){vec3 v=mix(vec3(.13),vec3(.60),smoothstep(-1.05,-.42,a));v=mix(v,vec3(.99),smoothstep(-.42,.02,a));v=mix(v,vec3(.24),smoothstep(.06,.25,a));v=mix(v,vec3(.40),smoothstep(.25,.44,a));v=mix(v,vec3(1.04),smoothstep(.46,.60,a));return mix(v,vec3(.72),smoothstep(.85,1.25,a));}
vec3 studio(vec3 r,float s){float a=r.y*.86+r.x*.36+.10*sin(r.x*2.7+t*.31+s)+.055*sin(r.y*4.6-t*.43+r.x*3.1+s*2.);vec3 v=ramp(a+vec3(-.016,0.,.02));
  float b=smoothstep(.16,.05,abs(r.x+.46+.05*sin(t*.4+s)))*smoothstep(.30,.16,abs(r.y-.40));return min(mix(v,vec3(1.08),b*.85)*vec3(.985,.99,1.012),vec3(1.1));}
/** Heat, in the blue of his marker: from ink to white hot. */
vec3 hot(float h){vec3 c=mix(vec3(.07,.13,.42),vec3(.13,.27,.86),smoothstep(.05,.35,h));c=mix(c,vec3(.30,.60,1.),smoothstep(.35,.68,h));return mix(c,vec3(.90,.97,1.),smoothstep(.72,1.05,h));}
vec3 heated(vec3 m,float h){float l=dot(m,vec3(.33));return mix(m,hot(h)*(.50+.72*l)+.10*l*h,smoothstep(.03,.34,h));}`;

/**
 * What closes around the words about him: his own profile. It is born a circle, and `turn` makes it what it is.
 * How far a point is from it, out is +; p from its middle and r its size.
 */
const RIM = `
uniform float turn;uniform sampler2D outline;
float soft(vec2 u){vec2 n=vec2(textureSize(outline,0)),x=u*n-.5,f=fract(x);x-=f;vec2 a=f*f,b=a*f,w0=(1.-3.*f+3.*a-b)/6.,w1=(4.-6.*a+3.*b)/6.,w3=b/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=(x-.5+w1/g0)/n,h1=(x+1.5+w3/g1)/n;
  return g0.y*(g0.x*texture(outline,vec2(h0.x,h0.y)).r+g1.x*texture(outline,vec2(h1.x,h0.y)).r)+g1.y*(g0.x*texture(outline,vec2(h0.x,h1.y)).r+g1.x*texture(outline,vec2(h1.x,h1.y)).r);}
float rim(vec2 p,float r){float o=length(p)-r;if(turn<=0.)return o;
  vec2 u=p/r+vec2(0.,.5),e=clamp(u,-1.52,1.52);return mix(o,(soft(e/3.2+.5)+length(u-e))*r,turn);}`;

/**
 * The colour that gets loose when he lands in his own head: a wave from there (xy, how far it has got) that turns the metal into a drawing.
 * Its colours are the ones of the Journey: his marker, with a lighter side, a darker one and a rim of ink.
 */
const WAVE = `
uniform vec3 wave;
float front(vec2 p){vec2 d=p-wave.xy;float a=atan(d.y,d.x);return wave.z-length(d)-smoothstep(.05,.7,wave.z)*(.055*sin(a*4.+t*2.)+.03*sin(a*7.-t*3.+1.));}
const vec3 INK=vec3(.035,.03,.04),MARKER=vec3(.27,.47,1.);
vec3 drawn(vec3 n,float edge){float l=dot(n,vec3(-.42,.55,.72));vec3 c=MARKER;c=mix(c,vec3(.45,.63,1.),smoothstep(.80,.83,l));c=mix(c,vec3(.17,.31,.80),smoothstep(.36,.33,l));return mix(INK,c,edge);}`;

export const FULL = `${HEAD}
void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);}`;

/** Heat spreads through the metal and slowly leaves it. */
export const HEAT = `${HEAD}
uniform sampler2D old;uniform vec2 px;uniform float asp,keep,shift;uniform vec4 stroke[4];uniform vec2 brush[4];out vec4 o;
float seg(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/max(dot(v,v),1e-7),0.,1.));}
void main(){vec2 v=gl_FragCoord.xy*px,u=v+vec2(shift,0.);float c=texture(old,u).r,s=0.;
  s+=texture(old,u+vec2(px.x,0.)).r+texture(old,u-vec2(px.x,0.)).r+texture(old,u+vec2(0.,px.y)).r+texture(old,u-vec2(0.,px.y)).r;
  float h=mix(c,s*.25,.42)*keep;vec2 p=(v*2.-1.)*vec2(asp,1.);
  for(int i=0;i<4;i++){float d=seg(p,stroke[i].xy,stroke[i].zw);h+=brush[i].y*exp(-d*d/(brush[i].x*brush[i].x));}
  o=vec4(min(h,1.15),0.,0.,1.);}`;

/** An app: a square of silver that turns a little, with its colours waiting under the cold. */
export const APP_VERT = `${HEAD}
uniform vec2 res,at,tilt;uniform float U,size;out vec2 uv;out mat3 rot;
void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;uv=q*.5+.5;uv.y=1.-uv.y;
  float a=cos(tilt.x),b=sin(tilt.x),c=cos(tilt.y),d=sin(tilt.y);rot=mat3(a,0.,-b,0.,1.,0.,b,0.,a)*mat3(1.,0.,0.,0.,c,d,0.,-d,c);
  vec3 v=rot*vec3(q*size*1.265,0.);float k=1./(1.-v.z*.32);gl_Position=vec4((at+v.xy*k)*U*2./res,0.,1.);}`;
export const APP = `${HEAD}
${SCREEN}${STUDIO}
in vec2 uv;in mat3 rot;uniform sampler2D color,silver,normals;uniform float warm,show,seed;out vec4 o;
void main(){vec4 S=texture(silver,uv);if(S.a<.004)discard;vec4 C=texture(color,uv);vec3 n=normalize(rot*((texture(normals,uv,1.3).xyz*.6+texture(normals,uv,3.2).xyz*.4)*2.-1.)+vec3(0.,0.,1e-4));
  vec3 e=studio(reflect(vec3(0.,0.,-1.),n),seed);e=mix(vec3(dot(e,vec3(.34))),e,.4);vec3 cold=S.rgb*(.60+.56*e);
  float h=max(warmth(),warm);vec3 c=mix(cold,C.rgb,smoothstep(.12,.32,h));float band=smoothstep(.02,.10,h)*(1.-smoothstep(.14,.40,h));
  c=mix(c,hot(h*2.)*(.34+1.05*dot(cold,vec3(.33)))*S.a,band*.86);
  o=vec4(c,S.a)*show;}`;

export const SHADE = `${HEAD}
${SCREEN}
uniform vec4 pool;uniform float dark;out vec4 o;
void main(){vec2 d=(here()-pool.xy)/pool.zw;float r=dot(d,d);if(r>1.)discard;float k=1.-r;o=vec4(vec3(.05,.06,.10)*0.,k*k*dark);}`;

/**
 * The row of apps, seen through the page: glass at both sides and, when it opens, a hole that bends what is around it.
 * Inside the hole there is light until the wave comes, and then the Journey. lens: where its picture is, its size and how much of its height is seen.
 */
export const PAGE = `${HEAD}
${SCREEN}
${RIM}${WAVE}
uniform sampler2D row,story;uniform float asp,glass,bend,edge;uniform vec3 hole;uniform vec4 lens;out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5453);}
vec3 look(vec2 p){vec2 u=vec2(p.x/asp,p.y)*.5+.5;vec2 s=clamp(u,vec2(.001),vec2(.999));return mix(vec3(1.),texture(row,s).rgb,step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5));}
void main(){vec2 p=here(),q=p;float r=1e3;
  if(bend>.001){vec2 d=p-hole.xy;r=rim(d,hole.z);float k=hole.z/max(r+hole.z,.04);q=hole.xy+d*(1.-bend*k*k);}
  float px=1./U,in_=bend>.001?smoothstep(px,-px,r)*smoothstep(0.,.25,bend):0.;
  float ax=abs(q.x)/asp,E0=.60,e=smoothstep(E0,1.,ax)*glass;vec3 c=vec3(1.);
  if(in_>=1.);else if(e>.002){float sg=sign(q.x),x=sg*asp*(E0+(ax-E0)*(1.-.66*e));vec3 sum=vec3(0.),w=vec3(0.);float j=hash(gl_FragCoord.xy);
    for(int i=0;i<14;i++){float f=(float(i)+j)/14.-.5;float rib=min(1.,asp*.7)*(.020*sin(q.y*31.+sin(q.y*9.+t*.35)*2.2)+.010*sin(q.y*83.-t*.5));
      vec2 s=vec2(x+sg*(f*.62*e*e*asp*.55+rib*e*e*3.*(f+.3)),q.y*(1.-.10*e*e)+e*e*rib*(.25+f*.9));vec3 k=mix(vec3(1.),clamp(1.6-abs(f*4.4+vec3(1.35,0.,-1.35)),0.02,1.),.34);sum+=look(s)*k;w+=k;}
    c=sum/w;c+=(1.-c)*.10*e;}
  else c=look(q);
  if(in_>0.){vec3 inside=vec3(1.)-.11*smoothstep(-hole.z*.38,0.,r);
    if(wave.z>0.){float k=front(p);vec2 u=(p-lens.xy)/lens.z;u=vec2(u.x/asp*.5+.5,(.5-u.y*.5)*lens.w);// past the sides of the picture there is more crowd, and under it the floor is dark
      float over=max(-u.x,u.x-1.),m=.17-abs(mod(max(over,0.),.34)-.17);vec2 v=vec2(over<0.?u.x:u.x<0.?m:1.-m,min(u.y,1.));
      inside=mix(inside,texture(story,v).rgb*step(u.y,1.)*(1.-smoothstep(.95,1.,u.y)*edge),smoothstep(-px,px,k));
      inside=mix(inside,mix(INK,MARKER,smoothstep(.030+px,.030-px,abs(k+.012))),smoothstep(.040+px,.040-px,abs(k+.012)));}
    c=mix(c,inside,in_);}
  o=vec4(c,1.);}`;

/** The drop, with the droplets that come out of it, or, when `his`, his profile: always the same metal. */
export const METAL = `${HEAD}
${SCREEN}${STUDIO}
${RIM}${WAVE}
uniform bool his;uniform vec2 at;uniform float R,ra,rb,shape,wob,mirror,shade;uniform vec3 blobs[3];uniform sampler2D row;out vec4 o;
float join(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float field(vec2 p){float k=1./max(R,ra+rb);vec2 w=p*k;float n=wob*(sin(w.x*3.1+t*1.7)*sin(w.y*2.7-t*1.3)+.5*sin(w.x*5.3-w.y*4.1+t*2.3))/k;
  float ball=length(p*vec2(1.+wob*.7*sin(t*1.9),1.-wob*.7*sin(t*1.9)))-R;if(!his){for(int i=0;i<3;i++)if(blobs[i].z>0.)ball=join(ball,length(p-blobs[i].xy)-blobs[i].z,.62*R);return ball+n;}
  return mix(ball,abs(rim(p,ra))-rb,shape)+n;}
void main(){vec2 p=here()-at;float px=1./U,big=max(R,ra+rb)*1.3;float w=mix(R,rb,shape);if(!his&&length(p)>R*4.6)discard;float d=field(p);if(d>(shade>0.?w*3.2:px*1.5))discard;
  float drop=0.;if(shade>0.){drop=smoothstep(w*1.5,-w*.7,field(p+vec2(0.,w*.8)));drop*=drop*shade*.24;}
  if(d>px*1.5){o=vec4(0.,0.,0.,drop);if(drop<.003)discard;return;}
  float e=max(w*.05,px*.75);vec2 g=vec2(field(p+vec2(e,0.))-field(p-vec2(e,0.)),field(p+vec2(0.,e))-field(p-vec2(0.,e)))/(2.*e);
  float s=clamp(1.+d/w,0.,1.-min(1.7*px/w,.3));vec3 n=normalize(vec3(g*s,sqrt(max(1.-s*s,0.))+.06));vec2 f=p/(w<.07?.24:w);
  n.xy+=(his?.03:.09)*(1.-s)*vec2(sin(f.y*2.1+t*.8+f.x),cos(f.x*2.3-t*.7+f.y*1.3));n=normalize(n);
  // the flags of the studio stand almost flat to a mouth: turned, the lips of the profile stop blinking between black and white
  vec3 r=reflect(vec3(0.,0.,-1.),n);if(his)r.xy=mat2(.54,.84,-.84,.54)*r.xy;vec3 c=studio(r,.0);c*=.80+.20*smoothstep(1.,.55,s);
  if(mirror>0.){vec2 u=(gl_FragCoord.xy+n.xy*U*.42)/res;vec3 m=texture(row,clamp(u,.002,.998)).rgb;c=mix(c,c*(.25+.85*m),mirror);}
  c=heated(c,warmth());
  if(his&&wave.z>0.){float k=front(here());c=mix(c,drawn(n,smoothstep(px*.6,-px*.6,d+max(w*.16,px*1.3))),smoothstep(-.03,.03,k));drop*=smoothstep(.3,0.,k);}
  float a=smoothstep(px,-px,d);o=vec4(c*a,a+drop*(1.-a));}`;

/** A film made tiny: the light that the screen throws on what is around it. */
export const LIGHT = `${HEAD}
uniform sampler2D film;uniform vec2 px;uniform float soft;out vec4 o;
void main(){vec3 c=vec3(0.);for(int i=0;i<16;i++){vec2 u=(gl_FragCoord.xy+vec2(float(i&3),float(i>>2))*.5-.75)*px;c+=texture(film,vec2(u.x,1.-u.y)).rgb;}o=vec4(c/16.*soft,soft);}`;

/**
 * The screen where the films play. The metal runs over the app, stretches, grows its grips and its lip and opens in the middle like an eye.
 * box: half the outside and half the opening; full: half the film; groove: how far below, how long, how much has played and if it is still loading.
 */
export const WINDOW = `${HEAD}
${SCREEN}${STUDIO}
uniform vec2 at,tip,full;uniform vec4 box,groove;uniform float curve,rim,hole,cover,lift,grow,wob,play,filmAsp;uniform sampler2D film,light;out vec4 o;
float slab(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float join(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float skin(vec2 p){float d=slab(p,box.xy,curve);
  float grip=length(vec2(abs(p.x)-box.x+rim*.55,max(abs(p.y-lift)-box.y*.30,0.)))-rim*1.12,lip=length(vec2(max(abs(p.x)-groove.y*1.12,0.),p.y+box.y-rim*.62))-rim*1.12;
  d=join(d,mix(d+.2,min(grip,lip),grow),rim*2.6)+wob*(sin(p.x*4.3+t*2.1)*sin(p.y*5.1-t*1.7)+.5*sin(p.x*8.1-p.y*6.3+t*2.9));
  if(cover<1.){float c=length(p-tip)-cover*box.x*3.+.05*sin(atan(p.y-tip.y,p.x-tip.x)*5.+t*3.);d=-join(-d,-c,.09);}return d;}
float eye(vec2 p){if(hole<.004)return 1.;vec2 b=box.zw*vec2(hole,hole*hole);return slab(p-vec2(0.,lift),b,min(curve*.62,min(b.x,b.y)));}
/** How high the metal stands: a big round shell and, inside it, a thin ring that holds the glass. */
float pill(float e,float r){e=clamp(e/r,0.,1.);return r*sqrt(e*(2.-e));}
float high(vec2 p){float i=eye(p),g=rim*.36,a=pill(-skin(p),rim*.9),b=i<g?pill(min(i-.005,g-i),g*.5):pill(i-g,rim*.75);return i<g?min(a,b):join(a,b,rim*.5);}
vec3 picture(vec2 p){vec2 f=(p-vec2(0.,lift))/full;f*=.99+.005*dot(f,f);float a=full.x/full.y;f*=vec2(min(a/filmAsp,1.),min(filmAsp/a,1.));return mix(vec3(.016,.018,.026),texture(film,vec2(f.x,-f.y)*.5+.5).rgb,play);}
void main(){vec2 p=here()-at,q=abs(p)-box.xy;if(max(q.x,q.y)>.5)discard;float px=1./U,d=skin(p),i=eye(p),body=smoothstep(px*.75,-px*.75,d);
  vec2 w=clamp((p-vec2(0.,lift))/full*.5+.5,.06,.94);vec3 glow=texture(light,w).rgb;vec4 under=vec4(0.);
  if(body<1.){float a=smoothstep(.30,-.10,slab(p+vec2(0.,.13),box.xy-vec2(.10,.03),curve));a*=a*mix(.34,.5,play)*min(cover*1.4,1.);under=vec4(mix(vec3(.02,.03,.06),glow*.85,.8*play)*a,a);
    if(body<=0.){if(a<.003)discard;o=under;return;}}
  vec3 c=vec3(0.);float in_=smoothstep(px*.75,-px*.75,i);
  if(in_<1.){float e=max(px*.8,.0014);vec2 g=vec2(high(p+vec2(e,0.))-high(p-vec2(e,0.)),high(p+vec2(0.,e))-high(p-vec2(0.,e)))/(2.*e),gi=normalize(vec2(eye(p+vec2(e,0.))-eye(p-vec2(e,0.)),eye(p+vec2(0.,e))-eye(p-vec2(0.,e)))+1e-6);
    vec3 n=vec3(-g*1.15,1.);n.xy+=p/box.xy*vec2(.10,.17)+.05*vec2(sin(p.y*6.+t*.7+p.x*2.),cos(p.x*5.-t*.6));n=normalize(n);
    c=studio(reflect(vec3(0.,0.,-1.),n),3.);c*=.72+.28*smoothstep(0.,rim*.5,-d);float seam=abs(i-rim*.36);c*=mix(1.,.25+.75*smoothstep(px*.5,max(px*2.2,.006),seam),step(i,.9));
    // the film, seen in the metal around it
    float m=smoothstep(.22,.85,dot(n.xy,-gi))*smoothstep(rim*1.05,rim*.45,i);c=mix(c,c*.42+picture(p-gi*(i*2.6+.008))*.85,m*.85*play);c+=glow*.14*play*smoothstep(rim*2.4,0.,i);
    // a lip with a line of blue light, that tells how much has played, and the holes for the sound
    vec2 v=p+vec2(0.,groove.x);float ax=abs(v.x),l=length(vec2(max(ax-groove.y,0.),v.y))-.0060,s=(v.x+groove.y)/(2.*groove.y),on=smoothstep(.72,1.,hole);
    float hx=ax-groove.y-.045,h=length(vec2(hx-.021*clamp(floor(hx/.021+.5),0.,4.),v.y))-.0052;
    c=mix(c,vec3(.04,.05,.08),smoothstep(px*.7,-px*.7,min(l,h))*on);c+=.55*smoothstep(px*2.2,0.,abs(min(l,h)-px*.7))*step(v.y,0.)*on;
    float run=mix(step(s,groove.z),smoothstep(.22,0.,abs(fract(t*.55)*1.5-.25-s)),groove.w),end=2.*groove.y*mix(groove.z,1.,groove.w)-groove.y,b=length(vec2(max(max(-v.x-groove.y,v.x-end),0.),v.y));
    c=mix(c,vec3(.34,.58,1.)*1.1,smoothstep(px*.7,-px*.7,l+.0012)*run*on);c+=vec3(.10,.24,.95)*exp(-b*52.)*.7*mix(1.,run,groove.w)*on;
    c=mix(vec3(.02),c,smoothstep(0.,.005,i));c=heated(c,warmth());}
  if(in_>0.){vec3 f=picture(p);f*=.62+.38*smoothstep(0.,.030,-i);vec2 v=(p-vec2(0.,lift))/full;f+=.035*smoothstep(.0,.9,v.y*.8+v.x*.35-.25)*smoothstep(1.5,.7,v.y*.8+v.x*.35);c=mix(c,f,in_);}
  o=vec4(c*body,body)+under*(1.-body);}`;

/** Letters blown up like balloons, in the same metal. x: how high, y: the letter itself. */
export const WORD_VERT = `${HEAD}
uniform vec2 res;uniform vec4 box;uniform float U;out vec2 uv;
void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));uv=vec2(q.x,1.-q.y);gl_Position=vec4((box.xy+(q-.5)*box.zw)*U*2./res,0.,1.);}`;
export const WORD = `${HEAD}
${SCREEN}${STUDIO}
in vec2 uv;uniform sampler2D word,row;uniform vec2 texel;uniform float air,under_;out vec4 o;
void main(){vec2 T=texture(word,uv).rg;float a=smoothstep(.5-.42,.5+.42,T.g+(min(air,1.)-1.)*.9);vec2 e=texel*1.5;
  vec2 g=vec2(texture(word,uv+vec2(e.x,0.)).r-texture(word,uv-vec2(e.x,0.)).r,texture(word,uv-vec2(0.,e.y)).r-texture(word,uv+vec2(0.,e.y)).r)/3.;
  float under=texture(word,uv+vec2(0.,-9.)*texel).g*under_*air;
  if(a<.004){o=vec4(0.,0.,0.,under);return;}
  vec3 n=normalize(vec3(-g*(5.2*air),1.));vec3 c=studio(reflect(vec3(0.,0.,-1.),n),uv.x*1.6);c*=.46+.50*smoothstep(0.,.42,T.r*.11);
  vec2 m=(gl_FragCoord.xy+n.xy*U*.5)/res;c=mix(c,c*.35+texture(row,clamp(m,.002,.998)).rgb*.75,.38);c=heated(c,warmth());o=vec4(c*a,a+under*(1.-a));}`;

/** Today's little figure. The same boy of the Journey, poured in metal. */
export const BOY = `${HEAD}
${SCREEN}${STUDIO}
const vec3 MARKER=vec3(.27,.47,1.);
uniform vec3 J[16],hf,hu;uniform vec2 at;uniform float size,melt,alive,gone;out vec4 o;
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/max(dot(v,v),1e-6),0.,1.);return length(u-v*h)-mix(r,s,h);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float map(vec3 p){float k=.034+melt*.25;vec3 hip=(J[0]+J[4])*.5;float d=cap(p,hip+vec3(0.,.045,0.),J[14]-vec3(0.,.035,0.),.122,.098);
  for(int i=0;i<2;i++){int b=i*4,a=8+i*3;float l=smin(cap(p,J[b],J[b+1],.064,.056),cap(p,J[b+1],J[b+2],.056,.048),.045);l=smin(l,cap(p,J[b+2],J[b+3],.049,.046),.012);d=smin(d,l,k);
    float m=smin(cap(p,J[a],J[a+1],.060,.053),cap(p,J[a+1],J[a+2],.053,.042),.05);d=smin(d,m,k);}
  vec3 q=p-J[15];float r=.168,s=length(q)-r;vec3 sd=cross(hu,hf);vec3 N=q/max(length(q),1e-4);float f=dot(N,hf),line=.34+.13*sin(dot(N,sd)*5.+.8)*step(0.,f)-.95*smoothstep(.3,-.55,f);
  float hair=max(length(q-hu*.010)-r*1.10,-(dot(N,hu)-line)*r*.8);s=smin(s,hair,.012);return smin(d,s,.02+melt*.3)-melt*.05;}
void main(){vec2 p=(here()-at)/size;if(abs(p.x)>.62||p.y<-.32||p.y>1.08)discard;float px=1./(U*size);vec3 ro=vec3(p,.7);float z=0.,d=1.,m=1.;
  for(int i=0;i<44;i++){d=map(ro-vec3(0.,0.,z));m=min(m,d);if(d<.0016||z>1.5)break;z+=d*.92;}
  if(m>px*1.2)discard;float a=d<.004?1.:smoothstep(px*1.2,0.,m);
  // the metal runs off him, from his feet up, and leaves the drawing of him that was under it
  float off=p.y-gone+.03*sin(p.x*17.+t*9.);if(gone>0.){a*=smoothstep(-px,px,off);if(a<=0.)discard;}vec3 h=ro-vec3(0.,0.,z);vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*map(h+e.xyy)+e.yyx*map(h+e.yyx)+e.yxy*map(h+e.yxy)+e.xxx*map(h+e.xxx));if(n.z<0.)n.z=0.;n=normalize(n+vec3(0.,0.,.02));
  vec3 c=studio(reflect(vec3(0.,0.,-1.),n),2.);c*=.42+.58*smoothstep(0.,.62,n.z);float up=smoothstep(-.1,.35,h.y);c*=.82+.18*up;
  vec3 q=h-J[15];if(length(q)<.178&&melt<.3){vec3 N=normalize(q),sd=cross(hu,hf);for(int i=0;i<2;i++){vec3 E=normalize(hf*.93+sd*(i==0?.36:-.36)-hu*.10),D=N-E;float k=length(vec2(dot(D,hu)*.70/max(alive,.08),dot(D,sd)))-.088;c=mix(c,vec3(.02,.025,.04),smoothstep(px*7.,-px*2.,k)*step(0.,dot(N,E)));}}
  c=heated(c,warmth()*.8);if(gone>0.)c=mix(MARKER,c,smoothstep(.02,.09,off));o=vec4(c*a,a);}`;
