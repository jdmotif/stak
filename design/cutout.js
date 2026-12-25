// Remove background: a window of its own that starts with a finished suggestion. First the picture is read: a logo, an illustration or a
// photograph. A plain color is taken out by its color, a photograph by finding its subject, on this computer. Several results can be
// compared, everything can be corrected by hand, and the result is a mask, so nothing is ever lost.
import {cleanFx} from '../design-core.mjs'
import {uid} from '../mockup-core.mjs'
import {save,slug} from '../mockup/export.js'
import {canvasOf} from '../mockup/noise.js'
import {button,choice,collect,color,dialog,follow,h,icon,note,slider,toggle} from '../mockup/ui.js'
import * as A from './area.js'
import {agree,closeups,colorAt,decide,mergeLooks,rejoin,spots,sweep} from './backdrop.js'
import {bench,ctx,groundOf,tilesOf} from './bench.js'
import {follow as trail,kept} from './cut.js'
import {applyMarks} from './cutter.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {meet,grow,sizeOf,still} from './matrix.js'
import {menu} from './menu.js'
import {writePNG} from './png.js'
import {words} from './touch.js'
import {work} from './work.js'

const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''),bytes=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),rest=()=>new Promise(r=>setTimeout(r,20))
export const canCut=l=>!!l&&!['adjust','fill','group'].includes(l.type)
const modes=[['auto','Automatic'],['white','Remove white'],['black','Remove black'],['pick','Remove a color'],['subject','Keep the subject'],['outer','Only the outer background'],['hand','By hand']],named={white:'white',black:'black',color:'plain'}
const kinds={logo:'Logo',illustration:'Illustration',photo:'Photo'},found={logo:'Logo detected.',illustration:'Detailed artwork detected.',photo:'Photo detected.'}
const brushes=[['drop','Erase','eraser','Takes away what is under the brush'],['keep','Restore','brush','Brings the original pixels back'],['refine','Refine edge','wand','Works out the edge again under the brush, for hair and fabric'],['soft','Soften','smudge','Makes the edge softer under the brush'],['recover','Fill in','bucket','Makes half clear parts solid again']]
const calm={inner:'smart',flip:[],hard:0,feather:0,smooth:0,shift:0,fringe:3,pure:true,fine:true,least:0,crumbs:false,noWhite:false,noBlack:false,shade:'',refined:false}
export async function cutout(app,{way='auto',as='mask'}={}){
 const s=app.state,l=s.picked[0],d=s.design;if(s.pick.length!==1||!canCut(l))return app.tell('Select one picture or layer first.',true);if(E.isLocked(d,l))return app.tell('This layer is locked. Unlock it first.',true)
 await app.sources.all([d]);const bare={...d,background:null,layers:[{...l,opacity:1,blend:'normal',visible:true,parent:null,mask:undefined,clip:undefined,fx:undefined,solid:undefined}]},box=meet(grow(E.boundsOf(app,bare,[l.id])||{x:0,y:0,w:1,h:1},1),{x:0,y:0,w:d.w,h:d.h});if(!box)return app.tell('This layer lies outside the artboard.',true)
 const X=Math.floor(box.x),Y=Math.floor(box.y),W=Math.min(d.w,Math.ceil(box.x+box.w))-X,H=Math.min(d.h,Math.ceil(box.y+box.h))-Y,SIDE=innerWidth<800?800:1200,k=Math.min(1,SIDE/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),t=Math.max(1,Math.round(H*k)),grain=l.type==='image'?Math.max(1,sizeOf(l.m)):1
 // The layer as it is, at any size.
 const shot=(w,h)=>{const c=canvasOf(w,h);app.painter.draw(ctx(c),bare,[w/W,0,0,h/H,-X*w/W,-Y*h/H],{background:false});return c}
 const small=shot(w,t),data=ctx(small).getImageData(0,0,w,t).data,seen=await work('read',{data,w,h:t}),areas=seen.inside.areas,plainColor=seen.look.color||[255,255,255];if(document.querySelector('dialog.cutDialog'))return
 const o={...calm,mode:way,kind:seen.kind,result:'',pick:hex(plainColor),tolerance:seen.tolerance,outside:!seen.look.oneInk,hold:'move',size:46,back:'check',cloth:Object.values(s.colorway.colors)[0],own:'#c9b79c',view:'result',split:.5,under:false,busy:false}
 const seeds=[],finds=[],marks=[],own=()=>({...calm,tolerance:seen.tolerance,crumbs:o.kind==='illustration'})
 let auto=null,groups=[],sheets={},sheetNo=0,base=null,made=null,live=null,stopped=false,parts=null,failed='',shades=null,results=[],cover=null
 const method=()=>o.mode==='auto'?(o.kind===seen.kind?seen.way:o.kind==='photo'?'subject':'color'):o.mode==='subject'?'subject':o.mode==='hand'?'hand':'color'
 const refs=()=>o.mode==='white'?[[255,255,255]]:o.mode==='black'?[[0,0,0]]:o.mode==='pick'?(seeds.length?seeds.map(q=>q.c):[bytes(o.pick)]):[plainColor],same=()=>refs().length===1&&!seeds.length&&refs()[0].every((v,i)=>Math.abs(v-plainColor[i])<14),mapped=()=>method()==='color'&&areas.length>0&&o.mode!=='outer'&&same()
 // ----- Which closed-in areas stay. The reading suggests it, the choice above the results changes all, a click changes one.
 const artAt=i=>{const v=o.inner==='keep'?true:o.inner==='drop'?false:areas[i].art;return o.flip.includes(i)?!v:v}
 const inside=()=>{
  if(o.mode==='outer')return {holes:false};if(!mapped())return {holes:same()?o.inner==='drop'||o.inner==='smart'&&seen.look.oneInk:!o.outside}
  const stay=[],go=[];areas.forEach((a,i)=>(artAt(i)?stay:go).push([a.x,a.y]));return !go.length?{holes:false}:!stay.length?{holes:true}:seen.look.oneInk?{holes:true,keep:stay}:{holes:false,drop:go}
 }
 const setting=()=>{const how=method(),list=refs(),area=how==='color'?inside():{};return {way:how,refs:list,tolerance:o.tolerance,...area,seeds:o.mode==='pick'&&!area.holes&&seeds.length?seeds.map(q=>[q.x,q.y]):null,ink:same()&&area.holes?seen.look.ink:null,sheet:how==='subject'?sheets[o.refined&&sheets.fine?'fine':'plain']||null:null,...Object.fromEntries(['hard','feather','smooth','shift','fringe','pure','fine','least','crumbs','noWhite','noBlack','shade'].map(n=>[n,o[n]]))}}
 const keyOf=q=>JSON.stringify({...q,sheet:q.sheet?q.sheet.no:0}),bank=new Map(),cutFor=async q=>{const key=keyOf(q);let r=bank.get(key);if(!r){r=await work('cut',{data,w,h:t,k,grain,q});r.key=key;bank.set(key,r);if(bank.size>10)bank.delete(bank.keys().next().value)}return r}
 // ----- The window
 const others=h('div.others',{role:'group','aria-label':'Results'}),info=h('p.cutSays',{role:'status'}),side=h('div.cutSide'),say=(text,kind='')=>{info.textContent=text;info.dataset.kind=kind}
 const go=button(as==='area'?'Select it':'Apply as mask',()=>done(as),{cls:'primary',title:'Hides the background. The original stays whole, and the mask can be painted on at any time.'}),more=button('Other ways',e=>menu([as!=='mask'&&{name:'Mask',icon:'mask',about:'Hides everything else',run:()=>done('mask')},{name:'New transparent layer',icon:'layers',about:'The original stays below it, hidden',run:()=>done('layer')},as!=='area'&&{name:'Selection',icon:'area',about:'Selects what stays and changes nothing',run:()=>done('area')},{name:'Export transparent PNG',icon:'download',about:'Saves the cutout as a file',run:()=>done('png')}].filter(Boolean),{at:e.currentTarget,label:'Other ways to use the result',tell:x=>say(x)}),{name:'more',cls:'outline'})
 let running=false,again=false,out=null,sheetsOf={}
 async function paint(){
  if(running){again=true;return}running=true;go.disabled=more.disabled=true;try{do{again=false;const r=await cutFor(setting());if(stopped)return;base=r}while(again)}catch(e){console.warn(e);say('This could not be worked out. Try another way.','unsure');return}finally{running=false}
  made=null;compose();advise();desk.draw();choose()
 }
 // The marks of the hand on top. While a line is being drawn, only that line is added to what was there.
 const compose=()=>{
  if(!base)return;made||={m:applyMarks(base.m,base.px,w,t,live?marks.filter(a=>a!==live):marks)};const m=live&&(live.do==='keep'||live.do==='drop')?applyMarks(made.m,base.px,w,t,[live]):made.m
  const c=canvasOf(w,t),i=new ImageData(new Uint8ClampedArray(base.px),w,t);for(let j=0;j<m.length;j++)i.data[j*4+3]=Math.min(m[j],data[j*4+3]);ctx(c).putImageData(i,0,0);cover=m;sheetsOf={}
  if(base.dark){const f=canvasOf(w,t);ctx(f).putImageData(darkOf(base.dark,w,t),0,0);ctx(f).drawImage(c,0,0);out=f}else out=c
 }
 const darkOf=(a,w,h)=>{const i=new ImageData(w,h);for(let j=0;j<a.length;j++)i.data[j*4+3]=a[j];return i}
 const maskView=()=>{if(!cover||live)return null;if(!sheetsOf.white){const a=new ImageData(w,t),b=new ImageData(w,t);for(let j=0,q=0;j<cover.length;j++,q+=4){const v=Math.min(cover[j],data[q+3]);a.data[q]=a.data[q+1]=a.data[q+2]=v;a.data[q+3]=255;b.data[q]=255;b.data[q+1]=45;b.data[q+2]=70;b.data[q+3]=(255-v)*.62}const put=i=>{const c=canvasOf(w,t);ctx(c).putImageData(i,0,0);return c};sheetsOf={white:put(a),red:put(b)}}return sheetsOf}
 const advise=()=>{
  if(!cover)return;const share=kept(cover,data),how=method();go.disabled=more.disabled=o.busy||running||share<=0;if(o.busy||failed)return
  const tap=words('Click','Tap'),back=o.mode==='auto'&&o.kind===seen.kind?found[o.kind]+' ':'',big=areas.filter(a=>!a.speck),what=named[seen.back]||'plain',unsure=!!auto&&auto.sure<.45
  if(how==='clear'&&!marks.length)say(cover.every((v,i)=>v>data[i*4+3]-3)?'This picture already has a transparent background. If you see a light or dark rim, take it off under “Edge”.':'The rim is cleaned. Compare before and after.')
  else if(how==='subject')say(!sheets.plain?tap+' the thing you want to keep.':(!finds.length&&o.mode==='auto'?back:'')+(finds.length?'':unsure?'Not sure about this one. Look at the other results. ':'The subject was found automatically. ')+words('Click a part to add it, or hold Alt and click to take it away.','To change what stays, choose “Add part” or “Take away”, then tap it.'),unsure&&!finds.length?'unsure':'')
  else if(how==='hand')say(marks.length?'Undo takes back your last stroke.':'Nothing is removed automatically here. Paint with Erase, and bring parts back with Restore.')
  else if(share<.002)say('Everything would be removed. Try a lower tolerance.','unsure');else if(share>.999)say(o.mode==='pick'?tap+' the color in the picture that should go.':'Nothing is removed yet. Try a higher tolerance.')
  else{
   const stay=mapped()?areas.filter((a,i)=>!a.speck&&artAt(i)).length:0,gone=big.length-stay,areaSays=!mapped()||!big.length?(setting().holes?'Closed-in areas are gone too.':'Areas inside the artwork were kept.'):(stay&&gone?stay+' closed-in '+(stay>1?'areas stay':'area stays')+', '+gone+(gone>1?' go':' goes')+'. ':stay?'The '+(stay>1?stay+' '+what+' areas':what+' area')+' inside the artwork '+(stay>1?'stay. ':'stays. '):'The closed holes inside the artwork are gone too. ')+tap+' a mark in the picture to change one.'
   const doubt=o.mode==='auto'&&!seen.sure&&!o.flip.length&&o.inner==='smart';say(back+(o.mode==='auto'?'The '+what+' background was found and removed. ':'')+areaSays+(doubt?' This one can be read in two ways, so look at the other results too.':''),doubt?'unsure':'')
  }
 }
 // ----- The marks on closed-in areas: a tick stays, a dash goes.
 const shown=()=>mapped()&&o.hold==='move'&&!o.busy?areas.map((a,i)=>[a,i]).filter(([a])=>!a.speck).slice(0,24):[]
 const over=(x,cam,q)=>{
  if(live&&!['keep','drop'].includes(live.do)){x.save();x.strokeStyle='rgba(0,122,255,.45)';x.lineCap=x.lineJoin='round';x.lineWidth=live.size*w*cam.z;x.beginPath();live.points.forEach(([u,v],n)=>x[n?'lineTo':'moveTo'](cam.x+u*w*cam.z,cam.y+v*t*cam.z));x.lineTo(cam.x+live.points.at(-1)[0]*w*cam.z+.1,cam.y+live.points.at(-1)[1]*t*cam.z);x.stroke();x.restore()}
  if(!['result','split'].includes(o.view))return;for(const [a,i] of shown()){if(a.deep*cam.z<9*q)continue;const X=cam.x+a.x*w*cam.z,Y=cam.y+a.y*t*cam.z,on=artAt(i),r=10*q;x.beginPath();x.arc(X,Y,r,0,7);x.fillStyle=on?'#007aff':'#1d1d1f';x.fill();x.lineWidth=2*q;x.strokeStyle='#fff';x.stroke();x.beginPath();if(on){x.moveTo(X-r*.42,Y);x.lineTo(X-r*.1,Y+r*.34);x.lineTo(X+r*.45,Y-r*.32)}else{x.moveTo(X-r*.42,Y);x.lineTo(X+r*.42,Y)}x.stroke()}
 }
 const tap=(x,y,a)=>{
  const how=method();if(how==='subject')return learn(x,y,o.hold==='take'?false:o.hold==='add'||!a.alt);if(o.mode==='pick'){const c=colorAt(data,w,t,x,y);if(!c)return;if(!a.shift&&!o.addColor)seeds.length=0;seeds.push({x,y,c});o.pick=hex(c);build();return paint()}
  const near=shown().map(([q,i])=>[Math.hypot((q.x-x)*w,(q.y-y)*t)*a.cam.z,q,i]).sort((p,q)=>p[0]-q[0])[0],px=[Math.floor(x*w),Math.floor(y*t)],o4=(px[1]*w+px[0])*4,pale=Math.max(...plainColor.map((v,c)=>Math.abs(v-data[o4+c])))<40;let hit=near&&near[0]<24*(devicePixelRatio||1)?near[2]:-1
  if(hit<0&&pale)hit=shown().filter(([q])=>x>=q.box[0]&&x<=q.box[2]&&y>=q.box[1]&&y<=q.box[3]).sort((p,q)=>(p[0].box[2]-p[0].box[0])*(p[0].box[3]-p[0].box[1])-(q[0].box[2]-q[0].box[0])*(q[0].box[3]-q[0].box[1]))[0]?.[1]??-1
  if(hit>=0){o.flip=o.flip.includes(hit)?o.flip.filter(i=>i!==hit):[...o.flip,hit];o.result='';build();paint()}
 }
 const stroke=(line,when)=>{
  if(when==='start'){live=line;marks.push(line);made=null}else if(when==='drop'){marks.splice(marks.indexOf(line),1);live=null;made=null}
  if(when==='end'){live=null;made=null;compose();advise();desk.draw();return build()}if(stroke.on)return;stroke.on=true;requestAnimationFrame(()=>{stroke.on=false;if(stopped)return;compose();desk.draw()})
 }
 const desk=bench(app,{w,t,k,o,pics:()=>({before:small,after:out,mask:maskView}),built:v=>{if(v!=='cloth')build()},tap,stroke,over,views:['two','mask','veil']})
 desk.stage.dataset.of='cutout'
 // ----- The subject
 const rough=list=>{
  const all=new Float32Array(w*t);for(const f of list)for(let y=0;y<t;y++){const row=Math.min(f.h-1,Math.floor(y*f.h/t))*f.w;for(let x=0;x<w;x++){const v=f.m[row+Math.min(f.w-1,Math.floor(x*f.w/w))],i=y*w+x;all[i]=f.keep?Math.max(all[i],v):Math.min(all[i],1-v)}}return all
 }
 const asked=(keep=auto?.keep)=>[...(keep||[]).map(f=>({keep:true,m:f.data,w:f.w,h:f.h})),...finds]
 const sheetFrom=(first,list,close=1)=>{
  const all=rough(first),near=Math.max(3,Math.round(Math.max(w,t)*.018)),seenTwice=list.length?mergeLooks(all,w,t,list,near):all,fine=seen.look.share>.8&&!finds.some(f=>!f.keep)?rejoin(data,seenTwice,w,t,plainColor):seenTwice,clean=sweep(decide(data,fine,w,t,Math.round(near*close)),w,t,finds.filter(f=>f.keep).map(f=>f.at),all);return {...trail(data,clean.map(v=>v*255),w,t,Math.max(1,Math.round(Math.max(w,t)/500)),.0002),no:++sheetNo}
 }
 const flat=()=>{const c=canvasOf(w,t),x=ctx(c);x.fillStyle='#808080';x.fillRect(0,0,w,t);x.drawImage(small,0,0);return c}
 const working=on=>{o.busy=on;desk.stage.toggleAttribute('data-busy',on);go.disabled=more.disabled=on||!cover}
 const engine=async()=>{try{return await import('/design-subject.js')}catch(e){console.warn(e);failed='x';return null}}
 const noEngine=()=>{failed='';working(false);if(!stopped){o.mode='pick';build();paint();setTimeout(()=>say('This browser can’t find subjects by itself. Take the background out by its color, or erase it by hand.','unsure'),400)}}
 async function search(){
  if(auto||o.busy)return;working(true);say('Looking for the subject on your computer. The first time takes a little longer.');await rest();const S=await engine(),c=flat(),got=[];if(!S)return noEngine()
  try{for(const [n,[x,y]] of spots.entries()){got.push(await S.find(c,x,y));if(stopped)return;say('Looking for the subject, '+Math.round((n+1)/spots.length*100)+'%');await rest();if(n===4){const a=agree(got);if(a.sure>.86)break}}}catch(e){console.warn(e);return noEngine()}
  auto=agree(got);groups=auto.groups;await renew(S);if(stopped)return;working(false);build();await paint();alternatives()
 }
 // The same question again, for parts of the picture at a time: there the model sees twice as much of every edge.
 const closer=async(S,first,across,quiet)=>{const c=flat(),list=[];for(const q of closeups(rough(first),w,t,across)){const part=canvasOf(q.w,q.h);ctx(part).drawImage(c,-q.x,-q.y);while(quiet&&live)await rest();list.push({...q,find:await S.find(part,...q.at)});if(stopped)return list;if(!quiet)say('Looking closely at the edges');await rest()}return list}
 const renew=async S=>{const first=asked();if(!first.length){sheets={};return}const list=await closer(S,first,2);if(stopped)return;sheets={plain:sheetFrom(first,list)}}
 const learn=async(x,y,keep)=>{if(o.busy)return;working(true);say('Looking at that part');await rest();const S=await engine();if(!S)return noEngine();try{const got=await S.find(flat(),x,y);if(stopped)return;finds.push({keep,m:got.data,w:got.w,h:got.h,at:[x,y]});o.refined=false;await renew(S);if(stopped)return}catch(e){console.warn(e);return noEngine()}working(false);build();await paint();alternatives()}
 // ----- Results to choose from. Each one is worked out for real, so its small picture is what you get.
 const mini=r=>{const f=Math.min(1,150/Math.max(w,t)),c=canvasOf(Math.max(1,Math.round(w*f)),Math.max(1,Math.round(t*f))),i=canvasOf(w,t),px=new ImageData(new Uint8ClampedArray(r.px),w,t);for(let j=0;j<r.m.length;j++)px.data[j*4+3]=r.m[j];ctx(i).putImageData(px,0,0);const x=ctx(c);x.imageSmoothingQuality='high';if(r.dark){const g=canvasOf(w,t);ctx(g).putImageData(darkOf(r.dark,w,t),0,0);x.drawImage(g,0,0,c.width,c.height)}x.drawImage(i,0,0,c.width,c.height);return c}
 const differs=(a,b)=>{let n=0;for(let i=0;i<a.m.length;i++)n+=Math.abs(a.m[i]-b.m[i]);if(a.dark||b.dark)n+=a.m.length;return n/255/a.m.length>.0004}
 const choose=()=>{for(const b of others.children)b.setAttribute('aria-pressed',String(b.dataset.result===o.result))}
 let round=0
 async function alternatives(){
  const turn=++round,how=method(),list=[],set=x=>({...own(),...x}),halo=seen.back==='white'?{noWhite:true}:seen.back==='black'?{noBlack:true}:{};results=[];others.replaceChildren();if(o.mode!=='auto'||how==='clear'||how==='hand')return
  if(how==='color'){
   if(o.kind==='illustration')list.push(['detail','Preserve detail',set({})],['clean','Clean edges',set({smooth:2*Math.max(1,grain),least:6,crumbs:false,...halo})],['all','Remove all '+(named[seen.back]==='plain'?'of the color':named[seen.back]),set({inner:'drop'})],['grain','Preserve texture',set({tolerance:Math.max(2,Math.round(seen.tolerance*.45))})],['outside','Outside only',set({inner:'keep'})])
   else list.push(['smart','Recommended',set({})],['outside','Outside only',set({inner:'keep'})],['all','Remove all '+(named[seen.back]==='plain'?'of the color':named[seen.back]),set({inner:'drop'})],['detail','Preserve fine details',set({crumbs:true,tolerance:Math.max(2,Math.round(seen.tolerance*.5))})])
  }else if(how==='subject'&&sheets.plain){
   shades=await work('shadows',{data,m:base.m,w,h:t});if(stopped||turn!==round)return
   list.push(['smart','Recommended',set({})],['fine','Refined subject',set({refined:true}),async()=>{if(sheets.fine)return;const S=await engine();if(!S)return;const plain=sheets.plain,first=asked(),l=await closer(S,first,3,true);if(!stopped&&sheets.plain===plain)sheets.fine=sheetFrom(first,l,.6)}],shades.keep&&['shade','Preserve shadow',set({shade:'keep'})],shades.drop&&['noshade','Remove shadow',set({shade:'drop'})])
   if(!finds.length)groups.slice(0,2).forEach((g,i)=>list.push(['part'+i,'Only this',set({}),null,()=>{auto={...auto,keep:[g]};sheets={plain:sheetFrom(asked([g]),[])}},()=>({...sheetFrom(asked([g]),[])})]))
   if(seen.look.share>.55)list.push(['color','Take out the plain color',null,null,()=>{o.mode='outer'}])
  }
  o.result=list[0]?.[0]||'';if(list[0]&&!marks.length&&how==='color'){Object.assign(o,list[0][2])}
  const first=how==='color'?await cutFor(settingFor(list[0][2])):base;if(stopped||turn!==round)return
  for(const [id,name,values,prepare,run,sheet] of list.filter(Boolean)){
   const tile=h('button',{type:'button','data-result':id,'aria-pressed':String(o.result===id),'data-best':id===list[0][0]||null,onclick:()=>{if(run)run();if(values)Object.assign(o,values);if(id==='color')o.mode='outer';o.result=id;failed='';build();paint()}},h('i',{},icon(id==='color'?'drop':'wand')),h('span',{},name),id===list[0][0]&&h('b',{},'Suggested'));others.append(tile);if(!values)continue
   tile.disabled=true;(async()=>{try{if(prepare){tile.dataset.wait='';while(live)await rest();await prepare()}if(stopped||turn!==round)return;const r=id===list[0][0]?first:sheet?await work('cut',{data,w,h:t,k,grain,q:{...settingFor(values),sheet:sheet()}}):await cutFor(settingFor(values));if(stopped||turn!==round)return
    // A result that is the same as the suggestion is no choice.
    if(id!==list[0][0]&&!differs(r,first))return tile.remove();tile.querySelector('i').replaceChildren(mini(r));tile.disabled=false;delete tile.dataset.wait}catch(e){console.warn(e);tile.remove()}})()
  }
 }
 const settingFor=values=>{const was={...o};Object.assign(o,values);try{return setting()}finally{Object.assign(o,was)}}
 const undo=()=>{if(marks.length){marks.pop();made=null;compose();advise();desk.draw()}else if(finds.length){finds.pop();sheets={plain:sheetFrom(asked(),[])};paint()}else return;build()}
 // ----- The settings
 const set=key=>v=>{o[key]=v;o.result='';parts?.refresh();paint()},px={step:1,show:v=>v,read:v=>v,unit:'px'},off=(b,why)=>{follow(()=>{b.disabled=why()});return b}
 const mode=v=>{o.mode=v;o.hold=v==='hand'?'drop':'move';if(['white','black','pick'].includes(v))o.outside=!seen.look.oneInk||v==='pick';Object.assign(o,own());o.flip=[];failed='';others.replaceChildren();build();desk.build();if(method()==='subject'&&!auto){search();return}paint().then(alternatives)}
 function build(){
  const how=method(),holds=how==='subject'?[['add','Add part','plus','Tap or click something that should stay'],['take','Take away','minus','Tap or click something that should go'],...brushes]:brushes,brush=brushes.some(b=>b[0]===o.hold);if(!brush&&!['move',...holds.map(b=>b[0])].includes(o.hold))o.hold='move'
  parts=collect(()=>[
   h('div',{},h('h4',{},'Kind of artwork'),choice('Kind of artwork',Object.entries(kinds),{get:()=>o.mode==='auto'?o.kind:'',set:v=>{o.kind=v;mode('auto')}})),
   how==='color'&&h('div',{},o.mode==='pick'&&note(words('Click the color in the picture. Hold Shift to add one more.','Tap the color in the picture.')),o.mode==='pick'&&toggle('Add to the colors already picked',{get:()=>o.addColor,set:v=>{o.addColor=v}}),
    mapped()?h('div',{},h('h4',{},'Areas inside the artwork'),choice('Areas inside the artwork',[['smart','As suggested'],['keep','Keep all'],['drop','Remove all']],{get:()=>o.flip.length?'':o.inner,set:v=>{o.flip=[];set('inner')(v);build()}})):o.mode!=='outer'&&toggle('Only remove background connected to the outside',{get:()=>same()?!inside().holes:o.outside,set:v=>{o.inner=v?'keep':'drop';set('outside')(v)}}),
    slider('Tolerance',{get:()=>o.tolerance,set:set('tolerance'),min:0,max:60,...px,unit:''}),slider('Smallest part to keep',{get:()=>o.least,set:set('least'),min:0,max:60,...px})),
   how==='subject'&&h('div',{},note('This runs on your computer. Your picture is not sent anywhere.'),shades&&(shades.keep||shades.drop)&&choice('Shadow',[['','As found'],...(shades.keep?[['keep','Keep shadow']]:[]),...(shades.drop?[['drop','Remove shadow']]:[])],{get:()=>o.shade,set:set('shade')})),
   h('h4',{},'Fix by hand'),h('div.pair.brushPair',{},holds.map(([v,n,i,about])=>button(n,()=>{o.hold=o.hold===v?'move':v;build();desk.build();desk.draw()},{name:i,cls:'outline','aria-pressed':String(o.hold===v),title:about}))),brush&&slider('Brush size',{get:()=>o.size,set:v=>{o.size=v;parts?.refresh()},min:4,max:200,...px}),(marks.length||finds.length)>0&&button('Undo last',undo,{name:'undo',cls:'link'}),
   h('details.cutEdge',{open:build.edge||how==='clear'||null,ontoggle:e=>{build.edge=e.currentTarget.open}},h('summary',{},'Edge'),h('div',{},slider('Smooth',{get:()=>o.smooth,set:set('smooth'),min:0,max:30,...px}),slider('Feather',{get:()=>o.feather,set:set('feather'),min:0,max:60,...px}),slider('Contract or expand',{get:()=>o.shift,set:set('shift'),min:-20,max:20,...px}),slider('Edge contrast',{get:()=>o.hard,set:set('hard')}),toggle('Preserve small details',{get:()=>o.fine,set:set('fine')},'Thin lines and dots survive smoothing and contracting'),toggle('Clean the edge colors',{get:()=>o.pure,set:set('pure')},'Takes the old background out of soft edges'),how!=='color'&&slider('Defringe',{get:()=>o.fringe,set:set('fringe'),min:0,max:20,...px}),toggle('Remove white halo',{get:()=>o.noWhite,set:set('noWhite')}),toggle('Remove black halo',{get:()=>o.noBlack,set:set('noBlack')}),button('Reset edge',()=>{const {hard,feather,smooth,shift,fringe,pure,fine,noWhite,noBlack}=calm;Object.assign(o,{hard,feather,smooth,shift,fringe,pure,fine,noWhite,noBlack});build();paint()},{name:'reset',cls:'link'}))),
   h('details.cutEdge.cutWays',{open:build.ways??(way!=='auto'||null),ontoggle:e=>{build.ways=e.currentTarget.open}},h('summary',{},'Other methods'),h('div',{},h('div.cutModes',{role:'group','aria-label':'How'},modes.map(([v,n])=>h('button',{type:'button','data-mode':v,'aria-pressed':String(o.mode===v),onclick:()=>mode(v)},v==='auto'&&icon('wand'),h('span',{},n)))))),
   ...desk.ground(),o.back!=='check'&&as!=='area'&&toggle('Keep this color behind it',{get:()=>o.under,set:v=>{o.under=v}},'Adds a color layer below, also in closed gaps')
  ].flat().filter(Boolean));const top=side.scrollTop;side.replaceChildren(...parts.node);side.scrollTop=top
 }
 const win=dialog(as==='area'?'Select the subject':'Remove background',h('div.cutout.cutDesk',{},h('div.cutMain',{},desk.bar,desk.stage,info,others),side),{cls:'wide cutDialog',onclose:()=>{stopped=true;desk.stop();bank.clear()},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),more,go]})
 win.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!/^(text|number|search)$/.test(e.target.type||'')){e.preventDefault();e.stopPropagation();undo()}})
 o.crumbs=o.kind==='illustration';go.disabled=true;build();if(method()==='subject')search();else paint().then(()=>!stopped&&alternatives())
 // ----- The same at the size of the artboard. The original is only read, never written.
 // A layer that has a mask already: the person decides what happens to it.
 const askMask=()=>new Promise(resolve=>{let answer='';const pick=(v,n,text)=>h('button.maskWay',{type:'button','data-way':v,onclick:()=>{answer=v;q.close()}},h('b',{},n),h('span',{},text)),q=dialog('This layer already has a mask',h('div.maskWays',{},pick('meet','Combine','Only what both masks show stays visible'),pick('new','Replace','The old mask goes. Undo brings it back'),pick('copy','Separate copy','A copy of the layer gets the new mask, the original stays as it is and is hidden')),{cls:'small',onclose:()=>resolve(answer),actions:[button('Cancel',()=>q.close(),{cls:'outline'})]})})
 async function done(kind){
  let join='meet';if(kind==='mask'&&l.mask){join=await askMask();if(!join||stopped)return}
  working(true);say('Working at full size');await rest();const colors=kind==='layer'||kind==='png';let r
  try{const full=shot(W,H),px=ctx(full).getImageData(0,0,W,H).data;full.width=full.height=1;r=await work('finish',{data:px,w:W,h:H,k:1,grain,q:setting(),marks,colors},[px.buffer])}catch(e){console.warn(e);working(false);say('This picture is too large for this browser. Make the artboard smaller first.','unsure');return}
  if(stopped)return;if(!r.some){working(false);return paint()}
  const sheet=canvasOf(W,H);if(colors)ctx(sheet).putImageData(new ImageData(r.px,W,H),0,0);else ctx(sheet).putImageData(darkOf(r.mask,W,H),0,0);const shade=r.dark&&canvasOf(W,H);if(shade)ctx(shade).putImageData(darkOf(r.dark,W,H),0,0)
  if(kind==='png'){let c=sheet;if(shade){c=shade;ctx(c).drawImage(sheet,0,0)}const x=ctx(c),file={name:slug(l.name+' cutout')+'.png',blob:await writePNG({width:W,height:H,ppi:d.ppi,strip:(y,h)=>x.getImageData(0,y,W,h).data})};save(file);app.lastExport=file;working(false);return say('Saved as '+file.name+', '+W+' × '+H+' px.')}
  const surface=tilesOf(sheet,X,Y),dark=shade&&tilesOf(shade,X,Y);if(kind==='area'){win.close();s.mark('Select what stays',surface);return app.tell('What stays is selected now. The layer itself is unchanged.')}
  const old=join==='meet'&&l.mask&&A.ofMask(app.painter,d,l),pure=o.pure&&method()!=='hand',kindOf=method(),both=old?A.combine(old,surface,'meet'):surface,below=o.under&&o.back!=='check'&&C.groundLayer(groundOf(o)),make=art=>({kind:'paint',show:true,m:still,art,density:1,feather:0,on:true,linked:true});win.close();let id=''
  const under=(q,p,x)=>{const list=[below,dark&&E.clean({id:uid(),type:'paint',name:(l.name+' shadow').slice(0,60),visible:true,locked:false,fixed:false,opacity:1,blend:'normal',tag:'',m:still,art:C.record(app,p,dark,'Shadow'),alphaLock:false,parent:null})].filter(Boolean).map(y=>({...y,parent:x.parent||null}));q.layers.splice(q.layers.indexOf(x),0,...list)}
  if(kind==='mask')E.edit(app,'Remove background',(q,p)=>{
   let x=q.layers.find(y=>y.id===l.id);if(join==='copy'){const c={...structuredClone(x),id:id=uid(),name:(x.name+' cutout').slice(0,60)};q.layers.splice(q.layers.indexOf(x)+1,0,c);x.visible=false;x=q.layers.find(y=>y.id===id)}
   x.mask=make(C.record(app,p,both,'Mask'));under(q,p,x);if(!pure)return
   // Soft edges still hold the old background. An effect takes it out, so the picture itself stays as it was.
   const fx=cleanFx([{id:uid(),kind:'pure',on:true,opacity:1,blend:'normal',set:kindOf==='color'?{way:'mix',from:hex(refs()[0]),size:1}:{way:'near',from:'#ffffff',size:Math.max(1,o.fringe*Math.max(1,grain))}}]);x.fx=[...fx,...(x.fx||[]).filter(f=>f.kind!=='pure')].slice(0,16)
  });else E.edit(app,'Cut out to a new layer',(q,p)=>{
   const x=q.layers.find(y=>y.id===l.id);id=uid();const {text,fill,stroke,w:_w,h:_h,shape,design,warp,path,art,adjust,set,...rest}=structuredClone(x);q.layers.splice(q.layers.indexOf(x)+1,0,{...rest,id,type:'paint',name:(x.name+' cutout').slice(0,60),m:still,art:C.record(app,p,surface,x.name),alphaLock:false});under(q,p,q.layers.find(y=>y.id===id));x.visible=false
  })
  if(id)s.choose([id]);app.tell((id?'The cutout is a layer of its own. The original is below it, hidden.':'The background is hidden. Nothing is deleted: paint on the mask to bring parts back.')+(dark?' The shadow is a layer below it.':''),false,{time:8000,action:id?undefined:'Add Contour',run:()=>app.space.find('contour')?.run()})
 }
}
