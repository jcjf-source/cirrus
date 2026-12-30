// The dipping bath stands on two courses of stone. The small vents on
// both sides look into the firebox. The hot surface is below its rolled rim.
import { H, sides, bronze, steel, iron, brass, copper } from '../waxworks/forge.js';
import { warm, flow, steam } from '../waxworks/molten.js';

export function dippingBath(c,p,S,X,M,q) {
  const { x, y:z, h:length, w:depth }=q;
  const yaw=-q.angle*Math.PI/180, F=M.child([x,p.y,z],yaw);
  const L=length/2, B=depth/2;
  F.box([0,.815,0],[depth-.227,1.534,length-.242],iron,0,.073);
  for (let i=-2;i<=2;i++) {
    for(const [h,w,d,n,k] of [[.187,depth,.37,length/5,.658],[.459,depth-.22,.187,length/5,.474],
      [.933,depth-.318,.831,length/5,.542],[1.43,depth-.177,.174,length/5,.678]]) {
      const [a,b,v]=F.world([0,h,i*n]);
      S.block(a,b,v,w,d,n-.022,yaw,k,{b:.052});
    }
    for(const s of sides) {
      const A=F.child([s*(B-.161),.945,i*length/5],s*H);
      A.box([0,0,.052],[.994,.586,.166],bronze);
      A.box([0,0,.132],[.842,.47,.085],iron);
      const [a,b,d]=A.world([0,0,.186]);
      S.block(a,b,d,.692,.302,.05,yaw+s*H,[2.18,.451,.058],{b:.015,glow:true});
      for(const j of [-1,0,1]) A.box([j*.192,0,.217],[.043,.339,.047],steel);
      for(const t of sides) A.rod([t*.425,0,.12],[t*.425,0,.161],.048,brass,7);
      warm(c,a,b,d,.413);
      if(i%2===0) c.halo(a,b-p.y,d,1.667,0xff8b39);
    }
  }
  for(const s of sides) {
    F.box([s*(B-.164),1.6,0],[.271,.247,length-.064],iron,0,.054);
    F.box([s*(B-.164),1.741,0],[.264,.097,length-.043],bronze);
    F.box([0,1.612,s*(L-.163)],[depth-.094,.253,.269],iron);
    F.box([0,1.741,s*(L-.163)],[depth-.05,.099,.302],bronze);
    for(let j=-3;j<=3;j+=2) {
      const z=j*length/10;
      F.box([s*(B-.113),.986,z],[.218,1.468,.163],iron);
      F.box([s*(B-.168),1.704,z],[.347,.221,.212],steel);
      for(const h of [.454,1.367,1.7]) {
        F.rod([s*(B-.058),h,z],[s*(B+.054),h,z],.051,copper,8);
      }
    }
    // Lifting bails on the short ends are pinned through their sockets.
    const D=F.child([0,.95,s*(L-.058)],s<0?Math.PI:0);
    for(const t of sides) {
      D.box([t*.515,.033,0],[.274,.418,.169],steel);
      D.rod([t*.515,.072,0],[t*.515,.072,.159],.071,bronze,10);
      D.rod([t*.515,.071,.124],[t*.517,-.245,.209],.056,steel);
    }
    D.rod([-.547,-.242,.205],[.536,-.242,.205],.071,bronze,16);
  }
  flow(c,[x,p.y+1.657,z],depth-.512,length-.495,yaw,.327);
  for(const i of [-3.5,-1.421,1.574,3.2]) {
    const [a,h,d]=F.world([c.R(-.71,.65),1.691,i]);
    steam(c,[a,h,d],c.R(.458,.864),c.R(1.688,3.686));
    c.halo(a,h-p.y,d,3.119,0xffa23c);
    if(i>0) continue;
    const [u,y,v]=F.world([B-.04,1.734,i]);
    X.run(u,y,v,[Math.cos(yaw),-Math.sin(yaw)],1.112,
      [[-.351,.242,.072],[-.148,.328,.064],[.036,.963,.067],[.201,.439,.052]],{join:.767,deep:.294});
  }
  for(const s of sides) {
    const [a,,d]=F.world([1.39,0,s*2.6]);
    c.lamp(a,1.659,d,2.65,0xffa140,6.76);
    c.spill(a+.76,d+.719,1.011);
  }
}
