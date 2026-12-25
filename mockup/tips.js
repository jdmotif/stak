// Help on every control that shows only an icon or a short name: what it is, what it does and its key.
// It reads the ordinary title, so screen readers and tests keep finding it, and shows more than the browser would.
import {h} from './ui.js'

let about=()=>'',box=null,wait=0,on=null,tab=0,done=''
// The studio gives the sentence that belongs to a name.
export const explain=fn=>{about=fn}
export function hideTip(){clearTimeout(wait);wait=0;if(on){if(on.dataset.title&&!on.title)on.title=on.dataset.title;delete on.dataset.title;on=null}box?.remove();box=null}
function show(e){
 const text=e.title||e.dataset.title;if(!text||!e.isConnected)return;const [,name,key]=text.match(/^(.*?)(?: \(([^()]{1,24})\))?$/s),more=e.dataset.about||about(name,e)||''
 on=e;e.dataset.title=text;e.title='';box=h('div.tip',{role:'tooltip',popover:'manual'},h('b',{},name),key&&h('kbd',{},key),more&&more!==name&&h('p',{},more));(e.closest('dialog')||document.body).append(box);box.showPopover?.()
 const a=e.getBoundingClientRect(),w=box.offsetWidth,t=box.offsetHeight,side=e.closest('#tools,#rail');let x=side?a.right+8:a.left+a.width/2-w/2,y=side?a.top+a.height/2-t/2:a.bottom+8;if(!side&&y+t>innerHeight-6)y=a.top-t-8
 box.style.left=Math.min(innerWidth-w-6,Math.max(6,x))+'px';box.style.top=Math.min(innerHeight-t-6,Math.max(6,y))+'px'
}
export function tips(){
 const find=e=>e.target.closest?.('[title],[data-title]')
 addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!matchMedia('(hover:hover)').matches)return;const t=find(e);if(t===on)return;const name=t&&(t.title||t.dataset.title);if(name&&name===done)return;done='';const quick=!!box;hideTip();if(t&&t.matches('button,a,label,summary,select,[data-about],canvas,span'))wait=setTimeout(()=>show(t),quick?80:480)},{passive:true})
 addEventListener('focusin',e=>{hideTip();const t=find(e);if(performance.now()-tab<400&&t&&t===e.target&&t.matches(':focus-visible')&&t.matches('button,a'))wait=setTimeout(()=>show(t),500)})
 // No help for a button that was just pressed, until the pointer has been somewhere else. Keyboard help follows the Tab key.
 addEventListener('pointerdown',e=>{const t=find(e);done=t&&(t.title||t.dataset.title)||''},{passive:true,capture:true});addEventListener('keydown',e=>{if(e.key==='Tab')tab=performance.now()},{passive:true,capture:true})
 for(const n of ['pointerdown','keydown','wheel','focusout'])addEventListener(n,hideTip,{passive:true,capture:true});document.addEventListener('pointerleave',hideTip)
}
