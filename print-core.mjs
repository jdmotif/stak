// What different ways of printing usually ask for. These are starting points, not rules: every printer has numbers of its own, and the
// designer can put those in. Only plain data, used by the project's rules and by Print Check.
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},num=(v,a,b,or)=>typeof v==='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):or
const text=(v,max,or='')=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,max):or
const m=(name,about,ppi,line,gap,colors,w,h,soft,blends,clear=true)=>({name,about,spec:{ppi,line,gap,colors,w,h,soft,blends,clear}})
// ppi: dots per inch at the printed size. line and gap: the thinnest part and the smallest opening, in millimeters. colors: 0 for any
// number. w and h: the largest print, in centimeters. soft: see-through parts are fine. blends: smooth color changes are fine.
export const methods={
 dtf:m('DTF','Printed on film with a layer of glue, then pressed on',300,.4,.4,0,40,50,false,true),
 dtg:m('DTG','Ink printed straight into the cloth',300,.3,.3,0,35,45,true,true),
 screen:m('Screen printing','One screen for every ink',300,.4,.5,6,35,45,false,false),
 embroidery:m('Embroidery','Stitched with thread',300,1,1,12,30,30,false,false),
 sublimation:m('Sublimation','Dye that turns into the fibers of light polyester',200,.3,.3,0,100,140,true,true,false),
 transfer:m('Heat transfer','A printed sheet that is pressed on',300,.5,.5,0,28,40,false,true),
 vinyl:m('Vinyl cutting','Shapes cut out of colored film',300,1,1,3,30,45,false,false),
 general:m('General artwork','Transparent artwork, for any way of printing',300,0,0,0,100,140,true,true)
}
const bounds={ppi:[30,1200],line:[0,20],gap:[0,20],colors:[0,40],w:[1,300],h:[1,300]}
export function cleanPrint(input){
 const v=object(input),method=Object.hasOwn(methods,v.method)?v.method:'dtf',s=object(v.spec),spec={}
 for(const [k,d] of Object.entries(methods[method].spec))spec[k]=typeof d==='boolean'?typeof s[k]==='boolean'?s[k]:d:num(s[k],...bounds[k],d);spec.colors=Math.round(spec.colors)
 return {method,name:text(v.name,40).trim(),spec}
}
// ----- Separating artwork into inks
export const plateLimit=12
const hex=(v,or)=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v)?v.toLowerCase():or
// Dots of different inks lie at different angles, so they do not form a pattern together.
export const dotAngles=[22.5,52.5,82.5,7.5,37.5,67.5]
export function cleanSep(input){
 const v=object(input),seen=new Set(),inks=[];for(const i of (Array.isArray(v.inks)?v.inks:[]).slice(0,plateLimit).map(object)){const c=hex(i.color,null);if(!c||seen.has(c))continue;seen.add(c);inks.push({color:c,name:text(i.name,40).trim(),on:i.on!==false,angle:num(i.angle,0,180,dotAngles[inks.length%dotAngles.length])})}
 if(!inks.length)return null
 const b=object(v.base);return {inks,way:v.way==='dots'?'dots':'solid',lpi:num(v.lpi,10,85,45),spread:num(v.spread,0,2,0),marks:v.marks!==false,base:{on:!!b.on,color:hex(b.color,'#ffffff'),choke:num(b.choke,0,3,.3),dark:b.dark!==false}}
}
