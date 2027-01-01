// The same casting is recognisable all along the line. Its third primary
// has a V cut into the edge. It is stapled shut after riveting and the
// discarded casting below the line has split down to the quill.
import { made } from './made/made.js';
import {Matrix4,Quaternion,Vector3} from '../../three.js';
import { F,at,axis,angle,rod,plinth,light,chain,sides,motion,orb } from './works.js';

// A single blade, in local profile coordinates. Keeping the cut as an
// actual break in the outline lets it read against lit stone or sky.
function blade(draw,start,end,width,z,tone,ridge,state,depth) {
  const a=angle(start,end), length=Math.hypot(end[0]-start[0],end[1]-start[1]);
  const pt=(x,w)=>at(start,a,x*length,w*width);
  const body=[[0,-.22,.22],[.16,-.86,.83],[.46,-.95,1],[.67,-.79,.84]];
  if(state)body.push([.74,-.68,state==='split'?-.58:-.17],[.83,-.49,.58]);
  body.push([.975,-.104,.153],[1,-.014,.014]);
  for(let i=1;i<body.length;i++){
    const [l,d,u]=body[i-1],[r,e,v]=body[i];
    draw([pt(l,d),pt(r,e),pt(r,v),pt(l,u)],z,depth,tone);
  }
  const stop=state?.694:.93;
  draw([pt(0,-.075),pt(stop,-.092),pt(stop,.074),pt(0,.11)],z,depth*1.16,ridge);
  if(state==='sewn')for(const t of [.09,.37]){
    draw([pt(.646,t),pt(.845,t),pt(.845,t+.145),pt(.646,t+.145)],z,depth*1.44,F.copper);
  }
}

export const wing=made('wing',function wing(k,p,a,y,w,{side=1,state='cut',flat=false,metal=F.brass,
  edge=F.gold,dark=F.bronze,open=false,blank=false,glow=false}={}){
  const pt=axis(p,a),d=w*.028;
  function draw(points,offset,depth,c) {
    if(flat)k.slab(points.map(([u,v])=>pt(side*u*w,-v*w)),y+w*offset-depth*.5,depth,c);
    else k.section(pt(0,offset*w),a,points.map(([u,v])=>[u*w*side,y+v*w]),depth,c);
  }
  const shape=()=>{
    // The outside edge is a rolled beam. Thin ribs remain on the
    // empty trial frame, before the overlapping skins have been put on.
    for(const [l,r] of [[[0,0],[.24,.32]],[[.24,.32],[.59,.42]],[[.59,.42],[.99,.49]]]){
      const b=angle(l,r),s=l[0]>.55?.013:.028;
      draw([at(l,b,-.007,-s),at(r,b,.01,-s),at(r,b,.01,s),at(l,b,-.007,s)],0,d*1.55,edge);
    }
    const tips=[[1,.493],[.99,.366],[.952,.231],[.891,.103],[.765,-.008],[.596,-.103],[.414,-.166]];
    for(let j=0;j<tips.length;j++){
      const x=.42-j*.057;
      const y=x<.24?x*.32/.24:.32+(x-.24)*.1/.35;
      const start=[x,y];
      const col=blank?dark:(j%2===0?metal:edge);
      blade(draw,start,tips[j],open?.019:.057,.004*j,col,open?edge:dark,j===2?state:null,d);
    }
    if(!open)for(let j=0;j<5;j++){
      const start=[.301-j*.069,.336-j*.072];
      blade(draw,start,[.655-j*.092,.412-j*.106],.058,.037-j*.0017,blank?dark:j%2?dark:metal,edge,null,d*.84);
    }
    draw([[-.04,-.058],[.11,-.052],[.179,.19],[.028,.169]],0,d*2.7,dark);
  };
  if(glow)light(k,shape);else shape();
});

export const feather=made('feather',function feather(k,p,a,y,L,state='cut',flat=false,tone=F.brass){
  const t=axis(p,a);
  const shape=(P,z,d,c)=>{
    if(flat) k.slab(P.map(([x,v])=>t(x,v)),y+z,d,c);
    else k.section(t(0,z),a,P.map(([x,v])=>[x,y+v]),d,c);
  };
  blade(shape,[-L*.5,0],[L*.5,0],L*.146,0,tone,F.copper,state,L*.036);
});

// A pair of shackles through the root casting. A moving frame flaps
// about the two roots. The pulley block and the ropes stay fixed.
export const suspended=made('suspended',function suspended(k,p,a,h,w,opts={}){
  const t=axis(p,a),lift=h-w*(opts.flap?.732:.65);
  for(const s of sides){
    const q=t(s*w*.057);
    chain(k,q,h,lift,.085*w**.45,a);
    k.box(q,.139*w,.139*w,lift-.061*w,.144*w,F.iron,a);
    const draw=()=>wing(k,q,a,lift,w,{side:s,...opts});
    if(opts.flap)motion(k,q,lift,a,'swing',.86,draw,s<0?Math.PI:0,.156);
    else draw();
  }
  rod(k,t(-w*.143),t(w*.143),lift,lift,w*.058,F.copper,w*.136);
});

// The print of the wing on the underside of the open lid.
const pressed=made('pressed',function pressed(k,p,a,size,front,pin,open){
  const pt=axis(p,a),t=(x,z=0)=>pt(x*size,z*size),sn=Math.sin(open),cs=Math.cos(open);
  // Flatten the stamp against the underside so its low point stays
  // above the hot casting even when the two lips meet.
  const v=k.batch.positions,first=v.length;
  wing(k,t(-4.43,1.46),a,0,9.02*size,{flat:true,metal:F.ember,edge:F.fire,dark:F.rust});
  for(let j=first;j<v.length;j+=3){
    const x=v[j]-front[0],z=v[j+2]-front[1];
    const d=z*Math.cos(a)-x*Math.sin(a),h=-.51*size+.24*(v[j+1]-k.y);
    const dz=(cs-1)*d-sn*h;
    v[j]-=Math.sin(a)*dz;v[j+2]+=Math.cos(a)*dz;v[j+1]=k.y+pin+sn*d+cs*h;
  }
});

// A deep iron match plate with locator pins, the feather recess and
// a broad hinged cope. The raised lid has two load-bearing chain stays.
export const mould=made('mould',function mould(k,p,a,size=1,{lit=false,raised=false}={}){
  const pt=axis(p,a),t=(x,z=0)=>pt(x*size,z*size);
  plinth(k,p,a,12*size,8*size,1.13*size,F.rust);
  k.box(p,11.48*size,7.63*size,1.13*size,.22*size,F.black,a);
  for(const s of sides) {
    k.box(t(s*5.44),.52*size,7.7*size,1.34*size,.38*size,F.steel,a);
    for(const j of sides)k.drum(t(s*5.44,j*3.36),.26*size,1.7*size,.38*size,F.brass,8);
    k.box(t(0,s*3.64),10.54*size,.39*size,1.34*size,.38*size,F.steel,a);
  }
  wing(k,t(-4.43,1.46),a,1.45*size,9.02*size,{flat:true,blank:!lit,
    metal:lit?F.hot:F.iron,edge:lit?F.whiteHot:F.slate,dark:lit?F.fire:F.iron,glow:lit});
  if(!raised)return;
  // The exported pose is the open mould. Both cheeks, the impression
  // and the cable eyes close about the same transverse hinge pin.
  const height=12.5*size,front=t(0,-3.62),pin=2.62*size,open=7*Math.PI/18;
  const bearing=a-Math.PI/2,speed=2*Math.PI/10;
  const lower=time=>{
    const f=Math.min(1,Math.max(0,.5-.75*Math.cos(time*speed)));
    return open*f*f*(3-2*f);
  };
  const lid=(m,time)=>{
    const {mesh,axis,centre}=m;
    mesh.quaternion.setFromAxisAngle(axis,lower(time));
    mesh.position.copy(centre).applyQuaternion(mesh.quaternion).negate().add(centre);
  };
  const move=(origin,h,kind,draw,animate)=>{
    motion(k,origin,h,bearing,kind,speed,draw,0,open);
    k.c.motions.at(-1).animate=animate;
  };
  for(const s of sides) {
    const q=t(6.11*s,-3.62);
    plinth(k,q,a,1.59*size,2.5*size,height-.88*size,F.iron);
    k.box(t(5.44*s),.52*size,7.7*size,1.72*size,.46*size,F.steel,a);
    k.box(t(0,s*3.64),10.42*size,.37*size,1.72*size,.46*size,F.bronze,a);
    k.box(t(5.44*s,-3.62),.46*size,.94*size,2.18*size,.83*size,F.copper,a);
  }
  rod(k,t(-5.74,-3.62),t(5.74,-3.62),pin,pin,.34*size,F.brass);
  k.box(front,13.6*size,1.14*size,height-.91*size,.91*size,F.iron,a);

  const sn=Math.sin(open),cs=Math.cos(open);
  const tip=(x,v,h)=>t(x,-3.62+v*cs-h*sn);
  const rise=(v,h)=>pin+(v*sn+h*cs)*size;
  const eye=(s)=>tip(3.82*s,7.05,.65),eyeY=rise(7.05,.65);
  move(front,pin,'hinge',()=>{
    // The closed face seats on the lip at 2.18 m. The two bronze
    // straps sit on the outside, leaving the impression unobstructed.
    const cap=(u0,u1,b,h,d,c)=>{
      const profile=[[u0,b],[u1,b],[u1,h],[u0,h]]
        .map(([v,y])=>[(v*cs-y*sn)*size,rise(v,y)]);
      k.section(front,a+Math.PI/2,profile,d*size,c);
    };
    cap(0,7.54,-.44,.44,10,F.iron);
    for(const u of [.84,7.05])cap(u-.26,u+.26,.43,.55,10.26,F.bronze);
    for(const s of sides)orb(k,eye(s),eyeY,.29*size,a,F.brass);
  },lid);

  if(lit)light(k,()=>move(front,pin,'hinge',()=>{
    pressed(k,p,a,size,front,pin,open);
  },lid));

  for(const s of sides){
    const top=t(s*3.82,-3.62),y=height-1.12*size;
    k.box(top,.72*size,.83*size,y-.11*size,.57*size,F.copper,a);
    const cable=reach(k,top,y,front,pin,eye(s),eyeY,lower);
    move(top,y,'hoist',()=>rod(k,top,eye(s),y,eyeY,.16*size,F.black),cable);
  }
});

// Scale along the hoist line only. Its top stays on the drum while
// its lower end follows a circular path on the moving lid.
function reach(k,top,y,front,pin,eye,eyeY,lower){
  const fixed=new Vector3(top[0],k.y+y,top[1]);
  const pivot=new Vector3(front[0],k.y+pin,front[1]);
  const arm=new Vector3(eye[0],k.y+eyeY,eye[1]).sub(pivot);
  const dir=new Vector3(),unit=new Vector3(0,0,1),q=new Quaternion(),scale=new Vector3(1,1,1);
  const pose=(matrix,v)=>{
    scale.z=v.length();
    q.setFromUnitVectors(unit,v.normalize());
    return matrix.compose(fixed,q,scale);
  };
  const rest=pose(new Matrix4(),dir.copy(arm).add(pivot).sub(fixed)).invert();
  return ({mesh,axis},time)=>{
    dir.copy(arm).applyAxisAngle(axis,lower(time)).add(pivot).sub(fixed);
    mesh.matrixAutoUpdate=false;
    pose(mesh.matrix,dir).multiply(rest);
    mesh.matrixWorldNeedsUpdate=true;
  };
}
