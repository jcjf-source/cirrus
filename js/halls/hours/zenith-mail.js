// Mail in transit. The same brass catches and folded covers run from
// Minute Station to the two sorting galleries at the Dispatch Ring.
import { H, at, solid, rod, turn } from './kit.js';
import { axes, both } from './east-frame.js';

const hide=[0x6a412e,0x8a5237,0x976247,0x553326],paper=[0xd8bf92,0xe2cfa4,0xbfa77d,H.marble];
const wax=0x9d3425,twine=0x74412c;
const lot=(p,y)=>Math.abs(Math.round(p[0]*7+p[1]*11+5*y))%11;

// A stamp-sized triangle, flap or corner plate needs just the exposed
// face. Coordinates on the cover are fractions of its width.
function stamp(k,p,a,y,w){
  return (points,c)=>{
    const face=points.map(([u,h,v])=>{
      const [x,z]=at(p,a,u*w,v*w);
      return [x,k.y+y+h*w,z];
    });
    k.batch.face(face,c,1,'smooth');
  };
}

function trunk(k,p,a,y,w,i){
  const face=stamp(k,p,a,y,w),color=hide[i%4];
  const f=(u,v=0)=>at(p,a,w*u,w*v);
  const box=(u,v,b,d,l,h,c)=>k.box(f(u,v),b*w,d*w,y+l*w,h*w,c,a);
  const profile=[[-.5,0],[.5,0],[.5,.518],[.476,.615],[.422,.657],
    [-.422,.657],[-.476,.615],[-.5,.518]];
  k.section(p,a,profile.map(([u,v])=>[u*w,y+v*w]),.62*w,color);
  k.record(p,w,.62*w,y,.657*w,a,color,'case');
  box(0,0,1.019,.641,.383,.047,H.iron);
  for(const s of both){
    box(s*.318,0,.061,.65,0,.675,H.bronze);
    box(s*.318,.329,.084,.024,.351,.114,H.brass);
    const left=.318*s-.025;
    face([[left,.374,.342],[left+.05,.374,.342],[left+.05,.442,.342],[left,.442,.342]],H.iron);
    // The corner irons follow the rolled lid and turn under the case.
    const x=u=>s*u;
    const panel=(pts)=>face(s<0?pts.reverse():pts,H.brass);
    panel([[x(.37),.657,.312],[x(.5),.489,.312],[x(.5),.519,.312],
      [x(.476),.616,.312],[x(.422),.657,.312]]);
    panel([[x(.4),0,.312],[x(.5),0,.312],[x(.5),.124,.312]]);
    box(s*.131,0,.059,.091,.651,.024,H.brass);
  }
  box(0,0,.266,.067,.654,.021,H.iron);
  box(0,.326,.153,.038,.286,.229,H.bronze);
  box(0,.348,.111,.021,.302,.196,H.gold);
  face([[-.022,.388,.36],[0,.34,.36],[.022,.388,.36],[0,.421,.36]],H.ink);
}

// Paper pulled taut at the corners then closed over the knot with a
// drop of sealing wax. Keep the top flat to receive the next bundle.
function packet(k,p,a,y,w,i,bow){
  const f=(u,v=0)=>at(p,a,w*u,w*v),face=stamp(k,p,a,y,w);
  const cover=paper[i%4],ribbon=i%3?twine:wax;
  k.box(p,w,.62*w,y,.535*w,cover,a,'packet');
  for(const s of both){
    const fold=(P,c)=>face(s<0?P.reverse():P,c);
    fold([[-.495,.526,s*.312],[0,.164,s*.339],[.495,.526,s*.312]],0xa58961);
    fold([[-.495,.535,s*.314],[0,.186,s*.341],[.495,.535,s*.314]],cover);
    for(const v of both){
      const corner=[[.496*v,.008,s*.312],[.496*v,.464,s*.312],[.219*v,.201,s*.316]];
      fold(v<0?corner.reverse():corner,0xbda277);
    }
  }
  k.box(p,.042*w,.69*w,y,.554*w,ribbon,a);
  k.box(p,1.012*w,.048*w,y,.544*w,ribbon,a);
  const tag=[[-.204,.552,.116],[-.11,.552,.229],[.069,.552,.067],[-.019,.552,-.039]];
  face(i%2?tag:tag.map(([x,h,z])=>[-x,h,z]).reverse(),H.white);
  const seal=Array.from({length:8},(_,i)=>{
    const t=i*Math.PI/4;
    return [.065*w*Math.cos(t),y+w*(.247+.065*Math.sin(t))];
  });
  k.section(f(0,.346),a,seal,.025*w,wax);
  k.drum(p,w*.054,y+.553*w,.017*w,H.bronze,6);
  if(!bow)return;
  for(const s of both){
    const ribbonPoint=(j,t)=>{
      const angle=j*Math.PI/3;
      return [s*(.111-.11*Math.cos(angle)),.559+.051*(1-Math.cos(angle))+.043*Math.sin(angle)+.016*t,
        s*(.058*Math.sin(angle)+.019*t)];
    };
    for(let j=0;j<6;j++){
      const l=ribbonPoint(j,0),r=ribbonPoint(j+1,0);
      const pts=[l,r,ribbonPoint(j+1,1),ribbonPoint(j,1)];
      face(pts,ribbon);
      face(pts.reverse(),ribbon);
    }
  }
}

export function parcel(k,p,a,y,w,mail=false,bow=false) {
  if(mail)packet(k,p,a,y,w,lot(p,y),bow);
  else trunk(k,p,a,y,w,lot(p,y));
}

export function pile(k,p,a,count=3,rows=2,paper=false) {
  const step=2.06;
  solid(k,p,count*step,1.52,a);
  for(let i=0;i<count;i++){
    const q=at(p,a,(i-(count-1)/2)*step);
    const n=rows-((i+1)%3===0?1:0);
    let y=0;
    for(let j=0;j<n;j++){
      const w=1.89-j*.24,mail=paper||j%2===1;
      parcel(k,q,a+.06*(i%2?1:-1)*(j+1),y,w,mail,j===n-1&&i%2===0);
      y+=w*(mail?.57:.675);
    }
  }
}

export function sack(k,p,a=0) {
  solid(k,p,1.63,1.63,a);
  const color=lot(p,0)%2?0x96583b:0xb38656,lean=lot(p,0)%2?1:-1;
  const neck=at(p,a,.107*lean,-.04);
  const row=(q,y,r,fold)=>Array.from({length:14},(_,i)=>{
    const t=i*Math.PI/7,c=1+fold*((i%2?1:-1)+Math.sin(3*t)*.41);
    const [x,z]=at(q,a+t,r*c);
    return [x,k.y+y+y*.173*fold*Math.sin(5*t),z];
  });
  let ring=row(p,0,.61,.026);
  function skin(next,c){
    for(let j=0;j<14;j++){
      const i=(j+1)%14;
      k.batch.face([ring[j],next[j],next[i],ring[i]],c,1,'smooth');
    }
    ring=next;
  }
  skin(row(p,.27,.766,.031),color);
  skin(row(p,.81,.744,.046),color);
  skin(row(neck,1.42,.529,.121),color);
  skin(row(neck,1.69,.287,.098),color);
  skin(row(neck,2.03,.453,.195),color);
  skin(row(neck,2.02,.372,.194),H.sand);
  skin(row(neck,1.73,.152,.121),hide[0]);
  const centre=[neck[0],k.y+1.694,neck[1]];
  for(let j=0;j<14;j++)k.batch.face([centre,ring[(j+1)%14],ring[j]],H.ink);
  k.record(p,1.58,1.58,0,2.07,a,color,'sack');
  turn(k,neck,1.59,[[0,.287,H.bronze],[.049,.382,H.brass],[.12,.374,H.bronze],[.18,.287]],10,a);
  const f=axes(p,a);
  k.section(f(.093,.741),a,[[-.28,1.23],[.161,1.33],[.053,.865],[-.353,.78]],.064,H.marble);
  const seal=Array.from({length:7},(_,i)=>[.074*Math.cos(i*2*Math.PI/7),1.089+.074*Math.sin(i*2*Math.PI/7)]);
  k.section(f(0,.783),a,seal,.031,wax);
  for(const s of both)rod(k,at(neck,a,.12*s,.29),f(.092*s,.751),1.694,1.206,.047,twine);
}

export function rack(k,p,a,w,h,y=0,n=5,rows=4) {
  const bottom=.2*h,span=w/n,step=(h-bottom)/rows,f=axes(p,a);
  k.box(f(0,-.24),w,.43,y,h,H.ink,a);
  k.box(p,w,.98,y,bottom,hide[0],a);
  if(!y)solid(k,p,w+.28,1.26,a);
  const seed=lot(p,y);
  for(let j=0;j<=rows;j++){
    const v=y+bottom+step*j;
    k.box(p,w+.092,.97,v,.081,j===rows?H.brass:hide[1],a);
    if(j===rows)break;
    for(let i=0;i<n;i++){
      const r=(j*2+i*3+seed)%7;
      if(r>3)continue;
      const q=f(span*((i+.5)-n/2),.267);
      if(r<2) {
        k.box(q,span*.66,.524,v+.08,step*(r?.27:.176),paper[(i+j)%4],a);
      }else{
        const l=span*.234,edge=.5*span-.058,rise=Math.min(step*.63,span*.554),base=v+.08,d=(i+j)%2?1:-1;
        const tilt=(x,y)=>[d*x,base+y];
        k.section(q,a,[tilt(-l,0),tilt(-.71*l,0),tilt(edge,rise-.061),tilt(edge,rise)],.481,paper[i%4]);
      }
    }
  }
  for(let i=0;i<=n;i++)k.box(f(w*(i/n-.5)),.102,1,y,h,i===0||i===n?H.bronze:hide[1],a);
  for(let i=0;i<n;i++){
    const x=span*(i+.5-n/2);
    k.box(f(x,.527),span*.821,.089,y+.082,bottom-.123,hide[2],a);
    k.box(f(x,.592),span*.32,.073,y+bottom*.536,.082,H.brass,a);
  }
  k.box(p,w+.24,1.13,y+h+.08,.14,H.copper,a);
}

// A small fan of sealed letters with the last envelope lying open.
export function letters(k,p,a,y,w=.78,count=3){
  const s=w*.046;
  for(let i=0;i<count;i++){
    const q=at(p,a,(i-count*.5+.5)*.13*w,i%2*.112*w),t=a+.21*i;
    k.box(q,w,.614*w,y+i*s,s,paper[i%4],t);
    if(i<count-1)continue;
    const face=stamp(k,q,t,y+count*s,w);
    face([[-.496,.006,-.305],[0,.009,.113],[.496,.006,-.305]],0x885634);
    face([[-.496,.008,-.307],[0,.016,.072],[.496,.008,-.307]],H.white);
    k.drum(at(q,t,0,w*.063),w*.077,y+count*s,.037*w,wax,7,.069*w);
  }
}

// A slack coil of baling cord runs out beside the scrolls. Keep the
// whole spill low like the inlaid postmarks on the sorting floor.
export function spill(k,p,a){
  const f=axes(p,a);
  letters(k,f(.9,-.396),a+.13,.017,.846,2);
  letters(k,f(.704,.348),a-.39,.018,.726,1);
  const scroll=f(.061,.351);
  for(const [r,d,c] of [[.114,1.102,0xd4b98a],[.128,.132,wax],[.061,1.111,hide[1]]]){
    const ring=Array.from({length:10},(_,i)=>[r*Math.sin(i*Math.PI/5),.149+r*Math.cos(i*Math.PI/5)]);
    k.section(scroll,a+.303,ring,d,c);
  }
  let previous;
  for(let j=0;j<=54;j++){
    const t=j*Math.PI/9,r=.292+.0068*j;
    const strand=(d,h)=>{
      const q=f(-.937+(r+d)*Math.cos(t),-.119+(r+d)*Math.sin(t)*.79);
      return [q[0],k.y+h,q[1]];
    };
    const row=[strand(-.043,.026),strand(-.021,.096),strand(.028,.096),strand(.044,.026)];
    if(previous)for(let i=0;i<3;i++)
      k.batch.face([previous[i],row[i],row[i+1],previous[i+1]],twine,1,'smooth');
    previous=row;
  }
  const tail=[[-.277,-.119],[-.298,.305],[-.48,.637],[-1.024,.924],[-1.094,1.213],[-.829,1.519]];
  for(let i=1;i<tail.length;i++)k.bar(f(...tail[i-1]),f(...tail[i]),.079,.023,.071,twine);
}
