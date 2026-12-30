// The great winding frame in the west breach. Front is +Z. The bearing
// beams sit on stone shoes, the stays on through-bolted oak sleepers.
import { TAU } from '../../gfx.js';
import { H, sides, iron, steel, bronze, brass, oak, tar, pine, flax, ivory, clay, braid } from '../waxworks/forge.js';
import { wheel } from '../waxworks/sluice.js';
import { links } from '../wax.js';
import { winding, cord, ease, collar } from './cordage.js';

const { sin,cos,PI }=Math;

export function teeth(F,r,n,d,finish=iron) {
  // Front of a wheel along local Z.
  F.rod([0,0,-d/2],[0,0,d/2],r*.831,finish,48);
  F.ring([0,0,0],r*.822,d*.533,steel,0,48,7);
  F.rod([0,0,-d*.94],[0,0,d*.94],r*.33,bronze,28);
  for (const t of sides) F.ring([0,0,t*d*.52],r*.684,d*.108,bronze,0,40,6);
  for(let i=0;i<n;i++) {
    const A=F.child([0,0,0],[0,0,TAU*i/n]);
    A.box([0,r*.91,0],[r*2.75/n,r*.194,d*.884],steel,0,d*.066);
    if(i%4===0) {
      A.box([0,r*.494,0],[r*.126,r*.416,d*1.272],finish);
      A.rod([0,r*.589,-d*.76],[0,r*.589,d*.76],r*.044,brass,7);
    }
  }
}

// A gathered lock hangs stiff at the top and frays to several different
// lengths. One Catmull-Rom spine keeps the cord joined at a kink.
export function lock(F,R,p,l,r,col=ivory,tilt=0) {
  const f=F.child(p), u=R(-.094,.094), v=R(-.058,.052);
  cord(f,[[0,0,0],[u,-l*.4,v],[u+tilt,-l*.724,v*1.45],[tilt,-l,v]],r,col,{plain:true});
  f.rod([tilt,-l+.038,v],[tilt,-l-R(.017,.117),v],r*1.04,col,7,r*.335);
}

// Two dark steel cheeks, fitted planks and an iron bolt at each joint.
// A true helix turns over the core, even on the back.
export function drum(F,{width,r,turns,skin=tar,rim=iron,large=false}) {
  const end=width/2, t=large?.251:r*.17;
  F.rod([-end,0,0],[end,0,0],r*.864,skin,large?56:32);
  winding(F,width,r,turns,skin,large);
  for(const s of sides) {
    const face=F.child([s*(end+t*.407),0,0],s*H);
    face.rod([0,0,-t*.462],[0,0,t*.454],r*1.141,rim,large?64:36);
    for(const a of sides) face.ring([0,0,t*.384*a],r*1.123,t*.236,steel,0,large?62:36,7);
    face.rod([0,0,0],[0,0,t*.673],r*.866,large?oak:rim,large?48:36);
    face.ring([0,0,t*.628],r*.89,t*.254,rim,0,large?54:32,6);
    const n=large?24:12;
    for(let j=0;j<n;j++) {
      const arm=face.child([0,0,0],[0,0,j*TAU/n]);
      arm.rod([0,r*1.011,t*.39],[0,r*1.011,t*.634],t*.228,j%3 ? steel:bronze,7);
      if(j%3===0) {
        arm.box([0,r*.536,t*.695],[t*.891,r*.775,t*.54],rim);
        arm.rod([0,r*.756,t*.74],[0,r*.756,t*1.156],t*.224,steel,6);
      }
    }
    face.rod([0,0,t*.42],[0,0,t*1.55],r*.329,rim,28);
    face.ring([0,0,t*1.521],r*.309,t*.212,bronze,0,28);
  }
}

function upright(F,s) {
  const U=F.child([s*4.944,0,0]);
  // The rack and the drum have separate bearings. A brace either side
  // of each column transfers the pull to the front and back shoes.
  U.box([0,.657,0],[.961,.573,4.373],oak,0,.06);
  U.box([0,5.872,-.734],[.669,10.16,.717],oak,0,.06);
  U.box([0,1.954,.388],[.758,2.184,.842],oak,0,.044);
  for(const t of sides) {
    U.box([0,.757,t*1.799],[1.03,.815,.378],iron);
    U.beam([0,.835,t*1.76],[0,3.278,t<0?-0.761:0.084],.423,.395,t<0 ? tar:oak);
    U.rod([-.558,.805,t*1.813],[.558,.805,t*1.813],.098,bronze,7);
  }
  for(const y of [1.308,3.32,7.843,8.115,9.72,10.62]) {
    U.box([0,y,-.734],[.739,y>9?.267:.17,.793],iron);
    U.rod([0,y,-1.175],[0,y,-.227],.073,steel,7);
  }
  // Plated axle bearing with a brass oil cup above it.
  U.box([0,2.676,.414],[.983,.921,1.223],iron,0,.087);
  U.rod([-.579,2.676,.414],[.579,2.676,.414],.427,bronze,32);
  U.rod([0,3.093,.414],[0,3.419,.414],.094,brass,12,.16);
  for (const h of [2.307,3.04]) for(const z of [-.052,.901]) U.rod([-.53,h,z],[.53,h,z],.063,steel,6);
  U.beam([0,7.899,-.727],[-s*2.078,10.141,-.727],.38,.438,oak);
  U.rod([0,8.139,-1.208],[0,8.139,-.238],.089,bronze,8);
  for(let i=0;i<4;i++) U.ring([0,7.581+i*.104,-.734],.512,.065,flax,[H,0.037*i,0.031*i],19,6);
}

// Dips cool together where the locks touch. Fold a continuous skin over
// the support line, thinning to long runs along its broken lower edge.
function rind(F,X,a,b,sag,lo,hi) {
  const at=t=>{
    const q=a.map((v,j)=>v+t*(b[j]-v));
    q[1]-=sag*4*t*(1-t);
    return q;
  };
  const profile=[[-.038,1],[-.084,.58],[-.091,.13],[-.061,-.048],
    [0,-.081],[.076,-.049],[.108,.088],[.088,.41],[.062,.78],[.033,1],[-.038,1]];
  const phase=X.R(TAU);
  X.grid(profile.length-1,54,(_,s,i)=>{
    const [x,y,z]=at(lo+s*(hi-lo));
    const dip=sin(PI*s)**.63, ripple=sin(x*22+phase)+.53*sin(x*51+phase);
    const L=(.617+.223*sin(x*7+phase)+.107*ripple)*dip;
    const [d,t]=profile[i];
    const drop=t<0?t:t*L;
    return [...F.world([x,y-drop,z+d*(.63+.55*dip)+.021*ripple]),.183-drop*.093];
  });
  for(let i=0;i<11;i++) {
    const u=lo+(hi-lo)*((i+X.R(.11,.9))/11), [x,y,z]=at(u);
    const length=X.R(.388,1.657), r=X.R(.033,.073);
    const line=Array.from({length:9},(_,k)=>F.world([x+.024*sin(phase+k*.88),y-length*k/8,z+.057+.017*cos(x+k)]));
    X.strand(line,t=>r*(.085+1.526*(1-t)**1.36+.186*sin(PI*t)),t=>.212-.135*t,7);
  }
}

function truss(c,X,F) {
  const R=c.R;
  F.box([0,10.218,-.734],[11.709,.668,.686],oak,0,.057);
  for(const x of [-5.622,-3.126,-1.449,1.525,3.201,5.619]) {
    const A=F.child([x,10.215,-.734],H);
    A.box([0,0,0],[.735,.74,.195],iron);
    for(const t of sides) A.rod([-.412,t*.178,0],[.412,t*.178,0],.062,steel,7);
    if(Math.abs(x)>4) continue;
    for(let i=0;i<3;i++) A.ring([0,0,-.204+i*.207],.491,.063,flax,0,16,6);
  }
  // The header cords are hitched to the posts and tied up at the centre.
  const pins=[[-4.96,7.68,-.294],[-.288,9.61,-.378],[4.974,7.641,-.292]];
  cord(F,[[-.277,10.59,-.775],[-.293,10.511,-.28],pins[1]],.061,flax,{plain:true});
  for(let j=0;j<2;j++) {
    const a=pins[j], b=pins[j+1], sag=j?1.492:1.063;
    ease(F,a,b,sag,.059,flax);
    for(let i=0;i<29;i++) {
      const t=(i+R(.17,.76))/29, k=.54+.47*cos(12*t+2*j);
      if(k<.245 || R()<.09) continue;
      const x=a[0]+t*(b[0]-a[0]), y=a[1]+t*(b[1]-a[1])-sag*4*t*(1-t);
      const z=a[2]+t*(b[2]-a[2]);
      lock(F,R,[x,y+.006,z],R(.493,1.46)*(.5+k),R(.031,.069),R()<.29?clay:ivory,R(-.112,.077));
    }
    ease(F,a,b,sag+.511,.034,tar);
    for (const [lo,hi] of j ? [[.106,.404],[.654,.953]] : [[.012,.241],[.424,.686],[.86,.999]]) {
      rind(F,X,a,b,sag,lo,hi);
    }
  }
  const [x,y,z]=F.world([4.941,7.935,-.274]);
  const [u,,v]=F.world([4.941,7.935,.726]);
  X.run(x,y,z,[u-x,v-z],.859,[[-.291,.943],[-.152,1.383,.08],[-.054,2.338,.102],
    [.107,1.754,.083],[.265,.816,.057]],{out:.077,join:.829,cap:1.256,deep:.349,h:.147});
  for(const t of sides) {
    const x=t*2.265;
    for(let j=0;j<5;j++) {
      const u=x+j*.174, h=R(.218,.427);
      X.candle(...F.world([u,10.552,-.719+R(-.207,.162)]),R(.064,.105),h,{fire:1.26});
      if(j%2) {
        const [a,b,d]=F.world([u,10.553,-.4]);
        const [x1,,z1]=F.world([u,10.553,.6]);
        X.run(a,b,d,[x1-a,z1-d],.462,[[-.097,.415],[.05,R(.579,1.31),.057],[.152,.283]],{deep:.249,join:.622});
      }
    }
    const [a,b,d]=F.world([x+.23,11.021,-.522]);
    c.lamp(a,b-c.base,d,1.92,0xffba79,5.6);
    c.halo(a,b-c.base,d,2.16);
  }
}

export const spindleYaw=q=>H-q.angle*PI/180;

export function windlass(c,p,S,X,F,yaw) {
  for (const s of sides) {
    for(const t of sides) {
      const [x,,z]=F.world([s*4.944,0,t*1.473]);
      S.block(x,p.y+.147,z,1.619,.294,1.822,yaw,.481,{b:.084});
      S.block(x,p.y+.343,z,1.475,.188,1.69,yaw,.628,{b:.048});
    }
    upright(F,s);
  }
  const axis=F.child([0,2.676,.414]);
  axis.rod([-5.664,0,0],[5.682,0,0],.268,iron,40);
  drum(axis,{width:5.408,r:1.478,turns:21,skin:braid,large:true});
  for (const s of sides) {
    const B=axis.child([s*3.782,0,0],s*H);
    teeth(B,1.164,32,.307);
    B.rod([0,0,-.767],[0,0,.878],.33,steel,32);
    collar(B,-.459,.377,.422);
    collar(B,.435,.41,.363);
    const lower=B.child([s*.553,-1.406,0]);
    teeth(lower,.496,16,.277,bronze);
    lower.rod([0,0,-.382],[0,0,1.872],.126,steel,16);
    lower.box([0,0,1.159],[.651,.518,.795],iron);
    lower.box([0,-.2,1.157],[.417,.657,.616],bronze);
    const wheelSide=B.child([0,0,1.858]);
    if(s<0) wheel(wheelSide,.88,true);
    else {
      wheelSide.rod([0,0,-.298],[0,0,.109],.325,steel,20);
      wheelSide.beam([0,0,0],[.446,-.693,0],.131,.138,bronze);
      wheelSide.rod([.446,-.693,-.026],[.446,-.693,.338],.085,oak,15);
    }
  }
  // The crossed rear braces are visible to anyone taking the high exit.
  for (const s of sides) {
    F.beam([4.816*s,3.451,-.858],[2.613*s,.657,-1.338],.316,.341,oak);
    F.box([2.67*s,.673,-1.337],[.265,.527,.754],iron);
    for (const z of [-1.651,1.782]) {
      const x=4.919*s;
      F.ring([x,.958,z],.247,.047,iron,0,18,6);
      links(S,F.world([x,.975,z]),F.world([x,4.715,-.706]),.318,.156);
    }
    const x=4.943*s;
    F.box([x,4.717,-.734],[.738,.189,.793],iron);
    // Pegs stand proud of the weathered side of each upright.
    for(const h of [3.698,4.113,6.367,6.742]) {
      F.rod([x-.389,h,-.711],[x+.385,h,-.711],.061,pine,10);
    }
  }
  for(let i=-2;i<=2;i++) {
    const [a,,d]=F.world([i*1.586,0,0]);
    S.block(a,p.y+.124,d,1.566,.248,4.588,yaw,.447,{b:.052});
    S.block(a,p.y+.268,d,1.576,.081,4.517,yaw,.602,{b:.022});
  }
  F.box([0,.639,-1.329],[10.12,.459,.632],oak,0,.046);
  F.rod([-4.691,.51,1.556],[4.691,.51,1.556],.19,oak,24);
  for(const x of [-4.1,-3.43,3.52,3.887]) {
    F.ring([x,.51,1.556],.213,.049,iron,[0,H,0],28);
  }
  truss(c,X,F);
  const start=F.world([2.561,2.673,1.761]);
  const down=F.world([2.605,1.571,1.948]);
  const lay=F.world([2.716,.433,2.41]);
  return [start,down,lay];
}
