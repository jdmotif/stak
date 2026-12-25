// The Color Lab: mixing a color, colors that go together, palettes, the colors of the artwork, and how it reads on every garment color.
import {uid} from '../mockup-core.mjs'
import {garmentColors} from '../mockup/colors.js'
import {current} from '../mockup/panels.js'
import {slug,save} from '../mockup/export.js'
import {canvasOf} from '../mockup/noise.js'
import {ask,button,choice,dialog,h,note,recent,remember,section,select,slider,swatch,tool} from '../mockup/ui.js'
import {rgbOf,toHsl,fromHsl} from './adjust.js'
import * as E from './edit.js'
import {addFx} from './fxside.js'
import {calmParts,contrastOf,fromHsv,gap,harmonies,harmony,hexOf,inksOf,mainColors,paletteKinds,readPalette,toHsv,writePalette} from './palette.js'
import {askText} from './sides.js'

const ui={tab:'mix',way:'hsv',kind:'complement',turn:30,near:.06},most=48
const pixels=(app,d,size=700)=>{const c=app.painter.picture(d,size,{background:false});return calmParts(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width)}
// Every place where a layer names a color.
function eachColor(l,fn){
 const go=(o,k)=>{const v=o?.[k];if(typeof v==='string'&&/^#[\da-f]{6}$/.test(v))o[k]=fn(v);else if(v?.stops)for(const s of v.stops)s[1]=fn(s[1])}
 for(const k of ['fill','stroke','color'])go(l,k);if(l.text){for(const k of ['color','strokeColor','shadowColor','ground'])go(l.text,k);for(const p of l.text.parts||[])go(p,'color')}
 for(const f of l.fx||[])if(!['recolor','reduce','swap','drop'].includes(f.kind))for(const k in f.set)go(f.set,k)
}
// Gives one color of the artwork another one: exactly where a layer names it, and with an effect where it is in a picture or in paint.
export function replaceColor(app,from,to,reach=.06){
 let n=0;E.edit(app,'Replace '+from.toUpperCase(),d=>{for(const l of d.layers){if(E.isLocked(d,l))continue;let hit=0;eachColor(l,c=>{if(gap(c,from)<=reach){hit++;return to}return c});if(['image','paint'].includes(l.type)&&l.art&&(l.fx?.length||0)<16){const s=pixels(app,{...d,background:null,layers:[{...l,parent:null,visible:true,opacity:1,clip:undefined,fx:undefined}]},200);if(mainColors(s,16,{near:.03}).some(x=>x.share>.004&&gap(x.color,from)<=reach+.04)){(l.fx||=[]).unshift({id:uid(),kind:'recolor',on:true,opacity:1,blend:'normal',set:{from,to,reach:Math.min(1,Math.max(.06,reach*2.2)),soft:.35,shade:true}});hit++}}if(hit)n++}if(d.background&&gap(d.background,from)<=reach){d.background=to;n++}return n>0});return n
}
// How well artwork can be seen on a fabric color. `list` holds the main colors with their shares.
export function readsOn(list,cloth){
 const lost=list.reduce((n,x)=>n+(contrastOf(x.color,cloth)<1.45&&gap(x.color,cloth)<.16?x.share:0),0);return lost>.6?['low','Hard to see']:lost>.12?['fair','Parts disappear']:['good','Easy to see']
}
export function colorLab(app,tab=ui.tab){
 const {space}=app,s=app.state,body=h('div.lab'),tabs=h('div.chips',{role:'group','aria-label':'Color Lab'});ui.tab=tab;let ink=space.ink,hsv=toHsv(...rgbOf(ink)),shown=ink
 const own=()=>space.set.palettes||[],keep=list=>{space.keep({palettes:list.slice(0,most)});paint()}
 const use=(c,quiet)=>{ink=c;const v=toHsv(...rgbOf(c));hsv=[v[1]&&v[2]?v[0]:hsv[0],v[2]?v[1]:hsv[1],v[2]];space.setInk(c);if(!quiet){remember(c);paint()}}
 const list=(colors,more)=>h('div.row.wide',{},colors.map(c=>swatch(c,c.toUpperCase(),use,c===ink)),more),saved=()=>s.project.palette||[],hold=colors=>{s.edit('Saved colors',p=>{p.palette=[...new Set([...(p.palette||[]),...colors])].slice(-40)});app.tell('Added to the colors of this project.');paint()}
 const pack=(name,colors)=>{if(own().length>=most)return app.tell('You can keep up to '+most+' palettes.',true);space.keep({palettes:[...own(),{id:uid(),name,colors:[...new Set(colors)].slice(0,64)}]});paint()}
 // ----- Mixing
 const wheel=()=>{
  const S=440,c=h('canvas.wheel',{width:S,height:S,tabindex:'0',role:'application','aria-label':'Color wheel. Arrow keys change saturation and brightness, with Shift the hue.'}),x=c.getContext('2d'),R=S/2-4,r=R*.8,q=r*.68;let on=''
  const draw=()=>{
   x.clearRect(0,0,S,S);const g=x.createConicGradient(0,S/2,S/2);for(let i=0;i<=12;i++)g.addColorStop(i/12,hexOf(...fromHsl(i*30,1,.5)));x.fillStyle=g;x.beginPath();x.arc(S/2,S/2,R,0,Math.PI*2);x.closePath();x.moveTo(S/2+r,S/2);x.arc(S/2,S/2,r,0,Math.PI*2);x.fill('evenodd')
   x.save();x.translate(S/2-q,S/2-q);x.fillStyle=hexOf(...fromHsl(hsv[0],1,.5));x.fillRect(0,0,q*2,q*2);let l=x.createLinearGradient(0,0,q*2,0);l.addColorStop(0,'#fff');l.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=l;x.fillRect(0,0,q*2,q*2);l=x.createLinearGradient(0,0,0,q*2);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(1,'#000');x.fillStyle=l;x.fillRect(0,0,q*2,q*2);x.restore()
   const dot=(X,Y,f)=>{x.beginPath();x.arc(X,Y,11,0,7);x.fillStyle=f;x.fill();x.lineWidth=5;x.strokeStyle='#fff';x.stroke();x.lineWidth=2;x.strokeStyle='#000';x.stroke()},a=hsv[0]*Math.PI/180;dot(S/2+Math.cos(a)*(R+r)/2,S/2+Math.sin(a)*(R+r)/2,hexOf(...fromHsl(hsv[0],1,.5)));dot(S/2-q+hsv[1]*q*2,S/2+q-hsv[2]*q*2,ink)
  }
  const set=()=>{ink=hexOf(...fromHsv(...hsv));space.setInk(ink);refresh()},go=e=>{const b=c.getBoundingClientRect(),X=(e.clientX-b.x)/b.width*S-S/2,Y=(e.clientY-b.y)/b.height*S-S/2;if(on==='ring')hsv[0]=(Math.atan2(Y,X)*180/Math.PI+360)%360;else{hsv[1]=Math.min(1,Math.max(0,(X+q)/q/2));hsv[2]=Math.min(1,Math.max(0,(q-Y)/q/2))}set()}
  c.onpointerdown=e=>{const b=c.getBoundingClientRect(),d=Math.hypot(e.clientX-b.x-b.width/2,e.clientY-b.y-b.height/2)/b.width*S;on=d>r-6?'ring':'box';c.setPointerCapture(e.pointerId);go(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))go(e)};c.onpointerup=()=>remember(ink)
  c.onkeydown=e=>{const [a,b]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]||[];if(a===undefined)return;e.preventDefault();e.stopPropagation();if(e.shiftKey)hsv[0]=(hsv[0]+(a||b)*3+360)%360;else{hsv[1]=Math.min(1,Math.max(0,hsv[1]+a*.02));hsv[2]=Math.min(1,Math.max(0,hsv[2]+b*.02))}set()};c.redraw=draw;draw();return c
 };let refresh=()=>{}
 const mix=()=>{
  const now=h('div.nowThen',{},h('i',{style:{'--c':shown},title:'Before'}),h('i',{style:{'--c':ink},title:'Now'})),hex=h('input.hex',{type:'text',maxlength:'7',value:ink.toUpperCase(),'aria-label':'HEX',spellcheck:'false'}),fields=h('div')
  hex.onchange=()=>{const v='#'+hex.value.trim().replace(/^#/,'').toLowerCase();if(/^#[\da-f]{6}$/.test(v))use(v);else hex.value=ink.toUpperCase()}
  const ways={rgb:[['Red',255,''],['Green',255,''],['Blue',255,'']],hsl:[['Hue',360,'°'],['Saturation',100,'%'],['Lightness',100,'%']],hsv:[['Hue',360,'°'],['Saturation',100,'%'],['Brightness',100,'%']]},read=()=>ui.way==='rgb'?rgbOf(ink).map(v=>v*255):ui.way==='hsl'?(([a,b,c])=>[b?a:hsv[0],b*100,c*100])(toHsl(...rgbOf(ink))):[hsv[0],hsv[1]*100,hsv[2]*100]
  const inner=ways[ui.way].map(([n,max,unit],i)=>{const sl=slider(n,{get:()=>read()[i],set:v=>{const a=read();a[i]=v;if(ui.way==='hsv'){hsv=[a[0],a[1]/100,a[2]/100];ink=hexOf(...fromHsv(...hsv))}else{ink=ui.way==='rgb'?hexOf(...a.map(x=>x/255)):hexOf(...fromHsl(a[0],a[1]/100,a[2]/100));const w=toHsv(...rgbOf(ink));hsv=[ui.way==='hsl'?a[0]:w[1]?w[0]:hsv[0],w[1],w[2]]}space.setInk(ink);refresh(i)},min:0,max,step:1,show:v=>Math.round(v),read:v=>v,unit});return sl});fields.append(...inner)
  const w=wheel();refresh=()=>{now.lastChild.style.setProperty('--c',ink);if(document.activeElement!==hex)hex.value=ink.toUpperCase();inner.forEach((n,i)=>{const v=read()[i],f=n.querySelector('.num'),r=n.querySelector('[type=range]');if(document.activeElement!==r)r.value=v;r.style.setProperty('--at',v/r.max*100+'%');if(document.activeElement!==f)f.value=Math.round(v)});w.redraw();mates.replaceChildren(...rows())}
  const mates=h('div.mates'),rows=()=>[list(harmony(ink,ui.kind,ui.turn))]
  const eye='EyeDropper' in window&&button('Pick from the screen',async()=>{try{use((await new window.EyeDropper().open()).sRGBHex.toLowerCase())}catch{}},{name:'dropper',cls:'outline'})
  mates.append(...rows());return [h('div.labMix',{},h('div',{},w),h('div',{},h('div.labNow',{},now,hex),choice('Numbers',[['hsv','HSV'],['hsl','HSL'],['rgb','RGB']],{get:()=>ui.way,set:v=>{ui.way=v;paint()}}),fields,h('div.pair',{},eye,button('Save in the project',()=>hold([ink]),{name:'plus',cls:'outline'})))),
   section('Goes with it',select('Harmony',Object.entries(harmonies),{get:()=>ui.kind,set:v=>{ui.kind=v;paint()}}),['near','split'].includes(ui.kind)&&slider('Distance on the wheel',{get:()=>ui.turn,set:v=>{ui.turn=v;mates.replaceChildren(...rows())},min:5,max:90,step:1,show:v=>v,read:v=>v,unit:'°'}),mates,button('Keep as a palette',async()=>{const n=await askText('Save palette','Name',harmonies[ui.kind]);if(n)pack(n,harmony(ink,ui.kind,ui.turn))},{cls:'link'})),
   recent().length>0&&section('Used lately',list(recent()))]
 }
 // ----- Palettes
 const palettes=()=>{
  const file=h('input',{type:'file',accept:'.gpl,.ase,.txt,.hex,.csv',hidden:true});file.onchange=async()=>{for(const f of file.files)try{if(f.size>2e6)throw Error('The file is too large for a palette.');const p=readPalette(f.name,new Uint8Array(await f.arrayBuffer()));pack(p.name,p.colors);app.tell('“'+p.name+'” has '+p.colors.length+' colors.')}catch(e){app.tell('“'+f.name+'” '+e.message,true)}}
  const out=p=>{const k=select('File',Object.entries(paletteKinds),{get:()=>ui.file||'gpl',set:v=>{ui.file=v}}),q=dialog('Export “'+p.name+'”',h('div',{},k,note('Any of these can be brought back in here too.')),{cls:'small',actions:[button('Cancel',()=>q.close(),{cls:'outline'}),button('Export',()=>{const kind=ui.file||'gpl';save({name:slug(p.name)+'.'+kind,blob:new Blob([writePalette(kind,p)])});q.close()},{cls:'primary'})]})}
  const row=(p,i)=>h('section.palette',{},h('header',{},h('b',{},p.name),tool('star',p.liked?'No favorite anymore':'Favorite',()=>keep(own().map(x=>x.id===p.id?{...x,liked:!x.liked}:x)),{'aria-pressed':String(!!p.liked)}),tool('plus','Add the current color',()=>keep(own().map(x=>x.id===p.id?{...x,colors:[...new Set([...x.colors,ink])].slice(0,64)}:x))),tool('edit','Rename',async()=>{const n=await askText('Rename palette','Name',p.name);if(n)keep(own().map(x=>x.id===p.id?{...x,name:n.slice(0,40)}:x))}),tool('download','Export',()=>out(p)),tool('trash','Delete “'+p.name+'”',async()=>{if(await ask('Delete “'+p.name+'”?','Your artwork keeps its colors.',{yes:'Delete',danger:true}))keep(own().filter(x=>x.id!==p.id))})),list(p.colors,button('Use in this project',()=>hold(p.colors),{cls:'link'})))
  const mine=[...own()].sort((a,b)=>(b.liked?1:0)-(a.liked?1:0))
  return [section('Colors of this project',saved().length?list(saved(),button('Export',()=>out({name:s.project.name,colors:saved()}),{cls:'link'})):note('Save colors here to have them in every color field of this project.')),section('Your palettes',h('div.pair',{},button('New palette',async()=>{const n=await askText('New palette','Name','Palette '+(own().length+1));if(n)pack(n,[ink])},{name:'plus',cls:'outline'}),button('Import',()=>file.click(),{name:'upload',cls:'outline'}),button('From the artwork',()=>{const c=s.design?mainColors(pixels(app,s.design),8,{near:.04,least:.004}).map(x=>x.color):[];c.length?pack(s.design.name,c):app.tell('There is nothing on the artboard yet.')},{name:'artwork',cls:'outline'})),file,mine.length?mine.map(row):note('Your palettes stay in this browser and are there in every project.'))]
 }
 // ----- The artwork
 const artwork=()=>{
  const d=s.design;if(!d)return [note('Open an artboard first.')];const all=inksOf(pixels(app,d)),info=h('p.note',{role:'status'});if(!all.length)return [note('There is nothing on the artboard yet.')]
  let to=ink;const target=h('input',{type:'color',value:to,'aria-label':'New color'});target.oninput=()=>{to=target.value};let from=all[0].color;const pick=h('div.shares',{},all.map(x=>h('button',{type:'button','aria-pressed':String(x.color===from),onclick:e=>{from=x.color;for(const b of pick.children)b.setAttribute('aria-pressed',String(b===e.currentTarget))}},h('i',{style:{'--c':x.color}}),h('span',{},x.color.toUpperCase()),h('small',{},x.share<.01?'under 1%':Math.round(x.share*100)+'%'))))
  return [section('Colors in “'+d.name+'”',h('p.inkCount',{},h('b',{},String(all.length)),h('span',{},all.length===1?'print color, about':'print colors, about')),note('An estimate: colors that look almost the same count as one, and soft edges are left out. Your printer decides how many screens it takes.'),pick),
   section('Replace a color',h('div.replace',{},h('span',{},'The chosen color becomes'),h('label.well',{style:{'--c':to}},target),button('Replace everywhere',()=>{const n=replaceColor(app,from,to,ui.near);n?(remember(to),app.tell(n===1?'Changed in one layer.':'Changed in '+n+' layers.'),setTimeout(()=>body.isConnected&&paint(),60)):info.textContent='No layer names a color this close to it.'},{cls:'primary'})),slider('Also similar colors',{get:()=>ui.near,set:v=>{ui.near=v},min:0,max:.25}),info),
   section('Fewer colors',note('Puts the effect Reduce colors on the selected layers. You can change the colors in the panel.'),h('div.pair',{},[2,3,4,6,8].map(n=>button(n+' colors',()=>{if(!s.pick.length)return app.tell('Select a layer first.');const c=mainColors(pixels(app,{...d,background:null}),n).map(x=>x.color);dlg.close();addFx(app,'reduce',{colors:c})},{cls:'outline'}))))]
 }
 // ----- On the garment
 const garment=()=>{
  const d=s.design;if(!d)return [note('Open an artboard first.')];const pic=app.painter.picture(d,300),colors=mainColors(pixels(app,d),10,{near:.04,least:.01}),main=c=>c.colors.front||Object.values(c.colors)[0]
  const card=(name,c,active,click)=>{const x=canvasOf(300,300),g=x.getContext('2d');g.fillStyle=c;g.fillRect(0,0,300,300);const z=Math.min(230/pic.width,230/pic.height);g.imageSmoothingQuality='high';g.drawImage(pic,150-pic.width*z/2,150-pic.height*z/2,pic.width*z,pic.height*z);const [level,say]=colors.length?readsOn(colors,c):['good',''];return h('button',{type:'button','aria-pressed':String(!!active),onclick:click},x,h('b',{},name),h('small',{'data-level':level},say))}
  const setTo=(c,n)=>{s.edit('Garment color',p=>{const w=current(p);for(const q in w.colors)if(w.colors[q]===main(w)||q==='front')w.colors[q]=c;w.name=n});paint()},add=()=>{if(s.project.colorways.length>=24)return;s.edit('New colorway',p=>{const w=structuredClone(current(p));w.id=uid();w.name='Colorway '+(p.colorways.length+1);p.colorways.push(w);p.active=w.id});paint()}
  return [section('Colorways of this project',h('div.cloths',{},s.project.colorways.map(c=>card(c.name,main(c),c.id===s.project.active,()=>{s.edit('Colorway',p=>{p.active=c.id},{quiet:true});paint()}))),h('div.pair',{},button('New colorway',add,{name:'plus',cls:'outline'}),button('Compare in 3D',()=>{dlg.close();app.compare()},{name:'compare',cls:'outline',disabled:s.project.colorways.length<2}))),section('Try another garment color',note('Click one to use it for “'+s.colorway.name+'”.'),h('div.cloths',{},garmentColors.map(([n,c])=>card(n,c,main(s.colorway)===c,()=>setTo(c,n)))))]
 }
 const views={mix:['Mix',mix],palettes:['Palettes',palettes],artwork:['Artwork',artwork],garment:['On the garment',garment]}
 const paint=()=>{refresh=()=>{};tabs.replaceChildren(...Object.entries(views).map(([k,[n]])=>button(n,()=>{ui.tab=tab=k;paint()},{'aria-pressed':String(tab===k)})));const top=body.closest('.body')?.scrollTop||0;body.replaceChildren(...views[tab][1]().flat(3).filter(Boolean));const b=body.closest('.body');if(b)b.scrollTop=top}
 paint();const dlg=dialog('Color Lab',h('div',{},tabs,body,h('p.note.labNote',{},'Colors are sRGB, the color space of screens and of the files you export.')),{cls:'wide'});return dlg
}
