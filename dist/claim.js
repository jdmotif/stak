// The page behind a private link. The designer chooses an email and password and gets the profile STAK prepared.
async function showClaim(token){
 const heading=$('heading'),key=routeKey()
 const say=(title,text)=>{heading.innerHTML=`<section class="accountPage"><h1 class="pageHeading">${title}</h1><p>${text}</p></section>`}
 if(prototypeMode||!account.enabled)return say('Link unavailable','Accounts are not available right now. Try again later.')
 const ask=async body=>{
  const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  if(!res.ok)throw Error(await res.text())
  return res.json()
 }
 say('One moment','Opening your link…')
 let claim
 try{claim=await ask({action:'claimInfo',token})}
 catch(err){
  if(routeKey()===key)say('This link does not work',esc(err instanceof TypeError?'Could not reach STAK. Check your connection and try again.':err.message))
  return
 }
 if(routeKey()!==key)return
 if(account.email){
  heading.innerHTML=`<section class="accountPage"><h1 class="pageHeading">You are already logged in</h1><p>This link is for ${esc(claim.name||'a new account')}, and this browser is logged in as ${esc(account.email)}. Log out here first, or open the link in another browser.</p><div class="row"><button class="primary" id="claimLogout">Log out</button></div></section>`
  $('claimLogout').onclick=async()=>{
   try{await accountAction({action:'logout'});render()}
   catch(err){toast(err.message)}
  }
  return
 }
 const count=claim.works.length
 heading.innerHTML=`<div class="claim"><section><h1 class="pageHeading">${claim.admin?'Set up your admin account':esc(claim.name)+', your page is ready'}</h1>
 <p>${claim.admin?'Choose the email and password you will use to manage STAK.':(count?'We added '+plural(count,'design')+' for you. ':'')+'Choose your email and password to take over the page. After that, only you can change it.'}</p>
 <form><label>Email<input type="email" name="email" required maxlength="254" autocomplete="username" value="${esc(claim.email)}"></label>
 <label>Password<span class="secret"><input type="password" name="password" required minlength="10" maxlength="200" autocomplete="new-password" aria-describedby="claimHint"><button type="button" aria-label="Show password">Show</button></span></label>
 <label>Confirm password<input type="password" id="confirmPassword" required maxlength="200" autocomplete="new-password" aria-describedby="claimProblem"></label>
 <p id="claimHint">Use at least 10 characters.</p><p role="alert" class="problem" id="claimProblem"></p>
 <button class="primary">${claim.admin?'Create admin account':'Take over my page'}</button></form></section>
 ${count?`<ul aria-label="Your designs">${claim.works.slice(0,6).map(d=>`<li><img src="${esc(d.image)}" alt="${esc(d.title)}"></li>`).join('')}</ul>`:''}</div>`
 const form=heading.querySelector('form'),peek=form.querySelector('.secret button')
 peek.onclick=()=>{
  const show=form.elements.password.type==='password'
  for(const input of [form.elements.password,form.elements.confirmPassword])input.type=show?'text':'password'
  peek.textContent=show?'Hide':'Show'
  peek.setAttribute('aria-label',peek.textContent+' password')
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!passwordsMatch(form,form.querySelector('.problem')))return
  const button=form.querySelector('.primary')
  button.disabled=true
  try{
   await accountAction({action:'claim',token,...Object.fromEntries(new FormData(form))})
   // The used link does not stay in the browser history.
   history.replaceState(null,'',claim.admin?'/#admin':'/#studio')
   route()
   toast(claim.admin?'Your admin account is ready.':'This page is yours now.')
  }catch(err){form.querySelector('.problem').textContent=err instanceof TypeError?'Could not reach STAK. Check your connection and try again.':err.message}
  finally{button.disabled=false}
 }
}
