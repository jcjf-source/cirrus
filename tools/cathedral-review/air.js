import * as T from '../../js/three.js';

export function waves(){
  const data=new Uint8Array(128*128*4);
  let n=148;
  for(let i=0;i<data.length;i++) {
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    data[i]=n>>>24;
  }
  const tex=new T.DataTexture(data,128,128);
  tex.generateMipmaps=true;tex.needsUpdate=true;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  return tex;
}
