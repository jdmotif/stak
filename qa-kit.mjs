// What the test suites share: a server of their own in a folder of its own, and a clean end.
// On Windows a folder can't be removed while a process still works in it. So the end waits: first the browser, then the server, then the
// folder, with a few tries for files that a virus scanner still holds. A cleanup that fails is reported and fails the run.
import {spawn} from 'node:child_process'
import {cpSync,mkdirSync,mkdtempSync,readdirSync,realpathSync,rmSync} from 'node:fs'
import {basename,dirname,resolve} from 'node:path'

const wait=ms=>new Promise(r=>setTimeout(r,ms))
// Waits until a child process is really gone. Asks politely, then insists.
export async function stopChild(child,time=5000){
 if(!child||child.exitCode!==null||child.signalCode!==null)return;const gone=new Promise(r=>child.once('exit',r));child.kill()
 if(await Promise.race([gone.then(()=>true),wait(time).then(()=>false)]))return;child.kill('SIGKILL');if(!await Promise.race([gone.then(()=>true),wait(time).then(()=>false)]))throw new Error('The test server '+child.pid+' did not stop')
}
// Removes a folder of a test, and nothing else: it has to lie directly in `data` and to be called test-something.
export async function removeTemp(folder,tries=12){
 const full=realpathSync(resolve(folder)),home=realpathSync(resolve('data'));if(dirname(full)!==home||!/^test-[\w-]+$/.test(basename(full)))throw new Error('Not a test folder, so it is not removed: '+full)
 for(let i=1;;i++)try{rmSync(full,{recursive:true,force:true});return}catch(e){if(i>=tries||!['EPERM','EBUSY','ENOTEMPTY','EACCES','EMFILE'].includes(e.code))throw new Error('The test folder could not be removed after '+i+' tries: '+e.message);await wait(Math.min(1500,80*2**Math.min(i,5)))}
}
// Everything a suite opened, closed in the right order. Gives back whether that went well.
export async function finish({browser,servers=[],folders=[]}){
 const bad=[],go=async fn=>{try{await fn()}catch(e){bad.push(e)}};if(browser){for(const c of browser.contexts?.()||[])await go(()=>c.close());await go(()=>browser.close())}
 for(const s of servers)await go(()=>stopChild(s));for(const f of folders)await go(()=>removeTemp(f));for(const e of bad)console.error('CLEANUP FAILED',e.message);return !bad.length
}
// The site on a port of its own, with a copy of its files and an empty data folder.
export async function serveCopy(port,env={},prepare){
 mkdirSync('data',{recursive:true});const folder=mkdtempSync('data/test-'),url='http://127.0.0.1:'+port;for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')&&!f.includes('qa')))cpSync(f,folder+'/'+f,{recursive:true})
 prepare?.(folder)
 const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:folder,env:{...process.env,NODE_ENV:'test',DATABASE_URL:'',SITE_URL:'',PORT:String(port),...env},stdio:'inherit'});process.on('exit',()=>server.kill());for(let i=0;i<60;i++)try{await fetch(url);break}catch{await wait(100)}return {folder,url,server}
}
export const launchOptions=()=>process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'}
