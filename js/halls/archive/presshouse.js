// One mechanical drawing for the glimpse through the shutter, the
// Redactor's working press and the small proof press in Errata.
import {piece,C,S,sides,at,foot,solid,trim,rod,wheel,motion,page} from './craft.js';

// Its finished form is sealPress in made/press-machine.js. A level takes it on as `press` among its pieces.
export const press=piece('press',function(k,p,a,scale=1,proof=false) {
  const m=scale,q=(x,z=0)=>at(p,a,x*m,z*m);
  const b=(x,z,w,d,y,h,c)=>k.box(q(x,z),w*m,d*m,y*m,h*m,c,a);
  const beam=(x,u,y,X,U,Y,d,c)=>rod(k,q(x,u),q(X,U),y*m,Y*m,d*m,c);
  foot(k,p,m*24,m*14,a);
  solid(k,p,m*24,m*14,a);
  b(0,0,24,14,0,.54,C.edge);
  b(0,0,23.61,13.7,.54,.37,C.iron);
  b(0,0,14.31,11.46,.91,2.18,C.bronze);
  b(0,0,14.76,12.15,3.09,.49,C.iron);
  b(0,0,10.42,12.46,3.58,.4,C.steel);
  for(const s of sides){
    const x=6.32*s;
    for(const t of sides){
      const z=t*4.12;
      b(x,z,2.14,2.18,3.58,.76,C.steel);
      b(x,z,1.78,1.71,4.34,11.97,C.iron);
      b(x,z,.91,1.74,4.38,11.82,C.steel);
      b(x,z,.33,1.83,4.41,11.62,C.bronze);
      for(const y of [4.61,12.42,14.26,15.98])b(x,z,2.06,2.02,y,.39,C.bronze);
      beam(x,z,11.36,s*2.85,z,14.41,.86,C.iron);
      beam(s*10.71,z,.91,x,z,9.88,.91,C.steel);
    }
    b(x,0,2.18,10.51,14.57,1.84,C.bronze);
    b(0,4.12*s,13.22,1.86,14.39,1.74,C.iron);
    b(0,4.12*s,13.98,1.98,15.93,.34,C.brass);
    // Each pair shares its pitch. The smaller upper wheel turns
    // 32/24 as fast, counter to its driver, a half tooth out of phase.
    const dx=s*8.87,turn=s*.71,gap=4.38;
    b(dx,0,1.59,3.11,.91,12.91,C.iron);
    for(const [i,n] of [32,24].entries()) {
      const y=7.32+gap*i,y0=y*m,R=gap*n/56,r=R/(1-1.34/n);
      beam(dx,-1.9,y,dx,6.44,y,.72,C.steel);
      b(dx,0,2.39,4.49,y-.92,1.84,C.bronze);
      beam(x,0,y,dx,0,y,.87,C.steel);
      const t=q(dx,5.94);
      const animate=()=>wheel(k,t,y0,r*m,a,n,i?C.steel:C.brass);
      if(proof)animate();
      else motion(k,t,y0,a,'spin',i?-turn*32/24:turn,animate,i?S/n:0);
    }
    beam(dx,0,12.9,x,0,15.13,.66,C.bronze);
  }
  // Four shoulders and hollow collars leave a real guide for the ram.
  for(const s of sides){
    b(s*3.84,0,3.8,9.46,14.28,1.27,C.steel);
    b(0,s*2.78,3.88,1.68,14.28,1.27,C.steel);
  }
  for(const y of [13.71,15.54]) {
    k.ring(p,2.86*m,1.14*m,y*m,.81*m,C.bronze,0,360,16);
    k.ring(p,2.37*m,.65*m,(y+.81)*m,.29*m,C.brass,0,360,16);
    for(const s of sides)k.record(q(s*2.29),1.14*m,1.44*m,y*m,1.1*m,a,C.bronze,'collar');
  }
  // The stamp's lower bound is the top of the paper. Its shank
  // always passes right through the upper guide, even at full stroke.
  const stamp=()=>{
    b(0,0,9.87,8.17,5.43,.36,C.ink);
    b(0,0,10.28,8.67,5.79,1.12,C.iron);
    b(0,0,10.39,8.81,6.53,.32,C.brass);
    b(0,0,9.85,8.32,6.91,.74,C.bronze);
    for(const s of sides)beam(0,0,10.1,s*4.27,0,7.31,.81,C.steel);
    k.drum(p,1.52*m,7.65*m,10.89*m,C.iron,12);
    for(let i=0;i<11;i++)k.drum(p,1.67*m,(9.04+i*.74)*m,.27*m,C.steel,12);
    k.drum(p,1.74*m,18.54*m,.11*m,C.brass,12);
  };
  if(proof)stamp();
  else motion(k,p,5.43*m,a,'slide',.71,stamp,S/2,1.34*m);
  // The returned proof hangs over the front roller with the same
  // two eyelets and missing corner as Admissions.
  b(0,0,7.64,10.41,3.98,.11,C.paper);
  beam(-4.19,5.54,3.86,4.19,5.54,3.86,.49,C.bronze);
  k.rake(q(0,5.18),q(0,6.48),7.64*m,4.07*m,3.72*m,.11*m,C.paper);
  page(k,q(0,6.48),a,.91*m,7.64*m,2.88*m,proof?'struck':'print');
  for(const s of sides)trim(k,q(4.4*s,6.19),.57*m,1.29*m,.88*m,2.84*m,C.steel,a);
});
