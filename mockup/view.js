// The garment on the studio's introduction page. It is loaded only there, after the page itself.
import {newProject,uid} from '../mockup-core.mjs'
import {Pictures,readArt} from './art.js'
import {canDraw3D,Engine} from './engine.js'
import {garments} from './garments.js'
import {fitIn} from './layers.js'
const samples={gothic:['/mockup-art-gothic.webp',1356,1700],tokyo:['/mockup-art-tokyo.webp',1347,1700],racing:['/mockup-art-racing.webp',1692,1667],desert:['/mockup-art-desert.webp',1396,1472]}
export async function mount(host,{garment='tee',color='#1b1b1d',art='gothic'}={}){
 if(!canDraw3D())return null
 const canvas=document.createElement('canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label','3D garment with sample artwork. Drag to turn it.')
 let dirty=true,gone=false,last=0,seen=true,drag=null,rest=0,goal=null
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,pictures=new Pictures(()=>sync()),engine=new Engine(canvas,{pictures:pictures.get,low:innerWidth<700,onChange:()=>{dirty=true}}),view={yaw:-.35,pitch:.04,zoom:1.08,x:0,y:0}
 const state={garment,color,art,own:null};let project
 const make=()=>{
  const p=project=newProject({garment:state.garment,color:state.color}),info=state.art==='own'?state.own:samples[state.art]&&{name:'Sample',type:'image/webp',src:samples[state.art][0],w:samples[state.art][1],h:samples[state.art][2],size:0,alpha:true}
  if(info){const id=state.art==='own'?state.ownId:uid();p.art[id]=info;for(const panel of ['front','back']){const place=garments[state.garment].places.find(x=>x.id==='full-'+panel),f=fitIn(info.w/info.h,place.w,place.h);p.layers.push({id:uid(),type:'art',art:id,panel,name:'Artwork',x:place.x,y:place.y,...f,r:0,ratio:true,flipX:false,flipY:false,opacity:1,blend:'normal',visible:true,locked:false,group:null,tint:null,effect:{type:'screen',amount:.5,crack:0,fade:0,wear:0,grain:0,depth:.5,density:.5,angle:35,gloss:.3,metal:'silver',texture:.5}})}}
  p.scene.light.preset='soft';pictures.info=p.art
 }
 const sync=()=>{if(!gone&&engine.model){engine.sync(project);dirty=true}}
 const fit=()=>{const r=host.getBoundingClientRect();if(!r.width)return;engine.resize(r.width,r.height,Math.min(2,devicePixelRatio||1));dirty=true}
 make();await engine.setGarment(garment);await pictures.all(Object.keys(project.art));if(!host.isConnected){engine.dispose();return null}
 host.append(canvas);const size=new ResizeObserver(fit),eye=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting});size.observe(host);eye.observe(host);fit();sync()
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];goal=null;canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!drag)return;view.yaw+=(e.clientX-drag[0])*.009;if(e.pointerType==='mouse')view.pitch=Math.min(.6,Math.max(-.4,view.pitch+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY];rest=performance.now()+3500;dirty=true};canvas.onpointerup=canvas.onpointercancel=()=>{drag=null}
 const loop=t=>{
  if(gone)return;if(!host.isConnected)return api.dispose();requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(!seen||document.hidden)return
  if(goal!==null){const d=goal-view.yaw;view.yaw=still||Math.abs(d)<.005?goal:view.yaw+d*Math.min(1,dt*7);if(view.yaw===goal)goal=null;rest=t+3500;dirty=true}
  else if(!still&&!drag&&t>rest){view.yaw+=dt*.32;dirty=true}
  if(dirty){dirty=false;engine.draw(undefined,view)}
 }
 const api={
  color(c){state.color=c;make();sync()},art(a){state.art=a;make();sync()},
  async garment(g){state.garment=g;make();await engine.setGarment(g);sync()},
  side(s){const base=s==='back'?Math.PI:0,turns=Math.round((view.yaw-base)/(Math.PI*2));goal=base+turns*Math.PI*2;view.pitch=.04},
  async own(file){const {info,blob}=await readArt(file);state.ownId=await pictures.keep(blob);state.own=info;state.art='own';make();sync();api.side('front');return info},
  dispose(){if(gone)return;gone=true;size.disconnect();eye.disconnect();engine.dispose();canvas.remove()}
 }
 requestAnimationFrame(loop);return api
}
