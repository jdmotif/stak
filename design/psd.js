// Between PSD files and artboards. Everything that can't be carried over is written down, so the designer hears about it before anything is lost.
import {uid} from '../mockup-core.mjs'
import {cleanDesignLayer,cleanFxSet,designBlends} from '../design-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {fonts} from '../mockup/type.js'
import {growOf} from './fx.js'
import {grow,meet,move} from './matrix.js'
import {pathOfShape} from './shapes.js'
import {movePath} from './paths.js'
import {dressed,edgeOf} from './painter.js'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),two=v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')
// Colors come in many forms. Those of print are only turned into something close.
export function hexOf(c){
 if(!c)return '#000000';if('r' in c)return '#'+two(c.r)+two(c.g)+two(c.b);if('fr' in c)return '#'+two(c.fr*255)+two(c.fg*255)+two(c.fb*255)
 if('c' in c)return '#'+[c.c,c.m,c.y].map(v=>two((255-v)*(255-c.k)/255)).join('');if('k' in c)return '#'+two(255-c.k).repeat(3)
 if('h' in c){const s=c.s,v=c.b,f=n=>{const k=(n+c.h*6)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return '#'+two(f(5)*255)+two(f(3)*255)+two(f(1)*255)}
 if('l' in c){const y=(c.l+16)/116,g=t=>t>6/29?t**3:3*(6/29)**2*(t-4/29),X=.9642*g(y+c.a/500),Y=g(y),Z=.8251*g(y-c.b/200),e=v=>two((v<=.0031308?v*12.92:1.055*Math.max(0,v)**(1/2.4)-.055)*255);return '#'+e(3.1339*X-1.6169*Y-.4906*Z)+e(-.9788*X+1.9161*Y+.0335*Z)+e(.0719*X-.229*Y+1.4052*Z)}
 return '#000000'
}
const rgb=c=>({r:parseInt(c.slice(1,3),16),g:parseInt(c.slice(3,5),16),b:parseInt(c.slice(5,7),16)}),px=v=>v?.units==='Points'?v.value*300/72:v?.value||0,pixels=value=>({units:'Pixels',value})
const blendIn=b=>{const n=(b||'normal').replaceAll(' ','-');return n==='pass-through'?'through':designBlends.includes(n)?n:null},blendOut=b=>b==='through'?'pass through':b.replaceAll('-',' ')
const inkFrom=v=>{
 if(v?.type==='color')return hexOf(v.color);if(v?.type!=='solid'||!v.colorStops?.length||!['linear','radial',undefined].includes(v.style))return null
 const seen=t=>{const s=v.opacityStops||[];if(!s.length)return 1;const i=s.findIndex(x=>x.location>=t);if(i<0)return s.at(-1).opacity;if(!i)return s[0].opacity;const a=s[i-1],b=s[i];return a.opacity+(b.opacity-a.opacity)*((t-a.location)/(b.location-a.location||1))}
 let stops=v.colorStops.slice(0,8).map(s=>[s.location,hexOf(s.color),clamp(seen(s.location),0,1)]);if(v.reverse)stops=stops.map(([t,c,a])=>[1-t,c,a]).reverse();if(stops.length===1)stops.push([1,...stops[0].slice(1)])
 return {kind:v.style==='radial'?'radial':'linear',angle:-(v.angle||0),stops}
}
// Outlines: knots hold the handle before, the point and the handle after.
const pathFrom=(m,at)=>m.paths.map(p=>({closed:!p.open,points:p.knots.map(({points:k,linked})=>[k[2]-at[0],k[3]-at[1],k[0]-k[2],k[1]-k[3],k[4]-k[2],k[5]-k[3],...(linked?[1]:[])])})),simple=m=>!!m?.paths?.length&&!m.invert&&!m.fillStartsWithAllPixels&&m.paths.every(p=>!p.operation||p.operation==='combine'||p.operation==='exclude')
const middle=m=>{const all=m.paths.flatMap(p=>p.knots.map(k=>k.points)),x=all.map(k=>k[2]),y=all.map(k=>k[3]);return [(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2]}
// Gray becomes see-through. A mask that is white everywhere else keeps what is hidden, one that is black keeps what can be seen.
function maskFrom(c,show){const o=canvasOf(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);const d=x.getImageData(0,0,o.width,o.height);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=show?d.data[i]:255-d.data[i];d.data[i]=d.data[i+1]=d.data[i+2]=0}x.putImageData(d,0,0);return o}
const fontFor=name=>{const flat=s=>s.toLowerCase().replace(/[^a-z\d]/g,'');const n=flat(name||'');return fonts.filter(f=>n.startsWith(flat(f.name))).sort((a,b)=>b.name.length-a.name.length)[0]?.name||''}
const weightOf=name=>/black|heavy/i.test(name)?900:/extrabold|ultrabold/i.test(name)?800:/semibold|demibold/i.test(name)?600:/bold/i.test(name)?700:/medium/i.test(name)?500:/light/i.test(name)?300:/thin/i.test(name)?100:400
function adjustFrom(a){
 const n=(v,d)=>clamp((v||0)/d,-1,1),lv=c=>c?[c.shadowInput/255,c.midtoneInput||1,c.highlightInput/255,c.shadowOutput/255,c.highlightOutput/255]:undefined,cv=c=>c?.length>1?c.map(p=>[p.input/255,p.output/255]):undefined,four=(list,fn)=>Object.fromEntries(['all','red','green','blue'].map((k,i)=>[k,fn(list?.[i])])),drawn=v=>v?.length>=256?Array.from({length:16},(_,i)=>({input:i*17,output:v[i*17]})):null,bal=v=>v?[n(v.cyanRed,100),n(v.magentaGreen,100),n(v.yellowBlue,100)]:undefined
 switch(a.type){
  case 'invert':return ['invert',{},true];case 'threshold':return ['threshold',{level:(a.level??128)/255},true];case 'posterize':return ['posterize',{steps:a.levels||4},true]
  case 'levels':return ['levels',four(a.channels,lv),true];case 'curves':return ['curves',four(a.channels||a.values?.map(drawn),cv),!a.values]
  case 'hue/saturation':if(a.colorize)return a.colorization?['hue',{tone:true,turn:a.colorization.hue-210,sat:n(a.colorization.saturation*2-100,100),light:n(a.colorization.lightness,100)}]:null;return a.master?['hue',{turn:a.master.hue,sat:n(a.master.saturation,100),light:n(a.master.lightness,100)}]:null
  case 'brightness/contrast':return ['light',{light:n(a.brightness,150),contrast:n(a.contrast,150)}];case 'color balance':return ['balance',{dark:bal(a.shadows),middle:bal(a.midtones),bright:bal(a.highlights),keep:!!a.preserveLuminosity}]
  case 'exposure':return ['exposure',{stops:a.exposure,lift:a.offset,gamma:a.gamma}];case 'vibrance':return ['vibrance',{vibrance:n(a.vibrance,100),sat:n(a.saturation,100)}]
  case 'channel mixer':{const c=v=>v&&[n(v.red,100)*1,n(v.green,100)*1,n(v.blue,100)*1,n(v.constant,100)];return a.monochrome?null:['mixer',{red:c(a.red),green:c(a.green),blue:c(a.blue)}]}
 }return null
}
const fxNames={bevel:'bevel',satin:'satin',patternOverlay:'pattern overlay',gradientOverlay:'gradient overlay',solidFill:'color overlay'}
function fxFrom(e,light,lost){
 const out=[],on=f=>f&&f.enabled!==false&&f.present!==false,add=(kind,f,set)=>{const b=blendIn(f.blendMode);if(!b)lost.add('the blend mode “'+f.blendMode+'” of an effect');out.push({id:uid(),kind,on:true,opacity:clamp(f.opacity??1,0,1),blend:b||'normal',set:cleanFxSet(kind,set)})}
 const soft=f=>{const size=px(f.size),k=clamp(px(f.choke)/100,0,1);return {spread:size*k,blur:size*(1-k)}},fall=f=>180-(f.useGlobalLight?light??f.angle??120:f.angle??120),wrap=a=>((a+180)%360+360)%360-180
 for(const f of e.stroke||[])if(on(f)){const ink=f.fillType==='color'||!f.fillType?hexOf(f.color):f.fillType==='gradient'?inkFrom({...f.gradient,type:f.gradient?.type}):null;if(ink)add('stroke',f,{width:px(f.size),side:f.position||'outside',ink});else lost.add('a stroke with a pattern')}
 for(const f of e.innerShadow||[])if(on(f))add('inshadow',f,{color:hexOf(f.color),angle:wrap(fall(f)),by:px(f.distance),...soft(f)})
 if(on(e.innerGlow))add('inglow',e.innerGlow,{color:hexOf(e.innerGlow.color),from:e.innerGlow.source==='center'?'middle':'edge',...soft(e.innerGlow)})
 if(on(e.outerGlow))add('glow',e.outerGlow,{color:hexOf(e.outerGlow.color),...soft(e.outerGlow)})
 for(const f of e.dropShadow||[])if(on(f))add('shadow',f,{color:hexOf(f.color),angle:wrap(fall(f)),by:px(f.distance),...soft(f)})
 for(const [k,name] of Object.entries(fxNames))if([e[k]].flat().some(f=>f&&on(f)))lost.add('the effect “'+name+'”');return out
}
// Turns what the file holds into layers. Pictures and masks are still canvases here, under `canvas` and `mask.canvas`.
export function fromPsd(psd,{text='look'}={}){
 const layers=[],notes=[],say=(level,title,why)=>notes.push({level,title,text:why}),light=psd.imageResources?.globalAngle;let words=0
 const walk=(list,parent)=>{for(const l of list||[]){
  const name=(l.name||'Layer').slice(0,60),lost=new Set(),close=new Set(),blend=blendIn(l.blendMode);if(!blend)lost.add('the blend mode “'+l.blendMode+'”, so it is Normal now')
  const base={id:uid(),name,visible:!l.hidden,opacity:clamp(l.opacity??1,0,1),blend:blend||'normal',parent,...(l.clipping&&{clip:true}),...(l.fillOpacity<1&&{solid:l.fillOpacity})};let made=null
  if(l.children){made={...base,type:'group',closed:l.opened===false};layers.push(made);walk(l.children,made.id)}
  else if(l.adjustment){const a=adjustFrom(l.adjustment);if(a){made={...base,type:'adjust',adjust:a[0],set:a[1],blend:'normal',solid:undefined};if(!a[2])close.add('this adjustment works a little differently here')}else{say('low','“'+name+'” was left out','The adjustment “'+l.adjustment.type+'” does not exist in the studio.');continue}}
  else if(l.vectorFill&&simple(l.vectorMask)&&inkFrom(l.vectorFill)){
   const at=middle(l.vectorMask),s=l.vectorStroke,ink=s?.strokeEnabled&&inkFrom(s.content),fill=s?.fillEnabled===false?null:inkFrom(l.vectorFill);if(typeof fill==='object'&&fill)close.add('its gradient may sit a little differently')
   if(s?.strokeEnabled&&(!ink||typeof ink!=='string'))lost.add('its outline');made={...base,type:'path',path:pathFrom(l.vectorMask,at),fill,m:move(...at),...(l.vectorMask.paths.some(p=>p.fillRule==='non-zero')&&{rule:'nonzero'}),...(typeof ink==='string'&&{stroke:ink,strokeWidth:px(s.lineWidth),side:s.lineAlignment||'center',cap:s.lineCapType||'butt',join:s.lineJoinType||'miter'})}
  }else if(l.vectorFill&&!l.vectorMask&&!l.canvas&&inkFrom(l.vectorFill))made={...base,type:'fill',color:inkFrom(l.vectorFill)}
  else if(l.canvas?.width){
   made={...base,type:'image',canvas:l.canvas,m:move(l.left+l.canvas.width/2,l.top+l.canvas.height/2)}
   if(l.text){words++;const t=l.text,s={...t.style,...t.styleRuns?.[0]?.style},k=Math.sqrt(Math.abs((t.transform?.[0]??1)*(t.transform?.[3]??1)-(t.transform?.[1]||0)*(t.transform?.[2]||0))),font=fontFor(s.font?.name)
    if(text==='edit'){if(!font)lost.add('its font “'+(s.font?.name||'unknown')+'”, which is not in the studio. Inter is used');if(t.styleRuns?.length>1)close.add('only the look of its first letters was read')
     made={...base,type:'text',m:made.m,fit:{w:l.canvas.width,h:l.canvas.height},text:{value:t.text.replace(/\r/g,'\n').replace(/\u0003/g,'\n').slice(0,2000),font:font||'Inter',size:clamp((s.fontSize||12)*k,4,8000),weight:s.fauxBold?700:weightOf(s.font?.name||''),italic:!!s.fauxItalic,color:hexOf(s.fillColor),align:({center:'center',right:'right'})[t.paragraphStyle?.justification]||'left',spacing:clamp((s.tracking||0)/1000,-.3,2),line:s.autoLeading===false&&s.leading?clamp(s.leading/(s.fontSize||12)/1.2,.5,3):1}}}
   }else if(l.placedLayer)close.add('it was a smart object and is a normal picture now')
   else if(l.vectorFill&&l.vectorMask)close.add('its outline has cut-outs, so it came in as a picture')
  }else{if(!l.vectorFill&&!l.text&&!l.placedLayer)continue;say('fair','“'+name+'” was left out','The file has no picture for this layer.');continue}
  if(l.effects&&!l.effects.disabled&&made.type!=='adjust'){const fx=fxFrom(l.effects,light,lost);if(fx.length){made.fx=fx;close.add('its effects are drawn by the studio and can look a little different')}}
  const m=l.mask;if(m&&!m.disabled&&m.canvas?.width&&!(m.fromVectorData&&simple(l.vectorMask))){const show=(m.defaultColor??255)<128;made.mask={kind:'paint',show,canvas:maskFrom(m.canvas,show),m:move(m.left||0,m.top||0),density:m.userMaskDensity??1,feather:m.userMaskFeather||0,on:true,linked:m.positionRelativeToLayer!==true}}
  else if(l.vectorMask&&!l.vectorMask.disable&&made.type!=='path'&&!l.vectorFill){if(simple(l.vectorMask))made.mask={kind:'path',show:true,path:pathFrom(l.vectorMask,[0,0]),m:move(0,0),density:1,feather:m?.vectorMaskFeather||0,on:true};else lost.add('its vector mask')}
  if(l.realMask?.canvas&&made.mask?.kind==='path')lost.add('one of its two masks');if(!l.children)layers.push(made)
  if(lost.size)say('low','“'+name+'” is not the same','Not carried over: '+[...lost].join(', ')+'.');else if(close.size)say('info','“'+name+'”',[...close].join('. ').replace(/^./,c=>c.toUpperCase())+'.')
 }};walk(psd.children,null)
 if(psd.bitsPerChannel>8)say('info','More than 8 bits per color','The studio works with 8 bits, so very fine color steps are rounded.');if(psd.colorMode===4)say('fair','CMYK file','The colors were turned into RGB with a general table, not with the color profile in the file. Compare them with the original.')
 if(words)say('info',words===1?'One text layer':words+' text layers',text==='look'?(words===1?'It came in as a picture':'They came in as pictures')+(words===1?', so it looks':', so they look')+' exactly like the original. You can choose editable text instead.':(words===1?'It':'They')+' can be edited. The letters can look different from the original.')
 const r=psd.imageResources?.resolutionInfo,ppi=Math.round(clamp(r?.horizontalResolutionUnit==='PPCM'?r.horizontalResolution*2.54:r?.horizontalResolution||72,30,1200))
 return {w:psd.width,h:psd.height,ppi,layers,notes,words}
}
// ----- Writing
const levelOut=c=>({shadowInput:Math.round(c[0]*255),midtoneInput:clamp(c[1],.1,9.99),highlightInput:Math.round(c[2]*255),shadowOutput:Math.round(c[3]*255),highlightOutput:Math.round(c[4]*255)}),curveOut=c=>c.map(p=>({input:Math.round(p[0]*255),output:Math.round(p[1]*255)}))
function adjustOut(l){
 const s=l.set;switch(l.adjust){case 'invert':return {type:'invert'};case 'threshold':return {type:'threshold',level:Math.max(1,Math.round(s.level*255))};case 'posterize':return {type:'posterize',levels:Math.round(s.steps)}
  case 'levels':return {type:'levels',channels:[s.all,s.red,s.green,s.blue].map(levelOut)};case 'curves':return {type:'curves',channels:[s.all,s.red,s.green,s.blue].map(curveOut)}}return null
}
const maxPixels=420e6
// What is lost when an artboard is saved with layers. Shown before the file is made.
export function psdNotes(d){
 const out=[],n=t=>d.layers.filter(t).length,add=(k,one,many,text)=>k&&out.push({level:'info',title:k===1?one:k+many,text})
 add(n(l=>l.type==='text'),'One text layer',' text layers','Saved as pictures of the letters. Other programs can’t edit the words.');add(n(l=>l.type==='linked'),'One reusable layer',' reusable layers','Saved as normal pictures.')
 add(n(l=>l.warp),'One bent layer',' bent layers','Saved in their bent shape.');add(n(l=>l.type!=='adjust'&&dressed(l)),'One layer with effects',' layers with effects','The effects become part of the picture of the layer.')
 const lost=d.layers.filter(l=>l.type==='adjust'&&!adjustOut(l));if(lost.length)out.push({level:'fair',title:lost.length===1?'One adjustment can’t be saved':lost.length+' adjustments can’t be saved',text:'PSD has no equal for '+lost.map(l=>'“'+l.name+'”').join(', ')+'. A hidden layer called “Finished artwork” shows how it should look.'});return out
}
export async function toPsd(app,d,{step=()=>{},stopped=()=>false}={}){
 const {painter}=app,page={x:0,y:0,w:d.w,h:d.h},kids=id=>d.layers.filter(l=>l.parent===id),list=d.layers.filter(l=>l.type!=='group');let done=0,total=0
 const check=()=>{if(painter.missing)throw Error('A picture in “'+d.name+'” is missing. Replace or delete that layer first.')}
 // One layer on its own, cut to the part that has something in it.
 const shot=(layers,box)=>{
  const b=meet(box,page);if(!b)return null;const x0=Math.floor(b.x),y0=Math.floor(b.y),w=Math.min(d.w,Math.ceil(b.x+b.w))-x0,h=Math.min(d.h,Math.ceil(b.y+b.h))-y0;if(w<1||h<1)return null
  const c=canvasOf(w,h),x=c.getContext('2d',{willReadFrequently:true});painter.draw(x,{...d,background:null,layers},[1,0,0,1,-x0,-y0],{exact:true});check();const p=x.getImageData(0,0,w,h).data;let l=w,t=h,r=-1,q=-1
  for(let j=0,i=3;j<h;j++)for(let k=0;k<w;k++,i+=4)if(p[i]){if(k<l)l=k;if(k>r)r=k;if(j<t)t=j;q=j}if(r<0)return null
  const W=r-l+1,H=q-t+1;if((total+=W*H)>maxPixels)throw Error('This artwork has too many large layers for one file. Merge some layers, or save a smaller part.');const out={imageData:x.getImageData(l,t,W,H),left:x0+l,top:y0+t};c.width=1;return out
 }
 const reach=l=>{const map=new Map();for(const x of d.layers){const k=x.parent||'';if(!map.has(k))map.set(k,[]);map.get(k).push(x)}const b=painter.reach({design:d,kids:map},l);return b&&grow(b,2+edgeOf(l)+(l.fx?growOf(l.fx):0))}
 const maskOut=m=>{if(!m?.on)return {};const got=shot([cleanDesignLayer({id:uid(),type:'fill',color:'#ffffff',mask:{...m}},{...app.state.project.art})],page);const c=canvasOf(got?.imageData.width||1,got?.imageData.height||1),x=c.getContext('2d'),o=x.createImageData(c.width,c.height);for(let i=0;i<o.data.length;i+=4){const v=got?got.imageData.data[i+3]:0;o.data[i]=o.data[i+1]=o.data[i+2]=v;o.data[i+3]=255}
  return {mask:{left:got?.left||0,top:got?.top||0,right:(got?.left||0)+c.width,bottom:(got?.top||0)+c.height,defaultColor:0,imageData:o}}}
 const plain=l=>({...l,parent:null,opacity:1,blend:'normal',visible:true,clip:undefined}),look=l=>({name:l.name,opacity:l.opacity,blendMode:blendOut(l.blend||'normal'),hidden:!l.visible,...(l.clip&&{clipping:true})})
 const make=async id=>{const out=[];for(const l of kids(id)){
  if(stopped())throw Object.assign(Error('stopped'),{stop:true});step(done/Math.max(1,list.length));await new Promise(r=>setTimeout(r))
  if(l.type==='group'&&!dressed(l)){out.push({...look(l),opened:!l.closed,...maskOut(l.mask),children:await make(l.id)});continue}
  if(l.type==='adjust'){done++;const a=adjustOut(l);if(a)out.push({...look(l),blendMode:'normal',adjustment:a,...maskOut(l.mask)});continue}
  const fx=dressed(l),b=reach(l),inner=l.type==='group'?d.layers.filter(x=>{for(let u=x;u;u=d.layers.find(y=>y.id===u.parent))if(u.id===l.id&&x!==l)return true}):[];done+=1+inner.length
  // Effects start from the masked layer, so then the mask is part of the picture too.
  const got=b&&shot([fx?plain(l):{...plain(l),mask:undefined},...inner],b),shape=!fx&&!l.warp&&['shape','path'].includes(l.type)&&typeof l.fill==='string'&&!l.stroke
  out.push({...look(l),...(l.blend==='through'&&{blendMode:'normal'}),...got,...(!fx&&maskOut(l.mask)),...(shape&&!l.mask?.on&&{vectorFill:{type:'color',color:rgb(l.fill)},vectorMask:{paths:knots(movePath(pathOfShape(l),l.m),l.rule)}})})
 }return out}
 const children=await make(null);if(d.background){const c=new ImageData(d.w,d.h),v=rgb(d.background);for(let i=0;i<c.data.length;i+=4){c.data[i]=v.r;c.data[i+1]=v.g;c.data[i+2]=v.b;c.data[i+3]=255}children.unshift({name:'Background color',left:0,top:0,imageData:c})}
 const full=canvasOf(d.w,d.h),x=full.getContext('2d',{willReadFrequently:true});painter.draw(x,d,[1,0,0,1,0,0],{exact:true});check();const imageData=x.getImageData(0,0,d.w,d.h);if(d.layers.some(l=>l.type==='adjust'&&!adjustOut(l)))children.push({name:'Finished artwork',hidden:true,left:0,top:0,imageData});painter.release()
 return {width:d.w,height:d.h,channels:3,bitsPerChannel:8,colorMode:3,imageData,children,imageResources:{resolutionInfo:{horizontalResolution:d.ppi,horizontalResolutionUnit:'PPI',widthUnit:'Inches',verticalResolution:d.ppi,verticalResolutionUnit:'PPI',heightUnit:'Inches'}}}
}
const knots=(path,rule)=>path.map((p,i)=>({open:!p.closed,...(!i&&{operation:'combine'}),fillRule:rule==='nonzero'?'non-zero':'even-odd',knots:p.points.map(q=>({linked:!!q[6],points:[q[0]+q[2],q[1]+q[3],q[0],q[1],q[0]+q[4],q[1]+q[5]]}))}))
