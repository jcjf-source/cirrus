// Gears and counterweights for the solar mirrors. Work in units of
// lens radius on the moving plate, in metres on the grinding bench.
import { at } from '../../hours/kit.js';
import { C, S } from '../flora.js';
import { loop, path, stud, upright } from './metalwork.js';

const { PI, sin, cos } = Math;

function gear(k,q,r,x,y,b,n,phase) {
  const wheel=(t,d,z=0)=>q(x+b*d*cos(t),y+b*d*sin(t),-.182+z);
  const step=PI*2/n,brass=k.coat(C.brass);
  k.tube(loop(n*2,t=>wheel(t,.82)),b*.144*r,k.coat(C.bronze),{n:6,closed:true});
  for(let j=0;j<n;j++){
    const t=j*step+phase;
    const tooth=z=>[[-.31,.85],[-.19,1.11],[.19,1.11],[.31,.85]].map(([u,d])=>wheel(t+u*step,d,z));
    k.prism(tooth(-.031),tooth(.031),brass,{b:0});
  }
  for(let j=0;j<5;j++){
    const t=j*PI*.4+phase;
    k.tube([wheel(t,0),wheel(t+.104,.82)],r*b*.079,brass,{n:5,cap:false});
  }
  k.spindle(q(x,y,-.275),q(x,y,0),[[0,0],[b*r*.227,0],[b*r*.27,.13],
    [b*r*.27,.54],[b*r*.172,.63],[b*r*.171,1]],k.coat(C.copper),{n:10});
}

export function gearing(k,U,q,r,side) {
  const large=r>3,brass=k.coat(C.brass),iron=k.coat(C.iron);
  if(large){
    gear(k,q,r,side*.625,.81,.281,18,0);
    gear(k,q,r,side*.93,.518,.154,10,.26);
  }
  for(const s of S) {
    const pin=x=>U(s*x,0);
    k.spindle(pin(.94),pin(1.299),[[.078*r,0],[.12*r,.31],[.177*r,.41],
      [.174*r,.69],[.138*r,.73],[.094*r,.96],[0,1]],k.coat(C.copper),{n:14});
    k.spindle(pin(1.208),pin(1.246),[[.109*r,0],[.171*r,0],[.171*r,1],[.109*r,1]],brass,{n:14});
    stud(k,pin(1.295),r*.063,iron);
    if(!large&&s!==side)continue;
    // The line hangs vertically from the bearing, independent of tilt.
    const h=s===side?.812:.65;
    for(const z of [-.032,.032])k.tube([U(s*1.211,-.133,z),U(s*1.211,-h+.15,z*.4)],
      r*.012,iron,{n:4,cap:false});
    const tip=v=>U(s*1.211,-h+v);
    k.spindle(tip(-.116),tip(.193),[[0,0],[.086*r,.14],[.113*r,.37],[.097*r,.57],
      [.034*r,.83],[.048*r,.94],[0,1]],k.coat(C.bronze),{n:10});
    k.spindle(tip(-.022),tip(.012),[[.11*r,0],[.122*r,.24],[.122*r,.75],[.11*r,1]],brass,{n:10});
  }
  // Four pointed dogs grip the rim without covering the optical surface.
  for(let i=0;i<4;i++){
    const t=i*PI/2;
    const pt=(v,u)=>q(v*sin(t)+u*cos(t),v*cos(t)-u*sin(t),.097+.04*(v-.96));
    for(const s of S)k.tube([pt(.772,0),pt(.967,.064*s),pt(1.077,0)],
      f=>r*(.018+.012*sin(f*PI)),brass,{n:5});
    stud(k,pt(.968,0),.053*r,iron,6);
  }
}

// A pitch lap on a pivoting arm bears on a glass blank. The right
// spindle has been retracted, exposing the polished surface.
export function grinder(k,p,s) {
  const a=s*.59,U=upright(k,p,a),H=s>0?3.34:2.31;
  const copper=k.coat(C.copper),brass=k.coat(C.brass),iron=k.coat(C.iron);
  k.lathe(p,1,[[2.4,0],[2.43,.14],[2.32,.24],[2.24,.27],[2.24,.62],
    [2.47,.7],[2.47,.81],[0,.81]],copper,{n:36});
  for(const [r,y,c] of [[2.44,1.12,C.brass],[2.29,1.38,C.iron],[2.49,1.69,C.brass]])
    k.drum(p,r,y,.085,c,32);
  for(let j=0;j<32;j++) {
    const t=PI*j/16;
    k.box(at(p,t,2.374),.25,.197,1.29,.29,j%4?C.bronze:C.brass,t);
  }
  k.drum(p,2.297,1.813,.136,C.iron,32);
  k.lathe(p,1.91,[[2.195,0],[2.195,.14],[2.021,.22],[1.407,.31],[.69,.368],[0,.385]],
    k.paint('metal',s>0?0x9ac6c3:0xa28461),{n:40});
  for(const r of [2.264,2.39])k.ring(p,r,.081,1.935,.146,C.brass,0,360,32);
  for(let j=0;j<6;j++){
    const t=j*PI/3;
    k.box(at(p,t,2.149),.534,.213,2.061,.136,C.bronze,t);
    k.drum(at(p,t,2.214),.071,2.197,.084,C.iron,6);
  }
  const post=at(p,a,0,-2.96);
  k.lathe(post,1,[[.437,0],[.428,.23],[.24,.38],[.212,3.819],[.331,3.932],
    [.323,4.13],[.19,4.241],[0,4.241]],copper,{n:12});
  for(const y of [1.42,2.51,4.56,5.11])k.drum(post,.291,y,.123,C.brass,14);
  k.beam([U(0,4.724,-3.17),U(0,4.724,.52)],.372,.27,iron);
  for(const e of S)k.tube([U(e*.142,3.71,-2.96),U(e*.142,4.501,-2.16),U(e*.142,4.621,-.48)],
    .077,brass,{n:6});
  k.drum(p,.37,4.433,.574,C.copper,12);
  k.drum(p,.394,4.85,.128,C.brass,12);
  k.drum(p,.162,H+.28,5.61-(H+.28),C.iron,10);
  k.lathe(p,H,[[0,0],[.86,0],[.84,.16],[.719,.237],[.413,.264],[.299,.446],[0,.446]],
    copper,{n:24});
  k.drum(p,.879,H,.081,C.iron,24);
  const handle=t=>U(.711*cos(t),5.489,.711*sin(t));
  k.tube(loop(24,handle),.062,brass,{closed:true});
  for(let j=0;j<4;j++)k.tube([U(0,5.489),handle(j*PI/2)],.047,copper,{n:6});
  k.drum(at(p,a,0,.708),.082,5.49,.368,C.copper,9);
}

// At the focus the two curved walks close over one another. Carry that
// shape into the floor in cut stone with narrow brass fillets.
export function focus(k,p) {
  const bronze=k.paint('inlay',0x855f3b);
  for(const s of S) {
    const U=upright(k,at(p,0,0,s*16),PI/2,11.18);
    const lens=(t,d,z)=>U(d*sin(t),d*cos(t),z);
    k.sheet(path(7,f=>loop(28,t=>lens(t,f*2.56,.51*(1-f*f)))),
      k.paint('glass',s<0?C.honey:C.lilac,1.51),{around:true});
    for(const e of S){
      k.beam([U(e*1.26,-3.216),U(e*2.38,-2.84),U(e*3.073,-1.13)],
        .315,.326,k.coat(C.copper));
      for(const [r,z] of [[2.51,.277],[3.29,.392]])k.tube(loop(36,t=>lens(t,r,e*z)),
        .087,k.coat(C.brass),{closed:true,n:5});
      for(let i=0;i<24;i++){
        const t=i*PI/12;
        k.tube([lens(t,3.24,e*.417),lens(t,i%3?2.963:2.58,e*(i%3?.417:.309))],
          i%3?.046:.081,k.coat(C.brass),{n:5});
        if(!(i%3))stud(k,lens(t,2.65,e*.431),.128,k.coat(C.iron),7);
      }
    }
    const eye=(t,r)=>k.v(at(p,0,12*cos(t*PI),s*r*sin(t*PI)**1.65),.037);
    k.sheet(path(48,t=>[eye(t,4.58),eye(t,5.33)]),k.paint('mosaic',s<0?0x9c8975:0x8b8384),{flip:s<0});
    for(const r of [4.58,5.33])k.tube(path(48,t=>eye(t,r)),.052,bronze,{n:5});
    for(let j=2;j<=10;j++){
      const t=s*j*PI/12;
      k.bar(at(p,t,9.11),at(p,t,j%2?9.68:10.06),.093,.039,.012,C.bronze);
    }
  }
  for(const [r,w,c] of [[4.62,.29,C.brass],[4.32,.78,C.lime],[3.59,.11,C.copper]])
    k.ring(p,r,w,.048,.011,c,0,360,64);
  k.ring(p,3.47,3.461,.032,.009,k.paint('mosaic',0x847771),0,360,56);
  k.ring(at(p,0,.54,-.33),2.91,2.9,.041,.007,k.paint('mosaic',0x695f5e),0,360,56);
  k.ring(at(p,0,.54,-.33),2.94,.079,.043,.008,C.bronze,0,360,56);
}
