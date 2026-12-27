// The Share window of a profile: its short address, and a picture sized for Instagram Stories.
const profileAddress=p=>addressBook.current.get(p.artist)||'designers/'+p.artist
const siteOrigin=()=>document.documentElement.dataset.origin||location.origin
// While STAK runs on one computer, its address means nothing on a picture that other people see.
const publicSite=()=>!prototypeMode&&new URL(siteOrigin()).protocol==='https:'
function profileLink(p){
 return prototypeMode?location.href.split('#')[0]+'#artist/'+p.artist:siteOrigin()+'/'+profileAddress(p)
}
const storySize=[1080,1920]
function loadPicture(src){
 return new Promise((done,fail)=>{
  const img=new Image()
  img.onload=()=>done(img)
  img.onerror=()=>fail(Error('picture'))
  img.src=src
 })
}
// Instagram covers the top 250 and bottom 340 pixels with its own buttons, so everything that matters stays between them.
async function drawStory(canvas,p,works){
 const [width,height]=storySize,pen=canvas.getContext('2d')
 const paint=getComputedStyle(document.documentElement),color=name=>paint.getPropertyValue('--'+name).trim()
 const shown=works.filter(d=>!d.hidden),design=shown.find(d=>d.id===p.cover)||shown[0]
 const [picture]=await Promise.all([
  design?loadPicture(design.image).catch(()=>null):null,
  document.fonts.load('100px "STAK Display"'),document.fonts.load('600 40px Archivo')
 ])
 canvas.width=width
 canvas.height=height
 pen.fillStyle=color('coal')
 pen.fillRect(0,0,width,height)
 const middle=width/2
 const fit=(text,font,size,room,least)=>{
  do pen.font=font(size)
  while(pen.measureText(text).width>room&&(size-=2)>=least)
  return size
 }
 const display=size=>size+'px "STAK Display",Impact,sans-serif',plain=size=>'600 '+size+'px Archivo,Arial,sans-serif'
 pen.textAlign='center'
 pen.textBaseline='alphabetic'
 // STAK's mark and name.
 pen.fillStyle=color('white')
 pen.font=display(64)
 const word=pen.measureText('STAK').width,start=middle-(word+84)/2
 pen.save()
 pen.translate(start,266)
 pen.scale(1.8,1.8)
 pen.fill(new Path2D('M8 1H36L31 9H3ZM5 12H33L28 20H0ZM8 23H36L31 31H3Z'))
 pen.restore()
 pen.textAlign='left'
 pen.fillText('STAK',start+84,317)
 pen.textAlign='center'
 // The whole design, never cropped, with the site's cut corners.
 const top=370,room=[920,800]
 if(picture){
  const scale=Math.min(room[0]/picture.naturalWidth,room[1]/picture.naturalHeight)
  const w=picture.naturalWidth*scale,h=picture.naturalHeight*scale,x=middle-w/2,y=top+(room[1]-h)/2,cut=44
  pen.save()
  pen.beginPath()
  for(const [px,py] of [[x+cut,y],[x+w,y],[x+w,y+h-cut],[x+w-cut,y+h],[x,y+h],[x,y+cut]])pen.lineTo(px,py)
  pen.clip()
  pen.fillStyle=color('white')
  pen.fillRect(x,y,w,h)
  pen.drawImage(picture,x,y,w,h)
  pen.restore()
 }
 const name=p.name.toUpperCase(),size=fit(name,display,150,940,44)
 const nameLine=picture?1320:840
 pen.fillStyle=color('white')
 pen.fillText(name,middle,nameLine,940)
 const place=[...new Set([p.city,p.city?.includes(p.country)?'':p.country])].filter(Boolean).join(', ')
 pen.fillStyle=color('steel')
 fit(place,plain,40,940,24)
 if(place)pen.fillText(place,middle,nameLine+64,940)
 // The address, in the shape of a main button.
 const address=(publicSite()?new URL(siteOrigin()).host:'STAK')+' / '+profileAddress(p)
 const label=publicSite()?address.replaceAll(' ',''):address
 fit(label,plain,48,820,26)
 const wide=Math.min(940,pen.measureText(label).width+110),left=middle-wide/2,line=nameLine+112
 pen.fillStyle=color('blue')
 pen.beginPath()
 for(const [px,py] of [[left+22,line],[left+wide,line],[left+wide,line+82],[left+wide-22,line+104],[left,line+104],[left,line+22]])pen.lineTo(px,py)
 pen.fill()
 pen.fillStyle=color('white')
 pen.textBaseline='middle'
 pen.fillText(label,middle,line+55,820)
 return !design||!!picture
}
function shareProfile(p,works){
 const link=profileLink(p)
 openSheet('Share '+(p.mine?'your page':esc(p.name)),`<div class="shareProfile"><canvas width="${storySize[0]}" height="${storySize[1]}" role="img" aria-label="Picture for Instagram Stories with ${esc(p.name)}, a design and the address of this page"></canvas>
 <div><h3>Link</h3><p class="shareLink">${esc(link.replace(/^https?:\/\//,''))}</p><div class="row"><button class="primary" id="copyProfile">Copy link</button>${p.mine?'<button class="outline" id="changeAddress">Change address</button>':''}</div>
 <h3>Picture for Instagram Stories</h3><p>Add it to your story, then paste the link with Instagram’s link sticker so people can tap it.</p>
 <div class="row"><button class="primary" id="saveStory" disabled>Save picture</button><button class="outline" id="sendStory" hidden>Send to an app</button></div><p role="status" id="shareStatus"></p></div></div>`)
 const canvas=modal.querySelector('canvas'),status=$('shareStatus')
 $('copyProfile').onclick=async()=>{
  try{await navigator.clipboard.writeText(link);$('copyProfile').textContent='Copied'}
  catch{prompt('Profile link',link)}
 }
 if($('changeAddress'))$('changeAddress').onclick=()=>{modal.close();editProfile();modal.querySelector('[name=address]')?.focus()}
 const made=drawStory(canvas,p,works).then(whole=>{if(!whole)status.textContent='The design could not be loaded, so the picture shows only the name.'})
 offerStory(canvas,made,'STAK-'+profileAddress(p).replace(/\W+/g,'-')+'-story.png')
}
// The buttons under a finished picture. "made" ends when the canvas is drawn.
function offerStory(canvas,made,file){
 const status=$('shareStatus')
 made.then(()=>new Promise(done=>canvas.toBlob(done,'image/png'))).then(blob=>{
  if(!canvas.isConnected)return
  if(!blob)throw Error('empty')
  const save=$('saveStory'),send=$('sendStory')
  save.disabled=false
  save.onclick=()=>{
   const a=document.createElement('a'),url=URL.createObjectURL(blob)
   a.href=url
   a.download=file
   document.body.append(a)
   a.click()
   a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
   status.textContent='Saved to your downloads.'
  }
  // Phones can hand the picture straight to Instagram.
  const files=[new File([blob],file,{type:'image/png'})]
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files})){
   send.hidden=false
   send.onclick=()=>navigator.share({files}).catch(err=>{if(err.name!=='AbortError')status.textContent='Could not open the share menu. Save the picture instead.'})
  }
 }).catch(()=>{status.textContent='Could not make the picture. Close this window and try again.'})
}
