// Pictures for briefs and campaigns: covers, logos, references and photos. They are made anew from what was sent, so nothing hidden inside a file is kept.
import {existsSync,mkdirSync,readFileSync,readdirSync,unlinkSync,writeFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {quota,roomFor,spend} from './limits.mjs'
import {departed} from './moderation.mjs'
import {addBriefFile,briefFileOpen,briefFilesOf,dropUnusedFiles} from './social.mjs'

const dir='data/briefs/',day=86400000
mkdirSync(dir,{recursive:true})
const small=name=>name.replace('.webp','-720.webp')
// Pictures that no brief and no campaign uses anymore go after a week, which leaves time to finish a draft.
export function tidy(){
 dropUnusedFiles(7*day)
 for(const file of readdirSync(dir)){
  const name=file.replace('-720.webp','.webp')
  if(!briefFileOpen('/brief-images/'+name,{admin:true}))unlinkSync(dir+file)
 }
}
tidy()
setInterval(tidy,day).unref()

export async function addBriefImage(owner,input,send){
 const {photo}=input||{}
 if(typeof photo!=='string'||photo.length>11000000||!/^data:image\/(jpeg|png|webp);base64,/.test(photo))return send(400,'Choose a JPG, PNG or WebP picture under 8 MB.')
 if(briefFilesOf(owner)>=quota.briefImages)return send(409,'You uploaded '+quota.briefImages+' pictures for briefs and campaigns. Delete an old one to add more.')
 if(!roomFor())return send(507,'STAK is out of space right now. Please try again later.')
 if(!spend('briefImages',owner))return send(429,'You uploaded many pictures this hour. Try again later.')
 let files
 try{
  const picture=sharp(Buffer.from(photo.split(',')[1],'base64'),{limitInputPixels:40000000}).rotate(),sized=width=>picture.clone().resize(width,width,{fit:'inside',withoutEnlargement:true}).webp({quality:86}).toBuffer()
  files=await Promise.all([sized(1800),sized(720)])
 }catch{return send(400,'This picture could not be read. Choose a JPG, PNG or WebP picture.')}
 if(departed.has(owner))return send(401,'This account was deleted.')
 const name=randomUUID()+'.webp',image='/brief-images/'+name
 writeFileSync(dir+name,files[0])
 writeFileSync(dir+small(name),files[1])
 addBriefFile(owner,image)
 return send(200,JSON.stringify({image}),'application/json')
}
// Pictures of a draft, or of a brief or campaign that is hidden or not checked yet, stay with their owner and the admins.
export function briefImage(path,width,visitor,send){
 const name=path.slice('/brief-images/'.length)
 if(!/^[\da-f-]{36}\.webp$/.test(name)||!briefFileOpen(path,visitor)||!existsSync(dir+name))return send(404,'Missing file')
 return send(200,readFileSync(dir+(width===720?small(name):name)),'image/webp','private, max-age=600')
}
