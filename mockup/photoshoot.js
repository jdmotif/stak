import {locations} from './background.js'
// The choices for a photo on a model: who wears the design, the pose, the background color, and the favorites.
import {cast,modelPhoto,models,modelTitle,posesOf} from './models.js'
import {button,h,section,note} from './ui.js'

const walls=[['Original',''],['White','#ffffff'],['Light grey','#d5d7db'],['Charcoal','#26282c'],['Sky','#a5c6ea'],['Blush','#f1c3cf'],['Sage','#b3c3a9'],['Scarlet','#c8202b']]
const crop=m=>m.name.includes('crop top')
const candid=m=>crop(m)||m.id.endsWith('live')||m.name.startsWith('Fitted')
const favorites=new Set()
try{for(const id of JSON.parse(localStorage.getItem('stakFavoriteShots')||'[]'))favorites.add(id)}catch{}

// One card for each person, in the same pose as the photo on screen. Favorites shows every photo with a star.
// cards(list, label) makes the cards.
export function library(cards,model,state){
 const row=h('div.choice.castFilter',{role:'group','aria-label':'Photo filters'}),box=h('div')
 const at=posesOf(model).indexOf(model),people=cast.map(name=>{const all=models.filter(m=>m.series===name);return all[at]||all[0]})
 const star=button('',()=>{
  if(favorites.has(model.id))favorites.delete(model.id)
  else favorites.add(model.id)
  try{localStorage.setItem('stakFavoriteShots',JSON.stringify([...favorites]))}catch{}
  refresh()
 },{cls:'link'})
 function refresh(){
  const saved=favorites.has(model.id)
  star.textContent=saved?'★ Favorited':'☆ Favorite'
  star.setAttribute('aria-pressed',String(saved))
  for(const tab of row.children)tab.setAttribute('aria-pressed',String(tab.textContent===state.filter))
  const list={All:()=>people,Candid:()=>models.filter(candid),Fitted:()=>people.filter(m=>m.name.startsWith('Fitted')),'Crop tops':()=>people.filter(crop),Tees:()=>people.filter(m=>m.garment==='tee'&&!crop(m)),Hoodies:()=>people.filter(m=>m.garment==='hoodie'),Favorites:()=>models.filter(m=>favorites.has(m.id))}[state.filter]()
  box.replaceChildren(list.length?cards(list,['Favorites','Candid'].includes(state.filter)?modelTitle:m=>m.series):note('Star a photo to keep it here.'))
 }
 for(const label of ['All','Candid','Tees','Fitted','Crop tops','Hoodies','Favorites'])row.append(button(label,()=>{state.filter=label;refresh()}))
 refresh()
 return section('Model',star,row,box)
}

export const poses=(model,pick)=>section('Pose',h('div.poses',{role:'group','aria-label':'Pose'},posesOf(model).map(m=>
 h('button.card',{type:'button','data-pose':m.id,'aria-label':m.pose,'aria-pressed':String(m===model),onclick:()=>pick(m)},h('img',{src:modelPhoto(m.id,true),alt:'',width:'480',height:'600'}),h('b',{},m.pose)))))

// The first choice keeps the place on the photo, so it shows a corner of it.
export const background=(model,settings,paint)=>colors('Background','background',walls,{value:'#ffffff',chip:'url('+modelPhoto(model.id,true)+') 0 0/420% auto'},settings,paint)

// settings[key] holds the color, or nothing for the photo as it is.
function colors(title,key,list,original,settings,paint){
 const swatches=h('div.dyeChips',{role:'group','aria-label':'Background colors'})
 const hex=h('input',{'aria-label':'Background hex color',maxlength:'7',spellcheck:'false',placeholder:'#RRGGBB'})
 const picker=h('input',{type:'color','aria-label':'Custom '+key+' color'})
 const error=h('small',{role:'status'})
 function sync(){
  const location=Object.hasOwn(locations,settings[key])
  const color=location?original.value:settings[key]||original.value
  hex.value=!location&&settings[key]?color.toUpperCase():'';picker.value=color
  error.textContent=''
  for(const chip of swatches.children)chip.setAttribute('aria-pressed',String((settings[key]||'')===chip.dataset.color))
 }
 function apply(color){
  if(!/^#?[0-9a-f]{6}$/i.test(color)&&color!==''){error.textContent='Enter six digits, for example #2148DA.';return}
  settings[key]=color?'#'+color.replace('#','').toLowerCase():''
  sync();paint()
 }
 for(const [name,color] of list)swatches.append(button('',()=>apply(color),{title:name,'aria-label':name,data:{color},style:{background:color||original.chip}}))
 hex.onchange=()=>apply(hex.value.trim())
 hex.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hex.blur()}}
 picker.onchange=()=>apply(picker.value)
 sync()
 const box=section(title,swatches,h('div.dyeInput',{},picker,hex,button('Original',()=>apply(''),{cls:'link'})),error)
 box.dataset.colors=key
 return box
}
