// The clockmakers' chapel and its cliff. The clock is on the same
// meridian as the two swinging arms, above the doorway and stair.
import { H, at, solid, clock, wheel, rod, hoop, column, armillary } from './kit.js';
import { axes, both, course, pier, pinnacle, archTop, arc, drop } from './east-frame.js';
import { rail } from './west-arcades.js';
import { chain } from './metalwork.js';

export function chapel(k) {
  const p=[-86,-106],f=axes(p,0);
  k.box(p,18.73,7.43,0,.67,H.stone,0,'chapel');
  solid(k,p,18.73,7.43);
  // Cut a shallow staircase into the footprint of the plinth. The
  // leading step is outside the reserved nineteen metre radius.
  for(let i=0;i<5;i++){
    const q=f(0,5.84-i*.53);
    k.box(q,7.92-i*.18,.56,0,.14*(i+1),H.pale);
    k.box(q,8.04-i*.18,.6,.13*(i+1),.063,H.marble);
  }
  solid(k,f(0,4.94),8.04,2.54);
  k.box(f(0,-1.18),16.92,4.76,.65,10.42,H.pale);
  k.box(f(0,1.19),6.64,.54,.66,8.56,H.shade);
  archTop(k,f(0,2.07),0,8.61,9.1,1.83,3.65,2.15);
  arc(k,f(0,3),0,4.73,3.93,3.98,.31,.23,H.brass);
  for(const s of both) {
    const q=f(6.81*s,1.09);
    pier(k,q,0,10.7,4.1,4.56);
    column(k,f(3.92*s,2.8),7.61,.65);
    const wing=f(10.63*s,-.29);
    rod(k,q,wing,9.61,9.61,1.19,H.bronze);
    wheel(k,wing,9.61,5.17,0,26,H.copper);
    k.box(f(4.49*s,4.56),.79,3.19,0,1.29,H.pale);
    solid(k,f(4.49*s,4.56),.79,3.19);
  }
  course(k,p,0,9.68,19.66,8.38,.93);
  const dial=f(0,3.23);
  k.box(f(0,-.6),18.1,7.52,10.57,16.85,H.marble);
  clock(k,dial,18.79,7.66,0,false,234,38);
  hoop(k,dial,18.79,7.92,.35,1.62,H.brass,0,0,360,60);
  wheel(k,f(0,3.69),18.79,3.16,0,24,H.bronze);
  rod(k,f(0,2.1),f(0,4.43),18.79,18.79,.63,H.brass);
  for(const s of both){
    k.box(f(s*8.49,3.21),1.27,1.27,10.54,16.78,H.stone);
    k.box(f(s*8.49,3.86),.49,.36,11.54,14.64,H.pale);
    for(const y of [11.26,25.94])k.box(f(s*8.49,3.5),1.82,1.53,y,.46,H.brass);
  }
  course(k,p,0,27.22,19.67,9.31,1.03);
  // Three high openings frame the armillary of the recessed belfry.
  for(const x of [-8.28,-3.29,3.29,8.28]){
    const q=f(x);
    pier(k,q,0,6.91,1.89,7.46,28.19);
    pinnacle(k,f(x,2.94),39.43,.93);
  }
  for(const x of [-5.785,0,5.785]){
    const large=x===0;
    archTop(k,f(x),0,large?6.58:4.99,38.71,6.71,large?3.17:3.08,1.91);
  }
  k.drum(p,1.62,28.2,1.86,H.stone);
  armillary(k,p,32.35,2.46);
  course(k,p,0,38.62,19.93,8.48,.86);
  rail(k,f(-8.28,3.87),f(8.28,3.87),27.96,1.33);
  // The stone proscenium extends into the cliff at the back.
  k.box(f(0,-8.62),11.63,10.46,2.12,24.19,H.stone);
  course(k,f(0,-8.62),0,26.26,12.15,11.12,.84);
}

// A capstan stands above the gulf with two different chain lengths.
// The inner end of the corbel sits on a return of the cliff gallery.
export function hoist(k,p,a,y) {
  const t=axes(p,a),span=12.72;
  k.box(p,4.28,5.63,y-11.52,12.37,H.pale,a);
  k.box(t(-span/2),span+3.11,4.1,y-.65,1.45,H.pale,a);
  arc(k,t(-span),a,y-11.52,12.71,11.69,1.39,3.62,H.marble,0,90,20);
  arc(k,t(-span),a,y-11.52,11.35,10.41,.53,3.74,H.brass,0,90,20);
  rail(k,t(-span),p,y+.75,1.2,a);
  const axle=t(-span,2.91);
  rod(k,t(-span),axle,y,y,1.44,H.bronze);
  wheel(k,axle,y,6.47,a,28,H.brass);
  for(const s of both) {
    const q=t(-span+s*5.81,2.91),h=y-13.23-3.47*s;
    chain(k,q,y-.14,h,a,.57);
    drop(k,q,h,.75,1.77);
  }
}

export function crag(k,p,w,d,h,a) {
  // Split the faces along the local grain. Each vertical ridge shares
  // a full side with the main column. Vary ledge height down the cliff.
  const t=axes(p,a);
  const ring=(scale,x,z)=>Array.from({length:9},(_,i)=>{
    const u=i*Math.PI*2/9,r=scale*(.93+.09*Math.cos(i*5));
    return at(t(x,z),a,w*.5*r*Math.cos(u),d*.5*r*Math.sin(u));
  });
  const foot=ring(.61,-w*.09,0),ledge=ring(1,0,0),cap=ring(.68,w*.14,-1);
  k.slab(foot,-34,40,H.base,ledge);
  const seam=ring(.91,w*.081,-1.11);
  k.slab(ledge,6,h*.43-6,H.base,seam);
  k.slab(seam,h*.43,h*.57-1.6,H.stone,cap);
  k.slab(cap,h-1.6,1.6,H.pale,ring(.54,w*.14,-1));
  for(let i=0;i<9;i++){
    const v=2*Math.PI*i/9,l=16+((i*31)%18),height=h*(.62+((i*19)%41)/100);
    const pt=(r,u,scale)=>Array.from({length:5},(_,j)=>{
      const dx=w*.5*r*Math.cos(v)+u*w,dz=d*.5*r*Math.sin(v);
      return at(t(dx,dz),a+v,w*scale*Math.cos(j*2*Math.PI/5),d*scale*1.27*Math.sin(j*2*Math.PI/5));
    });
    const noise=(j,seed)=>Math.sin(p[0]+i*1.77+j*5.22+seed);
    const face=(R,u,sz,y,dy,seed)=>pt(R,u,sz).map(([x,z],j)=>
      [x+noise(j,seed)*.81,y+dy*noise(j,seed+3.74),z+noise(j,seed+1.7)*.99]);
    const base=face(.95,0,.155,5,3.1,0);
    const seam=face(.832,.094,.14,height*.49,height*.17,5);
    const crest=face(.686,.142,.117,height*.91,height*.09,3);
    const top=face(.611,.148,.093,height+1.3,1.34,12);
    k.shell(face(.52,-.092,.061,-l,5.82,-2),base.slice(),H.slate);
    k.shell(base,seam.slice(),i%2?H.base:0x989492);
    k.shell(seam,crest.slice(),i%3?0xb3aeaa:0x969493);
    k.shell(crest,top,0xc7c0b5);
    // Broken slabs slope inwards to the same ledge as the ridge.
    for(let j=0;j<3;j++){
      const y=height*(.25+.18*j+.056*noise(j,1)),h=3.13+j*.68;
      k.slab(pt(1.11-.09*j,.049+j*.021,.104),y,h,
        j===1?0x8a8784:0xc4bdb6,pt(1-.074*j,.088,.078));
    }
  }
}
