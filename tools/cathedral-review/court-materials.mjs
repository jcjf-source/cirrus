// The viewer varies the finish per face in one draw call. glTF carries
// those same UVs and colours, with a primitive per alloy or type of
// stone. Reuse the arrays and the clockwork pivot across primitives.
import { deflateSync } from 'node:zlib';
import { quarry } from '../../js/halls/hours/quarry.js';

// 8-bit RGB PNG. Use simple non-interlaced rows, with no profile or
// gamma chunk. glTF defines the colour space of each map by its role.
function png(width,height,pixel){
  const int=n=>{const v=Buffer.alloc(4);v.writeUInt32BE(n>>>0);return v;};
  function chunk(tag,data){
    const contents=Buffer.concat([Buffer.from(tag),data]);
    let crc=-1;
    for(const v of contents){
      crc^=v;
      for(let k=0;k<8;k++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1;
    }
    return Buffer.concat([int(data.length),contents,int(~crc)]);
  }
  const stride=1+width*3,bytes=new Uint8ClampedArray(stride*height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)bytes.set(pixel(x,y),y*stride+1+3*x);
  const header=Buffer.concat([int(width),int(height),Buffer.from([8,2,0,0,0])]);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(bytes)),chunk('IEND',Buffer.alloc(0))]);
}

let cache;
function maps(){
  const map=quarry(),{data,width,height}=map.image;
  const channel=(x,y,i)=>data[4*((y+height)%height*width+(x+width)%width)+i]/255;
  const albedo=png(width,height,(x,y)=>{
    const v=.37+.81*channel(x,y,0),a=channel(x,y,3);
    return [.13,.26,.39].map(iron=>255*Math.pow(v*(1.-a*iron),1/2.2));
  });
  const normal=png(width,height,(x,y)=>{
    const h=(u,v)=>channel(u,v,1)-.27*channel(u,v,3);
    const u=h(x-1,y)-h(x+1,y),v=h(x,y-1)-h(x,y+1);
    const s=127.5/Math.hypot(u,v,1);
    return [127.5+s*u,127.5+s*v,127.5+s];
  });
  const wear=png(width,height,(x,y)=>{
    const age=Math.max(0,channel(x,y,2)-.49);
    return [255-age*105,184+age*133+channel(x,y,1)*29,255-age*181];
  });
  map.dispose();
  return {albedo,normal,wear};
}

export function courtMaterials(writer,materials){
  const images=Object.entries(cache??=maps()).map(([name,data])=>({
    name,bufferView:writer.view(data),mimeType:'image/png'
  }));
  const textures=images.map((_,source)=>({source}));
  const kinds=new Map();
  function find(m,r,tag){
    const fibre=tag>=253?tag:0;
    const key=(fibre*256+m)*256+r;
    if(kinds.has(key))return kinds.get(key);
    const metal=m>160;
    const name=fibre===253?'Sand':fibre===254?'Mahogany':fibre===255?'Paper':metal?(r<58?'Silver':r<81?'Gilding':r<100?'Brass':r<130?'Bronze':'Iron'):
      m>0?'Enamel':r<114?'Polished marble':r<176?'Flagstone':'Limestone';
    const id=materials.push({
      name,pbrMetallicRoughness:{
        ...fibre===255?{}:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:2}},
        metallicFactor:m/255,roughnessFactor:Math.min(1,r/204)
      },
      normalTexture:{index:1,scale:fibre===253?.16:fibre?.035:metal?.23:.39},occlusionTexture:{index:2}
    })-1;
    kinds.set(key,id);
    return id;
  }
  function groups(attributes,geo){
    const f=geo.attributes.finish.array,indices=geo.index.array,sets=new Map();
    attributes.TEXCOORD_0=writer.stream(geo.attributes.uv.array,false,2);
    for(let i=0;i<indices.length;i+=3){
      const j=indices[i]*4,material=find(f[j],f[j+1],f[j+3]);
      if(!sets.has(material))sets.set(material,[]);
      sets.get(material).push(indices[i],indices[i+1],indices[i+2]);
    }
    return Array.from(sets,([material,subset])=>({
      attributes,material,indices:writer.stream(new indices.constructor(subset))
    }));
  }
  return {groups,assets:{images,textures}};
}
