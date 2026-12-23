let currentPlan={premium:false,until:null}
const premiumPrice='$9.99'
function premiumActive(){
 return currentPlan.premium&&currentPlan.until>Date.now()
}
function planPanel(){
 return `<section class="planPanel"><div><small>Creator plan · ${premiumActive()?'Premium':'Free'}</small>
 <h2>${premiumActive()?'STAK Premium':'Sell your artwork'}</h2>
 <p>${premiumActive()?'Demo access ends '+new Date(currentPlan.until).toLocaleDateString()+'. No automatic renewal.':'Keep your portfolio free. Upgrade to sell graphic licenses from your design pages.'}</p></div>
 <button class="primary" id="planButton">${premiumActive()?'Manage plan':'Premium · '+premiumPrice+' USD / month'}</button></section>`
}
async function setDemoPlan(action){
 if(prototypeMode){
  currentPlan=action==='upgrade'?{premium:true,until:Date.now()+2592000000}:{premium:false}
  return
 }
 const res=await fetch('/api/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,demo:true})})
 if(!res.ok)throw Error(await res.text())
 currentPlan=await res.json()
}
function openPlan(after=render){
 if(!me){
  if(prototypeMode)changeView(true)
  else return editProfile(()=>openPlan(after))
 }
 const active=premiumActive()
 const box=document.createElement('dialog')
 box.className='membership'
 document.body.append(box)
 box.innerHTML=`<small>STAK / Creator plans</small>
 <h2>STAK <em>Premium</em></h2>
 <p>List your original graphics for licensing directly on your apparel designs.</p>
 <div class="tiers">
 <section><strong>Free</strong><b>$0</b><p>Custom storefront<br>Discovery and ratings<br>Free graphics and other asset sales</p></section>
 <section><strong>Premium</strong><b>${premiumPrice} USD</b><p>Monthly demo · 30 days<br>Everything in Free<br>Paid apparel graphics<br>Demo order tracking</p></section>
 </div>
 <p>${active?'Ending Premium pauses paid graphics immediately. Previous buyers keep their downloads.':'Demo only. You pay $0 today. There is no automatic renewal. Paid graphics pause after 30 days.'}</p>
 <p role="alert"></p>
 <div class="row"><button id="confirmPlan" class="primary">${active?'End demo Premium':'Activate demo Premium'}</button><button class="outline" id="dismissPlan">${active?'Keep Premium':'Stay free'}</button></div>`
 box.onclose=()=>box.remove()
 box.querySelector('#dismissPlan').onclick=()=>box.close()
 box.querySelector('#confirmPlan').onclick=async e=>{
  const button=e.currentTarget
  button.disabled=true
  try{
   await setDemoPlan(active?'cancel':'upgrade')
   box.close()
   after()
  }catch(err){button.disabled=false;box.querySelector('[role=alert]').textContent=err.message}
 }
 box.showModal()
}
async function designOffers(d){
 const root=$('designOffers')
 let rows
 try{rows=await marketRequest()}catch{root.textContent='Licensing options unavailable.';return}
 if(!root.isConnected)return
 const offers=rows.filter(x=>x.group==="Graphics"&&x.designId===d.id&&x.artist===d.artist&&(x.active||x.owned||x.mine))
 if(!offers.length&&!d.mine)return
 root.innerHTML=`<small>Digital artwork</small>${offers.map(x=>`<a class="outline row" href="${assetHref(x)}">${esc(x.license)} · ${x.paused?'Paused':x.owned?'Download':usd(x.cents)} ↗</a>`).join('')}
 ${d.mine?`<button class="primary" id="licenseDesign">${premiumActive()?'List a design license':'Sell this graphic · Premium'}</button>`:''}`
 if(d.mine)$('licenseDesign').onclick=()=>premiumActive()?sellAsset(d):openPlan(()=>sellAsset(d))
}
