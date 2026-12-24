// Writes meshes to a small GLB: fewer triangles, whole numbers and meshopt compression. Positions go in as centimeters and come out as meters.
import {writeFileSync} from 'node:fs'
import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer'
import {writeGLB} from './glb.mjs'
const RANGE=2 // meters
export async function packMeshes(file,meshes,extras={}){
 await MeshoptEncoder.ready;await MeshoptSimplifier.ready
 const used=['EXT_meshopt_compression','KHR_mesh_quantization'],json={asset:{version:'2.0',generator:'STAK person tool'},extensionsUsed:used,extensionsRequired:used,scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],extras},chunks=[]
 const add=(data,count,stride,mode,accessor,target)=>{
  const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength),packed=MeshoptEncoder.encodeGltfBuffer(bytes,count,stride,mode)
  chunks.push({data:packed,extensions:{EXT_meshopt_compression:{buffer:0,byteLength:packed.byteLength,byteStride:stride,count,mode}},target,stride,raw:bytes.byteLength});json.accessors.push({bufferView:chunks.length-1,count,...accessor});return json.accessors.length-1
 }
 for(const {name,position,normal,uv,index,triangles,rotation} of meshes){
  const n=position.length/3,extra=new Float32Array(n*5);for(let i=0;i<n;i++){extra.set(normal.subarray(i*3,i*3+3),i*5);extra.set(uv.subarray(i*2,i*2+2),i*5+3)}
  const [small,error]=index.length/3>triangles?MeshoptSimplifier.simplifyWithAttributes(index,position,3,extra,5,[.7,.7,.7,.4,.4],null,triangles*3,.03,[]):[index,0]
  const idx=Uint32Array.from(small),[remap,unique]=MeshoptEncoder.reorderMesh(idx,true,true),pos=new Int16Array(unique*4),nor=new Int8Array(unique*4),tex=new Uint16Array(unique*2),max=[-1e9,-1e9,-1e9],min=[1e9,1e9,1e9]
  for(let v=0;v<n;v++){const i=remap[v];if(i>=unique)continue;for(let c=0;c<3;c++){const q=Math.round(position[v*3+c]/100/RANGE*32767);pos[i*4+c]=q;max[c]=Math.max(max[c],q);min[c]=Math.min(min[c],q);nor[i*4+c]=Math.round(normal[v*3+c]*127)}tex[i*2]=Math.round(Math.min(1,Math.max(0,uv[v*2]))*65535);tex[i*2+1]=Math.round(Math.min(1,Math.max(0,uv[v*2+1]))*65535)}
  const short=unique<65536,ix=short?Uint16Array.from(idx):idx
  json.meshes.push({primitives:[{attributes:{POSITION:add(pos,unique,8,'ATTRIBUTES',{componentType:5122,normalized:true,type:'VEC3',min,max},34962),NORMAL:add(nor,unique,4,'ATTRIBUTES',{componentType:5120,normalized:true,type:'VEC3'},34962),TEXCOORD_0:add(tex,unique,4,'ATTRIBUTES',{componentType:5123,normalized:true,type:'VEC2'},34962)},indices:add(ix,ix.length,short?2:4,'TRIANGLES',{componentType:short?5123:5125,type:'SCALAR'},34963)}]})
  json.nodes.push({name,mesh:json.meshes.length-1,scale:[RANGE,RANGE,RANGE],...(rotation&&{rotation})});json.scenes[0].nodes.push(json.nodes.length-1);console.log(name,idx.length/3,'triangles',unique,'points, error',error.toFixed(5))
 }
 let built=writeGLB(json,chunks.map(({stride,raw,...rest})=>rest)),place=0
 json.bufferViews.forEach((v,i)=>{v.extensions.EXT_meshopt_compression.byteOffset=v.byteOffset;v.buffer=1;v.byteOffset=place;v.byteLength=chunks[i].raw;if(chunks[i].target===34962)v.byteStride=chunks[i].stride;place+=Math.ceil(chunks[i].raw/4)*4})
 json.buffers.push({byteLength:place,extensions:{EXT_meshopt_compression:{fallback:true}}})
 const bin=built.subarray(built.length-json.buffers[0].byteLength);let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)])
 const head=Buffer.alloc(20),middle=Buffer.alloc(8);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+bin.length,8);head.writeUInt32LE(text.length,12);head.write('JSON',16);middle.writeUInt32LE(bin.length,0);middle.write('BIN\0',4,'latin1');built=Buffer.concat([head,text,middle,bin])
 writeFileSync(file,built);console.log('wrote',file,Math.round(built.length/1024)+' KB')
}
