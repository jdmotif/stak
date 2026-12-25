// The window that splits the open artwork into inks, shows how they lie on the garment and saves a film for each one.
import {cleanSep,dotAngles,plateLimit} from '../print-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {save,slug,Stopped} from '../mockup/export.js'
import {nameOf as colorName} from '../mockup/colors.js'
import {button,choice,dialog,h,icon,note,section,select,slider,toggle,tool} from '../mockup/ui.js'
import {zipSync} from 'fflate'
import {lengthText,printOf} from './check.js'
import * as E from './edit.js'
import {fontsOf} from './painter.js'
import {calmParts,inksOf,lab,mainColors} from './palette.js'
import {layInks,reader,separate} from './plates.js'
import {rgbOf} from './adjust.js'
import {writePNG} from './png.js'

const light=c=>lab(...rgbOf(c))[0],cloth=app=>Object.values(app.state.colorway.colors)[0],plain=(app,d)=>({...d,background:null})
export const inkName=k=>k.name||colorName(k.color)||k.color.toUpperCase()
const look=(app,d,size=1000)=>{const c=app.painter.picture(d,size,{background:false});return calmParts(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width)}
// Inks from the artwork itself. On a dark garment there is white below them from the start.
export function firstSep(app,d,count=0){
 const data=look(app,d),all=count?mainColors(data,count):inksOf(data).slice(0,8),list=all.map(x=>x.color).sort((a,b)=>light(b)-light(a)).map((color,i)=>({color,angle:dotAngles[i%dotAngles.length]}));if(!list.length)return null
 return cleanSep({inks:list,base:{on:light(cloth(app))<.6},...(d.sep&&{way:d.sep.way,lpi:d.sep.lpi,spread:d.sep.spread,marks:d.sep.marks})})
}
// How the numbers of a separation turn into pixels when the artwork is drawn at `ppi`.
const inPixels=(sep,ppi)=>({inks:sep.inks,way:sep.way,dot:ppi/sep.lpi,spread:sep.spread/25.4*ppi,base:sep.base.on?{...sep.base,choke:sep.base.choke/25.4*ppi}:null})
export function plateList(sep){return [...(sep.base.on?[{key:'base',name:'Underbase',color:sep.base.color,base:true}]:[]),...sep.inks.filter(k=>k.on).map(k=>({key:k.color,name:inkName(k),color:k.color,angle:k.angle}))]}
// Draws every film at full size, strip by strip. Black is where ink goes.
export async function films(app,d,sep,{ppi=0,signal,step=()=>{}}={}){
 await Promise.all([app.sources.all([d]),fontsOf([d])]);const size=printOf(app,d),real=ppi||Math.round(size.ppi),k=real/size.ppi,w=Math.round(d.w*k),t=Math.round(d.h*k),art=plain(app,d),list=plateList(sep),opt=inPixels(sep,real),pad=sep.marks?Math.round(real*.55):0,edge=Math.ceil(Math.max(opt.spread,opt.base?.choke||0))+4,W=w+pad*2,T=t+pad*2,out=[]
 const cl=cloth(app),read=reader(sep.inks,cl,sep.way==='dots'),cut=canvasOf(w,1),cache=new Map()
 // The last few strips are kept, because the rows of a film with crosses start in between them.
 const strip=y=>{if(cache.has(y))return cache.get(y);const a=Math.max(0,y-edge),b=Math.min(t,y+256+edge),n=b-a;if(cut.height!==n)cut.height=n;const x=cut.getContext('2d',{willReadFrequently:true});x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,n);app.painter.draw(x,art,[w/d.w,0,0,t/d.h,0,-a],{exact:true});if(app.painter.missing)throw Error('A picture in “'+d.name+'” is missing. Replace or delete that layer first.')
  const r=separate(x.getImageData(0,0,w,n).data,w,n,{...opt,cloth:cl,y:a,read}),from=(y-a)*w,h1=Math.min(256,t-y),keep=p=>p&&p.slice(from,from+h1*w),v={h:h1,base:keep(r.under),plates:r.plates.map(keep)};if(cache.size>3)cache.delete(cache.keys().next().value);cache.set(y,v);return v}
 const total=list.length
 const write=(f,i)=>{
  const c=canvasOf(W,256),x=c.getContext('2d',{willReadFrequently:true})
  return writePNG({width:W,height:T,ppi:real,strip:(y,n)=>{
   x.setTransform(1,0,0,1,0,0);x.fillStyle='#fff';x.fillRect(0,0,W,256);if(pad)marks(x,{W,T,pad,y,f,i,total,sep,ppi:real,name:app.state.project.name+', '+d.name})
   const im=x.getImageData(0,0,W,n),q=im.data;for(let r=0;r<n;r++){const Y=y+r-pad;if(Y<0||Y>=t)continue;const s=strip(Y-Y%256),p=f.base?s.base:s.plates[sep.inks.findIndex(v=>v.color===f.key)],row=(Y%256)*w;let o=(r*W+pad)*4;for(let X=0;X<w;X++,o+=4)if(p[row+X]){q[o]=q[o+1]=q[o+2]=0;q[o+3]=255}}
   return q},step:async p=>{step((i+p)/total);await new Promise(r=>setTimeout(r));if(signal?.aborted)throw new Stopped()}})
 }
 try{for(const [i,f] of list.entries())out.push({name:String(i+1).padStart(2,'0')+'-'+slug(f.name)+'.png',blob:await write(f,i),film:f})}finally{app.painter.release()}
 return {files:out,ppi:real,w:W,h:T}
}
// Crosses to line up the films, and what the film is for.
function marks(x,{W,T,pad,y,f,i,total,sep,ppi,name}){
 const r=pad*.22,m=pad/2;x.translate(0,-y);x.strokeStyle='#000';x.fillStyle='#000';x.lineWidth=Math.max(1,ppi/300)
 for(const [cx,cy] of [[W/2,m],[W/2,T-m],[m,T/2],[W-m,T/2]]){x.beginPath();x.arc(cx,cy,r,0,7);x.moveTo(cx-r*1.6,cy);x.lineTo(cx+r*1.6,cy);x.moveTo(cx,cy-r*1.6);x.lineTo(cx,cy+r*1.6);x.stroke()}
 x.font=Math.round(ppi*.09)+'px "MK JetBrains Mono","JetBrains Mono",monospace';x.textBaseline='middle';const text=(i+1)+' of '+total+'  '+f.name+(f.base?'':'  '+f.color.toUpperCase())+(sep.way==='dots'&&!f.base?'  '+sep.lpi+' LPI  '+f.angle+'°':''),half=W/2-r*2-pad;x.fillText(text,pad,m,Math.max(20,half));x.fillText(name.slice(0,60),W/2+r*2.4,m,Math.max(20,half))
}
export function separation(app){
 const s=app.state,d0=s.design;if(!d0)return app.tell('Open an artboard first.');const view=h('canvas.proof'),side=h('div'),info=h('p.note',{role:'status'}),bar=h('progress',{max:'1',value:'0',hidden:true}),stop=new AbortController();let hide=new Set(),alone='',shares=new Map(),timer=0,data=null,W=0,T=0
 const d=()=>s.project.designs.find(x=>x.id===d0.id),sep=()=>d().sep,keep=(v,merge='')=>{s.edit('Separation',p=>{p.designs.find(x=>x.id===d0.id).sep=cleanSep(v)},{merge:merge&&'sep'+merge});clearTimeout(timer);timer=setTimeout(paint,120)}
 const paint=()=>{const v=sep();if(!v||!data||!view.isConnected)return;const size=printOf(app,d()),ppi=W/(size.w/2.54),o=inPixels(v,ppi),r=separate(data,W,T,{...o,cloth:cloth(app)});view.width=W;view.height=T
  const amount=p=>{let k=0;if(p)for(let i=0;i<p.length;i++)if(p[i])k++;return k/(W*T)};shares=new Map([['base',amount(r.under)],...v.inks.map((k,i)=>[k.color,amount(r.plates[i])])]);for(const e of side.querySelectorAll('[data-share]')){const a=shares.get(e.dataset.share)||0;e.textContent=a&&a<.01?'under 1%':Math.round(a*100)+'%'}const list=plateList(v),show=new Set(list.map(x=>x.key).filter(x=>alone?x===alone:!hide.has(x)));let px;if(alone){const p=alone==='base'?r.under:r.plates[v.inks.findIndex(k=>k.color===alone)];px=new Uint8ClampedArray(W*T*4);for(let i=0;i<W*T;i++){px[i*4]=px[i*4+1]=px[i*4+2]=p?.[i]?0:255;px[i*4+3]=255}}else px=layInks(r,W*T,{inks:v.inks,base:v.base,cloth:cloth(app),show})
  view.getContext('2d').putImageData(new ImageData(px,W,T),0,0);const n=list.length;info.textContent=n+(n===1?' film':' films')+' at '+lengthText(size.w,s.project.units)+' × '+lengthText(size.h,s.project.units)+'.'+(v.way==='dots'&&ppi/v.lpi<4?' The dots are finer than this preview can show.':'')}
 const load=async()=>{info.textContent='Reading the artwork';await Promise.all([app.sources.all([d()]),fontsOf([d()])]);const c=app.painter.picture(d(),1500,{background:false});W=c.width;T=c.height;data=c.getContext('2d').getImageData(0,0,W,T).data;if(!sep()){const v=firstSep(app,d());if(!v){info.textContent='There is nothing on this artboard to separate.';go.disabled=true;return}keep(v)}build();paint()}
 const build=()=>{
  const v=sep(),change=(o,m)=>{keep({...sep(),...o},m)},ink=(i,o,m)=>change({inks:sep().inks.map((k,j)=>j===i?{...k,...o}:k)},m),shift=(i,by)=>{const a=[...sep().inks],[x]=a.splice(i,1);a.splice(i+by,0,x);change({inks:a});build()}
  const eye=(key,name)=>[tool(hide.has(key)?'hidden':'eye',(hide.has(key)?'Show ':'Hide ')+name,()=>{hide.has(key)?hide.delete(key):hide.add(key);build();paint()}),tool('plates',alone===key?'Show all films':'Only this film, '+name,()=>{alone=alone===key?'':key;build();paint()},{'aria-pressed':String(alone===key)})]
  side.replaceChildren(section('Inks, first one prints first',h('ol.inks',{},v.base.on&&h('li',{},h('label.well',{style:{'--c':v.base.color}},h('input',{type:'color',value:v.base.color,'aria-label':'Color of the underbase',oninput:e=>{e.target.parentNode.style.setProperty('--c',e.target.value);change({base:{...sep().base,color:e.target.value}},'base')}})),h('b',{},'Underbase'),h('small',{'data-share':'base',title:'How much of the artboard this ink covers'}),h('span.tools',{},...eye('base','the underbase'))),
    v.inks.map((k,i)=>h('li',{'data-off':!k.on||null},h('label.well',{style:{'--c':k.color}},h('input',{type:'color',value:k.color,'aria-label':'Color of ink '+(i+1),onchange:e=>{const c=e.target.value;if(!sep().inks.some(x=>x.color===c)){ink(i,{color:c});build()}}})),h('input.inkName',{type:'text',value:k.name,placeholder:inkName({color:k.color}),maxlength:'40','aria-label':'Name of ink '+(i+1),onchange:e=>ink(i,{name:e.target.value})}),h('small',{'data-share':k.color,title:'How much of the artboard this ink covers'}),
     h('span.tools',{},...eye(k.color,inkName(k)),tool('up','Print earlier',()=>shift(i,-1),{disabled:!i}),tool('down','Print later',()=>shift(i,1),{disabled:i===v.inks.length-1}),v.inks.length>1&&tool('trash','Remove '+inkName(k)+', its parts go to the nearest ink',()=>{change({inks:sep().inks.filter((_,j)=>j!==i)});build()}))))),
    h('div.pair',{},button('Add ink',()=>{const c=[app.space.ink,'#ffffff','#1b1b1d','#d8352a','#1c4fd8','#f2c230','#2e8b57','#8a8d93'].find(c=>!sep().inks.some(k=>k.color===c));if(sep().inks.length<plateLimit&&c){change({inks:[...sep().inks,{color:c}]});build()}},{name:'plus',cls:'outline'})),select('Find inks again',[['','How many?'],['0','Automatic'],...[1,2,3,4,5,6,8].map(n=>[String(n),n===1?'1 ink':n+' inks'])],{get:()=>'',set:x=>{if(x==='')return;const f=firstSep(app,d(),+x);if(f){hide=new Set();alone='';keep(f);build()}}})),
   section('Shades',choice('Shades',[['solid','Solid inks'],['dots','Halftone dots']],{get:()=>v.way,set:x=>{change({way:x});build()}}),v.way==='dots'?h('div',{},slider('Lines per inch',{get:()=>sep().lpi,set:x=>change({lpi:x},'lpi'),min:15,max:85,step:1,show:x=>x,read:x=>x,unit:' LPI'}),note('Blends turn into dots of two inks. Each ink has its own dot angle. Ask your printer which number suits their screens.')):h('div',{},slider('Overlap',{get:()=>sep().spread,set:x=>change({spread:x},'spread'),max:1,step:.05,show:x=>x,read:x=>x,unit:' mm'}),note('Lighter inks run a little under the darkest one, so small shifts leave no gap.'))),
   section('Underbase',toggle('Print a layer below the inks',{get:()=>sep().base.on,set:x=>{change({base:{...sep().base,on:x}});build()}}),v.base.on&&slider('Smaller by',{get:()=>sep().base.choke,set:x=>change({base:{...sep().base,choke:x}},'choke'),max:1.5,step:.05,show:x=>x,read:x=>x,unit:' mm'}),v.base.on&&toggle('Also below dark inks',{get:()=>sep().base.dark,set:x=>change({base:{...sep().base,dark:x}})}),note('On dark garments, inks need a light layer below them to keep their color.')),
   section('Films',toggle('Crosses and labels around the artwork',{get:()=>sep().marks,set:x=>change({marks:x})})))
 }
 const go=button('Save the films',async()=>{
  const v=sep();if(!v||!plateList(v).length)return app.tell('Turn on at least one ink.',true);go.disabled=true;bar.hidden=false
  try{info.textContent='Making the films';const r=await films(app,d(),v,{ppi:Math.min(720,Math.max(300,Math.round(printOf(app,d()).ppi))),signal:stop.signal,step:p=>{bar.value=p}}),pack={'read-me.txt':new TextEncoder().encode(notes(app,d(),v,r))};for(const f of r.files)pack[f.name]=new Uint8Array(await f.blob.arrayBuffer());const out={name:slug(s.project.name+' '+d().name)+'-films.zip',blob:new Blob([zipSync(pack,{level:0})],{type:'application/zip'}),count:r.files.length};save(out);app.lastExport=out;app.tell(r.files.length+' films saved as '+out.name)}
  catch(e){if(!(e instanceof Stopped)){console.error(e);app.tell(e.message||'The films could not be made.',true)}}finally{go.disabled=false;bar.hidden=true;if(view.isConnected)paint()}
 },{cls:'primary'})
 dialog('Separate the inks',h('div.checker',{},h('figure',{},view,h('figcaption',{},'On '+s.colorway.name)),h('div',{},side,note('An automatic separation is a starting point. Check every film with your printer before screens are made.'),bar)),{cls:'wide',onclose:()=>{stop.abort();clearTimeout(timer)},actions:[info,go]});load()
}
export const notes=(app,d,sep,r)=>['Films for '+app.state.project.name+', '+d.name,'','Black is where ink goes. Every film has the same size and '+r.ppi+' PPI.','Garment color: '+app.state.colorway.name+' '+cloth(app).toUpperCase(),'',...plateList(sep).map((f,i)=>(i+1)+'. '+f.name+(f.base?', '+sep.base.color.toUpperCase()+', smaller by '+sep.base.choke+' mm':', '+f.color.toUpperCase()+(sep.way==='dots'?', '+sep.lpi+' LPI at '+f.angle+' degrees':''))),'',sep.way==='dots'?'Shades are halftone dots.':'Solid inks'+(sep.spread?', overlap '+sep.spread+' mm.':'.'),'Colors are screen colors (sRGB). Pick the real inks with your printer.','This separation was made automatically. Check it before you make screens.'].join('\r\n')
