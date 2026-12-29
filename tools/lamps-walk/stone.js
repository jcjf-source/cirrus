// Reuse Cirrus's masonry atlas, lighting, wick sockets and machine animation.
// Every physical wall is cut at the same boundary as the floor clamp.
import { T, TAU, box } from '../../js/gfx.js';
import { Kit, propMat as stoneMaterial } from '../../js/props.js';
import { prop,propMat,propHere } from '../../js/realmprops.js';
import { kindle } from '../../js/night_skyline.js';
import { blocksSight } from '../../js/realm_stone.js';
import { landing } from '../../js/night_inlays.js';
import { boundary } from './edges.js';
import { inlay } from './inlay.js';
import { flame } from './light.js';
import { outlines } from './plans.js';

export const basalt=[0x292430,0x50494b],cap=[0x4c4244,0x998576],brass=[0x5b3522,0xcf9653],marble=[0x756455,0xd5bb91];
const {abs,cos,sin,PI,max,min,hypot,atan2}=Math;
export const half=PI/2;
export const both=f=>{for(const s of [-1,1])f(s)};
export const round=(n,f)=>{for(let i=0;i<n;i++)f(TAU*i/n,i)};

function paving(paths) {
  const loops=paths.map(p=>p.map(([x,z])=>new T.Vector2(x,z)));
  const tris=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),v=loops.flat();
  const pos=[],col=[],uv=[],ix=[];
  for(const {x,y:z} of v){
    pos.push(x,0,z);col.push(.98,.98,.98);uv.push(x/14,-z/14);
  }
  for(const [i,j,k] of tris){
    const a=v[j].clone().sub(v[i]),b=v[k].clone().sub(v[i]);
    if(a.cross(b)>0)ix.push(i,k,j);else ix.push(i,j,k);
  }
  const g=new T.BufferGeometry();
  for(const [id,vals,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])
    g.setAttribute(id,new T.Float32BufferAttribute(vals,n));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}

export function mason(w){
  const kit=new Kit(),live=[],materials=new Set(),artwork=new Map();
  const {P,B,stage,spire}=w.lay;
  const has=id=>propHere('lamp'+id);
  const dark=['hunt','secret','gate'].includes(stage.id);
  const own=m=>{materials.add(m);return m};
  const add=(geo,mat,x=0,y=0,z=0,parent=w.g)=>{
    const item=new T.Mesh(geo,mat);item.position.set(x,y,z);
    item.receiveShadow=true;parent.add(item);return item;
  };
  const metal=own(new T.MeshStandardMaterial({color:0xb18a61,metalness:.48,roughness:.48}));
  const black=own(new T.MeshStandardMaterial({color:0x281e24,roughness:.66}));
  const disk=(x,z,r,mat,y=.032)=>{
    const m=add(new T.CircleGeometry(r,128),mat,x,y,z);
    m.rotation.x=-half;return m;
  };
  const circle=(x,z,r,thick,mat=metal,y=.057)=>{
    const m=add(new T.RingGeometry(r-thick,r,128),mat,x,y,z);m.rotation.x=-half;return m;
  };
  function medal(x,z,r,n=1){
    if(!artwork.has(n))artwork.set(n,own(landing(true,n)));
    disk(x,z,r,artwork.get(n),.054);
    circle(x,z,r,.085,metal,.067);
    circle(x,z,r-.23,.034,metal,.068);
  }
  function put(id,x,z,a=0,k=1,y=0,width=k,lit=!dark){
    w.unlit=!lit;
    w.night.place('lamp'+id,x,z,a,k,y,width);
    w.unlit=false;
  }
  function loose(id,x,z,a=0,k=1,y=0,width=k){
    const group=prop('lamp'+id);
    group.position.set(x,y,z);group.rotation.y=a;group.scale.set(width,k,k);
    kindle(group,propMat('lamps'));
    w.g.add(group);return group;
  }
  function solid(x,z,r,h=0){
    w.solids.push({x,z,r});
    if(h>1.7)blocksSight(w,x,z,r,h);
  }
  function block(x,z,width,depth,y,h,c=basalt,angle=0,tex='ashlar'){
    kit.add(box(width,h,depth),c,{p:[x,y+h/2,z],r:[0,angle,0],tex:[tex,max(1,width*.38)]});
  }
  function column(x,z,r,y,h,col=cap,top=r,n=48){
    kit.add(new T.CylinderGeometry(top,r,h,n),col,{p:[x,y+h/2,z],tex:['vein',r*1.8]});
  }
  function line(a,b,wid,y,h,col=brass,offset=0,tex='vein'){
    const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);
    if(l<.001)return;
    block((a[0]+b[0])*.5+offset*dz/l,(a[1]+b[1])*.5-offset*dx/l,l+.012,wid,y,h,col,-atan2(dz,dx),tex);
  }
  function base(x,z,width,depth,y=0,a=0){
    block(x,z,width-.42,depth-.42,y-12,11.46,basalt,a);
    block(x,z,width-.07,depth-.07,y-.64,.31,brass,a,'vein');
    block(x,z,width,depth,y-.35,.32,cap,a,'vein');
  }
  function track(vertices,d=1.42){
    for(let i=1;i<vertices.length;i++){
      const a=vertices[i-1],b=vertices[i],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);
      both(s=>{
        line(a,b,.31,.006,.012,basalt,d*s);
        for(const dh of [-.135,.135])line(a,b,.036,.016,.013,brass,(d+dh)*s);
        const n=Math.round(l/1.56);
        for(let j=1;j<n;j++)block(a[0]+dx*j/n+d*s*dz/l,a[1]+dz*j/n-d*s*dx/l,
          .135,.135,.018,.014,brass,PI/4-atan2(dz,dx),'vein');
      });
    }
  }
  function tube(points,r=.11,col=brass){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    kit.add(new T.TubeGeometry(path,max(10,points.length*4),r,7,false),col,{tex:['vein',10]});
  }
  // The tall keystone is visible on approach. Lift it from the picture
  // as the camera catches up. Low piers retain their physical footprints.
  function portal(x,z,scale=2.2,a=0){
    const arch=loose('Gate',x,z,a,scale);
    arch.traverse(m=>{if(m.isMesh)m.castShadow=false});
    both(s=>{
      const u=x+s*2.14*scale*cos(a),v=z-s*2.14*scale*sin(a);
      solid(u,v,.49*scale,3.5*scale);
      put('Pier',u,v,a,scale*.97);
      put('Vigil',u+.45*scale*sin(a),v+.45*scale*cos(a),a,1.15);
    });
    cutaway(arch,x,z,scale*3,4.53*scale);
  }
  function cutaway(group,x,z,r,h){
    live.push(({p,camera,mode})=>{
      const {x:u,y,z:v}=camera.position,dx=u-p.x,dz=v-p.z;
      const len=hypot(dx,dz)||1;
      const dot=((x-p.x)*dx+(z-p.z)*dz)/len,side=abs((x-p.x)*dz-(z-p.z)*dx)/len;
      group.visible=mode!=='plan'&&(mode==='vista'||!(side<r+.4&&dot>-1.1&&dot<len+2.8&&1.2+(y-1.2)*(dot-2)/len<h));
    });
  }
  function ruin(x,z,a=0,k=1,variant=0){
    base(x,z,24.5*k,5.85*k,0,a);
    put('Ruin',x,z,a,k,-12*k);
    if(variant===1)put('Crane',x,z,a+.9,k*.84,15.25*k);
  }
  function saint(x,z,a=0,k=1){
    base(x,z,9.7*k,9*k,0,a);
    put('Buttress',x,z,a,k,-8*k);
    put('Niche',x+sin(a)*1.7*k,z+cos(a)*1.7*k,a,k);
  }
  function arcade(x,z,count,a=0,k=1.5){
    base(x,z,4*count*k+.4,k*1.5+.62,0,a);
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*4*k;
      put('Arcade',x+u*cos(a),z-u*sin(a),a,k);
    }
  }
  function spireView(){
    if(!spire)return;
    const [x,z,k]=spire;
    const y=-4*k+.5;
    // The tower's outer model ends four courses below its ledge. Continue
    // the drum down into cloud when viewed from across the transept.
    column(x,z,8.4*k,-51,51+y+.12,basalt,9.25*k,64);
    column(x,z,9.31*k,y-.48,.62,cap,9.44*k,64);
    put('Tower',x,z,0,k,y);
    flame(c,x,z,y+28.46*k,2.24*k);
    both(s=>{
      column(x+s*12.34*k,z,2.76*k,-46,46+y+.15,basalt,2.83*k,12);
      put('Flank',x+s*4.85*k,z,s<0?PI:0,k,y);
      put('Chandelier',x+s*8.64*k,z,0,k*.5,.5+3.86*k);
    });
  }
  function court(p){
    const {x,z,r}=p;
    column(x,z,r+5.9,-14,13.3,basalt,r+6.5,80);
    column(x,z,r+6.6,-.9,.31,brass,r+6.7,80);
    column(x,z,r+6.9,-.61,.56,cap,r+6.8,80);
    const mat=w.night.floor({realm:'lamps',id:stage.node.boss,radius:r});
    inlay(mat,stage.id,r);
    const m=disk(x,z,r,mat,.019);
    const uv=m.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)/1.07,.5+(uv.getY(i)-.5)/1.07);
    circle(x,z,r,.59,black,.03);
    for(const [dr,t] of [[.03,.031],[.15,.094],[.48,.035]])circle(x,z,r-dr,t,metal,.045);
    round(60,(a,i)=>{
      const d=r-.34;
      block(x+d*sin(a),z+d*cos(a),i%5?.055:.145,i%5?.12:.185,.04,.016,brass,a+(i%5?0:PI/4),'vein');
    });
    round(48,(a,i)=>{
      const dx=sin(a),dz=cos(a);
      if(B.some(b=>{
        const u=P[b.a],v=P[b.b],other=p===u?v:p===v?u:null;
        if(!other)return false;
        const ux=other.x-x,uz=other.z-z;
        return ux*dx+uz*dz>0&&abs(ux*dz-uz*dx)*17/hypot(ux,uz)<b.w+1.5;
      }))return;
      put(i%3||dark?'Rail':'Drift',x+dx*17.16,z+dz*17.16,a,1.04,0,1.13);
      put('Apron',x+dx*17.57,z+dz*17.57,a,1.23,.13,1.16);
      if(i%4===2)put(dark?'Remains':'Votive',x+dx*18.5,z+dz*18.5,a+PI,1);
    });
  }
  function ground(){
    const {paths,edges}=boundary(outlines(w.lay));
    const surface=add(paving(paths),w.night.flags);
    surface.name='Walkable flags';
    for(const {a,b,owner} of edges){
      line(a,b,1.26,-9.5,9.1,basalt,.42,'ashlar');
      line(a,b,1.46,-.68,.21,brass,.47);
      line(a,b,1.4,-.48,.44,cap,.45);
      if(P[owner]?.court)continue;
      line(a,b,.62,-.018,.28,basalt,.18);
      line(a,b,.69,.26,.07,brass,.18);
      line(a,b,.073,.004,.012,brass,-.47);
      const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
      if(len<1.18)continue;
      const n=max(1,Math.round(len/2));
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,x=a[0]+t*dx+.18*dz/len,z=a[1]+t*dz-.18*dx/len;
        const id=dark||((j+owner)%4!==0&&j&&j!==n-1)?'Rail':'Drift';
        put(id,x,z,-atan2(dz,dx),1,.326,len/n/2);
      }
    }
    for(const p of P)if(p.court)court(p);
    spireView();
  }
  function finish(){if(kit.n)add(kit.build(),stoneMaterial());}
  function dispose(){
    for(const m of materials){m.map?.dispose();m.normalMap?.dispose();m.dispose()}
  }
  const c={w,P,B,stage,dark,kit,has,put,loose,add,own,solid,block,column,line,track,base,tube,portal,
    cutaway,ruin,saint,arcade,disk,medal,circle,metal,black,ground,finish,live,dispose};
  return c;
}
