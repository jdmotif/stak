// Makes the still pictures of blanks and templates that the site shows: node mockup/prepare/pictures.mjs [name ...]
// Run it again after changing a garment, a template or the light. Needs Edge, or set BROWSER to chrome.
import {createServer} from 'node:http'
import {existsSync,readFileSync} from 'node:fs'
import {chromium} from '@playwright/test'
import {build} from 'esbuild'
import sharp from 'sharp'
const B=Math.PI,blank={type:'studio',color:'#8a8d93',color2:'#4a4d54'},square={width:960,height:960,to:640}
const jobs={
 tee:{garment:'tee',back:blank,...square},hoodie:{garment:'hoodie',back:blank,...square},cap:{garment:'cap',back:blank,view:{yaw:-.5,pitch:.16},...square},dadcap:{garment:'dadcap',back:blank,color:'#26272a',view:{yaw:-.5,pitch:.16},...square},jeans:{garment:'jeans',back:blank,color:'#33496b',view:{yaw:-.3,pitch:.04},...square},shorts:{garment:'shorts',back:blank,view:{yaw:-.3,pitch:.06},...square},jorts:{garment:'jorts',back:blank,color:'#6d8bab',view:{yaw:-.3,pitch:.06},...square},tracksuit:{garment:'tracksuit',back:blank,view:{yaw:-.4,pitch:.04},...square},trackjacket:{garment:'trackjacket',back:blank,view:{yaw:-.4,pitch:.05},...square},trackpants:{garment:'trackpants',back:blank,view:{yaw:-.5,pitch:.05},...square},tote:{garment:'tote',back:blank,color:'#e9dfc9',view:{yaw:-.3,pitch:.08},...square},
 'template-racing':{template:'racing',view:{yaw:-.25,pitch:.04},...square},'template-gothic':{template:'gothic',view:{yaw:B-.2,pitch:.04},...square},'template-tokyo':{template:'tokyo',view:{yaw:B+.22,pitch:.04},...square},'template-athletics':{template:'athletics',view:{yaw:B+.2,pitch:.04},...square},
 'template-chrome':{template:'chrome',view:{yaw:.22,pitch:.03},...square},'template-desert':{template:'desert',view:{yaw:B-.2,pitch:.04},...square},'template-club':{template:'club',view:{yaw:-.22,pitch:.04},...square},'template-minimal':{template:'minimal',view:{yaw:B-.15,pitch:.04},...square},
 hero:{template:'gothic',width:1200,height:1112,to:900,hero:true},share:{template:'gothic',mode:'pair',width:2400,height:1260,to:1200}
}
const {outputFiles:[page]}=await build({entryPoints:['mockup/prepare/pictures-page.js'],bundle:true,write:false,format:'iife'})
const server=createServer((req,res)=>{
 if(req.url==='/')return res.setHeader('Content-Type','text/html'),res.end('<script src="/page.js"></script>')
 if(req.url==='/page.js')return res.end(page.text)
 const file='dist'+req.url;if(!/^\/[\w-]+\.\w+$/.test(req.url)||!existsSync(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',{webp:'image/webp',woff2:'font/woff2'}[req.url.split('.').pop()]||'application/octet-stream');res.end(readFileSync(file))
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
try{
 const p=await browser.newPage();p.on('pageerror',e=>console.error(e));await p.goto('http://127.0.0.1:'+server.address().port)
 for(const [name,{to,hero,...job}] of Object.entries(jobs))if(process.argv.length<3||process.argv.slice(2).includes(name)){
  // The hero is the tee that the live view starts with, on nothing.
  const data=await p.evaluate(j=>globalThis.picture(j),hero?{...job,template:undefined,garment:'tee',color:'#1b1b1d',view:{yaw:-.35,pitch:.04,zoom:1.08},back:{type:'transparent'},hero:true}:job)
  await sharp(Buffer.from(data.split(',')[1],'base64')).resize(to).webp({quality:84}).toFile('dist/mockup-'+name+'.webp');console.log(name)
 }
}finally{await browser.close();server.close()}
