const networkNames={
 'instagram.com':'Instagram','tiktok.com':'TikTok','behance.net':'Behance',
 'pinterest.com':'Pinterest','youtube.com':'YouTube','youtu.be':'YouTube',
 'facebook.com':'Facebook','x.com':'X','twitter.com':'X','threads.net':'Threads',
 'dribbble.com':'Dribbble','linkedin.com':'LinkedIn','linktr.ee':'Linktree'
}
const socialKeys=['social','social2','social3','social4','social5']
function socialLinks(person){
 const links=[]
 const seen=new Set()
 for(const key of socialKeys){
  if(!person[key])continue
  let url
  try{url=new URL(person[key])}catch{continue}
  if(url.protocol!=='https:'||seen.has(url.href))continue
  seen.add(url.href)
  const host=url.hostname.replace(/^www\./,'')
  const domain=Object.keys(networkNames).find(n=>host===n||host.endsWith('.'+n))
  const label=networkNames[domain]||host
  links.push(`<a class="row" href="${esc(url.href)}" title="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('M6 18L18 6M7 6H18V17')}</a>`)
 }
 if(!links.length&&prototypeMode&&(person.demo||person.name==="Riot Supply")){
  const handle=person.name.toLowerCase().replace(/[^a-z0-9]/g,'')
  return `<div class="networks"><small>Sample socials</small><div class="row"><span>Instagram @${handle}</span><span>TikTok @${handle}</span></div></div>`
 }
 return links.length?`<div class="networks"><small>Socials</small><div class="row">${links.join('')}</div></div>`:''
}

