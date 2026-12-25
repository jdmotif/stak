// Fingers have no Alt key and no right button. Everything that tells people what to do asks here which words fit.
let last='';addEventListener('pointerdown',e=>{last=e.pointerType},true);addEventListener('keydown',()=>{if(last==='touch'&&matchMedia('(hover:hover)').matches)last='mouse'},true)
export const byFinger=()=>last?last==='touch':matchMedia('(hover:none),(pointer:coarse)').matches
export const words=(mouse,finger)=>byFinger()?finger:mouse
