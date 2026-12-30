// The two circular side rooms. The lower one keeps waxed line under
// lock and key. The upper one is open to the light of Ignace's tower.
import { closeArea } from '../pack.js';
import { crown } from '../wax.js';
import { wall } from '../gothic.js';
import { H, sides, tar, oak, pine, flax, steel, iron, bronze, brass } from '../waxworks/forge.js';
import { bobbins } from '../waxworks/carpentry.js';
import { shelf } from '../waxworks/lights.js';
import { polar } from './court.js';
import { prayers, basket, standard } from './lights.js';
import { benchwork } from './tackle.js';
import { hank } from './cordage.js';

const { PI }=Math;

// The backs face open air between the piers. Close them with individual
// boards and tie the brace into the two end posts.
function press(c,p,X,M,a,n) {
  const yaw=-a*PI/180, o=polar(p,a,10.847), B=M.child(o,yaw);
  c.solid(o[0],o[2],2.596,.708,yaw);
  for(let j=-6;j<=6;j++) B.box([j*.386,1.758,-.559],[.382,3.5,.102],j%4===3?pine:oak);
  B.beam([-2.28,.157,-.635],[2.353,3.282,-.635],.187,.122,tar);
  for(const t of [-1,0,1]) {
    B.box([t*2.482,1.724,0],[.168,3.448,1.208],oak);
    for(const h of [.218,3.289]) {
      B.box([t*2.482,h,.631],[.18,.223,.06],iron);
      B.rod([t*2.482,h,.652],[t*2.482,h,.705],.059,steel,7);
    }
  }
  for(let i=0;i<=n;i++) {
    const y=.216+3.194*i/n;
    B.box([0,y-.072,0],[5.221,.145,1.343],i===0?tar:oak);
    B.box([0,y-.012,.665],[5.244,.098,.082],i===n?bronze:pine);
    if(i===n) continue;
    for(let j=-3;j<3;j++) {
      const r=c.R(.187,.302), h=c.R(.512,.924)*3.07/n;
      const F=B.child([(j+.5)*.766+Math.sign(j+.5)*.059,y,c.R(-.163,.19)]);
      if(c.R()<.187) continue;
      F.rod([0,0,0],[0,h,0],r*.442,oak,10);
      for(const t of [.004,h-.137]) F.rod([0,t,0],[0,t+.078,0],r,bronze,15);
      const colour=c.R()>.344?flax:tar;
      F.rod([0,.074,0],[0,h-.124,0],r*.735,colour,14);
      for(let t=.109;t<h-.137;t+=.086) F.ring([0,t,0],r*.729,.044,colour,[H,0,0],13,5);
    }
  }
  for(const s of sides) for(const u of [1.771,2.037])
    X.candle(...B.world([s*u,3.41,c.R(-.227,.39)]),c.R(.086,.137),c.R(.313,.883));
  const [b,,d]=B.world([0,0,.991]);
  c.lamp(b,3.841,d,1.471,0xffca86,5.396);
}

export function storeroom(c,p,S,X,M) {
  for(const [a,n] of [[72,3],[144,3],[216,2],[288,3]]) press(c,p,X,M,a,n);
  const e=c.edge([-62.07,34.427],[-53.93,34.427],[0,-1]);
  wall(S,e,{y:p.y,top:p.y+4.71,v:.713,d:2.125,w:1.131,h:.573,tone:.436});
  shelf(c,S,X,M.child([-58,p.y,33.861],PI),7.416,4.847,1.393,11);
  // Each light is well clear of the handles of the gilded reel.
  for(const t of sides) {
    standard(c,S,X,M,-58+t*2.408,28.513,1.012,PI-t*.368);
    prayers(c,X,-58+t*1.763,27.187,PI+t*.25,5,1.343);
    c.put('hallBarrel',-58+t*8.131,23.436,t*.752,t>0?1.093:.916);
  }
  c.lamp(-58,2.413,26.717,2.426,0xffcc8a,5.684);
  c.mark('drops',-59.461,27.936,2.168);
  benchwork(c,M,X,-50.862,19.687,-1.239,1);
  bobbins(c,p,M,-65.763,25.416,.168);
  hank(M.child([-63.741,p.y,24.752],.41),.716,1,flax);
  c.put('hallRack',-63.128,14.734,.439,.947);
  c.put('hallWickCandles',-55.561,16.142,-.471,.819);
  c.mark('ledger',-56.852,19.927,2.041,{yaw:.397});
  prayers(c,X,-59.873,17.712,.487,6,1.638);
  basket(c,S,M,-64.471,18.776,.698);
  c.spill(-58,27.78,1.367);
}

export function lookout(c,p,S,X,M) {
  const id='loft pendant', hang=c.area(id), y=p.y;
  c.calm.add(id);
  crown(c,hang.S,hang.X,[p.x,y+9.084,p.z],2.136,y+12.523,y+22.873,
    {main:.262,thin:.152,k:1.168,arms:5,turn:.25});
  c.halo(p.x,9.963,p.z,5.266);
  c.lamp(p.x,9.973,p.z,5.32,0xffce8a,15.671);
  closeArea(c,id);

  // An effigy in a pool of candlelight faces the distant tower. The
  // strongbox stands to the side of the line between the two bridges.
  const A=M.child(polar(p,122,10.897),-1.926);
  const [x,,z]=A.world([0,0,0]);
  for(const [h,b,d] of [[.143,.291,2.599],[.347,.145,2.341],[.624,.435,2.086],[.902,.166,2.366]])
    S.block(x,y+h,z,d,b,d,-1.926,.599,{b:.061});
  c.solid(x,z,1.262,1.262,-1.926);
  c.put('hallSoulSaint',x,z,-1.926,1.381,.985);
  for(const t of sides) {
    for(let i=-2;i<3;i++) X.candle(...A.world([t*.918,.985,i*.387]),c.R(.074,.141),c.R(.266,.684));
  }
  const [u,,v]=A.world([0,0,1.413]);
  c.lamp(u,1.738,v,2.197,0xffc074,5.341);
  prayers(c,X,u,v,-1.926,8);
  for(const [a,r] of [[-17,1.015],[42,1.117],[165,.964]]) {
    const [x,,z]=polar(p,a,12.332);
    standard(c,S,X,M,x,z,r,-a*PI/180);
    const [b,,d]=polar(p,a+6,12.357);
    prayers(c,X,b,d,-a*PI/180,6,1.64);
  }
  basket(c,S,M,73.45,-199.391,.733);
  c.put('hallBasin',63.447,-181.15,-.296,.942);
  prayers(c,X,62.025,-182.387,.18);
  c.mark('drops',64.177,-182.461,2.264);
  c.mark('dust',74.111,-190.072,2.571);
}
