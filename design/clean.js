// Clean Artwork: takes out unwanted colors, tidies edges and simplifies a picture for print. Every step is an effect on the layer.
import {words} from './touch.js'
import {cleanFx,fxStart} from '../design-core.mjs'
import {fxKinds,fxLimit} from '../design-fx.mjs'
import {uid} from '../mockup-core.mjs'
import {button,choice,collect,color,dialog,h,note,select,slider,toggle,tool} from '../mockup/ui.js'
import {colorAt,look,plan} from './backdrop.js'
import {bench,benchOf,benchStart,dataOf} from './bench.js'
import * as E from './edit.js'
import {hexOf,mainColors} from './palette.js'
import {canPrepare,putEarly} from './recolor.js'
import {swatches} from './swap.js'
import {needs} from './tidy.js'

const simple={none:['Keep all colors'],reduce:['Fewer colors'],mono:['Black and white'],flat:['Flat gradients'],poster:['Limited color print'],silhouette:['Silhouette'],stencil:['Stencil']},kinds={reduce:'reduce',mono:'bitmap',flat:'cutout',poster:'reduce',silhouette:'silhouette',stencil:'stencil'}
export async function clean(app){
 const s=app.state,l=s.picked[0];if(s.pick.length!==1||!canPrepare(l))return app.tell('Select one picture, text or layer first.',true);if(E.isLocked(s.design,l))return app.tell('This layer is locked. Unlock it first.',true)
 const b=await benchOf(app,l);if(!b)return app.tell('This layer lies outside the artboard.',true)
 const {d,w,t,k}=b,had=Object.fromEntries(['drop','tidy','contrast'].map(n=>[n,(l.fx||[]).find(f=>f.kind===n&&!f.mask)])),later=(l.fx||[]).find(f=>f.id&&Object.values(kinds).includes(f.kind)&&!f.mask),mine=[...Object.values(had),later].filter(Boolean).map(f=>f.id),rest=(l.fx||[]).filter(f=>!mine.includes(f.id))
 const bare=b.draw(x=>({...x,fx:rest.filter(f=>f.kind==='pure')})),data=dataOf(bare),before=b.draw(x=>({...x,fx:rest})),first=(kind,set)=>({...fxStart(kind,d),...set}),o={...benchStart(app),back:'check',tidy:had.tidy?.set||first('tidy',{pure:false}),drop:had.drop?.set||first('drop',{colors:[]}),contrast:had.contrast?.set||first('contrast',{amount:0}),way:later?Object.keys(kinds).find(n=>kinds[n]===later.kind):'none',simple:later?.set||null,pick:false}
 let after=before,stopped=false,parts=null,work=null,queued=false
 const grain=l.type==='image'?Math.max(1,E.sizeOf(l.m)):1,colorsOf=n=>mainColors(data,n,{near:.05,least:.004}).map(x=>x.color)
 // What the pictures says about itself, turned into settings. Everything it switches on is visible in the list.
 const suggest=()=>{const seen=look(data,w,t),p=plan(seen),n=needs(data,w,t),done=[];if(p.way==='color'&&p.sure){o.drop={...o.drop,colors:[hexOf(...seen.color.map(v=>v/255))],near:Math.round(Math.min(24,Math.max(6,seen.noise*1.6+3))),inside:!p.holes};done.push(p.kind+' background')}
  const px=v=>+(v/k).toFixed(1);if(n.specks){o.tidy.specks=px(Math.max(3,Math.sqrt(w*t)*.008));done.push('specks')}if(n.gaps){o.tidy.gaps=px(Math.max(2.5,Math.sqrt(w*t)*.005));done.push('pinholes')}if(n.haze){o.tidy.haze=.5;done.push('faint haze')}if(n.white){o.tidy.white=true;done.push('white rim')}if(n.black){o.tidy.black=true;done.push('black rim')}if(done.length)o.tidy.pure=true;return done}
 const list=()=>{
  const out=[];if(o.drop.colors.length)out.push({kind:'drop',id:had.drop?.id,set:o.drop});const v=o.tidy;if(v.specks||v.gaps||v.smooth||v.crisp||v.haze||v.white||v.black||v.pure)out.push({kind:'tidy',id:had.tidy?.id,set:v});const c=o.contrast;if(c.amount||c.light||c.color!==1)out.push({kind:'contrast',id:had.contrast?.id,set:c});if(o.way!=='none')out.push({kind:kinds[o.way],id:later?.id,set:o.simple})
  return cleanFx(out.map(f=>({...f,id:f.id||uid(),on:true,opacity:1,blend:'normal'})))
 },worn=add=>add.reduce((a,f)=>putEarly(a,f),rest)
 const paint=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(stopped)return;work=list();after=b.draw(x=>({...x,fx:worn(work)}));go.disabled=!work.length&&!mine.length;desk.draw()})}
 const start=way=>{o.way=way;if(way==='none')o.simple=null;else o.simple=way==='reduce'?first('reduce',{colors:colorsOf(6)}):way==='poster'?first('reduce',{colors:colorsOf(4),mix:.7}):way==='mono'?first('bitmap',{ink:'#000000'}):way==='flat'?first('cutout',{levels:5}):first(kinds[way])}
 const desk=bench(app,{w,t,k,o,pics:()=>({before,after}),built:()=>build(),tap:(u,v)=>{const c=colorAt(data,w,t,u,v);if(!c)return;if(!o.pick)return say('To take a color out, press “Pick a color” first.');const x=hexOf(...c.map(v=>v/255));if(!o.drop.colors.includes(x))o.drop={...o.drop,colors:[...o.drop.colors,x].slice(-8)};o.pick=false;build();paint()}})
 const info=h('p.cutSays',{role:'status'}),side=h('div.cutSide'),say=x=>{info.textContent=x}
 // Jumps along the rim of the artwork, so that every part of the edge can be looked at closely.
 let stop=0;const edges=()=>{const c=dataOf(after),spots=[];for(let n=0;n<4000&&spots.length<8;n++){const a=n*2.399963,r=.06+.46*Math.sqrt((n%97)/97),x=Math.round((.5+Math.cos(a)*r)*w),y=Math.round((.5+Math.sin(a)*r)*t),i=(y*w+x)*4;if(x<2||y<2||x>w-3||y>t-3)continue;const on=c[i+3]>200,off=c[i+3]<30,q=c[i+8+3];if((on&&q<30||off&&q>200)&&!spots.some(p=>Math.hypot(p[0]-x/w,p[1]-y/t)<.12))spots.push([x/w,y/t])}return spots}
 const inspect=()=>{const list=edges();if(!list.length)return say('This artwork has no edge to look at: it covers its whole box.');const [u,v]=list[stop++%list.length];desk.closeTo(u,v,5/Math.max(.2,k*Math.min(1,grain)));say('Edge '+((stop-1)%list.length+1)+' of '+list.length+'. Press again for the next one, or Fit to see everything.')}
 const px={step:.5,show:v=>+v.toFixed(1),read:v=>v,unit:'px'},of=(box,key)=>({get:()=>o[box][key],set:v=>{o[box]={...o[box],[key]:v};parts?.refresh();paint()}}),edge=(key,label,max)=>slider(label,{...of('tidy',key),min:0,max,...px}),has=(c,x)=>c.includes(x),flip=x=>{const c=o.drop.colors;o.drop={...o.drop,colors:has(c,x)?c.filter(y=>y!==x):[...c,x]};build();paint()}
 const fold=(name,key,...kids)=>h('details.cutEdge',{open:build[key]??(key==='a')?true:null,ontoggle:e=>{build[key]=e.currentTarget.open}},h('summary',{},name),h('div',{},...kids))
 function build(){
  const c=o.drop.colors,main=swatches(data,w,7).map(x=>x.color).filter(x=>!['#ffffff','#000000'].includes(x)).slice(0,6),big=Math.max(30,Math.round(Math.max(d.w,d.h)/60))
  parts=collect(()=>[
   button('Clean it for me',()=>{const done=suggest();build();paint();say(done.length?'Took care of: '+done.join(', ')+'. Check the edges, and switch off what you don’t want.':'This artwork looks clean already. You can still change anything below.')},{name:'wand',cls:'outline wide'}),
   fold('Remove colors','a',h('div.chips',{},[['#ffffff','White'],['#000000','Black']].map(([x,n])=>button(n,()=>flip(x),{cls:'outline','aria-pressed':String(has(c,x))})),button('Pick a color',()=>{o.pick=!o.pick;build();say(o.pick?words('Click the color in the picture that should go.','Tap the color in the picture that should go.'):'')},{name:'dropper',cls:'outline','aria-pressed':String(o.pick)})),h('div.dots',{},[...new Set([...main,...c.filter(x=>x!=='#ffffff'&&x!=='#000000')])].map(x=>h('button.swatch',{type:'button',title:(has(c,x)?'Keep ':'Remove ')+x.toUpperCase(),'aria-label':(has(c,x)?'Keep ':'Remove ')+x.toUpperCase(),'aria-pressed':String(has(c,x)),style:{'--c':x},onclick:()=>flip(x)}))),c.length>0&&[slider('Tolerance',{...of('drop','near'),min:0,max:60,step:1,show:v=>v,read:v=>v,unit:''}),note('Higher also takes colors that are close to it, like near-white or near-black.'),toggle('Keep details inside the artwork',of('drop','inside'))]),
   fold('Tidy the edges','b',edge('specks','Remove specks',big),edge('gaps','Close small gaps',big),edge('smooth','Smooth jagged edges',Math.max(12,big/3)),toggle('Remove white rim',of('tidy','white')),toggle('Remove black rim',of('tidy','black')),toggle('Clean the edge colors',of('tidy','pure'),'Takes the old background out of soft edges'),(o.tidy.white||o.tidy.black||o.tidy.pure)&&slider('Width of the rim',{...of('tidy','reach'),min:1,max:Math.max(12,big/3),...px}),slider('Repair see-through edges',of('tidy','haze')),slider('Edge hardness',of('tidy','crisp'))),
   fold('Simplify','c',select('Turn it into',Object.entries(simple).map(([v,[n]])=>[v,n]),{get:()=>o.way,set:v=>{start(v);build();paint()}}),o.way!=='none'&&more(),slider('Contrast',{...of('contrast','amount'),min:-1,max:1})),
   button('Look at the edges',inspect,{name:'zoom',cls:'outline wide'}),...desk.ground()
  ].flat().filter(Boolean));const top=side.scrollTop;side.replaceChildren(...parts.node);side.scrollTop=top
 }
 // The settings of the chosen way to simplify, only the ones that matter here.
 function more(){
  const f=o.way,g=key=>({get:()=>o.simple[key],set:v=>{o.simple={...o.simple,[key]:v};parts?.refresh();paint()}}),r=fxKinds[kinds[f]].set,smooth=r.smooth&&slider('Smoothing',{...g('smooth'),min:0,max:r.smooth.max,...px})
  if(f==='reduce'||f==='poster')return [slider('Number of colors',{get:()=>o.simple.colors.length,set:v=>{const n=Math.round(v);if(n!==o.simple.colors.length){o.simple={...o.simple,colors:colorsOf(n)};build();paint()}},min:1,max:12,step:1,show:v=>v,read:v=>v,unit:''}),h('div.reduceTo',{},o.simple.colors.map((c,i)=>color('Color '+(i+1),{get:()=>o.simple.colors[i]||c,set:v=>{o.simple={...o.simple,colors:o.simple.colors.map((x,j)=>j===i?v:x)};paint()}}))),smooth,f==='poster'&&slider('Dots between colors',g('mix'))]
  if(f==='mono'||f==='stencil')return [slider('Threshold',g('level')),toggle('Swap light and dark',g('invert')),color('Ink color',g('ink')),smooth,f==='stencil'&&slider('Bridge width',{...g('bridge'),min:0,max:r.bridge.max,...px}),note('Light parts become see-through, so the garment shows there.')]
  if(f==='flat')return [slider('Tones',{...g('levels'),min:2,max:10,step:1,show:v=>v,read:v=>Math.round(v),unit:''}),smooth];return [color('Color',g('ink')),smooth]
 }
 const go=button('Apply',()=>{
  work=list();const next=worn(work);if(next.length>fxLimit)return app.tell('A layer can wear up to '+fxLimit+' effects.',true);win.close();E.change(app,'Clean artwork',x=>{if(x.id!==l.id)return;if(next.length)x.fx=next;else delete x.fx});app.space.panels(true);app.tell(work.length?'Artwork cleaned. The original is unchanged below: open Clean Artwork again to change it.':'Cleaning taken off again.')
 },{cls:'primary'})
 const win=dialog('Clean artwork',h('div.cutout.cutDesk',{},h('div.cutMain',{},desk.bar,desk.stage,info),side),{cls:'wide cutDialog',onclose:()=>{stopped=true;desk.stop()},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),go]})
 build();say(mine.length?'These are the settings this layer has now.':'Start with “Clean it for me”, or choose what to do yourself.');paint()
}
