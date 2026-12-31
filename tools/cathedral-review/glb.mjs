// Shared binary glTF 2.0 layout for the static review exports. Each
// attribute or index stream gets a tightly packed, 4-byte-aligned view.
const round=n=>(n+3)&~3;
export function glbWriter() {
  const accessors=[],bufferViews=[],chunks=[];
  let size=0;
  function view(data,target) {
    const id=bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength,target})-1;
    const raw=Buffer.from(data.buffer,data.byteOffset,data.byteLength);
    chunks.push(raw,Buffer.alloc(round(raw.length)-raw.length));
    size+=round(raw.length);
    return id;
  }
  function stream(data,position=false,width=3) {
    const index=!(data instanceof Float32Array);
    const componentType=index?(data.BYTES_PER_ELEMENT===2?5123:5125):5126;
    const bufferView=view(data,index?34963:34962);
    const def={bufferView,componentType,count:index?data.length:data.length/width,type:index?'SCALAR':'VEC'+width};
    if(position) {
      const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
      data.forEach((n,i)=>{const j=i%3;min[j]=Math.min(n,min[j]);max[j]=Math.max(n,max[j]);});
      def.min=min;def.max=max;
    }
    return accessors.push(def)-1;
  }
  function finish(scene) {
    const doc=Buffer.from(JSON.stringify({...scene,bufferViews,buffers:[{byteLength:size}]}));
    const text=Buffer.alloc(round(doc.length),32);doc.copy(text);
    const header=Buffer.alloc(20),bin=Buffer.alloc(8);
    header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+text.length+size,8);
    header.writeUInt32LE(text.length,12);header.write('JSON',16);
    bin.writeUInt32LE(size);bin.write('BIN\0',4);
    return Buffer.concat([header,text,bin,...chunks]);
  }
  return {stream,accessors,finish,view};
}
