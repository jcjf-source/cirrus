// Admiralty Pier. Work back from the same lofted lines as the hull so
// that the holes are real, including when seen from the last gangway.
import { WORKS } from './made.js';
import { mix3, pick } from './bench.js';
import { B, F, W, lantern, shade, rivet } from './parts.js';

// Two complete guns. The 4.08 m fore-and-aft spacing clears their
// flared bands at the crossing. Each trunnion sits in a pair of
// iron saddles on the knees of its own gallery.
export function gunGate(k,s,centre) {
  const z=-130-2.04*s, r=1.42, oak=shade(W('oak'),.68), tar=W('tar');
  const A=[s*centre,12.82], Z=[-s*7.4,22.68];
  const pt=(x,y,v=0)=>[s*x,k.y+y,z+v];
  const P=(t,v=0,dy=0)=>pt(centre+(Z[0]*s-centre)*t,A[1]+(Z[1]-A[1])*t+dy,v);
  WORKS.barrel(k,[A[0],z],[Z[0],z],A[1],Z[1],r,'bronze');
  for(const t of [.09,.311,.46,.67]) {
    const band=['brass',[.24,.35,.27]];
    k.spindle(P(t),P(t+.018),[[r*.82,0],[r*1.17,.22],[r*1.17,.78],[r*.82,1]],band,{n:22});
  }
  // Bind both cheeks to the gallery floors, outside the gilded
  // window jambs. The carriage is offset towards the bow on one hull
  // and the stern on the other so the two barrels can pass.
  const rail=4.79, beds=[3.95*1.24,6.75*1.24], axle=.42;
  for(const h of beds) {
    k.beam([pt(rail,h,-2.34),pt(rail,h,2.34)],.84,.67,tar);
    for(const d of [-1,1]){
      const z=d*r*1.38;
      k.beam([pt(rail,h,z),pt(6.76,h,z)],.86,.51,oak);
      k.beam([pt(rail,h-.38,z),pt(rail,h+.44,z)],1.06,.96,F('black'));
      rivet(k,pt(rail,h,z+d*.49),[0,0,d],.18,B());
    }
  }
  for(const d of [-1,1]) {
    const v=d*r*1.38, up=[0,0,1];
    k.beam([pt(rail,beds[0],v),pt(rail,beds[1],v),pt(4.04,13.5,v),P(axle,v,-.54)],.87,.55,tar,{up});
    k.beam([pt(rail,beds[1],v),pt(4.97,12.1,v),P(.306,v,-1.38),P(axle,v,-.66)],.78,.62,oak,{up});
    k.beam([pt(rail,beds[1],v),P(.37,v,-2.06)],.28,.66,F('iron'),{up});
    k.beam([P(axle-.039,v,-.57),P(axle+.039,v,-.57)],.69,.65,F('black'));
    k.spindle(P(axle,d*r*1.48),P(axle,d*r*1.69),
      [[.3,0],[.54,.14],[.54,.8],[.37,1],[0,1]],B('aged'),{n:14});
    rivet(k,P(axle,d*r*1.69),[0,0,d],.19,B());
  }
  k.beam([P(axle,-2.26,-1.86),P(axle,2.26,-1.86)],.9,.56,tar);
  // Oak sleepers and wedges take the weight off the rudders.
  for(const v of [-1.9,1.8]) {
    const at=x=>[(centre+x)*s,-130+v];
    k.box(at(0),9.56,.81,-.06,.37,tar);
    for(const d of [-1,1]) {
      const p=(x,h)=>[(centre+x*d)*s,k.y+h,-130+v];
      k.beam([p(2.62,.23),p(4.4,2.42)],.45,.74,oak,{up:[0,0,1]});
      k.box(at(d*4.25),.54,.77,.26,1.98,tar);
      k.box(at(d*4.25),.6,.8,.48,.19,F('iron'));
    }
  }
}

export function gunDecks(k,on,e,lo,hi) {
  const row=Array.from({length:hi-lo+1},(_,j)=>j+lo);
  const q=(i,h,d)=>on(i,h,e,-d), dark=shade(W('tar'),.32);
  const skin=(start,end,depth,ink)=>k.sheet(row.map(i=>[q(i,start,depth),q(i,end,depth)]),ink,{both:true,along:true});
  const guns=[[lo+4,.6],[hi-4,.4]];
  // The inner lining and the back of the hold are different surfaces.
  // The eye can follow each snapped beam another four metres inboard.
  skin(.4,.8,4,dark);
  for(const i of [lo,hi]) k.sheet([.4,.6,.8].map(h=>[q(i,h,.16),q(i,h,4)]),W('timber'),{both:true});
  for(const h of [.4,.6,.8]) {
    const lip = row.map(i=>q(i,h,.02));
    k.beam(lip,.43,.25,W('tar'));
    k.beam(row.map(i=>q(i,h+.012,-.17)),.12,.077,B('aged'));
    for(let j=0;j<row.length-1;j++) {
      const i=row[j];
      // The frame spacing varies as the ribs turn in towards the prow.
      // Scribe the board ends to both frames. Keep both bays under a
      // carriage sound and break the others back from the lip.
      const pt=(u,d)=>mix3(q(i,h,d),q(i+1,h,d),u);
      const span=Math.abs(pt(0,0)[2]-pt(1,0)[2]);
      const n=Math.max(2,Math.round(span/.44)), half=.014/span;
      const sound=guns.some(([b,y])=>y===h&&(i===b||i===b-1));
      const torn=!sound && h!==.8 && (j+e+(h===.4?1:0))%4===0;
      for(let t=0;t<n;t++) {
        const a=t/n+half, b=(t+1)/n-half;
        const end=torn?.7+pick(i,h,e+t)*.96:.16;
        const board=[pt(a,4.1),pt(b,4.1),pt(b,end),pt(a,end)];
        const layer=v=>board.map(([x,y,z])=>[x,y+v,z]);
        k.prism(layer(-.12),layer(.098),shade(W('oak'),.57+.43*pick(t,i,e)),{b:.012});
        if(torn)k.beam([pt((a+b)/2,end+.42),pt(a,end-.34)],.125,.184,W('bone'),{taper:u=>1-.9*u});
      }
      if (h!==.8) {
        // The lower hold is dark. A broken board mustn't show sky or
        // the bright bed of salt through the unseen side of the hull.
        const under=(j,d)=>{const [x,y,z]=q(j,h,d);return [x,y-.15,z];};
        k.sheet([[under(i,.2),under(i,4.02)],[under(i+1,.2),under(i+1,4.02)]],dark,{both:true});
      }
    }
  }
  for (const i of row) {
    if(i!==hi && (i-lo)%3)continue;
    k.beam([q(i,.365,.09),q(i,.6,.09),q(i,.82,.09)],.35,.39,W('timber'),{up:[0,0,1]});
    for(const h of [.4,.6]) {
      k.beam([q(i,h+.019,1.72),q(i,h+.127,.27)],.25,.22,W('oak'),{up:[0,0,1]});
      k.beam([q(i,h,.17),q(i,h,4.1)],.28,.32,shade(W('timber'),.7));
      k.beam([q(i,h+.014,-.168),q(i,h+.076,-.165)],.21,.05,F('rust'),{up:[1,0,0]});
    }
  }
  // Two remaining guns, recoiled inside the break. No muzzle projects
  // into the passage beneath the great crossed guns.
  for(const [i,h] of guns) {
    const A=q(i,h,3.37),Z=q(i,h,.14);
    // The carriage, sole boards and barrel all sit on this section's
    // own deck height. The trunnion bears in the two iron saddles.
    const pt=(u,h,z=0)=>{
      const [x,y,v]=mix3(A,Z,u);
      return [x,y+h,v+z];
    };
    for(const s of [-1,1]){
      k.beam([pt(-.04,.135,.47*s),pt(.72,.135,.47*s)],.34,.14,W('tar'));
      k.beam([pt(.01,.41,.47*s),pt(.67,.41,.47*s)],.23,.44,W('oak'));
      k.beam([pt(.19,.71,.47*s),pt(.54,.71,.47*s)],.24,.19,W('timber'));
      k.beam([pt(.32,.8,.47*s),pt(.52,.8,.47*s)],.28,.09,F('iron'));
      for(const u of [.09,.6]) {
        const z=.65*s;
        k.spindle(pt(u,.385,z-.09*s),pt(u,.385,z+.1*s),
          [[.24,0],[.29,.15],[.29,.8],[.24,1],[0,1]],F('rust'),{n:16});
        k.spindle(pt(u,.385,z),pt(u,.385,z+.16*s),[[.08,0],[.08,.88],[0,1]],B('aged'));
      }
    }
    k.tube([pt(.42,.89,-.62),pt(.42,.89,.62)],.106,F('black'),{n:10});
    WORKS.barrel(k,[A[0],A[2]],[Z[0],Z[2]],A[1]-k.y+.81,Z[1]-k.y+1,.39,false);
  }
  for(const [i,h] of [[lo+1,.6],[hi-2,.6],[lo+6,.4]]) {
    const top=q(i,h+.2,1.38), base=[top[0],top[1]-1.72,top[2]];
    k.tube([top,[top[0],base[1]+1.14,top[2]]],.032,F('iron'),{n:6});
    lantern(k,base,1,{strength:.86,reach:5,halo:.77});
  }
}
