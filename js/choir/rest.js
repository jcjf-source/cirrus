// 12. Past the last rack only the music box is left. A long run of
// missing steel teeth opens straight onto the night behind the instrument.
import { T, tor, box, cyl } from '../gfx.js';
import { Kit, propMat } from '../props.js';
import { BOTH, SLATE, INK, BRASS, GOLD, LEAD, WOOD, PEARL, stone, rod, rib, arch } from './stone.js';
import { plinth, TIN, COPPER, strip } from './carving.js';
import { gear } from './mechanism.js';

const { PI, sin, cos }=Math;
const axle=3.2, scale=1.6;
const pin=(.475+.036+.045)*scale;
const clearance=.18, gap=3.8;

// A gradual loss of the light as you step out of the organ. The sky
// responds to position, so the effect runs backwards when you return.
export function closeSky(w) {
  const {dome,lay}=w;
  const high=lay.byRole.keys.z-4, low=lay.byRole.rest.z+10;
  const targets={hor:0x090a16,mid:0x050713,zen:0x01020b,sun:0x0b0913,
    lit:0x1d1e36,shade:0x0e0e26,deep:0x030311};
  // All layers, including clouds below the player, meet at one horizon.
  const colours=[], size=dome.material.uniforms.size, radius=size.value;
  w.g.traverse(m=>{
    const u=m.material?.uniforms;
    if (!u?.hor || !u.sun || !u.G) return;
    for (const [key,value] of Object.entries(targets)) if (u[key]) {
      const sky=u[key].value;
      colours.push({sky,start:sky.clone(),end:new T.Color(value)});
    }
  });
  let last=-1;
  return ()=>{
    const t=Math.min(1,Math.max(0,(high-w.push.value.z)/(high-low)));
    if (t===last) return;
    last=t;
    const dark=t*t*(3-2*t);
    size.value=radius*(1-.999*dark);
    for (const {sky,start,end} of colours) sky.lerpColors(start,end,dark);
  };
}

// Use the drum's own pivot so the winder's wings can never get out of
// step with the pins, even on a still frame or at reduced motion.
function windingKey(drum) {
  const K=new Kit();
  rod(K,[-1.4,0,0],[-4.83,0,0],.101,BRASS,.129,10);
  for (const x of [-2.24,-3.76,-4.1,-4.69])
    K.add(cyl(.244,.23,.15,12),GOLD,{p:[x,0,0],r:[0,0,PI/2]});
  for (const s of BOTH) {
    const p=[-4.97,.49*s,0];
    rod(K,[-4.67,0,0],[-4.97,s*.31,0],.169,BRASS,.11,8);
    K.add(tor(.43,.087,20),GOLD,{p,s:[.83,1,1]});
    K.add(tor(.347,.022,20),COPPER,{p,s:[.83,1,1]});
  }
  const m=new T.Mesh(K.build(),propMat());
  drum.add(m);
}

// Two bowed plates, each with an open web. The edges twist away from
// the observer around the spindle and curl back into the shoulders.
function cheek(K,s) {
  const path=[[5.47,.51,0],[5.72,1,.23],[5.77,1.69,.24],[5.62,2.36,.12],
    [5.29,2.96,0],[5.26,3.49,0],[5.61,4.21,-.21],[5.88,4.94,-.52],
    [6.03,5.79,-.67],[5.93,6.52,-.48],[5.57,7.43,-.16],[5.08,8.39,.23]];
  const rim=(u,d)=>path.map(([x,y,z],i)=>[(x+u*(i>8 ? .73 : 1))*s,y,z+d]);
  for (const a of BOTH) {
    rib(K,rim(a*.51,0),.233,INK,.531,8);
    for (const b of BOTH) rib(K,rim(a*.55,b*.48),.073,GOLD,.083,6);
  }
  for (let i=0;i<path.length-1;i++) {
    const a=rim(-.48,0)[i], b=rim(.48,0)[i+1], t=rim(.48,0)[i];
    rod(K,a,b,.079,BRASS,.09,6);
    rod(K,a,t,.065,COPPER,.093,6);
  }
  for (const t of BOTH) {
    const face=d=>rim(d,.32*t).slice(7);
    strip(K,face(-.48),face(-.19),COPPER);
    strip(K,face(.19),face(.48),COPPER);
  }
  // A flat inset rosette on each bearing is readable from below.
  K.add(cyl(.67,.82,1.39,16),BRASS,{p:[s*5.21,axle,0],r:[0,0,PI/2]});
  for (const u of [4.48,5.94]) K.add(tor(.673,.093,20),GOLD,{p:[s*u,axle,0],r:[0,PI/2,0]});
  for (const d of BOTH) {
    gear(K,5.24*s,axle,.79*d,.86,20,GOLD);
    gear(K,5.68*s,1.77,.92*d,.72,16,BRASS);
    rod(K,[5.24*s,axle,0],[5.24*s,axle,1.06*d],.193,LEAD,.16,10);
    rod(K,[5.68*s,1.77,0],[5.68*s,1.77,1.08*d],.185,GOLD,.141,10);
  }
  stone(K,s*5.09,8.46,.25,1.23,.23,1.19,SLATE);
  stone(K,s*5.09,8.34,.25,1.33,.073,1.28,GOLD);
}

function comb(K) {
  // The two halves end at x = +/- 1.9 m. A few teeth snapped inside
  // their clamps. At midspan only a shallow lip survives above the pins.
  const lip=axle+pin+clearance;
  stone(K,0,lip+.096,0,11.13,.192,.72,LEAD);
  for (const s of BOTH) {
    for (let i=0;i<12;i++) {
      const u=s*(gap*.5+.104+i*.245), h=[3.36,3.56,3.47,3.27,2.98,2.76,2.48,2.32,2.13,1.96,1.74,1.6][i];
      const split=s>0 && i===3 || s<0 && i===9;
      const length=split ? h*.61 : h;
      const end=lip+length;
      K.add(box(.203,length,.23),TIN,{p:[u,lip+length/2,0],tex:['worn']});
      K.add(box(.205,.068,.237),PEARL,{p:[u,end,0]});
      if (split) K.add(box(.154,.18,.18),TIN,{p:[u,end+.021,0],r:[0,.22,-.47]});
      for (const t of BOTH) {
        stone(K,u,lip+.75,t*.116,.047,.72,.033,BRASS);
        rod(K,[u,lip+.43,t*.22],[u,lip+.43,t*.35],.064,GOLD,.047,7);
      }
    }
    for (const t of BOTH) {
      stone(K,3.58*s,lip+.42,.23*t,3.78,.32,.19,BRASS);
      stone(K,3.58*s,lip+.57,.23*t,3.8,.047,.23,GOLD);
    }
    rod(K,[s*5.07,8.29,0],[s*2.38,6.81,-.32],.083,COPPER,.046);
  }
}

function musicBox(c,{x,y,z}) {
  const body=c.put('Drum',x+.12*scale,y+axle-1.12*scale,z+.16*scale,0,scale);
  windingKey(body.getObjectByName('drum'));
  c.mount(x,y,z,0,1,K=>{
    for (const [u,h,w,H,d,tint] of [[.11,0,6.52,.32,3.69,SLATE],[.11,.32,6.24,.88,3.14,INK],
      [.12,1.2,6.38,.14,3.29,WOOD],[.13,1.34,6.39,.068,3.36,GOLD]])
      plinth(K,u,h,0,w,H,d,.29,tint);
    for (let i=-2;i<=2;i++) arch(K,1.14*i,.46,1.59,.48,.65,.071,BRASS,.063,6);
    for (const s of BOTH) {
      rod(K,[s*2.24,axle,0],[s*5.24,axle,0],.211,LEAD,.153,12);
      plinth(K,5.53*s,0,0,2.62,.32,3.38,.31,SLATE);
      plinth(K,5.53*s,.32,0,2.41,.34,3.04,.27,BRASS);
      cheek(K,s);
      arch(K,3.72*s,.76,0,1.67,2.14,.234,WOOD,.32);
      rod(K,[5.2*s,2.24,.21],[2.52*s,.77,.29],.134,BRASS,.17);
    }
    comb(K);
    // A displaced key and a sheared tooth lie in front of the manuals.
    K.add(box(.2,.077,.68),PEARL,{p:[.11,.098,3.23],r:[-.16,-.79,.11]});
    K.add(box(.17,.112,1.16),TIN,{p:[2.26,.076,3.28],r:[.05,-1.91,.08]});
  });
  for (const s of BOTH) {
    for (const u of [5.51,2.39,.87]) for (const d of BOTH) c.solid(x+s*u,y,z+d*.71,1.1);
    c.put('Flowers',x+s*6.19,y+.71,z+1.72,0,1.09);
    c.furniture('Keys',x+s*1.43,y+.039,z+2.36,s*.122);
  }
}

export function rest(c,p) {
  if (!p.boss) return musicBox(c,p);
  c.medallion(p,10.57,'rest');
  for (const s of BOTH) {
    const {x,y,z}=p;
    c.put('Lancet',x+s*13.34,y,z-13.46,-s*.82);
    c.lantern(x+s*7.22,y,z-16.61,.66);
    c.lantern(x+s*17.6,y,z-2.42,.54);
    c.put('Flowers',x+s*9.21,y+.43,z-16.37,-s*.57,1.13);
  }
}
