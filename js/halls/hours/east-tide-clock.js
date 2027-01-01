// High Water. A white chapter ring stands proud of the doorway.
// The hands turn on separate sleeves over the pierced tide rose.
import { H, at, rad, hoop, motion, rod } from './kit.js';

// Turn a continuous radial section towards the square. The outer
// return goes back into the seat cut in the front of the tower.
function bezel(k,p,y){
  const profile=[
    [.39,.219,H.white],[3.31,.219,H.bronze],[3.39,.334,H.gold],
    [3.48,.377,H.brass],[3.57,.268,H.white],[4.26,.268,H.brass],
    [4.336,.326,H.bronze],[4.421,.353,H.gold],[4.48,.341,H.white],
    [6.543,.341,H.bronze],[6.61,.395,H.white],[7.048,.395,H.bronze],
    [7.171,.625,H.gold],[7.271,.677,H.brass],[7.376,.624,H.bronze],
    [7.435,.556,H.ink],[7.716,.556,H.brass],[7.819,.721,H.gold],
    [7.927,.681,H.bronze],[7.96,.462,H.brass],[7.96,-.184],
  ];
  const n=80,ring=([r,z])=>Array.from({length:n},(_,i)=>{
    const u=2*Math.PI*i/n;
    return [p[0]+r*Math.sin(u),k.y+y+r*Math.cos(u),p[1]+z];
  });
  let low=ring(profile[0]);
  for(let j=1;j<profile.length;j++){
    const high=ring(profile[j]);
    for(let i=0;i<n;i++){
      const m=(i+1)%n;
      k.batch.face([high[i],low[i],low[m],high[m]],profile[j-1][2],1,'band');
    }
    low=high;
  }
  k.record(p,15.92,1.39,y-7.96,15.92,0,H.brass,'dial');
}

// Stand the numeral on the inner rail. A downstroke and its finer
// return have wedge-shaped serifs cut at both ends.
function chapter(k,p,y){
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<60;i++){
    const u=rad(i*6),s=Math.sin(u),c=Math.cos(u);
    const point=(r,x)=>[r*s+x*c,y+r*c-x*s];
    const strip=(z,d,v,color)=>k.section(at(p,0,0,z),0,v.map(([r,x])=>point(r,x)),d,color);
    const major=i%5===0;
    strip(.418,.092,[[major?6.62:6.797,0],[6.885,major?.151:.061],[7.072,0],[6.885,major?-.151:-.061]],H.ink);
    strip(.561,.083,[[7.412,0],[7.567,.14],[7.747,0],[7.567,-.14]],major?H.gold:H.brass);
    if(!major)continue;
    const num=roman[i/5],width=l=>l==='I'?.218:.847;
    let start=-.5*([...num].reduce((d,l)=>d+width(l),0)+.222*(num.length-1));
    function stroke(x,z,w) {
      const cut=(a,b,l,r)=>strip(.381,.126,[
        [4.692+a*1.69,start+(1-a)*x+z*a-l],[4.692+a*1.69,start+(1-a)*x+z*a+l],
        [4.692+b*1.69,start+(1-b)*x+z*b+r],[4.692+b*1.69,start+(1-b)*x+z*b-r],
      ],H.ink);
      cut(0,.113,w+.094,w);cut(.113,.887,w,w);cut(.887,1,w,w+.094);
    }
    for(const letter of num){
      const w=width(letter);
      if(letter==='I')stroke(w*.5,w*.5,.107);
      else{
        stroke(letter==='V'?w*.5:w,0,.109);
        stroke(letter==='V'?w*.5:0,w,.061);
      }
      start+=w+.222;
    }
    strip(.319,.138,[[3.65,0],[3.932,.167],[4.219,0],[3.932,-.167]],H.brass);
  }
}

// Twelve interlocking bows leave the ivory showing through the rose.
// Run the central arbor all the way through the two hand sockets.
function rose(k,p,y){
  const q=at(p,0,0,.297);
  for(let i=0;i<12;i++){
    const u=rad(i*30),s=Math.sin(u),c=Math.cos(u);
    const l=at(q,0,2.128*s);
    hoop(k,l,y+2.128*c,1.288,.135,.185,H.brass,0,i*30-132,i*30+132,24);
    const tip=at(q,0,3.339*s);
    rod(k,q,tip,y,y+3.339*c,.099,H.bronze,.157);
  }
  hoop(k,q,y,1.557,.239,.23,H.bronze,0,0,360,44);
  hoop(k,q,y,1.493,.084,.279,H.gold,0,0,360,44);
  rod(k,at(p,0,0,-.58),at(p,0,0,1.255),y,y,.457,H.iron);
  for(const [z,r,w,d,c] of [
    [.099,.698,.667,.475,H.bronze],[.383,.567,.522,.378,H.brass],
    [1.253,.56,.519,.183,H.bronze],[1.356,.418,.389,.138,H.gold],
    [1.482,.202,.194,.149,H.ink],
  ])hoop(k,at(p,0,0,z),y,r,w,d,c,0,0,360,32);
}

function hand(k,p,y,l,w){
  const face=(z,d,pts,c)=>k.section(at(p,0,0,z),0,pts.map(([x,v])=>[x*w,y+l*v]),d,c);
  face(0,.146,[[-.49,-.31],[.49,-.31],[.234,.839],[-.234,.839]],H.ink);
  face(.08,.043,[[-.129,-.245],[.129,-.245],[.047,.765],[-.047,.765]],H.gold);
  face(0,.178,[[-.961,.758],[0,1],[.961,.758],[0,.612]],H.ink);
  face(.105,.049,[[-.549,.773],[0,.91],[.549,.773],[0,.674]],H.brass);
  face(.15,.046,[[-.238,.772],[0,.853],[.238,.772],[0,.713]],H.ink);
  hoop(k,p,y-l*.358,w*1.021,w*.389,.168,H.ink,0,0,360,24);
  hoop(k,p,y-l*.358,w*.986,w*.097,.201,H.brass,0,0,360,24);
  hoop(k,p,y,.637,.471,.192,H.brass,0,0,360,32);
  k.record(p,2.1*w,.211,y-l*.358,l*1.358,0,H.ink,'clock hand');
}

export function tideClock(k,p,y){
  bezel(k,p,y);
  chapter(k,p,y);
  rose(k,p,y);
  // At rest the hands say 10:08. Positive local rotation around Z
  // reads counterclockwise from the front, so both speeds are negative.
  for(const [z,l,w,angle,speed] of [[.743,4.886,.557,304,-.002],[1.059,6.942,.395,48,-.024]]){
    const q=at(p,0,0,z);
    motion(k,q,y,0,'spin',speed,()=>hand(k,q,y,l,w),-rad(angle));
  }
}
