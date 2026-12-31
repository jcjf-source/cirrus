// High Water. The gateways carry two tide marks, rising on the
// western jamb and falling on the eastern one.
import { H, at, rad, polar, rod, hoop, turn, solid, orb } from './kit.js';
import { both, axes } from './east-frame.js';

// Oil from the upper tank feeds the bearing through a sight glass.
// The turned lip leaves the black surface visible in each catch pan.
export function oiler(k,p,s){
  const t=axes(p,0);
  k.drum(p,2.09,0,.61,H.stone,12);
  solid(k,p,4.84,4.84);
  turn(k,p,.485,[
    [0,1.713,H.brass],[.313,1.83,H.bronze],[.421,1.752,H.bronze],
    [.703,1.609,H.copper],[1.153,2.232,H.bronze],[1.212,2.238,H.brass],
    [1.237,2.304,H.brass],[1.298,2.307,H.bronze],[1.636,2.366,H.brass],
    [1.71,2.4,H.gold],[1.817,2.371,H.brass],[1.856,2.131,H.bronze],[1.451,1.968],
  ],28);
  k.record(p,4.8,4.8,.485,1.856,0,H.bronze,'oil pan');
  for(let i=0;i<14;i++){
    const a=rad(i*360/14);
    rod(k,at(p,a,1.638),at(p,a,2.215),1.119,1.645,.102,H.brass,.151);
    k.drum(at(p,a,2.22),.076,2.333,.046,H.gold,6,.054,a);
  }
  k.drum(p,2.076,1.956,.193,H.ink,28);
  const spill=t(-1.433*s,.193);
  for(const r of [.25,.481])k.ring(spill,r,.033,2.148,.006,H.copper,0,360,18);
  k.drum(p,.21,2.01,7.13,H.brass,10);
  turn(k,p,2.146,[
    [0,.696,H.bronze],[.423,.443,H.gold],[.532,.436,H.brass],[.691,.337,H.glass],
    [2.909,.337,H.brass],[3.141,.412,H.bronze],[3.237,.421,H.iron],
    [3.541,.592,H.brass],[3.874,.933,H.gold],[4.029,.971,H.bronze],
    [5.469,.971,H.brass],[5.635,1.014,H.brass],[5.933,.707,H.bronze],[6.481,.491],
  ],16);
  k.record(p,2.028,2.028,2.146,6.481,0,H.bronze,'reservoir');
  for(const v of both){
    k.drum(t(v*.332),.083,2.663,2.715,H.bronze,8);
    k.drum(t(v*.691,-.689),.072,6.137,1.521,H.brass,8);
  }
  for(let i=0;i<9;i++)k.box(t(.065,-.337),i%4?.159:.298,.098,3.033+i*.229,.044,H.bronze);
  const valve=t(0,-1.25);
  rod(k,p,valve,6.884,6.884,.221,H.brass);
  hoop(k,valve,6.884,.619,.119,.217,H.brass,0,0,360,20);
  for(const v of both)
    rod(k,at(valve,0,-.421),at(valve,0,.421),6.884+.421*v,6.884-.421*v,.116,H.copper,.128);
  const elbow=t(-1.027*s,.193);
  rod(k,p,elbow,5.731,5.731,.264,H.copper);
  rod(k,elbow,spill,5.731,5.366,.248,H.copper);
  k.drum(spill,.144,3.816,1.601,H.copper);
  k.drum(spill,.194,3.733,.144,H.brass);
  k.drum(spill,.122,3.374,.362,H.bronze,10,.192);
  k.drum(spill,.037,2.14,1.243,H.ink,6);
}

// Two crescents, a punched sun and three ripples, like the chasing
// on the two weights. Each enamel is set back under a stone hood.
function tideMark(k,p,a,r,y,h,s){
  const t=(x,z=0)=>at(p,a,r*x,r*z);
  const top=y+h-r,Y=top-.361*r;
  k.box(p,1.873*r,.207*r,y,h-r,H.shade,a);
  hoop(k,p,top,.938*r,.923*r,.206*r,H.shade,a,-90,90,20);
  hoop(k,p,top,1.067*r,.187*r,.283*r,H.brass,a,-90,90,20);
  hoop(k,p,top,1.159*r,.129*r,.357*r,H.marble,a,-90,90,20);
  for(const v of both){
    k.box(t(.974*v),.19*r,.283*r,y,h-r,H.brass,a);
    k.box(t(1.097*v),.11*r,.331*r,y,h-r,H.marble,a);
  }
  k.box(p,2.163*r,.321*r,y,.144*r,H.bronze,a);
  const sun=t(0,.147);
  hoop(k,sun,Y,.675*r,.056*r,.11*r,H.brass,a,0,360,28);
  hoop(k,sun,Y,.419*r,.396*r,.117*r,H.gold,a,0,360,24);
  hoop(k,t(-s*.117,.171),Y+.099*r,.366*r,.355*r,.13*r,H.bronze,a,0,360,24);
  for(let i=0;i<12;i++){
    const v=rad(i*30),pt=u=>t(u*Math.sin(v),.156);
    rod(k,pt(.473),pt(.592),Y+.473*r*Math.cos(v),Y+.592*r*Math.cos(v),
      .068*r,H.brass,.115*r);
  }
  for(let i=0;i<3;i++) {
    let prev;
    // The bevelled top edge of a narrow ribbon follows a sine wave.
    for(let j=0;j<=24;j++) {
      const x=j/12-1, y0=y+.472*r+(Y-.82*r-y-.472*r)*i/2;
      const z=y0+r*.091*Math.sin(s*Math.PI*(1.77*x+.24*i));
      const step=[[.124,-.059],[.173,0],[.101,.071]].map(([d,v])=>{
        const q=t(.922*x,d);
        return [q[0],k.y+z+r*v,q[1]];
      });
      if(prev)for(let m=0;m<2;m++)
        k.batch.face([prev[m+1],prev[m],step[m],step[m+1]],m?H.gold:H.brass,1,'band');
      prev=step;
    }
  }
}

// Recesses in the paired supporting piers. The shafts sit either
// side of the water marks and stop at the lower string course.
export function tideCase(k,p,s){
  const t=axes(p,0);
  for(const side of both){
    tideMark(k,t(0,2.486*side),side===1?0:Math.PI,1.133,2.434,3.642,side*s);
    for(const i of both){
      const q=t(i*1.579,2.646*side);
      turn(k,q,2.319,[
        [0,.448,H.stone],[.353,.399,H.brass],[.504,.341,H.marble],
        [3.393,.271,H.brass],[3.557,.314,H.marble],[3.789,.444],
      ],12);
      k.box(q,.964,.909,5.966,.251,H.white);
    }
    for(let i=-1;i<=1;i++) {
      const q=t(i*1.109,2.651*side);
      k.section(q,0,[[-.586,6.426],[0,6.179],[.586,6.426],[0,6.688]],.353,H.bronze);
      k.section(q,0,[[-.329,6.426],[0,6.286],[.329,6.426],[0,6.571]],.377,H.gold);
    }
  }
}

// The smaller gateways carry the same device below their spindles.
// Pick out the joints of the arch in alternating pairs of reveals.
export function tideGate(k,p,a,span,h,d,w){
  const t=axes(p,a),r=(span+w)/2,y=h-r;
  for(const s of both){
    const m=t(span*s/2,d*.525);
    tideMark(k,m,a,.794,1.693,3.54,s);
    for(const x of both){
      const q=at(m,a,.964*x,-.213);
      k.box(q,.214,.379,1.117,y-1.763,H.pale,a);
      k.box(q,.318,.429,1.143,.29,H.brass,a);
    }
    const pin=t(span*s/2);
    k.box(pin,w*1.062,d*1.085,5.414,.228,H.bronze,a);
    k.box(pin,w*1.096,d*1.11,5.59,.181,H.white,a);
  }
  hoop(k,p,y,r+.202,.239,d*1.021,H.bronze,a,-90,90,28);
  hoop(k,p,y,r-w-.039,.182,d*.945,H.pale,a,-90,90,28);
  for(let j=-4;j<=4;j++){
    const b=rad(j*18),atR=(R,t)=>[R*Math.sin(t),y+R*Math.cos(t)];
    const face=(lo,hi,v)=>[atR(lo,b-v),atR(hi,b-v*1.4),atR(hi,b+v*1.4),atR(lo,b+v)];
    k.section(p,a,face(r-w+.492,r-.27,.024),d*1.031,H.stone);
    k.section(p,a,face(r-w+.544,r-.306,.013),d*1.044,H.brass);
  }
}

// Brass clamps in the rib vaults. A row of small sockets is set in
// the wear plate between each pair of springers.
export function vault(k,p){
  const a=Math.PI/2;
  for(const s of both){
    const base=at(p,a,s*13.467),q=at(p,a,s*13.223);
    k.box(base,2.593,2.06,11.977,.448,H.marble,a);
    k.box(base,2.743,2.183,12.369,.208,H.brass,a);
    k.box(q,2.279,2.023,12.552,.797,H.pale,a);
    for(const x of both) {
      const col=at(base,a,x*.72,-.688*s);
      k.drum(col,.287,.764,6.422,H.marble,12,.213);
      k.drum(col,.317,1.184,.141,H.brass,12);
      k.drum(col,.277,6.747,.238,H.brass);
    }
    const seat=at(base,a,-1.018*s);
    k.box(seat,2.144,1.472,5.761,.393,H.stone,a);
    k.box(seat,2.339,1.57,6.146,.197,H.brass,a);
    k.box(seat,1.514,1.152,6.302,.284,H.marble,a);
    k.drum(seat,.297,6.561,.794,H.bronze,12,.588);
    k.drum(seat,.587,7.32,.159,H.gold,16,.639);
    k.drum(seat,.381,7.437,.498,H.glass,12,.262);
    k.drum(seat,.352,7.912,.324,H.brass,12,.052);
  }
  hoop(k,p,10.71,13.63,.128,1.989,H.bronze,a,-84,84,32);
  for(let j=-4;j<=4;j++) {
    const b=rad(j*18),atR=(R,d)=>[R*Math.sin(b+d),10.71+R*Math.cos(b+d)];
    const shape=(lo,hi,v)=>[atR(lo,-v),atR(hi,-v*1.4),atR(hi,v*1.4),atR(lo,v)];
    k.section(p,a,shape(12.596,14.657,.027),2.19,H.marble);
    k.section(p,a,shape(12.724,14.371,.017),2.277,H.brass);
    const q=at(p,a,13.555*Math.sin(b));
    rod(k,at(q,a,0,-1.197),at(q,a,0,1.197),10.71+13.555*Math.cos(b),10.71+13.555*Math.cos(b),.351,H.bronze);
  }
}

// The brass sight carries its own inclined latitude scale. Two
// bearing forks support the horizontal ring outside the armillary.
export function sight(k,p){
  turn(k,p,.42,[
    [0,2.53,H.marble],[.307,2.537,H.brass],[.407,2.479,H.stone],
    [.604,2.289,H.marble],[.756,2.166,H.marble],[2.561,1.418,H.brass],
    [2.69,1.429,H.stone],[2.979,1.646,H.bronze],[3.294,1.824,H.gold],[3.438,1.638],
  ],24);
  for(let j=0;j<16;j++){
    const a=rad(j*22.5);
    rod(k,at(p,a,2.166),at(p,a,1.418),1.131,2.999,.135,H.pale,.223);
  }
  const a=rad(-19),t=axes(p,a),y=8.21;
  hoop(k,p,y,4.349,.194,.374,H.bronze,a,0,360,40);
  for(let i=0;i<48;i++){
    const v=rad(i*7.5),high=i%4?4.554:4.776;
    const pt=r=>t(r*Math.sin(v));
    rod(k,pt(4.306),pt(high),y+4.306*Math.cos(v),y+high*Math.cos(v),
      i%4?.081:.172,H.brass,i%4?.238:.352);
  }
  for(const s of both){
    const q=t(s*4.28);
    rod(k,t(s*1.132),t(s*2.91),3.619,4.599,.321,H.brass);
    rod(k,t(s*2.91),q,4.599,8.21,.318,H.bronze);
    rod(k,q,t(s*3.721),8.21,8.21,.199,H.iron);
    orb(k,q,8.21,.388,0,H.brass);
  }
}

// The minute hands are common to all the satellites. Give each
// annulus the same engraved divisions as the cloister instruments.
export function minutes(k,p,r){
  for(let i=0;i<24;i++){
    const a=i*15,l=(i%2?.113:.184)*r;
    k.box(polar(p,.768*r,a),i%2?.021*r:.042*r,l,.031,.009,i%2?H.brass:H.bronze,rad(a));
  }
  k.ring(p,.329*r,.046*r,.026,.01,H.stone,0,360,28);
  k.drum(p,.086*r,.043,.019,H.gold,12,.061*r);
}
