// Starting points. Each one opens as a normal project: every word, color and picture in it can be changed.
// Sizes are in centimeters. Text says how wide it should be, and its height follows from the letters.
import {newProject,uid} from '../mockup-core.mjs'
import {loadFont,textSize} from './type.js'
const art=(file,name,w,h)=>({src:'/mockup-art-'+file+'.webp',name,type:'image/webp',w,h,size:0,alpha:true})
const text=(panel,value,font,x,y,w,color,more={},layer={})=>({type:'text',panel,x,y,w,text:{value,font,color,caps:false,...more},...layer})
const shape=(panel,kind,x,y,w,h,color,layer={})=>({type:'shape',panel,shape:kind,x,y,w,h,color,name:'Shape',...layer})
const picture=(panel,key,x,y,w,layer={})=>({type:'art',panel,key,x,y,w,...layer})
const bg=(type,color,color2,more={})=>({type,color,color2,angle:180,image:null,blur:0,brightness:1,...more})
const red='#b8281f',bone='#e9dfc9',black='#1b1b1d',stone='#cfd3da'
// One big figure for each template, with little lettering around it: inked samurai prints and marble statues.
export const templates=[
 {id:'racing',name:'Racing Division',garment:'tee',about:'Samurai racer on the front, team number on the back',color:black,colorName:'Jet Black',finish:['standard',.6],light:'bright',back:bg('studio','#c9ccd2','#8b9099'),
  art:{main:art('rider','Samurai racer',1344,1700)},layers:[
   picture('front','main',0,1,31),text('back','RACING DIVISION','Racing Sans One',0,22,31,red),text('back','07','Racing Sans One',0,4,24,bone,{stroke:.12,strokeColor:red}),text('back','FULL THROTTLE / NO BRAKES','Oswald',0,-11,24,bone,{weight:600,spacing:.06}),
   text('sleeveL','TEAM 07','Racing Sans One',-1.8,1,9,bone),shape('sleeveR','line',1.8,2,10,.7,red),shape('sleeveR','line',1.8,.6,10,.7,bone)],more:[['Off White','#efece4',black]]},
 {id:'gothic',name:'Gothic Archive',garment:'hoodie',about:'Winged marble statue, large on the back',color:black,colorName:'Jet Black',finish:['vintage',.5],light:'dark',back:bg('cathedral','#26292e','#101113',{blur:.35,brightness:.55}),turn:true,
  art:{main:art('saint','Fallen saint',1356,1700)},layers:[
   picture('back','main',0,0,35),text('front','Gothic Archive','UnifrakturCook',0,4,25,stone,{weight:700}),text('sleeveL','MMXXVI','UnifrakturCook',0,6,8,stone,{weight:700})],more:[['Washed Black','#3a3a3d']]},
 {id:'tokyo',name:'Tokyo Nights',garment:'tee',about:'Masterless samurai under a red moon, large on the back',color:'#efece4',colorName:'Off White',finish:['standard',.6],light:'soft',back:bg('street','#26292e','#101113',{blur:.5,brightness:.6}),turn:true,
  art:{main:art('ronin','Ronin',1309,1700)},layers:[
   picture('back','main',0,3,34),text('front','TOKYO NIGHTS','League Gothic',0,15,18,red,{spacing:.08}),text('front','LAST TRAIN / NO MASTER','JetBrains Mono',0,11.4,18,black,{weight:500}),
   text('sleeveR','RONIN','League Gothic',1.8,1,7,red,{spacing:.1})],more:[['Jet Black',black,bone]]},
 {id:'athletics',name:'Street Athletics',garment:'hoodie',about:'Marble boxer under varsity lettering',color:'#5f1a28',colorName:'Burgundy',finish:['standard',.6],light:'soft',back:bg('concrete','#8a8d93','#4a4d54'),turn:true,
  art:{main:art('boxer','Marble boxer',1435,1700)},layers:[
   picture('back','main',0,-4,33),text('back','STREET ATHLETICS','Graduate',0,20.5,34,bone,{shape:'arc',bend:34}),
   text('front','STREET','Graduate',0,3,27,bone,{shape:'arc',bend:34},{effect:{type:'puff',depth:.5}}),text('front','ATHLETICS','Graduate',0,-5,23,bone,{spacing:.04}),
   text('sleeveL','26','Graduate',0,8,8,bone)],more:[['Jet Black',black]]},
 {id:'chrome',name:'Chrome System',garment:'tee',about:'Marble Medusa with a chrome visor',color:black,colorName:'Jet Black',finish:['standard',.6],light:'editorial',back:bg('radial','#3a3e47','#0c0d0f'),
  art:{main:art('medusa','Medusa',1404,1700)},layers:[
   picture('front','main',0,1,32),text('back','CHROME SYSTEM','STAK Display',0,22,28,stone,{},{effect:{type:'metallic',metal:'chrome',gloss:.8,texture:.2}}),shape('back','sigil',0,4,20,24,'#e6e9ee',{name:'Chrome sigil',effect:{type:'metallic',metal:'chrome',gloss:.85,texture:.25}}),
   text('sleeveL','SYS.26','JetBrains Mono',-1.8,1,7,stone,{weight:500})],more:[['Off White','#efece4',black]]},
 {id:'desert',name:'Desert Supply',garment:'hoodie',about:'Outlaw skeleton and rattlesnake in worn ink',color:'#d3c1a1',colorName:'Sand',finish:['stone',.45],light:'daylight',back:bg('desert','#26292e','#101113',{blur:.4,brightness:.9}),turn:true,
  art:{main:art('outlaw','Desert outlaw',1303,1700)},layers:[
   picture('back','main',0,-3,32,{effect:{type:'vintage',crack:.1,wear:.12,fade:.05,grain:.1}}),text('back','DESERT SUPPLY CO.','Rye',0,21.5,33,black,{shape:'arc',bend:24}),
   text('front','DESERT\nSUPPLY CO.','Rye',0,2,24,black),text('sleeveL','DEAD MAN\'S HAND','Rye',0,8,10,'#8f2018')],more:[['Chocolate Brown','#4a3026',bone]]},
 {id:'club',name:'Underground Club',garment:'tee',about:'Veiled marble statue on a worn wash',color:'#3a3a3d',colorName:'Washed Black',finish:['acid',.4],light:'dark',back:bg('industrial','#26292e','#101113',{blur:.4,brightness:.5}),
  art:{main:art('veil','Veiled statue',1321,1700)},layers:[
   picture('front','main',0,1,32),text('back','Underground','New Rocker',0,19,31,stone),text('back','Club','New Rocker',0,9,14,stone),text('back','DOORS 11 PM / NO PHOTOS','JetBrains Mono',0,1,26,stone,{weight:500}),
   text('sleeveL','All night','New Rocker',-1.8,1,9,stone)],more:[['Jet Black',black]]},
 {id:'minimal',name:'Minimal Form',garment:'hoodie',about:'One dragon on the back, almost nothing on the front',color:'#efece4',colorName:'Off White',finish:['standard',.6],light:'soft',back:bg('linear','#e6e3dc','#c8c5be'),turn:true,
  art:{main:art('dragon','Dragon and sword',1156,1700)},layers:[
   picture('back','main',0,0,32),text('front','Minimal Form','Space Grotesk',11,13,8.5,'#1d1d1f',{weight:500},{effect:{type:'embroidery',gloss:.25,depth:.3,density:.7,angle:35}})],more:[['Charcoal','#4b4d52','#efece4'],['Jet Black',black,'#efece4']]}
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
