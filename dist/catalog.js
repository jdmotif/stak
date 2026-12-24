const styles=['Other','Gothic','Illustration','Tribal','Vintage','Motorsport','Minimal','Streetwear','Typography','Abstract','Y2K','Japanese','Luxury','Sportswear','Grunge','Experimental']
const categories=['All','T-Shirts','Hoodies','Jeans','Sweatpants','Shorts','Tracksuits','Headwear','Accessories']
const labels=[
 ['Void Studio','Berlin, Germany','I draw gothic lettering and skeletons for washed cotton tees in Berlin.'],
 ['Sora Ink','Kyoto, Japan','My linework starts with a brush and blue ink in Kyoto.'],
 ['Thorn Works','London, UK','I screen print thorn motifs by hand on heavyweight fleece in London.'],
 ['Fieldwork','Portland, USA','I embroider wildflowers from the trails around Portland.'],
 ['Riot Supply','Los Angeles, USA','I turn trackside photos and hand-painted pit signs into oversized prints. Afterburn started as a sketch on the back of a race ticket.']
]
const samples=[]
// Ids are permanent: 1, 8, 9, 12 and 14 belonged to designs that were taken down.
for(const [id,title,artist,category,style,collection,description] of [
 ['0','Fallen Angel',0,1,'Gothic','Ritual',''],
 ['2','Bloodline Hoodie',2,2,'Tribal','Thorns',''],
 ['3','Wildflower Cap',3,7,'Vintage','Meadow',''],
 ['4','Afterburn',4,1,'Motorsport','Race Day',''],
 ['5','Seraph Denim',0,3,'Gothic','Ritual',''],
 ['6','Ember Sweats',2,4,'Tribal','Thorns',''],
 ['7','Circuit 88 Shorts',3,5,'Vintage','Meadow',''],
 ['10','Cobalt Moth',2,2,'Tribal','Metamorphosis','Electric blue wings span the chest, with mirrored thorns running from shoulder to cuff.'],
 ['11','High Tide Tote',3,8,'Vintage','Pacific Light','A woodcut sun rises out of curling waves in a single coral print on forest green canvas.'],
 ['13','Ghost Signal',0,1,'Abstract','Interference','An acid green skull dissolves into scan lines, fine crosshairs and fragments of a technical grid.'],
 ['15','Pit Crew',4,1,'Motorsport','Race Day','A long-sleeve race jersey. Checkered flags bend down both sleeves and speed lines tear through a slanted 23.'],
 ['16','Cyber Cherub',0,2,'Gothic','Relics','A cracked marble cherub in a mirrored visor, framed by chrome wings on heavyweight cream fleece.'],
 ['17','Autumn Oni',1,1,'Illustration','Hanami','An armored demon drawn like a woodblock print, with smoke and red maple leaves drifting across washed black cotton.'],
 ['18','Sigil Denim',2,3,'Tribal','Metamorphosis','Mirrored thorn linework climbs both legs of extra-wide black jeans, stitched in raw white thread.'],
 ['19','Desert Bloom',3,7,'Vintage','Meadow','Chain-stitched cactus flowers under a small blue sun, on a washed canvas cap with a cobalt brim.'],
 ['20','Liquid Star',0,1,'Abstract','Interference','A four-point star in liquid chrome drips down a boxy washed tee.'],
 ['21','Koi 09',1,1,'Illustration','Ink Studies','Two ink koi circle the number on a collared jersey, with waves running into the cuffs.'],
 ['22','Barbed Heart',2,2,'Gothic','Thorns','Rhinestones trace a heart in barbed wire across the zip. Thorn vines run down both sleeves.'],
 ['23','Overdrive',4,2,'Motorsport','Night Run','Headlights and long light trails in white halftone on a faded cobalt hoodie.'],
 ['24','Static Rose',0,1,'Abstract','Interference','A halftone rose slips sideways in strips, held in place by a thin technical frame.'],
 ['25','Trail Club',3,7,'Illustration','Meadow','Red mushrooms and ferns knitted into a thick green beanie with a cream ribbed cuff.'],
 ['26','Breaker Shorts',1,5,'Illustration','Ink Studies','A wave crashes up from the hem of loose mesh shorts and its foam turns into cranes.'],
 ['27','Backbone Sweats',2,4,'Gothic','Thorns','A raised puff-print spine runs down one leg and grows into thorn branches at the raw hem.'],
 ['28','Patchwork Meadow',3,3,'Vintage','Meadow','Offcuts of blue denim joined with visible stitching and embroidered with wildflowers and one bee.'],
 ['29','Grid Runner',4,6,'Motorsport','Night Run','A nylon track set with curved blue panels and a wireframe grid that fades up the legs.'],
 ['30','Total Eclipse',0,8,'Minimal','Relics','A moth crosses a solar eclipse in silver ink on heavy black canvas.'],
 ['31','High Flight',1,7,'Vintage','Hanami','A crane crosses a red sun on a foam-front trucker cap with a rope over the brim.'],
 ['32','Viper',2,1,'Gothic','Thorns','A viper winds around a dagger between thorned roses, engraved in bone white and acid green.']
]){
 const [name,city,bio]=labels[artist]
 samples.push({id,title,name,city,country:city.split(', ')[1],artist:String(artist),bio,category:categories[category],style,collection,...(description&&{description}),image:id+'.webp',demo:true})
}

globalThis.catalog={categories,samples}