// The long way in and out. Raised brackets carry the outer arcades so
// that the whole width of the bridge remains usable beneath them.
import { made } from './made/made.js';
import { C,at,angle,box2,len,lerp,pi,signs,line,curve,roadFrame,base,post,lancet,spike,
  arcade,archway,brazier,banner,carpetBridge,gate,runner,grate } from './stone.js';
import { canopy,throne,guard,rank,greatDoor } from './regalia.js';

export function viaduct(k,b,{red=true,flags=true,guards=false,spring=11,rise=10,n=2,setback=4}={}) {
  const {a,pt,L,y}=roadFrame(b);
  if(red)carpetBridge(k,b);
  const half=b.w+(guards?3.38:2.31),bearing=a+pi/2;
  const start=setback,end=L-setback;
  for(let j=0;j<=n;j++){
    const u=start+(end-start)*j/n;
    const l=pt(u,-half),r=pt(u,half);
    k.box(pt(u),4.01,2*half+3.76,y-2.51,2.51,C.stone,a);
    k.slab(box2(pt(u),2.31,2*b.w,a),y-7.71,5.22,C.grey,box2(pt(u),3.46,2*half+3.14,a));
    archway(k,b.id+' '+j,l,r,b.A,b.C,{y,w:3.1,rise,spring,flags:flags?-1:false});
    if(!j)continue;
    for(const s of signs){
      const q=pt(u,s*half),v=pt(u-(end-start)/n,s*half);
      lancet(k,q,v,y+spring,rise,.99,1.91);
      if(guards) {
        const t=angle(v,q),m=lerp(v,q,.5),d=len(v,q)-2.58;
        k.box(m,d,5.4,y-1.71,1.72,C.stone,t);
        k.slab(box2(pt(u-len(v,q)/2,s*(b.w-.35)),d,2.7,t),y-4,2.31,C.grey,box2(m,d,5,t));
        const count=Math.floor(d/3.81);
        base(k,m,t,d,4.93,.72,y,C.slate,false);
        for(let i=0;i<count;i++)guard(k,lerp(v,q,(i+1)/(count+1)),bearing+pi,y+.72,.83);
      }
    }
  }
}

export const niche=made('niche',function niche(k,p,a=0,{r=10.9,height=9,trophy}={}) {
  // A shallow apse, with each end of the cap borne by a shaft.
  const row=curve(p,r,a*180/pi-68,a*180/pi+68,4);
  arcade(k,row,{w:1.93,spring:height-4,rise:4});
  for(let i=1;i<row.length;i++){
    const q=row[i],l=row[i-1],m=lerp(l,q,.5),face=angle(l,q);
    k.bar(l,q,1.28,0,height-4,C.grey);
    k.stop(box2(m,len(l,q),1.28,face));
    const v=at(m,face,0,1.21);
    if(trophy)trophy(k,v,face,i);else if(i===1||i===4)brazier(k,v,.91,face);
    else {
      base(k,v,face,4.4,3.45,1.06);
      guard(k,v,face,1.06,.78,i===2);
    }
  }
});

function doors(k) {
  const p=[0,211.6];
  greatDoor(k,p,0,false,{a:[0,216],b:[0,180]});
  runner(k,p,[0,180]);
  for(const s of signs){
    rank(k,[s*11.2,199],0,3,{nick:s<0?1:-1});
    grate(k,[s*7.62,188],0,4.72,4.27);
    brazier(k,[s*18.8,199],1.26);
  }
  gate(k,'p-door-nave',false,5,{spring:12.4,rise:10,span:32,w:3.7,flags:1});
}

function nave(k) {
  runner(k,[0,136],[0,92]);
  for(const s of signs) {
    const x=s*28.86;
    arcade(k,line([x,132],[x,104],2),{spring:15,rise:11,lights:true,flags:-s,fret:true});
    for(const z of [106,115,124])rank(k,[s*20.15,z],0,2,{rows:2,nick:z===124?0:-1});
    brazier(k,[s*15.28,131],1.34);
    grate(k,[s*7.91,99],0);
  }
}

// These two cloisters are opposite arms of the same cross-aisle.
function cloister(k) {
  const {x,z}=k.part,s=Math.sign(x);
  const row=line([x+19*s,9],[x+19*s,39],2);
  if(s<0){
    // In the west a single empty step marks the concealed doorway.
    const approach=k.c.lay.road('p-west-niche');
    archway(k,'Empty step',row[0],row[2],[x,z],approach.C,{spring:11,rise:15,flags:1});
    for(const v of [-1,1])rank(k,[x-19,24+v*9],pi/2,2,{empty:v===1?0:-1});
  } else arcade(k,row,{spring:11,rise:13,lights:true,flags:1,balcony:true});
  const end=[x-21*s,24];
  arcade(k,line([x-21*s,14],[x-21*s,34],2),{spring:8,rise:7,fret:true});
  for(const v of signs){
    const q=[x+s*5,24+v*16.2];
    rank(k,q,0,4);
    grate(k,[x-9*s,24+v*12.2],0);
  }
  if(s<0)runner(k,[x-27,z],[x-12,z],4);
  else for(const v of signs)brazier(k,[x+14*s,24+v*9],1.18);
  brazier(k,[end[0]+4*s,end[1]],1.36);
}

function carpetSpan(k) {
  runner(k,[0,37],[0,-1]);
  for(const s of signs){
    const x=19*s;
    arcade(k,[[x,26],[x,10]],{spring:14,rise:12,lights:true,flags:-s});
    grate(k,[s*11.32,18],0,4.73,5.21);
    brazier(k,[s*9.2,4],1.26);
  }
}

// Keep the six steps and the empty seat at the end of the carpet. The
// narrower way back runs between its east arm and the east canopy pier.
function dais(k) {
  runner(k,[0,-72],[0,-124.89]);
  // The dark reveal isolates every ivory point. Both flanks are open.
  base(k,[0,-132.92],0,10.84,3.17,11.72,0,C.depth);
  k.section([0,-132.92],0,[[-5.4,11.68],[-4.16,14.11],[0,18],[4.16,14.11],[5.4,11.68]],3.17,C.depth);
  for(const s of signs)post(k,[s*4.92,-132.66],0,12.1,1.1);
  lancet(k,[-4.92,-132.66],[4.92,-132.66],12.1,5.7,.88,3.64);
  throne(k,[0,-128.1]);
  canopy(k,[0,-132],0,26.8,{w:3.45,rise:10.38,spring:9.77,back:false});
  for(const s of signs){
    const x=13.4*s;
    post(k,[x,-126.43],0,9.77,3.45);
    lancet(k,[x,-126.43],[x,-132],9.77,8.18,1.39,2.68);
    brazier(k,[s*10.3,-122.91],1.32);
    const z=[-114,-104,-94];
    for(const u of [-110,-100,-90])rank(k,[s*24.13,u],0,2,{rows:2});
    arcade(k,z.map(u=>[s*30.92,u]),{spring:13,rise:8.8,lights:true,flags:s,peaks:true});
  }
  const entry=k.c.lay.road('p-dais-turn'),{pt}=roadFrame(entry);
  for(const s of signs)k.bar(pt(-10,s*2.41),pt(0,s*2.41),.137,.026,.009,C.gold);
}

function overlook(k) {
  const exit=k.c.lay.road('p-dais-turn'),{pt,L}=roadFrame(exit);
  gate(k,exit.id,true,5.27,{span:16.27,spring:10,rise:9,flags:-1});
  runner(k,pt(L),pt(L+15),4.21);
  for(const s of signs) {
    const q=[s*17.58,-208.41];
    post(k,q,0,9.38,2.72);
    spike(k,q,9.38,7.78,2.34);
    banner(k,[q[0],q[1]+1.24],0,8.72,7.72,2.45);
    rank(k,[s*9.82,-208.41],0,2);
    brazier(k,[s*13.66,-199.47],1.13);
  }
  grate(k,[-7,-188],0,6.4,4.66);
}

export const rooms={
  'bronze-door-entry':doors,'outer-nave':nave,'west-cloister':cloister,'east-cloister':cloister,
  'nicked-shield-niche':k=>niche(k,[-168,24],-pi/2),'carpet-span':carpetSpan,
  'vacant-dais':dais,'turn-gallery':overlook,
};

export const roads={
  'p-door-nave':(k,b)=>viaduct(k,b),
  'p-nave-span':(k,b)=>viaduct(k,b,{guards:true,flags:false}),
  'p-span-dais':carpetBridge,
};

export const edits={
  // Aim both transverse bridges at the centre of the landing. The
  // sketch pins sat outside the octagon, in line with the end ranks.
  'p-west-dais':{b:{room:'vacant-dais',x:0,y:0}},
  'p-east-dais':{b:{room:'vacant-dais',x:0,y:0}},
  'p-dais-turn':{a:{room:'vacant-dais',x:8.55/68,y:-.44},b:{room:'turn-gallery',x:8.55/46,y:.4},width:6},
  'z-canopy-w':{x:-13.4,w:3.45,y:-129.215,h:9.02},
  'z-canopy-e':{x:13.4,w:3.45,y:-129.215,h:9.02},
};
export const views={
  'bronze-door-entry':[[0,6,0,7,8],[178,9,[0,11.9,207],35,54]],
  'outer-nave':[[0,9,0,9,10],[-1,13,[0,4.1,108],34,59]],
  'west-cloister':[[7,0,82,9,9],[61,13,[-106,8.1,24],36,55]],
  'east-cloister':[[-7,0,-88,9,9],[-93,15,[107,10,24],40,56]],
  'nicked-shield-niche':[[6,0,90,9,6],[74,13,[-169,6.98,24],17,54]],
  'carpet-span':[[0,8,0,9,10],[-8,17,[0,5.2,18],34,56]],
  'vacant-dais':[[0,13,0,7,12],[-21,19,[0,9.8,-106],57,47]],
  'turn-gallery':[[8.55,10,27,11,7],[-158,20,[0,7.3,-197],39,54]],
};
