import pg from 'pg'
import {randomBytes,randomUUID,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'

const derive=promisify(scrypt)
const cost={N:2**17,r:8,p:1,maxmem:2**28}
const sessionDays=30
const attemptLimit=8,attemptWindow=15*60000
const attempts=new Map()
const pool=process.env.DATABASE_URL?new pg.Pool({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:5000}):null
pool?.on('error',err=>console.error('Accounts database connection lost:',err.message))
export const accountsEnabled=!!pool
export const closeAccounts=()=>pool?.end()

// A STAK owner is the id that profiles, designs, listings and plans are filed under.
export async function prepareAccounts(){
 await pool?.query(`
  create table if not exists accounts(
   id uuid primary key,
   email text not null unique,
   password text not null,
   owner uuid not null unique,
   created timestamptz not null default now()
  );
  create table if not exists sessions(
   token text primary key,
   account uuid not null references accounts(id) on delete cascade,
   expires timestamptz not null
  );
  delete from sessions where expires<now();`)
}
const digest=token=>createHash('sha256').update(token).digest('hex')
async function hash(password){
 const salt=randomBytes(16)
 return salt.toString('hex')+':'+(await derive(password,salt,64,cost)).toString('hex')
}
async function verify(password,stored){
 const [salt,key]=stored.split(':').map(part=>Buffer.from(part,'hex'))
 return timingSafeEqual(await derive(password,salt,64,cost),key)
}
// Checked when an email is unknown so both failures take the same time.
const decoy='00'.repeat(16)+':'+'00'.repeat(64)

export async function identify(req){
 const cookies=req.headers.cookie||''
 const owner=cookies.match(/(?:^|; )stak=([0-9a-f-]{36})(?:;|$)/)?.[1]
 const token=cookies.match(/(?:^|; )stak_session=([\w-]{43})(?:;|$)/)?.[1]
 if(!pool)return {owner}
 if(token){
  const {rows}=await pool.query('select a.owner,a.email from sessions s join accounts a on a.id=s.account where s.token=$1 and s.expires>now()',[digest(token)])
  if(rows[0])return {...rows[0],token}
 }
 // Once an account owns a profile, the old browser cookie no longer opens it.
 if(owner&&(await pool.query('select 1 from accounts where owner::text=$1',[owner])).rowCount)return {}
 return {owner}
}
export async function createAccount(email,password,owner){
 const id=randomUUID()
 await pool.query('insert into accounts(id,email,password,owner) values($1,$2,$3,$4)',[id,email,await hash(password),owner])
 return id
}
function limited(key){
 const now=Date.now()
 for(const [k,a] of attempts)if(a.until<now)attempts.delete(k)
 const entry=attempts.get(key)||{count:0,until:now+attemptWindow}
 entry.count++
 attempts.set(key,entry)
 return entry.count>attemptLimit
}
export async function accountRequest(req,res,send,visitor,input){
 if(!pool)return send(503,'Accounts are not set up. Run npm run setup, then restart STAK.')
 if(req.method!=='POST')return send(405,'POST required')
 const secure=process.env.SITE_URL?.startsWith('https:')?'; Secure':''
 const cookie=(token,age)=>res.appendHeader('Set-Cookie','stak_session='+token+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+age+secure)
 const {action}=input
 if(action==='logout'){
  if(visitor.token)await pool.query('delete from sessions where token=$1',[digest(visitor.token)])
  cookie('',0)
  return send(204,'')
 }
 if(!['signup','login'].includes(action))return send(400,'Unknown action.')
 if(visitor.email)return send(409,'You are already logged in.')
 const email=typeof input.email==='string'?input.email.trim().toLowerCase():''
 const password=typeof input.password==='string'?input.password:''
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return send(400,'Enter a valid email.')
 if(password.length>200)return send(400,'Use a password under 200 characters.')
 let account
 if(action==='signup'){
  if(password.length<10)return send(400,'Use a password of at least 10 characters.')
  try{account=await createAccount(email,password,visitor.owner)}
  catch(err){
   if(err.code!=='23505')throw err
   return send(409,err.constraint==='accounts_email_key'?'This email already has an account. Log in instead.':'This profile already has an account. Log in instead.')
  }
 }else{
  const key=req.socket.remoteAddress+' '+email
  if(limited(key))return send(429,'Too many attempts. Try again in 15 minutes.')
  const {rows}=await pool.query('select id,password from accounts where email=$1',[email])
  if(!await verify(password,rows[0]?.password||decoy)||!rows[0])return send(401,'Wrong email or password.')
  attempts.delete(key)
  account=rows[0].id
 }
 const token=randomBytes(32).toString('base64url')
 await pool.query("insert into sessions(token,account,expires) values($1,$2,now()+$3*interval '1 day')",[digest(token),account,sessionDays])
 cookie(token,sessionDays*86400)
 return send(action==='signup'?201:200,JSON.stringify({email}),'application/json')
}
