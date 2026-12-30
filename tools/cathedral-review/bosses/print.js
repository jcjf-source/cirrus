// Two static views without a GPU or packaged screenshots. The plan and
// shadow map cover the same 90 m square, north up, at ten pixels per metre.
const size=900, water=-.34;
const {min,max,abs,ceil,floor,round}=Math;
const gamma=c=>255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055);
function encode(image,type){
  const canvas=document.createElement('canvas');
  canvas.width=image.width;canvas.height=image.height;
  canvas.getContext('2d').putImageData(image,0,0);
  return canvas.toDataURL(type,.93);
}

function rooms(model){
  model.g.updateMatrixWorld(true);
  return model.g.children.filter(m=>m.isMesh&&m.visible);
}

// The closest sample has the greatest height in plan, or greatest
// reciprocal distance in perspective. Both interpolate linearly on screen.
function draw(meshes,room,depth,image,camera){
  const w=image?.width??size,h=image?.height??size,ink=image?.data;
  const lens=camera&&h*.5*camera.projectionMatrix.elements[5];
  for(const mesh of meshes){
    const {attributes:A,index}=mesh.geometry;
    const P=A.position.array,N=A.normal.array,C=A.color?.array,I=index?.array;
    const M=mesh.matrixWorld,world=M.elements,mat=mesh.material;
    const v=camera?camera.matrixWorldInverse.clone().multiply(M).elements:world;
    const screen=new Float32Array(P.length);
    for(let i=0;i<P.length;i+=3){
      const a=P[i],b=P[i+1],c=P[i+2];
      const x=a*v[0]+b*v[4]+c*v[8]+v[12],y=a*v[1]+b*v[5]+c*v[9]+v[13],z=a*v[2]+b*v[6]+c*v[10]+v[14];
      if(camera){
        const d=1/max(camera.near,-z);
        screen[i]=w*.5+x*lens*d;screen[i+1]=h*.5-y*lens*d;
        screen[i+2]=z<0?d:0;
      }else{
        const lift=ink?0:y-room.y;
        screen[i]=w*.5+10*(x-room.x+.65*lift);
        screen[i+1]=h*.5+10*(z-room.z-.52*lift);
        screen[i+2]=y;
      }
    }
    for(let t=0,n=I?.length??A.position.count;t<n;t+=3){
      const a=3*(I?I[t]:t),b=3*(I?I[t+1]:t+1),c=3*(I?I[t+2]:t+2);
      const za=screen[a+2],zb=screen[b+2],zc=screen[c+2];
      if(max(za,zb,zc)<=(camera?0:water))continue;
      const x=screen[a],y=screen[a+1],X=screen[b],Y=screen[b+1],U=screen[c],V=screen[c+1];
      const l=max(0,ceil(min(x,X,U))),r=min(w-1,floor(max(x,X,U)));
      const top=max(0,ceil(min(y,Y,V))),end=min(h-1,floor(max(y,Y,V)));
      if(l>r||top>end)continue;
      const dx=X-x,dy=Y-y,ex=U-x,ey=V-y,area=dx*ey-dy*ex;
      if(abs(area)<.00001)continue;
      let red,green,blue;
      if(ink){
        const nx=N[a]+N[b]+N[c],ny=N[a+1]+N[b+1]+N[c+1],nz=N[a+2]+N[b+2]+N[c+2];
        const dot=k=>nx*world[k]+ny*world[k+4]+nz*world[k+8];
        const light=(-.48*dot(0)+.77*dot(1)+(camera?.4:-.44)*dot(2))*(area>0?-1:1)/3;
        const shade=camera?.61+.49*max(0,light)+.13*max(0,-light):.72+.36*max(0,light);
        const visibility=camera?Math.exp(-.000022*(3/(za+zb+zc))**2):1;
        const channel=(k,key,fog)=>{
          const emission=(mat.emissive?.[key]??0)*(mat.emissiveIntensity??1);
          const value=gamma((C?C[a+k]:mat.color[key])+emission)*shade;
          return round(min(255,max(value,255*emission))*visibility+fog*(1-visibility));
        };
        red=channel(0,'r',165);green=channel(1,'g',182);blue=channel(2,'b',185);
      }
      for(let j=top;j<=end;j++)for(let i=l;i<=r;i++){
        const u=((i-x)*ey-(j-y)*ex)/area;
        if(u<0||u>1)continue;
        const v=((j-y)*dx-(i-x)*dy)/area;
        if(v<0||u+v>1)continue;
        const d=za+u*(zb-za)+v*(zc-za),p=i+j*w;
        if(d<=depth[p])continue;
        depth[p]=d;
        if(!ink)continue;
        const o=p*4;
        ink[o]=red;ink[o+1]=green;ink[o+2]=blue;ink[o+3]=255;
      }
    }
  }
}

export function overhead(model){
  const image=new ImageData(size,size),ink=image.data;
  const levels=new Float32Array(size*size).fill(water);
  draw(rooms(model).filter(m=>m.userData.layer!=='surrounds'),model.lay.P[6],levels,image);
  // A north-west shadow and short contact shading around changes in height.
  const ridge=new Float32Array(size).fill(water);
  for(let y=0;y<size;y++)for(let x=size-1;x>=0;x--){
    const p=y*size+x,h=levels[p],sun=x?ridge[x-1]-.17:water;
    ridge[x]=max(h,sun);
    if(h<=water)continue;
    let occlusion=0;
    for(const r of [4,13,31]){
      const shade=n=>max(0,min(1,16*(levels[n]-h-.018)/r));
      if(x>=r)occlusion+=shade(p-r);
      if(y>=r)occlusion+=shade(p-size*r);
      if(x<size-r)occlusion+=shade(p+r);
      if(y<size-r)occlusion+=shade(p+size*r);
    }
    const f=(1-.067*occlusion)*(sun>h?.68:1);
    for(let k=0;k<3;k++)ink[p*4+k]*=f;
  }
  return encode(image,'image/png');
}

export function still(model,figure,player,camera){
  const w=1440,h=810,image=new ImageData(w,h),ink=image.data;
  const room=model.lay.P[6],meshes=rooms(model);
  for(const group of [figure,player]){
    group.updateMatrixWorld(true);
    group.traverseVisible(m=>{if(m.isMesh)meshes.push(m);});
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const m=camera.matrixWorld.elements,focal=h*.5*camera.projectionMatrix.elements[5];
  const depth=new Float32Array(w*h),shadow=new Float32Array(size*size).fill(water);
  // Intersect the viewing rays with the waterline, leaving the sky at infinity.
  for(let y=0;y<h;y++){
    const ray=m[5]*(h*.5-y)/focal-m[9],d=max(0,ray/(water-m[13]));
    depth.fill(d,y*w,(y+1)*w);
    const t=min(1,abs(ray)*3.6);
    const red=165-(d?70:42)*t,green=182-(d?47:43)*t,blue=185-(d?44:35)*t;
    for(let i=y*w*4;i<(y+1)*w*4;i+=4){
      ink[i]=red;ink[i+1]=green;ink[i+2]=blue;ink[i+3]=255;
    }
  }
  draw(meshes,room,shadow);
  draw(meshes,room,depth,image,camera);
  // Project the nearest surface into a sheared height map along the sun.
  for(let p=0;p<depth.length;p++){
    if(depth[p]<.009)continue;
    const d=1/depth[p],u=(p%w-w*.5)*d/focal,v=(h*.5-floor(p/w))*d/focal;
    const world=k=>m[12+k]+u*m[k]+v*m[4+k]-d*m[8+k];
    const level=world(1),lift=level-room.y;
    const x=round(size*.5+10*(world(0)-room.x+.65*lift)),z=round(size*.5+10*(world(2)-room.z-.52*lift));
    if(x>=0&&x<size&&shadow[x+z*size]>level+.19)
      for(let k=0;k<3;k++)ink[4*p+k]*=.74;
  }
  return encode(image,'image/jpeg');
}
