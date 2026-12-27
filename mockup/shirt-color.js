// Outlines in the source shoot's coordinates. The second pose starts at x=794.
// Keep skin, accessories and the background outside the dye layer.
const cuts={
 kai:'M342 227 Q355 267 408 266 Q457 266 468 225 L493 239 Q557 261 584 290 Q614 322 638 368 Q661 414 705 580 Q679 584 646 605 L647 595 Q568 607 571 629 L565 622 Q585 749 589 801 Q561 828 564 876 Q492 878 446 869 Q311 876 241 879 Q243 828 216 792 Q220 707 239 628 L234 631 Q235 614 160 601 L159 612 L102 588 Q144 446 173 370 Q208 305 230 290 L323 237 Z',
 kaistep:'M1118 231 Q1128 275 1180 269 Q1238 265 1247 216 Q1272 227 1312 238 Q1362 254 1400 302 Q1432 321 1457 377 Q1498 435 1539 550 L1483 576 L1490 562 Q1425 573 1401 589 Q1392 565 1394 532 L1380 521 Q1379 582 1395 613 Q1397 630 1375 650 Q1363 668 1372 681 Q1351 706 1320 748 Q1283 800 1245 827 Q1164 877 1009 885 Q1010 861 1007 840 Q1003 809 1017 766 Q1025 742 1016 708 L1024 657 L1020 658 Q1021 643 944 627 L943 634 L889 614 Q932 456 957 391 Q980 337 1034 302 Q1086 265 1118 231Z',
 nova:'M342 235 Q364 265 411 263 Q457 261 468 236 Q494 251 549 264 Q583 272 599 304 Q668 431 710 594 L627 627 L627 619 Q566 630 564 644 Q556 704 581 774 Q581 794 571 835 L570 908 Q460 894 396 890 Q343 890 222 905 L224 836 Q217 813 208 798 Q201 777 214 738 Q235 657 232 635 Q224 621 171 610 L170 627 L97 595 Q144 443 165 396 Q205 306 232 278 Q250 266 314 250 Z',
 novastep:'M1111 240 Q1120 267 1163 261 Q1217 258 1233 222 Q1252 232 1316 241 Q1340 244 1365 270 Q1451 366 1522 550 Q1476 590 1424 605 L1436 574 Q1374 578 1369 590 L1358 615 Q1347 641 1323 674 L1300 705 Q1255 767 1206 795 Q1166 814 1100 803 Q1010 791 990 853 Q979 825 982 803 Q972 763 985 715 L1001 649 L994 646 L994 638 Q981 628 927 612 L926 617 L878 599 Q921 461 946 403 Q985 315 1006 294 Q1035 274 1085 257Z'
}

export function dye(ctx,model,color){
 if(!Object.hasOwn(cuts,model.id)||!/^#[0-9a-f]{6}$/i.test(color))return false
 const {width,height}=ctx.canvas
 const layer=document.createElement('canvas')
 layer.width=width;layer.height=height
 const work=layer.getContext('2d')
 const image=ctx.getImageData(0,0,width,height),pixels=image.data
 // Map the cotton's exposure to the chosen dye. Leave headroom for
 // highlights even on white and preserve reflected light in dark dyes.
 const base=model.series==='Nova'?140:119
 const channels=[1,3,5].map(offset=>{
  const value=parseInt(color.slice(offset,offset+2),16)
  return Uint8ClampedArray.from({length:256},(_,l)=>{
   const light=l/base,ink=12+value*.84
   const diffuse=ink*light**.88+Math.max(0,light-1)*23
   return diffuse<224?diffuse:224+31*Math.tanh((diffuse-224)/31)
  })
 })
 for(let i=0;i<pixels.length;i+=4){
  const l=(pixels[i]*3+pixels[i+1]*6+pixels[i+2])/10|0
  pixels[i]=channels[0][l];pixels[i+1]=channels[1][l];pixels[i+2]=channels[2][l]
 }
 work.putImageData(image,0,0)
 ctx.save()
 ctx.scale(width/792,height/990)
 ctx.translate(model.id.endsWith('step')?-794:0,-1)
 ctx.clip(new Path2D(cuts[model.id]))
 ctx.resetTransform()
 ctx.drawImage(layer,0,0)
 ctx.restore()
 layer.width=1
 return true
}
