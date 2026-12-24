// What designers do, and how the directory searches, filters and orders them.
// The server, the browser and the prototype share these rules, and nothing here touches the page.
globalThis.talent=(()=>{
 const styles=['Streetwear','Vintage','Gothic','Motorsport','Y2K','Minimalist','Japanese','Illustration','Typography','Abstract','Tribal','Luxury','Sportswear','Grunge','Experimental','Other']
 const garments=['T-Shirts','Hoodies','Sweatshirts','Jeans','Sweatpants','Shorts','Tracksuits','Headwear','Accessories']
 const services=['Custom graphic design','Existing artwork licensing','Full collection design','Brand identity','Typography and lettering','Merchandise design','Technical apparel graphics','Print-ready artwork']
 const makers={person:'One person',studio:'A studio or label'}
 // How many a designer can choose. A card shows three specialties, so more than five would say nothing.
 const limits={styles:5,garments:9,services:8,featured:4}
 const flags=['remote','commissions','collabs']
 const day=86400000,newFor=60*day

 // Lower case without accents or punctuation, so São Paulo is found as sao paulo and T-shirt as tee.
 const plain=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/\b(?:t[- ]?shirts?|tees?)\b/g,'tshirt').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const slug=value=>plain(value).replaceAll(' ','-')
 // Uploads say Minimal, the directory says Minimalist.
 const styleName=value=>value==='Minimal'?'Minimalist':value
 const nations={us:'USA','united states':'USA','united states of america':'USA',america:'USA','u s a':'USA',usa:'USA',gb:'UK',uk:'UK','united kingdom':'UK','great britain':'UK'}
 const countryName=value=>nations[plain(value)]||String(value||'').trim()
 const most=values=>{
  const count=new Map()
  for(const value of values)if(value)count.set(value,(count.get(value)||0)+1)
  return [...count].sort((a,b)=>b[1]-a[1]).map(([value])=>value)
 }
 const unique=list=>[...new Set(list)]

 // One record per designer with at least one design. What the designer chose leads, and their published work fills the rest.
 function records({profiles=[],designs=[],stats={},isSample=d=>!!d.demo,stateOf,addressOf=()=>''}){
  const people=new Map()
  for(const p of profiles)people.set(p.artist,{from:p,works:[]})
  for(const d of designs){
   if(!people.has(d.artist))people.set(d.artist,{from:d,works:[]})
   people.get(d.artist).works.push(d)
  }
  return [...people.values()].filter(({works})=>works.length).map(({from:p,works})=>{
   const at=id=>works.find(d=>d.id===id),s=stats[p.artist]||{},sample=isSample(works[0])
   const country=countryName(p.country),last=String(p.city||'').split(',').at(-1)
   const city=String(p.city||'').includes(',')&&countryName(last)===country?p.city.slice(0,p.city.lastIndexOf(',')).trim():String(p.city||'').trim()
   const shown=most(works.map(d=>styleName(d.style)).filter(v=>v!=='Other')),worn=most(works.map(d=>d.category))
   const chosen=(p.styles||[]).slice(0,limits.styles)
   const record={artist:p.artist,name:p.name,address:p.address||addressOf(p.artist),bio:p.bio||'',city,country,place:[city,country].filter(Boolean).join(', '),
    picture:p.picture||'',verified:!!p.verified,maker:p.maker||'',mine:!!p.mine,sample,state:stateOf(p),from:p,
    works:unique([...(p.featured||[]).map(at),at(p.cover),...works].filter(Boolean)),
    tags:unique(chosen.length?chosen:shown).slice(0,3),
    style:unique([...chosen,...shown,...(works.some(d=>d.style==='Other')?['Other']:[])]),garment:unique([...(p.garments||[]),...worn]),service:p.services||[],
    remote:!!p.remote,commissions:!!p.commissions,collabs:!!p.collabs,free:!!s.free,
    followers:s.followers||0,saves:s.saves||0,trend:s.trend||0,seen:s.seen||0,watch:!!s.watch,
    joined:s.joined||0,uploaded:s.uploaded||0,active:s.active||0}
   record.complete=[record.bio,record.city||record.country,record.picture,chosen.length,record.service.length,record.state,works.length>2].filter(Boolean).length/7
   record.find=[[record.name,10],[record.address,7],[record.style.join(' '),5],[record.garment.join(' '),4],[record.place+(record.remote?' remote worldwide':''),4],[record.service.join(' '),4],
    [works.map(d=>[d.title,d.collection].join(' ')).join(' '),2],[record.bio+' '+works.map(d=>d.description||'').join(' '),1]].map(([text,weight])=>[plain(text),weight])
   return record
  })
 }
 // Every word has to appear somewhere. The better the place, the higher the score. 0 means no match.
 function relevance(record,query){
  let score=0
  for(const word of plain(query).split(' ').filter(Boolean)){
   let best=0
   for(const [text,weight] of record.find){
    const at=(' '+text).indexOf(' '+word)
    if(at>=0)best=Math.max(best,weight*(at===0?1.5:1))
    else if(text.includes(word))best=Math.max(best,weight/2)
   }
   if(!best)return 0
   score+=best
  }
  return score
 }

 // Groups people can filter by. Values are matched by their slug, which is also what the address of the page shows.
 const groups={
  style:{name:'Creative style',of:r=>r.style,order:styles},
  garment:{name:'Apparel',of:r=>r.garment,order:garments},
  service:{name:'Services',of:r=>r.service,order:services},
  open:{name:'Availability',of:r=>r.state==='open'?['Available for work']:r.state==='limited'?['Limited availability']:[],order:['Available for work','Limited availability']},
  country:{name:'Country',of:r=>r.country?[r.country]:[]},
  city:{name:'City',of:r=>r.city?[r.city]:[]},
  more:{name:'More',of:r=>[r.remote&&'Works remotely',r.commissions&&'Accepting commissions',r.collabs&&'Open to collaborations',r.free&&'Offers free assets'].filter(Boolean),
   order:['Works remotely','Accepting commissions','Open to collaborations','Offers free assets'],every:true}
 }
 const tabs={all:'All Designers',trending:'Trending',available:'Available Now',new:'New Talent',following:'Following'}
 const sorts={recommended:'Recommended',followed:'Most followed',saved:'Most saved',active:'Recently active',joined:'Recently joined',published:'Most published designs'}
 const blank=()=>({q:'',tab:'all',sort:'recommended',picks:Object.fromEntries(Object.keys(groups).map(k=>[k,[]]))})
 // The filters as the part of an address after the question mark, and back.
 function read(search){
  const params=new URLSearchParams(search),state=blank()
  state.q=(params.get('q')||'').slice(0,100)
  if(Object.hasOwn(tabs,params.get('tab')||''))state.tab=params.get('tab')
  if(Object.hasOwn(sorts,params.get('sort')||''))state.sort=params.get('sort')
  for(const key of Object.keys(groups))state.picks[key]=unique((params.get(key)||'').split(',').map(slug).filter(Boolean)).slice(0,20)
  return state
 }
 function write({q,tab,sort,picks}){
  const params=[]
  if(plain(q))params.push('q='+encodeURIComponent(q.trim()))
  if(tab!=='all')params.push('tab='+tab)
  for(const key of Object.keys(groups))if(picks[key].length)params.push(key+'='+picks[key].map(encodeURIComponent).join(','))
  if(sort!=='recommended')params.push('sort='+sort)
  return params.length?'?'+params.join('&'):''
 }
 const active=({q,picks})=>!!plain(q)||Object.values(picks).some(list=>list.length)
 function fits(record,picks,except){
  return Object.entries(groups).every(([key,{of,every}])=>{
   if(key===except||!picks[key].length)return true
   const own=of(record).map(slug)
   return picks[key][every?'every':'some'](value=>own.includes(value))
  })
 }
 const inTab=(r,tab,{following,now})=>tab==='trending'?r.trend>0:tab==='available'?['open','limited'].includes(r.state):tab==='new'?!r.sample&&now-r.joined<newFor:tab==='following'?following.has(r.artist):true

 // Recommended. Every part is between 0 and 1, and the weights add up to 1 without the search.
 // Engagement counts for less than being active and reachable, so well-known names can't hold the top by being well known.
 const weights={active:.22,open:.2,engaged:.14,fresh:.16,complete:.16,turn:.12}
 const fade=(at,now,half)=>at?2**(-Math.max(0,now-at)/half):0
 function turn(artist,now){
  // A steady number between 0 and 1 that changes for everyone each day.
  let n=Math.floor(now/day)
  for(const c of String(artist))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0
  return n/4294967296
 }
 function merit(r,now){
  const parts={active:fade(r.uploaded,now,45*day),open:{open:1,limited:.7,closed:0}[r.state]??.35,engaged:r.trend*.6+r.saves*.4,
   fresh:Math.max(1-r.seen,fade(r.joined,now,30*day)),complete:r.complete,turn:turn(r.artist,now)}
  return Object.entries(weights).reduce((sum,[key,weight])=>sum+weight*parts[key],0)
 }
 const emerging=(r,now)=>now-r.joined<newFor||r.seen<.34
 // At least one of every four places goes to someone new or rarely seen, as long as there are any.
 function share(list,now){
  const rest=[...list],out=[]
  while(rest.length){
   const due=out.length%4===3&&!out.slice(-3).some(r=>emerging(r,now)),at=due?rest.findIndex(r=>emerging(r,now)):0
   out.push(...rest.splice(Math.max(0,at),1))
  }
  return out
 }
 function order(list,{q='',sort='recommended',tab='all'},now){
  const searched=!!plain(q),worth=new Map(list.map(r=>[r,merit(r,now)+(searched?relevance(r,q)/5:0)]))
  const by={followed:r=>r.followers,saved:r=>r.saves,active:r=>r.active,joined:r=>r.joined,published:r=>r.works.length}[sort]||
   {trending:r=>r.trend,available:r=>Number(r.state==='open'),new:r=>r.joined}[tab]
  const best=[...list].sort((a,b)=>worth.get(b)-worth.get(a)||a.name.localeCompare(b.name))
  const fair=searched||by?best:share(best,now)
  return by?fair.sort((a,b)=>by(b)-by(a)):fair
 }
 // Whether a ranking has anything to go on yet.
 const ranked=(list,sort)=>!['followed','saved'].includes(sort)||list.some(r=>sort==='followed'?r.followers:r.saves)
 function browse(all,state,{following=new Set(),now=Date.now()}={}){
  const context={following,now},words=plain(state.q)
  return order(all.filter(r=>inTab(r,state.tab,context)&&fits(r,state.picks)&&(!words||relevance(r,state.q)>0)),state,now)
 }
 // What each group offers, with how many designers a choice would show next to the other filters.
 // A choice that no designer has is left out, and so is a group without choices.
 function options(all,state,{following=new Set(),now=Date.now()}={}){
  const words=plain(state.q),result={}
  for(const [key,{of,order:known}] of Object.entries(groups)){
   // Cities only make sense inside the chosen countries.
   const pool=key==='city'&&state.picks.country.length?all.filter(r=>state.picks.country.includes(slug(r.country))):all
   const found=new Map()
   for(const r of pool)for(const name of of(r)){
    const value=slug(name),row=found.get(value)||{value,name,count:0}
    if(inTab(r,state.tab,{following,now})&&fits(r,state.picks,key)&&(!words||relevance(r,state.q)>0))row.count++
    found.set(value,row)
   }
   const place=name=>known?known.indexOf(name):0
   const rows=[...found.values()].sort((a,b)=>place(a.name)-place(b.name)||a.name.localeCompare(b.name))
   if(rows.length)result[key]=rows
  }
  return result
 }
 // Suggestions while typing. Choosing one adds a filter, or opens the designer.
 function suggest(all,query){
  const word=plain(query)
  if(word.length<2)return []
  const starts=name=>(' '+plain(name)).includes(' '+word),rows=[]
  for(const key of ['style','garment','service','country','city']){
   const names=unique(all.flatMap(groups[key].of)).filter(starts)
   rows.push(...names.slice(0,2).map(name=>({kind:key,label:groups[key].name,name,value:slug(name)})))
  }
  const people=all.filter(r=>starts(r.name)||plain(r.address).startsWith(word)).sort((a,b)=>Number(a.sample)-Number(b.sample))
  return [...people.slice(0,3).map(r=>({kind:'designer',label:r.sample?'Sample designer':'Designer',name:r.name,value:r.artist})),...rows].slice(0,7)
 }
 // Designers to watch: whoever an admin picked, then a weekly turn that alternates new and established designers.
 function watch(all,now=Date.now(),{size=3,samples=false}={}){
  const fit=all.filter(r=>samples?r.works.length>2&&r.bio:!r.sample&&r.works.length>2&&r.bio&&r.state!=='closed')
  const week=Math.floor(now/(7*day))*7*day,turnOf=list=>list.sort((a,b)=>turn(b.artist,week)-turn(a.artist,week))
  const picked=turnOf(fit.filter(r=>r.watch)),rest=fit.filter(r=>!r.watch)
  const fresh=turnOf(rest.filter(r=>emerging(r,now))),known=turnOf(rest.filter(r=>!emerging(r,now))),mixed=[]
  while(fresh.length||known.length)mixed.push(...fresh.splice(0,1),...known.splice(0,1))
  const list=[...picked,...mixed].slice(0,size)
  return list.length===size?list:[]
 }

 // Checks what a designer sends for their card. Answers with the clean fields or a problem.
 function settings(input,old={},own=()=>false){
  const next={}
  for(const [key,known] of Object.entries({styles,garments,services,featured:null})){
   const value=input[key]===undefined?old?.[key]||[]:input[key]
   if(!Array.isArray(value)||value.length>limits[key]||new Set(value).size!==value.length)return {problem:key==='featured'?'Choose up to '+limits.featured+' designs for your card.':'Choose up to '+limits[key]+' '+{styles:'specialties',garments:'kinds of apparel',services:'services'}[key]+'.'}
   if(input[key]!==undefined&&!value.every(v=>known?known.includes(v):own(v)))return {problem:known?'Choose from the list.':'Choose your own designs for your card.'}
   // A design that was removed since then just leaves the card.
   next[key]=known?value:value.filter(own)
  }
  for(const key of flags){
   const value=input[key]===undefined?!!old?.[key]:input[key]
   if(typeof value!=='boolean')return {problem:'Choose yes or no.'}
   next[key]=value
  }
  next.maker=input.maker===undefined?old?.maker||'':input.maker
  if(next.maker&&!Object.hasOwn(makers,next.maker))return {problem:'Choose from the list.'}
  return {next}
 }
 const settingKeys=['styles','garments','services','featured',...flags,'maker']
 return {styles,garments,services,makers,limits,flags,settingKeys,settings,plain,slug,styleName,records,relevance,groups,tabs,sorts,blank,read,write,active,browse,options,ranked,suggest,watch,merit,emerging,share,order,day}
})()
