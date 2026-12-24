// Builds jeans, jean shorts and mesh shorts from their measurements: four leg panels, waistband, pockets, loops and thread.
//   node mockup/prepare/trousers.mjs jeans|jorts|shorts|trackpants [out.glb]
// Heights go down from the waist. On a panel, `d` is the distance in centimeters from the outer seam, along the cloth.
import {abs,add,clamp,cos,cross,crinkle,gather,directions,dome,exp,hypot,layFlat,lining,max,min,mix,noise3,PI,random,range,sheet,sin,smooth,sqrt,stitches,strip,sub,tube,unit,write} from './pieces.mjs'
import {hang} from './hang.mjs'
const denim={band:4,crotch:-27,hips:[[0,14.6,10.2,10.4],[-4,15.4,10.6,11.1],[-11,17,11.2,12.6],[-19,18.6,11.5,13.4],[-27,18.9,11.4,12.8]]}
const kinds={
 jeans:{...denim,hem:-104,legs:[[-27,9.45,11.4,12.8,0],[-38,9.5,10.7,11.6,.5],[-58,8.9,9.8,10,1.3],[-82,8.4,8.9,9,2.3],[-104,8.5,9,9.2,2.6]],stack:.62,wave:1},
 jorts:{...denim,hem:-45,legs:[[-27,9.45,11.4,12.8,0],[-35,10,11.6,12.5,.35],[-45,10.6,12,12.5,.7]],stack:0,wave:.95},
 shorts:{band:4.2,crotch:-30,hem:-54,hips:[[0,14.2,10.2,10.4],[-4,14.8,10.6,10.9],[-9,17.4,12,12.6],[-20,21,13.4,14.6],[-30,22.4,13.4,14.4]],legs:[[-30,11.2,13.4,14.4,0],[-40,12.3,13.9,14.6,.3],[-54,13.2,14.4,15,.8]],stack:0,wave:1.25,elastic:true},
 trackpants:{band:4,crotch:-29,hem:-94,hips:[[0,14.4,10.2,10.4],[-4,15,10.6,10.9],[-9,18.8,12.2,13.2],[-19,22,13.8,15],[-29,23.4,14,15]],legs:[[-29,11.7,14,15,0],[-42,12.9,13.9,14.3,.3],[-60,13,13.2,13.4,.5],[-80,11.8,11.8,12,1.3],[-97,9.2,9.2,9.6,3.6]],stack:0,wave:1.1,elastic:true,nylon:true}
}
const kind=process.argv[2],K=kinds[kind];if(!K)throw Error('Name jeans, jorts, shorts or trackpants')
// The hips and the legs know each other's next measure, so the cloth runs on smoothly.
{const l=K.legs[1],h=K.hips.at(-2);K.hips.push([l[0],2*l[1]+l[4],l[2],l[3]]);K.legs.unshift([h[0],h[1]/2,h[2],h[3],0])}
const {band,crotch:YC,hem:HEM}=K,RISE=YC+13,blue=!K.elastic,cloth=noise3({jeans:23,jorts:41,shorts:67,trackpants:53}[kind])
const table=(rows,y)=>{let k=1;while(k<rows.length-1&&y<rows[k][0])k++;const a=rows[k-1],b=rows[k],at=i=>rows[clamp(i,0,rows.length-1)],t=clamp((y-a[0])/(b[0]-a[0]),0,1),p=at(k-2),q=at(k+1)
 return a.slice(1).map((v,c)=>{const i=c+1,h=b[0]-a[0],m0=p===a?(b[i]-a[i])/h:(b[i]-p[i])/(b[0]-p[0]),m1=q===b?(b[i]-a[i])/h:(q[i]-a[i])/(q[0]-a[0]),t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a[i]+(t3-2*t2+t)*h*m0+(3*t2-2*t3)*b[i]+(t3-t2)*h*m1})}
// The bare shape. t runs from the outer seam (0) to the middle seam or the inner seam (1).
function shape(front,t,y){
 const q=t*PI/2,h=t*PI,f=front?1:-1
 if(y<=YC){const [rx,zf,zb,gap]=table(K.legs,y),z=front?zf:zb;return {x:gap+rx+cos(h)*rx,z:f*sin(h)*z,nx:cos(h)/rx,nz:f*sin(h)/z}}
 const [X,zf,zb]=table(K.hips,y),z=front?zf:zb,w=smooth(RISE-y,0,RISE-YC),r=X/2,k=1-w
 const nq=[cos(q)/X,sin(q)/z],nh=[cos(h)/r,sin(h)/z],lq=hypot(...nq),lh=hypot(...nh)
 return {x:k*X*cos(q)+w*(r+r*cos(h)),z:f*(k*z*sin(q)+w*z*sin(h)),nx:k*nq[0]/lq+w*nh[0]/lh,nz:f*(k*nq[1]/lq+w*nh[1]/lh)}
}
// Even steps along the cloth instead of even angles.
const tables=new Map(),along=(front,y)=>{const key=(front?'f':'b')+y.toFixed(4);if(!tables.has(key)){const l=[0];let o=shape(front,0,y);for(let k=1;k<=48;k++){const n=shape(front,k/48,y);l.push(l[k-1]+hypot(n.x-o.x,n.z-o.z));o=n}tables.set(key,l)}return tables.get(key)}
const wide=(front,y)=>along(front,y)[48],turn=(front,a,y)=>{const l=along(front,y),want=a*l[48];let k=1;while(k<48&&l[k]<want)k++;return (k-1+(want-l[k-1])/(l[k]-l[k-1]||1))/48}
// The legs inside, a little smaller than the cloth. They are not drawn.
const legs=blue?[[YC+7,8.9,8.3,9.3,9.6,.2],[YC,9.1,7.9,9.2,9.2,.2],[-42,10,7.7,8.4,8.2,1.4],[-57,10.2,6.2,6.6,6.4,2.9],[-70,10.4,5.7,5.6,6.4,.6],[-84,10.8,4.9,5,6,-1.2],[-97,11,3.9,4.6,5,-1.4],[-104,11.1,4,5,5,-1]]:K.nylon?[[YC+7,9.8,9.2,9.8,10.4,.2],[YC,10.1,9.1,10,10.2,.2],[-44,11.2,9,9.4,9.4,1],[-58,11.7,7.8,8,7.8,1.6],[-72,12.1,7.2,7.2,7.6,.4],[-86,12.5,5.6,5.8,6.2,-.6],[-97,12.8,4,4.4,4.8,-.6]]:[[YC+7,9.4,8.8,9.6,10,.2],[YC,9.6,8.9,9.8,9.8,.2],[-60,10.4,8,9,8.6,.9]]
const body=y=>{const o=[];if(y<=YC+7){const [cx,rx,zf,zb,cz]=table(legs,max(y,legs.at(-1)[0]));for(const s of [1,-1])o.push({x:s*cx,z:cz+(zf-zb)/2,rx,rz:(zf+zb)/2})}
 if(y>YC+7){const [X,zf,zb]=table(K.hips,y),m=(K.elastic?.86:.965)*(1-.2*(1-smooth(y,YC+7,YC+13)));o.push({x:0,z:(zf-zb)/2*m,rx:X*m,rz:(zf+zb)/2*m})}return o}
// Elastic pulls the wide legs of track pants in at the ankle.
const CUFF=2.6,DOWN=HEM-2.2,CX=12.8,cuffAt=g=>[CX+cos(g)*5.1,-.2+sin(g)*5.7],ankle=q=>{const [rx,zf,zb,gap]=table(K.legs,HEM),s=q[0]<0?-1:1,g=Math.atan2(q[2]/(q[2]>0?zf:zb),(abs(q[0])-gap-rx)/rx),[x,z]=cuffAt(g);return [s*x,DOWN,z]}
const hung=hang({shape,turn,top:-band+1.2,fixedAbove:-band-.1,hem:HEM,crotch:YC,body,seed:{jeans:3,jorts:11,shorts:29,trackpants:17}[kind],floorAt:K.stack?HEM:null,stiff:blue?.2:K.nylon?.12:.05,stiffWide:blue?.03:0,shear:blue?.6:.25,hemHold:K.stack?.25:K.nylon?1:0,hemAt:K.nylon?ankle:null,gravity:K.nylon?240:420,
 slack:(y,front)=>1+0+(K.stack?.1*smooth(-y,60,76)*(1-smooth(-y,98,102))+(front?0:.05*exp(-(((y+58)/8)**2))):0)+(front?.012:.035)*smooth(-y,band+6,band+16)})
// Beyond a seam the cloth goes on in the next panel.
const place3=(front,side,d,y)=>{const arc=wide(front,y);if(d<0)return hung(!front,side,-d/wide(!front,y),y);if(d>arc)return y<=YC?hung(!front,side,1-(d-arc)/wide(!front,y),y):hung(front,-side,1-(d-arc)/arc,y);return hung(front,side,d/arc,y)}
function point(front,side,a,y){
 a=clamp(a,0,1);const arc=wide(front,y),d=a*arc,e=(1-a)*arc,h=.18,p=place3(front,side,d,y),[x,,z]=p,Y=clamp(y,HEM+h,-band+1.2-h)
 let m=cross(sub(place3(front,side,d+h,Y),place3(front,side,d-h,Y)),sub(place3(front,side,d,Y+h),place3(front,side,d,Y-h)));m=unit((front?1:-1)*side>0?m.map(v=>-v):m)
 let out=cloth(x*.5,y*.5,z*.5)*(blue?.05:.04)
 if(K.elastic)out+=(K.nylon?.6*gather(cloth,Math.atan2(z,x),52,9):.34*sin(Math.atan2(z,x)*34+cloth(x*.1+50,y*.1,z*.1+100)*2.5))*exp((y+band)/5.5)*smooth(-y,band-.2,band+.8)
 if(K.nylon){out+=crinkle(cloth,p);const g=Math.atan2(z+.2,abs(x)-CX);out+=.75*exp(-(y-HEM)/7)*gather(cloth,g,22,4)+.05*exp(-(((y+57)/.8)**2))*cloth(x*1.4,3,z*1.4)-.04*exp(-(((y+57)/.2)**2))}
 // Seams pull in and lie double beside the thread. Hems are double cloth. Washing shrinks the thread, and the cloth puckers along it.
 const seam=q=>-.13*exp(-((q/.13)**2))+.05*exp(-(((q-.38)/.24)**2));out+=seam(d);if(!K.elastic||y>YC)out+=seam(e)*(front&&y>YC?.5:1)
 // Creases that wear leaves in stiff cloth: sharp ridges behind the knee, at the ankle and beside the crotch.
 if(blue){const crease=(u,v,w)=>max(0,1-abs(cloth(u,v,w))*2.6)**2.2,at=K.stack?.8*smooth(-y,74,90)+(front?.3:.85)*exp(-(((y+56)/8)**2)):0,groin=(front?.75:.55)*exp(-(((y-YC-2)/6)**2))*exp(-((e/7)**2)),slant=(front?1:-1)*(e-6)*.5
  out+=smooth(min(d,e),.3,2.6)*(.5*at*crease(d*.1+side*7,y*.27+d*.05,front?2:8)+.36*groin*crease(d*.1,(y+slant)*.36,side*4+(front?0:9)))}
 const cuff=y-HEM;if(kind!=='jorts'&&!K.nylon)out+=.07*(1-smooth(cuff,1.35,1.5))
 if(blue)out+=.08*smooth(min(d,e),0,.25)*cloth(x*.95,y*1.25,z*.95+20)*min(1,exp(-(((d-.5)/.7)**2))+exp(-(((e-.5)/.7)**2))+(K.stack?exp(-(((cuff-.9)/1.1)**2)):0))
 if(front){const v=-band-y,o=blue?(d/11)**2+(v/8.6)**2:(d/3.4)**4+((v-9)/8.5)**4;if(v>=0&&blue)out-=.2*(1-smooth(o,.93,1.02))*smooth(d,0,.6);if(!blue&&!K.nylon)out-=.22*exp(-(((d-.75)/.3)**2))*smooth(v,1.5,3)*(1-smooth(v,15,17))
  if(blue&&side>0&&y>YC+8)out+=.09*(1-smooth(e,3.9,4.1))*smooth(e,0,.4)}
 else if(blue){const v=-band-y-yoke(e,arc);out+=.07*(1-smooth(v,-.1,.12))}
 return add(p,m,out)
}
function yoke(e,arc){return 3.4+3.6*(1-e/arc)**0*(e/arc<1?1-min(1,e/arc):0)}
const facing=(front,side,a,y)=>{const h=.12/wide(front,y),A=clamp(a,h,1-h),Y=clamp(y,HEM+.12,-band+1),u=sub(point(front,side,A+h,Y),point(front,side,A-h,Y)),v=sub(point(front,side,A,Y+.1),point(front,side,A,Y-.1)),n=unit(cross(u,v));return (front?1:-1)*side>0?n.map(c=>-c):n}
const on=(front,side,d,y,lift=0)=>{const a=d/wide(front,y),n=facing(front,side,a,y);return {p:add(point(front,side,a,y),n,lift),n}}
// Panels.
const cols=range(-PI/2,PI/2,78).map(a=>(sin(a)*.4+a/(PI/2)*.6)/2+.5),fine=blue?.62:.5
const rows=[...range(HEM,HEM+1.6,5),...range(HEM+1.6,YC,Math.round((YC-HEM-1.6)/fine)).slice(1),...range(PI/2,0,26).slice(1).map(f=>RISE-(RISE-YC)*sin(f)),...range(RISE,-band+1.2,Math.round((-band+1.2-RISE)/.42)).slice(1)]
// Track pants have a colored panel down the side: wide over the hip, where piping curves back to the seam, and narrow below.
const LOW=-47,TURN=-27,stripe=(front,y)=>front?2.4+4.6*sqrt(max(0,1-max(0,(TURN+6-y)/6)**2))*(y>TURN?1:0):3.4
const pieces=[],lines=[],mid=(HEM-band)/2,names=[]
for(const front of [true,false])for(const side of [1,-1]){
 const name=(front?'front':'back')+(side>0?'L':'R'),right=(front?1:-1)*side // +1 when the outer seam is on the viewer's right
 const edge=y=>K.nylon&&y>=LOW?stripe(front,y)/wide(front,y):0,own=K.nylon?[...rows.filter(y=>y<LOW-.05),LOW-.001,LOW,...rows.filter(y=>y>LOW+.05)]:rows
 const p=sheet(name,cols,own,(u,y)=>{const s=edge(y);return point(front,side,s+(1-s)*u,y)},{flat:(u,y)=>{const s=edge(y);return [(.5-s-(1-s)*u)*wide(front,y)*right,y-mid]},seam:(u,y)=>{const w=wide(front,y),s=edge(y),a=s+(1-s)*u;return min(a*w,(1-a)*w,(y-HEM)*.8,-band-y+.4)},back:right>0})
 directions(p);const o=facing(front,side,.5,mid),v=(Math.floor(rows.length/2)*cols.length+39)*3;if(p.n[v]*o[0]+p.n[v+2]*o[2]<0)throw Error(name+' is inside out')
 layFlat(p,[0,0]);names.push(name)
 // Denim is palest where it is worn: the front of the thigh, the knee, and the seat.
 if(blue)p.fade=rows.flatMap(y=>cols.map(a=>{const m=exp(-(((a-.47)/.2)**2)),torn=kind==='jorts'?.95*exp(-(((y-HEM)/.55)**2)):0;return torn+(1-torn)*(front?m*(.62*exp(-(((y-YC+13)/17)**2))+(K.stack?.3*exp(-(((y+58)/9)**2)):0)):m*.42*exp(-(((y-YC-5)/9)**2)))}))
 pieces.push(p,lining(p,.16))
 if(K.nylon){
  const o=sheet('accent',range(0,1,12),[...range(LOW,TURN,30),...range(TURN,TURN+6,24).slice(1),...range(TURN+6,-band+1.2,44).slice(1)],(u,y)=>point(front,side,u*edge(y),y),{flat:(u,y)=>[u*edge(y)*wide(front,y)*right,y-mid],seam:(u,y)=>min(u,1-u)*stripe(front,y),back:right>0});directions(o);{const v=(40*13+6)*3,n=facing(front,side,.05,LOW+15);if(o.n[v]*n[0]+o.n[v+1]*n[1]+o.n[v+2]*n[2]<0){for(let t=0;t<o.i.length;t+=3)[o.i[t+1],o.i[t+2]]=[o.i[t+2],o.i[t+1]];o.n=o.n.map(c=>-c)}}
  pieces.push(o,lining(o,.16));if(front)pieces.push(tube('piping',[...range(.02,1,6).map(u=>[u*stripe(true,TURN),TURN]),...range(TURN,-band+.1,120).slice(1).map(y=>[stripe(true,y),y])].map(([d,y])=>on(front,side,d,y,.03)),.17))
  lines.push(range(.02,.98,110).map(a=>on(front,side,a*wide(front,-57.4),-57.4)))
 }
}
// Rounded edges at the ends of the legs.
const ringAt=(side,y)=>[...range(0,1,60).map(a=>[true,a]),...range(1,0,60).slice(1,-1).map(a=>[false,a])].map(([f,a])=>{const n=facing(f,side,a,y);return {p:add(point(f,side,a,y),n,-.08),n}})
if(kind!=='jorts'&&!K.nylon)for(const side of [1,-1])pieces.push(tube('hem'+(side>0?'L':'R'),ringAt(side,HEM),.12,1,true))
// The waistband goes once around, g from the middle of the front over the left side. On jeans the end lies over the start.
const around=(g,y)=>{const q=((g%4)+4)%4,k=Math.floor(q),f=q-k,[front,side,a]=[[true,1,1-f],[false,1,f],[false,-1,1-f],[true,-1,f]][k],s=shape(front,turn(front,a,y),y);return {p:[s.x*side,y,s.z],n:unit([s.nx*side,0,s.nz])}}
const crimp=g=>K.nylon?.45*gather(cloth,g*PI/2,52,9):K.elastic?.16*sin(g*PI/2*34):0,rib=(g,off)=>{const a=around(g,-.25),b=around(g,-band+.1),w=sub(a.p,b.p).map(v=>v/2),p=add(b.p,w),dip=cloth(p[0]*.12,2,p[2]*.12)*.22;return {p:add(add(p,a.n,off+crimp(g)),[0,1,0],dip),w,m:a.n.map(v=>v*(K.nylon?.15:K.elastic?.3:.13)),n:a.n}}
const lap=blue?.13:0,start=-lap,end=4+(blue?.02:-.0001),step=g=>blue?.03+.27*smooth(g,3.72,3.9)*(g>2?1:0):.16
pieces.push(strip('waistband',range(start,end,K.elastic?760:360),g=>rib(g,step(g)),(j,k)=>[(k/(K.elastic?760:360))*88,(j<8?j:14-j)*.55]))
const bandLine=(v,from,to,n)=>range(from,to,n).map(g=>{const r=rib(g,step(g));return {p:add(add(r.p,r.w,v),r.m),n:r.n}})
if(blue){
 lines.push(bandLine(.86,.02,end-.02,700),bandLine(-.86,.02,end-.02,700),range(-.86,.86,14).map(v=>{const r=rib(end-.025,step(end));return {p:add(add(r.p,r.w,v),r.m),n:r.n}}))
 const b=rib(3.955,step(3.955));pieces.push(dome('metal',{p:add(b.p,b.m),n:b.n},.86,.3,.07))
 // Belt loops, bowed over the waistband.
 for(const g of [.42,1.12,2,2.88,3.58]){const base=around(g,-band),t=unit(cross([0,1,0],base.n)),r=rib(g,step(g)),y0=-band-1.15,y1=-.02,q=((g%4)+4)%4,k=Math.floor(q),f=q-k,[front,side,a]=[[true,1,1-f],[false,1,f],[false,-1,1-f],[true,-1,f]][k],foot=point(front,side,a,-band-.9)
  const c=y=>{const u=(y-y0)/(y1-y0),B=around(g,min(-.25,max(-band,y))),near=smooth(u,.08,.3)*(1-smooth(u,.93,1)*.5);return add([mix(foot[0],B.p[0],smooth(u,.05,.25)),y,mix(foot[2],B.p[2],smooth(u,.05,.25))],base.n,mix(.12,.46,near))}
  pieces.push(strip('loops',range(y0,y1,22),y=>{const u=unit(sub(c(y+.05),c(y-.05)));return {p:c(y),w:t.map(v=>v*.56),m:unit(cross(t,u)).map(v=>v*.1)}},(j,k)=>[(j<8?j:14-j)*.16,k*.25]))
  for(const x of [-.36,.36])lines.push(range(y0+.15,y1-.15,26).map(y=>{const u=unit(sub(c(y+.05),c(y-.05)));let m=unit(cross(t,u));if(m[0]*base.n[0]+m[2]*base.n[2]<0)m=m.map(v=>-v);return {p:add(add(c(y),t,x),m,.1),n:m}}))}
 // Double thread on the front pockets, the fly, the yoke and the outer seam; a rivet at both ends of each front pocket.
 for(const side of [1,-1]){
  const curve=k=>range(.03,PI/2-.03,90).map(f=>on(true,side,(11+k)*cos(f),-band-(8.6+k)*sin(f)))
  lines.push(curve(.3),curve(.9))
  for(const [d,v] of [[10.8,.75],[.9,8.75]]){const r=on(true,side,d,-band-v,.02);pieces.push(dome('metal',r,.42,.16,.03))}
  for(const k of [.32,.92]){const line=range(.02,.985,110).map(a=>{const w=wide(false,-band-6),e=(1-a)*w,y=-band-yoke(e,w)-0+k;return on(false,side,a*wide(false,y),y)});lines.push(line)}
  for(const front of [true,false]){lines.push(range(HEM+(kind==='jorts'?.2:.1),YC-.4,Math.round((YC-HEM)*3)).map(y=>on(front,side,wide(front,y)-.34,y)))}
  lines.push(range(-band-.2,-band-15,60).map(y=>on(false,side,.34,y)))
  for(const k of [.34,.95])lines.push(range(0,PI/2,40).map(f=>RISE-(RISE-YC)*sin(f)).concat().reverse().map(y=>y).concat(range(RISE,-band-.2,40).slice(1)).map(y=>on(false,side,wide(false,y)-k,min(y,-band-.2))).filter((_,i)=>i>6))
 }
 for(const k of [3.35,3.95])lines.push([...range(-band-.2,YC+11,50).map(y=>on(true,1,wide(true,y)-k,y)),...range(0,PI/2,26).slice(1).map(f=>{const y=YC+11-k*1.25*sin(f)*.9;return on(true,1,wide(true,y)-max(.2,k*cos(f)),y)})])
 lines.push(range(-band-.2,YC+3,60).map(y=>on(true,1,wide(true,y)-.34,y)))
 // Back pockets: cloth of their own, so they can be printed.
 for(const side of [1,-1]){
  const right=-side,PW=7.1,PH=7.9,D0=.56,Y0=-band-14.6
  const flatAt=(s,t)=>{const u=s*mix(PW-.75,PW,(t+1)/2),v=t>0?t*PH:t*PH*(1-.32*abs(s)**1.25);return [u,v]}
  // Pockets are cut straight: they keep their distance from the middle of the panel.
  const shift=(D0-.5)*wide(false,Y0),place=(u,v,lift)=>{const y=Y0+v-u*right*.05;return on(false,side,.5*wide(false,y)+shift-u*right,y,lift)}
  const name='pocket'+(side>0?'L':'R'),us=range(-PI/2,PI/2,44).map(a=>sin(a)*.5+a/(PI/2)*.5)
  const p=sheet(name,us,us,(s,t)=>{const [u,v]=flatAt(s,t),q=1-max(abs(s),abs(t));return place(u,v,.13+.07*smooth(q,0,.045)+.05*smooth(t,.72,.76)+.13*cloth(u*.28,v*.24,side*9)*smooth(q,0,.4)).p},{flat:(s,t)=>flatAt(s,t),seam:(s,t)=>(1-max(abs(s),abs(t)))*7})
  directions(p);const m=(22*45+22)*3,o=facing(false,side,D0,Y0);if(p.n[m]*o[0]+p.n[m+2]*o[2]<0){for(let t=0;t<p.i.length;t+=3)[p.i[t+1],p.i[t+2]]=[p.i[t+2],p.i[t+1]];p.n=p.n.map(v=>-v)}
  pieces.push(p);const nearTo=(s,t)=>{const [u,v]=flatAt(s,t);return place(u,v,.2)}
  for(const k of [.955,.875])lines.push([...range(1,-k,34).map(t=>nearTo(-k,t)),...range(-k,k,40).slice(1).map(s=>nearTo(s,-k)),...range(-k,1,34).slice(1).map(t=>nearTo(k,t))])
  lines.push(range(-.86,.86,50).map(s=>{const [u,v]=flatAt(s,.77);return place(u,v,.24)}))
 }
 if(kind==='jeans')for(const side of [1,-1])for(const front of [true,false])lines.push(range(.02,.98,90).map(a=>on(front,side,a*wide(front,HEM+1.25),HEM+1.25)))
}else{
 // Two rows of stretched thread hold the elastic, and a cord comes out in the middle.
 for(const v of [-.42,.42])lines.push(bandLine(v,.02,3.98,1500))
 if(K.nylon)for(const side of [1,-1]){
  // The cuff: elastic inside a tunnel of the same nylon.
  const at=g=>{const [x,z]=cuffAt(g),n=unit([cos(g)/5.1*side,0,sin(g)/5.7]);return {p:add([x*side,DOWN-CUFF/2+.5,z],n,.06+.45*gather(cloth,g>PI?g-PI*2:g,22,4)),w:[0,CUFF/2,0],m:n.map(v=>v*.13),n}}
  pieces.push(strip('cuff'+(side>0?'L':'R'),range(0,PI*2,300),k=>at(k),(j,k)=>[k*.115,(j<8?j:14-j)*.5]));for(const v of [-.3,.35])lines.push(range(0,PI*2,300).map(g=>{const r=at(g);return {p:add(add(r.p,r.w,v),r.m),n:r.n}}))
 }
 if(!K.nylon)for(const side of [1,-1])for(const front of [true,false]){for(const k of [.95,1.4])lines.push(range(.02,.98,110).map(a=>on(front,side,a*wide(front,HEM+k),HEM+k)));lines.push(range(HEM+1.6,-band-.4,190).map(y=>on(front,side,.36,y)))}
 for(const side of [1,-1]){const o=rib(side>0?.055:3.945,step(0)),from=add(o.p,o.m),n=o.n,eye=dome('metal',{p:add(from,n,-.02),n},.42,.1,.05);pieces.push(eye)
  const long=side>0?15:13.4,path=range(0,1,70).map(t=>{const y=from[1]-long*t**1.05,x=side*(1.05+1.1*sin(t*2.4)+.35*sin(t*7+side)),s=around(x>0?.05:3.95,clamp(y,HEM,-band-.1)),bulge=on(true,side,wide(true,clamp(y,YC+3,-band-.1))-abs(x),clamp(y,YC+3,-band-.1)).p[2];return [mix(from[0],x,smooth(t,0,.1)),y,mix(from[2]+.25*sin(min(1,t/.04)*PI/2),bulge+.42,smooth(t,.03,.16))]})
  const line=path.map((p,k)=>({p,n:[0,0,1]}));pieces.push(tube('cords',line,.27));const tip=line.slice(-6);pieces.push(tube('metal',tip,.33),dome('metal',{p:path.at(-1),n:unit(sub(path.at(-1),path.at(-3)))},.33,.12))}
}
// Cut-off legs end in loose threads.
if(kind==='jorts'){
 const o={name:'fray',p:[],n:[],cm:[],seam:[],i:[]},rnd=random(77)
 for(const side of [1,-1])for(let k=0;k<3300;k++){const front=rnd()<.5,a=rnd(),{p,n}=on(front,side,a*wide(front,HEM+.15),HEM+.15),t=unit(cross([0,1,0],n)),tuft=.55+.45*cloth(a*wide(front,HEM)*1.6,side*5,front?3:9),long=.2+(.35+rnd()*.65)*tuft+rnd()**7*.9,lean=(rnd()-.5)*1.5,curl=(rnd()-.5)*2.4,outw=(rnd()-.35)*.5,w=.032+rnd()*.024,first=o.p.length/3,deep=.02-rnd()*.18
  for(let q=0;q<=3;q++){const f=q/3,c=add(add(add(p,[0,-1,0],long*f-.12),t,lean*f*long*.4+curl*f*f*.5),n,deep+outw*f*f*long*.5);for(const [x,z] of [[-1,-.5],[1,-.5],[0,1]]){o.p.push(...add(add(c,t,x*w*(1-f*.3)),n,z*w*(1-f*.3)));o.n.push(...unit(add(t.map(v=>v*x*.8),n,z+.3)));o.cm.push(k*.37%9,f*long);o.seam.push(99)}}
  for(let q=0;q<3;q++)for(let j=0;j<3;j++){const A=first+q*3+j,B=first+q*3+(j+1)%3;o.i.push(A,A+3,B,B,A+3,B+3)}}
 const [a,b,c]=[0,1,2].map(e=>o.p.slice(o.i[e]*3,o.i[e]*3+3)),q=cross(sub(b,a),sub(c,a)),m=o.n.slice(o.i[0]*3,o.i[0]*3+3);if(q[0]*m[0]+q[1]*m[1]+q[2]*m[2]<0)for(let t=0;t<o.i.length;t+=3)[o.i[t+1],o.i[t+2]]=[o.i[t+2],o.i[t+1]];pieces.push(o)
}
pieces.push(stitches(lines,blue?{long:.3,gap:.1,wide:.045}:{long:.24,gap:.1,wide:.026}))
await write(process.argv[3]||'dist/mockup-'+kind+'.glb',{id:kind,reach:26},pieces,[0,(HEM+.3)/2,0])
