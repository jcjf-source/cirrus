// The Pilgrimage. The procession crosses the broken roof twice, then
// passes between the statues to the chapel at the glacier foot.
import {W,sides,box2,span,at,rod,solid,pier,finial,rib,windowBay,
  frost,arcade,row,bowl,pew} from './stone.js';
import {fracture,drift} from './ice.js';
import {singer} from './relics.js';
import {made} from './made/made.js';
import {half,entry,niche,ice} from './roof-courses.js';

// An eighteen metre piece of vault. The 24 original treads occupy the
// centre and the haunches carry the two level ends. The two shoulders
// are measured from the real stair, never from rounded plan endpoints.
function fallen(k,b){
  const {a,pt}=span(b),[start,end,y,h]=b.parts[1];
  const c=(start+end)/2-b.s0,l=(end-start)/2;
  const floor=t=>y+(h-y)*Math.max(0,Math.min(1,(t+l)/(2*l)));
  const P=(t,v)=>pt(c+t,v);
  const cheek=b.w-.65;
  for(const s of sides){
    const v=s*cheek,joints=[-9,-l,l,9];
    for(let i=1;i<joints.length;i++){
      const t=joints[i-1],u=joints[i];
      const line=(w,offset,height,col)=>k.rake(P(t,v),P(u,v),w,
        floor(t)+offset,floor(u)+offset,height,col);
      line(1.27,-1.47,1.82,W.ash);
      line(1.295,-.81,.143,W.gold);
      line(1.3,.342,.15,W.snow);
    }
    solid(k,P(0,v),18,1.3,a);
    for(const t of [-8.44,-l,l,8.44]){
      const p=P(t,v);
      k.box(p,1.1,1.16,floor(t)-.22,1.36,W.granite,a);
      k.box(p,1.18,1.24,floor(t)+1.11,.21,W.quartz,a);
      k.box(p,1.2,1.26,floor(t)+1.32,.1,W.snow,a);
    }
    // Three hanging pointed arches meet on carved drops. A longer
    // curved rib backs the row and joins the surviving vaults.
    for(const t of [-5.76,0,5.76]){
      const spring=floor(t)-5.41;
      rib(k,P(t,v),a,2.49,spring,3.81,.51,1.3);
      for(const d of sides){
        const x=t+d*2.64;
        k.box(P(x,v),.52,1.22,spring-.23,floor(x)-spring-.77,W.granite,a);
      }
    }
    for(const t of [-2.88,2.88]){
      const base=Math.min(floor(t-2.88),floor(t+2.88))-5.95;
      k.box(P(t,v),.84,1.37,base,floor(t)-base-1,W.ash,a);
      k.drum(P(t,v),.1,base-1.37,1.4,W.frost,6,.55,a);
      k.drum(P(t,v),.74,base,.37,W.quartz,8,.7,a);
    }
    const B=t=>floor(t)-1.98-7.44*(1-Math.cos(t*Math.PI/18));
    for(let j=0;j<18;j++){
      const t=j-9,u=t+1,p=P(0,s*4.77);
      k.section(p,a,[[t,B(t)],[u,B(u)],[u,B(u)-1.1],[t,B(t)-1.1]],1.9,j%3?W.ash:W.quartz);
      rod(k,P(t,s*5.72),P(u,s*5.72),B(t)-.87,B(u)-.87,.24,W.snow,.28);
    }
    for(const t of [-8.36,8.36]){
      k.box(P(t,s*4.78),1.28,2.22,floor(t)-12.58,11.55,W.granite,a);
      k.box(P(t,s*4.78),1.53,2.48,floor(t)-12.74,.68,W.ash,a);
      frost(k,P(t-.66,s*5.69),P(t+.66,s*5.69),floor(t)-12.65,1.26);
    }
  }
  for(const t of [-8.44,8.44]){
    k.fit?.openings.push({what:b.id+' roof',a:b.A,b:b.C,left:P(t,-cheek),right:P(t,cheek)});
  }
  k.fit?.approaches.push({what:b.id+' roof',a:P(-9),b:P(9),width:9.4});
  for(const s of sides)k.run(b,s*4.43,.123,W.bronze);
}

// Independent pieces of the old clerestory stand on the surviving
// spurs on either side. The path itself is open to the sky.
function gallery(k,b){
  const {a,pt,L,y}=span(b);
  for(const s of sides){
    const face=a+(s>0?Math.PI:0);
    for(let j=0;j<3;j++){
      const p=pt(L*(.18+.32*j),s*9.43);
      const w=11.65,d=7.34;
      k.slab(box2(p,6.6,4.1,a),y-27,26.2,W.slate,box2(p,w,d,a));
      k.box(p,w,d,y-.82,.82,W.ash,a);
      k.fit?.decks.push({P:box2(p,w,d,a),y});
      niche(k,p,face,14.64,11.33,y,j===1);
      if(j!==1)continue;
      windowBay(k,p,face,7.6,y+15.1,11.2);
      for(const u of sides){
        const q=at(p,a,u*4.58);
        pier(k,q,face,8.7,2,y+15.12);
        finial(k,q,face,y+23.82,5.56,1.32);
      }
    }
  }
}

// Missing bays expose the drop beside each long arm of the nave.
function spurs(k,b){
  const {a,pt,L}=span(b),n=Math.floor(L/38);
  const r=k.c.lay.floor.roads.find(q=>q.item.id===b.id);
  for(const s of sides)for(let j=0;j<n;j++){
    // The south spur of the saddle already occupies this pier site.
    if(b.id==='p-w5-7'&&j===1)continue;
    const t=(j+.5)*L/n,v=s*(b.w+1.59),p=pt(t,v);
    const y=r.heightAt({x:p[0],y:p[1]});
    k.slab(box2(p,1.9,1.9,a),y-17.8,17.12,W.slate,box2(p,3.6,3.6,a));
    k.box(p,3.75,3.75,y-.78,.78,W.quartz,a);
    k.fit?.decks.push({P:box2(p,3.75,3.75,a),y});
    pier(k,p,a,6.8,2.22,y);
    if(j%2)finial(k,p,a,y+6.8,5.1,1.65);
    else if(s===1)rib(k,pt(t),a+half,b.w+.87,y+6.8,8.6,.98,1.7,{breach:true});
  }
}

function landing(k){
  const {q,a}=entry(k,'p-w5-2',7,18,2.54,true);
  bowl(k,q(8.26,4.15),a,1.46);
  arcade(k,row([-210,-141],[-185,-141],2),18,{w:2.8,breach:1,spires:true});
  ice(k,[-209,-114],half,8.9,7,11,1.21);
  pew(k,[-200,-112],Math.PI,6.41);
  drift(k,[-201,-111],Math.PI,12,6,.74);
  fracture(k,[[-191,-112],[-195,-121],[-190,-122],[-194,-133],[-192,-141]]);
}
function walls(k){
  for(const z of [-50.93,-40.32,-29.71]){
    niche(k,[-127.48,z],-half,15.62,10.54,0,z===-40.32);
    bowl(k,[-122.47,z],0,1.11);
  }
  for(const x of [-113,-102]){
    niche(k,[x,-20],Math.PI,13.36,10.78);
    ice(k,[x+4,-18.74],0,3.71,4.7,18.2,1.07);
  }
  ice(k,[-84,-59],0,7.98,12,19.71,-2.7);
  drift(k,[-87,-60],0,11,12,1.13);
  fracture(k,[[-123,-60],[-118,-50],[-119,-46],[-112,-43],[-110,-35],[-96,-34]]);
}
function crest(k){
  for(const s of sides){
    niche(k,[-48+s*9,-154.55],0,11.74,9.77,0,true);
    const v=[-48+s*10.3,-149.74];
    drift(k,v,0,6.6,3.12,.62);
    bowl(k,[-48+s*14.77,-149.6],0,1.12);
  }
  // The central angel is set over the concealed way.
  k.box([-48,-154.55],12,3.85,7.43,.94,W.ash);
  rib(k,[-48,-154.55],0,3.71,4.46,2.77,.82,2.16);
  for(const s of sides)pier(k,[-48+s*4.24,-154.55],0,7.51,1.78);
  singer(k,[-48,-154.55],0,6.84,8.35,true);
  ice(k,[-71,-151],0,6.32,9.98,14.25,1.23);
  fracture(k,[[-69,-148],[-66,-143],[-58,-141],[-53,-144],[-44,-140],[-37,-142],[-26,-134]]);
}
function reliquary(k){
  for(const s of sides){
    const p=[-48+9*s,-206];
    ice(k,p,0,5.6,15.23,s<0?14.22:18.28,s*1.34);
    bowl(k,[-48+5.77*s,-210],0,1.24);
  }
  niche(k,[-48,-214],0,12.77,10.68,0,true);
  k.ring([-48,-208],3.8,.14,.026,.008,W.gold,0,360,48);
}
function saddle(k){
  const {a,q}=entry(k,'p-w5-5',9.8,16.6,3.2,true);
  // Ends of the other aisle still project over the saddle.
  for(const s of sides)pier(k,[15,-5+s*9.55],half,6.3,3.4);
  rib(k,[15,-5],half,8.42,6.27,13.54,1.58,2.44,{breach:true});
  bowl(k,[12.8,1],0,1.47);
  pew(k,[-19,14],Math.PI,7.71);
  // The west glacier crossing grazes this corner of the saddle.
  // Keep the serac level with the south pier and bank snow at its foot.
  const z=-5+9.55;
  ice(k,[-27,z],0,8.7,10,11.48,-1);
  drift(k,[-23,z+5],Math.PI,14.53,6.78,1.16);
  bowl(k,q(-8.35,3.33),a,1.47);
}
// a gable and buttresses, once the level is finished
const chapelFront=made('chapelFront',()=>{});
function chapel(k){
  const roof=entry(k,'p-w5-8',10.4,14,2.89,true);
  const gate=entry(k,'p-w5-9',13.26,0,2.92);
  const {p,q,a}=gate;
  const rise=18.07;
  k.fit?.openings.push({what:'Glacier chapel',a:gate.route.A,b:gate.route.C,
    left:q(-8.14),right:q(8.14)});
  rib(k,p,a,7.19,9.21,7.5,1.18,1.97);
  k.box(p,16.48,1.76,rise-.6,.68,W.quartz,a);
  for(const s of sides){
    const post=q(s*8.14);
    pier(k,post,a,rise,2.6);
    finial(k,post,a,rise,12.41,1.79);
    k.box(post,1.61,1.93,rise,7.17,W.ash,a);
    ice(k,q(s*10.62,-.56),a,4.33,6.87,s<0?23.1:18.71,-s*.44);
    bowl(k,q(s*9.7,3.99),a,1.36);
  }
  windowBay(k,p,a,12.88,rise,14.48,1.32);
  chapelFront(k,p,a);
  rib(k,p,a,7.63,rise+7.1,8.2,.82,1.99);
  for(const s of sides){
    // The flanking fins recede behind the chapel, open on the path.
    const spur=q(s*15.53,-11.68);
    k.footing(spur,11.4,13.1,36,a);
    ice(k,spur,a,11.36,13.05,s>0?31:36,1.94*s,W.deep);
    ice(k,q(s*12.23,-9.22),a,4.15,8.06,s>0?24.3:27,-1.3*s);
  }
  niche(k,[127.7,65],half,15,11.74);
  for(const x of [85,97]){
    niche(k,[x,99],Math.PI,15.8,11.71,0,x===97);
    if(x!==97)bowl(k,[x,94.22],0,1.46);
  }
  for(const x of [91,101]){
    ice(k,[x,49.7],0,11.2,8.63,x===91?3.61:8.17,1.3);
    drift(k,[x,53],0,12,8,.97);
  }
  bowl(k,roof.q(-7.23,3.8),roof.a,1.27);
  fracture(k,[[80,100],[88,91],[88,83],[96,75],[94,68],[101,61],[100,50]]);
}
function lowExit(k){
  entry(k,'p-w5-9',9.45,13.4,2.64);
  for(const x of [194,206]){
    const p=[x,119];
    ice(k,p,0,12.47,6.69,x===194?12.8:17.53,1.46);
    bowl(k,[x,124.8],0,1.09);
  }
  arcade(k,row([178,149],[208,149],3),13.8,{w:2.27,breach:1});
  drift(k,[204,148],0,12,7,.82);
}

export const rooms={
  'arch-entry-nw':landing,'statue-wall-w':walls,'upper-rib-n':crest,'rib-nook-vault':reliquary,
  'arch-deck-mid':saddle,'glacier-chapel':chapel,'icehouse-exit-se':lowExit
};
export const roads={'p-w5-1':fallen,'p-w5-2':spurs,'p-w5-5':fallen,'p-w5-6':gallery,
  'p-w5-7':spurs,'p-w5-8':spurs};
export const views={
  'arch-entry-nw':[[0,0,-104,8,10],[-101,17,[-190,4,-126],34,55]],
  'statue-wall-w':[[8,-2,95,8,10],[93,20,[-108,2,-42],35,57]],
  'upper-rib-n':[[2,7,1,7,9],[22,18,[-48,5,-143],34,53]],
  'rib-nook-vault':[[0,5,0,7,7],[16,16,[-48,4,-207],21,55]],
  'arch-deck-mid':[[1,6,18,9,10],[36,24,[-6,1,-6],38,56]],
  'glacier-chapel':[[-11,-8,-122,7,11],[-122,15,[103,5.3,75],46.5,56]],
  'icehouse-exit-se':[[-8,-4,-120,10,10],[-145,23,[195,0,133],33,53]]
};
