{
 const toggle=document.getElementById('menuToggle')
 const nav=document.getElementById('primary')
 const compact=matchMedia('(max-width:960px)')
 function setOpen(open){
  toggle.setAttribute('aria-expanded',String(open))
  toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')
  toggle.querySelector('path').setAttribute('d',open?'M5 5L19 19M5 19L19 5':'M3 5H21M3 12H21M3 19H21')
  nav.classList.toggle('expanded',open)
  if(open)nav.querySelector('a').focus({preventScroll:true})
 }
 toggle.onclick=()=>setOpen(!nav.classList.contains('expanded'))
 document.addEventListener('click',event=>{
  if(nav.classList.contains('expanded')&&!toggle.contains(event.target)&&(!nav.contains(event.target)||event.target.closest('a,button')))setOpen(false)
 })
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('expanded')){setOpen(false);toggle.focus()}
 })
 compact.addEventListener('change',()=>setOpen(false))
 window.addEventListener('popstate',()=>setOpen(false))
 const bar=nav.closest('header')
 const paint=()=>bar.classList.toggle('scrolled',scrollY>8)
 window.addEventListener('scroll',paint,{passive:true})
 paint()
 document.documentElement.classList.add('navReady')
}
