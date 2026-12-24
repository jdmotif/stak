// Lines one photo up with the head model: first its outline, then a smooth flow.
//   node mockup/prepare/head-align.mjs <folder> <front|left|back|right>
// The folder holds raw/head.glb and raw/body.glb, the photos in/head-front.png, -left, -back and -right, and what person.mjs wrote to work/.
import {readGLB} from './glb.mjs'
import sharp from 'sharp';import {bilinear,camera,raster,turns} from './head-view.mjs';import {writeFileSync,existsSync,readFileSync} from 'node:fs'
process.chdir(process.argv[2])
const g=readGLB('raw/head.glb'),pr=g.json.meshes[0].primitives[0],P=g.read(pr.attributes.POSITION),UV=g.read(pr.attributes.TEXCOORD_0),I=Uint32Array.from(g.read(pr.indices))
const S=2048,{data:tex}=await sharp(g.view(g.json.images[0].bufferView)).resize(S,S).removeAlpha().raw().toBuffer({resolveWithObject:true})
const blur=(a,W,H,r)=>{ // three box blurs
 let s=a,o=new Float32Array(W*H);for(let n=0;n<3;n++){for(let y=0;y<H;y++){let t=0;for(let x=-r;x<=r;x++)t+=s[y*W+Math.min(W-1,Math.max(0,x))];for(let x=0;x<W;x++){o[y*W+x]=t/(2*r+1);t+=s[y*W+Math.min(W-1,x+r+1)]-s[y*W+Math.max(0,x-r)]}}
  const p=new Float32Array(W*H);for(let x=0;x<W;x++){let t=0;for(let y=-r;y<=r;y++)t+=o[Math.min(H-1,Math.max(0,y))*W+x];for(let y=0;y<H;y++){p[y*W+x]=t/(2*r+1);t+=o[Math.min(H-1,y+r+1)*W+x]-o[Math.max(0,y-r)*W+x]}}s=p}return s}
const only=process.argv[3]
const v=only,FW=3634,FH=4544
// a. Outline at one eighth.
const w=454,h=568,{data:ph}=await sharp('in/head-'+v+'.png').resize(w,h).removeAlpha().raw().toBuffer({resolveWithObject:true}),mask=new Uint8Array(w*h)
{const bg=(x,y)=>{const o=(y*w+x)*3;return [ph[o],ph[o+1],ph[o+2]]};for(let y=0;y<h;y++){const a=bg(4,Math.min(y,300)),b=bg(w-5,Math.min(y,300));for(let x=0;x<w;x++){const t=x/w,o=(y*w+x)*3,d=Math.max(...[0,1,2].map(c=>Math.abs(ph[o+c]-(a[c]*(1-t)+b[c]*t))));mask[y*w+x]=d>16?1:0}}}
const some=[];for(let f=0;f<I.length;f+=3)if(true)some.push(I[f],I[f+1],I[f+2]);const small=Uint32Array.from(some)
const cost=(q,end=390)=>{const r=raster(P,small,camera(turns[v],q,w/FW),w,h);let bad=0;for(let y=0;y<end;y++)for(let x=0;x<w;x++)if((r.face[y*w+x]>=0)!==!!mask[y*w+x])bad++;return bad}
let top=h,x0=w,x1=0;for(let y=0;y<340;y++){let n=0;for(let x=0;x<w;x++)if(mask[y*w+x]){n++;if(y<330){x0=Math.min(x0,x);x1=Math.max(x1,x)}}if(n>4&&top===h)top=y}
let mx=[1e9,-1e9];for(let i=0;i<P.length;i+=3)if(P[i+1]>.0){const X=turns[v](P[i],P[i+1],P[i+2])[0];mx=[Math.min(mx[0],X),Math.max(mx[1],X)]}
const s0=(x1-x0)/(mx[1]-mx[0])*FW/w;let q=[s0,(x0+x1)/2*FW/w-s0*(mx[0]+mx[1])/2,top*FW/w+s0*.977,9,0,0,0],near=[.12,.1,.06],mid=[0,0,0];if(existsSync('pose-'+v+'.json')){q=JSON.parse(readFileSync('pose-'+v+'.json'));mid=q.slice(4);near=[.05,.06,.04]}
let best=cost(q);const first=best
let step=existsSync('pose-'+v+'.json')?[s0*.015,20,20,1,.015,.015,.01]:[s0*.04,40,40,3,.03,.03,.02]
const marks=existsSync('marks-'+v+'.json')&&JSON.parse(readFileSync('marks-'+v+'.json'));for(let r=0;r<(marks?0:9);r++){for(let k=0;k<7;k++)for(const d of [1,-1]){const n=q.slice();n[k]+=d*step[k];if(n[3]<4||n[3]>25||[4,5,6].some((i,j)=>Math.abs(n[i]-mid[j])>near[j]))continue;const c=cost(n);if(c<best){best=c;q=n}}step=step.map(x=>x*.72)}
console.log(v,'outline',first,'->',best,q.map(x=>+x.toFixed(3)).join(' '))
// b. Flow at one quarter, on brightness with the local mean and contrast taken out.
const W=908,H=1136,k=W/FW,R=raster(P,I,camera(turns[v],q,k),W,H),{data:pp}=await sharp('in/head-'+v+'.png').resize(W,H).removeAlpha().raw().toBuffer({resolveWithObject:true}),A=new Float32Array(W*H),B=new Float32Array(W*H),inside=new Float32Array(W*H),px=[0,0,0]
for(let i=0;i<W*H;i++){B[i]=(pp[i*3]*.3+pp[i*3+1]*.59+pp[i*3+2]*.11)/255;const f=R.face[i];if(f<0){A[i]=.5;continue}inside[i]=1;const a=I[f*3],b=I[f*3+1],c=I[f*3+2],m=R.bu[i],n=R.bv[i],l=1-m-n;bilinear(tex,S,S,3,(UV[a*2]*l+UV[b*2]*m+UV[c*2]*n)*S,(UV[a*2+1]*l+UV[b*2+1]*m+UV[c*2+1]*n)*S,px);A[i]=(px[0]*.3+px[1]*.59+px[2]*.11)/255}
const norm=(a,r)=>{const m=blur(a,W,H,r),d=new Float32Array(W*H);for(let i=0;i<d.length;i++)d[i]=(a[i]-m[i])**2;const s=blur(d,W,H,r);return a.map((x,i)=>(x-m[i])/Math.sqrt(s[i]+.006))}
const fx=new Float32Array(W*H),fy=new Float32Array(W*H),get=(a,x,y)=>{x=Math.min(W-1.001,Math.max(0,x));y=Math.min(H-1.001,Math.max(0,y));const i=x|0,j=y|0,u=x-i,t=y-j,o=j*W+i;return (a[o]*(1-u)+a[o+1]*u)*(1-t)+(a[o+W]*(1-u)+a[o+W+1]*u)*t}
if(marks){ // Thin plate through the marked points
 const pt=marks.map(([p,u,w])=>{const o=camera(turns[v],q,k)(...p);return [o[0],o[1],u*k-o[0],w*k-o[1]]}),n=pt.length,U=(a,b)=>{const d=(a*a+b*b)/1e4;return d?d*Math.log(d):0},M=[];for(let i=0;i<n+3;i++){const o=new Float64Array(n+5);for(let j=0;j<n;j++)o[j]=i<n?U(pt[i][0]-pt[j][0],pt[i][1]-pt[j][1])+(i===j?.15:0):i===n?1:pt[j][i-n-1]/100;if(i<n){o[n]=1;o[n+1]=pt[i][0]/100;o[n+2]=pt[i][1]/100;o[n+3]=pt[i][2];o[n+4]=pt[i][3]}M.push(o)}
 for(let c=0;c<n+3;c++){let b=c;for(let i=c;i<n+3;i++)if(Math.abs(M[i][c])>Math.abs(M[b][c]))b=i;[M[c],M[b]]=[M[b],M[c]];for(let i=0;i<n+3;i++)if(i!==c){const f=M[i][c]/M[c][c];for(let j=c;j<n+5;j++)M[i][j]-=f*M[c][j]}}
 const co=t=>M.map((o,i)=>o[n+3+t]/o[i]),ca=[co(0),co(1)];for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(const t of [0,1]){let z=ca[t][n]+ca[t][n+1]*x/100+ca[t][n+2]*y/100;for(let j=0;j<n;j++)z+=ca[t][j]*U(x-pt[j][0],y-pt[j][1]);(t?fy:fx)[y*W+x]=Math.max(-110,Math.min(110,z))}}
let score=[]
for(const [sm,win,rounds] of marks?[[6,60,10],[4,40,12],[3,28,12]]:[[12,90,16],[8,64,14],[5,44,14],[3,30,12]]){
 const a=blur(norm(A,28),W,H,sm),b=blur(norm(B,28),W,H,sm)
 for(let r=0;r<rounds;r++){const xx=new Float32Array(W*H),xy=new Float32Array(W*H),yy=new Float32Array(W*H),xt=new Float32Array(W*H),yt=new Float32Array(W*H);let e=0,n=0
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!inside[i]||y>740)continue;const X=x+fx[i],Y=y+fy[i],gx=(get(b,X+1,Y)-get(b,X-1,Y))/2,gy=(get(b,X,Y+1)-get(b,X,Y-1))/2,t=a[i]-get(b,X,Y),wt=1/(1+t*t*4);xx[i]=gx*gx*wt;xy[i]=gx*gy*wt;yy[i]=gy*gy*wt;xt[i]=gx*t*wt;yt[i]=gy*t*wt;e+=t*t;n++}
  score.push(+(e/n).toFixed(3));const [Xx,Xy,Yy,Xt,Yt]=[xx,xy,yy,xt,yt].map(m=>blur(m,W,H,win>>1));const reg=2e-4
  for(let i=0;i<W*H;i++){const p=Xx[i]+reg,q2=Yy[i]+reg,c=Xy[i],d=p*q2-c*c,u=(q2*Xt[i]-c*Yt[i])/d,t=(p*Yt[i]-c*Xt[i])/d,l=Math.min(1,2/(Math.hypot(u,t)+1e-6));fx[i]+=u*l;fy[i]+=t*l}
  const sx=blur(fx,W,H,win>>1),sy=blur(fy,W,H,win>>1);fx.set(sx);fy.set(sy)}
}
let far=0,n=0;for(let i=0;i<W*H;i++)if(inside[i]){far+=Math.hypot(fx[i],fy[i]);n++}
console.log(v,'flow mean',(far/n/k).toFixed(1),'photo px; error',score[0],score[15],score[29],score.at(-1))
writeFileSync('cam-'+v+'.json',JSON.stringify(q));writeFileSync('flow-'+v+'.bin',Buffer.concat([Buffer.from(fx.buffer),Buffer.from(fy.buffer)]))
// A check picture: model | photo pulled onto the model | plain photo
const out=Buffer.alloc(W*3*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;bilinear(pp,W,H,3,x+fx[i],y+fy[i],px);const c=A[i]*255,on=inside[i];out.set([c,c,c],(y*W*3+x)*3);out.set(on?px:[60,60,60],(y*W*3+x+W)*3);out.set(((x>>5)+(y>>5))%2?[c,c,c]:on?px:[60,60,60],(y*W*3+x+2*W)*3)}
await sharp(out,{raw:{width:W*3,height:H,channels:3}}).resize(1500).jpeg().toFile('al-'+v+'.jpg')
