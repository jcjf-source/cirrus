// A handful of swept leaves caught at a plinth or a turn of the
// parapet. Shorter, darker fragments sit closest to the wet edge.
// The fallen leaves are part of the floor batch, always below a boot.
import { at,angle,len,lerp } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';

const summer=[0x8a713c,0x775428,0xb38749,0x5d6243,0x898450,0xc8aa64,0xe3ccb4];
const shade=[0x515738,0x596f49,0x9a904f,0x514b2b,0x665741,0xa87a61,0xafa2af];
const clear=new Set(['heliotrope-court','umbel-court','gardeners-court','root-above-court','roof-entry-s','second-blade']);

function fall(k,p,a,side,spread,n) {
  const cool=k.y<5,tones=cool?shade:summer;
  const seed=pick(...p,a);
  for(let j=0;j<n;j++) {
    const f=pick(j,seed,2),lean=pick(j,seed,3);
    const v=.27+spread*f*f;
    const q=at(p,a,(lean-.5)*(1.6+1.66*v),v*side);
    if(k.c.lay.shapeOf(...q)?.id!==k.part.id) continue;
    const h=.021+.011*lean,t=a+side*5.7*pick(seed,j);
    const d=(.09+.23*pick(seed,j,4))*(1-.32*f);
    const w=d*(.25+.36*pick(seed,j,5));
    const V=(x,z,y=0)=>k.v(at(q,t,x*d,z*w),h+y);
    const c=k.paint('mosaic',tones[Math.floor(pick(j,seed,6)*tones.length)]);
    const root=V(-.91,0),tip=V(1,.17,.018*lean),mid=V(-.19,-.1,.043);
    const left=V(-.23,.92),right=V(.11,-1,.011);
    k.polygon([mid,root,left,tip],c,.66);
    k.polygon([mid,tip,right,root],c,1.16);
  }
}

export function windrow(k,l,r) {
  if(clear.has(k.part.id))return;
  const a=angle(l,r),d=len(l,r);
  const n=Math.floor(d*.103+pick(...l,9));
  for(let j=0;j<n;j++){
    const seed=pick(...r,j),pt=lerp(l,r,(j+seed*.72+.13)/n);
    const side=k.c.lay.shapeOf(...at(pt,a,0,.75))?.id===k.part.id?1:-1;
    fall(k,at(pt,a,0,.27*side),a,side,1+seed*4.73,10+Math.floor(12*seed));
  }
}

export function leafDrift(k,p,w,d,a) {
  if(clear.has(k.part.id) || k.part.parts || !k.part.outline || k.overhead || k.layer!=='structure')return;
  const t=pick(...p);
  if(t<.24)return;
  const side=t>.63?-1:1;
  fall(k,at(p,a,(pick(...p,6)-.5)*w,side*d*.5),a,side,Math.min(3.48,w*.43+1),12);
}
