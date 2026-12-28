import {zipSync} from 'fflate'
import {models,modelTitle,wear,worn} from './models.js'
import {button,dialog,h,note} from './ui.js'
import {save,slug,toBlob} from './export.js'
import {local} from './storage.js'
import {clientReview,stamp} from '../design/clients.js'

import {leads,partnerFor,setFor} from './casting.js'
export {setFor}
export function campaign(app,intent='campaign',chosen,chosenFace){
 const p=app.state.project,brand=app.purpose==='brand'
 const labels={campaign:'Download photos',review:brand?'Get team feedback':'Present to a client',...(brand?{publish:'Publish a campaign'}:{post:'Publish a design'})}
 const face=chosenFace||(worn(p,models[0],'front').layers.length?'front':'back')
 if(!worn(p,models[0],face).layers.length)return app.tell('Add a front or back graphic to see it on models.')
 const grid=h('div.shotGrid'),status=h('p.note',{role:'status'}),shots=[]
 let busy=false
 const pool=leads(chosen?.garment|| (p.garment==='hoodie'?'hoodie':'tee'))
 const first=chosen||pool.find(m=>m.id==='towers')||pool[0]
 const cast=[first,partnerFor(first)],colors=[app.modelSet?.shirt,app.modelSet?.shirt]
 const controls=h('div.castControls',{'aria-label':'Campaign models'})
 function refreshCast(){
  controls.replaceChildren(...cast.map((m,i)=>{
   const label='Model '+(i+1)
   const select=h('select',{'aria-label':label,onchange:()=>{
    cast[i]=pool.find(item=>item.id===select.value)
    refreshCast();render(true)
   }},pool.filter(item=>item.series!==cast[1-i].series).map(item=>h('option',{value:item.id,selected:m.series===item.series},item.series)))
   return h('div',{},h('label',{},label,select),h('input',{type:'color',value:colors[i]||m.color,'aria-label':label+' garment color',onchange:e=>{colors[i]=e.target.value;render(true)}}),
    button('Reset',()=>{colors[i]=app.modelSet?.shirt;refreshCast();render(true)},{cls:'link','aria-label':'Reset color for '+label}))
  }))
 }
 refreshCast()
 const selected=()=>shots.filter(s=>s.check.checked)
 const actions=Object.keys(labels).sort((a,b)=>Number(b===intent)-Number(a===intent)).map((key,i)=>
  button(labels[key],()=>run(key),{cls:i?'outline':'primary','data-output':key}))
 const next=button('Change model set',()=>{cast[0]=pool[(pool.findIndex(m=>m.series===cast[0].series)+1)%pool.length];cast[1]=partnerFor(cast[0]);refreshCast();render()},{cls:'outline'})
 const option=h('input',{type:'checkbox',onchange:()=>render(true)})
 const format=note('')
 const d=dialog(brand?'Your campaign':'Your portfolio shots',h('div.shotSet',{},
  controls,status,
  grid,h('div.setTools',{},next,button('Open editor',()=>d.close(),{cls:'link'})),
  h('label.outputOption',{},option,brand?'Square social images':'Add a PREVIEW watermark'),format),
  {cls:'campaign',actions,onclose:clear})
 function clear(){for(const shot of shots)URL.revokeObjectURL(shot.url);shots.length=0}
 function update(){
  const count=selected().length
  for(const a of actions)a.disabled=busy||!count
  for(const el of controls.querySelectorAll("button,input,select"))el.disabled=busy
  next.disabled=option.disabled=busy
  for(const s of shots)s.check.disabled=busy
  if(!busy)status.textContent=count+' of '+shots.length+' selected. Only the photos you pick will be shared.'
 }
 async function render(preserve=false){
  if(busy)return
  // Reuse finished JPEGs for unchanged poses while swapping a model or color.
  const reuse=new Map(shots.map(s=>[s.key,s.blob]))
  const omitted=new Set(shots.filter(s=>!s.check.checked).map(s=>s.id)),square=brand&&option.checked
  const ids=setFor(...cast)
  format.textContent=(square?'1080 × 1080':'1600 × 2000')+' JPG'+(face==='back'?' · Back artwork shown on the front.':'')
  grid.classList.toggle('square',square)
  busy=true;clear();grid.replaceChildren();update()
  try{
   status.textContent='Getting your artwork ready…'
   await app.ready()
   // Render one at a time so mobile devices only need one full-size output canvas.
   for(const id of ids){
    if(!d.open)return
    const model=models.find(m=>m.id===id)
    status.textContent='Preparing photo '+(shots.length+1)+' of '+ids.length+'…'
    const shirt=colors[model.series===cast[0].series?0:1]
    const key=JSON.stringify([id,shirt,option.checked])
    let blob=reuse.get(key)
    if(!blob){
     const {canvas,missing}=await wear(p,model,app.prints,face,{...app.modelSet,shirt})
     if(missing)throw Error('Missing artwork')
     const out=h('canvas',{width:square?1080:1600,height:square?1080:2000}),x=out.getContext('2d')
     x.imageSmoothingQuality='high'
     if(square)x.drawImage(canvas,0,(canvas.height-canvas.width)/2,canvas.width,canvas.width,0,0,1080,1080)
     else x.drawImage(canvas,0,0,1600,2000)
     canvas.width=1
     if(!brand&&option.checked)stamp(out,'PREVIEW')
     blob=await toBlob(out,'jpg',.94);out.width=1
    }
    if(!d.open)return
    const url=URL.createObjectURL(blob),check=h('input',{type:'checkbox',checked:!preserve||!omitted.has(id),disabled:true,onchange:update})
    shots.push({key,name:model.series+' · '+model.look,blob,url,check,id})
    grid.append(h('label',{},h('img',{src:url,alt:model.look}),h('span',{},check,modelTitle(model))))
   }
   busy=false;update()
  }catch(e){console.warn(e);busy=false;update();status.textContent='Could not finish the set. Try other models or open the editor.'}
 }
 async function run(key){
  if(busy)return
  const keep=selected()
  if(!keep.length)return
  busy=true;update()
  let error=false
  try{
   const files=keep.map(s=>new File([s.blob],slug(p.name)+'-'+s.id+'.jpg',{type:'image/jpeg'}))
   if(key==='review'){await clientReview(app,keep,brand);return}
   if(key==='campaign'){
    const entries={}
    for(const f of files)entries[f.name]=new Uint8Array(await f.arrayBuffer())
    if(d.open)save(files.length===1?{name:files[0].name,blob:files[0]}:{name:slug(p.name)+'-campaign.zip',blob:new Blob([zipSync(entries,{level:0})],{type:'application/zip'})})
    return
   }
   await app.shot();await app.saver.save()
   if(!d.open)return
   // A campaign goes on in the form for brands, a design in the upload form.
   const forBrand=key==='publish'
   await local.put('handoff',forBrand?'campaign':'publish',{project:p.id,title:p.name,garment:p.garment,files,at:Date.now()})
   if(d.open){app.safe=true;location.href=forBrand?'/#post-campaign?studio':'/tools/design-studio/projects?publish'}
  }catch(e){console.warn(e);error=true}
  finally{busy=false;update();if(error)status.textContent='Could not finish. Please try again.'}
 }
 render()
 return d
}
