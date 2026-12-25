import {buffersOf,jobs} from '../jobs.js'
onmessage=({data:{id,job,args}})=>{try{const out=jobs[job](args);postMessage({id,out},buffersOf(out))}catch(e){postMessage({id,error:String(e?.message||e)})}}
