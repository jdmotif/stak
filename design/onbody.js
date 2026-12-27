// Preview on garment: puts the open artwork on a garment and gives the controls that belong to it in one panel.
import {uid} from '../mockup-core.mjs'
import {garmentColors,nameOf} from '../mockup/colors.js'
import {renderShot,Stopped} from '../mockup/export.js'
import {garments,blankIds,blanksFor} from '../mockup/garments.js'
import {colorsOn,dye,fitIn as fit,resize} from '../mockup/layers.js'
import {openGarment} from '../mockup/range.js'
import {button,dialog,follow,h,note,number,section} from '../mockup/ui.js'

// The ten usual places. Each garment names its own places, so every one of these lists where it can be, best first.
export const spots=[
 ['center-chest','Center chest',['center-chest','center-front','front-small']],['left-chest','Left chest',['left-chest']],['oversized','Oversized front',['oversized-front','front-large','large-front','full-front']],
 ['full-back','Full back',['full-back','large-back','back']],['upper-back','Upper back',['upper-back']],['sleeve','Sleeve',['left-sleeve']],['pocket','Pocket',['pocket','back-pocket-R']],
 ['neck','Neck label',['nape']],['thigh','Thigh',['thigh-L','leg-small-L']],['leg','Pant leg',['leg-L']]
]
export const spotOn=(garment,id)=>{const all=garments[garment].places,want=spots.find(s=>s[0]===id)?.[2]||[];return want.map(n=>all.find(p=>p.id===n)).find(Boolean)||null}
// Which garment to change to when the open one has no such place.
const homes={pocket:'hoodie',neck:'tee'},homeOf=id=>[homes[id]||'tee',...blankIds].find(g=>spotOn(g,id))
// The place a design sits at, as long as it is still in its middle.
const placeOf=(p,l)=>l&&garments[p.garment].places.filter(x=>x.panel===l.panel&&Math.abs(x.x-l.x)<.6&&Math.abs(x.y-l.y)<.6).sort((a,b)=>Math.abs(a.w-l.w)-Math.abs(b.w-l.w))[0]||null
// The print of the open artboard. The one that is selected wins when it lies on the garment more than once.
export const printIn=s=>{const on=s.project.layers.filter(l=>l.design===s.ui.design);return on.find(l=>s.sel.includes(l.id))||on.find(l=>l.visible)||on[0]||null}
const most=(p,l)=>{const a=garments[p.garment].panels[l.panel].area;return fit(l.w/l.h,a.w,a.h).w}

// One click: the artwork lies on the garment that was used last, in a sensible place, next to the drawing table.
export function onGarment(app){
 const {state:s,space}=app;if(!s.design)return app.tell('Open an artboard first.',true);if(!s.design.layers.length)return app.tell('This artboard is still empty. Add your artwork first.',true)
 const last=space.set.garment;if(!s.project.layers.length&&!s.project.others&&blankIds.includes(last)&&last!==s.project.garment)app.garment(last,true)
 const have=printIn(s);if(!have){const {garment}=s.project,spot=spotOn(garment,'center-chest')||garments[garment].places[0],wide=s.design.w/s.design.h>1.6
  // Wide artwork reads best across the chest. Everything else gets the full front when there is one.
  space.toGarment(wide?spot.id:garments[garment].places.find(x=>x.id==='full-front')?.id||spot.id);if(!printIn(s))return}
 else{if(!have.visible)s.edit('Show on garment',p=>{p.layers.find(l=>l.id===have.id).visible=true});s.select([have.id]);if(space.on!=='mockup')space.go('split');app.show(have.panel)}
 space.grip?.put('half',true);app.open('wear');space.sheet='';s.set({side:'booth'})
}
// Puts the print at one of the places. Its proportions stay as they are.
export function putAtSpot(app,id){
 const {state:s,space}=app;let place=spotOn(s.project.garment,id);const name=spots.find(x=>x[0]===id)[1]
 if(!place){const to=homeOf(id);if(!to)return;app.garment(to,true);app.tell('A '+garments[s.project.garment].name.toLowerCase()+' has this place, so the preview shows that now.',false,{action:'Undo',run:()=>{app.step('undo');app.step('undo')}});place=spotOn(to,id)}
 return moveTo(app,place,name)
}
function moveTo(app,place,name=place.name){
 const {state:s,space}=app,l=printIn(s);if(!l)return space.toGarment(place.id)
 s.edit('Place at '+name.toLowerCase(),p=>{const x=p.layers.find(v=>v.id===l.id),f=fit(x.w/x.h,place.w,place.h);resize(x,f.w,f.h);Object.assign(x,{panel:place.panel,x:place.x,y:place.y,r:0})});s.select([l.id]);app.show(place.panel)
}
// The same print once more, at another place.
function addAt(app,place){const {state:s}=app,l=printIn(s);if(!l||!app.room())return;const id=uid();s.edit('Add placement',p=>{const x=structuredClone(p.layers.find(v=>v.id===l.id)),f=fit(x.w/x.h,place.w,place.h);resize(x,f.w,f.h);p.layers.push(app.cleanLayer({...x,id,group:null,panel:place.panel,x:place.x,y:place.y,r:0},p.garment))});s.select([id]);app.show(place.panel)}
// Gives the print the same spot on the other garments of the project. Only garments that have this spot take part.
export function copySpot(app){
 const {state:s}=app,p=s.project,l=printIn(s),from=placeOf(p,l);if(!l)return 0;const key=from&&spots.find(x=>x[2].includes(from.id))?.[0],mine=garments[p.garment].panels[l.panel].area;let n=0
 const to=o=>{const g=garments[o.garment],place=from&&(g.places.find(x=>x.id===from.id)||key&&spotOn(o.garment,key));if(place)return {panel:place.panel,x:place.x,y:place.y,...fit(l.w/l.h,Math.max(place.w,Math.min(l.w,g.panels[place.panel].area.w)),Math.max(place.h,Math.min(l.h,g.panels[place.panel].area.h)))};const area=g.panels[l.panel]?.area;return !from&&area?{panel:l.panel,x:area.x+(l.x-mine.x)*area.w/mine.w,y:area.y+(l.y-mine.y)*area.h/mine.h,...fit(l.w/l.h,Math.min(l.w,area.w),Math.min(l.h,area.h))}:null}
 const can=(p.others||[]).filter(to);if(!can.length)return 0
 s.edit('Same place on all garments',q=>{const now=q.layers.find(x=>x.id===l.id);for(const o of q.others){const t=to(o);if(!t)continue;n++;const {w,h:tall,...at}=t,k=o.layers.find(x=>x.design===l.design),width=Math.min(l.w,w),size={w:width,h:width*l.h/l.w,r:l.r};if(k)Object.assign(k,at,size);else o.layers.push(app.cleanLayer({...structuredClone(now),id:uid(),group:null,...at,...size},o.garment))}});return n
}
// The garment in black and in white, side by side, without changing the project.
export async function blackWhite(app){
 if(app.lacks3D())return;const s=app.state,p=s.project,grid=h('div.compare.two'),stop=new AbortController(),d=dialog('On black and on white',h('div',{},grid,note('Click one to keep that color.')),{cls:'wide',onclose:()=>stop.abort()});await app.ready();app.busy=true
 try{for(const [name,c] of [garmentColors[0],garmentColors[5]]){const now=s.colorway,way={...now,colors:colorsOn(p.garment,now.colors,c),finish:'none'},pic=await renderShot(app.stage.engine,p,{colorway:way,view:{...app.stage.view,zoom:1,x:0,y:0},width:800,height:960,backdrop:app.backdrop(p.scene.background),signal:stop.signal});grid.append(h('button',{type:'button','data-cloth':c,onclick:()=>{d.close();dye(s,c,name)}},pic,h('b',{},name)))}}
 catch(e){if(!(e instanceof Stopped)){console.error(e);app.tell('The garments could not be drawn.',true)}}finally{app.relax()}
}
export const wearPanel={title:'On the garment',key:(p,ui,sel)=>JSON.stringify([p.garment,ui.design,p.layers.filter(l=>l.design).map(l=>[l.id,l.design,l.panel]),sel,p.others?.map(o=>[o.id,o.garment]),p.designs?.length]),build(app){
 const {state:s,space}=app,g=()=>garments[s.project.garment],l=()=>printIn(s),d=s.design,u=()=>s.project.units==='in'?2.54:1
 const kinds=h('select',{'aria-label':'Garment'},blanksFor(s.project.garment).map(x=>h('option',{value:x.id},x.name)));kinds.value=s.project.garment;kinds.onchange=()=>{app.garment(kinds.value);space.keep({garment:kinds.value})}
 const cloth=h('div.cloths',{role:'group','aria-label':'Garment color'},garmentColors.map(([n,c,finish])=>h('button.swatch',{type:'button',title:n,'aria-label':n,'data-c':c,style:{'--c':c},onclick:()=>dye(s,c,n,finish)})));follow(()=>{const now=Object.values(s.colorway.colors)[0];for(const b of cloth.children)b.setAttribute('aria-pressed',String(b.dataset.c===now))})
 const others=(s.project.others||[]).map(o=>[o.id,garments[o.garment].name]),where=section('Garment',h('label.field.flat',{},kinds),cloth,h('div.pair',{},button('Black and white',()=>blackWhite(app),{name:'compare',cls:'outline'}),button('All colors',()=>app.open('colors'),{name:'colors',cls:'outline'})))
 if(!d)return h('div',{},where,note('Open an artboard to place it.'))
 if(!l())return h('div',{},where,section('Placement',note('“'+d.name+'” is not on the garment yet.'),button('Put it on the garment',()=>onGarment(app),{cls:'primary wide'})))
 const chips=h('div.spots',{role:'group','aria-label':'Placement'},spots.filter(([id])=>homeOf(id)||spotOn(s.project.garment,id)).map(([id,name])=>{const has=spotOn(s.project.garment,id);return h('button',{type:'button','data-spot':id,'data-away':has?null:'',title:has?name:name+', on a '+garments[homeOf(id)].name.toLowerCase(),onclick:()=>putAtSpot(app,id)},name)}));follow(()=>{const at=placeOf(s.project,l());for(const b of chips.children)b.setAttribute('aria-pressed',String(!!at&&spotOn(s.project.garment,b.dataset.spot)?.id===at.id))})
 const size=(w,merge)=>s.edit('Print size',p=>{const x=p.layers.find(v=>v.id===l().id),k=Math.max(1,Math.min(w,most(p,x)))/x.w;resize(x,x.w*k,x.h*k)},{merge:merge&&'printsize'}),sizes=[['S',.5],['M',.75],['L',1]],place=()=>placeOf(s.project,l()),full=()=>{const x=l(),q=place();return q?fit(x.w/x.h,q.w,q.h).w:most(s.project,x)}
 const steps=h('div.chips',{role:'group','aria-label':'Print size'},sizes.map(([n,k])=>button({S:'Small',M:'Medium',L:'Large'}[n],()=>size(full()*k),{'data-size':n})));follow(()=>{if(l())for(const [i,b] of [...steps.children].entries())b.setAttribute('aria-pressed',String(Math.abs(l().w-full()*sizes[i][1])<.15))})
 const facts=h('p.note',{role:'status'});follow(()=>{const x=l();if(x){const r=app.dpi(x);facts.dataset.level=r?.grade||'';facts.textContent=(r?r.text+' at this size. '+r.note+'.':'')}})
 const more=h('select',{'aria-label':'Print it a second time'},h('option',{value:''},'Add a second place'),g().places.map(p=>h('option',{value:p.id},p.name)));more.onchange=()=>{const p=g().places.find(x=>x.id===more.value);if(p)addAt(app,p)}
 return h('div',{},section('Placement',chips,h('label.field.flat',{},(()=>{const all=h('select',{'aria-label':'All places'},h('option',{value:''},'All places on this garment'),g().places.map(p=>h('option',{value:p.id},p.name)));follow(()=>{all.value=placeOf(s.project,l())?.id||''});all.onchange=()=>{const p=g().places.find(x=>x.id===all.value);if(p)moveTo(app,p)};return all})())),
  section('Print size',steps,h('div.numbers',{},number('Width',{get:()=>(l()?.w||0)/u(),set:v=>size(v*u(),true),unit:()=>s.project.units==='in'?'in':'cm',places:1}),number('Height',{get:()=>(l()?.h||0)/u(),set:v=>{const x=l();size(v*u()*x.w/x.h,true)},unit:()=>s.project.units==='in'?'in':'cm',places:1})),facts),where,
  section('More placements',h('label.field.flat',{},more),others.length>0&&button('Same place on my other garments',()=>{const n=copySpot(app);app.tell(n?'Copied to '+n+(n===1?' garment.':' garments.'):'None of your other garments has this place.',!n)},{name:'copy',cls:'outline wide'}),button(others.length?'Add another garment':'Show it on a second garment too',()=>app.open('map'),{name:'plus',cls:'outline wide'}),others.length>0&&h('div.chips',{},others.map(([id,n])=>button('Open '+n.toLowerCase(),()=>openGarment(s,id))))),
  button('Back to the artwork',()=>{s.set({open:false});space.go('design');space.side('desk')},{name:'back',cls:'primary wide'}))
}}
