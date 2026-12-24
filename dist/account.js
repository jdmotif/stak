let account={enabled:false,email:null}
function setAccount(next){
 account=next
 const link=$('account')
 link.hidden=!account.enabled||prototypeMode&&!account.email
 link.textContent=account.email?'Account':'Log in'
 $('adminLink').hidden=!account.admin||prototypeMode
 markMember()
}
// Returns true, and opens the sign-up box, when sharing work needs an account first.
function needsAccount(reason,after){
 if(prototypeMode||!account.enabled||account.email)return false
 // The next window opens once this one has fully closed.
 openAccount(true,{reason,after:()=>modal.addEventListener('close',after,{once:true})})
 return true
}
async function accountAction(body){
 if(prototypeMode)return demoAccountAction(body)
 const res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!res.ok)throw Error(await res.text())
 const result=res.status===204?{}:await res.json()
 await api('GET')
 modal.close()
 return result
}
// New accounts type the password twice. The second field has no name, so it is never sent.
function passwordsMatch(form,problem){
 const {password,confirmPassword}=form.elements,match=password.value===confirmPassword.value
 confirmPassword.setAttribute('aria-invalid',!match)
 problem.textContent=match?'':'The passwords do not match. Type the same password in both fields.'
 if(!match){
  confirmPassword.focus()
  form.oninput=()=>{problem.textContent='';confirmPassword.removeAttribute('aria-invalid');form.oninput=null}
 }
 return match
}
function openAccount(signup=false,then={}){
 modal.innerHTML=`<h2>${signup?'Create account':'Log in'}</h2>
 <p>${signup?(then.reason?'Create a free account '+then.reason+'.'+(me?' It keeps the profile you made in this browser.':''):me?'Your account will keep the profile you made in this browser.':'Use one account to manage your profile on any device.'):then.reason?'Log in '+then.reason+'.':'Open your designer profile on this device.'}</p>
 <form><label>Email<input type="email" name="email" required maxlength="254" autocomplete="username"></label>
 <label>Password${signup?' · at least 10 characters':''}<input type="password" name="password" required ${signup?'minlength="10"':''} maxlength="200" autocomplete="${signup?'new-password':'current-password'}"></label>
 ${signup?'<label>Confirm password<input type="password" id="confirmPassword" required maxlength="200" autocomplete="new-password" aria-describedby="message"></label>':''}
 <p id="message" role="alert"></p><div class="row"><button class="primary">${signup?'Create account':'Log in'}</button><button type="button" class="outline" id="switchAccount">${signup?'I have an account':'Create an account'}</button><button type="button" class="outline" id="cancel">Cancel</button></div></form>`
 $('switchAccount').onclick=()=>openAccount(!signup,then)
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  if(signup&&!passwordsMatch(e.target,$('message')))return
  const button=e.target.querySelector('.primary')
  button.disabled=true
  try{
   await accountAction({action:signup?'signup':'login',...Object.fromEntries(new FormData(e.target))})
   // Someone who logged in to like or comment stays on that page.
   if(then.reason){render();then.after?.()}
   else{location.hash=account.admin?'admin':'studio';route()}
  }catch(err){$('message').textContent=err.message}finally{button.disabled=false}
 }
 $('cancel').onclick=()=>modal.close()
 modal.removeAttribute('aria-labelledby')
 if(!modal.open)modal.showModal()
}
document.getElementById('account').onclick=e=>{if(!account.email){e.preventDefault();openAccount()}}
