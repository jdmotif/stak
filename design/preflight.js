// Looks at artwork the way a printer would: how thin its lines are, where it is see-through, how many inks it takes. It only reads
// numbers, so it runs without a browser. What it finds is a hint, not a promise about how a print turns out.
import {rgbOf} from './adjust.js'
import {sweep} from './far.js'
import {calmParts,inksOf,lab} from './palette.js'

// How far every marked place is from the nearest place that is not marked, or the other way round.
function far(mask,w,h,on){const f=new Float32Array(w*h);for(let i=0;i<f.length;i++)f[i]=!!mask[i]===on?0:1e20;sweep(f,w,h);return f}
// Parts of `mask` where a round brush of this width does not fit. Sharp corners do not count: they only lose their tip.
export function tooThin(mask,w,h,width){
 const r=width/2,out=new Uint8Array(w*h);if(r<.75)return out
 const inside=far(mask,w,h,false),core=new Uint8Array(w*h),r2=(r-.25)**2;for(let i=0;i<core.length;i++)core[i]=inside[i]>=r2?1:0
 const near=far(core,w,h,true),most=(r*1.7+.8)**2;for(let i=0;i<out.length;i++)out[i]=mask[i]&&near[i]>most?1:0;return out
}
// Marked places that touch are one spot. Gives the size and the box of each.
export function spotsOf(mask,w,h,least=1){
 const seen=new Uint8Array(w*h),stack=new Int32Array(w*h),out=[]
 for(let i=0;i<mask.length;i++){
  if(!mask[i]||seen[i])continue;let n=0,top=0,x0=w,y0=h,x1=0,y1=0;stack[top++]=i;seen[i]=1
  while(top){const j=stack[--top],x=j%w,y=(j-x)/w;n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const k=Y*w+X;if(mask[k]&&!seen[k]){seen[k]=1;stack[top++]=k}}}
  if(n>=least)out.push({n,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1})
 }
 return out.sort((a,b)=>b.n-a.n)
}
const near=(d,i,j)=>{const m=i+((j-i)/12*6)|0,a=i*4,b=m*4,c=j*4;let ok=true;for(let k=0;k<3;k++){const lo=Math.min(d[a+k],d[c+k])-3,hi=Math.max(d[a+k],d[c+k])+3;if(d[b+k]<lo||d[b+k]>hi)ok=false}return ok&&(Math.abs(d[a]-d[b])+Math.abs(d[a+1]-d[b+1])+Math.abs(d[a+2]-d[b+2])>0||Math.abs(d[c]-d[b])+Math.abs(d[c+1]-d[b+1])+Math.abs(d[c+2]-d[b+2])<9)}
// A pale rim, left over when a white background was cut away too loosely: the outermost pixels are nearly white while the artwork just
// behind them is clearly darker. White artwork does not count, because it is white further in as well.
export function paleRim(data,solid,toClear,w,h){
 const mask=new Uint8Array(w*h),R=6,ways=[[R,0],[-R,0],[0,R],[0,-R],[4,4],[4,-4],[-4,4],[-4,-4]];let all=0,pale=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!solid[i]||toClear[i]>4)continue;let best=-1,far=toClear[i]+8;for(const [a,b] of ways){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(solid[j]&&toClear[j]>far){far=toClear[j];best=j}}
  if(best<0)continue;all++;const lo=Math.min(data[i*4],data[i*4+1],data[i*4+2]),dark=(data[best*4]*3+data[best*4+1]*6+data[best*4+2])/10;if(lo>205&&dark<165){mask[i]=1;pale++}}
 return {share:all?pale/all:0,mask}
}
// `perMm` is how many of these pixels make a millimeter in print. `line` and `gap` are millimeters.
export function survey(data,w,h,{perMm,line=0,gap=0}){
 const n=w*h,solid=new Uint8Array(n),clear=new Uint8Array(n),full=new Uint8Array(n);let ink=0,semi=0,faint=0,opaque=0
 for(let i=0;i<n;i++){const a=data[i*4+3];if(a>=128){solid[i]=1;ink++}if(a<24)clear[i]=1;if(a>231){full[i]=1;opaque++}}
 if(!ink)return {empty:true}
 // Edges of artwork are always a little soft. Only see-through parts that are wider than an edge count.
 const toFull=far(full,w,h,true),toClear=far(clear,w,h,true),soft=new Uint8Array(n),stray=new Uint8Array(n)
 for(let i=0;i<n;i++){const a=data[i*4+3];if(a>=24&&a<=231){if(toFull[i]>9||toClear[i]>9){soft[i]=1;semi++}}else if(a>0&&a<24&&toFull[i]>16){stray[i]=1;faint++}}
 const rim=paleRim(data,solid,toClear,w,h)
 const thin=line?tooThin(solid,w,h,line*perMm):new Uint8Array(n),open=new Uint8Array(n);for(let i=0;i<n;i++)open[i]=solid[i]?0:1
 const closed=gap?tooThin(open,w,h,gap*perMm):new Uint8Array(n),least=Math.max(3,Math.round((.25*perMm)**2))
 // Which edges of the artboard the artwork runs into.
 const cut=[];let t=0,b=0,l=0,r=0;for(let x=0;x<w;x++){t+=solid[x];b+=solid[(h-1)*w+x]}for(let y=0;y<h;y++){l+=solid[y*w];r+=solid[y*w+w-1]}if(t)cut.push('top');if(r)cut.push('right');if(b)cut.push('bottom');if(l)cut.push('left')
 // In a blend the color a little further on is a little different. In solid colors it is the same, or another color altogether.
 const inks=inksOf(calmParts(data,w));let between=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!full[i])continue;for(const j of [x+12<w?i+12:-1,y+12<h?i+12*w:-1]){if(j<0||!full[j])continue;const d=Math.abs(data[i*4]-data[j*4])+Math.abs(data[i*4+1]-data[j*4+1])+Math.abs(data[i*4+2]-data[j*4+2]);if(d>1&&d<150&&near(data,i,j)){between++;break}}}
 return {rim:rim.share,rimMask:rim.mask,ink,share:ink/n,opaque:opaque/n,soft:Math.min(1,semi/ink),softMask:soft,stray:faint/n,strayMask:stray,thin,thinSpots:spotsOf(thin,w,h,least),closed,gapSpots:spotsOf(closed,w,h,least),cut,frame:(t+b)/(2*w)>.97&&(l+r)/(2*h)>.97,inks,blends:between/ink}
}
// Screens glow brighter than ink can. This is a rough line, not the range of any real printer.
export function tooBright(color){const [L,a,b]=lab(...rgbOf(color)),c=Math.hypot(a,b),h=Math.atan2(b,a)*180/Math.PI,most=h>100&&h<175?.17:h>=175||h<-60?.17:h>-60&&h<10?.21:.235;return c>most&&L>.5}
