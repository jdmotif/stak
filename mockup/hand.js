// Fingers have no Alt key and no right button. Everything that tells people what to do asks here which words fit.
let last='';addEventListener('pointerdown',e=>{last=e.pointerType},true);addEventListener('keydown',()=>{if(last==='touch'&&matchMedia('(hover:hover)').matches)last='mouse'},true)
export const byFinger=()=>last?last==='touch':matchMedia('(hover:none),(pointer:coarse)').matches
export const words=(mouse,finger)=>byFinger()?finger:mouse
const same=(from,to)=>from[0]===from[0].toUpperCase()?to[0].toUpperCase()+to.slice(1):to,keysOnly=/\b(Ctrl|Alt|Shift|Esc(ape)?|Enter|arrow keys?|keyboard|shortcuts?|hold Space)\b/i
// The same sentence for a finger: a click is a tap, and what only a keyboard can do is left out.
export function fit(text){
 if(typeof text!=='string'||!byFinger())return text;const parts=text.match(/[^.!?]+[.!?]*\s*/g)||[text],left=parts.filter(s=>!keysOnly.test(s)),t=left.length&&left.length<parts.length?left.join('').trim():text
 return t.replace(/ ?\((?:Ctrl|Alt|Shift)[^)]*\)/g,'').replace(/\bright[- ]click(?: on)?\b/gi,w=>same(w,'press and hold')).replace(/\bdouble[- ]click\b/gi,w=>same(w,'double-tap')).replace(/\bclick(s|ed|ing)?\b/gi,(w,e)=>same(w,{s:'taps',ed:'tapped',ing:'tapping'}[e]||'tap')).replace(/\bpoint at\b/gi,w=>same(w,'press'))
}
