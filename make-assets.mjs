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

// Spray-painted STAK lettering. Each stroke is a fast pass of the can: thin at both ends, soft at the
// edges and broken up into grain. White on transparent.
async function spray(file,w,h,strokes,out){
 const dots=(scale,fade)=>strokes.map(([width,...points])=>{
  let marks=''
  for(let k=0;k+3<points.length;k+=3)for(let i=0;i<=70;i++){
   const u=i/70,v=1-u,at=(k/3+u)/((points.length-1)/3)
   const [x,y]=[0,1].map(a=>v**3*points[k][a]+3*v*v*u*points[k+1][a]+3*v*u*u*points[k+2][a]+u**3*points[k+3][a])
   const press=Math.sin(Math.PI*(.06+.88*at))**.7
   marks+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(width*scale*(.22+.78*press)).toFixed(1)}" opacity="${fade?(.1+.5*press).toFixed(2):1}"/>`
  }
  return marks
 }).join('')
 const plate=(scale,blur,fade)=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%"/><g fill="#fff" transform="translate(${w*.1} ${h*.05}) scale(.87 .9) skewX(-9)">${dots(scale,fade)}</g></svg>`)).blur(blur).extractChannel(0).raw().toBuffer()
 const [line,cloud]=await Promise.all([plate(1,24,true),plate(1.9,46,false)])
 let seed=7
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const pixels=Buffer.alloc(w*h*4,255)
 for(let i=0;i<w*h;i++){
  const paint=line[i]/255,dust=cloud[i]/255
  const grain=random()<paint**1.15?1:0
  const speck=random()<dust*.2?.55*random():0
  pixels[i*4+3]=Math.round(255*Math.min(1,Math.max(paint**1.7*.55+grain*(.18+.42*paint),speck)))
 }
 await sharp(pixels,{raw:{width:w,height:h,channels:4}}).resize(out).webp({quality:50,alphaQuality:55,effort:6}).toFile('dist/'+file+'.webp')
}
await spray('spray-tag',2400,1200,[
 [62,[800,190],[620,20],[330,60],[330,300],[330,520],[720,520],[700,790],[680,1060],[250,1100],[40,900]],
 [54,[430,400],[700,330],[1060,240],[1480,215]],[66,[960,60],[930,380],[900,760],[830,1150]],
 [58,[900,1090],[1010,780],[1130,420],[1260,90]],[64,[1250,90],[1300,430],[1360,760],[1470,1110]],[46,[930,800],[1130,730],[1370,670],[1640,650]],
 [66,[1660,50],[1640,400],[1610,760],[1540,1160]],[58,[2170,90],[2010,330],[1810,530],[1500,650]],[66,[1590,600],[1800,650],[2060,840],[2390,1130]]
],1800)

// Code 39 barcode that reads STAK, for the page foot.
const code39={'*':'nwnnwnwnn',S:'nnwnnnwwn',T:'nnnnwnwwn',A:'wnnnnwnnw',K:'wnnnnnnww'}
let left=0,bars=''
for(const letter of '*STAK*'){
 ;[...code39[letter]].forEach((size,i)=>{const width=size==='w'?5:2;if(i%2===0)bars+=`<path d="M${left} 0h${width}v40h-${width}z"/>`;left+=width})
 left+=2
}
svg('barcode',left-2,40,`<g fill="#fff">${bars}</g>`)
