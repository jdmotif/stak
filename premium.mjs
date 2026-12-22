import {readFileSync,writeFileSync,existsSync,renameSync} from 'node:fs'
const db='data/demo-plans.json'
let plans=existsSync(db)?JSON.parse(readFileSync(db)):{}
export const isPremium=actor=>plans[actor]>Date.now()
export function membership(actor){
 return {premium:isPremium(actor),until:plans[actor]||null}
}
export function changePlan(actor,action){
 if(!['upgrade','cancel'].includes(action))throw Error('Unknown plan change')
 if(action==='upgrade'&&isPremium(actor))return membership(actor)
 const next={...plans,[actor]:action==='upgrade'?Date.now()+30*86400000:null}
 writeFileSync(db+'.tmp',JSON.stringify(next))
 renameSync(db+'.tmp',db)
 plans=next
 return membership(actor)
}
