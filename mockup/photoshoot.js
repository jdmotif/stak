import {models} from './models.js'
import {button,h,section,note} from './ui.js'

const palette=[['Original',''],['Black','#101115'],['Ivory','#fff8e7'],['Cherry','#bc2337'],['Cobalt','#2148da'],['Pine','#22624f'],['Orchid','#b7a2ef'],['Sand','#c6ab86']]
const favorites=new Set()
try{for(const id of JSON.parse(localStorage.getItem('stakFavoriteShots')||'[]'))favorites.add(id)}catch{}

export function customize(model,settings,pick,paint){
 const series=models.filter(m=>m.series)
 if(!model.series)return section('Custom tees',
  note('Choose Nova or Kai to change the pose and shirt color.'),
  h('div.castPair',{},series.filter(m=>m.pose==='Front').map(m=>button(m.series,()=>pick(m),{cls:'outline'}))))
 const group=(title,values)=>h('div.choice',{role:'group','aria-label':title},values.map(([label,active,select])=>
  button(label,select,{'aria-label':label,'aria-pressed':String(active)})))
 const swatches=h('div.dyeChips',{role:'group','aria-label':'Shirt colors'})
 const hex=h('input',{'aria-label':'Shirt hex color',maxlength:'7',spellcheck:'false',placeholder:'#RRGGBB'})
 const picker=h('input',{type:'color','aria-label':'Custom shirt color'})
 const error=h('small',{role:'status'})
 function sync(){
  const color=settings.shirt||model.color
  hex.value=color.toUpperCase();picker.value=color
  error.textContent=''
  for(const chip of swatches.children)chip.setAttribute('aria-pressed',String((settings.shirt||'')===chip.dataset.color))
 }
 function apply(color){
  if(!/^#?[0-9a-f]{6}$/i.test(color)&&color!==''){error.textContent='Enter six digits, for example #2148DA.';return}
  settings.shirt=color?'#'+color.replace('#','').toLowerCase():''
  sync();paint()
 }
 for(const [name,color] of palette)swatches.append(button('',()=>apply(color),{title:name,'aria-label':name,data:{color},style:{background:color||model.color}}))
 hex.onchange=()=>apply(hex.value.trim())
 hex.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hex.blur()}}
 picker.onchange=()=>apply(picker.value)
 sync()
 return section('Custom tee',
  h('div.castPair',{},group('Model',['Nova','Kai'].map(name=>[name,model.series===name,()=>pick(series.find(m=>m.series===name&&m.pose===model.pose))])),
  group('Pose',series.filter(m=>m.series===model.series).map(m=>[m.pose,m===model,()=>pick(m)]))),
  swatches,h('div.dyeInput',{},picker,hex,button('Original',()=>apply(''),{cls:'link'})),error)
}

export function library(cards,model,state){
 const row=h('div.choice.castFilter',{role:'group','aria-label':'Photo filters'})
 const empty=note('Star a photo to keep it here.')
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
  let count=0
  for(const item of cards.children){
   const m=models.find(m=>m.id===item.dataset.model)
   item.hidden=!({'All':true,'Custom':m.series,'Tees':m.garment==='tee','Hoodies':m.garment==='hoodie','Favorites':favorites.has(m.id)})[state.filter]
   if(!item.hidden)count++
  }
  empty.hidden=!!count
  cards.scrollLeft=0
 }
 for(const label of ['All','Custom','Tees','Hoodies','Favorites'])row.append(button(label,()=>{state.filter=label;refresh()}))
 refresh()
 return section('More photos',star,row,cards,empty)
}
