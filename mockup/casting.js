import {models,posesOf} from './models.js'

// Who stands next to whom in a campaign: two people from the same kind of place.
const pairs=[['Cruz','Jade'],['Zuri','Freya'],['Ren','Lani'],['Asha','Layla'],['Mateo','Malik'],['Yuna','Emir'],['Tariq','Tama'],['Imani','Finn'],['Sari','Amina'],['Ash','Mika'],['Hana','Diego'],['Nia','Arjun'],['Astrid','Sol'],['Nova','Kai'],['Priya','Jalen'],['Maeve','Younes'],['Jun','Camila'],['Kaya','Sefa'],['Amara','Nils'],['Nour','Rio'],['Imara','Luca'],['Mei','Kofi'],['Dilan','Minh'],['Caio','Thandi'],['Ryo','Ren'],['Zion','Luca']]
// Four photos: both poses of the chosen person, the one on screen first, and both poses of the partner.
export const leads=garment=>models.filter(m=>m.garment===garment&&posesOf(m)[0]===m)
export function partnerFor(chosen){
 const preferred=pairs.find(p=>p.includes(chosen.series))?.find(n=>n!==chosen.series)
 const pool=leads(chosen.garment)
 return pool.find(m=>m.series===preferred)||pool[(pool.findIndex(m=>m.series===chosen.series)+1)%pool.length]
}
export function setFor(chosen,partner=partnerFor(chosen)){
 if(partner.garment!==chosen.garment||partner.series===chosen.series)partner=partnerFor(chosen)
 return [chosen,...posesOf(chosen).filter(m=>m!==chosen),...posesOf(partner)].map(m=>m.id)
}
