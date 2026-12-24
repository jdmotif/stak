import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {catalogFor} from './market.mjs'
const file='data/ratings.json'
const votes=existsSync(file)?JSON.parse(readFileSync(file)):{}
function save(next){
 writeFileSync(file+'.tmp',JSON.stringify(next))
 renameSync(file+'.tmp',file)
}
// Takes out the stars someone gave, and every rating of their own work ("design/<id>" or "asset/<id>").
export function forgetRatings(owner,works){
 for(const key of works)delete votes[key]
 for(const ratings of Object.values(votes))delete ratings[owner]
 save(votes)
}
export function ratingRequest(req,send,actor,designs,input){
 const params=new URL(req.url,'http://localhost').searchParams
 const kind=params.get('kind'),id=params.get('id')
 const target=kind==='design'?[...designs,...globalThis.catalog.samples].find(d=>d.id===id):
  kind==='asset'&&globalThis.marketTools.assetsOpen?[...globalThis.assetLibrary.resources.map(x=>({id:x.file.split('.')[0]})),...catalogFor(actor,[])].find(x=>x.id===id):null
 if(!target)return send(404,'Item unavailable.')
 const key=kind+'/'+id
 const canRate=target.owner!==actor&&!target.mine
 const ratings={...votes[key]}
 if(req.method!=='GET'){
  if(req.method!=='POST')return send(405,'POST required')
  if(!canRate)return send(403,'Creators cannot rate their own work.')
  const score=input?.score
  if(score===null)delete ratings[actor]
  else if(Number.isInteger(score)&&score>=1&&score<=5)ratings[actor]=score
  else return send(400,'Choose one to five stars.')
  save({...votes,[key]:ratings})
  votes[key]=ratings
 }
 const values=Object.values(ratings)
 send(200,JSON.stringify({mine:ratings[actor]||0,count:values.length,average:values.reduce((n,x)=>n+x,0)/(values.length||1),canRate}),'application/json')
}
