// Colors as people see them: which ones a picture is made of, which ones go together, and palette files. Only numbers and text go in and
// out, so all of it runs without a browser.
import {fromHsl,rgbOf,toHsl} from './adjust.js'

const clamp=v=>v<0?0:v>1?1:v,line=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,back=c=>c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055
export const hexOf=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(clamp(v)*255).toString(16).padStart(2,'0')).join('')
// Oklab (Björn Ottosson, public domain): equal steps in these numbers look like equal steps.
export function lab(r,g,b){r=line(r);g=line(g);b=line(b);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
export function unlab(L,a,b){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>clamp(back(clamp(v))))}
export const gap=(a,b)=>{const p=lab(...rgbOf(a)),q=lab(...rgbOf(b));return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])}
// How well one color can be told from another, 1 to 21, the way the web accessibility rules count it.
const light=c=>{const [r,g,b]=rgbOf(c).map(line);return .2126*r+.7152*g+.0722*b}
export const contrastOf=(a,b)=>{const x=light(a),y=light(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function toHsv(r,g,b){const a=Math.max(r,g,b),d=a-Math.min(r,g,b);return [toHsl(r,g,b)[0],a?d/a:0,a]}
export function fromHsv(h,s,v){const f=n=>{const k=(n+((h%360)+360)%360/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return [f(5),f(3),f(1)]}
// The main colors of a picture with the part each one covers, most first. Similar colors are gathered around the ones that stand out.
export function mainColors(data,most=8,{near=0,least=0}={}){
 const bins=new Map();let all=0
 for(let i=0;i<data.length;i+=4){const a=data[i+3];if(a<60)continue;const k=(data[i]>>3)<<10|(data[i+1]>>3)<<5|data[i+2]>>3,b=bins.get(k)||[0,0,0,0];b[0]+=data[i]*a;b[1]+=data[i+1]*a;b[2]+=data[i+2]*a;b[3]+=a;bins.set(k,b);all+=a}
 if(!all)return []
 const spots=[...bins.values()].map(([r,g,b,n])=>({c:lab(r/n/255,g/n/255,b/n/255),n:n/all})).sort((a,b)=>b.n-a.n).slice(0,3000),far=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2
 const mids=[[...spots[0].c]];while(mids.length<Math.min(most,spots.length)){let best=null,top=0;for(const s of spots){const v=Math.min(...mids.map(m=>far(m,s.c)))*Math.sqrt(s.n);if(v>top){top=v;best=s}}if(!best||top<1e-7)break;mids.push([...best.c])}
 let groups=[];for(let round=0;round<9;round++){groups=mids.map(()=>[0,0,0,0]);for(const s of spots){let at=0,d=1e9;mids.forEach((m,i)=>{const v=far(m,s.c);if(v<d){d=v;at=i}});const g=groups[at];for(let c=0;c<3;c++)g[c]+=s.c[c]*s.n;g[3]+=s.n}groups.forEach((g,i)=>{if(g[3])mids[i]=[g[0]/g[3],g[1]/g[3],g[2]/g[3]]})}
 let out=mids.map((m,i)=>({m,share:groups[i][3]})).filter(x=>x.share>0).sort((a,b)=>b.share-a.share)
 if(near)for(let i=0;i<out.length;i++)for(let j=out.length-1;j>i;j--)if(far(out[i].m,out[j].m)<near*near){const a=out[i],b=out[j],n=a.share+b.share;a.m=a.m.map((v,c)=>(v*a.share+b.m[c]*b.share)/n);a.share=n;out.splice(j,1)}
 return out.filter(x=>x.share>=least).sort((a,b)=>b.share-a.share).map(x=>({color:hexOf(...unlab(...x.m)),share:x.share}))
}
// Leaves out the soft edges between colors, so they do not count as colors of their own.
export function calmParts(data,w){
 const out=new Uint8ClampedArray(data),h=data.length/4/w,near=(i,j)=>Math.abs(data[i]-data[j])+Math.abs(data[i+1]-data[j+1])+Math.abs(data[i+2]-data[j+2])+Math.abs(data[i+3]-data[j+3])<60;let kept=0
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){if(!data[i+3])continue;if((!x||near(i,i-4))&&(x===w-1||near(i,i+4))&&(!y||near(i,i-w*4))&&(y===h-1||near(i,i+w*4)))kept++;else out[i+3]=0}
 return kept>w*h*.001?out:data
}
// About how many inks a screen printer would need. Colors that hardly differ or only show up on soft edges do not count.
export const inksOf=data=>mainColors(data,16,{near:.075,least:.012})
// ----- Colors that go together, by their place on the wheel.
export const harmonies={complement:'Complementary',near:'Analogous',triad:'Triadic',split:'Split complementary',square:'Four around the wheel',mono:'One color, light to dark'}
export function harmony(color,kind,turn=30){
 const [h,s,l]=toHsl(...rgbOf(color)),at=(a,k=l,q=s)=>hexOf(...fromHsl(h+a,clamp(q),clamp(k)))
 return {complement:[at(0),at(0,l*.6),at(180),at(180,l*.6),at(180,Math.min(.92,l*1.4+.1),s*.7)],near:[at(-2*turn),at(-turn),at(0),at(turn),at(2*turn)],triad:[at(0),at(120),at(240),at(120,l*.55),at(240,Math.min(.9,l*1.35+.1))],split:[at(0),at(180-turn),at(180+turn),at(0,l*.5),at(0,.92,s*.4)],square:[at(0),at(90),at(180),at(270)],mono:[.12,.28,.45,.62,.78,.93].map(v=>at(0,v))}[kind]
}
// ----- Palette files. Every kind comes in as a name and a list of colors.
export const paletteKinds={gpl:'GIMP and Inkscape (.gpl)',ase:'Swatch exchange (.ase)',txt:'List of HEX values (.txt)'}
export function readPalette(name,bytes){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),title=name.replace(/\.\w+$/,'').slice(0,40)||'Palette',out=[];let found=title
 if(bytes.length>12&&view.getUint32(0)===0x41534546){
  let p=12;for(let n=view.getUint32(8);n>0&&p+6<=bytes.length;n--){const kind=view.getUint16(p),size=view.getUint32(p+2),q=p+6;p=q+size;if(p>bytes.length)break;const len=size>2?view.getUint16(q):0;if(kind===0xc001&&len>1){found=Array.from({length:len-1},(_,i)=>String.fromCharCode(view.getUint16(q+2+i*2))).join('').slice(0,40)||found;continue}if(kind!==1)continue
   const o=q+2+len*2,model=String.fromCharCode(...bytes.subarray(o,o+4)).trim(),v=i=>view.getFloat32(o+4+i*4)
   if(model==='RGB')out.push(hexOf(v(0),v(1),v(2)));else if(model==='GRAY')out.push(hexOf(v(0),v(0),v(0)));else if(model==='CMYK')out.push(hexOf((1-v(0))*(1-v(3)),(1-v(1))*(1-v(3)),(1-v(2))*(1-v(3))));else if(model==='LAB')out.push(fromCie(v(0)*100,v(1),v(2)))}
 }else{
  const text=new TextDecoder().decode(bytes);if(/^GIMP Palette/.test(text)){found=/^Name:\s*(.+)$/m.exec(text)?.[1].trim().slice(0,40)||title;for(const m of text.matchAll(/^\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\b/gm))out.push(hexOf(m[1]/255,m[2]/255,m[3]/255))}
  else for(const m of text.matchAll(/(?:#|\b)([\da-f]{6}|[\da-f]{3})\b/gi)){const v=m[1].toLowerCase();if(v.length===6||m[0][0]==='#')out.push('#'+(v.length===3?[...v].map(c=>c+c).join(''):v))}
 }
 const colors=[...new Set(out)].slice(0,64);if(!colors.length)throw Error('No colors were found in this file.');return {name:found,colors}
}
// CIE L*a*b* under D50, as swatch files store it.
function fromCie(L,a,b){const y=(L+16)/116,f=t=>t>6/29?t**3:3*(6/29)**2*(t-4/29),X=.9642*f(y+a/500),Y=f(y),Z=.8249*f(y-b/200);return hexOf(...[3.1338561*X-1.6168667*Y-.4906146*Z,-.9787684*X+1.9161415*Y+.033454*Z,.0719453*X-.2289914*Y+1.4052427*Z].map(v=>back(clamp(v))))}
export function writePalette(kind,{name,colors}){
 if(kind==='gpl')return new TextEncoder().encode('GIMP Palette\nName: '+name.replace(/\s+/g,' ')+'\nColumns: 8\n#\n'+colors.map(c=>rgbOf(c).map(v=>String(Math.round(v*255)).padStart(3)).join(' ')+'\t'+c.toUpperCase()).join('\n')+'\n')
 if(kind==='txt')return new TextEncoder().encode(colors.map(c=>c.toUpperCase()).join('\n')+'\n')
 const parts=[],word=t=>{const b=new Uint8Array(4+t.length*2),v=new DataView(b.buffer);v.setUint16(0,t.length+1);[...t].forEach((c,i)=>v.setUint16(2+i*2,c.charCodeAt(0)));return b},block=(kind,...data)=>{const size=data.reduce((n,d)=>n+d.length,0),h=new Uint8Array(6),v=new DataView(h.buffer);v.setUint16(0,kind);v.setUint32(2,size);parts.push(h,...data)}
 const head=new Uint8Array(12),v=new DataView(head.buffer);v.setUint32(0,0x41534546);v.setUint16(4,1);v.setUint32(8,colors.length+2);block(0xc001,word(name.replace(/[^\x20-\uffff]/g,'').slice(0,40)));for(const c of colors){const b=new Uint8Array(18),q=new DataView(b.buffer);b.set([82,71,66,32]);rgbOf(c).forEach((x,i)=>q.setFloat32(4+i*4,x));q.setUint16(16,2);block(1,word(c.toUpperCase()),b)}block(0xc002)
 const all=[head,...parts],out=new Uint8Array(all.reduce((n,p)=>n+p.length,0));let p=0;for(const a of all){out.set(a,p);p+=a.length}return out
}
