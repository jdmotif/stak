if(assetsOpen)for(const a of document.querySelectorAll('[data-assets]'))a.hidden=false
const inquiry=document.getElementById('inquiry')
const statusLine=document.getElementById('inquiryStatus')
if(prototypeMode)statusLine.textContent='Preview only. No message will be sent.'
inquiry.onsubmit=async e=>{
 e.preventDefault()
 if(prototypeMode){statusLine.textContent='Preview only. Exit the prototype to submit a business inquiry.';return}
 const submit=inquiry.querySelector('button')
 submit.disabled=true
 statusLine.textContent='Sending…'
 try{
  const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(inquiry)))})
  if(response.status!==201)throw Error(response.status===400||response.status===429?await response.text():'Could not submit your inquiry. Please try again.')
  inquiry.reset()
  statusLine.textContent='Thank you. STAK received your inquiry.'
 }catch(err){statusLine.textContent=err.message}
 finally{submit.disabled=false}
}
function routeKey(){
 return location.hash.slice(1).split('?')[0]||pageKey(location.pathname)
}
function updatePage(asset){
 if(prototypeMode)return
 const key=routeKey()
 const meta=metadata(key,[...posts,...samples],profiles,document.documentElement.dataset.origin||location.origin,false,asset)
 // Filtered and personal lists are the same briefs again, or private.
 if(['briefs','campaigns'].includes(key)&&location.search)meta.index=false
 document.getElementById('trail').innerHTML=crumbsHTML(meta.crumbs,esc)
 document.head.querySelectorAll('title,link[rel="canonical"],meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]').forEach(el=>el.remove())
 document.head.insertAdjacentHTML('beforeend',tags(meta,esc))
 for(const a of document.querySelectorAll('a[href^="#design/"],a[href^="#artist/"],a[href="#designers"],a[href="#explore"],a[href^="#category/"],a[href^="#board/"],a[href^="#briefs"],a[href^="#brief/"]')){
  const [to,query]=a.hash.slice(1).split('?')
  a.setAttribute('href',publicPath(to)+(query?'?'+query:''))
 }
}
if(!prototypeMode)document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||a.target||a.origin!==location.origin||a.hash)return
 if(a.search&&!/^\/briefs(\/|$)/.test(a.pathname))return
 if(!addressBook.find(a.pathname.slice(1))&&!/^\/(?:designs\/|designers(?:\/|$)|briefs(?:\/|$)|boards\/|apparel\/|for-designers$|contact$|assets(?:\/|$)|faq$|about$|$)/.test(a.pathname))return
 e.preventDefault()
 history.pushState(null,'',a.pathname+a.search)
 route()
})
if(prototypeMode){
 for(const a of document.querySelectorAll('header a[href="/assets"],header a[href="/for-designers"],#business a[href^="/"],footer a[href^="/"]'))if(!a.search)a.href='#'+pageKey(a.pathname)
}
