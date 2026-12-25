// Outlines of shape and path layers, drawn around their own middle.
import {shapeLooks} from '../mockup/raster.js'
import {Recorder,pathBox,trace} from './paths.js'
export const shapeNames={rect:'Rectangle',ellipse:'Ellipse',triangle:'Triangle',polygon:'Polygon',star:'Star',line:'Line',burst:'Burst',ring:'Ring',bolt:'Bolt',sigil:'Sigil'}
const spokes=(ctx,l,n,inner)=>{for(let i=0;i<n;i++){const a=-Math.PI/2+i*Math.PI*2/n,r=inner&&i%2?inner:1;ctx.lineTo(Math.cos(a)*r*l.w/2,Math.sin(a)*r*l.h/2)}}
export function outline(ctx,l){
 ctx.beginPath();if(l.type==='path')return trace(ctx,l.path)
 const {w,h}=l
 if(l.shape==='rect'){const r=l.radius*Math.min(w,h)/2;r>0?ctx.roundRect(-w/2,-h/2,w,h,r):ctx.rect(-w/2,-h/2,w,h)}
 else if(l.shape==='line')ctx.rect(-w/2,-h/2,w,h)
 else if(l.shape==='ellipse')ctx.ellipse(0,0,w/2,h/2,0,0,Math.PI*2)
 else if(l.shape==='polygon')spokes(ctx,l,l.sides)
 else if(l.shape==='star')spokes(ctx,l,l.sides*2,l.inner)
 else{ctx.save();ctx.translate(-w/2,-h/2);ctx.scale(w,h);shapeLooks[l.shape][1](ctx,w,h);ctx.restore()}
 ctx.closePath()
}
// The same outline as points that can be moved.
export function pathOfShape(l){if(l.type==='path')return l.path;const r=new Recorder();outline(r,l);return r.done()}
const rgba=(c,a=1)=>a>=1?c:c+Math.round(a*255).toString(16).padStart(2,'0')
// One color, or a gradient over a box.
export function inkStyle(ctx,ink,b){
 if(typeof ink==='string')return ink
 const x=b.x+b.w/2,y=b.y+b.h/2;let g
 if(ink.kind==='radial')g=ctx.createRadialGradient(x,y,0,x,y,Math.max(.01,Math.max(b.w,b.h)/2))
 else{const a=ink.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),n=(Math.abs(c)*b.w+Math.abs(s)*b.h)/2||.01;g=ctx.createLinearGradient(x-c*n,y-s*n,x+c*n,y+s*n)}
 for(const [t,c,a] of ink.stops)g.addColorStop(t,rgba(c,a));return g
}
export const plainInk=ink=>typeof ink==='string'?ink:ink?.stops[0][1]||'#000000'
export const inkCss=ink=>typeof ink==='string'?ink:(ink.kind==='radial'?'radial-gradient(circle,':'linear-gradient('+(ink.angle+90)+'deg,')+ink.stops.map(([t,c,a])=>rgba(c,a)+' '+t*100+'%').join()+')'
export const boxOfShape=l=>l.type==='path'?pathBox(l.path):{x:-l.w/2,y:-l.h/2,w:l.w,h:l.h}
export function drawShape(ctx,l){
 const rule=l.rule||'evenodd';outline(ctx,l)
 if(l.fill){ctx.fillStyle=inkStyle(ctx,l.fill,boxOfShape(l));ctx.fill(rule)}
 if(!l.stroke||!(l.strokeWidth>0))return
 ctx.save();ctx.strokeStyle=l.stroke;ctx.lineJoin=l.join||'miter';ctx.lineCap=l.cap||'butt';ctx.miterLimit=6;if(l.dash)ctx.setLineDash(l.dash)
 // A line on one side is twice as wide, and the other half is cut away.
 if(l.side){if(l.side==='outside'){const b=boxOfShape(l),n=l.strokeWidth*8+10;ctx.beginPath();ctx.rect(b.x-n,b.y-n,b.w+n*2,b.h+n*2);const {beginPath}=ctx;ctx.beginPath=()=>{};outline(ctx,l);ctx.beginPath=beginPath;ctx.clip('evenodd')}else ctx.clip(rule);outline(ctx,l)}
 ctx.lineWidth=l.strokeWidth*(l.side?2:1);ctx.stroke();ctx.restore()
}
