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
// Trousers and shorts share their parts. Sizes and heights differ, so each gives its own print areas.
const legParts={frontL:'Left leg, front',frontR:'Right leg, front',backL:'Left leg, back',backR:'Right leg, back'},pocketParts={pocketL:'Left back pocket',pocketR:'Right back pocket'}
const legs=(area,zoom,y)=>Object.fromEntries(Object.entries(legParts).map(([id,name])=>[id,{name,area:{...area,x:id==='frontL'||id==='backR'?area.x:-area.x},view:view(id.startsWith('back')?B:0,zoom,id==='frontL'||id==='backR'?.09:-.09,y)}]))
const pockets=y=>({pocketL:{name:'Left back pocket',area:{x:0,y:0,w:11.5,h:11},view:view(B,3,-.09,y)},pocketR:{name:'Right back pocket',area:{x:0,y:0,w:11.5,h:11},view:view(B,3,.09,y)}})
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
  id:'cap',name:'Structured cap',type:'Headwear',fit:'Structured',gender:'Unisex',view:'Front, both sides, back and brim',version:1,
  about:'Firm front panels, a curved brim with tonal stitching and an adjustable strap.',size:'Shown in one size: 58 cm around',
  model:'mockup-cap.glb',normal:null,fabric:'twill',height:.2,width:.22,floor:-.06,deep:.3,cloths:{stitch:'cotton',band:'cotton',strap:'twill'},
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
 dadcap:{
  id:'dadcap',name:'Washed vintage cap',type:'Headwear',fit:'Low and soft',gender:'Unisex',view:'Front, both sides, back and brim',version:1,
  about:'Soft, unlined cotton that is lighter along its seams, with folded seams and a well curved brim.',size:'Shown in one size: 58 cm around',
  model:'mockup-dadcap.glb',normal:null,fabric:'twill',height:.2,width:.22,floor:-.06,deep:.3,cloths:{stitch:'cotton',band:'cotton',strap:'twill'},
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
 },
 jeans:{
  id:'jeans',name:'Straight jeans',type:'Bottoms',fit:'Relaxed',gender:'Unisex',view:'Front, back and back pockets',version:1,
  about:'Heavy denim with double stitching, rivets and two printable back pockets.',size:'Shown in waist 32, length 32',
  model:'mockup-jeans.glb',normal:null,fabric:'denim',height:1.05,width:.42,cloths:{stitch:'cotton',metal:'metal'},
  parts:{...legParts,...pocketParts,waistband:'Waistband and loops',stitch:'Stitching',metal:'Button and rivets'},ribs:[],sides:{front:'frontL',back:'backL'},
  panels:{...legs({x:0,y:-8,w:19,h:78},1.05,0),...pockets(.3)},places:[
   ...[['L',1],['R',-1]].flatMap(([s,k])=>{const n=s==='L'?'Left':'Right';return [place('thigh-'+s,n+' thigh','front'+s,0,20,13,14,view(0,2.4,.1*k,.26)),
    place('knee-'+s,n+' knee','front'+s,0,-4,13,13,view(0,2.4,.11*k,.0)),
    place('lower-leg-'+s,n+' lower leg','front'+s,0,-33,12,16,view(0,2.2,.11*k,-.3)),
    place('leg-'+s,n+' leg, full length','front'+s,0,-6,15,70,view(0,1.15,.05*k)),
    place('back-pocket-'+s,n+' back pocket','pocket'+s,0,0.3,9,8,view(B,3.2,-.08*k,.3)),
    place('back-thigh-'+s,n+' thigh, back','back'+s,0,8,13,14,view(B,2.4,-.1*k,.12)),
    place('back-leg-'+s,n+' leg, back','back'+s,0,-14,14,54,view(B,1.3,-.05*k,-.1))]})
  ],
  cameras:views([['detail','Pocket detail',view(-.35,3.2,.06,.38,.05)],['detail-back','Back pockets',view(B-.2,2.6,0,.33,.05)]])
 },
 shorts:{
  id:'shorts',name:'Mesh shorts',type:'Bottoms',fit:'Loose',gender:'Unisex',view:'Front and back of both legs',version:1,
  about:'Wide sports shorts with an elastic waistband and a drawstring.',size:'Shown in size L: 54 cm long',
  model:'mockup-shorts.glb',normal:null,fabric:'mesh',height:.56,width:.56,cloths:{stitch:'cotton',metal:'metal',cords:'cotton',waistband:'polyester'},
  parts:{...legParts,waistband:'Waistband',cords:'Drawstring',stitch:'Stitching',metal:'Eyelets and cord ends'},ribs:[],sides:{front:'frontL',back:'backL'},
  panels:legs({x:0,y:-3,w:27,h:36},1.35,0),
  places:[
   ...[['L',1],['R',-1]].flatMap(([s,k])=>{const n=s==='L'?'Left':'Right';return [place('leg-'+s,n+' leg','front'+s,0,-8,18,18,view(0,1.8,.12*k,-.08)),
    place('leg-large-'+s,n+' leg, large','front'+s,0,-3,27,36,view(0,1.35,.08*k)),
    place('leg-small-'+s,n+' leg, small logo','front'+s,4*k,-15,8,6,view(0,2.6,.17*k,-.15)),
    place('back-leg-'+s,n+' leg, back','back'+s,0,-8,18,18,view(B,1.8,-.12*k,-.08)),
    place('back-large-'+s,n+' leg, back, large','back'+s,0,-3,27,36,view(B,1.35,-.08*k))]})
  ],
  cameras:views([['detail','Drawstring detail',view(-.25,2.8,0,.15,.05)],['detail-back','Back detail',view(B-.25,2.6,-.03,.1,.05)]])
 },
 jorts:{
  id:'jorts',name:'Denim shorts',type:'Bottoms',fit:'Relaxed',gender:'Unisex',view:'Front, back and back pockets',version:1,
  about:'Cut-off denim with a frayed edge, double stitching and two printable back pockets.',size:'Shown in waist 32: 45 cm long',
  model:'mockup-jorts.glb',normal:null,fabric:'denim',height:.5,width:.46,cloths:{stitch:'cotton',metal:'metal'},
  parts:{...legParts,...pocketParts,waistband:'Waistband and loops',stitch:'Stitching',metal:'Button and rivets',fray:'Loose threads'},ribs:[],sides:{front:'frontL',back:'backL'},
  panels:{...legs({x:0,y:-4,w:21,h:24},1.4,0),...pockets(.05)},places:[
   ...[['L',1],['R',-1]].flatMap(([s,k])=>{const n=s==='L'?'Left':'Right';return [place('leg-'+s,n+' leg','front'+s,0,-6,16,15,view(0,1.9,.09*k,-.06)),
    place('hem-'+s,n+' hem','front'+s,0,-13,14,6,view(0,2.4,.1*k,-.14)),
    place('back-pocket-'+s,n+' back pocket','pocket'+s,0,0.3,9,8,view(B,2.4,-.08*k,.03)),
    place('back-leg-'+s,n+' leg, back','back'+s,0,-13,15,6,view(B,2.4,-.1*k,-.14))]})
  ],
  cameras:views([['detail','Pocket detail',view(-.35,2.4,.05,.12,.05)],['detail-back','Back pockets',view(B-.2,1.7,0,.06,.05)]])
 },
 trackjacket:{
  id:'trackjacket',name:'Nylon track jacket',type:'Jacket',fit:'Boxy',gender:'Unisex',view:'Front, back and sleeves',version:1,
  about:'Light nylon with a stand collar, full zipper, side panels, piping and elastic edges.',size:'Shown in size L: 66 cm long',
  model:'mockup-trackjacket.glb',normal:null,fabric:'shell',height:.8,width:1.06,cloths:{stitch:'cotton',metal:'metal',zip:'polyester'},
  parts:{front:'Front',back:'Back',sleeveL:'Left sleeve',sleeveR:'Right sleeve',accent:'Side panels',piping:'Piping',collar:'Collar',waistband:'Hem band',cuffs:'Cuffs',zip:'Zipper',stitch:'Stitching',metal:'Zipper puller'},ribs:[],
  panels:{
   front:{name:'Front',area:{x:0,y:-3,w:30,h:42},view:view(0)},back:{name:'Back',area:{x:0,y:1,w:34,h:48},view:view(B)},
   sleeveL:{name:'Left sleeve',area:{x:0,y:3,w:15,h:36},view:view(L,1.4)},sleeveR:{name:'Right sleeve',area:{x:0,y:3,w:15,h:36},view:view(R,1.4)}
  },
  places:[
   place('center-chest','Across the chest','front',0,7,29,17,view(0,1.6,0,.06)),place('full-front','Full front','front',0,-3,29,40,view(0,1.2)),
   place('left-chest','Left chest','front',10.5,14,8,8,view(-.12,2.4,.08,.13)),place('right-chest','Right chest','front',-10.5,14,8,8,view(.12,2.4,-.08,.13)),
   place('full-back','Full back','back',0,1,33,42,view(B,1.2)),place('upper-back','Upper back','back',0,15,32,13,view(B,1.7,0,.12)),place('lower-back','Lower back','back',0,-18,28,9,view(B,1.7,0,-.2)),
   place('left-sleeve','Left sleeve','sleeveL',0,12,10,10,view(L,2,0,.08)),place('right-sleeve','Right sleeve','sleeveR',0,12,10,10,view(R,2,0,.08)),
   place('left-sleeve-long','Down the left sleeve','sleeveL',0,3,8,34,view(L,1.4)),place('right-sleeve-long','Down the right sleeve','sleeveR',0,3,8,34,view(R,1.4))
  ]
 },
 trackpants:{
  id:'trackpants',name:'Nylon track pants',type:'Bottoms',fit:'Wide',gender:'Unisex',view:'Front and back of both legs',version:1,
  about:'Light nylon with side panels, piping, and elastic at the waist and ankles.',size:'Shown in size L: 101 cm long',
  model:'mockup-trackpants.glb',normal:null,fabric:'shell',height:1.01,width:.46,cloths:{stitch:'cotton',metal:'metal',cords:'cotton'},
  parts:{...legParts,accent:'Side panels',piping:'Piping',waistband:'Waistband',cuffs:'Ankle cuffs',cords:'Drawstring',stitch:'Stitching',metal:'Eyelets and cord ends'},ribs:[],sides:{front:'frontL',back:'backL'},
  panels:legs({x:0,y:-6,w:18,h:76},1.05,0),places:[
   ...[['L',1],['R',-1]].flatMap(([s,k])=>{const n=s==='L'?'Left':'Right';return [place('thigh-'+s,n+' thigh','front'+s,0,12,12,12,view(0,2.4,.1*k,.2)),
    place('leg-'+s,n+' leg, full length','front'+s,0,-6,14,68,view(0,1.15,.05*k)),
    place('knee-'+s,n+' knee','front'+s,0,-8,12,12,view(0,2.4,.11*k,-.02)),
    place('lower-leg-'+s,n+' lower leg','front'+s,0,-28,12,16,view(0,2.2,.11*k,-.24)),
    place('back-thigh-'+s,n+' thigh, back','back'+s,0,10,13,14,view(B,2.4,-.1*k,.16)),
    place('back-leg-'+s,n+' leg, back','back'+s,0,-12,14,56,view(B,1.3,-.05*k,-.08))]})
  ],
  cameras:views([['detail','Side panel',view(-.7,3,.03,.33,.05)],['detail-back','Ankle cuffs',view(-.3,2.8,0,-.38,.05)]])
 }
}
// The jacket and the pants worn together: one product with the print areas of both. Close views move to where each half sits in the whole.
const outfit=(id,name,about,size,top,legs,up,down)=>{
 const tall=1.65,at=(g,dy)=>v=>v.zoom>1||v.y?{...v,zoom:Math.max(1,+(v.zoom*tall/Math.max(g.height,g.width)).toFixed(2)),y:+(v.y+dy).toFixed(3)}:view(v.yaw,1.5,v.x,dy*.8,v.pitch)
 const part=(g,dy)=>{const near=at(g,dy);return {panels:Object.fromEntries(Object.entries(g.panels).map(([k,p])=>[k,{...p,view:near(p.view)}])),places:g.places.map(p=>({...p,camera:near(p.camera)})),near}},a=part(top,up),b=part(legs,down)
 return {...top,id,name,about,size,type:'Set',view:'Jacket and pants, all sides',model:'mockup-'+id+'.glb',height:tall,width:1.06,cloths:{...legs.cloths,...top.cloths},
  parts:{...top.parts,front:'Jacket front',back:'Jacket back',...legParts,accent:'Side panels',cuffs:'Cuffs and ankles',waistband:'Hem band and waistband',metal:'Zipper puller'},
  panels:{...a.panels,...b.panels},places:[...a.places,...b.places],
  cameras:views([['detail','Collar and chest',view(-.3,3.6,.03,up+.2,.1)],['detail-back','Side panels',view(-.8,2.6,0,.12,.05)]])}
}
garments.tracksuit=outfit('tracksuit','Nylon tracksuit','The track jacket and track pants worn together. Print on the chest, back, sleeves and legs.','Shown in size L',garments.trackjacket,garments.trackpants,.46,-.28)
// The piece that a button such as Left shows, and the views a product offers.
export const sideOf=(garment,view)=>(garments[garment].sides||{front:'front',back:'back',left:'sleeveL',right:'sleeveR'})[view]
export const viewsFor=garment=>garments[garment].cameras||cameras
// Which color a piece of the model takes.
export const partOf=name=>{const n=name.replace(/-in$/,'');return n==='hoodL'||n==='hoodR'?'hood':n==='cuffL'||n==='cuffR'?'cuffs':n==='eyelets'||n==='hole'?'button':n==='tape'?'band':n==='frontHem'?'front':n==='backHem'?'back':n==='frontStitch'?'stitch':n==='loops'?'waistband':/^hem[LR]$/.test(n)?'front'+n.at(-1):n}

// Retain the old definitions and files for saved projects. Only these blanks
// can be selected for new work or added to a collection.
export const blankIds=['tee','hoodie','cap','dadcap','tote']
export const blanks=blankIds.map(id=>garments[id])
export const blanksFor=id=>garments[id]&&!blankIds.includes(id)?[garments[id],...blanks]:blanks
