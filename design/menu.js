// A menu that opens where it is needed: next to the pointer, under a button, or from below on a phone.
import {h,icon} from '../mockup/ui.js'

let now=null
export const closeMenu=()=>now?.()
// Each entry is a line ('-'), a title ({title}) or an action. `off` says why it can't be used now, and stays readable.
export function menu(items,{x=0,y=0,at=null,label='Actions',tell}={}){
 closeMenu();const back=document.activeElement,rows=[],find=items.filter(i=>i&&i!=='-'&&!i.title).length>11&&h('input',{type:'search',placeholder:'Type to find an action','aria-label':'Find an action in this menu',autocomplete:'off',spellcheck:'false'}),list=items.filter(Boolean).filter((x,i,a)=>x!=='-'||i&&a[i+1]&&a[i+1]!=='-'&&a[i-1]!=='-')
 const box=h('div.menu',{role:'menu','aria-label':label,popover:'manual',tabindex:'-1'},find,list.map(it=>{
  if(it==='-')return h('hr');if(it.title)return h('small',{},it.title)
  const b=h('button',{type:'button',role:'menuitem',tabindex:'-1','aria-disabled':it.off?'true':null,'aria-checked':it.on===undefined?null:String(!!it.on),'data-danger':it.danger||null,onclick:()=>{if(it.off){tell?.(it.off);return}close();it.run()}},icon(it.icon||(it.on?'check':'none')),h('span',{},it.name,(it.off||it.about)&&h('em',{},it.off||it.about)),it.keys&&h('kbd',{},it.keys));if(it.pic)b.querySelector('svg').replaceWith(it.pic);rows.push(b);return b
 }))
 // Typing narrows a long menu down.
 const sift=()=>{const q=find.value.trim().toLowerCase();box.toggleAttribute('data-sifted',!!q);for(const b of rows)b.hidden=!!q&&!b.querySelector('span').firstChild.textContent.toLowerCase().includes(q)},seen=()=>rows.filter(b=>!b.hidden);if(find)find.oninput=sift
 // The finger that opened the menu by a long press may lift on top of an entry. Only a press that began in the menu counts.
 let began=false;box.addEventListener('pointerdown',()=>{began=true},true);box.addEventListener('click',e=>{if(!began&&e.detail){e.preventDefault();e.stopPropagation()}},true)
 const away=e=>{if(!box.contains(e.target)){if(at?.contains(e.target))e.preventDefault();close()}},key=e=>{
  const rows=seen(),i=rows.indexOf(document.activeElement);if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();e.stopPropagation();close();back?.focus?.({preventScroll:true})}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();rows[i<0?e.key==='ArrowDown'?0:rows.length-1:(i+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length]?.focus()}
  else if(find&&document.activeElement===find){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();rows.find(b=>b.getAttribute('aria-disabled')!=='true')?.click()}}else if(e.key==='Home'||e.key==='End'){e.preventDefault();rows.at(e.key==='Home'?0:-1).focus()}
  else if(find&&(e.key.length===1&&e.key!==' '||e.key==='Backspace')&&!e.ctrlKey&&!e.metaKey){e.stopPropagation();find.focus()}
  else if(/^[a-z]$/i.test(e.key)&&!e.ctrlKey&&!e.metaKey){e.stopPropagation();const order=[...rows.slice(i+1),...rows.slice(0,i+1)];order.find(b=>b.querySelector('span').textContent.toLowerCase().startsWith(e.key.toLowerCase()))?.focus()}else if(!['Enter',' '].includes(e.key))e.stopPropagation()}
 const close=()=>{if(now!==close)return;now=null;document.removeEventListener('pointerdown',away,true);document.removeEventListener('keydown',key,true);removeEventListener('resize',close);box.remove();if(at)at.setAttribute('aria-expanded','false')}
 (at?.closest('dialog')||document.body).append(box);box.showPopover?.();now=close;document.addEventListener('keydown',key,true);box.addEventListener('contextmenu',e=>e.preventDefault());setTimeout(()=>{document.addEventListener('pointerdown',away,true);addEventListener('resize',close)})
 if(matchMedia('(max-width:700px)').matches)box.dataset.sheet='';else{
  const w=box.offsetWidth,t=box.offsetHeight;if(at){const r=at.getBoundingClientRect();x=Math.min(r.left,r.right-Math.min(w,r.width));y=r.bottom+4;if(x+w>innerWidth-8)x=r.right-w;if(y+t>innerHeight-8)y=Math.max(8,r.top-t-4)}
  box.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';box.style.top=Math.max(8,Math.min(y,innerHeight-t-8))+'px'
 }
 at?.setAttribute('aria-expanded','true');const first=()=>now===close&&!box.contains(document.activeElement)&&rows.find(b=>b.getAttribute('aria-disabled')!=='true')?.focus({preventScroll:true});first();setTimeout(first,30) // The press that opened the menu may take the focus back.
 return close
}
