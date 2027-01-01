// The gardens across the lily ponds. Wall, barrel roof and glazing use
// the same bay lines, including the wider spacing at the outside of a bend.
import { angle, at, len, lerp } from '../../hours/kit.js';
import { C, S, root, sprays } from '../flora.js';
import { path, upright } from './metalwork.js';
import { effigy } from './effigies.js';
import { solarLens } from './heliostats.js';
import { bower, cupola, ridge, vent } from './rooflines.js';
import { pick } from '../../sea/made/bench.js';

const {sin,cos,PI,min,max}=Math;
const brass=C.bronze, iron=C.iron, chalk=0xd7c9a8;
const warm=0xffc477, cool=0xa39bda;
const rod=(k,P,r,c)=>k.tube(P,r,k.paint('metal',c),{n:5,cap:false});

// The shafts come forward of the back wall. Two smaller orders run up
// the reveal and turn inward over the paired windows.
function pillar(k,p,a,y,top,dark,major) {
  const size=major?1.17:1, h=top-y;
  const shade=dark?0x4a4954:0x887c67;
  k.box(p,2.04*size,2.48,y,.49,shade,a);
  k.box(p,1.95*size,2.37,y+.47,.24,chalk,a);
  k.box(p,1.31*size,1.65,y+.69,h-.87,dark?0x33343d:C.stone,a);
  const v=at(p,a,0,.76);
  k.lathe(v,y,[[.71,.69],[.69,1],[.5,1.19],[.45,h-1.13],[.53,h-.94],[.75,h-.61],[.78,h-.44]],
    k.paint('stone',dark?0x878487:chalk),{a,n:12,flute:.06,lobes:6});
  for(const s of S) {
    const side=at(p,a,s*.678*size,.58);
    k.lathe(side,y,[[.253,.69],[.254,1],[.172,1.25],[.173,h-.99],[.29,h-.49]],
      k.paint('stone',shade),{a,n:7});
  }
  for(const [r,Y] of [[.59,1.09],[.538,h-1.1],[.783,h-.62]])
    k.drum(v,r,y+Y,.087,brass,10);
  k.box(p,1.94*size,2.7,top-.44,.27,shade,a);
  k.box(p,2.11*size,2.86,top-.17,.17,chalk,a);
  k.box(at(p,a,0,1.37),1.24,.18,top-.397,.124,brass,a);
}

function tracery(k,p,a,r,y,spring,rise,colour) {
  const v=upright(k,p,a),n=12;
  const crown=(t,R=r)=>v(R*sin(t),spring+rise*cos(t));
  // The far face of the vault is glass in a dark lead surround.
  const fan=path(n,t=>crown((t-.5)*PI));
  const pane=k.paint('sash',colour);
  k.polygon([v(-r,y),v(r,y),...fan.slice().reverse()],pane);
  rod(k,fan,.136,iron);
  for(let j=-2;j<=2;j++){
    const x=r*j*.332;
    const high=spring+rise*Math.sqrt(1-(x/r)**2);
    rod(k,[v(x,y,.024),v(x,high,.024)],j%2?.064:.105,iron);
  }
  for(const u of [-.66,0,.66]) {
    const m=r*u;
    rod(k,path(10,t=>v(m-r*.317*cos(t*PI),spring-.35+1.51*sin(t*PI),.088)),.08,brass);
    rod(k,path(10,t=>v(m-r*.278*cos(t*PI),spring-1.48+1.75*sin(t*PI),.08)),.075,iron);
  }
  for(const h of [y+.3,spring-.39])k.box(p,r*2.05,.24,h,.15,iron,a);
  for(const s of S)k.box(at(p,a,s*r),.33,.64,y,spring-y,iron,a);
}

// An actual arched opening. Surround stones go all the way to the
// string course, with a second stepped moulding facing the court.
function archivolt(k,p,a,width,y,spring,top,dark) {
  const r=width/2-.63, rise=top-spring-1.02;
  const v=upright(k,p,a);
  const point=(t,dr=0)=>[(r+dr)*sin(t),spring+(rise+dr)*cos(t)];
  const n=14;
  for(let j=0;j<n;j++){
    const t=(j/n-.5)*PI, u=t+PI/n;
    const A=point(t),B=point(u);
    const col=dark?0x4a4650:j%3===1?0xb8af99:0xab9d82;
    k.section(p,a,[A,B,[B[0],top],[A[0],top]],1.43,col);
    k.section(at(p,a,0,.659),a,[A,B,point(u,.61),point(t,.61)],.52,
      dark?0x67606a:j%2?0xd8caaa:0xc8b997);
  }
  for(const s of S)k.box(at(p,a,s*(r+.314)),.644,1.52,spring,top-spring,dark?0x494756:C.stone,a);
  for(const d of [.04,.42,.71]){
    rod(k,path(n,t=>v(...point((t-.5)*PI,d),.931)),d>.7?.092:.069,d>.4?brass:iron);
  }
  k.section(at(p,a,0,1.01),a,[[-.28,top-1.22],[.28,top-1.22],[.51,top+.04],[-.51,top+.04]],.514,dark?0x958b7e:chalk);
  k.box(at(p,a,0,1.3),.25,.089,top-.94,.61,brass,a);
  // Deeply shaded flanks, visible through the arches at oblique angles.
  for(const s of S)k.box(at(p,a,s*(r+.36),-1.67),.46,3.08,y,spring-y,0x554f45,a);
}

function crown(k,q,a,y,H,dark) {
  const h=H-y;
  k.lathe(q,y,[[.48,0],[.57,.3],[.33,.5],[.245,h*.6],[.393,h*.73],[.15,h*.81],[.01,h]],
    k.paint('metal',dark?0x807063:brass),{a,n:8});
}

function barrel(k,L,R,top,h,d,colour,first,last) {
  // Rib feet sit directly on the two eaves. A cap closes the gable
  // whether this arcade is straight, convex or a single return.
  const rib=(q,t,f=0)=>{
    const u=sin((t-.5)*PI),rise=cos((t-.5)*PI);
    return k.v(q(d*(.5+.5*u)+f*u),top+rise*(h+f));
  };
  const roof=f=>path(12,t=>lerp(rib(L,t),rib(R,t),f));
  const panes=k.paint('sash',colour,.64);
  for(let j=0;j<3;j++) {
    const arc=roof(j/3);
    k.sheet([arc,roof((j+1)/3)],panes,{along:true});
    rod(k,arc,j?.108:.194,j?iron:brass);
  }
  if(last)rod(k,roof(1),.192,brass);
  for(let i=0;i<=6;i++)rod(k,[rib(L,i/6,.04),rib(R,i/6,.04)],i===3?.171:.106,iron);
  for(const [q,cap] of [[L,first],[R,last]])if(cap){
    const fan=path(12,t=>rib(q,t));
    k.polygon(fan,panes);
    const pivot=k.v(q(d*.5),top+.07);
    for(let i=2;i<12;i+=2)rod(k,[pivot,fan[i]],.085,iron);
    rod(k,[fan[0],fan[12]],.21,brass);
  }
}

// An ogee and a coloured wheel face the warm gallery across the Sundial.
// The pediment reaches the eave at each end of the same pair of piers.
function chapel(k,p,a,w,top,colour) {
  const r=w*.5, s=top+w*.64, y=top+w*.204;
  const v=upright(k,p,a);
  k.section(p,a,[[-r,top-.05],[0,s],[r,top-.05]],2.04,0x716b68);
  for(const side of S) {
    const P=[v(0,s,1.16),v(side*r,top,1.16)];
    rod(k,P,.31,0xccc4aa);
    rod(k,[v(0,s-.77,1.138),v(side*r*.88,top-.02,1.138)],.116,brass);
  }
  const wheel=(f,R=.192,d=1.15)=>v(w*R*cos(2*PI*f),y+w*R*sin(2*PI*f),d);
  k.polygon(path(24,t=>wheel(t,.193,1.055)).slice(0,-1),k.paint('sash',colour,1.32));
  for(const R of [.054,.186,.22])rod(k,path(24,t=>wheel(t,R)),R>.2?.147:.088,brass);
  for(let i=0;i<8;i++)rod(k,[wheel(i/8,.051),wheel(i/8,.193)],.084,iron);
  crown(k,p,a,s-.31,s+1.75,false);
}

// A woody climber clings to the column, then forks over the glass.
// The long pale fingers reach the black water in front of the steps.
function climber(k,p,a,y,top,pond,wind,dark,large,end) {
  const height=top-y, x=wind, bark=dark?0xafa399:0xe9dfbe;
  const branch=(points,c=bark)=>root(k,p,a,points,c);
  const R=large?1.28:.69, h=t=>y+height*t;
  branch([[0,pond-.32,4.46,R*.62],[-.77*x,y-.39,2.41,R*.84],[0,y+.07,1.61,R*1.16],
    [.91*x,h(.26),1.02,R*.85],[-.32*x,h(.58),1.46,R*.64],[-.74*x,h(.87),1.04,R*.44],
    [.28*x,top+.39,.35,R*.4],[3.61*x,top+.75,-1.45,R*.18],[5.83*x,top+.61,-2.66,.054]]);
  for(const s of S) {
    // Turn the outside roots back into the end of the wall. The toes
    // facing a flight can run all the way down its cheek to the pond.
    const u=s===end?.34*s:s;
    branch([[.87*x,h(.25),1.11,R*.43],[.62*u,h(.1),1.44,R*.39],[1.59*u,y+.23,1.66,R*.36],
      [2.49*u,y+.11,2.13,R*.33],[2.68*u,y-1,2.33,R*.28],[2.98*u,pond+.36,3.32,.18],
      [3.77*u,pond-.14,5.89,.067]],s<0?C.shadow:bark);
    branch([[-.29*x,h(.56),1.53,R*.43],[.84*s,h(.76),1.44,R*.36],
      [1.67*s,h(.86),1.23,R*.28],[3.98*s,top-.33,1.26,.16],
      [5.37*s,top+.27,1.19,.041]]);
    if(!dark || s===x)sprays(k,at(p,a,1.8*s,1.34),top+.028,large?5.53:3.36,a,
      dark?0x8c80b8:s===x?0xc498ed:0x7b739d);
  }
}

export function arcade(k,bays,{base,top,style,pond,seed}) {
  const dark=style==='crypt', west=style==='sun', tall=style==='spire';
  const glass=style==='sun'||style==='iris'||style==='moon'||style==='vine';
  const colour=dark?0x57566f:west?warm:tall?cool:style==='vine'?0x86a899:style==='pergola'?0xddd4ee:0xabb4d8;
  const glassDepth=8.4;
  const lengths=bays.slice(1).map((q,i)=>len(q(0),bays[i](0)));
  const spring=max(base+3.65,top-.97-min(5.68,max(...lengths)*.448));
  const stone=dark?0x413f48:0xaba08a;
  const palmHouse=k.folder==='keep-it-dark'&&seed<2;
  if(style==='lens')solarLens(k,bays,top+.45,seed%2);
  if(palmHouse)cupola(k,bays,top+.57,colour);
  for(const [i,L] of bays.entries()){
    const R=bays[i+1], first=!i, last=i===bays.length-2;
    const a=R?angle(L(0),R(0)):angle(bays[i-1](0),L(0));
    const front=L(0),back=L(glassDepth);
    pillar(k,front,a,base,spring,dark,first||!R);
    k.box(back,1.6,1.83,base,top-base+.17,stone,a);
    if(!R||first||i%2===0){
      const cap=first||!R?3.39:2.34;
      crown(k,front,a,top+.6,top+.6+cap,dark);
      k.box(front,1.31,1.78,top+.58,.404,stone,a);
    }
    if((i+seed)%3===1||style==='vine'&&i%2===0||dark&&first)
      climber(k,front,a,base,top,pond,i%2===0?-1:1,dark,style==='vine'||dark||i===1,first?-1:R?0:1);
    if(!R)break;
    const w=lengths[i], mid=lerp(front,R(0),.5),rear=lerp(back,R(glassDepth),.5);
    archivolt(k,mid,a,w,base,spring,top,dark);
    // A deep reveal and a return at the far eave keep each vault
    // readable from the bridge, even if the end is seen in silhouette.
    const b=angle(back,R(glassDepth)), rw=len(back,R(glassDepth));
    const glow=dark?.48:.8+pick(i,seed)*.39;
    const pointed=tall&&i===Math.floor(lengths.length/2);
    if(style!=='loggia') {
      tracery(k,rear,b,rw*.5-.36,base+.15,spring,top-spring-.24,colour);
      k.bar(back,R(glassDepth),1.34,base,.58,stone);
      k.bar(back,R(glassDepth),.92,top-1.63,1.99,dark?C.ink:0x6a6559);
    } else {
      k.bar(back,R(glassDepth),1.02,base+.68,.31,C.stone);
      k.bar(back,R(glassDepth),1.23,top-.78,1.04,stone);
      for(const d of [.22,.43,.64,.84])k.drum(lerp(back,R(glassDepth),d),.167,base,.79,C.lime,7);
    }
    k.slab([front,R(0),R(glassDepth),back],top-.05,.46,dark?C.ink:0x7c796d);
    for(const [offset,width,h,c] of [[-.066,2.02,.37,stone],[.24,2.56,.19,brass],[.435,2.69,.25,dark?0x66616a:chalk]])
      k.bar(front,R(0),width,top+offset,h,c);
    // Lanterns recessed into the arch pier. They never masquerade
    // as a switch or an exit on the playable side of the water.
    if(i%2===seed%2||dark){
      const point=at(front,a,0,1.56);
      k.box(point,.52,.49,base+2,.97,k.paint('glow',west?0xffc076:dark?0xcfad76:0xc2b6f9,glow),a);
      for(const y of [base+1.92,base+2.96])k.box(at(front,a,0,1.21),.81,1.67,y,.144,iron,a);
    }
    if(glass&&!palmHouse) {
      const h=style==='vine'?6.38:4.69;
      barrel(k,L,R,top+.467,h,glassDepth,colour,first,last);
      const lantern=k.folder==='two-shadows'&&seed===0||
        k.folder==='three-signs'&&seed<2||k.folder==='grafting-beds'&&seed===1;
      if(lantern&&i===Math.floor(lengths.length/2))vent(k,L,R,top+.467,h,colour);
    }
    if(pointed){
      chapel(k,mid,a,w,top+.48,colour);
      ridge(k,L,R,top+.48,glassDepth);
    }
    if(style==='pergola')bower(k,L,R,top+.467,glassDepth,last);
    if(dark) {
      if(seed===0&&(i===0||i===4)||seed===1&&i===2||seed===2&&i===1)
        effigy(k,at(mid,a,0,-2.72),a,w-1.39,base,top-base-1.11);
      // Sheer rock reaches up behind the walls of the sunken vault.
      const height=6+pick(...mid)*7;
      k.lump(k.v(rear,top+height*.44),[rw*.79,height,6.5],i+seed,
        k.paint('stone',0x31333f),{a,detail:3,flat:.79,base:-.56});
    }
  }
}
