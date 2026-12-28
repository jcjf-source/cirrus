// A stolen halo cut into a pair of recurved limbs. +X faces the target,
// +Y runs up the grip. Keep the moving string separate from the metal.
import { T, clamp, cyl, damp, glowMat, lerp } from './gfx.js';
import { Chasing, bone, finishGeometry, gilt, ink, leather, rim } from './chasing.js';
import { shaft } from './arrow_view.js';
import { hookHead } from './chain_view.js';

const shapes = [
  // core, fittings, inlay, limb breadth, back sweep and upper horn
  [0x254448, gilt, 0xffd26d, 1, 1, .07],
  [0x27213e, 0xf6cd89, 0xffe594, .82, 1.15, .106],
  [0x43202d, 0xc88254, 0xff8664, .92, .98, .064],
  [0x42291a, 0xffd075, 0xfff8bc, .92, 1.14, .142],
  [0x251623, 0xb47150, 0xff7157, 1.43, .89, .13],
  [0x18294b, 0xb6dcff, 0x85faff, 1.1, 1.18, .1],
  [0x292637, 0xedae64, 0xfe783e, 1.18, 1.02, .087],
];
const brace = .253, tip = 1.01, shotLength = .96;
const catalogue = new Map();

function carve(base, rarity) {
  const key = base+'_'+rarity;
  if (catalogue.has(key)) return catalogue.get(key);
  const [shade, trim, light, width, sweep, horn] = shapes[base] ?? shapes[0];
  const inset = [light, 0x6cfff0, 0xe3b6ff, 0xffc773][rarity];
  const wood = new Chasing(), gold = new Chasing();
  wood.wrap(0,.27,.038,.033,leather,.2);
  for (let i=-4;i<=4;i++) wood.wrap(i*.027,.006,.041,.037,i%2 ? ink:trim);
  for(const y of [-1,1]) {
    const p=(x,h,z=0)=>[x,y*h,z];
    const hornRoot=p(-brace,tip);
    // Centre line, half-widths and thickness. The inner edge has a
    // fine luminous wire, the outer edge a wider solid metal binding.
    const path=[
      [0,.115,.035,.031],[.028,.179,.062,.047],[.067,.255,.05,.041],
      [.087*sweep,.352,.045,.035],[.084*sweep,.435,.049,.032],
      [.058*sweep,.539,.046,.031],[.004,.642,.042,.026],
      [-.069*sweep,.736,.036,.024],[-.162*sweep,.824,.029,.02],
      [-.234,.904,.021,.017],[-brace,tip,.013,.012],[-brace+horn,tip+.09,.001,.001],
    ];
    const edge=(s,z=0)=>path.map(([x,h,w,d])=>p(x+s*width*w,h,z*d));
    const inside=edge(-1),outside=edge(1);
    const mesh=new T.BufferGeometry(), coords=[], faces=[];
    path.forEach(([x,h,w,d],i)=>{
      for(const a of [0,1,2,3,4,5,6,7]) {
        const t=Math.PI*a*.25;
        coords.push(...p(x+w*Math.cos(t)*width,h,d*Math.sin(t)));
        if (!i) continue;
        const k=i*8+a,l=i*8+(a+1)%8;
        if (y>0) faces.push(k-8,k,l-8,l-8,k,l);
        else faces.push(k-8,l-8,k,l-8,l,k);
      }
    });
    mesh.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    mesh.setIndex(faces);
    mesh.computeVertexNormals();
    wood.shape(mesh,[ink,shade],{},.83);
    wood.seam(outside,.0125,trim);
    wood.seam(inside,.012,trim);
    gold.seam(edge(-1.19).slice(1,-1),.008,inset);
    for(const z of [-1,1]) {
      wood.seam(edge(.05,z).slice(1,-2),.006,trim);
      wood.plume(p(.025,.15,.038*z),p(.088,.395,.04*z),.045,.018,trim,1);
      wood.plume(p(.043,.183,.057*z),p(.085,.334,.055*z),.024,.01,shade,.8);
      gold.ball(p(.055,.238,.069*z),[.012,.04,.006],inset);
    }
    wood.ball(p(.006,.136),[.061,.026,.047],trim,undefined,.95);
    // Openwork at the riser. Vary the outline as well as the colour.
    wood.seam([p(.076,.2),p(.167,.317),p(.161,.476),p(.079,.598),p(-.096,.785)],.014,trim);
    wood.plume(p(.099,.214),p(.174,.388),.032,.025,trim,1);
    if(base===1 || base===5) {
      wood.seam([p(.122,.292),p(.219,.399),p(.2,.576),p(.009,.796),p(-.211,.929)],.014,bone);
      wood.plume(p(.193,.525),p(.099,.718),.042,.025,trim,1);
      gold.plume(p(.185,.57),p(.105,.713),.012,.028,inset);
    }
    if(base===2 || base===4) for(let i=0;i<4;i++) {
      const [x,h]=path[i+3];
      wood.plume(p(x+.043,h),p(x+(base===4?.205:.145)-i*.018,h+.114),.032,.027,[ink,trim],1);
    }
    if(base===3 || base===6) for(let i=0;i<3;i++) {
      const h=.268+i*.145;
      wood.tube(p(.163,h),.047,.012,trim);
      gold.plume(p(.166,h-.035),p(.165,h+.041),.02,.013,inset);
    }
    if (base===6) for(let i=0;i<5;i++) wood.tube(p(-.172-.018*i,.766+.031*i),.024,.008,trim,[0,i%2*1.36,0]);
    wood.plume(p(-.235,.894),p(-brace+horn,1.104),.026,.019,trim,1);
    wood.plume(hornRoot,p(-.3,1.079),.018,.016,bone,.78);
    gold.ball(hornRoot,[.021,.018,.018],inset);
  }
  const solid=finishGeometry(wood.build(),wood.finish), glow=gold.build();
  const skin = {solid,glow,inset};
  catalogue.set(key,skin);
  return skin;
}

const up = new T.Vector3(0,1,0);
const start = new T.Vector3(), end = new T.Vector3(), right = new T.Vector3(), pole = new T.Vector3();
const xAxis = new T.Vector3(), yAxis = new T.Vector3(), zAxis = new T.Vector3();
const frame = new T.Matrix4(), bowRoll = new T.Quaternion(), forward = new T.Quaternion();
let cord, arrow, hook;
function string(h, pull=brace, show=false) {
  const {nocked,cords}=h;
  const off=show?.082:0;
  for (const [i,m] of cords.entries()) {
    start.set(-pull,off,0);
    end.set(-brace,i?tip:-tip,0);
    m.position.lerpVectors(start,end,.5);
    end.sub(start);
    m.scale.y=end.length();
    m.quaternion.setFromUnitVectors(up,end.normalize());
  }
  nocked.visible=!!show;
  if (show) nocked.position.set(shotLength-pull,off,0);
}

export function equipBow(h,base,rarity) {
  const key=base+'_'+rarity;
  if(h.held===key) return;
  h.held=key;
  const {solid,glow,inset}=carve(base,rarity);
  const body=new T.Mesh(solid,h.chrome??h.bladeMat);
  const edge=new T.Mesh(glow,(h.edgeMat??=glowMat(1.32)));
  const far=new T.Mesh(solid,h.bladeSil);
  far.userData.sil=1;
  far.renderOrder=1;
  body.castShadow=true;
  body.renderOrder=edge.renderOrder=2;
  body.add(far);
  const lit=(h.wireMat??=new T.MeshBasicMaterial({color:0xffe6ae}));
  cord??=cyl(.0055,.0055,1,5);
  arrow??=shaft();
  h.cords=[new T.Mesh(cord,lit),new T.Mesh(cord,lit)];
  h.nocked=new T.Mesh(arrow,h.edgeMat);
  h.nocked.scale.set(.28,shotLength/1.33,.28);
  h.nocked.rotation.z=-Math.PI*.5;
  hook??=hookHead();
  h.barb=new T.Mesh(hook,h.edgeMat);
  h.barb.scale.set(2.15,.68,2.15);
  h.barb.visible=false;
  h.nocked.add(h.barb);
  h.hung=[];
  h.edge=inset;
  h.smoke=false;
  string(h);
  h.sword.clear();
  h.sword.add(body,edge,...h.cords,h.nocked);
  h.bladeMat.userData.u.uVein.value.set(inset);
}

const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};

// The bow is in the left hand. The right hand follows the nock up to
// release, then snaps back past the cheek while the string springs home.
export function poseBow(h,dt,t,spd,over,view) {
  const bow=h.sword, a=view?null:h.bowAction, run=Math.sin(t*11)*spd;
  const u=a?a.t/a.dur:0, at=a?.at||.5, draw=a && a.id!=='leap' && a.id!=='fissure';
  const pulling=draw && !a.fired;
  const wind=smooth((u/at+(a?.hold||0)*1.3)*1.08);
  const loose=smooth((u-at)*14);
  const lift=draw ? smooth(u/at*1.75)*(1-smooth((u-.72)/.28)):0;
  const reach=a?.id==='fissure' ? Math.sin(Math.PI*clamp(u,0,1)) : 0;
  const grappling=a?.hook ? Math.sin(Math.PI*clamp(u,0,1)) : 0;
  const sweep=a?.technique==='reaper' ? Math.sin(2*Math.PI*u)*reach : 0;
  h.aimBow=view?0:damp(h.aimBow||0,lift,32,dt);
  const raised=h.aimBow;
  const drawPower=lerp(brace,.85,wind), pull=lerp(drawPower,brace,loose);
  const pitch=a?.id==='night' ? .56 : a?.id==='chain' ? -.22 : -.012;
  const lean=.14+spd*.38+Math.sin(over*.5)*.74;
  if(view) {
    h.torso.rotation.set(-.046,-.28,-.051,'YXZ');
    h.head.rotation.set(.071,.015,.012,'YXZ');
  } else {
    const turn=1.14;
    h.torso.rotation.y=lerp(h.torso.rotation.y-.13+reach*.43+sweep*.59,-turn-h.hips.rotation.y,raised);
    h.torso.rotation.x=lerp(h.torso.rotation.x+grappling*.42,.055-pitch*.38,raised);
    h.torso.rotation.z=lerp(h.torso.rotation.z+grappling*.15,-.04,raised);
    h.head.rotation.y=lerp(h.head.rotation.y+.11-reach*.3,turn-.12,raised);
    h.head.rotation.x=lerp(h.head.rotation.x,.036-pitch*.58,raised);
  }
  // Build forward and up in chest space. Canting the grip rolls the
  // limbs around the arrow itself, keeping both string ends attached.
  xAxis.set(Math.cos(.43)*Math.cos(pitch),Math.sin(pitch),Math.sin(.43)*Math.cos(pitch));
  zAxis.crossVectors(xAxis,up).normalize();
  yAxis.crossVectors(zAxis,xAxis);
  forward.setFromRotationMatrix(frame.makeBasis(xAxis,yAxis,zAxis));
  bowRoll.setFromAxisAngle(xAxis,a?.id==='whirl' ? 1.22 : .24);
  forward.premultiply(bowRoll);
  bow.rotation.set(view ? .055 : lean, view === 'side' ? -1.14 : view ? -.18 : -.51, view ? -.076 : -.34-.17*spd, 'YXZ');
  bow.quaternion.slerp(forward,raised);
  right.set(-.138,.526,.166).addScaledVector(xAxis,(.85-drawPower)*.38);
  end.copy(right).addScaledVector(xAxis,drawPower);
  if(view) bow.position.set(.558,-.026,.201);
  else bow.position.set(.495+spd*.07-.14*grappling,.047+spd*.127+h.breath+.2*sweep,.266-.121*run-.23*reach+.38*grappling);
  bow.position.lerp(end,raised);
  yAxis.copy(up).applyQuaternion(bow.quaternion);
  h.arm('L',bow.position,bow.position,1,pole.set(.52,-.62,-.43),yAxis);
  const latch=pulling && raised>.08;
  h.barb.visible=!!(latch && (a.technique==='harpoon' || a.technique==='dragnet'));
  string(h,pull,latch);
  start.set(-.359-reach*.11,-.058+spd*.14+run*.106+reach*.54,.125+run*.21+reach*.417);
  end.set(-drawPower-loose*.126,.076,0).applyQuaternion(bow.quaternion).add(bow.position);
  start.lerp(end,raised);
  // Keep the elbow behind the string, level with the shooting shoulder.
  h.arm('R',start,start,raised,pole.set(-.5-.5*raised,-.57+.62*raised,-.9+raised),yAxis);
}
