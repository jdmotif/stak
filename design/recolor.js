// Recolor: the colors of the artwork as a list, each one with the color it should become. The result is an effect on the layer, so the
// artwork stays whole and every color can be changed again later.
import {fit} from './touch.js'
import {cleanFx} from '../design-core.mjs'
import {fxLimit} from '../design-fx.mjs'
import {uid} from '../mockup-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {button,choice,collect,color,dialog,follow,h,icon,note,slider,toggle,tool} from '../mockup/ui.js'
import {colorAt} from './backdrop.js'
import {bench,benchOf,benchStart,ctx,dataOf,drawStrokes,tilesOf} from './bench.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {still} from './matrix.js'
import {menu} from './menu.js'
import {rgbOf} from './adjust.js'
import {createColorways} from './colorways.js'
import {gap,hexOf,lab} from './palette.js'
import {askText} from './sides.js'
import {chance,dressed,faint,followers,madeFor,readable,swatches} from './swap.js'

export const canPrepare=l=>!!l&&!['adjust','fill'].includes(l.type)
// Preparing comes first: taking colors out, tidying edges, new colors. Looks and borders come after.
const ranks={drop:0,pure:1,tidy:2,contrast:3,swap:5}
export const isEarly=f=>(ranks[f.kind]??9)<6
export function putEarly(list,f){const r=ranks[f.kind]??4,at=list.findIndex(x=>x.id!==f.id&&(ranks[x.kind]??9)>r);const out=list.filter(x=>x.id!==f.id),i=at<0?out.length:Math.min(out.length,at);out.splice(i,0,f);return out}
export const sets=[['Black and white',['#1d1d1f','#f5f5f7']],['Electric blue',['#0b1a4a','#007aff','#f5f5f7']],['Collegiate',['#10204a','#b3202c','#f3e2c7']],['Washed',['#3b3a3f','#8d6f5e','#d8c7ae','#f3ece0']],['Forest',['#142a1f','#2f6b45','#c9b98a','#f3ece0']],['Night drive',['#0c0d1a','#3a2a8c','#e0389a','#7fe3ff']],['Desert',['#3a1f16','#b4532a','#e2a45a','#f6e3c3']],['Ice',['#0f2a3d','#4d8fb8','#bfe3f2','#ffffff']],['Mono red',['#1d1d1f','#d8352a','#f5f5f7']]]
const hues=[[8,'Pink'],[29,'Red'],[55,'Orange'],[100,'Yellow'],[145,'Green'],[195,'Teal'],[255,'Blue'],[300,'Purple'],[345,'Pink'],[368,'Pink']]
// A plain name for a color, by where it lies on the wheel and how light it is.
export function wordFor(c){
 const [L,a,b]=lab(...rgbOf(c)),n=Math.hypot(a,b),turn=(Math.atan2(b,a)*180/Math.PI+360)%360;if(L<.24||L<.32&&n<.03)return 'Black';if(n<.022)return L>.94?'White':'Grey';if(turn>40&&turn<115){if(L>.78&&n<.09)return 'Cream';if(L<.6&&turn<90||n<.06)return L>.6?'Beige':'Brown'}if(turn>215&&turn<290&&L<.4)return 'Navy'
 const name=hues.reduce((p,x)=>Math.abs(x[0]-turn)<Math.abs(p[0]-turn)?x:p)[1];return name==='Red'&&L>.72?'Pink':name
}

export async function recolor(app,{cloth}={}){
 const s=app.state,l=s.picked[0];if(s.pick.length!==1||!canPrepare(l))return app.tell('Select one picture, text or layer first.',true);if(E.isLocked(s.design,l))return app.tell('This layer is locked. Unlock it first.',true)
 const b=await benchOf(app,l);if(!b)return app.tell('This layer lies outside the artboard.',true)
 const old=(l.fx||[]).find(f=>f.kind==='swap'&&!f.mask),{w,t,k}=b,o={...benchStart(app),count:8,near:old?.set.near??.6,shade:old?.set.shade??1,grain:old?.set.grain??true,similar:true,where:'layer',on:-1,...(cloth&&{cloth})},strokes=[]
 const bare=b.draw(x=>({...x,fx:(x.fx||[]).filter(f=>f.id!==old?.id&&(ranks[f.kind]??9)<5)})),data=dataOf(bare),before=b.draw(x=>({...x,fx:(x.fx||[]).filter(f=>f.id!==old?.id)}));let list=[],pairs=[],shares=[],after=before,stopped=false,parts=null
 const find=()=>{list=swatches(data,w,o.count);const was=pairs.length?pairs:old?.set.pairs||[];pairs=list.map(x=>[x.color,was.find(p=>p[0]===x.color)?.[1]||x.color]);for(const p of was)if(p[0]!==p[1]&&!pairs.some(q=>q[0]===p[0])){pairs.push(p);list.push({color:p[0],share:0})}shares=list.map(x=>x.share)}
 const effect=()=>cleanFx([{id:old&&o.where==='layer'?old.id:uid(),kind:'swap',on:true,opacity:1,blend:'normal',set:{pairs,near:o.near,shade:o.shade,grain:o.grain}}])[0]
 const past=[];const keep=()=>{past.push([structuredClone(pairs),strokes.length]);if(past.length>60)past.shift()}
 let queued=false;const paint=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(stopped)return
  const full=b.draw(x=>({...x,fx:putEarly((x.fx||[]).filter(f=>f.id!==old?.id),effect())}));after=full
  if(o.where==='brush'||o.where==='area'&&s.area){const veil=o.where==='brush'?drawStrokes(canvasOf(w,t),strokes):areaVeil(),c=canvasOf(w,t),x=ctx(c),q=canvasOf(w,t),y=ctx(q);x.drawImage(before,0,0);x.globalCompositeOperation='destination-out';x.drawImage(veil,0,0);y.drawImage(full,0,0);y.globalCompositeOperation='destination-in';y.drawImage(veil,0,0);x.globalCompositeOperation='lighter';x.drawImage(q,0,0);after=c}
  desk.draw();advise()})}
 const areaVeil=()=>{const f=canvasOf(b.W,b.H),c=canvasOf(w,t);s.area.lay(ctx(f),{x:b.X,y:b.Y,w:b.W,h:b.H},0);ctx(c).drawImage(f,0,0,w,t);return c}
 const desk=bench(app,{w,t,k,o,pics:()=>({before,after}),built:()=>{build();advise()},tap:(u,v)=>{const c=colorAt(data,w,t,u,v);if(!c)return;const at=hexOf(...c.map(x=>x/255));let i=0,d=9;pairs.forEach(([p],n)=>{const g=gap(p,at);if(g<d){d=g;i=n}});if(d>.06){keep();pairs.push([at,at]);shares.push(0);i=pairs.length-1}o.on=i;build();side.querySelectorAll('.swaps li')[i]?.scrollIntoView({block:'nearest'})},stroke:(line,when)=>{if(when==='start'){keep();strokes.push(line)}else if(when==='drop')strokes.pop();paint()}})
 const info=h('p.cutSays',{role:'status'}),side=h('div.cutSide'),change=()=>pairs.some(([p,q])=>p!==q)
 const advise=()=>{
  const low=o.back==='cloth'?faint(pairs,shares,o.cloth):[];info.dataset.kind=low.length?'unsure':'';go.disabled=!change()||o.where==='brush'&&!strokes.length
  info.replaceChildren(...(low.length?[wordFor(low[0].color)+(low.length>1?' and '+(low.length-1)+' more colors nearly disappear':' nearly disappears')+' on this garment. ',button('Make it readable',()=>{keep();pairs=madeFor(pairs,shares,o.cloth);build();paint()},{cls:'link'})]:[!list.length?'There are no colors here to change.':change()?'Only the colors change. Light, shadow and see-through parts stay.':fit('Pick a new color for any of these, or click a color in the picture.')]))
 }
 const put=(i,c)=>{pairs=o.similar?followers(pairs,i,c):pairs;pairs[i]=[pairs[i][0],c];parts?.refresh();paint()}
 let hot=0;const settled=()=>{const now=performance.now();if(now-hot>700)keep();hot=now}
 const off=(b,why)=>{follow(()=>{b.disabled=why()});return b}
 const set=(key,again=true)=>v=>{o[key]=v;parts?.refresh();if(again)paint()}
 const apply=colors=>{keep();pairs=dressed(pairs,colors);build();paint()},strip=c=>h('i.strip',{},c.slice(0,6).map(x=>h('b',{style:{'--c':x}})))
 function build(){
  const own=app.space.set.palettes||[],brush=o.where==='brush';if(!brush)o.hold='move'
  parts=collect(()=>[
   h('div.swapHead',{'aria-hidden':'true'},h('span',{},'Original'),h('span',{},'New color')),h('ol.swaps',{},pairs.map(([p],i)=>h('li',{'data-on':o.on===i||null},h('i.dot',{style:{'--c':p}}),h('div.swapName',{},h('b',{},wordFor(p)),h('small',{},p.toUpperCase()),shares[i]?h('small',{},Math.max(1,Math.round(shares[i]*100))+'%'):null),icon('right1'),color(wordFor(p),{get:()=>pairs[i]?.[1],set:c=>{settled();put(i,c)},saved:undefined,presets:[]}),off(tool('undo','Back to '+p.toUpperCase(),()=>{keep();pairs[i]=[p,p];build();paint()}),()=>pairs[i]?.[1]===p)))),
   h('div.pair',{},button('Randomize',()=>{keep();pairs=chance(pairs);build();paint()},{name:'dice',cls:'outline'}),button('Reset',()=>{keep();pairs=pairs.map(([p])=>[p,p]);build();paint()},{name:'reset',cls:'outline'})),
   slider('How many colors',{get:()=>o.count,set:v=>{o.count=Math.round(v);find();build();paint()},min:2,max:14,step:1,show:v=>v,read:v=>v,unit:''}),
   toggle('Change similar shades too',{get:()=>o.similar,set:set('similar',false)}),
   h('div',{},off(button('Undo last change',()=>{const last=past.pop();if(!last)return;pairs=last[0];strokes.length=last[1];build();paint()},{name:'undo',cls:'outline wide'}),()=>!past.length)),
   h('details.cutEdge',{open:build.sets||null,ontoggle:e=>{build.sets=e.currentTarget.open}},h('summary',{},'Swap the whole palette'),h('div',{},h('div.palettes',{},[...own.map(x=>[x.name,x.colors,x.id]),...sets].map(([n,c])=>h('button',{type:'button',onclick:()=>apply(c)},strip(c),h('span',{},n)))),h('div.pair',{},button('Mix them up',()=>{keep();const c=pairs.map(p=>p[1]);c.push(c.shift());pairs=pairs.map((p,i)=>[p[0],c[i]]);build();paint()},{name:'swap',cls:'outline'}),button('Save palette',async()=>{const n=await askText('Save palette','Name','Palette '+(own.length+1));if(n){app.space.keep({palettes:[...own,{id:uid(),name:n,colors:[...new Set(pairs.map(p=>p[1]))]}]});build()}},{name:'star',cls:'outline'})))),
   h('details.cutEdge',{open:build.fine||null,ontoggle:e=>{build.fine=e.currentTarget.open}},h('summary',{},'Fine tuning'),h('div',{},slider('Tolerance',{get:()=>o.near,set:set('near')}),slider('Keep light and shadow',{get:()=>o.shade,set:set('shade')}),toggle('Keep texture',{get:()=>o.grain,set:set('grain')}))),
   h('h4',{},'Where'),choice('Where',[['layer','All of it'],...(s.area?[['area','Selection']]:[]),['brush','Paint it'],['every','Every layer']],{get:()=>o.where,set:v=>{o.where=v;o.hold=v==='brush'?'keep':'move';build();desk.build();paint()}}),
   brush&&[note(strokes.length?'The new colors show only where you paint.':'Paint over the part that should change.'),h('div.pair.brushPair',{},[['keep','Paint','brush'],['drop','Erase','eraser']].map(([v,n,i])=>button(n,()=>{o.hold=o.hold===v?'move':v;build();desk.build()},{name:i,cls:'outline','aria-pressed':String(o.hold===v)}))),slider('Brush size',{get:()=>o.size,set:set('size',false),min:4,max:240,step:1,show:v=>v,read:v=>v,unit:'px'})],
   ...desk.ground()
  ].flat().filter(Boolean));const top=side.scrollTop;side.replaceChildren(...parts.node);side.scrollTop=top
 }
 const effectOn=(x,f)=>{if((x.fx?.length||0)>=fxLimit&&!x.fx.some(y=>y.id===f.id))return app.tell('A layer can wear up to '+fxLimit+' effects.',true);x.fx=putEarly(x.fx||[],f)}
 function done(kind='apply'){
  const f=effect(),where=o.where;win.close()
  if(kind==='copy'){let id='';E.edit(app,'Recolored copy',d=>{const i=d.layers.findIndex(x=>x.id===l.id),copy=E.cloned(d,E.below(d,l.id)),top=copy.find(x=>x.parent===l.parent)||copy.at(-1);id=top.id;top.name=(l.name+' recolored').slice(0,60);f.id=uid();effectOn(top,f);d.layers.splice(Math.max(i,...E.below(d,l.id).map(y=>d.layers.findIndex(x=>x.id===y)))+1,0,...copy);d.layers[i].visible=false});s.choose([id]);return app.tell('The recolored copy is a layer of its own. The original is below it, hidden.')}
  let n=0;E.edit(app,'Recolor',(d,p)=>{
   if(where==='every')for(const x of d.layers){if(x.type==='adjust'||x.type==='group'||E.isLocked(d,x)||E.below(d,l.id).includes(x.id)&&x.id!==l.id)continue;effectOn(x,{...structuredClone(f),id:x.id===l.id&&old?old.id:uid()});n++}
   else{const x=d.layers.find(y=>y.id===l.id);if(where!=='layer')f.mask={kind:'paint',show:true,m:still,art:C.record(app,p,where==='area'?s.area:tilesOf(drawStrokes(canvasOf(b.W,b.H),strokes),b.X,b.Y),'Mask'),density:1,feather:0,on:true,linked:true};effectOn(x,f);n++}
  });app.space.panels(true);app.tell(where==='every'?'New colors on '+n+' layers. The originals are unchanged below.':'New colors applied. Open Recolor again to change them.')
 }
 // Copies of the artboard, with the colors that would disappear changed.
 async function versions(kinds){
  const mine=effect();win.close();for(const [name,ground] of kinds){
   const d=s.projectDesign?.(b.d.id)||s.project.designs.find(x=>x.id===b.d.id),ids=d.layers.map(x=>x.id),copy=E.cloned(d,ids),made=E.newDesign(app,{...structuredClone(d),name:d.name+' '+name,layers:copy});if(!made)return
   const jobs=[];for(const [i,x] of d.layers.entries()){if(!made.layers[i]||x.type==='adjust'||x.type==='group'||!E.isShown(d,x))continue;const c=app.painter.picture({...d,background:null,layers:[{...x,parent:null,clip:undefined,opacity:1,blend:'normal'}]},600,{background:false}),found=swatches(dataOf(c),c.width,8),start=found.map(q=>[q.color,q.color]),next=madeFor(start,found.map(q=>q.share),ground);if(next.some(([p,q])=>p!==q))jobs.push([made.layers[i].id,next])}
   E.edit(app,'Colors for '+name,q=>{for(const [id,pairs] of jobs){const x=q.layers.find(y=>y.id===id);if(x)x.fx=[...(x.fx||[]),...cleanFx([{id:uid(),kind:'swap',on:true,opacity:1,blend:'normal',set:{pairs,near:mine.set.near,shade:1,grain:true}}])].slice(-fxLimit)}if(q.background)q.background=null})
  }
  app.space.panels(true);app.tell(kinds.length>1?'Two new artboards: one for light and one for dark garments. The original is unchanged.':'A new artboard for '+kinds[0][0]+'. The original is unchanged.',false,{time:8000})
 }
 const go=button('Apply',()=>done(),{cls:'primary'}),more=button('Other ways',e=>menu([{name:'Create colorways',icon:'colors',about:'Six versions of the artboard, side by side',run:()=>{win.close();createColorways(app)}},{name:'New recolored layer',icon:'layers',about:'The original stays below it, hidden',off:change()?'':'Change a color first.',run:()=>done('copy')},{name:'Version for dark garments',icon:'garments',about:'A new artboard. Dark colors turn light where needed.',run:()=>versions([['dark garments','#1d1d1f']])},{name:'Version for light garments',icon:'garments',about:'A new artboard. Light colors turn dark where needed.',run:()=>versions([['light garments','#f5f5f7']])},{name:'Both versions',icon:'garments',run:()=>versions([['light garments','#f5f5f7'],['dark garments','#1d1d1f']])}],{at:e.currentTarget,label:'Other ways to use the colors',tell:x=>app.tell(x,true)}),{name:'more',cls:'outline'})
 find();const win=dialog('Recolor',h('div.cutout.cutDesk',{},h('div.cutMain',{},desk.bar,desk.stage,info),side),{cls:'wide cutDialog',onclose:()=>{stopped=true;desk.stop()},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),more,go]});build();paint()
}
