// Three witnesses. The same carvings appear along the route, on the
// faces of the plinths and on the three seals at the knights' feet.
import { made } from './made/made.js';
import { C,at,angle,len,loc,lerp,pi,rad,polar,signs,mark,base,brazier,banner,arcade,line,
  curve,rod,gate,roadFrame,runner,carpetBridge,grate,solid } from './stone.js';
import { rank,guard,throne,canopy } from './regalia.js';
import { niche,viaduct } from './avenue.js';

// Flat silhouettes designed to read from a very low or very high camera.
// Drawing them from the same sections keeps all three clues consistent.
const sign=made('sign',function sign(id,shape,ink,light) {
  if(id===1) {
    shape([[-1.07,-.42],[.47,.53],[.54,.46],[-.96,-.56]],ink);
    shape([[-.51,-.1],[.09,.25],[.94,.21],[.54,-.12],[.8,-.4],[.14,-.32]],ink);
    shape([[-.36,-.12],[-.21,.02],[.51,-.28]],light);
  } else if(id===2) {
    shape([[-1.28,-.47],[.91,.36],[.97,.25],[-1.27,-.58]],ink);
    shape([[.5,.41],[1.4,.54],[.69,.052]],ink);
    shape([[-.53,-.46],[-.78,.07],[-.92,.01],[-.69,-.53]],ink);
  } else {
    shape([[-.71,-.51],[-.71,.14],[-.38,.5],[.28,.51],[.61,.34],[.84,-.11],[.39,-.51]],ink);
    shape([[-.35,.16],[.59,.14],[.35,.04],[-.41,.01]],light);
    for(const u of [-.16,.04,.24])shape([[u,-.1],[u+.07,-.1],[u+.03,-.38],[u-.04,-.38]],light);
  }
});

const carving=made('carving',function carving(k,p,a,id,y,s=1) {
  const pt=loc(p,a);
  k.box(p,3.76*s,.146,y-.76*s,1.52*s,C.bronze,a);
  k.box(pt(0,.084),3.51*s,.091,y-.653*s,1.31*s,C.bone,a);
  const stamp=(P,c)=>k.section(pt(0,c===C.iron?.158:.212),a,P.map(([x,b])=>[x*s,y+b*s]),.062,c);
  sign(id,stamp,C.iron,C.gilt);
});

const plaque=made('plaque',function plaque(k,p,a,id) {
  base(k,p,a,5.33,2.31,3.72);
  carving(k,at(p,a,0,1.11),a,id,2,1.21);
});

function cloister(k) {
  const row=line([166,102.61],[201,102.61],3);
  arcade(k,row,{spring:9.78,rise:7.41,lights:true,flags:1});
  runner(k,[201,118],[162,118]);
  rank(k,[180,131.46],pi,5);
  grate(k,[197,129],0);
}

function folded(k) {
  for(const x of [44.22,62,79.78]){
    plaque(k,[x,104.67],0,1);
    const q=[x,103.89];
    k.drum(q,.168,3.69,6.66,C.bronze,8);
    banner(k,[x,104.44],0,10.24,5.33,2.97);
    rod(k,q,[x,104.44],10.15,10.15,.186,C.bronze);
  }
  for(const x of [41,61,81])rank(k,[x,138.59],pi,4);
  runner(k,[95,118],[37.77,118]);
}

function lance(k) {
  const points=line([-106,94.61],[-69,94.61],3);
  arcade(k,points,{spring:12,rise:8.91,w:3.38});
  for(const p of points)carving(k,at(p,0,0,-1.27),pi,2,2.71,.77);
  gate(k,'p-lg-vest',false,5.73,{span:12.6,spring:11,rise:7.31});
  for(const x of [-104,-65])plaque(k,[x,61.68],0,2);
  grate(k,[-103,76],0,5.46,4.21);
}

function helmet(k) {
  arcade(k,line([-85,-68],[-85,-55],2),{spring:9,rise:6.86,fret:true});
  plaque(k,[-61,-76.7],0,3);
  for(const s of signs) {
    rank(k,[-61+s*10.71,-72.18],0,2);
    brazier(k,[-61+s*15.4,-55],1.17);
  }
  const b=roadFrame(k.c.lay.road('p-hb-rot'));
  runner(k,b.pt(-27),b.pt());
}

const witness=made('witness',function witness(k,id,p,q) {
  // Face the shield, front panel and chest directly down the radius.
  const a=angle(p,q)+pi/2,seal=lerp(p,q,11.88/len(p,q));
  base(k,q,a,6,5,1.67);
  guard(k,q,a,1.67,.94);
  carving(k,at(q,a,0,2.42),a,id,.897,.92);
  k.drum(seal,3.67,.024,.011,C.bronze,32);
  k.drum(seal,3.29,.035,.006,C.gold,32);
  k.ring(seal,3.05,.079,.041,.004,C.gilt,0,360,32);
  sign(id,(P,tone)=>k.slab(P.map(([x,b])=>at(seal,a,x*1.64,-b*1.64)),
    tone===C.iron?.041:.047,.005,tone),C.iron,C.gilt);
  // The gold studs give the order of the signs, clockwise from the
  // north witness. Helm first, then folded standard, then lance.
  const count=[3,1,2].indexOf(id)+1;
  for(let i=0;i<count;i++)k.drum(at(seal,a,.64*(i-(count-1)/2),1.97),.197,.041,.009,C.light,8);
});

function rotunda(k) {
  const p=[72,-32],turn=rad(22.5);
  for(const id of [1,2,3])witness(k,id,p,mark(k,'z-wit-'+id));
  for(const r of [6.41,7.14,16.72,17.21,20.47])k.ring(p,r,.16,.026,.004,C.bronze,0,360,60);
  // A throne stands between the first sign and the narrow service
  // arch. One withdrawn leaf is just visible against its east side.
  throne(k,polar(p,26.54,22.5),turn,.72);
  canopy(k,polar(p,29.91,22.5),turn,11.3,{w:2.13,rise:6.45,spring:8,flags:false});
  gate(k,'p-rot-rob',false,4.26,{spring:5.11,rise:4.52,w:1.56,span:9.37});
  const b=roadFrame(k.c.lay.road('p-rot-rob'));
  const hinge=b.pt(-4.26,-3.88);
  const q=at(hinge,b.a,-1.72);
  k.box(q,3.52,.31,0,4.82,C.hide,b.a);
  solid(k,q,3.56,.41,b.a);
  for(const y of [.66,2.42,4.12])k.box(q,3.59,.44,y,.17,C.bronze,b.a);
  for(const d of [-45,76,162,198]){
    const v=polar(p,26.72,d);brazier(k,v,1.28,rad(d));
  }
  gate(k,'p-hb-rot',true,5.42,{span:16.11,spring:11,rise:9,w:2.74,flags:-1});
  arcade(k,curve(p,28.4,302,342,2),{spring:11,rise:7.71,fret:true});
}

function postern(k) {
  const b=roadFrame(k.c.lay.road('p-rot-rob'));
  runner(k,b.pt(b.L),[202,-146],4.31);
  gate(k,'p-rot-rob',true,12.94,{span:10.14,spring:7.66,rise:5.31,w:2.42});
  for(const id of [1,2,3])plaque(k,[185+8*id,-154.47],0,id);
  grate(k,[203,-131.75],0);
}

export const rooms={
  'oath-cloister':cloister,'folded-standard-hall':folded,'lance-gallery':lance,
  'witness-vestry':k=>niche(k,[-156,78],-pi/2,{trophy:(k,p,a)=>plaque(k,p,a,3)}),
  'helm-balcony':helmet,'witness-rotunda':rotunda,'robing-door-landing':postern,
};
export const roads={
  'p-oc-fs':(k,b)=>viaduct(k,b,{n:3,flags:false}),
  'p-lg-hb':(k,b)=>viaduct(k,b,{n:3,red:false}),
  'p-hb-rot':carpetBridge,'p-rot-rob':(k,b)=>k.run(b,0,4.31,C.red),
};
export const edits={
  'p-oc-fs':{b:{room:'folded-standard-hall',x:.45,y:-4/44}},
  'p-rot-rob':{a:{room:'witness-rotunda',x:0,y:0},b:{room:'robing-door-landing',x:8/44,y:-4/34},width:7.4},
};
export const views={
  'oath-cloister':[[8,0,90,9,8],[53,17,[185,4,117],35,53]],
  'folded-standard-hall':[[11,-4,70,9,10],[-14,15,[62,4,119],46,54]],
  'lance-gallery':[[7,2,91,8,10],[122,16,[-88,8,80],45,54]],
  'witness-vestry':[[6,0,90,9,6],[77,13,[-159,7,78],18,55]],
  'helm-balcony':[[1,8,0,8,9],[13,16,[-61,8,-63],34,55]],
  'witness-rotunda':[[0,10,-13,11,11],[-12,25,[72,8,-34],55,52]],
  'robing-door-landing':[[-2,6,-29,9,9],[-78,16,[196,7,-142],34,54]],
};
