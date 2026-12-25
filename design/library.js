// Apparel designs to start from. Every one is made of ordinary layers: letters, shapes, paths, masks and effects that can all be changed.
// All names, marks and drawings were made for STAK. The brands do not exist.
import {activeColorway,garmentParts,uid} from '../mockup-core.mjs'
import {cleanDesign,cleanFx,fxStart} from '../design-core.mjs'
import {loadFont,textSize} from '../mockup/type.js'
import {button,dialog,h,note} from '../mockup/ui.js'
import * as E from './edit.js'
import {pointOf} from './paths.js'

const W=4500,H=5400,ink='#1d1d1f',white='#f5f5f7'
// Numbers that jump about, the same every time.
const dice=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1)+0x6d2b79f5|0;let t=seed^seed>>>15;t=Math.imul(t,t|61);return ((t^t>>>14)>>>0)/4294967296}
const put=(x,y,turn=0,k=1)=>{const a=turn*Math.PI/180;return [Math.cos(a)*k,Math.sin(a)*k,-Math.sin(a)*k,Math.cos(a)*k,x,y]}
const fx=(...list)=>list.map(([kind,set={},more={}])=>({id:uid(),kind,on:true,set:fxStart(kind,{w:W,h:H},set),...more}))
const T=(name,value,font,x,y,wide,color,text={},more={})=>({type:'text',name,wide,text:{value,font,color,size:400,line:.95,...text},m:put(x,y,more.turn),...more})
const S=(name,shape,x,y,w,t,fill,more={})=>({type:'shape',name,shape,w,h:t,fill,m:put(x,y,more.turn),...more})
const G=(name,layers,more={})=>({type:'group',name,layers,...more})
const poly=(list,closed=true)=>({closed,points:list.map(p=>pointOf(...p))})
// A path in the pixels of the artboard. Its own middle is worked out when it is put down.
const P=(name,path,fill,more={})=>({type:'path',name,path:Array.isArray(path)?path:[path],fill,m:put(0,0),...more})
const cut=path=>({kind:'path',show:true,path:Array.isArray(path)?path:[path],m:put(0,0)})
const box=(x,y,w,t)=>poly([[x,y],[x+w,y],[x+w,y+t],[x,y+t]]),disc=(x,y,r)=>{const k=r*.5523;return {closed:true,points:[pointOf(x,y-r,-k,0,k,0),pointOf(x+r,y,0,-k,0,k),pointOf(x,y+r,k,0,-k,0),pointOf(x-r,y,0,k,0,-k)]}}
// Mountains: a line that is broken again and again.
function ridge(seed,x0,x1,y,tall,base){const r=dice(seed);let l=[[x0,y+tall*.6],[x0+(x1-x0)*.3,y+tall*.15],[x0+(x1-x0)*.52,y+tall*.5],[x0+(x1-x0)*.7,y],[x1,y+tall*.7]];for(let n=0,j=tall*.22;n<4;n++,j*=.5)l=l.flatMap((p,i)=>i?[[(p[0]+l[i-1][0])/2,(p[1]+l[i-1][1])/2+(r()-.5)*j],p]:[p]);return poly([...l,[x1,base],[x0,base]])}
// Lines of a map around a hill.
const contour=(cx,cy,r,seed)=>{const n=14,a=dice(seed),b=a()*6,c=a()*6,pts=Array.from({length:n},(_,i)=>{const t=i/n*Math.PI*2,k=r*(1+.16*Math.sin(t*2+b)+.09*Math.sin(t*3+c));return [cx+Math.cos(t)*k*1.2,cy+Math.sin(t)*k]});return {closed:true,points:pts.map((p,i)=>{const q=pts[(i+1)%n],o=pts[(i+n-1)%n],dx=(q[0]-o[0])/6,dy=(q[1]-o[1])/6;return pointOf(...p,-dx,-dy,dx,dy)})}}
const surf=(y,deep,n,x0=0,x1=W)=>{const s=(x1-x0)/n,pts=[];for(let i=0;i<=n;i++){const x=x0+i*s;pts.push(pointOf(x,y,-s*.32,-deep*.1,s*.1,-deep*.9));if(i<n)pts.push(pointOf(x+s*.62,y-deep,-s*.2,-deep*.12,s*.12,deep*.1),pointOf(x+s*.52,y-deep*.42,s*.18,-deep*.12,-s*.04,deep*.4))}return {closed:true,points:[...pts,pointOf(x1,H),pointOf(x0,H)]}}

// The same tools make the lettering in letters.js.
export const kit={T,S,G,P,fx,ink,white}
export const library=[
 {id:'motorsport',name:'Apex Union Racing',group:'Motorsport',place:'back',garment:'tee',colors:[['Jet Black','#1b1b1d'],['Off White','#efece4']],make:()=>[
  G('Speed lines',Array.from({length:9},(_,i)=>P('Line',poly([[250+i*70,2050+i*190],[4300-(i*137)%700,2050+i*190],[4260-(i*137)%700,2050+i*190+70-i*4],[225+i*70,2050+i*190+70-i*4]]),i%3===1?white:'#e11d2a')),{mask:cut(box(0,1700,W,2500))}),
  T('Number','27','Racing Sans One',2300,2850,3300,white,{italic:true},{fx:fx(['stroke',{width:46,ink}],['stroke',{width:40,ink:'#e11d2a'}],['extrude',{by:170,angle:35,color:'#7d0d16',shade:.3}])}),
  T('Team name','APEX UNION','Racing Sans One',2250,1230,3900,'#e11d2a',{},{warp:{kind:'rise',bend:.28},fx:fx(['stroke',{width:30,ink:white}])}),
  S('Checkered flag','rect',2250,4330,3900,260,white,{fx:fx(['pattern',{look:'checker',size:260,color:ink}])}),T('Line below','ENDURANCE RACING DIVISION','Saira Stencil One',2250,4700,3900,white,{spacing:.04}),T('Small print','BUILT FOR THE LAST LAP  /  EST. 2026','JetBrains Mono',2250,4960,2700,'#a9adb5',{weight:600})]},
 {id:'vintage',name:'Lake Orrin Lodge',group:'Vintage',place:'back',garment:'tee',colors:[['Sand','#d3c1a1'],['Off White','#efece4'],['Chocolate Brown','#4a3026']],make:()=>[
  G('Badge',[S('Sun rays','star',2250,2500,3500,3500,'#e8a23a',{sides:24,inner:.62}),S('Sky','ellipse',2250,2500,2500,2500,'#f2d9a2'),S('Sun','ellipse',2250,2230,1050,1050,'#c4472b'),
   G('Lake',[P('Far mountains',ridge(7,900,3600,2150,700,3900),'#7b8f7a'),P('Near mountains',ridge(21,900,3600,2450,620,3900),'#3f5a4c'),S('Water','rect',2250,3420,2700,900,'#24473f'),...[3060,3190,3340].map((y,i)=>S('Glint','round',2250,y,1500-i*380,34,'#f2d9a2',{radius:1}))],{mask:cut(disc(2250,2500,1250))}),
   S('Rim','ellipse',2250,2500,2500,2500,null,{stroke:'#4a2a18',strokeWidth:60})],{fx:fx(['worn',{amount:.22,size:800}],['grain',{amount:.22,cut:true}])}),
  T('Name','LAKE ORRIN','Rye',2250,740,3700,'#4a2a18',{},{warp:{kind:'arc',bend:.32},fx:fx(['worn',{amount:.25,size:600}])}),T('Below','LODGE & CANOES','Alfa Slab One',2250,4500,3500,'#c4472b',{},{fx:fx(['worn',{amount:.28,size:600}])}),T('Small print','QUIET WATER SINCE 1974','Oswald',2250,4880,2100,'#4a2a18',{weight:600,spacing:.14})]},
 {id:'gothic',name:'Nocturne Order',group:'Gothic',place:'back',garment:'hoodie',colors:[['Jet Black','#1b1b1d'],['Washed Black','#3a3a3d']],make:()=>{const arch=(k,y)=>({closed:true,points:[pointOf(2250-k,y),pointOf(2250-k,4400),pointOf(2250+k,4400),pointOf(2250+k,y),pointOf(2250,y-k*1.75,k*.62,k*.45,-k*.62,k*.45)].map((p,i)=>i===3?pointOf(2250+k,y,0,0,0,-k*.75):i===0?pointOf(2250-k,y,0,-k*.75,0,0):p)});return [
  G('Window',[P('Frame',[arch(1500,2650),arch(1390,2680)],'#cfcbd6'),P('Inner frame',[arch(1300,2700),arch(1260,2710)],'#8a5cf0'),...[0,60,120].map(a=>S('Thorn','sigil',2250,2850,2300,2300,a?'#4b3a72':'#cfcbd6',{turn:a})),S('Moon','ellipse',2250,2850,900,900,'#cfcbd6'),S('Shadow of the moon','ellipse',2400,2760,820,820,'#17131f')],{fx:fx(['glow',{color:'#6c3df0',blur:190,spread:0},{opacity:.55}])}),
  T('Name','Nocturne','UnifrakturCook',2250,4050,4200,'#f2eff7',{weight:700},{fx:fx(['stroke',{width:44,ink:'#17131f'}],['cracks',{amount:.22,size:900}])}),T('Line above','Order of the Late Hour','Pirata One',2250,4700,2700,'#cfcbd6',{spacing:.03}),T('Small print','NO SUN  ·  NO SAINTS  ·  NO SLEEP','Pirata One',2250,5040,2300,'#8a5cf0',{spacing:.1})]}},
 {id:'y2k',name:'Hyperlux 2000',group:'Y2K',place:'front',garment:'tee',colors:[['White','#f4f4f2'],['Baby Blue','#b9d3ee'],['Jet Black','#1b1b1d']],make:()=>[
  G('Orbit',[S('Ring one','ellipse',2250,2500,4000,1350,null,{stroke:'#1f6bff',strokeWidth:60,turn:-18}),S('Ring two','ellipse',2250,2500,4000,1350,null,{stroke:'#9ec5ff',strokeWidth:34,turn:22})]),
  S('Chrome star','star',2250,2500,3000,3000,'#cfd6e2',{sides:4,inner:.3,fx:fx(['chrome',{look:'liquid',depth:240,wave:.4}],['stroke',{width:26,ink:'#0b1b46'}])}),...[[820,1300,520],[3780,3650,620],[3650,1150,320]].map(([x,y,s])=>S('Sparkle','star',x,y,s,s,'#1f6bff',{sides:4,inner:.24})),
  T('Name','HYPERLUX','Dela Gothic One',2250,2600,4200,'#ffffff',{italic:true},{fx:fx(['blendin',{ink:{kind:'linear',angle:90,stops:[[0,'#ffffff',1],[.5,'#9ec5ff',1],[1,'#1f6bff',1]]}}],['stroke',{width:40,ink:'#0b1b46'}],['stroke',{width:22,ink:'#ffffff'}],['shadow',{by:70,blur:0,color:'#0b1b46'},{opacity:1}])}),
  T('Below','digital dreams department','Space Grotesk',2250,4500,3300,'#1f6bff',{weight:700}),T('Small print','VER 2.000 / PLEASE STAND BY','JetBrains Mono',2250,4800,2300,'#0b1b46',{weight:600})]},
 {id:'wave',name:'Shiokaze Surf',group:'Japanese-inspired',place:'back',garment:'tee',colors:[['Off White','#efece4'],['Navy','#1c2740']],make:()=>[
  G('Print',[S('Sky','rect',2250,2550,3300,4100,'#f3e6cf'),S('Sun','ellipse',2250,1750,1900,1900,'#d8352a',{fx:fx(['blendin',{ink:{kind:'linear',angle:90,stops:[[0,'#d8352a',1],[1,'#f08a4b',1]]}}])}),...[1500,1700,1870].map((y,i)=>S('Mist','round',1500+i*760,y,1500-i*240,70,'#f3e6cf',{radius:1})),
   P('Wave far',surf(3050,700,3,300,4400),'#6f9fc4'),P('Wave middle',surf(3600,760,2.5,-300,4500),'#2f6799',{fx:fx(['stroke',{width:20,ink:'#f3e6cf'}])}),P('Wave near',surf(4250,620,3,100,4700),'#16325c',{fx:fx(['pattern',{look:'scales',size:330,color:'#3f7fb5',line:.35}],['stroke',{width:24,ink:'#f3e6cf'}])})],{mask:cut(box(600,500,3300,4100)),fx:fx(['paper',{amount:.14,size:300}])}),
  S('Frame','rect',2250,2550,3420,4220,null,{stroke:'#16325c',strokeWidth:46}),T('Name','SHIOKAZE','Dela Gothic One',2250,4920,3420,'#16325c',{spacing:.06}),T('Small print','SALT WIND SURF CLUB','Archivo',2250,5210,2300,'#d8352a',{weight:700,spacing:.16})]},
 {id:'varsity',name:'Fernhill Eighty-Four',group:'Varsity',place:'front',garment:'hoodie',colors:[['Heather Grey','#a9abb0'],['Forest','#1f3d2e'],['Off White','#efece4']],make:()=>[
  T('School','FERNHILL','Graduate',2250,1150,4100,'#efe6cf',{},{warp:{kind:'arch',bend:.38},fx:fx(['stroke',{width:34,ink:'#1f3d2e'}],['stroke',{width:26,ink:'#efe6cf'}],['stroke',{width:16,ink:'#1f3d2e'}])}),
  T('Year','84','Graduate',2250,2900,2900,'#1f3d2e',{},{fx:fx(['stroke',{width:50,ink:'#efe6cf'}],['stroke',{width:34,ink:'#1f3d2e'}],['cracks',{amount:.2,size:900}])}),
  G('Ribbon',[P('Ends',[poly([[350,4120],[1100,4120],[1100,4620],[350,4620],[560,4370]]),poly([[4150,4120],[3400,4120],[3400,4620],[4150,4620],[3940,4370]])],'#163022'),S('Band','rect',2250,4270,3100,520,'#1f3d2e'),T('Words','ATHLETIC DEPT.','Graduate',2250,4270,2700,'#efe6cf',{spacing:.05})]),...[650,3850].map(x=>S('Star','star',x,3000,520,520,'#1f3d2e',{sides:5,inner:.42}))]},
 {id:'athletic',name:'Tempo Run Club',group:'Athletic',place:'front',garment:'tee',colors:[['White','#f4f4f2'],['Navy','#1c2740']],make:()=>[
  G('Track',Array.from({length:5},(_,i)=>S('Lane '+(i+1),'round',2250,2450,3900-i*440,2700-i*440,null,{radius:1,stroke:i===2?'#ff4b2b':'#1c2740',strokeWidth:i===2?150:70})),{mask:cut([box(0,0,W,1950),box(0,2950,W,2000)])}),
  T('Name','TEMPO','Archivo',2250,2455,4200,'#ff4b2b',{weight:900,italic:true,spacing:-.03}),T('Below','RUN CLUB','Bebas Neue',2250,4350,2700,'#1c2740',{spacing:.18}),T('Small print','FIVE LANES. NO SHORTCUTS.','Archivo',2250,4780,2300,'#1c2740',{weight:600,spacing:.06})]},
 {id:'typography',name:'More Is More',group:'Typography',place:'back',garment:'tee',colors:[['Jet Black','#1b1b1d'],['White','#f4f4f2']],make:()=>[
  ...['MORE','IS','MORE'].map((t,i)=>T('Line '+(i+1),t,'Anton',2250,[1150,2620,4090][i],i===1?1500:4100,i===1?'#ff5a36':'#f4efe4',{},{...(i===0&&{warp:{kind:'bulge',bend:.35}}),...(i===2&&{warp:{kind:'squeeze',bend:.35}})})),...[650,3850].map(x=>T('Echo','is is is is','Playfair Display',x,2620,1100,'#f4efe4',{weight:500,italic:true})),T('Small print','A SHIRT WITH TOO MUCH TO SAY','JetBrains Mono',2250,5080,3000,'#ff5a36',{weight:600})]},
 {id:'luxury',name:'Maison Orvelle',group:'Luxury',place:'front',garment:'hoodie',colors:[['Jet Black','#1b1b1d'],['Forest','#1f3d2e'],['Off White','#efece4']],make:()=>{const gold={fx:fx(['metal',{metal:'gold',brush:.15,shine:.45}])};return [
  G('Monogram',[S('Ring','ellipse',2250,1900,1900,1900,null,{stroke:'#d9b25f',strokeWidth:26}),S('Inner ring','ellipse',2250,1900,1740,1740,null,{stroke:'#d9b25f',strokeWidth:9}),T('M','M','Playfair Display',2080,1880,900,'#d9b25f',{weight:400}),T('O','O','Playfair Display',2520,1960,760,'#d9b25f',{weight:400,italic:true}),...Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return S('Pearl','ellipse',2250+Math.cos(a)*1090,1900+Math.sin(a)*1090,i%6?34:78,i%6?34:78,'#d9b25f')})],gold),
  T('Name','MAISON ORVELLE','Playfair Display',2250,3500,3700,'#d9b25f',{weight:500,spacing:.2},gold),S('Rule','rect',2250,3790,900,9,'#d9b25f'),T('Small print','Atelier de nuit','Playfair Display',2250,3990,900,'#d9b25f',{italic:true})]}},
 {id:'industrial',name:'Unit 09 Fabrication',group:'Industrial',place:'back',garment:'hoodie',colors:[['Charcoal','#4b4d52'],['Jet Black','#1b1b1d']],make:()=>{const r=dice(9);return [
  S('Hazard band','rect',2250,620,3900,420,'#f2c230',{fx:fx(['pattern',{look:'stripes',size:360,angle:45,color:ink}])}),T('Unit','UNIT','Saira Stencil One',1500,1500,2350,white,{}),T('Number','09','Saira Stencil One',2250,2850,3900,'#f2c230',{},{fx:fx(['worn',{amount:.24,size:700}])}),
  G('Drawing',[S('Axis','rect',2250,2850,4100,8,white),S('Axis down','rect',2250,2850,8,2300,white),S('Circle','ellipse',2250,2850,2150,2150,null,{stroke:white,strokeWidth:10,dash:[60,30]})],{opacity:.75}),T('Spec','LOAD 2400 KG\nTOL. ±0.05 MM\nSHIFT 3 / LINE B','JetBrains Mono',3480,1500,1450,white,{weight:600,align:'left',line:1.35}),
  T('Name','FABRICATION WORKS','Saira Stencil One',2250,4260,3900,white),P('Code',Array.from({length:46}).reduce((o,_,i)=>{const w=12+Math.floor(r()*3)*18;if(o.x>2350)return o;o.list.push(box(o.x,4550,w,420));o.x+=w+16+Math.floor(r()*2)*18;return o},{x:300,list:[]}).list,white),T('Serial','STK-09-2026-117','JetBrains Mono',3380,4640,1650,white,{weight:600}),T('Warning','WEAR YOUR GLOVES','Saira Stencil One',3380,4850,1650,'#f2c230')]}},
 {id:'grunge',name:'Static Youth',group:'Grunge',place:'back',garment:'tee',colors:[['Washed Black','#3a3a3d'],['Off White','#efece4']],make:()=>[
  G('Noise',[S('Block','rect',2250,2500,3700,2900,'#e9e4d8',{turn:-2,fx:fx(['edges',{depth:90,size:160}],['paper',{amount:.4,size:380}])}),S('Eye','star',2250,2500,2700,2700,'#17171a',{sides:9,inner:.55,turn:8,fx:fx(['displace',{by:120,size:300}])}),S('Iris','ellipse',2250,2500,900,900,'#c8102e',{fx:fx(['halftone',{size:80,own:true,contrast:.3}])}),S('Pupil','ellipse',2250,2500,380,380,'#e9e4d8')],{fx:fx(['glitch',{by:150,size:120,amount:.3,split:0}])}),
  T('Top','STATIC','Rubik Glitch',2250,850,4100,'#e9e4d8'),T('Bottom','YOUTH','Rubik Glitch',2250,4400,4100,'#c8102e',{},{fx:fx(['erode',{depth:20,holes:.3}])}),T('Scrawl','turn it up until it breaks','Caveat Brush',2250,5080,3300,'#e9e4d8')]},
 {id:'minimal',name:'Still Object',group:'Minimal',place:'chest',garment:'tee',colors:[['Off White','#efece4'],['Sand','#d3c1a1'],['Charcoal','#4b4d52']],make:()=>[
  S('Dot','ellipse',2250,2100,1500,1500,ink),S('Line','rect',2250,3150,1500,24,ink),T('Name','Still Object','Space Grotesk',2250,3560,1500,ink,{weight:500}),T('Small print','one of one thing','Space Grotesk',2250,3860,900,ink,{weight:400})]},
 {id:'abstract',name:'Form Study No. 4',group:'Abstract',place:'back',garment:'tee',colors:[['White','#f4f4f2'],['Jet Black','#1b1b1d']],make:()=>{const soft=(a,b,angle)=>({kind:'linear',angle,stops:[[0,a,1],[1,b,1]]});return [
  G('Forms',[S('Quarter','rect',1350,1450,1800,1800,soft('#ff7a45','#d8352a',60)),S('Half','ellipse',3150,1450,1800,1800,soft('#1f4fd8','#0b1b46',90)),S('Bar','round',1350,3250,1800,820,soft('#f2c230','#ff7a45',0),{radius:1}),S('Drop','triangle',3150,3250,1800,1650,soft('#0f7a5a','#0a3b33',90)),S('Moon','ellipse',1350,1450,1000,1000,soft('#f4efe4','#f2c230',90)),S('Eye','ellipse',3150,1450,620,620,'#ff7a45'),S('Beam','round',1350,4060,1800,480,soft('#0b1b46','#1f4fd8',0),{radius:1}),...[0,1,2,3].map(i=>S('Step','rect',2475+i*450,4250,360,140,'#ff7a45'))],{fx:fx(['grain',{amount:.3,mono:true}])}),
  T('Name','Form Study No. 4','Space Grotesk',1350,4640,1800,'#d8352a',{weight:600}),T('Small print','SIX SHAPES, ONE AFTERNOON','JetBrains Mono',3150,4640,1700,'#d8352a',{weight:500})]}},
 {id:'outdoor',name:'High Pass Trail',group:'Outdoor',place:'back',garment:'hoodie',colors:[['Forest','#1f3d2e'],['Sand','#d3c1a1']],make:()=>[
  G('Map lines',Array.from({length:10},(_,i)=>P('Height '+(i+1)*200,contour(2250,2350,300+i*190,4),null,{stroke:'#e9dcc0',strokeWidth:i%4===3?26:12})),{opacity:.55,mask:cut(disc(2250,2400,1850))}),
  G('Mountain',[P('Rock',ridge(33,900,3600,1500,1500,3300),'#e9dcc0'),P('Snow shade',ridge(35,1250,3350,2150,900,3300),'#d8713a'),P('Trees',Array.from({length:15},(_,i)=>{const x=880+i*195,t=520+(i*97)%260;return poly([[x,3300-t],[x+120,3300],[x-120,3300]])}),'#12261c')]),
  T('Name','HIGH PASS','Holtwood One SC',2250,3850,4000,'#e9dcc0',{},{fx:fx(['worn',{amount:.2,size:600}])}),T('Below','TRAIL & SHELTER CREW','Oswald',2250,4350,3300,'#d8713a',{weight:600,spacing:.08}),T('Place','ELEV. 2,840 M   46.02 N   7.74 E','JetBrains Mono',2250,4680,2600,'#e9dcc0',{weight:500})]},
 {id:'skate',name:'Curb Club',group:'Skateboarding',place:'back',garment:'tee',colors:[['Jet Black','#1b1b1d'],['White','#f4f4f2']],make:()=>[
  S('Floor','rect',2250,3900,4300,1500,white,{warp:{kind:'corners',points:[[.28,0],[.72,0],[0,1],[1,1]]},fx:fx(['pattern',{look:'checker',size:560,color:'#3a7bff'}])}),
  G('Board',[S('Deck','round',2250,2450,3600,760,'#ff8fb1',{radius:1,fx:fx(['stroke',{width:44,ink}])}),T('On the deck','CURB','Bungee Shade',2250,2450,1700,ink),...[1150,3350].flatMap(x=>[S('Truck','round',x,2900,260,200,'#c9ccd2',{radius:.3,fx:fx(['stroke',{width:30,ink}])}),S('Wheel','ellipse',x,3080,460,460,'#f2c230',{fx:fx(['stroke',{width:40,ink}])}),S('Bearing','ellipse',x,3080,150,150,ink)])],{fx:fx(['stroke',{width:34,ink:white}])}),
  T('Name','CURB CLUB','Alfa Slab One',2250,1150,4100,white,{},{warp:{kind:'wave',bend:.4},fx:fx(['stroke',{width:40,ink}],['extrude',{by:150,angle:60,color:'#3a7bff',shade:.2}])}),T('Scrawl','no comply, no problem','Caveat Brush',2250,4980,3300,'#ff8fb1')]}
]
const own=l=>{ // A path sits around its own middle, like every other layer.
 if(l.type!=='path')return l;let a=1/0,b=1/0,c=-1/0,d=-1/0;for(const s of l.path)for(const p of s.points){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}const x=(a+c)/2,y=(b+d)/2;return {...l,m:put(x,y),path:l.path.map(s=>({...s,points:s.points.map(p=>[p[0]-x,p[1]-y,...p.slice(2)])}))}
}
// The layers, from the back to the front. Letters get the size that fills their width.
export async function build(t){
 const out=[],texts=[],walk=(l,parent)=>{const {layers,wide,high,turn,...rest}=own(l),id=uid(),got={...rest,id,parent,visible:true};if(rest.fx)got.fx=cleanFx(rest.fx);out.push(got);if(wide)texts.push([got,wide,high]);for(const x of layers||[])walk(x,id)}
 for(const l of t.make())walk(l,null);await Promise.all(texts.map(([l])=>loadFont(l.text.font,l.text.weight||400)))
 const {layers}=cleanDesign({id:uid(),name:t.name,w:W,h:H,layers:out});for(const [{id},wide,high] of texts){const {text}=layers.find(l=>l.id===id);const now=textSize(text);text.size=Math.round(text.size*Math.min(wide/(now.w||wide),high?high/(now.h||high):9))}return layers
}
export async function openDesign(app,t){
 const s=app.state,fresh=!s.project.layers.length&&!s.project.designs?.length,layers=await build(t);if(fresh&&s.project.garment!==t.garment)await app.garment(t.garment);app.space.go('design')
 const d=E.newDesign(app,{name:t.name,w:W,h:H,layers,place:fresh?t.place:''});if(!d)return
 if(fresh)s.edit('Garment color',p=>{p.name=t.name;const now=activeColorway(p),parts=Object.keys(now.colors);p.colorways=t.colors.map(([name,c],i)=>({...structuredClone(now),id:i?uid():now.id,name,colors:Object.fromEntries(parts.map(k=>[k,garmentParts[p.garment]?.own?.[k]||c]))}))},{merge:'New artboard'})
 app.space.desk.reset();app.tell(fresh?'“'+t.name+'” is yours to change. It is a copy, so the original stays as it is.':'“'+t.name+'” is a new artboard in this project.')
}
export const designCards=pick=>library.map(t=>h('button.card',{type:'button','data-group':t.group,onclick:()=>pick(t)},h('img',{src:'/design-template-'+t.id+'.webp',alt:'',loading:'lazy',width:'400',height:'480'}),h('b',{},t.name),h('small',{},t.group)))
export function openLibrary(app){
 let on='';const cards=designCards(t=>{d.close();openDesign(app,t)}),bar=h('div.chips',{role:'group','aria-label':'Styles'}),paint=()=>{bar.replaceChildren(...['',...library.map(t=>t.group)].map(g=>button(g||'All',()=>{on=g;paint()},{'aria-pressed':String(on===g)})));for(const c of cards)c.hidden=!!on&&c.dataset.group!==on};paint()
 const d=dialog('Designs to start from',h('div.library',{},bar,h('div.cards.many',{},cards),note('Every letter, shape and effect can be changed. The brands are made up. Before you sell a design, make it your own.')),{cls:'wide'})
}
