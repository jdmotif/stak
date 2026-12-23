// Reported comments. Works while STAK is running.
//   npm run reports              lists open reports
//   npm run reports remove <id>  removes a comment
//   npm run reports keep <id>    closes its reports
import {social} from './social.mjs'
const [action,id]=process.argv.slice(2)
if(['remove','keep'].includes(action)){
 social.moderate(id,action==='remove')
 console.log(action==='remove'?'Comment removed.':'Reports closed.')
}else{
 const open=social.reports()
 for(const r of open)console.log('\n'+r.id+' on design '+r.design+'\n  '+r.reasons.join(', ')+'\n  '+JSON.stringify(r.body))
 console.log('\n'+open.length+' reported comment'+(open.length===1?'':'s')+'.')
}
