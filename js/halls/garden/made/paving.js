// On the long walks the limestone is bedded in irregular courses. On
// a court the pavers turn to follow the sun. The brass edging, stones
// and joints of a roundel all finish below the room's own instruments.
import { ShapeUtils,Vector2 } from '../../../three.js';
import { angle,at,len,lerp,polar } from '../../hours/kit.js';
import { pick } from '../../sea/made/bench.js';
import { C,S } from '../flora.js';
import { windrow } from './windrow.js';
import { back } from './beds.js';
import { lensGlass } from './passages.js';
import { parterre } from './parterres.js';
import { herbarium } from './herbarium.js';
import { lamplit } from './lamplit.js';
import { stonework } from './stonework.js';

const up=[0,1,0], tau=2*Math.PI;
const lime=0xccc0a4, umber=0x70533c, black=0x41484a;
const wet=k=>['the-cuttings','high-water','grafting-beds','three-signs'].includes(k.folder);
const deep=k=>k.folder==='behind-the-veil';
const cold=id=>id==='broken-glass-s'||id.startsWith('lilac-');
const warm=id=>id==='whole-glass-n'||id.startsWith('amber-');

// Cut a continuous bed, even round the inner edge of a curved walkway.
// Grain is in metres in the drawing so that it turns with a room.
export function paving(k,P) {
  const {id}=k.part;
  const colour=deep(k)?0x697274:wet(k)?0xb9b59d:cold(id)?0xbfbcd0:warm(id)?0xdac29e:0xd6cbb2;
  if(id==='root-walk')return back(k);
  const finish=id==='lower-lens'?'lens':id==='wet-walk'||id==='spill-step'?'washed':'paving';
  const [mat,ink]=k.paint(finish,colour), L=k.lot(mat);
  const coords=P.map(([x,z])=>new Vector2(x,z));
  const V=P.map(p=>L.v(k.v(p,0),up,ink,.91,p[0],p[1]));
  for (const [a,b,c] of ShapeUtils.triangulateShape(coords,[])) L.t(V[c],V[b],V[a]);
  const court=courts[k.part.id];
  if(court)terrace(k,[k.part.x,k.part.z],...court);
  parterre(k);
  herbarium(k);
  lamplit(k);
  stonework(k);
}

export function ashlar(k,b,a,pos,start,end,y,tiles,i) {
  const w=b.w, d=(end-start)*.5, p=pos(start+d);
  const stone=tiles[i%tiles.length];
  // Large dressed slabs take the parapet. A darker strip drains
  // back to the open joint every few flags.
  k.box(p,2*d,w*2,y-.28,.273,k.paint('paving',stone,.91),a);
  for(const s of S) {
    const slab=(v,width,colour,h)=>k.box(at(p,a,0,s*(w-v)),2*d-.024,width,y-.09,.09+h,colour,a);
    slab(.49,.94,k.paint('flags',stone,.83),.004);
    if(w<2.7)continue;
    slab(1.18,.42,k.paint('mosaic',deep(k)?0x25333b:0x47564f),.001);
    slab(1.342,.053,k.paint('inlay',C.bronze),.004);
    if(i%2===0)for(let j=-2;j<=2;j++) {
      k.box(at(p,a,j*.136,s*(w-1.155)),.066,.25,y+.001,.004,C.ink,a+.19);
    }
  }
}

// The clear circles are a property of the drawing. The two hunters'
// floors are unmarked, with pale joints and all detail beyond the
// danger area. No painted rays in the Trap or flowers in the Warrant.
// radius, average course depth, field stone, border stone, border width
const courts={
  'heliotrope-court':[22.35,1.85,0xd3c7ae,0x98998b,1.12],
  'twin-basin-court':[18.94,1.34,0xd4c8a6,0x526763,1.08],
  'grafter-court':[23.6,1.57,0xa8ab95,0x5d5d50,1.38],
  'umbel-court':[23.6,2.28,0xd7c9b1,0x998c76,1.32],
  'lantern-riddle-court':[18.03,1.19,0x9b9c94,0x3b4548,1.07],
};

function terrace(k,p,r,course,field,border,w) {
  const {id}=k.part, quiet=id==='heliotrope-court'||id==='umbel-court';
  const A=r-w;
  const band=(R,width,c)=>k.ring(p,R,width,.016,.004,c,0,360,144);
  setts(k,p,r,A,field,border,course,64,0,true,quiet);
  band(A+.07,.137,quiet?k.paint('mosaic',0x797667):C.copper);
  band(r,.096,quiet?k.paint('mosaic',0x948977):C.bronze);
  if(quiet)return;
  if(id==='twin-basin-court') {
    // A string of pale and violet tesserae on either side of the join.
    for(let i=0;i<128;i++) {
      const t=i*360/128;
      k.box(polar(p,A+w*.5,t),.23,.23,.014,.005,k.paint('mosaic',i%2?0xe4cfaa:0x887e91),t*Math.PI/180+.7854);
    }
    band(15.43,.08,C.copper);
  } else if(id==='grafter-court') {
    for(const d of [-1,1]) {
      const points=Array.from({length:361},(_,i)=>[0,.1].map(v=>{
        const R=A+w*.5-.05+v+.338*d*Math.sin(tau*i/30);
        return k.v(polar(p,R,i),d<0?.019:.022);
      }));
      k.sheet(points,k.paint('mosaic',d<0?0xac9d77:0xd0c3ad));
    }
  } else {
    // Three dark beds hold the engraved numbers of the three cases.
    for(const t of [0,90,270]){
      const q=polar(p,16.67,t);
      k.drum(q,1.71,.014,.004,k.paint('mosaic',0x3d4d50),36);
      k.ring(q,1.65,.07,.019,.004,C.brass,0,360,36);
    }
    band(14.06,1.23,k.paint('mosaic',0x566468));
    for(let i=0;i<72;i++) {
      const t=i*5;
      k.ring(p,13.57,.22,.022,.003,C.bronze,t,t+3.2,4);
    }
  }
}

export function balustrade(k,l,r,boss,floor) {
  const d=len(l,r),a=angle(l,r);
  if(d<.12)return;
  const q=floor??(()=>0),h=boss?.735:1.063,lower=q(l),upper=q(r);
  const stem=k.part.id==='the-stem';
  const stone=stem?0x427568:k.palette.pale,cap=stem?0x81a579:k.palette.marble;
  const course=(w,y,H,c)=>k.rake(l,r,w,lower+y,upper+y,H,c);
  course(.58,floor?-1.12:-.23,floor?1.29:.4,stone);
  if(floor) course(.621,-.76,.127,C.copper);
  course(.64,.105,.09,cap);
  course(.39,h-.218,.109,C.copper);
  course(.52,h-.136,.136,cap);
  if(d<.55)return;
  if(!floor)windrow(k,l,r);
  if(k.part.id==='upper-lens')lensGlass(k,l,r);
  const n=Math.max(1,Math.round(d/5.14)),count=Math.max(1,Math.round(d/n/.89));
  const turned=k.paint('stone',stone,.89);
  for(let j=0;j<=n;j++){
    const p=lerp(l,r,(.24+(d-.48)*j/n)/d),y=q(p);
    k.box(p,.46,.5,y+.12,h-.099,stone,a);
    k.box(p,.56,.59,y+h-.079,.109,C.bronze,a);
    k.box(p,.605,.635,y+h+.024,.107,cap,a);
    if(d>2.2 && !boss)k.drum(p,.19,y+h+.131,.107,C.brass,8,.114,a);
    if(j===n)break;
    for(let i=1;i<count;i++) {
      const v=lerp(l,r,(.24+(d-.48)*(j+i/count)/n)/d);
      const rise=h-.39;
      k.lathe(v,q(v)+.18,[[.155,0],[.154,.15*rise],[.082,.225*rise],[.086,.46*rise],
        [.145,.68*rise],[.109,.813*rise],[.158,rise+.031]],turned,{a,n:6});
    }
  }
}

// Cut each sector with a real gap. A grout bed below collects dirt.
// At the rim a run of keys alternates with the pale stones.
function setts(k,p,r,a,field,border,depth,stones,turn,solid,quiet=false) {
  k.drum(p,r,.006,.004,k.paint('mosaic',quiet?0x988e79:0x504a3f),144);
  const courses=Math.max(3,Math.round(a/depth));
  for(let j=0;j<=courses;j++) {
    const w=a/courses, R=j===courses?a:j*w, edge=j===courses?r:R+w;
    const count=j===courses?stones:Math.max(8,4*Math.round((R+edge)*Math.PI/(5.6*depth)));
    const div=Math.max(2,Math.ceil(116/count));
    for(let i=0;i<count;i++) {
      const t=turn+(i+(j%2)*.41)*360/count, gap=1.17/edge;
      const points=Array.from({length:div+1},(_,u)=>{
        const b=t+gap+(360/count-2*gap)*u/div;
        return [R+.011,edge-.013].map(D=>k.v(polar(p,D,b),.013));
      });
      const key=j===courses && (solid || i%2);
      const mottled=!quiet && j!==0 && (i*7+j*5)%11===0;
      const c=key ? border : mottled ? 0xb1a787 : field;
      const tone=quiet ? .85+pick(i,j,p[0])*.122 : .78+pick(i,j,p[0])*.275;
      k.sheet(points,k.paint('mosaic',c,tone),{along:true});
    }
  }
}

// Radiating limestone setts, drilled and bound with pairs of twisted
// brass stems. The two dark stones at the quay are the first eclipse
// emblem. Farther in, the low beds have green porphyry and the upper
// terraces have shell and copper.
export function roundel(k,p,r,degs,petals) {
  const {id}=k.part, quay=id==='eclipse-quay', court=id===k.c.lay.visit.main;
  const green=wet(k), dark=green?0x485951:cold(id)?0x5f5872:warm(id)?0x7e5434:0x6f6251;
  const antique=green?0xa39370:cold(id)?0xa79eaf:0xb68a50;
  const alabaster=green?0xbdbda9:cold(id)?0xc3bed2:warm(id)?0xd6b889:lime;
  const stone=(ink,tone=1)=>k.paint('mosaic',ink,tone);
  const metal=(ink=antique)=>k.paint('inlay',ink);
  const band=(R,w,c,y=.019)=>k.ring(p,R,w,y-.004,.004,c,0,360,96);
  const n=quay?16:court?24:petals;
  const ornate=quay||court||id.includes('glass');
  const turn=degs+pick(p[0],p[1])*3;
  const step=360/n;
  const depth=Math.min(1.61,r*.152), a=r-depth;

  setts(k,p,r,a,alabaster,dark,1.33,n*2,turn,ornate);
  band(r+.063,.16,metal(umber));
  band(r-.091,.048,metal(C.brass));
  band(a+.152,.18,metal());
  band(a-.126,.051,stone(black));
  const bead=(D,R,w,colour,t,y=.022)=>{
    const q=polar(p,D,t);
    k.ring(q,R,w,y-.004,.004,colour,0,360,16);
  };
  const line=(D,span,height,w,ink,t,phase,y)=>{
    const points=Array.from({length:13},(_,u)=>{
      const theta=t+u*span/12, off=height*Math.sin(u*tau/12+phase);
      return [-.5,.5].map(s=>k.v(polar(p,D+off+w*s,theta),y));
    });
    k.sheet(points,ink,{along:true});
  };
  const mid=a+depth*.5;
  for(let j=0;j<n;j++){
    const t=turn+j*step;
    if(ornate){
      line(mid,step,depth*.254,.063,metal(),t,0,.021);
      line(mid,step,depth*.254,.061,metal(C.brass),t,Math.PI,.023);
      for(const s of [.25,.75])bead(mid,.124,.077,stone(0xe0cdae),t+step*s);
    } else {
      const R=Math.min(.178,depth*.181);
      bead(mid,R,R*.47,metal(C.brass),t+.25*step);
      if(j%3===0)bead(mid,R+.077,.03,metal(),t+.25*step);
    }
  }
  if(!ornate)return;
  if(id==='hothouse-court')return boilerLid(k,p);
  if(id==='gold-flower-court')return altarInlay(k,p);
  // Paired crescents worked into a small piece of greenstone. Keep
  // the limestone between the border and medallion quiet for play.
  const size=Math.min(3.08,r*.365);
  band(size+.052,.179,metal(umber));
  band(size-.04,.049,metal(C.brass),.022);
  band(size-.247,.051,stone(black));
  for(const s of S){
    const t=quay?Math.PI/2:0, R=size*.302, q=at(p,t,s*size*.363);
    const ink=metal(s<0?C.brass:0xb8b4ac);
    k.drum(q,R,.016,.004,stone(s<0?0x5e503c:0x414851),36);
    k.ring(q,R+.039,.053,.021,.004,ink,0,360,40);
    const points=Array.from({length:21},(_,j)=>{
      const z=(j/10-1)*.973, x=Math.sqrt(1-z*z);
      return [.45,.99].map(w=>k.v(at(q,t,s*x*R*w,z*R),.026));
    });
    k.sheet(points,ink,{flip:s<0});
    for(let j=-6;j<=6;j++){
      const u=t+j*.22;
      k.bar(at(q,u,s*(R+.098)),at(q,u,s*(R+.097+size*(j%2?.074:.116))),.041,.017,.005,ink);
    }
  }
}

// The hot house has an iron inspection cover, with slotted quadrants
// like the long grilles either side of the hall. All are flush.
function boilerLid(k,p) {
  const iron=k.paint('inlay',0x645044),slot=k.paint('mosaic',0x36393b);
  k.drum(p,3.21,.015,.004,iron,80);
  for(const [r,w,c] of [[3.53,.31,0x807157],[3.27,.19,0xb08d60],[2.86,.07,0xedbd7f],
    [1.33,.17,0xb78b55],[1.08,.056,0xedbd7f]])k.ring(p,r,w,.019,.004,k.paint('inlay',c),0,360,84);
  for(let j=0;j<8;j++) {
    const a=j*Math.PI/4;
    for(let i=-2;i<=2;i++) {
      const t=a+i*.129;
      k.box(at(p,t,2.067),1.181,.144,.021,.006,slot,t);
    }
    for(const r of [3.18,1.21])
      k.drum(at(p,a+Math.PI/8,r),.085,.024,.006,C.copper,8);
    k.box(at(p,a,.568),.727,.135,.021,.005,C.bronze,a);
  }
  k.drum(p,.33,.02,.012,C.brass,8);
}

// The collector itself stands at the rim. Its twelve leaves are cut
// into the marble round the altar, beyond its square bronze foot.
function altarInlay(k,p) {
  const plinth=k.paint('mosaic',0x62574c),bronze=k.paint('inlay',0xb08453);
  for(const r of [3.89,7.64])k.ring(p,r,.164,.015,.004,plinth,0,360,88);
  for(let j=0;j<12;j++) {
    const a=j*Math.PI/6;
    for(const s of S){
      const leaf=Array.from({length:23},(_,i)=>{
        const t=i/22,r=3.97+3.43*t,w=.983*Math.sin(Math.PI*t)**.79;
        return [0,.191].map(d=>k.v(at(p,a,r,s*(w+d)),.021));
      });
      k.sheet(leaf,j%2?bronze:plinth,{flip:s>0});
    }
    k.box(at(p,a,5.53),2.53,.065,.018,.006,bronze,a);
    k.box(at(p,a,6.76),.247,.247,.025,.006,C.brass,a+Math.PI*.25);
  }
}
