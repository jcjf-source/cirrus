// The public side of a plinth faces +Z. The armed figures all kneel
// facing the mended door, even those the visitor first sees from behind.
import { made } from './made/made.js';
import { C,at,box2,loc,signs,pi,solid,lerp,rod,hoop,post,lancet,spike,base,banner } from './stone.js';

// A bowed visored helm, layered pauldrons, one greave flat to the stone,
// the other supporting the shield. The long ranks share a coarse profile.
export const guard=made('guard',function guard(k,p,a,y=0,s=1,nick=false) {
  const pt=(u,v)=>at(p,a,u*s,v*s),h=b=>y+b*s;
  const loop=(x,z,w,d,n=6)=>{
    const P=[];
    for(let i=0;i<n;i++) {
      const t=(i+.5)*2*pi/n;
      P.push(pt(x+w*Math.cos(t),z+d*Math.sin(t)));
    }
    return P;
  };
  const plate=(x,z,b,t,w,d,c,W=w,D=d,X=x,Z=z,n=6)=>{
    k.slab(loop(x,z,w,d,n),h(b),(t-b)*s,c,loop(X,Z,W,D,n));
  };
  const square=(x,z,b,w,d,t,c)=>k.slab(box2(pt(x,z),s*w,s*d,a),h(b),s*t,c);
  function limb(u,v,w,c) {
    const top=u[1]>v[1]?u:v,foot=top===u?v:u;
    plate(foot[0],foot[2],foot[1],top[1],w,w,c,w*1.19,w*1.19,top[0],top[2]);
  }
  // Foot trailing behind the lowered knee.
  plate(-.44,-.65,0,.37,.31,1.03,C.iron);
  plate(-.44,-.41,.15,.56,.33,.97,C.ash,.287,.96);
  plate(-.44,.29,.05,.72,.39,.4,C.bone,.33,.36);
  limb([-.44,.37,.26],[-.44,1.53,-.38],.36,C.iron);
  plate(.44,.55,0,.31,.31,.6,C.iron,.29,.63);
  limb([.44,.23,.44],[.44,1.31,.75],.29,C.ash);
  limb([.44,1.04,.71],[.44,1.54,-.35],.35,C.iron);
  plate(.44,.77,.93,1.53,.39,.44,C.bone,.29,.41);
  // A tapered breastplate and the short mantle folded across the back.
  plate(0,-.33,1.11,1.64,.85,.66,C.grey,.7,.51);
  plate(0,-.26,1.52,2.58,.67,.62,C.bone,1.13,.71,0,.15);
  plate(0,-.27,1.55,1.69,.8,.6,C.gold,.77,.64);
  for(const u of [-.62,0,.62]){
    k.slab(box2(pt(u,-1.23),s*.65,s*.4,a),h(.08),2.37*s,u?C.grey:C.slate,
      box2(pt(u*.8,-.54),s*.58,s*.42,a));
  }
  for(const u of signs) {
    // Vambrace, crook of the arm and gauntlet holding the kite shield.
    limb([u*.96,2.44,.07],[u*.85,1.76,.58],.23,C.iron);
    limb([u*.85,1.76,.58],[u*.26,2.14,1.13],.212,C.ash);
    plate(u*.26,1.13,1.99,2.28,.29,.29,C.iron);
    plate(u*.88,.15,2,2.37,.51,.61,C.bone,.6,.63);
    plate(u*.87,.15,2.36,2.48,.63,.66,C.gold,.6,.65);
    plate(u*.87,.15,2.48,2.89,.6,.66,C.bone,.23,.36);
  }
  plate(0,.24,2.39,2.81,.69,.61,C.iron,.63,.51,0,.39);
  plate(0,.61,2.55,3.1,.45,.56,C.bone,.6,.71,0,.54,8);
  plate(0,.52,3.05,3.22,.601,.75,C.ink,.616,.733,0,.47,8);
  plate(0,.48,3.2,3.61,.627,.76,C.bone,.38,.44,0,.32,8);
  plate(0,.32,3.6,3.69,.39,.45,C.gold,.21,.28,0,.29);
  square(0,1.2,2.91,.11,.085,.36,C.gold);
  const shield=(t,v,c)=>{
    const P=[[0,.11],[.72,.83],[.81,1.87],[0,2.18],[-.81,1.87],[-.72,.83]];
    k.section(pt(0,v),a,P.map(([x,b])=>[s*x*t,h(1.26+(b-1.26)*t)]),s*.108,c);
  };
  shield(1,1.287,C.gold);shield(.854,1.373,C.depth);
  square(0,1.453,.51,.12,.08,1.4,C.gold);square(0,1.455,1.5,.93,.09,.11,C.gold);
  if(nick)k.section(pt(0,1.518),a,[[.29,1.42],[.56,2.16],[.83,2.03]].map(([x,b])=>[x*s,h(b)]),.11*s,C.ink);
  k.record(p,s*2.97,s*3.29,y,3.69*s,a,C.bone,'armour');
});

// One or two ranks on a granite step. Their spacing, the shield niches
// and the bronze fastenings are all measured from the same edge.
export const rank=made('rank',function rank(k,p,a,n,opts={}) {
  const {s=1,pitch=3.86*s,depth=4.13*s,h=.84,y=0,rows=1,nick=-1,empty=-1,reverse=false}=opts;
  const W=n*pitch,D=rows*depth;
  base(k,p,a,W,D,h,y);
  k.box(p,W-.08,D-.08,y+h-.21,.086,C.bronze,a);
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++) {
    const u=(i-(n-1)/2)*pitch,v=(j-(rows-1)/2)*depth;
    const q=at(p,a,u,v);
    k.box(q,pitch-.19,depth-.18,y+h,.135,C.grey,a);
    if(i!==empty||j)guard(k,q,reverse?a+pi:a,y+h+.13,s,nick===i);
    else clasp(k,q,a,y+h+.14,s);
  }
});

// One bright outline on the worn flag where a knight tore free.
export const clasp=made('clasp',function clasp(k,p,a,y,s=1) {
  const pt=(x,z)=>at(p,a,x*s,z*s);
  k.box(p,s*2.68,s*3.06,y,.047,C.ash,a);
  for(const u of signs) {
    k.box(pt(u*.44,u*.58),.49*s,1.17*s,y+.034,.056,C.grey,a);
    for(let i=0;i<4;i++){
      const q=pt(u*(.3+i*.095),u*.58+.6+i*.092);
      k.bar(q,at(q,a,.144*u,.92),.049,y+.09,.036,C.slate);
    }
  }
  const q=pt(-.61,1.12);
  hoop(k,q,y+.46,.63,.15,.27,C.bronze,a,-141,33,12);
  k.box(q,1.63,.57,y,.164,C.slate,a);
  k.box(pt(.47,.93),.76,.34,y+.048,.147,C.gold,a+.39);
});

// Six stepped courses, a red cushion and a pair of rising fans of ivory
// blades. The points open out from the shoulder of the empty seat.
export const throne=made('throne',function throne(k,p,a=0,s=1,y=0) {
  const pt=(u,v=0)=>at(p,a,u*s,v*s),Y=b=>y+b*s;
  const block=(u,v,w,d,b,h,c)=>k.box(pt(u,v),s*w,s*d,Y(b),s*h,c,a);
  for(let i=0;i<6;i++) {
    const w=10.86-i*.88,d=6.62-i*.64;
    block(0,0,w,d,i*.25,.253,i%2?C.ash:C.stone);
    block(0,.035,3.24,d+.08,i*.25,.27,C.velvet);
    for(const t of signs)block(t*1.49,.03,.102,d+.081,i*.25+.237,.042,C.gold);
  }
  if(!y)solid(k,p,10.86*s,6.62*s,a);
  block(0,-.12,4,2.59,1.48,1.86,C.iron);
  block(0,-.08,4.06,2.77,3.28,.42,C.velvet);
  block(0,-1.27,3.74,.73,3.53,4.69,C.bone);
  block(0,-.91,3.28,.37,3.7,4.36,C.depth);
  for(let i=-2;i<=2;i++)block(.69*i,-.67,.086,.067,3.85,3.63,C.bronze);
  for(const t of signs){
    for(const z of [-1.28,1.07]){
      const q=pt(1.98*t,z);
      k.drum(q,.45*s,Y(1.47),2.8*s,C.bone,8,.34*s,a);
      k.drum(q,.43*s,Y(4.2),.31*s,C.gold,8,.36*s,a);
      k.drum(q,.365*s,Y(4.51),.65*s,C.bone,8,.04*s,a);
    }
    block(t*1.94,-.08,.69,2.58,3.78,.44,C.bone);
    // Each blade is built from two facets with a central ridge. It curls
    // out, then back in to frame an almond of darkness over the cushion.
    for(let i=0;i<9;i++) {
      const f=i/8,reach=4.84-3.45*f*f;
      const tip=5.55+6.92*f,root=3.4+4.33*f;
      const x=1.77-f*1.37;
      const profile=[[x,root],[reach-.39,tip-1.59],[reach+.15,tip-.44],
        [reach-.11,tip],[reach-.41,tip-1.04],[x*.83,root+.61]];
      const P=profile.map(([u,b])=>[s*t*u,Y(b)]);
      k.section(pt(0,-1.52),a,P,.38*s,i%3?C.bone:C.gold);
      rod(k,pt(t*x,-1.31),pt(t*(reach-.38),-1.31),Y(root+.26),Y(tip-1.49),.093*s,C.gilt);
    }
  }
  hoop(k,pt(0,-1.92),Y(8.41),2.7*s,.16*s,.59*s,C.gold,a,0,360,32);
  k.drum(pt(0,-1.38),.58*s,Y(7.85),4.39*s,C.bone,6,.024*s,a);
  k.drum(pt(0,-1.38),.64*s,Y(8.11),.61*s,C.gilt,8,.41*s,a);
});

export const canopy=made('canopy',function canopy(k,p,a=0,span=20,opts={}) {
  const {spring=10,rise=8,w=3.42,flags=true,back=true}=opts;
  const pt=loc(p,a),l=pt(-span/2),r=pt(span/2);
  for(const u of signs) {
    const q=pt(u*span/2);
    post(k,q,a,spring,w);
    if(flags)banner(k,pt(u*span/2,w*.46),a,spring-.37,spring*.77,w*.83);
    spike(k,q,spring-.17,rise+3.86,w*.85,a);
  }
  if(back){
    k.box(p,span,w*.48,0,spring,C.depth,a);
    solid(k,p,span,w*.48,a);
    k.section(p,a,[[-span/2,spring-.1],[0,spring+rise],[span/2,spring-.1]],w*.48,C.depth);
  }
  lancet(k,l,r,spring,rise,w*.49,w);
  for(const s of signs) {
    const q=pt(s*span/2);
    rod(k,q,p,spring+rise*.44,spring+rise+1.89,.76,C.stone,w*.91);
    rod(k,q,p,spring+rise*.44+.35,spring+rise+2.17,.277,C.chalk,w*.93);
  }
});

// Seen closed from the great door landing and open from the return
// arcade. The bronze repair crosses both faces of the west leaf.
export const greatDoor=made('greatDoor',function greatDoor(k,p,a,open,route) {
  const pt=loc(p,a),width=14;
  const left=pt(-8.4),right=pt(8.4);
  for(const s of signs) {
    const q=pt(s*12.5);
    base(k,q,a,10.98,8.16,20.22);
    post(k,pt(s*8.41),a,15,2.82);
    for(const t of signs){
      const v=pt(s*15.8,t*2.93);
      post(k,v,a,20.84,2.29);
      spike(k,v,20.8,7,2.23,a);
      const yaw=t===1?a:a+pi;
      banner(k,pt(s*12.48,t*3.93),yaw,16.32,10,3);
      const O=pt(s*12.5,t*3.78);
      lancet(k,at(O,yaw,-3.22),at(O,yaw,3.22),14.69,4.69,.81,1.13);
    }
    spike(k,q,20.17,9.81,6.33,a);
    // The fixed strap sits on the entrance face. The returned leaf is
    // folded outside the jamb, exposing the whole fourteen-metre throat.
    const u=s*width/2,leafYaw=open?a+s*pi*.798:a;
    const hinge=pt(u,open?-4.19:0);
    k.drum(hinge,.35,0,15.11,C.bronze,10);
    if(open)for(const h of [.74,10.59,14.01])k.bar(hinge,pt(u),.59,h,.41,C.gold);
    const v=at(hinge,leafYaw,-s*width/4);
    const face=loc(v,leafYaw);
    k.box(v,6.97,.71,0,14.95,C.bronze,leafYaw);
    solid(k,v,7.06,1.14,leafYaw);
    for(const t of signs) {
      k.box(face(0,t*.38),6.36,.23,.47,13.78,C.hide,leafYaw);
      for(let j=-2;j<=2;j++)k.box(face(1.28*j,t*.5),.11,.13,.58,13.54,C.brass,leafYaw);
      for(const b of [.74,4.18,10.59,14.01])k.box(face(0,t*.52),6.88,.16,b,.37,C.gold,leafYaw);
      if(s===-1) {
        const near=face(-3.41,t*.62),far=face(3.41,t*.62);
        rod(k,near,far,2.1,12.21,1.28,C.brass,.23);
        for(let j=0;j<10;j++)k.box(lerp(near,far,(j+.5)/10),.29,.44,2.49+j*1.011,.29,C.gilt,leafYaw);
      }
    }
  }
  k.box(p,16.8,4.28,14.91,.63,C.ash,a);
  k.box(p,16.8,3.86,15.53,.25,C.bronze,a);
  lancet(k,left,right,15.74,9.24,1.45,3.22);
  for(const s of signs)rod(k,pt(s*9.36),p,20.04,27.59,.87,C.ash,3.16);
  hoop(k,p,19.1,3.41,.46,1.59,C.gold,a,0,360,24);
  for(const s of signs)rod(k,p,pt(s*3.19),22.23,16.94,.29,C.bronze);
  k.fit?.openings.push({what:'Mended doors',...route,left,right});
});
