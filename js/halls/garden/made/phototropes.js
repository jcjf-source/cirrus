// From the two-colour gate to the collector and the Heliotrope. The same
// leaf recurs, first in repoussé, then in a lead frame with a shorter tip.
import { at, hoop, rad } from '../../hours/kit.js';
import { C, S, root } from '../flora.js';
import { finial, loop, path, stud, tracery, upright } from './metalwork.js';
import { gearing } from './optics.js';

const {PI,sin,cos,abs,min}=Math;

// Skyline flowers keep the cupped copper and the bright rolled seam, with
// fewer meridians than the giant collector on the playable court.
export function fieldFlower(k,p,a,h) {
  const blade=(U,t,r,w,c)=>{
    const pt=(v,u)=>{
      const b=w*u*(.013+.48*sin(PI*v)**.78);
      return U(v*r*sin(t)+b*cos(t),v*r*cos(t)-b*sin(t),
        r*(.11*v+.107*sin(v*PI)+.036*abs(u)*sin(v*PI)));
    };
    const rows=path(6,v=>[-1,0,1].map(u=>pt(v,u)));
    k.sheet(rows,k.paint('metal',c,1.18),{flip:true,tone:v=>.64+.43*v});
    k.sheet(rows,k.paint('metal',c,.83));
    k.tube(path(6,v=>pt(v,0)),w*.042,k.coat(C.gold),{n:4});
  };
  for(const [s,x,y,z] of [[1,2.4,.25,.4],[-1,1.2,.125,.2],[-1,-1.6,.5,0]]){
    blade(upright(k,at(p,a,x,z),a,y*h),s*1.05,h*(y>.4?.231:.32),.149*h,C.copper);
  }
  const y=.74*h,r=.271*h,U=upright(k,p,a,y);
  for(let j=0;j<14;j++){
    blade(U,j*PI/7,r*(j%2?.83:1),r*.466,j%2?C.brass:0xffd493);
  }
  k.spindle(U(0,0,-.163*r),U(0,0,.262*r),[[0,0],[.31*r,0],[.37*r,.21],[.38*r,.7],
    [.29*r,1],[0,1]],k.coat(C.copper),{n:22});
  hoop(k,p,y,r*.334,r*.061,.506*r,C.brass,a,0,360,20);
  stud(k,U(0,0,.225*r),.214*r,k.paint('glow',C.honey,1.26),12);
  stud(k,U(0,0,-.155*r),.17*r,k.paint('glow',C.amber,1.26),12);
}

// The smaller cupolas stand on the inner piers. The dark returns under
// their cornices have an open face, so the sun shows between the mullions.
function cupola(k,q,s,c) {
  const p=at(q,0,-s*3.5,-.14),U=upright(k,p);
  for(const [w,y,h,col] of [[4.39,12.62,.36,C.lime],[4.21,12.98,.18,C.bronze],
    [4.38,14.67,.33,C.lime],[4.63,15,.21,C.chalk],[4.41,15.21,.16,C.copper]]) {
    k.box(p,w,w,y,h,col);
  }
  k.box(p,3.83,3.83,13.16,1.51,k.paint('glass',c));
  for (const e of S)for(const f of S){
    k.box(at(p,0,1.86*e,1.86*f),.49,.49,13.16,1.51,C.lime);
    for(const x of [.63,1.36])k.drum(at(p,0,e*x,f*1.95),.074,13.16,1.51,C.bronze,7);
  }
  const arc=t=>[2.14*cos(t*PI/2),1.99*sin(t*PI/2)];
  k.lathe(p,15.37,path(10,arc),k.paint('metal',s<0?0xb87237:0x705575),{n:36});
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    k.tube(path(10,t=>{
      const [r,y]=arc(t);
      return U(r*cos(a),15.37+y,r*sin(a));
    }),.066,k.coat(C.brass),{n:5,cap:false});
  }
  finial(k,p,17.31,1.87);
}

// A translucent chapel stands on either side of the divided gate.
export function pediment(k,q,s,v) {
  const c=s<0?C.honey:C.lilac;
  cupola(k,q,s,c);
  for(const face of S) {
    const p=at(q,0,0,2.13*face),U=upright(k,p);
    for(const e of S){
      const l=at(p,0,e*1.55);
      tracery(k,(u,h)=>U(e*1.55+u,5.68+h,face*.04),1.31,3.52);
      k.drum(l,.102,2.23,5.01,C.bronze,8);
      k.tube([U(e*4.83,10.24),U(0,14.73)],.16,k.coat(C.brass));
      k.tube([U(e*4.76,9.98),U(0,14.45)],.27,k.coat(C.lime));
    }
    for(const [r,w,col] of [[1.64,.29,C.bronze],[1.44,.09,C.brass],[.57,.14,C.copper]]) {
      hoop(k,p,11.82,r,w,.27,col,0,0,360,32);
    }
    // Quatrefoil and centre boss, set proud of the stone gable.
    for(let j=0;j<4;j++){
      const u=PI*j/2;
      hoop(k,at(p,0,.81*cos(u)),11.82+.81*sin(u),.56,.086,.24,C.brass,0,0,360,16);
    }
    stud(k,U(0,11.82),.478,k.paint('glow',c,1.8),14);
  }
  for(const e of S) {
    k.drum(at(q,0,3.61*e),.64,1.57,8.37,C.iron,10);
    finial(k,at(q,0,e*4.24),10.4,1.62);
  }
  k.lathe(q,14.04,[[1,0],[.98,.21],[.76,.27],[.6,.57],[.6,.79]],k.coat(C.copper));
  finial(k,q,14.78,2.78);
  finial(k,v,9.69,3.43);
  k.lustre(q,5.74,7,c,.8);
}

// The high fork throws beyond the court. A lower shoot reaches out
// into the light, placing the two silhouettes on the curved receivers
// between the bronze borders. Keep its underside above head height.
function reaching(k,p) {
  const b=points=>root(k,p,0,points,C.white);
  b([[-7.97,7.81,1.61,.54],[-7.14,7.13,3.25,.51],[-7.04,7.41,6.48,.53],
    [-6.29,6.71,8.89,.45],[-6.53,6.97,11.6,.413],[-5.75,6.11,13.24,.44],
    [-5.25,5.79,16.82,.37],[-5.32,5.62,18.99,.32],[-4.84,5.91,20.46,.29],
    [-3.29,6.17,22.52,.24],[-3.15,6.17,23.62,.19],[-2.23,6.5,24.64,.042]]);
  b([[-5.25,5.79,16.82,.32],[-6.2,5.88,18.56,.31],[-7.18,5.74,19.46,.268],
    [-7.21,5.89,21.76,.223],[-6.74,5.93,22.63,.147],[-6.28,6.07,24.04,.046]]);
  b([[-4.84,5.91,20.46,.275],[-3.43,5.74,20.72,.22],[-2.31,5.61,21.52,.16],[-1.81,5.78,22.74,.04]]);
  b([[-6.2,5.88,18.56,.21],[-7.32,5.78,18.84,.18],[-8.98,5.97,17.76,.14],[-9.58,5.97,18.23,.04]]);
  b([[-6.29,6.71,8.89,.31],[-7.81,6.8,10.44,.21],[-8.4,7.07,12.45,.17],[-9.95,7.23,13.88,.045]]);
}

// Fine tendrils of metal spring from the limb into the gate's stonework.
export function fork(k,p) {
  const U=upright(k,p);
  reaching(k,p);
  for(const s of S) {
    const coat=k.paint('metal',s<0?C.brass:0x9e85b3);
    // The branch forks at the binding. One limb crosses the opening,
    // the other clings to the glazing and runs along the cornice.
    const fork=(points,col)=>root(k,p,0,points.map(([x,...rest])=>[s*x,...rest]),col);
    fork([[15.27,1.53,2.64,.32],[13.2,1.71,2.7,.47],[11.63,2.56,2.76,.44],
      [9.19,2.88,2.63,.39],[7.69,4.24,2.73,.48],[7.11,5.48,2.26,.41]],C.white);
    fork([[11.63,2.56,2.76,.34],[12.36,4.18,2.6,.29],[14.48,5.84,2.47,.24],
      [14.63,7.9,2.3,.19],[15.43,8.68,2.21,.073],[15.57,9.67,2.05,.02]],C.bark);
    fork([[14.48,5.84,2.47,.154],[13.01,6.37,2.28,.137],[12.19,7.68,2.32,.05]],C.white);
    fork([[7.91,7.76,1.67,.31],[9.39,9.68,2.19,.246],[10.91,10.16,2.07,.21],
      [12.8,9.52,2.16,.147],[13.96,9.82,2.12,.045]],C.white);
    fork([[7.06,10.53,1.74,.34],[6.42,12.99,1.81,.31],[5.88,14.76,1.63,.27],
      [5.22,15.7,1.73,.21],[4.7,17.45,1.53,.14],[3.63,18.29,1.43,.035]],C.white);
    fork([[5.22,15.7,1.73,.172],[4.05,16.51,1.79,.117],[3.81,17.43,1.83,.03]],C.bark);
    for(let i=0;i<8;i++) {
      const t=(i+.5)*PI/16;
      const q=at(p,0,s*6.75*sin(t),1.39),h=12.73+6.75*cos(t);
      hoop(k,q,h,.51,.117,.16,C.bronze,0,0,360,14);
      stud(k,k.v(q,h),.203,coat);
    }
    for(const t of [PI*.18,PI*.5,PI*.82]) {
      const b=at(p,0,s*(7.17+.32*sin(t)),2.18);
      k.ring(b,1.06,.19,4.31+t*.55,.326,coat,0,360,20);
    }
    const sling=path(18,t=>U(s*(7.49-.41*sin(t*PI*2)-.37*t),2.18+8.03*t,2.2+.78*sin(t*PI*3)));
    k.tube(sling,t=>.107+.062*sin(t*PI),s<0?coat:k.paint('cloth',C.violet),{n:6,wide:1.39});
    k.tube(path(16,t=>U(s*(7.27-6.68*t),10.14+1.92*sin(t*PI*.46),2.05-.62*t)),
      t=>.19-.14*t,coat,{n:6});
  }
  for(const x of [-.61,0,.61])hoop(k,at(p,0,x,1.22),11.89,.768,.116,.31,
    x>0?C.copper:C.brass,PI/2,0,360,22);
  finial(k,p,20.73,2.33);
}

export function beatenLeaf(k,p,y,a,t,r,w,c,
  {head=false,snapped=false,receiver=false,simple=k.layer==='surrounds'&&!receiver}={}) {
  const U=upright(k,p,a,y),n=receiver?20:head?12:8,spine=k.coat(C.brass);
  // Dished front, dark reverse and a rolled seam following both margins.
  const point=(v,u,raise=0)=>{
    const d=v*(snapped?.681+v**3*(.064*u+.039*cos(PI*2*u)-.027*cos(PI*4*u)):1);
    const l=r*((head?.133:0)+(head?.867:1)*d);
    const arc=sin(PI*d),fold=receiver?(.045*sin(t*3+d*14)+.044*cos(t*6))*d:0;
    const half=w*(.016+.484*arc**.83)*(receiver?1.23+.078*cos(t*7+d*10)*d:1);
    const z=r*(.175*d+.068*arc+fold)+.28*half*u*u+raise;
    return U(sin(t)*l+cos(t)*u*half,cos(t)*l-sin(t)*u*half,z);
  };
  const net=path(n,v=>path(receiver?8:4,j=>point(v,2*j-1)));
  if(simple){
    k.sheet(net,k.paint('bloom',c,.83),{flip:true,uv:(i,j)=>[j/4,i/n],tone:v=>.55+.53*v});
    return;
  }
  k.sheet(net,k.paint('metal',receiver?0xffc45c:head?0xffe0a1:c,receiver?1.82:head?1.39:1),
    {flip:true,tone:(v,u)=>.61+.43*v+.19*abs(2*u-1)});
  k.sheet(net,k.coat(C.copper),{tone:v=>.53+.41*v});
  for(const s of S) {
    k.tube(path(n,v=>point(v,s)),w*.041,k.coat(head?C.gold:C.brass),{n:5});
    if(head)k.tube(path(9,v=>point(.085+.814*v,s*.81)),w*.018,k.coat(C.copper),{n:5});
    if(receiver)for(let j=0;j<4;j++){
      const start=.09+.149*j;
      k.tube(path(8,u=>point(start+.194*u,s*.74*sin(u*PI*.5),.019)),
        v=>.023-.012*v,k.coat(C.brass),{n:4,cap:false});
    }
  }
  k.tube(path(n,v=>point(v,0)),v=>w*(.034-.025*v),spine,{n:5});
  if(snapped){
    k.tube(net.at(-1),w*.032,k.coat(C.iron),{n:5});
    const crack=[[.99,.21],[.949,.16],[.889,.29],[.837,.09],[.796,.1],[.761,-.08]];
    k.tube(crack.map(([v,u])=>point(v,u,.017)),v=>.029-.022*v,k.coat(C.iron),{n:4});
  }
  else stud(k,point(.842,0,.022),w*.067,spine);
}

export function sunFlower(k,p,y,a,r,c,n,receiver=k.part.id==='gold-flower-court') {
  const U=upright(k,p,a,y,r);
  for(let j=0;j<n;j++){
    const t=j*2*PI/n;
    beatenLeaf(k,p,y,a,t,r,r*4.16/n,c,{head:true,receiver,snapped:receiver&&j===1});
    stud(k,U(.301*sin(t),.301*cos(t),.186),.036*r,k.coat(C.copper),7);
  }
  k.spindle(U(0,0,-.119),U(0,0,.267),
    [[0,0],[.207*r,0],[.322*r,.33],[.35*r,.65],[.30*r,.76],[.16*r,.93],[.121*r,1],[0,1]],
    k.coat(C.copper),{n:36});
  for(const [size,z,w,col] of [[.338,.136,.024,C.brass],[.291,.187,.031,c],[.162,.228,.019,c]]) {
    k.tube(loop(40,t=>U(size*sin(t),size*cos(t),z)),w*r,k.coat(col),{n:7,closed:true});
  }
  for(let j=0;j<12;j++) {
    const t=j*PI/6;
    k.tube([U(.264*sin(t),.264*cos(t),.18),U(.165*sin(t),.165*cos(t),.239)],r*.011,k.coat(c),{n:5});
    if(receiver)for(const s of S) {
      const b=t+s*.13;
      const stamen=path(10,f=>{
        const l=.213+.153*f*f,d=b+s*.067*f;
        return U(l*sin(d),l*cos(d),.189+.133*sin(f*1.82));
      });
      k.tube(stamen,.052,k.coat(C.gold),{n:5});
      stud(k,stamen.at(-1),.098,k.coat(C.cream));
    }
  }
  stud(k,U(0,0,.235),r*.119,k.paint('glow',receiver?C.cream:C.honey,2.34),18);
  k.lustre(at(p,a,0,r*.3),y,r*1.5,C.honey,receiver?1.46:1);
}

export function stem(k,p,a) {
  const foot=[[3.47,0],[3.55,.17],[3.5,.34],[3.04,.51],[2.94,.84],[2.91,1.02],
    [3.08,1.07],[3.08,1.31],[2.67,1.47],[2.31,1.94],[2.44,2.09],[2.44,2.23],
    [1.79,2.38],[1.43,2.65],[.81,2.69],[.73,2.45]];
  k.lathe(p,1.8,foot,k.coat(C.copper),{n:48});
  for(const [r,y] of [[3.54,.17],[2.99,.73],[3.11,1.25],[2.46,2.12],[1.52,2.61]])
    k.drum(p,r,1.8+y,.119,C.brass,32);
  for(let j=0;j<8;j++) {
    const U=upright(k,p,a+j*PI/4);
    k.tube([U(3.67,1.82),U(3.57,2.19),U(3.18,2.41),U(3.13,3.21),U(2.62,3.5),U(2.21,4.18)],
      .131,k.coat(C.brass),{wide:1.29});
  }
  // Four split straps share an open centre. Each winds around the
  // pedestal once, pinching in again where it meets the flower.
  const U=upright(k,p,a);
  k.spindle(U(0,10.97,-2.58),U(0,10.97,-.37),[[0,0],[.74,0],[1.15,.21],[1.26,.66],
    [1.13,.85],[1.04,1],[0,1]],k.coat(C.copper),{n:22});
  for(let j=0;j<4;j++){
    const point=(t,gap=0)=>{
      const angle=j*PI/2+t*5.56,span=.81+.71*sin(PI*t)**2+gap;
      return U(span*sin(angle),4.11+6.73*t,span*cos(angle)-1.73*t*(2-t));
    };
    k.tube(path(28,t=>point(t)),.217,k.coat(j%2?C.bronze:C.copper),{n:8,wide:1.57});
    k.tube(path(28,t=>point(t,.225)),.053,k.coat(C.gold),{n:5});
  }
  for(const e of S)beatenLeaf(k,p,4.47,a,e*1.05,5.72,2.05,C.bronze,{simple:false});
  for(const s of S){
    root(k,p,a,[[s*5.96,1.78,3.66,.17],[s*5.24,2.12,2.29,.29],[s*3.72,1.91,1.82,.34],
      [s*2.92,2.94,1.51,.31],[s*2.54,3.65,1.22,.28],[s*1.49,4.42,1.31,.22],
      [s*.4,4.98,.95,.13]],C.white);
    root(k,p,a,[[s*6.37,1.76,.24,.139],[s*5.72,1.83,.82,.21],[s*5.24,2.12,2.29,.18],
      [s*4.32,2.18,3.51,.14],[s*3.89,1.83,4.05,.09],[s*3.78,.42,4.16,.054]],C.bark);
    root(k,p,a,[[s*5.24,2.12,2.29,.147],[s*4.3,1.92,1.72,.21],[s*3.48,2.33,.53,.19],
      [s*3.12,3,.47,.14],[s*2.66,3.47,-.81,.053]],C.gold);
  }
  root(k,p,a,[[0,2.02,-4.91,.7],[.19,2.82,-4.13,.71],[-1.41,3.66,-2.21,.58],
    [-.28,5.19,-.87,.54],[.87,6.14,-.16,.43],[.52,6.89,-.76,.19]],C.bark);
}

export function mirrorGlass(k,p,a,y,c,r) {
  const side=sin(a+.067*p[0]+.29*p[1])<0?-1:1;
  const tilt=rad(-22+8*sin(p[1]+p[0]*.51)),U=upright(k,p,a,y,r);
  const q=(x,u,v)=>U(x,u*cos(tilt)-v*sin(tilt),u*sin(tilt)+v*cos(tilt));
  // The reflecting plate rocks between bearings in a U-shaped yoke.
  k.tube(path(24,t=>U(1.141*cos(t*PI),-1.048*sin(t*PI))),.061*r,k.coat(C.copper));
  k.lathe(p,.46*r,[[.413,0],[.441,.05],[.428,.097],[.299,.128],[.286,.216],[.241,.273],[0,.273]]
    .map(([x,z])=>[x*r,z*r]),k.coat(C.bronze),{n:14});
  k.drum(p,.336*r,.596*r,.047*r,C.brass,14);
  for(const s of S){
    for(const d of S){
      k.tube([U(.737*s,-1.144,.45*d),U(.287*s,-.969,.099*d)],.065*r,k.coat(C.copper),{n:5});
      k.box(at(p,a,.737*s*r,.45*d*r),.28*r,.28*r,.46*r,.076*r,C.brass,a);
      if(r>3)k.tube([U(.737*s,-1.12,.45*d),U(.979*s,-.616,.254*d),U(1.143*s,-.082,.049*d)],
        f=>r*(.079-.028*f),k.coat(C.bronze),{n:7});
    }
  }
  gearing(k,U,q,r,side);
  // Planar coordinates keep the polish straight across the centre.
  // Silvering under the convex glass catches the sun at a second angle.
  const surface=(height,mat,flip=false)=>{
    const net=path(6,v=>loop(32,t=>q(.925*v*cos(t),.925*v*sin(t),height(v))));
    k.sheet(net,mat,{around:true,flip,uv:(i,j)=>[i*r*.154*cos(j*PI/16),i*r*.154*sin(j*PI/16)]});
  };
  surface(v=>.048-.076*(1-v*v),k.paint('metal',c,1.04));
  surface(v=>.051+.146*(1-v*v),k.paint('glass',c,1.21));
  const back=v=>-.018-.133*(1-v*v);
  surface(back,k.paint('metal',c,.78),true);
  for(const b of [.196,.827])k.tube(loop(32,t=>q(b*cos(t),b*sin(t),back(b/.925))),
    r*.027,k.coat(C.bronze),{n:6,closed:true});
  for(let i=0;i<8;i++){
    const t=i*PI/4;
    k.tube(path(6,f=>{
      const d=.197+.772*f;
      return q(d*cos(t),d*sin(t),back(d/.925));
    }),r*(i%2?.012:.024),k.coat(C.copper),{n:5,cap:false});
  }
  for(const [size,z,col,w] of [[1,0,C.iron,.094],[1.042,.074,C.bronze,.023],
    [.94,.099,C.brass,.037],[.894,.056,C.copper,.023]]) {
    k.tube(loop(32,t=>q(size*sin(t),size*cos(t),z)),r*w,k.coat(col),{n:6,closed:true});
  }
  for(let i=0;i<12;i++){
    const t=i*PI/6+PI/12;
    stud(k,q(.94*sin(t),.94*cos(t),.119),r*.029,k.coat(C.copper),6);
  }
}

export function shrine(k,p) {
  const a=PI/2,U=upright(k,p,a),brass=k.coat(C.brass);
  k.lathe(p,.886,[[2.23,0],[2.27,.11],[2.13,.22],[1.76,.38],[1.68,.62],[1.73,1.11],
    [1.96,1.22],[2.13,1.25],[2.21,1.34],[2.21,1.51],[2.06,1.61],[0,1.61]],k.coat(C.lime),{n:8,a:PI/8});
  for(const [r,h] of [[2.26,1],[1.76,1.46],[1.81,1.93],[2.23,2.27]])k.drum(p,r,h,.071,C.copper,8,r,PI/8);
  for(let i=0;i<8;i++){
    const t=a+i*PI/4,T=upright(k,p,t);
    const diamond=[T(1.617,1.46),T(1.617,1.73,.597),T(1.617,2.03),T(1.617,1.73,-.597)];
    k.tube(diamond,.062,brass,{n:5,closed:true,face:[cos(t),0,sin(t)]});
    stud(k,T(1.617,1.73),.149,k.coat(C.copper));
    if(i%2===0)continue;
    root(k,p,t,[[2.97,.22,0,.042],[2.71,.79,.27,.111],[2.07,.95,.087,.143],
      [1.87,1.85,-.12,.091],[2.03,2.21,.08,.079],[1.71,2.5,.261,.042]],C.bark);
  }
  k.drum(p,.83,2.497,.011,C.gold,40);
  k.drum(at(p,a,.21,-.113),.768,2.508,.009,k.paint('inlay',0x4e453e),40);
  for(let j=0;j<16;j++){
    const t=j*PI/8;
    k.bar(at(p,t,1.033),at(p,t,j%2?1.237:1.44),.078,2.497,.012,C.brass);
  }
  const rear=at(p,a,0,-1.347);
  for(const [r,w,c] of [[2.34,.139,C.bronze],[2.21,.077,C.brass],[1.974,.104,C.copper],[1.19,.153,C.brass]]) {
    hoop(k,rear,3.17,r,w,.201,c,a,0,360,40);
  }
  for(let j=0;j<12;j++){
    const t=j*PI/6,b=r=>U(r*sin(t),3.17+r*cos(t),-1.347);
    k.tube([b(1.13),b(2.31)],j%3?.056:.106,k.coat(C.bronze),{n:6});
    stud(k,b(2.261),j%3?.176:.231,brass);
  }
  const orbit=t=>U(2.32*cos(t),2.647-1.16*sin(t),2.31*sin(t));
  k.tube(loop(48,orbit),.116,brass,{n:8,closed:true});
  for(let j=0;j<6;j++)stud(k,orbit(j*PI/3+PI/6),.221,k.coat(C.copper),10);
  k.lustre(p,2.66,2.3,C.honey,.46);
}

// A four-sided socket lets the returning beam be read over matt gold.
// Everything sits flush, clear of the Heliotrope's moving roots.
export function socket(k,p) {
  for(const [r,w,h,c] of [[2,.269,.021,C.chalk],[1.84,.65,.026,C.gold],[1.8,.051,.028,C.copper],
    [1.33,.389,.031,C.chalk],[1.27,.043,.033,C.brass],[1.05,.21,.035,C.bronze],
    [.92,.13,.038,0x62524a],[.81,.8,.034,0x342d30]])k.ring(p,r,w,h,.006,c,0,360,64);
  for(let j=0;j<4;j++){
    const a=j*PI/2;
    k.box(at(p,a,1.51),.956,.226,.045,.012,C.copper,a);
    k.box(at(p,a,1.29),.338,.176,.057,.006,C.lilac,a);
    k.drum(at(p,a,1.822),.071,.058,.008,C.brass,8);
    for(const s of S){
      const stem=path(14,t=>k.v(at(p,a+PI*(.04+t*.21),1.57+s*.132*sin(PI*t)),.034));
      k.tube(stem,.019,k.coat(C.bronze),{n:4});
    }
  }
}

// The same leaf is held in the crown and, loose, on the workshop stand.
// The cut follows actual breaks in the glass, including the bronze channel
// exposed along the two sides. The short blade has no tip ornament.
export function prism(k,p,a,y,l,t,w,c,snapped,court=k.part.id==='heliotrope-court') {
  const U=upright(k,p,a,y),n=18;
  const single=k.part.id==='crown-loft-n';
  const edge=k.paint('metal',0x302923),brass=k.coat(C.brass);
  const cut=[.758,.727,.705,.713,.618,.671,.646,.689,.653,.597,.626,.632,.601];
  const pt=(v,u,z=0)=>{
    const f=(u+1)*6,i=Math.min(11,Math.floor(f));
    const end=snapped?cut[i]+(f-i)*(cut[i+1]-cut[i]):1;
    const d=(.01+.99*v)*(snapped?.68+(end-.68)*v**6:1);
    const half=min((single?.32:.094)*l*d,w*(.008+.48*sin(PI*d)**.72));
    const drop=l*d,curve=l*.055*d*(1-d);
    return U(drop*sin(t)+u*half*cos(t),drop*cos(t)-u*half*sin(t),curve+.165*half*(1-u*u)+z);
  };
  const net=path(n,v=>path(snapped?12:6,j=>pt(v,j*2-1)));
  k.sheet(net,k.paint('glass',c,1.32),{tone:v=>.72+.69*v});
  // The two strips of opal glass are darkest at the seat, pale at the
  // point. Keep the centre unbacked to catch both suns through the sheet.
  const pearl=c===C.amber?0xffcc73:c===C.ice?0xa4d3e8:0xb9a1ff;
  for(const s of S){
    const shade=k.paint('glow',pearl);
    const channel=path(n,v=>pt(v,s));
    k.tube(channel,v=>.156-.051*v,edge,{n:7});
    k.tube(path(n,v=>pt(v,s,.105)),.043,brass,{n:5});
    k.sheet(path(n,v=>[.58,.72,.91,1].map(u=>pt(v,u*s,-.03))),shade,
      {tone:(v,u)=>.074+.24*v+.14*sin(PI*u)});
    // Two little cusps nest inside each ogive. Their height follows the
    // top of the full-length blade, even on the broken workshop example.
    for(const d of [.29,.51])k.tube(path(8,u=>pt(d,s*u,.034)),.048,edge,{n:5});
    if(!snapped) {
      const side=(v,u)=>pt(v,s*u,.024);
      k.tube(path(14,f=>side(.65+.21*sin(f*PI/2),.94*cos(f*PI/2))),.061,edge,{n:5});
      for(const d of [.62,.686]){
        k.tube(path(12,f=>side(d+.078*sin(PI*f),f)),.046,edge,{n:5});
      }
      k.tube([side(.686,.5),side(.824,.5)],.037,k.coat(C.copper),{n:5});
    }
    k.tube(path(8,v=>pt(.23+.2*v,.96*s*sin(v*PI),.028)),.039,edge,{n:5});
  }
  if(snapped) {
    const lip=net.at(-1);
    k.tube(lip,.118,edge,{n:6});
    k.tube(path(12,f=>pt(1,f*2-1,.095)),.046,k.paint('glow',0xf7ebff,1.18),{n:5});
    for(const s of S) {
      const split=[[1,.34],[.953,.41],[.922,.25],[.88,.48],[.843,.42],[.81,.53]];
      k.tube(split.map(([v,u])=>pt(v,u*s,.064)),f=>.041-.019*f,edge,{n:4});
    }
  }
  k.tube(path(n,v=>pt(v,0,.025)),.068,k.coat(C.copper),{n:6});
  stud(k,pt(.51,0,.061),.12,brass);
  if(court)return;
  // A bronze clamp, with cheeks either side of the glass, grounds the
  // sample blades instead of standing them on the point of the lead.
  const h=single?1.71:.84,R=single?1.18:.81;
  if(single||!t){
    k.lathe(p,y,[[R,0],[R,.17],[R*.89,.24],[R*.67,h*.72],[R*.72,h*.85],[R*.72,h],[0,h]],
      k.coat(C.copper),{n:20});
    k.drum(p,R*.741,y+h*.83,h*.092,C.brass,20);
  }
  for(const s of S) {
    const limb=path(9,f=>pt(.05+.21*f,s*.89));
    k.tube(limb,v=>.24-.134*v,brass,{n:7});
    stud(k,limb.at(-1),.211,k.coat(C.copper));
    if(single)for(const u of S) {
      const foot=U(s*1.76,0,u*1.06);
      k.tube([foot,U(s*1.54,.38,u*.97),U(s*.62,1.42,u*.46)],.168,k.coat(C.bronze),{n:7});
      k.box(at(p,a,s*1.76,u*1.06),.65,.61,y,.17,C.iron,a);
    }
  }
}

export function fanHub(k,p,a,s) {
  const U=upright(k,p,a,1.65),c=s<0?C.honey:C.lilac;
  const start=s<0?-90:-6,end=s<0?6:90;
  for(const [r,w,d,col] of [[5.31,5.302,1.41,C.iron],[5.37,.224,1.75,C.bronze],
    [5.38,.074,1.88,C.brass],[4.49,.28,1.85,C.copper],[4.51,.109,1.93,C.brass],
    [4.06,.13,1.74,C.bronze],[2.7,.38,1.79,C.bronze],[2.37,.198,1.97,C.brass],
    [2.1,2.09,1.71,C.copper],[2.07,.099,1.92,k.paint('glow',c,.79)]])
    hoop(k,p,1.65,r,w,d,col,a,start,end,32);
  const gold=k.coat(C.brass);
  for(const e of S){
    const R=(deg,r,z)=>U(s*r*sin(rad(deg)),r*cos(rad(deg)),z*e);
    // Inlaid leaves and scalloped scales are cut on the same radial
    // divisions as the seven blades. Continue them on the reverse face.
    for(let j=0;j<7;j++){
      const d=8.47+j*11.67;
      const leaf=(f,u)=>R(d+u*(.1+4.96*sin(f*PI)),2.72+1.17*f,.757);
      k.sheet(path(10,f=>[-1,1].map(u=>leaf(f,u))),k.paint('glass',c,1.37));
      for(const u of S){
        k.tube(path(10,f=>leaf(f,u)),.057,gold,{n:5});
        k.tube([R(d,3.03,.77),R(d+u*1.84,3.32,.77)],.034,gold,{n:5});
      }
      stud(k,R(d,4.34,.942),.119,k.coat(C.iron));
    }
    for(let j=0;j<12;j++){
      const t=2+7.36*j;
      k.tube(path(8,f=>R(t+3.68*cos(PI*f),4.48+.58*sin(PI*f),.775)),.069,
        k.coat(C.bronze),{n:5});
      stud(k,R(t,4.73,.778),.082,k.coat(C.brass),6);
    }
    for(const d of [-6,90]){
      k.tube([R(d,.125,.816),R(d,5.36,.816)],.123,gold,{n:7});
    }
    // A small plano-convex lens swivels on the axle through both cheeks.
    const lens=at(p,a,s*.954,1.04*e);
    k.spindle(U(s*.954,.939,.78*e),U(s*.954,.939,1.25*e),
      [[.72,0],[.87,.26],[.87,.72],[.73,.95],[.61,1]],k.coat(C.bronze),{n:26});
    hoop(k,lens,2.589,.727,.092,.49,C.brass,a,0,360,28);
    stud(k,U(s*.954,.939,1.153*e),.57,k.paint('glow',c,.72),18);
    k.tube([R(-6,5.26,.775),R(-3,5.64,.713),R(0,5.97,.62)],
      f=>.146-.125*f,gold,{n:6});
  }
  k.lustre(at(p,a,s*.954,1.37),2.61,3.64,c,.47);
}
