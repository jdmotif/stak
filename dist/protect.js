// The watermark a designer can put on their pictures, and the rights line under them.
// The server and the prototype draw the same picture from this SVG.
function watermarkSVG(width,height,name){
 // Control characters and broken emoji would make the SVG unreadable.
 const text='© '+String(name).replace(/\p{C}/gu,'').trim()
 const safe=text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const size=Math.max(9,Math.min(width,height)*.036)
 // A generous guess at the width, because the server can't measure text. Wide scripts take a full square per letter.
 const long=[...text].reduce((n,c)=>n+(c.codePointAt(0)>0x2e7f?1.05:.68),0)*size
 const across=size*1.7+long+size*2.2,down=size*8
 const one=(x,y)=>`<g transform="translate(${x} ${y})"><path transform="translate(0 ${-size*.92}) scale(${size/30})" d="M8 1H36L31 9H3ZM5 12H33L28 20H0ZM8 23H36L31 31H3Z"/><text x="${size*1.7}">${safe}</text></g>`
 // The second row starts half a step later, so no part of the picture is left clear.
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><pattern id="m" width="${across}" height="${down}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><g fill="#fff" fill-opacity=".42" stroke="#000" stroke-opacity=".3" stroke-width="${size*.05}" font-family="Arial,Helvetica,'Liberation Sans','DejaVu Sans',sans-serif" font-weight="700" font-size="${size}">${one(0,down*.3)}${one(across/2,down*.8)}${one(-across/2,down*.8)}</g></pattern></defs><rect width="100%" height="100%" fill="url(#m)"/></svg>`
}
const rightsNotice=d=>'© '+(d.created?new Date(d.created).getFullYear()+' ':'')+d.name+'. All rights reserved.'
const watermarkImage=(width,height,name)=>'data:image/svg+xml,'+encodeURIComponent(watermarkSVG(width,height,name))
// The prototype has no server, so the browser draws the watermark there.
async function markPicture(src,name){
 const load=async url=>{const img=new Image();img.src=url;await img.decode();return img}
 const photo=await load(src),canvas=document.createElement('canvas'),pen=canvas.getContext('2d')
 canvas.width=photo.naturalWidth
 canvas.height=photo.naturalHeight
 pen.drawImage(photo,0,0)
 pen.drawImage(await load(watermarkImage(canvas.width,canvas.height,name)),0,0)
 return canvas.toDataURL('image/webp',.9)
}
function mountWatermark(d){
 const box=$('watermark')
 if(!box)return
 box.onchange=async()=>{
  const on=box.checked
  box.disabled=true
  try{
   await api('PATCH',{id:d.id,watermark:on})
   if(routeKey()!=='design/'+d.id)return
   render()
   $('watermark').focus({preventScroll:true})
   toast(on?'Watermark added. Everyone sees it now.':'Watermark removed. Your original picture is back.')
  }catch(err){
   box.checked=!on
   $('listingError').textContent=err instanceof TypeError?'Could not reach STAK. Check your connection and try again.':err.message
  }finally{box.disabled=false}
 }
}
globalThis.protection={watermarkSVG,rightsNotice}
