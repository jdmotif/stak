// Artboards as SVG and PDF. Plain shapes stay sharp outlines, everything else becomes a picture in the right place.
import {dressed,fontsOf} from './painter.js'
import {canvasOf} from '../mockup/noise.js'
import {boxOfShape,pathOfShape} from './shapes.js'
import {below} from './edit.js'
import {curvesOf} from './paths.js'
import {writePNG} from './png.js'

const num=n=>String(Math.round(n*1000)/1000),esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const kids=(d,id)=>d.layers.filter(l=>(l.parent||null)===(id||null))
// Whether a layer with everything in it can be written as outlines.
function sharp(d,l,pdf){
 if(l.clip||l.warp||l.mask?.on||l.type!=='adjust'&&dressed(l)||l.side)return false
 if(l.type==='group')return (l.blend==='normal'||l.blend==='through'&&l.opacity===1)&&kids(d,l.id).every(k=>sharp(d,k,pdf)&&k.blend==='normal'||!k.visible)
 const flat=v=>typeof v!=='object'||!v;if(!['shape','path','fill'].includes(l.type)||pdf&&!(flat(l.fill)&&flat(l.color)))return false
 // In a drawing file, a see-through outline over its own fill would mix differently.
 return !(l.opacity<1&&l.fill&&l.stroke)
}
const changes=(d,l)=>l.type==='adjust'||l.blend!=='normal'&&l.blend!=='through'||l.type==='group'&&l.blend==='through'&&kids(d,l.id).some(k=>k.visible&&changes(d,k))
// The artboard from the bottom up, in pieces: outlines, or the names of layers that are drawn together as one picture.
export function pieces(d,pdf=false){
 let out=[];const top=kids(d,null);for(let i=0;i<top.length;i++){
  const l=top[i],on=[l];while(top[i+1]?.clip&&l.type!=='adjust')on.push(top[++i]);if(!l.visible)continue
  // A layer that changes what is below it can only be shown together with that.
  if(on.some(x=>changes(d,x))){out=[{ids:top.slice(0,i+1).flatMap(x=>below(d,x.id)),names:top.slice(0,i+1).map(x=>x.name),mixed:true}];continue}
  if(on.length===1&&sharp(d,l,pdf)){out.push({layer:l});continue}
  const last=out.at(-1),ids=on.flatMap(x=>below(d,x.id)),names=on.map(x=>x.name);last?.ids&&last.ids.length+ids.length<400?(last.ids.push(...ids),last.names.push(...names)):out.push({ids,names})
 }return out
}
export function vectorNotes(d,pdf){
 const list=pieces(d,pdf),pics=list.filter(p=>p.ids),n=pics.reduce((k,p)=>k+p.names.length,0),notes=[]
 if(!pics.length)return [{level:'good',title:'Everything stays sharp',text:'All layers are saved as outlines, at any size.'}]
 notes.push({level:'info',title:n===1?'One layer becomes a picture':n+' layers become pictures',text:'Text, painted layers, pictures, masks'+(pdf?', gradients':'')+' and effects can’t be outlines in this file. They are saved with every pixel of the artboard.'});if(pics.some(p=>p.mixed))notes.push({level:'info',title:'Blended layers',text:'A layer changes the colors below it, so those are saved together.'});return notes
}
// One picture of a few layers, cut to what is in it.
async function shot(app,d,ids){
 const {painter}=app,all=new Set(ids),part={...d,background:null,layers:d.layers.filter(l=>all.has(l.id))},K=Math.min(1,600/Math.max(d.w,d.h)),s=canvasOf(d.w*K,d.h*K),x=s.getContext('2d',{willReadFrequently:true});painter.draw(x,part,[s.width/d.w,0,0,s.height/d.h,0,0]);if(painter.missing)throw Error('A picture in “'+d.name+'” is missing. Replace or delete that layer first.')
 const p=x.getImageData(0,0,s.width,s.height).data;let l=s.width,t=s.height,r=-1,b=-1;for(let y=0,i=3;y<s.height;y++)for(let c=0;c<s.width;c++,i+=4)if(p[i]){if(c<l)l=c;if(c>r)r=c;if(y<t)t=y;b=y}
 // Thin lines can vanish in the small picture, so then the whole artboard is taken.
 const kx=d.w/s.width,ky=d.h/s.height,box=r<0?{x:0,y:0,w:d.w,h:d.h}:(q=>({x:q[0],y:q[1],w:Math.min(d.w,Math.ceil((r+3)*kx))-q[0],h:Math.min(d.h,Math.ceil((b+3)*ky))-q[1]}))([Math.max(0,Math.floor((l-2)*kx)),Math.max(0,Math.floor((t-2)*ky))])
 const strip=canvasOf(box.w,256),z=strip.getContext('2d',{willReadFrequently:true});return {box,strip:(y,h)=>{z.setTransform(1,0,0,1,0,0);z.clearRect(0,0,box.w,256);painter.draw(z,part,[1,0,0,1,-box.x,-box.y-y],{exact:true});return z.getImageData(0,0,box.w,h).data}}
}
const pathData=(path,X=x=>num(x),Y=X)=>path.map(p=>{const c=curvesOf(p);if(!p.points.length)return '';return 'M'+X(p.points[0][0])+' '+Y(p.points[0][1])+c.map(q=>q[0]===q[2]&&q[1]===q[3]&&q[4]===q[6]&&q[5]===q[7]?'L'+X(q[6])+' '+Y(q[7]):'C'+X(q[2])+' '+Y(q[3])+' '+X(q[4])+' '+Y(q[5])+' '+X(q[6])+' '+Y(q[7])).join('')+(p.closed?'Z':'')}).join('')
export async function toSVG(app,d,{step=()=>{},stopped=()=>false}={}){
 await Promise.all([app.sources.all([d]),fontsOf([d])]);const defs=[],body=[];let n=0
 const paint=(ink,b)=>{if(!ink)return 'none';if(typeof ink==='string')return ink;const id='g'+ ++n,x=b.x+b.w/2,y=b.y+b.h/2,stops=ink.stops.map(([t,c,a])=>`<stop offset="${num(t)}" stop-color="${c}"${a<1?` stop-opacity="${num(a)}"`:''}/>`).join('');if(ink.kind==='radial')defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${num(x)}" cy="${num(y)}" r="${num(Math.max(b.w,b.h)/2)}">${stops}</radialGradient>`);else{const a=ink.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),k=(Math.abs(c)*b.w+Math.abs(s)*b.h)/2;defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${num(x-c*k)}" y1="${num(y-s*k)}" x2="${num(x+c*k)}" y2="${num(y+s*k)}">${stops}</linearGradient>`)}return `url(#${id})`}
 const shape=l=>{
  const see=(l.opacity<1?` opacity="${num(l.opacity)}"`:'')+(l.blend!=='normal'&&l.blend!=='through'?` style="mix-blend-mode:${l.blend}"`:''),name=` data-name="${esc(l.name)}"`
  if(l.type==='group')return `<g${name}${see}>${kids(d,l.id).filter(k=>k.visible).map(shape).join('')}</g>`
  if(l.type==='fill')return `<rect${name}${see} width="${d.w}" height="${d.h}" fill="${paint(l.color,{x:0,y:0,w:d.w,h:d.h})}"/>`
  return `<path${name}${see} transform="matrix(${l.m.map(num).join(' ')})" d="${pathData(pathOfShape(l))}" fill="${paint(l.fill,boxOfShape(l))}" fill-rule="${l.rule||'evenodd'}"${l.stroke&&l.strokeWidth>0?` stroke="${l.stroke}" stroke-width="${num(l.strokeWidth)}" stroke-miterlimit="6"${l.cap?` stroke-linecap="${l.cap}"`:''}${l.join?` stroke-linejoin="${l.join}"`:''}${l.dash?` stroke-dasharray="${l.dash.map(num).join(' ')}"`:''}`:''}/>`
 }
 const list=pieces(d);for(const [i,p] of list.entries()){
  if(stopped())throw Object.assign(Error('stopped'),{stop:true});step(i/list.length);if(p.layer){body.push(shape(p.layer));continue}
  const s=await shot(app,d,p.ids);let png;try{png=await writePNG({width:s.box.w,height:s.box.h,strip:s.strip,step:async v=>{step((i+v)/list.length);await new Promise(r=>setTimeout(r))}})}finally{app.painter.release()}
  const url=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(png)});body.push(`<image data-name="${esc(p.names.join(', ').slice(0,120))}" x="${s.box.x}" y="${s.box.y}" width="${s.box.w}" height="${s.box.h}" href="${url}"/>`)
 }
 const inch=v=>num(v/d.ppi)+'in',ground=d.background?`<rect width="${d.w}" height="${d.h}" fill="${d.background}"/>`:''
 return new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${inch(d.w)}" height="${inch(d.h)}" viewBox="0 0 ${d.w} ${d.h}"><title>${esc(d.name)}</title>${defs.length?'<defs>'+defs.join('')+'</defs>':''}${ground}`,...body,'</svg>'],{type:'image/svg+xml'})
}
// ----- PDF. One page for each artboard, exactly as large as it is printed. Colors are RGB.
async function squeeze(feed){const s=new CompressionStream('deflate'),w=s.writable.getWriter(),done=new Response(s.readable).arrayBuffer();await feed(d=>w.write(d));await w.close();return new Uint8Array(await done)}
export async function toPDF(app,designs,{step=()=>{},stopped=()=>false,title='Artwork'}={}){
 const text=new TextEncoder(),parts=[],at=[];let size=0;const push=v=>{const b=typeof v==='string'?text.encode(v):v;parts.push(b);size+=b.length},open=id=>{at[id]=size;push(id+' 0 obj\n')},put=(id,dict,data)=>{open(id);if(data){push('<<'+dict+'/Length '+data.length+'>>\nstream\n');push(data);push('\nendstream')}else push('<<'+dict+'>>');push('\nendobj\n')};let next=4;const pages=[]
 push('%PDF-1.7\n%\u00e2\u00e3\u00cf\u00d3\n')
 for(const [k,d] of designs.entries()){
  await Promise.all([app.sources.all([d]),fontsOf([d])]);const K=72/d.ppi,W=d.w*K,H=d.h*K,out=[],pics=[],see=new Map(),rgb=c=>[1,3,5].map(i=>num(parseInt(c.slice(i,i+2),16)/255)).join(' '),state=a=>{if(!see.has(a))see.set(a,'S'+see.size);return '/'+see.get(a)+' gs\n'}
  if(d.background)out.push(rgb(d.background)+' rg 0 0 '+d.w+' '+d.h+' re f\n')
  const shape=(l,a=1)=>{
   a*=l.opacity;if(l.type==='group'){for(const x of kids(d,l.id))if(x.visible)shape(x,a);return}
   out.push('q\n',state(num(a)));if(l.type==='fill'){out.push(rgb(l.color)+' rg 0 0 '+d.w+' '+d.h+' re f\nQ\n');return}
   out.push(l.m.map(num).join(' ')+' cm\n');const line=pathOfShape(l).map(p=>{if(!p.points.length)return '';return num(p.points[0][0])+' '+num(p.points[0][1])+' m\n'+curvesOf(p).map(q=>q.slice(2).map(num).join(' ')+' c\n').join('')+(p.closed?'h\n':'')}).join(''),fill=l.fill,stroke=l.stroke&&l.strokeWidth>0,odd=l.rule!=='nonzero'?'*':''
   if(fill)out.push(rgb(fill)+' rg ');if(stroke)out.push(rgb(l.stroke)+' RG '+num(l.strokeWidth)+' w '+({round:1,square:2}[l.cap]||0)+' J '+({round:1,bevel:2}[l.join]||0)+' j 6 M ['+(l.dash||[]).map(num).join(' ')+'] 0 d\n');out.push(line,fill&&stroke?'B'+odd:fill?'f'+odd:stroke?'S':'n','\nQ\n')
  }
  // A see-through group of overlapping shapes is one picture, because PDF would let the overlaps show.
  const list=pieces(d,true).map(p=>p.layer?.type==='group'&&p.layer.opacity<1?{ids:below(d,p.layer.id),names:[p.layer.name]}:p)
  for(const [i,p] of list.entries()){
   if(stopped())throw Object.assign(Error('stopped'),{stop:true});if(p.layer){shape(p.layer);continue}
   const s=await shot(app,d,p.ids),{w,h}=s.box,alpha=[],color=await squeeze(async write=>{for(let y=0;y<h;y+=256){const n=Math.min(256,h-y),v=s.strip(y,n),c=new Uint8Array(w*n*3),a=new Uint8Array(w*n);for(let q=0,o=0;q<a.length;q++){c[o++]=v[q*4];c[o++]=v[q*4+1];c[o++]=v[q*4+2];a[q]=v[q*4+3]}alpha.push(a);await write(c);step((k+(i+y/h)/list.length)/designs.length);await new Promise(r=>setTimeout(r));if(stopped())throw Object.assign(Error('stopped'),{stop:true})}});app.painter.release()
   const veil=await squeeze(async write=>{for(const a of alpha)await write(a)}),id=next,dict='/Type/XObject/Subtype/Image/Width '+w+'/Height '+h+'/BitsPerComponent 8/Filter/FlateDecode';next+=2;put(id,dict+'/ColorSpace/DeviceGray',veil);put(id+1,dict+'/ColorSpace/DeviceRGB/SMask '+id+' 0 R',color);pics.push(id+1);out.push('q '+w+' 0 0 '+-h+' '+s.box.x+' '+(s.box.y+h)+' cm /P'+(id+1)+' Do Q\n')
  }
  const body=await squeeze(w=>w(text.encode('q\n0 0 '+num(W)+' '+num(H)+' re W n\n'+[K,0,0,-K,0,H].map(v=>String(Math.round(v*1e6)/1e6)).join(' ')+' cm\n'+out.join('')+'Q\n'))),page=next;next+=2
  put(page+1,'/Filter/FlateDecode',body);put(page,'/Type/Page/Parent 2 0 R/MediaBox[0 0 '+num(W)+' '+num(H)+']/Group<</S/Transparency/CS/DeviceRGB>>/Contents '+(page+1)+' 0 R/Resources<</XObject<<'+pics.map(p=>'/P'+p+' '+p+' 0 R').join('')+'>>/ExtGState<<'+[...see].map(([a,n])=>'/'+n+'<</ca '+a+'/CA '+a+'>>').join('')+'>>>>');pages.push(page)
 }
 const name='<FEFF'+[...title].flatMap(c=>c.split('')).map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')+'>';put(1,'/Type/Catalog/Pages 2 0 R');put(2,'/Type/Pages/Count '+pages.length+'/Kids['+pages.map(p=>p+' 0 R').join(' ')+']');put(3,'/Title'+name+'/Producer(STAK Design Studio)')
 const start=size;push('xref\n0 '+next+'\n0000000000 65535 f \n');for(let i=1;i<next;i++)push(String(at[i]||0).padStart(10,'0')+' 00000 n \n');push('trailer\n<</Size '+next+'/Root 1 0 R/Info 3 0 R>>\nstartxref\n'+start+'\n%%EOF\n');return new Blob(parts,{type:'application/pdf'})
}
