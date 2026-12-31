import { C, at, rad, polar, angle, lerp, len, box2 } from './blocks.js';
import { pier, arch, web, arcade, portal, radialBays, chapel, ruin, rubble, lowWall } from './vault.js';
import { partition } from './decks.js';
import { towerGate } from './nave.js';

// A finished level draws some things in its own way: it hands them over in k.own.
const own=(k,what,...args)=>k.own?.[what] ? (k.own[what](...args),true) : false;

function portalRoom(k) {
  towerGate(k,[0,132],0);
  for(const s of [-1,1]) {
    ruin(k,[s*13.4,136],[s*13.4,145],[8.9,6.6,4.7,2.5],2.4);
    rubble(k,[s*9.7,146],s*.72,.9);
  }
}

// Two banks of stepped masonry and the remains of an upper walk. The
// real climbs are the west and east stairs through the splayed corners.
function vestibule(k) {
  const p=[0,72];
  const north=arcade(k,[-22,48.5],[22,48.5],4,{spring:5.5,width:2.15,rise:5.83,trim:true});
  for(const x of north) k.box(x,1.58,1.85,5.46,6.43,C.stone,0,'pier');
  for(let i=0;i<4;i++){
    const mid=lerp(north[i],north[i+1],.5);
    k.box(mid,10,1.34,0,11.98,C.base,0,'wall');
    k.stop(box2(mid,10,1.34));
    if(own(k,'grille',mid)) continue;
    // The paired grilles end at the back wall and leave both stairs legible.
    k.box(at(mid,0,0,.74),6,.28,0,5.38,C.recess);
    for(let j=-2;j<=2;j++) k.box(at(mid,0,j*1.02,.93),.18,.2,0,5.38,C.iron);
  }
  k.box([0,48.5],46.6,4.5,11.8,.78,C.light,0,'gallery');
  arcade(k,[-22,48.5],[22,48.5],4,{spring:7.5,y:12.58,width:2.2,rise:6.8,trim:true,
    breaks:{2:[.43,.62]},heights:[7.5,7.5,7.5,7.5,3.4]});
  for(const s of [-1,1]) {
    const ends=arcade(k,[s*31,62.5],[s*31,85],2,{spring:11.2,width:2.46,rise:6.9,
      breaks:s===-1?{1:[.32,.14]}:{},trim:true});
    own(k,'sweep',s);
    for(let i=0;i<9;i++){
      const z=65+i*2.28, x=s*(29.32-(i/8)**2*4.3), h=5.41-.5*i;
      if(!k.own?.sweep) {
        k.box([x,z],4.85,2.31,0,h,C.course,0,'step');
        k.box([x,z],5,2.28,h,.12,C.light);
      }
      k.stop(box2([x,z],4.85,2.31));
    }
    rubble(k,[s*25.5,85.5],s*.25,1.45);
    arch(k,ends[0],north[s<0?0:4],11.2,8.3,{depth:1.55,band:.98,trim:true});
    ruin(k,[s*7.7,96],[s*16.3,96],s<0?[1.6,2.2,4.6]:[1.1,1.1,3.4]);
  }
  k.ring(p,11.6,.26,.011,.01,C.course,0,360,64);
  for(let i=0;i<8;i++) k.bar(polar(p,2,i*45),polar(p,11.43,i*45),.14,.011,.009,C.light);
  k.ring(p,2.14,.31,.014,.008,C.ash);
}

function west(k) {
  // Two concentric rows, broken at the grate and at the north stair.
  // Both rows share the same rays so the cross-ribs meet their shafts.
  const o=[-39,4], rays=[-113,-103,-95,-85,-76,-68];
  const outer=rays.map(d=>polar(o,74,d)), inner=rays.map(d=>polar(o,40,d));
  for(const [row,w] of [[outer,2.46],[inner,2.25]]){
    for(const [i,p] of row.entries()){
      pier(k,p,9.32,w,rad(rays[i]),{shade:C.light});
      if(i) arch(k,row[i-1],p,9.32,len(p,row[i-1])*.71,{
        trim:true,depth:1.63,band:.86,cut:row===inner && i===2?[.36,.22]:[1,1]
      });
    }
  }
  for(let j=0;j<outer.length;j++) {
    arch(k,outer[j],inner[j],9.32,16.4,{depth:1.35,band:1.17,trim:true,cut:j===2?[.46,.17]:[1,1]});
  }
  web(k,outer,inner,0,9.32,16.4,6.98,true);
  for(const j of [3,4]) web(k,outer,inner,j,9.32,16.4,6.87,j===4);
  for(const r of [47,63]) k.ring(o,r,.44,.014,.012,C.light,-113,-68,24);
  // A row of gutters facing the hollow. It stops short of the north flight.
  for(let j=1;j<=4;j++) {
    const p=inner[j];
    if(own(k,'gutter',p,rays[j])) continue;
    k.box(at(p,rad(rays[j]),0,-.86),.99,1.27,0,5.48,C.wax,rad(rays[j]),'pier');
  }
  rubble(k,[-80.4,14.8],-1.3,.96);
  partition(k,'furnace-secret-door');
}

function furnace(k) {
  const p=[-164,4];
  const ring=radialBays(k,p,11.16,8,4.54,4.7,{width:1.65,phase:22.5,shade:C.course,spandrel:10.16});
  chapel(k,p,ring,1,10.12,13.1);
  const f=[-170,4];
  k.stop(box2(f,3.6,3.6));
  if(own(k,'furnace',f)) return;
  k.box(f,3.6,3.6,0,.96,C.base);
  k.drum(f,1.8,.94,.97,C.course,16,1.63);
  k.drum(f,1.71,1.88,.24,C.iron,16);
  k.drum(f,1.39,2.12,.03,C.brass,16);
  for(let j=-2;j<=2;j++) k.bar([-170+j*.49,2.96],[-170+j*.49,5.04],.14,2.15,.06,C.recess);
  k.ring(f,3.4,.4,.013,.012,C.ash);
}

function pendant(k,p,y,drop,scale=1) {
  if(own(k,'pendant',p,y,drop,scale)) return;
  k.drum(p,.072*scale,y-drop,drop+.04,C.iron,6,.072*scale,0,'rod');
  k.drum(p,.45*scale,y-drop-1.05*scale,1.08*scale,C.brass,6,.49*scale,0,'lantern');
  k.drum(p,.56*scale,y-drop-.22*scale,.29*scale,C.iron,6,.18*scale,0,'lantern');
  k.fit?.hung.push({p:[p[0],k.y+y,p[1]],what:'lantern rod',of:k.part.id+'-rod'});
}

function east(k) {
  const p=[96,4];
  // Leave the southwest diagonal and the west bridge in one open bay.
  const angles=[-77,-43,-7,33,73,112,148,196];
  const pts=angles.map(deg=>polar(p,17.1,deg));
  for(const [i,q] of pts.entries()){
    const r=pts[(i+1)%pts.length];
    pier(k,q,9.3,2.1,rad(angles[i]));
    if(i===7) continue;
    const rise=.61*len(q,r);
    arch(k,q,r,9.3,rise,{band:.82,depth:1.4,trim:true,cut:i===4?[.47,.23]:[1,1]});
    if(i!==4) pendant(k,lerp(q,r,.5),9.3+rise+.14,6.3,1.25);
  }
  k.ring(p,9.2,.34,.015,.011,C.path,0,360,56);
  k.ring(p,8.1,.21,.014,.011,C.course,0,360,56);
}

function lip(k) {
  const north=arcade(k,[-76,-113.8],[-21,-113.8],5,{width:2.2,spring:8,rise:7,trim:true});
  const south=arcade(k,[-76,-86.2],[-43,-86.2],3,{width:2.2,spring:8,rise:7,trim:true,breaks:{1:[.27,.21]}});
  for(let j=0;j<4;j++) {
    arch(k,north[j],south[j],8,14.5,{band:1.07,depth:1.31,trim:true,cut:j===1?[.54,.27]:[1,1]});
  }
  web(k,north,south,2,8,14.5,7);
  pier(k,[-22.6,-86.6],8,2.25);
  arch(k,north[5],[-22.6,-86.6],8,14.5,{band:1.07,depth:1.31,cut:[.31,.23]});
  // The broken window is centred on the first view down the long span.
  arch(k,south[3],[-22.6,-86.6],8,13.7,{band:1.28,depth:1.54,trim:true});
  rubble(k,[-52.5,-89.5],-.72);
  ruin(k,[-74,-114.1],[-66,-114.1],[5.5,4.6,3.4]);
}

function drum(k) {
  const p=[0,-18];
  // Measured from north. The three wider arches receive the northwest
  // approach, the northeast apse bridge and the eastern shortcut.
  const degrees=[-121,-102,-83,-64,-49,-4,12,26,64,81,121];
  const points=degrees.map(a=>polar(p,22.16,a));
  const bays=[0,1,2,3,4,5,6,7,8,9];
  // Only the low rim crosses the southern sector of the camera.
  for(let i=0;i<points.length;i++) {
    const x=points[i], a=rad(degrees[i]), rib=Math.abs(degrees[i])===64;
    const w=rib?3.18:2.48;
    pier(k,x,8.1,w,a,{depth:rib?3.94:2.7,shade:rib?C.chalk:C.stone});
    k.box(x,w*.83,2.54,8,8.28,rib?C.wax:C.stone,a,'pier');
    k.box(x,w*1.05,3.04,15.74,.64,C.light,a,'pier');
    if(rib && !own(k,'rib',x,degrees[i])) for(const s of [-1,1]) {
      const q=at(x,a,s*.82,1.16);
      k.drum(q,.55,.38,15.65,C.wax,8,.29,a,'pier');
    }
    if(i!==0 && i!==10) {
      pier(k,x,6.76,2.27,a,{y:16.38});
    }
  }
  for(const i of bays){
    const left=points[i], right=points[i+1], span=len(left,right);
    const a=angle(left,right), mid=lerp(left,right,.5);
    // Keep three full-height passageways and an open camera bay. Deep,
    // blind arches on the other faces give the hollow drum its weight.
    if(![0,4,7,9].includes(i)) {
      const q=at(mid,a,0,-.52);
      k.box(q,span+.44,2.16,-1.3,17.48,C.base,a,'wall');
      k.stop(box2(q,span+.44,2.16,a));
      k.box(at(q,a,0,1.18),span-1.44,.36,0,7.59,C.recess,a,'wall');
      k.box(at(q,a,0,1.26),span-1.33,.52,7.58,.55,C.course,a);
    }
    arch(k,left,right,8.1,6.72,{depth:2.69,band:1.06,trim:true,spandrel:16.18});
    k.bar(left,right,3.31,16.04,.65,C.light,'gallery');
    k.bar(left,right,1.91,16.65,.84,C.course,'gallery');
    if(!i || i===9) continue;
    const lost=i===2||i===6;
    arch(k,left,right,23.14,7.52,{depth:1.98,band:1.04,trim:true,spandrel:32.2,
      cut:lost?[.31,.49]:[1,1],color:C.light});
    if(!lost) {
      k.bar(left,right,3.37,32.12,.71,C.course,'gallery');
      for(const q of [left,right]) {
        k.box(q,2.52,2.54,23,9.84,C.stone,a,'pier');
      }
      const h=i===4?13:i===7?10:7;
      k.box(mid,span+.18,2.1,32.8,h,C.ash,a,'wall');
      k.box(mid,span+.18,2.86,32.8+h,.54,C.light,a,'coping');
      for(const s of [-1,1]) {
        const q=at(mid,a,s*span*.38);
        k.box(q,1.62,3.42,32.76,h+1.53,C.stone,a,'pier');
      }
    }
    if(span>12) {
      k.box(mid,1.43,1.9,16.68,6.69,C.light,a,'pier');
      for(const q of [left,right]) arch(k,q,mid,23.14,4.96,{band:.56,depth:.93});
    }
  }
  // The last intact crossing carries the 6.6 m lantern halo. Other ribs
  // break off at the springers, leaving clear sky over the plate.
  const a=points[2],b=points[9],mid=lerp(a,b,.5);
  arch(k,a,b,23.14,18,{band:1.34,depth:1.82,trim:true});
  for(const i of [1,3,4,5,6,8]) arch(k,points[i],p,23.14,12,{band:1,depth:1.6,cut:[.46+(i%3)*.095,0]});
  if(own(k,'halo',mid,41.29,{points,degrees})) return;
  k.layer='vaults';
  const h=26;
  k.fit?.hung.push({p:[mid[0],k.y+41.29,mid[1]],what:'halo rod',of:'halo-rod'});
  k.drum(mid,.13,h,15.54,C.iron,8,.13,0,'rod');
  for(let i=0;i<32;i++) k.bar(polar(mid,3.05,i*11.25),polar(mid,3.05,(i+1)*11.25),.5,h,.61,C.brass,'halo');
  for(let i=0;i<8;i++){
    const q=polar(mid,3,i*45);
    if(i%2===0) k.bar(mid,q,.24,h+.12,.22,C.iron,'suspension');
    k.drum(q,.27,h-.78,.83,C.brass,6,.34,0,'lantern');
  }
  k.layer='marks';
  // A broad flat drip tray. Nothing protrudes above the fighting disc.
  k.drum(p,19.74,.001,.008,0xc8c4b9,96);
  for(const [r,w,t] of [[19.74,.43,C.brass],[18.54,.095,C.iron],[11.7,.12,C.ash],[3.7,.2,C.brass]])
    k.ring(p,r,w,.018,.008,t,0,360,96);
  for(let i=0;i<12;i++) k.bar(polar(p,3.72,i*30),polar(p,18.4,i*30),.067,.011,.005,C.course);
  k.layer='structure';
}

function apse(k){
  portal(k,[109.7,-154.7],rad(36),7.8,8.24,{width:2,cut:[1,1]});
  ruin(k,[92.4,-139.6],[92.4,-148.6],[2.3,4.2,8.6]);
  pier(k,[97,-151.4],9.6,2.35);
  const banner=[112,-138];
  if(!own(k,'banner',banner)) {
    k.box(banner,.42,4,0,3.2,C.chalk);
    for(let i=-1;i<=1;i++) k.drum([111.2,-138+1.15*i],.35,0,.88,C.brass,4,.063,rad(45));
  }
  lowWall(k,[104,-132],[108,-132],.68);
}

export const citadelRooms = {
  'tower-portal':portalRoom, 'ash-vestibule':vestibule, 'west-drip-ring':west,
  'spent-ash-furnace':furnace, 'east-lantern-ring':east, 'inner-vestibule':lip,
  'ignace-drum':drum, 'apse-door':apse,
};
