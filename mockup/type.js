import {flat} from '../design/paths.js'
// Text on fabric. Everything is measured in em first, so a size in centimeters only scales the result.
export const fonts=[
 ['STAK Display','Streetwear',[400],'stak-display.woff2'],['Anton','Condensed',[400],'anton.woff2'],['League Gothic','Condensed',[400],'league-gothic.woff2'],['Bebas Neue','Condensed',[400],'bebas-neue.woff2'],
 ['Oswald','Condensed',[200,300,400,500,600,700],'oswald.woff2'],['UnifrakturCook','Gothic',[700],'unifrakturcook.woff2'],['Graduate','Varsity',[400],'graduate.woff2'],['Racing Sans One','Motorsport',[400],'racing-sans-one.woff2'],
 ['Playfair Display','Serif',[400,500,600,700,800,900],'playfair-display.woff2'],['Archivo','Sans-serif',[100,200,300,400,500,600,700,800,900],'archivo.woff2'],['Inter','Sans-serif',[100,200,300,400,500,600,700,800,900],'inter.woff2'],['Space Grotesk','Sans-serif',[300,400,500,600,700],'space-grotesk.woff2'],
 ['JetBrains Mono','Monospace',[100,200,300,400,500,600,700,800],'jetbrains-mono.woff2'],['Permanent Marker','Handwritten',[400],'permanent-marker.woff2'],
 ['Caveat Brush','Handwritten',[400],'caveat-brush.woff2'],['Pirata One','Gothic',[400],'pirata-one.woff2'],['New Rocker','Gothic',[400],'new-rocker.woff2'],['Rye','Vintage',[400],'rye.woff2'],['Holtwood One SC','Vintage',[400],'holtwood-one-sc.woff2'],['Alfa Slab One','Varsity',[400],'alfa-slab-one.woff2'],
 ['Black Ops One','Industrial',[400],'black-ops-one.woff2'],['Saira Stencil One','Industrial',[400],'saira-stencil-one.woff2'],['Faster One','Motorsport',[400],'faster-one.woff2'],['Dela Gothic One','Streetwear',[400],'dela-gothic-one.woff2'],['Rubik Glitch','Experimental',[400],'rubik-glitch.woff2'],['Monoton','Experimental',[400],'monoton.woff2'],['Bungee Shade','Experimental',[400],'bungee-shade.woff2'],
 ['Cinzel','Luxury',[400,500,600,700,800,900],'cinzel.woff2'],['Italiana','Luxury',[400],'italiana.woff2'],['Marcellus','Luxury',[400],'marcellus.woff2'],['Sedgwick Ave Display','Graffiti',[400],'sedgwick-ave-display.woff2'],['Rubik Wet Paint','Graffiti',[400],'rubik-wet-paint.woff2'],['Rubik Spray Paint','Graffiti',[400],'rubik-spray-paint.woff2']
].map(([name,group,weights,file])=>({name,group,weights,file}))
const loading=new Map(),ready=new Set(),waiting=new Set()
// Tells when a font has arrived, so that words drawn with a stand-in are drawn again.
export const onFont=fn=>waiting.add(fn)
// Fonts from the designer's own device. They stay in this browser and are never sent anywhere.
export async function ownFont(name,blob){const face=new FontFace('MK '+name,await blob.arrayBuffer());await face.load();document.fonts.add(face);if(!fonts.some(f=>f.name===name))fonts.push({name,group:'From your device',weights:[400],own:true});ready.add(name);loading.set(name,Promise.resolve());measured.clear();tall.clear();for(const fn of waiting)fn(name)}
export const hasFont=name=>ready.has(name)
export function forgetFont(name){const i=fonts.findIndex(f=>f.name===name&&f.own);if(i>=0)fonts.splice(i,1);loading.delete(name);ready.delete(name);for(const f of [...document.fonts])if(f.family.replaceAll('"','')==='MK '+name)document.fonts.delete(f);measured.clear();tall.clear()}
export function loadFont(name){
 const font=fonts.find(f=>f.name===name)
 if(!font)return Promise.resolve()
 if(!loading.has(name)){
  const face=new FontFace('MK '+name,'url(/'+font.file+')',{weight:font.weights.length>1?font.weights[0]+' '+font.weights.at(-1):String(font.weights[0])})
  document.fonts.add(face)
  loading.set(name,face.load().then(()=>{ready.add(name);for(const fn of waiting)fn(name)},()=>{loading.delete(name)}))
 }
 return loading.get(name)
}
const EM=200,LEAN=.21
const ruler=document.createElement('canvas').getContext('2d')
const fontOf=t=>(!fonts.find(f=>f.name===t.font)||fonts.find(f=>f.name===t.font).weights.includes(t.weight)?t.weight:400)+' '+EM+'px "MK '+t.font+'",sans-serif'
const measured=new Map(),tall=new Map()
// How far the letters of a font reach up and down, in em.
function reach(t){
 const key=fontOf(t)+ready.has(t.font);let v=tall.get(key);if(v)return v
 ruler.font=fontOf(t);const m=ruler.measureText('HÉgjy');tall.set(key,v={up:m.actualBoundingBoxAscent/EM,down:m.actualBoundingBoxDescent/EM,cap:ruler.measureText('H').actualBoundingBoxAscent/EM,lean:new Map()});return v
}
// The look of every letter: the look of the whole text, with that of its own part over it.
const partOf=(t,i)=>{let own=null;for(const p of t.parts||[])if(i>=p.from&&i<p.to)own={...own,...p};return own}
export const fontsIn=t=>[...new Set([t.font,...(t.parts||[]).map(p=>p.font)].filter(Boolean))]
const flatten=part=>flat(part,.004)
const flatLine=points=>{const n=points.at(-1)[2];return {n,at(d){let i=1;while(i<points.length-1&&points[i][2]<d)i++;const a=points[i-1],b=points[i],l=b[2]-a[2]||1e-6,k=(d-a[2])/l;return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,Math.atan2(b[1]-a[1],b[0]-a[0])]}}}
// Where each letter goes, in em, with the box around all of them.
export function layout(t){
 const {color,strokeColor,shadowColor,ground,...form}=t,names=fontsIn(t),key=JSON.stringify(form)+names.map(n=>ready.has(n))
 if(measured.has(key))return measured.get(key)
 for(const n of names)if(!ready.has(n))loadFont(n)
 const base={font:t.font,weight:t.weight,size:1,lift:t.lift||0,spacing:t.spacing,italic:!!t.italic,under:!!t.under,strike:!!t.strike},wide=t.wide||1,high=t.tall||1,glyphs=[],styles=[]
 const styleAt=i=>{const p=partOf(t,i);if(!p)return base;const {from,to,color,...own}=p,s={...base,...own},k=JSON.stringify(s),old=styles.find(x=>x.k===k);if(old)return old.s;styles.push({k,s});return s}
 const print=c=>t.caps?c.toUpperCase():t.lower?c.toLowerCase():c
 ruler.fontKerning=t.kern===false?'none':'auto'
 // Letters of one look are measured together, so the font's own kerning counts.
 const measure=chars=>{
  let x=0,run='',from=0,look=null;const at=[],widths=[]
  chars.forEach(({c,i,s},n)=>{if(s!==look){run='';from=x;look=s}ruler.font=fontOf(s);const w=ruler.measureText(c).width/EM,k=s.size*wide;at.push(from+(ruler.measureText(run+c).width/EM-w)*k);widths.push(w*k);run+=c;x=from+ruler.measureText(run).width/EM*k})
  let gap=0;for(let n=0;n<chars.length;n++){at[n]+=gap;gap+=chars[n].s.spacing*(n<chars.length-1?1:0)+(t.kerns?.[chars[n].i]||0)};return {chars,at,widths,width:chars.length?x+gap:0}
 }
 let index=0;const lines=t.value.split('\n').map(line=>{const out=[...line].map((c,n)=>({c:print(c),i:index+n,s:styleAt(index+n)}));index+=out.length+1;return out}),rows=[]
 // With a width, words go to the next line where they no longer fit.
 for(const line of lines){
  if(!t.box){rows.push(measure(line));continue}
  let now=[],word=[];const flush=()=>{if(!word.length)return;const both=[...now,...word],lean=both.slice(0,both.findLastIndex(x=>x.c.trim())+1);if(now.some(x=>x.c.trim())&&measure(lean).width>t.box){rows.push(measure(now.slice(0,now.findLastIndex(x=>x.c.trim())+1)));now=word}else now=both;word=[]}
  for(const x of line){word.push(x);if(!x.c.trim()||x.c==='-')flush()}flush();rows.push(measure(now))
 }
 const widest=Math.max(.01,t.box||0,...rows.map(r=>r.width)),along=t.along?.[0]&&flatLine(flatten(t.along[0]))
 const put=(o,x,y,r,w,k=1)=>glyphs.push({c:o.c,i:o.i,s:o.s,x:x+Math.sin(r)*o.s.lift,y:y-Math.cos(r)*o.s.lift,r,w,k})
 let deep=0;rows.forEach((row,n)=>{
  if(along){
   // Along a line of the designer's own.
   const {n:long}=along,shut=t.along[0].closed,from=(t.align==='left'?0:t.align==='right'?long-row.width:(long-row.width)/2)+(t.start||0)*long
   return row.chars.forEach((o,i)=>{let d=from+row.at[i]+row.widths[i]/2;if(shut)d=((d%long)+long)%long;const [x,y,a]=along.at(d),up=(t.side||0)-n*t.line;put(o,x+Math.sin(a)*up,y-Math.cos(a)*up,a,row.widths[i])})
  }
  if(t.shape==='vertical')return row.chars.forEach((o,i)=>put(o,n*1.15,i*(t.line*.98+t.spacing),0,row.widths[i]))
  if(t.shape==='none'){
   // Stacked: every line grows until it is as wide as the widest one.
   const k=t.fit&&row.width?widest/row.width:1;if(t.fit)deep=n?deep+Math.max(.1,reach(base).cap*k*high+t.line-.82):0
   const from=t.fit?0:(t.align==='left'?0:t.align==='right'?widest-row.width:(widest-row.width)/2)
   return row.chars.forEach((o,i)=>put(o,from+(row.at[i]+row.widths[i]/2)*k,t.fit?deep:n*t.line,0,row.widths[i]*k,k))
  }
  // Around a circle. The bend says how much of it the widest line covers.
  const sweep=t.shape==='circle'?Math.PI*2*(widest/(widest+.35)):Math.PI*1.25*t.bend/100,sign=t.shape==='valley'?-1:1
  const radius=widest/sweep,r=Math.max(.15,radius-sign*n*t.line)
  row.chars.forEach((o,i)=>{
   const a=(row.at[i]+row.widths[i]/2-row.width/2)/radius
   put(o,Math.sin(a)*r,-Math.cos(a)*r*sign,a*sign,row.widths[i])
  })
 })
 const pad=t.stroke*.12+t.shadow*.12+(t.outline?.03:0)+.02
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9
 const shown=t.caps?t.value.toUpperCase():t.lower?t.value.toLowerCase():t.value,plainTop=t.caps||!/[^A-Z0-9\s.,:&#'"!?/+-]/.test(t.value),deepLow=/[^A-Z0-9\s.:&#'"!?/+-]/.test(shown)
 // Slanted letters lean out of their own width, so what they paint counts too. Otherwise the last one is cut off.
 const sides=(o,m)=>{let s=m.lean.get(o.c);if(!s){ruler.font=fontOf(o.s);const q=ruler.measureText(o.c),w=q.width/EM/2;m.lean.set(o.c,s=[Math.min(-w,.015-q.actualBoundingBoxLeft/EM-w),Math.max(w,q.actualBoundingBoxRight/EM-w-.015)])}return s}
 for(const g of glyphs){
  const m=reach(g.s),k=g.s.size*g.k,top=(plainTop?m.cap:m.up)*k*high,low=(deepLow?m.down:.02)*k*high+(g.s.under?.06:0)
  for(const [dx,dy] of sides(g,m).flatMap(s=>[[s*k*wide+(g.s.italic?top*LEAN:0),-top],[s*k*wide-(g.s.italic?low*LEAN:0),low]])){
   const x=g.x+dx*Math.cos(g.r)-dy*Math.sin(g.r),y=g.y+dx*Math.sin(g.r)+dy*Math.cos(g.r)
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
 }
 if(!glyphs.length){x0=y0=0;x1=1;y1=1}
 if(t.box&&t.shape==='none'&&!along){x0=Math.min(x0,0);x1=Math.max(x1,t.box)}
 const core={x:x0,y:y0,w:x1-x0,h:y1-y0};if(t.ground){const p=t.pad??.25;x0-=p;y0-=p;x1+=p;y1+=p}
 if(t.repeat){const {count,x,y}=t.repeat,dx=x*(count-1),dy=y*(count-1);x0+=Math.min(0,dx);x1+=Math.max(0,dx);y0+=Math.min(0,dy);y1+=Math.max(0,dy)}
 const out={glyphs,core,wide:widest,x:x0-pad,y:y0-pad,w:x1-x0+pad*2,h:y1-y0+pad*2}
 if(measured.size>300)measured.clear()
 measured.set(key,out)
 return out
}
export const textSize=t=>{const {w,h}=layout(t);return {w:w*t.size,h:h*t.size}}
// Draws into a box of w by h pixels.
export function drawText(ctx,t,w,h){
 const box=layout(t),wide=t.wide||1,high=t.tall||1
 ctx.save()
 ctx.scale(w/box.w/EM,h/box.h/EM)
 ctx.translate(-box.x*EM,-box.y*EM)
 ctx.font=fontOf(t)
 ctx.textAlign='center'
 ctx.lineJoin='round'
 if(t.ground){const {x,y,w,h}=box.core,p=t.pad??.25;ctx.fillStyle=t.ground;ctx.fillRect((x-p)*EM,(y-p)*EM,(w+p*2)*EM,(h+p*2)*EM)}
 const pass=paint=>{
  let font=null;for(const g of box.glyphs){
   if(g.s.font!==font?.font||g.s.weight!==font?.weight){ctx.font=fontOf(g.s);font=g.s}
   const k=g.s.size*g.k;ctx.save();ctx.translate(g.x*EM,g.y*EM);if(g.r)ctx.rotate(g.r);if(k!==1||wide!==1||high!==1)ctx.scale(k*wide,k*high);if(g.s.italic)ctx.transform(1,0,-LEAN,1,0,0);paint(g.c,g);ctx.restore()
  }
 }
 // Lines under and through the words are as thick as the letters ask for.
 const lines=(dx=0,dy=0,stroke=false)=>{for(const g of box.glyphs)if(g.s.under||g.s.strike){const k=g.s.size*g.k,n=.065*k*EM*high,half=(g.w/2+Math.max(0,g.s.spacing)/2+.012)*EM;ctx.save();ctx.translate(g.x*EM+dx,g.y*EM+dy);if(g.r)ctx.rotate(g.r);for(const y of [g.s.under&&.1*k*high,g.s.strike&&-.36*reach(g.s).cap*k*high*1.25])if(y)stroke?ctx.strokeRect(-half,y*EM-n/2,half*2,n):ctx.fillRect(-half,y*EM-n/2,half*2,n);ctx.restore()}}
 const line=t.stroke*.24*EM,tint=g=>{const c=partOf(t,g.i)?.color;ctx.fillStyle=ctx.strokeStyle=c||t.color}
 if(t.shadow){
  const d=t.shadow*.12*EM
  ctx.fillStyle=ctx.strokeStyle=t.shadowColor
  ctx.lineWidth=Math.max(line,1)
  // A solid drop, drawn in steps so it stays connected to the letters.
  for(let i=1;i<=8;i++){pass(c=>{if(line)ctx.strokeText(c,d*i/8,d*i/8);ctx.fillText(c,d*i/8,d*i/8)});lines(d*i/8,d*i/8)}
 }
 const face=hollow=>{
  if(line&&!hollow){ctx.strokeStyle=t.strokeColor;ctx.lineWidth=line;pass(c=>ctx.strokeText(c,0,0));lines(0,0,true)}
  if(hollow){ctx.strokeStyle=t.color;ctx.lineWidth=Math.max(line,.035*EM);pass((c,g)=>{if(t.parts)tint(g);ctx.strokeText(c,0,0)});lines(0,0,true)}
  else{ctx.fillStyle=t.color;pass((c,g)=>{if(t.parts)tint(g);ctx.fillText(c,0,0)});ctx.fillStyle=t.color;lines()}
 }
 // Copies lie under the first one, the last copy lowest.
 if(t.repeat){const {count,x,y,fade,hollow}=t.repeat,a=ctx.globalAlpha;for(let i=count-1;i;i--){ctx.save();ctx.translate(x*i*EM,y*i*EM);ctx.globalAlpha=a*(1-fade*i/count);face(hollow||t.outline);ctx.restore()}}
 face(t.outline);ctx.restore()
}
