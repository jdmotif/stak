// Looks for things that often go wrong in print. The results are advice, not a promise about a printer.
import {dpiGrade,dpiOf} from '../mockup-core.mjs'
import {areaOf,extent} from './layers.js'
export function check(project){
 const out=[],say=(level,layer,title,text)=>out.push({level,layer:layer?.id,name:layer?.name,title,text})
 for(const l of project.layers){
  if(!l.visible)continue
  const a=areaOf(project,l.panel),e=extent(l),over=Math.max(l.x+e.w/2-a.x-a.w/2,a.x-a.w/2-l.x+e.w/2,l.y+e.h/2-a.y-a.h/2,a.y-a.h/2-l.y+e.h/2)
  if(l.type==='art'&&project.art[l.art]){
   const art=project.art[l.art],dpi=Math.round(dpiOf(art,l)),grade=dpiGrade(dpi)
   if(art.type==='image/svg+xml')say('good',l,'Vector artwork','The original drawing has no fixed resolution. The studio works with a copy of up to 4096 pixels.')
   else if(grade==='good')say('good',l,dpi+' DPI','Sharp enough for most print methods at this size.')
   else say(grade,l,dpi+' DPI',grade==='fair'?'Fine for soft or distressed prints. Aim for 300 DPI for crisp detail.':'Likely to look blurry or blocky in print. Use a larger file or make it smaller.')
   if(!art.alpha&&l.effect.type!=='standard'||!art.alpha&&art.type==='image/jpeg')say('info',l,'Solid background','This picture has no transparent parts, so its background prints too.')
   if(Math.abs(l.w/l.h-art.w/art.h)>.02*art.w/art.h)say('info',l,'Stretched artwork','The width and height no longer match the original file.')
  }
  if(l.type==='design'){
   const board=project.designs?.find(d=>d.id===l.design);if(board){const dpi=Math.round(dpiOf(board,l));say(dpiGrade(dpi),l,dpi+' DPI artboard',dpiGrade(dpi)==='good'?'The artboard is sharp enough for this size.':'Make the artboard larger or print it smaller. Aim for 300 DPI.')
    for(const v of board.layers)if(v.type==='image'&&v.visible&&project.art[v.art]){const real=Math.round(dpi/Math.sqrt(Math.abs(v.m[0]*v.m[3]-v.m[1]*v.m[2])));if(real<150)say('low',l,'Enlarged picture: '+real+' DPI','“'+v.name+'” inside this artboard is stretched beyond its own pixels and may look soft.')}}
  }
  if(over>.3)say('fair',l,'Outside the print area',over.toFixed(1)+' cm goes past the usual print area. Ask your printer if they can print there.')
  else if(over>-1.5&&!['fill','texture'].includes(l.type))say('info',l,'Close to the edge','Less than 1.5 cm from the edge of the print area.')
  if(l.type==='text'&&l.text.size*.7<.35)say('fair',l,'Very small text','Letters under 3 to 4 mm can fill in or break up.')
  if(l.effect.type==='embroidery'&&(l.text?.size<1||Math.min(l.w,l.h)<1))say('fair',l,'Small for embroidery','Stitches need about 1 cm or more to stay readable.')
  if(l.effect.type==='embroidery'&&l.w*l.h>700)say('info',l,'Large embroidery','Big stitched areas get heavy and stiff. A patch or print may suit better.')
 }
 return out
}
export const worst=list=>list.some(x=>x.level==='low')?'low':list.some(x=>x.level==='fair')?'fair':'good'
