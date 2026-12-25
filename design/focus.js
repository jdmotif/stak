// Focus mode: nothing but the artwork, with undo, the last tools and one clear way back. And the hint that a bar goes on beyond its edge.
import {button,h,icon,tool} from '../mockup/ui.js'
import {fit} from './touch.js'

export function focusMode(space,on=!('zen' in document.body.dataset)){
 const {app}=space;space.sheet='';app.state.set({open:false});document.body.toggleAttribute('data-zen',on);space.zenKey?.setAttribute('aria-pressed',String(on));space.focusBar?.remove();space.focusBar=null
 if(on){
  const key=(id,name,i)=>h('button.tool',{type:'button','aria-label':name,title:name,'data-tool':id,onclick:()=>{space.use(id);mark()}},icon(i||id)),mark=()=>{for(const b of bar.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',String(space.tool===b.dataset.tool))}
  const bar=space.focusBar=h('div.focusBar',{role:'toolbar','aria-label':'Focus mode'},tool('undo','Undo',()=>space.find('undo').run()),tool('redo','Redo',()=>space.find('redo').run()),h('i.bar'),key('select','Move'),key('brush','Brush'),key('eraser','Eraser'),key('hand','Move the view','pan'),h('i.bar'),button('Show controls',()=>focusMode(space,false),{cls:'primary',title:fit('Bring the panels back (Esc)')}))
  document.body.append(bar);mark()
 }
 space.refresh();requestAnimationFrame(()=>{space.desk.fit();app.stage?.fit()})
}
// A bar that is wider than the screen fades at the edge and gets a button that moves it along.
export function moreHint(bar){
 const go=n=>bar.scrollBy({left:n*bar.clientWidth*.7,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}),right=h('button.barMore',{type:'button','aria-label':'More actions',title:'More actions',onclick:()=>go(1)},icon('right2')),left=h('button.barMore.back',{type:'button','aria-label':'Back',title:'Back',onclick:()=>go(-1)},icon('left2'))
 bar.after(left,right);const look=()=>{const over=bar.scrollWidth-bar.clientWidth,at=bar.scrollLeft,shown=bar.offsetWidth>0&&getComputedStyle(bar).visibility==='visible';right.hidden=!shown||over-at<6;left.hidden=!shown||at<6;bar.toggleAttribute('data-goes',!right.hidden);bar.toggleAttribute('data-came',!left.hidden)}
 bar.addEventListener('scroll',look,{passive:true});new ResizeObserver(look).observe(bar);new MutationObserver(()=>requestAnimationFrame(look)).observe(bar,{childList:true,subtree:true});new MutationObserver(()=>requestAnimationFrame(look)).observe(document.body,{attributes:true,attributeFilter:['data-sheet','data-open','data-zen','data-space','data-preview']});look()
}
