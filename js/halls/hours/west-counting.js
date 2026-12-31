// Sections of the counting house, from the covered drawer aisle to the
// open altar court. All gallery levels land on the tower grid.
import { H, at, polar, rad, angle, len, rod, hoop, gear, motion, column } from './kit.js';
import { sides, rail, seal, rose, lintel } from './west-arcades.js';
import { chain, pendant, outcrop } from './metalwork.js';

// The central slot in the barrel lights the drawer fronts. The ribs
// spring off the two high stacks at either end of each side gallery.
export function barrel(k,p) {
  const t=Math.PI/2,span=46,r=16.22;
  for(const s of sides){
    const z=p[1]+17.6*s;
    const beam=[p[0],z],q=at(beam,0,0,-s*4.76);
    k.box(beam,span,4.92,20.93,2.52,H.stone);
    k.box(beam,span+.72,5.46,23.45,.42,H.marble);
    k.box(q,span,3.39,10.62,.64,H.stone);
    k.box(q,span,3.68,11.26,.17,H.brass);
    const ledge=z-s*6.32;
    rail(k,[p[0]-23,ledge],[p[0]+23,ledge],11.43,1.13);
    for(let j=-2;j<=2;j++){
      const x=p[0]+j*10;
      rod(k,[x,z-2.33*s],[x,ledge],7.88,10.94,.39,H.bronze,.55);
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
  const band=(r,w,b,col)=>k.ring(p,r,w,b,.006,col,0,360,96);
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

// Links hanging above the scale pans face across the round court.
export function finial(k,p,a,s,y) {
  for(const face of sides) {
    const q=at(p,a,0,face*.6*s);
    hoop(k,q,y+9.1*s,1.33*s,.126*s,s*.21,H.gold,a,0,360,28);
    k.drum(at(p,a,face*.34*s),.127*s,y+2*s,5.4*s,H.bronze,8);
  }
  for(const side of sides){
    const q=at(p,a,side*6.91*s);
    const cheek=at(p,a,side*1.28*s);
    rod(k,cheek,at(p,a,side*4*s),y+(8.51-side*.1)*s,y+(8.7-side*.26)*s,.26*s,H.brass,.58*s);
    rod(k,at(p,a,side*4*s),q,y+(8.7-side*.26)*s,y+(8.68-side*.42)*s,.18*s,H.gold,.52*s);
    chain(k,q,y+(8.66-side*.42)*s,y+(7.57-side*.42)*s,a,s*.168);
  }
}
