// The prototype's own social data, in memory. It starts with no activity: every like, comment, save and request is one the person makes.
const demoSocial=(()=>{
 const ownerOf=d=>d.mine||d.artist===demoProfile.artist?'designer':'label-'+d.artist
 const directory={
  design:id=>{const d=designById(id);return d&&{...d,owner:ownerOf(d)}},
  person(owner){
   if(owner==='designer')return {artist:demoProfile.artist,name:demoProfile.name}
   const n=/^label-(\d)$/.exec(owner)?.[1]
   return n&&{artist:n,name:labels[n][0]}
  },
  picture:owner=>owner==='designer'&&demoProfile.picture||'',
  owner:artist=>artist===demoProfile.artist?'designer':labels[artist]&&'label-'+artist,
  sample:artist=>artist!==demoProfile.artist&&labels.some((_,i)=>String(i)===artist),
  owned:owner=>everyDesign().filter(d=>ownerOf(d)===owner),
  taken:(_,name)=>labels.some(([label])=>label.toLowerCase()===name.toLowerCase())
 }
 let store
 const context=()=>({actor:designerView?'designer':'visitor',signedIn:true,directory})
 // Same timing as a request, so loading states and undo behave as on the real site.
 const wait=run=>new Promise((done,fail)=>setTimeout(()=>{try{done(structuredClone(run()))}catch(err){fail(err)}},90))
 return {
  begin(){store=socialTools.socialStore({rows:[['name','','visitor',{name:'Guest visitor'}]]})},
  refresh(){if(store)setSocial(store.read('me',context()))},
  read:(view,params)=>wait(()=>store.read(view,context(),params)),
  act:(action,input)=>wait(()=>store.act(action,context(),input)),
  forget:id=>store.forget(id)
 }
})()
