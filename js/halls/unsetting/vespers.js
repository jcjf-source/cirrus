// The last three obelisks count clockwise from the north. The same
// bearing that lights the level projects the tips onto the flagstones.
import {C,E,S,sides,at,rad,polar,hoop,rod,orb,motion,lit,
  plinth,column,spear,cauldron,chain} from './sun.js';
import {shot,gate,threshold,exit,jambs,rib,stars,passages,ruin,great} from './ways.js';

function sign(k,p,h,w,count,a=0,limit=Infinity) {
  spear(k,p,h,w,a,0,C.dark);
  const foot=Math.min(h*.24,w*.73),shoulder=h-foot*.76;
  // Raised brass tally lines follow the taper, visible from both
  // sides of the slit. The three shadow tips fall due south.
  for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*.453;
    const mark=v=>at(p,a,x,w*(.345-.155*v));
    const y=v=>foot+(shoulder-foot)*v;
    rod(k,mark(.4),mark(.66),y(.4),y(.66),.162,C.gold,.193);
  }
  const pt=(x,d)=>at(p,0,x,Math.min(limit,d/.61));
  for(const s of sides) {
    for(const [r,u,v,y] of [[1,C.iron,.038,.004],[.73,C.coal,.043,.004]]) {
      const face=(t,z)=>pt(s*t*w*r,z);
      const top=Math.min(shoulder,limit*.61);
      const edge=.345-.155*(top-foot)/(shoulder-foot);
      k.slab([face(0,0),face(.345,0),face(edge,top),face(0,top)],v,y,u);
      if(top===shoulder)k.slab([face(0,top),face(edge,top),face(0,h)],v,y,u);
    }
  }
}

function mark(k,p,a,n) {
  const q=at(p,a,0,6.48);
  k.drum(q,1.82,.015,.007,C.coal,32);
  k.ring(q,1.83,.19,.023,.006,C.gold,0,360,32);
  for(let j=0;j<n;j++)k.box(at(q,a,(j-(n-1)/2)*.51),.213,1.59,.047,.005,C.light,a);
}
function signs(k) {
  const p=[112,58];
  for(const [r,w,c] of [[28,.72,C.iron],[26.34,.19,C.brass],[20.43,2.09,C.coal],
    [18,.35,C.brass],[16.62,.89,C.ash],[14.81,.42,C.coal]])k.ring(p,r,w,.011,.005,c,0,360,96);
  stars(k,p,14.57,12,C.white,0,C.coal);
  sign(k,[112,33],18,5,1);
  mark(k,[112,33],0,1);
  for(const s of sides) {
    const q=[112+s*23,58],n=s>0?2:3;
    sign(k,q,14,5,n,s*E,15.52);
    mark(k,q,s*E,n);
    cauldron(k,[112+6.39*s,34],0,1.25);
    basin(k,[112+9*s,83]);
  }
}
const iris=0x484268,indigo=0x312946,violet=0x74619d,silver=0xe9e3f9,moon=0xacacd1;

function glint(k,p,r,y,a=0,tone=silver) {
  for(let j=0;j<4;j++){
    const t=a+j*E;
    k.slab([at(p,t,-.19*r),at(p,t,.19*r),at(p,t,0,-r*(j%2?.72:1))],y,.003,tone);
  }
}
function lantern(k,p,a=0,swing=false) {
  plinth(k,p,2.81,2.81,1.11,a,0,iris);
  k.drum(p,.87,1.11,.81,C.bronze,12,1.21);
  k.drum(p,1.24,1.92,.28,C.brass,12);
  k.drum(p,.96,2.2,2.41,indigo,12,.82);
  for(let j=0;j<6;j++) {
    const t=a+j*S/3;
    rod(k,at(p,t,1.13),at(p,t,1.02),2.2,4.62,.131,C.brass);
    const u=at(p,t+S/6,1.17);
    if(j%2)k.box(u,.11,.41,2.23,2.42,iris,t+S/6);
  }
  k.drum(p,1.23,4.61,.22,C.bronze,12);
  k.drum(p,1.26,4.83,.8,iris,12,.35);
  k.drum(p,.38,5.63,.21,C.brass);
  hoop(k,p,6.08,.42,.12,.14,C.brass,a,0,360,16);
  if(swing){
    const u=at(p,a,0,1.01);
    motion(k,u,4.68,a-E,'swing',1.16,()=>{
      for(const s of sides) {
        const q=at(u,a,.67*s);
        rod(k,q,at(q,a,.39*s,.53),4.68,2.68,.18,violet,.25);
      }
    },a,.083);
  }
}
function basin(k,p) {
  plinth(k,p,3.78,3.78,.61,0,0,iris);
  k.drum(p,1.21,.61,.79,C.ash,16,1.83);
  k.drum(p,1.91,1.4,.21,C.brass,16);
  k.drum(p,1.73,1.61,.045,indigo,24);
  for(const s of sides)hoop(k,at(p,0,s*1.82),1.28,.37,.096,.13,C.bronze,0,0,360,16);
  lit(k,()=>glint(k,p,.79,1.66));
}
function starlight(k,p,r) {
  for(const [d,w,c] of [[1,.043,iris],[.925,.027,C.brass],[.841,.052,iris],[.534,.02,moon]])
    k.ring(p,d*r,w*r,.009,.005,c,0,360,64);
  for(let j=0;j<8;j++){
    const u=j*45;
    k.slab([polar(p,.18*r,u-22.5),polar(p,.766*r,u),polar(p,.18*r,u+22.5)],.015,.005,j%2?moon:iris);
    glint(k,polar(p,.678*r,u+22.5),.052*r,.022,0,C.bronze);
  }
  k.drum(p,.24*r,.021,.006,iris,24);
  glint(k,p,.191*r,.028);
}
function curtain(k) {
  const bay=threshold(k,'p-u12-sec',6.34),{p,a}=bay;
  for(const q of jambs(k,bay,12.46))column(k,q,8.41,3.46,a,false,0,C.blue);
  rib(k,p,a,8.41,12.46,2.28,0,C.blue);
  k.box(p,13.3,.34,8.1,.42,C.bronze,a);
  for(let i=-8;i<=8;i++) {
    const q=at(p,a,i*.643),h=2.21+.21*Math.abs(i);
    k.box(q,.65,.24,8.1-h,h,i%2?iris:indigo,a);
    k.box(q,.66,.26,8.1-h,.23,C.brass,a);
    if(i%3===0)orb(k,at(q,a,0,.14),8.1-h*.65,.156,a,silver);
  }
}
function evening(k) {
  const p=[-88,74];
  // Cooling marble. The last gold is confined to the western half
  // and the edge of the travelling pool, away from the open centre.
  for(const [r,w,c] of [[30.8,.68,iris],[27.17,.37,C.brass],[24.18,1.09,moon],
    [22.31,.31,iris],[19.23,.42,C.blue],[15.6,.23,iris],[8.2,.43,moon]])
    k.ring(p,r,w,.009,.005,c,0,360,96);
  for(let i=0;i<16;i++){
    const t=i*22.5,b=t+11.25;
    const v=(r,d)=>polar(p,r,t+d);
    k.slab([v(4,0),v(18.76,-5),v(21.64,0),v(18.76,5)],.015,.005,i%2?moon:C.blue);
    glint(k,polar(p,25.7,b),.713,.014,0,b>180?C.bronze:iris);
  }
  const posts=[[353,13.6],[17,8.74],[46,10.32],[101,8.78],[136,5.68],
    [208,6.3],[268,11.48],[288,6.61]];
  for(const [t,h] of posts)column(k,polar(p,28.72,t),h,3.41,rad(t),'jagged',0,t>180&&t<340?C.cream:C.blue);
  chain(k,polar(p,28.72,353),polar(p,28.72,17),11.94,7.41,2.83,1.05);
  for(const t of [33,115,251,303])lantern(k,polar(p,27.2,t),rad(t));
  // A single moving batch keeps the stars, clipped water, pale lip
  // and uninterrupted 3.6 m boundary on exactly the same orbit.
  lit(k,()=>motion(k,p,.029,0,'turn',.144,()=>{
    const q=at(p,0,-6.61,3.62);
    k.drum(q,3.6,.022,.006,0x7552af,64);
    k.drum(q,3.47,.028,.005,0x41327d,64);
    k.drum(q,3.09,.033,.004,0x503c99,64);
    k.ring(q,3.6,.18,.033,.004,0xffdf9c,0,360,64);
    for(let i=0;i<29;i++){
      const u=polar(q,3.03*Math.sqrt((i+1)/29),137.51*i);
      glint(k,u,i%6?.147:.354,.039,rad(i*19),i%4?0xb7c4ff:silver);
    }
  }));
}

export const rooms={
  'dusk-turn-w'(k){
    for(const s of sides) {
      const p=[-212,-64+s*14];
      column(k,p,8.31,4.12,0,'jagged');
      cauldron(k,[-199,p[1]]);
    }
    stars(k,[-196,-64],10.4);
  },
  'first-ob-wing'(k) {
    sign(k,[-98,-129],15.21,4.86,1);
    for(const s of sides){
      column(k,[-98+16*s,-128],s>0?7.25:12.36,4.42,0,'jagged');
      cauldron(k,[-98+14*s,-98]);
    }
    stars(k,[-98,-112],12.14,8);
  },
  'second-ob-wing'(k) {
    sign(k,[-78,29],11.3,4.35,2);
    for(const x of [-101,-83]) {
      column(k,[x,64],9.56,3.56,0,'jagged',0,C.ash);
      basin(k,[x,60]);
    }
    stars(k,[-92,46],11.74,12,C.cream,0,C.iron);
  },
  'obelisk-vault'(k) {
    for(const s of sides) {
      const q=[-92+9*s,122];
      spear(k,q,9.47,3.83,0,0,iris);
      basin(k,[-92+s*9,108]);
    }
    starlight(k,[-92,118],5.42);
  },
  'trident-u-hub'(k) {
    for(const x of [-17,-4,10])column(k,[x,12],x===-4?9.41:5.76,3.53,0,'jagged');
    stars(k,[-2,-4],10.27);
    basin(k,[13,-17]);
  },
  'obelisk-riddle-court':signs,
  'twilight-clue-exit'(k) {
    gate(k,exit(k,4.9),16,16.32,2.37,38,C.blue);
    for(const x of [185,203])lantern(k,[x,132],0,x===203);
    starlight(k,[194,144],8.41);
  },

  'vesper-entry-ne'(k) {
    for(const s of sides) {
      const q=[150+16*s,-152];
      column(k,q,s>0?9.62:7.42,3.86,0,'jagged',0,C.blue);
      lantern(k,[150+9*s,-150]);
    }
    starlight(k,[150,-138],9.31);
  },
  'twilight-hall-e'(k) {
    for(const s of sides) {
      for(const z of [-25,-10,5]){
        if(z===5&&s<0)continue;
        column(k,[124+s*23,z],11.33,3.48,s*E,false,0,s>0?C.blue:C.pale);
        if(z!==5&&(s>0||z===-25))rib(k,[124+s*23,z+7.5],s*E,11.33,15,2.31,z===-25?0:32,s>0?C.blue:C.pale);
      }
      if(s<0)cauldron(k,[107,-12]);
      else lantern(k,[141,-12],E,true);
    }
    starlight(k,[124,-14],12.17);
  },
  'indigo-terrace-n'(k) {
    curtain(k);
    for(const x of [-32,8]){
      lantern(k,[x,-148],0,true);
      basin(k,[x,-142]);
    }
    starlight(k,[-12,-132],11.54);
  },
  'evening-vault'(k) {
    for(const x of [-20,-4]){
      lantern(k,[x,-207]);
      basin(k,[x,-193]);
    }
    starlight(k,[-12,-202],5.83);
  },
  'vesper-mid'(k) {
    for(const s of sides){
      column(k,[18+s*16,s<0?24:39],6.72,3.4,0,'jagged',0,C.blue);
      lantern(k,[18+s*10,41]);
    }
    starlight(k,[18,26],11.27);
  },
  'evening-court':evening,
  'night-exit-sw'(k) {
    for(const s of sides){
      column(k,[-168+16*s,141],s<0?8.61:5.14,3.9,0,'jagged',0,C.blue);
      lantern(k,[-168+s*10,141],S);
    }
    starlight(k,[-168,128],8.86);
  },
};
export const roads={...passages(11,'spopfpfoc'),...passages(12,'spp---p-',true)};
export const back={
  'three-signs'(k) {
    great(k,[112,-103],43,45.1,0,43);
    for(const [x,z,a] of [[-149,84,0],[-27,113,0],[164,-8,0],[210,65,E],[-56,-146,0]])
      ruin(k,[x,z],a,26.56,23,-9,28);
  },
  'behind-the-veil'(k) {
    for(const [x,z,a,h,c] of [[-153,9,0,21,26],[-38,6,0,17,27],[-139,67,E,18,19],
      [69,84,0,26,20],[76,-177,0,19,26],[192,-61,E,24,28]])ruin(k,[x,z],a,h,21,-13,c);
  },
};
export const edits={
  // The tall obelisk's stone foot occupies the former north socket.
  // Turn the stair through the clear bay to its west. Keep the full
  // ten metres away from both plinths without shifting the gnomon.
  'p-u11-6':{a:{room:'first-ob-wing',x:22.5/56,y:-17.85/46},
    b:{room:'obelisk-riddle-court',x:4/60,y:-4/60}},
};
export const views={
  'dusk-turn-w':shot(-8,-4,-71,-57,18,27,4),
  'first-ob-wing':shot(-8,4,-24,-23,16,34,5),
  'second-ob-wing':shot(-6,5,-22,-14,17,32,5),
  'obelisk-vault':shot(0,-6,180,166,17,19,3),
  'trident-u-hub':shot(-7,-3,-112,-122,16,30,4),
  'obelisk-riddle-court':shot(3,10,4,0,11,39,5),
  'twilight-clue-exit':shot(-7,-5,-129,-147,16,27,4),
  'vesper-entry-ne':shot(8,-4,61,20,9,30,4),
  'twilight-hall-e':shot(5,8,21,15,13,34,5),
  'indigo-terrace-n':shot(6,4,18,22,14,33,5),
  'evening-vault':shot(0,6,0,17,13,19,3),
  'vesper-mid':shot(5,7,21,7,10,28,4),
  'evening-court':shot(5,11,8,2,6,39,4,0,-3,57),
  'night-exit-sw':shot(6,-4,37,17,8,27,4),
};
