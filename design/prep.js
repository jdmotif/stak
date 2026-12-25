// Smart Print Prep: six guided steps from an imported graphic to a file for a printer. It measures, suggests and shows, and only makes a
// new artboard at the end. The artwork it started from is never changed.
import {uid} from '../mockup-core.mjs'
import {cleanFx,cmOf,designLimits,fxStart} from '../design-core.mjs'
import {cleanPrint,methods} from '../print-core.mjs'
import {zipSync} from 'fflate'
import {garmentColors,nameOf} from '../mockup/colors.js'
import {loadGarment} from '../mockup/engine.js'
import {renderShot,save,slug,Stopped,toBlob} from '../mockup/export.js'
import {garmentParts} from '../mockup-core.mjs'
import {garments} from '../mockup/garments.js'
import {palette} from '../mockup/panels.js'
import {canvasOf} from '../mockup/noise.js'
import {camerasOf} from '../mockup/people.js'
import {button,color,dialog,h,icon,note,select,swatch} from '../mockup/ui.js'
import {cutLayer,maskOf,readLayer} from './autocut.js'
import {inspect,isDrawn,lengthText,printOf,reportText} from './check.js'
import * as C from './craft.js'
import {artFile} from './dialogs.js'
import * as E from './edit.js'
import {framed,inkBox} from './frame.js'
import {fontsOf} from './painter.js'
import {mainColors} from './palette.js'
import {spotsOf} from './preflight.js'
import {putEarly} from './recolor.js'
import {madeFor} from './swap.js'
import {films,firstSep,notes} from './separate.js'
import {toPDF,toSVG} from './vector-out.js'
import {weakSays} from './weak.js'
import {work} from './work.js'

const ctx=c=>c.getContext('2d',{willReadFrequently:true}),bytes=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),pct=v=>v<.01?'less than 1%':Math.round(v*100)+'%'
// The pieces of clothing a designer thinks of, and the 3D garment that shows each of them here.
const pieces=[['tee','T-shirt','tee'],['hoodie','Hoodie','hoodie'],['sweatshirt','Sweatshirt','hoodie','Shown on the hoodie'],['jeans','Jeans','jeans'],['sweatpants','Sweatpants','trackpants','Shown on the track pants'],['shorts','Shorts','shorts'],['tracksuit','Tracksuit','trackjacket','Shown on the track jacket'],['cap','Headwear','cap'],['custom','Custom','','No 3D preview, only your sizes']]
const cloths=['Jet Black','Pure White','Washed Black','Heather Grey','Cream','Navy','Burgundy','Forest Green'].map(n=>garmentColors.find(c=>c[0]===n)).filter(Boolean)
const order=['general','dtf','dtg','screen','vinyl','embroidery','sublimation','transfer'],steps=['Artwork','Method','Garment','Corrections','Compare','Export']
const levels={good:'check',fair:'warn',low:'warn',info:'info'}

export async function smartPrep(app){
 const s=app.state,d=s.design;if(!d)return app.tell('Open an artboard first.',true);if(!d.layers.some(l=>E.isShown(d,l)&&l.type!=='group'))return app.tell('Add artwork first. Then Smart Print Prep can look at it.',false,{action:'Upload',run:()=>app.chooseFiles('design')})
 if(document.querySelector('dialog.prep'))return;await Promise.all([app.sources.all([d]),fontsOf([d])])
 const u=s.project.units==='in'?'in':'cm',per=u==='in'?2.54:1,now=printOf(app,d),had=cleanPrint(s.project.print),onIt=now.layer,first=garments[s.project.garment].id,ink=inkBox(app,d);if(!ink)return app.tell('There is nothing to see on this artboard.',true)
 const pieceOf=id=>pieces.find(p=>p[2]===id)?.[0]||pieces.find(p=>garments[p[2]]?.type===garments[id].type)?.[0]||'tee'
 const o={step:0,method:s.project.print?had.method:'dtf',piece:pieceOf(first),place:'',cloth:Object.values(s.colorway.colors)[0],w:0,fix:new Map(),compare:'both',files:new Set(['png','sheet','picture']),inks:0,name:(d.name+' prepared').slice(0,60)}
 const spec=()=>o.method===had.method?had.spec:cleanPrint({method:o.method}).spec,garment=()=>pieces.find(p=>p[0]===o.piece)[2],places=()=>garment()?garments[garment()].places:[]
 // ----- What is there. Everything said below was counted in the pixels.
 const main=d.layers.filter(l=>l.type==='image'&&E.isShown(d,l)&&!E.isLocked(d,l)).map(l=>({l,b:E.boundsOf(app,d,[l.id])})).filter(x=>x.b).sort((a,b)=>b.b.w*b.b.h-a.b.w*a.b.h)[0]?.l||null,src=main&&s.project.art[main.art],vector=src?.type==='image/svg+xml'
 let stopped=false,turn=0,cut=null,cutting=null,facts=null,after=null,seen=null,shot3d=null,busy3d=false,win=null,done=null;const arts={},surfaces=new Map()
 const reading=(async()=>{if(!main||vector||main.mask)return null;const r=await readLayer(app,d,main);seen=r?.seen||null;return r})()
 const cutNow=()=>cutting||=(async()=>{const r=await reading;if(!r||r.seen.way!=='color')return null;const made=await cutLayer(r);if(!made)return null;const id=C.record(app,{art:arts},made.surface,'Mask');surfaces.set(id,made.surface);return cut={...made,id}})().catch(e=>{console.warn(e);return null})
 const has=k=>!!o.fix.get(k)
 // ----- The prepared artboard with the corrections that are switched on. The same recipe makes the preview and the result.
 const fx=(kind,set)=>cleanFx([{id:uid(),kind,on:true,opacity:1,blend:'normal',set:{...fxStart(kind,d),...set}}])[0]
 function build(){
  let q=structuredClone(d);for(const [id,v] of surfaces)app.sources.surfaces.set(id,v);if(has('ground')||has('cut'))q.background=null
  if(has('cut')&&cut){const l=q.layers.find(x=>x.id===main.id);l.mask=maskOf(cut.id);l.fx=[fx('pure',{way:'mix',from:cut.from,size:1}),...(l.fx||[]).filter(f=>f.kind!=='pure')]}
  const add=[],f=facts,k=f?.k||1,px=v=>+(v/k).toFixed(1),tidy={}
  if(has('fringe'))Object.assign(tidy,{white:true,black:!!f?.needs.black,pure:true});if(has('specks'))Object.assign(tidy,{specks:px(Math.max(3,Math.sqrt(f.w*f.h)*.008)),haze:.5});if(Object.keys(tidy).length)add.push(fx('tidy',{pure:false,...tidy}))
  if(has('see'))add.push(fx('swap',{pairs:seenOn(),near:.6,shade:1,grain:true}));if(has('contrast'))add.push(fx('contrast',{amount:.35}));if(has('inks'))add.push(fx('reduce',{colors:inksNow(),mix:has('dots')?.8:0,dot:dotOf()}));else if(has('dots'))add.push(fx('reduce',{colors:inksNow(Math.max(3,spec().colors||8)),mix:.8,dot:dotOf()}))
  if(has('soft'))add.push(fx('halftone',{own:true,of:'clear',size:Math.max(4,facts.ink.w/o.w*.06),contrast:0}))
  if(has('light')||has('dark'))add.push(fx('contour',{ink:has('light')?'#ffffff':'#000000',width:Math.max(2,facts.ink.w/o.w*.14)}))
  if(add.length){
   const tops=q.layers.filter(l=>!l.parent),one=tops.length===1&&!['fill','adjust'].includes(tops[0].type)?tops[0]:null;let to=one
   if(!to){to=E.clean({id:uid(),type:'group',name:'Prepared artwork',visible:true,locked:false,fixed:false,opacity:1,blend:'normal',parent:null});q.layers=[...q.layers.map(l=>l.parent?l:{...l,parent:to.id}),to]}
   for(const e of add)to.fx=['contour','halftone'].includes(e.kind)?[...(to.fx||[]),e]:putEarly(to.fx||[],e);to.fx=to.fx.slice(0,16)
  }
  if(has('canvas')){const b=inkBox(app,q,{past:true});if(b){const r=Math.ceil(Math.max(b.w,b.h)*.02),side=designLimits.side,w=Math.min(side,Math.ceil(b.w)+r*2),t=Math.min(side,Math.ceil(b.h)+r*2);q=framed(q,{x:Math.floor(b.x)-r,y:Math.floor(b.y)-r,w,h:t})}}
  return q
 }
 // Dots of about 0.7 mm in print, but never smaller than a pixel.
 const dotOf=()=>Math.max(1,Math.round(facts.ink.w/o.w*.07))
 const inksNow=(n=0)=>{const c=facts?.colors||[];return c.slice(0,Math.max(1,n||o.inks||Math.min(spec().colors||6,c.length||1)))}
 // The same artwork with other inks where it would disappear into the garment.
 const seenOn=()=>{const all=mainColors(facts.data,8,{near:.06,least:.006});return madeFor(all.map(x=>[x.color,x.color]),all.map(x=>x.share),o.cloth)}
 // How large the artwork is printed. The width that is asked for is that of what can be seen, not of the empty space around it.
 const small=q=>app.painter.picture(q,1100,{background:!!q.background}),scaleOf=()=>o.w/(facts?.ink||ink).w,inks=new WeakMap(),
 // The size that was asked for belongs to what is left after the corrections, not to a speck that will be gone.
 sizeOf=q=>{if(!inks.has(q))inks.set(q,inkBox(app,q)||facts?.ink||ink);const k=o.w/inks.get(q).w;return {w:q.w*k,h:q.h*k,ppi:2.54/k}}
 // A picture that was made larger holds less than the artboard says.
 const real=q=>{let k=1;for(const l of q.layers){if(l.type==='image'&&E.isShown(q,l)&&s.project.art[l.art]?.type!=='image/svg+xml')k=Math.max(k,E.sizeOf(l.m))}return sizeOf(q).ppi/k},drawn=isDrawn(app,d)
 async function measure(){
  const mine=++turn;await reading;if(stopped||mine!==turn)return
  if(has('cut'))await cutNow();if(stopped||mine!==turn)return;const fixes=new Map(o.fix);for(const k of [...o.fix.keys()])if(k!=='cut'&&k!=='ground')o.fix.delete(k);const q=build();o.fix.clear();for(const [k,v] of fixes)o.fix.set(k,v)
  const box=inkBox(app,q)||ink;if(!o.w){facts={ink:box};o.w=onIt?+(onIt.w*box.w/d.w).toFixed(1):wide()}
  const c=small(q),w=c.width,t=c.height,data=ctx(c).getImageData(0,0,w,t).data,k=w/q.w,z=spec(),mm=k&&k*box.w/(o.w*10)
  const [v,n,weak]=await Promise.all([work('survey',{data,w,h:t,o:{perMm:mm,line:z.line||.3,gap:z.gap||.3}}),work('needs',{data,w,h:t}),work('weak',{data,w,h:t,cloth:bytes(o.cloth)})]);if(stopped||mine!==turn)return
  const solid=new Uint8Array(w*t);for(let i=0;i<solid.length;i++)solid[i]=data[i*4+3]>40?1:0;const spots=spotsOf(solid,w,t),most=spots[0]?.n||1,loose=spots.filter(x=>x.n<Math.max(4,most*.0006)).length
  // Light and dark of the artwork itself: a narrow range prints flat.
  const steps=new Uint32Array(256);let ink=0;for(let i=0;i<data.length;i+=4)if(data[i+3]>200){steps[Math.round(data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722)]++;ink++}const at=p=>{let n=0;for(let i=0;i<256;i++){n+=steps[i];if(n>=ink*p)return i}return 255}
  facts={v,needs:n,weak,w,h:t,k,loose,range:at(.97)-at(.03),colors:mainColors(data,12,{near:.06,least:.006}).map(x=>x.color),pic:c,data,q,ink:box}
 }
 // ----- What could be done. `want` says it would help, `on` that it is switched on from the start.
 function advice(){
  const f=facts,z=spec(),name=methods[o.method].name,list=[],v=f.v,say=(id,name,why,want,on=want,more)=>list.push({id,name,why,want,on,...more}),big=inkBox(app,d,{past:true})
  if(d.background)say('ground','Leave out the background color','The artboard is filled with '+d.background.toUpperCase()+'. '+(z.clear?name+' would print the whole rectangle.':'Sublimation often prints the whole sheet, so it can stay.'),z.clear)
  if(seen?.way==='color')say('cut','Remove the '+(seen.back==='white'?'white ':seen.back==='black'?'black ':'')+'background',{logo:'Logo',illustration:'Illustration',photo:'Picture'}[seen.kind]+' on one even color. Only what lies around the artwork goes'+(seen.inside.areas.some(a=>a.art&&!a.speck)?', and the same color inside it stays.':'.')+(seen.sure?'':' This one can be read in two ways, so look closely.'),z.clear)
  else if(seen?.way==='subject')say('subject','Cut out the subject first','This is a photo or has no even background. The background remover shows you the result before anything changes.',true,false,{open:['Open Remove background',()=>{s.choose([main.id]);app.space.find('cutout').run()}]})
  if(!v.empty){
   say('fringe','Clean the edge',v.rim>.1||f.needs.white?'About '+pct(v.rim)+' of the outline is nearly white next to darker color, often left over from an old background.':f.needs.black?'A dark rim runs along the artwork.':'No light or dark rim was found.',v.rim>.1||f.needs.white||f.needs.black)
   say('specks','Remove loose pixels',f.loose?f.loose+(f.loose===1?' tiny part lies':' tiny parts lie')+' apart from the artwork'+(v.stray>.0004?', and there is faint haze.':'.')+' If they are drawn on purpose, leave this off.':v.stray>.0004?'There is faint haze that can print as a veil.':'No loose pixels were found.',f.loose>0&&f.loose<400||v.stray>.0004,(f.loose>0&&f.loose<60||v.stray>.0004)&&seen?.kind!=='illustration')
   if(f.colors.length>1)say('contrast','More contrast',f.range<120?'Light and dark lie close together, so it can look flat in print.':'Light and dark are far enough apart.',f.range<120,false)
   if(z.colors)say('inks','Use '+inksNow().length+' colors',v.inks.length>z.colors?'About '+v.inks.length+' colors were counted. You set '+z.colors+' as the most.':'About '+v.inks.length+' colors, within the '+z.colors+' of this method. Fewer colors cost fewer '+(o.method==='screen'?'screens.':'steps.'),v.inks.length>z.colors,v.inks.length>z.colors,{colors:true})
   if(!z.blends)say('dots','Turn blends into dots',v.blends>.03?pct(v.blends)+' of the artwork blends from one color into another. '+name+' needs solid color, and small dots keep the look.':'No smooth blends were found.',v.blends>.03)
   if(!z.soft)say('soft','Turn see-through parts into dots',v.soft>.004?pct(v.soft)+' of the artwork is partly see-through. With '+name+' that comes out hard or speckled.':'Nothing is partly see-through.',v.soft>.004,v.soft>.02)
   if(seenOn().some(([a,b])=>a!==b))say('see','Change the colors that disappear','Only the colors that nearly match the garment change: '+seenOn().filter(([a,b])=>a!==b).slice(0,3).map(([a,b])=>nameOf(a)+' becomes '+nameOf(b)).join(', ')+'.',true,false);const dark=bytes(o.cloth).reduce((a,b)=>a+b)<384;say(dark?'light':'dark',dark?'Add a white contour':'Add a black contour',f.weak.edge>.08?pct(f.weak.edge)+' of the outline nearly has the color of the garment.':'The outline can be seen on this garment.',f.weak.edge>.08,false)
  }
  const past=big&&(big.x<-1||big.y<-1||big.x+big.w>d.w+1||big.y+big.h>d.h+1),empty=big&&big.w*big.h<d.w*d.h*.8;say('canvas',past?'Make the canvas larger':'Fit the canvas to the artwork',past?'Part of the artwork lies outside the artboard and would be cut off.':v.cut?.length&&!v.frame?'The artwork touches the '+v.cut.join(' and ')+' edge. This leaves a little room around it.':empty?'There is empty space around the artwork. Without it, the print size is the size of the artwork itself.':'The artboard fits already.',past||empty||v.cut?.length>0&&!v.frame)
  return list
 }
 const smaller=q=>{const ppi=real(q),need=spec().ppi;return !drawn&&ppi<need*.98?+(o.w*ppi/need).toFixed(1):0}
 // ----- The window
 const nav=h('ol.prepSteps',{'aria-label':'Steps'}),body=h('div.prepBody'),info=h('p.note',{role:'status'}),back=button('Back',()=>go(o.step-1),{cls:'outline'}),next=button('Next',()=>o.step===5?finish():go(o.step+1),{cls:'primary'})
 const field=(label,get,set,unit)=>{const i=h('input',{type:'text',inputmode:'decimal','aria-label':label,value:String(+get().toFixed(2))});i.onchange=()=>{const v=parseFloat(i.value.replace(',','.'));if(v>0)set(v);i.value=String(+get().toFixed(2))};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();i.blur()}};return h('label.number',{},h('span',{},label),i,h('i',{},unit))}
 const fact=(level,title,text)=>h('li',{'data-level':level},icon(levels[level]),h('div',{},h('b',{},title),h('span',{},text)))
 const onCloth=(c,q,size=460)=>{const w=q.width,t=q.height,z=Math.min(size/w,size/t,1.4);c.width=Math.round(w*z);c.height=Math.round(t*z);const x=c.getContext('2d');x.fillStyle=o.cloth;x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(q,0,0,c.width,c.height)}
 const quality=q=>{const ppi=Math.round(real(q)),need=spec().ppi;return drawn?['good','Sharp at any size','Letters, shapes and paths are drawn again at '+need+' PPI for the file.']:ppi>=need*.98?['good',ppi+' PPI at this size','Enough for the '+need+' PPI that '+methods[o.method].name+' usually asks for.']:[ppi>=need*.6?'fair':'low',ppi+' PPI at this size, '+need+' would be better','The picture holds too few pixels for this print size. Enlarging it can’t bring back detail, so print it smaller or use a larger original.']}
 // Changing the size, the method or the cloth can change what helps. What the person switched by hand stays.
 const byHand=new Set();let list=[]
 const suggest=()=>{list=advice();const ids=new Set(list.map(x=>x.id));for(const k of [...o.fix.keys()])if(!ids.has(k))o.fix.delete(k);for(const x of list)if(!byHand.has(x.id))o.fix.set(x.id,!!x.on)}
 const think=async(redo=true)=>{next.disabled=true;info.textContent='Looking at your artwork';if(redo)await measure();if(stopped||!facts)return;suggest();next.disabled=false;info.textContent='';paintStep()}
 const wide=()=>{const p=places().find(x=>x.id===o.place)||places()[0],b=facts?.ink||ink,r=b.w/b.h;if(!p)return 30;return +Math.min(p.w,p.h*r).toFixed(1)}
 function paintStep(){
  nav.replaceChildren(...steps.map((n,i)=>h('li',{'aria-current':i===o.step?'step':null,'data-done':i<o.step||null},h('button',{type:'button',disabled:i>o.step+1||!facts||null,onclick:()=>go(i)},h('i',{},i<o.step?icon('check'):String(i+1)),h('span',{},n)))));back.hidden=!o.step;next.lastChild.textContent=['Choose the method','Choose the garment','See the corrections','Compare','Export','Make the prepared version'][o.step];body.dataset.step=o.step;body.replaceChildren(...[views[o.step]()].flat().filter(Boolean));body.scrollTop=0
 }
 function go(n){if(n<0||n>5||!facts)return;const was=o.step;o.step=n;if(was<3&&n>=3&&stale){stale=false;paintStep();think()}else paintStep();if(n===4)garmentShot()}
 let stale=false
 const views=[
  ()=>{
   const v=facts.v,c=h('canvas'),q=facts.q,all=[],p=facts.pic,raw=app.painter.picture(d,460);const x=c.getContext('2d');c.width=raw.width;c.height=raw.height;x.drawImage(raw,0,0)
   all.push(fact('info','Artwork of '+Math.round(facts.ink.w)+' × '+Math.round(facts.ink.h)+' px',(src?(vector?'“'+main.name+'” is a vector file. ':'“'+main.name+'” holds '+src.w+' × '+src.h+' px of its own. '):'')+'The artboard is '+d.w+' × '+d.h+' px.'))
   all.push(fact(...quality(q)).cloneNode(true));all.at(-1).querySelector('span').textContent+=' Measured at '+lengthText(o.w,u)+' wide.'
   all.push(d.background?fact('fair','The artboard has a background color',d.background.toUpperCase()+' is printed together with the artwork.'):seen?.way==='color'?fact('fair',{white:'White',black:'Black',color:'One-color'}[seen.back]+' background found','It fills '+pct(1-facts.v.share)+' of the artboard once the artwork is cut out.'):seen?.way==='subject'?fact('fair','Looks like a photo, or has no even background','The subject has to be cut out first.'):v.opaque>.985?fact('fair','No transparent parts','It prints as a full rectangle.'):fact('good','Transparent background',pct(1-v.share)+' of the artboard is empty.'))
   all.push(v.rim>.1||facts.needs.black?fact('fair','The edge may carry an old background','About '+pct(v.rim)+' of the outline is much lighter than the color behind it.'):fact('good','Clean edge','No white rim was found.'))
   all.push(facts.loose?fact('fair',facts.loose+(facts.loose===1?' tiny loose part':' tiny loose parts'),'Smaller than anything else in the artwork.'):fact('good','No loose pixels','Everything belongs together.'))
   all.push(v.thinSpots.length?fact('fair',v.thinSpots.length+(v.thinSpots.length===1?' thin place':' thin places'),'Thinner than '+(spec().line||.3)+' mm at this size. They may not print well.'):fact('good','Lines are thick enough','Nothing is thinner than '+(spec().line||.3)+' mm at this size.'))
   all.push(v.cut.length&&!v.frame?fact('fair','Runs into the '+v.cut.join(' and ')+' edge','Something may be cut off there.'):fact('good','Room on every side','The artwork ends inside the artboard.'))
   const row=h('span.prepInks',{},facts.colors.slice(0,10).map(c=>h('i',{style:{'--c':c},title:c.toUpperCase()})));const col=fact('info','About '+v.inks.length+(v.inks.length===1?' color':' colors')+(v.blends>.03?', with blends':''),v.blends>.03?pct(v.blends)+' of the artwork changes smoothly from one color into another.':'Solid colors without smooth blends.');col.lastChild.append(row);all.push(col)
   return h('div.prepTwo',{},h('figure.checks',{},c),h('ul.findings',{},all))
  },
  ()=>[h('p',{},'How will it be printed? This decides what the corrections aim for.'),h('div.prepCards',{role:'radiogroup','aria-label':'Print method'},order.map(k=>h('button',{type:'button',role:'radio','data-method':k,'aria-checked':String(o.method===k),onclick:()=>{o.method=k;o.inks=0;stale=true;paintStep()}},h('b',{},methods[k].name),h('span',{},methods[k].about),h('small',{},[methods[k].spec.ppi+' PPI',methods[k].spec.colors?'up to '+methods[k].spec.colors+' colors':'any number of colors',methods[k].spec.line&&'lines from '+methods[k].spec.line+' mm'].filter(Boolean).join(', '))))),note('These are common starting values. Your printer may ask for something else. You can enter their numbers in STAK Print Check.')],
  ()=>{
   const g=garment(),p=places().find(x=>x.id===o.place)||places()[0],q=facts.q,z=()=>o.w*facts.ink.h/facts.ink.w,says=h('ul.findings');const say=()=>says.replaceChildren(fact(...quality(q)),...(p&&(o.w>p.w+.05||z()>p.h+.05)?[fact('fair','Larger than this place','“'+p.name+'” is about '+lengthText(p.w,u)+' × '+lengthText(p.h,u)+' here.')]:[]))
   const w=field('Width',()=>o.w/per,v=>{o.w=Math.min(150,v*per);stale=true;hi.querySelector('input').value=String(+(z()/per).toFixed(2));say()},u),hi=field('Height',()=>z()/per,v=>{o.w=Math.min(150,v*per*o.w/z());stale=true;w.querySelector('input').value=String(+(o.w/per).toFixed(2));say()},u);say()
   return h('div.prepTwo',{},h('div',{},h('h4',{},'Garment'),h('div.chips',{role:'group','aria-label':'Garment'},pieces.map(x=>button(x[1],()=>{o.piece=x[0];o.place=places()[0]?.id||'';o.w=wide();stale=true;paintStep()},{'aria-pressed':String(o.piece===x[0]),'data-piece':x[0]}))),pieces.find(x=>x[0]===o.piece)[3]&&note(pieces.find(x=>x[0]===o.piece)[3]+'.'),
     h('h4',{},'Garment color'),h('div.prepCloths',{role:'group','aria-label':'Garment color'},cloths.map(([n,c])=>swatch(c,n,()=>{o.cloth=c;stale=true;paintStep()},o.cloth===c))),color('Own color',{get:()=>o.cloth,set:v=>{o.cloth=v;stale=true},saved:palette(app),presets:garmentColors.map(c=>[c[1],c[0]])})),
    h('div',{},g&&select('Place',places().map(x=>[x.id,x.name]),{get:()=>o.place,set:v=>{o.place=v;o.w=wide();stale=true;paintStep()}}),h('h4',{},'Print size'),h('div.pair',{},w,hi),note('This is the size of the artwork itself. It keeps its proportions.'),says))
  },
  ()=>{
   const c=h('canvas'),raw=h('canvas'),q=after=build(),least=smaller(q);onCloth(c,small(q));onCloth(raw,small({...d}))
   return h('div.prepTwo',{},h('div',{},h('figure.prepPic',{},c,h('figcaption',{},'Prepared, on '+nameOf(o.cloth))),h('details.cutEdge',{},h('summary',{},'See the original'),h('figure.prepPic',{},raw))),h('div',{},h('p',{},'Switch each correction on or off. Your original stays as it is.'),fixRows(false),least?h('div.prepSize',{},h('p',{},'At '+lengthText(o.w,u)+' the artwork has '+Math.round(real(q))+' PPI. At '+lengthText(least,u)+' it has the '+spec().ppi+' PPI of '+methods[o.method].name+'.'),button('Print it '+lengthText(least,u)+' wide',()=>{o.w=least;think()},{cls:'outline'})):null))
  },
  ()=>{
   const a=h('canvas'),b=h('canvas'),q=after=build(),g=h('div.prepShot',{},h('span',{},garment()?'Drawing the garment':'No 3D preview for a custom garment'));onCloth(a,small({...d}));onCloth(b,small(q));body.shot=g;if(shot3d)g.replaceChildren(shot3d)
   return [h('div.prepThree',{},h('figure.prepPic',{},a,h('figcaption',{},'Original')),h('figure.prepPic',{},b,h('figcaption',{},'Prepared')),h('figure.prepPic',{},g,h('figcaption',{},garment()?garments[garment()].name+', '+lengthText(o.w,u)+' wide':'Custom garment'))),fixRows(true)]
  },
  ()=>{
   const q=after=build(),z=sizeOf(q),flag=(k,t,small,off)=>h('label.pick',{},h('input',{type:'checkbox',checked:!off&&o.files.has(k),disabled:!!off||null,'data-file':k,onchange:e=>{e.target.checked?o.files.add(k):o.files.delete(k);says()}}),h('span',{},t,h('small',{},off||small))),name=h('input',{type:'text',maxlength:'60','aria-label':'Name',value:o.name,oninput:e=>{o.name=e.target.value.trim()}}),n=h('p.note',{role:'status'})
   const says=()=>{n.textContent=!o.files.size?'Only the new artboard is made. You can save files later.':o.files.size===1?'The file is saved by itself.':'The files are saved together in one ZIP.'};if(!drawn)o.files.delete('svg');if(!garment()||!app.stage?.engine)o.files.delete('picture');says()
   return h('div.prepTwo',{},h('div',{},h('label.field',{},h('span',{},'Name of the prepared artboard'),name),h('ul.findings',{},fact('good','Your original is kept','The prepared version is a new artboard with every layer and correction still editable.'),fact('info',lengthText(z.w,u)+' × '+lengthText(z.h,u)+', '+Math.round(z.ppi)+' PPI',q.w+' × '+q.h+' px, sRGB. '+methods[o.method].name+(garment()?', '+garments[garment()].name.toLowerCase()+', '+(places().find(x=>x.id===o.place)?.name||'').toLowerCase():'')+'.'),fact(...quality(q)))),
    h('div',{},h('h4',{},'Save these files too'),h('div.picks',{},flag('png','Transparent PNG','At its printed size'),flag('svg','SVG','Outlines that stay sharp','',!drawn&&'This artwork holds pixels, so an SVG would not be sharper'),flag('pdf','Print PDF','One page at its printed size'),flag('films','Color separations','One film for every ink'),flag('sheet','Technical information sheet','Sizes, place, colors and everything that was checked'),flag('picture','Garment picture','The 3D preview','',(!garment()||!app.stage?.engine)&&'Needs a garment and 3D graphics')),n,note('All checks are advice, made in your browser. Your printer has the final word.')))
  }
 ]
 const fixRows=chips=>chips?h('div.chips.prepChips',{role:'group','aria-label':'Corrections'},list.filter(x=>!x.open&&(x.want||has(x.id))).map(x=>button(x.name,()=>flip(x.id),{'aria-pressed':String(has(x.id)),'data-fix':x.id}))):((all,want)=>h('div.prepFixes',{},all.filter(want).map(fixRow),h('details.cutEdge',{open:fixRows.open||all.some(x=>!want(x)&&has(x.id))||null,ontoggle:e=>{fixRows.open=e.currentTarget.open}},h('summary',{},'Not needed here, but possible'),all.filter(x=>!want(x)).map(fixRow))))([...list],x=>x.want)
 const fixRow=x=>{
  const text=h('span',{},h('b',{},x.name,x.want&&h('em',{},'Recommended')),h('small',{},x.why));if(x.open)return h('div.prepFix',{},icon('info'),text,button(x.open[0],()=>{win.close();x.open[1]()},{cls:'outline'}))
  return h('div.prepFix',{'data-want':x.want||null},h('label',{},h('input',{type:'checkbox',checked:has(x.id),'data-fix':x.id,onchange:()=>flip(x.id)}),text),x.colors&&has('inks')&&h('div.prepInkSet',{},tool2('minus','Fewer colors',()=>{o.inks=Math.max(1,inksNow().length-1);redraw()}),h('b',{},String(inksNow().length)),tool2('plus','More colors',()=>{o.inks=Math.min(facts.colors.length,inksNow().length+1);redraw()}),inksNow().map(c=>h('i',{style:{'--c':c}}))))}
 const tool2=(n,label,run)=>h('button.tool',{type:'button',title:label,'aria-label':label,onclick:run},icon(n)),redraw=()=>{const y=body.scrollTop;suggestQuiet();paintStep();body.scrollTop=y;if(o.step===4){shot3d=null;garmentShot()}},suggestQuiet=()=>{list=advice()}
 async function flip(k){
  byHand.add(k);o.fix.set(k,!has(k));if(k==='light'&&has(k))o.fix.set('dark',false);if(k==='dark'&&has(k))o.fix.set('light',false);if(k==='see'&&has(k)){o.fix.set('light',false);o.fix.set('dark',false)}shot3d=null
  if(k==='cut'||k==='ground'){const y=body.scrollTop;await think();body.scrollTop=y;if(o.step===4)garmentShot()}else redraw()
 }
 // ----- The garment. A picture of the prepared artwork is lent to the 3D view for one shot.
 let wanted=0
 async function garmentShot(){
  const mine=++wanted;if(shot3d||!garment()||!app.stage?.engine||busy3d)return;busy3d=true;let pic=null;try{pic=await shoot(after,760,860)}catch(e){console.warn(e)}busy3d=false;if(stopped)return;if(mine!==wanted)return garmentShot();const host=body.shot;if(!pic){if(host?.isConnected)host.replaceChildren(h('span',{},'The garment could not be drawn here.'));return}shot3d=pic;if(host?.isConnected)host.replaceChildren(pic)
 }
 async function shoot(q,width,height,signal){
  const {stage,pictures}=app,{engine}=stage,id=garment(),p=s.project,place=places().find(x=>x.id===o.place)||places()[0],tmp='prep-'+uid(),{w,h:t}=sizeOf(q);stage.hold=app.busy=true
  try{
   pictures.map.set(tmp,app.painter.picture({...q,background:q.background},2048,{background:!!q.background}));const l={...app.cleanLayer({id:uid(),type:'design',design:d.id,name:'Print',panel:place.panel,x:place.x,y:place.y,w,h:t},id),type:'art',art:tmp};delete l.design
   const c={...s.colorway,colors:Object.fromEntries(garmentParts[id].parts.map(k=>[k,garmentParts[id].own?.[k]||o.cloth]))},r={...p,garment:id,layers:[l],colorways:[c],active:c.id,scene:{...p.scene,person:''}};await loadGarment(id);await engine.setGarment(id)
   const cam=camerasOf(r).find(x=>x[0]===(/back/.test(place.panel)?'back':'front'))||camerasOf(r)[0];return await renderShot(engine,r,{colorway:c,view:place.view&&/chest|small|sleeve|cuff|nape|pocket|cap|front$/.test(place.id)&&place.w<16?place.view:cam[2],width,height,mode:'single',backdrop:app.backdrop(p.scene.background),signal})
  }finally{pictures.map.delete(tmp);engine.model=null;stage.hold=false;await stage.garment();app.relax()}
 }
 // ----- The end: a new artboard, its place on the garment, and the files.
 async function finish(){
  if(next.getAttribute('aria-busy'))return;next.setAttribute('aria-busy','true');next.disabled=back.disabled=true;const stop=done=new AbortController(),say=t=>{info.textContent=t},pack=[],text=t=>new Blob([t],{type:'text/plain'})
  try{
   say('Making the prepared artboard');if(has('cut'))await cutNow();const q=build(),z=sizeOf(q),ids=q.layers.map(l=>l.id),used=q.layers.map(l=>l.mask?.art).filter(id=>arts[id]),plate=o.files.has('films'),id=garment()
   // The mockup only changes to the chosen garment when nothing else is on it yet.
   const others=s.project.layers.some(l=>l.visible&&l.design!==d.id),fits=id&&(id===s.project.garment||!others);if(fits&&id!==s.project.garment)app.garment(id,true)
   const x=E.newDesign(app,{...q,name:o.name||d.name+' prepared',ppi:Math.min(1200,Math.max(30,Math.round(z.ppi))),layers:E.cloned(q,ids)},{art:Object.fromEntries(used.map(id=>[id,arts[id]]))});if(!x){next.removeAttribute('aria-busy');next.disabled=back.disabled=false;return}
   s.edit('Smart Print Prep',p=>{
    p.print=cleanPrint(o.method===had.method?had:{method:o.method});if(!fits)return;const place=places().find(y=>y.id===o.place)||places()[0];for(const l of p.layers)if(l.design===d.id)l.visible=false;p.layers.push(app.cleanLayer({id:uid(),type:'design',design:x.id,panel:place.panel,name:x.name,x:place.x,y:place.y,w:z.w,h:z.h},p.garment))
   });s.choose([])
   const board=()=>s.project.designs.find(y=>y.id===x.id),scale=drawn?Math.min(12000/Math.max(q.w,q.h),Math.max(1,spec().ppi/z.ppi)):1,at='-'+z.w.toFixed(1)+'x'+z.h.toFixed(1)+'cm',base=slug(x.name),job={signal:stop.signal,step:v=>{info.textContent=info.textContent.replace(/ \d+%$/,'')+' '+Math.round(v*100)+'%'}},file=async(name,make)=>{say(name);const f=await make();if(f)pack.push(...[f].flat());if(stop.signal.aborted)throw new Stopped()},page=()=>({...board(),ppi:z.ppi,background:has('ground')||has('cut')?null:board().background})
   if(o.files.has('png'))await file('Transparent PNG',async()=>({name:base+at+'.png',blob:(await artFile(app,page(),{kind:'png',scale,...job})).blob}))
   if(o.files.has('svg'))await file('SVG',async()=>({name:base+at+'.svg',blob:await toSVG(app,page(),{step:job.step,stopped:()=>stop.signal.aborted})}))
   if(o.files.has('pdf'))await file('Print PDF',async()=>({name:base+at+'.pdf',blob:await toPDF(app,[page()],{title:x.name,step:job.step,stopped:()=>stop.signal.aborted})}))
   if(plate)await file('Color separations',async()=>{const sep=firstSep(app,board(),has('inks')?inksNow().length:0);if(!sep)return null;E.edit(app,'Separate the inks',y=>{y.sep=sep});const r=await films(app,board(),sep,{ppi:Math.min(720,Math.max(300,Math.round(z.ppi))),...job});return [...r.files.map(f=>({name:'separations/'+f.name,blob:f.blob})),{name:'separations/read-me.txt',blob:text(notes(app,board(),sep,r))}]})
   if(o.files.has('picture'))await file('Garment picture',async()=>{const c=await shoot(q,1600,1800,stop.signal);return {name:base+'-garment.jpg',blob:await toBlob(c,'jpg',.92)}})
   if(o.files.has('sheet'))await file('Information sheet',async()=>({name:base+'-information.txt',blob:text(await sheet(x,z,pack))}))
   const out=pack.length>1?{name:base+'-delivery.zip',blob:new Blob([zipSync(Object.fromEntries(await Promise.all(pack.map(async f=>[f.name,new Uint8Array(await f.blob.arrayBuffer())]))),{level:0})],{type:'application/zip'})}:pack[0];if(out){save(out);app.lastExport=out}
   win.close();app.space.openBoard(x.id);app.space.desk.reset();app.tell('“'+x.name+'” is ready'+(out?' and saved as '+out.name:'')+'. Your original is unchanged.',false,{time:9000,action:'See the original',run:()=>app.space.openBoard(d.id)})
  }catch(e){if(e instanceof Stopped||e.stop)return;console.error(e);say(e.message||'The files could not be made.');next.removeAttribute('aria-busy');next.disabled=back.disabled=false}
 }
 async function sheet(x,z,files){
  const board=s.project.designs.find(y=>y.id===x.id),print=cleanPrint(s.project.print),r=await inspect(app,board,print),g=garment(),place=places().find(y=>y.id===o.place),on=list.filter(y=>has(y.id));return ['STAK Design Studio, information for the printer','','Artwork: '+x.name+' (from “'+d.name+'”)','Method: '+methods[o.method].name,'Print size: '+lengthText(z.w,'cm')+' × '+lengthText(z.h,'cm')+' ('+lengthText(z.w,'in')+' × '+lengthText(z.h,'in')+')','Pixels: '+board.w+' × '+board.h+', '+(drawn?'drawn from outlines':Math.round(real(board))+' PPI of real picture detail'),'Garment: '+(g?pieces.find(y=>y[0]===o.piece)[1]:'Custom'),...(place?['Place: '+place.name]:[]),'Garment color: '+nameOf(o.cloth)+' '+o.cloth.toUpperCase(),'Main colors: '+facts.colors.slice(0,8).map(c=>nameOf(c)===c.toUpperCase()?c.toUpperCase():nameOf(c)+' '+c.toUpperCase()).join(', '),'Color space: sRGB, screen colors','','CORRECTIONS',...(on.length?on.map(y=>'- '+y.name):['- None']),'','CHECKS',...reportText(app,board,print,r).split('\r\n').slice(8),'','FILES',...files.map(f=>'- '+f.name)].join('\r\n')
 }
 o.place=(places().find(p=>onIt&&p.panel===onIt.panel)||places()[0])?.id||'';
 win=dialog('Smart Print Prep',h('div.prepBox',{},nav,body),{cls:'wide prep',onclose:()=>{stopped=true;done?.abort();if(!s.project.designs?.some(x=>x.layers.some(l=>arts[l.mask?.art])))for(const id of surfaces.keys())app.sources.surfaces.map.delete(id)},actions:[info,back,next]});win.classList.add('cutDialog');body.append(h('p.note',{},'Looking at your artwork'));back.hidden=true;next.disabled=true
 // The first look decides whether the background goes, because everything else is measured on what is left.
 const r=await reading;if(stopped)return;if(d.background&&spec().clear)o.fix.set('ground',true);if(r?.seen.way==='color'&&spec().clear)o.fix.set('cut',true);o.fix.set('canvas',true);await think();if(!stopped&&r?.seen.way==='color')cutNow()
}
