// What a campaign holds and what it needs before it can be published.
// The server, the browser and the prototype share these rules, and nothing here touches the page.
globalThis.campaignRules=(()=>{
 const B=globalThis.briefRules,{scrub,webAddress,validDay}=B
 const limits={photos:12,prints:12}
 // Longest text per field. The second value says if it may have several lines.
 const texts={brand:[60],brandBio:[240,true],instagram:[31],city:[60],country:[50],title:[80],about:[2000,true],shop:[200],photographer:[100],models:[200],place:[100]}
 const textNames={brand:'the brand name',brandBio:'the brand introduction',instagram:'the Instagram handle',city:'the city',country:'the country',title:'the campaign name',about:'the story',shop:'the shop link',photographer:'the photographer',models:'the models',place:'the place'}
 const sections=['Photos','Story','Credits']
 const statusNames={draft:'Draft',review:'Being checked',back:'Needs a change',live:'Live'}
 // Where a marker sits on its photo, from 0 to 1. Without a click it starts at the chest.
 const spot=(value,start)=>typeof value==='number'&&value>=0&&value<=1?Math.round(value*1000)/1000:start
 // Brings whatever the form sends into one shape. Anything unknown is left out, so an unfinished draft can be kept too.
 function tidy(input={},ownImage=()=>false){
  const next={}
  for(const [key,[max,lines]] of Object.entries(texts))next[key]=[...scrub(input[key],lines)].slice(0,max+1).join('')
  next.released=scrub(input.released).slice(0,10)
  next.brief=typeof input.brief==='string'&&/^[\da-f-]{36}$/.test(input.brief)?input.brief:''
  const seen=new Set()
  next.photos=(Array.isArray(input.photos)?input.photos:[]).filter(p=>p&&ownImage(p.image)&&!seen.has(p.image)&&seen.add(p.image)).slice(0,limits.photos).map(p=>({image:p.image,ai:p.ai===true}))
  const ids=new Set()
  next.prints=(Array.isArray(input.prints)?input.prints:[]).filter(p=>p&&/^[\w-]{1,40}$/.test(p.id)&&!ids.has(p.id)&&ids.add(p.id)).slice(0,limits.prints).map(p=>{
   const design=typeof p.design==='string'&&/^[\w-]{1,40}$/.test(p.design)?p.design:''
   return {id:p.id,design,name:design?'':[...scrub(p.name)].slice(0,60).join(''),photo:seen.has(p.photo)?p.photo:next.photos[0]?.image||'',x:spot(p.x,.5),y:spot(p.y,.42)}
  })
  next.rights=input.rights===true
  next.consent=input.consent===true
  return next
 }
 const named=p=>!!(p.design||p.name)
 // Everything that still stands in the way of publishing, in the order of the form.
 function check(c){
  const problems=[],say=(section,field,text)=>problems.push({section,field,text})
  if(!c.photos.length)say(0,'photos','Add at least one photo.')
  if(!c.brand)say(1,'brand','Enter the brand name.')
  if(!c.title)say(1,'title','Name your campaign.')
  if([...c.about].length<30)say(1,'about',c.about?'Say a little more. Use at least 30 characters.':'Tell the story of the campaign.')
  if(c.instagram&&!/^@?[a-zA-Z0-9._]{1,30}$/.test(c.instagram))say(1,'instagram','Enter an Instagram handle, for example @yourbrand.')
  if(c.shop&&!webAddress(c.shop))say(1,'shop','Enter a valid link, such as brand.com/drop.')
  if(c.released&&!validDay(c.released))say(1,'released','Choose a valid release date, or leave it empty.')
  if(!c.prints.some(named))say(2,'prints','Name at least one designer.')
  else if(!c.prints.every(named))say(2,'prints','Every print needs a designer. Choose one, or remove the print.')
  if(!c.rights)say(2,'rights','Confirm that you may use these photos and designs.')
  if(!c.consent)say(2,'consent','Confirm that everyone in the photos agreed.')
  for(const key of Object.keys(texts))if([...c[key]].length>texts[key][0])say(['photographer','models','place'].includes(key)?2:1,key,'Keep '+textNames[key]+' under '+texts[key][0]+' characters.')
  return problems.sort((a,b)=>a.section-b.section)
 }
 // Readable address, such as petrol-ronin-1a2b3c4d. The last eight characters name the campaign, so a new name keeps old links working.
 const slugOf=c=>(B.slug(c.title||'').replace(/[^a-z0-9-]+/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'')||'campaign')+'-'+c.id.slice(0,8)
 const place=c=>[c.city,c.country].filter(Boolean).join(', ')
 // "Ana, Ben and Cem". The page says "Drawn by" in front of it.
 const listed=names=>names.length<2?names.join(''):names.slice(0,-1).join(', ')+' and '+names.at(-1)
 return {limits,texts,sections,statusNames,tidy,check,named,slugOf,place,listed}
})()
