// The King's Measure. The marks in the black marble are permanent but
// faint. The cross-line and the lance thrust belong to the encounter.
import { made } from './made/made.js';
import { C,at,loc,lerp,pi,polar,rad,signs,base,brazier,arcade,line,gate,roadFrame,runner,
  carpetBridge,grate,rod } from './stone.js';
import { rank } from './regalia.js';
import { niche,viaduct } from './avenue.js';
import { scales,gauge } from './tilt.js';
import { curb } from './standards.js';

function porch(k) {
  const {pt}=roadFrame(k.c.lay.road('p-mp-ng'));
  gate(k,'p-mp-ng',false,7.88,{span:21.47,spring:12,rise:9,lights:true,flags:1});
  runner(k,pt(-30),pt(),4.84);
  for(const s of signs) {
    const q=[176,-134+s*15.21];
    gauge(k,q,s<0?0:pi,29.32);
    for(let i=-12;i<=12;i++)k.box(at(q,0,i,-s*2),.136,i%4?.74:1.57,.025,.006,C.bronze);
  }
}

const plummets=made('plummets',function plummets(k,l,r,n=3) {
  const pts=line(l,r,n);
  arcade(k,pts,{spring:9,rise:6.44,w:2.71});
  for(let j=0;j<n;j++){
    const q=lerp(pts[j],pts[j+1],.5),low=2.62+.91*j;
    rod(k,q,q,low,15.75,.163,C.bronze);
    for(let u=0;u<9;u++)k.drum(q,.197,low+1.32+u*.87,.138,C.gold,8);
    k.drum(q,.25,low-.81,.92,C.brass,8,.98);
    k.drum(q,.98,low+.11,1.02,C.iron,8,.27);
  }
});

function notches(k) {
  plummets(k,[24,-145],[43,-145],2);
  plummets(k,[61,-145],[80,-145],2);
  gate(k,'p-ng-crypt',false,5,{span:11,spring:9,rise:7,w:2.18});
  gauge(k,[36,-110.2],pi,19);
  rank(k,[75,-113],pi,3);
  runner(k,[22,-127],[80,-127]);
}

function crypt(k) {
  niche(k,[52,-194],0,{r:11.52,trophy:(k,p,a)=>gauge(k,p,a,5.76,2.12)});
  for(const s of signs){
    const q=[52+s*6.44,-193];
    base(k,q,0,2.34,2.34,.92);
    k.box(q,.61,.59,.9,6.74,C.gold);
    for(let j=0;j<18;j++)k.box(at(q,0,.088,.31),j%3?.27:.48,.08,1.42+j*.32,.088,C.iron);
  }
}

function cloister(k) {
  plummets(k,[-109,-90],[-109,-58],3);
  rank(k,[-84,-90.22],0,5);
  for(const x of [-100,-79])grate(k,[x,-74],0);
  gate(k,'p-bal-court',false,5.73,{span:16.36,spring:10,rise:9,flags:1});
}

function east(k) {
  scales(k,[103,8],pi/2,.81,false);
  gauge(k,[80,22.26],pi,12.01);
  rank(k,[65,2],-pi/2,3);
  for(const s of signs)grate(k,[84+5.87*s,4],pi/2);
}

// A 32 m square leaves generous room for both tells, with a faint
// two-metre rule in the stone instead of bright lines underfoot.
const field=made('field',function field(k,p) {
  const size=32,r=size/2,pt=loc(p,0);
  k.box(p,size+1.77,size+1.77,.023,.008,C.slate);
  k.box(p,size+.77,size+.77,.031,.004,C.bronze);
  k.box(p,size,size,.035,.005,C.depth);
  for(let i=-7;i<=7;i++){
    k.box(pt(2*i),.049,size,.04,.003,0x6d625c);
    k.box(pt(0,2*i),size,.046,.043,.003,0x6d625c);
  }
  for(let i=0;i<4;i++){
    const a=i*pi/2;
    k.bar(at(p,a,-r,0),at(p,a,0,r),.128,.046,.002,0x8b785e);
    if(i<2)k.bar(at(p,a,-r,-r),at(p,a,r,r),.082,.046,.002,0x8b785e);
  }
  for(const r of [4,8])k.ring(p,r,.091,.048,.003,0x827062,0,360,48);
});

function court(k) {
  const p=[-16,86];
  for(const id of ['p-bal-court','p-erule-court','p-court-exit']){
    const b=k.c.lay.road(id),{pt,L}=roadFrame(b),end=pt(k.c.lay.P[b.a]===k.part?0:L);
    const m=Math.max(Math.abs(end[0]-p[0]),Math.abs(end[1]-p[1]));
    runner(k,end,lerp(p,end,15.3/m));
  }
  field(k,p);
  scales(k,[-16,56.4],0);
  for(const [d,n] of [[-90,5],[-58,2],[31,2],[90,4],[135,4],[180,4]]){
    rank(k,polar(p,28.76,d),rad(d),n,{s:.93});
  }
  curb(k,[-16,118],0,24);
  for(const d of [-111,110,155])brazier(k,polar(p,26.73,d),1.13,rad(d));
}

function verdict(k) {
  const b=roadFrame(k.c.lay.road('p-court-exit'));
  runner(k,b.pt(b.L),[-142,156]);
  gate(k,'p-court-exit',true,11.37,{span:17.6,spring:11,rise:9,lights:true,flags:1});
  gauge(k,[-139,165],pi,19.37);
  rank(k,[-151.41,147],-pi/2,4);
}

export const rooms={
  'measure-porch':porch,'notch-gallery':notches,'assay-crypt':crypt,
  'counterweight-cloister':cloister,'east-rule-walk':east,'measure-court':court,
  'verdict-arch-exit':verdict,
};
export const roads={
  'p-mp-ng':carpetBridge,'p-ng-bal':(k,b)=>viaduct(k,b,{flags:false,red:false,n:3,setback:10}),
  'p-ng-erule':(k,b)=>viaduct(k,b,{flags:false,n:3}),'p-bal-court':carpetBridge,
  'p-erule-court':carpetBridge,'p-court-exit':carpetBridge,
};
export const edits={
  // Keep the outer flight clear of the east arch's springing.
  'p-bal-exit':{b:{room:'verdict-arch-exit',x:-.12,y:-.41}},
  'p-court-exit':{a:{room:'measure-court',x:0,y:0},b:{room:'verdict-arch-exit',x:-8/46,y:4/36}},
};
export const views={
  'measure-porch':[[8,-4,94,10,9],[77,16,[174,5,-134],35,52]],
  'notch-gallery':[[11,0,74,9,10],[7,15,[50,9,-130],43,53]],
  'assay-crypt':[[0,6,0,8,6],[18,14,[52,7,-195],18,56]],
  'counterweight-cloister':[[9,1,105,9,11],[77,18,[-84,8,-74],46,54]],
  'east-rule-walk':[[-7,3,-86,9,10],[-105,17,[88,8,8],38,53]],
  'measure-court':[[10,12,12,9,12],[31,24,[-16,11,83],61,48]],
  'verdict-arch-exit':[[7,-3,115,9,9],[33,19,[-134,12,151],36,51]],
};
