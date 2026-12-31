// Stores on either side of the naval approach. Scale is deliberately
// visible in the spacing of the cart wheels, shot, hoops and gratings.
import { at, rad } from '../cathedral/blocks.js';
import { made } from './made/made.js';
import { S, solid, crate, lamp, plank } from './kit.js';
import { barrel } from './vessels.js';

export const grating=made('grating',(k,p,w=6,d=4,a=0)=>{
  k.box(p,w,d,.004,.021,S.tar,a);
  for(let i=0;i<w;i++) k.box(at(p,a,.5+(i-w*.5)),.139,d,.024,.041,S.timber,a);
  for(let i=0;i<d;i++) k.box(at(p,a,0,.5+(i-d*.5)),w,.141,.022,.031,S.oak,a);
  for(const s of [-1,1]){
    k.box(at(p,a,s*w/2),.28,d+.34,.018,.069,S.iron,a);
    k.box(at(p,a,0,s*d/2),w+.34,.28,.018,.069,S.iron,a);
  }
});
export const cask=made('fleet-cask',(k,p,s=1,y=0)=>{
  k.drum(p,.71*s,y,1.04*s,S.timber,10,.83*s);
  k.drum(p,.83*s,y+1.04*s,.92*s,S.timber,10,.71*s);
  for(const h of [.16,.94,1.67])k.drum(p,(h===.94 ? .86 : .78)*s,y+h*s,.156*s,S.tar,10);
  k.drum(p,.61*s,y+1.95*s,.058*s,S.oak,10);
  if(!y)solid(k,p,1.56*s,1.56*s);
});
export function stores(k,p,a=0) {
  const pt=(x,z)=>at(p,a,x,z);
  for(let i=-2;i<=2;i++)cask(k,pt(i*1.82,0));
  for(let i=0;i<3;i++)crate(k,pt(i*1.68-3.4,-1.92),a);
  for(const s of [-1,1])crate(k,pt(1.9+s,-1.95),a,1.17);
  for(let i=0;i<2;i++)crate(k,pt(i*1.78-2.68,-1.92),a,.88,1.33);
  cask(k,pt(-2.27,1.81),.86);cask(k,pt(2.35,1.89),.82);
  // A stack stands on a single skid. Do not leave a seam that can
  // catch the player between touching rows of casks.
  k.box(pt(0,-.08),9.12,5.47,0,.17,S.timber,a);
  solid(k,pt(0,-.08),9.12,5.47,a);
}

export const shot=made('shot',(k,p,a=0)=>{
  k.box(p,3.9,3.9,0,.32,S.timber,a);
  solid(k,p,3.9,3.9,a);
  for(let n=4;n>0;n--)for(let x=0;x<n;x++)for(let z=0;z<n;z++){
    const v=at(p,a,(x-(n-1)*.5)*.87,(z-(n-1)*.5)*.87);
    const h=.31+(4-n)*.645;
    k.drum(v,.236,h,.41,S.iron,7,.467);
    k.drum(v,.467,h+.41,.41,S.iron,7,.211);
  }
});

// The carriage and breech are solid. The muzzle projects out over the
// gunwale or the yard, never into the reserve for a fight.
export function gun(k,p,a,s=1) {
  const pt=(x,z=0)=>at(p,a,x*s,z*s);
  k.box(p,3.04*s,1.99*s,.3*s,.66*s,S.oak,a);
  for(const z of [-1,1]){
    k.box(pt(0,z*.75),2.94*s,.37*s,.87*s,.71*s,S.timber,a);
    for(const x of [-.99,.99]) {
      const hub=pt(x,z*1.09);
      const ring=(t,r)=>[Math.cos(rad(t))*r*s,(.543+Math.sin(rad(t))*r)*s];
      k.section(hub,a,Array.from({length:10},(_,i)=>ring(i*36,.542)),.41*s,S.tar);
      k.section(hub,a,Array.from({length:8},(_,i)=>ring(i*45,.235)),.51*s,S.brass);
    }
  }
  k.box(pt(0),2.1*s,.61*s,0,.58*s,S.tar,a);
  barrel(k,pt(-1.37),pt(3.11),1.54*s,2.08*s,.536*s);
  solid(k,pt(.79),4.72*s,2.45*s,a);
}

export const signal=made('signal',(k,p,a=0,h=7)=>{
  h=Math.max(7.04,h);
  k.box(p,1.16,1.16,0,.44,S.iron,a);
  k.drum(p,.33,.41,h-.41,S.timber,8,.23);
  k.box(p,4.9,.31,h-1.54,.33,S.tar,a);
  solid(k,p,1.18,1.18,a);
  for(const s of [-1,1]) {
    const x=s*1.47;
    k.box(at(p,a,x),1.45,.119,h-3.92,2.47,s<0?S.glass:S.pale,a);
    k.section(p,a,[[x-.72,h-3.87],[x+.72,h-3.87],[x+.72,h-4.71]],.118,S.iron);
  }
  lamp(k,p,1.57,.79,h-.03);
});

export function hold(k,p,a=0) {
  const pt=(x,z)=>at(p,a,x,z);
  const ribs=(x,z,u,w,l,r,d,c)=>plank(k,pt(x,z),pt(u,w),d,l,r,d,c);
  for(const s of [-1,1]) {
    for(let i=-2;i<=2;i++) {
      const x=i*3.45,z=(10.81-1.08*Math.abs(i))*s;
      const high=6.16+Math.cos(i*1.31)*1.1;
      k.box(pt(x,z),1.3,1.3,0,.61,S.tar,a);
      solid(k,pt(x,z+s*.51),1.31,2.41,a);
      ribs(x,z,x,z+s*1.31,.31,4.13,.97,S.timber);
      ribs(x,z+s*1.31,x,z,4,high,.8,S.oak);
      if(i<2) {
        const q=z+(i<0?1.08:-1.08)*s;
        for(const h of [1.14,2.38,3.49]){
          ribs(x,z+s*h*.28,x+3.45,q+s*h*.28,h,h,.95,S.timber);
        }
        solid(k,pt(x+1.72,(z+q)/2+s*.55),3.57,2.09,a);
      }
    }
    const u=pt(1,s*10.72);
    lamp(k,u,4);
    cask(k,pt(4.46,s*7.23));cask(k,pt(6.31,s*6.67));
    crate(k,pt(-3.8,s*7.59),a,.93);
  }
  for(const x of [-3.45,0,3.45]){
    const z=10.81-.313*Math.abs(x);
    for(const s of [-1,1]) ribs(x,z*s,x,.01*s,5.65,8.04,.64,S.timber);
  }
  grating(k,pt(-2.79,0),5,6,a);
}
