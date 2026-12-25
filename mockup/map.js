// The garment as a map: every piece that can be printed on, seen flat, with what is on it. Pointing at an area lights it up on the
// garment. The same panel holds the other garments of the project.
import {fit} from './hand.js'
import {garmentParts} from '../mockup-core.mjs'
import {garments} from './garments.js'
import {addGarment,dropGarment,openGarment,shareColors} from './range.js'
import {ask,button,follow,h,icon,note,section,tool} from './ui.js'

const cm=(v,units)=>units==='in'?(v/2.54).toFixed(1):v.toFixed(0),unit=u=>u==='in'?'in':'cm'
export const sizeText=(w,h,units)=>cm(w,units)+' × '+cm(h,units)+' '+unit(units)
export const mapPanel={title:'Garment map',key:(p,ui)=>JSON.stringify([p.garment,ui.face,p.units,p.layers.map(l=>[l.id,l.design,l.name,l.panel,l.visible]),p.designs?.map(d=>[d.id,d.name]),(p.others||[]).map(o=>[o.id,o.garment,o.active])]),build(app){
 const {state}=app,p=state.project,g=garments[p.garment],face=state.ui.face,ask1=async(q,t)=>ask(q,t,{yes:'Remove'})
 const light=(panel,a)=>{state.ui.lit=a?{panel,x:a.x,y:a.y,w:a.w,h:a.h}:null;app.stage?.draw('over')},glow=(panel,a)=>({onpointerenter:()=>light(panel,a),onpointerleave:()=>light(),onfocus:()=>light(panel,a),onblur:()=>light()})
 // ----- The pieces
 const pics=new Map(),pieces=h('div.pieces',{},garmentParts[p.garment].panels.map(id=>{
  const c=h('canvas',{width:'180',height:'180','aria-hidden':'true'}),n=p.layers.filter(l=>l.panel===id&&l.visible).length;pics.set(id,c)
  return h('button',{type:'button','data-panel':id,'aria-pressed':String(id===face),onclick:()=>app.show(id),...glow(id,g.panels[id].area)},c,h('b',{},g.panels[id].name),h('small',{},n?n+(n===1?' print':' prints'):'Empty'))}))
 let drawn='',timer=0
 const paint=()=>{timer=0;const {stage}=app;if(!pieces.isConnected)return;if(!stage?.model||!stage.fits){timer=setTimeout(paint,300);return}for(const [id,c] of pics)if(stage.model.surfaces[id])stage.flat.small(c,{project:state.project,panel:id,model:stage.model,engine:stage.engine})}
 follow(()=>{const q=state.project,cw=state.colorway,key=JSON.stringify([q.garment,q.layers,cw.colors,cw.over])+q.layers.map(l=>l.design?app.sheets.stamp(l.design):'').join();if(key===drawn)return;drawn=key;clearTimeout(timer);timer=setTimeout(paint,220)})
 // ----- The places on the open piece
 const boards=p.designs||[],here=p.layers.filter(l=>l.panel===face),places=g.places.filter(x=>x.panel===face),on=here.filter(l=>l.design)
 const list=h('ul.spots',{},places.map(x=>h('li',{...glow(face,x)},h('div',{},h('b',{},x.name),h('small',{},sizeText(x.w,x.h,p.units))),
  tool('plus','New artboard for '+x.name.toLowerCase(),()=>app.space.areaBoard(x)),state.design&&tool('download','Put “'+state.design.name+'” here',()=>app.space.toGarment(x.id)))))
 // ----- The other garments
 const others=p.others||[],shown=[...others.map(o=>h('li',{},h('button.name',{type:'button',title:'Open this garment',onclick:()=>openGarment(state,o.id)},h('img',{src:'/mockup-'+o.garment+'.webp',alt:'',width:'64',height:'64'}),h('span',{},h('b',{},garments[o.garment].name),h('small',{},o.colorways.length+(o.colorways.length===1?' colorway':' colorways')))),tool('trash','Remove '+garments[o.garment].name,async()=>{if(await ask1('Remove this garment?','Your artboards stay. You can undo this.'))dropGarment(state,o.id)})))]
 const pick=h('select',{'aria-label':'Garment to add'},Object.values(garments).map(x=>h('option',{value:x.id},x.name)));pick.value=['hoodie','tee','tote','cap'].find(x=>x!==p.garment&&garments[x]&&!others.some(o=>o.garment===x))||p.garment
 return h('div',{},section(g.name,pieces,note(fit('Click a piece to work on it. Print areas light up on the garment when you point at them.'))),
  section(g.panels[face].name+', places',on.length>0&&h('div.chips',{},on.map(l=>button(l.name,()=>app.space.edit(l.design),{name:'edit',title:'Edit the artwork of '+l.name}))),list,button('An artboard for every piece',()=>app.space.areaBoards(),{cls:'outline wide'})),
  section('Also on',shown.length>0&&h('ul.also',{},shown),h('div.pair.join',{},pick,button('Add garment',()=>{if(addGarment(state,pick.value))app.tell('The same artwork is now on the '+garments[pick.value].name.toLowerCase()+' too.')},{name:'plus',cls:'outline'})),
   others.length>0&&h('div.pair',{},button('See all together',()=>app.range(),{name:'grid',cls:'outline'}),button('Same colorways on all',()=>{shareColors(state,true);app.tell('Every garment now comes in the same colorways.')},{cls:'outline'})),note('All garments share your artboards. Change the artwork once and it changes everywhere.')))
}}
