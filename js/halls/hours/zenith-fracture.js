// Torn dial at the courier court. The brass heel is pinned to the
// spindle. The broken shaft, shoe and debris lie on its noon side.
import { H, solid, box2, at, polar, rad, rod, hoop, clock, gear, wheel, numeral } from './kit.js';
import { axes, course, both } from './east-frame.js';
import { pier } from './zenith-instruments.js';

export function fallen(k,c){
  // The blade profile starts at -9.57. Take that measurement from
  // the spindle so the point of the heel always sits at the pivot.
  const a=-Math.PI/2,p=at(c,a,9.57),f=axes(p,a);
  k.drum(c,1.27,.06,.22,H.bronze,24);
  k.drum(c,.96,.28,.23,H.brass,24);
  k.drum(c,.74,.51,.19,H.ink,24);
  solid(k,c,2.54,2.54,a);
  const cut=(profile,d,col)=>k.section(p,a,profile,d,col);

  // The stone shaft split along a seam. Its head has slipped back and
  // now rests on the two high points of the sloping break.
  const base=f(10.6),top=f(10.2);
  pier(k,base,a,5.38,4.58,3.32);
  course(k,base,a,3.23,5.64,4.79,.44);
  k.slab(box2(base,4.37,3.81,a),3.67,4.72,H.marble,box2(base,3.6,3.43,a));
  k.section(base,a,[[-1.8,8.39],[1.8,8.39],[1.69,9.76],[-1.79,11.69]],3.43,H.pale);
  k.section(base,a,[[-1.79,11.69],[1.69,9.76],[1.54,10.29],[-1.89,12.16]],3.19,H.dark);
  k.section(top,a,[[-1.49,12.16],[1.94,10.29],[1.58,14.35],[-1.59,14.35]],3.15,H.marble);
  k.slab(box2(top,3.17,3.15,a),14.35,6.12,H.marble,
    box2(at(top,a,-.34),2.31,2.36,a));
  k.record(base,3.74,3.5,3.67,7.64,a,H.pale,'broken shaft');
  k.record(top,3.1,3.12,11.24,9.23,a,H.marble,'cracked head');
  const peak=at(top,a,-.34);
  course(k,peak,a,20.47,2.54,2.51,.32);
  k.slab(box2(peak,2.31,2.36,a),20.79,3.17,H.brass,box2(peak,.038,.038,a));
  // The broken nose rests in a bronze cup sunk into the south face.
  // Keep its silhouette clear of the stone all the way up the spine.
  k.box(f(8.41),.52,1.62,15.32,1.07,H.bronze,a);
  k.box(f(8.17),.21,1.76,15.34,.29,H.brass,a);
  // Pack out the recessed plinth so the backs of both clock faces
  // are seated flush with the capitals above them.
  k.box(f(8.29),.72,2.26,.96,2.14,H.stone,a);
  k.box(f(10.6,1.99),2.26,.58,.96,2.14,H.stone,a);
  clock(k,f(7.89),2.04,1.08,0,false,330,120);
  clock(k,f(10.6,2.294),2.04,1.08,Math.PI/2,false,330,120);

  // This is one broken blade, pitched against the stone. Open daylight
  // through the eye and the missing foot to the right of its hub.
  for(const [x,w] of [[-5.32,8.28],[1.66,4.73]]){
    const q=f(x);
    k.box(q,w,3.21,0,.36,H.base,a);
    k.box(q,w-.18,2.97,.36,.23,H.brass,a);
    k.box(q,w-.47,2.64,.59,.29,H.stone,a);
    solid(k,q,w,3.21,a);
  }
  const eye=f(.89);
  hoop(k,eye,3.74,3.29,.87,1.49,H.ink,a);
  hoop(k,eye,3.74,2.75,.39,1.72,H.bronze,a);
  hoop(k,eye,3.74,2.46,.11,1.81,H.brass,a);
  cut([[-9.06,.78],[-2.97,.8],[-1.74,3.45],[-1.32,6.52]],1.44,H.dark);
  cut([[-1.35,6.56],[2.38,9.94],[1.91,6.77],[.21,6.5]],1.37,H.dark);
  cut([[2.11,6.63],[1.99,9.71],[4.77,11.54],[3.39,5.18]],1.39,H.ink);
  cut([[3.84,1.91],[5.99,.74],[4.83,.1],[2.97,1.68]],1.25,H.bronze);
  solid(k,f(4.58),3.2,1.29,a);
  const h=x=>.63+(x+9.57)*.856;
  const row=(x,w,t,y)=>[[-w,-t],[w,-t],[w,0],[-w,0]].map(([z,u])=>{
    const q=f(x,z);
    return [q[0],k.y+h(x)+y+u,q[1]];
  });
  for(const [w,t,shift,color] of [[.76,1.86,0,H.ink],[.88,.52,.19,H.brass],[.47,.18,.29,H.gold]]){
    const bar=(x,u)=>row(x,w*u,t*u,shift*u);
    k.shell(bar(-9.57,.07),bar(-6.61,1),color);
    k.shell(bar(-6.61,1),bar(5.54,1),color);
    k.shell(bar(5.54,1),bar(8.44,.029),color);
  }
  k.record(f(-.56),23.68,1.52,6.61,1.68,a,H.ink,'spine',Math.atan(.856));
  for(const x of [-5,-1.34,3.94])rod(k,f(x,-.91),f(x,.91),h(x),h(x),.22,H.bronze);
  rod(k,f(-6.47),f(5.59),h(-6.47)-1.63,h(5.59)-1.63,.22,H.brass,1.63);
  // The cracked train has stopped. One wheel lies on its face and
  // the other sits in the broken shoe beneath the gilt edge.
  const upright=f(-4.86,2.06);
  wheel(k,upright,1.84,1.79,a,18,H.bronze);
  rod(k,upright,f(-4.86),1.84,1.84,.59,H.brass);
  solid(k,upright,3.63,1.13,a);
  const flat=f(8.31,5.15);
  gear(k,flat,.255,2.21,22,H.bronze);
  solid(k,flat,4.52,4.51,a);
  for(const [u,v,w,d,h] of [[-1.26,2.62,2.42,.73,.67],[2.9,2.72,2,1.32,.83],
    [5.11,1.76,1.21,1.03,1.33],[7.51,-2.22,1.51,1.3,1.07],[4.09,-4.39,2.84,1.56,1.41]]){
    const q=f(u,v);
    k.slab(box2(q,w,d,a),0,h,H.pale,box2(at(q,a,.23*w),.68*w,.71*d,a));
    solid(k,q,w*1.16,d,a);
  }
}

function crack(k,p,t,r){
  const line=[[0,0],[.23,-.86],[.37,.15],[.51,-.33],[.78,.77],[.89,-.32],[1,.05]];
  const pt=([s,z],l)=>at(p,rad(t),z+l*(.52-.36*s),-s*r);
  for(let i=1;i<line.length;i++){
    const l=line[i-1],q=line[i];
    k.slab([pt(l,-1),pt(q,-1),pt(q,1),pt(l,1)],.064,.007,H.slate);
    if(i%2){
      const b=at(pt(q,1),rad(t),1.8,-2.2);
      k.slab([pt(l,1),pt(q,.42),b],.072,.005,H.slate);
    }
  }
}

export function socket(k,p){
  // Leave the noon sector open where the shoe ripped through the
  // gear train. Scribe the split under the displaced obelisk.
  k.ring(p,12.76,6.37,.013,.006,H.ink,0,360,96);
  for(let i=0;i<12;i++){
    const t=i*30;
    if(i){
      const q=polar(p,9.56,t);
      const u=rad(t);
      const r=2.32;
      k.ring(q,r,.39,.021,.007,H.brass,0,360,24);
      for(let j=0;j<4;j++)k.box(q,4.14,.23,.029,.006,H.bronze,u+j*Math.PI/4);
      for(let j=0;j<18;j++)
        k.box(polar(q,r,j*20),.36,.43,.028,.008,H.brass,rad(j*20));
      k.drum(q,.46,.033,.008,H.brass,12);
      k.drum(q,.23,.041,.006,H.ink,10);
      numeral(k,polar(p,14.38,t),i,1.97,u,.031);
    }
    k.bar(polar(p,16.41,t),polar(p,20.61,t),.19,.027,.006,H.bronze);
    for(let j=-2;j<=2;j++){
      const v=t+j*6;
      k.box(polar(p,15.96,v),j?.116:.262,j?.28:.57,.032,.006,H.brass,rad(v));
    }
  }
  for(const [r,w] of [[3.72,.37],[4.16,.17],[6.47,.36],[7.14,.32],[12.41,.4],
    [12.97,.22],[15.6,.16],[16.42,.16],[19.44,.15],[20.18,.39],[21.17,.15]])
    k.ring(p,r,w,.039,.008,H.bronze,8,352,96);
  // Large flags with alternating radial joints. Recesses interrupt
  // the line of the inner ring rather than extending into the yard.
  for(let i=0;i<24;i++){
    const a=i*15;
    k.ring(p,25.64,4.32,.01,.005,i%2?H.marble:0xd4cbbb,a+.1,a+14.9,3);
    k.bar(polar(p,21.32,a),polar(p,25.82,a),i%3?.102:.26,.018,.004,H.bronze);
    if(i%3===1){
      const q=polar(p,23.52,a+7.5);
      k.ring(q,1.71,.17,.017,.006,H.brass,0,360,24);
      for(const s of both)k.box(q,2.89,.21,.024,.005,H.bronze,rad(a+7.5+s*45));
    }
  }
  k.ring(p,25.81,.19,.018,.006,H.bronze,0,360,96);
  k.drum(p,3.52,.011,.01,H.base,40);
  k.ring(p,3.36,.41,.022,.007,H.brass,0,360,40);
  k.drum(p,1.39,.032,.018,H.ink,16);
  k.drum(p,.83,.05,.01,H.bronze,16);
  for(let i=0;i<8;i++)k.drum(polar(p,2.71,45*i),.146,.027,.016,H.gold,8);
  for(const s of both)k.bar(polar(p,3.34,90*s),polar(p,36.31,90*s),.294,.049,.006,H.brass);
  crack(k,polar(p,6.32,0),-28,17.45);
  crack(k,polar(p,10.23,0),39,15.02);
  crack(k,polar(p,14.63,0),98,6.74);
}
