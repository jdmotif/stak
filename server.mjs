import {readTheme,saveTheme,storefronts} from './themes.mjs'
import {market} from './market.mjs'
import {membership,changePlan} from './premium.mjs'
import {gallery,analytics,lookup,edit,pictureOf,record,taken,profiles} from './studio.mjs'
import {ratingRequest} from './ratings.mjs'
import {webPage,contact} from './seo.mjs'
import {accountsEnabled,prepareAccounts,identify,accountRequest} from './accounts.mjs'
import {social,socialMe,socialRequest,sharedBoard} from './social.mjs'
import http from 'node:http'
import {readFileSync, mkdirSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'

mkdirSync('data',{recursive:true})
const db='data/designs.json'
let designs=existsSync(db)?JSON.parse(readFileSync(db)):[]
function commit(next){
  writeFileSync(db+'.tmp',JSON.stringify(next))
  renameSync(db+'.tmp',db)
  designs=next
}
try{await prepareAccounts()}
catch(err){
  console.error('Could not reach the accounts database ('+(err.code||err.message)+'). Run npm run setup, then npm start.')
  process.exit(1)
}
async function page(req,res,path,send){
  const visitor=await identify(req).catch(()=>({}))
  const board=/^\/boards\/[\da-f-]{36}$/.test(path)?sharedBoard(path.slice(8),visitor,designs):null
  return webPage(req,res,path,send,designs,profiles,visitor.owner,board)
}
const types={svg:'image/svg+xml',html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png',webp:'image/webp',glb:'model/gltf-binary',woff2:'font/woff2',txt:'text/plain',xml:'application/xml'}
const server=http.createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  const send=(code,value,type='text/plain')=>{
    res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(value)
  }
  try{
    if(path.startsWith('/api/'))res.setHeader('X-Robots-Tag','noindex')
    if(!['/api/account','/api/theme','/api/plan','/api/market','/api/designs','/api/profile','/api/event','/api/analytics','/api/ratings','/api/social','/api/contact'].includes(path)){
      if((!path.includes('.')||['/index.html','/robots.txt','/sitemap.xml'].includes(path))&&await page(req,res,path,send))return
      const file=path==='/'?'/index.html':path
      const type=types[file.split('.').pop()]
      if(!/^\/[\w-]+\.\w+$/.test(file)||typeof type!=='string')return send(404,'Missing file')
      const dir=/^\/[\da-f-]{36}\.webp$/.test(file)?'data':'dist'
      if(!existsSync(dir+file))return send(404,'Missing file')
      return send(200,readFileSync(dir+file),type)
    }
    let visitor
    try{visitor=await identify(req)}
    catch(err){
      console.error('Accounts database error:',err.message)
      return send(503,'Accounts are unavailable. Please try again shortly.')
    }
    let {owner}=visitor
    if(!owner){
      owner=visitor.owner=randomUUID()
      res.appendHeader('Set-Cookie','stak='+owner+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000'+(process.env.SITE_URL?.startsWith('https:')?'; Secure':''))
    }
    if(path==='/api/theme'&&req.method==='GET')return readTheme(req,send,owner)
    if(path==='/api/market')return await market(req,res,send,owner,[...profiles,...designs],designs)
    if(path==='/api/plan'&&req.method==='GET')return send(200,JSON.stringify(membership(owner)),'application/json')
    if(path==='/api/analytics')return send(200,JSON.stringify(analytics(owner,designs)),'application/json')
    if(path==='/api/ratings'&&req.method==='GET')return ratingRequest(req,send,owner,designs)
    if(path==='/api/social'&&req.method==='GET')return socialRequest(req,send,visitor,designs)
    if(path==='/api/account'&&req.method!=='POST')return send(405,'POST required')
    if(path==='/api/contact'&&req.method!=='POST')return send(405,'POST required')
    if(req.method!=='GET'){
      if(req.headers['content-type']!=='application/json'||req.headers.origin!==(process.env.SITE_URL?new URL(process.env.SITE_URL).origin:'http://'+req.headers.host))return send(403,'Invalid origin')
      let raw=''
      req.setEncoding('utf8')
      for await(const part of req){
        raw+=part
        if(raw.length>({'/api/designs':41000000,'/api/social':100000}[path]||12000000))return send(413,'Choose smaller images')
      }
      const input=JSON.parse(raw)
      if(path==='/api/account'){
        try{return await accountRequest(req,res,send,visitor,input,designs)}
        catch(err){
          console.error('Account request failed:',err.message)
          return send(503,'Accounts are unavailable. Please try again shortly.')
        }
      }
      if(path==='/api/theme')return await saveTheme(req,send,owner,lookup(owner)||designs.find(d=>d.owner===owner),input)
      if(path==='/api/plan'){
        if(req.method!=='POST'||!lookup(owner)&&!designs.some(d=>d.owner===owner))return send(403,'Create your designer profile first.')
        if(input.demo!==true||!['upgrade','cancel'].includes(input.action))return send(400,'Confirm the demo plan change.')
        return send(200,JSON.stringify(changePlan(owner,input.action)),'application/json')
      }
      if(path==='/api/contact')return contact(owner,input,send)
      if(path==='/api/ratings')return ratingRequest(req,send,owner,designs,input)
      if(path==='/api/social')return socialRequest(req,send,visitor,designs,input)
      if(path==='/api/event'){
        record(owner,input,designs)
        return send(204,'')
      }else if(path==='/api/profile'){
        const problem=edit(owner,input,designs)
        if(problem)return send(400,problem)
      }else if(req.method==='DELETE'){
        const item=designs.find(d=>d.id===input.id&&d.owner===owner)
        if(!item)return send(403,'Only the creator can remove this design')
        commit(designs.filter(d=>d!==item))
        const {unlinkSync}=await import('node:fs')
        for(const image of item.images||[item.image])unlinkSync('data/'+image)
        social.forget(item.id)
      }else if(req.method==='POST'){
        const {title,name,city,link,category,photos}=input
        if(![title,name,city,link].every(t=>typeof t==='string'&&t.length<=150)||!title.trim()||!name.trim()||
           !['T-Shirts','Hoodies','Jeans','Sweatpants','Shorts','Tracksuits','Headwear','Accessories'].includes(category)||
           (link&&new URL(link).protocol!=='https:')||!Array.isArray(photos)||!photos.length||photos.length>8||
           !photos.every(photo=>typeof photo==='string'&&photo.length<11000000&&/^data:image\/(jpeg|png|webp);base64,/.test(photo)))return send(400,'Check the form fields')
        const id=randomUUID(),files=[]
        for(const photo of photos)files.push(await sharp(Buffer.from(photo.split(',')[1],'base64'),{limitInputPixels:40000000}).rotate().resize(1800,1800,{fit:'inside',withoutEnlargement:true}).webp({quality:90}).toBuffer())
        const previous=lookup(owner)||designs.find(d=>d.owner===owner)
        if(taken(owner,name,designs))return send(409,'Designer name already taken')
        const style=String(input.style||'').trim().slice(0,40)
        const collection=String(input.collection||'').trim().slice(0,60)
        const profile={artist:previous?.artist||randomUUID(),name:previous?.name||name.trim(),city:previous?.city||city,link:previous?.link||link}
        const images=files.map((_,i)=>(i?randomUUID():id)+'.webp')
        images.forEach((image,i)=>writeFileSync('data/'+image,files[i]))
        const description=String(input.description||'').trim().slice(0,600)
        commit([{...profile,id,image:images[0],images,owner,title,category,style,collection,description,created:Date.now()},...designs.map(d=>d.owner===owner?{...d,...profile}:d)])
      }else return send(405,'Unsupported method')
    }
    send(200,JSON.stringify({...gallery(owner,designs),storefronts:storefronts(),plan:membership(owner),social:socialMe(visitor,designs),account:{enabled:accountsEnabled,email:visitor.email||null,...visitor.details,picture:visitor.email?pictureOf(owner):''}}),'application/json')
  }catch{send(400,'Could not process this request. Check the image and portfolio URL.')}
})
// A large original can take longer than Node's five minutes on a slow connection. Stalled ones still close.
server.requestTimeout=3600000
server.timeout=120000
server.listen(Number(process.env.PORT||3111),'127.0.0.1')

