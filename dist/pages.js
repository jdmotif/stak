const categoryCopy={
 'T-Shirts':'Discover graphic tees, from hand-drawn illustrations to oversized racing prints.',
 Hoodies:'Explore hoodie designs with embroidered details, sleeve graphics and bold back prints.',
 Jeans:'Browse denim designs, distressed finishes and illustrated panels from independent labels.',
 Sweatpants:'Find fleece and jersey sweatpants with custom graphics and original cuts.',
 Shorts:'Explore printed shorts, basketball silhouettes and independent sportswear.',
 Tracksuits:'Discover coordinated jackets and pants designed as full streetwear sets.',
 Headwear:'Browse caps, embroidery and headwear from independent apparel designers.',
 Accessories:'Explore the bags and accessories that complete an independent collection.'
}
const publicPath=key=>{
 const {addressBook}=globalThis.addresses
 const [section,id]=key.split('/')
 if(section==='asset')return '/assets/'+id
 if(section==='explore')return '/'
 if(section==='photoshoot')return '/tools/photoshoot'
 if(section==='mockup-studio')return '/tools/design-studio'
 if(section==='mockups')return '/tools/design-studio/projects'
 if(['designers','for-designers','briefs','campaigns','contact','about','faq','assets'].includes(section))return '/'+section
 if(section==='board')return '/boards/'+id
 if(section==='brief')return '/briefs/'+id
 if(section==='campaign')return '/campaigns/'+id
 if(section==='category')return '/apparel/'+id
 if(section==='design')return '/designs/'+id
 if(section==='artist')return '/'+(addressBook.current.get(id)||'designers/'+id)
 return '/#'+key
}
function pageKey(path){
 const [,part,id]=path.split('/')
 if(part==='assets'&&id)return 'asset/'+id
 if(path==='/tools/photoshoot')return 'photoshoot'
 if(part==='tools')return path.endsWith('/projects')?'mockups':'mockup-studio'
 if(part==='designers'&&id)return 'artist/'+id
 if(part==='designs')return 'design/'+id
 if(part==='boards')return 'board/'+id
 if(part==='briefs'&&id)return 'brief/'+id
 if(part==='campaigns'&&id)return 'campaign/'+id
 if(part==='apparel')return 'category/'+id
 const owner=part&&!id&&globalThis.addresses.addressBook.find(part)
 if(owner)return 'artist/'+owner
 return part||'explore'
}
// One designer for search engines. Only what the designer filled in, and a person only when they said so.
function agent(p,origin){
 const does=[...(p.styles||[]),...(p.services||[])]
 return {'@type':p.maker==='person'?'Person':'Organization',name:p.name,...(origin&&{url:origin+publicPath('artist/'+p.artist)}),...(p.bio&&{description:p.bio}),
  ...((p.city||p.country)&&{address:{'@type':'PostalAddress',...(p.city&&{addressLocality:p.city}),...(p.country&&{addressCountry:p.country})}}),...(does.length&&{knowsAbout:does})}
}
function metadata(key,items,people,origin,preview=false,asset){
 const [type,id]=key.split('/')
 const design=items.find(d=>d.id===id)
 const person=people.find(p=>p.artist===id)||items.find(d=>d.artist===id)
 const category=Object.keys(categoryCopy).find(c=>c.toLowerCase()===id)
 let title='STAK — Independent Streetwear & Apparel Designers'
 let description='Discover independent apparel graphic designers on STAK. Explore original graphics and commission custom designs.'
 let list=items,subject,picture,heading='Independent apparel designers',index=true
 const {info,questions}=globalThis.guideData
 if(type==='asset'&&asset){
  heading=asset.name
  title=asset.name+' — '+asset.format+' | STAK Assets'
  description=asset.description
  list=[]
  index=asset.active!==false
  subject={'@type':'CreativeWork',name:heading,creator:{'@type':'Organization',name:asset.creator||'STAK'}}
 }else if(type==='board'&&asset){
  heading=asset.name
  title=heading+' — Moodboard by '+asset.by.name+' | STAK'
  description='A moodboard of '+asset.designs.length+' independent apparel design'+(asset.designs.length===1?'':'s')+', collected on STAK by '+asset.by.name+'.'
  list=asset.designs.map(key=>items.find(d=>d.id===key)).filter(Boolean)
  index=false
 }else if(type==='brief'&&asset){
  heading=asset.title
  title=heading+' — Brief by '+asset.brand+' | STAK'
  const rules=globalThis.briefRules
  description=[rules.budgetText(asset),asset.garments.join(' and '),rules.isOpen(asset)?'apply by '+asset.deadline:rules.statusNames[asset.status]].filter(Boolean).join(', ')+'. '+asset.description.replace(/\s+/g,' ')
  list=[]
  // Closed briefs stay readable for people with the link, and leave the search results.
  index=rules.indexable(asset)
  picture=asset.cover||asset.refs[0]?.image||'/brief-share.webp'
  // A brief asks for a service. It is freelance work without an employer, so it is no JobPosting.
  subject={'@type':'Demand',name:heading,availabilityEnds:asset.deadline,validFrom:new Date(asset.at).toISOString().slice(0,10),itemOffered:{'@type':'Service',name:asset.kind,serviceType:'Apparel graphic design'},
   priceSpecification:{'@type':'PriceSpecification',minPrice:asset.min,maxPrice:asset.max,priceCurrency:'USD'}}
 }else if(type==='briefs'){
  heading='Opportunities for creatives.'
  title='Apparel graphic design briefs and freelance projects | STAK'
  description='Discover paid projects from clothing brands, from t-shirt graphics to full collections. See the budget and the deadline, and apply with your portfolio.'
  list=[]
  picture='/brief-share.webp'
  if(asset?.length)subject={'@type':'ItemList',itemListElement:asset.map((b,i)=>({'@type':'ListItem',position:i+1,name:b.title,url:origin+'/briefs/'+b.slug}))}
 }else if(type==='campaign'&&asset){
  heading=asset.title
  title=heading+' — Campaign by '+asset.brand+' | STAK'
  const names=[...new Set(asset.prints.map(p=>p.name).filter(Boolean))]
  description=(names.length?'Drawn by '+globalThis.campaignRules.listed(names)+' for '+asset.brand+'. ':'')+asset.about.replace(/\s+/g,' ')
  list=[]
  index=asset.state==='live'&&!asset.hidden&&!asset.example&&!asset.out
  picture=asset.photos[0]?.image
  subject={'@type':'CreativeWork',name:heading,creator:{'@type':'Organization',name:asset.brand},datePublished:new Date(asset.at).toISOString().slice(0,10),
   ...(asset.prints.some(p=>p.status==='yes')&&{contributor:[...new Set(asset.prints.filter(p=>p.status==='yes').map(p=>p.name))].map(name=>({'@type':'Organization',name}))})}
 }else if(type==='brand'){
  heading=asset?.name||'Brand'
  title=heading+' — Campaigns and collaborators | STAK'
  description='Discover campaigns, credited designers and open briefs from '+heading+'.'
  index=false
  list=[]
 }else if(type==='campaigns'){
  heading='Campaigns.'
  title='Streetwear campaigns and the designers behind them | STAK'
  description='See what clothing brands made, and who drew it. Every campaign names the designer of each print.'
  list=[]
  if(asset?.length)subject={'@type':'ItemList',itemListElement:asset.map((c,i)=>({'@type':'ListItem',position:i+1,name:c.title,url:origin+'/campaigns/'+c.slug}))}
 }else if(['applicants','post-brief','edit-brief','post-campaign','edit-campaign'].includes(type)){
  heading={applicants:'Applicants','post-brief':'Post a brief','edit-brief':'Edit brief','post-campaign':'Publish a campaign','edit-campaign':'Edit campaign'}[type]
  title=heading+' | STAK'
  index=false
 }else if(type==='assets'){
  heading='STAK Assets'
  title='STAK Assets | Streetwear mockups, graphics and templates'
  description='Explore designer assets and free apparel mockups, transparent textures, vector graphics, color palettes and print templates for your clothing designs.'
  list=[]
 }else if(type==='faq'||type==='about'){
  title=info[type].title
  description=info[type].description
  heading=info[type].heading
  list=[]
 }else if(type==='for-designers'){
  ;({title,description,heading}=globalThis.joinPage.info)
  list=[]
 }else if(type==='photoshoot'){
  title='STAK Photoshoot | T-shirt and hoodie mockups on models'
  heading='STAK Photoshoot'
  description='Preview apparel graphics on models. Choose a pose, garment color and location, then download a matching four-photo campaign.'
  picture='/worn-nova.webp'
  list=[]
  subject={'@type':'SoftwareApplication',name:heading,applicationCategory:'DesignApplication',operatingSystem:'Web'}
 }else if(type==='mockup-studio'){
  ;({title,description,heading}=globalThis.mockupPage.info)
  list=[]
  picture='/mockup-share.webp'
  subject={'@type':'SoftwareApplication',name:heading,applicationCategory:'DesignApplication',operatingSystem:'Any, in a web browser',description,offers:{'@type':'Offer',price:0,priceCurrency:'USD'}}
 }else if(type==='mockups'){
  heading='My projects'
  title='My projects | STAK Design Studio'
  list=[]
  index=false
 }else if(type==='contact'){
  heading='Work with STAK'
  title='Business inquiries & creative partnerships | STAK'
  description='Contact STAK about apparel design commissions, brand collaborations, editorial features and creative partnerships.'
  list=[]
 }else if(type==='designers'){
  heading='Find your next designer.'
  title='Find apparel graphic designers for hire | STAK'
  description='Discover independent apparel graphic designers. Filter by style, garment, service, location and availability, see their work and request a collaboration.'
  list=items.filter((d,i)=>items.findIndex(x=>x.artist===d.artist)===i)
 }else if(type==='category'&&category){
  heading=category
  title='Independent '+category+' designs | STAK'
  description=categoryCopy[category]
  list=items.filter(d=>d.category===category)
  index=list.some(d=>!d.demo)
 }else if(type==='design'&&design){
  heading=design.title
  title=design.title+' by '+design.name+' | STAK'
  description=[design.title+' by '+design.name+'.',design.description||[design.style,design.category,design.collection].filter(Boolean).join(' · ')+'.','Explore the design and meet the designer.'].join(' ')
  index=!design.demo
  list=[design]
  subject={'@type':'VisualArtwork',name:heading,artform:design.category,...(!design.demo&&{copyrightNotice:globalThis.protection.rightsNotice(design),creditText:design.name}),creator:{'@type':'Organization',name:design.name,url:origin+publicPath('artist/'+design.artist)}}
 }else if(type==='artist'&&person){
  heading=person.name
  title=heading+' — Apparel design portfolio | STAK'
  description=person.bio||'Explore '+heading+'’s apparel designs'+(person.city?' from '+person.city:'')+' and discover their collections on STAK.'
  list=items.filter(d=>d.artist===id)
  index=!person.demo&&list.length>0
  subject={...agent(person),sameAs:[person.link,person.social,person.social2,person.social3,person.social4,person.social5].filter(Boolean)}
 }else if(type!=='explore')index=false
 const path=publicPath(type==='brief'&&asset?.slug?'brief/'+asset.slug:type==='campaign'&&asset?.slug?'campaign/'+asset.slug:key),url=origin+path
 const cover=list.find(d=>d.id===d.cover)||list[0]||{image:'4.webp'}
 const image=picture?origin+picture:type==='asset'&&asset?origin+(asset.file?'/'+asset.file:'/api/market?id='+asset.id+'&preview=1'):type==='assets'?origin+'/assets-hero.webp':origin+'/'+cover.image.replace(/^\//,'')
 const kind={asset:'WebPage',artist:'ProfilePage',contact:'ContactPage',design:'WebPage',faq:'FAQPage',about:'AboutPage',photoshoot:'WebPage','mockup-studio':'WebPage'}[type]||'CollectionPage'
 const schema={'@context':'https://schema.org','@type':kind,name:title,description,url,image,isPartOf:{'@type':'WebSite',name:'STAK',url:origin+'/'}}
 if(['brief','campaign'].includes(type)&&asset)schema.author={'@type':'Organization',name:asset.brand}
 if(subject)schema.mainEntity=subject['@type']==='ItemList'?subject:{...subject,image,url}
 else if(list.some(d=>!d.demo))schema.mainEntity={'@type':'ItemList',itemListElement:list.filter(d=>!d.demo).slice(0,40).map((d,i)=>({'@type':'ListItem',position:i+1,...(type==='designers'?{item:{...agent({...d,...people.find(p=>p.artist===d.artist)},origin),image:origin+'/'+d.image.replace(/^\//,'')}}:{url:origin+publicPath('design/'+d.id)})}))}
 const publisher={'@type':'Organization','@id':origin+'/#organization',name:'STAK',url:origin+'/',logo:origin+'/mark.svg'}
 schema.isPartOf.publisher=publisher
 schema.isPartOf['@id']=origin+'/#website'
 if(type==='faq')schema.mainEntity=questions.map(([,q,a],i)=>({'@type':'Question',url:url+'?answer='+globalThis.guideData.answerKeys[i],name:q,acceptedAnswer:{'@type':'Answer',text:a}}))
 if(type==='assets')schema.mainEntity={'@type':'ItemList',itemListElement:globalThis.assetLibrary.resources.map((x,i)=>({'@type':'ListItem',position:i+1,name:x.name,url:origin+'/assets/'+x.file.split('.')[0]}))}
 if(type==='about')schema.mainEntity=publisher
 if(type==='mockup-studio')schema.hasPart={'@type':'FAQPage',mainEntity:globalThis.mockupPage.answers.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
 const crumbs=[]
 if(type!=='explore'&&!path.includes('#')){
  crumbs.push(['STAK','/'])
  if(type==='asset')crumbs.push(['STAK Assets','/assets'])
  if(type==='brief')crumbs.push(['Briefs','/briefs'])
  if(type==='campaign')crumbs.push(['Campaigns','/campaigns'])
  if(type==='artist')crumbs.push(['Designers','/designers'])
  if(type==='design'&&design)crumbs.push([design.category,'/apparel/'+design.category.toLowerCase()])
  crumbs.push([{faq:'FAQ',contact:'Contact',designers:'Designers',briefs:'Briefs',campaigns:'Campaigns'}[type]||heading,path])
  schema.breadcrumb={'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,link],i)=>({'@type':'ListItem',position:i+1,name,item:origin+link}))}
 }
 return {title,heading,description:description.slice(0,170),image,url,schema,list,index:index&&!preview,category,crumbs}
}
function tags(m,escape){
 const fields={description:m.description,robots:m.index?'index,follow,max-image-preview:large':'noindex,follow','og:title':m.title,'og:description':m.description,'og:image':m.image,'og:type':'website','og:site_name':'STAK','og:url':m.url,'og:image:alt':m.heading,'twitter:card':'summary_large_image','twitter:title':m.title,'twitter:description':m.description,'twitter:image':m.image}
 return '<title>'+escape(m.title)+'</title><link rel="canonical" href="'+escape(m.url)+'">'+Object.entries(fields).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+escape(v)+'">').join('')+(m.index?'<script type="application/ld+json">'+JSON.stringify(m.schema).replaceAll('<','\\u003c')+'</script>':'')
}
globalThis.sitePages={publicPath,pageKey,metadata,tags,categoryCopy}
