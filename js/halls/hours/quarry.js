// One repeatable piece of the quarry, stored in linear channels. Shared by
// all visits, no network request, image decoder or canvas needed. R is
// calcite, G relief, B oxidation and A the inclusions along the veins.
import * as T from '../../three.js';

const size=512;
let tile;
function mill(){
  let seed=92773;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const field=Float32Array.from({length:256*256},()=>2*random()-1);
  const blend=t=>t*t*(3-2*t);
  function grain(x,y,n){
    x*=n;y*=n;
    const i=Math.floor(x),j=Math.floor(y);
    const a=i&n-1,b=(i+1)&n-1,c=(j&n-1)<<8,d=((j+1)&n-1)<<8;
    const u=blend(x-i),v=blend(y-j);
    return (field[a+c]*(1-u)+field[b+c]*u)*(1-v)+(field[a+d]*(1-u)+field[b+d]*u)*v;
  }
  const data=new Uint8ClampedArray(size*size*4);
  for(let i=0;i<size*size;i++){
    const x=i%size/size,y=(i/size|0)/size;
    const chips=grain(x,y,128),pits=grain(y,x,256),dust=random()-.5;
    const frost=.48*grain(x,y,16)+.29*grain(y,x,32)+.18*grain(x,y,64)+.09*chips+.05*pits;
    const fold=grain(x,y,4)+.36*grain(x,y,8)+.27*frost;
    const u=x+.103*fold+.006*frost, v=y+.068*grain(y,x,4)+.014*frost;
    // A seam of iron-stained stone splits and rejoins a hairline of quartz.
    const line=grain(u,v,4)+.16*grain(v,u,16)+.067*frost;
    const d=Math.abs(line),vein=Math.max(0,1-d*8),strand=Math.max(0,1-d*34);
    const flaw=Math.max(0,1-24*Math.abs(line-.115-.12*frost));
    const rust=Math.max(0,Math.min(1,.53+.22*fold+.53*frost+.16*chips+.11*pits));
    const holes=Math.max(0,.18-Math.abs(pits+.43))*Math.max(0,chips);
    data[i*4]=180+29*fold+39*frost+13*pits+22*dust-31*vein-43*strand+27*flaw-350*holes;
    data[i*4+1]=125+44*frost+18*chips+24*pits+33*dust-44*strand-250*holes;
    data[i*4+2]=255*rust;
    data[i*4+3]=119*vein+103*strand+42*flaw;
  }
  return new Uint8Array(data.buffer);
}

export function quarry(){
  const map=new T.DataTexture(tile??=mill(),size,size);
  map.name='Court · calcite, relief, patina and veins';
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}
