// The open project and everything that can be undone.
import {activeColorway,cleanProject,garmentParts} from '../mockup-core.mjs'
const DEPTH=120
export class State{
 constructor(project){this.project=project;this.past=[];this.future=[];this.sel=[];this.listeners=new Set();this.ui={tool:'garments',mode:'select',view:'3d',face:garmentParts[project.garment].panels[0],open:true,preview:false}}
 on(fn){this.listeners.add(fn);return ()=>this.listeners.delete(fn)}
 emit(what){
  // The open piece always exists on this garment: trousers have legs where a shirt has a front.
  const {panels}=garmentParts[this.project.garment];if(!panels.includes(this.ui.face))this.ui.face=panels[0]
  for(const fn of this.listeners)fn(what)}
 // Changes made with the same `merge` name in a row, such as one drag, undo in a single step.
 edit(name,fn,{merge='',quiet=false}={}){
  const next=structuredClone(this.project);if(fn(next)===false)return
  next.updated=Math.max(Date.now(),this.project.updated+1)
  const last=this.past.at(-1)
  if(!quiet){
   if(!(merge&&last?.merge===merge&&Date.now()-last.at<4000))this.past.push({project:this.project,name,merge,at:Date.now()})
   else last.at=Date.now()
   if(this.past.length>DEPTH)this.past.shift()
   this.future=[]
  }
  this.project=next;this.trim();this.emit('project')
 }
 seal(){const l=this.past.at(-1);if(l)l.merge=''}
 trim(){this.sel=this.sel.filter(id=>this.project.layers.some(l=>l.id===id))}
 step(from,to){
  const s=from.pop();if(!s)return ''
  // Looking around is not an edit, so the view stays where it is.
  const camera=this.project.scene.camera;to.push({project:this.project,name:s.name,merge:'',at:0});this.project={...s.project,updated:Math.max(Date.now(),this.project.updated+1),scene:{...s.project.scene,camera}}
  this.trim();this.emit('project');return s.name
 }
 undo(){return this.step(this.past,this.future)}
 redo(){return this.step(this.future,this.past)}
 replace(project){this.project=cleanProject(project);this.past=[];this.future=[];this.sel=[];this.emit('project')}
 set(ui){Object.assign(this.ui,ui);this.emit('ui')}
 select(ids){this.sel=ids;const l=this.layer();if(l)this.ui.face=l.panel;this.emit('ui')}
 layer(id=this.sel[0]){return this.project.layers.find(l=>l.id===id)}
 get layers(){return this.sel.map(id=>this.layer(id)).filter(Boolean)}
 get colorway(){return activeColorway(this.project)}
}
