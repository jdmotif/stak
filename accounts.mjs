import pg from 'pg'
import {randomBytes,randomUUID,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
import sharp from 'sharp'
import {place,setPicture} from './studio.mjs'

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
  alter table accounts add column if not exists name text not null default '';
  alter table accounts add column if not exists city text not null default '';
  alter table accounts add column if not exists country text not null default '';
  alter table accounts add column if not exists password_changed timestamptz;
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
  const {rows}=await pool.query('select a.id,a.owner,a.email,a.name,a.city,a.country,a.password_changed from sessions s join accounts a on a.id=s.account where s.token=$1 and s.expires>now()',[digest(token)])
  if(rows[0]){
   const {id,owner,email,password_changed,...details}=rows[0]
   return {id,owner,email,token,details:{...details,passwordChanged:password_changed}}
  }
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
const badEmail=email=>email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const cleanEmail=value=>typeof value==='string'?value.trim().toLowerCase():''
// Everything the account page can change. The person is already logged in here.
async function changeAccount(input,visitor,designs,send){
 const {action}=input
 const done=(result={})=>send(200,JSON.stringify(result),'application/json')
 const others=async()=>(await pool.query('delete from sessions where account=$1 and token<>$2 and expires>now()',[visitor.id,digest(visitor.token)])).rowCount
 if(action==='logoutOthers')return done({ended:await others()})
 if(action==='picture'){
  const {photo}=input
  if(photo===null){setPicture(visitor.owner,null);return done()}
  if(typeof photo!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(photo))return send(400,'Choose a JPG, PNG or WebP picture.')
  let image
  try{image=await sharp(Buffer.from(photo.split(',')[1],'base64'),{limitInputPixels:40000000}).rotate().resize(512,512,{fit:'cover'}).webp({quality:88}).toBuffer()}
  catch{return send(400,'This picture could not be read. Try another one.')}
  setPicture(visitor.owner,image)
  return done()
 }
 if(action==='details'){
  const next={}
  for(const [key,max] of Object.entries({name:100,city:60,country:50}))if(key in input){
   if(typeof input[key]!=='string'||input[key].trim().length>max)return send(400,'Use up to '+max+' characters.')
   next[key]=input[key].trim()
  }
  const problem=place(visitor.owner,next,designs)
  if(problem)return send(400,problem)
  const {name,city,country}={...visitor.details,...next}
  await pool.query('update accounts set name=$2,city=$3,country=$4 where id=$1',[visitor.id,name,city,country])
  return done()
 }
 // A borrowed or forgotten open session is not enough to take over the account.
 const key='confirm '+visitor.id
 if(limited(key))return send(429,'Too many attempts. Try again in 15 minutes.')
 const current=typeof input.password==='string'?input.password:''
 const {rows:[row]}=await pool.query('select password from accounts where id=$1',[visitor.id])
 if(current.length>200||!await verify(current,row.password))return send(403,'That is not your current password.')
 attempts.delete(key)
 if(action==='email'){
  const email=cleanEmail(input.email)
  if(badEmail(email))return send(400,'Enter a valid email.')
  if(email===visitor.email)return send(400,'This is already your email.')
  try{await pool.query('update accounts set email=$2 where id=$1',[visitor.id,email])}
  catch(err){
   if(err.code!=='23505')throw err
   return send(409,'Another account already uses this email.')
  }
  return done()
 }
 const next=typeof input.newPassword==='string'?input.newPassword:''
 if(next.length<10)return send(400,'Use a password of at least 10 characters.')
 if(next.length>200)return send(400,'Use a password under 200 characters.')
 if(next===current)return send(400,'Choose a password that is different from your current one.')
 await pool.query('update accounts set password=$2,password_changed=now() where id=$1',[visitor.id,await hash(next)])
 return done({ended:await others()})
}
export async function accountRequest(req,res,send,visitor,input,designs){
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
 if(['details','picture','email','password','logoutOthers'].includes(action)){
  if(!visitor.email)return send(401,'Your login has ended. Log in again to make changes.')
  return changeAccount(input,visitor,designs,send)
 }
 if(!['signup','login'].includes(action))return send(400,'Unknown action.')
 if(visitor.email)return send(409,'You are already logged in.')
 const email=cleanEmail(input.email)
 const password=typeof input.password==='string'?input.password:''
 if(badEmail(email))return send(400,'Enter a valid email.')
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
