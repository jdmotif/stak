// What only a small screen needs: panels that slide up from below in three heights, and a view with nothing but the artwork.
import {h} from '../mockup/ui.js'

export const phone=matchMedia('(max-width:900px)')
// A phone on its side.
export const flatPhone=matchMedia('(max-width:900px) and (max-height:520px)')
const steps=['low','half','full'],LOW=84
// The heights. Some of the artwork stays in view at every one of them.
export function heights(){const all=innerHeight,free=all-(all<520?150:172);return {low:LOW,half:Math.min(Math.round(all*.44),400,free),full:Math.max(LOW,Math.round(free-Math.min(150,free*.28)))}}
export function sheetGrip(space){
 let at='half',from=null;const root=document.documentElement,bar=h('i'),grip=h('button',{id:'grip',type:'button','aria-label':'Height of the panel',title:'Pull up for more room, pull down for more artwork'},bar)
 const put=(n,quiet)=>{at=n;grip.dataset.at=n;grip.setAttribute('aria-label','Height of the panel, '+{low:'compact',half:'half the screen',full:'expanded'}[n]);root.style.setProperty('--sheet',heights()[n]+'px');if(!quiet)requestAnimationFrame(()=>{space.desk?.fit();space.app.stage?.fit()})}
 const keep=n=>space.keep({sheetAt:n}),close=()=>{if(space.sheet)space.open('');else space.app.state.set({open:false})}
 grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);from={y:e.clientY,h:parseFloat(root.style.getPropertyValue('--sheet'))||heights().half,moved:false}}
 grip.onpointermove=e=>{if(!from)return;const d=from.y-e.clientY;if(Math.abs(d)>5)from.moved=true;if(from.moved)root.style.setProperty('--sheet',Math.max(20,Math.min(heights().full,from.h+d))+'px')}
 grip.onpointerup=e=>{if(!from)return;const {moved}=from,now=from.h+from.y-e.clientY;from=null;if(!moved)return;grip.held=true;setTimeout(()=>{grip.held=false});if(now<LOW*.6)return close();const all=heights();put(steps.reduce((a,b)=>Math.abs(all[b]-now)<Math.abs(all[a]-now)?b:a));keep(at)}
 grip.onpointercancel=()=>{from=null;put(at)}
 // A tap goes one step up, and from the largest back to half.
 grip.onclick=()=>{if(!grip.held){put(at==='full'?'half':steps[steps.indexOf(at)+1]);keep(at)}};grip.onkeydown=e=>{const n={ArrowUp:1,ArrowDown:-1}[e.key];if(!n)return;e.preventDefault();e.stopPropagation();const i=steps.indexOf(at)+n;if(i<0)return close();put(steps[Math.min(2,i)]);keep(at)}
 document.body.append(grip);put(space.set.sheetAt||'half',true);addEventListener('resize',()=>put(at,true));return {put,get at(){return at}}
}
// With the keyboard of the phone open, the page is only as high as what is still visible. Browsers that do this themselves are left alone.
export function keyboardRoom(space){const v=window.visualViewport;if(!v)return;const fit=()=>{if(v.scale>1.01)return;const gap=innerHeight-v.height;document.documentElement.style.setProperty('--app',phone.matches&&gap>90?Math.round(v.height)+'px':'');if(gap>90)scrollTo(0,0);requestAnimationFrame(()=>space.desk?.fit())};v.addEventListener('resize',fit)}
