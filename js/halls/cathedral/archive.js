// Behind the Veil. An archive on three levels, with the floor of the
// crane yard five metres lower than the circular reading court.
import { C, at, angle, len, lerp, rad, polar, box2 } from './blocks.js';
import { pier, arch, portal, arcade, crossing, web, radialBays, chapel, ruin, rubble } from './vault.js';
import { partition } from './decks.js';
import { seal, crane, winch, linen, cable } from './rigging.js';

const own=(k,what,...args)=>k.own?.[what] ? (k.own[what](...args),true) : false;

// Shelf bay, seen from local +Z. Keep the dark recess between stacks:
// it makes the same bay readable at eye height and three floors up.
function stack(k,p,a,w,y,h,seed=0,lamps=false,depth=1.65) {
  const pos=(u,v)=>at(p,a,u,v*depth), rows=Math.max(2,Math.round(h/1.78));
  const H=(h-.43)/rows, span=w-.38, n=Math.max(2,Math.floor(span/1.52));
  if(own(k,'stack',p,a,w,y,h,{seed,lamps,depth})) {
    if(!y && k.layer!=='panel') k.stop(box2(p,w,depth,a));
    return;
  }
  k.box(pos(0,-.37),w,depth*.26,y,h,C.recess,a,'shelves');
  k.box(p,w,depth,y,.33,C.base,a);
  if(!y && k.layer!=='panel') k.stop(box2(p,w,depth,a));
  for(const s of [-1,1]) k.box(pos((w/2-.11)*s,0),.22,depth,y,h,C.iron,a);
  for(let j=0;j<rows;j++) {
    const base=y+.33+j*H;
    k.box(p,w,depth,base+H-.12,.2,j===rows-1?C.light:C.course,a);
    for(let i=0;i<n;i++) {
      const f=(seed+i*7+j*3)%11, q=pos(span*((i+.5)/n-.5),f%2?.06:.11);
      if(f===3 || f===6 && i>0) continue;
      if(lamps) {
        const r=.25+.045*(f%4), size=H*.55;
        k.drum(q,r,base,size,f%3?C.ash:C.brass,6);
        k.drum(q,r*1.13,base+size,H*.23,C.iron,6,.065);
      } else {
        const length=span/n;
        k.box(q,length*.89,depth*.57,base,H*(.42+(f%4)*.09),f%2?C.ash:C.stone,a);
        if(f%3===0) k.box(at(q,a,.25*length),.13,depth*.59,base,H*.81,C.brass,a);
      }
    }
  }
}

function doorway(k) {
  // Reverse of the gate reached behind the cloth.
  seal(k,[151,128],rad(90));
  const north=arcade(k,[130,119],[147,119],2,{spring:7.8,width:1.65,trim:true});
  const south=arcade(k,[130,137],[147,137],2,{spring:7.8,width:1.65,trim:true});
  crossing(k,north,south,7.8,[[0],[1],[2]],{rise:10});
  web(k,north,south,1,7.8,10,5.7);
  for(const [i,row] of [north,south].entries()) {
    for(let j=0;j<2;j++) stack(k,lerp(row[j],row[j+1],.5),i*Math.PI,7.8,0,6.85,j,true);
  }
  k.ring([140,128],5.2,.15,.011,.018,C.course);
}

// The first store has two orders of shelving under the tall lancets.
// Occasional lost bays give a view through to the open crane court.
function store(k) {
  const bays=(p,q,count,empty,broken={})=>{
    const row=arcade(k,p,q,count,{spring:14.1,rise:8.6,width:2.84,depth:3.1,trim:true,breaks:broken});
    for(let i=0;i<count;i++){
      if(empty.includes(i))continue;
      const l=row[i],r=row[i+1],mid=lerp(l,r,.5),a=angle(l,r),w=len(l,r);
      k.bar(l,r,3.53,6.55,.68,C.light);
      const m=at(mid,a,0,-.65);
      for(let j=0;j<2;j++) stack(k,m,a,w-1.35,7.18*j,6.61,i+j,true);
      k.bar(l,r,3.02,13.59,.68,C.course);
      arch(k,l,r,7.18,5.76,{band:.48,depth:.63,offset:.75,trim:true});
    }
    return row;
  };
  const n=bays([15,100],[71,100],5,[1],{4:[.53,.28]});
  const s=bays([71,154],[15,154],5,[1,2,3],{1:[.42,.17],2:[.16,.31]});
  bays([3.5,141],[3.5,127],1,[]);
  bays([3.5,127],[5,109],1,[0]);
  bays([71,100],[82,111],1,[]);
  bays([82,111],[82,144],3,[1]);
  bays([82,144],[71,154],1,[],{0:[.31,.47]});
  // Fallen transverse vaults spring from the same high jambs.
  for(const i of [0,2,4,5]) arch(k,n[i],s[5-i],14.1,29,{
    band:1.54,depth:2.14,cut:i===4?[1,1]:[.36+i*.036,.19],trim:true
  });
  ruin(k,[28,155.31],[56,155.31],[4.7,2.2,1.25,.64,1.43,4.4]);
  rubble(k,[21,141],-.5,1.52);
  rubble(k,[63,113],.4,1.23);
  const o=[43,127];
  for(const r of [10.1,8.8,5.5,2.3]) k.ring(o,r,r===8.8?.37:.16,.012,.012,r===8.8?C.brass:C.course,0,360,56);
  for(let j=0;j<8;j++) {
    const d=j*45;
    k.bar(polar(o,2.3,d),polar(o,10,d),.16,.025,.012,C.course);
  }
}

function aisles(k) {
  // A lower shelf rolls out of the eastern wall. Everything on that
  // shelf, including its books, belongs to the moving panel.
  partition(k,'loft-secret-door',(k,p,a)=>stack(k,p,a,3.99,0,4.4,1,false,.79));
  for(const z of [7,20]) stack(k,[36.05,z],rad(90),z===7?9.99:7.99,0,5.94,2,false,.76);
  const east=arcade(k,[35,0],[35,25],3,{spring:12.1,width:1.78,trim:true,skip:[1,2]});
  // The opening under the continuous gallery has no intermediate feet.
  for(let i=1;i<3;i++) pier(k,east[i],5.8,1.7,rad(90),{y:6.3});
  k.bar(east[0],east[3],3.9,5.93,.62,C.light);
  for(let i=1;i<4;i++) stack(k,lerp(east[i-1],east[i],.5),rad(90),7.61,6.47,5.48,i);
  const west=arcade(k,[-14,9],[-6,32],3,{spring:12.1,width:1.97,trim:true});
  for(let i=0;i<3;i++) {
    const mid=lerp(west[i],west[i+1],.5);
    stack(k,mid,angle(west[3],west[0]),7.1,0,11.87,i);
    k.bar(west[i],west[i+1],2.54,6,.48,C.light);
  }
  crossing(k,west,east,12.1,[[0],[1,[.21,.38]],[2,[.3,.22]],[3]],{rise:22.2,depth:1.49,band:1.21});
  const north=arcade(k,[-3,-5],[34,-2],4,{spring:9.7,width:1.95,trim:true});
  for(const i of [0,1,3]) stack(k,lerp(north[i],north[i+1],.5),angle(north[0],north[4]),8.36,0,9.45,i);
  if(k.carve) for(const i of [0,1,3]) k.closed(north[i],north[i+1],9.45,9.7,len(north[i],north[i+1])*.66);
  // Two reading runs leave the diagonal to the high bridge open.
  for(const [x,z,a] of [[-5,20,rad(-22)],[23,6,rad(19)]]) {
    const p=[x,z];
    for(const s of [-1,1]) stack(k,at(p,a,0,s*.76),s<0?a+Math.PI:a,9.8,0,3.83,1,false,1.46);
    k.box(p,10,3.14,3.78,.23,C.light,a);
  }
  rubble(k,[29,26],-.51);
}

function lantern(k,p,y,s=1) {
  if(own(k,'lantern',p,y,s)) return;
  // Eight tapered lights in a bronze cage. One faceted cap reads from
  // both the entrance stair and the open upper gallery.
  const drum=(r,b,h,col,r2=r,n=8)=>k.drum(p,r*s,y+b*s,h*s,col,n,r2*s,rad(22.5));
  drum(2.08,0,.19,C.iron);
  drum(1.94,.18,.42,C.brass,1.64);
  drum(1.79,.59,.21,C.iron);
  drum(1.4,.79,2.61,C.wax,1.44);
  for(let i=0;i<8;i++) {
    const q=polar(p,1.63*s,i*45+22.5);
    k.drum(q,.145*s,y+.72*s,2.72*s,C.brass,6);
    k.drum(q,.24*s,y+.71*s,.47*s,C.iron,6,.145*s);
    k.drum(q,.16*s,y+3.05*s,.33*s,C.iron,6,.25*s);
  }
  drum(1.83,3.33,.18,C.iron);
  drum(1.98,3.5,.18,C.brass);
  drum(1.81,3.67,.52,C.brass,1.44);
  drum(1.44,4.19,.44,C.brass,.61);
  drum(.57,4.62,.23,C.iron,.28);
  drum(.23,4.84,.36,C.mark,.03);
}

function loft(k) {
  const o=[84,14],ring=radialBays(k,o,11.23,8,6.1,4.22,{phase:22.5,width:1.44});
  chapel(k,o,ring,5,11.2,17);
  winch(k,[85.7,5.6],.2);
  const p=[89.73,14];
  lantern(k,p,0,.46);
  const q=[91.03,14];
  for(const z of [12.25,15.75]) k.box([q[0],z],.18,.18,0,3.83,C.iron);
  k.box(q,.21,3.95,3.48,.23,C.iron);
  linen(k,q,rad(90),3.5,.1,3.64);
  for(const s of [-1,1]) k.box([89.5,14+s*.93],.98,.1,.45,1.24,C.brass,-s*.51);
  k.ring(o,3.5,.14,.01,.01,C.brass);
}

function yard(k) {
  const base=k.c.lay.items.get('crane-base-prop');
  crane(k,[base.x,base.y],rad(-18));
  arcade(k,[-90,78],[-82.5,68.2],1,{spring:8.2,trim:true,breaks:{0:[.32,.53]}});
  const row=arcade(k,[-67,67],[-57,77],1,{spring:10.2,trim:true});
  k.bar(...row,3.53,9.82,.61,C.iron);
  crane(k,lerp(...row,.5),rad(141),10.42,10.6);
  ruin(k,[-88,94],[-80,100],[6.71,4.2,2.44,1.26],1.6);
  rubble(k,[-62,97],-.78);
  k.ring([-74,84],5,.18,.009,.01,C.course);
}

// Each gallery is a walk-width ledge carried by the storey below. Its
// shafts stay on the original bay lines, even across a collapsed arch.
function galleries(k,o) {
  const bearings=[-146,-124,-103,-82,-62,-43,-13,8,30,51,72,92,110,143];
  const pts=bearings.map(d=>polar(o,28.86,d)), tier=11.65;
  for(let floor=0;floor<3;floor++) {
    const y=floor*tier;
    for(const [i,p] of pts.entries()) {
      const d=bearings[i];
      pier(k,p,5.94,2.34,rad(d),{y,depth:2.68});
      k.box(p,1.96,2.26,y+5.9,5.8,C.ash,rad(d),'pier');
      if(k.carve && floor<2) k.box(p,3.2,3.5,y+10.9,.78,C.course,rad(d));
      // Nothing shows between a pier and the shelves on either side of it.
      if(k.carve) k.box(polar(o,30.5,d),!floor && [5,6,12,13].includes(i)?2.5:3.5,1.3,y-(floor?.05:0),floor<2?11.7:10.2,C.base,rad(d),'wall');
      if(!i)continue;
      const q=pts[i-1], a=angle(q,p),mid=lerp(q,p,.5),w=len(q,p);
      const lost=floor===2 && (i===2||i===12);
      const passage=i===6||i===13;
      const bay=at(mid,a,0,-1.36);
      if(!(passage&&!floor) && !lost && !(i===10&&floor===2)) {
        stack(k,bay,a,w-1.17,y,9.74,3*floor+i);
        k.box(bay,w-.89,1.59,y+9.7,1.47,C.recess,a);
      }
      // A finished way out is a gateway: it fills its bay under the ledge.
      if(k.carve && passage && !floor) k.gate(q,p,w>15.5?11.5:10.5,11.5);
      else arch(k,q,p,y+5.94,4.91,{
        band:.79,depth:1.77,trim:true,cut:lost?[.38,.21]:undefined,spandrel:y+11.25
      });
      if(!lost) {
        k.bar(q,p,4.42,y+10.93,.8,C.course);
        k.bar(q,p,4.8,y+11.51,.27,C.light);
        if(floor<2 || !passage) {
          const rail=at(mid,a,0,2.05);
          if(own(k,'rail',rail,a,w,y+11.74)) continue;
          k.box(rail,w,.31,y+11.74,.23,C.iron,a);
          k.box(rail,w,.42,y+12.72,.21,C.light,a);
          for(let j=0;j<12;j++) k.box(at(rail,a,w*(j/12-.5)),.19,.27,y+11.9,.86,C.stone,a);
        }
      }
    }
  }
  for(const [i,floor] of [[3,1],[7,2],[10,1]]) {
    const d=bearings[i];
    const p=polar(o,26.35,d), y=tier*floor;
    k.box(p,3.7,4.61,y-.58,.73,C.iron,rad(d));
    k.rake(pts[i],polar(o,24.34,d),.64,y-3.6,y-.68,.61,C.course);
    crane(k,p,rad(d+76),y+.15,9.6);
  }
  cable(k,pts[1],pts[3],35,35,6.3);
  cable(k,pts[11],pts[13],35,35,7.8);
  // Curved ribs follow a missing dome. Only a crescent of the crown
  // survives. Two long breaks open views right out of the gallery.
  k.layer='vaults';
  for(const [i,p] of pts.entries()) {
    const d=bearings[i],start=3*tier, broken=[0,1,2,11,12,13].includes(i);
    k.box(p,2.45,2.81,start-.43,1.83,C.light,rad(d),'corbel');
    const pos=j=>polar(o,6.8+22.06*Math.cos(rad(9*j)),d);
    const lift=j=>start+18.8*Math.sin(rad(j*9));
    for(let j=0;j<(broken?3+i%4:10);j++) {
      k.rake(pos(j),pos(j+1),1.04,lift(j)-.32,lift(j+1)-.32,1.46,C.stone,'rib');
    }
    if(!broken && i>3) {
      const q=polar(o,6.8,bearings[i-1]);
      k.bar(q,pos(10),1.36,lift(10)-.4,1.61,C.light);
    }
  }
  k.layer='structure';
}

function rotunda(k) {
  const o=[-92,-64];
  galleries(k,o);
  // Keep both southern openings free all the way to the low perimeter
  // coping. A broken springer marks the gap between the two approaches.
  const toe=polar(o,29.2,152);
  pier(k,toe,6.1,2.3,rad(152));
  arch(k,toe,polar(o,28.86,143),6.1,3.1,{band:.78,cut:[.36,.34]});
  ruin(k,polar(o,29.6,193),polar(o,29.6,211),[.39,.58,1.84,3.69],1.36);
  rubble(k,polar(o,24.6,208),rad(32),1.26);
  // The dais is a walkable 10 cm rise. Its centre sits 23.35 m from
  // the axis, leaving the entire 38 m fighting circle unobstructed.
  const item=k.c.lay.items.get('rotunda-bronze-lantern'), p=[item.x,item.y];
  if(!own(k,'dais',p)) for(let i=0;i<4;i++) k.drum(p,4.5-i*.63,i*.025,.025,i%2?C.light:C.course,48);
  lantern(k,p,.1);
  for(const r of [17.83,16.9,13.4,7,5.2]) k.ring(o,r,r===16.9?.3:.15,.01,.012,r===16.9?C.brass:C.course,0,360,96);
  for(let j=0;j<24;j++) {
    const d=15*j;
    k.bar(polar(o,13.4,d),polar(o,16.9,d),.12,.023,.008,C.course);
    if(j%2===0) k.bar(polar(o,5.2,d),polar(o,7,d),.18,.023,.008,C.brass);
  }
}

function quiet(k) {
  // Beyond the archive the vaults thin to small dark, empty cells.
  const row=arcade(k,[-143,-168],[-121,-168],4,{spring:5.2,rise:4.2,width:1.46,trim:true,breaks:{3:[.43,.26]}});
  for(const i of [0,2]) {
    const p=lerp(row[i],row[i+1],.5);
    k.box(p,5.6,1.72,0,5.27,C.recess);
    k.stop(box2(p,5.6,1.72));
    k.box(p,5.6,1.86,0,.42,C.light);
    const front=at(p,0,0,.92);
    portal(k,front,0,1.96,3.04,{rise:1.45,width:.45,depth:.55});
    k.box(front,2,.25,.42,2.65,C.iron);
    k.box(front,.06,.31,.42,2.65,C.brass);
    k.box(front,4.02,.58,0,.22,C.course);
  }
  const left=arcade(k,[-144,-166],[-144,-151],2,{spring:5.9,width:1.51,trim:true});
  const right=arcade(k,[-120,-166],[-120,-153],2,{spring:5.9,width:1.51,trim:true,heights:[5.9,5.9,1.9]});
  crossing(k,left,right,5.9,[[1,[.28,.32]]]);
  rubble(k,[-138,-150],-.04);
  k.ring([-132,-158],4.82,.14,.014,.012,C.light);
}

export const archiveRooms={
  'uncounted-door':doorway,'unnamed-lamps':store,'reading-aisles':aisles,
  'hoisting-loft':loft, 'crane-yard':yard,'uncounted-rotunda':rotunda,'quiet-rooms':quiet,
};
