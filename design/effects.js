// The effects window: every effect on the chosen artwork itself, sorted by the kind of apparel it suits, with one strength slider, all
// other settings one click away, and before and after. What only changes the look on the 3D garment is kept apart and says so.
import {uid} from '../mockup-core.mjs'
import {cleanFx,fxStart} from '../design-core.mjs'
import {fxGroups,fxKinds,fxLimit} from '../design-fx.mjs'
import {applyEffect,effectLooks,effectPresets} from '../mockup/effects.js'
import {defaultEffect} from '../mockup-core.mjs'
import {setEffect} from '../mockup/layers.js'
import {canvasOf} from '../mockup/noise.js'
import {button,collect,dialog,h,note,slider,toggle,tool} from '../mockup/ui.js'
import {look,plan} from './backdrop.js'
import {bench,benchOf,benchStart,dataOf} from './bench.js'
import {printOf} from './check.js'
import * as E from './edit.js'
import {controls,showFx} from './fxside.js'
import {looks} from './looks.js'
import {isEarly} from './recolor.js'

const of=(kind,set={},more={})=>({kind,set,...more}),one=(kind,name,set)=>({id:kind+(name||''),name:name||fxKinds[kind].name,fx:[of(kind,set)],kind}),ready=name=>{const x=looks.find(l=>l.name===name);return {id:'look'+name,name,use:x.use,fx:x.fx,look:true}},mix=(name,...fx)=>({id:'mix'+name,name,fx,look:true}),worn=(type,name)=>({id:'worn'+type,name:name||effectLooks[type].name,garment:type})
const plate=[of('contour',{ink:'#f5f5f7',width:150,holes:'fill',smooth:120}),of('contour',{ink:'#1d1d1f',width:22,holes:'fill',smooth:120}),of('contour',{ink:'#f5f5f7',width:22,holes:'fill',smooth:120})]
export const shelves={
 vintage:['Vintage',[one('worn'),one('cracks'),mix('Distressed',of('worn',{amount:.4,size:900}),of('edges',{depth:18,amount:.8}),of('cracks',{amount:.25})),one('fade'),one('erode'),mix('Grunge',of('weather',{amount:.55}),of('paper',{amount:.3}),of('grain',{amount:.3})),one('oldcopy'),one('washed'),one('edges'),one('paper'),one('grain'),one('weather'),ready('Vintage band shirt'),ready('Old stadium')]],
 print:['Print',[one('halftone'),one('colorhalf'),one('screen','Screen print'),one('bitmap'),one('bitmap','Threshold',{smooth:0}),one('dither'),one('stipple'),one('hatch'),one('stencil'),one('bleed'),ready('One-color print'),ready('Fading dots'),{id:'films',name:'Ink separation preview',command:'separate'}]],
 race:['Motorsport',[mix('Racing outlines',of('contour',{ink:'#f5f5f7',width:26,corner:'sharp'}),of('contour',{ink:'#d8352a',width:30,corner:'sharp'}),of('contour',{ink:'#1d1d1f',width:22,corner:'sharp'})),ready('Race number'),ready('Speed lines'),one('trails'),mix('Number plate',...plate),one('metal','Metallic ink'),one('chrome'),one('pattern','Checkered',{look:'checker',size:240}),ready('Sunset stripes')]],
 y2k:['Y2K',[ready('Mirror chrome'),ready('Blue sky chrome'),ready('Liquid metal'),ready('Gold plate'),one('holo'),one('split','RGB shift'),one('fringe'),one('blocks'),one('glitch'),one('pixels'),one('scan'),one('thermal'),ready('Acid glow'),ready('Lost signal')]],
 drawn:['Illustration',[one('woodcut'),one('engrave'),one('outline','Ink drawing'),one('comic'),one('poster','Posterize'),one('cutout','Flat shapes'),one('silhouette','Silhouette'),one('trace'),one('photocopy'),one('duotone'),ready('Comic page')]],
 apparel:['Apparel decoration',[one('sewn','Embroidery look',{way:'sewn'}),one('sewn','Woven label look',{way:'woven'}),one('sewn','Soft rubber look',{way:'rubber'}),one('metal','Metallic look'),ready('Tackle twill'),ready('Letterman'),ready('Patch border'),...['puff','embroidery','chenille','patch','metallic','reflective','flock','applique'].map(x=>worn(x))]]
}
// Effects and looks whose name holds the words, for the search of the studio.
export const effectsNamed=q=>{const w=q.toLowerCase().split(/\s+/).filter(Boolean);return w.length?[...new Map([...Object.values(shelves).flatMap(x=>x[1]),...looks.map(x=>ready(x.name))].filter(x=>w.every(t=>x.name.toLowerCase().includes(t))).map(x=>[x.name,x])).values()].slice(0,5):[]}
// The setting that says how strong an effect is.
const mains={edges:'depth',erode:'depth',halftone:'size',colorhalf:'size',hatch:'size',stipple:'size',dither:'size',bitmap:'level',chrome:'shine',metal:'shine',cutout:'smooth',photocopy:'level',stencil:'level',poster:'smooth',oldcopy:'noise',sewn:'depth',pattern:'line',comic:'width',paint:'',blendin:'',recolor:'',reduce:'',swap:''}
const dotted=new Set(['halftone','colorhalf','hatch','stipple','dither','bitmap'])
const mainOf=kind=>{const set=fxKinds[kind].set;return kind in mains?mains[kind]:['amount','strength','gain','by','depth','width','blur','turn','spread','size','contrast'].find(k=>set[k]?.t==='num')||''}
export async function effectsDesk(app,tab,word=''){
 const s=app.state,l=s.picked[0],b=await benchOf(app,l,{room:Math.round(Math.max(s.design.w,s.design.h)*.06)});if(!b)return app.tell('This layer lies outside the artboard.',true)
 const {d,w,t,k}=b,{space}=app,side=Math.max(d.w,d.h),now=l.fx||[],before=b.draw(),own=()=>(space.set.looks||[]).map(x=>({id:x.id,name:x.name,fx:x.fx,base:x.base,look:true,mine:x.id})),ppcm=k*printOf(app,d).ppi/2.54,placed=()=>s.project.layers.filter(x=>x.design===d.id)
 const seen=plan(look(dataOf(before),w,t)),box=['image','paint'].includes(l.type)&&seen.way==='color'&&seen.sure?seen.kind:''
 const o={...benchStart(app),tab,item:null,start:null,list:null,power:.5,keep:true};let after=before,stopped=false,queued=false,parts=null,run=0
 // The sizes are made for artwork that fills its artboard. A small logo gets smaller cracks, lines and shadows.
 const fitTo=Math.min(1,Math.max(.15,Math.max(b.W,b.H)/side/.8))
 const dress=(x,z=1)=>cleanFx(x.fx.map(f=>{const r=fxKinds[f.kind].set,set=x.base?Object.fromEntries(Object.entries(f.set).map(([n,v])=>[n,r[n]?.unit==='px'?v*side/x.base:v])):fxStart(f.kind,d,f.set); const q=z*(x.base||fxKinds[f.kind].group==='print'?1:fitTo);if(q!==1)for(const n in set)if(r[n]?.unit==='px')set[n]=Math.min(r[n].max,Math.max(Math.min(r[n].min,set[n]),set[n]*q));return {id:uid(),on:true,opacity:f.opacity??fxKinds[f.kind].opacity??1,blend:f.blend||'normal',kind:f.kind,set}}))
 // Everything that prepares the artwork stays, for example a removed background. The rest makes room when the new effects replace it.
 const base=()=>o.keep?now:now.filter(isEarly),put=add=>{
  // Worn edges eat into every single dot when they come after a halftone, so they go before it.
  const all=base(),dots=all.findIndex(f=>dotted.has(f.kind)),before=dots<0?[]:add.filter(f=>['edges','erode'].includes(f.kind)),list=add.filter(f=>!before.includes(f)),out=[...all];out.splice(Math.max(0,dots),0,...before);const i=out.findIndex(f=>f.kind==='contour');if(i>=0&&!list.some(f=>f.kind==='contour'))out.splice(i,0,...list);else out.push(...list);return out}
 const strong=()=>{const m=o.power*2;return o.start.map(f=>{const n=mainOf(f.kind),r=fxKinds[f.kind].set[n];return r?{...f,set:{...f.set,[n]:Math.min(r.max,Math.max(r.min,r.whole?Math.round(f.set[n]*m):f.set[n]*m))}}:{...f,opacity:Math.min(1,f.opacity*Math.min(1,m))}})}
 const wear=(c,type)=>applyEffect(c,{...defaultEffect,...effectPresets[type],type},ppcm*c.width/w).art
 const paint=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(stopped)return;const x=o.item;after=!x?before:x.garment?wear(b.draw(),x.garment):b.draw(y=>({...y,fx:put(o.list)}));desk.draw()})}
 const choose=(x,quiet)=>{
  if(x.command){win.close();return space.find(x.command).run()}o.item=x;o.power=.5;if(!x.garment){o.keep=!(x.mine||x.id.startsWith('look'))||!now.some(f=>!isEarly(f));o.start=dress(x);o.list=o.start}else o.start=o.list=null
  if(o.view==='before')o.view='result';for(const c of grid.querySelectorAll('[data-fx]'))c.setAttribute('aria-pressed',String(c.dataset.fx===x.id));desk.build();build();paint();if(!quiet&&innerWidth<760)desk.stage.scrollIntoView({block:'nearest'})
 }
 const change=(f,fn)=>{const x={fx:o.list},was=o.list.map(y=>JSON.stringify([y.set.own,y.set.paper,y.set.way])).join();fn(x);o.start=o.list=x.fx;o.power=.5;if(was!==o.list.map(y=>JSON.stringify([y.set.own,y.set.paper,y.set.way])).join())build();parts?.refresh();paint()}
 const find=h('input',{type:'search',placeholder:'Find an effect','aria-label':'Find an effect'}),tabs=h('div.chips',{role:'group','aria-label':'Kind of effect'}),grid=h('div.fxShelf'),info=h('p.cutSays',{role:'status'}),panel=h('div.cutSide.fxPanel'),desk=bench(app,{w,t,k,o,pics:()=>({before,after}),built:()=>build()})
 const rest=()=>Object.entries(fxGroups).map(([g,n])=>['g-'+g,n,Object.entries(fxKinds).filter(([kind,v])=>v.group===g&&kind!=='contour').map(([kind])=>one(kind))]),all=()=>[...own(),...Object.values(shelves).flatMap(x=>x[1]),...looks.map(x=>ready(x.name)),...rest().flatMap(x=>x[2])].filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i)
 const words=x=>(x.name+' '+(x.use||'')+' '+(x.fx||[]).map(f=>fxKinds[f.kind].name).join(' ')+(x.garment?' '+effectLooks[x.garment].about:'')).toLowerCase()
 function shelf(){
  const mine=++run,word=find.value.trim().toLowerCase(),kept=own(),tabsOf=[...Object.entries(shelves).map(([id,[n]])=>[id,n]),['looks','Ready-made looks'],...(kept.length?[['mine','My looks']]:[]),...rest().map(x=>[x[0],x[1]])]
  tabs.replaceChildren(h('select.moreFx',{'aria-label':'All kinds of effects',onchange:e=>{o.tab=e.target.value;find.value='';shelf()}},tabsOf.map(([id,n])=>h('option',{value:id,selected:o.tab===id||null},n))),...tabsOf.slice(0,7).map(([id,n])=>button(n,()=>{o.tab=id;find.value='';shelf()},{'data-shelf':id,'aria-pressed':String(!word&&o.tab===id)})))
  const list=word?all().filter(x=>word.split(/\s+/).every(q=>words(x).includes(q))):o.tab==='looks'?[...kept,...looks.map(x=>ready(x.name))]:o.tab==='mine'?kept:shelves[o.tab]?.[1]||rest().find(x=>x[0]===o.tab)?.[2]||[],jobs=[]
  const cell=x=>{const host=h('i.fxPic');jobs.push([host,x]);const c=h('div.fxCell',{},h('button',{type:'button','data-fx':x.id,'aria-pressed':String(o.item?.id===x.id),onclick:()=>choose(x)},host,h('b',{},x.name),x.use&&h('small',{},x.use)),x.mine&&tool('trash','Forget “'+x.name+'”',()=>{space.keep({looks:space.set.looks.filter(y=>y.id!==x.mine)});shelf()}));return c}
  const draw=list.filter(x=>!x.garment),onlyCloth=list.filter(x=>x.garment);grid.replaceChildren(...draw.map(cell),...(onlyCloth.length?[h('p.shelfNote',{},h('b',{},'Only on the 3D garment'),'These show how a decoration made by a factory would look. They change the preview, never your print file.'),...onlyCloth.map(cell)]:[]));if(!list.length)grid.append(note('Nothing found. Try another word.'))
  ;(async()=>{for(const [host,x] of jobs){if(stopped||mine!==run)return;try{const z=Math.min(1,132/Math.max(w,t)),c=x.command?before:x.garment?wear(b.draw(y=>y,Math.min(1,z*2)),x.garment):b.draw(y=>({...y,fx:(x.mine||x.id.startsWith('look')?z=>[...now.filter(isEarly),...z]:put)(dress(x,x.look?1.3:1.9))}),Math.min(1,z*2)),p=canvasOf(264),q=p.getContext('2d'),r=Math.min(264/c.width,264/c.height)*.94;q.imageSmoothingQuality='high';q.drawImage(c,(264-c.width*r)/2,(264-c.height*r)/2,c.width*r,c.height*r);host.replaceChildren(p)}catch(e){console.warn(e)}await new Promise(r=>setTimeout(r))}})()
 }
 function build(){
  const x=o.item;go.disabled=!x;go.textContent=x?.garment?'Show on the garment':'Add';if(!x){info.replaceChildren(...(box?['This artwork still has its '+(box==='color'?'colored':box)+' background, so effects cover the whole box. ',button('Remove it first',()=>{win.close();space.find('cutout').run()},{cls:'link'})]:['Choose an effect to see it on your artwork. Nothing changes until you press Add.']));panel.replaceChildren(h('h4',{},'Effects on this layer'),now.length?h('ol.nowFx',{},now.map(f=>h('li',{},fxKinds[f.kind].name))):note('None yet.'),...now.length?[note('Order, on and off, and removing are in the Effects section on the right of the studio.')]:[],...desk.ground());return}
  if(x.garment){info.textContent=x.name+': '+effectLooks[x.garment].about+'.';panel.replaceChildren(h('h4',{},x.name),note('This is a simulation of a decoration that is made by machine. It shows on the 3D garment only. Your artwork and your print files stay as they are.'),!placed().length?note('This artwork is not on a garment yet. It will be put on the front first.'):'',...desk.ground());return}
  info.textContent=x.look?x.name+' is a set of '+o.list.length+(o.list.length===1?' effect.':' effects.')+(o.keep?'':' It takes the place of '+[...new Set(now.filter(f=>!isEarly(f)).map(f=>fxKinds[f.kind].name.toLowerCase()))].join(', ')+'.'):x.name+'. The original is kept: take the effect off any time.'
  parts=collect(()=>[h('h4',{},x.name),slider('Intensity',{get:()=>o.power,set:v=>{o.power=v;o.list=strong();paint()}}),now.some(f=>!isEarly(f))&&toggle('Keep the effects it has now',{get:()=>o.keep,set:v=>{o.keep=v;build();paint()}}),x.kind&&['halftone','colorhalf','hatch','stipple','dither','bitmap'].includes(x.kind)&&button('Open in Halftone',()=>{win.close();space.find('halftoner').run()},{name:'dots',cls:'outline wide'}),
   ...o.list.map((f,i)=>h('details.cutEdge',{open:build['f'+i]??null,ontoggle:e=>{build['f'+i]=e.currentTarget.open}},h('summary',{},o.list.length>1?fxKinds[f.kind].name:'More settings'),h('div',{},controls(app,()=>({fx:o.list}),f,change)))),...desk.ground()].flat().filter(Boolean));const top=panel.scrollTop;panel.replaceChildren(...parts.node);panel.scrollTop=top
 }
 const go=h('button.primary',{type:'button',onclick:()=>{
  const x=o.item;if(!x)return;if(x.garment){win.close();if(!placed().length)space.toGarment('full-front');const on=placed().map(q=>q.id);if(!on.length)return app.tell('Choose a garment first, then try again.',true);s.set({sel:on});s.sel=on;setEffect(s,x.garment);if(space.on==='design')space.go('split');return app.tell(x.name+' is shown on the garment. Your print file is unchanged.')}
  const next=put(o.list);if(next.length>fxLimit)return app.tell('A layer can wear up to '+fxLimit+' effects.',true);win.close();E.change(app,x.look?'Look “'+x.name+'”':'Add '+x.name.toLowerCase(),q=>{if(q.id===l.id)q.fx=next});showFx(app,x.look?'':o.list[0].id)
 }},'Add')
 const win=dialog('Effects',h('div.cutout.cutDesk.fxDesk',{},h('div.cutMain',{},desk.bar,desk.stage,info),h('div.fxSide',{},h('div.fxFind',{},find,tabs),grid),panel),{cls:'wide cutDialog',onclose:()=>{stopped=true;desk.stop()},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),go]})
 find.value=word;find.oninput=shelf;build();shelf();paint()
}
