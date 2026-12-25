// Reads what kind of artwork a picture is and what its closed-in areas are: a counter such as the inside of an O, which is background, or
// a part of the artwork that happens to have the color of the background, such as a white bolt on a blue badge. Only numbers go in and out.
import {look,place,tableOf,unlike} from './backdrop.js'
import {lab} from './palette.js'

const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
// Splits a sheet into parts that hang together. `on` says which pixels count, `corners` if touching at a corner is enough.
function parts(on,w,h,corners){
 const n=w*h,id=new Int32Array(n),list=new Int32Array(n),out=[null];let e=0
 for(let s=0;s<n;s++){
  if(id[s]||!on[s])continue;const k=out.length,from=e;list[e++]=s;id[s]=k;let x0=w,y0=h,x1=0,y1=0
  for(let q=from;q<e;q++){const i=list[q],x=i%w,y=(i-x)/w;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v||!corners&&u&&v)continue;const X=x+u,Y=y+v;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!id[j]&&on[j]){id[j]=k;list[e++]=j}}}
  out.push({k,from,to:e,size:e-from,x0,y0,x1,y1})
 }return {id,list,all:out}
}
// How far every pixel is from the nearest one that is off.
function depth(on,w,h){
 const f=new Float32Array(w*h),D=1.4142;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(!on[i])continue;let m=1e9;if(x)m=f[i-1]+1;else m=1;if(y){m=Math.min(m,f[i-w]+1,x?f[i-w-1]+D:1,x<w-1?f[i-w+1]+D:1)}else m=1;f[i]=m}
 for(let y=h-1,i=w*h-1;y>=0;y--)for(let x=w-1;x>=0;x--,i--){if(!on[i])continue;let m=f[i];if(x<w-1)m=Math.min(m,f[i+1]+1);else m=1;if(y<h-1)m=Math.min(m,f[i+w]+1,x<w-1?f[i+w+1]+D:1,x?f[i+w-1]+D:1);else m=1;f[i]=m}return f
}
// How much of the shape around a part it fills itself: 1 for a circle or a square, about .5 for a bolt or a star.
function solid(p,list,w){
 const L=new Int32Array(p.y1-p.y0+1).fill(1e9),R=new Int32Array(p.y1-p.y0+1).fill(-1);for(let q=p.from;q<p.to;q++){const i=list[q],x=i%w,y=(i-x)/w-p.y0;if(x<L[y])L[y]=x;if(x+1>R[y])R[y]=x+1}
 const pts=[];for(let y=0;y<L.length;y++)if(R[y]>=0)pts.push([L[y],y],[L[y],y+1],[R[y],y],[R[y],y+1]);pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=s=>{const c=[];for(const q of s){while(c.length>1&&turn(c.at(-2),c.at(-1),q)<=0)c.pop();c.push(q)}c.pop();return c},hull=[...half(pts),...half([...pts].reverse())]
 let a=0;hull.forEach((q,i)=>{const r=hull[(i+1)%hull.length];a+=q[0]*r[1]-r[0]*q[1]});return p.size/Math.max(1,Math.abs(a)/2)
}
// The areas of the background color that the artwork closes in. Each one is `art` (stays) or not, and `sure` or not.
export function closedIn(d,w,h,{refs,tolerance=8,oneInk=false}){
 const n=w*h,t=tableOf(refs),pale=new Uint8Array(n),dark=new Uint8Array(n);for(let i=0,o=0;i<n;i++,o+=4){const p=d[o+3]<8||t[place(d[o],d[o+1],d[o+2])]<=tolerance;pale[i]=p?1:0;dark[i]=p?0:1}
 const P=parts(pale,w,h,false),K=parts(dark,w,h,true),deepP=depth(pale,w,h),deepK=depth(dark,w,h),speck=Math.max(6,n*.0004),out=[]
 for(const k of K.all)if(k){k.thick=0;k.kids=[];k.open=k.x0===0||k.y0===0||k.x1===w-1||k.y1===h-1;for(let q=k.from;q<k.to;q++)k.thick=Math.max(k.thick,deepK[K.list[q]])}
 // What lies next to what. A piece of artwork next to the open background is not inside anything.
 for(const p of P.all){if(!p)continue;p.open=p.x0===0||p.y0===0||p.x1===w-1||p.y1===h-1;p.by=new Map();p.deep=0;p.at=P.list[p.from];for(let q=p.from;q<p.to;q++){const i=P.list[q],x=i%w;if(deepP[i]>p.deep){p.deep=deepP[i];p.at=i}for(const j of [x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&K.id[j])p.by.set(K.id[j],(p.by.get(K.id[j])||0)+1)}if(p.open)for(const k of p.by.keys())K.all[k].open=true}
 const around=(a,b)=>a.x0<=b.x0&&a.y0<=b.y0&&a.x1>=b.x1&&a.y1>=b.y1
 for(const p of P.all){if(!p||p.open)continue;const near=[...p.by.keys()].map(k=>K.all[k]),ring=near.filter(k=>around(k,p)).sort((a,b)=>a.size-b.size)[0]||null;p.ring=ring;p.holds=near.filter(k=>k!==ring&&k.size>Math.max(12,p.size*.004));for(const k of p.holds)k.home=p;ring?.kids.push(p);out.push(p)}
 const tiny=out.filter(p=>p.size<speck).length,texture=tiny>24||tiny>8&&tiny>out.length*.8&&K.all.length>60
 // From the outside in, so a letter on a white label knows that the label stays.
 for(const p of out.sort((a,b)=>(b.x1-b.x0)*(b.y1-b.y0)-(a.x1-a.x0)*(a.y1-a.y0))){
  p.speck=p.size<speck;p.solid=p.speck?1:solid(p,P.list,w);p.sure=true
  if(texture&&oneInk){p.art=p.holds.length>0&&!p.speck&&p.solid>.8&&p.size>n*.01;continue}
  if(p.holds.length||p.ring?.home?.art){p.art=true;continue}
  if(texture&&p.speck){p.art=true;p.sure=false;continue}
  if(p.solid<.84){p.art=true;continue}
  // A small round spot in the middle of a wide surface is a drawing on it. The hole of a letter is about as wide as its strokes.
  if(p.ring&&p.ring.thick>p.deep*3.2){p.art=true;p.sure=p.speck;continue}
  p.art=false;p.sure=!p.ring||p.ring.kids.length<4
 }
 for(const k of K.all){if(!k||!k.kids.length||texture&&oneInk)continue;const big=k.kids.filter(p=>!p.speck);if(k.kids.some(p=>p.art&&!p.speck)||big.length>3)for(const p of k.kids)if(!p.art){p.art=true;p.sure=false}}
 // Letters with an outline: the inside of an I is as plain as the hole of an O, but its neighbors show that the fill belongs to them.
 for(const p of out)if(!p.art&&!p.speck&&p.ring&&p.size>p.ring.size*.9&&out.some(q=>q.art&&q.ring&&q.ring!==p.ring&&!q.speck&&q.solid<.84&&q.ring.thick/p.ring.thick>.65&&q.ring.thick/p.ring.thick<1.5)){p.art=true;p.sure=false}
 // One ring with one hole could be an O and could be a badge.
 const large=out.filter(p=>!p.speck);if(large.length===1&&!large[0].art&&large[0].size>n*.12)large[0].sure=false
 return {texture,specks:tiny,pieces:K.all.filter(k=>k&&k.size>5).length,small:K.all.filter(k=>k&&k.size>2&&k.size<speck).length,areas:out.map(p=>({x:(p.at%w+.5)/w,y:(Math.floor(p.at/w)+.5)/h,size:p.size/n,deep:p.deep,art:!!p.art,sure:p.sure,speck:p.speck,box:[p.x0/w,p.y0/h,(p.x1+1)/w,(p.y1+1)/h]}))}
}
// How many clearly different colors the artwork has, and how much of it is edges.
export function measure(d,w,h,back){
 const hop=Math.max(1,Math.round(Math.sqrt(w*h/90000))),seen=new Map();let live=0,edge=0,slope=0;for(let y=hop;y<h-hop;y+=hop)for(let x=hop;x<w-hop;x+=hop){const o=(y*w+x)*4;if(d[o+3]<128)continue;const c=[d[o],d[o+1],d[o+2]];if(back&&Math.abs(c[0]-back[0])+Math.abs(c[1]-back[1])+Math.abs(c[2]-back[2])<24)continue;live++;const q=o+4,z=o+w*4,by=Math.max(Math.abs(d[o]-d[q])+Math.abs(d[o+1]-d[q+1])+Math.abs(d[o+2]-d[q+2]),Math.abs(d[o]-d[z])+Math.abs(d[o+1]-d[z+1])+Math.abs(d[o+2]-d[z+2]));if(by>90)edge++;else if(by>0)slope++;const k=(c[0]>>4)<<8|(c[1]>>4)<<4|c[2]>>4;seen.set(k,(seen.get(k)||0)+1)}
 const groups=[];for(const [k,v] of [...seen].sort((a,b)=>b[1]-a[1])){if(v<live*.003)continue;const c=lab(((k>>8)*16+8)/255,((k>>4&15)*16+8)/255,((k&15)*16+8)/255),g=groups.find(g=>unlike(g.c,c)<9);if(g)g.n+=v;else groups.push({c,n:v})}
 return {inks:groups.filter(g=>g.n>live*.012).length,edges:live?edge/live:0,slope:live?slope/live:0,live:live*hop*hop/(w*h)}
}
// The whole answer: what it is, how its background should go, and what to say about it. Nothing is claimed that was not measured.
export function read(d,w,h){
 const l=look(d,w,h),m=measure(d,w,h,l.rimClear<.6&&l.share>.25?l.color:null)
 // A camera leaves grain everywhere, also in the background. A graphic has clean areas, even when it runs over the border.
 const photo=l.photo||l.flat<.35&&l.noise>1&&m.slope>.6||l.share<.72&&m.slope>.5&&l.colors>26,plain=!photo&&l.color&&(l.share>.72||l.share>.25&&l.noise<1&&l.flat>.75),
 near=(a,b)=>unlike(lab(...a.map(v=>v/255)),lab(...b.map(v=>v/255))),back=l.color?near(l.color,[255,255,255])<4.5?'white':near(l.color,[0,0,0])<17?'black':'color':'',tolerance=Math.round(clamp(l.noise*1.6+3,4,24))
 const inside=l.rimClear<=.6&&plain?closedIn(d,w,h,{refs:[l.color],tolerance,oneInk:l.oneInk}):{areas:[],specks:0,small:0,pieces:0,texture:false}
 const fine=inside.texture||inside.small>60||m.edges>.3,shades=m.inks>9||m.slope>.45&&l.colors>14,out={look:l,...m,inside,back,tolerance,plain:!!plain,fine,shades}
 if(l.rimClear>.6)return {...out,kind:photo?'photo':fine||shades?'illustration':'logo',way:'clear',sure:true}
 if(photo)return {...out,kind:'photo',way:'subject',sure:l.share>.75}
 if(!plain)return {...out,kind:l.colors>26||shades||fine?'illustration':'logo',way:'subject',sure:false}
 const big=inside.areas.filter(a=>!a.speck);return {...out,kind:fine||shades?'illustration':'logo',way:'color',sure:l.share>.9&&big.every(a=>a.sure),doubt:big.filter(a=>!a.sure).length}
}
