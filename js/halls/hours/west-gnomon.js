// The three instruments are identical in scale. In the side elevation
// u runs from the heel towards XII, h measures up from the marble deck.
import { ShapeUtils, Vector2, Vector3 } from '../../three.js';
import { H, rad, at, box2, hoop } from './kit.js';

const sides=[-1,1], a=rad(-90);
const slope=15.22/17.92, ridge=u=>1.28+(u+8.52)*slope;
const point=(p,k)=>(u,h,v=0)=>[p[0]+v,k.y+h,p[1]-u];
const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const bend=(A,B,C,D,n=10)=>series(n,t=>{
  const s=1-t;
  return A.map((x,i)=>s**3*x+3*s*s*t*B[i]+3*s*t*t*C[i]+t**3*D[i]);
});

// Turn a sequence of collars on one centreline, including the ferrules
// on the inclined stays. Their ends are cut square to the shaft.
function turned(k,from,to,profile,n=10) {
  const origin=new Vector3(...from),run=new Vector3(...to).sub(origin);
  const up=Math.abs(run.y)>.95*run.length()?new Vector3(0,0,1):new Vector3(0,1,0);
  const x=run.clone().cross(up).normalize(),y=run.clone().cross(x).normalize();
  const circle=Array.from({length:n},(_,i)=>{
    const t=i*Math.PI*2/n;
    return x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t));
  });
  let before;
  for(const [f,r,c] of profile) {
    const p=origin.clone().addScaledVector(run,f);
    const after=circle.map(v=>p.clone().addScaledVector(v,r).toArray());
    if(before)for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      k.batch.face([before[i],before[j],after[j],after[i]],c);
    }
    else k.batch.face(after.slice().reverse(),c);
    before=after;
  }
  k.batch.face(before,profile.at(-1)[2]);
}

// The bronze sole bridges a real cleft between the two marble pieces.
// Follow the taper in the walking boundary and in the contact check.
function shoe(k,p) {
  const pos=(u,v=0)=>at(p,a,u,v);
  const outline=(rows,f=1)=>[...rows.map(([u,w])=>pos(u,-f*w)),
    ...rows.slice().reverse().map(([u,w])=>pos(u,f*w))];
  const heel=[[-8.6,1.22],[-7.8,1.77],[-1,3],[1.87,3]];
  const toe=[[2.32,2.98],[5.8,2.77],[8.3,1.55]];
  const sole=outline([...heel,...toe]);
  k.stop(sole);
  k.slab(sole,0,.19,H.bronze);
  for(const rows of [heel,toe]) {
    let y=.19,f=1;
    for(const [z,t,tone] of [[.36,1,H.marble],[.42,.97,H.white],[.52,.92,H.marble],
        [.72,.88,H.pale],[.78,.885,H.marble],[.84,.934,H.white],[.89,.944,H.pale],
        [.96,.944,H.white],[1,.917,H.marble],[1.035,.878,H.white]]) {
      k.slab(outline(rows,f),y,z-y,tone,outline(rows,t));
      y=z; f=t;
    }
    const l=rows[0][0],r=rows.at(-1)[0];
    if(k.fit)for(let i=1;i<rows.length;i++){
      const [u,w]=rows[i-1],[v,t]=rows[i],n=Math.ceil((v-u)/.5);
      for(let j=0;j<n;j++){
        const f=(j+.5)/n;
        k.record(pos(u+(v-u)*f),(v-u)/n,2*(w+(t-w)*f),0,y,a,H.marble,'shoe');
      }
    }
    const plate=pos((l+r)/2);
    k.box(plate,r-l,2.04,y,.081,H.bronze,a);
    k.slab(box2(plate,r-l,2.04,a),1.116,.059,H.brass,box2(plate,r-l-.1,1.9,a));
    k.box(plate,r-l-.1,1.83,1.175,.16,H.bronze,a);
    // Threaded pins either side of the slot hold the two seats down.
    for(const s of sides) {
      const lug=pos(rows===heel?1.43:2.75,s*1.14);
      k.box(lug,.49,.76,1.025,.092,H.bronze,a);
      k.drum(lug,.2,1.117,.049,H.brass,12);
      k.drum(lug,.142,1.166,.099,H.iron,6,.124);
    }
  }
  k.box(pos(2.095),.45,2.75,.19,.762,H.bronze,a);
  k.box(pos(2.095),.45,2.41,.952,.064,H.brass,a);
}

// A raised chased line with a peaked cross-section, cast on both cheeks.
// Each path can taper as it winds in, like the cut of a graver.
function chase(k,P,path,width,depth=.746,colour=H.brass,rise=.088) {
  for(const side of sides) {
    let prev;
    for(const [i,[u,y]] of path.entries()) {
      const [l,b]=path[Math.max(i-1,0)],[r,t]=path[Math.min(i+1,path.length-1)];
      const w=(typeof width==='function'?width(i/(path.length-1)):width)/2;
      const d=w/Math.hypot(r-l,t-b),x=d*(b-t),z=d*(r-l);
      const face=(v,h,f)=>P(v,h,side*f);
      const row=[face(u+x,y+z,depth),face(u,y,depth+rise),face(u-x,y-z,depth)];
      if(side<0)row.reverse();
      if(prev) {
        k.batch.face([prev[0],prev[1],row[1],row[0]],colour);
        k.batch.face([prev[1],prev[2],row[2],row[1]],colour,.76);
      } else k.batch.face(row.slice().reverse(),colour);
      prev=row;
    }
    k.batch.face(prev,colour);
  }
}

// The two castings end at different angles on one circular opening.
// Triangulate their concave profiles once, then turn over for the back.
function cheek(k,P,points) {
  const rim=points.map(p=>new Vector2(...p));
  const triangles=ShapeUtils.triangulateShape(rim,[]);
  for(const s of sides) {
    const face=points.map(([u,h])=>P(u,h,.754*s));
    for(const [i,j,t] of triangles)
      k.batch.face(s===1?[face[i],face[j],face[t]]:[face[t],face[j],face[i]],H.dark,1,'smooth');
  }
  points.forEach(([u,h],i)=>{
    const [v,b]=points[(i+1)%points.length];
    k.batch.face([P(u,h,-.754),P(v,b,-.754),P(v,b,.754),P(u,h,.754)],H.bronze,1,'smooth');
  });
}

function casting(k,p) {
  const P=point(p,k),eye=at(p,a,2.1);
  const sweep=(start,end,n)=>series(n,f=>{
    const t=rad(start+f*(end-start));
    return [2.1+2.69*Math.sin(t),3.93+2.69*Math.cos(t)];
  });
  const outer=bend([5.057,5.37],[4.38,7.42],[4.62,10.35],[6.51,12.26],18);
  const foot=bend([7.99,1.26],[6.86,1.39],[5.81,1.92],[5.27,3.23]);
  cheek(k,P,[[-8.36,1.235],[1.18,1.235],...sweep(-160,64,48),...outer,[6.5,13.48]]);
  cheek(k,P,[[3.12,1.235],...foot,...sweep(103,158,14)]);
  for(const [start,end] of [[-165,64],[103,165]]) {
    hoop(k,eye,3.93,3.04,.39,1.81,H.bronze,a,start,end,Math.ceil((end-start)/5));
    hoop(k,eye,3.93,2.988,.281,1.91,H.brass,a,start,end,Math.ceil((end-start)/5));
    hoop(k,eye,3.93,2.722,.061,1.946,H.gold,a,start,end,Math.ceil((end-start)/5));
  }
  // Fold the outer flange across the entire exposed edge.
  for(const curve of [outer,foot]) {
    const inner=curve.map(([x,y],i)=>{
      const f=i/(curve.length-1);
      return curve===outer?[x-.375,y]:[x-.37*f,y-.15*(1-f)];
    });
    for(let i=1;i<curve.length;i++){
      const q=[inner[i-1],curve[i-1],curve[i],inner[i]];
      k.section(p,a,q,1.8,H.bronze);
    }
    chase(k,P,curve.map(([x,y],i)=>[(x+inner[i][0])/2,(y+inner[i][1])/2]),
      curve===outer?.34:t=>.1+.22*t,.896,H.brass,.064);
  }
  const scroll=(u,y,r,start,end,w)=>{
    const spiral=series(39,f=>{
      const t=rad(start+(end-start)*f),v=r*(1-.91*f);
      return [u+v*Math.cos(t),y+v*Math.sin(t)];
    });
    chase(k,P,spiral,f=>w*(1-.55*f));
    turned(k,P(u,y,-.928),P(u,y,.928),[[0,w*.28,H.gold],[.04,w*.51,H.brass],
      [.96,w*.51,H.bronze],[1,w*.28,H.gold]]);
  };
  // Acanthus in the heel. Smaller unfurling tips distinguish the two
  // sections of the split ring even when the sight is edge on.
  scroll(-2.43,3.12,1.75,-142,405,.264);
  scroll(3.27,8.19,.95,52,628,.163);
  scroll(5.27,1.83,.412,94,-375,.126);
  const leaf=(b,c,d,e,w)=>
    chase(k,P,bend(b,c,d,e),t=>.036+w*(1-t)*Math.sqrt(t)*2.6);
  leaf([-2.76,4.02],[-3.52,3.33],[-3.7,2.34],[-2.12,2.24],.234);
  leaf([-3.57,1.85],[-4.36,2.31],[-3.77,3.73],[-2.98,4.53],.193);
  leaf([-3.78,2.18],[-4.68,1.31],[-4.69,2.94],[-5.15,2.84],.175);
  leaf([-1.96,1.56],[-.69,1.72],[-.85,3.97],[-1.42,4.84],.193);
  leaf([-1.35,4.63],[-1.82,5.9],[-.39,6.16],[-.68,5.13],.248);
  leaf([-.63,4.16],[-.22,5.05],[-.26,5.63],[.48,6.13],.134);
  leaf([-1.01,3.58],[-1.71,5.26],[-2.63,4.34],[-2.13,3.96],.152);
  leaf([-6.41,1.36],[-5.76,1.33],[-5.83,2.01],[-5.05,2.21],.131);
  leaf([-5.64,1.74],[-5.31,1.92],[-5.4,1.32],[-4.87,1.46],.098);
  leaf([2.26,8.08],[3.18,7.89],[3.89,7.39],[4.27,6.54],.128);
  leaf([2.45,8.09],[2.86,8.86],[3.24,9.46],[4.24,9.87],.13);
  leaf([4.12,9.61],[3.95,8.73],[4.41,7.69],[4.32,6.38],.131);
  leaf([4.77,1.45],[5.12,1.87],[5.1,2.14],[5.16,2.43],.084);
}

// A recessed blued-steel web shows through each old break. The two
// matching sides of a broken cap share the same irregular cut in plan.
function edge(k,p,phase) {
  const P=point(p,k);
  const cuts=[-8.52,-5.03,-2.16,-.26,3.76,6.47,9.4];
  const web=[[-.829,1.98],[.829,1.98],[.829,.253],[-.829,.253]];
  const cap=[[-.953,.661],[-.887,.792],[.887,.792],[.953,.661],[.953,.34],[.557,.022],[-.557,.022],[-.953,.34]];
  const top=[[-.62,.102],[.62,.102],[.51,0],[.085,0],[-.183,0],[-.51,0]];
  const joint=(i,x)=>.14*Math.sin(x*6+i+phase)+.088*x;
  const section=(loop,i,s)=>{
    const tip=i===cuts.length-1,scale=tip?.023:i===0?.172:1;
    return loop.map(([x,d])=>{
      const u=cuts[i]+(tip||i===0||loop===web?0:joint(i,x)+s*(i%2?.091:.029));
      // Bury the web under the volutes below the pivot. At the
      // heel the cast lip spreads flat across its seat.
      const width=loop===web&&i<3?.842:i===0?.938:scale;
      return P(u,ridge(u)-d*scale,x*width);
    });
  };
  for(let i=1;i<cuts.length;i++) {
    for(const [loop,c] of [[web,i===cuts.length-1?H.bronze:H.ink],[cap,H.brass],[top,i===3?H.brass:H.gold]]) {
      const from=section(loop,i-1,1),to=section(loop,i,-1);
      // The broken end faces are not planar. Split each along a ray to
      // its centre instead of fanning triangles from a fractured corner.
      const end=(points,flip)=>{
        const middle=points.reduce((v,q)=>v.map((x,j)=>x+q[j]/points.length),[0,0,0]);
        points.forEach((v,j)=>{
          const w=points[(j+1)%points.length];
          k.batch.face(flip?[w,v,middle]:[v,w,middle],H.bronze);
        });
      };
      end(from,false);end(to,true);
      for(let j=0;j<loop.length;j++) {
        const v=(j+1)%loop.length;
        k.batch.face([from[j],to[j],to[v],from[v]],loop===cap&&j===1?H.bronze:c,1,'smooth');
      }
    }
  }
  // Three cracks fork away from the scars through the gilding.
  for(const [i,s] of [[1,1],[3,-1],[4,1]]) {
    const v=cuts[i]+joint(i,-.41*s);
    const line=[[-.16,-.47],[.32,-.183],[.489,-.23],[.62,.16],[1.09,.5]];
    for(let j=1;j<line.length;j++){
      const mark=([offset,x],w)=>P(v+offset*s+w,ridge(v+offset*s+w)+.011,x*s);
      const a=line[j-1],b=line[j];
      k.batch.face([mark(a,-.029),mark(b,-.017),mark(b,.017),mark(a,.029)],H.ink);
    }
  }

  const along=(u,d)=>[u,ridge(u)-d];
  chase(k,P,[along(-.26,1.88),along(6.451,1.88)],.343,.816,H.brass,.123);
  chase(k,P,[[-7.75,1.4],along(-.26,.855)],.122,.744,H.brass,.078);
  chase(k,P,[along(-.26,.83),along(6.45,.83)],.089,.821,H.bronze,.059);
  for(const start of [1.38,2.05,2.67,4.37,4.87,5.38]){
    chase(k,P,bend(along(start,1.755),along(start+.04,1.29),
      along(start+.31,.983),along(start+.84,.85),6),.054,.82,H.brass,.047);
  }
  k.record(at(p,a,.46),23.51,1.84,7.25,1.51,a,H.ink,'spine',Math.atan(slope));
}

// The sight is square to the sloping hand. Its two inclined stays
// pass behind all three rings and land on the flanks of the toe.
function sight(k,p) {
  const P=point(p,k),u=-.26,h=7.65,centre=at(p,a,u);
  const lean=Math.atan(slope),c=Math.cos(lean),s=Math.sin(lean);
  const band=(r,w,d,colour,n=56)=>hoop(k,centre,h,r,w,d,colour,0,0,360,n,lean);
  band(3.79,.422,.329,H.bronze);
  band(3.781,.099,.412,H.brass);
  band(3.482,.075,.412,H.brass);
  band(3.694,.212,.353,H.iron);
  band(2.959,.325,.31,H.bronze,48);
  band(2.92,.176,.373,H.brass,48);
  band(1.814,.241,.391,H.brass,40);
  const atRim=(theta,r,d=0)=>{
    const t=rad(theta),y=r*Math.cos(t);
    return P(u-y*s-d*c,h+y*c-d*s,r*Math.sin(t));
  };
  for(let i=0;i<36;i++){
    const j=i*10,w=i%3?.44:1.31;
    const row=z=>[[j-w,3.449],[j+w,3.449],[j+w,3.717],[j-w,3.717]].map(([t,r])=>atRim(t,r,z));
    k.shell(row(-.191).reverse(),row(.191).reverse(),i%3?H.brass:H.gold);
  }
  k.record(centre,8.08,.176,h-.088,.176,0,H.iron,'trunnion');
  turned(k,P(u,h,-4.04),P(u,h,4.04),[[0,.043,H.gold],[.019,.157,H.brass],
    [.033,.161,H.bronze],[.039,.088,H.brass],[.961,.088,H.iron],
    [.967,.161,H.brass],[.981,.161,H.bronze],[1,.043,H.gold]]);
  for(const side of sides) {
    const seat=at(p,a,5.38,side*2.04);
    k.box(seat,.924,.77,1.03,.105,H.bronze,a);
    k.slab(box2(seat,.851,.742,a),1.135,.093,H.brass,box2(seat,.721,.577,a));
    k.section(seat,a,[[-.355,1.2],[-.117,1.619],[.117,1.619],[.355,1.2]],.54,H.bronze);
    turned(k,P(5.38,1.42,side*1.71),P(5.38,1.42,side*2.37),[
      [0,.107,H.iron],[.17,.177,H.brass],[.84,.177,H.bronze],[1,.113,H.brass]]);
    turned(k,P(5.38,1.42,side*2.04),P(.14,7.93,side*1.073),[
      [0,.124,H.iron],[.053,.161,H.bronze],[.059,.177,H.brass],[.071,.104,H.brass],
      [.374,.104,H.iron],[.38,.169,H.bronze],[.395,.159,H.brass],[.443,.146,H.brass],
      [.45,.172,H.bronze],[.456,.099,H.brass],[.888,.098,H.iron],[.902,.161,H.brass],
      [.943,.158,H.bronze],[.959,.192,H.brass],[1,.183,H.iron]]);
    turned(k,P(u,h,.68*side),P(u,h,1.42*side),[
      [0,.461,H.bronze],[.41,.422,H.brass],[.517,.318,H.bronze],
      [.76,.298,H.iron],[.86,.212,H.brass],[1,.181,H.gold]],12);
    turned(k,atRim(0,3.594*side),atRim(0,4.116*side),[
      [0,.133,H.bronze],[.31,.184,H.brass],[.41,.176,H.bronze],[1,.022,H.gold]],6);
  }
}

export function gnomon(k,p) {
  shoe(k,p);
  casting(k,p);
  k.record(at(p,a,-2.56),3.35,1.48,1.22,4.28,a,H.dark,'cheek');
  k.record(at(p,a,3.4),2.3,1.48,6.57,4.22,a,H.dark,'cheek');
  edge(k,p,Math.sign(p[0]));
  sight(k,p);
}
