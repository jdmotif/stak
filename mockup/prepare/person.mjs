// Takes a 3D person in a plain white T-shirt apart: the shirt becomes a raw garment for garment.mjs, so it is printed like
// every other garment, and everything else becomes the body.
//   node mockup/prepare/person.mjs <raw person.glb> <work folder>
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'
import {readGLB,writeGLB} from './glb.mjs'

const [,,input,work]=process.argv;if(!work)throw Error('Usage: node mockup/prepare/person.mjs <raw person.glb> <work folder>')
mkdirSync(work,{recursive:true})
const LONG=72 // The shirt's length in centimeters, which sets the size of the whole person.
const raw=readGLB(input),prim=raw.json.meshes[0].primitives[0],P=raw.read(prim.attributes.POSITION),N=raw.read(prim.attributes.NORMAL),UV=raw.read(prim.attributes.TEXCOORD_0),I=Uint32Array.from(raw.read(prim.indices)),faces=I.length/3
const S=2048,{data:px}=await sharp(raw.view(raw.json.images[raw.json.textures[raw.json.materials[0].pbrMetallicRoughness.baseColorTexture.index].source].bufferView)).resize(S,S).removeAlpha().raw().toBuffer({resolveWithObject:true})
for(const a of [P,N])for(let i=0;i<a.length;i+=3)[a[i],a[i+2]]=[-a[i+2],a[i]] // Front to +z, the person's left to +x.
let y0=1e9,y1=-1e9;for(let i=1;i<P.length;i+=3){y0=Math.min(y0,P[i]);y1=Math.max(y1,P[i])}
const weld=new Uint32Array(P.length/3);{const seen=new Map();for(let i=0;i<weld.length;i++){const k=P[i*3]+','+P[i*3+1]+','+P[i*3+2];let v=seen.get(k);if(v===undefined)seen.set(k,v=i);weld[i]=v}}
const beside=new Int32Array(faces*3).fill(-1)
{const seen=new Map(),n=weld.length;for(let f=0;f<faces;f++)for(let e=0;e<3;e++){const a=weld[I[f*3+e]],b=weld[I[f*3+(e+1)%3]],k=a<b?a*n+b:b*n+a,o=seen.get(k);if(o===undefined)seen.set(k,f*3+e);else{beside[f*3+e]=Math.floor(o/3);beside[o]=f;seen.delete(k)}}}
// 1. White cloth between the hips and the neck.
const cloth=new Uint8Array(faces),mid=new Float32Array(faces*3)
for(let f=0;f<faces;f++){
 let u=0,v=0;for(let e=0;e<3;e++){const i=I[f*3+e];u+=UV[i*2]/3;v+=UV[i*2+1]/3;for(let k=0;k<3;k++)mid[f*3+k]+=P[i*3+k]/3}
 const o=(Math.min(S-1,Math.floor(v*S))*S+Math.min(S-1,Math.floor(u*S)))*3,[r,g,b]=px.subarray(o,o+3),m=Math.max(r,g,b,1),h=(mid[f*3+1]-y0)/(y1-y0);cloth[f]=(m-Math.min(r,g,b))/m<.15&&m>105&&h>.44&&h<.88?1:0
}
const vote=n=>{for(let r=0;r<n;r++){const next=cloth.slice();for(let f=0;f<faces;f++){let s=0,w=0;for(let e=0;e<3;e++){const o=beside[f*3+e];if(o>=0){s+=cloth[o];w++}}if(w&&s*2>w)next[f]=1;else if(w&&s*2<w)next[f]=0}cloth.set(next)}}
// Keeps the largest patch of a kind. Smaller ones join what is around them.
const patch=want=>{const seen=new Uint8Array(faces);let best=[];const all=[];for(let s=0;s<faces;s++)if(!seen[s]&&cloth[s]===want){const list=[s];seen[s]=1;for(let q=0;q<list.length;q++)for(let e=0;e<3;e++){const o=beside[list[q]*3+e];if(o>=0&&!seen[o]&&cloth[o]===want){seen[o]=1;list.push(o)}}all.push(list);if(list.length>best.length)best=list}return {all,best}}
vote(20);{const {all,best}=patch(1);for(const l of all)if(l!==best)for(const f of l)cloth[f]=0}
{const {all}=patch(0);for(const l of all)if(l.length<4000)for(const f of l)cloth[f]=1}
// 2. Its size and middle give the scale.
let low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9];for(let f=0;f<faces;f++)if(cloth[f])for(let k=0;k<3;k++){low[k]=Math.min(low[k],mid[f*3+k]);high[k]=Math.max(high[k],mid[f*3+k])}
const size=LONG/(high[1]-low[1]),center=low.map((v,k)=>(v+high[k])/2);for(let i=0;i<P.length;i++)P[i]=(P[i]-center[i%3])*size;for(let i=0;i<mid.length;i++)mid[i]=(mid[i]-center[i%3])*size
console.log('person',((y1-y0)*size).toFixed(1),'cm tall, shirt',cloth.reduce((a,b)=>a+b,0),'triangles')
const reach=(from,limit,own)=>{const d=new Float32Array(faces).fill(1e9);let edge=from;for(const f of edge)d[f]=0;while(edge.length){const next=new Set();for(const f of edge)for(let e=0;e<3;e++){const o=beside[f*3+e];if(o<0||!own(o))continue;const v=d[f]+Math.hypot(mid[f*3]-mid[o*3],mid[f*3+1]-mid[o*3+1],mid[f*3+2]-mid[o*3+2]);if(v<limit&&v<d[o]-1e-4){d[o]=v;next.add(o)}}edge=[...next]}return d}
const rim=want=>{const l=[];for(let f=0;f<faces;f++)if(cloth[f]===want)for(let e=0;e<3;e++){const o=beside[f*3+e];if(o>=0&&cloth[o]!==want){l.push(f);break}}return l}
// 3. The shirt reaches a little over the skin, where the photo mixes both colors.
{const d=reach(rim(1),.22,f=>!cloth[f]);for(let f=0;f<faces;f++)if(d[f]<1e9)cloth[f]=1;vote(8)}
// The openings follow the triangles, so they are smoothed into the clean line of a hem.
{const next=new Map(),add=(a,b)=>{let s=next.get(a);if(!s)next.set(a,s=new Set());s.add(b)},M=new Map();for(let f=0;f<faces;f++)if(cloth[f])for(let e=0;e<3;e++){const o=beside[f*3+e];if(o<0||!cloth[o]){const a=weld[I[f*3+e]],b=weld[I[f*3+(e+1)%3]];add(a,b);add(b,a)}}
 const step=(map,keep,rounds,by)=>{for(let r=0;r<rounds;r++){const to=[];for(const [v,s] of map){if(keep?.has(v))continue;const n=[0,0,0];for(const o of s)for(let k=0;k<3;k++)n[k]+=(M.get(o)?.[k]??P[o*3+k])/s.size;to.push([v,[0,1,2].map(k=>{const p=M.get(v)?.[k]??P[v*3+k];return p+(n[k]-p)*by})])}for(const [v,p] of to)M.set(v,p)}}
 step(next,null,60,.5)
 // The triangles next to it even out as well.
 const near=reach(rim(1).concat(rim(0)),.7,()=>true),all=new Map();for(let f=0;f<faces;f++)if(near[f]<1e9)for(let e=0;e<3;e++)for(const d of [1,2]){const a=weld[I[f*3+e]],b=weld[I[f*3+(e+d)%3]];let s=all.get(a);if(!s)all.set(a,s=new Set());s.add(b)}
 step(all,next,25,.5);for(let i=0;i<weld.length;i++){const m=M.get(weld[i]);if(m)P.set(m,i*3)}console.log('smoothed',next.size,'edge points')
 // Directions near the openings belong to the new shape.
 const sum=new Map();for(let f=0;f<faces;f++)if(near[f]<1e9){const [a,b,c]=[0,1,2].map(e=>I[f*3+e]*3),u=[0,1,2].map(k=>P[b+k]-P[a+k]),v=[0,1,2].map(k=>P[c+k]-P[a+k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [a,b,c]){const w=weld[i/3],s=sum.get(w)||sum.set(w,[0,0,0]).get(w);for(let k=0;k<3;k++)s[k]+=n[k]}}
 for(let i=0;i<weld.length;i++)if(M.has(weld[i])){const n=sum.get(weld[i]);if(n){const l=Math.hypot(...n)||1;for(let k=0;k<3;k++)N[i*3+k]=n[k]/l}}}
// 4. Collar: near the neck opening. Sleeves: outside the armhole, which runs from the shoulder down to the armpit.
const neck=reach(rim(1).filter(f=>mid[f*3+1]>18&&Math.abs(mid[f*3])<14),2.35,f=>cloth[f]),SHOULDER=[23.5,27.5],PIT=[20.2,3.5]
const kind=f=>{if(neck[f]<1e9)return 2;const y=mid[f*3+1],t=Math.min(1,Math.max(0,(SHOULDER[1]-y)/(SHOULDER[1]-PIT[1]))),x=SHOULDER[0]+(PIT[0]-SHOULDER[0])*t**.8;return Math.abs(mid[f*3])>x&&y>-14&&y>PIT[1]-9?1:0}
const pack=(name,own,json,extra)=>{
 const to=new Map(),pos=[],nor=[],tex=[],idx=[];for(let f=0;f<faces;f++)if(own(f))for(let e=0;e<3;e++){const v=I[f*3+e],k=extra?v*4+extra(f):v;let o=to.get(k);if(o===undefined){to.set(k,o=to.size);pos.push(P[v*3],P[v*3+1],P[v*3+2]);nor.push(N[v*3],N[v*3+1],N[v*3+2]);extra?tex.push((extra(f)+.5)/4,.5):tex.push(UV[v*2],UV[v*2+1])}idx.push(o)}
 const arrays=[Float32Array.from(pos),Float32Array.from(nor),Float32Array.from(tex),Uint32Array.from(idx)]
 json.accessors=[['VEC3',3],['VEC3',3],['VEC2',2],['SCALAR',1]].map(([type,n],i)=>({bufferView:i,componentType:i===3?5125:5126,type,count:arrays[i].length/n}));json.meshes=[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3}]}];json.nodes=[{mesh:0}];json.scenes=[{nodes:[0]}];json.asset={version:'2.0'}
 writeFileSync(join(work,name),writeGLB(json,[...arrays,...(json.pictures||[])].map(data=>({data}))));console.log(name,idx.length/3,'triangles')
}
const swatch=await sharp(Buffer.from([205,200,196, 95,155,220, 205,40,50, 205,200,196]),{raw:{width:4,height:1,channels:3}}).png().toBuffer()
pack('shirt.glb',f=>cloth[f],{extras:{height:LONG},images:[{bufferView:4,mimeType:'image/png'}],textures:[{source:0}],materials:[{pbrMetallicRoughness:{baseColorTexture:{index:0}}}],pictures:[swatch]},kind)
// 5. The body keeps a strip under the shirt, so no gap shows at the openings.
const under=reach(rim(0),1.2,f=>cloth[f]);const strip=f=>!cloth[f]||under[f]<1e9
pack('body.glb',strip,{extras:{size,center}})
