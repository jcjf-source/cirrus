// Behind the Veil. The painted glow reaches the sanctuary as reflected
// light. All the masonry and even the lip of the fire are north of it.
import {made} from './made/made.js';
import {W,at,point,sides,polar,lerp,angle,rad,arc,row,solid,box2,plinth,pier,finial,
  windowBay,rib,arcade,rod,bowl,pew,motion} from './stone.js';
import {shard,drift,fracture} from './ice.js';
import {rose,singer,shrine} from './relics.js';
import {plume as greyPlume} from '../realms/plume.js';

const half=Math.PI/2, plume=made('plume',greyPlume);
function vent(k,p,a,r,h){
  const q=point(p,a);
  const pool=Array.from({length:12},(_,j)=>q(r*Math.cos(rad(30*j)),.57*r*Math.sin(rad(30*j))));
  k.slab(pool,.011,.007,0x688795);
  fracture(k,[q(-1.64*r,.38*r),q(-r),q(-.56*r,.23*r),p,q(.91*r,-.14*r),q(1.57*r,.04*r)],.18);
  plume(k,p,.019,r*.79,h*1.27);
}
function approach(k){
  const line=row([168,-154],[168,-122],3);
  arcade(k,line,16.77,{w:2.91,spires:true,breach:1});
  for(const z of [-152,-128])shard(k,[164,z],half,5.51,5.42,7.11,0,.55);
  for(const x of [136,150])vent(k,[x,-151],0,3.78,5.49);
  for(const x of [135,155])bowl(k,[x,-126],0,1.33);
}
function gallery(k){
  const line=row([148,-35],[148,7],3);
  arcade(k,line,20.81,{w:3.4,spires:true,glass:true});
  for(const s of sides){
    const z=-14+s*20;
    pier(k,[121,z],0,10.17,3.04);
    rib(k,[113,z],0,6.96,10.12,7.76,1.34,2.05,{breach:s<0});
    pier(k,[105,z],0,10.17,3.04);
    singer(k,[105,z],s<0?0:Math.PI,7.94,10.17,true);
    bowl(k,[113,z],0,1.61);
    vent(k,[142,z],half,3.12,7.83);
  }
  fracture(k,[[99,-24],[110,-17],[118,-18],[129,-10],[136,-10],[141,-5],[150,-3]],.24);
  fracture(k,[[144,-27],[139,-18],[139,-12],[136,-10]],.14);
}
function vestibule(k){
  // The two banks of stone flank the actual secret door.
  for(const s of sides){
    const start=-12+s*7,end=-12+s*23;
    arcade(k,[[start,-151],[end,-151]],15.14,{w:3.26,glass:true});
    singer(k,[-12+s*17,-147],0,6.23,0,true);
    bowl(k,[start,-147],0,1.56);
    vent(k,[-12+s*11,-151],0,2.42,6.31);
  }
  pew(k,[-17,-114],Math.PI,9.1);
  pew(k,[-34,-133],-half,6.4);
}
function vault(k){
  const p=[-12,-206];
  for(const s of sides){
    const v=at(p,0,8.65*s);
    pier(k,v,0,8.36,2.84);
    finial(k,v,0,8.36,4.51,2.22);
    bowl(k,at(v,0,0,8),0,1.42);
    drift(k,at(v,0,-s,13),0,5.92,5.62,.74);
  }
  rib(k,p,0,7.62,8.35,6.5,1.37,2.12);
  windowBay(k,at(p,0,0,-1.63),0,15.21,1.55,13.13);
  plinth(k,at(p,0,0,-1.63),16.53,2.03,0,1.56);
  shrine(k,p,0);
}
function octagon(k){
  arcade(k,row([8,45],[28,45],2),17.82,{w:2.52,breach:0,glass:true});
  for(const x of [9,27])singer(k,[x,41],Math.PI,8.76);
  for(const p of [[3,16],[33,35]])vent(k,p,0,3.64,6.41);
  for(const p of [[6,22],[30,11]])bowl(k,p,0,1.67);
  // The worn brass band ends on the centreline of the last bridge.
  const b=k.c.lay.road('p-w12-6'),a=angle(b.A,b.C);
  for(const s of sides)k.bar(at(b.A,a,-16,4.8*s),at(b.A,a,b.s0,4.8*s),.17,.013,.006,W.gold);
}

const fire=made('fire',function fire(k,p){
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
function sun(k,p){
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
function apse(k){
  const {x,y}=k.c.lay.items.get('z-w12-apse'),pt=point([x,y],0);
  for(const s of sides){
    // Buttresses under the two rear corners where the square apse
    // projects beyond the round ice. Keep their feet on the nave keel.
    const shelf=box2(pt(8.06*s,-4.23),2.88,3.28);
    k.slab(box2(pt(6.5*s,5),2.7,3.58),-11.9,10.8,W.granite,shelf);
    k.slab(shelf,-1.11,1.11,W.ash);
    k.fit?.decks.push({P:shelf,y:k.y});
    const q=pt(8.35*s,.66);
    k.box(q,3.26,7.22,0,10.58,W.ash);
    solid(k,q,3.26,7.22);
    for(const z of [-4.23,4.23]){
      const u=pt((z<0?8.06:8.35)*s,z);
      pier(k,u,0,10.66,z<0?2.59:3.3);
      if(z<0)finial(k,u,0,10.66,6.16,2.33);
      else singer(k,u,0,6.34,10.66,true);
    }
  }
  // The rose sits below the front arch, with a second course behind it.
  const back=pt(0,-4.96);
  plinth(k,back,14.14,1.49,0,1.55);
  windowBay(k,back,0,13.67,1.53,14.92);
  rib(k,pt(0),0,6.86,10.57,5.98,.81,8.4,{simple:true});
  for(const s of sides){
    rib(k,pt(0,4.23*s),0,6.79,10.57,5.91,1.22,1.91);
    for(const v of sides)rod(k,pt(s*4.16,-5.14),pt(s*4.16,-2.71),10.44+3.83*v,10.44+3.83*v,.39,W.bronze);
  }
  sun(k,pt(0,-2.71));
  fire(k,pt(0,.87));
}
function court(k){
  const o=[-88,74];
  apse(k);
  for(const [s,e,n,h,gap] of [[26,39,1,15,-1],[88,147,3,22,-1],[206,218,1,18,-1],[251,290,2,23,1]]){
    const pts=arc(o,28.12,s,e,n);
    arcade(k,pts,h,{w:3.13,glass:true,spires:true,breach:gap});
    // The short bay beside the apse shares its inner light with the hearth.
    for(const v of (s===26?[pts.at(-1)]:[pts[0],pts.at(-1)]))
      bowl(k,lerp(v,o,.123),angle(pts[0],pts.at(-1)),1.52);
  }
  // Only the outside of the ice is scarred. Nothing projects into the
  // 42 m duel floor when the island of warmth is at its smallest.
  for(const a of [100,137,199,264,301]){
    fracture(k,[polar(o,29.1,a),polar(o,26,a+3),polar(o,25.42,a+1),polar(o,21.53,a+5)],.29,.026);
    const q=polar(o,26,a+3);
    if(a!==199)plume(k,q,.03,1.44,3.92);
  }
  for(const s of sides){
    const p=arc(o,31.67,180+1.46*s,180+18.68*s,4);
    for(let i=1;i<p.length;i++){
      k.bar(p[i-1],p[i],1.41,0,.48,W.blue);
      k.bar(p[i-1],p[i],1.5,.47,.08,W.frost);
    }
  }
}
function exit(k){
  const p=[-183,128];
  for(const s of sides){
    const q=at(p,half,14*s);
    pier(k,q,half,12.21,3.2);
    finial(k,q,half,12.21,7.74,2.14);
    singer(k,at(q,half,0,-3.6),-half,7.23);
    bowl(k,at(p,half,s*9,-10),0,1.54);
  }
  rib(k,p,half,12.78,12.18,10.57,1.83,2.15,{end:7});
  vent(k,[-162,141],0,4.5,6);
}

export const edits={
  'z-w12-apse':{y:47.28},
  'p-w12-7':{b:{room:'stranger-court',x:-.371,y:-.248}},
};
export const rooms={'apse-entry-ne':approach,'steam-gallery-e':gallery,'hearth-vest-n':vestibule,
  'hearth-vault':vault,'warm-ante-mid':octagon,'stranger-court':court,'hearth-exit-sw':exit};
export const roads={
  'p-w12-6'(k,b){for(const s of sides)k.run(b,s*4.8,.17,W.gold);},
};
export const views={
  'apse-entry-ne':[[8,-4,84,7,10],[-66,18,[154,-11,-139],41,54]],
  'steam-gallery-e':[[5,7,-102,8,10],[-88,13,[132,-10,-16],37,56]],
  'hearth-vest-n':[[1,8,0,6,10],[15,16,[-12,-15,-141],36,58]],
  'hearth-vault':[[4,-2,24,7,9],[22,16,[-12,-15,-202],23,55]],
  'warm-ante-mid':[[5,0,106,7,10],[119,17,[17,-14,28],38,52]],
  'stranger-court':[[0,10,0,4,10],[1,10,[-88,-14,61],45,51]],
  'hearth-exit-sw':[[5,-5,79,5,10],[76,16,[-171,-15,128],35,51]],
};
