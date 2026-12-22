const styles=['Other','Gothic','Illustration','Tribal','Vintage','Motorsport','Minimal','Streetwear','Typography','Abstract']
const categories=['All','T-Shirts','Hoodies','Jeans','Sweatpants','Shorts','Tracksuits','Headwear','Accessories']
const samples=[
 ['Fallen Angel','Void Studio','Berlin, Germany',1],
 ['Azure Dragon','Sora Ink','Kyoto, Japan',1],
 ['Bloodline Hoodie','Thorn Works','London, UK',2],
 ['Wildflower Cap','Fieldwork','Portland, USA',7],
 ['Afterburn','Riot Supply','Los Angeles, USA',1]
].map(([title,name,city,c],i)=>({title,name,city,category:categories[c],id:String(i),artist:String(i),image:i+'.webp',demo:true,style:styles[i+1],country:city.split(", ")[1],collection:["Ritual","Ink Studies","Thorns","Meadow","Race Day"][i]}))
for(const [i,title,artist,style] of [
 [0,'Seraph Denim',0,'Gothic'],[1,'Ember Sweats',2,'Tribal'],
 [2,'Circuit 88 Shorts',3,'Vintage'],[3,'Cobalt Tracksuit',1,'Streetwear']
]){
 const id=String(5+i)
 samples.push({...samples[artist],id,title,style,image:id+'.webp',category:categories[3+i]})
}

for(const [id,title,artist,category,style,collection,description] of [
 ['9','Solar Sprint',3,1,'Illustration','Night Run','A yellow leopard breaks through a shooting star. The indigo cotton shows through gaps in the halftone spots.'],
 ['10','Cobalt Moth',2,2,'Tribal','Metamorphosis','Electric blue wings span the chest, with mirrored thorns running from shoulder to cuff.'],
 ['11','High Tide Tote',3,8,'Vintage','Pacific Light','A woodcut sun rises out of curling waves in a single coral print on forest green canvas.'],
 ['12','Lap 77',4,1,'Motorsport','Race Day','A red endurance racer cuts across a checkered flag on a cream tee. The broken ink edges trace its path.'],
 ['13','Ghost Signal',0,1,'Abstract','Interference','An acid green skull dissolves into scan lines, fine crosshairs and fragments of a technical grid.'],
 ['14','Spring Flight',1,2,'Illustration','Hanami','A pale crane takes flight across the back of a plum hoodie. Small branches of cherry blossom continue down the sleeves.']
]){
 samples.push({...samples[artist],id,title,category:categories[category],style,collection,description,image:id+'.webp'})
}

globalThis.catalog={categories,samples}