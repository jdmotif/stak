import pg from 'pg'
import {randomBytes,randomUUID,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
import sharp from 'sharp'
import {lookup,place,setPicture} from './studio.mjs'
import {departed,suspended} from './moderation.mjs'
import {connectionOf,refund,reset,spend} from './limits.mjs'

const derive=promisify(scrypt)
const cost={N:2**17,r:8,p:1,maxmem:2**28}
const sessionDays=30
// Days a private link works. A new one can be made at any time.
const claimDays=30
const pool=process.env.DATABASE_URL?new pg.Pool({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:5000}):null
pool?.on('error',err=>console.error('Accounts database connection lost:',err.message))
export const accountsEnabled=!!pool
export async function accountsReady(){
 if(pool)await pool.query({text:'SELECT 1 FROM accounts LIMIT 1',query_timeout:2500})
}
// Sharing work needs an account, so it belongs to someone who can be limited and suspended. Without a database there are no accounts to ask for.
export const mayPublish=visitor=>!pool||!!visitor.email
export const closeAccounts=()=>pool?.end()

// A STAK owner is the id that profiles, designs and listings are filed under.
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
  alter table accounts add column if not exists admin boolean not null default false;
  create table if not exists claims(
   owner uuid primary key,
   token text not null unique,
   email text not null default '',
   admin boolean not null default false,
   created timestamptz not null default now(),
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
  const {rows}=await pool.query('select a.id,a.owner,a.email,a.name,a.city,a.country,a.password_changed,a.admin from sessions s join accounts a on a.id=s.account where s.token=$1 and s.expires>now()',[digest(token)])
  if(rows[0]){
   const {id,owner,email,admin,password_changed,...details}=rows[0]
   return {id,owner,email,token,admin,details:{...details,passwordChanged:password_changed}}
  }
 }
 // A browser that was used to sign up still has the id of an account that is deleted now.
 if(departed.has(owner))return {}
 // Once an account owns a profile, the old browser cookie no longer opens it. A profile that waits for its designer only opens with the private link.
 if(owner&&(await pool.query('select 1 from accounts where owner::text=$1 union all select 1 from claims where owner::text=$1',[owner])).rowCount)return {}
 return {owner}
}
export async function createAccount(email,password,owner){
 const id=randomUUID()
 await pool.query('insert into accounts(id,email,password,owner) values($1,$2,$3,$4)',[id,email,await hash(password),owner])
 return id
}
// Private links. Whoever opens one chooses the password for that owner, once. Only a digest of the link is kept.
export async function createClaim(owner,{email='',admin=false}={}){
 const token=randomBytes(32).toString('base64url')
 if(admin)await pool.query('delete from claims where admin')
 await pool.query("insert into claims(owner,token,email,admin,expires) values($1,$2,$3,$4,now()+$5*interval '1 day')",[owner,digest(token),email,admin,claimDays])
 return token
}
// The old link stops working. Nothing comes back once the designer has taken over.
export async function renewClaim(owner){
 const token=randomBytes(32).toString('base64url')
 const {rowCount}=await pool.query("update claims set token=$2,expires=now()+$3*interval '1 day' where owner=$1",[owner,digest(token),claimDays])
 return rowCount?token:null
}
export const listClaims=async()=>(await pool.query('select owner,email,created,expires from claims where not admin')).rows
export const dropClaim=owner=>pool.query('delete from claims where owner=$1',[owner])
export const listAccounts=async()=>(await pool.query('select id,owner,email,name,city,country,created,admin from accounts')).rows
export const endSessions=owner=>pool.query('delete from sessions where account in (select id from accounts where owner=$1)',[owner])
export async function makeAdmin(email){
 return (await pool.query('update accounts set admin=true where email=$1',[email])).rowCount>0
}
const openClaim=async token=>{
 if(typeof token!=='string'||!/^[\w-]{43}$/.test(token))return
 const {rows}=await pool.query('select owner,email,admin from claims where token=$1 and expires>now()',[digest(token)])
 return rows[0]&&!suspended(rows[0].owner)?rows[0]:undefined
}
const claimGone='This link was already used or has expired. Ask the person who sent it for a new one.'
async function takeOver(token,email,password){
 const id=randomUUID(),secret=await hash(password),client=await pool.connect()
 try{
  await client.query('begin')
  // Deleting the link first means two people can never both use it.
  const {rows:[claim]}=await client.query('delete from claims where token=$1 and expires>now() returning owner,admin',[digest(token)])
  if(claim)await client.query('insert into accounts(id,email,password,owner,admin) values($1,$2,$3,$4,$5)',[id,email,secret,claim.owner,claim.admin])
  await client.query('commit')
  return claim&&id
 }catch(err){
  await client.query('rollback')
  throw err
 }finally{client.release()}
}
export const badEmail=email=>email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
export const cleanEmail=value=>typeof value==='string'?value.trim().toLowerCase():''
// A square picture, or null when the file is not a readable JPG, PNG or WebP.
export async function squarePicture(photo){
 if(typeof photo!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(photo))return null
 try{return await sharp(Buffer.from(photo.split(',')[1],'base64'),{limitInputPixels:40000000}).rotate().resize(512,512,{fit:'cover'}).webp({quality:88}).toBuffer()}
 catch{return null}
}
// Everything the account page can change. The person is already logged in here.
async function changeAccount(input,visitor,designs,send,erase){
 const {action}=input
 const done=(result={})=>send(200,JSON.stringify(result),'application/json')
 const others=async()=>(await pool.query('delete from sessions where account=$1 and token<>$2 and expires>now()',[visitor.id,digest(visitor.token)])).rowCount
 if(action==='logoutOthers')return done({ended:await others()})
 if(action==='picture'){
  const {photo}=input
  if(photo===null){setPicture(visitor.owner,null);return done()}
  const image=await squarePicture(photo)
  if(!image)return send(400,'This picture could not be read. Choose a JPG, PNG or WebP picture.')
  if(departed.has(visitor.owner))return send(401,'This account was deleted.')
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
 if(!spend('password',key))return send(429,'Too many attempts. Try again in 15 minutes.')
 const current=typeof input.password==='string'?input.password:''
 const {rows:[row]}=await pool.query('select password from accounts where id=$1',[visitor.id])
 if(current.length>200||!await verify(current,row.password))return send(403,'That is not your current password.')
 reset('password',key)
 if(action==='delete')return deleteAccount(visitor,send,erase)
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
// The work goes first and the login last, so someone can try again if anything goes wrong in between.
async function deleteAccount(visitor,send,erase){
 if(visitor.admin&&!(await pool.query('select 1 from accounts where admin and id<>$1',[visitor.id])).rowCount)return send(409,'You are the only admin, so nobody could look after STAK. Make someone else an admin first.')
 departed.add(visitor.owner)
 try{
  erase(visitor.owner)
  await pool.query('delete from accounts where id=$1',[visitor.id])
 }catch(err){
  departed.delete(visitor.owner)
  throw err
 }
 return send(200,'{}','application/json')
}
// "erase" removes everything someone made. It comes from the server, because the setup scripts use this file without the data.
export async function accountRequest(req,res,send,visitor,input,designs,erase){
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
 if(['details','picture','email','password','logoutOthers','delete'].includes(action)){
  if(!visitor.email)return send(401,'Your login has ended. Log in again to make changes.')
  if(action==='delete')return changeAccount(input,visitor,designs,(code,...rest)=>{
   if(code===200){
    cookie('',0)
    res.appendHeader('Set-Cookie','stak=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'+secure)
   }
   return send(code,...rest)
  },erase)
  return changeAccount(input,visitor,designs,send)
 }
 if(action==='claimInfo'){
  const claim=await openClaim(input.token)
  if(!claim)return send(404,claimGone)
  const works=designs.filter(d=>d.owner===claim.owner)
  const {name='',city='',country=''}=lookup(claim.owner)||works[0]||{}
  return send(200,JSON.stringify({name,city,country,email:claim.email,admin:claim.admin,works:works.map(d=>({title:d.title,image:'/'+d.image}))}),'application/json')
 }
 if(!['signup','login','claim'].includes(action))return send(400,'Unknown action.')
 if(visitor.email)return send(409,'You are already logged in.')
 const email=cleanEmail(input.email)
 const password=typeof input.password==='string'?input.password:''
 if(badEmail(email))return send(400,'Enter a valid email.')
 if(password.length>200)return send(400,'Use a password under 200 characters.')
 const connection=connectionOf(req)
 let account
 if(action==='claim'){
  if(password.length<10)return send(400,'Use a password of at least 10 characters.')
  if(!await openClaim(input.token))return send(404,claimGone)
  try{account=await takeOver(input.token,email,password)}
  catch(err){
   if(err.code!=='23505')throw err
   return send(409,'Another account already uses this email. Use a different one.')
  }
  if(!account)return send(404,claimGone)
 }else if(action==='signup'){
  if(password.length<10)return send(400,'Use a password of at least 10 characters.')
  if(!spend('signup',connection))return send(429,'Too many new accounts from this connection. Try again in an hour.')
  try{account=await createAccount(email,password,visitor.owner)}
  catch(err){
   if(err.code!=='23505')throw err
   return send(409,err.constraint==='accounts_email_key'?'This email already has an account. Log in instead.':'This profile already has an account. Log in instead.')
  }
 }else{
  // Counted per email and for all emails together, so trying one password on many accounts stops too.
  const key=connection+' '+email
  if(!spend('password',key)||!spend('loginFailures',connection))return send(429,'Too many attempts. Try again in 15 minutes.')
  const {rows}=await pool.query('select id,owner,password from accounts where email=$1',[email])
  if(!await verify(password,rows[0]?.password||decoy)||!rows[0])return send(401,'Wrong email or password.')
  reset('password',key)
  refund('loginFailures',connection)
  if(suspended(rows[0].owner))return send(403,'This account is suspended. Use the contact page if you think this is a mistake.')
  account=rows[0].id
 }
 const token=randomBytes(32).toString('base64url')
 await pool.query("insert into sessions(token,account,expires) values($1,$2,now()+$3*interval '1 day')",[digest(token),account,sessionDays])
 cookie(token,sessionDays*86400)
 return send(action==='login'?200:201,JSON.stringify({email}),'application/json')
}
