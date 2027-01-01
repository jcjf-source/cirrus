// Concealed passages. The frame belongs to the crossing. Everything
// made here belongs to the loose panel and breaks away in one strike.
// Local x runs across the opening, positive depth faces the approach.
import { at } from '../../cathedral/blocks.js';
import { pick } from './bench.js';
import { B, F, N, ROPE, W, rivet, shade } from './parts.js';
import { INK } from './materials.js';

const {PI,sin,cos}=Math;
const oak=W('oak'), timber=W('timber'), tar=W('tar'), iron=F('iron'), rust=F('rust');
const sides=[-1,1];

export function partition(k,p,a,y,{id,w}) {
  const face=[-sin(a),0,cos(a)], scale=w/4;
  const point=(x,h,v)=>k.v(at(p,a,x*scale,v),y+h);
  const block=(x,h,v,L,H,D,c)=>k.box(at(p,a,x*scale,v),L*scale,D,y+h,H,c,a);
  const pin=(x,h,v,r=.057,c=iron)=>rivet(k,point(x,h,v),face,r,c);
  const brace=(x,h,u,t,v,width,depth,c)=>{
    k.beam([point(x,h,v),point(u,t,v)],width,depth,c,{up:face});
  };
  const eye=(x,h,v,r)=>{
    block(x,h-.137,v,.37,.36,.119,tar);
    pin(x,h,v+.072,.096,B('aged'));
    const ring=Array.from({length:18},(_,i)=>{
      const t=i*PI/9;
      return point(x+r*sin(t),h-r+r*cos(t),v+.137);
    });
    k.tube(ring,.033,B('aged'),{n:6,closed:true});
  };
  // A dark reveal and two transverse ties behind the face prevent any
  // sliver of daylight through the seam, even on an oblique stair.
  block(0,-.06,-.048,4.006,3.99,.26,tar);
  for(const h of [.28,3.18])block(0,h,-.222,4,.24,.13,timber);
  if(id==='d-pearl-fissure') return shellCrust(k,point);
  if(id==='d-chart-shack') return sailcloth(k,point,block);

  const vertical=['d-bow-cove','d-oil-cellar','d-bosun','d-fresnel'].includes(id);
  const dark=['d-pearl-shrine','d-powder-hulk','d-keel-pocket'].includes(id);
  const count=id==='d-sluice'?6:vertical?10:9;
  for(let i=0;i<count;i++){
    const d=pick(i,p[0]), v=.13+.03*d, hue=dark?shade(timber,.54):vertical?oak:timber;
    const colour=shade(hue,.74+.47*d);
    if(vertical) block(-2+4*(i+.5)/count,-.025,v,4/count-.021,3.93,.15,colour);
    else block(0,3.9*i/count,v,4,3.9/count-.023,.15,colour);
  }
  if(id==='d-fresnel') {
    // Pairs of slatted cases on edge, wired together at the corners.
    for(const s of sides) for(const h of [0,1.94]){
      const x=s*.99;
      for(const e of sides){
        block(x+.883*e,h+.22,.268,.165,1.54,.151,oak);
        block(x,h+.995+.784*e,.269,1.928,.171,.162,oak);
        for(const t of sides) pin(x+.883*e,h+.925+t*.57,.352,.049);
      }
      brace(x-.79*s,h+.31,x+.79*s,h+1.69,.26,.15,.128,timber);
    }
    for(const h of [.024,1.917,3.805])block(0,h,.198,4,.081,.29,iron);
    eye(0,2.12,.339,.166);
  } else if(id==='d-oil-cellar') {
    // Three curved cask fronts fit within the old frame. Hoops follow
    // the same stave profile instead of cutting through the wood.
    for(const x of [-1.286,0,1.286]){
      const stave=(i,j,out=0)=>{
        const t=i*PI/12-PI/2, f=j/10, r=.53+.091*sin(PI*f);
        return point(x+r*sin(t),.05+3.68*f,.217+(.39*r+out)*cos(t));
      };
      for(let i=0;i<12;i++) k.sheet(Array.from({length:11},(_,j)=>[
        stave(i+.04,j),stave(i+.96,j)]),shade(oak,.47+.31*pick(x,i)),{both:true});
      for(const j of [.68,2.24,7.51,9.16]){
        k.sheet([j-.172,j+.172].map(m=>Array.from({length:13},(_,i)=>stave(i,m,.037))),iron,{both:true});
        pin(x,.05+j*.368,.472,.05,rust);
      }
    }
    block(0,3.735,.27,4,.15,.361,tar);
  } else if(id==='d-powder-hulk'||id==='d-chain-locker') {
    const gun=id==='d-powder-hulk', height=gun?1.97:3.54, bottom=gun?.91:.144;
    block(0,bottom,.243,3.68,height,.121,gun?tar:iron);
    for(const s of sides){
      block(s*1.72,bottom,.316,.157,height,.121,rust);
      for(let j=0;j<6;j++)pin(1.72*s,bottom+height*(j+.5)/6,.381,.05);
      block(0,bottom+.5*height+s*(height/2-.09)-.07,.316,3.32,.14,.117,rust);
      if(gun){
        block(.91*s,2.54,.349,.16,.701,.1,iron);
        k.tube([point(.91*s-.21,3.06,.386),point(.91*s+.21,3.06,.386)],.106,iron);
      }
    }
    if(!gun)brace(-1.91,1.46,1.93,2.58,.407,.26,.14,oak);
    eye(.14,gun?1.65:1.434,.329,.216);
  } else {
    // A keelson stands upright, hull planks run with the waterline,
    // the boatswain's hatch has an iron rim, the sluice a heavy cross.
    const keel=id==='d-keel-pocket', hatch=id==='d-bosun', sluice=id==='d-sluice';
    const horizontal=vertical||dark&&!keel;
    for(const s of sides){
      const h=1.95+s*1.29, x=s*1.41;
      if(horizontal) block(0,h-.123,.286,4,.246,.164,dark?tar:hatch?iron:timber);
      else block(x,0,.282,sluice?.38:.263,3.9,.148,sluice?iron:oak);
      for(let i=0;i<5;i++){
        const u=(i-2)*.827;
        if(horizontal) pin(u,h,.374,.06,dark?rust:iron);
        else pin(x,1.95+u,.359,.057,sluice?rust:iron);
      }
    }
    if(keel){
      block(0,-.045,.308,.6,3.955,.274,tar);
      for(const h of [.403,1.31,3.17])block(0,h,.339,.73,.146,.277,rust);
    } else if(hatch){
      for(const s of sides)block(s*1.849,.79,.275,.169,2.32,.132,iron);
      eye(1.401,2.075,.331,.26);
    } else if(id==='d-buoy-ridge'){
      // A turn of rope around each end holds the driftwood in place.
      for(const s of sides)for(const h of [.63,2.93])for(let i=0;i<4;i++){
        const start=h+.074*i, x=1.413*s;
        k.tube([point(x-.26,start,.211),point(x-.142,start,.391),
          point(x+.142,start+.017,.391),point(x+.26,start+.017,.211)],.037,ROPE,{n:5});
      }
    } else {
      const d=sluice?.399:.294;
      if(sluice)brace(-1.84,3.51,1.84,.34,d,.215,.117,timber);
      brace(-1.67,.85,-.16,1.874,d,.243,.121,oak);
      brace(.09,2.03,1.72,3.1,d,.258,.123,oak);
      brace(-.44,1.751,.073,2.027,d+.028,.072,.073,timber);
    }
  }
}

// The shell grows out of the joint at the foot of the bridge. Eleven
// flutes share one continuous, slightly bowed surface. A broken ridge
// of nacre catches the pink and green light seen inside the fissure.
function shellCrust(k,P){
  const point=(t,u)=>{
    const v=2*u-1, f=.025+.063*t+.244*sin(PI*t*.8)*(1-.31*v*v);
    const h=3.924*t, ridge=(1-cos(11*PI*v*(1.3-.44*t)))/2;
    return P(v*2.01,h,.096+f+.085*ridge);
  };
  const row=t=>Array.from({length:69},(_,j)=>point(t,j/68));
  const body=Array.from({length:25},(_,i)=>row(i/24));
  k.sheet(body,N('pearl'),{both:true,tone:(t,u)=>.58+.21*t+.078*cos(12*u+13*t)});
  for(const i of [3,7,13,16,20]){
    const band=[...body[i]];
    k.tube(band,.037,i===13?N('teal'):N('pearl'),{n:5});
  }
  for(const s of [-1,1]) {
    const vein=Array.from({length:20},(_,i)=>{
      const f=i/19;
      return point(f,.5+s*(.013+.029*f+.012*sin(f*12)));
    });
    k.tube(vein,.046,s>0?N('pink'):N('teal'),{n:6});
  }
}

// A folded sail lashed to its yard. Bend the hem and warp threads with
// the cloth so the lower corner can pull away from the boards.
function sailcloth(k,P,block) {
  const cloth=['cloth',INK.sail];
  const sail=(i,j)=>{
    const u=i/40, t=j/24;
    return P(3.86*(u-.5),.067+3.595*t+.076*(1-t)*sin(13*u),
      .204+.181*sin(PI*t)*(.29+.71*u)+.103*cos(10*PI*u+t*.83)+.04*sin(24*u));
  };
  const rows=Array.from({length:25},(_,j)=>Array.from({length:41},(_,i)=>sail(i,j)));
  k.sheet(rows,cloth,{both:true,tone:(t,u)=>.93+.17*sin(t*PI+u)});
  block(0,3.672,.23,4,.197,.201,timber);
  for(let i=0;i<=40;i+=5){
    const seam=rows.map(row=>row[i]);
    k.tube(seam,.021,shade(cloth,.72),{n:5});
    const x=3.86*(i/40-.5);
    k.tube([sail(i,23),P(x,3.7,.369),P(x,3.91,.333),P(x,3.88,.081)],.039,ROPE,{n:5});
  }
  k.tube(rows[0],.033,shade(ROPE,1.31),{n:6});
}
