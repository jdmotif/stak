// The 3D view. It shows a project, finds places on the cloth and renders pictures of any size.
import {CanvasTexture,Color,DirectionalLight,Euler,Group,LinearFilter,LinearMipmapLinearFilter,Mesh,MeshBasicMaterial,NeutralToneMapping,NoColorSpace,PCFShadowMap,PerspectiveCamera,PlaneGeometry,PMREMGenerator,Scene,SRGBColorSpace,TextureLoader,Vector2,Vector3,WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {activeColorway,layersIn} from '../mockup-core.mjs'
import {garments,partOf} from './garments.js'
import {canvasOf} from './noise.js'
import {clothMaterial,setCloth} from './fabric.js'
import {drawPanel,frameFor} from './raster.js'
import {lightBody,lineCloth,loadBody,quality,personOf} from './people.js'
import {emptyRoom,lightLooks,roomFor,warmth} from './lights.js'
import {caster,quickHits,spot,Surface} from './surface.js'

const FOV=20,rad=Math.PI/180
const models=new Map()
// Loads a garment once. The picture coordinates in centimeters and the fold shading get their own names.
export function loadGarment(id,person=null,base='/'){
 const key=id+(person?'+'+person.id+person.pose:'')
 if(!models.has(key)){
  const g=person?{...garments[id],model:person.cloth,normal:null,height:person.height,width:person.width}:garments[id],loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder)
  const wait=Promise.all([loader.loadAsync(base+g.model),g.normal?new TextureLoader().loadAsync(base+g.normal):null,person?loadBody(person,loader,base):[]]).then(([file,normal,body])=>{
   if(normal){normal.flipY=false;normal.anisotropy=8}
   const pieces=[];file.scene.updateMatrixWorld(true)
   file.scene.traverse(m=>{if(m.isMesh){
    const o=m.geometry;o.applyMatrix4(m.matrixWorld);o.setAttribute('cm',o.attributes.uv1);o.setAttribute('shade',o.attributes.color);o.deleteAttribute('uv1');o.deleteAttribute('color');o.computeBoundingSphere()
    pieces.push({name:m.name,geometry:o})
   }})
   return {id,key,person,body,config:g,pieces,normal,surfaces:Object.fromEntries(pieces.filter(p=>g.panels[p.name]).map(p=>[p.name,new Surface(p.geometry)]))}
  })
  wait.catch(()=>models.delete(key));models.set(key,wait)
 }
 return models.get(key)
}
const picture=canvas=>{const t=new CanvasTexture(canvas);t.colorSpace=NoColorSpace;t.premultiplyAlpha=true;t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;t.anisotropy=8;return t}
let glow=null
const floorShadow=()=>{if(!glow){const c=canvasOf(256),x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.35,'rgba(0,0,0,.55)');g.addColorStop(.7,'rgba(0,0,0,.12)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);glow=new CanvasTexture(c)}return glow}

export class Engine{
 // pictures(id) gives the image for an artwork, or null while it loads.
 constructor(canvas,{pictures=()=>null,low=false,onChange=()=>{}}={}){
  this.canvas=canvas;this.pictures=pictures;this.low=low;this.onChange=onChange
  const r=this.renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  r.toneMapping=NeutralToneMapping;r.outputColorSpace=SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;r.setClearColor(0,0);r.autoClear=false
  quality.low=!!low;this.size=low?1024:2048;this.textures=new Map();this.materials=new Map();this.scene=new Scene();this.camera=new PerspectiveCamera(FOV,1,.05,30);this.bodies=[new Group(),new Group()]
  this.bodies.forEach(b=>this.scene.add(b));this.bodies[1].visible=false
  const l=this.key=new DirectionalLight(0xffffff,2);l.castShadow=true;l.shadow.mapSize.set(low?1024:2048,low?1024:2048);Object.assign(l.shadow.camera,{left:-1.5,right:1.5,top:1.1,bottom:-1.1,near:.5,far:9});l.shadow.bias=-.0004;l.shadow.normalBias=.012;this.scene.add(l,l.target)
   this.floors=[0,1].map(()=>{const m=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map:floorShadow(),transparent:true,opacity:.4,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;this.scene.add(m);return m})
  this.pmrem=new PMREMGenerator(r);this.view={yaw:0,pitch:0,zoom:1,x:0,y:0};this.width=this.height=1;this.lost=false;this.ray=caster();this.a=spot();this.b=spot();this.flat=null
  this.onLost=e=>{e.preventDefault();this.lost=true;onChange('lost')}
  this.onBack=()=>{this.lost=false;this.room=null;for(const t of this.textures.values()){t.art.needsUpdate=t.fx.needsUpdate=true}if(this.project)this.sync(this.project);onChange('restored')}
  canvas.addEventListener('webglcontextlost',this.onLost);canvas.addEventListener('webglcontextrestored',this.onBack)
 }
 async setGarment(id,person=null){
  const model=await loadGarment(id,person)
  if(this.model===model||this.gone)return
  for(const b of this.bodies)b.clear()
  for(const m of this.materials.values())m.dispose()
  for(const t of this.textures.values()){t.art.dispose();t.fx.dispose()}
  this.materials.clear();this.textures.clear();this.model=model;this.flat=null
  if(this.flats)this.flats=null
  for(const p of model.pieces){
   const m=clothMaterial({normalMap:model.normal,simple:this.low});m.userData.u.uWorn.value=person?1:0;this.materials.set(p.name,m)
   for(const b of this.bodies){const mesh=new Mesh(p.geometry,m);mesh.name=p.name;mesh.castShadow=mesh.receiveShadow=true;b.add(mesh)}
  }
  for(const p of model.body)for(const b of this.bodies){const mesh=new Mesh(p.geometry,p.material);mesh.name=p.name;mesh.quaternion.copy(p.turn);mesh.castShadow=mesh.receiveShadow=true;b.add(mesh)}
  Object.assign(this.key.shadow.camera,person?{top:1.35,bottom:-1.35}:{top:1.1,bottom:-1.1});this.key.shadow.camera.updateProjectionMatrix()
  this.renderer.shadowMap.needsUpdate=true
 }
 resize(w,h,ratio=1){this.width=Math.max(1,w);this.height=Math.max(1,h);this.ratio=ratio;this.renderer.setPixelRatio(ratio);this.renderer.setSize(this.width,this.height,false)}
 // Brings everything in line with the project, and redraws only what changed. `size` sets how sharp the print is.
 sync(project,{colorway=activeColorway(project),size=this.size}={}){
  this.project=project;this.colorway=colorway
  if(!this.model||this.model.id!==project.garment||this.model.person!==personOf(project))return 0
  const g=this.model.config,layers=layersIn(project,colorway).filter(l=>l.visible&&l.opacity>0);let missing=0
  lineCloth(this.model.body,colorway,partOf)
  for(const [name,m] of this.materials){
   const part=partOf(name),metal=g.cloths?.[name]==='metal',fabric=metal?'polyester':g.cloths?.[name]||(g.ribs.includes(part)?'rib':part==='cords'?'cotton':colorway.fabric),key=[colorway.colors[part],fabric,colorway.finish,colorway.finishAmount].join()
   if(m.userData.key!==key){m.userData.key=key;setCloth(m,{color:colorway.colors[part],fabric,finish:colorway.finish,amount:colorway.finishAmount,simple:this.low,metal})}
  }
  for(const name in g.panels){
   const own=layers.filter(l=>l.panel===name),m=this.materials.get(name),u=m.userData.u,cloth=colorway.colors[partOf(name)]
   const key=own.length?JSON.stringify([own,own.some(l=>l.blend!=='normal')?cloth:0,size,own.map(l=>l.design?this.pictures.stamp?.(l.design):0)]):''
   if(m.userData.art===key)continue
   m.userData.art=key
   const frame=own.length&&frameFor(own,this.model.surfaces[name].box,size)
   if(!frame){u.uHasArt.value=0;continue}
   let t=this.textures.get(name)
   if(t&&t.art.image.width!==size){t.art.dispose();t.fx.dispose();t=null}
   if(!t){t={art:picture(canvasOf(size)),fx:picture(canvasOf(size))};this.textures.set(name,t);u.uArt.value=t.art;u.uFx.value=t.fx}
   const lost=drawPanel(t.art.image,t.fx.image,own,frame,cloth,this.pictures)
   if(lost){missing+=lost;m.userData.art=null}
   t.art.needsUpdate=t.fx.needsUpdate=true
   const side=size/frame.ppcm;u.uRegion.value.set(frame.x0,frame.y1-side,1/side,1/side);u.uHasArt.value=1
  }
  // Thread that lies under a print shows the print too.
  const thread=this.materials.get('frontStitch')?.userData.u,under=this.materials.get('front')?.userData.u;if(thread&&under){for(const k of ['uArt','uFx','uHasArt'])thread[k].value=under[k].value;thread.uRegion.value.copy(under.uRegion.value)}
  this.light(project.scene.light)
  this.place(project.scene)
  return missing
 }
 light(l){
  const key=[l.preset,l.ambient,l.fill,l.rim,l.temp].join()
  if(this.room!==key){
   this.room=key;const room=roomFor(l.preset,l),old=this.envMap;this.envMap=this.pmrem.fromScene(room,.02);emptyRoom(room);this.scene.environment=this.envMap.texture;old?.dispose()
  }
  const look=lightLooks[l.preset],a=(l.angle+l.turn)*rad,b=Math.min(88,l.height)*rad
  this.scene.environmentRotation=new Euler(0,l.turn*rad,0);this.scene.environmentIntensity=.85*Math.min(1.6,.6+.4*l.intensity)
  this.key.color=warmth(new Color(look.key[0]),l.temp);this.key.intensity=look.key[1]*l.intensity
  if(look.front)this.key.position.set(Math.sin(l.turn*rad)*.4,.5,4)
  else this.key.position.set(Math.sin(a)*Math.cos(b)*4,Math.sin(b)*4,Math.cos(a)*Math.cos(b)*4)
  this.key.shadow.radius=1+l.softness*9;this.key.shadow.intensity=Math.min(1,.35+l.shadow*.65)
  this.floors.forEach(f=>f.material.opacity=l.shadow*.75)
  this.renderer.toneMappingExposure=l.exposure;lightBody(this.model.body,look,l,warmth)
  for(const m of this.materials.values())m.userData.u.uFlash.value=look.flash||.04
 }
 place(scene){
  const g=this.model.config,pair=scene.mode==='pair',p=scene.pair,row=p.layout==='row',space=(row?g.width:g.height)*(1+p.gap)*p.scale
  this.pair=pair
  this.bodies.forEach((b,i)=>{
   b.visible=pair||!i;const s=pair?p.scale:1,side=pair?(i?.5:-.5):0;b.scale.setScalar(s);b.position.set(row?side*space:0,row?0:-side*space,0)
   b.userData.turn=pair&&(i===1)!==p.flip?Math.PI:0
   const f=this.floors[i];f.visible=b.visible;f.scale.set(g.width*1.25*s,.62*s,1);f.position.set(b.position.x,b.position.y+(this.model.person?this.model.person.floor:g.floor??-g.height/2-.1/s)*s,0);if(this.model.person)f.scale.set(1.25*s,.6*s,1);else if(g.deep)f.scale.set(g.width*1.25*s,g.deep*1.25*s,1)
  })
  this.across=pair?(row?space+g.width*p.scale:g.width*p.scale):g.width;this.tall=pair?(row?g.height*p.scale:space+g.height*p.scale):g.height
  // A small product gets its own, finer shadow.
  const c=this.key.shadow.camera,fine=g.deep?Math.max(this.across,this.tall,g.deep)/1.7:1;if(this.fine!==fine){this.fine=fine;Object.assign(c,{left:-1.5*fine,right:1.5*fine,top:1.1*fine,bottom:-1.1*fine});c.updateProjectionMatrix()}
 }
 aim(view=this.view,aspect=this.width/this.height,inset=1.24){
  const c=this.camera,fit=Math.max(this.tall,this.across/aspect)*inset,d=fit/2/Math.tan(FOV*rad/2),up=view.y+(this.model?.person&&!this.pair?this.model.person.middle:0)
  c.aspect=aspect;c.zoom=view.zoom;c.near=Math.max(.05,d-2.5);c.far=d+16
  c.position.set(view.x,up+Math.sin(view.pitch)*d,Math.cos(view.pitch)*d);c.lookAt(view.x,up,0);c.updateProjectionMatrix();c.updateMatrixWorld()
  this.bodies.forEach(b=>{b.rotation.y=view.yaw+(b.userData.turn||0);b.updateMatrixWorld(true)})
  return d
 }
 // Draws the garment in one area of the canvas, given in page pixels from its top left.
 draw(area={x:0,y:0,w:this.width,h:this.height},view=this.view){
  if(this.lost||!this.model)return
  const r=this.renderer;this.area=area;this.aim(view,area.w/area.h)
  r.setScissorTest(true);r.setViewport(area.x,this.height-area.y-area.h,area.w,area.h);r.setScissor(area.x,this.height-area.y-area.h,area.w,area.h);r.clear()
  r.render(this.scene,this.camera);r.setScissorTest(false)
 }
 ndc(px,py){const a=this.area||{x:0,y:0,w:this.width,h:this.height};return new Vector2((px-a.x)/a.w*2-1,1-(py-a.y)/a.h*2)}
 // What is under the pointer: the piece and the place on its print.
 pick(px,py,only){
  if(!this.model)return null
  if(!this.model.ready){this.model.ready=true;for(const p of this.model.pieces)quickHits(p.geometry)}
  this.ray.setFromCamera(this.ndc(px,py),this.camera)
  let best=null
  this.bodies.forEach((b,body)=>{if(b.visible)for(const m of b.children){const h=this.ray.intersectObject(m,false)[0];if(h&&(!best||h.distance<best.h.distance))best={h,body,name:m.name}}})
  if(!best||!this.model.config.panels[best.name]||only&&best.name!==only)return best?{part:partOf(best.name),body:best.body}:null
  const {a,b,c}=best.h.face,cm=best.h.object.geometry.attributes.cm,p=best.h.object.geometry.attributes.position,local=best.h.object.worldToLocal(best.h.point.clone())
  const A=new Vector3().fromBufferAttribute(p,a),B=new Vector3().fromBufferAttribute(p,b).sub(A),C=new Vector3().fromBufferAttribute(p,c).sub(A),D=local.sub(A),d00=B.dot(B),d01=B.dot(C),d11=C.dot(C),d20=D.dot(B),d21=D.dot(C),q=d00*d11-d01*d01||1e-12,v=(d11*d20-d01*d21)/q,w=(d00*d21-d01*d20)/q
  return {panel:best.name,part:partOf(best.name),body:best.body,x:cm.getX(a)*(1-v-w)+cm.getX(b)*v+cm.getX(c)*w,y:cm.getY(a)*(1-v-w)+cm.getY(b)*v+cm.getY(c)*w}
 }
 // Where a place on the print shows up on the page, and whether it faces the viewer.
 toPage(panel,x,y,body){
  const s=this.model?.surfaces[panel];if(!s||!s.at(x,y,this.a,this.b))return null
  let best=null
  for(const i of body===undefined?[0,1]:[body]){
   const b=this.bodies[i];if(!b.visible)continue
   const p=this.a.clone().applyMatrix4(b.matrixWorld),n=this.b.clone().transformDirection(b.matrixWorld),facing=n.dot(this.camera.position.clone().sub(p).normalize()),q=p.project(this.camera),a=this.area
   const out={x:a.x+(q.x+1)/2*a.w,y:a.y+(1-q.y)/2*a.h,facing,body:i};if(!best||facing>best.facing)best=out
  }
  return best
 }
 // Renders at any size, in pieces when the graphics card cannot hold the whole picture. Calls `step` between pieces.
 async render({width,height,view=this.view,shadow=true,step=async()=>{},samples=2}){
  const r=this.renderer,most=Math.min(2048,r.capabilities.maxTextureSize),out=canvasOf(width,height),ctx=out.getContext('2d'),keep={w:this.width,h:this.height,ratio:this.ratio,area:this.area},extra=width*height*samples*samples>9e7?1:samples,tile=Math.floor(most/extra)
  const seen=this.floors.map(f=>f.visible);if(!shadow)this.floors.forEach(f=>f.visible=false)
  this.busy=true
  try{
   // It starts with a small piece and learns how fast this computer is, so no piece stops the page for long. The shadow is worked out once.
   ctx.imageSmoothingQuality='high';const todo=[],cut=(x,y,w,h,n)=>{const out=[];for(let b=0;b<h;b+=n)for(let a=0;a<w;a+=n)out.push([x+a,y+b,Math.min(n,w-a),Math.min(n,h-b)]);todo.unshift(...out)};cut(0,0,width,height,tile);let done=0,rate=0
   while(todo.length){
    const [x,y,w,h]=todo.shift(),fits=rate?Math.sqrt(220/rate):384,n=Math.max(256,Math.min(tile,Math.floor(fits/64)*64));if(Math.max(w,h)>n*1.4){cut(x,y,w,h,n);continue}
    const t=performance.now();r.setPixelRatio(1);r.setSize(w*extra,h*extra,false);r.setViewport(0,0,w*extra,h*extra)
    this.aim(view,width/height);this.camera.setViewOffset(width,height,x,y,w,h);r.clear();r.render(this.scene,this.camera);ctx.drawImage(r.domElement,0,0,w*extra,h*extra,x,y,w,h);this.camera.clearViewOffset();r.shadowMap.autoUpdate=false
    const now=(performance.now()-t)/(w*h);rate=rate?Math.max(now,rate*.6):now*.7;done+=w*h;await step(done/(width*height))
   }
  }finally{
   r.shadowMap.autoUpdate=true;this.camera.clearViewOffset();this.floors.forEach((f,i)=>f.visible=seen[i]);r.setPixelRatio(keep.ratio||1);r.setSize(keep.w,keep.h,false);this.area=keep.area;this.busy=false
  }
  return out
 }
 dispose(){
  this.gone=true;this.canvas.removeEventListener('webglcontextlost',this.onLost);this.canvas.removeEventListener('webglcontextrestored',this.onBack)
  for(const m of this.materials.values())m.dispose();for(const t of this.textures.values()){t.art.dispose();t.fx.dispose()}
  this.envMap?.dispose();this.pmrem.dispose();this.floors.forEach(f=>{f.geometry.dispose();f.material.dispose()});this.key.shadow.map?.dispose();this.renderer.dispose()
 }
}
export function canDraw3D(){try{const c=document.createElement('canvas');return !!c.getContext('webgl2')}catch{return false}}
