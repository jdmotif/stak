// Print files: everything a printer needs for this project in one ZIP. The artwork is drawn again at its printed size.
import {layersIn} from '../mockup-core.mjs'
import {cleanPrint,methods} from '../print-core.mjs'
import {garments} from '../mockup/garments.js'
import {renderShot,save,slug,Stopped,toBlob} from '../mockup/export.js'
import {button,choice,dialog,h,note,section} from '../mockup/ui.js'
import {camerasOf} from '../mockup/people.js'
import {zipSync} from 'fflate'
import {inspect,lengthText,placeText,printOf,reportText,verdict} from './check.js'
import {artFile} from './dialogs.js'
import {films,notes,plateList} from './separate.js'

const text=t=>new TextEncoder().encode(t)
// One sheet of facts for the printer: sizes, places and colors.
export function jobSheet(app,boards,ways,files){
 const p=app.state.project,u=p.units==='in'?'in':'cm',g=garments[p.garment],print=cleanPrint(p.print)
 const out=[p.name,'Made with STAK Design Studio','','Garment: '+g.name+' ('+g.size.toLowerCase()+')','Method: '+methods[print.method].name+(print.name?' for '+print.name:''),'','GARMENT COLORS',...ways.map(c=>'- '+c.name+': '+[...new Set(Object.values(c.colors))].slice(0,6).map(x=>x.toUpperCase()).join(', ')),'','PRINTS']
 for(const d of boards){const s=printOf(app,d),l=s.layer;out.push('- '+d.name+': '+lengthText(s.w,u)+' wide × '+lengthText(s.h,u)+' high, '+Math.round(s.ppi)+' PPI',l?'  '+g.panels[l.panel].name+', '+placeText(app,l,u):'  Not placed on the garment')
  for(const c of ways){const o=layersIn(p,c).find(x=>x.id===l?.id);if(o?.inks)out.push('  '+c.name+': '+o.inks.filter(([a,b])=>a!==b).map(([a,b])=>a.toUpperCase()+' becomes '+b.toUpperCase()).join(', '));if(o&&!o.visible)out.push('  '+c.name+': not printed')}
  if(d.sep)out.push('  Inks: '+plateList(d.sep).map(f=>f.name+' '+f.color.toUpperCase()).join(', '))}
 return [...out,'','FILES',...files.map(f=>'- '+f),'','Measured on the garment pattern of the mockup. Colors are screen colors (sRGB).','Check sizes, places and inks with a sample before printing a full run.'].join('\r\n')
}
export function produce(app){
 const s=app.state,p=s.project,all=p.designs||[];if(!all.length)return app.tell('Print files are made from artboards. Make one first.');const on=all.filter(d=>p.layers.some(l=>l.design===d.id&&l.visible))
 const o={boards:new Set((on.length?on:[s.design]).map(d=>d.id)),ways:new Set([p.active]),ppi:0,films:all.some(d=>d.sep),mockup:!!app.stage?.engine,check:true},info=h('p.note',{role:'status'}),bar=h('progress',{max:'1',value:'0',hidden:true}),stop=new AbortController(),go=button('Make the files',()=>run(),{cls:'primary'})
 const box=(set,id,label,small)=>h('label.pick',{},h('input',{type:'checkbox',checked:set.has(id),onchange:e=>{e.target.checked?set.add(id):set.delete(id);paint()}}),h('span',{},label,small&&h('small',{},small))),flag=(k,label)=>h('label.pick',{},h('input',{type:'checkbox',checked:o[k],onchange:e=>{o[k]=e.target.checked}}),h('span',{},label))
 const paint=()=>{const boards=all.filter(d=>o.boards.has(d.id));go.disabled=!boards.length||!o.ways.size;info.textContent=!boards.length?'Choose at least one artboard.':!o.ways.size?'Choose at least one colorway.':boards.length+(boards.length===1?' artboard':' artboards')+' in '+o.ways.size+(o.ways.size===1?' colorway':' colorways')},ppi=choice('Resolution',[[0,'As designed'],[300,'300 PPI'],[600,'600 PPI']],{get:()=>o.ppi,set:v=>{o.ppi=v;[...ppi.children].forEach((b,i)=>b.setAttribute('aria-pressed',String([0,300,600][i]===v)))}})
 const u=p.units==='in'?'in':'cm',dlg=dialog('Print files',h('div.exporter',{},section('Artboards',h('div.picks',{},all.map(d=>{const z=printOf(app,d);return box(o.boards,d.id,d.name,lengthText(z.w,u)+' × '+lengthText(z.h,u)+(z.layer?', '+garments[p.garment].panels[z.layer.panel].name.toLowerCase():''))}))),p.colorways.length>1&&section('Colorways',h('div.picks',{},p.colorways.map(c=>box(o.ways,c.id,c.name)))),section('Resolution',ppi,note('Files keep the printed size. A higher number only adds detail to letters, shapes and paths, not to pictures.')),
  section('Put in the package',h('div.picks',{},flag('films','Films for every ink, where you separated the artwork'),app.stage?.engine&&flag('mockup','Mockup pictures, front and back'),flag('check','The print check of every artboard'))),note('Artwork is saved as transparent PNG. If your printer asks for another file or CMYK, they convert it with the profile of their press.'),bar),{cls:'wide slim',onclose:()=>stop.abort(),actions:[info,go]});paint()
 const run=async()=>{
  go.disabled=true;bar.hidden=false;const boards=all.filter(d=>o.boards.has(d.id)),ways=p.colorways.filter(c=>o.ways.has(c.id)),pack={},steps=boards.length*(ways.length+(o.films?1:0)+(o.check?1:0))+(o.mockup?ways.length*2:0)||1;let n=0,problems=0
  const put=(name,data)=>{let [base,end]=name.split(/\.(?=\w+$)/),k=2,x=name;while(pack[x])x=base+'-'+k+++'.'+end;pack[x]=data},step=q=>{bar.value=(n+q)/steps},say=t=>{info.textContent=t}
  try{
   for(const d of boards){
    const z=printOf(app,d),scale=o.ppi?Math.min(12000/Math.max(d.w,d.h),o.ppi/z.ppi):1,real={...d,ppi:z.ppi};let done=new Map()
    for(const c of ways){say('Drawing “'+d.name+'” for '+c.name);const l=z.layer&&layersIn(p,c).find(x=>x.id===z.layer.id);if(l&&!l.visible){n++;continue}
     // A colorway with the same inks needs no file of its own.
     const inks=l?.inks?.some(([a,b])=>a!==b)?l.inks:null,key=JSON.stringify([inks,l?.tint||'']);if(done.has(key)){done.get(key).push(c.name);n++;continue}done.set(key,[c.name])
     const f=await artFile(app,{...real,background:d.background},{kind:'png',scale,inks:l?.tint&&!inks?null:inks,tint:l?.tint,signal:stop.signal,step});put('artwork/'+slug(d.name)+(inks||l?.tint?'-'+slug(c.name):'')+'-'+z.w.toFixed(1)+'x'+z.h.toFixed(1)+'cm.png',new Uint8Array(await f.blob.arrayBuffer()));n++}
    if(o.films){if(d.sep){say('Making the films of “'+d.name+'”');const r=await films(app,d,d.sep,{ppi:o.ppi||Math.min(720,Math.max(300,Math.round(z.ppi))),signal:stop.signal,step});for(const f of r.files)put('films/'+slug(d.name)+'/'+f.name,new Uint8Array(await f.blob.arrayBuffer()));put('films/'+slug(d.name)+'/read-me.txt',text(notes(app,d,d.sep,r)))}n++}
    if(o.check){say('Checking “'+d.name+'”');const print=cleanPrint(p.print),r=await inspect(app,d,print);if(verdict(r.list)[0]==='low')problems++;put('checks/'+slug(d.name)+'.txt',text(reportText(app,d,print,r)));n++}
    step(0);if(stop.signal.aborted)throw new Stopped()
   }
   if(o.mockup&&app.stage.engine&&app.stage.model){app.busy=true;await app.ready();for(const c of ways)for(const v of ['front','back']){say('Mockup, '+c.name+', '+v);const pic=await renderShot(app.stage.engine,p,{colorway:c,view:camerasOf(p).find(x=>x[0]===v)[2],mode:'single',width:1600,height:2000,backdrop:app.backdrop(p.scene.background),signal:stop.signal});put('mockups/'+slug(c.name)+'-'+v+'.jpg',new Uint8Array(await (await toBlob(pic,'jpg',.9)).arrayBuffer()));pic.width=1;n++;step(0)}}
   put('job-sheet.txt',text(jobSheet(app,boards,ways,Object.keys(pack))));const out={name:slug(p.name)+'-print-files.zip',blob:new Blob([zipSync(pack,{level:0})],{type:'application/zip'}),count:Object.keys(pack).length};save(out);app.lastExport=out;dlg.close();app.tell(problems?'Saved as '+out.name+'. The print check found something to fix; open STAK Print Check to see it.':'Saved as '+out.name)
  }catch(e){if(e instanceof Stopped)return app.tell('Stopped. Nothing was saved.');console.error(e);info.textContent=e.message||'The files could not be made.';bar.hidden=true;go.disabled=false}
  finally{if(app.busy)app.relax()}
 }
}
