// Builds the nylon track jacket. Its flat pattern is sewn together around a body and falls into place: see settle in hang.mjs.
//   node mockup/prepare/jacket.mjs trackjacket [out.glb]
// The pattern is in centimeters from the middle of the neck, x to the wearer's left and y up. Front and back share one outline.
import {settle} from './hang.mjs'
import {abs,add,clamp,cos,crinkle,gather,cross,directions,dot,exp,floor,hypot,lining,max,min,mix,noise3,PI,range,sheet,sin,smooth,sqrt,stitches,strip,sub,tube,unit,write} from './pieces.mjs'
const NECK=8.6,TIP=[32,-12],PIT=[36,-44],HEM=-63,LONG=48,CUFF=21,DROP=46*PI/180,cloth=noise3(91)
const run=[cos(DROP),-sin(DROP)],away=[-sin(DROP),-cos(DROP)],cuffTop=[TIP[0]+run[0]*LONG,TIP[1]+run[1]*LONG],cuffLow=[cuffTop[0]+away[0]*CUFF,cuffTop[1]+away[1]*CUFF]
const mix3=(a,b)=>a.map((v,i)=>(v+b[i])/2),mix2=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
// The body: a grid of 2J columns; A rows below the arm, B rows beside it. The sleeve: S columns along, B rows around half of it.
const J=42,NJ=12,A=38,B=35,S=68,W=2*J+1,K=A+B
const wideAt=y=>y<PIT[1]?mix(36,PIT[0],smooth(y,HEM,PIT[1])):mix(PIT[0],TIP[0],(y-PIT[1])/(TIP[1]-PIT[1]))
const crest=(front,x)=>{x=abs(x);return x<NECK?(front?-9.6:-2.2)*sqrt(max(0,1-(x/NECK)**2))**(front?1:1.2):mix(0,TIP[1],((x-NECK)/(TIP[0]-NECK))**1.12)}
const torso=(front,u,k)=>{ // u from -1 to 1, k from the hem up
 if(k<=A){const y=mix(HEM,PIT[1],k/A);return [u*wideAt(y),y]}
 const v=(k-A)/B,t=abs(u),nu=NJ/J,X=t<nu?NECK*sin(t/nu*PI/2):mix(NECK,TIP[0],(t-nu)/(1-nu)),x=mix(t*PIT[0],X,v)
 return [x*(u<0?-1:1),mix(PIT[1],crest(front,X),v)]
}
const sleeve=(s,t)=>mix2(mix2(TIP,cuffTop,s/S),mix2(PIT,cuffLow,s/S),t/B)
// Every place in the pattern gets a number, and places that are sewn together share one.
const T0=0,T1=W*(K+1),SN=(S+1)*(B+1),total=2*T1+4*SN,tid=(f,j,k)=>(f?T0:T1)+k*W+j+J,sid=(f,side,s,t)=>2*T1+((f?0:1)*2+(side>0?0:1))*SN+t*(S+1)+s
const up=Int32Array.from({length:total},(_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},sew=(a,b)=>{up[root(a)]=root(b)}
for(let k=0;k<=A;k++)for(const e of [-J,J])sew(tid(true,e,k),tid(false,e,k))
for(let j=NJ;j<=J;j++)for(const e of [-1,1])sew(tid(true,j*e,K),tid(false,j*e,K))
for(const f of [true,false])for(const e of [-1,1])for(let t=0;t<=B;t++)sew(sid(f,e,0,t),tid(f,J*e,K-t))
for(const e of [-1,1])for(let s=0;s<=S;s++){sew(sid(true,e,s,0),sid(false,e,s,0));sew(sid(true,e,s,B),sid(false,e,s,B))}
const index=new Int32Array(total).fill(-1),p=[],fixed=[],num=i=>{const r=root(i);return index[r]}
// The neck sits on an oval around the neck of the wearer. g goes once around, from the front over the left side.
const neckAt=g=>{const c=cos(g);return [sin(g)*7.7,c>0?mix(-.6,-7.2,c**1.3):mix(-.6,.6,-c),c>0?c*8.2+.4:c*6.2+.4]}
const put=(i,q,still)=>{const r=root(i);if(index[r]>=0)return;index[r]=p.length/3;p.push(...q);fixed.push(still?1:0)}
for(const f of [true,false])for(let k=K;k>=0;k--)for(let j=-J;j<=J;j++){const u=j/J,[x,y]=torso(f,u,k),e=f?1:-1
 if(k===K&&abs(j)<=NJ){const g=j/NJ*PI/2;put(tid(f,j,k),neckAt(f?g:PI-g),true);continue}
 put(tid(f,j,k),[x*.94,y,e*(k===K||k<=A&&abs(j)===J?0:(k===K-1?4:8.5)*sqrt(max(0,1-u*u*.97)))],false)}
for(const f of [true,false])for(const e of [-1,1])for(let t=0;t<=B;t++)for(let s=0;s<=S;s++){const [x,y]=sleeve(s,t);put(sid(f,e,s,t),[x*e,y,(f?1:-1)*5*sqrt(max(0,1-(2*t/B-1)**2))],false)}
const ends=[],rest=[],give=[],link=(a,b,l,g,squash=1)=>{a=num(a);b=num(b);if(a===b||l<.01)return;ends.push(a,b);rest.push(l);give.push(g,g*squash)}
const far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),STIFF=.1,SHEAR=.35
const weave=(n,m,id,at)=>{for(let b=0;b<=m;b++)for(let a=0;a<=n;a++){const o=at(a,b);for(const [x,y,g] of [[1,0,1],[0,1,1],[1,1,SHEAR],[-1,1,SHEAR],[2,0,STIFF],[0,2,STIFF]]){const c=a+x,d=b+y;if(c<0||c>n||d>m)continue;link(id(a,b),id(c,d),far(o,at(c,d)),g)}}}
for(const f of [true,false]){weave(2*J,K,(a,b)=>tid(f,a-J,b),(a,b)=>torso(f,(a-J)/J,b));for(const e of [-1,1])weave(S,B,(a,b)=>sid(f,e,a,b),(a,b)=>sleeve(a,b))}
// The top of a sleeve has no seam, so it bends as evenly as the rest.
for(const e of [-1,1])for(let s=1;s<=S;s++)link(sid(true,e,s,1),sid(false,e,s,1),2*far(sleeve(s,0),sleeve(s,1)),STIFF)
// The body inside. Its arms start out along the pattern and come down.
const trunk=[[2,6,6,6],[-3,9,6.6,6.6],[-8,14.5,8.4,8.8],[-15,20.5,11,11.2],[-26,24.5,12.6,11.8],[-45,24.5,12.4,11.6],[-66,22.5,12,11.4]]
const oval=y=>{let k=1;while(k<trunk.length-1&&y<trunk[k][0])k++;const a=trunk[k-1],b=trunk[k],t=clamp((y-a[0])/(b[0]-a[0]),0,1);return a.map((v,i)=>mix(v,b[i],t))}
const HAND=66,arm=t=>{const g=mix(DROP+.02,61*PI/180,smooth(t,.05,.6)),d=[cos(g),-sin(g),.1*smooth(t,.1,.6)],l=hypot(...d);return {o:[18.5,-15,0],d:d.map(v=>v/l)}}
const thick=s=>mix(8,4.4,clamp(s/HAND,0,1))
const push=(x,old,o,t)=>{
 const move=(q)=>{for(let c=0;c<3;c++){x[o+c]=q[c];old[o+c]+=(x[o+c]-old[o+c])*.3}}
 if(x[o+1]<2){const [,rx,zf,zb]=oval(x[o+1]),rz=x[o+2]>0?zf:zb,l=hypot(x[o]/rx,x[o+2]/rz);if(l<1&&l>1e-6)move([x[o]/l,x[o+1],x[o+2]/l])}
 const e=x[o]<0?-1:1,m=arm(t),q=[x[o]*e-m.o[0],x[o+1]-m.o[1],x[o+2]-m.o[2]],s=clamp(dot(q,m.d),0,HAND),c=m.d.map((v,i)=>v*s),r=sub(q,c),l=hypot(...r),R=thick(s);if(l<R&&l>1e-6){const n=add(add(m.o,c),r,R/l);move([n[0]*e,n[1],n[2]])}
}
// Elastic holds the hem around the hips and each cuff around the wrist.
const HY=HEM+1.5,HX=24.5,HZF=13.6,HZB=13,WRIST=57.5,WR=4.3
const wrist=(t,e,g,down=0,r=WR)=>{const m=arm(t),a=unit(cross([0,0,1],m.d)),b=cross(m.d,a),q=add(add(add(m.o,m.d,WRIST+down),a,cos(g)*r),b,sin(g)*r);return [q[0]*e,q[1],q[2]]}
const hems=[],cuffs=[];for(const f of [true,false])for(let j=-J;j<=J;j++){const g=j/J*PI/2,e=f?1:-1;hems.push([num(tid(f,j,0)),[sin(g)*HX,HY,e*cos(g)*(f?HZF:HZB)]])}
const armDir=arm(1).d,topSide=dot(unit(cross([0,0,1],armDir)),[1,1,0])>0?1:-1
const ringTurn=(f,t)=>{const g=t/B*PI;return topSide>0?(f?1:-1)*g:PI-(f?1:-1)*g}
for(const f of [true,false])for(const e of [-1,1])for(let t=0;t<=B;t++)cuffs.push([num(sid(f,e,S,t)),e,ringTurn(f,t)])
const zOf=wrist(1,1,ringTurn(true,B/2))[2]>wrist(1,1,ringTurn(false,B/2))[2]?1:-1 // which way around is the front
const hold=(x,t)=>{const k=min(1,t*6);for(const [i,q] of hems)for(let c=0;c<3;c++)x[i*3+c]+=(q[c]-x[i*3+c])*k;for(const [i,e,g] of cuffs){const q=wrist(t,e,g*zOf);for(let c=0;c<3;c++)x[i*3+c]+=(q[c]-x[i*3+c])*k}}
for(let i=0;i<p.length/3;i++)if(!fixed[i])for(let c=0;c<3;c++)p[i*3+c]+=cloth(p[i*3]*.25+c*9,p[i*3+1]*.25,p[i*3+2]*.25)*.3
const x=settle({p,ends,rest,give,fixed,push,hold,frames:170,thick:.4,gravity:260})
// The four pieces that meet at the tip of a shoulder leave a point there. Steaming flattens it.
{const near=Array.from({length:p.length/3},()=>[]);for(let e=0;e<rest.length;e++)if(give[e*2]===1){near[ends[e*2]].push(ends[e*2+1]);near[ends[e*2+1]].push(ends[e*2])}
 for(const e of [-1,1]){const c=num(tid(true,J*e,K))*3,tip=[x[c],x[c+1],x[c+2]],spots=[];for(let i=0;i<near.length;i++){const d=hypot(x[i*3]-tip[0],x[i*3+1]-tip[1],x[i*3+2]-tip[2]);if(d<6.5&&!fixed[i])spots.push([i,(1-d/6.5)**.7])}
  for(let r=0;r<45;r++){const q=spots.map(([i])=>[0,1,2].map(a=>near[i].reduce((s,j)=>s+x[j*3+a],0)/near[i].length));spots.forEach(([i,w],n)=>{for(let a=0;a<3;a++)x[i*3+a]+=(q[n][a]-x[i*3+a])*w*.7})}}}
// Smooth in between, across the top of a sleeve and the side seams too.
const w4=t=>[((-.5*t+1)*t-.5)*t,(1.5*t-2.5)*t*t+1,((-1.5*t+2)*t+.5)*t,(.5*t-.5)*t*t],P=i=>{i=num(i)*3;return [x[i],x[i+1],x[i+2]]}
const blend=(u,v,get)=>{const a=floor(u),b=floor(v),wu=w4(u-a),wv=w4(v-b),o=[0,0,0];for(let r=0;r<4;r++)for(let c=0;c<4;c++){const q=get(a+c-1,b+r-1),m=wu[c]*wv[r];for(let e=0;e<3;e++)o[e]+=q[e]*m}return o}
const past=(a,b)=>[2*a[0]-b[0],2*a[1]-b[1],2*a[2]-b[2]]
const T=(f,j,k)=>{if(k<0)return past(T(f,j,0),T(f,j,1));if(k>K)return abs(j)>=NJ&&abs(j)<=J?T(!f,j,2*K-k):past(T(f,j,K),T(f,j,K-1));if(abs(j)>J){const e=j<0?-1:1,d=abs(j)-J;return k<=A?P(tid(!f,(J-d)*e,k)):P(sid(f,e,d,K-k))}return P(tid(f,j,k))}
const Z=(f,e,s,t)=>{if(s<0)return T(f,(J+s)*e,K-clamp(t,0,B));if(s>S)return past(Z(f,e,S,t),Z(f,e,S-1,t));if(t<0)return Z(!f,e,s,-t);if(t>B)return Z(!f,e,s,2*B-t);return P(sid(f,e,s,t))}
const bodyAt=(f,u,k)=>blend(clamp(u,-1,1)*J,clamp(k,0,abs(u)>NJ/J?K+.5:K),(a,b)=>T(f,a,b)),sleeveAt=(f,e,s,t)=>t<0?sleeveAt(!f,e,s,-t):blend(clamp(s,0,S),min(t,B),(a,b)=>Z(f,e,a,b))
// From pattern centimeters back to the grid of the body.
const gridOf=(f,x,y)=>{if(y<=PIT[1])return [x/wideAt(y),(y-HEM)/(PIT[1]-HEM)*A];let lo=A,hi=K,u=0;for(let q=0;q<26;q++){const k=(lo+hi)/2;let a=0,b=1;for(let r=0;r<22;r++){const m=(a+b)/2;torso(f,m,k)[0]<abs(x)?a=m:b=m}u=(a+b)/2;torso(f,u,k)[1]<y?lo=k:hi=k}return [u*(x<0?-1:1),(lo+hi)/2]}
// The cut: piping runs from the neck out over the chest, down, and back to the side seam. Under it, below the arm, is a panel of another color.
const LOW=HEM+9,BEND=LOW+7,PANEL=PIT[1]+7
const TOP=()=>NECK+.25,END=f=>crest(f,TOP(f)),curve=(f,y)=>{const c=f?17:19;if(y<BEND)return mix(c,wideAt(LOW),1-sqrt(max(0,1-((BEND-y)/(BEND-LOW))**2)));if(y<-22)return c;const v=(y+22)/(22+END(f));return mix(c,TOP(f),min(1,v)**3)}
const normalOf=(at,u,v,hu,hv)=>unit(cross(sub(at(u+hu,v),at(u-hu,v)),sub(at(u,v+hv),at(u,v-hv))))
// How much the cloth is raised at a place: seams sink, gathers rise toward the elastic.
const groove=q=>-.11*exp(-((q/.16)**2))+.05*exp(-(((abs(q)-.45)/.26)**2))
const skinB=(f,u,k)=>{u=clamp(u,-1,1);k=clamp(k,0,K);const q=bodyAt(f,u,k),[x,y]=torso(f,u,k),n=normalOf((a,b)=>bodyAt(f,a,b),clamp(u,-.995,.995),clamp(k,.05,abs(u)>NJ/J+.01?K:K-.05),.004,.05).map(v=>f?v:-v),g=Math.atan2(q[0]/HX,q[2]/HZF)
 let out=crinkle(cloth,q)+.85*exp(-(y-HEM)/7)*gather(cloth,g,60,3)+groove(wideAt(y)-abs(x))
 if(f)out+=-.1*exp(-((x/.35)**2))+.09*cloth(1,y*.9,3)*exp(-(((abs(x)-1.6)/1.2)**2))
 return {p:add(q,n,out),n}}
const skinS=(f,e,s,t)=>{s=clamp(s,0,S);t=clamp(t,0,B);const q=sleeveAt(f,e,s,t),n=normalOf((a,b)=>sleeveAt(f,e,a,b),clamp(s,.05,S-.05),clamp(t,.05,B-.05),.05,.05).map(v=>(f?-1:1)*e*v),g=ringTurn(f,t),d=s/S*LONG
 const out=crinkle(cloth,q)+.6*exp(-(LONG-d)/6)*gather(cloth,g,18,e*5)+groove(d)+groove((B-t)/B*mix(32,CUFF,s/S))
 return {p:add(q,n,out),n}}
const pieces=[],lines=[],pick=(f,x,y)=>{const [u,k]=gridOf(f,x,y);return skinB(f,u,k)}
const finish=(o,probe)=>{directions(o);let d=0;for(let v=0;v<o.p.length;v+=3*probe.step){const n=probe.at(v/3);d+=o.n[v]*n[0]+o.n[v+1]*n[1]+o.n[v+2]*n[2]}if(d<0){for(let t=0;t<o.i.length;t+=3)[o.i[t+1],o.i[t+2]]=[o.i[t+2],o.i[t+1]];o.n=o.n.map(v=>-v)}pieces.push(o,lining(o,.18));return o}
const MY=-33 // the middle of the print
for(const f of [true,false]){
 const h=f?1:-1,kept=new Map(),at=(x,y)=>{const key=x.toFixed(4)+y.toFixed(4);if(!kept.has(key))kept.set(key,pick(f,x,y));return kept.get(key)}
 // The middle runs from the hem to the neck between the two lines of piping.
 const cols=range(-1,1,160),level=[...range(HEM,LOW,16),...range(LOW,BEND,18).slice(1),...range(BEND,PANEL,46).slice(1)],rise=range(0,1,64).slice(1).map(v=>1-(1-v)**1.6)
 const make=(name,us,rs,place,seam)=>{const pts=[],nor=[],o=sheet(name,us,rs,(u,r)=>{const s=place(u,r),q=at(...s);pts.push(s);nor.push(q.n);return q.p});o.cm=pts.flatMap(([x,y])=>[x*h,y-MY]);o.seam=pts.map(([x,y])=>min(wideAt(y)-abs(x),abs(x)>NECK?abs(crest(f,x)-y):9,seam(x,y)));return finish(o,{step:37,at:v=>nor[v]})}
 const topAt=TOP(f),line=(x,y)=>abs(abs(x)-curve(f,y))+(y<LOW?9:0)
 make(f?'front':'back',cols,range(0,level.length+rise.length-1,level.length+rise.length-1),(u,r)=>{
  if(r<level.length){const y=level[r];return [u*(y<LOW?wideAt(y):min(wideAt(y),curve(f,y))),y]}
  const v=rise[r-level.length],y=mix(PANEL,END(f),v);return [u*curve(f,y),mix(PANEL,crest(f,u*topAt),v)]
 },(x,y)=>min(line(x,y),y-HEM,f?abs(x)+.2:9))
 for(const e of [1,-1])make(f?'front':'back',range(0,1,34),[0,...rise],(t,v)=>{
  const y=mix(PANEL,END(f),v),q=mix2([curve(f,y),y],[wideAt(mix(PANEL,TIP[1],v)),mix(PANEL,TIP[1],v)],t),over=crest(f,mix(topAt,TIP[0],t))-mix(crest(f,topAt),TIP[1],t);return [q[0]*e,q[1]+over*v**4]
 },(x,y)=>min(line(x,y),y-PANEL))
 for(const e of [1,-1]){
  const ap=[],an=[],panel=sheet('accent',range(0,1,30),[...range(LOW,BEND,22),...range(BEND,PANEL,46).slice(1)],(t,y)=>{const a=min(curve(f,y),wideAt(y)-.02),s=[e*mix(a,wideAt(y),t),y],q=at(...s);ap.push(s);an.push(q.n);return q.p})
  panel.cm=ap.flatMap(([x,y])=>[x*h,y-MY]);panel.seam=ap.map(([x,y])=>min(wideAt(y)-abs(x),abs(abs(x)-curve(f,y)),PANEL-y));finish(panel,{step:11,at:v=>an[v]})
  const path=[];for(const y of [...range(LOW+.02,BEND,46),...range(BEND,-22,46).slice(1),...range(0,1,70).slice(1).map(v=>mix(-22,END(f),1-(1-v)**2))])path.push([e*min(curve(f,y),wideAt(y)-.05),y])
  pieces.push(tube('piping',path.map(([x,y])=>{const q=at(x,y);return {p:add(q.p,q.n,.03),n:q.n}}),.17))
  lines.push(range(curve(f,PANEL)+.4,wideAt(PANEL)-.4,50).map(x=>{const q=at(x*e,PANEL+.35);return {p:q.p,n:q.n}}))
 }
}
// A narrow tape covers the seam on top of each shoulder.
for(const e of [1,-1]){const at=x=>{const u=e*(NJ+(x-NECK)/(TIP[0]-NECK)*(J-NJ))/J,a=skinB(true,u,K),b=skinB(false,u,K),c=skinB(true,u,K-1).p,d=skinB(false,u,K-1).p,n=unit(add(a.n,b.n));return {p:add(mix3(a.p,b.p),n,.02),w:unit(sub(c,d)).map(v=>v*.42),m:n.map(v=>v*.07),n}},xs=range(NECK+.1,TIP[0]-.1,150)
 pieces.push(strip('back',xs,at,(j,k)=>[k*.14,45+(j<8?j:14-j)*.12]));for(const v of [-.62,.62])lines.push(xs.map(x=>{const r=at(x);return {p:add(add(r.p,r.w,v),r.m),n:r.n}}))}
for(const e of [1,-1]){
 // One piece around the arm: the front half, the top, and the back half. On the print, the front of the left sleeve is to the viewer's left.
 const flat=[],nor=[],o=sheet(e>0?'sleeveL':'sleeveR',range(-B,B,120),range(0,S,130),(t,s)=>{const f=t<0,q=skinS(f,e,s,abs(t)),[x,y]=sleeve(s,abs(t)),r=[x-TIP[0],y-TIP[1]],along=r[0]*run[0]+r[1]*run[1],side=r[0]*away[0]+r[1]*away[1];flat.push([(t<0?-1:1)*e*side,LONG/2-along]);nor.push(q.n);return q.p})
 o.cm=flat.flat();o.seam=range(0,S,130).flatMap(s=>range(-B,B,120).map(t=>min(s/S*LONG,(1-s/S)*LONG,(B-abs(t))/B*mix(32,CUFF,s/S))));finish(o,{step:41,at:v=>nor[v]})
 // Piping crosses the forearm in an arc.
 pieces.push(tube('piping',range(-B+.05,B-.05,170).map(t=>{const q=skinS(t<0,e,S*(.5+.38*(abs(t)/B)**1.7),abs(t));return {p:add(q.p,q.n,.03),n:q.n}}),.17))
 // The cuff.
 const band=g=>{const a=wrist(1,e,g,1.2),c=wrist(1,e,g,1.2,0),n=unit(sub(a,c)),d=arm(1).d;return {p:add(a,n,.06+.42*gather(cloth,g*zOf,18,e*5)),w:d.map((v,i)=>v*(i?-1.35:-1.35*e)),m:n.map(v=>v*.13),n}}
 pieces.push(strip('cuff'+(e>0?'L':'R'),range(0,PI*2,240),g=>band(g),(j,k)=>[k*.11,(j<8?j:14-j)*.5]));for(const v of [-.35,.35])lines.push(range(0,PI*2,240).map(g=>{const r=band(g);return {p:add(add(r.p,r.w,v),r.m),n:r.n}}))
}
// The hem band, open at the zipper.
const belt=g=>{const c=cos(g),n=unit([sin(g)/HX,0,c/(c>0?HZF:HZB)]);return {p:add([sin(g)*HX,HY-1.35+.25*cloth(sin(g)*4,2,cos(g)*4),c*(c>0?HZF:HZB)],n,.08+.5*gather(cloth,g>PI?g-PI*2:g,60,3)*smooth(min(g,PI*2-g),.02,.12)),w:[0,1.75,0],m:n.map(v=>v*.14),n}},GAP=.028
pieces.push(strip('waistband',range(GAP,PI*2-GAP,760),belt,(j,k)=>[k*.13,(j<8?j:14-j)*.6]));for(const v of [-.3,.35])lines.push(range(GAP+.02,PI*2-GAP-.02,760).map(g=>{const r=belt(g);return {p:add(add(r.p,r.w,v),r.m),n:r.n}}))
// The collar stands up, leans in a little and opens at the front.
const TALL=7.2,OPEN=.05,collar=(g,v)=>{const b=neckAt(g),c=cos(g),n=unit([sin(g)/7.7,0,c/(c>0?8.2:6.2)]),o=1-smooth(min(g,PI*2-g),0,.5),lean=mix(.3,.55,v)-.5*smooth(v,.02,.2)*(1-smooth(v,.3,.9))+.35*sin(v*PI)-.3*o*v;return add([b[0],b[1]+TALL*v*(c>0?mix(1,1.12,c):1),b[2]-(c>0?1.5*c*v:-.6*c*v)],n,lean+.09*cloth(g*2.2,v*2.4,5)+.05*cloth(g*6,v*5,2))}
const gs=range(OPEN,PI*2-OPEN,170),band=sheet('collar',gs,range(-.1,1,31),collar,{flat:(g,v)=>[g*8,v*TALL],seam:(g,v)=>min(v,1-v)*TALL});directions(band)
{const v=(15*171+40)*3,n=[sin(gs[40]),0,cos(gs[40])];if(band.n[v]*n[0]+band.n[v+2]*n[2]<0){for(let t=0;t<band.i.length;t+=3)[band.i[t+1],band.i[t+2]]=[band.i[t+2],band.i[t+1]];band.n=band.n.map(c=>-c)}}
pieces.push(band,lining(band,.34));const lip=gs.map(g=>{const q=collar(g,1),n=unit([sin(g),0,cos(g)]);return {p:add(q,n,-.17),n}})
pieces.push(tube('piping',lip,.24),...[gs[0],gs.at(-1)].map(g=>tube('collar',range(0,1,24).map(v=>({p:add(collar(g,v),[sin(g),0,cos(g)],-.17),n:[0,0,1]})),.19)))
lines.push(gs.slice(2,-2).map(g=>({p:collar(g,.045),n:unit([sin(g),0,cos(g)])})))
// The zipper: tape, a row of teeth and a puller.
const zip=[...range(HY-3,HY+.3,14).map(y=>({p:[0,y,HZF+.12],n:[0,0,1]})),...range(1.2,K,170).map(k=>{const q=skinB(true,0,k).p;return {p:[0,q[1],q[2]+.1],n:normalOf((a,b)=>bodyAt(true,a,b),0,clamp(k,.05,K-.05),.004,.05)}}),...range(.04,.97,30).map(v=>{const a=collar(OPEN,v);return {p:[0,a[1],a[2]+.03],n:unit([0,.2,1])}})]
pieces.push(strip('zip',range(0,zip.length-1,zip.length-1),k=>({p:add(zip[k].p,zip[k].n,-.02),w:[.62,0,0],m:zip[k].n.map(v=>v*.06)}),(j,k)=>[k*.4,j*.1]))
pieces.push(stitches([zip.map(q=>({p:add(q.p,q.n,.05),n:q.n}))],{long:.17,gap:.07,wide:.13,name:'zip'}))
{const top=zip.at(-3),d=unit(sub(zip.at(-12).p,top.p)),c=t=>add(add(top.p,top.n,.3+.12*sin(t*PI)),d,t*3.1);pieces.push(strip('metal',range(0,1,14),t=>({p:c(t),w:[t<.32?.33:.2+.1*smooth(t,.4,.7),0,0],m:top.n.map(v=>v*(t<.32?.17:.07))})))}
for(const e of [-1,1])lines.push(range(1.4,K-.6,190).map(k=>{const [x]=torso(true,0,k),q=skinB(true,e*.026,k);return {p:q.p,n:q.n}}))
pieces.push(stitches(lines,{long:.24,gap:.1,wide:.026,lift:.1}))
await write(process.argv[3]||'dist/mockup-trackjacket.glb',{id:'trackjacket',reach:30},pieces,[0,-28,0])
