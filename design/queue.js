// Exports in the background. Each one works on the project as it was when it was asked for, one after the other, while the designer goes on.
import {save,Stopped} from '../mockup/export.js'
import {clearPictures} from '../mockup/raster.js'
import {button,h,icon,tool} from '../mockup/ui.js'
import {artIds} from './away.js'
import {Painter} from './painter.js'
import {Sheets} from './sheets.js'
import {Sources} from './sources.js'

let turn=0
// The studio as it is at this moment. Projects are never changed in place, so holding on to one is enough. What it shows is kept too.
export function frozen(app){
 const {state}=app,p=state.project,boards=p.designs||[],still=Object.create(app),from=app.sources,ids=new Set([...artIds(from,boards),...[p,...(p.others||[])].flatMap(o=>o.layers.map(l=>l.art)),p.scene.background.image].filter(Boolean)),files=new Map(),stored=from.unsaved(ids)?app.space.store().catch(()=>{}):null
 for(const id of ids){const f=(stored?stored.then(()=>app.pictures.source(id)):app.pictures.source(id));f.catch(()=>{});files.set(id,f)}
 const pictures=Object.create(app.pictures,{info:{value:p.art,writable:true},source:{value:id=>files.get(id)||app.pictures.source(id)}}),sources=new Sources(pictures,()=>{},()=>boards)
 for(const id of ids){if(from.images.has(id))sources.images.set(id,[from.images.get(id)[0]]);const s=from.surfaces.get(id);if(s){sources.surfaces.set(id,s);if(from.stored.has(id))sources.stored.add(id)}}
 Object.assign(still,{state:Object.assign(Object.create(state),{project:p,ui:{...state.ui},pick:[...state.pick]}),pictures,sources,painter:new Painter(sources),busy:false});still.sheets=new Sheets(still);still.sheets.stamps=++turn*1e6;still.sheets.away=true
 still.prints=Object.assign(id=>still.sheets.get(id)||app.pictures.get(id),{stamp:id=>still.sheets.stamp(id)});return still
}
export class Queue{
 constructor(app){this.app=app;this.list=[];this.now=null;this.chip=h('button.exportChip',{type:'button',hidden:true,onclick:()=>this.toggle()},h('i.ring'),h('span'));this.box=h('section.queueBox',{'aria-label':'Your files',hidden:true})
  addEventListener('beforeunload',e=>{if(!app.safe&&this.busy){e.preventDefault();e.returnValue=''}});addEventListener('keydown',e=>{if(e.key==='Escape'&&!this.box.hidden&&!document.querySelector('dialog[open]')){e.stopPropagation();this.toggle(false)}},true)
  addEventListener('pointerdown',e=>{if(!this.box.hidden&&!this.box.contains(e.target)&&!this.chip.contains(e.target)&&!e.target.closest?.('.toast'))this.toggle(false)},true)}
 get busy(){return this.list.some(j=>j.state==='busy'||j.state==='waiting')}
 // `run` gets the studio as it was, and gives a file. `what` says in a few words how large it is.
 add({name,what='',run,said}){
  const job={id:++turn,name,what,run,said,state:'waiting',at:0,says:'Waiting for the one before it',stop:new AbortController(),still:frozen(this.app)};job.done=new Promise(r=>{job.end=r});this.list.unshift(job)
  // Finished files are kept to be saved again, but not without end.
  let kept=0;for(const j of this.list)if(j.file&&((kept+=j.file.blob.size)>4e8||this.list.indexOf(j)>7))j.file=null;this.list=this.list.filter((j,i)=>i<12||j.state==='waiting'||j.state==='busy')
  this.paint();this.next();return job
 }
 async next(){
  if(this.now)return;const job=this.now=this.list.findLast(j=>j.state==='waiting');if(!job)return
  const {app}=this,{stage}=app;let held=false;job.state='busy';job.says='Starting';this.paint()
  // The garment on screen and the one in the file share one graphics card, so the view stands still for a moment.
  const solid=async()=>{if(held||!stage?.engine)return;while(app.busy||stage.loading){if(job.stop.signal.aborted)throw new Stopped();await new Promise(r=>setTimeout(r,120))}held=true;stage.freeze(true);app.busy=true;stage.engine.pictures=job.still.prints}
  try{
   const f=await job.run({app:job.still,signal:job.stop.signal,step:v=>{job.at=Math.min(1,v);this.tick()},say:t=>{job.says=t;this.tick()},solid});if(job.stop.signal.aborted)throw new Stopped()
   job.file=f;job.state='done';job.at=1;job.says='Saved';save(f);app.lastExport=f;app.tell(job.said?.(f)||'Saved as '+f.name)
  }catch(e){if(e instanceof Stopped||e.stop||job.stop.signal.aborted){job.state='stopped';job.says='Stopped. Nothing was saved.';app.tell('Export stopped. Nothing was saved.')}else{console.error(e);job.state='failed';job.says=e.message||'The file could not be made.';app.tell(job.says,true)}}
  finally{if(held){stage.engine.pictures=app.prints;clearPictures();stage.freeze(false);app.relax()}job.still=job.run=null;this.now=null;job.end(job.file||null);this.paint();this.next()}
 }
 cancel(job){job.stop.abort();if(job.state==='waiting'){job.state='stopped';job.says='Taken off the list.';job.still=job.run=null;job.end(null);this.paint()}}
 toggle(on=this.box.hidden){this.box.hidden=!on;this.chip.setAttribute('aria-expanded',String(on));this.paint()}
 tick(){if(this.waiting)return;this.waiting=true;requestAnimationFrame(()=>{this.waiting=false;const j=this.now;if(!j)return;this.chip.style.setProperty('--at',j.at);this.chip.lastChild.textContent=Math.round(j.at*100)+'%';const row=this.box.querySelector('[data-job="'+j.id+'"]');if(row){row.querySelector('progress').value=j.at;row.querySelector('.says').textContent=j.says+(j.at?', '+Math.round(j.at*100)+'%':'')}})}
 paint(){
  const open=this.list.filter(j=>j.state==='busy'||j.state==='waiting').length,{chip,box}=this;chip.hidden=!this.list.length;chip.toggleAttribute('data-busy',!!open);chip.lastChild.textContent=open?Math.round((this.now?.at||0)*100)+'%':'Files';chip.style.setProperty('--at',this.now?.at||0);const label=open?open+(open===1?' file is being made':' files are being made'):'Finished files';chip.setAttribute('aria-label',label);chip.title=label;if(box.hidden)return
  box.replaceChildren(h('header',{},h('b',{},'Your files'),tool('close','Close',()=>this.toggle(false))),h('ul',{},this.list.map(j=>h('li',{'data-job':String(j.id),'data-state':j.state},icon({done:'check',failed:'warn',stopped:'close'}[j.state]||'download'),h('div',{},h('b',{},j.file?.name||j.name),j.what&&h('small',{},j.what),(j.state==='busy'||j.state==='waiting')&&h('progress',{max:'1',value:String(j.at)}),h('small.says',{role:'status'},j.says)),
   j.state==='busy'||j.state==='waiting'?button('Cancel',()=>this.cancel(j),{cls:'outline'}):j.file?button('Save again',()=>save(j.file),{cls:'outline'}):null))),h('p.note',{},open?'You can go on designing. Each file shows your work as it was when you pressed Export.':'Files stay here until you close this tab.'))
 }
}
