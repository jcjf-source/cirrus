import { basalt, brass, cap, both, half } from './stone.js';
import { amber,ice,flame,glow,ribbon,flecks } from './light.js';

// The same stonework seen from the quay and from the far end of the transept.
export function forecourt(c){
  const {stage,put,solid,saint,ruin,base,block,track,medal,portal}=c;
  const open=stage.id==='gate',z=open?-42:-35.5,mid=open?-28:-22;
  const flying=c.has('Portal')&&c.has('Candelabra');
  function grille(x,width,h){
    const count=Math.floor(width/.65),gap=width/count;
    for(let j=0;j<=count;j++){
      const u=-width/2+gap*j;
      const len=h-(flying&&x===0?4.85:1.55)*(u*2/width)**2;
      block(x+u,z+.15,.107,.14,0,len,brass);
      block(x+u,z+.35,.285,.16,1.72+j%2*.33,.32,cap,Math.PI/4);
    }
    for(const y of [.32,1.27,2.78,4.4])block(x,z+.26,width,.25,y,.13,brass);
    solid(x,z,width*.44,h);
  }
  track([[0,6],[0,mid]],2.18);
  medal(0,mid,8.2,1);
  both(s=>{
    track([[0,mid],[s*16,mid],[s*20,mid-5],[s*20,open?-38:-54]]);
    ruin(s*31,mid+2,-s*half,1.03);
    if(!flying)saint(s*12.53,z-1.6,-s*.065,1.11);
    ruin(s*33,z-18,-s*half,1.14);
    ruin(s*25,z-36,0,1.3);
    if(flying){
      base(s*8.98,z,11.8,6.43);
      put('Candelabra',s*5.76,z+3.2,0,1.3);
      solid(s*5.76,z+3.2,.68,3.6);
      solid(s*6.38,z,2.66,11);
      solid(s*11.05,z,1.58,6.8);
    }else{
      base(s*8.3,z,5.5,4);
      put('Buttress',s*8.5,z-.88,0,.68,-5.44);
    }
    if(open){
      base(s*20,z,15.5,5);
      put('Gate',s*20,z,0,2.46);
      grille(s*20,9.2,8.4);
    }else{
      portal(s*20,z,2.46);
      c.arcade(s*20,z-22.5,3,0,1.7);
      put(s<0?'Vat':'Bell',s*20,z-22.2,0,s<0?2.45:1.12);
      for(const t of [-1,1]){
        const x=s*20+t*5.32;
        put('Sconce',x,-49,-t*half,1.32);
        solid(x,-49,1.13);
      }
    }
    for(const sign of [-1,1]){
      const x=s*(11.5+sign*5.1),v=mid+9;
      put('Pier',x,v,0,1.73);
      put('Votive',x,v-1.76,0,1.15);
      solid(x,v,1.04);solid(x,v-1.76,1.38);
    }
    const x=s*6.7,j=mid-7.7;
    put(open?'Hood':'Sconce',x,j,-s*.5,open?1.46:1.24);
    solid(x,j,open?2.29:1.2,open?5:2.4);
  });
  if(flying){
    if(open){
      const frame=c.loose('Portal',0,z,0,1.31,0,1.64);
      c.cutaway(frame,0,z,13.44,18.81);
    }else put('Portal',0,z,0,1.31,0,1.64);
  }
  if(open){
    if(!flying)portal(0,z,3.62);
    track([[0,mid],[0,-63]],2.2);
    c.arcade(0,-66.5,5,0,1.75);
    both(s=>{
      const x=s*6.7;
      put('Cradle',x,mid-5,0,1.61);
      solid(x,mid-5,.8);
      for(const n of [0,1,2]){
        const u=s*(12.6+n*4.25);
        put('Remains',u,mid-5,s*.47,1.73);
      }
      c.saint(s*14,-56,-s*.34,1.32);
      put('Sconce',s*8,-57,-s*half,1.71,0,1.71,true);
      solid(s*8,-57,1.18);
      const lamp=flame(c,x,mid-5,1.39,2.4,ice);
      const light=glow(c,x,mid-5,6,ice,.7);
      const lead=ribbon(c,[[x,mid-5],[s*2.55,mid-1],[s*2.55,-57]],.76,ice,0,2.45);
      let kindled=false;
      c.live.push(({p,mode})=>{
        if(mode!=='vista'&&p.z<mid+8)kindled=true;
        const visible=kindled&&mode!=='vista';
        lamp.set(visible);
        light.visible=lead.visible=visible;
      });
      c.ruin(s*14.1,0,-s*half,.7);
    });
    flecks(c,[[-8,mid,12,12,12,38],[8,mid,12,12,12,38]],ice,-1);
  }else{
    base(0,z,19,5.6);
    if(!flying)put('Gate',0,z,0,3.64);
    grille(0,flying?7.64:13,flying?15.76:12.8);
    if(flying)both(s=>{
      for(let j=0;j<3;j++){
        const start=s*(.6+j*1.15);
        c.tube([[start,.35,z+.48],[start,5.22,z+.48],[start*.86,6.85-j*.5,z+.48],
          [start*.51,8.11-j*.65,z+.48],[0,8.82-j*.73,z+.48]],.087,brass);
      }
    });
    put('Halo',0,z+(flying?-2:1.61),0,flying?1.02:1.39);
    for(const s of [-1,1])for(let j=0;j<4;j++)put('Bank',s*(5.55+j*2),z+2.3,0,1.24);
    c.arcade(0,z-7.25,4,0,2.03);
    for(const s of [-1,1]){
      glow(c,s*8,z+2.8,7,amber,.31);
      c.tube([[s*11.5,12,z],[s*13.5,8,z+7],[s*29,12,mid]],.09,brass);
      put('Chandelier',s*13.5,z+7,-s*.5,1.32,8.04);
    }
    flecks(c,[[-8,z+2,.4,4.5,8,45],[8,z+2,.4,4.5,8,45]]);
  }
}
