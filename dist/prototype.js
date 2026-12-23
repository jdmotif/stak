const prototypeMode=new URLSearchParams(location.search).has('prototype')
const preferences=prototypeMode?{}:localStorage
const demoProfile={
 artist:'4',name:'Riot Supply',city:'Los Angeles',country:'USA',available:true,
 bio:'I turn trackside photos and hand-painted pit signs into oversized prints. Afterburn started as a sketch on the back of a race ticket.',
 link:'',social:'',cover:'4'
}
let designerView=false
const demoEvents=new Map()
function demoTrack(kind,id){
 if(designerView||!(id==='4'||posts.some(d=>d.id===id)))return
 demoEvents.set(kind+id,{kind,id,date:new Date().toISOString().slice(0,10),count:1,country:''})
}
function demoReport(){
 const rows=[...demoEvents.values()]
 for(let i=0;i<90;i++){
  const date=new Date(Date.now()-86400000*i).toISOString().slice(0,10)
  const n=65+(i*53+23)%90
  for(const [kind,factor] of Object.entries({visit:.32,impression:1,open:.43,save:.11,follow:.05,click:.07})){
   rows.push({date,id:'4',kind,count:Math.floor(n*factor),country:['USA','Canada','France','Japan'][i%4]})
  }
 }
 return Promise.resolve(rows)
}
function changeView(designer){
 assetSection="browse";designerView=designer
 me=designer?demoProfile:null
 for(const d of posts)d.mine=designer
 demoSocial.refresh()
 for(const b of document.querySelectorAll('#demoBar button'))b.setAttribute('aria-pressed',String((b.id==='creator')===designer))
 $('demoHint').textContent=designer?'Customize your free storefront or upload a design. Changes reset on refresh.':'Save a piece or follow Riot Supply, then open Designer to see the impact.'
}
function beginDemo(){
 const stories=['I draw gothic lettering and skeletons for washed cotton tees in Berlin.','My linework starts with a brush and blue ink in Kyoto.','I screen print thorn motifs by hand on heavyweight fleece in London.','I embroider wildflowers from the trails around Portland.']
 const popular={0:[7,17],17:[12,25],2:[8,11],3:[2,3]}
 posts=[{...samples.splice(samples.findIndex(d=>d.id==='4'),1)[0],...demoProfile,demo:false,score:10,reach:19}]
 for(const d of samples){
  const {bio,available}=d.artist===demoProfile.artist?demoProfile:{bio:stories[d.artist],available:d.artist%2===0}
  const [score=0,reach=0]=popular[d.id]||[]
  Object.assign(d,{bio,available,score,reach})
 }
 profiles=[demoProfile]
 const bar=document.createElement('aside')
 bar.id='demoBar'
 bar.innerHTML='<div class="wrap row"><small>Prototype</small><div class="row"><button id="visitor">Visitor</button><button id="creator">Designer</button></div><span id="demoHint"></span><a href="./">Exit ↗</a></div>'
 document.body.prepend(bar)
 function switchTo(designer){
  changeView(designer)
  location.hash=designer?'studio':'explore'
  route()
 }
 $('visitor').onclick=()=>switchTo(false)
 $('creator').onclick=()=>switchTo(true)
 demoSocial.begin()
 changeView(location.hash==='#studio')
}
function demoRequest(method,body,path){
 if(method==='GET')beginDemo()
 else if(!designerView)throw Error('Switch to Designer first.')
 else if(path==='/api/profile'){
  for(const k of ['link',...socialKeys])if(body[k]&&new URL(body[k]).protocol!=='https:')throw Error('Use HTTPS links.')
  if(!body.name.trim())throw Error('Enter a label name.')
  Object.assign(demoProfile,body,{available:!!body.available})
  posts=posts.map(d=>({...d,...demoProfile}))
  for(const d of samples)if(d.artist===demoProfile.artist)Object.assign(d,demoProfile)
 }else if(method==='DELETE'){
  posts=posts.filter(d=>d.id!==body.id)
  demoSocial.forget(body.id)
 }else{
  const {photos,...fields}=body
  if(!photos.every(photo=>/^data:image\/(png|jpeg|webp);base64,/.test(photo)))throw Error('Choose a JPG, PNG or WebP file.')
  posts.unshift({...fields,...demoProfile,id:crypto.randomUUID(),image:photos[0],images:photos,mine:true})
 }
 online=true
 slide=0
 spotlight()
}

