// Makes colorways: garment colors together with inks that can be read on them. The artwork itself never changes. Each colorway only
// remembers which ink takes the place of which.
import {fit} from './touch.js'
import {garmentParts,limits,uid} from '../mockup-core.mjs'
import {fromHsl,rgbOf,toHsl} from './adjust.js'
import {calmParts,contrastOf,gap,harmony,hexOf,lab,mainColors,unlab} from './palette.js'
import {canvasOf} from '../mockup/noise.js'
import {garmentColors,nameOf} from '../mockup/colors.js'
import {swapInks} from '../mockup/inks.js'
import {button,dialog,h,note,section,select,swatch} from '../mockup/ui.js'
import {readsOn} from './lab.js'
import {fontsOf} from './painter.js'

const lightOf=c=>lab(...rgbOf(c))[0],toLight=(c,L,soft=1)=>{const [,a,b]=lab(...rgbOf(c));return hexOf(...unlab(L,a*soft,b*soft))}
export const waysToColor={readable:'Keep the colors, fix what disappears',tonal:'Tone on tone',flip:'Swap light and dark',single:'Shades of one ink',palette:'Colors of a palette'}
// The inks of the artwork and what each becomes on this cloth. Inks keep their order from dark to light wherever that is possible.
export function inksFor(inks,cloth,way,{palette=[],ink='#f5f5f7'}={}){
 const L=lightOf(cloth),dark=L<.6,rank=[...inks].sort((a,b)=>lightOf(a)-lightOf(b)),at=c=>rank.length<2?1:rank.indexOf(c)/(rank.length-1),far=c=>contrastOf(c,cloth)>=1.45||gap(c,cloth)>=.16
 const see=c=>{if(far(c))return c;if(Math.hypot(...lab(...rgbOf(c)).slice(1))<.03)return dark?'#f5f5f7':'#1d1d1f';const l=lightOf(c);for(let i=1;i<20;i++){const to=toLight(c,dark?Math.min(.97,l+i*.045):Math.max(.12,l-i*.045));if(far(to)&&contrastOf(to,cloth)>1.7)return to}return dark?'#f5f5f7':'#1d1d1f'}
 return inks.map(c=>{
  let to=c
  if(way==='tonal'){const from=dark?L+.13:L-.13,end=dark?Math.min(.93,L+.42):Math.max(.14,L-.42);to=toLight(cloth,from+(end-from)*(dark?at(c):1-at(c)),.9)}
  if(way==='flip'){const [hue,s,l]=toHsl(...rgbOf(c));to=hexOf(...fromHsl(hue,s,Math.min(.96,Math.max(.08,1-l))))}
  if(way==='single'){const l=lightOf(ink),n=rank.length<2?0:dark?1-at(c):at(c);to=n?hexOf(...unlab(...lab(...rgbOf(ink)).map((v,i)=>v+(lab(...rgbOf(cloth))[i]-v)*n*.62))):hexOf(...unlab(l,...lab(...rgbOf(ink)).slice(1)))}
  if(way==='palette'&&palette.length){const own=[...palette].sort((a,b)=>lightOf(a)-lightOf(b)).filter(far),list=own.length?own:palette;to=list[Math.round(at(c)*(list.length-1))]}
  return [c,way==='tonal'?to:see(to)]
 })
}
// The inks of everything that is on the garment, most used first.
export async function garmentInks(app){
 const p=app.state.project,ids=[...new Set(p.layers.filter(l=>l.design&&l.visible).map(l=>l.design))],boards=(p.designs||[]).filter(d=>ids.includes(d.id));await Promise.all([app.sources.all(boards),fontsOf(boards)]);const parts=boards.map(d=>{const c=app.painter.picture(d,700,{background:false});return calmParts(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width)})
 const all=new Uint8ClampedArray(parts.reduce((n,x)=>n+x.length,0));let at=0;for(const x of parts){all.set(x,at);at+=x.length}return mainColors(all,8,{near:.06,least:.008})
}
export async function makeWays(app){
 const s=app.state,p=s.project,placed=p.layers.filter(l=>l.design&&l.visible);if(!placed.length)return app.tell('Put an artboard on the garment first.')
 const inks=await garmentInks(app);if(!inks.length)return app.tell('There is no artwork on the garment yet.');const first=placed.find(l=>l.design===s.ui.design)||placed[0],pic=app.painter.picture(p.designs.find(d=>d.id===first.design),300,{background:false})
 const o=app.waySet||={cloths:['#1b1b1d','#f7f7f8','#1c2740','#5b5d3e','#d3c1a1','#5f1a28'],ways:['readable'],palette:'',ink:'#f5f5f7'},chosen=new Set(),grid=h('div.cloths.big'),tools=h('div'),go=button('Add colorways',()=>add(),{cls:'primary'}),info=h('p.note',{role:'status'}),room=limits.colorways-p.colorways.length
 const colors=()=>o.palette==='wheel'?harmony(app.space.ink,'split'):o.palette?(app.space.set.palettes||[]).find(x=>x.id===o.palette)?.colors||p.palette:p.palette,list=inks.map(i=>i.color);let made=[]
 const paint=()=>{
  made=o.cloths.flatMap(c=>o.ways.map(w=>({key:c+w,cloth:c,way:w,inks:inksFor(list,c,w,{palette:colors(),ink:o.ink})})));for(const k of chosen)if(!made.some(m=>m.key===k))chosen.delete(k)
  grid.replaceChildren(...made.map(m=>{const c=canvasOf(240,240),x=c.getContext('2d');x.fillStyle=m.cloth;x.fillRect(0,0,240,240);const z=Math.min(190/pic.width,190/pic.height),q=canvasOf(pic.width*z,pic.height*z),y=q.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(pic,0,0,q.width,q.height);if(m.inks.some(([a,b])=>a!==b))swapInks(y,q.width,q.height,m.inks);x.drawImage(q,120-q.width/2,120-q.height/2)
   const [level,say]=readsOn(m.inks.map(([a,b],i)=>({color:b,share:inks[i].share})),m.cloth);return h('button',{type:'button','data-way':m.way,'aria-pressed':String(chosen.has(m.key)),onclick:e=>{chosen.has(m.key)?chosen.delete(m.key):chosen.add(m.key);e.currentTarget.setAttribute('aria-pressed',String(chosen.has(m.key)));count()}},c,h('b',{},nameOf(m.cloth)),h('small',{},waysToColor[m.way]),h('small',{'data-level':level},say))}));count()
 }
 const count=()=>{const n=chosen.size;go.disabled=!n||n>room;info.textContent=n>room?'This garment has room for '+room+' more.':n?n+(n===1?' colorway':' colorways')+' chosen':fit('Click the ones you like.')}
 const build=()=>{
  const flip=(k,v)=>{const l=o[k];o[k]=l.includes(v)?l.filter(x=>x!==v):[...l,v];build();paint()},packs=[['','Colors of this project'],['wheel','Around the current color'],...(app.space.set.palettes||[]).map(x=>[x.id,x.name])]
  tools.replaceChildren(section('Garment colors',h('div.row.wide',{},garmentColors.map(([n,c])=>swatch(c,n,()=>flip('cloths',c),o.cloths.includes(c))),h('label.well',{style:{'--c':'#8a8d93'},title:'Another color'},h('input',{type:'color','aria-label':'Another garment color',onchange:e=>flip('cloths',e.target.value)})))),
   section('Artwork',h('div.chips',{},Object.entries(waysToColor).map(([k,n])=>button(n,()=>flip('ways',k),{'aria-pressed':String(o.ways.includes(k))}))),o.ways.includes('palette')&&select('Palette',packs,{get:()=>o.palette,set:v=>{o.palette=v;paint()}}),o.ways.includes('palette')&&!colors().length&&note('This project has no saved colors yet. Save some in the Color Lab, or pick another palette.'),o.ways.includes('single')&&h('label.field.flat',{},h('span',{},'Ink'),h('input',{type:'color',value:o.ink,onchange:e=>{o.ink=e.target.value;paint()}}))))
 }
 const add=()=>{
  s.edit(chosen.size===1?'New colorway':'New colorways',q=>{
   const base=q.colorways.find(c=>c.id===q.active)||q.colorways[0],own=garmentParts[q.garment].own||{}
   for(const m of made.filter(x=>chosen.has(x.key))){const c=structuredClone(base);c.id=uid();let n=nameOf(m.cloth)+(m.way==='readable'?'':', '+{tonal:'tonal',flip:'swapped',single:'one ink',palette:'palette'}[m.way]),i=2,name=n;while(q.colorways.some(x=>x.name===name))name=n+' '+i++;c.name=name;for(const k in c.colors)if(!own[k])c.colors[k]=m.cloth
    for(const l of q.layers)if(l.design){const over={...c.over[l.id]};delete over.color;delete over.inks;if(m.inks.some(([a,b])=>a!==b))over.inks=m.inks;if(Object.keys(over).length)c.over[l.id]=over;else delete c.over[l.id]}q.colorways.push(c);q.active=c.id}
  });const n=chosen.size;dlg.close();app.tell(n===1?'The colorway was added.':n+' colorways were added.',false,{action:'Compare',run:()=>app.compare()})
 }
 const dlg=dialog('Make colorways',h('div',{},tools,grid,note('Your artwork stays as it is. Each colorway only swaps inks, and you can change or delete it afterwards.')),{cls:'wide',actions:[info,go]});build();paint()
}
