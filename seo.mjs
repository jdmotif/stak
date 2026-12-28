import './dist/asset-page.js'
import {catalogFor} from './market.mjs'
import './dist/catalog.js'
import './dist/address.js'
import {addressOf,artistAt} from './studio.mjs'
import './dist/guide.js'
import './dist/assets.js'
import './dist/join.js'
import './dist/worn.js'
import './dist/mockups.js'
import './dist/protect.js'
import './dist/pages.js'
import './dist/availability.js'
import {directoryStats} from './directory.mjs'
import {liveCampaigns,openBriefs} from './social.mjs'
import {readFileSync,appendFileSync,readdirSync,statSync} from 'node:fs'
import {randomUUID,createHash} from 'node:crypto'
const {metadata,tags,publicPath,pageKey,categoryCopy}=globalThis.sitePages
const {addressBook,sampleAddresses}=globalThis.addresses
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const origin=new URL(process.env.SITE_URL||'http://127.0.0.1:'+(process.env.PORT||3111)).origin
const categoryPaths=Object.keys(categoryCopy).map(c=>'/apparel/'+c.toLowerCase())
const last=new Map()
export function contact(owner,input,send){
 const fields={}
 for(const [key,max] of Object.entries({name:100,email:254,company:120,topic:60,message:3000})){
  const value=typeof input[key]==='string'?input[key].trim():''
  if((!value&&key!=='company')||value.length>max)return send(400,'Please check your '+key+'.')
  fields[key]=value
 }
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)||input.website)return send(400,'Enter a valid contact email.')
 if(Date.now()-(last.get(owner)||0)<30000)return send(429,'Please wait 30 seconds before sending another inquiry.')
 appendFileSync('data/inquiries.jsonl',JSON.stringify({id:randomUUID(),received:new Date().toISOString(),...fields})+'\n',{mode:0o600})
 last.set(owner,Date.now())
 send(201,'Inquiry received.')
}
// Changes when any file the browser loads changes, also without a server restart.
export function siteVersion(){
 const hash=createHash('sha256')
 for(const name of readdirSync('dist').sort()){
  const {size,mtimeMs}=statSync('dist/'+name)
  hash.update(name+':'+size+':'+mtimeMs+'\n')
 }
 return hash.digest('hex').slice(0,16)
}
// The directory without JavaScript: the same filters as in the browser, with links to every portfolio.
function directoryHTML(query,designs,profiles){
 const {records,read,browse,active}=globalThis.talent,state=read(query)
 const all=records({profiles,designs:[...designs,...globalThis.catalog.samples],stats:directoryStats(designs),stateOf:globalThis.designerAvailability.availabilityOf,addressOf:artist=>addressBook.current.get(artist)||''})
 const found=browse(all.filter(r=>!r.sample),state),samples=browse(all.filter(r=>r.sample),state)
 const card=(r,i)=>{
  const d=r.works[0]
  return '<article><a class="cover" href="'+publicPath('artist/'+r.artist)+'"><img '+(i?'loading="lazy"':'fetchpriority="high"')+' src="/'+d.image+'" alt="'+escape(d.title+' by '+d.name)+'"></a><h2><a href="'+publicPath('artist/'+r.artist)+'">'+escape(r.name)+'</a></h2><p>'+escape([r.sample?'Sample designer':globalThis.designerAvailability.availabilityStates[r.state],r.place,...r.tags].filter(Boolean).join(' · '))+'</p></article>'
 }
 return (found.length||!active(state)?'':'<p>No designers match these filters. <a href="/designers">See all designers</a></p>')+[...found,...(found.length<12?samples:[])].map(card).join('')
}
// Briefs without JavaScript: the list, and everything a designer needs to know about one of them.
const briefPicture=b=>b.cover||b.refs?.[0]?.image
function briefsHTML({items,facts}){
 const R=globalThis.briefRules
 return items.map((b,i)=>'<article>'+(b.cover?'<a class="cover" href="/briefs/'+b.slug+'"><img '+(i?'loading="lazy"':'fetchpriority="high"')+' src="'+escape(b.cover)+'" alt="Cover of '+escape(b.title)+' by '+escape(b.brand)+'"></a>':'')+'<h2><a href="/briefs/'+b.slug+'">'+escape(b.title)+'</a></h2><p>'+escape([b.brand,R.place(b)].filter(Boolean).join(', '))+'</p><p>'+escape(b.description)+'</p><p>'+escape([R.budgetText(b),b.open?'Apply by '+b.deadline:R.statusNames[b.status],b.kind,...b.styles,...b.garments].join(' · '))+'</p></article>').join('')||(facts.open?'<p>No briefs match these filters. <a href="/briefs">See all briefs</a></p>':'<p>No open briefs right now.</p>')
}
function briefHTML(b){
 const R=globalThis.briefRules,part=(title,...rows)=>{const body=rows.filter(Boolean).map(text=>'<p>'+escape(text)+'</p>').join('');return body&&'<section><h2>'+title+'</h2>'+body+'</section>'}
 return '<h1>'+escape(b.title)+'</h1><p>'+escape([b.brand,R.place(b)].filter(Boolean).join(', '))+'</p>'+(briefPicture(b)?'<img src="'+escape(briefPicture(b))+'" alt="Cover of '+escape(b.title)+' by '+escape(b.brand)+'">':'')+
  '<p>'+escape([R.statusNames[b.status],R.budgetText(b),'Apply by '+b.deadline,b.delivery&&'Delivery by '+b.delivery].filter(Boolean).join(' · '))+'</p>'+
  part('Project description',b.description)+part('About the brand',b.intro)+part('Collection concept',b.concept)+part('Creative direction',b.look,b.inspiration)+part('Target audience',b.audience)+
  part('Required deliverables',[b.count&&b.count+(b.count===1?' final design':' final designs'),...b.outputs].filter(Boolean).join(', '),b.deliver)+part('Technical specifications',b.formats.join(', '),b.methods.join(', '),b.dimensions)+part('Preferred design styles',b.styles.join(', '))+part('Usage and licensing',b.usage.join(', '),b.terms)+
  (b.related.length?'<section><h2>Related opportunities</h2><ul>'+b.related.map(o=>'<li><a href="/briefs/'+o.slug+'">'+escape(o.title)+'</a></li>').join('')+'</ul></section>':'')
}
// Campaigns without JavaScript: the photos, the story and who drew what.
function campaignsHTML({items}){
 const R=globalThis.campaignRules
 return items.map((c,i)=>'<article><a class="cover" href="/campaigns/'+c.slug+'"><img '+(i?'loading="lazy"':'fetchpriority="high"')+' src="'+escape(c.cover)+'" alt="'+escape(c.title)+' by '+escape(c.brand)+'"></a><h2><a href="/campaigns/'+c.slug+'">'+escape(c.title)+'</a></h2><p>'+escape(c.brand+' with '+R.listed(c.designers))+'</p></article>').join('')||'<p>No campaigns yet.</p>'
}
function campaignHTML(c){
 const names=p=>p.status==='yes'?'<a href="'+publicPath('artist/'+p.artist)+'">'+escape(p.name)+'</a>':escape(p.name)
 return '<h1>'+escape(c.title)+'</h1><p>A campaign by '+escape([c.brand,globalThis.campaignRules.place(c)].filter(Boolean).join(', '))+'</p>'+c.photos.map((p,i)=>'<img '+(i?'loading="lazy" ':'')+'src="'+escape(p.image)+'" alt="'+escape(c.title)+' by '+escape(c.brand)+', photo '+(i+1)+'">').join('')+
  '<p>'+escape(c.about)+'</p><h2>Credits</h2><ul>'+c.prints.filter(p=>p.name).map(p=>'<li>Drawn by '+names(p)+'</li>').join('')+(c.photographer?'<li>Photos: '+escape(c.photographer)+'</li>':'')+(c.models?'<li>Models: '+escape(c.models)+'</li>':'')+'</ul>'
}
export function webPage(req,res,path,send,designs,profiles,actor,shared,briefList,campaignList){
 const preview=new URL(req.url,origin).searchParams.has('prototype')
 if(path==='/index.html'||(path.length>1&&path.endsWith('/'))){
  res.writeHead(301,{Location:path==='/index.html'?'/':'/'+path.slice(1,-1).replace(/^\/+/, '')});res.end();return true
 }
 if(path==='/robots.txt'){
  send(200,'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n');return true
 }
 for(const p of [...designs,...profiles])addressBook.set(p.artist,addressOf(p.artist,p.name))
 const {assetsOpen}=globalThis.marketTools
 // Temporary, so search engines keep the addresses for when STAK Assets returns.
 if(!assetsOpen&&/^\/assets(\/|$)/.test(path)){res.writeHead(302,{Location:preview?'/?prototype':'/'});res.end();return true}
 const publicPaths=['/',...(assetsOpen?['/assets']:[]),'/about','/faq','/contact','/designers','/for-designers','/briefs','/campaigns','/tools/photoshoot','/tools/design-studio',...categoryPaths.filter(p=>designs.some(d=>d.category.toLowerCase()===p.split('/')[2])),...designs.flatMap(d=>['/designs/'+d.id,publicPath('artist/'+d.artist)])]
 const {assetKey,productHTML}=globalThis.assetPages
 // A brief or campaign has one address. Its earlier titles, and links from before briefs had readable ones, lead there.
 const home=shared?.slug&&(path.startsWith('/campaigns/')?'/campaigns/':'/briefs/')+shared.slug
 if(home&&path!==home){res.writeHead(301,{Location:home+new URL(req.url,origin).search});res.end();return true}
 const assets=assetsOpen?[...globalThis.assetLibrary.resources,...catalogFor(actor,[...profiles,...designs])]:[]
 const asset=assets.find(x=>path==='/assets/'+assetKey(x))
 publicPaths.push(...assets.filter(x=>x.active!==false).map(x=>'/assets/'+assetKey(x)))
 if(path==='/sitemap.xml'){
  const {indexable,slugOf}=globalThis.briefRules
  publicPaths.push(...openBriefs().filter(b=>indexable(b)).map(b=>'/briefs/'+slugOf(b)))
  publicPaths.push(...liveCampaigns().map(c=>'/campaigns/'+globalThis.campaignRules.slugOf(c)))
  const images=new Map(designs.map(d=>['/designs/'+d.id,(d.images||[d.image]).map(image=>origin+'/'+image)]))
  const urls=[...new Set(publicPaths)].map(p=>'<url><loc>'+escape(origin+p)+'</loc>'+(images.get(p)||[]).map(image=>'<image:image><image:loc>'+escape(image)+'</image:loc></image:image>').join('')+'</url>')
  send(200,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+urls.join('')+'</urlset>','application/xml');return true
 }
 if(path==='/tools'){res.writeHead(302,{Location:'/tools/design-studio'});res.end();return true}
 publicPaths.push('/tools/design-studio/projects')
 const items=[...designs.map(d=>({...d,...profiles.find(p=>p.owner===d.owner)})),...globalThis.catalog.samples]
 // /riotsupply opens the same page as /designers/<id>, which older links use.
 const short=path.slice(1).toLowerCase()
 const artist=/^\/designers\/[^/]+$/.test(path)?path.slice(11):sampleAddresses.has(short)?addressBook.find(short):artistAt(short)
 const person=artist&&[...items,...profiles].some(p=>p.artist===artist)
 if(!asset&&!shared&&!person&&!publicPaths.includes(path)&&!categoryPaths.includes(path)&&!items.some(d=>path==='/designs/'+d.id))return false
 const key=person?'artist/'+artist:pageKey(path)
 const m=metadata(key,items,profiles,origin,preview,shared||asset||briefList?.items||campaignList?.items)
 // Personalized feeds must be excluded before client-side routing runs.
 if(campaignList&&new URL(req.url,origin).searchParams.has('feed'))m.index=false
 if(briefList&&globalThis.briefRules.write(globalThis.briefRules.read(new URL(req.url,origin).search)))m.index=false
 if(!m.index)res.setHeader('X-Robots-Tag','noindex')
 const cards=key==='designers'?directoryHTML(new URL(req.url,origin).search,designs,profiles):briefList?briefsHTML(briefList):campaignList?campaignsHTML(campaignList):m.list.map((d,i)=>'<article><a class="cover" href="/designs/'+d.id+'"><img '+(i?'loading="lazy"':'fetchpriority="high"')+' src="/'+d.image+'" alt="'+escape(d.title+' by '+d.name)+'"></a><strong>'+escape(d.title)+'</strong><a href="'+publicPath('artist/'+d.artist)+'">'+escape(d.name)+'</a></article>').join('')
 const {guideHTML,crumbsHTML}=globalThis.guideData
 let body=asset?productHTML(asset,assets,escape):key.startsWith('brief/')&&shared?briefHTML(shared):key.startsWith('campaign/')&&shared?campaignHTML(shared):key==='assets'?globalThis.assetLibrary.assetsHTML():['about','faq'].includes(key)?guideHTML(key):key==='for-designers'?globalThis.joinPage.joinHTML():key==='photoshoot'?globalThis.mockupPage.shootHTML():key==='mockup-studio'?globalThis.mockupPage.mockupHTML():'<h1>'+escape(m.heading)+'</h1><p>'+escape(m.description)+'</p>'
 const answer=new URL(req.url,origin).searchParams.get('answer')
 if(key==='faq'&&globalThis.guideData.answerKeys.includes(answer)){
  body=body.replace('<details data-key="'+answer+'"','<details open data-key="'+answer+'"')
 }
 const html=readFileSync('dist/index.html','utf8')
  .replace(/<title>.*?<\/title>/,()=>tags(m,escape))
  .replace('<div id="trail"></div>',()=>'<div id="trail">'+crumbsHTML(m.crumbs,escape)+'</div>')
  .replace('<html lang="en">','<html lang="en" data-origin="'+escape(origin)+'" data-version="'+siteVersion()+'"'+(person?' data-artist="'+escape(artist)+'"':'')+'>')
  .replace('<div id="heading"></div>',()=>'<div id="heading">'+(key==='contact'?'':body)+'</div>')
  .replace('<div id="grid"></div>',()=>'<div id="grid">'+cards+'</div>')
  .replace('id="business" hidden',key==='contact'?'id="business"':'id="business" hidden')
  .replace('<section id="hero"></section>','<section id="hero" hidden></section>')
 send(200,html,'text/html; charset=utf-8');return true
}
