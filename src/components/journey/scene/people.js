/* Little figures in flat colour, one for each day: always the same boy, dressed for that day. Every one is a flat card that looks at the camera;
   on it, the graphics card draws a body with joints seen from whatever side it is walking to: big round head, wide jumper, short legs, chunky shoes. */

import { BLUE } from "./ink.js";

export const DAY = 0,
  KID = 1,
  GHOST = 2,
  CASE = 3; // kinds
export const BAG = 1,
  SUITCASE = 2,
  LAPTOP = 3; // what they carry
export const BEANIE = 1,
  CAP = 2,
  HOOD = 3,
  PHONES = 4; // what they wear on the head
const F = v => v.toFixed(5),
  PI = Math.PI,
  TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  soft = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
/** The only colours on the page. No strong blue: that one is his. */
export const PAINT = [
  "#ff4a36",
  "#ff8420",
  "#ffc928",
  "#16a866",
  "#ff94bd",
  "#6cc4ff",
  "#9b7bff",
  "#fff1da",
  "#c3281f",
  "#f7a8ff",
  "#8ee0b4",
  "#f2633f",
  "#5f7fae",
  "#a8613a",
  "#c9ced8",
  "#2f66ff",
];
export const C = {
  red: 0,
  orange: 1,
  yellow: 2,
  green: 3,
  pink: 4,
  sky: 5,
  purple: 6,
  cream: 7,
  wine: 8,
  lilac: 9,
  mint: 10,
  coral: 11,
  denim: 12,
  brown: 13,
  grey: 14,
  blue: 15,
};
/** An outfit, packed in one whole number. */
export const dress = ({ carry = 0, hat = 0, top = 0, legs = 12, cap = 0, bag = 0, tee = 0, shorts = 0, stripes = 0 }) =>
  carry + hat * 4 + cap * 32 + top * 512 + legs * 8192 + bag * 131072 + tee * 2097152 + shorts * 4194304 + stripes * 8388608;
export const carrying = look => look & 3,
  give = (look, what) => look - (look & 3) + what;

const VERT =
  COMMON => `layout(location=0) in vec2 q;layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;
  uniform vec2 px,turn;uniform float tilt,far0;out vec2 p;flat out vec4 jF,jN,kF,kN,aF,aN,tr,hd,st,mm,cc;flat out float dm;${COMMON}
  const float paint[16]=float[16](${PAINT.map(h => parseInt(h.slice(1), 16) + ".").join(",")});
  float sn,cs;vec2 J(float f,float s,float u){return vec2(f*sn+s*cs,u-(f*cs-s*sn)*tilt);}
  void main(){
    float ang=a.w,ph=b.x,amp=b.y,run=max(b.z,0.),h=b.w;int pose=int(max(-b.z,0.)+.5);vec3 w=vec3(a.x*turn.x+a.z*turn.y,a.y,-a.x*turn.y+a.z*turn.x),o=cam(w);
    if(c.z<.004||o.z>-.9){gl_Position=vec4(2.,2.,2.,1.);return;}
    sn=sin(ang);cs=cos(ang);int s=int(c.x),carry=s&3,hat=(s>>2)&7;float bob=-amp*.012*cos(2.*ph)+run*.035*abs(cos(ph))-(pose==3?.2:0.),lean=.014*amp+.075*run-(pose>0?.03:0.),kd=floor(c.w*.5+.001);
    vec4 J_[2];vec4 K_[2];vec4 A_[2];vec2 S_[2];float R_[2];
    for(int i=0;i<2;i++){float g=i==0?1.:-1.,f=ph+(i==0?0.:${F(PI)}),sf=sin(f),up=max(0.,cos(f));
      vec2 hip=vec2(0.,.295+bob),ft=vec2((.115+.07*run)*amp*sf-.03*run,.04+amp*up*(.04+.1*run)+run*.05*max(0.,-sf));
      if(pose>0)ft=pose==3?vec2(.205,.045):vec2(.16,.1);vec2 d=hip-ft;float l=length(d);d/=l;float L=.136,bd=sqrt(max(.0001,L*L-l*l*.25));vec2 kn=(hip+ft)*.5+vec2(d.y,-d.x)*bd;float sd=pose>0?g*.088:g*mix(.062,.05,amp);
      J_[i]=vec4(J(0.,g*.056,hip.y),J(kn.x,sd,kn.y));K_[i]=vec4(J(ft.x-.012,sd,ft.y),J(ft.x+.056,sd*1.12,ft.y-.004+run*.015));
      float al=-(amp*.62+run*.35)*sf,be=.2+.1*amp+1.25*run,out_=.03;if(pose>0){al=.42;be=.5;}if(i==1&&carry==2){al=.06;be=0.;out_=.045;}if(i==1&&carry==3){al=.1;be=1.05;}
      float r=i==0?min(c.y,1.):max(0.,c.y-1.);R_[i]=r;al=mix(al,2.75,r);be=mix(be,.1,r);out_=mix(out_,.13,r);float k=1.+.3*r;
      vec2 sh=vec2(lean*.8,.535+bob),el=sh+.108*k*vec2(sin(al),-cos(al)),ha=el+.1*k*vec2(sin(al+be),-cos(al+be));
      S_[i]=J(sh.x,g*.104,sh.y);A_[i]=vec4(J(el.x,g*(.104+out_),el.y),J(ha.x,g*(.104+out_*1.3),ha.y));}
    int near=-sn>=0.?0:1,fr=1-near;jF=J_[fr];jN=J_[near];kF=K_[fr];kN=K_[near];aF=A_[fr];aN=A_[near];tr=vec4(S_[fr],S_[near]);
    hd=vec4(J(lean,0.,.6+bob),pose==2?J(lean+.05,.045*(c.y>.5?-1.:1.)*(fract(ph*3.7)>.5?1.:-1.),.735+bob):J(lean+.012+.03*run,0.,.752+bob));
    st=vec4(float(carry+(s>>21)*4),float(hat+(pose==2?8:0)+(pose>0?16:0)),near==1?1.:0.,R_[near]);cc=vec4(paint[(s>>9)&15],paint[(s>>13)&15],paint[(s>>5)&15],paint[(s>>17)&15]);
    vec4 q0=proj(o);float hpx=h*FOCAL/q0.w*px.y*.5;dm=(c.w-kd*2.)*clamp(1.12-(q0.w-far0)*.13,.3,1.);mm=vec4(1./hpx,kd,c.z,atan(sn,cs));
    float side=.23+.05*amp+.07*run+(carry==2?.13+.14*abs(sn):carry==1?.05*abs(sn):0.)+.09*min(c.y,1.)+(hat==2?.1*abs(sn):0.);if(kd>2.5)side=.2;vec2 lo=vec2(-side,-.05),hi=vec2(side,1.03+.04*run+.02*min(c.y,1.));if(kd>2.5)hi.y=.5;p=mix(lo,hi,vec2(q.x,q.y*.5+.5));
    vec3 v=o+vec3(p.x*h,p.y*h,.02);gl_Position=proj(v);}`;

// The solid heart of each one, only for depth: the graphics card then skips whatever a nearer figure is going to cover.
const CORE =
  COMMON => `layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 c;uniform vec2 turn;uniform float tilt;${COMMON}
  void main(){
    float ang=a.w,ph=b.x,amp=b.y,run=max(b.z,0.),h=b.w,kd=floor(c.w*.5+.001);vec3 w=vec3(a.x*turn.x+a.z*turn.y,a.y,-a.x*turn.y+a.z*turn.x),o=cam(w);
    if(c.z<.5||o.z>-.9||kd>1.5||b.z<-1.5&&b.z>-2.5){gl_Position=vec4(2.,2.,2.,1.);return;}
    float sn=sin(ang),cs=cos(ang),bob=-amp*.012*cos(2.*ph)+run*.035*abs(cos(ph))-(b.z<-2.5?.2:0.),lean=.014*amp+.075*run-(b.z<-.5?.03:0.),f=lean+.012+.03*run;int v=gl_VertexID;vec2 p;
    if(v<18){int m=v%3;float t=float(m==0?0:v/3+m)*.7854;p=vec2(f*sn,.752+bob-f*cs*tilt)+vec2(cos(t),sin(t))*.16;}
    else{int m=v-18;float x=(m==0||m==2||m==3)?-1.:1.,y=(m==0||m==1||m==3)?0.:1.;p=vec2(x*mix(mix(.09,.07,y),mix(.128,.1,y),abs(cs))+lean*sn*y,mix(.3,.57,y)+bob);}
    gl_Position=proj(o+vec3(p*h,.006));}`;

const FRAG =
  () => `in vec2 p;flat in vec4 jF,jN,kF,kN,aF,aN,tr,hd,st,mm,cc;flat in float dm;out vec4 o;uniform float lw,t,tilt;uniform vec3 blue;
  const vec3 SKIN=vec3(.965,.735,.565),HAIR=vec3(.40,.225,.135),WHITE=vec3(.99,.97,.94),INK=vec3(.035,.03,.04);
  float cap(vec2 a,vec2 b,float r,float s){vec2 u=p-a,v=b-a;float h=clamp(dot(u,v)/max(dot(v,v),1e-6),0.,1.);return length(u-v*h)-mix(r,s,h);}
  float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
  float box(vec2 c,vec2 b,float r){vec2 q=abs(p-c)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  vec3 rgb8(float f){return vec3(floor(f/65536.),floor(mod(f,65536.)/256.),mod(f,256.))/255.;}
  vec3 col=vec3(0.);float al=0.,un,W;
  float sharp(float x){return clamp(x/max(fwidth(x),1e-4)+.5,0.,1.);}
  float cov(float d){return clamp(.5-d/un,0.,1.);}
  void put(float c,vec3 f){col=mix(col,f,c);al+=c*(1.-al);}
  // a piece of coloured paper with a dark rim, which tells it apart from what is behind
  void lay(float d,vec3 f){put(cov(d-W),INK);put(cov(d),f);}
  void on(float d,float in_,vec3 f){put(cov(d)*cov(in_),f);}
  void leg(vec4 j,vec4 k,vec3 pants,vec3 shoe,bool shorts,float sh){if(p.y>max(j.y,j.w)+.08)return;
    float d=min(cap(j.xy,j.zw,.056,.05),cap(j.zw,k.xy,.05,.043));vec2 f=k.zw-k.xy;float s=cap(k.xy+vec2(0.,.006),k.zw,.04,.036);s=max(s,-(p.y-min(k.y,k.w)+.036));
    if(shorts){lay(cap(j.zw,k.xy,.036,.03),SKIN*sh);on(cap(j.zw,k.xy,.036,.03),p.y-k.y-.055,WHITE*sh);lay(cap(j.xy,mix(j.xy,j.zw,.95),.058,.06),pants*sh);}else lay(d,pants*sh);
    lay(s,shoe*sh);on(s,p.y-min(k.y,k.w)+.02,WHITE*sh);}
  void arm(vec2 s,vec4 a,vec3 shirt,bool tee,float sh){if(p.y>max(s.y,max(a.y,a.w))+.075||p.y<min(s.y,min(a.y,a.w))-.075)return;float lo=cap(a.xy,a.zw,.036,.032);
    if(tee){lay(min(cap(s,a.xy,.034,.032),cap(a.xy,a.zw,.031,.028)),SKIN*sh);lay(cap(s,mix(s,a.xy,.75),.046,.045),shirt*sh);}else{float h=length(p-a.zw-normalize(a.zw-a.xy+1e-4)*.012)-.034;lay(h,SKIN*sh);lay(min(cap(s,a.xy,.046,.04),cap(a.xy,mix(a.xy,a.zw,.82),.04,.038)),shirt*sh);}
    if(tee)lay(length(p-a.zw)-.034,SKIN*sh);}
  void suitcase(vec2 hand,float sn,float cs,vec3 c,float k){float w=(abs(sn)*.115+abs(cs)*.06)*k,h=.128*k;vec2 m=vec2(hand.x-sn*.17*step(.01,hand.y),.03+h);float y=m.y+h;
    // it is pulled along: two rods go from the case to the hand
    if(hand.y>.01){vec2 e=vec2(w*.42*mix(1.,.35,abs(sn)),0.),b=vec2(m.x+sn*w*.4,y-.02),top=hand+vec2(0.,.01);float g=min(min(cap(b-e,top-e,.007,.007),cap(b+e,top+e,.007,.007)),cap(top-e,top+e,.012,.012));lay(g,vec3(.78,.8,.84));}
    lay(min(length(p-vec2(m.x-w*.68,.026))-.02,length(p-vec2(m.x+w*.68,.026))-.02),vec3(.2));float d=box(m,vec2(w,h),.03);lay(d,c);on(d,abs(abs(p.x-m.x)-w*.45)-.008,c*.72);on(d,-(p.x-m.x-w*.62),c*.84);}
  void main(){un=mm.x;W=max(lw*un*.9,.0105);bool kid=mm.y>.5&&mm.y<1.5,ghost=mm.y>1.5&&mm.y<2.5,only=mm.y>2.5;
    float sn=sin(mm.w),cs=cos(mm.w);vec3 shirt=rgb8(cc.x),legs=rgb8(cc.y),hatc=rgb8(cc.z),bagc=rgb8(cc.w);
    if(only){suitcase(vec2(0.,.0),sn,cs,bagc,1.);o=vec4(col*dm,al)*mm.z;if(o.a<.004)discard;return;}
    int s0=int(st.x),carry=s0&3,hat=int(st.y)&7;bool nap=(int(st.y)&8)>0,sit=st.y>15.5&&cos(mm.w)>.15;bool tee=(s0&4)>0,shorts=(s0&8)>0,stripes=(s0&16)>0,nearIs1=st.z>.5;
    vec3 shoe=kid?WHITE:mix(WHITE,bagc,step(.5,fract(cc.w*.0137)));
    float pt=fract(cc.x*.00731+cc.y*.0193+cc.w*.0037);bool band=!kid&&pt>.76,ragl=!kid&&!stripes&&pt<.3;vec3 extra=carry==1?WHITE:bagc,sleeve=ragl?extra:shirt;
    vec2 a=(jF.xy+jN.xy)*.5,n=hd.xy,H=hd.zw;float r=.168;
    // trunk: a wide jumper, rounder at the bottom
    float u=clamp((p.y-a.y+.03)/(n.y-a.y+.03),0.,1.),wd=mix(mix(.112,.086,u),mix(.15,.116,u),abs(cs));vec2 c=vec2(mix(a.x,n.x,u),(a.y+n.y)*.5-.012);float trunk=box(c,vec2(wd,(n.y-a.y)*.5+.034),.06);
    vec2 q=p-H;float skull=length(q*vec2(1.,1.03))-r;
    if(ghost){float d=min(min(min(min(cap(jF.xy,jF.zw,.056,.05),cap(jF.zw,kF.xy,.05,.043)),min(cap(jN.xy,jN.zw,.056,.05),cap(jN.zw,kN.xy,.05,.043))),min(cap(kF.xy,kF.zw,.04,.036),cap(kN.xy,kN.zw,.04,.036))),min(trunk,skull));
      d=min(d,min(min(cap(tr.xy,aF.xy,.046,.04),cap(aF.xy,aF.zw,.04,.036)),min(cap(tr.zw,aN.xy,.046,.04),cap(aN.xy,aN.zw,.04,.036))));
      float dash=smoothstep(.36,.46,abs(fract((p.x*.8+p.y)*10.-t*.5)-.5)*2.),w=max(lw*un,.0065);put(cov(abs(d)-w)*dash,vec3(.93,.965,1.));o=vec4(col*dm,al)*mm.z;if(o.a<.004)discard;return;}
    vec2 hand1=nearIs1?aN.zw:aF.zw,side=vec2(cs,sn*tilt),fwd=vec2(sn,-cs*tilt);bool back=cs>=0.; // back: what hangs from the shoulders is behind the body
    float bw=mix(.066,.118,abs(cs));vec2 bag=vec2(mix(a.x,n.x,.5)-sn*.135,.43+cs*.02);
    bool over=st.w>.35;if(skull>-W-un*2.){ // under the head there is nothing to paint
    if(carry==1&&back){lay(box(bag,vec2(bw,.13),.05),bagc);}
    if(carry==2&&!nearIs1)suitcase(hand1,sn,cs,bagc,kid?1.12:1.);
    arm(tr.xy,aF,sleeve,tee,.8);
    if(carry==3&&!nearIs1){lay(box(hand1+vec2(sn*.03,.02),vec2(max(.105*abs(sn),.02),.07),.012),vec3(.8,.83,.88));on(length((p-hand1-vec2(sn*.03,.025))/vec2(max(abs(sn),.2),1.))-.016,0.-1.,vec3(.52,.56,.63));}
    if(!sit){leg(jF,kF,legs,shoe,shorts,cs>.8||cs<-.8?1.:.82);leg(jN,kN,legs,shoe,shorts,1.);}
    lay(trunk,shirt);if(stripes)on(trunk,abs(fract(p.y*11.5)-.5)/11.5-.022,mix(shirt,WHITE,.92));else if(band)on(trunk,abs(p.y-a.y-.15)-.04,extra);
    on(trunk,-(p.x-c.x-wd*.5),mix(shirt,INK,.13));if(!tee)on(trunk,p.y-a.y+.012,shirt*.8);
    // the straps, from the front; the whole bag, from behind
    if(carry==1&&!kid&&back&&cs>.25)on(trunk,abs(abs(p.x-c.x)-wd*.56)-.017,bagc*.86);
    if(carry==1&&!back){float d=box(bag,vec2(bw,.13),.05);lay(d,bagc);float pk=box(bag-vec2(0.,.045),vec2(bw*.66,.05),.02);on(d,pk,bagc*.8);on(d,abs(p.y-bag.y-.045)-.008,bagc*.7);}
    if(kid&&cs>.2)on(trunk,max(abs(abs(p.x-c.x-sn*.04)-.034*cs)-.0085,abs(p.y-n.y+.085)-.045),WHITE);
    if(sit){leg(jF,kF,legs,shoe,shorts,1.);leg(jN,kN,legs,shoe,shorts,1.);}
    if(!over)arm(tr.zw,aN,sleeve,tee,1.);
    if(carry==2&&nearIs1)suitcase(hand1,sn,cs,bagc,kid?1.12:1.);
    if(carry==3&&nearIs1){lay(box(hand1+vec2(sn*.03,.02),vec2(max(.105*abs(sn),.02),.07),.012),vec3(.86,.89,.94));on(length((p-hand1-vec2(sn*.03,.025))/vec2(max(abs(sn),.2),1.))-.016,0.-1.,vec3(.52,.56,.63));}
    }
    if(p.y>H.y-r*1.3||hat==3){
    // head: a ball that turns. What is painted on it follows the ball
    float ti=tilt;vec3 up=vec3(0.,sqrt(1.-ti*ti),ti),fw=normalize(vec3(sn,-cs*ti,cs*sqrt(1.-ti*ti))),sd=cross(up,fw);
    vec3 N;
    #define AREA(x) sharp(x)
    vec2 ear1=sd.xy*r,ear2=-ear1;bool hood=hat==3;vec3 topc=hat==1||hat==2?hatc:HAIR;
    if(hat==2&&fw.z<0.){vec2 vc=H+fw.xy*r*1.18+up.xy*r*.3;vec2 k=(p-vc);float d=length(vec2(dot(k,vec2(1.,0.))/mix(r*.55,r*.86,abs(cs)),k.y/(r*.24)))-1.;lay(d*r*.24,hatc*.8);}
    if(!hood){if(sd.z<.3)lay(length(q-ear1+vec2(0.,.012))-.034,SKIN*.9);if(sd.z>-.3)lay(length(q-ear2+vec2(0.,.012))-.034,SKIN*.9);}
    if(hood){float R=r*1.13;float d=length(q+fw.xy*.022)-R;lay(d,shirt);vec3 M=vec3(q+fw.xy*.022,sqrt(max(R*R-dot(q+fw.xy*.022,q+fw.xy*.022),0.)))/R;on(d,-(dot(M.xy,vec2(.8,-.3))-.52)*R,mix(shirt,INK,.13));float f=dot(M,fw);put(AREA(f-.42)*cov(d),shirt*.62);
      float in_=AREA(f-.52)*cov(d);put(in_,SKIN);float hr=dot(M,normalize(up*.9+fw*.2));put(in_*AREA(hr-.5),HAIR);N=M;}
    else{
      float puff=hat==0?1.035:1.;lay(length(q*vec2(1.,1.03))-r*puff,topc);N=vec3(q,sqrt(max(r*r*puff*puff-dot(q,q),0.)))/(r*puff);float in_=cov(length(q*vec2(1.,1.03))-r*puff);
      // where the hair ends: a line that falls behind the ears and crosses the forehead
      float f=dot(N,fw),uu=dot(N,up),ss=dot(N,sd),line=hat==1||hat==2?.12+.06*f:.36+.16*sin(ss*5.+.8)*step(0.,f)-.95*smoothstep(.3,-.55,f);
      float face=AREA(line-uu);put(in_*face*(hat==1||hat==2?1.:1.),SKIN);
      if(hat==1||hat==2){float nape=AREA(-.05-f)*AREA(uu+.62);put(in_*face*nape,HAIR);}
      if(hat==0||hat==4)put(in_*(1.-face)*cov(abs(length(q)-r*.76)-.013)*AREA(dot(q/max(length(q),1e-4),vec2(-.6,.8))-.9),HAIR*1.5);
      if(hat==1){float R=r*1.07;float d=max(length(q)-R,-(dot(vec3(q,sqrt(max(R*R-dot(q,q),0.)))/R,up)-.12)*R);lay(d,hatc);on(d,(dot(N,up)-.36)*r,mix(hatc,WHITE,.35));lay(length(q-up.xy*r*1.13)-.04,mix(hatc,WHITE,.75));}
      if(hat==2){float R=r*1.05;float d=max(length(q)-R,-(dot(vec3(q,sqrt(max(R*R-dot(q,q),0.)))/R,up)-.16)*R);lay(d,hatc);on(d,-(dot(N.xy,vec2(.9,.1))-.45)*r,hatc*.82);on(d,length(q-up.xy*r*1.02)-.014,hatc*.7);}
      if(hat==4){vec2 ab=vec2(r*1.12*max(abs(cs),.3),r*1.12);float k0=length(q/ab),k1=length(q/(ab*ab)),d=abs(k0*(k0-1.)/max(k1,1e-4))-.018;d=max(d,-q.y);if(q.x*sign(sd.x*sd.z)<0.)d=max(d,r*1.02-length(q));if(abs(cs)<.3)d=max(abs(q.x)-.021,abs(q.y-r*.56)-r*.6);lay(d,hatc);if(sd.z<.5)lay(length((q-ear1*1.04)*vec2(1.,.8))-.045,hatc);if(sd.z>-.5)lay(length((q-ear2*1.04)*vec2(1.,.8))-.045,hatc);}
      put(in_*face*AREA(dot(N.xy,vec2(.85,-.35))-.66)*.55,SKIN*.8);
    }
    // eyes, nose and mouth, only when they are big enough to be seen
    float far=smoothstep(.05,.028,un);vec3 e1=normalize(fw*.93+sd*.36-up*.1),e2=normalize(fw*.93-sd*.36-up*.1),no=normalize(fw-up*.22);float inn=cov(skull);
    if(fw.z>-.35){for(int i=0;i<2;i++){vec3 ed=i==0?e1:e2;vec3 D=N-ed;float dv=dot(D,up)*.72,dh=dot(D,sd),d=nap?max(abs(dv+dh*dh*2.)-.026,abs(dh)-.13):length(vec2(dv,dh))-.082;put(inn*AREA(-d)*step(0.,dot(N,ed))*far,INK);}
      vec2 nq=q-no.xy*r*1.02;put(cov(length(nq)-.021)*far*step(-.25,fw.z),vec3(.93,.58,.42));
      float m=dot(N,sd),mv=dot(N,up)+.43-m*m*1.1;put(inn*AREA(.026-abs(mv))*AREA(.2-abs(m))*step(.2,dot(N,fw))*far*(kid?1.:.75),INK);}
    if(hat==2&&fw.z>=0.){vec2 vc=H+fw.xy*r*1.02+up.xy*r*.36+vec2(sn*.02,0.);vec2 k=p-vc;float d=length(vec2(k.x/mix(r*.55,r*.84,abs(cs)),(k.y+k.x*k.x*1.2)/(r*.2)))-1.;lay(d*r*.2,hatc*.86);}
    }
    if(over)arm(tr.zw,aN,sleeve,tee,1.);
    // on the way out it gets dark first, so that nobody is seen through anybody
    o=vec4(col*dm*mm.z,al)*min(1.,mm.z*2.);if(o.a<.004)discard;}`;

/** What draws them: gl, the program maker of the stage and its camera code. */
export function painter(gl, program, COMMON, focal, max) {
  const P = program(VERT(COMMON).replace("FOCAL", focal.toFixed(5)), FRAG()),
    Q = program(CORE(COMMON), "out vec4 o;void main(){o=vec4(0.);}");
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const q = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, q);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, max * 48, gl.DYNAMIC_DRAW);
  for (const k of [1, 2, 3]) {
    gl.enableVertexAttribArray(k);
    gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 48, (k - 1) * 16);
    gl.vertexAttribDivisor(k, 1);
  }
  return (data, n, { cam, W, H, dpr, sway, pitch, t, dist = 5.2 }) => {
    const turn = p => {
      gl.uniform2f(p.u("turn"), Math.cos(sway), Math.sin(sway));
      gl.uniform1f(p.u("tilt"), Math.sin(pitch));
    };
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 12);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(Q.p);
    cam(Q);
    turn(Q);
    gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    gl.depthMask(true);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, n);
    gl.colorMask(true, true, true, true);
    gl.depthMask(false);
    gl.useProgram(P.p);
    cam(P);
    turn(P);
    gl.uniform2f(P.u("px"), W, H);
    gl.uniform1f(P.u("lw"), Math.max(1, dpr * 0.9));
    gl.uniform1f(P.u("t"), t);
    gl.uniform1f(P.u("far0"), dist - 0.8);
    gl.uniform3f(P.u("blue"), ...BLUE);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
  };
}

/** The crowd: where each one is, where it wants to be, and how it gets there. Lengths in the units of the stage. */
export class Crowd {
  constructor(n, h) {
    this.n = n;
    this.h = h;
    for (const k of [
      "x",
      "y",
      "z",
      "tx",
      "ty",
      "tz",
      "th",
      "rh",
      "v",
      "ph",
      "amp",
      "run",
      "up",
      "tup",
      "al",
      "tal",
      "wait",
      "vm",
      "size",
      "hop",
      "key",
      "dim",
      "tdim",
      "pose",
    ])
      this[k] = new Float32Array(n);
    this.look = new Uint32Array(n);
    this.kind = new Uint8Array(n);
    this.r = new Float32Array(n).map((_, i) => {
      const x = Math.sin(i * 91.7 + 3.1) * 43758.5453;
      return x - Math.floor(x);
    });
    this.r2 = this.r.map(x => (x * 97.31) % 1);
    this.ph.set(this.r.map(x => x * TAU));
    this.size.fill(1);
    this.dim.fill(1);
    this.tdim.fill(1);
    this.data = new Float32Array(n * 12);
    this.order = new Uint32Array(n);
    this.bins = new Uint32Array(1026);
    this.drop = 0;
  }
  /** Sends one to a place. wait: seconds before it starts. s: about how long it may take. */
  send(i, x, y, z, rest, wait = 0, s = 2.4) {
    this.tx[i] = x;
    this.ty[i] = y;
    this.tz[i] = z;
    this.rh[i] = rest;
    this.wait[i] = wait;
    const d = Math.hypot(x - this.x[i], z - this.z[i]);
    this.vm[i] = Math.max(this.h * (1.15 + 0.35 * this.r[i]), (d / s) * 1.25);
  }
  jump(i, x = this.tx[i], y = this.ty[i], z = this.tz[i]) {
    this.x[i] = this.tx[i] = x;
    this.y[i] = this.ty[i] = y;
    this.z[i] = this.tz[i] = z;
    this.v[i] = this.amp[i] = this.run[i] = this.wait[i] = 0;
    this.vm[i] = this.h * 1.3;
    this.th[i] = this.rh[i];
  }
  step(dt) {
    const { n, h } = this,
      walk = h * 1.25;
    for (let i = 0; i < n; i++) {
      this.al[i] += Math.sign(this.tal[i] - this.al[i]) * Math.min(Math.abs(this.tal[i] - this.al[i]), dt * 4);
      this.dim[i] += (this.tdim[i] - this.dim[i]) * Math.min(1, dt * 2.5);
      if (this.al[i] <= 0 && this.tal[i] <= 0) {
        if (this.wait[i] > 0) this.wait[i] -= dt;
        else {
          this.x[i] = this.tx[i];
          this.z[i] = this.tz[i];
          this.y[i] = this.ty[i];
        }
        continue;
      }
      if (this.wait[i] > 0) {
        this.wait[i] -= dt;
        this.v[i] *= Math.max(0, 1 - dt * 6);
        if (this.ty[i] < this.y[i]) this.y[i] += (this.ty[i] - this.y[i]) * Math.min(1, dt * this.drop);
      } else {
        let dx = this.tx[i] - this.x[i],
          dz = this.tz[i] - this.z[i],
          d = Math.hypot(dx, dz),
          want = Math.min(this.vm[i], d * 5);
        if (d < h * 0.04) want = 0;
        this.v[i] += (want - this.v[i]) * Math.min(1, dt * 7);
        const s = Math.min(d, this.v[i] * dt);
        if (d > 1e-5) {
          this.x[i] += (dx / d) * s;
          this.z[i] += (dz / d) * s;
        }
        const dy = this.ty[i] - this.y[i],
          near = this.vm[i] > 0 ? clamp(1 - (d - h * 0.8) / (h * 1.6)) : 1;
        if (Math.abs(dy) > 1e-4) {
          const k = Math.min(1, dt * 7 * (dy > 0 ? near : 1));
          this.y[i] += dy * k;
        }
        const go = this.v[i] > walk * 0.25 && d > h * 0.08,
          to = go ? Math.atan2(dx, dz) : this.rh[i];
        let a = to - this.th[i];
        a -= Math.round(a / TAU) * TAU;
        this.th[i] += a * Math.min(1, dt * (go ? 9 : 5));
      }
      const v = this.v[i],
        amp = clamp((v / walk) * 1.1),
        run = soft(1.7, 3.6, v / walk);
      this.amp[i] += (amp - this.amp[i]) * Math.min(1, dt * 10);
      this.run[i] += (run - this.run[i]) * Math.min(1, dt * 8);
      this.ph[i] += ((dt * (v / h)) / (0.5 + 0.62 * this.run[i])) * Math.PI;
      this.up[i] += (this.tup[i] - this.up[i]) * Math.min(1, dt * 8);
    }
  }
  /** Those who are in the way step aside. */
  aside(x, z, r, me = -1, k = 1) {
    const { n } = this,
      R = r * r;
    for (let i = 0; i < n; i++) {
      if (i === me || this.al[i] <= 0) continue;
      const dx = this.x[i] - x,
        dz = this.z[i] - z,
        d = dx * dx + dz * dz;
      if (d < R && d > 1e-8) {
        const l = Math.sqrt(d),
          f = (r - l) * k;
        this.x[i] += (dx / l) * f;
        this.z[i] += (dz / l) * f * 0.6;
      }
    }
  }
  /** Sorted from far to near, ready for the graphics card. */
  pack(ground, t) {
    const { n, data: D, bins, key } = this;
    let lo = 1e9,
      hi = -1e9,
      m = 0;
    for (let i = 0; i < n; i++)
      if (this.al[i] > 0.004) {
        const z = this.z[i];
        if (z < lo) lo = z;
        if (z > hi) hi = z;
        m++;
      }
    const N = 1024,
      k = (N - 1) / (hi - lo || 1);
    bins.fill(0);
    for (let i = 0; i < n; i++) if (this.al[i] > 0.004) bins[(key[i] = ((this.z[i] - lo) * k) | 0) + 1]++;
    for (let j = 0; j < N; j++) bins[j + 1] += bins[j];
    for (let i = 0; i < n; i++) if (this.al[i] > 0.004) this.order[bins[key[i]]++] = i;
    for (let j = 0; j < m; j++) {
      const i = this.order[j],
        q = j * 12,
        r = this.r[i],
        sway = (1 - this.amp[i]) * Math.sin(t * (0.5 + r * 0.5) + r * 40) * 0.16,
        hop = this.hop[i] ? Math.max(0, Math.sin(t * (6 + r * 2) + r * 50)) ** 1.0 * this.h * 0.22 * this.hop[i] : 0;
      D[q] = this.x[i];
      D[q + 1] = ground + this.y[i] + hop;
      D[q + 2] = this.z[i];
      D[q + 3] = this.th[i] + sway;
      D[q + 4] = this.ph[i];
      D[q + 5] = this.amp[i];
      D[q + 6] = this.pose[i] && this.amp[i] < 0.2 ? -this.pose[i] : this.run[i];
      D[q + 7] = this.h * this.size[i];
      D[q + 8] = this.look[i];
      D[q + 9] = this.up[i];
      D[q + 10] = this.al[i];
      D[q + 11] = this.kind[i] * 2 + this.dim[i];
    }
    return m;
  }
}
