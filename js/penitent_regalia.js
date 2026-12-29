// The six finished habits. All the fittings are sewn or riveted to the
// existing skinned parts. In particular the spires stay below the choir,
// whose free-floating masks are a count of the player's souls.
import { PATH_REGALIA } from './regalia.js';
import { contour, gilt, ink, rim } from './chasing.js';

const sides = [-1, 1], ivory = 0xfff3dd, steel = 0xc4c5df, scarlet = 0xe62241;
const cuts = {
  belfry:    { hood:[0xb38376, ivory], lining:0xffdfbb, drop:.72, crown:dawn },
  wayfarer:  { hood:[0x08122a, 0x136375], lining:0x16314c, drop:.47, crown:rose },
  bloodglass:{ hood:[0x1a091b, 0x660c33], lining:0x270920, drop:.64, crown:shards },
  pyre:      { hood:[0x200c1b, 0x431529], lining:0x211521, drop:.55, crown:coals },
  censure:   { hood:[0x281336, 0x6f497f], lining:0xeedbbe, drop:.73, crown:judge },
  blackmail: { hood:[0x0d0a1e, 0x372742], lining:0x9c1342, drop:.61, crown:courier },
};
for (const [id, suit] of Object.entries(cuts)) {
  const { cape, vein } = PATH_REGALIA[id];
  Object.assign(suit, cape, { vein });
}
export const habitFor = id => Object.hasOwn(cuts, id) ? cuts[id] : null;

// Keep coloured glass, porcelain and sealing wax below the shader's
// threshold for bare metal. Leave the raised settings bright enough to glint.
function gem(g, p, w, h, colour) {
  g.shape(contour([[-h,.002,.002],[-h*.1,w,w*.5],[h*.32,w*.81,w*.48],[h,.002,.002]],4),
    colour,{p,flat:true},.28);
}
function brooch(g, [x,y,z], r, rim, colour) {
  g.stick([x,y,z-.025],[x,y,z],r,rim,r*.88,.8,12);
  g.stick([x,y,z],[x,y,z+.012],r*.73,colour,r*.63,.22,10);
}
function quill(g, a, b, w, colour) {
  g.plume(a,b,w,.017,colour,.13);
  g.stick(a,b,.008,ink,.001,.35);
}

export function headdress(g, c) {
  const { hood, trim, crest, vein } = c;
  const height = crest === 'blackmail' ? .36 : crest === 'wayfarer' ? .207 : .27;
  // Pinch the front pleats away from the face. The wimple trails down
  // the back of the neck, clear of the embroidery on the moving cape.
  g.shape(contour([[-.202,.221,.181,-.046],[-.089,.185,.175,-.043],
    [.039,.162,.173,-.025],[.149,.163,.158,-.032],
    [height*.83,.137,.123,-.044],[height,.052,.054,-.091]],40,(p,a,j) => {
    const fold = 1 + .061*Math.cos(10*a);
    p[0] *= fold;
    p[2] *= fold;
    if (j < 4) p[2] -= Math.max(0,Math.cos(a)-.48) * (j === 3 ? .12 : .37);
  }), hood);
  g.shape(contour([[-.148,.066,.049,.07],[-.096,.116,.059,.09],
    [.037,.118,.066,.089],[.13,.075,.044,.096],[.155,.014,.012,.119]],16),[0x100914,0x06050f]);
  for (const s of sides) {
    const hem = [[s*.176,-.172,.093],[s*.137,-.072,.127],[s*.115,.043,.145],
      [s*.066,.121,.16],[0,.151,.147]];
    g.seam(hem,.015,hood[1],.04);
    g.seam(hem.map(([x,y,z]) => [x+s*.016,y+.004,z+.004]),.007,trim,.4);
    g.ball([s*.043,.011,.157],[.023,.007,.006],[vein,ivory],[0,0,s*.22],.1,6);
    g.seam([[s*.173,-.181,-.166],[s*.151,.014,-.121],[s*.11,.144,-.157],
      [s*.034,height,-.114]],.006,trim,.36);
  }
  c.crown(g,c);
}

// A fan of sunrise rays, with a working bell shape at either temple.
// The open ring leaves sky between the rays and the coif.
function dawn(g, c) {
  const at = (a,r,z) => [r*Math.sin(a),.103+r*Math.cos(a),z];
  g.tube([0,.103,-.115],.232,.014,gilt,undefined,.93,32);
  for (let i=-6; i<=6; i++) {
    const a = i*.245, l = i%2 ? .291 : .338;
    g.plume(at(a,.205,-.105),at(a,l,-.137),i%2 ? .022 : .034,.014,[gilt,c.trim],.86);
  }
  for (const s of sides) {
    g.seam([[0,.131,.165],[s*.105,.17,.13],[s*.188,.153,.072],[s*.222,.108,-.114]],.015,gilt,.95);
    g.plume([s*.092,.155,.125],[s*.15,.285,-.018],.039,.015,[c.light,ivory],.13);
    const x=s*.21;
    g.stick([s*.19,.143,.054],[x,.048,.054],.007,rim);
    g.shape(contour([[-.052,.054,.054],[-.036,.053,.053],[-.016,.034,.034],
      [.03,.027,.027],[.046,.008,.008]],10),[gilt,rim],{p:[x,0,.054]},.92);
    g.ball([x,-.055,.055],[.023,.025,.023],c.vein,undefined,.22,6);
  }
  g.plume([0,.114,.163],[0,.293,.045],.056,.021,gilt,.93);
  gem(g,[0,.172,.17],.028,.043,[0xb33a25,c.vein]);
}

// A broad, turned-up travelling hat. The eight points lie along its roof,
// where the high play camera can see the compass rose.
function rose(g, c) {
  g.shape(contour([[.106,.349,.306],[.133,.359,.32],[.16,.302,.269],
    [.209,.204,.186],[.269,.149,.138],[.316,.042,.04]],32,(p,a,j) => {
    if (j<3) p[1] += Math.sin(a)**2*(.051-.01*j)-.025*Math.cos(a);
  }),[c.dark,c.light],{flat:true},.14);
  const edge=[];
  for(let i=0; i<=32; i++) {
    const a=i*Math.PI/16;
    edge.push([.359*Math.sin(a),.131+.041*Math.sin(a)**2-.025*Math.cos(a),.32*Math.cos(a)]);
  }
  g.seam(edge,.012,c.trim,.4,36);
  for(let i=0; i<8; i++) {
    // Follow the changing slope of the crown. A straight spoke would
    // disappear into the felt halfway down to the brim.
    const a=i*Math.PI/4, short=i%2;
    g.shape(contour([[short ? .235 : .17+.029*Math.sin(a)**2,.001,.002,short ? .201 : .291],
      [.277,.022,.009,.154],[.309,short ? .027 : .042,.013,.09],[.336,.017,.01,.026]],4),
      short ? [c.light,c.vein] : [c.trim,ivory],{r:[0,a,0],flat:true},.31);
  }
  g.wrap(.33,.032,.057,.057,rim,.83);
  g.ball([0,.352,0],[.036,.022,.036],c.vein,undefined,.2,7);
  for (const s of sides) {
    g.seam([[s*.142,.016,.076],[s*.102,-.054,.177],[0,-.072,.19]],.034,c.light,.05);
    g.seam([[s*.168,-.022,.062],[s*.092,-.117,.152],[0,-.136,.165]],.025,c.dark,.08);
  }
  quill(g,[-.161,.205,.055],[-.302,.357,-.148],.043,[c.light,c.trim]);
}

// Three large fracture planes and two smaller ones to either side. The
// colour lives in the stone, with just a sliver of silver along the cut.
function shards(g, c) {
  const ruby=[0x60072c,c.vein];
  for(const s of sides) {
    for (const [x,h,w,z] of [[.326,.238,.047,-.14],[.226,.426,.062,-.098],[.113,.34,.051,.016]]) {
      const root=x*.38, widest=x*.87;
      g.shape(contour([[.045,.004,.01,.013,s*root],[.16,w,.049,z*.4,s*widest],
        [h*.68+.036,w*.83,.041,z*.64,s*widest],[h,.001,.001,z,s*x]],4),ruby,{flat:true},.33);
      const bevel=[s*widest,h*.68+.036,z*.64+.043];
      g.stick([s*widest,.16,z*.4+.05],bevel,.007,c.trim,.006,.33);
      g.stick(bevel,[s*x,h,z],.006,c.trim,.001,.33);
    }
    g.plume([s*.156,.129,.108],[s*.084,-.129,.157],.037,.018,[c.light,c.trim],.36);
    g.plume([s*.156,.121,.111],[s*.208,-.083,.071],.04,.023,ruby,.39);
    g.seam([[0,.129,.165],[s*.113,.165,.128],[s*.191,.183,.025]],.013,c.trim,.45);
    g.plume([s*.11,-.026,.15],[0,-.151,.125],.023,.016,[c.vein,c.trim],.35);
  }
  gem(g,[0,.222,.121],.078,.166,ruby);
  gem(g,[0,.185,.163],.026,.061,[c.vein,ivory]);
}

// Lacquered tongues of flame sweep back from an iron face grille.
function coals(g, c) {
  for (let i=-2;i<=2;i++) {
    const root=.061*i, tip=.444-Math.abs(i)*.062;
    g.shape(contour([[.05,.012,.027,.096,root],
      [.129,.078,.088,.049,root*1.37],[.215,.082,.085,-.049,root*1.89],
      [tip*.74,.049,.064,-.121,root*1.74+.038],
      [tip*.89,.024,.032,-.189,root*2.04-.01],
      [tip,.001,.001,-.27,root*2.15-.054]],6),
      [0x5b1118,i%2 ? c.vein : c.trim],{flat:true},.16);
    g.plume([root,.089,.119],[root*1.75+.034,.307-Math.abs(i)*.033,-.035],
      .05,.038,[c.light,0xffdb55],.2);
  }
  for(const s of sides) {
    g.plume([0,.026,.169],[s*.227,.128,.105],.045,.027,[c.light,c.trim],.77);
    g.seam([[s*.128,.08,.14],[s*.109,-.048,.163],[0,-.152,.123]],.019,0x423140,.78);
    g.plume([s*.114,-.091,.119],[s*.234,.158,.037],.045,.027,[ink,c.light],.44);
  }
  for(let i=-2;i<=2;i++) {
    g.stick([i*.041,-.022,.164],[i*.023,-.136+Math.abs(i)*.024,.145],.014,0x572731,.009,.78);
  }
  g.seam([[-.1,-.001,.143],[0,-.033,.179],[.1,-.001,.143]],.012,c.vein,.28);
}

// The mitre doubles as a greatsword. Two suspended pans hang from its
// guard. The three bright blades reappear on the judicial collar.
function judge(g, c) {
  g.shape(contour([[.104,.169,.173],[.239,.202,.145],[.287,.194,.134],
    [.419,.027,.063],[.431,.006,.019]],8),[c.dark,c.light],{flat:true},.18);
  for(const s of sides) {
    g.seam([[0,.431,0],[s*.168,.296,.073],[s*.166,.166,.072],[s*.114,.093,.112]],
      .014,gilt,.92);
    g.seam([[0,.186,.177],[s*.17,.18,.133],[s*.247,.196,.092],[s*.289,.234,.071]],.019,rim,.9);
    const x=s*.247;
    for (const d of sides) g.stick([x,.194,.092],[x+d*.058,.032,.092],.006,c.trim,.006,.75);
    g.shape(contour([[-.021,.009,.01],[-.009,.042,.034],[.029,.065,.057],
      [.038,.065,.057]],10),[gilt,c.trim],{p:[x,0,.092]},.86);
    g.plume([s*.141,.097,.132],[0,.047,.178],.028,.014,ivory,.23);
  }
  g.plume([0,.405,.083],[0,.052,.198],.052,.019,[c.trim,ivory],.37);
  gem(g,[0,.193,.183],.031,.055,[c.light,c.vein]);
}

// A folded porcelain mask beneath an asymmetric pair of pen feathers.
function courier(g, c) {
  g.shape(contour([[-.043,.222,.155,-.02],[.13,.198,.182,-.016],
    [.229,.159,.164,-.065],[.328,.097,.111,-.132],
    [.389,.013,.028,-.22]],20,(p,a,j)=>{
    if (!j) p[1]-=.159*Math.cos(a+Math.PI);
  }),[ink,c.light]);
  g.shape(contour([[-.151,.008,.009,.182],[-.059,.088,.051,.158],
    [.059,.132,.039,.14],[.104,.084,.022,.112]],8),[0x937b81,ivory],{flat:true},.12);
  for (const s of sides) {
    g.ball([s*.055,.013,.178],[.041,.016,.009],ink,[0,0,s*.37],.07,6);
    g.seam([[0,.076,.184],[s*.123,.143,.126],[s*.195,.102,.016],[s*.158,-.067,-.115]],.014,c.trim,.35);
    g.plume([s*.183,.113,.091],[s*.143,-.165,.138],.039,.022,c.dark,.1);
  }
  g.plume([0,.054,.191],[0,-.139,.221],.028,.02,ivory,.16);
  const p=[.142,.136,.119];
  quill(g,p,[.339,.306,-.162],.052,[c.lining,c.vein]);
  quill(g,p,[.256,.418,-.141],.059,[0xa592a7,ivory]);
  brooch(g,[.146,.135,.14],.051,c.trim,scarlet);
}

// A doubled strip of silk follows the chest from each shoulder to the
// clasp. Keep its edge proud of the pleats when the torso twists.
function facing(g, s, colour, width = .055) {
  g.shape(contour([[.307,.009,.014,.183,s*.009],[.376,width,.021,.188,s*.08],
    [.441,width,.025,.149,s*.131],[.53,width*.74,.031,.102,s*.174]],6),colour,{flat:true},.12);
}
export function gorget(g,c) {
  const { dark, trim, light, vein, lining, crest }=c;
  for (const s of sides) {
    g.seam([[s*.123,.39,.162],[s*.099,.302,.135],[s*.073,.177,.122],
      [s*.093,.092,.119],[s*.157,.019,.101]],.009,trim,.48);
    g.stick([s*.018,.083,.147],[s*.148,.102,.079],.012,trim,.024,.7);
  }
  g.plate([0,.081,.157],[.083,.083,.027],trim,[0,0,.785],.65);
  gem(g,[0,.082,.176],.034,.045,[dark,vein]);
  switch (crest) {
    case 'belfry':
      for (const s of sides) {
        facing(g,s,[light,ivory],.076);
        g.seam([[s*.22,.482,.097],[s*.123,.373,.194],[0,.291,.212]],.013,gilt,.92);
        for(let i=0;i<3;i++) g.plume([s*.026,.295,.182],
          [s*(.064+i*.046),.486-i*.036,.175-i*.013],.021,.011,rim,.86);
      }
      g.shape(contour([[.232,.066,.022,.166],[.256,.046,.019,.169],
        [.307,.029,.014,.192],[.328,.01,.01,.2]],10),[gilt,c.trim],{},.92);
      brooch(g,[0,.324,.215],.038,gilt,vein);
      gem(g,[0,.221,.17],.022,.03,ivory);
      break;
    case 'wayfarer':
      g.wrap(.491,.089,.227,.176,[dark,light],.14,.014,.08);
      g.seam([[.189,.51,.106],[.06,.389,.172],[-.04,.303,.163],
        [-.113,.2,.119],[-.159,.124,.04]],.037,0x633c2d,.13);
      g.tube([0,.339,.201],.076,.011,trim,undefined,.45);
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4, r=i%2 ? .068 : .117;
        g.plume([0,.339,.206],[r*Math.sin(a),.339+r*Math.cos(a),.216],.024,.012,
          i%2 ? vein : ivory,.25);
      }
      brooch(g,[0,.339,.22],.038,rim,vein);
      break;
    case 'bloodglass':
      for (const s of sides) {
        facing(g,s,[dark,light]);
        g.seam([[s*.189,.504,.115],[s*.13,.407,.18],[0,.3,.185],
          [-s*.094,.175,.139]],.012,trim,.38);
        g.plume([s*.074,.378,.184],[s*.157,.198,.079],.039,.018,[dark,vein],.3);
      }
      gem(g,[0,.398,.202],.066,.084,[0x950420,vein]);
      gem(g,[0,.235,.163],.045,.057,[vein,trim]);
      g.stick([-.106,.452,.188],[.106,.452,.188],.01,trim,.011,.44);
      break;
    case 'pyre':
      for(const s of sides) {
        facing(g,s,[dark,ink],.075);
        g.seam([[s*.206,.511,.124],[s*.113,.387,.216],[0,.304,.212]],.012,gilt,.88);
        g.plume([0,.247,.177],[s*.129,.402,.203],.039,.018,[light,vein],.22);
      }
      g.plume([0,.199,.148],[0,.443,.23],.053,.029,[vein,trim],.15);
      gem(g,[0,.295,.222],.022,.046,ivory);
      break;
    case 'censure':
      for(const s of sides) {
        facing(g,s,[lining,ivory],.071);
        g.seam([[s*.147,.522,.161],[s*.085,.438,.189],[0,.386,.216]],.021,ivory,.08);
        g.plume([s*.086,.41,.207],[s*.071,.236,.155],.023,.014,trim,.42);
      }
      g.plume([0,.433,.205],[0,.19,.167],.038,.018,[steel,ivory],.28);
      g.stick([-.117,.383,.213],[.117,.383,.213],.012,gilt);
      brooch(g,[0,.394,.22],.039,gilt,vein);
      break;
    case 'blackmail':
      for(const s of sides) {
        facing(g,s,[0xb1a3b1,ivory],.069);
        g.seam([[s*.198,.51,.112],[s*.094,.407,.203],[0,.358,.222]],.013,dark,.13);
        g.plume([0,.36,.207],[s*.064,.184,.137],.032,.012,[lining,scarlet],.09);
      }
      brooch(g,[0,.351,.22],.058,lining,scarlet);
      gem(g,[0,.35,.233],.012,.021,trim);
      break;
  }
}

// The tops of the sleeves remain visible even when the hero turns away.
// Each fan opens out from a low pin on its own shoulder joint.
export function mantlePiece(g,s,c) {
  const { crest, trim, vein, dark, light, lining } = c;
  if (crest === 'wayfarer' || crest === 'censure') {
    const judge = crest === 'censure';
    const pleat = (p,a)=>{
      const k=judge ? 1+.084*Math.cos(12*a) : 1;
      p[0]=p[0]*k+s*.04;
      p[2]*=k;
    };
    const n=judge ? 24 : 12;
    g.shape(contour([[-.063,.144,.148],[.031,.182,.176],
      [.085,.157,.148],[.13,.079,.094]],n,pleat),judge ? [lining,ivory] : [light,dark],{flat:judge},.1);
    g.shape(contour([[.014,.184,.178],[.033,.187,.182],[.043,.186,.181]],n,pleat),trim,
      {flat:judge},judge ? .87 : .38);
    if (!judge) g.plume([s*.191,.044,.02],[s*.148,-.186,-.031],.071,.038,[dark,vein],.24);
  } else {
    const feathered=crest==='belfry' || crest==='blackmail';
    for(let i=-2; i<=2; i++) {
      const a=i*.6, x=s*Math.cos(a), z=Math.sin(a);
      const l=feathered ? .221 : .19, tip=feathered ? -.111-i*.029 : .171-Math.abs(i)*.041;
      const colour=feathered ? [i%2 ? light : lining,crest==='belfry' ? ivory : dark]
        : [dark,i%2 ? light : crest==='pyre' ? trim : vein];
      g.plume([s*.05+x*.039,feathered ? .12 : -.053,z*.084],
        [s*.045+x*l,tip,z*.227],.091,.041,colour,.19,-Math.PI/2-s*a);
    }
  }
  g.stick([s*.058,.032,.118],[s*.058,.032,.178],.031,trim,.029,.48);
  gem(g,[s*.058,.032,.181],.021,.032,[dark,vein]);
}

// Work in pleats and cross-sections rather than global coordinates. Each
// embroidered stroke then moves with the half-skirt on its own thigh.
export function orphrey(g,s,c,hem,cut) {
  const { crest, trim, vein, lining, dark } = c;
  function at(fold, row) {
    const a=s*fold*Math.PI/5, j=Math.floor(row);
    const point = n => {
      const [y,w,d,z=0,x=0]=hem[n];
      const p=[x+Math.sin(a)*(w+.009),y,z+Math.cos(a)*(d+.009)];
      cut(p,a,n);
      return p;
    };
    const p=point(j);
    if (row===j) return p;
    const q=point(j+1);
    return p.map((x,i)=>x+(q[i]-x)*(row-j));
  }
  const stroke = (f, height, w, colour) => {
    const rows=[.55,1,2,3,height].filter(n=>n<=height);
    g.seam(rows.map(n=>at(f,n)),w,colour,.27);
  };
  function stitch(corners) {
    const line=[];
    for (let i=1; i<corners.length; i++) {
      const [x,y]=corners[i-1], [u,v]=corners[i];
      line.push(at(x,y),at((x+u)/2,(y+v)/2));
    }
    line.push(at(...corners.at(-1)));
    g.seam(line,.009,trim,.35,line.length+2);
  }
  stroke(-.5,3.75,.009,trim);
  for (let i=0;i<=4;i++) {
    const start=at(i,.63), middle=at(i,1.47), tangent=s*i*Math.PI/5;
    switch (crest) {
      case 'belfry':
        stroke(i,i%2 ? 2.3 : 1.7,.009,trim);
        g.plume(start,at(i,i%2 ? 1.89 : 1.51),.035,.016,[lining,trim],.24,tangent);
        break;
      case 'wayfarer':
        stitch([[i-.5,1.45],[i,.63],[i+.5,1.45]]);
        g.plume(start,middle,.029,.015,vein,.21,tangent);
        break;
      case 'bloodglass':
        stitch([[i,.63],[i-.45,1.32],[i,2.12],[i+.45,1.32],[i,.63]]);
        g.plume(start,at(i,1.76),.044,.017,[dark,vein],.26,tangent);
        break;
      case 'pyre':
        g.plume(start,at(i+.25,i%2 ? 2.14 : 1.63),.061,.038,[trim,vein],.16,tangent);
        g.plume(at(i+.36,.6),at(i+.64,1.46),.033,.017,[trim,vein],.21,tangent+s*Math.PI/10);
        break;
      case 'censure':
        stroke(i,3.13,.008,trim);
        g.plume(middle,start,.036,.022,[lining,trim],.24,tangent);
        break;
      case 'blackmail':
        stitch([[i-.5,.74],[i,1.47],[i+.5,.74]]);
        g.plume(start,middle,.042,.022,[lining,vein],.11,tangent);
        break;
    }
  }
}

export function tabard(g,c) {
  const { crest, trim, vein, lining, dark } = c;
  const long=crest==='censure' || crest==='belfry', end=-c.drop;
  g.shape(contour([[end,.009,.012,.091],[end+.097,.084,.027,.091],
    [-.279,.091,.042,.041],[.14,.093,.035,-.009]],8),[lining,long ? ivory : dark]);
  for (const s of sides) g.seam([[s*.086,.132,.012],[s*.085,-.258,.067],
    [s*.077,end+.095,.115],[0,end,.107]],.009,trim,.49);
  switch (crest) {
    case 'belfry':
      for(const s of [-1,0,1]) g.stick([s*.041,.025,.048],
        [s*.039,end+.139+Math.abs(s)*.112,.125],.009,dark,.017,.17);
      gem(g,[0,-.573,.135],.034,.058,[c.light,gilt]);
      break;
    case 'wayfarer':
      for (const y of [-.119,-.218]) g.seam([[-.069,y,.089],[0,y-.09,.12],[.069,y,.089]],.013,trim,.35);
      gem(g,[0,-.355,.127],.026,.049,vein);
      break;
    case 'bloodglass':
      for(const s of sides) g.seam([[s*.061,-.058,.055],[0,-.265,.105],[-s*.061,-.505,.121]],.009,trim,.26);
      gem(g,[0,-.157,.092],.04,.085,[c.light,vein]);
      gem(g,[0,-.403,.12],.04,.096,[vein,c.light]);
      break;
    case 'pyre':
      g.plume([0,-.436,.125],[.019,-.026,.069],.044,.02,[trim,vein],.16);
      for(const s of sides) g.plume([s*.016,-.429,.123],[s*.073,-.214,.094],.026,.012,[trim,vein],.19);
      break;
    case 'censure':
      g.plume([0,-.105,.086],[0,end+.084,.133],.041,.018,dark,.23);
      g.stick([-.057,-.149,.093],[.057,-.149,.093],.012,gilt);
      gem(g,[0,-.085,.081],.022,.059,[dark,c.light]);
      break;
    case 'blackmail':
      for(const s of sides) g.plume([s*.075,-.231,.078],[0,-.348,.134],.037,.011,ivory,.2);
      brooch(g,[0,-.34,.138],.043,lining,scarlet);
      break;
  }
}
