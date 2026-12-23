// Gives an account the admin area:  npm run admin you@example.com
// Without an account for that email, this prints a private link to choose a password.
import {randomUUID} from 'node:crypto'
import {accountsEnabled,badEmail,cleanEmail,closeAccounts,createClaim,makeAdmin,prepareAccounts} from './accounts.mjs'
const email=cleanEmail(process.argv[2])
const problem=!accountsEnabled?'Run npm run setup first.':badEmail(email)?'Add your email, for example: npm run admin you@example.com':
 // Its password is in the public repository.
 email==='test@stak.example'?'The test account can’t be an admin, because everyone knows its password.':''
if(problem){
 console.error(problem)
 process.exit(1)
}
await prepareAccounts()
if(await makeAdmin(email))console.log(email+' is now an admin. Reload STAK while logged in, and Admin shows in the menu.')
else{
 const site=(process.env.SITE_URL||'http://127.0.0.1:'+(process.env.PORT||3111)).replace(/\/$/,'')
 console.log('Open this private link to choose the admin password. It works once:\n'+site+'/#claim/'+await createClaim(randomUUID(),{email,admin:true}))
}
await closeAccounts()
