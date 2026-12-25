// Short profile addresses, such as /riotsupply. The server and the browser share these rules.
// Words a designer can't take: pages of the site now or later, and names that could pass for STAK itself.
const reservedAddresses=new Set(`design-studio applicants brief-images edit-brief opportunities opportunity post-brief about account accounts admin administrator api apparel app article articles artist artists asset assets auth billing blog board boards brand brands brief briefs business careers cart catalog categories category checkout claim collab collabs collaborate commission commissions community contact cookies dashboard data design designer designers designs dev directory dist discover docs download downloads edit editor error events explore faq favicon feed file files follow followers following for-brands for-designers forbrands fordesigners founding founding-designers foundingdesigners free guide guides help hire home image images inbox index info invite invites jobs join legal license licenses likes login logout lookbook me media member members message messages moderation moderator moodboard moodboards my new news notifications null official page pages password payment payments press pricing privacy privacy-policy profile profiles prototype register mockup mockups mockup-studio report reports request requests reset robots rules safety sale sales saved search security sell selling settings shop shops sign-in sign-up signin signup sitemap site social stak stak-official stakofficial stakhq stakteam staff static status store storefront stores studio submit subscribe support team terms terms-of-service tool tools test trending undefined upload uploads user users verified verify welcome work www`.split(' '))
const addressLength=30
// The part of a name that fits in an address: Riot Supply becomes riotsupply. Empty for names without Latin letters.
function plainAddress(name){
 return String(name).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,addressLength)
}
// Accepts what people paste: a whole link, a leading slash or capitals.
function cleanAddress(value){
 return String(value).trim().toLowerCase().replace(/^https?:\/\/[^/]*/,'').replace(/^[/@]+|\/+$/g,'')
}
function addressProblem(address){
 if(address.length<2||address.length>addressLength||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(address))return 'Use 2 to '+addressLength+' letters, numbers or dashes for your STAK address.'
 if(reservedAddresses.has(address))return 'STAK uses the address /'+address+' itself. Choose another one.'
}
// Which address belongs to which profile. An address a designer used before still leads to them.
const addressBook={
 current:new Map(),owners:new Map(),
 set(artist,address){
  if(!address)return
  this.current.set(artist,address)
  this.owners.set(address,artist)
 },
 find(address){return this.owners.get(address.toLowerCase())}
}
for(const d of globalThis.catalog.samples)addressBook.set(d.artist,plainAddress(d.name))
globalThis.addresses={plainAddress,cleanAddress,addressProblem,addressBook,sampleAddresses:new Set(addressBook.owners.keys()),addressLength}
// The server names the profile it opened, so an address the designer has since changed works too.
if(globalThis.document?.documentElement.dataset.artist)addressBook.owners.set(location.pathname.slice(1).toLowerCase(),document.documentElement.dataset.artist)
