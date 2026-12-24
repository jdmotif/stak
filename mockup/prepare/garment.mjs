// Turns a raw garment model into the two things the studio needs: one mesh for each piece of fabric, and flat print
// coordinates in centimeters for each piece. The raw model has a different plain color on each component, which says what is what.
//   node mockup/prepare/garment.mjs <tee|hoodie|worn> <raw.glb> <out.glb> [shirt-pose.bin]
// `worn` is a shirt cut from a 3D person by person.mjs. It is already turned, measured and in place. With a file from
// drape.mjs the finished shirt takes that pose, while its print coordinates stay those of the scan.
import {readFileSync,writeFileSync} from 'node:fs'
import sharp from 'sharp'
import {BufferAttribute,BufferGeometry,Ray,Vector3} from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer'
import {readGLB,writeGLB} from './glb.mjs'
import {flatten} from './flatten.mjs'

// `turn` makes the front face +z and the wearer's left +x. `height` is the real height in centimeters.
const garments={
 tee:{height:76,turn:(x,y,z)=>[-z,y,x],colors:{torso:[205,200,196],sleeve:[95,155,220],collar:[205,40,50]},triangles:110_000,normals:true},
 hoodie:{height:100,turn:(x,y,z)=>[x,y,z],colors:{torso:[205,205,205],sleeve:[95,165,240],hood:[75,175,110],pocket:[252,205,75],rib:[185,30,50],cords:[20,20,20]},triangles:170_000},worn:{height:72,turn:(x,y,z)=>[x,y,z],colors:{torso:[205,200,196],sleeve:[95,155,220],collar:[205,40,50]},triangles:120_000,sleeve:[.4,-.917],lift:.16}
}
const [,,name,input,output,posed]=process.argv,garment=garments[name]
if(!garment||!output)throw Error('Usage: node mockup/prepare/garment.mjs <tee|hoodie> <raw.glb> <out.glb>')
const say=(...a)=>console.log(...a)

// 1. Read the raw model, in centimeters, and join points that share a place.
const raw=readGLB(input),prim=raw.json.meshes[0].primitives[0],P=raw.read(prim.attributes.POSITION),N=raw.read(prim.attributes.NORMAL),UV=raw.read(prim.attributes.TEXCOORD_0),I=Uint32Array.from(raw.read(prim.indices))
let low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9]
for(let i=0;i<P.length;i+=3){const p=garment.turn(P[i],P[i+1],P[i+2]);P.set(p,i);N.set(garment.turn(N[i],N[i+1],N[i+2]),i);p.forEach((v,k)=>{low[k]=Math.min(low[k],v);high[k]=Math.max(high[k],v)})}
const size=garment.height/(high[1]-low[1]),mid=low.map((v,i)=>(v+high[i])/2)
for(let i=0;i<P.length;i++)P[i]=(P[i]-mid[i%3])*size
const faces=I.length/3,weld=new Uint32Array(P.length/3)
{const seen=new Map();for(let i=0;i<weld.length;i++){const k=P[i*3]+','+P[i*3+1]+','+P[i*3+2];let v=seen.get(k);if(v===undefined)seen.set(k,v=i);weld[i]=v}}
const center=new Float32Array(faces*3),normal=new Float32Array(faces*3),areas=new Float32Array(faces)
for(let f=0;f<faces;f++){
 const [a,b,c]=[I[f*3]*3,I[f*3+1]*3,I[f*3+2]*3],u=[0,1,2].map(k=>P[b+k]-P[a+k]),v=[0,1,2].map(k=>P[c+k]-P[a+k]),x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0],l=Math.hypot(x,y,z)||1
 for(let k=0;k<3;k++)center[f*3+k]=(P[a+k]+P[b+k]+P[c+k])/3
 normal.set([x/l,y/l,z/l],f*3);areas[f]=l/2
}
const beside=new Int32Array(faces*3).fill(-1)
{const seen=new Map(),n=weld.length;for(let f=0;f<faces;f++)for(let e=0;e<3;e++){const a=weld[I[f*3+e]],b=weld[I[f*3+(e+1)%3]],k=a<b?a*n+b:b*n+a,o=seen.get(k);if(o===undefined)seen.set(k,f*3+e);else{beside[f*3+e]=Math.floor(o/3);beside[o]=f;seen.delete(k)}}}
say('read',faces,'triangles')

// Gives every face the most common label around it, then hands stray islands to their neighbors.
function settle(label,rounds,smallest){
 for(let r=0;r<rounds;r++){
  const next=label.slice()
  for(let f=0;f<faces;f++){const [a,b,c]=[0,1,2].map(e=>beside[f*3+e]).map(o=>o<0?label[f]:label[o]);if(a===b||a===c)next[f]=a;else if(b===c)next[f]=b}
  label.set(next)
 }
 for(let pass=0;pass<4;pass++){
  const seen=new Uint8Array(faces);let moved=0
  for(let s=0;s<faces;s++)if(!seen[s]){
   const own=label[s],stack=[s],island=[],edge=new Map();seen[s]=1;let area=0
   while(stack.length){const f=stack.pop();island.push(f);area+=areas[f];for(let e=0;e<3;e++){const o=beside[f*3+e];if(o<0)continue;if(label[o]===own){if(!seen[o]){seen[o]=1;stack.push(o)}}else edge.set(label[o],(edge.get(label[o])||0)+1)}}
   if(area<smallest(own)&&edge.size){const to=[...edge].sort((a,b)=>b[1]-a[1])[0][0];for(const f of island)label[f]=to;moved++}
  }
  if(!moved)break
 }
 return label
}

// 2. Which component each triangle belongs to, by the color painted on it.
const image=raw.json.images[raw.json.textures[raw.json.materials[0].pbrMetallicRoughness.baseColorTexture.index].source??raw.json.textures[raw.json.materials[0].pbrMetallicRoughness.baseColorTexture.index].extensions?.EXT_texture_webp?.source]
const {data:pixels,info}=await sharp(raw.view(image.bufferView)).removeAlpha().raw().toBuffer({resolveWithObject:true})
const kinds=Object.keys(garment.colors),shade=(r,g,b)=>{const m=Math.max(r,g,b,1),s=m-Math.min(r,g,b);return [s/Math.max(m,60)*((r-(g+b)/2)/(s||1)),s/Math.max(m,60)*((g-b)/(s||1)),m<70?-1.2:0]}
const wanted=kinds.map(k=>shade(...garment.colors[k]))
const kind=new Uint8Array(faces)
for(let f=0;f<faces;f++){
 const votes=new Array(kinds.length).fill(0)
 for(const w of [[1,1,1],[4,1,1],[1,4,1],[1,1,4]]){
  const s=w[0]+w[1]+w[2],u=(UV[I[f*3]*2]*w[0]+UV[I[f*3+1]*2]*w[1]+UV[I[f*3+2]*2]*w[2])/s,v=(UV[I[f*3]*2+1]*w[0]+UV[I[f*3+1]*2+1]*w[1]+UV[I[f*3+2]*2+1]*w[2])/s
  const x=Math.min(info.width-1,Math.max(0,Math.floor((u-Math.floor(u))*info.width))),y=Math.min(info.height-1,Math.max(0,Math.floor((v-Math.floor(v))*info.height))),o=(y*info.width+x)*3
  const c=shade(pixels[o],pixels[o+1],pixels[o+2]);let best=0,d=1e9
  wanted.forEach((k,i)=>{const e=(k[0]-c[0])**2+(k[1]-c[1])**2+(k[2]-c[2])**2;if(e<d){d=e;best=i}})
  votes[best]++
 }
 kind[f]=votes.indexOf(Math.max(...votes))
}
settle(kind,30,k=>kinds[k]==='cords'?4:60)
{// A pale highlight along a sleeve's crease reads as body color. Slivers of the body thinner than 1.4 cm go to the piece around them.
 const torso=kinds.indexOf('torso'),spread=(from,limit,own)=>{const d=new Float32Array(faces).fill(1e9);let edge=from;for(const f of edge)d[f]=0;while(edge.length){const next=new Set();for(const f of edge)for(let e=0;e<3;e++){const o=beside[f*3+e];if(o<0||!own(o))continue;const v=d[f]+Math.hypot(center[f*3]-center[o*3],center[f*3+1]-center[o*3+1],center[f*3+2]-center[o*3+2]);if(v<limit&&v<d[o]-1e-3){d[o]=v;next.add(o)}}edge=[...next]}return d}
 const body=f=>kind[f]===torso,all=Array.from({length:faces},(_,f)=>f),rim=spread(all.filter(f=>!body(f)),.7,body),kept=spread(all.filter(f=>body(f)&&rim[f]>=1e9),1.1,body);let left=all.filter(f=>body(f)&&kept[f]>=1e9);const thin=new Set(left);say('slivers',left.length)
 while(thin.size){const now=[];for(const f of thin)for(let e=0;e<3;e++){const o=beside[f*3+e];if(o>=0&&!thin.has(o)&&!body(o)){now.push([f,kind[o]]);break}}if(!now.length)break;for(const [f,k] of now){kind[f]=k;thin.delete(f)}}
 // The shadow beside the hoodie's left drawstring reads as cord.
 if(name==='hoodie')for(let f=0;f<faces;f++)if(kinds[kind[f]]==='cords'){
  const x=center[f*3],y=center[f*3+1],z=center[f*3+2]
  if(x>3.9||x>3.42&&y>1.5&&y<7&&z<7.3)kind[f]=torso
 }
}
say('components',kinds.map((k,i)=>k+' '+kind.reduce((n,v)=>n+(v===i),0)).join(', '))

// 3. The inside of the garment: from there, most directions run into the same piece of clothing.
const solid=()=>{const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(Float32Array.from(P),3));g.setIndex(new BufferAttribute(I.slice(),1));return g}
const geometry=solid(),ray=new Ray();let tree=new MeshBVH(geometry,{indirect:true})
const spread=n=>Array.from({length:n},(_,i)=>{const z=1-(i+.5)/n,r=Math.sqrt(1-z*z),a=i*2.399963;return [Math.cos(a)*r,Math.sin(a)*r,z]})
const aim=(dir,nx,ny,nz)=>{const s=nz<0?-1:1,a=-1/(s+nz),b=nx*ny*a;ray.direction.set(dir[0]*(1+s*nx*nx*a)+dir[1]*b+dir[2]*nx,dir[0]*s*b+dir[1]*(s+ny*ny*a)+dir[2]*ny,-dir[0]*s*nx-dir[1]*ny+dir[2]*nz)}
const same=kinds.map(k=>k==='pocket'||k==='collar'||k==='rib'?'torso':k)
const inside=new Uint8Array(faces).fill(2),probes=spread(24).filter(d=>d[2]>.3)
// Counts the directions that run into the same piece, looking away from the face or through its own cloth.
function meets(f,sign){
 const [nx,ny,nz]=normal.subarray(f*3,f*3+3).map(v=>v*sign);let hit=0
 for(const d of probes){
  ray.origin.set(center[f*3]+nx*.03,center[f*3+1]+ny*.03,center[f*3+2]+nz*.03);aim(d,nx,ny,nz)
  let h=tree.raycastFirst(ray,2)
  if(sign<0&&h&&h.distance<3){ray.origin.copy(h.point).addScaledVector(ray.direction,.03);h=tree.raycastFirst(ray,2)}
  if(h&&h.distance>1.5&&same[kind[h.faceIndex]]===same[kind[f]])hit++
 }
 return hit
}
{// One face in six is measured; the rest follow the nearest one.
 let edge=[];for(let f=0;f<faces;f+=6){inside[f]=meets(f,1)>meets(f,-1)?1:0;edge.push(f)}
 while(edge.length){const next=[];for(const f of edge)for(let e=0;e<3;e++){const o=beside[f*3+e];if(o>=0&&inside[o]===2){inside[o]=inside[f];next.push(o)}}edge=next}
}
settle(inside,60,()=>120)
say('inside',Math.round(inside.reduce((n,v)=>n+v,0)/faces*100)+'%')

// 4. The pieces. The torso is split along the line between its outermost points, a hood along its middle seam.
const at=k=>kinds.indexOf(k),bins=120,side=[0,1].map(()=>new Array(bins+1).fill(null)),bin=y=>Math.min(bins,Math.max(0,Math.round((y/garment.height+.5)*bins)))
const trunk=f=>!inside[f]&&(kind[f]===at('torso')||kinds[kind[f]]==='rib'&&Math.abs(center[f*3])<34),widest=side.map(()=>new Float32Array(bins+1))
for(let f=0;f<faces;f++)if(trunk(f)){const x=center[f*3],s=x>0?1:0,b=bin(center[f*3+1]);widest[s][b]=Math.max(widest[s][b],Math.abs(x))}
for(let f=0;f<faces;f++)if(trunk(f)){const x=center[f*3],z=center[f*3+2],s=x>0?1:0,b=bin(center[f*3+1]);if(Math.abs(x)>widest[s][b]-1.2){const v=side[s][b]||=[x,0,1e9,-1e9];v[2]=Math.min(v[2],z);v[3]=Math.max(v[3],z);v[1]=(v[2]+v[3])/2}}
const seam=side.map(list=>{const known=list.map((v,i)=>v&&[i,v[0],v[1]]).filter(Boolean),z=list.map((_,i)=>known.reduce((a,b)=>Math.abs(b[0]-i)<Math.abs(a[0]-i)?b:a));return z.map((_,i)=>{const w=z.slice(Math.max(0,i-6),i+7);return [w.reduce((n,v)=>n+v[1],0)/w.length,w.reduce((n,v)=>n+v[2],0)/w.length]})})
const divide=(x,y)=>{const b=bin(y),[r,l]=[seam[0][b],seam[1][b]],t=Math.min(1,Math.max(0,(x-r[0])/(l[0]-r[0]||1)));return r[1]+(l[1]-r[1])*t}
const pieces=name!=='hoodie'?['front','back','sleeveL','sleeveR','collar']:['front','back','sleeveL','sleeveR','hoodL','hoodR','pocket','cuffL','cuffR','waistband','cords']
const piece=new Uint8Array(faces)
for(let f=0;f<faces;f++){
 const x=center[f*3],y=center[f*3+1],z=center[f*3+2],k=kinds[kind[f]],s=x>0?'L':'R'
 piece[f]=pieces.indexOf(k==='torso'?z>divide(x,y)?'front':'back':k==='sleeve'?'sleeve'+s:k==='hood'?'hood'+s:k==='rib'?Math.abs(x)>34?'cuff'+s:'waistband':k)
}
{// The outside and the inside are settled together, so an island is judged within its own piece.
 const both=piece.map((p,f)=>p+inside[f]*32);settle(both,12,v=>pieces[v%32]==='cords'?4:40)
 for(let f=0;f<faces;f++){piece[f]=both[f]%32;inside[f]=both[f]>>5}
}
say('pieces',pieces.map((k,i)=>k+' '+piece.reduce((n,v,f)=>n+(v===i&&!inside[f]),0)).join(', '))

// 5. A tube is opened along a line: the underside of a sleeve, the back of a collar. Its start shape is the distance around and along.
const tubes=pieces.map((k,i)=>{
 if(!/sleeve|cuff|collar|waistband/.test(k))return null
 const own=[];for(let f=0;f<faces;f++)if(piece[f]===i&&!inside[f])own.push(f)
 if(k==='waistband'||k==='collar'){
  let x=0,z=0,w=0;for(const f of own){x+=center[f*3]*areas[f];z+=center[f*3+2]*areas[f];w+=areas[f]}
  return {axis:[0,1,0],up:[0,0,1],mid:()=>[x/w,0,z/w],own}
 }
 // The way a sleeve runs, from the shoulder to the hand: the main direction of its points, kept in the front view's plane.
 const s=k.endsWith('L')?1:-1;let mx=0,my=0,w=0;for(const f of own){mx+=center[f*3]*areas[f];my+=center[f*3+1]*areas[f];w+=areas[f]}mx/=w;my/=w
 let a=0,b=0,c=0;for(const f of own){const dx=center[f*3]-mx,dy=center[f*3+1]-my;a+=dx*dx*areas[f];b+=dx*dy*areas[f];c+=dy*dy*areas[f]}
 let turn=.5*Math.atan2(2*b,a-c),axis=[Math.cos(turn),Math.sin(turn),0];if(k.startsWith('cuff'))axis=[s*.18,-.98,0]
 // A short sleeve is as wide as it is long, so its direction is given: along the crease from the shoulder.
 if(name!=='hoodie')axis=[s*(garment.sleeve||[.63])[0],(garment.sleeve||[0,-.77])[1],0]
 if(axis[1]>0)axis=axis.map(v=>-v)
 const l=Math.hypot(...axis);axis=axis.map(v=>v/l)
 const up=[-axis[1]*s,axis[0]*s,0] // out and up, away from the body
 // The middle of the tube at each distance along it.
 const cut=40,box=Array.from({length:cut},()=>null);let from=1e9,to=-1e9
 const along=f=>center[f*3]*axis[0]+center[f*3+1]*axis[1],out=f=>center[f*3]*up[0]+center[f*3+1]*up[1]
 for(const f of own){from=Math.min(from,along(f));to=Math.max(to,along(f))}
 for(const f of own){const j=Math.min(cut-1,Math.floor((along(f)-from)/(to-from)*cut)),v=box[j]||=[1e9,-1e9,1e9,-1e9],o=out(f),z=center[f*3+2];v[0]=Math.min(v[0],o);v[1]=Math.max(v[1],o);v[2]=Math.min(v[2],z);v[3]=Math.max(v[3],z)}
 const middle=box.map((_,j)=>{const near=box.slice(Math.max(0,j-3),j+4).filter(Boolean);return [near.reduce((n,v)=>n+(v[0]+v[1])/2,0)/near.length,near.reduce((n,v)=>n+(v[2]+v[3])/2,0)/near.length]})
 return {axis,up,mid:p=>{const t=p[0]*axis[0]+p[1]*axis[1],[o,z]=middle[Math.min(cut-1,Math.max(0,Math.floor((t-from)/(to-from)*cut)))];return [axis[0]*t+up[0]*o,axis[1]*t+up[1]*o,z]},own}
})
const angle=(tube,p)=>{const m=tube.mid(p),q=[p[0]-m[0],p[1]-m[1],p[2]-m[2]],{axis:a,up:u}=tube,s=[a[1]*u[2]-a[2]*u[1],a[2]*u[0]-a[0]*u[2],a[0]*u[1]-a[1]*u[0]];return Math.atan2(q[0]*s[0]+q[1]*s[1]+q[2]*s[2],q[0]*u[0]+q[1]*u[1]+q[2]*u[2])}
// Ribbed bands are measured by their real length around, so the ribs are even.
function around(tube,a){
 if(!tube.length){
  const n=180,far=new Float32Array(n),count=new Float32Array(n)
  for(const f of tube.own){const p=center.subarray(f*3,f*3+3),m=tube.mid(p),j=Math.floor((angle(tube,p)/Math.PI/2+.5)*n)%n;far[j]+=Math.hypot(p[0]-m[0],tube.axis[1]===1?0:p[1]-m[1],p[2]-m[2]);count[j]++}
  const r=Array.from(far,(v,j)=>{let s=0,w=0;for(let d=-3;d<4;d++){const o=(j+d+n)%n;s+=far[o];w+=count[o]}return w?s/w:10}),length=[0]
  for(let j=0;j<n;j++){const q=r[(j+1)%n],t=Math.PI*2/n;length.push(length[j]+Math.sqrt(r[j]*r[j]+q*q-2*r[j]*q*Math.cos(t)))}
  tube.length=length
 }
 const n=180,L=tube.length,total=L[n],turns=Math.floor(a/Math.PI/2+.5),t=(a/Math.PI/2+.5-turns)*n,j=Math.min(n-1,Math.floor(t))
 return L[j]+(L[j+1]-L[j])*(t-j)+total*turns
}
// Points are copied where pieces meet, where the inside starts, and along the opening line, so each piece can move freely.
const half=new Uint8Array(faces)
for(const [i,tube] of tubes.entries())if(tube)for(let f=0;f<faces;f++)if(piece[f]===i)half[f]=angle(tube,center.subarray(f*3,f*3+3))>0?1:2
const cutting=f=>{const t=tubes[piece[f]];return t&&Math.abs(angle(t,center.subarray(f*3,f*3+3)))>Math.PI*.6},touch=new Map()
for(let f=0;f<faces;f++)if(half[f]&&cutting(f))for(let e=0;e<3;e++){const k=weld[I[f*3+e]]*64+piece[f]*2+inside[f];touch.set(k,(touch.get(k)||0)|half[f])}
const vp=[],vn=[],vu=[],vpiece=[],vfrom=[],vin=[],vhalf=[],vside=[],index=new Uint32Array(faces*3)
{
 const seen=new Map()
 for(let f=0;f<faces;f++)for(let e=0;e<3;e++){
  // Only points on the opening line itself get two copies.
  const v=I[f*3+e],t=touch.get(weld[v]*64+piece[f]*2+inside[f])||0,h=t===3?half[f]:0,k=v+'|'+piece[f]+'|'+inside[f]+'|'+h;let o=seen.get(k)
  if(o===undefined){seen.set(k,o=vpiece.length);vp.push(P[v*3],P[v*3+1],P[v*3+2]);vn.push(N[v*3],N[v*3+1],N[v*3+2]);vu.push(UV[v*2],UV[v*2+1]);vpiece.push(piece[f]);vfrom.push(v);vin.push(inside[f]);vhalf.push(h);vside.push(t===3?half[f]:t)}
  index[f*3+e]=o
 }
}
say('points',vpiece.length)

// 6. Fewer triangles, keeping the folds.
await MeshoptSimplifier.ready
const positions=Float32Array.from(vp),extra=new Float32Array(vpiece.length*3);extra.set(vn)
const [small,error]=MeshoptSimplifier.simplifyWithAttributes(index,positions,3,extra,3,[1.2,1.2,1.2],null,garment.triangles*3,.02,[])
say('simplified to',small.length/3,'triangles, error',error.toFixed(5))

// 7. One flat layout for each piece, in centimeters, with its middle at zero.
const uv1=new Float32Array(vpiece.length*2),shell=Array.from({length:pieces.length*2},()=>[])
for(let t=0;t<small.length;t+=3)shell[vpiece[small[t]]+(vin[small[t]]?pieces.length:0)].push(small[t],small[t+1],small[t+2])
const project=(k,p)=>k==='back'?[-p[0],p[1]]:k==='hoodL'?[-p[2],p[1]]:k==='hoodR'?[p[2],p[1]]:[p[0],p[1]]
const boxes={}
shell.forEach((tris,s)=>{
 if(!tris.length)return
 const k=pieces[s%pieces.length],within=s>=pieces.length,tube=tubes[s%pieces.length]
 // Join copies made for the old picture coordinates, but keep the opening line open.
 const ids=new Map(),of=new Map(),pts=[],start=[]
 for(const v of tris)if(!of.has(v)){
  const key=vp[v*3]+','+vp[v*3+1]+','+vp[v*3+2]+'|'+vhalf[v];let o=ids.get(key)
  if(o===undefined){
   ids.set(key,o=pts.length/3);const p=[vp[v*3],vp[v*3+1],vp[v*3+2]];pts.push(...p)
   if(tube){let a=angle(tube,p);if(vside[v]===1&&a<0)a+=Math.PI*2;if(vside[v]===2&&a>0)a-=Math.PI*2
    const r=11
    const long=p[0]*tube.axis[0]+p[1]*tube.axis[1]+p[2]*tube.axis[2];start.push((/sleeve/.test(k)?-a*r:around(tube,a)*(k.startsWith('cuff')?-1:1)),(k==='waistband'||k==='collar'?1:-1)*long)}
   else start.push(...project(k,p))
  }
  of.set(v,o)
 }
 const flat=tris.map(v=>of.get(v));let uv=start
 if(!within&&!/cords|collar/.test(k)){
  // The start has to turn the same way as the cloth.
  let sum=0;for(let t=0;t<flat.length;t+=3){const [a,b,c]=[flat[t]*2,flat[t+1]*2,flat[t+2]*2];sum+=(start[b]-start[a])*(start[c+1]-start[a+1])-(start[c]-start[a])*(start[b+1]-start[a+1])}
  if(sum<0)say('  !',k,'starts mirrored')
  const r=flatten(pts,flat,start,k.startsWith('hood')?90:45);uv=r.uv
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<uv.length;i+=2){x0=Math.min(x0,uv[i]);x1=Math.max(x1,uv[i]);y0=Math.min(y0,uv[i+1]);y1=Math.max(y1,uv[i+1])}
  // The middle of the front and back is the garment's own middle line; elsewhere it is the middle of the piece.
  let mx=(x0+x1)/2,my=(y0+y1)/2
  if(k==='front'||k==='back'){let n=0,w=0;for(let i=0;i<pts.length/3;i++){const e=Math.exp(-(pts[i*3]**2)/2);n+=uv[i*2]*e;w+=e}mx=n/w}
  if(tube){let n=0,w=0,a=1e9,b=-1e9;for(let i=0;i<pts.length/3;i++)if(Math.abs(start[i*2])<1.5){n+=uv[i*2];w++;a=Math.min(a,uv[i*2+1]);b=Math.max(b,uv[i*2+1])}mx=n/w;my=(a+b)/2}
  // The side of the hood, just behind the opening.
  if(k.startsWith('hood')){let best=1e9;for(let i=0;i<pts.length/3;i++){const d=Math.hypot(Math.abs(pts[i*3])-13,pts[i*3+1]-36,pts[i*3+2]+1);if(d<best){best=d;mx=uv[i*2];my=uv[i*2+1]}}}
  for(let i=0;i<uv.length;i+=2){uv[i]-=mx;uv[i+1]-=my}
  if(!/cuff|waistband/.test(k))boxes[k]={x0:+(x0-mx).toFixed(1),x1:+(x1-mx).toFixed(1),y0:+(y0-my).toFixed(1),y1:+(y1-my).toFixed(1)}
  say(' ',k,JSON.stringify(boxes[k]||null),'flipped',r.flipped+'/'+flat.length/3,'stretch',(r.stretch*100).toFixed(1)+'%')
 }
 for(const [v,o] of of){uv1[v*2]=uv[o*2];uv1[v*2+1]=uv[o*2+1]}
})

if(posed){const b=readFileSync(posed),to=new Float32Array(b.buffer,b.byteOffset,b.length/4);for(let v=0;v<P.length/3;v++)for(let k=0;k<3;k++)P[v*3+k]=(to[v*6+k]-mid[k])*size;vfrom.forEach((v,i)=>{for(let k=0;k<3;k++){vp[i*3+k]=P[v*3+k];vn[i*3+k]=to[v*6+3+k]}});tree=new MeshBVH(solid(),{indirect:true})}

// 8. How deep in a fold each point sits, how near a seam, and whether it is a ridge. Shading and worn finishes use these.
const used=[...new Set(small)],value=new Uint8Array(vpiece.length*4).fill(255),sky=spread(72)
const place=v=>vp[v*3]+','+vp[v*3+1]+','+vp[v*3+2],spots=new Map();for(const v of used){const k=place(v);if(!spots.has(k))spots.set(k,[]);spots.get(k).push(v)}
const spot=new Map(),list=[...spots.values()];list.forEach((vs,i)=>vs.forEach(v=>spot.set(v,i)))
const joined=list.map(()=>new Set()),border=new Uint8Array(list.length);list.forEach((vs,i)=>{if(new Set(vs.map(v=>vpiece[v]+'|'+vin[v])).size>1)border[i]=1})
for(let t=0;t<small.length;t+=3)for(let e=0;e<3;e++){const a=spot.get(small[t+e]),b=spot.get(small[t+(e+1)%3]);joined[a].add(b);joined[b].add(a)}
const point=i=>{const v=list[i][0]*3;return [vp[v],vp[v+1],vp[v+2]]},facing=i=>{let n=[0,0,0];for(const v of list[i])n=n.map((c,k)=>c+vn[v*3+k]);const l=Math.hypot(...n)||1;return n.map(c=>c/l)}
const far=new Float32Array(list.length).fill(99);let edge=[];border.forEach((b,i)=>{if(b){far[i]=0;edge.push(i)}})
for(let r=0;r<40&&edge.length;r++){const next=new Set();for(const i of edge){const p=point(i);for(const j of joined[i]){const q=point(j),d=far[i]+Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(d<far[j]-.01&&d<8){far[j]=d;next.add(j)}}}edge=[...next]}
let bend=new Float32Array(list.length);for(let i=0;i<list.length;i++){const p=point(i),n=facing(i);let s=0,w=0;for(const j of joined[i]){const q=point(j),d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])||1;s-=((q[0]-p[0])*n[0]+(q[1]-p[1])*n[1]+(q[2]-p[2])*n[2])/d;w++}bend[i]=s/(w||1)}
for(let r=0;r<3;r++)bend=bend.map((b,i)=>{let s=b,w=1;for(const j of joined[i]){s+=bend[j];w++}return s/w})
const light=new Float32Array(list.length)
for(let i=0;i<list.length;i++){
 const p=point(i),n=facing(i);let open=0
 for(const d of sky){ray.origin.set(p[0]+n[0]*.12,p[1]+n[1]*.12,p[2]+n[2]*.12);aim(d,...n);const h=tree.raycastFirst(ray,2);open+=h?Math.min(1,h.distance/45)**.8*d[2]:d[2]}
 light[i]=open/(sky.length/2)
}
for(let i=0;i<list.length;i++)for(const v of list[i])value.set([Math.min(1,light[i])*255,Math.exp(-far[i]/1.6)*255,Math.min(1,Math.max(0,.5+bend[i]*2.2))*255,255],v*4)
say('shading',(light.reduce((a,b)=>a+b)/light.length).toFixed(2))

// On a person the cloth sits just above the skin.
if(garment.lift)for(let v=0;v<vpiece.length;v++)if(!vin[v])for(let k=0;k<3;k++)vp[v*3+k]+=vn[v*3+k]*garment.lift

// 9. Write one mesh for each piece, packed small. Positions are in meters.
await MeshoptEncoder.ready
const json={asset:{version:'2.0',generator:'STAK garment tool'},extensionsUsed:['EXT_meshopt_compression','KHR_mesh_quantization'],extensionsRequired:['EXT_meshopt_compression','KHR_mesh_quantization'],scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],extras:{garment:name,panels:boxes}},chunks=[]
const add=(data,count,stride,mode,filter,accessor,target)=>{
 const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength),packed=MeshoptEncoder.encodeGltfBuffer(bytes,count,stride,mode)
 chunks.push({data:packed,extensions:{EXT_meshopt_compression:{buffer:0,byteLength:packed.byteLength,byteStride:stride,count,mode,...(filter&&{filter})}},...(target&&{target}),stride,raw:bytes.byteLength})
 json.accessors.push({bufferView:chunks.length-1,count,...accessor});return json.accessors.length-1
}

shell.forEach((tris,s)=>{
 if(!tris.length)return
 const order=[...new Set(tris)],to=new Map(order.map((v,i)=>[v,i])),idx=Uint32Array.from(tris,v=>to.get(v)),[remap,unique]=MeshoptEncoder.reorderMesh(idx,true,true)
 const verts=new Array(unique);order.forEach((v,i)=>{if(remap[i]<unique)verts[remap[i]]=v})
 const pos=new Int16Array(unique*4),nor=new Int8Array(unique*4),tex=new Uint16Array(unique*2),flat=new Float32Array(unique*2),col=new Uint8Array(unique*4)
 let max=[-1e9,-1e9,-1e9],min=[1e9,1e9,1e9]
 verts.forEach((v,i)=>{
  for(let c=0;c<3;c++){const q=Math.round(vp[v*3+c]/60*32767);pos[i*4+c]=q;max[c]=Math.max(max[c],q);min[c]=Math.min(min[c],q);nor[i*4+c]=Math.round(vn[v*3+c]*127)}
  tex[i*2]=Math.round((vu[v*2]-Math.floor(vu[v*2]))*65535);tex[i*2+1]=Math.round((vu[v*2+1]-Math.floor(vu[v*2+1]))*65535);flat[i*2]=uv1[v*2];flat[i*2+1]=uv1[v*2+1];col.set(value.subarray(v*4,v*4+4),i*4)
 })
 const attributes={
  POSITION:add(pos,unique,8,'ATTRIBUTES',null,{componentType:5122,normalized:true,type:'VEC3',min,max},34962),
  NORMAL:add(nor,unique,4,'ATTRIBUTES',null,{componentType:5120,normalized:true,type:'VEC3'},34962),
  ...(garment.normals&&{TEXCOORD_0:add(tex,unique,4,'ATTRIBUTES',null,{componentType:5123,normalized:true,type:'VEC2'},34962)}),
  TEXCOORD_1:add(MeshoptEncoder.encodeFilterExp(flat,unique,8,14),unique,8,'ATTRIBUTES','EXPONENTIAL',{componentType:5126,type:'VEC2'},34962),
  COLOR_0:add(col,unique,4,'ATTRIBUTES',null,{componentType:5121,normalized:true,type:'VEC4'},34962)
 }
 const short=unique<65536,ix=short?Uint16Array.from(idx):idx,indices=add(ix,ix.length,short?2:4,'TRIANGLES',null,{componentType:short?5123:5125,type:'SCALAR'},34963)
 json.meshes.push({primitives:[{attributes,indices}]});json.nodes.push({name:pieces[s%pieces.length]+(s>=pieces.length?'-in':''),mesh:json.meshes.length-1,scale:[.6,.6,.6]});json.scenes[0].nodes.push(json.nodes.length-1)
})
// Packed views name a second, empty buffer as the place they unpack to.
const views=chunks.map(({data,stride,raw:bytes,...rest})=>({data,...rest}))
let built=writeGLB(json,views)
{ // Move the real location into the extension, as the format asks.
 let place=0
 json.bufferViews.forEach((v,i)=>{v.extensions.EXT_meshopt_compression.byteOffset=v.byteOffset;v.buffer=1;v.byteOffset=place;v.byteLength=chunks[i].raw;if(chunks[i].target===34962)v.byteStride=chunks[i].stride;place+=Math.ceil(chunks[i].raw/4)*4})
 json.buffers.push({byteLength:place,extensions:{EXT_meshopt_compression:{fallback:true}}})
 const bin=built.subarray(built.length-json.buffers[0].byteLength);let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)])
 const head=Buffer.alloc(20);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+bin.length,8);head.writeUInt32LE(text.length,12);head.write('JSON',16)
 const middle=Buffer.alloc(8);middle.writeUInt32LE(bin.length,0);middle.write('BIN\0',4,'latin1');built=Buffer.concat([head,text,middle,bin])
}
writeFileSync(output,built)
if(garment.normals){const m=raw.json.textures[raw.json.materials[0].normalTexture.index],i=m.source??m.extensions.EXT_texture_webp.source;writeFileSync(output.replace(/\.glb$/,'-normal.webp'),await sharp(raw.view(raw.json.images[i].bufferView)).webp({quality:88}).toBuffer())}
say('wrote',output,Math.round(built.length/1024)+' KB')
