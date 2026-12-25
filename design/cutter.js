// From the pixels of a picture to what stays of it. The same steps make the small preview and the full size, and they can run in a worker.
import {decide,halo,harden,round,takeOut} from './backdrop.js'
import {calmEdge,feather,shift,trace} from './cut.js'

const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sheetOf=(w,h)=>{if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// `k` is pixels per pixel of the artboard, `grain` how much the picture itself was enlarged. Every length in `q` is in artboard pixels.
export function cutPixels(source,w,h,k,grain,q){
 const px=new Uint8ClampedArray(source),n=w*h;let m,dark=null
 if(q.way==='color')m=takeOut(px,w,h,{refs:q.refs,tolerance:q.tolerance,holes:q.holes,wide:Math.min(10,Math.max(1.5,grain*k*1.7)),seeds:q.seeds||null,ink:q.ink||null,keep:q.keep||[],drop:q.drop||[],crumbs:!!q.crumbs})
 else if(q.way==='subject'&&q.sheet){m=trace(px,w,h,q.sheet);for(let i=0;i<n;i++)m[i]=m[i]<16?0:m[i]*px[i*4+3]/255}else{m=new Uint8Array(n);for(let i=0;i<n;i++)m[i]=px[i*4+3]}
 if(q.way==='subject'&&q.shade){const s=shadow(px,m,w,h,q.shade==='drop');if(s){if(q.shade==='keep')dark=s.dark;else m=s.rest}}
 const was=m;if(q.smooth)m=round(m,w,h,q.smooth*k,feather);if(q.shift)m=shift(m,w,h,q.shift*k);if(q.fine&&(q.smooth||q.shift<0))m=fineParts(was,m,w,h,Math.max(q.smooth||0,-(q.shift||0))*k)
 m=halo(px,m,w,h,{white:q.noWhite,black:q.noBlack,reach:Math.max(1.5,4*grain*k)});if(q.hard)m=harden(m,q.hard);if(q.feather)m=feather(m,w,h,q.feather*k);if(q.least)m=noSmall(m,w,h,(q.least*k)**2)
 if(q.shift<0||q.smooth||q.feather)for(let i=0;i<n;i++)m[i]=Math.min(m[i],px[i*4+3])
 if(q.way!=='color'&&q.fringe>0&&q.pure)calmEdge(px,m,w,h,Math.max(1,Math.round(q.fringe*Math.max(1,grain)*k)))
 return {px,m,dark}
}
// Smoothing and moving the edge eat thin lines and dots. What they lost completely comes back as it was.
function fineParts(was,m,w,h,by){const wide=shift(m,w,h,Math.ceil(by)+2),out=m.slice();for(let i=0;i<m.length;i++)if(was[i]>m[i]&&wide[i]<90)out[i]=was[i];return out}
// Loose parts smaller than `least` pixels go.
function noSmall(m,w,h,least){
 const n=w*h,seen=new Uint8Array(n),out=m.slice();for(let s=0;s<n;s++){if(seen[s]||m[s]<40)continue;const list=[s];seen[s]=1;for(let k=0;k<list.length;k++){const i=list[k],x=i%w;for(let v=-w;v<=w;v+=w)for(let u=-1;u<2;u++){const j=i+u+v;if(j<0||j>=n||x+u<0||x+u>=w||seen[j]||m[j]<40)continue;seen[j]=1;list.push(j)}}if(list.length<least)for(const i of list){out[i]=0;const x=i%w;for(const j of [x?i-1:i,x<w-1?i+1:i,i>=w?i-w:i,i<n-w?i+w:i])if(m[j]<40)out[j]=0}}return out
}
// ----- The shadow of a product. It has the color of the background, only darker, so the background has to be even enough to be known
// everywhere: a gentle slope of color is fitted through it. Nothing comes back when the background is not even or there is no shadow.
export function shadow(px,m,w,h,drop=false){
 const n=w*h,hop=Math.max(1,Math.round(Math.sqrt(n/20000))),pts=[];for(let y=0;y<h;y+=hop)for(let x=0;x<w;x+=hop){const i=y*w+x,o=i*4;if(m[i]<6&&px[o+3]>250)pts.push([x/w,y/h,px[o],px[o+1],px[o+2]])}if(pts.length<200)return null
 let use=pts,fit=null;for(let turn=0;turn<4;turn++){fit=[2,3,4].map(c=>plane(use,c));const next=pts.filter(p=>{let l=0,b=0;for(let c=0;c<3;c++){l+=p[c+2];b+=at(fit[c],p[0],p[1])}return l>b*(turn<2?.985:.965)&&l<b*1.06});if(next.length<pts.length*.4)return null;use=next}
 let off=0;for(const p of use)for(let c=0;c<3;c++)off+=Math.abs(p[c+2]-at(fit[c],p[0],p[1]));off/=use.length*3;if(off>9||fit.some(f=>at(f,.5,.5)<70))return null
 const like=(i,x,y)=>{const o=i*4;let lo=9,hi=0,s=0;for(let c=0;c<3;c++){const r=px[o+c]/Math.max(30,at(fit[c],x/w,y/h));lo=Math.min(lo,r);hi=Math.max(hi,r);s+=r/3}return hi-lo<.1+(1-s)*.12?s:-1}
 if(!drop){
  let a=new Float32Array(n);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(m[i]>250)continue;const r=like(i,x,y);if(r>0&&r<1)a[i]=clamp((1-r)*1.04)}
  const b=feather(Uint8Array.from(a,v=>v*255),w,h,Math.max(2,w/220)),floor=Math.max(8,off*1.1),seen=new Uint8Array(n),dark=new Uint8Array(n),near=shift(m,w,h,Math.max(2,w/180));let list=[];for(let i=0;i<n;i++)if(near[i]>127&&b[i]>floor){seen[i]=1;list.push(i)}
  // Only what hangs together with the subject is its shadow. A dark corner of the room is not.
  for(let k=0;k<list.length;k++){const i=list[k],x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&!seen[j]&&b[j]>floor){seen[j]=1;list.push(j)}}
  let sum=0,own=0;for(let i=0;i<n;i++){if(seen[i])dark[i]=Math.max(0,Math.min(255,(b[i]-floor*.6)*1.06))*(1-m[i]/255);if(dark[i]>24)sum++;if(m[i]>127)own++}return sum>own*.015?{dark}:null
 }
 const reach=Math.round(Math.max(w,h)*.06),rest=m.slice();let front=[],gone=0,own=0;for(let i=0;i<n;i++){if(m[i]>127)own++;if(m[i]<20)continue;const x=i%w;if(x&&m[i-1]<20||x<w-1&&m[i+1]<20||i>=w&&m[i-w]<20||i<n-w&&m[i+w]<20)front.push(i)}
 const seen=new Uint8Array(n);for(let k=0;k<reach&&front.length;k++){const next=[];for(const i of front){if(seen[i])continue;seen[i]=1;const x=i%w,y=(i-x)/w,r=like(i,x,y);if(r<.3||r>1.03)continue;if(m[i]>127)gone++;rest[i]=0;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&!seen[j]&&m[j]>=20)next.push(j)}front=next}
 return gone>own*.002&&gone<own*.15?{rest:feather(rest,w,h,2).map((v,i)=>Math.min(v,m[i]))}:null
}
const at=(f,x,y)=>f[0]+f[1]*x+f[2]*y+f[3]*x*x+f[4]*y*y
function plane(p,c){
 const N=5,A=Array.from({length:N},()=>new Float64Array(N+1));for(const q of p){const v=[1,q[0],q[1],q[0]*q[0],q[1]*q[1]];for(let i=0;i<N;i++){for(let j=0;j<N;j++)A[i][j]+=v[i]*v[j];A[i][N]+=v[i]*q[c]}}
 for(let i=0;i<N;i++){A[i][i]+=1e-6;let b=i;for(let r=i+1;r<N;r++)if(Math.abs(A[r][i])>Math.abs(A[b][i]))b=r;[A[i],A[b]]=[A[b],A[i]];for(let r=0;r<N;r++){if(r===i)continue;const f=A[r][i]/A[i][i];for(let j=i;j<=N;j++)A[r][j]-=f*A[i][j]}}return A.map((r,i)=>r[N]/r[i])
}
// ----- The marks of the hand. They are lines, so they are as sharp in the full size as in the window. In order: a later one wins.
export function applyMarks(m,px,w,h,marks){
 if(!marks.length)return m;const c=sheetOf(w,h),x=c.getContext('2d',{willReadFrequently:true}),i=x.createImageData(w,h);for(let j=0;j<m.length;j++)i.data[j*4+3]=m[j];x.putImageData(i,0,0)
 const line=(q,a,X=0,Y=0)=>{q.lineCap=q.lineJoin='round';q.lineWidth=a.size*w;q.beginPath();a.points.forEach(([u,v],n)=>n?q.lineTo(u*w-X,v*h-Y):q.moveTo(u*w-X,v*h-Y));if(a.points.length===1)q.lineTo(a.points[0][0]*w-X+.01,a.points[0][1]*h-Y);q.stroke()}
 for(const a of marks){
  if(a.do==='keep'||a.do==='drop'){x.globalCompositeOperation=a.do==='keep'?'source-over':'destination-out';line(x,a);continue}
  const r=a.size*w/2,pad=Math.ceil(r+8),X=Math.max(0,Math.floor(Math.min(...a.points.map(p=>p[0]))*w-pad)),Y=Math.max(0,Math.floor(Math.min(...a.points.map(p=>p[1]))*h-pad)),W=Math.min(w,Math.ceil(Math.max(...a.points.map(p=>p[0]))*w+pad))-X,H=Math.min(h,Math.ceil(Math.max(...a.points.map(p=>p[1]))*h+pad))-Y;if(W<2||H<2)continue
  x.globalCompositeOperation='source-over';const veil=sheetOf(W,H),v=veil.getContext('2d',{willReadFrequently:true});line(v,a,X,Y);const V=feather(alphaOf(v,W,H),W,H,Math.max(2,r*.3)),part=x.getImageData(X,Y,W,H),now=new Uint8Array(W*H);for(let j=0;j<now.length;j++)now[j]=part.data[j*4+3]
  let to;if(a.do==='soft')to=feather(now,W,H,Math.max(2,r*.5));else if(a.do==='recover')to=now.map(q=>Math.min(255,Math.max(0,(q/255-.04)*2.4)*255));else{
   const d=new Uint8ClampedArray(W*H*4);for(let b=0;b<H;b++)d.set(px.subarray(((Y+b)*w+X)*4,((Y+b)*w+X+W)*4),b*W*4)
   // The edge under the brush is open again: the colors on both sides decide it once more.
   const vague=feather(now,W,H,Math.max(3,r*.8)),all=new Float32Array(W*H);for(let j=0;j<all.length;j++){const k=V[j]/255;all[j]=now[j]/255*(1-k)+(now[j]*.4+vague[j]*.6)/255*k}const fine=decide(d,all,W,H,Math.max(4,r*.6));to=Uint8Array.from(fine,q=>q*255)}
  for(let j=0;j<now.length;j++)part.data[j*4+3]=now[j]+(to[j]-now[j])*V[j]/255;x.putImageData(part,X,Y)
 }
 return alphaOf(x,w,h)
}
const alphaOf=(x,w,h)=>{const d=x.getImageData(0,0,w,h).data,a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3];return a}
