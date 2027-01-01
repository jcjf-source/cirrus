// The Borrower's collateral. Each surrendered watch has stopped at
// a different hour. Brass chits pair the watches with their receipts.
import { H, at, rad, solid, rod, hoop, weight } from './kit.js';
import { sides } from './west-arcades.js';
import { archive } from './west-register.js';

const {wood,heartwood:trim,paper}=H;

// Smaller faces do not need the full relief of a tower dial.
export function watch(k,p,y,r,a) {
  const disc=(R,d,n,c)=>{
    const circle=Array.from({length:n},(_,i)=>{
      const t=2*i*Math.PI/n;
      return [r*R*Math.sin(t),y+r*R*Math.cos(t)];
    });
    k.section(p,a,circle,r*d,c);
  };
  disc(.91,.102,16,H.marble);
  k.record(p,r*1.82,r*.102,y-r*.91,r*1.82,a,H.marble,'dial');
  hoop(k,p,y,r,.125*r,r*.21,H.brass,a,0,360,16);
  // The hour indices and the inner ring are flush with the enamel.
  const mark=(l,b,t,w,col)=>{
    const corner=(v,R)=>{
      const [x,z]=at(p,a,r*R*Math.sin(rad(v)),.054*r);
      return [x,k.y+y+r*R*Math.cos(rad(v)),z];
    };
    k.batch.face([corner(t,b),corner(t,l),corner(t+w,l),corner(t+w,b)],col,1,'smooth');
  };
  for(let i=0;i<24;i++)mark(.593,.62,i*15,15,H.bronze);
  for(let i=0;i<12;i++){
    const major=i%3===0,d=major?4.78:2.65;
    mark(major?.638:.701,.834,30*i-d,2*d,H.ink);
  }
  const t=rad(51+Math.round(Math.sin(8*p[0]+13*p[1]+7*y)*53));
  for(const [v,l,w] of [[t-2.038,.488,.08],[t,.713,.046]]){
    const pt=u=>at(p,a,u*r*Math.sin(v),.077*r);
    rod(k,pt(-.122),pt(l),y-.122*r*Math.cos(v),y+l*r*Math.cos(v),w*r,H.dark,.043*r);
  }
  disc(.103,.226,7,H.brass);
}

// Follow the chain from the pocket-watch stand to the brass seal.
function chit(k,p,a,j) {
  const u=at(p,a,0,.962),b=a+j*.147;
  const q=at(u,b,.256,.138);
  k.box(u,.793,.421,1.871,.017,paper,b);
  k.box(u,.055,.44,1.887,.017,H.bronze,b);
  k.drum(q,.136,1.889,.041,H.copper,10,.131,b);
  k.drum(q,.094,1.93,.022,H.brass,8,.098,b);
  k.box(q,.114,.022,1.951,.011,H.bronze,b+.55);
  const eye=at(q,b,.093,-.083);
  let prev=at(p,a,.53,j%2?.37:-.121);
  for(let i=1;i<=8;i++){
    const t=i/8;
    const next=at(p,a,.388+.371*Math.sin(t*3.513+.421),.954*t+(j%2?.37:-.121)*(1-t));
    rod(k,prev,next,i===1?1.976:1.904,1.904,.039,i%2?H.gold:H.brass);
    prev=next;
  }
  rod(k,prev,eye,1.904,1.924,.044,H.brass);
}

export function watches(k,p,a) {
  k.box(p,9.44,2.73,0,1.66,trim,a);
  k.box(p,9.82,2.92,1.64,.23,wood,a);
  k.box(p,9.853,2.953,1.695,.064,H.brass,a);
  solid(k,p,9.86,2.98,a);
  archive(k,at(p,a,0,1.43),a,.24,8.97,1.15,9,2);
  for(let j=-2;j<=2;j++) {
    const q=at(p,a,j*1.77,j%2?.06:-.44),r=.79-.057*(j+2);
    k.box(q,1.29,.68,1.85,.31,H.brass,a);
    watch(k,q,2.04+r,r,a);
    hoop(k,q,2.134+2*r,.186,.067,.11,H.brass,a,0,360,9);
    k.box(q,1.328,.717,1.947,.122,H.bronze,a);
    chit(k,at(p,a,j*1.77),a,j);
  }
}

// The watch cabinets repeat the bay grid, including one deep shelf
// for each row of pocket watches, below an open transom.
export function cabinet(k,p,a) {
  k.box(p,7.6,1.92,0,8.48,trim,a);
  k.box(at(p,a,0,.99),7.16,.19,.33,7.73,H.ink,a);
  solid(k,at(p,a,0,.39),7.68,2.81,a);
  for(const s of sides){
    k.box(at(p,a,s*3.57,1.3),.28,.94,.27,7.81,wood,a);
    k.box(at(p,a,s*3.57,1.78),.127,.041,.284,7.872,H.brass,a);
    const q=at(p,a,s*3.796);
    k.box(q,.035,1.565,.389,7.534,H.bronze,a);
    k.box(q,.054,1.481,.462,7.387,wood,a);
    for(let j=0;j<3;j++) k.box(q,.068,1.211,.764+2.346*j,2.095,trim,a);
  }
  k.box(at(p,a,0,.397),7.674,2.79,.06,.295,wood,a);
  for(let j=0;j<4;j++){
    const y=.37+1.91*j;
    k.box(at(p,a,0,1.34),7.14,.91,y,.17,wood,a);
    k.box(at(p,a,0,1.788),7.137,.059,y+.064,.083,H.brass,a);
    for(let i=-2;i<=2;i++){
      const r=.54+.054*((j+i+2)%3),m=at(p,a,i*1.366,1.41);
      k.box(m,.73,.39,y+.15,.16,H.brass,a);
      watch(k,m,y+.26+r,r,a);
      hoop(k,m,y+.35+2*r,.179,.062,.1,H.brass,a,0,360,10);
    }
  }
  k.box(at(p,a,0,.43),7.83,2.86,8.17,.38,wood,a);
  k.box(at(p,a,0,.43),7.91,2.94,8.274,.069,H.brass,a);
  k.box(at(p,a,0,.43),8.1,3.06,8.55,.19,H.marble,a);
}

// Three panes held in the grooves of the longcase. The glass stays
// open at the back, against the raised timber panels.
function panes(k,pt,h) {
  const layer=k.layer;
  k.layer='crystal';
  const edge=(x,z,y)=>{
    const [u,v]=pt(x,z);
    return [u,k.y+y,v];
  };
  for(const [x,z,u,v] of [[-1.558,-1.071,-1.558,1.08],[-1.558,1.08,1.558,1.08],
      [1.558,1.08,1.558,-1.071]]){
    k.batch.face([edge(x,z,1.111),edge(u,v,1.111),edge(u,v,h-.402),edge(x,z,h-.402)],H.glass);
  }
  k.layer=layer;
}

// Watch presses fitted between the columns in Collateral Hall. The
// plinth clears both column bases. The arched back sits behind the
// reveal. The timber cornice stops below the low edge of the vault.
export function press(k,p,a,spring,lot) {
  const pt=(u=0,v=0)=>at(p,a,u,v);
  const arc=Array.from({length:17},(_,i)=>{
    const t=Math.PI*i/16;
    return [3.27*Math.cos(t),spring+3.27*Math.sin(t)];
  });
  k.section(pt(0,-.827),a,[[-3.27,0],[3.27,0],...arc],.603,H.stone);
  k.box(pt(0,-.442),5.026,.373,.24,8.96,trim,a);
  k.box(pt(0,.24),5.141,1.77,0,.347,wood,a);
  solid(k,pt(0,.04),5.186,2.342,a);
  for(const s of sides){
    const centre=pt(2.362*s,.294);
    k.box(centre,.289,1.38,.32,8.966,wood,a);
    k.box(pt(2.362*s,.993),.115,.062,.46,8.68,H.brass,a);
    k.box(pt(2.362*s,.29),.37,1.55,8.81,.296,trim,a);
  }
  k.box(pt(0,.202),4.674,1.119,.34,1.574,trim,a);
  archive(k,pt(0,.771),a,.506,4.43,1.28,4,2);
  for(let i=0;i<=4;i++){
    const y=1.91+1.738*i;
    k.box(pt(0,.374),4.721,1.372,y,.132,wood,a);
    k.box(pt(0,1.067),4.729,.032,y+.049,.037,H.brass,a);
    if(i===4)break;
    const n=(i+lot)%3===0?3:4;
    for(let j=0;j<n;j++){
      if(5*i+j===lot%9)continue;
      const r=(n===3?.548:.436)+.031*Math.sin(13*lot+6*j+i);
      const q=pt((j-(n-1)/2)*4.2/n,.534+.072*Math.cos(i+lot*j));
      k.box(q,1.22*r,.477,y+.129,.172,H.bronze,a);
      watch(k,q,y+.267+r,r,a);
      hoop(k,q,y+.331+2*r,.136,.044,.091,H.brass,a,0,360,10);
    }
  }
  for(const [h,w,d,c] of [[9,5.17,.154,wood],[9.154,5.23,.096,H.brass],[9.25,5.287,.223,trim]])
    k.box(pt(0,.286),w,1.81,h,d,c,a);
  k.box(pt(0,.904),1.765,.529,9.461,.24,wood,a);
  k.box(pt(0,1.178),1.384,.042,9.486,.186,H.brass,a);
  for(let j=0;j<=lot;j++)k.box(pt(.19*(j-lot/2),1.202),.061,.012,9.512,.135,H.ink,a);
}

// Raised bonnet over each dial, with an arched gilt fillet that
// continues round to the back of the case.
export function stopped(k,p,a,h=9) {
  const pt=(x=0,z=0)=>at(p,a,x,z);
  for(const [b,t,c] of [[0,.33,H.iron],[.33,.67,wood],[1,.13,H.brass]])
    k.box(p,3.62,2.58,b,t,c,a);
  // The cornice returns behind the dial to expose its lower rim.
  for(const [b,t,c] of [[h-.42,.31,H.bronze],[h-.11,.16,H.brass]]){
    k.box(pt(0,-.258),3.62,2.064,b,t,c,a);
    for(const s of sides)k.box(pt(1.509*s,1.032),.602,.516,b,t,c,a);
  }
  k.box(pt(0,-1.14),3.31,.25,.22,h-.42,trim,a);
  solid(k,p,3.71,2.68,a);
  for(const s of sides) {
    for(const t of sides)k.box(pt(s*1.56,t*1.08),.23,.26,1,h-1.44,H.brass,a);
    k.box(pt(s*1.31,1.112),.071,.088,1,h-1.28,H.bronze,a);
    // The brass spandrel overlaps both the head and the stile.
    k.section(pt(0,1.096),a,[[1.491*s,h-.397],[1.491*s,h-1.614],
      [.848*s,h-.791],[.809*s,h-.397]],.154,H.bronze);
    for(const y of [1.12,h-.785])
      k.box(pt(1.56*s,1.086),.359,.341,y,.39,H.bronze,a);
    k.box(pt(.867*s,-1.263),1.255,.061,1.51,h-2.336,H.bronze,a);
    k.box(pt(.867*s,-1.263),1.091,.098,1.626,h-2.541,wood,a);
  }
  k.box(pt(0,1.282),3.18,.054,.468,.413,trim,a);
  k.section(pt(0,1.309),a,[[-.723,.686],[0,.461],[.723,.686],[0,.889]],.051,H.brass);
  panes(k,pt,h);
  weight(k,p,h-.47,h-2.86,.98,a);
  const hood=pt(0,-.194);
  const top=Array.from({length:13},(_,j)=>[1.536*Math.sin(rad(j*15-90)),
    h+.58+1.536*Math.cos(rad(j*15-90))]);
  k.section(hood,a,[[-1.536,h],...top,[1.536,h]],2.061,wood);
  hoop(k,hood,h+.58,1.561,.123,2.149,H.brass,a,-90,90,12);
  for(const s of sides)k.box(pt(s*1.504,-.194),.115,2.141,h,.586,H.brass,a);
  watch(k,pt(0,.91),h+.58,1.31,a);
}
