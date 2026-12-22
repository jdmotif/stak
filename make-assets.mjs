import {readFileSync,writeFileSync} from 'node:fs'
import {chromium} from '@playwright/test'
import sharp from 'sharp'
const svg=(file,w,h,body)=>writeFileSync('dist/'+file+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${file==='swipe'?' preserveAspectRatio="none"':''}>${body}</svg>`)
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

// Graffiti. The piece is a STAK throw-up: fat strokes stacked as red glow, red keyline, a coal block
// shadow and outline, then a silver fill with halftone fade and white shine.
const red='#E3262B',coal='#212121'
const letters=[
 [188,'M640 330C520 215 300 250 300 420C300 590 660 560 660 760C660 960 380 1000 235 860'],
 [180,'M700 330C840 270 1010 270 1160 300M930 330C900 540 905 740 950 975'],
 [176,'M1080 960C1130 730 1210 480 1330 300C1440 480 1530 720 1580 945M1190 760C1290 730 1400 730 1500 750'],
 [182,'M1735 290C1700 500 1700 740 1740 970M2110 300C2030 450 1900 560 1780 620C1930 690 2050 820 2170 985']
]
const stroke=(d,width,color,more='')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" ${more}/>`
const outline=(extra,color)=>letters.map(([width,d])=>stroke(d,width+extra,color)).join('')
const page='maskUnits="userSpaceOnUse" filterUnits="userSpaceOnUse" x="-100" y="-100" width="2700" height="1700"'
const fade=repeat(60,y=>repeat(110,x=>{
 const r=Math.min(10,(y*23-560)/54)
 return r>.6?`<circle cx="${x*23+(y%2)*11}" cy="${y*23}" r="${r.toFixed(1)}"/>`:''
}))
const runs=[[330,960,190],[575,900,250],[945,1050,300],[1100,1030,150],[1590,1020,240],[1745,1050,330],[2185,1060,180],[250,930,110],[1330,820,170]]
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2460" height="1420" viewBox="-20 -20 2460 1420"><defs>
<linearGradient id="fill" x1="0" y1="220" x2="0" y2="1060" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#e0e0e0"/><stop offset="1" stop-color="#a8a8a8"/></linearGradient>
<filter id="paint" ${page}><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="4" seed="9"/><feDisplacementMap in="SourceGraphic" scale="12"/></filter>
<filter id="glow" ${page}><feGaussianBlur stdDeviation="38"/></filter>
<filter id="grit" ${page}><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .13 0 0 0 0 .13 0 0 0 0 .13 2.6 0 0 0 -1.42"/><feComposite in2="SourceGraphic" operator="in"/></filter>
${letters.map(([width,d],i)=>`<mask id="in${i}" ${page}><g fill="none" stroke-linecap="round" stroke-linejoin="round">${stroke(d,width,'#fff')}</g></mask>`).join('')}</defs>
<g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-4 1200 650) translate(0 40)">
<g filter="url(#glow)" opacity=".6">${outline(120,red)}</g>
<g filter="url(#paint)">${outline(84,red)}
${runs.map(([x,y,l],i)=>stroke(`M${x} ${y}v${l}`,i%3?11:17,red)+`<circle cx="${x}" cy="${y+l}" r="${i%3?8:12}" fill="${red}"/>`).join('')}
${repeat(14,i=>`<g transform="translate(${-i*4} ${i*4})">${outline(36,coal)}</g>`)}
${letters.map(([width,d],i)=>`${stroke(d,width+34,coal)}${stroke(d,width,'url(#fill)')}<g mask="url(#in${i})"><g fill="${coal}" opacity=".5">${fade}</g><g filter="url(#grit)" opacity=".55">${stroke(d,width,'#fff')}</g><g transform="translate(${-width*.25} ${-width*.23})">${stroke(d,15,'#fff','stroke-dasharray="210 50 34 1800"')}</g></g>`).join('')}
<path d="M1150 150l-22-128 88 66 62-108 60 108 90-62-26 126z" fill="${red}" stroke="${coal}" stroke-width="16"/></g></g></svg>`)).resize(1700).webp({quality:78,alphaQuality:80,effort:6}).toFile('dist/graffiti.webp')

// The wall behind the site: poured concrete with old tags showing through. Tiles in both directions.
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
const wall=await browser.newPage({viewport:{width:1600,height:1600}})
const hand=readFileSync('dist/sedgwick.woff2').toString('base64')
const crown='M0 60L-10 0 24 30 48-14 72 30 106 0 96 60Z',star='M50 0 80 95 0 35H100L20 95Z',arrow='M0 60C60 10 150 0 230 30M180-8L234 31 176 66'
await wall.setContent(`<style>@font-face{font-family:hand;src:url(data:font/woff2;base64,${hand})}body{margin:0;background:#616161}text{font-family:hand}</style>
<svg width="1600" height="1600"><filter id="pour" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".005 .008" numOctaves="6" seed="12" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .13 0 0 0 0 .13 0 0 0 0 .13 3.2 0 0 0 -1.35"/></filter>
<filter id="dust" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 2 0 0 0 -1"/></filter>
<rect width="1600" height="1600" filter="url(#pour)" opacity=".62"/><rect width="1600" height="1600" filter="url(#dust)" opacity=".34"/>
<g fill="#212121" opacity=".2">${[[90,330,210,-9,'STAK'],[1010,560,150,6,'No Sleep'],[170,900,130,-4,'Ink & Cotton'],[960,1130,240,-11,'STK'],[210,1430,170,5,'Print it']].map(([x,y,size,turn,word])=>`<text x="${x}" y="${y}" font-size="${size}" transform="rotate(${turn} ${x} ${y})">${word}</text>`).join('')}</g>
<g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".09"><path transform="translate(760 180) rotate(8) scale(1.5)" d="${crown}"/><path transform="translate(1290 860) rotate(-12) scale(1.3)" d="${star}"/><path transform="translate(640 1060) rotate(10)" d="${arrow}"/><path transform="translate(1180 1400) rotate(-6) scale(1.2)" d="${crown}"/><path transform="translate(110 520) scale(.8)" d="${star}"/></g></svg>`)
await wall.evaluate(()=>document.fonts.load('40px hand'))
await wall.waitForTimeout(300)
await sharp(await wall.screenshot()).webp({quality:46,effort:6}).toFile('dist/wall.webp')
await browser.close()

// One pass of the can, used as an underline, and paint running down from an edge.
svg('swipe',600,40,`<path fill="${red}" d="M4 25C96 9 250 5 372 8 470 10 560 4 597 12 566 18 520 19 486 20 520 22 548 23 566 27 440 26 300 24 190 30 130 33 74 36 30 38 48 32 60 30 72 28 44 29 18 30 4 25Z"/>`)
let edge='M0 0H1600V12',x=1600
while(x>0){
 const gap=22+(x*37%61),wide=7+(x*13%7),long=14+(x*x*7%83)*(x%3?.5:1.25)
 edge+=`H${x-=gap}q-3 0-3 6V${long.toFixed(0)}a${wide/2} ${wide/2} 0 0 1-${wide} 0V18q0-6-3-6`;x-=wide+6
}
svg('drips',1600,140,`<path fill="${red}" d="${edge}H0Z"/>`)

// Code 39 barcode that reads STAK, for the page foot.
const code39={'*':'nwnnwnwnn',S:'nnwnnnwwn',T:'nnnnwnwwn',A:'wnnnnwnnw',K:'wnnnnnnww'}
let left=0,bars=''
for(const letter of '*STAK*'){
 ;[...code39[letter]].forEach((size,i)=>{const width=size==='w'?5:2;if(i%2===0)bars+=`<path d="M${left} 0h${width}v40h-${width}z"/>`;left+=width})
 left+=2
}
svg('barcode',left-2,40,`<g fill="#fff">${bars}</g>`)
