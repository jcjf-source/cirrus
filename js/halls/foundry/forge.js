// Working end of the line. All machine heights start at their bearing
// surfaces. Moving dies, pulley wheels and stocks get separate pivots.
import { made } from './made/made.js';
import {
  F,at,axis,box2,chain,frame,hoop,light,motion,pier,plinth,
  rad,rod,sides,solid,truss,wheel,
} from './works.js';
import { feather } from './wing.js';

import {plume as greyPlume} from '../realms/plume.js';
export const plume=made('plume',greyPlume);

// The fall emerges from a bright throat inside a wider, duller coating.
export const fall=made('fall',function fall(k,p,a,y,lower,w=1.5,drift=0) {
  const t=axis(p,a),h=y-lower;
  light(k,()=>{
    const pts=[[0,1],[.17,.91],[.71,.73],[.94,.76],[1,1.29]];
    for(let i=1;i<pts.length;i++){
      const [l,r]=pts[i-1],[u,b]=pts[i];
      for(const [s,v,c] of [[1,.67,F.ember],[.78,.7,F.fire],[.42,.73,F.hot],[.181,.745,F.whiteHot]]){
        const outline=(j,x)=>box2(t(0,j*drift),w*x*s,w*x*v,a);
        k.slab(outline(u,b),y-u*h,h*(u-l),c,outline(l,r));
      }
    }
  });
});
export const basin=made('basin',function basin(k,p,a,w=5,d=4,h=.68) {
  const t=axis(p,a);
  k.box(p,w,d,0,h*.32,F.black,a);
  for(const s of sides){
    k.box(t(s*(w-.41)/2),.41,d,h*.31,h*.69,F.slate,a);
    k.box(t(0,s*(d-.41)/2),w-.79,.41,h*.31,h*.69,F.iron,a);
  }
  light(k,()=>{
    k.box(p,w-.79,d-.79,h*.3,h*.58,F.ember,a);
    k.box(p,w-.98,d-1,.869*h,h*.032,F.fire,a);
    k.drum(p,Math.min(w,d)*.285,h*.9,h*.037,F.hot,13);
  });
  solid(k,p,w,d,a);
});

export const stack=made('stack',function stack(k,p,a,h,r=2,y=0,smoke=true){
  const tube=(l,u,s,t,c)=>k.drum(p,s*r,y+l*h,(u-l)*h,c,12,t*r,a);
  tube(0,.12,1.19,1.05,F.black);
  tube(.12,.78,1.03,.74,F.rust);
  tube(.78,.87,.8,.81,F.iron);
  tube(.87,.94,.78,.94,F.copper);
  tube(.94,1,.97,.97,F.black);
  tube(.973,.989,.982,.982,F.brass);
  tube(1,1.001,.81,.81,F.coal);
  for(const v of [.13,.37,.65,.775])tube(v,v+.028,1.187-v*.426,1.176-v*.426,F.iron);
  if(!y)solid(k,p,r*2.4,r*2.4,a);
  if(smoke)plume(k,p,y+h,r*1.44,r*5.4,true);
});

export const furnace=made('furnace',function furnace(k,p,a,s=1,{pour=true,smoke=true,h=19,depth=.7}={}){
  const t=(x,z=0)=>at(p,a,x*s,z*s);
  plinth(k,p,a,8*s,7.84*s,1.23*s);
  const tube=(l,u,r,r2,c)=>k.drum(p,r*s,l*s,(u-l)*s,c,12,r2*s,a);
  tube(1.22,8.88,3.78,3.78,F.iron);
  tube(8.88,11.74,3.79,1.71,F.copper);
  for(const v of [1.43,3.68,8.37,9.03])tube(v,v+.37,3.98,3.91,F.black);
  for(let j=0;j<12;j++){
    const b=a+Math.PI*j/6,q=at(p,b,3.73*s);
    if(j!==3){
      k.box(q,.34*s,.31*s,1.62*s,6.86*s,F.bronze,b);
      if(j%2)light(k,()=>k.box(q,.45*s,.148*s,2.44*s,4.45*s,F.fire,b));
    }
    rod(k,at(p,b,3.75*s),at(p,b,1.72*s),9.28*s,11.77*s,.193*s,F.black);
  }
  stack(k,p,a,(h-11.45)*s,1.77*s,11.45*s,smoke);
  const lip=t(0,3.98);
  for(const [r,w,d,c] of [[1.94,.46,1.27,F.rust],[1.57,.28,1.43,F.brass],[1.34,.24,1.58,F.black]])
    hoop(k,lip,5.67*s,r*s,w*s,d*s,c,a,0,360,20);
  light(k,()=>{
    for(const [r,d,c] of [[1.12,1.5,F.ember],[.871,1.54,F.fire],[.57,1.56,F.hot]])
      hoop(k,lip,5.67*s,r*s,r*s*.99,d*s,c,a,0,360,20);
  });
  if(!pour)return;
  for(const v of sides)rod(k,t(v*.92,4.14),t(v*.92,6.26),4.88*s,4.34*s,.37*s,F.iron);
  rod(k,t(0,4.14),t(0,6.34),4.78*s,4.15*s,.34*s,F.rust,2.11*s);
  light(k,()=>rod(k,t(0,4.23),t(0,6.39),5.42*s,4.53*s,.62*s,F.hot,1.53*s));
  basin(k,t(0,6.46),a,4.75*s,4.44*s,depth*s);
  fall(k,t(0,6.32),a,4.78*s,depth*.86*s,1.53*s,.33*s);
  if(smoke)plume(k,t(.36,6.8),.62*s,1.44*s,3.56*s,true);
});

// The crucible is pitched about two trunnions. Its staves, banding,
// sight of molten metal and the spill point all use the same transform.
export const ladle=made('ladle',function ladle(k,p,a,s=1,{pour=true,h=15,depth=.79}={}){
  const t=(x,z=0)=>at(p,a,x*s,z*s);
  const u=pour?rad(56):0,cy=8.8,cs=Math.cos(u),sn=Math.sin(u);
  const point=(x,y,z)=>[...t(x,y*sn+z*cs),(cy+y*cs-z*sn)*s];
  const segments=16;
  k.record(p,6.4*s,7.1*s,(cy-3.61)*s,7.21*s,a,F.copper,"crucible");
  const ring=(y,r)=>Array.from({length:segments},(_,i)=>point(
    Math.sin(i*Math.PI*2/segments)*r,y,Math.cos(i*Math.PI*2/segments)*r));
  const vertex=([x,z,y])=>[x,y+k.y,z];
  const band=(l,r,b,v,c)=>{
    const q=ring(l,r),u=ring(b,v);
    for(let i=0;i<segments;i++){
      const j=(i+1)%segments;
      k.batch.face([q[i],q[j],u[j],u[i]].map(vertex),c,i%2?1:.93);
    }
    return u;
  };
  frame(k,t(0),a,11.24*s,h*s,2.61*s,4.14*s);
  for(const v of sides){
    const q=t(v*3.59);
    chain(k,q,(h-1.88)*s,cy*s,.168*s,a);
    k.box(q,.91*s,1.32*s,(cy-.57)*s,1.31*s,F.iron,a);
    hoop(k,t(v*3.88),cy*s,.65*s,.19*s,.58*s,F.brass,a+Math.PI/2,0,360,12);
  }
  rod(k,t(-4.16),t(4.16),cy*s,cy*s,.71*s,F.black);
  band(-2.45,2,2.18,3.11,F.copper);
  band(-2.56,2.04,-2.08,2.29,F.black);
  k.batch.face(ring(-2.56,2.04).map(vertex).reverse(),F.iron);
  band(-.14,2.68,.29,2.81,F.iron);
  band(1.67,3.12,2.15,3.24,F.iron);
  band(2.15,3.24,2.19,2.86,F.brass);
  const well=band(2.19,2.86,1.93,2.8,F.rust);
  light(k,()=>{
    k.batch.face(well.map(vertex),F.fire);
    k.batch.face(ring(1.942,2.46).map(vertex),F.hot);
  });
  for(let j=0;j<8;j++){
    const b=Math.PI*j/4;
    const [x,z,y]=point(2.18*Math.sin(b),-2.3,2.18*Math.cos(b));
    const [X,Z,Y]=point(3.08*Math.sin(b),1.87,3.08*Math.cos(b));
    rod(k,[x,z],[X,Z],y,Y,.15*s,F.bronze);
  }
  const [x,z,y]=point(0,2.15,3.11), lip=[x,z];
  basin(k,t(0,3.65),a,6.42*s,4.67*s,depth*s);
  if(!pour)return;
  fall(k,lip,a,y+.31*s,.88*depth*s,1.27*s,.52*s);
  plume(k,t(-.72,3.96),.76*s,1.19*s,5.46*s,true);
});

export const anvil=made('anvil',function anvil(k,p,a,s=1,y=0) {
  const t=axis(p,a);
  const plate=(w,d,l,h,c)=>k.box(p,w*s,d*s,y+s*l,s*h,c,a);
  plate(6.18,3.72,0,.52,F.slate);
  plate(5.74,3.16,.52,.49,F.iron);
  plate(3.2,2.73,1,.94,F.black);
  for(const v of sides)rod(k,t(v*s*1.18),t(v*s*2.21),y+s*1.6,y+s*2.56,.51*s,F.iron,2.57*s);
  plate(5.12,2.92,1.93,.69,F.iron);
  plate(5.42,3.05,2.62,.29,F.steel);
  k.section(p,a,[[2.43,2],[4.51,2.65],[4.51,2.78],[2.43,2.78]].map(([j,h])=>[j*s,y+h*s]),2.33*s,F.lead);
  if(!y)solid(k,p,s*6.18,s*3.72,a);
});

// The head is free to slide through the crosshead. Its low stop
// leaves the thickness of a blank above the fixed die.
export const hammer=made('hammer',function hammer(k,p,a,{press=false,phase=0,active=true}={}){
  const span=press?6.04:9.55,w=press?1.86:2.38,h=press?13:14,d=press?5.87:6.9,t=axis(p,a);
  const head=press?2.57:4.71;
  plinth(k,p,a,span+w,d,.59);
  for(const s of sides){
    const q=t(s*span/2);
    pier(k,q,a,h-2,w,d*.7,true,.58);
    const track=t(s*(head*.5+.23));
    k.box(track,.49,1.87,.56,h-2.74,F.black,a);
    for(const y of [2,9.24])k.bar(q,track,1.55,y,.49,F.copper);
    for(const v of sides)rod(k,t(s*span/2,v*d*.413),t(s*span/2,v*.69),.32,7.26,.42,F.rust);
  }
  truss(k,p,a,span+w,h-2.52,2.52,3.49);
  k.box(p,head*.7,3.9,h-4.28,4.28,F.iron,a);
  for(const y of [h-4.32,h-.43])k.box(p,head*.75,4.03,y,.44,F.bronze,a);
  const axle=t(-span/2+(press?.43:0),d*.39);
  k.box(axle,.74,d*.46,h-3.96,.74,F.black,a);
  const rotate=()=>wheel(k,axle,h-3.58,press?1.48:2.31,a,16,F.copper);
  if(active)motion(k,axle,h-3.58,a,'spin',.38,rotate,phase);
  else rotate();
  const height=press?1.95:2.47,die=press?1.87:2.39;
  plinth(k,p,a,head+.14,4.18,height-.58,F.iron,.58);
  k.box(p,head*.83,3.51,height,.28,F.steel,a);
  light(k,()=>k.box(p,head*.77,3.22,height+.28,.185,F.fire,a));
  const travel=2.08,low=height+.53+travel;
  const draw=()=>{
    k.box(p,head-.04,3.48,low,die,F.black,a);
    for(const y of [low+.18,low+die-.49])k.box(p,head,3.69,y,.28,F.bronze,a);
    if(press)k.drum(p,head*.46,low-.057,.79,F.steel,8);
    k.box(p,head*.39,1.93,low+die-.13,h-low-die-1.91,F.steel,a);
    k.box(p,head*.53,2.31,h-2.17,.27,F.iron,a);
  };
  if(active)motion(k,p,low,a,'slide',1.38,draw,phase,travel);
  else draw();
});

export const heap=made('heap',function heap(k,p,a,y,w=5,load='ingots'){
  const t=(x,z=0)=>at(p,a,x*w,z*w);
  if(load==='feathers'){
    // A fan of full blades in the gold dish, including the marked one.
    for(let i=-3;i<=3;i++){
      const h=i===0?.56:.49-Math.abs(i)*.074;
      const foot=t(i*.062,-.27+i*.027),tip=t(i*.138,-.18+i*.027);
      rod(k,foot,tip,y,y+h*w,.135*w,i%2?F.gold:F.brass,.069*w);
      const blade=[[(i*.138-.065)*w,y+h*w],[(i*.138+.065)*w,y+h*w],[i*.171*w,y+(h+.224)*w]];
      k.section(t(0,-.18+i*.027),a,blade,.065*w,F.gold);
    }
    for(const v of [-1,0,1])feather(k,t(0,.19+v*.129),a,y+w*(.149+v*.059),w*.861,'cut',false,F.brass);
    return;
  }
  if(load==='scrap'){
    for(let i=0;i<7;i++){
      const b=a+rad((i%2?1:-1)*(27+8*i));
      const c=i%2?F.rust:F.iron;
      const q=t((i%2?1:-1)*.143,(i-3)*.069);
      // A bundle of returned blades, heels together and tips projecting.
      const l=(.78+(i%3)*.102)*w;
      const end=at(q,b,l*.41);
      rod(k,at(q,b,-l*.36),end,y+.033*w,y+l*.23,.064*w,c,.12*w);
      rod(k,end,at(end,b,.32*w),y+l*.23,y+w*.159,.048*w,c,.103*w);
    }
    feather(k,t(0,.25),a,y+w*.137,w*.85,'cut',false,F.steel);
    return;
  }
  if(load==='coal'){
    for(let j=0;j<3;j++){
      const m=3-j;
      for(let u=0;u<m;u++)for(let v=0;v<m;v++){
        const q=t((u-(m-1)*.5)*.217,(v-(m-1)*.5)*.217);
        const lit=(u+v+2*j)%3===0;
        const stone=()=>k.drum(q,w*.143,y+j*.121*w,w*.188,lit?F.fire:F.coal,6,w*.094,a+j*.57);
        if(lit)light(k,stone);else stone();
      }
    }
    return;
  }
  for(let j=0;j<3;j++){
    for(let u=0;u<3-j;u++){
      const q=t((u-1+j/2)*.237);
      k.slab(box2(q,w*.226,w*.643,a),y+j*.136*w,.137*w,load==='steel'?(j%2?F.lead:F.steel):j%2?F.copper:F.bronze,box2(q,w*.182,w*.54,a));
      k.record(q,w*.226,w*.643,y+j*.136*w,.137*w,a,F.copper,'ingot');
    }
  }
});
export const stock=made('stock',function stock(k,p,a,w=5,load='ingots'){
  plinth(k,p,a,w,w*.84,.83);
  heap(k,p,a,.83,w*.85,load);
});

export const pan=made('pan',function pan(k,p,a,h,bottom,load='feathers',r=3) {
  const y=bottom+.59;
  k.drum(p,r*.43,bottom,.61,F.iron,16,r,a);
  k.drum(p,r,y,.21,F.bronze,16,r*1.014,a);
  k.drum(p,r*.922,y+.21,.079,F.black,16);
  if(load)heap(k,p,a,y+.289,r*1.61,load);
  const drop=h-Math.min(2.21,(h-bottom)*.19);
  chain(k,p,h,drop,.19,a);
  hoop(k,p,drop,.46,.174,.234,F.brass,a,0,360,14);
  for(let i=0;i<3;i++){
    const q=at(p,a+Math.PI*(.5+2*i/3),r*.965);
    rod(k,q,p,y+.14,drop,.145,F.black);
    k.drum(q,.164,y+.12,.28,F.copper,8);
  }
  if(bottom<2.33)solid(k,p,2*r,2*r,a);
});
