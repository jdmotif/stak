// Changes of color that lie over the layers below them. Only numbers go in and out, so the same sums run in tests without a browser.
// Colors are 0 to 1 here. The transparency of a pixel never changes.
const clamp=v=>v<0?0:v>1?1:v,mix=(a,b,t)=>a+(b-a)*t
export const lumaOf=(r,g,b)=>.2126*r+.7152*g+.0722*b
export const rgbOf=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255)
// A curve through every point that never swings past them: the slopes are limited the way Fritsch and Carlson describe.
export function curveOf(points){
 const n=points.length,dx=[],s=[];for(let i=0;i<n-1;i++){dx[i]=points[i+1][0]-points[i][0]||1e-6;s[i]=(points[i+1][1]-points[i][1])/dx[i]}
 const m=points.map((p,i)=>!i?s[0]:i===n-1?s[n-2]:s[i-1]*s[i]<=0?0:(s[i-1]+s[i])/2)
 for(let i=0;i<n-1;i++){if(!s[i]){m[i]=m[i+1]=0;continue}const a=m[i]/s[i],b=m[i+1]/s[i],k=a*a+b*b;if(k>9){const t=3/Math.sqrt(k);m[i]=t*a*s[i];m[i+1]=t*b*s[i]}}
 return x=>{
  if(x<=points[0][0])return points[0][1];if(x>=points[n-1][0])return points[n-1][1]
  let i=0;while(x>points[i+1][0])i++;const h=dx[i],t=(x-points[i][0])/h,t2=t*t,t3=t2*t
  return clamp((2*t3-3*t2+1)*points[i][1]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*points[i+1][1]+(t3-t2)*h*m[i+1])
 }
}
export function toHsl(r,g,b){
 const a=Math.max(r,g,b),i=Math.min(r,g,b),l=(a+i)/2,d=a-i;if(!d)return [0,0,l]
 return [((a===r?(g-b)/d+(g<b?6:0):a===g?(b-r)/d+2:(r-g)/d+4)*60),d/(1-Math.abs(2*l-1)),l]
}
export function fromHsl(h,s,l){
 const c=(1-Math.abs(2*l-1))*s,x=((h%360)+360)%360/60,k=c*(1-Math.abs(x%2-1)),m=l-c/2,[r,g,b]=x<1?[c,k,0]:x<2?[k,c,0]:x<3?[0,c,k]:x<4?[0,k,c]:x<5?[k,0,c]:[c,0,k];return [r+m,g+m,b+m]
}
const levels=([lo,gamma,hi,from,to])=>x=>mix(from,to,clamp((x-lo)/(hi-lo))**(1/gamma))
// A table with 256 places per channel, for changes that look at one channel at a time.
const table=fn=>{const t=new Uint8ClampedArray(768);for(let c=0;c<3;c++)for(let i=0;i<256;i++)t[c*256+i]=Math.round(clamp(fn(i/255,c))*255);return t}
const names=['red','green','blue']
export const colorAt=(stops,t)=>{let i=0;while(i<stops.length-2&&t>stops[i+1][0])i++;const [a,b]=[stops[i],stops[i+1]],k=clamp((t-a[0])/(b[0]-a[0]||1e-6)),p=rgbOf(a[1]),q=rgbOf(b[1]);return [0,1,2].map(j=>mix(p[j],q[j],k)).concat(mix(a[2]??1,b[2]??1,k))}
const tables={
 light:s=>table(x=>{const k=s.contrast>=0?1+s.contrast*3:1+s.contrast;return (x-.5)*k+.5+s.light*.5}),
 levels:s=>{const all=levels(s.all),own=names.map(n=>levels(s[n]));return table((x,c)=>all(own[c](x)))},
 curves:s=>{const all=curveOf(s.all),own=names.map(n=>curveOf(s[n]));return table((x,c)=>all(own[c](x)))},
 // Light adds up in linear light, not in the numbers of a file.
 exposure:s=>table(x=>{const l=(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)*2**s.stops+s.lift*.25,v=clamp(l)**(1/s.gamma);return v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055}),
 warmth:s=>table((x,c)=>x*(1+[.28,.02,-.32][c]*s.warmth+[.12,-.2,.12][c]*s.tint)),
 posterize:s=>table(x=>Math.min(s.steps-1,Math.floor(x*s.steps))/(s.steps-1)),
 invert:()=>table(x=>1-x)
}
// How strongly a color belongs to each family.
function families(r,g,b){
 const a=Math.max(r,g,b),i=Math.min(r,g,b),m=r+g+b-a-i,main=a-m,side=m-i,o=[0,0,0,0,0,0,0,0,0]
 if(a===r)o[0]=main;else if(a===g)o[2]=main;else o[4]=main
 if(i===b)o[1]=side;else if(i===r)o[3]=side;else o[5]=side
 o[6]=Math.max(0,i*2-1);o[8]=Math.max(0,1-a*2);o[7]=Math.max(0,1-Math.abs(a-.5)-Math.abs(i-.5));return o
}
const spots={
 hue:s=>(r,g,b)=>{
  let [h,q,l]=toHsl(r,g,b);if(s.tone){h=s.turn+210;q=clamp(.5+s.sat/2)}else{h+=s.turn;q=clamp(s.sat<0?q*(1+s.sat):q*(1+s.sat*2))}
  l=s.light<0?l*(1+s.light):l+(1-l)*s.light;return fromHsl(h,q,l)
 },
 // Pale colors change more than strong ones, and skin tones less than others.
 vibrance:s=>(r,g,b)=>{const a=Math.max(r,g,b),i=Math.min(r,g,b),l=lumaOf(r,g,b),q=a-i,skin=r>g&&g>b?.55:1,k=1+s.sat+s.vibrance*(1-q)*(s.vibrance>0?1.4*skin:1);return [l+(r-l)*k,l+(g-l)*k,l+(b-l)*k]},
 balance:s=>(r,g,b)=>{const l=lumaOf(r,g,b),d=clamp(1-l/.5),t=clamp((l-.5)/.5),m=1-d-t,v=[r,g,b].map((x,c)=>x+.35*(s.dark[c]*d+s.middle[c]*m+s.bright[c]*t));if(!s.keep)return v;const [h,q]=toHsl(...v.map(clamp)),x=fromHsl(h,q,toHsl(r,g,b)[2]);return x},
 mono:s=>(r,g,b)=>{const a=Math.max(r,g,b),i=Math.min(r,g,b),m=r+g+b-a-i,one=a===r?s.red:a===g?s.green:s.blue,two=i===b?s.yellow:i===r?s.cyan:s.magenta,v=i+(a-m)*one+(m-i)*two;return [v,v,v]},
 mixer:s=>(r,g,b)=>names.map(n=>s[n][0]*r+s[n][1]*g+s[n][2]*b+s[n][3]),
 selective:s=>{const list=['reds','yellows','greens','cyans','blues','magentas','whites','grays','blacks'].map(k=>s[k]);return (r,g,b)=>{const w=families(r,g,b),v=[r,g,b];for(let f=0;f<9;f++)if(w[f])for(let c=0;c<3;c++)v[c]-=w[f]*(list[f][c]+list[f][3])*.5;return v}},
 map:s=>{const t=new Float32Array(256*3);for(let i=0;i<256;i++)t.set(colorAt(s.stops,s.turn?1-i/255:i/255).slice(0,3),i*3);return (r,g,b)=>{const i=Math.round(clamp(lumaOf(r,g,b))*255)*3;return [t[i],t[i+1],t[i+2]]}},
 threshold:s=>(r,g,b)=>{const v=lumaOf(r,g,b)>=s.level?1:0;return [v,v,v]}
}
const made=new Map()
// Changes the pixels in place. `weight` has one number of 0 to 255 per pixel, such as a mask.
export function adjust(data,kind,set,amount=1,weight=null){
 const key=kind+JSON.stringify(set);let run=made.get(key);if(!run){if(made.size>40)made.clear();made.set(key,run=tables[kind]?{table:tables[kind](set)}:{spot:spots[kind](set)})}
 const n=data.length
 if(run.table){
  const t=run.table;for(let i=0,p=0;i<n;i+=4,p++){if(!data[i+3])continue;const k=weight?amount*weight[p]/255:amount;if(k>=1){data[i]=t[data[i]];data[i+1]=t[256+data[i+1]];data[i+2]=t[512+data[i+2]]}else if(k>0){data[i]+=(t[data[i]]-data[i])*k;data[i+1]+=(t[256+data[i+1]]-data[i+1])*k;data[i+2]+=(t[512+data[i+2]]-data[i+2])*k}}
  return data
 }
 // Neighbors are often the same color, so the last answer is kept.
 let last=-1,out=null;for(let i=0,p=0;i<n;i+=4,p++){
  if(!data[i+3])continue;const k=weight?amount*weight[p]/255:amount;if(k<=0)continue
  const r=data[i],g=data[i+1],b=data[i+2],c=r<<16|g<<8|b;if(c!==last){out=run.spot(r/255,g/255,b/255);last=c}
  data[i]=r+(clamp(out[0])*255-r)*k;data[i+1]=g+(clamp(out[1])*255-g)*k;data[i+2]=b+(clamp(out[2])*255-b)*k
 }return data
}
