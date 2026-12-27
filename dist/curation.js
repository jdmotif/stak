// Discovery preferences are local to the visitor. The prototype uses an in-memory copy.
const curation=(()=>{
 const interests=new Set(JSON.parse(preferences.stakStyles||'[]'))

 const goals={inspire:'Get inspired',hire:'Hire a designer',work:'Find work'}
 let goal=Object.hasOwn(goals,preferences.stakGoal)?preferences.stakGoal:''
 const strip=document.createElement('section')
 strip.id='feedIntro'
 strip.hidden=true
 strip.setAttribute('aria-label','Personalize Explore')
 document.getElementById('campaignSpotlight').before(strip)
 const panel=document.createElement('dialog')
 panel.id='feedSetup'
 panel.setAttribute('aria-labelledby','feedTitle')
 document.body.append(panel)
 function jump(){
  const title=$('heading').querySelector('h2')
  title.tabIndex=-1
  title.focus({preventScroll:true})
  siteDepth.route(Math.max(0,title.getBoundingClientRect().top+scrollY-siteDepth.pad()-16))
 }
 function destination(){
  if(!goal||goal==='inspire')return ''
  const query=interests.size?'?style='+[...interests].map(value=>encodeURIComponent(talent.slug(talent.styleName(value)))).join(','):''
  return '<a class="outline" href="#'+(goal==='hire'?'designers':'briefs')+query+'">'+(goal==='hire'?'Find designers':'Browse briefs')+' →</a>'
 }
 function intro(){
  strip.hidden=$('hero').hidden||(!goal&&preferences.stakSkipIntro==='yes')
  if(strip.hidden)return
  strip.innerHTML='<div><strong>'+(goal?'Your STAK':'Make STAK yours')+'</strong><span>'+
   (goal?goals[goal]+(interests.size?' · '+esc([...interests].join(' / ')):''):'Choose your styles to get a personal design feed.')+'</span></div>'+
   (goal?destination()+'<button class="primary" data-jump>For you ↓</button>':'')+
   '<button class="'+(goal?'outline':'primary')+'" data-setup>'+(goal?'Edit preferences':'Personalize →')+'</button>'+
   (goal?'':'<button data-skip aria-label="Dismiss personalization">×</button>')
  strip.querySelector('[data-setup]').onclick=setup
  const skip=strip.querySelector('[data-skip]')
  if(skip)skip.onclick=()=>{preferences.stakSkipIntro='yes';strip.hidden=true}
  else strip.querySelector('[data-jump]').onclick=()=>{$('sort').selectedIndex=5;render();jump()}
 }
 function setup(){
  let choice=goal||'inspire'
  const picks=new Set(interests)
  const examples=new Map()
  for(const d of [...posts,...samples])if(d.style&&d.style!=='Other'&&!examples.has(d.style))examples.set(d.style,d)
  const values=[...new Set([...examples.keys(),...picks])].sort()
  panel.innerHTML='<small>EXPLORE / FOR YOU</small><h2 id="feedTitle">Make STAK yours</h2>'+
   '<fieldset><legend>What brings you here?</legend>'+Object.entries(goals).map(([id,name])=>'<button data-goal="'+id+'">'+name+'</button>').join('')+'</fieldset>'+
   '<fieldset><legend>Pick any styles you like</legend>'+values.map(value=>'<button data-style="'+esc(value)+'">'+(examples.has(value)?talentPicture(examples.get(value),360,''):'')+esc(value)+'</button>').join('')+'</fieldset>'+
   '<p>'+(prototypeMode?'These choices reset on refresh.':'These choices stay in this browser.')+' You can edit them in For you.</p>'+
   '<div class="feedActions"><button class="primary" data-apply>Show my feed →</button><button data-cancel>Cancel</button>'+(goal||interests.size?'<button data-clear>Reset preferences</button>':'')+'</div>'
  function sync(){
   for(const b of panel.querySelectorAll('[data-goal]'))b.setAttribute('aria-pressed',choice===b.dataset.goal)
   for(const b of panel.querySelectorAll('[data-style]'))b.setAttribute('aria-pressed',picks.has(b.dataset.style))
  }
  function apply(reset){
   goal=reset?'':choice
   interests.clear()
   if(!reset)for(const value of picks)interests.add(value)
   preferences.stakGoal=goal
   preferences.stakStyles=JSON.stringify([...interests])
   preferences.stakSkipIntro=''
   panel.close()
   $('sort').selectedIndex=reset?0:5
   render()
   jump()
  }
  panel.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const {style,goal}=b.dataset
   if(goal)choice=goal
   else if(style){if(picks.has(style))picks.delete(style);else picks.add(style)}
   else if(b.hasAttribute('data-cancel'))return panel.close()
   else return apply(b.hasAttribute('data-clear'))
   sync()
  }
  sync()
  panel.showModal()
  panel.scrollTop=0
 }
 let licenses=new Set()
 const key=d=>d.artist+'/'+d.id
 function licenseButton(){
  return '<button class="outline" id="licensed" aria-pressed="'+!!options.licensed+'">Free artwork</button>'
 }
 function bindLicense(){
  const button=$('licensed')
  button.onclick=async()=>{
   if(!options.licensed){
    button.disabled=true
    button.textContent='Checking files…'
    try{
     const rows=await marketRequest()
     if(!button.isConnected)return
     licenses=new Set(rows.filter(x=>x.designId&&x.group==="Graphics"&&x.active).map(x=>x.artist+'/'+x.designId))
    }catch{
     button.disabled=false
     button.textContent='Check failed · Retry'
     return
    }
   }
   options.licensed=!options.licensed
   render()
   $('licensed').focus({preventScroll:true})
  }
 }
 // Round-robin across labels to avoid a single prolific creator filling the first row.
 function mix(list){
  const count=new Map()
  const entries=list.map(d=>{
   const round=count.get(d.artist)||0
   count.set(d.artist,round+1)
   return {d,round}
  })
  entries.sort((a,b)=>a.round-b.round)
  entries.forEach(({d},i)=>list[i]=d)
 }
 function order(list,all){
  if(!list.length)return ''
  const mode=$('sort').selectedIndex
  if(mode<3)return ''
  if(mode===3){
   if(!list.some(d=>d.score>0)){
    mix(list)
    return 'No opens or saves this week for these results. Explore a mix of labels while activity builds.'
   }
   list.sort((a,b)=>(b.score||0)-(a.score||0))
   return 'Ranked by opens and saves over the last seven days.'
  }
  if(mode===4){
   const seen=new Set()
   list.sort((a,b)=>Number(!!a.demo)-Number(!!b.demo)||(a.reach||0)-(b.reach||0))
   const picks=list.filter(d=>!seen.has(d.artist)&&seen.add(d.artist))
   list.splice(0,list.length,...picks)
   return 'One piece per designer, starting with work seen least this week.'
  }
  const styles=new Map(),artists=new Set()
  for(const d of all)if(saved.has(d.id)){
   styles.set(d.style,(styles.get(d.style)||0)+1)
   artists.add(d.artist)
  }
  const available=d=>goal==="hire"&&!d.demo&&takesWork(workState(d))
  const score=d=>6*Number(available(d))+12*Number(interests.has(d.style))+4*Number(following.has(d.artist))+
   Math.min(4,styles.get(d.style)||0)+2*Number(artists.has(d.artist))-Number(saved.has(d.id))
  mix(list)
  list.sort((a,b)=>score(b)-score(a))
  const first=list[0],reasons=[]
  if(interests.has(first.style))reasons.push('you picked '+first.style)
  if(available(first))reasons.push('the designer is taking work')
  if(following.has(first.artist))reasons.push('you follow this designer')
  else if(artists.has(first.artist))reasons.push('you saved work by this designer')
  else if(styles.has(first.style)&&!interests.has(first.style))reasons.push('you saved similar work')
  if(reasons.length)return 'First up because '+reasons.join(' and ')+'.'
  return interests.size||artists.size||following.size
   ?'Explore a mix of designers while there are no close matches here.'
   :'Choose styles or save designs to shape your feed.'
 }
 function note(message,all){
  const bar=$('discoveryNote')
  const personal=$('sort').selectedIndex===5
  bar.hidden=(!message&&!options.licensed)||(!message&&$('sort').selectedIndex>=3)
  if(bar.hidden)return
  const label=options.licensed?'Free artwork · ':''
  bar.innerHTML='<span>'+label+esc(message||'Designs with a file you can download')+'</span>'
  if(!personal)return
  const group=document.createElement('div')
  group.setAttribute('role','group')
  group.setAttribute('aria-label','Preferred styles')
  const values=[...new Set(all.map(d=>d.style).filter(Boolean))].sort()
  values.forEach((value,i)=>{
   const button=document.createElement('button')
   button.textContent=value
   button.setAttribute('aria-pressed',String(interests.has(value)))
   button.onclick=()=>{
    if(interests.has(value))interests.delete(value)
    else interests.add(value)
    preferences.stakStyles=JSON.stringify([...interests])
    render()
    bar.querySelectorAll('button')[i]?.focus({preventScroll:true})
   }
   group.append(button)
  })
  bar.append(group)
  const actions=document.createElement("div")
  actions.innerHTML='<button>Edit preferences</button>'+destination()
  actions.firstChild.onclick=setup
  bar.append(actions)
 }
 return {intro,close:()=>panel.close(),personalized:()=>!!goal,order,note,licenseButton,bindLicense,hasLicense:d=>licenses.has(key(d))}
})()
