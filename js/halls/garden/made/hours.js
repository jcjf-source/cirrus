// The fourth and eighth hours on the walk to the Sundial. Each stone
// carries one Roman numeral readable along the road through the room.
import { angle, at, hoop, len, lerp, polar } from '../../hours/kit.js';
import { C, S, origin } from '../flora.js';
import { finial, path, stud, upright } from './metalwork.js';

const { PI, sin, cos, min, max } = Math;

function inscription(k,p,n,a,c) {
  const size=n===4?5.84:5.12;
  const U=upright(k,p,a,.029,size);
  // Hairlines flare out into the serifs. The shadow cut is wider than
  // the inset metal and is still visible in full light.
  function stroke(left,right,w) {
    for(const d of [1,0]){
      const h=d?.0003:.0014;
      const rows=[[0,.099],[.039,.099],[.082,w],[.918,w],[.961,.099],[1,.099]];
      k.sheet(rows.map(([t,r])=>S.map(s=>{
        const x=left+(right-left)*t+s*(r+.024*d);
        return U(x,h,t-.5);
      })),k.paint(d?'mosaic':'inlay',d?0x1b2228:c));
    }
  }
  const x=n===4?.247:-.465;
  stroke(x-.311,x,.064);
  stroke(x+.311,x,.037);
  if(n===4)stroke(-.391,-.391,.053);
  else for(const t of [.177,.454,.731])stroke(t,t,.05);
}

export function hourStone(k,n) {
  const p=origin(k),four=n===4;
  const road=k.c.lay.B.find(b=>k.c.lay.P[four?b.a:b.b]===k.part);
  const a=road?Math.atan2(road.d[0],-road.d[1]):0;
  const accent=four?C.gold:0xede8fd;
  const band=(r,w,c,h)=>k.ring(p,r,w,h-.004,.004,c,0,360,96);
  const metal=c=>k.paint('metal',c),stone=c=>k.paint('mosaic',c);
  band(11.4,11.396,stone(four?0x544944:0x424a61),.009);
  band(11.4,.19,metal(four?C.bronze:0x8796a4),.013);
  band(11.11,.071,metal(accent),.014);
  band(9.34,.271,metal(accent),.013);
  band(8.98,.105,metal(0x27292b),.014);
  band(8.76,.121,metal(accent),.013);
  for(let j=0;j<48;j++){
    const t=360*j/48,major=j%4===0;
    const c=four&&j<24?C.honey:C.pearl;
    k.bar(polar(p,major?9.52:10.09,t),polar(p,10.83,t),major?.143:.076,.014,.005,k.paint('inlay',c));
    if(major) k.box(polar(p,9.741,t),.344,.344,.018,.004,k.paint('inlay',c),PI/4+t*PI/180);
  }
  inscription(k,at(p,a,four?.43:.38,-3.46),n,a,accent);
  // Two arcs cross the one shadow at IV. Only nacre reaches VIII.
  const moon=at(p,a,0,3.98);
  k.ring(moon,1.71,1.705,.013,.004,stone(0x252b32),0,360,40);
  for(const s of S) {
    const c=four&&s<0?C.honey:C.pearl;
    k.ring(at(moon,a,s*.408),1.891,.128,.017+s*.002,.004,metal(c),0,360,48);
    const point=(t,d)=>k.v(at(moon,a,s*(2.22+4.55*t),.99*sin(t*PI)-1.94*t+d),.019);
    k.sheet(path(12,t=>[point(t,0),point(t,.171-.11*t)]),k.paint('inlay',c),{flip:s>0});
    for(let i=0;i<5;i++){
      const t=.081+.208*i,q=at(moon,a,s*(2.22+4.55*t),.99*sin(t*PI)-1.94*t-.411);
      k.box(q,.22,.22,.019,.004,k.paint('inlay',c),a+PI/4);
    }
  }
}

// The long west edge of the third blade is a lip of ground glass.
// Stop the glass and its binding before they meet the outgoing road.
export function glassLip(k) {
  const [l,r]=k.part.outline,a=angle(l,r),d=len(l,r),{lay}=k.c;
  const roads=lay.B.filter(b=>lay.P[b.a]===k.part||lay.P[b.b]===k.part);
  const near=(p,{A,C,w})=>{
    const dx=C[0]-A[0],dz=C[1]-A[1];
    const t=((p[0]-A[0])*dx+(p[1]-A[1])*dz)/(dx*dx+dz*dz||1);
    return len(p,lerp(A,C,max(0,min(1,t))))<w+2.1;
  };
  const U=upright(k,l,a),q=t=>at(l,a,t,.49);
  const n=Math.ceil((d-3)/3.41),step=(d-3)/n;
  for(let j=0;j<n;j++) {
    const t=1.5+step*j;
    if(roads.some(b=>near(q(t),b)||near(q(t+step),b)))continue;
    const lip=u=>U(t+u*step,1.59+.376*sin(PI*u),.49);
    k.sheet([.13,1.43].map(h=>[U(t,h,.49),U(t+step,h,.49)]),k.paint('glass',C.ice));
    k.sheet(path(7,u=>[U(t+u*step,1.43,.49),lip(u)]),k.paint('glass',C.pearl,1.45));
    k.tube(path(7,lip),.046,k.coat(C.brass),{n:5});
    k.tube(path(7,u=>U(t+u*step,1.47+.336*sin(PI*u),.498)),.031,k.coat(C.copper),{n:5});
    k.tube([U(t,.16,.49),lip(0)],.062,k.coat(C.bronze),{n:5});
    k.box(at(l,a,t+step*.5,.689),step,.31,.016,.009,k.paint('inlay',C.brass),a);
  }
}

// Two working parts remain on the stone supports. Seen from the
// entrance the nearer one is missing the head and half its hinge pin.
export function thirdBlade(k,p,a,j) {
  const U=upright(k,p,a),hinge=j===2||j===5,broken=j===2;
  const brass=k.coat(C.brass);
  if(hinge) {
    const base=1.096;
    k.lathe(p,base,[[1.301,0],[1.33,.17],[1.153,.37],[.971,.52],[.856,.82],[.481,1.13]],
      k.coat(C.copper),{n:16,flute:.047,lobes:8});
    k.drum(p,1.284,1.265,.151,C.brass,16);
    k.drum(p,.444,2.131,broken?1.81:4.33,C.iron,12);
    for(let i=0;i<(broken?2:4);i++) {
      const y=2.13+i*1.073,u=i%2?-1:1;
      k.lathe(p,y,[[.472,0],[.671,.063],[.773,.196],[.771,.716],[.704,.871],[.546,.931],[.411,.931]],
        brass,{n:18});
      k.tube([U(.452*u,y+.45),U(u*1.263,y+.45)],.239,k.coat(C.copper),{n:6});
      for(const h of [.168,.691])k.ring(p,.794,.094,y+h,.067,C.copper,0,360,18);
      for(let j=0;j<6;j++){
        const r=j*PI/3;
        stud(k,U(.756*sin(r),y+.445,.756*cos(r)),.097,k.coat(C.bronze),6);
      }
    }
    if(broken){
      k.drum(p,.416,3.972,.351,C.iron,9,.371);
      for(let i=0;i<7;i++){
        const b=at(p,i*PI*2/7,.306);
        k.drum(b,.158,4.183,.241+.203*sin(i*3.46),C.brass,5,.024);
      }
      k.tube(path(15,u=>U(-1.33+.14*sin(PI*u),3.69+1.27*u,.212*u)),.119,brass);
    } else finial(k,p,6.39,1.852);
  }
  for(const s of S){
    const tall=hinge?broken?(s<0?4.86:3.44):6.986:(j%2?6.42:8.31);
    const point=(v,t)=> {
      const x=hinge?.51+.71*t+.19*sin(v*PI):.091+.23*sin(v*PI)+t*.916*(.131+.869*sin(v*PI)**.72);
      return U(x*s,1.11+v*(tall-1.11)-t*.41*v,.231*sin(v*PI)+.062*t);
    };
    k.sheet(path(11,u=>[point(u,0),point(u,1)]),k.paint('glass',j%2?C.lilac:C.ice));
    for(const t of [0,1]) k.tube(path(11,u=>point(u,t)),t?.094:.054,k.coat(hinge?C.brass:C.bronze),{n:6});
    k.tube([point(1,0),point(1,1)],.063,brass,{n:5});
    if(hinge)continue;
    k.tube(path(10,u=>point(.23+.62*u,.619*sin(u*PI))),.051,brass,{n:5});
  }
  if(!hinge) {
    k.drum(p,.738,1.09,.24,C.copper,12,.531);
    k.drum(p,.611,1.323,.113,C.brass,12);
    hoop(k,p,1.739,.41,.105,.271,C.copper,a,0,360,16);
  }
}
