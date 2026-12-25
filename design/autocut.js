// Background removal without its window, for the tools that prepare artwork by themselves. It reads the picture the same way and makes
// the same mask as the recommended result there.
import {canvasOf} from '../mockup/noise.js'
import {sizeOf} from './edit.js'
import {grow,meet} from './matrix.js'
import {tilesOf} from './bench.js'
import * as E from './edit.js'
import {hexOf} from './palette.js'
import {work} from './work.js'

const ctx=c=>c.getContext('2d',{willReadFrequently:true})
// What this layer is, looked at from close enough to know.
export async function readLayer(app,d,l,side=1100){
 const bare={...d,background:null,layers:[{...l,opacity:1,blend:'normal',visible:true,parent:null,mask:undefined,clip:undefined,fx:undefined,solid:undefined}]},box=meet(grow(E.boundsOf(app,bare,[l.id])||{x:0,y:0,w:1,h:1},1),{x:0,y:0,w:d.w,h:d.h});if(!box)return null
 const X=Math.floor(box.x),Y=Math.floor(box.y),W=Math.min(d.w,Math.ceil(box.x+box.w))-X,H=Math.min(d.h,Math.ceil(box.y+box.h))-Y,k=Math.min(1,side/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k))
 const shot=(w,h)=>{const c=canvasOf(w,h);app.painter.draw(ctx(c),bare,[w/W,0,0,h/H,-X*w/W,-Y*h/H],{background:false});return ctx(c).getImageData(0,0,w,h).data}
 return {seen:await work('read',{data:shot(w,h),w,h}),shot,X,Y,W,H,grain:l.type==='image'?Math.max(1,sizeOf(l.m)):1}
}
// Areas of the background color inside the artwork stay where they belong to it.
function setting(seen){
 const {areas}=seen.inside,at=on=>areas.filter(a=>!!a.art===on).map(a=>[a.x,a.y]),stay=at(true),go=at(false),one=seen.look.oneInk
 const area=!areas.length?{holes:one}:!go.length?{holes:false}:!stay.length?{holes:true}:one?{holes:true,keep:stay}:{holes:false,drop:go}
 return {way:'color',refs:[seen.look.color],tolerance:seen.tolerance,...area,seeds:null,ink:area.holes?seen.look.ink:null,sheet:null,hard:0,feather:0,smooth:0,shift:0,fringe:3,pure:true,fine:true,least:0,crumbs:seen.kind==='illustration',noWhite:false,noBlack:false,shade:''}
}
// The mask at the size of the artboard. Only for artwork on one even color: a photo needs a person to look at it.
export async function cutLayer({seen,shot,X,Y,W,H,grain}){
 const data=shot(W,H),r=await work('finish',{data,w:W,h:H,k:1,grain,q:setting(seen),marks:[]},[data.buffer]);if(!r.some)return null
 const c=canvasOf(W,H),i=new ImageData(W,H);for(let j=0;j<r.mask.length;j++)i.data[j*4+3]=r.mask[j];ctx(c).putImageData(i,0,0);const surface=tilesOf(c,X,Y);c.width=1
 return {surface,from:hexOf(...seen.look.color.map(v=>v/255))}
}
export const maskOf=art=>({kind:'paint',show:true,m:[1,0,0,1,0,0],art,density:1,feather:0,on:true,linked:true})
