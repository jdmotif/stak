// After an update, an open tab loads the new version by itself and returns to the same place.
let editedPage=null
document.addEventListener('input',e=>{
 if(!e.target.closest('.search,.tools,.find'))editedPage=routeKey()
})
function occupied(){
 return modal.open||!!document.querySelector(':popover-open')||editedPage===routeKey()||!!document.activeElement?.closest('input,textarea,select')
}
async function checkVersion(){
 const current=document.documentElement.dataset.version
 if(prototypeMode||!current||document.hidden||occupied())return
 try{
  const response=await fetch('/api/version')
  if(!response.ok||await response.text()===current||occupied())return
 }catch{return}
 rememberBrowse()
 history.replaceState({...history.state,stakUpdated:true},'')
 location.reload()
}
// The browse state saved just before the reload, in the shape route expects from the Back button.
function afterUpdate(){
 const {stakUpdated,...state}=history.state||{}
 if(!stakUpdated)return
 history.replaceState(state,'')
 return {type:'popstate',state}
}
setInterval(checkVersion,45000)
document.addEventListener('visibilitychange',checkVersion)
