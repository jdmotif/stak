var ro={designs:40,layers:200,smallest:16,side:12e3,pixels:64e6,points:6e3,saved:12},Ep=["normal","multiply","screen","overlay","darken","lighten","color-dodge","color-burn","hard-light","soft-light","difference","exclusion","hue","saturation","color","luminosity"];var mx=["image","paint","text","shape","path","fill","adjust","linked","group"],gx=["rect","ellipse","triangle","polygon","star","line","burst","ring","bolt","sigil"],bx=["","blue","green","yellow","red","violet"],xx={image:"Picture",paint:"Paint",text:"Text",shape:"Shape",path:"Path",fill:"Color fill",adjust:"Adjustment",linked:"Reusable artwork",group:"Group"};function _x(i,e){let{smallest:t,side:n,pixels:s}=ro;return!Number.isFinite(i)||!Number.isFinite(e)||i<t||e<t?"Each side needs at least "+t+" pixels.":i>n||e>n?"Each side can be up to "+n.toLocaleString("en")+" pixels.":i*e>s?"This is "+Math.round(i*e/1e6)+" megapixels. An artboard can have up to "+s/1e6+".":""}function Pp(i){let e=Array.isArray(i)&&i.length===6&&i.every(t=>typeof t=="number"&&Number.isFinite(t)&&Math.abs(t)<1e6)?[...i]:[1,0,0,1,0,0];return Math.abs(e[0]*e[3]-e[1]*e[2])<1e-9?[1,0,0,1,e[4],e[5]]:e}var Ip={value:"YOUR TEXT",font:"STAK Display",size:400,weight:400,color:"#f5f5f7",align:"center",spacing:0,line:1,caps:!1,stroke:0,strokeColor:"#1d1d1f",outline:!1,shadow:0,shadowColor:"#1d1d1f",shape:"none",bend:50},Lp=(i,e)=>{let t=mt(i);if(!Array.isArray(t.stops))return Bn(i,e);let n=Dp(t.stops);return n?{kind:Ft(t.kind,["linear","radial"],"linear"),angle:ge(t.angle,-360,360,90),stops:n}:e};function Dp(i){let e=Un(i,8).filter(t=>Array.isArray(t)&&cr(t[1])).map(t=>[ge(t[0],0,1,0),t[1].toLowerCase(),ge(t[2],0,1,1)]);return e.length>1?e.sort((t,n)=>t[0]-n[0]):null}function xh(i,e=ro.points){let t=[],n=e;for(let s of Un(i,600)){let r=mt(s),a=[];for(let o of Un(r.points,n)){if(!Array.isArray(o)||o.length<2||!o.slice(0,6).every(l=>typeof l=="number"&&Number.isFinite(l)&&Math.abs(l)<1e6))continue;let c=[0,1,2,3,4,5].map(l=>Math.round((o[l]||0)*1e3)/1e3);o[6]&&c.push(1),a.push(c)}a.length&&(n-=a.length,t.push({closed:!!r.closed,points:a}))}return t}var yx=["butt","round","square"],vx=["miter","round","bevel"],Sx=["center","inside","outside"],Rp=i=>({fill:i.fill===null?null:Lp(i.fill,"#007aff"),stroke:Bn(i.stroke,null),strokeWidth:ge(i.strokeWidth,0,2e3,12),...Sx.includes(i.side)&&i.side!=="center"&&{side:i.side},...yx.includes(i.cap)&&i.cap!=="butt"&&{cap:i.cap},...vx.includes(i.join)&&i.join!=="miter"&&{join:i.join},...Array.isArray(i.dash)&&i.dash.some(e=>e>0)&&{dash:i.dash.slice(0,6).map(e=>ge(e,0,5e3,0))}});function Mx(i,e={}){let t=mt(i);if(!t.kind)return null;let n={kind:Ft(t.kind,["paint","path"],"paint"),m:Pp(t.m),show:!!t.show,density:ge(t.density,0,1,1),feather:ge(t.feather,0,400,0),on:t.on!==!1,linked:t.linked!==!1};return n.kind==="path"?n.path=xh(t.path):n.art=Object.hasOwn(e,t.art)&&e[t.art].paint?t.art:null,n}var Cp=[0,1],Tc=[-1,1],Np={light:{name:"Brightness and contrast",set:{light:[-1,1,0],contrast:[-1,1,0]}},levels:{name:"Levels",set:{all:"levels",red:"levels",green:"levels",blue:"levels"}},curves:{name:"Curves",set:{all:"curve",red:"curve",green:"curve",blue:"curve"}},exposure:{name:"Exposure",set:{stops:[-5,5,0],lift:[-.5,.5,0],gamma:[.1,5,1]}},hue:{name:"Hue and saturation",set:{turn:[-180,180,0],sat:[-1,1,0],light:[-1,1,0],tone:"flag"}},vibrance:{name:"Vibrance",set:{vibrance:[-1,1,0],sat:[-1,1,0]}},balance:{name:"Color balance",set:{dark:[Tc,0,0,0],middle:[Tc,0,0,0],bright:[Tc,0,0,0],keep:"flag"}},warmth:{name:"Temperature and tint",set:{warmth:[-1,1,0],tint:[-1,1,0]}},mono:{name:"Black and white",set:{red:[-1,2,.4],yellow:[-1,2,.6],green:[-1,2,.4],cyan:[-1,2,.6],blue:[-1,2,.2],magenta:[-1,2,.8]}},mixer:{name:"Channel mixer",set:{red:[[-2,2],1,0,0,0],green:[[-2,2],0,1,0,0],blue:[[-2,2],0,0,1,0]}},selective:{name:"Selective color",set:Object.fromEntries(["reds","yellows","greens","cyans","blues","magentas","whites","grays","blacks"].map(i=>[i,[Tc,0,0,0,0]]))},map:{name:"Gradient map",set:{stops:"stops",turn:"flag"}},threshold:{name:"Threshold",set:{level:[0,1,.5]}},posterize:{name:"Posterize",set:{steps:[2,32,4]}},invert:{name:"Invert",set:{}}};function wx(i,e){let t=mt(e),n={};for(let[s,r]of Object.entries(Np[i].set)){let a=t[s];if(r==="flag")n[s]=!!a;else if(r==="levels"){let o=Array.isArray(a)?a:[],c=ge(o[0],0,.98,0);n[s]=[c,ge(o[1],.1,10,1),Math.max(c+.01,ge(o[2],.02,1,1)),ge(o[3],...Cp,0),ge(o[4],...Cp,1)]}else if(r==="curve"){let o=new Map;for(let c of Un(a,16))Array.isArray(c)&&o.set(ge(c[0],0,1,0),ge(c[1],0,1,0));n[s]=o.size>1?[...o].sort((c,l)=>c[0]-l[0]):[[0,0],[1,1]]}else r==="stops"?n[s]=Dp(a)||[[0,"#1d1d1f",1],[1,"#f5f5f7",1]]:Array.isArray(r[0])?n[s]=r.slice(1).map((o,c)=>ge(Un(a,8)[c],...r[0],o)):n[s]=ge(a,...r)}return n}var Tx={arch:"Arch",arc:"Arc",flag:"Flag",wave:"Wave",rise:"Rise",bulge:"Bulge",squeeze:"Squeeze",fish:"Fish",lens:"Lens",twist:"Twist",tilt:"Tilt",corners:"Perspective",mesh:"Mesh"},Ax=i=>Array.from({length:i*i},(e,t)=>[t%i/(i-1),Math.floor(t/i)/(i-1)]);function Ex(i){let e=mt(i);if(!Object.hasOwn(Tx,e.kind))return null;let t={kind:e.kind,bend:ge(e.bend,-1,1,e.kind==="corners"||e.kind==="mesh"?0:.5)};for(let s of["across","down"])ge(e[s],-1,1,0)&&(t[s]=ge(e[s],-1,1,0));let n={corners:2,mesh:4}[e.kind];if(n){let s=Ax(n),r=Un(e.points,16);t.points=s.map((a,o)=>a.map((c,l)=>ge(r[o]?.[l],-4,5,c)))}return t}var Rx=i=>{let e={};typeof i.font=="string"&&(e.font=li(i.font,40)),typeof i.weight=="number"&&(e.weight=ge(i.weight,100,900,400)),cr(i.color)&&(e.color=i.color.toLowerCase()),typeof i.size=="number"&&(e.size=ge(i.size,.1,8,1)),typeof i.lift=="number"&&(e.lift=ge(i.lift,-3,3,0)),typeof i.spacing=="number"&&(e.spacing=ge(i.spacing,-1,3,0));for(let t of["italic","under","strike"])typeof i[t]=="boolean"&&(e[t]=i[t]);return e};function Cx(i){let e=mt(i),t=_h({...Ip,...e},[4,8e3],2e3);for(let o of["italic","under","strike","fit","lower"])e[o]&&(t[o]=!0);for(let[o,c,l,u]of[["lift",-3,3,0],["wide",.2,5,1],["tall",.2,5,1],["box",0,3e4,0],["pad",0,3,.25],["start",-1,1,0],["side",-3,3,0]]){let h=ge(e[o],c,l,u);h!==u&&(t[o]=h)}cr(e.ground)&&(t.ground=e.ground.toLowerCase()),e.kern===!1&&(t.kern=!1);let n=Object.entries(mt(e.kerns)).slice(0,400).filter(([o,c])=>/^\d{1,4}$/.test(o)&&typeof c=="number"&&c).map(([o,c])=>[o,ge(c,-1,2,0)]);n.length&&(t.kerns=Object.fromEntries(n));let s=Un(e.parts,60).map(mt).map(o=>({from:Math.round(ge(o.from,0,2e3,0)),to:Math.round(ge(o.to,0,2e3,0)),...Rx(o)})).filter(o=>o.to>o.from&&Object.keys(o).length>2);s.length&&(t.parts=s);let r=xh(e.along,400);r.length&&(t.along=r.slice(0,1));let a=mt(e.repeat);return a.count>1&&(t.repeat={count:Math.round(ge(a.count,2,30,3)),x:ge(a.x,-10,10,0),y:ge(a.y,-10,10,1),fade:ge(a.fade,0,1,0),hollow:!!a.hollow}),t}function Px(i,e={}){let t=mt(i),n=Ft(t.type,mx,null);if(!n||!kn(t.id)||n==="image"&&!Object.hasOwn(e,t.art)||n==="linked"&&!kn(t.design))return null;let s={id:t.id,type:n,name:li(t.name,60)||xx[n],visible:t.visible!==!1,locked:!!t.locked,fixed:!!t.fixed,opacity:ge(t.opacity,0,1,1),blend:Ft(t.blend,n==="adjust"?["normal"]:n==="group"?["through",...Ep]:Ep,n==="group"?"through":"normal"),parent:kn(t.parent)&&t.parent!==t.id?t.parent:null,tag:Ft(t.tag,bx,"")};t.clip&&(s.clip=!0);let r=Mx(t.mask,e);if(r&&(s.mask=r),n==="group")return{...s,closed:!!t.closed};if(n==="adjust")return s.adjust=Ft(t.adjust,Object.keys(Np),"light"),s.set=wx(s.adjust,t.set),s;s.m=Pp(t.m);let a=n!=="fill"&&Ex(t.warp);return a&&(s.warp=a),n==="image"&&(s.art=t.art),n==="linked"&&(s.design=t.design),n==="paint"&&Object.assign(s,{art:Object.hasOwn(e,t.art)&&e[t.art].paint?t.art:null,alphaLock:!!t.alphaLock}),n==="text"&&(s.text=Cx(t.text)),n==="fill"&&(s.color=Lp(t.color,"#007aff")),n==="path"&&Object.assign(s,{path:xh(t.path),...Rp(t),...t.rule==="nonzero"&&{rule:"nonzero"}}),n==="shape"&&Object.assign(s,{shape:Ft(t.shape,gx,"rect"),w:ge(t.w,.5,3e4,400),h:ge(t.h,.5,3e4,400),radius:ge(t.radius,0,1,0),sides:Math.round(ge(t.sides,3,24,6)),inner:ge(t.inner,.05,.98,.45),...Rp(t)}),s}function Ix(i,e={}){let t=mt(i),n=Math.round(ge(t.w,0,1e6,0)),s=Math.round(ge(t.h,0,1e6,0));if(!kn(t.id)||_x(n,s))return null;let r=[],a=new Map;for(let c of Un(t.layers,ro.layers)){let l=Px(c,e);l&&!a.has(l.id)&&(a.set(l.id,l),r.push(l))}for(let c of r){c.parent&&a.get(c.parent)?.type!=="group"&&(c.parent=null);for(let l=a.get(c.parent),u=0;l;l=a.get(l.parent))if(l===c||++u>20){c.parent=null;break}}let o=Un(t.saved,ro.saved).map(mt).filter(c=>kn(c.id)&&Object.hasOwn(e,c.art)&&e[c.art].paint).map(c=>({id:c.id,name:li(c.name,60)||"Selection",art:c.art}));return{id:t.id,name:li(t.name,60).trim()||"Artboard",w:n,h:s,ppi:ge(t.ppi,30,1200,300),background:Bn(t.background,null),layers:r,...o.length&&{saved:o},...t.part&&{part:!0}}}function Fp(i,e){let t=[],n=new Set;for(let s of Un(i,ro.designs)){let r=Ix(s,e);r&&!n.has(r.id)&&(n.add(r.id),t.push(r))}for(let s of t)s.layers=s.layers.filter(r=>r.type!=="linked"||n.has(r.design));for(let s of t)for(let r of[...s.layers])r.type==="linked"&&Op(t,r.design,s.id)&&s.layers.splice(s.layers.indexOf(r),1);return t}function Op(i,e,t,n=new Set){return e===t?!0:n.has(e)?!1:(n.add(e),!!i.find(s=>s.id===e)?.layers.some(s=>s.type==="linked"&&Op(i,s.design,t,n)))}var kp=i=>i.some(e=>e.saved||e.part||e.layers.some(t=>["path","adjust","linked"].includes(t.type)||t.clip||t.mask||t.warp||t.side||t.cap||t.join||t.dash||typeof t.fill=="object"&&t.fill||typeof t.color=="object"||t.text&&Object.keys(t.text).length>Object.keys(Ip).length));var zp=3,yn={projects:100,layers:60,colorways:24,arts:400,paintBytes:9e7,artBytes:25e6,artPixels:64e6,artSide:12e3,ownerBytes:1e9,projectBytes:2e6,name:80,text:400},Lx=["standard","screen","dtf","dtg","embroidery","puff","vintage","reflective","metallic"],Dx=["normal","multiply","screen","overlay","darken","lighten"],Nx=["cotton","heavy","terry","fleece","polyester","mesh","nylon","rib","denim","twill","canvas","shell"],Fx=["standard","dyed","vintage","acid","stone","faded","distressed","heather","washed","worn"],Ox=["art","text","shape","fill","texture","design"],kx=["rect","round","ellipse","triangle","star","burst","line","ring","bolt","sigil"],Ux=["halftone","grain","stripes","checker","grid","scratches"],Bx=["inked"],zx=["pocket","relaxed","open"],Gx=["transparent","solid","linear","radial","studio","concrete","industrial","street","cathedral","forest","desert","image"],Vx=["single","pair"],us={tee:{panels:["front","back","sleeveL","sleeveR"],parts:["front","back","sleeveL","sleeveR","collar"]},cap:{panels:["front","sideL","sideR","back","brim"],parts:["front","sideL","sideR","back","brim","underbrim","button","strap","band","stitch"],fabric:"twill"},dadcap:{panels:["front","sideL","sideR","back","brim"],parts:["front","sideL","sideR","back","brim","underbrim","button","strap","band","stitch"],fabric:"twill",finish:"washed",start:["#1d1e20","Washed Black"]},tote:{panels:["front","back"],parts:["front","back","handles","stitch"],fabric:"canvas",start:["#e9dfc9","Natural"]},jeans:{panels:["frontL","frontR","backL","backR","pocketL","pocketR"],parts:["frontL","frontR","backL","backR","pocketL","pocketR","waistband","stitch","metal"],fabric:"denim",finish:"worn",start:["#2a3a55","Indigo"],own:{stitch:"#b98242",metal:"#a9744a"}},shorts:{panels:["frontL","frontR","backL","backR"],parts:["frontL","frontR","backL","backR","waistband","cords","stitch","metal"],fabric:"mesh",own:{metal:"#9a9ca1"}},jorts:{panels:["frontL","frontR","backL","backR","pocketL","pocketR"],parts:["frontL","frontR","backL","backR","pocketL","pocketR","waistband","stitch","metal","fray"],fabric:"denim",finish:"worn",start:["#5f7ea3","Light Blue"],own:{stitch:"#c79a5c",metal:"#a9744a",fray:"#dfe4e8"}},tracksuit:{panels:["front","back","sleeveL","sleeveR","frontL","frontR","backL","backR"],parts:["front","back","sleeveL","sleeveR","frontL","frontR","backL","backR","accent","piping","collar","waistband","cuffs","zip","stitch","metal"],fabric:"shell",start:["#23282b","Black"],own:{accent:"#c8152d",piping:"#f1f1ee",metal:"#9a9ca1"}},trackjacket:{panels:["front","back","sleeveL","sleeveR"],parts:["front","back","sleeveL","sleeveR","accent","piping","collar","waistband","cuffs","zip","stitch","metal"],fabric:"shell",start:["#23282b","Black"],own:{accent:"#c8152d",piping:"#f1f1ee",metal:"#9a9ca1"}},trackpants:{panels:["frontL","frontR","backL","backR"],parts:["frontL","frontR","backL","backR","accent","piping","waistband","cuffs","cords","stitch","metal"],fabric:"shell",start:["#23282b","Black"],own:{accent:"#c8152d",piping:"#f1f1ee",metal:"#9a9ca1"}},hoodie:{fabric:"fleece",panels:["front","back","sleeveL","sleeveR","hoodL","hoodR","pocket"],parts:["front","back","sleeveL","sleeveR","hood","pocket","cuffs","waistband","cords"]}},hs=()=>globalThis.crypto.randomUUID(),Hx=/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/,kn=i=>typeof i=="string"&&Hx.test(i),cr=i=>typeof i=="string"&&/^#[\da-f]{6}$/i.test(i),ge=(i,e,t,n)=>typeof i=="number"&&Number.isFinite(i)?Math.min(t,Math.max(e,i)):n,Ft=(i,e,t)=>e.includes(i)?i:t,Bn=(i,e)=>cr(i)?i.toLowerCase():e,li=(i,e,t="")=>typeof i=="string"?i.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,"").slice(0,e):t,mt=i=>i&&typeof i=="object"&&!Array.isArray(i)?i:{},Un=(i,e)=>Array.isArray(i)?i.slice(0,e):[],Gp={type:"standard",amount:.5,crack:0,fade:0,wear:0,grain:0,depth:.5,density:.5,angle:35,gloss:.3,metal:"silver",texture:.5};function Wx(i){let e=mt(i),t=Gp,n={type:Ft(e.type,Lx,t.type),metal:Ft(e.metal,["gold","silver","chrome","custom"],t.metal),angle:ge(e.angle,-180,180,t.angle)};for(let s of["amount","crack","fade","wear","grain","depth","density","gloss","texture"])n[s]=ge(e[s],0,1,t[s]);return n}var Vp={value:"YOUR TEXT",font:"STAK Display",size:8,weight:400,color:"#f5f5f7",align:"center",spacing:0,line:1,caps:!1,stroke:0,strokeColor:"#1d1d1f",outline:!1,shadow:0,shadowColor:"#1d1d1f",shape:"none",bend:50};function _h(i,[e,t]=[.3,80],n=yn.text){let s=mt(i),r=Vp;return{value:li(s.value,n,r.value),font:li(s.font,40,r.font),size:ge(s.size,e,t,r.size),weight:ge(s.weight,100,900,r.weight),color:Bn(s.color,r.color),align:Ft(s.align,["left","center","right"],r.align),spacing:ge(s.spacing,-.3,2,r.spacing),line:ge(s.line,.5,3,r.line),caps:!!s.caps,stroke:ge(s.stroke,0,1,r.stroke),strokeColor:Bn(s.strokeColor,r.strokeColor),outline:!!s.outline,shadow:ge(s.shadow,0,1,r.shadow),shadowColor:Bn(s.shadowColor,r.shadowColor),shape:Ft(s.shape,["none","arc","valley","circle","vertical"],r.shape),bend:ge(s.bend,5,100,r.bend)}}var qx={art:"Artwork",text:"Text",shape:"Shape",fill:"Color fill",texture:"Texture",design:"Artboard"};function Hp(i,e="tee"){let t=mt(i),n=Ft(t.type,Ox,null);if(!n||!kn(t.id)||n==="art"&&!kn(t.art)||n==="design"&&!kn(t.design))return null;let s={id:t.id,type:n,panel:Ft(t.panel,us[e].panels,us[e].panels[0]),name:li(t.name,60)||qx[n],x:ge(t.x,-200,200,0),y:ge(t.y,-200,200,0),w:ge(t.w,.2,300,20),h:ge(t.h,.2,300,20),r:ge(t.r,-3600,3600,0),ratio:t.ratio!==!1,flipX:!!t.flipX,flipY:!!t.flipY,opacity:ge(t.opacity,0,1,1),blend:Ft(t.blend,Dx,"normal"),visible:t.visible!==!1,locked:!!t.locked,group:kn(t.group)?t.group:null,effect:Wx(t.effect)};return n==="art"&&Object.assign(s,{art:t.art,tint:Bn(t.tint,null)}),n==="design"&&Object.assign(s,{design:t.design,tint:Bn(t.tint,null)}),n==="text"&&(s.text=_h(t.text)),n==="shape"&&Object.assign(s,{shape:Ft(t.shape,kx,"rect"),color:Bn(t.color,"#007aff")}),n==="fill"&&(s.color=Bn(t.color,"#007aff")),n==="texture"&&Object.assign(s,{texture:Ft(t.texture,Ux,"halftone"),color:Bn(t.color,"#1d1d1f"),scale:ge(t.scale,.1,10,1)}),s}function Up(i,e,t){let n=mt(i),s={},r={};for(let a of us[e].parts)s[a]=Bn(mt(n.colors)[a],us[e].own?.[a]||"#1b1b1d");for(let[a,o]of Object.entries(mt(n.over)))if(t.has(a)){let c={};typeof mt(o).visible=="boolean"&&(c.visible=o.visible),cr(mt(o).color)&&(c.color=o.color.toLowerCase()),typeof mt(o).opacity=="number"&&(c.opacity=ge(o.opacity,0,1,1)),Object.keys(c).length&&(r[a]=c)}return{id:kn(n.id)?n.id:hs(),name:li(n.name,40)||"Colorway",colors:s,linked:n.linked!==!1,fabric:Ft(n.fabric,Nx,us[e].fabric||"heavy"),finish:Ft(n.finish,Fx,us[e].finish||"standard"),finishAmount:ge(n.finishAmount,0,1,.6),over:r}}var Wp={light:{preset:"soft",intensity:1,angle:-35,height:45,temp:0,ambient:1,fill:1,rim:1,shadow:.5,softness:.5,exposure:1,turn:0},person:"",pose:"pocket",background:{type:"studio",color:"#26292e",color2:"#101113",angle:180,image:null,blur:0,brightness:1},mode:"single",pair:{gap:.1,scale:1,layout:"row",flip:!1},camera:{yaw:0,pitch:0,zoom:1,x:0,y:0},turn:{on:!1,speed:.4,back:!1,resume:!0}},Xx=["soft","bright","dark","daylight","golden","industrial","underground","neon","editorial","flash"];function jx(i){let e=mt(i),t=mt(e.light),n=mt(e.background),s=mt(e.pair),r=mt(e.camera),a=mt(e.turn),o=Wp;return{light:{preset:Ft(t.preset,Xx,"soft"),intensity:ge(t.intensity,0,3,1),angle:ge(t.angle,-180,180,o.light.angle),height:ge(t.height,-10,90,o.light.height),temp:ge(t.temp,-1,1,0),ambient:ge(t.ambient,0,3,1),fill:ge(t.fill,0,3,1),rim:ge(t.rim,0,3,1),shadow:ge(t.shadow,0,1,.5),softness:ge(t.softness,0,1,.5),exposure:ge(t.exposure,.2,3,1),turn:ge(t.turn,-180,180,0)},person:Ft(e.person,Bx,""),pose:Ft(e.pose,zx,"pocket"),background:{type:Ft(n.type,Gx,"studio"),color:Bn(n.color,o.background.color),color2:Bn(n.color2,o.background.color2),angle:ge(n.angle,0,360,180),image:kn(n.image)?n.image:null,blur:ge(n.blur,0,1,0),brightness:ge(n.brightness,.1,2,1)},mode:Ft(e.mode,Vx,"single"),pair:{gap:ge(s.gap,-.4,1,.1),scale:ge(s.scale,.4,1.4,1),layout:Ft(s.layout,["row","column"],"row"),flip:!!s.flip},camera:{yaw:ge(r.yaw,-1e4,1e4,0),pitch:ge(r.pitch,-1.5,1.5,0),zoom:ge(r.zoom,.3,12,1),x:ge(r.x,-3,3,0),y:ge(r.y,-3,3,0)},turn:{on:!!a.on,speed:ge(a.speed,.05,2,.4),back:!!a.back,resume:a.resume!==!1}}}var Bp={snap:!0,smart:!0,grid:!1,rulers:!0,safe:!0,area:!0};function Kx(i){let e=mt(i);if(!kn(e.id)||typeof e.v!="number"||e.v>zp||!Object.hasOwn(us,e.garment))return null;let t=e.garment,n={};for(let[f,d]of Object.entries(mt(e.art)).slice(0,yn.arts)){let m=mt(d);kn(f)&&(n[f]={name:li(m.name,120)||"Artwork",type:Ft(m.type,["image/png","image/jpeg","image/webp","image/svg+xml"],"image/png"),w:ge(m.w,1,yn.artSide,1),h:ge(m.h,1,yn.artSide,1),size:ge(m.size,0,yn.artBytes*4,0),alpha:!!m.alpha,...m.paint&&{paint:!0,ox:Math.round(ge(m.ox,-yn.artSide,yn.artSide,0)),oy:Math.round(ge(m.oy,-yn.artSide,yn.artSide,0))},.../^\/mockup-art-[\w-]+\.(webp|svg)$/.test(m.src)&&{src:m.src}})}let s=Fp(e.designs,n),r=[],a=new Set;for(let f of Un(e.layers,yn.layers)){let d=Hp(f,t);d&&!a.has(d.id)&&(d.type!=="art"||n[d.art])&&(d.type!=="design"||s.some(m=>m.id===d.design))&&(a.add(d.id),r.push(d))}let o={};for(let[f,d]of Object.entries(mt(e.groups)))r.some(m=>m.group===f)&&(o[f]={name:li(mt(d).name,40)||"Group",closed:!!mt(d).closed});for(let f of r)f.group&&!o[f.group]&&(f.group=null);let c=Un(e.colorways,yn.colorways).map(f=>Up(f,t,a));c.length||c.push(Up({name:"Jet Black"},t,a));let l=jx(e.scene);l.background.image&&!n[l.background.image]&&(l.background={...l.background,image:null,type:l.background.type==="image"?"studio":l.background.type});let u=mt(e.guides),h={};for(let f in Bp)h[f]=typeof u[f]=="boolean"?u[f]:Bp[f];return{v:s.length?kp(s)?3:2:1,id:e.id,name:li(e.name,yn.name).trim()||"Untitled project",garment:t,garmentVersion:ge(e.garmentVersion,1,1e3,1),created:ge(e.created,0,1e15,Date.now()),updated:ge(e.updated,0,1e15,Date.now()),template:li(e.template,40),art:n,...s.length&&{designs:s},layers:r,groups:o,colorways:c,active:c.some(f=>f.id===e.active)?e.active:c[0].id,scene:l,units:Ft(e.units,["cm","in","px"],"cm"),guides:h,palette:Un(e.palette,40).filter(cr).map(f=>f.toLowerCase()),published:Un(e.published,50).filter(kn)}}function qp({garment:i="tee",name:e="Untitled project",color:t,colorName:n,...s}={}){let r=Date.now(),{own:a={},start:o=["#1b1b1d","Jet Black"],parts:c}=us[i];n||=o[1],t||=o[0];let l=Object.fromEntries(c.map(u=>[u,a[u]||t]));return Kx({v:zp,id:hs(),garment:i,name:e,created:r,updated:r,layers:[],art:{},colorways:[{id:hs(),name:n,colors:l}],scene:Wp,...s})}function Xp(i,e){return i.layers.map(t=>{let n=e.over?.[t.id];if(!n)return t;let s={...t};return"visible"in n&&(s.visible=n.visible),"opacity"in n&&(s.opacity=n.opacity),n.color&&(t.type==="text"?s.text={...t.text,color:n.color}:t.type==="art"||t.type==="design"?s.tint=n.color:s.color=n.color),s})}var jp=i=>i.colorways.find(e=>e.id===i.active)||i.colorways[0];function Yx(i,e){this.v=i,this.k=e}function Kp(i,e){(e==null||e>i.length)&&(e=i.length);for(var t=0,n=Array(e);t<e;t++)n[t]=i[t];return n}function Jx(i,e){var t=i==null?null:typeof Symbol<"u"&&i[Symbol.iterator]||i["@@iterator"];if(Array.isArray(i)&&(t==null||t===(typeof Symbol<"u"&&[][Symbol.iterator])||t===[]["@@iterator"]))return i;if(t!=null){var n,s,r,a,o=[],c=!0,l=!1;try{if(r=(t=t.call(i)).next,e===0){if(Object(t)!==t)return;c=!1}else for(;!(c=(n=r.call(t)).done)&&(o.push(n.value),o.length!==e);c=!0);}catch(u){l=!0,s=u}finally{try{if(!c&&(a=t.return)!=null&&(a=a.call(t),Object(a)!==a))return}finally{if(l)throw s}}return o}}function Zx(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function $x(i,e){return Jx(i,e)||Qx(i,e)||Zx()}function Qx(i,e){if(i){if(typeof i=="string")return Kp(i,e);var t={}.toString.call(i).slice(8,-1);return t==="Object"&&i.constructor&&(t=i.constructor.name),t==="Map"||t==="Set"?Array.from(i):t==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t)?Kp(i,e):void 0}}function Ac(i){var e,t;function n(r,a){try{var o=i[r](a),c=o.value,l=c instanceof Yx;Promise.resolve(l?c.v:c).then(function(u){if(l){var h=r==="return"&&c.k?r:"next";if(!c.k||u.done)return n(h,u);u=i[h](u).value}s(!!o.done,u)},function(u){n("throw",u)})}catch(u){s(2,u)}}function s(r,a){r===2?e.reject(a):e.resolve({value:a,done:r}),(e=e.next)?n(e.key,e.arg):t=null}this._invoke=function(r,a){return new Promise(function(o,c){var l={key:r,arg:a,resolve:o,reject:c,next:null};t?t=t.next=l:(e=t=l,n(r,a))})},typeof i.return!="function"&&(this.return=void 0)}Ac.prototype[typeof Symbol=="function"&&Symbol.asyncIterator||"@@asyncIterator"]=function(){return this},Ac.prototype.next=function(i){return this._invoke("next",i)},Ac.prototype.throw=function(i){return this._invoke("throw",i)},Ac.prototype.return=function(i){return this._invoke("return",i)};var e_=Object.entries,t_=Object.keys,n_=Object.setPrototypeOf,lm=Object.getPrototypeOf,um=Object.getOwnPropertyDescriptor,Sn=Object.freeze,$t=Object.seal,lr=Object.create,hm=Reflect.apply,i_=Reflect.construct,Ot={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},vn=zt(Array.prototype.forEach),s_=zt(Array.prototype.lastIndexOf),Yp=zt(Array.prototype.pop),ur=zt(Array.prototype.push),Eh=zt(Array.prototype.slice),r_=zt(Array.prototype.splice),Ur=Array.isArray,Rc=Rh(Set),Cc=zt(Set.prototype.add),kr=zt(Set.prototype.has),a_=zt(Set.prototype.delete),o_=Rh(Map),Jp=zt(Map.prototype.get),Zp=zt(Map.prototype.set),xi=zt(String.prototype.toLowerCase),yh=zt(String.prototype.toString),c_=zt(String.prototype.match),Or=zt(String.prototype.replace),zn=zt(String.prototype.indexOf),l_=zt(String.prototype.trim),u_=zt(Number.prototype.toString),h_=zt(Boolean.prototype.toString),$p=typeof BigInt>"u"?null:zt(BigInt.prototype.toString),Qp=typeof Symbol>"u"?null:zt(Symbol.prototype.toString),Gn=zt(Object.prototype.hasOwnProperty),ao=zt(Object.prototype.toString),f_=RegExp.prototype.test,tn=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),hm(f_,e,[t])},ki=Rh(TypeError);function zt(i){return function(e){for(var t=arguments.length,n=new Array(t>1?t-1:0),s=1;s<t;s++)n[s-1]=arguments[s];return hm(i,e,n)}}function Rh(i){return function(){for(var e=arguments.length,t=new Array(e),n=0;n<e;n++)t[n]=arguments[n];return i_(i,t)}}function xt(i,e){let t=arguments.length>2&&arguments[2]!==void 0?arguments[2]:xi;if(n_(i,null),!Ur(e))return i;let n=e.length;for(;n--;){let s=e[n];i[typeof s=="string"?t(s):s]=!0}return i}function d_(i){let e=[];for(let t=0;t<i.length;t++)e[t]=Gn(i,t)?i[t]:null;return e}function Pc(i){let e=lr(null);for(let n of e_(i)){var t=$x(n,2);let s=t[0],r=t[1];Ur(r)?e[s]=d_(r):r&&typeof r=="object"&&r.constructor===Object?e[s]=Pc(r):e[s]=r}return e}function oo(i){let e=lr(null),t=t_(i),n=t.length;for(;n--;)e[t[n]]=i[t[n]];return e}function p_(i){switch(typeof i){case"string":return i;case"number":return u_(i);case"boolean":return h_(i);case"bigint":return $p?$p(i):"0";case"symbol":return Qp?Qp(i):"Symbol()";case"undefined":return ao(i);case"function":case"object":{if(i===null)return ao(i);let e=i,t=_i(e,"toString");if(typeof t=="function"){let n=t(e);return typeof n=="string"?n:ao(n)}return ao(i)}default:return ao(i)}}function _i(i,e){for(;i!==null;){let n=um(i,e);if(n){if(n.get)return zt(n.get);if(typeof n.value=="function")return zt(n.value)}i=lm(i)}function t(){return null}return t}function m_(i,e){for(;i!==null;){let t=um(i,e);if(t)return t.get?zt(t.get):null;i=lm(i)}return null}function g_(i){if(!i)return!1;try{return tn(i,""),!0}catch{return!1}}var em=Sn(["a","abbr","acronym","address","area","article","aside","audio","b","bdi","bdo","big","blink","blockquote","body","br","button","canvas","caption","center","cite","code","col","colgroup","content","data","datalist","dd","decorator","del","details","dfn","dialog","dir","div","dl","dt","element","em","fieldset","figcaption","figure","font","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","img","input","ins","kbd","label","legend","li","main","map","mark","marquee","menu","menuitem","meter","nav","nobr","ol","optgroup","option","output","p","picture","pre","progress","q","rp","rt","ruby","s","samp","search","section","select","shadow","slot","small","source","spacer","span","strike","strong","style","sub","summary","sup","table","tbody","td","template","textarea","tfoot","th","thead","time","tr","track","tt","u","ul","var","video","wbr"]),vh=Sn(["svg","a","altglyph","altglyphdef","altglyphitem","animatecolor","animatemotion","animatetransform","circle","clippath","defs","desc","ellipse","filter","font","g","glyph","glyphref","hkern","image","line","lineargradient","marker","mask","metadata","mpath","path","pattern","polygon","polyline","radialgradient","rect","stop","style","switch","symbol","text","textpath","title","tref","tspan","view","vkern"]),Sh=Sn(["feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feDropShadow","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence"]),b_=Sn(["animate","color-profile","cursor","discard","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","foreignobject","hatch","hatchpath","mesh","meshgradient","meshpatch","meshrow","missing-glyph","script","set","solidcolor","unknown","use"]),Mh=Sn(["math","menclose","merror","mfenced","mfrac","mglyph","mi","mlabeledtr","mmultiscripts","mn","mo","mover","mpadded","mphantom","mroot","mrow","ms","mspace","msqrt","mstyle","msub","msup","msubsup","mtable","mtd","mtext","mtr","munder","munderover","mprescripts"]),x_=Sn(["maction","maligngroup","malignmark","mlongdiv","mscarries","mscarry","msgroup","mstack","msline","msrow","semantics","annotation","annotation-xml","none"]),tm=Sn(["#text"]),nm=Sn(["accept","action","align","alt","autocapitalize","autocomplete","autopictureinpicture","autoplay","background","bgcolor","border","capture","cellpadding","cellspacing","checked","cite","class","clear","color","cols","colspan","command","commandfor","controls","controlslist","coords","crossorigin","datetime","decoding","default","dir","disabled","disablepictureinpicture","disableremoteplayback","download","draggable","enctype","enterkeyhint","exportparts","face","for","headers","height","hidden","high","href","hreflang","id","inert","inputmode","integrity","ismap","kind","label","lang","list","loading","loop","low","max","maxlength","media","method","min","minlength","multiple","muted","name","nonce","noshade","novalidate","nowrap","open","optimum","part","pattern","placeholder","playsinline","popover","popovertarget","popovertargetaction","poster","preload","pubdate","radiogroup","readonly","rel","required","rev","reversed","role","rows","rowspan","spellcheck","scope","selected","shape","size","sizes","slot","span","srclang","start","src","srcset","step","style","summary","tabindex","title","translate","type","usemap","valign","value","width","wrap","xmlns"]),wh=Sn(["accent-height","accumulate","additive","alignment-baseline","amplitude","ascent","attributename","attributetype","azimuth","basefrequency","baseline-shift","begin","bias","by","class","clip","clippathunits","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","cx","cy","d","dx","dy","diffuseconstant","direction","display","divisor","dominant-baseline","dur","edgemode","elevation","end","exponent","fill","fill-opacity","fill-rule","filter","filterunits","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","fx","fy","g1","g2","glyph-name","glyphref","gradientunits","gradienttransform","height","href","id","image-rendering","in","in2","intercept","k","k1","k2","k3","k4","kerning","keypoints","keysplines","keytimes","lang","lengthadjust","letter-spacing","kernelmatrix","kernelunitlength","lighting-color","local","marker-end","marker-mid","marker-start","markerheight","markerunits","markerwidth","maskcontentunits","maskunits","max","mask","mask-type","media","method","mode","min","name","numoctaves","offset","operator","opacity","order","orient","orientation","origin","overflow","paint-order","path","pathlength","patterncontentunits","patterntransform","patternunits","pointer-events","points","preservealpha","preserveaspectratio","primitiveunits","r","rx","ry","radius","refx","refy","repeatcount","repeatdur","restart","result","rotate","scale","seed","shape-rendering","slope","specularconstant","specularexponent","spreadmethod","startoffset","stddeviation","stitchtiles","stop-color","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke","stroke-width","style","surfacescale","systemlanguage","tabindex","tablevalues","targetx","targety","transform","transform-origin","text-anchor","text-decoration","text-orientation","text-rendering","textlength","type","u1","u2","unicode","values","vector-effect","viewbox","visibility","version","vert-adv-y","vert-origin-x","vert-origin-y","width","word-spacing","wrap","writing-mode","xchannelselector","ychannelselector","x","x1","x2","xmlns","y","y1","y2","z","zoomandpan"]),im=Sn(["accent","accentunder","align","bevelled","close","columnalign","columnlines","columnspacing","columnspan","denomalign","depth","dir","display","displaystyle","encoding","fence","frame","height","href","id","largeop","length","linethickness","lquote","lspace","mathbackground","mathcolor","mathsize","mathvariant","maxsize","minsize","movablelimits","notation","numalign","open","rowalign","rowlines","rowspacing","rowspan","rspace","rquote","scriptlevel","scriptminsize","scriptsizemultiplier","selection","separator","separators","stretchy","subscriptshift","supscriptshift","symmetric","voffset","width","xmlns"]),Ec=Sn(["xlink:href","xml:id","xlink:title","xml:space","xmlns:xlink"]),__=$t(/{{[\w\W]*|^[\w\W]*}}/g),y_=$t(/<%[\w\W]*|^[\w\W]*%>/g),v_=$t(/\${[\w\W]*/g),sm=$t(/{{|}}|\${|<%|%>/),S_=$t(/[{}%$<]+$/g),M_=$t(/[^\t\n\f\r ]/),rm=$t(/\u0000/g),w_=$t(/^data-[\-\w.\u00B7-\uFFFF]+$/),T_=$t(/^aria-[\-\w]+$/),am=$t(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),A_=$t(/^(?:\w+script|data):/i),E_=$t(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),R_=$t(/^html$/i),C_=$t(/^[a-z][.\w]*(-[.\w]+)+$/i),Th=$t(/<[/\w!]/g),P_=$t(/<[/\w]/g),I_=$t(/<[/\w]|^-?>|--!?>|<!-$/g),L_=$t(/<\/no(script|embed|frames)/i),om=$t(/\/>/i),D_=$t(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),N_=$t(/^[\r\n\t ]+/);function F_(i){let e=i.getAttributes,t=i.getChildNodes,n=i.getParentNode,s=i.getShadowRoot,r=i.removeChild,a=i.MutationObserver,o=i.readNodeType,c=i.readNodeName,l=i.isDocumentFragment,u=i.stripAttributeNode,h=i.isPatchLinkageAttribute,f=i.transformCase,d=i.isAllowedAttribute,m=i.isSafeForXml,x=i.getRemoved,p=i.createNodeIterator,g=i.sanitizeNode,_=i.runShadowNodeHooks,v=null,y=null,S=function(){return{visitedNodes:v,returnCounts:y}},M=function(){v=Rc(),y=o_()},b=function(U){v=U.visitedNodes,y=U.returnCounts},w=function(U,Y){let te=arguments.length>2&&arguments[2]!==void 0?arguments[2]:!1,ue=[U];for(;ue.length>0;){let ce=ue.pop();if(Y(ce)===!1)continue;if(te&&o(ce)===Ot.element){let lt=s(ce);l(lt)&&ue.push(lt)}let Pe=t(ce);if(Pe)for(let lt=Pe.length-1;lt>=0;--lt)ue.push(Pe[lt])}},R=function(U,Y){let te=e(U);if(te)for(let ue=te.length-1;ue>=0;--ue){let ce=te[ue],Pe=ce&&ce.name;typeof Pe=="string"&&!(Y&&d(Pe))&&u(U,ce,Pe)}},T=function(U){w(U,Y=>{o(Y)===Ot.element&&R(Y,!0)})},P=function(U){T(U);let Y=t(U);Y&&vn(Eh(Y),te=>{try{r(U,te)}catch{}}),o(U)===Ot.element&&R(U,!1)},L=function(U){let Y=[];return w(U,te=>{Y.push(te)},!0),Y},D=function(U){let Y=null;return a&&vn(U,te=>{o(te)===Ot.element&&f(c(te))==="selectedcontent"&&(Y=Y||new a(()=>{}),Y.observe(te,{childList:!0}))}),Y},O=function(U){vn(U.takeRecords(),Y=>{vn(Y.addedNodes,T),vn(Y.removedNodes,T)}),U.disconnect()},z=function(U,Y){let te=Rc();vn(L(U),ue=>{o(ue)===Ot.element&&Cc(te,ue)}),vn(Y,ue=>{o(ue)===Ot.element&&!kr(te,ue)&&R(ue,!0)})},J=function(U,Y){let te=!1;return vn(x(),ue=>{ue.element&&(te=te||ue.element===U,T(ue.element))}),z(U,Y),te},X=function(U,Y){P(U),J(U,Y)},B=8,V="the tree kept changing during in-place sanitization; refusing to return it",Z=function(U){if(!v)return;Cc(v,U);let Y=Jp(y,U);if(Y!==void 0){if(Y>=B)throw ki(V);Zp(y,U,Y+1)}},re=function(U){v&&(a_(v,U),Jp(y,U)===void 0&&Zp(y,U,0))},he=function(U,Y,te,ue){let ce=p(U),Pe;for(;Pe=ce.nextNode();)!kr(ue,Pe)||kr(v,Pe)||(Y&&_(Pe),g(Pe,te))};return{saveTracking:S,startTracking:M,restoreTracking:b,markVisited:Z,unmarkVisited:re,neutralizeSubtree:T,neutralizePatchLinkage:function(U){m()&&w(U,Y=>{let te=o(Y);if(te===Ot.processingInstruction||te===Ot.comment&&tn(P_,Y.data)){let ue=Y===U?null:n(Y);return ue&&(ur(x(),{element:Y}),r(ue,Y)),!1}if(te===Ot.element){let ue=Y,ce=f(c(Y));try{ue.hasAttribute&&ue.hasAttribute("patchsrc")&&ue.removeAttribute("patchsrc"),ue.hasAttribute&&ue.hasAttribute("for")&&h("for",ce)&&ue.removeAttribute("for")}catch{}}return!0})},collectLiveNodes:L,observeMirrorTargets:D,neutralizeMirrorCopies:O,sanitizeUnvisitedNodes:function(U,Y){let te=v,ue=null,ce=()=>(ue||(ue=Rc(),vn(Y,Pe=>{Cc(ue,Pe)})),ue);for(let Pe=0;;Pe++){let lt=L(U),we=[U],Qe=!1;if(vn(lt,pt=>{o(pt)===Ot.documentFragment?ur(we,pt):!Qe&&!kr(te,pt)&&(Qe=kr(ce(),pt))}),!Qe)return;if(Pe>=B)throw ki(V);vn(we,(pt,it)=>{he(pt,it>0,U,ce())})}},neutralizeDiscarded:J,failClosed:X}}var O_=Sn(xt({},["style","script","xmp","iframe","noembed","noframes","plaintext","noscript"])),k_=Sn(xt({},["textarea","title"])),U_=Sn(xt({},["area","base","basefont","bgsound","br","col","embed","frame","hr","img","input","keygen","link","meta","param","source","track","wbr"])),B_=function(){return typeof window>"u"?null:window},z_=function(e,t){if(typeof e!="object"||typeof e.createPolicy!="function")return null;let n=null,s="data-tt-policy-suffix";t&&t.hasAttribute(s)&&(n=t.getAttribute(s));let r="dompurify"+(n?"#"+n:"");try{return e.createPolicy(r,{createHTML(a){return a},createScriptURL(a){return a}})}catch{return console.warn("TrustedTypes policy "+r+" could not be created."),null}},cm=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},zs=function(e,t,n,s){return Gn(e,t)&&Ur(e[t])?xt(s.base?oo(s.base):{},e[t],s.transform):n},Ah=function(e,t,n){let s=Gn(e,t)?e[t]:void 0;return s&&typeof s=="object"?Pc(s):n};function fm(){let i=arguments.length>0&&arguments[0]!==void 0?arguments[0]:B_(),e=xe=>fm(xe);if(e.version="3.5.2",e.removed=[],!i||!i.document||i.document.nodeType!==Ot.document||!i.Element)return e.isSupported=!1,e;let t=i.document,n=t,s=i.HTMLTemplateElement,r=i.Node,a=i.Element,o=i.NodeFilter,c=i.DOMParser,l=i.MutationObserver,u=i.trustedTypes,h=a.prototype,f=_i(h,"removeChild"),d=_i(h,"removeAttributeNode"),m=_i(h,"nextSibling"),x=_i(h,"closest"),p=_i(h,"childNodes"),g=_i(h,"parentNode"),_=_i(h,"shadowRoot"),v=_i(h,"attributes"),y=r&&r.prototype?_i(r.prototype,"nodeType"):null,S=r&&r.prototype?_i(r.prototype,"nodeName"):null,M=r&&r.prototype?_i(r.prototype,"ownerDocument"):null,b=function(C){return y?y(C):C.nodeType},w=function(C){return S?S(C):C.nodeName},R=n.currentScript,T=R&&S&&xi(S(R))==="script"?R:null,P=m_(h,"namespaceURI"),L=function(C){return P?P(C):C.namespaceURI},D=function(C){return b(C)===Ot.element?v(C):null};if(typeof s=="function"){let xe=t.createElement("template");xe.content&&xe.content.ownerDocument&&(t=xe.content.ownerDocument)}let O,z="",J,X=!1,B=0,V=function(){if(B>0)throw ki('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.')},Z=function(C,H){V(),B++;try{return O[C](H)}finally{B--}},re=function(C){return Z("createHTML",C)},he=function(C){return Z("createScriptURL",C)},Ae=function(C){return O&&F?re(C):C},U=function(){return X||(J=z_(u,T),X=!0),J},Y=t,te=Y.implementation,ue=Y.createNodeIterator,ce=Y.createDocumentFragment,Pe=Y.getElementsByTagName,lt=n.importNode,we=cm();e.isSupported=!!te&&typeof te.createDocument=="function";let Qe=__,pt=y_,it=v_,hn=w_,qt=T_,Yn=A_,Bt=E_,ri=C_,an=am,ot=null,Pn=xt({},[...em,...vh,...Sh,...Mh,...tm]),ht=null,G=xt({},[...nm,...wh,...im,...Ec]),Kt=null,At=null,Nt=null,_e=null,Xt=null,We=!0,je=!0,I=!1,A=!0,W=!1,ae=!0,ie=!1,be=!1,ye=null,ee=null,ne=!1,pe=!1,Ie=!1,F=!1,Q=!0,le=!1,fe="user-content-",Se=!0,Te=!1,Be=null,oe=!1,Ke=null,Fe=xt({},["annotation-xml","audio","colgroup","desc","foreignobject","head","iframe","math","mi","mn","mo","ms","mtext","noembed","noframes","noscript","plaintext","script","selectedcontent","style","svg","template","thead","title","video","xmp"]),Ee=null,et=xt({},["audio","video","img","source","image","track"]),Yt=null,Jn=xt({},["alt","class","for","id","label","name","pattern","placeholder","role","summary","title","value","style","xmlns"]),rr="http://www.w3.org/1998/Math/MathML",Os="http://www.w3.org/2000/svg",ai="http://www.w3.org/1999/xhtml",as=ai,to=null,os=xt({},[rr,Os,ai],yh),no=Sn(xt({},["mi","mo","mn","ms","mtext"])),Dr=null,xc=Sn(xt({},["annotation-xml"])),ks=null,_c=Sn(lr(null)),yc=xt({},["title","style","font","a","script"]),oi=null,ph=["application/xhtml+xml","text/html"],vc="text/html",jt=null,ar=null,Nr=null,mh=t.createElement("form"),io=function(C){return C instanceof RegExp||C instanceof Function},E=function(){let C=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};(!C||typeof C!="object")&&(C={}),C=Pc(C),oi=ph.indexOf(C.PARSER_MEDIA_TYPE)===-1?vc:C.PARSER_MEDIA_TYPE,jt=oi==="application/xhtml+xml"?yh:xi,ot=zs(C,"ALLOWED_TAGS",Pn,{transform:jt}),ht=zs(C,"ALLOWED_ATTR",G,{transform:jt}),to=zs(C,"ALLOWED_NAMESPACES",os,{transform:yh}),Yt=zs(C,"ADD_URI_SAFE_ATTR",Jn,{transform:jt,base:Jn}),Ee=zs(C,"ADD_DATA_URI_TAGS",et,{transform:jt,base:et}),Ke=zs(C,"FORBID_CONTENTS",Fe,{transform:jt}),At=zs(C,"FORBID_TAGS",lr(null),{transform:jt}),Nt=zs(C,"FORBID_ATTR",lr(null),{transform:jt}),oe=Gn(C,"USE_PROFILES")?C.USE_PROFILES&&typeof C.USE_PROFILES=="object"?Pc(C.USE_PROFILES):C.USE_PROFILES:!1,We=C.ALLOW_ARIA_ATTR!==!1,je=C.ALLOW_DATA_ATTR!==!1,I=C.ALLOW_UNKNOWN_PROTOCOLS||!1,A=C.ALLOW_SELF_CLOSE_IN_ATTR!==!1,W=C.SAFE_FOR_TEMPLATES||!1,ae=C.SAFE_FOR_XML!==!1,ie=C.WHOLE_DOCUMENT||!1,pe=C.RETURN_DOM||!1,Ie=C.RETURN_DOM_FRAGMENT||!1,F=C.RETURN_TRUSTED_TYPE||!1,ne=C.FORCE_BODY||!1,Q=C.SANITIZE_DOM!==!1,le=C.SANITIZE_NAMED_PROPS||!1,Se=C.KEEP_CONTENT!==!1,Te=C.IN_PLACE||!1,an=g_(C.ALLOWED_URI_REGEXP)?C.ALLOWED_URI_REGEXP:am,as=typeof C.NAMESPACE=="string"?C.NAMESPACE:ai,Dr=Ah(C,"MATHML_TEXT_INTEGRATION_POINTS",no),ks=Ah(C,"HTML_INTEGRATION_POINTS",xc);let H=Ah(C,"CUSTOM_ELEMENT_HANDLING",_c);if(Kt=lr(null),Gn(H,"tagNameCheck")&&io(H.tagNameCheck)&&(Kt.tagNameCheck=H.tagNameCheck),Gn(H,"attributeNameCheck")&&io(H.attributeNameCheck)&&(Kt.attributeNameCheck=H.attributeNameCheck),Gn(H,"allowCustomizedBuiltInElements")&&typeof H.allowCustomizedBuiltInElements=="boolean"&&(Kt.allowCustomizedBuiltInElements=H.allowCustomizedBuiltInElements),$t(Kt),W&&(je=!1),Ie&&(pe=!0),oe&&((Gn(C,"ALLOWED_TAGS")||Gn(C,"ALLOWED_ATTR"))&&typeof console<"u"&&typeof console.warn=="function"&&console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."),ot=xt({},tm),ht=lr(null),oe.html===!0&&(xt(ot,em),xt(ht,nm)),oe.svg===!0&&(xt(ot,vh),xt(ht,wh),xt(ht,Ec)),oe.svgFilters===!0&&(xt(ot,Sh),xt(ht,wh),xt(ht,Ec)),oe.mathMl===!0&&(xt(ot,Mh),xt(ht,im),xt(ht,Ec))),_e=null,Xt=null,Gn(C,"ADD_TAGS")&&(typeof C.ADD_TAGS=="function"?_e=C.ADD_TAGS:Ur(C.ADD_TAGS)&&(ot===Pn&&(ot=oo(ot)),xt(ot,C.ADD_TAGS,jt))),Gn(C,"ADD_ATTR")&&(typeof C.ADD_ATTR=="function"?Xt=C.ADD_ATTR:Ur(C.ADD_ATTR)&&(ht===G&&(ht=oo(ht)),xt(ht,C.ADD_ATTR,jt))),Gn(C,"ADD_FORBID_CONTENTS")&&Ur(C.ADD_FORBID_CONTENTS)&&(Ke===Fe&&(Ke=oo(Ke)),xt(Ke,C.ADD_FORBID_CONTENTS,jt)),Se&&(ot["#text"]=!0),ie&&xt(ot,["html","head","body"]),ot.table&&(ot.tbody=!0,delete At.tbody),C.TRUSTED_TYPES_POLICY){if(typeof C.TRUSTED_TYPES_POLICY.createHTML!="function")throw ki('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');if(typeof C.TRUSTED_TYPES_POLICY.createScriptURL!="function")throw ki('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');let se=O;O=C.TRUSTED_TYPES_POLICY;try{z=re("")}catch(de){throw O=se,de}}else C.TRUSTED_TYPES_POLICY===null?(O=void 0,z=""):(O===void 0&&(O=U()),O&&typeof z=="string"&&(z=re("")));ar=Sn(C)},k=xt({},[...vh,...Sh,...b_]),$=xt({},[...Mh,...x_]),q=function(C,H,se){return H===ai?C==="svg":H===rr?C==="svg"&&(se==="annotation-xml"||Dr[se]):!!k[C]},K=function(C,H,se){return H===ai?C==="math":H===Os?C==="math"&&ks[se]:!!$[C]},Me=function(C,H,se){return H===Os&&!ks[se]||H===rr&&!Dr[se]?!1:!$[C]&&(yc[C]||!k[C])},Le=function(C){let H=L(C),se=xi(w(C)),de=g(C),Ye=as,tt="template";return de&&b(de)===Ot.element&&(Ye=L(de),tt=xi(w(de))),to[H]?H===Os?q(se,Ye,tt):H===rr?K(se,Ye,tt):H===ai?Me(se,Ye,tt):oi==="application/xhtml+xml":!1},me=function(C){ur(e.removed,{element:C}),Ve.unmarkVisited(C);let H=C?g(C):null;if(!H)throw ki("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");f(H,C)},Re=function(C,H,se){try{d(C,H)}catch{try{C.removeAttribute(se)}catch{}}},ke=function(C,H,se){if(!se)try{se=H.getAttributeNode(C)}catch{se=null}if(ur(e.removed,{attribute:se||null,from:H}),se)Re(H,se,C);else try{H.removeAttribute(C)}catch{}if(C==="is")if(pe||Ie)try{me(H)}catch{}else try{H.setAttribute(C,"")}catch{}},qe=function(C,H){return ae?C==="patchsrc"?!0:C==="for"&&H!=="label"&&H!=="output":!1},Ve=F_({getAttributes:v,getChildNodes:p,getParentNode:g,getShadowRoot:_,removeChild:f,MutationObserver:l,readNodeType:b,readNodeName:w,isDocumentFragment:xe=>_n(xe),stripAttributeNode:Re,isPatchLinkageAttribute:qe,transformCase:xe=>jt(xe),isAllowedAttribute:xe=>!!ht[jt(xe)],isSafeForXml:()=>ae,getRemoved:()=>e.removed,createNodeIterator:xe=>It(xe),sanitizeNode(xe,C){wc(xe,C)},runShadowNodeHooks(xe){Et(we.uponSanitizeShadowNode,xe,null)}}),Oe=function(C){let H=p(C)[0];H&&xi(w(H))==="remove"&&me(H)},nt=function(C){let H=null,se=null;if(ne)C="<remove></remove>"+C;else{let tt=c_(C,N_);se=tt&&tt[0]}oi==="application/xhtml+xml"&&as===ai&&(C='<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>'+C+"</body></html>");let de=O?re(C):C;if(as===ai)try{H=new c().parseFromString(de,oi)}catch{}if(!H||!H.documentElement){H=te.createDocument(as,"template",null);try{H.documentElement.innerHTML=de}catch{}}let Ye=H.body||H.documentElement;return ne&&Oe(Ye),C&&se&&Ye.insertBefore(t.createTextNode(se),Ye.childNodes[0]||null),as===ai?Pe.call(H,ie?"html":"body")[0]:ie?H.documentElement:Ye},It=function(C){let H=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,se=M?M(C):C.ownerDocument;return ue.call(se||C,C,(H?0:o.SHOW_ELEMENT)|o.SHOW_COMMENT|o.SHOW_TEXT|o.SHOW_PROCESSING_INSTRUCTION|o.SHOW_CDATA_SECTION,null)},vt=function(C){return C=Or(C,Qe," "),C=Or(C,pt," "),C=Or(C,it," "),C},St=function(C){var H;Ei(C);let se=(H=C.querySelectorAll)===null||H===void 0?void 0:H.call(C,"template");se&&vn(se,de=>{_n(de.content)&&St(de.content)})},bn="table,tbody,thead,tfoot,tr,colgroup",De="caption caption,caption col,caption colgroup,caption tbody,caption td,caption tfoot,caption th,caption thead,caption tr,td caption,td col,td colgroup,td tbody,td td,td tfoot,td th,td thead,td tr,th caption,th col,th colgroup,th tbody,th td,th tfoot,th th,th thead,th tr",Tn=xt({},["caption","colgroup","col","thead","tbody","tfoot","tr","td","th","style","script","template"]),bt=function(C){var H;if(oi==="application/xhtml+xml")return;let se=(H=C.querySelectorAll)===null||H===void 0?void 0:H.call(C,bn);!se||se.length===0||vn(se,de=>{vn(Eh(p(de)),Ye=>{let tt=b(Ye);if(!(tt===Ot.text?tn(M_,Ye.data):tt===Ot.element&&!Tn[xi(w(Ye))]))return;let He=de;for(;He&&xi(w(He))!=="table";)He=He===C?null:g(He);let st=He&&He!==C?g(He):null;if(st)try{st.insertBefore(Ye,He)}catch{}})})},cs=function(C){var H;if(oi==="application/xhtml+xml")return!1;let se=(H=C.querySelectorAll)===null||H===void 0?void 0:H.call(C,De);if(!se||se.length===0)return!1;let de=!1;return vn(se,Ye=>{if(de)return;let tt=g(Ye),He=tt&&b(tt)===Ot.element?x(tt,"table,caption,td,th"):null;He&&xi(w(He))!=="table"&&(de=!0)}),de},xn="{}%$<",Fr="{}%>",Oi=function(C,H){return zn(C,"{")!==-1&&zn(H,"{")!==-1||zn(C,"}")!==-1&&zn(H,"}")!==-1||zn(C,"$")!==-1&&zn(H,"{")!==-1||zn(C,"<")!==-1&&zn(H,"%")!==-1||zn(C,"%")!==-1&&zn(H,">")!==-1},Ei=function(C){bt(C),C.normalize();let H=It(C,!0),se=null,de=[],Ye="",tt="",He=H.nextNode();for(;He;){let st=He.data;if(tn(rm,st)&&(st=Or(st,rm,""),He.data=st),tn(sm,st)&&(st=vt(st),He.data=st),st&&b(He)===Ot.text){let Us=st[0],or=st.slice(-1);if(zn(xn,or)!==-1&&(Ye+=or,ur(de,He)),zn(Fr,Us)!==-1&&(tt+=Us),se){let ci=se.data,ls=ci[ci.length-1]+st[0];tn(sm,ls)&&(se.data=vt(ci+st[0]))}se=He}He=H.nextNode()}Oi(Ye,tt)&&cs(C)&&vn(de,st=>{st.data=Or(st.data,S_,"")})},ut=function(C){let H=S?S(C):null;return typeof H!="string"||jt(H)!=="form"?!1:typeof C.nodeName!="string"||typeof C.textContent!="string"||typeof C.removeChild!="function"||C.attributes!==v(C)||typeof C.removeAttribute!="function"||typeof C.removeAttributeNode!="function"||typeof C.getAttributeNode!="function"||typeof C.setAttribute!="function"||typeof C.namespaceURI!="string"||typeof C.insertBefore!="function"||typeof C.hasChildNodes!="function"||C.nodeType!==y(C)||C.childNodes!==p(C)},en=function(C){if(!y||typeof C!="object"||C===null)return null;try{let H=y(C);return typeof H=="number"?H:null}catch{return null}},_n=function(C){return en(C)===Ot.documentFragment},yt=function(C){return en(C)!==null};function Et(xe,C,H){xe.length!==0&&vn(xe,se=>{se.call(e,C,H,ar)})}let bi=function(C,H){let se=!!U_[H],de=!!O_[H];return!se&&!de&&!k_[H]||L(C)!==ai?!1:se?C.hasChildNodes():yt(C.firstElementChild)?!0:de&&typeof C.textContent=="string"&&tn(Th,C.textContent)},Sc=function(C,H,se,de){return!!(ae&&se===Ot.element&&!(H==="body"&&g(C)===de)&&C.hasChildNodes()&&!yt(C.firstElementChild)&&tn(Th,C.textContent)&&tn(Th,C.innerHTML)||ae&&se===Ot.element&&bi(C,H)||se===Ot.processingInstruction||ae&&se===Ot.comment&&tn(I_,C.data))},Mc=function(C,H){if(C instanceof RegExp)return tn(C,H);if(C instanceof Function){for(var se=arguments.length,de=new Array(se>2?se-2:0),Ye=2;Ye<se;Ye++)de[Ye-2]=arguments[Ye];return!!C(H,...de)}return!1},cx=function(C,H,se){if(!At[H]&&Mp(H)&&Mc(Kt.tagNameCheck,H))return!1;if(Se&&!Ke[H]&&!Ke[xi(H)]){let de=g(C),Ye=p(C);if(Ye&&de&&C!==se){let tt=Ye.length;for(let He=tt-1;He>=0;--He)de.insertBefore(Ye[He],m(C))}}return me(C),!0},vp=function(C,H,se,de){return C.length===0?H:H===se||H===de?oo(H):H},so=function(C,H){return C===H||g(C)!==null?!1:(Te&&Ve.neutralizeSubtree(C),Ve.unmarkVisited(C),!0)},lx=function(C,H){if(Ve.markVisited(C),Et(we.beforeSanitizeElements,C,null),so(C,H))return!0;if(ut(C))return me(C),!0;let se=jt(w(C)),de=b(C);if(ot=vp(we.uponSanitizeElement,ot,Pn,ye),Et(we.uponSanitizeElement,C,{tagName:se,allowedTags:ot}),so(C,H))return!0;if(Sc(C,se,de,H))return me(C),!0;if((At[se]||!ot[se]&&!(_e&&_e(se)))&&cx(C,se,H))return!0;if(de===Ot.element&&!Le(C)||(se==="noscript"||se==="noembed"||se==="noframes")&&tn(L_,C.innerHTML))return me(C),!0;if(W&&de===Ot.text){let Ye=C.textContent,tt=vt(Ye);Ye!==tt&&(ur(e.removed,{element:C.cloneNode()}),C.textContent=tt)}return Et(we.afterSanitizeElements,C,null),so(C,H)},Sp=function(C,H,se){if(Nt[H]||qe(H,C)||Q&&(H==="id"||H==="name")&&(se in t||se in mh))return!1;if(je&&tn(hn,H)||We&&tn(qt,H))return!0;if(!(ht[H]||Xt&&Xt(H,C)))return Mp(C)&&Mc(Kt.tagNameCheck,C)&&Mc(Kt.attributeNameCheck,H,C)||H==="is"&&Kt.allowCustomizedBuiltInElements&&Mc(Kt.tagNameCheck,se);if(Yt[H])return!0;let de=Or(se,Bt,"");return tn(an,de)||(H==="src"||H==="xlink:href"||H==="href")&&C!=="script"&&zn(se,"data:")===0&&Ee[C]||I&&!tn(Yn,de)?!0:!se},ux=xt({},["annotation-xml","color-profile","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","missing-glyph"]),Mp=function(C){return!ux[xi(C)]&&tn(ri,C)},hx=function(C,H,se,de){if(O&&typeof u=="object"&&typeof u.getAttributeType=="function"&&!se)switch(u.getAttributeType(C,H)){case"TrustedHTML":return re(de);case"TrustedScriptURL":return he(de)}return de},fx=function(C,H,se,de){try{return se?C.setAttributeNS(se,H,de):C.setAttribute(H,de),ut(C)?(me(C),!1):!0}catch{return ke(H,C),!1}},wp=function(C,H){return ae&&tn(D_,H)?!0:xi(C)==="attributename"&&zn(H,"href")!==-1},dx=function(C,H){if(Et(we.beforeSanitizeAttributes,C,null),so(C,H))return;let se=D(C);if(!se||ut(C))return;ht=vp(we.uponSanitizeAttribute,ht,G,ee);let de={attrName:"",attrValue:"",keepAttr:!0,allowedAttributes:ht,forceKeepAttr:void 0},Ye=se.length,tt=jt(w(C));for(;Ye--;){let He=se[Ye];if(!He)continue;let st=He.name,Us=He.namespaceURI,or=He.value,ci=jt(st),ls=or,Lt=st==="value"?ls:l_(ls),Bs=!1;if(de.attrName=ci,de.attrValue=Lt,de.keepAttr=!0,de.forceKeepAttr=void 0,Et(we.uponSanitizeAttribute,C,de),Lt=de.attrValue,le&&(ci==="id"||ci==="name")&&zn(Lt,fe)!==0&&(ke(st,C,He),Lt=fe+Lt,Bs=!0),wp(st,Lt)){ke(st,C,He);continue}if(!de.forceKeepAttr){if(!de.keepAttr){ke(st,C,He);continue}if(!A&&tn(om,Lt)){ke(st,C,He);continue}if(W&&(Lt=vt(Lt)),!Sp(tt,ci,Lt)){ke(st,C,He);continue}Lt=hx(tt,ci,Us,Lt),Lt!==ls&&fx(C,st,Us,Lt)&&Bs&&Yp(e.removed)}}Et(we.afterSanitizeAttributes,C,null),so(C,H)},wc=function(C,H){lx(C,H),dx(C,H),_n(C.content)&&gh(C.content)},Tp=function(C){var H;if(!ot.selectedcontent&&!_e)return;let se=(H=C.querySelectorAll)===null||H===void 0?void 0:H.call(C,"selectedcontent");!se||se.length===0||vn(Eh(se),de=>{let Ye=It(de),tt=Ye.nextNode();for(;tt=Ye.nextNode();)wc(tt,de)})},Ap=function(C){return Be!==null&&kr(Be,C)},gh=function(C){Be&&Cc(Be,C);let H=null,se=It(C);for(Et(we.beforeSanitizeShadowDOM,C,null);H=se.nextNode();)if(Et(we.uponSanitizeShadowNode,H,null),wc(H,C),b(H)===Ot.element){let de=_(H);_n(de)&&!Ap(de)&&(bh(de),gh(de))}Tp(C),W&&Ei(C),Et(we.afterSanitizeShadowDOM,C,null)},bh=function(C){let H=[{node:C,shadow:null}];for(;H.length>0;){let se=H.pop();if(se.shadow){Ap(se.shadow)||gh(se.shadow);continue}let de=se.node,Ye=b(de)===Ot.element,tt=p(de);if(tt)for(let He=tt.length-1;He>=0;--He)H.push({node:tt[He],shadow:null});if(Ye){let He=S?S(de):null;if(typeof He=="string"&&jt(He)==="template"){let st=de.content;_n(st)&&H.push({node:st,shadow:null})}}if(Ye){let He=_(de);_n(He)&&H.push({node:null,shadow:He},{node:He,shadow:null})}}},px=function(C){let H=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},se=null,de=null,Ye=null,tt=null;if(C||(C=""),typeof C!="string"&&!yt(C)&&(C=p_(C),typeof C!="string"))throw ki("dirty is not a string, aborting");if(!e.isSupported)return C;be?(ot=ye,ht=ee):E(H),Nr=ar,e.removed=[];let He=Te&&typeof C!="string"&&yt(C),st=[],Us=Ve.saveTracking();if(Be=yt(C)?Rc():null,He){Ve.neutralizePatchLinkage(C),st=Ve.collectLiveNodes(C);let Lt=w(C);if(typeof Lt=="string"){let Bs=jt(Lt);if(!ot[Bs]||At[Bs])throw Ve.failClosed(C,st),ki("root node is forbidden and cannot be sanitized in-place")}if(ut(C))throw Ve.failClosed(C,st),ki("root node is clobbered and cannot be sanitized in-place");Ve.startTracking()}else if(yt(C)){se=nt("<!---->");let Lt=se.ownerDocument;de=Lt.importNode(C,!0);let Bs=de.nodeType===Ot.element&&L(de)===ai;Bs&&Lt.body&&de.nodeName==="BODY"?(Lt.documentElement.replaceChild(de,Lt.body),se=de):Bs&&de.nodeName==="HTML"?(Lt.replaceChild(de,Lt.documentElement),se=de):se.appendChild(de),bh(se)}else{if(!pe&&!W&&!ie&&C.indexOf("<")===-1)return Ae(C);if(se=nt(C),!se)return pe?null:F?z:""}let or=He?C:se,ci=null;try{He&&(ci=Ve.observeMirrorTargets(st),bh(C));let Lt=It(or);for(;Ye=Lt.nextNode();)wc(Ye,or);He?Ve.sanitizeUnvisitedNodes(C,st):Tp(se)}catch(Lt){throw He&&Ve.failClosed(C,st),Lt}finally{ci&&Ve.neutralizeMirrorCopies(ci),Ve.restoreTracking(Us)}if(He){if(Ve.neutralizeDiscarded(C,st))throw ki("a node selected for removal could not be safely returned; refusing to sanitize in place");return W&&St(C),C}if(pe){if(W&&St(se),Ie)for(tt=ce.call(se.ownerDocument);se.firstChild;)tt.appendChild(se.firstChild);else tt=se;return(ht.shadowroot||ht.shadowrootmode)&&(tt=lt.call(n,tt,!0)),tt}W&&Ei(se);let ls=ie?se.outerHTML:se.innerHTML;return ie&&ot["!doctype"]&&se.ownerDocument&&se.ownerDocument.doctype&&se.ownerDocument.doctype.name&&tn(R_,se.ownerDocument.doctype.name)&&(ls="<!DOCTYPE "+se.ownerDocument.doctype.name+`>
`+ls),Ae(ls)};return e.sanitize=function(xe){let C=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},H=Nr,se=ot,de=ht,Ye=e.removed,tt=Be;Nr=null;try{return px(xe,C)}finally{Nr=H,Be=tt,H&&(be||E(H),ot=se,ht=de,e.removed=Ye)}},e.setConfig=function(){let xe=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};E(xe),be=!0,ye=ot,ee=ht},e.clearConfig=function(){ar=null,be=!1,ye=null,ee=null,O=J,z=""},e.isValidAttribute=function(xe,C,H){ar||E({});let se=jt(xe),de=jt(C);return typeof H=="string"&&(wp(C,H)||!A&&tn(om,H))?!1:Sp(se,de,H)},e.addHook=function(xe,C){typeof C=="function"&&Gn(we,xe)&&ur(we[xe],C)},e.removeHook=function(xe,C){if(Gn(we,xe)){if(C!==void 0){let H=s_(we[xe],C);return H===-1?void 0:r_(we[xe],H,1)[0]}return Yp(we[xe])}},e.removeHooks=function(xe){Gn(we,xe)&&(we[xe]=[])},e.removeAllHooks=function(){we=cm()},e}var dm=fm();var Vt=(i,e=i)=>{let t=document.createElement("canvas");return t.width=Math.max(1,Math.round(i)),t.height=Math.max(1,Math.round(e)),t};function pm(i){return()=>{i|=0,i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ic(i,e,t,n){let s=new Float32Array(i*i),r=0;for(let c=0,l=1,u=e;c<t;c++,l*=.55,u*=2){let h=pm(n+c*97),f=Float32Array.from({length:u*u},h),d=u/i;r+=l;for(let m=0;m<i;m++){let x=m*d,p=Math.floor(x)%u,g=(p+1)%u,_=x%1;_=_*_*(3-2*_);for(let v=0;v<i;v++){let y=v*d,S=Math.floor(y)%u,M=(S+1)%u,b=y%1;b=b*b*(3-2*b);let w=f[p*u+S],R=f[p*u+M],T=f[g*u+S],P=f[g*u+M];s[m*i+v]+=l*(w+(R-w)*b+(T-w)*_+(w-R-T+P)*b*_)}}}let a=1e9,o=-1e9;for(let c of s)c<a&&(a=c),c>o&&(o=c);for(let c=0;c<s.length;c++)s[c]=(s[c]-a)/(o-a);return s}function G_(i,e,t){let n=pm(t),s=Array.from({length:e*e},(o,c)=>[(c%e+n())/e,(Math.floor(c/e)+n())/e]),r=new Float32Array(i*i),a=Ic(i,8,3,t+5);for(let o=0;o<i;o++)for(let c=0;c<i;c++){let l=(a[o*i+c]-.5)*.09,u=((c/i+l)%1+1)%1,h=((o/i-l)%1+1)%1,f=Math.floor(u*e),d=Math.floor(h*e),m=9,x=9;for(let p=-1;p<2;p++)for(let g=-1;g<2;g++){let _=f+g,v=d+p,y=s[(v+e)%e*e+(_+e)%e],S=y[0]+Math.floor(_/e)-u,M=y[1]+Math.floor(v/e)-h,b=S*S+M*M;b<m?(x=m,m=b):b<x&&(x=b)}r[o*i+c]=Math.min(1,(Math.sqrt(x)-Math.sqrt(m))*e*1.6)}return r}var Ch=new Map,ds=(i,e)=>(Ch.has(i)||Ch.set(i,e()),Ch.get(i)),fs=i=>ds("field-"+i,()=>i==="crack"?G_(512,11,7):i==="wear"?Ic(512,6,5,31):i==="grain"?Ic(512,128,2,53):Ic(512,3,2,71));function Br(i,e){let t=Math.round(e*20);return ds(i+t,()=>{let n=Vt(512),s=n.getContext("2d"),r=s.createImageData(512,512),a=r.data,o=t/20,c=fs(i),l=fs(i==="crack"?"wear":"grain"),u=i==="fade"?null:fs("patch");for(let h=0;h<c.length;h++){let f;i==="crack"?f=1-Math.min(1,c[h]/(.02+o*.2*(u[h]*1.2+l[h]*.5))):i==="wear"?f=Math.min(1,Math.max(0,(c[h]*.7+l[h]*.3-(1-o*.62))*9)):f=Math.min(1,Math.max(0,(c[h]-(1-o*.55))*6)),a[h*4+3]=f*255}return s.putImageData(r,0,0),n})}var V_="stak-mockups",Ph=null;function H_(){return Ph||=new Promise((i,e)=>{let t=indexedDB.open(V_,1);t.onupgradeneeded=()=>{for(let n of["projects","art","handoff"])t.result.objectStoreNames.contains(n)||t.result.createObjectStore(n)},t.onsuccess=()=>{t.result.onversionchange=()=>{t.result.close(),Ph=null},i(t.result)},t.onerror=()=>{Ph=null,e(t.error)}})}var co=async(i,e,t)=>{let n=await H_();return new Promise((s,r)=>{let a=n.transaction(i,e),o=t(a.objectStore(i));a.oncomplete=()=>s(o?.result),a.onerror=a.onabort=()=>r(a.error||Error("Storage failed"))})},Lc={get:(i,e)=>co(i,"readonly",t=>t.get(e)),put:(i,e,t)=>co(i,"readwrite",n=>n.put(t,e)),drop:(i,e)=>co(i,"readwrite",t=>t.delete(e)),all:i=>co(i,"readonly",e=>e.getAll()),keys:i=>co(i,"readonly",e=>e.getAllKeys())},Dc=class extends Error{constructor(e,t={}){super(e),Object.assign(this,t)}};async function lo(i,e={}){let t;try{t=await fetch(i,e)}catch{throw new Dc("STAK can\u2019t be reached. Your work is kept in this browser.",{offline:!0})}let n=t.headers.get("content-type")||"";if(t.ok)return n.includes("json")?t.json():t.blob();let s=n.includes("json")?await t.json():{message:await t.text()};throw new Dc(s.message||"Could not save.",{status:t.status,...s})}var mm=(i,e)=>lo("/api/mockups",{method:i,headers:{"Content-Type":"application/json"},body:JSON.stringify(e)}),W_={list:()=>lo("/api/mockups"),load:i=>lo("/api/mockups?id="+i),save:i=>mm("POST",i),remove:i=>mm("DELETE",{id:i}),art:i=>lo("/api/mockup-art?id="+i),addArt:(i,e,t)=>lo("/api/mockup-art?id="+i+(t?"&paint":""),{method:"POST",headers:{"Content-Type":e.type},body:e})};async function gm(i){let e=await Lc.get("art",i).catch(()=>null);if(e)return e;let t=await W_.art(i);return Lc.put("art",i,t).catch(()=>{}),t}var q_=async(i,e=16)=>new Uint8Array(await i.slice(0,e).arrayBuffer());async function X_(i){let e=await q_(i),t=(n,...s)=>s.every((r,a)=>e[n+a]===r);return t(0,137,80,78,71)?"image/png":t(0,255,216,255)?"image/jpeg":t(0,82,73,70,70)&&t(8,87,69,66,80)?"image/webp":i.type==="image/svg+xml"||/\.svg$/i.test(i.name||"")?"image/svg+xml":""}var Ih=i=>new Promise((e,t)=>{let n=URL.createObjectURL(i),s=new Image;s.onload=()=>e(s),s.onerror=()=>t(Error("broken")),s.src=n,s.done=()=>URL.revokeObjectURL(n)});async function j_(i){if(i.size>5e6)throw Error("is over 5 MB. Save a simpler SVG or a PNG.");let e=dm.sanitize(await i.text(),{USE_PROFILES:{svg:!0,svgFilters:!0},FORBID_TAGS:["foreignObject","script","a","image","feImage","use"],FORBID_ATTR:["href","xlink:href"],RETURN_DOM:!0}).querySelector("svg");if(!e)throw Error("is not a drawing that can be read.");for(let l of e.querySelectorAll("style"))l.textContent=l.textContent.replace(/@import[^;]*;?|url\((?!\s*['"]?#)[^)]*\)/gi,"");for(let l of e.querySelectorAll("*"))for(let u of[...l.attributes])/url\((?!\s*['"]?#)/i.test(u.value)&&l.removeAttribute(u.name);let t=(e.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number),n=parseFloat(e.getAttribute("width"))||t[2]||1e3,s=parseFloat(e.getAttribute("height"))||t[3]||n,r=t.length===4&&t.every(Number.isFinite)&&t[2]>0&&t[3]>0?[t[2],t[3]]:[n,s],a=4096/Math.max(...r);e.getAttribute("viewBox")||e.setAttribute("viewBox","0 0 "+n+" "+s),e.setAttribute("xmlns","http://www.w3.org/2000/svg"),e.setAttribute("width",r[0]*a),e.setAttribute("height",r[1]*a);let o=await Ih(new Blob([new XMLSerializer().serializeToString(e)],{type:"image/svg+xml"})),c=Vt(r[0]*a,r[1]*a);return c.getContext("2d").drawImage(o,0,0,c.width,c.height),o.done(),new Promise((l,u)=>c.toBlob(h=>h?l(h):u(Error("could not be drawn.")),"image/png"))}function K_(i){let e=Vt(Math.min(256,i.width),Math.min(256,i.height)),t=e.getContext("2d",{willReadFrequently:!0});t.drawImage(i,0,0,e.width,e.height);let n=t.getImageData(0,0,e.width,e.height).data;for(let s=3;s<n.length;s+=4)if(n[s]<250)return!0;return!1}async function bm(i,{painted:e=!1}={}){let t=await X_(i);if(!t)throw Error("is not a PNG, JPG, WebP or SVG file.");if(i.size>(e?yn.paintBytes:yn.artBytes))throw Error("is over 25 MB.");let n=i.type===t?i:new Blob([i],{type:t});t==="image/svg+xml"&&(n=await j_(i));let s;try{s=await Ih(n)}catch{throw Error("could not be opened. It may be damaged.")}let r=s.naturalWidth,a=s.naturalHeight;if(!r||!a||r*a>yn.artPixels||Math.max(r,a)>yn.artSide)throw s.done(),Error("is larger than 64 megapixels.");let o=t!=="image/jpeg"&&K_(s);return s.done(),{info:{name:(i.name||"Pasted artwork").slice(0,120),type:t,w:r,h:a,size:i.size,alpha:o},blob:new Blob([await n.arrayBuffer()],{type:n.type})}}var Nc=class{constructor(e){this.map=new Map,this.blobs=new Map,this.urls=new Map,this.ready=e,this.info={}}async keep(e){let t=hs();return this.blobs.set(t,e),await Lc.put("art",t,e).catch(()=>{}),t}get=e=>{let t=this.map.get(e);return t?.width?t:(t||this.load(e),null)};load(e){let t=this.source(e).then(async n=>{let s=await Ih(n);s.done();let r=Math.max(s.naturalWidth,s.naturalHeight)>4096?4096/Math.max(s.naturalWidth,s.naturalHeight):1,a=Vt(s.naturalWidth*r,s.naturalHeight*r),o=a.getContext("2d");return o.imageSmoothingQuality="high",o.drawImage(s,0,0,a.width,a.height),this.map.set(e,a),this.ready(e),a}).catch(()=>{this.map.set(e,{failed:!0}),this.ready(e,!0)});return this.map.set(e,t),t}async source(e){let t=this.info[e]?.src;if(t)return(await fetch(t)).blob();let n=this.blobs.get(e)||await gm(e);return this.blobs.set(e,n),n}all(e){return Promise.all(e.map(t=>{let n=this.map.get(t);return n?.width||n?.then?n:this.load(t)}))}async url(e){return this.info[e]?.src?this.info[e].src:(this.urls.has(e)||this.urls.set(e,URL.createObjectURL(await this.source(e))),this.urls.get(e))}failed(e){return!!this.map.get(e)?.failed}};var pg=0,Sf=1,mg=2;var Mr=1,gg=2,Ma=3,jn=0,pn=1,Nn=2,wr=0,wa=1,Mf=2,wf=3,Tf=4,bg=5;var Tr=100,xg=101,_g=102,yg=103,vg=104,Sg=200,Mg=201,wg=202,Tg=203,Af=204,Ef=205,Ag=206,Eg=207,Rg=208,Cg=209,Pg=210,Ig=211,Lg=212,Dg=213,Ng=214,gl=0,bl=1,xl=2,ia=3,_l=4,yl=5,vl=6,Sl=7,Rf=0,Fg=1,Og=2,Zi=0,Cf=1,Pf=2,If=3,Lf=4,Df=5,Nf=6,Vo=7,cf="attached",kg="detached",Ff=300,Ds=301,Js=302,Ho=303,Wo=304,Hi=1e3,vi=1001,sa=1002,Gt=1003,Ta=1004;var qo=1005;var nn=1006,Bl=1007;var ni=1008;var ii=1009,Of=1010,kf=1011,Aa=1012,zl=1013,wi=1014,An=1015,Di=1016,Gl=1017,Vl=1018,Ar=1020,Uf=35902,Bf=35899,zf=1021,Gf=1022,Qn=1023,Wi=1026,$i=1027,Hl=1028,Xo=1029,Zs=1030,Wl=1031;var ql=1033,jo=33776,Ko=33777,Yo=33778,Jo=33779,Xl=35840,jl=35841,Kl=35842,Yl=35843,Jl=36196,Zl=37492,$l=37496,Ql=37488,eu=37489,Zo=37490,tu=37491,nu=37808,iu=37809,su=37810,ru=37811,au=37812,ou=37813,cu=37814,lu=37815,uu=37816,hu=37817,fu=37818,du=37819,pu=37820,mu=37821,gu=36492,bu=36494,xu=36495,_u=36283,yu=36284,$o=36285,vu=36286;var gr=2300,br=2301,pl=2302,lf=2303,uf=2400,hf=2401,ff=2402,Ug=2500;var Vf=0,Qo=1,Ea=2,Bg=3200;var Su=0,Mu=1,si="",Jt="srgb",Wn="srgb-linear",Mo="linear",Rt="srgb";var ml=7680;var zg=519,Gg=512,Vg=513,Hg=514,Hf=515,Wg=516,qg=517,Wf=518,qf=519,Xf=35044;var jf="300 es",Si=2e3,ra=2001;function Y_(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function xm(i,e){let t=i.length;for(i.push(e);t>0;){let n=t-1>>1;if(i[n]<=e)break;i[t]=i[n],t=n}i[t]=e}function _m(i){let e=i[0],t=i.pop(),n=i.length;if(n===0)return e;let s=0,r;for(;(r=2*s+1)<n&&(r+1<n&&i[r+1]<i[r]&&r++,!(i[r]>=t));)i[s]=i[r],s=r;return i[s]=t,e}var J_={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(J_.Float16Array=Float16Array);function Z_(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function aa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Xg(){let i=aa("canvas");return i.style.display="block",i}var ym={},oa=null;function wo(...i){let e="THREE."+i.shift();oa?oa("log",e,...i):console.log(e,...i)}function jg(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ze(...i){i=jg(i);let e="THREE."+i.shift();if(oa)oa("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Xe(...i){i=jg(i);let e="THREE."+i.shift();if(oa)oa("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Mi(...i){let e=i.join(" ");e in ym||(ym[e]=!0,ze(...i))}function Kg(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Yg={[gl]:gl,[xl]:vl,[_l]:_l,[ia]:yl,[bl]:bl,[vl]:xl,[Sl]:Sl,[yl]:ia},qi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},In=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],vm=1234567,vo=Math.PI/180,xr=180/Math.PI;function Qi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(In[i&255]+In[i>>8&255]+In[i>>16&255]+In[i>>24&255]+"-"+In[e&255]+In[e>>8&255]+"-"+In[e>>16&15|64]+In[e>>24&255]+"-"+In[t&63|128]+In[t>>8&255]+"-"+In[t>>16&255]+In[t>>24&255]+In[n&255]+In[n>>8&255]+In[n>>16&255]+In[n>>24&255]).toLowerCase()}function $e(i,e,t){return Math.max(e,Math.min(t,i))}function Kf(i,e){return(i%e+e)%e}function $_(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Q_(i,e,t){return i!==e?(t-i)/(e-i):0}function So(i,e,t){return(1-t)*i+t*e}function ey(i,e,t,n){return So(i,e,1-Math.exp(-t*n))}function ty(i,e=1){return e-Math.abs(Kf(i,e*2)-e)}function ny(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function iy(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function sy(i,e){return i+Math.floor(Math.random()*(e-i+1))}function ry(i,e){return i+Math.random()*(e-i)}function ay(i){return i*(.5-Math.random())}function oy(i){i!==void 0&&(vm=i);let e=vm+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function cy(i){return i*vo}function ly(i){return i*xr}function uy(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function hy(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function ec(i){return Math.pow(2,Math.floor(Math.log2(i)))}function fy(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),l=r((e+n)/2),u=a((e+n)/2),h=r((e-n)/2),f=a((e-n)/2),d=r((n-e)/2),m=a((n-e)/2);switch(s){case"XYX":i.set(o*u,c*h,c*f,o*l);break;case"YZY":i.set(c*f,o*u,c*h,o*l);break;case"ZXZ":i.set(c*h,c*f,o*u,o*l);break;case"XZX":i.set(o*u,c*m,c*d,o*l);break;case"YXY":i.set(c*d,o*u,c*m,o*l);break;case"ZYZ":i.set(c*m,c*d,o*u,o*l);break;default:ze("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function wu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Yf(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=wu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Jf(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=wu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Tu={DEG2RAD:vo,RAD2DEG:xr,generateUUID:Qi,clamp:$e,euclideanModulo:Kf,mapLinear:$_,inverseLerp:Q_,lerp:So,damp:ey,pingpong:ty,smoothstep:ny,smootherstep:iy,randInt:sy,randFloat:ry,randFloatSpread:ay,seededRandom:oy,degToRad:cy,radToDeg:ly,isPowerOfTwo:uy,ceilPowerOfTwo:hy,floorPowerOfTwo:ec,setQuaternionFromProperEuler:fy,normalize:Jf,denormalize:Yf},Ge=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},fi=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],f=r[a+0],d=r[a+1],m=r[a+2],x=r[a+3];if(h!==x||c!==f||l!==d||u!==m){let p=c*f+l*d+u*m+h*x;p<0&&(f=-f,d=-d,m=-m,x=-x,p=-p);let g=1-o;if(p<.9995){let _=Math.acos(p),v=Math.sin(_);g=Math.sin(g*_)/v,o=Math.sin(o*_)/v,c=c*g+f*o,l=l*g+d*o,u=u*g+m*o,h=h*g+x*o}else{c=c*g+f*o,l=l*g+d*o,u=u*g+m*o,h=h*g+x*o;let _=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=_,l*=_,u*=_,h*=_}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[a],f=r[a+1],d=r[a+2],m=r[a+3];return e[t]=o*m+u*h+c*d-l*f,e[t+1]=c*m+u*f+l*h-o*d,e[t+2]=l*m+u*d+o*f-c*h,e[t+3]=u*m-o*h-c*f-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(s/2),h=o(r/2),f=c(n/2),d=c(s/2),m=c(r/2);switch(a){case"XYZ":this._x=f*u*h+l*d*m,this._y=l*d*h-f*u*m,this._z=l*u*m+f*d*h,this._w=l*u*h-f*d*m;break;case"YXZ":this._x=f*u*h+l*d*m,this._y=l*d*h-f*u*m,this._z=l*u*m-f*d*h,this._w=l*u*h+f*d*m;break;case"ZXY":this._x=f*u*h-l*d*m,this._y=l*d*h+f*u*m,this._z=l*u*m+f*d*h,this._w=l*u*h-f*d*m;break;case"ZYX":this._x=f*u*h-l*d*m,this._y=l*d*h+f*u*m,this._z=l*u*m-f*d*h,this._w=l*u*h+f*d*m;break;case"YZX":this._x=f*u*h+l*d*m,this._y=l*d*h+f*u*m,this._z=l*u*m-f*d*h,this._w=l*u*h-f*d*m;break;case"XZY":this._x=f*u*h-l*d*m,this._y=l*d*h-f*u*m,this._z=l*u*m+f*d*h,this._w=l*u*h+f*d*m;break;default:ze("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],u=t[6],h=t[10],f=n+o+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-c)*d,this._y=(r-l)*d,this._z=(a-s)*d}else if(n>o&&n>h){let d=2*Math.sqrt(1+n-o-h);this._w=(u-c)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+l)/d}else if(o>h){let d=2*Math.sqrt(1+o-n-h);this._w=(r-l)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+h-n-o);this._w=(a-s)/d,this._x=(r+l)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($e(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-n*l,this._z=r*u+a*l+n*c-s*o,this._w=a*u-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,t=Math.sin(t*l)/u,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Sm.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Sm.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),u=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+c*l+a*h-o*u,this.y=n+c*u+o*l-r*h,this.z=s+c*h+r*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Lh.copy(this).projectOnVector(e),this.sub(Lh)}reflect(e){return this.sub(Lh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Lh=new N,Sm=new fi,Ze=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],h=n[7],f=n[2],d=n[5],m=n[8],x=s[0],p=s[3],g=s[6],_=s[1],v=s[4],y=s[7],S=s[2],M=s[5],b=s[8];return r[0]=a*x+o*_+c*S,r[3]=a*p+o*v+c*M,r[6]=a*g+o*y+c*b,r[1]=l*x+u*_+h*S,r[4]=l*p+u*v+h*M,r[7]=l*g+u*y+h*b,r[2]=f*x+d*_+m*S,r[5]=f*p+d*v+m*M,r[8]=f*g+d*y+m*b,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8];return t*a*u-t*o*l-n*r*u+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=u*a-o*l,f=o*c-u*r,d=l*r-a*c,m=t*h+n*f+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return e[0]=h*x,e[1]=(s*l-u*n)*x,e[2]=(o*n-s*a)*x,e[3]=f*x,e[4]=(u*t-s*c)*x,e[5]=(s*r-o*t)*x,e[6]=d*x,e[7]=(n*c-l*t)*x,e[8]=(a*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return Mi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Dh.makeScale(e,t)),this}rotate(e){return Mi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Dh.makeRotation(-e)),this}translate(e,t){return Mi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Dh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Dh=new Ze,Mm=new Ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wm=new Ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function dy(){let i={enabled:!0,workingColorSpace:Wn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Rt&&(s.r=ys(s.r),s.g=ys(s.g),s.b=ys(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Rt&&(s.r=na(s.r),s.g=na(s.g),s.b=na(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===si?Mo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Wn]:{primaries:e,whitePoint:n,transfer:Mo,toXYZ:Mm,fromXYZ:wm,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Jt},outputColorSpaceConfig:{drawingBufferColorSpace:Jt}},[Jt]:{primaries:e,whitePoint:n,transfer:Rt,toXYZ:Mm,fromXYZ:wm,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Jt}}}),i}var rt=dy();function ys(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function na(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var zr,Ml=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{zr===void 0&&(zr=aa("canvas")),zr.width=e.width,zr.height=e.height;let s=zr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=zr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=aa("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ys(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ys(t[n]/255)*255):t[n]=ys(t[n]);return{data:t,width:e.width,height:e.height}}else return ze("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},py=0,ca=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:py++}),this.uuid=Qi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Nh(s[a].image)):r.push(Nh(s[a]))}else r=Nh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Nh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ml.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ze("Texture: Unable to serialize Texture."),{})}var my=0,Fh=new N,dn=class i extends qi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=vi,s=vi,r=nn,a=ni,o=Qn,c=ii,l=i.DEFAULT_ANISOTROPY,u=si){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:my++}),this.uuid=Qi(),this.name="",this.source=new ca(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ge(0,0),this.repeat=new Ge(1,1),this.center=new Ge(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ze,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Fh).x}get height(){return this.source.getSize(Fh).y}get depth(){return this.source.getSize(Fh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){ze(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ze(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ff)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Hi:e.x=e.x-Math.floor(e.x);break;case vi:e.x=e.x<0?0:1;break;case sa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Hi:e.y=e.y-Math.floor(e.y);break;case vi:e.y=e.y<0?0:1;break;case sa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};dn.DEFAULT_IMAGE=null;dn.DEFAULT_MAPPING=Ff;dn.DEFAULT_ANISOTROPY=1;var ft=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=$e(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],u=c[4],h=c[8],f=c[1],d=c[5],m=c[9],x=c[2],p=c[6],g=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-x)<.01&&Math.abs(m-p)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+x)<.1&&Math.abs(m+p)<.1&&Math.abs(l+d+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,y=(d+1)/2,S=(g+1)/2,M=(u+f)/4,b=(h+x)/4,w=(m+p)/4;return v>y&&v>S?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=M/n,r=b/n):y>S?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=M/s,r=w/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=b/r,s=w/r),this.set(n,s,r,t),this}let _=Math.sqrt((p-m)*(p-m)+(h-x)*(h-x)+(f-u)*(f-u));return Math.abs(_)<.001&&(_=1),this.x=(p-m)/_,this.y=(h-x)/_,this.z=(f-u)/_,this.w=Math.acos((l+d+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this.w=$e(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this.w=$e(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},wl=class extends qi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:nn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ft(0,0,e,t),this.scissorTest=!1,this.viewport=new ft(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new dn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:nn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ca(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},di=class extends wl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},To=class extends dn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Gt,this.minFilter=Gt,this.wrapR=vi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Tl=class extends dn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Gt,this.minFilter=Gt,this.wrapR=vi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Ue=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,c,l,u,h,f,d,m,x,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,u,h,f,d,m,x,p)}set(e,t,n,s,r,a,o,c,l,u,h,f,d,m,x,p){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=l,g[6]=u,g[10]=h,g[14]=f,g[3]=d,g[7]=m,g[11]=x,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Gr.setFromMatrixColumn(e,0).length(),r=1/Gr.setFromMatrixColumn(e,1).length(),a=1/Gr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=a*u,d=a*h,m=o*u,x=o*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=d+m*l,t[5]=f-x*l,t[9]=-o*c,t[2]=x-f*l,t[6]=m+d*l,t[10]=a*c}else if(e.order==="YXZ"){let f=c*u,d=c*h,m=l*u,x=l*h;t[0]=f+x*o,t[4]=m*o-d,t[8]=a*l,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=d*o-m,t[6]=x+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*u,d=c*h,m=l*u,x=l*h;t[0]=f-x*o,t[4]=-a*h,t[8]=m+d*o,t[1]=d+m*o,t[5]=a*u,t[9]=x-f*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*u,d=a*h,m=o*u,x=o*h;t[0]=c*u,t[4]=m*l-d,t[8]=f*l+x,t[1]=c*h,t[5]=x*l+f,t[9]=d*l-m,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,d=a*l,m=o*c,x=o*l;t[0]=c*u,t[4]=x-f*h,t[8]=m*h+d,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-l*u,t[6]=d*h+m,t[10]=f-x*h}else if(e.order==="XZY"){let f=a*c,d=a*l,m=o*c,x=o*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=f*h+x,t[5]=a*u,t[9]=d*h-m,t[2]=m*h-d,t[6]=o*u,t[10]=x*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(gy,e,by)}lookAt(e,t,n){let s=this.elements;return ui.subVectors(e,t),ui.lengthSq()===0&&(ui.z=1),ui.normalize(),Gs.crossVectors(n,ui),Gs.lengthSq()===0&&(Math.abs(n.z)===1?ui.x+=1e-4:ui.z+=1e-4,ui.normalize(),Gs.crossVectors(n,ui)),Gs.normalize(),Fc.crossVectors(ui,Gs),s[0]=Gs.x,s[4]=Fc.x,s[8]=ui.x,s[1]=Gs.y,s[5]=Fc.y,s[9]=ui.y,s[2]=Gs.z,s[6]=Fc.z,s[10]=ui.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],h=n[5],f=n[9],d=n[13],m=n[2],x=n[6],p=n[10],g=n[14],_=n[3],v=n[7],y=n[11],S=n[15],M=s[0],b=s[4],w=s[8],R=s[12],T=s[1],P=s[5],L=s[9],D=s[13],O=s[2],z=s[6],J=s[10],X=s[14],B=s[3],V=s[7],Z=s[11],re=s[15];return r[0]=a*M+o*T+c*O+l*B,r[4]=a*b+o*P+c*z+l*V,r[8]=a*w+o*L+c*J+l*Z,r[12]=a*R+o*D+c*X+l*re,r[1]=u*M+h*T+f*O+d*B,r[5]=u*b+h*P+f*z+d*V,r[9]=u*w+h*L+f*J+d*Z,r[13]=u*R+h*D+f*X+d*re,r[2]=m*M+x*T+p*O+g*B,r[6]=m*b+x*P+p*z+g*V,r[10]=m*w+x*L+p*J+g*Z,r[14]=m*R+x*D+p*X+g*re,r[3]=_*M+v*T+y*O+S*B,r[7]=_*b+v*P+y*z+S*V,r[11]=_*w+v*L+y*J+S*Z,r[15]=_*R+v*D+y*X+S*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],u=e[2],h=e[6],f=e[10],d=e[14],m=e[3],x=e[7],p=e[11],g=e[15],_=c*d-l*f,v=o*d-l*h,y=o*f-c*h,S=a*d-l*u,M=a*f-c*u,b=a*h-o*u;return t*(x*_-p*v+g*y)-n*(m*_-p*S+g*M)+s*(m*v-x*S+g*b)-r*(m*y-x*M+p*b)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],u=e[10];return t*(a*u-o*l)-n*(r*u-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=e[9],f=e[10],d=e[11],m=e[12],x=e[13],p=e[14],g=e[15],_=t*o-n*a,v=t*c-s*a,y=t*l-r*a,S=n*c-s*o,M=n*l-r*o,b=s*l-r*c,w=u*x-h*m,R=u*p-f*m,T=u*g-d*m,P=h*p-f*x,L=h*g-d*x,D=f*g-d*p,O=_*D-v*L+y*P+S*T-M*R+b*w;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/O;return e[0]=(o*D-c*L+l*P)*z,e[1]=(s*L-n*D-r*P)*z,e[2]=(x*b-p*M+g*S)*z,e[3]=(f*M-h*b-d*S)*z,e[4]=(c*T-a*D-l*R)*z,e[5]=(t*D-s*T+r*R)*z,e[6]=(p*y-m*b-g*v)*z,e[7]=(u*b-f*y+d*v)*z,e[8]=(a*L-o*T+l*w)*z,e[9]=(n*T-t*L-r*w)*z,e[10]=(m*M-x*y+g*_)*z,e[11]=(h*y-u*M-d*_)*z,e[12]=(o*R-a*P-c*w)*z,e[13]=(t*P-n*R+s*w)*z,e[14]=(x*v-m*S-p*_)*z,e[15]=(u*S-h*v+f*_)*z,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,u=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+n,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,u=a+a,h=o+o,f=r*l,d=r*u,m=r*h,x=a*u,p=a*h,g=o*h,_=c*l,v=c*u,y=c*h,S=n.x,M=n.y,b=n.z;return s[0]=(1-(x+g))*S,s[1]=(d+y)*S,s[2]=(m-v)*S,s[3]=0,s[4]=(d-y)*M,s[5]=(1-(f+g))*M,s[6]=(p+_)*M,s[7]=0,s[8]=(m+v)*b,s[9]=(p-_)*b,s[10]=(1-(f+x))*b,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Gr.set(s[0],s[1],s[2]).length(),o=Gr.set(s[4],s[5],s[6]).length(),c=Gr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Ri.copy(this);let l=1/a,u=1/o,h=1/c;return Ri.elements[0]*=l,Ri.elements[1]*=l,Ri.elements[2]*=l,Ri.elements[4]*=u,Ri.elements[5]*=u,Ri.elements[6]*=u,Ri.elements[8]*=h,Ri.elements[9]*=h,Ri.elements[10]*=h,t.setFromRotationMatrix(Ri),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=Si,c=!1){let l=this.elements,u=2*r/(t-e),h=2*r/(n-s),f=(t+e)/(t-e),d=(n+s)/(n-s),m,x;if(c)m=r/(a-r),x=a*r/(a-r);else if(o===Si)m=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===ra)m=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Si,c=!1){let l=this.elements,u=2/(t-e),h=2/(n-s),f=-(t+e)/(t-e),d=-(n+s)/(n-s),m,x;if(c)m=1/(a-r),x=a/(a-r);else if(o===Si)m=-2/(a-r),x=-(a+r)/(a-r);else if(o===ra)m=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=h,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Gr=new N,Ri=new Ue,gy=new N(0,0,0),by=new N(1,1,1),Gs=new N,Fc=new N,ui=new N,Tm=new Ue,Am=new fi,Li=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin($e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-$e(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin($e(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-$e(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin($e(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-$e(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:ze("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Tm.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Tm,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Am.setFromEuler(this),this.setFromQuaternion(Am,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Li.DEFAULT_ORDER="XYZ";var la=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},xy=0,Em=new N,Vr=new fi,ps=new Ue,Oc=new N,uo=new N,_y=new N,yy=new fi,Rm=new N(1,0,0),Cm=new N(0,1,0),Pm=new N(0,0,1),Im={type:"added"},vy={type:"removed"},Hr={type:"childadded",child:null},Oh={type:"childremoved",child:null},kh=!0,Uh=!0,sn=class i extends qi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xy++}),this.uuid=Qi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new N,t=new Li,n=new fi,s=new N(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ue},normalMatrix:{value:new Ze}}),this.matrix=new Ue,this.matrixWorld=new Ue,this.matrixAutoUpdate=kh,this.matrixWorldAutoUpdate=Uh,this.matrixWorldNeedsUpdate=!1,this.layers=new la,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.multiply(Vr),this}rotateOnWorldAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.premultiply(Vr),this}rotateX(e){return this.rotateOnAxis(Rm,e)}rotateY(e){return this.rotateOnAxis(Cm,e)}rotateZ(e){return this.rotateOnAxis(Pm,e)}translateOnAxis(e,t){return Em.copy(e).applyQuaternion(this.quaternion),this.position.add(Em.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Rm,e)}translateY(e){return this.translateOnAxis(Cm,e)}translateZ(e){return this.translateOnAxis(Pm,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ps.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Oc.copy(e):Oc.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),uo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ps.lookAt(uo,Oc,this.up):ps.lookAt(Oc,uo,this.up),this.quaternion.setFromRotationMatrix(ps),s&&(ps.extractRotation(s.matrixWorld),Vr.setFromRotationMatrix(ps),this.quaternion.premultiply(Vr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Xe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Im),Hr.child=e,this.dispatchEvent(Hr),Hr.child=null):Xe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(vy),Oh.child=e,this.dispatchEvent(Oh),Oh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ps.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ps.multiply(e.parent.matrixWorld)),e.applyMatrix4(ps),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Im),Hr.child=e,this.dispatchEvent(Hr),Hr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(uo,e,_y),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(uo,yy,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),u=a(e.images),h=a(e.shapes),f=a(e.skeletons),d=a(e.animations),m=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Mi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),kh}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Mi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),kh=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Mi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Uh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Mi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Uh=e}};sn.DEFAULT_UP=new N(0,1,0);var $n=class extends sn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Sy={type:"move"},ua=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $n,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $n,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $n,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let x of e.hand.values()){let p=t.getJointPose(x,n),g=this._getHandJoint(l,x);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,m=.005;l.inputState.pinching&&f>d+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=d-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Sy)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new $n;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Jg={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ci={h:0,s:0,l:0},hr={h:0,s:0,l:0};function Bh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ne=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Jt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,rt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=rt.workingColorSpace){return this.r=e,this.g=t,this.b=n,rt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=rt.workingColorSpace){if(e=Kf(e,1),t=$e(t,0,1),n=$e(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Bh(a,r,e+1/3),this.g=Bh(a,r,e),this.b=Bh(a,r,e-1/3)}return rt.colorSpaceToWorking(this,s),this}setStyle(e,t=Jt){function n(r){r!==void 0&&parseFloat(r)<1&&ze("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ze("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ze("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Jt){let n=Jg[e.toLowerCase()];return n!==void 0?this.setHex(n,t):ze("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ys(e.r),this.g=ys(e.g),this.b=ys(e.b),this}copyLinearToSRGB(e){return this.r=na(e.r),this.g=na(e.g),this.b=na(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Jt){return rt.workingToColorSpace(Ln.copy(this),e),Math.round($e(Ln.r*255,0,255))*65536+Math.round($e(Ln.g*255,0,255))*256+Math.round($e(Ln.b*255,0,255))}getHexString(e=Jt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=rt.workingColorSpace){rt.workingToColorSpace(Ln.copy(this),t);let n=Ln.r,s=Ln.g,r=Ln.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,u=(o+a)/2;if(o===a)c=0,l=0;else{let h=a-o;switch(l=u<=.5?h/(a+o):h/(2-a-o),a){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=rt.workingColorSpace){return rt.workingToColorSpace(Ln.copy(this),t),e.r=Ln.r,e.g=Ln.g,e.b=Ln.b,e}getStyle(e=Jt){rt.workingToColorSpace(Ln.copy(this),e);let t=Ln.r,n=Ln.g,s=Ln.b;return e!==Jt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Ci),this.setHSL(Ci.h+e,Ci.s+t,Ci.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ci),e.getHSL(hr),Ci.s===0&&(Ci.h=hr.h),hr.s===0&&(hr.h=Ci.h);let n=So(Ci.h,hr.h,t),s=So(Ci.s,hr.s,t),r=So(Ci.l,hr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ln=new Ne;Ne.NAMES=Jg;var _r=class extends sn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Li,this.environmentIntensity=1,this.environmentRotation=new Li,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Pi=new N,ms=new N,zh=new N,gs=new N,Wr=new N,qr=new N,Lm=new N,Gh=new N,Vh=new N,Hh=new N,Wh=new ft,qh=new ft,Xh=new ft,pi=class i{constructor(e=new N,t=new N,n=new N){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Pi.subVectors(e,t),s.cross(Pi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Pi.subVectors(s,t),ms.subVectors(n,t),zh.subVectors(e,t);let a=Pi.dot(Pi),o=Pi.dot(ms),c=Pi.dot(zh),l=ms.dot(ms),u=ms.dot(zh),h=a*l-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,d=(l*c-o*u)*f,m=(a*u-o*c)*f;return r.set(1-d-m,m,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,gs)===null?!1:gs.x>=0&&gs.y>=0&&gs.x+gs.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,gs)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,gs.x),c.addScaledVector(a,gs.y),c.addScaledVector(o,gs.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Wh.setScalar(0),qh.setScalar(0),Xh.setScalar(0),Wh.fromBufferAttribute(e,t),qh.fromBufferAttribute(e,n),Xh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Wh,r.x),a.addScaledVector(qh,r.y),a.addScaledVector(Xh,r.z),a}static isFrontFacing(e,t,n,s){return Pi.subVectors(n,t),ms.subVectors(e,t),Pi.cross(ms).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Pi.subVectors(this.c,this.b),ms.subVectors(this.a,this.b),Pi.cross(ms).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Wr.subVectors(s,n),qr.subVectors(r,n),Gh.subVectors(e,n);let c=Wr.dot(Gh),l=qr.dot(Gh);if(c<=0&&l<=0)return t.copy(n);Vh.subVectors(e,s);let u=Wr.dot(Vh),h=qr.dot(Vh);if(u>=0&&h<=u)return t.copy(s);let f=c*h-u*l;if(f<=0&&c>=0&&u<=0&&c-u>0)return a=c/(c-u),t.copy(n).addScaledVector(Wr,a);Hh.subVectors(e,r);let d=Wr.dot(Hh),m=qr.dot(Hh);if(m>=0&&d<=m)return t.copy(r);let x=d*l-c*m;if(x<=0&&l>=0&&m<=0)return o=l/(l-m),t.copy(n).addScaledVector(qr,o);let p=u*m-d*h;if(p<=0&&h-u>=0&&d-m>=0)return Lm.subVectors(r,s),o=(h-u)/(h-u+(d-m)),t.copy(s).addScaledVector(Lm,o);let g=1/(p+x+f);return a=x*g,o=f*g,t.copy(n).addScaledVector(Wr,a).addScaledVector(qr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},_t=class{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ii.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ii.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Ii.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Ii):Ii.fromBufferAttribute(r,a),Ii.applyMatrix4(e.matrixWorld),this.expandByPoint(Ii);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),kc.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),kc.copy(n.boundingBox)),kc.applyMatrix4(e.matrixWorld),this.union(kc)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Ii),Ii.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ho),Uc.subVectors(this.max,ho),Xr.subVectors(e.a,ho),jr.subVectors(e.b,ho),Kr.subVectors(e.c,ho),!jh(My,Xr,jr,Kr,Uc)))return!1;Vs.subVectors(jr,Xr),Hs.subVectors(Kr,jr),fr.subVectors(Xr,Kr);let t=[0,-Vs.z,Vs.y,0,-Hs.z,Hs.y,0,-fr.z,fr.y,Vs.z,0,-Vs.x,Hs.z,0,-Hs.x,fr.z,0,-fr.x,-Vs.y,Vs.x,0,-Hs.y,Hs.x,0,-fr.y,fr.x,0];return jh(t,Xr,jr,Kr,Uc)?(Bc.crossVectors(Vs,Hs),t=[Bc.x,Bc.y,Bc.z],jh(t,Xr,jr,Kr,Uc)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ii).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ii).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(bs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bs),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},bs=[new N,new N,new N,new N,new N,new N,new N,new N],Ii=new N,kc=new _t,Xr=new N,jr=new N,Kr=new N,Vs=new N,Hs=new N,fr=new N,ho=new N,Uc=new N,Bc=new N,dr=new N,My=[1,0,0,0,1,0,0,0,1];function jh(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){dr.fromArray(i,r);let o=s.x*Math.abs(dr.x)+s.y*Math.abs(dr.y)+s.z*Math.abs(dr.z),c=e.dot(dr),l=t.dot(dr),u=n.dot(dr);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}var on=new N,zc=new Ge,wy=0,Ht=class extends qi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:wy++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Xf,this.updateRanges=[],this.gpuType=An,this.version=0,this._normalizationScale=e!==void 0?wu(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)zc.fromBufferAttribute(this,t),zc.applyMatrix3(e),this.setXY(t,zc.x,zc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix3(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix4(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyNormalMatrix(e),this.setXYZ(t,on.x,on.y,on.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.transformDirection(e),this.setXYZ(t,on.x,on.y,on.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Yf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Jf(e,this.array)}};var ha=class extends Ht{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var fa=class extends Ht{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var cn=class extends Ht{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ty=new _t,fo=new N,Kh=new N,ln=class{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Ty.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;fo.subVectors(e,this.center);let t=fo.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(fo,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Kh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(fo.copy(e.center).add(Kh)),this.expandByPoint(fo.copy(e.center).sub(Kh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ay=0,yi=new Ue,Yh=new sn,Yr=new N,hi=new _t,po=new _t,Ui=new N,Gc=new N,Vc=new N,En=class i extends qi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ay++}),this.uuid=Qi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Y_(e)?fa:ha)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return yi.makeRotationFromQuaternion(e),this.applyMatrix4(yi),this}rotateX(e){return yi.makeRotationX(e),this.applyMatrix4(yi),this}rotateY(e){return yi.makeRotationY(e),this.applyMatrix4(yi),this}rotateZ(e){return yi.makeRotationZ(e),this.applyMatrix4(yi),this}translate(e,t,n){return yi.makeTranslation(e,t,n),this.applyMatrix4(yi),this}scale(e,t,n){return yi.makeScale(e,t,n),this.applyMatrix4(yi),this}lookAt(e){return Yh.lookAt(e),Yh.updateMatrix(),this.applyMatrix4(Yh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Yr).negate(),this.translate(Yr.x,Yr.y,Yr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new cn(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ze("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _t);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Xe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];hi.setFromBufferAttribute(r),this.morphTargetsRelative?(Gc.addVectors(this.boundingBox.min,hi.min),Vc.addVectors(this.boundingBox.max,hi.max),this.boundingBox.expandByPoint(Gc),this.boundingBox.expandByPoint(Vc)):(this.boundingBox.expandByPoint(hi.min),this.boundingBox.expandByPoint(hi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Xe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ln);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Xe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){let n=this.boundingSphere.center;if(hi.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];po.setFromBufferAttribute(o),this.morphTargetsRelative?(Gc.addVectors(hi.min,po.min),Vc.addVectors(hi.max,po.max),hi.expandByPoint(Gc),hi.expandByPoint(Vc)):(hi.expandByPoint(po.min),hi.expandByPoint(po.max))}hi.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Ui.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Ui));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)Ui.fromBufferAttribute(o,l),c&&(Yr.fromBufferAttribute(e,l),Ui.add(Yr)),s=Math.max(s,n.distanceToSquared(Ui))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Xe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Xe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Ht(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new N,c[R]=new N;let u=new N,h=new N,f=new N,d=new Ge,m=new Ge,x=new Ge,p=new N,g=new N;function _(R,T,P){l[R]=l[T]=l[P]=1,u.fromBufferAttribute(n,R),h.fromBufferAttribute(n,T),f.fromBufferAttribute(n,P),d.fromBufferAttribute(r,R),m.fromBufferAttribute(r,T),x.fromBufferAttribute(r,P),h.sub(u),f.sub(u),m.sub(d),x.sub(d);let L=1/(m.x*x.y-x.x*m.y);isFinite(L)&&(p.copy(h).multiplyScalar(x.y).addScaledVector(f,-m.y).multiplyScalar(L),g.copy(f).multiplyScalar(m.x).addScaledVector(h,-x.x).multiplyScalar(L),o[R].add(p),o[T].add(p),o[P].add(p),c[R].add(g),c[T].add(g),c[P].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let R=0,T=v.length;R<T;++R){let P=v[R],L=P.start,D=P.count;for(let O=L,z=Math.min(e.count,L+D);O<z;O+=3)_(e.getX(O+0),e.getX(O+1),e.getX(O+2))}let y=new N,S=new N,M=new N,b=new N;function w(R){M.fromBufferAttribute(s,R),b.copy(M);let T=o[R];y.copy(T),y.sub(M.multiplyScalar(M.dot(T))).normalize(),y.lengthSq()===0&&(Math.abs(b.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(b,y).normalize()),S.crossVectors(b,T);let L=S.dot(c[R])<0?-1:1;a.setXYZW(R,y.x,y.y,y.z,L)}for(let R=0,T=n.count;R<T;++R)l[R]&&w(R);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Ht(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new N,r=new N,a=new N,o=new N,c=new N,l=new N,u=new N,h=new N;if(e)for(let f=0,d=e.count;f<d;f+=3){let m=e.getX(f+0),x=e.getX(f+1),p=e.getX(f+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,p),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(n,m),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,p),o.add(u),c.add(u),l.add(u),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ui.fromBufferAttribute(e,t),Ui.normalize(),e.setXYZ(t,Ui.x,Ui.y,Ui.z)}toNonIndexed(){function e(o,c){let l=o.array,u=o.itemSize,h=o.normalized,f=new l.constructor(c.length*u),d=0,m=0;for(let x=0,p=c.length;x<p;x++){o.isInterleavedBufferAttribute?d=c[x]*o.data.stride+o.offset:d=c[x]*u;for(let g=0;g<u;g++)f[m++]=l[d++]}return new Ht(f,u,h)}if(this.index===null)return ze("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let u=0,h=l.length;u<h;u++){let f=l[u],d=e(f,n);c.push(d)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){let d=l[h];u.push(d.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],h=r[l];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,u=a.length;l<u;l++){let h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},da=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Xf,this.updateRanges=[],this.version=0,this.uuid=Qi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Dm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Dm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Dm(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Qi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Vn=new N,pa=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?wu(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Vn.fromBufferAttribute(this,t),Vn.applyMatrix4(e),this.setXYZ(t,Vn.x,Vn.y,Vn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Vn.fromBufferAttribute(this,t),Vn.applyNormalMatrix(e),this.setXYZ(t,Vn.x,Vn.y,Vn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Vn.fromBufferAttribute(this,t),Vn.transformDirection(e),this.setXYZ(t,Vn.x,Vn.y,Vn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){wo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Ht(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){wo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Yf(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Jf(e,this.data.array)}},Jh=new N,Ey=new N,Ry=new Ze,Hn=class{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Jh.subVectors(n,t).cross(Ey.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Jh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ry.getNormalMatrix(e),s=this.coplanarPoint(Jh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Cy=0,ei=class extends qi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cy++}),this.uuid=Qi(),this.name="",this.type="Material",this.blending=wa,this.side=jn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Af,this.blendDst=Ef,this.blendEquation=Tr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ne(0,0,0),this.blendAlpha=0,this.depthFunc=ia,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zg,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ml,this.stencilZFail=ml,this.stencilZPass=ml,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){ze(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ze(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ne().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Hn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ge().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ge().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var xs=new N,Zh=new N,Hc=new N,Wc=new N,Xi=class{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=xs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xs.copy(this.origin).addScaledVector(this.direction,t),xs.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Zh.copy(e).add(t).multiplyScalar(.5),Hc.copy(t).sub(e).normalize(),Wc.copy(this.origin).sub(Zh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Hc),o=Wc.dot(this.direction),c=-Wc.dot(Hc),l=Wc.lengthSq(),u=Math.abs(1-a*a),h,f,d,m;if(u>0)if(h=a*c-o,f=a*o-c,m=r*u,h>=0)if(f>=-m)if(f<=m){let x=1/u;h*=x,f*=x,d=h*(h+a*f+2*o)+f*(a*h+f+2*c)+l}else f=r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*c)+l;else f<=-m?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l):f<=m?(h=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Zh).addScaledVector(Hc,f),d}intersectSphere(e,t){if(e.radius<0)return null;xs.subVectors(e.center,this.origin);let n=xs.dot(this.direction),s=xs.dot(xs)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),u>=0?(r=(e.min.y-f.y)*u,a=(e.max.y-f.y)*u):(r=(e.max.y-f.y)*u,a=(e.min.y-f.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,c=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,c=(e.min.z-f.z)*h),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,xs)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,u=o.z,h=e.x-a.x,f=e.y-a.y,d=e.z-a.z,m=t.x-a.x,x=t.y-a.y,p=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(c),S=Math.abs(l),M=Math.abs(u),b,w,R,T,P,L,D,O,z,J,X,B;if(y>=S&&y>=M?(R=c,L=h,z=m,B=g,c>=0?(b=l,w=u,T=f,P=d,D=x,O=p,J=_,X=v):(b=u,w=l,T=d,P=f,D=p,O=x,J=v,X=_)):S>=M?(R=l,L=f,z=x,B=_,l>=0?(b=u,w=c,T=d,P=h,D=p,O=m,J=v,X=g):(b=c,w=u,T=h,P=d,D=m,O=p,J=g,X=v)):(R=u,L=d,z=p,B=v,u>=0?(b=c,w=l,T=h,P=f,D=m,O=x,J=g,X=_):(b=l,w=c,T=f,P=h,D=x,O=m,J=_,X=g)),R===0)return null;let V=b/R,Z=w/R,re=1/R,he=T-V*L,Ae=P-Z*L,U=D-V*z,Y=O-Z*z,te=J-V*B,ue=X-Z*B,ce=te*Y-ue*U,Pe=he*ue-Ae*te,lt=U*Ae-Y*he;if(s){if(ce<0||Pe<0||lt<0)return null}else if((ce<0||Pe<0||lt<0)&&(ce>0||Pe>0||lt>0))return null;let we=ce+Pe+lt;if(we===0)return null;let Qe=re*(ce*L+Pe*z+lt*B);return(we>0?Qe<0:Qe>0)?null:this.at(Qe/we,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},qn=class extends ei{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Li,this.combine=Rf,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Nm=new Ue,pr=new Xi,qc=new ln,Fm=new N,Xc=new N,jc=new N,Kc=new N,Om=new N,km=new N,Um=new N,Yc=new Ge,Jc=new Ge,Zc=new Ge,$h=new ft,$c=new ft,Bm=new N,Qc=new N,Ct=class extends sn{constructor(e=new En,t=new qn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let c=this.morphTargetInfluences;if(a&&c){$c.setScalar(0);for(let l=0,u=a.length;l<u;l++){let h=c[l];h!==0&&($h.fromBufferAttribute(a[l],t),o?$c.addScaledVector($h,h):$c.addScaledVector($h.sub(n),h))}n.add($c)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),qc.copy(n.boundingSphere),qc.applyMatrix4(r),pr.copy(e.ray).recast(e.near),!(qc.containsPoint(pr.origin)===!1&&(pr.intersectSphere(qc,Fm)===null||pr.origin.distanceToSquared(Fm)>(e.far-e.near)**2))&&(Nm.copy(r).invert(),pr.copy(e.ray).applyMatrix4(Nm),!(n.boundingBox!==null&&pr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,pr)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,x=f.length;m<x;m++){let p=f[m],g=a[p.materialIndex],_=Math.max(p.start,d.start),v=Math.min(o.count,Math.min(p.start+p.count,d.start+d.count));for(let y=_,S=v;y<S;y+=3){let M=o.getX(y),b=o.getX(y+1),w=o.getX(y+2);s=el(this,g,e,n,l,u,h,M,b,w),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let p=m,g=x;p<g;p+=3){let _=o.getX(p),v=o.getX(p+1),y=o.getX(p+2);s=el(this,a,e,n,l,u,h,_,v,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let m=0,x=f.length;m<x;m++){let p=f[m],g=a[p.materialIndex],_=Math.max(p.start,d.start),v=Math.min(c.count,Math.min(p.start+p.count,d.start+d.count));for(let y=_,S=v;y<S;y+=3){let M=y,b=y+1,w=y+2;s=el(this,g,e,n,l,u,h,M,b,w),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let p=m,g=x;p<g;p+=3){let _=p,v=p+1,y=p+2;s=el(this,a,e,n,l,u,h,_,v,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function Py(i,e,t,n,s,r,a,o){let c;if(e.side===pn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===jn,o),c===null)return null;Qc.copy(o),Qc.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Qc);return l<t.near||l>t.far?null:{distance:l,point:Qc.clone(),object:i}}function el(i,e,t,n,s,r,a,o,c,l){i.getVertexAttribute("position",o,Xc),i.getVertexAttribute("position",c,jc),i.getVertexAttribute("position",l,Kc);let u=Py(i,e,t,n,Xc,jc,Kc,Bm);if(u){let h=new N;pi.getBarycoord(Bm,Xc,jc,Kc,h),s&&(i.getVertexAttribute("uv",o,Yc),i.getVertexAttribute("uv",c,Jc),i.getVertexAttribute("uv",l,Zc),u.uv=new Ge().addScaledVector(Yc,h.x).addScaledVector(Jc,h.y).addScaledVector(Zc,h.z)),r&&(i.getVertexAttribute("uv1",o,Yc),i.getVertexAttribute("uv1",c,Jc),i.getVertexAttribute("uv1",l,Zc),u.uv1=new Ge().addScaledVector(Yc,h.x).addScaledVector(Jc,h.y).addScaledVector(Zc,h.z)),a&&(i.getVertexAttribute("normal",o,Om),i.getVertexAttribute("normal",c,km),i.getVertexAttribute("normal",l,Um),u.normal=new N().addScaledVector(Om,h.x).addScaledVector(km,h.y).addScaledVector(Um,h.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new N,materialIndex:0};pi.getNormal(Xc,jc,Kc,f.normal),u.face=f,u.barycoord=h}return u}var mo=new ft,zm=new ft,Gm=new ft,Vm=new ft,go=new ft,tl=new N,Qh=new ln,Hm=new Ue,ef=new Xi,Ao=class extends Ct{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=cf,this.bindMatrix=new Ue,this.bindMatrixInverse=new Ue,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new _t),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,tl),this.boundingBox.expandByPoint(tl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ln),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,tl),this.boundingSphere.expandByPoint(tl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Qh.copy(this.boundingSphere),Qh.applyMatrix4(s),e.ray.intersectsSphere(Qh)!==!1&&(Hm.copy(s).invert(),ef.copy(e.ray).applyMatrix4(Hm),!(this.boundingBox!==null&&ef.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,ef)))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e==="position"?this.applyBoneTransform(t,n):(e==="normal"||e==="tangent")&&(go.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,go),n.x=go.x,n.y=go.y,n.z=go.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new ft,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===cf?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===kg?this.bindMatrixInverse.copy(this.bindMatrix).invert():ze("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;zm.fromBufferAttribute(s.attributes.skinIndex,e),Gm.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(mo.copy(t),t.set(0,0,0,0)):(mo.set(t.x,t.y,t.z,1),t.set(0,0,0)),mo.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Gm.getComponent(r);if(a!==0){let o=zm.getComponent(r);Vm.copy(mo).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),t.addScaledVector(Vm,a)}}return t.isVector4&&(t.w=mo.w),t.applyMatrix4(this.bindMatrixInverse)}},ma=class extends sn{constructor(){super(),this.isBone=!0,this.type="Bone"}},vs=class extends dn{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Gt,u=Gt,h,f){super(null,a,o,c,l,u,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Wm=new Ue,Iy=new Ue,Eo=class i{constructor(e=[],t=[]){this.uuid=Qi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){ze("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Ue)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Ue;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:Iy;Wm.multiplyMatrices(o,t[r]),Wm.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new vs(t,e,e,Qn,An);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(ze("Skeleton: No bone found with UUID:",r),a=new ma),this.bones.push(a),this.boneInverses.push(new Ue().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},Ss=class extends Ht{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Jr=new Ue,qm=new Ue,nl=[],Xm=new _t,Ly=new Ue,bo=new Ct,xo=new ln,Ro=class extends Ct{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ss(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Ly)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new _t),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Jr),Xm.copy(e.boundingBox).applyMatrix4(Jr),this.boundingBox.union(Xm)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ln),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Jr),xo.copy(e.boundingSphere).applyMatrix4(Jr),this.boundingSphere.union(xo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(bo.geometry=this.geometry,bo.material=this.material,bo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),xo.copy(this.boundingSphere),xo.applyMatrix4(n),e.ray.intersectsSphere(xo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Jr),qm.multiplyMatrices(n,Jr),bo.matrixWorld=qm,bo.raycast(e,nl);for(let a=0,o=nl.length;a<o;a++){let c=nl[a];c.instanceId=r,c.object=this,t.push(c)}nl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ss(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new vs(new Float32Array(s*this.count),s,this.count,Hl,An));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},mr=new ln,Dy=new Ge(.5,.5),il=new N,Ms=class{constructor(e=new Hn,t=new Hn,n=new Hn,s=new Hn,r=new Hn,a=new Hn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Si,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],h=r[5],f=r[6],d=r[7],m=r[8],x=r[9],p=r[10],g=r[11],_=r[12],v=r[13],y=r[14],S=r[15];if(s[0].setComponents(l-a,d-u,g-m,S-_).normalize(),s[1].setComponents(l+a,d+u,g+m,S+_).normalize(),s[2].setComponents(l+o,d+h,g+x,S+v).normalize(),s[3].setComponents(l-o,d-h,g-x,S-v).normalize(),n)s[4].setComponents(c,f,p,y).normalize(),s[5].setComponents(l-c,d-f,g-p,S-y).normalize();else if(s[4].setComponents(l-c,d-f,g-p,S-y).normalize(),t===Si)s[5].setComponents(l+c,d+f,g+p,S+y).normalize();else if(t===ra)s[5].setComponents(c,f,p,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),mr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),mr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(mr)}intersectsSprite(e){mr.center.set(0,0,0);let t=Dy.distanceTo(e.center);return mr.radius=.7071067811865476+t,mr.applyMatrix4(e.matrixWorld),this.intersectsSphere(mr)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(il.x=s.normal.x>0?e.max.x:e.min.x,il.y=s.normal.y>0?e.max.y:e.min.y,il.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(il)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},jm=new Ue,Co=class i{constructor(){this.coordinateSystem=Si,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];jm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ms),n[s].setFromProjectionMatrix(jm,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Ms),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};function Ny(i,e){return i-e}function Fy(i,e){return i.z-e.z}function Oy(i,e){return e.z-i.z}var df=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,n,s){let r=this.pool,a=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let o=r[this.index];a.push(o),this.index++,o.start=e,o.count=t,o.z=n,o.index=s}reset(){this.list.length=0,this.index=0}},Zn=new Ue,ky=new Ne(1,1,1),Uy=new Ms,By=new Co,sl=new _t,Bi=new ln,tf=new N,Km=new N,Ym=new N,zy=new N,nf=new df,Dn=new Ct,rl=[];function Gy(i,e,t=0){let n=e.itemSize;if(i.isInterleavedBufferAttribute||i.array.constructor!==e.array.constructor){let s=i.count;for(let r=0;r<s;r++)for(let a=0;a<n;a++)e.setComponent(r+t,a,i.getComponent(r,a))}else e.array.set(i.array,t*n);e.needsUpdate=!0}function zi(i,e){if(i.constructor!==e.constructor){let t=Math.min(i.length,e.length);for(let n=0;n<t;n++)e[n]=i[n]}else{let t=Math.min(i.length,e.length);e.set(new i.constructor(i.buffer,0,t))}}var Po=class extends Ct{constructor(e,t,n=t*2,s){super(new En,s),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._mergedDrawCounts=new Int32Array(e),this._mergedDrawStarts=new Int32Array(e),this._mergedDrawInstanceCounts=new Int32Array(e),this._mergedDrawCount=0,this._matricesTexture=null,this._colorsTexture=null,this._indirectTexture=this._createIndirectTexture(),this._indirectTextures=[],this._previousMatricesTexture=null,this._initMatricesTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_getIndirectTexture(e){if(e===0)return this._indirectTexture;let t=this._indirectTextures,n=t[e-1];return n===void 0&&(n=this._createIndirectTexture(),t[e-1]=n),n}_createIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Uint32Array(e*e);return new vs(t,e,e,Xo,wi)}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4),n=new vs(t,e,e,Qn,An);this._matricesTexture=n}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Float32Array(e*e*4).fill(1),n=new vs(t,e,e,Qn,An);n.colorSpace=rt.workingColorSpace,this._colorsTexture=n}_initializeGeometry(e){let t=this.geometry,n=this._maxVertexCount,s=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in e.attributes){let a=e.getAttribute(r),{array:o,itemSize:c,normalized:l}=a,u=new o.constructor(n*c),h=new Ht(u,c,l);t.setAttribute(r,h)}if(e.getIndex()!==null){let r=n>65535?new Uint32Array(s):new Uint16Array(s);t.setIndex(new Ht(r,1))}this._geometryInitialized=!0}}_validateGeometry(e){let t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in t.attributes){if(!e.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let s=e.getAttribute(n),r=t.getAttribute(n);if(s.itemSize!==r.itemSize||s.normalized!==r.normalized)throw new Error(`THREE.BatchedMesh: Added geometry attribute "${n}" has an inconsistent itemSize or normalized value.`)}}validateInstanceId(e){let t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){let t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _t);let e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let n=0,s=t.length;n<s;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,Zn),this.getBoundingBoxAt(r,sl).applyMatrix4(Zn),e.union(sl)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ln);let e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let n=0,s=t.length;n<s;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,Zn),this.getBoundingSphereAt(r,Bi).applyMatrix4(Zn),e.union(Bi)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:e},s=null;this._availableInstanceIds.length>0?(s=_m(this._availableInstanceIds),this._instanceInfo[s]=n):(s=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;Zn.identity().toArray(r.image.data,s*16),r.needsUpdate=!0;let a=this._colorsTexture;return a&&(ky.toArray(a.image.data,s*4),a.needsUpdate=!0),this._visibilityChanged=!0,s}addGeometry(e,t=-1,n=-1){this._initializeGeometry(e),this._validateGeometry(e);let s={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;s.vertexStart=this._nextVertexStart,s.reservedVertexCount=t===-1?e.getAttribute("position").count:t;let a=e.getIndex();if(a!==null&&(s.indexStart=this._nextIndexStart,s.reservedIndexCount=n===-1?a.count:n),s.indexStart!==-1&&s.indexStart+s.reservedIndexCount>this._maxIndexCount||s.vertexStart+s.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let c;return this._availableGeometryIds.length>0?(c=_m(this._availableGeometryIds),r[c]=s):(c=this._geometryCount,this._geometryCount++,r.push(s)),this.setGeometryAt(c,e),this._nextIndexStart=s.indexStart+s.reservedIndexCount,this._nextVertexStart=s.vertexStart+s.reservedVertexCount,c}setGeometryAt(e,t){if(e>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(t);let n=this.geometry,s=n.getIndex()!==null,r=n.getIndex(),a=t.getIndex(),o=this._geometryInfo[e];if(s&&a.count>o.reservedIndexCount||t.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let c=o.vertexStart,l=o.reservedVertexCount;o.vertexCount=t.getAttribute("position").count;for(let u in n.attributes){let h=t.getAttribute(u),f=n.getAttribute(u);Gy(h,f,c);let d=h.itemSize;for(let m=h.count,x=l;m<x;m++){let p=c+m;for(let g=0;g<d;g++)f.setComponent(p,g,0)}f.needsUpdate=!0,f.addUpdateRange(c*d,l*d)}if(s){let u=o.indexStart,h=o.reservedIndexCount;o.indexCount=t.getIndex().count;for(let f=0;f<a.count;f++)r.setX(u+f,c+a.getX(f));for(let f=a.count,d=h;f<d;f++)r.setX(u+f,c);r.needsUpdate=!0,r.addUpdateRange(u,o.reservedIndexCount)}return o.start=s?o.indexStart:o.vertexStart,o.count=s?o.indexCount:o.vertexCount,o.boundingBox=null,t.boundingBox!==null&&(o.boundingBox=t.boundingBox.clone()),o.boundingSphere=null,t.boundingSphere!==null&&(o.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){let t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;let n=this._instanceInfo;for(let s=0,r=n.length;s<r;s++)n[s].active&&n[s].geometryIndex===e&&this.deleteInstance(s);return t[e].active=!1,xm(this._availableGeometryIds,e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,xm(this._availableInstanceIds,e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0,n=this._geometryInfo,s=n.map((a,o)=>o).sort((a,o)=>n[a].vertexStart-n[o].vertexStart),r=this.geometry;for(let a=0,o=n.length;a<o;a++){let c=s[a],l=n[c];if(l.active!==!1){if(r.index!==null){if(l.indexStart!==t){let{indexStart:u,vertexStart:h,reservedIndexCount:f}=l,d=r.index,m=d.array,x=e-h;for(let p=u;p<u+f;p++)m[p]=m[p]+x;d.array.copyWithin(t,u,u+f),d.addUpdateRange(t,f),d.needsUpdate=!0,l.indexStart=t}t+=l.reservedIndexCount}if(l.vertexStart!==e){let{vertexStart:u,reservedVertexCount:h}=l,f=r.attributes;for(let d in f){let m=f[d],{array:x,itemSize:p}=m;x.copyWithin(e*p,u*p,(u+h)*p),m.addUpdateRange(e*p,h*p),m.needsUpdate=!0}l.vertexStart=e}e+=l.reservedVertexCount,l.start=r.index?l.indexStart:l.vertexStart}}return this._nextIndexStart=t,this._nextVertexStart=e,this._visibilityChanged=!0,this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[e];if(s.boundingBox===null){let r=new _t,a=n.index,o=n.attributes.position;for(let c=s.start,l=s.start+s.count;c<l;c++){let u=c;a&&(u=a.getX(u)),r.expandByPoint(tf.fromBufferAttribute(o,u))}s.boundingBox=r}return t.copy(s.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[e];if(s.boundingSphere===null){let r=new ln;this.getBoundingBoxAt(e,sl),sl.getCenter(r.center);let a=n.index,o=n.attributes.position,c=0;for(let l=s.start,u=s.start+s.count;l<u;l++){let h=l;a&&(h=a.getX(h)),tf.fromBufferAttribute(o,h),c=Math.max(c,r.center.distanceToSquared(tf))}r.radius=Math.sqrt(c),s.boundingSphere=r}return t.copy(s.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);let n=this._matricesTexture,s=this._matricesTexture.image.data;return t.toArray(s,e*16),n.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null?t.isVector4?t.set(1,1,1,1):t.setRGB(1,1,1):t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t?this:(this._instanceInfo[e].visible=t,this._visibilityChanged=!0,this)}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this._visibilityChanged=!0,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);let n=this._geometryInfo[e];return t.vertexStart=n.vertexStart,t.vertexCount=n.vertexCount,t.reservedVertexCount=n.reservedVertexCount,t.indexStart=n.indexStart,t.indexCount=n.indexCount,t.reservedIndexCount=n.reservedIndexCount,t.start=n.start,t.count=n.count,t}setInstanceCount(e){let t=this._availableInstanceIds,n=this._instanceInfo;for(t.sort(Ny);t[t.length-1]===n.length-1;)n.pop(),t.pop();if(e<n.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);let s=new Int32Array(e),r=new Int32Array(e);zi(this._multiDrawCounts,s),zi(this._multiDrawStarts,r),this._multiDrawCounts=s,this._multiDrawStarts=r;let a=new Int32Array(e),o=new Int32Array(e),c=new Int32Array(e);zi(this._mergedDrawCounts,a),zi(this._mergedDrawStarts,o),zi(this._mergedDrawInstanceCounts,c),this._mergedDrawCounts=a,this._mergedDrawStarts=o,this._mergedDrawInstanceCounts=c,this._maxInstanceCount=e;let l=this._indirectTexture,u=this._matricesTexture,h=this._colorsTexture;l.dispose(),this._indirectTexture=this._createIndirectTexture(),zi(l.image.data,this._indirectTexture.image.data),this._disposeIndirectTextures(),u.dispose(),this._initMatricesTexture(),zi(u.image.data,this._matricesTexture.image.data),h&&(h.dispose(),this._initColorsTexture(),zi(h.image.data,this._colorsTexture.image.data)),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}setGeometrySize(e,t){let n=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...n.map(o=>o.vertexStart+o.reservedVertexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(c=>c.indexStart+c.reservedIndexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new En,this._initializeGeometry(r));let a=this.geometry;r.index&&zi(r.index.array,a.index.array);for(let o in r.attributes)zi(r.attributes[o].array,a.attributes[o].array);this._visibilityChanged=!0}raycast(e,t){let n=this._instanceInfo,s=this._geometryInfo,r=this.matrixWorld,a=this.geometry;if(this.boundingSphere===null&&this.computeBoundingSphere(),Bi.copy(this.boundingSphere),Bi.applyMatrix4(r),e.ray.intersectsSphere(Bi)!==!1){Dn.material=this.material,Dn.geometry.index=a.index,Dn.geometry.attributes=a.attributes,Dn.geometry.boundingBox===null&&(Dn.geometry.boundingBox=new _t),Dn.geometry.boundingSphere===null&&(Dn.geometry.boundingSphere=new ln);for(let o=0,c=n.length;o<c;o++){if(!n[o].visible||!n[o].active)continue;let l=n[o].geometryIndex,u=s[l];Dn.geometry.setDrawRange(u.start,u.count),this.getMatrixAt(o,Dn.matrixWorld).premultiply(r),this.getBoundingBoxAt(l,Dn.geometry.boundingBox),this.getBoundingSphereAt(l,Dn.geometry.boundingSphere),Dn.raycast(e,rl);for(let h=0,f=rl.length;h<f;h++){let d=rl[h];d.object=this,d.batchId=o,t.push(d)}rl.length=0}Dn.material=null,Dn.geometry.index=null,Dn.geometry.attributes={},Dn.geometry.setDrawRange(0,1/0)}}copy(e,t){return super.copy(e,t),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this.customSort=e.customSort,this._geometryInfo=e._geometryInfo.map(n=>({...n,boundingBox:n.boundingBox!==null?n.boundingBox.clone():null,boundingSphere:n.boundingSphere!==null?n.boundingSphere.clone():null})),this._instanceInfo=e._instanceInfo.map(n=>({...n})),this._availableInstanceIds=e._availableInstanceIds.slice(),this._availableGeometryIds=e._availableGeometryIds.slice(),this._nextIndexStart=e._nextIndexStart,this._nextVertexStart=e._nextVertexStart,this._geometryCount=e._geometryCount,this._visibilityChanged=!0,this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._multiDrawBytesPerElement=e._multiDrawBytesPerElement,this._mergedDrawCounts=e._mergedDrawCounts.slice(),this._mergedDrawStarts=e._mergedDrawStarts.slice(),this._mergedDrawInstanceCounts=e._mergedDrawInstanceCounts.slice(),this._multiDrawCount=e._multiDrawCount,this._mergedDrawCount=e._mergedDrawCount,this._indirectTexture=e._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),e._colorsTexture!==null?(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()):this._colorsTexture=null,this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null),this._disposeIndirectTextures()}_disposeIndirectTextures(){for(let e of this._indirectTextures)e!==void 0&&e.dispose();this._indirectTextures=[]}_updateDrawParameters(e,t,n,s="multiDraw",r=this._indirectTexture){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=t.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,c=1;n.wireframe&&(c=2,o=t.attributes.position.count>65535?4:2);let l=this._instanceInfo,u=this._multiDrawStarts,h=this._multiDrawCounts,f=this._mergedDrawStarts,d=this._mergedDrawCounts,m=this._mergedDrawInstanceCounts,x=this._geometryInfo,p=this.perObjectFrustumCulled,g=r.image.data,_=e.isArrayCamera?By:Uy;p&&(e.isArrayCamera?_.setFromArrayCamera(e):(Zn.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse).multiply(this.matrixWorld),_.setFromProjectionMatrix(Zn,e.coordinateSystem,e.reversedDepth)));let v=0,y=0;if(this.sortObjects){Zn.copy(this.matrixWorld).invert(),Km.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Zn),Ym.set(0,0,-1).transformDirection(e.matrixWorld).transformDirection(Zn);for(let b=0,w=l.length;b<w;b++)if(l[b].visible&&l[b].active){let R=l[b].geometryIndex;this.getMatrixAt(b,Zn),this.getBoundingSphereAt(R,Bi).applyMatrix4(Zn);let T=!1;if(p&&(T=!_.intersectsSphere(Bi)),!T){let P=x[R],L=zy.subVectors(Bi.center,Km).dot(Ym);nf.push(P.start,P.count,L,b)}}let S=nf.list,M=this.customSort;M===null?S.sort(n.transparent?Oy:Fy):M.call(this,S,e);for(let b=0,w=S.length;b<w;b++){let R=S[b],T=R.start*o*c,P=R.count*c;s==="merged"?y>0&&f[y-1]===T&&d[y-1]===P?m[y-1]++:(f[y]=T,d[y]=P,m[y]=1,y++):(u[v]=T,h[v]=P),g[v]=R.index,v++}nf.reset()}else for(let S=0,M=l.length;S<M;S++)if(l[S].visible&&l[S].active){let b=l[S].geometryIndex,w=!1;if(p&&(this.getMatrixAt(S,Zn),this.getBoundingSphereAt(b,Bi).applyMatrix4(Zn),w=!_.intersectsSphere(Bi)),!w){let R=x[b],T=R.start*o*c,P=R.count*c;s==="merged"?y>0&&f[y-1]===T&&d[y-1]===P?m[y-1]++:(f[y]=T,d[y]=P,m[y]=1,y++):(u[v]=T,h[v]=P),g[v]=S,v++}}r.needsUpdate=!0,this._multiDrawCount=v,this._mergedDrawCount=y,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeRender(e,t,n,s,r){e.isWebGPURenderer===!0?(this._visibilityChanged||this.perObjectFrustumCulled||this.sortObjects)&&(this._indirectTexture.needsUpdate=!0):this._updateDrawParameters(n,s,r)}onBeforeShadow(e,t,n,s,r,a){e.isWebGPURenderer!==!0&&this._updateDrawParameters(s,r,a)}},ga=class extends ei{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ne(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Al=new N,El=new N,Jm=new Ue,_o=new Xi,al=new ln,sf=new N,Zm=new N,ji=class extends sn{constructor(e=new En,t=new ga){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Al.fromBufferAttribute(t,s-1),El.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Al.distanceTo(El);e.setAttribute("lineDistance",new cn(n,1))}else ze("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),al.copy(n.boundingSphere),al.applyMatrix4(s),al.radius+=r,e.ray.intersectsSphere(al)===!1)return;Jm.copy(s).invert(),_o.copy(e.ray).applyMatrix4(Jm);let o=r/s.getMaxScaleOnAxis(),c=o*o,l=this.isLineSegments?2:1,u=n.index,f=n.attributes.position;if(u!==null){let d=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let x=d,p=m-1;x<p;x+=l){let g=u.getX(x),_=u.getX(x+1),v=ol(this,e,_o,c,g,_,x);v&&t.push(v)}if(this.isLineLoop){let x=u.getX(m-1),p=u.getX(d),g=ol(this,e,_o,c,x,p,m-1);g&&t.push(g)}}else{let d=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let x=d,p=m-1;x<p;x+=l){let g=ol(this,e,_o,c,x,x+1,x);g&&t.push(g)}if(this.isLineLoop){let x=ol(this,e,_o,c,m-1,d,m-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function ol(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(Al.fromBufferAttribute(o,s),El.fromBufferAttribute(o,r),t.distanceSqToSegment(Al,El,sf,Zm)>n)return;sf.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(sf);if(!(l<e.near||l>e.far))return{distance:l,point:Zm.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var $m=new N,Qm=new N,Xs=class extends ji{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)$m.fromBufferAttribute(t,s),Qm.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+$m.distanceTo(Qm);e.setAttribute("lineDistance",new cn(n,1))}else ze("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},js=class extends ji{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},ba=class extends ei{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ne(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},eg=new Ue,pf=new Xi,cl=new ln,ll=new N,Ks=class extends sn{constructor(e=new En,t=new ba){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),cl.copy(n.boundingSphere),cl.applyMatrix4(s),cl.radius+=r,e.ray.intersectsSphere(cl)===!1)return;eg.copy(s).invert(),pf.copy(e.ray).applyMatrix4(eg);let o=r/s.getMaxScaleOnAxis(),c=o*o,l=n.index,h=n.attributes.position;if(l!==null){let f=Math.max(0,a.start),d=Math.min(l.count,a.start+a.count);for(let m=f,x=d;m<x;m++){let p=l.getX(m);ll.fromBufferAttribute(h,p),tg(ll,p,c,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(h.count,a.start+a.count);for(let m=f,x=d;m<x;m++)ll.fromBufferAttribute(h,m),tg(ll,m,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function tg(i,e,t,n,s,r,a){let o=pf.distanceSqToPoint(i);if(o<t){let c=new N;pf.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Io=class extends dn{constructor(e=[],t=Ds,n,s,r,a,o,c,l,u){super(e,t,n,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ws=class extends dn{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ts=class extends dn{constructor(e,t,n=wi,s,r,a,o=Gt,c=Gt,l,u=Wi,h=1){if(u!==Wi&&u!==$i)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:h};super(f,s,r,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ca(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Lo=class extends Ts{constructor(e,t=wi,n=Ds,s,r,a=Gt,o=Gt,c,l=Wi){let u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,n,s,r,a,o,c,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Do=class extends dn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},xa=class i extends En{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],u=[],h=[],f=0,d=0;m("z","y","x",-1,-1,n,t,e,a,r,0),m("z","y","x",1,-1,n,t,-e,a,r,1),m("x","z","y",1,1,e,n,t,s,a,2),m("x","z","y",1,-1,e,n,-t,s,a,3),m("x","y","z",1,-1,e,t,n,s,r,4),m("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new cn(l,3)),this.setAttribute("normal",new cn(u,3)),this.setAttribute("uv",new cn(h,2));function m(x,p,g,_,v,y,S,M,b,w,R){let T=y/b,P=S/w,L=y/2,D=S/2,O=M/2,z=b+1,J=w+1,X=0,B=0,V=new N;for(let Z=0;Z<J;Z++){let re=Z*P-D;for(let he=0;he<z;he++){let Ae=he*T-L;V[x]=Ae*_,V[p]=re*v,V[g]=O,l.push(V.x,V.y,V.z),V[x]=0,V[p]=0,V[g]=M>0?1:-1,u.push(V.x,V.y,V.z),h.push(he/b),h.push(1-Z/w),X+=1}}for(let Z=0;Z<w;Z++)for(let re=0;re<b;re++){let he=f+re+z*Z,Ae=f+re+z*(Z+1),U=f+(re+1)+z*(Z+1),Y=f+(re+1)+z*Z;c.push(he,Ae,Y),c.push(Ae,U,Y),B+=6}o.addGroup(d,B,R),d+=B,f+=X}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var As=class i extends En{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,u=c+1,h=e/o,f=t/c,d=[],m=[],x=[],p=[];for(let g=0;g<u;g++){let _=g*f-a;for(let v=0;v<l;v++){let y=v*h-r;m.push(y,-_,0),x.push(0,0,1),p.push(v/o),p.push(1-g/c)}}for(let g=0;g<c;g++)for(let _=0;_<o;_++){let v=_+l*g,y=_+l*(g+1),S=_+1+l*(g+1),M=_+1+l*g;d.push(v,y,M),d.push(y,S,M)}this.setIndex(d),this.setAttribute("position",new cn(m,3)),this.setAttribute("normal",new cn(x,3)),this.setAttribute("uv",new cn(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var No=class i extends En{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,u=[],h=new N,f=new N,d=[],m=[],x=[],p=[];for(let g=0;g<=n;g++){let _=[],v=g/n,y=a+v*o,S=e*Math.cos(y),M=Math.sqrt(e*e-S*S),b=0;g===0&&a===0?b=.5/t:g===n&&c===Math.PI&&(b=-.5/t);for(let w=0;w<=t;w++){let R=w/t,T=s+R*r;h.x=-M*Math.cos(T),h.y=S,h.z=M*Math.sin(T),m.push(h.x,h.y,h.z),f.copy(h).normalize(),x.push(f.x,f.y,f.z),p.push(R+b,1-v),_.push(l++)}u.push(_)}for(let g=0;g<n;g++)for(let _=0;_<t;_++){let v=u[g][_+1],y=u[g][_],S=u[g+1][_],M=u[g+1][_+1];(g!==0||a>0)&&d.push(v,y,M),(g!==n-1||c<Math.PI)&&d.push(y,S,M)}this.setIndex(d),this.setAttribute("position",new cn(m,3)),this.setAttribute("normal",new cn(x,3)),this.setAttribute("uv",new cn(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function Er(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(ng(s))s.isRenderTargetTexture?(ze("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(ng(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Fn(i){let e={};for(let t=0;t<i.length;t++){let n=Er(i[t]);for(let s in n)e[s]=n[s]}return e}function ng(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Vy(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Zf(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:rt.workingColorSpace}var Zg={clone:Er,merge:Fn},Hy=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Wy=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ki=class extends ei{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Hy,this.fragmentShader=Wy,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Er(e.uniforms),this.uniformsGroups=Vy(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ne().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ge().fromArray(s.value);break;case"v3":this.uniforms[n].value=new N().fromArray(s.value);break;case"v4":this.uniforms[n].value=new ft().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Ze().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Ue().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Rl=class extends Ki{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},yr=class extends ei{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ne(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ne(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Su,this.normalScale=new Ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Li,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},un=class extends yr{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ge(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Ne(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ne(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ne(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return $e(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Mi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Mi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Cl=class extends ei{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Bg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Pl=class extends ei{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function qs(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function yo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function qy(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function ig(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let c=0;c!==e;++c)s[a++]=i[o+c]}return s}function Xy(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var Yi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Il=class extends Yi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:uf,endingEnd:uf}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case hf:r=e,o=2*t-n;break;case ff:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case hf:a=e,c=2*n-t;break;case ff:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,u=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(n-t)/(s-t),x=m*m,p=x*m,g=-f*p+2*f*x-f*m,_=(1+f)*p+(-1.5-2*f)*x+(-.5+f)*m+1,v=(-1-d)*p+(1.5+d)*x+.5*m,y=d*p-d*x;for(let S=0;S!==o;++S)r[S]=g*a[u+S]+_*a[l+S]+v*a[c+S]+y*a[h+S];return r}},Ll=class extends Yi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=(n-t)/(s-t),h=1-u;for(let f=0;f!==o;++f)r[f]=a[l+f]*h+a[c+f]*u;return r}},Dl=class extends Yi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Nl=class extends Yi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=this.inTangents,h=this.outTangents;if(!u||!h){let m=(n-t)/(s-t),x=1-m;for(let p=0;p!==o;++p)r[p]=a[l+p]*x+a[c+p]*m;return r}let f=o*2,d=e-1;for(let m=0;m!==o;++m){let x=a[l+m],p=a[c+m],g=d*f+m*2,_=h[g],v=h[g+1],y=e*f+m*2,S=u[y],M=u[y+1],b=Ky(n,t,_,S,s);r[m]=$g(b,x,v,M,p)}return r}};function $g(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function jy(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Ky(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=$g(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=jy(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var ti=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=qs(t,this.TimeBufferType),this.values=qs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:qs(e.times,Array),values:qs(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),yo(e.settings)&&(n.settings={inTangents:qs(e.settings.inTangents,Array),outTangents:qs(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Dl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ll(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Il(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Nl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case gr:t=this.InterpolantFactoryMethodDiscrete;break;case br:t=this.InterpolantFactoryMethodLinear;break;case pl:t=this.InterpolantFactoryMethodSmooth;break;case lf:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ze("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return gr;case this.InterpolantFactoryMethodLinear:return br;case this.InterpolantFactoryMethodSmooth:return pl;case this.InterpolantFactoryMethodBezier:return lf}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;yo(this.settings)&&(sg(this.settings.inTangents,e),sg(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;yo(this.settings)&&(rg(this.settings.inTangents,e),rg(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Xe("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Xe("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Xe("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){Xe("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Z_(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Xe("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===pl,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],u=e[o+1];if(l!==u&&(o!==1||l!==e[0]))if(s)c=!0;else{let h=o*n,f=h-n,d=h+n;for(let m=0;m!==n;++m){let x=t[h+m];if(x!==t[f+m]||x!==t[d+m]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let h=o*n,f=a*n;for(let d=0;d!==n;++d)t[f+d]=t[h+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,yo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function sg(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function rg(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}ti.prototype.ValueTypeName="";ti.prototype.TimeBufferType=Float32Array;ti.prototype.ValueBufferType=Float32Array;ti.prototype.DefaultInterpolation=br;var Es=class extends ti{constructor(e,t,n){super(e,t,n)}};Es.prototype.ValueTypeName="bool";Es.prototype.ValueBufferType=Array;Es.prototype.DefaultInterpolation=gr;Es.prototype.InterpolantFactoryMethodLinear=void 0;Es.prototype.InterpolantFactoryMethodSmooth=void 0;var Fo=class extends ti{constructor(e,t,n,s){super(e,t,n,s)}};Fo.prototype.ValueTypeName="color";var Rs=class extends ti{constructor(e,t,n,s){super(e,t,n,s)}};Rs.prototype.ValueTypeName="number";var Fl=class extends Yi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let u=l+o;l!==u;l+=4)fi.slerpFlat(r,0,a,l-o,a,l,c);return r}},Cs=class extends ti{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Fl(this.times,this.values,this.getValueSize(),e)}};Cs.prototype.ValueTypeName="quaternion";Cs.prototype.InterpolantFactoryMethodSmooth=void 0;var Ps=class extends ti{constructor(e,t,n){super(e,t,n)}};Ps.prototype.ValueTypeName="string";Ps.prototype.ValueBufferType=Array;Ps.prototype.DefaultInterpolation=gr;Ps.prototype.InterpolantFactoryMethodLinear=void 0;Ps.prototype.InterpolantFactoryMethodSmooth=void 0;var Ys=class extends ti{constructor(e,t,n,s){super(e,t,n,s)}};Ys.prototype.ValueTypeName="vector";var Oo=class{constructor(e="",t=-1,n=[],s=Ug){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Qi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(Jy(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(ti.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let c=[],l=[];c.push((o+r-1)%r,o,(o+1)%r),l.push(0,1,0);let u=qy(c);c=ig(c,1,u),l=ig(l,1,u),!s&&c[0]===0&&(c.push(r),l.push(l[0])),a.push(new Rs(".morphTargetInfluences["+t[o].name+"]",c,l).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let l=e[o],u=l.name.match(r);if(u&&u.length>1){let h=u[1],f=s[h];f||(s[h]=f=[]),f.push(l)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Yy(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Rs;case"vector":case"vector2":case"vector3":case"vector4":return Ys;case"color":return Fo;case"quaternion":return Cs;case"bool":case"boolean":return Es;case"string":return Ps}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Jy(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Yy(i.type);if(i.times===void 0){let n=[],s=[];Xy(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),yo(i.settings)&&(t.settings={inTangents:qs(i.settings.inTangents,Float32Array),outTangents:qs(i.settings.outTangents,Float32Array)}),t}var Vi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(ag(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!ag(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function ag(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Ol=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=l.length;h<f;h+=2){let d=l[h],m=l[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Qg=new Ol,Ji=class{constructor(e){this.manager=e!==void 0?e:Qg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Ji.DEFAULT_MATERIAL_NAME="__DEFAULT";var _s={},mf=class extends Error{constructor(e,t){super(e),this.response=t}},_a=class extends Ji{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Vi.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(_s[e]!==void 0){_s[e].push({onLoad:t,onProgress:n,onError:s});return}_s[e]=[],_s[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,c=this.responseType;fetch(a).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&ze("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let u=_s[e],h=l.body.getReader(),f=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=f?parseInt(f):0,m=d!==0,x=0,p=new ReadableStream({start(g){_();function _(){h.read().then(({done:v,value:y})=>{if(v)g.close();else{x+=y.byteLength;let S=new ProgressEvent("progress",{lengthComputable:m,loaded:x,total:d});for(let M=0,b=u.length;M<b;M++){let w=u[M];w.onProgress&&w.onProgress(S)}g.enqueue(y),_()}},v=>{g.error(v)})}}});return new Response(p)}else throw new mf(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(u=>new DOMParser().parseFromString(u,o));case"json":return l.json();default:if(o==="")return l.text();{let h=/charset="?([^;"\s]*)"?/i.exec(o),f=h&&h[1]?h[1].toLowerCase():void 0,d=new TextDecoder(f);return l.arrayBuffer().then(m=>d.decode(m))}}}).then(l=>{Vi.add(`file:${e}`,l);let u=_s[e];delete _s[e];for(let h=0,f=u.length;h<f;h++){let d=u[h];d.onLoad&&d.onLoad(l)}}).catch(l=>{let u=_s[e];if(u===void 0)throw this.manager.itemError(e),l;delete _s[e];for(let h=0,f=u.length;h<f;h++){let d=u[h];d.onError&&d.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Zr=new WeakMap,kl=class extends Ji{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Vi.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=Zr.get(a);h===void 0&&(h=[],Zr.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=aa("img");function c(){u(),t&&t(this);let h=Zr.get(this)||[];for(let f=0;f<h.length;f++){let d=h[f];d.onLoad&&d.onLoad(this)}Zr.delete(this),r.manager.itemEnd(e)}function l(h){u(),s&&s(h),Vi.remove(`image:${e}`);let f=Zr.get(this)||[];for(let d=0;d<f.length;d++){let m=f[d];m.onError&&m.onError(h)}Zr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Vi.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var Is=class extends Ji{constructor(e){super(e)}load(e,t,n,s){let r=new dn,a=new kl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},ya=class extends sn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ne(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}};var rf=new Ue,og=new N,cg=new N,va=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ge(512,512),this.mapType=ii,this.map=null,this.mapPass=null,this.matrix=new Ue,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ms,this._frameExtents=new Ge(1,1),this._viewportCount=1,this._viewports=[new ft(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;og.setFromMatrixPosition(e.matrixWorld),t.position.copy(og),cg.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(cg),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){rf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(rf,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===ra||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),t.multiply(rf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ul=new N,hl=new fi,Gi=new N,ko=class extends sn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ue,this.projectionMatrix=new Ue,this.projectionMatrixInverse=new Ue,this.coordinateSystem=Si,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ul,hl,Gi),Gi.x===1&&Gi.y===1&&Gi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ul,hl,Gi.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(ul,hl,Gi),Gi.x===1&&Gi.y===1&&Gi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ul,hl,Gi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Ws=new N,lg=new Ge,ug=new Ge,fn=class extends ko{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=xr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(vo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return xr*2*Math.atan(Math.tan(vo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ws.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ws.x,Ws.y).multiplyScalar(-e/Ws.z),Ws.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ws.x,Ws.y).multiplyScalar(-e/Ws.z)}getViewSize(e,t){return this.getViewBounds(e,lg,ug),t.subVectors(ug,lg)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(vo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},gf=class extends va{constructor(){super(new fn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=xr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Uo=class extends ya{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.target=new sn,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new gf}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},bf=class extends va{constructor(){super(new fn(90,1,.5,500)),this.isPointLightShadow=!0}},Bo=class extends ya{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new bf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},vr=class extends ko{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},xf=class extends va{constructor(){super(new vr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Sr=class extends ya{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(sn.DEFAULT_UP),this.updateMatrix(),this.target=new sn,this.shadow=new xf}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ls=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var af=new WeakMap,zo=class extends Ji{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&ze("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&ze("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Vi.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(l=>{af.has(a)===!0?(s&&s(af.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(l),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Vi.add(`image-bitmap:${e}`,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),af.set(c,l),Vi.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Vi.add(`image-bitmap:${e}`,c),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var $r=-90,Qr=1,Sa=class extends sn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new fn($r,Qr,e,t);s.layers=this.layers,this.add(s);let r=new fn($r,Qr,e,t);r.layers=this.layers,this.add(r);let a=new fn($r,Qr,e,t);a.layers=this.layers,this.add(a);let o=new fn($r,Qr,e,t);o.layers=this.layers,this.add(o);let c=new fn($r,Qr,e,t);c.layers=this.layers,this.add(c);let l=new fn($r,Qr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===Si)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===ra)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,u]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,f,d),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Ul=class extends fn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var $f="\\[\\]\\.:\\/",Zy=new RegExp("["+$f+"]","g"),Qf="[^"+$f+"]",$y="[^"+$f.replace("\\.","")+"]",Qy=/((?:WC+[\/:])*)/.source.replace("WC",Qf),ev=/(WCOD+)?/.source.replace("WCOD",$y),tv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Qf),nv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Qf),iv=new RegExp("^"+Qy+ev+tv+nv+"$"),sv=["material","materials","bones","map"],fl=["__proto__","constructor","prototype"],_f=class{constructor(e,t,n){let s=n||kt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},kt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Zy,"")}static parseTrackName(e){let t=iv.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);sv.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ze("PropertyBinding: No target node found for track: "+this.path+".");return}if(fl.includes(n)||fl.includes(t.objectIndex)||fl.includes(s)||fl.includes(r)){Xe("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Xe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Xe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Xe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Xe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Xe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Xe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Xe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;Xe("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Xe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Xe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){Xe("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};kt.Composite=_f;kt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};kt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};kt.prototype.GetterByBindingType=[kt.prototype._getValue_direct,kt.prototype._getValue_array,kt.prototype._getValue_arrayElement,kt.prototype._getValue_toArray];kt.prototype.SetterByBindingTypeAndVersioning=[[kt.prototype._setValue_direct,kt.prototype._setValue_direct_setNeedsUpdate,kt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_array,kt.prototype._setValue_array_setNeedsUpdate,kt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_arrayElement,kt.prototype._setValue_arrayElement_setNeedsUpdate,kt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[kt.prototype._setValue_fromArray,kt.prototype._setValue_fromArray_setNeedsUpdate,kt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var EA=new Float32Array(1);var hg=new Ue,Go=class{constructor(e,t,n=0,s=1/0){this.ray=new Xi(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new la,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Xe("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return hg.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(hg),this}intersectObject(e,t=!0,n=[]){return yf(e,this,n,t),n.sort(fg),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)yf(e[s],this,n,t);return n.sort(fg),n}};function fg(i,e){return i.distance-e.distance}function yf(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)yf(r[a],e,t,!0)}}var vf=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};var dg=new N,dl=new N,ea=new N,ta=new N,of=new N,rv=new N,av=new N,Xn=class{constructor(e=new N,t=new N){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){dg.subVectors(e,this.start),dl.subVectors(this.end,this.start);let n=dl.dot(dl);if(n===0)return 0;let r=dl.dot(dg)/n;return t&&(r=$e(r,0,1)),r}closestPointToPoint(e,t,n){let s=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(s).add(this.start)}distanceSqToLine3(e,t=rv,n=av){let s=10000000000000001e-32,r,a,o=this.start,c=e.start,l=this.end,u=e.end;ea.subVectors(l,o),ta.subVectors(u,c),of.subVectors(o,c);let h=ea.dot(ea),f=ta.dot(ta),d=ta.dot(of);if(h<=s&&f<=s)return t.copy(o),n.copy(c),t.distanceToSquared(n);if(h<=s)r=0,a=d/f,a=$e(a,0,1);else{let m=ea.dot(of);if(f<=s)a=0,r=$e(-m/h,0,1);else{let x=ea.dot(ta),p=h*f-x*x;p!==0?r=$e((x*d-m*f)/p,0,1):r=0,a=(x*r+d)/f,a<0?(a=0,r=$e(-m/h,0,1)):a>1&&(a=1,r=$e((x-m)/h,0,1))}}return t.copy(o).addScaledVector(ea,r),n.copy(c).addScaledVector(ta,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function ed(i,e,t,n){let s=ov(n);switch(t){case zf:return i*e;case Hl:return i*e/s.components*s.byteLength;case Xo:return i*e/s.components*s.byteLength;case Zs:return i*e*2/s.components*s.byteLength;case Wl:return i*e*2/s.components*s.byteLength;case Gf:return i*e*3/s.components*s.byteLength;case Qn:return i*e*4/s.components*s.byteLength;case ql:return i*e*4/s.components*s.byteLength;case jo:case Ko:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Yo:case Jo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case jl:case Yl:return Math.max(i,16)*Math.max(e,8)/4;case Xl:case Kl:return Math.max(i,8)*Math.max(e,8)/2;case Jl:case Zl:case Ql:case eu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case $l:case Zo:case tu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case nu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case iu:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case su:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ru:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case au:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ou:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case cu:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case lu:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case uu:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case hu:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case fu:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case du:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case pu:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case mu:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case gu:case bu:case xu:return Math.ceil(i/4)*Math.ceil(e/4)*16;case _u:case yu:return Math.ceil(i/4)*Math.ceil(e/4)*8;case $o:case vu:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ov(i){switch(i){case ii:case Of:return{byteLength:1,components:1};case Aa:case kf:case Di:return{byteLength:2,components:1};case Gl:case Vl:return{byteLength:2,components:4};case wi:case zl:case An:return{byteLength:4,components:1};case Uf:case Bf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?ze("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function v0(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function cv(i){let e=new WeakMap;function t(c,l){let u=c.array,h=c.usage,f=u.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,u,h),c.onUploadCallback();let m;if(u instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)m=i.HALF_FLOAT;else if(u instanceof Uint16Array)m=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)m=i.SHORT;else if(u instanceof Uint32Array)m=i.UNSIGNED_INT;else if(u instanceof Int32Array)m=i.INT;else if(u instanceof Int8Array)m=i.BYTE;else if(u instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:d,type:m,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:f}}function n(c,l,u){let h=l.array,f=l.updateRanges;if(i.bindBuffer(u,c),f.length===0)i.bufferSubData(u,0,h);else{f.sort(s);let d=0;for(let m=1;m<f.length;m++){let x=f[d],p=f[m];p.start<=x.start+x.count+1?x.count=Math.max(x.count,p.start+p.count-x.start):(++d,f[d]=p)}f.length=d+1;for(let m=0,x=f.length;m<x;m++){let p=f[m];i.bufferSubData(u,p.start*h.BYTES_PER_ELEMENT,h,p.start,p.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=e.get(c);l&&(i.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let h=e.get(c);(!h||h.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let u=e.get(c);if(u===void 0)e.set(c,t(c,l));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,c,l),u.version=c.version}}return{get:r,remove:a,update:o}}var lv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,uv=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,hv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,fv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,dv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,pv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,mv=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,gv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,bv=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,xv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,_v=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,yv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,vv=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Sv=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Mv=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,wv=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Tv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Av=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ev=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Rv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Cv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Pv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Iv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Lv=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Dv=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Nv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ov=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,kv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Uv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Bv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,zv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Gv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Vv=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Hv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,qv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,jv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Kv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Yv=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Jv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,$v=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Qv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,eS=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,tS=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,nS=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,iS=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,sS=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,rS=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,aS=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,oS=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,cS=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lS=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,uS=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,hS=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,fS=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dS=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pS=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,mS=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gS=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,bS=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,xS=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,_S=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,yS=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,vS=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,SS=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,MS=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wS=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,TS=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,AS=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ES=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,RS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,CS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,PS=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,IS=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,LS=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,DS=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,NS=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,FS=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,OS=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,kS=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,US=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,BS=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,zS=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,GS=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,VS=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,HS=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,WS=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,qS=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,XS=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,jS=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,KS=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,YS=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,JS=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ZS=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,$S=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,QS=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,eM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tM=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,nM=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,iM=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,sM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,rM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,aM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,oM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,cM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,lM=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hM=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,mM=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,gM=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,bM=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,xM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,_M=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yM=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,vM=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,SM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,MM=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wM=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,TM=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,AM=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,EM=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,RM=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,CM=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,PM=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,IM=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,LM=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,DM=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,NM=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,FM=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,OM=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,kM=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,UM=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,BM=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zM=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,GM=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,at={alphahash_fragment:lv,alphahash_pars_fragment:uv,alphamap_fragment:hv,alphamap_pars_fragment:fv,alphatest_fragment:dv,alphatest_pars_fragment:pv,aomap_fragment:mv,aomap_pars_fragment:gv,batching_pars_vertex:bv,batching_vertex:xv,begin_vertex:_v,beginnormal_vertex:yv,bsdfs:vv,iridescence_fragment:Sv,bumpmap_pars_fragment:Mv,clipping_planes_fragment:wv,clipping_planes_pars_fragment:Tv,clipping_planes_pars_vertex:Av,clipping_planes_vertex:Ev,color_fragment:Rv,color_pars_fragment:Cv,color_pars_vertex:Pv,color_vertex:Iv,common:Lv,defaultnormal_vertex:Dv,displacementmap_pars_vertex:Nv,displacementmap_vertex:Fv,emissivemap_fragment:Ov,emissivemap_pars_fragment:kv,colorspace_fragment:Uv,colorspace_pars_fragment:Bv,envmap_fragment:zv,envmap_common_pars_fragment:Gv,envmap_pars_fragment:Vv,envmap_pars_vertex:Hv,envmap_physical_pars_fragment:eS,envmap_vertex:Wv,fog_vertex:qv,fog_pars_vertex:Xv,fog_fragment:jv,fog_pars_fragment:Kv,gradientmap_pars_fragment:Yv,lightmap_pars_fragment:Jv,lights_lambert_fragment:Zv,lights_lambert_pars_fragment:$v,lights_pars_begin:Qv,lights_toon_fragment:tS,lights_toon_pars_fragment:nS,lights_phong_fragment:iS,lights_phong_pars_fragment:sS,lights_physical_fragment:rS,lights_physical_pars_fragment:aS,lights_fragment_begin:oS,lights_fragment_maps:cS,lights_fragment_end:lS,lightprobes_pars_fragment:uS,logdepthbuf_fragment:hS,logdepthbuf_pars_fragment:fS,logdepthbuf_pars_vertex:dS,logdepthbuf_vertex:pS,map_fragment:mS,map_pars_fragment:gS,map_particle_fragment:bS,map_particle_pars_fragment:xS,metalnessmap_fragment:_S,metalnessmap_pars_fragment:yS,morphinstance_vertex:vS,morphcolor_vertex:SS,morphnormal_vertex:MS,morphtarget_pars_vertex:wS,morphtarget_vertex:TS,normal_fragment_begin:AS,normal_fragment_maps:ES,normal_pars_fragment:RS,normal_pars_vertex:CS,normal_vertex:PS,normalmap_pars_fragment:IS,clearcoat_normal_fragment_begin:LS,clearcoat_normal_fragment_maps:DS,clearcoat_pars_fragment:NS,iridescence_pars_fragment:FS,opaque_fragment:OS,packing:kS,premultiplied_alpha_fragment:US,project_vertex:BS,dithering_fragment:zS,dithering_pars_fragment:GS,roughnessmap_fragment:VS,roughnessmap_pars_fragment:HS,shadowmap_pars_fragment:WS,shadowmap_pars_vertex:qS,shadowmap_vertex:XS,shadowmask_pars_fragment:jS,skinbase_vertex:KS,skinning_pars_vertex:YS,skinning_vertex:JS,skinnormal_vertex:ZS,specularmap_fragment:$S,specularmap_pars_fragment:QS,tonemapping_fragment:eM,tonemapping_pars_fragment:tM,transmission_fragment:nM,transmission_pars_fragment:iM,uv_pars_fragment:sM,uv_pars_vertex:rM,uv_vertex:aM,worldpos_vertex:oM,background_vert:cM,background_frag:lM,backgroundCube_vert:uM,backgroundCube_frag:hM,cube_vert:fM,cube_frag:dM,depth_vert:pM,depth_frag:mM,distance_vert:gM,distance_frag:bM,equirect_vert:xM,equirect_frag:_M,linedashed_vert:yM,linedashed_frag:vM,meshbasic_vert:SM,meshbasic_frag:MM,meshlambert_vert:wM,meshlambert_frag:TM,meshmatcap_vert:AM,meshmatcap_frag:EM,meshnormal_vert:RM,meshnormal_frag:CM,meshphong_vert:PM,meshphong_frag:IM,meshphysical_vert:LM,meshphysical_frag:DM,meshtoon_vert:NM,meshtoon_frag:FM,points_vert:OM,points_frag:kM,shadow_vert:UM,shadow_frag:BM,sprite_vert:zM,sprite_frag:GM},ic=class extends di{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Io(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new xa(5,5,5),r=new Ki({name:"CubemapFromEquirect",uniforms:Er(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:pn,blending:wr});r.uniforms.tEquirect.value=t;let a=new Ct(s,r),o=t.minFilter;return t.minFilter===ni&&(t.minFilter=nn),new Sa(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Ru=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Sa(1,10,null),this._boxMesh=new Ct(new xa(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===Ds||e.mapping===Js?(this._cubemapMaterial===null&&(this._cubemapMaterial=t0(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=e0(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=t0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=e0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Cu(i,e,t){return new ic(i,{minFilter:ni,generateMipmaps:e,type:Di,colorSpace:Wn,depthBuffer:t})}function Ia(i,e,t){return new Ki({name:i,uniforms:e,vertexShader:at.cube_vert,fragmentShader:t,side:pn,blending:wr,depthTest:!1,depthWrite:!1})}function e0(i){return Ia(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function t0(i){return Ia(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var VM=256,n0=256,HM=512,id=class{constructor(e){this._cubeMapGenerator=new Ru(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(ec(6/r),16),VM),o=Math.min(2*a,n0),c=2/o,l=2/a,u=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Cu(a,!1,!1),n.texture.minFilter=nn);let h=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=WM());let f=this._blurMaterial.uniforms;return f.envMap.value=h.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(h.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===Ds||e.mapping===Js?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(ec(s),n0),HM);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Cu(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function WM(){return Ia("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Ce={common:{diffuse:{value:new Ne(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ze}},envmap:{envMap:{value:null},envMapRotation:{value:new Ze},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ze},normalScale:{value:new Ge(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ne(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ne(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0},uvTransform:{value:new Ze}},sprite:{diffuse:{value:new Ne(16777215)},opacity:{value:1},center:{value:new Ge(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}}},ts={basic:{uniforms:Fn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.fog]),vertexShader:at.meshbasic_vert,fragmentShader:at.meshbasic_frag},lambert:{uniforms:Fn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new Ne(0)},envMapIntensity:{value:1}}]),vertexShader:at.meshlambert_vert,fragmentShader:at.meshlambert_frag},phong:{uniforms:Fn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new Ne(0)},specular:{value:new Ne(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:at.meshphong_vert,fragmentShader:at.meshphong_frag},standard:{uniforms:Fn([Ce.common,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.roughnessmap,Ce.metalnessmap,Ce.fog,Ce.lights,{emissive:{value:new Ne(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag},toon:{uniforms:Fn([Ce.common,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.gradientmap,Ce.fog,Ce.lights,{emissive:{value:new Ne(0)}}]),vertexShader:at.meshtoon_vert,fragmentShader:at.meshtoon_frag},matcap:{uniforms:Fn([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,{matcap:{value:null}}]),vertexShader:at.meshmatcap_vert,fragmentShader:at.meshmatcap_frag},points:{uniforms:Fn([Ce.points,Ce.fog]),vertexShader:at.points_vert,fragmentShader:at.points_frag},dashed:{uniforms:Fn([Ce.common,Ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:at.linedashed_vert,fragmentShader:at.linedashed_frag},depth:{uniforms:Fn([Ce.common,Ce.displacementmap]),vertexShader:at.depth_vert,fragmentShader:at.depth_frag},normal:{uniforms:Fn([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,{opacity:{value:1}}]),vertexShader:at.meshnormal_vert,fragmentShader:at.meshnormal_frag},sprite:{uniforms:Fn([Ce.sprite,Ce.fog]),vertexShader:at.sprite_vert,fragmentShader:at.sprite_frag},background:{uniforms:{uvTransform:{value:new Ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:at.background_vert,fragmentShader:at.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ze}},vertexShader:at.backgroundCube_vert,fragmentShader:at.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:at.cube_vert,fragmentShader:at.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:at.equirect_vert,fragmentShader:at.equirect_frag},distance:{uniforms:Fn([Ce.common,Ce.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:at.distance_vert,fragmentShader:at.distance_frag},shadow:{uniforms:Fn([Ce.lights,Ce.fog,{color:{value:new Ne(0)},opacity:{value:1}}]),vertexShader:at.shadow_vert,fragmentShader:at.shadow_frag}};ts.physical={uniforms:Fn([ts.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ze},clearcoatNormalScale:{value:new Ge(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ze},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ze},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ze},sheen:{value:0},sheenColor:{value:new Ne(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ze},transmissionSamplerSize:{value:new Ge},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ze},attenuationDistance:{value:0},attenuationColor:{value:new Ne(0)},specularColor:{value:new Ne(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ze},anisotropyVector:{value:new Ge},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ze}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag};var Au={r:0,b:0,g:0},qM=new Ue,S0=new Ze;S0.set(-1,0,0,0,1,0,0,0,1);function XM(i,e,t,n,s,r){let a=new Ne(0),o=s===!0?0:1,c,l,u=null,h=0,f=null,d=new WeakMap,m=null;function x(S){let M=S.isScene===!0?S.background:null;if(M&&M.isTexture){let b=M.mapping;(b===Ds||b===Js||b===Ho||b===Wo)&&S.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=p(S):M=e.get(M)}return M}function p(S){let M=S.background,b=d.get(S);b===void 0&&(b={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){b.texture.removeEventListener("dispose",b.onTextureDispose),b.texture=null,b.renderTarget.dispose(),b.renderTarget=null}},d.set(S,b));let w=S.backgroundBlurriness;if(b.texture!==M||b.version!==M.pmremVersion||b.blurriness!==w){let R=M.image;if(!(R&&(M.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;m===null&&(m=new id(i)),b.renderTarget=m.fromTexture(M,w,b.renderTarget),b.texture!==M&&(b.texture!==null&&b.texture.removeEventListener("dispose",b.onTextureDispose),M.addEventListener("dispose",b.onTextureDispose),b.texture=M),b.version=M.pmremVersion,b.blurriness=w}return b.renderTarget.texture}function g(S){let M=!1,b=x(S);b===null?v(a,o):b&&b.isColor&&(v(b,1),M=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?t.buffers.color.setClear(0,0,0,1,r):w==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(S,M){let b=x(M);b&&b.isCubeTexture?(l===void 0&&(l=new Ct(new xa(1,1,1),new Ki({name:"BackgroundCubeMaterial",uniforms:Er(ts.backgroundCube.uniforms),vertexShader:ts.backgroundCube.vertexShader,fragmentShader:ts.backgroundCube.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(w,R,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=b,l.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(qM.makeRotationFromEuler(M.backgroundRotation)).transpose(),b.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(S0),l.material.toneMapped=rt.getTransfer(b.colorSpace)!==Rt,(u!==b||h!==b.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=b,h=b.version,f=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new Ct(new As(2,2),new Ki({name:"BackgroundMaterial",uniforms:Er(ts.background.uniforms),vertexShader:ts.background.vertexShader,fragmentShader:ts.background.fragmentShader,side:jn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=rt.getTransfer(b.colorSpace)!==Rt,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||h!==b.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=b,h=b.version,f=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function v(S,M){S.getRGB(Au,Zf(i)),t.buffers.color.setClear(Au.r,Au.g,Au.b,M,r)}function y(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return a},setClearColor:function(S,M=1){a.set(S),o=M,v(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,v(a,o)},render:g,addToRenderList:_,dispose:y}}function jM(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(P,L,D,O,z){let J=!1,X=h(P,O,D,L);r!==X&&(r=X,l(r.object)),J=d(P,O,D,z),J&&m(P,O,D,z),z!==null&&e.update(z,i.ELEMENT_ARRAY_BUFFER),(J||a)&&(a=!1,y(P,L,D,O),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function c(){return i.createVertexArray()}function l(P){return i.bindVertexArray(P)}function u(P){return i.deleteVertexArray(P)}function h(P,L,D,O){let z=O.wireframe===!0,J=n[L.id];J===void 0&&(J={},n[L.id]=J);let X=P.isInstancedMesh===!0?P.id:0,B=J[X];B===void 0&&(B={},J[X]=B);let V=B[D.id];V===void 0&&(V={},B[D.id]=V);let Z=V[z];return Z===void 0&&(Z=f(c()),V[z]=Z),Z}function f(P){let L=[],D=[],O=[];for(let z=0;z<t;z++)L[z]=0,D[z]=0,O[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:D,attributeDivisors:O,object:P,attributes:{},index:null}}function d(P,L,D,O){let z=r.attributes,J=L.attributes,X=0,B=D.getAttributes();for(let V in B)if(B[V].location>=0){let re=z[V],he=J[V];if(he===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(he=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(he=P.instanceColor)),re===void 0||re.attribute!==he||he&&re.data!==he.data)return!0;X++}return r.attributesNum!==X||r.index!==O}function m(P,L,D,O){let z={},J=L.attributes,X=0,B=D.getAttributes();for(let V in B)if(B[V].location>=0){let re=J[V];re===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(re=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(re=P.instanceColor));let he={};he.attribute=re,re&&re.data&&(he.data=re.data),z[V]=he,X++}r.attributes=z,r.attributesNum=X,r.index=O}function x(){let P=r.newAttributes;for(let L=0,D=P.length;L<D;L++)P[L]=0}function p(P){g(P,0)}function g(P,L){let D=r.newAttributes,O=r.enabledAttributes,z=r.attributeDivisors;D[P]=1,O[P]===0&&(i.enableVertexAttribArray(P),O[P]=1),z[P]!==L&&(i.vertexAttribDivisor(P,L),z[P]=L)}function _(){let P=r.newAttributes,L=r.enabledAttributes;for(let D=0,O=L.length;D<O;D++)L[D]!==P[D]&&(i.disableVertexAttribArray(D),L[D]=0)}function v(P,L,D,O,z,J,X){X===!0?i.vertexAttribIPointer(P,L,D,z,J):i.vertexAttribPointer(P,L,D,O,z,J)}function y(P,L,D,O){x();let z=O.attributes,J=D.getAttributes(),X=L.defaultAttributeValues;for(let B in J){let V=J[B];if(V.location>=0){let Z=z[B];if(Z===void 0&&(B==="instanceMatrix"&&P.instanceMatrix&&(Z=P.instanceMatrix),B==="instanceColor"&&P.instanceColor&&(Z=P.instanceColor)),Z!==void 0){let re=Z.normalized,he=Z.itemSize,Ae=e.get(Z);if(Ae===void 0)continue;let U=Ae.buffer,Y=Ae.type,te=Ae.bytesPerElement,ue=Y===i.INT||Y===i.UNSIGNED_INT||Z.gpuType===zl;if(Z.isInterleavedBufferAttribute){let ce=Z.data,Pe=ce.isInterleavedBuffer===!0?ce.stride:ce.itemSize,lt=Z.offset;if(ce.isInstancedInterleavedBuffer||ce.isInstancedBufferAttribute){for(let we=0;we<V.locationSize;we++)g(V.location+we,ce.meshPerAttribute);P.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let we=0;we<V.locationSize;we++)p(V.location+we);i.bindBuffer(i.ARRAY_BUFFER,U);for(let we=0;we<V.locationSize;we++)v(V.location+we,he/V.locationSize,Y,re,Pe*te,(lt+he/V.locationSize*we)*te,ue)}else{if(Z.isInstancedBufferAttribute){for(let ce=0;ce<V.locationSize;ce++)g(V.location+ce,Z.meshPerAttribute);P.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let ce=0;ce<V.locationSize;ce++)p(V.location+ce);i.bindBuffer(i.ARRAY_BUFFER,U);for(let ce=0;ce<V.locationSize;ce++)v(V.location+ce,he/V.locationSize,Y,re,he*te,he/V.locationSize*ce*te,ue)}}else if(X!==void 0){let re=X[B];if(re!==void 0)switch(re.length){case 2:i.vertexAttrib2fv(V.location,re);break;case 3:i.vertexAttrib3fv(V.location,re);break;case 4:i.vertexAttrib4fv(V.location,re);break;default:i.vertexAttrib1fv(V.location,re)}}}}_()}function S(){R();for(let P in n){let L=n[P];for(let D in L){let O=L[D];for(let z in O){let J=O[z];for(let X in J)u(J[X].object),delete J[X];delete O[z]}}delete n[P]}}function M(P){if(n[P.id]===void 0)return;let L=n[P.id];for(let D in L){let O=L[D];for(let z in O){let J=O[z];for(let X in J)u(J[X].object),delete J[X];delete O[z]}}delete n[P.id]}function b(P){for(let L in n){let D=n[L];for(let O in D){let z=D[O];if(z[P.id]===void 0)continue;let J=z[P.id];for(let X in J)u(J[X].object),delete J[X];delete z[P.id]}}}function w(P){for(let L in n){let D=n[L],O=P.isInstancedMesh===!0?P.id:0,z=D[O];if(z!==void 0){for(let J in z){let X=z[J];for(let B in X)u(X[B].object),delete X[B];delete z[J]}delete D[O],Object.keys(D).length===0&&delete n[L]}}}function R(){T(),a=!0,r!==s&&(r=s,l(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:T,dispose:S,releaseStatesOfGeometry:M,releaseStatesOfObject:w,releaseStatesOfProgram:b,initAttributes:x,enableAttribute:p,disableUnusedAttributes:_}}function KM(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,u){u!==0&&(i.drawArraysInstanced(n,c,l,u),t.update(l,n,u))}function o(c,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let f=0;for(let d=0;d<u;d++)f+=l[d];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function YM(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let b=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(b){return!(b!==Qn&&n.convert(b)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(b){let w=b===Di&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(b!==ii&&b!==An&&!w&&n.convert(b)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(b){if(b==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(ze("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&ze("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&ze("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=i.getParameter(i.MAX_SAMPLES),M=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:h,maxTextures:d,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:y,maxSamples:S,samples:M}}function JM(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Hn,o=new Ze,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let d=h.length!==0||f||n!==0||s;return s=f,n=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=u(h,f,0)},this.setState=function(h,f,d){let m=h.clippingPlanes,x=h.clipIntersection,p=h.clipShadows,g=i.get(h);if(!s||m===null||m.length===0||r&&!p)r?u(null):l();else{let _=r?0:n,v=_*4,y=g.clippingState||null;c.value=y,y=u(m,f,v,d);for(let S=0;S!==v;++S)y[S]=t[S];g.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,f,d,m){let x=h!==null?h.length:0,p=null;if(x!==0){if(p=c.value,m!==!0||p===null){let g=d+x*4,_=f.matrixWorldInverse;o.getNormalMatrix(_),(p===null||p.length<g)&&(p=new Float32Array(g));for(let v=0,y=d;v!==x;++v,y+=4)a.copy(h[v]).applyMatrix4(_,o),a.normal.toArray(p,y),p[y+3]=a.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,p}}var i0=256,ZM=3,$M=20,M0=256,w0=16,QM=3,ew=new N,tw=new Ne,Ca=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ru(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=ew}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let h=c.autoClear,f=c.autoClearColor,d=c.autoClearDepth,m=c.autoClearStencil,x=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(e.background=c.getClearColor(tw));let p=new Sa(n,s,u);return p.position.copy(o),p.update(c,e),c.autoClear=h,c.autoClearColor=f,c.autoClearDepth=d,c.autoClearStencil=m,e.background=x,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(i0,ec(e))}_fromTexture(e,t){e.mapping===Ds||e.mapping===Js?this._setSize(e.image.length===0?i0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Cu(e,!1,!1),n=Math.log2(e)-ZM;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Cu(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=nw(),this._integrationMaterial=iw());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/w0);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-QM)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(M0*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=sw());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function nw(){return Ia("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${M0}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function iw(){return Ia("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:w0}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function sw(){return Ia("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${$M}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function rw(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Ho||d===Wo)if(e.has(f)){let m=e.get(f).texture;return o(m,f.mapping)}else{let m=f.image;if(m&&m.height>0){let x=new ic(m.height);return x.fromEquirectangularTexture(i,f),e.set(f,x),f.addEventListener("dispose",l),o(x.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,m=d===Ho||d===Wo,x=d===Ds||d===Js;if(m||x){let p=t.get(f),g=p!==void 0?p.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return n===null&&(n=new Ca(i)),p=m?n.fromEquirectangular(f,p):n.fromCubemap(f,p),p.texture.pmremVersion=f.pmremVersion,t.set(f,p),p.texture;if(p!==void 0)return p.texture;{let _=f.image;return m&&_&&_.height>0||x&&_&&c(_)?(n===null&&(n=new Ca(i)),p=m?n.fromEquirectangular(f):n.fromCubemap(f),p.texture.pmremVersion=f.pmremVersion,t.set(f,p),f.addEventListener("dispose",u),p.texture):null}}}return f}function o(f,d){return d===Ho?f.mapping=Ds:d===Wo&&(f.mapping=Js),f}function c(f){let d=0,m=6;for(let x=0;x<m;x++)f[x]!==void 0&&d++;return d===m}function l(f){let d=f.target;d.removeEventListener("dispose",l);let m=e.get(d);m!==void 0&&(e.delete(d),m.dispose())}function u(f){let d=f.target;d.removeEventListener("dispose",u);let m=t.get(d);m!==void 0&&(t.delete(d),m.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function aw(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Mi("WebGLRenderer: "+n+" extension not supported."),s}}}function ow(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(m=>delete s[m]);function o(m){c(m.target)}function c(m){m.index!==null&&e.remove(m.index);for(let p in m.attributes)e.remove(m.attributes[p]);m.removeEventListener("dispose",o),delete s[m.id],a.unregister(m);let x=r.get(m);x&&(e.remove(x),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function l(m,x){return s[x.id]!==void 0||(x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),a.register(x,x.id,x),t.memory.geometries++),x}function u(m){let x=m.attributes;for(let p in x)e.update(x[p],i.ARRAY_BUFFER)}function h(m){let x=m.index,p=m.attributes.position,g=0;if(p===void 0)return;let _=x!==null?x.count:p.count-1,v=p.count>=65535?fa:ha,y=new v(Math.ceil(_/3)*6,1),S=y.array;if(x!==null){let b=x.array;g=x.version;for(let w=0,R=0;w<_;w+=3){let T=b[w+0],P=b[w+1],L=b[w+2];S[R++]=T,S[R++]=P,S[R++]=P,S[R++]=L,S[R++]=L,S[R++]=T}}else{g=p.version;for(let b=0,w=0;b<_;b+=3){let R=b+0,T=b+1,P=b+2;S[w++]=R,S[w++]=T,S[w++]=T,S[w++]=P,S[w++]=P,S[w++]=R}}y.version=g;let M=r.get(m);M&&e.remove(M),r.set(m,y)}function f(m){let x=r.get(m);if(x){let p=m.index;p!==null&&x.version<p.version&&h(m)}else h(m);return r.get(m)}function d(){for(let m in s){let x=s[m].deref();x!==void 0&&c(x)}}return{get:l,update:u,getWireframeAttribute:f,dispose:d}}function cw(i,e,t){let n;function s(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function c(h,f){i.drawElements(n,f,r,h*a),t.update(f,n,1)}function l(h,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,h*a,d),t.update(f,n,d))}function u(h,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,h,0,d);let x=0;for(let p=0;p<d;p++)x+=f[p];t.update(x,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function lw(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Xe("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function uw(i,e,t){let n=new WeakMap,s=new ft;function r(a,o,c){let l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0,f=n.get(o);if(f===void 0||f.count!==h){let R=function(){b.dispose(),n.delete(o),o.removeEventListener("dispose",R)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],v=0;d===!0&&(v=1),m===!0&&(v=2),x===!0&&(v=3);let y=o.attributes.position.count*v,S=1;y>e.maxTextureSize&&(S=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let M=new Float32Array(y*S*4*h),b=new To(M,y,S,h);b.type=An,b.needsUpdate=!0;let w=v*4;for(let T=0;T<h;T++){let P=p[T],L=g[T],D=_[T],O=y*S*4*T;for(let z=0;z<P.count;z++){let J=z*w;d===!0&&(s.fromBufferAttribute(P,z),M[O+J+0]=s.x,M[O+J+1]=s.y,M[O+J+2]=s.z,M[O+J+3]=0),m===!0&&(s.fromBufferAttribute(L,z),M[O+J+4]=s.x,M[O+J+5]=s.y,M[O+J+6]=s.z,M[O+J+7]=0),x===!0&&(s.fromBufferAttribute(D,z),M[O+J+8]=s.x,M[O+J+9]=s.y,M[O+J+10]=s.z,M[O+J+11]=D.itemSize===4?s.w:1)}}f={count:h,texture:b,size:new Ge(y,S)},n.set(o,f),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let m=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function hw(i,e,t,n,s){let r=new WeakMap;function a(l){let u=s.render.frame,h=l.geometry,f=e.get(l,h);if(r.get(f)!==u&&(e.update(f),r.set(f,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==u&&(d.update(),r.set(d,u))}return f}function o(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}var fw={[Cf]:"LINEAR_TONE_MAPPING",[Pf]:"REINHARD_TONE_MAPPING",[If]:"CINEON_TONE_MAPPING",[Lf]:"ACES_FILMIC_TONE_MAPPING",[Nf]:"AGX_TONE_MAPPING",[Vo]:"NEUTRAL_TONE_MAPPING",[Df]:"CUSTOM_TONE_MAPPING"};function dw(i,e,t,n,s,r){let a=new di(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,u=new En;u.setAttribute("position",new cn([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new cn([0,2,0,0,2,0],2));let h=new Rl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Ct(u,h),d=new vr(-1,1,1,-1,0,1),m=null,x=null,p=!1,g,_=null,v=[],y=!1,S=performance.now();this.setSize=function(M,b){a.setSize(M,b),o!==null&&o.setSize(M,b),c!==null&&c.setSize(M,b);for(let w=0;w<v.length;w++){let R=v[w];R.setSize&&R.setSize(M,b)}},this.setEffects=function(M){v=M,y=v.length>0&&v[0].isRenderPass===!0;let b=a.width,w=a.height;v.length>0&&o===null&&(o=new di(b,w,{type:Di,depthBuffer:!1,stencilBuffer:!1}),c=new di(b,w,{type:Di,depthBuffer:!1,stencilBuffer:!1}));let R=s===!0&&v.some(T=>T.needsDepthTexture===!0);R!==(a.depthTexture!==null)&&(R===!0&&l===null&&(l=new Ts(b,w),r===!0&&(l.format=$i,l.type=Ar)),a.dispose(),a.depthTexture=R?l:null,a.resolveDepthBuffer=R,a.storeMultisampledDepthBuffer=R);for(let T=0;T<v.length;T++){let P=v[T];P.setSize&&P.setSize(b,w),R&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(M,b){if(p||M.toneMapping===Zi&&v.length===0)return!1;if(_=b,b!==null){let w=b.width,R=b.height;(a.width!==w||a.height!==R)&&this.setSize(w,R)}return y===!1&&M.setRenderTarget(a),g=M.toneMapping,M.toneMapping=Zi,!0},this.hasRenderPass=function(){return y},this.end=function(M){M.toneMapping=g,p=!0;let b=performance.now(),w=(b-S)/1e3;S=b;let R=a,T=o;for(let P=0;P<v.length;P++){let L=v[P];L.enabled!==!1&&(L.render(M,T,R,w),L.needsSwap!==!1&&(R=T,T=T===o?c:o))}if(m!==M.outputColorSpace||x!==M.toneMapping){m=M.outputColorSpace,x=M.toneMapping,h.defines={},rt.getTransfer(m)===Rt&&(h.defines.SRGB_TRANSFER="");let P=fw[x];P&&(h.defines[P]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=R.texture,M.setRenderTarget(_),M.render(f,d),_=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}var T0=new dn,A0=new Ts(1,1),E0=new Lo(1),R0=new To,C0=new Tl,P0=new Io,s0=[],r0=[],a0=new Float32Array(16),o0=new Float32Array(9),c0=new Float32Array(4);function La(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=s0[s];if(r===void 0&&(r=new Float32Array(s),s0[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function mn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function gn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Iu(i,e){let t=r0[e];t===void 0&&(t=new Int32Array(e),r0[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function pw(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function mw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2fv(this.addr,e),gn(t,e)}}function gw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(mn(t,e))return;i.uniform3fv(this.addr,e),gn(t,e)}}function bw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4fv(this.addr,e),gn(t,e)}}function xw(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;c0.set(n),i.uniformMatrix2fv(this.addr,!1,c0),gn(t,n)}}function _w(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;o0.set(n),i.uniformMatrix3fv(this.addr,!1,o0),gn(t,n)}}function yw(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(mn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),gn(t,e)}else{if(mn(t,n))return;a0.set(n),i.uniformMatrix4fv(this.addr,!1,a0),gn(t,n)}}function vw(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Sw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2iv(this.addr,e),gn(t,e)}}function Mw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(mn(t,e))return;i.uniform3iv(this.addr,e),gn(t,e)}}function ww(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4iv(this.addr,e),gn(t,e)}}function Tw(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Aw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(mn(t,e))return;i.uniform2uiv(this.addr,e),gn(t,e)}}function Ew(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(mn(t,e))return;i.uniform3uiv(this.addr,e),gn(t,e)}}function Rw(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(mn(t,e))return;i.uniform4uiv(this.addr,e),gn(t,e)}}function Lu(i){return i.version===0&&(i.compareFunction=qf,i.needsUpdate=!0),i}function Cw(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Lu(A0):r=T0,t.setTexture2D(e||r,s)}function Pw(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||C0,s)}function Iw(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Lu(E0):r=P0,t.setTextureCube(e||r,s)}function Lw(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||R0,s)}function Dw(i){switch(i){case 5126:return pw;case 35664:return mw;case 35665:return gw;case 35666:return bw;case 35674:return xw;case 35675:return _w;case 35676:return yw;case 5124:case 35670:return vw;case 35667:case 35671:return Sw;case 35668:case 35672:return Mw;case 35669:case 35673:return ww;case 5125:return Tw;case 36294:return Aw;case 36295:return Ew;case 36296:return Rw;case 35678:case 36198:case 36298:case 36306:case 35682:return Cw;case 35679:case 36299:case 36307:return Pw;case 35680:case 36300:case 36308:case 36293:return Iw;case 36289:case 36303:case 36311:case 36292:return Lw}}function Nw(i,e){i.uniform1fv(this.addr,e)}function Fw(i,e){let t=La(e,this.size,2);i.uniform2fv(this.addr,t)}function Ow(i,e){let t=La(e,this.size,3);i.uniform3fv(this.addr,t)}function kw(i,e){let t=La(e,this.size,4);i.uniform4fv(this.addr,t)}function Uw(i,e){let t=La(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Bw(i,e){let t=La(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function zw(i,e){let t=La(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Gw(i,e){i.uniform1iv(this.addr,e)}function Vw(i,e){i.uniform2iv(this.addr,e)}function Hw(i,e){i.uniform3iv(this.addr,e)}function Ww(i,e){i.uniform4iv(this.addr,e)}function qw(i,e){i.uniform1uiv(this.addr,e)}function Xw(i,e){i.uniform2uiv(this.addr,e)}function jw(i,e){i.uniform3uiv(this.addr,e)}function Kw(i,e){i.uniform4uiv(this.addr,e)}function Yw(i,e,t){let n=this.cache,s=e.length,r=Iu(t,s);mn(n,r)||(i.uniform1iv(this.addr,r),gn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Lu(A0):a=T0;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Jw(i,e,t){let n=this.cache,s=e.length,r=Iu(t,s);mn(n,r)||(i.uniform1iv(this.addr,r),gn(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||C0,r[a])}function Zw(i,e,t){let n=this.cache,s=e.length,r=Iu(t,s);mn(n,r)||(i.uniform1iv(this.addr,r),gn(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Lu(E0):a=P0;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function $w(i,e,t){let n=this.cache,s=e.length,r=Iu(t,s);mn(n,r)||(i.uniform1iv(this.addr,r),gn(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||R0,r[a])}function Qw(i){switch(i){case 5126:return Nw;case 35664:return Fw;case 35665:return Ow;case 35666:return kw;case 35674:return Uw;case 35675:return Bw;case 35676:return zw;case 5124:case 35670:return Gw;case 35667:case 35671:return Vw;case 35668:case 35672:return Hw;case 35669:case 35673:return Ww;case 5125:return qw;case 36294:return Xw;case 36295:return jw;case 36296:return Kw;case 35678:case 36198:case 36298:case 36306:case 35682:return Yw;case 35679:case 36299:case 36307:return Jw;case 35680:case 36300:case 36308:case 36293:return Zw;case 36289:case 36303:case 36311:case 36292:return $w}}var sd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Dw(t.type)}},rd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Qw(t.type)}},ad=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},td=/(\w+)(\])?(\[|\.)?/g;function l0(i,e){i.seq.push(e),i.map[e.id]=e}function e1(i,e,t){let n=i.name,s=n.length;for(td.lastIndex=0;;){let r=td.exec(n),a=td.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){l0(t,l===void 0?new sd(o,i,e):new rd(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new ad(o),l0(t,h)),t=h}}}var Ra=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);e1(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function u0(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var t1=37297,n1=0;function i1(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var h0=new Ze;function s1(i){rt._getMatrix(h0,rt.workingColorSpace,i);let e=`mat3( ${h0.elements.map(t=>t.toFixed(4))} )`;switch(rt.getTransfer(i)){case Mo:return[e,"LinearTransferOETF"];case Rt:return[e,"sRGBTransferOETF"];default:return ze("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function f0(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+i1(i.getShaderSource(e),o)}else return r}function r1(i,e){let t=s1(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var a1={[Cf]:"Linear",[Pf]:"Reinhard",[If]:"Cineon",[Lf]:"ACESFilmic",[Nf]:"AgX",[Vo]:"Neutral",[Df]:"Custom"};function o1(i,e){let t=a1[e];return t===void 0?(ze("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Eu=new N;function c1(){rt.getLuminanceCoefficients(Eu);let i=Eu.x.toFixed(4),e=Eu.y.toFixed(4),t=Eu.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function l1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(nc).join(`
`)}function u1(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function h1(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function nc(i){return i!==""}function d0(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function p0(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var f1=/^[ \t]*#include +<([\w\d./]+)>/gm;function od(i){return i.replace(f1,d1)}function d1(i,e){let t=at[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return od(t)}var p1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function m0(i){return i.replace(p1,m1)}function m1(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function g0(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var g1={[Mr]:"SHADOWMAP_TYPE_PCF",[Ma]:"SHADOWMAP_TYPE_VSM"};function b1(i){return g1[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var x1={[Js]:"ENVMAP_MODE_REFRACTION"};function _1(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":x1[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var y1={[Rf]:"ENVMAP_BLENDING_MULTIPLY",[Fg]:"ENVMAP_BLENDING_MIX",[Og]:"ENVMAP_BLENDING_ADD"};function v1(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":y1[i.combine]||"ENVMAP_BLENDING_NONE"}function S1(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=b1(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=_1(t),h=v1(t),f=l1(t),d=u1(r),m=s.createProgram(),x,p,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(nc).join(`
`),x.length>0&&(x+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(nc).join(`
`),p.length>0&&(p+=`
`)):(x=[g0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(nc).join(`
`),p=[g0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Zi?"#define TONE_MAPPING":"",t.toneMapping!==Zi?at.tonemapping_pars_fragment:"",t.toneMapping!==Zi?o1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",at.colorspace_pars_fragment,r1("linearToOutputTexel",t.outputColorSpace),c1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(nc).join(`
`)),a=od(a),a=d0(a,t),a=p0(a,t),o=od(o),o=d0(o,t),o=p0(o,t),a=m0(a),o=m0(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",t.glslVersion===jf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===jf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let _=g+x+a,v=g+p+o,y=u0(s,s.VERTEX_SHADER,_),S=u0(s,s.FRAGMENT_SHADER,v);s.attachShader(m,y),s.attachShader(m,S),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function M(T){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(m)||"",L=s.getShaderInfoLog(y)||"",D=s.getShaderInfoLog(S)||"",O=P.trim(),z=L.trim(),J=D.trim(),X=!0,B=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,y,S);else{let V=f0(s,y,"vertex"),Z=f0(s,S,"fragment");Xe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+O+`
`+V+`
`+Z)}else O!==""?ze("WebGLProgram: Program Info Log:",O):(z===""||J==="")&&(B=!1);B&&(T.diagnostics={runnable:X,programLog:O,vertexShader:{log:z,prefix:x},fragmentShader:{log:J,prefix:p}})}s.deleteShader(y),s.deleteShader(S),b=new Ra(s,m),w=h1(s,m)}let b;this.getUniforms=function(){return b===void 0&&M(this),b};let w;this.getAttributes=function(){return w===void 0&&M(this),w};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(m,t1)),R},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=n1++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=y,this.fragmentShader=S,this}var M1=0,cd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ld(e),t.set(e,n)),n}},ld=class{constructor(e){this.id=M1++,this.code=e,this.usedTimes=0}};function w1(i){return i===Zs||i===Zo||i===$o}function T1(i,e,t,n,s,r){let a=new la,o=new cd,c=new Set,l=[],u=new Map,h=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(b){return c.add(b),b===0?"uv":`uv${b}`}function m(b,w,R,T,P,L){let D=T.fog,O=P.geometry,z=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?T.environment:null,J=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap,X=e.get(b.envMap||z,J),B=f[b.type],V=n.precision;b.precision!==null&&(V=n.getMaxPrecision(b.precision),V!==b.precision&&ze("WebGLProgram.getParameters:",b.precision,"not supported, using",V,"instead."));let Z=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,re=Z!==void 0?Z.length:0,he=0;O.morphAttributes.position!==void 0&&(he=1),O.morphAttributes.normal!==void 0&&(he=2),O.morphAttributes.color!==void 0&&(he=3);let Ae,U,Y,te;if(B){let Ee=ts[B];Ae=Ee.vertexShader,U=Ee.fragmentShader}else{Ae=b.vertexShader,U=b.fragmentShader;let Ee=o.getVertexShaderStage(b),et=o.getFragmentShaderStage(b);o.update(b,Ee,et),Y=Ee.id,te=et.id}let ue=i.getRenderTarget(),ce=i.state.buffers.depth.getReversed(),Pe=P.isInstancedMesh===!0,lt=P.isBatchedMesh===!0,we=!!b.map,Qe=!!b.matcap,pt=!!X,it=pt&&X.isPMREMTexture===!0,hn=!!b.aoMap,qt=!!b.lightMap,Yn=!!b.bumpMap&&b.wireframe===!1,Bt=!!b.normalMap,ri=!!b.displacementMap,an=!!b.emissiveMap,ot=!!b.metalnessMap,Pn=!!b.roughnessMap,ht=b.anisotropy>0,G=b.clearcoat>0,Kt=b.diffuseRoughness>0,At=b.dispersion>0,Nt=b.retroreflectivity>0,_e=b.iridescence>0,Xt=b.sheen>0,We=b.transmission>0,je=ht&&!!b.anisotropyMap,I=G&&!!b.clearcoatMap,A=G&&!!b.clearcoatNormalMap,W=G&&!!b.clearcoatRoughnessMap,ae=Kt&&!!b.diffuseRoughnessMap,ie=_e&&!!b.iridescenceMap,be=_e&&!!b.iridescenceThicknessMap,ye=Xt&&!!b.sheenColorMap,ee=Xt&&!!b.sheenRoughnessMap,ne=!!b.specularMap,pe=!!b.specularColorMap,Ie=!!b.specularIntensityMap,F=We&&!!b.transmissionMap,Q=We&&!!b.thicknessMap,le=!!b.gradientMap,fe=!!b.alphaMap,Se=b.alphaTest>0,Te=!!b.alphaHash,Be=!!b.extensions,oe=Zi;b.toneMapped&&(ue===null||ue.isXRRenderTarget===!0)&&(oe=i.toneMapping);let Ke=it?X.isCompressedCubeTexture?X.image[0].mipmaps:X.mipmaps:null,Fe={shaderID:B,shaderType:b.type,shaderName:b.name,vertexShader:Ae,fragmentShader:U,defines:b.defines,customVertexShaderID:Y,customFragmentShaderID:te,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:V,batching:lt,batchingColor:lt&&P._colorsTexture!==null,instancing:Pe,instancingColor:Pe&&P.instanceColor!==null,instancingMorph:Pe&&P.morphTexture!==null,outputColorSpace:ue===null?i.outputColorSpace:ue.isXRRenderTarget===!0?ue.texture.colorSpace:rt.workingColorSpace,alphaToCoverage:!!b.alphaToCoverage,map:we,matcap:Qe,envMap:pt,envMapMode:pt&&X.mapping,envMapPMREM:it,envMapMaxLod:it?Ke.length-1:null,envMapSize:it?Ke[0].width:null,aoMap:hn,lightMap:qt,bumpMap:Yn,normalMap:Bt,displacementMap:ri,emissiveMap:an,normalMapObjectSpace:Bt&&b.normalMapType===Mu,normalMapTangentSpace:Bt&&b.normalMapType===Su,packedNormalMap:Bt&&b.normalMapType===Su&&w1(b.normalMap.format),metalnessMap:ot,roughnessMap:Pn,anisotropy:ht,anisotropyMap:je,clearcoat:G,clearcoatMap:I,clearcoatNormalMap:A,clearcoatRoughnessMap:W,diffuseRoughness:Kt,diffuseRoughnessMap:ae,dispersion:At,retroreflection:Nt,iridescence:_e,iridescenceMap:ie,iridescenceThicknessMap:be,sheen:Xt,sheenColorMap:ye,sheenRoughnessMap:ee,specularMap:ne,specularColorMap:pe,specularIntensityMap:Ie,transmission:We,transmissionMap:F,thicknessMap:Q,gradientMap:le,opaque:b.transparent===!1&&b.blending===wa&&b.alphaToCoverage===!1,alphaMap:fe,alphaTest:Se,alphaHash:Te,combine:b.combine,mapUv:we&&d(b.map.channel),aoMapUv:hn&&d(b.aoMap.channel),lightMapUv:qt&&d(b.lightMap.channel),bumpMapUv:Yn&&d(b.bumpMap.channel),normalMapUv:Bt&&d(b.normalMap.channel),displacementMapUv:ri&&d(b.displacementMap.channel),emissiveMapUv:an&&d(b.emissiveMap.channel),metalnessMapUv:ot&&d(b.metalnessMap.channel),roughnessMapUv:Pn&&d(b.roughnessMap.channel),anisotropyMapUv:je&&d(b.anisotropyMap.channel),clearcoatMapUv:I&&d(b.clearcoatMap.channel),clearcoatNormalMapUv:A&&d(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&d(b.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ae&&d(b.diffuseRoughnessMap.channel),iridescenceMapUv:ie&&d(b.iridescenceMap.channel),iridescenceThicknessMapUv:be&&d(b.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&d(b.sheenColorMap.channel),sheenRoughnessMapUv:ee&&d(b.sheenRoughnessMap.channel),specularMapUv:ne&&d(b.specularMap.channel),specularColorMapUv:pe&&d(b.specularColorMap.channel),specularIntensityMapUv:Ie&&d(b.specularIntensityMap.channel),transmissionMapUv:F&&d(b.transmissionMap.channel),thicknessMapUv:Q&&d(b.thicknessMap.channel),alphaMapUv:fe&&d(b.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Bt||ht),vertexNormals:!!O.attributes.normal,vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!O.attributes.uv&&(we||fe),fog:!!D,useFog:b.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:b.wireframe===!1&&(b.flatShading===!0||O.attributes.normal===void 0&&Bt===!1&&(b.isMeshLambertMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isMeshPhysicalMaterial)),sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:ce,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:re,morphTextureStride:he,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:L.filter(Ee=>Ee.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:oe,decodeVideoTexture:we&&b.map.isVideoTexture===!0&&rt.getTransfer(b.map.colorSpace)===Rt,decodeVideoTextureEmissive:an&&b.emissiveMap.isVideoTexture===!0&&rt.getTransfer(b.emissiveMap.colorSpace)===Rt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Nn,flipSided:b.side===pn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Be&&b.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Be&&b.extensions.multiDraw===!0||lt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Fe.vertexUv1s=c.has(1),Fe.vertexUv2s=c.has(2),Fe.vertexUv3s=c.has(3),c.clear(),Fe}function x(b){let w=[];if(b.shaderID?w.push(b.shaderID):(w.push(b.customVertexShaderID),w.push(b.customFragmentShaderID)),b.defines!==void 0)for(let R in b.defines)w.push(R),w.push(b.defines[R]);return b.isRawShaderMaterial===!1&&(p(w,b),g(w,b)),w.push(b.customProgramCacheKey),w.join()}function p(b,w){b.push(w.precision),b.push(w.outputColorSpace),b.push(w.envMapMode),b.push(w.envMapPMREM),b.push(w.envMapMaxLod),b.push(w.envMapSize),b.push(w.mapUv),b.push(w.alphaMapUv),b.push(w.lightMapUv),b.push(w.aoMapUv),b.push(w.bumpMapUv),b.push(w.normalMapUv),b.push(w.displacementMapUv),b.push(w.emissiveMapUv),b.push(w.metalnessMapUv),b.push(w.roughnessMapUv),b.push(w.anisotropyMapUv),b.push(w.clearcoatMapUv),b.push(w.clearcoatNormalMapUv),b.push(w.clearcoatRoughnessMapUv),b.push(w.diffuseRoughnessMapUv),b.push(w.iridescenceMapUv),b.push(w.iridescenceThicknessMapUv),b.push(w.sheenColorMapUv),b.push(w.sheenRoughnessMapUv),b.push(w.specularMapUv),b.push(w.specularColorMapUv),b.push(w.specularIntensityMapUv),b.push(w.transmissionMapUv),b.push(w.thicknessMapUv),b.push(w.combine),b.push(w.fogExp2),b.push(w.sizeAttenuation),b.push(w.morphTargetsCount),b.push(w.numSunLights),b.push(w.numDirLights),b.push(w.numPointLights),b.push(w.numSpotLights),b.push(w.numSpotLightMaps),b.push(w.numHemiLights),b.push(w.numRectAreaLights),b.push(w.numSunLightShadows),b.push(w.numDirLightShadows),b.push(w.numPointLightShadows),b.push(w.numSpotLightShadows),b.push(w.numSpotLightShadowsWithMaps),b.push(w.numLightProbeGrids),b.push(w.shadowMapType),b.push(w.toneMapping),b.push(w.numClippingPlanes),b.push(w.numClipIntersection),b.push(w.depthPacking)}function g(b,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),b.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),b.push(a.mask)}function _(b){let w=f[b.type],R;if(w){let T=ts[w];R=Zg.clone(T.uniforms)}else R=b.uniforms;return R}function v(b,w){let R=u.get(w);return R!==void 0?++R.usedTimes:(R=new S1(i,w,b,s),l.push(R),u.set(w,R)),R}function y(b){if(--b.usedTimes===0){let w=l.indexOf(b);l[w]=l[l.length-1],l.pop(),u.delete(b.cacheKey),b.destroy()}}function S(b){o.remove(b)}function M(){o.dispose()}return{getParameters:m,getProgramCacheKey:x,getUniforms:_,acquireProgram:v,releaseProgram:y,releaseShaderCache:S,programs:l,dispose:M}}function A1(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function E1(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function b0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function x0(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,m,x,p,g){let _=i[e];return _===void 0?(_={id:f.id,object:f,geometry:d,material:m,materialVariant:a(f),groupOrder:x,renderOrder:f.renderOrder,z:p,group:g},i[e]=_):(_.id=f.id,_.object=f,_.geometry=d,_.material=m,_.materialVariant=a(f),_.groupOrder=x,_.renderOrder=f.renderOrder,_.z=p,_.group=g),e++,_}function c(f,d,m,x,p,g,_){_.reversedDepth===!0&&(p=-p);let v=o(f,d,m,x,p,g);m.transmission>0?n.push(v):m.transparent===!0?s.push(v):t.push(v)}function l(f,d,m,x,p,g){let _=o(f,d,m,x,p,g);m.transmission>0?n.unshift(_):m.transparent===!0?s.unshift(_):t.unshift(_)}function u(f,d){t.length>1&&t.sort(f||E1),n.length>1&&n.sort(d||b0),s.length>1&&s.sort(d||b0)}function h(){for(let f=e,d=i.length;f<d;f++){let m=i[f];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:h,sort:u}}function R1(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new x0,i.set(n,[a])):s>=r.length?(a=new x0,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function C1(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new N,color:new Ne};break;case"SpotLight":t={position:new N,direction:new N,color:new Ne,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new N,color:new Ne,distance:0,decay:0};break;case"HemisphereLight":t={direction:new N,skyColor:new Ne,groundColor:new Ne};break;case"RectAreaLight":t={color:new Ne,position:new N,halfWidth:new N,halfHeight:new N};break}return i[e.id]=t,t}}}function P1(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var I1=0;function L1(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function D1(i){let e=new C1,t=P1(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new N,r=new Ue,a=new Ue;function o(l){let u=0,h=0,f=0,d=0,m=0,x=0,p=0,g=0,_=0,v=0,y=0,S=0,M=0,b=0,w=0,R=0;l.sort(L1);for(let P=0,L=l.length;P<L;P++){let D=l[P],O=D.color,z=D.intensity,J=D.distance,X=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Zs?X=D.shadow.map.texture:X=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)u+=O.r*z,h+=O.g*z,f+=O.b*z;else if(D.isSunLight){let B=e.get(D);if(B.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let V=D.shadow,Z=t.get(D);Z.shadowIntensity=V.intensity,Z.shadowBias=V.bias,Z.shadowNormalBias=V.normalBias,Z.shadowRadius=V.radius,Z.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[m]=Z,n.sunShadowMap[m]=X;let re=V.getViewportCount();for(let he=0;he<re;he++)n.sunShadowMatrix[x+he]=V.getMatrix(he),n.sunShadowCascade[x+he]=V._cascadeData[he];x+=re,m++}n.sun[d]=B,d++}else if(D.isDirectionalLight){let B=e.get(D);if(B.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let V=D.shadow,Z=t.get(D);Z.shadowIntensity=V.intensity,Z.shadowBias=V.bias,Z.shadowNormalBias=V.normalBias,Z.shadowRadius=V.radius,Z.shadowMapSize=V.mapSize,n.directionalShadow[p]=Z,n.directionalShadowMap[p]=X,n.directionalShadowMatrix[p]=D.shadow.matrix,S++}n.directional[p]=B,p++}else if(D.isSpotLight){let B=e.get(D);B.position.setFromMatrixPosition(D.matrixWorld),B.color.copy(O).multiplyScalar(z),B.distance=J,B.coneCos=Math.cos(D.angle),B.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),B.decay=D.decay,n.spot[_]=B;let V=D.shadow;if(D.map&&(n.spotLightMap[w]=D.map,w++,V.updateMatrices(D),D.castShadow&&R++),n.spotLightMatrix[_]=V.matrix,D.castShadow){let Z=t.get(D);Z.shadowIntensity=V.intensity,Z.shadowBias=V.bias,Z.shadowNormalBias=V.normalBias,Z.shadowRadius=V.radius,Z.shadowMapSize=V.mapSize,n.spotShadow[_]=Z,n.spotShadowMap[_]=X,b++}_++}else if(D.isRectAreaLight){let B=e.get(D);B.color.copy(O).multiplyScalar(z),B.halfWidth.set(D.width*.5,0,0),B.halfHeight.set(0,D.height*.5,0),n.rectArea[v]=B,v++}else if(D.isPointLight){let B=e.get(D);if(B.color.copy(D.color).multiplyScalar(D.intensity),B.distance=D.distance,B.decay=D.decay,D.castShadow){let V=D.shadow,Z=t.get(D);Z.shadowIntensity=V.intensity,Z.shadowBias=V.bias,Z.shadowNormalBias=V.normalBias,Z.shadowRadius=V.radius,Z.shadowMapSize=V.mapSize,Z.shadowCameraNear=V.camera.near,Z.shadowCameraFar=V.camera.far,n.pointShadow[g]=Z,n.pointShadowMap[g]=X,n.pointShadowMatrix[g]=D.shadow.matrix,M++}n.point[g]=B,g++}else if(D.isHemisphereLight){let B=e.get(D);B.skyColor.copy(D.color).multiplyScalar(z),B.groundColor.copy(D.groundColor).multiplyScalar(z),n.hemi[y]=B,y++}}v>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ce.LTC_FLOAT_1,n.rectAreaLTC2=Ce.LTC_FLOAT_2):(n.rectAreaLTC1=Ce.LTC_HALF_1,n.rectAreaLTC2=Ce.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;let T=n.hash;(T.sunLength!==d||T.directionalLength!==p||T.pointLength!==g||T.spotLength!==_||T.rectAreaLength!==v||T.hemiLength!==y||T.numSunShadows!==m||T.numDirectionalShadows!==S||T.numPointShadows!==M||T.numSpotShadows!==b||T.numSpotMaps!==w)&&(n.sun.length=d,n.directional.length=p,n.spot.length=_,n.rectArea.length=v,n.point.length=g,n.hemi.length=y,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=b,n.spotShadowMap.length=b,n.spotLightMatrix.length=b+w-R,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=R,T.sunLength=d,T.directionalLength=p,T.pointLength=g,T.spotLength=_,T.rectAreaLength=v,T.hemiLength=y,T.numSunShadows=m,T.numDirectionalShadows=S,T.numPointShadows=M,T.numSpotShadows=b,T.numSpotMaps=w,n.version=I1++)}function c(l,u){let h=0,f=0,d=0,m=0,x=0,p=0,g=u.matrixWorldInverse;for(let _=0,v=l.length;_<v;_++){let y=l[_];if(y.isSunLight){let S=n.sun[h];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(g),h++}else if(y.isDirectionalLight){let S=n.directional[f];S.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),f++}else if(y.isSpotLight){let S=n.spot[m];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),S.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),m++}else if(y.isRectAreaLight){let S=n.rectArea[x];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),S.halfWidth.set(y.width*.5,0,0),S.halfHeight.set(0,y.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),x++}else if(y.isPointLight){let S=n.point[d];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){let S=n.hemi[p];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(g),p++}}}return{setup:o,setupView:c,state:n}}function _0(i){let e=new D1(i),t=[],n=[],s=[];function r(h){u.camera=h,t.length=0,n.length=0,s.length=0}function a(h){h.isLightProbeGrid?s.push(h):t.push(h)}function o(h){n.push(h)}function c(){e.setup(t),s.sort((h,f)=>h.priority-f.priority||h.id-f.id)}function l(h){e.setupView(t,h)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function N1(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new _0(i),e.set(s,[o])):r>=a.length?(o=new _0(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var F1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,O1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,k1=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],U1=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],y0=new Ue,tc=new N,nd=new N;function B1(i,e,t){let n=new Ms,s=new Ge,r=new Ge,a=new ft,o=new Cl,c=new Pl,l={},u=t.maxTextureSize,h={[jn]:pn,[pn]:jn,[Nn]:Nn},f=new Ki({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ge},radius:{value:4}},vertexShader:F1,fragmentShader:O1}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let m=new En;m.setAttribute("position",new Ht(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Ct(m,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Mr;let g=this.type;this.render=function(M,b,w){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||M.length===0)return;this.type===gg&&(ze("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Mr);let R=i.getRenderTarget(),T=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),L=i.state;L.setBlending(wr),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let D=g!==this.type;D&&b.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(z=>z.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,z=M.length;O<z;O++){let J=M[O],X=J.shadow;if(X===void 0){ze("WebGLShadowMap:",J,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);let B=X.getFrameExtents();s.multiply(B),r.copy(X.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/B.x),s.x=r.x*B.x,X.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/B.y),s.y=r.y*B.y,X.mapSize.y=r.y));let V=i.state.buffers.depth.getReversed();if(X.camera._reversedDepth=V,X.map===null||D===!0){if(X.map!==null&&(X.map.depthTexture!==null&&(X.map.depthTexture.dispose(),X.map.depthTexture=null),X.map.dispose()),this.type===Ma){if(J.isPointLight){ze("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}X.map=new di(s.x,s.y,{format:Zs,type:Di,minFilter:nn,magFilter:nn,generateMipmaps:!1}),X.map.texture.name=J.name+".shadowMap",X.map.depthTexture=new Ts(s.x,s.y,An),X.map.depthTexture.name=J.name+".shadowMapDepth",X.map.depthTexture.format=Wi,X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Gt,X.map.depthTexture.magFilter=Gt}else J.isPointLight?(X.map=new ic(s.x),X.map.depthTexture=new Lo(s.x,wi)):(X.map=new di(s.x,s.y),X.map.depthTexture=new Ts(s.x,s.y,wi)),X.map.depthTexture.name=J.name+".shadowMap",X.map.depthTexture.format=Wi,this.type===Mr?(X.map.depthTexture.compareFunction=V?Wf:Hf,X.map.depthTexture.minFilter=nn,X.map.depthTexture.magFilter=nn):(X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Gt,X.map.depthTexture.magFilter=Gt);X.camera.updateProjectionMatrix()}X.map.isWebGLCubeRenderTarget!==!0&&(X.map.width!==s.x||X.map.height!==s.y)&&X.map.setSize(s.x,s.y);let Z=X.map.isWebGLCubeRenderTarget?6:X.getViewportCount();J.isPointLight!==!0&&X.updateMatrices(J,w);let re=(X.camera.layers.mask&4294967294)!==0?X.camera.layers:w.layers;for(let he=0;he<Z;he++){let Ae=X.getCamera(he);if(J.isPointLight){let U=X.camera,Y=X.matrix,te=J.distance||U.far;te!==U.far&&(U.far=te,U.updateProjectionMatrix()),tc.setFromMatrixPosition(J.matrixWorld),U.position.copy(tc),nd.copy(U.position),nd.add(k1[he]),U.up.copy(U1[he]),U.lookAt(nd),U.updateMatrixWorld(),Y.makeTranslation(-tc.x,-tc.y,-tc.z),y0.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),X._frustum.setFromProjectionMatrix(y0,U.coordinateSystem,U.reversedDepth)}if(X.map.isWebGLCubeRenderTarget)i.setRenderTarget(X.map,he),i.clear();else{he===0&&(i.setRenderTarget(X.map),i.clear());let U=X.getViewport(he);a.set(r.x*U.x,r.y*U.y,r.x*U.z,r.y*U.w),L.viewport(a)}n=X.getFrustum(he),y(b,w,Ae,J,re,this.type)}X.isPointLightShadow!==!0&&this.type===Ma&&_(X,w),X.needsUpdate=!1}g=this.type,p.needsUpdate=!1,i.setRenderTarget(R,T,P)};function _(M,b){let w=e.update(x);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,d.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),M.mapPass===null?M.mapPass=new di(s.x,s.y,{format:Zs,type:Di}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),f.uniforms.shadow_pass.value=M.map.depthTexture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(b,null,w,f,x,null),d.uniforms.shadow_pass.value=M.mapPass.texture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(b,null,w,d,x,null)}function v(M,b,w,R){let T=null,P=w.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)T=P;else if(T=w.isPointLight===!0?c:o,i.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0||b.alphaToCoverage===!0){let L=T.uuid,D=b.uuid,O=l[L];O===void 0&&(O={},l[L]=O);let z=O[D];z===void 0&&(z=T.clone(),O[D]=z,b.addEventListener("dispose",S)),T=z}if(T.visible=b.visible,T.wireframe=b.wireframe,R===Ma?T.side=b.shadowSide!==null?b.shadowSide:b.side:T.side=b.shadowSide!==null?b.shadowSide:h[b.side],T.alphaMap=b.alphaMap,T.alphaTest=b.alphaToCoverage===!0?.5:b.alphaTest,T.map=b.map,T.clipShadows=b.clipShadows,T.clippingPlanes=b.clippingPlanes,T.clipIntersection=b.clipIntersection,T.displacementMap=b.displacementMap,T.displacementScale=b.displacementScale,T.displacementBias=b.displacementBias,T.wireframeLinewidth=b.wireframeLinewidth,T.linewidth=b.linewidth,w.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let L=i.properties.get(T);L.light=w}return T}function y(M,b,w,R,T,P){if(M.visible===!1)return;if(M.layers.test(T)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&P===Ma)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,M.matrixWorld);let O=e.update(M),z=M.material;if(Array.isArray(z)){let J=O.groups;for(let X=0,B=J.length;X<B;X++){let V=J[X],Z=z[V.materialIndex];if(Z&&Z.visible){let re=v(M,Z,R,P);M.onBeforeShadow(i,M,b,w,O,re,V),i.renderBufferDirect(w,null,O,re,M,V),M.onAfterShadow(i,M,b,w,O,re,V)}}}else if(z.visible){let J=v(M,z,R,P);M.onBeforeShadow(i,M,b,w,O,J,null),i.renderBufferDirect(w,null,O,J,M,null),M.onAfterShadow(i,M,b,w,O,J,null)}}let D=M.children;for(let O=0,z=D.length;O<z;O++)y(D[O],b,w,R,T,P)}function S(M){M.target.removeEventListener("dispose",S);for(let w in l){let R=l[w],T=M.target.uuid;T in R&&(R[T].dispose(),delete R[T])}}}function z1(i,e){function t(){let F=!1,Q=new ft,le=null,fe=new ft(0,0,0,0);return{setMask:function(Se){le!==Se&&!F&&(i.colorMask(Se,Se,Se,Se),le=Se)},setLocked:function(Se){F=Se},setClear:function(Se,Te,Be,oe,Ke){Ke===!0&&(Se*=oe,Te*=oe,Be*=oe),Q.set(Se,Te,Be,oe),fe.equals(Q)===!1&&(i.clearColor(Se,Te,Be,oe),fe.copy(Q))},reset:function(){F=!1,le=null,fe.set(-1,0,0,0)}}}function n(){let F=!1,Q=!1,le=null,fe=null,Se=null;return{setReversed:function(Te){if(Q!==Te){let Be=e.get("EXT_clip_control");Te?Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.ZERO_TO_ONE_EXT):Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.NEGATIVE_ONE_TO_ONE_EXT),Q=Te;let oe=Se;Se=null,this.setClear(oe)}},getReversed:function(){return Q},setTest:function(Te){Te?ce(i.DEPTH_TEST):Pe(i.DEPTH_TEST)},setMask:function(Te){le!==Te&&!F&&(i.depthMask(Te),le=Te)},setFunc:function(Te){if(Q&&(Te=Yg[Te]),fe!==Te){switch(Te){case gl:i.depthFunc(i.NEVER);break;case bl:i.depthFunc(i.ALWAYS);break;case xl:i.depthFunc(i.LESS);break;case ia:i.depthFunc(i.LEQUAL);break;case _l:i.depthFunc(i.EQUAL);break;case yl:i.depthFunc(i.GEQUAL);break;case vl:i.depthFunc(i.GREATER);break;case Sl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}fe=Te}},setLocked:function(Te){F=Te},setClear:function(Te){Se!==Te&&(Se=Te,Q&&(Te=1-Te),i.clearDepth(Te))},reset:function(){F=!1,le=null,fe=null,Se=null,Q=!1}}}function s(){let F=!1,Q=null,le=null,fe=null,Se=null,Te=null,Be=null,oe=null,Ke=null;return{setTest:function(Fe){F||(Fe?ce(i.STENCIL_TEST):Pe(i.STENCIL_TEST))},setMask:function(Fe){Q!==Fe&&!F&&(i.stencilMask(Fe),Q=Fe)},setFunc:function(Fe,Ee,et){(le!==Fe||fe!==Ee||Se!==et)&&(i.stencilFunc(Fe,Ee,et),le=Fe,fe=Ee,Se=et)},setOp:function(Fe,Ee,et){(Te!==Fe||Be!==Ee||oe!==et)&&(i.stencilOp(Fe,Ee,et),Te=Fe,Be=Ee,oe=et)},setLocked:function(Fe){F=Fe},setClear:function(Fe){Ke!==Fe&&(i.clearStencil(Fe),Ke=Fe)},reset:function(){F=!1,Q=null,le=null,fe=null,Se=null,Te=null,Be=null,oe=null,Ke=null}}}let r=new t,a=new n,o=new s,c={},l=new WeakMap,u={},h={},f={},d=new WeakMap,m=[],x=null,p=!1,g=null,_=null,v=null,y=null,S=null,M=null,b=null,w=new Ne(0,0,0),R=0,T=!1,P=null,L=null,D=null,O=null,z=null,J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,B=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(B=parseFloat(/^WebGL (\d)/.exec(V)[1]),X=B>=1):V.indexOf("OpenGL ES")!==-1&&(B=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),X=B>=2);let Z=null,re={},he=i.getParameter(i.SCISSOR_BOX),Ae=i.getParameter(i.VIEWPORT),U=new ft().fromArray(he),Y=new ft().fromArray(Ae);function te(F,Q,le,fe){let Se=new Uint8Array(4),Te=i.createTexture();i.bindTexture(F,Te),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Be=0;Be<le;Be++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(Q,0,i.RGBA,1,1,fe,0,i.RGBA,i.UNSIGNED_BYTE,Se):i.texImage2D(Q+Be,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Se);return Te}let ue={};ue[i.TEXTURE_2D]=te(i.TEXTURE_2D,i.TEXTURE_2D,1),ue[i.TEXTURE_CUBE_MAP]=te(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[i.TEXTURE_2D_ARRAY]=te(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ue[i.TEXTURE_3D]=te(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ce(i.DEPTH_TEST),a.setFunc(ia),Bt(!1),ri(Sf),ce(i.CULL_FACE),qt(wr);function ce(F){u[F]!==!0&&(i.enable(F),u[F]=!0)}function Pe(F){u[F]!==!1&&(i.disable(F),u[F]=!1)}function lt(F,Q){return F===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===Q&&f[i.READ_FRAMEBUFFER]===Q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,Q),f[i.DRAW_FRAMEBUFFER]=Q,f[i.READ_FRAMEBUFFER]=Q,!0):f[F]===Q?!1:(i.bindFramebuffer(F,Q),f[F]=Q,!0)}function we(F){return F===i.FRAMEBUFFER&&(F=i.DRAW_FRAMEBUFFER),f[F]||null}function Qe(F,Q){let le=m,fe=!1;if(F){le=d.get(Q),le===void 0&&(le=[],d.set(Q,le));let Se=F.textures;if(le.length!==Se.length||le[0]!==i.COLOR_ATTACHMENT0){for(let Te=0,Be=Se.length;Te<Be;Te++)le[Te]=i.COLOR_ATTACHMENT0+Te;le.length=Se.length,fe=!0}}else le[0]!==i.BACK&&(le[0]=i.BACK,fe=!0);fe&&i.drawBuffers(le)}function pt(F){return x!==F?(i.useProgram(F),x=F,!0):!1}let it={[Tr]:i.FUNC_ADD,[xg]:i.FUNC_SUBTRACT,[_g]:i.FUNC_REVERSE_SUBTRACT};it[yg]=i.MIN,it[vg]=i.MAX;let hn={[Sg]:i.ZERO,[Mg]:i.ONE,[wg]:i.SRC_COLOR,[Af]:i.SRC_ALPHA,[Pg]:i.SRC_ALPHA_SATURATE,[Rg]:i.DST_COLOR,[Ag]:i.DST_ALPHA,[Tg]:i.ONE_MINUS_SRC_COLOR,[Ef]:i.ONE_MINUS_SRC_ALPHA,[Cg]:i.ONE_MINUS_DST_COLOR,[Eg]:i.ONE_MINUS_DST_ALPHA,[Ig]:i.CONSTANT_COLOR,[Lg]:i.ONE_MINUS_CONSTANT_COLOR,[Dg]:i.CONSTANT_ALPHA,[Ng]:i.ONE_MINUS_CONSTANT_ALPHA};function qt(F,Q,le,fe,Se,Te,Be,oe,Ke,Fe){if(F===wr){p===!0&&(Pe(i.BLEND),p=!1);return}if(p===!1&&(ce(i.BLEND),p=!0),F!==bg){if(F!==g||Fe!==T){if((_!==Tr||S!==Tr)&&(i.blendEquation(i.FUNC_ADD),_=Tr,S=Tr),Fe)switch(F){case wa:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mf:i.blendFunc(i.ONE,i.ONE);break;case wf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Tf:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Xe("WebGLState: Invalid blending: ",F);break}else switch(F){case wa:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Mf:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case wf:Xe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Tf:Xe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Xe("WebGLState: Invalid blending: ",F);break}v=null,y=null,M=null,b=null,w.set(0,0,0),R=0,g=F,T=Fe}return}Se=Se||Q,Te=Te||le,Be=Be||fe,(Q!==_||Se!==S)&&(i.blendEquationSeparate(it[Q],it[Se]),_=Q,S=Se),(le!==v||fe!==y||Te!==M||Be!==b)&&(i.blendFuncSeparate(hn[le],hn[fe],hn[Te],hn[Be]),v=le,y=fe,M=Te,b=Be),(oe.equals(w)===!1||Ke!==R)&&(i.blendColor(oe.r,oe.g,oe.b,Ke),w.copy(oe),R=Ke),g=F,T=!1}function Yn(F,Q){F.side===Nn?Pe(i.CULL_FACE):ce(i.CULL_FACE);let le=F.side===pn;Q&&(le=!le),Bt(le),F.blending===wa&&F.transparent===!1?qt(wr):qt(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let fe=F.stencilWrite;o.setTest(fe),fe&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),ot(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ce(i.SAMPLE_ALPHA_TO_COVERAGE):Pe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Bt(F){P!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),P=F)}function ri(F){F!==pg?(ce(i.CULL_FACE),F!==L&&(F===Sf?i.cullFace(i.BACK):F===mg?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Pe(i.CULL_FACE),L=F}function an(F){F!==D&&(X&&i.lineWidth(F),D=F)}function ot(F,Q,le){F?(ce(i.POLYGON_OFFSET_FILL),(O!==Q||z!==le)&&(O=Q,z=le,a.getReversed()&&(Q=-Q,le=-le),i.polygonOffset(Q,le))):Pe(i.POLYGON_OFFSET_FILL)}function Pn(F){F?ce(i.SCISSOR_TEST):Pe(i.SCISSOR_TEST)}function ht(F){F===void 0&&(F=i.TEXTURE0+J-1),Z!==F&&(i.activeTexture(F),Z=F)}function G(F,Q,le){le===void 0&&(Z===null?le=i.TEXTURE0+J-1:le=Z);let fe=re[le];fe===void 0&&(fe={type:void 0,texture:void 0},re[le]=fe),(fe.type!==F||fe.texture!==Q)&&(Z!==le&&(i.activeTexture(le),Z=le),i.bindTexture(F,Q||ue[F]),fe.type=F,fe.texture=Q)}function Kt(){let F=re[Z];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function At(){try{i.compressedTexImage2D(...arguments)}catch(F){Xe("WebGLState:",F)}}function Nt(){try{i.compressedTexImage3D(...arguments)}catch(F){Xe("WebGLState:",F)}}function _e(){try{i.texSubImage2D(...arguments)}catch(F){Xe("WebGLState:",F)}}function Xt(){try{i.texSubImage3D(...arguments)}catch(F){Xe("WebGLState:",F)}}function We(){try{i.compressedTexSubImage2D(...arguments)}catch(F){Xe("WebGLState:",F)}}function je(){try{i.compressedTexSubImage3D(...arguments)}catch(F){Xe("WebGLState:",F)}}function I(){try{i.texStorage2D(...arguments)}catch(F){Xe("WebGLState:",F)}}function A(){try{i.texStorage3D(...arguments)}catch(F){Xe("WebGLState:",F)}}function W(){try{i.texImage2D(...arguments)}catch(F){Xe("WebGLState:",F)}}function ae(){try{i.texImage3D(...arguments)}catch(F){Xe("WebGLState:",F)}}function ie(F){return h[F]!==void 0?h[F]:i.getParameter(F)}function be(F,Q){h[F]!==Q&&(i.pixelStorei(F,Q),h[F]=Q)}function ye(F){U.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),U.copy(F))}function ee(F){Y.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),Y.copy(F))}function ne(F,Q){let le=l.get(Q);le===void 0&&(le=new WeakMap,l.set(Q,le));let fe=le.get(F);fe===void 0&&(fe=i.getUniformBlockIndex(Q,F.name),i.uniformBlockBinding(Q,fe,fe),le.set(F,fe))}function pe(F,Q,le){let Se=l.get(Q).get(F);c[Se]!==le&&(i.bindBufferBase(i.UNIFORM_BUFFER,Se,le),c[Se]=le)}function Ie(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},h={},Z=null,re={},f={},c={},d=new WeakMap,m=[],x=null,p=!1,g=null,_=null,v=null,y=null,S=null,M=null,b=null,w=new Ne(0,0,0),R=0,T=!1,P=null,L=null,D=null,O=null,z=null,U.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ce,disable:Pe,bindFramebuffer:lt,getBoundFramebuffer:we,drawBuffers:Qe,useProgram:pt,setBlending:qt,setMaterial:Yn,setFlipSided:Bt,setCullFace:ri,setLineWidth:an,setPolygonOffset:ot,setScissorTest:Pn,activeTexture:ht,bindTexture:G,unbindTexture:Kt,compressedTexImage2D:At,compressedTexImage3D:Nt,texImage2D:W,texImage3D:ae,pixelStorei:be,getParameter:ie,updateUBOMapping:ne,uniformBlockBinding:pe,texStorage2D:I,texStorage3D:A,texSubImage2D:_e,texSubImage3D:Xt,compressedTexSubImage2D:We,compressedTexSubImage3D:je,scissor:ye,viewport:ee,reset:Ie}}function G1(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ge,u=new WeakMap,h=new Set,f,d=new WeakMap,m=new Set,x=new FinalizationRegistry(I=>m.delete(I)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,A){return p?new OffscreenCanvas(I,A):aa("canvas")}function _(I,A,W){let ae=1,ie=je(I);if((ie.width>W||ie.height>W)&&(ae=W/Math.max(ie.width,ie.height)),ae<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let be=Math.floor(ae*ie.width),ye=Math.floor(ae*ie.height);f===void 0&&(f=g(be,ye));let ee=A?g(be,ye):f;return ee.width=be,ee.height=ye,ee.getContext("2d").drawImage(I,0,0,be,ye),ze("WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+be+"x"+ye+")."),ee}else return"data"in I&&ze("WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),I;return I}function v(I){return I.type===An&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:I.generateMipmaps}function y(I){i.generateMipmap(I)}function S(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(I,A,W,ae,ie,be=!1){if(I!==null){if(i[I]!==void 0)return i[I];ze("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let ye;ae&&(ye=e.get("EXT_texture_norm16"),ye||ze("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ee=A;if(A===i.RED&&(W===i.FLOAT&&(ee=i.R32F),W===i.HALF_FLOAT&&(ee=i.R16F),W===i.UNSIGNED_BYTE&&(ee=i.R8),W===i.UNSIGNED_SHORT&&ye&&(ee=ye.R16_EXT),W===i.SHORT&&ye&&(ee=ye.R16_SNORM_EXT)),A===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&(ee=i.R8UI),W===i.UNSIGNED_SHORT&&(ee=i.R16UI),W===i.UNSIGNED_INT&&(ee=i.R32UI),W===i.BYTE&&(ee=i.R8I),W===i.SHORT&&(ee=i.R16I),W===i.INT&&(ee=i.R32I)),A===i.RG&&(W===i.FLOAT&&(ee=i.RG32F),W===i.HALF_FLOAT&&(ee=i.RG16F),W===i.UNSIGNED_BYTE&&(ee=i.RG8),W===i.UNSIGNED_SHORT&&ye&&(ee=ye.RG16_EXT),W===i.SHORT&&ye&&(ee=ye.RG16_SNORM_EXT)),A===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&(ee=i.RG8UI),W===i.UNSIGNED_SHORT&&(ee=i.RG16UI),W===i.UNSIGNED_INT&&(ee=i.RG32UI),W===i.BYTE&&(ee=i.RG8I),W===i.SHORT&&(ee=i.RG16I),W===i.INT&&(ee=i.RG32I)),A===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&(ee=i.RGB8UI),W===i.UNSIGNED_SHORT&&(ee=i.RGB16UI),W===i.UNSIGNED_INT&&(ee=i.RGB32UI),W===i.BYTE&&(ee=i.RGB8I),W===i.SHORT&&(ee=i.RGB16I),W===i.INT&&(ee=i.RGB32I)),A===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&(ee=i.RGBA8UI),W===i.UNSIGNED_SHORT&&(ee=i.RGBA16UI),W===i.UNSIGNED_INT&&(ee=i.RGBA32UI),W===i.BYTE&&(ee=i.RGBA8I),W===i.SHORT&&(ee=i.RGBA16I),W===i.INT&&(ee=i.RGBA32I)),A===i.RGB&&(W===i.UNSIGNED_SHORT&&ye&&(ee=ye.RGB16_EXT),W===i.SHORT&&ye&&(ee=ye.RGB16_SNORM_EXT),W===i.UNSIGNED_INT_5_9_9_9_REV&&(ee=i.RGB9_E5),W===i.UNSIGNED_INT_10F_11F_11F_REV&&(ee=i.R11F_G11F_B10F)),A===i.RGBA){let ne=be?Mo:rt.getTransfer(ie);W===i.FLOAT&&(ee=i.RGBA32F),W===i.HALF_FLOAT&&(ee=i.RGBA16F),W===i.UNSIGNED_BYTE&&(ee=ne===Rt?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT&&ye&&(ee=ye.RGBA16_EXT),W===i.SHORT&&ye&&(ee=ye.RGBA16_SNORM_EXT),W===i.UNSIGNED_SHORT_4_4_4_4&&(ee=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&(ee=i.RGB5_A1)}return(ee===i.R16F||ee===i.R32F||ee===i.RG16F||ee===i.RG32F||ee===i.RGBA16F||ee===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function b(I,A){let W;return I?A===null||A===wi||A===Ar?W=i.DEPTH24_STENCIL8:A===An?W=i.DEPTH32F_STENCIL8:A===Aa&&(W=i.DEPTH24_STENCIL8,ze("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===wi||A===Ar?W=i.DEPTH_COMPONENT24:A===An?W=i.DEPTH_COMPONENT32F:A===Aa&&(W=i.DEPTH_COMPONENT16),W}function w(I,A){return v(I)===!0||I.isFramebufferTexture&&I.minFilter!==Gt&&I.minFilter!==nn?Math.log2(Math.max(A.width,A.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?A.mipmaps.length:1}function R(I){let A=new WeakRef(I);n.get(I).__ref=A,m.add(A),x.register(I,A,A)}function T(I){let A=n.get(I).__ref;A!==void 0&&(m.delete(A),x.unregister(A))}function P(I){D(I.target)}function L(I){O(I.target)}function D(I){I.removeEventListener("dispose",P),T(I),J(I),I.isVideoTexture&&u.delete(I),I.isHTMLTexture&&h.delete(I)}function O(I){I.removeEventListener("dispose",L),T(I),B(I)}function z(){for(let I of m){let A=I.deref();A!==void 0&&(A.isRenderTarget===!0?O(A):D(A))}m.clear(),h.clear()}function J(I){let A=n.get(I);if(A.__webglInit===void 0)return;let W=I.source,ae=d.get(W);if(ae){let ie=ae[A.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&X(I),Object.keys(ae).length===0&&d.delete(W)}n.remove(I)}function X(I){let A=n.get(I);i.deleteTexture(A.__webglTexture);let W=I.source,ae=d.get(W);delete ae[A.__cacheKey],a.memory.textures--}function B(I){let A=n.get(I);A.__depthDisposeCallback&&A.__depthDisposeCallback();let W=I.depthTexture;if(W&&W.renderTarget===I&&D(W),I.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++){if(Array.isArray(A.__webglFramebuffer[ie]))for(let be=0;be<A.__webglFramebuffer[ie].length;be++)i.deleteFramebuffer(A.__webglFramebuffer[ie][be]);else i.deleteFramebuffer(A.__webglFramebuffer[ie]);A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer[ie])}else{if(Array.isArray(A.__webglFramebuffer))for(let ie=0;ie<A.__webglFramebuffer.length;ie++)i.deleteFramebuffer(A.__webglFramebuffer[ie]);else i.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&i.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let ie=0;ie<A.__webglColorRenderbuffer.length;ie++)A.__webglColorRenderbuffer[ie]&&i.deleteRenderbuffer(A.__webglColorRenderbuffer[ie]);A.__webglDepthRenderbuffer&&i.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let ae=I.textures;for(let ie=0,be=ae.length;ie<be;ie++){let ye=n.get(ae[ie]);ye.__webglTexture&&(i.deleteTexture(ye.__webglTexture),a.memory.textures--),n.remove(ae[ie])}n.remove(I)}let V=0;function Z(){V=0}function re(){return V}function he(I){V=I}function Ae(){let I=V;return I>=s.maxTextures&&ze("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),V+=1,I}function U(I){let A=[];return A.push(I.wrapS),A.push(I.wrapT),A.push(I.wrapR||0),A.push(I.magFilter),A.push(I.minFilter),A.push(I.anisotropy),A.push(I.internalFormat),A.push(I.format),A.push(I.type),A.push(I.generateMipmaps),A.push(I.mipmapsAutoUpdate),A.push(I.premultiplyAlpha),A.push(I.flipY),A.push(I.unpackAlignment),A.push(I.colorSpace),A.join()}function Y(I,A){let W=n.get(I);if(I.isVideoTexture&&Xt(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&W.__version!==I.version){let ae=I.image;if(ae===null)ze("WebGLRenderer: Texture marked for update but no image data found.");else if(ae.complete===!1)ze("WebGLRenderer: Texture marked for update but image is incomplete");else{qt(W,I,A);return}}else I.isExternalTexture&&(W.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+A)}function te(I,A){let W=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){qt(W,I,A);return}else I.isExternalTexture&&(W.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+A)}function ue(I,A){let W=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&W.__version!==I.version){qt(W,I,A);return}t.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+A)}function ce(I,A){let W=n.get(I);if(I.version>0&&W.__version!==I.version){Yn(W,I,A);return}t.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+A)}let Pe={[Hi]:i.REPEAT,[vi]:i.CLAMP_TO_EDGE,[sa]:i.MIRRORED_REPEAT},lt={[Gt]:i.NEAREST,[Ta]:i.NEAREST_MIPMAP_NEAREST,[qo]:i.NEAREST_MIPMAP_LINEAR,[nn]:i.LINEAR,[Bl]:i.LINEAR_MIPMAP_NEAREST,[ni]:i.LINEAR_MIPMAP_LINEAR},we={[Gg]:i.NEVER,[qf]:i.ALWAYS,[Vg]:i.LESS,[Hf]:i.LEQUAL,[Hg]:i.EQUAL,[Wf]:i.GEQUAL,[Wg]:i.GREATER,[qg]:i.NOTEQUAL};function Qe(I,A){let W=A.magFilter,ae=A.minFilter;if(A.type===An&&A.format!==Wi&&A.format!==$i&&e.has("OES_texture_float_linear")===!1&&((W!==Gt||ae!==Gt&&ae!==Ta)&&Mi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),W=Gt,ae=ae!==Gt&&ae!==nn&&A.mipmaps.length>0?Ta:Gt),i.texParameteri(I,i.TEXTURE_WRAP_S,Pe[A.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,Pe[A.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,Pe[A.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,lt[W]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,lt[ae]),A.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,we[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Gt||A.minFilter!==qo&&A.minFilter!==ni||A.type===An&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){let ie=e.get("EXT_texture_filter_anisotropic");i.texParameterf(I,ie.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function pt(I,A){let W=!1;I.__webglInit===void 0&&(I.__webglInit=!0,A.addEventListener("dispose",P),R(A));let ae=A.source,ie=d.get(ae);ie===void 0&&(ie={},d.set(ae,ie));let be=U(A);if(be!==I.__cacheKey){ie[be]===void 0&&(ie[be]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,W=!0),ie[be].usedTimes++;let ye=ie[I.__cacheKey];ye!==void 0&&(ie[I.__cacheKey].usedTimes--,ye.usedTimes===0&&X(A)),I.__cacheKey=be,I.__webglTexture=ie[be].texture}return W}function it(I,A,W){return Math.floor(Math.floor(I/W)/A)}function hn(I,A,W,ae){let be=I.updateRanges;if(be.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,A.width,A.height,W,ae,A.data);else{be.sort((Ie,F)=>Ie.start-F.start);let ye=0;for(let Ie=1;Ie<be.length;Ie++){let F=be[ye],Q=be[Ie],le=F.start+F.count,fe=it(Q.start,A.width,4),Se=it(F.start,A.width,4);Q.start<=le+1&&fe===Se&&it(Q.start+Q.count-1,A.width,4)===fe?F.count=Math.max(F.count,Q.start+Q.count-F.start):(++ye,be[ye]=Q)}be.length=ye+1;let ee=t.getParameter(i.UNPACK_ROW_LENGTH),ne=t.getParameter(i.UNPACK_SKIP_PIXELS),pe=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,A.width);for(let Ie=0,F=be.length;Ie<F;Ie++){let Q=be[Ie],le=Math.floor(Q.start/4),fe=Math.ceil(Q.count/4),Se=le%A.width,Te=Math.floor(le/A.width),Be=fe,oe=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,Se),t.pixelStorei(i.UNPACK_SKIP_ROWS,Te),t.texSubImage2D(i.TEXTURE_2D,0,Se,Te,Be,oe,W,ae,A.data)}I.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,ee),t.pixelStorei(i.UNPACK_SKIP_PIXELS,ne),t.pixelStorei(i.UNPACK_SKIP_ROWS,pe)}}function qt(I,A,W){let ae=i.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(ae=i.TEXTURE_2D_ARRAY),A.isData3DTexture&&(ae=i.TEXTURE_3D);let ie=pt(I,A),be=A.source;t.bindTexture(ae,I.__webglTexture,i.TEXTURE0+W);let ye=n.get(be);if(be.version!==ye.__version||ie===!0){if(t.activeTexture(i.TEXTURE0+W),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let oe=rt.getPrimaries(rt.workingColorSpace),Ke=A.colorSpace===si?null:rt.getPrimaries(A.colorSpace),Fe=A.colorSpace===si||oe===Ke?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe)}t.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment);let ne=_(A.image,!1,s.maxTextureSize);ne=We(A,ne);let pe=r.convert(A.format,A.colorSpace),Ie=r.convert(A.type),F=M(A.internalFormat,pe,Ie,A.normalized,A.colorSpace,A.isVideoTexture);Qe(ae,A);let Q,le=A.mipmaps,fe=A.isVideoTexture!==!0,Se=ye.__version===void 0||ie===!0,Te=be.dataReady,Be=w(A,ne);if(A.isDepthTexture)F=b(A.format===$i,A.type),Se&&(fe?t.texStorage2D(i.TEXTURE_2D,1,F,ne.width,ne.height):t.texImage2D(i.TEXTURE_2D,0,F,ne.width,ne.height,0,pe,Ie,null));else if(A.isDataTexture)if(le.length>0){fe&&Se&&t.texStorage2D(i.TEXTURE_2D,Be,F,le[0].width,le[0].height);for(let oe=0,Ke=le.length;oe<Ke;oe++)Q=le[oe],fe?Te&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,Q.width,Q.height,pe,Ie,Q.data):t.texImage2D(i.TEXTURE_2D,oe,F,Q.width,Q.height,0,pe,Ie,Q.data);A.generateMipmaps=!1}else fe?(Se&&t.texStorage2D(i.TEXTURE_2D,Be,F,ne.width,ne.height),Te&&hn(A,ne,pe,Ie)):t.texImage2D(i.TEXTURE_2D,0,F,ne.width,ne.height,0,pe,Ie,ne.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){fe&&Se&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Be,F,le[0].width,le[0].height,ne.depth);for(let oe=0,Ke=le.length;oe<Ke;oe++)if(Q=le[oe],A.format!==Qn)if(pe!==null)if(fe){if(Te)if(A.layerUpdates.size>0){let Fe=ed(Q.width,Q.height,A.format,A.type);for(let Ee of A.layerUpdates){let et=Q.data.subarray(Ee*Fe/Q.data.BYTES_PER_ELEMENT,(Ee+1)*Fe/Q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,Ee,Q.width,Q.height,1,pe,et)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,0,Q.width,Q.height,ne.depth,pe,Q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,oe,F,Q.width,Q.height,ne.depth,0,Q.data,0,0);else ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else fe?Te&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,0,Q.width,Q.height,ne.depth,pe,Ie,Q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,oe,F,Q.width,Q.height,ne.depth,0,pe,Ie,Q.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{fe&&Se&&t.texStorage2D(i.TEXTURE_2D,Be,F,le[0].width,le[0].height);for(let oe=0,Ke=le.length;oe<Ke;oe++)Q=le[oe],A.format!==Qn?pe!==null?fe?Te&&t.compressedTexSubImage2D(i.TEXTURE_2D,oe,0,0,Q.width,Q.height,pe,Q.data):t.compressedTexImage2D(i.TEXTURE_2D,oe,F,Q.width,Q.height,0,Q.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):fe?Te&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,Q.width,Q.height,pe,Ie,Q.data):t.texImage2D(i.TEXTURE_2D,oe,F,Q.width,Q.height,0,pe,Ie,Q.data)}else if(A.isDataArrayTexture)if(fe){if(Se&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Be,F,ne.width,ne.height,ne.depth),Te)if(A.layerUpdates.size>0){let oe=ed(ne.width,ne.height,A.format,A.type);for(let Ke of A.layerUpdates){let Fe=ne.data.subarray(Ke*oe/ne.data.BYTES_PER_ELEMENT,(Ke+1)*oe/ne.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ke,ne.width,ne.height,1,pe,Ie,Fe)}A.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,pe,Ie,ne.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,F,ne.width,ne.height,ne.depth,0,pe,Ie,ne.data);else if(A.isData3DTexture)fe?(Se&&t.texStorage3D(i.TEXTURE_3D,Be,F,ne.width,ne.height,ne.depth),Te&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,pe,Ie,ne.data)):t.texImage3D(i.TEXTURE_3D,0,F,ne.width,ne.height,ne.depth,0,pe,Ie,ne.data);else if(A.isFramebufferTexture){if(Se)if(fe)t.texStorage2D(i.TEXTURE_2D,Be,F,ne.width,ne.height);else{let oe=ne.width,Ke=ne.height;for(let Fe=0;Fe<Be;Fe++)t.texImage2D(i.TEXTURE_2D,Fe,F,oe,Ke,0,pe,Ie,null),oe>>=1,Ke>>=1}}else if(A.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let oe=i.canvas;if(oe.getAttribute("content")!=="drawable"&&oe.setAttribute("content","drawable"),ne.hasAttribute("drawable")||ne.setAttribute("drawable",""),ne.parentNode!==oe){oe.appendChild(ne),h.add(A),oe.onpaint=et=>{let Yt=et.changedElements;for(let Jn of h)Yt.includes(Jn.image)&&(Jn.needsUpdate=!0)},oe.requestPaint();return}let Ke;try{Ke=oe.getElementImageDefaultSize(ne)}catch(et){if(et.name!=="InvalidStateError")throw et;oe.requestPaint();return}let Fe=Math.ceil(Ke.width),Ee=Math.ceil(Ke.height);if(Fe===0||Ee===0)return;(Se||I.__width!==Fe||I.__height!==Ee)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Fe,Ee,0,i.RGBA,i.UNSIGNED_BYTE,null),I.__width=Fe,I.__height=Ee),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,ne,{width:Fe,height:Ee}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(le.length>0){if(fe&&Se){let oe=je(le[0]);t.texStorage2D(i.TEXTURE_2D,Be,F,oe.width,oe.height)}for(let oe=0,Ke=le.length;oe<Ke;oe++)Q=le[oe],fe?Te&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,pe,Ie,Q):t.texImage2D(i.TEXTURE_2D,oe,F,pe,Ie,Q);A.generateMipmaps=!1}else if(fe){if(Se){let oe=je(ne);t.texStorage2D(i.TEXTURE_2D,Be,F,oe.width,oe.height)}Te&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,pe,Ie,ne)}else t.texImage2D(i.TEXTURE_2D,0,F,pe,Ie,ne);v(A)&&A.mipmapsAutoUpdate===!0&&y(ae),ye.__version=be.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function Yn(I,A,W){if(A.image.length!==6)return;let ae=pt(I,A),ie=A.source;t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+W);let be=n.get(ie);if(ie.version!==be.__version||ae===!0){t.activeTexture(i.TEXTURE0+W);let ye=rt.getPrimaries(rt.workingColorSpace),ee=A.colorSpace===si?null:rt.getPrimaries(A.colorSpace),ne=A.colorSpace===si||ye===ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ne);let pe=A.isCompressedTexture||A.image[0].isCompressedTexture,Ie=A.image[0]&&A.image[0].isDataTexture,F=[];for(let Ee=0;Ee<6;Ee++)!pe&&!Ie?F[Ee]=_(A.image[Ee],!0,s.maxCubemapSize):F[Ee]=Ie?A.image[Ee].image:A.image[Ee],F[Ee]=We(A,F[Ee]);let Q=F[0],le=r.convert(A.format,A.colorSpace),fe=r.convert(A.type),Se=M(A.internalFormat,le,fe,A.normalized,A.colorSpace),Te=A.isVideoTexture!==!0,Be=be.__version===void 0||ae===!0,oe=ie.dataReady,Ke=w(A,Q);Qe(i.TEXTURE_CUBE_MAP,A);let Fe;if(A.isDepthTexture){if(Se=b(A.format===$i,A.type),Be)if(Te)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,Se,Q.width,Q.height);else for(let Ee=0;Ee<6;Ee++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,Se,Q.width,Q.height,0,le,fe,null)}else if(pe){Te&&Be&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ke,Se,Q.width,Q.height);for(let Ee=0;Ee<6;Ee++){Fe=F[Ee].mipmaps;for(let et=0;et<Fe.length;et++){let Yt=Fe[et];A.format!==Qn?le!==null?Te?oe&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,et,0,0,Yt.width,Yt.height,le,Yt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,et,Se,Yt.width,Yt.height,0,Yt.data):ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Te?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,et,0,0,Yt.width,Yt.height,le,fe,Yt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,et,Se,Yt.width,Yt.height,0,le,fe,Yt.data)}}}else{if(Fe=A.mipmaps,Te&&Be){Fe.length>0&&Ke++;let Ee=je(F[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ke,Se,Ee.width,Ee.height)}for(let Ee=0;Ee<6;Ee++)if(Ie){Te?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,0,0,F[Ee].width,F[Ee].height,le,fe,F[Ee].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,Se,F[Ee].width,F[Ee].height,0,le,fe,F[Ee].data);for(let et=0;et<Fe.length;et++){let Jn=Fe[et].image[Ee].image;Te?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,et+1,0,0,Jn.width,Jn.height,le,fe,Jn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,et+1,Se,Jn.width,Jn.height,0,le,fe,Jn.data)}}else{Te?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,0,0,le,fe,F[Ee]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,Se,le,fe,F[Ee]);for(let et=0;et<Fe.length;et++){let Yt=Fe[et];Te?oe&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,et+1,0,0,le,fe,Yt.image[Ee]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,et+1,Se,le,fe,Yt.image[Ee])}}}v(A)&&A.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),be.__version=ie.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function Bt(I,A,W,ae,ie,be){let ye=r.convert(W.format,W.colorSpace),ee=r.convert(W.type),ne=M(W.internalFormat,ye,ee,W.normalized,W.colorSpace),pe=n.get(A),Ie=n.get(W);if(Ie.__renderTarget=A,!pe.__hasExternalTextures){let F=Math.max(1,A.width>>be),Q=Math.max(1,A.height>>be);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,be,ne,F,Q,A.depth,0,ye,ee,null):t.texImage2D(ie,be,ne,F,Q,0,ye,ee,null)}t.bindFramebuffer(i.FRAMEBUFFER,I),_e(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,ie,Ie.__webglTexture,0,Nt(A)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ae,ie,Ie.__webglTexture,be),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ri(I,A,W){if(i.bindRenderbuffer(i.RENDERBUFFER,I),A.depthBuffer){let ae=A.depthTexture,ie=ae&&ae.isDepthTexture?ae.type:null,be=b(A.stencilBuffer,ie),ye=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;_e(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Nt(A),be,A.width,A.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,Nt(A),be,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,be,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ye,i.RENDERBUFFER,I)}else{let ae=A.textures;for(let ie=0;ie<ae.length;ie++){let be=ae[ie],ye=r.convert(be.format,be.colorSpace),ee=r.convert(be.type),ne=M(be.internalFormat,ye,ee,be.normalized,be.colorSpace);_e(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Nt(A),ne,A.width,A.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,Nt(A),ne,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,ne,A.width,A.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function an(I,A,W){let ae=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,I),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ie=n.get(A.depthTexture);ie.__renderTarget=A;let be=ae?A.depthTexture.image[0]:A.depthTexture.image;(!ie.__webglTexture||be.width!==A.width||be.height!==A.height)&&(be.width=A.width,be.height=A.height,A.depthTexture.needsUpdate=!0),ae?ce(A.depthTexture,0):Y(A.depthTexture,0);let ye=ie.__webglTexture,ee=Nt(A),ne=ae?i.TEXTURE_CUBE_MAP_POSITIVE_X+W:i.TEXTURE_2D,pe=A.depthTexture.format===$i?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(A.depthTexture.format===Wi)_e(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pe,ne,ye,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,pe,ne,ye,0);else if(A.depthTexture.format===$i)_e(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pe,ne,ye,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,pe,ne,ye,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ot(I){let A=n.get(I),W=I.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==I.depthTexture){let ae=I.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),ae){let ie=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,ae.removeEventListener("dispose",ie)};ae.addEventListener("dispose",ie),A.__depthDisposeCallback=ie}A.__boundDepthTexture=ae}if(I.depthTexture&&!A.__autoAllocateDepthBuffer)if(W)for(let ae=0;ae<6;ae++)an(A.__webglFramebuffer[ae],I,ae);else I.texture.mipmaps.length>0?an(A.__webglFramebuffer[0],I,0):an(A.__webglFramebuffer,I,0);else if(W){A.__webglDepthbuffer=[];for(let ae=0;ae<6;ae++)if(t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[ae]),A.__webglDepthbuffer[ae]===void 0)A.__webglDepthbuffer[ae]=i.createRenderbuffer(),ri(A.__webglDepthbuffer[ae],I,!1);else{let ie=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=A.__webglDepthbuffer[ae];i.bindRenderbuffer(i.RENDERBUFFER,be),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,be)}}else if(I.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=i.createRenderbuffer(),ri(A.__webglDepthbuffer,I,!1);else{let ie=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,be=A.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,be),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,be)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Pn(I,A,W){let ae=n.get(I);A!==void 0&&Bt(ae.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&ot(I)}function ht(I){let A=I.texture,W=n.get(I),ae=n.get(A);I.addEventListener("dispose",L),R(I);let ie=I.textures,be=I.isWebGLCubeRenderTarget===!0,ye=ie.length>1;if(ye||(ae.__webglTexture===void 0&&(ae.__webglTexture=i.createTexture()),ae.__version=A.version,a.memory.textures++),be){W.__webglFramebuffer=[];for(let ee=0;ee<6;ee++)if(A.mipmaps.length>0){W.__webglFramebuffer[ee]=[];for(let ne=0;ne<A.mipmaps.length;ne++)W.__webglFramebuffer[ee][ne]=i.createFramebuffer()}else W.__webglFramebuffer[ee]=i.createFramebuffer()}else{if(A.mipmaps.length>0){W.__webglFramebuffer=[];for(let ee=0;ee<A.mipmaps.length;ee++)W.__webglFramebuffer[ee]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(ye)for(let ee=0,ne=ie.length;ee<ne;ee++){let pe=n.get(ie[ee]);pe.__webglTexture===void 0&&(pe.__webglTexture=i.createTexture(),a.memory.textures++)}if(I.samples>0&&_e(I)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let ee=0;ee<ie.length;ee++){let ne=ie[ee];W.__webglColorRenderbuffer[ee]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[ee]);let pe=r.convert(ne.format,ne.colorSpace),Ie=r.convert(ne.type),F=M(ne.internalFormat,pe,Ie,ne.normalized,ne.colorSpace,I.isXRRenderTarget===!0),Q=Nt(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Q,F,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.RENDERBUFFER,W.__webglColorRenderbuffer[ee])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),ri(W.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(be){t.bindTexture(i.TEXTURE_CUBE_MAP,ae.__webglTexture),Qe(i.TEXTURE_CUBE_MAP,A);for(let ee=0;ee<6;ee++)if(A.mipmaps.length>0)for(let ne=0;ne<A.mipmaps.length;ne++)Bt(W.__webglFramebuffer[ee][ne],I,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,ne);else Bt(W.__webglFramebuffer[ee],I,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0);v(A)?y(i.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(ye){for(let ee=0,ne=ie.length;ee<ne;ee++){let pe=ie[ee],Ie=n.get(pe),F=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(F=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(F,Ie.__webglTexture),Qe(F,pe),Bt(W.__webglFramebuffer,I,pe,i.COLOR_ATTACHMENT0+ee,F,0),v(pe)&&y(F)}t.unbindTexture()}else{let ee=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ee=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ee,ae.__webglTexture),Qe(ee,A),A.mipmaps.length>0)for(let ne=0;ne<A.mipmaps.length;ne++)Bt(W.__webglFramebuffer[ne],I,A,i.COLOR_ATTACHMENT0,ee,ne);else Bt(W.__webglFramebuffer,I,A,i.COLOR_ATTACHMENT0,ee,0);v(A)?y(ee):A.mipmaps.length>0&&i.texParameteri(ee,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}I.depthBuffer&&ot(I)}function G(I){let A=I.textures;for(let W=0,ae=A.length;W<ae;W++){let ie=A[W];if(v(ie)&&ie.mipmapsAutoUpdate===!0){let be=S(I),ye=n.get(ie).__webglTexture;t.bindTexture(be,ye),y(be),t.unbindTexture()}}}let Kt=[];function At(I){if(I.samples>0){if(_e(I)===!1){let A=I.textures,W=I.width,ae=I.height,ie=i.COLOR_BUFFER_BIT,be=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=n.get(I),ee=A.length>1;if(ee)for(let pe=0;pe<A.length;pe++)t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ye.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer);for(let pe=0;pe<A.length;pe++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),ee){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ye.__webglColorRenderbuffer[pe]);let Ie=n.get(A[pe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ie,0)}i.blitFramebuffer(0,0,W,ae,0,0,W,ae,ie,i.NEAREST),c===!0&&(Kt.length=0,Kt.push(i.COLOR_ATTACHMENT0+pe),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&Kt.push(be),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Kt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ee)for(let pe=0;pe<A.length;pe++){t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,ye.__webglColorRenderbuffer[pe]);let Ie=n.get(A[pe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,Ie,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&c){let A=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])}}}function Nt(I){return Math.min(s.maxSamples,I.samples)}function _e(I){let A=n.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Xt(I){let A=a.render.frame;u.get(I)!==A&&(u.set(I,A),I.update())}function We(I,A){let W=I.colorSpace,ae=I.format,ie=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||W!==Wn&&W!==si&&(rt.getTransfer(W)===Rt?(ae!==Qn||ie!==ii)&&ze("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Xe("WebGLTextures: Unsupported texture color space:",W)),A}function je(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=Ae,this.resetTextureUnits=Z,this.getTextureUnits=re,this.setTextureUnits=he,this.setTexture2D=Y,this.setTexture2DArray=te,this.setTexture3D=ue,this.setTextureCube=ce,this.rebindTextures=Pn,this.setupRenderTarget=ht,this.updateRenderTargetMipmap=G,this.updateMultisampleRenderTarget=At,this.setupDepthRenderbuffer=ot,this.setupFrameBufferTexture=Bt,this.useMultisampledRTT=_e,this.dispose=z}function V1(i,e){function t(n,s=si){let r,a=rt.getTransfer(s);if(n===ii)return i.UNSIGNED_BYTE;if(n===Gl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Vl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Uf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Bf)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Of)return i.BYTE;if(n===kf)return i.SHORT;if(n===Aa)return i.UNSIGNED_SHORT;if(n===zl)return i.INT;if(n===wi)return i.UNSIGNED_INT;if(n===An)return i.FLOAT;if(n===Di)return i.HALF_FLOAT;if(n===zf)return i.ALPHA;if(n===Gf)return i.RGB;if(n===Qn)return i.RGBA;if(n===Wi)return i.DEPTH_COMPONENT;if(n===$i)return i.DEPTH_STENCIL;if(n===Hl)return i.RED;if(n===Xo)return i.RED_INTEGER;if(n===Zs)return i.RG;if(n===Wl)return i.RG_INTEGER;if(n===ql)return i.RGBA_INTEGER;if(n===jo||n===Ko||n===Yo||n===Jo)if(a===Rt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===jo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ko)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Yo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Jo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===jo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ko)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Yo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Jo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Xl||n===jl||n===Kl||n===Yl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Xl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===jl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Kl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Yl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Jl||n===Zl||n===$l||n===Ql||n===eu||n===Zo||n===tu)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Jl||n===Zl)return a===Rt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===$l)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ql)return r.COMPRESSED_R11_EAC;if(n===eu)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Zo)return r.COMPRESSED_RG11_EAC;if(n===tu)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===nu||n===iu||n===su||n===ru||n===au||n===ou||n===cu||n===lu||n===uu||n===hu||n===fu||n===du||n===pu||n===mu)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===nu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===iu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===su)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ru)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===au)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ou)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===cu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===lu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===uu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===hu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===fu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===du)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===pu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===mu)return a===Rt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===gu||n===bu||n===xu)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===gu)return a===Rt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===bu)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===xu)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===_u||n===yu||n===$o||n===vu)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===_u)return r.COMPRESSED_RED_RGTC1_EXT;if(n===yu)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===$o)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===vu)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ar?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var H1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,W1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ud=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Do(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ki({vertexShader:H1,fragmentShader:W1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ct(new As(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},hd=class extends qi{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,h=null,f=null,d=null,m=null,x=typeof XRWebGLBinding<"u",p=new ud,g={},_=t.getContextAttributes(),v=null,y=null,S=[],M=[],b=new Ge,w=null,R=null,T=new fn;T.viewport=new ft;let P=new fn;P.viewport=new ft;let L=[T,P],D=new Ul,O=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(U){let Y=S[U];return Y===void 0&&(Y=new ua,S[U]=Y),Y.getTargetRaySpace()},this.getControllerGrip=function(U){let Y=S[U];return Y===void 0&&(Y=new ua,S[U]=Y),Y.getGripSpace()},this.getHand=function(U){let Y=S[U];return Y===void 0&&(Y=new ua,S[U]=Y),Y.getHandSpace()};function J(U){let Y=M.indexOf(U.inputSource);if(Y===-1)return;let te=S[Y];te!==void 0&&(te.update(U.inputSource,U.frame,l||a),te.dispatchEvent({type:U.type,data:U.inputSource}))}function X(){s.removeEventListener("select",J),s.removeEventListener("selectstart",J),s.removeEventListener("selectend",J),s.removeEventListener("squeeze",J),s.removeEventListener("squeezestart",J),s.removeEventListener("squeezeend",J),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",B);for(let U=0;U<S.length;U++){let Y=M[U];Y!==null&&(M[U]=null,S[U].disconnect(Y))}O=null,z=null,p.reset();for(let U in g)delete g[U];if(e.setRenderTarget(v),d=null,f=null,h=null,s=null,y=null,Ae.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(b.width,b.height,!1),R!==null){let U=R.camera;U.fov=R.fov,U.zoom=R.zoom,U.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(U){r=U,n.isPresenting===!0&&ze("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(U){o=U,n.isPresenting===!0&&ze("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(U){l=U},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(U){if(s=U,s!==null){if(v=e.getRenderTarget(),s.addEventListener("select",J),s.addEventListener("selectstart",J),s.addEventListener("selectend",J),s.addEventListener("squeeze",J),s.addEventListener("squeezestart",J),s.addEventListener("squeezeend",J),s.addEventListener("end",X),s.addEventListener("inputsourceschange",B),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(b),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let te=null,ue=null,ce=null;_.depth&&(ce=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,te=_.stencil?$i:Wi,ue=_.stencil?Ar:wi);let Pe={colorFormat:t.RGBA8,depthFormat:ce,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Pe),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new di(f.textureWidth,f.textureHeight,{format:Qn,type:ii,depthTexture:new Ts(f.textureWidth,f.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,te),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let te={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,te),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new di(d.framebufferWidth,d.framebufferHeight,{format:Qn,type:ii,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Ae.setContext(s),Ae.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function B(U){for(let Y=0;Y<U.removed.length;Y++){let te=U.removed[Y],ue=M.indexOf(te);ue>=0&&(M[ue]=null,S[ue].disconnect(te))}for(let Y=0;Y<U.added.length;Y++){let te=U.added[Y],ue=M.indexOf(te);if(ue===-1){for(let Pe=0;Pe<S.length;Pe++)if(Pe>=M.length){M.push(te),ue=Pe;break}else if(M[Pe]===null){M[Pe]=te,ue=Pe;break}if(ue===-1)break}let ce=S[ue];ce&&ce.connect(te)}}function V(U,Y){Y===null?U.matrixWorld.copy(U.matrix):U.matrixWorld.multiplyMatrices(Y.matrixWorld,U.matrix),U.matrixWorldInverse.copy(U.matrixWorld).invert()}this.updateCamera=function(U){if(s===null)return;let Y=U.near,te=U.far;p.texture!==null&&(p.depthNear>0&&(Y=p.depthNear),p.depthFar>0&&(te=p.depthFar)),D.near=P.near=T.near=Y,D.far=P.far=T.far=te,(O!==D.near||z!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),O=D.near,z=D.far),D.layers.mask=U.layers.mask|6,T.layers.mask=D.layers.mask&-5,P.layers.mask=D.layers.mask&-3;let ue=U.parent,ce=D.cameras;V(D,ue);for(let Pe=0;Pe<ce.length;Pe++)V(ce[Pe],ue);D.projectionMatrix.copy(T.projectionMatrix),D.projectionMatrixInverse.copy(T.projectionMatrixInverse),R===null&&U.isPerspectiveCamera&&(R={camera:U,fov:U.fov,zoom:U.zoom}),Z(U,D,ue)};function Z(U,Y,te){te===null?U.matrix.copy(Y.matrixWorld):(U.matrix.copy(te.matrixWorld),U.matrix.invert(),U.matrix.multiply(Y.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy(Y.projectionMatrix),U.projectionMatrixInverse.copy(Y.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=xr*2*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(U){c=U,f!==null&&(f.fixedFoveation=U),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=U)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(D)},this.getCameraTexture=function(U){return g[U]};let re=null;function he(U,Y){if(u=Y.getViewerPose(l||a),m=Y,u!==null){let te=u.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let ue=!1;te.length!==D.cameras.length&&(D.cameras.length=0,ue=!0);for(let we=0;we<te.length;we++){let Qe=te[we],pt=null;if(d!==null)pt=d.getViewport(Qe);else{let hn=h.getViewSubImage(f,Qe);pt=hn.viewport,we===0&&(e.setRenderTargetTextures(y,hn.colorTexture,hn.depthStencilTexture),e.setRenderTarget(y))}let it=L[we];it===void 0&&(it=new fn,it.layers.enable(we),it.viewport=new ft,L[we]=it),it.matrix.fromArray(Qe.transform.matrix),it.matrix.decompose(it.position,it.quaternion,it.scale),it.projectionMatrix.fromArray(Qe.projectionMatrix),it.projectionMatrixInverse.copy(it.projectionMatrix).invert(),it.viewport.set(pt.x,pt.y,pt.width,pt.height),we===0&&(D.matrix.copy(it.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),ue===!0&&D.cameras.push(it)}let ce=s.enabledFeatures;if(ce&&ce.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=n.getBinding();let we=h.getDepthInformation(te[0]);we&&we.isValid&&we.texture&&p.init(we,s.renderState)}if(ce&&ce.includes("camera-access")&&x){e.state.unbindTexture(),h=n.getBinding();for(let we=0;we<te.length;we++){let Qe=te[we].camera;if(Qe){let pt=g[Qe];pt||(pt=new Do,g[Qe]=pt);let it=h.getCameraImage(Qe);pt.sourceTexture=it}}}}for(let te=0;te<S.length;te++){let ue=M[te],ce=S[te];ue!==null&&ce!==void 0&&ce.update(ue,Y,l||a)}re&&re(U,Y),Y.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Y}),m=null}let Ae=new v0;Ae.setAnimationLoop(he),this.setAnimationLoop=function(U){re=U},this.dispose=function(){}}},q1=new Ue,I0=new Ze;I0.set(-1,0,0,0,1,0,0,0,1);function X1(i,e){function t(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,Zf(i)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,_,v,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),h(p,g)):g.isMeshPhongMaterial?(r(p,g),u(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),f(p,g),g.isMeshPhysicalMaterial&&d(p,g,y)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),x(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?c(p,g,_,v):g.isSpriteMaterial?l(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,t(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===pn&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,t(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===pn&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,t(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,t(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let _=e.get(g),v=_.envMap,y=_.envMapRotation;v&&(p.envMap.value=v,p.envMapRotation.value.setFromMatrix4(q1.makeRotationFromEuler(y)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(I0),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function c(p,g,_,v){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*_,p.scale.value=v*.5,g.map&&(p.map.value=g.map,t(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function l(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function u(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function h(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function f(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function d(p,g,_){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===pn&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=_.texture,p.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function x(p,g){let _=e.get(g).light;p.referencePosition.value.setFromMatrixPosition(_.matrixWorld),p.nearDistance.value=_.shadow.camera.near,p.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function j1(i,e,t,n){let s={},r={};function a(_,v){let y=v.program;n.uniformBlockBinding(_,y,s[_.id])}function o(_,v){let y=s[_.id];y===void 0&&(m(_),y=c(_),s[_.id]=y,_.addEventListener("dispose",p));let S=v.program;n.updateUBOMapping(_,S);let M=e.render.frame;r[_.id]!==M&&(l(_),r[_.id]=M)}function c(_){let v=i.createBuffer(),y=_.__size,S=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,y,S),i.bindBuffer(i.UNIFORM_BUFFER,null),v}function l(_){let v=s[_.id],y=_.uniforms,S=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let M=0,b=y.length;M<b;M++){let w=y[M];if(Array.isArray(w))for(let R=0,T=w.length;R<T;R++)u(w[R],M,R,S);else u(w,M,0,S)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(_,v,y,S){if(f(_,v,y,S)===!0){let M=_.__offset,b=_.value;if(Array.isArray(b)){let w=0;for(let R=0;R<b.length;R++){let T=b[R],P=x(T,!0);h(T,_.__data,w),w+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else h(b,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,M,_.__data)}}function h(_,v,y){typeof _=="number"||typeof _=="boolean"?v[y]=_:_.isMatrix3?(v[y]=_.elements[0],v[y+1]=_.elements[1],v[y+2]=_.elements[2],v[y+3]=0,v[y+4]=_.elements[3],v[y+5]=_.elements[4],v[y+6]=_.elements[5],v[y+7]=0,v[y+8]=_.elements[6],v[y+9]=_.elements[7],v[y+10]=_.elements[8],v[y+11]=0):ArrayBuffer.isView(_)?v.set(_.subarray(0,v.length-y),y):_.toArray(v,y)}function f(_,v,y,S){let M=_.value,b=v+"_"+y;if(Array.isArray(M)){S[b]===void 0&&(S[b]=[]);let w=S[b],R=!1;for(let T=0;T<M.length;T++)d(M[T],w,T)===!0&&(R=!0);return R}return d(M,S,b)}function d(_,v,y){if(v[y]===void 0)return typeof _=="number"||typeof _=="boolean"?v[y]=_:ArrayBuffer.isView(_)?v[y]=_.slice():v[y]=_.clone(),!0;{let S=v[y];if(typeof _=="number"||typeof _=="boolean"){if(S!==_)return v[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(S.equals(_)===!1)return S.copy(_),!0}}return!1}function m(_){let v=_.uniforms,y=0,S=16;for(let b=0,w=v.length;b<w;b++){let R=Array.isArray(v[b])?v[b]:[v[b]];for(let T=0,P=R.length;T<P;T++){let L=R[T],D=Array.isArray(L.value)?L.value:[L.value],O=Array.isArray(v[b])||Array.isArray(L.value),z=y;for(let X=0,B=D.length;X<B;X++){let V=D[X],Z=x(V,O),re=y%S,he=re%Z.boundary,Ae=re+he;y+=he,Ae!==0&&S-Ae<Z.storage&&(y+=S-Ae),X===0&&(z=y),y+=Z.storage}let J=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new J((y-z)/Float32Array.BYTES_PER_ELEMENT),L.__offset=z}}let M=y%S;return M>0&&(y+=S-M),_.__size=y,_.__cache={},this}function x(_,v){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?ze("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):ze("WebGLRenderer: Unsupported uniform value type.",_),v===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function p(_){let v=_.target;v.removeEventListener("dispose",p),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function g(){for(let _ in s)i.deleteBuffer(s[_]);s={},r={}}return{bind:a,update:o,dispose:g}}var K1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),es=null;function Y1(){return es===null&&(es=new vs(K1,16,16,Zs,Di),es.name="DFG_LUT",es.minFilter=nn,es.magFilter=nn,es.wrapS=vi,es.wrapT=vi,es.generateMipmaps=!1,es.needsUpdate=!0),es}var Pu=class{constructor(e={}){let{canvas:t=Xg(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:d=ii}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let x=d,p=new Set([ql,Wl,Xo]),g=new Set([ii,wi,Aa,Ar,Gl,Vl]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},S=null,M=null,b=[],w=[],R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Zi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,P=!1,L=null,D=null,O=null,z=null;this._outputColorSpace=Jt;let J=0,X=0,B=null,V=-1,Z=null,re=new ft,he=new ft,Ae=null,U=new Ne(0),Y=0,te=t.width,ue=t.height,ce=1,Pe=null,lt=null,we=new ft(0,0,te,ue),Qe=new ft(0,0,te,ue),pt=!1,it=new Ms,hn=new Co,qt=!1,Yn=!1,Bt=new Ue,ri=new N,an=new ft,ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Pn=!1;function ht(){return B===null?ce:1}let G=n;function Kt(E,k){return t.getContext(E,k)}let At,Nt,_e,Xt,We,je,I,A,W,ae,ie,be,ye,ee,ne,pe,Ie,F,Q,le,fe,Se,Te;try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Ke,!1),t.addEventListener("webglcontextrestored",Fe,!1),t.addEventListener("webglcontextcreationerror",Ee,!1),G===null){let k="webgl2";if(G=Kt(k,E),G===null)throw Kt(k)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Be()}catch(E){throw t.removeEventListener("webglcontextlost",Ke,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",Ee,!1),Xe("WebGLRenderer: "+E.message),E}function Be(){At=new aw(G),At.init(),fe=new V1(G,At),Nt=new YM(G,At,e,fe),_e=new z1(G,At),Nt.reversedDepthBuffer&&f&&_e.buffers.depth.setReversed(!0),D=G.createFramebuffer(),O=G.createFramebuffer(),z=G.createFramebuffer(),Xt=new lw(G),We=new A1,je=new G1(G,At,_e,We,Nt,fe,Xt),I=new rw(T),A=new cv(G),Se=new jM(G,A),W=new ow(G,A,Xt,Se),ae=new hw(G,W,A,Se,Xt),F=new uw(G,Nt,je),ne=new JM(We),ie=new T1(T,I,At,Nt,Se,ne),be=new X1(T,We),ye=new R1,ee=new N1(At),Ie=new XM(T,I,_e,ae,m,c),pe=new B1(T,ae,Nt),Te=new j1(G,Xt,Nt,_e),Q=new KM(G,At,Xt),le=new cw(G,At,Xt),Xt.programs=ie.programs,T.capabilities=Nt,T.extensions=At,T.properties=We,T.renderLists=ye,T.shadowMap=pe,T.state=_e,T.info=Xt}x!==ii&&(R=new dw(x,t.width,t.height,o,s,r));let oe=new hd(T,G);this.xr=oe,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){let E=At.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=At.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return ce},this.setPixelRatio=function(E){E===void 0||E===ce||(ce=E,this.setSize(te,ue,!1))},this.getSize=function(E){return E.set(te,ue)},this.setSize=function(E,k,$=!0){if(oe.isPresenting){ze("WebGLRenderer: Can't change size while VR device is presenting.");return}te=E,ue=k,t.width=Math.floor(E*ce),t.height=Math.floor(k*ce),$===!0&&(t.style.width=E+"px",t.style.height=k+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,E,k)},this.getDrawingBufferSize=function(E){return E.set(te*ce,ue*ce).floor()},this.setDrawingBufferSize=function(E,k,$){te=E,ue=k,ce=$,t.width=Math.floor(E*$),t.height=Math.floor(k*$),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,E,k)},this.setEffects=function(E){if(x===ii){Xe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let k=0;k<E.length;k++)if(E[k].isOutputPass===!0){ze("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(re)},this.getViewport=function(E){return E.copy(we)},this.setViewport=function(E,k,$,q){E.isVector4?we.set(E.x,E.y,E.z,E.w):we.set(E,k,$,q),_e.viewport(re.copy(we).multiplyScalar(ht()).round())},this.getScissor=function(E){return E.copy(Qe)},this.setScissor=function(E,k,$,q){E.isVector4?Qe.set(E.x,E.y,E.z,E.w):Qe.set(E,k,$,q),_e.scissor(he.copy(Qe).multiplyScalar(ht()).round())},this.getScissorTest=function(){return pt},this.setScissorTest=function(E){_e.setScissorTest(pt=E)},this.setOpaqueSort=function(E){Pe=E},this.setTransparentSort=function(E){lt=E},this.getClearColor=function(E){return E.copy(Ie.getClearColor())},this.setClearColor=function(){Ie.setClearColor(...arguments)},this.getClearAlpha=function(){return Ie.getClearAlpha()},this.setClearAlpha=function(){Ie.setClearAlpha(...arguments)},this.clear=function(E=!0,k=!0,$=!0){let q=0;if(E){let K=!1;if(B!==null){let Me=B.texture.format;K=p.has(Me)}if(K){let Me=B.texture.type,Le=g.has(Me),me=Ie.getClearColor(),Re=Ie.getClearAlpha(),ke=me.r,qe=me.g,Ve=me.b;Le?(_[0]=ke,_[1]=qe,_[2]=Ve,_[3]=Re,G.clearBufferuiv(G.COLOR,0,_)):(v[0]=ke,v[1]=qe,v[2]=Ve,v[3]=Re,G.clearBufferiv(G.COLOR,0,v))}else q|=G.COLOR_BUFFER_BIT}k&&(q|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(q|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q!==0&&G.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),L=E},this.dispose=function(){t.removeEventListener("webglcontextlost",Ke,!1),t.removeEventListener("webglcontextrestored",Fe,!1),t.removeEventListener("webglcontextcreationerror",Ee,!1),R!==null&&R.dispose(),Ie.dispose(),ye.dispose(),ee.dispose(),je.dispose(),We.dispose(),I.dispose(),ae.dispose(),W.dispose(),Se.dispose(),Te.dispose(),ie.dispose(),oe.dispose(),oe.removeEventListener("sessionstart",as),oe.removeEventListener("sessionend",to),os.stop()};function Ke(E){E.preventDefault(),wo("WebGLRenderer: Context Lost."),P=!0}function Fe(){wo("WebGLRenderer: Context Restored."),P=!1;let E=Xt.autoReset,k=pe.enabled,$=pe.autoUpdate,q=pe.needsUpdate,K=pe.type;Be(),Xt.autoReset=E,pe.enabled=k,pe.autoUpdate=$,pe.needsUpdate=q,pe.type=K}function Ee(E){Xe("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function et(E){let k=E.target;k.removeEventListener("dispose",et),Yt(k)}function Yt(E){Jn(E),We.remove(E)}function Jn(E){let k=We.get(E).programs;k!==void 0&&(k.forEach(function($){ie.releaseProgram($)}),(E.isShaderMaterial||E.isNodeMaterial)&&ie.releaseShaderCache(E))}this.renderBufferDirect=function(E,k,$,q,K,Me){k===null&&(k=ot);let Le=K.isMesh&&K.matrixWorld.determinantAffine()<0,me=ar(E,k,$,q,K);_e.setMaterial(q,Le);let Re=$.index,ke=1;if(q.wireframe===!0){if(Re=W.getWireframeAttribute($),Re===void 0)return;ke=2}let qe=$.drawRange,Ve=$.attributes.position,Oe=qe.start*ke,nt=(qe.start+qe.count)*ke;Me!==null&&(Oe=Math.max(Oe,Me.start*ke),nt=Math.min(nt,(Me.start+Me.count)*ke)),Re!==null?(Oe=Math.max(Oe,0),nt=Math.min(nt,Re.count)):Ve!=null&&(Oe=Math.max(Oe,0),nt=Math.min(nt,Ve.count));let It=nt-Oe;if(It<0||It===1/0)return;Se.setup(K,q,me,$,Re);let vt,St=Q;if(Re!==null&&(vt=A.get(Re),St=le,St.setIndex(vt)),K.isMesh)q.wireframe===!0?(_e.setLineWidth(q.wireframeLinewidth*ht()),St.setMode(G.LINES)):St.setMode(G.TRIANGLES);else if(K.isLine){let bn=q.linewidth;bn===void 0&&(bn=1),_e.setLineWidth(bn*ht()),K.isLineSegments?St.setMode(G.LINES):K.isLineLoop?St.setMode(G.LINE_LOOP):St.setMode(G.LINE_STRIP)}else K.isPoints?St.setMode(G.POINTS):K.isSprite&&St.setMode(G.TRIANGLES);if(K.isBatchedMesh)if(At.get("WEBGL_multi_draw"))St.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else{let bn=K._multiDrawStarts,De=K._multiDrawCounts,Tn=K._multiDrawCount,bt=Re?A.get(Re).bytesPerElement:1,cs=We.get(q).currentProgram.getUniforms();for(let xn=0;xn<Tn;xn++)cs.setValue(G,"_gl_DrawID",xn),St.render(bn[xn]/bt,De[xn])}else if(K.isInstancedMesh)St.renderInstances(Oe,It,K.count);else if($.isInstancedBufferGeometry){let bn=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,De=Math.min($.instanceCount,bn);St.renderInstances(Oe,It,De)}else St.render(Oe,It)};function rr(E,k,$,q){L!==null&&E.isNodeMaterial&&L.setObject(q,E),qt===!0&&ne.setState(E,$,!1),E.transparent===!0&&E.side===Nn&&E.forceSinglePass===!1?(E.side=pn,E.needsUpdate=!0,oi(E,k,q),E.side=jn,E.needsUpdate=!0,oi(E,k,q),E.side=Nn):oi(E,k,q)}this.compile=function(E,k,$=null){$===null&&($=E),L!==null&&L.renderStart(E,k,$),M=ee.get($),M.init(k),w.push(M),$.traverseVisible(function(K){K.isLight&&K.layers.test(k.layers)&&(M.pushLight(K),K.castShadow&&M.pushShadow(K))}),E!==$&&E.traverseVisible(function(K){K.isLight&&K.layers.test(k.layers)&&(M.pushLight(K),K.castShadow&&M.pushShadow(K))}),M.setupLights(),L!==null&&L.updateLights(M.state.lightsArray),Yn=this.localClippingEnabled,qt=ne.init(this.clippingPlanes,Yn),qt===!0&&ne.setGlobalState(this.clippingPlanes,k),L!==null&&pe.render(M.state.shadowsArray,$,k);let q=new Set;return E.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;let Me=K.material;if(Me)if(Array.isArray(Me))for(let Le=0;Le<Me.length;Le++){let me=Me[Le];rr(me,$,k,K),q.add(me)}else rr(Me,$,k,K),q.add(Me)}),M=w.pop(),L!==null&&L.renderEnd(),q},this.compileAsync=function(E,k,$=null){let q=this.compile(E,k,$);return new Promise(K=>{function Me(){if(q.forEach(function(Le){let Re=We.get(Le).currentProgram;(Re===void 0||Re.isReady())&&q.delete(Le)}),q.size===0){K(E);return}setTimeout(Me,10)}At.get("KHR_parallel_shader_compile")!==null?Me():setTimeout(Me,10)})};let Os=null;function ai(E){Os&&Os(E)}function as(){os.stop()}function to(){os.start()}let os=new v0;os.setAnimationLoop(ai),typeof self<"u"&&os.setContext(self),this.setAnimationLoop=function(E){Os=E,oe.setAnimationLoop(E),E===null?os.stop():os.start()},oe.addEventListener("sessionstart",as),oe.addEventListener("sessionend",to),this.render=function(E,k){if(k!==void 0&&k.isCamera!==!0){Xe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;L!==null&&L.renderStart(E,k);let $=oe.enabled===!0&&oe.isPresenting===!0,q=R!==null&&(B===null||$)&&R.begin(T,B);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),oe.enabled===!0&&oe.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(oe.cameraAutoUpdate===!0&&oe.updateCamera(k),k=oe.getCamera()),E.isScene===!0&&E.onBeforeRender(T,E,k,B),M=ee.get(E,w.length),M.init(k),M.state.textureUnits=je.getTextureUnits(),w.push(M),Bt.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),k.isArrayCamera?hn.setFromArrayCamera(k):it.setFromProjectionMatrix(Bt,Si,k.reversedDepth),Yn=this.localClippingEnabled,qt=ne.init(this.clippingPlanes,Yn),S=ye.get(E,b.length),S.init(),b.push(S),this.info.render.frame++,oe.enabled===!0&&oe.isPresenting===!0){let Le=T.xr.getDepthSensingMesh();Le!==null&&no(Le,k,-1/0,T.sortObjects)}no(E,k,0,T.sortObjects),S.finish(),L!==null&&L.updateLights(M.state.lightsArray),T.sortObjects===!0&&S.sort(Pe,lt),Pn=oe.enabled===!1||oe.isPresenting===!1||oe.hasDepthSensing()===!1,Pn&&Ie.addToRenderList(S,E),this.info.autoReset===!0&&this.info.reset(),qt===!0&&ne.beginShadows();let K=M.state.shadowsArray;if(pe.render(K,E,k),qt===!0&&ne.endShadows(),(q&&R.hasRenderPass())===!1){let Le=S.opaque,me=S.transmissive;if(M.setupLights(),k.isArrayCamera){let Re=k.cameras;if(me.length>0)for(let ke=0,qe=Re.length;ke<qe;ke++){let Ve=Re[ke];xc(Le,me,E,Ve)}Pn&&Ie.render(E);for(let ke=0,qe=Re.length;ke<qe;ke++){let Ve=Re[ke];Dr(S,E,Ve,Ve.viewport)}}else me.length>0&&xc(Le,me,E,k),Pn&&Ie.render(E),Dr(S,E,k)}B!==null&&X===0&&(je.updateMultisampleRenderTarget(B),je.updateRenderTargetMipmap(B)),q&&R.end(T),E.isScene===!0&&E.onAfterRender(T,E,k),Se.resetDefaultState(),V=-1,Z=null,w.pop(),w.length>0?(M=w[w.length-1],je.setTextureUnits(M.state.textureUnits),qt===!0&&ne.setGlobalState(T.clippingPlanes,M.state.camera)):M=null,b.pop(),b.length>0?S=b[b.length-1]:S=null,L!==null&&L.renderEnd()};function no(E,k,$,q){if(E.visible===!1)return;if(E.layers.test(k.layers)){if(E.isGroup)$=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(k);else if(E.isLight)M.pushLight(E),E.castShadow&&M.pushShadow(E);else if(E.isSprite){let Le=k.isArrayCamera?hn:it;if(!E.frustumCulled||E.intersectsFrustum(Le)){q&&an.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Bt);let me=ae.update(E),Re=E.material;Re.visible&&S.push(E,me,Re,$,an.z,null,k)}}else if(E.isMesh||E.isLine||E.isPoints){let Le=k.isArrayCamera?hn:it;if(!E.frustumCulled||E.intersectsFrustum(Le)){let me=ae.update(E),Re=E.material;if(q&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),an.copy(E.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),an.copy(me.boundingSphere.center)),an.applyMatrix4(E.matrixWorld).applyMatrix4(Bt)),Array.isArray(Re)){let ke=me.groups;for(let qe=0,Ve=ke.length;qe<Ve;qe++){let Oe=ke[qe],nt=Re[Oe.materialIndex];nt&&nt.visible&&S.push(E,me,nt,$,an.z,Oe,k)}}else Re.visible&&S.push(E,me,Re,$,an.z,null,k)}}}let Me=E.children;for(let Le=0,me=Me.length;Le<me;Le++)no(Me[Le],k,$,q)}function Dr(E,k,$,q){let{opaque:K,transmissive:Me,transparent:Le}=E;M.setupLightsView($),qt===!0&&ne.setGlobalState(T.clippingPlanes,$),q&&_e.viewport(re.copy(q)),K.length>0&&ks(K,k,$),Me.length>0&&ks(Me,k,$),Le.length>0&&ks(Le,k,$),_e.buffers.depth.setTest(!0),_e.buffers.depth.setMask(!0),_e.buffers.color.setMask(!0),_e.setPolygonOffset(!1)}function xc(E,k,$,q){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[q.id]===void 0){let Oe=At.has("EXT_color_buffer_half_float")||At.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[q.id]=new di(1,1,{generateMipmaps:!0,type:Oe?Di:ii,minFilter:ni,samples:Math.max(4,Nt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:rt.workingColorSpace})}let Me=M.state.transmissionRenderTarget[q.id],Le=q.viewport||re;Me.setSize(Le.z*T.transmissionResolutionScale,Le.w*T.transmissionResolutionScale);let me=T.getRenderTarget(),Re=T.getActiveCubeFace(),ke=T.getActiveMipmapLevel();T.setRenderTarget(Me),T.getClearColor(U),Y=T.getClearAlpha(),Y<1&&T.setClearColor(16777215,.5),T.clear(),Pn&&Ie.render($);let qe=T.toneMapping;T.toneMapping=Zi;let Ve=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),M.setupLightsView(q),qt===!0&&ne.setGlobalState(T.clippingPlanes,q),ks(E,$,q),je.updateMultisampleRenderTarget(Me),je.updateRenderTargetMipmap(Me),At.has("WEBGL_multisampled_render_to_texture")===!1){let Oe=!1;for(let nt=0,It=k.length;nt<It;nt++){let vt=k[nt],{object:St,geometry:bn,material:De,group:Tn}=vt;if(De.side===Nn&&St.layers.test(q.layers)){let bt=De.side;De.side=pn,De.needsUpdate=!0,_c(St,$,q,bn,De,Tn),De.side=bt,De.needsUpdate=!0,Oe=!0}}Oe===!0&&(je.updateMultisampleRenderTarget(Me),je.updateRenderTargetMipmap(Me))}T.setRenderTarget(me,Re,ke),T.setClearColor(U,Y),Ve!==void 0&&(q.viewport=Ve),T.toneMapping=qe}function ks(E,k,$){let q=k.isScene===!0?k.overrideMaterial:null;for(let K=0,Me=E.length;K<Me;K++){let Le=E[K],{object:me,geometry:Re,group:ke}=Le,qe=Le.material;qe.allowOverride===!0&&q!==null&&(qe=q),me.layers.test($.layers)&&_c(me,k,$,Re,qe,ke)}}function _c(E,k,$,q,K,Me){L!==null&&K.isNodeMaterial&&L.setObject(E,K),E.onBeforeRender(T,k,$,q,K,Me),E.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),K.onBeforeRender(T,k,$,q,E,Me),K.transparent===!0&&K.side===Nn&&K.forceSinglePass===!1?(K.side=pn,K.needsUpdate=!0,T.renderBufferDirect($,k,q,K,E,Me),K.side=jn,K.needsUpdate=!0,T.renderBufferDirect($,k,q,K,E,Me),K.side=Nn):T.renderBufferDirect($,k,q,K,E,Me),E.onAfterRender(T,k,$,q,K,Me)}function yc(E){let k=0;for(let $ of E)$.texture!==null&&k++;return k}function oi(E,k,$){k.isScene!==!0&&(k=ot);let q=We.get(E),K=M.state.lights,Me=M.state.shadowsArray,Le=K.state.version,me=ie.getParameters(E,K.state,Me,k,$,M.state.lightProbeGridArray),Re=ie.getProgramCacheKey(me),ke=q.programs;q.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?k.environment:null,q.fog=k.fog;let qe=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;q.envMap=I.get(E.envMap||q.environment,qe),q.envMapRotation=q.environment!==null&&E.envMap===null?k.environmentRotation:E.envMapRotation,ke===void 0&&(E.addEventListener("dispose",et),ke=new Map,q.programs=ke,q.programVariants=new Map);let Ve=ke.get(Re);if(Ve!==void 0){if(q.currentProgram===Ve&&q.lightsStateVersion===Le)return jt(E,me),Ve}else me.uniforms=ie.getUniforms(E),L!==null&&E.isNodeMaterial&&L.build(E,$,me),E.onBeforeCompile(me,T),Ve=ie.acquireProgram(me,Re),ke.set(Re,Ve),q.uniforms=me.uniforms;let Oe=q.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Oe.clippingPlanes=ne.uniform),jt(E,me),q.needsLights=mh(E),q.lightsStateVersion=Le,q.needsLights&&(Oe.ambientLightColor.value=K.state.ambient,Oe.sunLights.value=K.state.sun,Oe.sunLightShadows.value=K.state.sunShadow,Oe.directionalLights.value=K.state.directional,Oe.directionalLightShadows.value=K.state.directionalShadow,Oe.spotLights.value=K.state.spot,Oe.spotLightShadows.value=K.state.spotShadow,Oe.rectAreaLights.value=K.state.rectArea,Oe.ltc_1.value=K.state.rectAreaLTC1,Oe.ltc_2.value=K.state.rectAreaLTC2,Oe.pointLights.value=K.state.point,Oe.pointLightShadows.value=K.state.pointShadow,Oe.hemisphereLights.value=K.state.hemi,Oe.sunShadowMatrix.value=K.state.sunShadowMatrix,Oe.sunShadowCascade.value=K.state.sunShadowCascade,Oe.directionalShadowMatrix.value=K.state.directionalShadowMatrix,Oe.spotLightMatrix.value=K.state.spotLightMatrix,Oe.spotLightMap.value=K.state.spotLightMap,Oe.pointShadowMatrix.value=K.state.pointShadowMatrix),q.numLightProbeGrids=yc(M.state.lightProbeGridArray),q.currentProgram=Ve,q.uniformsList=null,Ve}function ph(E,k,$,q,K){let Me=We.get(E),Le=Me.currentProgram.id+","+q+","+K,me=Me.programVariants.get(Le);return me===void 0?(me=oi(E,k,$),Me.programVariants.set(Le,me)):(Me.currentProgram=me,Me.uniformsList=null,Me.outputColorSpace=q,Me.toneMapping=K),me}function vc(E){if(E.uniformsList===null){let k=E.currentProgram.getUniforms();E.uniformsList=Ra.seqWithValue(k.seq,E.uniforms)}return E.uniformsList}function jt(E,k){let $=We.get(E);$.outputColorSpace=k.outputColorSpace,$.batching=k.batching,$.batchingColor=k.batchingColor,$.instancing=k.instancing,$.instancingColor=k.instancingColor,$.instancingMorph=k.instancingMorph,$.skinning=k.skinning,$.morphTargets=k.morphTargets,$.morphNormals=k.morphNormals,$.morphColors=k.morphColors,$.morphTargetsCount=k.morphTargetsCount,$.numClippingPlanes=k.numClippingPlanes,$.numIntersection=k.numClipIntersection,$.vertexAlphas=k.vertexAlphas,$.vertexTangents=k.vertexTangents,$.toneMapping=k.toneMapping}function ar(E,k,$,q,K){k.isScene!==!0&&(k=ot),je.resetTextureUnits();let Me=k.fog,Le=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?k.environment:null,me=B===null?T.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:rt.workingColorSpace,Re=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,ke=I.get(q.envMap||Le,Re),qe=q.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ve=!!$.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Oe=!!$.morphAttributes.position,nt=!!$.morphAttributes.normal,It=!!$.morphAttributes.color,vt=Zi;q.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(vt=T.toneMapping);let St=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,bn=St!==void 0?St.length:0,De=We.get(q),Tn=M.state.lights;if(qt===!0&&(Yn===!0||E!==Z)){let yt=E===Z&&q.id===V;ne.setState(q,E,yt)}let bt=!1,cs=!1;q.version===De.__version?De.needsLights&&De.lightsStateVersion!==Tn.state.version||K.isBatchedMesh&&De.batching===!1||!K.isBatchedMesh&&De.batching===!0||K.isBatchedMesh&&De.batchingColor===!0&&K._colorsTexture===null||K.isBatchedMesh&&De.batchingColor===!1&&K._colorsTexture!==null||K.isInstancedMesh&&De.instancing===!1||!K.isInstancedMesh&&De.instancing===!0||K.isSkinnedMesh&&De.skinning===!1||!K.isSkinnedMesh&&De.skinning===!0||K.isInstancedMesh&&De.instancingColor===!0&&K.instanceColor===null||K.isInstancedMesh&&De.instancingColor===!1&&K.instanceColor!==null||K.isInstancedMesh&&De.instancingMorph===!0&&K.morphTexture===null||K.isInstancedMesh&&De.instancingMorph===!1&&K.morphTexture!==null||De.envMap!==ke||q.fog===!0&&De.fog!==Me||De.numClippingPlanes!==void 0&&(De.numClippingPlanes!==ne.numPlanes||De.numIntersection!==ne.numIntersection)||De.vertexAlphas!==qe||De.vertexTangents!==Ve||De.morphTargets!==Oe||De.morphNormals!==nt||De.morphColors!==It||De.morphTargetsCount!==bn||De.numLightProbeGrids!==yc(M.state.lightProbeGridArray)?bt=!0:(De.outputColorSpace!==me||De.toneMapping!==vt)&&(cs=!0):(bt=!0,De.__version=q.version);let xn=De.currentProgram;(bt===!0||cs===!0)&&(xn=cs===!0?ph(q,k,K,me,vt):oi(q,k,K),L&&q.isNodeMaterial&&L.onUpdateProgram(q,xn,De));let Fr=!1,Oi=!1,Ei=!1,ut=xn.getUniforms(),en=De.uniforms;if(_e.useProgram(xn.program)&&(Fr=!0,Oi=!0,Ei=!0),q.id!==V&&(V=q.id,Oi=!0),Fr||Z!==E){_e.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),ut.setValue(G,"projectionMatrix",E.projectionMatrix),ut.setValue(G,"viewMatrix",E.matrixWorldInverse);let Et=ut.map.cameraPosition;Et!==void 0&&Et.setValue(G,ri.setFromMatrixPosition(E.matrixWorld)),Nt.logarithmicDepthBuffer&&ut.setValue(G,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&ut.setValue(G,"isOrthographic",E.isOrthographicCamera===!0),Z!==E&&(Z=E,Oi=!0,Ei=!0)}if(De.needsLights&&(Tn.state.sunShadowMap.length>0&&ut.setValue(G,"sunShadowMap",Tn.state.sunShadowMap,je),Tn.state.directionalShadowMap.length>0&&ut.setValue(G,"directionalShadowMap",Tn.state.directionalShadowMap,je),Tn.state.spotShadowMap.length>0&&ut.setValue(G,"spotShadowMap",Tn.state.spotShadowMap,je),Tn.state.pointShadowMap.length>0&&ut.setValue(G,"pointShadowMap",Tn.state.pointShadowMap,je)),K.isSkinnedMesh){ut.setOptional(G,K,"bindMatrix"),ut.setOptional(G,K,"bindMatrixInverse");let yt=K.skeleton;yt&&(yt.boneTexture===null&&yt.computeBoneTexture(),ut.setValue(G,"boneTexture",yt.boneTexture,je))}K.isBatchedMesh&&(ut.setOptional(G,K,"batchingTexture"),ut.setValue(G,"batchingTexture",K._matricesTexture,je),ut.setOptional(G,K,"batchingIdTexture"),ut.setValue(G,"batchingIdTexture",K._indirectTexture,je),ut.setOptional(G,K,"batchingColorTexture"),K._colorsTexture!==null&&ut.setValue(G,"batchingColorTexture",K._colorsTexture,je));let _n=$.morphAttributes;if((_n.position!==void 0||_n.normal!==void 0||_n.color!==void 0)&&F.update(K,$,xn),(Oi||De.receiveShadow!==K.receiveShadow)&&(De.receiveShadow=K.receiveShadow,ut.setValue(G,"receiveShadow",K.receiveShadow)),(q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial)&&q.envMap===null&&k.environment!==null&&(en.envMapIntensity.value=k.environmentIntensity),en.dfgLUT!==void 0&&(en.dfgLUT.value=Y1()),Oi){if(ut.setValue(G,"toneMappingExposure",T.toneMappingExposure),De.needsLights&&Nr(en,Ei),Me&&q.fog===!0&&be.refreshFogUniforms(en,Me),be.refreshMaterialUniforms(en,q,ce,ue,M.state.transmissionRenderTarget[E.id]),De.needsLights&&De.numLightProbeGrids>0){let yt=y,Et=0;for(let bi of M.state.lightProbeGridArray)bi.texture!==null&&(yt.textures[Et]=bi.texture,yt.min[Et]=bi.boundingBox.min,yt.max[Et]=bi.boundingBox.max,yt.resolution[Et]=bi.resolution,yt.intensity[Et]=bi.intensity,Et++);for(let bi in yt)yt[bi].length=Et;en.probesSH.value=yt.textures,en.probesMin.value=yt.min,en.probesMax.value=yt.max,en.probesResolution.value=yt.resolution,en.probesIntensity.value=yt.intensity}Ra.upload(G,vc(De),en,je)}if(q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Ra.upload(G,vc(De),en,je),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&ut.setValue(G,"center",K.center),ut.setValue(G,"modelViewMatrix",K.modelViewMatrix),ut.setValue(G,"normalMatrix",K.normalMatrix),ut.setValue(G,"modelMatrix",K.matrixWorld),q.uniformsGroups!==void 0){let yt=q.uniformsGroups;for(let Et=0,bi=yt.length;Et<bi;Et++){let Sc=yt[Et];Te.update(Sc,xn),Te.bind(Sc,xn)}}return xn}function Nr(E,k){E.ambientLightColor.needsUpdate=k,E.sunLights.needsUpdate=k,E.sunLightShadows.needsUpdate=k,E.directionalLights.needsUpdate=k,E.directionalLightShadows.needsUpdate=k,E.pointLights.needsUpdate=k,E.pointLightShadows.needsUpdate=k,E.spotLights.needsUpdate=k,E.spotLightShadows.needsUpdate=k,E.rectAreaLights.needsUpdate=k,E.hemisphereLights.needsUpdate=k}function mh(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return B},this.setRenderTargetTextures=function(E,k,$){let q=We.get(E);q.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),We.get(E.texture).__webglTexture=k,We.get(E.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:$,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,k){let $=We.get(E);$.__webglFramebuffer=k,$.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(E,k=0,$=0){B=E,J=k,X=$;let q=null,K=!1,Me=!1;if(E){let me=We.get(E);if(me.__useDefaultFramebuffer!==void 0){_e.bindFramebuffer(G.FRAMEBUFFER,me.__webglFramebuffer),re.copy(E.viewport),he.copy(E.scissor),Ae=E.scissorTest,_e.viewport(re),_e.scissor(he),_e.setScissorTest(Ae),V=-1;return}else if(me.__webglFramebuffer===void 0)je.setupRenderTarget(E);else if(me.__hasExternalTextures)je.rebindTextures(E,We.get(E.texture).__webglTexture,We.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let qe=E.depthTexture;if(me.__boundDepthTexture!==qe){if(qe!==null&&We.has(qe)&&(E.width!==qe.image.width||E.height!==qe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");je.setupDepthRenderbuffer(E)}}let Re=E.texture;(Re.isData3DTexture||Re.isDataArrayTexture||Re.isCompressedArrayTexture)&&(Me=!0);let ke=We.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(ke[k])?q=ke[k][$]:q=ke[k],K=!0):E.samples>0&&je.useMultisampledRTT(E)===!1?q=We.get(E).__webglMultisampledFramebuffer:Array.isArray(ke)?q=ke[$]:q=ke,re.copy(E.viewport),he.copy(E.scissor),Ae=E.scissorTest}else re.copy(we).multiplyScalar(ce).round(),he.copy(Qe).multiplyScalar(ce).round(),Ae=pt;if($!==0&&(q=D),_e.bindFramebuffer(G.FRAMEBUFFER,q)&&_e.drawBuffers(E,q),_e.viewport(re),_e.scissor(he),_e.setScissorTest(Ae),K){let me=We.get(E.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+k,me.__webglTexture,$)}else if(Me){let me=k;for(let Re=0;Re<E.textures.length;Re++){let ke=We.get(E.textures[Re]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+Re,ke.__webglTexture,$,me)}}else if(E!==null&&$!==0){let me=We.get(E.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,me.__webglTexture,$)}V=-1};function io(E){let k=We.get(E);return(k.__readFormat!==E.format||k.__readType!==E.type)&&(k.__readFormat=E.format,k.__readType=E.type,k.__formatReadable=Nt.textureFormatReadable(E.format),k.__typeReadable=Nt.textureTypeReadable(E.type)),k}this.readRenderTargetPixels=function(E,k,$,q,K,Me,Le,me=0){if(!(E&&E.isWebGLRenderTarget)){Xe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Re=We.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Le!==void 0&&(Re=Re[Le]),Array.isArray(Re)&&(Re=Re[0]),Re){let ke=_e.getBoundFramebuffer(G.READ_FRAMEBUFFER);_e.bindFramebuffer(G.READ_FRAMEBUFFER,Re);try{let qe=E.textures[me],Ve=qe.format,Oe=qe.type;E.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+me);let nt=io(qe);if(nt.__formatReadable===!1){Xe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(nt.__typeReadable===!1){Xe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=E.width-q&&$>=0&&$<=E.height-K&&G.readPixels(k,$,q,K,fe.convert(Ve),fe.convert(Oe),Me)}finally{_e.bindFramebuffer(G.READ_FRAMEBUFFER,ke)}}},this.readRenderTargetPixelsAsync=async function(E,k,$,q,K,Me,Le,me=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Re=We.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Le!==void 0&&(Re=Re[Le]),Array.isArray(Re)&&(Re=Re[0]),Re)if(k>=0&&k<=E.width-q&&$>=0&&$<=E.height-K){let ke=_e.getBoundFramebuffer(G.READ_FRAMEBUFFER);_e.bindFramebuffer(G.READ_FRAMEBUFFER,Re);let qe=E.textures[me],Ve=qe.format,Oe=qe.type;E.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+me);let nt=io(qe);if(nt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(nt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let It=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,It),G.bufferData(G.PIXEL_PACK_BUFFER,Me.byteLength,G.STREAM_READ),G.readPixels(k,$,q,K,fe.convert(Ve),fe.convert(Oe),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),_e.bindFramebuffer(G.READ_FRAMEBUFFER,ke);let vt=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await Kg(G,vt,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,It),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,Me),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(It),G.deleteSync(vt),Me}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,k=null,$=0){let q=Math.pow(2,-$),K=Math.floor(E.image.width*q),Me=Math.floor(E.image.height*q),Le=k!==null?k.x:0,me=k!==null?k.y:0;je.setTexture2D(E,0),_e.activeTexture(G.TEXTURE0),G.copyTexSubImage2D(G.TEXTURE_2D,$,0,0,Le,me,K,Me),_e.unbindTexture()},this.copyTextureToTexture=function(E,k,$=null,q=null,K=0,Me=0){let Le,me,Re,ke,qe,Ve,Oe,nt,It,vt=E.isCompressedTexture?E.mipmaps[Me]:E.image;if($!==null)Le=$.max.x-$.min.x,me=$.max.y-$.min.y,Re=$.isBox3?$.max.z-$.min.z:1,ke=$.min.x,qe=$.min.y,Ve=$.isBox3?$.min.z:0;else{let ut=Math.pow(2,-K);Le=Math.floor(E.width*ut),me=Math.floor(E.height*ut),E.isDataArrayTexture?Re=vt.depth:E.isData3DTexture?Re=Math.floor(vt.depth*ut):Re=1,ke=0,qe=0,Ve=0}q!==null?(Oe=q.x,nt=q.y,It=q.z):(Oe=0,nt=0,It=0);let St=fe.convert(k.format),bn=fe.convert(k.type),De;k.isData3DTexture?(je.setTexture3D(k,0),De=G.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(je.setTexture2DArray(k,0),De=G.TEXTURE_2D_ARRAY):(je.setTexture2D(k,0),De=G.TEXTURE_2D),_e.activeTexture(G.TEXTURE0),_e.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,k.flipY),_e.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),_e.pixelStorei(G.UNPACK_ALIGNMENT,k.unpackAlignment);let Tn=_e.getParameter(G.UNPACK_ROW_LENGTH),bt=_e.getParameter(G.UNPACK_IMAGE_HEIGHT),cs=_e.getParameter(G.UNPACK_SKIP_PIXELS),xn=_e.getParameter(G.UNPACK_SKIP_ROWS),Fr=_e.getParameter(G.UNPACK_SKIP_IMAGES);_e.pixelStorei(G.UNPACK_ROW_LENGTH,vt.width),_e.pixelStorei(G.UNPACK_IMAGE_HEIGHT,vt.height),_e.pixelStorei(G.UNPACK_SKIP_PIXELS,ke),_e.pixelStorei(G.UNPACK_SKIP_ROWS,qe),_e.pixelStorei(G.UNPACK_SKIP_IMAGES,Ve);let Oi=E.isDataArrayTexture||E.isData3DTexture,Ei=k.isDataArrayTexture||k.isData3DTexture;if(E.isDepthTexture){let ut=We.get(E),en=We.get(k),_n=We.get(ut.__renderTarget),yt=We.get(en.__renderTarget);_e.bindFramebuffer(G.READ_FRAMEBUFFER,_n.__webglFramebuffer),_e.bindFramebuffer(G.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let Et=0;Et<Re;Et++)Oi&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,We.get(E).__webglTexture,K,Ve+Et),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,We.get(k).__webglTexture,Me,It+Et)),G.blitFramebuffer(ke,qe,ke+Le,qe+me,Oe,nt,Oe+Le,nt+me,G.DEPTH_BUFFER_BIT,G.NEAREST);_e.bindFramebuffer(G.READ_FRAMEBUFFER,null),_e.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if(K!==0||E.isRenderTargetTexture||We.has(E)){let ut=We.get(E),en=We.get(k);_e.bindFramebuffer(G.READ_FRAMEBUFFER,O),_e.bindFramebuffer(G.DRAW_FRAMEBUFFER,z);for(let _n=0;_n<Re;_n++)Oi?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,ut.__webglTexture,K,Ve+_n):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,ut.__webglTexture,K),Ei?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,en.__webglTexture,Me,It+_n):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,en.__webglTexture,Me),K!==0?G.blitFramebuffer(ke,qe,ke+Le,qe+me,Oe,nt,Oe+Le,nt+me,G.COLOR_BUFFER_BIT,G.NEAREST):Ei?G.copyTexSubImage3D(De,Me,Oe,nt,It+_n,ke,qe,Le,me):G.copyTexSubImage2D(De,Me,Oe,nt,ke,qe,Le,me);_e.bindFramebuffer(G.READ_FRAMEBUFFER,null),_e.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else Ei?E.isDataTexture||E.isData3DTexture?G.texSubImage3D(De,Me,Oe,nt,It,Le,me,Re,St,bn,vt.data):k.isCompressedArrayTexture?G.compressedTexSubImage3D(De,Me,Oe,nt,It,vt.width,vt.height,Re,St,vt.data):G.texSubImage3D(De,Me,Oe,nt,It,Le,me,Re,St,bn,vt):E.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,Me,Oe,nt,Le,me,St,bn,vt.data):E.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,Me,Oe,nt,vt.width,vt.height,St,vt.data):G.texSubImage2D(G.TEXTURE_2D,Me,Oe,nt,Le,me,St,bn,vt);_e.pixelStorei(G.UNPACK_ROW_LENGTH,Tn),_e.pixelStorei(G.UNPACK_IMAGE_HEIGHT,bt),_e.pixelStorei(G.UNPACK_SKIP_PIXELS,cs),_e.pixelStorei(G.UNPACK_SKIP_ROWS,xn),_e.pixelStorei(G.UNPACK_SKIP_IMAGES,Fr),Me===0&&k.generateMipmaps===!0&&k.mipmapsAutoUpdate===!0&&G.generateMipmap(De),_e.unbindTexture()},this.initRenderTarget=function(E){We.get(E).__webglFramebuffer===void 0&&je.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?je.setTextureCube(E,0):E.isData3DTexture?je.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?je.setTexture2DArray(E,0):je.setTexture2D(E,0),_e.unbindTexture()},this.resetState=function(){J=0,X=0,B=null,_e.reset(),Se.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Si}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=rt._getDrawingBufferColorSpace(e),t.unpackColorSpace=rt._getUnpackColorSpace()}};var J1=new Float64Array(1),NC=new Int32Array(J1.buffer);function fd(i,e){if(e===Vf)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Ea||e===Qo){let t=i.getIndex();if(t===null){let r=[],a=i.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===Ea)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function L0(i){let e=new Map,t=new Map,n=i.clone();return D0(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(c){return t.get(c)}),r.bind(r.skeleton,r.bindMatrix)}),n}function D0(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)D0(i.children[n],e.children[n],t)}var Du=class extends Ji{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new _d(t)}),this.register(function(t){return new yd(t)}),this.register(function(t){return new vd(t)}),this.register(function(t){return new Pd(t)}),this.register(function(t){return new Id(t)}),this.register(function(t){return new Ld(t)}),this.register(function(t){return new Md(t)}),this.register(function(t){return new wd(t)}),this.register(function(t){return new Td(t)}),this.register(function(t){return new Ad(t)}),this.register(function(t){return new xd(t)}),this.register(function(t){return new Ed(t)}),this.register(function(t){return new Sd(t)}),this.register(function(t){return new Cd(t)}),this.register(function(t){return new Rd(t)}),this.register(function(t){return new gd(t)}),this.register(function(t){return new Nu(t,ct.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Nu(t,ct.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new Dd(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let l=Ls.extractUrlBase(e);a=Ls.resolveURL(l,this.path)}else a=Ls.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new _a(this.manager);c.setPriority(this.priority),c.setCache(this.cache),c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,a,function(u){t(u),r.manager.itemEnd(e)},o)}catch(u){o(u)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===U0){try{a[ct.KHR_BINARY_GLTF]=new Nd(e)}catch(h){s&&s(h);return}r=JSON.parse(a[ct.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new Gd(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](l);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[h.name]=h,a[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],f=r.extensionsRequired||[];switch(h){case ct.KHR_MATERIALS_UNLIT:a[h]=new bd;break;case ct.KHR_DRACO_MESH_COMPRESSION:a[h]=new Fd(r,this.dracoLoader);break;case ct.KHR_TEXTURE_TRANSFORM:a[h]=new Od;break;case ct.KHR_MESH_QUANTIZATION:a[h]=new kd;break;default:f.indexOf(h)>=0&&o[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}l.setExtensions(a),l.setPlugins(o),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Z1(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function Zt(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var ct={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},gd=class{constructor(e){this.parser=e,this.name=ct.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,u=new Ne(16777215);c.color!==void 0&&u.setRGB(c.color[0],c.color[1],c.color[2],Wn);let h=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Sr(u),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Bo(u),l.distance=h;break;case"spot":l=new Uo(u),l.distance=h,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),ns(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},bd=class{constructor(){this.name=ct.KHR_MATERIALS_UNLIT}getMaterialType(){return qn}extendParams(e,t,n){let s=[];e.color=new Ne(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Wn),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Jt))}return Promise.all(s)}},xd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},_d=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Ge(r,r)}return Promise.all(s)}},yd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},vd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Sd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},Md=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_SHEEN}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new Ne(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Wn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Jt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},wd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},Td=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_VOLUME}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Ne().setRGB(r[0],r[1],r[2],Wn),Promise.all(s)}},Ad=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_IOR}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Ed=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Ne().setRGB(r[0],r[1],r[2],Wn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Jt)),Promise.all(s)}},Rd=class{constructor(e){this.parser=e,this.name=ct.EXT_MATERIALS_BUMP}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},Cd=class{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Zt(this.parser,e,this.name)!==null?un:null}extendMaterialParams(e,t){let n=Zt(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},Pd=class{constructor(e){this.parser=e,this.name=ct.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},Id=class{constructor(e){this.parser=e,this.name=ct.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,a.source,c)}},Ld=class{constructor(e){this.parser=e,this.name=ct.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,a.source,c)}},Nu=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let c=s.byteOffset||0,l=s.byteLength||0,u=s.count,h=s.byteStride,f=new Uint8Array(o,c,l);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(u,h,f,s.mode,s.filter).then(function(d){return d.buffer}):a.ready.then(function(){let d=new ArrayBuffer(u*h);return a.decodeGltfBuffer(new Uint8Array(d),u,h,f,s.mode,s.filter),d})})}else return null}},Dd=class{constructor(e){this.name=ct.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==Ti.TRIANGLES&&l.mode!==Ti.TRIANGLE_STRIP&&l.mode!==Ti.TRIANGLE_FAN&&l.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],c={};for(let l in a)o.push(this.parser.getDependency("accessor",a[l]).then(u=>(c[l]=u,c[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(l=>{let u=l.pop(),h=u.isGroup?u.children:[u],f=l[0].count,d=[];for(let m of h){let x=new Ue,p=new N,g=new fi,_=new N(1,1,1),v=new Ro(m.geometry,m.material,f);for(let S=0;S<f;S++)c.TRANSLATION&&p.fromBufferAttribute(c.TRANSLATION,S),c.ROTATION&&g.fromBufferAttribute(c.ROTATION,S),c.SCALE&&_.fromBufferAttribute(c.SCALE,S),v.setMatrixAt(S,x.compose(p,g,_));let y=null;for(let S in c)if(S==="_COLOR_0"){let M=c[S];v.instanceColor=new Ss(M.array,M.itemSize,M.normalized)}else if(S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"){if(y===null){let b=v.geometry;y=new En,y.name=b.name;for(let w in b.attributes)y.setAttribute(w,b.attributes[w]);for(let w in b.morphAttributes)y.morphAttributes[w]=b.morphAttributes[w];b.index!==null&&y.setIndex(b.index),y.morphTargetsRelative=b.morphTargetsRelative;for(let w of b.groups)y.addGroup(w.start,w.count,w.materialIndex);b.boundingBox!==null&&(y.boundingBox=b.boundingBox.clone()),b.boundingSphere!==null&&(y.boundingSphere=b.boundingSphere.clone()),y.drawRange.start=b.drawRange.start,y.drawRange.count=b.drawRange.count,y.userData=Object.assign({},b.userData),v.geometry=y}let M=c[S];y.setAttribute(S,new Ss(M.array,M.itemSize,M.normalized))}sn.prototype.copy.call(v,m),this.parser.assignFinalMaterial(v),d.push(v)}return u.isGroup?(u.clear(),u.add(...d),u):d[0]}))}},U0="glTF",sc=12,N0={JSON:1313821514,BIN:5130562},Nd=class{constructor(e){this.name=ct.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,sc),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==U0)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-sc,r=new DataView(e,sc),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let c=r.getUint32(a,!0);if(a+=4,c===N0.JSON){let l=new Uint8Array(e,sc+a,o);this.content=n.decode(l)}else if(c===N0.BIN){let l=sc+a;this.body=e.slice(l,l+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Fd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ct.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},c={},l={};for(let u in a){let h=Bd[u]||u.toLowerCase();o[h]=a[u]}for(let u in e.attributes){let h=Bd[u]||u.toLowerCase();if(a[u]!==void 0){let f=n.accessors[e.attributes[u]],d=Da[f.componentType];l[h]=d.name,c[h]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,f){s.decodeDracoFile(u,function(d){for(let m in d.attributes){let x=d.attributes[m],p=c[m];p!==void 0&&(x.normalized=p)}h(d)},o,l,Wn,f)})})}},Od=class{constructor(){this.name=ct.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},kd=class{constructor(){this.name=ct.KHR_MESH_QUANTIZATION}},Fu=class extends Yi{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=o*2,l=o*3,u=s-t,h=(n-t)/u,f=h*h,d=f*h,m=e*l,x=m-l,p=-2*d+3*f,g=d-f,_=1-p,v=g-f+h;for(let y=0;y!==o;y++){let S=a[x+y+o],M=a[x+y+c]*u,b=a[m+y+o],w=a[m+y]*u;r[y]=_*S+v*M+p*b+g*w}return r}},$1=new fi,Ud=class extends Fu{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return $1.fromArray(r).normalize().toArray(r),r}},Ti={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Da={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},F0={9728:Gt,9729:nn,9984:Ta,9985:Bl,9986:qo,9987:ni},O0={33071:vi,33648:sa,10497:Hi},dd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Bd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},$s={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Q1={CUBICSPLINE:void 0,LINEAR:br,STEP:gr},pd={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function eT(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new yr({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:jn})),i.DefaultMaterial}function Rr(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function ns(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function tT(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,u=e.length;l<u;l++){let h=e[l];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],c=[];for(let l=0,u=e.length;l<u;l++){let h=e[l];if(n){let f=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;a.push(f)}if(s){let f=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;o.push(f)}if(r){let f=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;c.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c)]).then(function(l){let u=l[0],h=l[1],f=l[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function nT(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function iT(i){let e,t=i.extensions&&i.extensions[ct.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+md(t.attributes):e=i.indices+":"+md(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+md(i.targets[n]);return e}function md(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function zd(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function sT(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var rT=new Ue,Gd=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Z1,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let c=o.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?(this.textureLoader=new Is(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new zo(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new _a(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return Rr(r,o,s),ns(o,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){for(let c of o.scenes)c.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,c=a.length;o<c;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let c=this.associations.get(a);c!=null&&this.associations.set(o,c);for(let[l,u]of a.children.entries())r(u,o.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[ct.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load(Ls.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=dd[s.type],o=Da[s.componentType],c=s.normalized===!0,l=new o(s.count*a);return Promise.resolve(new Ht(l,a,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],c=dd[s.type],l=Da[s.componentType],u=l.BYTES_PER_ELEMENT,h=u*c,f=s.byteOffset||0,d=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,m=s.normalized===!0,x,p;if(d&&d!==h){let g=Math.floor(f/d),_="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,v=t.cache.get(_);v||(x=new l(o,g*d,s.count*d/u),v=new da(x,d/u),t.cache.add(_,v)),p=new pa(v,c,f%d/u,m)}else o===null?x=new l(s.count*c):x=new l(o,f,s.count*c),p=new Ht(x,c,m);if(s.sparse!==void 0){let g=dd.SCALAR,_=Da[s.sparse.indices.componentType],v=s.sparse.indices.byteOffset||0,y=s.sparse.values.byteOffset||0,S=new _(a[1],v,s.sparse.count*g),M=new l(a[2],y,s.sparse.count*c);o!==null&&(p=new Ht(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let b=0,w=S.length;b<w;b++){let R=S[b];if(p.setX(R,M[b*c]),c>=2&&p.setY(R,M[b*c+1]),c>=3&&p.setZ(R,M[b*c+2]),c>=4&&p.setW(R,M[b*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}p.normalized=m}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let c=n.manager.getHandler(a.uri);c!==null&&(o=c)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],c=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=a.name||o.name||"",u.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(u.name=o.uri);let f=(r.samplers||{})[a.sampler]||{};return u.magFilter=F0[f.magFilter]||nn,u.minFilter=F0[f.minFilter]||ni,u.wrapS=O0[f.wrapS]||Hi,u.wrapT=O0[f.wrapT]||Hi,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==Gt&&u.minFilter!==nn,s.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let a=s.images[e],o=self.URL||self.webkitURL,c=a.uri||"",l=!1,u;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)u=n.getDependency("bufferView",a.bufferView).then(function(f){return new Promise(function(d,m){t.parse(f,d,m)})});else{if(a.bufferView!==void 0)c=n.getDependency("bufferView",a.bufferView).then(function(f){l=!0;let d=new Blob([f],{type:a.mimeType});return c=o.createObjectURL(d),c});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");u=Promise.resolve(c).then(function(f){return new Promise(function(d,m){let x=d;t.isImageBitmapLoader===!0&&(x=function(p){let g=new dn(p);g.needsUpdate=!0,d(g)}),t.load(Ls.resolveURL(f,r.path),x,void 0,m)})})}let h=u.then(function(f){return l===!0&&o.revokeObjectURL(c),ns(f,a),f.userData.mimeType=a.mimeType||sT(a.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),f});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[ct.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[ct.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=r.associations.get(a);a=r.extensions[ct.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,c)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new ba,ei.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new ga,ei.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),r&&(c.vertexColors=!0),a&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return yr}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},c=r.extensions||{},l=[];if(c[ct.KHR_MATERIALS_UNLIT]){let h=s[ct.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),l.push(h.extendParams(o,r,t))}else{let h=r.pbrMetallicRoughness||{};if(o.color=new Ne(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){let f=h.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],Wn),o.opacity=f[3]}h.baseColorTexture!==void 0&&l.push(t.assignTexture(o,"map",h.baseColorTexture,Jt)),o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Nn);let u=r.alphaMode||pd.OPAQUE;if(u===pd.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,u===pd.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==qn&&(l.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new Ge(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;o.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&a!==qn&&(l.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==qn){let h=r.emissiveFactor;o.emissive=new Ne().setRGB(h[0],h[1],h[2],Wn)}return r.emissiveTexture!==void 0&&a!==qn&&l.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Jt)),Promise.all(l).then(function(){let h=new a(o);return r.name&&(h.name=r.name),ns(h,r),t.associations.set(h,{materials:e}),r.extensions&&Rr(s,h,r),h})}createUniqueName(e){let t=kt.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let n=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,n),t+"_"+n}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[ct.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return k0(c,o,t)})}let a=[];for(let o=0,c=e.length;o<c;o++){let l=e[o],u=iT(l),h=s[u];if(h)a.push(h.promise);else{let f;l.extensions&&l.extensions[ct.KHR_DRACO_MESH_COMPRESSION]?f=r(l):f=k0(new En,l,t),l.mode===Ti.TRIANGLE_STRIP?f=f.then(d=>fd(d,Qo)):l.mode===Ti.TRIANGLE_FAN&&(f=f.then(d=>fd(d,Ea))),s[u]={primitive:l,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let c=0,l=a.length;c<l;c++){let u=a[c].material===void 0?eT(this.cache):this.getDependency("material",a[c].material);o.push(u)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(c){let l=c.slice(0,c.length-1),u=c[c.length-1],h=[];for(let d=0,m=u.length;d<m;d++){let x=u[d],p=a[d],g,_=l[d];if(p.mode===Ti.TRIANGLES||p.mode===Ti.TRIANGLE_STRIP||p.mode===Ti.TRIANGLE_FAN||p.mode===void 0){let v=r.isSkinnedMesh===!0,y=x.hasAttribute("skinIndex")&&x.hasAttribute("skinWeight");v&&y===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=v&&y?new Ao(x,_):new Ct(x,_),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(p.mode===Ti.LINES)g=new Xs(x,_);else if(p.mode===Ti.LINE_STRIP)g=new ji(x,_);else if(p.mode===Ti.LINE_LOOP)g=new js(x,_);else if(p.mode===Ti.POINTS)g=new Ks(x,_);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+p.mode);Object.keys(g.geometry.morphAttributes).length>0&&nT(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),ns(g,r),p.extensions&&Rr(s,g,p),t.assignFinalMaterial(g),h.push(g)}for(let d=0,m=h.length;d<m;d++)t.associations.set(h[d],{meshes:e,primitives:d});if(h.length===1)return r.extensions&&Rr(s,h[0],r),h[0];let f=new $n;r.extensions&&Rr(s,f,r),t.associations.set(f,{meshes:e});for(let d=0,m=h.length;d<m;d++)f.add(h[d]);return f})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new fn(Tu.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new vr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),ns(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],c=[];for(let l=0,u=a.length;l<u;l++){let h=a[l];if(h){o.push(h);let f=new Ue;r!==null&&f.fromArray(r.array,l*16),c.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Eo(o,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],c=[],l=[],u=[];for(let h=0,f=s.channels.length;h<f;h++){let d=s.channels[h],m=s.samplers[d.sampler],x=d.target,p=x.node,g=s.parameters!==void 0?s.parameters[m.input]:m.input,_=s.parameters!==void 0?s.parameters[m.output]:m.output;x.node!==void 0&&(a.push(this.getDependency("node",p)),o.push(this.getDependency("accessor",g)),c.push(this.getDependency("accessor",_)),l.push(m),u.push(x))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(u)]).then(function(h){let f=h[0],d=h[1],m=h[2],x=h[3],p=h[4],g=[];for(let v=0,y=f.length;v<y;v++){let S=f[v],M=d[v],b=m[v],w=x[v],R=p[v];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();let T=n._createAnimationTracks(S,M,b,w,R);if(T)for(let P=0;P<T.length;P++)g.push(T[P])}let _=new Oo(r,void 0,g);return ns(_,s),_})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let c=0,l=s.weights.length;c<l;c++)o.morphTargetInfluences[c]=s.weights[c]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let l=0,u=o.length;l<u;l++)a.push(n.getDependency("node",o[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),c]).then(function(l){let u=l[0],h=l[1],f=l[2];f!==null&&u.traverse(function(d){d.isSkinnedMesh&&d.bind(f,rT)});for(let d=0,m=h.length;d<m;d++)u.add(h[d]);if(u.userData.pivot!==void 0&&h.length>0){let d=u.userData.pivot,m=h[0];u.pivot=new N().fromArray(d),u.position.x-=d[0],u.position.y-=d[1],u.position.z-=d[2],m.position.set(0,0,0),delete u.userData.pivot}return u})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&o.push(c),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let u;if(r.isBone===!0?u=new ma:l.length>1?u=new $n:l.length===1?u=l[0]:u=new sn,u!==l[0])for(let h=0,f=l.length;h<f;h++)u.add(l[h]);if(r.name&&(u.userData.name=r.name,u.name=a),ns(u,r),r.extensions&&Rr(n,u,r),r.matrix!==void 0){let h=new Ue;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!s.associations.has(u))s.associations.set(u,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let h=s.associations.get(u);s.associations.set(u,{...h})}return s.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new $n;n.name&&(r.name=s.createUniqueName(n.name)),ns(r,n),n.extensions&&Rr(t,r,n);let a=n.nodes||[],o=[];for(let c=0,l=a.length;c<l;c++)o.push(s.getDependency("node",a[c]));return Promise.all(o).then(function(c){for(let u=0,h=c.length;u<h;u++){let f=c[u];f.parent!==null?r.add(L0(f)):r.add(f)}let l=u=>{let h=new Map;for(let[f,d]of s.associations)(f instanceof ei||f instanceof dn)&&h.set(f,d);return u.traverse(f=>{let d=s.associations.get(f);d!=null&&h.set(f,d)}),h};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,c=[];function l(d){d.morphTargetInfluences&&c.push(d.name?d.name:d.uuid)}$s[r.path]===$s.weights?(l(e),e.isGroup&&e.children.forEach(l)):c.push(o);let u;switch($s[r.path]){case $s.weights:u=Rs;break;case $s.rotation:u=Cs;break;case $s.translation:case $s.scale:u=Ys;break;default:n.itemSize===1?u=Rs:u=Ys;break}let h=s.interpolation!==void 0?Q1[s.interpolation]:br,f=this._getArrayFromAccessor(n);for(let d=0,m=c.length;d<m;d++){let x=new u(c[d]+"."+$s[r.path],t.array,f,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(x),a.push(x)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=zd(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Cs?Ud:Fu;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function aT(i,e,t){let n=e.attributes,s=new _t;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,l=o.max;if(c!==void 0&&l!==void 0){if(s.set(new N(c[0],c[1],c[2]),new N(l[0],l[1],l[2])),o.normalized){let u=zd(Da[o.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new N,c=new N;for(let l=0,u=r.length;l<u;l++){let h=r[l];if(h.POSITION!==void 0){let f=t.json.accessors[h.POSITION],d=f.min,m=f.max;if(d!==void 0&&m!==void 0){if(c.setX(Math.max(Math.abs(d[0]),Math.abs(m[0]))),c.setY(Math.max(Math.abs(d[1]),Math.abs(m[1]))),c.setZ(Math.max(Math.abs(d[2]),Math.abs(m[2]))),f.normalized){let x=zd(Da[f.componentType]);c.multiplyScalar(x)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new ln;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function k0(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(c){i.setAttribute(o,c)})}for(let a in n){let o=Bd[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return rt.workingColorSpace!==Wn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${rt.workingColorSpace}" not supported.`),ns(i,e),aT(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?tT(i,e.targets,t):i})}var B0=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(i),r,a=WebAssembly.instantiate(s,{}).then(function(g){r=g.instance,r.exports.__wasm_call_ctors()});function o(g){for(var _=new Uint8Array(g.length),v=0;v<g.length;++v){var y=g.charCodeAt(v);_[v]=y>96?y-97:y>64?y-39:y+4}for(var S=0,v=0;v<g.length;++v)_[S++]=_[v]<60?n[_[v]]:(_[v]-60)*64+_[++v];return _.buffer.slice(0,S)}function c(g,_,v,y,S,M,b){var w=g.exports.sbrk,R=y+3&-4,T=w(R*S),P=w(M.length),L=new Uint8Array(g.exports.memory.buffer);L.set(M,P);var D=_(T,y,S,P,M.length);if(D==0&&b&&b(T,R,S),v.set(L.subarray(T,T+y*S)),w(T-w(0)),D!=0)throw new Error("Malformed buffer data: "+D)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},u={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},h=[],f=0;function d(g){var _={object:new Worker(g),pending:0,requests:{}};return _.object.onmessage=function(v){var y=v.data;_.pending-=y.count,_.requests[y.id][y.action](y.value),delete _.requests[y.id]},_}function m(g){for(var _="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+p.name+";"+c.toString()+p.toString(),v=new Blob([_],{type:"text/javascript"}),y=URL.createObjectURL(v),S=h.length;S<g;++S)h[S]=d(y);for(var S=g;S<h.length;++S)h[S].object.postMessage({});h.length=g,URL.revokeObjectURL(y)}function x(g,_,v,y,S){for(var M=h[0],b=1;b<h.length;++b)h[b].pending<M.pending&&(M=h[b]);return new Promise(function(w,R){var T=new Uint8Array(v),P=++f;M.pending+=g,M.requests[P]={resolve:w,reject:R},M.object.postMessage({id:P,count:g,size:_,source:T,mode:y,filter:S},[T.buffer])})}function p(g){var _=g.data;self.ready.then(function(v){if(!_.id)return self.close();try{var y=new Uint8Array(_.count*_.size);c(v,v.exports[_.mode],y,_.count,_.size,_.source,v.exports[_.filter]),self.postMessage({id:_.id,count:_.count,action:"resolve",value:y},[y.buffer])}catch(S){self.postMessage({id:_.id,count:_.count,action:"reject",value:S})}})}return{ready:a,supported:!0,useWorkers:function(g){m(g)},decodeVertexBuffer:function(g,_,v,y,S){c(r,r.exports.meshopt_decodeVertexBuffer,g,_,v,y,r.exports[l[S]])},decodeIndexBuffer:function(g,_,v,y){c(r,r.exports.meshopt_decodeIndexBuffer,g,_,v,y)},decodeIndexSequence:function(g,_,v,y){c(r,r.exports.meshopt_decodeIndexSequence,g,_,v,y)},decodeGltfBuffer:function(g,_,v,y,S,M){c(r,r.exports[u[S]],g,_,v,y,r.exports[l[M]])},decodeGltfBufferAsync:function(g,_,v,y,S){return h.length>0?x(g,_,v,u[y],l[S]):a.then(function(){var M=new Uint8Array(g*_);return c(r,r.exports[u[y]],M,g,_,v,r.exports[l[S]]),M})}}})();var Mn=-Math.PI/2,wn=Math.PI/2,Je=Math.PI,j=(i=0,e=1,t=0,n=0,s=0)=>({yaw:i,pitch:s,zoom:e,x:t,y:n}),ve=(i,e,t,n,s,r,a,o)=>({id:i,name:e,panel:t,x:n,y:s,w:r,h:a,camera:o}),oT=[["front","Front",j(0)],["back","Back",j(Je)],["left","Left",j(Mn)],["right","Right",j(wn)],["front-left","Front left",j(-.65,1,0,0,.06)],["front-right","Front right",j(.65,1,0,0,.06)],["back-left","Back left",j(Je+.65,1,0,0,.06)],["back-right","Back right",j(Je-.65,1,0,0,.06)],["angle","Perspective",j(-.62,1.02,0,0,.2)],["low","Hero, low angle",j(-.35,1.05,0,0,-.2)],["above","From above",j(-.3,1,0,0,.42)],["detail","Chest detail",j(-.25,3.2,.03,.1,.05)],["detail-back","Back detail",j(Je-.25,3.2,-.03,.12,.05)]],Qs=(i,e={})=>[...oT.slice(0,-2).map(t=>e[t[0]]?[t[0],t[1],e[t[0]]]:t),...i],Na={frontL:"Left leg, front",frontR:"Right leg, front",backL:"Left leg, back",backR:"Right leg, back"},z0={pocketL:"Left back pocket",pocketR:"Right back pocket"},Ou=(i,e,t)=>Object.fromEntries(Object.entries(Na).map(([n,s])=>[n,{name:s,area:{...i,x:n==="frontL"||n==="backR"?i.x:-i.x},view:j(n.startsWith("back")?Je:0,e,n==="frontL"||n==="backR"?.09:-.09,t)}])),G0=i=>({pocketL:{name:"Left back pocket",area:{x:0,y:0,w:11.5,h:11},view:j(Je,3,-.09,i)},pocketR:{name:"Right back pocket",area:{x:0,y:0,w:11.5,h:11},view:j(Je,3,.09,i)}}),Ns={tee:{id:"tee",name:"Oversized T-shirt",type:"T-shirt",fit:"Oversized",gender:"Unisex",view:"Front, back and sleeves",version:1,about:"Boxy body, dropped shoulders and a thick ribbed collar.",size:"Shown in size L: 76 cm long",model:"mockup-tee.glb",normal:"mockup-tee-normal.webp",fabric:"heavy",height:.76,width:.83,parts:{front:"Front",back:"Back",sleeveL:"Left sleeve",sleeveR:"Right sleeve",collar:"Collar"},ribs:["collar"],panels:{front:{name:"Front",area:{x:0,y:-3,w:38,h:50},view:j(0)},back:{name:"Back",area:{x:0,y:2,w:38,h:56},view:j(Je)},sleeveL:{name:"Left sleeve",area:{x:-1.8,y:0,w:16,h:20},view:j(Mn,1.9,0,.1)},sleeveR:{name:"Right sleeve",area:{x:1.8,y:0,w:16,h:20},view:j(wn,1.9,0,.1)}},places:[ve("full-front","Full front","front",0,0,34,42,j(0,1.15)),ve("center-chest","Center chest","front",0,11,28,18,j(0,1.6,0,.1)),ve("oversized-front","Oversized front","front",0,-3,38,50,j(0,1.1)),ve("left-chest","Left chest","front",11,13,9,9,j(-.12,2.2,.08,.13)),ve("right-chest","Right chest","front",-11,13,9,9,j(.12,2.2,-.08,.13)),ve("small-center","Small center","front",0,17,8,5,j(0,2.2,0,.15)),ve("hem-front","Bottom hem","front",11,-30,8,6,j(-.12,2.2,.08,-.24)),ve("full-back","Full back","back",0,3,36,46,j(Je,1.15)),ve("upper-back","Upper back","back",0,20,30,14,j(Je,1.6,0,.15)),ve("nape","Below the collar","back",0,30,8,4,j(Je,2.6,0,.27)),ve("oversized-back","Oversized back","back",0,2,38,56,j(Je,1.08)),ve("lower-back","Lower back","back",0,-26,26,10,j(Je,1.6,0,-.2)),ve("left-sleeve","Left sleeve","sleeveL",-1.8,1,9,9,j(Mn,2.2,0,.12)),ve("right-sleeve","Right sleeve","sleeveR",1.8,1,9,9,j(wn,2.2,0,.12)),ve("left-cuff","Left sleeve hem","sleeveL",-1.8,-8,10,3,j(Mn,2.4,0,.06)),ve("right-cuff","Right sleeve hem","sleeveR",1.8,-8,10,3,j(wn,2.4,0,.06))]},hoodie:{id:"hoodie",name:"Heavyweight hoodie",type:"Hoodie",fit:"Relaxed",gender:"Unisex",view:"Front, back, sleeves, hood and pocket",version:1,about:"Thick pullover with a double hood, front pocket and drawstrings.",size:"Shown in size L: 70 cm long",model:"mockup-hoodie.glb",normal:null,fabric:"fleece",height:1,width:1.04,parts:{front:"Front",back:"Back",sleeveL:"Left sleeve",sleeveR:"Right sleeve",hood:"Hood",pocket:"Pocket",cuffs:"Cuffs",waistband:"Waistband",cords:"Drawstrings"},ribs:["cuffs","waistband"],panels:{front:{name:"Front",area:{x:0,y:5,w:38,h:31},view:j(0)},back:{name:"Back",area:{x:0,y:1,w:40,h:54},view:j(Je)},sleeveL:{name:"Left sleeve",area:{x:0,y:0,w:15,h:46},view:j(Mn,1.4)},sleeveR:{name:"Right sleeve",area:{x:0,y:0,w:15,h:46},view:j(wn,1.4)},hoodL:{name:"Hood, left side",area:{x:-1,y:1,w:15,h:17},view:j(Mn,2.4,0,.35)},hoodR:{name:"Hood, right side",area:{x:1,y:1,w:15,h:17},view:j(wn,2.4,0,.35)},pocket:{name:"Pocket",area:{x:0,y:0,w:22,h:17},view:j(0,2.2,0,-.32)}},places:[ve("center-chest","Center chest","front",0,7,30,20,j(0,1.6,0,.03)),ve("full-front","Full front","front",0,5,34,31,j(0,1.45)),ve("left-chest","Left chest","front",12,12,9,9,j(-.12,2.4,.1,.1)),ve("right-chest","Right chest","front",-12,12,9,9,j(.12,2.4,-.1,.1)),ve("full-back","Full back","back",0,1,38,50,j(Je,1.2,0,-.05)),ve("upper-back","Upper back","back",0,18,32,14,j(Je,1.7,0,.12)),ve("oversized-back","Oversized back","back",0,1,40,54,j(Je,1.15,0,-.05)),ve("lower-back","Lower back","back",0,-24,28,10,j(Je,1.7,0,-.3)),ve("left-sleeve","Left sleeve","sleeveL",0,10,10,10,j(Mn,2,0,.06)),ve("right-sleeve","Right sleeve","sleeveR",0,10,10,10,j(wn,2,0,.06)),ve("left-sleeve-long","Down the left sleeve","sleeveL",0,-2,9,44,j(Mn,1.4,0,-.05)),ve("right-sleeve-long","Down the right sleeve","sleeveR",0,-2,9,44,j(wn,1.4,0,-.05)),ve("hood-left","Hood, left side","hoodL",-1,1,11,11,j(Mn,2.6,0,.34)),ve("hood-right","Hood, right side","hoodR",1,1,11,11,j(wn,2.6,0,.34)),ve("pocket","Pocket","pocket",0,0,18,11,j(0,2.4,0,-.3))]},cap:{id:"cap",name:"Structured cap",type:"Headwear",fit:"Structured",gender:"Unisex",view:"Front, both sides, back and brim",version:1,about:"Firm front panels, a curved brim with tonal stitching and an adjustable strap.",size:"Shown in one size: 58 cm around",model:"mockup-cap.glb",normal:null,fabric:"twill",height:.2,width:.22,floor:-.06,deep:.3,cloths:{stitch:"cotton",band:"cotton",strap:"twill"},parts:{front:"Front",sideL:"Left side",sideR:"Right side",back:"Back",brim:"Brim",underbrim:"Under the brim",button:"Button and air holes",strap:"Strap",band:"Sweatband",stitch:"Stitching"},ribs:[],sides:{front:"front",back:"back",left:"sideL",right:"sideR"},panels:{front:{name:"Front",area:{x:0,y:-1,w:13,h:7.8},view:j(0,1.3,0,.01,.05)},back:{name:"Back",area:{x:0,y:-2.7,w:13,h:3.6},view:j(Je,1.3,0,.01,.08)},sideL:{name:"Left side",area:{x:0,y:-1.6,w:8,h:7},view:j(Mn,1.3,0,.01,.05)},sideR:{name:"Right side",area:{x:0,y:-1.6,w:8,h:7},view:j(wn,1.3,0,.01,.05)},brim:{name:"Brim",area:{x:0,y:-.2,w:13,h:5.4},view:j(0,1.3,0,-.15,.95)}},places:[ve("front","Front","front",0,-1,11,6.4,j(0,1.7,0,.01,.05)),ve("front-large","Large front","front",0,-1,13,7.8,j(0,1.5,0,.01,.05)),ve("front-small","Small front","front",0,-1.8,6,3.5,j(0,2,0,0,.05)),ve("left-side","Left side","sideL",0,-2,6.5,4.5,j(Mn,1.8,0,0,.05)),ve("right-side","Right side","sideR",0,-2,6.5,4.5,j(wn,1.8,0,0,.05)),ve("back","Back","back",0,-2.7,10,2.8,j(Je,1.8,0,.01,.08)),ve("brim","Brim","brim",0,-.2,9,3.6,j(0,1.7,0,-.17,.95))],cameras:Qs([["detail","Front detail",j(-.35,2.6,0,.01,.08)],["detail-back","Strap detail",j(Je-.3,2.6,0,-.03,.05)]],{front:j(0,1,0,0,.08),back:j(Je,1,0,0,.08),left:j(Mn,1,0,0,.04),right:j(wn,1,0,0,.04),angle:j(-.62,1.02,0,0,.26),above:j(-.3,1,0,0,.75),low:j(-.45,1.05,0,0,-.12)})},dadcap:{id:"dadcap",name:"Washed vintage cap",type:"Headwear",fit:"Low and soft",gender:"Unisex",view:"Front, both sides, back and brim",version:1,about:"Soft, unlined cotton that is lighter along its seams, with folded seams and a well curved brim.",size:"Shown in one size: 58 cm around",model:"mockup-dadcap.glb",normal:null,fabric:"twill",height:.2,width:.22,floor:-.06,deep:.3,cloths:{stitch:"cotton",band:"cotton",strap:"twill"},parts:{front:"Front",sideL:"Left side",sideR:"Right side",back:"Back",brim:"Brim",underbrim:"Under the brim",button:"Button and air holes",strap:"Strap",band:"Sweatband",stitch:"Stitching"},ribs:[],sides:{front:"front",back:"back",left:"sideL",right:"sideR"},panels:{front:{name:"Front",area:{x:0,y:-1,w:13,h:7.8},view:j(0,1.3,0,.01,.05)},back:{name:"Back",area:{x:0,y:-2.7,w:13,h:3.6},view:j(Je,1.3,0,.01,.08)},sideL:{name:"Left side",area:{x:0,y:-1.6,w:8,h:7},view:j(Mn,1.3,0,.01,.05)},sideR:{name:"Right side",area:{x:0,y:-1.6,w:8,h:7},view:j(wn,1.3,0,.01,.05)},brim:{name:"Brim",area:{x:0,y:-.2,w:13,h:5.4},view:j(0,1.3,0,-.15,.95)}},places:[ve("front","Front","front",0,-1,11,6.4,j(0,1.7,0,.01,.05)),ve("front-large","Large front","front",0,-1,13,7.8,j(0,1.5,0,.01,.05)),ve("front-small","Small front","front",0,-1.8,6,3.5,j(0,2,0,0,.05)),ve("left-side","Left side","sideL",0,-2,6.5,4.5,j(Mn,1.8,0,0,.05)),ve("right-side","Right side","sideR",0,-2,6.5,4.5,j(wn,1.8,0,0,.05)),ve("back","Back","back",0,-2.7,10,2.8,j(Je,1.8,0,.01,.08)),ve("brim","Brim","brim",0,-.2,9,3.6,j(0,1.7,0,-.17,.95))],cameras:Qs([["detail","Front detail",j(-.35,2.6,0,.01,.08)],["detail-back","Strap detail",j(Je-.3,2.6,0,-.03,.05)]],{front:j(0,1,0,0,.08),back:j(Je,1,0,0,.08),left:j(Mn,1,0,0,.04),right:j(wn,1,0,0,.04),angle:j(-.62,1.02,0,0,.26),above:j(-.3,1,0,0,.75),low:j(-.45,1.05,0,0,-.12)})},tote:{id:"tote",name:"Canvas tote bag",type:"Bag",fit:"Classic",gender:"Unisex",view:"Front and back",version:1,about:"Heavy canvas with a stitched hem and two long webbing handles.",size:"Shown at 38 cm wide and 42 cm tall",model:"mockup-tote.glb",normal:null,fabric:"canvas",height:.72,width:.4,cloths:{stitch:"cotton"},parts:{front:"Front",back:"Back",handles:"Handles",stitch:"Stitching"},ribs:[],sides:{front:"front",back:"back"},panels:{front:{name:"Front",area:{x:0,y:-1.5,w:32,h:34},view:j(0,1.3,0,-.12)},back:{name:"Back",area:{x:0,y:-1.5,w:32,h:34},view:j(Je,1.3,0,-.12)}},places:[ve("full-front","Full front","front",0,-1.5,26,29,j(0,1.45,0,-.14)),ve("large-front","Large front","front",0,-1.5,32,34,j(0,1.35,0,-.14)),ve("center-front","Center","front",0,0,16,16,j(0,1.9,0,-.13)),ve("small-front","Small logo","front",0,10,9,6,j(0,2.4,0,-.05)),ve("corner-front","Bottom corner","front",11,-15,8,6,j(-.15,2.6,.09,-.26)),ve("full-back","Full back","back",0,-1.5,26,29,j(Je,1.45,0,-.14)),ve("large-back","Large back","back",0,-1.5,32,34,j(Je,1.35,0,-.14)),ve("small-back","Small logo on the back","back",0,10,9,6,j(Je,2.4,0,-.05))],cameras:Qs([["detail","Front detail",j(-.25,3,.03,-.12,.05)],["handles","Handle detail",j(-.35,3,.05,.07,.12)],["detail-back","Back detail",j(Je-.25,3,-.03,-.12,.05)]])},jeans:{id:"jeans",name:"Straight jeans",type:"Bottoms",fit:"Relaxed",gender:"Unisex",view:"Front, back and back pockets",version:1,about:"Heavy denim with double stitching, rivets and two printable back pockets.",size:"Shown in waist 32, length 32",model:"mockup-jeans.glb",normal:null,fabric:"denim",height:1.05,width:.42,cloths:{stitch:"cotton",metal:"metal"},parts:{...Na,...z0,waistband:"Waistband and loops",stitch:"Stitching",metal:"Button and rivets"},ribs:[],sides:{front:"frontL",back:"backL"},panels:{...Ou({x:0,y:-8,w:19,h:78},1.05,0),...G0(.3)},places:[...[["L",1],["R",-1]].flatMap(([i,e])=>{let t=i==="L"?"Left":"Right";return[ve("thigh-"+i,t+" thigh","front"+i,0,20,13,14,j(0,2.4,.1*e,.26)),ve("knee-"+i,t+" knee","front"+i,0,-4,13,13,j(0,2.4,.11*e,0)),ve("lower-leg-"+i,t+" lower leg","front"+i,0,-33,12,16,j(0,2.2,.11*e,-.3)),ve("leg-"+i,t+" leg, full length","front"+i,0,-6,15,70,j(0,1.15,.05*e)),ve("back-pocket-"+i,t+" back pocket","pocket"+i,0,.3,9,8,j(Je,3.2,-.08*e,.3)),ve("back-thigh-"+i,t+" thigh, back","back"+i,0,8,13,14,j(Je,2.4,-.1*e,.12)),ve("back-leg-"+i,t+" leg, back","back"+i,0,-14,14,54,j(Je,1.3,-.05*e,-.1))]})],cameras:Qs([["detail","Pocket detail",j(-.35,3.2,.06,.38,.05)],["detail-back","Back pockets",j(Je-.2,2.6,0,.33,.05)]])},shorts:{id:"shorts",name:"Mesh shorts",type:"Bottoms",fit:"Loose",gender:"Unisex",view:"Front and back of both legs",version:1,about:"Wide sports shorts with an elastic waistband and a drawstring.",size:"Shown in size L: 54 cm long",model:"mockup-shorts.glb",normal:null,fabric:"mesh",height:.56,width:.56,cloths:{stitch:"cotton",metal:"metal",cords:"cotton",waistband:"polyester"},parts:{...Na,waistband:"Waistband",cords:"Drawstring",stitch:"Stitching",metal:"Eyelets and cord ends"},ribs:[],sides:{front:"frontL",back:"backL"},panels:Ou({x:0,y:-3,w:27,h:36},1.35,0),places:[...[["L",1],["R",-1]].flatMap(([i,e])=>{let t=i==="L"?"Left":"Right";return[ve("leg-"+i,t+" leg","front"+i,0,-8,18,18,j(0,1.8,.12*e,-.08)),ve("leg-large-"+i,t+" leg, large","front"+i,0,-3,27,36,j(0,1.35,.08*e)),ve("leg-small-"+i,t+" leg, small logo","front"+i,4*e,-15,8,6,j(0,2.6,.17*e,-.15)),ve("back-leg-"+i,t+" leg, back","back"+i,0,-8,18,18,j(Je,1.8,-.12*e,-.08)),ve("back-large-"+i,t+" leg, back, large","back"+i,0,-3,27,36,j(Je,1.35,-.08*e))]})],cameras:Qs([["detail","Drawstring detail",j(-.25,2.8,0,.15,.05)],["detail-back","Back detail",j(Je-.25,2.6,-.03,.1,.05)]])},jorts:{id:"jorts",name:"Denim shorts",type:"Bottoms",fit:"Relaxed",gender:"Unisex",view:"Front, back and back pockets",version:1,about:"Cut-off denim with a frayed edge, double stitching and two printable back pockets.",size:"Shown in waist 32: 45 cm long",model:"mockup-jorts.glb",normal:null,fabric:"denim",height:.5,width:.46,cloths:{stitch:"cotton",metal:"metal"},parts:{...Na,...z0,waistband:"Waistband and loops",stitch:"Stitching",metal:"Button and rivets",fray:"Loose threads"},ribs:[],sides:{front:"frontL",back:"backL"},panels:{...Ou({x:0,y:-4,w:21,h:24},1.4,0),...G0(.05)},places:[...[["L",1],["R",-1]].flatMap(([i,e])=>{let t=i==="L"?"Left":"Right";return[ve("leg-"+i,t+" leg","front"+i,0,-6,16,15,j(0,1.9,.09*e,-.06)),ve("hem-"+i,t+" hem","front"+i,0,-13,14,6,j(0,2.4,.1*e,-.14)),ve("back-pocket-"+i,t+" back pocket","pocket"+i,0,.3,9,8,j(Je,2.4,-.08*e,.03)),ve("back-leg-"+i,t+" leg, back","back"+i,0,-13,15,6,j(Je,2.4,-.1*e,-.14))]})],cameras:Qs([["detail","Pocket detail",j(-.35,2.4,.05,.12,.05)],["detail-back","Back pockets",j(Je-.2,1.7,0,.06,.05)]])},trackjacket:{id:"trackjacket",name:"Nylon track jacket",type:"Jacket",fit:"Boxy",gender:"Unisex",view:"Front, back and sleeves",version:1,about:"Light nylon with a stand collar, full zipper, side panels, piping and elastic edges.",size:"Shown in size L: 66 cm long",model:"mockup-trackjacket.glb",normal:null,fabric:"shell",height:.8,width:1.06,cloths:{stitch:"cotton",metal:"metal",zip:"polyester"},parts:{front:"Front",back:"Back",sleeveL:"Left sleeve",sleeveR:"Right sleeve",accent:"Side panels",piping:"Piping",collar:"Collar",waistband:"Hem band",cuffs:"Cuffs",zip:"Zipper",stitch:"Stitching",metal:"Zipper puller"},ribs:[],panels:{front:{name:"Front",area:{x:0,y:-3,w:30,h:42},view:j(0)},back:{name:"Back",area:{x:0,y:1,w:34,h:48},view:j(Je)},sleeveL:{name:"Left sleeve",area:{x:0,y:3,w:15,h:36},view:j(Mn,1.4)},sleeveR:{name:"Right sleeve",area:{x:0,y:3,w:15,h:36},view:j(wn,1.4)}},places:[ve("center-chest","Across the chest","front",0,7,29,17,j(0,1.6,0,.06)),ve("full-front","Full front","front",0,-3,29,40,j(0,1.2)),ve("left-chest","Left chest","front",10.5,14,8,8,j(-.12,2.4,.08,.13)),ve("right-chest","Right chest","front",-10.5,14,8,8,j(.12,2.4,-.08,.13)),ve("full-back","Full back","back",0,1,33,42,j(Je,1.2)),ve("upper-back","Upper back","back",0,15,32,13,j(Je,1.7,0,.12)),ve("lower-back","Lower back","back",0,-18,28,9,j(Je,1.7,0,-.2)),ve("left-sleeve","Left sleeve","sleeveL",0,12,10,10,j(Mn,2,0,.08)),ve("right-sleeve","Right sleeve","sleeveR",0,12,10,10,j(wn,2,0,.08)),ve("left-sleeve-long","Down the left sleeve","sleeveL",0,3,8,34,j(Mn,1.4)),ve("right-sleeve-long","Down the right sleeve","sleeveR",0,3,8,34,j(wn,1.4))]},trackpants:{id:"trackpants",name:"Nylon track pants",type:"Bottoms",fit:"Wide",gender:"Unisex",view:"Front and back of both legs",version:1,about:"Light nylon with side panels, piping, and elastic at the waist and ankles.",size:"Shown in size L: 101 cm long",model:"mockup-trackpants.glb",normal:null,fabric:"shell",height:1.01,width:.46,cloths:{stitch:"cotton",metal:"metal",cords:"cotton"},parts:{...Na,accent:"Side panels",piping:"Piping",waistband:"Waistband",cuffs:"Ankle cuffs",cords:"Drawstring",stitch:"Stitching",metal:"Eyelets and cord ends"},ribs:[],sides:{front:"frontL",back:"backL"},panels:Ou({x:0,y:-6,w:18,h:76},1.05,0),places:[...[["L",1],["R",-1]].flatMap(([i,e])=>{let t=i==="L"?"Left":"Right";return[ve("thigh-"+i,t+" thigh","front"+i,0,12,12,12,j(0,2.4,.1*e,.2)),ve("leg-"+i,t+" leg, full length","front"+i,0,-6,14,68,j(0,1.15,.05*e)),ve("knee-"+i,t+" knee","front"+i,0,-8,12,12,j(0,2.4,.11*e,-.02)),ve("lower-leg-"+i,t+" lower leg","front"+i,0,-28,12,16,j(0,2.2,.11*e,-.24)),ve("back-thigh-"+i,t+" thigh, back","back"+i,0,10,13,14,j(Je,2.4,-.1*e,.16)),ve("back-leg-"+i,t+" leg, back","back"+i,0,-12,14,56,j(Je,1.3,-.05*e,-.08))]})],cameras:Qs([["detail","Side panel",j(-.7,3,.03,.33,.05)],["detail-back","Ankle cuffs",j(-.3,2.8,0,-.38,.05)]])}},cT=(i,e,t,n,s,r,a,o)=>{let l=(d,m)=>x=>x.zoom>1||x.y?{...x,zoom:Math.max(1,+(x.zoom*1.65/Math.max(d.height,d.width)).toFixed(2)),y:+(x.y+m).toFixed(3)}:j(x.yaw,1.5,x.x,m*.8,x.pitch),u=(d,m)=>{let x=l(d,m);return{panels:Object.fromEntries(Object.entries(d.panels).map(([p,g])=>[p,{...g,view:x(g.view)}])),places:d.places.map(p=>({...p,camera:x(p.camera)})),near:x}},h=u(s,a),f=u(r,o);return{...s,id:i,name:e,about:t,size:n,type:"Set",view:"Jacket and pants, all sides",model:"mockup-"+i+".glb",height:1.65,width:1.06,cloths:{...r.cloths,...s.cloths},parts:{...s.parts,front:"Jacket front",back:"Jacket back",...Na,accent:"Side panels",cuffs:"Cuffs and ankles",waistband:"Hem band and waistband",metal:"Zipper puller"},panels:{...h.panels,...f.panels},places:[...h.places,...f.places],cameras:Qs([["detail","Collar and chest",j(-.3,3.6,.03,a+.2,.1)],["detail-back","Side panels",j(-.8,2.6,0,.12,.05)]])}};Ns.tracksuit=cT("tracksuit","Nylon tracksuit","The track jacket and track pants worn together. Print on the chest, back, sleeves and legs.","Shown in size L",Ns.trackjacket,Ns.trackpants,.46,-.28);var Fa=i=>{let e=i.replace(/-in$/,"");return e==="hoodL"||e==="hoodR"?"hood":e==="cuffL"||e==="cuffR"?"cuffs":e==="eyelets"||e==="hole"?"button":e==="tape"?"band":e==="frontHem"?"front":e==="backHem"?"back":e==="frontStitch"?"stitch":e==="loops"?"waistband":/^hem[LR]$/.test(e)?"front"+e.at(-1):e};var lT={cotton:{name:"Cotton",tile:1.6,bump:.012,dark:.1,rough:.94,sheen:.12,about:"Smooth jersey knit"},heavy:{name:"Heavyweight cotton",tile:2.4,bump:.02,dark:.14,rough:.96,sheen:.16,about:"Dense, structured knit"},terry:{name:"French terry",tile:3.2,bump:.026,dark:.16,rough:.97,sheen:.2,about:"Soft knit with a fine diagonal"},fleece:{name:"Fleece",tile:5,bump:.03,dark:.09,rough:1,sheen:.42,about:"Brushed and warm"},polyester:{name:"Polyester",tile:1.2,bump:.006,dark:.05,rough:.58,sheen:.05,about:"Smooth with a light shine"},mesh:{name:"Mesh",tile:2.4,bump:.05,dark:.6,rough:.66,sheen:.05,about:"Open sportswear knit"},nylon:{name:"Nylon",tile:2.5,bump:.012,dark:.08,rough:.4,sheen:.02,about:"Crisp ripstop weave"},rib:{name:"Rib knit",tile:3,bump:.07,dark:.3,rough:.95,sheen:.16,about:"Raised vertical ribs"},denim:{name:"Denim",tile:2,bump:.022,dark:.12,rough:.95,sheen:.04,grain:1,weft:.55,about:"Diagonal twill weave"},twill:{name:"Cotton twill",tile:2,bump:.02,dark:.3,rough:.9,sheen:.2,grain:.4,weft:.13,about:"Fine diagonal, for caps"},canvas:{name:"Canvas",tile:2.4,bump:.03,dark:.22,rough:.97,sheen:.06,about:"Heavy plain weave, for bags"},shell:{name:"Track nylon",tile:1.6,bump:.004,dark:.1,rough:.66,sheen:.34,crinkle:.3,about:"Light, crinkled tracksuit nylon"}},Hd={knit:i=>(e,t)=>{let n=e*i%1,s=(t*i*.8+Math.abs(n-.5)*1.1)%1;return .35+.65*Math.sin(Math.PI*n)**.6*(.55+.45*Math.sin(Math.PI*s))},cotton:(i,e)=>Hd.knit(20)(i,e),heavy:(i,e)=>Hd.knit(20)(i,e),terry:(i,e)=>{let t=i*20%1,n=(e*20+Math.floor(i*20)*.25)%1;return .3+.7*Math.sin(Math.PI*t)**.7*Math.sin(Math.PI*n)**.7},polyester:(i,e)=>.6+.4*Math.sin(i*24*Math.PI*2)*Math.sin(e*24*Math.PI*2),mesh:(i,e)=>{let t=Math.floor(e*8),n=(i*8+t%2*.5)%1-.5,s=e*8%1-.5,r=Math.hypot(n,s);return Math.min(1,Math.max(0,(r-.2)*7))},nylon:(i,e)=>{let t=Math.max(Math.abs(i*5%1-.5),Math.abs(e*5%1-.5));return .45+.25*Math.sin(i*40*Math.PI*2)*Math.sin(e*40*Math.PI*2)+(t>.45?.3:0)},rib:i=>Math.sin(Math.PI*(i*8%1))**.8,denim:(i,e)=>.25+.75*Math.abs(Math.sin(Math.PI*(i*16+e*16)))**.8,twill:(i,e)=>.3+.7*Math.abs(Math.sin(Math.PI*(i*30+e*30)))**.7,shell:(i,e)=>{let t=i*40,n=e*40,s=(Math.floor(t)+Math.floor(n))%2;return .55+.45*Math.sin(s?Math.PI*(t%1):Math.PI*(n%1))},canvas:(i,e)=>{let t=i*32,n=e*32;return .25+.75*((Math.floor(t)+Math.floor(n))%2?Math.sin(Math.PI*(t%1))**.6*(.6+.4*Math.sin(Math.PI*(n%1))):Math.sin(Math.PI*(n%1))**.6*(.6+.4*Math.sin(Math.PI*(t%1))))}},Wd=(i,e)=>{let t=new ws(i);return t.wrapS=t.wrapT=Hi,t.colorSpace=si,t.minFilter=ni,t.anisotropy=8,t},uT=i=>{let t=Vt(512),n=t.getContext("2d"),s=n.createImageData(512,512),r=fs("grain"),a=fs("wear"),o=Hd[i];for(let c=0;c<512;c++)for(let l=0;l<512;l++){let u=c*512+l,h=i==="fleece"?r[u]*.82+a[u]*.18:o(l/512,c/512)*.84+r[u]*.16;s.data.set([h*255,h*255,h*255,255],u*4)}return n.putImageData(s,0,0),Wd(t)},hT=()=>{let e=Vt(512),t=e.getContext("2d"),n=t.createImageData(512,512),s=fs("wear"),r=fs("patch"),a=fs("grain");for(let o=0;o<512*512;o++)n.data.set([s[o]*255,r[o]*255,a[o]*255,255],o*4);return t.putImageData(n,0,0),Wd(e)},fT=()=>{let e=Vt(512),t=e.getContext("2d"),n=t.createImageData(512,512),s=new Float32Array(512*512),r=11,a=()=>(r=r*16807%2147483647)/2147483647;for(let o=0;o<150;o++){let c=a()*512,l=a()*512,u=Math.PI/2+(a()+a()-1)*1.5,h=14+a()**2*85,f=2.5+a()*5,d=(.25+.75*a())*Math.min(1,h/45)*(a()<.3?-1:1),m=(a()-.5)*.006,x=Math.cos(u),p=Math.sin(u),g=Math.ceil(h+f*5);for(let _=-g;_<=g;_++)for(let v=-g;v<=g;v++){let y=v*x+_*p,S=-v*p+_*x+m*y*y;if(Math.abs(y)>h||Math.abs(S)>f*5)continue;let M=S>0?f:f*2.2;s[(Math.floor(l+_)+512*4)%512*512+(Math.floor(c+v)+512*4)%512]+=d*(1-(y/h)**2)**2*Math.exp(-Math.sqrt(S*S+1.5)/M)}}for(let o=0;o<512*512;o++){let c=Math.max(0,Math.min(255,95+s[o]*85));n.data.set([c,c,c,255],o*4)}return t.putImageData(n,0,0),Wd(e)},Vd=()=>{let i=new ws(Vt(1));return i.colorSpace=si,i},dT={standard:"Standard",dyed:"Garment dyed",vintage:"Vintage wash",acid:"Acid wash",stone:"Stone wash",faded:"Sun faded",distressed:"Distressed",heather:"Heathered",washed:"Pigment washed",worn:"Worn denim"},pT=Object.keys(dT),mT=`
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
}`,gT=`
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
 float retro=fx.b*(1.-smoothstep(.42,.6,fx.g));`,bT=`
 {vec2 cx=dFdx(vCm),cy=dFdy(vCm);float h0=raised(vCm),hx=raised(vCm+cx)-h0,hy=raised(vCm+cy)-h0;
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 vec3 lean=sign(det)*(hx*r1+hy*r2)*.01;normal=normalize(abs(det)*normal-lean);}`;function V0({normalMap:i=null,simple:e=!1}={}){let t=new un({roughness:.95,metalness:0,side:jn});i&&(t.normalMap=i,t.normalScale.set(.9,-.9));let n=t.userData.u={uArt:{value:ds("blank",Vd)},uFx:{value:ds("blank",Vd)},uWeave:{value:null},uNoise:{value:ds("noise-texture",hT)},uCrease:{value:ds("blank",Vd)},uCrinkle:{value:0},uRegion:{value:new ft(0,0,1,1)},uWeaveSet:{value:new ft(1,0,0,0)},uFinish:{value:new ft},uCloth:{value:new N(1,1,1)},uWorn:{value:0},uMetal:{value:0},uWeft:{value:0},uHasArt:{value:0},uRough:{value:.95},uFlash:{value:0},uAo:{value:1},uFlat:{value:0}};return t.onBeforeCompile=s=>{Object.assign(s.uniforms,n),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 cm;attribute vec4 shade;varying vec2 vCm;varying vec4 vShade;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vCm=cm;vShade=shade;`),s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
`+mT).replace("#include <map_fragment>",gT).replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(uRough,.14,clamp(fx.g,0.,1.));").replace("#include <metalnessmap_fragment>","float metalnessFactor=max(fx.b,uMetal);").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+bT).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*fx.b*.16;totalEmissiveRadiance+=vec3(.9,.95,1.)*retro*uFlash*pow(max(0.,dot(normal,normalize(vViewPosition))),3.);`).replace("#include <aomap_fragment>",`float deep=mix(1.,vShade.r,uAo);reflectedLight.indirectDiffuse*=deep*(.6+.4*deep);reflectedLight.indirectSpecular*=deep*deep;reflectedLight.directDiffuse*=mix(1.,deep,.45);
#ifdef USE_SHEEN
 sheenSpecularIndirect*=deep*deep;
#endif`)},t.customProgramCacheKey=()=>"cloth"+(i?1:0)+(e?1:0),t}function H0(i,{color:e,fabric:t,finish:n="standard",amount:s=.6,simple:r=!1,metal:a=!1}){let o=lT[t],c=i.userData.u,l=[1,3,5].map(h=>parseInt(e.slice(h,h+2),16)/255);c.uCloth.value.set(...l),c.uWeave.value=ds("weave-"+t,()=>uT(t)),c.uWeaveSet.value.set(1/o.tile,o.bump,o.dark,a?0:o.grain||0),c.uWeft.value=a?0:o.weft||0,c.uCrinkle.value=a?0:o.crinkle||0,o.crinkle&&(c.uCrease.value=ds("creased",fT)),c.uFinish.value.set(pT.indexOf(n),s,0,0),c.uRough.value=a?.42:o.rough,c.uMetal.value=a?.85:0;let u=r?0:o.sheen;i.sheen>0!=u>0&&(i.needsUpdate=!0),i.sheen=u,i.sheenRoughness=.7,i.sheenColor=new Ne(...l.map(h=>.25+.75*h))}var xT={standard:{name:"Standard print",about:"Flat ink on the cloth",set:[]},screen:{name:"Screen print",about:"A thin, solid layer of ink",set:["amount","crack","wear","fade"]},dtf:{name:"DTF",about:"A smooth film with a light shine",set:["amount","gloss"]},dtg:{name:"DTG",about:"Ink that soaks into the cloth",set:["amount"]},embroidery:{name:"Embroidery",about:"Raised stitched threads",set:["depth","density","angle","gloss"]},puff:{name:"Puff print",about:"Ink that swells into rounded shapes",set:["depth","wear"]},vintage:{name:"Vintage print",about:"Cracked, faded and worn in",set:["crack","wear","fade","grain"]},reflective:{name:"Reflective",about:"Silver that lights up in a flash",set:["amount"]},metallic:{name:"Metallic",about:"Gold, silver or chrome foil",set:["metal","gloss","texture"]}};function W0(i,e){let t=i.width,n=i.height,s=Math.max(1,e/1.6),r=Vt(t/s,n/s),a=r.getContext("2d");a.imageSmoothingQuality="high",a.drawImage(i,0,0,r.width,r.height);let o=Vt(r.width/2,r.height/2),c=o.getContext("2d");c.imageSmoothingQuality="high",c.drawImage(r,0,0,o.width,o.height);let l=Vt(t,n),u=l.getContext("2d");return u.imageSmoothingQuality="high",u.drawImage(o,0,0,t,n),l}var _T={gold:[255,212,112],silver:[204,208,214],chrome:[238,242,246]};function yT(i,e,t,n,s){for(let[r,a]of[["crack",11],["wear",26],["grain",5]])if(s[r]>.01){let o=i.createPattern(Br(r,s[r]),"repeat"),c=a*n/512;o.setTransform(new DOMMatrix([c,0,0,c,0,0])),i.globalCompositeOperation="destination-out",i.fillStyle=o,i.fillRect(0,0,e,t)}s.fade>.01&&(i.globalCompositeOperation="destination-out",i.fillStyle="rgba(0,0,0,"+s.fade*.6+")",i.fillRect(0,0,e,t)),i.globalCompositeOperation="source-over"}var rc=(i,e,t,n)=>{let s=Vt(i.width,i.height),r=s.getContext("2d");return r.drawImage(i,0,0),r.globalCompositeOperation="source-in",r.fillStyle=`rgb(${e*255},${t*255},${n*255})`,r.fillRect(0,0,s.width,s.height),s};function q0(i,e,t){let n=i.width,s=i.height,r=i.getContext("2d"),a=e.type,o=e.amount,c=xT[a].set;if(yT(r,n,s,t,Object.fromEntries(["crack","wear","grain","fade"].map(x=>[x,c.includes(x)?e[x]:0]))),a==="standard")return{art:i,fx:rc(i,.008,.06,0)};if(a==="screen")return{art:i,fx:rc(i,.02+o*.07,.12+o*.16,0)};if(a==="dtf")return{art:i,fx:rc(i,.03+o*.06,.25+e.gloss*.5,0)};if(a==="vintage")return{art:i,fx:rc(i,.015,.05,0)};if(a==="dtg"){r.globalCompositeOperation="destination-out",r.fillStyle="rgba(0,0,0,"+(.04+o*.16)+")",r.fillRect(0,0,n,s);let x=r.createPattern(Br("grain",.12+o*.2),"repeat"),p=2.4*t/512;return x.setTransform(new DOMMatrix([p,0,0,p,0,0])),r.globalAlpha=.45,r.fillStyle=x,r.fillRect(0,0,n,s),r.globalAlpha=1,r.globalCompositeOperation="source-over",{art:i,fx:rc(i,0,0,0)}}let l=r.getImageData(0,0,n,s),u=l.data,h=Vt(n,s),f=h.getContext("2d"),d=f.createImageData(n,s),m=d.data;if(a==="reflective"){for(let x=0;x<u.length;x+=4)if(u[x+3]){let p=(u[x]*.3+u[x+1]*.59+u[x+2]*.11)*.35+120,g=.6+o*.36;u[x]+=(p-u[x])*g,u[x+1]+=(p+2-u[x+1])*g,u[x+2]+=(p+6-u[x+2])*g,m[x]=14,m[x+1]=.34*255,m[x+2]=(.35+o*.35)*255,m[x+3]=u[x+3]}}else if(a==="metallic"){let x=_T[e.metal],p=Br("wear",.75).getContext("2d").getImageData(0,0,512,512).data,g=512/(t*9);for(let _=0,v=0;_<s;_++)for(let y=0;y<n;y++,v+=4)if(u[v+3]){if(x){let M=.5+.62*(u[v]*.3+u[v+1]*.59+u[v+2]*.11)/255;u[v]=x[0]*M,u[v+1]=x[1]*M,u[v+2]=x[2]*M}let S=p[((Math.floor(_*g)&511)*512+(Math.floor(y*g)&511))*4+3]/255;m[v]=(.03+e.texture*.09*S)*255,m[v+1]=(.5+e.gloss*.42-e.texture*.12*(1-S))*255,m[v+2]=(e.metal==="chrome"?1:.92)*255,m[v+3]=u[v+3]}}else{let x=(a==="puff"?.34:.2)*t,p=W0(i,x*.5).getContext("2d").getImageData(0,0,n,s).data,g=W0(i,x*1.6).getContext("2d").getImageData(0,0,n,s).data;if(a==="puff"){for(let _=0;_<u.length;_+=4)if(u[_+3]){let v=Math.min(1,Math.max(0,(p[_+3]/255-.42)*1.5)*.6+Math.max(0,(g[_+3]/255-.35)*1.5)*.4),y=Math.sqrt(v),S=.9+.1*y;u[_]*=S,u[_+1]*=S,u[_+2]*=S,m[_]=(.05+y*(.25+e.depth*.7))*255,m[_+1]=.16*255,m[_+3]=u[_+3]}}else{let _=Math.max(2.6,(.16-e.density*.1)*t),v=.42*t,y=e.angle*Math.PI/180;for(let S=0,M=0;S<s;S++)for(let b=0;b<n;b++,M+=4){if(u[M+3]<90){u[M+3]=0;continue}let w=p[M+3]/255,R=g[M-1]??g[M+3],T=g[M+7]??g[M+3],P=g[M+3-n*4]??g[M+3],L=g[M+3+n*4]??g[M+3],D=T-(b?R:T),O=L-P,z=y,J=g[M+3]<205&&D*D+O*O>.5;J&&(z=Math.round(Math.atan2(O,D)/(Math.PI/8))*(Math.PI/8));let X=Math.cos(z),B=Math.sin(z),V=b*X+S*B,Z=S*X-b*B,re=Math.floor(Z/_),he=Z/_-re,Ae=Math.sin(Math.PI*he),U=((V/v+re*.382%1)%1+1)%1,Y=J?1:Math.min(1,Math.min(U,1-U)*9),te=Ae*(.55+.45*Y),ue=Math.sin(re*127.1)*43758.5%1*.05,ce=.66+.38*te+ue;u[M]=Math.min(255,u[M]*ce+te*6),u[M+1]=Math.min(255,u[M+1]*ce+te*6),u[M+2]=Math.min(255,u[M+2]*ce+te*6),u[M+3]=255;let Pe=Math.min(1,Math.max(0,(w-.35)*1.9));m[M]=(.06+Math.sqrt(Pe)*(.1+e.depth*.45)+te*.13)*255,m[M+1]=(.12+e.gloss*.5*te)*255,m[M+3]=255}}}return r.putImageData(l,0,0),f.putImageData(d,0,0),{art:i,fx:h}}var vT=i=>{let e=i.points,t=[];for(let n=0;n<e.length-(i.closed?0:1);n++){let s=e[n],r=e[(n+1)%e.length];t.push([s[0],s[1],s[0]+s[4],s[1]+s[5],r[0]+r[2],r[1]+r[3],r[0],r[1]])}return t};var X0=(i,e,t)=>{let n=1-e;return n*n*n*i[t]+3*n*n*e*i[t+2]+3*n*e*e*i[t+4]+e*e*e*i[t+6]},ST=(i,e)=>[X0(i,e,0),X0(i,e,1)];function j0(i,e=.5){let t=[],n=0,s=null,r=(a,o)=>{s&&(n+=Math.hypot(a-s[0],o-s[1])),s=[a,o],t.push([a,o,n])};i.points.length&&r(i.points[0][0],i.points[0][1]);for(let a of vT(i)){let o=Math.max(Math.hypot(a[0]-2*a[2]+a[4],a[1]-2*a[3]+a[5]),Math.hypot(a[2]-2*a[4]+a[6],a[3]-2*a[5]+a[7])),c=Math.min(64,Math.max(1,Math.ceil(Math.sqrt(o*.75/e))));for(let l=1;l<=c;l++)r(...ST(a,l/c))}return t}var qd=[["STAK Display","Streetwear",[400],"stak-display.woff2"],["Anton","Condensed",[400],"anton.woff2"],["League Gothic","Condensed",[400],"league-gothic.woff2"],["Bebas Neue","Condensed",[400],"bebas-neue.woff2"],["Oswald","Condensed",[200,300,400,500,600,700],"oswald.woff2"],["UnifrakturCook","Gothic",[700],"unifrakturcook.woff2"],["Graduate","Varsity",[400],"graduate.woff2"],["Racing Sans One","Motorsport",[400],"racing-sans-one.woff2"],["Playfair Display","Serif",[400,500,600,700,800,900],"playfair-display.woff2"],["Archivo","Sans-serif",[100,200,300,400,500,600,700,800,900],"archivo.woff2"],["Inter","Sans-serif",[100,200,300,400,500,600,700,800,900],"inter.woff2"],["Space Grotesk","Sans-serif",[300,400,500,600,700],"space-grotesk.woff2"],["JetBrains Mono","Monospace",[100,200,300,400,500,600,700,800],"jetbrains-mono.woff2"],["Permanent Marker","Handwritten",[400],"permanent-marker.woff2"],["Caveat Brush","Handwritten",[400],"caveat-brush.woff2"],["Pirata One","Gothic",[400],"pirata-one.woff2"],["New Rocker","Gothic",[400],"new-rocker.woff2"],["Rye","Vintage",[400],"rye.woff2"],["Holtwood One SC","Vintage",[400],"holtwood-one-sc.woff2"],["Alfa Slab One","Varsity",[400],"alfa-slab-one.woff2"],["Black Ops One","Industrial",[400],"black-ops-one.woff2"],["Saira Stencil One","Industrial",[400],"saira-stencil-one.woff2"],["Faster One","Motorsport",[400],"faster-one.woff2"],["Dela Gothic One","Streetwear",[400],"dela-gothic-one.woff2"],["Rubik Glitch","Experimental",[400],"rubik-glitch.woff2"],["Monoton","Experimental",[400],"monoton.woff2"],["Bungee Shade","Experimental",[400],"bungee-shade.woff2"]].map(([i,e,t,n])=>({name:i,group:e,weights:t,file:n})),ku=new Map,Uu=new Set,MT=new Set;function Y0(i){let e=qd.find(t=>t.name===i);if(!e)return Promise.resolve();if(!ku.has(i)){let t=new FontFace("MK "+i,"url(/"+e.file+")",{weight:e.weights.length>1?e.weights[0]+" "+e.weights.at(-1):String(e.weights[0])});document.fonts.add(t),ku.set(i,t.load().then(()=>{Uu.add(i);for(let n of MT)n(i)},()=>{ku.delete(i)}))}return ku.get(i)}var Mt=200,Xd=.21,is=document.createElement("canvas").getContext("2d"),Oa=i=>(!qd.find(e=>e.name===i.font)||qd.find(e=>e.name===i.font).weights.includes(i.weight)?i.weight:400)+" "+Mt+'px "MK '+i.font+'",sans-serif',ac=new Map,K0=new Map;function jd(i){let e=Oa(i)+Uu.has(i.font),t=K0.get(e);if(t)return t;is.font=Oa(i);let n=is.measureText("H\xC9gjy");return K0.set(e,t={up:n.actualBoundingBoxAscent/Mt,down:n.actualBoundingBoxDescent/Mt,cap:is.measureText("H").actualBoundingBoxAscent/Mt,lean:new Map}),t}var J0=(i,e)=>{let t=null;for(let n of i.parts||[])e>=n.from&&e<n.to&&(t={...t,...n});return t},wT=i=>[...new Set([i.font,...(i.parts||[]).map(e=>e.font)].filter(Boolean))],TT=i=>j0(i,.004),AT=i=>({n:i.at(-1)[2],at(t){let n=1;for(;n<i.length-1&&i[n][2]<t;)n++;let s=i[n-1],r=i[n],a=r[2]-s[2]||1e-6,o=(t-s[2])/a;return[s[0]+(r[0]-s[0])*o,s[1]+(r[1]-s[1])*o,Math.atan2(r[1]-s[1],r[0]-s[0])]}});function ET(i){let{color:e,strokeColor:t,shadowColor:n,ground:s,...r}=i,a=wT(i),o=JSON.stringify(r)+a.map(B=>Uu.has(B));if(ac.has(o))return ac.get(o);for(let B of a)Uu.has(B)||Y0(B);let c={font:i.font,weight:i.weight,size:1,lift:i.lift||0,spacing:i.spacing,italic:!!i.italic,under:!!i.under,strike:!!i.strike},l=i.wide||1,u=i.tall||1,h=[],f=[],d=B=>{let V=J0(i,B);if(!V)return c;let{from:Z,to:re,color:he,...Ae}=V,U={...c,...Ae},Y=JSON.stringify(U),te=f.find(ue=>ue.k===Y);return te?te.s:(f.push({k:Y,s:U}),U)},m=B=>i.caps?B.toUpperCase():i.lower?B.toLowerCase():B;is.fontKerning=i.kern===!1?"none":"auto";let x=B=>{let V=0,Z="",re=0,he=null,Ae=[],U=[];B.forEach(({c:te,i:ue,s:ce},Pe)=>{ce!==he&&(Z="",re=V,he=ce),is.font=Oa(ce);let lt=is.measureText(te).width/Mt,we=ce.size*l;Ae.push(re+(is.measureText(Z+te).width/Mt-lt)*we),U.push(lt*we),Z+=te,V=re+is.measureText(Z).width/Mt*we});let Y=0;for(let te=0;te<B.length;te++)Ae[te]+=Y,Y+=B[te].s.spacing*(te<B.length-1?1:0)+(i.kerns?.[B[te].i]||0);return{chars:B,at:Ae,widths:U,width:B.length?V+Y:0}},p=0,g=i.value.split(`
`).map(B=>{let V=[...B].map((Z,re)=>({c:m(Z),i:p+re,s:d(p+re)}));return p+=V.length+1,V}),_=[];for(let B of g){if(!i.box){_.push(x(B));continue}let V=[],Z=[],re=()=>{if(!Z.length)return;let he=[...V,...Z],Ae=he.slice(0,he.findLastIndex(U=>U.c.trim())+1);V.some(U=>U.c.trim())&&x(Ae).width>i.box?(_.push(x(V.slice(0,V.findLastIndex(U=>U.c.trim())+1))),V=Z):V=he,Z=[]};for(let he of B)Z.push(he),(!he.c.trim()||he.c==="-")&&re();re(),_.push(x(V))}let v=Math.max(.01,i.box||0,..._.map(B=>B.width)),y=i.along?.[0]&&AT(TT(i.along[0])),S=(B,V,Z,re,he,Ae=1)=>h.push({c:B.c,i:B.i,s:B.s,x:V+Math.sin(re)*B.s.lift,y:Z-Math.cos(re)*B.s.lift,r:re,w:he,k:Ae}),M=0;_.forEach((B,V)=>{if(y){let{n:U}=y,Y=i.along[0].closed,te=(i.align==="left"?0:i.align==="right"?U-B.width:(U-B.width)/2)+(i.start||0)*U;return B.chars.forEach((ue,ce)=>{let Pe=te+B.at[ce]+B.widths[ce]/2;Y&&(Pe=(Pe%U+U)%U);let[lt,we,Qe]=y.at(Pe),pt=(i.side||0)-V*i.line;S(ue,lt+Math.sin(Qe)*pt,we-Math.cos(Qe)*pt,Qe,B.widths[ce])})}if(i.shape==="vertical")return B.chars.forEach((U,Y)=>S(U,V*1.15,Y*(i.line*.98+i.spacing),0,B.widths[Y]));if(i.shape==="none"){let U=i.fit&&B.width?v/B.width:1;i.fit&&(M=V?M+Math.max(.1,jd(c).cap*U*u+i.line-.82):0);let Y=i.fit||i.align==="left"?0:i.align==="right"?v-B.width:(v-B.width)/2;return B.chars.forEach((te,ue)=>S(te,Y+(B.at[ue]+B.widths[ue]/2)*U,i.fit?M:V*i.line,0,B.widths[ue]*U,U))}let Z=i.shape==="circle"?Math.PI*2*(v/(v+.35)):Math.PI*1.25*i.bend/100,re=i.shape==="valley"?-1:1,he=v/Z,Ae=Math.max(.15,he-re*V*i.line);B.chars.forEach((U,Y)=>{let te=(B.at[Y]+B.widths[Y]/2-B.width/2)/he;S(U,Math.sin(te)*Ae,-Math.cos(te)*Ae*re,te*re,B.widths[Y])})});let b=i.stroke*.12+i.shadow*.12+(i.outline?.03:0)+.02,w=1e9,R=1e9,T=-1e9,P=-1e9,L=i.caps?i.value.toUpperCase():i.lower?i.value.toLowerCase():i.value,D=i.caps||!/[^A-Z0-9\s.,:&#'"!?/+-]/.test(i.value),O=/[^A-Z0-9\s.:&#'"!?/+-]/.test(L),z=(B,V)=>{let Z=V.lean.get(B.c);if(!Z){is.font=Oa(B.s);let re=is.measureText(B.c),he=re.width/Mt/2;V.lean.set(B.c,Z=[Math.min(-he,.015-re.actualBoundingBoxLeft/Mt-he),Math.max(he,re.actualBoundingBoxRight/Mt-he-.015)])}return Z};for(let B of h){let V=jd(B.s),Z=B.s.size*B.k,re=(D?V.cap:V.up)*Z*u,he=(O?V.down:.02)*Z*u+(B.s.under?.06:0);for(let[Ae,U]of z(B,V).flatMap(Y=>[[Y*Z*l+(B.s.italic?re*Xd:0),-re],[Y*Z*l-(B.s.italic?he*Xd:0),he]])){let Y=B.x+Ae*Math.cos(B.r)-U*Math.sin(B.r),te=B.y+Ae*Math.sin(B.r)+U*Math.cos(B.r);w=Math.min(w,Y),T=Math.max(T,Y),R=Math.min(R,te),P=Math.max(P,te)}}h.length||(w=R=0,T=1,P=1),i.box&&i.shape==="none"&&!y&&(w=Math.min(w,0),T=Math.max(T,i.box));let J={x:w,y:R,w:T-w,h:P-R};if(i.ground){let B=i.pad??.25;w-=B,R-=B,T+=B,P+=B}if(i.repeat){let{count:B,x:V,y:Z}=i.repeat,re=V*(B-1),he=Z*(B-1);w+=Math.min(0,re),T+=Math.max(0,re),R+=Math.min(0,he),P+=Math.max(0,he)}let X={glyphs:h,core:J,wide:v,x:w-b,y:R-b,w:T-w+b*2,h:P-R+b*2};return ac.size>300&&ac.clear(),ac.set(o,X),X}function Z0(i,e,t,n){let s=ET(e),r=e.wide||1,a=e.tall||1;if(i.save(),i.scale(t/s.w/Mt,n/s.h/Mt),i.translate(-s.x*Mt,-s.y*Mt),i.font=Oa(e),i.textAlign="center",i.lineJoin="round",e.ground){let{x:f,y:d,w:m,h:x}=s.core,p=e.pad??.25;i.fillStyle=e.ground,i.fillRect((f-p)*Mt,(d-p)*Mt,(m+p*2)*Mt,(x+p*2)*Mt)}let o=f=>{let d=null;for(let m of s.glyphs){(m.s.font!==d?.font||m.s.weight!==d?.weight)&&(i.font=Oa(m.s),d=m.s);let x=m.s.size*m.k;i.save(),i.translate(m.x*Mt,m.y*Mt),m.r&&i.rotate(m.r),(x!==1||r!==1||a!==1)&&i.scale(x*r,x*a),m.s.italic&&i.transform(1,0,-Xd,1,0,0),f(m.c,m),i.restore()}},c=(f=0,d=0,m=!1)=>{for(let x of s.glyphs)if(x.s.under||x.s.strike){let p=x.s.size*x.k,g=.065*p*Mt*a,_=(x.w/2+Math.max(0,x.s.spacing)/2+.012)*Mt;i.save(),i.translate(x.x*Mt+f,x.y*Mt+d),x.r&&i.rotate(x.r);for(let v of[x.s.under&&.1*p*a,x.s.strike&&-.36*jd(x.s).cap*p*a*1.25])v&&(m?i.strokeRect(-_,v*Mt-g/2,_*2,g):i.fillRect(-_,v*Mt-g/2,_*2,g));i.restore()}},l=e.stroke*.24*Mt,u=f=>{let d=J0(e,f.i)?.color;i.fillStyle=i.strokeStyle=d||e.color};if(e.shadow){let f=e.shadow*.12*Mt;i.fillStyle=i.strokeStyle=e.shadowColor,i.lineWidth=Math.max(l,1);for(let d=1;d<=8;d++)o(m=>{l&&i.strokeText(m,f*d/8,f*d/8),i.fillText(m,f*d/8,f*d/8)}),c(f*d/8,f*d/8)}let h=f=>{l&&!f&&(i.strokeStyle=e.strokeColor,i.lineWidth=l,o(d=>i.strokeText(d,0,0)),c(0,0,!0)),f?(i.strokeStyle=e.color,i.lineWidth=Math.max(l,.035*Mt),o((d,m)=>{e.parts&&u(m),i.strokeText(d,0,0)}),c(0,0,!0)):(i.fillStyle=e.color,o((d,m)=>{e.parts&&u(m),i.fillText(d,0,0)}),i.fillStyle=e.color,c())};if(e.repeat){let{count:f,x:d,y:m,fade:x,hollow:p}=e.repeat,g=i.globalAlpha;for(let _=f-1;_;_--)i.save(),i.translate(d*_*Mt,m*_*Mt),i.globalAlpha=g*(1-x*_/f),h(p||e.outline),i.restore()}h(e.outline),i.restore()}var $0=(i,e,t=-Math.PI/2)=>n=>{for(let s=0;s<i*2;s++){let r=s%2?e:1,a=t+s*Math.PI/i;n.lineTo(.5+Math.cos(a)*r/2,.5+Math.sin(a)*r/2)}},Q0=i=>e=>i.forEach(([t,n])=>e.lineTo(t,n)),RT={rect:["Rectangle",i=>i.rect(0,0,1,1)],round:["Rounded",(i,e,t)=>{let n=Math.min(e,t)*.18;i.roundRect(0,0,1,1,[{x:n/e,y:n/t}])}],ellipse:["Ellipse",i=>i.ellipse(.5,.5,.5,.5,0,0,7)],triangle:["Triangle",Q0([[.5,0],[1,1],[0,1]])],star:["Star",$0(5,.42)],burst:["Burst",$0(16,.72)],line:["Line",i=>i.rect(0,0,1,1)],ring:["Ring",i=>{i.ellipse(.5,.5,.5,.5,0,0,Math.PI*2),i.moveTo(.92,.5),i.ellipse(.5,.5,.42,.42,0,0,Math.PI*2,!0)}],bolt:["Bolt",Q0([[.62,0],[.08,.58],[.44,.58],[.34,1],[.92,.38],[.54,.38]])],sigil:["Sigil",i=>{let e=[];for(let t=0;t<8;t++){let n=t*Math.PI/4-Math.PI/2,s=n+Math.PI/8,r=t%2?.6:1;e.push([n-.09,.34],[n,r],[n+.09,.34],[s,.16])}for(let[t,n]of e)i.lineTo(.5+Math.cos(t)*n/2,.5+Math.sin(t)*n/2)}]};function CT(i,e,t,n){i.save(),i.scale(t,n),i.beginPath(),RT[e.shape][1](i,t,n),i.closePath(),i.fillStyle=e.color,i.fill("evenodd"),i.restore()}function PT(i,e,t,n,s){let r=e.scale*s;if(i.fillStyle=i.strokeStyle=e.color,e.texture==="halftone"){let a=Math.max(2,r*.5);i.beginPath();for(let o=0,c=a/2;c<n+a;c+=a*.866,o++)for(let l=o%2?a/2:0;l<t+a;l+=a){let u=a*.62*Math.min(1,Math.max(0,c/n*1.05));u>.2&&(i.moveTo(l+u,c),i.arc(l,c,u,0,7))}i.fill()}else if(e.texture==="stripes")for(let a=0;a<n;a+=r*2)i.fillRect(0,a,t,r);else if(e.texture==="checker")for(let a=0,o=0;a<n;a+=r,o++)for(let c=o%2?r:0;c<t;c+=r*2)i.fillRect(c,a,r,r);else if(e.texture==="grid"){let a=Math.max(1,r*.06);for(let o=0;o<=t;o+=r)i.fillRect(o,0,a,n);for(let o=0;o<=n;o+=r)i.fillRect(0,o,t,a)}else{let a=i.createPattern(Br(e.texture==="grain"?"grain":"crack",e.texture==="grain"?.5:.35),"repeat"),o=(e.texture==="grain"?5:14)*r/512;a.setTransform(new DOMMatrix(e.texture==="grain"?[o,0,0,o,0,0]:[o*.12,0,o*.3,o*2.4,0,0])),i.fillStyle=a,i.fillRect(0,0,t,n),i.globalCompositeOperation="source-in",i.fillStyle=e.color,i.fillRect(0,0,t,n)}}var Cr=new Map,Bu=0,IT=i=>{let{x:e,y:t,r:n,opacity:s,blend:r,visible:a,locked:o,group:c,name:l,panel:u,flipX:h,flipY:f,ratio:d,id:m,...x}=i;return JSON.stringify(x)};function LT(i,e,t,n=4096){let s=Math.min(1,n/(i.w*e),n/(i.h*e)),r=Math.max(1,Math.round(i.w*e*s)),a=Math.max(1,Math.round(i.h*e*s)),o=null;if(i.type==="art"&&!(o=t(i.art)))return null;let c=i.type==="design",l=c?t.stamp?.(i.design):0;if(c&&!(o=t(i.design)))return null;let u=IT(i)+"|"+r+"|"+a,h=Cr.get(u);if(h&&h.stamp!==l&&(Cr.delete(u),Bu-=h.art.width*h.art.height,h=null),h)return Cr.delete(u),Cr.set(u,h),h;let f=Vt(r,a),d=f.getContext("2d",{willReadFrequently:["embroidery","puff","metallic","reflective"].includes(i.effect.type)});if(d.imageSmoothingQuality="high",i.type==="art"||c){let m=o,x=o.width,p=o.height;for(;x>r*2&&p>a*2;){let g=Vt(x/2,p/2),_=g.getContext("2d");_.imageSmoothingQuality="high",_.drawImage(m,0,0,g.width,g.height),m=g,x=g.width,p=g.height}d.drawImage(m,0,0,r,a),i.tint&&(d.globalCompositeOperation="source-in",d.fillStyle=i.tint,d.fillRect(0,0,r,a),d.globalCompositeOperation="source-over")}else i.type==="text"?Z0(d,i.text,r,a):i.type==="shape"?CT(d,i,r,a):i.type==="fill"?(d.fillStyle=i.color,d.fillRect(0,0,r,a)):PT(d,i,r,a,r/i.w);h={...q0(f,i.effect,r/i.w),stamp:l},Cr.set(u,h),Bu+=r*a;for(let[m,x]of Cr){if(Bu<4e7||m===u)break;Cr.delete(m),Bu-=x.art.width*x.art.height}return h}function DT(i){let e=1e9,t=1e9,n=-1e9,s=-1e9;for(let r of i){let a=r.r*Math.PI/180,o=Math.abs(Math.cos(a)),c=Math.abs(Math.sin(a)),l=(r.w*o+r.h*c)/2,u=(r.w*c+r.h*o)/2;e=Math.min(e,r.x-l),n=Math.max(n,r.x+l),t=Math.min(t,r.y-u),s=Math.max(s,r.y+u)}return{x0:e,y0:t,x1:n,y1:s}}var eb=[4,6,8,10,13,16,20,25,32,40,50,64,80,100,128,160,200];function tb(i,e,t){let n=DT(i),s=Math.max(e.x0,n.x0)-.3,r=Math.min(e.x1,n.x1)+.3,a=Math.max(e.y0,n.y0)-.3,o=Math.min(e.y1,n.y1)+.3;if(r<=s+.6||o<=a+.6)return null;let c=t/Math.max(r-s,o-a),l=eb.filter(u=>u<=c).at(-1)||eb[0];return{ppcm:l,x0:Math.floor(s*l)/l,y1:Math.ceil(o*l)/l}}var ka=null;function nb(i,e,t,n,s,r){let a=i.getContext("2d"),o=e?.getContext("2d"),{ppcm:c}=n,l=i.width,u=i.height;a.setTransform(1,0,0,1,0,0),a.clearRect(0,0,l,u),o&&(o.setTransform(1,0,0,1,0,0),o.globalAlpha=1,o.fillStyle="#000",o.fillRect(0,0,l,u));let h=0;for(let f of t){let d=LT(f,c,r);if(!d){h++;continue}let m=(x,p)=>{x.save(),x.setTransform(1,0,0,1,(f.x-n.x0)*c,(n.y1-f.y)*c),x.rotate(f.r*Math.PI/180),x.scale(f.flipX?-1:1,f.flipY?-1:1),x.imageSmoothingQuality="high",x.drawImage(p,-f.w*c/2,-f.h*c/2,f.w*c,f.h*c),x.restore()};if(f.blend==="normal")a.globalAlpha=f.opacity,m(a,d.art),a.globalAlpha=1;else{(!ka||ka.width!==l||ka.height!==u)&&(ka=Vt(l,u));let x=ka.getContext("2d");x.setTransform(1,0,0,1,0,0),x.globalCompositeOperation="source-over",x.globalAlpha=1,x.fillStyle=s,x.fillRect(0,0,l,u),x.drawImage(i,0,0),x.globalCompositeOperation=f.blend,m(x,d.art),x.globalCompositeOperation="destination-in",m(x,d.art),x.globalCompositeOperation="source-over",a.globalAlpha=f.opacity,a.drawImage(ka,0,0),a.globalAlpha=1}o&&(o.globalAlpha=f.opacity,m(o,d.fx),o.globalAlpha=1)}return h}var NT={inked:{id:"inked",garment:"tee",look:"Model with tattooed arms",cloth:"mockup-person-inked-tee.glb",body:"mockup-person-inked.glb",height:1.18,width:1.06,middle:.05,floor:-1.215,poses:{pocket:"Hand in pocket",relaxed:"Relaxed",open:"Arms out"}}},FT={},OT=(i,e)=>FT[i.id+e]||=e==="open"?{...i,pose:e}:{...i,pose:e,cloth:i.cloth.replace("-tee","-"+e+"-tee"),shape:i.body.replace(".glb","-"+e+".glb")},ab=i=>{let e=NT[i.scene.person];return e&&e.garment===i.garment?OT(e,e.poses[i.scene.pose]?i.scene.pose:"open"):null};function kT(){let i=new un({roughness:.62,metalness:0,specularIntensity:.45});return i.normalScale.set(.8,.8),i}var ib=.42;function ob(i,e,t,n){let s=n(new Ne(e.sky[0]).multiplyScalar(e.sky[1]*1.1*t.ambient).add(new Ne(e.ground[0]).multiplyScalar(e.ground[1]*.35*t.ambient)).add(new Ne(e.key[0]).multiplyScalar(e.key[1]*.17*t.intensity)),t.temp);for(let{material:r,cloth:a}of i)a||(r.emissive.copy(s).multiplyScalar(ib),r.color.setScalar(1-ib))}function cb(i,e,t){for(let n of i)n.cloth&&n.material.color.set(e.colors[t(n.cloth)]).multiplyScalar(.5)}var Kd={low:!1},sb={},rb=i=>i==="neck"||i==="hair"?"head":i;async function lb(i,e,t){let n=new Is,s=async(l,u)=>{let h=await n.loadAsync(t+l);return h.flipY=!1,h.anisotropy=8,u&&(h.colorSpace=Jt),h},r=i.body.replace(".glb",""),a=await e.loadAsync(t+(i.shape||i.body)),o=[];a.scene.updateMatrixWorld(!0),a.scene.traverse(l=>{if(l.isMesh){let u=l.geometry.attributes.position,h=new Float32Array(u.count*3);for(let d=0;d<u.count;d++)h[d*3]=u.getX(d),h[d*3+1]=u.getY(d),h[d*3+2]=u.getZ(d);let f=l.quaternion.clone();l.quaternion.identity(),l.updateMatrix(),l.geometry.setAttribute("position",new cn(h,3)),l.geometry.applyMatrix4(l.matrix),l.geometry.computeBoundingSphere(),o.push({name:l.name,geometry:l.geometry,turn:f})}});let c=Kd.low?"-small":"";for(let l of o){if(l.name.startsWith("cloth-")){l.cloth=l.name.slice(6),l.material=new un({roughness:.95,side:Nn});continue}let u=rb(l.name),h=sb[i.id]||=new Map;h.has(u)||h.set(u,(async()=>{let[f,d]=await Promise.all([s(r+"-"+u+c+".webp",!0),s(r+"-"+u+"-normal"+c+".webp")]),m=kT();return m.map=f,m.normalMap=d,u==="head"&&(m.normalMapType=Mu),m.emissiveMap=f,m})())}for(let l of o)l.cloth||(l.material=await sb[i.id].get(rb(l.name)));return o}var Yd={soft:{name:"Soft studio",sky:["#dfe3ea",.62],ground:["#8d8f96",.42],key:["#fffaf5",2.1],panels:[["key",-42,30,5,6,"#fffaf4",5],["fill",55,8,4,6,"#eaf1ff",1.6],["rim",160,35,5,3,"#ffffff",4],["fill",0,85,7,7,"#ffffff",1.4]]},bright:{name:"Bright catalog",sky:["#ffffff",.95],ground:["#d9dade",.75],key:["#ffffff",1.5],panels:[["key",-35,25,7,7,"#ffffff",4],["fill",35,25,7,7,"#ffffff",3.4],["fill",0,85,8,8,"#ffffff",2.4],["rim",180,30,6,4,"#ffffff",2]]},dark:{name:"Dark streetwear",sky:["#2b2f38",.42],ground:["#131417",.3],key:["#eef3ff",2.7],panels:[["key",-58,36,3,6,"#eef4ff",9],["rim",140,24,2,7,"#d8e6ff",14],["rim",-145,22,2,7,"#d8e6ff",9],["fill",40,0,4,5,"#7f8ea8",.9]]},daylight:{name:"Daylight",sky:["#bcd6f5",.95],ground:["#a59c8e",.5],key:["#fff2dc",3],panels:[["key",-50,50,3,3,"#fff0d6",12],["fill",60,40,8,6,"#d4e6ff",1.4]]},golden:{name:"Golden hour",sky:["#f0b98a",.55],ground:["#6b4a3c",.45],key:["#ffb469",3.4],panels:[["key",-72,14,4,4,"#ffb061",13],["fill",70,20,6,6,"#9db4e8",1],["rim",165,16,5,3,"#ffc890",7]]},industrial:{name:"Industrial",sky:["#7b8a8c",.4],ground:["#33383a",.35],key:["#dcefe9",2.3],panels:[["key",-20,72,1,8,"#e4fff4",11],["fill",25,72,1,8,"#e4fff4",9],["rim",150,40,1,7,"#cfe9ff",9],["fill",-80,5,3,6,"#8fb0a8",1]]},underground:{name:"Underground",sky:["#1d2622",.4],ground:["#0c0f0e",.25],key:["#c9ffdf",2.2],panels:[["key",10,78,3,3,"#d7ffe6",14],["rim",-150,12,1,7,"#7dffb8",7],["rim",155,12,1,7,"#ffd27d",8]]},neon:{name:"Neon",sky:["#241a38",.5],ground:["#0c0a18",.4],key:["#cfe0ff",1.4],panels:[["key",-65,10,1.6,8,"#ff2fa0",15],["fill",65,10,1.6,8,"#1f8cff",17],["rim",160,25,2,7,"#8a5bff",11],["fill",0,60,4,3,"#ffffff",2.4]]},editorial:{name:"High contrast",sky:["#3a3b3e",.32],ground:["#0f1012",.2],key:["#ffffff",4.2],panels:[["key",-66,28,3,5,"#ffffff",12],["rim",125,30,2,6,"#ffffff",7]]},flash:{name:"Product flash",sky:["#777b82",.45],ground:["#4a4c50",.35],key:["#ffffff",3.4],front:!0,flash:1.7,panels:[["key",0,8,2.4,2.4,"#ffffff",14],["fill",0,80,6,6,"#ffffff",1]]}},Ua=(i,e)=>{let t=i.clone();return t.r*=1+.28*e,t.g*=1+.04*e,t.b*=1-.34*e,t};function ub(i,{ambient:e=1,fill:t=1,rim:n=1,temp:s=0}){let r=Yd[i],a=new _r,o=new No(20,24,16),c=new Float32Array(o.attributes.position.count*3),l=Ua(new Ne(r.sky[0]).multiplyScalar(r.sky[1]*e),s),u=Ua(new Ne(r.ground[0]).multiplyScalar(r.ground[1]*e),s),h=new Ne;for(let f=0;f<c.length/3;f++){let d=o.attributes.position.getY(f)/20;h.lerpColors(u,l,Math.min(1,Math.max(0,d*.9+.5))),h.toArray(c,f*3)}o.setAttribute("color",new Ht(c,3)),a.add(new Ct(o,new qn({vertexColors:!0,side:pn})));for(let[f,d,m,x,p,g,_]of r.panels){let v=new Ct(new As(x,p),new qn({color:Ua(new Ne(g).multiplyScalar(_*(f==="fill"?t:f==="rim"?n:1)),s),side:2})),y=d*Math.PI/180,S=m*Math.PI/180;v.position.set(Math.sin(y)*Math.cos(S)*8,Math.sin(S)*8,Math.cos(y)*Math.cos(S)*8),v.lookAt(0,0,0),a.add(v)}return a}var hb=i=>i.traverse(e=>{e.isMesh&&(e.geometry.dispose(),e.material.dispose())});var Ba=Math.pow(2,-24),oc=Symbol("SKIP_GENERATION"),zu={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[oc]:!1};function Ut(i,e,t){return t.min.x=e[i],t.min.y=e[i+1],t.min.z=e[i+2],t.max.x=e[i+3],t.max.y=e[i+4],t.max.z=e[i+5],t}function cc(i){let e=-1,t=-1/0;for(let n=0;n<3;n++){let s=i[n+3]-i[n];s>t&&(t=s,e=n)}return e}function Jd(i,e,t){for(let n=0;n<3;n++){let s=e[i+2*n],r=e[i+2*n+1],a=s-r,o=s+r;a<t[n]&&(t[n]=a),o>t[n+3]&&(t[n+3]=o)}}function Gu(i){let e=i[3]-i[0],t=i[4]-i[1],n=i[5]-i[2];return 2*(e*t+t*n+n*e)}function gt(i,e){return e[i+15]===65535}function Pt(i,e){return e[i+6]}function Dt(i,e){return e[i+14]}function wt(i){return i+8}function Tt(i,e){let t=e[i+6];return i+t*8}function za(i,e){return e[i+7]}function Vu(i,e,t,n,s){let r=1/0,a=1/0,o=1/0,c=-1/0,l=-1/0,u=-1/0,h=1/0,f=1/0,d=1/0,m=-1/0,x=-1/0,p=-1/0,g=i.offset||0;for(let _=(e-g)*6,v=(e+t-g)*6;_<v;_+=6){let y=i[_+0],S=i[_+1],M=y-S,b=y+S;M<r&&(r=M),b>c&&(c=b),y<h&&(h=y),y>m&&(m=y);let w=i[_+2],R=i[_+3],T=w-R,P=w+R;T<a&&(a=T),P>l&&(l=P),w<f&&(f=w),w>x&&(x=w);let L=i[_+4],D=i[_+5],O=L-D,z=L+D;O<o&&(o=O),z>u&&(u=z),L<d&&(d=L),L>p&&(p=L)}n[0]=r,n[1]=a,n[2]=o,n[3]=c,n[4]=l,n[5]=u,s[0]=h,s[1]=f,s[2]=d,s[3]=m,s[4]=x,s[5]=p}var rs=8,$d=8,Zd=new Int32Array(rs),ss=new Float32Array(rs*6),Ga=new Float32Array(rs*6),Ni=new Float32Array(6),Hu=new Float32Array(6),er=new Int32Array($d),db=new Float32Array($d*6);function zT(i,e,t,n){for(let s=0;s<3;s++){let r=e[i+2*s],a=e[i+2*s+1],o=r-a,c=r+a;o<t[n+s]&&(t[n+s]=o),c>t[n+s+3]&&(t[n+s+3]=c)}}function pb(i,e){let t=i[e+3]-i[e],n=i[e+4]-i[e+1],s=i[e+5]-i[e+2];return 2*(t*n+n*s+s*t)}function mb(i,e,t,n,s,r){let a=-1,o=0;if(r===0)a=cc(e),a!==-1&&(o=(e[a]+e[a+3])/2);else if(r===1)a=cc(i),a!==-1&&(o=GT(t,n,s,a));else if(r===2){let c=Gu(i),l=1.25*s,u=t.offset||0,h=(n-u)*6,f=(n+s-u)*6;for(let d=0;d<3;d++){let m=e[d],g=(e[d+3]-m)/rs;if(s<$d){for(let _=0;_<s;_++){let v=h+_*6,y=t[v+2*d],S=_;for(;S>0&&t[er[S-1]+2*d]>y;)er[S]=er[S-1],S--;er[S]=v}for(let _=0;_<3;_++)Ni[_]=1/0,Ni[_+3]=-1/0,Hu[_]=1/0,Hu[_+3]=-1/0;for(let _=s-1;_>=0;_--)Jd(er[_],t,Hu),db.set(Hu,_*6);for(let _=0;_<s-1;_++){Jd(er[_],t,Ni);let v=t[er[_+1]+2*d];if(t[er[_]+2*d]===v)continue;let y=_+1,S=s-y,M=Gu(Ni)/c,b=pb(db,y*6)/c,w=1+1.25*(M*y+b*S);w<l&&(a=d,l=w,o=v)}}else{for(let y=0;y<rs;y++){Zd[y]=0;for(let S=0;S<3;S++)ss[y*6+S]=1/0,ss[y*6+S+3]=-1/0}for(let y=h;y<f;y+=6){let b=~~((t[y+2*d]-m)/g);b>=rs&&(b=rs-1),Zd[b]++,zT(y,t,ss,b*6)}let _=(rs-1)*6;for(let y=0;y<6;y++)Ga[_+y]=ss[_+y];for(let y=rs-2;y>=0;y--){let S=y*6,M=S+6;for(let b=0;b<3;b++)Ga[S+b]=Math.min(ss[S+b],Ga[M+b]),Ga[S+b+3]=Math.max(ss[S+b+3],Ga[M+b+3])}let v=0;for(let y=0;y<rs-1;y++){let S=y*6,M=Zd[y];if(M!==0)for(let P=0;P<3;P++)v===0?(Ni[P]=ss[S+P],Ni[P+3]=ss[S+P+3]):(Ni[P]=Math.min(Ni[P],ss[S+P]),Ni[P+3]=Math.max(Ni[P+3],ss[S+P+3]));v+=M;let b=0,w=0;v!==0&&(b=Gu(Ni)/c);let R=s-v;R!==0&&(w=pb(Ga,S+6)/c);let T=1+1.25*(b*v+w*R);T<l&&(a=d,l=T,o=m+g+y*g)}}}}else typeof r=="function"?{axis:a,pos:o}=r(i,e,t,n,s,t.offset):console.warn(`BVH: Invalid build strategy value ${r} used.`);return{axis:a,pos:o}}function GT(i,e,t,n){let s=0,r=i.offset;for(let a=e,o=e+t;a<o;a++)s+=i[(a-r)*6+n*2];return s/t}function gb(i,e,t,n,s,r){let a=n,o=n+s-1,c=r.pos,l=r.axis*2,u=t.offset||0;for(;;){for(;a<=o&&t[(a-u)*6+l]<c;)a++;for(;a<=o&&t[(o-u)*6+l]>=c;)o--;if(a<o){for(let h=0;h<e;h++){let f=i[a*e+h];i[a*e+h]=i[o*e+h],i[o*e+h]=f}for(let h=0;h<6;h++){let f=a-u,d=o-u,m=t[f*6+h];t[f*6+h]=t[d*6+h],t[d*6+h]=m}a++,o--}else return a}}var VT=Math.pow(2,32),Va=new Float32Array(6),Wu=new Float32Array(6);function HT(i,e,t,n,s,r){let{maxDepth:a,verbose:o,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:u,onProgress:h,useSharedArrayBuffer:f=!1}=s,d=i.primitiveBuffer,m=i.primitiveBufferStride,x=f?SharedArrayBuffer:ArrayBuffer,p=new x(32*Math.max(1,2*Math.ceil(n)-1)),g=new Float32Array(p),_=new Uint32Array(p),v=new Uint16Array(p),y=0,S=!1;return Vu(e,t,n,Va,Wu),w(t,n,0),p.slice(0,y*32);function M(R){h&&h((R-r.offset)/r.count)}function b(R,T,P){let L=R*2;_[R+6]=T,v[L+14]=P,v[L+15]=65535,M(T+P)}function w(R,T,P){let L=y++,D=L*8;g.set(Va,D),!S&&P>=a&&(S=!0,o&&console.warn(`BVH: Max depth of ${a} reached when generating BVH. Consider increasing maxDepth.`));let O=T>l;if(T<=c&&!O||P>=a){b(D,R,T);return}let z=mb(Va,Wu,e,R,T,u),J=z.axis===-1?-1:gb(d,m,e,R,T,z);if(z.axis===-1||J===R||J===R+T){if(!O){b(D,R,T);return}z.axis=Math.max(0,cc(Va)),J=R+Math.max(1,Math.floor(T/2))}_[D+7]=z.axis;let X=J-R;Vu(e,R,X,Va,Wu),w(R,X,P+1);let B=y-L;if(B>VT)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");_[D+6]=B;let V=T-X;Vu(e,J,V,Va,Wu),w(J,V,P+1)}}function bb(i,e){let t=i.getRootRanges(e.range),n=t[0],s=t[t.length-1],r={offset:n.offset,count:s.offset+s.count-n.offset},a=new Float32Array(6*r.count);a.offset=r.offset,i.computePrimitiveBounds(r.offset,r.count,a),i._roots=t.map(o=>HT(i,a,o.offset,o.count,e,r))}var tr=class{constructor(e){this._getNewPrimitive=e,this._primitives=[]}getPrimitive(){let e=this._primitives;return e.length===0?this._getNewPrimitive():e.pop()}releasePrimitive(e){this._primitives.push(e)}};var Qd=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let e=[],t=null;this.setBuffer=n=>{t&&e.push(t),t=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{t=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,e.length!==0&&this.setBuffer(e.pop())}}},dt=new Qd;var nr,Wa,Ha=[],qu=new tr(()=>new _t);function xb(i,e,t,n,s,r){nr=qu.getPrimitive(),Wa=qu.getPrimitive(),Ha.push(nr,Wa),dt.setBuffer(i._roots[e]);let a=ep(0,i.geometry,t,n,s,r);dt.clearBuffer(),qu.releasePrimitive(nr),qu.releasePrimitive(Wa),Ha.pop(),Ha.pop();let o=Ha.length;return o>0&&(Wa=Ha[o-1],nr=Ha[o-2]),a}function ep(i,e,t,n,s=null,r=0,a=0){let{float32Array:o,uint16Array:c,uint32Array:l}=dt,u=i*2;if(gt(u,c)){let f=Pt(i,l),d=Dt(u,c);return Ut(i,o,nr),n(f,d,!1,a,r+i/8,nr)}else{let T=function(L){let{uint16Array:D,uint32Array:O}=dt,z=L*2;for(;!gt(z,D);)L=wt(L),z=L*2;return Pt(L,O)},P=function(L){let{uint16Array:D,uint32Array:O}=dt,z=L*2;for(;!gt(z,D);)L=Tt(L,O),z=L*2;return Pt(L,O)+Dt(z,D)},f=wt(i),d=Tt(i,l),m=f,x=d,p,g,_,v;if(s&&(_=nr,v=Wa,Ut(m,o,_),Ut(x,o,v),p=s(_),g=s(v),g<p)){m=d,x=f;let L=p;p=g,g=L,_=v}_||(_=nr,Ut(m,o,_));let y=gt(m*2,c),S=t(_,y,p,a+1,r+m/8),M;if(S===2){let L=T(m),O=P(m)-L;M=n(L,O,!0,a+1,r+m/8,_)}else M=S&&ep(m,e,t,n,s,r,a+1);if(M)return!0;v=Wa,Ut(x,o,v);let b=gt(x*2,c),w=t(v,b,g,a+1,r+x/8),R;if(w===2){let L=T(x),O=P(x)-L;R=n(L,O,!0,a+1,r+x/8,v)}else R=w&&ep(x,e,t,n,s,r,a+1);return!!R}}var lc=new dt.constructor,Xu=new dt.constructor,ir=new tr(()=>new _t),qa=new _t,Xa=new _t,np=new _t,ip=new _t,sp=!1;function _b(i,e,t,n){if(sp)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");sp=!0;let s=i._roots,r=e._roots,a,o=0,c=0,l=new Ue().copy(t).invert();for(let u=0,h=s.length;u<h;u++){lc.setBuffer(s[u]),c=0;let f=ir.getPrimitive();Ut(0,lc.float32Array,f),f.applyMatrix4(l);for(let d=0,m=r.length;d<m&&(Xu.setBuffer(r[d]),a=Fi(0,0,t,l,n,o,c,0,0,f),Xu.clearBuffer(),c+=r[d].byteLength/32,!a);d++);if(ir.releasePrimitive(f),lc.clearBuffer(),o+=s[u].byteLength/32,a)break}return sp=!1,a}function Fi(i,e,t,n,s,r=0,a=0,o=0,c=0,l=null,u=!1){let h,f;u?(h=Xu,f=lc):(h=lc,f=Xu);let d=h.float32Array,m=h.uint32Array,x=h.uint16Array,p=f.float32Array,g=f.uint32Array,_=f.uint16Array,v=i*2,y=e*2,S=gt(v,x),M=gt(y,_),b=!1;if(M&&S)u?b=s(Pt(e,g),Dt(e*2,_),Pt(i,m),Dt(i*2,x),c,a+e/8,o,r+i/8):b=s(Pt(i,m),Dt(i*2,x),Pt(e,g),Dt(e*2,_),o,r+i/8,c,a+e/8);else if(M){let w=ir.getPrimitive();Ut(e,p,w),w.applyMatrix4(t);let R=wt(i),T=Tt(i,m);Ut(R,d,qa),Ut(T,d,Xa);let P=w.intersectsBox(qa),L=w.intersectsBox(Xa);b=P&&Fi(e,R,n,t,s,a,r,c,o+1,w,!u)||L&&Fi(e,T,n,t,s,a,r,c,o+1,w,!u),ir.releasePrimitive(w)}else{let w=wt(e),R=Tt(e,g);Ut(w,p,np),Ut(R,p,ip);let T=l.intersectsBox(np),P=l.intersectsBox(ip);if(T&&P)b=Fi(i,w,t,n,s,r,a,o,c+1,l,u)||Fi(i,R,t,n,s,r,a,o,c+1,l,u);else if(T)if(S)b=Fi(i,w,t,n,s,r,a,o,c+1,l,u);else{let L=ir.getPrimitive();L.copy(np).applyMatrix4(t);let D=wt(i),O=Tt(i,m);Ut(D,d,qa),Ut(O,d,Xa);let z=L.intersectsBox(qa),J=L.intersectsBox(Xa);b=z&&Fi(w,D,n,t,s,a,r,c,o+1,L,!u)||J&&Fi(w,O,n,t,s,a,r,c,o+1,L,!u),ir.releasePrimitive(L)}else if(P)if(S)b=Fi(i,R,t,n,s,r,a,o,c+1,l,u);else{let L=ir.getPrimitive();L.copy(ip).applyMatrix4(t);let D=wt(i),O=Tt(i,m);Ut(D,d,qa),Ut(O,d,Xa);let z=L.intersectsBox(qa),J=L.intersectsBox(Xa);b=z&&Fi(R,D,n,t,s,a,r,c,o+1,L,!u)||J&&Fi(R,O,n,t,s,a,r,c,o+1,L,!u),ir.releasePrimitive(L)}}return b}var ju=new class{constructor(){let i=null,e=null,t=null,n=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(r,a)=>{if(n)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=a,this.buffer=i=r._roots[a],this.uint16Array=t=new Uint16Array(i),this.uint32Array=e=new Uint32Array(i)},this.reset=()=>{this.root=null,this.buffer=i=null,this.uint16Array=t=null,this.uint32Array=e=null},this.getRangeStart=r=>{let a=r*2;for(;!gt(a,t);)r=wt(r),a=r*2;return Pt(r,e)},this.getRangeEnd=r=>{let a=r*2;for(;!gt(a,t);)r=Tt(r,e),a=r*2;return Pt(r,e)+Dt(a,t)};let s=(r,a,o)=>{let c=a*2,l=gt(c,t);if(!r(o,l,a)&&!l){let h=wt(a),f=Tt(a,e);s(r,h,o+1),s(r,f,o+1)}};this.traverseBuffer=r=>{if(n)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");n=!0;try{s(r,0,0)}finally{n=!1}},this.traverse=r=>{this.traverseBuffer((a,o,c)=>{if(o){let l=c*2,u=e[c+6],h=t[l+14];return r(a,o,new Float32Array(i,c*4,6),u,h)}else{let l=za(c,e);return r(a,o,new Float32Array(i,c*4,6),l)}})}}};var yb="0.10.1";var vb=new _t,ja=new Float32Array(6);typeof window<"u"&&(window.__THREE_MESH_BVH__?console.warn("three-mesh-bvh: Multiple instances of three-mesh-bvh being imported."):window.__THREE_MESH_BVH__=yb);var Ku=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(e){e={...zu,...e},bb(this,e)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(e,t,n,s){let r=1/0,a=1/0,o=1/0,c=-1/0,l=-1/0,u=-1/0;for(let h=e,f=e+t;h<f;h++){this.writePrimitiveBounds(h,ja,0);let[d,m,x,p,g,_]=ja;d<r&&(r=d),p>c&&(c=p),m<a&&(a=m),g>l&&(l=g),x<o&&(o=x),_>u&&(u=_)}return n[s+0]=r,n[s+1]=a,n[s+2]=o,n[s+3]=c,n[s+4]=l,n[s+5]=u,n}computePrimitiveBounds(e,t,n){let s=n.offset||0;for(let r=e,a=e+t;r<a;r++){this.writePrimitiveBounds(r,ja,0);let[o,c,l,u,h,f]=ja,d=(o+u)/2,m=(c+h)/2,x=(l+f)/2,p=(u-o)/2,g=(h-c)/2,_=(f-l)/2,v=(r-s)*6;n[v+0]=d,n[v+1]=p+(Math.abs(d)+p)*Ba,n[v+2]=m,n[v+3]=g+(Math.abs(m)+g)*Ba,n[v+4]=x,n[v+5]=_+(Math.abs(x)+_)*Ba}return n}shiftPrimitiveOffsets(e){let t=this._indirectBuffer;if(t){if(t.BYTES_PER_ELEMENT===2&&t.some(n=>n+e>=2**16)){let n=t.buffer.constructor;t=new Uint32Array(new n(4*t.length)),t.set(this._indirectBuffer),this._indirectBuffer=t}for(let n=0,s=t.length;n<s;n++)t[n]+=e}else{let n=this._roots;for(let s=0;s<n.length;s++){let r=n[s],a=new Uint32Array(r),o=new Uint16Array(r),c=r.byteLength/32;for(let l=0;l<c;l++){let u=8*l,h=2*u;gt(h,o)&&(a[u+6]+=e)}}}}traverse(e,t=0){ju.setBVH(this,t),ju.traverse(e),ju.reset()}refit(){let e=this._roots;for(let t=0,n=e.length;t<n;t++){let s=e[t],r=new Uint32Array(s),a=new Uint16Array(s),o=new Float32Array(s),c=s.byteLength/32;for(let l=c-1;l>=0;l--){let u=l*8,h=u*2;if(gt(h,a)){let d=Pt(u,r),m=Dt(h,a);this.writePrimitiveRangeBounds(d,m,ja,0),o.set(ja,u)}else{let d=wt(u),m=Tt(u,r);for(let x=0;x<3;x++){let p=o[d+x],g=o[d+x+3],_=o[m+x],v=o[m+x+3];o[u+x]=p<_?p:_,o[u+x+3]=g>v?g:v}}}}}getBoundingBox(e){return e.makeEmpty(),this._roots.forEach(n=>{Ut(0,new Float32Array(n),vb),e.union(vb)}),e}shapecast(e){let{boundsTraverseOrder:t,intersectsBounds:n,intersectsRange:s,intersectsPrimitive:r,scratchPrimitive:a,iterate:o}=e;if(s&&r){let h=s;s=(f,d,m,x,p)=>h(f,d,m,x,p)?!0:o(f,d,this,r,m,x,a)}else s||(r?s=(h,f,d,m)=>o(h,f,this,r,d,m,a):s=(h,f,d)=>d);let c=!1,l=0,u=this._roots;for(let h=0,f=u.length;h<f;h++){let d=u[h];if(c=xb(this,h,n,s,t,l),c)break;l+=d.byteLength/32}return c}bvhcast(e,t,n){let{intersectsRanges:s}=n;return _b(this,e,t,s)}};function Sb(){return typeof SharedArrayBuffer<"u"}function rp(i){return i.index?i.index.count:i.attributes.position.count}function sr(i){return rp(i)/3}function qT(i,e=ArrayBuffer){return i>65535?new Uint32Array(new e(4*i)):new Uint16Array(new e(2*i))}function Mb(i,e){if(!i.index){let t=i.attributes.position.count,n=e.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,s=qT(t,n);i.setIndex(new Ht(s,1));for(let r=0;r<t;r++)s[r]=r}}function XT(i,e,t){let n=rp(i)/t,s=e||i.drawRange,r=s.start/t,a=(s.start+s.count)/t,o=Math.max(0,r),c=Math.min(n,a)-o;return{offset:Math.floor(o),count:Math.floor(c)}}function jT(i,e){return i.groups.map(t=>({offset:t.start/e,count:t.count/e}))}function ap(i,e,t){let n=XT(i,e,t),s=jT(i,t);if(!s.length)return[n];let r=[],a=n.offset,o=n.offset+n.count,c=rp(i)/t,l=[];for(let f of s){let{offset:d,count:m}=f,x=d,p=isFinite(m)?m:c-d,g=d+p;x<o&&g>a&&(l.push({pos:Math.max(a,x),isStart:!0}),l.push({pos:Math.min(o,g),isStart:!1}))}l.sort((f,d)=>f.pos!==d.pos?f.pos-d.pos:f.type==="end"?-1:1);let u=0,h=null;for(let f of l){let d=f.pos;u!==0&&d!==h&&r.push({offset:h,count:d-h}),u+=f.isStart?1:-1,h=d}return r}function KT(i,e){let t=i[i.length-1],n=t.offset+t.count>2**16,s=i.reduce((l,u)=>l+u.count,0),r=n?4:2,a=e?new SharedArrayBuffer(s*r):new ArrayBuffer(s*r),o=n?new Uint32Array(a):new Uint16Array(a),c=0;for(let l=0;l<i.length;l++){let{offset:u,count:h}=i[l];for(let f=0;f<h;f++)o[c+f]=u+f;c+=h}return o}var Yu=class extends Ku{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(e){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(e){}constructor(e,t={}){if(e.isBufferGeometry){if(e.index&&e.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(t.useSharedArrayBuffer&&!Sb())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=e,this.resolvePrimitiveIndex=t.indirect?n=>this._indirectBuffer[n]:n=>n,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,t={...zu,...t},t[oc]||this.init(t)}init(e){let{geometry:t,primitiveStride:n}=this;if(e.indirect){let s=ap(t,e.range,n),r=KT(s,e.useSharedArrayBuffer);this._indirectBuffer=r}else Mb(t,e);super.init(e),!t.boundingBox&&e.setBoundingBox&&(t.boundingBox=this.getBoundingBox(new _t))}getRootRanges(e){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:ap(this.geometry,e,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var gi=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(e,t){let n=1/0,s=-1/0;for(let r=0,a=e.length;r<a;r++){let c=e[r][t];n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}setFromPoints(e,t){let n=1/0,s=-1/0;for(let r=0,a=t.length;r<a;r++){let o=t[r],c=e.dot(o);n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}isSeparated(e){return this.min>e.max||e.min>this.max}};gi.prototype.setFromBox=(function(){let i=new N;return function(t,n){let s=n.min,r=n.max,a=1/0,o=-1/0;for(let c=0;c<=1;c++)for(let l=0;l<=1;l++)for(let u=0;u<=1;u++){i.x=s.x*c+r.x*(1-c),i.y=s.y*l+r.y*(1-l),i.z=s.z*u+r.z*(1-u);let h=t.dot(i);a=Math.min(h,a),o=Math.max(h,o)}this.min=a,this.max=o}})();var YT=(function(){let i=new N,e=new N,t=new N;return function(s,r,a){let o=s.start,c=i,l=r.start,u=e;t.subVectors(o,l),i.subVectors(s.end,s.start),e.subVectors(r.end,r.start);let h=t.dot(u),f=u.dot(c),d=u.dot(u),m=t.dot(c),p=c.dot(c)*d-f*f,g,_;p!==0?g=(h*f-m*d)/p:g=0,_=(h+g*f)/d,a.x=g,a.y=_}})(),uc=(function(){let i=new Ge,e=new N,t=new N;return function(s,r,a,o){YT(s,r,i);let c=i.x,l=i.y;if(c>=0&&c<=1&&l>=0&&l<=1){s.at(c,a),r.at(l,o);return}else if(c>=0&&c<=1){l<0?r.at(0,o):r.at(1,o),s.closestPointToPoint(o,!0,a);return}else if(l>=0&&l<=1){c<0?s.at(0,a):s.at(1,a),r.closestPointToPoint(a,!0,o);return}else{let u;c<0?u=s.start:u=s.end;let h;l<0?h=r.start:h=r.end;let f=e,d=t;if(s.closestPointToPoint(h,!0,e),r.closestPointToPoint(u,!0,t),f.distanceToSquared(h)<=d.distanceToSquared(u)){a.copy(f),o.copy(h);return}else{a.copy(u),o.copy(d);return}}}})(),wb=(function(){let i=new N,e=new N,t=new Hn,n=new Xn;return function(r,a){let{radius:o,center:c}=r,{a:l,b:u,c:h}=a;if(n.start=l,n.end=u,n.closestPointToPoint(c,!0,i).distanceTo(c)<=o||(n.start=l,n.end=h,n.closestPointToPoint(c,!0,i).distanceTo(c)<=o)||(n.start=u,n.end=h,n.closestPointToPoint(c,!0,i).distanceTo(c)<=o))return!0;let x=a.getPlane(t);if(Math.abs(x.distanceToPoint(c))<=o){let g=x.projectPoint(c,e);if(a.containsPoint(g))return!0}return!1}})();var JT=["x","y","z"],Fs=1e-15,Tb=Fs*Fs;function Ai(i){return Math.abs(i)<Fs}var Rn=class extends pi{constructor(...e){super(...e),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new N),this.satBounds=new Array(4).fill().map(()=>new gi),this.points=[this.a,this.b,this.c],this.plane=new Hn,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Xn,this.needsUpdate=!0}intersectsSphere(e){return wb(e,this)}update(){let e=this.a,t=this.b,n=this.c,s=this.points,r=this.satAxes,a=this.satBounds,o=r[0],c=a[0];this.getNormal(o),c.setFromPoints(o,s);let l=r[1],u=a[1];l.subVectors(e,t),u.setFromPoints(l,s);let h=r[2],f=a[2];h.subVectors(t,n),f.setFromPoints(h,s);let d=r[3],m=a[3];d.subVectors(n,e),m.setFromPoints(d,s);let x=l.length(),p=h.length(),g=d.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,x<Fs?p<Fs||g<Fs?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(n)):p<Fs?g<Fs?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(e)):g<Fs&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(t)),this.plane.setFromNormalAndCoplanarPoint(o,e),this.needsUpdate=!1}};Rn.prototype.closestPointToSegment=(function(){let i=new N,e=new N,t=new Xn;return function(s,r=null,a=null){this.needsUpdate&&this.update();let{start:o,end:c}=s,l=this.points,u,h=1/0,f=this.plane.distanceToPoint(o),d=this.plane.distanceToPoint(c);if(f*d<0&&this.plane.intersectLine(s,i)!==null&&this.containsPoint(i))return r&&r.copy(i),a&&a.copy(i),0;for(let m=0;m<3;m++){let x=(m+1)%3;t.start.copy(l[m]),t.end.copy(l[x]),uc(t,s,i,e),u=i.distanceToSquared(e),u<h&&(h=u,r&&r.copy(i),a&&a.copy(e))}return this.closestPointToPoint(o,i),u=o.distanceToSquared(i),u<h&&(h=u,r&&r.copy(i),a&&a.copy(o)),this.closestPointToPoint(c,i),u=c.distanceToSquared(i),u<h&&(h=u,r&&r.copy(i),a&&a.copy(c)),Math.sqrt(h)}})();Rn.prototype.intersectsTriangle=(function(){let i=new Rn,e=new gi,t=new gi,n=new N,s=new N,r=new N,a=new N,o=new Xn,c=new Xn,l=new N,u=new Ge,h=new Ge;function f(v,y,S,M){let b=n;!v.isDegenerateIntoPoint&&!v.isDegenerateIntoSegment?b.copy(v.plane.normal):b.copy(y.plane.normal);let w=v.satBounds,R=v.satAxes;for(let L=1;L<4;L++){let D=w[L],O=R[L];if(e.setFromPoints(O,y.points),D.isSeparated(e)||(a.copy(b).cross(O),e.setFromPoints(a,v.points),t.setFromPoints(a,y.points),e.isSeparated(t)))return!1}let T=y.satBounds,P=y.satAxes;for(let L=1;L<4;L++){let D=T[L],O=P[L];if(e.setFromPoints(O,v.points),D.isSeparated(e)||(a.crossVectors(b,O),e.setFromPoints(a,v.points),t.setFromPoints(a,y.points),e.isSeparated(t)))return!1}return S&&(M||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),S.start.set(0,0,0),S.end.set(0,0,0)),!0}function d(v,y,S,M,b,w,R,T,P,L,D){let O=R/(R-T);L.x=M+(b-M)*O,D.start.subVectors(y,v).multiplyScalar(O).add(v),O=R/(R-P),L.y=M+(w-M)*O,D.end.subVectors(S,v).multiplyScalar(O).add(v)}function m(v,y,S,M,b,w,R,T,P,L,D){if(b>0)d(v.c,v.a,v.b,M,y,S,P,R,T,L,D);else if(w>0)d(v.b,v.a,v.c,S,y,M,T,R,P,L,D);else if(T*P>0||R!=0)d(v.a,v.b,v.c,y,S,M,R,T,P,L,D);else if(T!=0)d(v.b,v.a,v.c,S,y,M,T,R,P,L,D);else if(P!=0)d(v.c,v.a,v.b,M,y,S,P,R,T,L,D);else return!0;return!1}function x(v,y,S,M){let b=y.degenerateSegment,w=v.plane.distanceToPoint(b.start),R=v.plane.distanceToPoint(b.end);return Ai(w)?Ai(R)?f(v,y,S,M):(S&&(S.start.copy(b.start),S.end.copy(b.start)),v.containsPoint(b.start)):Ai(R)?(S&&(S.start.copy(b.end),S.end.copy(b.end)),v.containsPoint(b.end)):v.plane.intersectLine(b,n)!=null?(S&&(S.start.copy(n),S.end.copy(n)),v.containsPoint(n)):!1}function p(v,y,S){let M=y.a;return Ai(v.plane.distanceToPoint(M))&&v.containsPoint(M)?(S&&(S.start.copy(M),S.end.copy(M)),!0):!1}function g(v,y,S){let M=v.degenerateSegment,b=y.a;return M.closestPointToPoint(b,!0,n),b.distanceToSquared(n)<Tb?(S&&(S.start.copy(b),S.end.copy(b)),!0):!1}function _(v,y,S,M){if(v.isDegenerateIntoSegment)if(y.isDegenerateIntoSegment){let b=v.degenerateSegment,w=y.degenerateSegment,R=s,T=r;b.delta(R),w.delta(T);let P=n.subVectors(w.start,b.start),L=R.x*T.y-R.y*T.x;if(Ai(L))return!1;let D=(P.x*T.y-P.y*T.x)/L,O=-(R.x*P.y-R.y*P.x)/L;if(D<0||D>1||O<0||O>1)return!1;let z=b.start.z+R.z*D,J=w.start.z+T.z*O;return Ai(z-J)?(S&&(S.start.copy(b.start).addScaledVector(R,D),S.end.copy(b.start).addScaledVector(R,D)),!0):!1}else return y.isDegenerateIntoPoint?g(v,y,S):x(y,v,S,M);else{if(v.isDegenerateIntoPoint)return y.isDegenerateIntoPoint?y.a.distanceToSquared(v.a)<Tb?(S&&(S.start.copy(v.a),S.end.copy(v.a)),!0):!1:y.isDegenerateIntoSegment?g(y,v,S):p(y,v,S);if(y.isDegenerateIntoPoint)return p(v,y,S);if(y.isDegenerateIntoSegment)return x(v,y,S,M)}}return function(y,S=null,M=!1){this.needsUpdate&&this.update(),y.isExtendedTriangle?y.needsUpdate&&y.update():(i.copy(y),i.update(),y=i);let b=_(this,y,S,M);if(b!==void 0)return b;let w=this.plane,R=y.plane,T=R.distanceToPoint(this.a),P=R.distanceToPoint(this.b),L=R.distanceToPoint(this.c);Ai(T)&&(T=0),Ai(P)&&(P=0),Ai(L)&&(L=0);let D=T*P,O=T*L;if(D>0&&O>0)return!1;let z=w.distanceToPoint(y.a),J=w.distanceToPoint(y.b),X=w.distanceToPoint(y.c);Ai(z)&&(z=0),Ai(J)&&(J=0),Ai(X)&&(X=0);let B=z*J,V=z*X;if(B>0&&V>0)return!1;s.copy(w.normal),r.copy(R.normal);let Z=s.cross(r),re=0,he=Math.abs(Z.x),Ae=Math.abs(Z.y);Ae>he&&(he=Ae,re=1),Math.abs(Z.z)>he&&(re=2);let Y=JT[re],te=this.a[Y],ue=this.b[Y],ce=this.c[Y],Pe=y.a[Y],lt=y.b[Y],we=y.c[Y];if(m(this,te,ue,ce,D,O,T,P,L,u,o))return f(this,y,S,M);if(m(y,Pe,lt,we,B,V,z,J,X,h,c))return f(this,y,S,M);if(u.y<u.x){let Qe=u.y;u.y=u.x,u.x=Qe,l.copy(o.start),o.start.copy(o.end),o.end.copy(l)}if(h.y<h.x){let Qe=h.y;h.y=h.x,h.x=Qe,l.copy(c.start),c.start.copy(c.end),c.end.copy(l)}return u.y<h.x||h.y<u.x?!1:(S&&(h.x>u.x?S.start.copy(c.start):S.start.copy(o.start),h.y<u.y?S.end.copy(c.end):S.end.copy(o.end)),!0)}})();Rn.prototype.distanceToPoint=(function(){let i=new N;return function(t){return this.closestPointToPoint(t,i),t.distanceTo(i)}})();Rn.prototype.distanceToTriangle=(function(){let i=new N,e=new N,t=["a","b","c"],n=new Xn,s=new Xn;return function(a,o=null,c=null){let l=o||c?n:null;if(this.intersectsTriangle(a,l,!0))return(o||c)&&(o&&l.getCenter(o),c&&l.getCenter(c)),0;let u=1/0;for(let h=0;h<3;h++){let f,d=t[h],m=a[d];this.closestPointToPoint(m,i),f=m.distanceToSquared(i),f<u&&(u=f,o&&o.copy(i),c&&c.copy(m));let x=this[d];a.closestPointToPoint(x,i),f=x.distanceToSquared(i),f<u&&(u=f,o&&o.copy(x),c&&c.copy(i))}for(let h=0;h<3;h++){let f=t[h],d=t[(h+1)%3];n.set(this[f],this[d]);for(let m=0;m<3;m++){let x=t[m],p=t[(m+1)%3];s.set(a[x],a[p]),uc(n,s,i,e);let g=i.distanceToSquared(e);g<u&&(u=g,o&&o.copy(i),c&&c.copy(e))}}return Math.sqrt(u)}})();var Qt=class{constructor(e,t,n){this.isOrientedBox=!0,this.min=new N,this.max=new N,this.matrix=new Ue,this.invMatrix=new Ue,this.points=new Array(8).fill().map(()=>new N),this.satAxes=new Array(3).fill().map(()=>new N),this.satBounds=new Array(3).fill().map(()=>new gi),this.alignedSatBounds=new Array(3).fill().map(()=>new gi),this.needsUpdate=!1,e&&this.min.copy(e),t&&this.max.copy(t),n&&this.matrix.copy(n)}set(e,t,n){this.min.copy(e),this.max.copy(t),this.matrix.copy(n),this.needsUpdate=!0}copy(e){this.min.copy(e.min),this.max.copy(e.max),this.matrix.copy(e.matrix),this.needsUpdate=!0}};Qt.prototype.update=(function(){return function(){let e=this.matrix,t=this.min,n=this.max,s=this.points;for(let l=0;l<=1;l++)for(let u=0;u<=1;u++)for(let h=0;h<=1;h++){let f=1*l|2*u|4*h,d=s[f];d.x=l?n.x:t.x,d.y=u?n.y:t.y,d.z=h?n.z:t.z,d.applyMatrix4(e)}let r=this.satBounds,a=this.satAxes,o=s[0];for(let l=0;l<3;l++){let u=a[l],h=r[l],f=1<<l,d=s[f];u.subVectors(o,d),h.setFromPoints(u,s)}let c=this.alignedSatBounds;c[0].setFromPointsField(s,"x"),c[1].setFromPointsField(s,"y"),c[2].setFromPointsField(s,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();Qt.prototype.intersectsBox=(function(){let i=new gi;return function(t){this.needsUpdate&&this.update();let n=t.min,s=t.max,r=this.satBounds,a=this.satAxes,o=this.alignedSatBounds;if(i.min=n.x,i.max=s.x,o[0].isSeparated(i)||(i.min=n.y,i.max=s.y,o[1].isSeparated(i))||(i.min=n.z,i.max=s.z,o[2].isSeparated(i)))return!1;for(let c=0;c<3;c++){let l=a[c],u=r[c];if(i.setFromBox(l,t),u.isSeparated(i))return!1}return!0}})();Qt.prototype.intersectsTriangle=(function(){let i=new Rn,e=new Array(3),t=new gi,n=new gi,s=new N;return function(a){this.needsUpdate&&this.update(),a.isExtendedTriangle?a.needsUpdate&&a.update():(i.copy(a),i.update(),a=i);let o=this.satBounds,c=this.satAxes;e[0]=a.a,e[1]=a.b,e[2]=a.c;for(let f=0;f<3;f++){let d=o[f],m=c[f];if(t.setFromPoints(m,e),d.isSeparated(t))return!1}let l=a.satBounds,u=a.satAxes,h=this.points;for(let f=0;f<3;f++){let d=l[f],m=u[f];if(t.setFromPoints(m,h),d.isSeparated(t))return!1}for(let f=0;f<3;f++){let d=c[f];for(let m=0;m<4;m++){let x=u[m];if(s.crossVectors(d,x),t.setFromPoints(s,e),n.setFromPoints(s,h),t.isSeparated(n))return!1}}return!0}})();Qt.prototype.closestPointToPoint=(function(){return function(e,t){return this.needsUpdate&&this.update(),t.copy(e).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),t}})();Qt.prototype.distanceToPoint=(function(){let i=new N;return function(t){return this.closestPointToPoint(t,i),t.distanceTo(i)}})();Qt.prototype.distanceToBox=(function(){let i=["x","y","z"],e=new Array(12).fill().map(()=>new Xn),t=new Array(12).fill().map(()=>new Xn),n=new N,s=new N;return function(a,o=0,c=null,l=null){if(this.needsUpdate&&this.update(),this.intersectsBox(a))return(c||l)&&(a.getCenter(s),this.closestPointToPoint(s,n),a.clampPoint(n,s),c&&c.copy(n),l&&l.copy(s)),0;let u=o*o,h=a.min,f=a.max,d=this.points,m=1/0;for(let p=0;p<8;p++){let g=d[p];s.copy(g).clamp(h,f);let _=g.distanceToSquared(s);if(_<m&&(m=_,c&&c.copy(g),l&&l.copy(s),_<u))return Math.sqrt(_)}let x=0;for(let p=0;p<3;p++)for(let g=0;g<=1;g++)for(let _=0;_<=1;_++){let v=(p+1)%3,y=(p+2)%3,S=g<<v|_<<y,M=1<<p|g<<v|_<<y,b=d[S],w=d[M];e[x].set(b,w);let T=i[p],P=i[v],L=i[y],D=t[x],O=D.start,z=D.end;O[T]=h[T],O[P]=g?h[P]:f[P],O[L]=_?h[L]:f[L],z[T]=f[T],z[P]=g?h[P]:f[P],z[L]=_?h[L]:f[L],x++}for(let p=0;p<=1;p++)for(let g=0;g<=1;g++)for(let _=0;_<=1;_++){s.x=p?f.x:h.x,s.y=g?f.y:h.y,s.z=_?f.z:h.z,this.closestPointToPoint(s,n);let v=s.distanceToSquared(n);if(v<m&&(m=v,c&&c.copy(n),l&&l.copy(s),v<u))return Math.sqrt(v)}for(let p=0;p<12;p++){let g=e[p];for(let _=0;_<12;_++){let v=t[_];uc(g,v,n,s);let y=n.distanceToSquared(s);if(y<m&&(m=y,c&&c.copy(n),l&&l.copy(s),y<u))return Math.sqrt(y)}}return Math.sqrt(m)}})();var op=class extends tr{constructor(){super(()=>new Rn)}},Kn=new op;var hc=new N,cp=new N;function Ab(i,e,t={},n=0,s=1/0){let r=n*n,a=s*s,o=1/0,c=null;if(i.shapecast({boundsTraverseOrder:u=>(hc.copy(e).clamp(u.min,u.max),hc.distanceToSquared(e)),intersectsBounds:(u,h,f)=>f<o&&f<a,intersectsTriangle:(u,h)=>{u.closestPointToPoint(e,hc);let f=e.distanceToSquared(hc);return f<o&&(cp.copy(hc),o=f,c=h),f<r}}),o===1/0)return null;let l=Math.sqrt(o);return t.point?t.point.copy(cp):t.point=cp.clone(),t.distance=l,t.faceIndex=c,t}var Ju=parseInt("188")>=169,ZT=parseInt("188")<=161,Pr=new N,Ir=new N,Lr=new N,Zu=new Ge,$u=new Ge,Qu=new Ge,Eb=new N,Rb=new N,Cb=new N,fc=new N;function $T(i,e,t,n,s,r,a,o){let c;if(r===pn?c=i.intersectTriangle(n,t,e,!0,s):c=i.intersectTriangle(e,t,n,r!==Nn,s),c===null)return null;let l=i.origin.distanceTo(s);return l<a||l>o?null:{distance:l,point:s.clone()}}function Pb(i,e,t,n,s,r,a,o,c,l,u){Pr.fromBufferAttribute(e,r),Ir.fromBufferAttribute(e,a),Lr.fromBufferAttribute(e,o);let h=$T(i,Pr,Ir,Lr,fc,c,l,u);if(h){if(n){Zu.fromBufferAttribute(n,r),$u.fromBufferAttribute(n,a),Qu.fromBufferAttribute(n,o),h.uv=new Ge;let d=pi.getInterpolation(fc,Pr,Ir,Lr,Zu,$u,Qu,h.uv);Ju||(h.uv=d)}if(s){Zu.fromBufferAttribute(s,r),$u.fromBufferAttribute(s,a),Qu.fromBufferAttribute(s,o),h.uv1=new Ge;let d=pi.getInterpolation(fc,Pr,Ir,Lr,Zu,$u,Qu,h.uv1);Ju||(h.uv1=d),ZT&&(h.uv2=h.uv1)}if(t){Eb.fromBufferAttribute(t,r),Rb.fromBufferAttribute(t,a),Cb.fromBufferAttribute(t,o),h.normal=new N;let d=pi.getInterpolation(fc,Pr,Ir,Lr,Eb,Rb,Cb,h.normal);h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1),Ju||(h.normal=d)}let f={a:r,b:a,c:o,normal:new N,materialIndex:0};if(pi.getNormal(Pr,Ir,Lr,f.normal),h.face=f,h.faceIndex=r,Ju){let d=new N;pi.getBarycoord(fc,Pr,Ir,Lr,d),h.barycoord=d}}return h}function Ib(i){return i&&i.isMaterial?i.side:i}function Ka(i,e,t,n,s,r,a){let o=n*3,c=o+0,l=o+1,u=o+2,{index:h,groups:f}=i;i.index&&(c=h.getX(c),l=h.getX(l),u=h.getX(u));let{position:d,normal:m,uv:x,uv1:p}=i.attributes;if(Array.isArray(e)){let g=n*3;for(let _=0,v=f.length;_<v;_++){let{start:y,count:S,materialIndex:M}=f[_];if(g>=y&&g<y+S){let b=Ib(e[M]),w=Pb(t,d,m,x,p,c,l,u,b,r,a);if(w)if(w.faceIndex=n,w.face.materialIndex=M,s)s.push(w);else return w}}}else{let g=Ib(e),_=Pb(t,d,m,x,p,c,l,u,g,r,a);if(_)if(_.faceIndex=n,_.face.materialIndex=0,s)s.push(_);else return _}return null}function Wt(i,e,t,n){let s=i.a,r=i.b,a=i.c,o=e,c=e+1,l=e+2;t&&(o=t.getX(o),c=t.getX(c),l=t.getX(l)),s.x=n.getX(o),s.y=n.getY(o),s.z=n.getZ(o),r.x=n.getX(c),r.y=n.getY(c),r.z=n.getZ(c),a.x=n.getX(l),a.y=n.getY(l),a.z=n.getZ(l)}function Lb(i,e,t,n,s,r,a,o){let{geometry:c,_indirectBuffer:l}=i;for(let u=n,h=n+s;u<h;u++)Ka(c,e,t,u,r,a,o)}function Db(i,e,t,n,s,r,a){let{geometry:o,_indirectBuffer:c}=i,l=1/0,u=null;for(let h=n,f=n+s;h<f;h++){let d;d=Ka(o,e,t,h,null,r,a),d&&d.distance<l&&(u=d,l=d.distance)}return u}function Nb(i,e,t,n,s,r,a){let{geometry:o}=t,{index:c}=o,l=o.attributes.position;for(let u=i,h=e+i;u<h;u++){let f;if(f=u,Wt(a,f*3,c,l),a.needsUpdate=!0,n(a,f,s,r))return!0}return!1}function Fb(i,e=null){e&&Array.isArray(e)&&(e=new Set(e));let t=i.geometry,n=t.index?t.index.array:null,s=t.attributes.position,r,a,o,c,l=0,u=i._roots;for(let f=0,d=u.length;f<d;f++)r=u[f],a=new Uint32Array(r),o=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(f,d,m=!1){let x=f*2;if(gt(x,o)){let p=Pt(f,a),g=Dt(x,o),_=1/0,v=1/0,y=1/0,S=-1/0,M=-1/0,b=-1/0;for(let w=3*p,R=3*(p+g);w<R;w++){let T=n[w],P=s.getX(T),L=s.getY(T),D=s.getZ(T);P<_&&(_=P),P>S&&(S=P),L<v&&(v=L),L>M&&(M=L),D<y&&(y=D),D>b&&(b=D)}return c[f+0]!==_||c[f+1]!==v||c[f+2]!==y||c[f+3]!==S||c[f+4]!==M||c[f+5]!==b?(c[f+0]=_,c[f+1]=v,c[f+2]=y,c[f+3]=S,c[f+4]=M,c[f+5]=b,!0):!1}else{let p=wt(f),g=Tt(f,a),_=m,v=!1,y=!1;if(e){if(!_){let T=p/8+d/32,P=g/8+d/32;v=e.has(T),y=e.has(P),_=!v&&!y}}else v=!0,y=!0;let S=_||v,M=_||y,b=!1;S&&(b=h(p,d,_));let w=!1;M&&(w=h(g,d,_));let R=b||w;if(R)for(let T=0;T<3;T++){let P=p+T,L=g+T,D=c[P],O=c[P+3],z=c[L],J=c[L+3];c[f+T]=D<z?D:z,c[f+T+3]=O>J?O:J}return R}}}function On(i,e,t,n,s){let r,a,o,c,l,u,h=1/t.direction.x,f=1/t.direction.y,d=1/t.direction.z,m=t.origin.x,x=t.origin.y,p=t.origin.z,g=e[i],_=e[i+3],v=e[i+1],y=e[i+3+1],S=e[i+2],M=e[i+3+2];return h>=0?(r=(g-m)*h,a=(_-m)*h):(r=(_-m)*h,a=(g-m)*h),f>=0?(o=(v-x)*f,c=(y-x)*f):(o=(y-x)*f,c=(v-x)*f),r>c||o>a||((o>r||isNaN(r))&&(r=o),(c<a||isNaN(a))&&(a=c),d>=0?(l=(S-p)*d,u=(M-p)*d):(l=(M-p)*d,u=(S-p)*d),r>u||l>a)?!1:((l>r||r!==r)&&(r=l),(u<a||a!==a)&&(a=u),r<=s&&a>=n)}function Ob(i,e,t,n,s,r,a,o){let{geometry:c,_indirectBuffer:l}=i;for(let u=n,h=n+s;u<h;u++){let f=l?l[u]:u;Ka(c,e,t,f,r,a,o)}}function kb(i,e,t,n,s,r,a){let{geometry:o,_indirectBuffer:c}=i,l=1/0,u=null;for(let h=n,f=n+s;h<f;h++){let d;d=Ka(o,e,t,c?c[h]:h,null,r,a),d&&d.distance<l&&(u=d,l=d.distance)}return u}function Ub(i,e,t,n,s,r,a){let{geometry:o}=t,{index:c}=o,l=o.attributes.position;for(let u=i,h=e+i;u<h;u++){let f;if(f=t.resolveTriangleIndex(u),Wt(a,f*3,c,l),a.needsUpdate=!0,n(a,f,s,r))return!0}return!1}function Bb(i,e,t,n,s,r,a){dt.setBuffer(i._roots[e]),On(0,dt.float32Array,n,r,a)&&lp(0,i,t,n,s,r,a),dt.clearBuffer()}function lp(i,e,t,n,s,r,a){let{float32Array:o,uint16Array:c,uint32Array:l}=dt,u=i*2;if(gt(u,c)){let f=Pt(i,l),d=Dt(u,c);Lb(e,t,n,f,d,s,r,a)}else{let f=wt(i);On(f,o,n,r,a)&&lp(f,e,t,n,s,r,a);let d=Tt(i,l);On(d,o,n,r,a)&&lp(d,e,t,n,s,r,a)}}var QT=["x","y","z"];function zb(i,e,t,n,s,r){dt.setBuffer(i._roots[e]);let a=null;return On(0,dt.float32Array,n,s,r)&&(a=up(0,i,t,n,s,r)),dt.clearBuffer(),a}function up(i,e,t,n,s,r){let{float32Array:a,uint16Array:o,uint32Array:c}=dt,l=i*2;if(gt(l,o)){let h=Pt(i,c),f=Dt(l,o);return Db(e,t,n,h,f,s,r)}else{let h=za(i,c),f=QT[h],m=n.direction[f]>=0,x,p;m?(x=wt(i),p=Tt(i,c)):(x=Tt(i,c),p=wt(i));let _=On(x,a,n,s,r)?up(x,e,t,n,s,r):null;if(_){let S=_.point[f];if(m?S<=a[p+h]:S>=a[p+h+3])return _}let y=On(p,a,n,s,r)?up(p,e,t,n,s,r):null;return _&&y?_.distance<=y.distance?_:y:_||y||null}}var eh=new _t,Ya=new Rn,Ja=new Rn,dc=new Ue,Gb=new Qt,th=new Qt;function Vb(i,e,t,n){dt.setBuffer(i._roots[e]);let s=hp(0,i,t,n);return dt.clearBuffer(),s}function hp(i,e,t,n,s=null){let{float32Array:r,uint16Array:a,uint32Array:o}=dt,c=i*2;if(s===null&&(t.boundingBox||t.computeBoundingBox(),Gb.set(t.boundingBox.min,t.boundingBox.max,n),s=Gb),gt(c,a)){let u=e.geometry,h=u.index,f=u.attributes.position,d=t.index,m=t.attributes.position,x=Pt(i,o),p=Dt(c,a);if(dc.copy(n).invert(),t.boundsTree)return Ut(i,r,th),th.matrix.copy(dc),th.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:_=>th.intersectsBox(_),intersectsTriangle:_=>{_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let v=x*3,y=(p+x)*3;v<y;v+=3)if(Wt(Ja,v,h,f),Ja.needsUpdate=!0,_.intersectsTriangle(Ja))return!0;return!1}});{let g=sr(t);for(let _=x*3,v=(p+x)*3;_<v;_+=3){Wt(Ya,_,h,f),Ya.a.applyMatrix4(dc),Ya.b.applyMatrix4(dc),Ya.c.applyMatrix4(dc),Ya.needsUpdate=!0;for(let y=0,S=g*3;y<S;y+=3)if(Wt(Ja,y,d,m),Ja.needsUpdate=!0,Ya.intersectsTriangle(Ja))return!0}}}else{let u=wt(i),h=Tt(i,o);return Ut(u,r,eh),!!(s.intersectsBox(eh)&&hp(u,e,t,n,s)||(Ut(h,r,eh),s.intersectsBox(eh)&&hp(h,e,t,n,s)))}}var nh=new Ue,fp=new Qt,pc=new Qt,eA=new N,tA=new N,nA=new N,iA=new N;function Hb(i,e,t,n={},s={},r=0,a=1/0){e.boundingBox||e.computeBoundingBox(),fp.set(e.boundingBox.min,e.boundingBox.max,t),fp.needsUpdate=!0;let o=i.geometry,c=o.attributes.position,l=o.index,u=e.attributes.position,h=e.index,f=Kn.getPrimitive(),d=Kn.getPrimitive(),m=eA,x=tA,p=null,g=null;s&&(p=nA,g=iA);let _=1/0,v=null,y=null;return nh.copy(t).invert(),pc.matrix.copy(nh),i.shapecast({boundsTraverseOrder:S=>fp.distanceToBox(S),intersectsBounds:(S,M,b)=>b<_&&b<a?(M&&(pc.min.copy(S.min),pc.max.copy(S.max),pc.needsUpdate=!0),!0):!1,intersectsRange:(S,M)=>{if(e.boundsTree)return e.boundsTree.shapecast({boundsTraverseOrder:w=>pc.distanceToBox(w),intersectsBounds:(w,R,T)=>T<_&&T<a,intersectsRange:(w,R)=>{for(let T=w,P=w+R;T<P;T++){Wt(d,3*T,h,u),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let L=S,D=S+M;L<D;L++){Wt(f,3*L,l,c),f.needsUpdate=!0;let O=f.distanceToTriangle(d,m,p);if(O<_&&(x.copy(m),g&&g.copy(p),_=O,v=L,y=T),O<r)return!0}}}});{let b=sr(e);for(let w=0,R=b;w<R;w++){Wt(d,3*w,h,u),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let T=S,P=S+M;T<P;T++){Wt(f,3*T,l,c),f.needsUpdate=!0;let L=f.distanceToTriangle(d,m,p);if(L<_&&(x.copy(m),g&&g.copy(p),_=L,v=T,y=w),L<r)return!0}}}}}),Kn.releasePrimitive(f),Kn.releasePrimitive(d),_===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=_,n.faceIndex=v,s&&(s.point?s.point.copy(g):s.point=g.clone(),s.point.applyMatrix4(nh),x.applyMatrix4(nh),s.distance=x.sub(s.point).length(),s.faceIndex=y),n)}function Wb(i,e=null){e&&Array.isArray(e)&&(e=new Set(e));let t=i.geometry,n=t.index?t.index.array:null,s=t.attributes.position,r,a,o,c,l=0,u=i._roots;for(let f=0,d=u.length;f<d;f++)r=u[f],a=new Uint32Array(r),o=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(f,d,m=!1){let x=f*2;if(gt(x,o)){let p=Pt(f,a),g=Dt(x,o),_=1/0,v=1/0,y=1/0,S=-1/0,M=-1/0,b=-1/0;for(let w=p,R=p+g;w<R;w++){let T=3*i.resolveTriangleIndex(w);for(let P=0;P<3;P++){let L=T+P;L=n?n[L]:L;let D=s.getX(L),O=s.getY(L),z=s.getZ(L);D<_&&(_=D),D>S&&(S=D),O<v&&(v=O),O>M&&(M=O),z<y&&(y=z),z>b&&(b=z)}}return c[f+0]!==_||c[f+1]!==v||c[f+2]!==y||c[f+3]!==S||c[f+4]!==M||c[f+5]!==b?(c[f+0]=_,c[f+1]=v,c[f+2]=y,c[f+3]=S,c[f+4]=M,c[f+5]=b,!0):!1}else{let p=wt(f),g=Tt(f,a),_=m,v=!1,y=!1;if(e){if(!_){let T=p/8+d/32,P=g/8+d/32;v=e.has(T),y=e.has(P),_=!v&&!y}}else v=!0,y=!0;let S=_||v,M=_||y,b=!1;S&&(b=h(p,d,_));let w=!1;M&&(w=h(g,d,_));let R=b||w;if(R)for(let T=0;T<3;T++){let P=p+T,L=g+T,D=c[P],O=c[P+3],z=c[L],J=c[L+3];c[f+T]=D<z?D:z,c[f+T+3]=O>J?O:J}return R}}}function qb(i,e,t,n,s,r,a){dt.setBuffer(i._roots[e]),On(0,dt.float32Array,n,r,a)&&dp(0,i,t,n,s,r,a),dt.clearBuffer()}function dp(i,e,t,n,s,r,a){let{float32Array:o,uint16Array:c,uint32Array:l}=dt,u=i*2;if(gt(u,c)){let f=Pt(i,l),d=Dt(u,c);Ob(e,t,n,f,d,s,r,a)}else{let f=wt(i);On(f,o,n,r,a)&&dp(f,e,t,n,s,r,a);let d=Tt(i,l);On(d,o,n,r,a)&&dp(d,e,t,n,s,r,a)}}var sA=["x","y","z"];function Xb(i,e,t,n,s,r){dt.setBuffer(i._roots[e]);let a=null;return On(0,dt.float32Array,n,s,r)&&(a=pp(0,i,t,n,s,r)),dt.clearBuffer(),a}function pp(i,e,t,n,s,r){let{float32Array:a,uint16Array:o,uint32Array:c}=dt,l=i*2;if(gt(l,o)){let h=Pt(i,c),f=Dt(l,o);return kb(e,t,n,h,f,s,r)}else{let h=za(i,c),f=sA[h],m=n.direction[f]>=0,x,p;m?(x=wt(i),p=Tt(i,c)):(x=Tt(i,c),p=wt(i));let _=On(x,a,n,s,r)?pp(x,e,t,n,s,r):null;if(_){let S=_.point[f];if(m?S<=a[p+h]:S>=a[p+h+3])return _}let y=On(p,a,n,s,r)?pp(p,e,t,n,s,r):null;return _&&y?_.distance<=y.distance?_:y:_||y||null}}var ih=new _t,Za=new Rn,$a=new Rn,mc=new Ue,jb=new Qt,sh=new Qt;function Kb(i,e,t,n){dt.setBuffer(i._roots[e]);let s=mp(0,i,t,n);return dt.clearBuffer(),s}function mp(i,e,t,n,s=null){let{float32Array:r,uint16Array:a,uint32Array:o}=dt,c=i*2;if(s===null&&(t.boundingBox||t.computeBoundingBox(),jb.set(t.boundingBox.min,t.boundingBox.max,n),s=jb),gt(c,a)){let u=e.geometry,h=u.index,f=u.attributes.position,d=t.index,m=t.attributes.position,x=Pt(i,o),p=Dt(c,a);if(mc.copy(n).invert(),t.boundsTree)return Ut(i,r,sh),sh.matrix.copy(mc),sh.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:_=>sh.intersectsBox(_),intersectsTriangle:_=>{_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let v=x,y=p+x;v<y;v++)if(Wt($a,3*e.resolveTriangleIndex(v),h,f),$a.needsUpdate=!0,_.intersectsTriangle($a))return!0;return!1}});{let g=sr(t);for(let _=x,v=p+x;_<v;_++){let y=e.resolveTriangleIndex(_);Wt(Za,3*y,h,f),Za.a.applyMatrix4(mc),Za.b.applyMatrix4(mc),Za.c.applyMatrix4(mc),Za.needsUpdate=!0;for(let S=0,M=g*3;S<M;S+=3)if(Wt($a,S,d,m),$a.needsUpdate=!0,Za.intersectsTriangle($a))return!0}}}else{let u=wt(i),h=Tt(i,o);return Ut(u,r,ih),!!(s.intersectsBox(ih)&&mp(u,e,t,n,s)||(Ut(h,r,ih),s.intersectsBox(ih)&&mp(h,e,t,n,s)))}}var rh=new Ue,gp=new Qt,gc=new Qt,rA=new N,aA=new N,oA=new N,cA=new N;function Yb(i,e,t,n={},s={},r=0,a=1/0){e.boundingBox||e.computeBoundingBox(),gp.set(e.boundingBox.min,e.boundingBox.max,t),gp.needsUpdate=!0;let o=i.geometry,c=o.attributes.position,l=o.index,u=e.attributes.position,h=e.index,f=Kn.getPrimitive(),d=Kn.getPrimitive(),m=rA,x=aA,p=null,g=null;s&&(p=oA,g=cA);let _=1/0,v=null,y=null;return rh.copy(t).invert(),gc.matrix.copy(rh),i.shapecast({boundsTraverseOrder:S=>gp.distanceToBox(S),intersectsBounds:(S,M,b)=>b<_&&b<a?(M&&(gc.min.copy(S.min),gc.max.copy(S.max),gc.needsUpdate=!0),!0):!1,intersectsRange:(S,M)=>{if(e.boundsTree){let b=e.boundsTree;return b.shapecast({boundsTraverseOrder:w=>gc.distanceToBox(w),intersectsBounds:(w,R,T)=>T<_&&T<a,intersectsRange:(w,R)=>{for(let T=w,P=w+R;T<P;T++){let L=b.resolveTriangleIndex(T);Wt(d,3*L,h,u),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let D=S,O=S+M;D<O;D++){let z=i.resolveTriangleIndex(D);Wt(f,3*z,l,c),f.needsUpdate=!0;let J=f.distanceToTriangle(d,m,p);if(J<_&&(x.copy(m),g&&g.copy(p),_=J,v=D,y=T),J<r)return!0}}}})}else{let b=sr(e);for(let w=0,R=b;w<R;w++){Wt(d,3*w,h,u),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let T=S,P=S+M;T<P;T++){let L=i.resolveTriangleIndex(T);Wt(f,3*L,l,c),f.needsUpdate=!0;let D=f.distanceToTriangle(d,m,p);if(D<_&&(x.copy(m),g&&g.copy(p),_=D,v=T,y=w),D<r)return!0}}}}}),Kn.releasePrimitive(f),Kn.releasePrimitive(d),_===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=_,n.faceIndex=v,s&&(s.point?s.point.copy(g):s.point=g.clone(),s.point.applyMatrix4(rh),x.applyMatrix4(rh),s.distance=x.sub(s.point).length(),s.faceIndex=y),n)}function bp(i,e,t){return i===null?null:(i.point.applyMatrix4(e.matrixWorld),i.distance=i.point.distanceTo(t.ray.origin),i.object=e,i)}var ah=new Qt,oh=new Xi,Jb=new N,Zb=new Ue,$b=new N,xp=["getX","getY","getZ"],ch=class i extends Yu{static serialize(e,t={}){t={cloneBuffers:!0,...t};let n=e.geometry,s=e._roots,r=e._indirectBuffer,a=n.getIndex(),o={version:1,roots:null,index:null,indirectBuffer:null};return t.cloneBuffers?(o.roots=s.map(c=>c.slice()),o.index=a?a.array.slice():null,o.indirectBuffer=r?r.slice():null):(o.roots=s,o.index=a?a.array:null,o.indirectBuffer=r),o}static deserialize(e,t,n={}){n={setIndex:!0,indirect:!!e.indirectBuffer,...n};let{index:s,roots:r,indirectBuffer:a}=e;e.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(r));let o=new i(t,{...n,[oc]:!0});if(o._roots=r,o._indirectBuffer=a||null,n.setIndex){let l=t.getIndex();if(l===null){let u=new Ht(e.index,1,!1);t.setIndex(u)}else l.array!==s&&(l.array.set(s),l.needsUpdate=!0)}return o;function c(l){for(let u=0;u<l.length;u++){let h=l[u],f=new Uint32Array(h),d=new Uint16Array(h);for(let m=0,x=h.byteLength/32;m<x;m++){let p=8*m,g=2*p;gt(g,d)||(f[p+6]=f[p+6]/8-m)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}shiftTriangleOffsets(e){return super.shiftPrimitiveOffsets(e)}writePrimitiveBounds(e,t,n){let s=this.geometry,r=this._indirectBuffer,a=s.attributes.position,o=s.index?s.index.array:null,l=(r?r[e]:e)*3,u=l+0,h=l+1,f=l+2;o&&(u=o[u],h=o[h],f=o[f]);for(let d=0;d<3;d++){let m=a[xp[d]](u),x=a[xp[d]](h),p=a[xp[d]](f),g=m;x<g&&(g=x),p<g&&(g=p);let _=m;x>_&&(_=x),p>_&&(_=p),t[n+d]=g,t[n+d+3]=_}return t}computePrimitiveBounds(e,t,n){let s=this.geometry,r=this._indirectBuffer,a=s.attributes.position,o=s.index?s.index.array:null,c=a.normalized;if(e<0||t+e-n.offset>n.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let l=a.array,u=a.offset||0,h=3;a.isInterleavedBufferAttribute&&(h=a.data.stride);let f=["getX","getY","getZ"],d=n.offset;for(let m=e,x=e+t;m<x;m++){let g=(r?r[m]:m)*3,_=(m-d)*6,v=g+0,y=g+1,S=g+2;o&&(v=o[v],y=o[y],S=o[S]),c||(v=v*h+u,y=y*h+u,S=S*h+u);for(let M=0;M<3;M++){let b,w,R;c?(b=a[f[M]](v),w=a[f[M]](y),R=a[f[M]](S)):(b=l[v+M],w=l[y+M],R=l[S+M]);let T=b;w<T&&(T=w),R<T&&(T=R);let P=b;w>P&&(P=w),R>P&&(P=R);let L=(P-T)/2,D=M*2;n[_+D+0]=T+L,n[_+D+1]=L+(Math.abs(T)+L)*Ba}}return n}raycastObject3D(e,t,n=[]){let{material:s}=e;if(s===void 0)return;Zb.copy(e.matrixWorld).invert(),oh.copy(t.ray).applyMatrix4(Zb),$b.setFromMatrixScale(e.matrixWorld),Jb.copy(oh.direction).multiply($b);let r=Jb.length(),a=t.near/r,o=t.far/r;if(t.firstHitOnly===!0){let c=this.raycastFirst(oh,s,a,o);c=bp(c,e,t),c&&n.push(c)}else{let c=this.raycast(oh,s,a,o);for(let l=0,u=c.length;l<u;l++){let h=bp(c[l],e,t);h&&n.push(h)}}return n}refit(e=null){return(this.indirect?Wb:Fb)(this,e)}raycast(e,t=jn,n=0,s=1/0){let r=this._roots,a=[],o=this.indirect?qb:Bb;for(let c=0,l=r.length;c<l;c++)o(this,c,t,e,a,n,s);return a}raycastFirst(e,t=jn,n=0,s=1/0){let r=this._roots,a=null,o=this.indirect?Xb:zb;for(let c=0,l=r.length;c<l;c++){let u=o(this,c,t,e,n,s);u!=null&&(a==null||u.distance<a.distance)&&(a=u)}return a}intersectsGeometry(e,t){let n=!1,s=this._roots,r=this.indirect?Kb:Vb;for(let a=0,o=s.length;a<o&&(n=r(this,a,e,t),!n);a++);return n}shapecast(e){let t=Kn.getPrimitive(),n=super.shapecast({...e,intersectsPrimitive:e.intersectsTriangle,scratchPrimitive:t,iterate:this.indirect?Ub:Nb});return Kn.releasePrimitive(t),n}bvhcast(e,t,n){let{intersectsRanges:s,intersectsTriangles:r}=n,a=Kn.getPrimitive(),o=this.geometry.index,c=this.geometry.attributes.position,l=Kn.getPrimitive(),u=e.geometry.index,h=e.geometry.attributes.position;if(r){if(!(e instanceof i))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let f=(d,m,x,p,g,_,v,y)=>{for(let S=x,M=x+p;S<M;S++){let b=e.resolveTriangleIndex(S);Wt(l,b*3,u,h),l.a.applyMatrix4(t),l.b.applyMatrix4(t),l.c.applyMatrix4(t),l.needsUpdate=!0;for(let w=d,R=d+m;w<R;w++){let T=this.resolveTriangleIndex(w);if(Wt(a,T*3,o,c),a.needsUpdate=!0,r(a,l,T,b,g,_,v,y))return!0}}return!1};if(s){let d=s;s=function(m,x,p,g,_,v,y,S){return d(m,x,p,g,_,v,y,S)?!0:f(m,x,p,g,_,v,y,S)}}else s=f}return super.bvhcast(e,t,{intersectsRanges:s})}intersectsBox(e,t){return ah.set(e.min,e.max,t),ah.needsUpdate=!0,this.shapecast({intersectsBounds:n=>ah.intersectsBox(n),intersectsTriangle:n=>ah.intersectsTriangle(n)})}intersectsSphere(e){return this.shapecast({intersectsBounds:t=>e.intersectsBox(t),intersectsTriangle:t=>t.intersectsSphere(e)})}closestPointToGeometry(e,t,n={},s={},r=0,a=1/0){return(this.indirect?Yb:Hb)(this,e,t,n,s,r,a)}closestPointToPoint(e,t={},n=0,s=1/0){return Ab(this,e,t,n,s)}};var u3=parseInt("188")>=166,Qa={Mesh:Ct.prototype.raycast,Line:ji.prototype.raycast,LineSegments:Xs.prototype.raycast,LineLoop:js.prototype.raycast,Points:Ks.prototype.raycast,BatchedMesh:Po.prototype.raycast},Cn=new Ct,lh=[];function Qb(i,e){if(this.isBatchedMesh)lA.call(this,i,e);else{let{geometry:t}=this;if(t.boundsTree)t.boundsTree.raycastObject3D(this,i,e);else{let n;if(this instanceof Ct)n=Qa.Mesh;else if(this instanceof Xs)n=Qa.LineSegments;else if(this instanceof js)n=Qa.LineLoop;else if(this instanceof ji)n=Qa.Line;else if(this instanceof Ks)n=Qa.Points;else throw new Error("BVH: Fallback raycast function not found.");n.call(this,i,e)}}}function lA(i,e){if(this.boundsTrees){let t=this.boundsTrees,n=this._drawInfo||this._instanceInfo,s=this._drawRanges||this._geometryInfo,r=this.matrixWorld;Cn.material=this.material,Cn.geometry=this.geometry;let a=Cn.geometry.boundsTree,o=Cn.geometry.drawRange;Cn.geometry.boundingSphere===null&&(Cn.geometry.boundingSphere=new ln);for(let c=0,l=n.length;c<l;c++){if(!this.getVisibleAt(c))continue;let u=n[c].geometryIndex;if(Cn.geometry.boundsTree=t[u],this.getMatrixAt(c,Cn.matrixWorld).premultiply(r),!Cn.geometry.boundsTree){this.getBoundingBoxAt(u,Cn.geometry.boundingBox),this.getBoundingSphereAt(u,Cn.geometry.boundingSphere);let h=s[u];Cn.geometry.setDrawRange(h.start,h.count)}Cn.raycast(i,lh);for(let h=0,f=lh.length;h<f;h++){let d=lh[h];d.object=this,d.batchId=c,e.push(d)}lh.length=0}Cn.geometry.boundsTree=a,Cn.geometry.drawRange=o,Cn.material=null,Cn.geometry=null}else Qa.BatchedMesh.call(this,i,e)}function ex(i={}){let{type:e=ch}=i;return this.boundsTree=new e(this,i),this.boundsTree}function tx(){this.boundsTree=null}var eo=2,uh=class{constructor(e){this.p=e.attributes.position,this.n=e.attributes.normal,this.cm=e.attributes.cm,this.i=e.index.array,this.grid=new Map;let t=this.cm,n=1e9,s=1e9,r=-1e9,a=-1e9;for(let o=0;o<t.count;o++){let c=t.getX(o),l=t.getY(o);n=Math.min(n,c),r=Math.max(r,c),s=Math.min(s,l),a=Math.max(a,l)}this.box={x0:n,y0:s,x1:r,y1:a};for(let o=0;o<this.i.length;o+=3){let c=[0,1,2].map(u=>t.getX(this.i[o+u])),l=[0,1,2].map(u=>t.getY(this.i[o+u]));for(let u=Math.floor(Math.min(...c)/eo);u<=Math.floor(Math.max(...c)/eo);u++)for(let h=Math.floor(Math.min(...l)/eo);h<=Math.floor(Math.max(...l)/eo);h++){let f=u*4096+h,d=this.grid.get(f);d||this.grid.set(f,d=[]),d.push(o)}}}at(e,t,n,s){let r=this.cm,a=this.i;for(let o of this.grid.get(Math.floor(e/eo)*4096+Math.floor(t/eo))||[]){let c=a[o],l=a[o+1],u=a[o+2],h=r.getX(c),f=r.getY(c),d=r.getX(l)-h,m=r.getY(l)-f,x=r.getX(u)-h,p=r.getY(u)-f,g=d*p-x*m;if(!g)continue;let _=((e-h)*p-x*(t-f))/g,v=(d*(t-f)-(e-h)*m)/g;if(_<-.001||v<-.001||_+v>1.001)continue;let y=1-_-v,S=(M,b)=>b.set(M.getX(c)*y+M.getX(l)*_+M.getX(u)*v,M.getY(c)*y+M.getY(l)*_+M.getY(u)*v,M.getZ(c)*y+M.getZ(l)*_+M.getZ(u)*v);return S(this.p,n),s&&S(this.n,s).normalize(),!0}return!1}outline(){if(this.edges)return this.edges;let e=new Map,t=n=>Math.round(this.cm.getX(n)*200)+","+Math.round(this.cm.getY(n)*200);for(let n=0;n<this.i.length;n+=3)for(let s=0;s<3;s++){let r=this.i[n+s],a=this.i[n+(s+1)%3],o=t(r)<t(a)?t(r)+"|"+t(a):t(a)+"|"+t(r);e.has(o)?e.set(o,null):e.set(o,[r,a])}return this.edges=[...e.values()].filter(Boolean).map(([n,s])=>[this.cm.getX(n),this.cm.getY(n),this.cm.getX(s),this.cm.getY(s)])}rim(){if(this.lines)return this.lines;let e=(l,u)=>Math.round(l*200)+","+Math.round(u*200),t=new Map,n=new Set,s=this.outline(),r=[],a=[];s.forEach((l,u)=>{for(let h of[e(l[0],l[1]),e(l[2],l[3])])t.has(h)?t.get(h).push(u):t.set(h,[u])});for(let l=0;l<s.length;l++){if(n.has(l))continue;n.add(l);let u=s[l],h=[[u[0],u[1]],[u[2],u[3]]];for(;;){let[f,d]=h.at(-1),m=e(f,d),x=t.get(m).find(g=>!n.has(g));if(x===void 0)break;n.add(x);let p=s[x];h.push(e(p[0],p[1])===m?[p[2],p[3]]:[p[0],p[1]])}a.push(h)}let o=(l,u)=>Math.hypot(l[0]-u[0],l[1]-u[1]),c=l=>o(l[0],l.at(-1))<.01;for(;;){let l=a.filter(x=>!c(x)),u=null;for(let x of l)for(let p of l)if(x!==p)for(let[g,_]of[[0,x.at(-1)],[1,x[0]]])for(let[v,y]of[[0,p[0]],[1,p.at(-1)]]){let S=o(_,y);S<Math.min(2,o(x[0],x.at(-1)),o(p[0],p.at(-1)))&&S<(u?.d??1e9)&&(u={a:x,b:p,turnA:g,turnB:v,d:S})}if(!u)break;let{a:h,b:f,turnA:d,turnB:m}=u;d&&h.reverse(),m&&f.reverse(),h.push(...f),a.splice(a.indexOf(f),1)}for(let l of a){c(l)||l.push(l[0]);let u=l.map((y,S)=>S?Math.hypot(y[0]-l[S-1][0],y[1]-l[S-1][1]):0),h=u.reduce((y,S)=>y+S,0);if(h<12)continue;let f=Math.round(h/.25),d=[],m=1,x=0;for(let y=0;y<f;y++){let S=y*h/f;for(;m<l.length-1&&x+u[m]<S;)x+=u[m++];let M=u[m]?Math.min(1,(S-x)/u[m]):0;d.push([l[m-1][0]+(l[m][0]-l[m-1][0])*M,l[m-1][1]+(l[m][1]-l[m-1][1])*M])}let p=9,g=Array.from({length:p*2+1},(y,S)=>Math.exp(-(((S-p)/4.5)**2)/2)),_=g.reduce((y,S)=>y+S),v=d;for(let y=0;y<2;y++){let S=v;v=S.map((M,b)=>{let w=0,R=0;return g.forEach((T,P)=>{let L=S[(b+P-p+f)%f];w+=L[0]*T,R+=L[1]*T}),[w/_,R/_]})}r.push(v)}return this.lines=r}};function nx(i){i.computeBoundsTree=ex,i.disposeBoundsTree=tx,i.computeBoundsTree({indirect:!0})}Ct.prototype.raycast=Qb;var ix=()=>{let i=new Go;return i.firstHitOnly=!0,i},_p=()=>new N;var sx=20,bc=Math.PI/180,hh=new Map;function uA(i,e=null,t="/"){let n=i+(e?"+"+e.id+e.pose:"");if(!hh.has(n)){let s=e?{...Ns[i],model:e.cloth,normal:null,height:e.height,width:e.width}:Ns[i],r=new Du;r.setMeshoptDecoder(B0);let a=Promise.all([r.loadAsync(t+s.model),s.normal?new Is().loadAsync(t+s.normal):null,e?lb(e,r,t):[]]).then(([o,c,l])=>{c&&(c.flipY=!1,c.anisotropy=8);let u=[];return o.scene.updateMatrixWorld(!0),o.scene.traverse(h=>{if(h.isMesh){let f=h.geometry;f.applyMatrix4(h.matrixWorld),f.setAttribute("cm",f.attributes.uv1),f.setAttribute("shade",f.attributes.color),f.deleteAttribute("uv1"),f.deleteAttribute("color"),f.computeBoundingSphere(),u.push({name:h.name,geometry:f})}}),{id:i,key:n,person:e,body:l,config:s,pieces:u,normal:c,surfaces:Object.fromEntries(u.filter(h=>s.panels[h.name]).map(h=>[h.name,new uh(h.geometry)]))}});a.catch(()=>hh.delete(n)),hh.set(n,a)}return hh.get(n)}var rx=i=>{let e=new ws(i);return e.colorSpace=si,e.premultiplyAlpha=!0,e.minFilter=ni,e.magFilter=nn,e.anisotropy=8,e},yp=null,hA=()=>{if(!yp){let i=Vt(256),e=i.getContext("2d"),t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(0,"rgba(0,0,0,1)"),t.addColorStop(.35,"rgba(0,0,0,.55)"),t.addColorStop(.7,"rgba(0,0,0,.12)"),t.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=t,e.fillRect(0,0,256,256),yp=new ws(i)}return yp},fh=class{constructor(e,{pictures:t=()=>null,low:n=!1,onChange:s=()=>{}}={}){this.canvas=e,this.pictures=t,this.low=n,this.onChange=s;let r=this.renderer=new Pu({canvas:e,antialias:!0,alpha:!0,powerPreference:"high-performance"});r.toneMapping=Vo,r.outputColorSpace=Jt,r.shadowMap.enabled=!0,r.shadowMap.type=Mr,r.setClearColor(0,0),r.autoClear=!1,Kd.low=!!n,this.size=n?1024:2048,this.textures=new Map,this.materials=new Map,this.scene=new _r,this.camera=new fn(sx,1,.05,30),this.bodies=[new $n,new $n],this.bodies.forEach(o=>this.scene.add(o)),this.bodies[1].visible=!1;let a=this.key=new Sr(16777215,2);a.castShadow=!0,a.shadow.mapSize.set(n?1024:2048,n?1024:2048),Object.assign(a.shadow.camera,{left:-1.5,right:1.5,top:1.1,bottom:-1.1,near:.5,far:9}),a.shadow.bias=-4e-4,a.shadow.normalBias=.012,this.scene.add(a,a.target),this.floors=[0,1].map(()=>{let o=new Ct(new As(1,1),new qn({map:hA(),transparent:!0,opacity:.4,depthWrite:!1,toneMapped:!1}));return o.rotation.x=-Math.PI/2,this.scene.add(o),o}),this.pmrem=new Ca(r),this.view={yaw:0,pitch:0,zoom:1,x:0,y:0},this.width=this.height=1,this.lost=!1,this.ray=ix(),this.a=_p(),this.b=_p(),this.flat=null,this.onLost=o=>{o.preventDefault(),this.lost=!0,s("lost")},this.onBack=()=>{this.lost=!1,this.room=null;for(let o of this.textures.values())o.art.needsUpdate=o.fx.needsUpdate=!0;this.project&&this.sync(this.project),s("restored")},e.addEventListener("webglcontextlost",this.onLost),e.addEventListener("webglcontextrestored",this.onBack)}async setGarment(e,t=null){let n=await uA(e,t);if(!(this.model===n||this.gone)){for(let s of this.bodies)s.clear();for(let s of this.materials.values())s.dispose();for(let s of this.textures.values())s.art.dispose(),s.fx.dispose();this.materials.clear(),this.textures.clear(),this.model=n,this.flat=null,this.flats&&(this.flats=null);for(let s of n.pieces){let r=V0({normalMap:n.normal,simple:this.low});r.userData.u.uWorn.value=t?1:0,this.materials.set(s.name,r);for(let a of this.bodies){let o=new Ct(s.geometry,r);o.name=s.name,o.castShadow=o.receiveShadow=!0,a.add(o)}}for(let s of n.body)for(let r of this.bodies){let a=new Ct(s.geometry,s.material);a.name=s.name,a.quaternion.copy(s.turn),a.castShadow=a.receiveShadow=!0,r.add(a)}Object.assign(this.key.shadow.camera,t?{top:1.35,bottom:-1.35}:{top:1.1,bottom:-1.1}),this.key.shadow.camera.updateProjectionMatrix(),this.renderer.shadowMap.needsUpdate=!0}}resize(e,t,n=1){this.width=Math.max(1,e),this.height=Math.max(1,t),this.ratio=n,this.renderer.setPixelRatio(n),this.renderer.setSize(this.width,this.height,!1)}sync(e,{colorway:t=jp(e),size:n=this.size}={}){if(this.project=e,this.colorway=t,!this.model||this.model.id!==e.garment||this.model.person!==ab(e))return 0;let s=this.model.config,r=Xp(e,t).filter(l=>l.visible&&l.opacity>0),a=0;cb(this.model.body,t,Fa);for(let[l,u]of this.materials){let h=Fa(l),f=s.cloths?.[l]==="metal",d=f?"polyester":s.cloths?.[l]||(s.ribs.includes(h)?"rib":h==="cords"?"cotton":t.fabric),m=[t.colors[h],d,t.finish,t.finishAmount].join();u.userData.key!==m&&(u.userData.key=m,H0(u,{color:t.colors[h],fabric:d,finish:t.finish,amount:t.finishAmount,simple:this.low,metal:f}))}for(let l in s.panels){let u=r.filter(v=>v.panel===l),h=this.materials.get(l),f=h.userData.u,d=t.colors[Fa(l)],m=u.length?JSON.stringify([u,u.some(v=>v.blend!=="normal")?d:0,n,u.map(v=>v.design?this.pictures.stamp?.(v.design):0)]):"";if(h.userData.art===m)continue;h.userData.art=m;let x=u.length&&tb(u,this.model.surfaces[l].box,n);if(!x){f.uHasArt.value=0;continue}let p=this.textures.get(l);p&&p.art.image.width!==n&&(p.art.dispose(),p.fx.dispose(),p=null),p||(p={art:rx(Vt(n)),fx:rx(Vt(n))},this.textures.set(l,p),f.uArt.value=p.art,f.uFx.value=p.fx);let g=nb(p.art.image,p.fx.image,u,x,d,this.pictures);g&&(a+=g,h.userData.art=null),p.art.needsUpdate=p.fx.needsUpdate=!0;let _=n/x.ppcm;f.uRegion.value.set(x.x0,x.y1-_,1/_,1/_),f.uHasArt.value=1}let o=this.materials.get("frontStitch")?.userData.u,c=this.materials.get("front")?.userData.u;if(o&&c){for(let l of["uArt","uFx","uHasArt"])o[l].value=c[l].value;o.uRegion.value.copy(c.uRegion.value)}return this.light(e.scene.light),this.place(e.scene),a}light(e){let t=[e.preset,e.ambient,e.fill,e.rim,e.temp].join();if(this.room!==t){this.room=t;let a=ub(e.preset,e),o=this.envMap;this.envMap=this.pmrem.fromScene(a,.02),hb(a),this.scene.environment=this.envMap.texture,o?.dispose()}let n=Yd[e.preset],s=(e.angle+e.turn)*bc,r=Math.min(88,e.height)*bc;this.scene.environmentRotation=new Li(0,e.turn*bc,0),this.scene.environmentIntensity=.85*Math.min(1.6,.6+.4*e.intensity),this.key.color=Ua(new Ne(n.key[0]),e.temp),this.key.intensity=n.key[1]*e.intensity,n.front?this.key.position.set(Math.sin(e.turn*bc)*.4,.5,4):this.key.position.set(Math.sin(s)*Math.cos(r)*4,Math.sin(r)*4,Math.cos(s)*Math.cos(r)*4),this.key.shadow.radius=1+e.softness*9,this.key.shadow.intensity=Math.min(1,.35+e.shadow*.65),this.floors.forEach(a=>a.material.opacity=e.shadow*.75),this.renderer.toneMappingExposure=e.exposure,ob(this.model.body,n,e,Ua);for(let a of this.materials.values())a.userData.u.uFlash.value=n.flash||.04}place(e){let t=this.model.config,n=e.mode==="pair",s=e.pair,r=s.layout==="row",a=(r?t.width:t.height)*(1+s.gap)*s.scale;this.pair=n,this.bodies.forEach((l,u)=>{l.visible=n||!u;let h=n?s.scale:1,f=n?u?.5:-.5:0;l.scale.setScalar(h),l.position.set(r?f*a:0,r?0:-f*a,0),l.userData.turn=n&&u===1!==s.flip?Math.PI:0;let d=this.floors[u];d.visible=l.visible,d.scale.set(t.width*1.25*h,.62*h,1),d.position.set(l.position.x,l.position.y+(this.model.person?this.model.person.floor:t.floor??-t.height/2-.1/h)*h,0),this.model.person?d.scale.set(1.25*h,.6*h,1):t.deep&&d.scale.set(t.width*1.25*h,t.deep*1.25*h,1)}),this.across=n?r?a+t.width*s.scale:t.width*s.scale:t.width,this.tall=n?r?t.height*s.scale:a+t.height*s.scale:t.height;let o=this.key.shadow.camera,c=t.deep?Math.max(this.across,this.tall,t.deep)/1.7:1;this.fine!==c&&(this.fine=c,Object.assign(o,{left:-1.5*c,right:1.5*c,top:1.1*c,bottom:-1.1*c}),o.updateProjectionMatrix())}aim(e=this.view,t=this.width/this.height,n=1.24){let s=this.camera,r=Math.max(this.tall,this.across/t)*n,a=r/2/Math.tan(sx*bc/2),o=e.y+(this.model?.person&&!this.pair?this.model.person.middle:0);return s.aspect=t,s.zoom=e.zoom,s.near=Math.max(.05,a-2.5),s.far=a+16,s.position.set(e.x,o+Math.sin(e.pitch)*a,Math.cos(e.pitch)*a),s.lookAt(e.x,o,0),s.updateProjectionMatrix(),s.updateMatrixWorld(),this.bodies.forEach(c=>{c.rotation.y=e.yaw+(c.userData.turn||0),c.updateMatrixWorld(!0)}),a}draw(e={x:0,y:0,w:this.width,h:this.height},t=this.view){if(this.lost||!this.model)return;let n=this.renderer;this.area=e,this.aim(t,e.w/e.h),n.setScissorTest(!0),n.setViewport(e.x,this.height-e.y-e.h,e.w,e.h),n.setScissor(e.x,this.height-e.y-e.h,e.w,e.h),n.clear(),n.render(this.scene,this.camera),n.setScissorTest(!1)}ndc(e,t){let n=this.area||{x:0,y:0,w:this.width,h:this.height};return new Ge((e-n.x)/n.w*2-1,1-(t-n.y)/n.h*2)}pick(e,t,n){if(!this.model)return null;if(!this.model.ready){this.model.ready=!0;for(let b of this.model.pieces)nx(b.geometry)}this.ray.setFromCamera(this.ndc(e,t),this.camera);let s=null;if(this.bodies.forEach((b,w)=>{if(b.visible)for(let R of b.children){let T=this.ray.intersectObject(R,!1)[0];T&&(!s||T.distance<s.h.distance)&&(s={h:T,body:w,name:R.name})}}),!s||!this.model.config.panels[s.name]||n&&s.name!==n)return s?{part:Fa(s.name),body:s.body}:null;let{a:r,b:a,c:o}=s.h.face,c=s.h.object.geometry.attributes.cm,l=s.h.object.geometry.attributes.position,u=s.h.object.worldToLocal(s.h.point.clone()),h=new N().fromBufferAttribute(l,r),f=new N().fromBufferAttribute(l,a).sub(h),d=new N().fromBufferAttribute(l,o).sub(h),m=u.sub(h),x=f.dot(f),p=f.dot(d),g=d.dot(d),_=m.dot(f),v=m.dot(d),y=x*g-p*p||1e-12,S=(g*_-p*v)/y,M=(x*v-p*_)/y;return{panel:s.name,part:Fa(s.name),body:s.body,x:c.getX(r)*(1-S-M)+c.getX(a)*S+c.getX(o)*M,y:c.getY(r)*(1-S-M)+c.getY(a)*S+c.getY(o)*M}}toPage(e,t,n,s){let r=this.model?.surfaces[e];if(!r||!r.at(t,n,this.a,this.b))return null;let a=null;for(let o of s===void 0?[0,1]:[s]){let c=this.bodies[o];if(!c.visible)continue;let l=this.a.clone().applyMatrix4(c.matrixWorld),u=this.b.clone().transformDirection(c.matrixWorld),h=u.dot(this.camera.position.clone().sub(l).normalize()),f=l.project(this.camera),d=this.area,m={x:d.x+(f.x+1)/2*d.w,y:d.y+(1-f.y)/2*d.h,facing:h,body:o};(!a||h>a.facing)&&(a=m)}return a}async render({width:e,height:t,view:n=this.view,shadow:s=!0,step:r=async()=>{},samples:a=2}){let o=this.renderer,c=Math.min(2048,o.capabilities.maxTextureSize),l=Vt(e,t),u=l.getContext("2d"),h={w:this.width,h:this.height,ratio:this.ratio,area:this.area},f=e*t*a*a>9e7?1:a,d=Math.floor(c/f),m=this.floors.map(x=>x.visible);s||this.floors.forEach(x=>x.visible=!1),this.busy=!0;try{u.imageSmoothingQuality="high";let x=Math.ceil(e/d)*Math.ceil(t/d),p=0;for(let g=0;g<t;g+=d)for(let _=0;_<e;_+=d){let v=Math.min(d,e-_),y=Math.min(d,t-g);o.setPixelRatio(1),o.setSize(v*f,y*f,!1),o.setViewport(0,0,v*f,y*f),this.aim(n,e/t),this.camera.setViewOffset(e,t,_,g,v,y),o.clear(),o.render(this.scene,this.camera),u.drawImage(o.domElement,0,0,v*f,y*f,_,g,v,y),this.camera.clearViewOffset(),await r(++p/x)}}finally{this.camera.clearViewOffset(),this.floors.forEach((x,p)=>x.visible=m[p]),o.setPixelRatio(h.ratio||1),o.setSize(h.w,h.h,!1),this.area=h.area,this.busy=!1}return l}dispose(){this.gone=!0,this.canvas.removeEventListener("webglcontextlost",this.onLost),this.canvas.removeEventListener("webglcontextrestored",this.onBack);for(let e of this.materials.values())e.dispose();for(let e of this.textures.values())e.art.dispose(),e.fx.dispose();this.envMap?.dispose(),this.pmrem.dispose(),this.floors.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),this.key.shadow.map?.dispose(),this.renderer.dispose()}};function ax(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}var ox=(i,e,t)=>i>e/t?{w:e,h:e/i}:{w:t*i,h:t};var dh={gothic:["/mockup-art-gothic.webp",1356,1700],tokyo:["/mockup-art-tokyo.webp",1347,1700],racing:["/mockup-art-racing.webp",1692,1667],desert:["/mockup-art-desert.webp",1396,1472]};async function B3(i,{garment:e="tee",color:t="#1b1b1d",art:n="gothic"}={}){if(!ax())return null;let s=document.createElement("canvas");s.setAttribute("role","img"),s.setAttribute("aria-label","3D garment with sample artwork. Drag to turn it.");let r=!0,a=!1,o=0,c=!0,l=null,u=0,h=null,f=matchMedia("(prefers-reduced-motion: reduce)").matches,d=new Nc(()=>v()),m=new fh(s,{pictures:d.get,low:innerWidth<700,onChange:()=>{r=!0}}),x={yaw:-.35,pitch:.04,zoom:1.08,x:0,y:0},p={garment:e,color:t,art:n,own:null},g,_=()=>{let R=g=qp({garment:p.garment,color:p.color}),T=p.art==="own"?p.own:dh[p.art]&&{name:"Sample",type:"image/webp",src:dh[p.art][0],w:dh[p.art][1],h:dh[p.art][2],size:0,alpha:!0};if(T){let P=p.art==="own"?p.ownId:hs();R.art[P]=T;for(let L of["front","back"]){let D=Ns[p.garment].places.find(z=>z.id==="full-"+L),O=ox(T.w/T.h,D.w,D.h);R.layers.push({id:hs(),type:"art",art:P,panel:L,name:"Artwork",x:D.x,y:D.y,...O,r:0,ratio:!0,flipX:!1,flipY:!1,opacity:1,blend:"normal",visible:!0,locked:!1,group:null,tint:null,effect:{type:"screen",amount:.5,crack:0,fade:0,wear:0,grain:0,depth:.5,density:.5,angle:35,gloss:.3,metal:"silver",texture:.5}})}}R.scene.light.preset="soft",d.info=R.art},v=()=>{!a&&m.model&&(m.sync(g),r=!0)},y=()=>{let R=i.getBoundingClientRect();R.width&&(m.resize(R.width,R.height,Math.min(2,devicePixelRatio||1)),r=!0)};if(_(),await m.setGarment(e),await d.all(Object.keys(g.art)),!i.isConnected)return m.dispose(),null;i.append(s);let S=new ResizeObserver(y),M=new IntersectionObserver(R=>{c=R.at(-1).isIntersecting});S.observe(i),M.observe(i),y(),v(),s.onpointerdown=R=>{l=[R.clientX,R.clientY],h=null,s.setPointerCapture(R.pointerId)},s.onpointermove=R=>{l&&(x.yaw+=(R.clientX-l[0])*.009,R.pointerType==="mouse"&&(x.pitch=Math.min(.6,Math.max(-.4,x.pitch+(R.clientY-l[1])*.004))),l=[R.clientX,R.clientY],u=performance.now()+3500,r=!0)},s.onpointerup=s.onpointercancel=()=>{l=null};let b=R=>{if(a)return;if(!i.isConnected)return w.dispose();requestAnimationFrame(b);let T=Math.min(.05,(R-o)/1e3);if(o=R,!(!c||document.hidden)){if(h!==null){let P=h-x.yaw;x.yaw=f||Math.abs(P)<.005?h:x.yaw+P*Math.min(1,T*7),x.yaw===h&&(h=null),u=R+3500,r=!0}else!f&&!l&&R>u&&(x.yaw+=T*.32,r=!0);r&&(r=!1,m.draw(void 0,x))}},w={color(R){p.color=R,_(),v()},art(R){p.art=R,_(),v()},async garment(R){p.garment=R,_(),await m.setGarment(R),v()},side(R){let T=R==="back"?Math.PI:0,P=Math.round((x.yaw-T)/(Math.PI*2));h=T+P*Math.PI*2,x.pitch=.04},async own(R){let{info:T,blob:P}=await bm(R);return p.ownId=await d.keep(P),p.own=T,p.art="own",_(),v(),w.side("front"),T},dispose(){a||(a=!0,S.disconnect(),M.disconnect(),m.dispose(),s.remove())}};return requestAnimationFrame(b),w}export{B3 as mount};
/*! Bundled license information:

dompurify/dist/purify.es.mjs:
  (*! @license DOMPurify 3.5.2 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.2/LICENSE *)
  (*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE *)

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
