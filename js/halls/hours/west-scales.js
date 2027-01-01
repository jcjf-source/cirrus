// A balance uses the same tilted beam at the altar, below the drawers
// and on each assay table. The fulcrum and the pans stay plumb.
import { H, at, angle, lerp, rad, polar, box2, turn, hoop, rod } from './kit.js';
import { sides } from './west-arcades.js';
import { chain } from './metalwork.js';

// Cross sections of the casting. A narrow raised roll borders a channel
// of dark metal on both sides. Slice the curve at the changes of section
// to keep the underside continuous through the hollow near each hook.
function casting(k,rows,point,d,reverse,full,gilded) {
  const edge=gilded?[[1,.76,H.light],[.907,1,H.gold],[.73,1,H.brass],[.646,.93,H.bronze],
    [.54,.902,H.gold]]:full?[[1,.76,H.gold],[.907,1,H.brass],[.673,1,H.bronze],
    [.589,.902,H.iron]]:[[1,.78,H.brass],[.703,1,H.iron]];
  const section=[...edge,...edge.map(([f,v])=>[-f,v]).reverse()];
  const outline=[...section,...section.map(([f,v])=>[f,-v]).reverse()];
  const tint=[...edge.map(q=>q[2]),...edge.slice(0,-1).reverse().map(q=>q[2]),H.bronze];
  const profile=([u,y,w])=>outline.map(([f,v])=>point(u,y+f*w/2,d*v));
  let prev=profile(rows[0]);
  for(let j=1;j<rows.length;j++){
    const next=profile(rows[j]);
    for(let i=0;i<next.length;i++){
      const l=(i+1)%next.length;
      const face=[prev[i],prev[l],next[l],next[i]];
      k.batch.face(reverse?face.reverse():face,tint[i%tint.length],1,'band');
    }
    prev=next;
  }
  // The end of the casting tapers, with the section still legible.
  for(let i=1;i<section.length;i++) {
    const l=prev.length-i;
    const face=[prev[i-1],prev[i],prev[l-1],prev[l]];
    k.batch.face(reverse?face.reverse():face,H.brass);
  }
}

const beam=[
  [.18,9.084,1.706],[.691,9.145,1.276],[1.35,9.213,1.022],[1.83,9.237,.915],
  [2.44,9.221,.852],[3.114,9.112,.795],[4.177,8.883,.706],[4.819,8.785,.681],
  [5.355,8.797,.643],[5.864,8.883,.606],[6.22,9.034,.557],[6.463,8.849,.463],
  [6.741,8.721,.392],[6.962,8.683,.373],[7.209,8.724,.329],[7.404,8.868,.313],
  [7.572,9.038,.252],[7.751,9.084,.161],[7.803,9.017,.055],
];
const upright=[
  [7.696,0,1.256],[7.989,0,1.014],[8.192,0,.95],[8.468,0,1.194],
  [8.702,0,1.53],[9.08,0,1.662],[9.456,0,1.53],[9.77,0,1.113],
  [10.054,0,.997],[10.485,0,1.193],
];

function arm(k,p,a,y,s,sign,full) {
  const point=(x,h,d)=>{
    const [X,Z]=at(p,a,s*sign*x,s*d);
    return [X,k.y+y+s*(h-sign*.061*x),Z];
  };
  const stations=full?beam:beam.filter((_,j)=>j%2===0);
  casting(k,stations,point,.282,sign<0,full,s>1);
  if(k.fit)for(let i=1;i<stations.length;i++){
    const [u,h,r]=stations[i-1],[v,H2,R]=stations[i];
    const x=(u+v)*.5*sign,w=Math.max(r,R);
    k.record(at(p,a,s*x),s*(v-u),.564*s,y+s*((h+H2-w)*.5-.061*x),s*w,a,H.brass,'beam');
  }
  if(!full)return;
  // Gold tendrils follow the high shoulder, inlaid just inside the roll.
  for(const face of sides){
    const q=at(p,a,0,face*.254*s);
    for(const [x,h,r] of [[1.27,9.205,.127],[1.789,9.23,.199],[6.199,9.014,.085]]) {
      hoop(k,at(q,a,x*sign*s),y+s*(h-.061*sign*x),r*s,.04*s,.032*s,H.brass,a,0,360,12);
    }
    const leaf=[[2.315,9.18],[2.26,9.31],[2.352,9.387],[2.518,9.364],
      [2.71,9.203],[2.833,9.106],[3.07,9.042],[3.367,9.124],[3.615,9.09],[4.327,8.857]];
    for(let i=1;i<leaf.length;i++){
      const u=leaf[i-1],v=leaf[i];
      const pt=t=>at(q,a,t[0]*sign*s),Y=t=>y+s*(t[1]-.061*sign*t[0]);
      rod(k,pt(u),pt(v),Y(u),Y(v),.032*s,H.brass,.036*s);
    }
  }
}

function fulcrum(k,p,a,y,s,full) {
  const point=(h,x,d)=>{
    const [X,Z]=at(p,a,s*x,s*d);
    return [X,k.y+y+s*h,Z];
  };
  casting(k,upright,point,.57,true,full,s>1);
  k.record(p,1.662*s,1.14*s,y+7.696*s,2.789*s,a,H.bronze,'fulcrum');
  const pivot=(r,d,n,c)=>{
    const v=Array.from({length:n},(_,i)=>[r*s*Math.sin(2*Math.PI*i/n),y+s*(9.08+r*Math.cos(2*Math.PI*i/n))]);
    k.section(p,a,v,d*s,c);
  };
  pivot(.593,1.217,full?24:12,H.bronze);
  pivot(.456,1.326,full?20:12,H.brass);
  pivot(.377,1.452,12,H.bronze);
  pivot(.276,1.532,12,H.gold);
  k.box(p,1.271*s,1.276*s,y+10.427*s,.15*s,H.brass,a);
  k.drum(p,.538*s,y+10.57*s,.294*s,H.bronze,8,.291*s,a);
  k.drum(p,.301*s,y+10.858*s,.316*s,H.brass,8,.448*s,a);
  k.drum(p,.445*s,y+11.169*s,.666*s,H.brass,6,.032*s,a);
}

function standard(k,p,a,y,s,full) {
  // Keep the court standard inside the circular altar. A broad gilded
  // sleeve carries the taller casting above the lower clock faces.
  if(s>1){
    turn(k,p,y,[[0,1.39,H.brass],[.2,1.54,H.bronze],[.35,1.51,H.gold],
      [.46,1.34,H.iron],[1.68,1.17,H.bronze],[2.26,1.21,H.gold],
      [2.37,1.19,H.brass],[1.91*s,1.01]],24);
    k.record(p,3.08,3.08,y,1.91*s,a,H.brass,'plinth');
  }else{
    for(const [w,b,h,R,c] of [[2.33,0,.18,2.33,H.slate],[2.24,.18,.224,2.018,H.pale],
    [2.097,.404,.18,2.097,H.marble],[1.92,.584,.147,1.774,H.brass],
    [1.75,.731,.362,1.406,H.iron],[1.406,1.093,.507,1.28,H.iron],
    [1.468,1.6,.17,1.481,H.bronze],[1.522,1.77,.082,1.522,H.brass]]){
      k.slab(box2(p,w*s,w*s,a),y+b*s,h*s,c,box2(p,R*s,R*s,a));
    }
    k.record(p,2.33*s,2.33*s,y,1.852*s,a,H.slate,'plinth');
  }
  k.record(p,1.348*s,1.348*s,y+1.84*s,6.051*s,a,H.iron,'post');
  turn(k,p,y,[[1.84,.674,H.bronze],[2.037,.506,H.brass],[2.173,.525,H.iron],
    [2.263,.481,s>1?H.brass:H.iron],[6.913,.481,H.brass],[6.992,.547,H.bronze],[7.141,.509,H.brass],
    [7.389,.668,H.bronze],[7.497,.746,H.brass],[7.623,.584,H.bronze],[7.891,.509]]
    .map(([h,r,c])=>[h*s,r*s,c]),full?16:8,a);
  if(full)for(let i=0;i<8;i++){
    const t=a+rad(i*45),q=at(p,t,0,.464*s);
    k.box(q,.221*s,.049*s,y+2.495*s,4.162*s,s>1?H.gold:H.slate,t);
    k.box(q,.145*s,.061*s,y+2.589*s,3.975*s,s>1?H.bronze:H.iron,t);
  }
  k.box(p,1.496*s,1.376*s,y+7.446*s,.174*s,H.brass,a);
}


// Three stays meet at the hook. Each link is an ellipse in the plane
// of the sloping stay. Rotate that plane by a quarter turn each pitch.
function stay(k,p,q,top,bottom,s) {
  const dx=q[0]-p[0],dz=q[1]-p[1],dy=bottom-top,r=Math.hypot(dx,dz);
  const n=14,L=Math.hypot(r,dy),pitch=L/n;
  k.record(lerp(p,q,.5),L,.232*s,(top+bottom-.232*s)/2,.232*s,angle(p,q),H.bronze,'chain',Math.atan2(dy,r));
  const U=[-dz/r,0,dx/r],V=[dx/L,dy/L,dz/L],N=[-dx*dy/(r*L),r/L,-dz*dy/(r*L)];
  const root=[p[0],k.y+top,p[1]];
  for(let j=0;j<n;j++){
    const eye=i=>{
      const u=Math.sin(i*Math.PI/4),v=Math.cos(i*Math.PI/4);
      return [[0,1],[1,1],[1,-1],[0,-1]].map(([b,face])=>{
        const x=u*(.116-b*.047)*s,y=pitch*(j+.5)+v*(pitch*.682-b*.05*s),z=.026*s*face;
        return root.map((c,m)=>c+V[m]*y+(j%2?U[m]*z-N[m]*x:U[m]*x+N[m]*z));
      });
    };
    let last=eye(0);
    for(let i=1;i<=8;i++){
      const edge=eye(i);
      for(let h=0;h<4;h++) {
        const v=(h+1)%4;
        k.batch.face([last[h],last[v],edge[v],edge[h]],j%2?H.brass:H.bronze,1,'band');
      }
      last=edge;
    }
  }
}

// A deep beaten dish with a rolled rim. The inside is visible from
// the bridges. The raised foot under the dish clears a jumping player.
function pan(k,p,a,top,s,full) {
  const y=top-5.15*s,n=full?28:14;
  k.record(p,3.664*s,3.664*s,y-.734*s,.847*s,a,H.brass,'pan');
  k.drum(p,.443*s,y-.96*s,.134*s,H.brass,12,.507*s);
  k.drum(p,.509*s,y-.836*s,.321*s,H.bronze,12,.781*s);
  turn(k,p,y,[[-.734,.411,H.bronze],[-.652,.913,H.brass],[-.563,1.19,H.bronze],
    [-.398,1.475,H.bronze],[-.257,1.646,H.brass],[-.04,1.777,H.bronze],
    [-.016,1.832,H.brass],[.079,1.828,H.gold],[.113,1.738]]
    .map(([h,r,c])=>[h*s,r*s,c]),n,a);
  const rim=(r,h)=>Array.from({length:n},(_,i)=>{
    const [x,z]=at(p,a+i*2*Math.PI/n,r*s);
    return [x,k.y+y+h*s,z];
  });
  let last=rim(1.738,.113);
  for(const [r,h] of [[1.581,-.171],[1.362,-.329],[1.098,-.453],[.657,-.538]]){
    const low=rim(r,h);
    for(let j=0;j<n;j++){
      const l=(j+1)%n;
      k.batch.face([last[j],low[j],low[l],last[l]],s>1?H.gold:H.brass,1,'band');
    }
    last=low;
  }
  if(full) {
    hoop(k,p,top-.083*s,.478*s,.093*s,.114*s,H.bronze,a+Math.PI/2,0,360,16);
    chain(k,p,top-.467*s,top-1.056*s,a,.133*s);
  }
  for(let j=0;j<3;j++){
    const q=polar(p,1.695*s,a*180/Math.PI+120*j);
    if(full){
      stay(k,p,q,top-1.056*s,y+.07*s,s);
      hoop(k,q,y+.124*s,.176*s,.058*s,.115*s,H.bronze,a+rad(j*120),0,360,10);
    } else rod(k,p,q,top-.027*s,y+.072*s,.051*s,H.bronze);
  }
}

export function scales(k,p,a=0,s=1,y=0) {
  const full=s>=.8;
  standard(k,p,a,y,s,full);
  for(const sign of sides) {
    const pin=at(p,a,sign*6.91*s),top=y+s*(8.68-sign*.42);
    arm(k,p,a,y,s,sign,full);
    pan(k,pin,a,top,s,full);
  }
  fulcrum(k,p,a,y,s,full);
}
