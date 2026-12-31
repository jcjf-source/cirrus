// 02. Three stations on the high dry line. The drawn rooms are much
// further apart than one 12 m machine bay. Keep each hammer in its own
// named room and carry the 12 m pitch through the line of iron frames.
import {made} from './made/made.js';
import {
  F,at,chain,frame,hoop,lamp,motion,pier,polar,rad,rod,
  routeGate,sides,truss,
} from './works.js';
import { channel,grille,hub,pit,run,tram } from './deck.js';
import { anvil,hammer,plume,stock } from './forge.js';
import { gallery,hook,reserve,slotted,trestle,walkway,works } from './yards.js';

function rack(k,p,a){
  for(const s of sides){
    const q=at(p,a,s*2.51);
    k.box(q,3.4,3.16,0,1.12,F.black,a);
    k.box(q,3.1,3.64,1.12,.72,F.steel,a);
    k.box(q,1.58,1.74,1.84,1.31,F.iron,a);
    k.box(q,2.07,2.19,3.14,.52,F.copper,a);
    k.stop([[-1.7,-1.82],[-1.7,1.82],[1.7,1.82],[1.7,-1.82]].map(([x,z])=>at(q,a,x,z)));
  }
}

export const craneHammer=made('craneHammer',function craneHammer(k){
  // A fixed cantilever and a travelling tool. Two bellows rods keep the
  // head vertical. Their sliding ends never clear the upper sleeve.
  const b=[-69,-118],head=[-60,-118];
  pier(k,b,0,13.82,4.73,6.72);
  truss(k,[-64,-118],0,13.98,11.73,2.27,3.84);
  for(const s of sides){
    const v=s*1.67;
    rod(k,at(b,0,0,v),at(b,0,5.16,v),7.02,12.02,.49,F.bronze);
    k.box(at(head,0,0,v),3.25,.61,9.64,4.36,F.black);
    hoop(k,at(head,0,0,v),11.02,1.31,.27,.86,F.brass,0,0,360,20);
  }
  k.box(head,2.94,3.39,9.69,4.25,F.iron);
  anvil(k,head,0,.8);
  const y=4.54;
  motion(k,head,y,0,'slide',1.09,()=>{
    for(const v of sides)k.drum(at(head,0,v*.78),.27,y+1.03,6.78,F.steel,8);
    k.box(head,3.51,3.49,y,1.7,F.black);
    k.box(head,3.64,3.62,y+.21,.27,F.copper);
    k.box(head,2.98,3.02,y+1.68,.53,F.steel);
  },1.29,2.11);
});

function fourPits(k) {
  const p=[-38,-118];
  hub(k,15.32,{steel:true});
  for(const a of [45,135,225,315]){
    const q=polar(p,25.72,a);
    pit(k,q,rad(a),10.2,5.91,false,3.16);
    plume(k,q,-2.84,1.88,6.7,true);
    // Two side feeds run down each bank, ending at the toe of the rail.
    for(const s of sides){
      const from=at(q,rad(a),s*5.36,3.18),to=at(q,rad(a),s*5.36,9.71);
      channel(k,from,to,.82);
    }
  }
  craneHammer(k);
  gallery(k,[-38,-146.43],0,2,11.6,17);
  hook(k,[-38,-146.43],0,16.91,6.13);
  grille(k,[-12,-118],Math.PI/2,12,6,true);
  for(const z of [-124,-112])lamp(k,[-8,z],0,6.4);
}

export const dry={
  folder:'the-hammer',
  rooms:{
    'dry-line-entry'(k){
      routeGate(k,'p-dle-fh',5.17,false,15.2,true);
      run(k,'p-dle-fh',31);
      gallery(k,[-183,102.6],0,3,11,14.2,true);
      for(const x of [-194,-183,-172])hook(k,[x,102.6],0,14.12,6.21);
      stock(k,[-184,130],0,6);
      for(const x of [-201,-170])plume(k,[x,138],-12,4.51,22);
    },
    'first-hammer-bay'(k){
      hammer(k,[-76,142],Math.PI);
      for(const s of sides){
        const x=-76+s*12;
        frame(k,[x,142],Math.PI,9.55,14,2.38,4.9);
        hook(k,[x,142],Math.PI,12.08,6.21);
        channel(k,[-76+s*4,136],[-76+s*4,129],1.37);
        channel(k,[-76+s*4,129],[-76+s*23,129],1.37);
      }
      run(k,'p-dle-fh',22.18,true);
      run(k,'p-fh-sh',23.7);
      grille(k,[-97,110],0,13,7,true);
      stock(k,[-51,136],0,5.29);
    },
    'second-hammer-deck'(k){
      hammer(k,[46,102],Math.PI,{phase:2*Math.PI/3});
      gallery(k,[27,103],0,1,11.8,16);
      for(const z of [79.38,97.92])rack(k,[67.2,z],Math.PI/2);
      run(k,'p-sh-th',15.7);
      hub(k,10.08,{steel:true,heated:true});
      channel(k,[46,98.6],[61,98.6]);
      grille(k,[32,85],Math.PI/2,13,5,true);
    },
    'anvil-die-vault'(k){
      reserve(k,[122,92],Math.PI/2);
      for(const s of sides)anvil(k,[112,92+s*8],0,.79);
      grille(k,[111,92],0,9,7);
    },
    'steam-overlook'(k){
      const p=[-84,4];
      pit(k,p,Math.PI/2,12,6,true,4.3,.27);
      for(const z of [1,7])plume(k,[-84,z],-.71,2.61,8.41);
      frame(k,[-84,4],Math.PI/2,16,13,1.93,2.67);
      for(const z of [1,7])chain(k,[-84,z],11.22,2.68,.135);
      grille(k,[-66,4],Math.PI/2,20,12);
      for(const z of [-3,11])lamp(k,[-51,z],0,5.79);
    },
    'third-hammer-frame'(k){
      hammer(k,[76,-42],Math.PI/2,{phase:4*Math.PI/3});
      for(const s of sides){
        const q=[76,-42+s*12];
        frame(k,q,Math.PI/2,9.55,14,2.38,4.9);
        plume(k,[84,q[1]],-8,4.28,21);
      }
      run(k,'p-sh-th',17,true);
      grille(k,[57,-44],0,15,8,true);
      routeGate(k,'p-th-four',11.12,false,14.11,true,2.16);
      stock(k,[38,-30],0,5.22);
    },
    'four-pit-deck':fourPits,
    'mould-bridge-exit'(k){
      routeGate(k,'p-four-exit',6.26,true,15.7);
      run(k,'p-four-exit',18,true);
      reserve(k,[-171,-162],Math.PI/2,'ingots');
      gallery(k,[-154,-175],0,2,13,13.4);
      hook(k,[-147.5,-175],0,13.64,5.16);
      grille(k,[-156,-151],0,14,4,true);
    },
  },
  roads:{
    'p-dle-fh'(k,b){tram(k,b);slotted(k,b);},
    'p-fh-sh':tram,
    'p-sh-ov'(k,b){walkway(k,b);trestle(k,b,.33,12,true);},
    'p-sh-th'(k,b){tram(k,b);trestle(k,b,.65,11.2);},
    'p-th-four':slotted,
    'p-fh-ov':walkway,
    'p-ov-four':walkway,
    'p-four-exit':tram,
  },
  views:{
    'dry-line-entry':[[-8,0,-94,9,10],[-62,23,[-180,8,117],44,51]],
    'first-hammer-bay':[[-5,-7,-167,8,10],[161,23,[-76,9,129],47,51]],
    'second-hammer-deck':[[-3,-5,-172,7,11],[-152,23,[46,12,90],48,53]],
    'anvil-die-vault':[[-5,0,-90,8,9],[-121,23,[113,10,92],26,52]],
    'steam-overlook':[[5,1,86,13,10],[62,23,[-66,11,4],45,52]],
    'third-hammer-frame':[[1,8,-72,8,10],[-59,23,[59,12,-42],46,54]],
    'four-pit-deck':[[5,7,62,7,12],[27,28,[-39,12,-118],65,53]],
    'mould-bridge-exit':[[7,1,73,8,10],[66,23,[-154,16,-162],42,53]],
  },
  back(k){
    works(k,[-187,70],0,{bays:4,h:31,y:-9,kind:'forge'});
    works(k,[-78,175],Math.PI,{bays:4,h:28,stacks:2});
    works(k,[53,142],Math.PI,{bays:3,h:41,kind:'stacks'});
    works(k,[-127,6],-Math.PI/2,{bays:3,h:25,y:-9,kind:'pours'});
    works(k,[116,-36],Math.PI/2,{bays:4,h:33,y:-11,kind:'pours'});
    works(k,[-43,-181],0,{bays:5,h:35,y:2,stacks:3});
    works(k,[-200,-161],-Math.PI/2,{bays:2,h:22,y:4});
  },
};
