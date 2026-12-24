// The look of cloth. One material draws the fabric, its finish and the print on it.
import {CanvasTexture,Color,DoubleSide,FrontSide,LinearMipmapLinearFilter,MeshPhysicalMaterial,NoColorSpace,RepeatWrapping,Vector3,Vector4} from 'three'
import {canvasOf,field,once} from './noise.js'

// tile: how many centimeters one pattern covers. bump: height in centimeters. dark: how much the gaps darken.
export const fabricLooks={
 cotton:{name:'Cotton',tile:1.6,bump:.012,dark:.1,rough:.94,sheen:.12,about:'Smooth jersey knit'},
 heavy:{name:'Heavyweight cotton',tile:2.4,bump:.02,dark:.14,rough:.96,sheen:.16,about:'Dense, structured knit'},
 terry:{name:'French terry',tile:3.2,bump:.026,dark:.16,rough:.97,sheen:.2,about:'Soft knit with a fine diagonal'},
 fleece:{name:'Fleece',tile:5,bump:.03,dark:.09,rough:1,sheen:.42,about:'Brushed and warm'},
 polyester:{name:'Polyester',tile:1.2,bump:.006,dark:.05,rough:.58,sheen:.05,about:'Smooth with a light shine'},
 mesh:{name:'Mesh',tile:2.4,bump:.05,dark:.6,rough:.66,sheen:.05,about:'Open sportswear knit'},
 nylon:{name:'Nylon',tile:2.5,bump:.012,dark:.08,rough:.4,sheen:.02,about:'Crisp ripstop weave'},
 rib:{name:'Rib knit',tile:3,bump:.07,dark:.3,rough:.95,sheen:.16,about:'Raised vertical ribs'},
 denim:{name:'Denim',tile:2,bump:.022,dark:.12,rough:.95,sheen:.04,grain:1,weft:.55,about:'Diagonal twill weave'},
 twill:{name:'Cotton twill',tile:2,bump:.02,dark:.3,rough:.9,sheen:.2,grain:.4,weft:.13,about:'Fine diagonal, for caps'},
 canvas:{name:'Canvas',tile:2.4,bump:.03,dark:.22,rough:.97,sheen:.06,about:'Heavy plain weave, for bags'},
 shell:{name:'Track nylon',tile:1.6,bump:.004,dark:.1,rough:.66,sheen:.34,crinkle:.3,about:'Light, crinkled tracksuit nylon'}
}
const patterns={
 knit:n=>(x,y)=>{const u=x*n%1,v=(y*n*.8+Math.abs(u-.5)*1.1)%1;return .35+.65*Math.sin(Math.PI*u)**.6*(.55+.45*Math.sin(Math.PI*v))},
 cotton:(x,y)=>patterns.knit(20)(x,y),heavy:(x,y)=>patterns.knit(20)(x,y),
 terry:(x,y)=>{const u=x*20%1,v=(y*20+Math.floor(x*20)*.25)%1;return .3+.7*Math.sin(Math.PI*u)**.7*Math.sin(Math.PI*v)**.7},
 polyester:(x,y)=>.6+.4*Math.sin(x*24*Math.PI*2)*Math.sin(y*24*Math.PI*2),
 mesh:(x,y)=>{const row=Math.floor(y*8),u=(x*8+(row%2)*.5)%1-.5,v=y*8%1-.5,d=Math.hypot(u,v);return Math.min(1,Math.max(0,(d-.2)*7))},
 nylon:(x,y)=>{const g=Math.max(Math.abs(x*5%1-.5),Math.abs(y*5%1-.5));return .45+.25*Math.sin(x*40*Math.PI*2)*Math.sin(y*40*Math.PI*2)+(g>.45?.3:0)},
 rib:(x)=>Math.sin(Math.PI*(x*8%1))**.8,
 denim:(x,y)=>.25+.75*Math.abs(Math.sin(Math.PI*(x*16+y*16)))**.8,
 twill:(x,y)=>.3+.7*Math.abs(Math.sin(Math.PI*(x*30+y*30)))**.7,
 shell:(x,y)=>{const a=x*40,b=y*40,over=(Math.floor(a)+Math.floor(b))%2;return .55+.45*(over?Math.sin(Math.PI*(a%1)):Math.sin(Math.PI*(b%1)))},
 canvas:(x,y)=>{const a=x*32,b=y*32,over=(Math.floor(a)+Math.floor(b))%2;return .25+.75*(over?Math.sin(Math.PI*(a%1))**.6*(.6+.4*Math.sin(Math.PI*(b%1))):Math.sin(Math.PI*(b%1))**.6*(.6+.4*Math.sin(Math.PI*(a%1))))}
}
const textureOf=(canvas,size)=>{const t=new CanvasTexture(canvas);t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=NoColorSpace;t.minFilter=LinearMipmapLinearFilter;t.anisotropy=8;return t}
const weave=fabric=>{
 const S=512,c=canvasOf(S),ctx=c.getContext('2d'),image=ctx.createImageData(S,S),wool=field('grain'),soft=field('wear'),p=patterns[fabric]
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,v=fabric==='fleece'?wool[i]*.82+soft[i]*.18:p(x/S,y/S)*.84+wool[i]*.16;image.data.set([v*255,v*255,v*255,255],i*4)}
 ctx.putImageData(image,0,0)
 return textureOf(c)
}
const noise=()=>{
 const S=512,c=canvasOf(S),ctx=c.getContext('2d'),image=ctx.createImageData(S,S),a=field('wear'),b=field('patch'),g=field('grain')
 for(let i=0;i<S*S;i++)image.data.set([a[i]*255,b[i]*255,g[i]*255,255],i*4)
 ctx.putImageData(image,0,0)
 return textureOf(c)
}
// Light nylon lies smooth between fine creases: thin straight ridges, long and short, that fade out at both ends. It repeats every 26 cm.
const creased=()=>{
 const S=512,c=canvasOf(S),ctx=c.getContext('2d'),image=ctx.createImageData(S,S),h=new Float32Array(S*S);let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 for(let n=0;n<150;n++){
  const x=rnd()*S,y=rnd()*S,g=Math.PI/2+(rnd()+rnd()-1)*1.5,long=14+rnd()**2*85,wide=2.5+rnd()*5,high=(.25+.75*rnd())*Math.min(1,long/45)*(rnd()<.3?-1:1),bend=(rnd()-.5)*.006,cx=Math.cos(g),cy=Math.sin(g),R=Math.ceil(long+wide*5)
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const u=i*cx+j*cy,v=-i*cy+j*cx+bend*u*u;if(Math.abs(u)>long||Math.abs(v)>wide*5)continue
   const w=v>0?wide:wide*2.2;h[(Math.floor(y+j)+S*4)%S*S+(Math.floor(x+i)+S*4)%S]+=high*(1-(u/long)**2)**2*Math.exp(-Math.sqrt(v*v+1.5)/w)}
 }
 for(let i=0;i<S*S;i++){const k=Math.max(0,Math.min(255,95+h[i]*85));image.data.set([k,k,k,255],i*4)}
 ctx.putImageData(image,0,0)
 return textureOf(c)
}
const blank=()=>{const t=new CanvasTexture(canvasOf(1));t.colorSpace=NoColorSpace;return t}
export const finishLooks={standard:'Standard',dyed:'Garment dyed',vintage:'Vintage wash',acid:'Acid wash',stone:'Stone wash',faded:'Sun faded',distressed:'Distressed',heather:'Heathered',washed:'Pigment washed',worn:'Worn denim'}
const finishAt=Object.keys(finishLooks)

const head=`
varying vec2 vCm;varying vec4 vShade;
uniform sampler2D uArt,uFx,uWeave,uNoise,uCrease;
uniform vec4 uRegion,uWeaveSet,uFinish;
uniform vec3 uCloth;
uniform float uCrinkle,uWeft,uMetal,uWorn,uHasArt,uRough,uFlash,uAo,uFlat;
float onArt(vec2 p){vec2 q=step(vec2(0.),p)*step(p,vec2(1.));return uHasArt*q.x*q.y;}
float raised(vec2 cm){
 vec2 p=(cm-uRegion.xy)*uRegion.zw;
 vec3 fx=texture2D(uFx,p).rgb*onArt(p);
 float keep=1.-clamp(fx.r*4.+fx.g*.9,0.,.92);
 float lived=uWorn>0.?uWorn*(texture2D(uNoise,cm/46.).r*.42+texture2D(uNoise,cm.yx/17.).r*.07):0.;
 return texture2D(uWeave,cm*uWeaveSet.x).r*uWeaveSet.y*(1.+.5*uWorn)*keep+fx.r*.3+lived+(uCrinkle>0.?uCrinkle*texture2D(uCrease,cm/26.).r:0.);
}
vec3 bleach(vec3 c,float k){return mix(c,vec3(.93,.915,.88)*(.45+.55*max(max(c.r,c.g),c.b))+.08,clamp(k,0.,1.));}
vec3 finished(vec3 c){
 float type=uFinish.x,k=uFinish.y;
 if(type<.5){if(uWorn>0.){float soft=texture2D(uNoise,vCm/52.).g-.5,fuzz=texture2D(uNoise,vCm/6.).b-.5,ridge=max(0.,(vShade.b-.5)*3.);c=clamp(c+uWorn*(1.-.6*c.g)*(c*.4+.09)*(soft*.4+fuzz*.3+ridge*.55),0.,1.);}return c;}
 float low=texture2D(uNoise,vCm/64.).r,wide=texture2D(uNoise,vCm.yx/90.+.37).g,fine=texture2D(uNoise,vCm/9.).r,dots=texture2D(uNoise,vCm/3.5).b;
 float seam=vShade.g,ridge=clamp((vShade.b-.5)*3.,-1.,1.);
 if(type<1.5){float g=dot(c,vec3(.3,.59,.11));return bleach(mix(c,vec3(g),.12*k),k*(.05+.16*low+.12*seam*fine));}
 if(type<2.5){float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g),.25*k);return bleach(c,k*(.14+.2*low+.3*seam*(.4+fine)+.22*max(0.,ridge)))*mix(vec3(1.),vec3(1.03,1.,.94),k);}
 if(type<3.5){float m=smoothstep(.36,.64,low*.55+fine*.45);return bleach(c*(1.-.12*k),k*(m*.72+.12*seam));}
 if(type<4.5)return bleach(c,k*(.12+.34*smoothstep(.4,.8,dots*.5+fine*.5)+.4*seam*(.3+fine)+.2*max(0.,ridge)));
 if(type<5.5)return bleach(c,k*(.12+.5*smoothstep(.25,.85,wide)+.24*max(0.,ridge)));
 if(type<6.5){float scar=smoothstep(.62,.8,texture2D(uNoise,vCm/vec2(4.,26.)).b);return bleach(c,k*(.08+.75*seam*seam*(.35+fine)+.4*scar*smoothstep(.45,.7,low)+.3*max(0.,ridge)));}
 if(type>8.5){ // Rubbed pale on the thighs and knees, on every ridge, and in short dashes along the seams.
  seam*=.82;float yarn=texture2D(uNoise,vCm*vec2(.5,.05)).b*.6+texture2D(uNoise,vCm/5.).b*.4,rope=texture2D(uNoise,vCm*vec2(.09,.09)+.6).b,worn=smoothstep(.02,.95,seam);
  float rub=worn*(.42+.9*(yarn-.4))+.4*seam*seam*smoothstep(.47,.6,rope)+.5*max(0.,ridge)*(.6+yarn)-.16*max(0.,-ridge)+.1*(low-.5);
  return mix(c,vec3(.74,.8,.86)*.85+c*.2,clamp(k*(.03+rub),0.,.9));}
 if(type>7.5){float salt=texture2D(uNoise,vCm/3.4).b*.65+texture2D(uNoise,vCm.yx/7.).b*.35,g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g),.2*k);return mix(c,vec3(.6,.6,.59)+.35*c,clamp(k*(.06+.1*low+(salt-.5)*1.15+.46*seam*(.35+fine*.8)+.14*max(0.,ridge)),0.,1.));}
 float strand=texture2D(uNoise,vCm*vec2(.34,.055)).b*.6+texture2D(uNoise,vCm.yx*vec2(.05,.4)+.2).b*.4;
 return clamp(c+(strand-.5)*.62*k,0.,1.);
}`
const paint=`
 vec2 artAt=(vCm-uRegion.xy)*uRegion.zw;float there=onArt(artAt);
 vec4 art=texture2D(uArt,artAt)*there;vec3 fx=texture2D(uFx,artAt).rgb*there;
 float thread=texture2D(uWeave,vCm*uWeaveSet.x).r;
 vec3 cloth=finished(uCloth);
 cloth*=1.-uWeaveSet.z*(1.-thread);
 // Twill shows the pale threads underneath between its diagonals, and its yarn is uneven: thick and thin, along and across.
 if(uWeaveSet.w>0.){float along=texture2D(uNoise,vCm*vec2(.62,.035)).b-.5,across=texture2D(uNoise,vCm*vec2(.05,.8)+.3).b-.5,salt=texture2D(uNoise,vCm/2.3).b-.5;
  cloth+=(cloth*.8+.06)*(along*.85+across*.5+salt*.5)*uWeaveSet.w;
  cloth=clamp(mix(cloth,vec3(.8,.83,.86),uWeft*(1.-thread)*(1.-thread)*(1.+salt*1.6)),0.,1.);}
 vec3 ink=art.rgb*(1.-uWeaveSet.z*.55*(1.-thread)*(1.-clamp(fx.g*2.+fx.r*3.,0.,1.)));
 vec3 mixed=cloth*(1.-art.a)+ink;
 diffuseColor.rgb=pow(max(mixed,0.),vec3(2.2));
 float retro=fx.b*(1.-smoothstep(.42,.6,fx.g));`
const bump=`
 {vec2 cx=dFdx(vCm),cy=dFdy(vCm);float h0=raised(vCm),hx=raised(vCm+cx)-h0,hy=raised(vCm+cy)-h0;
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 vec3 lean=sign(det)*(hx*r1+hy*r2)*.01;normal=normalize(abs(det)*normal-lean);}`
export function clothMaterial({normalMap=null,simple=false}={}){
 const m=new MeshPhysicalMaterial({roughness:.95,metalness:0,side:FrontSide})
 if(normalMap){m.normalMap=normalMap;m.normalScale.set(.9,-.9)}
 const u=m.userData.u={
  uArt:{value:once('blank',blank)},uFx:{value:once('blank',blank)},uWeave:{value:null},uNoise:{value:once('noise-texture',noise)},uCrease:{value:once('blank',blank)},uCrinkle:{value:0},
  uRegion:{value:new Vector4(0,0,1,1)},uWeaveSet:{value:new Vector4(1,0,0,0)},uFinish:{value:new Vector4()},uCloth:{value:new Vector3(1,1,1)},
  uWorn:{value:0},uMetal:{value:0},uWeft:{value:0},uHasArt:{value:0},uRough:{value:.95},uFlash:{value:0},uAo:{value:1},uFlat:{value:0}
 }
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 cm;attribute vec4 shade;varying vec2 vCm;varying vec4 vShade;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCm=cm;vShade=shade;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+head).replace('#include <map_fragment>',paint)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(uRough,.14,clamp(fx.g,0.,1.));').replace('#include <metalnessmap_fragment>','float metalnessFactor=max(fx.b,uMetal);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+bump)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*fx.b*.16;totalEmissiveRadiance+=vec3(.9,.95,1.)*retro*uFlash*pow(max(0.,dot(normal,normalize(vViewPosition))),3.);')
   .replace('#include <aomap_fragment>',`float deep=mix(1.,vShade.r,uAo);reflectedLight.indirectDiffuse*=deep*(.6+.4*deep);reflectedLight.indirectSpecular*=deep*deep;reflectedLight.directDiffuse*=mix(1.,deep,.45);
#ifdef USE_SHEEN
 sheenSpecularIndirect*=deep*deep;
#endif`)
 }
 m.customProgramCacheKey=()=>'cloth'+(normalMap?1:0)+(simple?1:0)
 return m
}
export function setCloth(material,{color,fabric,finish='standard',amount=.6,simple=false,metal=false}){
 const look=fabricLooks[fabric],u=material.userData.u,c=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255)
 u.uCloth.value.set(...c)
 u.uWeave.value=once('weave-'+fabric,()=>weave(fabric))
 u.uWeaveSet.value.set(1/look.tile,look.bump,look.dark,metal?0:look.grain||0);u.uWeft.value=metal?0:look.weft||0
 u.uCrinkle.value=metal?0:look.crinkle||0;if(look.crinkle)u.uCrease.value=once('creased',creased)
 u.uFinish.value.set(finishAt.indexOf(finish),amount,0,0)
 u.uRough.value=metal?.42:look.rough;u.uMetal.value=metal?.85:0
 const sheen=simple?0:look.sheen
 if((material.sheen>0)!==(sheen>0))material.needsUpdate=true
 material.sheen=sheen;material.sheenRoughness=.7;material.sheenColor=new Color(...c.map(v=>.25+.75*v))
}
