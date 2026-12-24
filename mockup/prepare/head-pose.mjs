// Sets the camera of the side photos from points marked by hand.
//   node mockup/prepare/head-pose.mjs <folder>
// marks-left.json and marks-right.json hold pairs of [[x, y, z] on raw/head.glb, x and y on the photo]. The first six set the
// camera: the outer corner of the eye, the nose, the corner of the mouth, and the ear at its lobe, top and front. The rest,
// such as the hairline, only bend the photo into place in head-align.mjs.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {camera,turns} from './head-view.mjs'
process.chdir(process.argv[2])
for(const v of ['left','right']){if(!existsSync('marks-'+v+'.json'))continue
 const pts=JSON.parse(readFileSync('marks-'+v+'.json')).slice(0,6)
 const cost=q=>pts.reduce((s,[p,u,w])=>{const o=camera(turns[v],q)(...p);return s+(o[0]-u)**2+(o[1]-w)**2},0)+((q[3]-10)*6)**2+(q[4]*150)**2+(q[6]*150)**2
 let best=1e18,B;for(const ry of [-.6,-.3,0,.3,.6]){let q=[2100,1800,2480,10,0,ry,0],b=cost(q),st=[100,200,200,2,.1,.2,.05];for(let r=0;r<4000&&st[0]>.01;r++){let any=0;for(let k=0;k<7;k++)for(const d of [1,-1]){const n=q.slice();n[k]+=d*st[k];const z=cost(n);if(z<b){b=z;q=n;any=1}}if(!any)st=st.map(x=>x*.6)}if(b<best){best=b;B=q}}
 console.log(v,'off by',Math.sqrt(best/pts.length).toFixed(1),'photo pixels',B.map(x=>+x.toFixed(3)).join(' '));writeFileSync('pose-'+v+'.json',JSON.stringify(B))}
