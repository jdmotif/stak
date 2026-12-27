// Prepares a local copy of STAK: settings, the Docker database and a test account.
import {copyFileSync,existsSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'

const email='test@stak.example',password='stak-test-1234'
const owner='7e57acc0-0000-4000-8000-000000000001'
function stop(message){
 console.error(message)
 process.exit(1)
}
if(!existsSync('.env'))copyFileSync('.env.example','.env')
process.loadEnvFile('.env')
if(!process.env.DATABASE_URL)stop('Add the DATABASE_URL line from .env.example to .env, then run npm run setup again.')
// The test password is public, so it must never reach a shared database.
if(process.env.NODE_ENV==='production'||!['127.0.0.1','localhost'].includes(new URL(process.env.DATABASE_URL).hostname)||process.env.SITE_URL?.startsWith('https:'))stop('Setup only creates the test account on a local database.')
if(spawnSync('docker',['compose','up','-d','--wait'],{stdio:'inherit'}).status!==0)stop('Docker could not start the database. Open Docker Desktop, wait until it is running, then run npm run setup again.')

mkdirSync('data',{recursive:true})
const {prepareAccounts,createAccount,closeAccounts}=await import('./accounts.mjs')
const {lookup,edit}=await import('./studio.mjs')
await prepareAccounts()
try{await createAccount(email,password,owner)}
catch(err){if(err.code!=='23505')throw err}
await closeAccounts()
if(!lookup(owner)){
 const problem=edit(owner,{name:'Test Designer',city:'Montreal',country:'Canada',bio:'A local profile for trying out STAK.'},[])
 if(problem)console.warn('The test account has no profile yet: '+problem)
}
console.log('\nReady. Run npm start, open http://127.0.0.1:3111 and log in with:\n  Email     '+email+'\n  Password  '+password+'\nIf STAK was already running, restart it.')
