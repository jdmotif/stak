// The font library and the ready-made lettering. Fonts are shown in the designer's own words. Lettering sets are made of ordinary text,
// shapes and effects, so the words can be typed over at any time. All team, school and brand names here are made up.
import {cleanDesignLayer} from '../design-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {addFont} from '../mockup/ownfonts.js'
import {fonts,loadFont} from '../mockup/type.js'
import {button,dialog,h,note,tool} from '../mockup/ui.js'
import * as E from './edit.js'
import {build,kit} from './library.js'
import {around,move,mul,scale} from './matrix.js'

const kinds=['Gothic','Varsity','Motorsport','Vintage','Graffiti','Industrial','Luxury','Condensed','Serif','Sans-serif','Handwritten','Experimental']
// Fonts that also belong to a second kind.
const also={'Playfair Display':['Luxury'],Cinzel:['Serif'],Marcellus:['Serif'],Italiana:['Sans-serif'],'STAK Display':['Condensed'],'Dela Gothic One':['Sans-serif','Experimental'],'Permanent Marker':['Graffiti'],'League Gothic':['Varsity'],'Alfa Slab One':['Vintage'],'Holtwood One SC':['Varsity'],Rye:['Serif'],'JetBrains Mono':['Industrial'],Graduate:['Vintage'],'Rubik Spray Paint':['Experimental'],'Rubik Wet Paint':['Experimental']}
const inKind=(f,k)=>f.group===k||also[f.name]?.includes(k),hold=app=>({star:[],recent:[],...app.space.set.fonts})
export const usedFont=(app,name)=>{const all=hold(app);app.space.keep({fonts:{...all,recent:[name,...all.recent.filter(x=>x!==name)].slice(0,8)}})}
// `get` and `set` belong to the text that is being changed. Without a chosen text the font is for the next one.
export function fontLibrary(app){
 const s=app.state,l=s.pick.length===1&&s.picked[0].type==='text'?s.picked[0]:null,now=()=>l?s.design.layers.find(x=>x.id===l.id)?.text.font:app.space.type.font||'STAK Display',was=l&&structuredClone(l.text);let on='All',changed=false
 const find=h('input',{type:'search',placeholder:'Find a font','aria-label':'Find a font'}),words=h('input',{type:'text',maxlength:'60','aria-label':'Your words',placeholder:'Type your own words'}),tabs=h('div.chips',{role:'group','aria-label':'Kind of font'}),list=h('div.fontList',{role:'listbox','aria-label':'Fonts'});words.value=l?l.text.value.split('\n')[0].trim().slice(0,60):''
 const eye=new IntersectionObserver(all=>{for(const e of all)if(e.isIntersecting){eye.unobserve(e.target);loadFont(e.target.dataset.font)}},{root:null,rootMargin:'200px'})
 const pick=async name=>{
  const f=fonts.find(x=>x.name===name);await loadFont(name);const near=w=>f.weights.reduce((a,b)=>Math.abs(b-w)<Math.abs(a-w)?b:a);if(l){changed=true;E.change(app,'Font',x=>{if(x.id===l.id)E.retype(x,{font:name,weight:near(x.text.weight)})},'font')}else app.space.keep({type:{...app.space.type,font:name,weight:near(700)}})
  for(const b of list.querySelectorAll('[data-font]'))b.setAttribute('aria-selected',String(b.dataset.font===name))
 }
 const paint=()=>{
  const q=find.value.trim().toLowerCase(),{star,recent}=hold(app),own=fonts.some(f=>f.own),names=['All',...(star.length?['Favorites']:[]),...(recent.length?['Recent']:[]),...(own?['Yours']:[]),...kinds];if(!names.includes(on))on='All';tabs.replaceChildren(...names.map(n=>button(n,()=>{on=n;find.value='';paint()},{'aria-pressed':String(!q&&on===n)})))
  const all=q?fonts.filter(f=>(f.name+' '+f.group+' '+(also[f.name]||[]).join(' ')).toLowerCase().includes(q)):on==='All'?fonts:on==='Favorites'?fonts.filter(f=>star.includes(f.name)):on==='Recent'?recent.map(n=>fonts.find(f=>f.name===n)).filter(Boolean):on==='Yours'?fonts.filter(f=>f.own):fonts.filter(f=>inKind(f,on)),text=words.value.trim()
  list.replaceChildren(...all.map(f=>{const fav=star.includes(f.name),heart=tool('star',(fav?'Take away from':'Add to')+' favorites: '+f.name,()=>{const v=hold(app);app.space.keep({fonts:{...v,star:fav?v.star.filter(x=>x!==f.name):[...v.star,f.name]}});paint()},{'aria-pressed':String(fav)});heart.classList.add('star');const b=h('button',{type:'button',role:'option','data-font':f.name,'aria-selected':String(now()===f.name),onclick:()=>pick(f.name)},h('b',{style:{'font-family':'"MK '+f.name+'"','font-weight':f.weights.includes(700)?700:f.weights[0]}},text||f.name),h('small',{},f.name+', '+[f.group,...(also[f.name]||[])].join(', ').toLowerCase()));eye.observe(b);return h('div',{role:'presentation'},b,heart)}));if(!all.length)list.append(note('No font fits. Try another word, or bring your own.'))
 }
 find.oninput=words.oninput=paint;let kept=false
 const d=dialog('Fonts',h('div.fontBox',{},h('div.pair',{},words,find),tabs,list,note('These fonts may be used in prints that you sell (Open Font License or Apache 2.0). For fonts you bring yourself, check their own license.')),{cls:'wide',onclose:()=>{eye.disconnect();if(!kept&&changed)E.change(app,'Font',x=>{if(x.id===l.id)E.retype(x,{font:was.font,weight:was.weight})},'font')},actions:[button('Add a font',()=>{addFont(app)},{name:'plus',cls:'link'}),button('Cancel',()=>d.close(),{cls:'outline'}),button('Use this font',()=>{kept=true;usedFont(app,now());d.close();if(!l)app.space.use('text');app.space.panels(true)},{cls:'primary'})]});paint();find.focus();list.querySelector('[aria-selected=true]')?.scrollIntoView({block:'center'})
}
// ----- Ready-made lettering. `main` is the text that takes the designer's own words.
const {T,S,G,fx,ink,white}=kit,X=2250,Y=2700
export const sets=[
 {id:'racing',name:'Racing team name',words:'NORTHLINE',small:'RACING DIVISION',make:(w,b)=>[S('Stripe one','rect',X,Y+520,3900,90,'#d8352a',{warp:{kind:'tilt',bend:.2}}),S('Stripe two','rect',X+200,Y+650,3500,60,ink),T('Team name',w,'Racing Sans One',X,Y,3900,white,{italic:true},{high:1150,fx:fx(['contour',{ink,width:34,corner:'sharp'}],['contour',{ink:'#d8352a',width:40,corner:'sharp'}],['contour',{ink,width:22,corner:'sharp'}])}),T('Line below',b,'Saira Stencil One',X,Y+900,2500,ink,{spacing:.12},{fx:fx(['contour',{ink:white,width:20}])})]},
 {id:'varsity',name:'College varsity lettering',words:'FERNHILL',small:'COLLEGE DEPT.',make:(w,b)=>[T('School',w,'Graduate',X,Y,3900,'#1f3a8a',{caps:true,spacing:.03},{high:1150,warp:{kind:'arch',bend:.35},fx:fx(['contour',{ink:'#f3e2c7',width:40}],['contour',{ink:'#1f3a8a',width:26}])}),T('Line below',b,'Graduate',X,Y+820,2300,'#1f3a8a',{spacing:.08},{fx:fx(['contour',{ink:'#f3e2c7',width:22}])})]},
 {id:'number',name:'Football jersey number',words:'27',small:'HARLAN',one:true,make:(w,b)=>[T('Name',b,'League Gothic',X,Y-1500,2500,white,{spacing:.12},{fx:fx(['contour',{ink:'#10204a',width:24}])}),T('Number',w,'Alfa Slab One',X,Y+200,2700,white,{tall:1.35},{high:2700,fx:fx(['contour',{ink:'#10204a',width:52,corner:'sharp'}],['contour',{ink:'#d8352a',width:46,corner:'sharp'}])})]},
 {id:'merch',name:'Vintage merchandise',words:'DUSTWOOD',small:'LIVE UNDER OPEN SKY, 1978',make:(w,b)=>[T('Name',w,'Holtwood One SC',X,Y,3800,'#c4472b',{},{high:1100,warp:{kind:'arc',bend:.3},fx:fx(['extrude',{by:120,angle:60,color:'#4a2a18',shade:0}],['worn',{amount:.28,size:700}])}),T('Line below',b,'Oswald',X,Y+950,3000,'#4a2a18',{weight:600,spacing:.1},{fx:fx(['worn',{amount:.25,size:600}])})]},
 {id:'chrome',name:'Chrome streetwear',words:'HYPERLUX',small:'',make:w=>[T('Name',w,'STAK Display',X,Y,4000,white,{italic:true},{high:1700,warp:{kind:'bulge',bend:.25},fx:fx(['chrome',{look:'mirror',depth:80,bands:.7}],['contour',{ink,width:26}],['contour',{ink:white,width:16}])})]},
 {id:'gothic',name:'Gothic lettering',words:'Nocturne',small:'NO LIGHT, NO SOUND',make:(w,b)=>[T('Name',w,'UnifrakturCook',X,Y,3900,white,{weight:700},{high:1500,fx:fx(['contour',{ink,width:30,corner:'sharp'}],['contour',{ink:white,width:14,corner:'sharp'}])}),T('Line below',b,'Pirata One',X,Y+860,2200,white,{spacing:.1},{fx:fx(['contour',{ink,width:18}])})]},
 {id:'badge',name:'Circular badge',words:'QUIET WATER CANOE CLUB',small:'74',make:(w,b)=>[S('Ground','ellipse',X,Y,3000,3000,'#1c2740'),S('Ring','ellipse',X,Y,2800,2800,null,{stroke:'#f3e2c7',strokeWidth:36}),S('Middle','ellipse',X,Y,1480,1480,'#c4472b'),T('Round text',Array(Math.max(1,Math.ceil(16/(w.length+3)))).fill(w.toUpperCase()+' ★ ').join(''),'Oswald',X,Y,2620,'#f3e2c7',{weight:600,shape:'circle'}),T('Number',b,'Alfa Slab One',X,Y,1000,'#f3e2c7',{},{high:700})]},
 {id:'athletic',name:'Athletic department',words:'TEMPO',small:'ATHLETIC DEPT.\nPROPERTY OF THE CLUB\nXXL',make:(w,b)=>[T('Name',w,'League Gothic',X,Y-250,3600,ink,{spacing:.03},{high:1500,fx:fx(['contour',{ink:white,width:20}])}),S('Line','rect',X,Y+640,3600,50,ink,{fx:fx(['contour',{ink:white,width:20}])}),T('Lines below',b,'League Gothic',X,Y+1330,2700,ink,{line:1.1,spacing:.05},{fx:fx(['contour',{ink:white,width:20}])})]},
 {id:'luxury',name:'Luxury minimal wordmark',words:'ORVELLE',small:'ATELIER DE COTON',make:(w,b)=>[T('Name',w,'Cinzel',X,Y,3400,ink,{weight:400,spacing:.22},{high:800}),T('Line below',b,'Marcellus',X,Y+520,1500,ink,{spacing:.3})]}
]
export async function lettering(app,t,words,small){
 const layers=await build({name:t.name,make:()=>[G(t.name,t.make(words||t.words,small||t.small).filter(x=>x.type!=='text'||x.text.value.trim()))]});return layers
}
// The layers in the middle of an artboard, as wide as four fifths of it.
function placed(app,d,layers){
 const probe={...d,layers},top=layers.find(l=>!l.parent),b=E.boundsOf(app,{...probe,w:4500,h:5400},[top.id]),k=Math.min(d.w*.8/b.w,d.h*.8/b.h),t=mul(move(d.w/2-b.x-b.w/2,d.h/2-b.y-b.h/2),around(scale(k),b.x+b.w/2,b.y+b.h/2))
 for(const l of layers){E.shift(l,t);E.growFx(l,k);E.settle(l);if(l.strokeWidth)l.strokeWidth*=k}return layers
}
export function typeSets(app){
 const d=app.state.design,words=h('input',{type:'text',maxlength:'60',placeholder:'Your words, for example your brand','aria-label':'Your words'}),small=h('input',{type:'text',maxlength:'80',placeholder:'Small line, if there is one','aria-label':'Small line'}),grid=h('div.setsGrid');let run=0
 const cards=sets.map(t=>{const pic=h('i');grid.append(h('button',{type:'button','data-set':t.id,onclick:()=>use(t)},pic,h('b',{},t.name)));return [t,pic]})
 const use=async t=>{win.close();const layers=placed(app,app.state.design,await lettering(app,t,words.value.trim(),small.value.trim()));if(E.insert(app,'Lettering “'+t.name+'”',layers).length){app.space.use('select');app.tell('Every word can be typed over: double-click it on the artboard.')}}
 const paint=async()=>{const mine=++run;for(const [t,pic] of cards){const layers=await lettering(app,t,words.value.trim(),small.value.trim());if(mine!==run||!win.isConnected)return;const w=440,q=330,c=canvasOf(w,q),probe={w,h:q,ppi:72,background:null};placed(app,probe,layers);app.painter.draw(c.getContext('2d'),{...probe,layers:layers.map(l=>cleanDesignLayer(l,{})).filter(Boolean)},[1,0,0,1,0,0],{background:false});pic.replaceChildren(c);await new Promise(r=>setTimeout(r))}}
 const win=dialog('Lettering to start from',h('div.library',{},h('div.pair',{},words,small),grid,note('Every word, font, color and outline can be changed afterwards. The names are made up.')),{cls:'wide'});let wait=0;words.oninput=small.oninput=()=>{clearTimeout(wait);wait=setTimeout(paint,250)};paint();if(!d)win.close()
}
