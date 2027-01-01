// Three small plants in the specimen lanterns and the distant stacks.
import { at, angle, hoop, numeral, rad } from '../../hours/kit.js';
import { gap } from '../../realms/siting.js';
import { C, S, leaf, origin, root } from '../flora.js';
import { loop, path, stud, upright } from './metalwork.js';
import { leaflet } from './leaves.js';

const {sin,cos,PI,abs}=Math;

// Return the same row in either room's local drawing, so that the two
// facing banks of planting can both leave the glass in view.
export function displayRow(lay) {
  const {x,z,id}=lay.at('trident-g-hub'),a=rad(lay.items.get(id).angle||0);
  const row=[-20.35,-7.41,2.57].map(u=>at([x,z],a,u,-26.4));
  return row.some(q=>gap(lay,q)<3.54||lay.shapeOf(...q))?[]:row;
}

// Enamelled wire copies the intaglios at the far end of the hall.
export function specimenBadge(k,p,j,colour) {
  const U=upright(k,p,0,7.54),gold=k.coat(C.brass),light=k.paint('glow',colour,.84);
  const line=(a,b,r=.071,c=gold)=>k.tube([U(...a),U(...b)],r,c,{n:7});
  const petal=(x,y,t,w,h)=>{
    const tip=loop(16,b=>U(x+h*cos(b)*sin(t)+w*sin(b)*cos(t),
      y+h*cos(b)*cos(t)-w*sin(b)*sin(t),.07));
    k.tube(tip,.068,light,{n:6,closed:true});
  };
  hoop(k,p,7.54,2.19,.097,.52,C.brass);
  hoop(k,p,7.54,1.88,.089,.49,C.bronze);
  for(let i=0;i<12;i++){
    const t=i*PI/6;
    stud(k,U(1.98*sin(t),1.98*cos(t),.21),i%3?.067:.113,gold);
  }
  if(j===2){
    for(const s of S) {
      line([-.88*s,-1.63,.092*s],[.88*s,1.63,.092*s],.108,light);
      petal(.785*s,1.21,.52*s,.193,.36);
    }
    for(const h of [-.31,0,.31])line([-.47,h,.199],[.47,h,.199],.092);
  } else {
    line([0,-1.92],[0,.46],.094);
    for(const s of S)petal(.57*s,-.68,.92*s,.263,.69);
    if(j===3){
      for(let i=0;i<8;i++){
        const t=i*PI/4;
        petal(.654*sin(t),.61+.654*cos(t),t,.206,.451);
      }
      stud(k,U(0,.61,.12),.264,k.paint('glow',C.cream,1.23));
    } else {
      for(const s of S)petal(.58*s,.52,.82*s,.36,.816);
      petal(0,.997,0,.292,.651);
    }
  }
}

// The three stages of the riddle, high in the distant stacks. Light
// passes through a green shoot, bound twins and a flower in succession.
export function cabinet(k,p,a,w,y,h,c) {
  const amber=c===C.honey,flower=c===C.lilac;
  const glow=k.paint('glow',c,.69),stalk=k.paint('bark',0xced5ab),lit=k.paint('glow',0xeda652,.36);
  const U=(x,b,z=0)=>k.v(at(p,a,x*w,z*w),y+b*h);
  for(const b of [0,.968]) {
    k.box(p,w*.94,w*.94,y+b*h,h*.034,C.copper,a);
    k.box(p,w*.925,w*.925,y+(b+.036)*h,h*.024,lit,a);
  }
  for(const s of amber?S:[1]) {
    const stem=t=>U(s*.068*sin(2.28*PI*t),t,.046*cos(t*2*PI)*s);
    k.tube(path(13,t=>stem(t*.776)),t=>w*(.048-.034*t),stalk,{n:6});
    if(amber)for(const t of [.344,.486])k.drum(p,w*.11,y+h*t,h*.066,C.brass,8);
    for(let i=0;i<(flower?3:5);i++) {
      const b=a+i*2.375+(s<0?PI:0),q=at(p,b,w*(i%2?.33:.274));
      leaflet(k,stem(.098+.126*i),k.v(q,y+h*(.31+.139*i)),w*.182,glow,h*.094,true);
    }
    if(flower)for(let j=0;j<9;j++) {
      const t=2*PI*j/9;
      leaflet(k,stem(.704),U(.33*sin(t),.726+.195*cos(t),.127),w*.158,glow,h*.043,true);
    }
    stud(k,stem(.769),w*(flower?.088:.053),k.paint('glow',C.cream,1.4),7);
  }
  for(let i=0;i<4;i++){
    const b=a+PI*i*.5,q=at(p,b,0,w*.42);
    for(const s of S) {
      const v=at(q,b,s*.215*w);
      hoop(k,v,y+h*.645,w*.183,w*.027,.48,C.bronze,b,-90,90,9);
    }
  }
}

// The split runs down the plinth and out under the paving. Three
// overlapping courses darken into the shaft. The uppermost broken lip
// stays flush with the flags, leaving the walk and the I plate intact.
function shaftMouth(k,p,a) {
  const U=upright(k,p,a),black=k.paint('mosaic',0x090b12),edge=k.paint('stone',0x877f75);
  const mouth=[[-2.64,2.99],[-2.32,3.48],[-2.54,3.93],[-1.53,4.14],
    [-1.71,4.43],[-.63,4.62],[-.38,4.48],[.23,4.96],[.89,4.49],
    [1.27,4.66],[1.84,4.07],[2.52,4.11],[2.18,3.61],[2.78,2.99]];
  const rim=(x,z,t,h)=>U(x*t,h,2.98+(z-2.98)*t);
  const lip=(t,h)=>mouth.map(([x,z])=>rim(x,z,t,h));
  for(let i=1;i<mouth.length;i++){
    const [l,b]=mouth[i-1],[r,c]=mouth[i];
    k.polygon([U(0,.038,2.96),rim(l,b,.77,.038),rim(r,c,.77,.038)],black);
  }
  k.sheet([lip(.76,.037),lip(.89,.047),lip(.96,.064)],k.paint('wall',0x45404a),
    {both:true,tone:t=>.08+.79*t});
  k.sheet([lip(.96,.064),lip(1,.041)],edge,{both:true});
  // The skirting and the brass band break off on different joints.
  for(const s of S){
    const breakLine=s<0?
      [[.024,2.64],[.24,2.36],[.39,2.41],[.55,2.19],[1.09,2.06],[1.34,1.63],[1.54,1.81]]:
      [[.024,2.78],[.33,2.18],[.49,2.38],[.72,1.93],[1.07,2.08],[1.19,1.74],[1.55,1.41]];
    const bank=(h,x,u)=>U(x*s*u,h,3.014+.037*u);
    k.sheet(breakLine.map(([h,x])=>[0,.66,.92,1].map(u=>bank(h,x,u))),
      k.paint('wall',0x23202b),{both:true,tone:(t,u)=>.13+.87*u*u});
    for(let i=1;i<breakLine.length;i++) {
      const [h,x]=breakLine[i],[H,X]=breakLine[i-1];
      const row=(b,v)=>[bank(b,v,.96),U(s*(v+.128),b,3.117),U(s*(v+.19),b,2.79)];
      k.sheet([row(H,X),row(h,x)],edge,{both:true,tone:(t,u)=>.31+u*.73});
    }
    const seam=(points)=>k.sheet(points.map(([x,z,w])=>[0,w].map(f=>U(x*s,.043,z+f))),
      black,{both:true});
    seam([[2.21,3.71,.23],[2.93,3.92,.16],[3.21,3.68,.129],
      [3.96,4.09,.141],[4.39,4.04,.064],[5.39,4.88,.004]]);
    seam([[1.21,4.27,.18],[1.86,4.78,.116],[2.69,4.85,.078],[3.32,5.51,.013]]);
    for(let i=0;i<5;i++){
      const q=at(p,a,s*(1.62+.45*i),3.94+.48*cos(i*1.8+s));
      k.lump(k.v(q,.035),[.29,.093+.061*sin(i),.224],i+s,k.paint('stone',0x9b907d),
        {detail:1,flat:.73,a:a+i});
    }
  }
}

function taproot(k,p,a) {
  shaftMouth(k,p,a);
  // Fade the bark into the shaft at the same height on every strand.
  // Keep the drawing bench shared by the other lanterns untouched.
  const shade=Object.create(k);
  shade.sheet=(rows,coat,opt)=>k.sheet(rows,coat,{...opt,tone:(t,u,v)=>{
    const light=Math.min(1,Math.max(0,(v[1]-k.y-.023)/1.07));
    return (opt.tone?.(t,u,v)??1)*(.012+.988*light*light);
  }});
  root(shade,p,a,[[.07,3.54,.03,.39],[-.14,2.87,.81,.67],[.17,2.58,1.76,.73],
    [.16,2.29,2.37,.71],[-.23,1.68,2.78,.65],[-.21,1.09,2.91,.54],
    [.18,.37,3.03,.49],[.21,-.76,3.31,.46]],C.white,12);
  for(const s of S) {
    root(shade,p,a,[[.12,2.57,1.58,.29],[s*.69,2.33,2.12,.42],[s*.86,1.86,2.69,.39],
      [s*1.12,1.49,2.87,.31],[s*1.23,.61,3.11,.24],[s*.94,-.42,3.52,.17]],C.white);
    root(shade,p,a,[[.14,2.83,1.74,.17],[s*.43,2.56,2.53,.29],[s*.34,1.71,3.19,.23],
      [s*.74,1.1,3.17,.21],[s*.54,.46,3.29,.17],[s*.67,-.47,3.61,.114]],C.bark);
    root(shade,p,a,[[s*.64,2.29,2.12,.16],[s*1.19,1.79,2.59,.22],
      [s*1.45,1.22,3.05,.17],[s*1.44,.57,3.21,.13],[s*1.61,-.11,3.57,.066]],C.shadow);
  }
}

// Each face of the case is framed with a lancet. The fronts of the
// specimens turn inwards, so they can be read from the dry court.
export function specimenCase(k,p,j,c) {
  const a=angle(p,origin(k))-PI/2,q=t=>at(p,a+t,0,2.87);
  const metal=k.coat(C.bronze),pane=k.paint('glass',c,.67);
  const court=k.part.id==='lantern-riddle-court';
  const head=(t,u)=>k.v(at(p,a+t,0,2.91*cos(1.257*u)),7.68+1.86*sin(1.257*u));
  for(let i=0;i<6;i++){
    const t=(i-.5)*PI/3,b=q(t),d=q(t+PI/3);
    k.sheet([1.52,7.68].map(y=>[k.v(b,y),k.v(d,y)]),pane);
    k.sheet(path(6,u=>[head(t,u),head(t+PI/3,u)]),pane);
    k.tube(path(6,u=>head(t,u)),.106,metal);
    k.tube([k.v(b,1.54),k.v(b,7.72)],.127,metal,{n:7});
    for(const y of [1.63,6.31,7.42])k.drum(b,.181,y,.177,C.brass,8);
    const h=at(p,a+t+PI/6,0,2.49);
    hoop(k,h,6.23,1.455,.119,.149,C.bronze,a+t+PI/6,-90,90,16);
    k.bar(b,d,.183,7.66,.134,C.brass);
    if(court){
      const A=a+t+PI/6;
      for(const s of S){
        const leaf=path(12,u=>k.v(at(h,A,s*(.48+.89*u),.014),7.61-.97*u+.18*sin(PI*2*u)));
        k.tube(leaf,.041,k.coat(C.brass),{n:5});
      }
      stud(k,k.v(h,7.49),.162,k.paint('glow',c,.73),9);
      k.tube(path(9,u=>k.v(at(p,A,0,2.54*cos(1.257*u)),7.68+1.86*sin(1.257*u))),
        .045,k.coat(C.brass),{n:5});
      stud(k,k.v(b,7.77),.204,metal);
    }
  }
  k.lathe(p,1.51,[[2.92,0],[3.02,.12],[2.93,.19],[2.68,.24],[2.43,.2],[2.34,.07],[.7,.07]],
    metal,{n:6,a});
  k.lathe(p,9.42,[[1.01,0],[1.07,.16],[1.04,.24],[.48,.4],[.29,.47],[.07,.6]],metal,{n:12,a});
  k.ring(p,.937,.27,9.58,.076,C.brass,0,360,12);
  k.ring(p,2.2,.082,1.61,.047,k.paint('glow',c,.68),0,360,36);
  const U=upright(k,p,a);
  k.drum(p,1.11,1.53,.076,C.deep,24);
  k.ring(p,1.19,.163,1.61,.089,C.brass,0,360,20);
  for(let i=0;i<5;i++){
    root(k,p,a+i*2*PI/5,[[.09,2.62,0,.207],[.38,2.03,.07,.173],
      [.84,1.74,-.126,.117],[1.47,1.62,.19,.04]],C.bark,5);
  }
  if(j===1){
    root(k,p,a,[[0,-1.53,0,.74],[-.14,2.37,.061,.61],[.19,3.36,.071,.31],
      [-.41,4.27,-.11,.174],[.043,5.26,.13,.12],[.32,6.27,.12,.073]],C.white);
    k.tube(path(9,t=>U(.043+.277*t,5.26+1.01*t,.233-.057*t)),.054,k.paint('glow',0xdcf3ac,.68),{n:5});
    for(const [s,b,h,x,z] of [[-1,4.26,.81,-.41,-.11],[1,4.83,1.13,-.16,.02],[-1,5.5,1.14,.15,.15]]) {
      const t=a+(s<0?PI:0);
      leaf(k,at(p,a,x,z),t,b,1.74,1.62,h,0xb3ef92,C.sage);
      k.tube(path(7,u=>U(x+s*1.59*u,b+h*u+.19*h*sin(u*PI),z+.041)),.052,
        k.paint('glow',0xd0ff8a,.97),{n:5});
    }
    stud(k,U(.32,6.27,.12),.171,k.paint('glow',C.cream));
    if(court)taproot(k,p,a);
  } else if(j===2) {
    for(const s of S) {
      root(k,p,a,[[s*1.52,1.56,0,.104],[s*1.08,1.87,.23,.217],[s*.6,2.81,.13,.31],
        [-s*.226,3.64,-s*.25,.37],[s*.36,4.52,.18,.32],[s*.121,5.16,.11,.28],
        [s*.88,6.17,.04,.116],[s*1.39,6.44,-.14,.04]],C.white);
      k.tube(path(17,t=>U(s*(.59-.48*sin(PI*t*1.24)),2.73+3.41*t,.31+.082*sin(PI*t*3))),
        .061,k.paint('glow',0xe3d5ff,.73),{n:6});
      const to=at(p,a,s*2.87);
      for(const b of S){
        k.tube([U(s*.41,4.1+.47*b,.23),k.v(to,4.1+1.46*b)],.044,k.coat(C.copper),{n:5});
        stud(k,k.v(to,4.1+1.46*b),.198,k.coat(C.brass),8);
      }
    }
    k.tube(path(36,t=>U(.643*sin(t*7*PI),3.39+t*1.39,.708*cos(t*7*PI))),
      .133,k.paint('cloth',0x9a6552),{n:6,wide:1.37});
    for(const y of [3.47,4.68])k.ring(p,.789,.128,y,.129,C.brass,0,360,18);
    stud(k,U(0,4.14,.74),.273,k.paint('glow',C.lilac,.71));
  } else {
    for(const s of S) {
      const h=s<0?5.83:4.41;
      root(k,p,a,[[0,1.55,0,.31],[.33,2.64,.14,.21],[s*.37,3.31,-.15,.17],
        [s*.77,h-.42,-.031,.088],[s*.77,h,.164,.054]],C.jade,6);
      leaf(k,p,a+(s<0?PI:0),2.69,1.89,.96,.99,C.leaf,C.jade);
      const r=s<0?1.32:1.04,colour=s<0?C.lilac:C.honey;
      for(let i=0;i<17;i++){
        const t=i<10?i*PI/5:i*2*PI/7+.29,inside=i>=10;
        const blade=path(9,v=>[-1,-.5,0,.5,1].map(u=>{
          const l=(inside?.681:1)*v,w=.26*u*sin(v*PI)**.72;
          const x=.787*s+r*(l*sin(t)+w*cos(t));
          const y=h+r*(l*cos(t)-w*sin(t));
          return U(x,y,.16+(inside?.64:.23)*v+.19*sin(v*PI)-.096*u*u);
        }));
        k.sheet(blade,k.paint('bloom',inside?s<0?C.pearl:C.cream:colour,1.32),
          {uv:(i,j)=>[j/4,i/9],tone:(v,u)=>.64+.39*v+.24*abs(u-.5)});
      }
      stud(k,U(.787*s,h,.372),r*.244,k.paint('glow',C.cream,1.27));
    }
  }
  k.lustre(p,4.47,5.72,c,court?.93:.61);
}

// Each specimen number sits on the floor facing the middle of the court.
export function specimenSeal(k,p,j,a) {
  k.box(p,3.62,4.08,.01,.009,k.paint('mosaic',0x353c40),a);
  for(const s of S) {
    k.box(at(p,a,s*1.61),.081,3.82,.02,.005,C.brass,a);
    k.box(at(p,a,0,s*1.79),3.35,.081,.02,.005,C.brass,a);
    for(const d of S) k.box(at(p,a,s*1.61,d*1.79),.221,.221,.027,.007,C.gold,a+PI/4);
  }
  numeral(k,p,j,2.73,a,.024,k.paint('inlay',C.cream));
}

// A bronze herbarium in the southern curb. The intaglios repeat the
// order taught on the west and east wings, facing the approach.
export function herbarium(k,p) {
  const a=2*PI/3,brass=k.paint('inlay',C.brass);
  const band=(r,w,h,c)=>k.ring(p,r,w,h-.004,.004,c,148.15,176.35,36);
  band(22.14,3.0,.016,k.paint('mosaic',0x696151));
  for(const r of [19.21,22.14])band(r,.068,.023,C.bronze);
  for(const t of [-.556,-.064])k.bar(at(p,t,0,19.18),at(p,t,0,22.13),.076,.019,.005,brass);
  for(const j of [3,2,1]) {
    const angle=-.139*j-.032,q=at(p,angle,0,20.64);
    const ink=k.paint('inlay',[0,0xb0d583,0xc9a9ef,0xe9bb63][j]);
    const mark=(x,z)=>at(q,a,x,z);
    const stroke=(x,z,u,v,w=.094,c=ink)=>k.bar(mark(x,z),mark(u,v),w,.032,.008,c);
    const oval=(x,z,t,l,w,c=ink,y=.044)=>{
      const o=mark(x,z);
      k.polygon(loop(12,b=>k.v(at(o,a+t,l*cos(b),-w*sin(b)),y)),c);
    };
    k.drum(q,1.33,.014,.012,k.paint('mosaic',0x47504c),36);
    k.ring(q,1.346,.083,.023,.011,C.bronze,0,360,36);
    k.ring(q,1.196,.043,.023,.011,C.brass,0,360,36);
    numeral(k,mark(0,.62),j,.744,a,.036,k.paint('inlay',C.cream));
    if(j===1) {
      stroke(0,.131,0,-.65);
      for(const s of S)oval(s*.334,-.364,s*-.55,.411,.183);
      oval(0,-.696,PI/2,.273,.149);
    } else if(j===2) {
      for(const s of S) {
        stroke(s*.523,.087,-s*.416,-.796,.127);
        stroke(-.351,-.331+s*.13,.351,-.331+s*.13,.088,brass);
      }
    } else {
      for(let i=0;i<9;i++){
        const t=i*2*PI/9;
        oval(.338*cos(t),-.441+.338*sin(t),t,.241,.086);
      }
      oval(0,-.441,0,.17,.17,k.paint('inlay',C.cream),.048);
    }
  }
}
