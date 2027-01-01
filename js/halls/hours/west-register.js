// Time is paid across brass wickets and filed by hand in dark wood.
import { H, at, hoop, rod, turn } from './kit.js';
import { sides } from './west-arcades.js';

const {wood,heartwood:trim,paper}=H;

// A pulled drawer in the strongroom or behind the scales. Bottles sit
// in the front row, just above the lip of the open drawer.
function pulled(k,p,a,y,w,h) {
  const pt=(x,v)=>at(p,a,x*w,v);
  k.box(pt(0,.136),w,.282,y,.048,trim,a);
  for(const s of sides){
    k.box(pt(.47*s,.132),.061*w,.274,y,.686*h,wood,a);
    k.box(pt(.26*s,.328),.052,.092,y+.363*h,.055,H.brass,a);
  }
  k.box(pt(0,.265),w,.069,y,.774*h,H.bronze,a);
  k.box(pt(0,.301),.896*w,.022,y+.049*h,.667*h,wood,a);
  k.box(pt(0,.371),.571*w,.044,y+.345*h,.061,H.brass,a);
  for(let j=-1;j<=1;j++) {
    const q=pt(.244*j,.127),r=.085*(1+.085*j),cut=(.797-j*.053)*h;
    k.drum(q,r,y+.048,cut-.048,[H.glass,H.blue,H.copper][j+1],8);
    k.drum(q,r,y+cut,.046,H.glass,8,r*.561);
    k.drum(q,r*.561,y+cut+.046,.085,H.glass,8);
    k.drum(q,r*.689,y+cut+.113,.047,H.brass,8);
  }
}

// Keep the thousands of small drawer fronts in one carcase. On low
// drawers the projecting brass backplate has a shadow and a folded pull.
export function archive(k,p,a,y,w,h,cols=5,rows=7,open=-1) {
  const front=at(p,a,0,.139);
  k.box(p,w,.28,y,h,trim,a);
  for(const s of sides) {
    k.box(at(p,a,s*(w/2-.089),.1),.171,.22,y,h,H.bronze,a);
    k.box(at(p,a,0,.13),w,.16,y+h*(s+1)/2-.072,.144,H.brass,a);
  }
  const W=(w-.36)/cols,D=(h-.18)/rows;
  const point=(x,b,v)=>{
    const [X,Z]=at(front,a,x,v);
    return [X,k.y+b,Z];
  };
  const seed=Math.floor(Math.abs(p[0]+p[1]*.812));
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=W*(i-(cols-1)/2),b=y+j*D+.12;
    const mark=(5*i+3*j+i*j+seed)%17;
    if(i===open&&j===1){
      pulled(k,at(front,a,x),a,b,.92*W,.88*D);
      continue;
    }
    const rect=(u,v,r,d,z,m,c,shade=1)=>k.batch.face([
      point(u-r,v,z),point(u+r,v,z),point(u+r,v+d,m),point(u-r,v+d,m)],c,shade);
    rect(x,b,.465*W,.894*D,.02,.02,mark===3?H.bronze:wood,.712+mark*.027);
    rect(x,b+.397*D,.194*W,.164*D,.073,.034,mark===5?paper:H.brass);
    if(b<3.144) {
      rect(x,b+.35*D,.203*W,.047*D,.022,.074,H.bronze);
      rect(x,b+.351*D,.129*W,.082*D,.079,.106,H.brass);
      rect(x,b+.433*D,.129*W,.041*D,.106,.053,H.gold);
    }
  }
}

// A folded receipt under a hand stamp, a ledger and a few ruled pages.
function accounts(k,p,a,y) {
  const left=at(p,a,-.829,.873),t=a+.181;
  k.box(left,1.27,.763,y,.041,trim,t);
  for(const s of sides){
    const leaf=at(left,t,s*.313);
    k.box(leaf,.587,.702,y+.041,.094,paper,t);
    for(let j=0;j<6;j++) {
      const q=at(leaf,t,-.032,.086*j-.236);
      k.box(q,.341+.071*Math.sin(j*3.9),.011,y+.135,.003,H.bronze,t);
    }
    k.box(at(leaf,t,.203,-.025),.011,.527,y+.135,.002,H.copper,t);
  }
  const q=at(p,a,.645,.849);
  k.box(q,.558,.773,y,.034,paper,a-.263);
  const stamp=at(q,a,.094,.074);
  k.record(stamp,.27,.27,y+.032,.335,a,H.bronze,'stamp');
  turn(k,stamp,y+.032,[[0,.135,H.bronze],[.038,.135,H.brass],[.082,.079,wood],
    [.176,.061,wood],[.281,.114,wood],[.335,.077]],10);
  k.drum(stamp,.081,y+.357,.032,H.brass,10,.061);
}

export function receiptsDesk(k,p,a) {
  const q=at(p,a,0,.079);
  k.box(p,8.592,3.102,1.194,.086,H.brass,a);
  k.box(p,8.429,2.994,.066,.173,trim,a);
  for(const s of sides){
    const side=at(p,a,s*3.72);
    k.record(side,.56,.56,4.088,.731,a,H.brass,'finial');
    turn(k,side,4.088,[[0,.216,H.bronze],[.241,.224,H.brass],[.333,.281,H.bronze],
      [.402,.168,H.brass],[.509,.17,H.brass],[.723,.03]],8);
    k.drum(side,.035,4.803,.028,H.gold,8,.009);
    for(let j=0;j<3;j++) {
      const x=s*(1.873+.62*j),v=at(p,a,x);
      k.section(v,a,[[0,2.709],[.178,3.223],[0,3.759],[-.178,3.223]],.14,H.bronze);
      k.section(v,a,[[0,2.974],[.123,3.223],[0,3.533],[-.123,3.223]],.167,H.brass);
    }
  }
  hoop(k,q,2.54,1.239,.127,.171,H.bronze,a,-90,90,16);
  hoop(k,q,2.54,.639,.108,.18,H.brass,a,-90,90,12);
  for(let j=-3;j<=3;j++){
    const t=j*Math.PI/8;
    const pt=r=>at(q,a,Math.sin(t)*r),h=r=>2.54+Math.cos(t)*r;
    rod(k,pt(.635),pt(1.163),h(.635),h(1.163),.052,H.brass);
  }
  k.box(q,1.951,.648,1.357,.071,H.iron,a);
  k.box(q,1.842,.479,1.428,.038,H.brass,a);
  accounts(k,p,a,1.37);
}


// A set of three graduated test weights and the open book from which
// the clerk reads the assay. Everything stays on the existing slab.
export function testWeights(k,p,bay) {
  for(const s of sides){
    const v=at(p,0,0,s*1.932);
    k.box(v,9.463,.061,.163,.786,trim);
    for(const x of [-3.448,-1.723,0,1.723,3.448]){
      k.box(at(v,0,x),1.609,.121,.242,.621,H.bronze);
      k.box(at(v,0,x),1.507,.146,.29,.526,wood);
    }
  }
  // Filing trays, an open register and a short rack of nested weights
  // leave the middle bay clear for the larger of the two balances.
  const table=(x,z)=>at(p,0,x,z);
  if(bay===0){
    archive(k,table(-1.052,-1.29),0,1.48,5.82,2.008,7,3,1);
    k.box(table(-1.052,-1.299),5.868,.553,3.488,.107,trim);
    for(let i=0;i<4;i++){
      const v=table(2.84,-.47),a=i%2?.087:0,b=1.48+i*.244;
      k.box(v,1.612,1.38,b,.244,i%2?H.heartwood:H.wood,a);
      k.box(at(v,a,.053,.033),1.49,1.374,b+.049,.149,paper,a);
      k.box(at(v,a,-.604),.142,1.41,b,.25,H.bronze,a);
    }
    accounts(k,table(-1.83,.198),0,1.48);
    return;
  }
  accounts(k,table(bay===1?-.18:2.257,.326),0,1.48);
  const n=bay===1?3:6;
  for(let i=0;i<n;i++){
    const r=.146+.023*i,h=.241+.078*i;
    const q=bay===1?table(-2.13-.535*i,1.286):table(1.54+.556*i,-.83);
    turn(k,q,1.479,[[0,r,H.bronze],[.076,r,H.brass],[h,r*.85,H.iron],
      [h+.053,.055,H.brass],[h+.096,.084]],10);
    k.drum(q,.085,1.562+h,.036,H.brass,8,.059);
    k.record(q,2*r,2*r,1.479,h+.096,0,H.brass,'weight');
  }
}

// The brass inlay in front of a wicket repeats its fan of radiating
// bars, laid flat on the flagstones. Successive cabinets share the rim.
export function registerArc(k,p,a,r) {
  function pt(t,r,h) {
    const [x,z]=at(p,a,Math.sin(t)*r,Math.cos(t)*r);
    return [x,k.y+h,z];
  }
  for(let j=-12;j<12;j++){
    const t=j*Math.PI/24,e=(j+1)*Math.PI/24;
    const strip=(from,to,u,v,h,c)=>{
      const face=[pt(u,to,h),pt(v,to,h),pt(v,from,h),pt(u,from,h)];
      k.batch.face(face,c,1,'band');
    };
    for(const [f,w,c] of [[1,.026,H.bronze],[.789,.014,H.brass],[.756,.042,H.bronze]])
      strip((f-w)*r,f*r,t,e,.034,c);
    strip(j%3?.899*r:.827*r,.972*r,t-.014,t+.014,.038,j%3?H.brass:H.bronze);
  }
}
