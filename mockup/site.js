// What the main site needs to know about mockup projects. It has no 3D code, so it stays small.
export {allProjects,copyProject,forget,loadProject,local,removeProject,renameProject,reviews,shelveProject} from './storage.js'
import {loadProject,local,server} from './storage.js'
// Remembers which design a project became.
export async function published(id,design){
 const {project,rev,dirty}=await loadProject(id),old=await local.get('projects',id).catch(()=>null)
 project.published=[...new Set([...project.published,design])];project.updated=Date.now()
 let next=rev,late=true
 if(!dirty&&rev)try{next=(await server.save({project,rev})).rev;late=false}catch{}
 await local.put('projects',id,{...old,project,thumb:old?.thumb||'',rev:next,dirty:late})
}
