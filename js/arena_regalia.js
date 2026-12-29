// Work in the same bind frames as the painted plate. The pieces are small
// enough to cast with the old helmet and breastplate in their existing draws.
// Keep the lower edge of the brow above the visor, whatever sits underneath.
import { T } from './gfx.js';
import { jointGeometry, ink, bone } from './chasing.js';
import { PATH_REGALIA } from './regalia.js';

const sides = [-1, 1];
const facets = new T.OctahedronGeometry(1);
const glass = (g, p, r, c, a=0) => g.shape(facets, c, {p, s:r, r:[0,0,a]}, .3);
const bronze = 0x87502a;
const brow = (g, metal, lining) => {
  for (const s of sides) {
    g.plume([0,.133,.199], [s*.167,.165,.023], .036,.019,lining,.09);
    g.seam([[0,.109,.197],[s*.081,.128,.164],[s*.148,.134,.071]],.009,metal,1,5);
  }
};
function brooch(g, p, r, metal, jewel) {
  g.tube(p,r,.009,metal,undefined,.92,12);
  glass(g,p,[r,r*1.16,r*.69],jewel);
}

// A crenellated diadem rising between the horns. The seven rays around
// the breastplate are the seven lions of the gate.
function sunkeep(head, chest, {trim,vein}) {
  brow(head,trim,bronze);
  for (let i=-2; i<=2; i++) {
    const x=i*.053, y=.124+Math.abs(i)*.012, z=.171-i*i*.016;
    const h=[.247,.184,.14][Math.abs(i)];
    head.plume([x,y,z],[x*1.37,y+h,z-.037],.042,.017,[bronze,trim],.87);
    head.plume([x,y+.027,z+.014],[x*1.32,y+h-.03,z-.014],.021,.009,[0x923003,vein],.32);
    head.plate([x*1.23,y+h*.57,z-.012],[.06,.021,.043],trim,[0,x*5,-x*2]);
  }
  brooch(head,[0,.139,.202],.031,trim,0xff9820);
  const p=[0,.43,.218];
  for (let i=-3;i<=3;i++) {
    const a=i*.72;
    chest.plume(p,[.156*Math.sin(a),.435+.141*Math.cos(a),.188],.024,.019,[bronze,trim],.88);
  }
  chest.plume([0,.46,.212],[0,.27,.216],.075,.022,bronze,.85);
  brooch(chest,[0,.422,.243],.055,trim,vein);
}

// A sapper wears a single swept red horsehair crest, bound in iron.
// Three bars across the sash show the direction of the lance.
function breach(head, chest, {trim,vein}) {
  const red=0xcb3413;
  brow(head,trim,0x35303b);
  for (let i=0;i<8;i++) {
    const f=i/7, a=f*1.69, y=.155+.087*Math.sin(a);
    const z=.137-.275*f;
    head.plume([0,y,z],[0,.376-.17*f*f,z-.04-.13*f],.066,.043,[0x4d0914,i%2?vein:red],.08);
  }
  for (const s of sides) {
    head.seam([[s*.043,.155,.165],[s*.039,.245,.057],[s*.04,.237,-.091],[s*.049,.17,-.162]],.017,trim,1,7);
    head.plume([s*.05,.138,.166],[0,.032,.201],.023,.018,trim,.93);
  }
  glass(head,[0,.143,.192],[.031,.063,.022],vein);
  const shoulder=[-.157,.525,.17], hip=[.164,.152,.126];
  const mid=[0,.352,.24];
  for (const d of [-1,1]) {
    const edge=([x,y,z])=>[x+.04*d,y+.037*d,z];
    chest.seam([edge(shoulder),edge(mid),edge(hip)],.009,trim,.9,7);
  }
  chest.plume(shoulder,[.065,.28,.238],.072,.024,red,.11);
  chest.plume(hip,[-.072,.43,.231],.064,.024,0x8e1d17,.14);
  for (const d of [-1,0,1]) chest.stick([-.048+.03*d,.315-.032*d,.245],
    [.043+.03*d,.399-.032*d,.24],.012,trim,.012,.94,5);
}

// Petals are cut on the bias. A second ring of facets catches the light
// from the side when the helm turns.
function rose(g, [x,y,z], r, trim, vein) {
  for (let i=0;i<6;i++) {
    const a=i*Math.PI/3, dx=Math.sin(a), dy=Math.cos(a);
    g.plume([x,y,z],[x+r*dx,y+r*dy,z+.013],r*.325,.016,[0x510c25,vein],.18);
    glass(g,[x+r*.62*dx,y+r*.62*dy,z+.014],[r*.22,r*.39,.018],i%2?0xfc5683:0xbc153d,-a);
  }
  glass(g,[x,y,z+.022],[r*.27,r*.31,.024],trim);
}
function roseglass(head, chest, {trim,vein}) {
  brow(head,trim,0x5e0a25);
  rose(head,[0,.24,.174],.107,trim,vein);
  for (const s of sides) {
    head.seam([[s*.038,.16,.168],[s*.144,.172,.079],[s*.195,.233,.017],[s*.198,.31,-.021]],.012,trim,1,7);
    head.plume([s*.132,.158,.097],[s*.264,.233,.022],.044,.021,[0x600829,0xff4979],.3);
    head.plume([s*.142,.182,.112],[s*.223,.32,-.004],.038,.022,[0x670720,0xe83062],.3);
    chest.seam([[0,.373,.236],[s*.125,.458,.194],[s*.192,.557,.125]],.014,trim,.9,6);
    chest.plume([s*.052,.396,.222],[s*.171,.395,.195],.032,.026,[0x4e0c28,vein],.33);
    chest.plume([s*.128,.473,.18],[s*.118,.548,.201],.025,.013,trim,.84);
  }
  rose(chest,[0,.39,.24],.104,trim,vein);
  glass(chest,[0,.282,.242],[.021,.04,.015],0xf62351);
}


// Ivory shuttles, one warp drawn tight across the crown, and a second
// lacing held by a garnet over the sternum.
function loom(head, chest, {trim,vein}) {
  const knot = 0xb40730;
  brow(head,bone,knot);
  for (const s of sides) {
    const top=[s*.197,.34,.006];
    head.stick([s*.119,.092,.114],top,.019,bone,.011,.58,6);
    head.plume([s*.122,.113,.114],[s*.216,.369,-.015],.035,.028,[0x935335,trim],.63);
    head.plume([s*.131,.139,.122],[s*.226,.18,.032],.026,.015,bone,.51);
    head.seam([top,[0,.165,.192],[-s*.158,.215,.094]],.008,vein,.05,5);
    glass(head,top,[.021,.038,.024],bone);
    chest.plume([s*.134,.512,.167],[-s*.12,.268,.197],.03,.022,[0xd7ab84,bone],.52);
    chest.seam([[s*.152,.516,.169],[-s*.014,.411,.249],[s*.113,.298,.218]],.012,knot,.07,6);
    chest.seam([[s*.14,.298,.178],[-s*.005,.347,.256],[s*.161,.494,.167]],.008,vein,.08,6);
  }
  brooch(head,[0,.156,.202],.029,trim,knot);
  brooch(chest,[0,.388,.251],.043,trim,vein);
}

// A crescent milled to a knife edge along both arcs. The faceted ridge
// makes the two tips readable against a bright sky as well as dark cloth.
function crescent(g, x, y, z, sign, r, metal) {
  const points=[], triangles=[], steps=10;
  for (let i=0; i<=steps; i++) {
    const a=(i/steps-.5)*Math.PI, c=Math.cos(a);
    const px=x+sign*r*c, py=y+r*Math.sin(a);
    for (const [w,d] of [[0,0],[.19,.14],[.46,0],[.19,-.14]])
      points.push(px-sign*r*w*c,py,z+d*r*c);
    if (!i) continue;
    for (let k=0;k<4;k++) {
      const u=(i-1)*4+k, v=(i-1)*4+(k+1)%4;
      if (i>1) triangles.push(u,v,u+4);
      if (i<steps) triangles.push(u+4,v,v+4);
    }
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(points,3));
  shape.setIndex(sign<0?triangles:triangles.reverse());
  g.shape(shape,[0x6486b2,metal],{flat:true},.88);
}
function parallax(head, chest, {trim,vein}) {
  brow(head,trim,0x223454);
  for (const s of sides) {
    head.plume([s*.1,.12,.039],[s*.191,.172,-.022],.066,.04,ink,.84);
    crescent(head,s*.085,.169,-.017,s,.196,trim);
    glass(head,[s*.205,.174,.029],[.026,.054,.029],vein);
    chest.seam([[s*.016,.375,.229],[s*.143,.463,.188],[s*.171,.56,.122]],.011,trim,.9,6);
    crescent(chest,s*.012,.394,.24,s,.115,trim);
  }
  glass(head,[0,.15,.197],[.026,.066,.018],0x42c9ff);
  brooch(chest,[0,.392,.245],.046,trim,0x2174d2);
}

// The ferryman's lanterns hang from bronze yokes over each clavicle.
// Swept fins reach past the old iron horns.
function wake(head, chest, {trim,vein}) {
  const salt=0x27766c, copper=0xd7ae64;
  brow(head,trim,salt);
  for (const s of sides) {
    for (let i=0;i<3;i++) {
      const a=[s*.125,.069+i*.026,.092], b=[s*(.253+i*.022),.076+i*.084,-.132];
      head.plume(a,b,.05,.028,[0x092e38,i===2?vein:0x449185],.38);
      head.stick([a[0],a[1]+.027,a[2]],b,.009,i===2?copper:trim,.004,.9,5);
    }
    const x=s*.129;
    chest.seam([[0,.396,.222],[x,.491,.213],[s*.173,.566,.142]],.013,copper,.75,7);
    for (const f of [-1,1]) {
      const y=.403+f*.067;
      chest.stick([x,y,.207],[x,y-f*.026,.207],.019,copper,.053,.94,6);
      chest.stick([x+f*.042,.452,.219],[x+f*.042,.352,.219],.006,bronze,.006,.89,5);
    }
    glass(chest,[x,.404,.223],[.056,.07,.048],vein);
    glass(chest,[x,.312,.211],[.014,.032,.014],copper);
  }
  head.plume([0,.122,.165],[0,.327,.116],.067,.028,[salt,vein],.42);
  brooch(head,[0,.152,.192],.033,copper,vein);
  glass(chest,[0,.39,.227],[.029,.064,.033],trim);
}

const fittings = { sunkeep, breach, roseglass, loom, parallax, wake };
const casts = new Map();
export function arenaRegalia(id) {
  if (!Object.hasOwn(fittings,id)) return null;
  if (!casts.has(id)) {
    const g=jointGeometry({},joint=>fittings[id](joint('head'),joint('torso'),PATH_REGALIA[id]));
    // Like the packed armour parts this is a shared source, never uploaded.
    g.setIndex(new T.Uint16BufferAttribute(Uint16Array.from({length:g.attributes.position.count},(_,i)=>i),1));
    casts.set(id,g);
  }
  return casts.get(id);
}
