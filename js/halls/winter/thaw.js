// The Citadel. The crack terminates in the pier on the way down.
// On the court the broken spoke is visible only in glass and water.
import {made} from './made/made.js';
import {W,at,point,rad,sides,row,arc,polar,angle,lerp,span,plinth,pier,finial,rib,arcade,windowBay,pew,bowl,solid,rod,hoop} from './stone.js';
import {shard,drift,fracture} from './ice.js';
import {singer,shrine,censer,rose} from './relics.js';

const half=Math.PI/2;

function narthex(k){
  arcade(k,row([-191,168],[-153,168],3),16.86,{w:2.41,breach:1,spires:true});
  for(const x of [-188,-178,-156])shard(k,[x,164],0,6,5,4.42,0,-.61);
  for(const x of [-183,-170])bowl(k,[x,141],0,1.49);
  fracture(k,[[-193,140],[-184,143],[-181,149],[-172,151],[-167,150],[-158,156]],.23);
}
const shore=made('shore',(k,p,loop)=>k.slab(loop,.014,.004,0x779dad));
function basin(k){
  const pts=row([-4,172],[48,172],4);
  arcade(k,pts,19.32,{w:3.2,glass:true,breach:2});
  for(let j=0;j<4;j++){
    const p=lerp(pts[j],pts[j+1],.5);
    if(j!==2)censer(k,p,0,19.51,6.5);
    else shard(k,at(p,0,0,-2.71),0,7,6,10.18,0,.79);
  }
  for(const s of sides){
    const x=22+s*19.86;
    pier(k,[x,143],half,16.09,3.43);
    finial(k,[x,143],half,16.09,7,2.12);
    rib(k,[x,152],half,8.14,15.86,8.74,1.8,2.21,{breach:true});
    pier(k,[x,161],half,16.09,3.43);
    bowl(k,[x+s*4.4,141],0,1.48);
  }
  // A ragged shoreline inside the nave, level with the flagstones.
  for(const [p,r] of [[[12,155],9],[[29,147],11],[[33,154],7]]){
    const loop=arc(p,r,0,337.5,15).map((v,i)=>lerp(p,v,.83+.17*Math.cos(i*1.7)));
    shore(k,p,loop);
  }
  fracture(k,[[4,162],[15,156],[21,158],[29,152],[36,153],[46,145]],.17);
}
function pierCrack(k){
  const p=[130,22];
  for(const x of [126,134]){
    pier(k,[x,22],0,14.37,3.86);
    finial(k,[x,22],0,14.37,7.88,2.53);
  }
  k.box(p,7.8,2.89,0,14.03,W.ash);
  solid(k,p,7.8,2.89);
  const cuts=[[-1.95,14.09],[-.56,10.47],[-.82,8.78],[1.07,5.98],[.19,4.76],[1.16,2.6],[.28,.07]];
  for(let j=1;j<cuts.length;j++){
    const [x,y]=cuts[j-1],[u,h]=cuts[j];
    const l=at(p,0,x,1.44),r=at(p,0,u,1.44);
    rod(k,l,r,y,h,.55,W.deep,.23);
    rod(k,l,r,y,h,.23,W.bronze,.54);
  }
  for(const [x,y] of [cuts[1],cuts[4]])k.box(at(p,0,x,1.67),1.11,.24,y-.17,.34,W.gold);
  fracture(k,[[130.28,23.46],[132,27],[130.27,29],[133.44,32.1],[138.62,35.15],[139,40]],.36);
  // The last staple is visible at ankle height, clear of the hidden lintel.
  k.box([138.98,39],2.1,.27,.017,.024,W.gold);
  windowBay(k,[168.8,23],0,9.7,1.56,16.46);
  plinth(k,[168.8,23],11.62,2.24,0,1.57);
  for(const z of [31,53])bowl(k,[170,z],0,1.46);
  for(const x of [142,154])singer(k,[x,63.6],Math.PI,8.47,0,true);
}
function cove(k){
  for(const s of sides){
    const z=42+s*9.6;
    pier(k,[225,z],half,7.1,2.89);
    bowl(k,[216,z],0,1.48);
    pew(k,[222,z-s*2.41],s<0?0:Math.PI,6.33);
  }
  rib(k,[225,42],half,8.55,7.02,8.08,1.37,2.22);
  shrine(k,[230,42],half);
  drift(k,[230,34],0,8.24,5,.62);
}
function across(k){
  const pts=row([90,-137],[134,-137],4);
  arcade(k,pts,20.91,{w:2.48,spires:true,glass:true,breach:3});
  for(const s of sides){
    const x=112+s*14.35;
    singer(k,[x,-130],0,6.91);
    pew(k,[x,-125],0,8.34);
  }
  for(const p of [[94,-116],[111,-101]])bowl(k,p,0,1.54);
  for(const z of [-127,-103])shard(k,[134,z],half,6.81,4.26,12,0,.93);
}

// Faceted arms and their two pairs of barbs grow from a real mounting
// ring on the altar. The longest two points are just shy of twelve metres.
const crystal=made('crystal',function crystal(k,p,a,y){
  const old=k.layer;
  k.layer='light';
  const xy=(t,l,u=0)=>[Math.sin(t)*l+u*Math.cos(t),y+Math.cos(t)*l-u*Math.sin(t)];
  for(let j=0;j<6;j++){
    const t=rad(j*60),tip=xy(t,5.92),centre=xy(t,0);
    for(const s of sides){
      k.section(p,a,[centre,xy(t,2.97,s*.61),tip],.45,s===1?0x93cadd:0xe3f7ff);
      for(const u of [1.84,3.08]){
        k.section(p,a,[xy(t,u),xy(t,u+.55,.94*s),xy(t,u+1.79,s*1.61),xy(t,u+.82)],.32,
          s===1?0xb0dcef:0xedf9ff);
      }
    }
    const [x,h]=tip;
    rod(k,p,at(p,a,x),y,h,.084,W.snow,.49);
  }
  hoop(k,p,y,.69,.16,.69,W.clear,a,0,360,18);
  k.layer=old;
  for(const s of sides)rod(k,at(p,a,s*1.43),p,1.75,y-2.65,.18,W.bronze);
});
function niche(k,p){
  const q=point(p,half);
  for(const s of sides){
    const v=q(s*7.4,.13);
    pier(k,v,half,13.43,3.62);
    finial(k,v,half,13.43,7.49,2.26);
    const butt=q(s*10.6,1.11);
    pier(k,butt,half,7.38,2.56);
    rod(k,butt,v,7.22,12.77,1.24,W.quartz,1.48);
    singer(k,butt,half,5.38,7.38,true);
    k.box(q(7.64*s,-1.4),3.28,4.77,0,13.26,W.ash,half);
    solid(k,q(7.64*s,-1.4),3.28,4.77,half);
    bowl(k,q(s*7.52,3.11),half,1.44);
  }
  rib(k,q(0,-1.22),half,6,13.35,6.4,1.11,4.9);
  rib(k,q(0,1.33),half,6,13.35,6.4,1.11,1.36);
  windowBay(k,q(0,-3.48),half,11.87,1.21,18.51);
  plinth(k,q(0,-3.41),12.12,1.16,half,1.25);
  rose(k,q(0,-2.14),half,12.77,5.82);
  plinth(k,q(0,1.59),9.87,4.62,half,.62);
  k.box(q(0,2.33),5.62,2.6,.6,1.28,W.gold,half);
  k.box(q(0,2.33),6.26,2.92,1.86,.23,W.snow,half);
  crystal(k,q(0,2.78),half,7.89);
}
function court(k){
  const p=[-16,-68];
  niche(k,[10.29,-68]);
  for(const [start,end,h,gap] of [[-31,13,27,1],[135,149,19,-1],[190,208,25,0]]){
    const pts=arc(p,29.14,start,end,Math.max(1,Math.round((end-start)/24)));
    arcade(k,pts,h,{w:3.3,spires:true,glass:true,breach:gap});
    for(const q of [pts[0],pts.at(-1)])bowl(k,lerp(q,p,.165),angle(...pts),1.5);
  }
  for(const [t,h] of [[54,17],[-69,14],[246,11]]){
    const q=polar(p,28.48,t);
    pier(k,q,rad(t),h,3.41);
    singer(k,q,rad(t),7.61,h,true);
  }
}
function exit(k){
  const p=[-153,-138];
  for(const s of sides){
    const q=at(p,half,s*13);
    pier(k,q,half,13.84,4.17);
    finial(k,q,half,13.84,6.9,2.74);
    shard(k,at(q,0,5),half,6,7.11,8.47,0,-s);
    bowl(k,[-135,-138+s*10.91],half,1.48);
  }
  rib(k,p,half,11.81,13.77,10.94,1.65,2.83,{end:8});
}
export const edits={'z-w9-rose':{x:10.29}};
export const rooms={'spiral-sw-w':narthex,'melt-run-se':basin,'crack-pier-ne':pierCrack,
  'thaw-vault':cove,'niche-ante-n':across,'yselle-court':court,'thaw-exit-nw':exit};
export const roads={
  'p-w9-3'(k,b){
    const {a,pt,y,L}=span(b),l=pt(5,b.w+1.8),r=pt(L-5,b.w+1.8);
    k.bar(l,r,4.26,y-2.21,2.21,W.granite);
    arcade(k,row(l,r,6),23.2,{w:3,y,spires:true,breach:3});
  },
};
export const views={
  'spiral-sw-w':[[-8,0,-103,7,10],[-127,19,[-171,-11,155],45,54]],
  'melt-run-se':[[5,-6,173,4,12],[152,21,[22,-9,154],49,50]],
  'crack-pier-ne':[[4,3,44,6,10],[43,13,[142,-14,37],47,51]],
  'thaw-vault':[[-7,-1,-87,8,6],[-74,12,[224,-16,42],23,55]],
  'niche-ante-n':[[8,-2,95,7,11],[-116,18,[111,-13,-119],49,53]],
  'yselle-court':[[-10,-2,-97,4,10],[-98,11,[-7,-14,-68],38,54]],
  'thaw-exit-nw':[[7,-4,79,6,10],[104,20,[-147,-12,-138],45,51]],
};
