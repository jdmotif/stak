// Painted pixels. A surface is a sheet of small square tiles that never changes once it is finished: painting makes a new surface
// that shares every tile it did not touch. So an undo step costs only the tiles of one stroke, and saving never sees half a stroke.
import {deflateSync,inflateSync} from 'fflate'
import {canvasOf} from '../mockup/noise.js'

export const TILE=256
const context=c=>c.getContext('2d',{willReadFrequently:true})
export class Tile{
 constructor(canvas=null){this.canvas=canvas;this.packed=null;this.small=[]}
 // The pixels, unpacked again when they were put away.
 get pixels(){
  if(!this.canvas){const c=canvasOf(TILE);context(c).putImageData(new ImageData(new Uint8ClampedArray(inflateSync(this.packed).buffer),TILE,TILE),0,0);this.canvas=c}
  return this.canvas
 }
 // Half the size for every level, for looking at it from further away.
 level(n){
  if(!n)return this.pixels
  if(!this.small[n]){const from=this.level(n-1),c=canvasOf(TILE>>n),x=c.getContext('2d');x.drawImage(from,0,0,c.width,c.height);this.small[n]=c}
  return this.small[n]
 }
 // Puts the pixels away in a tenth of the memory or less. Nothing is lost.
 pack(){
  if(!this.canvas)return
  this.packed||=deflateSync(new Uint8Array(context(this.canvas).getImageData(0,0,TILE,TILE).data.buffer),{level:1})
  this.canvas.width=0;this.canvas=null;this.small=[]
 }
 get empty(){const d=new Uint32Array(context(this.pixels).getImageData(0,0,TILE,TILE).data.buffer);for(let i=0;i<d.length;i++)if(d[i]>>>24)return false;return true}
 get bytes(){return (this.canvas?TILE*TILE*4*1.33:0)+(this.packed?.length||0)}
}
export const copyTile=tile=>{const c=canvasOf(TILE),x=context(c);if(tile)x.drawImage(tile.pixels,0,0);return c}
export const tilesIn=b=>{const out=[];for(let y=Math.floor(b.y/TILE);y*TILE<b.y+b.h;y++)for(let x=Math.floor(b.x/TILE);x*TILE<b.x+b.w;x++)out.push([x,y]);return out}
export const keyOf=(x,y)=>x+','+y
export class Surface{
 constructor(tiles=new Map()){this.tiles=tiles}
 static from(source,w=source.width,h=source.height){
  const tiles=new Map()
  for(const [x,y] of tilesIn({x:0,y:0,w,h})){const c=canvasOf(TILE);context(c).drawImage(source,x*TILE,y*TILE,TILE,TILE,0,0,TILE,TILE);const t=new Tile(c);if(!t.empty)tiles.set(keyOf(x,y),t)}
  return new Surface(tiles)
 }
 // The part that holds paint, in whole tiles.
 get box(){
  if(this.known)return this.known
  let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0
  for(const k of this.tiles.keys()){const [x,y]=k.split(',').map(Number);x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}
  return this.known=this.tiles.size?{x:x0*TILE,y:y0*TILE,w:(x1-x0)*TILE,h:(y1-y0)*TILE}:{x:0,y:0,w:0,h:0}
 }
 // The exact edges of what is painted. It reads only the outer tiles.
 get edges(){
  if(this.exact)return this.exact
  const b=this.box;if(!b.w)return this.exact=b
  let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0
  for(const [k,t] of this.tiles){
   const [x,y]=k.split(',').map(n=>n*TILE);if(x>=x0&&y>=y0&&x+TILE<=x1&&y+TILE<=y1)continue
   const d=new Uint32Array(context(t.pixels).getImageData(0,0,TILE,TILE).data.buffer)
   for(let j=0;j<TILE;j++)for(let i=0;i<TILE;i++)if(d[j*TILE+i]>>>24){if(x+i<x0)x0=x+i;if(x+i>=x1)x1=x+i+1;if(y+j<y0)y0=y+j;if(y+j>=y1)y1=y+j+1}
  }
  return this.exact=x1>x0?{x:x0,y:y0,w:x1-x0,h:y1-y0}:{x:0,y:0,w:0,h:0}
 }
 // Puts tiles side by side into `ctx`, without gaps, because every tile lands on whole pixels.
 lay(ctx,area,level){
  const s=TILE>>level,k=1/(1<<level)
  for(const [x,y] of tilesIn(area)){const t=this.tiles.get(keyOf(x,y));if(t)ctx.drawImage(t.level(level),x*s-area.x*k,y*s-area.y*k)}
 }
 get bytes(){let n=0;for(const t of this.tiles.values())n+=t.bytes;return n}
}
// Every surface that the project or one of its undo steps still needs.
export class Surfaces{
 constructor(){this.map=new Map()}
 get=id=>this.map.get(id)||null
 set(id,surface){this.map.set(id,surface)}
 // Forgets what nobody can come back to and packs what is only in the history. Returns the bytes in use.
 // Packing takes time, so it stops after a few milliseconds and says in `more` that there is some left.
 tidy(now,kept){
  const stop=performance.now()+10;this.more=false
  for(const id of this.map.keys())if(!kept.has(id)&&!now.has(id))this.map.delete(id)
  const open=new Set(),seen=new Set();let bytes=0
  for(const id of now)for(const t of this.map.get(id)?.tiles.values()||[])open.add(t)
  for(const s of this.map.values())for(const t of s.tiles.values()){if(seen.has(t))continue;seen.add(t);if(!open.has(t)&&t.canvas){if(performance.now()<stop)t.pack();else this.more=true}bytes+=t.bytes}
  return bytes
 }
}
