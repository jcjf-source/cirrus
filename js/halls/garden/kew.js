// The great houses of Kew, and what grows in them. Each one is drawn at its
// real proportions and scaled by its height, so the skyline of a level says at
// once which building it is.
import { at,box2,rod,hoop,len,lerp } from '../hours/kit.js';
import { C,S,layer,root,sheet,vec,plinth,glow,lily,leaf,tree } from './flora.js';
import { border } from '../realms/siting.js';
import * as nursery from './made/plants.js';
import { pad } from './made/blooms.js';
import { displayRow } from './made/specimens.js';

const W={frame:0xfff8ea,pane:0xb9d3d6,shade:0xa6c6cb,warm:0xd3d9c4,brick:0xa85f42,course:0xdcc39a,
  slateRoof:0x3f6a63,red:0xa83e33,rust:0x8d4f2e,frond:0x3f7a4c,young:0x86a957,fern:0x5f9455,trunk:0x8a7357,soil:0x40352c};

// ---- Plants ----

// A feathered frond. It rises from the crown, arches over and hangs.
function frond(k,p,y,a,l,w,c,lift=.34,drop=.42) {
  const mid=[[.04,.02,.1],[.34,lift*.8,.9],[.68,lift*.72,1],[1,lift-drop,.08]];
  for(let i=1;i<mid.length;i++) {
    const [u,h,b]=mid[i-1],[U,H,B]=mid[i];
    for(const s of S) {
      const e=(d,t,v)=>vec(at(p,a,d*l,s*v*w),y+t*l-v*w*.38);
      sheet(k,[vec(at(p,a,u*l),y+h*l),vec(at(p,a,U*l),y+H*l),e(U,H,B),e(u,h,b)],s>0?c:W.frond);
    }
  }
}
export function palm(k,p,h,a=0,n=9,y=0,c=W.young) {
  if(k.finished)return nursery.palm(k,p,h,a,n,y,c,k.part.id==='long-house');
  const r=h*.34;
  root(k,p,a,[[0,y,0,h*.04],[h*.03,y+h*.4,0,h*.027],[h*.01,y+h*.72,0,h*.023]],W.trunk,6);
  for(let i=0;i<n;i++)frond(k,at(p,a,h*.01),y+h*.72,a+i*2.4,r*(i%3?1:.8),r*.2,c,i%3?.34:.72,i%3?.5:.34);
}
export function fern(k,p,h,a=0,y=0,c=W.fern) {
  if(k.finished)return nursery.fern(k,p,h,a,y,c);
  k.drum(p,h*.08,y,h*.3,W.trunk,6,h*.06);
  for(let i=0;i<7;i++)frond(k,p,y+h*.28,a+i*2*Math.PI/7,h*.72,h*.13,c,i%2?.6:.42,.5);
}
export function banana(k,p,h,a=0,y=0) {
  if(k.finished)return nursery.banana(k,p,h,a,y);
  k.drum(p,h*.09,y,h*.4,W.young,7,h*.055);
  for(let i=0;i<5;i++)leaf(k,p,a+i*2.5,y+h*.36,h*.42,h*.3,h*(.66-.07*i),i%2?W.young:W.fern,W.frond);
}
// The giant Amazon pad: a flat plate with its rim turned up, big enough to stand on
export function victoria(k,p,r,y,a=0,bloom) {
  if(k.finished)return pad(k,p,r,y,a,bloom);
  const n=16,ring=R=>Array.from({length:n},(_,i)=>at(p,a+i*2*Math.PI/n,R));
  k.slab(ring(r),y-.05,.1,W.fern);
  k.fit?.decks.push({P:ring(r*1.05),y:k.y+y});
  for(let i=0;i<6;i++)k.bar(at(p,a+i*Math.PI/3,-r*.92),at(p,a+i*Math.PI/3,r*.92),r*.03,y+.05,.03,W.young);
  k.ring(p,r*1.03,r*.05,y-.05,r*.13,0x9a5a63,0,360,n);
  k.ring(p,r*.99,r*.05,y-.03,r*.14,W.young,0,360,n);
  if(bloom)lily(k,at(p,a,r*.74),y+.1,r*.34,bloom,7);
}

// A planted trough hung outside the coping, so the walks are green on both
// sides and nobody loses a step of floor.
const mixes={
  'two-shadows':['fern','banana','bush'],'the-hothouse':['palm','banana','fern','palm'],
  'keep-it-dark':['fern','bush'],'the-sun-trap':['spike','bush','spike'],'the-cuttings':['banana','fern','palm'],
  'high-water':['banana','fern'],'grafting-beds':['bush','fern','bush'],'the-sundial':['bush','spike'],
  'the-citadel':['palm','bush','fern'],'the-warrant':['fern','bush','banana'],'three-signs':['spike','fern','banana'],
  'behind-the-veil':['fern'],
};
const blooms=[C.lilac,C.cream,C.pearl,C.honey];
function plant(k,p,a,kind,i) {
  if(k.finished)return nursery.plant(k,p,a,kind,i);
  const at0=x=>at(p,a,x),y=.5;
  if(kind==='palm'){palm(k,p,12+i%3*2,a+i,9,y);for(const s of S)fern(k,at0(s*2),2.6,i+s,y);}
  else if(kind==='banana')for(const s of S)banana(k,at0(s*1.5),s>0?5.4:4.1,a+i+s,y);
  else if(kind==='fern')for(const x of [-2,0,2])fern(k,at0(x),x?2.9:4.2,a+i+x,y);
  else if(kind==='spike')for(const x of [-2,-.6,.9,2.2]) {
    const q=at0(x),h=2.3+(i*3+x*5)%2;
    for(let j=0;j<6;j++)leaf(k,q,a+j*1.05,y,h*.45,h*.16,h*.9,W.young,W.fern);
  }
  else for(const x of [-2.1,0,2.1]) {
    const q=at0(x),r=1.05+.3*(x===0),c=blooms[(i+(x>0))%4];
    k.drum(q,r*.8,y,r*.8,W.frond,7,r);k.drum(q,r,y+r*.8,r*.8,x?W.fern:W.young,7,r*.45);
    for(let j=0;j<5;j++)k.drum(at(q,j*1.26,r*.66),.26,y+r*(1+.12*(j%2)),.36,c,5,.1);
  }
}
export function borders(k) {
  if(k.finished&&['second-blade','seedling-step','first-prong'].includes(k.part.id))return;
  const mix=mixes[k.folder];
  const displays=k.finished&&['trident-g-hub','lamp-hall'].includes(k.part.id)?displayRow(k.c.lay):[];
  border(k,{inset:-1.9,step:k.part.boss?15:12.5,size:5},(q,a,i)=>{
    // Carried on a corbel out of the foundation, like the trellis brackets
    // The next terrace may come right up to this one
    if(displays.some(p=>len(p,q)<7.71))return;
    if([-3.5,0,3.5].some(x=>S.some(s=>k.c.lay.shapeOf(...at(q,a,x,s*1.5)))))return;
    if(k.c.lay.B.some(b=>S.some(s=>{
      const u=at(q,a,s*3.4),d=(u[0]-b.A[0])*b.d[0]+(u[1]-b.A[1])*b.d[1];
      return d>-2&&d<len(b.A,b.C)+2&&Math.abs((u[0]-b.A[0])*b.d[1]-(u[1]-b.A[1])*b.d[0])<b.w+2.4;
    })))return;
    k.slab(box2(q,5.4,1.6,a),-1.5,1,C.stone,box2(q,6.6,2.6,a));
    k.fit?.decks.push({P:box2(q,7,3,a),y:k.y+.5});
    k.box(q,6.9,2.9,-.5,.9,C.lime,a);
    k.box(q,7,3,.1,.16,C.bronze,a);
    k.box(q,6.3,2.3,.4,.12,W.soil,a);
    plant(k,q,a,mix[i%mix.length],i);
  });
}

// ---- Glass and iron ----

// Push one half section along the ridge and mirror it. prof runs from the
// eave to the ridge as [out, up]. end closes it: 'round' spins the section
// into an apse, 'flat' fills the gable.
export function house(k,p,a,prof,L,n,{end='flat',y=0,c=W.pane,frame=W.frame,t=.5}={}) {
  const q=(x,z)=>at(p,a,x,z),paint=(i,j)=>(i*5+j*3)%11===0?W.warm:(i+j)%2?c:W.shade;
  for(const s of S)for(let j=1;j<prof.length;j++) {
    const [z,h]=prof[j-1],[Z,H]=prof[j];
    for(let i=0;i<n;i++) {
      const x=L*(i/n-.5),X=L*((i+1)/n-.5);
      sheet(k,[vec(q(x,s*z),y+h),vec(q(X,s*z),y+h),vec(q(X,s*Z),y+H),vec(q(x,s*Z),y+H)],paint(i,j));
    }
    for(let i=0;i<=n;i++)rod(k,q(L*(i/n-.5),s*z),q(L*(i/n-.5),s*Z),y+h+t*.3,y+H+t*.3,t,frame,t);
    k.bar(q(-L/2,s*Z),q(L/2,s*Z),t*1.2,y+H-t*.4,t,frame);
  }
  for(const e of S) {
    const o=q(e*L/2,0),m=10,turn=i=>a+(e>0?-Math.PI/2:Math.PI/2)+i*Math.PI/m;
    for(let j=1;j<prof.length;j++) {
      const [z,h]=prof[j-1],[Z,H]=prof[j];
      if(end==='round')for(let i=0;i<m;i++) {
        const u=(r,b)=>at(o,turn(b),r);
        sheet(k,[vec(u(z,i),y+h),vec(u(z,i+1),y+h),vec(u(Z,i+1),y+H),vec(u(Z,i),y+H)],paint(i,j));
        if(i)rod(k,u(z,i),u(Z,i),y+h+t*.3,y+H+t*.3,t,frame,t);
        k.bar(u(Z,i),u(Z,i+1),t*1.1,y+H-t*.4,t,frame);
      }
      else {
        const u=(r,g)=>vec(q(e*L/2,r),y+g);
        sheet(k,[u(-z,h),u(z,h),u(Z,H),u(-Z,H)],j%2?c:W.shade);
        k.bar(q(e*L/2,-z),q(e*L/2,z),t,y+h-t/2,t,frame);
      }
    }
    if(end==='flat')for(const v of [-.6,-.2,.2,.6]) {
      const top=prof.findLast(([z])=>z>=Math.abs(v)*prof[0][0])??prof.at(-1);
      k.box(q(e*L/2,v*prof[0][0]),t,t,y,top[1],frame,a);
    }
  }
}
const scale=(prof,u)=>prof.map(([a,b])=>[a*u,b*u]);

function terrace(k,p,a,w,d,base) {
  k.slab(box2(p,w*.7,d*.6,a),base,-base-2,C.slate,box2(p,w,d,a));
  k.box(p,w,d,-2,1.5,C.stone,a);
  k.box(p,w*1.01,d*1.03,-.6,.6,C.lime,a);
  k.fit?.decks.push({P:box2(p,w,d,a),y:k.y});
}

// Each building's ground, in heights, and how to draw it
export const houses={
  // The Temperate House. A tall middle, two octagons and two wings, in white
  // stone piers with an urn on every one.
  temperate:{width:6.8,depth:2.5,draw(k,p,a,h,base) {
    const u=h/19,x=d=>at(p,a,d*u);
    terrace(k,p,a,64*2*u,46*u,base);
    const piers=(c,L,z,n,top)=>{for(const s of S)for(let i=0;i<=n;i++) {
      const q=at(c,a,L*u*(i/n-.5),s*z*u);
      k.box(q,1.5*u,1.5*u,0,top*u,W.frame,a);
      k.box(q,1.9*u,1.9*u,top*u,.4*u,C.lime,a);
      k.drum(q,.35*u,(top+.4)*u,1.3*u,C.stone,7,.75*u);
    }};
    house(k,p,a,scale([[19,0],[19,5.6],[9.5,10.4],[9.5,12.6],[0,18.6]],u),44*u,9,{t:.45*u});
    piers(p,44,19,6,6.2);
    k.bar(x(-22),x(22),.7*u,18.5*u,.7*u,W.frame);
    for(const s of S) {
      const o=x(s*29),w=x(s*48);
      for(const [r,R,y,H] of [[7.6,7.6,0,4.6],[7.6,4,4.6,3],[4,4,7.6,1.3],[4,.5,8.9,2.7]])
        k.drum(o,r*u,y*u,H*u,y===4.6||y===8.9?W.pane:W.frame,8,R*u,a+Math.PI/8);
      house(k,w,a,scale([[10,0],[10,4.6],[5,7.2],[5,8.6],[0,11.8]],u),25*u,5,{t:.45*u});
      piers(w,25,10,4,5);
    }
  }},
  // The Palm House: an upturned hull of white iron and curved glass, with the
  // brick chimney of its boilers standing well away from it
  palmhouse:{width:6.4,depth:2.2,draw(k,p,a,h,base) {
    const u=h/20;
    terrace(k,p,a,124*u,40*u,base);
    for(const s of S)house(k,at(p,a,s*34*u),a,scale([[7.6,0],[7.6,2],[7.1,4.8],[5.5,7.2],[2.9,8.8],[0,9.2]],u),32*u,8,{end:'round',t:.34*u});
    house(k,p,a,scale([[15,0],[15,2.6],[14.2,5.6],[11.7,8.4],[8,10.2],[8,12],[7.5,14.4],[5.9,17],[3.1,18.7],[0,19.2]],u),38*u,10,{end:'flat',t:.38*u});
    for(const s of S){k.bar(at(p,a,-19*u,s*8.2*u),at(p,a,19*u,s*8.2*u),.9*u,10*u,.7*u,W.frame);}
    // The Queen's beasts keep the front door
    for(let i=0;i<10;i++) {
      const q=at(p,a,(i-4.5)*9*u,18.4*u);
      plinth(k,q,2.2*u,2.2*u,1.6*u,a,C.chalk);
      k.drum(q,.8*u,1.6*u,2.2*u,C.chalk,7,.55*u);
      k.drum(at(q,a,0,.35*u),.6*u,3.6*u,1.1*u,C.chalk,6,.35*u);
      k.slab(box2(at(q,a,0,.9*u),1.1*u,.25*u,a),1.8*u,1.7*u,i%2?C.brass:C.copper);
    }
    campanile(k,at(p,a,52*u,-30*u),a,h*1.5,base);
  }},
  // The Hive: a lattice of thin aluminium with a hollow heart and a light on every node
  hive:{width:1.1,depth:1.1,draw(k,p,a,h,base) {
    const r=h*.44,n=18,m=11,legs=h*.17;
    terrace(k,p,a,h*1.1,h*1.1,base);
    const R=j=>r*(.82+.18*Math.sin(Math.PI*j/m))*(j===m?.94:1),y=j=>legs+(h-legs)*j/m;
    const node=(j,i)=>at(p,a+(i+(j%2)/2)*2*Math.PI/n,R(j));
    for(let i=0;i<n;i+=3)rod(k,at(p,a+i*2*Math.PI/n,r*.9),node(0,i),0,legs,h*.018,C.base);
    for(let j=0;j<=m;j++) {
      for(let i=0;i<n;i++) {
        k.bar(node(j,i),node(j,i+1),h*.011,y(j)-h*.005,h*.011,C.chalk);
        if(j===m)continue;
        rod(k,node(j,i),node(j+1,i),y(j),y(j+1),h*.01,C.ice);
        rod(k,node(j,i),node(j+1,i+(j%2?1:-1)),y(j),y(j+1),h*.01,C.chalk);
      }
      if(j%2)k.ring(p,R(j)*.78,h*.012,y(j),h*.012,C.ice,0,360,n);
    }
    glow(k,()=>{for(let j=1;j<m;j++)for(let i=j%2;i<n;i+=2)k.drum(at(p,a+i*2*Math.PI/n,R(j)),h*.013,y(j)-h*.01,h*.022,i%3?C.amber:C.lilac,5);});
    k.ring(p,r*.3,h*.02,y(m),h*.012,C.chalk,0,360,18);
  }},
  // The Alpine House: two glass sails back to back, with a slot between for the hot air
  alpine:{width:2,depth:1.2,draw(k,p,a,h,base) {
    const L=h*1.6,n=14,gap=h*.035;
    terrace(k,p,a,L*1.25,h*1.2,base);
    const top=u=>h*(1-u*u);
    for(const s of S) {
      const at0=(i,v)=>{const u=2*i/n-1,t=top(u);return [at(p,a,u*L/2,s*(gap+.42*t*Math.pow(1-v,1.6))),t*v];};
      for(let i=0;i<n;i++)for(let j=0;j<4;j++) {
        const [A,y]=at0(i,j/4),[B,Y]=at0(i,(j+1)/4),[D,Z]=at0(i+1,(j+1)/4),[E,z]=at0(i+1,j/4);
        sheet(k,[vec(A,y),vec(E,z),vec(D,Z),vec(B,Y)],(i+j)%5===0?W.warm:j%2?W.pane:W.shade);
        if(i)rod(k,A,B,y,Y,h*.006,C.chalk);
        if(j===3)rod(k,B,D,Y,Z,h*.022,W.frame,h*.05);
      }
    }
    for(const s of S)for(let i=0;i<9;i++)
      k.drum(at(p,a,(i-4)*L*.13,s*h*.53),h*(.03+.012*(i%3)),0,h*(.03+.014*(i%4)),i%2?C.stone:C.base,6,h*.018);
  }},
  // The Princess of Wales Conservatory: ten climates under a heap of glass
  // roofs that come right down to the ground
  conservatory:{width:2.9,depth:1.9,draw(k,p,a,h,base) {
    const t=h*.013,gable=(x,z,w,H,d)=>house(k,at(p,a,x*h,z*h),a+Math.PI/2,
      [[w*h/2,0],[w*h/2,H*h*.16],[w*h*.17,H*h*.78],[w*h*.17,H*h*.84],[0,H*h]],d*h,Math.round(d*7),{t,frame:C.chalk});
    terrace(k,p,a,h*2.9,h*1.9,base);
    gable(0,-.12,.8,1,1.2);
    for(const s of S){gable(s*.66,-.06,.62,.74,1.05);gable(s*1.16,0,.46,.5,.9);}
    gable(-.3,.56,.5,.46,.5);gable(.34,.58,.5,.4,.46);
    for(let i=0;i<7;i++)palm(k,at(p,a,(i-3)*h*.38,h*.86),h*(.26+.05*(i%3)),i,8);
  }},
  // The Waterlily House: a square glass hall over a round pond, and the pads
  // that outgrew it
  waterlily:{width:3.2,depth:3.2,draw(k,p,a,h,base) {
    const w=h*.62,t=h*.016;
    terrace(k,p,a,h*1.5,h*1.5,base);
    for(let f=0;f<4;f++)for(let i=-2;i<=2;i++) {
      const b=a+f*Math.PI/2,q=at(p,b,i*w*.5,w);
      k.box(q,t*1.6,t*1.6,0,h*.42,W.frame,b);
      if(i<2)hoop(k,at(p,b,(i+.5)*w*.5,w),h*.3,w*.24,t,t,W.frame,b,-90,90,10);
    }
    const ring=(r,y)=>Array.from({length:4},(_,i)=>at(p,a+Math.PI/4+i*Math.PI/2,r*Math.SQRT2)).map(q=>vec(q,y));
    for(const [r,y,R,Y,c] of [[w,0,w,h*.42,W.pane],[w,h*.42,w*.72,h*.56,W.shade],[w*.72,h*.56,w*.5,h*.6,W.pane],
      [w*.5,h*.6,w*.5,h*.7,W.warm],[w*.5,h*.7,w*.22,h*.86,W.pane],[w*.22,h*.86,0,h*.93,W.shade]]) {
      const l=ring(r,y),o=ring(R,Y);
      for(let i=0;i<4;i++) {
        const j=(i+1)%4,f=(P,Q,v)=>P.map((n,m)=>n+(Q[m]-n)*v);
        sheet(k,[l[i],l[j],o[j],o[i]],c);
        for(let v=0;v<6;v++){const A=f(l[i],l[j],v/6),B=f(o[i],o[j],v/6);rod(k,[A[0],A[2]],[B[0],B[2]],y,Y,t,W.frame);}
        k.bar([o[i][0],o[i][2]],[o[j][0],o[j][2]],t*1.5,Y-t,t*1.5,W.frame);
      }
    }
    k.drum(p,t*2,h*.92,h*.09,C.brass,6,t*.3);
    for(let i=0;i<9;i++) {
      const b=a+i*.7,r=h*(.13+.04*(i%3)),q=at(p,b,h*(1.28+.2*(i%2)));
      victoria(k,q,r,base+3.3,b,i%2?C.pearl:C.lilac);
    }
  }},
  // The Treetop Walkway: rusted pylons that branch like the trees they stand in
  treetop:{width:3.4,depth:1.2,draw(k,p,a,h,base) {
    const y=h*.56,N=6,node=i=>at(p,a,(i-(N-1)/2)*h*.56,(i%2?1:-1)*h*.14);
    for(let i=0;i<N;i++) {
      const q=node(i);
      k.drum(q,h*.13,base-2,-base+2,C.slate,8,h*.19);
      k.fit?.decks.push({P:box2(q,h*.24,h*.24,a),y:k.y});
      for(let j=0;j<3;j++) {
        const t=a+j*2*Math.PI/3+i,f=at(q,t,h*.045),m=at(q,t,h*.018);
        rod(k,f,m,0,y*.55,h*.024,W.rust);
        for(const s of S){rod(k,m,at(q,t+s*.5,h*.1),y*.53,y-h*.01,h*.016,W.rust);}
      }
      k.drum(q,h*.13,y-h*.02,h*.03,W.rust,12);
      k.ring(q,h*.13,h*.006,y+h*.05,h*.008,W.rust,0,360,12);
      for(let j=0;j<12;j++)k.drum(at(q,j*Math.PI/6,h*.127),h*.004,y,h*.055,W.rust,5);
      if(i===N-1)continue;
      const o=node(i+1),A=lerp(q,o,.2),B=lerp(q,o,.8),t=Math.atan2(o[1]-q[1],o[0]-q[0]);
      k.bar(A,B,h*.06,y-h*.015,h*.02,C.base);
      for(const s of S) {
        const u=v=>at(lerp(A,B,v),t,0,s*h*.03);
        rod(k,u(0),u(1),y+h*.055,y+h*.055,h*.008,W.rust);
        rod(k,u(0),u(1),y-h*.05,y-h*.05,h*.012,W.rust);
        for(let j=0;j<8;j++)rod(k,u(j/8),u((j+1)/8),y+(j%2?h*.05:-h*.05),y+(j%2?-h*.05:h*.05),h*.007,W.rust);
      }
    }
    for(let i=0;i<N-1;i++) {
      const q=lerp(node(i),node(i+1),.5),s=i%2?1:-1,o=at(q,a,0,-s*h*.26);
      k.drum(o,h*.14,base-2,-base+2,C.slate,7,h*.21);
      k.fit?.decks.push({P:box2(o,h*.24,h*.24,a),y:k.y});
      tree(k,o,h*(i%2?1:.84),i*1.3,h*.24,i%3?C.sage:C.lilac);
    }
  }},
  // The Great Pagoda: ten storeys, each a little narrower and lower than the one
  // below, with a gold dragon on every corner of every roof
  pagoda:{width:0.5,depth:0.5,draw(k,p,a,h,base) {
    terrace(k,p,a,h*.5,h*.5,base);
    const unit=h*.9/10/.79;
    let y=0;
    k.drum(p,h*.19,0,h*.012,C.chalk,8,h*.19,a);
    for(let i=0;i<10;i++) {
      const r=h*(.125-.0068*i),H=unit*(1-.0465*i),n=8,roof=r*1.42;
      k.drum(p,r,y,H*.72,i%2?W.brick:0xb56c4b,n,r,a);
      k.drum(p,r*1.03,y+H*.02,H*.05,W.course,n,r*1.03,a);
      for(let j=0;j<n;j++) {
        const t=a+(j+.5)*Math.PI/4,q=at(p,t,r*.94);
        k.box(q,r*.06,r*.3,y+H*.16,H*.42,(i+j)%2?C.ink:C.amber,t);
        k.box(q,r*.08,r*.42,y+H*.58,H*.06,W.course,t);
        // A painted rail round the gallery, and the dragon at the corner
        const c=at(p,a+j*Math.PI/4,roof),d=at(p,a+(j+1)*Math.PI/4,roof*.84),e=at(p,a+j*Math.PI/4,roof*.84);
        if(i)k.bar(e,d,r*.04,y+H*.17,H*.04,W.red);
        k.slab(box2(c,r*.34,r*.09,a+j*Math.PI/4),y+H*.74,r*.12,C.gold,box2(at(c,a+j*Math.PI/4,r*.1),r*.12,r*.05,a+j*Math.PI/4));
      }
      k.drum(p,roof,y+H*.68,H*.07,i%2?W.red:C.chalk,n,roof*.98,a);
      k.drum(p,roof*.98,y+H*.75,H*.25,W.slateRoof,n,r*.97,a);
      y+=H;
    }
    k.drum(p,h*.062,y,h*.035,W.slateRoof,8,h*.014,a);
    k.drum(p,h*.016,y+h*.03,h*.085,C.gold,8,h*.003,a);
    for(const v of [.035,.055])k.drum(p,h*.022,y+h*v,h*.007,C.gold,8);
  }},
};

// The Temple of Aeolus: eight columns and a lead dome on a mound of flowers
export function temple(k,p,a) {
  k.drum(p,11.5,0,1,C.stone,8,11,a);
  k.drum(p,10,1,.8,C.chalk,16,9.6,a);
  for(let i=0;i<8;i++) {
    const q=at(p,a+(i+.5)*Math.PI/4,7.6);
    k.drum(q,1.05,1.8,.7,C.chalk,10,.9);k.drum(q,.78,2.5,8.6,W.frame,10,.66);k.drum(q,.7,11.1,.8,C.chalk,10,1.1);
  }
  k.ring(p,9,2.9,11.9,1.5,W.frame,0,360,16);k.ring(p,9.5,3.4,13.4,.6,C.chalk,0,360,16);
  k.fit?.decks.push({P:box2(p,15,15,a),y:k.y+14});
  for(const [r,R,y,h] of [[8.4,7.3,14,2.1],[7.3,4.9,16.1,1.9],[4.9,.9,18,1.3]])k.drum(p,r,y,h,W.slateRoof,16,R);
  k.drum(p,.8,19.2,2.2,C.gold,8,.15);
}

// The boiler chimney, built as an Italian bell tower so that nobody would ask
export function campanile(k,p,a,h,base) {
  const w=h*.16;
  terrace(k,p,a,w*2.2,w*2.2,base);
  k.box(p,w*1.3,w*1.3,0,h*.07,W.course,a);
  k.box(p,w,w,h*.07,h*.63,W.brick,a);
  for(const v of [.26,.46,.69])k.box(p,w*1.1,w*1.1,h*v,h*.016,W.course,a);
  for(let i=0;i<4;i++) {
    const t=a+i*Math.PI/2;
    for(const v of [.12,.32,.52])k.box(at(p,t,0,w*.5),w*.16,w*.05,h*v,h*.1,C.ink,t);
    for(const s of S)k.box(at(p,t,s*w*.42,w*.42),w*.18,w*.18,h*.7,h*.15,W.brick,t);
    k.box(at(p,t,0,w*.43),w*.09,w*.12,h*.7,h*.15,W.course,t);
  }
  k.box(p,w*.5,w*.5,h*.7,h*.15,C.ink,a);
  k.box(p,w*1.24,w*1.24,h*.85,h*.024,W.course,a);
  k.slab(box2(p,w*1.2,w*1.2,a),h*.874,h*.09,W.slateRoof,box2(p,w*.2,w*.2,a));
  k.fit?.decks.push({P:box2(p,w*.2,w*.2,a),y:k.y+h*.96});
  k.drum(p,w*.08,h*.96,h*.04,C.gold,6,w*.02);
  layer(k,'steam',()=>{for(let i=0;i<3;i++)k.slab(box2(at(p,a,i*w*.3),w*.4,w*.4,i),h*1.01+i*w*.9,w*1.1,C.cream,box2(at(p,a,i*w*.3+w*.3),w*(.6+.2*i),w*.6,i+.5));});
}
