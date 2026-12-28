import {models,posesOf} from './models.js'

// Who stands next to whom in a campaign: two people from the same kind of place.
const pairs=[['Valentina','Iman'],['Ruby','Sora'],['Cruz','Jade'],['Zuri','Freya'],['Ren','Lani'],['Asha','Layla'],['Mateo','Malik'],['Yuna','Emir'],['Tariq','Tama'],['Imani','Finn'],['Sari','Amina'],['Ash','Mika'],['Hana','Diego'],['Nia','Arjun'],['Astrid','Sol'],['Nova','Kai'],['Priya','Jalen'],['Maeve','Younes'],['Jun','Camila'],['Kaya','Sefa'],['Amara','Nils'],['Nour','Rio'],['Imara','Luca'],['Mei','Kofi'],['Dilan','Minh'],['Caio','Thandi'],['Ryo','Ren'],['Zion','Luca']]
// Keep two shots per person even when an extra portrait is available.
export const leads=garment=>models.filter(m=>m.garment===garment&&posesOf(m)[0]===m)
export function partnerFor(chosen){
 const preferred=pairs.find(p=>p.includes(chosen.series))?.find(n=>n!==chosen.series)
 const pool=leads(chosen.garment)
 return pool.find(m=>m.series===preferred)||pool[(pool.findIndex(m=>m.series===chosen.series)+1)%pool.length]
}
export function setFor(chosen,partner=partnerFor(chosen)){
 if(partner.garment!==chosen.garment||partner.series===chosen.series)partner=partnerFor(chosen)
 const two=m=>{
  const poses=posesOf(m)
  return [m,poses.length===3&&m===poses[2]?poses[1]:poses.find(p=>p!==m)]
 }
 return [...two(chosen),...two(partner)].map(m=>m.id)
}
