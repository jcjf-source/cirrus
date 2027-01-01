// Keep It Dark. The shrine is identical to the one in the slit.
// It has its own broken arch, behind the much lower working altar.
import {W,sides,at,point,angle,lerp,solid,span,row,arc,plinth,pier,finial,
  rib,windowBay,fang,arcade,bowl,pew,rod} from './stone.js';
import {fracture,shard,drift} from './ice.js';
import {shrine,singer,censer} from './relics.js';
import {made} from './made/made.js';
const side=Math.PI/2;

function lights(k,l,r,count,h,y=0){
  const chain=row(l,r,count),w=2.42;
  arcade(k,chain,h,{w,y,spires:true});
  for(let j=0;j<count;j++){
    const p=lerp(chain[j],chain[j+1],.5);
    censer(k,p,angle(l,r),y+h+.447,h*.4+(j%2)*1.8);
  }
}

function entry(k){
  for(const s of sides){
    const q=[-160+s*11,-126.45];
    pier(k,q,0,7.26,2.84);
    finial(k,q,0,7.26,5.78,1.71);
    bowl(k,[-160+s*14,-145],0,1.49);
    drift(k,[-160+s*15,-151],0,10.2,8.76,.81);
  }
  rib(k,[-160,-126.45],0,10.21,7.19,10.52,1.63,1.92,{breach:true});
  for(let i=0;i<2;i++)shard(k,[-177.5,-139+i*7],side,4.16,4.16,7+i*6);
}
function cloister(k){
  lights(k,[-178,-7],[-178,38],4,18);
  lights(k,[-163,39],[-148,39],1,13);
  for(const z of [3,26]){
    singer(k,[-173,z],-side,6.86);
    pew(k,[-171,z+4],-side,6.92);
    drift(k,[-176,z],side,12,7,.57);
  }
  windowBay(k,[-135,-6],0,13.26,1.9,17.03);
  plinth(k,[-135,-6],15.58,2.33,0,1.91);
  bowl(k,[-135,-1],0,1.56);
}
function curve(k){
  const pts=row([-64,144],[-50,151],2);
  arcade(k,pts,11.8,{w:2.36,breach:1});
  for(let j=0;j<4;j++){
    const p=[-54+j*4,114.46];
    const h=[1.24,4.65,3.08,1.3][j];
    k.box(p,4,4.54,0,h,W.granite);
    solid(k,p,4,4.54);
    drift(k,p,0,4.89,5.17,.42,h);
  }
  for(const p of [[-60,139],[-28,146],[-23,122],[-34,116]])bowl(k,p,0,1.54);
  shard(k,[-22,146],0,6,6,4.52);
  fracture(k,[[-37,156],[-38,145],[-43,142],[-40,135],[-47,133],[-48,130]]);
}
function reliquary(k){
  const row1=[[-53,190],[-53,209]],row2=[[-31,190],[-31,209]];
  for(const [p,q] of [row1,row2]){
    arcade(k,row(p,q,2),11.44,{glass:true});
    drift(k,q,side,6,5,.62);
  }
  const l=row1[1],r=row2[1];
  rib(k,lerp(l,r,.5),0,10.49,6.92,9.62,1.26,1.37,{breach:true});
  shrine(k,[-42,211],Math.PI,0,false);
  for(const s of sides)singer(k,[-42+s*6.44,208],Math.PI,6.41);
}
function corner(k){
  lights(k,[135,95],[135,131],3,17);
  for(const z of [102,125])bowl(k,[130,z],side,1.31);
  arcade(k,row([92,131],[121,131],3),12.94,{w:2.44,breach:1});
  for(const x of [101,121]){
    drift(k,[x,129],0,9.7,5.7,.72);
    pew(k,[x,127],Math.PI,7.2);
  }
  for(const s of sides)k.bar([114+s*4,116],[114+s*4,97],.19,.029,.012,W.bronze);
}

// Four masonry legs carry the two ribs. Their narrow gap at the apex
// is visible from the court and from the bridge looking across it.
function shrineArch(k,p){
  const q=point(p,side);
  for(const s of sides){
    for(const t of sides){
      const foot=q(s*6.71,t*2.78);
      pier(k,foot,side,10.03,3.32);
      finial(k,foot,side,10.03,5.63,2.7);
      const bracket=q(s*4.24,t*2.78);
      rod(k,foot,bracket,9.7,11.36,.273,W.bronze,.49);
      if(t>0)censer(k,bracket,side,11.32,5.11);
    }
    const butt=q(s*8.93);
    pier(k,butt,side,7.53,2.11);
    k.box(q(s*6.86),2.8,5.64,0,10,W.ash,side);
    solid(k,q(s*6.86),2.8,5.64,side);
    k.box(q(s*6.86),3.1,5.62,10,.36,W.snow,side);
    rib(k,q(0,s*2.78),side,5.5,9.97,8.31,1.34,2.4,{end:9});
    drift(k,q(s*7.6),side,5,9.3,.57);
    const R=(5.5**2+8.31**2)/11;
    for(const j of [0,1,2]){
      const u=1.46+.67*j,lip=10.14+Math.sqrt(R*R-(u+R-5.5)**2);
      const length=2.42+.54*j;
      fang(k,q(s*u,3.27),lip-length,.26,length,side);
    }
  }
  shrine(k,p,side);
  fracture(k,[q(0,2),q(0,4),q(-.71,6.04),q(1.18,9.6),q(0,13),q(0,20)],.141);
}

const emberAltar=made('emberAltar',function emberAltar(k,p){
  for(const [r,w,c] of [[2.7,.61,W.slate],[3,.107,W.bronze],[8.42,.21,W.granite],[8.76,.075,W.gold],[15,.163,W.slate]])
    k.ring(p,r,w,.023,.006,c,0,360,64);
  plinth(k,p,5,5,0,.32);
  k.drum(p,2.28,.32,.21,W.quartz,12,2.08);
  k.drum(p,1.96,.53,1.11,W.bronze,12,1.48);
  k.drum(p,1.52,1.64,.23,W.gold,12,1.98);
  k.drum(p,2,1.87,.24,W.snow,12,1.97);
  k.drum(p,.96,2.1,.1,W.bronze,12,.93);
});
function altar(k){
  const p=[120,-34];
  emberAltar(k,p);
  shrineArch(k,[143,-34]);
  for(const pts of [arc(p,27.55,20,60,2),arc(p,27.55,121,152,1),arc(p,27.55,314,335,1)]){
    const l=pts[0],r=pts.at(-1);
    lights(k,l,r,pts.length-1,16.9);
    const side=lerp(l,r,.5);
    bowl(k,lerp(side,p,.16),angle(l,r),1.38);
  }
  for(const q of [[110,-55],[100,-24],[126.51,-12.28],[134.55,-51.7]])bowl(k,q,0,1.46);
}
function exit(k){
  for(const s of sides){
    const x=120+s*14;
    pier(k,[x,-167],0,12.4,3.66);
    finial(k,[x,-167],0,12.4,8.04,2.68);
    pew(k,[x,-153],side*s,9.1);
    drift(k,[x,-158],side,10.4,5.36,.73);
    bowl(k,[120+s*8,-163],0,1.47);
  }
  rib(k,[120,-167],0,12.91,12.27,13.03,1.86,2.52,{breach:true});
}
export const rooms={'crypt-rim-nw':entry,'lamp-cloister-w':cloister,'ember-step-s':curve,
  'rib-vault':reliquary,'arch-turn-se':corner,'ember-altar-court':altar,'sexton-drop-n':exit};
export const roads={
  'p-w3-1'(k,b){
    const {pt,a,L,y}=span(b);
    for(const s of sides){
      const l=pt(4,s*(b.w+1.49)),r=pt(L-4,s*(b.w+1.49));
      k.bar(l,r,3.52,y-1.94,1.94,W.granite);
      if(s<0)lights(k,l,r,7,15.8,y);
      else arcade(k,row(l,r,7),16.45,{w:2.26,breach:2,y});
    }
  },
  'p-w3-3'(k,b){
    for(const s of sides)for(const d of [1.24,1.61])k.run(b,s*(b.w-d),d===1.24?.25:.096,W.gold,.027);
  },
};
export const views={
  'crypt-rim-nw':[[0,-8,180,6,11],[-144,16,[-160,1,-132],44,52]],
  'lamp-cloister-w':[[2,0,90,9,9],[51,18,[-164,3,20],51,52]],
  'ember-step-s':[[7,4,70,8,11],[67,27,[-44,-4,135],49,53]],
  'rib-vault':[[2,-5,180,6,8],[-168,13,[-42,-3.65,204],25,57]],
  'arch-turn-se':[[-6,6,-38,8,11],[-121,21,[113,-2,113],49,51]],
  'ember-altar-court':[[-6,-3,-98,5,10],[-76,19,[123,-2,-34],55,48]],
  'sexton-drop-n':[[-4,9,0,6,10],[12,15,[120,-.8,-159],45,54]],
};
