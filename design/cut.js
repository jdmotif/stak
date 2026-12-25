// What stays and what goes when a background is removed. Only numbers, so it can be tested without a browser.
// Every mask holds 0 for gone and 255 for kept, with steps between them at the edges.
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
// `refs` are the colors that go. With `seeds` only the area goes that hangs together with them, 'edge' starts from all four sides.
export function byColor(d,w,h,{refs=[[255,255,255]],tolerance=30,soft=24,seeds='edge'}={}){
 const n=w*h,out=new Uint8Array(n),go=new Uint8Array(n),end=tolerance+Math.max(1,soft)
 for(let i=0,o=0;i<n;i++,o+=4){let far=1/0;if(d[o+3]<8)far=0;else for(const [r,g,b] of refs)far=Math.min(far,Math.max(Math.abs(d[o]-r),Math.abs(d[o+1]-g),Math.abs(d[o+2]-b)));go[i]=far<=tolerance?255:far<end?Math.round((end-far)/(end-tolerance)*254):0}
 if(!seeds){for(let i=0;i<n;i++)out[i]=255-go[i];return out}
 const seen=new Uint8Array(n),stack=new Int32Array(n);let top=0;const see=i=>{if(seen[i])return;if(go[i]===255){seen[i]=1;stack[top++]=i}else if(go[i])seen[i]=2}
 if(seeds==='edge'){for(let x=0;x<w;x++){see(x);see((h-1)*w+x)}for(let y=0;y<h;y++){see(y*w);see(y*w+w-1)}}else for(const [x,y] of seeds)see(clamp(Math.floor(y*h),0,h-1)*w+clamp(Math.floor(x*w),0,w-1))
 while(top){const i=stack[--top],x=i%w;if(x)see(i-1);if(x<w-1)see(i+1);if(i>=w)see(i-w);if(i<n-w)see(i+w)}
 for(let i=0;i<n;i++)out[i]=seen[i]?255-go[i]:255;return out
}
export const colorAt=(d,w,h,x,y)=>{const o=(clamp(Math.floor(y*h),0,h-1)*w+clamp(Math.floor(x*w),0,w-1))*4;return d[o+3]<8?null:[d[o],d[o+1],d[o+2]]}
// The average over a square around every pixel.
function mean(a,w,h,r){
 const t=new Float32Array(a.length),o=new Float32Array(a.length)
 for(let y=0;y<h;y++){let s=0,n=0;const b=y*w;for(let x=0;x<Math.min(r,w);x++){s+=a[b+x];n++}for(let x=0;x<w;x++){if(x+r<w){s+=a[b+x+r];n++}if(x-r-1>=0){s-=a[b+x-r-1];n--}t[b+x]=s/n}}
 for(let x=0;x<w;x++){let s=0,n=0;for(let y=0;y<Math.min(r,h);y++){s+=t[y*w+x];n++}for(let y=0;y<h;y++){if(y+r<h){s+=t[(y+r)*w+x];n++}if(y-r-1>=0){s-=t[(y-r-1)*w+x];n--}o[y*w+x]=s/n}}return o
}
const gray=(d,n)=>{const g=new Float32Array(n);for(let i=0,o=0;i<n;i++,o+=4)g[i]=(.3*d[o]+.59*d[o+1]+.11*d[o+2])/255;return g}
// Lets a rough mask follow the edges of the picture (a guided filter). It gives back two sheets, so the same edges can be drawn at any size.
export function follow(d,mask,w,h,r=6,calm=.0006){
 const n=w*h,g=gray(d,n),p=Float32Array.from(mask,v=>v/255),gg=new Float32Array(n),gp=new Float32Array(n);for(let i=0;i<n;i++){gg[i]=g[i]*g[i];gp[i]=g[i]*p[i]}
 const mg=mean(g,w,h,r),mp=mean(p,w,h,r),a=mean(gg,w,h,r),b=mean(gp,w,h,r);for(let i=0;i<n;i++){const v=a[i]-mg[i]**2,c=b[i]-mg[i]*mp[i],k=c/(v+calm);a[i]=k;b[i]=mp[i]-k*mg[i]}return {a:mean(a,w,h,r),b:mean(b,w,h,r),w,h}
}
export function trace(d,w,h,{a,b,w:W,h:H}){
 const out=new Uint8Array(w*h);for(let y=0,o=0;y<h;y++){const v=clamp((y+.5)*H/h-.5,0,H-1),j=Math.floor(v),q=v-j,j2=Math.min(H-1,j+1);for(let x=0;x<w;x++,o+=4){const u=clamp((x+.5)*W/w-.5,0,W-1),i=Math.floor(u),p=u-i,i2=Math.min(W-1,i+1),at=s=>(s[j*W+i]*(1-p)+s[j*W+i2]*p)*(1-q)+(s[j2*W+i]*(1-p)+s[j2*W+i2]*p)*q,g=(.3*d[o]+.59*d[o+1]+.11*d[o+2])/255,t=clamp((at(a)*g+at(b)-.12)/.76);out[y*w+x]=t*t*(3-2*t)*255}}return out
}
// Moves the edge in (less than 0) or out, `by` pixels, and keeps its softness.
export function shift(m,w,h,by){
 const r=Math.round(Math.abs(by));if(!r)return m;const grow=by>0,t=new Uint8Array(m.length),o=new Uint8Array(m.length),best=grow?Math.max:Math.min,q=new Int32Array(Math.max(w,h))
 const line=(a,b,s,step,n)=>{let f=0,e=0;for(let i=0;i<n+r;i++){if(i<n){const v=a[s+i*step];while(e>f&&(grow?a[s+q[e-1]*step]<=v:a[s+q[e-1]*step]>=v))e--;q[e++]=i}if(i>=r){while(q[f]<i-2*r)f++;b[s+(i-r)*step]=a[s+q[f]*step]}}}
 for(let y=0;y<h;y++)line(m,t,y*w,1,w);for(let x=0;x<w;x++)line(t,o,x,w,h);return o
}
export function feather(m,w,h,by){const r=Math.round(by/2);if(r<1)return m;const o=mean(mean(Float32Array.from(m),w,h,r),w,h,r);return Uint8Array.from(o,v=>Math.round(v))}
// Pixels at the edge still carry the color of the old background. They take the color of the nearest part that is surely kept. Changes `d`.
export function calmEdge(d,m,w,h,reach){
 const n=w*h,sure=new Uint8Array(n);let front=[];const inner=shift(m,w,h,-Math.max(1,Math.round(reach/3)))
 for(let i=0;i<n;i++)if(inner[i]>250&&d[i*4+3]>250)sure[i]=1
 const wide=shift(m,w,h,2);for(let i=0;i<n;i++)if(sure[i]){const x=i%w;if(x&&!sure[i-1]||x<w-1&&!sure[i+1]||i>=w&&!sure[i-w]||i<n-w&&!sure[i+w])front.push(i)}
 for(let step=0;step<reach+2&&front.length;step++){
  const next=[],add=i=>{if(sure[i]||!wide[i])return;sure[i]=2;next.push(i)};for(const i of front){const x=i%w;if(x)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<n-w)add(i+w)}
  for(const i of next){const x=i%w,y=(i-x)/w;let r=0,g=0,b=0,k=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const X=x+u,Y=y+v;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(sure[j]!==1)continue;r+=d[j*4];g+=d[j*4+1];b+=d[j*4+2];k++}if(k){d[i*4]=r/k;d[i*4+1]=g/k;d[i*4+2]=b/k}}
  for(const i of next)sure[i]=1;front=next
 }return d
}
// How much of what was there stays.
export const kept=(m,d)=>{let a=0,b=0;for(let i=0;i<m.length;i++){const v=d[i*4+3];b+=v;a+=v*m[i]/255}return b?a/b:0}
