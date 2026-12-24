const prototypeMode=new URLSearchParams(location.search).has('prototype')
const preferences=prototypeMode?{}:localStorage
const demoProfile={
 artist:'4',name:'Riot Supply',city:'Los Angeles',country:'USA',available:true,
 bio:'I turn trackside photos and hand-painted pit signs into oversized prints. Afterburn started as a sketch on the back of a race ticket.',
 link:'',social:'',cover:'4'
}
const demoAccount={email:'hello@riotsupply.example',name:'',picture:'',passwordChanged:null}
let designerView=false
const demoEvents=new Map()
function demoTrack(kind,id){
 if(designerView||!(id===demoProfile.artist||storeWorks(demoProfile).some(d=>d.id===id)))return
 const date=new Date().toISOString().slice(0,10)
 demoEvents.set(date+kind+id,{kind,id,date,count:1,country:''})
}
function changeView(designer){
 assetSection="browse";designerView=designer
 me=designer?demoProfile:null
 for(const d of posts)d.mine=designer
 demoSocial.refresh()
 setAccount({enabled:true,email:null,...(designer&&demoAccount)})
 for(const b of document.querySelectorAll('#demoBar button'))b.setAttribute('aria-pressed',String((b.id==='creator')===designer))
 $('demoHint').textContent=designer?'Customize your free storefront or upload a design. Changes reset on refresh.':'Save a piece or follow Riot Supply, then open Designer to see the impact.'
}
function beginDemo(){
 const stories=['I draw gothic lettering and skeletons for washed cotton tees in Berlin.','My linework starts with a brush and blue ink in Kyoto.','I screen print thorn motifs by hand on heavyweight fleece in London.','I embroider wildflowers from the trails around Portland.']
 posts=[{...samples.splice(samples.findIndex(d=>d.id==='4'),1)[0],...demoProfile,demo:false}]
 for(const d of samples){
  const {bio,available}=d.artist===demoProfile.artist?demoProfile:{bio:stories[d.artist],available:d.artist%2===0}
  Object.assign(d,{bio,available})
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
// The account page works in the preview too. It never keeps a password.
function demoAccountAction({action,name,email,newPassword,photo,...changes}){
 if(action==='logout'){changeView(false);return {}}
 if(action==='details'){
  if(name!==undefined)demoAccount.name=name.trim()
  else demoRequest('POST',{...demoProfile,...changes},'/api/profile')
 }
 if(action==='picture'){
  demoAccount.picture=photo||''
  demoRequest('POST',{...demoProfile,picture:demoAccount.picture},'/api/profile')
 }
 if(action==='email')demoAccount.email=email.trim().toLowerCase()
 if(action==='password'&&newPassword)demoAccount.passwordChanged=new Date().toISOString()
 setAccount({enabled:true,...demoAccount})
 return {ended:0}
}
async function demoWatermark(d,on){
 const originals=d.originals||designPhotos(d)
 const images=on?await Promise.all(originals.map(src=>markPicture(src,d.name))):originals
 Object.assign(d,{originals,images,image:images[0],watermark:on})
 spotlight()
}
function demoRequest(method,body,path){
 let marking
 if(method==='GET')beginDemo()
 else if(!designerView)throw Error('Switch to Designer first.')
 else if(path==='/api/profile'){
  if(body.link&&new URL(body.link).protocol!=='https:')throw Error('Use HTTPS links.')
  const address=body.address===undefined?'':cleanAddress(body.address),problem=address&&address!==addressBook.current.get('4')&&(addressProblem(address)||addressBook.owners.has(address)&&addressBook.find(address)!=='4'&&'The address /'+address+' is taken. Choose another one.')
  if(problem)throw Error(problem)
  if(!body.name.trim())throw Error('Enter a label name.')
  if(address)addressBook.set('4',address)
  Object.assign(demoProfile,body,{available:!!body.available})
  posts=posts.map(d=>({...d,...demoProfile}))
  for(const d of samples)if(d.artist===demoProfile.artist)Object.assign(d,demoProfile)
 }else if(method==='PATCH')return demoWatermark(posts.find(d=>d.id===body.id),body.watermark)
 else if(method==='DELETE'){
  posts=posts.filter(d=>d.id!==body.id)
  demoSocial.forget(body.id)
 }else{
  const {photos,...fields}=body
  if(!photos.every(photo=>/^data:image\/(png|jpeg|webp);base64,/.test(photo)))throw Error('Choose a JPG, PNG or WebP file.')
  const made={...fields,watermark:false,created:Date.now(),...demoProfile,id:crypto.randomUUID(),image:photos[0],images:photos,mine:true}
  posts.unshift(made)
  if(fields.watermark)marking=demoWatermark(made,true)
 }
 online=true
 slide=0
 spotlight()
 return marking
}

