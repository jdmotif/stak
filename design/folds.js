// Which sections of the panels are open. It is remembered on this device, for every project.
const KEY='stak.folds',read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}}
let known=null,peek={key:'',names:new Set()}
export const isOpen=(title,start=true)=>peek.names.has(title)||((known||=read())[title]??start)
export function setOpen(title,on){peek.names.delete(title);(known||=read())[title]=on;try{localStorage.setItem(KEY,JSON.stringify(known))}catch{}}
export function forgetFolds(){known={};try{localStorage.removeItem(KEY)}catch{}}
// Opens a section only for what is selected now. The memory stays as it is.
export function peekAt(title,key){if(peek.key!==key)peek={key,names:new Set()};peek.names.add(title)}
export const peekFor=key=>{if(peek.key!==key)peek={key,names:new Set()}}
