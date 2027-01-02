// From the salt below the broken port bow up to Vesper’s open deck.
// The current plans spread the two decks 125 m apart. The intervening
// waist has lost its outer boards, with the exposed ribs left below.
import { at, angle, len, lerp, box2 } from '../cathedral/blocks.js';
import { made, WORKS } from './made/made.js';
import { S, solid, bollard, crate, lamp, pile, drum, crane, plank, cable, chain, rail, wreck } from './kit.js';
import { eye, flukes } from './west-goods.js';
import { gallery, mast, portsAlong } from './vessels.js';
import { grating, gun, shot, signal, stores, cask, hold } from './fleet-cargo.js';

const sides=[-1,1];
function offing(k) {
  for(const i of [-1,0,1]){
    bollard(k,[-167+i*5,128+i*2]);
    pile(k,[-198+i*3,135-i*3],2.13+.44*i,.39);
  }
  chain(k,[-186,126],[-184,155],-.81,-.79,.11);
  wreck(k,[-167,153],1.76,.87);
  lamp(k,[-177,127],3.1);
  cask(k,[-196,149]);crate(k,[-194,149.6],.22);
}
function wharf(k) {
  // Two long pieces of the same yard. Its break leaves the supply
  // hatch and the entire 28 m reserved fighting floor unobstructed.
  for(const [l,q] of [[[-99,161],[-68,165]],[[-56,165],[-29,158]]]) {
    const a=angle(l,q),L=len(l,q);
    plank(k,l,q,1.75,1.54,.023,1.73,S.timber);
    for(const t of [.11,.45,.77,.97]) {
      const v=at(l,a,L*t);
      k.box(v,.63,2.12,0,3.4-t*1.54,S.iron,a);
    }
    solid(k,lerp(l,q,.5),L+.45,2.13,a);
  }
  crane(k,[-94,130],-1.9,1.27);
  stores(k,[-95,151],1.68);stores(k,[-34,143],1.49);
  for(const x of [-84,-56,-46,-35]) {
    bollard(k,[x,127]);grating(k,[x,132],4,5);
  }
  for(const x of [-82,-49])lamp(k,[x,160],4.72);
  signal(k,[-27,150],-1.24,7.11);
}
function lighter(k) {
  for(const x of [37,49,61,73]){
    bollard(k,[x,91]);
    if(x>40)grating(k,[x,87],6,4);
  }
  crane(k,[57,55],-1.34,1.18);
  // Two skids parallel to the eastern rail. The port-side landing
  // opens onto the whole width of the incoming ramp.
  for (const z of [74.4,85.8])stores(k,[79.46,z],-Math.PI/2);
  for(const x of [42,65,81])lamp(k,[x,60],4);
  for(const z of [65,72,79])crate(k,[83,z],.12,1.32);
  rail(k,[85,64],[85,80]);
}
function port(k) {
  for(let j=0;j<4;j++) {
    const z=20+j*8.4,l=[-95,z],q=[-103,z];
    k.box(l,1.3,1.3,-6.66,11.59,S.timber);
    solid(k,[-96.23,z],3.86,1.41);
    plank(k,l,q,.77,3.87,6.36,.74,S.timber);
    plank(k,l,q,.77,.22,6.25,.65,S.oak);
    k.box(l,1.55,1.52,4.3,.39,S.iron);
    if(j) {
      k.bar(l,[-95,z-8.4],.49,4.42,.49,S.timber);
      k.bar(l,[-95,z-8.4],.41,.4,.41,S.oak);
      solid(k,[-95,z-4.2],.45,8.4);
    }
  }
  for(const x of [-87,-55]) {
    lamp(k,[x,21],4.14);bollard(k,[x,47]);
  }
  drum(k,[-82,26]);grating(k,[-74,36],6,8);
  stores(k,[-83,44],.05);
  crane(k,[-52,26],-1.65);
}

function forecastle(k) {
  const m=[-37,-70];
  mast(k,m,Math.PI/2,0,30,.83);
  for(const s of sides){
    const p=[m[0]+s*13.446,m[1]];
    pile(k,p,2.36,.419);
    cable(k,m,p,27.5,2.08,1.91,.12);
  }
  for(const x of [-51,-48,-35])bollard(k,[x,-40]);
  for(const z of [-49,-58]){
    const p=[-47,z];
    for(let i=1;i<=4;i++)k.ring(p,1.72+.24*i,.196,.005,.086,S.timber);
  }
  gun(k,[-15,-69],-1.69,1.21);shot(k,[-9,-68]);
  signal(k,[1,-69],-.21,6.9);
  for(const x of [-43,-3])grating(k,[x,-48],4,6);
  const l=[-55,-55],q=[-49,-67];
  k.box(l,1.46,1.46,0,.65,S.tar);solid(k,l,1.46,1.46);
  plank(k,l,q,1.41,.31,2.18,1.33,S.timber);
  solid(k,lerp(l,q,.5),len(l,q)+.44,1.46,angle(l,q));
  lamp(k,[-5,-38],3.78);
}

function quarterdeck(k) {
  gallery(k,[92,-127]);
  // A low gunwale either side of the open starboard accommodation
  // ladder. The fighting floor is entirely bare inside the 20 m radius.
  for(const [x,u] of [[77,82.42],[93.41,107]]) {
    const p=[(x+u)*.5,-65];
    k.box(p,u-x,1.4,0,.46,S.timber);
    k.box(p,u-x,1.4,.45,.15,S.oak);
    solid(k,p,u-x,1.4);
  }
  for(const s of sides){
    const x=92+s*30.91, zs=s<0?[-95,-103,-111]:[-88,-96,-104], scale=1.08;
    for(const z of zs){
      gun(k,[x,z],s<0?Math.PI:0,scale);
      grating(k,[x-s*5.2,z],4,5);
    }
    if(k.finished) WORKS.battery(k,s,x,zs,scale);
    const p=[92+s*19.71,-119.4];
    lamp(k,p,4.63,1.24);
    // Set the shot trays inboard of the lamps. The dispatch ramp
    // approaches on the diagonal just outside the starboard tray.
    shot(k,[p[0]-s*2.45,-116.51]);
    // Two flush gratings on the forward apron, clear of both the
    // accommodation ladder and the whole circle of the duel.
    grating(k,[92+s*10.4,-72.8],5.5,4.1);
    const u=[92+s*16,-77];
    bollard(k,u);bollard(k,[u[0]+s*4,-79]);
    k.bar([92+s*20.89,-112],[92+s*20.89,-84],.14,.003,.018,S.brass);
  }
}
function dispatch(k) {
  const m=[190,-168];
  k.drum(m,.72,0,13.27,S.timber,10,.37);
  k.box(m,14.67,.46,9.94,.54,S.oak,.18);
  solid(k,m,1.53,1.53);
  for(const s of sides){
    const q=[m[0]+s*11,-170];
    cable(k,m,q,12.68,1.38,.69,.081);
    bollard(k,q);
    k.bar([181,-164+s*5],[208,-165+s*5],.19,.008,.018,S.brass);
  }
  signal(k,[212,-154],1.24);
  grating(k,[190,-155],8,4);
  // Leave a full landing at the foot of the diagonal stair.
  drum(k,[191,-147]);
  rail(k,[202,-146],[212,-151]);
  lamp(k,[198,-146],3.78);
}
export const citadel={
  'the-offing':offing,'victualling-wharf':wharf,
  'bosuns-hold':k=>hold(k,[-62,208],Math.PI/2),
  lighter,'port-gangway':port,forecastle,quarterdeck,'dispatch-boat':dispatch
};

// An anchor still secured to the cathead. Its two flukes share
// their profile with the grounded stocks on the western shore.
function bower(k,p,a) {
  const pt=(u,v=0)=>at(p,a,u,v);
  const head=pt(-1.37);
  flukes(k,p,a,4.93,5.92,2.72);
  plank(k,p,head,.98,3.13,14.68,.99,S.iron);
  plank(k,pt(-4.6),pt(2.4),.94,12.58,13.42,.89,S.tar);
  for(const x of [-4.23,1.97])k.box(pt(x),.47,1.09,x<0?12.53:13.28,1.16,S.rust,a);
  eye(k,head,a,16.44,1.35,.4,.75,S.iron);
  eye(k,head,a,16.44,1.08,.13,.78,S.rust);
  plank(k,pt(-1.37,-6.2),pt(-1.37,1.19),1.16,21.19,21.74,1.21,S.oak);
  chain(k,pt(-1.37,.25),head,22.19,17.33,0,.62);
  for(const x of [-1.5,.16])cable(k,pt(x,-4),pt(x),14.18,12.85,.27,.22);
  k.box(pt(-1.24,-1.84),1.34,3.67,12.78,1.08,S.timber,a);
}

// The damaged port bow rises directly above the landing. Loft the
// sloping side down towards the boarding stage in successive strakes,
// so the keel sits well inboard of the guns and the rail rolls back in.
// The skin of one straight length of the hull
const bay=made('hull-bay',(k,l,q,h,H)=>{
  const a=angle(l,q),d=len(l,q);
  const band=(v,b,B)=>[[-.026,-14,b],[1.026,-14,B],[1.026,v,B],[-.026,v,b]].map(([t,z,y])=>{
      const [x,w]=at(l,a,d*t,z);return [x,y,w];
    });
  let prev=band(-9,-5,-5);
  for(const [v,y,Y,c] of [[-3.1,-.24,-.24,S.tar],[.53,3.09,3.09,S.iron],[.72,Math.max(3.25,h-3.16),Math.max(3.25,H-3.16),S.timber],[.04,h,H,S.tar]]) {
    const next=band(v,y,Y);
    k.shell(prev,next.slice(),c);prev=next;
  }
});
const rider=made('rider',plank);

function broadside(k) {
  const P=[[-207,99],[-198,115],[-153,106],[-119,79],[-102,48],[-101,17],[-73,-18],[-56,-27]];
  const heights=[26.1,24,19,16,18,16.2,10.2,6.1];
  for(let i=1;i<P.length;i++){
    const l=P[i-1],q=P[i],a=angle(l,q),d=len(l,q),n=Math.max(2,Math.floor(d/5.41));
    const h=heights[i-1],H=heights[i],pos=(t,v)=>at(l,a,d*t,v);
    // Register the immersed keel and the individual bays of this
    // loft with the same solid-support checks as the boxed structures.
    k.fit?.decks.push({P:box2(pos(.5,-11.5),d*1.06,5,a),y:-5});
    k.record(pos(.5,-11.5),d*1.052,5,-5,8.15,a,S.tar,'keel');
    for(let j=0;j<n;j++){
      const top=h+(H-h)*(j+.5)/n;
      k.record(pos((j+.5)/n,-6.64),d*1.053/n,14.72,3.09,top-3.09,a,S.timber,'hull');
    }
    if(k.finished) { if(i===2)bower(k,pos(.29,3.55),a); k.c.sea?.shadow(...pos(.5,-1),d,.31*d,-a); continue; }
    bay(k,l,q,h,H,i===1);
    if(i===2)bower(k,pos(.29,3.55),a);
    // Iron wales, a short run of lighter planking, then the gunwale.
    const strake=(v,y,Y,w,c)=>k.rake(pos(-.017,v),pos(1.017,v),.72,y,Y,w,c);
    strake(.62,2.73,2.73,.46,S.tar);
    if(i<7)strake(.69,5.64,5.64,.64,S.tar);
    if(i<=5) {
      strake(.72,6.18,6.18,.2,S.oak);
      strake(.68,h-4.59,H-4.59,.81,S.tar);
      strake(.77,h-3.85,H-3.85,.18,S.brass);
    }
    strake(.14,h-.47,H-.47,.63,S.oak);
    if(i>1&&i<=5) portsAlong(k,pos(0,.77),pos(1,.77),4.24,4.24,1,n);
    if(i>1&&i<=6) portsAlong(k,pos(0,.68),pos(1,.68),h-2.25,H-2.25,1,n);
    for(let j=0;j<n;j++){
      const t=j/n,b=h+(H-h)*t;
      const beam=(x,z,y,Y,w,c)=>rider(k,pos(t,x),pos(t,z),w,y,Y,w,c,j);
      beam(-3.17,1,-.7,3.21,.89,S.tar);
      beam(.96,1.14,3.18,b-3.35,.62,j%3?S.tar:S.oak);
      beam(1.14,.46,b-3.53,b-.23,.62,S.tar);
      if((i+j)%5!==1) {
        const top=b+1.01+((i+j)%3)*.39;
        beam(.45,-.18,b-.55,top,.49,S.timber);
        if(j<n-1)plank(k,pos(t,.18),pos((j+1)/n,.18),.33,b+.85,b+.85+(H-h)/n,.36,S.oak);
      }
    }
    // Broken shutters in the unoccupied band between the two rows
    // of guns. Several remain battened shut along the waterline.
    if(i>1&&i<=5)for(let j=0;j<n;j++) {
      const t=(j+.5)/n,b=(h+(H-h)*t)*.54,p=pos(t,.78);
      k.box(p,2.59,.52,b-1.02,2.04,S.tar,a);
      if((i+j)%4){
        k.box(pos(t,1.05),2.31,.27,b-.93,1.84,S.timber,a);
        for(const s of sides) k.box(at(p,a,.8*s,.41),.23,.18,b-.92,1.77,S.iron,a);
      }
      k.box(pos(t,1.23),2.78,1.11,b+.94,.21,S.oak,a);
    }
    k.c.sea?.shadow(...pos(.5,-1),d,.31*d,-a);
  }
  if(k.finished) {
    // lofted as one hull, with a bluff bow in place of the square one
    WORKS.flagship(k,[[-176,91],[-198,93.5],[-211,97],[-216.5,104],[-209,112.5],[-194,114.5],...P.slice(2)],[21.5,23,24.6,25.4,25,23.6,...heights.slice(2)],49.5);
    // the stages she was being stripped from
    WORKS.stage(k,[-106.9,65.6],angle([-119,79],[-102,48]),8.4,3.6,[4.6,9.2,13.6],-2);
    WORKS.stage(k,[-133,96.2],angle([-153,106],[-119,79]),9,3.6,[5,10,15],-2);
  }
  // Bowsprit, chains and a fallen spar. The mizzen stays are severed
  // where the scaffold meets the ship.
  plank(k,[-200,107],[-231,99],1.58,23.2,34,1.63,S.oak);
  if(!k.finished) plank(k,[-203,101],[-218,98],1.64,-1.22,28.95,1.89,S.tar);
  if(!k.finished) for(const [i,h] of [5.21,9.1,15.44,19.7].entries()) {
    const tip=[-205.74-i*3.48,101-i*.66];
    plank(k,[-199,114],tip,.92,h,h+3.42,1.07,S.oak);
    plank(k,tip,[-196,112],.99,h+3.44,h+2.18,.98,S.tar);
  }
  chain(k,[-190,116],[-159,118],18,-.11,4.2);
  cable(k,[-230,99],[-153,106],34,19.33,3.07,.18);
  const base=[-165,99],head=[-152,97];
  plank(k,base,head,1.93,18.01,33.73,1.93,S.timber);
  plank(k,[-157,81],[-143,114],.91,27.22,29.81,.91,S.oak);
  for(const [p,y] of [[[-157,81],27.92],[[-143,114],30.16],[[-198,114],21.74],[[-121,79],15.7]])
    cable(k,head,p,34.57,y,1.28,.134);
  plank(k,[-125,83],[-92,10],1.46,18.19,-1.37,1.49,S.timber);
  cable(k,[-133,88],[-107,57],16.72,-1.73,4.36,.17);
}

function waist(k) {
  const b=k.c.lay.road('p-fore-quarter'),a=angle(b.A,b.C);
  const pos=(u,v=0)=>at(b.A,a,u,v);
  const hull=(w,L)=>box2(pos(b.L/2),L,w,a);
  k.slab(hull(9,b.L+23),-5,5,S.tar,hull(29,b.L+25));
  k.slab(hull(29,b.L+25),0,5.7,S.timber,hull(36,b.L+19));
  k.footing(pos(b.L/2),b.L+12,8,5,a);
  for(const v of sides) {
    const l=pos(-3,18*v),q=pos(b.L+1,18*v);
    k.bar(l,q,1.18,4.84,1.07,S.tar);
    portsAlong(k,l,q,3.72,3.72,v,10);
    for(let i=0;i<=9;i++){
      const x=b.L*i/9;
      plank(k,pos(x,3*v),pos(x,18.52*v),.83,0,5.72,.81,S.tar);
      plank(k,pos(x,5*v),pos(x,19*v),.79,6.82,5.42,.86,S.oak);
    }
  }
  const m=pos(24,-14.3);
  k.drum(m,1.41,4.41,8.97,S.timber,9,1.25);
  k.drum(m,1.54,10.32,.47,S.iron,9);
  plank(k,m,pos(12,-14.6),1.22,11.29,6.46,1.38,S.oak);
  cable(k,m,pos(44,-18),12.9,5.38,1.21,.084);
  k.c.sea?.shadow(...pos(b.L/2),54,28,-a);
}
export function hull(k) {
  broadside(k);
  waist(k);
  for(const [p,a,s] of [[[122,41],1.18,1.87],[[137,17],-2.11,1.26],[[-38,99],.64,1.81],
    [[2,146],-.54,1.39],[[146,-80],2.91,2.13],[[53,-152],1.78,1.69]]) {
    k.footing(p,2.4,6.9*s,3.1,a);
    wreck(k,p,a,s);
  }
}
