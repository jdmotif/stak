// Paints the four head photos onto the head's own picture.
//   node mockup/prepare/head-paint.mjs <folder> [half the width between the ears]
// The folder holds raw/head.glb and raw/body.glb, the photos in/head-front.png, -left, -back and -right, and what person.mjs wrote to work/.
import {readGLB} from './glb.mjs'
import sharp from 'sharp';import {raster,bilinear} from './head-view.mjs';import {readFileSync} from 'node:fs'
process.chdir(process.argv[2])
const S=4096
const g=readGLB('raw/head.glb'),pr=g.json.meshes[0].primitives[0],P=g.read(pr.attributes.POSITION),N=g.read(pr.attributes.NORMAL),UV=g.read(pr.attributes.TEXCOORD_0),I=Uint32Array.from(g.read(pr.indices))
const src=await import('./head-view.mjs'),W=1817,H=2272,FW=3634,FH=4544,fw=908,fh=1136
const own=await sharp(g.view(g.json.images[0].bufferView)).removeAlpha().raw().toBuffer()
const blurImg=async(b,w,h,s)=>sharp(b,{raw:{width:w,height:h,channels:3}}).resize(w>>3,h>>3).blur(s).resize(w,h).raw().toBuffer()
const box=(m,w,h,r)=>{let a=m;for(let p=0;p<2;p++){const o=new Float32Array(w*h);for(let y=0;y<h;y++){let t=0;for(let x=-r;x<=r;x++)t+=a[y*w+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){o[y*w+x]=t/(2*r+1);t+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}const q=new Float32Array(w*h);for(let x=0;x<w;x++){let t=0;for(let y=-r;y<=r;y++)t+=o[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){q[y*w+x]=t/(2*r+1);t+=o[Math.min(h-1,y+r+1)*w+x]-o[Math.max(0,y-r)*w+x]}}a=q}return a}
const views=await Promise.all(['front','left','back','right'].map(async v=>{const q=JSON.parse(readFileSync('cam-'+v+'.json')),f=readFileSync('flow-'+v+'.bin'),fl=new Float32Array(f.buffer.slice(f.byteOffset,f.byteOffset+f.length)),cam=src.camera(src.turns[v],q),R=raster(P,I,src.camera(src.turns[v],q,.5),W,H)
 const img=await sharp('in/head-'+v+'.png').removeAlpha().raw().toBuffer()
 // How far inside the outline of the photo a point is, so no background gets on the skin.
 const s=await sharp(img,{raw:{width:FW,height:FH,channels:3}}).resize(fw,fh).raw().toBuffer(),m=new Float32Array(fw*fh);for(let y=0;y<fh;y++)for(let x=0;x<fw;x++){const o=(y*fw+x)*3,a=(Math.min(y,600)*fw+8)*3,b=(Math.min(y,600)*fw+fw-9)*3,t=x/fw;m[y*fw+x]=Math.max(...[0,1,2].map(c=>Math.abs(s[o+c]-s[a+c]*(1-t)-s[b+c]*t)))>20?1:0}
 // Same for sudden steps in depth on the model, such as the edge of an ear or the jaw.
 const e=new Float32Array(W*H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=y*W+x,d=R.depth[k];e[k]=d>1e8||Math.max(R.depth[k-1],R.depth[k+1],R.depth[k-W],R.depth[k+W])-d>.03?0:1}
 // The photo without its fine detail: colors blend over a wide band, detail over a narrow one.
 const lw=box(m,fw,fh,14),low=new Float32Array(fw*fh*3);for(let c=0;c<3;c++){const t=new Float32Array(fw*fh);for(let i=0;i<t.length;i++)t[i]=m[i]*s[i*3+c];const b=box(t,fw,fh,14);for(let i=0;i<t.length;i++)low[i*3+c]=lw[i]>.02?b[i]/lw[i]:s[i*3+c]}
 return {v,cam,fl,R,img,low,m:box(m,fw,fh,5),e:box(e,W,H,6),dir:src.turns[v]}}))
// Earrings hang free and are plain metal.
const metals=new Uint8Array(S*S),metal=(k,X,Y)=>{const o=(((k/S|0)>>2)*1024+((k%S)>>2))*3;return metals[k]=Math.abs(X)>.33&&Y>-.16&&Y<.16&&soft[o]<soft[o+1]*1.12&&soft[o+2]>soft[o]*.72?1:0}
const out=new Float32Array(S*S*3),sum=new Float32Array(S*S),lo=new Float32Array(S*S*3),ls=new Float32Array(S*S),lp=[0,0,0],hit=new Uint8Array(S*S),px=[0,0,0]
const at=(a,w,h,x,y)=>{x=Math.min(w-1.001,Math.max(0,x));y=Math.min(h-1.001,Math.max(0,y));const i=x|0,j=y|0,u=x-i,t=y-j,o=j*w+i;return (a[o]*(1-u)+a[o+1]*u)*(1-t)+(a[o+w]*(1-u)+a[o+w+1]*u)*t}
// Ears stand out sideways and look best from the side.
const EAR=+(process.argv[3]||.30)
// Hair or skin, from 0 to 1, by how red a color is. The model's own picture knows where its hair ends, so a photo only counts where it agrees.
const soft=await sharp(own,{raw:{width:S,height:S,channels:3}}).resize(1024).blur(1.6).raw().toBuffer(),clamp=x=>Math.min(1,Math.max(0,x))
const kindOwn=k=>{const o=(((k/S|0)>>2)*1024+((k%S)>>2))*3;return clamp((soft[o]/(soft[o+1]+1)-1.22)/.2)},kindPhoto=p=>clamp(Math.max((p[0]/(p[1]+1)-1.26)/.1,(p[2]/(p[1]+1)-.77)/.05)),ring={right:[370,588],left:[521,592]}
const step=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
for(let f=0;f<I.length;f+=3){const a=I[f],b=I[f+1],c=I[f+2],ax=UV[a*2]*S-.5,ay=UV[a*2+1]*S-.5,bx=UV[b*2]*S-.5,by=UV[b*2+1]*S-.5,cx=UV[c*2]*S-.5,cy=UV[c*2+1]*S-.5,d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(!d)continue
 for(let y=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.6));y<=Math.min(S-1,Math.max(ay,by,cy)+.6);y++)for(let x=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.6));x<=Math.min(S-1,Math.max(ax,bx,cx)+.6);x++){
  const v=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d,w=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d,u=1-v-w;if(u<-.15||v<-.15||w<-.15)continue;const k=y*S+x,inside=u>=0&&v>=0&&w>=0;if(hit[k]===2||hit[k]&&!inside)continue
  hit[k]=inside?2:1;out[k*3]=out[k*3+1]=out[k*3+2]=sum[k]=lo[k*3]=lo[k*3+1]=lo[k*3+2]=ls[k]=0
  const p=i=>P[a*3+i]*u+P[b*3+i]*v+P[c*3+i]*w,n=i=>N[a*3+i]*u+N[b*3+i]*v+N[c*3+i]*w,X=p(0),Y=p(1),Z=p(2),nl=Math.hypot(n(0),n(1),n(2))||1,kind=kindOwn(k);if(metal(k,X,Y))continue
  for(const V of views){const face=V.dir(n(0),n(1),n(2))[2]/nl;if(face<.12)continue;const [sx,sy,sz]=V.cam(X,Y,Z),rx=Math.round(sx/2),ry=Math.round(sy/2);if(rx<1||ry<1||rx>W-2||ry>H-2||sz>V.R.depth[ry*W+rx]+.012)continue
   const qx=sx*fw/FW,qy=sy*fw/FW,i=fw*fh,fx=at(V.fl,fw,fh,qx,qy),fy=at(V.fl.subarray(i),fw,fh,qx,qy)
   const front=V.v==='front',wt=(front?step(face,.22,.6)*5*step(-Math.abs(X),-EAR,-EAR+.03):step(face,.15,.85)*(V.v==='back'?(Y<.1?.12:1.3):1))*(ring[V.v]?step(Math.hypot((qx+fx-ring[V.v][0])/20,(qy+fy-ring[V.v][1])/32),.85,1.15):1)*step(at(V.m,fw,fh,qx+fx,qy+fy),.8,1)*step(V.e[ry*W+rx],.55,1)*(bilinear(V.low,fw,fh,3,qx+fx,qy+fy,px),1)*(.004+.996*(1-Math.abs(kind-kindPhoto(px))*(V.v==='front'?step(Y,.4,.5):Y>-.05||V.v==='back'?1:0))**3);if(wt<1e-5)continue
   bilinear(V.img,FW,FH,3,(qx+fx)*FW/fw,(qy+fy)*FW/fw,px);bilinear(V.low,fw,fh,3,qx+fx,qy+fy,lp);const z=wt**5;for(let c=0;c<3;c++){out[k*3+c]+=(px[c]-lp[c])*z;lo[k*3+c]+=lp[c]*wt}sum[k]+=z;ls[k]+=wt}}}
// Where no photo sees the head, its own picture is used in the color of the photos around it.
for(let k=0;k<S*S;k++)if(ls[k]>0)for(let c=0;c<3;c++)out[k*3+c]=(sum[k]?out[k*3+c]/sum[k]:0)+lo[k*3+c]/ls[k]
sum.set(ls.map(x=>x*x));for(let k=0;k<S*S;k++)for(let c=0;c<3;c++)out[k*3+c]*=sum[k]
const gain=[0,1].map(q=>{const a=[0,0,0],b=[0,0,0];for(let k=0;k<S*S;k+=7)if(sum[k]>.2&&Math.abs(kindOwn(k)-q)<.2&&own[k*3+2]<150)for(let c=0;c<3;c++){a[c]+=out[k*3+c]/sum[k];b[c]+=own[k*3+c]}return a.map((x,c)=>x/b[c])});console.log(gain.map(g=>g.map(x=>+x.toFixed(2))))
const T=256,near=[0,1].map(q=>{const n=new Float32Array(T*T),a=[0,1,2].map(()=>new Float32Array(T*T)),b=[0,1,2].map(()=>new Float32Array(T*T));for(let y=0;y<S;y+=3)for(let x=0;x<S;x+=3){const k=y*S+x;if(sum[k]>.1&&Math.abs(kindOwn(k)-q)<.3){const j=(y>>4)*T+(x>>4);n[j]++;for(let c=0;c<3;c++){a[c][j]+=out[k*3+c]/sum[k];b[c][j]+=own[k*3+c]}}}const A=a.map(x=>box(x,T,T,7)),B=b.map(x=>box(x,T,T,7));return (j,c)=>Math.min(gain[q][c]*1.12,Math.max(gain[q][c]*.85,(A[c][j]+gain[q][c]*400)/(B[c][j]+400)))})
let covered=0,used=0
for(let k=0;k<S*S;k++)if(hit[k]){used++;if(sum[k]>1e-3)covered++}
const res=Buffer.from(own);for(let k=0;k<S*S;k++){if(!hit[k])continue;const j=((k/S|0)>>4)*T+((k%S)>>4),q=kindOwn(k),t=Math.min(1,sum[k]/.02),shine=own[k*3]*.3+own[k*3+1]*.6+own[k*3+2]*.1;if(metals[k]){const m=Math.max(30,Math.min(215,118+(shine-118)*3));res[k*3]=m;res[k*3+1]=m*.99;res[k*3+2]=m*.97;continue};for(let c=0;c<3;c++){const o=own[k*3+c]*(near[0](j,c)*(1-q)+near[1](j,c)*q);res[k*3+c]=Math.max(0,Math.min(255,t?out[k*3+c]/sum[k]*t+o*(1-t):o))}}
console.log('covered',(covered/used*100).toFixed(1)+'%')
// Spread the edges outward so nothing bleeds in between the pieces.
const h=hit.slice();for(let p=0;p<8;p++){const add=[];for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++){const k=y*S+x;if(h[k])continue;for(const d of [-1,1,-S,S])if(h[k+d]){add.push(k,k+d);break}}for(let i=0;i<add.length;i+=2){h[add[i]]=1;res.copy(res,add[i]*3,add[i+1]*3,add[i+1]*3+3)}}
await sharp(res,{raw:{width:S,height:S,channels:3}}).png({compressionLevel:2}).toFile('head-tex.png')
