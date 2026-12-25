// Hands heavy sums to a worker, so the page keeps moving. Without workers the same sums run here.
import {jobs} from './jobs.js'
let worker=null,broken=false,n=0;const waiting=new Map()
const here=(job,args)=>new Promise(r=>setTimeout(r,0)).then(()=>jobs[job](args))
function start(){
 if(worker||broken)return worker;try{worker=new Worker('/design-worker.js',{type:'module',name:'stak'})}catch{broken=true;return null}
 worker.onmessage=({data:{id,out,error}})=>{const w=waiting.get(id);if(!w)return;waiting.delete(id);error?w.fail(new Error(error)):w.done(out)}
 // It could not be loaded: what was asked so far is done here.
 worker.onerror=e=>{console.warn('worker',e.message);broken=true;worker?.terminate();worker=null;for(const [id,w] of waiting){waiting.delete(id);here(w.job,w.args).then(w.done,w.fail)}}
 return worker
}
export const work=(job,args,move=[])=>{const w=start();if(!w)return here(job,args);return new Promise((done,fail)=>{const id=++n;waiting.set(id,{done,fail,job,args:move.length?null:args});w.postMessage({id,job,args},move)})}
