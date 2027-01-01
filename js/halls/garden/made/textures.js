// Tileable colour, height and roughness. The packer stores roughness in
// the colour alpha channel and derives a tangent-space normal from height.
// All twelve walks share these pictures. No canvas or source painting is
// needed at run time.
import { at, bake, cloud, courses, noise, step } from '../../ivory/made/synth.js';

const {abs, cos, hypot, PI, sin} = Math;
const tau = 2*PI;
const pictures = new Map();
export function picture(name) {
  if (!pictures.has(name)) pictures.set(name,recipes[name]());
  return pictures.get(name);
}

function limestone(type) {
  const wall = type==='wall', marble = type==='marble', paving = type==='paving';
  const W = wall || paving ? 1024 : 512, size = wall ? 4.35 : paving ? 11.4 : 2.7;
  const grain = cloud(W,35,223,4,.68), coquina = cloud(W,13,490,5,.57,22);
  const grit = noise(W,W,518), vein = cloud(W,4,236,6,.56), bed = cloud(W,5,488,5,.57,12);
  const cut = wall ? courses(W,size,[.52,.34,.58,.67,.45,.79,.49,.51],[.7,1.67],31)
    : paving ? courses(W,size,[1.18,.85,1.33,1.21,.93,.67,1.03,1.22,.94,1.57],[1.21,2.73],37) : null;
  const q = {};
  return bake(W,size,(x,y,o,i)=>{
    const g=grain[i], dust=grit[i], c=coquina[i], B=bed[i];
    let stone=0, rough=0, grout=0, moss=0, chip=0, X=x, Y=y;
    if (cut) {
      cut(x,y,q);
      X+=q.a*W; Y+=q.b*W;
      stone=(q.a-.5)*.129;
      rough=(q.b-.5)*.25;
      const wear=.032*step(.51,.75,g)+.04*step(.61,.85,c);
      const d=q.edge+(.5-dust)*.005-wear;
      grout=step(.018,.005,d);
      chip=step(.049,.006,d);
      moss=step(.41,.72,B)*step(.51,.78,c+.26*chip);
    }
    const v=at(vein,W,X+W*(B-.5)*.11,Y+W*(c-.5)*.037);
    const split=step(.013,.001,abs(v-.44))*.63+step(.034,.001,abs(v-.59))*.4;
    const shell=step(.8,.94,dust)*step(.45,.74,c);
    const fleck=(g-.5)*.137+(c-.5)*.097+(dust-.5)*.052-shell*.23;
    const line=(marble?.175:.077)*split - .064*step(.065,.003,abs(v-.48));
    const k=.876 + stone + (v-.5)*.22 + (.5-B)*.14 + fleck + line - chip*.126 - .34*grout;
    o[0]=k-moss*.26;
    o[1]=k+(B-.5)*.061-moss*.15;
    o[2]=k+(g-.5)*.054+(v-.5)*.103-moss*.285;
    o[3]=(wall?.86:marble?.44:.68)+rough+(g-.5)*.32+chip*.32-line;
    o[4]=g*.003+c*.002+dust*.00054-shell*.0012+line*.002-.016*chip-.009*grout;
  });
}

function bronze() {
  const W=512, stain=cloud(W,5,73,5,.63), coat=cloud(W,18,9,4,.63);
  const tooth=noise(W,W,82), silk=cloud(W,5,945,3,.57,119);
  return bake(W,2.3,(x,y,o,i)=>{
    const f=tooth[i],a=coat[i],s=stain[i],r=silk[i];
    const pit=step(.77,.94,f)*step(.55,.78,a);
    const green=step(.616,.786,s*.67+a*.33+.07*(f-.5));
    const edge=step(.13,.035,abs(r-.76));
    const k=.87+.18*(s-.5)+.13*(a-.5)+.18*(f-.5)-.38*pit+.12*edge;
    o[0]=k-green*.58;
    o[1]=k+.075*green;
    o[2]=k+.21*green;
    o[3]=.36+.22*(a-.5)+.13*r+.22*green+.29*pit-edge*.096;
    o[4]=.00056*a+.00019*f+.0016*green+.00044*edge-.00073*pit;
  });
}

function soil() {
  const W=256, humus=cloud(W,9,359,5,.66), sand=noise(W,W,121), clods=cloud(W,28,72,3);
  return bake(W,1.42,(x,y,o,i)=>{
    const grit=sand[i],v=clods[i],w=humus[i],chip=step(.68,.82,v)*step(.75,.97,grit);
    o[0]=.46+.36*grit+.32*w+.21*v+.26*chip;
    o[1]=o[0]-.14*grit;
    o[2]=o[0]-.18*grit;
    o[3]=.14+.41*grit+.18*v;
    o[4]=.032*w+.026*v+.004*grit+.003*chip;
  });
}

function bast() {
  const W=512, warp=cloud(W,5,636,5,.5,14), fibre=cloud(W,3,41,4,.62,55);
  const knots=cloud(W,8,37,5,.61,43), pores=noise(W,W,295);
  return bake(W,2.27,(x,y,o,i)=>{
    const h=(warp[i]-.5)*W*.26, f=at(fibre,W,x,y+h);
    const cut=step(.41,.17,f), bark=(f-.5)*.42+(knots[i]-.5)*.21-cut*.18;
    o[0]=.828+bark+(pores[i]-.5)*.096;
    o[1]=o[0]-.08*cut;
    o[2]=o[1]-.07*cut;
    o[3]=.69+.24*cut+.12*pores[i];
    o[4]=bark*.049+knots[i]*.002+pores[i]*.0008;
  });
}

// Leaf veins fork away from the midrib. In the petal the fibres run
// lengthwise, fanning out of the throat before folding back at the lip.
function lamina(petal) {
  const W=256, dust=cloud(W,17,31,4,.6), cell=noise(W,W,65);
  return bake(W,1,(x,y,o,i)=>{
    const u=x/W-.5,v=y/W,a=abs(u),h=dust[i]-.5;
    const mid=step(.036,.001,a);
    const vein=petal ? sin(tau*(u*(15.7+v*1.5)+.16*sin(v*4+u*3)+h*.22)) :
      sin(tau*(v*9.5-a*(3.2+v*.7)+a*a*2+.45*u+h*.14));
    const rib=step(.71,.99,vein), fibre=step(.95,1,sin(tau*19*a+h*2+v*7));
    const light=(petal?.8:.72)+.17*mid+.108*rib+.065*fibre+h*.19+.091*cell[i]+.06*v;
    o[0]=light+.023;
    o[1]=light;
    o[2]=light-(petal?.037:.15)*(mid+rib);
    o[3]=.45+.15*dust[i]+.075*mid;
    o[4]=.003*mid+.00156*rib+.0007*h+.00013*fibre;
  });
}

function fabric() {
  const W=256, fibres=cloud(W,8,155,4,.61,91);
  return bake(W,1.1,(x,y,o,i)=>{
    const q=.5+.5*sin(x*tau/8)*cos(y*tau/8),f=fibres[i];
    o[0]=o[1]=o[2]=.674+.23*f+.175*q;
    o[3]=.79+.15*f;
    o[4]=.0017*q+.00064*f;
  });
}

// Blown sheets collect damp beneath the lead, and show faint rings
// where the glass was spun from a single gather.
function crownGlass() {
  const W=512, clouding=cloud(W,6,114,4),drops=cloud(W,61,53,3,.57,17);
  return bake(W,3.4,(x,y,o,i)=>{
    const u=x/W,v=y/W,d=drops[i],a=clouding[i];
    const ring=hypot(u-.5,v-.5)*32+a*.75;
    const run=step(.65,.84,d);
    const k=.91+.12*(a-.5)+.033*sin(ring*tau)-.1*run;
    o[0]=k-.03; o[1]=k; o[2]=k+.024;
    o[3]=.145+.115*a+.21*run;
    o[4]=.0011*sin(ring*tau)+.019*a+.0011*run;
  });
}

const recipes = {
  stone:()=>limestone('stone'),wall:()=>limestone('wall'),
  marble:()=>limestone('marble'),paving:()=>limestone('paving'),
  metal:bronze,bark:bast,soil,leaf:()=>lamina(false),bloom:()=>lamina(true),
  cloth:fabric,glass:crownGlass,
};
