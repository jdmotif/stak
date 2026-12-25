// Brushes that work on what is already there: clone, repair, smudge, blur, sharpen, lighten, darken, color and pattern.
// They run on the same tiles as the brush, so a stroke is one step back and only the tiles it touched take memory.
import {canvasOf} from '../mockup/noise.js'
import {blur} from './blur.js'
import {Stroke} from './brush.js'
import {copyTile,keyOf,Tile,TILE,tilesIn} from './surface.js'
import {at,boxOf,corners,move,mul} from './matrix.js'

export const retouchKinds={
 clone:{name:'Clone',step:'Clone',icon:'copy',make:true,strength:1,size:140,hint:'Hold Alt and click where to copy from. Then paint.'},
 repair:{name:'Spot repair',step:'Repair',icon:'repair',make:true,strength:1,size:60,hint:'Paint over dust, a scratch or a small mark. It is filled with what is around it when you let go.'},
 smudge:{name:'Smudge',step:'Smudge',icon:'smudge',strength:.75,size:90,hint:'Drag wet paint along.'},
 blur:{name:'Blur',step:'Blur',icon:'drop',strength:.8,size:140,hint:'Paint where it should get softer. More strokes blur more.'},
 sharpen:{name:'Sharpen',step:'Sharpen',icon:'sharp',strength:.5,size:140,hint:'Paint where edges should be crisper. It can’t bring back detail that is not in the picture.'},
 lighten:{name:'Lighten',step:'Lighten',icon:'lighting',strength:.35,size:200,hint:'Paint light into the shadows, the middle or the highlights.'},
 darken:{name:'Darken',step:'Darken',icon:'tone',strength:.35,size:200,hint:'Paint shade into the shadows, the middle or the highlights.'},
 color:{name:'Color strength',step:'Color strength',icon:'colors',strength:.5,size:200,hint:'Makes colors stronger, or takes them away.'},
 cutout:{name:'Erase a color',step:'Erase a color',icon:'eraser',strength:1,size:160,hint:'The color under the first click goes away, everything else stays.'},
 pattern:{name:'Pattern',step:'Pattern stroke',icon:'materials',make:true,strength:1,size:200,hint:'Paints with a pattern. The pattern lies still, so strokes fit together.'}
}
export const retouchStart={kind:'clone',from:'all',aligned:true,match:false,radius:6,range:'middle',more:true,tolerance:36,look:'checker',scale:120,ground:'',each:{}}
const context=c=>c.getContext('2d',{willReadFrequently:true}),clamp=(v,a=0,b=255)=>v<a?a:v>b?b:v
// What the pixels of one tile turn into at full strength.
const light=(r,g,b)=>(.2126*r+.7152*g+.0722*b)/255
const inRange=(l,range)=>range==='shadows'?(1-l)**2:range==='highlights'?l*l:4*l*(1-l)*.75+.25
export function retone(d,kind,{range='middle',more=true}={}){
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue;const l=light(d[i],d[i+1],d[i+2])
  if(kind==='color'){const g=l*255,k=more?1.8:0;for(let c=0;c<3;c++)d[i+c]=clamp(g+(d[i+c]-g)*k)}
  else{const w=inRange(l,range)*.6;for(let c=0;c<3;c++)d[i+c]=kind==='lighten'?d[i+c]+(255-d[i+c])*w:d[i+c]*(1-w)}
 }return d
}
// Fills a hole from its edges inwards, like a soap film. `v` has 4 numbers for each pixel, `known` says where they count.
export function film(v,known,w,h){
 const out=Float32Array.from(v);if(w<2&&h<2)return out
 const W=(w+1)>>1,H=(h+1)>>1,small=new Float32Array(W*H*4),weight=new Float32Array(W*H);let holes=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!known[i]){holes++;continue}const j=(y>>1)*W+(x>>1);weight[j]++;for(let c=0;c<4;c++)small[j*4+c]+=v[i*4+c]}
 if(!holes||holes===w*h)return out
 for(let j=0;j<W*H;j++)if(weight[j])for(let c=0;c<4;c++)small[j*4+c]/=weight[j]
 const low=film(small,weight,W,H),open=[]
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(known[i])continue;open.push(i);const u=Math.min(W-1,Math.max(0,x/2-.25)),t=Math.min(H-1,Math.max(0,y/2-.25)),a=Math.floor(u),b=Math.floor(t),e=Math.min(W-1,a+1),f=Math.min(H-1,b+1),p=u-a,q=t-b;for(let c=0;c<4;c++)out[i*4+c]=(low[(b*W+a)*4+c]*(1-p)+low[(b*W+e)*4+c]*p)*(1-q)+(low[(f*W+a)*4+c]*(1-p)+low[(f*W+e)*4+c]*p)*q}
 for(let n=0;n<6;n++)for(const i of open){const x=i%w,y=(i-x)/w;for(let c=0;c<4;c++){let s=0,k=0;if(x){s+=out[(i-1)*4+c];k++}if(x<w-1){s+=out[(i+1)*4+c];k++}if(y){s+=out[(i-w)*4+c];k++}if(y<h-1){s+=out[(i+w)*4+c];k++}out[i*4+c]=s/k}}
 return out
}
const pre=d=>{const o=new Float32Array(d.length);for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;o[i]=d[i]*a;o[i+1]=d[i+1]*a;o[i+2]=d[i+2]*a;o[i+3]=d[i+3]}return o}
const post=(v,d)=>{for(let i=0;i<d.length;i+=4){const a=clamp(v[i+3]);d[i+3]=a;if(a<.5){d[i]=d[i+1]=d[i+2]=0;continue}for(let c=0;c<3;c++)d[i+c]=clamp(v[i+c]*255/a)}return d}
// Puts `src` into the hole of `dst` and bends its colors until the edges fit. All of them w by h, `hole` holds 1 where it is new.
export function fit(dst,src,hole,w,h){
 const a=pre(dst),b=pre(src),off=new Float32Array(a.length),known=new Uint8Array(w*h)
 for(let i=0;i<w*h;i++)if(!hole[i]){known[i]=1;for(let c=0;c<4;c++)off[i*4+c]=a[i*4+c]-b[i*4+c]}
 const s=film(off,known,w,h);for(let i=0;i<w*h;i++)if(hole[i])for(let c=0;c<4;c++)a[i*4+c]=b[i*4+c]+s[i*4+c]
 return post(a,new Uint8ClampedArray(dst.length))
}
const MASK='#000000'
export class Retouch extends Stroke{
 // `sample(ctx,matrix)` draws what lies under everything, in artboard pixels. Without it the layer's own pixels are used.
 // `offset` leads from the place where the pointer is to the place that is copied, in artboard pixels.
 constructor({kind,set,sample=null,offset=null,brush,...rest}){
  super({...rest,brush:{...brush,opacity:1},color:MASK});this.kind=kind;this.set=set;this.sample=sample;this.offset=offset||[0,0];this.strength=brush.opacity??1;this.made=new Map();this.reach=Math.hypot(this.into[0],this.into[1])
  this.mixed=canvasOf(TILE);if(kind==='smudge'){this.hand=null;this.wet=new Set()}
 }
 stamp(x,y,size,flow,turn){
  if(this.kind==='smudge')return this.drag(x,y,size)
  if(this.kind==='cutout'&&!this.ref){const [u,v]=at(this.into,x,y),d=context(this.area2(Math.floor(u),Math.floor(v),1,1)).getImageData(0,0,1,1).data;this.ref=d[3]?[...d.slice(0,3)]:null;if(!this.ref)return}
  super.stamp(x,y,size,flow,turn)
 }
 // Pixels of the source, for a box in the layer. Whole pixels, moved by the offset.
 area2(x,y,w,h){
  const c=canvasOf(w,h),t=context(c),[ox,oy]=this.offset
  if(this.sample){this.sample(t,mul(move(-x,-y),mul(this.into,move(-ox,-oy))));t.setTransform(1,0,0,1,0,0);return c}
  const dx=Math.round(this.into[0]*ox+this.into[2]*oy),dy=Math.round(this.into[1]*ox+this.into[3]*oy);this.base.lay(t,{x:x+dx,y:y+dy,w,h},0);return c
 }
 content(key,b){
  let c=this.made.get(key);if(c!==undefined)return c;const X=b.x*TILE,Y=b.y*TILE,{kind,set}=this
  if(kind==='clone'||kind==='pattern')c=this.area2(X,Y,TILE,TILE)
  else if(kind==='blur'||kind==='sharpen'){
   const r=Math.max(.4,(kind==='blur'?set.radius:Math.max(.8,set.radius/4))*this.reach),n=Math.ceil(r*3)+2,big=this.area2(X-n,Y-n,TILE+n*2,TILE+n*2);blur(big,big.width,big.height,r);c=canvasOf(TILE);const t=context(c);t.drawImage(big,-n,-n)
   if(kind==='sharpen'){const own=context(this.area2(X,Y,TILE,TILE)).getImageData(0,0,TILE,TILE),soft=t.getImageData(0,0,TILE,TILE).data,d=own.data;for(let i=0;i<d.length;i+=4)if(d[i+3]&&soft[i+3])for(let k=0;k<3;k++)d[i+k]=clamp(d[i+k]+(d[i+k]-soft[i+k])*1.6);t.putImageData(own,0,0)}
  }else if(kind==='cutout'){
   c=this.area2(X,Y,TILE,TILE);const t=context(c),i=t.getImageData(0,0,TILE,TILE),d=i.data,[R,G,B]=this.ref,a=set.tolerance;for(let o=0;o<d.length;o+=4){const n=Math.max(Math.abs(d[o]-R),Math.abs(d[o+1]-G),Math.abs(d[o+2]-B));d[o+3]=d[o+3]?255*clamp((a*1.35+3-n)/(a*.6+3),0,1):0}t.putImageData(i,0,0)
  }else{c=this.area2(X,Y,TILE,TILE);const t=context(c),i=t.getImageData(0,0,TILE,TILE);retone(i.data,kind,set);t.putImageData(i,0,0)}
  this.made.set(key,c);return c
 }
 // The strokes so far as a mask, with the content in it.
 through(key,b){const x=context(this.mixed);x.globalCompositeOperation='copy';x.drawImage(this.held(key,b),0,0);x.globalCompositeOperation='source-in';x.drawImage(this.content(key,b),0,0);return this.mixed}
 press(){
  if(this.kind==='smudge')return
  for(const key of this.touched){
   const b=this.buffers.get(key),old=this.base.tiles.get(key);let t=this.surface.tiles.get(key)
   if(!t||t===old){t=new Tile(copyTile(old));this.surface.tiles.set(key,t)}else{const x=context(t.canvas);x.globalCompositeOperation='copy';x.globalAlpha=1;if(old)x.drawImage(old.pixels,0,0);else x.clearRect(0,0,TILE,TILE)}
   t.small=[];const x=context(t.canvas);x.globalCompositeOperation='source-over';x.globalAlpha=this.strength
   // Repairing happens when the hand is up. Until then the place is only marked.
   if(this.kind==='repair'){const m=context(this.mixed);m.globalCompositeOperation='copy';m.drawImage(this.held(key,b),0,0);m.globalCompositeOperation='source-in';m.fillStyle='#007aff';m.fillRect(0,0,TILE,TILE);x.globalAlpha=.45;x.drawImage(this.mixed,0,0)}
   else if(this.kind==='clone'||this.kind==='pattern'){x.globalCompositeOperation=this.alphaLock?'source-atop':'source-over';x.drawImage(this.through(key,b),0,0)}
   else if(this.kind==='cutout'){x.globalCompositeOperation='destination-out';x.drawImage(this.through(key,b),0,0)}
   else{x.globalCompositeOperation='destination-out';x.drawImage(this.held(key,b),0,0);x.globalCompositeOperation='lighter';x.drawImage(this.through(key,b),0,0)}
   x.globalAlpha=1;x.globalCompositeOperation='source-over'
  }
  if(this.touched.size)this.surface.known=this.surface.exact=null;this.touched.clear()
 }
 // ----- Smudge: the hand carries paint from dab to dab.
 drag(x,y,size){
  const [cx,cy]=at(this.into,x,y),d=Math.max(3,Math.min(1200,Math.ceil(size*this.reach)))+2,X=Math.round(cx-d/2),Y=Math.round(cy-d/2),k=this.strength,hold=new Map()
  const tile=([tx,ty])=>{const key=keyOf(tx,ty),old=this.base.tiles.get(key);let t=this.surface.tiles.get(key);if(!t){if(this.alphaLock)return null;t=new Tile(copyTile(null));this.surface.tiles.set(key,t)}else if(t===old){t=new Tile(copyTile(old));this.surface.tiles.set(key,t)}t.small=[];this.wet.add(key);return t}
  const box={x:X,y:Y,w:d,h:d},grab=c=>{const t=context(c);t.globalCompositeOperation='copy';t.fillStyle='#0000';t.fillRect(0,0,d,d);t.globalCompositeOperation='source-over';for(const [tx,ty] of tilesIn(box)){const s=this.surface.tiles.get(keyOf(tx,ty));if(s)t.drawImage(s.pixels,tx*TILE-X,ty*TILE-Y)}return c}
  if(!this.hand||this.hand.width!==d){this.hand=grab(canvasOf(d));this.spare1=canvasOf(d);this.spare2=canvasOf(d);return}
  // The dab, cut by the selection and the edge of the artboard.
  const m=context(this.spare1);m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='copy';m.globalAlpha=k;m.drawImage(this.dabOf(d),0,0);m.globalAlpha=1;m.globalCompositeOperation='destination-in';m.beginPath();this.edge.forEach(([px,py])=>m.lineTo(px-X,py-Y));m.closePath();m.fill()
  if(this.area){const g=context(this.spare2);g.globalCompositeOperation='copy';g.fillStyle='#0000';g.fillRect(0,0,d,d);g.globalCompositeOperation='source-over';for(const [tx,ty] of tilesIn(box))g.drawImage(this.gateAt(tx,ty),tx*TILE-X,ty*TILE-Y);m.drawImage(this.spare2,0,0)}
  const p=context(this.spare2);p.globalCompositeOperation='copy';p.drawImage(this.spare1,0,0);p.globalCompositeOperation='source-in';p.drawImage(this.hand,0,0)
  for(const c of tilesIn(box)){const t=tile(c);if(!t)continue;const q=context(t.canvas),u=X-c[0]*TILE,v=Y-c[1]*TILE;q.globalAlpha=1;q.globalCompositeOperation='destination-out';q.drawImage(this.spare1,u,v);q.globalCompositeOperation='lighter';q.drawImage(this.spare2,u,v);q.globalCompositeOperation='source-over'}
  grab(this.hand);this.surface.known=this.surface.exact=null;this.mark(boxOf(corners([size/d,0,0,size/d,x,y],{x:-d/2-2,y:-d/2-2,w:d+4,h:d+4})))
 }
 finish(){
  if(this.kind==='repair'||this.kind==='clone'&&this.set.match)this.heal()
  if(this.wet)for(const key of this.wet){const t=this.surface.tiles.get(key);if(t?.empty)this.surface.tiles.delete(key)}
  this.made.clear();return super.finish()
 }
 // Copies a piece from near by, or from the place that was picked, and fits its colors to the edges.
 heal(){
  const T=TILE,keys=[...this.buffers.values()];if(!keys.length)return
  const x0=Math.min(...keys.map(b=>b.x))*T,y0=Math.min(...keys.map(b=>b.y))*T,x1=Math.max(...keys.map(b=>b.x+1))*T,y1=Math.max(...keys.map(b=>b.y+1))*T,full=canvasOf(x1-x0,y1-y0),f=context(full);for(const b of keys)f.drawImage(this.held(keyOf(b.x,b.y),b),b.x*T-x0,b.y*T-y0)
  const md=f.getImageData(0,0,x1-x0,y1-y0).data;let ax=1/0,ay=1/0,bx=-1,by=-1;for(let y=0,o=3;y<y1-y0;y++)for(let x=0;x<x1-x0;x++,o+=4)if(md[o]>3){if(x<ax)ax=x;if(x>bx)bx=x;if(y<ay)ay=y;if(y>by)by=y}if(bx<0)return
  // Large places are worked out at a smaller size, only the texture keeps every pixel.
  const pad=Math.max(12,Math.round(Math.min(bx-ax,by-ay)*.3)),X=x0+ax-pad,Y=y0+ay-pad,w=bx-ax+1+pad*2,h=by-ay+1+pad*2,hole=new Uint8Array(w*h),cover=new Uint8ClampedArray(w*h);for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++){const a=md[(y*(x1-x0)+x)*4+3];cover[(y-ay+pad)*w+x-ax+pad]=a;if(a>3)hole[(y-ay+pad)*w+x-ax+pad]=1}
  const off=this.offset;this.offset=[0,0];const dst=context(this.area2(X,Y,w,h)).getImageData(0,0,w,h).data;let src=null
  if(this.kind==='clone'){this.offset=off;src=context(this.area2(X,Y,w,h)).getImageData(0,0,w,h).data}
  else{
   // The best neighbor is the one whose edges differ from ours by one even amount.
   const ring=[];for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(!hole[y*w+x])ring.push(y*w+x);const step=Math.max(1,Math.floor(ring.length/1500)),far=Math.hypot(w,h),back=(x,y)=>at([1,0,0,1,0,0],x,y);let best=1/0
   const around=canvasOf(w*3,h*3),ac=context(around);ac.drawImage(this.area2(X-w,Y-h,w*3,h*3),0,0);const ad=ac.getImageData(0,0,w*3,h*3).data
   for(const d of [.55,.8,1])for(let k=0;k<16;k++){
    const a=k*Math.PI/8,dx=Math.round(Math.cos(a)*w*d),dy=Math.round(Math.sin(a)*h*d);let clash=false;for(let i=0;i<w*h&&!clash;i+=3)if(hole[i]){const x=i%w+dx,y=Math.floor(i/w)+dy;if(x>=0&&y>=0&&x<w&&y<h&&hole[y*w+x])clash=true}if(clash)continue
    let n=0;const s=[0,0,0,0],q=[0,0,0,0];for(let r=0;r<ring.length;r+=step){const i=ring[r],o=((Math.floor(i/w)+dy+h)*w*3+i%w+dx+w)*4;for(let c=0;c<4;c++){const e=dst[i*4+c]-ad[o+c];s[c]+=e;q[c]+=e*e}n++}
    let cost=0;for(let c=0;c<4;c++)cost+=q[c]/n-(s[c]/n)**2*.85;cost*=1+d*.05;if(cost<best){best=cost;src=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)src.set(ad.subarray(((y+dy+h)*w*3+dx+w)*4,((y+dy+h)*w*3+dx+w+w)*4),y*w*4)}
   }src||=new Uint8ClampedArray(w*h*4)
  }
  const done=canvasOf(w,h),dc=context(done),img=new ImageData(fit(dst,src,hole,w,h),w,h);dc.putImageData(img,0,0);this.offset=off
  const veil=canvasOf(w,h),vc=context(veil),vi=vc.createImageData(w,h);for(let i=0;i<w*h;i++)vi.data[i*4+3]=cover[i];vc.putImageData(vi,0,0);const patch=canvasOf(w,h),pc=context(patch);pc.drawImage(veil,0,0);pc.globalCompositeOperation='source-in';pc.drawImage(done,0,0)
  for(const b of keys){const key=keyOf(b.x,b.y),t=new Tile(copyTile(this.base.tiles.get(key))),x=context(t.canvas),u=X-b.x*T,v=Y-b.y*T;x.globalAlpha=this.strength
   // On its own layer the patch lies on top. On the layer itself it takes the place of what was there.
   if(this.sample)x.drawImage(patch,u,v);else{x.globalCompositeOperation='destination-out';x.drawImage(veil,u,v);x.globalCompositeOperation='lighter';x.drawImage(patch,u,v)}
   x.globalAlpha=1;x.globalCompositeOperation='source-over';this.surface.tiles.set(key,t)}
  this.mark({x:0,y:0,w:this.page.w,h:this.page.h})
 }
 get used(){return this.buffers.size>0||!!this.wet?.size}
}
