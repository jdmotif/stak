// The panel and the bar of the retouch brushes.
import {words} from './touch.js'
import {patterns} from '../design-fx.mjs'
import {button,choice,follow,h,icon,note,select,slider,toggle} from '../mockup/ui.js'
import {fold} from './sides.js'
import {retouchKinds} from './retouch.js'
const parts=app=>{const {space}=app,o=()=>space.set.retouch;return {space,o,put:k=>v=>space.keep({retouch:{...o(),[k]:v}}),get:k=>()=>o()[k],tune:k=>v=>space.tune({[k]:v}),now:k=>()=>space.brush[k]}}
const size=p=>slider('Size',{get:()=>Math.sqrt(p.space.brush.size),set:v=>p.space.tune({size:Math.max(1,Math.round(v*v))}),min:1,max:Math.sqrt(1200),step:.1,show:v=>v*v,read:v=>Math.sqrt(v),unit:'px'})
const aim=app=>button('Pick the source',()=>{app.space.aiming=true;app.tell('Now tap the place to copy from.');app.space.panels(true)},{name:'dropper',cls:'outline',title:'The next click on the artboard is where to copy from'})
export function retouchBar(app,title){
 const p=parts(app),k=p.o().kind
 return h('div.kit',{},title,select('Retouch brush',Object.entries(retouchKinds).map(([id,v])=>[id,v.name]),{get:()=>k,set:p.put('kind')}),k==='clone'&&aim(app),size(p),slider('Strength',{get:p.now('opacity'),set:p.tune('opacity'),min:.02}),note(app.space.aiming?'Click the place to copy from.':retouchKinds[k].hint))
}
export function retouchSide(app){
 const p=parts(app),{o,put,get,space}=p,k=o().kind,ink=h('input',{type:'color','aria-label':'Pattern color'}),well=h('label.well.ink',{title:'Pattern color'},ink);ink.oninput=()=>space.setInk(ink.value);if(k==='pattern')follow(()=>{ink.value=space.ink;well.style.setProperty('--c',ink.value)})
 const row=h('div.options.retouch',{role:'group','aria-label':'Retouch brush'},Object.entries(retouchKinds).map(([id,v])=>h('button.tool',{type:'button','aria-pressed':String(id===k),onclick:()=>put('kind')(id)},icon(v.icon),h('span',{},v.name))))
 return fold('Retouch',row,note(k==='clone'?words(retouchKinds[k].hint,'Press “Pick the source” and tap where to copy from. Then paint.'):retouchKinds[k].hint),
  k==='clone'&&[h('div.row.tight',{},aim(app)),toggle('Keep the distance',{get:get('aligned'),set:put('aligned')}),toggle('Match the colors',{get:get('match'),set:put('match')}),o().match&&note('The copy fits itself to the colors around it when you let go.')],
  retouchKinds[k].make&&k!=='pattern'&&choice('Look at',[['all','All layers'],['this','This layer']],{get:get('from'),set:put('from')}),
  size(p),slider('Strength',{get:p.now('opacity'),set:p.tune('opacity'),min:.02}),slider('Hardness',{get:p.now('hardness'),set:p.tune('hardness')}),
  ['blur','sharpen'].includes(k)&&slider('Reach',{get:get('radius'),set:put('radius'),min:1,max:80,step:.5,show:v=>v,read:v=>v,unit:'px'}),
  ['lighten','darken'].includes(k)&&choice('Works on',[['shadows','Shadows'],['middle','Middle'],['highlights','Highlights']],{get:get('range'),set:put('range')}),
  k==='color'&&choice('Color',[[true,'Stronger'],[false,'Weaker']],{get:get('more'),set:put('more')}),
  k==='cutout'&&slider('Tolerance',{get:get('tolerance'),set:put('tolerance'),min:1,max:160,step:1,show:v=>v,read:v=>v,unit:''}),
  k==='pattern'&&[h('div.row.tight',{},well,select('Pattern',Object.entries(patterns),{get:get('look'),set:put('look')})),slider('Pattern size',{get:get('scale'),set:put('scale'),min:8,max:1000,step:1,show:v=>v,read:v=>v,unit:'px'})])
}
