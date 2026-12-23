const shopLayouts=['Showcase','Lookbook','Catalog']
const themeSections={hero:'Hero',profile:'Profile',featured:'Featured collection',designs:'Design grid',shop:'Digital shop'}
const fontOptions={'STAK Display':[400],Archivo:[400,700],Anton:[400],Arial:[400,700],Georgia:[400,700],'Courier New':[400,700]}
const typeSizes={title:[[48,32],[72,44],[96,56]],heading:[[24,22],[32,26],[40,32]],body:[[16,16],[18,16],[20,18]],button:[[14,14],[16,16],[18,16]]}
const presets={Display:['STAK Display','STAK Display','Archivo','Archivo'],Poster:['Anton','Anton','Arial','Anton'],Editorial:['Georgia','Georgia','Georgia','Arial'],Modern:['Arial','Arial','Arial','Arial']}
const fieldsByGroup={
 Background:{
  mode:['Surface','Solid',['Solid','Gradient','Image']],base:['Base / fallback','#1d1d1f','color'],end:['Gradient end','#aaaaaa','color'],angle:['Angle °',125,[0,360]],image:['Background image','','media'],fit:['Fit','Cover',['Cover','Contain']],x:['Horizontal %',50,[0,100]],y:['Vertical %',50,[0,100]],overlay:['Overlay','#1d1d1f','color'],opacity:['Opacity %',0,[0,100]],ink:['Text','#f5f5f7','color']
 },
 Logo:{logo:['Logo','','media'],alt:['Accessible label','','text'],width:['Width in px',96,[24,320]],align:['Alignment','Left',['Left','Center','Right']],mobileWidth:['Phone width',64,[24,320]],mobileAlign:['Phone alignment','Left',['Left','Center','Right']]},
 Typography:{}
}
for(const [i,role] of Object.keys(typeSizes).entries()){
 const family=presets.Display[i]
 Object.assign(fieldsByGroup.Typography,{
  [role+'Family']:['Family',family,Object.keys(fontOptions)],
  [role+'Weight']:['Weight',400,[400,700],'choice'],
  [role+'Size']:['Size','Medium',['Small','Medium','Large']]
 })
}
for(const role of ['Primary','Secondary']){
 const primary=role==='Primary'
 const group=fieldsByGroup[role]={}
 for(const [suffix,label,value] of [
  ['Fill','Fill',primary?'#f5f5f7':'#1d1d1f'],['Text','Label',primary?'#1d1d1f':'#f5f5f7'],['Border','Border',primary?'#f5f5f7':'#aaaaaa'],
  ['HoverFill','Hover fill',primary?'#1d1d1f':'#f5f5f7'],['HoverText','Hover label',primary?'#f5f5f7':'#1d1d1f'],['HoverBorder','Hover border','#f5f5f7']
 ])group[role+suffix]=[label,value,suffix.endsWith('Text')?'color':'paint']
 for(const [suffix,label,value,max] of [['X','Side padding',18,64],['Y','Vertical padding',10,32],['Radius','Radius',5,48]])group[role+suffix]=[label,value,[0,max]]
 group[role+'Pill']=['Pill shape',false,'check']
}
const fieldMap=Object.assign({},...Object.values(fieldsByGroup))
const defaults=Object.fromEntries(Object.entries(fieldMap).map(([k,v])=>[k,v[1]]))
function resolveStyle(theme,section){
 const local=theme.sections[section]||{}
 const result={...defaults,...theme.global,...local}
 for(const role of ['Primary','Secondary'])for(const suffix of ['Fill','Text','Border']){
  const hover=role+'Hover'+suffix
  if(!(hover in local)&&!(hover in theme.global))result[hover]=result[role+suffix]
 }
 for(const role of Object.keys(typeSizes)){
  if(!fontOptions[result[role+'Family']].includes(result[role+'Weight']))result[role+'Weight']=400
 }
  if(!('mobileAlign' in local)&&!('mobileAlign' in theme.global))result.mobileAlign=result.align
  if(!('mobileWidth' in local)&&!('mobileWidth' in theme.global)&&('width' in local||'width' in theme.global))result.mobileWidth=result.width
 return result
}
function validateTheme(t,owns){
 const object=v=>v&&typeof v==='object'&&!Array.isArray(v)
 if(!object(t)||t.version!==1||!object(t.sections)||!object(t.global)||Object.keys(t).some(k=>!['version','slug','tagline','collection','layout','spotlight','global','sections'].includes(k)))return false
 if(t.layout!==undefined&&!shopLayouts.includes(t.layout))return false
 if(t.spotlight!==undefined&&(typeof t.spotlight!=='string'||!/^[a-zA-Z0-9-]{0,64}$/.test(t.spotlight)))return false
 if(typeof t.slug!=='string'||t.slug.length>40||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug)||typeof t.tagline!=='string'||t.tagline.length>95||typeof t.collection!=='string'||t.collection.length>100)return false
 for(const [scope,values] of [['',t.global],...Object.entries(t.sections)]){
  if(!object(values)||scope&&!Object.hasOwn(themeSections,scope))return false
  for(const [k,v] of Object.entries(values)){
   if(!Object.hasOwn(fieldMap,k))return false
   const [,base,type,choice]=fieldMap[k]
   if(type==='media'){if(typeof v!=='string'||v&&!owns(v))return false}
   else if(type==='color'||type==='paint'){if(typeof v!=='string'||!(type==='paint'&&v==='transparent'||/^#[0-9a-f]{6}$/i.test(v)))return false}
   else if(type==='text'){if(typeof v!=='string'||v.length>100)return false}
   else if(type==='check'){if(typeof v!=='boolean')return false}
   else if(typeof base==='number'&&!choice){if(!Number.isInteger(v)||v<type[0]||v>type[1])return false}
   else if(!type.includes(v))return false
  }
 }
 return true
}
globalThis.shopSchema={validateTheme}
