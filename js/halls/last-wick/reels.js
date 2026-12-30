// The small reels use the same parts as the court, but their gearing is
// hand driven. The treasure is set on its own carved octagonal pedestal.
import { TAU } from '../../gfx.js';
import { turned } from '../stone.js';
import { H, sides, iron, steel, bronze, brass, tar, oak, flax } from '../waxworks/forge.js';
import { studs } from '../waxworks/sluice.js';
import { drum } from './windlass.js';
import { cord, collar } from './cordage.js';
import { model } from './model.js';

const { PI, sin, cos }=Math;
function base(S,F,k,gilt,yaw) {
  const point=F.world([0,0,0]);
  const foot=[[0,0],[1.184,0],[1.213,.089],[1.161,.151],[1.093,.181],[1.083,.536],
    [1.128,.541],[1.128,.61],[1.181,.653],[1.17,.764],[0,.764]];
  S.add(turned(foot.map(([r,h])=>[r*k,h*k]),8),point,{r:[0,yaw,0],tone:gilt?.718:.497,size:2.128});
  for(let i=0;i<8;i++) {
    const A=F.child([0,0,0],(i+.5)*TAU/8);
    for(const h of [.205,.512]) A.box([0,k*h,k*1.001],[.839*k,.037*k,.076*k],gilt?bronze:iron);
    for(const t of sides) A.box([t*k*.391,.359*k,k*.999],[.05*k,.288*k,.078*k],gilt?brass:steel);
    for(let j=-1;j<=1;j++) {
      A.box([j*.227*k,.357*k,1.002*k],[.152*k,.152*k,.051*k],gilt?brass:steel,[0,0,PI/4]);
      A.rod([j*.227*k,.357*k,1.021*k],[j*.227*k,.357*k,1.05*k],.049*k,bronze,8);
    }
  }
}

function bobbin(F,gilt) {
  const metal=gilt ? brass:steel, trim=gilt?bronze:iron;
  const hub=gilt?1.728:1.601;
  const Y=F.child([0,hub,0]);
  Y.rod([-1.134,0,0],[1.109,0,0],.116,trim,24);
  drum(Y,{width:1.078,r:.698,turns:gilt?17:10,skin:gilt?flax:tar,rim:metal});
  for(const s of sides) {
    F.box([s*.812,.785,0],[.283,.164,.964],trim);
    for(const t of sides) {
      F.beam([s*.81,.784,t*.355],[s*.812,hub,t*.042],.132,.136,metal);
      F.rod([s*.81,.842,t*.394],[s*.81,.914,t*.394],.051,steel,7);
    }
    const A=Y.child([s*.821,0,0],s*H);
    A.rod([0,0,-.105],[0,0,.119],.233,metal,24);
    collar(A,.154,.124,.153);
    A.ring([0,0,.126],.18,.027,trim,0,26,6);
    if(s>0) {
      A.beam([0,0,.231],[.119,-.406,.231],.08,.078,trim,.014);
      A.rod([.119,-.406,.207],[.119,-.406,.346],.053,oak,16);
      A.rod([.119,-.406,.326],[.119,-.406,.392],.056,brass,12);
    }
  }
  if(gilt) {
    F.ring([0,.767,0],.853,.024,brass);
    studs(F,.991,.773,16,.033,brass);
    cord(F,[[.463,hub,.662],[.456,1.147,.783],[.407,.813,.861],[.303,.717,1.133],
      [.293,.224,1.157],[.164,.058,1.347],[-.392,.053,1.437],[-.548,.049,1.704]],.038,flax);
  }
}

export function reel(c,p,q,M) {
  const gilt=q.id==='master-spool', yaw=gilt ? PI:-1.245;
  model(c,gilt?'master-spool':'payout',yaw,(S,X,R)=>{
    const F=R.child([q.x,p.y,q.y],yaw);
    base(S,F,1,gilt,yaw);
    bobbin(F,gilt);
  });
  if(!gilt) {
    const F=M.child([q.x,p.y,q.y],yaw);
    cord(F,[[.476,1.6,.636],[.48,.849,.759],[.497,.82,1.046],[.597,.417,1.152],[.6,.136,1.459]],.099);
    return F.world([.6,.136,1.459]);
  }
}

// The fluted foot, the removable turning bars, the polished bevel at
// hand height and its dark stepped iron sole are all separate parts.
export function capstan(F,angle=0) {
  F.box([0,.084,0],[1.674,.169,1.674],iron,0,.044);
  F.box([0,.163,0],[1.578,.093,1.578],steel,0,.038);
  for(const s of sides) for(const t of sides) {
    F.rod([s*.672,.207,t*.672],[s*.672,.277,t*.672],.076,bronze,7);
  }
  const profile=[[0,.186],[.78,.186],[.742,.261],[.68,.284],[.629,.346],[.477,.42],
    [.405,.619],[.372,.81],[.322,.863],[.322,1.143],[.421,1.174],[.482,1.306],
    [.419,1.417],[.321,1.449],[.329,1.478],[.224,1.565],[0,1.594]];
  F.lathe([0,0,0],profile,iron,32);
  for(const [r,y,k] of [[.674,.267,.044],[.632,.338,.043],[.398,.847,.038],[.409,1.161,.046],
    [.423,1.387,.047],[.278,1.508,.027]]) F.ring([0,y,0],r,k,y<1?steel:bronze);
  for(let j=0;j<8;j++) {
    const A=F.child([0,0,0],j*TAU/8+angle);
    A.beam([0,.306,.619],[0,.831,.362],.091,.099,steel);
    if(j%2===0) {
      A.rod([0,1.269,.318],[0,1.281,1.162],.071,steel,12,.054);
      A.rod([0,1.278,.816],[0,1.287,1.165],.076,oak,14,.061);
      A.rod([0,1.269,.427],[0,1.277,.527],.103,bronze,10);
    }
  }
  for(let i=0;i<3;i++) F.ring([0,.937+.078*i,0],.361,.045,tar);
}
