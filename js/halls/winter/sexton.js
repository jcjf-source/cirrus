// Burial Ground. The black doors sit on the north rim. The dark
// sheet in front of them is a single uninterrupted reflecting surface.
import {made} from './made/made.js';
import {W,sides,at,point,polar,rad,angle,len,lerp,solid,span,row,arc,plinth,pier,finial,
  rib,frost,arcade,bowl,rod,hoop,motion} from './stone.js';
import {shard,drift} from './ice.js';
import {singer} from './relics.js';
const half=Math.PI/2,iron=0x273241;
const headstone=made('headstone',function headstone(k,p,a,h=3,lean=0){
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
const grille=made('grille',function grille(k,l,r,h=2.78,y=0){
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
const frostLamp=made('frostLamp',function frostLamp(k,p,a,y){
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
function entry(k){
  for(const s of sides){
    const z=42+s*15.63;
    grille(k,[190,z],[220,z]);
    for(let j=0;j<4;j++)headstone(k,[194+j*7,z-s*3],s>0?Math.PI:0,3+j*.34,j===1?-.165:0);
    bowl(k,[192,42+s*8.24],0,1.46);
  }
  pier(k,[219,42],half,7,3.22);
  singer(k,[219,42],half,6.69,7,true);
}
function graves(k){
  for(let j=0;j<7;j++){
    const x=87+j*7.56;
    headstone(k,[x,114],Math.PI,j===2?5.17:2.84+(j%3)*.47,j===4?.14:0);
    if(j%2)drift(k,[x+1.42,112.6],0,8,6,.79);
  }
  grille(k,[84,117],[136,117],2.37);
  for(const z of [88,99,109])headstone(k,[85,z],-half,3.63);
  for(const p of [[95,81],[120,78],[131,101]])bowl(k,p,0,1.54);
}
const fallenBell=made('fallenBell',function fallenBell(k,p,a){
  // Ice has broken off the yoke. The dropped bell is embedded in
  // the snow, and the two ragged arches still carry the ends of it.
  k.drum(p,5.21,-.68,1.65,W.bronze,24,5.14);
  solid(k,p,10.18,10.18,a);
  for(const [r,y,h,R,c] of [[5.22,.87,.49,5,W.gold],[5,1.36,1.13,3.65,W.bronze],
     [3.67,2.47,4.24,3.11,W.bronze],[3.5,3.2,.44,3.58,W.gold],
     [3.19,6.63,.31,3.21,W.gold],[3.13,6.91,1.48,1.31,W.bronze]]){
    k.drum(p,r,y,h,c,24,R);
  }
  drift(k,p,a,6.35,6.08,.9,7.64);
  hoop(k,p,9.2,1.45,.45,.73,W.bronze,a,0,360,20);
  k.bar(at(p,a,-6.31),at(p,a,5.53),1.44,9.07,.88,W.timber);
  frost(k,at(p,a,-6.22,.57),at(p,a,-.82,.57),9.11,4.8);
  for(const s of sides){
    const x=at(p,a,s*8.16);
    pier(k,x,a,s<0?14:9.38,3.02);
    finial(k,x,a,s<0?14:9.38,2.81,2.16);
    shard(k,at(p,a,s*4.3,1.27),a,4.4,6.3,s<0?8.12:4.61,0,s*.51);
  }
  rib(k,p,a,7.35,9.29,10.62,1.4,2.17,{breach:true});
  drift(k,p,a,16,13,1.07);
});
function belfry(k){
  fallenBell(k,[108.3,-77.7],0);
  for(const p of [[73,-74],[110,-54],[81,-51]])headstone(k,p,0,4.63);
  grille(k,[69,-81],[84,-81]);
  bowl(k,[83,-77],0,1.3);
  bowl(k,[112,-46],0,1.38);
}
function vault(k){
  for(const s of sides){
    const x=92+s*10;
    arcade(k,row([x,-141],[x,-119],2),10.85,{glass:true});
    grille(k,[x-s*1.6,-141],[x-s*1.6,-119]);
    bowl(k,[92+s*6.21,-138],0,1.32);
  }
  headstone(k,[92,-141],0,5.63);
  // The sexton's narrow spade is driven into the same snow bank.
  const p=[90.22,-138.78],h=[89.42,-138.78];
  k.section(p,0,[[-.74,1.08],[0,-.07],[.61,1.08]],.3,W.slate);
  k.record(p,1,.3,0,1.08,0,W.slate,'spade');
  rod(k,p,h,.8,4.17,.18,W.timber);
  hoop(k,h,4.58,.58,.15,.21,W.bronze,0,0,360,12);
  solid(k,p,1.47,.3);
}
function lanterns(k){
  const b=k.c.lay.road('p-w4-6'),{a,pt}=span(b);
  const p=pt(-10),axis=a+half;
  const l=at(p,axis,-9.3),r=at(p,axis,9.3);
  arcade(k,[l,r],16.52,{w:3.3,spires:true});
  k.fit?.openings.push({what:'Lantern arch',left:l,right:r,a:b.A,b:b.C});
  frostLamp(k,p,axis,16.6);
  for(const s of sides){
    const tip=at(p,axis,s*6.95);
    rod(k,at(p,axis,s*9.3),tip,8.94,9.41,.24,iron);
    frostLamp(k,tip,axis,9.49);
  }
  const pts=[[1,0],[12,0]];
  grille(k,...pts);
  grille(k,[-3,35],[14,35]);
  for(const p of [[3,30],[12,30],[5,5]])headstone(k,p,0,3.02);
}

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
      const h=10.52+Math.sqrt(Math.max(0,4.19**2-u*u));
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
function court(k){
  const o=[-112,-16];
  doors(k,[-112,-42.68]);
  for(const [l,r,h] of [[-70,-21,21],[64,84,18],[-157,-112,15.5],[133,155,12.4]]){
    const pts=arc(o,27.75,l,r,2);
    arcade(k,pts,h,{w:2.78,glass:true,spires:true,breach:l===-157?1:-1});
    for(let i=0;i<2;i++){
      const [p,q]=pts.slice(i);
      grille(k,p,q,2.01);
      const t=(l+(r-l)*(i+.5)/2);
      headstone(k,polar(o,23.45,t),rad(t),3.8+(i%2)*.58);
    }
  }
  const curb=arc(o,29.1,158,202,8);
  for(let j=1;j<curb.length;j++)k.bar(curb[j-1],curb[j],1.46,0,.55,W.snow);
  for(const t of [-80,-16,118,-102])bowl(k,polar(o,25.88,t),rad(t),1.55);
}
function exit(k){
  for(const s of sides){
    const z=-16+s*14;
    arcade(k,row([-231,z],[-199,z],3),18,{glass:true,breach:s===1?0:1,spires:true});
    headstone(k,[-223,-16+s*8.35],half,4.02);
    bowl(k,[-206,-16+s*9],half,1.36);
    shard(k,[-229,-16+s*8.95],half,5,6.1,s===1?7.05:10.6);
  }
}
export const edits={
  'p-w4-6':{a:{room:'lantern-landing',x:-.114,y:-.037}},
  'p-w4-7':{b:{room:'sexton-court',x:.169,y:-.313}},
  'z-w4-doors':{y:-42.68},
};
export const rooms={'sexton-entry-e':entry,'grave-yard-s':graves,'belfry-north':belfry,
  'shovel-vault':vault,'lantern-landing':lanterns,'sexton-court':court,'aisle-west-exit':exit};
export const views={
  'sexton-entry-e':[[8,0,62,7,9],[61,21,[200,-4,42],41,49]],
  'grave-yard-s':[[2,-5,168,5,10],[-158,21,[111,-4,102],49,47]],
  'belfry-north':[[-5,2,-52,7,11],[-34,19,[100,-6,-66],53,48]],
  'shovel-vault':[[-1,6,5,8,8],[9,15,[92,-9,-133],23,52]],
  'lantern-landing':[[9,4,74,8,10],[56,13,[3,-6,14],36,50]],
  'sexton-court':[[-3,12,-7,7,11],[6,12,[-112,-8,-21],37,58]],
  'aisle-west-exit':[[7,-3,90,5,10],[112,20,[-214,-5,-16],43,49]],
};
export const roads={
  'p-w4-7'(k,b){
    const {pt,a,L,y}=span(b);
    k.y=y;
    for(const s of sides)for(const t of [.07,.35,.64,.93]){
      const v=pt(t*L,s*(b.w+1.65));
      k.footing(v,3.8,3.86,1.65,a);
      bowl(k,v,a,1.22);
    }
    k.y=0;
  },
};
