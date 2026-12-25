// The heavy sums that can run away from the page. Each takes and gives plain numbers, so it does not matter where it runs.
import {applyMarks,cutPixels,shadow} from './cutter.js'
import {outlines} from './outline.js'
import {survey} from './preflight.js'
import {read} from './reading.js'
import {needs} from './tidy.js'
import {weak} from './weak.js'
export const jobs={
 outlines:({data,w,h,o})=>outlines(data,w,h,o),
 read:({data,w,h})=>read(data,w,h),
 survey:({data,w,h,o})=>survey(data,w,h,o),
 needs:({data,w,h})=>needs(data,w,h),
 weak:({data,w,h,cloth})=>weak(data,w,h,cloth),
 cut:({data,w,h,k,grain,q,marks=[]})=>{const r=cutPixels(data,w,h,k,grain,q);r.m=applyMarks(r.m,r.px,w,h,marks);return r},
 // The full size. `mask` is what a mask needs: a mask multiplies, so what the picture itself leaves see-through is taken out of it first.
 finish:({data,w,h,k,grain,q,marks=[],colors})=>{const own=new Uint8Array(w*h);for(let i=0;i<own.length;i++)own[i]=data[i*4+3];const {px,m,dark}=cutPixels(data,w,h,k,grain,q),all=applyMarks(m,px,w,h,marks),mask=colors?null:new Uint8Array(w*h);let some=false;for(let i=0;i<own.length;i++){const a=Math.min(own[i],all[i]);if(a)some=true;if(mask)mask[i]=a&&own[i]<255?Math.min(255,Math.round(a*255/own[i])):a;else px[i*4+3]=a}return {mask,px:colors?px:null,dark,some}},
 shadows:({data,m,w,h})=>({keep:!!shadow(data,m,w,h),drop:!!shadow(data,m,w,h,true)})
}
// The buffers that may move instead of being copied.
export const buffersOf=v=>{const out=new Set(),go=x=>{if(!x||typeof x!=='object')return;if(ArrayBuffer.isView(x)){out.add(x.buffer);return}for(const y of Object.values(x))go(y)};go(v);return [...out]}
