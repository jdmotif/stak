import {zipSync} from 'fflate'
import {models,modelTitle,posesOf,wear,worn} from './models.js'
import {button,dialog,h,note} from './ui.js'
import {save,slug,toBlob} from './export.js'
import {local} from './storage.js'
import {clientReview,stamp} from '../design/clients.js'

// Who stands next to whom in a campaign: two people from the same kind of place.
const pairs=[['Zuri','Freya'],['Ren','Ash'],['Asha','Layla'],['Mateo','Malik'],['Yuna','Emir'],['Tariq','Tama'],['Imani','Finn'],['Sari','Amina'],['Lani','Mika'],['Hana','Diego'],['Nia','Arjun'],['Astrid','Sol'],['Nova','Kai'],['Priya','Jalen'],['Maeve','Younes'],['Jun','Camila'],['Kaya','Sefa'],['Amara','Nils'],['Nour','Rio'],['Imara','Luca'],['Mei','Kofi'],['Dilan','Minh'],['Caio','Thandi']]
// Four photos: both poses of the chosen person, the one on screen first, and both poses of the partner.
export function setFor(chosen){
 const partner=pairs.find(p=>p.includes(chosen.series))?.find(n=>n!==chosen.series),pair=models.filter(m=>m.series===partner)
 return [chosen,...posesOf(chosen).filter(m=>m!==chosen),...pair].map(m=>m.id)
}
const defaultSets=[['towers','court','locs'],['store','braids','gold'],['inked','copper','bob']]
export function campaign(app,intent='campaign',chosen,chosenFace){
 const sets=chosen?[setFor(chosen),...defaultSets]:[...defaultSets,['nova','novastep','kai','kaistep']]
 const p=app.state.project,brand=app.purpose==='brand'
 const labels={campaign:'Download photos',review:brand?'Get team feedback':'Present to a client',...(brand?{publish:'Publish a campaign'}:{post:'Publish a design'})}
 const face=chosenFace||(worn(p,models[0],'front').layers.length?'front':'back')
 if(!worn(p,models[0],face).layers.length)return app.tell('Add a front or back graphic to see it on models.')
 const grid=h('div.shotGrid'),status=h('p.note',{role:'status'}),shots=[]
 let busy=false,index=0
 const selected=()=>shots.filter(s=>s.check.checked)
 const actions=Object.keys(labels).sort((a,b)=>Number(b===intent)-Number(a===intent)).map((key,i)=>
  button(labels[key],()=>run(key),{cls:i?'outline':'primary','data-output':key}))
 const next=button('Change model set',()=>{index=(index+1)%sets.length;render()},{cls:'outline'})
 const option=h('input',{type:'checkbox',onchange:()=>render(true)})
 const format=note('')
 const d=dialog(brand?'Your campaign':'Your portfolio shots',h('div.shotSet',{},
  status,
  grid,h('div.setTools',{},next,button('Open editor',()=>d.close(),{cls:'link'})),
  h('label.outputOption',{},option,brand?'Square social images':'Add a PREVIEW watermark'),format),
  {cls:'campaign',actions,onclose:clear})
 function clear(){for(const shot of shots)URL.revokeObjectURL(shot.url);shots.length=0}
 function update(){
  const count=selected().length
  for(const a of actions)a.disabled=busy||!count
  next.disabled=option.disabled=busy
  for(const s of shots)s.check.disabled=busy
  if(!busy)status.textContent=count+' of '+shots.length+' selected. Only the photos you pick will be shared.'
 }
 async function render(preserve=false){
  const kept=new Set(selected().map(s=>s.id)),square=brand&&option.checked
  format.textContent='AI models · '+(square?'1080 × 1080':'1600 × 2000')+' JPG'+(face==='back'?' · Back artwork shown on the front.':'')
  grid.classList.toggle('square',square)
  busy=true;clear();grid.replaceChildren();update()
  try{
   status.textContent='Getting your artwork ready…'
   await app.ready()
   // Render one at a time so mobile devices only need one full-size output canvas.
   for(const id of sets[index]){
    if(!d.open)return
    const model=models.find(m=>m.id===id)
    status.textContent='Preparing photo '+(shots.length+1)+' of '+sets[index].length+'…'
    const {canvas,missing}=await wear(p,model,app.prints,face,app.modelSet)
    if(missing)throw Error('Missing artwork')
    const out=h('canvas',{width:square?1080:1600,height:square?1080:2000}),x=out.getContext('2d')
    x.imageSmoothingQuality='high'
    if(square)x.drawImage(canvas,0,(canvas.height-canvas.width)/2,canvas.width,canvas.width,0,0,1080,1080)
    else x.drawImage(canvas,0,0,1600,2000)
    canvas.width=1
    if(!brand&&option.checked)stamp(out,'PREVIEW')
    const blob=await toBlob(out,'jpg',.94);out.width=1
    if(!d.open)return
    const url=URL.createObjectURL(blob),check=h('input',{type:'checkbox',checked:!preserve||kept.has(id),disabled:true,onchange:update})
    shots.push({name:model.series+' · '+model.look,blob,url,check,id})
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
