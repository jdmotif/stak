// Shared by the tools that build a product from its measurements (cap.mjs, tote.mjs). Everything is in centimeters, y up and the front to +z.
// A piece is {name, p, n, cm, i, seam}: points, directions, print coordinates, triangles and how far each point is from a seam.
import {writeFileSync} from 'node:fs'
import {BufferAttribute,BufferGeometry,Ray} from 'three'
import {MeshBVH} from 'three-mesh-bvh'
import {MeshoptEncoder} from 'meshoptimizer'
import {writeGLB} from './glb.mjs'
import {flatten} from './flatten.mjs'

export const {sin,cos,PI,hypot,min,max,abs,exp,floor,sqrt}=Math
export const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>min(b,max(a,v)),smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
export function random(seed){let s=seed;return ()=>(s=s*16807%2147483647)/2147483647}
// Soft, even noise between -1 and 1. Cloth is never perfectly smooth.
export function noise3(seed){
 const r=random(seed),t=Float32Array.from({length:4096},()=>r()*2-1),h=(x,y,z)=>t[((x*73856093)^(y*19349663)^(z*83492791))&4095]
 return (x,y,z)=>{const a=floor(x),b=floor(y),c=floor(z),f=v=>v*v*(3-2*v),u=f(x-a),v=f(y-b),w=f(z-c);let s=0;for(let i=0;i<8;i++){const p=i&1,q=i>>1&1,o=i>>2;s+=h(a+p,b+q,c+o)*(p?u:1-u)*(q?v:1-v)*(o?w:1-w)}return s}
}
// A sheet of cloth from a function: at(u,v) for columns and rows gives a point, and flat(u,v) its start on the print.
export function sheet(name,cols,rows,at,{flat=null,seam=null,back=false,keep=null}={}){
 const p=[],cm=[],s=[],i=[],W=cols.length
 for(const v of rows)for(const u of cols){p.push(...at(u,v));cm.push(...(flat?flat(u,v):[0,0]));s.push(seam?seam(u,v):99)}
 for(let r=0;r<rows.length-1;r++)for(let c=0;c<W-1;c++){const a=r*W+c,b=a+1,d=a+W,e=d+1;if(keep&&!keep((cols[c]+cols[c+1])/2,(rows[r]+rows[r+1])/2))continue;back?i.push(a,d,b,b,d,e):i.push(a,b,d,b,e,d)}
 return {name,p,cm,seam:s,i}
}
// Directions from the triangles. Points in the same place share one, except across pieces.
export function directions(piece){
 const {p,i}=piece,n=new Float64Array(p.length),same=new Map(),id=[];for(let v=0;v<p.length/3;v++){const k=[0,1,2].map(c=>Math.round(p[v*3+c]*2000)).join();if(!same.has(k))same.set(k,v);id.push(same.get(k))}
 for(let t=0;t<i.length;t+=3){const [a,b,c]=[0,1,2].map(e=>[p[i[t+e]*3],p[i[t+e]*3+1],p[i[t+e]*3+2]]),m=cross(sub(b,a),sub(c,a));for(let e=0;e<3;e++)for(let c=0;c<3;c++)n[id[i[t+e]]*3+c]+=m[c]}
 piece.n=[];for(let v=0;v<id.length;v++)piece.n.push(...unit([n[id[v]*3],n[id[v]*3+1],n[id[v]*3+2]]));return piece
}
// The other side of a sheet, a little deeper.
export function lining(piece,depth){
 const p=[],i=[];for(let v=0;v<piece.p.length;v++)p.push(piece.p[v]-piece.n[v]*depth);for(let t=0;t<piece.i.length;t+=3)i.push(piece.i[t],piece.i[t+2],piece.i[t+1])
 return {name:piece.name+'-in',p,n:piece.n.map(v=>-v),cm:piece.cm.slice(),seam:piece.seam.slice(),i}
}
// Lays a curved sheet flat, with `zero` telling which start place becomes the middle of the print.
export function layFlat(piece,zero){
 const same=new Map(),id=[],pts=[],start=[];for(let v=0;v<piece.p.length/3;v++){const q=piece.p.slice(v*3,v*3+3),k=q.map(c=>Math.round(c*2000)).join();if(!same.has(k)){same.set(k,pts.length/3);pts.push(...q);start.push(piece.cm[v*2],piece.cm[v*2+1])}id.push(same.get(k))}
 const tris=[];for(let t=0;t<piece.i.length;t+=3){const q=[0,1,2].map(e=>id[piece.i[t+e]]);if(q[0]!==q[1]&&q[1]!==q[2]&&q[0]!==q[2])tris.push(...q)}
 const r=flatten(pts,tris,start,50);let at=0,best=1e9;for(let v=0;v<pts.length/3;v++){const d=hypot(start[v*2]-zero[0],start[v*2+1]-zero[1]);if(d<best){best=d;at=v}}
 piece.cm=[];for(const o of id)piece.cm.push(r.uv[o*2]-r.uv[at*2],r.uv[o*2+1]-r.uv[at*2+1])
 const xs=piece.cm.filter((_,k)=>k%2===0),ys=piece.cm.filter((_,k)=>k%2),lim=(a,f)=>+a.reduce((x,y)=>f(x,y)).toFixed(1);console.log(piece.name,'x',lim(xs,min),lim(xs,max),'y',lim(ys,min),lim(ys,max),'stretch',(r.stretch*100).toFixed(1)+'%','flipped',r.flipped)
 return piece
}
export const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
// A round edge along a line of {p,n}, flattened by flatK.
export const tube=(name,line,rad,flatK=1,closed=false)=>{const o={name,p:[],cm:[],seam:[],i:[]},R=10;line.forEach((c,k)=>{const a=line[closed?(k+line.length-1)%line.length:max(0,k-1)].p,b=line[closed?(k+1)%line.length:min(line.length-1,k+1)].p,t=unit(sub(b,a)),s=unit(cross(t,c.n));for(let j=0;j<=R;j++){const g=j/R*PI*2;o.p.push(...add(add(c.p,c.n,cos(g)*rad*flatK),s,sin(g)*rad));o.cm.push(k*.2,j*.1);o.seam.push(.2)}});const n=line.length;for(let k=0;k<(closed?n:n-1);k++)for(let j=0;j<R;j++){const a=k*(R+1)+j,b=((k+1)%n)*(R+1)+j;o.i.push(a,a+1,b,a+1,b+1,b)}
 directions(o);let d=0;for(let v=0;v<o.p.length/3;v++){const c=line[floor(v/(R+1))].p;d+=(o.p[v*3]-c[0])*o.n[v*3]+(o.p[v*3+1]-c[1])*o.n[v*3+1]+(o.p[v*3+2]-c[2])*o.n[v*3+2]}if(d<0){for(let t=0;t<o.i.length;t+=3)[o.i[t+1],o.i[t+2]]=[o.i[t+2],o.i[t+1]];o.n=o.n.map(v=>-v)}return o}
// Real thread: a row of small stitches along a line of {p,n}, each half sunk into the cloth.
export function stitches(lines,{long=.3,gap=.13,wide=.034,name='stitch',lift=.35,seed=5}={}){
 const o={name,p:[],n:[],cm:[],seam:[],i:[]},r=random(seed),ring=6
 for(const line of lines){
  const at=[0];for(let k=1;k<line.length;k++)at.push(at[k-1]+hypot(...sub(line[k].p,line[k-1].p)));const total=at.at(-1),count=max(1,floor((total+gap)/(long+gap))),step=total/count;let k=1
  const spot=d=>{d=clamp(d,0,total);while(k>1&&at[k-1]>d)k--;while(k<line.length-1&&at[k]<d)k++;const t=(d-at[k-1])/(at[k]-at[k-1]||1),a=line[k-1],b=line[k];return {p:a.p.map((v,c)=>mix(v,b.p[c],t)),n:unit(a.n.map((v,c)=>mix(v,b.n[c],t)))}}
  for(let s=0;s<count;s++){
   const len=step-gap,mid=(s+.5)*step+(r()-.5)*.02,off=(r()-.5)*.02,first=o.p.length/3,rows=[[-.5,.25],[-.36,.8],[0,1],[.36,.8],[.5,.25]]
   for(const [q,w] of rows){const {p,n}=spot(mid+q*len),e=spot(mid+q*len+.03),b=spot(mid+q*len-.03),t=unit(sub(e.p,b.p)),side=unit(cross(n,t));for(let a=0;a<ring;a++){const g=a/ring*PI*2,d=add(side.map(v=>v*cos(g)),n,sin(g));o.p.push(...add(add(add(p,side,off),n,wide*lift*w),d,wide*w));o.n.push(...d);o.cm.push(0,0);o.seam.push(99)}}
   for(let q=0;q<4;q++)for(let a=0;a<ring;a++){const x=first+q*ring+a,y=first+q*ring+(a+1)%ring;o.i.push(x,x+ring,y,y,x+ring,y+ring)}
  }
 }
 // The turn of the triangles is checked once.
 const [a,b,c]=[0,1,2].map(e=>o.p.slice(o.i[e]*3,o.i[e]*3+3));if(dot(cross(sub(b,a),sub(c,a)),o.n.slice(o.i[0]*3,o.i[0]*3+3))<0)for(let t=0;t<o.i.length;t+=3)[o.i[t+1],o.i[t+2]]=[o.i[t+2],o.i[t+1]]
 return o
}
// A strip of cloth with rounded edges and closed ends. at(u) gives {p,w,m}: middle, half width and half thickness as arrows.
const RING=[[-1,-.5],[-1,.5],[-.95,1],[-.5,1],[0,1],[.5,1],[.95,1],[1,.5],[1,-.5],[.95,-1],[.5,-1],[0,-1],[-.5,-1],[-.95,-1],[-1,-.5]]
export function strip(name,us,at,flat=null){
 const frames=us.map(at),s=directions(sheet(name,range(0,14,14),range(0,us.length-1,us.length-1),(j,k)=>add(add(frames[k].p,frames[k].w,RING[j][0]),frames[k].m,RING[j][1]),{flat:flat||((j,k)=>[k*.4,(j<8?j:14-j)*.5]),seam:j=>.35+(1-abs(RING[j][0]))*3.2}))
 let o=0;for(let v=0;v<s.p.length/3;v++){const c=frames[Math.floor(v/15)].p;for(let q=0;q<3;q++)o+=(s.p[v*3+q]-c[q])*s.n[v*3+q]}
 if(o<0){for(let t=0;t<s.i.length;t+=3)[s.i[t+1],s.i[t+2]]=[s.i[t+2],s.i[t+1]];s.n=s.n.map(v=>-v)}
 for(const [k,to] of [[0,1],[us.length-1,us.length-2]]){const dir=unit(sub(frames[k].p,frames[to].p)),first=s.p.length/3;s.p.push(...frames[k].p);s.n.push(...dir);s.cm.push(0,0);s.seam.push(.3);for(let j=0;j<15;j++){s.p.push(...s.p.slice((k*15+j)*3,(k*15+j)*3+3));s.n.push(...dir);s.cm.push(...s.cm.slice((k*15+j)*2,(k*15+j)*2+2));s.seam.push(.3)}
  for(let j=0;j<14;j++){const a=first,b=first+1+j,c=b+1,P=v=>s.p.slice(v*3,v*3+3),q=cross(sub(P(b),P(a)),sub(P(c),P(a)));(q[0]*dir[0]+q[1]*dir[1]+q[2]*dir[2])>0?s.i.push(a,b,c):s.i.push(a,c,b)}}
 return s
}
// Light woven nylon is full of small sharp creases, more of them where it is gathered.
export const crinkle=(noise,[x,y,z])=>{const ridge=(k,q)=>max(0,1-abs(noise(x*k+q,y*k*.8+q*3,z*k-q))*2.4)**2;return .17*ridge(.13,3)+.13*ridge(.27,11)+.05*ridge(.6,23)-.09+.018*noise(x*1.1,y*1.1,z*1.1)}
// Cloth pulled together by elastic: sharp folds of uneven width and height. g is the angle around the opening, count how many folds go around.
export const gather=(noise,g,count,seed)=>{const x=cos(g),y=sin(g);return (abs(sin(g*count/2+1.5*noise(x*3,y*3,seed)+.8*noise(x*9,y*9,seed)))**.7-.6)*(.75+.9*noise(x*6,y*6,seed+5))}
// A round button or rivet at {p,n}.
export const dome=(name,{p,n},r,h,rim=0)=>{const s=unit(cross(n,abs(n[1])>.9?[0,0,1]:[0,1,0])),t=cross(n,s),o=directions(sheet(name,range(0,PI*2,26),range(0,1,12),(a,v)=>{const q=v*PI/2,R=r*max(.0005,sin(q));return add(add(add(p,s,cos(a)*R),t,sin(a)*R),n,h*cos(q)**.5+rim*exp(-(((R/r-.78)/.12)**2))-(rim?h*.45*(R<r*.62?1:0):0))},{seam:()=>.8}));let k=0;for(let v=0;v<o.n.length;v+=3)k+=o.n[v]*n[0]+o.n[v+1]*n[1]+o.n[v+2]*n[2];if(k<0){for(let i=0;i<o.i.length;i+=3)[o.i[i+1],o.i[i+2]]=[o.i[i+2],o.i[i+1]];o.n=o.n.map(v=>-v)}return o}
// Shading for folds, then one small file with one mesh for each piece. `middle` moves the product to the point it turns around.
export async function write(file,product,list,middle=[0,0,0]){
 if(file.endsWith('.json')){for(const q of list)if(!q.n)directions(q);return writeFileSync(file,JSON.stringify(list))}
 for(const q of list)if(!q.n)directions(q)
 // Parts with one name become one mesh.
 const pieces=[];for(const q of list){const o=pieces.find(p=>p.name===q.name&&p.dim===q.dim);if(!o){pieces.push({...q,p:[...q.p],n:[...q.n],cm:[...q.cm],seam:[...q.seam],i:[...q.i]});continue}const at=o.p.length/3;for(const k of ['p','n','cm','seam'])for(const v of q[k])o[k].push(v);for(const v of q.i)o.i.push(v+at)}
 const all=[],tri=[];for(const q of pieces){const o=all.length/3;for(const v of q.p)all.push(v);for(const v of q.i)tri.push(v+o)}
 const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(Float32Array.from(all),3));g.setIndex(new BufferAttribute(Uint32Array.from(tri),1));const tree=new MeshBVH(g,{indirect:true}),ray=new Ray(),R=64
 const sky=Array.from({length:R},(_,k)=>{const z=1-(k+.5)/R,r=sqrt(1-z*z),a=k*2.399963;return [cos(a)*r,sin(a)*r,z]})
 await MeshoptEncoder.ready
 const used=['EXT_meshopt_compression','KHR_mesh_quantization'],json={asset:{version:'2.0',generator:'STAK product tool'},extensionsUsed:used,extensionsRequired:used,scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],extras:{garment:product}},chunks=[]
 const put=(data,count,stride,mode,filter,accessor,target)=>{const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength),packed=MeshoptEncoder.encodeGltfBuffer(bytes,count,stride,mode);chunks.push({data:packed,extensions:{EXT_meshopt_compression:{buffer:0,byteLength:packed.byteLength,byteStride:stride,count,mode,...(filter&&{filter})}},target,stride,raw:bytes.byteLength});json.accessors.push({bufferView:chunks.length-1,count,...accessor});return json.accessors.length-1}
 let total=0
 for(const q of pieces){
  const N=q.p.length/3,near=Array.from({length:N},()=>[]);for(let t=0;t<q.i.length;t+=3)for(let e=0;e<3;e++){near[q.i[t+e]].push(q.i[t+(e+1)%3]);near[q.i[t+(e+1)%3]].push(q.i[t+e])}
  let bend=new Float32Array(N);for(let v=0;v<N;v++){let s=0;for(const w of near[v]){const d=[0,1,2].map(c=>q.p[w*3+c]-q.p[v*3+c]),l=hypot(...d)||1;s-=dot(d,q.n.slice(v*3,v*3+3))/l}bend[v]=s/(near[v].length||1)}
  if(!q.name.toLowerCase().endsWith('stitch'))for(let r=0;r<3;r++)bend=bend.map((b,v)=>{let s=b;for(const w of near[v])s+=bend[w];return s/(near[v].length+1)})
  const [remap,unique]=MeshoptEncoder.reorderMesh(Uint32Array.from(q.i),true,true),idx=Uint32Array.from(q.i);{const [r2]=MeshoptEncoder.reorderMesh(idx,true,true);remap.set(r2)}
  const pos=new Int16Array(unique*4),nor=new Int8Array(unique*4),flat=new Float32Array(unique*2),col=new Uint8Array(unique*4),hi=[-1e9,-1e9,-1e9],lo=[1e9,1e9,1e9]
  for(let v=0;v<N;v++){const i=remap[v];if(i>=unique)continue
   const p=q.p.slice(v*3,v*3+3),n=q.n.slice(v*3,v*3+3);let open=0
   const s=n[2]<0?-1:1,a=-1/(s+n[2]),b=n[0]*n[1]*a;ray.origin.set(...add(p,n,.1))
   for(const d of sky){ray.direction.set(d[0]*(1+s*n[0]*n[0]*a)+d[1]*b+d[2]*n[0],d[0]*s*b+d[1]*(s+n[1]*n[1]*a)+d[2]*n[1],-d[0]*s*n[0]-d[1]*n[1]+d[2]*n[2]);const h=tree.raycastFirst(ray,2);open+=h?min(1,h.distance/(product.reach||45))**.8*d[2]:d[2]}
   for(let c=0;c<3;c++){const k=Math.round((p[c]-middle[c])/(product.size||60)*32767);if(abs(k)>32767)throw Error('Too large');pos[i*4+c]=k;hi[c]=max(hi[c],k);lo[c]=min(lo[c],k);nor[i*4+c]=Math.round(n[c]*127)}
   flat[i*2]=q.cm[v*2];flat[i*2+1]=q.cm[v*2+1];col.set([(/stitch$|^fray$/i.test(q.name)?max(.8,min(1,open/(R/2))):min(1,open/(R/2)))*(q.dim??1)*255,max(exp(-q.seam[v]/1.6),q.fade?.[v]||0)*255,clamp(.5+bend[v]*2.2,0,1)*255,255],i*4)
  }
  const short=unique<65536,ix=short?Uint16Array.from(idx):idx
  json.meshes.push({primitives:[{attributes:{POSITION:put(pos,unique,8,'ATTRIBUTES',null,{componentType:5122,normalized:true,type:'VEC3',min:lo,max:hi},34962),NORMAL:put(nor,unique,4,'ATTRIBUTES',null,{componentType:5120,normalized:true,type:'VEC3'},34962),TEXCOORD_1:put(MeshoptEncoder.encodeFilterExp(flat,unique,8,14),unique,8,'ATTRIBUTES','EXPONENTIAL',{componentType:5126,type:'VEC2'},34962),COLOR_0:put(col,unique,4,'ATTRIBUTES',null,{componentType:5121,normalized:true,type:'VEC4'},34962)},indices:put(ix,ix.length,short?2:4,'TRIANGLES',null,{componentType:short?5123:5125,type:'SCALAR'},34963)}]})
  json.nodes.push({name:q.name,mesh:json.meshes.length-1,scale:Array(3).fill((product.size||60)/100)});json.scenes[0].nodes.push(json.nodes.length-1);total+=idx.length/3
 }
 let built=writeGLB(json,chunks.map(({stride,raw,...rest})=>rest)),place=0
 json.bufferViews.forEach((v,i)=>{v.extensions.EXT_meshopt_compression.byteOffset=v.byteOffset;v.buffer=1;v.byteOffset=place;v.byteLength=chunks[i].raw;if(chunks[i].target===34962)v.byteStride=chunks[i].stride;place+=Math.ceil(chunks[i].raw/4)*4})
 json.buffers.push({byteLength:place,extensions:{EXT_meshopt_compression:{fallback:true}}})
 const bin=built.subarray(built.length-json.buffers[0].byteLength);let text=Buffer.from(JSON.stringify(json));text=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)])
 const head=Buffer.alloc(20),mid=Buffer.alloc(8);head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+text.length+bin.length,8);head.writeUInt32LE(text.length,12);head.write('JSON',16);mid.writeUInt32LE(bin.length,0);mid.write('BIN\0',4,'latin1');built=Buffer.concat([head,text,mid,bin])
 writeFileSync(file,built);const box=[0,1,2].map(c=>{let a=1e9,b=-1e9;for(let v=c;v<all.length;v+=3){a=min(a,all[v]);b=max(b,all[v])}return [+a.toFixed(1),+b.toFixed(1)]})
 console.log('wrote',file,Math.round(built.length/1024)+' KB,',total,'triangles, size',JSON.stringify(box))
}
