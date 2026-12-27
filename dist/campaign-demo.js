// Seven made-up campaigns for the prototype. The real site never loads a campaign from here.
const demoCampaigns=(()=>{
 const R=globalThis.campaignRules,day=86400000
 // photo, its artwork, the sample design whose label "drew" it, the name of the artwork, and where the print sits
 const shot=(photo,art,design,artTitle,x,y)=>({photo:'/campaign-'+photo+'.webp',art:'/mockup-art-'+art+'.webp',design,artTitle,x,y})
 const list=[
  {days:1,title:'Red Moon',brand:'Tokyo Static',city:'Osaka',country:'Japan',owner:'brand-3',brief:3,photographer:'Tokyo Static',place:'A petrol station, a tunnel and a stairwell',
   about:'Three pieces from one festival night: a swordsman, a dragon and a fox in armor.\n\nWe asked for woodblock lines on heavy fabric. The drawings came back in brush and ink, and we changed the whole collection to fit them.',
   shots:[shot('petrol','ronin','17','Ronin',.467,.509),shot('tunnel','dragon','21','Sword Dragon',.493,.423),shot('concrete','fox','31','Fox General',.492,.506)]},
  {days:4,title:'Stone Cold',brand:'Hollow District',city:'Prague',country:'Czechia',owner:'brand-2',about:'A statue with snakes for hair, printed on fleece the color of wet stone. Made for cold evenings and long walks home.',shots:[shot('mullet','medusa','16','Medusa',.511,.538)]},
  {days:6,title:'Night Rider',brand:'Apex Division',city:'Melbourne',country:'Australia',owner:'brand-9',about:'One rider, one road and a sky full of ink. The first print of our winter run is about leaving the city after midnight.',waits:true,shots:[shot('inked','rider','23','Night Rider',.505,.528)]},
  {days:9,title:'Last Hand',brand:'Deadwood Social Club',city:'Austin',country:'USA',owner:'brand-8',about:'An outlaw who has seen every card. We wanted a drawing that looks like it came out of an old wanted poster.',shots:[shot('towers','outlaw','19','Outlaw',.526,.67)]},
  {days:13,title:'Fallen Saint',brand:'Afterhours Department',city:'Detroit',country:'USA',owner:'brand-11',about:'Marble, wings and a quiet roof above the city. The print is the only thing on the shirt, so we gave it all the room.',shots:[shot('rooftop','saint','20','Fallen Saint',.512,.532)]},
  {days:18,title:'Round Twelve',brand:'Offseason Athletics',city:'Manchester',country:'United Kingdom',owner:'brand-4',about:'For everyone who stays until the last bell. A fighter drawn in heavy ink on our thickest tee.',shots:[shot('locs','boxer','18','Round Twelve',.473,.504)]},
  {days:24,title:'Behind the Veil',brand:'Midnight Archive',city:'Milan',country:'Italy',owner:'brand-6',about:'A veiled statue, carved so thin that you see the face through the stone. We printed it in one color.',shots:[shot('gold','veil','22','The Veil',.482,.6)]}
 ]
 const idOf=n=>'c'+String(n).padStart(7,'0')+'-0000-4000-8000-'+String(n).padStart(12,'0'),briefOf=n=>'e'+String(n).padStart(7,'0')+'-0000-4000-8000-'+String(n).padStart(12,'0')
 function rows(now=Date.now()){
  return list.flatMap(({days,owner,brief,waits,shots,...c},i)=>{
   const id=idOf(i+1),prints=shots.map((s,n)=>({id:'p'+n,...s})),at=now-days*day
   const tidy=R.tidy({...c,rights:true,consent:true,brief:brief?briefOf(brief):'',photos:shots.map(s=>({image:s.photo,ai:true})),prints},()=>true)
   // The artwork here is a picture of its own, not one of the sample designs.
   tidy.prints.forEach((p,n)=>Object.assign(p,{art:shots[n].art,artTitle:shots[n].artTitle}))
   return [['campaign','',id,{...tidy,id,owner,state:'live',example:true,at}],
    // One of them asks the sample designer, so that side can be tried too. There is no notification, because the prototype starts without any.
    ...(waits?[['campaignCredit',id,shots[0].design,{owner:'designer',status:'waiting',at}]]:[])]
  })
 }
 return {rows}
})()
