// STAK Print Check: measures the open artwork against what a way of printing needs, and shows where to look.
import {cmOf} from '../design-core.mjs'
import {cleanPrint,methods} from '../print-core.mjs'
import {check as onGarment} from '../mockup/quality.js'
import {garments} from '../mockup/garments.js'
import {canvasOf} from '../mockup/noise.js'
import {save,slug} from '../mockup/export.js'
import {fonts,fontsIn} from '../mockup/type.js'
import {button,dialog,h,icon,note,section,select,toggle,tool} from '../mockup/ui.js'
import * as E from './edit.js'
import {readsOn} from './lab.js'
import {fontsOf} from './painter.js'
import {survey,tooBright} from './preflight.js'
import {produce} from './produce.js'
import {separation} from './separate.js'
import {askText} from './sides.js'

export const lengthText=(cm,units)=>units==='in'?(cm/2.54).toFixed(2)+' in':cm.toFixed(1)+' cm'
// How large an artboard is printed: as it lies on the garment, or else at its own size.
export function printOf(app,d){
 const p=app.state.project,l=p.layers.filter(x=>x.design===d.id&&x.visible)[0],w=l?l.w:cmOf(d.w,d.ppi),h1=l?l.h:cmOf(d.h,d.ppi);return {layer:l||null,w,h:h1,ppi:Math.min(d.w/(w/2.54),d.h/(h1/2.54))}
}
// Every picture inside an artboard with how much it is enlarged there.
function pictures(app,d,k=1,out=[],seen=new Set()){
 for(const l of d.layers){if(!E.isShown(d,l))continue
  if(l.type==='image'){const a=app.state.project.art[l.art];if(a&&a.type!=='image/svg+xml')out.push({l,scale:k*E.sizeOf(l.m)})}
  if(l.type==='paint'&&E.sizeOf(l.m)*k>1.05)out.push({l,scale:k*E.sizeOf(l.m)})
  if(l.type==='linked'&&!seen.has(l.design)){const q=app.state.project.designs.find(x=>x.id===l.design);if(q)pictures(app,q,k*E.sizeOf(l.m),out,new Set([...seen,l.design]))}}
 return out
}
// Prints the artwork smaller. Its pixels stay as they are, so this is the honest way to more dots per inch.
export function printAt(app,d,w){
 const l=printOf(app,d).layer;if(l)return app.state.edit('Print size',p=>{const x=p.layers.find(v=>v.id===l.id),k=w/x.w;x.w*=k;x.h*=k},{});E.edit(app,'Print size',q=>{q.ppi=Math.min(1200,Math.max(30,Math.round(q.w/(w/2.54))))})
}
// The largest picture or drawing is what most repairs are about.
const pickMain=(app,d)=>{const all=d.layers.filter(l=>E.isShown(d,l)&&l.m&&!['fill','adjust'].includes(l.type)),big=l=>{const b=E.boundsOf(app,d,[l.id]);return b?b.w*b.h:0},rank=l=>(['image','paint'].includes(l.type)?1e12:0)+big(l),l=all.sort((a,b)=>rank(b)-rank(a))[0];if(l){if(app.state.ui.design!==d.id)app.space.openBoard(d.id);if(app.space.on==='mockup')app.space.go('design');app.state.choose([l.id])}return l}
// A white contour is there on purpose.
const whiteEdge=d=>d.layers.some(l=>(l.fx||[]).some(f=>f.kind==='contour'&&f.on))
// Only letters, shapes and paths: these are drawn again at any size, so they have no resolution of their own.
export const isDrawn=(app,d,seen=new Set())=>d.layers.filter(l=>E.isShown(d,l)).every(l=>l.type==='image'?app.state.project.art[l.art]?.type==='image/svg+xml':l.type==='linked'?!seen.has(l.design)&&(q=>!q||isDrawn(app,q,new Set([...seen,l.design])))(app.state.project.designs.find(x=>x.id===l.design)):l.type!=='paint')
const share=v=>v<.01?'Less than 1%':Math.round(v*100)+'%'
// Everything there is to say about one artboard. Each entry: level, title, text, and where to look.
export async function inspect(app,d,print){
 await Promise.all([app.sources.all([d]),fontsOf([d])]);const {spec}=print,tidy=['Clean the edges',()=>{if(pickMain(app,d))app.space.find('clean').run()}],{state}=app,p=state.project,units=p.units==='in'?'in':'cm',size=printOf(app,d),out=[],say=(level,id,title,text,more)=>out.push({level,id,title,text,...more}),mm=v=>v+' mm',name=methods[print.method].name
 // Detail that has to be seen decides how closely the artwork is looked at.
 const perMm0=size.ppi/25.4,want=3.2/Math.max(.05,Math.min(spec.line||9,spec.gap||9)),k=Math.min(1,want/perMm0<.2?.2:want/perMm0,2400/Math.max(d.w,d.h)),pic=app.painter.picture(d,Math.max(d.w,d.h)*k,{background:false}),missing=app.painter.missing,w=pic.width,t=pic.height
 await new Promise(r=>setTimeout(r));const data=pic.getContext('2d').getImageData(0,0,w,t).data,s=survey(data,w,t,{perMm:perMm0*w/d.w,line:spec.line,gap:spec.gap}),marks=canvasOf(w,t);if(k<1){s.soft*=trulySoft(app,d,s.softMask,w,t,24,231);s.stray*=trulySoft(app,d,s.strayMask,w,t,1,24)}
 if(s.empty){say('info','empty','Nothing to check yet','This artboard is empty.');return {list:out,size,marks,pic,s}}
 if(missing)say('low','missing','A picture is missing',missing+(missing===1?' picture':' pictures')+' could not be loaded. Replace or delete those layers before you make a file.',{open:['Find it in the layers',()=>app.space.open('layers')]})
 const lostFonts=[...new Set(d.layers.filter(l=>l.text).flatMap(l=>fontsIn(l.text)))].filter(f=>!fonts.some(x=>x.name===f));if(lostFonts.length)say('low','fonts','A font is missing',lostFonts.join(', ')+(lostFonts.length===1?' is':' are')+' not in this browser, so another font takes its place. Add it under Your fonts.')
 // Resolution
 const ppi=Math.round(size.ppi),need=spec.ppi;if(ppi<need*.98&&isDrawn(app,d))say('info','ppi',ppi+' PPI as designed, and it can be sharper','This artboard holds only letters, shapes and paths. Choose '+need+' PPI when you save the file, and they are drawn again at that size.');else say(ppi>=need*.98?'good':ppi>=need*.6?'fair':'low','ppi',ppi+' PPI at '+lengthText(size.w,units)+' wide',ppi>=need*.98?'Enough for '+name+' at '+need+' PPI.':'Your target is '+need+' PPI. Print it at '+lengthText(size.w*ppi/need,units)+' or smaller, or make the artboard larger and rebuild the artwork at that size. Your printer may ask for less.',ppi>=need*.98?{}:{fix:['Print it '+lengthText(size.w*ppi/need,units)+' wide',()=>printAt(app,d,size.w*ppi/need)],open:['Change the artboard',()=>app.space.find('size').run()]})
 for(const {l,scale} of pictures(app,d).sort((a,b)=>b.scale-a.scale).slice(0,6)){const real=Math.round(size.ppi/scale);if(real<need*.98)say(real>=need*.6?'fair':'low','picture','“'+l.name+'” prints at '+real+' PPI','Its own pixels are stretched. Use a larger original or make the layer smaller.',{layer:l.id})}
 // Size and place
 if(size.w>spec.w+.05||size.h>spec.h+.05)say('low','large','Larger than the print area',lengthText(size.w,units)+' × '+lengthText(size.h,units)+' does not fit the '+lengthText(spec.w,units)+' × '+lengthText(spec.h,units)+' of your printer.',{fix:['Fit it to the print area',()=>printAt(app,d,size.w*Math.min(spec.w/size.w,spec.h/size.h))]})
 for(const x of size.layer?onGarment(p).filter(x=>x.layer===size.layer.id&&(x.title==='Outside the print area'||x.title==='Close to the edge'&&!roomy(app,d,size))):[])say(x.level,'place',x.title,x.text)
 if(!size.layer)say('info','unplaced','Not on the garment','The size comes from the artboard. Put it on the garment to check its place too.')
 if(s.cut.length&&!s.frame)say('fair','cut','Artwork runs into the edge','It touches the '+s.cut.join(' and ')+' of the artboard, so something may be cut off. Make the artboard larger if that is not on purpose.',{open:['Change the artboard',()=>app.space.find('size').run()],spots:s.cut.map(c=>({x:c==='right'?w-w*.02:0,y:c==='bottom'?t-t*.02:0,w:c==='left'||c==='right'?w*.02:w,h:c==='top'||c==='bottom'?t*.02:t}))})
 const beyond=d.layers.filter(l=>E.isShown(d,l)&&l.m&&l.type!=='fill'&&!l.mask?.on).filter(l=>{const b=E.boundsOf(app,d,[l.id]);return b&&(b.x<-1||b.y<-1||b.x+b.w>d.w+1||b.y+b.h>d.h+1)});if(beyond.length&&!s.cut.length)say('info','beyond','Layers reach past the artboard',beyond.slice(0,3).map(l=>'“'+l.name+'”').join(', ')+': only what lies on the artboard is printed.',{layer:beyond[0].id})
 // See-through parts
 if(spec.clear){
  if(d.background)say('fair','ground','The artboard has a background','A '+name+' print would include the whole rectangle in '+d.background.toUpperCase()+'.',{fix:['Make it transparent',()=>E.edit(app,'Transparent background',q=>{q.background=null})]})
  else if(s.opaque>.985)say('fair','full','No transparent parts','The artwork fills the whole artboard, so it prints as a rectangle.')
  else say('good','clear','Transparent background','Only your artwork is printed.')
 }
 if(s.stray>.0004)say('fair','stray','Almost invisible pixels',share(s.stray)+' of the artboard holds faint leftovers, often from a removed background. They can print as a haze.',{mask:s.strayMask,open:tidy})
 if(s.rim>.18&&!whiteEdge(d))say('fair','halo','A white edge around the artwork','About '+share(s.rim)+' of the outline is nearly white next to darker color. It often stays behind when a background is removed, and it shows on dark garments. If you want a white border, ignore this.',{mask:s.rimMask,open:tidy})
 if(!spec.soft&&s.soft>.004)say(s.soft>.05?'fair':'info','soft','See-through parts',share(s.soft)+' of the artwork is partly transparent, such as glows, soft shadows or soft brushes. With '+name+' these come out hard, speckled or white underneath. Halftone dots keep the look.',{mask:s.softMask,open:['Make halftone dots',()=>{pickMain(app,d);app.space.find('halftoner').run()}]})
 // Fine detail
 if(spec.line)s.thinSpots.length?say(s.thinSpots.length>40?'low':'fair','thin',s.thinSpots.length+(s.thinSpots.length===1?' thin part':' thin parts'),'Thinner than '+mm(spec.line)+', the limit you set. They may break up or not stick.',{spots:s.thinSpots,mask:s.thin}):say('good','thin','Lines are thick enough','Nothing is thinner than '+mm(spec.line)+'.')
 if(spec.gap&&s.gapSpots.length)say(s.gapSpots.length>40?'low':'fair','gap',s.gapSpots.length+(s.gapSpots.length===1?' narrow gap':' narrow gaps'),'Openings under '+mm(spec.gap)+' can fill up with ink.',{spots:s.gapSpots,mask:s.closed})
 // Colors
 const n=s.inks.length;if(spec.colors)say(n<=spec.colors?'good':'fair','inks','About '+n+(n===1?' ink':' inks'),n<=spec.colors?'Within the '+spec.colors+' of your printer.':'Your printer takes '+spec.colors+'. The effect Reduce colors, or the separation, brings it down.',n<=spec.colors?{}:{open:['Separate the inks',()=>separation(app)]})
 if(!spec.blends&&s.blends>.03)say('fair','blends','Smooth color changes',share(s.blends)+' of the artwork blends from one color into another. '+name+' needs solid colors, or halftone dots.',{open:['Make halftone dots',()=>{pickMain(app,d);app.space.find('halftoner').run()}]})
 for(const c of p.colorways){const cloth=Object.values(c.colors)[0],[level,text]=readsOn(s.inks,cloth),quiet=(app.space.set.quiet||[]).includes(d.id+cloth);if(level!=='good')say(quiet?'info':level,'contrast',text+' on '+c.name,'Some of the artwork has nearly the color of the garment.',{open:[d.layers.some(l=>l.fx?.some(f=>f.kind==='contour'&&f.on))?'Change the contour':'Add a contour',()=>{pickMain(app,d);app.space.find('contour').run()}]})}
 const neon=s.inks.filter(i=>tooBright(i.color));if(neon.length)say('info','bright','Very bright colors',neon.slice(0,4).map(i=>i.color.toUpperCase()).join(', ')+' may look calmer in ink than on a screen. This is a rough guess; ask for a test print.',{colors:neon.map(i=>i.color)})
 if(print.method==='sublimation')say('info','light','Light polyester only','This dye is see-through and has no white. Clear and white parts show the fabric.')
 for(const x of onGarment(p).filter(x=>p.layers.find(l=>l.id===x.layer)?.type!=='design'&&['low','fair'].includes(x.level)))say(x.level,'other','“'+x.name+'” on the garment: '+x.title.toLowerCase(),x.text)
 const mixed=p.layers.filter(l=>l.design===d.id&&(l.blend!=='normal'||l.opacity<1));if(mixed.length)say('info','mix','The mockup mixes with the fabric','On the garment this print has a blend mode or is see-through. The file for the printer holds the artwork without that.')
 return {list:out,size,marks,pic,s}
}
const order={low:0,fair:1,info:2,good:3},icons={good:'check',fair:'warn',low:'warn',info:'info'}
export const verdict=list=>list.some(x=>x.level==='low')?['low','Fix these before printing']:list.some(x=>x.level==='fair')?['fair','Worth a second look']:['good','No problems found']
export function reportText(app,d,print,{list,size}){
 const u=app.state.project.units==='in'?'in':'cm',l=size.layer,g=garments[app.state.project.garment]
 return ['STAK Print Check','',app.state.project.name+', '+d.name,'Method: '+methods[print.method].name+(print.name?' ('+print.name+')':''),'Artwork: '+d.w+' x '+d.h+' px','Print size: '+lengthText(size.w,u)+' x '+lengthText(size.h,u)+', '+Math.round(size.ppi)+' PPI',l?'Place: '+g.name+', '+g.panels[l.panel].name+', '+placeText(app,l,u):'Place: not on the garment','',...list.map(x=>({good:'OK     ',fair:'CHECK  ',low:'FIX    ',info:'NOTE   '})[x.level]+x.title+'. '+x.text),'','These checks are advice. Your printer has the final word.'].join('\r\n')
}
// Where a print sits, measured the way a print shop does: from the top edge and the middle of the piece.
export function placeText(app,l,u){
 const box=app.stage?.model?.surfaces?.[l.panel]?.box,top=box?box.y1-(l.y+l.h/2):null,side=l.x,out=[];if(top!==null)out.push((top>=0?lengthText(top,u)+' below':lengthText(-top,u)+' above')+' the top edge of the piece');out.push(Math.abs(side)<.05?'centered':lengthText(Math.abs(side),u)+' to the '+(side>0?'right':'left')+' of the middle, as you look at it');if(l.r)out.push('turned '+Math.round(l.r)+'°');return out.join(', ')
}
// The checked artwork on the color of the garment, with the chosen finding in red.
// Small halftone dots look like soft tone when they are seen from far. A few places at full size tell which it is: how much of what looks
// half clear is more than 4 pixels away from anything solid.
function trulySoft(app,d,mask,w,t,low,high){
 const N=160,found=[];let all=0;for(let i=0;i<mask.length;i++)if(mask[i])all++;if(!all)return 1
 for(let q=0,i=0,n=0;q<4;q++){const want=Math.floor(all*(q+.5)/4);for(;i<mask.length;i++)if(mask[i]&&n++===want){found.push([i%w,i/w|0]);i++;break}}
 let semi=0,soft=0;for(const [x,y] of found){const c=canvasOf(N),g=c.getContext('2d',{willReadFrequently:true}),X=Math.round(x*d.w/w-N/2),Y=Math.round(y*d.h/t-N/2);app.painter.draw(g,{...d,background:null},[1,0,0,1,-X,-Y],{background:false});const v=g.getImageData(0,0,N,N).data
  for(let b=4;b<N-4;b+=2)for(let a=4;a<N-4;a+=2){const z=v[(b*N+a)*4+3];if(z<low||z>high)continue;semi++;let near=false;for(let j=-4;j<=4&&!near;j++)for(let i=-4;i<=4;i++)if(v[((b+j)*N+a+i)*4+3]>high){near=true;break}if(!near)soft++}}
 return semi?soft/semi:1
}
// The artwork itself stays well inside its artboard, so the edge of the artboard says nothing about the edge of the print.
const roomy=(app,d,size)=>{const ids=d.layers.filter(l=>E.isShown(d,l)&&l.m&&l.type!=='fill').map(l=>l.id),b=ids.length&&!d.background&&E.boundsOf(app,d,ids),cm=size.w/d.w;return !!b&&Math.min(b.x,b.y,d.w-b.x-b.w,d.h-b.y-b.h)*cm>1.5}
export function drawFound(app,view,found,on=''){
 if(!found)return;const {pic,list}=found,d=app.state.design,k=Math.min(1,1100/Math.max(pic.width,pic.height));view.width=pic.width*k;view.height=pic.height*k;const x=view.getContext('2d');x.fillStyle=d.background||Object.values(app.state.colorway.colors)[0];x.fillRect(0,0,view.width,view.height);x.imageSmoothingQuality='high';const f=list.find(l=>l.id+l.title===on),shade=f&&(f.mask||f.spots);if(shade)x.globalAlpha=.4;x.drawImage(pic,0,0,view.width,view.height);x.globalAlpha=1
 if(f?.mask){const c=found.marks,m=c.getContext('2d'),i=m.createImageData(c.width,c.height);for(let n=0;n<f.mask.length;n++)if(f.mask[n]){i.data[n*4]=255;i.data[n*4+1]=59;i.data[n*4+2]=48;i.data[n*4+3]=255}m.putImageData(i,0,0);x.drawImage(c,0,0,view.width,view.height)}
 if(f?.spots){x.strokeStyle='#ff3b30';x.lineWidth=2;for(const b of f.spots.slice(0,300)){const g=b.w*k>40||b.h*k>40?3:9;x.strokeRect(b.x*k-g,b.y*k-g,b.w*k+g*2,b.h*k+g*2)}}
}
// The findings as a list. Each one can show its place, repair itself, or lead to the tool that repairs it.
export function findingRows(app,list,{on,show,leave,again}){
 const chips=[],mark=()=>{for(const b of chips)b.setAttribute('aria-pressed',String(b.dataset.show===on()))}
 return list.map(x=>{const id=x.id+x.title,where=(x.mask||x.spots)&&button('Show where',()=>{show(id);mark()},{'data-show':id,'aria-pressed':String(on()===id)});if(where)chips.push(where)
  return h('li',{'data-level':x.level,'data-check':x.id},icon(icons[x.level]),h('div',{},h('b',{},x.title),h('span',{},x.text),(where||x.layer||x.fix||x.open)&&h('div.chips',{},where,x.fix&&button(x.fix[0],()=>{x.fix[1]();again()}),x.layer&&button('Go to the layer',()=>{leave();app.state.choose([x.layer]);if(app.space.on==='mockup')app.space.go('design')}),x.open&&button(x.open[0],()=>{leave();x.open[1]()}))))})
}
export const sorted=list=>list.sort((a,b)=>order[a.level]-order[b.level])
export function printCheck(app,focus){
 const {state,space}=app;if(!state.project.designs?.length)return app.check(true)
 const s=state,view=h('canvas.proof'),info=h('div.verdict',{role:'status'}),rows=h('ul.findings'),setup=h('div');let found=null,on='',run=0
 const print=()=>cleanPrint(s.project.print),keep=v=>s.edit('Print settings',p=>{p.print=cleanPrint(v)},{merge:'print'}),mine=()=>space.set.printers||[]
 const paint=()=>drawFound(app,view,found,on)
 const go=async()=>{
  const n=++run,d=s.design;info.replaceChildren(h('span',{},'Checking “'+d.name+'”'));const r=await inspect(app,d,print()).catch(e=>{console.error(e);return null});if(n!==run||!view.isConnected)return;if(!r)return info.replaceChildren(h('span',{},'The artwork could not be checked. Try again.'))
  found=r;sorted(r.list);if(!r.list.some(l=>l.id+l.title===on))on='';const [level,text]=verdict(r.list);info.dataset.level=level;info.replaceChildren(icon(icons[level]),h('b',{},text),h('small',{},lengthText(r.size.w,s.project.units)+' × '+lengthText(r.size.h,s.project.units)+', '+d.w+' × '+d.h+' px, '+Math.round(r.size.ppi)+' PPI, ratio '+(d.w/d.h).toFixed(2)))
  rows.replaceChildren(...findingRows(app,r.list,{on:()=>on,show:id=>{on=on===id?'':id;paint();view.scrollIntoView({block:'nearest'})},leave:()=>dlg.close(),again:go}));paint()
 }
 const field=(label,key,unit,k=1)=>{const i=h('input',{type:'text',inputmode:'decimal',value:String(+(print().spec[key]*k).toFixed(2)),'aria-label':label});i.onchange=()=>{const v=parseFloat(i.value.replace(',','.')),p=print();if(Number.isFinite(v))keep({...p,spec:{...p.spec,[key]:v/k}});forms();go()};return h('label.number',{},h('span',{},label),i,h('i',{},unit))}
 const flag=(label,key)=>toggle(label,{get:()=>print().spec[key],set:v=>{const p=print();keep({...p,spec:{...p.spec,[key]:v}});go()}})
 const forms=()=>{
  const p=print(),inch=s.project.units==='in',u=inch?1/2.54:1,un=inch?'in':'cm',boards=h('select',{'aria-label':'Artboard'},s.project.designs.map(d=>h('option',{value:d.id},d.name)));boards.value=s.ui.design;boards.onchange=()=>{space.openBoard(boards.value);on='';go()}
  setup.replaceChildren(...[s.project.designs.length>1&&h('label.field',{},h('span',{},'Artboard'),boards),select('Print method',Object.entries(methods).map(([k,v])=>[k,v.name]),{get:()=>print().method,set:v=>{keep({method:v});forms();go()}}),note(methods[p.method].about+'.'),
   mine().length>0&&section('Your printers',h('div.chips',{},mine().map(x=>button(x.name,()=>{keep(x);forms();go()},{'aria-pressed':String(p.name===x.name)})))),
   h('details.spec',{open:setup.querySelector('.spec')?.open||focus==='spec'||null},h('summary',{},'What your printer needs'),h('div.numbers',{},field('Resolution','ppi','PPI'),field('Most inks','colors','0 = any'),field('Thinnest line','line','mm'),field('Smallest gap','gap','mm'),field('Largest width','w',un,u),field('Largest height','h',un,u)),flag('Needs a transparent background','clear'),flag('See-through parts are fine','soft'),flag('Smooth color changes are fine','blends'),note('These are common starting values. Every printer has numbers of its own, so ask and put them in here.'),
    h('div.pair',{},button('Save as my printer',async()=>{const n=await askText('Save these numbers','Name of the printer',p.name||'My printer');if(!n)return;const v={...print(),name:n};space.keep({printers:[...mine().filter(x=>x.name!==v.name),v].slice(-30)});keep(v);forms()},{cls:'outline'}),p.name&&mine().some(x=>x.name===p.name)&&button('Forget “'+p.name+'”',()=>{space.keep({printers:mine().filter(x=>x.name!==p.name)});keep({...p,name:''});forms()},{cls:'link'})))].filter(Boolean))
 }
 const dlg=dialog('STAK Print Check',h('div.checker',{},h('figure',{},view),h('div',{},info,setup,rows,note('These checks are advice, made in your browser. Your printer has the final word.'))),{cls:'wide',onclose:()=>{run++},actions:[button('Smart Print Prep',()=>{dlg.close();app.space.find('prep').run()},{cls:'outline',name:'prep'}),button('Save report',()=>found&&save({name:slug(s.project.name+' '+s.design.name)+'-print-check.txt',blob:new Blob([reportText(app,s.design,print(),found)],{type:'text/plain'})}),{cls:'link'}),button('Separate the inks',()=>{dlg.close();separation(app)},{cls:'outline'}),button('Make print files',()=>{dlg.close();produce(app)},{cls:'primary'})]})
 forms();go()
}
