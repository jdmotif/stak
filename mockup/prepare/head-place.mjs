// Finds where the head sits on the body, by bringing the two faces together.
//   node mockup/prepare/head-place.mjs <folder>
// The folder holds raw/head.glb and raw/body.glb, the photos in/head-front.png, -left, -back and -right, and what person.mjs wrote to work/.
import {readGLB} from './glb.mjs';import {writeFileSync} from 'node:fs'
process.chdir(process.argv[2])
const rd=f=>{const g=readGLB(f),p=g.json.meshes[0].primitives[0];return [g.read(p.attributes.POSITION),g.read(p.attributes.NORMAL)]}
const [B,BN]=rd('work/body.glb'),[H,HN]=rd('raw/head.glb');let top=-1e9;for(let i=1;i<B.length;i+=3)top=Math.max(top,B[i]);
let nb=[1e9,-1e9],bz=[1e9,-1e9];const tgt=[];for(let i=0;i<B.length;i+=3)if(B[i+1]>top-27&&Math.abs(B[i])<14){tgt.push(i);if(B[i+1]>top-18){bz=[Math.min(bz[0],B[i+2]),Math.max(bz[1],B[i+2])]}}
let hz=[1e9,-1e9];for(let i=0;i<H.length;i+=3)if(H[i+1]>.2)hz=[Math.min(hz[0],H[i+2]),Math.max(hz[1],H[i+2])]
let s=(bz[1]-bz[0])/(hz[1]-hz[0]),R=[1,0,0,0,1,0,0,0,1],t=[0,top-.977*s,(bz[0]+bz[1])/2-(hz[0]+hz[1])/2*s];console.log('top',top,'start',s,t)
const C=1.2,grid=new Map(),key=(x,y,z)=>Math.floor(x/C)*73856093^Math.floor(y/C)*19349663^Math.floor(z/C)*83492791;for(const i of tgt){const k=key(B[i],B[i+1],B[i+2]);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i)}
const src=[];for(let i=0;i<H.length;i+=3)if(H[i+1]>-.42&&(i/3)%23===0&&!(Math.abs(H[i])>.36&&H[i+1]<.5))src.push(i)
const ap=i=>[0,1,2].map(r=>s*(R[r*3]*H[i]+R[r*3+1]*H[i+1]+R[r*3+2]*H[i+2])+t[r]),an=i=>[0,1,2].map(r=>R[r*3]*HN[i]+R[r*3+1]*HN[i+1]+R[r*3+2]*HN[i+2])
for(let it=0;it<60;it++){const A=Array.from({length:7},()=>new Float64Array(8));let e=0,n=0;const lim=it<15?2.4:1.4
 for(const i of src){const p=ap(i),m=an(i);let b=lim*lim,B0=-1;for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)for(let dz=-2;dz<=2;dz++){const a=grid.get(key(p[0]+dx*C,p[1]+dy*C,p[2]+dz*C));if(a)for(const j of a){const d=(B[j]-p[0])**2+(B[j+1]-p[1])**2+(B[j+2]-p[2])**2;if(d<b&&BN[j]*m[0]+BN[j+1]*m[1]+BN[j+2]*m[2]>.6){b=d;B0=j}}}
  if(B0<0)continue;const N=[BN[B0],BN[B0+1],BN[B0+2]],r=N[0]*(B[B0]-p[0])+N[1]*(B[B0+1]-p[1])+N[2]*(B[B0+2]-p[2]),q=[p[0]-t[0],p[1]-t[1],p[2]-t[2]],row=[q[1]*N[2]-q[2]*N[1],q[2]*N[0]-q[0]*N[2],q[0]*N[1]-q[1]*N[0],N[0],N[1],N[2],(q[0]*N[0]+q[1]*N[1]+q[2]*N[2])];const w=1/(1+r*r*4);e+=r*r;n++;for(let a=0;a<7;a++){for(let c=0;c<7;c++)A[a][c]+=w*row[a]*row[c];A[a][7]+=w*row[a]*r}}
 for(let c=0;c<7;c++){A[c][c]+=1e-3;for(let i=0;i<7;i++)if(i!==c){const f=A[i][c]/A[c][c];for(let j=c;j<8;j++)A[i][j]-=f*A[c][j]}}
 const x=A.map((r,i)=>r[7]/r[i]),[a,b,c]=x,cs=Math.cos,sn=Math.sin,X=[1,0,0,0,cs(a),-sn(a),0,sn(a),cs(a)],Y=[cs(b),0,sn(b),0,1,0,-sn(b),0,cs(b)],Z=[cs(c),-sn(c),0,sn(c),cs(c),0,0,0,1],mul=(p,q)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>p[i*3]*q[j]+p[i*3+1]*q[3+j]+p[i*3+2]*q[6+j]));R=mul(mul(Z,mul(Y,X)),R);t=[t[0]+x[3],t[1]+x[4],t[2]+x[5]];s*=1+x[6];if(it%12===0||it===59)console.log(it,'rms cm',Math.sqrt(e/n).toFixed(3),n+'/'+src.length,s.toFixed(3),t.map(v=>v.toFixed(2)).join(),R.map(v=>v.toFixed(3)).join())}
writeFileSync('work/head-place.json',JSON.stringify({s,R,t}))
