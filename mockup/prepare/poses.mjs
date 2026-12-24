// The joints of a person and the poses they can take. Positions are centimeters from the middle of the shirt, x to the person's left,
// y up and z to the front. All of this is measured on the standing scan, so a new person needs their own numbers.
export const joints={
 inked:{pelvis:[0,-44,0],chest:[0,10,-2],neck:[0,33,-3],shoulder:[17,22,-2],elbow:[30.5,-4,-1],wrist:[41,-26,6.5],tip:[45,-41.5,10],hip:[10.5,-46,0],knee:[13,-78,-1],ankle:[14.5,-110,-5],toe:[17,-117,14]}
}
// Turns are in degrees: `lean` to the side, `turn` around the body, `nod` to the front. L is the person's left. Arms and ankles say where the joint goes.
export const poses={
 inked:{
  relaxed:{pelvis:{move:[-2.2,-1.1,0],lean:-2.2,turn:2},chest:{move:[-1.2,-.8,0],lean:1.2,turn:-1},head:{lean:-1.5,turn:3,nod:1},
   armL:{elbow:[23.6,-5.5,-4.5],wrist:[26.3,-30.5,1.5],twist:-14},armR:{elbow:[-24.8,-5,-4],wrist:[-27.5,-30,2.5],twist:14},
   ankleL:[13.5,-110,2.5],ankleR:[-10.5,-110,-4.5],footL:10,footR:-2},
  // His left hand in the front pocket. `lift` holds the hem up at that side until the hand is in, as anybody would.
  pocket:{pelvis:{move:[-2.6,-1.2,0],lean:-2.6,turn:-3},chest:{move:[-1.4,-1,0],lean:-1.2,turn:2},head:{lean:-1.5,turn:-4,nod:1},
   armL:{elbow:[24,-6.5,-6],wrist:[15.6,-31.5,5.2],tip:[8.6,-45.5,4.6],twist:25},armR:{elbow:[-24.8,-5,-4],wrist:[-27.5,-30,2.5],twist:14},lift:{at:[16,8],height:10},
   ankleL:[14,-110,4],ankleR:[-10,-110,-5],footL:16,footR:-2}
 }
}
const {hypot,cos,sin,PI,max,min}=Math
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// Turns are quaternions, w last.
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],about=(axis,deg)=>{const h=deg*PI/360,s=sin(h);return [axis[0]*s,axis[1]*s,axis[2]*s,cos(h)]},between=(a,b)=>{const c=cross(a,b);return unit([...c,1+dot(a,b)])}
export const spin=(q,v)=>{const u=[q[0],q[1],q[2]],t=cross(u,v).map(x=>x*2),c=cross(u,t);return [v[0]+q[3]*t[0]+c[0],v[1]+q[3]*t[1]+c[1],v[2]+q[3]*t[2]+c[2]]}
const euler=({lean=0,turn=0,nod=0}={})=>qmul(about([0,1,0],turn),qmul(about([0,0,1],lean),about([1,0,0],nod))),mixq=(q,s)=>{const k=q[3]<0?-1:1;const w=min(1,q[3]*k),a=Math.acos(w),l=sin(a);if(l<1e-6)return [0,0,0,1];const h=sin(a*s)/l;return [q[0]*k*h,q[1]*k*h,q[2]*k*h,cos(a*s)]}
const step=(x,a,b)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Every bone turns around `from` in the scan and brings it to `to`. `s` goes from the scan (0) to the pose (1).
export function bonesOf(J,pose,s=1){
 const left=p=>p,right=p=>[-p[0],p[1],p[2]],out={},mix=(a,b)=>a.map((v,k)=>v+(b[k]-v)*s),trunk=(name,at,{move=[0,0,0],...r}={})=>{out[name]={from:at,to:plus(at,move,s),q:mixq(euler(r),s)}}
 trunk('pelvis',J.pelvis,pose.pelvis);trunk('chest',J.chest,pose.chest)
 const on=(b,p)=>plus(out[b].to,spin(out[b].q,sub(p,out[b].from)))
 out.head={from:J.neck,to:on('chest',J.neck),q:mixq(euler(pose.head),s)}
 for(const [S,f,a,g] of [['L',left,1],['R',right,-1]]){
  const arm=pose['arm'+S]||{},sh=f(J.shoulder),el=f(J.elbow),wr=f(J.wrist),top=on('chest',sh),lenA=hypot(...sub(el,sh)),lenB=hypot(...sub(wr,el))
  // The angles are blended, so the arm swings instead of shrinking on its way.
  const d1=unit(sub(el,sh)),d2=unit(sub(wr,el)),end=bones=>bones,qa=mixq(arm.elbow?between(d1,unit(sub(arm.elbow,plus(sh,pose.chest?.move||[0,0,0])))):[0,0,0,1],s),e=plus(top,spin(qa,d1),lenA)
  const w2=arm.elbow?unit(sub(arm.wrist,arm.elbow)):d2,qb=qmul(mixq(about(w2,arm.twist||0),s),mixq(between(d2,w2),s)),w=plus(e,spin(qb,d2),lenB)
  out['upper'+S]={from:sh,to:top,q:qa};out['fore'+S]={from:el,to:e,q:qb};out['hand'+S]={from:wr,to:w,q:arm.tip?qmul(mixq(between(spin(qb,unit(sub(f(J.tip),wr))),unit(sub(arm.tip,arm.wrist))),s),qb):qb}
  // Legs: the feet stay where they are told, and the knee bends to the front as far as it has to.
  const hip=f(J.hip),kn=f(J.knee),an=f(J.ankle),h=on('pelvis',hip),t=mix(an,pose['ankle'+S]||an),A=hypot(...sub(kn,hip)),B=hypot(...sub(an,kn)),D=min(A+B-.02,hypot(...sub(t,h))),dir=unit(sub(t,h)),x=(A*A-B*B+D*D)/2/D,y=Math.sqrt(max(0,A*A-x*x)),front=unit(sub([a*.25,0,1],dir.map(v=>v*dot([a*.25,0,1],dir)))),k=plus(plus(h,dir,x),front,y)
  out['thigh'+S]={from:hip,to:h,q:between(unit(sub(kn,hip)),unit(sub(k,h)))};out['shin'+S]={from:kn,to:k,q:between(unit(sub(an,kn)),unit(sub(t,k)))};out['foot'+S]={from:an,to:t,q:mixq(about([0,1,0],pose['foot'+S]||0),s)}
 }
 return out
}
export const move=(b,p)=>plus(b.to,spin(b.q,sub(p,b.from)))
// The arms are their own pieces of the scan, next to the trousers.
export const isArm=p=>{const x=Math.abs(p[0]);return p[1]<6&&p[1]>-43&&x>21.5&&!(p[1]<-33&&x<25)}
// Which bones carry a point of the body. `arm` says that the point belongs to an arm, which only its own piece of the scan can tell.
export function weightsOf(J,p,arm){
 const S=p[0]>0?'L':'R',a=p[0]>0?1:-1,q=[p[0]*a,p[1],p[2]]
 if(arm){const cut=(A,B,C)=>dot(sub(q,B),unit(plus(unit(sub(B,A)),unit(sub(C,B))))),e=step(cut(J.shoulder,J.elbow,J.wrist),-5,5),w=step(cut(J.elbow,J.wrist,J.tip),-3,3);return [['upper'+S,1-e],['fore'+S,e*(1-w)],['hand'+S,e*w]]}
 if(p[1]>28){const h=step(p[1],33,45);return [['chest',1-h],['head',h]]}
 if(p[1]>-36){const c=step(p[1],-34,4);return [['pelvis',1-c],['chest',c]]}
 const t=1-step(p[1],-60,-42),k=1-step(p[1],J.knee[1]-9,J.knee[1]+9),f=1-step(p[1],J.ankle[1]-4,J.ankle[1]+5),side=step(p[0],-3.5,3.5),out=[['pelvis',1-t]]
 for(const [s,w] of [['L',side],['R',1-side]])if(w>0)out.push(['thigh'+s,t*w*(1-k)],['shin'+s,t*w*k*(1-f)],['foot'+s,t*w*k*f])
 return out
}
export const carry=(bones,w,p)=>{const o=[0,0,0];for(const [b,k] of w)if(k>0){const m=move(bones[b],p);for(let c=0;c<3;c++)o[c]+=m[c]*k}return o}
export const swing=(bones,w,n)=>{const o=[0,0,0];for(const [b,k] of w)if(k>0){const m=spin(bones[b].q,n);for(let c=0;c<3;c++)o[c]+=m[c]*k}return unit(o)}
