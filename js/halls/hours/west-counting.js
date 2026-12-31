// Sections of the counting house, from the covered drawer aisle to the
// open altar court. All gallery levels land on the tower grid.
import { H, at, polar, rad, angle, len, rod, hoop, gear, motion, column, turn, orb, wheel } from './kit.js';
import { sides, seal, rose, lintel } from './west-arcades.js';
import { pendant, outcrop } from './metalwork.js';

// A continuous light brass gallery above the dark drawer faces.
// Each upright, curved fillet and shelf bracket shares the same pitch.
function gallery(k,x,z,s,span) {
  const n=48,L=span/n,y=11.43;
  const piers=s<0?[-23,-12.8,-2.6,23]:[-23,-10.24,10.24,23];
  const pt=j=>[x+L*j,z];
  for(const [h,w,d,c] of [[0,.219,.138,H.bronze],[1.061,.192,.091,H.brass],
    [1.146,.234,.063,H.bronze]])k.bar(pt(-n/2),pt(n/2),w,y+h,d,c);
  for(let j=-n/2;j<=n/2;j++){
    const wide=j%4===0,w=wide?.119:.064;
    k.box(pt(j),w,w,y+.106,1.029,wide?H.brass:H.bronze);
    if(j<n/2)hoop(k,pt(j+.5),y+.627,L/2,.052,.076,H.bronze,0,-90,90,5);
    if(!wide)continue;
    const q=pt(j);
    k.drum(q,.111,y+1.198,.078,H.brass,6,.072);
    k.bar(q,at(q,0,0,s*3.43),.145,10.502,.197,H.bronze);
    if(piers.some(v=>Math.abs(v-j*L)<3.09))
      hoop(k,q,7.494,3.203,.138,.149,H.bronze,s*Math.PI/2,0,90,9);
  }
}

// The central slot in the barrel lights the drawer fronts. The ribs
// spring off the two high stacks at either end of each side gallery.
export function barrel(k,p) {
  const t=Math.PI/2,span=46,r=16.22;
  for(const s of sides){
    const z=p[1]+17.6*s;
    const beam=[p[0],z],q=at(beam,0,0,-s*4.76);
    k.box(beam,span,4.92,20.93,2.52,H.stone);
    k.box(beam,span+.72,5.46,23.45,.42,H.marble);
    k.box(q,span,3.39,10.62,.64,H.heartwood);
    k.box(q,span,3.68,11.26,.17,H.brass);
    const ledge=z-s*6.32;
    gallery(k,p[0],ledge,s,span);
    for(let j=-2;j<=2;j++){
      const x=p[0]+j*10;
      if(!j)continue;
      const u=[x,ledge+s*1.53];
      k.box(u,.74,.93,11.42,9.67,H.stone);
      k.box(u,.94,4.57,20.7,.39,H.brass);
    }
    for(const [a,b] of [[-90,-67],[-66,-43],[-42,-18]]){
      const arc=(v,w,colour)=>hoop(k,p,22.61,v,w,span,colour,t,s*a,s*b,14);
      arc(r,.62,H.dark);
      arc(r-.61,.16,H.base);
    }
    for(const d of [18,42,66,90]){
      const v=rad(s*d),c=at(p,t,Math.sin(v)*(r-.65));
      k.box(c,span,.61,22.41+Math.cos(v)*(r-.65),.78,H.bronze);
    }
  }
  for(let j=-2;j<=2;j++){
    const v=[p[0]+j*span/4,p[1]];
    hoop(k,v,22.61,r+.38,1.26,1.31,H.stone,t,-90,90,28);
    hoop(k,v,22.61,r-.87,.22,1.52,H.brass,t,-90,90,28);
    if(j%2)continue;
    // Horizontal gear faces the floor. The shaft hangs on the ridge
    // even where the vault opens to the sky.
    k.drum(v,.38,30.28,8.11,H.iron,12);
    k.drum(v,.91,31.11,.47,H.brass,12);
    motion(k,v,31.78,0,'turn',j?.21:-.21,()=>gear(k,v,31.78,6.1,28,H.bronze));
    pendant(k,v,30.49,11.67,1.65,t);
  }
}

// The altar occupies a circle only 3.5 m across. The outer steps are
// represented by flat marble joints so the arena floor stays level.
export function dais(k,p) {
  // Continuous inlaid rings need only the exposed surface.
  const band=(r,w,b,col)=>{
    const pt=(i,R)=>{
      const [x,z]=polar(p,R,i*3.75);
      return [x,k.y+b+.006,z];
    };
    for(let j=0;j<96;j++)
      k.batch.face([pt(j,r),pt(j,r-w),pt(j+1,r-w),pt(j+1,r)],col,1,'band');
  };
  for(const [r,w,col] of [[7.12,1.12,H.pale],[7.53,.4,H.bronze],
    [12.74,.32,H.brass],[19.98,1.61,H.dark],[20.46,.48,H.bronze],[20.58,.105,H.gold]])
    band(r,w,.028,col);
  for(let i=0;i<48;i++) {
    const a=i*7.5;
    const tile=(r,w,c,y)=>k.ring(p,r,w,y,.004,c,a+.09,a+7.41,3);
    tile(18.33,5.39,i%2?H.marble:0xd7d0c2,.025);
    tile(19.89,1.39,i%2?H.bronze:H.dark,.035);
    if(i%3)k.drum(polar(p,19.13,a+3.75),.163,.041,.005,H.brass,8);
    if(i%4===0)k.bar(polar(p,7.53,a),polar(p,18.46,a),.122,.034,.007,H.bronze);
  }
  for(let i=0;i<8;i++){
    const a=45*i,q=polar(p,15.45,a);
    if(i%2)seal(k,q,2.27);
    else rose(k,q,2.54,8,a);
    if(i%2){
      // The four returns are centred between stair aprons.
      k.ring(p,6.21,4.36,.023,.009,H.stone,a-22.5,a+22.5,6);
      k.ring(p,6.09,4.16,.032,.006,H.pale,a-21.9,a+21.9,6);
      k.ring(p,5.68,.14,.039,.006,H.brass,a-21.9,a+21.9,6);
    }else{
      for(let j=0;j<8;j++){
        const l=2.03+.52*j,w=l*.8;
        k.box(polar(p,l,a),w,.501,.031,.008,H.marble,rad(a));
        k.box(polar(p,l+.22,a),w,.075,.039,.005,H.base,rad(a));
      }
    }
  }
  for(let i=0;i<12;i++){
    const a=30*i;
    k.ring(p,28.31,5.86,.022,.004,i%2?H.marble:0xd2cbbf,a+.2,a+29.8,9);
    if(i>3&&i<8){
      const v=polar(p,25.64,a+15);
      k.drum(v,2.39,.026,.005,H.stone,32);
      k.drum(v,2.22,.031,.004,H.marble,32);
      rose(k,v,2,8,a);
    }
  }
  for(const r of [22.7,28.48])band(r,.16,.038,H.bronze);
  for(const r of [2,6.23,10.86,11.25,14.01,21.93])band(r,.114,.046,H.brass);
}

// The marble face has a real underside and a second order of arches
// below the parapet rather than a single smooth inverted cone.
export function undercroft(k,p) {
  outcrop(k,p,k.part.outline,-3.1,25);
  const rim=i=>polar(p,33.31,18*i);
  for(let i=0;i<20;i++){
    const v=rim(i),u=rim(i+1),a=angle(v,u);
    const q=at(v,a,len(v,u)/2);
    k.box(v,2.58,2.91,-13.86,13.86,H.stone,a);
    k.box(v,3.14,3.51,-8.52,.84,H.marble,a);
    k.box(v,3.36,3.6,-8.86,.34,H.bronze,a);
    k.bar(v,u,3.27,-3.42,1.18,H.pale);
    hoop(k,q,-8.11,len(v,u)/2,.95,2.92,H.pale,a,-90,90,12);
    hoop(k,q,-8.11,len(v,u)/2-.79,.19,3.06,H.marble,a,-90,90,12);
  }
}

export function bellBridge(k,u,v,h) {
  const a=angle(u,v),width=len(u,v),centre=at(u,a,width/2);
  const spring=lintel(k,u,v,h,3.6,4.12);
  for(const side of sides){
    const j=at(centre,a,0,side*2.11);
    hoop(k,j,spring,width/2-2.5,.298,.43,H.bronze,a,-90,90,22);
    hoop(k,j,spring,width/2-2.18,.18,.37,H.brass,a,-90,90,22);
    const q=at(centre,a,side*(width/2-2.12),2.51);
    column(k,q,spring,.74,0,a);
  }
  k.bar(u,v,4.57,h,.4,H.marble);
}

// Four small reliefs stand over the drawer banks. Their robes are cut
// into the pilaster. Each keeper holds a closed ledger under one arm.
function keeper(k,p,hand) {
  const pt=(x,z=0)=>at(p,0,x*hand,z);
  k.box(p,.533,.25,7.006,.123,H.marble);
  turn(k,p,7.113,[[0,.206,H.pale],[.071,.224,H.marble],[.727,.139,H.pale],
    [.974,.178,H.white],[1.203,.196,H.pale],[1.292,.079]],10);
  for(let i=-1;i<=1;i++){
    const atX=x=>x*hand;
    const fold=[[i*.126-.043,7.184],[i*.126+.047,7.186],[i*.061+.054,8.16],[i*.061-.013,8.161]];
    k.section(pt(0,.139),0,fold.map(([x,y])=>[atX(x),y]),.095,i===-1?H.pale:H.white);
  }
  hoop(k,p,8.543,.187,.081,.271,H.marble,0,-121,121,10);
  orb(k,pt(0,.061),8.534,.14,0,H.pale);
  const sleeve=(s,h)=>{
    rod(k,pt(s*.161,.011),pt(s*.206,.088),8.297,h,.139,H.marble);
    rod(k,pt(s*.206,.088),pt(-.041,.197),h,h+.177,.101,H.white);
  };
  sleeve(1,7.938);
  sleeve(-1,8.036);
  k.box(pt(.051,.21),.21,.091,7.917,.284,H.pale,hand*.268);
  k.box(pt(.051,.233),.208,.097,8.102,.037,H.bronze,hand*.268);
}

// A rising series of pointed recesses in each face pilaster.
function jamb(k,x,z,side) {
  const q=[x,z+.769];
  for(const [y,h,c,w] of [[1.177,.493,H.pale,1.19],[1.67,.189,H.white,1.22],
    [6.348,.246,H.white,1.234],[6.594,.368,H.bronze,1.149],[6.962,.139,H.pale,1.197],
    [9.412,.362,H.brass,1.251],[9.779,.189,H.white,1.373],[12.442,.437,H.marble,1.358],
    [12.877,.207,H.white,1.431]])k.box([x,z],w,1.923,y,h,c);
  k.box(q,1.062,.174,1.838,10.778,H.marble);
  for(const [b,t,figure] of [[1.844,6.287,false],[7.054,9.368,true],[10.017,12.342,false]]) {
    for(let i=0;i<3;i++){
      const r=.446-.072*i,h=t-.073*i,y=b+.044*i;
      const outline=[[-r,y],[r,y],[r,h-.537],[r*.853,h-.277],[r*.445,h-.091],
        [0,h],[-r*.445,h-.091],[-r*.853,h-.277],[-r,h-.537]];
      k.section(q,0,outline,.212+.058*i,[H.stone,H.white,figure?H.slate:H.pale][i]);
    }
    if(figure)keeper(k,at(q,0,0,.184),side);
  }
}

// Use a turned spindle on the short balustrades framing the balance.
// The returned ends line up with the four corner piers of the ledge.
function guard(k,p,q,y) {
  const a=angle(p,q),L=len(p,q),n=Math.round(L/.425);
  k.bar(p,q,.275,y,.124,H.pale);
  k.bar(p,q,.213,y+.716,.136,H.marble);
  for(const u of [p,q]){
    k.box(u,.343,.348,y,.862,H.pale,a);
    k.box(u,.377,.395,y+.817,.116,H.white,a);
  }
  for(let j=1;j<n;j++){
    turn(k,at(p,a,j*L/n),y,[[.107,.094,H.white],[.194,.091,H.marble],[.383,.063,H.pale],
      [.508,.047,H.marble],[.627,.092,H.white],[.724,.095]],6,a);
  }
}

export function retable(k,x,z) {
  for(const s of sides){
    for(const [i,u] of [2.8,8.4].entries())jamb(k,x+s*u,z,s*(i?1:-1));
    const corner=[x+s*8.567,z+4.98];
    guard(k,[x+s*3.938,corner[1]],corner,1.15);
    guard(k,corner,[corner[0],z+1.153],1.15);
    const v=[x+s*6.314,z+5.197];
    k.box(v,5.209,.143,.184,.448,H.pale);
    k.box(v,5.28,.184,.628,.101,H.brass);
  }
  for(let j=-1;j<=1;j++){
    const u=x+5.6*j,v=[u,z],front=[u,z+.805];
    k.box(v,5.482,1.78,6.379,.163,H.marble);
    k.box(v,5.526,1.71,6.284,.096,H.brass);
    guard(k,[u-2.151,z+.556],[u+2.151,z+.556],6.531);
    if(j){
      for(const R of [.957,1.499]) {
        hoop(k,v,9.451,R,.087,.18,H.bronze,0,-90,90,16);
        for(const s of sides)k.box([u+s*(R-.048),z],.092,.175,6.388,3.074,H.bronze);
      }
      for(let n=-2;n<=2;n++) {
        const t=n*Math.PI/4;
        rod(k,[u+.914*Math.sin(t),z],[u+1.421*Math.sin(t),z],
          9.451+.914*Math.cos(t),9.451+1.421*Math.cos(t),.076,H.brass,.117);
      }
    }else{
      // Hang the train in front of the arch, clear of its keystone.
      // The two pinions are carried by the guard posts. At 45 degrees
      // an 8-tooth tip faces a gap on the central 20-tooth wheel.
      const centre=[x,z+1.286],axis=9.717,inset=2.151;
      wheel(k,centre,axis,2.24,0,20,H.bronze);
      rod(k,centre,[x,-132.39],axis,10.23,.31,H.iron);
      for(const s of sides){
        const t=[x+inset*s,centre[1]],post=[t[0],z+.556];
        rod(k,post,t,axis-inset,axis-inset,.137,H.iron);
        wheel(k,t,axis-inset,.896,0,8,H.brass);
      }
    }
    for(const s of sides) {
      const q=at(front,0,s*1.688);
      hoop(k,q,11.59,.361,.196,.128,H.bronze,0,0,360,12);
      hoop(k,q,11.59,.311,.121,.153,H.brass,0,0,360,12);
    }
    for(let i=-6;i<=6;i++)k.box(at(front,0,i*.31),.157,.32,12.342,.281,H.pale);
  }
}
