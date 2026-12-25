// Ready-made looks: several effects that belong together. Lengths are for an artboard of 4500 pixels, like everywhere in design-fx.mjs.
const of=(kind,set={},more={})=>({kind,set,...more}),cut=(...c)=>c.flatMap((x,i)=>[[i/c.length,x,1],[(i+1)/c.length-.001,x,1]]),line=(width,ink,more={})=>of('stroke',{width,ink,...more})
export const looks=[
 {name:'Vintage band shirt',use:'Music merchandise',fx:[of('fade',{amount:.45,warmth:.35}),of('worn',{amount:.3,size:900}),of('cracks',{amount:.35,size:1000}),of('grain',{amount:.2})]},
 {name:'Race number',use:'Motorsport',fx:[of('blendin',{ink:{kind:'linear',angle:90,stops:cut('#ffffff','#dfe6ee')}}),line(34,'#1d1d1f'),line(26,'#d8352a'),of('extrude',{by:120,angle:40,color:'#1d1d1f',shade:.2})]},
 {name:'Speed lines',use:'Motorsport',fx:[line(22,'#1d1d1f',{side:'outside'}),of('trails',{by:900,angle:180,count:26,fade:.95})]},
 {name:'Mirror chrome',use:'Chrome lettering',fx:[of('chrome',{look:'mirror',depth:80,bands:.6}),line(16,'#1d1d1f'),of('shadow',{by:40,blur:60},{opacity:.5})]},
 {name:'Blue sky chrome',use:'Chrome lettering',fx:[of('chrome',{look:'sky',depth:70,bands:.8,wave:.1}),line(24,'#0b2f7a'),of('glow',{color:'#5aa9ff',blur:160})]},
 {name:'Liquid metal',use:'Chrome lettering',fx:[of('chrome',{look:'liquid',depth:150,bands:.9,wave:.6})]},
 {name:'Gold plate',use:'Lettering',fx:[of('chrome',{look:'gold',depth:60,bands:.7,wave:.15}),line(18,'#3a2204'),of('shadow',{by:36,blur:40})]},
 {name:'Letterman',use:'Athletic lettering',fx:[line(40,'#f5f5f7'),line(32,'#1c2740'),of('shadow',{by:60,blur:0,color:'#1d1d1f',angle:50},{opacity:1})]},
 {name:'Tackle twill',use:'Athletic lettering',fx:[of('pattern',{look:'weave',size:26,color:'#000000',line:.35},{opacity:.18}),line(46,'#f5f5f7'),of('bevel',{size:14,depth:.35,soft:4}),of('shadow',{by:16,blur:26})]},
 {name:'Blackletter steel',use:'Gothic lettering',fx:[of('metal',{metal:'steel',brush:.3}),of('bevel',{form:'chisel',size:70,depth:.8,soft:2}),of('edges',{depth:10,size:80,amount:.9})]},
 {name:'Bone',use:'Gothic lettering',fx:[of('paint',{color:'#e9dfc9'}),of('bevel',{size:60,depth:.5,soft:16,shade:'#4a3026'}),of('cracks',{amount:.22,size:700}),of('erode',{depth:12,rough:.9})]},
 {name:'Heavy outline',use:'Streetwear logo',fx:[line(46,'#f5f5f7'),line(46,'#1d1d1f'),line(14,'#f5f5f7')]},
 {name:'Block shadow',use:'Streetwear logo',fx:[line(18,'#1d1d1f'),of('extrude',{by:240,angle:50,color:'#007aff',shade:0,line:18})]},
 {name:'Acid glow',use:'Streetwear logo',fx:[of('thermal',{smooth:30}),of('glow',{color:'#d8ff3e',blur:200},{opacity:.7}),of('grain',{amount:.25})]},
 {name:'Patch border',use:'Embroidered patch',fx:[line(70,'#1c2740'),line(26,'#f5f5f7'),of('pattern',{look:'stripes',size:16,angle:62,color:'#000000',line:.4},{opacity:.22}),of('bevel',{size:22,depth:.5,soft:6}),of('shadow',{by:24,blur:40})]},
 {name:'Sunset stripes',use:'Retro sports',fx:[of('blendin',{ink:{kind:'linear',angle:90,stops:cut('#f3e2c7','#f5c518','#d8352a','#1c2740')}}),line(28,'#f3e2c7'),of('extrude',{by:150,angle:60,color:'#1c2740',shade:0})]},
 {name:'Old stadium',use:'Retro sports',fx:[line(26,'#f3e2c7'),line(20,'#1c2740'),of('washed',{amount:.4}),of('fade',{amount:.35,warmth:.4})]},
 {name:'Fading dots',use:'Screen print',fx:[of('halftone',{own:true,of:'light',size:60,contrast:.2})]},
 {name:'One-color print',use:'Screen print',fx:[of('halftone',{size:46,ink:'#1d1d1f'}),of('screen',{amount:.2}),of('worn',{amount:.2})]},
 {name:'Copy shop',use:'Zine',fx:[of('oldcopy',{noise:.5,streak:.4}),of('paper',{amount:.25,crease:.5})]},
 {name:'Lost signal',use:'Digital',fx:[of('glitch',{amount:.4}),of('scan',{size:26,amount:.35}),of('split',{by:50})]},
 {name:'Comic page',use:'Illustration',fx:[of('comic',{}),line(20,'#1d1d1f')]}
]
