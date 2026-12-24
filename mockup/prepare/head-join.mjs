// Puts the detailed head on the body and packs both with their pictures.
//   node mockup/prepare/head-join.mjs <folder> <dist/mockup-person-name> [person] [pose]
// The folder holds raw/head.glb and raw/body.glb, the photos in/head-front.png, -left, -back and -right, and what person.mjs wrote to work/.
import {readGLB} from './glb.mjs';import {packMeshes} from './pack.mjs';import {bonesOf,carry,isArm,joints,poses,spin,swing,weightsOf} from './poses.mjs'
import sharp from 'sharp';import {readFileSync} from 'node:fs';import {resolve} from 'node:path'
const out=resolve(process.argv[3]);process.chdir(process.argv[2]);const [,,,,who,poseName]=process.argv

const S=4096
const load=f=>{const g=readGLB(f),p=g.json.meshes[0].primitives[0];return {g,P:g.read(p.attributes.POSITION),N:g.read(p.attributes.NORMAL),UV:g.read(p.attributes.TEXCOORD_0),I:Uint32Array.from(g.read(p.indices))}}
const H=load('raw/head.glb'),B=load('work/body.glb'),raw=readGLB('raw/body.glb'),mat=raw.json.materials[0],img=t=>raw.view(raw.json.images[raw.json.textures[t.index].source].bufferView)
const place=JSON.parse(readFileSync('work/head-place.json')),{s,R,t}=place,rgb=async b=>sharp(b).removeAlpha().raw().toBuffer()
const [own,skin,bt]=await Promise.all([rgb(H.g.view(H.g.json.images[0].bufferView)),rgb(readFileSync('head-tex.png')),rgb(img(mat.pbrMetallicRoughness.baseColorTexture))])
const at=(T,U,i)=>{const x=Math.min(S-1,Math.max(0,Math.round(U[i*2]*S-.5))),y=Math.min(S-1,Math.max(0,Math.round(U[i*2+1]*S-.5))),o=(y*S+x)*3;return [T[o],T[o+1],T[o+2]]},white=c=>Math.min(...c)>135&&Math.max(...c)-Math.min(...c)<26
const join=(a,b)=>{const o=new Float32Array(a.length+b.length);o.set(a);o.set(b,a.length);return o}
// 1. The head without its shirt: the largest piece that is not white, and the earrings.
const hn=H.P.length/3,wh=new Uint8Array(hn);for(let i=0;i<hn;i++)wh[i]=H.P[i*3+1]<-.12&&white(at(own,H.UV,i))?1:0
// same places share a number, so pieces of the picture stay joined
const ids=(P)=>{const m=new Map(),o=new Uint32Array(P.length/3);for(let i=0;i<o.length;i++){const k=P[i*3]+','+P[i*3+1]+','+P[i*3+2];let q=m.get(k);if(q===undefined)m.set(k,q=i);o[i]=q}return o}
const id=ids(H.P),up=Uint32Array.from({length:hn},(_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},hf=[]
for(let f=0;f<H.I.length;f+=3){const v=[H.I[f],H.I[f+1],H.I[f+2]];if(v.some(i=>wh[i]))continue;hf.push(...v);const a=find(id[v[0]]);up[find(id[v[1]])]=a;up[find(id[v[2]])]=find(a)}
const size=new Map();for(let i=0;i<hf.length;i+=3){const k=find(id[hf[i]]);size.set(k,(size.get(k)||0)+1)}console.log('pieces',[...size.values()].sort((a,b)=>b-a).slice(0,8).join())
const main=[...size].sort((a,b)=>b[1]-a[1])[0][0],keep=[];for(let i=0;i<hf.length;i+=3){const k=find(id[hf[i]]);if(k===main||H.P[hf[i]*3+1]>-.12&&size.get(k)>40)keep.push(hf[i],hf[i+1],hf[i+2])}
const hp=new Float32Array(hn*3),hN=new Float32Array(hn*3);for(let i=0;i<hn;i++)for(let r=0;r<3;r++){hp[i*3+r]=s*(R[r*3]*H.P[i*3]+R[r*3+1]*H.P[i*3+1]+R[r*3+2]*H.P[i*3+2])+t[r];hN[i*3+r]=R[r*3]*H.N[i*3]+R[r*3+1]*H.N[i*3+1]+R[r*3+2]*H.N[i*3+2]}
// Close to the collar the neck is a little slimmer, so the cloth never cuts into it. The collar sits lower in front than behind.
for(let i=0;i<hn;i++){const y=hp[i*3+1],z=hp[i*3+2],line=31.5-Math.max(-6,Math.min(8,z))*.55,k=Math.min(1,Math.max(0,(line+5-y)/5));if(y<45&&k){const l=Math.hypot(hp[i*3],z+1)||1;hp[i*3]-=hp[i*3]/l*.4*k;hp[i*3+2]-=(z+1)/l*.4*k}}
// Under the collar a smooth ring takes over from the uneven edge of the head, painted in the color of the neck above it.
const Q=144,V=8,edge=new Float32Array(Q).fill(1e9),rad=new Float32Array(Q),ang=(x,z)=>((Math.atan2(x,z+1)/Math.PI/2+1)%1)*Q
for(const i of keep){const y=hp[i*3+1];if(y<45){const q=ang(hp[i*3],hp[i*3+2])|0;edge[q]=Math.min(edge[q],y)}}
const around=(f,n)=>{for(let k=0;k<n;k++)f.set(f.map((v,i)=>(f[(i+Q-1)%Q]+v*2+f[(i+1)%Q])/4))}
const raw0=edge.slice();for(let q=0;q<Q;q++){let m=-1e9;for(let d=-2;d<=2;d++)m=Math.max(m,raw0[(q+d+Q)%Q]);edge[q]=m}around(edge,6)
const tint=Array.from({length:Q},()=>[0,0,0,0]),rn=new Float32Array(Q);for(const i of keep){const x=hp[i*3],y=hp[i*3+1],z=hp[i*3+2],q=ang(x,z)|0;if(y>edge[q]+.3&&y<edge[q]+1.6){const c=at(skin,H.UV,i);for(let k=0;k<3;k++)tint[q][k]+=c[k];tint[q][3]++;rad[q]+=Math.hypot(x,z+1);rn[q]++}}
for(let q=0;q<Q;q++)rad[q]=rn[q]?rad[q]/rn[q]:rad[(q+Q-1)%Q];around(rad,4)
const tone=[0,1,2].map(c=>{const f=Float32Array.from(tint,t=>t[3]?t[c]/t[3]:0);for(let q=0;q<Q;q++)if(!f[q])f[q]=f[(q+Q-1)%Q];around(f,3);return f})
const steps=[[-.12,1.1],[-.02,.2],[.1,-.8],[.6,-1.9],[1.8,-3],[3.6,-4.2],[5.6,-5.6],[7.5,-7.4]],more={p:[],n:[],u:[]},BX=96,BY=96,BW=640,BH=160
for(let v=0;v<V;v++)for(let q=0;q<=Q;q++){const k=q%Q,t=k/Q*Math.PI*2,r=rad[k]+steps[v][0],l=[Math.sin(t),v<3?0:v<5?.6:1.4,Math.cos(t)],m=Math.hypot(...l);{const c=Math.cos(t),out=v<3?steps[v][0]:steps[v][0]*(c<0?1-.72*c*c:1-.35*c*c)*(v<5?1:1-.55*Math.sin(t)**2),drop=v<2?steps[v][1]:steps[v][1]*(1-.5*Math.sin(t)**2);more.p.push(Math.sin(t)*(rad[k]+out),edge[k]+drop,c*(rad[k]+out)-1)};more.n.push(...l.map(x=>x/m));more.u.push((BX+8+q/Q*(BW-16))/S,(BY+8+v/(V-1)*(BH-16))/S)}
const ringIdx=[];for(let v=0;v<V-1;v++)for(let q=0;q<Q;q++){const a=hn+v*(Q+1)+q,b=a+1,c=a+Q+1,d=c+1;ringIdx.push(a,c,b,b,c,d)}
for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const f=Math.min(1,Math.max(0,(x-8)/(BW-16)))*Q,q=f|0,u=f-q,d=1-.45*Math.min(1,Math.max(0,(y-40)/60));for(let c=0;c<3;c++)skin[((BY+y)*S+BX+x)*3+c]=(tone[c][q%Q]*(1-u)+tone[c][(q+1)%Q]*u)*d}
console.log('neck edge',Math.min(...edge).toFixed(1),Math.max(...edge).toFixed(1),'radius',Math.min(...rad).toFixed(1),Math.max(...rad).toFixed(1))
// 2. The body without the head it came with.
const C=1.7,grid=new Map(),key=(x,y,z)=>x*1e6+y*1e3+z,cell=v=>Math.floor(v/C)+500,used=new Uint8Array(hn);for(const i of keep)if(i<hn)used[i]=1
let low=1e9;for(let i=0;i<hn;i++)if(used[i]){low=Math.min(low,hp[i*3+1]);const k=key(cell(hp[i*3]),cell(hp[i*3+1]),cell(hp[i*3+2]));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i)}
const bn=B.P.length/3,close=new Uint8Array(bn);for(let i=0;i<bn;i++){const x=B.P[i*3],y=B.P[i*3+1],z=B.P[i*3+2];if(y<low-1||Math.abs(x)>16)continue;if(y>45){close[i]=1;continue}{const q=ang(x,z)|0,d=Math.hypot(x,z+1);if(y>edge[q]-7.5&&d<rad[q]+5){close[i]=1;continue}}let b=9;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(let d=-1;d<=1;d++)for(const j of grid.get(key(cell(x)+a,cell(y)+c,cell(z)+d))||[])b=Math.min(b,(hp[j*3]-x)**2+(hp[j*3+1]-y)**2+(hp[j*3+2]-z)**2);if(b<2.6)close[i]=1;else if(b<9&&y>low){for(let c=0;c<3;c++)B.P[i*3+c]-=B.N[i*3+c]*.5}}
const bi=[];for(let f=0;f<B.I.length;f+=3)if(!(close[B.I[f]]&&close[B.I[f+1]]&&close[B.I[f+2]]))bi.push(B.I[f],B.I[f+1],B.I[f+2]);console.log('head from',low.toFixed(1),'cm; body faces dropped',(B.I.length-bi.length)/3)
// 3. What is left of the white shirt on the body takes the color of the skin or trousers next to it.
const bw=new Uint8Array(bn),bc=new Uint8Array(bn*3),g2=new Map(),D=1.5,c2=v=>Math.floor(v/D)+300;for(let i=0;i<bn;i++){const c=at(bt,B.UV,i);bc.set(c,i*3);bw[i]=B.P[i*3+1]>-37.5&&Math.min(...c)>120&&Math.max(...c)-Math.min(...c)<48?1:0;if(!bw[i]&&i%5===0){const k=key(c2(B.P[i*3]),c2(B.P[i*3+1]),c2(B.P[i*3+2]));let a=g2.get(k);if(!a)g2.set(k,a=[]);a.push(i)}}
let painted=0;const nearest=i=>{const n=[0,0,0];let w=0;for(let r=1;r<=2&&!w;r++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)for(let d=-r;d<=r;d++)for(const j of g2.get(key(c2(B.P[i*3])+a,c2(B.P[i*3+1])+c,c2(B.P[i*3+2])+d))||[]){const q=1/(.05+(B.P[j*3]-B.P[i*3])**2+(B.P[j*3+1]-B.P[i*3+1])**2+(B.P[j*3+2]-B.P[i*3+2])**2)**2;w+=q;for(let e=0;e<3;e++)n[e]+=bc[j*3+e]*q}return w?n.map(x=>x/w):null},memo=new Map(),col=i=>{let c=memo.get(i);if(c===undefined)memo.set(i,c=nearest(i));return c}
for(let f=0;f<bi.length;f+=3){const v=[bi[f],bi[f+1],bi[f+2]];if(!v.some(i=>bw[i]))continue;const c=v.map(i=>bw[i]?col(i)||[150,110,85]:[bc[i*3],bc[i*3+1],bc[i*3+2]]),p=v.map(i=>[B.UV[i*2]*S-.5,B.UV[i*2+1]*S-.5]),d=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[2][0]-p[0][0])*(p[1][1]-p[0][1]);if(!d)continue;painted++
 const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);if(Math.max(...xs)-Math.min(...xs)>200)continue;for(let y=Math.max(0,Math.floor(Math.min(...ys)-1));y<=Math.min(S-1,Math.max(...ys)+1);y++)for(let x=Math.max(0,Math.floor(Math.min(...xs)-1));x<=Math.min(S-1,Math.max(...xs)+1);x++){let a=((x-p[0][0])*(p[2][1]-p[0][1])-(p[2][0]-p[0][0])*(y-p[0][1]))/d,b=((p[1][0]-p[0][0])*(y-p[0][1])-(x-p[0][0])*(p[1][1]-p[0][1]))/d;if(a<-.6||b<-.6||a+b>1.6)continue;a=Math.min(1,Math.max(0,a));b=Math.min(1-a,Math.max(0,b));for(let e=0;e<3;e++)bt[(y*S+x)*3+e]=c[0][e]*(1-a-b)+c[1][e]*a+c[2][e]*b}}
console.log('faces painted',painted)
// With a pose, the body bends at its joints. What the moving shirt could uncover is filled in: the arm up to the shoulder and the trousers up to the waist.
const J=joints[who],bones=poseName&&bonesOf(J,poses[who][poseName]),headTurn=bones&&bones.head.q,back=p=>spin([-headTurn[0],-headTurn[1],-headTurn[2],headTurn[3]],p)
if(poseName){
 const cloth=new Set(),raw=load('work/shirt.glb').P;for(let i=0;i<raw.length;i+=3)cloth.add(raw[i]+','+raw[i+1]+','+raw[i+2])
 const strip=readGLB('work/body.glb'),first=strip.read(strip.json.meshes[0].primitives[0].attributes.POSITION),was=i=>cloth.has(first[i*3]+','+first[i*3+1]+','+first[i*3+2]),left=[];for(let f=0;f<bi.length;f+=3)if(!(was(bi[f])&&was(bi[f+1])&&was(bi[f+2])))left.push(bi[f],bi[f+1],bi[f+2])
 bi.length=0;for(const i of left)bi.push(i)
 const waist=y=>{const t=Math.min(1,Math.max(0,(-20-y)/18));return [15.6+3.6*t,10.1+1.4*t]}
 // Where skin and trousers met the scanned shirt they flare out to it. Now that the shirt moves, they go straight on under it.
 for(let i=0;i<bn;i++){const p=[B.P[i*3],B.P[i*3+1],B.P[i*3+2]];if(isArm(p)){const s=p[0]>0?1:-1,a=[J.shoulder[0]*s,J.shoulder[1],J.shoulder[2]],d=[J.elbow[0]*s-a[0],J.elbow[1]-a[1],J.elbow[2]-a[2]],l=Math.hypot(...d),u=d.map(v=>v/l),t=(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1]+(p[2]-a[2])*u[2],r=p.map((v,k)=>v-a[k]-u[k]*t),m=Math.hypot(...r),most=4.9+Math.max(0,t-l+2.5)*.5;if(t<l+3&&m>most)for(let k=0;k<3;k++)B.P[i*3+k]=a[k]+u[k]*t+r[k]*most/m}
  else if(p[1]>-50&&p[1]<0){const [a,b]=waist(p[1]),z=p[2]+1.2,m=Math.hypot(p[0]/a,z/b),most=1.03+Math.max(0,-39-p[1])*.03;if(m>most){B.P[i*3]=p[0]*most/m;B.P[i*3+2]=z*most/m-1.2}}}
 const pos=[...B.P],nor=[...B.N],tex=[...B.UV],spot=(own,dark=.6)=>{const l=[];for(let i=0;i<bn;i+=3)if(!bw[i]&&own(first[i*3],first[i*3+1],first[i*3+2])){const c=at(bt,B.UV,i);l.push([c[0]+c[1]+c[2],i])}l.sort((a,b)=>a[0]-b[0]);const i=l[l.length*dark|0][1];return [B.UV[i*2],B.UV[i*2+1]]}
 const tube=(rows,uv)=>{const n=pos.length/3,W=48;for(const [c,x,y,a,b] of rows)for(let i=0;i<=W;i++){const t=i/W*Math.PI*2,d=[0,1,2].map(k=>x[k]*Math.sin(t)*a+y[k]*Math.cos(t)*b),l=Math.hypot(...d);for(let k=0;k<3;k++){pos.push(c[k]+d[k]);nor.push(d[k]/l)}tex.push(...uv)}for(let r=0;r<rows.length-1;r++)for(let i=0;i<W;i++){const a=n+r*(W+1)+i,b=a+W+1;bi.push(a,a+1,b,a+1,b+1,b)}}
 for(const s of [1,-1]){const a=J.shoulder,b=J.elbow,d=a.map((v,k)=>b[k]-v),l=Math.hypot(...d),u=[-d[1]/l*s,d[0]/l,0].map((v,k)=>k<2?v:0),rows=[];for(let t=.2;t<.79;t+=.08)rows.push([[(a[0]+d[0]*t)*s,a[1]+d[1]*t,a[2]+d[2]*t],s>0?u:[-u[0],-u[1],0],[0,0,1],4.2,4.2]);tube(rows,spot((x,y)=>x*s>24&&y>-12&&y<-4))}
 const sleeves=pos.length/3
 {const rows=[];for(let y=-20;y>-41;y-=2)rows.push([[0,y,-1.2],[1,0,0],[0,0,1],...waist(y)]);tube(rows,spot((x,y)=>Math.abs(x)<18&&y<-40&&y>-55,.12))}
 const count=pos.length/3,skinned=Float32Array.from(pos),turned=Float32Array.from(nor);for(let i=0;i<count;i++){const p=[pos[i*3],pos[i*3+1],pos[i*3+2]],arm=i<bn?isArm(p):i<sleeves,w=weightsOf(J,p,arm);if(i>=bn&&!arm)w.splice(0,9,['pelvis',1]);skinned.set(carry(bones,w,p),i*3);turned.set(swing(bones,w,[nor[i*3],nor[i*3+1],nor[i*3+2]]),i*3)}
 B.P=skinned;B.N=turned;B.UV=Float32Array.from(tex)
}
// 4. The fine shape of the head as a picture of directions.
const M=2048,nm=Buffer.alloc(M*M*3,128),done=new Uint8Array(M*M);for(let f=0;f<keep.length;f+=3){const [a,b,c]=[keep[f],keep[f+1],keep[f+2]];if(c>=hn)continue;const ax=H.UV[a*2]*M-.5,ay=H.UV[a*2+1]*M-.5,bx=H.UV[b*2]*M-.5,by=H.UV[b*2+1]*M-.5,cx=H.UV[c*2]*M-.5,cy=H.UV[c*2+1]*M-.5,d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(!d)continue
 for(let y=Math.max(0,Math.ceil(Math.min(ay,by,cy)-2));y<=Math.min(M-1,Math.max(ay,by,cy)+2);y++)for(let x=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-2));x<=Math.min(M-1,Math.max(ax,bx,cx)+2);x++){let v=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d,w=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d;const inside=v>=0&&w>=0&&v+w<=1,k=y*M+x;if(done[k]===2||done[k]&&!inside)continue;done[k]=inside?2:1;v=Math.min(1,Math.max(0,v));w=Math.min(1-v,Math.max(0,w));const n=[0,1,2].map(i=>hN[a*3+i]*(1-v-w)+hN[b*3+i]*v+hN[c*3+i]*w),l=Math.hypot(...n)||1;for(let i=0;i<3;i++)nm[k*3+i]=Math.round((n[i]/l*.5+.5)*255)}}
for(let y=0;y<BH/2;y++)for(let x=0;x<BW/2;x++){const t=(x-4)/(BW/2-8)*Math.PI*2,v=(y-4)/(BH/2-8)*(V-1),up=v<2.5?0:v<4.5?.6:1.4,m=Math.hypot(1,up),o=((BY/2+y)*M+BX/2+x)*3;nm[o]=(Math.sin(t)/m*.5+.5)*255;nm[o+1]=(up/m*.5+.5)*255;nm[o+2]=(Math.cos(t)/m*.5+.5)*255}
// Short hair stands off the head as real strands, so its outline is never a hard shell. Each strand takes its color from hair close by.
const hair={p:[],n:[],u:[],i:[]};{
 let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,top=keep.reduce((m,i)=>Math.max(m,hp[i*3+1]),-1e9),isHair=new Uint8Array(hn),cells=new Map(),C4=1.6,c4=v=>Math.floor(v/C4)+500
 for(const i of keep){if(isHair[i])continue;const [r,g,b]=at(skin,H.UV,i),y=hp[i*3+1];if(y>top-17&&r>85&&r-g<r*.2&&b<g*.86){isHair[i]=1;const k=key(c4(hp[i*3]),c4(y),c4(hp[i*3+2]));let a=cells.get(k);if(!a)cells.set(k,a=[]);a.push(i)}}
 const faces=[],sums=[];let sum=0;for(let f=0;f<keep.length;f+=3){const v=[keep[f],keep[f+1],keep[f+2]];if(!v.every(i=>i<hn&&isHair[i]))continue;const [a,b,c]=v.map(i=>[hp[i*3],hp[i*3+1],hp[i*3+2]]),e=b.map((x,k)=>x-a[k]),g=c.map((x,k)=>x-a[k]);sum+=Math.hypot(e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0])/2;faces.push(v);sums.push(sum)}
 const crown=[-1.2,top-1.5,-7],norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},COUNT=26000
 for(let s=0;s<COUNT;s++){
  const x=rnd()*sum;let lo=0,hi=sums.length-1;while(lo<hi){const m=lo+hi>>1;sums[m]<x?lo=m+1:hi=m}
  let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const f=faces[lo],mixAt=A=>[0,1,2].map(k=>A[f[0]*3+k]*(1-u-v)+A[f[1]*3+k]*u+A[f[2]*3+k]*v),p=mixAt(hp),n=norm(mixAt(hN)),away=p.map((q,k)=>q-crown[k]+(rnd()-.5)*5),d=away[0]*n[0]+away[1]*n[1]+away[2]*n[2],flow=norm(away.map((q,k)=>q-n[k]*d)),high=Math.min(1,Math.max(0,(p[1]-top+13)/9)),lift=.28+.35*rnd()+.25*high,dir=norm(flow.map((q,k)=>q+n[k]*lift+(rnd()-.5)*.35)),long=(.35+.75*high)*(.6+.7*rnd()),side=norm([dir[1]*n[2]-dir[2]*n[1],dir[2]*n[0]-dir[0]*n[2],dir[0]*n[1]-dir[1]*n[0]].map((q,k)=>q+n[k]*(rnd()-.5)*1.6)),w=.016+.012*rnd()
  const near=cells.get(key(c4(p[0]),c4(p[1]),c4(p[2])))||f,from=near[rnd()*near.length|0],o=hair.p.length/3
  for(const [a,b] of [[-w,-.05],[w,-.05],[0,long]]){hair.p.push(...p.map((q,k)=>q+side[k]*a+dir[k]*b));hair.n.push(...n);hair.u.push(H.UV[from*2],H.UV[from*2+1])}
  hair.i.push(o,o+1,o+2,o,o+2,o+1)
 }
 hair.p=Float32Array.from(hair.p);hair.n=Float32Array.from(hair.n);console.log('hair on',sum.toFixed(0),'cm2')
}
// 5. The inside of the shirt at its openings, so the cloth has a thickness and nothing shows through.
const T=load('work/shirt.glb');if(poseName){const b=readFileSync('work/shirt-'+poseName+'.bin'),to=new Float32Array(b.buffer,b.byteOffset,b.length/4);for(let i=0;i<T.P.length/3;i++)for(let k=0;k<3;k++){T.P[i*3+k]=to[i*6+k];T.N[i*3+k]=to[i*6+3+k]}}
const tid=ids(T.P),dir=new Map(),part=new Map(),inn=new Map(),nb=new Map();{const c=new Map();for(let f=0;f<T.I.length;f+=3)for(let e=0;e<3;e++){const a=tid[T.I[f+e]],b=tid[T.I[f+(e+1)%3]],k=a<b?a+'_'+b:b+'_'+a;if(c.has(k))c.set(k,null);else c.set(k,[a,b,f])}
 for(const v of c.values())if(v){const [a,b,f]=v;dir.set(a,b);const u=T.UV[T.I[f]*2],q=u>.5?'collar':u>.25?(T.P[a*3]>0?'sleeveL':'sleeveR'):'front';for(const p of [a,b]){part.set(p,q);const m=[0,1,2].map(k=>T.P[b*3+k]-T.P[a*3+k]),d=inn.get(p)||inn.set(p,[0,0,0]).get(p);for(let k=0;k<3;k++)d[k]+=m[k]}nb.set(a,[...(nb.get(a)||[]),b]);nb.set(b,[...(nb.get(b)||[]),a])}}
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};for(const [k,v] of inn)inn.set(k,unit(v));const nn=new Map([...inn.keys()].map(p=>[p,[T.N[p*3],T.N[p*3+1],T.N[p*3+2]]]))
for(let z=0;z<40;z++)for(const m of [inn,nn]){const o=[];for(const [p,v] of m)o.push([p,unit([0,1,2].map(k=>v[k]+nb.get(p).reduce((a,q)=>a+m.get(q)[k],0)))]);for(const [p,v] of o)m.set(p,v)}
// Rows further in follow the cloth itself, step by step.
const G3=new Map(),c3=v=>Math.floor(v/.5)+300;for(let i=0;i<T.P.length/3;i++)if(tid[i]===i){const k=key(c3(T.P[i*3]),c3(T.P[i*3+1]),c3(T.P[i*3+2]));let a=G3.get(k);if(!a)G3.set(k,a=[]);a.push(i)}
const nearT=p=>{let b=1e9,o=-1;for(let r=1;r<4&&o<0;r++)for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++)for(const j of G3.get(key(c3(p[0])+x,c3(p[1])+y,c3(p[2])+z))||[]){const d=(T.P[j*3]-p[0])**2+(T.P[j*3+1]-p[1])**2+(T.P[j*3+2]-p[2])**2;if(d<b){b=d;o=j}}return o}
const walk=new Map();for(const p of inn.keys()){const D=inn.get(p),N=nn.get(p);let q=[T.P[p*3],T.P[p*3+1],T.P[p*3+2]],d=unit([N[1]*D[2]-N[2]*D[1],N[2]*D[0]-N[0]*D[2],N[0]*D[1]-N[1]*D[0]]);const rows=[];for(let k=0;k<6;k++){const to=q.map((x,e)=>x+d[e]*.45),j=nearT(to);if(j<0)break;const n=[T.N[j*3],T.N[j*3+1],T.N[j*3+2]],h=(to[0]-T.P[j*3])*n[0]+(to[1]-T.P[j*3+1])*n[1]+(to[2]-T.P[j*3+2])*n[2],on=to.map((x,e)=>x-n[e]*h),m=on.map((x,e)=>x-q[e]),t=m[0]*n[0]+m[1]*n[1]+m[2]*n[2];d=unit(m.map((x,e)=>x-t*n[e]));q=on;rows.push([...q.map((x,e)=>x-n[e]*(.14+.03*k)),...n.map(x=>-x)])}while(rows.length<6)rows.push(rows.at(-1)||[...q,...N]);walk.set(p,rows)}
for(let z=0;z<10;z++){const o=[];for(const [p,w] of walk)o.push([p,w.map((v,k)=>v.map((x,e)=>(x*2+nb.get(p).reduce((a,q)=>a+walk.get(q)[k][e],0))/(2+nb.get(p).length)))]);for(const [p,w] of o)walk.set(p,w)}
const lining={};for(const [a,b] of dir){const g=lining[part.get(a)]||={p:[],n:[],i:[],m:new Map()},row=p=>{let k=g.m.get(p);if(k===undefined){g.m.set(p,k=g.p.length/3);const N=nn.get(p),D=inn.get(p),d=unit([N[1]*D[2]-N[2]*D[1],N[2]*D[0]-N[0]*D[2],N[0]*D[1]-N[1]*D[0]]);for(const [t,h,w] of [[.12,.21,.8],[-.03,.18,.3],[-.06,.04,0]]){for(let k=0;k<3;k++)g.p.push(T.P[p*3+k]+d[k]*t+N[k]*h);g.n.push(...unit(d.map((x,k)=>-x*(1-Math.abs(w))+N[k]*w)))}for(const k of [1,3,5]){const v=walk.get(p)[k];g.p.push(v[0],v[1],v[2]);g.n.push(...unit(v.slice(3)))}}return k},x=row(a),y=row(b);for(let v=0;v<5;v++)g.i.push(x+v,y+v,x+v+1,y+v,y+v+1,x+v+1)}
const cloth=Object.entries(lining).map(([name,g])=>({name:'cloth-'+name,position:Float32Array.from(g.p),normal:Float32Array.from(g.n),uv:new Float32Array(g.p.length/3*2),index:Uint32Array.from(g.i),triangles:1e9}))
const px=(b,z)=>sharp(b,{raw:{width:z,height:z,channels:3}})
const neck={p:Float32Array.from(more.p),n:Float32Array.from(more.n)},heads=headTurn&&{rotation:headTurn}
if(poseName){for(const [p,n] of [[hp,hN],[neck.p,neck.n],[hair.p,hair.n]])for(let i=0;i<p.length;i+=3){const q=[p[i],p[i+1],p[i+2]],w=weightsOf(J,q,false);p.set(back(carry(bones,w,q)),i);n.set(back(swing(bones,w,[n[i],n[i+1],n[i+2]])),i)}}
await Promise.all([packMeshes(out+(poseName?'-'+poseName:'')+'.glb',[{name:'body',position:B.P,normal:B.N,uv:B.UV,index:Uint32Array.from(bi),triangles:110_000},{...heads,name:'head',position:hp,normal:hN,uv:H.UV,index:Uint32Array.from(keep),triangles:90_000},{...heads,name:'neck',position:neck.p,normal:neck.n,uv:Float32Array.from(more.u),index:Uint32Array.from(ringIdx,i=>i-hn),triangles:1e9},{...heads,name:'hair',position:hair.p,normal:hair.n,uv:Float32Array.from(hair.u),index:Uint32Array.from(hair.i),triangles:1e9},...cloth]),
 ...(poseName?[]:[[px(bt,S),'body',S,88],[sharp(img(mat.normalTexture)),'body-normal',2048,86],[px(skin,S),'head',S,88],[px(nm,M),'head-normal',M,92]].flatMap(([p,name,size,quality])=>[p.clone().resize(size).webp({quality}).toFile(out+'-'+name+'.webp'),p.clone().resize(size/2).webp({quality}).toFile(out+'-'+name+'-small.webp')]))]) // Phones get the small ones.
