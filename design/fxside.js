// The panel of effects: what a layer wears, the settings of each effect, and the window to choose from.
import {uid} from '../mockup-core.mjs'
import {blendNames,cleanFx,designBlends,fxStart} from '../design-core.mjs'
import {fxGroups,fxKinds,fxLimit,patterns} from '../design-fx.mjs'
import {inkColors} from '../mockup/colors.js'
import {canvasOf} from '../mockup/noise.js'
import {palette} from '../mockup/panels.js'
import {loadFont,textSize} from '../mockup/type.js'
import {button,color,dialog,h,icon,note,select,slider,toggle,tool} from '../mockup/ui.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {effectsDesk} from './effects.js'
import {canPrepare} from './recolor.js'
import {looks} from './looks.js'
import {askText,fold} from './sides.js'
import {inkField,stopsField} from './tones.js'
import {still} from './matrix.js'

const open={id:'',tab:'looks'},side=d=>Math.max(d.w,d.h),wears=l=>l&&l.type!=='adjust'
// Shows the settings of one effect in the panel.
export const showFx=(app,id)=>{open.id=id;app.space.panels(true)}
const dress=(list,d,base=4500)=>cleanFx(list.map(f=>({id:uid(),on:true,opacity:f.opacity??fxKinds[f.kind].opacity??1,blend:f.blend,kind:f.kind,set:base===4500?fxStart(f.kind,d,f.set):Object.fromEntries(Object.entries(f.set).map(([k,v])=>[k,fxKinds[f.kind].set[k]?.unit==='px'?v*side(d)/base:v]))})))
const plain=list=>list.map(({kind,set,opacity,blend})=>({kind,set:structuredClone(set),opacity,blend}))
// ----- Changes to what the chosen layers wear
export function addFx(app,kind,set={},name=fxKinds[kind].name){
 const s=app.state;if(!s.picked.some(wears))return app.tell('Select the layer that should get the effect first.');let last=''
 E.change(app,'Add '+name.toLowerCase(),(l,d)=>{if(!wears(l))return;if((l.fx?.length||0)>=fxLimit)return app.tell('A layer can wear up to '+fxLimit+' effects.',true);const [f]=dress([{kind,set}],d);(l.fx||=[]).push(f);last=f.id});open.id=last;app.space.panels(true)
}
export function wearLook(app,look){
 if(!app.state.picked.some(wears))return app.tell('Select the layer that should get the look first.');open.id='';E.change(app,'Look “'+look.name+'”',(l,d)=>{if(wears(l))l.fx=dress(look.fx,d,look.base)});app.space.panels(true)
}
export const copyFx=app=>{const l=app.state.picked[0];if(l?.fx?.length){app.fxHeld={fx:plain(l.fx),base:side(app.state.design),solid:l.solid};app.tell('Effects copied. Select other layers and paste them.')}}
export const pasteFx=app=>{const {fxHeld:x}=app;if(x)E.change(app,'Paste effects',(l,d)=>{if(!wears(l))return;l.fx=dress(x.fx,d,x.base);if(x.solid<1)l.solid=x.solid;else delete l.solid})}
export const dropFx=app=>E.change(app,'Remove effects',l=>{delete l.fx;delete l.solid})
// ----- The controls of one effect, made from the list of facts
// `per` pixels make one `unit`, and `after` puts a control of its own behind another one.
export function controls(app,l,f,ch,{per=1,unit='px',after={}}={}){
 const facts=fxKinds[f.kind],now=()=>l().fx?.find(x=>x.id===f.id)?.set||f.set,put=(k,v,name)=>ch(facts.name+': '+name.toLowerCase(),x=>{const e=x.fx?.find(y=>y.id===f.id);if(e)e.set[k]=v},'fx'+f.id+k),again=()=>app.space.panels(true)
 const hide={ink:s=>s.own,from:s=>s.way==='near',size:s=>s.way==='mix',ground:s=>'paper' in s?!s.paper:'second' in s&&!s.second,steps:s=>!s.own,lineColor:s=>!s.line}
 return Object.entries(facts.set).map(([k,r])=>{
  if(hide[k]?.(f.set))return null;const get=()=>now()[k],set=v=>put(k,v,r.name),root=r.unit==='px'&&r.max>300,mid=v=>root?Math.sqrt(Math.max(0,v-r.min)):v,out=v=>root?v*v+r.min:v
  if(r.t==='flag')return toggle(r.name,{get,set});if(r.t==='pick')return select(r.name,Object.entries(r.options),{get,set});if(r.t==='color')return color(r.name,{get,set,saved:palette(app),presets:inkColors});if(r.t==='ink')return inkField(app,r.name,get,set,again);if(r.t==='stops')return stopsField(app,get,set)
  if(r.t==='seed')return button('Shuffle',()=>set(Math.floor(Math.random()*9999)),{name:'rotate',cls:'outline wide',title:'The same effect with other grains'})
  if(r.t==='pairs')return h('div.reduceTo',{},get().length?get().map(([a,b],i)=>color(a.toUpperCase()+' becomes',{get:()=>get()[i]?.[1]||b,set:v=>set(get().map((q,j)=>j===i?[q[0],v]:q))})):note('Open Recolor to find the colors of this layer.'),button('Open Recolor',()=>app.space.find('recolor').run(),{name:'drop',cls:'outline wide'}))
  if(r.t==='colors')return h('div.reduceTo',{},get().map((c,i)=>h('span.chipPair',{},color('Color '+(i+1),{get:()=>get()[i]||c,set:v=>set(get().map((x,j)=>j===i?v:x))}),get().length>1&&tool('trash','Take color '+(i+1)+' off',()=>{set(get().filter((_,j)=>j!==i));again()}))),h('div.pair',{},button('Add',()=>{set([...get(),app.space.ink]);again()},{name:'plus',cls:'outline',disabled:get().length>15}),button('From the layer',async()=>{const {mainColors}=await import('./palette.js'),q=picture(app,[l().id],true);set(mainColors(q,get().length).map(x=>x.color));again()},{cls:'outline',title:'Finds the colors that cover most of the layer'})))
  const pc=r.unit==='%',metric=r.unit==='px'&&per!==1,row=slider(r.name,{base:mid(fxStart(f.kind,app.state.design)[k]),get:()=>mid(get()),set:v=>set(r.whole?Math.round(out(v)):r.unit==='px'?+out(v).toFixed(out(v)<20?1:0):out(v)),min:mid(r.min),max:mid(r.max),step:root?.05:r.unit==='px'&&r.max>60||r.whole||r.unit==='°'?1:r.unit==='px'?.1:.01,show:v=>pc?Math.round(v*100):metric?+(out(v)/per).toFixed(per>200?3:2):+out(v).toFixed(out(v)<20&&!r.whole?1:0),read:v=>pc?v/100:mid(metric?v*per:v),unit:metric?unit:r.unit});return after[k]?[row,after[k]]:row
 })
}
// The pixels of some layers, small. `bare` leaves their effects away.
export function picture(app,ids,bare=false,most=420){const d=C.soloOf(app.state.design,ids),c=app.painter.picture(bare?{...d,layers:d.layers.map(l=>({...l,fx:undefined,solid:undefined}))}:d,most);return c.getContext('2d').getImageData(0,0,c.width,c.height).data}
export const fxKey=l=>[l.solid<1,l.fx?.map(f=>[f.id,f.kind,f.on,!!f.mask,f.mask?.show,Object.entries(fxKinds[f.kind].set).map(([k,r])=>['flag','pick'].includes(r.t)?f.set[k]:['ink','stops','colors','pairs'].includes(r.t)?[f.set[k]?.kind,(f.set[k]?.stops||f.set[k]).length]:k==='line'?f.set[k]>0:0)]),open.id]
export function fxSide(app,l,first,ch){
 const list=first.fx||[],space=app.space,at=id=>x=>x.fx?.find(f=>f.id===id),move=(i,by)=>ch('Reorder effects',x=>{const [f]=x.fx.splice(i,1);x.fx.splice(i+by,0,f)}),bare=on=>{if(app.painter.naked===on)return;app.painter.naked=on;space.desk.draw('all');app.sheets.stale();app.soon()}
 const row=(f,i)=>{
  const facts=fxKinds[f.kind],on=open.id===f.id,get=()=>l().fx?.find(x=>x.id===f.id)||f,change=(n,fn,m)=>ch(facts.name+': '+n,x=>{const e=at(f.id)(x);if(e)fn(e,x)},m&&m+f.id)
  return h('li',{'data-on':on||null,'data-off':f.on?null:''},h('div.fxHead',{},tool(f.on?'eye':'hidden',(f.on?'Turn off ':'Turn on ')+facts.name,()=>change(f.on?'off':'on',e=>{e.on=!e.on})),h('button.fxName',{type:'button','aria-expanded':String(on),onclick:()=>{open.id=on?'':f.id;space.panels(true)}},h('span',{},facts.name),icon(on?'down1':'right1')),tool('up','Move '+facts.name+' earlier',()=>move(i,-1),{disabled:!i}),tool('down','Move '+facts.name+' later',()=>move(i,1),{disabled:i===list.length-1}),tool('trash','Remove '+facts.name,()=>ch('Remove '+facts.name.toLowerCase(),x=>{x.fx=x.fx.filter(e=>e.id!==f.id);if(!x.fx.length)delete x.fx}))),
   on&&h('div.fxBody',{},controls(app,l,f,ch),slider('Opacity',{base:1,get:()=>get().opacity,set:v=>change('opacity',e=>{e.opacity=v},'fxo')}),select('Blend',designBlends.map(b=>[b,blendNames[b]]),{get:()=>get().blend,set:v=>change('blend mode',e=>{e.blend=v})}),
    f.mask?[slider('Soft edge of the limit',{get:()=>get().mask?.feather??0,set:v=>change('soft limit',e=>{e.mask.feather=v},'fxf'),min:0,max:200,step:1,show:v=>v,read:v=>v,unit:'px'}),h('div.pair',{},button('Swap inside and outside',()=>change('swap limit',e=>{e.mask.show=!e.mask.show}),{cls:'outline'}),button('Remove limit',()=>change('everywhere',e=>{delete e.mask}),{cls:'outline'}))]
     :app.state.area?button('Only inside the selection',()=>E.edit(app,facts.name+' in the selection',(d,p)=>{const e=at(f.id)(d.layers.find(x=>x.id===first.id));e.mask={kind:'paint',show:true,m:still,art:C.record(app,p,app.state.area,'Mask'),density:1,feather:0,on:true,linked:true}},{zone:null}),{name:'mask',cls:'outline wide'}):note('To limit the effect to a part of the layer, select that part first.'),
    h('div.pair',{},button('Reset',()=>{change('reset',(e,x)=>{e.set=fxStart(f.kind,app.state.design);e.opacity=facts.opacity??1;e.blend='normal'});space.panels(true)},{name:'reset',cls:'outline'}),button('Duplicate',()=>ch('Duplicate effect',x=>{if(x.fx.length<fxLimit)x.fx.splice(i+1,0,{...structuredClone(x.fx[i]),id:uid()})}),{name:'copy',cls:'outline',disabled:list.length>=fxLimit}))))
 }
 const peek=list.length>0&&button('Hold to see without',()=>{},{name:'compare',cls:'outline'});if(peek){peek.onpointerdown=e=>{peek.setPointerCapture(e.pointerId);bare(true)};peek.onpointerup=peek.onpointercancel=peek.onblur=()=>bare(false);peek.onkeydown=e=>{if([' ','Enter'].includes(e.key))bare(true)};peek.onkeyup=()=>bare(false)}
 return fold('Effects',list.some(f=>f.kind!=='contour')&&h('ol.fxList',{},list.map((f,i)=>f.kind!=='contour'&&row(f,i))),h('div.pair',{},button('Add effect',()=>gallery(app),{name:'effects',cls:list.length?'outline':'primary'}),peek),
  list.length>0&&[slider('Artwork under the styles',{get:()=>l().solid??1,set:v=>ch('Artwork opacity',x=>{if(v>=1)delete x.solid;else x.solid=v},'solid')}),h('div.pair',{},button('Save as look',()=>keepLook(app),{name:'star',cls:'outline'}),button('Copy effects',()=>copyFx(app),{cls:'outline'}),button('Remove all',()=>dropFx(app),{cls:'outline'}))],app.fxHeld&&button('Paste effects',()=>pasteFx(app),{cls:'outline'}),!list.length&&note('Effects change how the layer looks, never the layer itself.'))
}
async function keepLook(app){const l=app.state.picked[0],mine=app.space.set.looks||[];if(!l?.fx?.length)return;if(mine.length>=40)return app.tell('You can keep up to 40 looks of your own.',true);const n=await askText('Save look','Name','My look '+(mine.length+1));if(n){app.space.keep({looks:[...mine,{id:uid(),name:n,base:side(app.state.design),fx:plain(l.fx)}]});app.tell('Saved. Your looks stay in this browser.')}}
// ----- Little pictures of every effect, drawn on a badge made for this
let sample=null;const shown=new Map(),boost={wear:1.7,print:2.6,digital:1.5,drawn:2.2,color:1,bend:1.4,style:1.5}
async function sampleOf(){
 if(sample)return sample;await loadFont('STAK Display');const text={value:'NOVA',font:'STAK Display',size:430,weight:400,color:'#f5f5f7',align:'center',spacing:0,line:1,caps:false,stroke:.05,strokeColor:'#10204a',outline:false,shadow:0,shadowColor:'#1d1d1f',shape:'none',bend:50},{w}=textSize(text),g=uid(),k=1120/w
 const base={visible:true,opacity:1,blend:'normal',parent:g};return sample={g,layers:[{...base,id:uid(),type:'shape',shape:'ellipse',w:900,h:900,radius:0,sides:6,inner:.5,stroke:null,strokeWidth:0,fill:{kind:'radial',angle:0,stops:[[0,'#fff3d6',1],[.35,'#5aa9ff',1],[.75,'#1f4fd0',1],[1,'#0b1a4a',1]]},m:[1,0,0,1,700,600]},{...base,id:uid(),type:'text',text,m:[k,0,0,k,700,960]}]}
}
function draw(app,s,fx,px=132){
 const d={w:1400,h:1400,ppi:300,background:null,layers:[{id:s.g+fx.map(f=>f.id).join(),type:'group',visible:true,opacity:1,blend:'normal',parent:null,m:[...still],fx},...s.layers.map(l=>({...l,parent:s.g+fx.map(f=>f.id).join()}))]},c=canvasOf(px*2),was=app.painter.naked;app.painter.naked=false;app.painter.draw(c.getContext('2d'),d,[px/700,0,0,px/700,0,0]);app.painter.naked=was;return c
}
export async function thumbOf(app,key,fx){let c=shown.get(key);if(!c){c=draw(app,await sampleOf(),fx());shown.set(key,c)}return c}
const small=x=>({w:4500*x,h:4500*x})
// Fills the pictures in one after the other, so the window opens at once.
function lazily(app,jobs,alive){const go=async()=>{while(jobs.length&&alive()){const t=performance.now();while(jobs.length&&performance.now()-t<24){const [host,key,fx]=jobs.shift();try{const c=await thumbOf(app,key,fx),o=canvasOf(c.width);o.getContext('2d').drawImage(c,0,0);host.replaceChildren(o)}catch(e){console.warn(e)}}await new Promise(r=>setTimeout(r))}};go()}
export function gallery(app,wanted=''){
 const l=app.state.picked[0];if(app.state.pick.length===1&&canPrepare(l)&&E.boundsOf(app,app.state.design,[l.id]))return effectsDesk(app,wanted||'vintage');let tab=wanted==='looks'||fxGroups[wanted]?wanted:open.tab
 const {space}=app,body=h('div.fxGrid'),tabs=h('div.chips',{role:'group','aria-label':'Kind of effect'}),info=h('p.note'),find=h('input',{type:'search',placeholder:'Find an effect','aria-label':'Find an effect'});let run=0
 const cell=(name,sub,key,fx,use,extra)=>{const host=h('i.fxPic',{'data-light':['print','drawn'].includes(fxKinds[key]?.group)||null});jobs.push([host,key,fx]);return h('div.fxCell',{},h('button',{type:'button',onclick:()=>{d.close();use()}},host,h('b',{},name),sub&&h('small',{},sub)),extra)};let jobs=[]
 const effect=([k,v])=>cell(v.name,'',k,()=>dress([{kind:k,set:fxStart(k,small(.311*boost[v.group]))}],small(.311),small(.311).w),()=>addFx(app,k)),look=x=>cell(x.name,x.use,'look'+(x.id||x.name),()=>dress(x.fx.map(f=>({...f,set:x.base?f.set:fxStart(f.kind,small(.311*1.6),f.set)})),small(.311),x.base?x.base/1.6:small(.311).w),()=>wearLook(app,x),x.id&&tool('trash','Forget “'+x.name+'”',()=>{space.keep({looks:space.set.looks.filter(y=>y.id!==x.id)});paint()}))
 const paint=()=>{
  jobs=[];const mine=++run,word=find.value.trim().toLowerCase(),all=[['looks','Looks'],...Object.entries(fxGroups)];tabs.replaceChildren(...all.map(([k,n])=>button(n,()=>{open.tab=tab=k;find.value='';paint()},{'aria-pressed':String(!word&&tab===k)})))
  const kinds=Object.entries(fxKinds).filter(([k,v])=>k!=='contour'&&(word?v.name.toLowerCase().includes(word):v.group===tab)),sets=word?[...(space.set.looks||[]),...looks].filter(x=>(x.name+(x.use||'')).toLowerCase().includes(word)):tab==='looks'?[...(space.set.looks||[]),...looks]:[]
  body.replaceChildren(...sets.map(look),...kinds.map(effect));if(!body.children.length)body.append(note('Nothing found. Try another word.'));info.textContent=!word&&tab==='looks'?'A look is a set of effects. It takes the place of the effects the layer has now, and you can change every part of it afterwards.':'The pictures show a sample. You set the size and strength on your own artwork.';lazily(app,jobs,()=>mine===run&&body.isConnected)
 }
 find.oninput=paint;const d=dialog('Effects',h('div.fxGallery',{},find,tabs,info,body),{cls:'wide'});paint()
}
// ----- Layers that are only a pattern or a texture
export function surfaces(app){
 const body=h('div.fxGrid'),jobs=[],tex=[['Worn spots','worn',{amount:.75}],['Cracks','cracks',{amount:.8}],['Weather','weather',{amount:.8}],['Paper fibers','paper',{amount:.8}],['Grain','grain',{amount:.8,cut:true}]]
 const put=(name,kind,set,solid)=>{d.close();const q=app.state.design;E.insert(app,'New '+(solid?'texture':'pattern')+' layer',[{type:'fill',name,color:app.space.ink,...(solid?{}:{solid:0}),fx:dress([{kind,set}],q)}]);app.space.panels(true)}
 const cell=(name,kind,set,solid)=>{const host=h('i.fxPic');jobs.push([host,'surface'+name,()=>dress([{kind,set:fxStart(kind,small(1),set)}],small(.311),4500)]);body.append(h('div.fxCell',{},h('button',{type:'button',onclick:()=>put(name,kind,set,solid)},host,h('b',{},name))))}
 for(const [k,n] of Object.entries(patterns))if(k!=='grain')cell(n,'pattern',{look:k,color:app.space.ink},false);for(const [n,k,s] of tex)cell(n,k,s,true)
 const d=dialog('Pattern or texture layer',h('div.fxGallery',{},note('The layer covers the whole artboard. Clip it to the layer below, or give it a blend mode, to put the pattern on your artwork.'),body),{cls:'wide'})
 ;(async()=>{for(const [host,key,fx] of jobs){if(!body.isConnected)return;const solid=!/pattern/.test(fx()[0].kind),l={id:uid(),type:'fill',visible:true,opacity:1,blend:'normal',parent:null,color:app.space.ink,...(solid?{}:{solid:0}),fx:fx()},c=canvasOf(264);app.painter.draw(c.getContext('2d'),{w:1400,h:1400,background:null,layers:[l]},[264/1400,0,0,264/1400,0,0]);host.replaceChildren(c);await new Promise(r=>setTimeout(r))}})()
}
