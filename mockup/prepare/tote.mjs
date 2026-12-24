// Builds the tote bag from its measurements: two canvas panels, a stitched hem and two webbing handles, hanging from its handles.
//   node mockup/prepare/tote.mjs [dist/mockup-tote.glb]
import {abs,add,cos,cross,directions,exp,hypot,lining,max,min,mix,noise3,PI,range,sheet,sin,smooth,sqrt,stitches,sub,tube,unit,write} from './pieces.mjs'
const W=19,H=21,HEM=2.8,AT=8.2,LOOP=27,cloth=noise3(11)
// One side of the bag. x and y are places on the flat cloth, side is 1 for the front and -1 for the back.
const wall=side=>(x,y)=>{
 const u=x/W,edge=(1-abs(u)**5)*smooth(y,-H,-H+7),open=mix(3.1,1.5,smooth(y,-8,H)),swell=max(0,1-abs(u)**2.3)**.75*sqrt(max(0,1-((min(0,y+H-7)/7)**2)))*open
 // The weight hangs from the handles: the hem dips between them, and folds run down and outwards from each one.
 const down=H-y,pull=exp(-(((abs(x)-AT)/3.4)**2)),dip=-.75*(1-pull)*exp(-down/9)*(1-abs(u)**6*.3)
 let fold=0;for(const [a,s,w,k,l] of [[-AT,-.3,.85,.34,15],[-AT,.05,.7,.26,11],[-AT,.34,.95,.4,17],[AT,.27,.85,.36,16],[AT,-.02,.7,.24,10],[AT,-.38,.95,.4,18]]){const c=a+s*down+sin(down*.17+a+side)*.5,z=(x-c*(side<0?.94:1))/(w*(1+down*.07));fold+=1.7*k*exp(-z*z)*smooth(down,1.5,6)*exp(-down/l)}
 const bent=cloth(x*.13,y*.11,side*8)*1.1,line=(a,b,o)=>{const v=cloth((x*a+y*b)*.24+bent+o,(y*a-x*b)*.075+side*13,o);return max(0,1-abs(v)*2.2)**2},soft=cloth(x*.1+side*20,y*.075,side*3)*.8+(line(.92,.38,3)+line(.86,-.5,9))*.03+cloth(x*.3+side*7,y*.24,2)*.09,crease=exp(-(((x+side*.35)/.4)**2))*.03
 const hem=.06*smooth(y,H-HEM-.12,H-HEM+.05),corner=smooth(abs(x),W-5,W)*smooth(-y,H-6,H)
 return [x*mix(.972,1,abs(u)**8)-corner*.5*Math.sign(x)-Math.sign(x)*.35*exp(-(((y-2)/9)**2))*abs(u)**4,y+dip*.8+corner*.55+cloth(x*.1,side,8)*.15*smooth(-y,H-6,H),side*(swell+(fold+soft*.95-crease)*edge*mix(.25,1,smooth(down,1.5,7))+hem*edge+.02)]
}
const colsX=range(-PI/2,PI/2,190).map(a=>W*(sin(a)*.35+a/(PI/2)*.65)),rowsY=range(0,1,200).map(t=>-H+2*H*t)
const pieces=[],lines=[],nearest=(x,y)=>min(W-abs(x),y+H,abs(H-HEM-y)*1.2,H-y+.3)
for(const [side,name] of [[1,'front'],[-1,'back']]){
 const at=wall(side),flip=side<0,face=directions(sheet(name,colsX,rowsY,at,{flat:(x,y)=>[flip?-x:x,y],seam:nearest,back:flip}))
 const inside=lining(face,.17);inside.name=name+'-in';pieces.push(face,inside)
 const normal=(x,y)=>{const h=.05,X=max(-W+h,min(W-h,x)),Y=max(-H+h,min(H-h,y)),n=unit(cross(sub(at(X+h,Y),at(X-h,Y)),sub(at(X,Y+h),at(X,Y-h))));return n.map(v=>v*side)},on=(x,y)=>({p:at(x,y),n:normal(x,y)})
 pieces.push(tube(name+'Hem',range(-W,W,150).map(x=>{const {p,n}=on(x,H);return {p:add(p,n,-.085),n}}),.115))
 // Thread: along the hem, and a crossed box that holds each end of a handle.
 lines.push(range(-W+.3,W-.3,200).map(x=>on(x,H-HEM+.12)),range(-W+.3,W-.3,200).map(x=>on(x,H-.35)))
 for(const s of [-1,1]){const l=s*AT-1.05,r=s*AT+1.05,b=H-HEM+.45,t=H-.7;for(const [x0,y0,x1,y1] of [[l,b,l,t],[r,b,r,t],[l,b,r,b],[l,t,r,t],[l,b,r,t],[l,t,r,b]])lines.push(range(0,1,24).map(k=>on(mix(x0,x1,k),mix(y0,y1,k))))}
 // The handle starts inside the hem, turns flat over the hook and comes back down.
 const tall=LOOP-(side<0?.9:0),foot=s=>{const p=at(s*AT,H),n=normal(s*AT,H);return add(p,n,-.5)},L=foot(-1),R=foot(1),lean=side*1.36
 const path=range(-1,1,150).map(s=>{const a=abs(s),base=s<0?L:R,x=mix(0,base[0],a**.92*Math.sign(1))+ (side<0?.5*(1-a*a):0),k=1-a;return [x,base[1]+tall*max(0,1-a**2.5)**.78,mix(base[2],lean,sin(PI/2*smooth(k,.04,1)))]})
 const tail=(e,o)=>[1.5,.7].map(d=>add(add(at(e*AT,H-d*1.5),normal(e*AT,H-d*1.5),-.52),[0,0,0])),full=[...tail(-1),...path,...tail(1).reverse()],n=full.length,WIDE=1.28,THICK=.11
 const turns=full.map((p,k)=>{const t=unit(sub(full[min(n-1,k+1)],full[max(0,k-1)])),s=max(-1,min(1,(k-2)/150*2-1)),out=unit([t[1]*-1,t[0],0].map(v=>v)),f=PI/2*smooth(1-abs(s),.04,1),w=unit(add(out.map(v=>v*cos(f)),[0,0,1],sin(f)));const m=unit(cross(t,w));return {p,w:unit(cross(m,t)),m}})
 const RING=[[-1,-.55],[-1,.55],[-.93,1],[-.5,1],[0,1],[.5,1],[.93,1],[1,.55],[1,-.55],[.93,-1],[.5,-1],[0,-1],[-.5,-1],[-.93,-1],[-1,-.55]]
 let d=0;const dist=turns.map((q,k)=>d+=k?hypot(...sub(q.p,turns[k-1].p)):0),web=directions(sheet('handles',range(0,14,14),range(0,n-1,n-1),(j,k)=>{const {p,w,m}=turns[k],[a,b]=RING[j];return add(add(p,w,a*WIDE),m,b*THICK)},{flat:(j,k)=>[(j<8?j:14-j)*.4,dist[k]],seam:()=>.6}))
 let o=0;for(let k=0;k<n;k++)for(let j=0;j<15;j++){const v=(k*15+j)*3;for(let c=0;c<3;c++)o+=(web.p[v+c]-turns[k].p[c])*web.n[v+c]}
 if(o<0){for(let t=0;t<web.i.length;t+=3)[web.i[t+1],web.i[t+2]]=[web.i[t+2],web.i[t+1]];web.n=web.n.map(v=>-v)}
 pieces.push(web)
}
pieces.push(stitches(lines,{long:.32,gap:.12,wide:.04}))
await write(process.argv[2]||'dist/mockup-tote.glb',{id:'tote',reach:30},pieces,[0,13.4,0])
