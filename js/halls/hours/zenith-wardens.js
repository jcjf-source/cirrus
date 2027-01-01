// The two stone keepers are cut into the piers of the outer pendulum
// bays. One raises the sun, the other holds the last sliver of night.
import { H, at, rad, hoop, orb, rod } from './kit.js';
import { brooch } from './zenith-armillary.js';

export function keeper(k,p,y,a,r,s) {
  const q=(u,d=0)=>at(p,a,s*u*r,d*r),h=v=>y+v*r;
  const step=(b,w,d,c)=>k.box(q(0,d*.38),w*r,d*r,h(b),.14*r,c,a);
  const arch=Array.from({length:13},(_,i)=>[-r*Math.cos(i*Math.PI/12),h(3.56+Math.sin(i*Math.PI/12))]);
  k.section(p,a,[[-r,y],...arch,[r,y]],.13*r,H.slate);
  hoop(k,p,h(3.56),1.146*r,.182*r,.335*r,H.marble,a,-90,90,20);
  hoop(k,p,h(3.56),1.013*r,.078*r,.362*r,H.brass,a,-90,90,20);
  for(const j of [-1,1]){
    k.box(q(1.054*j),.178*r,.314*r,y,3.6*r,H.marble,a);
    k.box(q(.967*j),.063*r,.355*r,y,3.63*r,H.brass,a);
    k.box(q(1.054*j),.33*r,.441*r,h(3.46),.16*r,H.white,a);
  }
  step(0,2.32,.57,H.stone);
  step(.14,2.39,.69,H.white);
  step(.28,1.73,.721,H.brass);
  step(.42,1.57,.767,H.pale);

  // Horizontal cuts through a block of Carrara, shifted at knee,
  // waist and shoulder. The pleats turn round the forward leg.
  function carve(rows,n,c,pleat=0){
    let prev;
    for(const [u,v,d,rx,rz] of rows) {
      const next=Array.from({length:n},(_,i)=>{
        const t=i*2*Math.PI/n+pleat*v, l=i%2?1:1-pleat;
        const [x,z]=at(q(u,d),a,rx*l*r*Math.cos(t),rz*l*r*Math.sin(t));
        return [x,h(v)+k.y,z];
      });
      if(!prev)k.batch.face(next,c);
      else for(let i=0;i<n;i++){
        const j=(i+1)%n;
        k.batch.face([prev[i],next[i],next[j],prev[j]],c,i%2?1:1-pleat*.51,'smooth');
      }
      prev=next;
    }
    k.batch.face(prev.reverse(),c);
  }
  k.record(q(0,.253),1.48*r,.639*r,h(.5),3.193*r,a,H.marble,'votive relief');
  const lean=s<0?.13:-.07;
  carve([[-.04,.53,.278,.59,.331],[-.05,.68,.264,.55,.309],[-.03,.87,.27,.503,.308],
    [lean*.7,1.34,.219,.414,.31],[lean,1.55,.23,.391,.278],[lean*.86,1.77,.204,.371,.232],
    [.046,2.1,.197,.324,.225],[-.02,2.33,.189,.255,.204],[-.044,2.61,.208,.319,.239],
    [-.04,2.81,.186,.357,.255],[0,2.92,.142,.318,.182],[.01,3.09,.167,.11,.138]],32,H.marble,.154);
  carve([[-.025,2.292,.189,.253,.203],[-.022,2.321,.189,.282,.222],[-.02,2.389,.189,.277,.221]],14,H.brass);
  // A mantle drapes behind both shoulders and falls in deeper folds.
  carve([[-.08,.58,.06,.678,.2],[-.1,1.39,.07,.545,.19],[-.06,2.44,.046,.448,.188],
    [-.02,2.83,.107,.53,.178],[0,3.01,.122,.231,.154]],16,H.pale,.27);
  carve([[0,2.66,.157,.24,.14],[0,3.07,.194,.26,.164],[.025,3.36,.218,.264,.233],
    [.032,3.56,.191,.164,.157],[.034,3.63,.192,.062,.068]],16,H.white,.12);
  carve([[.034,3.026,.311,.059,.067],[.046,3.089,.32,.13,.122],
    [.055,3.2,.314,.168,.152],[.053,3.267,.318,.169,.144],
    [.044,3.364,.29,.182,.155],[.03,3.48,.244,.145,.089]],16,H.marble);
  // A narrow fillet, a cut at each closed eyelid and the bridge of
  // the nose, visible from directly below the figure.
  carve([[.022,3.39,.253,.231,.193],[.022,3.411,.258,.237,.191],
    [.022,3.445,.257,.219,.186]],16,H.brass);
  for(const j of [-1,1]){
    rod(k,q(.05+j*.034,.457),q(.05+j*.124,.418),h(3.234),h(3.25),.018*r,H.seam);
    rod(k,q(.05+j*.04,.459),q(.05+j*.121,.423),h(3.259),h(3.279),.025*r,H.white);
  }
  carve([[.055,3.159,.457,.026,.017],[.055,3.187,.462,.033,.054],
    [.053,3.291,.445,.021,.023]],8,H.marble);
  hoop(k,q(.017,.156),h(3.314),.512*r,.042*r,.083*r,H.brass,a,0,360,24);
  // Deep sleeves, one forearm across the chest.
  carve([[-.481,1.91,.217,.114,.154],[-.478,2.22,.206,.208,.185],
    [-.407,2.79,.221,.139,.124],[-.254,2.88,.187,.125,.108]],12,H.white,.14);
  carve([[-.532,2.108,.26,.073,.07],[-.363,2.34,.329,.206,.164],
    [-.06,2.51,.423,.181,.144],[.163,2.667,.373,.103,.094]],12,H.marble,.121);
  carve([[.14,2.553,.382,.09,.088],[.195,2.642,.392,.127,.074],
    [.232,2.769,.365,.069,.051],[.266,2.81,.329,.042,.039]],10,H.white);
  const lift=s>0?2.16:2.41;
  carve([[.401,1.639,.14,.107,.129],[.486,lift-.23,.219,.211,.168],
    [.426,2.716,.215,.157,.139],[.293,2.882,.21,.141,.103]],12,H.pale,.19);
  carve([[.434,lift-.25,.22,.17,.123],[.597,lift-.158,.26,.163,.177],
    [.646,lift,.342,.084,.126]],10,H.marble,.119);
  carve([[.621,lift-.092,.301,.099,.113],[.672,lift,.337,.098,.096],
    [.677,lift+.079,.343,.081,.081],[.674,lift+.097,.343,.056,.053]],10,H.white);
  brooch(k,q(-.19,.398),h(2.79),.117*r,a);
  const staff=q(.668,.345);
  rod(k,staff,staff,h(.52),h(lift+.675),.055*r,H.brass);
  if(s>0)brooch(k,staff,h(lift+.66),.217*r,a,12);
  else {
    hoop(k,staff,h(lift+.718),.259*r,.064*r,.08*r,H.brass,a,64,296,18);
    orb(k,staff,h(lift+.724),.066*r,a,H.brass);
  }
}
