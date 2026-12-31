// The sun at Noon. The gap is cut right through the courses and
// both hands are stopped to either side of it, clear of the sky.
import { H, at, rad, hoop, wheel, rod, turn } from './kit.js';
import { axes, both } from './east-frame.js';

export function boss(k,p,y,r,d,color,n=16,a=0){
  const pts=Array.from({length:n},(_,i)=>[r*Math.sin(i*2*Math.PI/n),y+r*Math.cos(i*2*Math.PI/n)]);
  k.section(p,a,pts,d,color);
  k.record(p,2*r,d,y-r,2*r,a,color,'sun bearing');
}

// A folded, knife-edged point or a shorter curling tongue. Both have
// a central arris front and back, with a bright and a shaded facet.
function ray(k,p,h,r,i,s){
  const long=i%4===0;
  const u=s*rad(i===1?15.11:i===3?30:i*11.25),c=Math.cos(u),v=Math.sin(u);
  const length=long?(i===8?1.437:1.369):1.142;
  const width=long?.077:i===1?.026:.032;
  const profile=i%2||long?[[.969,0,width],[1.024,0,width*.841],[length,0,.003]]:[
    [.971,0,.053],[1.043,.016,.043],[1.08,.023,.034],
    [1.124,.009,.026],[1.168,.012,.018],[1.209,.036,.003],
  ];
  let low;
  for(const [R,drift,w] of profile){
    const high=[[1,0],[0,.922],[-1,0],[0,-.922]].map(([x,z])=>{
      const offset=s*drift+x*w;
      return [p[0]+r*(R*v+offset*c),k.y+h+r*(R*c-offset*v),p[1]+r*z*w];
    });
    if(low)for(let j=0;j<4;j++){
      const m=(j+1)%4;
      k.batch.face([low[j],high[j],high[m],low[m]],j%2?H.gold:H.brass,1,'smooth');
    }
    low=high;
  }
  k.batch.face(low.slice().reverse(),H.gold);
}

// This train is stopped. The 24-tooth sun has a tooth on each
// diagonal, the twenty-tooth satellites a gap on that same bearing.
function train(k,p,h,r){
  const f=axes(p,0),pitch=r*.517/44,z=-r*.106;
  wheel(k,f(0,z),h,pitch*24.73,0,24,H.brass);
  for(const i of [45,135,225,315]){
    const t=rad(i),x=44*pitch*Math.sin(t),y=h+44*pitch*Math.cos(t);
    const q=f(x,z);
    rod(k,f(0,z-.359),f(x,z-.359),h,y,.23,H.bronze);
    rod(k,f(x,z-.516),f(x,.16),y,y,.258,H.iron);
    wheel(k,q,y,pitch*20.73,0,20,i<180?H.brass:H.copper);
    boss(k,f(x,-.19),y,.328,.192,H.bronze,14);
    boss(k,f(x,.004),y,.211,.203,H.gold,14);
  }
}

// The bronze fillet runs through the centre of a dark steel stem.
// A counterpoise and a pierced diamond balance the needle.
function hand(k,p,h,r,u,length,z){
  const f=axes(p,0),v=Math.sin(u),c=Math.cos(u);
  const point=(d,x=0)=>[r*(d*v+x*c),h+r*(d*c-x*v)];
  const p0=f(0,z*r),cap=f(0,(z+.027)*r),tail=point(-.313);
  k.section(p0,0,[point(-.312,-.021),point(-.312,.021),point(.031,.045),point(.031,-.045)],r*.049,H.iron);
  k.section(p0,0,[point(0,-.042),point(0,.042),point(length-.055,.016),point(length-.055,-.016)],r*.049,H.bronze);
  k.section(cap,0,[point(0,-.023),point(0,.023),point(length-.064,.007),point(length-.064,-.007)],r*.014,H.gold);
  const [mx,my]=point((length-.369)*.5);
  k.record(at(p0,0,mx),r*(length+.263),.049*r,my-.022*r,.044*r,0,H.bronze,'clock hand',Math.PI/2-u);
  const loop=[point(length-.093),point(length,.064),point(length+.091),point(length,-.064)];
  for(let i=0;i<4;i++){
    const [x,y]=loop[i],[X,Y]=loop[(i+1)%4];
    rod(k,at(p0,0,x),at(p0,0,X),y,Y,r*.023,H.brass,r*.062);
  }
  const end=at(p0,0,tail[0]);
  hoop(k,end,tail[1],r*.057,r*.028,r*.061,H.brass,0,0,360,18);
  k.section(p0,0,[point(length+.065,-.023),point(length+.065,.023),point(length+.178)],r*.059,H.gold);
}

export function sun(k,p,h,r){
  const f=axes(p,0);
  for(const [R,w,d,c] of [
    [1,.132,.182,H.brass],[1.012,.032,.199,H.bronze],[.989,.026,.228,H.gold],
    [.891,.047,.204,H.bronze],[.876,.019,.219,H.gold],
    [.793,.029,.171,H.brass],[.762,.057,.133,H.gold],
    [.54,.073,.104,H.bronze],[.522,.019,.129,H.gold],[.449,.027,.126,H.brass],
  ])hoop(k,p,h,R*r,w*r,d*r,c,0,13,347,64);
  for(const s of both)for(let j=1;j<=8;j++)ray(k,p,h,r,j,s);
  train(k,p,h,r);
  for(let i=1;i<24;i++) {
    const u=rad(15*i);
    const pt=(R,d=0)=>f(R*r*Math.sin(u),d*r),Y=R=>h+R*r*Math.cos(u);
    const inside=i%2?.706:0;
    rod(k,pt(inside),pt(.899),Y(inside),Y(.899),r*(i%2?.028:.039),H.bronze,.091*r);
    // A filed stroke every half hour and a doubled stroke at the hour.
    if(i%2)rod(k,pt(.901),pt(.956),Y(.901),Y(.956),.099,H.gold,.223*r);
    else {
      const q=pt(.927,.094);
      boss(k,q,Y(.927),.167,.224,H.bronze,10);
      boss(k,at(q,0,0,.133),Y(.927),.101,.097,H.gold,8);
    }
    if(i%2===0)rod(k,pt(.295,.046),pt(.751,.046),Y(.295),Y(.751),.083,H.brass,.103);
  }
  // Both faces have their own stepped socket around the one axle.
  for(const s of both){
    const q=f(0,s*.086*r);
    hoop(k,q,h,.253*r,.084*r,.112*r,H.bronze,0,0,360,36);
    hoop(k,q,h,.273*r,.033*r,.14*r,H.gold,0,0,360,36);
    boss(k,q,h,.179*r,.141*r,H.brass,32);
    for(let i=0;i<12;i++){
      const t=rad(i*30);
      rod(k,q,at(q,0,.292*r*Math.sin(t)),h,h+.292*r*Math.cos(t),.039*r,H.brass,.093*r);
    }
  }
  hand(k,p,h,r,rad(-29),.827,.132);
  hand(k,p,h,r,rad(41),.646,.197);
  for(const [z,R,d,c] of [
    [.172,.163,.082,H.bronze],[.219,.137,.049,H.brass],[.256,.112,.033,H.gold],
    [.275,.091,.039,H.bronze],[.301,.072,.027,H.brass],
  ])boss(k,f(0,z*r),h,R*r,d*r,c,32);
  boss(k,f(0,.323*r),h,.031*r,.019*r,H.iron,8);
}

// A compact bell capital. The tips of the leaves lift away from the
// bell and turn out to the square abacus. The ridge follows the fold.
function leaves(k,p){
  turn(k,p,8.716,[
    [0,.821,H.bronze],[.151,.772,H.brass],[.281,.769,H.bronze],
    [.812,.904,H.brass],[.994,1.079,H.gold],[1.087,1.061],
  ],16);
  for(let i=0;i<12;i++){
    const a=rad(i*30);
    let prev;
    for(const [h,r,w] of [[.139,.797,.114],[.453,.871,.177],[.787,.981,.239],[.867,1.089,.137],[.812,1.163,.038]]){
      const row=[-1,0,1].map(s=>{
        const q=at(p,a,r+(s?0:.059),s*w);
        return [q[0],k.y+8.716+h,q[1]];
      });
      if(prev)for(let j=0;j<2;j++)
        k.batch.face([prev[j],row[j],row[j+1],prev[j+1]],j?H.brass:H.gold,1,'smooth');
      prev=row;
    }
  }
}

// Two stopped pendants in front of tapered enamel tablets. A brass
// leaf at the bottom repeats the shape of the missing stone.
export function gateCase(k,p){
  const f=axes(p,0);
  for(const s of both){
    leaves(k,f(s*1.9,3));
    const end=f(s*2.132,3.54);
    k.box(end,.469,.314,11.247,3.441,H.marble);
    k.box(end,.282,.374,11.591,2.784,H.stone);
    k.box(end,.197,.391,11.729,2.501,H.white);
    for(const h of [11.325,14.372])k.box(end,.624,.489,h,.255,H.brass);
    const scroll=f(s*2.699,3.383);
    hoop(k,scroll,11.762,.551,.132,.404,H.brass,0,0,360,22);
    hoop(k,scroll,11.762,.334,.227,.431,H.pale,0,0,360,16);
    rod(k,f(s*2.794,3.517),f(s*2.144,3.517),12.133,13.464,.233,H.marble);
    for(const v of both){
      const q=f(s*1.589,3.57);
      const y=12.918+v*1.181;
      k.section(q,0,[[-.211,y],[0,y-.267],[.211,y],[0,y+.267]],.189,H.brass);
    }
  }
  const tablet=(z,w,y,top,tone)=>{
    const pts=[[-w,y+.764],[0,y],[w,y+.764],[w,top-.451],[.661*w,top],[-.661*w,top],[-w,top-.451]];
    k.section(f(0,z),0,pts,.124,tone);
  };
  tablet(3.124,1.131,1.882,9.644,H.brass);
  tablet(3.184,1.037,2.105,9.516,H.shade);
  for(const s of both){
    const q=f(s*.706,3.268);
    rod(k,q,f(0,3.268),3.137,2.417,.096,H.brass,.103);
    rod(k,q,f(0,3.268),3.137,4.166,.137,H.bronze,.109);
    rod(k,q,q,3.137,8.87,.062,H.brass,.108);
    for(let i=0;i<5;i++)
      rod(k,f(0,3.328),f(s*.516,3.328),6.374+i*.398,6.964+i*.398,.088,H.brass);
  }
  const bob=f(0,3.33);
  for(const h of [4.671,4.977])k.drum(bob,1.131,h,.116,H.bronze,24);
  hoop(k,bob,4.87,1.23,.109,.202,H.brass,0,0,360,32);
  hoop(k,bob,4.87,1.127,.078,.132,H.bronze,Math.PI/2,0,360,32);
  for(const y of [3.572,5.922,8.662])k.drum(bob,.302,y,.239,H.brass,12,.196);
  k.drum(bob,.057,3.094,.543,H.gold,8,.246);
  hoop(k,f(0,3.379),8.776,.554,.123,.27,H.brass,0,0,360,20);
  for(const v of both){
    const r=f(v*.159,3.483);
    rod(k,r,r,6.107,8.417,.109,H.brass);
  }
}

// Iron ties on the rear of the arch are fastened to the masonry at
// the shoulders and to a deep socket behind the centre of the dial.
export function ties(k,p){
  const t=axes(p,0);
  for(const s of both){
    const q=t(s*10.37,-4.112);
    k.box(q,2.066,.491,8.382,2.035,H.iron);
    k.box(q,1.733,.523,8.534,1.738,H.bronze);
    k.box(q,1.512,.594,8.627,1.527,H.iron);
    for(const a of both)for(const b of both)
      boss(k,at(q,0,.831*a,-.314),9.398+.803*b,.099,.198,H.brass,8);
    const end=t(0,-3.931);
    rod(k,t(10.37*s,-4.259),end,9.4,14.91,.919,H.iron,.311);
    rod(k,t(10.37*s,-4.43),t(0,-4.112),9.4,14.91,.522,H.dark,.21);
    for(let i=0;i<9;i++){
      const m=i/9;
      const q=t(10.37*s*(1-m),-4.521+.326*m);
      boss(k,q,9.4+5.51*m,.124,.162,H.brass,8);
    }
  }
  for(const [z,r,d,c] of [[-3.858,1.356,1.412,H.bronze],
    [-4.533,1.079,.422,H.iron],[-4.803,.741,.221,H.brass],[-5.021,.462,.247,H.bronze]])
    boss(k,t(0,z),14.33,r,d,c,28);
  // Each arch stone is pinned through its own centre.
  for(const s of both)for(let i=-6;i<=6;i++){
    const a=rad(13.5*i),m=t(8.889*Math.sin(a),3.031*s);
    const y=4.83+5.969*Math.cos(a);
    k.section(m,0,[[-.296,y],[0,y-.314],[.296,y],[0,y+.314]],.134,H.stone);
    k.section(m,0,[[-.198,y],[0,y-.207],[.198,y],[0,y+.207]],.166,H.brass);
  }
}


// The brass point missing from the middle of the rim sits between
// two broad clamps. The jaws line up with the pins in its two edges.
export function looseStone(k,p,a){
  const f=axes(p,a);
  k.section(p,a,[[-.633,6.678],[.633,6.678],[0,8.992]],.662,H.brass);
  k.section(f(0,.341),a,[[-.569,6.678],[0,6.678],[0,8.952]],.061,H.gold);
  k.section(f(0,.341),a,[[0,6.678],[.569,6.678],[0,8.952]],.066,H.bronze);
  k.record(p,1.211,.662,6.634,2.371,a,H.brass,'noon ray');
  const socket=f(0,1.383);
  boss(k,socket,2.51,.504,.211,H.iron,20,a);
  boss(k,f(0,1.541),2.51,.33,.173,H.brass,12,a);
  boss(k,f(0,1.647),2.51,.193,.122,H.gold,8,a);
  for(const s of both){
    const post=f(2.451*s);
    k.box(post,.996,2.622,1.059,.384,H.bronze,a);
    k.box(post,.791,2.148,1.413,1.553,H.marble,a);
    k.box(post,.937,2.35,2.941,.218,H.brass,a);
    k.box(post,.56,.976,3.141,.219,H.bronze,a);
    for(const v of both) {
      const jaw=f(1.945*s,.831*v),end=f(1.093*s,.831*v);
      rod(k,f(2.461*s,.831*v),jaw,2.624,2.624,.353,H.iron,.329);
      rod(k,jaw,end,2.624,3.581,.356,H.bronze,.348);
      k.box(end,.317,.403,3.39,.421,H.brass,a);
    }
    const pin=f(2.432*s,1.206);
    boss(k,pin,2.619,.446,.438,H.iron,16,a);
    boss(k,f(2.432*s,1.477),2.619,.313,.241,H.brass,12,a);
    // The hairline in the enamel continues up the face of the stone.
    rod(k,f(s*.618,1.373),f(s*1.761,1.373),1.377,6.591,.091,H.bronze);
    rod(k,f(s*.519,1.418),f(s*.934,1.418),3.173,6.492,.063,H.gold);
    const cut=f(s*2.141);
    rod(k,cut,f(2.114*s,.981),8.871,8.871,.245,H.iron);
    hoop(k,f(s*2.13,.978),8.871,.423,.152,.293,H.gold,a,0,360,20);
  }
  k.section(f(0,1.477),a,[[-.433,4.431],[0,4.107],[.433,4.431],[0,4.785]],.216,H.iron);
  k.section(f(0,1.586),a,[[-.296,4.431],[0,4.222],[.296,4.431],[0,4.657]],.122,H.gold);
  for(let i=-3;i<=3;i++){
    const x=.331*i,y=5.343-.013*i*i;
    k.box(f(x,1.489),i?.092:.229,.127,y,.231,i?H.brass:H.bronze,a);
  }
}
