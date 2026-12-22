// Campaign art belongs to the sample design, never to the user's uploads.
const portraitFor = id => /^[0-4]$/.test(id) ? '/model-'+id+'.png' : ''

const siteDepth=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const precise=matchMedia('(hover: hover) and (pointer: fine)')
 const area=document.querySelector('main')
 const targets='#grid article,.related article,#assetGrid article,.assetMore>a,.photos button,.assetZoom,.identity.panel,.stats>div,.assetHero,.shopSetup,.planPanel,.maker,.brandHero,.guideLayout aside,.pitch,.guide.about,.questionGroup'
 let smooth, active, target, request=0, pointerX=0,pointerY=0
 function clear(){
  if(!active)return
  active.style.removeProperty('transform')
  active.classList.remove('lit')
  active=null
 }
 function settings(){
  clear()
  smooth?.destroy()
  smooth=null
  if(!reduce.matches && precise.matches && window.Lenis){
   smooth=new Lenis({
    lerp:.21,autoRaf:true,syncTouch:false,
    prevent:el=>el.matches?.('dialog,textarea,select,[contenteditable],#primary,.modes,#filters'),
    virtualScroll:({event})=>!event.ctrlKey&&!event.shiftKey&&!document.querySelector('dialog[open]')
   })
  }
 }
 function go(to){
  if(smooth){smooth.resize();smooth.scrollTo(to,{duration:.56,easing:t=>1-(1-t)**4})}
  else window.scrollTo({top:typeof to==='number'?to:to.getBoundingClientRect().top+scrollY,behavior:reduce.matches?'instant':'smooth'})
 }
 function route(top){
  clear()
  target=null
  if(smooth){smooth.resize();smooth.scrollTo(top,{immediate:true,force:true})}
  else window.scrollTo({top,behavior:'instant'})
 }
 function draw(){
  request=0
  if(active!==target)clear()
  if(!target?.isConnected||reduce.matches||!precise.matches)return
  const b=target.getBoundingClientRect()
  if(!b.width||!b.height)return
  const x=Math.min(.5,Math.max(-.5,(pointerX-b.left)/b.width-.5))
  const y=Math.min(.5,Math.max(-.5,(pointerY-b.top)/b.height-.5))
  const angle=Math.min(11,3500/b.width)
  active=target
  active.classList.add('lit')
  active.style.transform=`perspective(1200px) rotateX(${-y*angle}deg) rotateY(${x*angle}deg) translateZ(${Math.min(11,6200/b.width)}px)`
 }
 area.addEventListener('pointermove',ev=>{
  if(reduce.matches||!precise.matches||ev.pointerType==='touch')return
  target=ev.target.closest(targets)
  pointerX=ev.clientX;pointerY=ev.clientY
  if(!request)request=requestAnimationFrame(draw)
 },{passive:true})
 function release(){target=null;clear()}
 area.addEventListener('pointerleave',release)
 window.addEventListener('scroll',release,{passive:true})
 window.addEventListener('keydown',e=>{if(e.key==='Tab')release()})
 document.getElementById('backTop').onclick=()=>go(0)
 for(const q of [reduce,precise])q.addEventListener('change',settings)
 settings()
 return {go,route}
})()
