// Sticker & Patch: gives artwork a body, a border and the look of cloth, thread or rubber. The result is a group of ordinary layers, and
// the line for the cutter is a layer of its own that is never printed.
import {cleanDesignLayer,cleanFx,fxStart} from '../design-core.mjs'
import {uid} from '../mockup-core.mjs'
import {save,slug} from '../mockup/export.js'
import {inkColors} from '../mockup/colors.js'
import {canvasOf} from '../mockup/noise.js'
import {palette} from '../mockup/panels.js'
import {ask,button,choice,collect,color,dialog,h,note,select,slider,toggle,tool} from '../mockup/ui.js'
import {look,plan} from './backdrop.js'
import {bench,benchOf,benchStart,ctx,dataOf} from './bench.js'
import {at,edgeOf,filled,islands,rings} from './contour.js'
import * as E from './edit.js'
import {around,move,scale} from './matrix.js'
import {menu} from './menu.js'
import {curves} from './outline.js'
import {hexOf} from './palette.js'
import {curvesOf,movePath,pathBox,pointOf} from './paths.js'
import {writePNG} from './png.js'
import {canPrepare,putEarly} from './recolor.js'
import {pathOfShape} from './shapes.js'

const W='#f5f5f7',K='#1d1d1f',V='#10204a',C='#f3e2c7'
// Sizes in the list are millimeters on the finished piece.
const products={
 sticker:{name:'Die-cut sticker',wide:80,shape:'own',mat:'none',base:W,pad:2.5,borders:[],round:2,cut:0},
 woven:{name:'Woven patch',wide:70,shape:'rect',mat:'woven',base:K,pad:5,borders:[{ink:C,mm:1.6,stitch:false}],round:1,cut:.5},
 sewn:{name:'Embroidered patch',wide:90,shape:'own',mat:'sewn',base:C,pad:4,borders:[{ink:V,mm:3,stitch:true}],round:5,cut:.5},
 rubber:{name:'Rubber patch',wide:70,shape:'own',mat:'rubber',base:K,pad:3,borders:[{ink:'#3a3a3e',mm:2,stitch:false}],round:4,cut:0},
 label:{name:'Clothing label',wide:50,shape:'rect',mat:'woven',base:W,pad:4,borders:[],round:0,cut:0},
 badge:{name:'Chest badge',wide:85,shape:'shield',mat:'sewn',base:V,pad:5,borders:[{ink:C,mm:2.6,stitch:true}],round:2,cut:.5},
 back:{name:'Back patch',wide:280,shape:'circle',mat:'sewn',base:K,pad:14,borders:[{ink:C,mm:5,stitch:true},{ink:K,mm:2.5,stitch:true}],round:4,cut:1}
},shapes={own:'The artwork’s own outline',circle:'Circle',rect:'Rectangle',shield:'Shield',layer:'A shape of mine'},mats={none:'Print',sewn:'Embroidery',woven:'Woven',rubber:'Rubber'},kappa=.5522847
const ellipse=(x,y,rx,ry)=>[{closed:true,points:[[x,y-ry,-rx*kappa,0,rx*kappa,0],[x+rx,y,0,-ry*kappa,0,ry*kappa],[x,y+ry,rx*kappa,0,-rx*kappa,0],[x-rx,y,0,ry*kappa,0,-ry*kappa]].map(p=>pointOf(...p,1))}]
const box=({x,y,w,h},r)=>{r=Math.min(r,w/2,h/2);if(r<.5)return [{closed:true,points:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>pointOf(...p))}];const c=r*kappa;return [{closed:true,points:[[x+r,y,-c,0,0,0],[x+w-r,y,0,0,c,0],[x+w,y+r,0,-c,0,0],[x+w,y+h-r,0,0,0,c],[x+w-r,y+h,c,0,0,0],[x+r,y+h,0,0,-c,0],[x,y+h-r,0,c,0,0],[x,y+r,0,0,0,-c]].map(p=>pointOf(...p))}]}
const shield=({x,y,w,h})=>[{closed:true,points:[[x+w/2,y,-w*.16,h*.05,w*.16,h*.05],[x+w,y+h*.04,-w*.14,h*.04,0,0],[x+w,y+h*.5,0,0,0,h*.24],[x+w/2,y+h,w*.2,-h*.08,-w*.2,-h*.08],[x,y+h*.5,0,h*.24,0,0],[x,y+h*.04,0,0,w*.14,h*.04]].map(p=>pointOf(...p))}]
export const pathData=path=>path.map(part=>{const c=curvesOf(part),n=v=>String(Math.round(v*1000)/1000);if(!c.length)return '';return 'M'+n(c[0][0])+' '+n(c[0][1])+c.map(q=>q[2]===q[0]&&q[3]===q[1]&&q[4]===q[6]&&q[5]===q[7]?'L'+n(q[6])+' '+n(q[7]):'C'+q.slice(2).map(n).join(' ')).join('')+(part.closed?'Z':'')}).join('')

export async function patch(app){
 const s=app.state,l=s.picked[0];if(s.pick.length!==1||!canPrepare(l))return app.tell('Select one picture, text or group first. Several layers? Group them.',true);if(E.isLocked(s.design,l))return app.tell('This layer is locked. Unlock it first.',true)
 const d=s.design,size=E.boundsOf(app,d,[l.id]);await app.sources.all([d]);const b=await benchOf(app,l,{room:Math.max(size.w,size.h)*.42,side:1300,whole:true});if(!b)return app.tell('This layer lies outside the artboard.',true)
 const {w,t,k,X,Y}=b,mm=d.ppi/25.4,o={...benchStart(app),kind:'sticker',plain:true,holes:false,showCut:true,tune:{}},raw=b.draw(),data=dataOf(raw),view={x:Math.max(0,Math.floor((size.x-X)*k)),y:Math.max(0,Math.floor((size.y-Y)*k))};view.w=Math.min(w-view.x,Math.ceil(size.w*k));view.h=Math.min(t-view.y,Math.ceil(size.h*k))
 const inner=ctx(raw).getImageData(view.x,view.y,view.w,view.h).data,seen=look(inner,view.w,view.h),guess=plan(seen),dropFx=guess.way==='color'?cleanFx([{id:uid(),kind:'drop',on:true,opacity:1,blend:'normal',set:{colors:[hexOf(...seen.color.map(v=>v/255))],near:Math.round(Math.min(24,Math.max(6,seen.noise*1.6+3))),inside:!guess.holes}}])[0]:null
 const use=key=>{const p=products[key];Object.assign(o,{kind:key,shape:p.shape,mat:p.mat,base:p.base,pad:p.pad,borders:structuredClone(p.borders),round:p.round,cut:p.cut,wide:p.wide})};use('sticker');o.layer=d.layers.find(x=>['shape','path'].includes(x.type)&&x.id!==l.id)?.id||''
 let fresh=true,after=null,parts=null,stopped=false,alpha=null,made=null,which=''
 const artOf=x=>o.plain&&dropFx?{...x,fx:putEarly(x.fx||[],dropFx)}:x,threads=()=>o.mat==='none'?[]:cleanFx([{id:uid(),kind:'sewn',on:true,opacity:1,blend:'normal',set:{...fxStart('sewn',d),way:o.mat,size:Math.max(3,(o.mat==='woven'?.28:.42)/o.ratio*mm),smooth:.25/o.ratio*mm}}])
 const shapeOfArt=()=>{const key=String(o.plain);if(which!==key){const c=dataOf(b.draw(artOf));alpha=new Float32Array(w*t);for(let i=0;i<alpha.length;i++)alpha[i]=c[i*4+3]/255;which=key}return alpha}
 // Everything is worked out on the artboard. One millimeter of the finished piece is `u` of its pixels before it gets its final size.
 function build2(){
  const a=shapeOfArt();let x0=w,y0=t,x1=-1,y1=-1;for(let y=0,i=0;y<t;y++)for(let x=0;x<w;x++,i++)if(a[i]>.3){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return null
  const art={x:X+x0/k,y:Y+y0/k,w:(x1-x0+1)/k,h:(y1-y0+1)/k},cx=art.x+art.w/2,cy=art.y+art.h/2,rim=o.borders.reduce((n,q)=>n+q.mm,0);let far=0;if(o.shape==='circle')for(let y=y0,i;y<=y1;y+=2)for(let x=x0;x<=x1;x+=2){i=y*w+x;if(a[i]>.3)far=Math.max(far,Math.hypot(X+x/k-cx,Y+y/k-cy))}
  // The width without borders and margins is what is left of the finished width.
  const span=o.shape==='circle'?far*2:art.w*(o.shape==='shield'?1.12:1),left=Math.max(o.wide*.2,o.wide-2*(o.pad+rim)),u=span/left,pad=o.pad*u,cut=rim*u+o.cut*u;o.ratio=mm/u
  let base,line;if(o.shape==='circle'){base=ellipse(cx,cy,far+pad,far+pad);line=ellipse(cx,cy,far+pad+cut,far+pad+cut)}
  else if(o.shape==='rect'){const g=n=>({x:art.x-n,y:art.y-n,w:art.w+n*2,h:art.h+n*2}),r=o.round*u;base=box(g(pad),r);line=box(g(pad+cut),r?r+cut:o.borders.length?cut:0)}
  else{
   let f,by=0;if(o.shape==='own'){const near=pad*k,join=Math.max(0,o.round*u*k);let v=o.holes?a:filled(a,w,t);const {id,size}=islands(v,w,t),most=Math.max(...size);v=v.map((q,i)=>id[i]&&size[id[i]]<most*.0004?0:q);if(join>.5){const f=edgeOf(at(edgeOf(v,w,t,join*1.4),join),w,t,join*1.4),c=at(f,-join);v=v.map((q,i)=>Math.max(q,c[i]));if(!o.holes)v=filled(v,w,t)}f=edgeOf(v,w,t,(near+cut*k)*1.3+2);by=near}
   else{let form=shield({x:cx-art.w*.56,y:cy-art.h*.55,w:art.w*1.12,h:art.h*1.45});if(o.shape==='layer'){const x=d.layers.find(y=>y.id===o.layer);if(!x)return null;const p=movePath(pathOfShape(x),x.m),q=pathBox(p),z=Math.max((art.w+pad*2)/q.w,(art.h+pad*2)/q.h);form=movePath(p,[z,0,0,z,cx-(q.x+q.w/2)*z,cy-(q.y+q.h/2)*z])}const c=canvasOf(w,t),x=ctx(c);x.setTransform(k,0,0,k,-X*k,-Y*k);x.fill(new Path2D(pathData(form)),'evenodd');x.setTransform(1,0,0,1,0,0);const g=ctx(c).getImageData(0,0,w,t).data,v=new Float32Array(w*t);for(let i=0;i<v.length;i++)v[i]=g[i*4+3]/255;f=edgeOf(v,w,t,(pad+cut)*k*1.3+2);by=o.shape==='layer'?0:pad*k}
   const lines=n=>movePath(rings(f.map(q=>n-q),w,t,0).filter(r=>r.length>12).map(r=>curves(r,{near:.45,sharp:.8})),[1/k,0,0,1/k,X,Y]);base=lines(by);line=lines(by+cut*k)
  }if(!base.length||!line.length)return null
  const g=uid(),body={id:uid(),type:'path',name:'Body',visible:true,opacity:1,blend:'normal',parent:g,m:[1,0,0,1,0,0],path:base,fill:o.base,stroke:null,strokeWidth:0,fx:[...(o.mat==='sewn'||o.mat==='woven'?threads().map(f=>({...f,set:{...f.set,way:'woven',depth:.45,colors:1}})):[]),...o.borders.map(q=>({id:uid(),kind:'contour',on:true,opacity:1,blend:'normal',set:{...fxStart('contour',d),ink:q.ink,width:q.mm*u,gap:0,smooth:0,look:q.stitch?'satin':'plain',holes:'both'}})),...(o.mat==='rubber'?[{id:uid(),kind:'bevel',on:true,opacity:.7,blend:'normal',set:{...fxStart('bevel',d),size:1.2*u,depth:.55,soft:.3*u}}]:[])]}
  const guide={id:uid(),type:'path',name:'Cut line, not printed',visible:false,opacity:1,blend:'normal',parent:g,m:[1,0,0,1,0,0],path:line,fill:null,stroke:'#ff00ff',strokeWidth:Math.max(1,.25*u)}
  return {g,body:cleanDesignLayer(body),guide:cleanDesignLayer(guide),line,u,art,box:pathBox(line)}
 }
 const layersOf=m=>{const all=b.all.map(x=>x.id===l.id?{...artOf(x),parent:m.g,visible:true,clip:o.shape!=='own'||undefined,fx:[...putEarly(artOf(x).fx||[],{kind:'none'}).filter(f=>f.kind!=='none'),...threads()]}:x);return [m.body,...all]}
 // The painter stops at the edge of the artboard, and a border may reach over it. So the piece is drawn on a sheet of its own size.
 const held=new WeakMap(),onSheet=x=>{if(!held.has(x)){const c=structuredClone(x);E.shift(c,move(-X,-Y));held.set(x,c)}return held.get(x)},flat=(m,list)=>list.map(x=>x.parent===m.g?{...x,parent:null}:x)
 const drawing=m=>{const c=canvasOf(w,t);app.painter.draw(ctx(c),{...d,w:b.W,h:b.H,background:null,layers:flat(m,layersOf(m).map(onSheet))},[k,0,0,k,0,0],{background:false});return c}
 let queued=false;const paint=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(stopped)return;made=build2();go.disabled=more.disabled=!made;if(!made){after=raw;desk.draw();return say('There is no shape here to work with.','unsure')}
  after=drawing(made);if(o.showCut){const x=ctx(after);x.save();x.setTransform(k,0,0,k,-X*k,-Y*k);x.lineWidth=2/k;x.setLineDash([8/k,5/k]);x.strokeStyle='#ff3df0';x.stroke(new Path2D(pathData(made.line)));x.restore()}if(fresh){fresh=false;desk.home()}else desk.draw();advise();parts?.refresh()})}
 const desk=bench(app,{w,t,k,o,pics:()=>({before:raw,after:after||raw}),focus:()=>made&&{x:(made.box.x-X)*k,y:(made.box.y-Y)*k,w:made.box.w*k,h:made.box.h*k},built:()=>build()}),info=h('p.cutSays',{role:'status'}),side=h('div.cutSide'),say=(x,kind='')=>{info.textContent=x;info.dataset.kind=kind}
 const sizeNow=()=>{const {box:q,u}=made;return [q.w/u-2*o.cut,q.h/u-2*o.cut]}
 // What a person at the cutting table should look at before this goes to a machine.
 const checks=()=>{
  const out=['The cut line follows the outline of your artwork. Have your printer check it before production.'],[a,c]=sizeNow();if(made.line.length>1)out.unshift('The shape falls into '+made.line.length+' parts. Raise “Joins parts closer than” to make it one piece.');if(Math.min(a,c)<20)out.unshift('Under 20 mm, small details may not hold on a real piece.');const n=made.line.reduce((q,p)=>q+p.points.length,0);if(n>400)out.unshift('The outline has '+n+' points. A smoother shape cuts more cleanly.');return out
 }
 const photo=()=>seen.photo&&!dropFx&&seen.clear<.02&&o.shape==='own'
 const advise=()=>{const [a,c]=sizeNow();if(photo()){info.dataset.kind='unsure';info.replaceChildren('This picture still has its background, so the outline is a box. ',button('Remove background first',()=>{win.close();app.space.find('cutout').run()},{cls:'link'}))}else say(products[o.kind].name+', '+a.toFixed(0)+' × '+c.toFixed(0)+' mm.'+(o.mat==='none'?'':' This shows how it could look. The real '+(o.mat==='rubber'?'mold':'thread')+' is planned by the maker.'))}
 const set=(key,again=false)=>v=>{o[key]=v;if(again)build();else parts?.refresh();paint()},len=(label,key,max,step=.5)=>slider(label,{get:()=>o[key],set:set(key),min:0,max,step,show:v=>+v.toFixed(1),read:v=>v,unit:'mm'}),paints=(label,get,put)=>color(label,{get,set:v=>{put(v);paint()},saved:palette(app),presets:inkColors})
 function build(){
  const mine=d.layers.filter(x=>['shape','path'].includes(x.type)&&x.id!==l.id)
  parts=collect(()=>[
   h('div.cutModes.sixth',{role:'group','aria-label':'What it becomes'},Object.entries(products).map(([v,p])=>h('button',{type:'button','data-kind':v,'aria-pressed':String(o.kind===v),onclick:()=>{use(v);fresh=true;build();paint()}},h('span',{},p.name)))),
   slider('Finished width',{get:()=>o.wide,set:set('wide'),min:10,max:380,step:1,show:v=>Math.round(v),read:v=>v,unit:'mm'}),
   select('Shape',Object.entries(shapes).filter(([v])=>v!=='layer'||mine.length),{get:()=>o.shape,set:set('shape',true)}),o.shape==='layer'&&select('Which shape',mine.map(x=>[x.id,x.name]),{get:()=>o.layer,set:set('layer')}),
   dropFx&&toggle('Remove the plain background',{get:()=>o.plain,set:set('plain')}),
   len('Space around the artwork','pad',Math.max(12,products[o.kind].pad*2)),o.shape==='rect'?len('Rounded corners','round',20):o.shape==='own'&&[len('Joins parts closer than','round',14),toggle('Keep holes in the artwork open',{get:()=>o.holes,set:set('holes')})],
   select('Looks like',Object.entries(mats),{get:()=>o.mat,set:set('mat')}),paints('Base color',()=>o.base,v=>{o.base=v}),
   h('h4',{},'Borders'),o.borders.map((q,i)=>h('div.rimRow',{},paints('Border '+(i+1),()=>o.borders[i]?.ink||q.ink,v=>{o.borders[i].ink=v}),tool('trash','Remove border '+(i+1),()=>{o.borders.splice(i,1);build();paint()}),slider('Thickness of border '+(i+1),{get:()=>o.borders[i]?.mm??q.mm,set:v=>{o.borders[i].mm=v;parts.refresh();paint()},min:.5,max:12,step:.1,show:v=>+v.toFixed(1),read:v=>v,unit:'mm'}),toggle('Stitched',{get:()=>o.borders[i]?.stitch,set:v=>{o.borders[i].stitch=v;paint()}}))),
   o.borders.length<4&&button('Add a border',()=>{const last=o.borders.at(-1);o.borders.push({ink:last?.ink===K?C:K,mm:last?.mm||2.5,stitch:last?.stitch??['sewn','woven'].includes(o.mat)});build();paint()},{name:'plus',cls:'outline wide'}),
   h('h4',{},'Cut line'),toggle('Show the cut line',{get:()=>o.showCut,set:set('showCut')},'Pink here. It is kept apart from the borders and never printed.'),len('Distance from the border','cut',6,.1),h('div.careful',{},'Cut lines need a check by your printer before production.'),...desk.ground()
  ].flat(2).filter(Boolean));const top=side.scrollTop;side.replaceChildren(...parts.node);side.scrollTop=top
 }
 // The pieces at the size they were asked for, around the middle of the artwork.
 const finished=()=>{const m=made,list=structuredClone([...layersOf(m),m.guide]),z=mm/m.u,{x,y,w:q,h:r}=m.box,by=around(scale(z),x+q/2,y+r/2);for(const x of list){E.shift(x,by);if(Math.abs(z-1)>1e-6)E.growFx(x,z);E.settle(x)}return {list,z,by}}
 async function done(kind){
  if(!made)return;const name=products[o.kind].name,file=slug(l.name+' '+name)
  if(kind==='svg'){
   if(!await ask('Save the cut line',checks().join(' '),{yes:'Save SVG'}))return;const {box:q,u}=made,p=movePath(made.line,[1/u,0,0,1/u,-q.x/u,-q.y/u]),a=(q.w/u).toFixed(3),c=(q.h/u).toFixed(3),text='<svg xmlns="http://www.w3.org/2000/svg" width="'+a+'mm" height="'+c+'mm" viewBox="0 0 '+a+' '+c+'"><title>'+name+' cut line. Check before production.</title><path id="CutContour" fill="none" stroke="#ff00ff" stroke-width="0.25" d="'+pathData(p)+'"/></svg>\n',out={name:file+'-cut-line.svg',blob:new Blob([text],{type:'image/svg+xml'})};save(out);app.lastExport=out;return say('Saved as '+out.name+', '+Number(a).toFixed(1)+' × '+Number(c).toFixed(1)+' mm. Only the cut line is in it.')
  }
  if(kind==='png'){
   say('Working at full size');await new Promise(r=>setTimeout(r,30));const {list}=finished(),q=pathBox(movePath(list.at(-1).path,list.at(-1).m)),W=Math.ceil(q.w),H=Math.ceil(q.h);if(W*H>9e7)return say('This is too large for one picture. Lower the finished width.','unsure')
   const c=canvasOf(W,H);app.painter.draw(ctx(c),{...d,w:W,h:H,background:null,layers:flat(made,list.slice(0,-1).map(x=>{E.shift(x,move(-q.x,-q.y));return x}))},[1,0,0,1,0,0],{background:false});const x=ctx(c),out={name:file+'.png',blob:await writePNG({width:W,height:H,ppi:d.ppi,strip:(y,h)=>x.getImageData(0,y,W,h).data})};save(out);app.lastExport=out;return say('Saved as '+out.name+', '+W+' × '+H+' px at '+d.ppi+' PPI, with a transparent background.')
  }
  const {list}=finished();win.close();const names=new Map(list.map(x=>[x.id,uid()])),g=made.g;for(const x of list){x.id=names.get(x.id);if(names.has(x.parent))x.parent=names.get(x.parent);for(const f of x.fx||[])f.id=uid()}
  E.edit(app,'Make '+name.toLowerCase(),q=>{const i=Math.max(...E.below(q,l.id).map(id=>q.layers.findIndex(x=>x.id===id)));q.layers.splice(i+1,0,cleanDesignLayer({id:g,type:'group',name,parent:l.parent}),...list);q.layers.find(x=>x.id===l.id).visible=false});s.choose([g])
  const big=E.boundsOf(app,s.design,[g]),over=big&&(big.x<-1||big.y<-1||big.x+big.w>d.w+1||big.y+big.h>d.h+1);app.tell(over?name+' made. At this size it reaches over the artboard: make it smaller or the artboard larger.':name+' made. The original is below it, hidden. The cut line is a hidden layer in the group.',over,{time:8000})
 }
 const go=button('Create',()=>done(),{cls:'primary'}),more=button('Save as file',e=>menu([{name:'Transparent PNG',icon:'download',about:'The finished piece without the cut line',run:()=>done('png')},{name:'Cut line as SVG',icon:'pen',about:'Only the outline, in millimeters. Needs a check before production.',run:()=>done('svg')}],{at:e.currentTarget,label:'Save as file',tell:x=>say(x)}),{name:'download',cls:'outline'})
 const win=dialog('Sticker & Patch',h('div.cutout.cutDesk',{},h('div.cutMain',{},desk.bar,desk.stage,info),side),{cls:'wide cutDialog',onclose:()=>{stopped=true;desk.stop()},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),more,go]});build();paint()
}
