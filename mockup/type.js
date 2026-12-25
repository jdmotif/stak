// Text on fabric. Everything is measured in em first, so a size in centimeters only scales the result.
export const fonts=[
 ['STAK Display','Streetwear',[400],'stak-display.woff2'],['Anton','Condensed',[400],'anton.woff2'],['League Gothic','Condensed',[400],'league-gothic.woff2'],['Bebas Neue','Condensed',[400],'bebas-neue.woff2'],
 ['Oswald','Condensed',[200,300,400,500,600,700],'oswald.woff2'],['UnifrakturCook','Gothic',[700],'unifrakturcook.woff2'],['Graduate','Varsity',[400],'graduate.woff2'],['Racing Sans One','Racing',[400],'racing-sans-one.woff2'],
 ['Playfair Display','Serif',[400,500,600,700,800,900],'playfair-display.woff2'],['Archivo','Sans-serif',[100,200,300,400,500,600,700,800,900],'archivo.woff2'],['Inter','Sans-serif',[100,200,300,400,500,600,700,800,900],'inter.woff2'],['Space Grotesk','Sans-serif',[300,400,500,600,700],'space-grotesk.woff2'],
 ['JetBrains Mono','Monospace',[100,200,300,400,500,600,700,800],'jetbrains-mono.woff2'],['Permanent Marker','Handwritten',[400],'permanent-marker.woff2']
].map(([name,group,weights,file])=>({name,group,weights,file}))
const loading=new Map(),ready=new Set(),waiting=new Set()
// Tells when a font has arrived, so that words drawn with a stand-in are drawn again.
export const onFont=fn=>waiting.add(fn)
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
const EM=200
const ruler=document.createElement('canvas').getContext('2d')
const fontOf=t=>(fonts.find(f=>f.name===t.font)?.weights.includes(t.weight)?t.weight:400)+' '+EM+'px "MK '+t.font+'",sans-serif'
const measured=new Map()
// Where each letter goes, in em, with the box around all of them.
export function layout(t){
 const key=[t.value,t.font,t.weight,t.align,t.spacing,t.line,t.caps,t.stroke,t.outline,t.shadow,t.shape,t.bend,ready.has(t.font)].join('|')
 if(measured.has(key))return measured.get(key)
 if(!ready.has(t.font))loadFont(t.font)
 ruler.font=fontOf(t)
 const lines=(t.caps?t.value.toUpperCase():t.value).split('\n')
 const metrics=ruler.measureText('HÉgjy'),up=metrics.actualBoundingBoxAscent/EM,down=metrics.actualBoundingBoxDescent/EM,cap=ruler.measureText('H').actualBoundingBoxAscent/EM
 const glyphs=[]
 const rows=lines.map(line=>{
  const chars=[...line],at=[]
  let before=''
  chars.forEach((c,i)=>{at.push(ruler.measureText(before+c).width/EM-ruler.measureText(c).width/EM+i*t.spacing);before+=c})
  return {chars,at,widths:chars.map(c=>ruler.measureText(c).width/EM),width:ruler.measureText(line).width/EM+Math.max(0,chars.length-1)*t.spacing}
 })
 const widest=Math.max(.01,...rows.map(r=>r.width))
 const put=(c,x,y,r,w)=>glyphs.push({c,x,y,r,w})
 rows.forEach((row,n)=>{
  if(t.shape==='vertical')return row.chars.forEach((c,i)=>put(c,n*1.15,i*(t.line*.98+t.spacing),0,row.widths[i]))
  if(t.shape==='none'){
   const from=(t.align==='left'?0:t.align==='right'?widest-row.width:(widest-row.width)/2)
   return row.chars.forEach((c,i)=>put(c,from+row.at[i]+row.widths[i]/2,n*t.line,0,row.widths[i]))
  }
  // Around a circle. The bend says how much of it the widest line covers.
  const sweep=t.shape==='circle'?Math.PI*2*(widest/(widest+.35)):Math.PI*1.25*t.bend/100,sign=t.shape==='valley'?-1:1
  const radius=widest/sweep,r=Math.max(.15,radius-sign*n*t.line)
  row.chars.forEach((c,i)=>{
   const a=(row.at[i]+row.widths[i]/2-row.width/2)/radius
   put(c,Math.sin(a)*r,-Math.cos(a)*r*sign,a*sign,row.widths[i])
  })
 })
 const pad=t.stroke*.12+t.shadow*.12+(t.outline?.03:0)+.02
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9
 const high=t.caps||!/[^A-Z0-9\s.,:&#'"!?/+-]/.test(t.value)?cap:up,low=/[^A-Z0-9\s.:&#'"!?/+-]/.test(t.caps?t.value.toUpperCase():t.value)?down:.02
 // Slanted letters lean out of their own width, so what they paint counts too. Otherwise the last one is cut off.
 const lean=new Map(),sides=c=>{let s=lean.get(c);if(!s){const m=ruler.measureText(c),w=m.width/EM/2;lean.set(c,s=[Math.min(-w,.015-m.actualBoundingBoxLeft/EM-w),Math.max(w,m.actualBoundingBoxRight/EM-w-.015)])}return s}
 for(const g of glyphs)for(const [dx,dy] of sides(g.c).flatMap(s=>[[s,-high],[s,low]])){
  const x=g.x+dx*Math.cos(g.r)-dy*Math.sin(g.r),y=g.y+dx*Math.sin(g.r)+dy*Math.cos(g.r)
  x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
 }
 if(!glyphs.length){x0=y0=0;x1=1;y1=1}
 const out={glyphs,wide:widest,x:x0-pad,y:y0-pad,w:x1-x0+pad*2,h:y1-y0+pad*2}
 if(measured.size>300)measured.clear()
 measured.set(key,out)
 return out
}
export const textSize=t=>{const {w,h}=layout(t);return {w:w*t.size,h:h*t.size}}
// Draws into a box of w by h pixels.
export function drawText(ctx,t,w,h){
 const box=layout(t)
 ctx.save()
 ctx.scale(w/box.w/EM,h/box.h/EM)
 ctx.translate(-box.x*EM,-box.y*EM)
 ctx.font=fontOf(t)
 ctx.textAlign='center'
 ctx.lineJoin='round'
 const pass=paint=>{for(const g of box.glyphs){ctx.save();ctx.translate(g.x*EM,g.y*EM);ctx.rotate(g.r);paint(g.c);ctx.restore()}}
 const line=t.stroke*.24*EM
 if(t.shadow){
  const d=t.shadow*.12*EM
  ctx.fillStyle=ctx.strokeStyle=t.shadowColor
  ctx.lineWidth=Math.max(line,1)
  // A solid drop, drawn in steps so it stays connected to the letters.
  for(let i=1;i<=8;i++)pass(c=>{if(line)ctx.strokeText(c,d*i/8,d*i/8);ctx.fillText(c,d*i/8,d*i/8)})
 }
 if(line&&!t.outline){ctx.strokeStyle=t.strokeColor;ctx.lineWidth=line;pass(c=>ctx.strokeText(c,0,0))}
 if(t.outline){ctx.strokeStyle=t.color;ctx.lineWidth=Math.max(line,.035*EM);pass(c=>ctx.strokeText(c,0,0))}
 else{ctx.fillStyle=t.color;pass(c=>ctx.fillText(c,0,0))}
 ctx.restore()
}
