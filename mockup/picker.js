// The color picker of the studio. It takes the place of the browser's own window for every color field:
// the field stays a normal one, so everything that listens to it keeps working.
import {h,icon,readColor,recent,remember} from './ui.js'

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),two=n=>Math.round(n).toString(16).padStart(2,'0')
export const rgbOf=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),hexOf=v=>'#'+v.map(two).join('')
export function toHsv([r,g,b]){r/=255;g/=255;b/=255;const most=Math.max(r,g,b),d=most-Math.min(r,g,b);let t=0;if(d)t=most===r?((g-b)/d+6)%6:most===g?(b-r)/d+2:(r-g)/d+4;return [t*60,most?d/most:0,most]}
export function fromHsv([t,s,v]){const f=n=>{const k=(n+t/60)%6;return (v-v*s*Math.max(0,Math.min(k,4-k,1)))*255};return [f(5),f(3),f(1)]}
let now=null,rows=()=>[]
// The studio tells which colors belong next to the picker, for example the ones in the open artwork.
export const offer=fn=>{rows=fn}
export const closePicker=()=>now?.close()
export function openPicker(field,{at=field}={}){
 if(now?.field===field)return now.close();now?.close()
 const first=field.value,host=field.closest('dialog')||document.body;let hsv=toHsv(rgbOf(first)),live=first,view=picker.view||'rgb'
 const send=kind=>field.dispatchEvent(new Event(kind,{bubbles:true}))
 const dot=h('i.dot'),square=h('div.square',{tabindex:'0',role:'slider','aria-label':'Strength and brightness','aria-valuemin':'0','aria-valuemax':'100'},dot)
 const hue=h('input',{type:'range',min:'0',max:'360',step:'1','aria-label':'Hue'}),code=h('input.hex',{type:'text',maxlength:'22',spellcheck:'false','aria-label':'Color code'}),parts=[0,1,2].map(()=>h('input',{type:'text',inputmode:'numeric',maxlength:'3'})),names=parts.map(()=>h('span')),swap=h('button.mode',{type:'button',title:'Change between RGB and HSB'}),was=h('button',{type:'button',title:'Back to the color from before',style:{'--c':first}}),is=h('i'),lists=h('div.lists')
 const set=(c,{keep=false,kind='input'}={})=>{live=c;if(!keep)hsv=(([t,s,v])=>[s&&v?t:hsv[0],v?s:hsv[1],v])(toHsv(rgbOf(c)));if(field.value!==c||kind==='change'){field.value=c;send('input')}if(kind==='change'){send('change');remember(c);fill()}paint()}
 const paint=()=>{
  const [t,s,v]=hsv,busy=e=>document.activeElement===e;box.style.setProperty('--hue','hsl('+t+' 100% 50%)');box.style.setProperty('--now',live);dot.style.left=s*100+'%';dot.style.top=(1-v)*100+'%';hue.value=t;square.setAttribute('aria-valuenow',String(Math.round(s*100)));square.setAttribute('aria-valuetext',Math.round(s*100)+'% strong, '+Math.round(v*100)+'% bright')
  if(!busy(code))code.value=live.toUpperCase();swap.textContent=view==='rgb'?'RGB':'HSB';const nums=view==='rgb'?rgbOf(live):[t,s*100,v*100],words=view==='rgb'?['Red','Green','Blue']:['Hue','Strength','Brightness'];parts.forEach((p,i)=>{p.setAttribute('aria-label',words[i]);p.title=words[i];names[i].textContent=words[i][0];if(!busy(p))p.value=String(Math.round(nums[i]))})
  for(const b of lists.querySelectorAll('.swatch'))b.setAttribute('aria-pressed',String(b.dataset.c===live))
 }
 const mix=(s,v,kind)=>{hsv=[hsv[0],clamp(s),clamp(v)];set(hexOf(fromHsv(hsv)),{keep:true,kind})}
 const drag=e=>{const r=square.getBoundingClientRect();mix((e.clientX-r.x)/r.width,1-(e.clientY-r.y)/r.height)}
 square.onpointerdown=e=>{if(e.button)return;e.preventDefault();square.focus({preventScroll:true});square.setPointerCapture(e.pointerId);drag(e);square.onpointermove=drag};square.onpointerup=square.onpointercancel=()=>{square.onpointermove=null;set(live,{keep:true,kind:'change'})}
 square.onkeydown=e=>{const by=e.shiftKey?.1:.01,x={ArrowLeft:-by,ArrowRight:by}[e.key]||0,y={ArrowDown:-by,ArrowUp:by}[e.key]||0;if(x||y){e.preventDefault();e.stopPropagation();mix(hsv[1]+x,hsv[2]+y,'change')}}
 hue.oninput=()=>{hsv[0]=+hue.value%360;set(hexOf(fromHsv(hsv)),{keep:true})};hue.onchange=()=>set(live,{keep:true,kind:'change'})
 const typed=f=>{f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')f.blur();if(e.key==='Escape')close()}};typed(code);code.onchange=()=>{const c=readColor(code.value);code.blur();c?set(c,{kind:'change'}):paint()}
 parts.forEach(p=>{typed(p);p.onchange=()=>{const n=parts.map(x=>parseFloat(x.value)||0);p.blur();if(view==='rgb')set(hexOf(n.map(x=>clamp(x,0,255))),{kind:'change'});else{hsv=[clamp(n[0],0,360)%360,clamp(n[1]/100),clamp(n[2]/100)];set(hexOf(fromHsv(hsv)),{keep:true,kind:'change'})}}})
 swap.onclick=()=>{view=picker.view=view==='rgb'?'hsb':'rgb';paint()};was.onclick=()=>set(first,{kind:'change'})
 // Rows of colors: from this field, from the open artwork, and the ones used lately.
 const chip=(c,name=c.toUpperCase())=>h('button.swatch',{type:'button',title:name,'aria-label':name,'data-c':c,style:{'--c':c},onclick:()=>set(c,{kind:'change'})}),{saved,presets,alpha}=field.more||{}
 const fill=()=>{
  const own=saved?.get()||[],all=[...rows(field),presets?.length&&['Colors',presets],own.length&&['Saved',own.map(c=>[c])],recent().length&&['Recent',recent().map(c=>[c])]].filter(Boolean)
  lists.replaceChildren(...all.map(([t,cs])=>h('div',{},h('small',{},t),h('div.row',{},cs.map(([c,n])=>chip(c.toLowerCase(),n))))));paint()
 }
 const keep=saved&&h('button.link',{type:'button',onclick:()=>{const own=saved.get();saved.set(own.includes(live)?own.filter(x=>x!==live):[...own,live].slice(-40));fill()}},'Save or forget this color')
 // How see-through it is, for things that can be.
 const clear=alpha&&h('input',{type:'range',min:'0',max:'100',step:'1','aria-label':alpha.name}),clearNum=alpha&&h('input',{type:'text',inputmode:'numeric',maxlength:'3','aria-label':alpha.name+' in percent'}),showClear=()=>{const v=Math.round(alpha.get()*100);clear.value=v;clearNum.value=String(v)};if(alpha){typed(clearNum);clear.oninput=()=>{alpha.set(+clear.value/100);showClear()};clearNum.onchange=()=>{const v=parseFloat(clearNum.value);if(Number.isFinite(v))alpha.set(clamp(v/100));clearNum.blur();showClear()};showClear()}
 const drop=h('button.tool',{type:'button',title:'Pick from the screen','aria-label':'Pick from the screen',hidden:!('EyeDropper' in window),onclick:async()=>{try{const {sRGBHex}=await new EyeDropper().open();const c=readColor(sRGBHex);if(c)set(c,{kind:'change'})}catch{}}},icon('dropper'))
 const box=h('div.picker',{role:'dialog','aria-label':(field.getAttribute('aria-label')||'Color').replace(/ picker$/,''),popover:'manual'},h('header',{},h('b',{},(field.getAttribute('aria-label')||'Color').replace(/ picker$/,'')),h('button.tool',{type:'button',title:'Close','aria-label':'Close color picker',onclick:()=>close()},icon('close'))),square,h('div.hues',{},hue),h('div.values',{},h('div.pairOf',{},is,was),h('label.code',{},code),drop),h('div.nums',{},swap,parts.map((p,i)=>h('label',{},names[i],p))),alpha&&h('div.clear',{},h('span',{},alpha.name),h('i',{},clear),h('label',{},clearNum,h('small',{},'%'))),lists,keep)
 const place=()=>{
  if(matchMedia('(max-width:700px)').matches){box.dataset.sheet='';return}const a=at.getBoundingClientRect(),w=box.offsetWidth,t=box.offsetHeight;let x=a.left-w-10,y=a.top-60;if(x<8){x=a.right+10;if(x+w>innerWidth-8){x=clamp(a.left,8,innerWidth-w-8);y=a.bottom+8;if(y+t>innerHeight-8)y=a.top-t-8}}
  box.style.left=clamp(x,8,Math.max(8,innerWidth-w-8))+'px';box.style.top=clamp(y,8,Math.max(8,innerHeight-t-8))+'px'
 }
 const away=e=>{if(!box.contains(e.target)&&e.target!==field&&!field.parentNode?.contains(e.target))close()},key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();field.focus({preventScroll:true})}}
 const close=()=>{if(now?.box!==box)return;now=null;document.removeEventListener('pointerdown',away,true);document.removeEventListener('keydown',key,true);host.removeEventListener('close',close);if(live!==first)remember(live);box.remove();delete field.dataset.picking}
 host.append(box);box.showPopover?.();now={box,field,close};field.dataset.picking='';fill();place();document.addEventListener('pointerdown',away,true);document.addEventListener('keydown',key,true);host.addEventListener('close',close);square.focus({preventScroll:true});return now
}
export const picker={view:'rgb'}
// Every color field on the page opens this picker, also the ones made later.
export function colorFields(){
 addEventListener('click',e=>{const f=e.target;if(f.matches?.('input[type=color]')&&!f.disabled){e.preventDefault();openPicker(f)}},true)
}
