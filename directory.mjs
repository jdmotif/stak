// The numbers behind the designer directory. All of them come from what people did on STAK.
import {attention,profiles,watched} from './studio.mjs'
import {talentCounts} from './social.mjs'
import {allListings} from './market.mjs'
import {withheld} from './moderation.mjs'

// Saves, views and trending leave the server only as a place between 0 and 1, never as a count.
function places(counts){
 const steps=[...new Set([...counts.values()].filter(Boolean))].sort((a,b)=>a-b)
 return artist=>counts.get(artist)?Math.round(100*(steps.indexOf(counts.get(artist))+1)/steps.length)/100:0
}
export function directoryStats(designs){
 const {followers,saves}=talentCounts(),{trend,seen}=attention()
 const saved=places(saves),trending=places(trend),reached=places(seen)
 const free=new Set(allListings().filter(x=>globalThis.marketTools.assetsOpen&&x.active&&!x.cents&&!withheld('asset',x.id,x.seller)).map(x=>x.artist))
 const by=new Map(profiles.map(p=>[p.owner,p])),result={}
 for(const d of designs){
  const p=by.get(d.owner),at=d.created||0,row=result[d.artist]??={joined:p?.joined||0,active:p?.updated||0,uploaded:0,followers:followers.get(d.artist)||0,saves:saved(d.artist),trend:trending(d.artist),seen:reached(d.artist),free:free.has(d.artist),watch:watched(d.artist)}
  row.joined=Math.min(row.joined||at,at||row.joined)
  row.uploaded=Math.max(row.uploaded,at)
  row.active=Math.max(row.active,at)
 }
 return result
}
