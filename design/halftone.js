// Halftone: turns the shades of a layer into dots, lines or grain, with a close look at the dots in their printed size. The result is an
// effect on the layer, so every setting can be changed later.
import {fit} from './touch.js'
import {uid} from '../mockup-core.mjs'
import {cleanFx,fxStart} from '../design-core.mjs'
import {fxKinds,fxLimit} from '../design-fx.mjs'
import {canvasOf} from '../mockup/noise.js'
import {button,choice,collect,dialog,h,note,slider,toggle} from '../mockup/ui.js'
import {look,plan} from './backdrop.js'
import {bench,benchOf,benchStart,dataOf} from './bench.js'
import {printOf} from './check.js'
import * as E from './edit.js'
import {controls,showFx} from './fxside.js'
import {hexOf} from './palette.js'
import {canPrepare,isEarly,putEarly} from './recolor.js'

const forms={round:['Round dots','halftone',{shape:'round'}],square:['Square dots','halftone',{shape:'square'}],diamond:['Diamonds','halftone',{shape:'diamond'}],line:['Lines','halftone',{shape:'line'}],hatch:['Crosshatch','hatch'],stipple:['Stipple','stipple'],dither:['Dither','dither'],bitmap:['Bitmap','bitmap'],multi:['Multicolor','colorhalf']},mine=['halftone','hatch','stipple','dither','bitmap','colorhalf']
// Lengths are in tenths of a millimeter on the print, so a preset looks the same on every artboard.
const ready=[
 {name:'Black ink, light shirt',form:'round',mm:9,set:{ink:'#1d1d1f',of:'dark',contrast:.25},cloth:'#e9e6df'},{name:'White ink, dark shirt',form:'round',mm:9,set:{ink:'#f5f5f7',of:'light',contrast:.25},cloth:'#1b1b1d'},{name:'Fade into a dark shirt',form:'round',mm:7,set:{own:true,of:'light',contrast:.2,light:.12},cloth:'#1b1b1d'},{name:'Fade into a light shirt',form:'round',mm:7,set:{own:true,of:'dark',contrast:.2,light:-.1},cloth:'#e9e6df'},
 {name:'Big pop dots',form:'round',mm:26,set:{own:true,of:'dark',contrast:.3}},{name:'Retro lines',form:'line',mm:14,set:{ink:'#1d1d1f',of:'dark',angle:20,contrast:.3}},{name:'Color print',form:'multi',mm:8,set:{}},{name:'Sketched',form:'hatch',mm:11,set:{ink:'#1d1d1f',contrast:.25}},{name:'Sprayed grain',form:'stipple',mm:7,set:{ink:'#1d1d1f'}},{name:'Pixel art',form:'dither',mm:9,set:{own:true,steps:3}},{name:'Hard black and white',form:'bitmap',mm:0,set:{ink:'#1d1d1f'}}
]
// Effects that change the tones come before the dots, so the dots show the picture as it looks now. Wear, outlines and shadows come after them.
const late=new Set(['worn','cracks','edges','washed','weather','erode','grain','paper','bleed','screen','sewn']),afterTone=list=>list.findLastIndex(f=>!f.mask&&!late.has(f.kind)&&fxKinds[f.kind].group!=='style')+1
export async function halftoner(app){
 const s=app.state,l=s.picked[0];if(s.pick.length!==1||!canPrepare(l))return app.tell('Select one picture, text or layer first.',true);if(E.isLocked(s.design,l))return app.tell('This layer is locked. Unlock it first.',true)
 const b=await benchOf(app,l);if(!b)return app.tell('This layer lies outside the artboard.',true)
 const {d,w,t,k,X,Y}=b,size=printOf(app,d),ppmm=size.ppi/25.4,old=(l.fx||[]).find(f=>mine.includes(f.kind)&&!f.mask),had=(l.fx||[]).find(f=>f.kind==='drop'&&!f.mask),rest=(l.fx||[]).filter(f=>f.id!==old?.id&&f.id!==had?.id),id=old?.id||uid(),dropId=had?.id||uid()
 const raw=b.draw(x=>({...x,fx:rest.filter(f=>isEarly(f))})),seen=look(dataOf(raw),w,t),found=plan(seen),guess=had?had.set:found.kind&&seen.share>.72?fxStart('drop',d,{colors:[hexOf(...seen.color.map(v=>v/255))],near:Math.round(Math.min(24,Math.max(6,seen.noise*1.6+3))),inside:!found.holes}):null
 const o={...benchStart(app),bare:!!guess&&(!!had||!old&&(found.sure||seen.share>.9)),form:'',f:null,at:[.5,.5]};let after=null,stopped=false,queued=false,parts=null
 const make=(form,mm,set={})=>{const [,kind,more={}]=forms[form],f={id,kind,on:true,opacity:1,blend:'normal',set:fxStart(kind,d)},r=fxKinds[kind].set.size;Object.assign(f.set,more,set);if(mm&&r)f.set.size=Math.min(r.max,Math.max(r.min,mm/10*ppmm));o.form=form;o.f=cleanFx([f])[0]}
 const list=(f=o.f,bare=o.bare)=>{let out=[...rest];if(bare&&guess)out=putEarly(out,cleanFx([{id:dropId,kind:'drop',on:true,opacity:1,blend:'normal',set:guess}])[0]);const at=old?Math.min(out.length,(l.fx||[]).filter(x=>x.id!==had?.id).indexOf(old)+(bare&&guess?1:0)):afterTone(out);out.splice(at,0,f);return out}
 if(old){o.f=structuredClone(old);o.form=Object.keys(forms).find(n=>forms[n][1]===old.kind&&(old.kind!=='halftone'||forms[n][2].shape===old.set.shape))||'round'}else{const dark=lightness(o.cloth)<.45,v=dataOf(b.draw(x=>({...x,fx:rest.slice(0,afterTone(rest))}),Math.min(1,200/Math.max(w,t))));let ink=0,tone=0;for(let i=0;i<v.length;i+=4){ink+=v[i+3];tone+=v[i+3]*(v[i]*.3+v[i+1]*.59+v[i+2]*.11)/255}
  // Light ink normally draws the light parts. Artwork that is all dark, or all light, would vanish, so then the ink follows the artwork itself.
  const mean=ink?tone/ink:.5,light=mean<.15?false:mean>.85?true:dark;make('round',9,{of:light?'light':'dark',ink:dark?'#f5f5f7':'#1d1d1f',contrast:.25})}
 // ----- One centimeter of the print, with every pixel of the file
 const loupe=canvasOf(270),near=h('button.loupe',{type:'button','aria-label':'Move on to another part',title:fit('Click for another part')},loupe,h('small'));let part=0
 const close=()=>{
  const cm=ppmm*10,n=Math.max(16,Math.min(1200,Math.round(cm))),c=canvasOf(n),x=X+o.at[0]*b.W-cm/2,y=Y+o.at[1]*b.H-cm/2,layers=b.all.map(q=>q.id===l.id?{...q,opacity:1,blend:'normal',visible:true,parent:null,clip:undefined,fx:list()}:q);app.painter.draw(c.getContext('2d',{willReadFrequently:true}),{...d,background:null,layers},[n/cm,0,0,n/cm,-x*n/cm,-y*n/cm],{background:false})
  const v=loupe.getContext('2d');v.clearRect(0,0,270,270);v.imageSmoothingEnabled=n>270;v.drawImage(c,0,0,270,270);near.lastChild.textContent='1 cm of print, enlarged'
 }
 near.onclick=()=>{const a=++part*2.399963,r=.12+.28*((part%5)/5);o.at=[.5+Math.cos(a)*r,.5+Math.sin(a)*r];close()}
 // Starts where the dots change the most.
 const busy=()=>{const p=dataOf(after),r=Math.max(3,Math.round(ppmm*5*k)),v=(x,y)=>{const i=(Math.min(t-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x)))*4;return p[i+3]*(.4+p[i]/425)};let best=-1;for(let n=0;n<90;n++){const a=n*2.399963,q=.46*Math.sqrt(n/90),x=Math.round((.5+Math.cos(a)*q)*w),y=Math.round((.5+Math.sin(a)*q)*t);let m=0,m2=0;for(let j=0;j<49;j++){const z=v(x+Math.round((j%7-3)*r/3),y+Math.round(((j/7|0)-3)*r/3));m+=z;m2+=z*z}const s=m2/49-(m/49)**2;if(s>best){best=s;o.at=[x/w,y/t]}}}
 const paint=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(stopped)return;after=b.draw(x=>({...x,fx:list()}));desk.draw();if(!paint.first){paint.first=true;busy()}clearTimeout(paint.t);paint.t=setTimeout(()=>!stopped&&close(),90)})}
 const before=b.draw(x=>({...x,fx:rest})),desk=bench(app,{w,t,k,o,pics:()=>({before,after}),built:()=>build(),tap:(u,v)=>{o.at=[u,v];close()}}),side=h('div.cutSide'),info=h('p.cutSays',{role:'status'}),shots=h('div.others.halfTry')
 const change=(name,fn)=>{const x={fx:[o.f]},was=JSON.stringify([o.f.set.own,o.f.set.paper]);fn(x);if(o.f.set.shape&&forms[o.form]?.[1]==='halftone')o.form=forms[o.f.set.shape]?o.f.set.shape:'';if(was!==JSON.stringify([o.f.set.own,o.f.set.paper]))build();parts?.refresh();paint();mark()}
 const mark=()=>{const z=o.f.set.size;info.textContent=z?'Printed '+(size.w).toFixed(1)+' cm wide: '+(z/ppmm).toFixed(2)+' mm from dot to dot, about '+Math.round(size.ppi/z)+' lines per inch.'+(z/ppmm<.42?' That is very fine. Many screens lose dots this small.':''):'Printed '+size.w.toFixed(1)+' cm wide. Everything is either ink or no ink.'}
 function build(){
  const z=fxKinds[o.f.kind].set.size
  parts=collect(()=>[h('div.cutModes.three',{role:'group','aria-label':'Kind of halftone'},Object.entries(forms).map(([n,[name]])=>h('button',{type:'button','data-form':n,'aria-pressed':String(o.form===n),onclick:()=>{const q=o.f.set,keep={};for(const x of ['ink','of','own','paper','ground','contrast','light','angle','detail','cut'])if(x in q)keep[x]=q[x];make(n,q.size?q.size/ppmm*10:9,keep);build();paint();mark()}},name))),
   z&&slider('Frequency',{get:()=>size.ppi/(o.f.set.size||9),set:v=>{o.f.set.size=Math.min(z.max,Math.max(z.min,size.ppi/v));parts.refresh();paint();mark()},min:Math.max(3,Math.ceil(size.ppi/z.max)),max:Math.min(85,Math.floor(size.ppi/z.min)),step:1,show:v=>Math.round(v),read:v=>v,unit:' LPI'}),
   ...controls(app,()=>({fx:[o.f]}),o.f,change,{per:ppmm,unit:'mm'}),guess&&toggle('Remove the '+(had?'':found.kind+' ')+'background first',{get:()=>o.bare,set:v=>{o.bare=v;paint()}}),
   ...desk.ground(),h('details.cutEdge',{},h('summary',{},'A look, or films for a printer?'),h('div',{},note('This window draws dots into your artwork. They print as they are, with any method.'),note('Screen printers often want one film for each ink instead, with a dot size and angles that suit their screens. Ask them for their numbers, then use Separate the inks.'),button('Separate the inks',()=>{win.close();app.space.find('separate').run()},{name:'plates',cls:'outline wide'})))
  ].flat().filter(Boolean));const top=side.scrollTop;side.replaceChildren(...parts.node);side.scrollTop=top
 }
 const pics=async()=>{for(const r of ready){if(stopped)return;const was=[o.form,o.f];make(r.form,r.mm,r.set);const f=o.f;[o.form,o.f]=was;const z=Math.min(1,150/Math.max(w,t)),g=f.set.size?{...f,set:{...f.set,size:Math.max(f.set.size,(r.mm>20?13:5)/z/k)}}:f,c=b.draw(x=>({...x,fx:list(g)}),z);shots.append(h('button',{type:'button','data-ready':r.name,onclick:()=>{make(r.form,r.mm,r.set);if(r.cloth){o.back='cloth';o.cloth=r.cloth}desk.build();build();paint();mark()}},h('i',{style:{background:r.cloth||'#8d9197'}},c),h('span',{},r.name)));await new Promise(q=>setTimeout(q))}}
 const go=button('Apply',()=>{const next=list();if(next.length>fxLimit)return app.tell('A layer can wear up to '+fxLimit+' effects.',true);win.close();E.change(app,'Halftone',x=>{if(x.id===l.id)x.fx=next});showFx(app,id);app.tell('Halftone added. The original is unchanged below it: open Halftone again to change the dots.')},{cls:'primary'})
 const win=dialog('Halftone',h('div.cutout.cutDesk',{},h('div.cutMain',{},desk.bar,desk.stage,info,shots),side),{cls:'wide cutDialog',onclose:()=>{stopped=true;desk.stop();clearTimeout(paint.t)},actions:[button('Real print size',()=>desk.exact(96/(size.ppi*k)),{cls:'link',title:'As large as it will be printed, on most screens'}),button('Cancel',()=>win.close(),{cls:'outline'}),go]})
 desk.stage.append(near);build();mark();paint();pics()
}
const lightness=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255}
