// High Water. The cold store still has its clerestory and most of its
// vault. The heaviest icicles hang from the four intersecting ribs.
import {made} from './made/made.js';
import {W,sides,at,point,polar,rad,angle,len,lerp,box2,solid,span,row,
  plinth,pier,finial,rib,windowBay,bowl,fang,frost,arcade,pew,rod} from './stone.js';
import {singer} from './relics.js';
import {fracture,shard,drift} from './ice.js';
import {half,niche,ice,entry} from './roof-courses.js';

// Ten metres across the face, seven to the back of the buttress.
// Stone mullions continue down to the sill beneath the creeping ice.
function lancet(k,p,a,hand=1,y=0){
  const q=point(p,a),w=10,heel=q(0,-.36);
  plinth(k,p,w,7,a,2.43,y);
  windowBay(k,heel,a,7.78,y+2.42,24.72,1.02);
  for(const s of sides){
    const v=q(s*4.27,-.32);
    pier(k,v,a,26.93,1.46,y+2.39);
    finial(k,q(s*4.19,2.27),a,y+13.15,6.8,.97);
    pier(k,q(s*4.19,2.27),a,10.74,1.61,y+2.42);
    rod(k,q(s*4.19,2.32),v,y+12.28,y+16.41,1.16,W.ash,1.15);
    rod(k,q(s*4.19,2.19),v,y+17.91,y+22.08,.91,W.quartz,.87);
    const edge=q(s*2.02,.33);
    k.box(edge,.21,.54,y+2.38,18.87,W.ash,a);
    for(const t of [10.48,19.66]){
      rib(k,q(s*1.97,.35),a,1.78,y+t,2.17,.21,.46,{simple:true,col:W.quartz});
    }
  }
  k.box(q(0,.31),8.6,.58,y+10.21,.31,W.quartz,a);
  k.box(heel,9.93,2.09,y+27.42,1.95,W.ash,a);
  k.box(heel,10,2.42,y+29.31,.44,W.granite,a);
  k.box(heel,10,2.51,y+29.74,.26,W.snow,a);
  frost(k,q(-3.42,.61),q(3.42,.61),y+10.35,3);
  frost(k,q(-3.1,.57),q(3.1,.57),y+27.53,3.65);
  shard(k,q(hand*2.72,1.19),a,2.9,3.14,9.9,y+2.39,hand*.68);
  shard(k,q(hand*1.37,1.03),a,3.83,3.46,4.86,y+2.39,hand*.71,W.frost);
  drift(k,q(hand*1.23,2.28),a,5.1,2.12,.66,y+2.43);
}

// The glints sit at different depths in a worn, vitrified floor.
// Keep all insets below the hostile markers.
const compass=made('compass',function compass(k,o,r){
  const pt=(t,d)=>polar(o,r*d,t);
  const col=0xa7c4d3,edge=0x79a2b4;
  for(let j=0;j<12;j++){
    const t=j*30;
    k.slab([pt(t,.29),pt(t+10,.83),pt(t+15,.91),pt(t+20,.83)],.018,.003,col);
    for(const s of sides){
      k.bar(pt(t+15,.91),pt(t+15+s*14,.33),.149,.021,.005,edge);
      k.bar(pt(t,.61),pt(t+s*11,.81),.118,.021,.005,edge);
    }
    k.bar(pt(t,.09),pt(t,j%3?.32:.52),.074,.026,.005,W.bronze);
  }
  for(const d of [.092,.295,.325,.51,.91])k.ring(o,r*d,.072,.027,.004,d<.5?W.bronze:edge,0,360,64);
  const layer=k.layer;
  k.layer='steam';
  for(let j=0;j<24;j++){
    const t=j*15;
    k.slab([o,pt(t,.94),pt(t+15,.94)],.031,.003,j%2?W.clear:W.frost);
  }
  k.layer=layer;
});

function lookdown(k){
  arcade(k,row([-19,-221],[19,-221],3),23,{w:2.4,glass:true,spires:true});
  for(const s of sides){
    const x=17.6*s;
    pier(k,[x,-204],half,13.95,2.71);
    rib(k,[x,-212.5],half,7.68,13.93,9.3,1.01,1.85);
    niche(k,[x,-212],half*s,12.28,10.24);
    bowl(k,[s*8.51,-198],0,1.4);
    fang(k,[x,-206.15],9.2,1.2,9.11);
  }
  fracture(k,[[-15,-213],[-9,-210],[-6,-204],[2,-202],[4,-195],[8,-191]]);
}
function west(k){
  for(const j of [-1,0,1]){
    const p=[-114,-102+j*10.05];
    lancet(k,p,-half,j?1:-1);
    bowl(k,[-107,p[1]],-half,1.21);
  }
  for(const z of [-123,-81]){
    const p=[-108.6,z];
    singer(k,p,-half,8.83,0,true);
    ice(k,[-115,z],0,7.47,9.1,16.4,1.83);
  }
  entry(k,'p-w6-3',6.9,18.74,2.57);
  drift(k,[-100,-122],0,13.62,6.45,.83);
}
function east(k){
  const p=[103,-88],a=half;
  for(const s of sides){
    const v=[p[0],p[1]+s*20];
    pier(k,v,half,12.85,3.56);
    ice(k,[111,v[1]],0,10,8.74,s>0?18.4:25.31,-1.18);
    bowl(k,[98,v[1]],0,1.37);
  }
  rib(k,p,a,18.8,12.82,12.55,1.52,4.44);
  const radius=18.8,H=radius*1.07,R=(radius*radius+H*H)/(2*radius);
  for(let i=-4;i<=4;i++){
    const d=i*3.45,x=Math.abs(d)-radius+R;
    const top=13.29+12.55/H*Math.sqrt(R*R-x*x),drop=i===0?16.73:7.5+(i*i%5);
    fang(k,at(p,a,d),top-drop,1.36,drop);
  }
  const {q}=entry(k,'p-w6-sec',4.22,11.15,2.13);
  frost(k,q(-3.37,0),q(3.37,0),11.52,4.11);
  ice(k,[91,-109],0,8.61,7.82,8.43,.78);
  fracture(k,[[104,-71],[98,-77],[98,-81],[87,-90],[87,-99],[92,-104]]);
}
function vault(k){
  for(const s of sides){
    const p=[168,-88+s*9.44];
    plinth(k,p,10,3.52,0,2.42);
    for(let j=-1;j<=1;j++){
      const v=[168+j*2.77,p[1]];
      k.drum(v,.8,2.42,1.48,W.ash,10,.54);
      k.drum(v,.72,3.88,.29,W.gold,10,.65);
      k.drum(v,.24,4.16,.38,W.quartz,8,.12);
    }
    drift(k,[164,p[1]],0,8.7,6.31,.77);
  }
  niche(k,[174,-88],half,13,11.37,0,true);
  k.ring([168,-88],3.8,.091,.02,.004,W.gold,0,360,48);
}
function antechamber(k){
  compass(k,[0,2],11.58);
  for(const s of sides){
    const x=21.2*s;
    pier(k,[x,2],half,17.31,3.82);
    finial(k,[x,2],half,17.31,9,2.66);
    bowl(k,[s*16.01,7.52],0,1.47);
    pew(k,[s*13.72,17.51],Math.PI,6.7);
    drift(k,[s*17,15],0,7.55,5.12,.59);
  }
  rib(k,[0,2],0,19.92,17.27,16.41,1.64,2.33,{breach:true});
  niche(k,[0,-17.38],0,13.54,11.26);
  fracture(k,[[-19,14],[-9,6],[-5,7],[6,2],[9,4],[18,-1]],.124,.035);
}

const O=[0,118],post=t=>polar(O,26,t);
// A short stair climbs to a statue rather than another traversable
// landing. Its lower risers abut the floor outside the Tide circle.
function stair(k,t){
  const p=polar(O,24.96,t),a=rad(t),q=point(p,a);
  plinth(k,p,6.24,4.22,a,2.42);
  for(let i=0;i<9;i++){
    const v=q(0,2.33+i*.395),h=(9-i)*2.42/10;
    k.box(v,5.87,.408,0,h,W.ash,a);
    k.box(v,5.93,.414,h-.041,.061,W.snow,a);
  }
  solid(k,q(0,3.93),5.94,3.63,a);
  for(const s of sides){
    const v=q(s*3.16,3.88);
    k.rake(q(s*3.16,1.89),q(s*3.16,5.85),.48,2.13,-.26,.81,W.quartz);
    solid(k,v,.58,4.09,a);
    bowl(k,q(s*4.35,2.92),a,1.06);
  }
  singer(k,p,a,8.78,2.41,true);
}
function rotunda(k){
  const spring=18.72;
  compass(k,O,17.8);
  for(const s of sides){
    const x=s*26;
    lancet(k,[x,118],s*half,s);
    stair(k,s*134);
    for(const t of [22,76,104,158]){
      const P=post(s*t),a=rad(s*t);
      pier(k,P,a,spring,2.89);
      finial(k,P,a,spring,10.8,1.81);
      if(t===22||t===158)bowl(k,polar(O,21.63,s*t),a,1.44);
    }
    for(const [l,r] of [[22,76],[104,158]]){
      const p=post(l*s),q=post(r*s);
      rib(k,lerp(p,q,.5),angle(p,q),len(p,q)/2-.93,spring,12.46,1.16,1.85);
    }
  }
  for(const t of [22,-22,76,104]){
    rib(k,O,rad(t)-half,25.01,spring-.04,15.48,1.35,1.96);
  }
  for(const s of sides){
    const p=post(s>0?22:158),q=post(s>0?-22:-158);
    const v=lerp(p,q,.5),r=len(p,q)/2;
    rib(k,v,0,r-.94,spring,12.52,1.19,1.91);
    const b=k.c.lay.road(s>0?'p-w6-8':'p-w6-9');
    k.fit?.openings.push({what:b.id+' arcade',a:[0,89],b:[0,147],left:q,right:p});
  }
  // The boss of the vault ties all four ribs together. Additional
  // drips are keyed into its outer stone rings, not suspended in air.
  k.drum(O,4.79,32.14,2.8,W.granite,16,6.23);
  k.drum(O,5.12,32.04,.52,W.gold,16);
  k.drum(O,4.86,31.35,.81,W.frost,16);
  fang(k,O,9.24,2.53,22.25);
  for(let j=0;j<10;j++){
    const h=7.22+(j*7%11);
    const p=polar(O,3.72,j*36);
    fang(k,p,31.44-h,j%2?.87:1.35,h,rad(j*36));
  }
  fracture(k,[[-24,119],[-17,121],[-15,118],[-7,122],[-1,119],[1,123],[10,125],[14,132]],.17,.035);
}
function south(k){
  entry(k,'p-w6-9',8.21,17,2.63);
  for(const s of sides){
    const a=s*half,x=s*17.54;
    niche(k,[x,207],a,14,11.39,0,true);
    bowl(k,[s*11.83,207],a,1.35);
    ice(k,[x,219],0,7.12,9.23,18.22,-s*2.12);
  }
  fracture(k,[[-14,216],[-9,215],[-5,209],[-8,207],[-4,201],[6,197]]);
}

function windows(k,b){
  const {a,pt,L}=span(b);
  const s=b.id==='p-w6-1'?1:-1;
  const y=b.parts[0][2];
  for(let j=0;j<3;j++){
    const p=pt(L*.5+(j-1)*10.07,s*(b.w+3.55));
    k.slab(box2(p,6.84,4.43,a),y-19,18.22,W.granite,box2(p,10.07,7.44,a));
    k.box(p,10.07,7.44,y-.81,.81,W.quartz,a);
    k.fit?.decks.push({P:box2(p,10.07,7.44,a),y});
    lancet(k,p,s<0?a:a+Math.PI,j===1?-1:1,y);
  }
}
function iceBridge(k,b){
  for(let i=-2;i<=2;i++){
    k.run(b,i*2.25,2.18,i%2?0x83acbf:0x91afc6);
  }
  for(const s of sides)k.run(b,s*4.11,.088,W.bronze,.031);
}
export const rooms={'cold-landing-n':lookdown,'window-bay-w':west,'glacier-ledge-e':east,
  'frost-vault':vault,'sunken-ante':antechamber,'icicle-rotunda':rotunda,'bear-approach-s':south};
export const roads={'p-w6-1':windows,'p-w6-7':windows,'p-w6-5':iceBridge,'p-w6-8':iceBridge};
export const views={
  'cold-landing-n':[[0,0,176,8,9],[165,17,[0,1,-205],31,59]],
  'window-bay-w':[[-2,2,81,7,10],[95,11,[-102,4,-102],29.7,64]],
  'glacier-ledge-e':[[-8,3,-79,7,11],[-73,18,[96,0,-88],39,58]],
  'frost-vault':[[-5,0,-90,6,7],[-81,16,[166,-4,-88],24,58]],
  'sunken-ante':[[1,6,0,10,9],[16,23,[0,-5,0],33,56]],
  'icicle-rotunda':[[0,-9,180,9,10],[180,16,[0,.47,118],41,60]],
  'bear-approach-s':[[0,-6,180,7,9],[162,18,[0,-4,206],32,58]]
};
