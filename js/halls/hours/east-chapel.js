// The clockmakers' chapel and its cliff. The clock is on the same
// meridian as the two swinging arms, above the doorway and stair.
import { H, at, rad, solid, clock, wheel, rod, hoop, column, armillary, turn, orb } from './kit.js';
import { axes, both, course, pier, pinnacle, archTop, arc, drop } from './east-frame.js';
import { rail } from './west-arcades.js';
import { chain } from './metalwork.js';

// Brass strapwork on a pair of closed, blue-black doors. The two
// waves turn away from one another below a round transom.
function doors(k,t){
  const rose=t(0,1.962),y=5.79;
  k.box(t(0,1.582),6.442,.308,.709,4.121,H.ink);
  hoop(k,t(0,1.601),4.781,3.241,3.146,.274,H.ink,0,-90,90,30);
  for(const [r,w,c] of [[1.93,.094,H.brass],[1.681,.127,H.bronze],[.986,.075,H.brass],[.344,.156,H.gold]])
    hoop(k,rose,y,r,w,.461,c,0,0,360,32);
  for(let i=0;i<8;i++){
    const x=Math.sin(rad(i*45)),h=Math.cos(rad(i*45));
    rod(k,t(.211*x,1.945),t(1.721*x,1.945),y+.211*h,y+1.721*h,.112,H.brass,.279);
  }
  k.box(t(0,1.844),.153,.193,.717,3.602,H.brass);
  for(const s of both){
    const m=t(1.694*s,1.769);
    k.box(m,2.672,.082,.963,3.783,H.shade);
    for(const x of [.358,2.996])k.box(t(x*s,1.858),.097,.119,.935,3.866,H.bronze);
    for(const h of [1.047,4.652])k.box(m,2.73,.264,h,.107,H.bronze);
    rod(k,t(.689*s,1.889),t(2.817*s,1.889),1.144,3.818,.114,H.brass,.148);
    for(const v of both) {
      const q=t(s*(1.68+v*.52),1.863),h=2.557-v*.421;
      hoop(k,q,h,.628,.093,.122,H.brass,0,v>0?-45:135,v>0?167:347,14);
      hoop(k,q,h,.391,.066,.133,H.bronze,0,v>0?84:264,v>0?264:444,12);
    }
    for(const h of [1.43,3.81])k.box(t(s*2.77,1.914),.597,.132,h,.196,H.brass);
    k.box(t(.47*s,1.933),.235,.275,2.039,.476,H.brass);
    hoop(k,t(.47*s,2.094),2.093,.239,.066,.093,H.gold,0,0,360,14);
  }
  hoop(k,t(0,2.983),4.742,3.391,.189,.236,H.bronze,0,-90,90,32);
  for(const s of both)k.box(t(s*3.276,2.976),.237,.206,.479,4.31,H.bronze);
}

// Robed keepers cast into the flanking tabernacles. Their tall sleeves
// meet at the pin of a small wheel, just below the chest.
function niche(k,p,s){
  const t=axes(p,0);
  k.section(p,0,[[-1.048,1.453],[1.048,1.453],[1.048,8.096],[0,9.367],[-1.048,8.096]],.37,H.shade);
  const q=t(0,.504);
  k.box(q,2.322,1.347,1.48,.23,H.brass);
  k.box(q,2.137,1.219,1.709,.266,H.marble);
  for(const v of both){
    const post=t(1.031*v,.234);
    rod(k,post,t(0,.234),8.05,9.37,.234,H.brass,.334);
    k.box(post,.241,.331,1.964,6.12,H.white);
  }
  turn(k,q,1.969,[
    [0,.767,H.white],[.256,.677,H.marble],[2.66,.445,H.white],[3.423,.582,H.marble],
    [3.67,.518,H.marble],[3.954,.206,H.bronze],[4.33,.194],
  ],12);
  k.record(q,1.532,1.532,1.969,4.33,0,H.marble,'keeper');
  for(let i=-2;i<=2;i++){
    const a=rad(i*30);
    rod(k,at(q,a,0,.729),at(q,a,0,.434),2.082,4.729,.142,H.pale);
  }
  k.drum(q,.376,5.816,.397,H.marble,12,.467);
  k.drum(q,.476,6.202,.426,H.white,12,.349);
  k.drum(q,.358,6.617,.238,H.pale,12,.075);
  const hood=t(s*.059,.876);
  k.section(hood,0,[[-.211,5.981],[.262,6.014],[.231,6.489],[0,6.646],[-.242,6.434]],.2,H.dark);
  for(const v of both){
    const brow=at(hood,0,.287*v);
    rod(k,brow,hood,6.412,6.697,.109,H.marble,.274);
    rod(k,brow,t(v*.501,.873),6.46,5.524,.15,H.marble,.239);
  }
  k.drum(t(s*.059,.956),.182,6.008,.399,H.pale,8,.21);
  k.box(t(s*.059,1.141),.059,.071,6.083,.166,H.marble);
  const hands=t(s*.11,1.108);
  for(const v of both){
    const elbow=t(.675*v,.762);
    rod(k,t(.49*v,.532),elbow,5.394,4.729,.389,H.marble);
    rod(k,elbow,hands,4.729,5.004,.307,H.white);
    const palm=at(hands,0,v*.274);
    k.drum(palm,.139,4.804,.28,H.marble,8,.126);
  }
  hoop(k,hands,5.029,.358,.115,.208,H.brass,0,0,360,16);
  hoop(k,t(0,.236),6.419,.737,.084,.193,H.brass,0,0,360,24);
}

// The mouth is hollow back to the throat. A clapper hangs inside it,
// separately from the bail that connects the bell to its yoke.
function bell(k,p){
  k.box(p,5.046,1.311,35.245,.473,H.bronze);
  k.box(p,.708,.708,33.687,1.657,H.iron);
  hoop(k,p,34.312,.741,.222,.277,H.brass,0,0,360,20);
  k.drum(p,.384,30.18,3.72,H.bronze,12);
  orb(k,p,30.156,.38,0,H.brass);
  turn(k,p,30.272,[
    [3.44,.311,H.iron],[2.851,.684,H.bronze],[1.34,.89,H.bronze],[.31,1.295,H.bronze],
    [.021,1.54,H.gold],[0,1.784,H.brass],[.144,1.806,H.brass],[.312,1.558,H.bronze],
    [.442,1.471,H.gold],[.534,1.415,H.brass],[1.42,1.135,H.brass],[2.612,.946,H.bronze],
    [2.775,.986,H.gold],[2.912,.871,H.brass],[3.262,.709,H.bronze],[3.577,.289],
  ],24);
  k.record(p,3.612,3.612,30.272,3.577,0,H.brass,'bell');
}

function pediment(k,p,t) {
  k.section(p,0,[[-7.65,39.417],[7.65,39.417],[0,44.884]],7.953,H.marble);
  k.section(t(0,3.967),0,[[-5.938,39.688],[5.938,39.688],[0,44.021]],.189,H.stone);
  k.section(t(0,4.072),0,[[-4.879,39.969],[4.879,39.969],[0,43.533]],.147,H.marble);
  k.record(p,15.31,7.956,39.417,5.467,0,H.marble,'pediment');
  for(const s of both){
    const q=t(7.721*s);
    rod(k,q,p,39.431,44.92,.347,H.slate,8.474);
    rod(k,t(7.735*s,4.221),t(0,4.221),39.413,44.989,.181,H.brass,.234);
    for(let i=1;i<=8;i++)k.box(t(.802*s*i,4.049),.327,.698,44.3-.572*i,.441,H.white);
  }
  hoop(k,t(0,4.114),41.478,1.053,.166,.338,H.brass,0,0,360,24);
  pinnacle(k,p,44.848,.992);
}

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
  doors(k,f);
  for(const s of both) {
    const q=f(6.81*s,1.09);
    niche(k,f(6.81*s,2.873),s);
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
    for(const v of both){
      const m=f(s*6.549,3.257),y=18.79+v*6.164;
      hoop(k,m,y,1.033,.159,.272,H.brass,0,0,360,20);
      hoop(k,m,y,.739,.126,.28,H.stone,0,0,360,20);
      for(const b of both)
        rod(k,at(m,0,-.622),at(m,0,.622),y-.622*b,y+.622*b,.092,H.brass,.279);
    }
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
    if(!large)bell(k,f(x));
    archTop(k,f(x),0,large?6.58:4.99,38.71,6.71,large?3.17:3.08,1.91);
  }
  k.drum(p,1.62,28.2,1.86,H.stone);
  armillary(k,p,32.35,2.46);
  course(k,p,0,38.62,19.93,8.48,.86);
  pediment(k,p,f);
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
