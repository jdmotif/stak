// Starting points. Each one opens as a normal project: every word, color and picture in it can be changed.
// Sizes are in centimeters. Text says how wide it should be, and its height follows from the letters.
import {newProject,uid} from '../mockup-core.mjs'
import {loadFont,textSize} from './type.js'
const art=(file,name,w,h)=>({src:'/mockup-art-'+file+'.webp',name,type:'image/webp',w,h,size:0,alpha:true})
const text=(panel,value,font,x,y,w,color,more={},layer={})=>({type:'text',panel,x,y,w,text:{value,font,color,caps:false,...more},...layer})
const shape=(panel,kind,x,y,w,h,color,layer={})=>({type:'shape',panel,shape:kind,x,y,w,h,color,name:'Shape',...layer})
const picture=(panel,key,x,y,w,layer={})=>({type:'art',panel,key,x,y,w,...layer})
const bg=(type,color,color2,more={})=>({type,color,color2,angle:180,image:null,blur:0,brightness:1,...more})
export const templates=[
 {id:'racing',name:'Racing Division',garment:'tee',about:'Motorsport front with team numbers',color:'#1b1b1d',colorName:'Jet Black',finish:['standard',.6],light:'bright',back:bg('studio','#c9ccd2','#8b9099'),
  art:{main:art('racing','Racing artwork',1692,1667)},layers:[
   picture('front','main',0,2,28),text('back','RACING DIVISION','Racing Sans One',0,22,31,'#1f8bff'),text('back','07','Racing Sans One',0,4,24,'#f1efe9',{stroke:.12,strokeColor:'#0a63c9'}),text('back','FULL THROTTLE / NO BRAKES','Oswald',0,-11,24,'#f1efe9',{weight:600,spacing:.06}),
   text('sleeveL','TEAM 07','Racing Sans One',-1.8,1,9,'#1f8bff'),shape('sleeveR','line',1.8,2,10,.7,'#1f8bff'),shape('sleeveR','line',1.8,.6,10,.7,'#f1efe9')],more:[['Navy','#1c2740']]},
 {id:'gothic',name:'Gothic Archive',garment:'hoodie',about:'Dark back print with blackletter',color:'#1b1b1d',colorName:'Jet Black',finish:['vintage',.5],light:'dark',back:bg('cathedral','#26292e','#101113',{blur:.35,brightness:.55}),turn:true,
  art:{main:art('gothic','Gothic artwork',1356,1700)},layers:[
   picture('back','main',0,-2,28,{effect:{type:'screen',amount:.5,crack:.12,wear:.12}}),text('back','Gothic Archive','UnifrakturCook',0,22,29,'#dcd8cf',{weight:700}),text('front','Archive','UnifrakturCook',0,8,24,'#dcd8cf',{weight:700}),
   text('sleeveL','MMXXVI','UnifrakturCook',0,6,8,'#dcd8cf',{weight:700})],more:[['Washed Black','#3a3a3d']]},
 {id:'tokyo',name:'Tokyo Nights',garment:'tee',about:'Neon city graphic, large on the back',color:'#1c2740',colorName:'Navy',finish:['dyed',.5],light:'neon',back:bg('street','#26292e','#101113',{blur:.5,brightness:.6}),turn:true,
  art:{main:art('tokyo','Tokyo artwork',1347,1700)},layers:[
   picture('back','main',0,2,28,{effect:{type:'dtf',amount:.5,gloss:.45}}),text('front','TOKYO NIGHTS','League Gothic',0,16,17,'#ff5fa8',{spacing:.08}),text('front','AFTER DARK / 2 AM','JetBrains Mono',0,12.6,15,'#8fd3ff',{weight:500}),
   text('sleeveR','NIGHTS','League Gothic',1.8,1,8,'#ff5fa8',{spacing:.1})],more:[['Jet Black','#1b1b1d']]},
 {id:'athletics',name:'Street Athletics',garment:'hoodie',about:'Varsity lettering in puff and stitch',color:'#a9abb0',colorName:'Heather Grey',finish:['heather',.7],light:'soft',back:bg('concrete','#8a8d93','#4a4d54'),layers:[
   text('front','STREET','Graduate',0,11,29,'#1c2740',{shape:'arc',bend:34},{effect:{type:'puff',depth:.5}}),text('front','ATHLETICS','Graduate',0,2.5,25,'#1c2740',{spacing:.04}),
   text('back','STREET ATHLETICS DEPT.','Graduate',0,20,33,'#1c2740',{shape:'arc',bend:40}),text('back','26','Graduate',0,2,24,'#1c2740',{outline:false,stroke:.18,strokeColor:'#efece4'},{effect:{type:'embroidery',gloss:.3,depth:.4,density:.5,angle:35}}),
   text('pocket','EST. ON THE STREET','Oswald',0,0,13,'#1c2740',{weight:500,spacing:.1})],more:[['Navy','#1c2740','#efece4']]},
 {id:'chrome',name:'Chrome System',garment:'tee',about:'Liquid metal sigil and technical type',color:'#1b1b1d',colorName:'Jet Black',finish:['standard',.6],light:'editorial',back:bg('radial','#3a3e47','#0c0d0f'),layers:[
   shape('front','sigil',0,5,25,29,'#e6e9ee',{name:'Chrome sigil',effect:{type:'metallic',metal:'chrome',gloss:.85,texture:.25}}),text('front','CHROME SYSTEM','STAK Display',0,-14,25,'#cfd3da',{},{effect:{type:'metallic',metal:'chrome',gloss:.8,texture:.2}}),
   text('back','SYS.26 / CHROME DIVISION\nLIQUID METAL SERIES','JetBrains Mono',0,26,20,'#a5a9b2',{weight:500,line:1.4}),shape('back','sigil',0,4,14,17,'#e6e9ee',{name:'Chrome sigil',effect:{type:'metallic',metal:'chrome',gloss:.85,texture:.25}})],more:[['Off White','#efece4']]},
 {id:'desert',name:'Desert Supply',garment:'hoodie',about:'Washed western graphic in earth tones',color:'#d3c1a1',colorName:'Sand',finish:['stone',.45],light:'golden',back:bg('desert','#26292e','#101113',{blur:.4,brightness:.9}),
  art:{main:art('desert','Desert artwork',1396,1472)},layers:[
   picture('front','main',0,5,23.5,{effect:{type:'vintage',crack:.2,wear:.25,fade:.2,grain:.2}}),text('back','DESERT SUPPLY CO.','League Gothic',0,19,33,'#6b3a22',{shape:'arc',bend:28},{effect:{type:'vintage',crack:.3,wear:.25,fade:.15,grain:.2}}),
   picture('back','main',0,-2,23.5,{effect:{type:'vintage',crack:.2,wear:.25,fade:.2,grain:.2}}),text('sleeveL','DRY GOODS','League Gothic',0,8,8,'#6b3a22',{spacing:.05})],more:[['Chocolate Brown','#4a3026','#d3c1a1']]},
 {id:'club',name:'Underground Club',garment:'tee',about:'Rave flyer front with a worn wash',color:'#3a3a3d',colorName:'Washed Black',finish:['acid',.4],light:'underground',back:bg('industrial','#26292e','#101113',{blur:.4,brightness:.5}),
  art:{main:art('club','Club artwork',1267,1700)},layers:[
   picture('front','main',0,0,26,{effect:{type:'screen',amount:.6,crack:.1,wear:.15}}),text('back','UNDERGROUND\nCLUB','Anton',0,16,31,'#d9ff4f',{line:1.05}),text('back','DOORS 11 PM / NO PHOTOS','JetBrains Mono',0,1,26,'#f5f5f7',{weight:500}),
   text('sleeveL','ALL NIGHT','Anton',-1.8,1,8,'#d9ff4f')],more:[['Jet Black','#1b1b1d']]},
 {id:'minimal',name:'Minimal Form',garment:'hoodie',about:'Small, quiet and precise',color:'#efece4',colorName:'Off White',finish:['standard',.6],light:'soft',back:bg('linear','#e6e3dc','#c8c5be'),layers:[
   text('front','Minimal Form','Space Grotesk',11,13,8.5,'#1d1d1f',{weight:500},{effect:{type:'embroidery',gloss:.25,depth:.3,density:.7,angle:35}}),text('back','Minimal Form','Space Grotesk',0,24,13,'#1d1d1f',{weight:500}),shape('back','line',0,21.6,13,.18,'#1d1d1f'),
   text('back','Object 01. Heavyweight fleece.','Space Grotesk',0,20.2,13,'#1d1d1f',{weight:400})],more:[['Charcoal','#4b4d52','#efece4'],['Sand','#d3c1a1']]}
]
export async function fromTemplate(id,rest={}){
 const t=templates.find(x=>x.id===id);if(!t)return null
 await Promise.all([...new Set(t.layers.filter(l=>l.text).map(l=>l.text.font))].map(loadFont))
 const art={},ids={};for(const [k,a] of Object.entries(t.art||{})){ids[k]=uid();art[ids[k]]=a}
 const layers=t.layers.map(({key,...l})=>{
  const out={id:uid(),...l};if(l.type==='art'){const a=t.art[key];out.art=ids[key];out.h=l.w*a.h/a.w;out.name=a.name}
  if(l.type==='text'){out.text={size:1,weight:400,align:'center',line:1.1,spacing:0,...l.text};const s=textSize({stroke:0,shadow:0,shape:'none',bend:50,outline:false,...out.text});out.text.size=l.w/s.w;out.h=s.h*out.text.size;out.name=l.text.value.split('\n')[0].slice(0,24)}
  return out
 })
 const base=newProject({garment:t.garment,name:t.name,template:t.id,color:t.color,colorName:t.colorName,layers,art,...rest}),first=base.colorways[0];first.finish=t.finish[0];first.finishAmount=t.finish[1]
 for(const [name,color,ink] of t.more||[]){const c=structuredClone(first);Object.assign(c,{id:uid(),name,colors:Object.fromEntries(Object.keys(c.colors).map(k=>[k,color])),finish:first.finish==='heather'?'standard':first.finish,over:ink?Object.fromEntries(base.layers.filter(l=>l.type!=='art').map(l=>[l.id,{color:ink}])):{}});base.colorways.push(c)}
 base.scene.light.preset=t.light;base.scene.background=t.back;if(t.turn)base.scene.camera={yaw:Math.PI,pitch:0,zoom:1,x:0,y:0}
 return base
}
