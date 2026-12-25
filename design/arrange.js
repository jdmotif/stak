// Lining up, spacing and measuring: to the artboard, to each other, to one chosen layer or to the print area of the garment.
import {garments} from '../mockup/garments.js'
import {toPixels} from '../design-core.mjs'
import {button,h,toggle,tool} from '../mockup/ui.js'
import {cleanPrint} from '../print-core.mjs'
import {closeMenu} from './menu.js'
import {printOf} from './check.js'
import * as E from './edit.js'
import {at,boxOf,corners,join} from './matrix.js'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
// Where the print area of the garment lies on this artboard, and the middle of the garment. Off the garment it is the largest print of the printer.
export function printArea(app,d=app.state.design){
 if(!d)return null;const p=app.state.project,{layer:l}=printOf(app,d)
 if(l){
  const spots=garments[p.garment].places.filter(q=>q.panel===l.panel);if(!spots.length)return null
  const inside=spots.filter(q=>Math.abs(l.x-q.x)<=q.w/2+.1&&Math.abs(l.y-q.y)<=q.h/2+.1),fits=inside.filter(q=>q.w>=l.w-.2&&q.h>=l.h-.2),size=q=>q.w*q.h,q=(fits.length?fits:inside.length?inside:spots).sort((a,b)=>fits.length?size(a)-size(b):size(b)-size(a))[0],k=d.w/l.w,mid=['front','back'].includes(l.panel)?0:q.x
  return {name:q.name,turned:Math.abs(l.r)>.5,box:{x:(q.x-l.x-q.w/2)*k+d.w/2,y:(l.y-q.y-q.h/2)*k+d.h/2,w:q.w*k,h:q.h*k},mid:(mid-l.x)*k+d.w/2}
 }
 const {w,h:t}=cleanPrint(p.print).spec,k=d.ppi/2.54;return {name:'Largest print, '+w+' × '+t+' cm',box:{x:d.w/2-w*k/2,y:d.h/2-t*k/2,w:w*k,h:t*k},mid:null}
}
const boxes=app=>{const d=app.state.design;return E.roots(d,app.state.pick).map(id=>({id,b:E.boundsOf(app,d,[id])})).filter(x=>x.b)}
// The nearest thing on each side of a box: another layer, or else the edge of the artboard.
export function around4(b,others,d){
 const cross=(o,axis)=>axis?o.x<b.x+b.w&&o.x+o.w>b.x:o.y<b.y+b.h&&o.y+o.h>b.y,out=[]
 for(const [axis,side] of [[0,'w'],[1,'h']]){const p=axis?'y':'x',from=b[p],to=b[p]+b[side];let low={at:0,edge:true},high={at:d[side],edge:true};for(const o of others){if(!cross(o,axis))continue;const a=o[p],z=o[p]+o[side];if(z<=from+.5&&(low.edge||z>low.at))low={at:z,o};if(a>=to-.5&&(high.edge||a<high.at))high={at:a,o}}out.push({axis,low:{...low,gap:from-low.at},high:{...high,gap:high.at-to}})}
 return out
}
// While something moves, thin lines say how far it is from what is next to it.
export function distances(desk,x,b,others){
 const {app,d:px,matrix:m,design:d}=desk,mid=[b.x+b.w/2,b.y+b.h/2];x.save();x.font=11*px+'px "JetBrains Mono",monospace';x.lineWidth=px
 for(const {axis,low,high} of around4(b,others,d)){const same=low.o&&high.o&&Math.abs(low.gap-high.gap)<.6;for(const [s,from,to] of [[low,low.at,axis?b.y:b.x],[high,axis?b.y+b.h:b.x+b.w,high.at]]){
  if(s.gap<1||!Number.isFinite(s.gap))continue;const p=at(m,...(axis?[mid[0],from]:[from,mid[1]])),q=at(m,...(axis?[mid[0],to]:[to,mid[1]])),n=Math.hypot(q[0]-p[0],q[1]-p[1]);if(n<14*px)continue
  x.strokeStyle=x.fillStyle=same?'#ff5fa2':s.edge?'#9aa0ab':'#5cacff';x.setLineDash(s.edge?[3*px,3*px]:[]);x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke();x.setLineDash([]);x.beginPath();for(const e of [p,q]){if(axis){x.moveTo(e[0]-4*px,e[1]);x.lineTo(e[0]+4*px,e[1])}else{x.moveTo(e[0],e[1]-4*px);x.lineTo(e[0],e[1]+4*px)}}x.stroke()
  const t=app.space.show(s.gap),w=x.measureText(t).width+8*px,cx=clamp((p[0]+q[0])/2-w/2,0,desk.w-w),cy=clamp((p[1]+q[1])/2-8*px,0,desk.h-16*px);x.fillStyle=same?'#c2185b':s.edge?'#3a3d43':'#006ce0';x.fillRect(cx,cy,w,16*px);x.fillStyle='#fff';x.fillText(t,cx+4*px,cy+12*px)
 }}x.restore()
}
// Where a box would stand exactly between its two neighbors.
export function between(b,others,d,axis){const {low,high}=around4(b,others,d)[axis];return low.o&&high.o?(low.at+high.at)/2:null}
export function areaLines(desk,x){const a=desk.act?.area;if(!a)return;const b=boxOf(corners(desk.matrix,a.box));x.save();x.strokeStyle='#ff5fa2a0';x.setLineDash([6*desk.d,4*desk.d]);x.strokeRect(b.x,b.y,b.w,b.h);x.restore()}

const to={board:'Artboard',pick:'Selection',key:'One layer',print:'Print area'}
export function refOf(app,kind=app.space.set.lineTo){
 const s=app.state,d=s.design,many=boxes(app).length>1;if(!many&&(kind==='pick'||kind==='key')||!to[kind])kind=many?'pick':'board'
 if(kind==='board')return {kind,box:{x:0,y:0,w:d.w,h:d.h}};if(kind==='print'){const a=printArea(app);return a?{kind,box:a.box,area:a}:{kind:'board',box:{x:0,y:0,w:d.w,h:d.h}}}
 if(kind==='key'){const all=boxes(app),key=all.find(x=>x.id===app.space.keyLayer)||all.at(-1);return {kind,box:key.b,key:key.id}}return {kind,box:all4(boxes(app).map(x=>x.b))}
}
const all4=list=>list.reduce(join)
let shut=null
// The window with everything about position. It stays open while things are lined up.
export function arrange(app,host){
 closeMenu();shut?.();const s=app.state,{space}=app;if(!s.pick.length)return
 const box=h('div.menu.arrange',{role:'dialog','aria-label':'Align and space',popover:'manual',tabindex:'-1'}),name=id=>s.design?.layers.find(l=>l.id===id)?.name||'',field=(label,get,set)=>{const i=h('input',{type:'text',inputmode:'decimal','aria-label':label,value:get()});i.onchange=()=>{const v=parseFloat(i.value.replace(',','.'));if(Number.isFinite(v))set(v);i.value=get()};i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')i.blur();if(e.key==='Escape')close()};return h('label.number',{},h('span',{},label),i)}
 let gap=null
 const paint=()=>{
  const all=boxes(app);if(!all.length||!s.design)return close();const many=all.length>1,ref=refOf(app),d=s.design,b=all4(all.map(x=>x.b)),area=printArea(app),say=v=>space.show(v)+' '+space.unit,ppi=printOf(app,d).ppi,real=v=>(v/ppi*(s.project.units==='in'?1:2.54)).toFixed(1)+(s.project.units==='in'?' in':' cm')
  const go=(k,n)=>tool(k,n,()=>{E.align(app,k,refOf(app));paint()}),side=(n,v)=>h('div',{},h('span',{},n),h('b',{},say(v)),h('small',{},real(v))),other=many&&all.length===2?(()=>{const [p,q]=all.map(x=>x.b),dx=Math.max(p.x,q.x)-Math.min(p.x+p.w,q.x+q.w),dy=Math.max(p.y,q.y)-Math.min(p.y+p.h,q.y+q.h);return [dx,dy]})():null
  space.keyLayer=ref.key||null;space.desk.draw('marks');if(gap===null)gap=other?Math.max(0,Math.round(Math.max(...other))):Math.round(d.w*.02)
  box.replaceChildren(...[
   h('h4',{},'Line up to'),h('div.choice',{role:'group','aria-label':'Line up to'},Object.entries(to).filter(([k])=>many||k==='board'||k==='print').map(([k,n])=>h('button',{type:'button','data-to':k,'aria-pressed':String(ref.kind===k),onclick:()=>{space.keep({lineTo:k});paint()}},n))),
   ref.kind==='key'&&h('label.field.flat',{},(()=>{const q=h('select',{'aria-label':'Layer that stays'},all.map(x=>h('option',{value:x.id},name(x.id)+' stays')));q.value=ref.key;q.onchange=()=>{space.keyLayer=q.value;paint()};return q})()),ref.area&&h('small.fine',{},ref.area.name+(ref.area.turned?'. The print is turned on the garment, so this is approximate.':'')),
   h('div.row.tight',{},go('left','Left edges'),go('center','Centers, across'),go('right','Right edges'),go('top','Top edges'),go('middle','Middles, down'),go('bottom','Bottom edges')),
   many&&h('h4',{},'Space between'),many&&h('div.gapRow',{},field('Exact, '+space.unit,()=>space.show(gap),v=>{gap=Math.max(0,toPixels(v,space.unit,d.ppi))}),h('div.row.tight',{},tool('spacex','This space, across',()=>{E.spread(app,'x',gap);paint()}),tool('spacey','This space, down',()=>{E.spread(app,'y',gap);paint()})),all.length>2&&button('Evenly across',()=>{E.spread(app,'x');paint()},{cls:'outline'}),all.length>2&&button('Evenly down',()=>{E.spread(app,'y');paint()},{cls:'outline'})),
   h('h4',{},'Distances'),h('div.sides4',{},side('Left',b.x),side('Right',d.w-b.x-b.w),side('Top',b.y),side('Bottom',d.h-b.y-b.h)),h('small.fine',{},'To the edges of the artboard.'),
   other&&h('p.fine',{},other[0]<0&&other[1]<0?'The two overlap.':'Between the two: '+[other[0]>=0&&say(other[0])+' across',other[1]>=0&&say(other[1])+' down'].filter(Boolean).join(', ')+'.'),
   area&&h('p.fine',{},area.name+': '+[['left',b.x-area.box.x],['right',area.box.x+area.box.w-b.x-b.w],['top',b.y-area.box.y],['bottom',area.box.y+area.box.h-b.y-b.h]].map(([n,v])=>v<-.5?real(-v)+' over the '+n+' edge':real(v)+' '+n).join(', ')+'.'+(area.mid===null?'':(v=>Math.abs(v)<.6?' Exactly on the middle of the garment.':' '+real(Math.abs(v))+' '+(v<0?'left':'right')+' of the middle of the garment.')(b.x+b.w/2-area.mid))),
   toggle('Snap while dragging',{get:()=>space.snap,set:v=>space.keep({snap:v})},matchMedia('(pointer:coarse)').matches?'':'Hold Ctrl to switch it off for a moment'),toggle('Show distances while dragging',{get:()=>space.set.gaps!==false,set:v=>space.keep({gaps:v})}),
   !matchMedia('(pointer:coarse)').matches&&h('div.numbers',{},...['Arrow keys, px','With Shift, px'].map((n,i)=>field(n,()=>String((space.set.steps||[1,10])[i]),v=>{const z=[...(space.set.steps||[1,10])];z[i]=clamp(v,.1,1000);space.keep({steps:z})})))
  ].filter(Boolean))
 }
 const away=e=>{if(!box.contains(e.target)&&!host?.contains(e.target))close()},key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();host?.focus?.()}},close=()=>{if(shut!==close)return;shut=null;off();document.removeEventListener('pointerdown',away,true);document.removeEventListener('keydown',key,true);box.remove();space.keyLayer=null;space.desk.draw('marks')}
 let last=s.pick.join();const watch=()=>{if(s.pick.join()!==last){last=s.pick.join();gap=null}if(!box.contains(document.activeElement)||document.activeElement.tagName!=='INPUT')paint()},off=s.on(watch)
 shut=close;document.body.append(box);box.showPopover?.();paint();document.addEventListener('keydown',key,true);setTimeout(()=>document.addEventListener('pointerdown',away,true))
 if(matchMedia('(max-width:700px)').matches)box.dataset.sheet='';else{const w=box.offsetWidth,t=box.offsetHeight,r=host?.isConnected?host.getBoundingClientRect():{left:innerWidth/2,right:innerWidth/2,top:90,bottom:90};box.style.left=clamp(r.left,8,innerWidth-w-8)+'px';box.style.top=(r.bottom+4+t>innerHeight-8?Math.max(8,r.top-t-4):r.bottom+4)+'px'}
 box.focus({preventScroll:true})
}
