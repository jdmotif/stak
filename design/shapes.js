// Outlines of shape layers, drawn around their own middle.
import {shapeLooks} from '../mockup/raster.js'
export const shapeNames={rect:'Rectangle',ellipse:'Ellipse',triangle:'Triangle',polygon:'Polygon',star:'Star',line:'Line',burst:'Burst',ring:'Ring',bolt:'Bolt',sigil:'Sigil'}
const spokes=(ctx,l,n,inner)=>{for(let i=0;i<n;i++){const a=-Math.PI/2+i*Math.PI*2/n,r=inner&&i%2?inner:1;ctx.lineTo(Math.cos(a)*r*l.w/2,Math.sin(a)*r*l.h/2)}}
export function outline(ctx,l){
 const {w,h}=l;ctx.beginPath()
 if(l.shape==='rect'){const r=l.radius*Math.min(w,h)/2;r>0?ctx.roundRect(-w/2,-h/2,w,h,r):ctx.rect(-w/2,-h/2,w,h)}
 else if(l.shape==='line')ctx.rect(-w/2,-h/2,w,h)
 else if(l.shape==='ellipse')ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2)
 else if(l.shape==='polygon')spokes(ctx,l,l.sides)
 else if(l.shape==='star')spokes(ctx,l,l.sides*2,l.inner)
 else{ctx.save();ctx.translate(-w/2,-h/2);ctx.scale(w,h);shapeLooks[l.shape][1](ctx,w,h);ctx.restore()}
 ctx.closePath()
}
export function drawShape(ctx,l){
 outline(ctx,l)
 if(l.fill){ctx.fillStyle=l.fill;ctx.fill('evenodd')}
 if(l.stroke&&l.strokeWidth>0){ctx.strokeStyle=l.stroke;ctx.lineWidth=l.strokeWidth;ctx.lineJoin='miter';ctx.miterLimit=6;ctx.stroke()}
}
