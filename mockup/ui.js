// Small building blocks for the editor. A control reads its value from the project and writes it back, so undo keeps every field right.
import {fit} from './hand.js'
export function h(tag,props={},...kids){
 const [name,...cls]=tag.split('.'),e=document.createElement(name||'div');if(cls.length)e.className=cls.join(' ')
 for(const [k,v] of Object.entries(props||{})){
  if(v===undefined||v===null||v===false)continue
  if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='html')e.innerHTML=v;else if(k==='style')for(const p in v)e.style.setProperty(p,v[p]);else if(k==='data')Object.assign(e.dataset,v)
  else if(k in e&&!['list','form','width','height'].includes(k)&&typeof v!=='string')e[k]=v;else e.setAttribute(k,v===true?'':v)
 }
 e.append(...kids.flat(9).filter(k=>k!==null&&k!==undefined&&k!==false));return e
}
const paths={
 none:'M0 0',crop:'M7 2V17H22M2 7H17V22',contour:'M7 7H17V17H7ZM3 5V3H5M9 3H11M13 3H15M19 3H21V5M21 9V11M21 13V15M21 19V21H19M15 21H13M11 21H9M5 21H3V19M3 15V13M3 11V9',broom:'M14 3L10.5 11M6 11H15.5L18 20H4ZM8.5 20V16M12 20V15M15 20V17',patch:'M12 3L14.3 5.2L17.4 4.6L18.2 7.7L21 9.2L19.8 12L21 14.8L18.2 16.3L17.4 19.4L14.3 18.8L12 21L9.7 18.8L6.6 19.4L5.8 16.3L3 14.8L4.2 12L3 9.2L5.8 7.7L6.6 4.6L9.7 5.2ZM9 12L11.2 14.2L15 10',dots:'M5 5H5.2M10 5H10.3M15 5H15.4M19.5 5H20M5 10H5.3M10 10H10.5M15 10H15.6M19.5 10H20M5 15H5.4M10 15H10.6M15 15H15.7M5 20H5.6M10 20H10.7M15 20H15.8',worn:'M4 4H20V20H4ZM8 4L10 8L7 11L11 14M20 9L16 11L18 15M13 20L14 17',shadow:'M4 4H15V15H4ZM19 8V19H8M17 10V17H10',corner:'M4 20V12A8 8 0 0 1 12 4H20',ungroup:'M4 4H12V12H4ZM13 13H20V20H13ZM16 4H20V8M4 16V20H8',top2:'M5 4H19M12 20V8M6 14L12 8L18 14',bottom2:'M5 20H19M12 4V16M6 10L12 16L18 10',invert:'M4 4H20V20H4ZM4 20L20 4M9 7V11M7 9H11M14 16H18',
 prep:'M5 3H15L19 7V21H5ZM15 3V7H19M8.5 13L11 15.5L15.5 11', thumbs:'M4 5H10V11H4ZM13 6.5H20M13 9.5H17M4 14H10V20H4ZM13 15.5H20M13 18.5H17', panels:'M4 5H20V19H4ZM9 5V19', pin:'M12 14V21M8 4H16L15 10L18 14H6L9 10Z', dice:'M4 4H20V20H4ZM8.5 8.5H8.6M15.5 8.5H15.6M12 12H12.1M8.5 15.5H8.6M15.5 15.5H15.6', chat:'M4 5H20V16H11L6.5 20V16H4ZM8 9H16M8 12H13', models:'M12 3A3.5 3.5 0 1 0 12 10A3.5 3.5 0 1 0 12 3M4 21V18C4 14.5 8 13 12 13C16 13 20 14.5 20 18V21M8 17V21M16 17V21',garments:'M8 3L3 6L5 11L7 10V21H17V10L19 11L21 6L16 3C15 6 9 6 8 3Z',artwork:'M3 5H21V19H3ZM3 16L9 10L14 15L17 12L21 16M16 9H16.1',layers:'M12 3L21 8L12 13L3 8ZM3 12L12 17L21 12M3 16L12 21L21 16',colors:'M12 3L18 11A7 7 0 1 1 6 11Z',materials:'M4 4H20V20H4ZM4 9H20M4 15H20M9 4V20M15 4V20',effects:'M4 20L14 10M12 4L13.5 7.5L17 9L13.5 10.5L12 14L10.5 10.5L7 9L10.5 7.5ZM19 14L20 16.5L22 17L20 18L19 20L18 18L16 17L18 16.5Z',
 backgrounds:'M3 4H21V20H3ZM3 15H21M8 4V15',lighting:'M12 3V5M4.5 6.5L6 8M19.5 6.5L18 8M3 13H5M19 13H21M8 14A4 4 0 1 1 16 14L14.5 17H9.5ZM10 20H14',templates:'M3 3H11V13H3ZM14 3H21V9H14ZM14 12H21V21H14ZM3 16H11V21H3Z',settings:'M4 7H14M18 7H20M4 12H8M12 12H20M4 17H15M19 17H20M16 5V9M10 10V14M17 15V19',text:'M5 6V4H19V6M12 4V20M9 20H15',shape:'M4 4H13V13H4ZM11 11H20V20H11Z',
 undo:'M8 5L3 10L8 15M3 10H15A5 5 0 0 1 15 20H11',redo:'M16 5L21 10L16 15M21 10H9A5 5 0 0 0 9 20H13',share:'M4 12V20H20V12M12 15V3M8 7L12 3L16 7',shirt:'M8 3L2 7L5 11L7 10V21H17V10L19 11L22 7L16 3A4 4 0 0 1 8 3ZM10 14H14',back:'M14 5L7 12L14 19',eye:'M2 12C6 5 18 5 22 12C18 19 6 19 2 12ZM12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9',hidden:'M3 3L21 21M9.5 5.6C14 4.6 19 7 22 12C21 13.7 19.8 15 18.4 16M14.5 18.4C10 19.4 5 17 2 12C3 10.3 4.2 9 5.6 8',lock:'M6 11H18V21H6ZM8 11V8A4 4 0 0 1 16 8V11',open:'M6 11H18V21H6ZM8 11V8A4 4 0 0 1 15.5 6',
 download:'M12 3V15M7 10L12 15L17 10M4 20H20',upload:'M12 16V4M6 10L12 4L18 10M4 20H20',full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',keys:'M2 6H22V18H2ZM6 10H6.1M10 10H10.1M14 10H14.1M18 10H18.1M7 14H17',help:'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M9.5 9.5A2.5 2.5 0 1 1 12 12.5V14M12 17H12.1',play:'M7 4L20 12L7 20Z',pause:'M7 4H10V20H7ZM14 4H17V20H14Z',
 cut:'M7 9A2.8 2.8 0 1 1 7 3.4A2.8 2.8 0 0 1 7 9ZM7 20.6A2.8 2.8 0 1 1 7 15A2.8 2.8 0 0 1 7 20.6ZM9.2 7.8L20 18M9.2 16.2L20 6',
 repair:'M8.5 3.5L20.5 15.5A3.5 3.5 0 0 1 15.5 20.5L3.5 8.5A3.5 3.5 0 0 1 8.5 3.5ZM10.2 10.2V10.4M13.8 13.8V14M13.8 10.2V10.4M10.2 13.8V14',smudge:'M9 20L6 14A1.8 1.8 0 0 1 9 12.4L11 15V5A1.8 1.8 0 0 1 14.6 5V11L18.5 12.2A2.6 2.6 0 0 1 20.3 15.2L19 20M3 4Q6 2 7 5',drop:'M12 3Q18.5 10.5 18.5 14.5A6.5 6.5 0 0 1 5.5 14.5Q5.5 10.5 12 3Z',sharp:'M12 3L21 20H3ZM12 9V15',
 brush:'M20 3L10 13M9 12.5C6 12.5 6 16 5 18C4.6 18.9 4 19.5 3 20C7 21.5 12 20.5 12 15.6ZM12.6 11L14 12.4',eraser:'M13.5 4.5L20 11L11.5 19.5H7.5L4 16ZM9 9L15.5 15.5M11.5 19.5H20',dropper:'M13.5 6.5L17.5 10.5M15 8L18 5A1.9 1.9 0 0 1 20.7 7.7L17.5 10.8M14 7.5L5 16.5L4 20L7.5 19L16.5 10',turnright:'M4 20V12A5 5 0 0 1 9 7H20M15.5 2.5L20 7L15.5 11.5',swap:'M4 8H18L14 4M20 16H6L10 20',left1:'M15 6L9 12L15 18',right1:'M9 6L15 12L9 18',right2:'M8 4L16 12L8 20',left2:'M16 4L8 12L16 20',down1:'M6 9L12 15L18 9',
 plus:'M12 4V20M4 12H20',minus:'M4 12H20',close:'M5 5L19 19M19 5L5 19',trash:'M4 7H20M9 7V4H15V7M6 7L7 21H17L18 7M10 11V17M14 11V17',copy:'M9 9H20V20H9ZM5 15H4V4H15V5',flipx:'M12 3V21M9 7L3 17H9ZM15 7L21 17H15Z',flipy:'M3 12H21M7 9L17 3V9ZM7 15L17 21V15Z',ratio:'M9 7H6A4 4 0 0 0 6 17H9M15 7H18A4 4 0 0 1 18 17H15M8 12H16',reset:'M4 12A8 8 0 1 0 7 6M4 3V7H8',check:'M4 12L10 18L20 6',warn:'M12 3L22 20H2ZM12 10V14M12 17H12.1',info:'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 11V17M12 7H12.1',
 select:'M5 3L19 12L12 13.5L9 20Z',move:'M12 2V22M2 12H22M12 2L9 5M12 2L15 5M12 22L9 19M12 22L15 19M2 12L5 9M2 12L5 15M22 12L19 9M22 12L19 15',rotate:'M20 12A8 3.5 0 1 1 12 8.5M12 5.5L15 8.5L12 11.5',pan:'M8 12V6A1.5 1.5 0 0 1 11 6V11M11 11V4.5A1.5 1.5 0 0 1 14 4.5V11M14 11V6A1.5 1.5 0 0 1 17 6V14C17 18 15 21 11.5 21C8 21 7 19 4.5 14.5A1.5 1.5 0 0 1 7 13L8 14',zoom:'M10 4A6 6 0 1 0 10 16A6 6 0 1 0 10 4M15 15L21 21M10 7V13M7 10H13',
 left:'M4 3V21M7 7H19V11H7ZM7 14H14V18H7Z',center:'M12 3V21M5 7H19V11H5ZM8 14H16V18H8Z',right:'M20 3V21M5 7H17V11H5ZM10 14H17V18H10Z',top:'M3 4H21M7 7V19H11V7ZM14 7V14H18V7Z',middle:'M3 12H21M7 5V19H11V5ZM14 8V16H18V8Z',bottom:'M3 20H21M7 5V17H11V5ZM14 10V17H18V10Z',spacex:'M4 4V20M20 4V20M9 8H15V16H9Z',spacey:'M4 4H20M4 20H20M8 9H16V15H8Z',group:'M3 3H7M3 3V7M21 3H17M21 3V7M3 21H7M3 21V17M21 21H17M21 21V17M7 7H14V14H7ZM11 11H17V17H11Z',up:'M12 20V5M6 11L12 5L18 11',down:'M12 4V19M6 13L12 19L18 13',more:'M4 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M18 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0',search:'M10 4A6 6 0 1 0 10 16A6 6 0 1 0 10 4M15 15L21 21',compare:'M3 5H10V19H3ZM14 5H21V19H14Z',area:'M4 8V4H8M16 4H20V8M20 16V20H16M8 20H4V16M11 4H13M11 20H13M4 11V13M20 11V13',round:'M12 4A8 8 0 0 1 17 5.8M19.5 9A8 8 0 0 1 19.5 15M17 18.2A8 8 0 0 1 12 20M9 19.4A8 8 0 0 1 5 16M4 12A8 8 0 0 1 5.5 7.5M8 5A8 8 0 0 1 9 4.6',lasso:'M12 4C17 4 21 6.5 21 10C21 13.5 17 16 12 16C9.5 16 7 15.4 5.4 14.3M5.4 14.3C3.9 13.2 3 11.7 3 10C3 6.5 7 4 12 4M5.4 14.3A2 2 0 1 0 8 15.6M7.6 17C7.6 19 6.5 20.5 4.5 21',polygon:'M5 5L15 3L21 11L14 14L16 21L4 18Z',wand:'M4 20L14 10M16 8L14 10M17 2V6M15 4H19M20 10V13M18.5 11.5H21.5M10 3V5M9 4H11',areabrush:'M4 8V4H8M4 16V20H8M20 8V4H16M20 12L13 19L10 20L11 17L18 10Z',
 pen:'M12 3L18 12L14.5 19H9.5L6 12ZM12 3V12M12 12A1.4 1.4 0 1 0 12 14.8A1.4 1.4 0 1 0 12 12M9 21.5H15',bucket:'M11 4L19 12L12 19A2 2 0 0 1 9 19L4 14A2 2 0 0 1 4 11ZM11 4L8.5 1.5M4 12.5H18.5M21 15C22.5 17.5 22.5 19 21 19.5C19.5 19 19.5 17.5 21 15',bend:'M3 7C8 3 16 3 21 7V19C16 15 8 15 3 19ZM3 13C8 9 16 9 21 13M12 4V16',mask:'M3 4H21V20H3ZM12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7M12 7V17M12 9H15.8M12 12H17M12 15H15.8',clip:'M5 4V13H15M11 9L15 13L11 17M5 20H19',tone:'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 3V21M12 7H19M12 11H21M12 15H20.4',link:'M10 14L14 10M9 8L11 6A4 4 0 0 1 17.5 12L16 13.5M15 16L13 18A4 4 0 0 1 6.5 12L8 10.5',reuse:'M4 4H12V12H4ZM12 12H20V20H12ZM15 4H20V9M20 4L15 9M9 20H4V15M4 20L9 15',
 one:'M5 5H19V19H5Z',map:'M8 3L3 6V11H6V21H18V11H21V6L16 3C15 6 9 6 8 3ZM9.5 11H14.5V16H9.5Z',ruler:'M3 15L15 3L21 9L9 21ZM7 11L9 13M10 8L13 11M13 5L15 7',plates:'M4 4H15V15H4ZM9 15V20H20V9H15',list:'M9 6H20M9 12H20M9 18H20M4 6H5M4 12H5M4 18H5',join2:'M4 4H14V10H20V20H10V14H4Z',cut2:'M4 4H14V10H10V14H4ZM14 14H20V20H10V17',meet2:'M4 4H14V10M4 4V14H10M10 10H14V14H10ZM14 14H20V20H10V17',none2:'M4 4H14V10H10V14H4ZM14 10H20V20H10V14H14Z',history:'M4 12A8 8 0 1 0 7 6M4 3V7H8M12 7V12L15.5 14',camera:'M3 7H8L10 4H14L16 7H21V19H3ZM12 9.5A3.5 3.5 0 1 0 12 16.5A3.5 3.5 0 1 0 12 9.5',italic:'M10 4H18M6 20H14M14 4L10 20',under:'M7 4V11A5 5 0 0 0 17 11V4M5 20H19',strike:'M4 12H20M16 7C15 5 13 4 11.5 4C9 4 7.5 5.5 7.5 7.5M8 17C9 19 10.5 20 12.5 20C15 20 16.5 18.5 16.5 16.5',curve:'M3 20C9 20 9 4 21 4M3 20H3.1M21 4H21.1',grip:'M9 5H9.1M15 5H15.1M9 12H9.1M15 12H15.1M9 19H9.1M15 19H15.1',edit:'M4 20L5 15L16 4L20 8L9 19Z',fold:'M15 5L8 12L15 19',star:'M12 3L14.7 9L21 9.7L16.3 14L17.6 20.5L12 17.2L6.4 20.5L7.7 14L3 9.7L9.3 9Z'
}
export const icon=name=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.innerHTML='<path d="'+(paths[name]||paths.info)+'"/>';return s}
export const button=(label,onclick,{name,cls='',title,...rest}={})=>h('button'+(cls?'.'+cls.split(' ').join('.'):''),{type:'button',onclick,title,...rest},name&&icon(name),label&&h('span',{},label))
export const tool=(name,label,onclick,{cls='',...rest}={})=>h('button.tool'+(cls?'.'+cls:''),{type:'button',title:label,'aria-label':label,onclick,...rest},icon(name))
let live=null
// Collects the controls made inside `make`, so they can be brought up to date together.
export function collect(make){const old=live,list=live=[];try{return {node:make(),refresh:()=>{for(const fn of list)fn()}}}finally{live=old}}
export const follow=fn=>{live?.push(fn);fn()}
const busy=e=>document.activeElement===e
// The name of a number can be pulled sideways to change it. With Shift it moves in fine steps.
function scrub(name,{get,set,per,done}){
 let from=null;name.classList.add('scrub');name.title='Pull sideways to change it, with Shift in fine steps'
 name.onpointerdown=e=>{if(e.button||e.pointerType==='touch')return;e.preventDefault();name.setPointerCapture(e.pointerId);from={x:e.clientX,v:get(),on:false}}
 name.onpointermove=e=>{if(!from||!from.on&&Math.abs(e.clientX-from.x)<3)return;from.on=true;from.v+=(e.clientX-from.x)*per()*(e.shiftKey?.1:1);from.x=e.clientX;set(from.v)}
 name.onpointerup=name.onpointercancel=()=>{const on=from?.on;from=null;if(on)done?.()};name.onclick=e=>{if(e.detail)e.preventDefault()}
}
// While something runs, its button says so and can't be pressed twice.
export async function busyWith(b,run){if(b.getAttribute('aria-busy'))return;b.setAttribute('aria-busy','true');b.disabled=true;try{return await run()}finally{b.removeAttribute('aria-busy');b.disabled=false}}
export function slider(label,{get,set,min=0,max=1,step=.01,show=v=>Math.round(v*100),read=v=>v/100,unit='%',done,base}){
 const range=h('input',{type:'range',min:String(min),max:String(max),step:String(step),'aria-label':label}),field=h('input.num',{type:'text',inputmode:'decimal','aria-label':label+' value'})
 const paint=()=>{const v=get();if(v===undefined)return;range.value=v;range.style.setProperty('--at',(v-min)/(max-min)*100+'%');if(!busy(field))field.value=String(+show(v).toFixed(2))}
 // A double click brings back the usual value, or else the one it had when the panel opened.
 const usual=base??get(),use=v=>{set(Math.min(max,Math.max(min,v)));paint()};range.ondblclick=()=>{if(usual===undefined)return;use(usual);done?.()};range.title=fit('Double-click to go back to ')+(usual===undefined?'the start':+show(usual).toFixed(2)+unit)
 range.oninput=()=>{set(Number(range.value));paint()};range.onchange=()=>done?.()
 field.onchange=()=>{const v=read(parseFloat(field.value.replace(',','.')));if(Number.isFinite(v))set(Math.min(max,Math.max(min,v)));field.blur();paint();done?.()}
 field.onkeydown=e=>{if(e.key==='Enter')field.blur();const n={ArrowUp:1,ArrowDown:-1}[e.key];if(n){e.preventDefault();use(read(parseFloat(field.value)+n*(e.shiftKey?10:e.altKey?.1:1)));field.value=String(+show(get()).toFixed(2));done?.()}}
 const name=h('span',{},label);scrub(name,{get,set:use,per:()=>(max-min)/240,done})
 follow(paint);return h('div.slider',{},name,h('label.value',{},field,unit&&h('i',{},unit)),range)
}
export function number(label,{get,set,unit=()=>'',step=1,places=2}){
 const field=h('input',{type:'text',inputmode:'decimal','aria-label':label}),u=h('i'),paint=()=>{u.textContent=unit();if(!busy(field)){const v=get();field.value=v===undefined?'':String(+v.toFixed(places))}}
 const apply=()=>{const v=parseFloat(field.value.replace(',','.'));if(Number.isFinite(v)&&Math.abs(v-get())>10**-places/2)set(v)}
 field.onchange=apply;field.onblur=paint;field.onkeydown=e=>{if(e.key==='Enter'){apply();field.select()}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();set(get()+(e.key==='ArrowUp'?1:-1)*step*(e.shiftKey?10:e.altKey?.1:1));field.value=String(+get().toFixed(places))}}
 const name=h('span',{},label);scrub(name,{get,set:v=>{set(v);paint()},per:()=>step})
 follow(paint);return h('label.number',{},name,field,u)
}
export function select(label,options,{get,set}){
 const s=h('select',{'aria-label':label}),fill=(list,to)=>to.append(...list.map(([v,t])=>Array.isArray(t)?h('optgroup',{label:v},t.map(([a,b])=>h('option',{value:a},b))):h('option',{value:v},t)));fill(options,s)
 s.onchange=()=>set(s.value);follow(()=>{s.value=get()??''});return h('label.field',{},h('span',{},label),s)
}
export function toggle(label,{get,set},note){const c=h('input',{type:'checkbox'});c.onchange=()=>set(c.checked);follow(()=>{c.checked=!!get()});return h('label.toggle',{},c,h('b'),h('span',{},label,note&&h('small',{},fit(note))))}
export function choice(label,options,{get,set}){
 const kids=options.map(([v,t,i])=>button(i?'':t,()=>set(v),{name:i,title:t,'aria-label':t}));follow(()=>options.forEach(([v],n)=>kids[n].setAttribute('aria-pressed',String(get()===v))))
 return h('div.choice',{role:'group','aria-label':label},kids)
}
export function input(label,{get,set,rows,max=80,placeholder=''}){
 const f=h(rows?'textarea':'input',{maxlength:String(max),placeholder,...(rows?{rows:String(rows)}:{type:'text'})});f.oninput=()=>set(f.value);follow(()=>{if(!busy(f))f.value=get()??''});return h('label.field',{},h('span',{},label),f)
}
export const section=(title,...kids)=>h('section.block',{},title&&h('h3',{},title),...kids)
export const note=(...kids)=>h('p.note',{},...kids.map(fit))
// What was typed, as a full color: #abc, abc, #aabbcc or 12, 34, 56. Nothing when it is no color.
export function readColor(text){
 let v=text.trim().toLowerCase();const n=v.match(/^(?:rgb\()?\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)?$/);if(n)return '#'+n.slice(1).map(x=>Math.min(255,x).toString(16).padStart(2,'0')).join('')
 v=v.replace(/^#?/,'#');if(/^#[\da-f]{3}$/.test(v))v='#'+[...v.slice(1)].map(x=>x+x).join('');return /^#[\da-f]{6}$/.test(v)?v:null
}
const recentKey='stak.mockup.recent'
export const recent=()=>{try{return JSON.parse(localStorage.getItem(recentKey)||'[]').filter(c=>/^#[\da-f]{6}$/.test(c)).slice(0,12)}catch{return []}}
export const remember=c=>{try{localStorage.setItem(recentKey,JSON.stringify([c,...recent().filter(x=>x!==c)].slice(0,12)))}catch{}}
export const swatch=(c,name,set,on)=>h('button.swatch',{type:'button',title:name,'aria-label':name,'aria-pressed':on===undefined?undefined:String(on),style:{'--c':c},onclick:()=>set(c)})
// One color: a field that opens the picker, and its code.
export function color(label,{get,set,saved,presets=[],alpha}){
 const pick=h('input',{type:'color','aria-label':label+' picker'}),hex=h('input.hex',{type:'text',maxlength:'22','aria-label':label+' HEX',spellcheck:'false'});pick.more={saved,presets,alpha}
 const use=c=>{set(c);remember(c);paint()},paint=()=>{const c=get()||'#000000';pick.value=c;pick.parentNode?.style.setProperty('--c',c);if(!busy(hex))hex.value=c.toUpperCase()}
 pick.oninput=()=>{set(pick.value);paint()};pick.onchange=()=>use(pick.value)
 hex.onchange=()=>{const c=readColor(hex.value);if(c)use(c);hex.blur();paint()};hex.onkeydown=e=>{if(e.key==='Enter')hex.blur()}
 const node=h('div.color',{},h('span',{},label),h('label.well',{title:'Choose a color'},pick),hex);follow(paint);return node
}
// A box over the editor. It closes with Escape, its cross or a click outside.
export function dialog(title,body,{actions=[],cls='',onclose}={}){
 const d=h('dialog'+(cls?'.'+cls:''),{'aria-label':title},h('header',{},h('h2',{},title),tool('close','Close',()=>d.close())),h('div.body',{},body),actions.length?h('footer',{},actions):null)
 d.addEventListener('close',()=>{onclose?.();d.remove()});d.addEventListener('pointerdown',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)d.close()});document.body.append(d);d.showModal();return d
}
export const ask=(title,text,{yes='Continue',no='Cancel',danger=false}={})=>new Promise(resolve=>{let answer=false;const d=dialog(title,h('p',{},text),{cls:'small',onclose:()=>resolve(answer),actions:[button(no,()=>d.close(),{cls:'outline'}),button(yes,()=>{answer=true;d.close()},{cls:danger?'danger':'primary'})]})})
let bar=null
export function toast(text,{action,run,bad=false,time=5200}={}){
 bar?.remove();const t=bar=h('div.toast'+(bad?'.bad':''),{role:bad?'alert':'status'},h('span',{},fit(text)),action&&button(action,()=>{t.remove();run()},{cls:'link'}),tool('close','Dismiss',()=>t.remove()));document.body.append(t);setTimeout(()=>t.remove(),action?Math.max(time,7000):time)
 // Over an open window it goes to the very top, and it sits just above the controls at the bottom instead of on them.
 if(document.querySelector('dialog[open]')&&t.showPopover){t.popover='manual';t.showPopover()}const table=document.getElementById('table')||document.getElementById('booth'),place=table?.getBoundingClientRect();if(matchMedia('(max-width:900px)').matches){const box=document.querySelector('dialog[open]')?null:place?.height>80&&place;t.style.setProperty('--off',Math.max(8,box?innerHeight-box.bottom+8:12)+'px')}
 // A finger or a mouse can push it away.
 let from=null;t.onpointerdown=e=>{if(e.target.closest('button'))return;from=e.clientX;t.setPointerCapture(e.pointerId)};t.onpointermove=e=>{if(from===null)return;const x=e.clientX-from;t.style.transform='translateX('+x+'px)';t.style.opacity=String(Math.max(.2,1-Math.abs(x)/220))};t.onpointerup=t.onpointercancel=e=>{if(from===null)return;const x=e.clientX-from;from=null;if(Math.abs(x)>70)return t.remove();t.style.transform=t.style.opacity=''}
}
