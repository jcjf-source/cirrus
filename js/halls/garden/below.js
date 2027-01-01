// 12 · The Root Above. The shadow court is at −18 m. Its ceiling
// meets the +6 m face of the Gardeners' iris exactly.
import { at,angle,polar,rad,len,lerp,rod,hoop,solid } from '../hours/kit.js';
import { C,S,origin,layer,root,lantern,plinth,bowl,sprays } from './flora.js';
import { pier,arch,departure,screen,barrel } from './glass.js';
import { iris } from './iris.js';
import { crown, porcelain, innerBay, outerBay } from './made/iris.js';
import { canopy, chandelier, garlands, wetArch } from './made/pendants.js';

function pendant(k,p,y,d,a=0) {
  const l=y-d;
  rod(k,p,p,y,l,.124,C.iron);
  for(const s of S){
    const q=at(p,a,1.56*s);
    rod(k,p,q,y-1.03,l+1.77,.084,C.bronze);
    lantern(k,q,l+.18,1.66,C.amber,a);
  }
  lantern(k,p,l-2.86,2.92,C.cream,a);
  const q=at(p,a,0,.44);
  k.box(at(p,a,0,.211),.33,.57,l+.81,.26,C.bronze,a);
  if(k.finished)return porcelain(k,q,a,l);
  k.section(q,a,[[-.84,l+1.63],[-.52,l+.68],[0,l+.21],[.52,l+.68],
    [.84,l+1.63],[.59,l+2.16],[-.59,l+2.16]],.59,C.bark);
  for(const s of S)rod(k,at(q,a,s*.13,.33),at(q,a,s*.64,.33),l+1.24,l+1.4,.16,C.deep,.071);
  k.section(at(q,a,0,.32),a,[[0,l+1.73],[.13,l+.96],[-.13,l+.96]],.22,C.white);
  k.record(q,1.68,.59,l+.21,1.95,a,C.bark,'mask');
}

// The outside wall closes the backs of the surviving arches. Keep
// the three torn-out bays open where the stairs and bridges arrive.
function blindBay(k,l,r) {
  const m=lerp(l,r,.5),w=len(l,r),a=angle(l,r);
  k.box(m,w+.23,1.09,-1.62,25.58,C.ink,a);
  solid(k,m,w+.23,1.09,a);
  if(k.finished)outerBay(k,m,a,w);
  for(const y of [0,1.7,18.5,20.8,22.5])
    k.box(m,w+.27,1.28,y,.42,y===1.7?C.copper:C.slate,a);
  if(k.finished)return innerBay(k,m,a,w);
  for(let i=0;i<5;i++){
    const q=at(m,a,(i-2)*w*.161,.58);
    k.box(q,w*.127,.17,2.11,13.6,C.deep,a);
    k.section(q,a,[[-w*.064,15.71],[w*.064,15.71],[0,17.38]],.17,C.deep);
    if(i%2)k.box(q,.147,.22,2.51,12.9,C.bronze,a);
  }
}
function underside(k,p) {
  const radius=27.68,n=12,H=22.31,omit=[2,8,11];
  const pt=(j,r=radius)=>polar(p,r,30*j);
  iris(k,p,true);
  if(k.finished)crown(k,p);
  for(let j=0;j<n;j++) {
    const q=pt(j),v=pt(j+1),r=len(q,v)/2,m=lerp(q,v,.5),a=angle(q,v);
    if(!omit.includes(j))pier(k,q,H,3.26,rad(j*30));
    k.bar(q,v,3,H-.84,2.49,C.slate);
    k.bar(q,v,3.37,H-.92,.36,C.copper);
    k.bar(pt(j,20.93),q,1.85,22.79,.89,C.iron);
    if(!omit.includes(j)&&!omit.includes((j+1)%n)) {
      blindBay(k,pt(j,29.63),pt(j+1,29.63));
      hoop(k,m,H-r-.67,r+.24,1.51,2.17,C.slate,a,-90,90,16);
      hoop(k,m,H-r-.67,r-1.14,.33,2.53,C.bronze,a,-90,90,16);
      if(j!==5&&j!==6)pendant(k,m,H-1.42,9.42,a);
    }
  }
  for(const theta of [0,90,120,270,300]){
    const a=rad(theta);
    // Each long root forks from one of the whorls beneath the iris.
    const fork=k.finished?[[2.37,21.36,-5.22,.317],[3.03,21.86,-8.43,.459],
      [2.34,22.68,-11.32,.64],[2.47,23.09,-13.73,.819]]:[];
    // Every trailing root reaches the pool outside the coping.
    root(k,p,a,[...fork,[1.4,23.25,-15.71,.78],[-.81,21.56,-21.72,.91],
      [.51,16.89,-24.6,.75],[-.31,12.28,-28.96,.51],
      [1.79,8.82,-34.67,.62],[.96,3.84,-36.52,.43],[4.61,-4.61,-38.43,.24]],C.bark);
    root(k,p,a,[[.51,16.89,-24.6,.42],[1.62,13.19,-25.37,.31],
      [-1.34,10.23,-26.52,.23],[1.15,5.79,-26.77,.104]],C.white);
  }
}

function mirror(k,p,r,reflect=false) {
  // The two lower ledges can share the iris reflection. Only the boss
  // court sets the camera plane and requests the sharper render target.
  const surface=reflect?'mirror':'water';
  const material=k.finished?k.c.surface(surface):k.c.material(surface);
  material.roughness=.54;
  if(reflect){
    material.name='Iris pool';
    k.c.lay.mirror={level:k.y+.036,sharp:true};
  }
  const dark=k.finished&&!reflect&&k.y===-18;
  layer(k,surface,()=>k.drum(p,r,.025,.011,dark?k.paint('iris',C.pool):C.pool,64));
  for(const t of [r,r-.77])k.ring(p,t,.14,.038,.009,C.bronze,0,360,64);
}

export const rooms={
  'sub-iris-ne'(k) {
    const p=origin(k);
    arch(k,at(p,0,0,-11),0,29,22.71,2.46);
    if(k.finished)wetArch(k,p);
    for(const s of S){
      root(k,p,0,[[s*14,7,-11,.62],[s*11,13.65,-10.6,.53],[s*8,14.37,-11.2,.391],
        [s*6,9.44,-9.3,.23],[s*8,4.61,-10.46,.091]]);
      sprays(k,at(p,0,s*10,-11),14.08,4.8,0,C.bark);
    }
    mirror(k,p,8.73);
  },
  'mask-gallery-e'(k) {
    const p=origin(k);
    barrel(k,p,0,36,30,31,3,C.plum);
    if(k.finished)garlands(k,p);
    for(const s of S) {
      for(const z of [-10,0,10])pendant(k,at(p,0,s*18,z),12.71,6.12,s*Math.PI/2);
      root(k,p,Math.PI/2,[[-15,11,18*s,.49],[-9,8.26,18*s,.39],[6,11.61,18*s,.47],[15,9.31,18*s,.28]]);
    }
    mirror(k,p,12.33);
  },
  'mirror-vest-n'(k){
    const p=origin(k);
    if(k.finished)canopy(k,p);
    for(const s of S)bowl(k,at(p,0,14*s,-13),4.28,C.lilac);
    mirror(k,p,12.41);
  },
  'mask-vault'(k){
    const p=origin(k);
    screen(k,at(p,0,0,-11),0,22,12,3,C.plum);
    for(const x of [-6,0,6]) {
      k.box(at(p,0,x,-9.21),.38,3.85,11.81,.34,C.bronze);
      pendant(k,at(p,0,x,-7.48),12.08,5.31);
    }
    for(const s of S)bowl(k,at(p,0,s*8,2),3.53,C.pearl);
  },
  'sub-water-mid'(k) {
    const p=origin(k);
    if(k.finished)chandelier(k,p);
    for(const s of S){
      const q=at(p,0,s*8,-14);
      pier(k,q,11,2.92);
      k.box(at(q,0,0,2.06),.46,4.71,10.48,.39,C.copper);
      pendant(k,at(q,0,0,4.18),10.73,5.4);
    }
    mirror(k,p,12.35);
  },
  'root-above-court'(k) {
    const p=origin(k);
    underside(k,p);
    mirror(k,p,22.54,true);
  },
  'sub-exit-sw'(k) {
    const p=origin(k);
    for(const s of S) {
      const q=at(p,0,2,12*s);
      plinth(k,q,4.11,4.11,2.4);
      lantern(k,q,2.4,4.36,C.amber);
    }
    departure(k,2.9,20,17.31,2.37);
  }
};
export const views={
  'sub-iris-ne':[[0,0,101,8,10],[42,14,[150,-8,-138],42,57]],
  'mask-gallery-e':[[0,-11,160,7,9],[180,11,[124,-8,-14],39,58]],
  'mirror-vest-n':[[5,-8,145,8,9],[131,21,[-12,-15,-132],46,55]],
  'drip-cell':[[5,6,25,-4,9],[42,27,[54,-10,-176],42,58]],
  'mask-vault':[[0,8,0,8,7],[0,14,[-12,-14,-198],28,53]],
  'sub-water-mid':[[7,0,107,7,9],[64,19,[18,-15,26],42,54]],
  'root-above-court':[[0,15,0,-4,10],[0,12,[-88,-10.3,74],34,76]],
  'still-cell':[[-6,-6,-129,12,10],[-97,32,[-100,-15,-88],46,58]],
  'sub-exit-sw':[[8,-1,122,8,9],[97,12,[-168,-17,128],37,56]],
};
