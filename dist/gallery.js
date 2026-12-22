// Every photo of a design: choosing them for upload, the gallery on its page and the full-screen viewer.
const photoLimit={count:8,each:8000000,total:30000000}
const campaignPhotos={'0':['/void-editorial.webp'],'4':['/race-day.webp','/afterburn.webp']}
function designPhotos(d){
 if(d.images?.length)return d.images
 return [...(campaignPhotos[d.id]||[]),portraitFor(d.id),d.image].filter(Boolean)
}
function photoPicker(input,list,message){
 let picks=[]
 function add(files){
  message.textContent=''
  for(const file of files){
   const total=picks.reduce((n,p)=>n+p.file.size,file.size)
   if(!['image/jpeg','image/png','image/webp'].includes(file.type))message.textContent='“'+file.name+'” is not a JPG, PNG or WebP image.'
   else if(file.size>photoLimit.each)message.textContent='“'+file.name+'” is over 8 MB.'
   else if(picks.length===photoLimit.count)message.textContent='You can add up to '+photoLimit.count+' images per design.'
   else if(total>photoLimit.total)message.textContent='Keep the images under 30 MB in total.'
   else picks.push({file,url:URL.createObjectURL(file)})
  }
  draw()
 }
 function draw(){
  list.innerHTML=picks.map((p,i)=>`<li><button type="button" data-cover="${i}" aria-label="${i?'Use image '+(i+1)+' as the cover':'Cover image'}" ${i?'':'disabled'}><img src="${p.url}" alt=""><span>${i?'Make cover':'Cover'}</span></button><button type="button" class="drop" data-drop="${i}" aria-label="Remove image ${i+1}">×</button></li>`).join('')
 }
 input.onchange=()=>{
  add(input.files)
  input.value=''
 }
 list.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.dataset.drop){
   const [gone]=picks.splice(Number(button.dataset.drop),1)
   URL.revokeObjectURL(gone.url)
  }else picks.unshift(...picks.splice(Number(button.dataset.cover),1))
  draw()
  ;(list.querySelector('button:enabled')||input).focus()
 }
 modal.addEventListener('close',()=>picks.forEach(p=>URL.revokeObjectURL(p.url)),{once:true})
 return {
  read(){
   if(!picks.length)throw Error('Add at least one image.')
   return Promise.all(picks.map(({file})=>new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(Error('Could not read “'+file.name+'”.'))
    reader.readAsDataURL(file)
   })))
  }
 }
}
function photoGallery(d,photos){
 // The cover leads. The rest fill rows of two or three, so no row is left with a gap.
 const rows=[[0]]
 for(let i=1;i<photos.length;){
  const left=photos.length-i
  const size=left===2||left===4?2:Math.min(3,left)
  rows.push(Array.from({length:size},()=>i++))
 }
 const expand=icon('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15')
 return '<div class="photos">'+rows.map(row=>'<div class="photoRow">'+row.map(i=>`<button data-photo="${i}" aria-label="Enlarge image ${i+1} of ${photos.length}"><img class="backdrop" src="${esc(photos[i])}" alt=""><img src="${esc(photos[i])}" alt="${esc(d.title)} by ${esc(d.name)}, image ${i+1}">${i?'':'<span>'+expand+(photos.length>1?photos.length+' images':'')+'</span>'}</button>`).join('')+'</div>').join('')+'</div>'
}
function mountGallery(d,photos){
 for(const button of document.querySelectorAll('[data-photo]')){
  const img=button.querySelector('img:not(.backdrop)')
  const alone=button.parentElement.children.length===1
  // Tiles take the shape of their photo. One that fills a row alone stays landscape or square.
  const shape=()=>button.style.setProperty('--shape',Math.min(2.4,Math.max(alone?1:.5,img.naturalWidth/img.naturalHeight)))
  if(img.complete&&img.naturalWidth)shape()
  else img.onload=shape
  button.onclick=()=>viewPhotos(d,photos,Number(button.dataset.photo))
 }
}
function viewPhotos(d,photos,start){
 const many=photos.length>1
 modal.innerHTML=`<div class="viewer" role="group" aria-label="${esc(d.title)} images">
 <div class="reel" tabindex="-1">${photos.map((src,i)=>`<div><img src="${esc(src)}" alt="${esc(d.title)}, image ${i+1} of ${photos.length}"></div>`).join('')}</div>
 ${many?`<div class="strip">${photos.map((src,i)=>`<button data-go="${i}" aria-label="Show image ${i+1}"><img src="${esc(src)}" alt=""></button>`).join('')}</div>`:''}
 <div class="row">${many?'<button id="prev" class="outline" aria-label="Previous image">←</button><span id="photoCount" role="status"></span><button id="next" class="outline" aria-label="Next image">→</button>':''}<button id="dismiss" class="outline">Close</button></div></div>`
 const reel=modal.querySelector('.reel')
 let current=-1
 function mark(i){
  if(i===current)return
  current=i
  if(!many)return
  $('photoCount').textContent=(i+1)+' / '+photos.length
  modal.querySelectorAll('[data-go]').forEach((b,j)=>{
   b.setAttribute('aria-current',String(j===i))
   if(j===i)b.scrollIntoView({block:'nearest',inline:'nearest'})
  })
 }
 function go(i,behavior='smooth'){
  const next=(i+photos.length)%photos.length
  if(Math.abs(next-current)>1||matchMedia('(prefers-reduced-motion: reduce)').matches)behavior='instant'
  reel.scrollTo({left:next*reel.clientWidth,behavior})
  // Count from the target, so quick presses move one image each.
  goal=next
  mark(next)
 }
 let goal=start
 modal.showModal()
 go(start,'instant')
 reel.onscroll=()=>{
  const at=reel.scrollLeft/reel.clientWidth
  if(Math.abs(at-goal)<.02)goal=null
  if(goal===null)mark(Math.round(at))
 }
 // A swipe takes over from a scroll that a button started.
 reel.onpointerdown=reel.onwheel=()=>{goal=null}
 $('dismiss').onclick=()=>modal.close()
 const resized=()=>reel.scrollTo({left:current*reel.clientWidth,behavior:'instant'})
 const keys=e=>{
  const step={ArrowLeft:-1,ArrowRight:1}[e.key]
  if(!step||!many)return
  e.preventDefault()
  go(current+step)
 }
 window.addEventListener('resize',resized)
 modal.addEventListener('keydown',keys)
 modal.addEventListener('close',()=>{
  window.removeEventListener('resize',resized)
  modal.removeEventListener('keydown',keys)
 },{once:true})
 if(many){
  $('prev').onclick=()=>go(current-1)
  $('next').onclick=()=>go(current+1)
  modal.querySelector('.strip').onclick=e=>{
   const button=e.target.closest('[data-go]')
   if(button)go(Number(button.dataset.go))
  }
 }
 $('dismiss').focus()
}
