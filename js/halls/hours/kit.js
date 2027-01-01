// Plan coordinates [x,z], relative heights. The dials count clockwise
// from the top, both on the paving and on the faces of the towers.
import { at, angle, len, lerp, box2, rad, polar } from '../cathedral/blocks.js';
export { at, angle, len, lerp, box2, rad, polar };

export const H={
  white:0xf4efdf, marble:0xe2ded0, pale:0xcac7bd, stone:0xaaa9a5, base:0x85898c,
  slate:0x626c78, dark:0x394450, seam:0x93928b, blue:0x597790, glass:0x81b4bb,
  iron:0x494b51, brass:0xc29c5f, bronze:0x936c42, gold:0xedb955, light:0xffedac,
  wood:0x77503a, heartwood:0x422819, paper:0xead7a7,
  silver:0xe2eaf6, sand:0xdcb47f, copper:0xad7854, ink:0x252d36, shade:0x344657,
};

export function solid(k,p,w,d,a=0) {
  if(k.layer!=='surrounds') k.stop(box2(p,w,d,a));
}

// Turn a continuous moulding. Rows give height from y, radius, then the
// finish running up to the next row. Equal heights make flat shoulders.
// Open ends let the two sockets share their seats with the stonework.
export function turn(k,p,y,profile,sides=16,a=0,centreHeight,blown=false) {
  const b=k.batch, loop=([h,r])=>Array.from({length:sides},(_,i)=>{
    const [x,z]=at(p,a+2*Math.PI*i/sides,r);
    return [x,k.y+y+h,z];
  });
  let low=loop(profile[0]);
  for(let j=1;j<profile.length;j++){
    const high=loop(profile[j]),[l,r]=profile[j-1],[u,R]=profile[j];
    const sphere=centreHeight!=null;
    const centre=sphere?[p[0],k.y+centreHeight,p[1]]:
      (sides>6&&u!==l?[p[0],0,p[1],(r-R)/(u-l)]:null);
    if(blown){
      // The blown shell bends through the join between courses. Give
      // both faces at that join the tangent through the adjacent rows.
      const [L,b]=profile[Math.max(0,j-2)],[U,B]=profile[Math.min(profile.length-1,j+1)];
      centre[3]=(b-R)/(u-L);
      centre[4]=(r-B)/(U-l);
    }
    for(let i=0;i<sides;i++){
      const next=(i+1)%sides;
      b.face([low[i],high[i],high[next],low[next]],profile[j-1][2],1,sphere?'smooth':'band',centre);
    }
    low=high;
  }
}

export function column(k,p,h=10,r=1,y=0,a=0) {
  const f=Math.min(h*.19,1.52*r);
  k.box(p,2.65*r,2.65*r,y,.35*f,H.stone,a);
  k.drum(p,1.26*r,y+.35*f,.4*f,H.pale,12,1.07*r);
  k.drum(p,1.1*r,y+.75*f,.25*f,H.brass);
  k.drum(p,r,y+f,h-2*f,H.marble,12,.86*r);
  // Narrow recessed flutes. Keep the smaller and faraway shafts plain.
  if(r>=.6&&k.layer!=='surrounds') for(let i=0;i<12;i++) {
    const a=(i+.5)*Math.PI/6, l=y+1.18*f,u=y+h-1.18*f;
    rod(k,at(p,a,.963*r),at(p,a,.838*r),l,u,.055*r,H.pale,r*.162);
  }
  if(k.c.dressed&&k.layer!=='surrounds'&&r>=.55){
    // Two scotias above the square foot and an egg-shaped bell below
    // the abacus. Stay within the existing column and collision square.
    const collar=(z,rows)=>turn(k,p,z,rows.map(([v,w,c])=>[v*f,w*r,c]),12);
    collar(y,[[.34,1.22,H.pale],[.42,1.296,H.marble],[.52,1.26,H.white],
      [.63,1.16,H.stone],[.72,1.115,H.bronze],[.79,1.132,H.brass],[.83,1.1]]);
    collar(y,[[.99,1.028,H.marble],[1.046,1.083,H.white],[1.115,1.068,H.pale],
      [1.154,1.021,H.bronze],[1.184,.973]]);
    collar(y+h,[[-1.22,.84,H.stone],[-1.16,.954,H.brass],[-1.09,.988,H.pale],
      [-1.036,.93,H.bronze],[-.99,.924]]);
    collar(y+h,[[-.54,1.09,H.marble],[-.43,1.246,H.pale],[-.4,1.283,H.brass],
      [-.357,1.29,H.white],[-.28,1.24]]);
    k.box(p,2.678*r,2.678*r,y+.211*f,.057*f,H.bronze,a);
    k.box(p,2.68*r,2.68*r,y+h-.21*f,.051*f,H.brass,a);
  }
  k.drum(p,.99*r,y+h-f,.2*f,H.bronze);
  k.drum(p,.95*r,y+h-.8*f,.52*f,H.white,12,1.27*r);
  k.box(p,2.64*r,2.64*r,y+h-.28*f,.28*f,H.pale,a);
  if(y===0)solid(k,p,2.65*r,2.65*r,a);
}

export function obelisk(k,p,h=10,w=2.2,a=0,y=0) {
  const plinth=Math.min(w*.72,h*.23);
  k.box(p,w*1.25,w*1.25,y,plinth*.38,H.base,a);
  k.box(p,w*1.09,w*1.09,y+plinth*.38,plinth*.62,H.brass,a);
  if(k.c.dressed&&k.layer!=='surrounds'&&w>=1.24){
    k.box(p,w*1.17,w*1.17,y+.42*plinth,plinth*.14,H.bronze,a);
    k.box(p,w*1.11,w*1.11,y+.66*plinth,plinth*.24,H.ink,a);
    k.box(p,w*1.19,w*1.19,y+.916*plinth,plinth*.084,H.gold,a);
    for(let i=0;i<4;i++){
      const face=a+i*Math.PI/2;
      const notch=(u,v)=>at(p,face,w*u,w*(.5-.245*v+.005));
      const height=t=>y+plinth+t*(h-2*plinth);
      for(const u of [-.14,.14])rod(k,notch(u,.07),notch(u*.48,.92),
        height(.07),height(.92),.018*w,H.bronze,.018*w);
      for(const t of [.09,.78]){
        const q=notch(0,t),s=w*(.091-.038*t);
        hoop(k,q,height(t),s,.022*w,.034*w,H.brass,face,0,360,12);
        disc(k,q,height(t),s*.54,.024*w,H.ink,face,8);
      }
    }
  }
  const foot=box2(p,w,w,a),tip=box2(p,w*.51,w*.51,a);
  k.slab(foot,y+plinth,h-2*plinth,H.marble,tip);
  k.record(p,w,w,y+plinth,h-2*plinth,a,H.marble,'shaft');
  k.box(p,w*.55,w*.55,y+h-plinth,w*.06,H.bronze,a);
  k.slab(tip,y+h-plinth,plinth,H.gold,box2(p,.018,.018,a));
  k.record(p,.51*w,.51*w,y+h-plinth,plinth,a,H.gold,'point');
  if(y===0)solid(k,p,1.25*w,1.25*w,a);
}

export function rod(k,p,q,y0,y1,w=.14,color=H.bronze,d=w) {
  const run=len(p,q),rise=y1-y0, L=Math.hypot(run,rise);
  if(L<1e-5) return;
  const a=angle(p,q),u=-w/2*rise/L,v=w/2*run/L;
  k.section(p,a,[[u,y0+v],[run+u,y1+v],[run-u,y1-v],[-u,y0-v]],d,color);
  k.record(lerp(p,q,.5),L,d,(y0+y1-w)/2,w,a,color,'strut',Math.atan2(rise,run));
}

// Four faces per segment, with end caps only at a break in the rim.
// Lean about local X for the intersecting planes of an armillary.
export function hoop(k,p,y,r,w,d,color=H.brass,a=0,start=0,end=360,n=40,lean=0) {
  const c=Math.cos(lean),s=Math.sin(lean), b=k.batch;
  function edge(t) {
    const u=Math.sin(t),v=Math.cos(t);
    return [[r,d/2],[r-w,d/2],[r-w,-d/2],[r,-d/2]].map(([R,D])=>{
      const [x,z]=at(p,a,R*u,R*v*s+D*c);
      return [x,k.y+y+R*v*c-D*s,z];
    });
  }
  const open=Math.abs(end-start)<359.999, count=Math.max(2,Math.ceil(n));
  if(k.fit) {
    const steps=Math.ceil(count/2),R=r-w/2;
    const point=i=>{
      const t=rad(start+(end-start)*i/steps);
      return [at(p,a,R*Math.sin(t),R*Math.cos(t)*s),y+R*Math.cos(t)*c];
    };
    for(let j=0;j<steps;j++) {
      const [l,bottom]=point(j),[q,top]=point(j+1),run=len(l,q),rise=top-bottom;
      k.record(lerp(l,q,.5),Math.hypot(run,rise)+.03,d,(bottom+top-w)/2,w,
        angle(l,q),color,'rim',Math.atan2(rise,run));
    }
  }
  let prev=edge(rad(start));
  if(open)b.face(prev.slice().reverse(),color);
  for(let j=1;j<=count;j++) {
    const next=edge(rad(start+(end-start)*j/count));
    for(let i=0;i<4;i++){
      const l=(i+1)%4;
      b.face([prev[i],prev[l],next[l],next[i]],color,i===0?1:.9,'band');
    }
    prev=next;
  }
  if(open)b.face(prev,color);
}

export function arch(k,p,span,h,d=1.4,a=0,y=0,w=1.28) {
  const r=(span+w)/2,post=h-r,f=Math.min(post*.18,w*.78);
  for(const s of [-1,1]){
    const t=at(p,a,span*s/2);
    k.box(t,w*1.24,d*1.16,y,f,H.stone,a);
    k.box(t,w,d,y+f,post-f,H.marble,a,'jamb');
    k.box(t,w*1.06,d*1.04,y+f,.16*f,H.brass,a);
    k.box(t,w*1.12,d*1.12,y+post-f*.72,f*.72,H.pale,a);
    k.box(t,w*1.21,d*1.18,y+post-.18*f,.18*f,H.bronze,a);
    if(y===0)solid(k,t,w*1.24,d*1.16,a);
  }
  hoop(k,p,y+post,r,w,d,H.marble,a,-90,90,20);
  hoop(k,p,y+post,r-w*.74,w*.2,d*1.08,H.brass,a,-90,90,20);
  hoop(k,p,y+post,r,w*.12,d*1.07,H.pale,a,-90,90,20);
  k.section(p,a,[[-.34*w,y+h-w],[.34*w,y+h-w],[.55*w,y+h],[-.55*w,y+h]],d*1.26,H.brass);
}

// A meridian is a radial section of a vertical dial.
function spoke(k,p,y,a,t,from,to,w,d,color) {
  const v=(l,u)=>[l*Math.sin(t)+u*Math.cos(t),y+l*Math.cos(t)-u*Math.sin(t)];
  k.section(p,a,[v(from,-w/2),v(from,w/2),v(to,w/2),v(to,-w/2)],d,color);
  const [x,h]=v((from+to)/2,0);
  k.record(at(p,a,x),to-from,d,h-w/2,w,a,color,'spoke',Math.PI/2-t);
}

function disc(k,p,y,r,d,color,a,n=24) {
  const face=Array.from({length:n},(_,i)=>[r*Math.sin(2*Math.PI*i/n),y+r*Math.cos(2*Math.PI*i/n)]);
  k.section(p,a,face,d,color);
  k.record(p,2*r,d,y-r,2*r,a,color,'dial');
}

function cog(k,p,y,r,a,teeth,color,flat) {
  const n=Math.max(6,Math.round(teeth)),u=Math.min(.15,2.68/n)*r,d=r*.112;
  function rim(R,w,depth,mat){
    hoop(k,p,y,R,w,depth,mat,a,0,360,Math.max(n,24),flat?Math.PI/2:0);
  }
  function beam(t,lo,hi,w,depth,mat) {
    if(flat)k.box(at(p,t,0,-(lo+hi)/2),w,hi-lo,y-depth/2,depth,mat,t);
    else spoke(k,p,y,a,t,lo,hi,w,depth,mat);
  }
  rim(r-u,r*.114,d,color);
  rim(r-u-.08*r,r*.041,d*1.18,H.bronze);
  for(let i=0;i<n;i++)beam(i*2*Math.PI/n,r-u*1.18,r,2.85*r/n,d*.94,color);
  if(k.c.dressed&&r>=1.7&&k.layer!=='surrounds'){
    // Raised fillets lie inside the depth and tooth radius of the wheel.
    rim(r-u-.018*r,.016*r,d*1.111,H.brass);
    rim(.188*r,.027*r,d*1.56,H.gold);
    if(r>3.5)for(let i=0;i<8;i++)beam(i*Math.PI/4,.192*r,.25*r,.092*r,d*.95,H.bronze);
  }
  const spokes=n%6===0?6:8;
  for(let i=0;i<spokes;i++)beam(i*2*Math.PI/spokes,.108*r,r-u-.092*r,.083*r,d*.69,color);
  if(flat){
    k.drum(p,r*.2,y-d*.72,d*1.44,H.bronze);
    k.drum(p,r*.106,y-d,d*2,H.iron);
  }else{
    disc(k,p,y,r*.2,d*1.44,H.bronze,a,12);
    disc(k,p,y,r*.106,d*2,H.iron,a,12);
  }
}
export function wheel(k,p,y,r,a=0,teeth=20,color=H.brass){cog(k,p,y,r,a,teeth,color,false);}
export function gear(k,p,y,r,teeth=20,color=H.brass){cog(k,p,y,r,0,teeth,color,true);}

export function clock(k,p,y,r,a=0,missing=false,hour=305,minute=43) {
  const start=missing?15:0,end=360-start;
  hoop(k,p,y,r,.09*r,.18*r,H.bronze,a,start,end,36);
  hoop(k,p,y,.98*r,.033*r,.208*r,H.brass,a,start,end,36);
  if(missing)hoop(k,p,y,.92*r,.832*r,.065*r,H.marble,a,start,end,36);
  else disc(k,p,y,.92*r,.065*r,H.marble,a,36);
  hoop(k,p,y,.63*r,.016*r,.077*r,H.brass,a,start,end,36);
  for(let i=missing?1:0;i<12;i++) {
    const major=i%3===0;
    spoke(k,p,y,a,rad(i*30),r*(major?.66:.72),r*.871,r*(major?.066:.044),.098*r,H.dark);
  }
  if(k.c.dressed&&r>=1.62&&k.layer!=='surrounds'){
    hoop(k,p,y,.88*r,.013*r,.079*r,H.bronze,a,start,end,36);
    hoop(k,p,y,.958*r,.013*r,.215*r,H.gold,a,start,end,36);
    for(let i=0;i<60;i++){
      if(i%5===0||(missing&&(i<3||i>57)))continue;
      spoke(k,p,y,a,rad(6*i),r*.818,r*.867,r*.013,.074*r,H.bronze);
    }
  }
  const c=at(p,a,0,r*.073);
  spoke(k,c,y,a,rad(hour),-.138*r,.57*r,.075*r,r*.034,H.iron);
  spoke(k,c,y,a,rad(minute),-.17*r,.808*r,.041*r,r*.045,H.bronze);
  disc(k,p,y,.105*r,.24*r,H.brass,a,12);
}

export function orb(k,p,y,r,a=0,color=H.gold) {
  k.record(p,2*r,2*r,y-r,2*r,a,color,'globe');
  const m=k.c.dressed&&k.layer!=='surrounds'&&r>1.18?24:r>2?18:12,n=m/2;
  const centre=[p[0],k.y+y,p[1]];
  const band=j=>{
    const t=j*Math.PI/n, R=r*Math.sin(t);
    return Array.from({length:m},(_,i)=>{
      const [x,z]=at(p,a+2*i*Math.PI/m,R);
      return [x,k.y+y+r*Math.cos(t),z];
    });
  };
  let top=band(0);
  for(let j=1;j<=n;j++) {
    const bot=band(j);
    for(let i=0;i<m;i++) {
      const l=(i+1)%m;
      const face=[top[i],top[l],bot[l],bot[i]];
      if(j===1)face.shift();
      if(j===n)face.pop();
      k.batch.face(face,color,1,'smooth',centre);
    }
    top=bot;
  }
}

export function armillary(k,p,y,r,a=0,color=H.gold) {
  const band=(R,w,yaw,tilt,mat)=>hoop(k,p,y,r*R,r*w,.042*r,mat,a+rad(yaw),0,360,36,rad(tilt));
  band(.957,.047,0,0,H.bronze);
  band(.9,.045,90,0,H.brass);
  band(.915,.042,0,90,H.brass);
  band(.96,.067,57,53,H.gold);
  band(.879,.045,-36,-42,H.bronze);
  rod(k,p,p,y-r,y+r,.048*r,H.bronze);
  for(const s of [-1,1])orb(k,p,y+s*r*.922,.077*r,a,H.brass);
  if(color!=null)orb(k,p,y,.26*r,a,color);
}

// The two bulbs share a profile measured outwards from the waist. Sand
// fills the upper bulb from the waist and the lower one from its base.
// One cut through both profiles conserves volume at every reading.
const bulb=[[0,.061],[.12,.125],[.44,.54],[.71,.716],[.89,.739],[1,.705]];
function sandLine(fill,r,span) {
  const volume=([x,b],[t,R])=>(t-x)*(b*b+b*R+R*R);
  // Mirror the drain in the upper glass to make the heap in the lower
  // one. Subtract the cone from the volume above the throat. The two
  // cones cancel, including as the last grains leave the upper bulb.
  const rise=(t,R)=>Math.min(.586*R*r/span,t*.75,(1-t)*1.32);
  const total=bulb.slice(1).reduce((v,b,i)=>v+volume(bulb[i],b),0);
  let v=0;
  for(let i=1;i<bulb.length;i++){
    const [x,b]=bulb[i-1],[t,R]=bulb[i];
    const end=v+volume(bulb[i-1],bulb[i]);
    if(end-R*R*rise(t,R)>=fill*total){
      let lo=x,hi=t;
      for(let j=0;j<20;j++){
        const u=(lo+hi)*.5,w=b+(u-x)*(R-b)/(t-x);
        if(v+volume([x,b],[u,w])-w*w*rise(u,w)<fill*total)lo=u;
        else hi=u;
      }
      const u=fill===0?0:fill===1?1:(lo+hi)*.5,w=b+(u-x)*(R-b)/(t-x);
      return [u,w,rise(u,w)];
    }
    v=end;
  }
  return [1,bulb.at(-1)[1],0];
}

function grains(k,p,a,mid,span,r,cut,rim,rise,s) {
  const bottom=s<0,n=24;
  if(bottom?cut===1:cut===0)return;
  const edge=[cut,rim];
  const rows=bottom?[edge,...bulb.filter(([t])=>t-cut>1e-6)].reverse()
    :[...bulb.filter(([t])=>cut-t>1e-6),edge];
  if(rows.length>1){
    turn(k,p,mid,rows.map(([t,w])=>[s*t*span,w*r,H.sand]),n,a);
    const low=rows[0][0]*span,high=rows.at(-1)[0]*span;
    const d=2*r*Math.max(...rows.map(row=>row[1]));
    k.record(p,d,d,mid+s*low,Math.abs(high-low),a,H.sand,'sand');
  }
  const atR=i=>{
    const [x,z]=at(p,a+2*Math.PI*i/n,rim*r);
    return [x,k.y+mid+s*cut*span,z];
  };
  const tip=[p[0],k.y+mid+s*(cut-rise)*span,p[1]];
  for(let j=0;j<n;j++)
    k.batch.face([atR(j),tip,atR(j+1)],H.sand,.99+.023*Math.cos(j*7));
}

export function glass(k,p,y,h=7,r=2,fill=.5,a=0) {
  const mid=y+h/2,span=.406*h;
  const [cut,rim,rise]=sandLine(Math.min(1,Math.max(0,fill)),.98*r,span);
  for(const s of [-1,1]){
    const bottom=s<0;
    const plate=(from,to,R,mat,R2=R)=>k.drum(p,bottom?R:R2,y+(bottom?from:1-to)*h,
      (to-from)*h,mat,20,bottom?R2:R);
    plate(0,.016,r,H.brass);
    plate(.016,.055,r*.964,H.bronze,r*.935);
    plate(.055,.074,r*.96,H.brass);
    plate(.074,.094,r*.806,H.iron,r*.754);
    grains(k,p,a,mid,span,.98*r,cut,rim,rise,s);
    if(k.c.dressed&&k.layer!=='surrounds'){
      plate(.023,.034,r*.967,H.brass,r*.984);
      plate(.034,.049,r*.98,H.dark,r*.956);
      plate(.068,.075,r*.972,H.gold);
      if(k.layer==='structure'){
        const surface=bulb.map(([t,v])=>[s*t*span,v*1.012*r,H.glass]);
        const old=k.layer;
        k.layer='crystal';
        turn(k,p,mid,bottom?surface.reverse():surface,32,a,undefined,true);
        // The shell joins the neck collar to the cap even when dry.
        for(let j=1;j<surface.length;j++){
          const [l,w]=surface[j-1],[u,W]=surface[j],d=2*Math.max(w,W);
          k.record(p,d,d,mid+l,u-l,a,H.glass,'glass wall');
        }
        k.layer=old;
        continue;
      }
    }
    // Only distant or undressed glasses need a silhouette of drawn ribs.
    for(let j=0;j<6;j++){
      const t=a+rad(j*60);
      for(let i=1;i<bulb.length;i++){
        const [v,V]=bulb[i-1],[b,B]=bulb[i];
        rod(k,at(p,t,V*r),at(p,t,B*r),mid+s*v*span,mid+s*b*span,r*.021,H.glass);
      }
    }
  }
  for(let j=0;j<4;j++){
    const q=at(p,a+rad(45+90*j),r*.864);
    k.drum(q,r*.057,y+.074*h,h*.852,H.bronze,8);
    for(const b of [.078,.252,.722,.896])k.drum(q,r*.093,y+b*h,.026*h,H.brass,8);
  }
  k.drum(p,.116*r,mid-.02*h,.04*h,H.brass);
  if(fill>0&&fill<1){
    if(k.c.dressed){
      // A fine stream from the orifice to the actual sand level. The
      // little fan at its foot sits just inside the wetted profile.
      const d=(cut-rise)*span;
      turn(k,p,mid-d,[[-.024*d,Math.min(.044,rim*.54)*r,H.sand],[.043*d,.016*r,0xffe0a1],
        [.86*d,.016*r,H.sand],[d,.028*r]],8,a);
    }else k.drum(p,r*.026,y+.094*h,span,H.gold,6);
  }
}

export function weight(k,p,y,length=5,r=1,a=0) {
  const Y=y-length;
  rod(k,p,p,Y,y,.132*r,H.bronze);
  disc(k,p,y,r*.207,r*.315,H.brass,a,12);
  orb(k,p,Y,r,a,H.brass);
  hoop(k,p,Y,r*1.027,.105*r,r*.36,H.bronze,a,0,360,24);
  disc(k,p,Y,r*.37,r*1.88,H.bronze,a,16);
  disc(k,p,Y,r*.243,r*2.04,H.gold,a,16);
}

export function numeral(k,p,value,size=2,a=0,y=.031,color=H.bronze) {
  const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII'][value];
  const width=l=>l==='I'?.18:.57;
  let x=-(Array.from(roman,width).reduce((s,w)=>s+w,0)+(roman.length-1)*.13)/2;
  function stroke(u,v,t,b) {
    if(!k.c.dressed){
      k.bar(at(p,a,(u+x)*size,v*size),at(p,a,(t+x)*size,b*size),size*.106,y,.014,color);
      return;
    }
    // Cut the inscription with a wide downstroke, thin return and flared
    // horizontal serifs, all measured in the local frame of the number.
    const w=u<=t?.052:.029;
    const point=(m,d)=>at(p,a,(x+u+(t-u)*m+d)*size,(v+(b-v)*m)*size);
    const band=(l,r,a,b)=>k.slab([point(l,-a),point(l,a),point(r,b),point(r,-b)],
      y,.014+(u<=t?0:.001),color);
    band(0,.056,.115,w);band(.056,.944,w,w);band(.944,1,w,.115);
  }
  for(const l of roman) {
    const w=width(l);
    if(l==='I')stroke(w/2,-.49,w/2,.49);
    else {
      stroke(0,-.49,l==='V'?w/2:w,.49);
      stroke(w,-.49,l==='V'?w/2:0,.49);
    }
    x+=w+.13;
  }
}

// Keep the bearing and its moving pieces in separate draw calls. All
// vertices, even moving ones, retain their world coordinates at rest.
export function motion(k,p,y,a,kind,speed,draw,phase=0,amplitude=.32) {
  const layer=k.layer;
  const id='clockwork '+(k.c.motions.length+1);
  const part={id,layer,pivot:[p[0],k.y+y,p[1]],a,kind,speed,phase,amplitude};
  k.c.motions.push(part);
  k.layer=id;
  try { draw(); } finally { k.layer=layer; }
  return part;
}
