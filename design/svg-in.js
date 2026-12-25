// Turns a drawing file into layers that can be edited: outlines become paths, groups stay groups. The page works out sizes and styles.
import {uid} from '../mockup-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {cleanSVG} from '../mockup/art.js'
import {fonts} from '../mockup/type.js'
import {vector} from './craft.js'
import {boxOf,corners,move,mul,scale,sizeOf} from './matrix.js'
import {movePath,pathBox} from './paths.js'
import {designBlends,designLimits} from '../design-core.mjs'

const hex=v=>{const m=/rgba?\(([^)]+)\)/.exec(v||'');if(!m)return null;const [r,g,b,a=1]=m[1].split(/[\s,/]+/).map(parseFloat);return a>0?['#'+[r,g,b].map(n=>Math.round(n).toString(16).padStart(2,'0')).join(''),a]:null},n=(e,k,d=0)=>e[k]?.baseVal?.value??d
const line=(...p)=>'M'+p.map(q=>q.join(' ')).join('L')
function dataOf(e){
 switch(e.localName){
  case 'path':return e.getAttribute('d');case 'polygon':case 'polyline':{const p=(e.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number),o=[];for(let i=0;i+1<p.length;i+=2)o.push([p[i],p[i+1]]);return o.length>1?line(...o)+(e.localName==='polygon'?'Z':''):''}
  case 'line':return line([n(e,'x1'),n(e,'y1')],[n(e,'x2'),n(e,'y2')])
  case 'circle':case 'ellipse':{const x=n(e,'cx'),y=n(e,'cy'),a=e.localName==='circle'?n(e,'r'):n(e,'rx'),b=e.localName==='circle'?a:n(e,'ry');return a>0&&b>0?`M${x-a} ${y}A${a} ${b} 0 0 1 ${x+a} ${y}A${a} ${b} 0 0 1 ${x-a} ${y}Z`:''}
  case 'rect':{const x=n(e,'x'),y=n(e,'y'),w=n(e,'width'),h=n(e,'height');let a=n(e,'rx'),b=n(e,'ry');if(!(w>0&&h>0))return '';if(!e.hasAttribute('rx'))a=b;if(!e.hasAttribute('ry'))b=a;a=Math.min(a,w/2);b=Math.min(b,h/2);return a>0&&b>0?`M${x+a} ${y}H${x+w-a}A${a} ${b} 0 0 1 ${x+w} ${y+b}V${y+h-b}A${a} ${b} 0 0 1 ${x+w-a} ${y+h}H${x+a}A${a} ${b} 0 0 1 ${x} ${y+h-b}V${y+b}A${a} ${b} 0 0 1 ${x+a} ${y}Z`:`M${x} ${y}H${x+w}V${y+h}H${x}Z`}
 }return ''
}
export async function fromSVG(file,design){
 const [{clean,lost},V]=await Promise.all([cleanSVG(file),vector()]),box=(clean.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number),w=parseFloat(clean.getAttribute('width'))||box[2]||1000,h=parseFloat(clean.getAttribute('height'))||box[3]||w,view=box.length===4&&box[2]>0&&box[3]>0?box:[0,0,w,h]
 // A width in real units says how many pixels go in an inch.
 const real=/^([\d.]+)(in|cm|mm|pt)$/.exec((clean.getAttribute('width')||'').trim()),ppi=real?Math.round(view[2]/(+real[1]/{in:1,cm:2.54,mm:25.4,pt:72}[real[2]])):0;clean.setAttribute('viewBox',view.join(' '));clean.setAttribute('width',view[2]);clean.setAttribute('height',view[3])
 // A page of its own, so styles inside the drawing can never reach the studio.
 const frame=document.createElement('iframe');frame.setAttribute('sandbox','allow-same-origin');frame.style.cssText='position:fixed;left:-99999px;width:'+Math.min(8000,view[2])+'px;height:'+Math.min(8000,view[3])+'px;visibility:hidden';document.body.append(frame)
 const layers=[],odd={},waits=[],seen=k=>{odd[k]=(odd[k]||0)+1},notes=[]
 try{
  const doc=frame.contentDocument;doc.body.style.margin='0';const root=doc.importNode(clean,true);doc.body.append(root);const size=design||{w:view[2],h:view[3]},k=design?Math.min(design.w*.9/view[2],design.h*.9/view[3]):1,base=design?mul(move(size.w/2,size.h/2),mul(scale(k),move(-view[0]-view[2]/2,-view[1]-view[3]/2))):move(-view[0],-view[1])
  const find=v=>{const m=/url\(["']?#([^"')]+)/.exec(v||'');return m&&root.querySelector('#'+CSS.escape(m[1]))}
  const ink=(v,extra,e)=>{
   const g=find(v);if(!g){const c=hex(v);return c&&[c[0],c[1]*extra]}
   if(!/Gradient$/.test(g.localName)){seen('pattern');return null}
   const list=[...g.querySelectorAll('stop')].slice(0,8).map(s=>{const c=getComputedStyle(s),x=hex(c.stopColor)||['#000000',0];return [Math.min(1,Math.max(0,s.offset?.baseVal??0)),x[0],x[1]*parseFloat(c.stopOpacity||1)]});if(!list.length)return null;if(list.length===1)return [list[0][1],list[0][2]*extra];seen('gradient')
   const at=(q,d)=>{const s=g.getAttribute(q);return s==null?d:s.endsWith('%')?parseFloat(s)/100:parseFloat(s)},radial=g.localName==='radialGradient';return [{kind:radial?'radial':'linear',angle:radial?0:Math.atan2(at('y2',0)-at('y1',0),at('x2',1)-at('x1',0))*180/Math.PI,stops:list},extra]
  }
  const pathOf=(e,m)=>{const d=dataOf(e);if(!d)return null;const p=V.pathOf(d);return p.length?movePath(p,m):null},matrixOf=e=>{const m=e.getCTM(),r=root.getCTM()?.inverse(),q=r?r.multiply(m):m;return mul(base,[q.a,q.b,q.c,q.d,q.e,q.f])}
  const maskFor=(e,s)=>{if(s.mask&&s.mask!=='none')seen('mask');if(s.filter&&s.filter!=='none')seen('filter');const c=find(s.clipPath);if(!c)return null;const m=matrixOf(e),path=[...c.children].flatMap(x=>{const own=x.transform?.baseVal.consolidate()?.matrix;return pathOf(x,own?mul(m,[own.a,own.b,own.c,own.d,own.e,own.f]):m)||[]});return path.length?{kind:'path',show:true,path,m:move(0,0),density:1,feather:0,on:true}:null}
  const walk=(e,parent)=>{for(const x of e.children){
   if(layers.length>=designLimits.layers){seen('more');return}if(['defs','clipPath','mask','linearGradient','radialGradient','style','title','desc','metadata','symbol','pattern','filter','marker'].includes(x.localName))continue
   const s=getComputedStyle(x);if(s.display==='none')continue;const name=(x.getAttribute('data-name')||x.id||'').slice(0,60),mask=maskFor(x,s),opacity=parseFloat(s.opacity||1),blend=designBlends.includes(s.mixBlendMode)?s.mixBlendMode:'normal'
   if(x.localName==='g'||x.localName==='svg'){const at=layers.length;if(mask||opacity<1||blend!=='normal'||name){const g={id:uid(),type:'group',name:name||'Group',parent,opacity,blend:blend!=='normal'?blend:opacity<1?'normal':'through',...(mask&&{mask})};layers.push(g);walk(x,g.id);if(layers.length===at+1)layers.pop()}else walk(x,parent);continue}
   if(s.visibility==='hidden')continue;const m=matrixOf(x)
   if(x.localName==='text'){const value=x.textContent.replace(/\s+/g,' ').trim();if(!value)continue;seen('text');const b=x.getBBox(),c=boxOf(corners(m,{x:b.x,y:b.y,w:b.width,h:b.height})),flat=v=>v.toLowerCase().replace(/[^a-z\d]/g,''),fam=s.fontFamily.split(',').map(f=>fonts.find(o=>flat(o.name)===flat(f))).find(Boolean)
    layers.push({id:uid(),type:'text',name:value.slice(0,24),parent,opacity,blend,...(mask&&{mask}),m:move(c.x+c.w/2,c.y+c.h/2),fit:{w:c.w,h:c.h},text:{value,font:fam?.name||'Inter',size:Math.max(4,parseFloat(s.fontSize)*sizeOf(m)),weight:parseInt(s.fontWeight)||400,italic:s.fontStyle==='italic',color:hex(s.fill)?.[0]||'#000000',align:{middle:'center',end:'right'}[s.textAnchor]||'left'}});continue}
   if(x.localName==='image'){
    const box={x:n(x,'x'),y:n(x,'y'),w:n(x,'width'),h:n(x,'height')},src=x.getAttribute('href')||'';if(!src.startsWith('data:image/'))continue;const l={id:uid(),type:'image',name:name||'Picture',parent,opacity,blend,...(mask&&{mask})};layers.push(l)
    waits.push((async()=>{const i=new Image();i.src=src;try{await i.decode()}catch{layers.splice(layers.indexOf(l),1);lost.image=(lost.image||0)+1;return}const w=box.w||i.naturalWidth,t=box.h||i.naturalHeight,c=canvasOf(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);let sx=w/c.width,sy=t/c.height;const how=x.getAttribute('preserveAspectRatio')||'';if(!how.includes('none'))sx=sy=how.includes('slice')?Math.max(sx,sy):Math.min(sx,sy);l.canvas=c;l.m=mul(m,mul(move(box.x+w/2,box.y+t/2),scale(sx,sy)))})());continue
   }
   if(!['path','rect','circle','ellipse','line','polyline','polygon'].includes(x.localName)){if(x.localName!=='image')seen('other');continue}
   const path=pathOf(x,m);if(!path)continue;const fill=x.localName==='line'?null:ink(s.fill,parseFloat(s.fillOpacity||1),x),stroke=ink(s.stroke,parseFloat(s.strokeOpacity||1),x);if(!fill&&!stroke)continue
   const b=pathBox(path),at=[b.x+b.w/2,b.y+b.h/2],my=movePath(path,move(-at[0],-at[1])),own={type:'path',path:my,name:name||'Shape',parent,blend,m:move(...at),...(s.fillRule==='nonzero'&&{rule:'nonzero'})},width=parseFloat(s.strokeWidth||1)*sizeOf(m),dash=s.strokeDasharray&&s.strokeDasharray!=='none'?s.strokeDasharray.split(/[\s,]+/).map(v=>parseFloat(v)*sizeOf(m)):null
   const outline={stroke:typeof stroke?.[0]==='string'?stroke[0]:stroke?.[0].stops[0][1],strokeWidth:width,cap:s.strokeLinecap,join:s.strokeLinejoin,...(dash&&{dash})}
   // Fill and outline can be see-through on their own, and then they need a layer each.
   if(fill&&stroke&&fill[1]!==stroke[1])layers.push({...own,id:uid(),fill:fill[0],opacity:opacity*fill[1],...(mask&&{mask})},{...own,id:uid(),name:(name||'Shape')+' outline',fill:null,...outline,opacity:opacity*stroke[1],...(mask&&{mask:structuredClone(mask)})})
   else layers.push({...own,id:uid(),fill:fill?.[0]??null,...(stroke&&outline),opacity:opacity*(fill||stroke)[1],...(mask&&{mask})})
  }};walk(root,null);await Promise.all(waits)
 }finally{frame.remove()}
 const say=(k,level,title,text)=>k&&notes.push({level,title:typeof k==='number'&&k>1?k+' '+title[1]:title[0],text})
 say(lost.image,'low',['A picture was left out','pictures were left out'],'It points to a file somewhere else, or is of a kind the studio does not know. Import it as a file of its own.');say(lost.use,'fair',['A repeated piece was left out','repeated pieces were left out'],'They point to something that is not in the file.');say(lost.link,'low',['A web page part was left out','web page parts were left out'],'The studio does not run web content.')
 say(odd.text,'fair',['One text','texts'],'The letters use a font from the studio, so they can look different. Turn text into outlines in the other program to keep the exact look.');say(odd.gradient,'info',['One gradient','gradients'],'Gradients run over the whole shape here, so they can sit a little differently.');say(odd.pattern,'low',['A pattern was left out','patterns were left out'],'Pattern fills are not read.');say(odd.mask,'low',['A soft mask was left out','soft masks were left out'],'Only clipping outlines are read.');say(odd.filter,'low',['A filter was left out','filters were left out'],'Blur, shadow and other filters are not read. Add an effect instead.');say(odd.other,'fair',['One part was left out','parts were left out'],'The studio does not know this kind of drawing part.');say(odd.more,'low',['Too many layers','places had too many layers'],'An artboard holds up to '+designLimits.layers+' layers. The rest was left out.')
 return {w:Math.round(view[2]),h:Math.round(view[3]),layers,notes,ppi:ppi>=30&&ppi<=1200?ppi:300}
}
