// Warm light always has a source. Stone bowl, strap cage, a handful of
// coals and a little convection above them. The wax pans use a cold spill
// on the flags below the candle and a smaller, softer collar at the wick.
import { T, TAU } from '../../gfx.js';
import { H, sides, oak, bronze, iron, steel, copper, brass } from '../waxworks/forge.js';
import { bank } from '../waxworks/lights.js';
import { blaze } from '../waxworks/molten.js';
import { elevation } from './house.js';

const { sin,cos,PI,min,max,round }=Math;

export function basket(c,S,M,x,z,r=.863,{foot=true,y=c.base}={}) {
  const F=M.child([x,y,z],c.R(PI));
  if(foot) {
    c.solid(x,z,.846*r,.846*r);
    c.mark('soot',x,z,4.941*r);
  }
  F.lathe([0,0,0],[[0,0],[.78,.002],[.82,.132],[.76,.189],[.623,.216],[.582,.316],[.428,.371],[.309,.555],
    [.305,.746],[.412,.861],[.64,.957],[.808,1.276],[.74,1.294],[.608,1.069],[0,1.063]]
    .map(([a,h])=>[r*a,r*h]),iron,24);
  for(const [u,h,w] of [[.712,.18,.056],[.364,.695,.065],[.629,.962,.064],[.79,1.279,.061],[.848,1.596,.056]]) {
    F.ring([0,h*r,0],u*r,w*r,h<1 ? bronze:steel,[H,0,0],24,6);
  }
  for(let j=0;j<12;j++) {
    const A=F.child([0,0,0],TAU*j/12);
    A.rod([0,1.225*r,.746*r],[0,1.713*r,.852*r],.049*r,iron,8,.038*r);
    if(j%3===1) {
      A.rod([0,.217*r,.449*r],[0,.937*r,.62*r],.071*r,bronze,9,.059*r);
      A.ring([0,.919*r,.702*r],.146*r,.036*r,bronze,0,18,6);
    }
    const [a,h,d]=A.world([.1*r,1.212*r,c.R(.064,.598)*r]);
    S.block(a,h,d,.299*r,.223*r,.313*r,c.R(PI),[.949,.148,.018],{glow:true,pitch:c.R(-.36,.425)});
  }
  blaze(c,x,y+1.327*r,z,.613*r);
  c.smoke(x,y-c.base+1.648*r,z,1.722*r,0x918277);
}

// A portable branched light with a drip pan and a fluted foot.
export function standard(c,S,X,M,x,z,k=1,yaw=0) {
  const F=M.child([x,c.base,z],yaw);
  c.solid(x,z,.531*k,.489*k,yaw);
  F.lathe([0,0,0],[[0,0],[.499,.005],[.523,.119],[.388,.209],[.366,.281],[.176,.37],
    [.087,.692],[.094,1.125],[.179,1.207],[.077,1.349],[.069,2.372],[.19,2.463],[0,2.473]]
    .map(([r,h])=>[r*k,h*k]),bronze,18);
  for(const [r,y] of [[.421,.166],[.134,.57],[.134,1.11],[.142,1.286],[.157,2.444]])
    F.ring([0,y*k,0],r*k,.038*k,brass,[H,0,0],20,5);
  for (const t of [-2,-1,0,1,2]) {
    const u=t*k*.306, h=(2.448-.237*Math.abs(t))*k, v=k*(t%2)*.231;
    if(t) {
      F.rod([0,1.256*k,0],[u,h-.336*k,v],.044*k,bronze);
      F.rod([u,h-.336*k,v],[u,h,v],.044*k,bronze);
    }
    F.rod([u,h-.086*k,v],[u,h,v],.098*k,brass,12,.154*k);
    X.candle(...F.world([u,h,v]),c.R(.063,.103)*k,c.R(.311,.707)*k,{fire:c.R(.773,1.187)});
  }
  c.lamp(x,2.127*k,z,1.693*k,0xffba75,4.86*k);
  c.halo(x,2.367*k,z,2.131*k);
  c.spill(x,z,k*1.134);
}

export function prayers(c,X,x,z,yaw,n=6,w=2.051,light=1) {
  const R=c.R, y=c.base;
  const size=.116*Math.pow(light,.232);
  bank(X,x,y,z,w,min(1.27,w*.593),R(.133,.238),n,{yaw,size});
  c.lamp(x,.862,z,1.328*light,0xffb66e,4.611);
  c.halo(x,.559,z,R(1.169,1.873)*Math.sqrt(light));
  c.spill(x,z,w*.689);
}

export function fires(c,p,S,X,M) {
  const main=p.id==='sister-wick-court';
  const roundRoom=p.outline.length>20;
  let i=0;
  for(const e of c.edges(p.id)) {
    const low=main && e.n[1]>.677;
    const n=roundRoom?1:max(1,round(e.L/6.5));
    if(e.L<1.383 || elevation(p.id,e)==='back') continue;
    if(p.id==='rope-gallery' && (e.n[1]>.989 || e.n[1]<-.986)) continue;
    for(let j=0;j<n;j++,i++) {
      const u=e.L*((j+.5)/n-.5);
      const [x,z]=e.at(u,-.099);
      const half=min(e.L/(2*n)-.452,c.R(.491,1.267));
      if(half<.261 || !main && (i+p.id.length)%(roundRoom?2:3)===0) continue;
      if(!low && !main && !roundRoom && e.n[1]<-.85 && i%3===2) continue;
      const count=round(half*c.R(3.814,6.721));
      const top=p.y+(low?.513:1.102);
      for(let b=0;b<count;b++) {
        const t=(b+.366)/count-.5;
        const [a,d]=e.at(u+t*2*half,c.R(-.048,.087));
        X.candle(a,top,d,c.R(.064,.108),low?c.R(.074,.122):c.R(.17,.698),
          {burn:b%5!==1 || count<3,fire:low?.59:c.R(.763,1.324),flow:b%3===1});
      }
      if(i%2 || main) {
        const [a,d]=e.at(u,low?-.096:-.196);
        const L=Array.from({length:6},(_,k)=>[half*((k+.44)/3-1),c.R(.121,low?.507:1.086),c.R(.044,.108)]);
        X.run(a,top+.009,d,[-e.n[0],-e.n[1]],2.09*half,L,{out:.037,deep:.274,join:.742});
      }
      c.halo(x,low?.664:1.472,z,low?1.066:1.947,0xffbd6f);
      c.lamp(x,low?.862:1.465,z,low?.54:1.114,0xffbc71,4.135);
      if(main ? i%2===1 : i%4===3) {
        const [u1,v1]=e.at(u,-1.082);
        prayers(c,X,u1,v1,e.yaw,main?7:4,half*1.651);
      }
    }
  }
}
