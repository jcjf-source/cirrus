// Admiral Vesper — a removable silhouette and reach study.
// Local (0,0,0) is the centre of the Quarterdeck. Its existing wheel,
// stern rooms, galleries, steps and crown of ribs are left in place.
export function vesper(T) {
  const root=new T.Group();
  root.name='Admiral Vesper • The Last Ashore';
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],sides=[-1,1],tau=2*Math.PI;
  const {cos,sin}=Math;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
  const sub=(a,b)=>add(a,mul(b,-1));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const length=v=>Math.hypot(...v),unit=v=>mul(v,1/(length(v)||1));
  const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
  const offset=(o,u,v,w)=>(x,y=0,z=0)=>add(add(add(o,mul(u,x)),mul(v,y)),mul(w,z));
  const circle=(n,f)=>Array.from({length:n},(_,j)=>f(tau*j/n,j));

  // Small static batches keep a highly articulated silhouette economical.
  const batches=new Map();
  const metal=(name,color,metalness=.2,roughness=.66,emissive=0)=>{
    const material=new T.MeshStandardMaterial({name,color,roughness,metalness,emissive,side:T.DoubleSide});
    const points=[];
    batches.set(material,points);
    return points;
  };
  const pitch=metal('Deep recess',0x0a141b,.05);
  const velvet=metal('Dark indigo',0x142635,.05,.96);
  const blue=metal('Faded admiral blue',0x253e53,.06,.85);
  const iron=metal('Forged iron',0x283640);
  const steel=metal('Gun bluing',0x455765);
  const edge=metal('Pewter',0x76868c);
  const blackGold=metal('Oxidised bronze',0x65422e);
  const bronze=metal('Antique bronze',0x966136);
  const brass=metal('Old gilt',0xd29b48,.25,.53);
  const gold=metal('Polished edges',0xf4cc78,.26,.47);
  const bone=metal('Salt porcelain',0xf6efdd,.03,.68,0x1c1916);
  const shadow=metal('Worn porcelain',0xbab9ab,.04);
  const crack=metal('Porcelain joints',0x4c4b42,.07);
  const coal=metal('Shutter ember',0xff7b12,.12,.56,0xbf2900);
  const fire=metal('Heart of gold',0xffc627,.08,.39,0xff8300);
  const flame=metal('Incandescence',0xffec9c,.05,.39,0xffda67);
  const cold=metal('Last light',0xc5f7ff,.09,.51,0x73c6db);
  function tri(c,p,q,r) {
    if(length(cross(sub(q,p),sub(r,p)))>1e-7)c.push(...p,...q,...r);
  }
  function face(c,P) {for(let i=2;i<P.length;i++)tri(c,P[0],P[i-1],P[i]);}
  function band(c,A,B,close=true) {
    for(let i=0;i<A.length-(close?0:1);i++) {
      const j=(i+1)%A.length;
      face(c,[A[i],A[j],B[j],B[i]]);
    }
  }
  function shell(c,A,B) {face(c,A);face(c,B);band(c,A,B);}
  function wedge(c,P,tip) {
    for(let i=0;i<P.length;i++)tri(c,P[i],P[(i+1)%P.length],tip);
  }
  function box(c,p,w,h,d,u=X,v=Y,l=Z) {
    const pt=offset(p,u,v,l);
    const side=z=>[pt(-w/2,-h/2,z),pt(w/2,-h/2,z),pt(w/2,h/2,z),pt(-w/2,h/2,z)];
    shell(c,side(-d/2),side(d/2));
  }
  function rod(c,a,b,r,R=r,n=9) {
    const w=unit(sub(b,a));
    const u=unit(cross(w,Math.abs(w[2])<.92?Z:X)),v=cross(w,u);
    const disc=(p,r)=>circle(n,t=>add(p,add(mul(u,cos(t)*r),mul(v,sin(t)*r))));
    shell(c,disc(a,r),disc(b,R));
  }
  function line(c,P,r=.067,n=7,loop=false) {
    for(let i=0;i<P.length-(loop?0:1);i++)rod(c,P[i],P[(i+1)%P.length],r,r,n);
  }
  function ring(c,p,u,v,rx,ry,r,n=24,m=6) {
    const pt=offset(p,u,v,unit(cross(u,v)));
    const loops=circle(n,a=>circle(m,t=>pt((rx+r*cos(t))*cos(a),(ry+r*cos(t))*sin(a),r*sin(t))));
    for(let i=0;i<n;i++)band(c,loops[i],loops[(i+1)%n]);
  }
  function orb(c,p,w,h=w,d=w,n=10) {
    const row=t=>circle(n,a=>add(p,[w*cos(a)*cos(t),h*sin(t),d*sin(a)*cos(t)]));
    for(let j=-3;j<3;j++)band(c,row(j*tau/12),row((j+1)*tau/12));
  }
  // Horizontal cross sections [height, half width, half depth, z, x, slope].
  function loft(c,rows,n=14) {
    const slices=rows.map(([h,w,d,z,x=0,s=0])=>circle(n,t=>[x+w*sin(t),h+s*sin(t),z+d*cos(t)]));
    face(c,slices[0]);face(c,slices.at(-1));
    for(let i=1;i<slices.length;i++)band(c,slices[i-1],slices[i]);
  }
  function chain(from,to,sag,s=1,bright=false) {
    const pt=t=>add(mix(from,to,t),[0,-sag*4*t*(1-t),0]);
    const count=Math.max(2,Math.round(Math.hypot(length(sub(to,from)),2.14*sag)/(.85*s)));
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,u=unit(sub(pt(t+.01),pt(t-.01)));
      const v=unit(cross(u,Math.abs(u[2])<.94?Z:X));
      const a=i%2?1.11:-.31;
      const side=add(mul(v,cos(a)),mul(cross(u,v),sin(a)));
      ring(i%5===0?bronze:bright?edge:steel,pt(t),u,side,.526*s,.254*s,.099*s,12,6);
    }
  }

  // A cast compass rose also forms the open halo. The shorter points
  // alternate with eight longer, ridged needles on both instruments.
  function compass(o,r,small=false) {
    const pt=(a,u,v=0,h=0)=>add(o,[r*(u*cos(a)-v*sin(a)),r*(u*sin(a)+v*cos(a)),r*h]);
    ring(blackGold,o,X,Y,r*.934,r*.934,r*.037,48);
    ring(brass,add(o,[0,0,.026*r]),X,Y,r*.95,r*.95,r*.022,48);
    ring(gold,o,X,Y,r*.874,r*.874,r*.012,48);
    for(let j=0;j<16;j++) {
      const a=tau*j/16,long=j%2===0;
      const size=long?(small?1.38:1.165):.83;
      const base=small?.85:.21, shoulder=small?.99:.58, reach=small?.11:long?.103:.063;
      if(long||!small){
        const L=pt(a,shoulder,reach),R=pt(a,shoulder,-reach),end=pt(a,size),root=pt(a,base);
        const mid=pt(a,shoulder,0,.052);
        tri(gold,L,mid,end);tri(brass,mid,R,end);
        tri(brass,L,mid,root);tri(bronze,mid,R,root);
        wedge(blackGold,[L,end,R,root],pt(a,shoulder,0,-.036));
      }
      if(small&&!long)continue;
      rod(brass,pt(a,.866),pt(a,.98),r*.018);
      if(!small){
        const q=pt(a+tau/32,.954);
        orb(gold,q,.087,.087,.073,6);
        rod(brass,pt(a+tau/32,.945),pt(a+tau/32,1.038),.075,.012,5);
      }
    }
    if(small) {
      ring(brass,o,X,[0,.69,.724],.95*r,.89*r,.064*r,24);
      orb(brass,o,.41*r);ring(blackGold,o,X,Y,.44*r,.44*r,.067*r);
    }
  }
  compass([0,17.61,-31.73],4.94);

  // Sailcloth streams back through the gaps in the real stern ribs.
  function cloak() {
    const edges=[
      [-2.75,14.83,-31.67,-4.34,6.82,-32.12],
      [-4.43,14.65,-31.86,-6.87,6.81,-33.27],
      [-6.16,13.96,-32.84,-9.72,6.69,-34.48],
      [-7.96,13.73,-33.27,-12.51,7.25,-35.39],
      [-9.38,13.64,-33.98,-14.77,6.07,-35.92],
      [-11.39,13.78,-33.73,-16.42,8.29,-35.28],
      [-13.17,14.18,-33.85,-16.22,9.62,-35.87],
      [-15.91,14.72,-34.81,-17.59,10.63,-36.29]
    ];
    const pt=(j,t)=>{
      const [x,y,z,X,Y,Z]=edges[j];
      const p=mix([x,y,z],[X,Y,Z],t);
      p[2]+=(j%2===0?.43:-.31)*sin(t*2.5);
      return p;
    };
    for(let i=0;i<edges.length-1;i++){
      const a=pt(i,0),b=pt(i+1,0),c=pt(i,.52),d=pt(i+1,.52);
      face(i%2?velvet:blue,[a,b,d,c]);
      line(blackGold,[a,b],.085);
      const l=pt(i,1),r=pt(i+1,1),q=mix(c,d,.72);
      face(i%2?velvet:blue,[c,q,mix(l,r,.36),l]);
      tri(velvet,q,d,r);
    }
    const a=pt(7,0),b=pt(7,.29),d=pt(7,.77);
    tri(velvet,a,b,[-19.1,15.76,-34.39]);
    tri(blue,b,d,[-18.25,13.31,-35.09]);
    tri(velvet,d,pt(7,1),[-20.49,10.28,-36.61]);
    line(blackGold,[a,[-19.1,15.76,-34.39]],.061);
  }
  cloak();

  // The lower cuirass is bolted straight to the back of the wheelhouse.
  // It sits behind the existing helm and keeps all twelve spokes clear.
  loft(velvet,[[6.74,4.21,2.07,-31.08],[8.49,3.21,2.15,-30.88],[11.24,3.32,2.03,-30.98],
    [13.74,4.22,2.28,-30.37],[14.89,4.06,1.93,-30.26],[15.23,2.44,1.85,-30.04]]);
  loft(iron,[[8.84,3.46,2.21,-31.04],[11.35,3.8,2.49,-31.05],[13.66,4.42,2.61,-30.49],[14.64,3.94,2.16,-30.08]]);
  loft(bronze,[[8.4,3.65,2.29,-30.86],[8.86,3.54,2.26,-30.86]]);
  loft(brass,[[8.72,3.64,2.33,-30.86],[8.85,3.63,2.31,-30.86]]);
  for(const s of sides) {
    const pt=(x,y,z)=>[x*s,y,z];
    const rim=[pt(.02,12.46,-28.26),pt(2.51,11.52,-28.58),pt(3.56,12.17,-29.31),
      pt(4.01,14.37,-29.25),pt(1.66,15.02,-28.26),pt(.02,14.66,-27.82)];
    wedge(steel,rim,pt(2.08,13.42,-27.65));
    line(blackGold,rim,.115,8,true);line(brass,rim.map(p=>add(p,[0,.06,.06])),.051,7,true);
    for(let i=0;i<4;i++) {
      const a=pt(2.02+i*.3,8.34,-28.99-i*.13),b=pt(2.39+i*.48,6.8,-27.91-i*.32);
      rod(i%2?blue:iron,a,b,.47,.68,6);
      rod(blackGold,a,add(a,[0,.51,-.17]),.43,.38,8);
    }
    const fin=[pt(1.37,12.73,-28.25),pt(2.81,12.9,-27.99),pt(3.49,14.9,-28.92),
      pt(2.43,16.36,-29.45),pt(1.54,16.82,-30.45)];
    wedge(blue,fin,pt(2.21,14.68,-28.93));
    line(brass,fin,.114);
  }
  loft(pitch,[[14.11,2.31,1.92,-29.43],[16.3,1.73,1.57,-29.14]]);
  loft(blackGold,[[14.05,2.42,2.03,-29.46],[14.88,2.03,1.92,-29.39]]);
  for(const d of [0,.68])loft(brass,[[14.04+d,2.51-d*.43,2.09-d*.14,-29.43],
    [14.19+d,2.46-d*.43,2.09-d*.14,-29.43]]);
  // Layered neck guard and a small relief, in the same antique brass
  // as the collar so it reads separately from the live ship-heart.
  for(const y of [15.06,15.38])
    loft(iron,[[y-.09,2.12-(y-15)*.23,1.81-(y-15)*.13,-29.28],
      [y,2.07-(y-15)*.23,1.81-(y-15)*.13,-29.28]]);
  const clasp=[[0,15.04,-27.34],[.46,14.52,-27.32],[0,13.74,-27.37],[-.46,14.52,-27.32]];
  wedge(blackGold,clasp,[0,14.43,-27.19]);
  line(bronze,clasp,.061,6,true);
  for(const s of sides) {
    tri(s<0?brass:bronze,[0,14.85,-27.24],[0,14.41,-27.12],[s*.32,14.52,-27.25]);
    tri(s>0?brass:bronze,[0,13.99,-27.24],[0,14.41,-27.12],[s*.32,14.52,-27.25]);
    for(const x of [.63,.98])orb(brass,[x*s,14.48,-27.39-x*.18],.063,.07,.063,6);
  }
  for(const s of sides) {
    const trim=[[1.19,14.51,-27.74],[2.1,15.34,-28.39],[2.49,16.49,-29.15]];
    const side=trim.map(([x,y,z])=>[s*x,y,z]);
    face(iron,[...side,[s*1.76,14.12,-28.62]]);
    line(brass,side,.096);
    const front=s>0?.23:0;
    chain([s*3.77,14.8,-27.54+front],[-s*2.98,11.69,-27.67+front],.27,.82,true);
  }

  // The porcelain is faceted along the brow, cheekbones, nostrils and
  // lower lip. The dark sockets are set behind the edge of the mask.
  function mask() {
    const a=.215,b=-.045;
    const point=(x,y,z)=>[x*cos(b)+z*sin(b),17.34+y*cos(a)-z*sin(a),
      -28.56-x*sin(b)+z*cos(a)+y*sin(a)];
    orb(velvet,[0,17.28,-29.05],1.84,2.05,1.74,14);
    const rows=[
      [[0,1.78,.86],[.27,1.74,.88],[.77,1.66,.83],[1.12,1.42,.75],[1.32,1.21,.33]],
      [[0,.86,1.16],[.28,.84,1.16],[.79,.99,1.03],[1.26,.88,.76],[1.5,.76,.13]],
      [[0,.58,1.29],[.27,.43,1.25],[.77,.65,1.16],[1.21,.5,.89],[1.51,.53,.19]],
      [[0,.08,1.45],[.25,.29,1.24],[.72,.11,1.19],[1.21,.5,.89],[1.48,.11,.18]],
      [[0,-.21,1.68],[.25,-.21,1.52],[.76,-.11,1.22],[1.22,-.01,.95],[1.41,-.24,.23]],
      [[0,-.39,1.43],[.28,-.34,1.35],[.69,-.37,1.17],[1.09,-.55,.82],[1.28,-.62,.23]],
      [[0,-.59,1.35],[.21,-.55,1.32],[.51,-.57,1.21],[.89,-.75,.85],[1.16,-.9,.24]],
      [[0,-.676,1.4],[.22,-.65,1.37],[.54,-.73,1.17],[.75,-.9,.91],[1,-1.14,.31]],
      [[0,-.76,1.35],[.21,-.74,1.33],[.54,-.73,1.17],[.72,-.95,.93],[.87,-1.29,.35]],
      [[0,-.89,1.37],[.21,-.88,1.33],[.46,-.87,1.16],[.66,-1.06,.9],[.7,-1.39,.41]],
      [[0,-1.12,1.29],[.23,-1.08,1.26],[.42,-1.04,1.13],[.54,-1.23,.92],[.55,-1.45,.59]],
      [[0,-1.53,.93],[.2,-1.52,.9],[.33,-1.47,.84],[.44,-1.45,.78],[.47,-1.45,.6]]
    ];
    for(const s of sides) {
      const P=rows.map(row=>row.map(([x,y,z])=>point(s*x,y,z)));
      for(let i=1;i<P.length;i++)for(let j=0;j<4;j++) {
        const A=P[i-1],B=P[i];
        const c=i===3&&(j===1||j===2)?pitch:i===8&&j<2?crack:i===5&&j===0?shadow:j===3?shadow:bone;
        face(c,[A[j],A[j+1],B[j+1],B[j]]);
      }
      const side=P.map(r=>r.at(-1));
      wedge(shadow,side,point(1.06*s,.03,-.79));
      line(blackGold,side,.066);
      line(pitch,[P[2][1],P[2][2],P[2][3]],.049);
      line(crack,[P[3][1],P[3][2],P[3][3]],.028);
      tri(crack,point(.04*s,-.38,1.482),point(.24*s,-.37,1.408),point(.189*s,-.31,1.47));
      const eye=point(.65*s,.39,1.208);
      orb(s===1?cold:blackGold,eye,.067,.101,.059,7);
      const seam=(layer,steps,r)=>line(layer,steps.map(([i,j])=>add(P[i][j],[0,0,.024])),r,5);
      if(s<0) {
        seam(crack,[[0,1],[1,2],[2,2]],.028);
        seam(crack,[[3,2],[4,2],[5,3],[6,3],[7,4]],.039);
        seam(crack,[[4,2],[4,3],[3,4]],.018);
        seam(crack,[[6,3],[7,3],[9,2],[10,2]],.018);
      } else {
        seam(bronze,[[3,2],[4,2],[5,2],[6,2]],.034);
        orb(brass,add(P[6][2],[0,-.015,.025]),.058,.109,.054,6);
      }
      // Knotted iron locks and side plates under the brim.
      for(let i=0;i<4;i++){
        const A=point((1.44+i*.06)*s,1.12-i*.17,.22-i*.29);
        const B=point((1.46+i*.13)*s,-.25-i*.14,-.05-i*.19);
        const C=point((1.1+i*.19)*s,-1.57-i*.15,-.62-i*.09);
        rod(i%2?iron:steel,A,B,.246,.287,7);
        rod(i%2?iron:steel,B,C,.28,.095,7);
        rod(bronze,mix(B,C,.64),mix(B,C,.74),.21,.21,8);
      }
    }
  }
  mask();

  function tricorn() {
    loft(velvet,[[18.28,1.81,1.61,-29.06],[19.31,2.44,1.89,-29.27],
      [20.22,1.96,1.46,-29.43],[20.59,1.32,1.07,-29.53]]);
    for(const s of sides) {
      // Forward corner, upturned lateral corners, then a lower curl at
      // the back. Two continuous welts hold the folds of the hat together.
      const high=[[0,21.1,-26.14],[.88,20.03,-26.62],[1.67,19.78,-26.81],
        [2.78,20.01,-27.58],[4.18,20.53,-28.79],[3.98,20.29,-30.2],
        [2.44,19.84,-31.26],[0,19.51,-31.39]];
      const low=[[0,18.76,-26.64],[.84,18.62,-26.77],[1.67,18.32,-27.33],
        [2.73,17.94,-27.87],[3.54,18.54,-28.91],[3.43,18.57,-30.24],
        [2.31,18.42,-31.01],[0,18.33,-31.28]];
      const mirror=arr=>arr.map(([x,y,z])=>[x*s,y,z]);
      const H=mirror(high),L=mirror(low);
      const upper=H.map((p,i)=>mix(p,L[i],.156));
      band(velvet,L,upper,false);
      band(iron,H,upper,false);line(gold,H,.073);
      line(bronze,L,.154);line(brass,L.map(q=>add(q,[0,.125,.055])),.07);
      line(brass,upper,.036);
      const crown=H.map(([x,y,z])=>[x*.48,19.96,z*.4-17.52]);
      band(iron,H,crown,false);wedge(velvet,crown,[0,20.29,-29.29]);
      const brim=L.map(([x,y,z])=>[x*.42,18.55,z*.36-18.65]);
      band(iron,L,brim,false);
      for(let i=1;i<5;i++){
        const pos=mix(L[i],H[i],.39);
        orb(brass,add(pos,[0,0,.079]),.098,.098,.091,6);
      }
    }
    // A small gilded anchor below the peak, and a snapped mast and
    // stays growing out of one side of the tricorn.
    const tilt=unit([0,1,.214]),pin=offset([0,19.73,-26.35],X,tilt,cross(X,tilt));
    ring(brass,pin(0,.412),X,tilt,.209,.209,.063,12);
    rod(brass,pin(0,.26),pin(0,-.69),.069);
    rod(gold,pin(-.32),pin(.32),.056);
    line(gold,[pin(-.48,-.29),pin(-.3,-.54),pin(0,-.64),pin(.3,-.54),pin(.48,-.29)],.069);
    for(const [x,y] of [[0,0],[0,-.6],[-.41,-.37],[.41,-.37]])
      rod(blackGold,pin(x,y,-.03),pin(x,y,-.39),.062,.09,8);
    for(const [x,h] of [[-2.3,21.52],[-1.73,20.97],[-2.82,21.24]]) {
      rod(iron,[x,19.43,-28.11],[x-.51,h,-28.45],.106,.05);
    }
    for(const y of [20.69,21.07])rod(blackGold,[-3.63,y-.3,-28.16],[-1.66,y+.07,-28.7],.055);
    chain([-3.52,18.66,-28.97],[-3.87,15.24,-28.25],.09,.42);
  }
  tricorn();

  // Polearm, astrolabe and pennon. The grip, lames of the fingers and
  // haft all share the same frame, so the weapon stays in the raised fist.
  const hand=[8.54,13.53,-25.24], shaft=unit([.68,.756,.107]);
  const right=unit(cross(shaft,Z)),ahead=cross(right,shaft);
  const staff=offset(hand,right,shaft,ahead);
  function weapon(){
    const tube=(c,a,b,r,R=r)=>rod(c,staff(0,a),staff(0,b),r,R,12);
    tube(blackGold,-5.47,8.21,.41,.32);
    tube(bronze,-5.02,3.33,.395,.421);
    tube(iron,-1.26,1.28,.44);
    for(const h of [-5.46,-5.06,-3.23,-1.29,1.24,3.23,4.22,5.15,6.29,7.13]) {
      tube(blackGold,h-.091,h+.125,.53);
      tube(brass,h,h+.109,.56);
    }
    tube(bronze,1.48,3.19,.63,.57);
    tube(iron,3.18,3.64,.62,.82);
    tube(gold,3.51,3.68,.835);
    tube(brass,-5.67,-5.39,.32,.5);
    orb(blackGold,staff(0,-5.47),.48);
    compass(staff(0,5.92),1.54,true);
    tube(bronze,7.43,8.05,.54,.35);
    tube(gold,7.83,8.04,.52);
    for(const s of sides) {
      const points=[[0,7.9],[.45,8.32],[1.05,8.59],[.51,8.86],[.51,9.7],[0,11.65]].map(([x,y])=>staff(x*s,y));
      const top=staff(.07*s,9.58,.38);
      for(let i=1;i<points.length;i++)tri(i===5?gold:i%2?brass:bronze,points[i-1],points[i],top);
      tri(gold,points[0],top,points.at(-1));
      wedge(blackGold,points,staff(0,9.34,-.32));
      tri(brass,staff(.43*s,9.28),staff(1.02*s,9.97),staff(.32*s,9.72));
    }
    rod(edge,staff(0,9.24,.43),staff(0,11.64,.014),.079,.008,6);
  }
  weapon();
  function badge(p,r,s) {
    const pt=offset(p,[s,0,0],Y,Z);
    rod(blackGold,pt(0,0,-.24),pt(0,0,.06),r,r,12);
    ring(brass,pt(0,0,.09),X,Y,.9*r,.9*r,.085*r);
    for(let i=0;i<8;i++)rod(brass,pt(0,0,.11),pt(.99*r*cos(i*tau/8),.99*r*sin(i*tau/8),.13),.043);
    orb(gold,pt(0,0,.14),r*.246,r*.246,r*.15);
  }
  function arm(s) {
    const left=s<0;
    const shoulder=[4.37*s,14.02,-29.86];
    const elbow=left?[-6.77,11.02,-27.63]:[6.42,10.55,-28.11];
    const wrist=left?[-5.91,8.81,-25.02]:[7.88,12.67,-25.81];
    // Plate sleeves fit over a narrower articulated arm.
    rod(velvet,shoulder,elbow,1.42,.88,12);
    for(let i=0;i<4;i++){
      const t=.19+.168*i,r=1.57-i*.147;
      const start=mix(shoulder,elbow,t),end=mix(shoulder,elbow,t+.22);
      rod(i%2?iron:steel,start,end,r*.8,r,12);
      rod(blackGold,mix(start,end,.87),end,r+.035,r+.056,12);
      rod(brass,mix(start,end,.82),mix(start,end,.9),r,r+.024,12);
    }
    orb(iron,elbow,1.13,1.16,1.12,12);
    const elbowBoss=add(elbow,[.34*s,.06,1.08]);
    badge(elbowBoss,.62,s);
    for(const [h,v] of [[.88,.49],[.78,-.63]]) {
      rod(steel,add(elbow,[s*h,v,.19]),add(elbow,[s*h*1.84,v*1.64,.21]),.47,.015,6);
    }
    rod(iron,elbow,wrist,.99,.76,12);
    for(const [lo,hi,r,R,c] of [[.23,.91,1.07,.76,steel],[.18,.29,1.14,1.08,blackGold],[.18,.23,1.16,1.14,brass],
      [.73,.99,.8,1.12,iron],[.8,.87,.96,1,bronze],[.96,1.03,1.11,1.14,brass]]) {
      rod(c,mix(elbow,wrist,lo),mix(elbow,wrist,hi),r,R,12);
    }
    // Raised dark shoulder domes, brass-edged skirts, turned outwards
    // at the neck, and short fragments of broken brass rigging above.
    const x=4.56*s,z=-29.41;
    loft(iron,[[13.56,2.25,2.08,z,x,-.88*s],[14.21,2.3,2.15,z,x,-.7*s],
      [15.11,2.03,1.94,z,x,-.37*s],[15.93,1.36,1.31,z,x,-.08*s],
      [16.14,.46,.58,z,x]],16);
    loft(blackGold,[[13.4,2.35,2.16,z,x,-.89*s],[13.68,2.33,2.16,z,x,-.83*s]],16);
    loft(brass,[[13.39,2.4,2.22,z,x,-.91*s],[13.53,2.39,2.23,z,x,-.9*s]],16);
    for(let i=-3;i<=3;i++) {
      const a=i*tau/16;
      orb(brass,[x+2.32*sin(a),13.91-.82*s*sin(a),z+2.16*cos(a)],.103,.103,.1,6);
    }
    const root=[s*3.71,15.54,z],tip=[s*2.92,16.73,z+.12];
    rod(blackGold,root,tip,1.33,1.05,12);
    rod(brass,mix(root,tip,.79),mix(root,tip,.89),1.16,1.14,12);
    badge([s*3.8,14.55,-27.33],.75,s);
    for(let i=0;i<3;i++){
      const a=[(4.62+i*.69)*s,15.8-i*.39,-29.09];
      const b=add(a,[s*(.35+i*.25),.98+i*.05,-.16]);
      rod(steel,a,b,.17,.12,7);
      rod(blackGold,mix(a,b,.83),b,.25,.24,8);
      if(!i)orb(brass,b,.19,.105,.19);
    }
  }
  arm(-1);arm(1);
  // Left hand hangs over the rail. Knuckles project in front of it
  // and the fingers curl back toward the ship at their tips.
  orb(iron,[-5.54,8.29,-24.49],1.05,.81,.69,12);
  for(let i=0;i<4;i++) {
    const x=-6.33+i*.49,y=8.32-.082*Math.abs(i-1.5),d=.16*Math.abs(i-1.6);
    const a=[x-.14,y+.39,-24.38],b=[x,y,-23.89],c=[x+.13,y-.61+d,-23.79],e=[x+.2,y-1.16+d,-23.99];
    rod(steel,a,b,.27,.28,7);orb(bronze,b,.254,.225,.248,7);
    rod(iron,b,c,.26,.23,7);rod(edge,mix(b,c,.79),c,.235,.24);
    rod(steel,c,e,.23,.161,7);rod(blackGold,mix(c,e,.78),e,.18,.165);
  }
  rod(steel,[-4.94,8.71,-24.39],[-4.24,8.16,-24.21],.35,.31);
  rod(iron,[-4.24,8.16,-24.21],[-4.08,7.84,-24.52],.31,.26);
  badge([-6.15,9.66,-25.46],.67,-1);
  orb(iron,staff(-.21,-.03,-.48),.97,.96,.78,10);
  for(let i=0;i<4;i++){
    const y=(i-1.5)*.47;
    const a=staff(-.61,y,-.47),b=staff(-.66,y+.04,.33),c=staff(.06,y+.08,.67),
      end=staff(.47,y+.11,.52);
    rod(steel,a,b,.29,.29,7);orb(blackGold,b,.282,.271,.262,7);
    rod(iron,b,c,.26,.264,8);rod(steel,c,end,.24,.17,7);
    rod(edge,mix(b,c,.71),mix(b,c,.88),.274,.267,8);
  }
  rod(iron,staff(.91,-.44,-.17),staff(.82,.41,.43),.34,.285,8);
  rod(steel,staff(.82,.41,.43),staff(.36,.8,.5),.32,.23,8);
  chain(staff(0,3.26),staff(.61,-.93,-.09),2.04,.68);
  chain(staff(0,-5.31),[6.51,10.46,-27.14],2.19,.59);

  // The gallery remains part of the room. Only the central shutter has
  // opened, releasing the telescoping boarding tongue onto the deck.
  function shutter() {
    box(pitch,[0,1.68,-23.78],2.81,3.22,.198);
    box(blackGold,[0,3.42,-23.63],3.38,.44,.55);
    box(brass,[0,3.63,-23.59],3.52,.106,.56);
    for(const s of sides){
      const hinge=[1.41*s,0,-23.57],u=[.58*s,0,.815],v=[-.815*s,0,.58];
      const pt=offset(hinge,u,Y,v);
      box(iron,pt(.82,1.66),1.73,3.13,.237,u,Y,v);
      for(const x of [.11,.56,1.12,1.56])
        box(blackGold,pt(x,1.65,.116),.12,3.02,.175,u,Y,v);
      for(const y of [.19,1.65,3.11]){
        box(bronze,pt(.8,y,.12),1.76,.22,.19,u,Y,v);
        for(const x of [.21,1.39])orb(brass,pt(x,y,.23),.076);
      }
      rod(bronze,pt(0,.06),pt(0,3.44),.16,.16,9);
      for(const y of [.36,2.97])rod(brass,pt(0,y),pt(0,y+.17),.21,.21);
      box(brass,pt(1.66,1.67,.129),.118,2.9,.17,u,Y,v);
      line(bronze,[[s*1.62,3.39,-23.41],[s*.48,4.21,-23.49],[0,4.31,-23.56]],.15);
      line(blackGold,[[s*.83,4.06,-23.6],[s*1.52,6.26,-23.57],[s*.93,6.74,-23.59]],.13);
      chain([s*.55,4.32,-23.51],[s*.93,6.69,-23.38],.18,.4);
    }
    badge([0,4.2,-23.53],.57,1);
  }
  shutter();

  function tongue() {
    // Three nested sections taper to a carriage with a low iron lip.
    for(let i=0;i<3;i++){
      const w=3.1-.19*i,z=-22.62+2.8*i,y=.11+.067*i;
      box(pitch,[0,y,z],w,.22,3.61);
      for(let j=-2;j<=2;j++)
        box(j%2?blackGold:bronze,[0,y+.139,z+j*.53],w-.072,.103,.478);
      for(const s of sides) {
        const x=s*(w/2-.11);
        box(iron,[x,y+.21,z],.21,.285,3.33);
        box(brass,[x,y+.356,z],.165,.036,3.31);
        box(steel,[x,y+.227,z+1.34],.41,.33,.26);
        for(const j of [-1,1])orb(brass,[x,y+.38,z+j*.97],.077,.044,.077,7);
        box(blackGold,[s*.39,y+.229,z],.45,.159,3.31);
        box(coal,[s*.39,y+.323,z],.132,.045,3.16);
        box(gold,[s*.39,y+.342,z],.049,.043,3.18);
      }
    }
    for(const s of sides) {
      line(blackGold,[[s*.86,.41,-23.81],[s*.99,.49,-18.53],[s*.74,.81,-15.71]],.151);
      rod(brass,[s*.99,.47,-19.81],[s*.99,.5,-18.83],.185);
    }
    const p=[0,0,-15.4];
    const seat=(c,y,h,r,R=r)=>rod(c,add(p,[0,y,0]),add(p,[0,y+h,0]),r,R,12);
    seat(iron,.012,.39,1.61,1.55);
    seat(brass,.349,.087,1.54);
    seat(blackGold,.424,.35,1.56,1.18);
    seat(steel,.76,.13,1.21);
    seat(bronze,.875,.149,1.22,1.03);
  }
  tongue();

  function heart() {
    const centre=[0,1.58,-15.19],pt=offset(centre,X,Y,Z);
    // A deep socket with a bolted flange, seen from both broadside
    // and deck level. Two jaws have hinged back to expose the crystal.
    const disc=(c,z,h,r,R=r)=>rod(c,pt(0,0,z),pt(0,0,z+h),r,R,16);
    disc(blackGold,-1.23,.48,.53,1.06);
    disc(bronze,-.82,.15,1.12,1.18);
    disc(iron,-.67,.72,1.09,1.31);
    disc(blackGold,-.11,.32,1.37,1.29);
    disc(pitch,.17,.092,1.17);
    ring(brass,pt(0,0,.26),X,Y,1.206,1.206,.097,32);
    ring(fire,pt(0,0,.29),X,Y,.949,.949,.053,32);
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      orb(gold,pt(1.219*cos(a),1.219*sin(a),.331),.075,.075,.073,7);
    }
    for(const s of sides) {
      const a=pt(s*1.13,-.66,-.08),b=pt(s*1.57,.168,-.11),c=pt(s*1.36,1.04,-.11);
      rod(blackGold,a,b,.29,.23,8);rod(bronze,b,c,.23,.087,8);
      rod(bronze,a,add(a,[0,0,.52]),.33,.33,10);
      rod(brass,add(a,[0,0,.53]),add(a,[0,0,.65]),.19,.19,8);
      rod(brass,add(a,[0,0,.23]),add(b,[0,0,.19]),.084,.08,7);
      rod(gold,add(b,[0,0,.18]),add(c,[0,0,.09]),.076,.032,7);
    }
    const edges=[[0,.49],[.29,.76],[.61,.726],[.824,.41],[.705,.021],[0,-.859],
      [-.705,.021],[-.824,.41],[-.61,.726],[-.29,.76]];
    const cuts=edges.map(([x,y])=>pt(x,y,.45));
    const crown=edges.map(([x,y])=>pt(.73*x,.73*y,.871));
    const peak=pt(.061,.096,1.06);
    for(let i=0;i<cuts.length;i++){
      const j=(i+1)%cuts.length;
      tri(i%2?fire:flame,crown[i],crown[j],peak);
      face(i%3?fire:coal,[cuts[i],cuts[j],crown[j],crown[i]]);
      tri(coal,cuts[i],cuts[j],pt(0,0,.09));
    }
  }
  heart();

  for(const [material,positions] of batches) {
    if(!positions.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setIndex(Array.from({length:positions.length/3},(_,i)=>i));
    g.computeVertexNormals();
    const m=new T.Mesh(g,material);
    m.name='Vesper / '+material.name;
    m.castShadow=m.receiveShadow=true;
    root.add(m);
  }
  return root;
}
