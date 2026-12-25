// The account page: one line per setting. Edit opens that line in place and leaves the rest alone.
const countryCodes='AF AL DZ AS AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR VG BN BG BF BI KH CM CA CV BQ KY CF TD CL CN CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FO FK FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF KP MK MP NO OM PK PW PS PA PG PY PE PH PL PT PR QA RE RO RU RW WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA KR SS ES LK BL SH KN LC MF PM VC SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TC TV UG UA AE GB US VI UY UZ VU VA VE VN WF XK YE ZM ZW'
// "USA" is how the sample labels write it, so the country filter keeps one entry for it.
const countryNames=(()=>{
 const name=new Intl.DisplayNames('en',{type:'region'})
 return countryCodes.split(' ').map(code=>code==='US'?'USA':name.of(code)).sort((a,b)=>a.localeCompare(b,'en'))
})()
// What this browser kept for the person goes as well. The way home loads STAK afresh, without anything still in memory.
function showDeleted(){
 for(const key of Object.keys(preferences))if(key.startsWith('stak'))delete preferences[key]
 mockupSite.forget(true)
 $('heading').innerHTML='<section class="accountPage"><h1 class="pageHeading" tabindex="-1">Your account is deleted</h1><p>Your profile, your designs and everything else you did on STAK are gone. You are welcome back any time with a new account.</p><div class="row"><button class="primary" id="startOver">Go to the home page</button></div></section>'
 $('startOver').onclick=()=>location.assign('/')
 $('heading').querySelector('h1').focus()
}
function showAccount(){
 const heading=$('heading')
 if(!account.email){
  heading.innerHTML=`<section class="accountPage"><h1 class="pageHeading">Your account</h1>
  <p>${prototypeMode?'Switch to Designer above to see the account page.':account.enabled?'Log in to see and change your details.':'Accounts are not available right now.'}</p>
  ${!prototypeMode&&account.enabled?'<div class="row"><button class="primary" id="accountLogin">Log in</button><button class="outline" id="accountSignup">Create account</button></div>':''}</section>`
  if($('accountLogin')){
   const back={reason:'to see your account'}
   $('accountLogin').onclick=()=>openAccount(false,back)
   $('accountSignup').onclick=()=>openAccount(true,back)
  }
  return
 }
 const place=key=>(me?me[key]:account[key])||''
 const shared=me?'Shown on your public profile':'Never shown publicly'
 const changed=account.passwordChanged&&new Date(account.passwordChanged).toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric'})
 const text=(name,label,value,max,complete)=>`<label><span class="srOnly">${label}</span><input name="${name}" value="${esc(value)}" maxlength="${max}" autocomplete="${complete}"></label>`
 const secret=(name,label,complete,rule='')=>`<label>${label}<span class="secret"><input type="password" name="${name}" required maxlength="200" autocomplete="${complete}" ${rule}><button type="button" data-peek aria-label="Show ${label.toLowerCase()}">Show</button></span></label>`
 const current=place('country')
 const works=posts.filter(d=>d.mine).length
 const settings={
  name:{label:'Full name',value:account.name,note:'Never shown publicly',form:text('name','Full name',account.name||'',100,'name')},
  country:{label:'Country',value:current,note:shared,form:`<label><span class="srOnly">Country</span><select name="country" autocomplete="country-name"><option value="">Not set</option>${[...(current&&!countryNames.includes(current)?[current]:[]),...countryNames].map(c=>`<option value="${esc(c)}" ${c===current?'selected':''}>${esc(c)}</option>`).join('')}</select></label>`},
  city:{label:'City',value:place('city'),note:shared,form:text('city','City',place('city'),60,'address-level2')},
  email:{label:'Email',value:account.email,note:'You log in with this',action:'email',save:'Change email',done:'Email changed. Use it the next time you log in.',
   form:`<label>New email<input type="email" name="email" required maxlength="254" autocomplete="email"></label>${secret('password','Current password','current-password')}`},
  password:{label:'Password',value:'••••••••••',note:changed?'Changed on '+changed:'At least 10 characters',action:'password',save:'Change password',
   form:`<input type="email" autocomplete="username" value="${esc(account.email)}" hidden>${secret('password','Current password','current-password')}${secret('newPassword','New password','new-password','minlength="10" aria-describedby="passwordHint"')}<p id="passwordHint">Use at least 10 characters. Your other devices will be logged out.</p>`},
  delete:{label:'Your account',note:'Removes your profile, your designs and everything else you did on STAK.',button:'Delete',action:'delete',save:'Delete account',after:showDeleted,
   form:`<p>This deletes for good:</p><ul class="goneList"><li>${works?'Your profile and '+(works===1?'your design':'your '+works+' designs')+', with their pictures':'Your profile and picture'}</li><li>Your Design Studio projects and their artwork</li><li>Your comments, likes, ratings, moodboards and shortlists</li><li>Your briefs with their applications</li><li>The applications and collaboration requests you sent</li></ul><p>Nobody can bring it back, so save copies of your pictures first.</p>${secret('password','Current password','current-password')}`}
 }
 const line=key=>{
  const {label,value,note,button}=settings[key]
  if(button)return `<div class="accountRow" data-setting="${key}"><h3>${label}</h3><div class="settingValue"><p>${note}</p></div><button class="outline" data-edit aria-label="${button} ${label.toLowerCase()}">${button}</button></div>`
  return `<div class="accountRow" data-setting="${key}"><h3>${label}</h3><div class="settingValue"><strong class="${value?'':'unset'}">${esc(value||'Not added yet')}</strong><p>${note}</p></div><button class="outline" data-edit aria-label="${value?'Edit':'Add'} ${label.toLowerCase()}">${value?'Edit':'Add'}</button></div>`
 }
 const group=(title,about,body)=>`<section class="accountGroup"><div><h2>${title}</h2><p>${about}</p></div><div>${body}</div></section>`
 heading.innerHTML=`<div class="accountPage"><h1 class="pageHeading">Your account</h1>
 ${group('Personal info','Who you are and where you are based.',`<div class="accountRow" data-setting="picture"></div>`+line('name')+line('country')+line('city'))}
 ${group('Login','What you use to get into STAK.',line('email')+line('password'))}
 ${group('Designer profile','The page other people see.',`<div class="accountRow"><h3>Profile</h3><div class="settingValue"><strong class="${me?'':'unset'}">${esc(me?.name||'Not created yet')}</strong><p>Label name, story, links and availability</p></div><button class="outline" id="accountProfile" aria-label="${me?'Edit':'Create'} designer profile">${me?'Edit':'Create'}</button></div>`)}
 ${group('Log out','Your designs and moodboards stay saved.',`<div class="accountRow"><h3>This device</h3><div class="settingValue"><p>You will need your password to come back.</p></div><button class="outline" id="logout">Log out</button></div>
 <div class="accountRow"><h3>Other devices</h3><div class="settingValue"><p>Use this if you logged in on a device you no longer have.</p></div><button class="outline" id="logoutOthers" aria-label="Log out other devices">Log out</button></div>`)}
 ${group('Delete account','This can’t be undone.',line('delete'))}</div>`
 const row=key=>heading.querySelector(`[data-setting=${key}]`)
 function close(key,focus=true){
  if(key==='picture')return showPicture(focus)
  const old=row(key)
  old.outerHTML=line(key)
  row(key).querySelector('[data-edit]').onclick=()=>open(key)
  if(focus)row(key).querySelector('[data-edit]').focus({preventScroll:true})
 }
 function open(key){
  const other=heading.querySelector('.accountRow.editing')
  if(other)close(other.dataset.setting,false)
  const item=settings[key],area=row(key)
  area.classList.add('editing')
  area.innerHTML=`<h3>${item.label}</h3><form>${item.form}<p role="alert" class="problem"></p><div class="row"><button class="primary">${item.save||'Save'}</button><button type="button" class="outline" data-cancel>Cancel</button></div></form>`
  const form=area.querySelector('form')
  form.querySelector('input:not([hidden]),select').focus()
  area.querySelector('[data-cancel]').onclick=()=>close(key)
  form.onkeydown=e=>{if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();close(key)}}
  for(const button of form.querySelectorAll('[data-peek]'))button.onclick=()=>{
   const input=button.previousElementSibling,show=input.type==='password'
   input.type=show?'text':'password'
   button.textContent=show?'Hide':'Show'
   button.setAttribute('aria-label',button.textContent+' '+(input.name==='newPassword'?'new password':'current password'))
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   const button=form.querySelector('.primary'),problem=form.querySelector('.problem')
   button.disabled=true
   problem.textContent=''
   try{
    await accountAction({action:item.action||'details',...Object.fromEntries(new FormData(form))})
    if(item.after)return item.after()
    if(routeKey()!=='account')return
    showAccount()
    row(key).querySelector('[data-edit]').focus({preventScroll:true})
    toast(item.done||item.label+(item.action?' changed. Your other devices are logged out.':' saved.'))
   }catch(err){problem.textContent=unreachable(err)}
   finally{button.disabled=false}
  }
 }
 const unreachable=err=>err instanceof TypeError?'Could not reach STAK. Check your connection and try again.':err.message
 // The picture opens the file picker straight away, then a square to place it in.
 function showPicture(focus){
  const area=row('picture')
  area.classList.remove('editing')
  area.innerHTML=`<h3>Picture</h3><div class="settingValue pictureValue">${portrait({picture:account.picture,name:me?.name||account.name||account.email})}<p>Shown on your profile, designs and comments. JPG, PNG or WebP.</p></div>
  <div class="pictureActs"><label class="outline">${account.picture?'Change':'Add'}<input type="file" id="pictureFile" class="srOnly" accept="image/jpeg,image/png,image/webp" aria-label="${account.picture?'Change':'Add'} profile picture"></label>${account.picture?'<button class="outline" id="pictureRemove" aria-label="Remove profile picture">Remove</button>':''}</div>`
  const input=$('pictureFile')
  if(focus)input.focus({preventScroll:true})
  input.onchange=async()=>{
   const file=input.files[0]
   input.value=''
   if(!file)return
   if(!['image/jpeg','image/png','image/webp'].includes(file.type))return toast('Choose a JPG, PNG or WebP picture.')
   try{placePicture(await createImageBitmap(file))}
   catch{toast('This picture could not be read. Try another one.')}
  }
  if($('pictureRemove'))$('pictureRemove').onclick=e=>leave(e.currentTarget,{action:'picture',photo:null},()=>{showAccount();$('pictureFile').focus({preventScroll:true});toast('Picture removed.')})
 }
 function placePicture(bitmap){
  const other=heading.querySelector('.accountRow.editing')
  if(other)close(other.dataset.setting,false)
  const area=row('picture'),size=512
  area.classList.add('editing')
  area.innerHTML=`<h3>Picture</h3><form><canvas class="pictureCrop" width="${size}" height="${size}" tabindex="0" role="img" aria-label="Your picture. Drag it or use the arrow keys to move it."></canvas>
  <p>Drag the picture to place it.</p><label>Zoom<input type="range" id="pictureZoom" min="1" max="4" step="0.01" value="1"></label>
  <p role="alert" class="problem"></p><div class="row"><button class="primary">Save picture</button><button type="button" class="outline" data-cancel>Cancel</button></div></form>`
  const canvas=area.querySelector('canvas'),pen=canvas.getContext('2d'),zoom=$('pictureZoom'),form=area.querySelector('form')
  // The point of the picture that sits in the middle, from 0 to 1.
  let x=.5,y=.5
  const scale=()=>size/Math.min(bitmap.width,bitmap.height)*zoom.value
  function draw(){
   const w=bitmap.width*scale(),h=bitmap.height*scale()
   x=Math.min(1-size/2/w,Math.max(size/2/w,x))
   y=Math.min(1-size/2/h,Math.max(size/2/h,y))
   pen.fillStyle='#f5f5f7'
   pen.fillRect(0,0,size,size)
   pen.drawImage(bitmap,size/2-x*w,size/2-y*h,w,h)
  }
  const move=(dx,dy)=>{x-=dx/(bitmap.width*scale());y-=dy/(bitmap.height*scale());draw()}
  zoom.oninput=draw
  let from
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);from=[e.clientX,e.clientY]}
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   const ratio=size/canvas.clientWidth
   move((e.clientX-from[0])*ratio,(e.clientY-from[1])*ratio)
   from=[e.clientX,e.clientY]
  }
  canvas.onkeydown=e=>{
   const step={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key]
   if(step){e.preventDefault();move(...step)}
  }
  area.querySelector('[data-cancel]').onclick=()=>close('picture')
  form.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close('picture')}}
  form.onsubmit=async e=>{
   e.preventDefault()
   const button=form.querySelector('.primary')
   button.disabled=true
   try{
    await accountAction({action:'picture',photo:canvas.toDataURL('image/jpeg',.92)})
    if(routeKey()!=='account')return
    showAccount()
    $('pictureFile').focus({preventScroll:true})
    toast('Picture saved.')
   }catch(err){form.querySelector('.problem').textContent=unreachable(err)}
   finally{button.disabled=false}
  }
  draw()
  form.querySelector('.primary').focus({preventScroll:true})
  area.scrollIntoView({block:'nearest'})
 }
 for(const button of heading.querySelectorAll('[data-edit]'))button.onclick=()=>open(button.closest('.accountRow').dataset.setting)
 $('accountProfile').onclick=()=>editProfile()
 const leave=async(button,body,after)=>{
  button.disabled=true
  try{after(await accountAction(body))}
  catch(err){toast(unreachable(err))}
  finally{button.disabled=false}
 }
 $('logout').onclick=e=>leave(e.currentTarget,{action:'logout'},()=>{mockupSite.forget();location.hash='explore'})
 $('logoutOthers').onclick=e=>leave(e.currentTarget,{action:'logoutOthers'},({ended})=>toast(ended?'Logged out '+plural(ended,'other device')+'.':'You are not logged in anywhere else.'))
 showPicture()
}
