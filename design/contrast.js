// Garment contrast: shows on every garment color where the artwork would be hard to see, and offers ways to change that. It is a look at
// legibility, not a production rule, and every remark can be ignored.
import {uid} from '../mockup-core.mjs'
import {cleanFx} from '../design-core.mjs'
import {garmentColors,nameOf} from '../mockup/colors.js'
import {canvasOf} from '../mockup/noise.js'
import {palette} from '../mockup/panels.js'
import {button,color,dialog,h,icon,note,toggle} from '../mockup/ui.js'
import {wearContours} from './contours.js'
import * as E from './edit.js'
import {fontsOf} from './painter.js'
import {mainColors} from './palette.js'
import {framed,inkBox} from './frame.js'
import {putEarly,recolor} from './recolor.js'
import {madeFor} from './swap.js'
import {weakSays} from './weak.js'
import {work} from './work.js'

const ctx=c=>c.getContext('2d',{willReadFrequently:true}),bytes=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),icons={good:'check',info:'info',fair:'warn',low:'warn'}
const cloths=[['Black','#111113'],['White','#f7f7f8'],...['Washed Black','Heather Grey','Cream','Navy'].map(n=>garmentColors.find(c=>c[0]===n)),['Red','#b3202c'],garmentColors.find(c=>c[0]==='Forest Green')].map(c=>c.slice(0,2)),isDark=c=>bytes(c).reduce((a,b)=>a+b)<384
export const quietKey=(d,c)=>d.id+c
export async function contrastCheck(app){
 const s=app.state,d=s.design;if(!d)return app.tell('Open an artboard first.',true);if(document.querySelector('dialog.seeOn'))return;await Promise.all([app.sources.all([d]),fontsOf([d])]);const ink=inkBox(app,d);if(!ink)return app.tell('There is no artwork on this artboard yet.',true);const room=Math.round(Math.max(ink.w,ink.h)*.06),plain=framed({...d,background:null},{x:Math.floor(ink.x)-room,y:Math.floor(ink.y)-room,w:Math.ceil(ink.w)+room*2,h:Math.ceil(ink.h)+room*2}),pic=app.painter.picture(plain,900,{background:false}),w=pic.width,t=pic.height,data=ctx(pic).getImageData(0,0,w,t).data
 if(!data.some((v,i)=>i%4===3&&v))return app.tell('There is no artwork on this artboard yet.',true)
 const own=Object.values(s.colorway.colors)[0],o={cloth:own,mark:true,custom:''},all=[...(cloths.some(c=>c[1]===own)?[]:[['This garment',own]]),...cloths],found=new Map(),row=h('div.seeRow',{role:'radiogroup','aria-label':'Garment color'}),view=canvasOf(w,t),says=h('div.verdict',{role:'status'}),ways=h('div'),marks=canvasOf(w,t);let stopped=false
 const named=c=>(all.find(x=>x[1]===c&&x[0]!=='This garment')?.[0])||nameOf(c),read=c=>{if(!found.has(c))found.set(c,work('weak',{data,w,h:t,cloth:bytes(c)}));return found.get(c)},quiet=()=>app.space.set.quiet||[],calm=()=>quiet().includes(quietKey(d,o.cloth))
 const paint=async()=>{
  const c=o.cloth,r=await read(c);if(stopped||c!==o.cloth)return;const x=ctx(view);x.fillStyle=c;x.fillRect(0,0,w,t);x.drawImage(pic,0,0)
  // The weak places are striped, so they can be told from red artwork and by people who see no red.
  if(o.mark&&r.share){const m=new ImageData(w,t),gap=Math.max(6,Math.round(Math.max(w,t)/90));for(let i=0;i<r.mask.length;i++)if(r.mask[i]){const on=(i%w+(i/w|0))%gap<gap/2;m.data.set(on?[255,59,48,255]:[255,255,255,210],i*4)}ctx(marks).putImageData(m,0,0);x.drawImage(marks,0,0)}
  const [level,text]=weakSays(r);says.dataset.level=calm()?'info':level;says.replaceChildren(icon(icons[calm()?'info':level]),h('b',{},calm()?'Ignored on '+named(c):text),h('small',{},r.share<.005?'All of the artwork stands out from '+named(c)+'.':Math.round(r.edge*100)+'% of the outline and '+Math.round(r.share*100)+'% of the artwork have nearly the color of '+named(c)+'.'))
  build(level,r)
 }
 const apply=(name,fn,text)=>{win.close();const ids=d.layers.filter(l=>!l.parent&&E.isShown(d,l)&&!['fill','adjust'].includes(l.type)&&!E.isLocked(d,l)).map(l=>l.id);if(!ids.length)return app.tell('Every layer is locked. Unlock the artwork first.',true);s.choose(ids);fn(ids);app.tell(text,false,{action:'Undo',run:()=>app.space.find('undo').run()})}
 const contour=ink=>apply('contour',()=>wearContours(app,{name:ink==='#ffffff'?'White contour':'Black contour',base:4500,list:[{ink,width:38}]}),'A contour goes around the artwork now. Change its color and thickness on the right.')
 // A version is an artboard of its own with other inks where the old ones would disappear.
 const version=cloth=>{
  const list=mainColors(data,8,{near:.05,least:.008}),pairs=madeFor(list.map(x=>[x.color,x.color]),list.map(x=>x.share),cloth);if(!pairs.some(([a,b])=>a!==b))return app.tell('Every color can already be seen there.')
  const f=()=>cleanFx([{id:uid(),kind:'swap',on:true,opacity:1,blend:'normal',set:{pairs,near:.6,shade:1,grain:true}}])[0],copy=E.cloned(d,d.layers.map(l=>l.id));win.close()
  const x=E.newDesign(app,{...structuredClone(d),name:(d.name+(isDark(cloth)?', for dark garments':', for light garments')).slice(0,60),layers:copy.map(l=>['adjust','group'].includes(l.type)||(l.fx?.length||0)>=12?l:{...l,fx:putEarly(l.fx||[],f())})});if(x){app.space.panels(true);app.tell('A new artboard for '+(isDark(cloth)?'dark':'light')+' garments. The original is unchanged.',false,{action:'Back to the original',run:()=>app.space.openBoard(d.id)})}
 }
 const build=(level,r)=>{const dark=isDark(o.cloth);ways.replaceChildren(...[h('h4',{},level==='good'?'Nothing has to change':'What could help'),h('div.seeWays',{},
   button('Add a white contour',()=>contour('#ffffff'),{name:'contour',cls:'outline','data-best':dark&&level!=='good'||null}),button('Add a black contour',()=>contour('#111113'),{name:'contour',cls:'outline','data-best':!dark&&level!=='good'||null}),
   button('Adjust the colors',()=>{win.close();const l=d.layers.filter(l=>E.isShown(d,l)&&!['adjust','fill'].includes(l.type)&&!l.parent);if(!l.length)return;s.choose([l.at(-1).id]);recolor(app,{cloth:o.cloth})},{name:'drop',cls:'outline'}),
   button('Make a '+(dark?'dark':'light')+' garment version',()=>version(o.cloth),{name:'garments',cls:'outline'})),
  level!=='good'&&button(calm()?'Remind me again':'Ignore this on '+named(o.cloth),()=>{const k=quietKey(d,o.cloth);app.space.keep({quiet:calm()?quiet().filter(x=>x!==k):[...quiet(),k].slice(-200)});paint();tiles()},{cls:'link'})].filter(Boolean))}
 const tiles=()=>{row.replaceChildren(...[...all,...(o.custom?[['Own color',o.custom]]:[])].map(([n,c])=>{const pc=canvasOf(150),x=ctx(pc),z=Math.min(126/w,126/t),b=h('button',{type:'button',role:'radio','aria-checked':String(o.cloth===c),'data-cloth':c,onclick:()=>{o.cloth=c;for(const q of row.children)q.setAttribute('aria-checked',String(q===b));paint()}},pc,h('b',{},n),h('small',{},' '));x.fillStyle=c;x.fillRect(0,0,150,150);x.imageSmoothingQuality='high';x.drawImage(pic,75-w*z/2,75-t*z/2,w*z,t*z)
   read(c).then(r=>{const [level,text]=weakSays(r),off=quiet().includes(quietKey(d,c));b.dataset.level=off?'info':level;b.querySelector('small').replaceChildren(icon(icons[off?'info':level]),off?'Ignored':{good:'Easy to see',info:'Look inside',fair:'Partly hard',low:'Hard to see'}[level]);b.title=text});return b}))}
 const win=dialog('Garment contrast',h('div.seeBox',{},row,h('div.prepTwo',{},h('figure.prepPic',{},view),h('div',{},says,toggle('Mark the weak places',{get:()=>o.mark,set:v=>{o.mark=v;paint()}}),color('Own garment color',{get:()=>o.custom||o.cloth,set:v=>{o.custom=o.cloth=v;tiles();paint()},saved:palette(app),presets:garmentColors.map(c=>[c[1],c[0]])}),ways,note('This is about how well it can be seen, not a rule for printing. Parts inside the artwork that match the garment can be exactly what you want.')))),{cls:'wide prep seeOn',onclose:()=>{stopped=true},actions:[button('Done',()=>win.close(),{cls:'primary'})]});win.classList.remove('prep');tiles();paint()
}
