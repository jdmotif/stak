// Reads and writes the parts of a GLB file that the garment tools need.
import {readFileSync} from 'node:fs'
const types={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}
const sizes={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}
export function readGLB(file){
 const b=readFileSync(file),n=b.readUInt32LE(12),json=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n)
 const view=i=>{const v=json.bufferViews[i];return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)}
 const read=i=>{
  const a=json.accessors[i],v=json.bufferViews[a.bufferView],T=types[a.componentType],k=sizes[a.type],out=new T(a.count*k),step=v.byteStride||k*T.BYTES_PER_ELEMENT
  const src=bin.subarray((v.byteOffset||0)+(a.byteOffset||0)),data=new DataView(src.buffer,src.byteOffset,src.byteLength),get={Float32Array:'getFloat32',Uint32Array:'getUint32',Uint16Array:'getUint16',Uint8Array:'getUint8',Int16Array:'getInt16',Int8Array:'getInt8'}[T.name]
  for(let e=0;e<a.count;e++)for(let c=0;c<k;c++)out[e*k+c]=data[get](e*step+c*T.BYTES_PER_ELEMENT,true)
  return out
 }
 return {json,view,read}
}
export function writeGLB(json,chunks){
 let at=0
 json.bufferViews=chunks.map(({data,...rest})=>{const v={buffer:0,byteOffset:at,byteLength:data.byteLength,...rest};at+=Math.ceil(data.byteLength/4)*4;return v})
 json.buffers=[{byteLength:at}]
 const bin=Buffer.alloc(at)
 json.bufferViews.forEach((v,i)=>Buffer.from(chunks[i].data.buffer,chunks[i].data.byteOffset,chunks[i].data.byteLength).copy(bin,v.byteOffset))
 let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)])
 const head=Buffer.alloc(20);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+at,8);head.writeUInt32LE(text.length,12);head.write('JSON',16)
 const mid=Buffer.alloc(8);mid.writeUInt32LE(at,0);mid.write('BIN\0',4,'latin1')
 return Buffer.concat([head,text,mid,bin])
}
