import {locations} from './background.js'
// The choices for a photo on a model: who wears the design, the pose, the colors of the shirt and the background, and the favorites.
import {cast,modelPhoto,models,modelTitle,posesOf} from './models.js'
import {button,h,section,note} from './ui.js'

const palette=[['Original',''],['Black','#101115'],['Ivory','#fff8e7'],['Cherry','#bc2337'],['Cobalt','#2148da'],['Pine','#22624f'],['Orchid','#b7a2ef'],['Sand','#c6ab86']]
const walls=[['Original',''],['White','#ffffff'],['Light grey','#d5d7db'],['Charcoal','#26282c'],['Sky','#a5c6ea'],['Blush','#f1c3cf'],['Sage','#b3c3a9'],['Scarlet','#c8202b']]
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
  const list={All:()=>people,Tees:()=>people.filter(m=>m.garment==='tee'),Hoodies:()=>people.filter(m=>m.garment==='hoodie'),Favorites:()=>models.filter(m=>favorites.has(m.id))}[state.filter]()
  box.replaceChildren(list.length?cards(list,state.filter==='Favorites'?modelTitle:m=>m.series):note('Star a photo to keep it here.'))
 }
 for(const label of ['All','Tees','Hoodies','Favorites'])row.append(button(label,()=>{state.filter=label;refresh()}))
 refresh()
 return section('Model',star,row,box)
}

export const poses=(model,pick)=>section('Pose',h('div.poses',{role:'group','aria-label':'Pose'},posesOf(model).map(m=>
 h('button.card',{type:'button','data-pose':m.id,'aria-label':m.pose,'aria-pressed':String(m===model),onclick:()=>pick(m)},h('img',{src:modelPhoto(m.id,true),alt:'',width:'480',height:'600'}),h('b',{},m.pose)))))

export const shirt=(model,settings,paint)=>colors(model.garment==='hoodie'?'Hoodie color':'Shirt color','shirt',palette,{value:model.color,chip:model.color},settings,paint)
// The first choice keeps the place on the photo, so it shows a corner of it.
export const background=(model,settings,paint)=>colors('Background','background',walls,{value:'#ffffff',chip:'url('+modelPhoto(model.id,true)+') 0 0/420% auto'},settings,paint)

// settings[key] holds the color, or nothing for the photo as it is.
function colors(title,key,list,original,settings,paint){
 const scenes=h('div.shootScenes',{role:'group','aria-label':'Locations'})
 if(key==='background')for(const [id,name] of Object.entries(locations)){
  scenes.append(button(name,()=>{settings.background=id;sync();paint()},{data:{scene:id},'aria-label':name,style:{'background-image':'linear-gradient(transparent,#000b),url(/'+id+'.webp)'}}))
 }
 const swatches=h('div.dyeChips',{role:'group','aria-label':key==='shirt'?'Shirt colors':'Background colors'})
 const hex=h('input',{'aria-label':(key==='shirt'?'Shirt':'Background')+' hex color',maxlength:'7',spellcheck:'false',placeholder:'#RRGGBB'})
 const picker=h('input',{type:'color','aria-label':'Custom '+key+' color'})
 const error=h('small',{role:'status'})
 function sync(){
  const location=Object.hasOwn(locations,settings[key])
  const color=location?original.value:settings[key]||original.value
  for(const chip of scenes.children)chip.setAttribute('aria-pressed',String(chip.dataset.scene===settings[key]))
  hex.value=!location&&(key==='shirt'||settings[key])?color.toUpperCase():'';picker.value=color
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
 const box=section(title,key==='background'&&scenes,swatches,h('div.dyeInput',{},picker,hex,button('Original',()=>apply(''),{cls:'link'})),error)
 box.dataset.colors=key
 return box
}
