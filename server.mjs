import {readTheme,saveTheme,storefronts} from './themes.mjs'
import {allListings,market} from './market.mjs'
import {gallery,analytics,lookup,edit,pictureOf,record,adjust,taken,profiles} from './studio.mjs'
import {ratingRequest} from './ratings.mjs'
import {webPage,contact,siteVersion} from './seo.mjs'
import {accountsEnabled,accountsReady,prepareAccounts,identify,accountRequest,mayPublish} from './accounts.mjs'
import {briefApplications,briefList,briefs,campaignList,campaigns,socialMe,socialRequest,sharedBoard,sharedBrief,sharedCampaign} from './social.mjs'
import {addBriefImage,briefImage} from './brief-files.mjs'
import {allDesigns,pictureFile,pictureWidths,picturesOf,publishDesign,removeDesign,setWatermark} from './designs.mjs'
import {addMockupArt,mockupArt,mockupChange,mockupList} from './mockups.mjs'
import {addReviewPicture,reviewChange,reviewList,reviewPicture,reviewSay,reviewShow} from './reviews.mjs'
import {departed,report,suspended,withheld} from './moderation.mjs'
import {directoryStats} from './directory.mjs'
import {adminRequest} from './admin.mjs'
import {eraseOwner} from './erase.mjs'
import {connectionOf,spend,roomFor,publicOrigin} from './limits.mjs'
import http from 'node:http'
import {readFileSync,existsSync,accessSync,constants} from 'node:fs'
import {randomUUID} from 'node:crypto'

// What this person may see. Hidden work stays visible to its own designer.
const designsFor=owner=>allDesigns().filter(d=>d.owner===owner||!withheld('design',d.id,d.owner))
const profilesFor=owner=>profiles.filter(p=>p.owner===owner||!suspended(p.owner))

if(process.env.NODE_ENV==='production'&&!publicOrigin(process.env.SITE_URL)){
  console.error('Production needs SITE_URL set to the public HTTPS origin.')
  process.exit(1)
}
const secure=!!process.env.SITE_URL?.startsWith('https:')
// Without accounts anyone can publish, which is only fine on your own computer.
if(secure&&!accountsEnabled){
  console.error('Set DATABASE_URL before running STAK on a public address.')
  process.exit(1)
}
try{await prepareAccounts()}
catch(err){
  console.error('Could not reach the accounts database ('+(err.code||err.message)+'). Run npm run setup, then npm start.')
  process.exit(1)
}
async function page(req,res,path,send){
  const visitor=await identify(req).catch(()=>({}))
  const designs=designsFor(visitor.owner)
  const shared=/^\/boards\/[\da-f-]{36}$/.test(path)?sharedBoard(path.slice(8),visitor,designs):
    /^\/briefs\/[a-z\d-]+$/.test(path)?sharedBrief(path.slice(8),visitor,designs):
    /^\/campaigns\/[a-z\d-]+$/.test(path)?sharedCampaign(path.slice(11),visitor,designs):null
  return webPage(req,res,path,send,designs,profilesFor(visitor.owner),visitor.owner,shared,path==='/briefs'?briefList(new URL(req.url,'http://localhost').search,visitor,designs):null,path==='/campaigns'?campaignList(visitor,designs):null)
}
const types={svg:'image/svg+xml',html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png',webp:'image/webp',glb:'model/gltf-binary',wasm:'application/wasm',tflite:'application/octet-stream',woff2:'font/woff2',txt:'text/plain',xml:'application/xml'}
// Coalesce probes so monitoring cannot queue one database query per request.
let readiness
function ready(){
  if(!readiness){
    readiness=accountsReady().then(()=>{
      accessSync('data',constants.W_OK)
      return roomFor()
    }).catch(()=>false).finally(()=>setTimeout(()=>{readiness=null},5000).unref())
  }
  return readiness
}
const server=http.createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  // No other site can show STAK inside its own page and trick someone into clicking there.
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('Content-Security-Policy',"frame-ancestors 'none'")
  if(secure)res.setHeader('Strict-Transport-Security','max-age=31536000')
  const send=(code,value,type='text/plain',cache='no-store')=>{
    res.writeHead(code,{'Content-Type':type,'Cache-Control':cache,'X-Content-Type-Options':'nosniff'})
    res.end(value)
  }
  try{
    if(path.startsWith('/api/'))res.setHeader('X-Robots-Tag','noindex')
    if(path==='/api/health'){
      if(!['GET','HEAD'].includes(req.method))return send(405,'Method not allowed')
      return await ready()?send(200,'ok'):send(503,'unavailable')
    }
    if(!['/api/version','/api/admin','/api/report','/api/account','/api/theme','/api/market','/api/designs','/api/profile','/api/event','/api/analytics','/api/ratings','/api/social','/api/brief-image','/api/contact','/api/mockups','/api/mockup-art','/api/reviews','/api/review','/api/review-picture'].includes(path)){
      // The studio editor is a page of its own. Projects are private, so search engines stay out.
      // The studio was called Mockup Studio first. Old links and bookmarks lead to the same project, with everything after the question mark.
      if(/^\/tools\/mockup-studio(\/|$)/.test(path)){res.writeHead(301,{Location:'/tools/design-studio'+req.url.slice('/tools/mockup-studio'.length)});return res.end()}
      if(/^\/tools\/design-studio\/project\/(new|[\da-f-]{36})$/.test(path)){res.setHeader('X-Robots-Tag','noindex');return send(200,readFileSync('dist/mockup.html'),types.html)}
      // A review link is private: search engines stay out, and other sites never learn its address.
      if(/^\/review\/[\w-]{32}$/.test(path)){res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('Referrer-Policy','no-referrer');return send(200,readFileSync('dist/review.html'),types.html)}
      if((!path.includes('.')||['/index.html','/robots.txt','/sitemap.xml'].includes(path))&&await page(req,res,path,send))return
      if(path.startsWith('/brief-images/'))return briefImage(path,Number(new URL(req.url,'http://localhost').searchParams.get('w')),await identify(req).catch(()=>({})),send)
      const file=path==='/'?'/index.html':path
      const type=types[file.split('.').pop()]
      if(!/^\/[\w-]+\.\w+$/.test(file)||typeof type!=='string')return send(404,'Missing file')
      const dir=/^\/[\da-f-]{36}\.webp$/.test(file)?'data':'dist'
      if(!existsSync(dir+file))return send(404,'Missing file')
      if(dir==='data'){
        const design=allDesigns().find(d=>picturesOf(d).includes(file.slice(1)))
        if(design&&withheld('design',design.id,design.owner)){
          const visitor=await identify(req).catch(()=>({}))
          if(visitor.owner!==design.owner&&!visitor.admin)return send(404,'Missing file')
        }
        if(design){
          // Cards ask for a smaller copy, so a page of designers doesn't load full-size pictures.
          const width=Number(new URL(req.url,'http://localhost').searchParams.get('w'))||0
          return send(200,await pictureFile(design,file.slice(1),width),type,pictureWidths.includes(width)?'private, max-age=600':undefined)
        }
      }
      // Garment models and sample art are large and rarely change.
      return send(200,readFileSync(dir+file),type,/^\/mockup-.+\.(glb|webp)$/.test(file)?'max-age=3600':undefined)
    }
    if(path==='/api/version')return send(200,siteVersion())
    let visitor
    try{visitor=await identify(req)}
    catch(err){
      console.error('Accounts database error:',err.message)
      return send(503,'Accounts are unavailable. Please try again shortly.')
    }
    let {owner}=visitor
    if(!owner){
      owner=visitor.owner=randomUUID()
      res.appendHeader('Set-Cookie','stak='+owner+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000'+(secure?'; Secure':''))
    }
    if(req.method!=='GET'&&suspended(owner)&&path!=='/api/account')return send(403,'This profile is suspended. Use the contact page if you think this is a mistake.')
    // Removing your own work stays possible without an account.
    if((req.method==='POST'&&['/api/brief-image','/api/designs','/api/profile','/api/theme'].includes(path)||req.method==='PATCH'&&path==='/api/profile')&&!mayPublish(visitor))return send(401,'Create an account or log in to share your work.')
    const query=new URL(req.url,'http://localhost').search
    if(path==='/api/mockups'&&req.method==='GET')return mockupList(visitor,query,send)
    if(path==='/api/mockup-art')return req.method==='GET'?mockupArt(visitor,query,send):req.method==='POST'?await addMockupArt(req,visitor,query,send):send(405,'Unsupported method')
    if(path==='/api/reviews'&&req.method==='GET')return reviewList(visitor,send)
    if(path==='/api/review'&&req.method==='GET')return reviewShow(visitor,query,send)
    if(path==='/api/review-picture')return req.method==='GET'?reviewPicture(visitor,query,send):req.method==='POST'?await addReviewPicture(req,visitor,query,send):send(405,'Unsupported method')
    const designs=designsFor(owner)
    if(path==='/api/admin'&&req.method==='GET')return await adminRequest(req,send,visitor)
    if(path==='/api/theme'&&req.method==='GET')return readTheme(req,send,owner)
    if(path==='/api/market')return await market(req,res,send,visitor,[...profilesFor(owner),...designs],designs)
    if(path==='/api/analytics')return send(200,JSON.stringify(analytics(owner,designs)),'application/json')
    if(path==='/api/ratings'&&req.method==='GET')return ratingRequest(req,send,owner,designs)
    if(path==='/api/social'&&req.method==='GET')return socialRequest(req,send,visitor,designs)
    if(path==='/api/account'&&req.method!=='POST')return send(405,'POST required')
    if(path==='/api/brief-image'&&req.method!=='POST')return send(405,'POST required')
    if(path==='/api/contact'&&req.method!=='POST')return send(405,'POST required')
    if(req.method!=='GET'){
      if(req.headers['content-type']!=='application/json'||req.headers.origin!==(process.env.SITE_URL?new URL(process.env.SITE_URL).origin:'http://'+req.headers.host))return send(403,'Invalid origin')
      let raw=''
      req.setEncoding('utf8')
      for await(const part of req){
        raw+=part
        if(raw.length>({'/api/designs':41000000,'/api/admin':visitor.admin?41000000:1000,'/api/social':100000}[path]||(mayPublish(visitor)?12000000:100000)))return send(413,'Choose smaller images')
      }
      const input=JSON.parse(raw)
      if(departed.has(owner))return send(401,'This account was deleted.')
      if(path==='/api/account'){
        try{return await accountRequest(req,res,send,visitor,input,designs,eraseOwner)}
        catch(err){
          console.error('Account request failed:',err.message)
          return send(503,'Accounts are unavailable. Please try again shortly.')
        }
      }
      if(path==='/api/admin')return await adminRequest(req,send,visitor,input)
      if(path==='/api/report'){
        const {kind,id}=input
        const target=kind==='design'?designs.find(d=>d.id===id):kind==='profile'?[...profilesFor(owner),...designs].find(p=>p.artist===id):
          kind==='asset'&&globalThis.marketTools.assetsOpen?allListings().find(x=>x.id===id&&x.active&&!withheld('asset',x.id,x.seller)):
          kind==='brief'?briefs().find(b=>b.id===id&&b.state!=='draft'&&!withheld('brief',b.id,b.owner)):
          kind==='campaign'?campaigns().find(c=>c.id===id&&c.state==='live'&&!withheld('campaign',c.id,c.owner)):
          // Only the brand that received an application can report it.
          kind==='application'?briefApplications().find(r=>r.id===id&&briefs().find(b=>b.id===r.brief)?.owner===owner):null
        if(req.method!=='POST'||!target)return send(404,'This is no longer on STAK.')
        if((target.owner||target.seller)===owner)return send(403,'You can’t report your own work.')
        if(!spend('reports',connectionOf(req)))return send(429,'Too many reports from this connection. Try again in an hour.')
        return report(kind,id,owner,input,send)
      }
      if(path==='/api/theme')return await saveTheme(req,send,owner,lookup(owner)||designs.find(d=>d.owner===owner),input)
      if(path==='/api/contact'){
        if(!spend('contact',connectionOf(req)))return send(429,'Too many messages from this connection. Try again in an hour.')
        return contact(owner,input,send)
      }
      if(path==='/api/ratings'){
        if(!spend('ratings',connectionOf(req)))return send(429,'Too many ratings from this connection. Try again in an hour.')
        return ratingRequest(req,send,owner,designs,input)
      }
      if(path==='/api/mockups')return mockupChange(req.method,visitor,input,send)
      if(path==='/api/reviews')return reviewChange(req.method,visitor,input,send)
      if(path==='/api/review')return req.method==='POST'?reviewSay(req,visitor,input,send):send(405,'Unsupported method')
      if(path==='/api/brief-image')return await addBriefImage(owner,input,send)
      if(path==='/api/social'){
        // Views need no login, so they are limited per connection.
        if(['briefView','campaignSignal'].includes(input?.action)&&!spend('briefViews',connectionOf(req)))return send(204,'')
        return socialRequest(req,send,visitor,designs,input)
      }
      if(path==='/api/event'){
        if(spend('events',connectionOf(req)))record(owner,input,designs)
        return send(204,'')
      }else if(path==='/api/profile'){
        const problem=req.method==='PATCH'?adjust(owner,input,allDesigns()):edit(owner,input,allDesigns())
        if(problem)return send(400,problem)
      }else if(req.method==='PATCH'){
        const item=designs.find(d=>d.id===input.id&&d.owner===owner)
        if(!item)return send(403,'Only the creator can change this design')
        if(typeof input.watermark!=='boolean')return send(400,'Choose if the watermark is on or off')
        setWatermark(item,input.watermark)
      }else if(req.method==='DELETE'){
        const item=designs.find(d=>d.id===input.id&&d.owner===owner)
        if(!item)return send(403,'Only the creator can remove this design')
        removeDesign(item)
      }else if(req.method==='POST'){
        if(!spend('designs',owner))return send(429,'You uploaded 40 designs this hour. Try again later.')
        const problem=await publishDesign(owner,input)
        if(problem)return send(...problem)
      }else return send(405,'Unsupported method')
    }
    // Read again, because the request may have added or removed a design.
    const now=designsFor(owner)
    send(200,JSON.stringify({...gallery(owner,now),directory:directoryStats(now),storefronts:storefronts(),social:socialMe(visitor,now),account:{enabled:accountsEnabled,email:visitor.email||null,admin:!!visitor.admin,...visitor.details,picture:visitor.email?pictureOf(owner):''}}),'application/json')
  }catch{send(400,'Could not process this request. Check the image and portfolio URL.')}
})
// A large original can take longer than Node's five minutes on a slow connection. Stalled ones still close.
server.requestTimeout=3600000
server.timeout=120000
server.listen(Number(process.env.PORT||3111),'127.0.0.1')

