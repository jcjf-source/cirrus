// The Last Aisle. Looking down the nave we see the congregation first
// on the ice, then in a broken piece of the old pavement above us.
import {W,at,point,span,box2,sides,solid,rod,plinth,pier,rib,arcade,
  finial,windowBay,frost,fang,bowl,pew} from './stone.js';
import {shard,drift,fracture} from './ice.js';
import {singer,rose} from './relics.js';
import {made} from './made/made.js';
import {half,entry,niche,ice} from './roof-courses.js';

// A greybox impression of what is caught in the ice. The robe, head,
// halo and open book follow the singer, mirrored down the tilted view.
// These face shapes stay flush with the deck in a static mesh export.
const reflection=made('mirrored',function reflection(k,p,a,h,y=.019){
  const q=(x,z)=>at(p,a,x*h,z*h);
  const col=0x75a1b7,light=0x96bccb;
  k.slab([q(-.15,.16),q(.15,.16),q(.094,.68),q(-.094,.68)],y,.003,col);
  k.slab([q(-.117,.54),q(.124,.54),q(.146,.81),q(-.146,.81)],y+.003,.003,col);
  k.drum(q(0,.892),h*.09,y+.002,.003,col,10);
  k.ring(q(0,.89),h*.16,h*.021,y+.004,.003,light,0,360,24);
  for(const s of sides){
    k.slab([q(0,.608),q(s*.128,.558),q(s*.128,.689),q(0,.715)],y+.007,.003,light);
    k.bar(q(s*.064,.22),q(s*.022,.5),.061,y+.003,.003,light);
  }
});
const gleam=made('mirrored',(k,l,r)=>k.bar(l,r,1.29,.019,.003,0x7198b0));

const bench=made('bench',function bench(k,p,a,y){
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

// Two stone piers flank a passage wider than the combat disc. Stone
// brackets reach twelve metres either side of the axis to receive the
// two ends of the old floor. Its broken northern edge is still solid.
// The nearest edge and two foreground singers lift out with the cut.
function overhead(k,o,w,simple=false){
  const q=point(o,0),sill=x=>9+(x+12)*.116;
  for(const s of sides){
    const v=q(s*w),cap=sill(s*12);
    const width=simple?3.85:5.6;
    pier(k,v,0,cap,width);
    k.box(v,width+.05,7.6,cap-.54,.57,W.ash);
    k.box(v,width+.45,7.8,cap-.18,.22,W.quartz);
    for(const u of sides){
      const edge=q(s*10.82,u*2.64),post=q(s*(w-.77),u*2.64);
      rod(k,post,edge,cap-4.12,cap+.16,1.46,W.ash,1.67);
      rod(k,post,edge,cap-3.86,cap+.46,.34,W.gold,1.77);
      rod(k,post,edge,cap-.38,cap-.38,1.29,W.granite,1.88);
    }
    k.box(q(s*11.24),2.39,7.68,cap-.86,1.63,W.ash);
    if(simple)finial(k,v,0,cap,9.81,width*.65);
  }
  const layer=k.layer;
  const span=(v,d,b,h,c)=>k.rake(q(-12,v),q(12,v),d,sill(-12)+b,sill(12)+b,h,c);
  if(simple){
    // Here the pavement has already parted. Three separate chunks
    // hang from a single transverse rib. Only their reflection joins.
    span(-.38,3.21,.05,.62,W.granite);
    span(-.38,3.42,.66,.21,W.frost);
    for(const i of [-1,0,1]){
      const x=i*7.86,p=q(x,-.41),y=sill(x),h=i?5.31:6.47;
      shard(k,q(x,-1.13),0,7.7,3.77,h+2.51,y+.79,i*.84,W.deep);
      singer(k,q(x,.69),0,h,y+.84);
      k.layer='steam';
      shard(k,q(x,.79),0,7.97,4.65,h+1.12,y+.29,-i*.64,W.frost,false);
      k.layer=layer;
      fang(k,p,y-3.72,2.31,4.62);
      fang(k,q(x+2.51,-.37),y-1.9,1.13,2.82);
      reflection(k,q(x,3.48),0,h);
    }
    return;
  }
  span(-.94,6.05,.01,.77,W.deep);
  span(-2.87,2.25,.76,5.32,W.blue);
  span(-2.72,2.56,6.07,.45,W.frost);
  span(-.88,6.17,6.5,.79,W.ash);
  for(let i=-3;i<=3;i++){
    const x=i*3.38;
    k.rake(q(x-1.64,-.86),q(x+1.64,-.86),6.16,sill(x-1.64)+7.26,sill(x+1.64)+7.26,.2,W.snow);
  }
  const actors=[-9.27,-5.4,5.4,9.27];
  for(const x of actors){
    const height=5.46;
    const p=q(x,-.38);
    singer(k,p,0,height,sill(x)+.74);
    reflection(k,q(x,5.27+x*.05),0,height);
  }
  bench(k,q(0,.28),0,sill(0)+.95);
  for(const s of sides)gleam(k,q(.36*s,7.01),q(3.64*s,7.73));
  k.layer='steam';
  span(.26,3.51,.72,5.79,W.blue);
  k.layer='surrounds';
  span(3.07,1.82,.01,.54,W.frost);
  span(3.07,1.82,6.46,1,W.quartz);
  span(3.57,.81,7.42,.17,W.snow);
  // Ice intrudes at the stanchions and through the split in the
  // bench. Preserve nine metres under the central hanging teeth.
  for(const x of [-10.62,-7.74,-4.11,-.14,3.97,7.79,10.48]){
    const h=sill(x),side=Math.sign(x);
    const width=.92+.34*Math.abs(Math.sin(x));
    const y=h+6.72,rise=1.05+Math.cos(x)**2;
    shard(k,q(x,3.39),0,width,1.36,rise,y-1.14,-side*.42,W.frost,false);
    fang(k,q(x,3.36),y-2.81,.77,2.12);
    fang(k,q(x+.29,3.63),y-1.66,.34,1.67);
    const low=9.02+(h-9)*.32;
    fang(k,q(x,3.38),low,width*.58,h-low+.5);
    shard(k,q(x,3.26),0,width*1.54,1.77,1.54+Math.sin(x)**2,h+.32,side*.74,W.frost,false);
  }
  for(const s of sides){
    const x=7.35*s;
    singer(k,q(x,3.03),0,4.47,sill(x)+.53);
    shard(k,q(x+1.57*s,3.04),0,1.41,1.71,6,sill(x)+.51,.18,W.frost,false);
  }
  k.layer=layer;
}


// The first two bays announce the old floor level. Cracked ribs and
// the remains of a choir stall hang over the snow in the opening.
function entrance(k){
  const h=13.38;
  for(const s of sides){
    const z=92+s*13.64,p=[-194,z];
    pier(k,p,0,h,3.37);
    finial(k,p,0,h,7.85,2.12);
    const t=[-213,z];
    pier(k,t,0,h,3.37);
    rib(k,[-203.5,z],0,8.37,h-.03,8.59,.94,2.41,{breach:s>0});
    bowl(k,[-188,z],0,1.46);
    drift(k,[-211,z],0,10.32,6.3,.52);
  }
  rib(k,[-213,92],half,12.51,h,13.28,1.34,2.76,{breach:true});
  k.box([-194,92],6.68,28.8,h-.4,.91,W.granite);
  for(let i=-3;i<=3;i++){
    k.box([-194,92+i*3.93],6.78,3.85,h+.51,.39,W.quartz);
  }
  for(const s of sides)frost(k,[-194+3.19*s,78],[-194+3.19*s,106],h-.29,3.91);
  shard(k,[-194,88],half,9.37,6.39,6.47,h+.87,1.68,W.frost);
  fracture(k,[[-220,86],[-211,91],[-209,89],[-207,93],[-198,93],[-192,102],[-182,102]]);
}
const roundel=made('roundel',function roundel(k,p,r){
  k.drum(p,r,.02,.005,0x82aac2,10);
  k.ring(p,r,.13,.025,.005,W.frost,0,360,10);
});
function yard(k){
  for(const x of [-114,-91]){
    const z=92;
    for(const s of sides){
      const p=[x,z+17.83*s],h=x===-114?9.8:14.6;
      pier(k,p,0,h,5.21);
      k.box(p,4.3,4.13,h,1.74,W.ash);
      for(const j of sides){
        const q=at(p,0,1.12*j);
        k.box(q,1.59,2.1,h+1.72,j===s?2.24:1.14,W.granite);
        k.box(q,1.68,2.18,h+(j===s?3.96:2.86),.18,W.snow);
      }
      drift(k,[x-2,z+18.8*s],0,9.3,6.8,.71);
    }
    rib(k,[x,z],half,16.13,x===-114?9.7:14.5,14.65,1.86,3.01,{breach:true});
  }
  for(const s of sides){
    roundel(k,[-102,92+s*7.62],4.83);
    bowl(k,[-102,92+s*19.42],0,1.35);
  }
  fracture(k,[[-120,73],[-113,79],[-105,82],[-98,99],[-91,98],[-88,106]],.22,.033);
}
function gallery(k){
  const o=[-12,146];
  overhead(k,o,16.78,true);
  for(const s of sides){
    bowl(k,[-12+s*10.8,156.7],0,1.21);
    pew(k,[-12+s*11.71,162],Math.PI,6.82);
  }
  // A broken rail is jammed across the top of the secret, leaving
  // more than one player width beneath the lower splinter.
  const {q}=entry(k,'p-w8-sec',3.63,10.5,1.97,true);
  rod(k,q(-4.52),q(.38),5.43,3.52,.84,W.coal,1.34);
  rod(k,q(4.53),q(1.22),5.15,3.54,.77,W.timber,1.32);
  ice(k,[-34,159],0,7.28,12.78,11.65,.29);
  drift(k,[-32,160],0,10.6,9.17,.82);
  fracture(k,[[-34,142],[-27,144],[-22,139],[-11,137],[-3,143],[11,141]],.15,.034);
}
function vault(k){
  for(const s of sides){
    const x=-12+9.43*s;
    for(const z of [204,211,218])pew(k,[x,z],Math.PI,5.56);
    bowl(k,[x,223],0,1.12);
  }
  niche(k,[-12,222],Math.PI,9.8,11.17);
  k.ring([-12,216],3.4,.12,.021,.007,W.bronze,0,360,36);
}
function corner(k){
  const {a,q}=entry(k,'p-w8-5',8.42,17.21,2.62);
  bowl(k,q(8.24,4.02),a,1.33);
  niche(k,[-35,-17],-half,18.3,13.31,0,true);
  ice(k,[-30,-27],0,8.51,7.67,23.4,1.7);
  for(const z of [-4,7])pew(k,[6,z],half,6.85);
  drift(k,[5,10],half,8.11,6.71,.57);
  fracture(k,[[-35,-12],[-30,-16],[-21,-12],[-18,-17],[-12,-14],[-11,-9],[-6,-8],[-1,-4],[6,-7]]);
}

// The two high arcades use the same bay spacing. Both diagonal
// entrances and the east stair pass between their feet, beneath them.
function aisle(k){
  const o=[92,-84],q=point(o,0),w=20.5;
  overhead(k,o,w);
  for(const s of sides){
    niche(k,q(26.74*s),s*half,17.71,10.22,0,true);
    const p=q(w*s),h=9+(12*s+12)*.116;
    pier(k,p,0,8.4,h>10?3.2:3.67,h);
    finial(k,p,0,h+8.4,15.38,2.12);
    for(const f of sides){
      const v=q(w*s,28.77*f);
      pier(k,v,0,h+8.4,2.83);
      finial(k,v,0,h+8.4,13.41,1.81);
      const r=q(w*s,14.385*f);
      rib(k,r,half,13.29,h+8.37,14.67,1.33,2.32,{breach:s===1&&f===1});
      if(s===1&&f===1)continue;
      k.bar(p,v,2.14,h+24.15,.67,W.ash);
      k.bar(p,v,2.27,h+24.81,.21,W.snow);
      frost(k,p,v,h+24.23,2.89);
    }
    const r=q(s*12.31,-26.57);
    singer(k,r,0,8.91,0,true);
    bowl(k,q(s*12.31,-22.84),0,1.52);
    bowl(k,q(s*15.36,15.58),0,1.31);
    for(const x of [-.16,.16])k.box(q(s*11+x),.12,59,.033,.006,W.bronze);
  }
  const main=q(0,-27.67);
  plinth(k,main,19.4,4.12,0,2.2);
  windowBay(k,main,0,17.71,2.18,34.55,1.55);
  for(const s of sides){
    const post=q(s*9.77,-27.67);
    pier(k,post,0,28.71,2.64);
    finial(k,post,0,28.71,12.75,1.74);
  }
  rib(k,main,0,9.36,24.63,13.29,1.23,2.71);
  fracture(k,[[75,-110],[83,-106],[84,-100],[94,-87],[91,-85],[95,-80],[99,-77],[97,-70],[104,-62]],.12,.042);
}
function thaw(k){
  entry(k,'p-w8-8',10.78,18.45,2.63);
  const p=[178,-173];
  plinth(k,p,18.54,3.23,0,2.61);
  rose(k,p,0,10.21,7.38,true,true);
  for(const s of sides){
    const x=p[0]+8.28*s;
    pier(k,[x,p[1]],0,11.23,2.42);
    finial(k,[x,p[1]],0,11.23,8.02,1.66);
    bowl(k,[x,-168.17],0,1.27);
  }
  ice(k,[193,-151],0,7.96,11.82,15.5,-.87);
  drift(k,[191,-149],0,8.13,10.65,.74);
}


// The arcade steps out beyond each crossing's rail. On the fourth
// span the singers are above the path and the silhouettes below.
function arcadeWalk(k,b){
  const {a,pt,L,y}=span(b),singers=b.id==='p-w8-4',h=singers?11.57:10.14;
  const margin=b.id==='p-w8-7'?13:b.id==='p-w8-5'?10:6;
  const run=L-2*margin,n=Math.round(run/20.5),d=b.w+2.12;
  for(let i=0;i<=n;i++){
    const t=margin+i*run/n;
    for(const s of sides){
      const v=pt(t,s*d);
      k.slab(box2(v,3,2.72,a),y-23.62,22.86,W.granite,box2(v,4.24,4.61,a));
      k.box(v,4.29,4.72,y-.84,.84,W.ash,a);
      k.fit?.decks.push({P:box2(v,4.29,4.72,a),y});
      pier(k,v,a,h,2.51,y);
      if(singers){
        singer(k,v,a+(s>0?Math.PI:0),6.7,h+y,true);
        reflection(k,pt(t,s*(b.w-.76)),a+(s<0?0:Math.PI),4.62,y+.012);
      }
      if(!i||b.id==='p-w8-1')continue;
      const halfRun=run/n/2;
      rib(k,pt(t-halfRun,s*d),a,halfRun-.83,y+h,8.51,.93,1.85,{breach:i===1&&s>0});
    }
    if(!singers)rib(k,pt(t),a+half,d-.84,y+h,9.11,1.12,1.71,{breach:i%2===0});
    if(!singers)k.fit?.openings.push({what:b.id+' vault',a:b.A,b:b.C,left:pt(t,-d),right:pt(t,d)});
  }
  if(singers)k.run(b,0,9.28,0x90afbf);
}
export const rooms={'under-entry-w':entrance,'broken-pier-yard':yard,'congregation-south':gallery,
  'choir-vault':vault,'aisle-turn':corner,'last-aisle-court':aisle,'yselle-drop-ne':thaw};
export const roads={'p-w8-1':arcadeWalk,'p-w8-4':arcadeWalk,'p-w8-5':arcadeWalk,'p-w8-7':arcadeWalk};
export const views={
  'under-entry-w':[[0,0,-90,8,10],[-78,12,[-195,-8,92],33,55]],
  'broken-pier-yard':[[-7,-4,-96,8,9],[-97,17,[-102,-8,92],42,57]],
  'congregation-south':[[0,5,0,5,9],[-22,20,[-12,-9.5,146],33,56]],
  'choir-vault':[[1,-6,180,7,8],[172,16,[-12,-13,212],23,53]],
  'aisle-turn':[[-7,6,-58,7,9],[-56,18,[-12,-12,-10],37,56]],
  'last-aisle-court':[[0,21.6,0,1,14],[0,9,[92,-9.4,-84],42,56]],
  'yselle-drop-ne':[[-7,4,-32,7,10],[12,15,[177,-15,-161],32,55]]
};
