// Fonts a designer brings along. The file is kept in this browser only. Projects name the font, but never carry its file.
import {local} from './storage.js'
import {fonts,forgetFont,ownFont} from './type.js'
import {button,dialog,h,note,toast,tool} from './ui.js'

const KEY='own-fonts',list=async()=>(await local.get('handoff',KEY).catch(()=>null))||[]
export const ownFonts=async()=>{for(const f of await list())await ownFont(f.name,f.blob).catch(e=>console.warn(e))}
// The name as the font itself gives it, or the name of the file.
export async function nameOf(file){
 const plain=file.name.replace(/\.\w+$/,'').replace(/[-_]+/g,' ').slice(0,40)
 try{
  const v=new DataView(await file.arrayBuffer()),tables=v.getUint16(4);if(![0x00010000,0x4f54544f,0x74727565].includes(v.getUint32(0)))return plain
  for(let i=0;i<tables;i++){const at=12+i*16;if(v.getUint32(at)!==0x6e616d65)continue;const base=v.getUint32(at+8),n=v.getUint16(base+2),text=base+v.getUint16(base+4);let best='';for(let j=0;j<n;j++){const r=base+6+j*12,id=v.getUint16(r+6);if(v.getUint16(r)!==3||id!==4&&id!==1||best&&id===1)continue;let s='';for(let k=0;k<v.getUint16(r+8);k+=2)s+=String.fromCharCode(v.getUint16(text+v.getUint16(r+10)+k));best=s}return best.replace(/[\u0000-\u001f"\\<>]/g,'').trim().slice(0,40)||plain}
 }catch{}return plain
}
export function addFont(app){
 const box=h('div'),pick=()=>{const i=box.field=h('input',{type:'file',accept:'.ttf,.otf,.woff,.woff2,font/*',multiple:true});i.onchange=async()=>{for(const f of i.files)await take(f);paint()};i.click()}
 const take=async f=>{
  try{if(f.size>20e6)throw Error('too large');const name=await nameOf(f),all=await list();if(all.length>=40)return toast('You can keep up to 40 fonts here.',{bad:true});if(fonts.some(x=>x.name===name&&!x.own))return toast('“'+name+'” is already in the list.')
   await ownFont(name,f);await local.put('handoff',KEY,[...all.filter(x=>x.name!==name),{name,blob:f}]);toast('“'+name+'” is in the font list now.');app.space?.panels(true)}catch(e){console.warn(e);toast('“'+f.name+'” could not be read as a font. Use a TTF, OTF, WOFF or WOFF2 file.',{bad:true})}
 }
 const paint=async()=>{const all=await list();box.replaceChildren(all.length?h('ul.where',{},all.map(f=>h('li',{},h('button',{type:'button',disabled:true,style:{'font-family':'"MK '+f.name+'"'}},f.name),tool('trash','Remove “'+f.name+'”',async()=>{forgetFont(f.name);await local.put('handoff',KEY,(await list()).filter(x=>x.name!==f.name));paint();app.space?.panels(true)})))):note('No fonts of your own yet.'))}
 const d=dialog('Your fonts',h('div',{},note('Bring a font file from this device. It stays in this browser and is never uploaded or shared. Check that its license allows prints that you sell.'),box),{cls:'small',actions:[button('Done',()=>d.close(),{cls:'outline'}),button('Choose files',pick,{name:'upload',cls:'primary'})]});paint()
}
