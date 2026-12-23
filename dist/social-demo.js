// Sample people and activity for the prototype. Nothing here reaches the server or its data.
const demoSocial=(()=>{
 const fans=['Mika Laurent','Dre Okafor','Sana Ito','Jules Moreau','Theo Brandt','Ines Duarte','Kofi Mensah','Lena Fischer']
 const day=86400000,start=Date.now()
 const at=(days,hours=0)=>start-days*day-hours*3600000
 const ownerOf=d=>d.mine||d.artist===demoProfile.artist?'designer':'label-'+d.artist
 const directory={
  design:id=>{const d=designById(id);return d&&{...d,owner:ownerOf(d)}},
  person(owner){
   if(owner==='designer')return {artist:demoProfile.artist,name:demoProfile.name}
   const n=/^label-(\d)$/.exec(owner)?.[1]
   return n&&{artist:n,name:labels[n][0]}
  },
  owner:artist=>artist===demoProfile.artist?'designer':'label-'+artist,
  owned:owner=>everyDesign().filter(d=>ownerOf(d)===owner),
  taken:(_,name)=>labels.some(([label])=>label.toLowerCase()===name.toLowerCase())
 }
 function seed(){
  const rows=[]
  const add=(...row)=>rows.push(row)
  fans.forEach((name,i)=>add('name','','fan-'+i,{name}))
  add('name','','visitor',{name:'Guest visitor'})
  const all=everyDesign()
  all.forEach((d,n)=>{
   const likes=d.id==='4'?64:9+(n*17)%38,reposts=d.id==='4'?17:2+(n*7)%11
   for(let i=0;i<likes;i++)add('like',d.id,'crowd-'+(i*7+n)%90,{at:at((i*i*5+n*11)%84,(i*5)%23)})
   for(let i=0;i<reposts;i++)add('repost',d.id,'crowd-'+(i*11+n*3)%90,{at:at((i*i*7+n*5)%80,(i*3)%23)})
   for(let i=0;i<likes/5;i++){
    const id='crowd-board-'+d.id+'-'+i
    add('board','',id,{id,owner:'crowd-'+(i*13+n)%90,name:'Board',public:false,at:at(80)})
    add('item',id,d.id,{at:at((i*9+n*2)%70,i%20)})
   }
  })
  for(const [artist,ids] of Object.entries({designer:['17','30','22'],'label-0':['23','18'],'label-1':['4','31','28'],'label-2':['16','20'],'label-3':['21','26']}))
   ids.forEach((id,i)=>add('repost',id,artist,{at:at(1+i*3,5)}))
  const talk=[
   ['4','a','fan-0',4,'The tiger sits a little high for me. Drop it two centimeters and the headline gets room to breathe.'],
   ['4','b','designer',3.8,'Good eye. The next test print moves it down, and I am trying a thicker line on the stripes.','a'],
   ['4','c','fan-3',3.5,'Agree on the stripes. At arm’s length they close up on the washed black.','b'],
   ['4','d','label-1',2,'The brush texture in the lettering is what sells it. Did you ink that by hand?'],
   ['4','e','designer',1.9,'Yes, on cold press paper, then scanned at 1200 dpi.','d'],
   ['4','f','fan-1',1,'Would wear this in bone with a single blue pull. Heavyweight blank?'],
   ['17','g','fan-2',5,'The maple leaves carry the red without fighting the armor. Lovely balance.'],
   ['17','h','label-1',4.7,'Thank you. The leaves were the last thing I drew.','g'],
   ['16','i','fan-5',3,'The chrome wings read well from across a room. The lettering underneath could go smaller.'],
   ['15','j','fan-6',2.5,'Checkered sleeves lining up at the cuff is such a clean detail.'],
   ['20','k','fan-4',6,'That drip looks wet. How does it hold up after a few washes?'],
   ['22','l','fan-7',2,'Rhinestones across the zip is brave. Does the heart still line up when it is half open?']
  ]
  for(const [design,id,owner,days,body,to] of talk){
   const target=talk.find(t=>t[1]===to)
   const parent=target&&(target[5]||to)
   add('comment',design,'demo-'+id,{id:'demo-'+id,owner,body,at:at(days),...(to&&{parent:'demo-'+parent,to:'demo-'+to})})
  }
  for(const [id,n] of [['a',9],['b',5],['d',12],['f',3],['g',7],['i',4],['j',6]])for(let i=0;i<n;i++)add('commentLike','demo-'+id,'crowd-'+i,{at:at(1)})
  for(const [id,name,open,ids] of [['ink','Ink and waves',true,['21','17','26','31']],['night','After dark',false,['13','20','24','30']]]){
   add('board','','demo-'+id,{id:'demo-'+id,owner:'visitor',name,public:open,at:at(6)})
   ids.forEach((d,i)=>add('item','demo-'+id,d,{at:at(5,i)}))
  }
  const soon=new Date(start+45*day).toISOString().slice(0,10)
  add('collab','','demo-r1',{id:'demo-r1',from:'fan-4',to:'designer',design:'15',designTitle:'Pit Crew',title:'Karting team jerseys',kind:'Custom apparel graphic',description:'We run a youth karting team in Hamburg and want 40 long-sleeve jerseys in the spirit of Pit Crew, with our numbers on the back.',budget:2400,deadline:soon,email:'theo@example.com',status:'pending',at:at(1,3)})
  add('collab','','demo-r2',{id:'demo-r2',from:'label-3',to:'designer',design:'4',designTitle:'Afterburn',title:'Two-label capsule',kind:'Collection development',description:'Six pieces, three from each label, for a spring release.',budget:5000,deadline:null,email:'hello@example.com',status:'accepted',at:at(20),updated:at(18)})
  const note=(id,kind,by,days,rest,read=false)=>add('notice','designer',id,{kind,by,at:at(days),read,...rest})
  note('collab:demo-r1','collab','fan-4',1.12,{title:'Karting team jerseys'})
  note('comment:demo-f','comment','fan-1',1,{design:'4',comment:'demo-f'})
  note('repost:4:label-1','repost','label-1',1.2,{design:'4'})
  note('comment:demo-c','reply','fan-3',3.5,{design:'4',comment:'demo-c'},true)
  note('like:23:fan-6','like','fan-6',4,{design:'23'},true)
  add('like','23','fan-6',{at:at(4)})
  return rows
 }
 let store
 const context=()=>({actor:designerView?'designer':'visitor',signedIn:true,directory})
 // Same timing as a request, so loading states and undo behave as on the real site.
 const wait=run=>new Promise((done,fail)=>setTimeout(()=>{try{done(structuredClone(run()))}catch(err){fail(err)}},90))
 return {
  begin(){store=socialTools.socialStore({rows:seed()})},
  refresh(){if(store)setSocial(store.read('me',context()))},
  read:(view,params)=>wait(()=>store.read(view,context(),params)),
  act:(action,input)=>wait(()=>store.act(action,context(),input)),
  forget:id=>store.forget(id)
 }
})()
