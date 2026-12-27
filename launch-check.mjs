// Read-only checks on the host running STAK. Never print environment values.
import pg from 'pg'
import {accessSync,constants} from 'node:fs'
import {publicOrigin,roomFor} from './limits.mjs'

const {SITE_URL,DATABASE_URL,NODE_ENV,PORT='3111'}=process.env
function check(ok,label){
 console.log((ok?'PASS  ':'BLOCK ')+(ok?label:'Required — '+label))
 if(!ok)process.exitCode=1
}
check(NODE_ENV==='production','NODE_ENV is production')
check(publicOrigin(SITE_URL),'SITE_URL is a public HTTPS origin')
const portOK=/^\d+$/.test(PORT)&&Number(PORT)>0&&Number(PORT)<=65535
check(portOK,'Valid server port')
let storage=false
try{accessSync('data',constants.W_OK);storage=roomFor()}catch{}
check(storage,'Writable data directory with upload space')
check(!!DATABASE_URL,'DATABASE_URL configured')
if(DATABASE_URL){
 const db=new pg.Client({connectionString:DATABASE_URL,connectionTimeoutMillis:5000,query_timeout:5000})
 db.on('error',()=>check(false,'Database connection stable'))
 try{
  await db.connect()
  const {rows:[state]}=await db.query("SELECT EXISTS(SELECT 1 FROM accounts WHERE admin) AS managed, EXISTS(SELECT 1 FROM accounts WHERE lower(email)='test@stak.example' OR owner='7e57acc0-0000-4000-8000-000000000001') AS seeded")
  check(state.managed,'At least one administrator')
  check(!state.seeded,'Local setup account absent')
 }catch{check(false,'Accounts database reachable and initialized')}
 finally{await db.end().catch(()=>{})}
}
if(portOK){
 const local='http://127.0.0.1:'+PORT
 async function matches(path,expected){
  try{
   const r=await fetch(local+path,{redirect:'error',signal:AbortSignal.timeout(5000)})
   return r.ok&&expected(await r.text())
  }catch{return false}
 }
 check(await matches('/api/health',s=>s==='ok'),'Running server is ready')
 if(publicOrigin(SITE_URL)){
  const origin=new URL(SITE_URL).origin
  check(await matches('/robots.txt',s=>s.includes('Sitemap: '+origin+'/sitemap.xml')),'Robots file points at the public sitemap')
  check(await matches('/sitemap.xml',s=>s.includes('<loc>'+origin+'/</loc>')&&
   [...s.matchAll(/<loc>(.*?)<\/loc>/g)].every(m=>m[1].startsWith(origin+'/'))),'Sitemap uses the configured origin')
 }
}
console.log('Manual checks in README.md still apply.')
