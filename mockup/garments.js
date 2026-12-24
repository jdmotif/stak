// Every garment the studio offers. To add one, prepare its model with mockup/prepare/garment.mjs, name its pieces in
// mockup-core.mjs and describe it here. The editor builds its panels, placements and views from this list.
// Places are in centimeters from the middle of a piece: x to the viewer's right, y up.
const L=-Math.PI/2,R=Math.PI/2,B=Math.PI
const view=(yaw=0,zoom=1,x=0,y=0,pitch=0)=>({yaw,pitch,zoom,x,y})
const place=(id,name,panel,x,y,w,h,camera)=>({id,name,panel,x,y,w,h,camera})
export const cameras=[
 ['front','Front',view(0)],['back','Back',view(B)],['left','Left',view(L)],['right','Right',view(R)],['front-left','Front left',view(-.65,1,0,0,.06)],['front-right','Front right',view(.65,1,0,0,.06)],['back-left','Back left',view(B+.65,1,0,0,.06)],['back-right','Back right',view(B-.65,1,0,0,.06)],
 ['angle','Perspective',view(-.62,1.02,0,0,.2)],['low','Hero, low angle',view(-.35,1.05,0,0,-.2)],['above','From above',view(-.3,1,0,0,.42)],['detail','Chest detail',view(-.25,3.2,.03,.1,.05)],['detail-back','Back detail',view(B-.25,3.2,-.03,.12,.05)]
]
// A product that is no top names its own close views, and can change the shared ones.
const views=(close,change={})=>[...cameras.slice(0,-2).map(c=>change[c[0]]?[c[0],c[1],change[c[0]]]:c),...close]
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
 },
 cap:{
  id:'cap',name:'Baseball cap',type:'Headwear',fit:'Structured',gender:'Unisex',view:'Front, both sides, back and brim',version:1,
  about:'Six panels, a curved brim with eight rows of stitching and an adjustable strap.',size:'Shown in one size: 58 cm around',
  model:'mockup-cap.glb',normal:null,fabric:'twill',height:.2,width:.22,floor:-.071,deep:.3,cloths:{stitch:'cotton',band:'cotton',strap:'twill'},
  parts:{front:'Front',sideL:'Left side',sideR:'Right side',back:'Back',brim:'Brim',underbrim:'Under the brim',button:'Button and air holes',strap:'Strap',band:'Sweatband',stitch:'Stitching'},ribs:[],
  sides:{front:'front',back:'back',left:'sideL',right:'sideR'},
  panels:{
   front:{name:'Front',area:{x:0,y:-1,w:13,h:7.8},view:view(0,1.3,0,.01,.05)},back:{name:'Back',area:{x:0,y:-2.7,w:13,h:3.6},view:view(B,1.3,0,.01,.08)},
   sideL:{name:'Left side',area:{x:0,y:-1.6,w:8,h:7},view:view(L,1.3,0,.01,.05)},sideR:{name:'Right side',area:{x:0,y:-1.6,w:8,h:7},view:view(R,1.3,0,.01,.05)},
   brim:{name:'Brim',area:{x:0,y:-.2,w:13,h:5.4},view:view(0,1.3,0,-.15,.95)}
  },
  places:[
   place('front','Front','front',0,-1,11,6.4,view(0,1.7,0,.01,.05)),place('front-large','Large front','front',0,-1,13,7.8,view(0,1.5,0,.01,.05)),place('front-small','Small front','front',0,-1.8,6,3.5,view(0,2,0,0,.05)),
   place('left-side','Left side','sideL',0,-2,6.5,4.5,view(L,1.8,0,0,.05)),place('right-side','Right side','sideR',0,-2,6.5,4.5,view(R,1.8,0,0,.05)),place('back','Back','back',0,-2.7,10,2.8,view(B,1.8,0,.01,.08)),place('brim','Brim','brim',0,-.2,9,3.6,view(0,1.7,0,-.17,.95))
  ],
  cameras:views([['detail','Front detail',view(-.35,2.6,0,.01,.08)],['detail-back','Strap detail',view(B-.3,2.6,0,-.03,.05)]],{front:view(0,1,0,0,.08),back:view(B,1,0,0,.08),left:view(L,1,0,0,.04),right:view(R,1,0,0,.04),angle:view(-.62,1.02,0,0,.26),above:view(-.3,1,0,0,.75),low:view(-.45,1.05,0,0,-.12)})
 },
 tote:{
  id:'tote',name:'Canvas tote bag',type:'Bag',fit:'Classic',gender:'Unisex',view:'Front and back',version:1,
  about:'Heavy canvas with a stitched hem and two long webbing handles.',size:'Shown at 38 cm wide and 42 cm tall',
  model:'mockup-tote.glb',normal:null,fabric:'canvas',height:.72,width:.4,cloths:{stitch:'cotton'},
  parts:{front:'Front',back:'Back',handles:'Handles',stitch:'Stitching'},ribs:[],sides:{front:'front',back:'back'},
  panels:{front:{name:'Front',area:{x:0,y:-1.5,w:32,h:34},view:view(0,1.3,0,-.12)},back:{name:'Back',area:{x:0,y:-1.5,w:32,h:34},view:view(B,1.3,0,-.12)}},
  places:[
   place('full-front','Full front','front',0,-1.5,26,29,view(0,1.45,0,-.14)),place('large-front','Large front','front',0,-1.5,32,34,view(0,1.35,0,-.14)),place('center-front','Center','front',0,0,16,16,view(0,1.9,0,-.13)),place('small-front','Small logo','front',0,10,9,6,view(0,2.4,0,-.05)),place('corner-front','Bottom corner','front',11,-15,8,6,view(-.15,2.6,.09,-.26)),
   place('full-back','Full back','back',0,-1.5,26,29,view(B,1.45,0,-.14)),place('large-back','Large back','back',0,-1.5,32,34,view(B,1.35,0,-.14)),place('small-back','Small logo on the back','back',0,10,9,6,view(B,2.4,0,-.05))
  ],
  cameras:views([['detail','Front detail',view(-.25,3,.03,-.12,.05)],['handles','Handle detail',view(-.35,3,.05,.07,.12)],['detail-back','Back detail',view(B-.25,3,-.03,-.12,.05)]])
 }
}
// The piece that a button such as Left shows, and the views a product offers.
export const sideOf=(garment,view)=>(garments[garment].sides||{front:'front',back:'back',left:'sleeveL',right:'sleeveR'})[view]
export const viewsFor=garment=>garments[garment].cameras||cameras
// Which color a piece of the model takes.
export const partOf=name=>{const n=name.replace(/-in$/,'');return n==='hoodL'||n==='hoodR'?'hood':n==='cuffL'||n==='cuffR'?'cuffs':n==='eyelets'||n==='hole'?'button':n==='tape'?'band':n==='frontHem'?'front':n==='backHem'?'back':n}
