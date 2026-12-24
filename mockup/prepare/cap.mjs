// Builds the caps from their measurements: six panels, a curved brim, a sweatband, a strap and every stitch.
//   node mockup/prepare/cap.mjs cap|dadcap [out.glb]
// `cap` has firm front panels. `dadcap` is low, soft and unlined, with folded seams.
// Angles go around the head: 0 is the front, a quarter turn is the wearer's left, half a turn is the back.
import {abs,add,clamp,cos,directions,exp,hypot,layFlat,lining,max,min,mix,noise3,PI,range,sheet,sin,smooth,sqrt,stitches,sub,tube,unit,cross,write} from './pieces.mjs'
const kinds={
 cap:{top:11.9,front:.5,back:.62,firm:.7,dent:.42,arch:.03,slope:.24,flare:.5,thread:.021,rows:[.55,1.35,2.15,2.95,3.75,4.55],tilt:4,seed:7},
 dadcap:{top:10.7,front:.56,back:.64,firm:0,dent:.8,arch:.05,slope:.4,flare:.05,thread:.03,rows:[1.5,1.95,2.4,2.85],tilt:5,seed:19,felled:true}
}
const kind=process.argv[2],K=kinds[kind];if(!K)throw Error('Name cap or dadcap')
const A=8.1,B=9.8,TOP=K.top,BRIM=1.08,wool=noise3(K.seed)
const wrap=q=>{q=q%(PI*2);return q>PI?q-PI*2:q<-PI?q+PI*2:q},base=[A,B]
// The lower edge rises over the forehead, where the brim is sewn on.
const edgeY=q=>{const w=abs(wrap(q));return 1.75*(1-smooth(w,0,1.22)**.9)}
const seams=[0,1,2,3,4,5].map(k=>k*PI/3)
function crown(q,t){
 const c=cos(q),front=smooth(c,-.1,.85),f=t*PI/2,y0=edgeY(q),e=mix(K.back,K.front,front),r=max(0,cos(f))**e,y=y0+(TOP-y0)*sin(f)**mix(1.05,1,front)+.22*wool(sin(q)*1.4+7,3,c*1.4)*sin(PI*t)
 // Each panel is a little rounder in its middle, and sinks where two are sewn together.
 let near=9;for(const s of seams)near=min(near,abs(wrap(q-s)));const cm=near*9*r,puff=.2*sin(min(1,near/(PI/6))*PI/2)*sin(PI*clamp(t*1.05,0,1))**.7,pull=K.felled?.075*(1-smooth(cm,.44,.54))-.09*exp(-(((cm-.57)/.1)**2))-.05*exp(-((cm/.09)**2)):-.11*exp(-((cm/.16)**2))+.03*exp(-(((cm-.52)/.2)**2))-.022*exp(-(((cm-.34)/.07)**2))
 const x=sin(q)*A*r,z=c*B*r,soft=(1-front*K.firm)*K.dent,
  // Worn cloth: wide dents, a few long creases in the unlined back, and small puckers where the thread pulls.
  dent=wool(x*.2+4,y*.24,z*.2)*.5+wool(x*.42,y*.36,z*.42)*.34+wool(x*.95+9,y*.8,z*.95)*.12,warp=wool(x*.3,y*.3,z*.3)*1.3,crease=max(0,1-abs(wool(x*.22+z*.1+warp+2,y*.4+warp,z*.22-x*.1))*1.7)**2*.12*(1-front*K.firm),
  pucker=.07*wool(x*1.3,y*1.7,z*1.3+30)*exp(-(((cm-.5)/.5)**2))+.05*wool(x*1.5,3,z*1.5)*exp(-((t/.09)**2)),n=((dent+crease)*soft+pucker)*sin(PI*clamp(t+.12,0,1)),out=(puff+(r>.12?pull:pull*r/.12)+n),l=hypot(sin(q)/A,c/B)
 return [x+sin(q)/A/l*out,y+out*.25*t,z+c/B/l*out]
}
const facing=(q,t)=>{const h=.004,a=crown(q-h,t),b=crown(q+h,t),c=crown(q,max(0,t-h)),d=crown(q,min(.999,t+h));return unit(cross(sub(b,a),sub(d,c)))}
const rowsT=(from=0,n=64)=>range(0,1,n).map(s=>from+(1-from)*(1-(1-s)**1.55)).map((v,i,a)=>i===a.length-1?.9995:v)
const up=(q,t)=>{let s=0,o=crown(q,0);for(let k=1;k<=12;k++){const n=crown(q,t*k/12);s+=hypot(...sub(n,o));o=n}return s}
const toSeam=(q,t)=>{let near=9;for(const s of seams)near=min(near,abs(wrap(q-s)));return min(near*9*max(.02,cos(t*PI/2)**.55),up(q,t))}
const panel=(name,from,to,cols,mid)=>sheet(name,range(from,to,cols),rowsT(),crown,{flat:(q,t)=>[(q-mid)*9*cos(t*PI/2)**.55,up(q,t)],seam:toSeam})
const third=PI/3,front=panel('front',-third,third,132,0),sideL=panel('sideL',third,third*2,66,PI/2),sideR=panel('sideR',-third*2,-third,66,-PI/2)
// The back has a rounded opening above the strap.
const HALF=.6,HIGH=4.4,openAt=q=>{const w=abs(wrap(q-PI))/HALF;return w>=1?0:HIGH*sqrt(1-w**2.2)},lift=q=>{const h=openAt(q);if(!h)return 0;let a=0,b=1;for(let k=0;k<24;k++){const m=(a+b)/2;crown(q,m)[1]<h?a=m:b=m}return a}
const colsBack=[...range(-third,-HALF,18),...range(-PI/2,PI/2,90).map(a=>HALF*sin(a)).slice(1,-1),...range(HALF,third,18)].map(a=>PI+a)
const back=sheet('back',colsBack,range(0,1,64),(q,s)=>{const t0=lift(q);return crown(q,min(.9995,t0+(1-t0)*(1-(1-s)**1.55)))},{flat:(q,s)=>{const t0=lift(q),t=min(.9995,t0+(1-t0)*(1-(1-s)**1.55));return [(q-PI)*9*cos(t*PI/2)**.55,up(q,t)]},seam:(q,s)=>{const t0=lift(q),t=min(.9995,t0+(1-t0)*(1-(1-s)**1.55));return min(toSeam(q,t),up(q,t)-up(q,t0))}})
for(const q of [front,sideL,sideR,back])directions(q)
layFlat(front,[0,up(0,.42)]);layFlat(sideL,[0,up(PI/2,.36)]);layFlat(sideR,[0,up(PI/2,.36)]);layFlat(back,[0,up(PI,.62)])
const pieces=[front,sideL,sideR,back],body=[...pieces];for(const q of body)pieces.push(lining(q,.16))
// A folded edge closes the cloth all the way around, and tape runs along the opening.
const rimLine=range(PI+HALF,PI*3-HALF,260).map(q=>{const n=facing(q,.002);return {p:add(crown(q,0),n,-.08),n}}),archLine=range(-PI/2,PI/2,120).map(a=>{const q=PI+HALF*sin(a),t=lift(q),n=facing(q,max(.002,t));return {p:add(crown(q,t),n,-.06),n}})
pieces.push(tube('tape',rimLine,.11),tube('tape',archLine,.24,.62))
// The brim grows out of the front edge. It bends down to the sides and is about 3 mm thick.
const OUT=7.4,inner=u=>crown(u*BRIM,0),outer=u=>{const a=u*PI/2,w=inner(sign(u));return [w[0]*sign(u)*sign(u)*0+sin(a)*(abs(inner(1)[0])+1.15*cos(a)**.5*0+K.flare*sin(abs(a)*2)),0,inner(1)[2]+(B+OUT-inner(1)[2])*max(0,cos(a))**.78]}
function sign(v){return v<0?-1:1}
const bill=(u,v)=>{const i=inner(u),o=outer(u),x=mix(i[0],o[0],v),z=mix(i[2],o[2],v),reach=hypot(o[0]-i[0],o[2]-i[2])*v,side=smooth(reach,0,4.2);return [x,i[1]-K.arch*x*x*side-K.slope*reach*(1-.12*reach/7.4),z]}
const span=u=>{let s=0,o=bill(u,0);for(let k=1;k<=10;k++){const n=bill(u,k/10);s+=hypot(...sub(n,o));o=n}return s},spans=new Map(),long=u=>{if(!spans.has(u))spans.set(u,span(u));return spans.get(u)}
const billUp=(u,v)=>{const h=.004,U=clamp(u,-.985,.985),V=clamp(v,.02,.98);return unit(cross(sub(bill(U,V+h),bill(U,V-h)),sub(bill(U+h,V),bill(U-h,V))))}
const ROWS=K.rows,THICK=.17
const face=side=>(u,v)=>{ // v above 1 rolls around the edge
 const w=min(1,v),L=long(u),d=(1-w)*L,n=billUp(u,w);let soften=.42,h=THICK*sqrt(max(0,1-((soften-min(soften,d))/soften)**2))+wool(bill(u,w)[0]*.5,d*.5,side)*.05*min(1,d);let dent=0;for(const r of ROWS)dent+=exp(-(((d-r)/.13)**2));return add(bill(u,w),n,side*(h-dent*.05))}
const colsU=range(-PI/2,PI/2,170).map(a=>sin(a)*.6+a/(PI/2)*.4),rowsV=[...range(0,.9,52),...range(.9,1,26).slice(1)]
const flatBrim=(u,v)=>{const p=bill(u,v);return [p[0],-(p[2]-B)]},brim=sheet('brim',colsU,rowsV,face(1),{flat:flatBrim,seam:(u,v)=>min(v*long(u),(1-v)*long(u)),back:true}),under=sheet('underbrim',colsU,rowsV,face(-1),{flat:flatBrim,seam:(u,v)=>min(v*long(u),(1-v)*long(u))})
directions(brim);directions(under);layFlat(brim,[0,-3.9]);pieces.push(brim,under)
// Inside: the sweatband. Behind: a strap in two halves, one over the other.
const inside=(q,d)=>{const n=facing(q,.02);return add(crown(q,0),n,-d)}
const band=sheet('band',range(PI+HALF*.9,PI*3-HALF*.9,200),range(0,1,14),(q,v)=>{const p=crown(q,.0+v*.17),n=facing(q,.02+v*.15);return add(p,n,-.34-.1*sin(v*PI))},{back:true,seam:(q,v)=>min(v,1-v)*3});pieces.push(directions(band))
const ring=(q,y,d)=>{const s=sin(q),c=cos(q),l=hypot(s/A,c/B);return [s*A+s/A/l*d,y,c*B+c/B/l*d]}
const strap=(from,to,d,name)=>{const at=(a,v)=>{const g=v*PI*2,h=1.05,t=.075,y=1.18+clamp(sin(g)*1.25,-1,1)*h,o=clamp(cos(g)*3,-1,1)*t,end=1-smooth(abs(a-to),0,.03)*0;return ring(PI+a,y*end,d+o)};const s=sheet(name,range(from,to,70),range(0,1,28),at,{seam:()=>.4,flat:(a,v)=>[a*9.8,v*4]});directions(s);const c=ring(PI+(from+to)/2,1.18,d);let k=0;for(let v=0;v<s.p.length/3;v+=7){const a=ring(Math.atan2(s.p[v*3]/A,s.p[v*3+2]/B),1.18,d);k+=(s.p[v*3+1]-1.18)*s.n[v*3+1]}if(k<0){for(let t=0;t<s.i.length;t+=3)[s.i[t+1],s.i[t+2]]=[s.i[t+2],s.i[t+1]];s.n=s.n.map(v=>-v)}
 // The ends are closed.
 for(const [e,row] of [[0,0],[1,70]]){const first=s.p.length/3,ringPts=range(0,1,28).map((_,r)=>r*71+row),m=[0,1,2].map(c=>ringPts.reduce((a,v)=>a+s.p[v*3+c],0)/ringPts.length),dir=unit(sub(ring(PI+(e?to+.01:from-.01),1.18,d),ring(PI+(e?to:from),1.18,d)));s.p.push(...m);s.n.push(...dir);s.cm.push(0,0);s.seam.push(.3);for(const v of ringPts){s.p.push(...s.p.slice(v*3,v*3+3));s.n.push(...dir);s.cm.push(0,0);s.seam.push(.3)}for(let r=0;r<28;r++){const a=first,b=first+1+r,c=b+1,q=cross(sub(s.p.slice(b*3,b*3+3),m),sub(s.p.slice(c*3,c*3+3),m));(q[0]*dir[0]+q[1]*dir[1]+q[2]*dir[2])>0?s.i.push(a,b,c):s.i.push(a,c,b)}}return s}
pieces.push(strap(-.78,.2,-.02,'strap'),strap(-.24,.78,-.2,'strap'))
// Tape covers the seams on the inside.
for(const s of seams){const from=s===PI?lift(s)+.02:.02;pieces.push(directions(sheet('tape',[-.8,-.4,0,.4,.8],range(from,.985,60),(d,t)=>{const q=s+d/(9*max(.09,cos(t*PI/2)**.55));return add(crown(q,t),facing(q,t),-.24)},{back:true,flat:(d,t)=>[d,t*16],seam:()=>.5})))}
// The button on top and six embroidered air holes.
const dome=(name,center,n,r,h)=>{const s=unit(cross(n,abs(n[1])>.9?[0,0,1]:[0,1,0])),t=cross(n,s);return directions(sheet(name,range(0,PI*2,28),range(0,1,10),(a,v)=>add(add(add(center,s,cos(a)*r*sin(v*PI/2+.0001)),t,sin(a)*r*sin(v*PI/2+.0001)),n,h*cos(v*PI/2)),{seam:()=>.6}))}
const peak=crown(0,.9995),button=dome('button',[0,peak[1]-.12,0],[0,1,0],.78,.42);{const m=button.n[1];if(m<0||button.n[1+3*200]<0){for(let t=0;t<button.i.length;t+=3)[button.i[t+1],button.i[t+2]]=[button.i[t+2],button.i[t+1]];button.n=button.n.map(v=>-v)}}pieces.push(button)
const lines=[],middle=[]
for(const s of seams){const q=s+PI/6,t=.62,n=facing(q,t),c=crown(q,t),a=unit(cross([0,1,0],n)),b=cross(n,a),loop=range(0,PI*2,24).slice(0,-1).map(g=>({p:add(add(add(c,a,cos(g)*.27),b,sin(g)*.27),n,.01),n}))
 const hole=directions(sheet('hole',range(0,PI*2,24),[0.001,.22],(g,r)=>add(add(add(c,a,cos(g)*r),b,sin(g)*r),n,.045),{seam:()=>.9,back:true}));if(hole.n[0]*n[0]+hole.n[1]*n[1]+hole.n[2]*n[2]<0){for(let t=0;t<hole.i.length;t+=3)[hole.i[t+1],hole.i[t+2]]=[hole.i[t+2],hole.i[t+1]];hole.n=hole.n.map(v=>-v)}hole.dim=.05;pieces.push(hole);const e=tube('eyelets',loop,.075,.7,true);pieces.push(e)}
// Thread: beside every seam, along the edge, around the opening and in rows over the brim.
for(const s of seams)for(const side of [-1,1]){if(!s&&!K.felled)continue;const from=s===PI?lift(s)+.05:.03;(s?lines:middle).push(range(from,.955,150).map(t=>{const r=max(.05,cos(t*PI/2)**.55),q=s+side*.34/(9*r);return {p:crown(q,t),n:facing(q,t)}}))}
const ledge=(from,to,h,n)=>range(from,to,n).map(q=>{let a=0,b=.3;for(let k=0;k<18;k++){const m=(a+b)/2;up(q,m)<h?a=m:b=m}return {p:crown(q,a),n:facing(q,max(.003,a))}})
lines.push(ledge(PI+HALF+.05,PI*3-HALF-.05,.6,260))
lines.push(range(-PI/2+.12,PI/2-.12,120).map(a=>{const q=PI+(HALF+.075)*sin(a),w=(HALF+.075),h=(HIGH+.62)*sqrt(1-abs(sin(a))**2.2);let lo=0,hi=1;for(let k=0;k<20;k++){const m=(lo+hi)/2;crown(q,m)[1]<h?lo=m:hi=m}return {p:crown(q,lo),n:facing(q,max(.003,lo))}}))
const top=face(1);for(const r of ROWS){const list=range(-1,1,320).filter(u=>long(u)>r+.25);lines.push(list.map(u=>{const v=1-r/long(u);return {p:top(u,v),n:billUp(u,v)}}))}
for(const [y,d] of [[.32,.06],[2.04,.06]])lines.push(range(-.6,.17,70).map(a=>({p:ring(PI+a,y,d),n:unit(sub(ring(PI+a,y,1),ring(PI+a,y,0)))})))
for(const a of [.17,-.02])lines.push(range(.32,2.04,14).map(y=>({p:ring(PI+a,y,.06),n:unit(sub(ring(PI+a,y,1),ring(PI+a,y,0)))})))
const thread={long:.2,gap:.085,wide:K.thread,lift:K.felled?-.25:-.05};pieces.push(stitches(lines,thread))
// Thread down the middle of the front lies under a print, so it knows its place on it.
if(middle.length){const t=stitches(middle,{...thread,name:'frontStitch'});t.cm=[];for(let v=0;v<t.p.length;v+=3){let at=0,best=1e9;for(let k=0;k<front.p.length;k+=3){const d=(front.p[k]-t.p[v])**2+(front.p[k+1]-t.p[v+1])**2+(front.p[k+2]-t.p[v+2])**2;if(d<best){best=d;at=k/3}}t.cm.push(front.cm[at*2],front.cm[at*2+1])}pieces.push(t)}
// The cap leans back a little, so it rests on its brim and its back edge.
const a=K.tilt*PI/180,lean=v=>{for(let k=0;k<v.length;k+=3){const y=v[k+1],z=v[k+2];v[k+1]=y*cos(a)+z*sin(a);v[k+2]=z*cos(a)-y*sin(a)}}
for(const q of pieces){if(!q.n)directions(q);lean(q.p);lean(q.n)}
await write(process.argv[3]||'dist/mockup-'+kind+'.glb',{id:kind,reach:16},pieces,[0,5.2,3.4])
