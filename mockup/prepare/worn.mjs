// Makes the pictures of the models that the home page and the studio's introduction show: node mockup/prepare/worn.mjs [id ...]
// Set PRINTS to a comma-separated list to render only new prints, keeping the blanks and model list.
// Run it after adding or swapping a model. Without ids it makes all of them. Needs Edge, or set BROWSER to chrome.
// Each model gets dist/worn-{id}.webp in a blank garment, and one small dist/worn-{id}-{art}.webp per sample design that lies on top of it.
// The prints come from the same code as the studio, so the pictures show what designers really get. dist/worn.js lists the result.
import {createServer} from 'node:http'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {chromium} from '@playwright/test'
import {build} from 'esbuild'
import sharp from 'sharp'
const W=1000,H=1250,EDGE=8
const {outputFiles:[page]}=await build({entryPoints:['mockup/prepare/worn-page.js'],bundle:true,write:false,format:'iife'})
const server=createServer((req,res)=>{
 if(req.url==='/')return res.setHeader('Content-Type','text/html'),res.end('<script src="/page.js"></script>')
 if(req.url==='/page.js')return res.end(page.text)
 const file='dist'+req.url.split('?')[0];if(!/^\/[\w-]+\.\w+$/.test(req.url)||!existsSync(file))return res.writeHead(404).end()
 res.setHeader('Content-Type','image/webp');res.end(readFileSync(file))
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
const small=data=>sharp(Buffer.from(data.split(',')[1],'base64')).removeAlpha().raw().toBuffer()
try{
 const p=await browser.newPage();p.on('pageerror',e=>console.error(e));await p.goto('http://127.0.0.1:'+server.address().port)
 const {models,arts:available}=await p.evaluate(()=>globalThis.cast),only=process.argv.slice(2)
 const arts=process.env.PRINTS?.split(',')||available
 for(const art of arts)if(!available.includes(art))throw Error('Unknown print '+art)
 for(const id of only)if(!models.some(m=>m.id===id))throw Error('There is no model called '+id)
 const raw={raw:{width:W,height:H,channels:3}}
 // The buttons that change the design.
 for(const art of arts)await sharp('dist/mockup-art-'+art+'.webp').resize(168,168,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({quality:84}).toFile('dist/worn-art-'+art+'.webp')
 for(const m of models)if(!only.length||only.includes(m.id)){
  if(!process.env.PRINTS){
   const blank=await small(await p.evaluate(id=>globalThis.dress(id),m.id));await sharp(blank,raw).webp({quality:80,smartSubsample:true}).toFile('dist/worn-'+m.id+'.webp')
  }
  for(const art of arts){
   const made=await small(await p.evaluate(([id,art])=>globalThis.dress(id,art),[m.id,art])),[left,top,width,height]=m.box
   // The edge fades out, so the small picture disappears into the large one.
   const fade=Buffer.alloc(width*height*4,255);for(let y=0;y<height;y++)for(let x=0;x<width;x++)fade[(y*width+x)*4+3]=Math.min(1,Math.min(x,y,width-1-x,height-1-y)/EDGE)*255
   const cut=await sharp(made,raw).extract({left,top,width,height}).ensureAlpha().png().toBuffer()
   await sharp(cut).composite([{input:fade,raw:{width,height,channels:4},blend:'dest-in'}]).webp({quality:82,smartSubsample:true}).toFile('dist/worn-'+m.id+'-'+art+'.webp')
  }
  console.log(m.id)
 }
 const list=models.map(({id,series,pose,name,look,garment,dark,box:[x,y,w,h]})=>({id,series,pose,name,look,garment,...(dark&&{dark}),box:[x/W,y/H,w/W,h/H].map(v=>+(v*100).toFixed(2))}))
 if(!process.env.PRINTS)writeFileSync('dist/worn.js','// Made by mockup/prepare/worn.mjs from mockup/models.js. box: where the print picture lies on the photo, in percent (left, top, width, height).\nglobalThis.wornModels='+JSON.stringify(list,null,1).replace(/\n {2,}/g,'').replace(/\n \}/g,'}')+'\n')
}finally{await browser.close();server.close()}
