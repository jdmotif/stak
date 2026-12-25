// Create colorways: the whole artboard in other colors, side by side. Every version the designer keeps becomes an artboard of its own, with
// the new colors as an effect on the layers. The artboard it came from never changes.
import {cleanFx,designLimits} from '../design-core.mjs'
import {fxLimit} from '../design-fx.mjs'
import {uid} from '../mockup-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {garmentColors} from '../mockup/colors.js'
import {button,dialog,h,note,select,swatch,tool} from '../mockup/ui.js'
import * as E from './edit.js'
import {readsOn} from './lab.js'
import {gap} from './palette.js'
import {fontsOf} from './painter.js'
import {putEarly,sets} from './recolor.js'
import {chance,dressed,inkSteps,madeFor,swatches} from './swap.js'
import {fit,words} from './touch.js'

const light='#f7f7f8',dark='#1b1b1d'
export async function createColorways(app){
 const s=app.state,d=s.design;if(!d)return app.tell('Open an artboard first.',true)
 await Promise.all([app.sources.all([d]),fontsOf([d])]);const plain={...d,background:null},first=app.painter.picture(plain,700,{background:false}),found=swatches(first.getContext('2d').getImageData(0,0,first.width,first.height).data,first.width,8)
 if(!found.length)return app.tell('There is no artwork on this artboard yet.',true)
 const inks=found.map(x=>x.color),shares=found.map(x=>x.share),same=inks.map(c=>[c,c]),own=app.space.set.palettes||[],packs=[...own.map(x=>[x.id,x.name,x.colors]),...sets.map(([n,c],i)=>['set'+i,n,c])],strong=[...found].sort((a,b)=>b.share-a.share).map(x=>x.color)
 const pick=n=>{const list=[];for(const c of [...strong,'#f5f5f7','#007aff','#f5c518'])if(list.length<n&&!list.some(x=>gap(x,c)<.16))list.push(c);return list}
 // `base` holds the few inks a version is made of. Where it is missing, every color of the artwork can be changed by itself.
 const ways=[
  {id:'light',name:'For light garments',cloth:light,make:()=>madeFor(same,shares,light)},
  {id:'dark',name:'For dark garments',cloth:dark,make:()=>madeFor(same,shares,dark)},
  {id:'mono',name:'Monochrome',cloth:light,base:[pick(1)[0]],make:b=>dressed(same,inkSteps(b[0]))},
  {id:'two',name:'Two colors',cloth:dark,base:pick(2),make:b=>dressed(same,b)},
  {id:'three',name:'Three colors',cloth:dark,base:pick(3),make:b=>dressed(same,b)},
  {id:'own',name:'Palette',cloth:light,pack:packs[0][0],make:(b,w)=>dressed(same,packs.find(p=>p[0]===w.pack)[2])}
 ].filter(w=>!w.base||w.base.length<=inks.length);for(const w of ways){w.pairs=w.make(w.base,w);w.on=false}
 let cloth='';const seen=l=>!['adjust','group'].includes(l.type)&&E.isShown(d,l),differs=w=>w.pairs.some(([a,b])=>a!==b)
 const swap=pairs=>cleanFx([{id:uid(),kind:'swap',on:true,opacity:1,blend:'normal',set:{pairs,near:.6,shade:1,grain:true}}])[0]
 const wear=(l,pairs)=>{const fx=l.fx||[],late=fx.some(f=>f.kind==='swap');return {...l,fx:late?[...fx,swap(pairs)]:putEarly(fx,swap(pairs))}}
 const full=d.layers.filter(l=>seen(l)&&(l.fx?.length||0)>=fxLimit)
 const paint=w=>{const c=w.canvas,x=c.getContext('2d'),pic=w.pairs?app.painter.picture({...plain,layers:d.layers.map(l=>seen(l)&&!full.includes(l)&&differs(w)?wear(l,w.pairs):l)},440,{background:false}):first,ground=cloth||w.cloth;x.fillStyle=ground;x.fillRect(0,0,c.width,c.height);const z=Math.min(400/pic.width,400/pic.height);x.imageSmoothingQuality='high';x.drawImage(pic,220-pic.width*z/2,220-pic.height*z/2,pic.width*z,pic.height*z)
  const [level,say]=readsOn((w.pairs||same).map(([,b],i)=>({color:b,share:shares[i]})),ground);w.says.dataset.level=level;w.says.textContent=say+(w.pairs&&!differs(w)?'. Nothing had to change.':'')}
 const grid=h('div.versions',{role:'group','aria-label':'Colorways'}),info=h('p.note',{role:'status'}),room=designLimits.designs-(s.project.designs?.length||0),go=button('Make artboards',()=>make(),{cls:'primary'})
 const count=()=>{const n=ways.filter(w=>w.on).length;go.disabled=!n||n>room;go.lastChild.textContent=n>1?'Make '+n+' artboards':'Make artboard';info.textContent=n>room?'This project has room for '+Math.max(0,room)+' more artboards.':n?n+' chosen. Each becomes an artboard you can edit.':words(fit('Click the versions you want to keep.'),'Tap the versions you want to keep.')}
 const well=(c,label,set)=>h('label.well',{style:{'--c':c},title:label},h('input',{type:'color',value:c,'aria-label':label,oninput:e=>{e.target.parentNode.style.setProperty('--c',e.target.value);set(e.target.value)}}))
 function card(w){
  w.canvas=canvasOf(440);w.says=h('small',{});if(!w.pairs)return h('article.version',{'data-version':'original'},h('div.verPic',{},w.canvas),h('b',{},'Original'),w.says,h('small',{},'Stays as it is'))
  const inksRow=h('div.verInks',{});const row=()=>inksRow.replaceChildren(...(w.base?w.base.map((c,i)=>well(c,w.name+', color '+(i+1),v=>{w.base[i]=v;w.pairs=w.make(w.base,w);later(w)})):w.pairs.map(([a,b],i)=>well(b,w.name+', in place of '+a.toUpperCase(),v=>{w.pairs[i]=[a,v];later(w)}))),
   tool('dice','Other colors for '+w.name.toLowerCase(),()=>{if(w.base)w.base=chance(w.base.map(c=>[c,c])).map(p=>p[1]),w.pairs=w.make(w.base,w);else w.pairs=chance(same);row();paint(w)}),tool('undo','Start '+w.name.toLowerCase()+' again',()=>{if(w.start)w.base=[...w.start];w.pairs=w.make(w.base,w);row();paint(w)}))
  w.start=w.base&&[...w.base];const check=h('button.verPic',{type:'button','aria-pressed':'false','aria-label':w.name,onclick:()=>{w.on=!w.on;check.setAttribute('aria-pressed',String(w.on));count()}},w.canvas,h('i.verTick',{'aria-hidden':'true'}));row()
  return h('article.version',{'data-version':w.id},check,w.pack?select('Palette',packs.map(([k,n])=>[k,n]),{get:()=>w.pack,set:v=>{w.pack=v;w.pairs=w.make(w.base,w);row();paint(w)}}):h('b',{},w.name),w.says,inksRow)
 }
 const waiting=new Set();function later(w){if(waiting.has(w))return;waiting.add(w);requestAnimationFrame(()=>{waiting.delete(w);if(grid.isConnected)paint(w)})}
 const orig={cloth:light},all=[orig,...ways];grid.append(...all.map(card))
 const cloths=h('div.row.wide',{role:'group','aria-label':'Show on'}),grounds=()=>cloths.replaceChildren(button('Fitting garment',()=>{cloth='';grounds();all.forEach(paint)},{'aria-pressed':String(!cloth),cls:'link'}),...garmentColors.map(([n,c])=>swatch(c,n,()=>{cloth=c;grounds();all.forEach(paint)},cloth===c)))
 function make(){
  const chosen=ways.filter(w=>w.on);win.close();let made=0;for(const w of chosen){
   const ids=d.layers.map(l=>l.id),copy=E.cloned(d,ids),x=E.newDesign(app,{...structuredClone(d),name:(d.name+', '+(w.pack?packs.find(p=>p[0]===w.pack)[1]:w.name).toLowerCase()).slice(0,60),background:null,layers:copy.map((l,i)=>seen(d.layers[i])&&!full.includes(d.layers[i])&&differs(w)?wear(l,w.pairs):l)});if(!x)break;made++}
  if(made){app.space.panels(true);app.tell((made>1?made+' new artboards':'A new artboard')+'. The original is unchanged.',false,{action:'Back to the original',run:()=>{s.choose([]);s.set({design:d.id});app.space.panels(true)},time:8000})}
 }
 const win=dialog('Create colorways',h('div',{},h('div.verCloths',{},h('span',{},'Show on'),cloths),grid,d.background&&note('The background color of the artboard is left out, so the garment shows.'),full.length>0&&note(full.length+(full.length>1?' layers already wear':' layer already wears')+' '+fxLimit+' effects and keeps the old colors.')),{cls:'wide',actions:[info,button('Cancel',()=>win.close(),{cls:'outline'}),go]});grounds();all.forEach(paint);count()
}
