// Places in the plane. A matrix is [a,b,c,d,e,f], the same order as canvas: x' = a·x + c·y + e, y' = b·x + d·y + f.
export const still=[1,0,0,1,0,0]
// First `n`, then `m`.
export const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]]
export const invert=m=>{const d=m[0]*m[3]-m[1]*m[2];return [m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]}
export const at=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]
export const move=(x,y)=>[1,0,0,1,x,y]
export const scale=(x,y=x)=>[x,0,0,y,0,0]
export const rotate=deg=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [c,s,-s,c,0,0]}
// Does `m` as if (x, y) were the middle of the world.
export const around=(m,x,y)=>mul(move(x,y),mul(m,move(-x,-y)))
// How much the matrix enlarges, on average.
export const sizeOf=m=>Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]))
// Scale along the layer's own sides and its turn in degrees. A mirrored layer has a negative height scale.
export const read=m=>{const sx=Math.hypot(m[0],m[1]),d=m[0]*m[3]-m[1]*m[2];return {sx,sy:sx?d/sx:0,r:Math.atan2(m[1],m[0])*180/Math.PI,x:m[4],y:m[5],skew:sx?(m[0]*m[2]+m[1]*m[3])/(sx*sx):0}}
export const corners=(m,b)=>[at(m,b.x,b.y),at(m,b.x+b.w,b.y),at(m,b.x+b.w,b.y+b.h),at(m,b.x,b.y+b.h)]
export const boxOf=points=>{let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;for(const [x,y] of points){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return {x:x0,y:y0,w:x1-x0,h:y1-y0}}
export const meet=(a,b)=>{const x=Math.max(a.x,b.x),y=Math.max(a.y,b.y),w=Math.min(a.x+a.w,b.x+b.w)-x,h=Math.min(a.y+a.h,b.y+b.h)-y;return w>0&&h>0?{x,y,w,h}:null}
export const join=(a,b)=>a?b?boxOf([[a.x,a.y],[a.x+a.w,a.y+a.h],[b.x,b.y],[b.x+b.w,b.y+b.h]]):a:b
export const grow=(b,n)=>({x:b.x-n,y:b.y-n,w:b.w+n*2,h:b.h+n*2})
