// The things that belong to one level and no other, as the grey basilica draws them.
import {made} from './made/made.js';
import {W,at,sides,point,polar,angle,len,lerp,rad,span,solid,centre,box2,plinth,pier,finial,rib,
  windowBay,frost,fang,bowl,rod,hoop,motion} from './stone.js';
import {shard,drift} from './ice.js';
import {rose,shrine,singer} from './relics.js';
import {crossing as bridge} from '../realms/ground.js';
const iron=0x273241;

export const tomb=made('tomb',function tomb(k,p,a,open=false){
  const q=point(p,a);
  for(const s of sides){
    const wall=q(s*5.09,-.53);
    k.box(wall,1.82,4.94,0,10.84,W.ash,a);
    solid(k,wall,1.82,4.94,a);
    pier(k,q(s*4.77,1.84),a,7.74,2.18);
    finial(k,q(s*4.77,1.84),a,7.74,3.3,1.5);
  }
  k.box(p,12,6,10.74,.91,W.granite,a);
  k.box(p,12,6,11.65,.35,W.snow,a);
  drift(k,q(1.2,.3),a,8.67,4.47,.44,12);
  frost(k,q(-5,2.75),q(5,2.75),10.76,2.26);
  rib(k,q(0,2),a,4.11,7.64,2.58,.8,1.62);
  if(open)return;
  k.box(q(0,-2.53),8.54,.94,0,10.87,W.night,a);
  for(let j=0;j<3;j++){
    const y=.71+2.83*j;
    k.box(q(0,-.26),8.6,4.69,y,.52,W.slate,a);
    k.box(q(0,1.95),8.65,.41,y+.21,.24,W.ash,a);
    k.box(q(0,1.97),1.43,.46,y+.15,.27,W.bronze,a);
    if(j!==1){
      k.box(q(0,-.42),6.64,2.8,y+.52,1.11,W.granite,a);
      k.box(q(0,-.42),6.88,2.98,y+1.61,.26,W.ash,a);
    }
  }
  solid(k,p,8.6,5.2,a);
});

export const emberAltar=made('emberAltar',function emberAltar(k,p){
  for(const [r,w,c] of [[2.7,.61,W.slate],[3,.107,W.bronze],[8.42,.21,W.granite],[8.76,.075,W.gold],[15,.163,W.slate]])
    k.ring(p,r,w,.023,.006,c,0,360,64);
  plinth(k,p,5,5,0,.32);
  k.drum(p,2.28,.32,.21,W.quartz,12,2.08);
  k.drum(p,1.96,.53,1.11,W.bronze,12,1.48);
  k.drum(p,1.52,1.64,.23,W.gold,12,1.98);
  k.drum(p,2,1.87,.24,W.snow,12,1.97);
  k.drum(p,.96,2.1,.1,W.bronze,12,.93);
});

export const headstone=made('headstone',function headstone(k,p,a,h=3,lean=0){
  const w=.61*h;
  plinth(k,p,w*1.22,w*.8,a,h*.21);
  const poly=[[-.5,.19],[.5,.19],[.5+lean,.83],[.32+lean,.968],[lean,1],[-.32+lean,.968],[-.5+lean,.83]];
  k.section(p,a,poly.map(([x,y])=>[x*w,y*h]),w*.31,W.granite);
  k.record(p,w,w*.3,h*.19,h*.81,a,W.granite,'grave marker');
  k.box(at(p,a,lean*w*.66,.156*w),.52*w,.06,.45*h,.27*h,W.slate,a);
  k.box(at(p,a,lean*w*.66,.178*w),.065*w,.073,.477*h,.19*h,W.bronze,a);
  k.box(at(p,a,lean*w*.66,.178*w),.26*w,.073,.58*h,.04*h,W.bronze,a);
  k.box(at(p,a,lean*w),.64*w,.4*w,.96*h,.06*h,W.snow,a);
  drift(k,p,a,w*2,w*1.72,.192*h);
});

export const grille=made('grille',function grille(k,l,r,h=2.78,y=0){
  const d=len(l,r),a=angle(l,r);
  if(y===0)solid(k,lerp(l,r,.5),d,.48,a);
  k.bar(l,r,.48,y,.33,W.granite);
  for(const v of [.32,.72])k.bar(l,r,.21,y+h*v,.112,iron);
  const n=Math.ceil(d/.79);
  for(let i=0;i<=n;i++){
    const p=lerp(l,r,i/n),t=i%3?.92:1;
    k.box(p,.115,.135,y+.29,h*t-.4,iron,a);
    k.drum(p,.186,y+h*t-.17,.44,W.slate,5,.012,a);
  }
});

export const frostLamp=made('frostLamp',function frostLamp(k,p,a,y){
  motion(k,p,y,a,'swing',.84,()=>{
    const bottom=y-5.51;
    rod(k,p,p,y,bottom+1.38,.084,iron);
    k.drum(p,.84,bottom, .17,iron,6,.84);
    k.drum(p,.72,bottom+.15,1.17,W.clear,6,.54);
    for(let j=0;j<6;j++){
      const s=polar(p,.69,j*60);
      rod(k,s,lerp(s,p,.19),bottom,bottom+1.3,.111,iron);
    }
    k.drum(p,.88,bottom+1.27,.51,iron,6,.13);
  },p[0]*.81,.08);
});

export const fallenBell=made('fallenBell',function fallenBell(k,p,a){
  // Ice has broken off the yoke. The dropped bell is embedded in
  // the snow, and the yoke lies across it still.
  k.drum(p,5.21,-.68,1.65,W.bronze,24,5.14);
  solid(k,p,10.5,10.5,a);
  for(const [r,y,h,R,c] of [[5.22,.87,.49,5,W.gold],[5,1.36,1.13,3.65,W.bronze],
     [3.67,2.47,4.24,3.11,W.bronze],[3.5,3.2,.44,3.58,W.gold],
     [3.19,6.63,.31,3.21,W.gold],[3.13,6.91,1.48,1.31,W.bronze]]){
    k.drum(p,r,y,h,c,24,R);
  }
  drift(k,p,a,6.35,6.08,.9,7.64);
  hoop(k,p,9.2,1.45,.45,.73,W.bronze,a,0,360,20);
  k.bar(at(p,a,-6.31),at(p,a,5.53),1.44,9.07,.88,W.timber);
  frost(k,at(p,a,-6.22,.57),at(p,a,-.82,.57),9.11,4.8);
  drift(k,p,a,16,13,1.07);
});

export const doors=made('doors',function doors(k,p,a=0){
  const q=point(p,a);
  for(const s of sides){
    const wall=q(s*5.66);
    k.box(wall,2.66,5.8,0,17.88,W.ash,a);
    solid(k,wall,2.66,5.8,a);
    pier(k,q(s*5.61,1.61),a,10.02,2.71);
    finial(k,q(s*5.61,1.61),a,10.02,7.97,1.81);
    k.box(q(s*2.12),4.27,.69,0,10.77,W.coal,a);
    for(let j=0;j<6;j++){
      const u=(j+.5)*.708;
      const h=10+5.9*(1-u/4.5);
      k.box(q(s*u,.27),.66,.43,0,h,j%2?W.coal:W.timber,a);
    }
    for(const y of [2.17,5.54,8.95]){
      k.box(q(s*2.49,.53),3.76,.24,y,.365,iron,a);
      for(const u of [1.16,3.14,3.53])k.box(q(s*u,.654),.18,.21,y+.07,.21,W.bronze,a);
    }
    k.box(q(s*.97,.71),.72,.33,4.01,.87,W.bronze,a);
    hoop(k,q(s*.97,.93),3.99,.57,.119,.18,W.gold,a,0,360,20);
  }
  k.box(q(0,-1.2),10.4,2.57,0,17.89,iron,a);
  solid(k,q(0,-.62),9.62,3.78,a);
  rib(k,q(0,1.59),a,4.39,9.98,6.18,1.6,2.42);
  rib(k,q(0,.36),a,4.23,10,6.06,1.32,1.34,{col:W.granite});
  k.box(p,13.96,5.84,17.77,.84,W.granite,a);
  k.box(p,14,6,18.59,.41,W.snow,a);
  frost(k,q(-6,2.78),q(6,2.78),17.8,2.6);
});

// A cold bronze canopy on the same plinth as the dark reliquary.
export const cold=made('cold',function cold(k,p,a,y=0){
  const q=point(p,a);
  shrine(k,p,a,y,false);
  for(const s of sides){
    for(const f of sides){
      const v=q(s*1.87,f*1.47);
      k.box(v,.28,.28,y+.52,4.21,W.bronze,a);
      k.box(v,.39,.39,y+4.62,.22,W.gold,a);
      rod(k,v,q(0,f*1.47),y+4.78,y+6.63,.26,W.bronze,.36);
    }
    const r=1.98*s;
    k.section(p,a,[[0,y+6.79],[r,y+4.94],[r,y+4.69],[0,y+6.51]],3.5,W.slate);
    k.section(p,a,[[0,y+6.92],[r,y+5.07],[r,y+4.94],[0,y+6.79]],3.55,W.snow);
  }
  k.box(p,.27,3.89,y+6.6,.29,W.bronze,a);
  k.drum(q(0,1.56),.18,y+6.76,.78,W.gold,6,.045,a);
});

export const glacier=made('glacier',function glacier(k,root){
  const q=point(root,0);
  k.footing(root,44,16,32);
  const line=[[-22,2],[-15,6],[-10,5],[-5,7],[0,6.2],[8,6],[14,8],[22,4]];
  const y=[8,13,19,25,24,27,16,6];
  // From the dark glacier foot to the split white ridge.
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[u,v]=line[j];
    const a=q(x,z),b=q(u,v),c=q(u,-8),d=q(x,-8);
    const shoulders=[q(x,z-3),q(u,v-3),q(u,-7),q(x,-7)];
    k.slab([a,b,c,d],0,5,j%2?W.deep:W.blue,shoulders);
    k.stop([a,b,c,d]);
    const xyz=(p,h)=>[p[0],h+k.y,p[1]];
    const ridge=[xyz(q(x*.95,-3.64),y[j-1]),xyz(q(u*.95,-3.64),y[j])];
    const [A,B,C,D]=shoulders.map(p=>xyz(p,5));
    const [P,Q]=ridge;
    const face=(l,m,n,col)=>k.batch.face([l,m,n],col);
    face(A,B,P,j%2?W.blue:W.frost);
    face(P,B,Q,j%2?W.frost:W.clear);
    face(C,D,P,W.deep);
    face(Q,C,P,W.blue);
    if(j===1)face(D,A,P,W.blue);
    if(j===line.length-1)face(B,C,Q,W.frost);
  }
  for(const s of sides){
    ice(k,q(s*17.84,-.53),0,7.16,11.47,s<0?19.4:15.85,-s*3.26);
    ice(k,q(s*8.29,1.81),0,8.21,10.29,s<0?16.38:20.33,-s*1.93,W.frost);
  }
  for(const j of [-1,0,1]){
    const p=q(j*12.34,j?9.21:6.27);
    cold(k,p,0);
    drift(k,at(p,0,-1.72,.41),0,5.35,4.19,.4);
    if(j)continue;
    const layer=k.layer;
    k.layer='steam';
    ice(k,p,0,9.17,6.47,11.54,-.85,W.blue);
    k.layer=layer;
    for(const s of sides){
      const v=at(p,0,s*3.03,.83);
      ice(k,v,0,2.81,3.95,s<0?7.14:4.96,-s*.62,W.frost);
    }
  }
});

// The two bears of the cold store, one at either end of the glacier. They sit on the floor, and nobody walks through them.
export const bear=made('bear',function bear(k,p,a,h){
  const q=point(p,a),f=h/6;
  k.box(p,3.9*f,4.1*f,0,.9*f,W.granite,a);
  k.box(q(0,-.3*f),2.6*f,2.4*f,.9*f,3.2*f,W.quartz,a);
  k.box(q(0,.8*f),1.3*f,2*f,4.1*f,1.2*f,W.quartz,a);
});

export const bench=made('bench',function bench(k,p,a,y){
  const q=point(p,a);
  // The two splinters have fallen towards one another. Each remaining
  // leg is embedded in a separate sheet of the floor.
  for(const s of sides){
    const h=y+(s<0?.25:1.1),r=y+(s<0?1.34:1.66);
    const v=q(3.03*s);
    k.box(v,.41,1.81,y-.62,r-y+.71,W.coal,a);
    k.rake(q(.27*s),q(3.71*s),1.64,h,r,.32,W.timber);
    k.rake(q(.16*s,-.68),q(3.67*s,-.68),.31,h+.28,r+.28,1.46,W.coal);
    k.rake(q(.33*s,-.68),q(3.78*s,-.68),.46,h+1.71,r+1.71,.19,W.snow);
    rod(k,q(2.94*s,.57),q(3.19*s,.57),r,r+1.31,.22,W.timber);
    k.box(q(3.19*s,.57),.29,.33,r+1.24,.18,W.bronze,a);
  }
});

// Faceted arms and their two pairs of barbs grow from a real mounting
// ring on the altar. The longest two points are just shy of twelve metres.
export const crystal=made('crystal',function crystal(k,p,a,y){
  const old=k.layer;
  k.layer='light';
  const xy=(t,l,u=0)=>[Math.sin(t)*l+u*Math.cos(t),y+Math.cos(t)*l-u*Math.sin(t)];
  for(let j=0;j<6;j++){
    const t=rad(j*60),tip=xy(t,5.92),centre=xy(t,0);
    for(const s of sides){
      k.section(p,a,[centre,xy(t,2.97,s*.61),tip],.45,s===1?0x93cadd:0xe3f7ff);
      for(const u of [1.84,3.08]){
        k.section(p,a,[xy(t,u),xy(t,u+.55,.94*s),xy(t,u+1.79,s*1.61),xy(t,u+.82)],.32,
          s===1?0xb0dcef:0xedf9ff);
      }
    }
    const [x,h]=tip;
    rod(k,p,at(p,a,x),y,h,.084,W.snow,.49);
  }
  hoop(k,p,y,.69,.16,.69,W.clear,a,0,360,18);
  k.layer=old;
  for(const s of sides)rod(k,at(p,a,s*1.43),p,1.75,y-2.65,.18,W.bronze);
});

export const imprint=made('imprint',function imprint(k,p,a,y,scale,kind){
  const old=k.layer;
  k.layer='light';
  function ellipse(x,h,w,d,col,forward=.012){
    const outline=Array.from({length:16},(_,j)=>[
      (x+w*Math.cos(rad(22.5*j)))*scale,y+(h+d*Math.sin(rad(22.5*j)))*scale]);
    k.section(at(p,a,0,forward),a,outline,.036,col);
  }
  if(kind==='thumb'){
    for(const [i,r] of [1,.84,.69,.56,.42,.26,.17].entries())
      ellipse(0,.031,.475*r,.724*r,i%2?W.fire:W.coal,.014+i*.012);
  }else{
    const swipe=kind==='drag';
    ellipse(.05,-.16,.433,.416,W.fire);
    ellipse(.05,-.16,.344,.332,W.orange,.018);
    const line=(x,h,u,v,r,c)=>rod(k,at(p,a,scale*x,.025),at(p,a,scale*u,.025),
      y+scale*h,y+scale*v,scale*r,c,.048);
    for(const [i,h] of [.67,.835,.75,.54].entries()){
      const x=(i-1.5)*.202+.047,u=x*1.38;
      line(x,.036,u,h,.138,W.fire);
      ellipse(u,h,.072,.09,W.flame,.021);
      if(swipe){
        const tail=-.85-.09*i;
        line(x,-.17,x-.071,tail,.061,W.fire);
        line(x-.071,tail,x-.38,tail-.31,.036,W.orange);
      }
    }
    line(-.19,-.29,-.68,.14,.197,W.fire);
    ellipse(-.67,.14,.107,.13,W.flame,.019);
  }
  k.layer=old;
});

export const sign=made('sign',function sign(k,p,a,kind){
  const pt=point(p,a),n={palm:1,thumb:2,drag:3}[kind];
  plinth(k,p,5.84,4.88,a,.42);
  k.box(p,4.49,3.87,.41,.44,W.ash,a);
  k.box(p,3.97,3.06,.8,2.06,W.slate,a);
  k.box(pt(0,1.56),2.24,.22,.91,1.88,W.night,a);
  for(const s of sides){
    pier(k,pt(1.58*s,1.28),a,2.14,.85,.79);
    k.box(pt(1.16*s,1.65),.083,.122,.9,1.92,W.gold,a);
  }
  imprint(k,pt(0,1.667),a,kind==='drag'?2:1.84,kind==='drag'?.67:.97,kind);
  for(let i=0;i<n;i++)k.box(pt((i-(n-1)/2)*.36,1.86),.195,.16,.52,.19,W.gold,a);
  k.box(p,4.52,3.91,2.82,.25,W.quartz,a);
  k.box(p,4.66,4,3.03,.19,W.bronze,a);
  k.drum(p,.86,3.21,.76,W.bronze,16,2.22,a);
  k.drum(p,2.26,3.95,.22,W.gold,16,2.27,a);
  k.drum(p,2.14,4.13,.085,W.coal,16);
  const old=k.layer;
  k.layer='light';
  for(let j=0;j<17;j++){
    const q=polar(p,j<11?1.32:.59,j<11?360*j/11:60*j);
    k.drum(q,.48,4.21,.39+.064*(j%7),j<11?W.orange:W.fire,6,.09,a);
  }
  k.drum(p,.76,4.21,.89,W.flame,7,.14);
  k.layer=old;
});

export const fire=made('fire',function fire(k,p){
  const ring=Array.from({length:24},(_,i)=>polar(p,3.83,15*i));
  k.stop(ring);
  for(const [y,h,b,t,c] of [[0,.19,3.83,3.83,W.slate],[.18,.19,3.57,3.57,W.quartz],
    [.36,.42,2.95,2.45,W.granite],[.77,.16,2.72,2.72,W.gold],[.91,1.11,2.24,3.74,W.bronze],
    [2,.33,3.83,3.83,W.gold],[2.3,.14,3.54,3.59,W.coal]])k.drum(p,b,y,h,c,24,t);
  for(let i=0;i<12;i++)rod(k,polar(p,2.33,30*i),polar(p,3.79,30*i),.95,2.07,.21,W.gold,.32);
  const old=k.layer;k.layer='light';
  k.drum(p,3.19,2.4,.19,W.orange,24,3.12);
  // Two staggered crowns of tapered facets take the same draught. The
  // root of each crown stays in the coals at both limits of its motion.
  for(const [r,n,c,h] of [[2.28,14,W.orange,2.42],[1.31,9,W.fire,3.12],[.36,3,W.flame,4.08]]){
    motion(k,p,2.4,0,'swing',1.72+r,()=>{
      for(let i=0;i<n;i++){
        const a=360*i/n+31*r,q=polar(p,r,a),size=h*(.81+.19*Math.cos(rad(3*a)));
        const flame=(s,u)=>Array.from({length:6},(_,j)=>polar(at(q,0,u),s,60*j));
        const core=flame(.49,.15);
        k.slab(flame(.84,0),2.32,.44*size,c,core);
        k.slab(core,2.32+.44*size,.56*size,c,flame(.035,.58));
      }
    },r*.48,.083);
  }
  k.layer=old;
});

export const tooth=made('tooth',function tooth(k,p,a,h,w,d){
  const sections=[[.046,-h],[.51,-h*.48],[1,-.58],[.984,-.34]];
  const ring=r=>[[.51,0],[.17,.55],[-.36,.41],[-.5,-.05],[-.21,-.52],[.34,-.45]]
    .map(([x,z])=>at(p,a,x*w*r,z*d*r));
  for(let j=0;j<3;j++){
    const [r,y]=sections[j],[R,u]=sections[j+1];
    k.slab(ring(r),y,u-y,[W.deep,W.blue,W.frost][j],ring(R));
  }
  k.record(p,.39*w,.45*d,-h,h-.34,a,W.deep,'ice tooth');
});

// the sun it was named for, on the old wheel
export function sun(k,p){
  const y=10.44,r=5.95;
  rose(k,p,0,y,r,false,true);
  // Eighteen folded blades on the old wheel, with a bright leading edge.
  for(let i=0;i<18;i++){
    const a=rad(i*20);
    const pt=(v,u=0)=>[v*Math.sin(a)+u*Math.cos(a),y+v*Math.cos(a)-u*Math.sin(a)];
    for(const s of sides){
      k.section(at(p,0,0,.39),0,[pt(1.02),pt(2.59,.414*s),pt(5.42)],.24,s<0?W.gold:W.bronze);
    }
    const [x,z]=pt(5.41);
    rod(k,at(p,0,0,.52),at(p,0,x,.52),y,z,.098,W.pale,.085);
  }
  const old=k.layer;k.layer='light';
  k.section(at(p,0,0,.47),0,Array.from({length:36},(_,i)=>[Math.sin(rad(i*10))*1.21,
    y+Math.cos(rad(i*10))*1.21]),.34,W.fire);
  k.layer=old;
}

export function shelf(k){
  const p=k.part,o=centre(k),P=p.outline;
  const court=p.id==='skater-court',lip=p.id==='lip-landing';
  const edge=r=>P.map(v=>lerp(o,v,r));
  p.surface='stone';
  k.layer='deck';
  if(!lip){
    const core=court ? .65 : .82;
    const bottom=court?7.1:15;
    k.slab(edge(.36),-bottom,bottom-1,W.deep,edge(core));
    k.slab(edge(core),-1,.54,W.blue,edge(.98));
  }
  k.slab(edge(.98),-.64,.43,W.frost,P);
  k.slab(P,-.213,.213,court?W.blue:0x90b2c9);
  for(let i=0;i<P.length;i++){
    const l=P[i],r=P[(i+1)%P.length],mid=lerp(l,r,.5),a=angle(l,r);
    const L=len(l,r);
    k.bar(l,r,.36,-.644,.65,W.clear,'shelf edge');
    if(court&&mid[0]>o[0]+28&&Math.abs(mid[1]-o[1])<8.8)continue;
    const count=Math.max(1,Math.floor(L/6));
    for(let j=0;j<count;j++){
      const t=lerp(l,r,(j+.52)/count),h=1.06+((j+2*i)%5)*.62;
      fang(k,t,-h,Math.min(.69,.095*L),h-.38,a);
      if(!court&&!lip&&j%2)tooth(k,lerp(t,o,.034),a,h*2+1.82,L/count*.75,4.71);
    }
  }
  if(court){
    k.layer='ice';
    k.slab(P,.008,.01,0x658da8);
    k.c.lay.ice={level:p.y+.018};
  }
}
export function edgeBridge(k,b){
  k.palette={...k.palette,vaults:false,rails:false,treads:[0xabc5d2,0xabc6d7,0xa5c6d2],
    marble:W.clear,stone:W.blue,brass:W.frost,base:W.deep};
  bridge(k,b);
  const {pt,a,L}=span(b),road=k.c.lay.floor.roads.find(r=>r.item.id===b.id);
  for(const s of sides){
    const n=Math.ceil(L/6);
    for(let i=0;i<n;i++){
      const v=pt(L*(i+.5)/n,s*(b.w-.4));
      const y=road.heightAt({x:v[0],y:v[1]});
      const h=3.09+1.7*Math.cos(i*3.93+s);
      fang(k,v,y-h,.62,h-.67,a);
    }
  }
}

// The projecting shoulders of a tall, inclined serac are solid too.
// The printed base is hexagonal. Extend its body beneath the overhang.
export function ice(k,p,a,w,d,h,rake=0,c=W.blue){
  shard(k,p,a,w,d,h,0,rake,c);
  const q=point(p,a);
  const l=.42*rake-.355*w,r=.42*rake+.355*w;
  k.stop([q(l,-.385*d),q(r,-.385*d),q(r,.385*d),q(l,.385*d)]);
}

// What follows is worked out in made/own.js. Here each is a block of the size it takes up.
const block=(name,w,d,h,c=W.granite,snow=true)=>made(name,function(k,p,a,...o){
  const [u,v,y]=[w,d,h].map(f=>typeof f==='function'?f(...o):f);
  k.box(p,u,v,0,y,c,a);if(snow)k.box(p,u*.96,v*.96,y,.14,W.snow,a);
  solid(k,p,u,v,a);
});
export const fin=block('fin',1.5,2.2,(h=11)=>h);
export const graveWall=block('graveWall',L=>L,2.2,(L,h=9)=>h,W.ash);
export const tripod=block('tripod',(h=6)=>.5*h,(h=6)=>.46*h,(h=6)=>h,W.coal,false);
export const tree=block('tree',1.2,1.2,(h=7)=>h,W.coal,false);
export const colossus=block('colossus',(h=9)=>.56*h,(h=9)=>.56*h,(h=9)=>1.13*h,W.ash);
export const pipes=block('pipes',L=>L,2.4,(L,h=12)=>h,W.blue);
export const blocks=block('blocks',L=>L,(L,h,d=1.5)=>d+.2,(L,h=4)=>h,W.blue);
export const cluster=block('cluster',(h=5)=>.44*h,(h=5)=>.4*h,(h=5)=>h,W.frost,false);
export const screen=block('screen',L=>L,1.5,(L,h=8)=>h,W.blue);
export const stump=block('stump',(h=4,w=2.2)=>w,(h=4,w=2.2)=>w,(h=4)=>h);
export const pilgrim=block('pilgrim',(h=3.6)=>.34*h,(h=3.6)=>.34*h,(h=3.6)=>h,W.ash);
export const pillar=block('pillar',(h,r=1.6)=>2.5*r,(h,r=1.6)=>2.5*r,(h=16)=>h,W.blue);
export const stall=block('stall',(L=6)=>L+.2,2.9,3.4,W.timber);
export const chestTomb=block('chestTomb',2.6,4.5,1.6);
export const sledge=block('sledge',2,4.6,1.4,W.timber);
export const lampPost=block('lampPost',.9,.9,(h=4.6)=>h,iron,false);
export const spring=block('spring',(r=3)=>2.3*r,(r=3)=>2.3*r,.4,W.ash);
export const stave=block('stave',13,7.4,12,W.timber);
export const frozenChoir=block('frozenChoir',L=>L,5.2,6,W.blue);
export const lychgate=made('lychgate',function(k,p,a,w=7){
  for(const s of sides){const q=at(p,a,s*w/2);k.box(q,.9,3.2,0,4.6,W.timber,a);solid(k,q,1,3.3,a);}
  k.box(p,w+2,4,4.6,.5,W.slate,a);k.box(p,w+2,4,5.1,.3,W.snow,a);
});
// five long poles over the shrine, their feet clear of it
export const tent=made('tent',function(k,p,a,h=17){
  for(let i=0;i<5;i++){const q=polar(p,4.4,a*180/Math.PI+36+i*72);k.box(q,.7,.7,0,h*.5,W.coal,a);solid(k,q,.9,.9,a);}
});
