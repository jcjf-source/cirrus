// Only the upper storey of each next landmark is visible across the
// water. A continuous sill and outfall give the far bank no landing.
import { at, hoop, len, rad } from '../../hours/kit.js';
import { gap } from '../../realms/siting.js';
import { C, S, layer, root, sprays } from '../flora.js';
import { roof } from './ironhouse.js';
import { path, upright, finial } from './metalwork.js';
import { fanHub, prism, stem, sunFlower } from './phototropes.js';
import { sight } from './observatory.js';

const { abs, cos, sin, PI, hypot } = Math;

function bank(k,q,a,w,d,y) {
  const P=(x,z)=>at(q,a,x,z),U=upright(k,q,a);
  const low=y-k.y-.54;
  k.box(q,w-1,d-1,low,-low-.94,C.slate,a);
  k.box(q,w,d,-1.13,.86,C.stone,a);
  k.box(q,w+.31,d+.19,-.27,.27,C.lime,a);
  const bays=w>30?5:3,r=(w-3)/(2*bays),spring=-r-1.16;
  for(let j=0;j<=bays;j++){
    const x=(2*j-bays)*r,b=P(x,d*.5);
    k.box(b,.99,1.61,low,spring-low,C.stone,a);
    k.box(b,1.36,1.73,spring-.38,.42,C.lime,a);
    if(j===bays)continue;
    const centre=P(x+r,d*.5);
    hoop(k,centre,spring,r+.27,.61,1.32,C.stone,a,-90,90,16);
    hoop(k,centre,spring,r+.19,.111,1.44,C.brass,a,-90,90,16);
  }
  for(const s of S){
    const side=P(s*(w/2-1.47),d*.5-.33);
    k.box(side,2.36,2.14,low,-low+.81,C.base,a);
    k.box(side,2.71,2.53,.81,.31,C.chalk,a);
    const u=s*(bays-1)*r;
    k.box(P(u,d/2-.57),3.11,2.12,-.44,.47,C.copper,a);
    k.sheet(path(10,t=>path(5,v=>U(u+(v-.5)*(2.39+.59*t),.04+low*t*t,
      d*.5+.52+2.93*t+.12*sin(9*t+7*v)))),k.paint('fall',C.glass),{both:true});
  }
  k.box(P(0,d/2-.61),w-4.31,.94,0,.78,C.base,a);
  k.box(P(0,d/2-.61),w-3.96,1.06,.78,.21,C.chalk,a);
}

function receiver(k,p,a) {
  const P=(x,z)=>at(p,a,x,z),front=P(0,3.91),rear=P(0,-4.67);
  const r=7.82,h=10.34;
  roof(k,rear,front,a,r,h,1.61,C.honey,0);
  for(const q of [rear,front]){
    hoop(k,q,h,r+.29,.61,1.04,C.iron,a,-90,90,28);
    hoop(k,q,h,r+.36,.147,1.16,C.brass,a,-90,90,28);
    for(const s of S){
      const pier=at(q,a,s*r);
      k.box(pier,1.21,1.37,0,h,C.lime,a);
      for(const y of [.91,h-.47])k.box(pier,1.69,1.78,y,.37,C.bronze,a);
    }
  }
  const U=upright(k,rear,a);
  k.sheet(path(16,t=>{
    const x=r*cos(t*PI);
    return [U(x,0),U(x,h+r*sin(t*PI))];
  }),k.paint('glazing',C.glass));
  for(const s of S){
    k.bar(P(s*r,-4.67),P(s*r,3.91),1.09,h-.24,.46,C.stone);
    root(k,front,a,[[s*9.39,.38,1.22,.26],[s*7.73,2.36,.58,.68],[s*7.12,5.31,.43,.83],
      [s*7.91,8.76,1,.57],[s*7.14,11.73,.84,.53],[s*6.23,14.37,.42,.36],
      [s*3.96,16.81,.52,.18],[s*3.31,17.41,.26,.049]],C.white);
    sprays(k,at(front,a,s*6.23,.51),14.37,4.69,a,C.cream);
  }
  k.box(p,13.42,8.34,0,1.56,C.stone,a);
  k.box(p,13.72,8.62,1.56,.24,C.chalk,a);
  stem(k,p,a);
  sunFlower(k,p,10.97,a,5.17,C.gold,12,true);
}

function crowns(k,p,a) {
  for(const s of S){
    const angle=a-s*.138,q=at(p,a,s*2.66);
    const c=s<0?C.amber:C.lilac;
    k.box(at(q,angle,s*1.94),7.81,5.41,0,1.34,C.lime,angle);
    k.box(at(q,angle,s*1.94),7.62,5.22,1.34,.31,C.copper,angle);
    for(let j=0;j<7;j++)prism(k,q,angle,1.71,16.32-.29*j,s*rad(8.47+11.67*j),
      3.26,c,s>0&&j===3,true);
    fanHub(k,q,angle,s);
  }
}

function pointer(k,p,a) {
  const rear=at(p,a,0,-3.64);
  k.drum(p,10.14,0,1.49,C.lime,28,9.47);
  k.drum(p,9.63,1.49,.38,C.copper,28);
  k.drum(p,9.23,1.87,.53,C.chalk,28);
  sight(k,p,a,36.1);
  // The graduated arc behind the needle is a glimpse of the dial face.
  for(const [r,w,d,c] of [[13.16,.94,.43,C.iron],[13.27,.21,.69,C.brass],[12.31,.24,.61,C.bronze]])
    hoop(k,rear,2.31,r,w,d,c,a,-90,90,40);
  const U=upright(k,rear,a,2.31);
  for(let i=-12;i<=12;i++){
    const t=i*PI/24,mark=r=>U(r*sin(t),r*cos(t),.256);
    k.tube([mark(13.12),mark(i%3?12.38:11.41)],i%3?.072:.121,k.coat(C.brass),{n:5});
  }
  for(const s of S){
    const base=at(rear,a,12.73*s);
    k.box(base,2.47,2.51,0,2.51,C.stone,a);
    k.box(base,2.82,2.74,2.51,.36,C.chalk,a);
    finial(k,base,2.83,3.67);
  }
}

const previews={
  'the-hothouse':['sun-collect-exit',21.06,12.84,12.69,4.13,36.64,receiver],
  'keep-it-dark':['suntrap-exit-n',37.83,13.61,12.67,3.72,54,crowns],
  'the-sun-trap':['sundial-west-exit',32.28,21.75,11.93,-1.33,68,pointer],
};

export function destinations(k,y,sites) {
  const entry=previews[k.folder];
  if(!entry)return;
  const [id,w,d,height,side,depth,draw]=entry;
  const {lay}=k.c,room=lay.at(id),a=-room.focus.yaw;
  const {p,half,deep,beside,taken}=sites;
  const q=at([room.x,room.z],a,side,-depth);
  const radius=hypot(w,d)*.5+1;
  if(gap(lay,q)<radius+4||taken.some(b=>len(b,q)<radius+26)||
    beside.some(b=>len(b,q)<radius+19))return;
  // The Palm House is over two hundred metres wide but its terrace is
  // narrow. Project the outfall and both end piers onto its short axis.
  const [x,z]=at([0,0],-sites.a,q[0]-p[0],q[1]-p[1]);
  const t=a-sites.a,c=abs(cos(t)),s=abs(sin(t));
  if(abs(x)<half+.5*(w*c+d*s)+1&&abs(z)<deep+.5*(d*c+w*s)+1)return;
  taken.push(q);
  sites.outlook=room;
  const previous=k.y;
  k.y=height;
  try {
    layer(k,'surrounds',()=>{
      bank(k,q,a,w,d,y);
      draw(k,q,a);
    });
  } finally { k.y=previous; }
}
