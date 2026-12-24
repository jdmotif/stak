// Every garment the studio offers. To add one, prepare its model with mockup/prepare/garment.mjs, name its pieces in
// mockup-core.mjs and describe it here. The editor builds its panels, placements and views from this list.
// Places are in centimeters from the middle of a piece: x to the viewer's right, y up.
const L=-Math.PI/2,R=Math.PI/2,B=Math.PI
const view=(yaw=0,zoom=1,x=0,y=0,pitch=0)=>({yaw,pitch,zoom,x,y})
const place=(id,name,panel,x,y,w,h,camera)=>({id,name,panel,x,y,w,h,camera})
export const garments={
 tee:{
  id:'tee',name:'Oversized T-shirt',type:'T-shirt',fit:'Oversized',gender:'Unisex',view:'Front, back and sleeves',version:1,
  about:'Boxy body, dropped shoulders and a thick ribbed collar.',size:'Shown in size L: 76 cm long',
  model:'mockup-tee.glb',normal:'mockup-tee-normal.webp',fabric:'heavy',height:.76,width:.83,
  parts:{front:'Front',back:'Back',sleeveL:'Left sleeve',sleeveR:'Right sleeve',collar:'Collar'},ribs:['collar'],
  panels:{
   front:{name:'Front',area:{x:0,y:-3,w:38,h:50},view:view(0)},back:{name:'Back',area:{x:0,y:2,w:38,h:56},view:view(B)},
   sleeveL:{name:'Left sleeve',area:{x:-1.8,y:0,w:16,h:20},view:view(L,1.9,0,.1)},sleeveR:{name:'Right sleeve',area:{x:1.8,y:0,w:16,h:20},view:view(R,1.9,0,.1)}
  },
  places:[
   place('full-front','Full front','front',0,0,34,42,view(0,1.15)),place('center-chest','Center chest','front',0,11,28,18,view(0,1.6,0,.1)),place('oversized-front','Oversized front','front',0,-3,38,50,view(0,1.1)),
   place('left-chest','Left chest','front',11,13,9,9,view(-.12,2.2,.08,.13)),place('right-chest','Right chest','front',-11,13,9,9,view(.12,2.2,-.08,.13)),place('small-center','Small center','front',0,17,8,5,view(0,2.2,0,.15)),place('hem-front','Bottom hem','front',11,-30,8,6,view(-.12,2.2,.08,-.24)),
   place('full-back','Full back','back',0,3,36,46,view(B,1.15)),place('upper-back','Upper back','back',0,20,30,14,view(B,1.6,0,.15)),place('nape','Below the collar','back',0,30,8,4,view(B,2.6,0,.27)),place('oversized-back','Oversized back','back',0,2,38,56,view(B,1.08)),place('lower-back','Lower back','back',0,-26,26,10,view(B,1.6,0,-.2)),
   place('left-sleeve','Left sleeve','sleeveL',-1.8,1,9,9,view(L,2.2,0,.12)),place('right-sleeve','Right sleeve','sleeveR',1.8,1,9,9,view(R,2.2,0,.12)),place('left-cuff','Left sleeve hem','sleeveL',-1.8,-8,10,3,view(L,2.4,0,.06)),place('right-cuff','Right sleeve hem','sleeveR',1.8,-8,10,3,view(R,2.4,0,.06))
  ]
 },
 hoodie:{
  id:'hoodie',name:'Heavyweight hoodie',type:'Hoodie',fit:'Relaxed',gender:'Unisex',view:'Front, back, sleeves, hood and pocket',version:1,
  about:'Thick pullover with a double hood, front pocket and drawstrings.',size:'Shown in size L: 70 cm long',
  model:'mockup-hoodie.glb',normal:null,fabric:'fleece',height:1,width:1.04,
  parts:{front:'Front',back:'Back',sleeveL:'Left sleeve',sleeveR:'Right sleeve',hood:'Hood',pocket:'Pocket',cuffs:'Cuffs',waistband:'Waistband',cords:'Drawstrings'},ribs:['cuffs','waistband'],
  panels:{
   front:{name:'Front',area:{x:0,y:5,w:38,h:31},view:view(0)},back:{name:'Back',area:{x:0,y:1,w:40,h:54},view:view(B)},
   sleeveL:{name:'Left sleeve',area:{x:0,y:0,w:15,h:46},view:view(L,1.4)},sleeveR:{name:'Right sleeve',area:{x:0,y:0,w:15,h:46},view:view(R,1.4)},
   hoodL:{name:'Hood, left side',area:{x:-1,y:1,w:15,h:17},view:view(L,2.4,0,.35)},hoodR:{name:'Hood, right side',area:{x:1,y:1,w:15,h:17},view:view(R,2.4,0,.35)},
   pocket:{name:'Pocket',area:{x:0,y:0,w:22,h:17},view:view(0,2.2,0,-.32)}
  },
  places:[
   place('center-chest','Center chest','front',0,7,30,20,view(0,1.6,0,.03)),place('full-front','Full front','front',0,5,34,31,view(0,1.45)),
   place('left-chest','Left chest','front',12,12,9,9,view(-.12,2.4,.1,.1)),place('right-chest','Right chest','front',-12,12,9,9,view(.12,2.4,-.1,.1)),
   place('full-back','Full back','back',0,1,38,50,view(B,1.2,0,-.05)),place('upper-back','Upper back','back',0,18,32,14,view(B,1.7,0,.12)),place('oversized-back','Oversized back','back',0,1,40,54,view(B,1.15,0,-.05)),place('lower-back','Lower back','back',0,-24,28,10,view(B,1.7,0,-.3)),
   place('left-sleeve','Left sleeve','sleeveL',0,10,10,10,view(L,2,0,.06)),place('right-sleeve','Right sleeve','sleeveR',0,10,10,10,view(R,2,0,.06)),place('left-sleeve-long','Down the left sleeve','sleeveL',0,-2,9,44,view(L,1.4,0,-.05)),place('right-sleeve-long','Down the right sleeve','sleeveR',0,-2,9,44,view(R,1.4,0,-.05)),
   place('hood-left','Hood, left side','hoodL',-1,1,11,11,view(L,2.6,0,.34)),place('hood-right','Hood, right side','hoodR',1,1,11,11,view(R,2.6,0,.34)),place('pocket','Pocket','pocket',0,0,18,11,view(0,2.4,0,-.3))
  ]
 }
}
export const cameras=[
 ['front','Front',view(0)],['back','Back',view(B)],['left','Left',view(L)],['right','Right',view(R)],['front-left','Front left',view(-.65,1,0,0,.06)],['front-right','Front right',view(.65,1,0,0,.06)],['back-left','Back left',view(B+.65,1,0,0,.06)],['back-right','Back right',view(B-.65,1,0,0,.06)],
 ['angle','Perspective',view(-.62,1.02,0,0,.2)],['low','Hero, low angle',view(-.35,1.05,0,0,-.2)],['above','From above',view(-.3,1,0,0,.42)],['detail','Chest detail',view(-.25,3.2,.03,.1,.05)],['detail-back','Back detail',view(B-.25,3.2,-.03,.12,.05)]
]
// Which color a piece of the model takes.
export const partOf=name=>{const n=name.replace(/-in$/,'');return n==='hoodL'||n==='hoodR'?'hood':n==='cuffL'||n==='cuffR'?'cuffs':n}
