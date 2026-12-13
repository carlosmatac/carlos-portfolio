import { T, type Tone, disc, dots, f, kit, sortDepth } from "./iso-kit"

/**
 * "How it works" map: Aksum in the middle, one entity of each type on a ring
 * around it, named relations between them, and the question/brief bubbles the
 * stepper reveals. Entity names and relation verbs come from the product's own
 * demo graph. `id` keeps pattern/marker ids unique when it is rendered twice.
 */
export const ENTITY_TYPES = [
  { key: "person", label: "Person", color: "#C08A35" },
  { key: "company", label: "Company", color: "#1E5A45" },
  { key: "organization", label: "Organization", color: "#5B6FA8" },
  { key: "project", label: "Project", color: "#C66B44" },
  { key: "country", label: "Country", color: "#3E8E8A" },
  { key: "event", label: "Event", color: "#8A5FA0" },
  { key: "meeting", label: "Meeting", color: "#151513" },
] as const

export type MapScene = { html: string; hub: [number, number]; nodes: { at: [number, number]; color: string }[]; rels: number }

export function buildMap(id: string, withCards: boolean): MapScene {
 const s=kit(52),{box,top,left,right,ext,logo,P,ps}=s;
 const R=5.7,RN=4.3;
 const TY:Record<string,{n:string;c:string;t:Tone;g:string}>={
  event:{n:'EVENT',c:'#8A5FA0',t:T.plum,g:'M3 4h10v9H3zM3 7h10M6 2v3M10 2v3'},
  person:{n:'PERSON',c:'#C08A35',t:T.ochre,g:'M5.5 5.5a2.5 2.5 0 105 0a2.5 2.5 0 10-5 0M3 14c0-3 2.5-4.5 5-4.5s5 1.5 5 4.5'},
  meeting:{n:'MEETING',c:'#151513',t:T.stone,g:'M6 4v3a2 2 0 004 0V4a2 2 0 00-4 0M4 8a4 4 0 008 0M8 12v2'},
  country:{n:'COUNTRY',c:'#3E8E8A',t:T.teal,g:'M4 14V2M4 3h8l-2 2.5 2 2.5H4'},
  organization:{n:'ORGANIZATION',c:'#5B6FA8',t:T.slate,g:'M2 6l6-4 6 4M3 14h10M4.5 6v8M8 6v8M11.5 6v8'},
  company:{n:'COMPANY',c:'#1E5A45',t:T.green,g:'M4 14V2h8v12M2 14h12M7 5h2M7 8h2M7 11h2'},
  project:{n:'PROJECT',c:'#C66B44',t:T.clay,g:'M2 4h4l1.5 2H14v7H2z'},
 };
 const NODES=[['event','Luanda Energy Forum','Oct 2025'],['person','Elena Varga','Investment Director'],['meeting','CEO Interview','Jun 2025'],['country','Angola','Sub-Saharan Africa'],['organization','Ministry of Energy','Angola'],['company','Meridian Capital','Private Equity'],['project','Atlantic Grid Expansion','Active']]
  .map(([ty,name,meta],i)=>{const a=(57.9+i*360/7)*Math.PI/180;return {i,ty,name,meta,x:RN*Math.cos(a),y:RN*Math.sin(a),h:0,sx:0,sy:0}});
 const RELS:[number,number,string,number?][]=[[6,0,'showcases',1],[1,0,'speaks_at'],[1,2,'featured_in'],[2,3,'covers'],[4,3,'located_in'],[5,6,'finances',1],[4,6,'oversees',1]];
 const obj:Record<string,(x:number,y:number,t:Tone)=>[string,number]>={
  person:(x,y,t)=>[ext(x,y,0,.08,disc(.4),T.stone)+ext(x,y,.08,.55,disc(.26),t)+`<circle cx="${f(P(x,y,1)[0])}" cy="${f(P(x,y,1)[1])}" r="${.23*s.U}" fill="${t.t}"/>`,1.25],
  company:(x,y,t)=>{const h=1.7,win=()=>{let q='';for(let i=0;i<5;i++)for(let j=0;j<3;j++)q+=`<rect x="${.1+j*.22}" y="${.15+i*.3}" width=".16" height=".17" fill="#1E5A45" opacity="${(i+j)%3?.85:.3}" stroke="none"/>`;return q};
   return [box(x-.55,y-.55,0,1.1,1.1,.08,T.stone)+box(x-.4,y-.4,.08,.8,.8,h,T.stone)+left(x-.4,y+.4,h+.08,win())+right(x+.4,y+.4,h+.08,win())+box(x-.44,y-.44,h+.08,.88,.88,.1,t),h+.2]},
  organization:(x,y,t)=>{const col=()=>[0,1,2,3].map(i=>`<rect x="${.12+i*.3}" y=".06" width=".1" height=".66" fill="#FCFBF8"/>`).join('');
   return [box(x-.75,y-.65,0,1.5,1.3,.12,T.stone)+box(x-.6,y-.5,.12,1.2,1,.8,T.ground)+left(x-.6,y+.5,.92,col())+right(x+.6,y+.5,.92,[0,1,2].map(i=>`<rect x="${.12+i*.32}" y=".06" width=".1" height=".66" fill="#FCFBF8"/>`).join(''))+box(x-.7,y-.6,.92,1.4,1.2,.14,t)+box(x-.5,y-.4,1.06,1,.8,.12,t),1.2]},
  project:(x,y,t)=>[box(x-.6,y-.6,0,1.2,1.2,.08,T.stone)+box(x-.45,y-.45,.08,.9,.9,.4,t)+box(x-.45,y-.45,.52,.42,.9,.4,T.stone)+box(x+.03,y-.45,.52,.42,.42,.4,t)+box(x-.45,y-.45,.96,.42,.42,.4,t),1.4],
  country:(x,y,t)=>[ext(x,y,0,.1,disc(.45),T.stone)+box(x-.04,y-.04,.1,.08,.08,1.6,T.stone)+`<g class="flag">${left(x+.04,y,1.7,`<path d="M0 0H.9L.7 .28 .9 .56H0z" fill="${t.r}"/>`)}</g>`,1.7],
  event:(x,y,t)=>{let d='';for(let i=0;i<3;i++)for(let j=0;j<4;j++)d+=`<rect x="${.12+j*.22}" y="${.42+i*.22}" width=".13" height=".13" rx=".02" fill="${i==1&&j==2?t.r:'#DDDAD0'}" stroke="none"/>`;
   return [box(x-.6,y-.45,0,1.2,.9,.1,T.stone)+box(x-.5,y-.06,.1,1,.12,1.15,T.stone)+left(x-.5,y+.06,1.25,`<rect width="1" height=".3" fill="${t.r}"/>`+d),1.3]},
  meeting:(x,y,t)=>{let w='';[.3,.62,.9,.5,.75,.35,.82].forEach((h,i)=>w+=`<rect class="wv" style="animation-delay:${-i*.23}s" x="${.16+i*.105}" y="${.5-h*.28}" width=".06" height="${h*.56}" rx=".03" fill="#1E5A45" stroke="none"/>`);
   return [box(x-.6,y-.45,0,1.2,.9,.1,T.stone)+box(x-.5,y-.06,.1,1,.12,1,T.stone)+left(x-.5,y+.06,1.1,`<rect x=".08" y=".1" width=".84" height=".8" rx=".05" fill="#F3F2EE"/>`+w),1.15]},
 };
 const ground=dots('dM'+id,'#A9A69B')+ext(0,0,-.35,.35,disc(R),T.ground)+top(0,0,0,`<circle r="${R}" fill="url(#dM${id})" stroke="none"/><circle r="${RN}" fill="none" class="ring"/>`);
 type XY={x:number;y:number};const seg=(a:XY,b:XY,ra:number,rb:number):[[number,number],[number,number]]=>{const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);return [[a.x+dx/L*ra,a.y+dy/L*ra],[b.x-dx/L*rb,b.y-dy/L*rb]]};
 const hub={x:0,y:0};let spokes='',rels='',pills='';
 NODES.forEach(n=>{const [p,q]=seg(n,hub,.75,1.6);spokes+=`<g class="spoke n${n.i} on"><path class="route thin" d="M${ps(...p)} L${ps(...q)}"/><circle r="3" class="pk"><animateMotion dur="2.4s" begin="-${n.i*.35}s" repeatCount="indefinite" path="M${ps(...p)} L${ps(...q)}"/></circle></g>`});
 RELS.forEach(([a,b,lab],k)=>{const [p,q]=seg(NODES[a],NODES[b],.8,.85),[x1,y1]=P(...p),[x2,y2]=P(...q),mx=(x1+x2)/2,my=(y1+y2)/2,w=lab.length*6.1+18;
  rels+=`<g class="rel r${k} on"><path class="relp" pathLength="1" marker-end="url(#arr${id})" d="M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}"/></g>`;
  pills+=`<g class="rel pill r${k} on"><rect x="${f(mx-w/2)}" y="${f(my-10)}" width="${f(w)}" height="20" rx="10"/><text x="${f(mx)}" y="${f(my+3.5)}" text-anchor="middle">${lab}</text></g>`});
 const objs:[number,string,string?][]=NODES.map(n=>{const [g,h]=obj[n.ty](n.x,n.y,TY[n.ty].t);n.h=h;[n.sx,n.sy]=P(n.x,n.y,h*.5);return [n.x+n.y+.5,g,`node n${n.i} on`]});
 objs.push([1.2,top(0,0,.01,`<g class="pulse"><circle r="1.6" fill="none" stroke="#1E5A45"/></g>`)+ext(0,0,0,.14,disc(1.6),T.stone)+ext(0,0,.14,.55,disc(1.38),T.deep)+ext(0,0,.69,.1,disc(1.22),T.green)+logo(-.875,-.2,.79,1.75),'hubg']);
 let cards='';NODES.forEach(n=>{const t=TY[n.ty],[ax,ay]=P(n.x,n.y,n.h),[sx,sy]=P(n.x,n.y,0),w=Math.max(n.name.length*7.2,n.meta.length*6,t.n.length*6.6)+62,h=58;
  const L=Math.hypot(sx,sy),ux=sx/L,uy=sy/L,my=sy-n.h*s.U*.5,ccx=sx+ux*(95+w/2*Math.abs(ux)),ccy=my+uy*(uy>0?105:90)+(uy<0?-n.h*s.U*.35:0),x=ccx-w/2,y=ccy-h/2,bx=ccx,by=ccy;
  cards+=`<g class="ecard node n${n.i} on"><path class="leader" d="M${f(sx)} ${f(my)} L${f(bx)} ${f(by)}"/><rect class="bg" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${h}" rx="9"/><rect x="${f(x+10)}" y="${f(y+10)}" width="26" height="26" rx="7" fill="${t.c}" stroke="none"/><path transform="translate(${f(x+15)} ${f(y+15)})" d="${t.g}" fill="none" stroke="#fff" stroke-width="1.4"/><text class="ty" fill="${t.c}" x="${f(x+46)}" y="${f(y+19)}">${t.n}</text><text class="val" x="${f(x+46)}" y="${f(y+35)}">${n.name}</text><text class="meta" x="${f(x+46)}" y="${f(y+49)}">${n.meta}</text></g>`});
 const [hx,hy]=P(0,0,.8);
 const defs=`<defs><marker id="arr${id}" viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M1 1L7 4L1 7" fill="none" stroke="context-stroke"/></marker></defs>`;
 const html=[defs,ground,spokes,rels,sortDepth(objs),`<circle class="ping" cx="${f(hx)}" cy="${f(hy)}" r="60"/>`,withCards?pills:'','<g class="toks"></g>',withCards?cards:'','<g class="bub"></g>'].join('')
 return {html,hub:[hx,hy],nodes:NODES.map(n=>({at:[n.sx,n.sy] as [number,number],color:TY[n.ty].c})),rels:RELS.length}
}
