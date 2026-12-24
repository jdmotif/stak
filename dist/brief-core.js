// What a brief holds, when it is open, and how the opportunities page searches, filters, orders and recommends.
// The server, the browser and the prototype share these rules, and nothing here touches the page.
globalThis.briefRules=(()=>{
 const T=globalThis.talent,day=86400000,{plain,slug}=T
 const kinds=['Custom apparel graphic','Full collection design','Existing artwork licensing','Merchandise design','Brand identity','Logo design','Typography and lettering','Pattern design','Technical apparel graphics','Other']
 // Briefs from before the guided form used these names.
 const oldKinds={'Graphic for a garment':'Custom apparel graphic','Full collection':'Full collection design','Logo or lettering':'Typography and lettering','Pattern or all-over print':'Pattern design','Embroidery or patch':'Technical apparel graphics','Something else':'Other'}
 const lists={
  garments:[...T.garments,'Sportswear','Full collection'],styles:T.styles,skills:T.services,
  outputs:['Front graphics','Back graphics','Sleeve graphics','Full garment graphics','Print-ready artwork','Editable source files','Transparent backgrounds'],
  formats:['PNG','JPEG','PSD','AI','SVG','EPS','PDF','Other'],
  methods:['Screen printing','DTF printing','DTG printing','Embroidery','Sublimation','Cut and sew','Other'],
  usage:['Commercial usage','Exclusive licensing','Non-exclusive licensing','Full ownership transfer','Limited collection usage','Ongoing collaboration','To be discussed']
 }
 const refKinds=['Moodboard','Art direction','Color palette','Brand logo','Garment','Existing collection']
 const limits={styles:5,refs:12,colors:6}
 // Longest text per field. The second value says if it may have several lines.
 const texts={brand:[60],country:[50],city:[60],site:[150],social:[150],intro:[600,true],title:[100],description:[3000,true],audience:[300,true],
  concept:[800,true],inspiration:[800,true],look:[300,true],include:[400,true],avoid:[400,true],deliver:[400,true],dimensions:[200],terms:[600,true]}
 const steps=['Brand','Project','Creative direction','Deliverables','Budget and timeline','Usage and licensing','Review']

 // Plain text only: no control characters, and none that reorder or hide text.
 function scrub(value,lines=false){
  let text=typeof value==='string'?value.normalize('NFC').replace(/\r\n?/g,'\n').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g,''):''
  text=text.replace(lines?/[^\P{Cc}\n]/gu:/\p{Cc}/gu,' ')
  return (lines?text.replace(/\n{3,}/g,'\n\n'):text.replace(/\s+/g,' ')).trim()
 }
 // The address with https, or nothing when it is not a web address.
 function webAddress(value){
  try{
   const url=new URL(/^[a-z][a-z\d+.-]*:/i.test(value)?value:'https://'+value)
   return url.protocol==='https:'&&!url.username&&!url.password&&/\.[a-z]{2,}$/i.test(url.hostname)?url.href:''
  }catch{return ''}
 }
 const validDay=value=>{
  const at=/^\d{4}-\d\d-\d\d$/.test(value)?Date.parse(value+'T00:00:00Z'):NaN
  return !Number.isNaN(at)&&new Date(at).toISOString().slice(0,10)===value
 }
 const whole=value=>/^\d{1,7}$/.test(String(value??'').trim())?Number(value):null
 // Brings whatever the form sends into one shape. Anything unknown is left out, so a half-finished draft can be kept too.
 function tidy(input={},ownImage=()=>false){
  const next={}
  for(const [key,[max,lines]] of Object.entries(texts))next[key]=[...scrub(input[key],lines)].slice(0,max+1).join('')
  for(const [key,known] of Object.entries(lists))next[key]=Array.isArray(input[key])?known.filter(v=>input[key].includes(v)):[]
  next.kind=kinds.includes(input.kind)?input.kind:''
  next.count=whole(input.count)
  next.revisions=whole(input.revisions)
  next.fixed=input.fixed===true
  next.negotiable=input.negotiable===true
  next.remote=input.remote!==false
  // What was typed stays as it is when it is no amount, so the check can say so.
  for(const key of ['min','max'])next[key]=whole(input[key])??scrub(String(input[key]??'')).slice(0,20)
  if(next.fixed)next.max=next.min
  for(const key of ['deadline','starts','delivery'])next[key]=scrub(input[key]).slice(0,10)
  next.colors=[...new Set((Array.isArray(input.colors)?input.colors:[]).filter(c=>/^#[\da-f]{6}$/i.test(c)).map(c=>c.toLowerCase()))].slice(0,limits.colors)
  for(const key of ['cover','logo'])next[key]=input[key]&&ownImage(input[key])?input[key]:''
  next.refs=(Array.isArray(input.refs)?input.refs:[]).filter(r=>r&&ownImage(r.image)).slice(0,limits.refs).map(r=>({image:r.image,kind:refKinds.includes(r.kind)?r.kind:refKinds[0],note:scrub(r.note).slice(0,80)}))
  return next
 }
 const textNames={brand:'the brand name',intro:'the introduction',title:'the title',description:'the description',audience:'the target audience',concept:'the collection concept',inspiration:'the inspiration',look:'the desired aesthetic',include:'the elements to include',avoid:'the elements to avoid',deliver:'the deliverables',dimensions:'the dimensions',terms:'the notes'}
 // Everything that still stands in the way of publishing, in the order of the form. "ended" is a brief that takes no applications anymore.
 function check(b,{now=Date.now(),ended=false}={}){
  const problems=[],say=(step,field,text)=>problems.push({step,field,text}),long=(step,field)=>{if([...b[field]].length>texts[field][0])say(step,field,'Keep '+(textNames[field]||'this')+' under '+texts[field][0]+' characters.')}
  if(!b.brand)say(0,'brand','Enter the brand name.')
  if(b.site&&!webAddress(b.site))say(0,'site','Enter a valid website, such as brand.com.')
  if(b.social&&!webAddress(b.social))say(0,'social','Enter a link, such as instagram.com/yourbrand.')
  for(const key of ['brand','country','city','site','social','intro'])long(0,key)
  if(!b.title)say(1,'title','Enter a project title.')
  if([...b.description].length<30)say(1,'description',b.description?'Say a little more about the project. Use at least 30 characters.':'Describe the project.')
  if(!b.kind)say(1,'kind','Choose a project type.')
  if(!b.garments.length)say(1,'garments','Choose at least one apparel category.')
  if(!(b.count>=1&&b.count<=200))say(1,'count','Enter how many designs you need, from 1 to 200.')
  for(const key of ['title','description','audience'])long(1,key)
  if(!b.styles.length)say(2,'styles','Choose at least one creative style.')
  if(b.styles.length>limits.styles)say(2,'styles','Choose up to '+limits.styles+' creative styles.')
  for(const key of ['concept','inspiration','look','include','avoid'])long(2,key)
  if(!b.outputs.length)say(3,'outputs','Choose at least one deliverable.')
  if(b.revisions!==null&&b.revisions>20)say(3,'revisions','Enter up to 20 revision rounds.')
  for(const key of ['deliver','dimensions'])long(3,key)
  // STAK has no unpaid briefs, so there is always an amount.
  if(typeof b.min!=='number'||b.min<1)say(4,'min','Enter the '+(b.fixed?'':'minimum ')+'budget in whole US dollars.')
  if(!b.fixed&&(typeof b.max!=='number'||b.max<1))say(4,'max','Enter the maximum budget in whole US dollars.')
  else if(typeof b.min==='number'&&b.max<b.min)say(4,'max','The maximum budget has to be at least the minimum.')
  const today=dayOf(now),next=(value,n)=>validDay(value)?dayOf(Date.parse(value+'T12:00:00Z')+n*day):''
  if(!validDay(b.deadline))say(4,'deadline','Choose an application deadline.')
  else if(!ended&&next(b.deadline,1)<today)say(4,'deadline','Choose an application deadline in the future.')
  else if(!ended&&b.deadline>next(today,366))say(4,'deadline','Choose an application deadline within a year.')
  if(b.starts&&!validDay(b.starts))say(4,'starts','Choose a valid start date, or leave it empty.')
  if(!validDay(b.delivery))say(4,'delivery','Choose the final delivery deadline.')
  else if(validDay(b.deadline)&&b.delivery<=b.deadline)say(4,'delivery','Final delivery has to come after the application deadline.')
  else if(b.delivery>next(today,1100))say(4,'delivery','Choose a delivery deadline within three years.')
  else if(validDay(b.starts)&&b.delivery<b.starts)say(4,'delivery','Final delivery has to come after the project starts.')
  if(!b.usage.length)say(5,'usage','Choose how you expect to use the artwork.')
  else if(b.usage.includes('Non-exclusive licensing')&&(b.usage.includes('Exclusive licensing')||b.usage.includes('Full ownership transfer')))say(5,'usage','Non-exclusive licensing can’t go together with an exclusive license or full ownership.')
  long(5,'terms')
  return problems
 }

 // One shape for every brief, whatever version of the form it came from. Rows in the database are never rewritten for this.
 function modern({budget,closed,...b}){
  const next={state:closed?'closed':'open',min:budget||0,max:budget||0,remote:true,country:'',city:'',social:'',intro:'',audience:'',concept:'',inspiration:'',look:'',include:'',avoid:'',deliver:'',dimensions:'',terms:'',
   count:null,revisions:null,fixed:budget!==undefined,negotiable:false,starts:'',delivery:'',cover:'',logo:'',colors:[],refs:[],...Object.fromEntries(Object.keys(lists).map(k=>[k,[]])),...b}
  next.kind=oldKinds[b.kind]||b.kind||''
  next.site=b.site||''
  return next
 }

 // Days are calendar days for whoever looks. A brief takes applications until its deadline day has ended everywhere on earth.
 function dayOf(at){const d=new Date(at);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 const closesAt=b=>Date.parse(b.deadline+'T00:00:00Z')+1.5*day
 const daysLeft=(b,now=Date.now())=>Math.round((Date.parse(b.deadline+'T00:00:00Z')-Date.parse(dayOf(now)+'T00:00:00Z'))/day)
 const soonDays=3,newDays=3,weekDays=7
 const statusNames={draft:'Draft',new:'New',closing:'Closing soon',open:'Open',review:'In review',selected:'Designer selected',closed:'Closed',expired:'Expired'}
 function statusOf(b,now=Date.now()){
  if(b.state!=='open')return b.state
  if(closesAt(b)<=now)return 'expired'
  return daysLeft(b,now)<=soonDays?'closing':now-b.at<newDays*day?'new':'open'
 }
 const isOpen=(b,now)=>['new','closing','open'].includes(statusOf(b,now))
 function timeLeft(b,now=Date.now()){
  const left=closesAt(b)-now,days=daysLeft(b,now)
  if(left<=0)return 'Applications closed'
  if(days<=0)return left<12*3600000?Math.max(1,Math.floor(left/3600000))+(left<7200000?' hour':' hours')+' left':'Closes today'
  return days+(days===1?' day':' days')+' left'
 }
 const usd=n=>'$'+Number(n).toLocaleString('en-US')
 const budgetText=b=>!b.max?'':b.min===b.max?usd(b.min):usd(b.min)+' – '+usd(b.max)
 // Readable address, such as motorsport-summer-collection-1a2b3c4d. The last eight characters name the brief, so a new title keeps old links working.
 const slugOf=b=>(slug(b.title||'').replace(/[^a-z0-9-]+/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'')||'brief')+'-'+b.id.slice(0,8)
 const place=b=>[b.city,b.country].filter(Boolean).join(', ')

 const find=b=>[[b.title,10],[b.brand,8],[b.styles.join(' '),5],[b.garments.join(' '),5],[b.kind,4],[b.skills.join(' '),3],[[...b.outputs,...b.formats,b.deliver].join(' '),3],[b.methods.join(' '),3],[place(b)+(b.remote?' remote':''),3],
  [[b.description,b.intro,b.audience,b.concept,b.inspiration,b.look,b.include].join(' '),1]].map(([text,weight])=>[plain(text),weight])
 const relevance=(b,q)=>T.relevance({find:find(b)},q)

 // Filters. Several choices in one group widen the results, except where "every" is set.
 const ranges=[['Under $100',0,100],['$100 – $250',100,250],['$250 – $500',250,500],['$500 – $1,000',500,1000],['$1,000 – $2,500',1000,2500],['$2,500+',2500,Infinity]]
 const inRange=(b,from,to)=>b.min<to&&(b.max>from||b.min===b.max&&b.min>=from)
 const posted=[['Last 24 hours',1],['Last 7 days',7],['Last 30 days',30]],due=[['Within 24 hours',1],['Within 3 days',3],['Within 7 days',7],['Within 30 days',30]]
 const groups={
  budget:{name:'Budget',of:b=>[...ranges.filter(([,from,to])=>inRange(b,from,to)).map(([name])=>name),...(b.negotiable?['Negotiable']:[])],order:[...ranges.map(r=>r[0]),'Negotiable'],always:true},
  kind:{name:'Project type',of:b=>[b.kind],order:kinds},
  garment:{name:'Apparel',of:b=>b.garments,order:lists.garments},
  style:{name:'Creative style',of:b=>b.styles,order:lists.styles},
  posted:{name:'Date posted',of:(b,now)=>posted.filter(([,n])=>now-b.at<n*day).map(([name])=>name),order:posted.map(p=>p[0]),always:true,one:true},
  due:{name:'Application deadline',of:(b,now)=>due.filter(([,n])=>daysLeft(b,now)<=n).map(([name])=>name),order:due.map(p=>p[0]),always:true,one:true},
  country:{name:'Location',of:b=>b.country?[b.country]:[]},
  format:{name:'File formats',of:b=>b.formats,order:lists.formats},
  method:{name:'Printing methods',of:b=>b.methods,order:lists.methods},
  more:{name:'More',of:b=>[b.remote&&'Remote',b.usage.includes('Exclusive licensing')&&'Exclusive licensing',b.usage.includes('Ongoing collaboration')&&'Long-term collaboration'].filter(Boolean),order:['Remote','Exclusive licensing','Long-term collaboration'],every:true}
 }
 const tabs={all:'All Briefs',foryou:'For You',recent:'Recently Posted',closing:'Closing Soon',saved:'Saved Briefs',applied:'My Applications',mine:'My Briefs'}
 const sorts={recommended:'Recommended',recent:'Most recent',high:'Highest budget',low:'Lowest budget',closing:'Closing soon',relevant:'Most relevant'}
 const blank=()=>({q:'',tab:'all',sort:'recommended',from:null,to:null,picks:Object.fromEntries(Object.keys(groups).map(k=>[k,[]]))})
 // The filters as the part of an address after the question mark, and back.
 function read(search){
  const params=new URLSearchParams(search),state=blank()
  state.q=(params.get('q')||'').slice(0,100)
  if(Object.hasOwn(tabs,params.get('tab')||''))state.tab=params.get('tab')
  if(Object.hasOwn(sorts,params.get('sort')||''))state.sort=params.get('sort')
  for(const key of ['from','to'])state[key]=whole(params.get(key)??'')
  for(const key of Object.keys(groups))state.picks[key]=[...new Set((params.get(key)||'').split(',').map(slug).filter(Boolean))].slice(0,groups[key].one?1:20)
  return state
 }
 function write({q,tab,sort,from,to,picks}){
  const params=[]
  if(plain(q))params.push('q='+encodeURIComponent(q.trim()))
  if(tab!=='all')params.push('tab='+tab)
  for(const [key,value] of [['from',from],['to',to]])if(value!==null)params.push(key+'='+value)
  for(const key of Object.keys(groups))if(picks[key].length)params.push(key+'='+picks[key].map(encodeURIComponent).join(','))
  if(sort!=='recommended')params.push('sort='+sort)
  return params.length?'?'+params.join('&'):''
 }
 const active=({q,from,to,picks})=>!!plain(q)||from!==null||to!==null||Object.values(picks).some(list=>list.length)
 function fits(b,state,now,except){
  // A range typed by hand works next to the ready-made ranges.
  if(except!=='budget'&&(state.from!==null&&b.max<state.from||state.to!==null&&b.min>state.to))return false
  return Object.entries(groups).every(([key,{of,every}])=>{
   if(key===except||!state.picks[key].length)return true
   const own=of(b,now).map(slug)
   return state.picks[key][every?'every':'some'](value=>own.includes(value))
  })
 }
 const inTab=(b,tab,now)=>tab==='recent'?now-b.at<weekDays*day:tab==='closing'?daysLeft(b,now)<=soonDays:true
 // How much of a brief a brand filled in, between 0 and 1.
 const complete=b=>[b.cover||b.refs.length,b.logo||b.site,b.intro,[...b.description].length>200,b.deliver||b.formats.length,b.methods.length,b.audience||b.look,b.terms||b.usage.length].filter(Boolean).length/8
 // Recommended weighs newness, a complete brief and time left to apply. "worth" adds how well it fits the designer who looks.
 const merit=(b,now,worth=0)=>.35*2**(-Math.max(0,now-b.at)/(10*day))+.35*complete(b)+.1*Math.min(1,Math.max(0,daysLeft(b,now))/7)+.2*Math.min(1,worth/8)
 function browse(all,state,{now=Date.now(),match=()=>({score:0})}={}){
  const words=plain(state.q)
  const list=all.filter(b=>inTab(b,state.tab,now)&&fits(b,state,now)&&(!words||relevance(b,state.q)>0)&&(state.tab!=='foryou'||match(b).score>0))
  const points=new Map(list.map(b=>[b,state.tab==='foryou'?match(b).score:words?relevance(b,state.q)/5+merit(b,now):merit(b,now,match(b).score)]))
  const best=list.sort((a,b)=>points.get(b)-points.get(a)||b.at-a.at)
  const sort=state.sort!=='recommended'?state.sort:{recent:'recent',closing:'closing'}[state.tab]
  const by={recent:b=>-b.at,high:b=>-b.max,low:b=>b.min,closing:b=>closesAt(b),relevant:b=>words?-relevance(b,state.q):0}[sort]
  return by?best.sort((a,b)=>by(a)-by(b)):best
 }
 // What each group offers, with how many briefs a choice would show next to the other filters.
 function options(all,state,now=Date.now()){
  const words=plain(state.q),result={}
  const pool=all.filter(b=>inTab(b,state.tab,now)&&(!words||relevance(b,state.q)>0))
  for(const [key,{of,order,always}] of Object.entries(groups)){
   const found=new Map(always?order.map(name=>[slug(name),{value:slug(name),name,count:0}]):[])
   for(const b of all)for(const name of of(b,now))if(!found.has(slug(name)))found.set(slug(name),{value:slug(name),name,count:0})
   for(const b of pool)if(fits(b,state,now,key))for(const name of of(b,now))found.get(slug(name)).count++
   const at=name=>order?order.indexOf(name):0
   const rows=[...found.values()].sort((a,b)=>at(a.name)-at(b.name)||a.name.localeCompare(b.name))
   if(rows.length)result[key]=rows
  }
  return result
 }

 // Recommendations are plain rules with a reason for each, the same for every designer. How known someone is plays no part.
 // taste: what the designer chose, what their designs show, and what they saved or applied to.
 const garmentWord={'T-Shirts':'T-shirt',Hoodies:'hoodie',Sweatshirts:'sweatshirt',Jeans:'denim',Sweatpants:'sweatpants',Shorts:'shorts',Tracksuits:'tracksuit',Headwear:'headwear',Accessories:'accessory',Sportswear:'sportswear'}
 const kindSkill={'Custom apparel graphic':'Custom graphic design','Full collection design':'Full collection design','Existing artwork licensing':'Existing artwork licensing','Merchandise design':'Merchandise design','Brand identity':'Brand identity','Logo design':'Brand identity','Typography and lettering':'Typography and lettering','Technical apparel graphics':'Technical apparel graphics'}
 const skillsOf=b=>[...new Set([...b.skills,kindSkill[b.kind]].filter(Boolean))]
 function match(b,taste){
  const reasons=[],shared=(a=[],c=[])=>a.filter(v=>v!=='Other'&&c.includes(v))
  let score=0
  if(taste.least&&b.max<taste.least&&!b.negotiable)return {score:0,reasons}
  const chosen=shared(b.styles,taste.specialties),shown=shared(b.styles,taste.styles).filter(v=>!chosen.includes(v)),worn=shared(b.garments,taste.garments),able=shared(skillsOf(b),taste.services)
  if(chosen.length){score+=3*chosen.length;reasons.push('Matches your '+chosen[0]+' specialty')}
  if(shown.length){score+=2*shown.length;reasons.push('Matches your '+shown[0].toLowerCase()+' portfolio')}
  if(taste.kinds?.includes(b.kind)){score+=2;reasons.push('A project type you look for')}
  if(able.length){score+=2;reasons.push('Needs '+able[0].toLowerCase()+', which you offer')}
  if(worn.length){score+=1.5;reasons.push('Looking for '+(garmentWord[worn[0]]||worn[0].toLowerCase())+' graphics')}
  const like=(list=[])=>list.some(o=>o.id!==b.id&&shared(b.styles,o.styles).length&&(o.kind===b.kind||shared(b.garments,o.garments).length))
  // On their own, these only say that something else was similar, so they come after the profile.
  if(like(taste.saved)){score+=1.5;reasons.push('Similar to projects you saved')}
  if(like(taste.applied)){score+=1;reasons.push('Similar to projects you applied to')}
  if(score&&taste.asked&&inRange(b,taste.asked*.7,taste.asked*1.6)){score+=1;reasons.push('In the budget range you usually propose')}
  return {score,reasons}
 }
 // Open briefs like this one, for the end of a brief page.
 function related(b,all,{now=Date.now(),match:fit=()=>({score:0})}={}){
  const shared=(x,y)=>x.filter(v=>v!=='Other'&&y.includes(v)).length
  return all.filter(o=>o.id!==b.id).map(o=>[o,3*shared(b.styles,o.styles)+2*shared(b.garments,o.garments)+2*shared(skillsOf(b),skillsOf(o))+Number(o.kind===b.kind)+Number(inRange(o,b.min*.7,b.max*1.4+1))+Math.min(2,fit(o).score/4)])
   .filter(([,n])=>n>2).sort((x,y)=>y[1]-x[1]||merit(y[0],now)-merit(x[0],now)).slice(0,3).map(([o])=>o)
 }
 // Featured shows real, complete briefs with a picture and time left. An admin's picks come first. No one can pay for a place.
 function featured(all,now=Date.now()){
  const fit=all.filter(b=>isOpen(b,now)&&(b.cover||b.refs.length)&&(b.featured||daysLeft(b,now)>=4&&complete(b)>=.6))
  const list=fit.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)||merit(b,now)-merit(a,now)).slice(0,3)
  return all.length>=4&&list.length>=2?list:[]
 }
 const closing=(all,now=Date.now())=>all.length>=4?all.filter(b=>isOpen(b,now)&&daysLeft(b,now)<=soonDays).sort((a,b)=>closesAt(a)-closesAt(b)).slice(0,4):[]
 // Search engines get a page only while it is open and says enough to stand on its own.
 const indexable=(b,now)=>isOpen(b,now)&&!b.hidden&&!b.example&&[...b.description].length>=120

 const jobStates={submitted:'Submitted',review:'Under review',shortlisted:'Shortlisted',contacted:'Contacted',accepted:'Accepted',declined:'Declined',withdrawn:'Withdrawn',over:'Project closed'}
 return {kinds,lists,refKinds,limits,texts,steps,scrub,webAddress,validDay,tidy,check,modern,dayOf,closesAt,daysLeft,statusNames,statusOf,isOpen,timeLeft,usd,budgetText,slugOf,place,relevance,groups,tabs,sorts,blank,read,write,active,browse,options,match,related,featured,closing,complete,indexable,skillsOf,jobStates,weekDays,soonDays,day,slug,plain}
})()
