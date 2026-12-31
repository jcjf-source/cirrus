// The source of the red rule and the gallery of rejected proofs.
import {piece,C,E,S,W,sides,at,polar,rad,solid,trim,foot,rod,lit,
  stack,watchfire,cabinet} from './craft.js';
import {threshold,gate,exit,bank,facade,gantry,hanging,truss,well,tiles,
  cupboard,enclosure} from './hall.js';
import {rule,corner,passages} from './ways.js';
import {shot} from './views.js';
import {press} from './presshouse.js';

// Finished in made/press-court.js.
const sealFloor=piece('sealFloor',function(k) {
  const p=[-16,-68];
  trim(k,p,36,36,.01,.01,C.linen);
  for(const s of sides){
    trim(k,at(p,0,17.61*s),.16,35.36,.02,.004,C.cream);
    trim(k,at(p,0,0,17.61*s),35.36,.16,.02,.004,C.cream);
  }
  k.drum(p,19.28,.024,.004,C.umber,72);
  for(const [r,w,c] of [[19.26,.49,C.bronze],[18.72,.13,C.brass],
      [18.42,2.82,C.steel],[15.51,.39,C.bronze],[15,.22,C.ash],
      [14.72,14.71,C.shale]])k.ring(p,r,w,.028,.004,c,0,360,72);
  for(let i=0;i<48;i++){
    const u=i*7.5,t=polar(p,17,u);
    trim(k,t,i%4?.31:.72,i%4?1.35:2.17,.032,.004,i%4?C.edge:C.brass,rad(u));
  }
  for(const s of sides)for(const d of sides)
    trim(k,at(p,0,s*16.22,d*16.22),1.61,.24,.024,.004,C.print);
  const t=at(p,0,0,5),A=E;
  // The only gold sheet in the Archive. Leave a strong edge even in the
  // overhead view and preserve the right-front tear in the silhouette.
  const shape=[[-1.77,-2.32],[1.77,-2.32],[1.77,1.41],[.96,2.32],[-1.77,2.32]];
  k.slab(shape.map(([u,v])=>at(t,A,u,v)),.032,.007,C.bronze);
  lit(k,()=>k.slab(shape.map(([u,v])=>at(t,A,u*.9,v*.9)),.039,.006,C.gold));
  for(const s of sides)k.drum(at(t,A,-1.23,s*1.16),.146,.045,.004,C.ink,10);
  for(let j=-3;j<=3;j++)
    trim(k,at(t,A,.14,j*.41),j===3?1.15:1.84,.164,.045,.004,C.bronze,A);
});

// The three arcades round the seal. The finished court joins them into
// one ring under a half dome, on the same side of the water.
const courtWalls=piece('courtWalls',function(k) {
  facade(k,[30,-72],E,3,11.79,30,'barred');
  for(const s of sides)
    hanging(k,at([30,-72],E,s*11.79,1.63),E,30,6.86,15.74,'struck',1.62);
  facade(k,[-22,-110],0,2,12.36,26,'drawers');
  facade(k,[13,-23],S,2,11.86,25,'books');
});

// Finished in made/press-quills.js.
const crossedQuills=piece('crossedQuills',function(k) {
  const p=[148,-62],a=E,q=(x,z=0)=>at(p,a,x,z);
  foot(k,p,8,16);
  solid(k,p,16,8,a);
  k.box(p,16,8,0,.37,C.edge,a);
  k.box(p,15.63,7.69,.37,.21,C.bronze,a);
  k.drum(p,3.61,.58,.31,C.iron,16);
  k.drum(p,3.37,.89,1.23,C.steel,16,2.96);
  k.drum(p,2.96,2.12,.51,C.bronze,16,3.57);
  k.drum(p,3.57,2.63,.17,C.brass,16);
  k.drum(p,3.11,2.8,.04,C.ink,16);
  k.ring(p,3.51,.41,2.8,.32,C.iron,0,360,16);
  for(const s of sides){
    const leg=q(s*7.21,-2.19);
    k.box(leg,.84,1.03,.58,12.82,C.iron,a);
    k.box(leg,1.42,1.54,.58,.67,C.bronze,a);
    rod(k,leg,q(s*4.18,-2.19),10.66,13.4,.35,C.bronze);
    hanging(k,q(s*5.29,-2.19),a,13.4,3.72,6.54,'struck',.81);
  }
  truss(k,q(0,-2.19),a,15.16,13.4);
  // The two quills cross in elevation. The spines occupy parallel
  // planes, each held by a socket in the ink and a tie to the gantry.
  for(const s of sides){
    const z=.27+s*.48;
    const pt=(t,x=0)=>[s*(-2.34+8.19*t+.868*x),2.76+14.13*t-.503*x];
    const strut=(u,v,r,c)=>{
      const [x,y]=pt(u),[X,Y]=pt(v);
      rod(k,q(x,z),q(X,z),y,Y,r,c);
    };
    strut(0,.17,.54,C.brass);
    strut(.15,.9,.54,C.red);
    strut(.8,1,.29,C.cream);
    const [x,y]=pt(.77);
    rod(k,q(x,z),q(x,-2.19),y,y,.42,C.bronze);
    // Individual notches stay open, including the longer outside barb.
    for(let i=0;i<11;i++)for(const v of sides){
      const u=.39+i*.046;
      const reach=t=>(v>0?1.63:1.23)*Math.pow(Math.sin((t+.35)*S/11.72),.76);
      const tip=t=>pt(.47+t*.047,v*reach(t));
      const poly=[pt(u),tip(i),tip(i+.91),pt(u+.049)];
      k.section(q(0,z),a,poly,.23,[C.wax,C.red,C.cord,C.red][(i+(v===1?0:1))%4]);
    }
    strut(.39,.93,.26,C.lightBrass);
  }
});

// Flat rejected proofs sit in stacks, with a waxed bundle on top and
// loose slips at the foot. No circular mark enters the Errata floor.
const heap=piece('heap',function(k,p,a,h=2.54) {
  stack(k,p,a,3.67,h,true);
  for(const s of sides) {
    const t=at(p,a,s*.92,1.84);
    trim(k,t,1.54,1.4,.021,.009,C.paper,a+s*.12);
    trim(k,t,1.22,.17,.03,.007,C.wax,a-s*.18);
  }
});

// Furniture for the edges of the rooms, by its size on the floor.
// Finished in made/press-dress.js.
const SIZE={table:[3.5,1.7,1.1],crates:[4,1.7,2.3],barrels:[2.5,1.9,1.4],
  handpress:[2.4,3.4,3.3],typecase:[3.2,1.6,1.5],rolls:[3.2,1.6,1.5],
  lowcrates:[4,1.7,1.15],waxpot:[2.4,2.4,1.7]};
const props=piece('props',function(k,p,a,kind) {
  const [w,d,h]=SIZE[kind];
  solid(k,p,w,d,a);
  k.box(p,w,d,0,h,C.oak,a);
});

// Where it stands in each room: clear of every road and every fight.
// A gantry with short proofs, all of them over the view in play: a long one
// hangs between the camera and the fight.
function proofs(k,p,a,w,h,kind,count=1) {
  gantry(k,p,a,w,h,kind,0);
  for(let i=0;i<count;i++) {
    const x=(i-(count-1)/2)*w/(count+.31);
    hanging(k,at(p,a,x),a,h,Math.min(5.4,.62*w/count),i%2?3.9:4.5,kind,.62);
  }
}
const furnish=(k,list)=>{for(const [kind,x,z,a] of list)props(k,[x,z],a,kind);};

// Finished in made/press-rooms.js, as a pool let down into the floor.
const basin=piece('basin',well);

const errataFloor=piece('errataFloor',function() {});
const errataWalls=piece('errataWalls',function(k) {
  facade(k,[160,-62],E,4,12.14,26,'drawers');
  for(const s of sides)facade(k,[142,-62+s*34],s===1?S:0,1,13.84,24,'barred');
});

export const rooms={
  'outer-turn-sw'(k) {
    facade(k,[-172,178],S,3,11.81,23,'drawers');
    for(const s of sides) {
      bank(k,[-185,152+s*14],s>0?S:0,14.78,12.31,2,'holes');
      watchfire(k,[-162,152+s*12]);
    }
    gate(k,threshold(k,'p-a9-1',7),15.98,17.21,'open','R');
    rule(k,[-180,152],'p-a9-1');
    furnish(k,[['table',-193,150,W],['rolls',-193.2,158,W],['barrels',-172,169.4,S],
      ['crates',-173,134.2,0],['lowcrates',-151.2,168,E]]);
  },
  'turn-se'(k) {
    facade(k,[22,182],S,4,12.48,25);
    bank(k,[22,172],S,43.21,13.72,4,'books',3.41,1);
    gate(k,threshold(k,'p-a9-2',11.3),16.21,19.83,'swing','R');
    for(const x of [4,38])basin(k,[x,165],0,7.22,4.72);
    tiles(k,[22,152],0,5,5);
    corner(k,'p-a9-1','p-a9-2',22);
    furnish(k,[['typecase',28,130.2,0],['typecase',-5.8,135,W],['table',-5.8,165,W],
      ['barrels',49.8,152.4,E],['lowcrates',49.8,165,E]]);
  },
  'turn-ne'(k) {
    facade(k,[148,74],S,3,11.81,24,'barred');
    proofs(k,[148,49],0,38,14.61,'struck',5);
    for(const x of [130,159])stack(k,[x,25],0,2.94,3.26,true);
    basin(k,[147,62],0,13.87,4.28);
    tiles(k,[148,42],0,5,4);
    corner(k,'p-a9-2','p-a9-3',42,true);
    furnish(k,[['table',153,18.4,0],['typecase',166.5,18.2,0],['handpress',173,26,E],
      ['rolls',174,54,E],['crates',122.2,45,W]]);
  },
  'gold-leaf-vault'(k) {
    cupboard(k,[231,42],E,'drawers');
    for(const s of sides)watchfire(k,[218,42+s*5.22]);
  },
  'inner-turn-n'(k) {
    facade(k,[112,-147],0,4,11.81,25,'drawers');
    bank(k,[112,-137],0,41.34,13.11,4,'holes');
    for(const x of [102,118])basin(k,[x,-130],0,8.91,4.18);
    proofs(k,[99,-117],W,26.27,16.24,'blank');
    tiles(k,[112,-118],0,5,4);
    corner(k,'p-a9-3','p-a9-6',112);
    furnish(k,[['handpress',88.8,-130,W],['rolls',135.9,-128,E],['table',135.8,-117,E],
      ['lowcrates',135.8,-105,E],['typecase',109,-97.2,S]]);
  },
  'redactor-court'(k) {
    sealFloor(k);
    press(k,[16,-72],E);
    courtWalls(k);
    for(const s of sides) {
      watchfire(k,[s>0?-1:-9,-68+s*23.1]);
      watchfire(k,[-43.5,-68+s*8]);
    }
    furnish(k,[['barrels',-33.4,-96,rad(-30)],['table',-26.4,-99.2,rad(-18)],
      ['typecase',-17,-101.2,0],['rolls',-49.6,-68,W],['lowcrates',-26.5,-36.8,S+rad(16)]]);
  },
  'citadel-exit-nw'(k) {
    gate(k,exit(k,3.13),15.16,16.64,'open');
    for(const s of sides){
      bank(k,[-142+s*11,-138-s*14],s>0?0:S,14.83,12.31,2,'drawers');
      watchfire(k,[-142+s*11,-138-s*9]);
    }
    corner(k,'p-a9-8',[-150,-144],-142);
    furnish(k,[['table',-143.6,-154.6,0],['crates',-122.2,-139,E],['barrels',-161.9,-150,W],
      ['rolls',-162,-132.5,W],['typecase',-138,-121.1,S]]);
  },

  'errata-quay'(k) {
    facade(k,[-196,148],W,3,12,22,'drawers');
    for(const x of [-182,-171,-160]){
      heap(k,[x,163],S,x===-171?4.6:2.71);
      heap(k,[x+3.98,163],S);
    }
    proofs(k,[-168,154],S,35.81,16.34,'struck',4);
    corner(k,[-176,148],'p-a10-1',-164);
    furnish(k,[['crates',-181,131.2,0],['table',-187.8,141,W],['barrels',-147.6,137,E]]);
  },
  'proof-pile-hall'(k) {
    facade(k,[-26,184],S,4,12,25,'books');
    for(let i=0;i<7;i++){
      const x=-47+i*7;
      heap(k,[x,171],S,2+(i*3%5));
      if(i%2===0)heap(k,[x,167.46],S);
    }
    for(const x of [-1,-51])basin(k,[x,161],E,6.31,4.25);
    // Where the fight can see them: one on either hand of the far wall.
    for(const s of sides)heap(k,[-26+s*12.6,137.6],0,s>0?3.4:1.8);
    tiles(k,[-26,152],0,5,5);
    corner(k,'p-a10-1','p-a10-2',152,true);
    furnish(k,[['crates',-38,128.3,0],['table',-14,128.2,0],['handpress',.8,145,E],
      ['typecase',1.5,153.4,E],['barrels',-53,141,W]]);
  },
  'red-wax-loft'(k) {
    facade(k,[-111,-21],0,3,11.21,22,'drawers');
    bank(k,[-110,-10],0,34.91,12.48,3,'holes');
    for(const x of [-124,-101]){
      heap(k,[x,24],S,3.77);
      const q=[x,-6.24];
      watchfire(k,q);
      for(const z of [-.54,.15,.69]){
        const t=at(q,0,z,-.74);
        k.drum(t,.19,.06,1.69,C.wax,7,.1);
      }
    }
    tiles(k,[-106,8],0,4,4);
    corner(k,'p-a10-2','p-a10-4',-99);
    furnish(k,[['waxpot',-112.5,-5.2,0],['crates',-131,-2,W],['table',-131,17.6,W],
      ['barrels',-80.7,4,E],['rolls',-80.7,14,E]]);
  },
  'errata-vault'(k) {
    cupboard(k,[-187,8],W,'drawers');
    for(const s of sides)heap(k,[-175,8+s*6],W);
    furnish(k,[['lowcrates',-164.4,-2.4,W],['lowcrates',-164.4,18.4,W]]);
  },
  'nib-bridge-hub'(k) {
    facade(k,[-10,-110],0,3,12.61,24,'barred');
    bank(k,[-10,-100],0,34.68,12.73,3,'holes');
    gate(k,threshold(k,'p-a10-6',7.4),16.38,17.31,'swing','I');
    heap(k,[-29,-86],W,3.46);
    for(const s of sides)heap(k,[-10+s*12.2,-95.4],0,s>0?2.7:3.5);
    tiles(k,[-10,-82],0,5,4);
    corner(k,'p-a10-4','p-a10-6',-10);
    furnish(k,[['handpress',-31.6,-79,W],['typecase',-32.2,-94,W],['crates',12,-95,E],
      ['barrels',12,-65,E],['rolls',1,-61.6,S]]);
  },
  'errata-court'(k) {
    errataFloor(k);
    crossedQuills(k);
    const p=[122,-62];
    press(k,polar(p,27.11,32),rad(32),.36,true);
    errataWalls(k);
    for(const u of [-41,-23,128,143,176,235]){
      // Low on the side of the camera: nothing there may hide a warning.
      const near=u>90;
      heap(k,polar(p,near?27.4:26,u),rad(u),near?1.35:3.1+Math.abs(u%4)*.4);
      if(!near)watchfire(k,polar(p,27,u+7));
    }
    furnish(k,[['crates',95.8,-54.6,W+rad(-14)],['table',148.6,-75,E+rad(-26)],
      ['lowcrates',131.4,-34.4,S+rad(-18)],['crates',130.7,-91.2,rad(16)]]);
  },
  'warrant-exit-e'(k) {
    gate(k,exit(k,4.32),15.26,16.54,'open');
    for(const s of sides) {
      cabinet(k,[122+17*s,-172],s*E,31.47,11.26,3.5,'drawers',3);
      heap(k,[122+12*s,-170],s*E,3.92);
    }
    rule(k,'p-a10-8',[122,-182]);
    furnish(k,[['typecase',110.3,-161.5,W],['barrels',134.4,-160,E],['table',134,-178,E]]);
  },
};

export const back={
  'the-citadel':k=>enclosure(k),
  'the-warrant'(k) {
    enclosure(k);
    // Two retaining crescents keep the water open between them and
    // the fighting floor. Their top edge never climbs above the coping.
    const p=[122,-62];
    for(const [l,u] of [[14,119],[137,194],[226,248],[294,343]]) {
      k.ring(p,40.7,1.38,-8,7.41,C.shale,l,u,24);
      k.ring(p,40.97,1.84,-.59,.42,C.bronze,l,u,24);
    }
  },
};
export const edits={
  // Leave the north feed and south headstock of the press exposed.
  'p-a9-6':{b:{room:'redactor-court',x:.19,y:-.379}},
};
export const roads={...passages(9,'VCCLPPLV'),...passages(10,'ILPPLCLV')};
export const views={
  'outer-turn-sw':shot(0,0,-84,-78,16,28,4),
  'turn-se':shot(-7,7,-32,-51,17,36,6),
  'turn-ne':shot(-7,-5,-143,-157,19,35,5),
  'gold-leaf-vault':shot(-6,0,-90,-71,15,18,3),
  'inner-turn-n':shot(7,6,52,48,17,34,6),
  'redactor-court':shot(-8,6,-70,-72,18,46,6,7),
  'citadel-exit-nw':shot(7,6,48,34,17,28,4),
  'errata-quay':shot(0,0,-87,-122,17,28,4),
  'proof-pile-hall':shot(-7,-5,-149,-152,18,29,4),
  'red-wax-loft':shot(7,5,37,31,18,32,5),
  'errata-vault':shot(6,0,90,74,13,19,3),
  'nib-bridge-hub':shot(-7,2,-63,-78,16,31,5),
  'errata-court':shot(-8,5,-71,-73,17,43,5,6),
  'warrant-exit-e':shot(0,7,-9,13,15,28,4),
};
