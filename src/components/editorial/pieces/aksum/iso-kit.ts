// Isometric drawing kit for the code-drawn illustrations.
// Grid units in, SVG markup out. x runs down-right, y runs down-left, z is up.
// Everything is static markup built from constants (no user input), so the
// scenes inject it with dangerouslySetInnerHTML and animate it with CSS.

export type Tone = { t: string; l: string; r: string }
type V = [number, number, number?]
const C=Math.cos(Math.PI/6)
export const f=(n:number)=>(+n).toFixed(2);
export const T: Record<string, Tone> = {
 stone:{t:'#FCFBF8',l:'#DDDAD0',r:'#ECE9E0'},
 ground:{t:'#EDEBE3',l:'#CDCABF',r:'#DAD7CD'},
 green:{t:'#2F7A5E',l:'#174838',r:'#1E5A45'},
 deep:{t:'#1D4539',l:'#0A1D18',r:'#0F2A24'},
 ochre:{t:'#EDBE72',l:'#B8843A',r:'#D39E4E'},
 clay:{t:'#E59470',l:'#A8532E',r:'#C66B44'},
 slate:{t:'#8E9CC9',l:'#44558C',r:'#5B6FA8'},
 teal:{t:'#6FB5B0',l:'#2C6F6B',r:'#3E8E8A'},
 plum:{t:'#B08CC4',l:'#6A4480',r:'#8A5FA0'},
 dground:{t:'#15352C',l:'#081814',r:'#0B201B'},
 dbox:{t:'#2A6B54',l:'#143C30',r:'#1B4C3D'},
 dbox2:{t:'#3A8468',l:'#1D5442',r:'#256450'},
};
export function kit(U:number){
 const P=(x:number,y:number,z=0):[number,number]=>[(x-y)*C*U,(x+y)*.5*U-z*U];
 const ps=(x:number,y:number,z=0)=>P(x,y,z).map(f).join(' ');
 const pp=(a:V[])=>a.map(p=>P(p[0],p[1],p[2]).map(f).join(',')).join(' ');
 const mTop=(x:number,y:number,z=0)=>`matrix(${f(C*U)} ${f(.5*U)} ${f(-C*U)} ${f(.5*U)} ${ps(x,y,z)})`;
 const mLeft=(x:number,y:number,z=0)=>`matrix(${f(C*U)} ${f(.5*U)} 0 ${U} ${ps(x,y,z)})`;
 const mRight=(x:number,y:number,z=0)=>`matrix(${f(C*U)} ${f(-.5*U)} 0 ${U} ${ps(x,y,z)})`;
 const top=(x:number,y:number,z:number,s:string)=>`<g transform="${mTop(x,y,z)}">${s}</g>`;
 const left=(x:number,y:number,z:number,s:string)=>`<g transform="${mLeft(x,y,z)}">${s}</g>`;
 const right=(x:number,y:number,z:number,s:string)=>`<g transform="${mRight(x,y,z)}">${s}</g>`;
 const box=(x:number,y:number,z:number,w:number,d:number,h:number,c:Tone)=>`<polygon points="${pp([[x,y+d,z+h],[x+w,y+d,z+h],[x+w,y+d,z],[x,y+d,z]])}" fill="${c.l}"/><polygon points="${pp([[x+w,y,z+h],[x+w,y+d,z+h],[x+w,y+d,z],[x+w,y,z]])}" fill="${c.r}"/><polygon points="${pp([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]])}" fill="${c.t}"/>`;
 const ext=(x:number,y:number,z:number,h:number,shape:(a:string)=>string,c:Tone)=>{let s='';const n=Math.max(2,Math.ceil(h*U/1.1));for(let i=0;i<n;i++)s+=`<g transform="${mTop(x,y,z+h*i/n)}">${shape(`fill="${c.r}" stroke="${i?c.r:'var(--ink)'}"`)}</g>`;return s+`<g transform="${mTop(x,y,z+h)}">${shape(`fill="${c.t}"`)}</g>`};
 const lines=(x:number,y:number,w:number,n:number,gap=.16,col='var(--ink)',op=.35)=>{let s='';for(let i=0;i<n;i++)s+=`<rect x="${x}" y="${y+i*gap}" width="${i==n-1?w*.6:w}" height=".05" rx=".025" fill="${col}" opacity="${op}" stroke="none"/>`;return s};
 const logo=(x:number,y:number,z:number,w:number)=>top(x,y,z,`<image href="/images/work/aksum/aksum-white.png" width="${w}" height="${f(w*137/612)}"/>`);
 return {P,ps,pp,top,left,right,box,ext,lines,logo,U};
}

export const sortDepth=(a:[number,string,string?][])=>a.sort((p,q)=>p[0]-q[0]).map(p=>`<g class="${p[2]||''}">${p[1]}</g>`).join('');
export const dots=(id:string,col:string)=>`<defs><pattern id="${id}" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".035" fill="${col}" stroke="none"/></pattern></defs>`;
export const disc=(r:number)=>(a:string)=>`<circle r="${r}" ${a}/>`;
