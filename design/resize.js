// Size and resolution, three things that are easily mixed up, each in its own place: how many pixels the artboard has, how large one picture
// stands on it, and how large it is printed.
import {fromPixels,toPixels} from '../design-core.mjs'
import {garments} from '../mockup/garments.js'
import {button,choice,dialog,h,note} from '../mockup/ui.js'
import {isDrawn,printAt,printOf} from './check.js'
import {sizeFields} from './dialogs.js'
import * as E from './edit.js'
import {frame} from './craft.js'
import {trim} from './frame.js'
import {around,at,scale,sizeOf} from './matrix.js'

export const levelOf=ppi=>ppi>=300?'good':ppi>=150?'fair':'low'
const saysOf={good:'Sharp in print',fair:'Usable, but not crisp',low:'Too few pixels for this size'}
export const pixelsOf=(app,l)=>{const a=app.state.project.art[l.art];return l.type==='image'&&a?a.type==='image/svg+xml'?null:{w:a.w,h:a.h}:null}
export function resize(app,start){
 const s=app.state,b=s.design;if(!b)return;const {space}=app,pics=()=>s.design.layers.filter(l=>l.type==='image'&&E.isShown(s.design,l)&&l.m),mine=pics().find(l=>s.pick.includes(l.id))||pics().at(-1),worn=()=>printOf(app,s.design),unit=()=>s.project.units==='in'?'in':'cm',per=()=>unit()==='in'?2.54:1
 const o={w:b.w,h:b.h,ppi:b.ppi,unit:space.unit},pic={id:mine?.id||'',k:1,crisp:false},print={w:worn().w};let tab=start||(mine&&s.pick.includes(mine.id)?'picture':'board'),stretch=false,win=null
 const body=h('div.sizeBody'),tabs=h('div.choice.sizeTabs',{role:'tablist','aria-label':'What to resize'}),go=button('Apply',()=>apply(),{cls:'primary'})
 const row=(n,v,level)=>h('div.fact',{'data-level':level||null},h('span',{},n),h('b',{},v)),long=cm=>(cm/per()).toFixed(1)+' '+unit()
 const field=(label,get,set,u)=>{const i=h('input',{type:'text',inputmode:'decimal','aria-label':label});const paint=()=>{if(document.activeElement!==i)i.value=get()};i.oninput=()=>{const v=parseFloat(i.value.replace(',','.'));if(v>0){set(v);again()}};i.onblur=paint;paint();return {node:h('label.number',{},h('span',{},label),i,h('i',{},u)),paint}}
 let again=()=>{}
 const board=()=>{
  const f=sizeFields(o,ok=>{go.disabled=!ok}),way=choice('Layers',[['keep','Keep the layers as they are'],['grow','Scale the layers too']],{get:()=>stretch?'grow':'keep',set:v=>{stretch=v==='grow';mark()}}),mark=()=>[...way.children].forEach((x,i)=>x.setAttribute('aria-pressed',String(!!i===stretch)));f.paint();mark()
  return [note('The artboard is the sheet you design on. More pixels give new artwork more detail. They don’t add detail to a picture that is already there.'),f.node,way,h('div.pair',{},button('Fit it to the artwork',()=>{win.close();trim(app)},{name:'crop',cls:'outline',title:'Takes the empty edges off'})),note('Layers that end up outside the artboard are kept. You can still move them back.')]
 }
 const picture=()=>{
  const list=pics();if(!list.length){go.disabled=true;return [note('There is no picture on this artboard. Letters, shapes and paths are drawn again at every size, so they stay sharp.')]}
  const l=()=>s.design.layers.find(x=>x.id===pic.id),facts=h('div.sizeFacts'),svg=()=>!pixelsOf(app,l()),own=()=>frame(app,l()),now=()=>sizeOf(l().m),base=()=>{const f=own();return {w:f.w,h:f.h}},{w:pw}=worn(),cmPer=pw/s.design.w,ppiAt=k=>2.54/cmPer/(now()*k),locked=()=>E.isLocked(s.design,l())||l().fixed
  const pick=h('select',{'aria-label':'Picture'},list.map(x=>h('option',{value:x.id},x.name)));pick.value=pic.id;pick.onchange=()=>{pic.id=pick.value;pic.k=1;pic.crisp=!!l().crisp;build()}
  const fs=[field('Width',()=>String(+fromPixels(base().w*now()*pic.k,space.unit,s.design.ppi).toFixed(2)),v=>{pic.k=toPixels(v,'px',1)&&(space.unit==='px'?v:toPixels(v*1000,space.unit,s.design.ppi)/1000)/(base().w*now())},space.unit),field('Scale',()=>String(+(now()*pic.k*100).toFixed(1)),v=>{pic.k=v/100/now()},'%'),field('Printed width',()=>String(+(base().w*now()*pic.k*cmPer/per()).toFixed(2)),v=>{pic.k=v*per()/(base().w*now()*cmPer)},unit())]
  again=()=>{for(const f of fs)f.paint();const k=now()*pic.k,ppi=Math.round(ppiAt(pic.k)),z=base(),grown=k>1.02;facts.replaceChildren(
    row('Original',svg()?'Drawn as shapes':z.w+' × '+z.h+' px'),row('On the artboard',Math.round(z.w*k)+' × '+Math.round(z.h*k)+' px'),row('Scaling',(k*100).toFixed(0)+'%'),row('In print',long(z.w*k*cmPer)+' × '+long(z.h*k*cmPer)),
    svg()?row('Resolution','Sharp at any size','good'):row('Effective resolution',ppi+' PPI, '+saysOf[levelOf(ppi)].toLowerCase(),levelOf(ppi)),
    !svg()&&grown?h('p.note',{},'This is larger than the picture itself. The same pixels are spread out, so it gets softer. No setting can bring back detail that was never there. A larger original can.'):'');go.disabled=locked()||!Number.isFinite(pic.k)||pic.k<=0;if(locked())facts.append(h('p.note',{},'This layer is locked. Unlock it to resize it.'))}
  again();return [h('label.field.flat',{},pick),h('div.numbers',{},fs.map(f=>f.node)),facts,h('div.pair',{},button('Original size',()=>{pic.k=1/now();again()},{cls:'outline',title:'One pixel of the picture for each pixel of the artboard'}),!svg()&&button('Largest size at 300 PPI',()=>{pic.k*=ppiAt(pic.k)/300;again()},{cls:'outline'})),
   !svg()&&h('h4',{},'When it is enlarged'),!svg()&&(()=>{const c=choice('When it is enlarged',[['smooth','Smooth, for photos'],['crisp','Hard pixels, for pixel art']],{get:()=>pic.crisp?'crisp':'smooth',set:v=>{pic.crisp=v==='crisp';mark()}}),mark=()=>[...c.children].forEach((x,i)=>x.setAttribute('aria-pressed',String(!!i===pic.crisp)));mark();return c})(),note('The original file is always kept. You can go back to its full size at any time.')]
 }
 const printed=()=>{
  const p=worn(),d=s.design,facts=h('div.sizeFacts'),drawn=isDrawn(app,d),f=[field('Printed width',()=>String(+(print.w/per()).toFixed(2)),v=>{print.w=v*per()},unit()),field('Printed height',()=>String(+(print.w*d.h/d.w/per()).toFixed(2)),v=>{print.w=v*per()*d.w/d.h},unit())]
  again=()=>{for(const x of f)x.paint();const ppi=d.w/(print.w/2.54),k=Math.max(1,...pics().filter(l=>pixelsOf(app,l)).map(l=>sizeOf(l.m))),real=Math.round(ppi/k);facts.replaceChildren(row('Artboard',d.w+' × '+d.h+' px'),row('In print',long(print.w)+' × '+long(print.w*d.h/d.w)),drawn?row('Resolution','Sharp at any size','good'):row('Effective resolution',real+' PPI, '+saysOf[levelOf(real)].toLowerCase(),levelOf(real)),drawn?'':row('Largest at 300 PPI',long(d.w/k/300*2.54)+' wide'),k>1.02?h('p.note',{},'One picture on it is enlarged to '+Math.round(k*100)+'%, so its own pixels count, not those of the artboard.'):'');go.disabled=!(print.w>.5&&print.w<=200)||!p.layer&&(ppi<30||ppi>1200)}
  again();return [note(p.layer?'How large it is on the '+garments[s.project.garment].name+'. No pixels change, and no detail is added or lost.':'This artboard is not on the garment yet. Here you say how large its pixels are printed. No pixels change.'),h('div.numbers',{},f.map(x=>x.node)),facts]
 }
 const parts={board:['Artboard',board],picture:['Picture',picture],print:['Print size',printed]}
 const build=()=>{again=()=>{};go.disabled=false;tabs.replaceChildren(...Object.entries(parts).map(([k,[n]])=>h('button',{type:'button',role:'tab','data-tab':k,'aria-selected':String(tab===k),'aria-pressed':String(tab===k),onclick:()=>{tab=k;build()}},n)));body.replaceChildren(...parts[tab][1]().filter(Boolean))}
 function apply(){
  win.close();const d=s.design
  if(tab==='board'){if(o.w===d.w&&o.h===d.h&&o.ppi===d.ppi)return;E.resizeDesign(app,{w:o.w,h:o.h,ppi:o.ppi,stretch});space.desk.reset()}
  else if(tab==='print'){if(Math.abs(print.w-worn().w)>.001)printAt(app,d,print.w)}
  else{const l=d.layers.find(x=>x.id===pic.id);if(!l||Math.abs(pic.k-1)<1e-5&&pic.crisp===!!l.crisp)return;s.choose([l.id]);const [x,y]=at(l.m,0,0);E.edit(app,'Resize picture',q=>{const v=q.layers.find(z=>z.id===l.id),t=around(scale(pic.k),x,y);E.shift(v,t);if(pic.k!==1)E.growFx(v,pic.k);if(pic.crisp)v.crisp=true;else delete v.crisp;E.settle(v)})}
 }
 if(mine)pic.crisp=!!mine.crisp;win=dialog('Size and resolution',h('div',{},tabs,body),{cls:'wide slim sizeWin',actions:[button('Cancel',()=>win.close(),{cls:'outline'}),go]});build()
}
