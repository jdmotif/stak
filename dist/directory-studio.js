// My Studio: what the directory shows about a designer, with their own card next to it.
// Name, address, place and story come from the profile, so they are typed only once.
let cardDraft=null
const cardFields=()=>Object.fromEntries(talent.settingKeys.map(key=>[key,Array.isArray(me[key])?[...me[key]]:me[key]??(['remote','commissions','collabs'].includes(key)?false:key==='maker'?'':[])]))
function studioCard(){
 return `<section class="cardStudio" aria-labelledby="cardStudioTitle"><div class="cardStudioTop"><h2 id="cardStudioTitle">Directory card</h2><p>This is how brands find you in the designer directory. Everything here is public.</p></div>
 <div class="cardStudioBody"><form id="cardForm"></form><div class="cardPreview"><h3>Your card</h3><div id="cardPreview" inert></div><p id="cardAdvice"></p></div></div></section>`
}
function mountStudioCard(){
 const form=$('cardForm')
 if(!form)return
 const T=talent,owner=me.artist,works=storeWorks(me)
 if(cardDraft?.owner!==owner)cardDraft={owner,dirty:false,values:cardFields()}
 // Without unsaved changes the form follows what is stored.
 if(!cardDraft.dirty)cardDraft.values=cardFields()
 const v=cardDraft.values
 v.featured=v.featured.filter(id=>works.some(d=>d.id===id))
 const kinds={styles:['Creative specialties','Up to five. The first three show on your card.'],garments:['Apparel you design for',''],services:['Services you offer','']}
 const yes={commissions:'Accepting commissions',collabs:'Open to collaborations',remote:'Work remotely, worldwide'}
 const chips=key=>`<fieldset><legend>${kinds[key][0]}</legend>${kinds[key][1]?`<p>${kinds[key][1]}</p>`:''}<div>${T[key].map(name=>{const at=v[key].indexOf(name);return `<button type="button" class="pick" data-set="${key}" data-value="${esc(name)}" aria-pressed="${at>=0}">${key==='styles'&&at>=0?`<small>${at+1}</small>`:''}${esc(name)}</button>`}).join('')}</div></fieldset>`
 function draw(focus){
  form.innerHTML=`<div class="cardIdentity">${portrait(me)}<div><strong>${esc(me.name)}</strong><p>${[profileAddress(me)?'@'+profileAddress(me):'',me.city,me.country].filter(Boolean).map(esc).join(' · ')}</p></div><div class="row"><button type="button" class="outline" id="cardProfile">Edit name, place and story</button>${account.email?'<a class="outline" href="#account">Change picture</a>':''}</div></div>
  ${chips('styles')}${chips('garments')}${chips('services')}
  <fieldset><legend>How you work</legend><div>${Object.entries(yes).map(([key,name])=>`<button type="button" class="pick" data-flag="${key}" aria-pressed="${v[key]}">${name}</button>`).join('')}</div>
  <label class="cardMaker">Who is behind the page<select name="maker"><option value="">Not shown</option>${Object.entries(T.makers).map(([key,name])=>`<option value="${key}" ${v.maker===key?'selected':''}>${name}</option>`).join('')}</select></label></fieldset>
  <fieldset><legend>Designs on your card</legend><p>${works.length?'Choose up to four and put them in order. The first one is the large picture. Without a choice, your newest work shows.':'Upload a design first. Your card shows up in the directory once you have one.'}</p>
  ${v.featured.length?`<ol class="cardOrder">${v.featured.map((id,i)=>{const d=works.find(w=>w.id===id);return `<li draggable="true" data-place="${i}">${talentPicture(d,360,d.title)}<div><button type="button" class="iconOnly" data-move="${i}" data-by="-1" ${i?'':'disabled'} aria-label="Move ${esc(d.title)} forward">${icon('M19 12H5M11 6L5 12L11 18')}</button><button type="button" class="iconOnly" data-move="${i}" data-by="1" ${i<v.featured.length-1?'':'disabled'} aria-label="Move ${esc(d.title)} back">${glyph('go')}</button></div></li>`}).join('')}</ol>`:''}
  ${works.length?`<div class="cardWorks">${works.map(d=>{const at=v.featured.indexOf(d.id);return `<button type="button" data-work="${d.id}" aria-pressed="${at>=0}" aria-label="${esc(d.title)}${at>=0?', number '+(at+1)+' on your card':''}">${talentPicture(d,360,'')}${at>=0?`<b>${at+1}</b>`:''}</button>`}).join('')}</div>`:''}</fieldset>
  <div class="cardSave"><button class="primary" ${cardDraft.dirty&&online?'':'disabled'}>Save card</button><p role="status" id="cardStatus">${cardDraft.dirty?'You have changes that are not saved yet.':''}</p></div>`
  $('cardProfile').onclick=()=>editProfile()
  form.elements.maker.onchange=e=>{v.maker=e.target.value;changed('[name=maker]')}
  const record=T.records({profiles:[{...me,...v}],designs:works,isSample:()=>false,stateOf:workState,addressOf:()=>profileAddress(me)})[0]
  $('cardPreview').innerHTML=record?talentCard(record,{still:true}):''
  const missing=[[!me.bio,'a short story'],[!me.city&&!me.country,'your city or country'],[!me.picture,'a picture'],[!v.styles.length,'your specialties'],[!v.services.length,'your services'],[!availabilityOf(me),'your availability'],[works.length<3,'at least three designs']].filter(([gone])=>gone).map(([,name])=>name)
  $('cardAdvice').textContent=missing.length?'Still missing: '+missing.join(', ')+'. Complete cards come up earlier under Recommended.':'Your card is complete.'
  if(focus)form.querySelector(focus)?.focus({preventScroll:true})
 }
 function changed(focus,note){
  cardDraft.dirty=JSON.stringify(v)!==JSON.stringify({...cardFields(),featured:cardFields().featured.filter(id=>works.some(d=>d.id===id))})
  draw(focus)
  if(note)$('cardStatus').textContent=note
 }
 const limited=(list,value,most,word)=>{
  const at=list.indexOf(value)
  if(at>=0)list.splice(at,1)
  else if(list.length<most)list.push(value)
  else return 'You can choose up to '+most+' '+word+'. Take one off first.'
 }
 form.onclick=e=>{
  const at=mark=>e.target.closest('['+mark+']'),set=at('data-set'),flag=at('data-flag'),work=at('data-work'),move=at('data-move')
  if(set){const {set:key,value}=set.dataset;changed(`[data-set="${key}"][data-value="${value}"]`,limited(v[key],value,T.limits[key],'specialties'))}
  else if(flag){v[flag.dataset.flag]=!v[flag.dataset.flag];changed(`[data-flag="${flag.dataset.flag}"]`)}
  else if(work)changed(`[data-work="${work.dataset.work}"]`,limited(v.featured,work.dataset.work,T.limits.featured,'designs'))
  else if(move){
   const from=Number(move.dataset.move),to=from+Number(move.dataset.by)
   ;[v.featured[from],v.featured[to]]=[v.featured[to],v.featured[from]]
   changed(`[data-move="${to}"][data-by="${move.dataset.by}"]:not(:disabled),[data-move="${to}"]:not(:disabled)`)
  }
 }
 let held=null
 form.ondragstart=e=>{const li=e.target.closest('[data-place]');if(li){held=Number(li.dataset.place);e.dataTransfer.effectAllowed='move'}}
 form.ondragover=e=>{if(held!==null&&e.target.closest('[data-place]'))e.preventDefault()}
 form.ondragend=()=>{held=null}
 form.ondrop=e=>{
  const li=e.target.closest('[data-place]')
  if(held===null||!li)return
  e.preventDefault()
  v.featured.splice(Number(li.dataset.place),0,...v.featured.splice(held,1))
  held=null
  changed()
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(needsAccount('to change your directory card',()=>{}))return
  const button=form.querySelector('.primary')
  button.disabled=true
  try{
   await api('PATCH',{...v},'/api/profile')
   cardDraft.dirty=false
   cardDraft.values=cardFields()
   mountStudioCard()
   $('cardStatus').textContent='Saved. The directory shows your new card.'
  }catch(err){$('cardStatus').textContent=err.message;button.disabled=false}
 }
 draw()
}
