// The exact distance to the nearest edge, line by line and then column by column (Felzenszwalb and Huttenlocher's way).
export function sweep(f,w,h){
 const most=Math.max(w,h),v=new Int32Array(most),z=new Float32Array(most+1),line=new Float32Array(most)
 const run=(at,step,n)=>{let any=false;for(let i=0;i<n;i++){line[i]=f[at+i*step];if(line[i]<1e19)any=true}if(!any)return;let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20
  for(let q=1;q<n;q++){let s;do{const r=v[k];s=(line[q]-line[r]+q*q-r*r)/(q-r)/2}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=1e20}
  k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const r=v[k];f[at+q*step]=line[r]+(q-r)*(q-r)}}
 for(let x=0;x<w;x++)run(x,w,h);for(let y=0;y<h;y++)run(y*w,1,w)
}
