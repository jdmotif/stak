import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {serveCopy,finish} from './qa-kit.mjs'
import {publicOrigin} from './limits.mjs'

assert(publicOrigin('https://stak.example'))
for(const value of [undefined,'https://localhost','https://127.0.0.1','http://stak.example','https://stak.example/path','https://name@stak.example'])assert(!publicOrigin(value))
const {folder,server,url}=await serveCopy(3187)
try{
 for(const SITE_URL of ['','http://stak.example','https://stak.example']){
  const r=spawnSync(process.execPath,['server.mjs'],{cwd:folder,timeout:10000,encoding:'utf8',
   env:{...process.env,NODE_ENV:'production',SITE_URL,DATABASE_URL:'',PORT:'3188'}})
  assert.equal(r.status,1)
  assert.match(r.stderr,SITE_URL.startsWith('https:')?/DATABASE_URL/:/SITE_URL/)
 }
 const report=spawnSync(process.execPath,['launch-check.mjs'],{cwd:folder,timeout:15000,encoding:'utf8',
  env:{...process.env,NODE_ENV:'test',SITE_URL:'',DATABASE_URL:'',PORT:'3187'}})
 assert.equal(report.status,1)
 for(const setting of ['NODE_ENV','SITE_URL','DATABASE_URL'])assert(report.stdout.split('\n').some(line=>line.startsWith('BLOCK')&&line.includes(setting)),setting)
 assert.match(report.stdout,/PASS +Running server is ready/)
 const health=await fetch(url+'/api/health')
 assert.equal(health.status,200)
 assert.equal(await health.text(),'ok')
 assert.equal(health.headers.get('cache-control'),'no-store')
 assert.equal(health.headers.get('x-robots-tag'),'noindex')
 assert.equal((await fetch(url+'/api/health',{method:'POST'})).status,405)
 const map=await (await fetch(url+'/sitemap.xml')).text()
 assert((await (await fetch(url+'/robots.txt')).text()).includes('Sitemap: '+url+'/sitemap.xml'))
 for(const path of ['/','/designers','/campaigns','/briefs','/tools/photoshoot','/tools/design-studio','/contact','/faq']){
  const r=await fetch(url+path,{redirect:'error'})
  assert.equal(r.status,200,path)
  const html=await r.text()
  assert(html.includes('rel="canonical" href="'+url+path+'"'),path)
  assert(map.includes('<loc>'+url+path+'</loc>'),path)
  assert(html.includes('application/ld+json'),path)
 }
 for(const path of ['/?prototype','/campaigns?feed=following','/campaigns?feed=saved','/tools/design-studio/projects','/tools/design-studio/project/new']){
  const r=await fetch(url+path,{redirect:'error'})
  assert.equal(r.status,200,path)
  assert.equal(r.headers.get('x-robots-tag'),'noindex',path)
  assert(!map.includes('<loc>'+url+path+'</loc>'),path)
 }
 console.log('Launch checks passed')
}finally{if(!await finish({servers:[server],folders:[folder]}))process.exitCode=1}
