// Sample garments cut out of their photos. "hang" is a piece that its photo crops at the top.
const cutouts={0:'',2:'',4:'',5:'',6:'',7:'',10:'hang',11:'hang',13:''}
for(let id=15;id<33;id++)cutouts[id]=''
// Sample products with a full 3D model. The rest are raised from their cut-out in the hero.
const models={15:'/15.glb',16:'/16.glb',17:'/17.glb',18:'/18.glb',19:'/19.glb'}
function coverImage(d){
 if(!(d.id in cutouts))return {src:d.image,kind:''}
 return {src:'/cut-'+d.id+'.webp',kind:'cut '+cutouts[d.id]}
}
function coverLink(d,href='#design/'+d.id){
 const {src,kind}=coverImage(d)
 return `<a class="cover ${kind}" href="${href}"><img loading="lazy" src="${esc(src)}" alt="${esc(d.title)} by ${esc(d.name)}"></a>`
}

const siteDepth=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const precise=matchMedia('(hover: hover) and (pointer: fine)')
 let smooth
 function settings(){
  smooth?.destroy()
  smooth=null
  if(!reduce.matches && precise.matches && window.Lenis){
   smooth=new Lenis({
    lerp:.21,autoRaf:true,syncTouch:false,
    prevent:el=>el.matches?.('dialog,#notices,textarea,select,[contenteditable],#primary,.modes,#filters'),
    virtualScroll:({event})=>!event.ctrlKey&&!event.shiftKey&&!document.querySelector('dialog[open]')
   })
  }
 }
 // Height of the bar that stays on top, so targets don't land under it
 const pad=()=>parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0
 function go(to){
  if(smooth){smooth.resize();smooth.scrollTo(to,{duration:.56,easing:t=>1-(1-t)**4})}
  else window.scrollTo({top:typeof to==='number'?to:to.getBoundingClientRect().top+scrollY-pad(),behavior:reduce.matches?'instant':'smooth'})
 }
 function route(top){
  if(smooth){smooth.resize();smooth.scrollTo(top,{immediate:true,force:true})}
  else window.scrollTo({top,behavior:'instant'})
 }
 document.getElementById('backTop').onclick=()=>go(0)
 for(const q of [reduce,precise])q.addEventListener('change',settings)
 settings()
 return {go,route,pad}
})()
