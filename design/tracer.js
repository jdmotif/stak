// Picture to outlines: the window that turns a picture into shapes with points that can be edited.
import {fit} from './touch.js'
import {uid} from '../mockup-core.mjs'
import {cleanFx,designLimits,fxStart} from '../design-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {button,choice,collect,dialog,h,note,slider,toggle} from '../mockup/ui.js'
import {cutLayer,maskOf,readLayer} from './autocut.js'
import {canCut} from './cutout.js'
import * as E from './edit.js'
import {grow,meet,move,mul,scale} from './matrix.js'
import {movePath,pathBox,trace} from './paths.js'
import {work} from './work.js'

const ctx=c=>c.getContext('2d',{willReadFrequently:true})
// Starting points. Each one only sets the controls below it, and everything can be changed after.
const start={mode:'colors',colors:6,merge:.12,speck:4,smooth:.4,corners:.55,simple:.35,fine:false,holes:true},ways={
 logo:['Logo',{colors:4,merge:.3,corners:.8,smooth:.3,speck:4}],ink:['Black and white',{mode:'ink',colors:5}],type:['Typography',{colors:2,merge:.3,corners:.95,smooth:.2,simple:.25,speck:3,fine:true}],drawing:['Illustration',{colors:9,merge:.1}],
 few:['Limited colors',{colors:3,merge:.5,simple:.45}],detail:['High detail',{colors:12,merge:.03,speck:2,smooth:.2,simple:.12,corners:.7,fine:true}],shape:['Silhouette',{mode:'shape',holes:false,simple:.4}],cut:['Cut path',{mode:'cut',holes:false,smooth:.6,simple:.5,speck:12}]
}
export async function tracer(app){
 const s=app.state,l=s.picked[0],d=s.design;if(s.pick.length!==1||!canCut(l))return app.tell('Select one picture or layer first.',true);await app.sources.all([d])
 const bare={...d,background:null,layers:[{...l,opacity:1,blend:'normal',visible:true,parent:null,clip:undefined}]},box=meet(grow(E.boundsOf(app,bare,[l.id])||{x:0,y:0,w:1,h:1},1),{x:0,y:0,w:d.w,h:d.h});if(!box)return app.tell('This layer lies outside the artboard.',true)
 const X=Math.floor(box.x),Y=Math.floor(box.y),W=Math.ceil(box.w),H=Math.ceil(box.h),o={...start,way:'',ground:true,look:'result'},temp='trace-'+uid();let made=null,run=0,ground=null,kind='',scene=bare,stopped=false
 const size=()=>o.fine?2400:1500,shot=most=>{const k=Math.min(2,most/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),t=Math.max(1,Math.round(H*k)),c=canvasOf(w,t);app.painter.draw(ctx(c),o.ground&&ground?scene:bare,[w/W,0,0,t/H,-X*w/W,-Y*t/H],{background:false});return {c,k,w,h:t,data:ctx(c).getImageData(0,0,w,t).data}}
 let from=shot(size());const view=canvasOf(1),old=canvasOf(1),line=h('input',{type:'range',min:'0',max:'100',value:'50','aria-label':'Before and after'}),info=h('p.note',{role:'status'}),chips=h('div.shares.traceInks'),facts=h('div.traceFacts'),warn=h('div'),off=new Set(),go=button('Make outlines',()=>done(),{cls:'primary'}),stage=h('div.cutStage.traceStage',{'data-back':'check'},view,old,line)
 line.oninput=()=>stage.style.setProperty('--at',line.value+'%')
 // One color: everything darker than the middle becomes one black shape. A silhouette takes everything that is not clear.
 const one=()=>o.mode!=='colors',flat=data=>{const p=new Uint8ClampedArray(data.length),dark=o.colors/12;for(let i=0;i<p.length;i+=4){const v=(.3*data[i]+.59*data[i+1]+.11*data[i+2])/255,a=data[i+3]/255;p[i+3]=a>.5&&(o.mode!=='ink'||v<.15+dark*.7)?255:0}return p}
 const sums=()=>work('outlines',{data:one()?flat(from.data):from.data,w:from.w,h:from.h,o:{colors:o.colors,merge:o.merge,speck:o.speck**2*from.k**2*4,smooth:o.smooth,near:.2+o.simple*2,sharp:.45+(1-o.corners)*1.4,palette:one()?['#000000']:null,skip:[...off],holes:o.holes}})
 const pointsOf=m=>m.path.reduce((k,p)=>k+p.points.length,0),count=()=>made.layers.reduce((n,x)=>n+pointsOf(x),0)
 const draw=()=>{const both=o.look==='both';stage.toggleAttribute('data-both',both);for(const c of [view,old]){c.width=from.w;c.height=from.h}if(both)ctx(old).drawImage(from.c,0,0);const x=ctx(view);if(o.look==='before'){x.drawImage(from.c,0,0);return}for(const m of made?.layers||[]){x.beginPath();trace(x,m.path);if(o.look==='lines'||o.mode==='cut'){x.lineWidth=Math.max(1,from.w/500);x.strokeStyle=o.mode==='cut'?'#ff00ff':'#007aff';x.stroke()}else{x.fillStyle=o.mode==='colors'?m.color:app.space.ink;x.fill('evenodd')}}}
 const paint=()=>{const mine=++run;info.textContent='Drawing the outlines';go.disabled=true;setTimeout(async()=>{if(mine!==run)return;const r=await sums();if(mine!==run||stopped)return;made=r;draw();const n=count(),parts=made.layers.reduce((n,m)=>n+m.path.length,0),big=made.layers.some(m=>pointsOf(m)>designLimits.points||m.path.length>600),level=n<400?['Simple','good']:n<2500?['Medium','good']:n<8000?['High','fair']:['Very high','low'];go.disabled=!n||big
   info.textContent=!n?'Nothing left to draw. Use a smaller “Smallest shape” or bring a color back.':big?'That is too much detail for shapes. Raise “Smallest shape” or “Fewer points”, or use fewer colors.':made.layers.length+(made.layers.length===1?' shape, ':' shapes, ')+n.toLocaleString()+' points'
   facts.replaceChildren(...[['Separate parts',parts.toLocaleString()],['Anchor points',n.toLocaleString()],['Complexity',level[0],level[1]],['Colors found',one()?'1':String(made.colors.length)]].map(([a,b,q])=>h('div',{'data-level':q||null},h('span',{},a),h('b',{},b))))
   const photo=o.mode==='colors'&&(kind==='photo'||kind==='subject');warn.replaceChildren(...(photo||n>8000?[h('div.careful',{},photo?'This looks like a photo. Shapes can’t hold its soft shades, so it turns into a poster of flat colors with many points. If you want it to stay a photo, keep the picture. For one ink, “Make halftone” suits a photo better.':'This many points makes the file heavy, and cutters and embroidery programs have trouble with it. Fewer colors or larger smallest shapes help.')]:[]))
   chips.replaceChildren(...(one()?[]:made.colors.map(c=>h('button',{type:'button','aria-pressed':String(!off.has(c.color)),title:off.has(c.color)?fit('Left out. Click to bring it back.'):fit('Click to leave this color out'),onclick:()=>{off.has(c.color)?off.delete(c.color):off.add(c.color);paint()}},h('i',{style:{'--c':c.color}}),h('span',{},c.color.toUpperCase()),h('small',{},Math.round(c.share*100)+'%')))))},60)}
 const set=(k,again=true)=>v=>{o[k]=v;parts.refresh();if(['colors','mode','merge'].includes(k))off.clear();again?paint():draw()},px={step:1,show:v=>v,read:v=>v,unit:''};let parts={refresh(){}};const side=h('div'),modes=h('div'),mark=()=>[...modes.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(['result','lines','both','before'][i]===o.look)))
 const use=k=>{Object.assign(o,start,ways[k][1],{way:k});off.clear();from=shot(size());build();paint()}
 const build=()=>{parts=collect(()=>[h('h4',{},'What is it'),h('div.traceWays',{role:'group','aria-label':'Starting point'},Object.entries(ways).map(([k,[n]])=>h('button',{type:'button','data-way':k,'aria-pressed':String(o.way===k),onclick:()=>use(k)},n))),
   ground&&toggle('Leave out the background',{get:()=>o.ground,set:v=>{o.ground=v;off.clear();from=shot(size());paint()}},'One even color lies around the artwork. The same color inside it stays.'),
   o.mode==='ink'&&slider('How dark',{get:()=>o.colors,set:set('colors'),min:1,max:12,...px}),o.mode==='colors'&&slider('Colors',{get:()=>o.colors,set:set('colors'),min:1,max:12,...px}),o.mode==='colors'&&slider('Merge similar colors',{get:()=>o.merge,set:set('merge')}),chips,
   h('h4',{},'Lines'),slider('Smooth',{get:()=>o.smooth,set:set('smooth')}),slider('Keep corners',{get:()=>o.corners,set:set('corners')}),slider('Fewer points',{get:()=>o.simple,set:set('simple')}),slider('Smallest shape',{get:()=>o.speck,set:set('speck'),min:1,max:24,...px,unit:'px'}),toggle('Fine detail',{get:()=>o.fine,set:v=>{o.fine=v;from=shot(size());paint()}}),toggle('Keep holes',{get:()=>o.holes,set:set('holes')},'Openings inside a shape, such as in an O'),
   o.mode==='cut'&&note('A cut path is a line for a cutter. It becomes a layer of its own, apart from the artwork. Have your printer check it.')]);side.replaceChildren(...parts.node.filter(Boolean));modes.replaceChildren(choice('Show',[['result','Result'],['lines','Paths'],['both','Compare'],['before','Original']],{get:()=>o.look,set:v=>{set('look',false)(v);mark()}}));mark()}
 const win=dialog('Convert to vector',h('div.cutout',{},h('div',{},modes,warn,stage,info,facts),side),{cls:'wide cutDialog traceWin',onclose:()=>{stopped=true;run++;app.sources.surfaces.map.delete(temp)},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),go]});build();info.textContent='Looking at the picture'
 // An even background is found the same way as in Remove background, so it never becomes a shape by accident.
 try{const r=l.mask||l.type==='text'?null:await readLayer(app,d,l);if(stopped)return;if(r){kind=r.seen.way==='subject'?'subject':r.seen.kind;const cut=r.seen.way==='color'&&await cutLayer(r);if(stopped)return
  if(cut){app.sources.surfaces.set(temp,cut.surface);scene={...bare,layers:[{...bare.layers[0],mask:maskOf(temp),fx:[...cleanFx([{id:uid(),kind:'pure',on:true,opacity:1,blend:'normal',set:{...fxStart('pure',d),way:'mix',from:cut.from,size:1}}]),...(l.fx||[])]}]};ground=true;from=shot(size());build()}}}catch(e){console.warn(e)}
 if(!o.way&&!run)kind==='logo'?use('logo'):paint()
 function done(){
  const back=mul(move(X,Y),scale(1/from.k)),group=uid(),cut=o.mode==='cut',plain=o.mode==='ink'||o.mode==='shape',names={ink:' outline',shape:' silhouette'},layers=made.layers.map(m=>{const path=movePath(m.path,back),b=pathBox(path),c=[b.x+b.w/2,b.y+b.h/2];return {id:uid(),type:'path',name:cut?'Cut line, not printed':plain?l.name.slice(0,50)+names[o.mode]:m.color.toUpperCase(),path:movePath(path,move(-c[0],-c[1])),m:move(...c),fill:cut?null:plain?app.space.ink:m.color,stroke:cut?'#ff00ff':null,...(cut?{strokeWidth:Math.max(1,Math.max(d.w,d.h)/600)}:{}),parent:made.layers.length>1?group:undefined}});win.close()
  const put=E.insert(app,cut?'Make a cut path':'Picture to outlines',[...(layers.length>1?[{id:group,type:'group',name:(l.name+' outlines').slice(0,60)}]:[]),...layers]);if(!put.length)return
  if(cut)return app.tell('The cut path is a layer of its own, on top of the artwork. Hide it before you export the artwork.',false,{action:'Edit points',run:()=>app.space.use('pen')})
  E.edit(app,'',q=>{const x=q.layers.find(y=>y.id===l.id);if(x)x.visible=false},{quiet:true});app.tell('The outlines are ready. The picture is hidden below them.',false,layers.length===1?{action:'Edit points',run:()=>app.space.use('pen')}:undefined)
 }
}
