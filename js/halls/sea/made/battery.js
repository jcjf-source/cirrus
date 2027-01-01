// Six weather ports on Vesper's quarterdeck. The gun positions belong
// to the plan. Locate the cheeks, scallops and breech ropes from them.
import { F, B, W, ROPE, curve, rivet, shade } from './parts.js';
import { WORKS } from './made.js';
import { add, mix3, sub, unit } from './bench.js';
import { bent } from './timber.js';

const { min, max, abs } = Math;

function breeching(k,x,z,s,scale) {
  const P=(u,y,v)=>[x+s*u*scale,k.y+y*scale,z+v*scale], out=[s,0,0];
  // The rope bears on the cascabel and passes outside both wheel sets.
  const guide = [[2.03,.94,1.54],[.75,.56,1.58],[-.84,.65,1.54],[-1.65,1.22,.78],[-1.67,1.42,.32]];
  const bends=guide.map(([u,y,v])=>P(u,y,-v));
  for (const [u,y,v] of [...guide].reverse()) bends.push(P(u,y,v));
  k.tube(curve(bends,5),.083*scale,ROPE,{n:8});
  k.spindle(P(-1.84,1.51,0),P(-1.29,1.56,0),[[0,0],[.23,.16],[.26,.32],[.12,.5],[.15,.86],[.32,1]],B('aged'),{n:14});
  for (const e of [-1,1]) {
    const o=[x+2.28*s*scale,z+e*1.54*scale];
    k.box(o,.34,.36,0,1.17*scale,W('tar'));
    k.box(o,.4,.42,.73*scale,.38*scale,F('iron'));
    k.link(P(2.03,.95,e*1.54),out,[0,1,0],.27,.19,.056,F('rust'));
    rivet(k,P(2.46,.96,e*1.54),out,.082,B());
    for (const u of [-.99,.99]) {
      k.spindle(P(u,.543,1.24*e),P(u,.543,1.43*e),[[.21,0],[.22,.3],[.16,.75],[0,1]],F('iron'),{n:10});
      rivet(k,P(u,.543,1.4*e),[0,0,e],.084,B('aged'));
    }
  }
}

// Iron straps tie the inner ends of the gun beds and the gallery
// sleepers into the beams below. The heads are flush to the boots.
WORKS.bedStraps=(k,x,zs,width)=>{
  const bolt=B('aged'), up=[0,1,0];
  for(const z of zs) {
    k.box([x,z],width,.39,-.047,.076,shade(F('iron'),1.24));
    for(const e of [-1,1]) {
      const u=x+e*(width*.5-.27);
      k.box([u,z],.58,.53,.016,.026,F('rust'));
      for(const t of [-1,1])rivet(k,[u+t*.162,k.y+.041,z],up,.066,bolt);
    }
  }
};

// The unbroken edge between the gangways may end part-way through a
// port. Cut the rail there, leaving the flared end of the gangway free.
function battery(k,s,x,zs,scale) {
  const room=k.part, edge=k.c.lay.edges.find(e=>e.source.item?.id===room.id && e.n.x*s<-.999);
  if(!edge) return;
  const X=edge.a.x-.37*s, start=min(edge.a.y,edge.b.y)+.27, end=max(edge.a.y,edge.b.y)-.27;
  const point=(z,h,off=0)=>[X+s*off,k.y+h,z];
  const top=z=>{
    const d=min(...zs.map(c=>abs(c-z))), f=max(0,min(1,(d-1.2)/1.3));
    return .55+1.47*f*f*(3-2*f);
  };
  const close=(z,d)=>[z-d,z+d];
  for (const z of zs) {
    breeching(k,x,z,s,scale);
    k.heavy.push([x+s*2.6,z,3.45]);
  }
  WORKS.bedStraps(k,x-9.37*s,zs,2.66);
  const cuts=[start,...zs.flatMap(z=>close(z,2.5)).filter(z=>z>start&&z<end).sort((a,b)=>a-b),end];
  for(let i=1;i<cuts.length;i++) {
    const a=cuts[i-1], b=cuts[i], n=max(2,Math.ceil((b-a)*3));
    const path=Array.from({length:n+1},(_,j)=>a+(b-a)*j/n);
    const timber=shade(W(i%2?'oak':'timber'),.8);
    // Close planks and the inner lining follow one cut profile.
    for (const e of [-1,1]) {
      for(let row=0;row<6;row++){
        const level=(z,t)=>.03+(top(z)-.03)*t/6;
        k.sheet(path.map(z=>[point(z,level(z,row),.19*e),point(z,level(z,row+.956),.19*e)]),
          shade(timber,1-.057*row),{both:true,along:true});
      }
    }
    k.beam(path.map(z=>point(z,top(z))),.14,.47,W('tar'),{up:[1,0,0]});
    k.tube(path.map(z=>point(z,top(z)-.12,-.217)),.048,B('aged'),{n:6});
    for (const z of [a,...(b-a>2.5?[(a+b)/2]:[]),...(i===cuts.length-1?[b]:[])]) {
      const h=top(z);
      k.box([X,z],.53,.43,-.05,h+.17,W('tar'));
      k.box([X,z],.58,.47,h-.04,.12,F('iron'));
      rivet(k,point(z,h-.15,-.27),[-s,0,0],.072,B());
      k.heavy.push([X,z,1.5]);
    }
  }
  // This deck already has an authored low south rail and stern gallery.
  // Ordinary storm boards remain on the exposed diagonal quarters.
  k.railBuilt=e=>abs(e.n.x)>.999||abs(e.n.y)>.999;
}
WORKS.battery=battery;

// The taffrail and rigging grow out of the same frame as the gallery.
// P measures from the foot of the helm, well aft of the fight. The
// two halves never close across the last spar in the painting.
export function vesperCrown(k, P, aft, flag) {
  const tar = shade(W('tar'), 1.55), gold = B('aged'), bronze = B(), line = shade(ROPE, .55);
  const rail = unit(sub(P(1,0), P(0,0)));
  const along = (A, Z, t) => mix3(A, Z, t);
  const pole = (A,Z,r,R,ink) => k.spindle(A, Z, [[0,0],[r,0],[R,1],[0,1]], ink, {n: 16});
  const tie = (A,Z,sag,r) => {
    const b = along(A,Z,.5);
    b[1] -= sag;
    k.tube(curve([A,b,Z],7),r,line,{n:6});
  };
  const post = h => P(0,h,-3.6);
  // A bipod mast supports the surviving top and leaves clear sky
  // through the spokes of the wheel. Both heels land on the cabin
  // roof, between the light brackets and the carved central crest.
  for(const s of [-1,1]) {
    const foot=P(4.18*s,8.14,-3.6), head=P(.32*s,20.98,-3.6);
    const leg=t=>along(foot,head,t);
    pole(foot,head,.56,.34,shade(W('oak'),.76));
    pole(P(4.18*s,8.18,-3.6),P(4.18*s,8.5,-3.6),.86,.82,tar);
    for (const t of [.034,.072,.53,.91]) {
      const r=.63-.2*t;
      pole(leg(t),leg(t+.017),r,r,F('iron'));
    }
  }
  k.beam([P(-1.28,20.66,-3.6),P(1.28,20.66,-3.6)],1.06,.56,tar);
  pole(post(20.39),post(21.3),.55,.49,shade(W('oak'),.78));
  pole(post(21),post(27.7),.44,.26,tar);
  for (const [h,r] of [[20.9,.78],[21.32,.57],[25.3,.44],[27.46,.36]]) {
    pole(post(h),post(h+.27),r,r*.94,h>19?bronze:F('iron'));
  }
  // A snapped top and the lower part of the crow's nest.
  pole(post(21.35),post(22.43),.63,1.9,W('oak'));
  for (const [y,r,h,ink] of [[22.38,2.08,.33,tar],[22.69,2.11,.13,gold],[22.8,1.98,.19,W('oak')]])
    pole(post(y),post(y+h),r,r,ink);
  const rim = (i,y,r=1.81) => P(r*Math.cos(i*Math.PI/6),y,-3.6+r*Math.sin(i*Math.PI/6));
  for(let i=0;i<12;i++){
    pole(rim(i,22.91),rim(i,i===4 ? 23.46 : 23.98),.088,.075,tar);
    if(i!==3 && i!==4) k.tube([rim(i,23.9),rim(i+1,23.9)],.08,gold,{n:6});
  }
  for (const s of [-1,1]) {
    // Each bend occupies its own notch in the cap, between the lamps.
    const ribs = [
      [[13.48,6.24,-3.42],[14.71,10.43,-3.18],[14.26,15.52,-3.13],[11.58,20.65,-3.43],[6.64,24.12,-3.9]],
      [[10.69,6.36,-4.02],[11.34,10.12,-4.31],[10.86,14.37,-4.59],[8.42,18.88,-4.66],[4.72,21.56,-4.19]],
      [[6.97,7.91,-3.96],[7.32,10.48,-4.51],[7.11,13.82,-4.71],[5.62,16.7,-4.68],[3.18,18.44,-4.12]],
      [[14.42,3.6,-.66],[15.17,7.44,-.24],[15.08,11.12,.47],[14.02,14.62,.94],[11.87,16.98,1.64]],
      [[14.68,.53,4.38],[15.14,3.73,4.25],[15.27,6.4,4.04],[15,9.62,3.91],[14.11,11.71,3.77]],
    ].map((stations,i)=>{
      const path=curve(stations.map(([x,h,z],j)=>P(s*x,h+(s<0 && j===4 ? [1.16,-1.34,-.47,.9,-.6][i] : 0),z)),6);
      const beam=t=>[1.18-.63*t,.94-.38*t];
      bent(k,path,beam,i===0?tar:shade(W('timber'),.91),aft,{seed:i+10*s,split:i===0?1.39:.84});
      // A bronze fillet lies on the face, riveted at each iron fishplate.
      bent(k,path.slice(1,-2).map((v,j)=>add(v,aft,.47-.19*(j+1)/24)),()=>[.215,.065],gold,aft);
      for(const j of [4,11,18]){
        const [w,h]=beam(j/24);
        bent(k,[path[j],along(path[j],path[j+1],.65)],()=>[w+.095,h+.097],F('iron'),aft);
        rivet(k,add(along(path[j],path[j+1],.32),aft,h/2+.04),aft,.135,bronze);
      }
      return path;
    });
    for(const [i,j] of [[0,1],[1,2],[0,3],[3,4]]) {
      for(const n of [6,12]){
        const from=ribs[i][i>=3||j<3?n:n-3];
        const to=ribs[j][j<3?n+1:n+5];
        k.beam([from,to],.29,.36,tar,{up:[0,1,0]});
      }
    }
    tie(ribs[0][21],post(25.56),.82,.077);
    tie(ribs[3][22],ribs[0][16],.39,.09);
    const shrouds=[];
    for(let j=0;j<4;j++){
      const x=s*(8.32+j*1.16);
      const b=P(x,7,-2.51),a=post(21.14);
      shrouds.push(b);
      pole(P(x,6.54,-2.51),b,.135,.19,F('black'));
      k.tube([b,a],.058,line,{n:6});
    }
    for(let j=1;j<=16;j++){
      const t=j/22;
      k.tube(shrouds.map(q=>along(q,post(21.14),t)),.033,line,{n:5});
    }
    const a=ribs[3][17],z=add(a,rail,s*2.47);
    pole(a,z,.097,.085,gold);
    flag(k,along(a,z,.53),2.24,s<0?5.18:4.16,rail,[.24,.085,.148],s+3);
  }
}
