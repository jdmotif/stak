// Writes PNG files strip by strip, so a large print file never has to fit in one canvas. The file knows its print resolution,
// which the browser's own PNG export leaves out: without it, a 300 PPI graphic opens at the wrong size in print software.
import {Zlib} from 'fflate'
const table=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0})
export const crc=(...parts)=>{let c=0xffffffff;for(const p of parts)for(let i=0;i<p.length;i++)c=table[(c^p[i])&255]^c>>>8;return (c^0xffffffff)>>>0}
const four=n=>new Uint8Array([n>>>24,n>>>16,n>>>8,n])
const chunk=(name,data)=>{const type=new TextEncoder().encode(name);return [four(data.length),type,data,four(crc(type,data))]}
// Each row is stored as the difference with its neighbors, which packs far better. The better of two ways is picked per row.
export function filterRows(data,w,h,before){
 const line=w*4,out=new Uint8Array((line+1)*h)
 for(let y=0;y<h;y++){
  const row=y*line,o=y*(line+1);let up=0,left=0
  for(let i=0;i<line;i+=7){const v=data[row+i],a=(v-(y?data[row+i-line]:before?before[i]:0))&255,b=(v-(i>3?data[row+i-4]:0))&255;up+=a<128?a:256-a;left+=b<128?b:256-b}
  if(up<=left){out[o]=2;if(y)for(let i=0;i<line;i++)out[o+1+i]=data[row+i]-data[row+i-line];else for(let i=0;i<line;i++)out[o+1+i]=data[i]-(before?before[i]:0)}
  else{out[o]=1;for(let i=0;i<4;i++)out[o+1+i]=data[row+i];for(let i=4;i<line;i++)out[o+1+i]=data[row+i]-data[row+i-4]}
 }
 return out
}
// The browser packs in the background where it can. Otherwise the same work is done here.
function packer(){
 const out=[]
 if(globalThis.CompressionStream){
  const s=new CompressionStream('deflate'),w=s.writable.getWriter(),done=(async()=>{const r=s.readable.getReader();for(;;){const {value,done}=await r.read();if(done)return out;out.push(value)}})()
  done.catch(()=>{});return {push:d=>w.write(d),end:async()=>{await w.close();return done},stop:()=>w.abort().catch(()=>{})}
 }
 const z=new Zlib({level:5},d=>out.push(d));return {push:async d=>z.push(d),end:async()=>{z.push(new Uint8Array(),true);return out},stop(){}}
}
export const STRIP=256
// `strip(y, h)` gives the pixels of a few rows. `step` is called between strips and may throw to stop.
export async function writePNG({width,height,ppi=0,strip,step=async()=>{}}){
 const pack=packer();let before=null
 try{
  for(let y=0;y<height;y+=STRIP){
   const h=Math.min(STRIP,height-y),data=strip(y,h)
   await pack.push(filterRows(data,width,h,before));before=data.slice((h-1)*width*4);await step(Math.min(1,(y+h)/height))
  }
 }catch(e){pack.stop();throw e}
 const packed=await pack.end(),head=new Uint8Array(13);head.set(four(width));head.set(four(height),4);head.set([8,6,0,0,0],8)
 const parts=[new Uint8Array([137,80,78,71,13,10,26,10]),...chunk('IHDR',head),...chunk('sRGB',new Uint8Array([0]))]
 if(ppi){const m=Math.round(ppi/.0254),d=new Uint8Array(9);d.set(four(m));d.set(four(m),4);d[8]=1;parts.push(...chunk('pHYs',d))}
 for(const p of packed)parts.push(...chunk('IDAT',p))
 return new Blob([...parts,...chunk('IEND',new Uint8Array())],{type:'image/png'})
}
