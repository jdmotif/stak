// The controls of adjustment layers, and the field for a color or gradient.
import {adjustKinds,cleanAdjust} from '../design-core.mjs'
import {inkColors} from '../mockup/colors.js'
import {palette} from '../mockup/panels.js'
import {button,choice,color,follow,h,note,select,slider,toggle,tool} from '../mockup/ui.js'
import {colorAt,curveOf} from './adjust.js'
import {inkCss,plainInk} from './shapes.js'

const channels=[['all','All'],['red','Red'],['green','Green'],['blue','Blue']],tint={all:'#f5f5f7',red:'#ff6b62',green:'#4cc38a',blue:'#5aa9ff'},ui={channel:'all',family:'reds',part:'middle',row:'red'}
// How often each brightness is found in what lies below the layer.
function spread(app,l,channel){
 const c=app.painter.picture(app.state.design,160,{skip:l.id}),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=new Float32Array(64),i=['red','green','blue'].indexOf(channel);for(let p=0;p<d.length;p+=4)if(d[p+3]>40)n[(i<0?Math.round(.2126*d[p]+.7152*d[p+1]+.0722*d[p+2]):d[p+i])>>2]++;const top=Math.max(1,...n);return [...n].map(v=>Math.sqrt(v/top))
}
const W=252,H=150
function curveField(app,l,set){
 const c=h('canvas.curve',{width:W*2,height:H*2,tabindex:'0',role:'application','aria-label':'Curve. Click to add a point, drag to move it, double-click to remove it.'}),x=c.getContext('2d');let hold=-1,bars=null
 const points=()=>l().set[ui.channel],spot=e=>{const r=c.getBoundingClientRect();return [Math.min(1,Math.max(0,(e.clientX-r.x)/r.width)),Math.min(1,Math.max(0,1-(e.clientY-r.y)/r.height))]}
 const paint=()=>{const p=points();if(!p)return;bars||=spread(app,l(),ui.channel);x.setTransform(2,0,0,2,0,0);x.fillStyle='#17191c';x.fillRect(0,0,W,H);x.fillStyle='#3a3f47';bars.forEach((v,i)=>x.fillRect(i*W/64,H-v*H*.8,W/64,v*H*.8));x.strokeStyle='#ffffff1c';x.lineWidth=1;for(let i=1;i<4;i++){x.strokeRect(i*W/4,-1,W/4,H+2);x.strokeRect(-1,i*H/4,W+2,H/4)}const f=curveOf(p);x.strokeStyle=tint[ui.channel];x.lineWidth=2;x.beginPath();for(let i=0;i<=W;i+=2)x.lineTo(i,H-f(i/W)*H);x.stroke();x.fillStyle='#fff';for(const [a,b] of p){x.beginPath();x.arc(a*W,H-b*H,4,0,7);x.fill()}}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);const s=spot(e),p=points().map(q=>[...q]);hold=p.findIndex(q=>Math.hypot((q[0]-s[0])*W,(q[1]-s[1])*H)<14);if(hold<0){if(p.length>15)return;p.push([s[0],s[1]]);p.sort((a,b)=>a[0]-b[0]);hold=p.findIndex(q=>q[0]===s[0]);set(p)}}
 c.onpointermove=e=>{if(hold<0||!c.hasPointerCapture(e.pointerId))return;const s=spot(e),p=points().map(q=>[...q]),a=p[hold-1]?.[0]??-.01,b=p[hold+1]?.[0]??1.01;p[hold]=[Math.min(b-.01,Math.max(a+.01,s[0])),s[1]];set(p)}
 c.onpointerup=()=>{hold=-1};c.ondblclick=e=>{const s=spot(e),p=points(),i=p.findIndex(q=>Math.hypot((q[0]-s[0])*W,(q[1]-s[1])*H)<14);if(i>=0&&p.length>2)set(p.filter((_,j)=>j!==i))}
 follow(paint);return c
}
const ready={
 light:[['Punchy',{light:.03,contrast:.35}],['Flat',{light:.05,contrast:-.35}],['Brighter',{light:.25,contrast:.05}]],
 curves:[['More contrast',{all:[[0,0],[.25,.18],[.75,.84],[1,1]]}],['Faded',{all:[[0,.14],[.3,.32],[1,.92]]}],['Negative',{all:[[0,1],[1,0]]}]],
 levels:[['Clean white',{all:[0,1,.85,0,1]}],['Deep black',{all:[.15,1,1,0,1]}]],
 warmth:[['Warm',{warmth:.4}],['Cool',{warmth:-.4}]],
 map:[['Black and white',{stops:[[0,'#000000'],[1,'#ffffff']]}],['Blue hour',{stops:[[0,'#0b0d2a'],[.55,'#007aff'],[1,'#f5f5f7']]}],['Rust',{stops:[[0,'#1d0f0a'],[.5,'#a63d1f'],[1,'#f3e2c7']]}],['Acid',{stops:[[0,'#12002b'],[.5,'#7a1fff'],[1,'#d8ff3e']]}]],
 mono:[['Soft',{}],['High contrast',{red:1.1,yellow:1,green:.1,cyan:-.1,blue:-.2,magenta:.6}],['Dark reds',{red:-.1,yellow:.6,green:.6}]],
 mixer:[['Swap red and blue',{red:[0,0,1,0],blue:[1,0,0,0]}]],posterize:[['3 steps',{steps:3}],['6 steps',{steps:6}]],hue:[['Blue tone',{tone:true}],['Half strength',{sat:-.5}]]
}
export function toneSide(app,l,first,ch){
 const kind=first.adjust,s=()=>l().set||first.set,put=(k,v)=>ch(adjustKinds[kind].name,x=>{x.set[k]=v},'tone'+k),slide=(label,k,min,max,step=.01,show=v=>Math.round(v*100),read=v=>v/100,unit='')=>slider(label,{get:()=>s()[k],set:v=>put(k,v),min,max,step,show,read,unit}),cell=(label,k,i,min,max)=>slider(label,{get:()=>s()[k]?.[i],set:v=>put(k,s()[k].map((n,j)=>j===i?v:n)),min,max,unit:''}),again=()=>app.space.panels(true)
 const channel=()=>choice('Channel',channels,{get:()=>ui.channel,set:v=>{ui.channel=v;again()}}),raw=v=>v
 const body={
  light:()=>[slide('Brightness','light',-1,1),slide('Contrast','contrast',-1,1)],
  levels:()=>{const c=ui.channel,bars=h('canvas.levels',{width:'504',height:'120','aria-hidden':'true'}),x=bars.getContext('2d'),n=spread(app,first,c);x.fillStyle='#17191c';x.fillRect(0,0,504,120);x.fillStyle=tint[c];n.forEach((v,i)=>x.fillRect(i*504/64,120-v*112,504/64-1,v*112));return [channel(),bars,cell('Black from',c,0,0,.98),slider('Middle',{get:()=>s()[c][1],set:v=>put(c,s()[c].map((n,j)=>j===1?v:n)),min:.1,max:4,show:raw,read:raw,unit:''}),cell('White from',c,2,.02,1),cell('Darkest',c,3,0,1),cell('Lightest',c,4,0,1)]},
  curves:()=>[channel(),curveField(app,l,p=>put(ui.channel,p)),note('Click to add a point. Double-click a point to remove it.')],
  exposure:()=>[slide('Exposure','stops',-5,5,.05,raw,raw,'EV'),slide('Lift','lift',-.5,.5),slide('Gamma','gamma',.1,5,.01,raw,raw)],
  hue:()=>[slide('Hue','turn',-180,180,1,raw,raw,'°'),slide('Saturation','sat',-1,1),slide('Lightness','light',-1,1),toggle('One color',{get:()=>s().tone,set:v=>put('tone',v)})],
  vibrance:()=>[slide('Vibrance','vibrance',-1,1),slide('Saturation','sat',-1,1)],
  balance:()=>[choice('Tones',[['dark','Shadows'],['middle','Middle'],['bright','Lights']],{get:()=>ui.part,set:v=>{ui.part=v;again()}}),cell('Cyan to red',ui.part,0,-1,1),cell('Magenta to green',ui.part,1,-1,1),cell('Yellow to blue',ui.part,2,-1,1),toggle('Keep brightness',{get:()=>s().keep,set:v=>put('keep',v)})],
  warmth:()=>[slide('Cool to warm','warmth',-1,1),slide('Green to magenta','tint',-1,1)],
  mono:()=>['red','yellow','green','cyan','blue','magenta'].map(k=>slide(k[0].toUpperCase()+k.slice(1)+'s',k,-1,2)),
  mixer:()=>[choice('Result',channels.slice(1),{get:()=>ui.row,set:v=>{ui.row=v;again()}}),cell('From red',ui.row,0,-2,2),cell('From green',ui.row,1,-2,2),cell('From blue',ui.row,2,-2,2),cell('Constant',ui.row,3,-1,1)],
  selective:()=>[select('Colors',['reds','yellows','greens','cyans','blues','magentas','whites','grays','blacks'].map(k=>[k,k[0].toUpperCase()+k.slice(1)]),{get:()=>ui.family,set:v=>{ui.family=v;again()}}),cell('Cyan',ui.family,0,-1,1),cell('Magenta',ui.family,1,-1,1),cell('Yellow',ui.family,2,-1,1),cell('Black',ui.family,3,-1,1)],
  map:()=>[stopsField(app,()=>s().stops,v=>put('stops',v)),toggle('Turn around',{get:()=>s().turn,set:v=>put('turn',v)})],
  threshold:()=>[slide('Level','level',0,1)],posterize:()=>[slide('Steps','steps',2,32,1,raw,Math.round)],invert:()=>[note('Every color becomes its opposite.')]
 }[kind]()
 return [ready[kind]&&h('div.row.presetRow',{},ready[kind].map(([n,v])=>button(n,()=>ch(adjustKinds[kind].name+': '+n,x=>{x.set=cleanAdjust(kind,v)}),{cls:'chip'}))),...body,h('div.pair',{},button('Reset',()=>ch('Reset adjustment',x=>{x.set=cleanAdjust(kind,{})}),{name:'reset',cls:'outline'}),button(first.visible?'Turn off':'Turn on',()=>ch('Adjustment on or off',x=>{x.visible=!x.visible}),{name:'eye',cls:'outline'}))]
}
// ----- A row of colors on a line. Click the line to add one, drag it off to take it away.
export function stopsField(app,get,set){
 let at=0;const bar=h('div.stops',{role:'group','aria-label':'Colors of the gradient'}),well=color('Color',{get:()=>get()[at]?.[1]||'#000000',set:v=>set(get().map((s,i)=>i===at?[s[0],v,s[2]??1]:s)),saved:palette(app),presets:inkColors}),place=slider('Position',{get:()=>get()[at]?.[0]??0,set:v=>move(v)}),clear=slider('Opacity',{get:()=>get()[at]?.[2]??1,set:v=>set(get().map((s,i)=>i===at?[s[0],s[1],v]:s))})
 const move=v=>{const list=get().map(s=>[...s]),mine=list[at];mine[0]=v;list.sort((a,b)=>a[0]-b[0]);at=list.indexOf(mine);set(list)}
 const off=tool('trash','Take this color off',()=>{if(get().length>2){const list=get().filter((_,i)=>i!==at);at=Math.max(0,at-1);set(list)}})
 const paint=()=>{const list=get();at=Math.min(at,list.length-1);bar.style.setProperty('--g',inkCss({kind:'linear',angle:0,stops:list}));off.disabled=list.length<3;bar.replaceChildren(...list.map((s,i)=>{const b=h('button',{type:'button','aria-label':'Color '+(i+1)+' of '+list.length,'aria-pressed':String(i===at),style:{'--x':s[0]*100+'%','--c':s[1]}});b.onpointerdown=e=>{e.stopPropagation();at=i;const r=bar.getBoundingClientRect();const go=m=>move(Math.min(1,Math.max(0,(m.clientX-r.x)/r.width))),end=()=>{removeEventListener('pointermove',go);removeEventListener('pointerup',end)};addEventListener('pointermove',go);addEventListener('pointerup',end);paint();refresh()};b.onfocus=()=>{if(at!==i){at=i;refresh()}};return b}))}
 const inner=[well,place,clear],refresh=()=>app.space.refresh();bar.onpointerdown=e=>{const r=bar.getBoundingClientRect(),t=Math.min(1,Math.max(0,(e.clientX-r.x)/r.width)),list=get();if(list.length>7)return;const c=colorAt(list,t),made=[t,'#'+c.slice(0,3).map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join(''),c[3]],next=[...list,made].sort((a,b)=>a[0]-b[0]);at=next.indexOf(made);set(next)}
 follow(paint);return h('div.stopsField',{},h('div.stopsRow',{},bar,off),...inner)
}
// One color, or a gradient.
export function inkField(app,label,get,set,again){
 const grad=typeof get()==='object'&&get(),kind=choice(label,[['one','Color'],['linear','Gradient'],['radial','Round']],{get:()=>{const v=get();return typeof v==='object'&&v?v.kind:'one'},set:v=>{const now=get(),c=plainInk(now);set(v==='one'?c:{kind:v,angle:now?.angle??90,stops:now?.stops||[[0,c,1],[1,c==='#1d1d1f'?'#f5f5f7':'#1d1d1f',1]]});again()}})
 return h('div.inkField',{},kind,grad?[stopsField(app,()=>get().stops||[[0,'#000000'],[1,'#000000']],v=>set({...get(),stops:v})),grad.kind==='linear'&&slider('Direction',{get:()=>get().angle??0,set:v=>set({...get(),angle:v}),min:-180,max:180,step:1,show:v=>v,read:v=>v,unit:'°'})]:color(label,{get:()=>plainInk(get()||'#000000'),set,saved:palette(app),presets:inkColors}))
}
