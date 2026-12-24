// Uploaded designs and their picture files.
import './dist/protect.js'
import {existsSync,mkdirSync,readFileSync,readdirSync,renameSync,unlinkSync,writeFileSync} from 'node:fs'
import {createHash,randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {lookup,taken} from './studio.mjs'
import {social} from './social.mjs'
import {departed,forget} from './moderation.mjs'
import {quota,roomFor} from './limits.mjs'

// Marked copies live in their own folder, which no web address reaches directly.
const markedDir='data/marked/'
mkdirSync(markedDir,{recursive:true})
const db='data/designs.json'
let designs=existsSync(db)?JSON.parse(readFileSync(db)):[]
export const allDesigns=()=>designs
export const picturesOf=d=>d.images||[d.image]
function commit(next){
 writeFileSync(db+'.tmp',JSON.stringify(next))
 renameSync(db+'.tmp',db)
 designs=next
}
const copiesOf=image=>readdirSync(markedDir).filter(f=>f.startsWith(image.slice(0,-5)))
const drawing=new Map()
// Smaller copies for cards. They come from what visitors may see, so a watermark is on them too.
export const pictureWidths=[360,720]
async function smallFile(design,image,width){
 const full=await pictureFile(design,image)
 const file=image.slice(0,-5)+'-'+width+'-'+createHash('sha256').update(full).digest('hex').slice(0,16)+'.webp'
 if(existsSync(markedDir+file))return readFileSync(markedDir+file)
 const small=await sharp(full).resize({width,withoutEnlargement:true}).webp({quality:82}).toBuffer()
 if(existsSync('data/'+image))writeFileSync(markedDir+file,small)
 return small
}
// What visitors get for a picture. The original is never changed, so the watermark can come off again.
// If the marked copy can't be made this throws, and the original stays private.
export async function pictureFile(design,image,width=0){
 if(pictureWidths.includes(width))return smallFile(design,image,width)
 if(!design.watermark)return readFileSync('data/'+image)
 const name=lookup(design.owner)?.name||design.name
 const {watermarkSVG}=globalThis.protection
 // A new name or a new look gives a new file.
 const file=image.slice(0,-5)+'-'+createHash('sha256').update(watermarkSVG(1000,1000,name)).digest('hex').slice(0,16)+'.webp'
 if(existsSync(markedDir+file))return readFileSync(markedDir+file)
 if(!drawing.has(file))drawing.set(file,(async()=>{
  const {width,height}=await sharp('data/'+image).metadata()
  const marked=await sharp('data/'+image).composite([{input:Buffer.from(watermarkSVG(width,height,name))}]).webp({quality:88}).toBuffer()
  // The design may have been removed in the meantime.
  if(existsSync('data/'+image)){
   for(const old of copiesOf(image))unlinkSync(markedDir+old)
   writeFileSync(markedDir+file,marked)
  }
  return marked
 })().finally(()=>drawing.delete(file)))
 return drawing.get(file)
}
export function setWatermark(item,on){
 commit(designs.map(d=>d===item?{...d,watermark:on}:d))
}
export function removeDesign(item){
 commit(designs.filter(d=>d!==item))
 for(const image of picturesOf(item)){
  if(existsSync('data/'+image))unlinkSync('data/'+image)
  for(const copy of copiesOf(image))unlinkSync(markedDir+copy)
 }
 social.forget(item.id)
 forget('design',item.id)
}
// Answers with [status, message] when something is wrong.
export async function publishDesign(owner,input){
 const {title,name,city,link,category,photos}=input
 if(![title,name,city,link].every(t=>typeof t==='string'&&t.length<=150)||!title.trim()||!name.trim()||
    !['T-Shirts','Hoodies','Jeans','Sweatpants','Shorts','Tracksuits','Headwear','Accessories'].includes(category)||
    (link&&new URL(link).protocol!=='https:')||!Array.isArray(photos)||!photos.length||photos.length>8||
    !photos.every(photo=>typeof photo==='string'&&photo.length<11000000&&/^data:image\/(jpeg|png|webp);base64,/.test(photo)))return [400,'Check the form fields']
 if(designs.filter(d=>d.owner===owner).length>=quota.designs)return [409,'A profile can hold '+quota.designs+' designs. Remove one to add another.']
 if(!roomFor())return [507,'STAK is out of space right now. Please try again later.']
 const id=randomUUID(),files=[]
 for(const photo of photos)files.push(await sharp(Buffer.from(photo.split(',')[1],'base64'),{limitInputPixels:40000000}).rotate().resize(1800,1800,{fit:'inside',withoutEnlargement:true}).webp({quality:90}).toBuffer())
 if(departed.has(owner))return [401,'This account was deleted.']
 const previous=lookup(owner)||designs.find(d=>d.owner===owner)
 if(taken(owner,name,designs))return [409,'Designer name already taken']
 const style=String(input.style||'').trim().slice(0,40)
 const collection=String(input.collection||'').trim().slice(0,60)
 const profile={artist:previous?.artist||randomUUID(),name:previous?.name||name.trim(),city:previous?.city||city,link:previous?.link||link}
 const images=files.map((_,i)=>(i?randomUUID():id)+'.webp')
 images.forEach((image,i)=>writeFileSync('data/'+image,files[i]))
 const description=String(input.description||'').trim().slice(0,600)
 commit([{...profile,id,image:images[0],images,owner,title,category,style,collection,description,watermark:input.watermark==='on',created:Date.now()},...designs.map(d=>d.owner===owner?{...d,...profile}:d)])
}
