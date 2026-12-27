// The prototype's own social data, in memory. It starts with no activity: every like, comment, save and request is one the person makes.
const demoSocial=(()=>{
 const ownerOf=d=>d.mine||d.artist===demoProfile.artist?'designer':'label-'+d.artist
 const directory={
  design:id=>{const d=designById(id);return d&&{...d,owner:ownerOf(d)}},
  person(owner){
   if(owner==='designer')return demoProfile
   const n=/^label-(\d)$/.exec(owner)?.[1],[city,country]=n?labels[n][1].split(', '):[]
   return n?{artist:n,name:labels[n][0],city,country}:demoBriefs.person(owner)
  },
  picture:owner=>owner==='designer'&&demoProfile.picture||'',
  owner:artist=>artist===demoProfile.artist?'designer':labels[artist]&&'label-'+artist,
  sample:artist=>artist!==demoProfile.artist&&labels.some((_,i)=>String(i)===artist),
  owned:owner=>everyDesign().filter(d=>ownerOf(d)===owner),
  taken:(_,name)=>labels.some(([label])=>label.toLowerCase()===name.toLowerCase())
 }
 let store
 const context=()=>({actor:designerView?'designer':'visitor',signedIn:true,directory,demo:true,
  // Pictures stay in the browser: made here, or one of the site's own.
  ownImage:image=>/^data:image\/(webp|png|jpeg);base64,/.test(image)||/^\/[\w-]+\.webp$/.test(image)})
 // Same timing as a request, so loading states and undo behave as on the real site.
 const wait=run=>new Promise((done,fail)=>setTimeout(()=>{try{done(structuredClone(run()))}catch(err){fail(err)}},90))
 return {
  begin(){store=socialTools.socialStore({rows:[['name','','visitor',{name:'Guest visitor'}],...demoBriefs.rows(),...demoCampaigns.rows()]})},
  refresh(){if(store)setSocial(store.read('me',context()))},
  read:(view,params)=>wait(()=>store.read(view,context(),params)),
  act:(action,input)=>wait(()=>store.act(action,context(),input)),
  // Sample labels apply through the same rules as everyone, so what the brand sees is the real thing.
  applicants:id=>wait(()=>{
   const b=store.read('brief',{...context(),actor:'visitor'},{id})
   for(const [n,[intro,message,days,part,availability]] of Object.entries(demoBriefs.letters)){
    const actor='label-'+n,works=directory.owned(actor).sort((x,y)=>Number(b.garments.includes(y.category))-Number(b.garments.includes(x.category)))
    try{store.act('briefReply',{...context(),actor},{id,intro,message,days,availability,designs:works.slice(0,4).map(d=>d.id),budget:Math.round((b.min+(b.max-b.min)*part)/10)*10||b.min,email:labels[n][0].toLowerCase().replaceAll(' ','')+'@example.com'})}catch{}
   }
  }),
  forget:id=>store.forget(id)
 }
})()
