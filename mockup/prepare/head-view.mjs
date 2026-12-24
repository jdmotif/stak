// Small software renderer: depth, face and barycentric for a mesh seen by a camera.
export function raster(pos,index,project,W,H){
 const n=pos.length/3,s=new Float32Array(n*3);for(let i=0;i<n;i++){const q=project(pos[i*3],pos[i*3+1],pos[i*3+2]);s[i*3]=q[0];s[i*3+1]=q[1];s[i*3+2]=q[2]}
 const depth=new Float32Array(W*H).fill(1e9),face=new Int32Array(W*H).fill(-1),bu=new Float32Array(W*H),bv=new Float32Array(W*H)
 for(let f=0;f<index.length;f+=3){const a=index[f]*3,b=index[f+1]*3,c=index[f+2]*3,ax=s[a],ay=s[a+1],bx=s[b],by=s[b+1],cx=s[c],cy=s[c+1],d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(d>=0)continue // front faces only, y down
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const v=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d,w=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d;if(v<0||w<0||v+w>1)continue;const z=s[a+2]*(1-v-w)+s[b+2]*v+s[c+2]*w,k=y*W+x;if(z<depth[k]){depth[k]=z;face[k]=f/3;bu[k]=v;bv[k]=w}}}
 return {W,H,depth,face,bu,bv}
}
export const bilinear=(img,W,H,C,x,y,out)=>{x=Math.min(W-1.001,Math.max(0,x));y=Math.min(H-1.001,Math.max(0,y));const i=x|0,j=y|0,a=x-i,b=y-j,o=(j*W+i)*C;for(let c=0;c<3;c++)out[c]=(img[o+c]*(1-a)+img[o+C+c]*a)*(1-b)+(img[o+W*C+c]*(1-a)+img[o+W*C+C+c]*a)*b;return out}
// From which side each photo was taken, and its camera: size, place, distance and three small turns.
export const turns={front:(x,y,z)=>[x,y,z],left:(x,y,z)=>[-z,y,x],back:(x,y,z)=>[-x,y,-z],right:(x,y,z)=>[z,y,-x]}
export const camera=(t,q,k=1)=>{const [s,tx,ty,D,rx,ry,rz]=q,ca=Math.cos(rx),sa=Math.sin(rx),cb=Math.cos(ry),sb=Math.sin(ry),cc=Math.cos(rz),sc=Math.sin(rz);return (x,y,z)=>{let [a,b,c]=t(x,y,z);[b,c]=[b*ca-c*sa,b*sa+c*ca];[a,c]=[a*cb+c*sb,-a*sb+c*cb];[a,b]=[a*cc-b*sc,a*sc+b*cc];const f=D/(D-c);return [(tx+s*a*f)*k,(ty-s*b*f)*k,-c]}}
