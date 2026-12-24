// The models from the Models panel as 3D people. Each wears a shirt that was scanned on them, so the studio prints on it like on any garment.
// To add one, run person.mjs, garment.mjs and the head-*.mjs tools in mockup/prepare (see the README), then describe them here. `middle` is what the camera looks at and
// `floor` where the feet stand, both in meters from the middle of the shirt.
import {viewsFor} from './garments.js'
import {Color,DoubleSide,Float32BufferAttribute,MeshPhysicalMaterial,ObjectSpaceNormalMap,SRGBColorSpace,TextureLoader} from 'three'
export const people={
 inked:{id:'inked',garment:'tee',look:'Model with tattooed arms',cloth:'mockup-person-inked-tee.glb',body:'mockup-person-inked.glb',height:1.18,width:1.06,middle:.05,floor:-1.215,poses:{pocket:'Hand in pocket',relaxed:'Relaxed',open:'Arms out'}}
}
// Each pose has its own body and shirt, bent and draped beforehand by drape.mjs. The pictures are shared, so a change of pose loads little.
const posed={}
const inPose=(p,pose)=>posed[p.id+pose]||=pose==='open'?{...p,pose}:{...p,pose,cloth:p.cloth.replace('-tee','-'+pose+'-tee'),shape:p.body.replace('.glb','-'+pose+'.glb')}
export const personOf=project=>{const p=people[project.scene.person];return p&&p.garment===project.garment?inPose(p,p.poses[project.scene.pose]?project.scene.pose:'open'):null}
// Views are written for a garment on its own. A person is taller, so close views move in more and stay on the same spot of the shirt.
export const fitView=(project,v)=>{const p=personOf(project);return !p||v.zoom<=1.1&&!v.y||v.person||project.scene.mode==='pair'?v:{...v,zoom:v.zoom*1.5,y:v.y-p.middle}}
const own=[['body','Full body',{yaw:0,pitch:.02,zoom:.6,x:0,y:-.38,person:true}],['face','Face',{yaw:-.3,pitch:.02,zoom:4.4,x:0,y:.4,person:true}]]
export const camerasOf=project=>[...viewsFor(project.garment).map(([id,name,v])=>[id,name,fitView(project,v)]),...(personOf(project)?own:[])].map(([id,name,{person,...v}])=>[id,name,v])
// Skin, hair, trousers and shoes. The pictures were taken in even light, so the studio's own light shapes them.
export function skinMaterial(){
 const m=new MeshPhysicalMaterial({roughness:.62,metalness:0,specularIntensity:.45});m.normalScale.set(.8,.8)
 return m
}
// Part of the picture shows as it was photographed, tinted by the room, so shadows fall softly the way they do through skin.
const KEEP=.42
export function lightBody(parts,look,l,warm){
 const c=warm(new Color(look.sky[0]).multiplyScalar(look.sky[1]*1.1*l.ambient).add(new Color(look.ground[0]).multiplyScalar(look.ground[1]*.35*l.ambient)).add(new Color(look.key[0]).multiplyScalar(look.key[1]*.17*l.intensity)),l.temp)
 for(const {material:m,cloth} of parts){if(cloth)continue;m.emissive.copy(c).multiplyScalar(KEEP);m.color.setScalar(1-KEEP)}
}
// The inside of the shirt at its openings takes the color of the cloth around it.
export function lineCloth(parts,colorway,partOf){for(const p of parts)if(p.cloth)p.material.color.set(colorway.colors[partOf(p.cloth)]).multiplyScalar(.5)}
export const quality={low:false},skins={}
const headed=name=>name==='neck'||name==='hair'?'head':name
export async function loadBody(person,loader,base){
 const pictures=new TextureLoader(),load=async(file,color)=>{const t=await pictures.loadAsync(base+file);t.flipY=false;t.anisotropy=8;if(color)t.colorSpace=SRGBColorSpace;return t}
 const name=person.body.replace('.glb',''),file=await loader.loadAsync(base+(person.shape||person.body)),parts=[];file.scene.updateMatrixWorld(true)
 file.scene.traverse(m=>{if(m.isMesh){
  // Packed positions only reach one meter, so they are unpacked before they get their real size.
  const p=m.geometry.attributes.position,all=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){all[i*3]=p.getX(i);all[i*3+1]=p.getY(i);all[i*3+2]=p.getZ(i)}
  // A turned head keeps its turn on the mesh, because its picture of directions was made looking straight ahead.
  const turn=m.quaternion.clone();m.quaternion.identity();m.updateMatrix();m.geometry.setAttribute('position',new Float32BufferAttribute(all,3));m.geometry.applyMatrix4(m.matrix);m.geometry.computeBoundingSphere();parts.push({name:m.name,geometry:m.geometry,turn})}})
 const small=quality.low?'-small':''
 for(const p of parts){if(p.name.startsWith('cloth-')){p.cloth=p.name.slice(6);p.material=new MeshPhysicalMaterial({roughness:.95,side:DoubleSide});continue}
  const id=headed(p.name),kinds=skins[person.id]||=new Map();if(!kinds.has(id))kinds.set(id,(async()=>{const [map,normal]=await Promise.all([load(name+'-'+id+small+'.webp',true),load(name+'-'+id+'-normal'+small+'.webp')]);const m=skinMaterial();m.map=map;m.normalMap=normal;if(id==='head')m.normalMapType=ObjectSpaceNormalMap;m.emissiveMap=map;return m})())}
 for(const p of parts)if(!p.cloth)p.material=await skins[person.id].get(headed(p.name))
 return parts
}
