// Reporting a design, an asset or a profile. Reported comments have their own box in discussion.js.
function openItemReport(kind,id,name){
 openSheet('Report '+{design:'design',asset:'asset',profile:'designer',brief:'brief',campaign:'campaign',application:'application'}[kind],`<form><fieldset class="reasons"><legend>What is wrong with “${esc(name)}”?</legend>${socialTools.reportReasons.map(r=>`<label class="row"><input type="radio" name="reason" value="${esc(r)}" ${r===(['brief','application'].includes(kind)?'Spam or advertising':'Stolen artwork')?'checked':''}>${esc(r)}</label>`).join('')}</fieldset>
 <label>Details (optional)<textarea name="note" rows="3" maxlength="500" placeholder="${['brief','application'].includes(kind)?'Tell us what is wrong.':'For stolen artwork, add a link to the original.'}"></textarea></label>
 <p>Only the STAK team sees your report.</p><p role="alert" id="message"></p><div class="row"><button class="primary">Send report</button></div></form>`)
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const button=e.target.querySelector('.primary')
  button.disabled=true
  try{
   const res=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id,...Object.fromEntries(new FormData(e.target))})})
   if(!res.ok)throw Error(await res.text())
   modal.close()
   toast('Thanks. The STAK team will look at it.')
  }catch(err){$('message').textContent=err instanceof TypeError?'Could not reach STAK. Check your connection and try again.':err.message}
  finally{button.disabled=false}
 }
}
function addReport(box,kind,id,name){
 if(prototypeMode||!box)return
 const button=document.createElement('button')
 button.className='reportLink'
 button.textContent='Report this '+{design:'design',asset:'asset',profile:'designer',brief:'brief',campaign:'campaign'}[kind]
 button.onclick=()=>openItemReport(kind,id,name)
 box.append(button)
}
