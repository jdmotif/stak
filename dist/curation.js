// Discovery preferences are local to the visitor. The prototype uses an in-memory copy.
const curation=(()=>{
 const interests=new Set(JSON.parse(preferences.stakStyles||'[]'))
 let licenses=new Set()
 const key=d=>d.artist+'/'+d.id
 function licenseButton(){
  return '<button class="outline" id="licensed" aria-pressed="'+!!options.licensed+'">Available to license</button>'
 }
 function bindLicense(){
  const button=$('licensed')
  button.onclick=async()=>{
   if(!options.licensed){
    button.disabled=true
    button.textContent='Checking licenses…'
    try{
     const rows=await marketRequest()
     if(!button.isConnected)return
     licenses=new Set(rows.filter(x=>x.designId&&x.group==="Graphics"&&x.active&&!x.paused).map(x=>x.artist+'/'+x.designId))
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
  const score=d=>12*Number(interests.has(d.style))+4*Number(following.has(d.artist))+
   Math.min(4,styles.get(d.style)||0)+2*Number(artists.has(d.artist))-Number(saved.has(d.id))
  mix(list)
  list.sort((a,b)=>score(b)-score(a))
  return interests.size||artists.size||following.size
   ?'Your styles, saves and followed designers shape this selection.'
   :'Start with a mix of labels. Choose styles to see more of what you like.'
 }
 function note(message,all){
  const bar=$('discoveryNote')
  const personal=$('sort').selectedIndex===5
  bar.hidden=(!message&&!options.licensed)||(!message&&$('sort').selectedIndex>=3)
  if(bar.hidden)return
  const label=options.licensed?'Available to license · ':''
  bar.innerHTML='<span>'+label+esc(message||'Active digital artwork listings')+'</span>'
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
 }
 return {order,note,licenseButton,bindLicense,hasLicense:d=>licenses.has(key(d))}
})()
