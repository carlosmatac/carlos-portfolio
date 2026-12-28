/*
 * What the page can be made of. It is born of soft plastic, with the covers in their own colours; the drop in the corner opens a box
 * with a ball of each of the others and, from the one that is chosen, a wave turns everything it touches.
 *
 * The page does not hide what it shows: every material knows what is drawing in a cover and what it is drawn on (`part`, from
 * public/images/apps/*-parts.webp), and keeps them apart in its own way.
 *
 * Every material answers the same question, `matter(skin)`: what is seen at this point of a piece. The metal is the only one
 * that is not here: it is in the shaders of each piece, because each one was poured by hand.
 */

/** What a material is told of the point it has to paint. */
const SKIN = `
uniform sampler2D grain;
/** n: which way it looks; p: where in its piece; v: how high in it, 0 to 1; e: how far in from its edge, 0 to 1; a: how much light its relief lets in;
    s: which piece; f: how fine the grain has to be; h: heat; tint: the colour of its cover and how much of it is out.
    part: what of the cover this is, the one that matters, those around it, its dark details or the hole they are in; more: its lights and how far the nearest contour is, up to 1.
    dye: the colour of its plastic; a cover has its own, and then it is negative. */
struct Skin{vec3 n;vec2 p;float v,e,a,s,f,h;vec4 tint,part;vec2 more;vec3 dye;};
/** For what is not a cover. */
uniform vec3 dye;
#define PLAIN vec4(0.),vec4(0.),vec2(0.,1.),dye
/** How much of a point is drawing, and not what it is drawn on. */
float drawing(vec4 part){return min(1.,part.x+part.y+part.z);}
vec2 slope(){vec2 x=1.5/vec2(textureSize(heat,0)),u=gl_FragCoord.xy/res;return vec2(texture(heat,u+vec2(x.x,0.)).g-texture(heat,u-vec2(x.x,0.)).g,texture(heat,u+vec2(0.,x.y)).g-texture(heat,u-vec2(0.,x.y)).g);}
float lamp(vec2 r,vec2 at,vec2 b,float k){vec2 q=abs(r-at)-b;return smoothstep(k,-k,max(q.x,q.y));}
/** The lamps of the studio, for what shines without being a mirror. */
float gloss(vec3 n){vec3 r=reflect(vec3(0.,0.,-1.),n);return lamp(r.xy,vec2(-.44,.60),vec2(.17,.12),.05)+.45*lamp(r.xy,vec2(.62,-.56),vec2(.24,.05),.06)+.16*smoothstep(-.1,.75,r.y-.4*r.x);}
float edgeOn(vec3 n){float k=1.-clamp(n.z,0.,1.);return k*k*k;}
vec3 hue(float x){return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67)));}
/** The stone of the pavement at a point, without the ones around it getting into it. */
float stone(vec2 p){return floor(texelFetch(grain,ivec2(fract(p)*512.),0).a*63.+.5);}
mat2 turned(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}`;

/** Soft plastic, like a toy for the bath. The covers were already painted like this: here they only learn to give way. */
const SOFT = `
vec3 matter(Skin k){vec3 n=normalize(k.n+vec3(-slope()*4.2,0.)),sun=normalize(vec3(-.42,.64,.64));
  if(k.dye.r<0.)return k.tint.rgb*(1.+1.15*(dot(n,sun)-dot(k.n,sun)))+max(gloss(n)-gloss(k.n),0.)*.5+gloss(n)*.05;
  float d=smoothstep(-.55,1.,dot(n,sun));vec3 own=k.dye,c=mix(pow(own,vec3(1.5))*.58,own*1.04+.02,d);
  // some light gets into it and comes out by the edges; the floor sends back a little more
  c+=own*(.30*edgeOn(n)+.16*smoothstep(.25,1.,-n.y));c*=.60+.40*min(k.a,1.05);
  vec2 r=reflect(vec3(0.,0.,-1.),n).xy;return c+.40*lamp(r,vec2(-.44,.60),vec2(.15,.10),.10)+.07*smoothstep(-.1,.8,r.y)+.20*pow(max(dot(n,normalize(sun+vec3(0.,0.,1.))),0.),26.);}`;

const JELLY = `
vec3 matter(Skin k){vec2 w=slope();vec3 n=normalize(k.n+vec3(-w*3.2,0.));
  float fig=drawing(k.part);vec3 own=vec3(.13,.40,1.)*(1.-fig)*(1.-.62*k.part.w)+vec3(.66,.93,1.)*k.part.x+vec3(.40,.32,1.)*k.part.y+vec3(.02,.04,.20)*k.part.z;own=mix(own,k.tint.rgb,k.tint.a);float deep=mix(.32,1.02,k.e)*mix(.70,1.,n.z);
  vec3 left=pow(clamp(own,.05,1.),vec3(deep)),c=behind(-n.xy*.20)*left;c=mix(c,own*.72,fig*.55);
  // the light goes in at the top and gathers on the other side
  float far=dot(n,normalize(vec3(.38,-.80,.46)));c+=(own*.60+.14)*smoothstep(.30,1.,far)*(1.15-.4*k.e);c*=mix(vec3(1.),own*.45+.35,smoothstep(.10,-.75,far)*k.e);
  c*=.50+.58*k.a;c+=own*.22*smoothstep(.75,1.05,k.a)*k.e;
  // bubbles that never got out
  vec2 q=k.p*k.f*9.+n.xy*.5+k.s,g=floor(q);vec4 r=texture(grain,(g+.5)/64.);float b=.10+.16*fract(r.r*7.),d=length(q-g-.5+(fract(r.gb*13.)-.5)*.5)/b;
  c+=step(.62,fract(r.g*31.))*(smoothstep(1.,.75,d)*(.10+.32*smoothstep(.5,1.,d))+.5*smoothstep(.35,.1,length(q-g-.5+(fract(r.gb*13.)-.5)*.5-vec2(-.35,.35)*b)/b))*(own*.6+.4);
  c+=own*k.h*.30+gloss(n)*1.05+edgeOn(n)*.34;return c;}`;

const WATER = `
/** Light gathered by the waves on the bottom: thin bright threads. */
float threads(vec2 p){float a=texture(grain,p+vec2(t*.013,-t*.019)).b,b=texture(grain,p*.83+.4-vec2(t*.017,t*.011)).b;return smoothstep(.16,.0,a)*smoothstep(.42,.05,b)+.5*smoothstep(.07,.0,b);}
vec3 matter(Skin k){vec2 w=slope(),q=k.p*k.f;
  vec2 calm=vec2(sin(q.y*9.+t*1.1+k.s)+.6*sin(q.x*14.-t*1.6),cos(q.x*8.-t*.9)+.6*cos(q.y*15.+t*1.3))*.045;vec3 n=normalize(k.n+vec3(-w*5.5+calm,0.));
  float fig=drawing(k.part);vec3 own=mix(vec3(.56,.90,.93),vec3(.10,.44,.54),k.part.w)*(1.-fig)+vec3(.97,1.,1.)*k.part.x+vec3(.14,.56,.66)*k.part.y+vec3(.01,.10,.16)*k.part.z;own=mix(own,k.tint.rgb,k.tint.a*.85);float up=dot(n.xy,normalize(vec2(-.45,.89)));
  // a drop is dark where the light comes in and bright where it goes out
  vec3 c=behind(-n.xy*.34)*mix(vec3(1.),own,.42+.42*k.e);c*=mix(vec3(1.),vec3(.30,.66,.74),smoothstep(-.05,.85,up)*.92);c*=mix(vec3(1.),vec3(.10,.42,.52),smoothstep(.45,.95,1.-n.z)*.85);
  c=mix(c,own*(.72+.34*n.z),fig*.62);c=mix(c,vec3(.97,1.,1.),smoothstep(.10,.85,-up)*.62*smoothstep(1.,.55,1.-n.z));c*=mix(vec3(.24,.56,.64),vec3(1.05),clamp(k.a,0.,1.));
  c+=vec3(.62,.86,.84)*threads(q*.62+n.xy*.07)*.34*(.4+.6*k.e)*(1.-fig)*(1.-.6*k.part.w);
  c+=gloss(n)*1.0+clamp(dot(w,vec2(-.6,1.))*3.2,-.22,.5)*vec3(.8,.95,1.);return c;}`;

const CRYSTAL = `
vec3 sky(vec3 r,float s){float a=r.y*.9+r.x*.5+s;return mix(vec3(.17,.21,.30),vec3(1.10),smoothstep(-.35,.35,sin(a*5.6)))*(.84+.16*sin(r.x*7.+s*3.));}
vec3 matter(Skin k){float fig=drawing(k.part),bare=step(fig,.5);vec2 q=k.p*k.f*(k.f>1.6?.62:.40)+k.s*.37;float id=stone(q)*bare,near_=texture(grain,q).b,wide=fwidth(k.p.x)*k.f*4.2,face=max(smoothstep(wide,wide*2.8,near_),max(fig,k.part.w*.8));
  // cut: every face has its own tilt and looks one way only. The drawing is one piece of polished glass, of its own colour
  vec2 lean=(vec2(fract(id*.6180),fract(id*.4142))*2.-1.)*bare;vec3 n=normalize(vec3(k.n.xy*.80+lean*.30-slope()*2.5,max(k.n.z,.30)));
  // the light comes in, breaks against the faces of the back and every colour leaves by its own side
  vec3 c=vec3(0.);vec2 back=q*1.45+refract(vec3(0.,0.,-1.),n,.62).xy*.42+.31;float far=stone(back)*bare,seam=max(smoothstep(.015,.075,texture(grain,back).b),max(fig,k.part.w*.7));vec2 l=(vec2(fract(far*.7549),fract(far*.5698))*2.-1.)*bare;
  for(int i=0;i<3;i++){vec3 r=refract(vec3(0.,0.,-1.),n,.62+(float(i)-1.)*(.040+.05*k.h));vec3 o_=reflect(r,normalize(vec3(l*.55,1.)));c[i]=mix(sky(o_,k.s+id*.7)[i],behind(r.xy*.6+l*.03)[i],.46+.3*fig);}
  c=mix(vec3(.86,.92,.98),c,.25+.75*seam);
  c=mix(vec3(dot(c,vec3(.33))),c,1.25);c=mix(c,c*c*1.12,.45);c*=mix(vec3(1.),vec3(.20,.27,.40),k.part.w);c*=mix(vec3(.95,1.,1.05),k.tint.rgb*1.45+.06,max(k.tint.a*.9,fig*.92));c*=.42+.64*k.a;c*=mix(vec3(1.),vec3(.42,.52,.66),edgeOn(k.n));
  // glints: each face has its moment
  float turn=t*.22+k.p.x*1.5+k.p.y,hit=pow(max(0.,cos(turn*2.4+id*2.4)),30.);c+=mix(vec3(1.),hue(id*.37+turn*.4+k.p.x*5.),.75)*hit*.85*bare*(1.-.7*k.part.w);
  c+=(hue(k.p.x*1.7+k.p.y*1.3+id*.13)-.35)*(.10+.45*k.h)*(1.-.7*fig);c=mix(vec3(1.),c,.30+.70*face);c=mix(c,vec3(1.03),smoothstep(.13,.05,k.more.y)*(1.-k.part.z)*(.80-.35*fig));
  // on a white page, glass is seen by its edges
  c*=mix(vec3(.92,.95,1.),vec3(.50,.60,.78),(1.-.7*fig)*max(smoothstep(.20,.0,k.e),smoothstep(.62,.20,k.n.z)));return c+gloss(normalize(mix(k.n,n,.35)))*.85*(1.-.55*fig)*(1.-.8*k.part.z);}`;

const LAVA = `
vec3 fire(float x){return mix(mix(vec3(.10,.004,.0),vec3(.95,.12,.01),smoothstep(.0,.42,x)),mix(vec3(1.,.42,.03),vec3(1.,.93,.55),smoothstep(.7,1.15,x)),smoothstep(.34,.80,x));}
vec3 matter(Skin k){float fig=drawing(k.part);vec2 q=k.p*k.f+k.s*.31;float t1=t*.010;vec2 bend=vec2(texture(grain,q*.55+t1).g,texture(grain,q*.55+vec2(.43,.17)-t1).g)-.5;
  float big=texture(grain,q*.52+bend*.16).b,fine=texture(grain,q*1.35-bend*.20+.21).b,rock=texture(grain,q*1.5).g,rx=texture(grain,q*1.5+vec2(.008,0.)).g,ry=texture(grain,q*1.5+vec2(0.,.008)).g;
  float beat=.72+.28*sin(t*1.5+rock*9.+k.p.y*4.),low=1.-.35*k.v;
  float open=smoothstep(.13,.0,big)*1.05+smoothstep(.10,.0,fine)*.38*smoothstep(.45,.62,rock);float heat_=open*beat*low+smoothstep(.60,.78,rock)*.16+k.h*1.15*(1.2-big);
  heat_=min(heat_,mix(1.25,.34+.95*rock+.10*sin(t*2.+rock*14.)+open*.25,smoothstep(.05,.5,k.h)));
  // the crust breaks around the drawing, that is still melted: the brightest is what matters
  float sun=max(dot(k.n,normalize(vec3(-.40,.62,.68))),0.)*(.35+.65*k.a),flow=(texture(grain,q*.8+vec2(t1*2.,-t1)).g-.5)*.34;
  heat_*=1.-max(fig,k.part.w*.75);heat_=mix(heat_,min(heat_,.70)*smoothstep(.0,.30,k.more.y),step(.001,1.-k.more.y));heat_+=k.part.x*(.52+.62*sun+flow+k.h*.2)+k.part.y*(.14+.42*sun+flow*.6+k.h*.4)+k.more.x*.35;
  vec3 n=normalize(k.n+vec3(rock-rx,rock-ry,0.)*7.*(1.-fig)+vec3(0.,0.,.05));float l=max(dot(n,normalize(vec3(-.45,.7,.55))),0.);
  vec3 crust=mix(vec3(.055,.045,.05),vec3(.17,.15,.16),rock)*(.35+1.25*l)*(.30+1.05*k.a*k.a)*(1.-.6*k.part.z)+gloss(n)*.10;crust=mix(crust,k.tint.rgb*(.3+.8*l),k.tint.a*.55*(1.-fig));
  // what is under the crust lights the sides of the crack
  crust+=vec3(1.,.16,.01)*(exp(-big*9.)*.55*beat*(1.-fig)*(1.-.7*k.part.w)+edgeOn(k.n)*.42*(1.-fig)+exp(-k.more.y*4.5)*.62*(1.-fig));return mix(crust,fire(heat_),smoothstep(.10,.42,heat_))+vec3(1.,.30,.04)*k.h*.18;}`;

const HOLO = `
vec3 matter(Skin k){vec3 n=normalize(k.n+vec3(-slope()*2.4,0.));vec3 r=reflect(vec3(0.,0.,-1.),n);float l=dot(studio(r,k.s),vec3(.33)),fig=drawing(k.part);
  float turn=dot(n.xy,vec2(.62,.85))*1.25+dot(k.p,vec2(.42,.60))+.10*sin(k.p.x*5.+k.p.y*3.+t*.3)+t*.035+k.h*.85;
  vec3 c=mix(hue(turn),hue(turn*1.9+.3),.35);c=mix(vec3(dot(c,vec3(.33))),c,1.25);c=mix(vec3(.93,.94,1.),c,.56);c*=.52+.62*l;
  // the drawing is of the same foil, but dark: the colours of petrol
  vec3 deep=hue(turn*1.35+.12)*vec3(.50,.34,.78)+vec3(.05,.02,.12);c=mix(c,deep*(.30+1.25*l),k.part.x*.88+k.part.y*.52);c*=mix(1.,.62,k.part.w);c*=1.-.86*k.part.z;
  c=mix(c,k.tint.rgb*(.55+.6*l)+c*.18,k.tint.a*.8);c*=.48+.60*k.a;
  // the dust of the foil: each grain sends its colour one way only
  vec4 g=texture(grain,k.p*k.f*2.1+k.s);float on=pow(max(0.,cos((turn*2.+g.g*5.+g.a*3.)*6.2832)),18.)*smoothstep(.35,.8,g.r);c+=mix(vec3(1.),hue(turn*3.+g.a),.5)*on*.55*(1.-.6*fig);
  return c+gloss(n)*.55+pow(l,5.)*.12;}`;

const CAKE = `
const vec3 SUGAR[6]=vec3[6](vec3(.20,.42,1.),vec3(1.,.83,.20),vec3(.25,.80,.60),vec3(1.,.42,.20),vec3(1.),vec3(.62,.36,.95));
/** Where the icing ends: it runs down in drops, further where it is hot. */
float drip(float x,float s,float h){float a=x/.155+s*.7,c=floor(a),f=fract(a),r=fract(sin(c*12.99+s)*4375.5);return .47-(.10+.24*r+h*.45)*pow(max(sin(f*3.1416),0.),.55);}
vec4 sprinkles(vec2 p,float many,inout vec3 n){vec4 o=vec4(0.);for(int i=0;i<2;i++){vec2 q=turned(.5+float(i)*1.1)*p*15.5+float(i)*3.7,g=floor(q);vec4 r=fract(sin(vec4(dot(g,vec2(127.1,311.7)),dot(g,vec2(269.5,183.3)),dot(g,vec2(419.2,371.9)),dot(g,vec2(97.3,157.1)))+float(i))*43758.55);
    if(r.w>many)continue;vec2 d=turned(r.z*6.2832)*(q-g-.5-(r.xy-.5)*.42);d.x-=clamp(d.x,-.17,.17);float l=length(d)/.088;vec2 sh=turned(r.z*6.2832)*(q-g-.5-(r.xy-.5)*.42+vec2(-.05,.08));sh.x-=clamp(sh.x,-.17,.17);
    if(l<1.){vec2 b=transpose(turned(r.z*6.2832))*(d/.088);vec3 m=normalize(vec3(transpose(turned(.5+float(i)*1.1))*b,sqrt(max(1.-l*l,.05))+.25));n=m;o=vec4(SUGAR[int(r.x*5.99)],1.);}else o.rgb=mix(o.rgb,vec3(-.35),(1.-o.a)*smoothstep(1.7,.6,length(sh)/.088));}return o;}
vec3 matter(Skin k){float fig=drawing(k.part);vec2 q=k.p*k.f;float y=k.v-drip(q.x,k.s,k.h),on=smoothstep(-.006,.006,y);
  // under the icing, sponge with a line of cream
  float hole=texture(grain,q*1.3).r,crumb=texture(grain,q*2.3).g;vec3 light=normalize(vec3(-.42,.66,.62));float sun=.70+.42*dot(k.n,light);
  vec3 sponge=mix(vec3(.93,.64,.30),vec3(1.,.87,.56),smoothstep(.25,.75,crumb));sponge*=1.-.24*smoothstep(.35,.8,hole);sponge=mix(vec3(.74,.42,.17),sponge,smoothstep(.0,.36,k.e));
  float cream=smoothstep(.022,.012,abs(k.v-.17+.008*sin(q.x*23.)));sponge=mix(sponge,vec3(1.,.97,.92),cream);sponge*=1.-.42*smoothstep(-.10,.0,y)*(1.-on);
  vec3 c=sponge*sun;if(on>0.){vec3 n=k.n;n.y-=1.3*smoothstep(.045,.0,y)*(1.-k.part.w)*(1.-fig);n=normalize(n+vec3(-slope()*2.,0.));vec3 m=n;vec4 s=sprinkles(q,(k.f>1.6&&k.f<2.?.22:.52)+k.h*.6,m);s*=smoothstep(.30,.42,k.more.y)*(1.-fig)*step(k.part.w,.02);
    vec3 ice=mix(vec3(1.,.60,.74),k.tint.rgb,k.tint.a);float l=.70+.36*dot(n,light);ice=ice*l+vec3(.12,.02,.05)*(1.-l)+gloss(n)*.80+edgeOn(n)*.12;ice*=1.+s.rgb*(1.-s.a)*.8;
    ice=mix(ice,s.rgb*(.62+.45*dot(m,light))+gloss(m)*.5,s.a);c=mix(c,ice,on);}
  // the drawing is of sugar paste, that does take colours, and it lies on chocolate
  if(fig+k.part.w>.003){vec3 n=normalize(k.n+vec3(-slope()*1.4,0.));float l=.74+.36*dot(n,light);vec3 paste=mix(pow(k.tint.rgb,vec3(.80)),vec3(1.,.97,.95),.16)*(l+.14)+gloss(n)*.16*(1.-k.part.z),dark_=mix(vec3(.24,.115,.065),k.tint.rgb,k.tint.a)*(.7+.5*l)+gloss(n)*.35;
    c=mix(c,dark_,k.part.w);c=mix(c,paste,fig);}
  return c*(.42+.62*k.a);}`;

/**
 * Hair is not painted on a surface: it grows out of it. Each piece says how far in a point is (`inside`), and here the hairs are followed
 * from their tips to their roots. `out_`: where the skin looks to, on the screen.
 */
const FUR = `
vec3 coat(vec3 own,float z,float a,vec3 n,vec2 p){float l=.72+.40*dot(n,normalize(vec3(-.35,.75,.55)));vec3 c=own*mix(vec3(.60,.40,.30),vec3(1.12),smoothstep(.0,.55,z))*l*(.66+.50*a);return c+(own*.4+.3)*smoothstep(.45,1.,z)*.40;}
vec2 combed(vec2 p,vec2 out_,float f){float a=texture(grain,p*.42*f).g,b=texture(grain,p*.42*f+vec2(.37,.61)).g;out_/=max(1.,length(out_));float k=1.-.8*length(out_);return out_*1.15+vec2(.06,-.42)*(.3+.7*k)+(vec2(a,b)-.5)*(.5+2.1*k)-clamp(slope()*22.,-1.6,1.6);}
const vec3 WOOL=vec3(1.,.80,.27);`;

/** The hair of a flat piece, as long as `len` where it is `tall`. It wants inside(q), root(q,n,a,tint) and gives the colour with its hole. */
export const PELT = `
vec4 pelt(vec2 p,vec2 out_,float len,float f,float tall){vec2 c=combed(p,out_,f)*len;float fine=1.9*f*(tall<.7?1.5:1.),lod=max(0.,log2(fine*512./U)),px=.7/U;vec4 o_=vec4(0.);
  for(int i=0;i<16;i++){float z=(1.-(float(i)+.5)/16.)*tall;vec2 q=-c*z*(.45+.55*z);float in_=smoothstep(-px,px,inside(q));if(in_<=0.)continue;float s=in_*smoothstep(-.03,.09,textureLod(grain,(p+q)*fine,lod).r*tall-z);
    if(s>.01){vec3 n;float a;vec4 tint;root(q,n,a,tint);o_+=(1.-o_.a)*s*vec4(coat(mix(WOOL,tint.rgb,tint.a),tall<.99?.16+.62*z/tall:z,a,n,p),1.);if(o_.a>.96)return o_/o_.a;}}
  return o_;}`;

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

/**
 * wet: how fast a touch travels through it, how long it lasts, how hard it pulls back and how much a finger moves it.
 * floor: the light that it lets through to the floor (rgb) and how dark its shadow is. loose: how much the pieces shake when they move. runny: how much a ball of it changes its shape. air: heat over it.
 * light: its colours when it is a sound (orb.js), from the deepest to the hottest; without them, they come from the colour of the project.
 */
const of = (id, name, glsl, { wet = [0.2, 0.9, 0, 0], floor = [0, 0, 0, 1], loose = 0, runny = 0.012, air = 0, light } = {}) => ({ id, name, glsl: glsl && SKIN + glsl, furry: glsl === FUR, wet, floor, loose, runny, air, light: light?.map(rgb) });
export const MATTERS = [
  of("soft", "Soft", SOFT, { wet: [0.12, 0.90, 0.10, 0.5], floor: [0.04, 0.05, 0.08, 0.9], loose: 0.55 }),
  of("metal", "Metal", null, { runny: 0.05, light: ["#16206b", "#8aa6f2", "#4a7dff", "#ffffff"] }),
  of("jelly", "Jelly", JELLY, { wet: [0.30, 0.955, 0.035, 0.55], floor: [0.10, 0.34, 1, 0.75], loose: 1, runny: 0.04, light: ["#1420c9", "#2a74ff", "#9a5cff", "#dff3ff"] }),
  of("lava", "Lava", LAVA, { floor: [1, 0.22, 0.02, 0.9], runny: 0.035, air: 1, light: ["#7a0a00", "#ff3d00", "#ffa014", "#fff1cf"] }),
  of("water", "Water", WATER, { wet: [0.46, 0.98, 0.002, 0.20], floor: [0.55, 0.82, 1, 0.55], loose: 0.45, runny: 0.065, light: ["#0068b8", "#17b4f2", "#6ff0d8", "#f2ffff"] }),
  of("glass", "Glass", CRYSTAL, { floor: [0.62, 0.70, 0.86, 0.6], runny: 0, light: ["#6d7fe6", "#a9c4ff", "#f0b2ff", "#ffffff"] }),
  of("cake", "Cake", CAKE, { wet: [0.2, 0.90, 0.05, 0.25], floor: [0.25, 0.08, 0.10, 0.9], loose: 0.25, light: ["#b01f63", "#ff6bad", "#ffc07a", "#fff6ea"] }),
  of("shiny", "Shiny", HOLO, { wet: [0.3, 0.93, 0.04, 0.3], floor: [0.45, 0.30, 0.75, 0.6], runny: 0.03, light: ["#5a2bff", "#ff4fc3", "#35dcff", "#fff8b8"] }),
  of("fluffy", "Fluffy", FUR, { wet: [0.12, 0.93, 0.05, 0.6], floor: [0.30, 0.16, 0.02, 0.8], loose: 0.35, light: ["#c25a00", "#ffae00", "#ffe04a", "#fffce4"] }),
];
export const matterOf = id => Math.max(0, MATTERS.findIndex(it => it.id === id));

/** The colours of the plastic, for everything that has no cover. The boy is of the blue that he is drawn with in the Journey. */
export const DYES = { hi: rgb("#ffc01f"), boy: rgb("#4578ff"), balls: ["#4578ff", "#ff6a3d", "#ffc01f", "#b4ec28", "#ff8fb8"].map(rgb), of: rgb };

/** The same colour a bit further round the wheel (turn, in turns) and lighter or darker (by). */
const near = ([r, g, b], turn, by) => {
  const a = turn * Math.PI * 2, c = Math.cos(a), s = Math.sin(a) / Math.sqrt(3), m = (r + g + b) / 3;
  return [[r, g, b], [g, b, r], [b, r, g]].map(([x, y, z]) => Math.min(1, Math.max(0, (m + (x - m) * c + (z - y) * s) * by)));
};
/** The four colours of a sound, for a material and a project: from its own colour, the light goes towards yellow and the shade away from it. */
export const lightOf = (matter, dye) => {
  if (MATTERS[matter].light) return MATTERS[matter].light;
  const [r, g, b] = dye, hue = (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180 / Math.PI + 360) % 360;
  const way = hue > 60 && hue < 240 ? -1 : 1, own = dye.map(v => v * Math.max(1, 0.95 / Math.max(...dye)));
  return [near(own, way * -0.07, 0.66), own, near(own, way * 0.065, 1.12), own.map(v => 0.88 + v * 0.12)];
};
