// Admiralty Pier. Work back from the same lofted lines as the hull so
// that the holes are real, including when seen from the last gangway.
import { WORKS } from './made.js';
import { mix3, pick } from './bench.js';
import { B, F, W, lantern, shade } from './parts.js';

export function gunDecks(k,on,e,lo,hi) {
  const row=Array.from({length:hi-lo+1},(_,j)=>j+lo);
  const q=(i,h,d)=>on(i,h,e,-d), dark=shade(W('tar'),.32);
  const skin=(start,end,depth,ink)=>k.sheet(row.map(i=>[q(i,start,depth),q(i,end,depth)]),ink,{both:true,along:true});
  // The inner lining and the back of the hold are different surfaces.
  // The eye can follow each snapped beam another four metres inboard.
  skin(.4,.8,4,dark);
  for(const i of [lo,hi]) k.sheet([.4,.6,.8].map(h=>[q(i,h,.16),q(i,h,4)]),W('timber'),{both:true});
  for(const h of [.4,.6,.8]) {
    const lip = row.map(i=>q(i,h,.02));
    k.beam(lip,.43,.25,W('tar'));
    k.beam(row.map(i=>q(i,h+.012,-.17)),.12,.077,B('aged'));
    for(let j=0;j<row.length-1;j++) {
      const i=row[j], r=pick(i,h,e);
      const tip=.16+r*.86, ink=shade(W('oak'),.57+.43*r);
      const torn=h!==.8 && (j+e+(h===.4?1:0))%4===0;
      for(const t of [0,.5]) {
        const length=torn?tip+t*.62:.19;
        const pt=(u,d)=>mix3(q(i,h,d),q(i+1,h,d),u);
        const d=pt(t+.24,4.1), b=pt(t+.24,length);
        k.beam([d,b],.47,.17,ink,{taper:u=>1-(torn?.16:0)*u});
        if(torn)k.beam([mix3(d,b,.72),pt(t+.13,length-.17)],.12,.173,W('bone'),{taper:u=>1-.9*u});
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
  for(const [i,h] of [[lo+4,.6],[hi-4,.4]]) {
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
        k.spindle(pt(u,.39,z-.09*s),pt(u,.39,z+.1*s),
          [[.24,0],[.29,.15],[.29,.8],[.24,1],[0,1]],F('rust'),{n:12});
        k.spindle(pt(u,.39,z),pt(u,.39,z+.16*s),[[.08,0],[.08,.88],[0,1]],B('aged'));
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
