/*
 * What can be heard, seen: a round light with a gradient inside, like the one of a voice call. While nothing sounds, the colours drift
 * slowly behind a thin bright edge. When something does, they run, and each part of the sound comes in from its own side of the edge:
 * the low notes as a wide tide and the high ones as small flares.
 */
import { HEAD, SCREEN } from "./shaders";

/** hue: its colours, from the deepest to the hottest; flow: how far the gradient has run; over: 1 on the white page, 0 on a dark screen, where its light adds up. */
export const ORB = `${HEAD}
${SCREEN}
uniform vec2 at;uniform float R,flow,loud,over,seen;uniform vec4 low,high;uniform vec3 hue[4];out vec4 o;
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/** How much of the sound gets to a point, from 0 to more than 1. */
float tide(vec2 q){float h=0.;for(int i=0;i<6;i++){float b=i<4?low[i]:high[i-4],k=float(i),a=flow*(.30+.09*k)*(i%2==0?1.:-1.)+k*2.1+.6;vec2 d=q-vec2(cos(a),sin(a))*1.08;h+=b*(1.05-.07*k)*exp(-dot(d,d)*mix(.85,6.,k/5.)/(.30+.95*b));}return h/(1.+.38*h)*1.12;}
void main(){vec2 q=(here()-at)/R;float l=length(q),px=1./(U*R);if(l>2.6)discard;
  float g=hash(floor(gl_FragCoord.xy/max(1.,floor(U/520.)))+mod(floor(t*14.),64.)*vec2(37.,17.));
  vec2 w=q;w+=.30*vec2(sin(w.y*2.3+flow*.9),cos(w.x*2.1-flow*.7));w+=(.10+.16*loud)*vec2(sin(w.y*4.4-flow*1.5+1.),cos(w.x*4.-flow*1.2));
  float a=flow*.45,h=tide(mix(q,w,.45));
  vec3 c=mix(hue[0],hue[1],smoothstep(-1.05,.14,w.y*.8+w.x*.3+.10*loud));
  c=mix(c,hue[2],.92*smoothstep(.05,1.05,dot(w,vec2(cos(a),sin(a)))+.22*loud));
  float edge=smoothstep(.80,1.,l),heat=h*(.88+.20*edge)+(edge*edge*(.30+.35*loud)+smoothstep(.945,.995,l)*.55)*(1.-over);heat*=1.-.16*over;heat+=(g-.5)*.20*smoothstep(0.,.3,heat)*smoothstep(1.3,.6,heat);
  c=mix(c,hue[2],.85*smoothstep(.10,.60,heat));c=mix(c,hue[3],smoothstep(.42,mix(.90,1.08,over),heat));c+=(g-.5)*.035;
  // on white, what holds it together is its own colour
  c=mix(c,mix(hue[1],hue[2],.4),over*.75*smoothstep(.84,1.,l));
  // its light on what is around it, in grains
  float out_=max(l-1.,0.),near=tide(q/max(l,1e-3)),n=(.14+.25*loud+.55*near)*exp(-out_*(8.5-2.5*loud))*mix(.35+1.3*g*g,.62+.4*g,over)+.12*(1.+1.4*loud)*exp(-out_*2.4);n*=smoothstep(2.6,1.7,l);n=min(n,1.)*seen;
  vec3 k=mix(hue[1],hue[2],clamp(near+.25,0.,1.));k=mix(k,hue[3],(1.-over)*.45*smoothstep(.1,0.,out_)*min(near,1.));n*=mix(1.,.62,over);
  float in_=smoothstep(px,-px,l-1.)*seen;o=vec4(c*in_+k*n*(1.-in_),in_+(1.-in_)*n*over);}`;
