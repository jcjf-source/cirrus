// The Long Swing. The towers, gearing, yoke and pendulums occupy
// successive planes. The beam's centre line comes from the plan.
import { H, at, solid, rad, rod, orb, hoop, wheel, turn, motion } from './kit.js';
import { both, axes, pad, pier, course, girder, archTop, arc, pinnacle } from './east-frame.js';
import { chain } from './metalwork.js';

function lantern(k,p,y) {
  const f=axes(p,0);
  for(const v of both){
    for(const j of both)pier(k,f(j*1.31,v*1.18),0,3.14,.78,.84,y);
    archTop(k,f(0,v*1.18),0,2.62,y+4.44,.94,.88,.73);
    archTop(k,f(v*1.31),Math.PI/2,2.36,y+4.44,.81,.88,.73);
    for(const j of both)pinnacle(k,f(j*1.51,v*1.48),y+4.96,.38);
  }
  course(k,p,0,y+4.41,3.92,3.88,.56);
  k.drum(p,1.57,y+4.91,.26,H.bronze,16,1.49);
  // A ribbed gilded cap springs from the square stone lantern.
  turn(k,p,y+5.16,Array.from({length:8},(_,i)=>{
    const a=rad(12*i);
    return [1.31*Math.sin(a),1.45*Math.cos(a),H.brass];
  }),32,0,y+5.081);
  k.record(p,2.9,2.9,y+5.16,1.31,0,H.brass,'lantern');
  for(let i=0;i<4;i++)
    arc(k,p,i*Math.PI/4,y+5.15,1.53,1.35,.104,.126,H.bronze,-90,90,16);
  k.drum(p,.19,y+6.38,.74,H.gold,8,.024);
}

// Each of the two carved figures lowers a little brass sphere on
// a chain. A corbel catches it above the leaf on the lower door.
function keeper(k,p,s){
  const f=axes(p,0),q=f(s*.071,1.787);
  k.box(f(0,1.78),1.739,1.046,5.418,.213,H.marble);
  k.box(f(0,1.744),1.447,.931,5.604,.092,H.brass);
  // The hem flares as it meets the step. Fan folds across the front
  // of the robe converge under the clasp of the mantle.
  turn(k,q,5.686,[
    [0,.527,H.marble],[.178,.503,H.white],[1.311,.272,H.marble],[1.519,.226,H.stone],
    [1.613,.267,H.pale],[1.944,.341,H.white],[2.059,.339,H.marble],[2.271,.113,H.white],
    [2.453,.133],
  ],14);
  k.record(q,1.054,1.054,5.686,2.453,0,H.marble,'carved figure');
  for(let j=-3;j<=3;j++){
    const a=rad(j*23);
    const foot=at(q,a,0,.514),waist=at(q,a+s*.267,0,.238),shoulder=at(q,a,0,.335);
    rod(k,foot,waist,5.733,7.173,.093,j%2?H.marble:H.pale);
    rod(k,waist,shoulder,7.237,7.758,.081,H.marble);
  }
  const head=f(s*.027,1.922);
  turn(k,head,7.879,[
    [0,.076,H.pale],[.109,.151,H.marble],[.331,.202,H.white],[.51,.195,H.pale],
    [.613,.109,H.marble],[.632,.02],
  ],12);
  const brow=f(s*.027,2.054);
  k.box(brow,.26,.101,8.214,.041,H.pale);
  k.box(f(s*.027,2.121),.054,.054,8.099,.126,H.marble);
  const palm=f(0,2.356);
  for(const v of both){
    const temple=f(.21*v,1.959),elbow=f(.424*v,1.918);
    rod(k,temple,f(.342*v,1.967),8.279,7.688,.108,H.marble,.212);
    rod(k,temple,head,8.254,8.509,.113,H.white,.197);
    rod(k,at(q,0,v*.299),elbow,7.713,7.212,.234,H.marble);
    rod(k,elbow,palm,7.212,7.528,.161,H.white,.211);
    k.drum(at(palm,0,.067*v),.071,7.451,.219,H.marble,8,.056);
  }
  hoop(k,palm,7.393,.194,.054,.098,H.brass,0,0,360,16);
  chain(k,palm,7.247,4.668,0,.119);
  const ledge=f(0,2.018),y=4.186;
  k.box(ledge,1.886,1.529,3.317,.177,H.brass);
  k.box(ledge,1.957,1.713,3.487,.177,H.marble);
  for(const v of both)
    rod(k,f(v*.684,1.336),f(v*.684,2.652),2.533,3.37,.214,H.marble);
  k.drum(palm,.336,3.662,.213,H.bronze,12,.256);
  orb(k,palm,y,.254,0,H.gold);
  for(const a of [0,Math.PI/2])
    hoop(k,palm,y,.591,.071,.083,H.brass,a,0,360,20);
  hoop(k,palm,y,.631,.117,.123,H.bronze,0,0,360,20,Math.PI/2);
  hoop(k,palm,y,.493,.077,.089,H.gold,0,0,360,20,.46*s);
  for(const v of both)for(let j=0;j<7;j++)
    rod(k,f(0,1.546),f(v*.508,1.546),1.067+.214*j,1.583+.214*j,.068,H.brass);
}

function bearingTower(k,p,s) {
  const f=axes(p,0);
  pad(k,p,3.94,3.56);
  pier(k,p,0,5.34,3.69,3.15);
  k.box(p,3.17,2.79,5.31,4.37,H.marble);
  // Recessed arches echo the open top tier. Keep the cornices behind
  // the plane of swing, even at the closest approach to the tower.
  for(const [y,h] of [[.71,3.16],[5.56,2.93]]){
    for(const v of both){
      const q=f(0,v*1.41);
      k.box(q,1.74,.19,y,h,H.shade);
      if(v<0||y<1)k.box(q,.093,.23,y,h,H.brass);
      k.section(q,0,[[0,y+h-.01],...[0,1,2,3,4,5,6,7,8].map(i=>
        [.87*Math.cos(i*Math.PI/8),y+h+.81*Math.sin(i*Math.PI/8)])],.16,H.shade);
      arc(k,q,0,y+h,1.03,.97,.19,.34,H.brass);
      for(const j of both){
        const jamb=f(j*1.23,v*1.35);
        k.box(jamb,.49,.56,y,h+.59,H.pale);
        k.box(jamb,.61,.63,y+h-.31,.29,H.white);
      }
    }
  }
  course(k,p,0,9.43,3.92,3.63,.53);
  lantern(k,p,9.93);
  keeper(k,p,s);
  // The return wheels run behind the recesses, clear of both hands.
  const shaft=f(2.12*s),q=f(2.12*s,-2.03);
  rod(k,shaft,q,8.14,8.14,.65,H.iron);
  rod(k,p,shaft,8.14,8.14,.72,H.bronze);
  wheel(k,q,8.14,2.89,0,24,H.bronze);
  const end=f(4.61*s,-2.03);
  chain(k,end,8.14,2.801,0,.208);
  turn(k,end,1.38,[
    [0,.057,H.bronze],[.163,.539,H.iron],[.276,.539,H.brass],
    [.352,.557,H.slate],[.994,.557,H.brass],[1.11,.537,H.iron],
    [1.192,.506,H.brass],[1.376,.129,H.bronze],[1.482,.09],
  ],16);
  k.record(end,1.122,1.122,1.38,1.482,0,H.bronze,'counterweight');
  // A masonry buttress steps down to the outside of the tower.
  k.section(p,0,[[s*1.5,0],[s*3.27,0],[s*3.27,1.44],[s*1.5,4.39]],2.11,H.pale);
  k.box(f(s*2.47),1.84,2.31,0,.42,H.stone);
  rod(k,f(s*1.57),f(s*3.332),4.367,1.433,.218,H.marble,2.312);
  arc(k,f(s*1.569),0,.872,1.446,2.323,.144,2.157,H.stone,s>0?0:-90,s>0?90:0,15);
  k.box(f(s*3.169),.394,2.259,.386,1.152,H.marble);
  k.box(f(s*3.169),.494,2.326,1.471,.189,H.pale);
  pad(k,f(2.34*s),2.21,2.31);
  solid(k,f(2.47*s),1.84,2.31);
}

// The front elevation shows the two oblique meridians as crossed
// ovals. There is a little more depth behind each than the drawing
// shows. R is the long radius, b the projected short radius and d
// its rise towards the viewer, all measured from the central journal.
function meridian(k,p,y,tilt,R,b,d,w,depth,color){
  const c=Math.cos(tilt),s=Math.sin(tilt),r=Math.hypot(b,d);
  function point(u,t=0,l=0){
    const x=Math.cos(u)*(R-t),v=-Math.sin(u)*(1-t/r);
    const z=v*d+l*b/r,h=v*b-l*d/r;
    return [p[0]+c*x-s*h,k.y+y+s*x+c*h,p[1]+z];
  }
  const edge=u=>[[0,1],[w,1],[w,-1],[0,-1]].map(([t,v])=>point(u,t,v*depth/2));
  let last=edge(0);
  for(let j=1;j<=64;j++){
    const next=edge(j*Math.PI/32);
    for(let i=0;i<4;i++) {
      const m=(i+1)%4;
      k.batch.face([last[i],last[m],next[m],next[i]],i===3?H.bronze:color,1,'band');
    }
    last=next;
  }
  k.record(p,2*R,2*d,y-R,2*R,0,color,'meridian');
  return u=>{
    const [x,v,z]=point(u,w/2);
    return [[x,z],v-k.y];
  };
}

function button(k,p,y,r,d,color){
  const pts=Array.from({length:24},(_,i)=>[r*Math.sin(rad(i*15)),y+r*Math.cos(rad(i*15))]);
  k.section(p,0,pts,d,color);
  k.record(p,2*r,d,y-r,2*r,0,color,'journal');
}

function yoke(k,p,y) {
  // A narrow vertical limb seen edge-on. The rotating pair sits
  // between the main wheel behind it and a cranked tie in front.
  const f=axes(p,0);
  meridian(k,p,y,Math.PI/2,3.921,0,2.028,.189,.244,H.brass);
  const cap=f(0,2.15);
  rod(k,p,cap,y,y,.293,H.iron);
  for(const s of both) {
    const level=y+s*3.878;
    k.drum(p,.186,level-.079,.159,H.bronze);
    if(s>0)k.drum(p,.137,level,.297,H.gold,10,.023);
    else k.drum(p,.038,level-.426,.449,H.gold,10,.137);
    const elbow=f(s*4.143,2.15),pin=f(s*8,.832);
    rod(k,cap,elbow,y,y,.372,H.bronze,.339);
    rod(k,elbow,pin,y,y,.372,H.bronze,.339);
    rod(k,elbow,pin,y+.021,y+.021,.133,H.brass,.381);
    rod(k,cap,elbow,y+.021,y+.021,.133,H.brass,.381);
    button(k,elbow,y,.285,.413,H.bronze);
    button(k,elbow,y,.115,.499,H.gold);
    rod(k,f(s*8),pin,y,y,.628,H.iron);
    button(k,pin,y,.694,.39,H.bronze);
    button(k,at(pin,0,0,.211),y,.542,.186,H.brass);
    button(k,at(pin,0,0,.349),y,.318,.156,H.gold);
  }
  button(k,cap,y,.641,.5,H.bronze);
  button(k,at(cap,0,0,.308),y,.363,.184,H.brass);
  hoop(k,at(cap,0,0,.253),y,.557,.079,.119,H.brass,0,0,360,24);
  motion(k,p,y,0,'spin',5.6/28,()=>{
    for(const s of both){
      const limb=meridian(k,p,y,rad(43*s),s<0?3.183:3.564,1.072,
        s<0?1.143:1.466,.174,.184,s<0?H.brass:H.gold);
      const [q,h]=limb(0),[m,j]=limb(Math.PI);
      rod(k,q,m,h,j,.135,H.bronze);
      if(s>0){
        const [planet,v]=limb(-.473);
        orb(k,planet,v,.289,0,H.gold);
      }
    }
    orb(k,p,y,1.09,0,H.gold);
    hoop(k,p,y,1.43,.193,.36,H.bronze);
    hoop(k,p,y,1.31,.091,.44,H.brass);
    rod(k,f(-1.46),f(1.46),y,y,.18,H.bronze);
  });
}

// Drill the spandrels through both cheeks of the beam. Each sector
// extends half a pitch either side of its bore, with a square border
// meeting the next sector. Inside the square a filed bevel leads into
// a cylindrical hole. The arc is elliptical but the bores are round.
function web(k,p){
  const rx=12.105,ry=7.525,y=4.88+k.y,count=36,step=Math.PI/count;
  for(let j=0;j<count;j++){
    const a=(j+.5)*step-Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const length=Math.hypot(rx*c,ry*s),C=rx*c/length,S=ry*s/length;
    const x=p[0]+rx*s,h=y+ry*c;
    const edge=i=>{
      const u=i*Math.PI/8,v=Math.cos(u),w=Math.sin(u),g=Math.max(Math.abs(v),Math.abs(w));
      const angle=a+step*.5*v/g,offset=.465*w/g;
      const point=(r,z)=>[x+r*(C*v+S*w),h+r*(-S*v+C*w),p[1]+z];
      const border=z=>[p[0]+(rx+offset)*Math.sin(angle),y+(ry+offset)*Math.cos(angle),p[1]+z];
      return [border(.82),point(.246,.82),point(.191,.759),point(.191,-.759),
        point(.246,-.82),border(-.82)];
    };
    let last=edge(0);
    const colors=[H.bronze,H.brass,H.iron,H.brass,H.bronze,H.bronze];
    for(let i=1;i<=16;i++) {
      const next=edge(i),outer=(i-1)%8;
      for(let q=0;q<((outer>=2&&outer<=5)?6:5);q++){
        const l=(q+1)%6;
        k.batch.face([last[l],last[q],next[q],next[l]],colors[q],1,'band');
      }
      last=next;
    }
    k.record([x,p[1]],step*length+.04,1.64,h-k.y-.465,.93,0,H.bronze,'arch',Math.atan2(-S,C));
  }
}

// A slack keeper chain either side of each pin. The shackles
// sit on a stationary plate between the wheel and the suspension.
function keeperPlate(k,p,y){
  const f=axes(p,0),low=y-2.417;
  k.section(p,0,[[-.236,low],[.236,low],[.592,y],[-.592,y]],.193,H.bronze);
  button(k,p,low,.431,.322,H.brass);
  button(k,p,low,.243,.416,H.bronze);
  for(const s of both){
    const end=f(1.717*s);
    rod(k,p,end,y,y-.423,.228,H.bronze);
    const shape=t=>[s*(.317+1.4*(2*t-t*t)),low+1.994*t*t];
    for(let i=0;i<10;i++){
      const [x,h]=shape((i+.5)/10),[X,Y]=shape(i/10);
      const pitch=2*Math.hypot(x-X,h-Y);
      const u=i%2?Math.PI/2:0,v=i%2?-Math.atan2(x-X,h-Y):0;
      hoop(k,f(x),h,.667*pitch,.041,.059,H.iron,u,0,360,10,v);
    }
  }
}

// The two pin centres are exactly 8 m either side of the sun.
// Each 12-tooth idler has a gap on its horizontal diameter.
export function twinBeam(k,suspend) {
  const zone=k.c.lay.items.get('z-twin-beam'),f=axes([zone.x,zone.y],0);
  const axis=13.02,pitch=8/(28+2*12+20);
  const frame=f(0,-1.14);
  for(const s of both)bearingTower(k,f(13.24*s,-.93),s);
  girder(k,frame,0,12.12,26.29,1.86,1.64,16);
  web(k,frame);
  arc(k,frame,0,4.88,12.63,8.05,.137,1.726,H.brass,-90,90,52);
  arc(k,frame,0,4.88,11.77,7.19,.23,1.82,H.brass,-90,90,42);
  // The open webs are tangent to the return of the ellipse.
  for(const s of both){
    const point=x=>f(s*x,-1.14),h=x=>4.88+7.99*Math.sqrt(1-(x/12.57)**2);
    for(let i=0;i<6;i++){
      const x=5.97+i*.96;
      rod(k,point(x),point(x),h(x)-.32,12.48,.19,H.brass,.98);
      rod(k,point(x+.96),point(x),h(x+.96)-.2,12.43,.24,H.bronze,.89);
    }
    for(const x of [7.21,10.15]){
      const top=12.3,r=(top-h(x))*.43;
      hoop(k,point(x),top-r,r,.13,1.31,H.brass,0,0,360,24);
    }
  }
  for(const [n,x,sign] of [[28,0,1],[12,-40*pitch,-1],[12,40*pitch,-1],[20,-8,1],[20,8,1]]){
    const axle=f(x,.4),r=pitch*(n+.78);
    rod(k,f(x,-1.17),f(x,n===12?.6:2.76),axis,axis,n===12?.36:.73,H.iron);
    motion(k,axle,axis,0,'spin',sign*5.6/n,()=>{
      wheel(k,axle,axis,r,0,n,sign===1?H.brass:H.copper);
      hoop(k,axle,axis,.44*r,.051*r,.11*r,H.bronze,0,0,360,24);
    },n===12?Math.PI/n:0);
  }
  yoke(k,f(0,2.41),axis);
  for(const s of both){
    keeperPlate(k,f(s*8,1.451),axis);
    const pin=f(s*8,2.68);
    hoop(k,pin,axis,.76,.15,.43,H.brass);
    suspend(k,pin,axis,7.82,1.91,0,s<0?0:-2.16,.208);
  }
}
