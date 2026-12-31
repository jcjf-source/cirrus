// Behind the burst glass, thirteen hands share one centre and one
// moulding profile. The two severed hands end at the last brass hoop.
import { H, at, rad, turn, column, hoop, rod, wheel } from './kit.js';
import { sides, plinth } from './west-arcades.js';
import { chain } from './metalwork.js';
import { drift } from './west-sand.js';

// A forged ridge from root to point. Each station gives radius along
// the hand, signed offset, half-width, then depth of the centre ridge.
function forge(k,point,rows) {
  const cuts=[H.bronze,H.brass,H.gold,H.brass,H.bronze,H.brass];
  const section=([t,x,w,d=.243])=>[[-1,0],[-.716,.482],[0,1],[.716,.482],[1,0],[0,-.732]]
    .map(([u,v])=>point(t,x+u*w,v*d));
  let old=section(rows[0]);
  k.batch.face(old.slice().reverse(),H.bronze);
  for(let j=1;j<rows.length;j++){
    const next=section(rows[j]);
    for(let i=0;i<6;i++){
      const n=(i+1)%6;
      k.batch.face([old[i],old[n],next[n],next[i]],cuts[i],1,'band');
    }
    old=next;
  }
  k.batch.face(old,H.brass);
}

function hand(k,p,cy,i) {
  const a=rad(i*15),sin=Math.sin(a),cos=Math.cos(a),rise=i?1.02:1;
  const R=i===0?11:(i%2?8.461:8.94),base=i%2===0?3.05:5.11;
  const x=(t,u)=>p[0]+sin*t+cos*u,y=(t,u)=>cy+cos*t*rise-sin*u;
  const point=(t,u,d)=>[x(t,u),k.y+y(t,u),p[1]-.71+d];
  const cut=i===3||i===-5;
  const end=cut?6.93:R,m=(end+base)*.5;
  k.record([x(m,0),p[1]-.71],(end-base)*Math.hypot(sin,rise*cos),.439,
    y(m,0)-.191,.382,0,H.brass,'hand',Math.atan2(rise*cos,sin));
  if(i%2===0) {
    for(const s of sides){
      forge(k,point,[[base,.041*s,.126],[3.487,.259*s,.095],
        [3.881,.163*s,.083],[4.51,.079*s,.097]]);
    }
    forge(k,point,[[4.434,0,.171],[4.754,0,.132],[6.26,0,.163],[7.263,0,.125]]);
    if(i===0){
      // The crown has a pair of interlaced open diamonds. Only its
      // last, very fine point reaches the sixteen metre datum.
      for(const s of sides){
        forge(k,point,[[6.741,.057*s,.101],[7.334,.168*s,.102],[7.823,.447*s,.098],
          [8.188,.833*s,.116],[8.428,.618*s,.092],[8.911,.364*s,.092],
          [9.543,.169*s,.084],[10.218,.071*s,.078]]);
        forge(k,point,[[7.559,.668*s,.016,.101],[7.964,.244*s,.068],
          [8.341,0,.074],[8.736,-.178*s,.068],[9.144,-.676*s,.014,.072]]);
      }
      forge(k,point,[[10.121,0,.157],[11,0,.006,.018]]);
    }else{
      for(const s of sides){
        forge(k,point,[[7.139,.046*s,.095],[7.412,.186*s,.094],[7.529,.351*s,.088],
          [7.816,.206*s,.084],[8.139,.052*s,.085]]);
      }
      forge(k,point,[[8.031,0,.139],[8.239,0,.129],[R,0,.008,.018]]);
    }
  }else if(cut){
    forge(k,point,[[base,0,.185],[6.376,0,.147],[6.505,.042,.104]]);
    for(const s of sides)forge(k,point,[[6.349,.059*s,.085],
      [6.675,.094*s,.071],[end-.104*(s+1),.116*s,.016,.065]]);
  }else{
    forge(k,point,[[base,0,.184],[6.717,0,.151],[7.142,0,.094],
      [7.313,0,.239],[R,0,.009,.016]]);
  }
  // The saddle and the pin straddle the two rims. Every other one
  // shows the little screw slot running in the direction of its hand.
  const saddle=(b,d,w,c)=>{
    const profile=[[b,-w*.7],[b,w*.7],[b+.086,w],[7.16,w],[7.232,w*.73],
      [7.232,-w*.73],[7.16,-w],[b+.086,-w]];
    k.section(p,0,profile.map(([t,u])=>[x(t,u)-p[0],y(t,u)]),d,c);
  };
  saddle(5.937,1.239,.207,H.iron);
  saddle(6.048,1.337,.143,H.bronze);
  for(const r of [6.193,6.993]){
    const pos=[x(r,0),p[1]],h=y(r,0);
    const disc=Array.from({length:10},(_,j)=>[.119*Math.cos(j*Math.PI/5),h+.119*Math.sin(j*Math.PI/5)]);
    k.section(pos,0,disc,1.457,H.brass);
    k.record(pos,.238,1.457,h-.119,.238,0,H.brass,'rivet');
    if(i%2===0)rod(k,[x(r-.081,0),p[1]+.731],[x(r+.081,0),p[1]+.731],
      y(r-.081,0),y(r+.081,0),.022,H.iron,.018);
  }
}

function tooth(k,p,y,t,root,tip,w,d) {
  const u=Math.sin(t),v=Math.cos(t),corner=(r,x)=>[r*u+x*v,y+r*v-x*u];
  k.section(p,0,[corner(root,-w),corner(root,w),corner(tip,w*.754),
    corner(tip,-w*.754)],d,H.brass);
}

// A half-wheel with a 72-tooth pitch engages the two small pinions.
// The settings below put both sets of teeth a quarter step ahead of
// the radial line. Advance the arc by the same fraction of five degrees.
function rack(k,p,cy) {
  const arc=at(p,0,0,.886);
  hoop(k,at(p,0,0,.539),cy,4.403,.166,.782,H.bronze,0,-90,90,36);
  for(let i=-17;i<=18;i++)tooth(k,arc,cy,rad(5*i-1.25),4.312,4.558,.096,.136);
  for(const [i,r,n] of [[-2,1.014,15],[3,.673,10]]){
    const a=rad(i*15),t=4.52+r*.925;
    const q=at(arc,0,t*Math.sin(a)),y=cy+t*Math.cos(a);
    // The bearing projects through the sloping hand and its saddle.
    rod(k,q,at(q,0,0,-1.866),y,y,.181,H.iron);
    rod(k,at(q,0,0,-.153),at(q,0,0,-1.403),y,y,.275,H.bronze);
    wheel(k,q,y,r,0,n,H.brass);
  }
}

// The paired feet carry six-toothed idlers on a crosspiece between
// the uprights. Its spindle goes right through the back of the case.
function feet(k,p,s) {
  const v=at(p,0,s*3.625,.864),y=3.394;
  k.box(at(p,0,s*3.91),3.503,.453,y-.156,.311,H.iron);
  for(const [x,r,n] of [[2.19,1.17,20],[5.62,1.73,28]]){
    const shaft=at(p,0,s*x),q=at(shaft,0,0,.864);
    k.box(shaft,.71,.85,1.32,3.68,H.iron);
    rod(k,q,at(shaft,0,0,-.515),y,y,.258,H.bronze);
    wheel(k,q,y,r,0,n,H.bronze);
  }
  const disc=Array.from({length:12},(_,j)=>[.246*Math.sin(j*Math.PI/6),y+.246*Math.cos(j*Math.PI/6)]);
  k.section(v,0,disc,.173,H.bronze);
  for(let i=0;i<6;i++)tooth(k,v,y,rad(i*60),.21,.404,.054,.145);
  rod(k,at(v,0,0,.111),at(v,0,0,-1.247),y,y,.179,H.iron);
}

function movement(k,p,cy) {
  for(const [r,w,d,c] of [[7.18,.31,.94,H.brass],[7.121,.044,1.035,H.gold],
    [6.908,.085,.987,H.bronze],[6.634,.488,1.04,H.iron],[6.673,.073,1.076,H.bronze],
    [6.18,.14,1.19,H.brass],[4.45,.49,.69,H.iron]])
    hoop(k,p,cy,r,w,d,c,0,-90,90,36);
  for(let i=-6;i<=6;i++)hand(k,p,cy,i);
  // The keeper at the back carries the wheel, shaft and two hanging
  // weights. Bolt the feet to the rear of the same stone platform.
  const q=at(p,0,0,-1.327);
  k.box(q,12.542,.265,cy-.138,.317,H.iron);
  k.section(q,0,[[-.993,.381],[.993,.381],[.358,cy],[-.358,cy]],.28,H.slate);
  k.box(q,2.003,.744,.378,.425,H.iron);
  wheel(k,at(q,0,0,-.301),cy,1.916,0,22,H.bronze);
  rod(k,at(q,0,0,-.44),at(q,0,0,1.191),cy,cy,.408,H.iron);
  for(const s of sides) {
    feet(k,p,s);
    const pin=at(q,0,s*2.193);
    chain(k,pin,cy,2.129,0,.145);
    k.box(pin,.824,.509,1.323,.863,H.iron);
    k.box(pin,.671,.563,1.431,.666,H.slate);
    const base=at(q,0,s*4.193);
    k.box(base,.371,.513,.346,4.689,H.iron);
    k.box(base,.594,.634,.393,.519,H.bronze);
    rod(k,base,at(base,0,0,1.219),cy-.078,cy-.078,.279,H.iron);
  }
  rack(k,p,cy);
}

// A section of glass is missing from both bulbs. Vary the two tear
// edges independently at each level. Branches of the crack lie on
// these same edges, so light can still pass through the intact parts.
function bulb(k,p,y,h,r,a,upper) {
  const n=24,profile=[[.099,.693,-9,26],[.168,.756,-2,32],[.233,.754,7,22],
    [.297,.686,-13,29],[.387,.419,4,18],[.453,.183,-8,36],[.495,.103,-1,5]];
  const rows=profile.map(([f,R,l,b])=>{
    const min=upper?-b:l,max=upper?-l:b;
    return Array.from({length:n+1},(_,j)=>{
      const t=rad(max+(360+min-max)*j/n);
      const [x,z]=at(p,a,r*R*Math.sin(t),r*R*Math.cos(t));
      return [x,k.y+y+h*(upper?1-f:f),z];
    });
  });
  const layer=k.layer;
  k.layer='crystal';
  for(let i=1;i<rows.length;i++){
    const [u,R]=profile[i-1],[v,V]=profile[i];
    const slope=(R-V)*r/((upper?-h:h)*(v-u));
    const centre=[p[0],0,p[1],slope];
    for(let j=0;j<n;j++){
      const f=[rows[i-1][j],rows[i-1][j+1],rows[i][j+1],rows[i][j]];
      k.batch.face(upper?f.reverse():f,H.glass,1,'smooth',centre);
    }
  }
  k.layer=layer;
  const crack=(c,w,pts)=>{
    let prev;
    for(const [i,j] of pts){
      const [x,b,z]=rows[i][j<0?n+j+1:j],t=[x,z];
      if(prev)rod(k,prev.t,t,prev.b,b-k.y,w*r,c);
      prev={t,b:b-k.y};
    }
  };
  for(const j of [0,n])crack(H.glass,.017,rows.map((_,i)=>[i,j]));
  crack(H.iron,.008,[[1,0],[2,1],[2,2],[3,3],[3,4]]);
  crack(H.glass,.011,[[4,-1],[3,-2],[2,-3],[2,-4],[1,-5],[0,-5]]);
  crack(H.iron,.009,[[3,-2],[3,-3],[4,-4]]);
}

// A stream escapes through the lower crack. Each row measures forward
// travel, level, sideways displacement and half-width from the glass.
function pour(k,p,a,rows) {
  let last;
  // Use monotone cubics between stations so the stream rounds each
  // nosing but never passes through the steps or back into the plinth.
  const slope=(l,r)=>l*r>0?2*l*r/(l+r):0;
  const n=rows.length-1;
  for(let i=0;i<=n*3;i++){
    const l=Math.min(n-1,Math.floor(i/3)),t=i/3-l;
    const [z,h,x,w]=rows[l].map((b,j)=>{
      const c=rows[l+1][j],d=c-b;
      const m=l?slope(b-rows[l-1][j],d):d;
      const u=l<n-1?slope(d,rows[l+2][j]-c):d;
      return b+t*t*(3-2*t)*d+t*(1-t)*(m*(1-t)-u*t);
    });
    const edge=Array.from({length:9},(_,j)=>{
      const t=j*.25-1,c=1-t*t;
      const u=x+w*t*(1+.054*Math.sin(i*.491+j*.31));
      const [X,Z]=at(p,a,u,z+.061*c+.006*Math.sin(3*j)-.006);
      return [X,k.y+h+.108*w*c-.012*t*t,Z];
    });
    // Roll the outer edges under the flow, including the portions
    // suspended between the rim, plinth and first tread.
    for(const j of [.714,0,-.714]){
      const [X,Z]=at(p,a,x+j*w,z-.286*w*(1-j*j));
      edge.push([X,k.y+h-.364*w*(1-j*j),Z]);
    }
    if(last)for(let j=0;j<edge.length;j++){
      const u=(j+1)%edge.length;
      k.batch.face([last[j],edge[j],edge[u],last[u]],H.sand,.976+.034*Math.sin(j*1.3));
    }
    last=edge;
  }
}

export function burst(k,p,y=0,h=7,r=2,a=0,crown=false) {
  const Y=t=>y+t*h;
  for(const upper of [false,true]){
    const low=upper?.9:0;
    k.drum(p,r*.957,Y(low),.1*h,H.bronze,20);
    turn(k,p,Y(low),[[0,.924,H.brass],[.009,1,H.gold],[.023,1,H.bronze],
      [.041,.951,H.bronze],[.068,.951,H.brass],[.081,.994,H.gold],[.091,.983,H.iron],[.099,.912]]
      .map(([t,R,c])=>[h*t,r*R,c]),20);
    bulb(k,p,y,h,r,a,upper);
  }
  for(let j=0;j<4;j++) {
    const v=a+rad(45+90*j),q=at(p,v,r*.84);
    const post=(t,b)=>k.drum(q,.061*r,Y(t),h*(b-t),H.bronze,10);
    if(j===0){
      post(.077,.376);
      post(.75,.93);
      k.drum(q,.063*r,Y(.368),.05*h,H.brass,5,.009*r);
    }else{
      post(.077,.93);
      turn(k,q,y,[[.412,.065,H.brass],[.443,.096,H.bronze],[.465,.091,H.brass],[.479,.067,H.bronze],
        [.504,.093,H.brass],[.521,.072,H.bronze],[.546,.094,H.brass],[.587,.063]]
        .map(([f,w,c])=>[f*h,r*w,c]),10);
    }
    for(const t of [.096,.876])k.drum(q,.101*r,Y(t),.034*h,H.brass,10,.084*r);
    k.drum(q,.059*r,Y(.992),.015*h,H.brass,8,.031*r);
  }
  hoop(k,p,Y(.498),r*.145,r*.047,h*.043,H.brass,a,32,334,16,Math.PI/2);
  const fill=levels=>{
    turn(k,p,y,levels.map(([t,R])=>[t*h,r*R,H.sand]),20,a);
    const [t,R]=levels.at(-1);
    k.drum(p,R*r,Y(t)-.009,.009,H.sand,20,R*r,a);
  };
  fill([[.099,.679],[.173,.738],[.231,.724],[.278,.489],[.362,.038]]);
  fill([[.497,.062],[.545,.162],[.617,.391],[.709,.676],[.797,.727]]);
  k.drum(p,.028*r,Y(.348),.171*h,H.sand,8);
  const rows=[[1.276, .224,.183,.129],[1.567,.16,.214,.196],[1.887,.106,.296,.19],
    [2.03,.073,.342,.122],[2.074,.028,.345,.136],[2.367,.01,.357,.166]]
    .map(([z,t,x,w])=>[z*r*.5,Y(t),x*r,w*r]);
  if(crown){
    rows.push([2.465,2.189,.695,.334],[2.505,2.008,.706,.224],
      [2.584,1.574,.75,.163],[2.615,1.081,.769,.217],[2.661,.963,.768,.333]);
    for(let i=2;i>=0;i--){
      const d=3.674-i*.48,b=.454+.165*(i+1),x=.885-.059*i,w=.693-.141*i;
      rows.push([d,b,x,w],[d+.07,b-.16,x+.023,w*.98]);
    }
    rows.push([3.828,.44,.911,.742],[3.93,.16,.935,.704],
      [4.077,.014,.96,.847],[4.49,-.114,.891,1.174]);
  }else{
    rows.push([1.267*r,y*.82,.37*r,.121*r],[1.308*r,.064,.359*r,.202*r],
      [1.681*r,-.061,.39*r,.325*r]);
  }
  pour(k,p,a,rows);
}

// Set the axis of each tread on the original half-metre course. The
// curved ends sweep back into the cheeks, beneath the wheel bearings.
function stair(k,i) {
  const w=6.38-i*.195,z=-121.005-i*.48,h=.165*(i+1),n=16;
  const arc=1-.168*i;
  const pt=(j,v)=>[16+w*j,z-arc*j*j-v];
  for(let j=0;j<n;j++) {
    const l=2*j/n-1,t=2*(j+1)/n-1;
    k.slab([pt(l,.509),pt(t,.509),pt(t,0),pt(l,0)],.43,h,H.pale);
    k.slab([pt(l,.135),pt(t,.135),pt(t,-.021),pt(l,-.021)],.43+h-.096,.117,H.white);
  }
  k.record([16,z-.242-.5*arc],w*2,.531+arc,.43,h,0,H.pale,'stair');
}

// The tips of the two outer wheels run in channels cut through the
// marble caps. Keep the original pier outline and the lower courses.
function bearing(k,p,s) {
  const split=(w,d,b,h,c)=>{
    const l=d*.5-.822,r=d*.5+.381;
    k.box(at(p,0,0,(l-d)/2),w,l,b,h,c);
    k.box(at(p,0,0,(d-r)/2),w,r,b,h,c);
    k.box(at(p,0,s*(w*.25+.041),-.6015),w*.5-.082,.441,b,h,c);
  };
  k.box(p,3.07,5.33,.44,.53,H.pale);
  k.box(p,2.78,5.04,.96,.27,H.brass);
  split(2.29,4.55,1.226,2.133,H.stone);
  split(2.76,5.02,3.34,.34,H.brass);
  split(3.15,5.41,3.679,.631,H.marble);
  split(2.873,5.187,4.288,.133,H.white);
  split(2.612,4.994,4.419,.112,H.pale);
  for(const t of sides){
    k.box(at(p,0,0,t*2.3),1.649,.072,1.49,1.55,H.seam);
    k.box(at(p,0,0,t*2.353),1.466,.085,1.75,1.04,H.pale);
  }
}

export function fan(k) {
  const p=[16,-127.14],v=[16,-124.68];
  k.box([16,-125],18,8,0,.43,H.stone);
  k.box([16,-126.32],17.66,5.33,.43,.93,H.marble);
  for(let i=0;i<6;i++)stair(k,i);
  movement(k,p,5);
  for(const s of sides) {
    const side=[16+s*7.42,-125.65],q=at(v,0,s*2.12);
    bearing(k,side,s);
    column(k,q,7.63,.44,1.34);
    rod(k,at(q,0,.13*s),at(q,0,.13*s,-2.86),8.467,8.467,.29,H.brass);
    k.box(at(q,0,0,-.095),.861,2.295,1.38,1.334,H.pale);
    const cheek=[[.694,2.673],[-.087,3.407],[-.39,4.384],[-.539,5.812]];
    for(let j=1;j<cheek.length;j++){
      const u=cheek[j-1],w=cheek[j];
      k.section(at(q,0,0,-.407),Math.PI/2,[[-.839,u[1]],u,w,[-.839,w[1]]],.843,H.marble);
    }
    k.box(at(q,0,0,.921),1.034,.37,1.383,.213,H.white);
    k.box(at(q,0,0,1.037),.593,.281,1.593,.895,H.marble);
    k.box(at(q,0,0,.959),1.024,.409,2.433,.246,H.white);
  }
  plinth(k,v,2.42,.82,12,1.36);
  burst(k,v,2.18,7.29,1.92,0,true);
  drift(k,[16,-120.91],1.52,2.04,1.05);
  drift(k,[16.551,-120.89],.891,2.031,1.24);
}
