import {writeFileSync} from 'node:fs'
import sharp from 'sharp'
const svg=(file,w,h,body)=>writeFileSync('dist/'+file+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
svg('orbit-stars',1200,900,`<g fill="#191816" transform="translate(600 450)">
${repeat(2,i=>`<ellipse rx="536" ry="122" transform="rotate(${i?22:-22})" fill="none" stroke="#191816" stroke-width="12"/>`)}
${repeat(12,i=>`<path transform="rotate(${i*30})" d="M-55 0 Q-21 -81 0 -${i%3===0?405:236} Q21 -81 55 0Z"/>`)}
<circle r="82"/><circle r="47" fill="#ff6025"/>
${repeat(4,i=>`<path transform="scale(${i%2?1:-1} ${i>1?1:-1}) translate(365 260)" d="M0 -88Q6 -4 88 0Q6 6 0 88Q-6 6 -88 0Q-6 -4 0 -88"/>`)}
</g>`)
svg('tee-placement',1200,900,`<g fill="none" stroke="#212121" stroke-width="7">
<path d="M467 99 Q600 146 733 99 L947 172 1100 374 928 483 863 404 863 812 337 812 337 404 272 483 100 374 253 172Z"/>
<path d="M467 99C491 270 709 270 733 99M440 111C469 293 731 293 760 111M337 404Q267 272 253 172M863 404Q933 272 947 172M337 788H863M120 351L289 458M1080 351L911 458" stroke-width="4"/>
<g stroke="#ff5020" stroke-width="4" stroke-dasharray="14 9"><path d="M600 48V855M225 270H975"/><rect x="413" y="270" width="374" height="433"/></g></g>`)
svg('night-shift',1200,900,repeat(6,i=>{
 const c=['#242326','#525661','#ABADB0','#E4D9BD','#FF5825','#A72B13'][i]
 return `<g transform="translate(${i%3*400} ${i>2?450:0})"><rect width="400" height="450" fill="${c}"/><text x="32" y="406" fill="${[2,3,4].includes(i)?'#111':'#fff'}" font-family="monospace" font-size="46">${c}</text></g>`
}))
const dots=repeat(65,y=>repeat(83,x=>{
 const r=1+11*(.5+.5*Math.cos(x*.17+Math.sin(y*.12)*3+y*.085))
 return `<circle cx="${x*25+(y%2)*12}" cy="${y*25}" r="${r.toFixed(2)}"/>`
}))
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="1536" fill="#141414">${dots}</svg>`)).png().toFile('dist/halftone.png')

// Code 39 barcode that reads STAK, for the page foot.
const code39={'*':'nwnnwnwnn',S:'nnwnnnwwn',T:'nnnnwnwwn',A:'wnnnnwnnw',K:'wnnnnnnww'}
let left=0,bars=''
for(const letter of '*STAK*'){
 ;[...code39[letter]].forEach((size,i)=>{const width=size==='w'?5:2;if(i%2===0)bars+=`<path d="M${left} 0h${width}v40h-${width}z"/>`;left+=width})
 left+=2
}
svg('barcode',left-2,40,`<g fill="#f5f5f7">${bars}</g>`)
