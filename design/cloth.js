// The row of garment colors under the drawing table. It only changes what lies behind the artwork on the screen, like paper under
// a transparency. Nothing here is saved in the project, so no file can ever get this color as a background.
import {garmentColors,nameOf} from '../mockup/colors.js'
import {dye} from '../mockup/layers.js'
import {button,h,tool} from '../mockup/ui.js'
import * as E from './edit.js'

const names=['Jet Black','Pure White','Off White','Heather Grey','Charcoal','Washed Black','Sand','Navy','Forest Green','Burgundy','Royal Blue','Dusty Pink'],colors=names.map(n=>garmentColors.find(c=>c[0]===n))
let host,shown=''
export function clothRow(app){
 const s=app.state,d=s.design,on=!!d&&s.ui.space!=='mockup',own=Object.values(s.colorway?.colors||{})[0],look=app.under||'',key=on?[look,d.background,own,s.ui.space].join():'';if(key===shown&&host)return;shown=key
 if(!host)document.getElementById('desk').append(host=h('div.clothRow',{role:'group','aria-label':'Behind the artwork'}));if(!on)return
 const see=c=>{app.under=c;app.space.desk.draw('table');clothRow(app)},one=([n,c,finish],extra={})=>h('button.swatch',{type:'button',title:n,'aria-label':'See it on '+n,'aria-pressed':String(look===c),'data-under':c,style:{'--c':c},onclick:()=>see(look===c?'':c),...extra}),list=colors.some(c=>c[1]===own)||!own?colors:[[nameOf(own),own],...colors],name=look&&nameOf(look),finish=garmentColors.find(c=>c[1]===look)?.[2]||''
 // Three things that look alike are told apart in words: no background, a background that is part of the artwork, and this preview.
 const says=d.background?h('span.clothSays',{'data-kind':'ground'},h('b',{},'Document background '),d.background.toUpperCase()+', printed too'):look?h('span.clothSays',{'data-kind':'garment'},h('b',{},'Garment preview '),name+', never exported'):h('span.clothSays',{'data-kind':'clear'},h('b',{},'Transparent artwork '),'the checks are not printed')
 host.replaceChildren(...[h('div.clothDots',{},h('button.checks',{type:'button',title:'Transparent','aria-label':'Transparent, no garment color','aria-pressed':String(!look),onclick:()=>see('')}),list.map(c=>one(c))),says,...(d.background?[button('Make transparent',()=>E.edit(app,'Transparent background',q=>{q.background=null}),{cls:'link'})]:look&&look!==own?[button('Dye the garment',()=>dye(s,look,name,finish),{cls:'link',title:'Gives the 3D garment this color too'})]:[]),!d.background&&d.layers.length>0&&button('Check contrast',()=>app.space.find('contrast').run(),{cls:'link'})].filter(Boolean))
}
