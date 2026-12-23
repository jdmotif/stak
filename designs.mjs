// Uploaded designs and their picture files.
import {existsSync,mkdirSync,readFileSync,renameSync,unlinkSync,writeFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {lookup,taken} from './studio.mjs'
import {social} from './social.mjs'
import {forget} from './moderation.mjs'

mkdirSync('data',{recursive:true})
const db='data/designs.json'
let designs=existsSync(db)?JSON.parse(readFileSync(db)):[]
export const allDesigns=()=>designs
export const picturesOf=d=>d.images||[d.image]
function commit(next){
 writeFileSync(db+'.tmp',JSON.stringify(next))
 renameSync(db+'.tmp',db)
 designs=next
}
export function removeDesign(item){
 commit(designs.filter(d=>d!==item))
 for(const image of picturesOf(item))if(existsSync('data/'+image))unlinkSync('data/'+image)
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
 const id=randomUUID(),files=[]
 for(const photo of photos)files.push(await sharp(Buffer.from(photo.split(',')[1],'base64'),{limitInputPixels:40000000}).rotate().resize(1800,1800,{fit:'inside',withoutEnlargement:true}).webp({quality:90}).toBuffer())
 const previous=lookup(owner)||designs.find(d=>d.owner===owner)
 if(taken(owner,name,designs))return [409,'Designer name already taken']
 const style=String(input.style||'').trim().slice(0,40)
 const collection=String(input.collection||'').trim().slice(0,60)
 const profile={artist:previous?.artist||randomUUID(),name:previous?.name||name.trim(),city:previous?.city||city,link:previous?.link||link}
 const images=files.map((_,i)=>(i?randomUUID():id)+'.webp')
 images.forEach((image,i)=>writeFileSync('data/'+image,files[i]))
 const description=String(input.description||'').trim().slice(0,600)
 commit([{...profile,id,image:images[0],images,owner,title,category,style,collection,description,created:Date.now()},...designs.map(d=>d.owner===owner?{...d,...profile}:d)])
}
