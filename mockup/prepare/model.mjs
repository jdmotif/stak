// Makes the two pictures of a model from one upright photo: node mockup/prepare/model.mjs id photo.png
// To swap a model, run this with the same id and measure the new shirt in mockup/models.js.
import sharp from 'sharp'
const [id,photo]=process.argv.slice(2);if(!/^[a-z]+$/.test(id||'')||!photo)throw Error('Use: node mockup/prepare/model.mjs id photo.png')
for(const [name,width,quality] of [['',2400,88],['-small',480,80]])console.log(name||'full',(await sharp(photo).resize(width,width*1.25,{fit:'cover'}).webp({quality,smartSubsample:true}).toFile('dist/mockup-model-'+id+name+'.webp')).size)
