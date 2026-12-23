let account={enabled:false,email:null}
function setAccount(next){
 account=next
 const link=$('account')
 link.hidden=prototypeMode||!account.enabled
 link.textContent=account.email?'Account':'Log in'
}
async function accountAction(body){
 const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!res.ok)throw Error(await res.text())
 await api('GET')
 modal.close()
}
function openAccount(signup=false,then={}){
 if(account.email){
  modal.innerHTML=`<h2>Your account</h2><p>Logged in as ${esc(account.email)}</p>
  <p id="message" role="alert"></p><div class="row"><button class="primary" id="logout">Log out</button><button class="outline" id="cancel">Close</button></div>`
  $('logout').onclick=async()=>{
   try{await accountAction({action:'logout'});location.hash='explore';route()}
   catch(err){$('message').textContent=err.message}
  }
 }else{
  modal.innerHTML=`<h2>${signup?'Create account':'Log in'}</h2>
  <p>${signup?(me?'Your account will keep the profile you made in this browser.':'Use one account to manage your profile on any device.'):then.reason?'Log in '+then.reason+'.':'Open your designer profile on this device.'}</p>
  <form><label>Email<input type="email" name="email" required maxlength="254" autocomplete="username"></label>
  <label>Password${signup?' · at least 10 characters':''}<input type="password" name="password" required ${signup?'minlength="10"':''} maxlength="200" autocomplete="${signup?'new-password':'current-password'}"></label>
  <p id="message" role="alert"></p><div class="row"><button class="primary">${signup?'Create account':'Log in'}</button><button type="button" class="outline" id="switchAccount">${signup?'I have an account':'Create an account'}</button><button type="button" class="outline" id="cancel">Cancel</button></div></form>`
  $('switchAccount').onclick=()=>openAccount(!signup,then)
  modal.querySelector('form').onsubmit=async e=>{
   e.preventDefault()
   const button=e.target.querySelector('.primary')
   button.disabled=true
   try{
    await accountAction({action:signup?'signup':'login',...Object.fromEntries(new FormData(e.target))})
    // Someone who logged in to like or comment stays on that page.
    if(then.reason){render();then.after?.()}
    else{location.hash='studio';route()}
   }catch(err){$('message').textContent=err.message}finally{button.disabled=false}
  }
 }
 $('cancel').onclick=()=>modal.close()
 modal.removeAttribute('aria-labelledby')
 if(!modal.open)modal.showModal()
}
document.getElementById('account').onclick=e=>{e.preventDefault();openAccount()}
