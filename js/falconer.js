// The court falconer's harness. Assemble the parts on the same skeleton as the
// other fighters so hits, locomotion, cloth and fitting-room lighting carry over.
import { Geo, T } from './gfx.js';
import { BONES, FRAMES } from './herorig.js';
import { REGALIA } from './regalia.js';
import { Chasing, bone, contour, finishGeometry, gilt, ink, leather, rim } from './chasing.js';

const moss = 0x256055, dark = 0x142427, jade = 0x69f9d1, bronze = 0x946239;
const ordinary = [
  { dark:0x081920, light:moss, trim:0xc28b4c, vein:jade },
  { dark:0x07212e, light:0x338788, trim:gilt, vein:jade },
  { dark:0x1f163d, light:0x545090, trim:0xf2c368, vein:0x9ff3fc },
];
const colours = [...ordinary, ...Object.values(REGALIA).map(({cape,trim,vein}) => ({...cape,trim,vein}))];
const V = v => new T.Vector3(...v);
const jewel = (g, p, r, gem) => {
  g.tube(p, r, .005, rim);
  g.ball(p, [r*.88,r*.88,r*.49], gem, undefined, .57);
};

// Hood folds meet in a high swept crown. The front opening is a pointed
// arch, rather than a sphere through which we poke a face.
function hood(g, tier) {
  const { light, trim, vein } = colours[tier];
  const hem = [[-.15,-.135,.083],[-.154,.01,.105],[-.128,.108,.14],[-.076,.159,.157],[0,.206,.16],
    [.076,.159,.157],[.128,.108,.14],[.154,.01,.105],[.15,-.135,.083]];
  g.shape(contour([[-.155,.172,.157,-.024],[-.044,.168,.16,-.021],[.075,.159,.163,-.021],
    [.159,.137,.141,-.046],[.216,.092,.092,-.092],[.24,.03,.035,-.17],[.22,.002,.002,-.237]], 18,
    (p,t) => { p[2] -= Math.pow(Math.max(0,Math.cos(t)),4)*.045; }), [ink, light]);
  g.ball([0,.006,.044],[.145,.172,.12],0x100f17);
  g.seam(hem,.025,[dark,light]);
  g.seam(hem.map(([x,y,z])=>[x,y,z+.021]),.007,trim);
  g.seam([[0,.202,.16],[0,.217,.069],[0,.235,-.033],[0,.241,-.127],[0,.218,-.221]],.006,trim);
  for (const side of [-1,1]) {
    const P = (x,y,z) => [x*side,y,z];
    // Swooping cheek plates leave a long, dark slit for the eyes.
    g.plume(P(.009,.055,.169), P(.144,.113,.134),.05,.026,bone,.36,side*.15);
    g.plume(P(.105,.071,.147), P(.106,-.091,.119),.042,.019,[0xaf864b,bone],.45);
    g.plume(P(.019,.006,.164), P(.117,.026,.139),.024,.018,bone,.36);
    g.plume(P(.019,.021,.199), P(.123,.063,.149),.018,.014,ink);
    g.plume(P(.03,.026,.209), P(.103,.053,.177),.007,.011,vein,.35);
    g.seam([P(.038,.078,.193),P(.088,.104,.176),P(.139,.122,.147)],.005,rim);
    g.plume(P(.108,.01,.15), P(.052,-.087,.173),.019,.013,trim,1);
    if (tier) {
      g.plume(P(.117,.074,.128), P(.2,.193,-.117), .043,.022,trim,.85);
      g.plume(P(.127,.055,.127), P(.207,.107,-.103), .025,.012,bone,.55);
      if (tier>=2) g.plume(P(.136,.072,.132),P(.198,.28,-.195),.042,.021,[trim,bone],.76);
    }
  }
  g.shape(contour([[-.098,.002,.003,.207],[-.06,.019,.017,.218],
    [.006,.047,.05,.196],[.086,.038,.034,.174],[.137,.001,.001,.158]],6),[bronze,bone],{flat:true},.6);
  g.seam([[0,.118,.18],[0,.062,.211],[0,.003,.246],[0,-.053,.237],[0,-.098,.207]],.004,rim);
  g.plume([0,.192,.178],[0,.096,.19],.024,.013,trim,1);
  jewel(g,[0,.137,.194],.012,vein);
}

// The quiver points away from the hood. Three distinct flights make the
// weapon legible even looking down on the back of the character.
function quiver(g, trim) {
  const pt = (t, dx=0, dz=0) => [-.17+.5*t+dx,.005+.645*t,-.239+dz];
  g.stick(pt(0),pt(1),.069,[ink,leather],.095,.18,12);
  for (const n of [0,.13,.78,.91,.99])
    g.stick(pt(n),pt(n+.03),.074+.026*n,n===.78 ? leather:trim,.074+.026*n,.83,12);
  g.seam([pt(.05,0,-.073),pt(.44,0,-.088),pt(.99,0,-.097)],.009,trim);
  for(const k of [-1,0,1]) {
    const t = 1.416 - .071*k - .029*k*k;
    const p = (r,x=0,z=0) => pt(r,k*(r-.88)*.3+x,k*(1.18-r)*.11+z);
    g.stick(p(.92),p(t),.012,0x9e6243,.01,.25);
    for(const side of [-1,1]) {
      g.plume(p(t-.246),p(t,side*.026),.023,.014,[trim,bone],.18);
      g.plume(p(t-.246),p(t,0,side*.026),.01,.021,[0xb1977b,0xfffce7],.15);
    }
    g.stick(p(t-.04),p(t+.01),.014,bone);
  }
}

function doublet(g, tier) {
  const { dark:shade, light, trim, vein } = colours[tier];
  g.shape(contour([[-.1,.187,.14],[.069,.168,.127],[.18,.178,.134],[.34,.238,.148],
    [.435,.261,.158],[.512,.244,.123],[.581,.109,.109],[.637,.088,.085]],18),[shade,light]);
  g.wrap(.08,.122,.184,.142,leather,.11);
  for(const y of [.019,.136]) g.wrap(y,.012,.187,.145,trim);
  g.plate([0,.081,.144],[.093,.08,.023],trim,[0,0,Math.PI/4]);
  g.plate([0,.081,.158],[.065,.058,.013],ink,[0,0,Math.PI/4]);
  jewel(g,[0,.081,.171],.018,vein);
  g.ball([-.186,.029,.066],[.071,.097,.065],leather);
  g.plate([-.194,.042,.123],[.085,.063,.012],bronze,[0,-.32,.05]);
  for(const s of [-1,1]) {
    const P = (x,y,z) => [s*x,y,z];
    g.seam([P(.171,.149,.043),P(.1,.268,.13),P(.105,.374,.152),P(.178,.483,.109)],.011,trim);
    g.seam([P(.078,.145,.128),P(.07,.287,.146),P(.089,.402,.155)],.023,leather,.2);
    if(tier) for (let j=0; j<(tier===1 ? 2:4);j++) {
      g.plume(P(.037,.333+j*.021,.169),P(.237,.389+j*.041,.091),.039,.022,j%2?trim:shade,.76);
    }
  }
  // Broad baldrick and fine stitching.
  const strap = [[-.175,.12,.09],[-.112,.181,.143],[.009,.302,.177],[.14,.45,.161],[.2,.531,.091],[.215,.55,-.072],[.196,.503,-.211]];
  g.seam(strap,.037,leather,.18);
  for (const side of [-1,1]) g.seam(strap.map(([x,y,z])=>[x+side*.016,y-side*.015,z+.03]),.0038,trim);
  for (let j=0;j<3;j++) g.plate([-.071+j*.024,.224+j*.024,.193+j*.009],[.014,.081,.01],trim,[0,0,Math.PI/4]);
  // Folded cowl with a single clasp.
  for(let i=0;i<3;i++) g.shape(contour([[.464+.045*i,.276-i*.037,.177-i*.013],
    [.516+.044*i,.243-i*.036,.192-i*.014],[.564+.038*i,.184-i*.027,.153-i*.021]],20,
    (p,t)=> {p[1]-=.112*Math.max(0,Math.cos(t-.24))**4; p[1]+=.021*Math.cos(3*t+i);}), [shade, i===1?dark:light]);
  g.seam([[-.218,.517,.075],[-.151,.472,.151],[-.05,.42,.179],[.055,.342,.182],[.193,.466,.13]],.009,trim);
  g.tube([-.161,.469,.169],.052,.009,trim);
  jewel(g,[-.161,.469,.174],.031,vein);
  quiver(g,trim);
}

function shoulder(g, left, tier) {
  const {dark:shade,light,trim}=colours[tier];
  g.ball([0,-.023,0],[.126,.12,.131],shade);
  if(left) {
    g.wrap(-.078,.045,.128,.137,trim);
    g.wrap(-.081,.025,.131,.14,leather,.24);
    return;
  }
  // Overlapping flights on one shoulder, with the longer vanes below.
  for(let row=0;row<3;row++) for (let j=0;j<7;j++) {
    const ang=(j-3)*.52 + (row%2)*.18, x=-Math.cos(ang),z=Math.sin(ang);
    const length=.218-.049*row+.017*Math.sin(j*23);
    const n=.14-.05*row;
    const a=[x*n*.73,.021+row*.046,z*n],b=[x*(.179+.01*row),-length,z*.18];
    const c=row===2&&tier>=2 ? trim : [0x171727,0x213340,0x2c4650][row];
    g.plume(a,b,.058,.032,[ink,c],.44,ang+1.47);
    g.stick(a,[b[0]+x*.012,b[1]+.036,b[2]+z*.012],.008,row===2?trim:light,.002,.76,4);
  }
  g.ball([-.028,.068,0],[.12,.05,.125],trim,undefined,.86);
  g.ball([-.018,.084,0],[.1,.04,.11],shade);
}
function arms(joint, side, tier, coat) {
  const {dark:shade,light,trim,vein}=colours[tier];
  shoulder(joint('sh'+side), side==='L',coat);
  const top=joint('ua'+side), lower=joint('la'+side), glove=joint('ha'+side);
  top.shape(contour([[-.37,.049,.055],[-.3,.081,.079],[-.218,.087,.093],[-.141,.101,.093],
    [-.04,.105,.105],[.021,.089,.097]],12), [shade,light]);
  top.wrap(-.19,.056,.098,.1,leather,.17);
  top.wrap(-.181,.011,.1,.101,trim);
  lower.shape(contour([[-.319,.052,.054],[-.244,.064,.066],[-.128,.079,.085],[-.05,.08,.081],[.024,.064,.068]],12),[leather,shade],{},.22);
  for(const y of [-.245,-.19,-.091,-.048]) lower.wrap(y,.017,.091+y*.086,.094+y*.086,trim);
  for (const s of [-1,1]) {
    lower.plume([s*.067,-.235,.022],[s*.08,-.036,.015],.043,.027,tier?trim:bronze,.92,Math.PI*.5);
    if (tier>=2) lower.plume([s*.071,-.237,.022],[s*.113,.04,.011],.024,.017,vein,.65,Math.PI*.5);
  }
  glove.ball([0,0,-.031],[.06,.076,.067],leather);
  for(let i=0;i<4;i++) glove.ball([0,i*.03-.048,.014],[.056,.018,.04],i===3?bronze:ink);
  glove.ball([side==='L'?.04:-.04,.039,.012],[.033,.033,.054],leather,[.21,.28,0]);
}
function boots(joint,side,tier) {
  const {dark:shade,light,trim}=colours[tier];
  const thigh=joint('th'+side),shin=joint('sn'+side),foot=joint('ft'+side);
  thigh.shape(contour([[-.536,.07,.074],[-.444,.081,.096],[-.227,.106,.115],[-.074,.116,.131],[.05,.11,.12]],12),[leather,ink]);
  thigh.wrap(-.358,.068,.103,.106,leather,.23);
  thigh.wrap(-.334,.012,.105,.109,trim);
  shin.shape(contour([[-.504,.058,.068],[-.39,.071,.067],[-.17,.097,.091,-.018],[-.063,.09,.083],[.021,.079,.078]],12),[ink,shade],{},.44);
  shin.ball([0,-.028,.068],[.084,.105,.044],tier ? trim:bronze,undefined,.84);
  shin.plume([0,.054,.109],[0,-.13,.104],.064,.017,shade,.48);
  shin.plume([0,-.096,.09],[0,-.391,.077],.064,.031,tier ? light:leather,.62);
  for(const y of [-.38,-.324,-.15]) shin.wrap(y,.018,.113+y*.085,.101+y*.065,y===-.324?bronze:trim,1,-.01);
  if(tier>=2) for(const s of [-1,1]) shin.plume([0,-.361,.083],[s*.072,-.07,.081],.026,.019,trim,1);
  foot.shape(contour([[-.083,.085,.16,.066],[-.051,.092,.163,.061],[.015,.081,.117,.025],[.064,.064,.066,-.008]],14),[ink,leather],{},.26);
  foot.wrap(-.063,.017,.094,.164,trim,.79,.061);
  foot.ball([0,-.044,.16],[.081,.047,.082],tier?trim:bronze,undefined,.89);
}

function harness({helm=0,chest=0,gloves=0,boots:shoes=0}, fitting) {
  const geo = new Geo(), finish=[], bones=[], tiers=[], parts=[];
  const joint = name => {
    const part=new Chasing();
    parts.push([BONES[name],part]);
    return part;
  };
  hood(joint('head'),helm);
  doublet(joint('torso'),chest);
  joint('hips').ball([0,-.003,0],[.212,.157,.15],ink);
  for(const side of ['R','L']) {
    arms(joint,side,gloves,chest);
    boots(joint,side,shoes);
  }
  for (const [id,part] of parts) {
    const f=FRAMES[id];
    geo.merge(part,new T.Matrix4().makeBasis(V(f.x),V(f.y),V(f.z)).setPosition(...f.o));
    for(const metal of part.finish) {
      bones.push(id,0,0,0);
      finish.push(metal);
      if (fitting) tiers.push(id===BONES.head ? helm : id<3 ? chest : id<11 ? gloves : shoes);
    }
  }
  const g=finishGeometry(geo.build(),finish);
  const weights=new Uint8Array(bones.length);
  for(let i=0;i<bones.length;i+=4) weights[i]=255;
  g.setAttribute('skinIndex',new T.Uint8BufferAttribute(bones,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true));
  if(fitting) g.setAttribute('finishTier',new T.Uint8BufferAttribute(tiers,1));
  return g;
}

export function fitFalconer(h, look) {
  const {body,far,glow}=h.skins;
  const old=body.geometry;
  if(far.geometry!==old) far.geometry.dispose();
  old.dispose();
  body.geometry=far.geometry=harness(look,h.fitting);
  glow.visible=false;
  const dye=REGALIA[look.set], base=colours[look.chest??0], u=h.mat.userData.u;
  u.uTrim.value.set(dye?.trim??base.trim);
  u.uVein.value.set(dye?.vein??base.vein);
  h.trails=[];
  h.waist.cover('all');
  h.cape.m.visible=true;
  h.cape.hang({len:.85,top:.52,back:-.2,sag:-.2,lie:.17});
  for(const cloth of [h.cape,h.waist]) cloth.dye(dye?.cape??base);
}
