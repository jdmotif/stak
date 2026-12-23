/* STAK color picker. Replaces the browser's own picker on every <input type="color">.
   It writes to that input and fires its normal input and change events, so pages need no extra code.
   A page can define window.stakColors() to list the colors already used in the open design. */
;(()=>{
 const NAMES='000000 Black,1d1d1f Coal,36454f Charcoal,708090 Slate,808080 Gray,aaaaaa Steel,d3d3d3 Silver,f5f5f7 Cloud,ffffff White,fffdd0 Cream,f5f5dc Bone,d2b48c Tan,c2b280 Sand,8b5a2b Brown,4b2e20 Espresso,800020 Burgundy,8b0000 Oxblood,c1121f Racing red,ff0000 Red,ff5a4f Coral,fa8072 Salmon,ffb6c1 Pink,ff69b4 Hot pink,ff00ff Magenta,c71585 Berry,800080 Purple,8a2be2 Violet,b57edc Lavender,4b0082 Indigo,191970 Midnight,000080 Navy,1f3fbf Cobalt,007aff STAK blue,00bfff Sky,87ceeb Pale blue,008080 Teal,40e0d0 Turquoise,00ffff Cyan,98ff98 Mint,00c853 Green,228b22 Forest,0b3d2e Pine,556b2f Olive,808000 Moss,c6ff00 Acid,ffff00 Yellow,ffd700 Gold,ffbf00 Amber,ff8c00 Orange,ff5e00 Blaze,b7410e Rust'.split(',').map(x=>['#'+x.slice(0,6),x.slice(7)])
 const HOUSE=['#f5f5f7','#1d1d1f','#aaaaaa','#007aff']
 const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16))
 const hexOf=c=>'#'+c.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('')
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
 function toHex(h,s,v){
  const f=n=>{const k=(n+h/60)%6;return 255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))}
  return hexOf([f(5),f(3),f(1)])
 }
 function toHsv(x){
  const [r,g,b]=rgb(x).map(n=>n/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b)
  const h=!d?0:v===r?(g-b)/d%6:v===g?(b-r)/d+2:(r-g)/d+4
  return [(h*60+360)%360,v?d/v:0,v]
 }
 const parse=text=>{
  let x=text.trim().replace(/^#/,'').toLowerCase()
  if(/^[0-9a-f]{3}$/.test(x))x=[...x].map(c=>c+c).join('')
  return /^[0-9a-f]{6}$/.test(x)?'#'+x:null
 }
 const mix=(a,b,t)=>hexOf(rgb(a).map((n,i)=>n+(rgb(b)[i]-n)*t))
 const nameOf=x=>{
  const [r,g,b]=rgb(x)
  return NAMES.map(([n,label])=>{const [R,G,B]=rgb(n),m=(r+R)/2;return [(2+m/256)*(r-R)**2+4*(g-G)**2+(2+(255-m)/256)*(b-B)**2,label]}).sort((a,b)=>a[0]-b[0])[0][1]
 }
 const recent=()=>{try{return JSON.parse(localStorage.getItem('stak-colors')||'[]').filter(x=>/^#[0-9a-f]{6}$/.test(x))}catch{return []}}
 const remember=x=>{try{localStorage.setItem('stak-colors',JSON.stringify([x,...recent().filter(y=>y!==x)].slice(0,8)))}catch{}}

 let input,panel,h=0,s=0,v=0,start='',value='',frame=0
 const q=sel=>panel.querySelector(sel)
 const chips=(label,list,kind='')=>list.length?`<div class="hueRow ${kind}"><b>${label}</b><div>${list.map(x=>`<button type="button" data-color="${x}" style="--c:${x}" aria-label="${nameOf(x)} ${x}" title="${nameOf(x)} ${x}"></button>`).join('')}</div></div>`:''

 function build(){
  panel=document.createElement('div')
  panel.className='hue';panel.popover='manual'
  panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Color picker')
  const pipette=window.EyeDropper?'<button type="button" data-do="pick" aria-label="Pick a color from the screen" title="Pick from the screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 22 1-1h3l9-9M3 21v-3l9-9m3-3 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3Z"/></svg></button>':''
  panel.innerHTML=`<div class="hueTop"><button type="button" class="hueWas" data-do="back" aria-label="Go back to the first color" title="Before"></button><span class="hueNow"></span><div><strong></strong><em>Drag, tap or type</em></div>${pipette}<button type="button" data-do="close" aria-label="Close color picker" title="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="hueArea" tabindex="0" role="slider" aria-label="Color strength and brightness" aria-valuemin="0" aria-valuemax="100"><i></i></div>
  <input class="hueBar" type="range" min="0" max="359" aria-label="Color family">
  <div class="hueSets"></div>
  <div class="hueEnd"><label><span>Hex</span><input class="hueHex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Hex code"></label><button type="button" class="hueDone" data-do="close">Done</button></div>`
  // the page underneath should not react to what happens inside the picker
  for(const type of ['input','change','click','keyup','pointerup','dblclick','contextmenu'])panel.addEventListener(type,e=>e.stopPropagation())
  const area=q('.hueArea')
  const point=e=>{const r=area.getBoundingClientRect();s=clamp((e.clientX-r.left)/r.width);v=1-clamp((e.clientY-r.top)/r.height);send()}
  area.addEventListener('pointerdown',e=>{if(e.button)return;area.setPointerCapture(e.pointerId);area.focus({preventScroll:true});point(e);area.onpointermove=point})
  for(const type of ['pointerup','pointercancel'])area.addEventListener(type,()=>{area.onpointermove=null;sets()})
  area.addEventListener('keydown',e=>{
   const step=e.shiftKey?.1:.01,move={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,step],ArrowDown:[0,-step]}[e.key]
   if(move){e.preventDefault();s=clamp(s+move[0]);v=clamp(v+move[1]);send();sets()}
  })
  q('.hueBar').addEventListener('input',e=>{h=+e.target.value;if(s<.08){s=.8;v=Math.max(v,.8)}send()})
  q('.hueBar').addEventListener('change',()=>sets())
  const hex=q('.hueHex')
  hex.addEventListener('input',()=>{const x=parse(hex.value);hex.toggleAttribute('aria-invalid',!x);if(x&&(hex.value.replace('#','').length===6))set(x,hex)})
  hex.addEventListener('change',()=>{const x=parse(hex.value);if(x)set(x);else show()})
  hex.addEventListener('focus',()=>hex.select())
  panel.addEventListener('keydown',e=>{
   e.stopPropagation()
   if(e.key==='Escape'){e.preventDefault();close()}
   if(e.key==='Enter'&&e.target===hex){e.preventDefault();const x=parse(hex.value);if(x){set(x);close()}}
  })
  panel.addEventListener('click',async e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.color)set(b.dataset.color,null,!!b.closest('.fixed'))
   if(b.dataset.do==='back')set(start)
   if(b.dataset.do==='close')close()
   if(b.dataset.do==='pick')try{set((await new EyeDropper().open()).sRGBHex)}catch{/* cancelled */}
  })
  // drag the header to move the picker off whatever it covers
  q('.hueTop').addEventListener('pointerdown',e=>{
   if(e.target.closest('button')||sheet())return
   const r=panel.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top,top=e.currentTarget
   top.setPointerCapture(e.pointerId)
   top.onpointermove=m=>place(m.clientX-dx,m.clientY-dy)
   top.onpointerup=top.onpointercancel=()=>top.onpointermove=null
  })
 }
 const sheet=()=>innerWidth<=640
 function place(x,y){
  panel.style.left=clamp(x,8,Math.max(8,innerWidth-panel.offsetWidth-8))+'px'
  panel.style.top=clamp(y,8,Math.max(8,innerHeight-panel.offsetHeight-8))+'px'
 }
 function settle(){
  if(sheet()){panel.style.left=panel.style.top='';return}
  const r=input.getBoundingClientRect(),side=(input.closest('aside,dialog')||input).getBoundingClientRect(),w=panel.offsetWidth
  const x=side.right+12+w<innerWidth?side.right+12:side.left-12-w>0?side.left-12-w:r.left
  const beside=x!==r.left
  place(x,beside?r.top-60:r.bottom+8+panel.offsetHeight<innerHeight?r.bottom+8:r.top-panel.offsetHeight-8)
 }
 function show(skip){
  panel.style.setProperty('--now',value);panel.style.setProperty('--pure',toHex(h,1,1))
  q('.hueArea i').style.cssText=`left:${s*100}%;top:${(1-v)*100}%`
  q('.hueArea').setAttribute('aria-valuenow',Math.round(s*100))
  q('.hueArea').setAttribute('aria-valuetext',`${nameOf(value)}, strength ${Math.round(s*100)}%, brightness ${Math.round(v*100)}%`)
  q('.hueBar').value=Math.round(h)%360
  q('strong').textContent=nameOf(value)
  const hex=q('.hueHex')
  if(skip!==hex){hex.value=value.toUpperCase();hex.removeAttribute('aria-invalid')}
  for(const b of panel.querySelectorAll('[data-color]'))b.toggleAttribute('data-on',b.dataset.color===value)
 }
 function sets(){
  // pure black, white and gray have no color family, so pair them with the house blue
  const [bh,bs,bv]=s<.08?toHsv('#007aff'):[h,s,v],pair=(turn,ds=1,dv=1)=>toHex((bh+turn)%360,clamp(bs*ds*.88,.2,.88),clamp(Math.max(bv,.45)*dv,.2,1))
  const used={};for(const x of window.stakColors?.()||[])used[x.toLowerCase()]=(used[x.toLowerCase()]||0)+1
  const inUse=Object.keys(used).sort((a,b)=>used[b]-used[a]).slice(0,8)
  q('.hueSets').innerHTML=chips('Shades',[.8,.6,.4,.2].map(t=>mix(value,'#ffffff',t)).concat(value,[.2,.4,.6,.8].map(t=>mix(value,'#000000',t))),'joined')
   +'<div class="hueMore">'+chips('Goes with',[pair(180),pair(150),pair(210),pair(30),pair(330),pair(0,.25,1.5),pair(0,.9,.35)])
   +chips('In this design',inUse)+chips('STAK',HOUSE,'half')+chips('Recent',recent().slice(0,4),'half')+'</div>'
  show()
 }
 function send(){
  value=toHex(h,s,v);show()
  cancelAnimationFrame(frame);frame=requestAnimationFrame(write)
 }
 function write(){
  cancelAnimationFrame(frame)
  if(!input?.isConnected)return close()
  if(input.value===value)return
  input.value=value
  input.dispatchEvent(new Event('input',{bubbles:true}))
 }
 function set(x,skip){
  const old=h;value=x.toLowerCase();[h,s,v]=toHsv(value)
  if(!s)h=old
  write();if(panel.isConnected){sets();show(skip)}
 }
 function open(el){
  if(input)close()
  if(!panel)build()
  input=el;start=value=el.value.toLowerCase();[h,s,v]=toHsv(start)
  // a modal page makes everything outside it unusable, so the picker has to live inside it
  ;(el.closest('dialog')||document.body).append(panel)
  panel.style.setProperty('--was',start)
  panel.setAttribute('aria-label',(el.getAttribute('aria-label')||el.labels?.[0]?.textContent.trim()||'')+' color picker')
  el.setAttribute('data-picking','');sets();panel.showPopover();settle()
  q('.hueArea').focus({preventScroll:true,focusVisible:false})
 }
 function close(){
  if(!input)return
  const el=input;input=null
  cancelAnimationFrame(frame)
  if(el.isConnected&&el.value!==value){el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))}
  el.removeAttribute('data-picking')
  const inside=panel.contains(document.activeElement)
  if(panel.matches(':popover-open'))panel.hidePopover()
  panel.remove()
  if(value!==start){remember(value);if(el.isConnected)el.dispatchEvent(new Event('change',{bubbles:true}))}
  if(inside&&el.isConnected)el.focus({preventScroll:true})
 }
 document.addEventListener('click',e=>{
  const el=e.target
  if(!el.matches?.('input[type=color]')||!HTMLElement.prototype.showPopover)return
  e.preventDefault()
  if(!el.disabled&&!el.readOnly)input===el?close():open(el)
 },true)
 document.addEventListener('pointerdown',e=>{if(input&&!panel.contains(e.target)&&e.target!==input&&![...input.labels||[]].some(l=>l.contains(e.target)))close()},true)
 addEventListener('blur',()=>{if(input&&document.activeElement?.tagName==='IFRAME')close()})
 addEventListener('resize',()=>{if(input)settle()})
 addEventListener('hashchange',close)
})()
