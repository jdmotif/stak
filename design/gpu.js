// Blurs along a line, a circle or a zoom. Each round lays two moved copies of the picture over each other, so 8 rounds do the work of 256 copies.
// The graphics card does it where it can. Everywhere else the same rounds run on the processor, only slower, with the same result.
import {canvasOf} from '../mockup/noise.js'

const head='#version 300 es\nprecision highp float;precision highp sampler2D;uniform sampler2D t;uniform vec2 size;out vec4 o;'
const codes={
 // Straight alpha to weighted colors. Light parts can count for more, as they do in a lens.
 load:head+'uniform float power;void main(){vec4 c=texelFetch(t,ivec2(gl_FragCoord.xy),0);o=vec4(pow(c.rgb,vec3(power))*c.a,c.a);}',
 pair:head+'uniform vec3 a,b,c,d;vec4 at(vec2 p){vec2 k=clamp(p+.5,0.,1.)*clamp(size-p+.5,0.,1.);return texture(t,p/size)*k.x*k.y;}void main(){vec3 p=vec3(gl_FragCoord.xy,1.);o=.5*(at(vec2(dot(a,p),dot(b,p)))+at(vec2(dot(c,p),dot(d,p))));}',
 add:head+'uniform float share;void main(){o=texelFetch(t,ivec2(gl_FragCoord.xy),0)*share;}',
 save:head+'uniform float power;void main(){vec4 c=texelFetch(t,ivec2(int(gl_FragCoord.x),int(size.y)-1-int(gl_FragCoord.y)),0);o=vec4(c.a>0.?pow(c.rgb/c.a,vec3(1./power))*c.a:vec3(0.),c.a);}'
}
export const card={off:false,used:0,name:''}
let gl=null,programs=null
function start(){
 if(card.off)return null;if(gl&&!gl.isContextLost())return gl;const c=document.createElement('canvas');gl=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl||!gl.getExtension('EXT_color_buffer_float')){gl=null;card.off=true;return null}
 const make=(type,code)=>{const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s},vertex=make(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}')
 programs=Object.fromEntries(Object.entries(codes).map(([k,code])=>{const p=gl.createProgram();gl.attachShader(p,vertex);gl.attachShader(p,make(gl.FRAGMENT_SHADER,code));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return [k,{p,at:n=>gl.getUniformLocation(p,n)}]}));gl.bindVertexArray(gl.createVertexArray());return gl
}
function onCard(canvas,runs,power){
 const w=canvas.width,h=canvas.height,made=[];let bad=false;try{if(!start()||Math.max(w,h)>gl.getParameter(gl.MAX_TEXTURE_SIZE))return null}catch{gl=null;card.off=true;return null}
 const sheet=pic=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,pic?gl.NEAREST:gl.LINEAR);if(pic)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,pic);else gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,w,h);const f=pic?null:gl.createFramebuffer();if(f){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)bad=true}const s={t,f};made.push(s);return s}
 const run=(k,from,to,set)=>{const {p,at}=programs[k];gl.useProgram(p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?.f||null);gl.viewport(0,0,w,h);gl.bindTexture(gl.TEXTURE_2D,from.t);gl.uniform2f(at('size'),w,h);set?.(at);gl.drawArrays(gl.TRIANGLES,0,3)}
 try{
  while(gl.getError());gl.canvas.width=w;gl.canvas.height=h;if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)return null
  const pic=sheet(canvas),first=sheet(),two=[sheet(),sheet()],sum=runs.length>1?sheet():null;if(bad||gl.getError())return null
  run('load',pic,first,at=>gl.uniform1f(at('power'),power));if(sum){gl.bindFramebuffer(gl.FRAMEBUFFER,sum.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}let last=first
  for(const rounds of runs){last=first;let n=0;for(const [a,b] of rounds){const to=two[n++%2];run('pair',last,to,at=>{gl.uniform3f(at('a'),a[0],a[2],a[4]);gl.uniform3f(at('b'),a[1],a[3],a[5]);gl.uniform3f(at('c'),b[0],b[2],b[4]);gl.uniform3f(at('d'),b[1],b[3],b[5])});last=to}
   if(sum){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);run('add',last,sum,at=>gl.uniform1f(at('share'),1/runs.length));gl.disable(gl.BLEND)}}
  run('save',sum||last,null,at=>gl.uniform1f(at('power'),power));if(gl.getError()||gl.isContextLost())return null
  const c=canvasOf(w,h);c.getContext('2d',{willReadFrequently:true}).drawImage(gl.canvas,0,0);card.used++;return c
 }catch{return null}finally{for(const s of made){gl.deleteTexture(s.t);if(s.f)gl.deleteFramebuffer(s.f)}gl.canvas.width=gl.canvas.height=1}
}
// The same on the processor. Works on plain numbers, so a test can run it too.
export function rounds(data,w,h,runs,power=1){
 const n=w*h*4,first=new Uint16Array(n),curve=new Float32Array(256);for(let i=0;i<256;i++)curve[i]=(i/255)**power;for(let i=0;i<n;i+=4){const a=data[i+3]*257;first[i]=curve[data[i]]*a+.5;first[i+1]=curve[data[i+1]]*a+.5;first[i+2]=curve[data[i+2]]*a+.5;first[i+3]=a}
 const two=[new Uint16Array(n),new Uint16Array(n)],sum=runs.length>1?new Float32Array(n):null;let last=first
 for(const list of runs){last=first;let k=0;for(const pair of list){const to=two[k++%2],v=new Float32Array(4)
   for(let y=0,o=0;y<h;y++)for(let x=0;x<w;x++,o+=4){v.fill(0);for(let j=0;j<2;j++){const m=pair[j],X=m[0]*(x+.5)+m[2]*(y+.5)+m[4]-.5,Y=m[1]*(x+.5)+m[3]*(y+.5)+m[5]-.5,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0;if(x0<-1||y0<-1||x0>=w||y0>=h)continue
     for(let q=0;q<4;q++){const u=x0+(q&1),t=y0+(q>>1);if(u<0||t<0||u>=w||t>=h)continue;const g=(q&1?fx:1-fx)*(q>>1?fy:1-fy);if(!g)continue;const i=(t*w+u)*4;v[0]+=last[i]*g;v[1]+=last[i+1]*g;v[2]+=last[i+2]*g;v[3]+=last[i+3]*g}}
    to[o]=v[0]*.5+.5;to[o+1]=v[1]*.5+.5;to[o+2]=v[2]*.5+.5;to[o+3]=v[3]*.5+.5}last=to}
  if(sum)for(let i=0;i<n;i++)sum[i]+=last[i]/runs.length}
 const end=sum||last,out=new Uint8ClampedArray(n),back=1/power;for(let i=0;i<n;i+=4){const a=end[i+3];if(a<64)continue;for(let c=0;c<3;c++)out[i+c]=Math.min(1,end[i+c]/a)**back*255;out[i+3]=a/257}return out
}
export function smear(canvas,runs,power=1,half=false){
 const made=onCard(canvas,runs,power);if(made)return made;const {width:w,height:h}=canvas
 // Without a graphics card a print-size sheet would take a minute, so there the blur is worked out at a smaller size.
 if(w*h>8e6&&!half){const f=Math.sqrt(w*h/6e6),c=canvasOf(Math.round(w/f),Math.round(h/f)),x=c.getContext('2d',{willReadFrequently:true}),fx=c.width/w,fy=c.height/h;x.imageSmoothingQuality='high';x.drawImage(canvas,0,0,c.width,c.height);const small=smear(c,runs.map(r=>r.map(p=>p.map(m=>[m[0],m[1]*fy/fx,m[2]*fx/fy,m[3],m[4]*fx,m[5]*fy]))),power,true),out=canvasOf(w,h),y=out.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(small,0,0,w,h);return out}
 const c=canvasOf(w,h),x=c.getContext('2d',{willReadFrequently:true});x.putImageData(new ImageData(rounds(canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,w,h,runs,power),w,h),0,0);return c
}
// ----- The rounds of each kind. `long` is the longest way in pixels.
const count=long=>Math.max(1,Math.min(11,Math.ceil(Math.log2(Math.max(2,long)))+1)),shift=(x,y)=>[1,0,0,1,x,y]
// From `from` to `to` along a line, 0 being the pixel itself.
export function along(x,y,from=-.5,to=.5){const n=count(Math.hypot(x,y)*(to-from)),out=[];let part=(to-from)/4;for(let i=0;i<n;i++,part/=2){const mid=i?0:(from+to)/2;out.push([shift(-x*(mid-part),-y*(mid-part)),shift(-x*(mid+part),-y*(mid+part))])}return out}
const about=(m,cx,cy)=>[m[0],m[1],m[2],m[3],cx-m[0]*cx-m[2]*cy,cy-m[1]*cx-m[3]*cy]
export function zoomed(cx,cy,by,reach){const n=count(by),all=Math.log(1+by/Math.max(1,reach)),out=[];let part=all/4;for(let i=0;i<n;i++,part/=2){const mid=i?0:all/2;out.push([mid-part,mid+part].map(v=>{const k=Math.exp(-v);return about([k,0,0,k],cx,cy)}))}return out}
export function spun(cx,cy,by,reach){const n=count(by),out=[];let part=Math.min(6.2832,by/Math.max(1,reach))/4;for(let i=0;i<n;i++,part/=2)out.push([-part,part].map(v=>about([Math.cos(v),Math.sin(v),-Math.sin(v),Math.cos(v)],cx,cy)));return out}
// A six-sided spot, put together from three leaning squares, like the opening of a lens.
export function opening(r,turn=0){const a=[0,1,2].map(i=>(turn+i*120)*Math.PI/180),to=i=>[Math.cos(a[i%3])*r,Math.sin(a[i%3])*r];return [0,1,2].map(i=>[...along(...to(i),0,1),...along(...to(i+1),0,1)])}
