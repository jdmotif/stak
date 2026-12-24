// Puts a jacket and pants together as one product. Save each as .json first:
//   node mockup/prepare/jacket.mjs trackjacket top.json; node mockup/prepare/trousers.mjs trackpants legs.json
//   node mockup/prepare/set.mjs tracksuit top.json legs.json [out.glb]
import {readFileSync} from 'node:fs'
import {MeshoptSimplifier} from 'meshoptimizer'
import {write} from './pieces.mjs'
const [,,name,top,legs,out=`dist/mockup-${name}.glb`]=process.argv
if(!legs)throw Error('Name the product, the jacket and the pants')
const WAIST=-55 // where the waist of the pants sits, measured from the neck
const read=f=>JSON.parse(readFileSync(f)),list=[...read(top),...read(legs).filter(q=>!/^(cords|metal)$/.test(q.name)).map(q=>({...q,p:q.p.map((v,i)=>i%3===1?v+WAIST:v)}))]
// The drawstring is under the jacket, so it is left out above. The inside is hardly seen here, so it needs far fewer triangles.
await MeshoptSimplifier.ready
for(const q of list)if(q.name.endsWith('-in'))q.i=[...MeshoptSimplifier.simplify(Uint32Array.from(q.i),Float32Array.from(q.p),3,Math.floor(q.i.length/15)*3,.02,['LockBorder'])[0]]
await write(out,{id:name,reach:30,size:100},list,[0,-74,0])
