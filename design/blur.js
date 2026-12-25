// Softness. Browsers that can blur a picture themselves do it; for the others the same is done by hand.
import {canvasOf} from '../mockup/noise.js'
const able=typeof document!=='undefined'&&(()=>{const x=canvasOf(4).getContext('2d');if(!('filter' in x))return false;x.filter='blur(1px)';return x.filter==='blur(1px)'})()
export const force={hand:false}
// Three passes of a plain average come very close to a real bell curve.
export function blurData(data,w,h,sigma){
 const size=Math.max(1,Math.round(sigma*1.88)),pre=new Float32Array(w*h*4);for(let i=0;i<pre.length;i+=4){const a=data[i+3];pre[i]=data[i]*a;pre[i+1]=data[i+1]*a;pre[i+2]=data[i+2]*a;pre[i+3]=a}
 let a=pre,b=new Float32Array(pre.length)
 const pass=(n,m,step,row,l,r)=>{const k=1/(l+r+1);for(let j=0;j<m;j++)for(let c=0;c<4;c++){const o=j*row+c;let sum=0;for(let i=0;i<=r&&i<n;i++)sum+=a[o+i*step];for(let i=0;i<n;i++){b[o+i*step]=sum*k;const p=i+r+1,q=i-l;if(p<n)sum+=a[o+p*step];if(q>=0)sum-=a[o+q*step]}}[a,b]=[b,a]}
 const odd=size%2,s=(size-1)>>1,t=size>>1,sides=odd?[[s,s],[s,s],[s,s]]:[[t,t-1],[t-1,t],[t,t]]
 for(const [l,r] of sides){pass(w,h,4,w*4,l,r)}for(const [l,r] of sides)pass(h,w,w*4,4,l,r)
 for(let i=0;i<pre.length;i+=4){const v=a[i+3];if(v<.4){data[i+3]=0;continue}data[i]=a[i]/v;data[i+1]=a[i+1]/v;data[i+2]=a[i+2]/v;data[i+3]=v}return data
}
let other=null
// Blurs the first w by h pixels of a canvas in place. Wide blurs are done at a smaller size, where nobody can tell.
export function blur(c,w,h,sigma){
 if(sigma<.3)return c
 const f=2**Math.max(0,Math.floor(Math.log2(sigma/8))),W=Math.ceil(w/f),H=Math.ceil(h/f),x=c.getContext('2d');other||=canvasOf(W,H);if(other.width<W||other.height<H){other.width=Math.max(other.width,W);other.height=Math.max(other.height,H)}
 const y=other.getContext('2d');y.save();y.setTransform(1,0,0,1,0,0);y.globalAlpha=1;y.globalCompositeOperation='copy';y.imageSmoothingEnabled=true;y.imageSmoothingQuality='medium'
 if(able&&!force.hand)y.filter='blur('+sigma/f+'px)';y.drawImage(c,0,0,w,h,0,0,w/f,h/f);y.restore()
 if(!able||force.hand){const d=y.getImageData(0,0,W,H);blurData(d.data,W,H,sigma/f);y.putImageData(d,0,0)}
 x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.beginPath();x.rect(0,0,w,h);x.clip();x.drawImage(other,0,0,w/f,h/f,0,0,w,h);x.restore();return c
}
// Softer steps between 0 and full, for smooth edges.
export const steps=(data,low,high)=>{for(let i=3;i<data.length;i+=4){const v=(data[i]/255-low)/(high-low);data[i]=v<=0?0:v>=1?255:v*255}}
