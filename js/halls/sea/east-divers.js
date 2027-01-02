// Pearl Divers. The procession's pool is hidden behind a pair of
// listing oak hulls. Green glass marks the way through the wrecks.
import { at, angle, len, lerp, rad } from '../cathedral/blocks.js';
import { made, WORKS } from './made/made.js';
import { S, solid, pile, bollard, crate, plank, cable, lamp, rock, rail, shell, drum } from './kit.js';
import { frames, boards, rib, shoal } from './east-shore.js';
import { porthole, davit } from './east-bell.js';

// The little lights have the same cold glass as the diving bells.
function divingLight(k,p,a,h=4) {
  const q=at(p,a,.91);
  pile(k,p,h,.245);
  k.box(at(p,a,.34),1.59,.29,h-.39,.23,S.oak,a);
  plank(k,p,at(p,a,.62),.127,h-1.09,h-.31,.16,S.timber);
  k.drum(q,.069,h-.84,.67,S.tar,6);
  k.drum(q,.39,h-.89,.32,S.iron,8,.1);
  k.drum(q,.31,h-1.62,.74,k.finished?['ember',[.28,1.65,.99]]:0x94d3af,8);
  if(k.finished) k.c.w.halos?.push([...k.v(q,h-1.25),1.22,0x7fffc4]);
  k.drum(q,.38,h-1.74,.16,S.brass,8);
  for(let j=0;j<4;j++)k.drum(at(q,j*Math.PI/2,.311),.048,h-1.66,.83,S.iron,5);
}

// Diagonal meshes are cut to a sagging headline and a shorter foot
// rope. Cork floats sit on the same curve. No big plane plugs the net.
function dryingNet(k,p,q,h,v,n) {
  const t=i=>lerp(p,q,i/n),y=i=>h-.95*i*(n-i)*4/(n*n);
  if(k.finished) WORKS.fishingNet(k,p,q,h,v,n);
  else for(let i=0;i<n;i++) {
    const l=t(i),r=t(i+1);
    plank(k,l,r,.12,y(i),y(i+1),.13,S.tar);
    plank(k,l,r,.12,y(i)-v,y(i+1)-v,.12,S.tar);
    const rows=Math.round(v/1.27);
    for(let j=0;j<rows;j++) {
      const b=j*v/rows,c=(j+1)*v/rows;
      plank(k,l,r,.064,y(i)-b,y(i+1)-c,.075,S.iron);
      plank(k,l,r,.064,y(i)-c,y(i+1)-b,.075,S.iron);
    }
    if(i%2===1)k.drum(l,.172,y(i)-.09,.32,S.sand,7);
  }
  if(h-v<3)solid(k,lerp(p,q,.5),len(p,q),.35,angle(p,q));
}

// Two free-standing rows of nets. The gap above the landing is open sky.
function netQuay(k) {
  const x=[-213,-198,-184];
  for(const side of [-1,1]) {
    const z=62+side*10.8;
    for(const u of x) {
      k.box([u,z],1.19,1.2,0,.46,S.tar);
      k.box([u,z],.71,.71,.43,7.4,S.timber);
      k.box([u,z],.91,.91,6.67,.43,S.iron);
      solid(k,[u,z],1.21,1.22);
    }
    k.box([-198.5,z],31.2,.67,7.07,.55,S.tar);
    if(side===-1)dryingNet(k,[x[0],z],[x[1],z],6.99,4.31,13);
    dryingNet(k,[x[1],z],[x[2],z],6.98,side===1?4.5:3.41,12);
  }
  // The abandoned catch remains on the two tables under the nets.
  for(const [u,z] of [[-190,70.25],[-205,53.92]]) {
    k.box([u,z],6.44,2.3,.89,.24,S.timber);
    solid(k,[u,z],6.44,2.3);
    for(const d of [-1,1]) {
      k.box([u+2.81*d,z],.31,2,0,.91,S.tar);
      crate(k,[u+d*1.37,z],.2*d,.92,1.12);
    }
  }
  crate(k,[-181,75],.41,1.38);
  crate(k,[-182,77],.12);
  drum(k,[-181,49],1.64,2.21);
  rail(k,[-214,77],[-192,77]);
  lamp(k,[-209,74],3.33);
  divingLight(k,[-179,68],rad(-82));
  bollard(k,[-178,52],.18);
}

// The split transom is seen end-on on the descent. The window bays
// flare above a narrow keel. The missing corner exposes floor beams.
const sternWing=made('sternWing',(k,p,a,s)=>{
  const pos=(u,v=0)=>at(p,a,u*s,v);
  k.box(p,10.5,5.94,0,.77,S.tar,a);
  solid(k,pos(0,.22),10.55,6.44,a);
  for(let i=0;i<7;i++) {
    const w=8.62+.43*i,d=4+.33*i;
    k.box(p,w,d,.74+i*.72,.68,i%3===0?S.tar:S.timber,a);
    if(i%3===0)k.box(p,w+.24,d+.26,.73+i*.72,.17,S.oak,a);
  }
  for(const side of [-1,1]) {
    const dir=side*s;
    // The knees bend up from the keel, then split and reach past the
    // cabin. A thin return catches the light along the outside of each.
    rib(k,p,a,[[3.54*dir,2.51,0,1.28,1.04],[4.58*dir,3.4,2.7,1.14,.98],
      [5.78*dir,3.84,5.94,.96,.86],[5.95*dir,3.44,9.52,.71,.68],
      [5.61*dir,3.11,10.9+side*.63,.54,.53]],S.tar,S.timber);
    for(const j of [1,2,3,4])
      plank(k,pos(side*4.64,-2.6),pos(side*(4.3+.31*j),3.35),.43,.36+j*1.05,.68+j*1.05,.4,S.timber);
    plank(k,pos(side*.64,2.88),pos(side*4.81,3.61),.56,.11,4.95,.54,S.tar);
  }
  k.box(p,12.5,6.83,5.61,.49,S.tar,a);
  k.box(p,12.4,7.06,6.05,.31,S.brass,a);
  k.box(p,11.74,6.41,6.35,2.89,S.timber,a);
  for(let j=-2;j<=2;j++) {
    const u=j*2.15;
    const q=pos(u,3.25);
    k.box(q,1.78,.17,6.56,2.23,S.tar,a);
    if(s===1 && j===0) {
      porthole(k,pos(u,3.53),a,7.67,1.23);
      continue;
    }
    for(const i of [-1,1]) k.box(pos(u+i*.78,3.43),.12,.33,6.54,2.38,S.oak,a);
    k.box(pos(u,3.46),1.78,.27,7.97,.13,S.oak,a);
    k.box(pos(u,3.43),.14,.24,6.65,2.27,S.timber,a);
  }
  for(const y of [6.42,8.98])k.box(pos(0,3.42),11.97,.42,y,.23,S.oak,a);
  k.box(p,12.15,7.16,9.21,.47,S.tar,a);
  k.box(p,12.39,7.42,9.61,.21,S.oak,a);
  const n=s>0?6:4;
  const first=-5.55+1.75*(6-n);
  for(let j=0;j<=n;j++) k.box(pos(first+1.75*j,3.23),.25,.26,9.8,1.32,S.timber,a);
  k.bar(pos(first,3.23),pos(first+1.75*n,3.23),.32,11.04,.23,S.oak);
  for(const d of [-1,0,1])plank(k,pos(-4.6,d*2.42),pos(-8.6+d*.73,d*2.45),.54,4.43,6.15,.38,S.timber);
  for(let j=0;j<(s>0?3:5);j++)
    plank(k,pos(-4.4,3.28),pos(-7.43-.5*Math.cos(5*j),3.47),.43,8.86-j*.57,8.27-j*.81,.43,j%2?S.oak:S.tar);
  if(s<0) {
    // The upper rudder and line have torn away with the other half.
    rib(k,p,a,[[2.82,0,8.6,1.24,1.24],[4.09,.32,11.7,.88,.97],
      [4.46,.43,13.4,.58,.74]],S.timber);
    return pos(-4.46,.43);
  }
  rib(k,p,a,[[.4,0,8.6,1.44,1.28],[-2.89,-.3,15.6,1.06,.97],
    [-5.4,-.48,20.8,.76,.69]],S.timber);
  plank(k,pos(-10,-.54),pos(4.1,-.54),.55,13.32,17.62,.48,S.tar);
  cable(k,pos(-5.4,-.47),pos(5.45,3.42),20.66,9.79,1.21,.077);
  return pos(-7.15,-.54);
});

function stern(k) {
  const left=sternWing(k,[-89,41],rad(84),-1);
  const right=sternWing(k,[-87,62],rad(95),1);
  cable(k,[-92,43],[-90,60],9.46,9.65,2.6,.092);
  cable(k,left,right,13.25,14.37,1.14,.077);
  frames(k,[-122,36],rad(3),[6.1,9.4,10.1,6.6],6.2,2.4,[[0,3],[1,6]]);
  rock(k,[-131,43],-.13,6.7,3.1,1.55);
  boards(k,[-122,40],-.32,8.1,6);
  shell(k,[-136,69],rad(169),1.21);
  rail(k,[-125,72],[-103,74]);
  crate(k,[-107,70],.28,1.45);
  crate(k,[-104,70],.07,1.18);
  lamp(k,[-99,66],3.71);
  bollard(k,[-101,34]);
}

function port(k) {
  frames(k,[-23,-62],rad(2),[8.3,14.1,17.3,16.6,11.8,13.6,9.2],6.9,5.5,
    [[0,5],[1,12],[2,14],[3,7],[4,3],[5,6]]);
  // Look between the high sides and the ends of three snapped frames.
  frames(k,[-33,-31],Math.PI,[5.12,8.3],4.64,.42,[[0,4]]);
  frames(k,[-12,-28],Math.PI,[8.74,4.34],4.16,.31,[[0,3]]);
  const heel=[-32,-49];
  rib(k,heel,rad(8),[[0,0,0,2,2],[1.47,0,4,1.69,1.93],[4.7,0,12.6,1.35,1.5],
    [6.5,0,18.3,.92,1.16]],S.timber);
  k.drum(heel,1.86,0,.74,S.tar,10);
  solid(k,heel,3.73,3.73);
  plank(k,[-28,-56],[-27,-37],.57,14.2,10.3,.56,S.tar);
  cable(k,[-25.51,-48.11],[-35.29,-30.19],18,7.83,.86,.09);
  boards(k,[-12,-44],rad(-12),12.6,6);
  divingLight(k,[-20,-54],-.16,4.6);
  divingLight(k,[-5,-40],rad(139),3.9);
  crate(k,[-40,-47],.22,1.42);
  crate(k,[-41,-44],.09,1.21);
  // Keep the stores together in the lee of the ribs. The open diagonal
  // from the middle of the hold leads to the Shell bank crossing.
  drum(k,[-39.6,-50.1],1.17,1.63);
}

function starboard(k) {
  // The last strake on each side of the low crawl ends in a splinter.
  // The two sides of this hull are staggered across the secret opening.
  frames(k,[-31,123],Math.PI,[13.6,16.1,11.3],6.79,1.54,[[0,12],[1,8]]);
  frames(k,[-1,124],Math.PI,[9.4,11.2,15.6],6.83,1.46,[[0,5],[1,11]]);
  for(const s of [-1,1]) {
    pile(k,[-16+s*9,126],6.39,.47);
    for(let j=0;j<4;j++)plank(k,[-16+s*9,126],[-16+s*(3.92+.42*(j%3)),125],
      .44,2.73+j*.82,2.29+j*.68,.47,j%3===1?S.timber:S.tar);
    crate(k,[-16+s*7.4,119],s*.31,1.43);
  }
  k.box([-16,126],18.81,.69,5.86,.46,S.timber);
  cable(k,[-24.21,122.64],[-7.83,123.54],12.82,14.58,2.2,.14);
  dryingNet(k,[-37.79,123],[-31,125],7.86,4.39,7);
  frames(k,[-28,93],0,[6.4,9.3],4.91,.47,[[0,3]]);
  frames(k,[-3,93],0,[7.7,5.2],4.65,.31);
  boards(k,[-22,103],rad(16),9.4,5);
  drum(k,[-35,109],1.65,2.17);
  shell(k,[4,110],rad(92),1.35);
  divingLight(k,[-9,97],rad(148),3.69);
  lamp(k,[-36,116]);
}

function shrine(k) {
  // Both halves of the wreck have come to rest over this little cove.
  // Only a few pieces of deck survive overhead. The chest is in the lee.
  const z=k.c.lay.items.get('z-pearl-shrine');
  k.box([z.x,z.y],z.w,z.h,0,.12,S.stone);
  k.box([z.x,z.y],z.w-.19,z.h-.19,.12,.1,S.shoal);
  shell(k,[z.x,z.y]);
  for(const s of [-1,1]) {
    const x=-16+s*9;
    frames(k,[x,174],rad(s*90),[5.6,8.3,7.2],5.46,.28,[[0,4],[1,5]]);
    // The altar stays centred. Leave room for a person to pass on
    // either side of the shell, with armour and a weapon drawn.
    rock(k,[-16+s*7.55,166.45],s*.24,4.15,2.9,2.17);
    rock(k,[-16+s*5.8,181.83],s*.12,5.5,3.7,1.61);
    divingLight(k,[-16+s*6.27,172],s>0?Math.PI:0,3.95);
  }
  plank(k,[-26.3,174],[-5.8,174],.9,7.44,7.44,.43,S.tar);
  for(const x of [-26,-6])k.box([x,174],.78,5.25,7.37,.44,S.timber);
  for(const j of [-2,-1,0,1,2,3]) {
    const x=j>0?-5:-27, t=j>0?-1:1;
    plank(k,[x,174+j*.72],[x+t*(9.89-j*.74),174+j*.72],.67,7.79,7.79,.27,j%2?S.timber:S.oak);
  }
  k.ring([-16,168],4.17,.49,.012,.013,S.pink,71,291,21);
  k.ring([-16,168],4.76,.23,.012,.013,S.foam,74,290,21);
}

// Tide marks on the salt pan. The shallow water is ankle-deep and
// traversable. Keep the pale lip outside the marked fighting circle.
function pool(k,p,a,w,d) {
  // In Explore the existing shallows shader and splash lookup follow
  // the modelled water on the pan. Its local axes turn anticlockwise.
  k.c.sea?.pool?.(p[0],p[1],w*.565,d*.565,-a,k.y+.053);
  const loop=r=>Array.from({length:19},(_,i)=>{
    const t=i*Math.PI*2/19,R=r*(.91+.063*Math.sin(t*3)+.04*Math.cos(5*t));
    return at(p,a,R*w*.5*Math.cos(t),R*d*.5*Math.sin(t));
  });
  k.slab(loop(1),0,.016,0xb7bcaf,loop(.94));
  k.slab(loop(.91),.016,.009,0x96b3a8);
  k.slab(loop(.68),.025,.006,0x84a6a1);
  for(const [v,length] of [[-.09,.24],[.04,.13],[.12,.18]])
    k.box(at(p,a,v*w,v*d),w*length,.064,.031,.005,S.foam,a);
}

function shellBank(k) {
  shell(k,[44,27],rad(-73),1.97);
  shell(k,[51,14],rad(-14),1.1);
  shell(k,[64,45.35],rad(175),1.45);
  shell(k,[84,37],rad(116),2.13);
  for(const [x,z,w,h] of [[43,17,6.2,1.62],[48,34,4.2,.91],[54,43,5.1,1.68],[76,43,4,1.9],
    [84,29,4.3,.86],[68,11,6.4,1.67],[74,10,4,.91]])rock(k,[x,z],x*.39,w,3.1,h);
  pool(k,[51,22],.51,8.4,6.1);
  pool(k,[72,41],.54,9.2,4.2);
  pool(k,[79,20],-.66,12,5.4);
  boards(k,[82,17],rad(34),5.25,6);
  divingLight(k,[80,12],.11,4.44);
  rail(k,[55,9],[65,9]);
  bollard(k,[48,39],-.36);
}

function poolBed(k) {
  davit(k,'z-davit-w',1);
  davit(k,'z-davit-e',-1);
  const south=[171,-11], run=-.16;
  for(const [x,z,a,w,d] of [[143,-45,.27,17.1,7.9],[167,-48,.17,19.3,7.1],
    [181,-32,-.91,12.1,7.5],[...south,run,10.6,6.1],[148,-8,.23,15.1,6.3],[128,-25,-.39,13.2,9.3]])
    pool(k,[x,z],a,w,d);
  // A broken timber route enters the pools from the north and south.
  boards(k,[142,-49],-.31,12.42,7);
  boards(k,[132,-16.9],-.98,10.04,7);
  // The south staging follows the pool towards the east davit.
  // Put the posts beyond the last joist with a clear gap to the planks.
  const deck=at(south,run,1.12,3.32);
  boards(k,deck,run,14.82,7);
  shell(k,[154,-51],rad(14),1.8);
  shell(k,[177,-49],rad(41),1.18);
  shell(k,[189,-26],rad(73),1.85);
  shell(k,[139,-7],rad(-132),1.41);
  for(const [x,z,w] of [[149,-53,4.17],[162,-52,4.51],[167,-53,3.3],[133,-8,4],[144,-5,4.2],
    [189,-34,3.15],[188,-17,4.38]])rock(k,[x,z],rad(x),w,2.7,1.43);
  rail(k,[149,-3],[164,-3]);
  rail(k,at(deck,run,-5.6,2.86),at(deck,run,5.6,2.86));
  rail(k,[142,-54],[129,-54]);
  divingLight(k,[182,-43],rad(104),4.22);
  pile(k,[126,-31],2.41);
  pile(k,[128,-19],1.75);
  crate(k,[138,-51],.19);
  crate(k,[185,-15.4],0,1.18);
}

function tender(k) {
  // Open foredeck and a diver's low cabin under a furled gaff.
  const p=[216,-125],a=rad(-34);
  k.box(p,11,6.94,0,.52,S.tar,a);
  k.box(p,10.41,6.29,.51,3.29,S.timber,a);
  k.box(p,11.4,7.22,3.79,.41,S.oak,a);
  k.box(p,11.1,7.03,4.19,.24,S.tar,a);
  solid(k,p,11,6.94,a);
  for(let i=-1;i<=1;i++) porthole(k,at(p,a,3.12*i,3.16),a,2.48,1.17);
  const m=[229,-112],q=[227,-113];
  rib(k,m,rad(26),[[0,0,0,1.42,1.42],[-.91,0,7,1.19,1.16],[-2.44,0,17,.77,.81]],S.timber);
  k.drum(m,1.23,0,.49,S.iron,10);
  solid(k,m,2.46,2.46);
  plank(k,[215,-113],[236,-113],.5,10.24,13.5,.52,S.tar);
  for(let i=-2;i<=2;i++)plank(k,[216,-113+i*.22],[234,-113+i*.21],.29,9.85,12.72,.59,S.sand);
  for(const b of [[214,-108],[242,-105]]) {
    bollard(k,b,0,1.35);
    cable(k,q,b,16.73,1.67,.71,.081);
  }
  drum(k,[243,-114],1.49,2.12);
  crate(k,[221,-105],-.1,1.42);
  crate(k,[223,-104],.3);
  rail(k,[218,-101],[246,-101]);
  rail(k,[248,-104],[248,-130]);
  rail(k,[245,-131],[225,-131]);
  divingLight(k,[243,-125],-.82);
}

export const divers={
  'net-loft':netQuay,'divided-stern':stern,'port-wreck':port,'starboard-wreck':starboard,
  'pearl-shrine-cove':shrine,'shell-bank':shellBank,'pool-bed':poolBed,'divers-tender':tender,
};

// The northern crossing threads the open gunports of two wrecks. The
// lee of one is visible from Shell bank, the other from Port wreck.
function hulk(k,p,a,side) {
  const pos=(u,v=0)=>at(p,a,u,v);
  const hull=r=>[[-31,0],[-23,-5],[22,-5],[30,-2],[28,4],[15,5],[-24,5]].map(([x,z])=>pos(x*r,z*r-2));
  k.footing(pos(0,-2),42,6.4,4,a);
  k.slab(hull(.76),-3.4,3.49,S.tar,hull(1));
  k.record(pos(0,-2),55,7,-3.4,3.49,a,S.tar,'keel');
  frames(k,p,a,side>0?[8,12,15,16.6,13.2,10.1,9.1,13.7,8.5]:[14,13,10,8.1,15.2,14.4,11,7.5,6],
    6.61,2.43,[[0,6],[1,8],[2,5],[3,7],[4,9],[5,7],[6,4],[7,3]]);
  for(const [x,v,w,h] of [[-18,-2.41,16,8.3],[0,-2.76,19,6.31],[18,-2.45,15,7.82]]) {
    k.box(pos(x,v),w,3.3,0,h,S.timber,a);
    k.box(pos(x,v),w+.5,4.12,h,.49,S.tar,a);
    k.box(pos(x,v),w+.61,4.21,h+.46,.23,S.oak,a);
    for(const j of [-1,0,1]) {
      const q=pos(x+j*4.67,v+1.69);
      k.box(q,2.47,.23,h-2.25,1.42,S.tar,a);
      k.box(q,2.96,.53,h-2.44,.27,S.oak,a);
    }
  }
  // A return at either end exposes the transverse sweep of the hull.
  for(const d of [-1,1]) {
    const h=d*side===1?10.61:7.23;
    rib(k,p,a,[[27.71*d,-2.83,0,1.4,1.91],[29.51*d,-2.83,4.39,1.22,1.42],
      [30.17*d,-2.82,h,.91,1.11]],S.tar);
    for(let i=0;i<7;i++) {
      const y=.37+i*.89;
      const q=pos((28.02+.32*i)*d,-2.67);
      plank(k,pos((22.3+.61*(i%3))*d,1),q,.58,y+.45,y,.7,i%3?S.timber:S.oak);
      plank(k,pos(23.6*d,-4),q,.45,y+.84,y,.57,S.timber);
    }
  }
  const mast=pos(3,-4.8),top=pos(7,4.8);
  rib(k,mast,a,[[0,0,0,1.74,1.72],[1,2.4,7.1,1.39,1.37],[4,9.6,28.4,.73,.76]],S.timber);
  plank(k,pos(-10,3),pos(21,3),.62,20.4,23.92,.71,S.tar);
  for(const j of [-1,1]) {
    const q=pos(4+j*19,-2.4);
    cable(k,top,q,28.25,8.01,1.12,.096);
    cable(k,pos(5+j*14,3),q,22.41+1.55*j,7.61,1.48,.083);
  }
  k.box(pos(5,2.91),4.39,4.14,21.75,.76,S.timber,a);
  if(k.finished) WORKS.channelHoist(k,p,a,side);
}

export function wreckChannel(k) {
  hulk(k,[54,-66],rad(4),1);
  hulk(k,[72,-22],rad(181),-1);
  // Broken off the east hull, a lower stand of ribs cups the far bell.
  shoal(k,[160,-69],rad(-6),44,14.1);
  frames(k,[160,-70],rad(-6),[6.7,11.4,12,10.1,6.3,4.8],6.19,3.91,[[0,3],[1,5],[4,2]]);
}
