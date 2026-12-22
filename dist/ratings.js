const previewVotes=new Map()
async function ratingData(kind,id,owned,score){
 if(prototypeMode){
  const key=kind+'/'+id,actor=designerView?'designer':'visitor'
  const votes=previewVotes.get(key)||new Map()
  if(!owned&&score!==undefined){
   if(score===null)votes.delete(actor)
   else votes.set(actor,score)
   previewVotes.set(key,votes)
  }
  return {mine:votes.get(actor)||0,canRate:!owned,count:votes.size,average:[...votes.values()].reduce((sum,x)=>sum+x,0)/(votes.size||1)}
 }
 const url='/api/ratings?'+new URLSearchParams({kind,id})
 const response=await fetch(url,score===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({score})})
 if(!response.ok)throw Error('Rating unavailable. Please try again.')
 return response.json()
}
function mountRating(kind,id,owned){
 const root=document.getElementById('rating')
 const star='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 15 8.6 22 9.5 17 14.5 18.3 22 12 18.4 5.7 22 7 14.5 2 9.5 9 8.6Z"/></svg>'
 root.innerHTML=`<div class="stars" role="group" aria-label="Rate this ${kind}">${[1,2,3,4,5].map(i=>`<button disabled data-star="${i}" aria-label="${i} star${i===1?'':'s'}">${star}</button>`).join('')}</div>
 <span role="status"></span><button class="clearVote" hidden>Remove rating</button>`
 const stars=[...root.querySelectorAll('[data-star]')],clear=root.querySelector('.clearVote'),status=root.querySelector('span')
 let state,busy=false
 function paint(value){
  stars.forEach((b,i)=>b.classList.toggle('lit',i<value))
 }
 async function refresh(score){
  if(busy)return
  busy=true
  try{
   state=await ratingData(kind,id,owned,score)
   const {count,average,mine,canRate}=state
   stars.forEach((b,i)=>{
    b.disabled=!canRate
    b.setAttribute('aria-pressed',String(mine===i+1))
   })
   paint(mine||Math.round(average))
   clear.hidden=!mine
   status.textContent=(count?average.toFixed(1)+' / 5 · '+count+' rating'+(count===1?'':'s'):'No ratings yet')+
    (mine?' · Yours '+mine+'/5':canRate?' · Rate this '+kind:'')
  }catch{status.textContent='Couldn’t load or save your rating. Please refresh.'}
  finally{busy=false}
 }
 stars.forEach((button,i)=>{
  button.onclick=()=>refresh(i+1)
  button.onpointerenter=button.onfocus=()=>{if(state?.canRate)paint(i+1)}
  button.onpointerleave=button.onblur=()=>{if(state)paint(state.mine||Math.round(state.average))}
 })
 clear.onclick=()=>refresh(null)
 refresh()
}
