// Slips of green marble and warm shell set into the ordinary flagstones.
// These are flat cuts in the deck. They share the paving materials, sit
// below the fallen leaves and require no supports or collision.
import { angle, at, lerp, polar } from '../../hours/kit.js';
import { border } from '../../realms/siting.js';
import { pick } from '../../sea/made/bench.js';
import { S } from '../flora.js';
import { path } from './metalwork.js';

const { PI, sin, min, max, ceil }=Math;
const pine=0x536e61, reed=0x879675, jade=0x67877a, shell=0xe1d8ba, bone=0xc8c6a5;
const bronze=0x956f44, brass=0xc7a565;

// Widths are measured across the curve in metres. Use a different
// stone either side of a midrib without drawing the common edge twice.
function strip(k,P,lo,hi,c,y=.007) {
  const value=(w,t)=>typeof w==='function'?w(t):w;
  const rows=P.map((p,i)=>{
    const a=angle(P[max(0,i-1)],P[min(P.length-1,i+1)]);
    return [hi,lo].map(w=>k.v(at(p,a,0,value(w,i/(P.length-1))),y));
  });
  k.sheet(rows,k.paint(c===bronze||c===brass?'inlay':'mosaic',c),{along:true});
}

function line(k,P,w,c,y=.012) {
  strip(k,P,-w*.5,w*.5,c,y);
}

// Each half of a pressed leaf has its own grain. Hairlines on the large
// specimens continue from the midrib to just inside the scalloped edge.
function leaf(k,p,q,w,bend,colours,veins=0) {
  const axis=angle(p,q);
  const spine=t=>at(lerp(p,q,t),axis,0,bend*sin(t*PI));
  const girth=t=>w*(.016+sin(t*PI)**.89*(.56-.156*t));
  const P=path(veins?20:9,spine);
  for(const s of S){
    strip(k,P,t=>min(0,s*girth(t)),t=>max(0,s*girth(t)),colours[s<0?0:1],.009);
    for(let j=0;j<veins;j++) {
      const t=.07+j*.67/veins;
      const B=path(5,u=>{
        const f=t+.182*u,a=angle(spine(f-.001),spine(f+.001));
        return at(spine(f),a,0,s*girth(f)*.91*sin(u*1.47));
      });
      strip(k,B,t=>-.048*(1-.83*t),t=>.048*(1-.83*t),shell,.013);
    }
  }
  strip(k,P,t=>-.018*w*(1-.88*t),t=>.018*w*(1-.88*t),veins?brass:bone,.015);
}

// Branches alternate up the 118 m Stem. Leave a break in the planted
// margins at each of the two lateral doors, with an uninterrupted rib.
function stem(k,p) {
  const centre=z=>at(p,0,.46*sin(.13*z),z);
  const P=path(96,t=>centre(58.3-116.6*t));
  strip(k,P,t=>-1.14+.65*t,0,pine);
  strip(k,P,0,t=>1.14-.65*t,jade);
  line(k,P,.136,brass,.016);
  for(const s of S) {
    for(const [from,to] of s<0?[[-56,-6.91],[6.91,56]]:[[-56,-41],[-26,56]]) {
      const side=[at(p,0,s*10.56,from),at(p,0,s*10.56,to)];
      line(k,side,2.94,reed,.005);
      line(k,side,2.52,pine,.007);
      line(k,side,1.79,bone,.009);
    }
    for(let i=0;i<9;i++) {
      const z=53-i*12.4+(s<0?-3.9:0);
      const v=pick(i,s);
      const root=centre(z),end=at(p,0,s*(7.9+.8*v),z-7.27-1.16*v);
      const P=path(10,t=>lerp(root,end,t));
      strip(k,P,t=>-.192*(1-.84*t),t=>.192*(1-.84*t),pine,.008);
      leaf(k,lerp(root,end,.17),end,2.29+.73*v,-s*.81,
        i%3===0?[bone,shell]:[jade,reed],3);
    }
  }
}

// Brass joined hoops bed the cloches. There is a short open joint
// between each pair of tapered blocks and a small cramp every third.
function collar(k,p,r,w,start=0,end=360) {
  const n=ceil((end-start)*r/169);
  const arc=(a,b,R,d,c,h)=>k.ring(p,R,d,h-.003,.003,k.paint('mosaic',c),a,b,5);
  for(let i=0;i<n;i++) {
    const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
    arc(a+.16,b-.16,r+w,w,i%3?bone:reed,.007);
    if(i%3===0)arc(a,a+6/r,r+w+.06,w+.12,bronze,.012);
  }
  for(const R of [r,r+w])k.ring(p,R+.081,.162,.011,.004,k.paint('inlay',bronze),start,end,n*5);
}

function warrant(k,id,p) {
  const q=(x,z)=>at(p,0,x,z);
  switch(id) {
    case 'the-stem':return stem(k,p);
    case 'bell-entry-sw':
      for(const s of S) {
        collar(k,q(s*10,11),6.32,1.29);
        leaf(k,q(s*9.2,4.37),q(s*13.7,-11.29),3.65,s*1.72,[reed,bone],5);
      }
      break;
    case 'petal-ridge-se': {
      // Two outsized porcelain leaves lie along the ridge, outside
      // the clear 26 m circle, springing from the existing stocks.
      for(const s of S) {
        leaf(k,q(19*s,9.8),q(12.1*s,-19.4),6.67,2.37*s,[shell,reed],7);
        leaf(k,q(18.9*s,9.6),q(25.3*s,-7.71),3.88,.84*s,[reed,jade],5);
        leaf(k,q(17.8*s,10.7),q(8.31*s,16.52),2.57,.72*s,[bone,shell]);
      }
      // A continuous curve ties the bases of the two leaves together.
      const P=path(44,t=>polar(p,14.61+6.67*(2*t-1)**2,88*t-44));
      line(k,P,1.41,reed,.005);
      line(k,P,.91,bone,.006);
      line(k,P,.105,brass,.007);
      break;
    }
    case 'umbel-switchback':
      for(const s of S) {
        const fan=t=>polar(p,13.63,s*(32+114*t));
        const P=path(36,fan);
        line(k,P,1.61,pine,.005);
        line(k,P,1.09,bone,.007);
        line(k,P,.13,brass,.012);
        for(const i of [0,36]){
          const u=angle(P[i],P[i?35:1]);
          line(k,[at(P[i],u,0,-.96),at(P[i],u,0,.96)],.34,bronze,.014);
        }
        for(const t of [.35,.58,.81]) {
          const D=s*(32+114*t);
          leaf(k,fan(t),polar(p,21.39,D+s*15),2.82,-s*.87,[jade,reed],3);
        }
      }
      break;
    case 'cloche-vault':
      for(const s of S)collar(k,q(-4,8*s),4.98,.72);
      break;
    case 'canopy-ante':
      for(const s of S){
        const start=q(4,-14),end=q(s*13.83,15.67);
        const P=path(32,t=>at(lerp(start,end,t),0,4.63*s*sin(t*PI)));
        line(k,P,1.47,jade,.005);
        line(k,P,.97,bone,.007);
        line(k,P,.12,brass);
        for(const j of [8,16,24])
          leaf(k,P[j],at(P[j],0,5.72*s,4.65),1.97,s*.57,[bone,reed]);
      }
      break;
    case 'umbel-exit-n':
      for(const s of S)collar(k,q(s*14,5),6.18,1.26);
      break;
  }
}

// A graft joint in section. Two tapering tongues share a straight
// diagonal cut and three bands of bronze hold them together.
function splice(k,p,a,L,w) {
  const atX=(x,z)=>at(p,a,x,z);
  const h=w*.5;
  for(const s of S) {
    const P=path(5,t=>atX((t-.5)*L,s*.4*w));
    line(k,P,.21*w,pine,.005);
    line(k,P,.049*w,brass,.008);
    const A=[atX(-1.5*w,-h*.63),atX(L*.5*s,-h*.63),
      atX(L*.5*s,h*.63),atX(1.5*w,h*.63)];
    if(s>0)A.reverse();
    k.polygon(A.map(q=>k.v(q,.007)),k.paint('mosaic',s>0?jade:bone));
  }
  line(k,[atX(-1.5*w,-h*.63),atX(1.5*w,h*.63)],.12,bronze,.009);
  for(const d of [-1,0,1]) {
    const b=1.14*d*w;
    const P=[atX(b+.14,-h*1.16),atX(b-.14,h*1.16)];
    line(k,P,.21*w,bronze,.012);
    line(k,P,.063*w,brass,.015);
  }
}

// The angled tip of this gallery is one long cutting edge. Continue
// the bevel in two colours of stone and let it die out at the actual
// point of the walk. The same brass shank turns into the handle.
function blade(k,p) {
  const pin=at(p,0,0,7.2);
  const P=path(56,t=>at(pin,0,10.66*t*t,-61.82*t));
  const edge=t=>8.14*sin(t*PI)*(.67+.23*t);
  strip(k,P,t=>-edge(t),t=>edge(t)*.33,jade,.006);
  strip(k,P,t=>edge(t)*.33,t=>edge(t)*.55,reed,.006);
  strip(k,P,t=>edge(t)*.55,t=>edge(t)*.74,shell,.006);
  strip(k,P,t=>-.59*(1-t),t=>.59*(1-t),pine,.009);
  line(k,P,.122,brass,.011);
  for(const s of S){
    const handle=path(42,t=>at(pin,0,s*(1.28+3.84*sin(PI*t)),t*32.85));
    line(k,handle,2.5,pine,.005);
    line(k,handle,2.08,reed,.007);
    line(k,handle,.119,brass,.009);
  }
  const disk=(r,c,h)=>k.ring(pin,r,r-.01,h-.003,.003,k.paint('mosaic',c),0,360,56);
  disk(3.61,pine,.012);
  disk(3.39,bone,.014);
  disk(2.86,reed,.016);
  k.ring(pin,1.07,.86,.014,.005,k.paint('inlay',bronze),0,360,24);
  for(let i=0;i<12;i++){
    k.ring(polar(pin,2.06,i*30),.16,.14,.015,.004,k.paint('inlay',brass),0,360,8);
  }
  splice(k,at(pin,0,0,33),0,9.07,1.42);
}

function grafts(k,id,p) {
  const q=(x,z)=>at(p,0,x,z);
  switch(id) {
    case 'second-blade':return blade(k,p);
    case 'pruning-spur-s':
      splice(k,q(2.56,-13.77),.03,26.54,2.4);
      splice(k,q(-.41,14.87),-.071,16,2.29);
      leaf(k,q(7.94,-14.83),q(16.32,-19.73),3.18,.72,[reed,bone],3);
      leaf(k,q(-4.62,15.41),q(-14.32,18.16),3.83,-.66,[jade,reed],3);
      break;
    case 'graft-row-e':
      for(const s of S)splice(k,q(14.39*s,0),PI*.5,39.13,1.84);
      break;
    case 'shears-vault':
      for(const s of S)splice(k,q(5.71*s,0),PI*.5,17.96,.94);
      break;
    case 'sundial-nw-exit': {
      const P=path(42,t=>q(3-9.37*sin(t*PI),12-24*t));
      line(k,P,1.83,jade,.005);
      line(k,P,1.38,bone,.007);
      line(k,P,.113,brass,.009);
      break;
    }
  }
}

// A stone gutter fitted with a removable slotted cover.
function strainer(k,p,a,d) {
  const end=S.map(s=>at(p,a,d*.5*s));
  line(k,end,1.79,bone,.005);
  line(k,end,1.41,bronze,.007);
  line(k,end,1.13,0x44504f,.009);
  const n=ceil(d/.43);
  for(let i=0;i<=n;i++) {
    const q=lerp(...end,i/n);
    line(k,S.map(s=>at(q,a,0,.71*s)),i%7?.12:.19,i%7?bronze:brass,.011);
  }
}

function cuttings(k,id,p) {
  const q=(x,z)=>at(p,0,x,z);
  switch(id) {
    case 'dark-bay-n':
      // One of the two facing copper beds has lost all its slips.
      for(const s of S){
        const P=[q(s*15.46,-8.28),q(s*15.46,7.75)];
        line(k,P,4.57,reed,.005);
        line(k,P,4.16,bronze,.007);
        line(k,P,3.91,0x565344,.008);
        for(let j=0;j<=6;j++){
          const u=lerp(...P,j/6);
          line(k,S.map(v=>at(u,0,2.16*v)),.114,bronze,.011);
          if(s<0||j===6)continue;
          for(const v of S){
            const b=at(u,0,.78*v,1.86);
            leaf(k,b,at(b,0,.58*v,-1.57),.89,-.14*v,[jade,reed],2);
          }
        }
      }
      break;
    case 'trough-landing':
      for(const s of S)strainer(k,q(0,15.73*s),0,23.77);
      break;
    case 'cutting-vault':
      for(const s of S)strainer(k,q(s*5.05,0),PI/2,13.87);
      break;
  }
}

function water(k,id,p) {
  switch(id) {
    case 'basin-vault':
      strainer(k,at(p,0,7.24),PI/2,12.26);
      break;
    case 'spill-step':
      // Match the one leaky bowl. Echo the runoff in three shallow
      // shells of diminishing depth on the washed limestone.
      border(k,{inset:2.9,step:15,size:3.4},(q,a,i)=>{
        if(i!==1)return;
        for(let j=0;j<3;j++){
          const R=7.31+2.43*j;
          const P=path(35,t=>at(q,a,(2*t-1)*R,R*(.14+.86*sin(t*PI)**.78)));
          line(k,P,1.26-.28*j,j?jade:pine,.007);
          line(k,P,.87-.24*j,j===2?bone:shell,.009);
        }
      });
      break;
    case 'grafter-exit-s':
      for(const s of S) {
        const q=at(p,0,14*s,-4);
        collar(k,q,7.55,.92,s>0?128:4,s>0?355:232);
        splice(k,at(q,0,0,11.64),PI*.5,8.7,1.64);
      }
      break;
  }
}

export function herbarium(k) {
  const {id,x,z}=k.part,p=[x,z];
  if(k.folder==='the-warrant')warrant(k,id,p);
  if(k.folder==='grafting-beds')grafts(k,id,p);
  if(k.folder==='the-cuttings')cuttings(k,id,p);
  if(k.folder==='high-water')water(k,id,p);
}
