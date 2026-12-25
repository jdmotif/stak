// Export by purpose: for a printer, for a picture online, to go on working later, or for a client. Every choice leads to a real file.
import {garments} from '../mockup/garments.js'
import {canvasOf} from '../mockup/noise.js'
import {save,slug,Stopped,toBlob} from '../mockup/export.js'
import {renderRange} from '../mockup/range.js'
import {cleanPrint,methods} from '../print-core.mjs'
import {button,choice,dialog,h,icon,note,section,toggle} from '../mockup/ui.js'
import {zipSync} from 'fflate'
import {drawFound,findingRows,inspect,isDrawn,lengthText,printOf,sorted,verdict} from './check.js'
import {artFile,exportArt,layered} from './dialogs.js'
import {fontsOf} from './painter.js'
import {produce} from './produce.js'
import {separation} from './separate.js'
import {packFile} from './vault.js'
import {toPDF} from './vector-out.js'

const bytes=async b=>new Uint8Array(await b.arrayBuffer()),text=t=>new TextEncoder().encode(t),keep=(app,f)=>{save(f);app.lastExport=f;app.tell('Saved as '+f.name)}
// The garment pictures people ask for most, as settings of the ordinary export window.
const shots={
 clear:['Transparent garment PNG','The garment cut out, for your own layouts',{views:['current'],kind:'clear',size:'square',w:2048,h:2048,shadow:false}],
 square:['Instagram square','1080 × 1080 px',{views:['current'],kind:'jpg',size:'small',w:1080,h:1080}],portrait:['Instagram portrait','1080 × 1350 px, 4:5',{views:['current'],kind:'jpg',size:'custom',w:1080,h:1350}],story:['Story','1080 × 1920 px, 9:16',{views:['current'],kind:'jpg',size:'custom',w:1080,h:1920}],
 pair:['Front and back','Both sides in one picture',{views:['pair'],kind:'png',size:'wide',w:3840,h:2160}],thumb:['Product thumbnail','800 × 800 px, front',{views:['front'],kind:'jpg',size:'custom',w:800,h:800}],large:['High-resolution presentation','4096 × 4096 px PNG',{views:['current'],kind:'png',size:'print',w:4096,h:4096}]
}
export function mockupShot(app,id){app.exportSet={shadow:true,quality:.92,...shots[id][2],views:new Set(shots[id][2].views)};app.exportMockup()}
const custom=(app,kind)=>{app.artSet={scale:1,ground:'#ffffff',quality:.92,...app.artSet,kind};exportArt(app)}
export function purpose(app){
 const s=app.state,d=s.design,none=!d,leave=fn=>()=>{win.close();fn()},card=(id,name,about,run,off='')=>h('button',{type:'button','data-out':id,disabled:!!off,title:off||undefined,onclick:leave(()=>{app.space.keep({out:id});run()})},h('b',{},name),h('small',{},off||about)),last=app.space.set.out
 const need=none?'Make an artboard first':'',part=(i,title,about,...list)=>h('section.outs',{},h('h3',{},icon(i),title),h('p',{},about),h('div',{},list))
 const win=dialog('What is it for?',h('div.purpose',{},h('button.prepBanner',{type:'button','data-out':'prep',disabled:none||null,onclick:leave(()=>app.space.find('prep').run())},icon('prep'),h('span',{},h('b',{},'Smart Print Prep'),h('small',{},'Not sure yet? Six guided steps from your graphic to a file for the printer.')),icon('right1')),
  part('download','Print artwork','Files for production',card('dtf','DTF transparent PNG','Checked for film transfers',()=>printFile(app,'dtf'),need),card('dtg','DTG transparent PNG','Checked for printing into the cloth',()=>printFile(app,'dtg'),need),card('screen','Screen print artwork','PNG with hard edges and no see-through pixels',()=>printFile(app,'screen'),need),card('films','Individual color separations','One film for every ink',()=>separation(app),need),card('svg','Vector SVG','Shapes, paths and letters stay sharp',()=>printFile(app,'svg'),need),card('pdf','Print PDF','At its real size',()=>printFile(app,'pdf'),need),card('custom','Custom export','PNG, JPG, WebP, SVG, PDF or PSD with your own settings',()=>exportArt(app),need)),
  part('camera','Mockup presentation','Pictures of the garment for a portfolio or shop',...Object.entries(shots).map(([id,[n,a]])=>card('shot-'+id,n,a,()=>mockupShot(app,id))),card('sheet','Collection presentation','Every color or garment on one sheet',()=>collection(app)),card('shots','Custom pictures','Views, colors, sizes and formats of your choice',()=>app.exportMockup())),
  part('layers','Editable project','To go on working later',card('stak','STAK project','One file with every layer, garment and color',()=>app.download()),card('psd','Layered PSD','Layers for other editors, as far as the format allows',()=>custom(app,'psd'),need),card('vector','Editable SVG','Vector layers for other editors',()=>custom(app,'svg'),need),card('archive','Project archive','ZIP with the STAK project, PSD, SVG and PNG',()=>archive(app),need)),
  part('share','Client delivery','One ZIP, you choose what is in it',card('delivery','Client package','Artwork, mockups, sizes, ink colors and your notes',()=>produce(app,{client:true}),need),card('files','Printer package','All artboards, films and checks for the print shop',()=>produce(app),need))),
  {cls:'wide outsBox',actions:[note('Everything is made in your browser. No watermark, and nothing is uploaded.')]})
 const b=last&&win.querySelector('[data-out="'+last+'"]:not(:disabled)');if(b){b.dataset.last='';b.append(h('i',{},'Last used'));b.focus()}
}
// ----- One file for a printer, with the checks that matter for it
const outs={dtf:{title:'DTF transparent PNG',method:'dtf'},dtg:{title:'DTG transparent PNG',method:'dtg'},screen:{title:'Screen print artwork',method:'screen',hard:true},svg:{title:'Vector SVG'},pdf:{title:'Print PDF'}}
export function printFile(app,kind){
 const s=app.state,d=s.design;if(!d)return app.tell('Open an artboard first.',true)
 const way=outs[kind],pixels=!!way.method,p=s.project,mine=cleanPrint(p.print),print=!way.method||mine.method===way.method?mine:(app.space.set.printers||[]).map(cleanPrint).find(x=>x.method===way.method)||cleanPrint({method:way.method}),o={ppi:pixels&&isDrawn(app,d)&&printOf(app,d).ppi<print.spec.ppi*.98?print.spec.ppi>300?600:300:0,hard:!!way.hard},view=h('canvas.proof'),info=h('div.verdict',{role:'status'}),rows=h('ul.findings'),facts=h('p.note',{role:'status'}),bar=h('progress',{max:'1',value:'0',hidden:true}),stop=new AbortController(),go=button('Save the file',()=>run(),{cls:'primary'});let found=null,on='',turn=0
 const board=()=>s.project.designs.find(x=>x.id===d.id),real=()=>{const q=board(),z=printOf(app,q),scale=o.ppi&&pixels?Math.min(12000/Math.max(q.w,q.h),o.ppi/z.ppi):1;return {q,z,scale,w:Math.round(q.w*scale),t:Math.round(q.h*scale)}}
 const paint=()=>{const {z,scale,w,t}=real(),u=p.units==='in'?'in':'cm';facts.textContent=lengthText(z.w,u)+' × '+lengthText(z.h,u)+' in print'+(pixels?', '+w+' × '+t+' px, '+Math.round(z.ppi*scale)+' PPI. sRGB, no background.':kind==='pdf'?', one page. sRGB.':'. sRGB.')+(scale>1.001?' Letters, shapes and paths get finer. Pictures keep the pixels they have.':'')}
 const look=async()=>{
  const n=++turn;info.replaceChildren(h('span',{},'Checking “'+d.name+'”'));const r=await inspect(app,board(),print).catch(e=>{console.error(e);return null});if(n!==turn||!view.isConnected)return;if(!r)return info.replaceChildren(h('span',{},'The artwork could not be checked. Try again.'))
  found=r;sorted(r.list);const empty=r.list.some(x=>x.id==='empty'),[level,says]=verdict(r.list);go.disabled=empty;info.dataset.level=level;info.replaceChildren(icon({good:'check',fair:'warn',low:'warn'}[level]),h('b',{},empty?'This artboard is empty':level==='good'?'Ready to save':level==='low'?'Something to fix first':'Worth a second look'),h('small',{},level==='good'?says+'.':'You can still save the file. These are the things a printer may ask about.'))
  rows.replaceChildren(...findingRows(app,r.list,{on:()=>on,show:id=>{on=on===id?'':id;drawFound(app,view,found,on)},leave:()=>win.close(),again:look}));drawFound(app,view,found,on);paint()
 }
 const res=choice('Resolution',[[0,'As designed'],[300,'300 PPI'],[600,'600 PPI']],{get:()=>o.ppi,set:v=>{o.ppi=v;[...res.children].forEach((b,i)=>b.setAttribute('aria-pressed',String([0,300,600][i]===v)));paint()}})
 const win=dialog(way.title,h('div.checker',{},h('figure',{},view,h('figcaption',{},'On '+s.colorway.name+', only as a preview')),h('div',{},info,pixels&&section('Resolution',res),facts,pixels&&toggle('Hard edges, no see-through pixels',{get:()=>o.hard,set:v=>{o.hard=v}},'Every pixel prints fully or not at all. Soft glows and shadows become hard too.'),rows,note('These checks are advice for '+methods[print.method].name+'. Your printer has the final word, also on colors: they convert the file to the inks of their press.'),bar)),{cls:'wide',onclose:()=>{turn++;stop.abort()},actions:[button('All checks',()=>{win.close();app.space.find('check').run()},{cls:'link'}),button('Other kinds of file',()=>{win.close();purpose(app)},{cls:'link'}),go]})
 const run=async()=>{
  go.disabled=true;bar.hidden=false;const {q,z,scale}=real(),step=v=>{bar.value=v},at='-'+z.w.toFixed(1)+'x'+z.h.toFixed(1)+'cm'
  try{
   let f;if(pixels)f=await artFile(app,{...q,ppi:z.ppi,background:null},{kind:'png',scale,hard:o.hard,signal:stop.signal,step})
   else if(kind==='pdf')f={name:slug(q.name)+'.pdf',blob:await toPDF(app,[{...q,ppi:z.ppi}],{title:q.name,step,stopped:()=>stop.signal.aborted})};else f=await layered(app,{...q,ppi:z.ppi},{kind:'svg',signal:stop.signal,step})
   win.close();keep(app,{name:f.name.replace(/\.(?=\w+$)/,(pixels?'-'+kind:'')+at+'.'),blob:f.blob})
  }catch(e){if(e instanceof Stopped||e.stop)return app.tell('Export stopped. Nothing was saved.');console.error(e);go.disabled=false;bar.hidden=true;app.tell(e.message||'The file could not be made.',true)}
 }
 paint();look()
}
// One click: the open artboard without its background, at full size.
export async function exportPng(app){
 const s=app.state,d=s.design;if(!d)return app.tell('Open an artboard first.',true);if(!d.layers.length)return app.tell('This artboard is still empty.',true);app.tell('Making the PNG')
 try{const f=await artFile(app,{...d,background:null},{kind:'png'});save(f);app.lastExport=f;app.tell('Saved as '+f.name+', '+d.w+' × '+d.h+' px without a background.')}catch(e){console.error(e);app.tell(e.message||'The PNG could not be made.',true)}
}
// ----- One sheet with every color or every garment
export function collection(app){
 if(app.lacks3D())return;const s=app.state,p=s.project,many=!!p.others?.length,o={what:p.colorways.length>1?'colors':'garments',both:p.layers.some(l=>l.visible&&/^back/i.test(l.panel)),dark:true,tall:false,names:true},view=h('canvas.proof',{role:'img','aria-label':'The sheet'}),info=h('p.note',{role:'status'}),stop=new AbortController(),go=button('Save the picture',()=>run(),{cls:'primary'});let cells=[],turn=0,busy=Promise.resolve()
 const pickOf=(label,list,k,redo)=>{const c=choice(label,list,{get:()=>o[k],set:v=>{o[k]=v;[...c.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(list[i][0]===v)));redo()}});return c}
 const lay=(W,H)=>{
  const c=canvasOf(W,H),x=c.getContext('2d'),u=Math.min(W,H)/100,head=o.names?u*17:u*5,foot=u*5,n=cells.length;x.fillStyle=o.dark?'#1d1d1f':'#f5f5f7';x.fillRect(0,0,W,H);const ink=o.dark?'#f5f5f7':'#1d1d1f';if(!n)return c
  if(o.names){x.fillStyle=ink;x.textBaseline='middle';x.font='400 '+u*8+'px "MK Bebas Neue","STAK Display",Impact,sans-serif';x.fillText(p.name.toUpperCase().slice(0,60),u*6,u*9.5,W-u*12)}
  // The number of columns that leaves every garment the largest.
  const w0=W-u*8,h0=H-head-foot,lab=o.names?u*5:0;let best=[1,0];for(let k=1;k<=n;k++){const r=Math.ceil(n/k),z=Math.min(w0/k,h0/r-lab);if(z>best[1])best=[k,z]}const [cols,z]=best,rows=Math.ceil(n/cols)
  cells.forEach((q,i)=>{const row=Math.floor(i/cols),left=row===rows-1?n-row*cols:cols,cx=W/2+((i%cols)-(left-1)/2)*(w0/cols),top=head+row*(h0/rows)+(h0/rows-z-lab)/2;x.imageSmoothingQuality='high';x.drawImage(q.pic,cx-z/2,top,z,z);if(o.names){x.fillStyle=ink;x.font='500 '+u*2.4+'px "MK Archivo",Archivo,system-ui,sans-serif';x.textAlign='center';x.fillText(q.name,cx,top+z+lab*.45,w0/cols-u);x.textAlign='left'}});return c
 }
 const sizeNow=k=>(o.tall?[2160,2700]:[3840,2160]).map(v=>v*k),paint=()=>{const c=lay(...sizeNow(.35));view.width=c.width;view.height=c.height;view.getContext('2d').drawImage(c,0,0);info.textContent=cells.length+(cells.length===1?' picture':' pictures')+' on one sheet of '+sizeNow(1).join(' × ')+' px'}
 const draw=(px,list)=>renderRange(app,{ids:o.what==='colors'?['']:undefined,every:o.what==='colors',width:px,height:px,views:o.both?['front','back']:['front'],clear:true,signal:stop.signal},(id,name,pic,{colorway,view:v})=>{list.push({pic,name:(o.what==='colors'?colorway.name:name)+(o.both?', '+v[1].toLowerCase():'')})})
 const load=()=>{const n=++turn;go.disabled=true;info.textContent='Drawing the garments';busy=busy.then(async()=>{if(n!==turn||stop.signal.aborted)return;const list=[];try{await draw(520,list)}catch(e){if(stop.signal.aborted)return;console.error(e);info.textContent='The garments could not be drawn.';return}if(n!==turn||!view.isConnected)return;cells=list;go.disabled=!list.length;paint()})}
 const win=dialog('Collection presentation',h('div.checker',{},h('figure',{},view),h('div',{},many&&section('Show',pickOf('Show',[['colors','Every color'],['garments','Every garment']],'what',load)),section('Sides',pickOf('Sides',[[false,'Front'],[true,'Front and back']],'both',load)),section('Shape',pickOf('Shape',[[false,'Wide 16:9'],[true,'Portrait 4:5']],'tall',paint)),section('Background',pickOf('Background',[[true,'Dark'],[false,'Light']],'dark',paint)),toggle('Project and color names',{get:()=>o.names,set:v=>{o.names=v;paint()}}),info,note(many?'':'Add colorways or more garments to the project, and they appear here too.'))),{cls:'wide',onclose:()=>{turn++;stop.abort()},actions:[go]})
 const run=async()=>{go.disabled=true;info.textContent='Making the picture';try{await busy;const list=[];await draw(cells.length>6?1000:1600,list);if(stop.signal.aborted)return;cells=list;const c=lay(...sizeNow(1)),blob=await toBlob(c,'png');win.close();keep(app,{name:slug(p.name)+'-collection.png',blob})}catch(e){if(stop.signal.aborted)return;console.error(e);info.textContent=e.message||'The picture could not be made.';go.disabled=false}}
 load()
}
// Everything another editor or a later version of this project could need, in one ZIP.
export async function archive(app){
 const s=app.state,p=s.project,info=h('p.note',{role:'status'}),bar=h('progress',{max:'1',value:'0'}),stop=new AbortController(),win=dialog('Project archive',h('div',{},info,bar),{cls:'small',onclose:()=>stop.abort(),actions:[button('Stop',()=>win.close(),{cls:'outline'})]}),pack={},lost=[],all=p.designs||[];let n=0
 try{
  info.textContent='Packing the STAK project';const f=await packFile(app);pack[f.name]=await bytes(f.blob);const used=new Set()
  for(const d of all){let base=slug(d.name),k=2;while(used.has(base))base=slug(d.name)+'-'+k++;used.add(base);await fontsOf([d])
   for(const kind of ['png','psd','svg']){if(stop.signal.aborted)throw new Stopped();info.textContent='“'+d.name+'” as '+kind.toUpperCase();try{const g=kind==='png'?await artFile(app,d,{kind,signal:stop.signal}):await layered(app,d,{kind,signal:stop.signal,step:()=>{}});pack[base+'/'+base+'.'+kind]=await bytes(g.blob)}catch(e){if(e instanceof Stopped||e.stop)throw new Stopped();console.warn(e);lost.push(base+'.'+kind)}bar.value=++n/(all.length*3)}}
  pack['read-me.txt']=text([p.name,'Made with STAK Design Studio','','The .stak file opens in the studio with every layer, garment and color.','Each artboard is also here as PNG, PSD and SVG. Effects and garment looks that those formats do not know are part of the picture there.',...(f.ownFonts.length?['Fonts you added yourself are not included, because fonts have licenses: '+f.ownFonts.join(', ')]:[]),...(lost.length?['Could not be made: '+lost.join(', ')]:[])].join('\r\n'))
  const out={name:slug(p.name)+'-archive.zip',blob:new Blob([zipSync(pack,{level:0})],{type:'application/zip'}),count:Object.keys(pack).length};win.close();save(out);app.lastExport=out;app.tell(lost.length?'Saved as '+out.name+', without '+lost.join(', ')+'.':'Saved as '+out.name,!!lost.length)
 }catch(e){if(e instanceof Stopped)return app.tell('Stopped. Nothing was saved.');console.error(e);win.close();app.tell('The archive could not be made because a picture is missing.',true)}
}
