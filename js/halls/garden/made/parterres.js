// The narrow water gardens are level with the walk. The floor remains
// solid below the water. Every edge stops short of a road or gate, and
// all the stone, metal and flowers stay below the player's shins.
import { at,polar,rad } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C,S } from '../flora.js';
import { pad,lily } from './blooms.js';
import { rill } from './terraces.js';

const {max,min}=Math;

// Each tier of planting grows from one side of the inlet. A group of
// small leaves overlaps the big parent leaf, with open water in between.
function lilies(k,p,a,span,depth,c) {
  const h=.047;
  const n=max(2,Math.round(span/3.38));
  for(let i=0;i<n;i++){
    const t=pick(i,...p);
    const x=(span-2.39)*((i+.6*t+.2)/n-.5);
    const z=(depth-2.07)*(.84*pick(...p,i)-.42);
    const q=at(p,a,x,z);
    if(i===1&&n>3)continue;
    const b=a+2.4*i+12*t;
    for(let j=0;j<6;j++){
      const r=j===0?.54+.19*t:.18+.21*pick(j,i,...p);
      const pos=at(q,b+2.4*j,min(1.29,(depth-1.1)*.44)*Math.sqrt(j/5));
      pad(k,pos,r,h+.004*j,b+j,null,false);
    }
    if(t>.48||!i)lily(k,q,h+.044,.374+.189*t,c,7,b);
  }
}

export function pool(k,p,a,w,d,c) {
  const cut=min(d*.31,1.78);
  const point=(x,z)=>at(p,a,x,z);
  const corners=inset=>{
    const u=w*.5-inset, v=d*.5-inset, e=cut-.54*inset;
    return [[u-e,-v],[u,-v+e],[u,v-e],[u-e,v],[-u+e,v],[-u,v-e],[-u,-v+e],[-u+e,-v]].map(q=>point(...q));
  };
  const P=corners(0);
  k.polygon(P.slice().reverse().map(q=>k.v(q,.046)),k.paint('water',C.pool));
  const trim=(t,width,y,h,ink)=>{
    const A=corners(t),B=corners(t+width);
    for(const [i,l] of A.entries()){
      const j=(i+1)%A.length;
      k.slab([l,A[j],B[j],B[i]],y,h,ink);
    }
  };
  trim(-.46,.51,0,.109,k.paint('stone',0xdbd3bb));
  trim(-.074,.151,.108,.014,k.paint('inlay',0xb99258));
  trim(-.49,.07,.013,.06,k.paint('metal',0x986837));
  // A short, slotted bronze strainer under one end of the coping.
  for(let i=-2;i<=2;i++){
    const q=point(i*.21-w*.5+cut+1,0);
    k.box(q,.093,d+.47,.046,.079,C.bronze,a);
  }
  lilies(k,p,a,w,d,c);
}

// Locations are in the drawing of the room. The far side of the
// Hothouse is square, and the beds fit between the hot pipes and vents.
// On the lower path the planted shelves follow the curve of the wall.
export function parterre(k) {
  const {id,x,z}=k.part,p=[x,z];
  const along=(X,Z,w,d,a=0,c=C.cream)=>pool(k,at(p,0,X,Z),a,w,d,c);
  const fan=(t,r,w,d,c)=>pool(k,polar(p,r,t),rad(t),w,d,c);
  switch(id){
    case 'two-shadows-court':
      // The two suns project the same low fork across opposite ends
      // of the west walk. A brass sash separates the glass from water.
      for(const [lo,hi,mat,colour] of [[-133,-96,'shallows',0x7199bf],[-84,-47,'glazing',0xecc98b]]) {
        k.ring(p,21.09,3.84,.027,.035,k.paint(mat,colour),lo,hi,28);
        if(mat==='glazing')for(let j=1;j<7;j++){
          const t=lo+(hi-lo)*j/7;
          k.bar(polar(p,17.34,t),polar(p,21.13,t),.066,.053,.024,C.bronze);
        }
        for(const r of [17.34,21.13])k.ring(p,r,.16,.037,.052,C.brass,lo,hi,28);
        for(const t of [lo,hi])k.bar(polar(p,17.24,t),polar(p,21.2,t),.17,.036,.053,C.bronze);
      }
      rill(k,p,22.87,5.28,85,112,C.lilac,3);
      rill(k,p,22.87,5.28,116,153,C.lilac,2);
      rill(k,p,22.87,5.28,200,237,C.cream,1);
      break;
    case 'hothouse-court':
      for(const s of S) {
        along(12.16*s,-19.04,10.44,5.06);
        along(17.23*s,20.67,17.34,4.93);
      }
      break;
    case 'gold-flower-court':
      for(const [lo,hi] of [[30,66],[115,132],[176,223],[316,347]])
        rill(k,p,20.41,4.56,lo,hi,C.cream,3);
      break;
    case 'heliotrope-court':
      for(const s of S) {
        fan(s*44,26.36,11.67,4.26,C.pearl);
        fan(s*128,26.79,15.26,5.3,C.lilac);
      }
      break;
    case 'grafter-court':
      for(const s of S) {
        fan(s*40,29.31,7.21,7.56,s<0?C.cream:C.pearl);
        fan(s*137,28.48,17.67,6.94,C.lilac);
      }
      break;
    case 'sundial-court':
      rill(k,p,21.78,5.32,279,313,C.cream,5);
      rill(k,p,21.78,5.32,37,47,C.lilac,1);
      rill(k,p,20.86,6.22,125,157,C.lilac,2);
      rill(k,p,20.86,6.22,204,229,C.cream,3);
      break;
    case 'gardeners-court':
      for(const [lo,hi] of [[-5,14],[56,64],[117,140],[179,198],[237,255],[322,342]])
        rill(k,p,22.61,3.69,lo,hi,lo<90?C.cream:C.lilac,2);
      break;
    case 'umbel-court':
      for(const t of [35,127,214,358])
        fan(t,30.13,13.67,8.24,C.pearl);
      break;
    case 'lantern-riddle-court':
      for(const t of [-25,25,127,207])
        fan(t,22.78,10.07,5.73,C.lilac);
      break;
  }
}
