// Selections. A selection is a painted sheet over the artboard: what is painted is selected, and half painted is half selected. So soft
// edges, undo and saving work the same way as for paint, and a sheet costs only the tiles it touches.
import {canvasOf} from '../mockup/noise.js'
import {blur,steps} from './blur.js'
import {trace} from './paths.js'
import {Surface,Tile,TILE,copyTile,keyOf,tilesIn} from './surface.js'
import {boxOf,corners,grow as wider,invert as back,meet,move,mul} from './matrix.js'

const ctxOf=c=>c.getContext('2d',{willReadFrequently:true})
let solid=null
// One full tile for all of them.
const full=()=>{if(!solid){const c=canvasOf(TILE);ctxOf(c).fillRect(0,0,TILE,TILE);solid=new Tile(c);solid.pack=()=>{};solid.whole=true}return solid}
const alphaOf=(c,w=TILE,h=TILE)=>ctxOf(c).getImageData(0,0,w,h).data
function settle(tiles,key,canvas){const d=alphaOf(canvas);let any=false,all=true;for(let i=3;i<d.length;i+=4){if(d[i])any=true;if(d[i]<255)all=false}if(any)tiles.set(key,all?full():new Tile(canvas))}
const pageOf=d=>({x:0,y:0,w:d.w,h:d.h})
// Paints a selection: `paint` draws on the artboard's own pixels, inside `box`.
export function draw(d,box,paint){
 const tiles=new Map(),b=meet(wider(box,2),pageOf(d));if(!b)return new Surface()
 for(const [x,y] of tilesIn(b)){const c=canvasOf(TILE),t=ctxOf(c);t.translate(-x*TILE,-y*TILE);t.beginPath();t.rect(0,0,d.w,d.h);t.clip();t.fillStyle=t.strokeStyle='#000';paint(t);settle(tiles,keyOf(x,y),c)}return new Surface(tiles)
}
export const all=d=>draw(d,pageOf(d),x=>x.fillRect(0,0,d.w,d.h))
const op={add:'source-over',cut:'destination-out',meet:'destination-in'}
export function combine(a,b,how){
 if(how==='new'||!a)return how==='cut'||how==='meet'?new Surface():b
 const tiles=new Map(a.tiles),keys=how==='meet'?a.tiles.keys():b.tiles.keys()
 for(const k of [...keys]){
  const s=a.tiles.get(k),t=b.tiles.get(k);if(how==='add'&&(!s||t.whole)){tiles.set(k,t);continue}if(how==='add'&&s.whole)continue
  if(how==='meet'&&!t){tiles.delete(k);continue}if(how==='meet'&&t.whole)continue;if(how==='cut'&&(!s||t.whole)){tiles.delete(k);continue}
  const c=copyTile(s),x=ctxOf(c);x.globalCompositeOperation=op[how];x.drawImage(t.pixels,0,0);tiles.delete(k);settle(tiles,k,c)
 }return new Surface(tiles)
}
export const invert=(d,a)=>a?combine(all(d),a,'cut'):all(d)
// Runs over every tile that can change when pixels look `pad` around them. `fn` gets the padded tile and returns its middle.
function around(d,a,pad,fn){
 const tiles=new Map(),b=meet(wider(a.box,pad),pageOf(d)),reach=Math.ceil(pad/TILE),size=TILE+pad*2;if(!b)return new Surface()
 for(const [x,y] of tilesIn(b)){
  let whole=true,none=true;for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){const t=a.tiles.get(keyOf(x+i,y+j));if(t)none=false;if(!t?.whole)whole=false}
  if(none)continue;if(whole){tiles.set(keyOf(x,y),full());continue}
  const c=canvasOf(size);a.lay(ctxOf(c),{x:x*TILE-pad,y:y*TILE-pad,w:size,h:size},0);const o=canvasOf(TILE),q=ctxOf(o);q.beginPath();q.rect(-x*TILE,-y*TILE,d.w,d.h);q.clip();q.drawImage(fn(c,size),-pad,-pad);settle(tiles,keyOf(x,y),o)
 }return new Surface(tiles)
}
export const feather=(d,a,n)=>around(d,a,Math.ceil(n*1.5)+2,(c,s)=>blur(c,s,s,n/2))
export const smooth=(d,a,n)=>around(d,a,Math.ceil(n*1.5)+2,(c,s)=>{blur(c,s,s,n/2);const x=ctxOf(c),i=x.getImageData(0,0,s,s);steps(i.data,.5-Math.min(.45,.6/n),.5+Math.min(.45,.6/n));x.putImageData(i,0,0);return c})
// Distance to the nearest marked pixel, by lowest parabolas (Felzenszwalb and Huttenlocher).
export function distance(mark,w,h){
 const INF=1e9,f=new Float32Array(w*h);for(let i=0;i<f.length;i++)f[i]=mark[i]?0:INF
 const n=Math.max(w,h),v=new Int32Array(n),z=new Float32Array(n+1),g=new Float32Array(n)
 const line=(o,s,m)=>{let k=0;for(let i=0;i<m;i++)g[i]=f[o+i*s];v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<m;q++){let p;do{const r=v[k];p=((g[q]+q*q)-(g[r]+r*r))/(2*q-2*r)}while(p<=z[k]&&--k>-1);k++;v[k]=q;z[k]=p;z[k+1]=INF}k=0;for(let q=0;q<m;q++){while(z[k+1]<q)k++;f[o+q*s]=(q-v[k])**2+g[v[k]]}}
 for(let x=0;x<w;x++)line(x,w,h);for(let y=0;y<h;y++)line(y*w,1,w);for(let i=0;i<f.length;i++)f[i]=Math.sqrt(f[i]);return f
}
// Moves the edge out, or in with a number below zero.
export const grow=(d,a,n)=>around(d,a,Math.ceil(Math.abs(n))+2,(c,s)=>{
 const x=ctxOf(c),i=x.getImageData(0,0,s,s),p=i.data,mark=new Uint8Array(s*s);for(let j=0;j<mark.length;j++)mark[j]=n>0?p[j*4+3]>127:p[j*4+3]<128
 const far=distance(mark,s,s),r=Math.abs(n);for(let j=0;j<mark.length;j++){const v=Math.min(1,Math.max(0,r-far[j]+.5));p[j*4+3]=(n>0?v:1-v)*255}x.putImageData(i,0,0);return c
})
export const border=(d,a,n)=>{const out=grow(d,a,n/2),inside=grow(d,a,-n/2);return combine(out,inside,'cut')}
// Moves, turns or resizes a selection.
export const transform=(d,a,m)=>draw(d,boxOf(corners(m,a.box)),x=>{const t=x.getTransform(),v=mul([t.a,t.b,t.c,t.d,t.e,t.f],m);lay(x,a,v,{x:0,y:0,w:TILE,h:TILE})})
// Draws a sheet into `ctx` under a matrix, piece by piece on whole pixels.
export function lay(ctx,s,m,part){
 const seen=meet(s.box,wider(boxOf(corners(back(m),part)),2));if(!seen)return
 const x0=Math.floor(seen.x),y0=Math.floor(seen.y),w=Math.ceil(seen.x+seen.w)-x0,h=Math.ceil(seen.y+seen.h)-y0,c=canvasOf(w,h);s.lay(c.getContext('2d'),{x:x0,y:y0,w,h},0);ctx.save();ctx.setTransform(...mul(m,move(x0,y0)));ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0);ctx.restore()
}
// The selection as one tile of a layer that may be moved, turned or resized.
export function gate(area,into,tx,ty){const c=canvasOf(TILE);lay(c.getContext('2d'),area,mul(move(-tx*TILE,-ty*TILE),into),{x:0,y:0,w:TILE,h:TILE});return c}
// Keeps only what is selected of a painted sheet, or with `cut` only the rest.
export function only(surface,area,into,cut=false){
 const tiles=new Map();for(const [k,t] of surface.tiles){const [tx,ty]=k.split(',').map(Number),g=gate(area,into,tx,ty),c=copyTile(t),x=ctxOf(c);x.globalCompositeOperation=cut?'destination-out':'destination-in';x.drawImage(g,0,0);const n=new Tile(c);if(!n.empty)tiles.set(k,n)}return new Surface(tiles)
}
// What some layers paint, tile by tile, as a sheet.
export function picture(painter,d,only=null,background=false,box=null){
 const tiles=new Map();for(const [x,y] of tilesIn(box?meet(box,pageOf(d))||{x:0,y:0,w:0,h:0}:pageOf(d))){const c=canvasOf(TILE);painter.draw(ctxOf(c),d,move(-x*TILE,-y*TILE),{only,background});const t=new Tile(c);if(!t.empty)tiles.set(keyOf(x,y),t)}return new Surface(tiles)
}
export const covered=s=>{const tiles=new Map();for(const [k,t] of s.tiles){const c=copyTile(t),x=ctxOf(c);x.globalCompositeOperation='source-in';x.fillRect(0,0,TILE,TILE);settle(tiles,k,c)}return new Surface(tiles)}
// ----- Selecting by color. `tolerance` is 0 to 255. Pixels next to the edge are taken in part, so the edge stays smooth.
export function similar(painter,d,x,y,{tolerance=32,touching=true,only=null,background=true}={}){
 x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=d.w||y>=d.h)return new Surface()
 const data=new Map(),marks=new Map(),EDGE=24,wide=Math.ceil(d.w/TILE),high=Math.ceil(d.h/TILE)
 const read=(tx,ty)=>{const k=keyOf(tx,ty);let p=data.get(k);if(!p){const c=canvasOf(TILE),t=ctxOf(c);painter.draw(t,d,move(-tx*TILE,-ty*TILE),{only,background});p=t.getImageData(0,0,TILE,TILE).data;data.set(k,p)}return p}
 const p0=read(Math.floor(x/TILE),Math.floor(y/TILE)),o=((y%TILE)*TILE+x%TILE)*4,[r,g,b,a]=p0.subarray(o,o+4)
 const far=(p,i)=>{const q=p[i+3],m=Math.min(a,q)/255;return Math.max(Math.abs(q-a),Math.abs(p[i]-r)*m,Math.abs(p[i+1]-g)*m,Math.abs(p[i+2]-b)*m)}
 const sheet=k=>{let m=marks.get(k);if(!m)marks.set(k,m=new Uint8Array(TILE*TILE));return m},part=n=>Math.round((tolerance+EDGE-n)/EDGE*254)
 if(!touching){for(let ty=0;ty<high;ty++)for(let tx=0;tx<wide;tx++){const p=read(tx,ty),m=sheet(keyOf(tx,ty)),w=Math.min(TILE,d.w-tx*TILE),h=Math.min(TILE,d.h-ty*TILE);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=far(p,(j*TILE+i)*4);m[j*TILE+i]=n<=tolerance?255:n<tolerance+EDGE?Math.max(0,part(n)):0}data.delete(keyOf(tx,ty))}}
 else{
  const todo=new Map([[keyOf(Math.floor(x/TILE),Math.floor(y/TILE)),[(y%TILE)*TILE+x%TILE]]]),stack=new Int32Array(TILE*TILE*4)
  while(todo.size){
   const [k,seeds]=todo.entries().next().value;todo.delete(k);const [tx,ty]=k.split(',').map(Number),p=read(tx,ty),m=sheet(k),w=Math.min(TILE,d.w-tx*TILE),h=Math.min(TILE,d.h-ty*TILE);let n=0;const push=(tx,ty,i)=>{if(tx<0||ty<0||tx>=wide||ty>=high)return;const k=keyOf(tx,ty);if(marks.get(k)?.[i]===255)return;const l=todo.get(k);l?l.push(i):todo.set(k,[i])}
   const see=i=>{if(m[i]===255)return;const q=far(p,i*4);if(q<=tolerance){m[i]=255;stack[n++]=i}else if(q<tolerance+EDGE)m[i]=Math.max(m[i],part(q))}
   for(const s of seeds)see(s)
   while(n){const i=stack[--n],u=i%TILE,v=(i-u)/TILE;if(u>0)see(i-1);else push(tx-1,ty,v*TILE+TILE-1);if(u<w-1)see(i+1);else if(u===TILE-1)push(tx+1,ty,v*TILE);if(v>0)see(i-TILE);else push(tx,ty-1,(TILE-1)*TILE+u);if(v<h-1)see(i+TILE);else if(v===TILE-1)push(tx,ty+1,u)}
  }
 }
 const tiles=new Map();for(const [k,m] of marks){const c=canvasOf(TILE),t=ctxOf(c),i=t.createImageData(TILE,TILE),p=i.data;let any=false;for(let j=0;j<m.length;j++)if(m[j]){p[j*4+3]=m[j];any=true}if(!any)continue;t.putImageData(i,0,0);settle(tiles,k,c)}
 return new Surface(tiles)
}
// The visible part of a layer's mask as a selection.
export const ofMask=(painter,d,l)=>picture(painter,{...d,layers:[{id:l.id,type:'fill',color:'#000000',opacity:1,blend:'normal',visible:true,parent:null,m:[1,0,0,1,0,0],mask:{...l.mask,on:true}}]})
export const traceInto=(ctx,path)=>{ctx.beginPath();trace(ctx,path)}
export const tint=(t,color)=>{const c=copyTile(t),x=ctxOf(c);x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,TILE,TILE);return c}
export const copy=copyTile
export const tile=c=>new Tile(c)
