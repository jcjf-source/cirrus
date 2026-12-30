// From the iron reel to the western hairpin. Set the active things on
// the working side of each bay, leaving room both to load and to turn.
import { closeArea } from '../pack.js';
import { crown, links } from '../wax.js';
import { H, sides, iron, bronze, steel, oak, tar, flax, forge } from '../waxworks/forge.js';
import { bobbins } from '../waxworks/carpentry.js';
import { shelf } from '../waxworks/lights.js';
import { block, benchwork, cart, sheave } from './tackle.js';
import { prayers, standard, basket } from './lights.js';
import { hank, ease, cord } from './cordage.js';
import { capstan } from './reels.js';

const { PI, sin }=Math;

function entry(c,p,S,X,M) {
  // The loose yarn is fed over a pulley, the tarred braid over the steps.
  const F=M.child([136,p.y,-15.291]);
  block(F.child([0,4.141,0]),.931);
  cord(M,[[136,p.y+1.614,-9.582],[135.942,p.y+2.372,-10.689],[135.325,p.y+3.233,-13.341],
    [135.192,p.y+4.61,-13.786],[135.983,p.y+4.983,-13.788],[136.819,p.y+4.387,-13.788],
    [136.987,p.y+.988,-12.824],[137.356,p.y+.091,-12.139]],.072,flax);
  hank(M.child([137.303,p.y,-12.011]),.622);
  shelf(c,S,X,M.child([130.832,p.y,-15.047]),4.291,3.216,1.032,7);
  benchwork(c,M,X,130.074,-11.117,.106);
  cart(c,M,141.965,-3.225,-1.264,0);
  bobbins(c,p,M,123.552,3.274,-1.13);
  c.put('hallBarrel',122.914,1.495,.811,.982);
  c.put('hallBarrel',124.383,4.78,.896,1.067);
  c.put('hallRack',130.081,11.011,PI-.181,1.043);
  c.put('hallTithePier',142.271,5.242,-2.241,.511);
  c.solid(142.271,5.242,1.019,1.137,-2.241);
  basket(c,S,M,126.248,-8.893,.834);
  basket(c,S,M,140.422,6.951,.744);
  standard(c,S,X,M,137.665,-7.627,1.087,-.582);
  prayers(c,X,135.284,-7.708,-.115);
  prayers(c,X,132.616,9.687,-.273);
  prayers(c,X,121.579,3.642,-H,5);
  c.mark('grit',137.88,2.154,2.34);
  hank(M.child([138.121,p.y,.628],.076),.764,1,tar);
}

// Tie the dead ends of the two hoisting lines in the blind north-east
// bays above the handcart. The crossbar sits behind the bracket feet.
function tieOff(c,p,S,X,M) {
  const end=c.edges(p.id).find(e=>e.n[0]>.48 && e.n[1]<-.79);
  if(!end) return;
  const [x,z]=end.at(0,1.327), B=M.child([x,p.y,z],end.yaw);
  B.box([0,6.173,.187],[12.291,.528,.598],oak);
  for(const t of sides) {
    const D=B.child([t*4.038,6.173,.139]);
    D.box([0,0,.091],[.631,3.181,.528],tar);
    block(D,.867);
    for(const s of sides) D.rod([0,s*1.271,-.38],[0,s*1.271,.427],.082,bronze,9);
  }
  ease(B,[-4.038,6.956,1.541],[4.038,6.956,1.541],.526,.065,flax);
  ease(B,[-4.038,5.409,1.541],[4.038,5.409,1.541],1.019,.082);
  shelf(c,S,X,B.child([-3.968,0,.324]),3.51,3.086,1.258,7);
}

function first(c,p,S,X,M) {
  const y=p.y;
  for(const [i,x] of [37.2,44.448,51.073,68.374].entries()) {
    const A=M.child([x,y,-53.198]);
    if(i%2) shelf(c,S,X,A,3.616,6.219,1.201,6);
    else {
      const B=A.child([0,6.038,0]);
      B.box([0,0,.063],[.636,3.34,.822],oak);
      for(const t of sides) B.rod([0,t*1.228,-.484],[0,t*1.228,.833],.098,bronze,9);
      block(B,1.137);
    }
  }
  tieOff(c,p,S,X,M);
  ease(M,[37.2,y+6.926,-51.368],[51.073,y+6.926,-51.368],.683,.084);
  cord(M,[[36.177,y+6.41,-51.361],[36.46,y+2.855,-51.246],[36.522,y+.153,-50.549],
    [36.764,y+.071,-48.664],[37.992,y+.059,-48.426]],.094);
  bobbins(c,p,M,36.89,-50.523,-.074);
  hank(M.child([38.081,y,-48.263],-.371),.713);
  for(const [x,z,r] of [[38.137,-44.421,.866],[66.977,-47.141,.983],
    [81.613,-27.93,.752],[38.367,-10.739,.899]]) basket(c,S,M,x,z,r);
  for(const [x,z,a] of [[39.14,-46.668,-.384],[55.048,-49.682,.136],[78.714,-13.075,-.573],
    [28.079,-36.024,.547],[75.039,-7.687,-.421]]) standard(c,S,X,M,x,z,1.04,a);
  prayers(c,X,78.666,-9.739,0,6);
  prayers(c,X,47.711,-46.831,0,5);
  cart(c,M,79.176,-36.661,-.539,1);
  c.put('hallRack',78.41,-40.21,-.245,1.053);
  c.put('hallBasin',27.625,-20.67,1.271,1.177);
  c.put('hallWickCandles',26.651,-23.593,.273,.934);
  benchwork(c,M,X,33.611,-14.841,.685);
  bobbins(c,p,M,76.33,-33.652,.021);
  bobbins(c,p,M,64.613,-7.248,-.178);
  for(const [x,z,r] of [[71.342,-9.866,.698],[33.843,-38.18,.811],[80.294,-32.115,.636],
    [29.724,-19.036,.681],[43.247,-9.357,.722]]) hank(M.child([x,y,z],x*.62),r);
}

// The rope is turned through the hairpin across two wall-sized sheaves.
// Their bearing pins go through the posts and the outer plates, not the rail.
export function pulleyFrame(c,p,S,X,M,x,z,yaw) {
  const F=M.child([x,p.y,z],yaw), h=5.918;
  F.box([0,.341,0],[9.551,.278,2.174],oak);
  F.box([0,6.152,-.673],[9.633,.447,.544],oak,0,.043);
  c.solid(x,z,4.755,1.242,yaw);
  for(const t of sides) {
    const U=F.child([t*3.932,0,0]);
    const [a,y,d]=U.world([0,.175,0]);
    S.block(a,y,d,1.542,.344,2.641,yaw,.598,{b:.056});
    U.box([0,3.339,-.677],[.572,6.07,.644],oak);
    U.beam([0,.436,1.043],[0,3.033,-.584],.372,.336,oak);
    U.beam([0,4.546,-.668],[-t*1.847,6.17,-.665],.254,.231,oak);
    for(const b of [1.034,3.013,5.821,6.333]) {
      U.box([0,b,-.679],[.622,.149,.741],iron);
      U.rod([-.389,b,-.684],[.389,b,-.684],.057,bronze,8);
    }
    const B=U.child([-t*.554,3.914,.391]);
    U.box([-t*.487,3.924,-.633],[1.563,.469,.704],tar);
    B.rod([0,0,-1.476],[0,0,.53],.215,steel,18);
    sheave(B,1.327,t<0?bronze:iron);
    links(S,U.world([0,.509,1.026]),U.world([0,3.024,-.662]),.49,.148);
    const [u,,v]=U.world([0,0,1.482]);
    prayers(c,X,u,v,yaw,6,1.848);
    X.candle(...U.world([.353,6.376,-.681]),.124,.518);
  }
  for(const dy of [1.192,-1.193]) {
    ease(F,[-3.37,3.914+dy,.393],[3.37,3.914+dy,.393],dy>0?.166:.633,.116);
  }
  for(let j=-2;j<=2;j++) {
    const r=.419+sin(j)*.163;
    const B=F.child([j*1.341,.507,0],j*.417);
    for(let i=0;i<4;i++) B.ring([0,i*.113,0],r+.02*i,.064,tar,[H,0,0],21,5);
  }
}

function western(c,p,S,X,M) {
  pulleyFrame(c,p,S,X,M,-126,-114.469,0);
  standard(c,S,X,M,-142.74,-101.316,1.211,1.707);
  prayers(c,X,-142.554,-96.362,1.51);
  basket(c,S,M,-136.239,-86.117,.719);
  basket(c,S,M,-112.153,-90.114,.873);
  capstan(M.child([-141.277,p.y,-93.092],.072),.232);
  c.solid(-141.277,-93.092,1.057,1.057);
  c.put('hallBarrel',-116.086,-84.917,.277,1.043);
  c.put('hallBarrel',-117.472,-84.728,.153,.864);
  cord(M,[[-122,p.y+.077,-80],[-131.718,p.y+.074,-84.571],[-138.764,p.y+.068,-91.723],
    [-141.162,p.y+.953,-92.69],[-141.691,p.y+1.047,-93.058],[-141.364,p.y+.967,-93.476],
    [-135.459,p.y+.08,-102.518],[-130.853,p.y+.085,-109.213],[-129.341,p.y+.068,-113.128]],.083);
  hank(M.child([-138.931,p.y,-104.423]),.66);
  c.mark('grit',-141.371,-99.381,3.641);
}

// Three heavy blocks run on the north side of the vault. The brake
// beneath the middle one feeds a small cart at the back of the landing.
function landing(c,p,S,X,M) {
  const id='landing tackle', hang=c.area(id), y=p.y, h=y+7.434;
  const A=forge(c,hang.S,id);
  c.calm.add(id);
  crown(c,hang.S,hang.X,[-98,y+8.716,-214.699],1.924,y+11.355,y+21.75,
    {main:.243,thin:.133,k:1.156,turn:.856});
  c.halo(-98,9.628,-214.699,4.865);
  c.lamp(-98,9.537,-214.699,5.211,0xffd5a6,15.381);
  for(const x of [-111,-98,-85]) {
    const b=A.child([x,h,-227.441]);
    block(b,1.114);
    // Lash the vertical timbers to each shaft in the same two places.
    for(const t of sides) {
      b.rod([-.451,t*.983,-.589],[0,t*.983,.633],.087,iron,8);
      b.rod([.494,t*.983,-.571],[0,t*.983,.633],.087,iron,8);
    }
    if(x<-85) {
      for(const t of sides) ease(A,[x,h+.963*t,-225.643],[x+13,h+.963*t,-225.643],
        t>0?.652:1.471,.102,t>0?tar:flax);
      links(hang.S,[x,y+4.693,-201.2],[x+13,y+4.754,-201.2],.786,.228);
    }
    shelf(c,S,X,M.child([x,y,-202.674],PI),3.191,5.056,1.147,7);
  }
  const n=c.w.g.children.length;
  A.flush();
  for(const m of c.w.g.children.slice(n)) m.castShadow=false;
  closeArea(c,id);
  // The handwheel and the loose tail stay on the west side of the turn.
  capstan(M.child([-105.387,y,-221.278],.218),.637);
  c.solid(-105.387,-221.278,1.021,1.043,.218);
  cord(M,[[-99.04,h,-225.641],[-99.499,y+3.74,-224.448],[-100.31,y+.159,-223.715],
    [-102.258,y+.089,-223.038],[-104.548,y+.072,-222.54],[-105.163,y+.862,-221.637],
    [-105.69,y+1.022,-221.442],[-105.573,y+.903,-220.943],[-105.617,y+.096,-219.363],
    [-106.179,y+.078,-217.965],[-108.31,y+.074,-218.161]],.086);
  hank(M.child([-108.919,y,-218.45]),.689,1,tar);
  c.mark('grit',-105.659,-219.872,3.141);
  c.put('hallBarrel',-100.211,-229.347,-.764,1.094);
  c.put('hallBarrel',-101.178,-228.721,-.328,.886);
  cart(c,M,-105.692,-229.541,.231,1);
  c.put('hallTithePier',-115.553,-213.916,1.387,.527);
  c.solid(-115.553,-213.916,1.095,1.217,1.387);
  benchwork(c,M,X,-113.049,-208.777,1.167);
  bobbins(c,p,M,-113.137,-211.973,.331);
  bobbins(c,p,M,-106.192,-198.932,-.187);
  c.put('hallRack',-102.377,-198.519,.167,1.113);
  cart(c,M,-80.076,-212.672,-1.366);
  c.mark('dust',-109.17,-207.715,3.819);
  for(const [x,z,r] of [[-106.469,-224.51,.794],[-112.611,-215.752,.874],
    [-94.471,-223.36,.831],[-105.961,-204.716,.738],[-82.676,-217.813,.917],
    [-86.131,-204.442,.733]]) basket(c,S,M,x,z,r);
  for(const [x,z,a] of [[-96.822,-202.781,.252],[-109.719,-225.851,.193],
    [-86.593,-226.38,.167],[-77.557,-220.933,-1.47]]) standard(c,S,X,M,x,z,1.107,a);
  for(const x of [-111,-98,-85]) {
    prayers(c,X,x+.153,-225.982,.153,7);
    prayers(c,X,x-.142,-203.066,-.205,6);
  }
  c.lamp(-90.897,5.942,-217.991,3.271,0xa3c2ff,13.261);
}

export function shops(c,p,S,X,M) {
  if(p.id==='stair-foot') entry(c,p,S,X,M);
  if(p.id==='first-winding') first(c,p,S,X,M);
  if(p.id==='western-winch') western(c,p,S,X,M);
  if(p.id==='west-winder-hall') landing(c,p,S,X,M);
}
