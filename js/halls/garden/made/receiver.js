// The collector's glasshouse. Its front columns stand on the original
// ring of eight surveyed feet. A pair of stone buttresses in the water
// carries the back of the roof, clear of the two paths from the court.
import { angle, at, hoop, len, lerp, rad } from '../../hours/kit.js';
import { C, S, lantern, layer, root, sprays } from '../flora.js';
import { pier } from '../glass.js';
import { roof } from './ironhouse.js';
import { finial, path, upright } from './metalwork.js';
import { golden, leaflet } from './leaves.js';

const {PI,sin,cos}=Math;

// In the shade of the collector only the young tips are still green.
// A few of the smaller fibres hang back down between the pillars.
export function climber(k,p,a,h,seed) {
  const spiral=(t,u,r)=>{
    const v=seed+7.51*t+.41*sin(15*t+seed)+u;
    return [r*cos(v),h*t,r*sin(v)];
  };
  const stalk=path(11,t=>[...spiral(t,0,.81+.17*cos(6.18*t)),.31-.16*t+.07*sin(9.1*t)]);
  root(k,p,a,stalk,C.white);
  for(const phase of [-.6,.82]) {
    const wire=path(9,t=>[...spiral(t,phase*(1+.65*sin(11*t+seed)),.89+.16*cos(6.18*t)),.158-.11*t]);
    root(k,p,a,wire,phase<0?C.shadow:C.bark);
    for(let i=0;i<11;i++){
      const t=.48+i*.046;
      const [x,y,z]=spiral(t,phase*(1+.65*sin(11*t+seed)),.89+.16*cos(6.18*t));
      const foot=at(p,a,x,z);
      for(const s of S){
        const d=seed+t*17+s*golden,r=.46+.29*cos(7*t+seed);
        leaflet(k,k.v(foot,y),k.v(at(foot,d,r),y+r*(.37*s-.29)),
          .42,k.paint('leaf',i%2?0x587650:0x869256),.27,true);
      }
    }
  }
}

function arcade(k,b,c,h) {
  const p=lerp(b,c,.5),a=angle(b,c),r=len(b,c)/2;
  const spring=h-r-.42;
  k.bar(b,c,1.72,h-.31,.61,C.stone);
  k.bar(b,c,1.89,h+.29,.17,C.chalk);
  k.bar(b,c,1.97,h+.47,.12,C.bronze);
  for(const [w,m,d,col] of [[.36,.83,1.29,C.lime],[.41,.107,1.54,C.bronze],
      [-.17,.14,1.43,C.copper],[-.41,.17,1.32,C.iron]])
    hoop(k,p,spring,r+w,m,d,col,a,-90,90,24);
  for(const e of S) {
    const q=at(p,a,e*r);
    k.box(q,2.16,2.16,spring-.44,.42,C.lime,a);
    k.box(q,2.25,2.25,spring-.03,.143,C.bronze,a);
    k.box(q,1.93,1.93,spring+.11,.19,C.stone,a);
  }
  k.box(p,.81,1.66,h-1.16,1.03,C.lime,a);
  k.box(p,.65,1.78,h-.94,.21,C.brass,a);
}

export function receiver(k,p,posts) {
  const a=PI/2, P=(u,v)=>at(p,a,u,v);
  const h=10.6, r=len(posts[3],posts[5])/2, depth=27*cos(PI/8);
  for(const [i,j] of [[1,2],[2,3],[5,6],[14,15]]) {
    arcade(k,posts[i],posts[j],i===14?7.46:h);
  }
  for(const j of [1,2,3,5,6,14,15]){
    const top=j>=14?7.46:h;
    climber(k,posts[j],rad(j*22.5),top,1.14*j);
    if(j===3||j===5)continue;
    if(j===1||j===6)lantern(k,posts[j],top+.57,1.92,C.cream);
    else finial(k,posts[j],top+.51,1.48);
  }
  // The short fourth pedestal now receives the trunk behind the flower.
  // Three hoops carry the barrel, the forward one on iron brackets.
  const front=depth-5.36,back=depth+11.56;
  for(const s of S){
    const q=P(s*r,-depth),u=P(s*r,-back),B=upright(k,q,a);
    k.box(u,4.82,4.82,-k.y-1,k.y+.48,C.slate,a);
    k.box(u,5.12,5.12,-.52,.52,C.stone,a);
    layer(k,'surrounds',()=>pier(k,u,h,2.62,a));
    arcade(k,q,u,h);
    k.bar(q,P(s*r,-front),1.7,h-.39,.82,C.stone);
    k.bar(q,P(s*r,-front),1.9,h+.44,.18,C.bronze);
    for(const d of [-.59,.59]){
      const arm=path(15,t=>B(d,h-4.03+3.74*sin(t*PI/2),t*5.36));
      k.tube(arm,.183,k.coat(C.copper),{n:7});
      k.tube([B(d,h-2.37,.27),B(d,h-.24,3.05)],.082,k.coat(C.brass),{n:6});
    }
    for(const level of [-1.4,-5.61,-9.87])k.box(u,5.12,5.12,level,.41,C.base,a);
    // Main root bifurcating from the foot, draped over the cornice.
    const bough=(pts,col=C.white)=>root(k,p,a,pts.map(([x,y,z,w])=>[s*x,y,z,w]),col);
    bough([[r,.03,-depth,.62],[r-.34,2.33,-depth+.63,.61],[r+.58,4.85,-depth+.85,.56],
      [r-.64,7.34,-depth+1,.51],[r-.81,8.83,-depth+2.53,.43],
      [r-.53,10.82,-front+.42,.49],[9.91,13.45,-front+.75,.5],
      [8.67,16.18,-front+.56,.39],[7.81,17.44,-front+.47,.34],
      [4.98,19.96,-front+.19,.29],[1.77+s,20.83,-front+.39,.091]]);
    bough([[r-.64,7.34,-depth+1,.28],[10.91,9.64,-depth+1.5,.34],
      [13.66,11.58,-22.76,.37],[15.54,10.39,-20.04,.33],[18.9,9.78,-17.99,.27],
      [20.21,8.46,-17.82,.22],[20.17,7.91,-17.31,.18],[19.76,5.37,-16.63,.03]],C.bark);
    bough([[8.67,16.18,-front+.56,.22],[7.7,16.22,-front+.82,.21],[6.62,17.72,-front+.54,.17],
      [5.34,18.43,-front+.86,.088],[4.38,18.32,-front+.41,.024]],C.bark);
    bough([[9.91,13.45,-front+.75,.36],[9.57,12.59,-depth,.46],
      [9.23,11.15,-depth-4.73,.32],[10.43,10.06,-depth-6.85,.24],
      [10.05,7.72,-depth-7.3,.12],[10.33,5.62,-depth-7.69,.024]]);
    sprays(k,P(s*13.66,-22.76),11.58,3.8+.78*s,a,C.leaf);
    sprays(k,P(s*9.96,-front+.66),13.52,2.61-.39*s,a,C.leaf);
    sprays(k,P(s*8.64,-front+.51),16.09,2.81+.42*s,a,C.cream);
  }
  const stations=[back,depth,front];
  for(const [j,z] of stations.entries()) {
    const q=P(0,-z),height=h+.59;
    hoop(k,q,height,r+.34,.73,.88,C.iron,a,-90,90,44);
    hoop(k,q,height,r+.39,.1,1.03,C.brass,a,-90,90,44);
    hoop(k,q,height,r-.21,.13,1.04,C.bronze,a,-90,90,44);
    if(j<2)roof(k,q,P(0,-stations[j+1]),a,r,height,1.89,C.ice,j);
  }
}
