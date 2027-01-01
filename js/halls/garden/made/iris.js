// An iris diaphragm in plan, on its top and bottom faces. Both views
// follow exactly the same curves out to the shorn pin on the SW edge.
import { at, hoop, polar, rad } from '../../hours/kit.js';
import { mix3 } from '../../sea/made/bench.js';
import { C, S, root, sprays } from '../flora.js';
import { loop, path, stud, upright } from './metalwork.js';

const {PI,cos,sin}=Math;
const floorUV=(_i,_j,v)=>[v[0],v[2]];

// The reverse of the blind arches faces the vestibules across the water.
// Deep vertical ribs stand out against black stone, between thin seams
// of lamplight from the chamber inside.
export function outerBay(k,p,a,w) {
  const q=(x,z=-.72)=>at(p,a,w*x,z);
  const gold=k.coat(C.bronze);
  for(const b of [2.44,17.91,21.18])k.box(q(0),w,.401,b,.17,C.bronze,a);
  for(const s of S) {
    const v=q(s*.465);
    k.lathe(v,2.62,[[.49,0],[.52,.53],[.314,1.05],[.338,14.17],[.61,14.9],[.57,15.32]],
      k.paint('stone',0x7b8585),{n:9,a});
    k.drum(v,.52,3.35,.39,C.brass,9);
    k.drum(v,.51,16.85,.28,C.copper,9);
  }
  for(let i=-1;i<=1;i++) {
    const m=q(i*.28),r=w*.115,V=(x,y,z=0)=>k.v(at(m,a,x,-z),y);
    hoop(k,m,13.46,r,.22,.37,C.copper,a,-90,90,14);
    for(const s of S) {
      k.tube([V(s*r,3.01),V(s*r,13.46)],.083,gold);
      const arch=t=>V(s*r*.77*sin(t*PI),4.22+9.8*t,.04);
      k.tube(path(13,arch),.099,k.coat(C.iron));
    }
    k.box(q(i*.28,-.8),.164,.203,6.1,6.48,k.paint('glow',i?0xa5a4ce:0xf8ac5a,.37),a);
    stud(k,V(0,9.33,.35),.416,gold);
  }
  root(k,p,a,[[-.41*w,23.67,-.92,.76],[-.287*w,19.62,-1.39,.46],
    [.1*w,18.13,-1.24,.32],[.38*w,14.01,-1.4,.19],[.31*w,9.31,-1.27,.061]],C.shadow);
  sprays(k,q(.08,-1.28),18.23,5.96,a,C.lilac);
}

// Deep-set triplets of lancets. Light from behind the mask shines
// through the slots in the stone, and is caught again in the pool.
export function innerBay(k,p,a,w) {
  const U=upright(k,p,a),stone=k.paint('stone',0x909491),width=w*.247;
  const bronze=k.coat(C.bronze),edge=k.coat(C.brass);
  const side=sin(a*3)>.1?1:-1;
  const q=(x,z=1.01)=>at(p,a,x,z);
  for(const x of [-1.5,-.5,.5,1.5]) {
    const b=q(x*width);
    k.lathe(b,2.03,[[.53,0],[.57,.39],[.43,.51],[.33,.81],[.265,7.76],[.36,7.99],
      [.42,8.15],[.41,8.38],[.56,8.57]],stone,{n:10,lobes:5,flute:.093});
    for(const h of [2.48,9.98,10.32])k.drum(b,.46,h,.142,C.bronze,9);
  }
  for(let j=-1;j<=1;j++) {
    const x=width*j,h=j?3.71:5.29,r=width/2;
    const V=(b,y,d=.88)=>U(x+b,y,d);
    const splay=(s,t,sill=0)=>V(s*r*(1-t*t),10.49+h*(1-(1-t)**1.34)+sill,1.07);
    for(const s of S) {
      k.tube(path(12,t=>splay(s,t)),.25,stone,{n:7});
      k.tube(path(12,t=>splay(s,t,-.33)),.072,bronze,{n:5});
      k.tube(path(10,t=>V(s*r*.69*sin(PI*t),3.19+8.69*t)),.074,bronze,{n:5});
    }
    const lamp=k.paint('glow',j?0xc5adf9:0xffba73,j?.49:.66);
    k.box(q(x,.693),.107,.34,3.26,8.18,lamp,a);
    k.tube(path(14,t=>V(sin(t*2*PI)*.73,7.28+cos(t*2*PI)*1.3,1.11)),.093,edge,{n:5});
    stud(k,V(0,7.29,1.12),.32,lamp,9);
    if(j!==0) {
      const y=9.63+(j===side?1.13:0);
      const m=q(x,1.48);
      k.tube([V(0,12.99,.5),V(0,12.86,1.71),V(0,y+1.87,1.71)],.061,bronze,{n:5});
      porcelain(k,m,a,y,.82);
    }
  }
  // The outside pier is split by roots reaching down from the iris.
  root(k,p,a,[[4.31*side,22.08,1.15,.341],[5.72*side,18.66,1.61,.45],
    [4.86*side,15.01,2.04,.33],[5.81*side,11.57,1.67,.41],
    [5.32*side,6.46,1.37,.27],[6.17*side,2.31,1.25,.054]],C.bark);
  root(k,p,a,[[4.86*side,15.01,2.04,.244],[2.16*side,14.1,1.62,.16],
    [1.72*side,11.68,1.63,.095],[.51*side,9.23,1.52,.034]],C.shadow);
}

export function irisLeaf(k,p,j,y,under,R) {
  const bearing=225+30*j,a=rad(bearing),q=polar(p,R,bearing);
  const atLeaf=(t,arc)=>polar(p,2.03+19.21*t,bearing+arc+71*(1-t)**1.12);
  const point=(t,arc,z=0)=>k.v(atLeaf(t,arc),y+(under?-.54-z:.009+z));
  const shell=j%2?0xbab9a7:0x495f66;
  const centre=k.paint('mosaic',0xc6beab)[1];
  const panels=[[0,1.31,C.copper],[1.31,2.02,C.brass],[2.02,3.42,C.ink],
    [3.42,5.43,C.lime],[5.43,6.24,C.bronze],[6.24,27.92,shell],
    [27.92,29.33,C.ink],[29.33,30,C.brass]];
  for(const [l,r,c] of panels) {
    // The broad strip uses more than one chord across, so the necks
    // meet without kinks where the angle changes fastest.
    const n=r-l>8?5:1,metal=c===C.copper||c===C.brass||c===C.bronze;
    const strip=(lo,hi)=>path(16,t=>path(n,u=>point(lo+t*(hi-lo),l+u*(r-l))));
    if(under) {
      // Daylight through the dark panes paints a cooler second face
      // below. The pale stone between the panes stays opaque.
      const window=c===shell && !(j%2);
      const ink=window?k.paint('glow',j%4===0?0xffce82:0xd3c7ff,.29):k.paint(metal?'inlay':'mosaic',c);
      k.sheet(strip(0,1),ink,{uv:floorUV,tone:(t,u)=>window?
        (.83+.21*cos(PI*t))*(.48+.52*sin(PI*u)):.77+.25*t});
      if(window)for(const t of [.4,.72,.91])
        k.tube(path(7,u=>point(t,5+23*u,.06)),.083,k.coat(C.bronze),{n:5});
    } else {
      // The noon light catches only the last few metres of the gilding.
      // Keep the two 4 m play circles on one quiet field of worn stone.
      const coat=k.paint('mosaic',c,c===C.lime?.72:1);
      k.sheet(strip(0,.5),coat,{uv:floorUV,flip:true,
        tint:t=>mix3(centre,coat[1],.35+.65*t**2.25)});
      k.sheet(strip(.5,1),metal?k.paint('inlay',c,.78):coat,{uv:floorUV,flip:true});
    }
  }
  const inlay=k.paint('inlay',0xc3995e,.82);
  // Each blade bears a chased outline, well outside both shelter circles.
  for(const s of S) {
    const edge=(u,d)=>point(.454+.529*u,17.13+s*(8.34*sin(PI*u)**.86+d),.009);
    k.sheet(path(18,u=>[edge(u,0),edge(u,.349)]),inlay,{uv:floorUV,flip:under?s<0:s>0});
  }
  if(under) {
    k.tube(path(24,t=>point(t,1.13,.127)),t=>.052+.194*t,k.coat(C.bronze),{n:6});
    k.tube(path(20,t=>point(t,28.51,.089)),.091,k.coat(C.iron),{n:5});
  }
  pivot(k,q,a,y,under,j===0);
  if(!j)fracture(k,q,a,y,under);
}

// A flush cap with continuous stone grain covers all twelve tips. No
// specular highlight falls on the changing shadow beside the pivot.
export function hub(k,p,y) {
  const band=(lo,hi,c)=>k.sheet(path(60,t=>[lo,hi].map(r=>k.v(polar(p,r,360*t),y+.019))),
    k.paint('mosaic',c),{uv:floorUV});
  k.polygon(loop(60,t=>k.v(at(p,-t,1.96),y+.019)),k.paint('mosaic',0xc2b9a3));
  band(1.96,2.1,0x999078);
  band(2.1,2.39,0xb2a78c);
  band(2.39,2.52,0x938c7a);
  for(let j=0;j<12;j++)k.drum(polar(p,2.24,30*j),.078,y+.018,.006,k.paint('mosaic',0x857d68),8);
}

// The loose half of the pin has torn through the western cheek. A fan
// of cracks and the exposed teeth can be recognised on either face.
function fracture(k,q,a,y,under) {
  const U=upright(k,q,a,y+(under?-1.61:.054)),brass=k.coat(C.brass);
  const plate=(x,z,h=0)=>U(x,under?(z<1.7?.59:1.054)-h:h,z);
  const split=[[.48,0],[.58,1.41],[.22,1.69],[.83,2.47],[.75,2.94],[1.62,3.54],
    [1.79,4.06],[2.92,4.96],[3.43,5.84]];
  const crack=(pts,w)=>k.sheet(pts.map(([x,z],i)=>S.map(s=>plate(x+s*w*(1-i/pts.length),z))),
    k.paint('mosaic',0x1e2529),{flip:under});
  crack(split,.215);
  crack([[.72,2.46],[-.81,2.67],[-1.29,3.31],[-2.71,3.67]],.086);
  crack([[1.63,3.51],[2.48,3.21],[2.89,3.51],[3.92,3.47]],.051);
  const socket=at(q,a,.58,1.34),h=y+(under?-1.77:.047);
  k.drum(socket,1.19,h,under?1.24:.019,k.paint('metal',C.deep),28);
  k.ring(socket,1.21,.187,h-.041,.085,C.bronze,0,360,36);
  for(let i=0;i<14;i++) {
    const t=a+PI*i/7;
    k.box(at(socket,t,.934),.376,.213,h-.06,.099,C.brass,t);
  }
  const pin=at(q,a,1.41,1.99);
  if(under) {
    // A few rings are still caught on the rim of the empty bearing.
    const axis=[-sin(a),0,cos(a)],cross=[cos(a),0,sin(a)];
    for(let j=0;j<6;j++)
      k.link(U(.57,-.28-.56*j,1.46),[0,1,0],j%2?axis:cross,.39,.244,.063,brass,5);
    k.spindle(U(.57,-3.26,1.46),U(1.92,-4.71,1.83),
      [[.03,0],[.37,.03],[.34,.87],[.54,.91],[.557,1],[0,1]],k.coat(C.copper));
    stud(k,U(1.92,-4.71,1.83),.317,k.paint('glow',C.lilac));
  } else {
    k.box(pin,2.42,.52,h,.097,C.iron,a+.67);
    k.box(at(pin,a+.67,1.11),.29,.833,h,.108,C.brass,a+.67);
    k.box(at(pin,a+.67,-1.12),.161,.48,h,.111,C.chalk,a+.67);
  }
  k.tube(split.slice(2).map(([x,z],i)=>plate(x-.133+.017*i,z,.01)),
    t=>.054-.043*t,k.paint('inlay',C.chalk),{n:5});
}

function pivot(k,q,a,y,under,broken) {
  const U=upright(k,q,a,y);
  if(under) {
    const end=broken?-.09:1.966;
    k.spindle(U(-1.966,-1.116),U(end,-1.116),
      [[0,0],[.389,0],[.322,.094],[.32,.96],[.263,1],[0,1]],k.coat(C.iron));
    if(broken) {
      k.spindle(U(-.28,-1.116),U(-.08,-1.116),[[.34,0],[.36,.73],[.27,1],[0,1]],k.coat(C.gold));
      k.tube(loop(20,t=>U(.782,-1.1+.331*sin(t),.331*cos(t))),.097,k.coat(C.copper),{closed:true});
      k.lustre(q,22.51,3.07,C.lilac,.57);
    }
  } else {
    k.box(at(q,a,broken?-1.021:0),broken?1.886:3.94,.697,y,.026,C.iron,a);
    if(broken) {
      k.box(at(q,a,.742),1.21,.84,y,.016,C.deep,a);
      k.box(at(q,a,-.179),.184,.71,y+.024,.009,C.gold,a);
    }
  }
  for(const s of S) {
    const seat=at(q,a,s*1.414);
    k.box(seat,.672,2.39,y-(under?1.49:0),under?1.46:.029,C.copper,a);
    k.box(seat,.512,2.43,y-(under?1.53:.002),under?1.48:.034,C.brass,a);
    for(const b of S) {
      const rivet=at(seat,a,0,.811*b);
      k.drum(rivet,.163,y-(under?1.68:-.031),under?.177:.012,C.iron,6);
    }
  }
}

// Roots have wound through the underside rather than a second glass roof.
// Leave the hanging ends on the far half, away from the arrival camera.
export function crown(k,p) {
  for(let j=0;j<12;j++){
    const a=j*PI/6,thick=j%3===0;
    root(k,p,a,[[.66,22.53,-1.31,.46],[1.55,21.18,-3.37,.61],[2.37,21.36,-5.22,.55],
      [4.01,22.31,-9.17,.46],[4.23,22.56,-12.38,.36],
      [2.53,22.21,-16.49,.241],[.18,23.25,-18.94,.113]],j%2?C.shadow:C.bark,7);
    if(j>3&&j<9)continue;
    const l=thick?7.71:12.06+(j%3)*1.53;
    root(k,p,a,[[2.53,22.63,-16.48,.29],[.431,21.45,-18.22,.454],
      [1.54,19.54,-20.58,.38],[-.56,17.17,-21.14,.31],[.51,l+2.55,-21.96,.212],
      [1.2,l,-22.61,.054]],C.bark);
    sprays(k,at(p,a,-.56,-21.14),17.2,thick?5.42:3.23,a,j%3?C.sage:C.lilac);
    if(thick) {
      const q=at(p,a,.51,-21.96);
      hoop(k,q,l+2.61,.857,.118,.27,C.copper,a,0,360,20);
      hoop(k,q,l+2.61,.691,.047,.337,C.brass,a,0,360,20);
      stud(k,k.v(q,l+2.61),.291,k.paint('glow',C.lilac,.94));
      k.lustre(q,l+2.61,3.6,C.lilac,.52);
    }
  }
  k.lathe(p,21.14,[[.08,0],[.63,.38],[1.04,.72],[1.18,.92],[1.17,1.46],[2.21,1.86]],
    k.coat(C.copper),{n:24,lobes:8,flute:.068});
  for(const [r,y] of [[1.16,22.03],[1.97,22.85]])k.drum(p,r,y,.11,C.brass,24);
  k.drum(p,.44,21.05,.342,k.paint('glow',C.honey),12,.53);
  k.lustre(p,21.26,6.44,C.honey,.64);
}

export function porcelain(k,q,a,l,scale=1) {
  const U=upright(k,q,a,l,scale);
  const mask=(t,u,back=false)=>{
    const w=.137+.667*sin(t*PI*.746)**.72;
    const cheek=.041*sin(2*PI*u)**2*sin(PI*t);
    return U(w*u,.206+1.976*t,.39+(back?-.284:.291)*(1-u*u)+cheek+.061*sin(PI*t));
  };
  k.sheet(path(10,t=>path(8,u=>mask(t,2*u-1))),k.paint('stone',C.white,1.39),{flip:true});
  k.sheet(path(6,t=>path(6,u=>mask(t,2*u-1,true))),k.coat(C.copper));
  k.tube([U(0,1.07,-.49),U(0,1.07,.28)],.127,k.coat(C.bronze));
  k.tube([U(0,2.16,.27),U(0,2.37,.27),U(0,2.53,-.46)],.083,k.coat(C.brass));
  for(const s of S) {
    k.tube(path(11,t=>mask(t,s)),.056,k.coat(C.brass),{n:5});
    const brow=path(8,t=>U(s*(.088+.551*t),1.25+.15*t-.083*sin(PI*t),.731-.196*t*t));
    k.tube(brow,t=>.026+.096*sin(t*PI),k.paint('metal',C.ink));
    const tear=path(6,t=>U(.361*s,.685+.49*t,.627+.084*t));
    k.tube(tear,.032,k.coat(C.brass),{n:5});
    stud(k,tear[0],.056,k.paint('glow',C.honey));
    k.tube(path(9,t=>U(s*(.11+.59*t),1.68+.189*sin(PI*t),.709-.169*t*t)),.064,k.coat(C.brass));
  }
  k.tube([U(0,1.57,.708),U(0,1.12,.8),U(0,.976,.845)],t=>.063+.074*t,k.coat(C.chalk));
  k.tube(path(8,t=>U(.521*(t-.5),.762-.074*sin(PI*t),.687+.051*sin(PI*t))),
    t=>.014+.031*sin(PI*t),k.paint('metal',C.ink),{n:6});
  k.tube(path(8,t=>U(.365*(t-.5),.679-.077*sin(PI*t),.695+.047*sin(PI*t))),
    t=>.013+.037*sin(PI*t),k.coat(C.chalk),{n:6});
  stud(k,U(0,1.86,.74),.121,k.paint('glow',C.amber));
  k.tube([U(-.637,2.18,.47),U(0,2.27,.74),U(.637,2.18,.47)],.082,k.coat(C.bronze));
}
