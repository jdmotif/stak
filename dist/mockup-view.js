var bo=i=>i&&typeof i=="object"&&!Array.isArray(i)?i:{},go=(i,e,t,n)=>typeof i=="number"&&Number.isFinite(i)?Math.min(t,Math.max(e,i)):n,Qp=(i,e,t="")=>typeof i=="string"?i.replace(/[\u0000-\u001f\u007f]/g,"").slice(0,e):t,br=(i,e,t,n,s,r,a,o,c,l,u=!0)=>({name:i,about:e,spec:{ppi:t,line:n,gap:s,colors:r,w:a,h:o,soft:c,blends:l,clear:u}}),Jp={dtf:br("DTF","Printed on film with a layer of glue, then pressed on",300,.4,.4,0,40,50,!1,!0),dtg:br("DTG","Ink printed straight into the cloth",300,.3,.3,0,35,45,!0,!0),screen:br("Screen printing","One screen for every ink",300,.4,.5,6,35,45,!1,!1),embroidery:br("Embroidery","Stitched with thread",300,1,1,12,30,30,!1,!1),sublimation:br("Sublimation","Dye that turns into the fibers of light polyester",200,.3,.3,0,100,140,!0,!0,!1),transfer:br("Heat transfer","A printed sheet that is pressed on",300,.5,.5,0,28,40,!1,!0),vinyl:br("Vinyl cutting","Shapes cut out of colored film",300,1,1,3,30,45,!1,!1)},qx={ppi:[30,1200],line:[0,20],gap:[0,20],colors:[0,40],w:[1,300],h:[1,300]};function em(i){let e=bo(i),t=Object.hasOwn(Jp,e.method)?e.method:"dtf",n=bo(e.spec),s={};for(let[r,a]of Object.entries(Jp[t].spec))s[r]=typeof a=="boolean"?typeof n[r]=="boolean"?n[r]:a:go(n[r],...qx[r],a);return s.colors=Math.round(s.colors),{method:t,name:Qp(e.name,40).trim(),spec:s}}var Xx=12,Zp=(i,e)=>typeof i=="string"&&/^#[\da-f]{6}$/i.test(i)?i.toLowerCase():e,$p=[22.5,52.5,82.5,7.5,37.5,67.5];function tm(i){let e=bo(i),t=new Set,n=[];for(let r of(Array.isArray(e.inks)?e.inks:[]).slice(0,Xx).map(bo)){let a=Zp(r.color,null);!a||t.has(a)||(t.add(a),n.push({color:a,name:Qp(r.name,40).trim(),on:r.on!==!1,angle:go(r.angle,0,180,$p[n.length%$p.length])}))}if(!n.length)return null;let s=bo(e.base);return{inks:n,way:e.way==="dots"?"dots":"solid",lpi:go(e.lpi,10,85,45),spread:go(e.spread,0,2,0),marks:e.marks!==!1,base:{on:!!s.on,color:Zp(s.color,"#ffffff"),choke:go(s.choke,0,3,.3),dark:s.dark!==!1}}}var ye=(i,e,t,n=0)=>({name:i,t:"num",min:n,max:t,start:e,unit:"px"}),ue=(i,e,t=0,n=1)=>({name:i,t:"num",min:t,max:n,start:e,unit:"%"}),Ht=(i,e,t=-180,n=180)=>({name:i,t:"num",min:t,max:n,start:e,unit:"\xB0"}),xo=(i,e,t,n)=>({name:i,t:"num",min:t,max:n,start:e,unit:"",whole:!0}),qt=(i,e=!1)=>({name:i,t:"flag",start:e}),en=(i,e)=>({name:i,t:"color",start:e}),zc=(i,e)=>({name:i,t:"ink",start:e}),jx=(i,e)=>({name:i,t:"stops",start:e}),Rn=(i,e,t=Object.keys(e)[0])=>({name:i,t:"pick",options:e,start:t}),xn={name:"Shuffle",t:"seed",min:0,max:9999,start:1,whole:!0},_o="#1d1d1f",Gc="#f5f5f7",ki={ink:en("Ink color",_o),paper:qt("Paper behind it"),ground:en("Paper color",Gc)};var Kx={dark:"Dark parts",light:"Light parts",clear:"Transparency"},Yx={stripes:"Stripes",checker:"Checker",dots:"Dots",grid:"Grid",zigzag:"Zigzag",scales:"Scales",weave:"Weave",houndstooth:"Houndstooth",camo:"Camouflage",carbon:"Carbon",crackle:"Crackle",grain:"Grain"},kh={fade:{name:"Vintage fade",group:"wear",set:{amount:ue("Fading",.5),warmth:ue("Warmth",.25,-1),lift:ue("Lift the blacks",.35)}},worn:{name:"Worn ink",group:"wear",set:{amount:ue("Wear",.35),size:ye("Size",700,3e3,20),soft:ue("Softness",.15),fine:ue("Fine detail",.45),seed:xn}},cracks:{name:"Cracked ink",group:"wear",set:{amount:ue("Cracks",.4),size:ye("Size",1100,4e3,60),patchy:ue("Patches",.5),seed:xn}},edges:{name:"Distressed edges",group:"wear",grow:0,set:{depth:ye("Depth",36,300,1),size:ye("Roughness size",90,800,4),amount:ue("Roughness",.8),seed:xn}},washed:{name:"Washed print",group:"wear",set:{amount:ue("Washing",.45),size:ye("Size",420,2e3,20),fade:ue("Fading",.3),seed:xn}},weather:{name:"Weathered texture",group:"wear",set:{amount:ue("Weather",.45),size:ye("Size",900,4e3,60),angle:Ht("Direction",78),streak:ue("Streaks",.6),seed:xn}},erode:{name:"Ink erosion",group:"wear",set:{depth:ye("Eaten away",18,120),rough:ue("Roughness",.6),holes:ue("Pinholes",.25),size:ye("Grain size",40,400,4),seed:xn}},grain:{name:"Vintage grain",group:"wear",set:{amount:ue("Grain",.35),size:ye("Size",5,60,1),mono:qt("One color",!0),cut:qt("Cut into the ink"),seed:xn}},paper:{name:"Paper transfer",group:"wear",set:{amount:ue("Missing ink",.35),size:ye("Fiber size",240,1500,20),crease:ue("Creases",.4),seed:xn}},oldcopy:{name:"Aged photocopy",group:"wear",set:{level:ue("Darkness",.5),noise:ue("Dirt",.4),streak:ue("Streaks",.3),size:ye("Dirt size",10,80,1),...ki,seed:xn}},halftone:{name:"Halftone",group:"print",set:{size:ye("Dot size",54,300,3),angle:Ht("Angle",45,-90,90),shape:Rn("Dots",{round:"Round",square:"Square",diamond:"Diamond",oval:"Oval",line:"Lines",cross:"Cross"}),of:Rn("Ink goes on",Kx),contrast:ue("Contrast",.25,-1),light:ue("Lightness",0,-1),own:qt("Keep the colors"),...ki}},colorhalf:{name:"Color halftone",group:"print",set:{size:ye("Dot size",36,300,3),angle:Ht("Turn",0,-90,90),contrast:ue("Contrast",.1,-1),strength:ue("Ink strength",.9),paper:qt("Paper behind it"),ground:en("Paper color","#ffffff")}},hatch:{name:"Crosshatch",group:"print",set:{size:ye("Line distance",34,240,4),angle:Ht("Angle",45,-90,90),levels:xo("Directions",3,1,4),contrast:ue("Contrast",.2,-1),light:ue("Lightness",0,-1),wobble:ue("Hand-drawn",.35),own:qt("Keep the colors"),...ki}},stipple:{name:"Stipple",group:"print",set:{size:ye("Dot distance",20,160,4),dot:ue("Dot size",.55,.1,1),contrast:ue("Contrast",.25,-1),light:ue("Lightness",0,-1),own:qt("Keep the colors"),...ki,seed:xn}},dither:{name:"Dither",group:"print",set:{size:ye("Pixel size",12,120,1),way:Rn("Pattern",{spread:"Diffusion",cross:"Ordered",noise:"Random"}),contrast:ue("Contrast",.1,-1),light:ue("Lightness",0,-1),own:qt("Keep the colors"),steps:xo("Steps per color",2,2,6),...ki}},bitmap:{name:"Bitmap",group:"print",set:{level:ue("Threshold",.5),smooth:ye("Smoothing",4,60),invert:qt("Swap light and dark"),...ki}},bleed:{name:"Ink bleed",group:"print",grow:"spread",set:{spread:ye("Spread",14,120),rough:ue("Roughness",.35),pool:ue("Darker rim",.25),size:ye("Grain size",60,400,4),seed:xn}},screen:{name:"Screen-print texture",group:"print",set:{mesh:ye("Mesh size",9,60,3),amount:ue("Mesh",.3),uneven:ue("Uneven ink",.3),holes:ue("Pinholes",.15),seed:xn}},chrome:{name:"Chrome",group:"digital",set:{look:Rn("Finish",{mirror:"Mirror",dark:"Dark",sky:"Blue sky",liquid:"Liquid",gold:"Gold",rose:"Rose"}),depth:ye("Edge size",90,600,4),shine:ue("Contrast",.6),bands:ue("Reflections",.5),wave:ue("Ripples",.25),angle:Ht("Light from",-90),seed:xn}},metal:{name:"Metallic",group:"digital",set:{metal:Rn("Metal",{silver:"Silver",gold:"Gold",copper:"Copper",steel:"Dark steel"}),brush:ue("Brushed",.4),angle:Ht("Direction",0,-90,90),shine:ue("Shine",.55),size:ye("Shine size",1600,6e3,100),seed:xn}},holo:{name:"Holographic",group:"digital",set:{amount:ue("Strength",.85),size:ye("Size",1500,6e3,60),angle:Ht("Direction",35),fold:ue("Folds",.35),soft:ue("Pastel",.55),seed:xn}},split:{name:"RGB separation",group:"digital",grow:"by",set:{by:ye("Distance",70,400),angle:Ht("Direction",0)}},fringe:{name:"Chromatic aberration",group:"digital",grow:"by",set:{by:ye("Strength",60,300)}},glitch:{name:"Glitch",group:"digital",grow:"by",set:{by:ye("Shift",160,900),size:ye("Slice height",110,900,4),amount:ue("How often",.45),split:ye("Color split",24,200),seed:xn}},pixels:{name:"Pixelation",group:"digital",set:{size:ye("Pixel size",60,500,2),shape:Rn("Shape",{square:"Square",round:"Round",brick:"Bricks"}),gap:ue("Gap",0,0,.6)}},scan:{name:"Scanlines",group:"digital",set:{size:ye("Line distance",24,200,2),width:ue("Line width",.45,.05,.95),amount:ue("Strength",.55),angle:Ht("Angle",0,-90,90),cut:qt("Cut through")}},blocks:{name:"Digital distortion",group:"digital",grow:"by",set:{by:ye("Shift",140,900),size:ye("Block size",260,1500,10),amount:ue("How many",.4),seed:xn}},lens:{name:"Lens distortion",group:"digital",set:{amount:ue("Bulge",.4,-1)}},trails:{name:"Motion trails",group:"digital",grow:"by",set:{by:ye("Length",420,3e3),angle:Ht("Direction",0),count:xo("Copies",12,2,60),fade:ue("Fading",.8),behind:qt("Behind the artwork",!0)}},thermal:{name:"Thermal mapping",group:"digital",set:{turn:ue("Shift",0,-1),smooth:ye("Smoothing",12,200),flip:qt("Swap hot and cold")}},cutout:{name:"Cutout",group:"drawn",set:{levels:xo("Tones",4,2,10),smooth:ye("Smoothing",18,150),color:ue("Color strength",1,0,2)}},outline:{name:"Ink outline",group:"drawn",set:{width:ye("Line width",12,100,1),detail:ue("Detail",.55),only:qt("Lines only"),ink:en("Ink color",_o)}},engrave:{name:"Engraving",group:"drawn",set:{size:ye("Line distance",26,200,4),angle:Ht("Angle",20,-90,90),flow:ue("Follow the shape",.5),contrast:ue("Contrast",.2,-1),light:ue("Lightness",0,-1),own:qt("Keep the colors"),...ki}},woodcut:{name:"Woodcut",group:"drawn",set:{size:ye("Cut distance",52,300,6),angle:Ht("Angle",-20,-90,90),rough:ue("Rough hand",.55),contrast:ue("Contrast",.45,-1),light:ue("Lightness",0,-1),own:qt("Keep the colors"),...ki,seed:xn}},comic:{name:"Comic print",group:"drawn",set:{size:ye("Dot size",38,240,4),levels:xo("Tones",3,2,8),width:ye("Line width",12,80),color:ue("Color strength",1.3,0,2)}},photocopy:{name:"Photocopy",group:"drawn",set:{detail:ye("Detail",26,200,2),level:ue("Darkness",.5),noise:ue("Toner grain",.2),...ki}},silhouette:{name:"High-contrast silhouette",group:"drawn",set:{ink:zc("Color",_o),smooth:ye("Smoothing",0,100)}},duotone:{name:"Duotone",group:"drawn",set:{dark:en("Dark parts","#10204a"),light:en("Light parts","#f3e2c7"),contrast:ue("Contrast",.2,-1)}},stencil:{name:"Stencil",group:"drawn",set:{level:ue("Threshold",.5),smooth:ye("Smoothing",16,120),bridge:ye("Bridge width",0,200),every:ye("Bridge distance",700,3e3,40),angle:Ht("Bridge angle",90,-90,90),invert:qt("Swap light and dark"),...ki}},poster:{name:"Poster art",group:"drawn",set:{stops:jx("Inks",[[0,"#1d1d1f",1],[.35,"#0d3b8c",1],[.65,"#007aff",1],[1,"#f3e2c7",1]]),smooth:ye("Smoothing",12,150),grain:ue("Grain between inks",.15)}},trace:{name:"Edge detection",group:"drawn",set:{width:ye("Line width",8,60,1),gain:ue("Strength",.5),own:qt("Keep the colors"),...ki}},soften:{name:"Soft blur",group:"focus",grow:i=>i.size*1.6,set:{size:ye("Blur",60,900)}},motion:{name:"Motion blur",group:"focus",grow:i=>i.by*(i.side==="both"?.5:1),set:{by:ye("Length",300,2400,1),angle:Ht("Direction",0),side:Rn("Goes to",{both:"Both sides",one:"One side"}),keep:qt("Sharp artwork on top")}},zoomblur:{name:"Zoom blur",group:"focus",grow:"by",set:{by:ye("Length at the edge",420,2400,1),x:ue("Middle, across",.5),y:ue("Middle, down",.5),keep:qt("Sharp artwork on top")}},spinblur:{name:"Spin blur",group:"focus",grow:i=>i.by*.5,set:{by:ye("Length at the edge",420,2400,1),x:ue("Middle, across",.5),y:ue("Middle, down",.5),keep:qt("Sharp artwork on top")}},lensblur:{name:"Lens blur",group:"focus",grow:"size",set:{size:ye("Size of the spots",50,300,1),light:ue("Bright spots",.5),turn:Ht("Turn",0,-60,60)}},sharpen:{name:"Sharpen",group:"focus",set:{amount:ue("Strength",.8,0,3),size:ye("Size",6,60,1),least:ue("Leave soft parts alone",.05)}},pure:{name:"Clean edges",group:"focus",set:{way:Rn("Soft edges get",{near:"The colors next to them",mix:"Their color without the old background"}),from:en("Old background","#ffffff"),size:ye("Reach",10,80,1)}},clarity:{name:"Clarity",group:"focus",set:{amount:ue("Strength",.5,-1),size:ye("Size",130,600,10)}},calm:{name:"Reduce noise",group:"focus",set:{size:ye("Size",14,80,1),amount:ue("Strength",.5),color:ue("Color spots",.7)}},bloom:{name:"Glow in light parts",group:"focus",set:{amount:ue("Strength",.6,0,2),level:ue("Starts at",.6),size:ye("Size",120,900,1),tint:en("Color","#ffffff")}},vignette:{name:"Vignette",group:"focus",set:{amount:ue("Strength",.6,-1),size:ue("Size",.7,.1,1.5),soft:ue("Softness",.6,.02),color:en("Color","#000000")}},relief:{name:"Relief",group:"focus",set:{size:ye("Height",16,120,1),angle:Ht("Light from",-135),amount:ue("Strength",.6,0,2),own:qt("Keep the colors")}},recolor:{name:"Replace color",group:"color",set:{from:en("This color","#d8352a"),to:en("Becomes","#007aff"),reach:ue("Tolerance",.2,.01),soft:ue("Soft edge",.35),shade:qt("Keep light and shadow",!0)}},reduce:{name:"Reduce colors",group:"color",set:{colors:{name:"Colors",t:"colors",start:["#1d1d1f","#f5f5f7","#007aff","#d8352a"]},smooth:ye("Smoothing",6,100),mix:ue("Dots between colors",0)}},wave:{name:"Wave",group:"bend",grow:"by",set:{by:ye("Height",60,600),size:ye("Length",900,4e3,20),angle:Ht("Direction",0),shift:Ht("Start",0),shape:Rn("Form",{round:"Round",sharp:"Zigzag",step:"Steps"})}},ripple:{name:"Ripple",group:"bend",grow:"by",set:{by:ye("Height",40,400),size:ye("Length",320,2e3,20),x:ue("Middle, across",.5),y:ue("Middle, down",.5)}},twirl:{name:"Twirl",group:"bend",set:{turn:Ht("Turn",140,-720,720),reach:ue("Reach",.9,.05,1.5),x:ue("Middle, across",.5),y:ue("Middle, down",.5)}},pinch:{name:"Pinch",group:"bend",set:{amount:ue("Pull in",.5,-1),reach:ue("Reach",.9,.05,1.5),x:ue("Middle, across",.5),y:ue("Middle, down",.5)}},displace:{name:"Displacement",group:"bend",grow:"by",set:{by:ye("Strength",70,600),size:ye("Size",500,3e3,10),rough:ue("Roughness",.3),seed:xn}},smear:{name:"Pixel stretch",group:"bend",grow:"by",set:{by:ye("Length",900,4e3),at:ue("Starts at",.5),angle:Ht("Direction",0),fade:ue("Fading",.2)}},shadow:{name:"Drop shadow",group:"style",style:"under",grow:i=>i.by+i.spread+i.blur*1.6,set:{color:en("Color","#000000"),angle:Ht("Falls to",45),by:ye("Distance",50,1e3),spread:ye("Spread",0,300),blur:ye("Blur",50,600)},opacity:.6},inshadow:{name:"Inner shadow",group:"style",style:"over",set:{color:en("Color","#000000"),angle:Ht("Falls to",45),by:ye("Distance",30,500),spread:ye("Spread",0,200),blur:ye("Blur",40,400)},opacity:.6},glow:{name:"Outer glow",group:"style",style:"under",grow:i=>i.spread+i.blur*1.6,set:{color:en("Color","#5aa9ff"),spread:ye("Spread",10,300),blur:ye("Blur",110,800)},opacity:.9},inglow:{name:"Inner glow",group:"style",style:"over",set:{color:en("Color","#ffffff"),from:Rn("Starts at",{edge:"The edge",middle:"The middle"}),spread:ye("Spread",0,200),blur:ye("Blur",80,600)},opacity:.7},stroke:{name:"Stroke",group:"style",style:"line",grow:i=>i.side==="inside"?0:i.width+2,set:{width:ye("Width",36,400,1),side:Rn("Side",{outside:"Outside",center:"Center",inside:"Inside"}),ink:zc("Color",Gc),soft:ye("Soft edge",0,80)}},contour:{name:"Contour",group:"style",style:"line",grow:i=>i.side==="inside"?i.soft:(i.gap+i.width/(i.side==="center"?2:1))*(i.corner==="sharp"?2.6:1)+i.soft*1.6+2,set:{ink:zc("Color",Gc),width:ye("Thickness",36,600,1),gap:ye("Distance",0,600),side:Rn("Position",{outside:"Outside",center:"Center",inside:"Inside"}),corner:Rn("Corners",{round:"Rounded",sharp:"Sharp",bevel:"Beveled"}),holes:Rn("Holes in the artwork",{both:"Follow them too",none:"Outside only",fill:"Fill them"}),smooth:ye("Smoothness",0,300),soft:ye("Feather",0,200),look:Rn("Made of",{plain:"Ink",satin:"Satin stitch",dash:"Running stitch"}),join:qt("Merge borders that meet",!0),tiny:qt("Keep small details",!0)}},paint:{name:"Color overlay",group:"style",style:"over",set:{color:en("Color","#007aff")}},blendin:{name:"Gradient overlay",group:"style",style:"over",set:{ink:zc("Gradient",{kind:"linear",angle:90,stops:[[0,"#f5f5f7",1],[1,"#007aff",1]]}),scale:ue("Size",1,.1,3)}},pattern:{name:"Pattern overlay",group:"style",style:"over",set:{look:Rn("Pattern",Yx),color:en("Color",_o),second:qt("Second color"),ground:en("Second color",Gc),size:ye("Size",160,2e3,6),angle:Ht("Angle",0),line:ue("Thickness",.5,.05,.95)}},bevel:{name:"Bevel and emboss",group:"style",style:"over",grow:i=>i.kind==="inner"?0:i.size+2,set:{kind:Rn("Kind",{inner:"Bevel",outer:"Emboss",pillow:"Pillow"}),form:Rn("Form",{round:"Round",chisel:"Chisel",step:"Step"}),size:ye("Size",50,400,1),depth:ue("Depth",.6),soft:ye("Softness",4,100),angle:Ht("Light from",-135),light:en("Light","#ffffff"),shade:en("Shade","#000000")}},extrude:{name:"Extrusion",group:"style",style:"back",grow:"by",set:{by:ye("Depth",160,1500),angle:Ht("Direction",60),color:en("Color","#0d3b8c"),shade:ue("Darker at the end",.4),line:ye("Outline",0,100),lineColor:en("Outline color",_o)}},long:{name:"Long shadow",group:"style",style:"under",grow:"by",set:{by:ye("Length",1400,6e3),angle:Ht("Falls to",45),color:en("Color","#000000"),fade:ue("Fading",.6)},opacity:.45}},nm=16;var yo={designs:40,layers:200,smallest:16,side:12e3,pixels:64e6,points:6e3,saved:12},Fh=["normal","multiply","screen","overlay","darken","lighten","color-dodge","color-burn","hard-light","soft-light","difference","exclusion","hue","saturation","color","luminosity"];var Jx=["image","paint","text","shape","path","fill","adjust","linked","group"],Zx=["rect","ellipse","triangle","polygon","star","line","burst","ring","bolt","sigil"],$x=["","blue","green","yellow","red","violet"],Qx={image:"Picture",paint:"Paint",text:"Text",shape:"Shape",path:"Path",fill:"Color fill",adjust:"Adjustment",linked:"Reusable artwork",group:"Group"};function e_(i,e){let{smallest:t,side:n,pixels:s}=yo;return!Number.isFinite(i)||!Number.isFinite(e)||i<t||e<t?"Each side needs at least "+t+" pixels.":i>n||e>n?"Each side can be up to "+n.toLocaleString("en")+" pixels.":i*e>s?"This is "+Math.round(i*e/1e6)+" megapixels. An artboard can have up to "+s/1e6+".":""}function rm(i){let e=Array.isArray(i)&&i.length===6&&i.every(t=>typeof t=="number"&&Number.isFinite(t)&&Math.abs(t)<1e6)?[...i]:[1,0,0,1,0,0];return Math.abs(e[0]*e[3]-e[1]*e[2])<1e-9?[1,0,0,1,e[4],e[5]]:e}var am={value:"YOUR TEXT",font:"STAK Display",size:400,weight:400,color:"#f5f5f7",align:"center",spacing:0,line:1,caps:!1,stroke:0,strokeColor:"#1d1d1f",outline:!1,shadow:0,shadowColor:"#1d1d1f",shape:"none",bend:50},Oh=(i,e)=>{let t=ft(i);if(!Array.isArray(t.stops))return zn(i,e);let n=Uh(t.stops);return n?{kind:Dt(t.kind,["linear","radial"],"linear"),angle:de(t.angle,-360,360,90),stops:n}:e};function Uh(i){let e=_n(i,8).filter(t=>Array.isArray(t)&&qi(t[1])).map(t=>[de(t[0],0,1,0),t[1].toLowerCase(),de(t[2],0,1,1)]);return e.length>1?e.sort((t,n)=>t[0]-n[0]):null}function Bh(i,e=yo.points){let t=[],n=e;for(let s of _n(i,600)){let r=ft(s),a=[];for(let o of _n(r.points,n)){if(!Array.isArray(o)||o.length<2||!o.slice(0,6).every(l=>typeof l=="number"&&Number.isFinite(l)&&Math.abs(l)<1e6))continue;let c=[0,1,2,3,4,5].map(l=>Math.round((o[l]||0)*1e3)/1e3);o[6]&&c.push(1),a.push(c)}a.length&&(n-=a.length,t.push({closed:!!r.closed,points:a}))}return t}var t_=["butt","round","square"],n_=["miter","round","bevel"],i_=["center","inside","outside"],im=i=>({fill:i.fill===null?null:Oh(i.fill,"#007aff"),stroke:zn(i.stroke,null),strokeWidth:de(i.strokeWidth,0,2e3,12),...i_.includes(i.side)&&i.side!=="center"&&{side:i.side},...t_.includes(i.cap)&&i.cap!=="butt"&&{cap:i.cap},...n_.includes(i.join)&&i.join!=="miter"&&{join:i.join},...Array.isArray(i.dash)&&i.dash.some(e=>e>0)&&{dash:i.dash.slice(0,6).map(e=>de(e,0,5e3,0))}});function om(i,e={}){let t=ft(i);if(!t.kind)return null;let n={kind:Dt(t.kind,["paint","path"],"paint"),m:rm(t.m),show:!!t.show,density:de(t.density,0,1,1),feather:de(t.feather,0,400,0),on:t.on!==!1,linked:t.linked!==!1};return n.kind==="path"?n.path=Bh(t.path):n.art=Object.hasOwn(e,t.art)&&e[t.art].paint?t.art:null,n}var sm=[0,1],Hc=[-1,1],cm={light:{name:"Brightness and contrast",set:{light:[-1,1,0],contrast:[-1,1,0]}},levels:{name:"Levels",set:{all:"levels",red:"levels",green:"levels",blue:"levels"}},curves:{name:"Curves",set:{all:"curve",red:"curve",green:"curve",blue:"curve"}},exposure:{name:"Exposure",set:{stops:[-5,5,0],lift:[-.5,.5,0],gamma:[.1,5,1]}},hue:{name:"Hue and saturation",set:{turn:[-180,180,0],sat:[-1,1,0],light:[-1,1,0],tone:"flag"}},vibrance:{name:"Vibrance",set:{vibrance:[-1,1,0],sat:[-1,1,0]}},balance:{name:"Color balance",set:{dark:[Hc,0,0,0],middle:[Hc,0,0,0],bright:[Hc,0,0,0],keep:"flag"}},warmth:{name:"Temperature and tint",set:{warmth:[-1,1,0],tint:[-1,1,0]}},mono:{name:"Black and white",set:{red:[-1,2,.4],yellow:[-1,2,.6],green:[-1,2,.4],cyan:[-1,2,.6],blue:[-1,2,.2],magenta:[-1,2,.8]}},mixer:{name:"Channel mixer",set:{red:[[-2,2],1,0,0,0],green:[[-2,2],0,1,0,0],blue:[[-2,2],0,0,1,0]}},selective:{name:"Selective color",set:Object.fromEntries(["reds","yellows","greens","cyans","blues","magentas","whites","grays","blacks"].map(i=>[i,[Hc,0,0,0,0]]))},map:{name:"Gradient map",set:{stops:"stops",turn:"flag"}},threshold:{name:"Threshold",set:{level:[0,1,.5]}},posterize:{name:"Posterize",set:{steps:[2,32,4]}},invert:{name:"Invert",set:{}}};function s_(i,e){let t=ft(e),n={};for(let[s,r]of Object.entries(cm[i].set)){let a=t[s];if(r==="flag")n[s]=!!a;else if(r==="levels"){let o=Array.isArray(a)?a:[],c=de(o[0],0,.98,0);n[s]=[c,de(o[1],.1,10,1),Math.max(c+.01,de(o[2],.02,1,1)),de(o[3],...sm,0),de(o[4],...sm,1)]}else if(r==="curve"){let o=new Map;for(let c of _n(a,16))Array.isArray(c)&&o.set(de(c[0],0,1,0),de(c[1],0,1,0));n[s]=o.size>1?[...o].sort((c,l)=>c[0]-l[0]):[[0,0],[1,1]]}else r==="stops"?n[s]=Uh(a)||[[0,"#1d1d1f",1],[1,"#f5f5f7",1]]:Array.isArray(r[0])?n[s]=r.slice(1).map((o,c)=>de(_n(a,8)[c],...r[0],o)):n[s]=de(a,...r)}return n}var r_={arch:"Arch",arc:"Arc",flag:"Flag",wave:"Wave",rise:"Rise",bulge:"Bulge",squeeze:"Squeeze",fish:"Fish",lens:"Lens",twist:"Twist",tilt:"Tilt",corners:"Perspective",mesh:"Mesh"},a_=i=>Array.from({length:i*i},(e,t)=>[t%i/(i-1),Math.floor(t/i)/(i-1)]);function o_(i){let e=ft(i);if(!Object.hasOwn(r_,e.kind))return null;let t={kind:e.kind,bend:de(e.bend,-1,1,e.kind==="corners"||e.kind==="mesh"?0:.5)};for(let s of["across","down"])de(e[s],-1,1,0)&&(t[s]=de(e[s],-1,1,0));let n={corners:2,mesh:4}[e.kind];if(n){let s=a_(n),r=_n(e.points,16);t.points=s.map((a,o)=>a.map((c,l)=>de(r[o]?.[l],-4,5,c)))}return t}function c_(i,e){let t=ft(e),n={};for(let[s,r]of Object.entries(kh[i].set)){let a=t[s];n[s]=r.t==="flag"?typeof a=="boolean"?a:r.start:r.t==="color"?zn(a,r.start):r.t==="ink"?Oh(a,r.start):r.t==="stops"?Uh(a)||r.start:r.t==="colors"?(o=>o.length?o:r.start)([...new Set(_n(a,16).filter(qi).map(o=>o.toLowerCase()))]):r.t==="pick"?Dt(a,Object.keys(r.options),r.start):r.whole?Math.round(de(a,r.min,r.max,r.start)):de(a,r.min,r.max,r.start)}return n}function l_(i,e={}){let t=new Set;return _n(i,nm).map(ft).filter(n=>Object.hasOwn(kh,n.kind)&&Nn(n.id)&&!t.has(n.id)&&t.add(n.id)).map(n=>{let s=om(n.mask,e);return{id:n.id,kind:n.kind,on:n.on!==!1,opacity:de(n.opacity,0,1,1),blend:Dt(n.blend,Fh,"normal"),set:c_(n.kind,n.set),...s&&{mask:s}}})}var u_=i=>{let e={};typeof i.font=="string"&&(e.font=gi(i.font,40)),typeof i.weight=="number"&&(e.weight=de(i.weight,100,900,400)),qi(i.color)&&(e.color=i.color.toLowerCase()),typeof i.size=="number"&&(e.size=de(i.size,.1,8,1)),typeof i.lift=="number"&&(e.lift=de(i.lift,-3,3,0)),typeof i.spacing=="number"&&(e.spacing=de(i.spacing,-1,3,0));for(let t of["italic","under","strike"])typeof i[t]=="boolean"&&(e[t]=i[t]);return e};function h_(i){let e=ft(i),t=zh({...am,...e},[4,8e3],2e3);for(let o of["italic","under","strike","fit","lower"])e[o]&&(t[o]=!0);for(let[o,c,l,u]of[["lift",-3,3,0],["wide",.2,5,1],["tall",.2,5,1],["box",0,3e4,0],["pad",0,3,.25],["start",-1,1,0],["side",-3,3,0]]){let h=de(e[o],c,l,u);h!==u&&(t[o]=h)}qi(e.ground)&&(t.ground=e.ground.toLowerCase()),e.kern===!1&&(t.kern=!1);let n=Object.entries(ft(e.kerns)).slice(0,400).filter(([o,c])=>/^\d{1,4}$/.test(o)&&typeof c=="number"&&c).map(([o,c])=>[o,de(c,-1,2,0)]);n.length&&(t.kerns=Object.fromEntries(n));let s=_n(e.parts,60).map(ft).map(o=>({from:Math.round(de(o.from,0,2e3,0)),to:Math.round(de(o.to,0,2e3,0)),...u_(o)})).filter(o=>o.to>o.from&&Object.keys(o).length>2);s.length&&(t.parts=s);let r=Bh(e.along,400);r.length&&(t.along=r.slice(0,1));let a=ft(e.repeat);return a.count>1&&(t.repeat={count:Math.round(de(a.count,2,30,3)),x:de(a.x,-10,10,0),y:de(a.y,-10,10,1),fade:de(a.fade,0,1,0),hollow:!!a.hollow}),t}function f_(i,e={}){let t=ft(i),n=Dt(t.type,Jx,null);if(!n||!Nn(t.id)||n==="image"&&!Object.hasOwn(e,t.art)||n==="linked"&&!Nn(t.design))return null;let s={id:t.id,type:n,name:gi(t.name,60)||Qx[n],visible:t.visible!==!1,locked:!!t.locked,fixed:!!t.fixed,opacity:de(t.opacity,0,1,1),blend:Dt(t.blend,n==="adjust"?["normal"]:n==="group"?["through",...Fh]:Fh,n==="group"?"through":"normal"),parent:Nn(t.parent)&&t.parent!==t.id?t.parent:null,tag:Dt(t.tag,$x,"")};t.clip&&(s.clip=!0);let r=om(t.mask,e);if(r&&(s.mask=r),n!=="adjust"){let o=l_(t.fx,e);o.length&&(s.fx=o);let c=de(t.solid,0,1,1);c<1&&(s.solid=c)}if(n==="group")return{...s,closed:!!t.closed};if(n==="adjust")return s.adjust=Dt(t.adjust,Object.keys(cm),"light"),s.set=s_(s.adjust,t.set),s;s.m=rm(t.m);let a=n!=="fill"&&o_(t.warp);return a&&(s.warp=a),n==="image"&&(s.art=t.art),n==="linked"&&(s.design=t.design),n==="paint"&&Object.assign(s,{art:Object.hasOwn(e,t.art)&&e[t.art].paint?t.art:null,alphaLock:!!t.alphaLock}),n==="text"&&(s.text=h_(t.text)),n==="fill"&&(s.color=Oh(t.color,"#007aff")),n==="path"&&Object.assign(s,{path:Bh(t.path),...im(t),...t.rule==="nonzero"&&{rule:"nonzero"}}),n==="shape"&&Object.assign(s,{shape:Dt(t.shape,Zx,"rect"),w:de(t.w,.5,3e4,400),h:de(t.h,.5,3e4,400),radius:de(t.radius,0,1,0),sides:Math.round(de(t.sides,3,24,6)),inner:de(t.inner,.05,.98,.45),...im(t)}),s}function d_(i,e={}){let t=ft(i),n=Math.round(de(t.w,0,1e6,0)),s=Math.round(de(t.h,0,1e6,0));if(!Nn(t.id)||e_(n,s))return null;let r=[],a=new Map;for(let l of _n(t.layers,yo.layers)){let u=f_(l,e);u&&!a.has(u.id)&&(a.set(u.id,u),r.push(u))}for(let l of r){l.parent&&a.get(l.parent)?.type!=="group"&&(l.parent=null);for(let u=a.get(l.parent),h=0;u;u=a.get(u.parent))if(u===l||++h>20){l.parent=null;break}}let o=_n(t.saved,yo.saved).map(ft).filter(l=>Nn(l.id)&&Object.hasOwn(e,l.art)&&e[l.art].paint).map(l=>({id:l.id,name:gi(l.name,60)||"Selection",art:l.art})),c=t.sep&&tm(t.sep);return{id:t.id,name:gi(t.name,60).trim()||"Artboard",w:n,h:s,ppi:de(t.ppi,30,1200,300),background:zn(t.background,null),layers:r,...c&&{sep:c},...o.length&&{saved:o},...t.part&&{part:!0}}}function lm(i,e){let t=[],n=new Set;for(let s of _n(i,yo.designs)){let r=d_(s,e);r&&!n.has(r.id)&&(n.add(r.id),t.push(r))}for(let s of t)s.layers=s.layers.filter(r=>r.type!=="linked"||n.has(r.design));for(let s of t)for(let r of[...s.layers])r.type==="linked"&&um(t,r.design,s.id)&&s.layers.splice(s.layers.indexOf(r),1);return t}function um(i,e,t,n=new Set){return e===t?!0:n.has(e)?!1:(n.add(e),!!i.find(s=>s.id===e)?.layers.some(s=>s.type==="linked"&&um(i,s.design,t,n)))}var hm=i=>i.some(e=>e.saved||e.sep||e.part||e.layers.some(t=>["path","adjust","linked"].includes(t.type)||t.clip||t.mask||t.warp||t.fx||t.solid<1||t.side||t.cap||t.join||t.dash||typeof t.fill=="object"&&t.fill||typeof t.color=="object"||t.text&&Object.keys(t.text).length>Object.keys(am).length));var mm=3,fn={projects:100,layers:60,others:11,inks:16,colorways:24,arts:400,paintBytes:9e7,artBytes:25e6,artPixels:64e6,artSide:12e3,ownerBytes:1e9,projectBytes:2e6,name:80,text:400},gm=["standard","screen","dtf","dtg","embroidery","puff","vintage","reflective","metallic","chenille","patch","flock","applique","wornstitch"],p_=gm.slice(9),m_=["normal","multiply","screen","overlay","darken","lighten"],g_=["cotton","heavy","terry","fleece","polyester","mesh","nylon","rib","denim","twill","canvas","shell"],b_=["standard","dyed","vintage","acid","stone","faded","distressed","heather","washed","worn"],x_=["art","text","shape","fill","texture","design"],__=["rect","round","ellipse","triangle","star","burst","line","ring","bolt","sigil"],y_=["halftone","grain","stripes","checker","grid","scratches"],v_=["inked"],S_=["pocket","relaxed","open"],M_=["transparent","solid","linear","radial","studio","concrete","industrial","street","cathedral","forest","desert","image"],w_=["single","pair"],Xi={tee:{panels:["front","back","sleeveL","sleeveR"],parts:["front","back","sleeveL","sleeveR","collar"]},cap:{panels:["front","sideL","sideR","back","brim"],parts:["front","sideL","sideR","back","brim","underbrim","button","strap","band","stitch"],fabric:"twill"},dadcap:{panels:["front","sideL","sideR","back","brim"],parts:["front","sideL","sideR","back","brim","underbrim","button","strap","band","stitch"],fabric:"twill",finish:"washed",start:["#1d1e20","Washed Black"]},tote:{panels:["front","back"],parts:["front","back","handles","stitch"],fabric:"canvas",start:["#e9dfc9","Natural"]},jeans:{panels:["frontL","frontR","backL","backR","pocketL","pocketR"],parts:["frontL","frontR","backL","backR","pocketL","pocketR","waistband","stitch","metal"],fabric:"denim",finish:"worn",start:["#2a3a55","Indigo"],own:{stitch:"#b98242",metal:"#a9744a"}},shorts:{panels:["frontL","frontR","backL","backR"],parts:["frontL","frontR","backL","backR","waistband","cords","stitch","metal"],fabric:"mesh",own:{metal:"#9a9ca1"}},jorts:{panels:["frontL","frontR","backL","backR","pocketL","pocketR"],parts:["frontL","frontR","backL","backR","pocketL","pocketR","waistband","stitch","metal","fray"],fabric:"denim",finish:"worn",start:["#5f7ea3","Light Blue"],own:{stitch:"#c79a5c",metal:"#a9744a",fray:"#dfe4e8"}},tracksuit:{panels:["front","back","sleeveL","sleeveR","frontL","frontR","backL","backR"],parts:["front","back","sleeveL","sleeveR","frontL","frontR","backL","backR","accent","piping","collar","waistband","cuffs","zip","stitch","metal"],fabric:"shell",start:["#23282b","Black"],own:{accent:"#c8152d",piping:"#f1f1ee",metal:"#9a9ca1"}},trackjacket:{panels:["front","back","sleeveL","sleeveR"],parts:["front","back","sleeveL","sleeveR","accent","piping","collar","waistband","cuffs","zip","stitch","metal"],fabric:"shell",start:["#23282b","Black"],own:{accent:"#c8152d",piping:"#f1f1ee",metal:"#9a9ca1"}},trackpants:{panels:["frontL","frontR","backL","backR"],parts:["frontL","frontR","backL","backR","accent","piping","waistband","cuffs","cords","stitch","metal"],fabric:"shell",start:["#23282b","Black"],own:{accent:"#c8152d",piping:"#f1f1ee",metal:"#9a9ca1"}},hoodie:{fabric:"fleece",panels:["front","back","sleeveL","sleeveR","hoodL","hoodR","pocket"],parts:["front","back","sleeveL","sleeveR","hood","pocket","cuffs","waistband","cords"]}},ji=()=>globalThis.crypto.randomUUID(),T_=/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/,Nn=i=>typeof i=="string"&&T_.test(i),qi=i=>typeof i=="string"&&/^#[\da-f]{6}$/i.test(i),de=(i,e,t,n)=>typeof i=="number"&&Number.isFinite(i)?Math.min(t,Math.max(e,i)):n,Dt=(i,e,t)=>e.includes(i)?i:t,zn=(i,e)=>qi(i)?i.toLowerCase():e,gi=(i,e,t="")=>typeof i=="string"?i.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,"").slice(0,e):t,ft=i=>i&&typeof i=="object"&&!Array.isArray(i)?i:{},_n=(i,e)=>Array.isArray(i)?i.slice(0,e):[],bm={type:"standard",amount:.5,crack:0,fade:0,wear:0,grain:0,depth:.5,density:.5,angle:35,gloss:.3,metal:"silver",texture:.5};function A_(i){let e=ft(i),t=bm,n={type:Dt(e.type,gm,t.type),metal:Dt(e.metal,["gold","silver","chrome","custom"],t.metal),angle:de(e.angle,-180,180,t.angle)};for(let s of["amount","crack","fade","wear","grain","depth","density","gloss","texture"])n[s]=de(e[s],0,1,t[s]);return n}var xm={value:"YOUR TEXT",font:"STAK Display",size:8,weight:400,color:"#f5f5f7",align:"center",spacing:0,line:1,caps:!1,stroke:0,strokeColor:"#1d1d1f",outline:!1,shadow:0,shadowColor:"#1d1d1f",shape:"none",bend:50};function zh(i,[e,t]=[.3,80],n=fn.text){let s=ft(i),r=xm;return{value:gi(s.value,n,r.value),font:gi(s.font,40,r.font),size:de(s.size,e,t,r.size),weight:de(s.weight,100,900,r.weight),color:zn(s.color,r.color),align:Dt(s.align,["left","center","right"],r.align),spacing:de(s.spacing,-.3,2,r.spacing),line:de(s.line,.5,3,r.line),caps:!!s.caps,stroke:de(s.stroke,0,1,r.stroke),strokeColor:zn(s.strokeColor,r.strokeColor),outline:!!s.outline,shadow:de(s.shadow,0,1,r.shadow),shadowColor:zn(s.shadowColor,r.shadowColor),shape:Dt(s.shape,["none","arc","valley","circle","vertical"],r.shape),bend:de(s.bend,5,100,r.bend)}}var E_={art:"Artwork",text:"Text",shape:"Shape",fill:"Color fill",texture:"Texture",design:"Artboard"};function _m(i,e="tee"){let t=ft(i),n=Dt(t.type,x_,null);if(!n||!Nn(t.id)||n==="art"&&!Nn(t.art)||n==="design"&&!Nn(t.design))return null;let s={id:t.id,type:n,panel:Dt(t.panel,Xi[e].panels,Xi[e].panels[0]),name:gi(t.name,60)||E_[n],x:de(t.x,-200,200,0),y:de(t.y,-200,200,0),w:de(t.w,.2,300,20),h:de(t.h,.2,300,20),r:de(t.r,-3600,3600,0),ratio:t.ratio!==!1,flipX:!!t.flipX,flipY:!!t.flipY,opacity:de(t.opacity,0,1,1),blend:Dt(t.blend,m_,"normal"),visible:t.visible!==!1,locked:!!t.locked,group:Nn(t.group)?t.group:null,effect:A_(t.effect)};return n==="art"&&Object.assign(s,{art:t.art,tint:zn(t.tint,null)}),n==="design"&&Object.assign(s,{design:t.design,tint:zn(t.tint,null)}),n==="text"&&(s.text=zh(t.text)),n==="shape"&&Object.assign(s,{shape:Dt(t.shape,__,"rect"),color:zn(t.color,"#007aff")}),n==="fill"&&(s.color=zn(t.color,"#007aff")),n==="texture"&&Object.assign(s,{texture:Dt(t.texture,y_,"halftone"),color:zn(t.color,"#1d1d1f"),scale:de(t.scale,.1,10,1)}),s}function fm(i,e,t){let n=ft(i),s={},r={};for(let a of Xi[e].parts)s[a]=zn(ft(n.colors)[a],Xi[e].own?.[a]||"#1b1b1d");for(let[a,o]of Object.entries(ft(n.over)))if(t.has(a)){let c={};typeof ft(o).visible=="boolean"&&(c.visible=o.visible),qi(ft(o).color)&&(c.color=o.color.toLowerCase()),typeof ft(o).opacity=="number"&&(c.opacity=de(o.opacity,0,1,1));let l=_n(ft(o).inks,fn.inks).filter(u=>Array.isArray(u)&&qi(u[0])&&qi(u[1])).map(u=>[u[0].toLowerCase(),u[1].toLowerCase()]);l.some(u=>u[0]!==u[1])&&(c.inks=l),Object.keys(c).length&&(r[a]=c)}return{id:Nn(n.id)?n.id:ji(),name:gi(n.name,40)||"Colorway",colors:s,linked:n.linked!==!1,fabric:Dt(n.fabric,g_,Xi[e].fabric||"heavy"),finish:Dt(n.finish,b_,Xi[e].finish||"standard"),finishAmount:de(n.finishAmount,0,1,.6),over:r}}var ym={light:{preset:"soft",intensity:1,angle:-35,height:45,temp:0,ambient:1,fill:1,rim:1,shadow:.5,softness:.5,exposure:1,turn:0},person:"",pose:"pocket",background:{type:"studio",color:"#26292e",color2:"#101113",angle:180,image:null,blur:0,brightness:1},mode:"single",pair:{gap:.1,scale:1,layout:"row",flip:!1},camera:{yaw:0,pitch:0,zoom:1,x:0,y:0},turn:{on:!1,speed:.4,back:!1,resume:!0}},R_=["soft","bright","dark","daylight","golden","industrial","underground","neon","editorial","flash"];function C_(i){let e=ft(i),t=ft(e.light),n=ft(e.background),s=ft(e.pair),r=ft(e.camera),a=ft(e.turn),o=ym;return{light:{preset:Dt(t.preset,R_,"soft"),intensity:de(t.intensity,0,3,1),angle:de(t.angle,-180,180,o.light.angle),height:de(t.height,-10,90,o.light.height),temp:de(t.temp,-1,1,0),ambient:de(t.ambient,0,3,1),fill:de(t.fill,0,3,1),rim:de(t.rim,0,3,1),shadow:de(t.shadow,0,1,.5),softness:de(t.softness,0,1,.5),exposure:de(t.exposure,.2,3,1),turn:de(t.turn,-180,180,0)},person:Dt(e.person,v_,""),pose:Dt(e.pose,S_,"pocket"),background:{type:Dt(n.type,M_,"studio"),color:zn(n.color,o.background.color),color2:zn(n.color2,o.background.color2),angle:de(n.angle,0,360,180),image:Nn(n.image)?n.image:null,blur:de(n.blur,0,1,0),brightness:de(n.brightness,.1,2,1)},mode:Dt(e.mode,w_,"single"),pair:{gap:de(s.gap,-.4,1,.1),scale:de(s.scale,.4,1.4,1),layout:Dt(s.layout,["row","column"],"row"),flip:!!s.flip},camera:{yaw:de(r.yaw,-1e4,1e4,0),pitch:de(r.pitch,-1.5,1.5,0),zoom:de(r.zoom,.3,12,1),x:de(r.x,-3,3,0),y:de(r.y,-3,3,0)},turn:{on:!!a.on,speed:de(a.speed,.05,2,.4),back:!!a.back,resume:a.resume!==!1}}}var dm={snap:!0,smart:!0,grid:!1,rulers:!0,safe:!0,area:!0};function pm(i,e,t,n){let s=[],r=new Set;for(let c of _n(i.layers,fn.layers)){let l=_m(c,e);l&&!r.has(l.id)&&(l.type!=="art"||t[l.art])&&(l.type!=="design"||n.some(u=>u.id===l.design))&&(r.add(l.id),s.push(l))}let a={};for(let[c,l]of Object.entries(ft(i.groups)))s.some(u=>u.group===c)&&(a[c]={name:gi(ft(l).name,40)||"Group",closed:!!ft(l).closed});for(let c of s)c.group&&!a[c.group]&&(c.group=null);let o=_n(i.colorways,fn.colorways).map(c=>fm(c,e,r));return o.length||o.push(fm({name:"Jet Black"},e,r)),{layers:s,groups:a,colorways:o,active:o.some(c=>c.id===i.active)?i.active:o[0].id}}function P_(i){let e=ft(i);if(!Nn(e.id)||typeof e.v!="number"||e.v>mm||!Object.hasOwn(Xi,e.garment))return null;let t=e.garment,n={};for(let[p,x]of Object.entries(ft(e.art)).slice(0,fn.arts)){let m=ft(x);Nn(p)&&(n[p]={name:gi(m.name,120)||"Artwork",type:Dt(m.type,["image/png","image/jpeg","image/webp","image/svg+xml"],"image/png"),w:de(m.w,1,fn.artSide,1),h:de(m.h,1,fn.artSide,1),size:de(m.size,0,fn.artBytes*4,0),alpha:!!m.alpha,...m.paint&&{paint:!0,ox:Math.round(de(m.ox,-fn.artSide,fn.artSide,0)),oy:Math.round(de(m.oy,-fn.artSide,fn.artSide,0))},.../^\/mockup-art-[\w-]+\.(webp|svg)$/.test(m.src)&&{src:m.src}})}let s=lm(e.designs,n),{layers:r,groups:a,colorways:o,active:c}=pm(e,t,n,s),l=new Set([e.id]),u=_n(e.others,fn.others).map(ft).filter(p=>Nn(p.id)&&!l.has(p.id)&&Object.hasOwn(Xi,p.garment)&&l.add(p.id)).map(p=>({id:p.id,garment:p.garment,garmentVersion:de(p.garmentVersion,1,1e3,1),...pm(p,p.garment,n,s)})),h=C_(e.scene);h.background.image&&!n[h.background.image]&&(h.background={...h.background,image:null,type:h.background.type==="image"?"studio":h.background.type});let f=ft(e.guides),d={};for(let p in dm)d[p]=typeof f[p]=="boolean"?f[p]:dm[p];return{v:hm(s)||u.length||e.print||r.concat(u.flatMap(p=>p.layers)).some(p=>p_.includes(p.effect.type))||o.some(p=>Object.values(p.over).some(x=>x.inks))?3:s.length?2:1,id:e.id,name:gi(e.name,fn.name).trim()||"Untitled project",garment:t,garmentVersion:de(e.garmentVersion,1,1e3,1),created:de(e.created,0,1e15,Date.now()),updated:de(e.updated,0,1e15,Date.now()),template:gi(e.template,40),art:n,...s.length&&{designs:s},layers:r,groups:a,colorways:o,active:c,...u.length&&{others:u},...e.print&&{print:em(e.print)},scene:h,units:Dt(e.units,["cm","in","px"],"cm"),guides:d,palette:_n(e.palette,40).filter(qi).map(p=>p.toLowerCase()),published:_n(e.published,50).filter(Nn)}}function vm({garment:i="tee",name:e="Untitled project",color:t,colorName:n,...s}={}){let r=Date.now(),{own:a={},start:o=["#1b1b1d","Jet Black"],parts:c}=Xi[i];n||=o[1],t||=o[0];let l=Object.fromEntries(c.map(u=>[u,a[u]||t]));return P_({v:mm,id:ji(),garment:i,name:e,created:r,updated:r,layers:[],art:{},colorways:[{id:ji(),name:n,colors:l}],scene:ym,...s})}function Sm(i,e){return i.layers.map(t=>{let n=e.over?.[t.id];if(!n)return t;let s={...t};return"visible"in n&&(s.visible=n.visible),"opacity"in n&&(s.opacity=n.opacity),n.inks&&(t.type==="art"||t.type==="design")&&(s.inks=n.inks),n.color&&(t.type==="text"?s.text={...t.text,color:n.color}:t.type==="art"||t.type==="design"?s.tint=n.color:s.color=n.color),s})}var I_={auto:12,named:20,gap:20*6e4};var Mm=i=>i.colorways.find(e=>e.id===i.active)||i.colorways[0];function L_(i,e){this.v=i,this.k=e}function wm(i,e){(e==null||e>i.length)&&(e=i.length);for(var t=0,n=Array(e);t<e;t++)n[t]=i[t];return n}function D_(i,e){var t=i==null?null:typeof Symbol<"u"&&i[Symbol.iterator]||i["@@iterator"];if(Array.isArray(i)&&(t==null||t===(typeof Symbol<"u"&&[][Symbol.iterator])||t===[]["@@iterator"]))return i;if(t!=null){var n,s,r,a,o=[],c=!0,l=!1;try{if(r=(t=t.call(i)).next,e===0){if(Object(t)!==t)return;c=!1}else for(;!(c=(n=r.call(t)).done)&&(o.push(n.value),o.length!==e);c=!0);}catch(u){l=!0,s=u}finally{try{if(!c&&(a=t.return)!=null&&(a=a.call(t),Object(a)!==a))return}finally{if(l)throw s}}return o}}function N_(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function k_(i,e){return D_(i,e)||F_(i,e)||N_()}function F_(i,e){if(i){if(typeof i=="string")return wm(i,e);var t={}.toString.call(i).slice(8,-1);return t==="Object"&&i.constructor&&(t=i.constructor.name),t==="Map"||t==="Set"?Array.from(i):t==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t)?wm(i,e):void 0}}function Vc(i){var e,t;function n(r,a){try{var o=i[r](a),c=o.value,l=c instanceof L_;Promise.resolve(l?c.v:c).then(function(u){if(l){var h=r==="return"&&c.k?r:"next";if(!c.k||u.done)return n(h,u);u=i[h](u).value}s(!!o.done,u)},function(u){n("throw",u)})}catch(u){s(2,u)}}function s(r,a){r===2?e.reject(a):e.resolve({value:a,done:r}),(e=e.next)?n(e.key,e.arg):t=null}this._invoke=function(r,a){return new Promise(function(o,c){var l={key:r,arg:a,resolve:o,reject:c,next:null};t?t=t.next=l:(e=t=l,n(r,a))})},typeof i.return!="function"&&(this.return=void 0)}Vc.prototype[typeof Symbol=="function"&&Symbol.asyncIterator||"@@asyncIterator"]=function(){return this},Vc.prototype.next=function(i){return this._invoke("next",i)},Vc.prototype.throw=function(i){return this._invoke("throw",i)},Vc.prototype.return=function(i){return this._invoke("return",i)};var O_=Object.entries,U_=Object.keys,B_=Object.setPrototypeOf,Bm=Object.getPrototypeOf,zm=Object.getOwnPropertyDescriptor,Pn=Object.freeze,sn=Object.seal,xr=Object.create,Gm=Reflect.apply,z_=Reflect.construct,Ut={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},Cn=Vt(Array.prototype.forEach),G_=Vt(Array.prototype.lastIndexOf),Tm=Vt(Array.prototype.pop),_r=Vt(Array.prototype.push),Kh=Vt(Array.prototype.slice),H_=Vt(Array.prototype.splice),Yr=Array.isArray,qc=Yh(Set),Xc=Vt(Set.prototype.add),Kr=Vt(Set.prototype.has),V_=Vt(Set.prototype.delete),W_=Yh(Map),Am=Vt(Map.prototype.get),Em=Vt(Map.prototype.set),Ti=Vt(String.prototype.toLowerCase),Gh=Vt(String.prototype.toString),q_=Vt(String.prototype.match),jr=Vt(String.prototype.replace),jn=Vt(String.prototype.indexOf),X_=Vt(String.prototype.trim),j_=Vt(Number.prototype.toString),K_=Vt(Boolean.prototype.toString),Rm=typeof BigInt>"u"?null:Vt(BigInt.prototype.toString),Cm=typeof Symbol>"u"?null:Vt(Symbol.prototype.toString),Kn=Vt(Object.prototype.hasOwnProperty),vo=Vt(Object.prototype.toString),Y_=RegExp.prototype.test,on=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),Gm(Y_,e,[t])},Ki=Yh(TypeError);function Vt(i){return function(e){for(var t=arguments.length,n=new Array(t>1?t-1:0),s=1;s<t;s++)n[s-1]=arguments[s];return Gm(i,e,n)}}function Yh(i){return function(){for(var e=arguments.length,t=new Array(e),n=0;n<e;n++)t[n]=arguments[n];return z_(i,t)}}function yt(i,e){let t=arguments.length>2&&arguments[2]!==void 0?arguments[2]:Ti;if(B_(i,null),!Yr(e))return i;let n=e.length;for(;n--;){let s=e[n];i[typeof s=="string"?t(s):s]=!0}return i}function J_(i){let e=[];for(let t=0;t<i.length;t++)e[t]=Kn(i,t)?i[t]:null;return e}function jc(i){let e=xr(null);for(let n of O_(i)){var t=k_(n,2);let s=t[0],r=t[1];Yr(r)?e[s]=J_(r):r&&typeof r=="object"&&r.constructor===Object?e[s]=jc(r):e[s]=r}return e}function So(i){let e=xr(null),t=U_(i),n=t.length;for(;n--;)e[t[n]]=i[t[n]];return e}function Z_(i){switch(typeof i){case"string":return i;case"number":return j_(i);case"boolean":return K_(i);case"bigint":return Rm?Rm(i):"0";case"symbol":return Cm?Cm(i):"Symbol()";case"undefined":return vo(i);case"function":case"object":{if(i===null)return vo(i);let e=i,t=Ai(e,"toString");if(typeof t=="function"){let n=t(e);return typeof n=="string"?n:vo(n)}return vo(i)}default:return vo(i)}}function Ai(i,e){for(;i!==null;){let n=zm(i,e);if(n){if(n.get)return Vt(n.get);if(typeof n.value=="function")return Vt(n.value)}i=Bm(i)}function t(){return null}return t}function $_(i,e){for(;i!==null;){let t=zm(i,e);if(t)return t.get?Vt(t.get):null;i=Bm(i)}return null}function Q_(i){if(!i)return!1;try{return on(i,""),!0}catch{return!1}}var Pm=Pn(["a","abbr","acronym","address","area","article","aside","audio","b","bdi","bdo","big","blink","blockquote","body","br","button","canvas","caption","center","cite","code","col","colgroup","content","data","datalist","dd","decorator","del","details","dfn","dialog","dir","div","dl","dt","element","em","fieldset","figcaption","figure","font","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","img","input","ins","kbd","label","legend","li","main","map","mark","marquee","menu","menuitem","meter","nav","nobr","ol","optgroup","option","output","p","picture","pre","progress","q","rp","rt","ruby","s","samp","search","section","select","shadow","slot","small","source","spacer","span","strike","strong","style","sub","summary","sup","table","tbody","td","template","textarea","tfoot","th","thead","time","tr","track","tt","u","ul","var","video","wbr"]),Hh=Pn(["svg","a","altglyph","altglyphdef","altglyphitem","animatecolor","animatemotion","animatetransform","circle","clippath","defs","desc","ellipse","filter","font","g","glyph","glyphref","hkern","image","line","lineargradient","marker","mask","metadata","mpath","path","pattern","polygon","polyline","radialgradient","rect","stop","style","switch","symbol","text","textpath","title","tref","tspan","view","vkern"]),Vh=Pn(["feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feDropShadow","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence"]),ey=Pn(["animate","color-profile","cursor","discard","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","foreignobject","hatch","hatchpath","mesh","meshgradient","meshpatch","meshrow","missing-glyph","script","set","solidcolor","unknown","use"]),Wh=Pn(["math","menclose","merror","mfenced","mfrac","mglyph","mi","mlabeledtr","mmultiscripts","mn","mo","mover","mpadded","mphantom","mroot","mrow","ms","mspace","msqrt","mstyle","msub","msup","msubsup","mtable","mtd","mtext","mtr","munder","munderover","mprescripts"]),ty=Pn(["maction","maligngroup","malignmark","mlongdiv","mscarries","mscarry","msgroup","mstack","msline","msrow","semantics","annotation","annotation-xml","none"]),Im=Pn(["#text"]),Lm=Pn(["accept","action","align","alt","autocapitalize","autocomplete","autopictureinpicture","autoplay","background","bgcolor","border","capture","cellpadding","cellspacing","checked","cite","class","clear","color","cols","colspan","command","commandfor","controls","controlslist","coords","crossorigin","datetime","decoding","default","dir","disabled","disablepictureinpicture","disableremoteplayback","download","draggable","enctype","enterkeyhint","exportparts","face","for","headers","height","hidden","high","href","hreflang","id","inert","inputmode","integrity","ismap","kind","label","lang","list","loading","loop","low","max","maxlength","media","method","min","minlength","multiple","muted","name","nonce","noshade","novalidate","nowrap","open","optimum","part","pattern","placeholder","playsinline","popover","popovertarget","popovertargetaction","poster","preload","pubdate","radiogroup","readonly","rel","required","rev","reversed","role","rows","rowspan","spellcheck","scope","selected","shape","size","sizes","slot","span","srclang","start","src","srcset","step","style","summary","tabindex","title","translate","type","usemap","valign","value","width","wrap","xmlns"]),qh=Pn(["accent-height","accumulate","additive","alignment-baseline","amplitude","ascent","attributename","attributetype","azimuth","basefrequency","baseline-shift","begin","bias","by","class","clip","clippathunits","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","cx","cy","d","dx","dy","diffuseconstant","direction","display","divisor","dominant-baseline","dur","edgemode","elevation","end","exponent","fill","fill-opacity","fill-rule","filter","filterunits","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","fx","fy","g1","g2","glyph-name","glyphref","gradientunits","gradienttransform","height","href","id","image-rendering","in","in2","intercept","k","k1","k2","k3","k4","kerning","keypoints","keysplines","keytimes","lang","lengthadjust","letter-spacing","kernelmatrix","kernelunitlength","lighting-color","local","marker-end","marker-mid","marker-start","markerheight","markerunits","markerwidth","maskcontentunits","maskunits","max","mask","mask-type","media","method","mode","min","name","numoctaves","offset","operator","opacity","order","orient","orientation","origin","overflow","paint-order","path","pathlength","patterncontentunits","patterntransform","patternunits","pointer-events","points","preservealpha","preserveaspectratio","primitiveunits","r","rx","ry","radius","refx","refy","repeatcount","repeatdur","restart","result","rotate","scale","seed","shape-rendering","slope","specularconstant","specularexponent","spreadmethod","startoffset","stddeviation","stitchtiles","stop-color","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke","stroke-width","style","surfacescale","systemlanguage","tabindex","tablevalues","targetx","targety","transform","transform-origin","text-anchor","text-decoration","text-orientation","text-rendering","textlength","type","u1","u2","unicode","values","vector-effect","viewbox","visibility","version","vert-adv-y","vert-origin-x","vert-origin-y","width","word-spacing","wrap","writing-mode","xchannelselector","ychannelselector","x","x1","x2","xmlns","y","y1","y2","z","zoomandpan"]),Dm=Pn(["accent","accentunder","align","bevelled","close","columnalign","columnlines","columnspacing","columnspan","denomalign","depth","dir","display","displaystyle","encoding","fence","frame","height","href","id","largeop","length","linethickness","lquote","lspace","mathbackground","mathcolor","mathsize","mathvariant","maxsize","minsize","movablelimits","notation","numalign","open","rowalign","rowlines","rowspacing","rowspan","rspace","rquote","scriptlevel","scriptminsize","scriptsizemultiplier","selection","separator","separators","stretchy","subscriptshift","supscriptshift","symmetric","voffset","width","xmlns"]),Wc=Pn(["xlink:href","xml:id","xlink:title","xml:space","xmlns:xlink"]),ny=sn(/{{[\w\W]*|^[\w\W]*}}/g),iy=sn(/<%[\w\W]*|^[\w\W]*%>/g),sy=sn(/\${[\w\W]*/g),Nm=sn(/{{|}}|\${|<%|%>/),ry=sn(/[{}%$<]+$/g),ay=sn(/[^\t\n\f\r ]/),km=sn(/\u0000/g),oy=sn(/^data-[\-\w.\u00B7-\uFFFF]+$/),cy=sn(/^aria-[\-\w]+$/),Fm=sn(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),ly=sn(/^(?:\w+script|data):/i),uy=sn(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),hy=sn(/^html$/i),fy=sn(/^[a-z][.\w]*(-[.\w]+)+$/i),Xh=sn(/<[/\w!]/g),dy=sn(/<[/\w]/g),py=sn(/<[/\w]|^-?>|--!?>|<!-$/g),my=sn(/<\/no(script|embed|frames)/i),Om=sn(/\/>/i),gy=sn(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),by=sn(/^[\r\n\t ]+/);function xy(i){let e=i.getAttributes,t=i.getChildNodes,n=i.getParentNode,s=i.getShadowRoot,r=i.removeChild,a=i.MutationObserver,o=i.readNodeType,c=i.readNodeName,l=i.isDocumentFragment,u=i.stripAttributeNode,h=i.isPatchLinkageAttribute,f=i.transformCase,d=i.isAllowedAttribute,p=i.isSafeForXml,x=i.getRemoved,m=i.createNodeIterator,g=i.sanitizeNode,_=i.runShadowNodeHooks,v=null,y=null,S=function(){return{visitedNodes:v,returnCounts:y}},w=function(){v=qc(),y=W_()},b=function(U){v=U.visitedNodes,y=U.returnCounts},M=function(U,K){let ne=arguments.length>2&&arguments[2]!==void 0?arguments[2]:!1,ce=[U];for(;ce.length>0;){let he=ce.pop();if(K(he)===!1)continue;if(ne&&o(he)===Ut.element){let at=s(he);l(at)&&ce.push(at)}let Pe=t(he);if(Pe)for(let at=Pe.length-1;at>=0;--at)ce.push(Pe[at])}},R=function(U,K){let ne=e(U);if(ne)for(let ce=ne.length-1;ce>=0;--ce){let he=ne[ce],Pe=he&&he.name;typeof Pe=="string"&&!(K&&d(Pe))&&u(U,he,Pe)}},T=function(U){M(U,K=>{o(K)===Ut.element&&R(K,!0)})},P=function(U){T(U);let K=t(U);K&&Cn(Kh(K),ne=>{try{r(U,ne)}catch{}}),o(U)===Ut.element&&R(U,!1)},L=function(U){let K=[];return M(U,ne=>{K.push(ne)},!0),K},D=function(U){let K=null;return a&&Cn(U,ne=>{o(ne)===Ut.element&&f(c(ne))==="selectedcontent"&&(K=K||new a(()=>{}),K.observe(ne,{childList:!0}))}),K},k=function(U){Cn(U.takeRecords(),K=>{Cn(K.addedNodes,T),Cn(K.removedNodes,T)}),U.disconnect()},z=function(U,K){let ne=qc();Cn(L(U),ce=>{o(ce)===Ut.element&&Xc(ne,ce)}),Cn(K,ce=>{o(ce)===Ut.element&&!Kr(ne,ce)&&R(ce,!0)})},j=function(U,K){let ne=!1;return Cn(x(),ce=>{ce.element&&(ne=ne||ce.element===U,T(ce.element))}),z(U,K),ne},W=function(U,K){P(U),j(U,K)},O=8,H="the tree kept changing during in-place sanitization; refusing to return it",Z=function(U){if(!v)return;Xc(v,U);let K=Am(y,U);if(K!==void 0){if(K>=O)throw Ki(H);Em(y,U,K+1)}},re=function(U){v&&(V_(v,U),Am(y,U)===void 0&&Em(y,U,0))},ae=function(U,K,ne,ce){let he=m(U),Pe;for(;Pe=he.nextNode();)!Kr(ce,Pe)||Kr(v,Pe)||(K&&_(Pe),g(Pe,ne))};return{saveTracking:S,startTracking:w,restoreTracking:b,markVisited:Z,unmarkVisited:re,neutralizeSubtree:T,neutralizePatchLinkage:function(U){p()&&M(U,K=>{let ne=o(K);if(ne===Ut.processingInstruction||ne===Ut.comment&&on(dy,K.data)){let ce=K===U?null:n(K);return ce&&(_r(x(),{element:K}),r(ce,K)),!1}if(ne===Ut.element){let ce=K,he=f(c(K));try{ce.hasAttribute&&ce.hasAttribute("patchsrc")&&ce.removeAttribute("patchsrc"),ce.hasAttribute&&ce.hasAttribute("for")&&h("for",he)&&ce.removeAttribute("for")}catch{}}return!0})},collectLiveNodes:L,observeMirrorTargets:D,neutralizeMirrorCopies:k,sanitizeUnvisitedNodes:function(U,K){let ne=v,ce=null,he=()=>(ce||(ce=qc(),Cn(K,Pe=>{Xc(ce,Pe)})),ce);for(let Pe=0;;Pe++){let at=L(U),we=[U],et=!1;if(Cn(at,ut=>{o(ut)===Ut.documentFragment?_r(we,ut):!et&&!Kr(ne,ut)&&(et=Kr(he(),ut))}),!et)return;if(Pe>=O)throw Ki(H);Cn(we,(ut,st)=>{ae(ut,st>0,U,he())})}},neutralizeDiscarded:j,failClosed:W}}var _y=Pn(yt({},["style","script","xmp","iframe","noembed","noframes","plaintext","noscript"])),yy=Pn(yt({},["textarea","title"])),vy=Pn(yt({},["area","base","basefont","bgsound","br","col","embed","frame","hr","img","input","keygen","link","meta","param","source","track","wbr"])),Sy=function(){return typeof window>"u"?null:window},My=function(e,t){if(typeof e!="object"||typeof e.createPolicy!="function")return null;let n=null,s="data-tt-policy-suffix";t&&t.hasAttribute(s)&&(n=t.getAttribute(s));let r="dompurify"+(n?"#"+n:"");try{return e.createPolicy(r,{createHTML(a){return a},createScriptURL(a){return a}})}catch{return console.warn("TrustedTypes policy "+r+" could not be created."),null}},Um=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},Ys=function(e,t,n,s){return Kn(e,t)&&Yr(e[t])?yt(s.base?So(s.base):{},e[t],s.transform):n},jh=function(e,t,n){let s=Kn(e,t)?e[t]:void 0;return s&&typeof s=="object"?jc(s):n};function Hm(){let i=arguments.length>0&&arguments[0]!==void 0?arguments[0]:Sy(),e=_e=>Hm(_e);if(e.version="3.5.2",e.removed=[],!i||!i.document||i.document.nodeType!==Ut.document||!i.Element)return e.isSupported=!1,e;let t=i.document,n=t,s=i.HTMLTemplateElement,r=i.Node,a=i.Element,o=i.NodeFilter,c=i.DOMParser,l=i.MutationObserver,u=i.trustedTypes,h=a.prototype,f=Ai(h,"removeChild"),d=Ai(h,"removeAttributeNode"),p=Ai(h,"nextSibling"),x=Ai(h,"closest"),m=Ai(h,"childNodes"),g=Ai(h,"parentNode"),_=Ai(h,"shadowRoot"),v=Ai(h,"attributes"),y=r&&r.prototype?Ai(r.prototype,"nodeType"):null,S=r&&r.prototype?Ai(r.prototype,"nodeName"):null,w=r&&r.prototype?Ai(r.prototype,"ownerDocument"):null,b=function(C){return y?y(C):C.nodeType},M=function(C){return S?S(C):C.nodeName},R=n.currentScript,T=R&&S&&Ti(S(R))==="script"?R:null,P=$_(h,"namespaceURI"),L=function(C){return P?P(C):C.namespaceURI},D=function(C){return b(C)===Ut.element?v(C):null};if(typeof s=="function"){let _e=t.createElement("template");_e.content&&_e.content.ownerDocument&&(t=_e.content.ownerDocument)}let k,z="",j,W=!1,O=0,H=function(){if(O>0)throw Ki('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.')},Z=function(C,V){H(),O++;try{return k[C](V)}finally{O--}},re=function(C){return Z("createHTML",C)},ae=function(C){return Z("createScriptURL",C)},Te=function(C){return k&&F?re(C):C},U=function(){return W||(j=My(u,T),W=!0),j},K=t,ne=K.implementation,ce=K.createNodeIterator,he=K.createDocumentFragment,Pe=K.getElementsByTagName,at=n.importNode,we=Um();e.isSupported=!!ne&&typeof ne.createDocument=="function";let et=ny,ut=iy,st=sy,bn=oy,Yt=cy,ni=ly,Gt=uy,fi=fy,hn=Fm,ht=null,Bn=yt({},[...Pm,...Hh,...Vh,...Wh,...Im]),mt=null,G=yt({},[...Lm,...qh,...Dm,...Wc]),$t=null,Rt=null,Ot=null,ve=null,Jt=null,Xe=!0,Ye=!0,I=!1,A=!0,q=!1,oe=!0,ie=!1,xe=!1,Se=null,ee=null,te=!1,ge=!1,De=!1,F=!1,Q=!0,fe=!1,pe="user-content-",Ae=!0,Re=!1,Ge=null,le=!1,Je=null,Oe=yt({},["annotation-xml","audio","colgroup","desc","foreignobject","head","iframe","math","mi","mn","mo","ms","mtext","noembed","noframes","noscript","plaintext","script","selectedcontent","style","svg","template","thead","title","video","xmp"]),Ce=null,nt=yt({},["audio","video","img","source","image","track"]),Qt=null,ii=yt({},["alt","class","for","id","label","name","pattern","placeholder","role","summary","title","value","style","xmlns"]),pr="http://www.w3.org/1998/Math/MathML",qs="http://www.w3.org/2000/svg",di="http://www.w3.org/1999/xhtml",bs=di,ho=null,xs=yt({},[pr,qs,di],Gh),fo=Pn(yt({},["mi","mo","mn","ms","mtext"])),Wr=null,Dc=Pn(yt({},["annotation-xml"])),Xs=null,Nc=Pn(xr(null)),kc=yt({},["title","style","font","a","script"]),pi=null,Ih=["application/xhtml+xml","text/html"],Fc="text/html",Zt=null,mr=null,qr=null,Lh=t.createElement("form"),po=function(C){return C instanceof RegExp||C instanceof Function},E=function(){let C=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};(!C||typeof C!="object")&&(C={}),C=jc(C),pi=Ih.indexOf(C.PARSER_MEDIA_TYPE)===-1?Fc:C.PARSER_MEDIA_TYPE,Zt=pi==="application/xhtml+xml"?Gh:Ti,ht=Ys(C,"ALLOWED_TAGS",Bn,{transform:Zt}),mt=Ys(C,"ALLOWED_ATTR",G,{transform:Zt}),ho=Ys(C,"ALLOWED_NAMESPACES",xs,{transform:Gh}),Qt=Ys(C,"ADD_URI_SAFE_ATTR",ii,{transform:Zt,base:ii}),Ce=Ys(C,"ADD_DATA_URI_TAGS",nt,{transform:Zt,base:nt}),Je=Ys(C,"FORBID_CONTENTS",Oe,{transform:Zt}),Rt=Ys(C,"FORBID_TAGS",xr(null),{transform:Zt}),Ot=Ys(C,"FORBID_ATTR",xr(null),{transform:Zt}),le=Kn(C,"USE_PROFILES")?C.USE_PROFILES&&typeof C.USE_PROFILES=="object"?jc(C.USE_PROFILES):C.USE_PROFILES:!1,Xe=C.ALLOW_ARIA_ATTR!==!1,Ye=C.ALLOW_DATA_ATTR!==!1,I=C.ALLOW_UNKNOWN_PROTOCOLS||!1,A=C.ALLOW_SELF_CLOSE_IN_ATTR!==!1,q=C.SAFE_FOR_TEMPLATES||!1,oe=C.SAFE_FOR_XML!==!1,ie=C.WHOLE_DOCUMENT||!1,ge=C.RETURN_DOM||!1,De=C.RETURN_DOM_FRAGMENT||!1,F=C.RETURN_TRUSTED_TYPE||!1,te=C.FORCE_BODY||!1,Q=C.SANITIZE_DOM!==!1,fe=C.SANITIZE_NAMED_PROPS||!1,Ae=C.KEEP_CONTENT!==!1,Re=C.IN_PLACE||!1,hn=Q_(C.ALLOWED_URI_REGEXP)?C.ALLOWED_URI_REGEXP:Fm,bs=typeof C.NAMESPACE=="string"?C.NAMESPACE:di,Wr=jh(C,"MATHML_TEXT_INTEGRATION_POINTS",fo),Xs=jh(C,"HTML_INTEGRATION_POINTS",Dc);let V=jh(C,"CUSTOM_ELEMENT_HANDLING",Nc);if($t=xr(null),Kn(V,"tagNameCheck")&&po(V.tagNameCheck)&&($t.tagNameCheck=V.tagNameCheck),Kn(V,"attributeNameCheck")&&po(V.attributeNameCheck)&&($t.attributeNameCheck=V.attributeNameCheck),Kn(V,"allowCustomizedBuiltInElements")&&typeof V.allowCustomizedBuiltInElements=="boolean"&&($t.allowCustomizedBuiltInElements=V.allowCustomizedBuiltInElements),sn($t),q&&(Ye=!1),De&&(ge=!0),le&&((Kn(C,"ALLOWED_TAGS")||Kn(C,"ALLOWED_ATTR"))&&typeof console<"u"&&typeof console.warn=="function"&&console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."),ht=yt({},Im),mt=xr(null),le.html===!0&&(yt(ht,Pm),yt(mt,Lm)),le.svg===!0&&(yt(ht,Hh),yt(mt,qh),yt(mt,Wc)),le.svgFilters===!0&&(yt(ht,Vh),yt(mt,qh),yt(mt,Wc)),le.mathMl===!0&&(yt(ht,Wh),yt(mt,Dm),yt(mt,Wc))),ve=null,Jt=null,Kn(C,"ADD_TAGS")&&(typeof C.ADD_TAGS=="function"?ve=C.ADD_TAGS:Yr(C.ADD_TAGS)&&(ht===Bn&&(ht=So(ht)),yt(ht,C.ADD_TAGS,Zt))),Kn(C,"ADD_ATTR")&&(typeof C.ADD_ATTR=="function"?Jt=C.ADD_ATTR:Yr(C.ADD_ATTR)&&(mt===G&&(mt=So(mt)),yt(mt,C.ADD_ATTR,Zt))),Kn(C,"ADD_FORBID_CONTENTS")&&Yr(C.ADD_FORBID_CONTENTS)&&(Je===Oe&&(Je=So(Je)),yt(Je,C.ADD_FORBID_CONTENTS,Zt)),Ae&&(ht["#text"]=!0),ie&&yt(ht,["html","head","body"]),ht.table&&(ht.tbody=!0,delete Rt.tbody),C.TRUSTED_TYPES_POLICY){if(typeof C.TRUSTED_TYPES_POLICY.createHTML!="function")throw Ki('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');if(typeof C.TRUSTED_TYPES_POLICY.createScriptURL!="function")throw Ki('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');let se=k;k=C.TRUSTED_TYPES_POLICY;try{z=re("")}catch(me){throw k=se,me}}else C.TRUSTED_TYPES_POLICY===null?(k=void 0,z=""):(k===void 0&&(k=U()),k&&typeof z=="string"&&(z=re("")));mr=Pn(C)},B=yt({},[...Hh,...Vh,...ey]),$=yt({},[...Wh,...ty]),X=function(C,V,se){return V===di?C==="svg":V===pr?C==="svg"&&(se==="annotation-xml"||Wr[se]):!!B[C]},J=function(C,V,se){return V===di?C==="math":V===qs?C==="math"&&Xs[se]:!!$[C]},Ee=function(C,V,se){return V===qs&&!Xs[se]||V===pr&&!Wr[se]?!1:!$[C]&&(kc[C]||!B[C])},Ne=function(C){let V=L(C),se=Ti(M(C)),me=g(C),Ze=bs,it="template";return me&&b(me)===Ut.element&&(Ze=L(me),it=Ti(M(me))),ho[V]?V===qs?X(se,Ze,it):V===pr?J(se,Ze,it):V===di?Ee(se,Ze,it):pi==="application/xhtml+xml":!1},be=function(C){_r(e.removed,{element:C}),We.unmarkVisited(C);let V=C?g(C):null;if(!V)throw Ki("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");f(V,C)},Ie=function(C,V,se){try{d(C,V)}catch{try{C.removeAttribute(se)}catch{}}},Be=function(C,V,se){if(!se)try{se=V.getAttributeNode(C)}catch{se=null}if(_r(e.removed,{attribute:se||null,from:V}),se)Ie(V,se,C);else try{V.removeAttribute(C)}catch{}if(C==="is")if(ge||De)try{be(V)}catch{}else try{V.setAttribute(C,"")}catch{}},je=function(C,V){return oe?C==="patchsrc"?!0:C==="for"&&V!=="label"&&V!=="output":!1},We=xy({getAttributes:v,getChildNodes:m,getParentNode:g,getShadowRoot:_,removeChild:f,MutationObserver:l,readNodeType:b,readNodeName:M,isDocumentFragment:_e=>En(_e),stripAttributeNode:Ie,isPatchLinkageAttribute:je,transformCase:_e=>Zt(_e),isAllowedAttribute:_e=>!!mt[Zt(_e)],isSafeForXml:()=>oe,getRemoved:()=>e.removed,createNodeIterator:_e=>Nt(_e),sanitizeNode(_e,C){Bc(_e,C)},runShadowNodeHooks(_e){Ct(we.uponSanitizeShadowNode,_e,null)}}),Ue=function(C){let V=m(C)[0];V&&Ti(M(V))==="remove"&&be(V)},rt=function(C){let V=null,se=null;if(te)C="<remove></remove>"+C;else{let it=q_(C,by);se=it&&it[0]}pi==="application/xhtml+xml"&&bs===di&&(C='<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>'+C+"</body></html>");let me=k?re(C):C;if(bs===di)try{V=new c().parseFromString(me,pi)}catch{}if(!V||!V.documentElement){V=ne.createDocument(bs,"template",null);try{V.documentElement.innerHTML=me}catch{}}let Ze=V.body||V.documentElement;return te&&Ue(Ze),C&&se&&Ze.insertBefore(t.createTextNode(se),Ze.childNodes[0]||null),bs===di?Pe.call(V,ie?"html":"body")[0]:ie?V.documentElement:Ze},Nt=function(C){let V=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!1,se=w?w(C):C.ownerDocument;return ce.call(se||C,C,(V?0:o.SHOW_ELEMENT)|o.SHOW_COMMENT|o.SHOW_TEXT|o.SHOW_PROCESSING_INSTRUCTION|o.SHOW_CDATA_SECTION,null)},Mt=function(C){return C=jr(C,et," "),C=jr(C,ut," "),C=jr(C,st," "),C},wt=function(C){var V;Ni(C);let se=(V=C.querySelectorAll)===null||V===void 0?void 0:V.call(C,"template");se&&Cn(se,me=>{En(me.content)&&wt(me.content)})},Tn="table,tbody,thead,tfoot,tr,colgroup",ke="caption caption,caption col,caption colgroup,caption tbody,caption td,caption tfoot,caption th,caption thead,caption tr,td caption,td col,td colgroup,td tbody,td td,td tfoot,td th,td thead,td tr,th caption,th col,th colgroup,th tbody,th td,th tfoot,th th,th thead,th tr",Dn=yt({},["caption","colgroup","col","thead","tbody","tfoot","tr","td","th","style","script","template"]),_t=function(C){var V;if(pi==="application/xhtml+xml")return;let se=(V=C.querySelectorAll)===null||V===void 0?void 0:V.call(C,Tn);!se||se.length===0||Cn(se,me=>{Cn(Kh(m(me)),Ze=>{let it=b(Ze);if(!(it===Ut.text?on(ay,Ze.data):it===Ut.element&&!Dn[Ti(M(Ze))]))return;let qe=me;for(;qe&&Ti(M(qe))!=="table";)qe=qe===C?null:g(qe);let ot=qe&&qe!==C?g(qe):null;if(ot)try{ot.insertBefore(Ze,qe)}catch{}})})},_s=function(C){var V;if(pi==="application/xhtml+xml")return!1;let se=(V=C.querySelectorAll)===null||V===void 0?void 0:V.call(C,ke);if(!se||se.length===0)return!1;let me=!1;return Cn(se,Ze=>{if(me)return;let it=g(Ze),qe=it&&b(it)===Ut.element?x(it,"table,caption,td,th"):null;qe&&Ti(M(qe))!=="table"&&(me=!0)}),me},An="{}%$<",Xr="{}%>",Wi=function(C,V){return jn(C,"{")!==-1&&jn(V,"{")!==-1||jn(C,"}")!==-1&&jn(V,"}")!==-1||jn(C,"$")!==-1&&jn(V,"{")!==-1||jn(C,"<")!==-1&&jn(V,"%")!==-1||jn(C,"%")!==-1&&jn(V,">")!==-1},Ni=function(C){_t(C),C.normalize();let V=Nt(C,!0),se=null,me=[],Ze="",it="",qe=V.nextNode();for(;qe;){let ot=qe.data;if(on(km,ot)&&(ot=jr(ot,km,""),qe.data=ot),on(Nm,ot)&&(ot=Mt(ot),qe.data=ot),ot&&b(qe)===Ut.text){let js=ot[0],gr=ot.slice(-1);if(jn(An,gr)!==-1&&(Ze+=gr,_r(me,qe)),jn(Xr,js)!==-1&&(it+=js),se){let mi=se.data,ys=mi[mi.length-1]+ot[0];on(Nm,ys)&&(se.data=Mt(mi+ot[0]))}se=qe}qe=V.nextNode()}Wi(Ze,it)&&_s(C)&&Cn(me,ot=>{ot.data=jr(ot.data,ry,"")})},pt=function(C){let V=S?S(C):null;return typeof V!="string"||Zt(V)!=="form"?!1:typeof C.nodeName!="string"||typeof C.textContent!="string"||typeof C.removeChild!="function"||C.attributes!==v(C)||typeof C.removeAttribute!="function"||typeof C.removeAttributeNode!="function"||typeof C.getAttributeNode!="function"||typeof C.setAttribute!="function"||typeof C.namespaceURI!="string"||typeof C.insertBefore!="function"||typeof C.hasChildNodes!="function"||C.nodeType!==y(C)||C.childNodes!==m(C)},an=function(C){if(!y||typeof C!="object"||C===null)return null;try{let V=y(C);return typeof V=="number"?V:null}catch{return null}},En=function(C){return an(C)===Ut.documentFragment},St=function(C){return an(C)!==null};function Ct(_e,C,V){_e.length!==0&&Cn(_e,se=>{se.call(e,C,V,mr)})}let wi=function(C,V){let se=!!vy[V],me=!!_y[V];return!se&&!me&&!yy[V]||L(C)!==di?!1:se?C.hasChildNodes():St(C.firstElementChild)?!0:me&&typeof C.textContent=="string"&&on(Xh,C.textContent)},Oc=function(C,V,se,me){return!!(oe&&se===Ut.element&&!(V==="body"&&g(C)===me)&&C.hasChildNodes()&&!St(C.firstElementChild)&&on(Xh,C.textContent)&&on(Xh,C.innerHTML)||oe&&se===Ut.element&&wi(C,V)||se===Ut.processingInstruction||oe&&se===Ut.comment&&on(py,C.data))},Uc=function(C,V){if(C instanceof RegExp)return on(C,V);if(C instanceof Function){for(var se=arguments.length,me=new Array(se>2?se-2:0),Ze=2;Ze<se;Ze++)me[Ze-2]=arguments[Ze];return!!C(V,...me)}return!1},Ux=function(C,V,se){if(!Rt[V]&&Xp(V)&&Uc($t.tagNameCheck,V))return!1;if(Ae&&!Je[V]&&!Je[Ti(V)]){let me=g(C),Ze=m(C);if(Ze&&me&&C!==se){let it=Ze.length;for(let qe=it-1;qe>=0;--qe)me.insertBefore(Ze[qe],p(C))}}return be(C),!0},Wp=function(C,V,se,me){return C.length===0?V:V===se||V===me?So(V):V},mo=function(C,V){return C===V||g(C)!==null?!1:(Re&&We.neutralizeSubtree(C),We.unmarkVisited(C),!0)},Bx=function(C,V){if(We.markVisited(C),Ct(we.beforeSanitizeElements,C,null),mo(C,V))return!0;if(pt(C))return be(C),!0;let se=Zt(M(C)),me=b(C);if(ht=Wp(we.uponSanitizeElement,ht,Bn,Se),Ct(we.uponSanitizeElement,C,{tagName:se,allowedTags:ht}),mo(C,V))return!0;if(Oc(C,se,me,V))return be(C),!0;if((Rt[se]||!ht[se]&&!(ve&&ve(se)))&&Ux(C,se,V))return!0;if(me===Ut.element&&!Ne(C)||(se==="noscript"||se==="noembed"||se==="noframes")&&on(my,C.innerHTML))return be(C),!0;if(q&&me===Ut.text){let Ze=C.textContent,it=Mt(Ze);Ze!==it&&(_r(e.removed,{element:C.cloneNode()}),C.textContent=it)}return Ct(we.afterSanitizeElements,C,null),mo(C,V)},qp=function(C,V,se){if(Ot[V]||je(V,C)||Q&&(V==="id"||V==="name")&&(se in t||se in Lh))return!1;if(Ye&&on(bn,V)||Xe&&on(Yt,V))return!0;if(!(mt[V]||Jt&&Jt(V,C)))return Xp(C)&&Uc($t.tagNameCheck,C)&&Uc($t.attributeNameCheck,V,C)||V==="is"&&$t.allowCustomizedBuiltInElements&&Uc($t.tagNameCheck,se);if(Qt[V])return!0;let me=jr(se,Gt,"");return on(hn,me)||(V==="src"||V==="xlink:href"||V==="href")&&C!=="script"&&jn(se,"data:")===0&&Ce[C]||I&&!on(ni,me)?!0:!se},zx=yt({},["annotation-xml","color-profile","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","missing-glyph"]),Xp=function(C){return!zx[Ti(C)]&&on(fi,C)},Gx=function(C,V,se,me){if(k&&typeof u=="object"&&typeof u.getAttributeType=="function"&&!se)switch(u.getAttributeType(C,V)){case"TrustedHTML":return re(me);case"TrustedScriptURL":return ae(me)}return me},Hx=function(C,V,se,me){try{return se?C.setAttributeNS(se,V,me):C.setAttribute(V,me),pt(C)?(be(C),!1):!0}catch{return Be(V,C),!1}},jp=function(C,V){return oe&&on(gy,V)?!0:Ti(C)==="attributename"&&jn(V,"href")!==-1},Vx=function(C,V){if(Ct(we.beforeSanitizeAttributes,C,null),mo(C,V))return;let se=D(C);if(!se||pt(C))return;mt=Wp(we.uponSanitizeAttribute,mt,G,ee);let me={attrName:"",attrValue:"",keepAttr:!0,allowedAttributes:mt,forceKeepAttr:void 0},Ze=se.length,it=Zt(M(C));for(;Ze--;){let qe=se[Ze];if(!qe)continue;let ot=qe.name,js=qe.namespaceURI,gr=qe.value,mi=Zt(ot),ys=gr,kt=ot==="value"?ys:X_(ys),Ks=!1;if(me.attrName=mi,me.attrValue=kt,me.keepAttr=!0,me.forceKeepAttr=void 0,Ct(we.uponSanitizeAttribute,C,me),kt=me.attrValue,fe&&(mi==="id"||mi==="name")&&jn(kt,pe)!==0&&(Be(ot,C,qe),kt=pe+kt,Ks=!0),jp(ot,kt)){Be(ot,C,qe);continue}if(!me.forceKeepAttr){if(!me.keepAttr){Be(ot,C,qe);continue}if(!A&&on(Om,kt)){Be(ot,C,qe);continue}if(q&&(kt=Mt(kt)),!qp(it,mi,kt)){Be(ot,C,qe);continue}kt=Gx(it,mi,js,kt),kt!==ys&&Hx(C,ot,js,kt)&&Ks&&Tm(e.removed)}}Ct(we.afterSanitizeAttributes,C,null),mo(C,V)},Bc=function(C,V){Bx(C,V),Vx(C,V),En(C.content)&&Dh(C.content)},Kp=function(C){var V;if(!ht.selectedcontent&&!ve)return;let se=(V=C.querySelectorAll)===null||V===void 0?void 0:V.call(C,"selectedcontent");!se||se.length===0||Cn(Kh(se),me=>{let Ze=Nt(me),it=Ze.nextNode();for(;it=Ze.nextNode();)Bc(it,me)})},Yp=function(C){return Ge!==null&&Kr(Ge,C)},Dh=function(C){Ge&&Xc(Ge,C);let V=null,se=Nt(C);for(Ct(we.beforeSanitizeShadowDOM,C,null);V=se.nextNode();)if(Ct(we.uponSanitizeShadowNode,V,null),Bc(V,C),b(V)===Ut.element){let me=_(V);En(me)&&!Yp(me)&&(Nh(me),Dh(me))}Kp(C),q&&Ni(C),Ct(we.afterSanitizeShadowDOM,C,null)},Nh=function(C){let V=[{node:C,shadow:null}];for(;V.length>0;){let se=V.pop();if(se.shadow){Yp(se.shadow)||Dh(se.shadow);continue}let me=se.node,Ze=b(me)===Ut.element,it=m(me);if(it)for(let qe=it.length-1;qe>=0;--qe)V.push({node:it[qe],shadow:null});if(Ze){let qe=S?S(me):null;if(typeof qe=="string"&&Zt(qe)==="template"){let ot=me.content;En(ot)&&V.push({node:ot,shadow:null})}}if(Ze){let qe=_(me);En(qe)&&V.push({node:null,shadow:qe},{node:qe,shadow:null})}}},Wx=function(C){let V=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},se=null,me=null,Ze=null,it=null;if(C||(C=""),typeof C!="string"&&!St(C)&&(C=Z_(C),typeof C!="string"))throw Ki("dirty is not a string, aborting");if(!e.isSupported)return C;xe?(ht=Se,mt=ee):E(V),qr=mr,e.removed=[];let qe=Re&&typeof C!="string"&&St(C),ot=[],js=We.saveTracking();if(Ge=St(C)?qc():null,qe){We.neutralizePatchLinkage(C),ot=We.collectLiveNodes(C);let kt=M(C);if(typeof kt=="string"){let Ks=Zt(kt);if(!ht[Ks]||Rt[Ks])throw We.failClosed(C,ot),Ki("root node is forbidden and cannot be sanitized in-place")}if(pt(C))throw We.failClosed(C,ot),Ki("root node is clobbered and cannot be sanitized in-place");We.startTracking()}else if(St(C)){se=rt("<!---->");let kt=se.ownerDocument;me=kt.importNode(C,!0);let Ks=me.nodeType===Ut.element&&L(me)===di;Ks&&kt.body&&me.nodeName==="BODY"?(kt.documentElement.replaceChild(me,kt.body),se=me):Ks&&me.nodeName==="HTML"?(kt.replaceChild(me,kt.documentElement),se=me):se.appendChild(me),Nh(se)}else{if(!ge&&!q&&!ie&&C.indexOf("<")===-1)return Te(C);if(se=rt(C),!se)return ge?null:F?z:""}let gr=qe?C:se,mi=null;try{qe&&(mi=We.observeMirrorTargets(ot),Nh(C));let kt=Nt(gr);for(;Ze=kt.nextNode();)Bc(Ze,gr);qe?We.sanitizeUnvisitedNodes(C,ot):Kp(se)}catch(kt){throw qe&&We.failClosed(C,ot),kt}finally{mi&&We.neutralizeMirrorCopies(mi),We.restoreTracking(js)}if(qe){if(We.neutralizeDiscarded(C,ot))throw Ki("a node selected for removal could not be safely returned; refusing to sanitize in place");return q&&wt(C),C}if(ge){if(q&&wt(se),De)for(it=he.call(se.ownerDocument);se.firstChild;)it.appendChild(se.firstChild);else it=se;return(mt.shadowroot||mt.shadowrootmode)&&(it=at.call(n,it,!0)),it}q&&Ni(se);let ys=ie?se.outerHTML:se.innerHTML;return ie&&ht["!doctype"]&&se.ownerDocument&&se.ownerDocument.doctype&&se.ownerDocument.doctype.name&&on(hy,se.ownerDocument.doctype.name)&&(ys="<!DOCTYPE "+se.ownerDocument.doctype.name+`>
`+ys),Te(ys)};return e.sanitize=function(_e){let C=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},V=qr,se=ht,me=mt,Ze=e.removed,it=Ge;qr=null;try{return Wx(_e,C)}finally{qr=V,Ge=it,V&&(xe||E(V),ht=se,mt=me,e.removed=Ze)}},e.setConfig=function(){let _e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};E(_e),xe=!0,Se=ht,ee=mt},e.clearConfig=function(){mr=null,xe=!1,Se=null,ee=null,k=j,z=""},e.isValidAttribute=function(_e,C,V){mr||E({});let se=Zt(_e),me=Zt(C);return typeof V=="string"&&(jp(C,V)||!A&&on(Om,V))?!1:qp(se,me,V)},e.addHook=function(_e,C){typeof C=="function"&&Kn(we,_e)&&_r(we[_e],C)},e.removeHook=function(_e,C){if(Kn(we,_e)){if(C!==void 0){let V=G_(we[_e],C);return V===-1?void 0:H_(we[_e],V,1)[0]}return Tm(we[_e])}},e.removeHooks=function(_e){Kn(we,_e)&&(we[_e]=[])},e.removeAllHooks=function(){we=Um()},e}var Vm=Hm();var Xt=(i,e=i)=>{let t=document.createElement("canvas");return t.width=Math.max(1,Math.round(i)),t.height=Math.max(1,Math.round(e)),t};function Wm(i){return()=>{i|=0,i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Kc(i,e,t,n){let s=new Float32Array(i*i),r=0;for(let c=0,l=1,u=e;c<t;c++,l*=.55,u*=2){let h=Wm(n+c*97),f=Float32Array.from({length:u*u},h),d=u/i;r+=l;for(let p=0;p<i;p++){let x=p*d,m=Math.floor(x)%u,g=(m+1)%u,_=x%1;_=_*_*(3-2*_);for(let v=0;v<i;v++){let y=v*d,S=Math.floor(y)%u,w=(S+1)%u,b=y%1;b=b*b*(3-2*b);let M=f[m*u+S],R=f[m*u+w],T=f[g*u+S],P=f[g*u+w];s[p*i+v]+=l*(M+(R-M)*b+(T-M)*_+(M-R-T+P)*b*_)}}}let a=1e9,o=-1e9;for(let c of s)c<a&&(a=c),c>o&&(o=c);for(let c=0;c<s.length;c++)s[c]=(s[c]-a)/(o-a);return s}function wy(i,e,t){let n=Wm(t),s=Array.from({length:e*e},(o,c)=>[(c%e+n())/e,(Math.floor(c/e)+n())/e]),r=new Float32Array(i*i),a=Kc(i,8,3,t+5);for(let o=0;o<i;o++)for(let c=0;c<i;c++){let l=(a[o*i+c]-.5)*.09,u=((c/i+l)%1+1)%1,h=((o/i-l)%1+1)%1,f=Math.floor(u*e),d=Math.floor(h*e),p=9,x=9;for(let m=-1;m<2;m++)for(let g=-1;g<2;g++){let _=f+g,v=d+m,y=s[(v+e)%e*e+(_+e)%e],S=y[0]+Math.floor(_/e)-u,w=y[1]+Math.floor(v/e)-h,b=S*S+w*w;b<p?(x=p,p=b):b<x&&(x=b)}r[o*i+c]=Math.min(1,(Math.sqrt(x)-Math.sqrt(p))*e*1.6)}return r}var Jh=new Map,Ss=(i,e)=>(Jh.has(i)||Jh.set(i,e()),Jh.get(i)),vs=i=>Ss("field-"+i,()=>i==="crack"?wy(512,11,7):i==="wear"?Kc(512,6,5,31):i==="grain"?Kc(512,128,2,53):Kc(512,3,2,71));function yr(i,e){let t=Math.round(e*20);return Ss(i+t,()=>{let n=Xt(512),s=n.getContext("2d"),r=s.createImageData(512,512),a=r.data,o=t/20,c=vs(i),l=vs(i==="crack"?"wear":"grain"),u=i==="fade"?null:vs("patch");for(let h=0;h<c.length;h++){let f;i==="crack"?f=1-Math.min(1,c[h]/(.02+o*.2*(u[h]*1.2+l[h]*.5))):i==="wear"?f=Math.min(1,Math.max(0,(c[h]*.7+l[h]*.3-(1-o*.62))*9)):f=Math.min(1,Math.max(0,(c[h]-(1-o*.55))*6)),a[h*4+3]=f*255}return s.putImageData(r,0,0),n})}var Ty="stak-mockups",Zh=null;function Ay(){return Zh||=new Promise((i,e)=>{let t=indexedDB.open(Ty,1);t.onupgradeneeded=()=>{for(let n of["projects","art","handoff"])t.result.objectStoreNames.contains(n)||t.result.createObjectStore(n)},t.onsuccess=()=>{t.result.onversionchange=()=>{t.result.close(),Zh=null},i(t.result)},t.onerror=()=>{Zh=null,e(t.error)}})}var Mo=async(i,e,t)=>{let n=await Ay();return new Promise((s,r)=>{let a=n.transaction(i,e),o=t(a.objectStore(i));a.oncomplete=()=>s(o?.result),a.onerror=a.onabort=()=>r(a.error||Error("Storage failed"))})},Yc={get:(i,e)=>Mo(i,"readonly",t=>t.get(e)),put:(i,e,t)=>Mo(i,"readwrite",n=>n.put(t,e)),drop:(i,e)=>Mo(i,"readwrite",t=>t.delete(e)),all:i=>Mo(i,"readonly",e=>e.getAll()),keys:i=>Mo(i,"readonly",e=>e.getAllKeys())};var Jc=class extends Error{constructor(e,t={}){super(e),Object.assign(this,t)}};async function vr(i,e={}){let t;try{t=await fetch(i,e)}catch{throw new Jc("STAK can\u2019t be reached. Your work is kept in this browser.",{offline:!0})}let n=t.headers.get("content-type")||"";if(t.ok)return n.includes("json")?t.json():t.blob();let s=n.includes("json")?await t.json():{message:await t.text()};throw new Jc(s.message||"Could not save.",{status:t.status,...s})}var wo=(i,e)=>vr("/api/mockups",{method:i,headers:{"Content-Type":"application/json"},body:JSON.stringify(e)}),Ey={list:()=>vr("/api/mockups"),load:i=>vr("/api/mockups?id="+i),save:i=>wo("POST",i),remove:i=>wo("DELETE",{id:i}),shelve:(i,e)=>wo("POST",{id:i,shelf:e}),keep:(i,e)=>wo("POST",{id:i,keep:e}),versions:i=>vr("/api/mockups?versions&id="+i),version:(i,e)=>vr("/api/mockups?id="+i+"&version="+e),dropVersion:(i,e)=>wo("DELETE",{id:i,version:e}),art:i=>vr("/api/mockup-art?id="+i),addArt:(i,e,t)=>vr("/api/mockup-art?id="+i+(t?"&paint":""),{method:"POST",headers:{"Content-Type":e.type},body:e})};async function qm(i){let e=await Yc.get("art",i).catch(()=>null);if(e)return e;let t=await Ey.art(i);return Yc.put("art",i,t).catch(()=>{}),t}var Ry="image/png,image/jpeg,image/webp,image/svg+xml,.svg",_E=Ry+",.psd,.tif,.tiff,.pdf,image/tiff,application/pdf,image/vnd.adobe.photoshop",Cy=async(i,e=16)=>new Uint8Array(await i.slice(0,e).arrayBuffer());async function Py(i){let e=await Cy(i),t=(n,...s)=>s.every((r,a)=>e[n+a]===r);return t(0,137,80,78,71)?"image/png":t(0,255,216,255)?"image/jpeg":t(0,82,73,70,70)&&t(8,87,69,66,80)?"image/webp":i.type==="image/svg+xml"||/\.svg$/i.test(i.name||"")?"image/svg+xml":""}var $h=i=>new Promise((e,t)=>{let n=URL.createObjectURL(i),s=new Image;s.onload=()=>e(s),s.onerror=()=>t(Error("broken")),s.src=n,s.done=()=>URL.revokeObjectURL(n)});async function Iy(i){if(i.size>6e7)throw Error("is over 60 MB. Save a simpler SVG or a PNG.");let e=new DOMParser().parseFromString(await i.text(),"image/svg+xml"),t={};if(e.querySelector("parsererror")||e.documentElement.localName!=="svg")throw Error("is not a drawing that can be read.");let n=[];for(let a of e.querySelectorAll("image")){let o=(a.getAttribute("href")||a.getAttribute("xlink:href")||"").replace(/\s/g,"");if(!/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(o))continue;let c=e.createElementNS("http://www.w3.org/2000/svg","rect");for(let l of["x","y","width","height","transform","opacity","style","class","data-name","clip-path","preserveAspectRatio"])a.hasAttribute(l)&&c.setAttribute(l,a.getAttribute(l));c.setAttribute("data-kept",n.push(o)-1),a.replaceWith(c)}for(let a=0,o=3e3,c=0;c<6;c++){let l=[...e.querySelectorAll("use")];if(!l.length)break;for(let u of l){let h=(u.getAttribute("href")||u.getAttribute("xlink:href")||"").trim(),f=h.startsWith("#")&&e.getElementById(h.slice(1));if(!f||f.contains(u)||(o-=f.querySelectorAll("*").length+1)<0||++a>1500){t.use=(t.use||0)+1,u.remove();continue}let d=e.createElementNS("http://www.w3.org/2000/svg","g");for(let x of u.attributes)["x","y","width","height","href","xlink:href","id"].includes(x.name)||d.setAttribute(x.name,x.value);d.setAttribute("transform",(u.getAttribute("transform")||"")+" translate("+(parseFloat(u.getAttribute("x"))||0)+" "+(parseFloat(u.getAttribute("y"))||0)+")");let p=f.cloneNode(!0);p.removeAttribute("id");for(let x of p.querySelectorAll("[id]"))x.removeAttribute("id");if(p.localName==="symbol"){let x=e.createElementNS("http://www.w3.org/2000/svg","g");x.append(...p.childNodes),d.append(x)}else d.append(p);u.replaceWith(d)}}for(let[a,o]of[["image","image,feImage"],["link","foreignObject"],["animate","animate,animateTransform,animateMotion,set"]]){let c=e.querySelectorAll(o).length;c&&(t[a]=c)}let s=new XMLSerializer().serializeToString(e);if(s.length>5e6)throw Error("has too much detail. Save a simpler SVG or a PNG.");let r=Vm.sanitize(s,{USE_PROFILES:{svg:!0,svgFilters:!0},FORBID_TAGS:["foreignObject","script","a","image","feImage","use"],FORBID_ATTR:["href","xlink:href"],RETURN_DOM:!0}).querySelector("svg");if(!r)throw Error("is not a drawing that can be read.");for(let a of r.querySelectorAll("style"))a.textContent=a.textContent.replace(/@import[^;]*;?|url\((?!\s*['"]?#)[^)]*\)/gi,"");for(let a of r.querySelectorAll("*"))for(let o of[...a.attributes])/url\((?!\s*['"]?#)/i.test(o.value)&&a.removeAttribute(o.name);for(let a of r.querySelectorAll("[data-kept]")){let o=n[a.getAttribute("data-kept")];if(!o){a.remove();continue}let c=document.createElementNS("http://www.w3.org/2000/svg","image");for(let l of a.attributes)l.name!=="data-kept"&&c.setAttribute(l.name,l.value);c.setAttribute("href",o),a.replaceWith(c)}return{clean:r,lost:t}}async function Ly(i){let{clean:e,lost:t}=await Iy(i),n=(e.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number),s=parseFloat(e.getAttribute("width"))||n[2]||1e3,r=parseFloat(e.getAttribute("height"))||n[3]||s,a=n.length===4&&n.every(Number.isFinite)&&n[2]>0&&n[3]>0?[n[2],n[3]]:[s,r],o=4096/Math.max(...a);e.getAttribute("viewBox")||e.setAttribute("viewBox","0 0 "+s+" "+r),e.setAttribute("xmlns","http://www.w3.org/2000/svg"),e.setAttribute("width",a[0]*o),e.setAttribute("height",a[1]*o);let c=await $h(new Blob([new XMLSerializer().serializeToString(e)],{type:"image/svg+xml"})),l=Xt(a[0]*o,a[1]*o);return l.getContext("2d").drawImage(c,0,0,l.width,l.height),c.done(),{blob:await new Promise((h,f)=>l.toBlob(d=>d?h(d):f(Error("could not be drawn.")),"image/png")),lost:t}}function Dy(i){let e=Xt(Math.min(256,i.width),Math.min(256,i.height)),t=e.getContext("2d",{willReadFrequently:!0});t.drawImage(i,0,0,e.width,e.height);let n=t.getImageData(0,0,e.width,e.height).data;for(let s=3;s<n.length;s+=4)if(n[s]<250)return!0;return!1}async function Xm(i,{painted:e=!1}={}){let t=await Py(i);if(!t)throw Error("is not a PNG, JPG, WebP or SVG file.");if(i.size>(e?fn.paintBytes:fn.artBytes))throw Error("is over 25 MB.");let n=i.type===t?i:new Blob([i],{type:t}),s;t==="image/svg+xml"&&({blob:n,lost:s}=await Ly(i));let r;try{r=await $h(n)}catch{throw Error("could not be opened. It may be damaged.")}let a=r.naturalWidth,o=r.naturalHeight;if(!a||!o||a*o>fn.artPixels||Math.max(a,o)>fn.artSide)throw r.done(),Error("is larger than 64 megapixels.");let c=t!=="image/jpeg"&&Dy(r);return r.done(),{lost:s,info:{name:(i.name||"Pasted artwork").slice(0,120),type:t,w:a,h:o,size:i.size,alpha:c},blob:new Blob([await n.arrayBuffer()],{type:n.type})}}var Zc=class{constructor(e){this.map=new Map,this.blobs=new Map,this.urls=new Map,this.ready=e,this.info={}}async keep(e){let t=ji();return this.blobs.set(t,e),await Yc.put("art",t,e).catch(()=>{}),t}get=e=>{let t=this.map.get(e);return t?.width?t:(t||this.load(e),null)};load(e){let t=this.source(e).then(async n=>{let s=await $h(n);s.done();let r=Math.max(s.naturalWidth,s.naturalHeight)>4096?4096/Math.max(s.naturalWidth,s.naturalHeight):1,a=Xt(s.naturalWidth*r,s.naturalHeight*r),o=a.getContext("2d");return o.imageSmoothingQuality="high",o.drawImage(s,0,0,a.width,a.height),this.map.set(e,a),this.ready(e),a}).catch(()=>{this.map.set(e,{failed:!0}),this.ready(e,!0)});return this.map.set(e,t),t}async source(e){let t=this.info[e]?.src;if(t)return(await fetch(t)).blob();let n=this.blobs.get(e)||await qm(e);return this.blobs.set(e,n),n}all(e){return Promise.all(e.map(t=>{let n=this.map.get(t);return n?.width||n?.then?n:this.load(t)}))}async url(e){return this.info[e]?.src?this.info[e].src:(this.urls.has(e)||this.urls.set(e,URL.createObjectURL(await this.source(e))),this.urls.get(e))}failed(e){return!!this.map.get(e)?.failed}};var Vg=0,Vf=1,Wg=2;var Nr=1,qg=2,Da=3,ei=0,Sn=1,Wn=2,kr=0,Na=1,Wf=2,qf=3,Xf=4,Xg=5;var Fr=100,jg=101,Kg=102,Yg=103,Jg=104,Zg=200,$g=201,Qg=202,e0=203,jf=204,Kf=205,t0=206,n0=207,i0=208,s0=209,r0=210,a0=211,o0=212,c0=213,l0=214,Dl=0,Nl=1,kl=2,da=3,Fl=4,Ol=5,Ul=6,Bl=7,Yf=0,u0=1,h0=2,cs=0,Jf=1,Zf=2,$f=3,Qf=4,ed=5,td=6,nc=7,Cf="attached",f0="detached",nd=300,Hs=301,rr=302,ic=303,sc=304,es=1e3,Ri=1001,pa=1002,Wt=1003,ka=1004;var rc=1005;var cn=1006,nu=1007;var li=1008;var ui=1009,id=1010,sd=1011,Fa=1012,iu=1013,Ii=1014,kn=1015,Gi=1016,su=1017,ru=1018,Or=1020,rd=35902,ad=35899,od=1021,cd=1022,ai=1023,ts=1026,ls=1027,au=1028,ac=1029,ar=1030,ou=1031;var cu=1033,oc=33776,cc=33777,lc=33778,uc=33779,lu=35840,uu=35841,hu=35842,fu=35843,du=36196,pu=37492,mu=37496,gu=37488,bu=37489,hc=37490,xu=37491,_u=37808,yu=37809,vu=37810,Su=37811,Mu=37812,wu=37813,Tu=37814,Au=37815,Eu=37816,Ru=37817,Cu=37818,Pu=37819,Iu=37820,Lu=37821,Du=36492,Nu=36494,ku=36495,Fu=36283,Ou=36284,fc=36285,Uu=36286;var Er=2300,Rr=2301,Il=2302,Pf=2303,If=2400,Lf=2401,Df=2402,d0=2500;var ld=0,dc=1,Oa=2,p0=3200;var Bu=0,zu=1,hi="",tn="srgb",Zn="srgb-linear",Oo="linear",Pt="srgb";var Ll=7680;var m0=519,g0=512,b0=513,x0=514,ud=515,_0=516,y0=517,hd=518,fd=519,dd=35044;var pd="300 es",Ci=2e3,ma=2001;function Ny(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function jm(i,e){let t=i.length;for(i.push(e);t>0;){let n=t-1>>1;if(i[n]<=e)break;i[t]=i[n],t=n}i[t]=e}function Km(i){let e=i[0],t=i.pop(),n=i.length;if(n===0)return e;let s=0,r;for(;(r=2*s+1)<n&&(r+1<n&&i[r+1]<i[r]&&r++,!(i[r]>=t));)i[s]=i[r],s=r;return i[s]=t,e}var ky={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(ky.Float16Array=Float16Array);function Fy(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ga(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function v0(){let i=ga("canvas");return i.style.display="block",i}var Ym={},ba=null;function Uo(...i){let e="THREE."+i.shift();ba?ba("log",e,...i):console.log(e,...i)}function S0(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function He(...i){i=S0(i);let e="THREE."+i.shift();if(ba)ba("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ke(...i){i=S0(i);let e="THREE."+i.shift();if(ba)ba("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Pi(...i){let e=i.join(" ");e in Ym||(Ym[e]=!0,He(...i))}function M0(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var w0={[Dl]:Dl,[kl]:Ul,[Fl]:Fl,[da]:Ol,[Nl]:Nl,[Ul]:kl,[Bl]:Bl,[Ol]:da},ns=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Gn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Jm=1234567,ko=Math.PI/180,Cr=180/Math.PI;function us(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Gn[i&255]+Gn[i>>8&255]+Gn[i>>16&255]+Gn[i>>24&255]+"-"+Gn[e&255]+Gn[e>>8&255]+"-"+Gn[e>>16&15|64]+Gn[e>>24&255]+"-"+Gn[t&63|128]+Gn[t>>8&255]+"-"+Gn[t>>16&255]+Gn[t>>24&255]+Gn[n&255]+Gn[n>>8&255]+Gn[n>>16&255]+Gn[n>>24&255]).toLowerCase()}function tt(i,e,t){return Math.max(e,Math.min(t,i))}function md(i,e){return(i%e+e)%e}function Oy(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Uy(i,e,t){return i!==e?(t-i)/(e-i):0}function Fo(i,e,t){return(1-t)*i+t*e}function By(i,e,t,n){return Fo(i,e,1-Math.exp(-t*n))}function zy(i,e=1){return e-Math.abs(md(i,e*2)-e)}function Gy(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Hy(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Vy(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Wy(i,e){return i+Math.random()*(e-i)}function qy(i){return i*(.5-Math.random())}function Xy(i){i!==void 0&&(Jm=i);let e=Jm+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function jy(i){return i*ko}function Ky(i){return i*Cr}function Yy(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Jy(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function pc(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Zy(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),l=r((e+n)/2),u=a((e+n)/2),h=r((e-n)/2),f=a((e-n)/2),d=r((n-e)/2),p=a((n-e)/2);switch(s){case"XYX":i.set(o*u,c*h,c*f,o*l);break;case"YZY":i.set(c*f,o*u,c*h,o*l);break;case"ZXZ":i.set(c*h,c*f,o*u,o*l);break;case"XZX":i.set(o*u,c*p,c*d,o*l);break;case"YXY":i.set(c*d,o*u,c*p,o*l);break;case"ZYZ":i.set(c*p,c*d,o*u,o*l);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function gd(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Gu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function bd(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Gu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Hu={DEG2RAD:ko,RAD2DEG:Cr,generateUUID:us,clamp:tt,euclideanModulo:md,mapLinear:Oy,inverseLerp:Uy,lerp:Fo,damp:By,pingpong:zy,smoothstep:Gy,smootherstep:Hy,randInt:Vy,randFloat:Wy,randFloatSpread:qy,seededRandom:Xy,degToRad:jy,radToDeg:Ky,isPowerOfTwo:Yy,ceilPowerOfTwo:Jy,floorPowerOfTwo:pc,setQuaternionFromProperEuler:Zy,normalize:bd,denormalize:gd},Ve=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(tt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(tt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},_i=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],f=r[a+0],d=r[a+1],p=r[a+2],x=r[a+3];if(h!==x||c!==f||l!==d||u!==p){let m=c*f+l*d+u*p+h*x;m<0&&(f=-f,d=-d,p=-p,x=-x,m=-m);let g=1-o;if(m<.9995){let _=Math.acos(m),v=Math.sin(_);g=Math.sin(g*_)/v,o=Math.sin(o*_)/v,c=c*g+f*o,l=l*g+d*o,u=u*g+p*o,h=h*g+x*o}else{c=c*g+f*o,l=l*g+d*o,u=u*g+p*o,h=h*g+x*o;let _=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=_,l*=_,u*=_,h*=_}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[a],f=r[a+1],d=r[a+2],p=r[a+3];return e[t]=o*p+u*h+c*d-l*f,e[t+1]=c*p+u*f+l*h-o*d,e[t+2]=l*p+u*d+o*f-c*h,e[t+3]=u*p-o*h-c*f-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(s/2),h=o(r/2),f=c(n/2),d=c(s/2),p=c(r/2);switch(a){case"XYZ":this._x=f*u*h+l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h-f*d*p;break;case"YXZ":this._x=f*u*h+l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h+f*d*p;break;case"ZXY":this._x=f*u*h-l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h-f*d*p;break;case"ZYX":this._x=f*u*h-l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h+f*d*p;break;case"YZX":this._x=f*u*h+l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h-f*d*p;break;case"XZY":this._x=f*u*h-l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h+f*d*p;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],u=t[6],h=t[10],f=n+o+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-c)*d,this._y=(r-l)*d,this._z=(a-s)*d}else if(n>o&&n>h){let d=2*Math.sqrt(1+n-o-h);this._w=(u-c)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+l)/d}else if(o>h){let d=2*Math.sqrt(1+o-n-h);this._w=(r-l)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+h-n-o);this._w=(a-s)/d,this._x=(r+l)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(tt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-n*l,this._z=r*u+a*l+n*c-s*o,this._w=a*u-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,t=Math.sin(t*l)/u,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Zm.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Zm.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),u=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+c*l+a*h-o*u,this.y=n+c*u+o*l-r*h,this.z=s+c*h+r*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(tt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Qh.copy(this).projectOnVector(e),this.sub(Qh)}reflect(e){return this.sub(Qh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(tt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Qh=new N,Zm=new _i,Qe=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let u=this.elements;return u[0]=e,u[1]=s,u[2]=o,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],h=n[7],f=n[2],d=n[5],p=n[8],x=s[0],m=s[3],g=s[6],_=s[1],v=s[4],y=s[7],S=s[2],w=s[5],b=s[8];return r[0]=a*x+o*_+c*S,r[3]=a*m+o*v+c*w,r[6]=a*g+o*y+c*b,r[1]=l*x+u*_+h*S,r[4]=l*m+u*v+h*w,r[7]=l*g+u*y+h*b,r[2]=f*x+d*_+p*S,r[5]=f*m+d*v+p*w,r[8]=f*g+d*y+p*b,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8];return t*a*u-t*o*l-n*r*u+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=u*a-o*l,f=o*c-u*r,d=l*r-a*c,p=t*h+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return e[0]=h*x,e[1]=(s*l-u*n)*x,e[2]=(o*n-s*a)*x,e[3]=f*x,e[4]=(u*t-s*c)*x,e[5]=(s*r-o*t)*x,e[6]=d*x,e[7]=(n*c-l*t)*x,e[8]=(a*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return Pi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ef.makeScale(e,t)),this}rotate(e){return Pi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ef.makeRotation(-e)),this}translate(e,t){return Pi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ef.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ef=new Qe,$m=new Qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Qm=new Qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function $y(){let i={enabled:!0,workingColorSpace:Zn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Pt&&(s.r=Cs(s.r),s.g=Cs(s.g),s.b=Cs(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Pt&&(s.r=fa(s.r),s.g=fa(s.g),s.b=fa(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===hi?Oo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Zn]:{primaries:e,whitePoint:n,transfer:Oo,toXYZ:$m,fromXYZ:Qm,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:tn},outputColorSpaceConfig:{drawingBufferColorSpace:tn}},[tn]:{primaries:e,whitePoint:n,transfer:Pt,toXYZ:$m,fromXYZ:Qm,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:tn}}}),i}var ct=$y();function Cs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function fa(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Jr,zl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Jr===void 0&&(Jr=ga("canvas")),Jr.width=e.width,Jr.height=e.height;let s=Jr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Jr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ga("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Cs(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Cs(t[n]/255)*255):t[n]=Cs(t[n]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Qy=0,xa=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Qy++}),this.uuid=us(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(tf(s[a].image)):r.push(tf(s[a]))}else r=tf(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function tf(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?zl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}var ev=0,nf=new N,vn=class i extends ns{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Ri,s=Ri,r=cn,a=li,o=ai,c=ui,l=i.DEFAULT_ANISOTROPY,u=hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ev++}),this.uuid=us(),this.name="",this.source=new xa(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ve(0,0),this.repeat=new Ve(1,1),this.center=new Ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Qe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(nf).x}get height(){return this.source.getSize(nf).y}get depth(){return this.source.getSize(nf).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==nd)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case es:e.x=e.x-Math.floor(e.x);break;case Ri:e.x=e.x<0?0:1;break;case pa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case es:e.y=e.y-Math.floor(e.y);break;case Ri:e.y=e.y<0?0:1;break;case pa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};vn.DEFAULT_IMAGE=null;vn.DEFAULT_MAPPING=nd;vn.DEFAULT_ANISOTROPY=1;var gt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=tt(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],u=c[4],h=c[8],f=c[1],d=c[5],p=c[9],x=c[2],m=c[6],g=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+x)<.1&&Math.abs(p+m)<.1&&Math.abs(l+d+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,y=(d+1)/2,S=(g+1)/2,w=(u+f)/4,b=(h+x)/4,M=(p+m)/4;return v>y&&v>S?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=w/n,r=b/n):y>S?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=w/s,r=M/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=b/r,s=M/r),this.set(n,s,r,t),this}let _=Math.sqrt((m-p)*(m-p)+(h-x)*(h-x)+(f-u)*(f-u));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(h-x)/_,this.z=(f-u)/_,this.w=Math.acos((l+d+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=tt(this.x,e.x,t.x),this.y=tt(this.y,e.y,t.y),this.z=tt(this.z,e.z,t.z),this.w=tt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=tt(this.x,e,t),this.y=tt(this.y,e,t),this.z=tt(this.z,e,t),this.w=tt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(tt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Gl=class extends ns{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new gt(0,0,e,t),this.scissorTest=!1,this.viewport=new gt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new vn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:cn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new xa(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},yi=class extends Gl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Bo=class extends vn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Wt,this.minFilter=Wt,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Hl=class extends vn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Wt,this.minFilter=Wt,this.wrapR=Ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var ze=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,c,l,u,h,f,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,u,h,f,d,p,x,m)}set(e,t,n,s,r,a,o,c,l,u,h,f,d,p,x,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=l,g[6]=u,g[10]=h,g[14]=f,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Zr.setFromMatrixColumn(e,0).length(),r=1/Zr.setFromMatrixColumn(e,1).length(),a=1/Zr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=a*u,d=a*h,p=o*u,x=o*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=d+p*l,t[5]=f-x*l,t[9]=-o*c,t[2]=x-f*l,t[6]=p+d*l,t[10]=a*c}else if(e.order==="YXZ"){let f=c*u,d=c*h,p=l*u,x=l*h;t[0]=f+x*o,t[4]=p*o-d,t[8]=a*l,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=d*o-p,t[6]=x+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*u,d=c*h,p=l*u,x=l*h;t[0]=f-x*o,t[4]=-a*h,t[8]=p+d*o,t[1]=d+p*o,t[5]=a*u,t[9]=x-f*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*u,d=a*h,p=o*u,x=o*h;t[0]=c*u,t[4]=p*l-d,t[8]=f*l+x,t[1]=c*h,t[5]=x*l+f,t[9]=d*l-p,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,d=a*l,p=o*c,x=o*l;t[0]=c*u,t[4]=x-f*h,t[8]=p*h+d,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-l*u,t[6]=d*h+p,t[10]=f-x*h}else if(e.order==="XZY"){let f=a*c,d=a*l,p=o*c,x=o*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=f*h+x,t[5]=a*u,t[9]=d*h-p,t[2]=p*h-d,t[6]=o*u,t[10]=x*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(tv,e,nv)}lookAt(e,t,n){let s=this.elements;return bi.subVectors(e,t),bi.lengthSq()===0&&(bi.z=1),bi.normalize(),Js.crossVectors(n,bi),Js.lengthSq()===0&&(Math.abs(n.z)===1?bi.x+=1e-4:bi.z+=1e-4,bi.normalize(),Js.crossVectors(n,bi)),Js.normalize(),$c.crossVectors(bi,Js),s[0]=Js.x,s[4]=$c.x,s[8]=bi.x,s[1]=Js.y,s[5]=$c.y,s[9]=bi.y,s[2]=Js.z,s[6]=$c.z,s[10]=bi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],h=n[5],f=n[9],d=n[13],p=n[2],x=n[6],m=n[10],g=n[14],_=n[3],v=n[7],y=n[11],S=n[15],w=s[0],b=s[4],M=s[8],R=s[12],T=s[1],P=s[5],L=s[9],D=s[13],k=s[2],z=s[6],j=s[10],W=s[14],O=s[3],H=s[7],Z=s[11],re=s[15];return r[0]=a*w+o*T+c*k+l*O,r[4]=a*b+o*P+c*z+l*H,r[8]=a*M+o*L+c*j+l*Z,r[12]=a*R+o*D+c*W+l*re,r[1]=u*w+h*T+f*k+d*O,r[5]=u*b+h*P+f*z+d*H,r[9]=u*M+h*L+f*j+d*Z,r[13]=u*R+h*D+f*W+d*re,r[2]=p*w+x*T+m*k+g*O,r[6]=p*b+x*P+m*z+g*H,r[10]=p*M+x*L+m*j+g*Z,r[14]=p*R+x*D+m*W+g*re,r[3]=_*w+v*T+y*k+S*O,r[7]=_*b+v*P+y*z+S*H,r[11]=_*M+v*L+y*j+S*Z,r[15]=_*R+v*D+y*W+S*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],u=e[2],h=e[6],f=e[10],d=e[14],p=e[3],x=e[7],m=e[11],g=e[15],_=c*d-l*f,v=o*d-l*h,y=o*f-c*h,S=a*d-l*u,w=a*f-c*u,b=a*h-o*u;return t*(x*_-m*v+g*y)-n*(p*_-m*S+g*w)+s*(p*v-x*S+g*b)-r*(p*y-x*w+m*b)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],u=e[10];return t*(a*u-o*l)-n*(r*u-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=e[9],f=e[10],d=e[11],p=e[12],x=e[13],m=e[14],g=e[15],_=t*o-n*a,v=t*c-s*a,y=t*l-r*a,S=n*c-s*o,w=n*l-r*o,b=s*l-r*c,M=u*x-h*p,R=u*m-f*p,T=u*g-d*p,P=h*m-f*x,L=h*g-d*x,D=f*g-d*m,k=_*D-v*L+y*P+S*T-w*R+b*M;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/k;return e[0]=(o*D-c*L+l*P)*z,e[1]=(s*L-n*D-r*P)*z,e[2]=(x*b-m*w+g*S)*z,e[3]=(f*w-h*b-d*S)*z,e[4]=(c*T-a*D-l*R)*z,e[5]=(t*D-s*T+r*R)*z,e[6]=(m*y-p*b-g*v)*z,e[7]=(u*b-f*y+d*v)*z,e[8]=(a*L-o*T+l*M)*z,e[9]=(n*T-t*L-r*M)*z,e[10]=(p*w-x*y+g*_)*z,e[11]=(h*y-u*w-d*_)*z,e[12]=(o*R-a*P-c*M)*z,e[13]=(t*P-n*R+s*M)*z,e[14]=(x*v-p*S-m*_)*z,e[15]=(u*S-h*v+f*_)*z,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,u=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+n,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,u=a+a,h=o+o,f=r*l,d=r*u,p=r*h,x=a*u,m=a*h,g=o*h,_=c*l,v=c*u,y=c*h,S=n.x,w=n.y,b=n.z;return s[0]=(1-(x+g))*S,s[1]=(d+y)*S,s[2]=(p-v)*S,s[3]=0,s[4]=(d-y)*w,s[5]=(1-(f+g))*w,s[6]=(m+_)*w,s[7]=0,s[8]=(p+v)*b,s[9]=(m-_)*b,s[10]=(1-(f+x))*b,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Zr.set(s[0],s[1],s[2]).length(),o=Zr.set(s[4],s[5],s[6]).length(),c=Zr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Fi.copy(this);let l=1/a,u=1/o,h=1/c;return Fi.elements[0]*=l,Fi.elements[1]*=l,Fi.elements[2]*=l,Fi.elements[4]*=u,Fi.elements[5]*=u,Fi.elements[6]*=u,Fi.elements[8]*=h,Fi.elements[9]*=h,Fi.elements[10]*=h,t.setFromRotationMatrix(Fi),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=Ci,c=!1){let l=this.elements,u=2*r/(t-e),h=2*r/(n-s),f=(t+e)/(t-e),d=(n+s)/(n-s),p,x;if(c)p=r/(a-r),x=a*r/(a-r);else if(o===Ci)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===ma)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Ci,c=!1){let l=this.elements,u=2/(t-e),h=2/(n-s),f=-(t+e)/(t-e),d=-(n+s)/(n-s),p,x;if(c)p=1/(a-r),x=a/(a-r);else if(o===Ci)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===ma)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=h,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Zr=new N,Fi=new ze,tv=new N(0,0,0),nv=new N(1,1,1),Js=new N,$c=new N,bi=new N,eg=new ze,tg=new _i,zi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-tt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(tt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-tt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(tt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-tt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return eg.makeRotationFromQuaternion(e),this.setFromRotationMatrix(eg,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return tg.setFromEuler(this),this.setFromQuaternion(tg,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};zi.DEFAULT_ORDER="XYZ";var _a=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},iv=0,ng=new N,$r=new _i,Ms=new ze,Qc=new N,To=new N,sv=new N,rv=new _i,ig=new N(1,0,0),sg=new N(0,1,0),rg=new N(0,0,1),ag={type:"added"},av={type:"removed"},Qr={type:"childadded",child:null},sf={type:"childremoved",child:null},rf=!0,af=!0,ln=class i extends ns{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:iv++}),this.uuid=us(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new N,t=new zi,n=new _i,s=new N(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ze},normalMatrix:{value:new Qe}}),this.matrix=new ze,this.matrixWorld=new ze,this.matrixAutoUpdate=rf,this.matrixWorldAutoUpdate=af,this.matrixWorldNeedsUpdate=!1,this.layers=new _a,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return $r.setFromAxisAngle(e,t),this.quaternion.multiply($r),this}rotateOnWorldAxis(e,t){return $r.setFromAxisAngle(e,t),this.quaternion.premultiply($r),this}rotateX(e){return this.rotateOnAxis(ig,e)}rotateY(e){return this.rotateOnAxis(sg,e)}rotateZ(e){return this.rotateOnAxis(rg,e)}translateOnAxis(e,t){return ng.copy(e).applyQuaternion(this.quaternion),this.position.add(ng.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ig,e)}translateY(e){return this.translateOnAxis(sg,e)}translateZ(e){return this.translateOnAxis(rg,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ms.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Qc.copy(e):Qc.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),To.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ms.lookAt(To,Qc,this.up):Ms.lookAt(Qc,To,this.up),this.quaternion.setFromRotationMatrix(Ms),s&&(Ms.extractRotation(s.matrixWorld),$r.setFromRotationMatrix(Ms),this.quaternion.premultiply($r.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ke("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ag),Qr.child=e,this.dispatchEvent(Qr),Qr.child=null):Ke("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(av),sf.child=e,this.dispatchEvent(sf),sf.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ms.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ms.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ms),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ag),Qr.child=e,this.dispatchEvent(Qr),Qr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(To,e,sv),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(To,rv,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),u=a(e.images),h=a(e.shapes),f=a(e.skeletons),d=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Pi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),rf}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Pi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),rf=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Pi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),af}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Pi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),af=e}};ln.DEFAULT_UP=new N(0,1,0);var ri=class extends ln{constructor(){super(),this.isGroup=!0,this.type="Group"}},ov={type:"move"},ya=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ri,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ri,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ri,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,n),g=this._getHandJoint(l,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,p=.005;l.inputState.pinching&&f>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ov)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ri;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},T0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Oi={h:0,s:0,l:0},Sr={h:0,s:0,l:0};function of(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Fe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=tn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ct.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ct.workingColorSpace){return this.r=e,this.g=t,this.b=n,ct.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ct.workingColorSpace){if(e=md(e,1),t=tt(t,0,1),n=tt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=of(a,r,e+1/3),this.g=of(a,r,e),this.b=of(a,r,e-1/3)}return ct.colorSpaceToWorking(this,s),this}setStyle(e,t=tn){function n(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=tn){let n=T0[e.toLowerCase()];return n!==void 0?this.setHex(n,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Cs(e.r),this.g=Cs(e.g),this.b=Cs(e.b),this}copyLinearToSRGB(e){return this.r=fa(e.r),this.g=fa(e.g),this.b=fa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=tn){return ct.workingToColorSpace(Hn.copy(this),e),Math.round(tt(Hn.r*255,0,255))*65536+Math.round(tt(Hn.g*255,0,255))*256+Math.round(tt(Hn.b*255,0,255))}getHexString(e=tn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ct.workingColorSpace){ct.workingToColorSpace(Hn.copy(this),t);let n=Hn.r,s=Hn.g,r=Hn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,u=(o+a)/2;if(o===a)c=0,l=0;else{let h=a-o;switch(l=u<=.5?h/(a+o):h/(2-a-o),a){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=ct.workingColorSpace){return ct.workingToColorSpace(Hn.copy(this),t),e.r=Hn.r,e.g=Hn.g,e.b=Hn.b,e}getStyle(e=tn){ct.workingToColorSpace(Hn.copy(this),e);let t=Hn.r,n=Hn.g,s=Hn.b;return e!==tn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Oi),this.setHSL(Oi.h+e,Oi.s+t,Oi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Oi),e.getHSL(Sr),Oi.s===0&&(Oi.h=Sr.h),Sr.s===0&&(Sr.h=Oi.h);let n=Fo(Oi.h,Sr.h,t),s=Fo(Oi.s,Sr.s,t),r=Fo(Oi.l,Sr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Hn=new Fe;Fe.NAMES=T0;var Pr=class extends ln{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new zi,this.environmentIntensity=1,this.environmentRotation=new zi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ui=new N,ws=new N,cf=new N,Ts=new N,ea=new N,ta=new N,og=new N,lf=new N,uf=new N,hf=new N,ff=new gt,df=new gt,pf=new gt,vi=class i{constructor(e=new N,t=new N,n=new N){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Ui.subVectors(e,t),s.cross(Ui);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Ui.subVectors(s,t),ws.subVectors(n,t),cf.subVectors(e,t);let a=Ui.dot(Ui),o=Ui.dot(ws),c=Ui.dot(cf),l=ws.dot(ws),u=ws.dot(cf),h=a*l-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,d=(l*c-o*u)*f,p=(a*u-o*c)*f;return r.set(1-d-p,p,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Ts)===null?!1:Ts.x>=0&&Ts.y>=0&&Ts.x+Ts.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,Ts)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ts.x),c.addScaledVector(a,Ts.y),c.addScaledVector(o,Ts.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return ff.setScalar(0),df.setScalar(0),pf.setScalar(0),ff.fromBufferAttribute(e,t),df.fromBufferAttribute(e,n),pf.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(ff,r.x),a.addScaledVector(df,r.y),a.addScaledVector(pf,r.z),a}static isFrontFacing(e,t,n,s){return Ui.subVectors(n,t),ws.subVectors(e,t),Ui.cross(ws).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ui.subVectors(this.c,this.b),ws.subVectors(this.a,this.b),Ui.cross(ws).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;ea.subVectors(s,n),ta.subVectors(r,n),lf.subVectors(e,n);let c=ea.dot(lf),l=ta.dot(lf);if(c<=0&&l<=0)return t.copy(n);uf.subVectors(e,s);let u=ea.dot(uf),h=ta.dot(uf);if(u>=0&&h<=u)return t.copy(s);let f=c*h-u*l;if(f<=0&&c>=0&&u<=0&&c-u>0)return a=c/(c-u),t.copy(n).addScaledVector(ea,a);hf.subVectors(e,r);let d=ea.dot(hf),p=ta.dot(hf);if(p>=0&&d<=p)return t.copy(r);let x=d*l-c*p;if(x<=0&&l>=0&&p<=0)return o=l/(l-p),t.copy(n).addScaledVector(ta,o);let m=u*p-d*h;if(m<=0&&h-u>=0&&d-p>=0)return og.subVectors(r,s),o=(h-u)/(h-u+(d-p)),t.copy(s).addScaledVector(og,o);let g=1/(m+x+f);return a=x*g,o=f*g,t.copy(n).addScaledVector(ea,a).addScaledVector(ta,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},vt=class{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Bi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Bi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Bi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Bi):Bi.fromBufferAttribute(r,a),Bi.applyMatrix4(e.matrixWorld),this.expandByPoint(Bi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),el.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),el.copy(n.boundingBox)),el.applyMatrix4(e.matrixWorld),this.union(el)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Bi),Bi.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Ao),tl.subVectors(this.max,Ao),na.subVectors(e.a,Ao),ia.subVectors(e.b,Ao),sa.subVectors(e.c,Ao),!mf(cv,na,ia,sa,tl)))return!1;Zs.subVectors(ia,na),$s.subVectors(sa,ia),Mr.subVectors(na,sa);let t=[0,-Zs.z,Zs.y,0,-$s.z,$s.y,0,-Mr.z,Mr.y,Zs.z,0,-Zs.x,$s.z,0,-$s.x,Mr.z,0,-Mr.x,-Zs.y,Zs.x,0,-$s.y,$s.x,0,-Mr.y,Mr.x,0];return mf(t,na,ia,sa,tl)?(nl.crossVectors(Zs,$s),t=[nl.x,nl.y,nl.z],mf(t,na,ia,sa,tl)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Bi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Bi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(As[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),As[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),As[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),As[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),As[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),As[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),As[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),As[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(As),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},As=[new N,new N,new N,new N,new N,new N,new N,new N],Bi=new N,el=new vt,na=new N,ia=new N,sa=new N,Zs=new N,$s=new N,Mr=new N,Ao=new N,tl=new N,nl=new N,wr=new N,cv=[1,0,0,0,1,0,0,0,1];function mf(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){wr.fromArray(i,r);let o=s.x*Math.abs(wr.x)+s.y*Math.abs(wr.y)+s.z*Math.abs(wr.z),c=e.dot(wr),l=t.dot(wr),u=n.dot(wr);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}var dn=new N,il=new Ve,lv=0,jt=class extends ns{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:lv++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=dd,this.updateRanges=[],this.gpuType=kn,this.version=0,this._normalizationScale=e!==void 0?Gu(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)il.fromBufferAttribute(this,t),il.applyMatrix3(e),this.setXY(t,il.x,il.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)dn.fromBufferAttribute(this,t),dn.applyMatrix3(e),this.setXYZ(t,dn.x,dn.y,dn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)dn.fromBufferAttribute(this,t),dn.applyMatrix4(e),this.setXYZ(t,dn.x,dn.y,dn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)dn.fromBufferAttribute(this,t),dn.applyNormalMatrix(e),this.setXYZ(t,dn.x,dn.y,dn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)dn.fromBufferAttribute(this,t),dn.transformDirection(e),this.setXYZ(t,dn.x,dn.y,dn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):gd(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):bd(e,this.array)}};var va=class extends jt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Sa=class extends jt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var pn=class extends jt{constructor(e,t,n){super(new Float32Array(e),t,n)}},uv=new vt,Eo=new N,gf=new N,mn=class{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):uv.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Eo.subVectors(e,this.center);let t=Eo.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Eo,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(gf.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Eo.copy(e.center).add(gf)),this.expandByPoint(Eo.copy(e.center).sub(gf))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},hv=0,Ei=new ze,bf=new ln,ra=new N,xi=new vt,Ro=new vt,Yi=new N,sl=new N,rl=new N,Fn=class i extends ns{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hv++}),this.uuid=us(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ny(e)?Sa:va)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Qe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ei.makeRotationFromQuaternion(e),this.applyMatrix4(Ei),this}rotateX(e){return Ei.makeRotationX(e),this.applyMatrix4(Ei),this}rotateY(e){return Ei.makeRotationY(e),this.applyMatrix4(Ei),this}rotateZ(e){return Ei.makeRotationZ(e),this.applyMatrix4(Ei),this}translate(e,t,n){return Ei.makeTranslation(e,t,n),this.applyMatrix4(Ei),this}scale(e,t,n){return Ei.makeScale(e,t,n),this.applyMatrix4(Ei),this}lookAt(e){return bf.lookAt(e),bf.updateMatrix(),this.applyMatrix4(bf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ra).negate(),this.translate(ra.x,ra.y,ra.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new pn(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ke("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];xi.setFromBufferAttribute(r),this.morphTargetsRelative?(sl.addVectors(this.boundingBox.min,xi.min),rl.addVectors(this.boundingBox.max,xi.max),this.boundingBox.expandByPoint(sl),this.boundingBox.expandByPoint(rl)):(this.boundingBox.expandByPoint(xi.min),this.boundingBox.expandByPoint(xi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ke('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new mn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ke("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){let n=this.boundingSphere.center;if(xi.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Ro.setFromBufferAttribute(o),this.morphTargetsRelative?(sl.addVectors(xi.min,Ro.min),rl.addVectors(xi.max,Ro.max),xi.expandByPoint(sl),xi.expandByPoint(rl)):(xi.expandByPoint(Ro.min),xi.expandByPoint(Ro.max))}xi.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Yi.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Yi));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)Yi.fromBufferAttribute(o,l),c&&(ra.fromBufferAttribute(e,l),Yi.add(ra)),s=Math.max(s,n.distanceToSquared(Yi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ke('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ke("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new jt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new N,c[R]=new N;let u=new N,h=new N,f=new N,d=new Ve,p=new Ve,x=new Ve,m=new N,g=new N;function _(R,T,P){l[R]=l[T]=l[P]=1,u.fromBufferAttribute(n,R),h.fromBufferAttribute(n,T),f.fromBufferAttribute(n,P),d.fromBufferAttribute(r,R),p.fromBufferAttribute(r,T),x.fromBufferAttribute(r,P),h.sub(u),f.sub(u),p.sub(d),x.sub(d);let L=1/(p.x*x.y-x.x*p.y);isFinite(L)&&(m.copy(h).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(L),g.copy(f).multiplyScalar(p.x).addScaledVector(h,-x.x).multiplyScalar(L),o[R].add(m),o[T].add(m),o[P].add(m),c[R].add(g),c[T].add(g),c[P].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let R=0,T=v.length;R<T;++R){let P=v[R],L=P.start,D=P.count;for(let k=L,z=Math.min(e.count,L+D);k<z;k+=3)_(e.getX(k+0),e.getX(k+1),e.getX(k+2))}let y=new N,S=new N,w=new N,b=new N;function M(R){w.fromBufferAttribute(s,R),b.copy(w);let T=o[R];y.copy(T),y.sub(w.multiplyScalar(w.dot(T))).normalize(),y.lengthSq()===0&&(Math.abs(b.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(b,y).normalize()),S.crossVectors(b,T);let L=S.dot(c[R])<0?-1:1;a.setXYZW(R,y.x,y.y,y.z,L)}for(let R=0,T=n.count;R<T;++R)l[R]&&M(R);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new jt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new N,r=new N,a=new N,o=new N,c=new N,l=new N,u=new N,h=new N;if(e)for(let f=0,d=e.count;f<d;f+=3){let p=e.getX(f+0),x=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,m),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),o.fromBufferAttribute(n,p),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),o.add(u),c.add(u),l.add(u),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),u.subVectors(a,r),h.subVectors(s,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Yi.fromBufferAttribute(e,t),Yi.normalize(),e.setXYZ(t,Yi.x,Yi.y,Yi.z)}toNonIndexed(){function e(o,c){let l=o.array,u=o.itemSize,h=o.normalized,f=new l.constructor(c.length*u),d=0,p=0;for(let x=0,m=c.length;x<m;x++){o.isInterleavedBufferAttribute?d=c[x]*o.data.stride+o.offset:d=c[x]*u;for(let g=0;g<u;g++)f[p++]=l[d++]}return new jt(f,u,h)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let u=0,h=l.length;u<h;u++){let f=l[u],d=e(f,n);c.push(d)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){let d=l[h];u.push(d.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],h=r[l];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,u=a.length;l<u;l++){let h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ma=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=dd,this.updateRanges=[],this.version=0,this.uuid=us()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=cg(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=cg(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function cg(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=us()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Yn=new N,wa=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Gu(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Yn.fromBufferAttribute(this,t),Yn.applyMatrix4(e),this.setXYZ(t,Yn.x,Yn.y,Yn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Yn.fromBufferAttribute(this,t),Yn.applyNormalMatrix(e),this.setXYZ(t,Yn.x,Yn.y,Yn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Yn.fromBufferAttribute(this,t),Yn.transformDirection(e),this.setXYZ(t,Yn.x,Yn.y,Yn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Uo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new jt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Uo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):gd(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):bd(e,this.data.array)}},xf=new N,fv=new N,dv=new Qe,Jn=class{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=xf.subVectors(n,t).cross(fv.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(xf),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||dv.getNormalMatrix(e),s=this.coplanarPoint(xf).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},pv=0,oi=class extends ns{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:pv++}),this.uuid=us(),this.name="",this.type="Material",this.blending=Na,this.side=ei,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=jf,this.blendDst=Kf,this.blendEquation=Fr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Fe(0,0,0),this.blendAlpha=0,this.depthFunc=da,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=m0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ll,this.stencilZFail=Ll,this.stencilZPass=Ll,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Fe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Jn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ve().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ve().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Es=new N,_f=new N,al=new N,ol=new N,is=class{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Es)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Es.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Es.copy(this.origin).addScaledVector(this.direction,t),Es.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){_f.copy(e).add(t).multiplyScalar(.5),al.copy(t).sub(e).normalize(),ol.copy(this.origin).sub(_f);let r=e.distanceTo(t)*.5,a=-this.direction.dot(al),o=ol.dot(this.direction),c=-ol.dot(al),l=ol.lengthSq(),u=Math.abs(1-a*a),h,f,d,p;if(u>0)if(h=a*c-o,f=a*o-c,p=r*u,h>=0)if(f>=-p)if(f<=p){let x=1/u;h*=x,f*=x,d=h*(h+a*f+2*o)+f*(a*h+f+2*c)+l}else f=r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*c)+l;else f<=-p?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l):f<=p?(h=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),d=-h*h+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(_f).addScaledVector(al,f),d}intersectSphere(e,t){if(e.radius<0)return null;Es.subVectors(e.center,this.origin);let n=Es.dot(this.direction),s=Es.dot(Es)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),u>=0?(r=(e.min.y-f.y)*u,a=(e.max.y-f.y)*u):(r=(e.max.y-f.y)*u,a=(e.min.y-f.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,c=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,c=(e.min.z-f.z)*h),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Es)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,u=o.z,h=e.x-a.x,f=e.y-a.y,d=e.z-a.z,p=t.x-a.x,x=t.y-a.y,m=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(c),S=Math.abs(l),w=Math.abs(u),b,M,R,T,P,L,D,k,z,j,W,O;if(y>=S&&y>=w?(R=c,L=h,z=p,O=g,c>=0?(b=l,M=u,T=f,P=d,D=x,k=m,j=_,W=v):(b=u,M=l,T=d,P=f,D=m,k=x,j=v,W=_)):S>=w?(R=l,L=f,z=x,O=_,l>=0?(b=u,M=c,T=d,P=h,D=m,k=p,j=v,W=g):(b=c,M=u,T=h,P=d,D=p,k=m,j=g,W=v)):(R=u,L=d,z=m,O=v,u>=0?(b=c,M=l,T=h,P=f,D=p,k=x,j=g,W=_):(b=l,M=c,T=f,P=h,D=x,k=p,j=_,W=g)),R===0)return null;let H=b/R,Z=M/R,re=1/R,ae=T-H*L,Te=P-Z*L,U=D-H*z,K=k-Z*z,ne=j-H*O,ce=W-Z*O,he=ne*K-ce*U,Pe=ae*ce-Te*ne,at=U*Te-K*ae;if(s){if(he<0||Pe<0||at<0)return null}else if((he<0||Pe<0||at<0)&&(he>0||Pe>0||at>0))return null;let we=he+Pe+at;if(we===0)return null;let et=re*(he*L+Pe*z+at*O);return(we>0?et<0:et>0)?null:this.at(et/we,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},$n=class extends oi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Fe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zi,this.combine=Yf,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},lg=new ze,Tr=new is,cl=new mn,ug=new N,ll=new N,ul=new N,hl=new N,hg=new N,fg=new N,dg=new N,fl=new Ve,dl=new Ve,pl=new Ve,yf=new gt,ml=new gt,pg=new N,gl=new N,It=class extends ln{constructor(e=new Fn,t=new $n){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let c=this.morphTargetInfluences;if(a&&c){ml.setScalar(0);for(let l=0,u=a.length;l<u;l++){let h=c[l];h!==0&&(yf.fromBufferAttribute(a[l],t),o?ml.addScaledVector(yf,h):ml.addScaledVector(yf.sub(n),h))}n.add(ml)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),cl.copy(n.boundingSphere),cl.applyMatrix4(r),Tr.copy(e.ray).recast(e.near),!(cl.containsPoint(Tr.origin)===!1&&(Tr.intersectSphere(cl,ug)===null||Tr.origin.distanceToSquared(ug)>(e.far-e.near)**2))&&(lg.copy(r).invert(),Tr.copy(e.ray).applyMatrix4(lg),!(n.boundingBox!==null&&Tr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Tr)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=a[m.materialIndex],_=Math.max(m.start,d.start),v=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let y=_,S=v;y<S;y+=3){let w=o.getX(y),b=o.getX(y+1),M=o.getX(y+2);s=bl(this,g,e,n,l,u,h,w,b,M),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(o.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let _=o.getX(m),v=o.getX(m+1),y=o.getX(m+2);s=bl(this,a,e,n,l,u,h,_,v,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let p=0,x=f.length;p<x;p++){let m=f[p],g=a[m.materialIndex],_=Math.max(m.start,d.start),v=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let y=_,S=v;y<S;y+=3){let w=y,b=y+1,M=y+2;s=bl(this,g,e,n,l,u,h,w,b,M),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let _=m,v=m+1,y=m+2;s=bl(this,a,e,n,l,u,h,_,v,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function mv(i,e,t,n,s,r,a,o){let c;if(e.side===Sn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===ei,o),c===null)return null;gl.copy(o),gl.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(gl);return l<t.near||l>t.far?null:{distance:l,point:gl.clone(),object:i}}function bl(i,e,t,n,s,r,a,o,c,l){i.getVertexAttribute("position",o,ll),i.getVertexAttribute("position",c,ul),i.getVertexAttribute("position",l,hl);let u=mv(i,e,t,n,ll,ul,hl,pg);if(u){let h=new N;vi.getBarycoord(pg,ll,ul,hl,h),s&&(i.getVertexAttribute("uv",o,fl),i.getVertexAttribute("uv",c,dl),i.getVertexAttribute("uv",l,pl),u.uv=new Ve().addScaledVector(fl,h.x).addScaledVector(dl,h.y).addScaledVector(pl,h.z)),r&&(i.getVertexAttribute("uv1",o,fl),i.getVertexAttribute("uv1",c,dl),i.getVertexAttribute("uv1",l,pl),u.uv1=new Ve().addScaledVector(fl,h.x).addScaledVector(dl,h.y).addScaledVector(pl,h.z)),a&&(i.getVertexAttribute("normal",o,hg),i.getVertexAttribute("normal",c,fg),i.getVertexAttribute("normal",l,dg),u.normal=new N().addScaledVector(hg,h.x).addScaledVector(fg,h.y).addScaledVector(dg,h.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new N,materialIndex:0};vi.getNormal(ll,ul,hl,f.normal),u.face=f,u.barycoord=h}return u}var Co=new gt,mg=new gt,gg=new gt,bg=new gt,Po=new gt,xl=new N,vf=new mn,xg=new ze,Sf=new is,zo=class extends It{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Cf,this.bindMatrix=new ze,this.bindMatrixInverse=new ze,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new vt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,xl),this.boundingBox.expandByPoint(xl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new mn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,xl),this.boundingSphere.expandByPoint(xl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),vf.copy(this.boundingSphere),vf.applyMatrix4(s),e.ray.intersectsSphere(vf)!==!1&&(xg.copy(s).invert(),Sf.copy(e.ray).applyMatrix4(xg),!(this.boundingBox!==null&&Sf.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Sf)))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e==="position"?this.applyBoneTransform(t,n):(e==="normal"||e==="tangent")&&(Po.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,Po),n.x=Po.x,n.y=Po.y,n.z=Po.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new gt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Cf?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===f0?this.bindMatrixInverse.copy(this.bindMatrix).invert():He("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;mg.fromBufferAttribute(s.attributes.skinIndex,e),gg.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(Co.copy(t),t.set(0,0,0,0)):(Co.set(t.x,t.y,t.z,1),t.set(0,0,0)),Co.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=gg.getComponent(r);if(a!==0){let o=mg.getComponent(r);bg.copy(Co).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),t.addScaledVector(bg,a)}}return t.isVector4&&(t.w=Co.w),t.applyMatrix4(this.bindMatrixInverse)}},Ta=class extends ln{constructor(){super(),this.isBone=!0,this.type="Bone"}},Ps=class extends vn{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Wt,u=Wt,h,f){super(null,a,o,c,l,u,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},_g=new ze,gv=new ze,Go=class i{constructor(e=[],t=[]){this.uuid=us(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){He("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new ze)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new ze;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:gv;_g.multiplyMatrices(o,t[r]),_g.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Ps(t,e,e,ai,kn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(He("Skeleton: No bone found with UUID:",r),a=new Ta),this.bones.push(a),this.boneInverses.push(new ze().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},Is=class extends jt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},aa=new ze,yg=new ze,_l=[],vg=new vt,bv=new ze,Io=new It,Lo=new mn,Ho=class extends It{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Is(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,bv)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new vt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,aa),vg.copy(e.boundingBox).applyMatrix4(aa),this.boundingBox.union(vg)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new mn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,aa),Lo.copy(e.boundingSphere).applyMatrix4(aa),this.boundingSphere.union(Lo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Io.geometry=this.geometry,Io.material=this.material,Io.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Lo.copy(this.boundingSphere),Lo.applyMatrix4(n),e.ray.intersectsSphere(Lo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,aa),yg.multiplyMatrices(n,aa),Io.matrixWorld=yg,Io.raycast(e,_l);for(let a=0,o=_l.length;a<o;a++){let c=_l[a];c.instanceId=r,c.object=this,t.push(c)}_l.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Is(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ps(new Float32Array(s*this.count),s,this.count,au,kn));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ar=new mn,xv=new Ve(.5,.5),yl=new N,Ls=class{constructor(e=new Jn,t=new Jn,n=new Jn,s=new Jn,r=new Jn,a=new Jn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ci,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],h=r[5],f=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],_=r[12],v=r[13],y=r[14],S=r[15];if(s[0].setComponents(l-a,d-u,g-p,S-_).normalize(),s[1].setComponents(l+a,d+u,g+p,S+_).normalize(),s[2].setComponents(l+o,d+h,g+x,S+v).normalize(),s[3].setComponents(l-o,d-h,g-x,S-v).normalize(),n)s[4].setComponents(c,f,m,y).normalize(),s[5].setComponents(l-c,d-f,g-m,S-y).normalize();else if(s[4].setComponents(l-c,d-f,g-m,S-y).normalize(),t===Ci)s[5].setComponents(l+c,d+f,g+m,S+y).normalize();else if(t===ma)s[5].setComponents(c,f,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ar.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ar.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ar)}intersectsSprite(e){Ar.center.set(0,0,0);let t=xv.distanceTo(e.center);return Ar.radius=.7071067811865476+t,Ar.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ar)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(yl.x=s.normal.x>0?e.max.x:e.min.x,yl.y=s.normal.y>0?e.max.y:e.min.y,yl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(yl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Sg=new ze,Vo=class i{constructor(){this.coordinateSystem=Ci,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Sg.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ls),n[s].setFromProjectionMatrix(Sg,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Ls),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};function _v(i,e){return i-e}function yv(i,e){return i.z-e.z}function vv(i,e){return e.z-i.z}var Nf=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,n,s){let r=this.pool,a=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let o=r[this.index];a.push(o),this.index++,o.start=e,o.count=t,o.z=n,o.index=s}reset(){this.list.length=0,this.index=0}},si=new ze,Sv=new Fe(1,1,1),Mv=new Ls,wv=new Vo,vl=new vt,Ji=new mn,Mf=new N,Mg=new N,wg=new N,Tv=new N,wf=new Nf,Vn=new It,Sl=[];function Av(i,e,t=0){let n=e.itemSize;if(i.isInterleavedBufferAttribute||i.array.constructor!==e.array.constructor){let s=i.count;for(let r=0;r<s;r++)for(let a=0;a<n;a++)e.setComponent(r+t,a,i.getComponent(r,a))}else e.array.set(i.array,t*n);e.needsUpdate=!0}function Zi(i,e){if(i.constructor!==e.constructor){let t=Math.min(i.length,e.length);for(let n=0;n<t;n++)e[n]=i[n]}else{let t=Math.min(i.length,e.length);e.set(new i.constructor(i.buffer,0,t))}}var Wo=class extends It{constructor(e,t,n=t*2,s){super(new Fn,s),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._mergedDrawCounts=new Int32Array(e),this._mergedDrawStarts=new Int32Array(e),this._mergedDrawInstanceCounts=new Int32Array(e),this._mergedDrawCount=0,this._matricesTexture=null,this._colorsTexture=null,this._indirectTexture=this._createIndirectTexture(),this._indirectTextures=[],this._previousMatricesTexture=null,this._initMatricesTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_getIndirectTexture(e){if(e===0)return this._indirectTexture;let t=this._indirectTextures,n=t[e-1];return n===void 0&&(n=this._createIndirectTexture(),t[e-1]=n),n}_createIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Uint32Array(e*e);return new Ps(t,e,e,ac,Ii)}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4),n=new Ps(t,e,e,ai,kn);this._matricesTexture=n}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Float32Array(e*e*4).fill(1),n=new Ps(t,e,e,ai,kn);n.colorSpace=ct.workingColorSpace,this._colorsTexture=n}_initializeGeometry(e){let t=this.geometry,n=this._maxVertexCount,s=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in e.attributes){let a=e.getAttribute(r),{array:o,itemSize:c,normalized:l}=a,u=new o.constructor(n*c),h=new jt(u,c,l);t.setAttribute(r,h)}if(e.getIndex()!==null){let r=n>65535?new Uint32Array(s):new Uint16Array(s);t.setIndex(new jt(r,1))}this._geometryInitialized=!0}}_validateGeometry(e){let t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in t.attributes){if(!e.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let s=e.getAttribute(n),r=t.getAttribute(n);if(s.itemSize!==r.itemSize||s.normalized!==r.normalized)throw new Error(`THREE.BatchedMesh: Added geometry attribute "${n}" has an inconsistent itemSize or normalized value.`)}}validateInstanceId(e){let t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){let t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vt);let e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let n=0,s=t.length;n<s;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,si),this.getBoundingBoxAt(r,vl).applyMatrix4(si),e.union(vl)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new mn);let e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let n=0,s=t.length;n<s;n++){if(t[n].active===!1)continue;let r=t[n].geometryIndex;this.getMatrixAt(n,si),this.getBoundingSphereAt(r,Ji).applyMatrix4(si),e.union(Ji)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:e},s=null;this._availableInstanceIds.length>0?(s=Km(this._availableInstanceIds),this._instanceInfo[s]=n):(s=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;si.identity().toArray(r.image.data,s*16),r.needsUpdate=!0;let a=this._colorsTexture;return a&&(Sv.toArray(a.image.data,s*4),a.needsUpdate=!0),this._visibilityChanged=!0,s}addGeometry(e,t=-1,n=-1){this._initializeGeometry(e),this._validateGeometry(e);let s={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;s.vertexStart=this._nextVertexStart,s.reservedVertexCount=t===-1?e.getAttribute("position").count:t;let a=e.getIndex();if(a!==null&&(s.indexStart=this._nextIndexStart,s.reservedIndexCount=n===-1?a.count:n),s.indexStart!==-1&&s.indexStart+s.reservedIndexCount>this._maxIndexCount||s.vertexStart+s.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let c;return this._availableGeometryIds.length>0?(c=Km(this._availableGeometryIds),r[c]=s):(c=this._geometryCount,this._geometryCount++,r.push(s)),this.setGeometryAt(c,e),this._nextIndexStart=s.indexStart+s.reservedIndexCount,this._nextVertexStart=s.vertexStart+s.reservedVertexCount,c}setGeometryAt(e,t){if(e>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(t);let n=this.geometry,s=n.getIndex()!==null,r=n.getIndex(),a=t.getIndex(),o=this._geometryInfo[e];if(s&&a.count>o.reservedIndexCount||t.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let c=o.vertexStart,l=o.reservedVertexCount;o.vertexCount=t.getAttribute("position").count;for(let u in n.attributes){let h=t.getAttribute(u),f=n.getAttribute(u);Av(h,f,c);let d=h.itemSize;for(let p=h.count,x=l;p<x;p++){let m=c+p;for(let g=0;g<d;g++)f.setComponent(m,g,0)}f.needsUpdate=!0,f.addUpdateRange(c*d,l*d)}if(s){let u=o.indexStart,h=o.reservedIndexCount;o.indexCount=t.getIndex().count;for(let f=0;f<a.count;f++)r.setX(u+f,c+a.getX(f));for(let f=a.count,d=h;f<d;f++)r.setX(u+f,c);r.needsUpdate=!0,r.addUpdateRange(u,o.reservedIndexCount)}return o.start=s?o.indexStart:o.vertexStart,o.count=s?o.indexCount:o.vertexCount,o.boundingBox=null,t.boundingBox!==null&&(o.boundingBox=t.boundingBox.clone()),o.boundingSphere=null,t.boundingSphere!==null&&(o.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){let t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;let n=this._instanceInfo;for(let s=0,r=n.length;s<r;s++)n[s].active&&n[s].geometryIndex===e&&this.deleteInstance(s);return t[e].active=!1,jm(this._availableGeometryIds,e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,jm(this._availableInstanceIds,e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0,n=this._geometryInfo,s=n.map((a,o)=>o).sort((a,o)=>n[a].vertexStart-n[o].vertexStart),r=this.geometry;for(let a=0,o=n.length;a<o;a++){let c=s[a],l=n[c];if(l.active!==!1){if(r.index!==null){if(l.indexStart!==t){let{indexStart:u,vertexStart:h,reservedIndexCount:f}=l,d=r.index,p=d.array,x=e-h;for(let m=u;m<u+f;m++)p[m]=p[m]+x;d.array.copyWithin(t,u,u+f),d.addUpdateRange(t,f),d.needsUpdate=!0,l.indexStart=t}t+=l.reservedIndexCount}if(l.vertexStart!==e){let{vertexStart:u,reservedVertexCount:h}=l,f=r.attributes;for(let d in f){let p=f[d],{array:x,itemSize:m}=p;x.copyWithin(e*m,u*m,(u+h)*m),p.addUpdateRange(e*m,h*m),p.needsUpdate=!0}l.vertexStart=e}e+=l.reservedVertexCount,l.start=r.index?l.indexStart:l.vertexStart}}return this._nextIndexStart=t,this._nextVertexStart=e,this._visibilityChanged=!0,this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[e];if(s.boundingBox===null){let r=new vt,a=n.index,o=n.attributes.position;for(let c=s.start,l=s.start+s.count;c<l;c++){let u=c;a&&(u=a.getX(u)),r.expandByPoint(Mf.fromBufferAttribute(o,u))}s.boundingBox=r}return t.copy(s.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;let n=this.geometry,s=this._geometryInfo[e];if(s.boundingSphere===null){let r=new mn;this.getBoundingBoxAt(e,vl),vl.getCenter(r.center);let a=n.index,o=n.attributes.position,c=0;for(let l=s.start,u=s.start+s.count;l<u;l++){let h=l;a&&(h=a.getX(h)),Mf.fromBufferAttribute(o,h),c=Math.max(c,r.center.distanceToSquared(Mf))}r.radius=Math.sqrt(c),s.boundingSphere=r}return t.copy(s.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);let n=this._matricesTexture,s=this._matricesTexture.image.data;return t.toArray(s,e*16),n.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null?t.isVector4?t.set(1,1,1,1):t.setRGB(1,1,1):t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t?this:(this._instanceInfo[e].visible=t,this._visibilityChanged=!0,this)}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this._visibilityChanged=!0,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);let n=this._geometryInfo[e];return t.vertexStart=n.vertexStart,t.vertexCount=n.vertexCount,t.reservedVertexCount=n.reservedVertexCount,t.indexStart=n.indexStart,t.indexCount=n.indexCount,t.reservedIndexCount=n.reservedIndexCount,t.start=n.start,t.count=n.count,t}setInstanceCount(e){let t=this._availableInstanceIds,n=this._instanceInfo;for(t.sort(_v);t[t.length-1]===n.length-1;)n.pop(),t.pop();if(e<n.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);let s=new Int32Array(e),r=new Int32Array(e);Zi(this._multiDrawCounts,s),Zi(this._multiDrawStarts,r),this._multiDrawCounts=s,this._multiDrawStarts=r;let a=new Int32Array(e),o=new Int32Array(e),c=new Int32Array(e);Zi(this._mergedDrawCounts,a),Zi(this._mergedDrawStarts,o),Zi(this._mergedDrawInstanceCounts,c),this._mergedDrawCounts=a,this._mergedDrawStarts=o,this._mergedDrawInstanceCounts=c,this._maxInstanceCount=e;let l=this._indirectTexture,u=this._matricesTexture,h=this._colorsTexture;l.dispose(),this._indirectTexture=this._createIndirectTexture(),Zi(l.image.data,this._indirectTexture.image.data),this._disposeIndirectTextures(),u.dispose(),this._initMatricesTexture(),Zi(u.image.data,this._matricesTexture.image.data),h&&(h.dispose(),this._initColorsTexture(),Zi(h.image.data,this._colorsTexture.image.data)),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}setGeometrySize(e,t){let n=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...n.map(o=>o.vertexStart+o.reservedVertexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${e}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(c=>c.indexStart+c.reservedIndexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new Fn,this._initializeGeometry(r));let a=this.geometry;r.index&&Zi(r.index.array,a.index.array);for(let o in r.attributes)Zi(r.attributes[o].array,a.attributes[o].array);this._visibilityChanged=!0}raycast(e,t){let n=this._instanceInfo,s=this._geometryInfo,r=this.matrixWorld,a=this.geometry;if(this.boundingSphere===null&&this.computeBoundingSphere(),Ji.copy(this.boundingSphere),Ji.applyMatrix4(r),e.ray.intersectsSphere(Ji)!==!1){Vn.material=this.material,Vn.geometry.index=a.index,Vn.geometry.attributes=a.attributes,Vn.geometry.boundingBox===null&&(Vn.geometry.boundingBox=new vt),Vn.geometry.boundingSphere===null&&(Vn.geometry.boundingSphere=new mn);for(let o=0,c=n.length;o<c;o++){if(!n[o].visible||!n[o].active)continue;let l=n[o].geometryIndex,u=s[l];Vn.geometry.setDrawRange(u.start,u.count),this.getMatrixAt(o,Vn.matrixWorld).premultiply(r),this.getBoundingBoxAt(l,Vn.geometry.boundingBox),this.getBoundingSphereAt(l,Vn.geometry.boundingSphere),Vn.raycast(e,Sl);for(let h=0,f=Sl.length;h<f;h++){let d=Sl[h];d.object=this,d.batchId=o,t.push(d)}Sl.length=0}Vn.material=null,Vn.geometry.index=null,Vn.geometry.attributes={},Vn.geometry.setDrawRange(0,1/0)}}copy(e,t){return super.copy(e,t),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this.customSort=e.customSort,this._geometryInfo=e._geometryInfo.map(n=>({...n,boundingBox:n.boundingBox!==null?n.boundingBox.clone():null,boundingSphere:n.boundingSphere!==null?n.boundingSphere.clone():null})),this._instanceInfo=e._instanceInfo.map(n=>({...n})),this._availableInstanceIds=e._availableInstanceIds.slice(),this._availableGeometryIds=e._availableGeometryIds.slice(),this._nextIndexStart=e._nextIndexStart,this._nextVertexStart=e._nextVertexStart,this._geometryCount=e._geometryCount,this._visibilityChanged=!0,this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._multiDrawBytesPerElement=e._multiDrawBytesPerElement,this._mergedDrawCounts=e._mergedDrawCounts.slice(),this._mergedDrawStarts=e._mergedDrawStarts.slice(),this._mergedDrawInstanceCounts=e._mergedDrawInstanceCounts.slice(),this._multiDrawCount=e._multiDrawCount,this._mergedDrawCount=e._mergedDrawCount,this._indirectTexture=e._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),e._colorsTexture!==null?(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()):this._colorsTexture=null,this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null),this._disposeIndirectTextures()}_disposeIndirectTextures(){for(let e of this._indirectTextures)e!==void 0&&e.dispose();this._indirectTextures=[]}_updateDrawParameters(e,t,n,s="multiDraw",r=this._indirectTexture){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=t.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,c=1;n.wireframe&&(c=2,o=t.attributes.position.count>65535?4:2);let l=this._instanceInfo,u=this._multiDrawStarts,h=this._multiDrawCounts,f=this._mergedDrawStarts,d=this._mergedDrawCounts,p=this._mergedDrawInstanceCounts,x=this._geometryInfo,m=this.perObjectFrustumCulled,g=r.image.data,_=e.isArrayCamera?wv:Mv;m&&(e.isArrayCamera?_.setFromArrayCamera(e):(si.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse).multiply(this.matrixWorld),_.setFromProjectionMatrix(si,e.coordinateSystem,e.reversedDepth)));let v=0,y=0;if(this.sortObjects){si.copy(this.matrixWorld).invert(),Mg.setFromMatrixPosition(e.matrixWorld).applyMatrix4(si),wg.set(0,0,-1).transformDirection(e.matrixWorld).transformDirection(si);for(let b=0,M=l.length;b<M;b++)if(l[b].visible&&l[b].active){let R=l[b].geometryIndex;this.getMatrixAt(b,si),this.getBoundingSphereAt(R,Ji).applyMatrix4(si);let T=!1;if(m&&(T=!_.intersectsSphere(Ji)),!T){let P=x[R],L=Tv.subVectors(Ji.center,Mg).dot(wg);wf.push(P.start,P.count,L,b)}}let S=wf.list,w=this.customSort;w===null?S.sort(n.transparent?vv:yv):w.call(this,S,e);for(let b=0,M=S.length;b<M;b++){let R=S[b],T=R.start*o*c,P=R.count*c;s==="merged"?y>0&&f[y-1]===T&&d[y-1]===P?p[y-1]++:(f[y]=T,d[y]=P,p[y]=1,y++):(u[v]=T,h[v]=P),g[v]=R.index,v++}wf.reset()}else for(let S=0,w=l.length;S<w;S++)if(l[S].visible&&l[S].active){let b=l[S].geometryIndex,M=!1;if(m&&(this.getMatrixAt(S,si),this.getBoundingSphereAt(b,Ji).applyMatrix4(si),M=!_.intersectsSphere(Ji)),!M){let R=x[b],T=R.start*o*c,P=R.count*c;s==="merged"?y>0&&f[y-1]===T&&d[y-1]===P?p[y-1]++:(f[y]=T,d[y]=P,p[y]=1,y++):(u[v]=T,h[v]=P),g[v]=S,v++}}r.needsUpdate=!0,this._multiDrawCount=v,this._mergedDrawCount=y,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeRender(e,t,n,s,r){e.isWebGPURenderer===!0?(this._visibilityChanged||this.perObjectFrustumCulled||this.sortObjects)&&(this._indirectTexture.needsUpdate=!0):this._updateDrawParameters(n,s,r)}onBeforeShadow(e,t,n,s,r,a){e.isWebGPURenderer!==!0&&this._updateDrawParameters(s,r,a)}},Aa=class extends oi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Fe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Vl=new N,Wl=new N,Tg=new ze,Do=new is,Ml=new mn,Tf=new N,Ag=new N,ss=class extends ln{constructor(e=new Fn,t=new Aa){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Vl.fromBufferAttribute(t,s-1),Wl.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Vl.distanceTo(Wl);e.setAttribute("lineDistance",new pn(n,1))}else He("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ml.copy(n.boundingSphere),Ml.applyMatrix4(s),Ml.radius+=r,e.ray.intersectsSphere(Ml)===!1)return;Tg.copy(s).invert(),Do.copy(e.ray).applyMatrix4(Tg);let o=r/s.getMaxScaleOnAxis(),c=o*o,l=this.isLineSegments?2:1,u=n.index,f=n.attributes.position;if(u!==null){let d=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let x=d,m=p-1;x<m;x+=l){let g=u.getX(x),_=u.getX(x+1),v=wl(this,e,Do,c,g,_,x);v&&t.push(v)}if(this.isLineLoop){let x=u.getX(p-1),m=u.getX(d),g=wl(this,e,Do,c,x,m,p-1);g&&t.push(g)}}else{let d=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let x=d,m=p-1;x<m;x+=l){let g=wl(this,e,Do,c,x,x+1,x);g&&t.push(g)}if(this.isLineLoop){let x=wl(this,e,Do,c,p-1,d,p-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function wl(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(Vl.fromBufferAttribute(o,s),Wl.fromBufferAttribute(o,r),t.distanceSqToSegment(Vl,Wl,Tf,Ag)>n)return;Tf.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Tf);if(!(l<e.near||l>e.far))return{distance:l,point:Ag.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Eg=new N,Rg=new N,tr=class extends ss{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Eg.fromBufferAttribute(t,s),Rg.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Eg.distanceTo(Rg);e.setAttribute("lineDistance",new pn(n,1))}else He("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},nr=class extends ss{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Ea=class extends oi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Fe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Cg=new ze,kf=new is,Tl=new mn,Al=new N,ir=class extends ln{constructor(e=new Fn,t=new Ea){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Tl.copy(n.boundingSphere),Tl.applyMatrix4(s),Tl.radius+=r,e.ray.intersectsSphere(Tl)===!1)return;Cg.copy(s).invert(),kf.copy(e.ray).applyMatrix4(Cg);let o=r/s.getMaxScaleOnAxis(),c=o*o,l=n.index,h=n.attributes.position;if(l!==null){let f=Math.max(0,a.start),d=Math.min(l.count,a.start+a.count);for(let p=f,x=d;p<x;p++){let m=l.getX(p);Al.fromBufferAttribute(h,m),Pg(Al,m,c,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(h.count,a.start+a.count);for(let p=f,x=d;p<x;p++)Al.fromBufferAttribute(h,p),Pg(Al,p,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Pg(i,e,t,n,s,r,a){let o=kf.distanceSqToPoint(i);if(o<t){let c=new N;kf.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var qo=class extends vn{constructor(e=[],t=Hs,n,s,r,a,o,c,l,u){super(e,t,n,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ds=class extends vn{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ns=class extends vn{constructor(e,t,n=Ii,s,r,a,o=Wt,c=Wt,l,u=ts,h=1){if(u!==ts&&u!==ls)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:h};super(f,s,r,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new xa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Xo=class extends Ns{constructor(e,t=Ii,n=Hs,s,r,a=Wt,o=Wt,c,l=ts){let u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,n,s,r,a,o,c,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},jo=class extends vn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ra=class i extends Fn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],u=[],h=[],f=0,d=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,s,a,2),p("x","z","y",1,-1,e,n,-t,s,a,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new pn(l,3)),this.setAttribute("normal",new pn(u,3)),this.setAttribute("uv",new pn(h,2));function p(x,m,g,_,v,y,S,w,b,M,R){let T=y/b,P=S/M,L=y/2,D=S/2,k=w/2,z=b+1,j=M+1,W=0,O=0,H=new N;for(let Z=0;Z<j;Z++){let re=Z*P-D;for(let ae=0;ae<z;ae++){let Te=ae*T-L;H[x]=Te*_,H[m]=re*v,H[g]=k,l.push(H.x,H.y,H.z),H[x]=0,H[m]=0,H[g]=w>0?1:-1,u.push(H.x,H.y,H.z),h.push(ae/b),h.push(1-Z/M),W+=1}}for(let Z=0;Z<M;Z++)for(let re=0;re<b;re++){let ae=f+re+z*Z,Te=f+re+z*(Z+1),U=f+(re+1)+z*(Z+1),K=f+(re+1)+z*Z;c.push(ae,Te,K),c.push(Te,U,K),O+=6}o.addGroup(d,O,R),d+=O,f+=W}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var ks=class i extends Fn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,u=c+1,h=e/o,f=t/c,d=[],p=[],x=[],m=[];for(let g=0;g<u;g++){let _=g*f-a;for(let v=0;v<l;v++){let y=v*h-r;p.push(y,-_,0),x.push(0,0,1),m.push(v/o),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let _=0;_<o;_++){let v=_+l*g,y=_+l*(g+1),S=_+1+l*(g+1),w=_+1+l*g;d.push(v,y,w),d.push(y,S,w)}this.setIndex(d),this.setAttribute("position",new pn(p,3)),this.setAttribute("normal",new pn(x,3)),this.setAttribute("uv",new pn(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ko=class i extends Fn{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,u=[],h=new N,f=new N,d=[],p=[],x=[],m=[];for(let g=0;g<=n;g++){let _=[],v=g/n,y=a+v*o,S=e*Math.cos(y),w=Math.sqrt(e*e-S*S),b=0;g===0&&a===0?b=.5/t:g===n&&c===Math.PI&&(b=-.5/t);for(let M=0;M<=t;M++){let R=M/t,T=s+R*r;h.x=-w*Math.cos(T),h.y=S,h.z=w*Math.sin(T),p.push(h.x,h.y,h.z),f.copy(h).normalize(),x.push(f.x,f.y,f.z),m.push(R+b,1-v),_.push(l++)}u.push(_)}for(let g=0;g<n;g++)for(let _=0;_<t;_++){let v=u[g][_+1],y=u[g][_],S=u[g+1][_],w=u[g+1][_+1];(g!==0||a>0)&&d.push(v,y,w),(g!==n-1||c<Math.PI)&&d.push(y,S,w)}this.setIndex(d),this.setAttribute("position",new pn(p,3)),this.setAttribute("normal",new pn(x,3)),this.setAttribute("uv",new pn(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function Ur(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Ig(s))s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Ig(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function qn(i){let e={};for(let t=0;t<i.length;t++){let n=Ur(i[t]);for(let s in n)e[s]=n[s]}return e}function Ig(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Ev(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function xd(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ct.workingColorSpace}var A0={clone:Ur,merge:qn},Rv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cv=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,rs=class extends oi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Rv,this.fragmentShader=Cv,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ur(e.uniforms),this.uniformsGroups=Ev(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Fe().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ve().fromArray(s.value);break;case"v3":this.uniforms[n].value=new N().fromArray(s.value);break;case"v4":this.uniforms[n].value=new gt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Qe().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ze().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ql=class extends rs{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ir=class extends oi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Fe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Bu,this.normalScale=new Ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},gn=class extends Ir{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ve(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Fe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Fe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Fe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return tt(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Pi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Pi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Xl=class extends oi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=p0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},jl=class extends oi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function er(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function No(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function Pv(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function Lg(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let c=0;c!==e;++c)s[a++]=i[o+c]}return s}function Iv(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var as=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Kl=class extends as{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:If,endingEnd:If}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Lf:r=e,o=2*t-n;break;case Df:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Lf:a=e,c=2*n-t;break;case Df:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,u=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-t)/(s-t),x=p*p,m=x*p,g=-f*m+2*f*x-f*p,_=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*p+1,v=(-1-d)*m+(1.5+d)*x+.5*p,y=d*m-d*x;for(let S=0;S!==o;++S)r[S]=g*a[u+S]+_*a[l+S]+v*a[c+S]+y*a[h+S];return r}},Yl=class extends as{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=(n-t)/(s-t),h=1-u;for(let f=0;f!==o;++f)r[f]=a[l+f]*h+a[c+f]*u;return r}},Jl=class extends as{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Zl=class extends as{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,u=this.inTangents,h=this.outTangents;if(!u||!h){let p=(n-t)/(s-t),x=1-p;for(let m=0;m!==o;++m)r[m]=a[l+m]*x+a[c+m]*p;return r}let f=o*2,d=e-1;for(let p=0;p!==o;++p){let x=a[l+p],m=a[c+p],g=d*f+p*2,_=h[g],v=h[g+1],y=e*f+p*2,S=u[y],w=u[y+1],b=Dv(n,t,_,S,s);r[p]=E0(b,x,v,w,m)}return r}};function E0(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Lv(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Dv(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=E0(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=Lv(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var ci=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=er(t,this.TimeBufferType),this.values=er(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:er(e.times,Array),values:er(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),No(e.settings)&&(n.settings={inTangents:er(e.settings.inTangents,Array),outTangents:er(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Jl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Yl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Kl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Zl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Er:t=this.InterpolantFactoryMethodDiscrete;break;case Rr:t=this.InterpolantFactoryMethodLinear;break;case Il:t=this.InterpolantFactoryMethodSmooth;break;case Pf:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return He("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Er;case this.InterpolantFactoryMethodLinear:return Rr;case this.InterpolantFactoryMethodSmooth:return Il;case this.InterpolantFactoryMethodBezier:return Pf}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;No(this.settings)&&(Dg(this.settings.inTangents,e),Dg(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;No(this.settings)&&(Ng(this.settings.inTangents,e),Ng(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ke("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ke("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Ke("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){Ke("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Fy(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Ke("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Il,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],u=e[o+1];if(l!==u&&(o!==1||l!==e[0]))if(s)c=!0;else{let h=o*n,f=h-n,d=h+n;for(let p=0;p!==n;++p){let x=t[h+p];if(x!==t[f+p]||x!==t[d+p]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let h=o*n,f=a*n;for(let d=0;d!==n;++d)t[f+d]=t[h+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,No(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Dg(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Ng(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}ci.prototype.ValueTypeName="";ci.prototype.TimeBufferType=Float32Array;ci.prototype.ValueBufferType=Float32Array;ci.prototype.DefaultInterpolation=Rr;var Fs=class extends ci{constructor(e,t,n){super(e,t,n)}};Fs.prototype.ValueTypeName="bool";Fs.prototype.ValueBufferType=Array;Fs.prototype.DefaultInterpolation=Er;Fs.prototype.InterpolantFactoryMethodLinear=void 0;Fs.prototype.InterpolantFactoryMethodSmooth=void 0;var Yo=class extends ci{constructor(e,t,n,s){super(e,t,n,s)}};Yo.prototype.ValueTypeName="color";var Os=class extends ci{constructor(e,t,n,s){super(e,t,n,s)}};Os.prototype.ValueTypeName="number";var $l=class extends as{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let u=l+o;l!==u;l+=4)_i.slerpFlat(r,0,a,l-o,a,l,c);return r}},Us=class extends ci{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new $l(this.times,this.values,this.getValueSize(),e)}};Us.prototype.ValueTypeName="quaternion";Us.prototype.InterpolantFactoryMethodSmooth=void 0;var Bs=class extends ci{constructor(e,t,n){super(e,t,n)}};Bs.prototype.ValueTypeName="string";Bs.prototype.ValueBufferType=Array;Bs.prototype.DefaultInterpolation=Er;Bs.prototype.InterpolantFactoryMethodLinear=void 0;Bs.prototype.InterpolantFactoryMethodSmooth=void 0;var sr=class extends ci{constructor(e,t,n,s){super(e,t,n,s)}};sr.prototype.ValueTypeName="vector";var Jo=class{constructor(e="",t=-1,n=[],s=d0){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=us(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(kv(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(ci.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let c=[],l=[];c.push((o+r-1)%r,o,(o+1)%r),l.push(0,1,0);let u=Pv(c);c=Lg(c,1,u),l=Lg(l,1,u),!s&&c[0]===0&&(c.push(r),l.push(l[0])),a.push(new Os(".morphTargetInfluences["+t[o].name+"]",c,l).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,c=e.length;o<c;o++){let l=e[o],u=l.name.match(r);if(u&&u.length>1){let h=u[1],f=s[h];f||(s[h]=f=[]),f.push(l)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Nv(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Os;case"vector":case"vector2":case"vector3":case"vector4":return sr;case"color":return Yo;case"quaternion":return Us;case"bool":case"boolean":return Fs;case"string":return Bs}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function kv(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Nv(i.type);if(i.times===void 0){let n=[],s=[];Iv(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),No(i.settings)&&(t.settings={inTangents:er(i.settings.inTangents,Float32Array),outTangents:er(i.settings.outTangents,Float32Array)}),t}var Qi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(kg(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!kg(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function kg(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Ql=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=l.length;h<f;h+=2){let d=l[h],p=l[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},R0=new Ql,os=class{constructor(e){this.manager=e!==void 0?e:R0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};os.DEFAULT_MATERIAL_NAME="__DEFAULT";var Rs={},Ff=class extends Error{constructor(e,t){super(e),this.response=t}},Ca=class extends os{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Qi.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Rs[e]!==void 0){Rs[e].push({onLoad:t,onProgress:n,onError:s});return}Rs[e]=[],Rs[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,c=this.responseType;fetch(a).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&He("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let u=Rs[e],h=l.body.getReader(),f=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=f?parseInt(f):0,p=d!==0,x=0,m=new ReadableStream({start(g){_();function _(){h.read().then(({done:v,value:y})=>{if(v)g.close();else{x+=y.byteLength;let S=new ProgressEvent("progress",{lengthComputable:p,loaded:x,total:d});for(let w=0,b=u.length;w<b;w++){let M=u[w];M.onProgress&&M.onProgress(S)}g.enqueue(y),_()}},v=>{g.error(v)})}}});return new Response(m)}else throw new Ff(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(u=>new DOMParser().parseFromString(u,o));case"json":return l.json();default:if(o==="")return l.text();{let h=/charset="?([^;"\s]*)"?/i.exec(o),f=h&&h[1]?h[1].toLowerCase():void 0,d=new TextDecoder(f);return l.arrayBuffer().then(p=>d.decode(p))}}}).then(l=>{Qi.add(`file:${e}`,l);let u=Rs[e];delete Rs[e];for(let h=0,f=u.length;h<f;h++){let d=u[h];d.onLoad&&d.onLoad(l)}}).catch(l=>{let u=Rs[e];if(u===void 0)throw this.manager.itemError(e),l;delete Rs[e];for(let h=0,f=u.length;h<f;h++){let d=u[h];d.onError&&d.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var oa=new WeakMap,eu=class extends os{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Qi.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=oa.get(a);h===void 0&&(h=[],oa.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=ga("img");function c(){u(),t&&t(this);let h=oa.get(this)||[];for(let f=0;f<h.length;f++){let d=h[f];d.onLoad&&d.onLoad(this)}oa.delete(this),r.manager.itemEnd(e)}function l(h){u(),s&&s(h),Qi.remove(`image:${e}`);let f=oa.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(h)}oa.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Qi.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var zs=class extends os{constructor(e){super(e)}load(e,t,n,s){let r=new vn,a=new eu(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Pa=class extends ln{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Fe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}};var Af=new ze,Fg=new N,Og=new N,Ia=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ve(512,512),this.mapType=ui,this.map=null,this.mapPass=null,this.matrix=new ze,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ls,this._frameExtents=new Ve(1,1),this._viewportCount=1,this._viewports=[new gt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Fg.setFromMatrixPosition(e.matrixWorld),t.position.copy(Fg),Og.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Og),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Af.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Af,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===ma||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),t.multiply(Af)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},El=new N,Rl=new _i,$i=new N,Zo=class extends ln{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ze,this.projectionMatrix=new ze,this.projectionMatrixInverse=new ze,this.coordinateSystem=Ci,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(El,Rl,$i),$i.x===1&&$i.y===1&&$i.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(El,Rl,$i.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(El,Rl,$i),$i.x===1&&$i.y===1&&$i.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(El,Rl,$i.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Qs=new N,Ug=new Ve,Bg=new Ve,yn=class extends Zo{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Cr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ko*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Cr*2*Math.atan(Math.tan(ko*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Qs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Qs.x,Qs.y).multiplyScalar(-e/Qs.z),Qs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qs.x,Qs.y).multiplyScalar(-e/Qs.z)}getViewSize(e,t){return this.getViewBounds(e,Ug,Bg),t.subVectors(Bg,Ug)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ko*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Of=class extends Ia{constructor(){super(new yn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Cr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},$o=class extends Pa{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(ln.DEFAULT_UP),this.updateMatrix(),this.target=new ln,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Of}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Uf=class extends Ia{constructor(){super(new yn(90,1,.5,500)),this.isPointLightShadow=!0}},Qo=class extends Pa{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Uf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Lr=class extends Zo{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Bf=class extends Ia{constructor(){super(new Lr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Dr=class extends Pa{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ln.DEFAULT_UP),this.updateMatrix(),this.target=new ln,this.shadow=new Bf}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Gs=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Ef=new WeakMap,ec=class extends os{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&He("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&He("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Qi.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(l=>{Ef.has(a)===!0?(s&&s(Ef.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(l),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Qi.add(`image-bitmap:${e}`,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),Ef.set(c,l),Qi.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Qi.add(`image-bitmap:${e}`,c),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ca=-90,la=1,La=class extends ln{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new yn(ca,la,e,t);s.layers=this.layers,this.add(s);let r=new yn(ca,la,e,t);r.layers=this.layers,this.add(r);let a=new yn(ca,la,e,t);a.layers=this.layers,this.add(a);let o=new yn(ca,la,e,t);o.layers=this.layers,this.add(o);let c=new yn(ca,la,e,t);c.layers=this.layers,this.add(c);let l=new yn(ca,la,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===Ci)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===ma)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,u]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,f,d),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},tu=class extends yn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var _d="\\[\\]\\.:\\/",Fv=new RegExp("["+_d+"]","g"),yd="[^"+_d+"]",Ov="[^"+_d.replace("\\.","")+"]",Uv=/((?:WC+[\/:])*)/.source.replace("WC",yd),Bv=/(WCOD+)?/.source.replace("WCOD",Ov),zv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",yd),Gv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",yd),Hv=new RegExp("^"+Uv+Bv+zv+Gv+"$"),Vv=["material","materials","bones","map"],Cl=["__proto__","constructor","prototype"],zf=class{constructor(e,t,n){let s=n||Bt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Bt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Fv,"")}static parseTrackName(e){let t=Hv.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Vv.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){He("PropertyBinding: No target node found for track: "+this.path+".");return}if(Cl.includes(n)||Cl.includes(t.objectIndex)||Cl.includes(s)||Cl.includes(r)){Ke("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ke("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ke("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ke("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ke("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Ke("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;Ke("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){Ke("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Bt.Composite=zf;Bt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Bt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Bt.prototype.GetterByBindingType=[Bt.prototype._getValue_direct,Bt.prototype._getValue_array,Bt.prototype._getValue_arrayElement,Bt.prototype._getValue_toArray];Bt.prototype.SetterByBindingTypeAndVersioning=[[Bt.prototype._setValue_direct,Bt.prototype._setValue_direct_setNeedsUpdate,Bt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_array,Bt.prototype._setValue_array_setNeedsUpdate,Bt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_arrayElement,Bt.prototype._setValue_arrayElement_setNeedsUpdate,Bt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Bt.prototype._setValue_fromArray,Bt.prototype._setValue_fromArray_setNeedsUpdate,Bt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var vE=new Float32Array(1);var zg=new ze,tc=class{constructor(e,t,n=0,s=1/0){this.ray=new is(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new _a,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ke("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return zg.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(zg),this}intersectObject(e,t=!0,n=[]){return Gf(e,this,n,t),n.sort(Gg),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Gf(e[s],this,n,t);return n.sort(Gg),n}};function Gg(i,e){return i.distance-e.distance}function Gf(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Gf(r[a],e,t,!0)}}var Hf=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};var Hg=new N,Pl=new N,ua=new N,ha=new N,Rf=new N,Wv=new N,qv=new N,Qn=class{constructor(e=new N,t=new N){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){Hg.subVectors(e,this.start),Pl.subVectors(this.end,this.start);let n=Pl.dot(Pl);if(n===0)return 0;let r=Pl.dot(Hg)/n;return t&&(r=tt(r,0,1)),r}closestPointToPoint(e,t,n){let s=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(s).add(this.start)}distanceSqToLine3(e,t=Wv,n=qv){let s=10000000000000001e-32,r,a,o=this.start,c=e.start,l=this.end,u=e.end;ua.subVectors(l,o),ha.subVectors(u,c),Rf.subVectors(o,c);let h=ua.dot(ua),f=ha.dot(ha),d=ha.dot(Rf);if(h<=s&&f<=s)return t.copy(o),n.copy(c),t.distanceToSquared(n);if(h<=s)r=0,a=d/f,a=tt(a,0,1);else{let p=ua.dot(Rf);if(f<=s)a=0,r=tt(-p/h,0,1);else{let x=ua.dot(ha),m=h*f-x*x;m!==0?r=tt((x*d-p*f)/m,0,1):r=0,a=(x*r+d)/f,a<0?(a=0,r=tt(-p/h,0,1)):a>1&&(a=1,r=tt((x-p)/h,0,1))}}return t.copy(o).addScaledVector(ua,r),n.copy(c).addScaledVector(ha,a),t.distanceToSquared(n)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};function vd(i,e,t,n){let s=Xv(n);switch(t){case od:return i*e;case au:return i*e/s.components*s.byteLength;case ac:return i*e/s.components*s.byteLength;case ar:return i*e*2/s.components*s.byteLength;case ou:return i*e*2/s.components*s.byteLength;case cd:return i*e*3/s.components*s.byteLength;case ai:return i*e*4/s.components*s.byteLength;case cu:return i*e*4/s.components*s.byteLength;case oc:case cc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case lc:case uc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case uu:case fu:return Math.max(i,16)*Math.max(e,8)/4;case lu:case hu:return Math.max(i,8)*Math.max(e,8)/2;case du:case pu:case gu:case bu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case mu:case hc:case xu:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case _u:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case yu:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case vu:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Su:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Mu:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case wu:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Tu:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Au:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Eu:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ru:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Cu:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Pu:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Iu:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Lu:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Du:case Nu:case ku:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Fu:case Ou:return Math.ceil(i/4)*Math.ceil(e/4)*8;case fc:case Uu:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Xv(i){switch(i){case ui:case id:return{byteLength:1,components:1};case Fa:case sd:case Gi:return{byteLength:2,components:1};case su:case ru:return{byteLength:2,components:4};case Ii:case iu:case kn:return{byteLength:4,components:1};case rd:case ad:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function J0(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function jv(i){let e=new WeakMap;function t(c,l){let u=c.array,h=c.usage,f=u.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,u,h),c.onUploadCallback();let p;if(u instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=i.HALF_FLOAT;else if(u instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=i.SHORT;else if(u instanceof Uint32Array)p=i.UNSIGNED_INT;else if(u instanceof Int32Array)p=i.INT;else if(u instanceof Int8Array)p=i.BYTE;else if(u instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:d,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:f}}function n(c,l,u){let h=l.array,f=l.updateRanges;if(i.bindBuffer(u,c),f.length===0)i.bufferSubData(u,0,h);else{f.sort(s);let d=0;for(let p=1;p<f.length;p++){let x=f[d],m=f[p];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++d,f[d]=m)}f.length=d+1;for(let p=0,x=f.length;p<x;p++){let m=f[p];i.bufferSubData(u,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=e.get(c);l&&(i.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let h=e.get(c);(!h||h.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let u=e.get(c);if(u===void 0)e.set(c,t(c,l));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,c,l),u.version=c.version}}return{get:r,remove:a,update:o}}var Kv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Yv=`#ifdef USE_ALPHAHASH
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
#endif`,Jv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Zv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$v=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Qv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,eS=`#ifdef USE_AOMAP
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
#endif`,tS=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,nS=`#ifdef USE_BATCHING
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
#endif`,iS=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,sS=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,rS=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,aS=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,oS=`#ifdef USE_IRIDESCENCE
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
#endif`,cS=`#ifdef USE_BUMPMAP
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
#endif`,lS=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,uS=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hS=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,fS=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,dS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,pS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,mS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,gS=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,bS=`#define PI 3.141592653589793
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
} // validated`,xS=`vec3 transformedNormal = objectNormal;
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
#endif`,_S=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,yS=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,vS=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,SS=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,MS="gl_FragColor = linearToOutputTexel( gl_FragColor );",wS=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,TS=`#ifdef USE_ENVMAP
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
#endif`,AS=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ES=`#ifdef USE_ENVMAP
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
#endif`,RS=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,CS=`#ifdef USE_ENVMAP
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
#endif`,PS=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,IS=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,LS=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,DS=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,NS=`#ifdef USE_GRADIENTMAP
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
}`,kS=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,FS=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,OS=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,US=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,BS=`#ifdef USE_ANISOTROPY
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
#endif`,zS=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,GS=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,HS=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,VS=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,WS=`PhysicalMaterial material;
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
#endif`,qS=`uniform sampler2D dfgLUT;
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
}`,XS=`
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
#endif`,jS=`#if defined( RE_IndirectDiffuse )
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
#endif`,KS=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,YS=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,JS=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ZS=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$S=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,QS=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,eM=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tM=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,nM=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,iM=`#if defined( USE_POINTS_UV )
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
#endif`,sM=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,rM=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,aM=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,oM=`#if defined( USE_MORPHCOLORS )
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
#endif`,cM=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lM=`#ifdef USE_MORPHTARGETS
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
#endif`,uM=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hM=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,fM=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,dM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,gM=`#ifdef USE_NORMALMAP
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
#endif`,bM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,_M=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,yM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,vM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,SM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,MM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,wM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,TM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,AM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,EM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,RM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,CM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,PM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,IM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,LM=`float getShadowMask() {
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
}`,DM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,NM=`#ifdef USE_SKINNING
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
#endif`,kM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,FM=`#ifdef USE_SKINNING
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
#endif`,OM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,UM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,BM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,GM=`#ifdef USE_TRANSMISSION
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
#endif`,HM=`#ifdef USE_TRANSMISSION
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
#endif`,VM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,WM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,qM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,XM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,jM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,KM=`uniform sampler2D t2D;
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
}`,YM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,JM=`uniform float backgroundBlurriness;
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
}`,ZM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$M=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,QM=`#include <common>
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
}`,ew=`#if DEPTH_PACKING == 3200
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
}`,tw=`#define DISTANCE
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
}`,nw=`#define DISTANCE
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
}`,iw=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,sw=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rw=`uniform float scale;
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
}`,aw=`uniform vec3 diffuse;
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
}`,ow=`#include <common>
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
}`,cw=`uniform vec3 diffuse;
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
}`,lw=`#define LAMBERT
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
}`,uw=`#define LAMBERT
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
}`,hw=`#define MATCAP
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
}`,fw=`#define MATCAP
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
}`,dw=`#define NORMAL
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
}`,pw=`#define NORMAL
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
}`,mw=`#define PHONG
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
}`,gw=`#define PHONG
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
}`,bw=`#define STANDARD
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
}`,xw=`#define STANDARD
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
}`,_w=`#define TOON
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
}`,yw=`#define TOON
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
}`,vw=`uniform float size;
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
}`,Sw=`uniform vec3 diffuse;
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
}`,Mw=`#include <common>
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
}`,ww=`uniform vec3 color;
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
}`,Tw=`uniform float rotation;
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
}`,Aw=`uniform vec3 diffuse;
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
}`,lt={alphahash_fragment:Kv,alphahash_pars_fragment:Yv,alphamap_fragment:Jv,alphamap_pars_fragment:Zv,alphatest_fragment:$v,alphatest_pars_fragment:Qv,aomap_fragment:eS,aomap_pars_fragment:tS,batching_pars_vertex:nS,batching_vertex:iS,begin_vertex:sS,beginnormal_vertex:rS,bsdfs:aS,iridescence_fragment:oS,bumpmap_pars_fragment:cS,clipping_planes_fragment:lS,clipping_planes_pars_fragment:uS,clipping_planes_pars_vertex:hS,clipping_planes_vertex:fS,color_fragment:dS,color_pars_fragment:pS,color_pars_vertex:mS,color_vertex:gS,common:bS,defaultnormal_vertex:xS,displacementmap_pars_vertex:_S,displacementmap_vertex:yS,emissivemap_fragment:vS,emissivemap_pars_fragment:SS,colorspace_fragment:MS,colorspace_pars_fragment:wS,envmap_fragment:TS,envmap_common_pars_fragment:AS,envmap_pars_fragment:ES,envmap_pars_vertex:RS,envmap_physical_pars_fragment:BS,envmap_vertex:CS,fog_vertex:PS,fog_pars_vertex:IS,fog_fragment:LS,fog_pars_fragment:DS,gradientmap_pars_fragment:NS,lightmap_pars_fragment:kS,lights_lambert_fragment:FS,lights_lambert_pars_fragment:OS,lights_pars_begin:US,lights_toon_fragment:zS,lights_toon_pars_fragment:GS,lights_phong_fragment:HS,lights_phong_pars_fragment:VS,lights_physical_fragment:WS,lights_physical_pars_fragment:qS,lights_fragment_begin:XS,lights_fragment_maps:jS,lights_fragment_end:KS,lightprobes_pars_fragment:YS,logdepthbuf_fragment:JS,logdepthbuf_pars_fragment:ZS,logdepthbuf_pars_vertex:$S,logdepthbuf_vertex:QS,map_fragment:eM,map_pars_fragment:tM,map_particle_fragment:nM,map_particle_pars_fragment:iM,metalnessmap_fragment:sM,metalnessmap_pars_fragment:rM,morphinstance_vertex:aM,morphcolor_vertex:oM,morphnormal_vertex:cM,morphtarget_pars_vertex:lM,morphtarget_vertex:uM,normal_fragment_begin:hM,normal_fragment_maps:fM,normal_pars_fragment:dM,normal_pars_vertex:pM,normal_vertex:mM,normalmap_pars_fragment:gM,clearcoat_normal_fragment_begin:bM,clearcoat_normal_fragment_maps:xM,clearcoat_pars_fragment:_M,iridescence_pars_fragment:yM,opaque_fragment:vM,packing:SM,premultiplied_alpha_fragment:MM,project_vertex:wM,dithering_fragment:TM,dithering_pars_fragment:AM,roughnessmap_fragment:EM,roughnessmap_pars_fragment:RM,shadowmap_pars_fragment:CM,shadowmap_pars_vertex:PM,shadowmap_vertex:IM,shadowmask_pars_fragment:LM,skinbase_vertex:DM,skinning_pars_vertex:NM,skinning_vertex:kM,skinnormal_vertex:FM,specularmap_fragment:OM,specularmap_pars_fragment:UM,tonemapping_fragment:BM,tonemapping_pars_fragment:zM,transmission_fragment:GM,transmission_pars_fragment:HM,uv_pars_fragment:VM,uv_pars_vertex:WM,uv_vertex:qM,worldpos_vertex:XM,background_vert:jM,background_frag:KM,backgroundCube_vert:YM,backgroundCube_frag:JM,cube_vert:ZM,cube_frag:$M,depth_vert:QM,depth_frag:ew,distance_vert:tw,distance_frag:nw,equirect_vert:iw,equirect_frag:sw,linedashed_vert:rw,linedashed_frag:aw,meshbasic_vert:ow,meshbasic_frag:cw,meshlambert_vert:lw,meshlambert_frag:uw,meshmatcap_vert:hw,meshmatcap_frag:fw,meshnormal_vert:dw,meshnormal_frag:pw,meshphong_vert:mw,meshphong_frag:gw,meshphysical_vert:bw,meshphysical_frag:xw,meshtoon_vert:_w,meshtoon_frag:yw,points_vert:vw,points_frag:Sw,shadow_vert:Mw,shadow_frag:ww,sprite_vert:Tw,sprite_frag:Aw},bc=class extends yi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new qo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ra(5,5,5),r=new rs({name:"CubemapFromEquirect",uniforms:Ur(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Sn,blending:kr});r.uniforms.tEquirect.value=t;let a=new It(s,r),o=t.minFilter;return t.minFilter===li&&(t.minFilter=cn),new La(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},qu=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new La(1,10,null),this._boxMesh=new It(new Ra(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===Hs||e.mapping===rr?(this._cubemapMaterial===null&&(this._cubemapMaterial=P0(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=C0(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=P0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=C0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Xu(i,e,t){return new bc(i,{minFilter:li,generateMipmaps:e,type:Gi,colorSpace:Zn,depthBuffer:t})}function Ga(i,e,t){return new rs({name:i,uniforms:e,vertexShader:lt.cube_vert,fragmentShader:t,side:Sn,blending:kr,depthTest:!1,depthWrite:!1})}function C0(i){return Ga(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function P0(i){return Ga(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Ew=256,I0=256,Rw=512,wd=class{constructor(e){this._cubeMapGenerator=new qu(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(pc(6/r),16),Ew),o=Math.min(2*a,I0),c=2/o,l=2/a,u=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Xu(a,!1,!1),n.texture.minFilter=cn);let h=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Cw());let f=this._blurMaterial.uniforms;return f.envMap.value=h.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(h.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===Hs||e.mapping===rr?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(pc(s),I0),Rw);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Xu(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function Cw(){return Ga("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Le={common:{diffuse:{value:new Fe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Qe}},envmap:{envMap:{value:null},envMapRotation:{value:new Qe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Qe},normalScale:{value:new Ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Fe(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Fe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0},uvTransform:{value:new Qe}},sprite:{diffuse:{value:new Fe(16777215)},opacity:{value:1},center:{value:new Ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Qe},alphaMap:{value:null},alphaMapTransform:{value:new Qe},alphaTest:{value:0}}},fs={basic:{uniforms:qn([Le.common,Le.specularmap,Le.envmap,Le.aomap,Le.lightmap,Le.fog]),vertexShader:lt.meshbasic_vert,fragmentShader:lt.meshbasic_frag},lambert:{uniforms:qn([Le.common,Le.specularmap,Le.envmap,Le.aomap,Le.lightmap,Le.emissivemap,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.fog,Le.lights,{emissive:{value:new Fe(0)},envMapIntensity:{value:1}}]),vertexShader:lt.meshlambert_vert,fragmentShader:lt.meshlambert_frag},phong:{uniforms:qn([Le.common,Le.specularmap,Le.envmap,Le.aomap,Le.lightmap,Le.emissivemap,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.fog,Le.lights,{emissive:{value:new Fe(0)},specular:{value:new Fe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:lt.meshphong_vert,fragmentShader:lt.meshphong_frag},standard:{uniforms:qn([Le.common,Le.envmap,Le.aomap,Le.lightmap,Le.emissivemap,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.roughnessmap,Le.metalnessmap,Le.fog,Le.lights,{emissive:{value:new Fe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:lt.meshphysical_vert,fragmentShader:lt.meshphysical_frag},toon:{uniforms:qn([Le.common,Le.aomap,Le.lightmap,Le.emissivemap,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.gradientmap,Le.fog,Le.lights,{emissive:{value:new Fe(0)}}]),vertexShader:lt.meshtoon_vert,fragmentShader:lt.meshtoon_frag},matcap:{uniforms:qn([Le.common,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.fog,{matcap:{value:null}}]),vertexShader:lt.meshmatcap_vert,fragmentShader:lt.meshmatcap_frag},points:{uniforms:qn([Le.points,Le.fog]),vertexShader:lt.points_vert,fragmentShader:lt.points_frag},dashed:{uniforms:qn([Le.common,Le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:lt.linedashed_vert,fragmentShader:lt.linedashed_frag},depth:{uniforms:qn([Le.common,Le.displacementmap]),vertexShader:lt.depth_vert,fragmentShader:lt.depth_frag},normal:{uniforms:qn([Le.common,Le.bumpmap,Le.normalmap,Le.displacementmap,{opacity:{value:1}}]),vertexShader:lt.meshnormal_vert,fragmentShader:lt.meshnormal_frag},sprite:{uniforms:qn([Le.sprite,Le.fog]),vertexShader:lt.sprite_vert,fragmentShader:lt.sprite_frag},background:{uniforms:{uvTransform:{value:new Qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:lt.background_vert,fragmentShader:lt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Qe}},vertexShader:lt.backgroundCube_vert,fragmentShader:lt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:lt.cube_vert,fragmentShader:lt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:lt.equirect_vert,fragmentShader:lt.equirect_frag},distance:{uniforms:qn([Le.common,Le.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:lt.distance_vert,fragmentShader:lt.distance_frag},shadow:{uniforms:qn([Le.lights,Le.fog,{color:{value:new Fe(0)},opacity:{value:1}}]),vertexShader:lt.shadow_vert,fragmentShader:lt.shadow_frag}};fs.physical={uniforms:qn([fs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Qe},clearcoatNormalScale:{value:new Ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Qe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Qe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Qe},sheen:{value:0},sheenColor:{value:new Fe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Qe},transmissionSamplerSize:{value:new Ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Qe},attenuationDistance:{value:0},attenuationColor:{value:new Fe(0)},specularColor:{value:new Fe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Qe},anisotropyVector:{value:new Ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Qe}}]),vertexShader:lt.meshphysical_vert,fragmentShader:lt.meshphysical_frag};var Vu={r:0,b:0,g:0},Pw=new ze,Z0=new Qe;Z0.set(-1,0,0,0,1,0,0,0,1);function Iw(i,e,t,n,s,r){let a=new Fe(0),o=s===!0?0:1,c,l,u=null,h=0,f=null,d=new WeakMap,p=null;function x(S){let w=S.isScene===!0?S.background:null;if(w&&w.isTexture){let b=w.mapping;(b===Hs||b===rr||b===ic||b===sc)&&S.backgroundBlurriness>0&&w.isPMREMTexture===!1?w=m(S):w=e.get(w)}return w}function m(S){let w=S.background,b=d.get(S);b===void 0&&(b={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){b.texture.removeEventListener("dispose",b.onTextureDispose),b.texture=null,b.renderTarget.dispose(),b.renderTarget=null}},d.set(S,b));let M=S.backgroundBlurriness;if(b.texture!==w||b.version!==w.pmremVersion||b.blurriness!==M){let R=w.image;if(!(R&&(w.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;p===null&&(p=new wd(i)),b.renderTarget=p.fromTexture(w,M,b.renderTarget),b.texture!==w&&(b.texture!==null&&b.texture.removeEventListener("dispose",b.onTextureDispose),w.addEventListener("dispose",b.onTextureDispose),b.texture=w),b.version=w.pmremVersion,b.blurriness=M}return b.renderTarget.texture}function g(S){let w=!1,b=x(S);b===null?v(a,o):b&&b.isColor&&(v(b,1),w=!0);let M=i.xr.getEnvironmentBlendMode();M==="additive"?t.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||w)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function _(S,w){let b=x(w);b&&b.isCubeTexture?(l===void 0&&(l=new It(new Ra(1,1,1),new rs({name:"BackgroundCubeMaterial",uniforms:Ur(fs.backgroundCube.uniforms),vertexShader:fs.backgroundCube.vertexShader,fragmentShader:fs.backgroundCube.fragmentShader,side:Sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(M,R,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=b,l.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Pw.makeRotationFromEuler(w.backgroundRotation)).transpose(),b.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Z0),l.material.toneMapped=ct.getTransfer(b.colorSpace)!==Pt,(u!==b||h!==b.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=b,h=b.version,f=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null)):b&&b.isTexture&&(c===void 0&&(c=new It(new ks(2,2),new rs({name:"BackgroundMaterial",uniforms:Ur(fs.background.uniforms),vertexShader:fs.background.vertexShader,fragmentShader:fs.background.fragmentShader,side:ei,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=b,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=ct.getTransfer(b.colorSpace)!==Pt,b.matrixAutoUpdate===!0&&b.updateMatrix(),c.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||h!==b.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=b,h=b.version,f=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function v(S,w){S.getRGB(Vu,xd(i)),t.buffers.color.setClear(Vu.r,Vu.g,Vu.b,w,r)}function y(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(S,w=1){a.set(S),o=w,v(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,v(a,o)},render:g,addToRenderList:_,dispose:y}}function Lw(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(P,L,D,k,z){let j=!1,W=h(P,k,D,L);r!==W&&(r=W,l(r.object)),j=d(P,k,D,z),j&&p(P,k,D,z),z!==null&&e.update(z,i.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,y(P,L,D,k),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function c(){return i.createVertexArray()}function l(P){return i.bindVertexArray(P)}function u(P){return i.deleteVertexArray(P)}function h(P,L,D,k){let z=k.wireframe===!0,j=n[L.id];j===void 0&&(j={},n[L.id]=j);let W=P.isInstancedMesh===!0?P.id:0,O=j[W];O===void 0&&(O={},j[W]=O);let H=O[D.id];H===void 0&&(H={},O[D.id]=H);let Z=H[z];return Z===void 0&&(Z=f(c()),H[z]=Z),Z}function f(P){let L=[],D=[],k=[];for(let z=0;z<t;z++)L[z]=0,D[z]=0,k[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:D,attributeDivisors:k,object:P,attributes:{},index:null}}function d(P,L,D,k){let z=r.attributes,j=L.attributes,W=0,O=D.getAttributes();for(let H in O)if(O[H].location>=0){let re=z[H],ae=j[H];if(ae===void 0&&(H==="instanceMatrix"&&P.instanceMatrix&&(ae=P.instanceMatrix),H==="instanceColor"&&P.instanceColor&&(ae=P.instanceColor)),re===void 0||re.attribute!==ae||ae&&re.data!==ae.data)return!0;W++}return r.attributesNum!==W||r.index!==k}function p(P,L,D,k){let z={},j=L.attributes,W=0,O=D.getAttributes();for(let H in O)if(O[H].location>=0){let re=j[H];re===void 0&&(H==="instanceMatrix"&&P.instanceMatrix&&(re=P.instanceMatrix),H==="instanceColor"&&P.instanceColor&&(re=P.instanceColor));let ae={};ae.attribute=re,re&&re.data&&(ae.data=re.data),z[H]=ae,W++}r.attributes=z,r.attributesNum=W,r.index=k}function x(){let P=r.newAttributes;for(let L=0,D=P.length;L<D;L++)P[L]=0}function m(P){g(P,0)}function g(P,L){let D=r.newAttributes,k=r.enabledAttributes,z=r.attributeDivisors;D[P]=1,k[P]===0&&(i.enableVertexAttribArray(P),k[P]=1),z[P]!==L&&(i.vertexAttribDivisor(P,L),z[P]=L)}function _(){let P=r.newAttributes,L=r.enabledAttributes;for(let D=0,k=L.length;D<k;D++)L[D]!==P[D]&&(i.disableVertexAttribArray(D),L[D]=0)}function v(P,L,D,k,z,j,W){W===!0?i.vertexAttribIPointer(P,L,D,z,j):i.vertexAttribPointer(P,L,D,k,z,j)}function y(P,L,D,k){x();let z=k.attributes,j=D.getAttributes(),W=L.defaultAttributeValues;for(let O in j){let H=j[O];if(H.location>=0){let Z=z[O];if(Z===void 0&&(O==="instanceMatrix"&&P.instanceMatrix&&(Z=P.instanceMatrix),O==="instanceColor"&&P.instanceColor&&(Z=P.instanceColor)),Z!==void 0){let re=Z.normalized,ae=Z.itemSize,Te=e.get(Z);if(Te===void 0)continue;let U=Te.buffer,K=Te.type,ne=Te.bytesPerElement,ce=K===i.INT||K===i.UNSIGNED_INT||Z.gpuType===iu;if(Z.isInterleavedBufferAttribute){let he=Z.data,Pe=he.isInterleavedBuffer===!0?he.stride:he.itemSize,at=Z.offset;if(he.isInstancedInterleavedBuffer||he.isInstancedBufferAttribute){for(let we=0;we<H.locationSize;we++)g(H.location+we,he.meshPerAttribute);P.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=he.meshPerAttribute*he.count)}else for(let we=0;we<H.locationSize;we++)m(H.location+we);i.bindBuffer(i.ARRAY_BUFFER,U);for(let we=0;we<H.locationSize;we++)v(H.location+we,ae/H.locationSize,K,re,Pe*ne,(at+ae/H.locationSize*we)*ne,ce)}else{if(Z.isInstancedBufferAttribute){for(let he=0;he<H.locationSize;he++)g(H.location+he,Z.meshPerAttribute);P.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let he=0;he<H.locationSize;he++)m(H.location+he);i.bindBuffer(i.ARRAY_BUFFER,U);for(let he=0;he<H.locationSize;he++)v(H.location+he,ae/H.locationSize,K,re,ae*ne,ae/H.locationSize*he*ne,ce)}}else if(W!==void 0){let re=W[O];if(re!==void 0)switch(re.length){case 2:i.vertexAttrib2fv(H.location,re);break;case 3:i.vertexAttrib3fv(H.location,re);break;case 4:i.vertexAttrib4fv(H.location,re);break;default:i.vertexAttrib1fv(H.location,re)}}}}_()}function S(){R();for(let P in n){let L=n[P];for(let D in L){let k=L[D];for(let z in k){let j=k[z];for(let W in j)u(j[W].object),delete j[W];delete k[z]}}delete n[P]}}function w(P){if(n[P.id]===void 0)return;let L=n[P.id];for(let D in L){let k=L[D];for(let z in k){let j=k[z];for(let W in j)u(j[W].object),delete j[W];delete k[z]}}delete n[P.id]}function b(P){for(let L in n){let D=n[L];for(let k in D){let z=D[k];if(z[P.id]===void 0)continue;let j=z[P.id];for(let W in j)u(j[W].object),delete j[W];delete z[P.id]}}}function M(P){for(let L in n){let D=n[L],k=P.isInstancedMesh===!0?P.id:0,z=D[k];if(z!==void 0){for(let j in z){let W=z[j];for(let O in W)u(W[O].object),delete W[O];delete z[j]}delete D[k],Object.keys(D).length===0&&delete n[L]}}}function R(){T(),a=!0,r!==s&&(r=s,l(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:T,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfObject:M,releaseStatesOfProgram:b,initAttributes:x,enableAttribute:m,disableUnusedAttributes:_}}function Dw(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,u){u!==0&&(i.drawArraysInstanced(n,c,l,u),t.update(l,n,u))}function o(c,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let f=0;for(let d=0;d<u;d++)f+=l[d];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Nw(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let b=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(b){return!(b!==ai&&n.convert(b)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(b){let M=b===Gi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(b!==ui&&b!==kn&&!M&&n.convert(b)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(b){if(b==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(He("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&He("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:h,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:y,maxSamples:S,samples:w}}function kw(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Jn,o=new Qe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let d=h.length!==0||f||n!==0||s;return s=f,n=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=u(h,f,0)},this.setState=function(h,f,d){let p=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,g=i.get(h);if(!s||p===null||p.length===0||r&&!m)r?u(null):l();else{let _=r?0:n,v=_*4,y=g.clippingState||null;c.value=y,y=u(p,f,v,d);for(let S=0;S!==v;++S)y[S]=t[S];g.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,f,d,p){let x=h!==null?h.length:0,m=null;if(x!==0){if(m=c.value,p!==!0||m===null){let g=d+x*4,_=f.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<g)&&(m=new Float32Array(g));for(let v=0,y=d;v!==x;++v,y+=4)a.copy(h[v]).applyMatrix4(_,o),a.normal.toArray(m,y),m[y+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}var L0=256,Fw=3,Ow=20,$0=256,Q0=16,Uw=3,Bw=new N,zw=new Fe,Ba=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new qu(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=Bw}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let h=c.autoClear,f=c.autoClearColor,d=c.autoClearDepth,p=c.autoClearStencil,x=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(e.background=c.getClearColor(zw));let m=new La(n,s,u);return m.position.copy(o),m.update(c,e),c.autoClear=h,c.autoClearColor=f,c.autoClearDepth=d,c.autoClearStencil=p,e.background=x,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(L0,pc(e))}_fromTexture(e,t){e.mapping===Hs||e.mapping===rr?this._setSize(e.image.length===0?L0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Xu(e,!1,!1),n=Math.log2(e)-Fw;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Xu(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Gw(),this._integrationMaterial=Hw());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Q0);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Uw)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/($0*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Vw());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function Gw(){return Ga("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${$0}u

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
	`)}function Hw(){return Ga("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Q0}},`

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
	`)}function Vw(){return Ga("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Ow}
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
	`)}function Ww(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===ic||d===sc)if(e.has(f)){let p=e.get(f).texture;return o(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let x=new bc(p.height);return x.fromEquirectangularTexture(i,f),e.set(f,x),f.addEventListener("dispose",l),o(x.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===ic||d===sc,x=d===Hs||d===rr;if(p||x){let m=t.get(f),g=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==g)return n===null&&(n=new Ba(i)),m=p?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,t.set(f,m),m.texture;if(m!==void 0)return m.texture;{let _=f.image;return p&&_&&_.height>0||x&&_&&c(_)?(n===null&&(n=new Ba(i)),m=p?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,t.set(f,m),f.addEventListener("dispose",u),m.texture):null}}}return f}function o(f,d){return d===ic?f.mapping=Hs:d===sc&&(f.mapping=rr),f}function c(f){let d=0,p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function l(f){let d=f.target;d.removeEventListener("dispose",l);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(f){let d=f.target;d.removeEventListener("dispose",u);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function qw(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Pi("WebGLRenderer: "+n+" extension not supported."),s}}}function Xw(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){c(p.target)}function c(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let x=r.get(p);x&&(e.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function l(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),a.register(x,x.id,x),t.memory.geometries++),x}function u(p){let x=p.attributes;for(let m in x)e.update(x[m],i.ARRAY_BUFFER)}function h(p){let x=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let _=x!==null?x.count:m.count-1,v=m.count>=65535?Sa:va,y=new v(Math.ceil(_/3)*6,1),S=y.array;if(x!==null){let b=x.array;g=x.version;for(let M=0,R=0;M<_;M+=3){let T=b[M+0],P=b[M+1],L=b[M+2];S[R++]=T,S[R++]=P,S[R++]=P,S[R++]=L,S[R++]=L,S[R++]=T}}else{g=m.version;for(let b=0,M=0;b<_;b+=3){let R=b+0,T=b+1,P=b+2;S[M++]=R,S[M++]=T,S[M++]=T,S[M++]=P,S[M++]=P,S[M++]=R}}y.version=g;let w=r.get(p);w&&e.remove(w),r.set(p,y)}function f(p){let x=r.get(p);if(x){let m=p.index;m!==null&&x.version<m.version&&h(p)}else h(p);return r.get(p)}function d(){for(let p in s){let x=s[p].deref();x!==void 0&&c(x)}}return{get:l,update:u,getWireframeAttribute:f,dispose:d}}function jw(i,e,t){let n;function s(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function c(h,f){i.drawElements(n,f,r,h*a),t.update(f,n,1)}function l(h,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,h*a,d),t.update(f,n,d))}function u(h,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,h,0,d);let x=0;for(let m=0;m<d;m++)x+=f[m];t.update(x,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Kw(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Ke("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Yw(i,e,t){let n=new WeakMap,s=new gt;function r(a,o,c){let l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0,f=n.get(o);if(f===void 0||f.count!==h){let R=function(){b.dispose(),n.delete(o),o.removeEventListener("dispose",R)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],v=0;d===!0&&(v=1),p===!0&&(v=2),x===!0&&(v=3);let y=o.attributes.position.count*v,S=1;y>e.maxTextureSize&&(S=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let w=new Float32Array(y*S*4*h),b=new Bo(w,y,S,h);b.type=kn,b.needsUpdate=!0;let M=v*4;for(let T=0;T<h;T++){let P=m[T],L=g[T],D=_[T],k=y*S*4*T;for(let z=0;z<P.count;z++){let j=z*M;d===!0&&(s.fromBufferAttribute(P,z),w[k+j+0]=s.x,w[k+j+1]=s.y,w[k+j+2]=s.z,w[k+j+3]=0),p===!0&&(s.fromBufferAttribute(L,z),w[k+j+4]=s.x,w[k+j+5]=s.y,w[k+j+6]=s.z,w[k+j+7]=0),x===!0&&(s.fromBufferAttribute(D,z),w[k+j+8]=s.x,w[k+j+9]=s.y,w[k+j+10]=s.z,w[k+j+11]=D.itemSize===4?s.w:1)}}f={count:h,texture:b,size:new Ve(y,S)},n.set(o,f),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let p=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Jw(i,e,t,n,s){let r=new WeakMap;function a(l){let u=s.render.frame,h=l.geometry,f=e.get(l,h);if(r.get(f)!==u&&(e.update(f),r.set(f,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==u&&(d.update(),r.set(d,u))}return f}function o(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:a,dispose:o}}var Zw={[Jf]:"LINEAR_TONE_MAPPING",[Zf]:"REINHARD_TONE_MAPPING",[$f]:"CINEON_TONE_MAPPING",[Qf]:"ACES_FILMIC_TONE_MAPPING",[td]:"AGX_TONE_MAPPING",[nc]:"NEUTRAL_TONE_MAPPING",[ed]:"CUSTOM_TONE_MAPPING"};function $w(i,e,t,n,s,r){let a=new yi(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,u=new Fn;u.setAttribute("position",new pn([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new pn([0,2,0,0,2,0],2));let h=new ql({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new It(u,h),d=new Lr(-1,1,1,-1,0,1),p=null,x=null,m=!1,g,_=null,v=[],y=!1,S=performance.now();this.setSize=function(w,b){a.setSize(w,b),o!==null&&o.setSize(w,b),c!==null&&c.setSize(w,b);for(let M=0;M<v.length;M++){let R=v[M];R.setSize&&R.setSize(w,b)}},this.setEffects=function(w){v=w,y=v.length>0&&v[0].isRenderPass===!0;let b=a.width,M=a.height;v.length>0&&o===null&&(o=new yi(b,M,{type:Gi,depthBuffer:!1,stencilBuffer:!1}),c=new yi(b,M,{type:Gi,depthBuffer:!1,stencilBuffer:!1}));let R=s===!0&&v.some(T=>T.needsDepthTexture===!0);R!==(a.depthTexture!==null)&&(R===!0&&l===null&&(l=new Ns(b,M),r===!0&&(l.format=ls,l.type=Or)),a.dispose(),a.depthTexture=R?l:null,a.resolveDepthBuffer=R,a.storeMultisampledDepthBuffer=R);for(let T=0;T<v.length;T++){let P=v[T];P.setSize&&P.setSize(b,M),R&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(w,b){if(m||w.toneMapping===cs&&v.length===0)return!1;if(_=b,b!==null){let M=b.width,R=b.height;(a.width!==M||a.height!==R)&&this.setSize(M,R)}return y===!1&&w.setRenderTarget(a),g=w.toneMapping,w.toneMapping=cs,!0},this.hasRenderPass=function(){return y},this.end=function(w){w.toneMapping=g,m=!0;let b=performance.now(),M=(b-S)/1e3;S=b;let R=a,T=o;for(let P=0;P<v.length;P++){let L=v[P];L.enabled!==!1&&(L.render(w,T,R,M),L.needsSwap!==!1&&(R=T,T=T===o?c:o))}if(p!==w.outputColorSpace||x!==w.toneMapping){p=w.outputColorSpace,x=w.toneMapping,h.defines={},ct.getTransfer(p)===Pt&&(h.defines.SRGB_TRANSFER="");let P=Zw[x];P&&(h.defines[P]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=R.texture,w.setRenderTarget(_),w.render(f,d),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}var eb=new vn,tb=new Ns(1,1),nb=new Xo(1),ib=new Bo,sb=new Hl,rb=new qo,D0=[],N0=[],k0=new Float32Array(16),F0=new Float32Array(9),O0=new Float32Array(4);function Ha(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=D0[s];if(r===void 0&&(r=new Float32Array(s),D0[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Mn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function wn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ku(i,e){let t=N0[e];t===void 0&&(t=new Int32Array(e),N0[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Qw(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function e1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mn(t,e))return;i.uniform2fv(this.addr,e),wn(t,e)}}function t1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Mn(t,e))return;i.uniform3fv(this.addr,e),wn(t,e)}}function n1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mn(t,e))return;i.uniform4fv(this.addr,e),wn(t,e)}}function i1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),wn(t,e)}else{if(Mn(t,n))return;O0.set(n),i.uniformMatrix2fv(this.addr,!1,O0),wn(t,n)}}function s1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),wn(t,e)}else{if(Mn(t,n))return;F0.set(n),i.uniformMatrix3fv(this.addr,!1,F0),wn(t,n)}}function r1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Mn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),wn(t,e)}else{if(Mn(t,n))return;k0.set(n),i.uniformMatrix4fv(this.addr,!1,k0),wn(t,n)}}function a1(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function o1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mn(t,e))return;i.uniform2iv(this.addr,e),wn(t,e)}}function c1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mn(t,e))return;i.uniform3iv(this.addr,e),wn(t,e)}}function l1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mn(t,e))return;i.uniform4iv(this.addr,e),wn(t,e)}}function u1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function h1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mn(t,e))return;i.uniform2uiv(this.addr,e),wn(t,e)}}function f1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mn(t,e))return;i.uniform3uiv(this.addr,e),wn(t,e)}}function d1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mn(t,e))return;i.uniform4uiv(this.addr,e),wn(t,e)}}function Yu(i){return i.version===0&&(i.compareFunction=fd,i.needsUpdate=!0),i}function p1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Yu(tb):r=eb,t.setTexture2D(e||r,s)}function m1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||sb,s)}function g1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Yu(nb):r=rb,t.setTextureCube(e||r,s)}function b1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||ib,s)}function x1(i){switch(i){case 5126:return Qw;case 35664:return e1;case 35665:return t1;case 35666:return n1;case 35674:return i1;case 35675:return s1;case 35676:return r1;case 5124:case 35670:return a1;case 35667:case 35671:return o1;case 35668:case 35672:return c1;case 35669:case 35673:return l1;case 5125:return u1;case 36294:return h1;case 36295:return f1;case 36296:return d1;case 35678:case 36198:case 36298:case 36306:case 35682:return p1;case 35679:case 36299:case 36307:return m1;case 35680:case 36300:case 36308:case 36293:return g1;case 36289:case 36303:case 36311:case 36292:return b1}}function _1(i,e){i.uniform1fv(this.addr,e)}function y1(i,e){let t=Ha(e,this.size,2);i.uniform2fv(this.addr,t)}function v1(i,e){let t=Ha(e,this.size,3);i.uniform3fv(this.addr,t)}function S1(i,e){let t=Ha(e,this.size,4);i.uniform4fv(this.addr,t)}function M1(i,e){let t=Ha(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function w1(i,e){let t=Ha(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function T1(i,e){let t=Ha(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function A1(i,e){i.uniform1iv(this.addr,e)}function E1(i,e){i.uniform2iv(this.addr,e)}function R1(i,e){i.uniform3iv(this.addr,e)}function C1(i,e){i.uniform4iv(this.addr,e)}function P1(i,e){i.uniform1uiv(this.addr,e)}function I1(i,e){i.uniform2uiv(this.addr,e)}function L1(i,e){i.uniform3uiv(this.addr,e)}function D1(i,e){i.uniform4uiv(this.addr,e)}function N1(i,e,t){let n=this.cache,s=e.length,r=Ku(t,s);Mn(n,r)||(i.uniform1iv(this.addr,r),wn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Yu(tb):a=eb;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function k1(i,e,t){let n=this.cache,s=e.length,r=Ku(t,s);Mn(n,r)||(i.uniform1iv(this.addr,r),wn(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||sb,r[a])}function F1(i,e,t){let n=this.cache,s=e.length,r=Ku(t,s);Mn(n,r)||(i.uniform1iv(this.addr,r),wn(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Yu(nb):a=rb;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function O1(i,e,t){let n=this.cache,s=e.length,r=Ku(t,s);Mn(n,r)||(i.uniform1iv(this.addr,r),wn(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||ib,r[a])}function U1(i){switch(i){case 5126:return _1;case 35664:return y1;case 35665:return v1;case 35666:return S1;case 35674:return M1;case 35675:return w1;case 35676:return T1;case 5124:case 35670:return A1;case 35667:case 35671:return E1;case 35668:case 35672:return R1;case 35669:case 35673:return C1;case 5125:return P1;case 36294:return I1;case 36295:return L1;case 36296:return D1;case 35678:case 36198:case 36298:case 36306:case 35682:return N1;case 35679:case 36299:case 36307:return k1;case 35680:case 36300:case 36308:case 36293:return F1;case 36289:case 36303:case 36311:case 36292:return O1}}var Td=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=x1(t.type)}},Ad=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=U1(t.type)}},Ed=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Sd=/(\w+)(\])?(\[|\.)?/g;function U0(i,e){i.seq.push(e),i.map[e.id]=e}function B1(i,e,t){let n=i.name,s=n.length;for(Sd.lastIndex=0;;){let r=Sd.exec(n),a=Sd.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){U0(t,l===void 0?new Td(o,i,e):new Ad(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new Ed(o),U0(t,h)),t=h}}}var Ua=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);B1(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function B0(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var z1=37297,G1=0;function H1(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var z0=new Qe;function V1(i){ct._getMatrix(z0,ct.workingColorSpace,i);let e=`mat3( ${z0.elements.map(t=>t.toFixed(4))} )`;switch(ct.getTransfer(i)){case Oo:return[e,"LinearTransferOETF"];case Pt:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function G0(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+H1(i.getShaderSource(e),o)}else return r}function W1(i,e){let t=V1(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var q1={[Jf]:"Linear",[Zf]:"Reinhard",[$f]:"Cineon",[Qf]:"ACESFilmic",[td]:"AgX",[nc]:"Neutral",[ed]:"Custom"};function X1(i,e){let t=q1[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Wu=new N;function j1(){ct.getLuminanceCoefficients(Wu);let i=Wu.x.toFixed(4),e=Wu.y.toFixed(4),t=Wu.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function K1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(gc).join(`
`)}function Y1(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function J1(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function gc(i){return i!==""}function H0(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function V0(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Z1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Rd(i){return i.replace(Z1,$1)}function $1(i,e){let t=lt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Rd(t)}var Q1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function W0(i){return i.replace(Q1,eT)}function eT(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function q0(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var tT={[Nr]:"SHADOWMAP_TYPE_PCF",[Da]:"SHADOWMAP_TYPE_VSM"};function nT(i){return tT[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var iT={[rr]:"ENVMAP_MODE_REFRACTION"};function sT(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":iT[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var rT={[Yf]:"ENVMAP_BLENDING_MULTIPLY",[u0]:"ENVMAP_BLENDING_MIX",[h0]:"ENVMAP_BLENDING_ADD"};function aT(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":rT[i.combine]||"ENVMAP_BLENDING_NONE"}function oT(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=nT(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=sT(t),h=aT(t),f=K1(t),d=Y1(r),p=s.createProgram(),x,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(gc).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(gc).join(`
`),m.length>0&&(m+=`
`)):(x=[q0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(gc).join(`
`),m=[q0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==cs?"#define TONE_MAPPING":"",t.toneMapping!==cs?lt.tonemapping_pars_fragment:"",t.toneMapping!==cs?X1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",lt.colorspace_pars_fragment,W1("linearToOutputTexel",t.outputColorSpace),j1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(gc).join(`
`)),a=Rd(a),a=H0(a,t),a=V0(a,t),o=Rd(o),o=H0(o,t),o=V0(o,t),a=W0(a),o=W0(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",t.glslVersion===pd?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===pd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=g+x+a,v=g+m+o,y=B0(s,s.VERTEX_SHADER,_),S=B0(s,s.FRAGMENT_SHADER,v);s.attachShader(p,y),s.attachShader(p,S),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function w(T){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(p)||"",L=s.getShaderInfoLog(y)||"",D=s.getShaderInfoLog(S)||"",k=P.trim(),z=L.trim(),j=D.trim(),W=!0,O=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,y,S);else{let H=G0(s,y,"vertex"),Z=G0(s,S,"fragment");Ke("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+k+`
`+H+`
`+Z)}else k!==""?He("WebGLProgram: Program Info Log:",k):(z===""||j==="")&&(O=!1);O&&(T.diagnostics={runnable:W,programLog:k,vertexShader:{log:z,prefix:x},fragmentShader:{log:j,prefix:m}})}s.deleteShader(y),s.deleteShader(S),b=new Ua(s,p),M=J1(s,p)}let b;this.getUniforms=function(){return b===void 0&&w(this),b};let M;this.getAttributes=function(){return M===void 0&&w(this),M};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=s.getProgramParameter(p,z1)),R},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=G1++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=S,this}var cT=0,Cd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Pd(e),t.set(e,n)),n}},Pd=class{constructor(e){this.id=cT++,this.code=e,this.usedTimes=0}};function lT(i){return i===ar||i===hc||i===fc}function uT(i,e,t,n,s,r){let a=new _a,o=new Cd,c=new Set,l=[],u=new Map,h=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(b){return c.add(b),b===0?"uv":`uv${b}`}function p(b,M,R,T,P,L){let D=T.fog,k=P.geometry,z=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?T.environment:null,j=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap,W=e.get(b.envMap||z,j),O=f[b.type],H=n.precision;b.precision!==null&&(H=n.getMaxPrecision(b.precision),H!==b.precision&&He("WebGLProgram.getParameters:",b.precision,"not supported, using",H,"instead."));let Z=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,re=Z!==void 0?Z.length:0,ae=0;k.morphAttributes.position!==void 0&&(ae=1),k.morphAttributes.normal!==void 0&&(ae=2),k.morphAttributes.color!==void 0&&(ae=3);let Te,U,K,ne;if(O){let Ce=fs[O];Te=Ce.vertexShader,U=Ce.fragmentShader}else{Te=b.vertexShader,U=b.fragmentShader;let Ce=o.getVertexShaderStage(b),nt=o.getFragmentShaderStage(b);o.update(b,Ce,nt),K=Ce.id,ne=nt.id}let ce=i.getRenderTarget(),he=i.state.buffers.depth.getReversed(),Pe=P.isInstancedMesh===!0,at=P.isBatchedMesh===!0,we=!!b.map,et=!!b.matcap,ut=!!W,st=ut&&W.isPMREMTexture===!0,bn=!!b.aoMap,Yt=!!b.lightMap,ni=!!b.bumpMap&&b.wireframe===!1,Gt=!!b.normalMap,fi=!!b.displacementMap,hn=!!b.emissiveMap,ht=!!b.metalnessMap,Bn=!!b.roughnessMap,mt=b.anisotropy>0,G=b.clearcoat>0,$t=b.diffuseRoughness>0,Rt=b.dispersion>0,Ot=b.retroreflectivity>0,ve=b.iridescence>0,Jt=b.sheen>0,Xe=b.transmission>0,Ye=mt&&!!b.anisotropyMap,I=G&&!!b.clearcoatMap,A=G&&!!b.clearcoatNormalMap,q=G&&!!b.clearcoatRoughnessMap,oe=$t&&!!b.diffuseRoughnessMap,ie=ve&&!!b.iridescenceMap,xe=ve&&!!b.iridescenceThicknessMap,Se=Jt&&!!b.sheenColorMap,ee=Jt&&!!b.sheenRoughnessMap,te=!!b.specularMap,ge=!!b.specularColorMap,De=!!b.specularIntensityMap,F=Xe&&!!b.transmissionMap,Q=Xe&&!!b.thicknessMap,fe=!!b.gradientMap,pe=!!b.alphaMap,Ae=b.alphaTest>0,Re=!!b.alphaHash,Ge=!!b.extensions,le=cs;b.toneMapped&&(ce===null||ce.isXRRenderTarget===!0)&&(le=i.toneMapping);let Je=st?W.isCompressedCubeTexture?W.image[0].mipmaps:W.mipmaps:null,Oe={shaderID:O,shaderType:b.type,shaderName:b.name,vertexShader:Te,fragmentShader:U,defines:b.defines,customVertexShaderID:K,customFragmentShaderID:ne,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:H,batching:at,batchingColor:at&&P._colorsTexture!==null,instancing:Pe,instancingColor:Pe&&P.instanceColor!==null,instancingMorph:Pe&&P.morphTexture!==null,outputColorSpace:ce===null?i.outputColorSpace:ce.isXRRenderTarget===!0?ce.texture.colorSpace:ct.workingColorSpace,alphaToCoverage:!!b.alphaToCoverage,map:we,matcap:et,envMap:ut,envMapMode:ut&&W.mapping,envMapPMREM:st,envMapMaxLod:st?Je.length-1:null,envMapSize:st?Je[0].width:null,aoMap:bn,lightMap:Yt,bumpMap:ni,normalMap:Gt,displacementMap:fi,emissiveMap:hn,normalMapObjectSpace:Gt&&b.normalMapType===zu,normalMapTangentSpace:Gt&&b.normalMapType===Bu,packedNormalMap:Gt&&b.normalMapType===Bu&&lT(b.normalMap.format),metalnessMap:ht,roughnessMap:Bn,anisotropy:mt,anisotropyMap:Ye,clearcoat:G,clearcoatMap:I,clearcoatNormalMap:A,clearcoatRoughnessMap:q,diffuseRoughness:$t,diffuseRoughnessMap:oe,dispersion:Rt,retroreflection:Ot,iridescence:ve,iridescenceMap:ie,iridescenceThicknessMap:xe,sheen:Jt,sheenColorMap:Se,sheenRoughnessMap:ee,specularMap:te,specularColorMap:ge,specularIntensityMap:De,transmission:Xe,transmissionMap:F,thicknessMap:Q,gradientMap:fe,opaque:b.transparent===!1&&b.blending===Na&&b.alphaToCoverage===!1,alphaMap:pe,alphaTest:Ae,alphaHash:Re,combine:b.combine,mapUv:we&&d(b.map.channel),aoMapUv:bn&&d(b.aoMap.channel),lightMapUv:Yt&&d(b.lightMap.channel),bumpMapUv:ni&&d(b.bumpMap.channel),normalMapUv:Gt&&d(b.normalMap.channel),displacementMapUv:fi&&d(b.displacementMap.channel),emissiveMapUv:hn&&d(b.emissiveMap.channel),metalnessMapUv:ht&&d(b.metalnessMap.channel),roughnessMapUv:Bn&&d(b.roughnessMap.channel),anisotropyMapUv:Ye&&d(b.anisotropyMap.channel),clearcoatMapUv:I&&d(b.clearcoatMap.channel),clearcoatNormalMapUv:A&&d(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&d(b.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:oe&&d(b.diffuseRoughnessMap.channel),iridescenceMapUv:ie&&d(b.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&d(b.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&d(b.sheenColorMap.channel),sheenRoughnessMapUv:ee&&d(b.sheenRoughnessMap.channel),specularMapUv:te&&d(b.specularMap.channel),specularColorMapUv:ge&&d(b.specularColorMap.channel),specularIntensityMapUv:De&&d(b.specularIntensityMap.channel),transmissionMapUv:F&&d(b.transmissionMap.channel),thicknessMapUv:Q&&d(b.thicknessMap.channel),alphaMapUv:pe&&d(b.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(Gt||mt),vertexNormals:!!k.attributes.normal,vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!k.attributes.uv&&(we||pe),fog:!!D,useFog:b.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:b.wireframe===!1&&(b.flatShading===!0||k.attributes.normal===void 0&&Gt===!1&&(b.isMeshLambertMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isMeshPhysicalMaterial)),sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:he,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:re,morphTextureStride:ae,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbeGrids:L.filter(Ce=>Ce.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:le,decodeVideoTexture:we&&b.map.isVideoTexture===!0&&ct.getTransfer(b.map.colorSpace)===Pt,decodeVideoTextureEmissive:hn&&b.emissiveMap.isVideoTexture===!0&&ct.getTransfer(b.emissiveMap.colorSpace)===Pt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Wn,flipSided:b.side===Sn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Ge&&b.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ge&&b.extensions.multiDraw===!0||at)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Oe.vertexUv1s=c.has(1),Oe.vertexUv2s=c.has(2),Oe.vertexUv3s=c.has(3),c.clear(),Oe}function x(b){let M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(let R in b.defines)M.push(R),M.push(b.defines[R]);return b.isRawShaderMaterial===!1&&(m(M,b),g(M,b)),M.push(b.customProgramCacheKey),M.join()}function m(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapPMREM),b.push(M.envMapMaxLod),b.push(M.envMapSize),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.diffuseRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.numSunLights),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numSunLightShadows),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbeGrids),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function g(b,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),b.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),b.push(a.mask)}function _(b){let M=f[b.type],R;if(M){let T=fs[M];R=A0.clone(T.uniforms)}else R=b.uniforms;return R}function v(b,M){let R=u.get(M);return R!==void 0?++R.usedTimes:(R=new oT(i,M,b,s),l.push(R),u.set(M,R)),R}function y(b){if(--b.usedTimes===0){let M=l.indexOf(b);l[M]=l[l.length-1],l.pop(),u.delete(b.cacheKey),b.destroy()}}function S(b){o.remove(b)}function w(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:_,acquireProgram:v,releaseProgram:y,releaseShaderCache:S,programs:l,dispose:w}}function hT(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function fT(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function X0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function j0(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,p,x,m,g){let _=i[e];return _===void 0?(_={id:f.id,object:f,geometry:d,material:p,materialVariant:a(f),groupOrder:x,renderOrder:f.renderOrder,z:m,group:g},i[e]=_):(_.id=f.id,_.object=f,_.geometry=d,_.material=p,_.materialVariant=a(f),_.groupOrder=x,_.renderOrder=f.renderOrder,_.z=m,_.group=g),e++,_}function c(f,d,p,x,m,g,_){_.reversedDepth===!0&&(m=-m);let v=o(f,d,p,x,m,g);p.transmission>0?n.push(v):p.transparent===!0?s.push(v):t.push(v)}function l(f,d,p,x,m,g){let _=o(f,d,p,x,m,g);p.transmission>0?n.unshift(_):p.transparent===!0?s.unshift(_):t.unshift(_)}function u(f,d){t.length>1&&t.sort(f||fT),n.length>1&&n.sort(d||X0),s.length>1&&s.sort(d||X0)}function h(){for(let f=e,d=i.length;f<d;f++){let p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:h,sort:u}}function dT(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new j0,i.set(n,[a])):s>=r.length?(a=new j0,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function pT(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new N,color:new Fe};break;case"SpotLight":t={position:new N,direction:new N,color:new Fe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new N,color:new Fe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new N,skyColor:new Fe,groundColor:new Fe};break;case"RectAreaLight":t={color:new Fe,position:new N,halfWidth:new N,halfHeight:new N};break}return i[e.id]=t,t}}}function mT(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var gT=0;function bT(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function xT(i){let e=new pT,t=mT(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new N,r=new ze,a=new ze;function o(l){let u=0,h=0,f=0,d=0,p=0,x=0,m=0,g=0,_=0,v=0,y=0,S=0,w=0,b=0,M=0,R=0;l.sort(bT);for(let P=0,L=l.length;P<L;P++){let D=l[P],k=D.color,z=D.intensity,j=D.distance,W=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===ar?W=D.shadow.map.texture:W=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)u+=k.r*z,h+=k.g*z,f+=k.b*z;else if(D.isSunLight){let O=e.get(D);if(O.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let H=D.shadow,Z=t.get(D);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize.copy(H.mapSize).multiply(H.getFrameExtents()),n.sunShadow[p]=Z,n.sunShadowMap[p]=W;let re=H.getViewportCount();for(let ae=0;ae<re;ae++)n.sunShadowMatrix[x+ae]=H.getMatrix(ae),n.sunShadowCascade[x+ae]=H._cascadeData[ae];x+=re,p++}n.sun[d]=O,d++}else if(D.isDirectionalLight){let O=e.get(D);if(O.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let H=D.shadow,Z=t.get(D);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,n.directionalShadow[m]=Z,n.directionalShadowMap[m]=W,n.directionalShadowMatrix[m]=D.shadow.matrix,S++}n.directional[m]=O,m++}else if(D.isSpotLight){let O=e.get(D);O.position.setFromMatrixPosition(D.matrixWorld),O.color.copy(k).multiplyScalar(z),O.distance=j,O.coneCos=Math.cos(D.angle),O.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),O.decay=D.decay,n.spot[_]=O;let H=D.shadow;if(D.map&&(n.spotLightMap[M]=D.map,M++,H.updateMatrices(D),D.castShadow&&R++),n.spotLightMatrix[_]=H.matrix,D.castShadow){let Z=t.get(D);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,n.spotShadow[_]=Z,n.spotShadowMap[_]=W,b++}_++}else if(D.isRectAreaLight){let O=e.get(D);O.color.copy(k).multiplyScalar(z),O.halfWidth.set(D.width*.5,0,0),O.halfHeight.set(0,D.height*.5,0),n.rectArea[v]=O,v++}else if(D.isPointLight){let O=e.get(D);if(O.color.copy(D.color).multiplyScalar(D.intensity),O.distance=D.distance,O.decay=D.decay,D.castShadow){let H=D.shadow,Z=t.get(D);Z.shadowIntensity=H.intensity,Z.shadowBias=H.bias,Z.shadowNormalBias=H.normalBias,Z.shadowRadius=H.radius,Z.shadowMapSize=H.mapSize,Z.shadowCameraNear=H.camera.near,Z.shadowCameraFar=H.camera.far,n.pointShadow[g]=Z,n.pointShadowMap[g]=W,n.pointShadowMatrix[g]=D.shadow.matrix,w++}n.point[g]=O,g++}else if(D.isHemisphereLight){let O=e.get(D);O.skyColor.copy(D.color).multiplyScalar(z),O.groundColor.copy(D.groundColor).multiplyScalar(z),n.hemi[y]=O,y++}}v>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Le.LTC_FLOAT_1,n.rectAreaLTC2=Le.LTC_FLOAT_2):(n.rectAreaLTC1=Le.LTC_HALF_1,n.rectAreaLTC2=Le.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;let T=n.hash;(T.sunLength!==d||T.directionalLength!==m||T.pointLength!==g||T.spotLength!==_||T.rectAreaLength!==v||T.hemiLength!==y||T.numSunShadows!==p||T.numDirectionalShadows!==S||T.numPointShadows!==w||T.numSpotShadows!==b||T.numSpotMaps!==M)&&(n.sun.length=d,n.directional.length=m,n.spot.length=_,n.rectArea.length=v,n.point.length=g,n.hemi.length=y,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.directionalShadowMatrix.length=S,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=b,n.spotShadowMap.length=b,n.spotLightMatrix.length=b+M-R,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=R,T.sunLength=d,T.directionalLength=m,T.pointLength=g,T.spotLength=_,T.rectAreaLength=v,T.hemiLength=y,T.numSunShadows=p,T.numDirectionalShadows=S,T.numPointShadows=w,T.numSpotShadows=b,T.numSpotMaps=M,n.version=gT++)}function c(l,u){let h=0,f=0,d=0,p=0,x=0,m=0,g=u.matrixWorldInverse;for(let _=0,v=l.length;_<v;_++){let y=l[_];if(y.isSunLight){let S=n.sun[h];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(g),h++}else if(y.isDirectionalLight){let S=n.directional[f];S.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),f++}else if(y.isSpotLight){let S=n.spot[p];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),S.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let S=n.rectArea[x];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),S.halfWidth.set(y.width*.5,0,0),S.halfHeight.set(0,y.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),x++}else if(y.isPointLight){let S=n.point[d];S.position.setFromMatrixPosition(y.matrixWorld),S.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){let S=n.hemi[m];S.direction.setFromMatrixPosition(y.matrixWorld),S.direction.transformDirection(g),m++}}}return{setup:o,setupView:c,state:n}}function K0(i){let e=new xT(i),t=[],n=[],s=[];function r(h){u.camera=h,t.length=0,n.length=0,s.length=0}function a(h){h.isLightProbeGrid?s.push(h):t.push(h)}function o(h){n.push(h)}function c(){e.setup(t),s.sort((h,f)=>h.priority-f.priority||h.id-f.id)}function l(h){e.setupView(t,h)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function _T(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new K0(i),e.set(s,[o])):r>=a.length?(o=new K0(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var yT=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vT=`uniform sampler2D shadow_pass;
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
}`,ST=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],MT=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],Y0=new ze,mc=new N,Md=new N;function wT(i,e,t){let n=new Ls,s=new Ve,r=new Ve,a=new gt,o=new Xl,c=new jl,l={},u=t.maxTextureSize,h={[ei]:Sn,[Sn]:ei,[Wn]:Wn},f=new rs({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ve},radius:{value:4}},vertexShader:yT,fragmentShader:vT}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Fn;p.setAttribute("position",new jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new It(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Nr;let g=this.type;this.render=function(w,b,M){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;this.type===qg&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Nr);let R=i.getRenderTarget(),T=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),L=i.state;L.setBlending(kr),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let D=g!==this.type;D&&b.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(z=>z.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,z=w.length;k<z;k++){let j=w[k],W=j.shadow;if(W===void 0){He("WebGLShadowMap:",j,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);let O=W.getFrameExtents();s.multiply(O),r.copy(W.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/O.x),s.x=r.x*O.x,W.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/O.y),s.y=r.y*O.y,W.mapSize.y=r.y));let H=i.state.buffers.depth.getReversed();if(W.camera._reversedDepth=H,W.map===null||D===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===Da){if(j.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new yi(s.x,s.y,{format:ar,type:Gi,minFilter:cn,magFilter:cn,generateMipmaps:!1}),W.map.texture.name=j.name+".shadowMap",W.map.depthTexture=new Ns(s.x,s.y,kn),W.map.depthTexture.name=j.name+".shadowMapDepth",W.map.depthTexture.format=ts,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=Wt,W.map.depthTexture.magFilter=Wt}else j.isPointLight?(W.map=new bc(s.x),W.map.depthTexture=new Xo(s.x,Ii)):(W.map=new yi(s.x,s.y),W.map.depthTexture=new Ns(s.x,s.y,Ii)),W.map.depthTexture.name=j.name+".shadowMap",W.map.depthTexture.format=ts,this.type===Nr?(W.map.depthTexture.compareFunction=H?hd:ud,W.map.depthTexture.minFilter=cn,W.map.depthTexture.magFilter=cn):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=Wt,W.map.depthTexture.magFilter=Wt);W.camera.updateProjectionMatrix()}W.map.isWebGLCubeRenderTarget!==!0&&(W.map.width!==s.x||W.map.height!==s.y)&&W.map.setSize(s.x,s.y);let Z=W.map.isWebGLCubeRenderTarget?6:W.getViewportCount();j.isPointLight!==!0&&W.updateMatrices(j,M);let re=(W.camera.layers.mask&4294967294)!==0?W.camera.layers:M.layers;for(let ae=0;ae<Z;ae++){let Te=W.getCamera(ae);if(j.isPointLight){let U=W.camera,K=W.matrix,ne=j.distance||U.far;ne!==U.far&&(U.far=ne,U.updateProjectionMatrix()),mc.setFromMatrixPosition(j.matrixWorld),U.position.copy(mc),Md.copy(U.position),Md.add(ST[ae]),U.up.copy(MT[ae]),U.lookAt(Md),U.updateMatrixWorld(),K.makeTranslation(-mc.x,-mc.y,-mc.z),Y0.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),W._frustum.setFromProjectionMatrix(Y0,U.coordinateSystem,U.reversedDepth)}if(W.map.isWebGLCubeRenderTarget)i.setRenderTarget(W.map,ae),i.clear();else{ae===0&&(i.setRenderTarget(W.map),i.clear());let U=W.getViewport(ae);a.set(r.x*U.x,r.y*U.y,r.x*U.z,r.y*U.w),L.viewport(a)}n=W.getFrustum(ae),y(b,M,Te,j,re,this.type)}W.isPointLightShadow!==!0&&this.type===Da&&_(W,M),W.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(R,T,P)};function _(w,b){let M=e.update(x);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null?w.mapPass=new yi(s.x,s.y,{format:ar,type:Gi}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),f.uniforms.shadow_pass.value=w.map.depthTexture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(b,null,M,f,x,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value.set(w.map.width,w.map.height),d.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(b,null,M,d,x,null)}function v(w,b,M,R){let T=null,P=M.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)T=P;else if(T=M.isPointLight===!0?c:o,i.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0||b.alphaToCoverage===!0){let L=T.uuid,D=b.uuid,k=l[L];k===void 0&&(k={},l[L]=k);let z=k[D];z===void 0&&(z=T.clone(),k[D]=z,b.addEventListener("dispose",S)),T=z}if(T.visible=b.visible,T.wireframe=b.wireframe,R===Da?T.side=b.shadowSide!==null?b.shadowSide:b.side:T.side=b.shadowSide!==null?b.shadowSide:h[b.side],T.alphaMap=b.alphaMap,T.alphaTest=b.alphaToCoverage===!0?.5:b.alphaTest,T.map=b.map,T.clipShadows=b.clipShadows,T.clippingPlanes=b.clippingPlanes,T.clipIntersection=b.clipIntersection,T.displacementMap=b.displacementMap,T.displacementScale=b.displacementScale,T.displacementBias=b.displacementBias,T.wireframeLinewidth=b.wireframeLinewidth,T.linewidth=b.linewidth,M.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let L=i.properties.get(T);L.light=M}return T}function y(w,b,M,R,T,P){if(w.visible===!1)return;if(w.layers.test(T)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&P===Da)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,w.matrixWorld);let k=e.update(w),z=w.material;if(Array.isArray(z)){let j=k.groups;for(let W=0,O=j.length;W<O;W++){let H=j[W],Z=z[H.materialIndex];if(Z&&Z.visible){let re=v(w,Z,R,P);w.onBeforeShadow(i,w,b,M,k,re,H),i.renderBufferDirect(M,null,k,re,w,H),w.onAfterShadow(i,w,b,M,k,re,H)}}}else if(z.visible){let j=v(w,z,R,P);w.onBeforeShadow(i,w,b,M,k,j,null),i.renderBufferDirect(M,null,k,j,w,null),w.onAfterShadow(i,w,b,M,k,j,null)}}let D=w.children;for(let k=0,z=D.length;k<z;k++)y(D[k],b,M,R,T,P)}function S(w){w.target.removeEventListener("dispose",S);for(let M in l){let R=l[M],T=w.target.uuid;T in R&&(R[T].dispose(),delete R[T])}}}function TT(i,e){function t(){let F=!1,Q=new gt,fe=null,pe=new gt(0,0,0,0);return{setMask:function(Ae){fe!==Ae&&!F&&(i.colorMask(Ae,Ae,Ae,Ae),fe=Ae)},setLocked:function(Ae){F=Ae},setClear:function(Ae,Re,Ge,le,Je){Je===!0&&(Ae*=le,Re*=le,Ge*=le),Q.set(Ae,Re,Ge,le),pe.equals(Q)===!1&&(i.clearColor(Ae,Re,Ge,le),pe.copy(Q))},reset:function(){F=!1,fe=null,pe.set(-1,0,0,0)}}}function n(){let F=!1,Q=!1,fe=null,pe=null,Ae=null;return{setReversed:function(Re){if(Q!==Re){let Ge=e.get("EXT_clip_control");Re?Ge.clipControlEXT(Ge.LOWER_LEFT_EXT,Ge.ZERO_TO_ONE_EXT):Ge.clipControlEXT(Ge.LOWER_LEFT_EXT,Ge.NEGATIVE_ONE_TO_ONE_EXT),Q=Re;let le=Ae;Ae=null,this.setClear(le)}},getReversed:function(){return Q},setTest:function(Re){Re?he(i.DEPTH_TEST):Pe(i.DEPTH_TEST)},setMask:function(Re){fe!==Re&&!F&&(i.depthMask(Re),fe=Re)},setFunc:function(Re){if(Q&&(Re=w0[Re]),pe!==Re){switch(Re){case Dl:i.depthFunc(i.NEVER);break;case Nl:i.depthFunc(i.ALWAYS);break;case kl:i.depthFunc(i.LESS);break;case da:i.depthFunc(i.LEQUAL);break;case Fl:i.depthFunc(i.EQUAL);break;case Ol:i.depthFunc(i.GEQUAL);break;case Ul:i.depthFunc(i.GREATER);break;case Bl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}pe=Re}},setLocked:function(Re){F=Re},setClear:function(Re){Ae!==Re&&(Ae=Re,Q&&(Re=1-Re),i.clearDepth(Re))},reset:function(){F=!1,fe=null,pe=null,Ae=null,Q=!1}}}function s(){let F=!1,Q=null,fe=null,pe=null,Ae=null,Re=null,Ge=null,le=null,Je=null;return{setTest:function(Oe){F||(Oe?he(i.STENCIL_TEST):Pe(i.STENCIL_TEST))},setMask:function(Oe){Q!==Oe&&!F&&(i.stencilMask(Oe),Q=Oe)},setFunc:function(Oe,Ce,nt){(fe!==Oe||pe!==Ce||Ae!==nt)&&(i.stencilFunc(Oe,Ce,nt),fe=Oe,pe=Ce,Ae=nt)},setOp:function(Oe,Ce,nt){(Re!==Oe||Ge!==Ce||le!==nt)&&(i.stencilOp(Oe,Ce,nt),Re=Oe,Ge=Ce,le=nt)},setLocked:function(Oe){F=Oe},setClear:function(Oe){Je!==Oe&&(i.clearStencil(Oe),Je=Oe)},reset:function(){F=!1,Q=null,fe=null,pe=null,Ae=null,Re=null,Ge=null,le=null,Je=null}}}let r=new t,a=new n,o=new s,c={},l=new WeakMap,u={},h={},f={},d=new WeakMap,p=[],x=null,m=!1,g=null,_=null,v=null,y=null,S=null,w=null,b=null,M=new Fe(0,0,0),R=0,T=!1,P=null,L=null,D=null,k=null,z=null,j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,O=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(H)[1]),W=O>=1):H.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),W=O>=2);let Z=null,re={},ae=i.getParameter(i.SCISSOR_BOX),Te=i.getParameter(i.VIEWPORT),U=new gt().fromArray(ae),K=new gt().fromArray(Te);function ne(F,Q,fe,pe){let Ae=new Uint8Array(4),Re=i.createTexture();i.bindTexture(F,Re),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ge=0;Ge<fe;Ge++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(Q,0,i.RGBA,1,1,pe,0,i.RGBA,i.UNSIGNED_BYTE,Ae):i.texImage2D(Q+Ge,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ae);return Re}let ce={};ce[i.TEXTURE_2D]=ne(i.TEXTURE_2D,i.TEXTURE_2D,1),ce[i.TEXTURE_CUBE_MAP]=ne(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ce[i.TEXTURE_2D_ARRAY]=ne(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ce[i.TEXTURE_3D]=ne(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),he(i.DEPTH_TEST),a.setFunc(da),Gt(!1),fi(Vf),he(i.CULL_FACE),Yt(kr);function he(F){u[F]!==!0&&(i.enable(F),u[F]=!0)}function Pe(F){u[F]!==!1&&(i.disable(F),u[F]=!1)}function at(F,Q){return F===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===Q&&f[i.READ_FRAMEBUFFER]===Q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,Q),f[i.DRAW_FRAMEBUFFER]=Q,f[i.READ_FRAMEBUFFER]=Q,!0):f[F]===Q?!1:(i.bindFramebuffer(F,Q),f[F]=Q,!0)}function we(F){return F===i.FRAMEBUFFER&&(F=i.DRAW_FRAMEBUFFER),f[F]||null}function et(F,Q){let fe=p,pe=!1;if(F){fe=d.get(Q),fe===void 0&&(fe=[],d.set(Q,fe));let Ae=F.textures;if(fe.length!==Ae.length||fe[0]!==i.COLOR_ATTACHMENT0){for(let Re=0,Ge=Ae.length;Re<Ge;Re++)fe[Re]=i.COLOR_ATTACHMENT0+Re;fe.length=Ae.length,pe=!0}}else fe[0]!==i.BACK&&(fe[0]=i.BACK,pe=!0);pe&&i.drawBuffers(fe)}function ut(F){return x!==F?(i.useProgram(F),x=F,!0):!1}let st={[Fr]:i.FUNC_ADD,[jg]:i.FUNC_SUBTRACT,[Kg]:i.FUNC_REVERSE_SUBTRACT};st[Yg]=i.MIN,st[Jg]=i.MAX;let bn={[Zg]:i.ZERO,[$g]:i.ONE,[Qg]:i.SRC_COLOR,[jf]:i.SRC_ALPHA,[r0]:i.SRC_ALPHA_SATURATE,[i0]:i.DST_COLOR,[t0]:i.DST_ALPHA,[e0]:i.ONE_MINUS_SRC_COLOR,[Kf]:i.ONE_MINUS_SRC_ALPHA,[s0]:i.ONE_MINUS_DST_COLOR,[n0]:i.ONE_MINUS_DST_ALPHA,[a0]:i.CONSTANT_COLOR,[o0]:i.ONE_MINUS_CONSTANT_COLOR,[c0]:i.CONSTANT_ALPHA,[l0]:i.ONE_MINUS_CONSTANT_ALPHA};function Yt(F,Q,fe,pe,Ae,Re,Ge,le,Je,Oe){if(F===kr){m===!0&&(Pe(i.BLEND),m=!1);return}if(m===!1&&(he(i.BLEND),m=!0),F!==Xg){if(F!==g||Oe!==T){if((_!==Fr||S!==Fr)&&(i.blendEquation(i.FUNC_ADD),_=Fr,S=Fr),Oe)switch(F){case Na:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Wf:i.blendFunc(i.ONE,i.ONE);break;case qf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Xf:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ke("WebGLState: Invalid blending: ",F);break}else switch(F){case Na:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Wf:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case qf:Ke("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Xf:Ke("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ke("WebGLState: Invalid blending: ",F);break}v=null,y=null,w=null,b=null,M.set(0,0,0),R=0,g=F,T=Oe}return}Ae=Ae||Q,Re=Re||fe,Ge=Ge||pe,(Q!==_||Ae!==S)&&(i.blendEquationSeparate(st[Q],st[Ae]),_=Q,S=Ae),(fe!==v||pe!==y||Re!==w||Ge!==b)&&(i.blendFuncSeparate(bn[fe],bn[pe],bn[Re],bn[Ge]),v=fe,y=pe,w=Re,b=Ge),(le.equals(M)===!1||Je!==R)&&(i.blendColor(le.r,le.g,le.b,Je),M.copy(le),R=Je),g=F,T=!1}function ni(F,Q){F.side===Wn?Pe(i.CULL_FACE):he(i.CULL_FACE);let fe=F.side===Sn;Q&&(fe=!fe),Gt(fe),F.blending===Na&&F.transparent===!1?Yt(kr):Yt(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let pe=F.stencilWrite;o.setTest(pe),pe&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),ht(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?he(i.SAMPLE_ALPHA_TO_COVERAGE):Pe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Gt(F){P!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),P=F)}function fi(F){F!==Vg?(he(i.CULL_FACE),F!==L&&(F===Vf?i.cullFace(i.BACK):F===Wg?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Pe(i.CULL_FACE),L=F}function hn(F){F!==D&&(W&&i.lineWidth(F),D=F)}function ht(F,Q,fe){F?(he(i.POLYGON_OFFSET_FILL),(k!==Q||z!==fe)&&(k=Q,z=fe,a.getReversed()&&(Q=-Q,fe=-fe),i.polygonOffset(Q,fe))):Pe(i.POLYGON_OFFSET_FILL)}function Bn(F){F?he(i.SCISSOR_TEST):Pe(i.SCISSOR_TEST)}function mt(F){F===void 0&&(F=i.TEXTURE0+j-1),Z!==F&&(i.activeTexture(F),Z=F)}function G(F,Q,fe){fe===void 0&&(Z===null?fe=i.TEXTURE0+j-1:fe=Z);let pe=re[fe];pe===void 0&&(pe={type:void 0,texture:void 0},re[fe]=pe),(pe.type!==F||pe.texture!==Q)&&(Z!==fe&&(i.activeTexture(fe),Z=fe),i.bindTexture(F,Q||ce[F]),pe.type=F,pe.texture=Q)}function $t(){let F=re[Z];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function Rt(){try{i.compressedTexImage2D(...arguments)}catch(F){Ke("WebGLState:",F)}}function Ot(){try{i.compressedTexImage3D(...arguments)}catch(F){Ke("WebGLState:",F)}}function ve(){try{i.texSubImage2D(...arguments)}catch(F){Ke("WebGLState:",F)}}function Jt(){try{i.texSubImage3D(...arguments)}catch(F){Ke("WebGLState:",F)}}function Xe(){try{i.compressedTexSubImage2D(...arguments)}catch(F){Ke("WebGLState:",F)}}function Ye(){try{i.compressedTexSubImage3D(...arguments)}catch(F){Ke("WebGLState:",F)}}function I(){try{i.texStorage2D(...arguments)}catch(F){Ke("WebGLState:",F)}}function A(){try{i.texStorage3D(...arguments)}catch(F){Ke("WebGLState:",F)}}function q(){try{i.texImage2D(...arguments)}catch(F){Ke("WebGLState:",F)}}function oe(){try{i.texImage3D(...arguments)}catch(F){Ke("WebGLState:",F)}}function ie(F){return h[F]!==void 0?h[F]:i.getParameter(F)}function xe(F,Q){h[F]!==Q&&(i.pixelStorei(F,Q),h[F]=Q)}function Se(F){U.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),U.copy(F))}function ee(F){K.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),K.copy(F))}function te(F,Q){let fe=l.get(Q);fe===void 0&&(fe=new WeakMap,l.set(Q,fe));let pe=fe.get(F);pe===void 0&&(pe=i.getUniformBlockIndex(Q,F.name),i.uniformBlockBinding(Q,pe,pe),fe.set(F,pe))}function ge(F,Q,fe){let Ae=l.get(Q).get(F);c[Ae]!==fe&&(i.bindBufferBase(i.UNIFORM_BUFFER,Ae,fe),c[Ae]=fe)}function De(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},h={},Z=null,re={},f={},c={},d=new WeakMap,p=[],x=null,m=!1,g=null,_=null,v=null,y=null,S=null,w=null,b=null,M=new Fe(0,0,0),R=0,T=!1,P=null,L=null,D=null,k=null,z=null,U.set(0,0,i.canvas.width,i.canvas.height),K.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:he,disable:Pe,bindFramebuffer:at,getBoundFramebuffer:we,drawBuffers:et,useProgram:ut,setBlending:Yt,setMaterial:ni,setFlipSided:Gt,setCullFace:fi,setLineWidth:hn,setPolygonOffset:ht,setScissorTest:Bn,activeTexture:mt,bindTexture:G,unbindTexture:$t,compressedTexImage2D:Rt,compressedTexImage3D:Ot,texImage2D:q,texImage3D:oe,pixelStorei:xe,getParameter:ie,updateUBOMapping:te,uniformBlockBinding:ge,texStorage2D:I,texStorage3D:A,texSubImage2D:ve,texSubImage3D:Jt,compressedTexSubImage2D:Xe,compressedTexSubImage3D:Ye,scissor:Se,viewport:ee,reset:De}}function AT(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ve,u=new WeakMap,h=new Set,f,d=new WeakMap,p=new Set,x=new FinalizationRegistry(I=>p.delete(I)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,A){return m?new OffscreenCanvas(I,A):ga("canvas")}function _(I,A,q){let oe=1,ie=Ye(I);if((ie.width>q||ie.height>q)&&(oe=q/Math.max(ie.width,ie.height)),oe<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let xe=Math.floor(oe*ie.width),Se=Math.floor(oe*ie.height);f===void 0&&(f=g(xe,Se));let ee=A?g(xe,Se):f;return ee.width=xe,ee.height=Se,ee.getContext("2d").drawImage(I,0,0,xe,Se),He("WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+xe+"x"+Se+")."),ee}else return"data"in I&&He("WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),I;return I}function v(I){return I.type===kn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:I.generateMipmaps}function y(I){i.generateMipmap(I)}function S(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(I,A,q,oe,ie,xe=!1){if(I!==null){if(i[I]!==void 0)return i[I];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let Se;oe&&(Se=e.get("EXT_texture_norm16"),Se||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ee=A;if(A===i.RED&&(q===i.FLOAT&&(ee=i.R32F),q===i.HALF_FLOAT&&(ee=i.R16F),q===i.UNSIGNED_BYTE&&(ee=i.R8),q===i.UNSIGNED_SHORT&&Se&&(ee=Se.R16_EXT),q===i.SHORT&&Se&&(ee=Se.R16_SNORM_EXT)),A===i.RED_INTEGER&&(q===i.UNSIGNED_BYTE&&(ee=i.R8UI),q===i.UNSIGNED_SHORT&&(ee=i.R16UI),q===i.UNSIGNED_INT&&(ee=i.R32UI),q===i.BYTE&&(ee=i.R8I),q===i.SHORT&&(ee=i.R16I),q===i.INT&&(ee=i.R32I)),A===i.RG&&(q===i.FLOAT&&(ee=i.RG32F),q===i.HALF_FLOAT&&(ee=i.RG16F),q===i.UNSIGNED_BYTE&&(ee=i.RG8),q===i.UNSIGNED_SHORT&&Se&&(ee=Se.RG16_EXT),q===i.SHORT&&Se&&(ee=Se.RG16_SNORM_EXT)),A===i.RG_INTEGER&&(q===i.UNSIGNED_BYTE&&(ee=i.RG8UI),q===i.UNSIGNED_SHORT&&(ee=i.RG16UI),q===i.UNSIGNED_INT&&(ee=i.RG32UI),q===i.BYTE&&(ee=i.RG8I),q===i.SHORT&&(ee=i.RG16I),q===i.INT&&(ee=i.RG32I)),A===i.RGB_INTEGER&&(q===i.UNSIGNED_BYTE&&(ee=i.RGB8UI),q===i.UNSIGNED_SHORT&&(ee=i.RGB16UI),q===i.UNSIGNED_INT&&(ee=i.RGB32UI),q===i.BYTE&&(ee=i.RGB8I),q===i.SHORT&&(ee=i.RGB16I),q===i.INT&&(ee=i.RGB32I)),A===i.RGBA_INTEGER&&(q===i.UNSIGNED_BYTE&&(ee=i.RGBA8UI),q===i.UNSIGNED_SHORT&&(ee=i.RGBA16UI),q===i.UNSIGNED_INT&&(ee=i.RGBA32UI),q===i.BYTE&&(ee=i.RGBA8I),q===i.SHORT&&(ee=i.RGBA16I),q===i.INT&&(ee=i.RGBA32I)),A===i.RGB&&(q===i.UNSIGNED_SHORT&&Se&&(ee=Se.RGB16_EXT),q===i.SHORT&&Se&&(ee=Se.RGB16_SNORM_EXT),q===i.UNSIGNED_INT_5_9_9_9_REV&&(ee=i.RGB9_E5),q===i.UNSIGNED_INT_10F_11F_11F_REV&&(ee=i.R11F_G11F_B10F)),A===i.RGBA){let te=xe?Oo:ct.getTransfer(ie);q===i.FLOAT&&(ee=i.RGBA32F),q===i.HALF_FLOAT&&(ee=i.RGBA16F),q===i.UNSIGNED_BYTE&&(ee=te===Pt?i.SRGB8_ALPHA8:i.RGBA8),q===i.UNSIGNED_SHORT&&Se&&(ee=Se.RGBA16_EXT),q===i.SHORT&&Se&&(ee=Se.RGBA16_SNORM_EXT),q===i.UNSIGNED_SHORT_4_4_4_4&&(ee=i.RGBA4),q===i.UNSIGNED_SHORT_5_5_5_1&&(ee=i.RGB5_A1)}return(ee===i.R16F||ee===i.R32F||ee===i.RG16F||ee===i.RG32F||ee===i.RGBA16F||ee===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function b(I,A){let q;return I?A===null||A===Ii||A===Or?q=i.DEPTH24_STENCIL8:A===kn?q=i.DEPTH32F_STENCIL8:A===Fa&&(q=i.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===Ii||A===Or?q=i.DEPTH_COMPONENT24:A===kn?q=i.DEPTH_COMPONENT32F:A===Fa&&(q=i.DEPTH_COMPONENT16),q}function M(I,A){return v(I)===!0||I.isFramebufferTexture&&I.minFilter!==Wt&&I.minFilter!==cn?Math.log2(Math.max(A.width,A.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?A.mipmaps.length:1}function R(I){let A=new WeakRef(I);n.get(I).__ref=A,p.add(A),x.register(I,A,A)}function T(I){let A=n.get(I).__ref;A!==void 0&&(p.delete(A),x.unregister(A))}function P(I){D(I.target)}function L(I){k(I.target)}function D(I){I.removeEventListener("dispose",P),T(I),j(I),I.isVideoTexture&&u.delete(I),I.isHTMLTexture&&h.delete(I)}function k(I){I.removeEventListener("dispose",L),T(I),O(I)}function z(){for(let I of p){let A=I.deref();A!==void 0&&(A.isRenderTarget===!0?k(A):D(A))}p.clear(),h.clear()}function j(I){let A=n.get(I);if(A.__webglInit===void 0)return;let q=I.source,oe=d.get(q);if(oe){let ie=oe[A.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&W(I),Object.keys(oe).length===0&&d.delete(q)}n.remove(I)}function W(I){let A=n.get(I);i.deleteTexture(A.__webglTexture);let q=I.source,oe=d.get(q);delete oe[A.__cacheKey],a.memory.textures--}function O(I){let A=n.get(I);A.__depthDisposeCallback&&A.__depthDisposeCallback();let q=I.depthTexture;if(q&&q.renderTarget===I&&D(q),I.isWebGLCubeRenderTarget)for(let ie=0;ie<6;ie++){if(Array.isArray(A.__webglFramebuffer[ie]))for(let xe=0;xe<A.__webglFramebuffer[ie].length;xe++)i.deleteFramebuffer(A.__webglFramebuffer[ie][xe]);else i.deleteFramebuffer(A.__webglFramebuffer[ie]);A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer[ie])}else{if(Array.isArray(A.__webglFramebuffer))for(let ie=0;ie<A.__webglFramebuffer.length;ie++)i.deleteFramebuffer(A.__webglFramebuffer[ie]);else i.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&i.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let ie=0;ie<A.__webglColorRenderbuffer.length;ie++)A.__webglColorRenderbuffer[ie]&&i.deleteRenderbuffer(A.__webglColorRenderbuffer[ie]);A.__webglDepthRenderbuffer&&i.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let oe=I.textures;for(let ie=0,xe=oe.length;ie<xe;ie++){let Se=n.get(oe[ie]);Se.__webglTexture&&(i.deleteTexture(Se.__webglTexture),a.memory.textures--),n.remove(oe[ie])}n.remove(I)}let H=0;function Z(){H=0}function re(){return H}function ae(I){H=I}function Te(){let I=H;return I>=s.maxTextures&&He("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),H+=1,I}function U(I){let A=[];return A.push(I.wrapS),A.push(I.wrapT),A.push(I.wrapR||0),A.push(I.magFilter),A.push(I.minFilter),A.push(I.anisotropy),A.push(I.internalFormat),A.push(I.format),A.push(I.type),A.push(I.generateMipmaps),A.push(I.mipmapsAutoUpdate),A.push(I.premultiplyAlpha),A.push(I.flipY),A.push(I.unpackAlignment),A.push(I.colorSpace),A.join()}function K(I,A){let q=n.get(I);if(I.isVideoTexture&&Jt(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&q.__version!==I.version){let oe=I.image;if(oe===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(oe.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{Yt(q,I,A);return}}else I.isExternalTexture&&(q.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,q.__webglTexture,i.TEXTURE0+A)}function ne(I,A){let q=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&q.__version!==I.version){Yt(q,I,A);return}else I.isExternalTexture&&(q.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,q.__webglTexture,i.TEXTURE0+A)}function ce(I,A){let q=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&q.__version!==I.version){Yt(q,I,A);return}t.bindTexture(i.TEXTURE_3D,q.__webglTexture,i.TEXTURE0+A)}function he(I,A){let q=n.get(I);if(I.version>0&&q.__version!==I.version){ni(q,I,A);return}t.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture,i.TEXTURE0+A)}let Pe={[es]:i.REPEAT,[Ri]:i.CLAMP_TO_EDGE,[pa]:i.MIRRORED_REPEAT},at={[Wt]:i.NEAREST,[ka]:i.NEAREST_MIPMAP_NEAREST,[rc]:i.NEAREST_MIPMAP_LINEAR,[cn]:i.LINEAR,[nu]:i.LINEAR_MIPMAP_NEAREST,[li]:i.LINEAR_MIPMAP_LINEAR},we={[g0]:i.NEVER,[fd]:i.ALWAYS,[b0]:i.LESS,[ud]:i.LEQUAL,[x0]:i.EQUAL,[hd]:i.GEQUAL,[_0]:i.GREATER,[y0]:i.NOTEQUAL};function et(I,A){let q=A.magFilter,oe=A.minFilter;if(A.type===kn&&A.format!==ts&&A.format!==ls&&e.has("OES_texture_float_linear")===!1&&((q!==Wt||oe!==Wt&&oe!==ka)&&Pi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),q=Wt,oe=oe!==Wt&&oe!==cn&&A.mipmaps.length>0?ka:Wt),i.texParameteri(I,i.TEXTURE_WRAP_S,Pe[A.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,Pe[A.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,Pe[A.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,at[q]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,at[oe]),A.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,we[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===Wt||A.minFilter!==rc&&A.minFilter!==li||A.type===kn&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){let ie=e.get("EXT_texture_filter_anisotropic");i.texParameterf(I,ie.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function ut(I,A){let q=!1;I.__webglInit===void 0&&(I.__webglInit=!0,A.addEventListener("dispose",P),R(A));let oe=A.source,ie=d.get(oe);ie===void 0&&(ie={},d.set(oe,ie));let xe=U(A);if(xe!==I.__cacheKey){ie[xe]===void 0&&(ie[xe]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,q=!0),ie[xe].usedTimes++;let Se=ie[I.__cacheKey];Se!==void 0&&(ie[I.__cacheKey].usedTimes--,Se.usedTimes===0&&W(A)),I.__cacheKey=xe,I.__webglTexture=ie[xe].texture}return q}function st(I,A,q){return Math.floor(Math.floor(I/q)/A)}function bn(I,A,q,oe){let xe=I.updateRanges;if(xe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,A.width,A.height,q,oe,A.data);else{xe.sort((De,F)=>De.start-F.start);let Se=0;for(let De=1;De<xe.length;De++){let F=xe[Se],Q=xe[De],fe=F.start+F.count,pe=st(Q.start,A.width,4),Ae=st(F.start,A.width,4);Q.start<=fe+1&&pe===Ae&&st(Q.start+Q.count-1,A.width,4)===pe?F.count=Math.max(F.count,Q.start+Q.count-F.start):(++Se,xe[Se]=Q)}xe.length=Se+1;let ee=t.getParameter(i.UNPACK_ROW_LENGTH),te=t.getParameter(i.UNPACK_SKIP_PIXELS),ge=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,A.width);for(let De=0,F=xe.length;De<F;De++){let Q=xe[De],fe=Math.floor(Q.start/4),pe=Math.ceil(Q.count/4),Ae=fe%A.width,Re=Math.floor(fe/A.width),Ge=pe,le=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,Ae),t.pixelStorei(i.UNPACK_SKIP_ROWS,Re),t.texSubImage2D(i.TEXTURE_2D,0,Ae,Re,Ge,le,q,oe,A.data)}I.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,ee),t.pixelStorei(i.UNPACK_SKIP_PIXELS,te),t.pixelStorei(i.UNPACK_SKIP_ROWS,ge)}}function Yt(I,A,q){let oe=i.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(oe=i.TEXTURE_2D_ARRAY),A.isData3DTexture&&(oe=i.TEXTURE_3D);let ie=ut(I,A),xe=A.source;t.bindTexture(oe,I.__webglTexture,i.TEXTURE0+q);let Se=n.get(xe);if(xe.version!==Se.__version||ie===!0){if(t.activeTexture(i.TEXTURE0+q),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let le=ct.getPrimaries(ct.workingColorSpace),Je=A.colorSpace===hi?null:ct.getPrimaries(A.colorSpace),Oe=A.colorSpace===hi||le===Je?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Oe)}t.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment);let te=_(A.image,!1,s.maxTextureSize);te=Xe(A,te);let ge=r.convert(A.format,A.colorSpace),De=r.convert(A.type),F=w(A.internalFormat,ge,De,A.normalized,A.colorSpace,A.isVideoTexture);et(oe,A);let Q,fe=A.mipmaps,pe=A.isVideoTexture!==!0,Ae=Se.__version===void 0||ie===!0,Re=xe.dataReady,Ge=M(A,te);if(A.isDepthTexture)F=b(A.format===ls,A.type),Ae&&(pe?t.texStorage2D(i.TEXTURE_2D,1,F,te.width,te.height):t.texImage2D(i.TEXTURE_2D,0,F,te.width,te.height,0,ge,De,null));else if(A.isDataTexture)if(fe.length>0){pe&&Ae&&t.texStorage2D(i.TEXTURE_2D,Ge,F,fe[0].width,fe[0].height);for(let le=0,Je=fe.length;le<Je;le++)Q=fe[le],pe?Re&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,Q.width,Q.height,ge,De,Q.data):t.texImage2D(i.TEXTURE_2D,le,F,Q.width,Q.height,0,ge,De,Q.data);A.generateMipmaps=!1}else pe?(Ae&&t.texStorage2D(i.TEXTURE_2D,Ge,F,te.width,te.height),Re&&bn(A,te,ge,De)):t.texImage2D(i.TEXTURE_2D,0,F,te.width,te.height,0,ge,De,te.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){pe&&Ae&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ge,F,fe[0].width,fe[0].height,te.depth);for(let le=0,Je=fe.length;le<Je;le++)if(Q=fe[le],A.format!==ai)if(ge!==null)if(pe){if(Re)if(A.layerUpdates.size>0){let Oe=vd(Q.width,Q.height,A.format,A.type);for(let Ce of A.layerUpdates){let nt=Q.data.subarray(Ce*Oe/Q.data.BYTES_PER_ELEMENT,(Ce+1)*Oe/Q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,Ce,Q.width,Q.height,1,ge,nt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,0,Q.width,Q.height,te.depth,ge,Q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,le,F,Q.width,Q.height,te.depth,0,Q.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else pe?Re&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,le,0,0,0,Q.width,Q.height,te.depth,ge,De,Q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,le,F,Q.width,Q.height,te.depth,0,ge,De,Q.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{pe&&Ae&&t.texStorage2D(i.TEXTURE_2D,Ge,F,fe[0].width,fe[0].height);for(let le=0,Je=fe.length;le<Je;le++)Q=fe[le],A.format!==ai?ge!==null?pe?Re&&t.compressedTexSubImage2D(i.TEXTURE_2D,le,0,0,Q.width,Q.height,ge,Q.data):t.compressedTexImage2D(i.TEXTURE_2D,le,F,Q.width,Q.height,0,Q.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):pe?Re&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,Q.width,Q.height,ge,De,Q.data):t.texImage2D(i.TEXTURE_2D,le,F,Q.width,Q.height,0,ge,De,Q.data)}else if(A.isDataArrayTexture)if(pe){if(Ae&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ge,F,te.width,te.height,te.depth),Re)if(A.layerUpdates.size>0){let le=vd(te.width,te.height,A.format,A.type);for(let Je of A.layerUpdates){let Oe=te.data.subarray(Je*le/te.data.BYTES_PER_ELEMENT,(Je+1)*le/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Je,te.width,te.height,1,ge,De,Oe)}A.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,ge,De,te.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,F,te.width,te.height,te.depth,0,ge,De,te.data);else if(A.isData3DTexture)pe?(Ae&&t.texStorage3D(i.TEXTURE_3D,Ge,F,te.width,te.height,te.depth),Re&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,ge,De,te.data)):t.texImage3D(i.TEXTURE_3D,0,F,te.width,te.height,te.depth,0,ge,De,te.data);else if(A.isFramebufferTexture){if(Ae)if(pe)t.texStorage2D(i.TEXTURE_2D,Ge,F,te.width,te.height);else{let le=te.width,Je=te.height;for(let Oe=0;Oe<Ge;Oe++)t.texImage2D(i.TEXTURE_2D,Oe,F,le,Je,0,ge,De,null),le>>=1,Je>>=1}}else if(A.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let le=i.canvas;if(le.getAttribute("content")!=="drawable"&&le.setAttribute("content","drawable"),te.hasAttribute("drawable")||te.setAttribute("drawable",""),te.parentNode!==le){le.appendChild(te),h.add(A),le.onpaint=nt=>{let Qt=nt.changedElements;for(let ii of h)Qt.includes(ii.image)&&(ii.needsUpdate=!0)},le.requestPaint();return}let Je;try{Je=le.getElementImageDefaultSize(te)}catch(nt){if(nt.name!=="InvalidStateError")throw nt;le.requestPaint();return}let Oe=Math.ceil(Je.width),Ce=Math.ceil(Je.height);if(Oe===0||Ce===0)return;(Ae||I.__width!==Oe||I.__height!==Ce)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Oe,Ce,0,i.RGBA,i.UNSIGNED_BYTE,null),I.__width=Oe,I.__height=Ce),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,te,{width:Oe,height:Ce}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(fe.length>0){if(pe&&Ae){let le=Ye(fe[0]);t.texStorage2D(i.TEXTURE_2D,Ge,F,le.width,le.height)}for(let le=0,Je=fe.length;le<Je;le++)Q=fe[le],pe?Re&&t.texSubImage2D(i.TEXTURE_2D,le,0,0,ge,De,Q):t.texImage2D(i.TEXTURE_2D,le,F,ge,De,Q);A.generateMipmaps=!1}else if(pe){if(Ae){let le=Ye(te);t.texStorage2D(i.TEXTURE_2D,Ge,F,le.width,le.height)}Re&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ge,De,te)}else t.texImage2D(i.TEXTURE_2D,0,F,ge,De,te);v(A)&&A.mipmapsAutoUpdate===!0&&y(oe),Se.__version=xe.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function ni(I,A,q){if(A.image.length!==6)return;let oe=ut(I,A),ie=A.source;t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+q);let xe=n.get(ie);if(ie.version!==xe.__version||oe===!0){t.activeTexture(i.TEXTURE0+q);let Se=ct.getPrimaries(ct.workingColorSpace),ee=A.colorSpace===hi?null:ct.getPrimaries(A.colorSpace),te=A.colorSpace===hi||Se===ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let ge=A.isCompressedTexture||A.image[0].isCompressedTexture,De=A.image[0]&&A.image[0].isDataTexture,F=[];for(let Ce=0;Ce<6;Ce++)!ge&&!De?F[Ce]=_(A.image[Ce],!0,s.maxCubemapSize):F[Ce]=De?A.image[Ce].image:A.image[Ce],F[Ce]=Xe(A,F[Ce]);let Q=F[0],fe=r.convert(A.format,A.colorSpace),pe=r.convert(A.type),Ae=w(A.internalFormat,fe,pe,A.normalized,A.colorSpace),Re=A.isVideoTexture!==!0,Ge=xe.__version===void 0||oe===!0,le=ie.dataReady,Je=M(A,Q);et(i.TEXTURE_CUBE_MAP,A);let Oe;if(A.isDepthTexture){if(Ae=b(A.format===ls,A.type),Ge)if(Re)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,Ae,Q.width,Q.height);else for(let Ce=0;Ce<6;Ce++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,0,Ae,Q.width,Q.height,0,fe,pe,null)}else if(ge){Re&&Ge&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Je,Ae,Q.width,Q.height);for(let Ce=0;Ce<6;Ce++){Oe=F[Ce].mipmaps;for(let nt=0;nt<Oe.length;nt++){let Qt=Oe[nt];A.format!==ai?fe!==null?Re?le&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,nt,0,0,Qt.width,Qt.height,fe,Qt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,nt,Ae,Qt.width,Qt.height,0,Qt.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Re?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,nt,0,0,Qt.width,Qt.height,fe,pe,Qt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,nt,Ae,Qt.width,Qt.height,0,fe,pe,Qt.data)}}}else{if(Oe=A.mipmaps,Re&&Ge){Oe.length>0&&Je++;let Ce=Ye(F[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Je,Ae,Ce.width,Ce.height)}for(let Ce=0;Ce<6;Ce++)if(De){Re?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,0,0,0,F[Ce].width,F[Ce].height,fe,pe,F[Ce].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,0,Ae,F[Ce].width,F[Ce].height,0,fe,pe,F[Ce].data);for(let nt=0;nt<Oe.length;nt++){let ii=Oe[nt].image[Ce].image;Re?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,nt+1,0,0,ii.width,ii.height,fe,pe,ii.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,nt+1,Ae,ii.width,ii.height,0,fe,pe,ii.data)}}else{Re?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,0,0,0,fe,pe,F[Ce]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,0,Ae,fe,pe,F[Ce]);for(let nt=0;nt<Oe.length;nt++){let Qt=Oe[nt];Re?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,nt+1,0,0,fe,pe,Qt.image[Ce]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ce,nt+1,Ae,fe,pe,Qt.image[Ce])}}}v(A)&&A.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),xe.__version=ie.version,A.onUpdate&&A.onUpdate(A)}I.__version=A.version}function Gt(I,A,q,oe,ie,xe){let Se=r.convert(q.format,q.colorSpace),ee=r.convert(q.type),te=w(q.internalFormat,Se,ee,q.normalized,q.colorSpace),ge=n.get(A),De=n.get(q);if(De.__renderTarget=A,!ge.__hasExternalTextures){let F=Math.max(1,A.width>>xe),Q=Math.max(1,A.height>>xe);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,xe,te,F,Q,A.depth,0,Se,ee,null):t.texImage2D(ie,xe,te,F,Q,0,Se,ee,null)}t.bindFramebuffer(i.FRAMEBUFFER,I),ve(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,oe,ie,De.__webglTexture,0,Ot(A)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,oe,ie,De.__webglTexture,xe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function fi(I,A,q){if(i.bindRenderbuffer(i.RENDERBUFFER,I),A.depthBuffer){let oe=A.depthTexture,ie=oe&&oe.isDepthTexture?oe.type:null,xe=b(A.stencilBuffer,ie),Se=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ve(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ot(A),xe,A.width,A.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ot(A),xe,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,xe,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Se,i.RENDERBUFFER,I)}else{let oe=A.textures;for(let ie=0;ie<oe.length;ie++){let xe=oe[ie],Se=r.convert(xe.format,xe.colorSpace),ee=r.convert(xe.type),te=w(xe.internalFormat,Se,ee,xe.normalized,xe.colorSpace);ve(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ot(A),te,A.width,A.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ot(A),te,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,te,A.width,A.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function hn(I,A,q){let oe=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,I),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ie=n.get(A.depthTexture);ie.__renderTarget=A;let xe=oe?A.depthTexture.image[0]:A.depthTexture.image;(!ie.__webglTexture||xe.width!==A.width||xe.height!==A.height)&&(xe.width=A.width,xe.height=A.height,A.depthTexture.needsUpdate=!0),oe?he(A.depthTexture,0):K(A.depthTexture,0);let Se=ie.__webglTexture,ee=Ot(A),te=oe?i.TEXTURE_CUBE_MAP_POSITIVE_X+q:i.TEXTURE_2D,ge=A.depthTexture.format===ls?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(A.depthTexture.format===ts)ve(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ge,te,Se,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,ge,te,Se,0);else if(A.depthTexture.format===ls)ve(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ge,te,Se,0,ee):i.framebufferTexture2D(i.FRAMEBUFFER,ge,te,Se,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ht(I){let A=n.get(I),q=I.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==I.depthTexture){let oe=I.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),oe){let ie=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,oe.removeEventListener("dispose",ie)};oe.addEventListener("dispose",ie),A.__depthDisposeCallback=ie}A.__boundDepthTexture=oe}if(I.depthTexture&&!A.__autoAllocateDepthBuffer)if(q)for(let oe=0;oe<6;oe++)hn(A.__webglFramebuffer[oe],I,oe);else I.texture.mipmaps.length>0?hn(A.__webglFramebuffer[0],I,0):hn(A.__webglFramebuffer,I,0);else if(q){A.__webglDepthbuffer=[];for(let oe=0;oe<6;oe++)if(t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[oe]),A.__webglDepthbuffer[oe]===void 0)A.__webglDepthbuffer[oe]=i.createRenderbuffer(),fi(A.__webglDepthbuffer[oe],I,!1);else{let ie=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xe=A.__webglDepthbuffer[oe];i.bindRenderbuffer(i.RENDERBUFFER,xe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,xe)}}else if(I.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=i.createRenderbuffer(),fi(A.__webglDepthbuffer,I,!1);else{let ie=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xe=A.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,xe),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,xe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Bn(I,A,q){let oe=n.get(I);A!==void 0&&Gt(oe.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),q!==void 0&&ht(I)}function mt(I){let A=I.texture,q=n.get(I),oe=n.get(A);I.addEventListener("dispose",L),R(I);let ie=I.textures,xe=I.isWebGLCubeRenderTarget===!0,Se=ie.length>1;if(Se||(oe.__webglTexture===void 0&&(oe.__webglTexture=i.createTexture()),oe.__version=A.version,a.memory.textures++),xe){q.__webglFramebuffer=[];for(let ee=0;ee<6;ee++)if(A.mipmaps.length>0){q.__webglFramebuffer[ee]=[];for(let te=0;te<A.mipmaps.length;te++)q.__webglFramebuffer[ee][te]=i.createFramebuffer()}else q.__webglFramebuffer[ee]=i.createFramebuffer()}else{if(A.mipmaps.length>0){q.__webglFramebuffer=[];for(let ee=0;ee<A.mipmaps.length;ee++)q.__webglFramebuffer[ee]=i.createFramebuffer()}else q.__webglFramebuffer=i.createFramebuffer();if(Se)for(let ee=0,te=ie.length;ee<te;ee++){let ge=n.get(ie[ee]);ge.__webglTexture===void 0&&(ge.__webglTexture=i.createTexture(),a.memory.textures++)}if(I.samples>0&&ve(I)===!1){q.__webglMultisampledFramebuffer=i.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let ee=0;ee<ie.length;ee++){let te=ie[ee];q.__webglColorRenderbuffer[ee]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,q.__webglColorRenderbuffer[ee]);let ge=r.convert(te.format,te.colorSpace),De=r.convert(te.type),F=w(te.internalFormat,ge,De,te.normalized,te.colorSpace,I.isXRRenderTarget===!0),Q=Ot(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Q,F,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.RENDERBUFFER,q.__webglColorRenderbuffer[ee])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(q.__webglDepthRenderbuffer=i.createRenderbuffer(),fi(q.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(xe){t.bindTexture(i.TEXTURE_CUBE_MAP,oe.__webglTexture),et(i.TEXTURE_CUBE_MAP,A);for(let ee=0;ee<6;ee++)if(A.mipmaps.length>0)for(let te=0;te<A.mipmaps.length;te++)Gt(q.__webglFramebuffer[ee][te],I,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,te);else Gt(q.__webglFramebuffer[ee],I,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0);v(A)?y(i.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(Se){for(let ee=0,te=ie.length;ee<te;ee++){let ge=ie[ee],De=n.get(ge),F=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(F=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(F,De.__webglTexture),et(F,ge),Gt(q.__webglFramebuffer,I,ge,i.COLOR_ATTACHMENT0+ee,F,0),v(ge)&&y(F)}t.unbindTexture()}else{let ee=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ee=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ee,oe.__webglTexture),et(ee,A),A.mipmaps.length>0)for(let te=0;te<A.mipmaps.length;te++)Gt(q.__webglFramebuffer[te],I,A,i.COLOR_ATTACHMENT0,ee,te);else Gt(q.__webglFramebuffer,I,A,i.COLOR_ATTACHMENT0,ee,0);v(A)?y(ee):A.mipmaps.length>0&&i.texParameteri(ee,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}I.depthBuffer&&ht(I)}function G(I){let A=I.textures;for(let q=0,oe=A.length;q<oe;q++){let ie=A[q];if(v(ie)&&ie.mipmapsAutoUpdate===!0){let xe=S(I),Se=n.get(ie).__webglTexture;t.bindTexture(xe,Se),y(xe),t.unbindTexture()}}}let $t=[];function Rt(I){if(I.samples>0){if(ve(I)===!1){let A=I.textures,q=I.width,oe=I.height,ie=i.COLOR_BUFFER_BIT,xe=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Se=n.get(I),ee=A.length>1;if(ee)for(let ge=0;ge<A.length;ge++)t.bindFramebuffer(i.FRAMEBUFFER,Se.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Se.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Se.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Se.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Se.__webglFramebuffer);for(let ge=0;ge<A.length;ge++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),ee){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Se.__webglColorRenderbuffer[ge]);let De=n.get(A[ge]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,De,0)}i.blitFramebuffer(0,0,q,oe,0,0,q,oe,ie,i.NEAREST),c===!0&&($t.length=0,$t.push(i.COLOR_ATTACHMENT0+ge),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&$t.push(xe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,$t))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ee)for(let ge=0;ge<A.length;ge++){t.bindFramebuffer(i.FRAMEBUFFER,Se.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.RENDERBUFFER,Se.__webglColorRenderbuffer[ge]);let De=n.get(A[ge]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Se.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ge,i.TEXTURE_2D,De,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Se.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&c){let A=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])}}}function Ot(I){return Math.min(s.maxSamples,I.samples)}function ve(I){let A=n.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Jt(I){let A=a.render.frame;u.get(I)!==A&&(u.set(I,A),I.update())}function Xe(I,A){let q=I.colorSpace,oe=I.format,ie=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||q!==Zn&&q!==hi&&(ct.getTransfer(q)===Pt?(oe!==ai||ie!==ui)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ke("WebGLTextures: Unsupported texture color space:",q)),A}function Ye(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=Te,this.resetTextureUnits=Z,this.getTextureUnits=re,this.setTextureUnits=ae,this.setTexture2D=K,this.setTexture2DArray=ne,this.setTexture3D=ce,this.setTextureCube=he,this.rebindTextures=Bn,this.setupRenderTarget=mt,this.updateRenderTargetMipmap=G,this.updateMultisampleRenderTarget=Rt,this.setupDepthRenderbuffer=ht,this.setupFrameBufferTexture=Gt,this.useMultisampledRTT=ve,this.dispose=z}function ET(i,e){function t(n,s=hi){let r,a=ct.getTransfer(s);if(n===ui)return i.UNSIGNED_BYTE;if(n===su)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ru)return i.UNSIGNED_SHORT_5_5_5_1;if(n===rd)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ad)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===id)return i.BYTE;if(n===sd)return i.SHORT;if(n===Fa)return i.UNSIGNED_SHORT;if(n===iu)return i.INT;if(n===Ii)return i.UNSIGNED_INT;if(n===kn)return i.FLOAT;if(n===Gi)return i.HALF_FLOAT;if(n===od)return i.ALPHA;if(n===cd)return i.RGB;if(n===ai)return i.RGBA;if(n===ts)return i.DEPTH_COMPONENT;if(n===ls)return i.DEPTH_STENCIL;if(n===au)return i.RED;if(n===ac)return i.RED_INTEGER;if(n===ar)return i.RG;if(n===ou)return i.RG_INTEGER;if(n===cu)return i.RGBA_INTEGER;if(n===oc||n===cc||n===lc||n===uc)if(a===Pt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===oc)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===cc)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===lc)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===uc)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===oc)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===cc)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===lc)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===uc)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===lu||n===uu||n===hu||n===fu)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===lu)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===uu)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===hu)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===fu)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===du||n===pu||n===mu||n===gu||n===bu||n===hc||n===xu)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===du||n===pu)return a===Pt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===mu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===gu)return r.COMPRESSED_R11_EAC;if(n===bu)return r.COMPRESSED_SIGNED_R11_EAC;if(n===hc)return r.COMPRESSED_RG11_EAC;if(n===xu)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===_u||n===yu||n===vu||n===Su||n===Mu||n===wu||n===Tu||n===Au||n===Eu||n===Ru||n===Cu||n===Pu||n===Iu||n===Lu)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===_u)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===yu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===vu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Su)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Mu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===wu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Tu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Au)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Eu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ru)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Cu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Pu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Iu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Lu)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Du||n===Nu||n===ku)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Du)return a===Pt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Nu)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ku)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Fu||n===Ou||n===fc||n===Uu)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Fu)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ou)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===fc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Uu)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Or?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var RT=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,CT=`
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

}`,Id=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new jo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new rs({vertexShader:RT,fragmentShader:CT,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new It(new ks(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ld=class extends ns{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,h=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",m=new Id,g={},_=t.getContextAttributes(),v=null,y=null,S=[],w=[],b=new Ve,M=null,R=null,T=new yn;T.viewport=new gt;let P=new yn;P.viewport=new gt;let L=[T,P],D=new tu,k=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(U){let K=S[U];return K===void 0&&(K=new ya,S[U]=K),K.getTargetRaySpace()},this.getControllerGrip=function(U){let K=S[U];return K===void 0&&(K=new ya,S[U]=K),K.getGripSpace()},this.getHand=function(U){let K=S[U];return K===void 0&&(K=new ya,S[U]=K),K.getHandSpace()};function j(U){let K=w.indexOf(U.inputSource);if(K===-1)return;let ne=S[K];ne!==void 0&&(ne.update(U.inputSource,U.frame,l||a),ne.dispatchEvent({type:U.type,data:U.inputSource}))}function W(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",O);for(let U=0;U<S.length;U++){let K=w[U];K!==null&&(w[U]=null,S[U].disconnect(K))}k=null,z=null,m.reset();for(let U in g)delete g[U];if(e.setRenderTarget(v),d=null,f=null,h=null,s=null,y=null,Te.stop(),n.isPresenting=!1,e.setPixelRatio(M),e.setSize(b.width,b.height,!1),R!==null){let U=R.camera;U.fov=R.fov,U.zoom=R.zoom,U.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(U){r=U,n.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(U){o=U,n.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(U){l=U},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(U){if(s=U,s!==null){if(v=e.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",W),s.addEventListener("inputsourceschange",O),_.xrCompatible!==!0&&await t.makeXRCompatible(),M=e.getPixelRatio(),e.getSize(b),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let ne=null,ce=null,he=null;_.depth&&(he=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ne=_.stencil?ls:ts,ce=_.stencil?Or:Ii);let Pe={colorFormat:t.RGBA8,depthFormat:he,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Pe),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new yi(f.textureWidth,f.textureHeight,{format:ai,type:ui,depthTexture:new Ns(f.textureWidth,f.textureHeight,ce,void 0,void 0,void 0,void 0,void 0,void 0,ne),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let ne={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,ne),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new yi(d.framebufferWidth,d.framebufferHeight,{format:ai,type:ui,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Te.setContext(s),Te.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function O(U){for(let K=0;K<U.removed.length;K++){let ne=U.removed[K],ce=w.indexOf(ne);ce>=0&&(w[ce]=null,S[ce].disconnect(ne))}for(let K=0;K<U.added.length;K++){let ne=U.added[K],ce=w.indexOf(ne);if(ce===-1){for(let Pe=0;Pe<S.length;Pe++)if(Pe>=w.length){w.push(ne),ce=Pe;break}else if(w[Pe]===null){w[Pe]=ne,ce=Pe;break}if(ce===-1)break}let he=S[ce];he&&he.connect(ne)}}function H(U,K){K===null?U.matrixWorld.copy(U.matrix):U.matrixWorld.multiplyMatrices(K.matrixWorld,U.matrix),U.matrixWorldInverse.copy(U.matrixWorld).invert()}this.updateCamera=function(U){if(s===null)return;let K=U.near,ne=U.far;m.texture!==null&&(m.depthNear>0&&(K=m.depthNear),m.depthFar>0&&(ne=m.depthFar)),D.near=P.near=T.near=K,D.far=P.far=T.far=ne,(k!==D.near||z!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),k=D.near,z=D.far),D.layers.mask=U.layers.mask|6,T.layers.mask=D.layers.mask&-5,P.layers.mask=D.layers.mask&-3;let ce=U.parent,he=D.cameras;H(D,ce);for(let Pe=0;Pe<he.length;Pe++)H(he[Pe],ce);D.projectionMatrix.copy(T.projectionMatrix),D.projectionMatrixInverse.copy(T.projectionMatrixInverse),R===null&&U.isPerspectiveCamera&&(R={camera:U,fov:U.fov,zoom:U.zoom}),Z(U,D,ce)};function Z(U,K,ne){ne===null?U.matrix.copy(K.matrixWorld):(U.matrix.copy(ne.matrixWorld),U.matrix.invert(),U.matrix.multiply(K.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy(K.projectionMatrix),U.projectionMatrixInverse.copy(K.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=Cr*2*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(U){c=U,f!==null&&(f.fixedFoveation=U),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=U)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)},this.getCameraTexture=function(U){return g[U]};let re=null;function ae(U,K){if(u=K.getViewerPose(l||a),p=K,u!==null){let ne=u.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let ce=!1;ne.length!==D.cameras.length&&(D.cameras.length=0,ce=!0);for(let we=0;we<ne.length;we++){let et=ne[we],ut=null;if(d!==null)ut=d.getViewport(et);else{let bn=h.getViewSubImage(f,et);ut=bn.viewport,we===0&&(e.setRenderTargetTextures(y,bn.colorTexture,bn.depthStencilTexture),e.setRenderTarget(y))}let st=L[we];st===void 0&&(st=new yn,st.layers.enable(we),st.viewport=new gt,L[we]=st),st.matrix.fromArray(et.transform.matrix),st.matrix.decompose(st.position,st.quaternion,st.scale),st.projectionMatrix.fromArray(et.projectionMatrix),st.projectionMatrixInverse.copy(st.projectionMatrix).invert(),st.viewport.set(ut.x,ut.y,ut.width,ut.height),we===0&&(D.matrix.copy(st.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),ce===!0&&D.cameras.push(st)}let he=s.enabledFeatures;if(he&&he.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=n.getBinding();let we=h.getDepthInformation(ne[0]);we&&we.isValid&&we.texture&&m.init(we,s.renderState)}if(he&&he.includes("camera-access")&&x){e.state.unbindTexture(),h=n.getBinding();for(let we=0;we<ne.length;we++){let et=ne[we].camera;if(et){let ut=g[et];ut||(ut=new jo,g[et]=ut);let st=h.getCameraImage(et);ut.sourceTexture=st}}}}for(let ne=0;ne<S.length;ne++){let ce=w[ne],he=S[ne];ce!==null&&he!==void 0&&he.update(ce,K,l||a)}re&&re(U,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),p=null}let Te=new J0;Te.setAnimationLoop(ae),this.setAnimationLoop=function(U){re=U},this.dispose=function(){}}},PT=new ze,ab=new Qe;ab.set(-1,0,0,0,1,0,0,0,1);function IT(i,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,xd(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,_,v,y){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),h(m,g)):g.isMeshPhongMaterial?(r(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),f(m,g),g.isMeshPhysicalMaterial&&d(m,g,y)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?c(m,g,_,v):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Sn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Sn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let _=e.get(g),v=_.envMap,y=_.envMapRotation;v&&(m.envMap.value=v,m.envMapRotation.value.setFromMatrix4(PT.makeRotationFromEuler(y)).transpose(),v.isCubeTexture&&v.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(ab),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,_,v){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*_,m.scale.value=v*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function f(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,_){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Sn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){let _=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function LT(i,e,t,n){let s={},r={};function a(_,v){let y=v.program;n.uniformBlockBinding(_,y,s[_.id])}function o(_,v){let y=s[_.id];y===void 0&&(p(_),y=c(_),s[_.id]=y,_.addEventListener("dispose",m));let S=v.program;n.updateUBOMapping(_,S);let w=e.render.frame;r[_.id]!==w&&(l(_),r[_.id]=w)}function c(_){let v=i.createBuffer(),y=_.__size,S=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,y,S),i.bindBuffer(i.UNIFORM_BUFFER,null),v}function l(_){let v=s[_.id],y=_.uniforms,S=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let w=0,b=y.length;w<b;w++){let M=y[w];if(Array.isArray(M))for(let R=0,T=M.length;R<T;R++)u(M[R],w,R,S);else u(M,w,0,S)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(_,v,y,S){if(f(_,v,y,S)===!0){let w=_.__offset,b=_.value;if(Array.isArray(b)){let M=0;for(let R=0;R<b.length;R++){let T=b[R],P=x(T,!0);h(T,_.__data,M),M+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else h(b,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,_.__data)}}function h(_,v,y){typeof _=="number"||typeof _=="boolean"?v[y]=_:_.isMatrix3?(v[y]=_.elements[0],v[y+1]=_.elements[1],v[y+2]=_.elements[2],v[y+3]=0,v[y+4]=_.elements[3],v[y+5]=_.elements[4],v[y+6]=_.elements[5],v[y+7]=0,v[y+8]=_.elements[6],v[y+9]=_.elements[7],v[y+10]=_.elements[8],v[y+11]=0):ArrayBuffer.isView(_)?v.set(_.subarray(0,v.length-y),y):_.toArray(v,y)}function f(_,v,y,S){let w=_.value,b=v+"_"+y;if(Array.isArray(w)){S[b]===void 0&&(S[b]=[]);let M=S[b],R=!1;for(let T=0;T<w.length;T++)d(w[T],M,T)===!0&&(R=!0);return R}return d(w,S,b)}function d(_,v,y){if(v[y]===void 0)return typeof _=="number"||typeof _=="boolean"?v[y]=_:ArrayBuffer.isView(_)?v[y]=_.slice():v[y]=_.clone(),!0;{let S=v[y];if(typeof _=="number"||typeof _=="boolean"){if(S!==_)return v[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(S.equals(_)===!1)return S.copy(_),!0}}return!1}function p(_){let v=_.uniforms,y=0,S=16;for(let b=0,M=v.length;b<M;b++){let R=Array.isArray(v[b])?v[b]:[v[b]];for(let T=0,P=R.length;T<P;T++){let L=R[T],D=Array.isArray(L.value)?L.value:[L.value],k=Array.isArray(v[b])||Array.isArray(L.value),z=y;for(let W=0,O=D.length;W<O;W++){let H=D[W],Z=x(H,k),re=y%S,ae=re%Z.boundary,Te=re+ae;y+=ae,Te!==0&&S-Te<Z.storage&&(y+=S-Te),W===0&&(z=y),y+=Z.storage}let j=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new j((y-z)/Float32Array.BYTES_PER_ELEMENT),L.__offset=z}}let w=y%S;return w>0&&(y+=S-w),_.__size=y,_.__cache={},this}function x(_,v){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):He("WebGLRenderer: Unsupported uniform value type.",_),v===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(_){let v=_.target;v.removeEventListener("dispose",m),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function g(){for(let _ in s)i.deleteBuffer(s[_]);s={},r={}}return{bind:a,update:o,dispose:g}}var DT=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),hs=null;function NT(){return hs===null&&(hs=new Ps(DT,16,16,ar,Gi),hs.name="DFG_LUT",hs.minFilter=cn,hs.magFilter=cn,hs.wrapS=Ri,hs.wrapT=Ri,hs.generateMipmaps=!1,hs.needsUpdate=!0),hs}var ju=class{constructor(e={}){let{canvas:t=v0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:d=ui}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let x=d,m=new Set([cu,ou,ac]),g=new Set([ui,Ii,Fa,Or,su,ru]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},S=null,w=null,b=[],M=[],R=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=cs,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,P=!1,L=null,D=null,k=null,z=null;this._outputColorSpace=tn;let j=0,W=0,O=null,H=-1,Z=null,re=new gt,ae=new gt,Te=null,U=new Fe(0),K=0,ne=t.width,ce=t.height,he=1,Pe=null,at=null,we=new gt(0,0,ne,ce),et=new gt(0,0,ne,ce),ut=!1,st=new Ls,bn=new Vo,Yt=!1,ni=!1,Gt=new ze,fi=new N,hn=new gt,ht={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Bn=!1;function mt(){return O===null?he:1}let G=n;function $t(E,B){return t.getContext(E,B)}let Rt,Ot,ve,Jt,Xe,Ye,I,A,q,oe,ie,xe,Se,ee,te,ge,De,F,Q,fe,pe,Ae,Re;try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Je,!1),t.addEventListener("webglcontextrestored",Oe,!1),t.addEventListener("webglcontextcreationerror",Ce,!1),G===null){let B="webgl2";if(G=$t(B,E),G===null)throw $t(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ge()}catch(E){throw t.removeEventListener("webglcontextlost",Je,!1),t.removeEventListener("webglcontextrestored",Oe,!1),t.removeEventListener("webglcontextcreationerror",Ce,!1),Ke("WebGLRenderer: "+E.message),E}function Ge(){Rt=new qw(G),Rt.init(),pe=new ET(G,Rt),Ot=new Nw(G,Rt,e,pe),ve=new TT(G,Rt),Ot.reversedDepthBuffer&&f&&ve.buffers.depth.setReversed(!0),D=G.createFramebuffer(),k=G.createFramebuffer(),z=G.createFramebuffer(),Jt=new Kw(G),Xe=new hT,Ye=new AT(G,Rt,ve,Xe,Ot,pe,Jt),I=new Ww(T),A=new jv(G),Ae=new Lw(G,A),q=new Xw(G,A,Jt,Ae),oe=new Jw(G,q,A,Ae,Jt),F=new Yw(G,Ot,Ye),te=new kw(Xe),ie=new uT(T,I,Rt,Ot,Ae,te),xe=new IT(T,Xe),Se=new dT,ee=new _T(Rt),De=new Iw(T,I,ve,oe,p,c),ge=new wT(T,oe,Ot),Re=new LT(G,Jt,Ot,ve),Q=new Dw(G,Rt,Jt),fe=new jw(G,Rt,Jt),Jt.programs=ie.programs,T.capabilities=Ot,T.extensions=Rt,T.properties=Xe,T.renderLists=Se,T.shadowMap=ge,T.state=ve,T.info=Jt}x!==ui&&(R=new $w(x,t.width,t.height,o,s,r));let le=new Ld(T,G);this.xr=le,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){let E=Rt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Rt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return he},this.setPixelRatio=function(E){E===void 0||E===he||(he=E,this.setSize(ne,ce,!1))},this.getSize=function(E){return E.set(ne,ce)},this.setSize=function(E,B,$=!0){if(le.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}ne=E,ce=B,t.width=Math.floor(E*he),t.height=Math.floor(B*he),$===!0&&(t.style.width=E+"px",t.style.height=B+"px"),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,E,B)},this.getDrawingBufferSize=function(E){return E.set(ne*he,ce*he).floor()},this.setDrawingBufferSize=function(E,B,$){ne=E,ce=B,he=$,t.width=Math.floor(E*$),t.height=Math.floor(B*$),R!==null&&R.setSize(t.width,t.height),this.setViewport(0,0,E,B)},this.setEffects=function(E){if(x===ui){Ke("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let B=0;B<E.length;B++)if(E[B].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(re)},this.getViewport=function(E){return E.copy(we)},this.setViewport=function(E,B,$,X){E.isVector4?we.set(E.x,E.y,E.z,E.w):we.set(E,B,$,X),ve.viewport(re.copy(we).multiplyScalar(mt()).round())},this.getScissor=function(E){return E.copy(et)},this.setScissor=function(E,B,$,X){E.isVector4?et.set(E.x,E.y,E.z,E.w):et.set(E,B,$,X),ve.scissor(ae.copy(et).multiplyScalar(mt()).round())},this.getScissorTest=function(){return ut},this.setScissorTest=function(E){ve.setScissorTest(ut=E)},this.setOpaqueSort=function(E){Pe=E},this.setTransparentSort=function(E){at=E},this.getClearColor=function(E){return E.copy(De.getClearColor())},this.setClearColor=function(){De.setClearColor(...arguments)},this.getClearAlpha=function(){return De.getClearAlpha()},this.setClearAlpha=function(){De.setClearAlpha(...arguments)},this.clear=function(E=!0,B=!0,$=!0){let X=0;if(E){let J=!1;if(O!==null){let Ee=O.texture.format;J=m.has(Ee)}if(J){let Ee=O.texture.type,Ne=g.has(Ee),be=De.getClearColor(),Ie=De.getClearAlpha(),Be=be.r,je=be.g,We=be.b;Ne?(_[0]=Be,_[1]=je,_[2]=We,_[3]=Ie,G.clearBufferuiv(G.COLOR,0,_)):(v[0]=Be,v[1]=je,v[2]=We,v[3]=Ie,G.clearBufferiv(G.COLOR,0,v))}else X|=G.COLOR_BUFFER_BIT}B&&(X|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(X|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X!==0&&G.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),L=E},this.dispose=function(){t.removeEventListener("webglcontextlost",Je,!1),t.removeEventListener("webglcontextrestored",Oe,!1),t.removeEventListener("webglcontextcreationerror",Ce,!1),R!==null&&R.dispose(),De.dispose(),Se.dispose(),ee.dispose(),Ye.dispose(),Xe.dispose(),I.dispose(),oe.dispose(),q.dispose(),Ae.dispose(),Re.dispose(),ie.dispose(),le.dispose(),le.removeEventListener("sessionstart",bs),le.removeEventListener("sessionend",ho),xs.stop()};function Je(E){E.preventDefault(),Uo("WebGLRenderer: Context Lost."),P=!0}function Oe(){Uo("WebGLRenderer: Context Restored."),P=!1;let E=Jt.autoReset,B=ge.enabled,$=ge.autoUpdate,X=ge.needsUpdate,J=ge.type;Ge(),Jt.autoReset=E,ge.enabled=B,ge.autoUpdate=$,ge.needsUpdate=X,ge.type=J}function Ce(E){Ke("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function nt(E){let B=E.target;B.removeEventListener("dispose",nt),Qt(B)}function Qt(E){ii(E),Xe.remove(E)}function ii(E){let B=Xe.get(E).programs;B!==void 0&&(B.forEach(function($){ie.releaseProgram($)}),(E.isShaderMaterial||E.isNodeMaterial)&&ie.releaseShaderCache(E))}this.renderBufferDirect=function(E,B,$,X,J,Ee){B===null&&(B=ht);let Ne=J.isMesh&&J.matrixWorld.determinantAffine()<0,be=mr(E,B,$,X,J);ve.setMaterial(X,Ne);let Ie=$.index,Be=1;if(X.wireframe===!0){if(Ie=q.getWireframeAttribute($),Ie===void 0)return;Be=2}let je=$.drawRange,We=$.attributes.position,Ue=je.start*Be,rt=(je.start+je.count)*Be;Ee!==null&&(Ue=Math.max(Ue,Ee.start*Be),rt=Math.min(rt,(Ee.start+Ee.count)*Be)),Ie!==null?(Ue=Math.max(Ue,0),rt=Math.min(rt,Ie.count)):We!=null&&(Ue=Math.max(Ue,0),rt=Math.min(rt,We.count));let Nt=rt-Ue;if(Nt<0||Nt===1/0)return;Ae.setup(J,X,be,$,Ie);let Mt,wt=Q;if(Ie!==null&&(Mt=A.get(Ie),wt=fe,wt.setIndex(Mt)),J.isMesh)X.wireframe===!0?(ve.setLineWidth(X.wireframeLinewidth*mt()),wt.setMode(G.LINES)):wt.setMode(G.TRIANGLES);else if(J.isLine){let Tn=X.linewidth;Tn===void 0&&(Tn=1),ve.setLineWidth(Tn*mt()),J.isLineSegments?wt.setMode(G.LINES):J.isLineLoop?wt.setMode(G.LINE_LOOP):wt.setMode(G.LINE_STRIP)}else J.isPoints?wt.setMode(G.POINTS):J.isSprite&&wt.setMode(G.TRIANGLES);if(J.isBatchedMesh)if(Rt.get("WEBGL_multi_draw"))wt.renderMultiDraw(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount);else{let Tn=J._multiDrawStarts,ke=J._multiDrawCounts,Dn=J._multiDrawCount,_t=Ie?A.get(Ie).bytesPerElement:1,_s=Xe.get(X).currentProgram.getUniforms();for(let An=0;An<Dn;An++)_s.setValue(G,"_gl_DrawID",An),wt.render(Tn[An]/_t,ke[An])}else if(J.isInstancedMesh)wt.renderInstances(Ue,Nt,J.count);else if($.isInstancedBufferGeometry){let Tn=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,ke=Math.min($.instanceCount,Tn);wt.renderInstances(Ue,Nt,ke)}else wt.render(Ue,Nt)};function pr(E,B,$,X){L!==null&&E.isNodeMaterial&&L.setObject(X,E),Yt===!0&&te.setState(E,$,!1),E.transparent===!0&&E.side===Wn&&E.forceSinglePass===!1?(E.side=Sn,E.needsUpdate=!0,pi(E,B,X),E.side=ei,E.needsUpdate=!0,pi(E,B,X),E.side=Wn):pi(E,B,X)}this.compile=function(E,B,$=null){$===null&&($=E),L!==null&&L.renderStart(E,B,$),w=ee.get($),w.init(B),M.push(w),$.traverseVisible(function(J){J.isLight&&J.layers.test(B.layers)&&(w.pushLight(J),J.castShadow&&w.pushShadow(J))}),E!==$&&E.traverseVisible(function(J){J.isLight&&J.layers.test(B.layers)&&(w.pushLight(J),J.castShadow&&w.pushShadow(J))}),w.setupLights(),L!==null&&L.updateLights(w.state.lightsArray),ni=this.localClippingEnabled,Yt=te.init(this.clippingPlanes,ni),Yt===!0&&te.setGlobalState(this.clippingPlanes,B),L!==null&&ge.render(w.state.shadowsArray,$,B);let X=new Set;return E.traverse(function(J){if(!(J.isMesh||J.isPoints||J.isLine||J.isSprite))return;let Ee=J.material;if(Ee)if(Array.isArray(Ee))for(let Ne=0;Ne<Ee.length;Ne++){let be=Ee[Ne];pr(be,$,B,J),X.add(be)}else pr(Ee,$,B,J),X.add(Ee)}),w=M.pop(),L!==null&&L.renderEnd(),X},this.compileAsync=function(E,B,$=null){let X=this.compile(E,B,$);return new Promise(J=>{function Ee(){if(X.forEach(function(Ne){let Ie=Xe.get(Ne).currentProgram;(Ie===void 0||Ie.isReady())&&X.delete(Ne)}),X.size===0){J(E);return}setTimeout(Ee,10)}Rt.get("KHR_parallel_shader_compile")!==null?Ee():setTimeout(Ee,10)})};let qs=null;function di(E){qs&&qs(E)}function bs(){xs.stop()}function ho(){xs.start()}let xs=new J0;xs.setAnimationLoop(di),typeof self<"u"&&xs.setContext(self),this.setAnimationLoop=function(E){qs=E,le.setAnimationLoop(E),E===null?xs.stop():xs.start()},le.addEventListener("sessionstart",bs),le.addEventListener("sessionend",ho),this.render=function(E,B){if(B!==void 0&&B.isCamera!==!0){Ke("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;L!==null&&L.renderStart(E,B);let $=le.enabled===!0&&le.isPresenting===!0,X=R!==null&&(O===null||$)&&R.begin(T,O);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),le.enabled===!0&&le.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(le.cameraAutoUpdate===!0&&le.updateCamera(B),B=le.getCamera()),E.isScene===!0&&E.onBeforeRender(T,E,B,O),w=ee.get(E,M.length),w.init(B),w.state.textureUnits=Ye.getTextureUnits(),M.push(w),Gt.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?bn.setFromArrayCamera(B):st.setFromProjectionMatrix(Gt,Ci,B.reversedDepth),ni=this.localClippingEnabled,Yt=te.init(this.clippingPlanes,ni),S=Se.get(E,b.length),S.init(),b.push(S),this.info.render.frame++,le.enabled===!0&&le.isPresenting===!0){let Ne=T.xr.getDepthSensingMesh();Ne!==null&&fo(Ne,B,-1/0,T.sortObjects)}fo(E,B,0,T.sortObjects),S.finish(),L!==null&&L.updateLights(w.state.lightsArray),T.sortObjects===!0&&S.sort(Pe,at),Bn=le.enabled===!1||le.isPresenting===!1||le.hasDepthSensing()===!1,Bn&&De.addToRenderList(S,E),this.info.autoReset===!0&&this.info.reset(),Yt===!0&&te.beginShadows();let J=w.state.shadowsArray;if(ge.render(J,E,B),Yt===!0&&te.endShadows(),(X&&R.hasRenderPass())===!1){let Ne=S.opaque,be=S.transmissive;if(w.setupLights(),B.isArrayCamera){let Ie=B.cameras;if(be.length>0)for(let Be=0,je=Ie.length;Be<je;Be++){let We=Ie[Be];Dc(Ne,be,E,We)}Bn&&De.render(E);for(let Be=0,je=Ie.length;Be<je;Be++){let We=Ie[Be];Wr(S,E,We,We.viewport)}}else be.length>0&&Dc(Ne,be,E,B),Bn&&De.render(E),Wr(S,E,B)}O!==null&&W===0&&(Ye.updateMultisampleRenderTarget(O),Ye.updateRenderTargetMipmap(O)),X&&R.end(T),E.isScene===!0&&E.onAfterRender(T,E,B),Ae.resetDefaultState(),H=-1,Z=null,M.pop(),M.length>0?(w=M[M.length-1],Ye.setTextureUnits(w.state.textureUnits),Yt===!0&&te.setGlobalState(T.clippingPlanes,w.state.camera)):w=null,b.pop(),b.length>0?S=b[b.length-1]:S=null,L!==null&&L.renderEnd()};function fo(E,B,$,X){if(E.visible===!1)return;if(E.layers.test(B.layers)){if(E.isGroup)$=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(B);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){let Ne=B.isArrayCamera?bn:st;if(!E.frustumCulled||E.intersectsFrustum(Ne)){X&&hn.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Gt);let be=oe.update(E),Ie=E.material;Ie.visible&&S.push(E,be,Ie,$,hn.z,null,B)}}else if(E.isMesh||E.isLine||E.isPoints){let Ne=B.isArrayCamera?bn:st;if(!E.frustumCulled||E.intersectsFrustum(Ne)){let be=oe.update(E),Ie=E.material;if(X&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),hn.copy(E.boundingSphere.center)):(be.boundingSphere===null&&be.computeBoundingSphere(),hn.copy(be.boundingSphere.center)),hn.applyMatrix4(E.matrixWorld).applyMatrix4(Gt)),Array.isArray(Ie)){let Be=be.groups;for(let je=0,We=Be.length;je<We;je++){let Ue=Be[je],rt=Ie[Ue.materialIndex];rt&&rt.visible&&S.push(E,be,rt,$,hn.z,Ue,B)}}else Ie.visible&&S.push(E,be,Ie,$,hn.z,null,B)}}}let Ee=E.children;for(let Ne=0,be=Ee.length;Ne<be;Ne++)fo(Ee[Ne],B,$,X)}function Wr(E,B,$,X){let{opaque:J,transmissive:Ee,transparent:Ne}=E;w.setupLightsView($),Yt===!0&&te.setGlobalState(T.clippingPlanes,$),X&&ve.viewport(re.copy(X)),J.length>0&&Xs(J,B,$),Ee.length>0&&Xs(Ee,B,$),Ne.length>0&&Xs(Ne,B,$),ve.buffers.depth.setTest(!0),ve.buffers.depth.setMask(!0),ve.buffers.color.setMask(!0),ve.setPolygonOffset(!1)}function Dc(E,B,$,X){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[X.id]===void 0){let Ue=Rt.has("EXT_color_buffer_half_float")||Rt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[X.id]=new yi(1,1,{generateMipmaps:!0,type:Ue?Gi:ui,minFilter:li,samples:Math.max(4,Ot.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ct.workingColorSpace})}let Ee=w.state.transmissionRenderTarget[X.id],Ne=X.viewport||re;Ee.setSize(Ne.z*T.transmissionResolutionScale,Ne.w*T.transmissionResolutionScale);let be=T.getRenderTarget(),Ie=T.getActiveCubeFace(),Be=T.getActiveMipmapLevel();T.setRenderTarget(Ee),T.getClearColor(U),K=T.getClearAlpha(),K<1&&T.setClearColor(16777215,.5),T.clear(),Bn&&De.render($);let je=T.toneMapping;T.toneMapping=cs;let We=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),w.setupLightsView(X),Yt===!0&&te.setGlobalState(T.clippingPlanes,X),Xs(E,$,X),Ye.updateMultisampleRenderTarget(Ee),Ye.updateRenderTargetMipmap(Ee),Rt.has("WEBGL_multisampled_render_to_texture")===!1){let Ue=!1;for(let rt=0,Nt=B.length;rt<Nt;rt++){let Mt=B[rt],{object:wt,geometry:Tn,material:ke,group:Dn}=Mt;if(ke.side===Wn&&wt.layers.test(X.layers)){let _t=ke.side;ke.side=Sn,ke.needsUpdate=!0,Nc(wt,$,X,Tn,ke,Dn),ke.side=_t,ke.needsUpdate=!0,Ue=!0}}Ue===!0&&(Ye.updateMultisampleRenderTarget(Ee),Ye.updateRenderTargetMipmap(Ee))}T.setRenderTarget(be,Ie,Be),T.setClearColor(U,K),We!==void 0&&(X.viewport=We),T.toneMapping=je}function Xs(E,B,$){let X=B.isScene===!0?B.overrideMaterial:null;for(let J=0,Ee=E.length;J<Ee;J++){let Ne=E[J],{object:be,geometry:Ie,group:Be}=Ne,je=Ne.material;je.allowOverride===!0&&X!==null&&(je=X),be.layers.test($.layers)&&Nc(be,B,$,Ie,je,Be)}}function Nc(E,B,$,X,J,Ee){L!==null&&J.isNodeMaterial&&L.setObject(E,J),E.onBeforeRender(T,B,$,X,J,Ee),E.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),J.onBeforeRender(T,B,$,X,E,Ee),J.transparent===!0&&J.side===Wn&&J.forceSinglePass===!1?(J.side=Sn,J.needsUpdate=!0,T.renderBufferDirect($,B,X,J,E,Ee),J.side=ei,J.needsUpdate=!0,T.renderBufferDirect($,B,X,J,E,Ee),J.side=Wn):T.renderBufferDirect($,B,X,J,E,Ee),E.onAfterRender(T,B,$,X,J,Ee)}function kc(E){let B=0;for(let $ of E)$.texture!==null&&B++;return B}function pi(E,B,$){B.isScene!==!0&&(B=ht);let X=Xe.get(E),J=w.state.lights,Ee=w.state.shadowsArray,Ne=J.state.version,be=ie.getParameters(E,J.state,Ee,B,$,w.state.lightProbeGridArray),Ie=ie.getProgramCacheKey(be),Be=X.programs;X.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?B.environment:null,X.fog=B.fog;let je=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;X.envMap=I.get(E.envMap||X.environment,je),X.envMapRotation=X.environment!==null&&E.envMap===null?B.environmentRotation:E.envMapRotation,Be===void 0&&(E.addEventListener("dispose",nt),Be=new Map,X.programs=Be,X.programVariants=new Map);let We=Be.get(Ie);if(We!==void 0){if(X.currentProgram===We&&X.lightsStateVersion===Ne)return Zt(E,be),We}else be.uniforms=ie.getUniforms(E),L!==null&&E.isNodeMaterial&&L.build(E,$,be),E.onBeforeCompile(be,T),We=ie.acquireProgram(be,Ie),Be.set(Ie,We),X.uniforms=be.uniforms;let Ue=X.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ue.clippingPlanes=te.uniform),Zt(E,be),X.needsLights=Lh(E),X.lightsStateVersion=Ne,X.needsLights&&(Ue.ambientLightColor.value=J.state.ambient,Ue.sunLights.value=J.state.sun,Ue.sunLightShadows.value=J.state.sunShadow,Ue.directionalLights.value=J.state.directional,Ue.directionalLightShadows.value=J.state.directionalShadow,Ue.spotLights.value=J.state.spot,Ue.spotLightShadows.value=J.state.spotShadow,Ue.rectAreaLights.value=J.state.rectArea,Ue.ltc_1.value=J.state.rectAreaLTC1,Ue.ltc_2.value=J.state.rectAreaLTC2,Ue.pointLights.value=J.state.point,Ue.pointLightShadows.value=J.state.pointShadow,Ue.hemisphereLights.value=J.state.hemi,Ue.sunShadowMatrix.value=J.state.sunShadowMatrix,Ue.sunShadowCascade.value=J.state.sunShadowCascade,Ue.directionalShadowMatrix.value=J.state.directionalShadowMatrix,Ue.spotLightMatrix.value=J.state.spotLightMatrix,Ue.spotLightMap.value=J.state.spotLightMap,Ue.pointShadowMatrix.value=J.state.pointShadowMatrix),X.numLightProbeGrids=kc(w.state.lightProbeGridArray),X.currentProgram=We,X.uniformsList=null,We}function Ih(E,B,$,X,J){let Ee=Xe.get(E),Ne=Ee.currentProgram.id+","+X+","+J,be=Ee.programVariants.get(Ne);return be===void 0?(be=pi(E,B,$),Ee.programVariants.set(Ne,be)):(Ee.currentProgram=be,Ee.uniformsList=null,Ee.outputColorSpace=X,Ee.toneMapping=J),be}function Fc(E){if(E.uniformsList===null){let B=E.currentProgram.getUniforms();E.uniformsList=Ua.seqWithValue(B.seq,E.uniforms)}return E.uniformsList}function Zt(E,B){let $=Xe.get(E);$.outputColorSpace=B.outputColorSpace,$.batching=B.batching,$.batchingColor=B.batchingColor,$.instancing=B.instancing,$.instancingColor=B.instancingColor,$.instancingMorph=B.instancingMorph,$.skinning=B.skinning,$.morphTargets=B.morphTargets,$.morphNormals=B.morphNormals,$.morphColors=B.morphColors,$.morphTargetsCount=B.morphTargetsCount,$.numClippingPlanes=B.numClippingPlanes,$.numIntersection=B.numClipIntersection,$.vertexAlphas=B.vertexAlphas,$.vertexTangents=B.vertexTangents,$.toneMapping=B.toneMapping}function mr(E,B,$,X,J){B.isScene!==!0&&(B=ht),Ye.resetTextureUnits();let Ee=B.fog,Ne=X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial?B.environment:null,be=O===null?T.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:ct.workingColorSpace,Ie=X.isMeshStandardMaterial||X.isMeshLambertMaterial&&!X.envMap||X.isMeshPhongMaterial&&!X.envMap,Be=I.get(X.envMap||Ne,Ie),je=X.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,We=!!$.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ue=!!$.morphAttributes.position,rt=!!$.morphAttributes.normal,Nt=!!$.morphAttributes.color,Mt=cs;X.toneMapped&&(O===null||O.isXRRenderTarget===!0)&&(Mt=T.toneMapping);let wt=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Tn=wt!==void 0?wt.length:0,ke=Xe.get(X),Dn=w.state.lights;if(Yt===!0&&(ni===!0||E!==Z)){let St=E===Z&&X.id===H;te.setState(X,E,St)}let _t=!1,_s=!1;X.version===ke.__version?ke.needsLights&&ke.lightsStateVersion!==Dn.state.version||J.isBatchedMesh&&ke.batching===!1||!J.isBatchedMesh&&ke.batching===!0||J.isBatchedMesh&&ke.batchingColor===!0&&J._colorsTexture===null||J.isBatchedMesh&&ke.batchingColor===!1&&J._colorsTexture!==null||J.isInstancedMesh&&ke.instancing===!1||!J.isInstancedMesh&&ke.instancing===!0||J.isSkinnedMesh&&ke.skinning===!1||!J.isSkinnedMesh&&ke.skinning===!0||J.isInstancedMesh&&ke.instancingColor===!0&&J.instanceColor===null||J.isInstancedMesh&&ke.instancingColor===!1&&J.instanceColor!==null||J.isInstancedMesh&&ke.instancingMorph===!0&&J.morphTexture===null||J.isInstancedMesh&&ke.instancingMorph===!1&&J.morphTexture!==null||ke.envMap!==Be||X.fog===!0&&ke.fog!==Ee||ke.numClippingPlanes!==void 0&&(ke.numClippingPlanes!==te.numPlanes||ke.numIntersection!==te.numIntersection)||ke.vertexAlphas!==je||ke.vertexTangents!==We||ke.morphTargets!==Ue||ke.morphNormals!==rt||ke.morphColors!==Nt||ke.morphTargetsCount!==Tn||ke.numLightProbeGrids!==kc(w.state.lightProbeGridArray)?_t=!0:(ke.outputColorSpace!==be||ke.toneMapping!==Mt)&&(_s=!0):(_t=!0,ke.__version=X.version);let An=ke.currentProgram;(_t===!0||_s===!0)&&(An=_s===!0?Ih(X,B,J,be,Mt):pi(X,B,J),L&&X.isNodeMaterial&&L.onUpdateProgram(X,An,ke));let Xr=!1,Wi=!1,Ni=!1,pt=An.getUniforms(),an=ke.uniforms;if(ve.useProgram(An.program)&&(Xr=!0,Wi=!0,Ni=!0),X.id!==H&&(H=X.id,Wi=!0),Xr||Z!==E){ve.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),pt.setValue(G,"projectionMatrix",E.projectionMatrix),pt.setValue(G,"viewMatrix",E.matrixWorldInverse);let Ct=pt.map.cameraPosition;Ct!==void 0&&Ct.setValue(G,fi.setFromMatrixPosition(E.matrixWorld)),Ot.logarithmicDepthBuffer&&pt.setValue(G,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&pt.setValue(G,"isOrthographic",E.isOrthographicCamera===!0),Z!==E&&(Z=E,Wi=!0,Ni=!0)}if(ke.needsLights&&(Dn.state.sunShadowMap.length>0&&pt.setValue(G,"sunShadowMap",Dn.state.sunShadowMap,Ye),Dn.state.directionalShadowMap.length>0&&pt.setValue(G,"directionalShadowMap",Dn.state.directionalShadowMap,Ye),Dn.state.spotShadowMap.length>0&&pt.setValue(G,"spotShadowMap",Dn.state.spotShadowMap,Ye),Dn.state.pointShadowMap.length>0&&pt.setValue(G,"pointShadowMap",Dn.state.pointShadowMap,Ye)),J.isSkinnedMesh){pt.setOptional(G,J,"bindMatrix"),pt.setOptional(G,J,"bindMatrixInverse");let St=J.skeleton;St&&(St.boneTexture===null&&St.computeBoneTexture(),pt.setValue(G,"boneTexture",St.boneTexture,Ye))}J.isBatchedMesh&&(pt.setOptional(G,J,"batchingTexture"),pt.setValue(G,"batchingTexture",J._matricesTexture,Ye),pt.setOptional(G,J,"batchingIdTexture"),pt.setValue(G,"batchingIdTexture",J._indirectTexture,Ye),pt.setOptional(G,J,"batchingColorTexture"),J._colorsTexture!==null&&pt.setValue(G,"batchingColorTexture",J._colorsTexture,Ye));let En=$.morphAttributes;if((En.position!==void 0||En.normal!==void 0||En.color!==void 0)&&F.update(J,$,An),(Wi||ke.receiveShadow!==J.receiveShadow)&&(ke.receiveShadow=J.receiveShadow,pt.setValue(G,"receiveShadow",J.receiveShadow)),(X.isMeshStandardMaterial||X.isMeshLambertMaterial||X.isMeshPhongMaterial)&&X.envMap===null&&B.environment!==null&&(an.envMapIntensity.value=B.environmentIntensity),an.dfgLUT!==void 0&&(an.dfgLUT.value=NT()),Wi){if(pt.setValue(G,"toneMappingExposure",T.toneMappingExposure),ke.needsLights&&qr(an,Ni),Ee&&X.fog===!0&&xe.refreshFogUniforms(an,Ee),xe.refreshMaterialUniforms(an,X,he,ce,w.state.transmissionRenderTarget[E.id]),ke.needsLights&&ke.numLightProbeGrids>0){let St=y,Ct=0;for(let wi of w.state.lightProbeGridArray)wi.texture!==null&&(St.textures[Ct]=wi.texture,St.min[Ct]=wi.boundingBox.min,St.max[Ct]=wi.boundingBox.max,St.resolution[Ct]=wi.resolution,St.intensity[Ct]=wi.intensity,Ct++);for(let wi in St)St[wi].length=Ct;an.probesSH.value=St.textures,an.probesMin.value=St.min,an.probesMax.value=St.max,an.probesResolution.value=St.resolution,an.probesIntensity.value=St.intensity}Ua.upload(G,Fc(ke),an,Ye)}if(X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Ua.upload(G,Fc(ke),an,Ye),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&pt.setValue(G,"center",J.center),pt.setValue(G,"modelViewMatrix",J.modelViewMatrix),pt.setValue(G,"normalMatrix",J.normalMatrix),pt.setValue(G,"modelMatrix",J.matrixWorld),X.uniformsGroups!==void 0){let St=X.uniformsGroups;for(let Ct=0,wi=St.length;Ct<wi;Ct++){let Oc=St[Ct];Re.update(Oc,An),Re.bind(Oc,An)}}return An}function qr(E,B){E.ambientLightColor.needsUpdate=B,E.sunLights.needsUpdate=B,E.sunLightShadows.needsUpdate=B,E.directionalLights.needsUpdate=B,E.directionalLightShadows.needsUpdate=B,E.pointLights.needsUpdate=B,E.pointLightShadows.needsUpdate=B,E.spotLights.needsUpdate=B,E.spotLightShadows.needsUpdate=B,E.rectAreaLights.needsUpdate=B,E.hemisphereLights.needsUpdate=B}function Lh(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return W},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(E,B,$){let X=Xe.get(E);X.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),Xe.get(E.texture).__webglTexture=B,Xe.get(E.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:$,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,B){let $=Xe.get(E);$.__webglFramebuffer=B,$.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(E,B=0,$=0){O=E,j=B,W=$;let X=null,J=!1,Ee=!1;if(E){let be=Xe.get(E);if(be.__useDefaultFramebuffer!==void 0){ve.bindFramebuffer(G.FRAMEBUFFER,be.__webglFramebuffer),re.copy(E.viewport),ae.copy(E.scissor),Te=E.scissorTest,ve.viewport(re),ve.scissor(ae),ve.setScissorTest(Te),H=-1;return}else if(be.__webglFramebuffer===void 0)Ye.setupRenderTarget(E);else if(be.__hasExternalTextures)Ye.rebindTextures(E,Xe.get(E.texture).__webglTexture,Xe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let je=E.depthTexture;if(be.__boundDepthTexture!==je){if(je!==null&&Xe.has(je)&&(E.width!==je.image.width||E.height!==je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ye.setupDepthRenderbuffer(E)}}let Ie=E.texture;(Ie.isData3DTexture||Ie.isDataArrayTexture||Ie.isCompressedArrayTexture)&&(Ee=!0);let Be=Xe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Be[B])?X=Be[B][$]:X=Be[B],J=!0):E.samples>0&&Ye.useMultisampledRTT(E)===!1?X=Xe.get(E).__webglMultisampledFramebuffer:Array.isArray(Be)?X=Be[$]:X=Be,re.copy(E.viewport),ae.copy(E.scissor),Te=E.scissorTest}else re.copy(we).multiplyScalar(he).round(),ae.copy(et).multiplyScalar(he).round(),Te=ut;if($!==0&&(X=D),ve.bindFramebuffer(G.FRAMEBUFFER,X)&&ve.drawBuffers(E,X),ve.viewport(re),ve.scissor(ae),ve.setScissorTest(Te),J){let be=Xe.get(E.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+B,be.__webglTexture,$)}else if(Ee){let be=B;for(let Ie=0;Ie<E.textures.length;Ie++){let Be=Xe.get(E.textures[Ie]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+Ie,Be.__webglTexture,$,be)}}else if(E!==null&&$!==0){let be=Xe.get(E.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,be.__webglTexture,$)}H=-1};function po(E){let B=Xe.get(E);return(B.__readFormat!==E.format||B.__readType!==E.type)&&(B.__readFormat=E.format,B.__readType=E.type,B.__formatReadable=Ot.textureFormatReadable(E.format),B.__typeReadable=Ot.textureTypeReadable(E.type)),B}this.readRenderTargetPixels=function(E,B,$,X,J,Ee,Ne,be=0){if(!(E&&E.isWebGLRenderTarget)){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ie=Xe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Ne!==void 0&&(Ie=Ie[Ne]),Array.isArray(Ie)&&(Ie=Ie[0]),Ie){let Be=ve.getBoundFramebuffer(G.READ_FRAMEBUFFER);ve.bindFramebuffer(G.READ_FRAMEBUFFER,Ie);try{let je=E.textures[be],We=je.format,Ue=je.type;E.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+be);let rt=po(je);if(rt.__formatReadable===!1){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(rt.__typeReadable===!1){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=E.width-X&&$>=0&&$<=E.height-J&&G.readPixels(B,$,X,J,pe.convert(We),pe.convert(Ue),Ee)}finally{ve.bindFramebuffer(G.READ_FRAMEBUFFER,Be)}}},this.readRenderTargetPixelsAsync=async function(E,B,$,X,J,Ee,Ne,be=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ie=Xe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Ne!==void 0&&(Ie=Ie[Ne]),Array.isArray(Ie)&&(Ie=Ie[0]),Ie)if(B>=0&&B<=E.width-X&&$>=0&&$<=E.height-J){let Be=ve.getBoundFramebuffer(G.READ_FRAMEBUFFER);ve.bindFramebuffer(G.READ_FRAMEBUFFER,Ie);let je=E.textures[be],We=je.format,Ue=je.type;E.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+be);let rt=po(je);if(rt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(rt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Nt=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,Nt),G.bufferData(G.PIXEL_PACK_BUFFER,Ee.byteLength,G.STREAM_READ),G.readPixels(B,$,X,J,pe.convert(We),pe.convert(Ue),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),ve.bindFramebuffer(G.READ_FRAMEBUFFER,Be);let Mt=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await M0(G,Mt,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,Nt),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,Ee),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(Nt),G.deleteSync(Mt),Ee}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,B=null,$=0){let X=Math.pow(2,-$),J=Math.floor(E.image.width*X),Ee=Math.floor(E.image.height*X),Ne=B!==null?B.x:0,be=B!==null?B.y:0;Ye.setTexture2D(E,0),ve.activeTexture(G.TEXTURE0),G.copyTexSubImage2D(G.TEXTURE_2D,$,0,0,Ne,be,J,Ee),ve.unbindTexture()},this.copyTextureToTexture=function(E,B,$=null,X=null,J=0,Ee=0){let Ne,be,Ie,Be,je,We,Ue,rt,Nt,Mt=E.isCompressedTexture?E.mipmaps[Ee]:E.image;if($!==null)Ne=$.max.x-$.min.x,be=$.max.y-$.min.y,Ie=$.isBox3?$.max.z-$.min.z:1,Be=$.min.x,je=$.min.y,We=$.isBox3?$.min.z:0;else{let pt=Math.pow(2,-J);Ne=Math.floor(E.width*pt),be=Math.floor(E.height*pt),E.isDataArrayTexture?Ie=Mt.depth:E.isData3DTexture?Ie=Math.floor(Mt.depth*pt):Ie=1,Be=0,je=0,We=0}X!==null?(Ue=X.x,rt=X.y,Nt=X.z):(Ue=0,rt=0,Nt=0);let wt=pe.convert(B.format),Tn=pe.convert(B.type),ke;B.isData3DTexture?(Ye.setTexture3D(B,0),ke=G.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Ye.setTexture2DArray(B,0),ke=G.TEXTURE_2D_ARRAY):(Ye.setTexture2D(B,0),ke=G.TEXTURE_2D),ve.activeTexture(G.TEXTURE0),ve.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,B.flipY),ve.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),ve.pixelStorei(G.UNPACK_ALIGNMENT,B.unpackAlignment);let Dn=ve.getParameter(G.UNPACK_ROW_LENGTH),_t=ve.getParameter(G.UNPACK_IMAGE_HEIGHT),_s=ve.getParameter(G.UNPACK_SKIP_PIXELS),An=ve.getParameter(G.UNPACK_SKIP_ROWS),Xr=ve.getParameter(G.UNPACK_SKIP_IMAGES);ve.pixelStorei(G.UNPACK_ROW_LENGTH,Mt.width),ve.pixelStorei(G.UNPACK_IMAGE_HEIGHT,Mt.height),ve.pixelStorei(G.UNPACK_SKIP_PIXELS,Be),ve.pixelStorei(G.UNPACK_SKIP_ROWS,je),ve.pixelStorei(G.UNPACK_SKIP_IMAGES,We);let Wi=E.isDataArrayTexture||E.isData3DTexture,Ni=B.isDataArrayTexture||B.isData3DTexture;if(E.isDepthTexture){let pt=Xe.get(E),an=Xe.get(B),En=Xe.get(pt.__renderTarget),St=Xe.get(an.__renderTarget);ve.bindFramebuffer(G.READ_FRAMEBUFFER,En.__webglFramebuffer),ve.bindFramebuffer(G.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let Ct=0;Ct<Ie;Ct++)Wi&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Xe.get(E).__webglTexture,J,We+Ct),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Xe.get(B).__webglTexture,Ee,Nt+Ct)),G.blitFramebuffer(Be,je,Be+Ne,je+be,Ue,rt,Ue+Ne,rt+be,G.DEPTH_BUFFER_BIT,G.NEAREST);ve.bindFramebuffer(G.READ_FRAMEBUFFER,null),ve.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if(J!==0||E.isRenderTargetTexture||Xe.has(E)){let pt=Xe.get(E),an=Xe.get(B);ve.bindFramebuffer(G.READ_FRAMEBUFFER,k),ve.bindFramebuffer(G.DRAW_FRAMEBUFFER,z);for(let En=0;En<Ie;En++)Wi?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,pt.__webglTexture,J,We+En):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,pt.__webglTexture,J),Ni?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,an.__webglTexture,Ee,Nt+En):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,an.__webglTexture,Ee),J!==0?G.blitFramebuffer(Be,je,Be+Ne,je+be,Ue,rt,Ue+Ne,rt+be,G.COLOR_BUFFER_BIT,G.NEAREST):Ni?G.copyTexSubImage3D(ke,Ee,Ue,rt,Nt+En,Be,je,Ne,be):G.copyTexSubImage2D(ke,Ee,Ue,rt,Be,je,Ne,be);ve.bindFramebuffer(G.READ_FRAMEBUFFER,null),ve.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else Ni?E.isDataTexture||E.isData3DTexture?G.texSubImage3D(ke,Ee,Ue,rt,Nt,Ne,be,Ie,wt,Tn,Mt.data):B.isCompressedArrayTexture?G.compressedTexSubImage3D(ke,Ee,Ue,rt,Nt,Mt.width,Mt.height,Ie,wt,Mt.data):G.texSubImage3D(ke,Ee,Ue,rt,Nt,Ne,be,Ie,wt,Tn,Mt):E.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,Ee,Ue,rt,Ne,be,wt,Tn,Mt.data):E.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,Ee,Ue,rt,Mt.width,Mt.height,wt,Mt.data):G.texSubImage2D(G.TEXTURE_2D,Ee,Ue,rt,Ne,be,wt,Tn,Mt);ve.pixelStorei(G.UNPACK_ROW_LENGTH,Dn),ve.pixelStorei(G.UNPACK_IMAGE_HEIGHT,_t),ve.pixelStorei(G.UNPACK_SKIP_PIXELS,_s),ve.pixelStorei(G.UNPACK_SKIP_ROWS,An),ve.pixelStorei(G.UNPACK_SKIP_IMAGES,Xr),Ee===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&G.generateMipmap(ke),ve.unbindTexture()},this.initRenderTarget=function(E){Xe.get(E).__webglFramebuffer===void 0&&Ye.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Ye.setTextureCube(E,0):E.isData3DTexture?Ye.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Ye.setTexture2DArray(E,0):Ye.setTexture2D(E,0),ve.unbindTexture()},this.resetState=function(){j=0,W=0,O=null,ve.reset(),Ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ci}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ct._getDrawingBufferColorSpace(e),t.unpackColorSpace=ct._getUnpackColorSpace()}};var kT=new Float64Array(1),R2=new Int32Array(kT.buffer);function Dd(i,e){if(e===ld)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Oa||e===dc){let t=i.getIndex();if(t===null){let r=[],a=i.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===Oa)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function ob(i){let e=new Map,t=new Map,n=i.clone();return cb(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(c){return t.get(c)}),r.bind(r.skeleton,r.bindMatrix)}),n}function cb(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)cb(i.children[n],e.children[n],t)}var Ju=class extends os{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new zd(t)}),this.register(function(t){return new Gd(t)}),this.register(function(t){return new Hd(t)}),this.register(function(t){return new Zd(t)}),this.register(function(t){return new $d(t)}),this.register(function(t){return new Qd(t)}),this.register(function(t){return new Wd(t)}),this.register(function(t){return new qd(t)}),this.register(function(t){return new Xd(t)}),this.register(function(t){return new jd(t)}),this.register(function(t){return new Bd(t)}),this.register(function(t){return new Kd(t)}),this.register(function(t){return new Vd(t)}),this.register(function(t){return new Jd(t)}),this.register(function(t){return new Yd(t)}),this.register(function(t){return new Od(t)}),this.register(function(t){return new Zu(t,dt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Zu(t,dt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new ep(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let l=Gs.extractUrlBase(e);a=Gs.resolveURL(l,this.path)}else a=Gs.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new Ca(this.manager);c.setPriority(this.priority),c.setCache(this.cache),c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,a,function(u){t(u),r.manager.itemEnd(e)},o)}catch(u){o(u)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===db){try{a[dt.KHR_BINARY_GLTF]=new tp(e)}catch(h){s&&s(h);return}r=JSON.parse(a[dt.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new cp(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](l);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[h.name]=h,a[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],f=r.extensionsRequired||[];switch(h){case dt.KHR_MATERIALS_UNLIT:a[h]=new Ud;break;case dt.KHR_DRACO_MESH_COMPRESSION:a[h]=new np(r,this.dracoLoader);break;case dt.KHR_TEXTURE_TRANSFORM:a[h]=new ip;break;case dt.KHR_MESH_QUANTIZATION:a[h]=new sp;break;default:f.indexOf(h)>=0&&o[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}l.setExtensions(a),l.setPlugins(o),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function FT(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function nn(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var dt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Od=class{constructor(e){this.parser=e,this.name=dt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,u=new Fe(16777215);c.color!==void 0&&u.setRGB(c.color[0],c.color[1],c.color[2],Zn);let h=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Dr(u),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Qo(u),l.distance=h;break;case"spot":l=new $o(u),l.distance=h,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),ds(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(c){return n._getNodeRef(t.cache,o,c)})}},Ud=class{constructor(){this.name=dt.KHR_MATERIALS_UNLIT}getMaterialType(){return $n}extendParams(e,t,n){let s=[];e.color=new Fe(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Zn),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,tn))}return Promise.all(s)}},Bd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},zd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Ve(r,r)}return Promise.all(s)}},Gd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},Hd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Vd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},Wd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_SHEEN}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new Fe(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Zn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,tn)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},qd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},Xd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_VOLUME}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Fe().setRGB(r[0],r[1],r[2],Zn),Promise.all(s)}},jd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_IOR}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Kd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Fe().setRGB(r[0],r[1],r[2],Zn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,tn)),Promise.all(s)}},Yd=class{constructor(e){this.parser=e,this.name=dt.EXT_MATERIALS_BUMP}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},Jd=class{constructor(e){this.parser=e,this.name=dt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return nn(this.parser,e,this.name)!==null?gn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},Zd=class{constructor(e){this.parser=e,this.name=dt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},$d=class{constructor(e){this.parser=e,this.name=dt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,a.source,c)}},Qd=class{constructor(e){this.parser=e,this.name=dt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],c=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);l!==null&&(c=l)}return n.loadTextureImage(e,a.source,c)}},Zu=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let c=s.byteOffset||0,l=s.byteLength||0,u=s.count,h=s.byteStride,f=new Uint8Array(o,c,l);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(u,h,f,s.mode,s.filter).then(function(d){return d.buffer}):a.ready.then(function(){let d=new ArrayBuffer(u*h);return a.decodeGltfBuffer(new Uint8Array(d),u,h,f,s.mode,s.filter),d})})}else return null}},ep=class{constructor(e){this.name=dt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==Li.TRIANGLES&&l.mode!==Li.TRIANGLE_STRIP&&l.mode!==Li.TRIANGLE_FAN&&l.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],c={};for(let l in a)o.push(this.parser.getDependency("accessor",a[l]).then(u=>(c[l]=u,c[l])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(l=>{let u=l.pop(),h=u.isGroup?u.children:[u],f=l[0].count,d=[];for(let p of h){let x=new ze,m=new N,g=new _i,_=new N(1,1,1),v=new Ho(p.geometry,p.material,f);for(let S=0;S<f;S++)c.TRANSLATION&&m.fromBufferAttribute(c.TRANSLATION,S),c.ROTATION&&g.fromBufferAttribute(c.ROTATION,S),c.SCALE&&_.fromBufferAttribute(c.SCALE,S),v.setMatrixAt(S,x.compose(m,g,_));let y=null;for(let S in c)if(S==="_COLOR_0"){let w=c[S];v.instanceColor=new Is(w.array,w.itemSize,w.normalized)}else if(S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"){if(y===null){let b=v.geometry;y=new Fn,y.name=b.name;for(let M in b.attributes)y.setAttribute(M,b.attributes[M]);for(let M in b.morphAttributes)y.morphAttributes[M]=b.morphAttributes[M];b.index!==null&&y.setIndex(b.index),y.morphTargetsRelative=b.morphTargetsRelative;for(let M of b.groups)y.addGroup(M.start,M.count,M.materialIndex);b.boundingBox!==null&&(y.boundingBox=b.boundingBox.clone()),b.boundingSphere!==null&&(y.boundingSphere=b.boundingSphere.clone()),y.drawRange.start=b.drawRange.start,y.drawRange.count=b.drawRange.count,y.userData=Object.assign({},b.userData),v.geometry=y}let w=c[S];y.setAttribute(S,new Is(w.array,w.itemSize,w.normalized))}ln.prototype.copy.call(v,p),this.parser.assignFinalMaterial(v),d.push(v)}return u.isGroup?(u.clear(),u.add(...d),u):d[0]}))}},db="glTF",xc=12,lb={JSON:1313821514,BIN:5130562},tp=class{constructor(e){this.name=dt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,xc),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==db)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-xc,r=new DataView(e,xc),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let c=r.getUint32(a,!0);if(a+=4,c===lb.JSON){let l=new Uint8Array(e,xc+a,o);this.content=n.decode(l)}else if(c===lb.BIN){let l=xc+a;this.body=e.slice(l,l+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},np=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=dt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},c={},l={};for(let u in a){let h=ap[u]||u.toLowerCase();o[h]=a[u]}for(let u in e.attributes){let h=ap[u]||u.toLowerCase();if(a[u]!==void 0){let f=n.accessors[e.attributes[u]],d=Va[f.componentType];l[h]=d.name,c[h]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,f){s.decodeDracoFile(u,function(d){for(let p in d.attributes){let x=d.attributes[p],m=c[p];m!==void 0&&(x.normalized=m)}h(d)},o,l,Zn,f)})})}},ip=class{constructor(){this.name=dt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},sp=class{constructor(){this.name=dt.KHR_MESH_QUANTIZATION}},$u=class extends as{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=o*2,l=o*3,u=s-t,h=(n-t)/u,f=h*h,d=f*h,p=e*l,x=p-l,m=-2*d+3*f,g=d-f,_=1-m,v=g-f+h;for(let y=0;y!==o;y++){let S=a[x+y+o],w=a[x+y+c]*u,b=a[p+y+o],M=a[p+y]*u;r[y]=_*S+v*w+m*b+g*M}return r}},OT=new _i,rp=class extends $u{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return OT.fromArray(r).normalize().toArray(r),r}},Li={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Va={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},ub={9728:Wt,9729:cn,9984:ka,9985:nu,9986:rc,9987:li},hb={33071:Ri,33648:pa,10497:es},Nd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},ap={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},or={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},UT={CUBICSPLINE:void 0,LINEAR:Rr,STEP:Er},kd={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function BT(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Ir({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ei})),i.DefaultMaterial}function Br(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function ds(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function zT(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,u=e.length;l<u;l++){let h=e[l];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],c=[];for(let l=0,u=e.length;l<u;l++){let h=e[l];if(n){let f=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;a.push(f)}if(s){let f=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;o.push(f)}if(r){let f=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;c.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c)]).then(function(l){let u=l[0],h=l[1],f=l[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=f),i.morphTargetsRelative=!0,i})}function GT(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function HT(i){let e,t=i.extensions&&i.extensions[dt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Fd(t.attributes):e=i.indices+":"+Fd(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Fd(i.targets[n]);return e}function Fd(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function op(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function VT(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var WT=new ze,cp=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new FT,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let c=o.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?(this.textureLoader=new zs(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new ec(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ca(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return Br(r,o,s),ds(o,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(o)})).then(function(){for(let c of o.scenes)c.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,c=a.length;o<c;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let c=this.associations.get(a);c!=null&&this.associations.set(o,c);for(let[l,u]of a.children.entries())r(u,o.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[dt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load(Gs.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=Nd[s.type],o=Va[s.componentType],c=s.normalized===!0,l=new o(s.count*a);return Promise.resolve(new jt(l,a,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],c=Nd[s.type],l=Va[s.componentType],u=l.BYTES_PER_ELEMENT,h=u*c,f=s.byteOffset||0,d=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,p=s.normalized===!0,x,m;if(d&&d!==h){let g=Math.floor(f/d),_="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,v=t.cache.get(_);v||(x=new l(o,g*d,s.count*d/u),v=new Ma(x,d/u),t.cache.add(_,v)),m=new wa(v,c,f%d/u,p)}else o===null?x=new l(s.count*c):x=new l(o,f,s.count*c),m=new jt(x,c,p);if(s.sparse!==void 0){let g=Nd.SCALAR,_=Va[s.sparse.indices.componentType],v=s.sparse.indices.byteOffset||0,y=s.sparse.values.byteOffset||0,S=new _(a[1],v,s.sparse.count*g),w=new l(a[2],y,s.sparse.count*c);o!==null&&(m=new jt(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let b=0,M=S.length;b<M;b++){let R=S[b];if(m.setX(R,w[b*c]),c>=2&&m.setY(R,w[b*c+1]),c>=3&&m.setZ(R,w[b*c+2]),c>=4&&m.setW(R,w[b*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=p}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let c=n.manager.getHandler(a.uri);c!==null&&(o=c)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],c=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=a.name||o.name||"",u.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(u.name=o.uri);let f=(r.samplers||{})[a.sampler]||{};return u.magFilter=ub[f.magFilter]||cn,u.minFilter=ub[f.minFilter]||li,u.wrapS=hb[f.wrapS]||es,u.wrapT=hb[f.wrapT]||es,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==Wt&&u.minFilter!==cn,s.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let a=s.images[e],o=self.URL||self.webkitURL,c=a.uri||"",l=!1,u;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)u=n.getDependency("bufferView",a.bufferView).then(function(f){return new Promise(function(d,p){t.parse(f,d,p)})});else{if(a.bufferView!==void 0)c=n.getDependency("bufferView",a.bufferView).then(function(f){l=!0;let d=new Blob([f],{type:a.mimeType});return c=o.createObjectURL(d),c});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");u=Promise.resolve(c).then(function(f){return new Promise(function(d,p){let x=d;t.isImageBitmapLoader===!0&&(x=function(m){let g=new vn(m);g.needsUpdate=!0,d(g)}),t.load(Gs.resolveURL(f,r.path),x,void 0,p)})})}let h=u.then(function(f){return l===!0&&o.revokeObjectURL(c),ds(f,a),f.userData.mimeType=a.mimeType||VT(a.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),f});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[dt.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[dt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let c=r.associations.get(a);a=r.extensions[dt.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,c)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Ea,oi.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(o,c)),n=c}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,c=this.cache.get(o);c||(c=new Aa,oi.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(o,c)),n=c}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let c=this.cache.get(o);c||(c=n.clone(),r&&(c.vertexColors=!0),a&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(o,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Ir}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},c=r.extensions||{},l=[];if(c[dt.KHR_MATERIALS_UNLIT]){let h=s[dt.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),l.push(h.extendParams(o,r,t))}else{let h=r.pbrMetallicRoughness||{};if(o.color=new Fe(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){let f=h.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],Zn),o.opacity=f[3]}h.baseColorTexture!==void 0&&l.push(t.assignTexture(o,"map",h.baseColorTexture,tn)),o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Wn);let u=r.alphaMode||kd.OPAQUE;if(u===kd.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,u===kd.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==$n&&(l.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new Ve(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;o.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&a!==$n&&(l.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==$n){let h=r.emissiveFactor;o.emissive=new Fe().setRGB(h[0],h[1],h[2],Zn)}return r.emissiveTexture!==void 0&&a!==$n&&l.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,tn)),Promise.all(l).then(function(){let h=new a(o);return r.name&&(h.name=r.name),ds(h,r),t.associations.set(h,{materials:e}),r.extensions&&Br(s,h,r),h})}createUniqueName(e){let t=Bt.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let n=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,n),t+"_"+n}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[dt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(c){return fb(c,o,t)})}let a=[];for(let o=0,c=e.length;o<c;o++){let l=e[o],u=HT(l),h=s[u];if(h)a.push(h.promise);else{let f;l.extensions&&l.extensions[dt.KHR_DRACO_MESH_COMPRESSION]?f=r(l):f=fb(new Fn,l,t),l.mode===Li.TRIANGLE_STRIP?f=f.then(d=>Dd(d,dc)):l.mode===Li.TRIANGLE_FAN&&(f=f.then(d=>Dd(d,Oa))),s[u]={primitive:l,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let c=0,l=a.length;c<l;c++){let u=a[c].material===void 0?BT(this.cache):this.getDependency("material",a[c].material);o.push(u)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(c){let l=c.slice(0,c.length-1),u=c[c.length-1],h=[];for(let d=0,p=u.length;d<p;d++){let x=u[d],m=a[d],g,_=l[d];if(m.mode===Li.TRIANGLES||m.mode===Li.TRIANGLE_STRIP||m.mode===Li.TRIANGLE_FAN||m.mode===void 0){let v=r.isSkinnedMesh===!0,y=x.hasAttribute("skinIndex")&&x.hasAttribute("skinWeight");v&&y===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=v&&y?new zo(x,_):new It(x,_),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(m.mode===Li.LINES)g=new tr(x,_);else if(m.mode===Li.LINE_STRIP)g=new ss(x,_);else if(m.mode===Li.LINE_LOOP)g=new nr(x,_);else if(m.mode===Li.POINTS)g=new ir(x,_);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(g.geometry.morphAttributes).length>0&&GT(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),ds(g,r),m.extensions&&Br(s,g,m),t.assignFinalMaterial(g),h.push(g)}for(let d=0,p=h.length;d<p;d++)t.associations.set(h[d],{meshes:e,primitives:d});if(h.length===1)return r.extensions&&Br(s,h[0],r),h[0];let f=new ri;r.extensions&&Br(s,f,r),t.associations.set(f,{meshes:e});for(let d=0,p=h.length;d<p;d++)f.add(h[d]);return f})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new yn(Hu.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Lr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),ds(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],c=[];for(let l=0,u=a.length;l<u;l++){let h=a[l];if(h){o.push(h);let f=new ze;r!==null&&f.fromArray(r.array,l*16),c.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Go(o,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],c=[],l=[],u=[];for(let h=0,f=s.channels.length;h<f;h++){let d=s.channels[h],p=s.samplers[d.sampler],x=d.target,m=x.node,g=s.parameters!==void 0?s.parameters[p.input]:p.input,_=s.parameters!==void 0?s.parameters[p.output]:p.output;x.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",g)),c.push(this.getDependency("accessor",_)),l.push(p),u.push(x))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(c),Promise.all(l),Promise.all(u)]).then(function(h){let f=h[0],d=h[1],p=h[2],x=h[3],m=h[4],g=[];for(let v=0,y=f.length;v<y;v++){let S=f[v],w=d[v],b=p[v],M=x[v],R=m[v];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();let T=n._createAnimationTracks(S,w,b,M,R);if(T)for(let P=0;P<T.length;P++)g.push(T[P])}let _=new Jo(r,void 0,g);return ds(_,s),_})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let c=0,l=s.weights.length;c<l;c++)o.morphTargetInfluences[c]=s.weights[c]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let l=0,u=o.length;l<u;l++)a.push(n.getDependency("node",o[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),c]).then(function(l){let u=l[0],h=l[1],f=l[2];f!==null&&u.traverse(function(d){d.isSkinnedMesh&&d.bind(f,WT)});for(let d=0,p=h.length;d<p;d++)u.add(h[d]);if(u.userData.pivot!==void 0&&h.length>0){let d=u.userData.pivot,p=h[0];u.pivot=new N().fromArray(d),u.position.x-=d[0],u.position.y-=d[1],u.position.z-=d[2],p.position.set(0,0,0),delete u.userData.pivot}return u})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&o.push(c),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let u;if(r.isBone===!0?u=new Ta:l.length>1?u=new ri:l.length===1?u=l[0]:u=new ln,u!==l[0])for(let h=0,f=l.length;h<f;h++)u.add(l[h]);if(r.name&&(u.userData.name=r.name,u.name=a),ds(u,r),r.extensions&&Br(n,u,r),r.matrix!==void 0){let h=new ze;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!s.associations.has(u))s.associations.set(u,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let h=s.associations.get(u);s.associations.set(u,{...h})}return s.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new ri;n.name&&(r.name=s.createUniqueName(n.name)),ds(r,n),n.extensions&&Br(t,r,n);let a=n.nodes||[],o=[];for(let c=0,l=a.length;c<l;c++)o.push(s.getDependency("node",a[c]));return Promise.all(o).then(function(c){for(let u=0,h=c.length;u<h;u++){let f=c[u];f.parent!==null?r.add(ob(f)):r.add(f)}let l=u=>{let h=new Map;for(let[f,d]of s.associations)(f instanceof oi||f instanceof vn)&&h.set(f,d);return u.traverse(f=>{let d=s.associations.get(f);d!=null&&h.set(f,d)}),h};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,c=[];function l(d){d.morphTargetInfluences&&c.push(d.name?d.name:d.uuid)}or[r.path]===or.weights?(l(e),e.isGroup&&e.children.forEach(l)):c.push(o);let u;switch(or[r.path]){case or.weights:u=Os;break;case or.rotation:u=Us;break;case or.translation:case or.scale:u=sr;break;default:n.itemSize===1?u=Os:u=sr;break}let h=s.interpolation!==void 0?UT[s.interpolation]:Rr,f=this._getArrayFromAccessor(n);for(let d=0,p=c.length;d<p;d++){let x=new u(c[d]+"."+or[r.path],t.array,f,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(x),a.push(x)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=op(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Us?rp:$u;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function qT(i,e,t){let n=e.attributes,s=new vt;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],c=o.min,l=o.max;if(c!==void 0&&l!==void 0){if(s.set(new N(c[0],c[1],c[2]),new N(l[0],l[1],l[2])),o.normalized){let u=op(Va[o.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new N,c=new N;for(let l=0,u=r.length;l<u;l++){let h=r[l];if(h.POSITION!==void 0){let f=t.json.accessors[h.POSITION],d=f.min,p=f.max;if(d!==void 0&&p!==void 0){if(c.setX(Math.max(Math.abs(d[0]),Math.abs(p[0]))),c.setY(Math.max(Math.abs(d[1]),Math.abs(p[1]))),c.setZ(Math.max(Math.abs(d[2]),Math.abs(p[2]))),f.normalized){let x=op(Va[f.componentType]);c.multiplyScalar(x)}o.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new mn;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function fb(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(c){i.setAttribute(o,c)})}for(let a in n){let o=ap[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return ct.workingColorSpace!==Zn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ct.workingColorSpace}" not supported.`),ds(i,e),qT(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?zT(i,e.targets,t):i})}var pb=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(i),r,a=WebAssembly.instantiate(s,{}).then(function(g){r=g.instance,r.exports.__wasm_call_ctors()});function o(g){for(var _=new Uint8Array(g.length),v=0;v<g.length;++v){var y=g.charCodeAt(v);_[v]=y>96?y-97:y>64?y-39:y+4}for(var S=0,v=0;v<g.length;++v)_[S++]=_[v]<60?n[_[v]]:(_[v]-60)*64+_[++v];return _.buffer.slice(0,S)}function c(g,_,v,y,S,w,b){var M=g.exports.sbrk,R=y+3&-4,T=M(R*S),P=M(w.length),L=new Uint8Array(g.exports.memory.buffer);L.set(w,P);var D=_(T,y,S,P,w.length);if(D==0&&b&&b(T,R,S),v.set(L.subarray(T,T+y*S)),M(T-M(0)),D!=0)throw new Error("Malformed buffer data: "+D)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},u={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},h=[],f=0;function d(g){var _={object:new Worker(g),pending:0,requests:{}};return _.object.onmessage=function(v){var y=v.data;_.pending-=y.count,_.requests[y.id][y.action](y.value),delete _.requests[y.id]},_}function p(g){for(var _="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+m.name+";"+c.toString()+m.toString(),v=new Blob([_],{type:"text/javascript"}),y=URL.createObjectURL(v),S=h.length;S<g;++S)h[S]=d(y);for(var S=g;S<h.length;++S)h[S].object.postMessage({});h.length=g,URL.revokeObjectURL(y)}function x(g,_,v,y,S){for(var w=h[0],b=1;b<h.length;++b)h[b].pending<w.pending&&(w=h[b]);return new Promise(function(M,R){var T=new Uint8Array(v),P=++f;w.pending+=g,w.requests[P]={resolve:M,reject:R},w.object.postMessage({id:P,count:g,size:_,source:T,mode:y,filter:S},[T.buffer])})}function m(g){var _=g.data;self.ready.then(function(v){if(!_.id)return self.close();try{var y=new Uint8Array(_.count*_.size);c(v,v.exports[_.mode],y,_.count,_.size,_.source,v.exports[_.filter]),self.postMessage({id:_.id,count:_.count,action:"resolve",value:y},[y.buffer])}catch(S){self.postMessage({id:_.id,count:_.count,action:"reject",value:S})}})}return{ready:a,supported:!0,useWorkers:function(g){p(g)},decodeVertexBuffer:function(g,_,v,y,S){c(r,r.exports.meshopt_decodeVertexBuffer,g,_,v,y,r.exports[l[S]])},decodeIndexBuffer:function(g,_,v,y){c(r,r.exports.meshopt_decodeIndexBuffer,g,_,v,y)},decodeIndexSequence:function(g,_,v,y){c(r,r.exports.meshopt_decodeIndexSequence,g,_,v,y)},decodeGltfBuffer:function(g,_,v,y,S,w){c(r,r.exports[u[S]],g,_,v,y,r.exports[l[w]])},decodeGltfBufferAsync:function(g,_,v,y,S){return h.length>0?x(g,_,v,u[y],l[S]):a.then(function(){var w=new Uint8Array(g*_);return c(r,r.exports[u[y]],w,g,_,v,r.exports[l[S]]),w})}}})();var In=-Math.PI/2,Ln=Math.PI/2,$e=Math.PI,Y=(i=0,e=1,t=0,n=0,s=0)=>({yaw:i,pitch:s,zoom:e,x:t,y:n}),Me=(i,e,t,n,s,r,a,o)=>({id:i,name:e,panel:t,x:n,y:s,w:r,h:a,camera:o}),XT=[["front","Front",Y(0)],["back","Back",Y($e)],["left","Left",Y(In)],["right","Right",Y(Ln)],["front-left","Front left",Y(-.65,1,0,0,.06)],["front-right","Front right",Y(.65,1,0,0,.06)],["back-left","Back left",Y($e+.65,1,0,0,.06)],["back-right","Back right",Y($e-.65,1,0,0,.06)],["angle","Perspective",Y(-.62,1.02,0,0,.2)],["low","Hero, low angle",Y(-.35,1.05,0,0,-.2)],["above","From above",Y(-.3,1,0,0,.42)],["detail","Chest detail",Y(-.25,3.2,.03,.1,.05)],["detail-back","Back detail",Y($e-.25,3.2,-.03,.12,.05)]],cr=(i,e={})=>[...XT.slice(0,-2).map(t=>e[t[0]]?[t[0],t[1],e[t[0]]]:t),...i],Wa={frontL:"Left leg, front",frontR:"Right leg, front",backL:"Left leg, back",backR:"Right leg, back"},mb={pocketL:"Left back pocket",pocketR:"Right back pocket"},Qu=(i,e,t)=>Object.fromEntries(Object.entries(Wa).map(([n,s])=>[n,{name:s,area:{...i,x:n==="frontL"||n==="backR"?i.x:-i.x},view:Y(n.startsWith("back")?$e:0,e,n==="frontL"||n==="backR"?.09:-.09,t)}])),gb=i=>({pocketL:{name:"Left back pocket",area:{x:0,y:0,w:11.5,h:11},view:Y($e,3,-.09,i)},pocketR:{name:"Right back pocket",area:{x:0,y:0,w:11.5,h:11},view:Y($e,3,.09,i)}}),Vs={tee:{id:"tee",name:"Oversized T-shirt",type:"T-shirt",fit:"Oversized",gender:"Unisex",view:"Front, back and sleeves",version:1,about:"Boxy body, dropped shoulders and a thick ribbed collar.",size:"Shown in size L: 76 cm long",model:"mockup-tee.glb",normal:"mockup-tee-normal.webp",fabric:"heavy",height:.76,width:.83,parts:{front:"Front",back:"Back",sleeveL:"Left sleeve",sleeveR:"Right sleeve",collar:"Collar"},ribs:["collar"],panels:{front:{name:"Front",area:{x:0,y:-3,w:38,h:50},view:Y(0)},back:{name:"Back",area:{x:0,y:2,w:38,h:56},view:Y($e)},sleeveL:{name:"Left sleeve",area:{x:-1.8,y:0,w:16,h:20},view:Y(In,1.9,0,.1)},sleeveR:{name:"Right sleeve",area:{x:1.8,y:0,w:16,h:20},view:Y(Ln,1.9,0,.1)}},places:[Me("full-front","Full front","front",0,0,34,42,Y(0,1.15)),Me("center-chest","Center chest","front",0,11,28,18,Y(0,1.6,0,.1)),Me("oversized-front","Oversized front","front",0,-3,38,50,Y(0,1.1)),Me("left-chest","Left chest","front",11,13,9,9,Y(-.12,2.2,.08,.13)),Me("right-chest","Right chest","front",-11,13,9,9,Y(.12,2.2,-.08,.13)),Me("small-center","Small center","front",0,17,8,5,Y(0,2.2,0,.15)),Me("hem-front","Bottom hem","front",11,-30,8,6,Y(-.12,2.2,.08,-.24)),Me("full-back","Full back","back",0,3,36,46,Y($e,1.15)),Me("upper-back","Upper back","back",0,20,30,14,Y($e,1.6,0,.15)),Me("nape","Below the collar","back",0,30,8,4,Y($e,2.6,0,.27)),Me("oversized-back","Oversized back","back",0,2,38,56,Y($e,1.08)),Me("lower-back","Lower back","back",0,-26,26,10,Y($e,1.6,0,-.2)),Me("left-sleeve","Left sleeve","sleeveL",-1.8,1,9,9,Y(In,2.2,0,.12)),Me("right-sleeve","Right sleeve","sleeveR",1.8,1,9,9,Y(Ln,2.2,0,.12)),Me("left-cuff","Left sleeve hem","sleeveL",-1.8,-8,10,3,Y(In,2.4,0,.06)),Me("right-cuff","Right sleeve hem","sleeveR",1.8,-8,10,3,Y(Ln,2.4,0,.06))]},hoodie:{id:"hoodie",name:"Heavyweight hoodie",type:"Hoodie",fit:"Relaxed",gender:"Unisex",view:"Front, back, sleeves, hood and pocket",version:1,about:"Thick pullover with a double hood, front pocket and drawstrings.",size:"Shown in size L: 70 cm long",model:"mockup-hoodie.glb",normal:null,fabric:"fleece",height:1,width:1.04,parts:{front:"Front",back:"Back",sleeveL:"Left sleeve",sleeveR:"Right sleeve",hood:"Hood",pocket:"Pocket",cuffs:"Cuffs",waistband:"Waistband",cords:"Drawstrings"},ribs:["cuffs","waistband"],panels:{front:{name:"Front",area:{x:0,y:5,w:38,h:31},view:Y(0)},back:{name:"Back",area:{x:0,y:1,w:40,h:54},view:Y($e)},sleeveL:{name:"Left sleeve",area:{x:0,y:0,w:15,h:46},view:Y(In,1.4)},sleeveR:{name:"Right sleeve",area:{x:0,y:0,w:15,h:46},view:Y(Ln,1.4)},hoodL:{name:"Hood, left side",area:{x:-1,y:1,w:15,h:17},view:Y(In,2.4,0,.35)},hoodR:{name:"Hood, right side",area:{x:1,y:1,w:15,h:17},view:Y(Ln,2.4,0,.35)},pocket:{name:"Pocket",area:{x:0,y:0,w:22,h:17},view:Y(0,2.2,0,-.32)}},places:[Me("center-chest","Center chest","front",0,7,30,20,Y(0,1.6,0,.03)),Me("full-front","Full front","front",0,5,34,31,Y(0,1.45)),Me("left-chest","Left chest","front",12,12,9,9,Y(-.12,2.4,.1,.1)),Me("right-chest","Right chest","front",-12,12,9,9,Y(.12,2.4,-.1,.1)),Me("full-back","Full back","back",0,1,38,50,Y($e,1.2,0,-.05)),Me("upper-back","Upper back","back",0,18,32,14,Y($e,1.7,0,.12)),Me("oversized-back","Oversized back","back",0,1,40,54,Y($e,1.15,0,-.05)),Me("lower-back","Lower back","back",0,-24,28,10,Y($e,1.7,0,-.3)),Me("left-sleeve","Left sleeve","sleeveL",0,10,10,10,Y(In,2,0,.06)),Me("right-sleeve","Right sleeve","sleeveR",0,10,10,10,Y(Ln,2,0,.06)),Me("left-sleeve-long","Down the left sleeve","sleeveL",0,-2,9,44,Y(In,1.4,0,-.05)),Me("right-sleeve-long","Down the right sleeve","sleeveR",0,-2,9,44,Y(Ln,1.4,0,-.05)),Me("hood-left","Hood, left side","hoodL",-1,1,11,11,Y(In,2.6,0,.34)),Me("hood-right","Hood, right side","hoodR",1,1,11,11,Y(Ln,2.6,0,.34)),Me("pocket","Pocket","pocket",0,0,18,11,Y(0,2.4,0,-.3))]},cap:{id:"cap",name:"Structured cap",type:"Headwear",fit:"Structured",gender:"Unisex",view:"Front, both sides, back and brim",version:1,about:"Firm front panels, a curved brim with tonal stitching and an adjustable strap.",size:"Shown in one size: 58 cm around",model:"mockup-cap.glb",normal:null,fabric:"twill",height:.2,width:.22,floor:-.06,deep:.3,cloths:{stitch:"cotton",band:"cotton",strap:"twill"},parts:{front:"Front",sideL:"Left side",sideR:"Right side",back:"Back",brim:"Brim",underbrim:"Under the brim",button:"Button and air holes",strap:"Strap",band:"Sweatband",stitch:"Stitching"},ribs:[],sides:{front:"front",back:"back",left:"sideL",right:"sideR"},panels:{front:{name:"Front",area:{x:0,y:-1,w:13,h:7.8},view:Y(0,1.3,0,.01,.05)},back:{name:"Back",area:{x:0,y:-2.7,w:13,h:3.6},view:Y($e,1.3,0,.01,.08)},sideL:{name:"Left side",area:{x:0,y:-1.6,w:8,h:7},view:Y(In,1.3,0,.01,.05)},sideR:{name:"Right side",area:{x:0,y:-1.6,w:8,h:7},view:Y(Ln,1.3,0,.01,.05)},brim:{name:"Brim",area:{x:0,y:-.2,w:13,h:5.4},view:Y(0,1.3,0,-.15,.95)}},places:[Me("front","Front","front",0,-1,11,6.4,Y(0,1.7,0,.01,.05)),Me("front-large","Large front","front",0,-1,13,7.8,Y(0,1.5,0,.01,.05)),Me("front-small","Small front","front",0,-1.8,6,3.5,Y(0,2,0,0,.05)),Me("left-side","Left side","sideL",0,-2,6.5,4.5,Y(In,1.8,0,0,.05)),Me("right-side","Right side","sideR",0,-2,6.5,4.5,Y(Ln,1.8,0,0,.05)),Me("back","Back","back",0,-2.7,10,2.8,Y($e,1.8,0,.01,.08)),Me("brim","Brim","brim",0,-.2,9,3.6,Y(0,1.7,0,-.17,.95))],cameras:cr([["detail","Front detail",Y(-.35,2.6,0,.01,.08)],["detail-back","Strap detail",Y($e-.3,2.6,0,-.03,.05)]],{front:Y(0,1,0,0,.08),back:Y($e,1,0,0,.08),left:Y(In,1,0,0,.04),right:Y(Ln,1,0,0,.04),angle:Y(-.62,1.02,0,0,.26),above:Y(-.3,1,0,0,.75),low:Y(-.45,1.05,0,0,-.12)})},dadcap:{id:"dadcap",name:"Washed vintage cap",type:"Headwear",fit:"Low and soft",gender:"Unisex",view:"Front, both sides, back and brim",version:1,about:"Soft, unlined cotton that is lighter along its seams, with folded seams and a well curved brim.",size:"Shown in one size: 58 cm around",model:"mockup-dadcap.glb",normal:null,fabric:"twill",height:.2,width:.22,floor:-.06,deep:.3,cloths:{stitch:"cotton",band:"cotton",strap:"twill"},parts:{front:"Front",sideL:"Left side",sideR:"Right side",back:"Back",brim:"Brim",underbrim:"Under the brim",button:"Button and air holes",strap:"Strap",band:"Sweatband",stitch:"Stitching"},ribs:[],sides:{front:"front",back:"back",left:"sideL",right:"sideR"},panels:{front:{name:"Front",area:{x:0,y:-1,w:13,h:7.8},view:Y(0,1.3,0,.01,.05)},back:{name:"Back",area:{x:0,y:-2.7,w:13,h:3.6},view:Y($e,1.3,0,.01,.08)},sideL:{name:"Left side",area:{x:0,y:-1.6,w:8,h:7},view:Y(In,1.3,0,.01,.05)},sideR:{name:"Right side",area:{x:0,y:-1.6,w:8,h:7},view:Y(Ln,1.3,0,.01,.05)},brim:{name:"Brim",area:{x:0,y:-.2,w:13,h:5.4},view:Y(0,1.3,0,-.15,.95)}},places:[Me("front","Front","front",0,-1,11,6.4,Y(0,1.7,0,.01,.05)),Me("front-large","Large front","front",0,-1,13,7.8,Y(0,1.5,0,.01,.05)),Me("front-small","Small front","front",0,-1.8,6,3.5,Y(0,2,0,0,.05)),Me("left-side","Left side","sideL",0,-2,6.5,4.5,Y(In,1.8,0,0,.05)),Me("right-side","Right side","sideR",0,-2,6.5,4.5,Y(Ln,1.8,0,0,.05)),Me("back","Back","back",0,-2.7,10,2.8,Y($e,1.8,0,.01,.08)),Me("brim","Brim","brim",0,-.2,9,3.6,Y(0,1.7,0,-.17,.95))],cameras:cr([["detail","Front detail",Y(-.35,2.6,0,.01,.08)],["detail-back","Strap detail",Y($e-.3,2.6,0,-.03,.05)]],{front:Y(0,1,0,0,.08),back:Y($e,1,0,0,.08),left:Y(In,1,0,0,.04),right:Y(Ln,1,0,0,.04),angle:Y(-.62,1.02,0,0,.26),above:Y(-.3,1,0,0,.75),low:Y(-.45,1.05,0,0,-.12)})},tote:{id:"tote",name:"Canvas tote bag",type:"Bag",fit:"Classic",gender:"Unisex",view:"Front and back",version:1,about:"Heavy canvas with a stitched hem and two long webbing handles.",size:"Shown at 38 cm wide and 42 cm tall",model:"mockup-tote.glb",normal:null,fabric:"canvas",height:.72,width:.4,cloths:{stitch:"cotton"},parts:{front:"Front",back:"Back",handles:"Handles",stitch:"Stitching"},ribs:[],sides:{front:"front",back:"back"},panels:{front:{name:"Front",area:{x:0,y:-1.5,w:32,h:34},view:Y(0,1.3,0,-.12)},back:{name:"Back",area:{x:0,y:-1.5,w:32,h:34},view:Y($e,1.3,0,-.12)}},places:[Me("full-front","Full front","front",0,-1.5,26,29,Y(0,1.45,0,-.14)),Me("large-front","Large front","front",0,-1.5,32,34,Y(0,1.35,0,-.14)),Me("center-front","Center","front",0,0,16,16,Y(0,1.9,0,-.13)),Me("small-front","Small logo","front",0,10,9,6,Y(0,2.4,0,-.05)),Me("corner-front","Bottom corner","front",11,-15,8,6,Y(-.15,2.6,.09,-.26)),Me("full-back","Full back","back",0,-1.5,26,29,Y($e,1.45,0,-.14)),Me("large-back","Large back","back",0,-1.5,32,34,Y($e,1.35,0,-.14)),Me("small-back","Small logo on the back","back",0,10,9,6,Y($e,2.4,0,-.05))],cameras:cr([["detail","Front detail",Y(-.25,3,.03,-.12,.05)],["handles","Handle detail",Y(-.35,3,.05,.07,.12)],["detail-back","Back detail",Y($e-.25,3,-.03,-.12,.05)]])},jeans:{id:"jeans",name:"Straight jeans",type:"Bottoms",fit:"Relaxed",gender:"Unisex",view:"Front, back and back pockets",version:1,about:"Heavy denim with double stitching, rivets and two printable back pockets.",size:"Shown in waist 32, length 32",model:"mockup-jeans.glb",normal:null,fabric:"denim",height:1.05,width:.42,cloths:{stitch:"cotton",metal:"metal"},parts:{...Wa,...mb,waistband:"Waistband and loops",stitch:"Stitching",metal:"Button and rivets"},ribs:[],sides:{front:"frontL",back:"backL"},panels:{...Qu({x:0,y:-8,w:19,h:78},1.05,0),...gb(.3)},places:[...[["L",1],["R",-1]].flatMap(([i,e])=>{let t=i==="L"?"Left":"Right";return[Me("thigh-"+i,t+" thigh","front"+i,0,20,13,14,Y(0,2.4,.1*e,.26)),Me("knee-"+i,t+" knee","front"+i,0,-4,13,13,Y(0,2.4,.11*e,0)),Me("lower-leg-"+i,t+" lower leg","front"+i,0,-33,12,16,Y(0,2.2,.11*e,-.3)),Me("leg-"+i,t+" leg, full length","front"+i,0,-6,15,70,Y(0,1.15,.05*e)),Me("back-pocket-"+i,t+" back pocket","pocket"+i,0,.3,9,8,Y($e,3.2,-.08*e,.3)),Me("back-thigh-"+i,t+" thigh, back","back"+i,0,8,13,14,Y($e,2.4,-.1*e,.12)),Me("back-leg-"+i,t+" leg, back","back"+i,0,-14,14,54,Y($e,1.3,-.05*e,-.1))]})],cameras:cr([["detail","Pocket detail",Y(-.35,3.2,.06,.38,.05)],["detail-back","Back pockets",Y($e-.2,2.6,0,.33,.05)]])},shorts:{id:"shorts",name:"Mesh shorts",type:"Bottoms",fit:"Loose",gender:"Unisex",view:"Front and back of both legs",version:1,about:"Wide sports shorts with an elastic waistband and a drawstring.",size:"Shown in size L: 54 cm long",model:"mockup-shorts.glb",normal:null,fabric:"mesh",height:.56,width:.56,cloths:{stitch:"cotton",metal:"metal",cords:"cotton",waistband:"polyester"},parts:{...Wa,waistband:"Waistband",cords:"Drawstring",stitch:"Stitching",metal:"Eyelets and cord ends"},ribs:[],sides:{front:"frontL",back:"backL"},panels:Qu({x:0,y:-3,w:27,h:36},1.35,0),places:[...[["L",1],["R",-1]].flatMap(([i,e])=>{let t=i==="L"?"Left":"Right";return[Me("leg-"+i,t+" leg","front"+i,0,-8,18,18,Y(0,1.8,.12*e,-.08)),Me("leg-large-"+i,t+" leg, large","front"+i,0,-3,27,36,Y(0,1.35,.08*e)),Me("leg-small-"+i,t+" leg, small logo","front"+i,4*e,-15,8,6,Y(0,2.6,.17*e,-.15)),Me("back-leg-"+i,t+" leg, back","back"+i,0,-8,18,18,Y($e,1.8,-.12*e,-.08)),Me("back-large-"+i,t+" leg, back, large","back"+i,0,-3,27,36,Y($e,1.35,-.08*e))]})],cameras:cr([["detail","Drawstring detail",Y(-.25,2.8,0,.15,.05)],["detail-back","Back detail",Y($e-.25,2.6,-.03,.1,.05)]])},jorts:{id:"jorts",name:"Denim shorts",type:"Bottoms",fit:"Relaxed",gender:"Unisex",view:"Front, back and back pockets",version:1,about:"Cut-off denim with a frayed edge, double stitching and two printable back pockets.",size:"Shown in waist 32: 45 cm long",model:"mockup-jorts.glb",normal:null,fabric:"denim",height:.5,width:.46,cloths:{stitch:"cotton",metal:"metal"},parts:{...Wa,...mb,waistband:"Waistband and loops",stitch:"Stitching",metal:"Button and rivets",fray:"Loose threads"},ribs:[],sides:{front:"frontL",back:"backL"},panels:{...Qu({x:0,y:-4,w:21,h:24},1.4,0),...gb(.05)},places:[...[["L",1],["R",-1]].flatMap(([i,e])=>{let t=i==="L"?"Left":"Right";return[Me("leg-"+i,t+" leg","front"+i,0,-6,16,15,Y(0,1.9,.09*e,-.06)),Me("hem-"+i,t+" hem","front"+i,0,-13,14,6,Y(0,2.4,.1*e,-.14)),Me("back-pocket-"+i,t+" back pocket","pocket"+i,0,.3,9,8,Y($e,2.4,-.08*e,.03)),Me("back-leg-"+i,t+" leg, back","back"+i,0,-13,15,6,Y($e,2.4,-.1*e,-.14))]})],cameras:cr([["detail","Pocket detail",Y(-.35,2.4,.05,.12,.05)],["detail-back","Back pockets",Y($e-.2,1.7,0,.06,.05)]])},trackjacket:{id:"trackjacket",name:"Nylon track jacket",type:"Jacket",fit:"Boxy",gender:"Unisex",view:"Front, back and sleeves",version:1,about:"Light nylon with a stand collar, full zipper, side panels, piping and elastic edges.",size:"Shown in size L: 66 cm long",model:"mockup-trackjacket.glb",normal:null,fabric:"shell",height:.8,width:1.06,cloths:{stitch:"cotton",metal:"metal",zip:"polyester"},parts:{front:"Front",back:"Back",sleeveL:"Left sleeve",sleeveR:"Right sleeve",accent:"Side panels",piping:"Piping",collar:"Collar",waistband:"Hem band",cuffs:"Cuffs",zip:"Zipper",stitch:"Stitching",metal:"Zipper puller"},ribs:[],panels:{front:{name:"Front",area:{x:0,y:-3,w:30,h:42},view:Y(0)},back:{name:"Back",area:{x:0,y:1,w:34,h:48},view:Y($e)},sleeveL:{name:"Left sleeve",area:{x:0,y:3,w:15,h:36},view:Y(In,1.4)},sleeveR:{name:"Right sleeve",area:{x:0,y:3,w:15,h:36},view:Y(Ln,1.4)}},places:[Me("center-chest","Across the chest","front",0,7,29,17,Y(0,1.6,0,.06)),Me("full-front","Full front","front",0,-3,29,40,Y(0,1.2)),Me("left-chest","Left chest","front",10.5,14,8,8,Y(-.12,2.4,.08,.13)),Me("right-chest","Right chest","front",-10.5,14,8,8,Y(.12,2.4,-.08,.13)),Me("full-back","Full back","back",0,1,33,42,Y($e,1.2)),Me("upper-back","Upper back","back",0,15,32,13,Y($e,1.7,0,.12)),Me("lower-back","Lower back","back",0,-18,28,9,Y($e,1.7,0,-.2)),Me("left-sleeve","Left sleeve","sleeveL",0,12,10,10,Y(In,2,0,.08)),Me("right-sleeve","Right sleeve","sleeveR",0,12,10,10,Y(Ln,2,0,.08)),Me("left-sleeve-long","Down the left sleeve","sleeveL",0,3,8,34,Y(In,1.4)),Me("right-sleeve-long","Down the right sleeve","sleeveR",0,3,8,34,Y(Ln,1.4))]},trackpants:{id:"trackpants",name:"Nylon track pants",type:"Bottoms",fit:"Wide",gender:"Unisex",view:"Front and back of both legs",version:1,about:"Light nylon with side panels, piping, and elastic at the waist and ankles.",size:"Shown in size L: 101 cm long",model:"mockup-trackpants.glb",normal:null,fabric:"shell",height:1.01,width:.46,cloths:{stitch:"cotton",metal:"metal",cords:"cotton"},parts:{...Wa,accent:"Side panels",piping:"Piping",waistband:"Waistband",cuffs:"Ankle cuffs",cords:"Drawstring",stitch:"Stitching",metal:"Eyelets and cord ends"},ribs:[],sides:{front:"frontL",back:"backL"},panels:Qu({x:0,y:-6,w:18,h:76},1.05,0),places:[...[["L",1],["R",-1]].flatMap(([i,e])=>{let t=i==="L"?"Left":"Right";return[Me("thigh-"+i,t+" thigh","front"+i,0,12,12,12,Y(0,2.4,.1*e,.2)),Me("leg-"+i,t+" leg, full length","front"+i,0,-6,14,68,Y(0,1.15,.05*e)),Me("knee-"+i,t+" knee","front"+i,0,-8,12,12,Y(0,2.4,.11*e,-.02)),Me("lower-leg-"+i,t+" lower leg","front"+i,0,-28,12,16,Y(0,2.2,.11*e,-.24)),Me("back-thigh-"+i,t+" thigh, back","back"+i,0,10,13,14,Y($e,2.4,-.1*e,.16)),Me("back-leg-"+i,t+" leg, back","back"+i,0,-12,14,56,Y($e,1.3,-.05*e,-.08))]})],cameras:cr([["detail","Side panel",Y(-.7,3,.03,.33,.05)],["detail-back","Ankle cuffs",Y(-.3,2.8,0,-.38,.05)]])}},jT=(i,e,t,n,s,r,a,o)=>{let l=(d,p)=>x=>x.zoom>1||x.y?{...x,zoom:Math.max(1,+(x.zoom*1.65/Math.max(d.height,d.width)).toFixed(2)),y:+(x.y+p).toFixed(3)}:Y(x.yaw,1.5,x.x,p*.8,x.pitch),u=(d,p)=>{let x=l(d,p);return{panels:Object.fromEntries(Object.entries(d.panels).map(([m,g])=>[m,{...g,view:x(g.view)}])),places:d.places.map(m=>({...m,camera:x(m.camera)})),near:x}},h=u(s,a),f=u(r,o);return{...s,id:i,name:e,about:t,size:n,type:"Set",view:"Jacket and pants, all sides",model:"mockup-"+i+".glb",height:1.65,width:1.06,cloths:{...r.cloths,...s.cloths},parts:{...s.parts,front:"Jacket front",back:"Jacket back",...Wa,accent:"Side panels",cuffs:"Cuffs and ankles",waistband:"Hem band and waistband",metal:"Zipper puller"},panels:{...h.panels,...f.panels},places:[...h.places,...f.places],cameras:cr([["detail","Collar and chest",Y(-.3,3.6,.03,a+.2,.1)],["detail-back","Side panels",Y(-.8,2.6,0,.12,.05)]])}};Vs.tracksuit=jT("tracksuit","Nylon tracksuit","The track jacket and track pants worn together. Print on the chest, back, sleeves and legs.","Shown in size L",Vs.trackjacket,Vs.trackpants,.46,-.28);var qa=i=>{let e=i.replace(/-in$/,"");return e==="hoodL"||e==="hoodR"?"hood":e==="cuffL"||e==="cuffR"?"cuffs":e==="eyelets"||e==="hole"?"button":e==="tape"?"band":e==="frontHem"?"front":e==="backHem"?"back":e==="frontStitch"?"stitch":e==="loops"?"waistband":/^hem[LR]$/.test(e)?"front"+e.at(-1):e};var KT={cotton:{name:"Cotton",tile:1.6,bump:.012,dark:.1,rough:.94,sheen:.12,about:"Smooth jersey knit"},heavy:{name:"Heavyweight cotton",tile:2.4,bump:.02,dark:.14,rough:.96,sheen:.16,about:"Dense, structured knit"},terry:{name:"French terry",tile:3.2,bump:.026,dark:.16,rough:.97,sheen:.2,about:"Soft knit with a fine diagonal"},fleece:{name:"Fleece",tile:5,bump:.03,dark:.09,rough:1,sheen:.42,about:"Brushed and warm"},polyester:{name:"Polyester",tile:1.2,bump:.006,dark:.05,rough:.58,sheen:.05,about:"Smooth with a light shine"},mesh:{name:"Mesh",tile:2.4,bump:.05,dark:.6,rough:.66,sheen:.05,about:"Open sportswear knit"},nylon:{name:"Nylon",tile:2.5,bump:.012,dark:.08,rough:.4,sheen:.02,about:"Crisp ripstop weave"},rib:{name:"Rib knit",tile:3,bump:.07,dark:.3,rough:.95,sheen:.16,about:"Raised vertical ribs"},denim:{name:"Denim",tile:2,bump:.022,dark:.12,rough:.95,sheen:.04,grain:1,weft:.55,about:"Diagonal twill weave"},twill:{name:"Cotton twill",tile:2,bump:.02,dark:.3,rough:.9,sheen:.2,grain:.4,weft:.13,about:"Fine diagonal, for caps"},canvas:{name:"Canvas",tile:2.4,bump:.03,dark:.22,rough:.97,sheen:.06,about:"Heavy plain weave, for bags"},shell:{name:"Track nylon",tile:1.6,bump:.004,dark:.1,rough:.66,sheen:.34,crinkle:.3,about:"Light, crinkled tracksuit nylon"}},up={knit:i=>(e,t)=>{let n=e*i%1,s=(t*i*.8+Math.abs(n-.5)*1.1)%1;return .35+.65*Math.sin(Math.PI*n)**.6*(.55+.45*Math.sin(Math.PI*s))},cotton:(i,e)=>up.knit(20)(i,e),heavy:(i,e)=>up.knit(20)(i,e),terry:(i,e)=>{let t=i*20%1,n=(e*20+Math.floor(i*20)*.25)%1;return .3+.7*Math.sin(Math.PI*t)**.7*Math.sin(Math.PI*n)**.7},polyester:(i,e)=>.6+.4*Math.sin(i*24*Math.PI*2)*Math.sin(e*24*Math.PI*2),mesh:(i,e)=>{let t=Math.floor(e*8),n=(i*8+t%2*.5)%1-.5,s=e*8%1-.5,r=Math.hypot(n,s);return Math.min(1,Math.max(0,(r-.2)*7))},nylon:(i,e)=>{let t=Math.max(Math.abs(i*5%1-.5),Math.abs(e*5%1-.5));return .45+.25*Math.sin(i*40*Math.PI*2)*Math.sin(e*40*Math.PI*2)+(t>.45?.3:0)},rib:i=>Math.sin(Math.PI*(i*8%1))**.8,denim:(i,e)=>.25+.75*Math.abs(Math.sin(Math.PI*(i*16+e*16)))**.8,twill:(i,e)=>.3+.7*Math.abs(Math.sin(Math.PI*(i*30+e*30)))**.7,shell:(i,e)=>{let t=i*40,n=e*40,s=(Math.floor(t)+Math.floor(n))%2;return .55+.45*Math.sin(s?Math.PI*(t%1):Math.PI*(n%1))},canvas:(i,e)=>{let t=i*32,n=e*32;return .25+.75*((Math.floor(t)+Math.floor(n))%2?Math.sin(Math.PI*(t%1))**.6*(.6+.4*Math.sin(Math.PI*(n%1))):Math.sin(Math.PI*(n%1))**.6*(.6+.4*Math.sin(Math.PI*(t%1))))}},hp=(i,e)=>{let t=new Ds(i);return t.wrapS=t.wrapT=es,t.colorSpace=hi,t.minFilter=li,t.anisotropy=8,t},YT=i=>{let t=Xt(512),n=t.getContext("2d"),s=n.createImageData(512,512),r=vs("grain"),a=vs("wear"),o=up[i];for(let c=0;c<512;c++)for(let l=0;l<512;l++){let u=c*512+l,h=i==="fleece"?r[u]*.82+a[u]*.18:o(l/512,c/512)*.84+r[u]*.16;s.data.set([h*255,h*255,h*255,255],u*4)}return n.putImageData(s,0,0),hp(t)},JT=()=>{let e=Xt(512),t=e.getContext("2d"),n=t.createImageData(512,512),s=vs("wear"),r=vs("patch"),a=vs("grain");for(let o=0;o<512*512;o++)n.data.set([s[o]*255,r[o]*255,a[o]*255,255],o*4);return t.putImageData(n,0,0),hp(e)},ZT=()=>{let e=Xt(512),t=e.getContext("2d"),n=t.createImageData(512,512),s=new Float32Array(512*512),r=11,a=()=>(r=r*16807%2147483647)/2147483647;for(let o=0;o<150;o++){let c=a()*512,l=a()*512,u=Math.PI/2+(a()+a()-1)*1.5,h=14+a()**2*85,f=2.5+a()*5,d=(.25+.75*a())*Math.min(1,h/45)*(a()<.3?-1:1),p=(a()-.5)*.006,x=Math.cos(u),m=Math.sin(u),g=Math.ceil(h+f*5);for(let _=-g;_<=g;_++)for(let v=-g;v<=g;v++){let y=v*x+_*m,S=-v*m+_*x+p*y*y;if(Math.abs(y)>h||Math.abs(S)>f*5)continue;let w=S>0?f:f*2.2;s[(Math.floor(l+_)+512*4)%512*512+(Math.floor(c+v)+512*4)%512]+=d*(1-(y/h)**2)**2*Math.exp(-Math.sqrt(S*S+1.5)/w)}}for(let o=0;o<512*512;o++){let c=Math.max(0,Math.min(255,95+s[o]*85));n.data.set([c,c,c,255],o*4)}return t.putImageData(n,0,0),hp(e)},lp=()=>{let i=new Ds(Xt(1));return i.colorSpace=hi,i},$T={standard:"Standard",dyed:"Garment dyed",vintage:"Vintage wash",acid:"Acid wash",stone:"Stone wash",faded:"Sun faded",distressed:"Distressed",heather:"Heathered",washed:"Pigment washed",worn:"Worn denim"},QT=Object.keys($T),eA=`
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
}`,tA=`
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
 float retro=fx.b*(1.-smoothstep(.42,.6,fx.g));`,nA=`
 {vec2 cx=dFdx(vCm),cy=dFdy(vCm);float h0=raised(vCm),hx=raised(vCm+cx)-h0,hy=raised(vCm+cy)-h0;
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 vec3 lean=sign(det)*(hx*r1+hy*r2)*.01;normal=normalize(abs(det)*normal-lean);}`;function bb({normalMap:i=null,simple:e=!1}={}){let t=new gn({roughness:.95,metalness:0,side:ei});i&&(t.normalMap=i,t.normalScale.set(.9,-.9));let n=t.userData.u={uArt:{value:Ss("blank",lp)},uFx:{value:Ss("blank",lp)},uWeave:{value:null},uNoise:{value:Ss("noise-texture",JT)},uCrease:{value:Ss("blank",lp)},uCrinkle:{value:0},uRegion:{value:new gt(0,0,1,1)},uWeaveSet:{value:new gt(1,0,0,0)},uFinish:{value:new gt},uCloth:{value:new N(1,1,1)},uWorn:{value:0},uMetal:{value:0},uWeft:{value:0},uHasArt:{value:0},uRough:{value:.95},uFlash:{value:0},uAo:{value:1},uFlat:{value:0}};return t.onBeforeCompile=s=>{Object.assign(s.uniforms,n),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 cm;attribute vec4 shade;varying vec2 vCm;varying vec4 vShade;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vCm=cm;vShade=shade;`),s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
`+eA).replace("#include <map_fragment>",tA).replace("#include <roughnessmap_fragment>","float roughnessFactor=mix(uRough,.14,clamp(fx.g,0.,1.));").replace("#include <metalnessmap_fragment>","float metalnessFactor=max(fx.b,uMetal);").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+nA).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*fx.b*.16;totalEmissiveRadiance+=vec3(.9,.95,1.)*retro*uFlash*pow(max(0.,dot(normal,normalize(vViewPosition))),3.);`).replace("#include <aomap_fragment>",`float deep=mix(1.,vShade.r,uAo);reflectedLight.indirectDiffuse*=deep*(.6+.4*deep);reflectedLight.indirectSpecular*=deep*deep;reflectedLight.directDiffuse*=mix(1.,deep,.45);
#ifdef USE_SHEEN
 sheenSpecularIndirect*=deep*deep;
#endif`)},t.customProgramCacheKey=()=>"cloth"+(i?1:0)+(e?1:0),t}function xb(i,{color:e,fabric:t,finish:n="standard",amount:s=.6,simple:r=!1,metal:a=!1}){let o=KT[t],c=i.userData.u,l=[1,3,5].map(h=>parseInt(e.slice(h,h+2),16)/255);c.uCloth.value.set(...l),c.uWeave.value=Ss("weave-"+t,()=>YT(t)),c.uWeaveSet.value.set(1/o.tile,o.bump,o.dark,a?0:o.grain||0),c.uWeft.value=a?0:o.weft||0,c.uCrinkle.value=a?0:o.crinkle||0,o.crinkle&&(c.uCrease.value=Ss("creased",ZT)),c.uFinish.value.set(QT.indexOf(n),s,0,0),c.uRough.value=a?.42:o.rough,c.uMetal.value=a?.85:0;let u=r?0:o.sheen;i.sheen>0!=u>0&&(i.needsUpdate=!0),i.sheen=u,i.sheenRoughness=.7,i.sheenColor=new Fe(...l.map(h=>.25+.75*h))}var _c=i=>[1,3,5].map(e=>parseInt(i.slice(e,e+2),16)/255);var fp=i=>i<=.04045?i/12.92:((i+.055)/1.055)**2.4;function dp(i,e,t){i=fp(i),e=fp(e),t=fp(t);let n=Math.cbrt(.4122214708*i+.5363325363*e+.0514459929*t),s=Math.cbrt(.2119034982*i+.6806995451*e+.1073969566*t),r=Math.cbrt(.0883024619*i+.2817188376*e+.6299787005*t);return[.2104542553*n+.793617785*s-.0040720468*r,1.9779984951*n-2.428592205*s+.4505937099*r,.0259040371*n+.7827717662*s-.808675766*r]}function iA(i){let e=i.map(([s])=>dp(..._c(s))),t=i.map(([s,r])=>{let a=_c(s);return _c(r).map((c,l)=>(c-a[l])*255)}),n=new Map;return(s,r,a)=>{let o=s>>2<<12|r>>2<<6|a>>2,c=n.get(o);if(!c){let l=dp(s/255,r/255,a/255),u=0,h=e.map(f=>{let d=1/(1e-7+((f[0]-l[0])**2+(f[1]-l[1])**2+(f[2]-l[2])**2)**2);return u+=d,d});c=[0,0,0],h.forEach((f,d)=>{for(let p=0;p<3;p++)c[p]+=t[d][p]*f/u}),n.set(o,c)}return c}}function _b(i,e,t,n){let s=i.getImageData(0,0,e,t),r=s.data,a=iA(n);for(let o=0;o<r.length;o+=4)if(r[o+3]){let c=a(r[o],r[o+1],r[o+2]);r[o]+=c[0],r[o+1]+=c[1],r[o+2]+=c[2]}i.putImageData(s,0,0)}var sA={standard:{name:"Standard print",about:"Flat ink on the cloth",set:[]},screen:{name:"Screen print",about:"A thin, solid layer of ink",set:["amount","crack","wear","fade"]},dtf:{name:"DTF",about:"A smooth film with a light shine",set:["amount","gloss"]},dtg:{name:"DTG",about:"Ink that soaks into the cloth",set:["amount"]},embroidery:{name:"Embroidery",about:"Raised stitched threads",set:["depth","density","angle","gloss"]},puff:{name:"Puff print",about:"Ink that swells into rounded shapes",set:["depth","wear"]},vintage:{name:"Vintage print",about:"Cracked, faded and worn in",set:["crack","wear","fade","grain"]},reflective:{name:"Reflective",about:"Silver that lights up in a flash",set:["amount"]},metallic:{name:"Metallic",about:"Gold, silver or chrome foil",set:["metal","gloss","texture"]},chenille:{name:"Chenille",about:"Thick, soft loops of yarn, like a varsity letter",set:["depth","density"]},applique:{name:"Appliqu\xE9",about:"Cut cloth, sewn on with a stitched border",set:["depth","density","gloss"]},wornstitch:{name:"Worn embroidery",about:"Stitches with loose and missing threads",set:["wear","depth","density","angle","gloss"]},patch:{name:"Rubber patch",about:"A soft molded patch with rounded edges",set:["depth","gloss"]},flock:{name:"Flock",about:"Short fibers that feel like velvet",set:["depth","grain"]}};function yb(i,e){let t=i.width,n=i.height,s=Math.max(1,e/1.6),r=Xt(t/s,n/s),a=r.getContext("2d");a.imageSmoothingQuality="high",a.drawImage(i,0,0,r.width,r.height);let o=Xt(r.width/2,r.height/2),c=o.getContext("2d");c.imageSmoothingQuality="high",c.drawImage(r,0,0,o.width,o.height);let l=Xt(t,n),u=l.getContext("2d");return u.imageSmoothingQuality="high",u.drawImage(o,0,0,t,n),l}var rA={gold:[255,212,112],silver:[204,208,214],chrome:[238,242,246]};function aA(i,e,t,n,s){for(let[r,a]of[["crack",11],["wear",26],["grain",5]])if(s[r]>.01){let o=i.createPattern(yr(r,s[r]),"repeat"),c=a*n/512;o.setTransform(new DOMMatrix([c,0,0,c,0,0])),i.globalCompositeOperation="destination-out",i.fillStyle=o,i.fillRect(0,0,e,t)}s.fade>.01&&(i.globalCompositeOperation="destination-out",i.fillStyle="rgba(0,0,0,"+s.fade*.6+")",i.fillRect(0,0,e,t)),i.globalCompositeOperation="source-over"}var yc=(i,e,t,n)=>{let s=Xt(i.width,i.height),r=s.getContext("2d");return r.drawImage(i,0,0),r.globalCompositeOperation="source-in",r.fillStyle=`rgb(${e*255},${t*255},${n*255})`,r.fillRect(0,0,s.width,s.height),s};function vb(i,e,t){let n=i.width,s=i.height,r=i.getContext("2d"),a=e.type,o=e.amount,c=["wornstitch","flock"].includes(a)?[]:sA[a].set;if(aA(r,n,s,t,Object.fromEntries(["crack","wear","grain","fade"].map(x=>[x,c.includes(x)?e[x]:0]))),a==="standard")return{art:i,fx:yc(i,.008,.06,0)};if(a==="screen")return{art:i,fx:yc(i,.02+o*.07,.12+o*.16,0)};if(a==="dtf")return{art:i,fx:yc(i,.03+o*.06,.25+e.gloss*.5,0)};if(a==="vintage")return{art:i,fx:yc(i,.015,.05,0)};if(a==="dtg"){r.globalCompositeOperation="destination-out",r.fillStyle="rgba(0,0,0,"+(.04+o*.16)+")",r.fillRect(0,0,n,s);let x=r.createPattern(yr("grain",.12+o*.2),"repeat"),m=2.4*t/512;return x.setTransform(new DOMMatrix([m,0,0,m,0,0])),r.globalAlpha=.45,r.fillStyle=x,r.fillRect(0,0,n,s),r.globalAlpha=1,r.globalCompositeOperation="source-over",{art:i,fx:yc(i,0,0,0)}}let l=r.getImageData(0,0,n,s),u=l.data,h=Xt(n,s),f=h.getContext("2d"),d=f.createImageData(n,s),p=d.data;if(a==="reflective"){for(let x=0;x<u.length;x+=4)if(u[x+3]){let m=(u[x]*.3+u[x+1]*.59+u[x+2]*.11)*.35+120,g=.6+o*.36;u[x]+=(m-u[x])*g,u[x+1]+=(m+2-u[x+1])*g,u[x+2]+=(m+6-u[x+2])*g,p[x]=14,p[x+1]=.34*255,p[x+2]=(.35+o*.35)*255,p[x+3]=u[x+3]}}else if(a==="metallic"){let x=rA[e.metal],m=yr("wear",.75).getContext("2d").getImageData(0,0,512,512).data,g=512/(t*9);for(let _=0,v=0;_<s;_++)for(let y=0;y<n;y++,v+=4)if(u[v+3]){if(x){let w=.5+.62*(u[v]*.3+u[v+1]*.59+u[v+2]*.11)/255;u[v]=x[0]*w,u[v+1]=x[1]*w,u[v+2]=x[2]*w}let S=m[((Math.floor(_*g)&511)*512+(Math.floor(y*g)&511))*4+3]/255;p[v]=(.03+e.texture*.09*S)*255,p[v+1]=(.5+e.gloss*.42-e.texture*.12*(1-S))*255,p[v+2]=(e.metal==="chrome"?1:.92)*255,p[v+3]=u[v+3]}}else{let x=({puff:.34,chenille:.42,patch:.16,applique:.24,flock:.1}[a]||.2)*t,m=yb(i,x*.5).getContext("2d").getImageData(0,0,n,s).data,g=yb(i,x*1.6).getContext("2d").getImageData(0,0,n,s).data;if(a==="puff"){for(let _=0;_<u.length;_+=4)if(u[_+3]){let v=Math.min(1,Math.max(0,(m[_+3]/255-.42)*1.5)*.6+Math.max(0,(g[_+3]/255-.35)*1.5)*.4),y=Math.sqrt(v),S=.9+.1*y;u[_]*=S,u[_+1]*=S,u[_+2]*=S,p[_]=(.05+y*(.25+e.depth*.7))*255,p[_+1]=.16*255,p[_+3]=u[_+3]}}else if(["chenille","patch","flock","applique"].includes(a)){let _=(w,b)=>{let M=Math.sin(w*127.1+b*311.7)*43758.5453;return M-Math.floor(M)},v=(.34-e.density*.18)*t,y=Math.max(2.6,(.15-e.density*.07)*t),S=.2;for(let w=0,b=0;w<s;w++)for(let M=0;M<n;M++,b+=4){if(a==="flock"?!u[b+3]:u[b+3]<110){u[b+3]=0;continue}let R=Math.min(1,Math.max(0,(m[b+3]/255-.42)*1.9)),T=Math.min(1,Math.max(0,(g[b+3]/255-.45)*2)),P=1,L=0,D=0,k=0;if(a==="chenille"){let z=M/v,j=w/v,W=9,O=0;for(let Z=-1;Z<2;Z++)for(let re=-1;re<2;re++){let ae=Math.floor(z)+Z,Te=Math.floor(j)+re,U=ae+.5+(_(ae,Te)-.5)*.7-z,K=Te+.5+(_(Te+9,ae)-.5)*.7-j,ne=U*U+K*K;ne<W&&(W=ne,O=_(ae+3,Te+7))}let H=Math.sqrt(Math.max(0,1-W*1.25));P=.5+.52*H+(O-.5)*.14,k=.12+Math.sqrt(R)*(.3+e.depth*.5)*(.7+.3*T)+H*.1,D=.04}else if(a==="patch"){let z=Math.sqrt(R);P=.9+.12*z,k=.06+z*(.2+e.depth*.5),D=.2+e.gloss*.55}else if(a==="flock"){let z=_(M*.71,w*.93);P=.84+.16*R+(z-.5)*(.06+e.grain*.2),k=.05+R*(.05+e.depth*.2)+z*.03,D=.02}else if(g[b+3]/255<.62+S*.4){let j=g[b-1]??g[b+3],W=g[b+7]??g[b+3],O=g[b+3-n*4]??g[b+3],H=g[b+3+n*4]??g[b+3],Z=Math.round(Math.atan2(H-O,W-j)/(Math.PI/8))*(Math.PI/8),re=(w*Math.cos(Z)-M*Math.sin(Z))/y,ae=Math.sin(Math.PI*(re-Math.floor(re)));P=.58+.46*ae,k=.1+Math.sqrt(R)*(.16+e.depth*.45)+ae*.08,D=.1+e.gloss*.5*ae}else{let j=Math.max(2,.09*t),W=M/j,O=w/j,H=(Math.floor(W)+Math.floor(O))%2;P=.9+.12*Math.sin(Math.PI*(H?W-Math.floor(W):O-Math.floor(O))),k=.08+e.depth*.1,D=.06}u[b]=Math.min(255,u[b]*P),u[b+1]=Math.min(255,u[b+1]*P),u[b+2]=Math.min(255,u[b+2]*P),a!=="flock"&&(u[b+3]=255),p[b]=Math.min(1,k)*255,p[b+1]=D*255,p[b+3]=u[b+3]}}else{let _=a==="wornstitch"?yr("wear",.35+e.wear*.5).getContext("2d").getImageData(0,0,512,512).data:null,v=Math.max(2.6,(.16-e.density*.1)*t),y=.42*t,S=e.angle*Math.PI/180;for(let w=0,b=0;w<s;w++)for(let M=0;M<n;M++,b+=4){if(u[b+3]<90){u[b+3]=0;continue}let R=m[b+3]/255,T=g[b-1]??g[b+3],P=g[b+7]??g[b+3],L=g[b+3-n*4]??g[b+3],D=g[b+3+n*4]??g[b+3],k=P-(M?T:P),z=D-L,j=S,W=g[b+3]<205&&k*k+z*z>.5;W&&(j=Math.round(Math.atan2(z,k)/(Math.PI/8))*(Math.PI/8));let O=Math.cos(j),H=Math.sin(j),Z=M*O+w*H,re=w*O-M*H,ae=Math.floor(re/v),Te=re/v-ae;if(_){let we=512/(26*t),et=_[((Math.floor(w*we)&511)*512+(Math.floor(M*we)&511))*4+3]/255,ut=Math.sin(ae*91.7+Math.floor(Z/y/3)*37.3)*43758.5,st=ut-Math.floor(ut);if(et*.75+st*.45*e.wear>.62+(1-e.wear)*.35){u[b+3]=0;continue}}let U=Math.sin(Math.PI*Te),K=((Z/y+ae*.382%1)%1+1)%1,ne=W?1:Math.min(1,Math.min(K,1-K)*9),ce=U*(.55+.45*ne),he=Math.sin(ae*127.1)*43758.5%1*.05,Pe=.66+.38*ce+he;u[b]=Math.min(255,u[b]*Pe+ce*6),u[b+1]=Math.min(255,u[b+1]*Pe+ce*6),u[b+2]=Math.min(255,u[b+2]*Pe+ce*6),u[b+3]=255;let at=Math.min(1,Math.max(0,(R-.35)*1.9));p[b]=(.06+Math.sqrt(at)*(.1+e.depth*.45)+ce*.13)*255,p[b+1]=(.12+e.gloss*.5*ce)*255,p[b+3]=255}}}return r.putImageData(l,0,0),f.putImageData(d,0,0),{art:i,fx:h}}var oA=i=>{let e=i.points,t=[];for(let n=0;n<e.length-(i.closed?0:1);n++){let s=e[n],r=e[(n+1)%e.length];t.push([s[0],s[1],s[0]+s[4],s[1]+s[5],r[0]+r[2],r[1]+r[3],r[0],r[1]])}return t};var Sb=(i,e,t)=>{let n=1-e;return n*n*n*i[t]+3*n*n*e*i[t+2]+3*n*e*e*i[t+4]+e*e*e*i[t+6]},cA=(i,e)=>[Sb(i,e,0),Sb(i,e,1)];function Mb(i,e=.5){let t=[],n=0,s=null,r=(a,o)=>{s&&(n+=Math.hypot(a-s[0],o-s[1])),s=[a,o],t.push([a,o,n])};i.points.length&&r(i.points[0][0],i.points[0][1]);for(let a of oA(i)){let o=Math.max(Math.hypot(a[0]-2*a[2]+a[4],a[1]-2*a[3]+a[5]),Math.hypot(a[2]-2*a[4]+a[6],a[3]-2*a[5]+a[7])),c=Math.min(64,Math.max(1,Math.ceil(Math.sqrt(o*.75/e))));for(let l=1;l<=c;l++)r(...cA(a,l/c))}return t}var pp=[["STAK Display","Streetwear",[400],"stak-display.woff2"],["Anton","Condensed",[400],"anton.woff2"],["League Gothic","Condensed",[400],"league-gothic.woff2"],["Bebas Neue","Condensed",[400],"bebas-neue.woff2"],["Oswald","Condensed",[200,300,400,500,600,700],"oswald.woff2"],["UnifrakturCook","Gothic",[700],"unifrakturcook.woff2"],["Graduate","Varsity",[400],"graduate.woff2"],["Racing Sans One","Motorsport",[400],"racing-sans-one.woff2"],["Playfair Display","Serif",[400,500,600,700,800,900],"playfair-display.woff2"],["Archivo","Sans-serif",[100,200,300,400,500,600,700,800,900],"archivo.woff2"],["Inter","Sans-serif",[100,200,300,400,500,600,700,800,900],"inter.woff2"],["Space Grotesk","Sans-serif",[300,400,500,600,700],"space-grotesk.woff2"],["JetBrains Mono","Monospace",[100,200,300,400,500,600,700,800],"jetbrains-mono.woff2"],["Permanent Marker","Handwritten",[400],"permanent-marker.woff2"],["Caveat Brush","Handwritten",[400],"caveat-brush.woff2"],["Pirata One","Gothic",[400],"pirata-one.woff2"],["New Rocker","Gothic",[400],"new-rocker.woff2"],["Rye","Vintage",[400],"rye.woff2"],["Holtwood One SC","Vintage",[400],"holtwood-one-sc.woff2"],["Alfa Slab One","Varsity",[400],"alfa-slab-one.woff2"],["Black Ops One","Industrial",[400],"black-ops-one.woff2"],["Saira Stencil One","Industrial",[400],"saira-stencil-one.woff2"],["Faster One","Motorsport",[400],"faster-one.woff2"],["Dela Gothic One","Streetwear",[400],"dela-gothic-one.woff2"],["Rubik Glitch","Experimental",[400],"rubik-glitch.woff2"],["Monoton","Experimental",[400],"monoton.woff2"],["Bungee Shade","Experimental",[400],"bungee-shade.woff2"]].map(([i,e,t,n])=>({name:i,group:e,weights:t,file:n})),eh=new Map,th=new Set,lA=new Set;function Tb(i){let e=pp.find(t=>t.name===i);if(!e)return Promise.resolve();if(!eh.has(i)){let t=new FontFace("MK "+i,"url(/"+e.file+")",{weight:e.weights.length>1?e.weights[0]+" "+e.weights.at(-1):String(e.weights[0])});document.fonts.add(t),eh.set(i,t.load().then(()=>{th.add(i);for(let n of lA)n(i)},()=>{eh.delete(i)}))}return eh.get(i)}var Tt=200,mp=.21,ps=document.createElement("canvas").getContext("2d"),Xa=i=>(!pp.find(e=>e.name===i.font)||pp.find(e=>e.name===i.font).weights.includes(i.weight)?i.weight:400)+" "+Tt+'px "MK '+i.font+'",sans-serif',vc=new Map,wb=new Map;function gp(i){let e=Xa(i)+th.has(i.font),t=wb.get(e);if(t)return t;ps.font=Xa(i);let n=ps.measureText("H\xC9gjy");return wb.set(e,t={up:n.actualBoundingBoxAscent/Tt,down:n.actualBoundingBoxDescent/Tt,cap:ps.measureText("H").actualBoundingBoxAscent/Tt,lean:new Map}),t}var Ab=(i,e)=>{let t=null;for(let n of i.parts||[])e>=n.from&&e<n.to&&(t={...t,...n});return t},uA=i=>[...new Set([i.font,...(i.parts||[]).map(e=>e.font)].filter(Boolean))],hA=i=>Mb(i,.004),fA=i=>({n:i.at(-1)[2],at(t){let n=1;for(;n<i.length-1&&i[n][2]<t;)n++;let s=i[n-1],r=i[n],a=r[2]-s[2]||1e-6,o=(t-s[2])/a;return[s[0]+(r[0]-s[0])*o,s[1]+(r[1]-s[1])*o,Math.atan2(r[1]-s[1],r[0]-s[0])]}});function dA(i){let{color:e,strokeColor:t,shadowColor:n,ground:s,...r}=i,a=uA(i),o=JSON.stringify(r)+a.map(O=>th.has(O));if(vc.has(o))return vc.get(o);for(let O of a)th.has(O)||Tb(O);let c={font:i.font,weight:i.weight,size:1,lift:i.lift||0,spacing:i.spacing,italic:!!i.italic,under:!!i.under,strike:!!i.strike},l=i.wide||1,u=i.tall||1,h=[],f=[],d=O=>{let H=Ab(i,O);if(!H)return c;let{from:Z,to:re,color:ae,...Te}=H,U={...c,...Te},K=JSON.stringify(U),ne=f.find(ce=>ce.k===K);return ne?ne.s:(f.push({k:K,s:U}),U)},p=O=>i.caps?O.toUpperCase():i.lower?O.toLowerCase():O;ps.fontKerning=i.kern===!1?"none":"auto";let x=O=>{let H=0,Z="",re=0,ae=null,Te=[],U=[];O.forEach(({c:ne,i:ce,s:he},Pe)=>{he!==ae&&(Z="",re=H,ae=he),ps.font=Xa(he);let at=ps.measureText(ne).width/Tt,we=he.size*l;Te.push(re+(ps.measureText(Z+ne).width/Tt-at)*we),U.push(at*we),Z+=ne,H=re+ps.measureText(Z).width/Tt*we});let K=0;for(let ne=0;ne<O.length;ne++)Te[ne]+=K,K+=O[ne].s.spacing*(ne<O.length-1?1:0)+(i.kerns?.[O[ne].i]||0);return{chars:O,at:Te,widths:U,width:O.length?H+K:0}},m=0,g=i.value.split(`
`).map(O=>{let H=[...O].map((Z,re)=>({c:p(Z),i:m+re,s:d(m+re)}));return m+=H.length+1,H}),_=[];for(let O of g){if(!i.box){_.push(x(O));continue}let H=[],Z=[],re=()=>{if(!Z.length)return;let ae=[...H,...Z],Te=ae.slice(0,ae.findLastIndex(U=>U.c.trim())+1);H.some(U=>U.c.trim())&&x(Te).width>i.box?(_.push(x(H.slice(0,H.findLastIndex(U=>U.c.trim())+1))),H=Z):H=ae,Z=[]};for(let ae of O)Z.push(ae),(!ae.c.trim()||ae.c==="-")&&re();re(),_.push(x(H))}let v=Math.max(.01,i.box||0,..._.map(O=>O.width)),y=i.along?.[0]&&fA(hA(i.along[0])),S=(O,H,Z,re,ae,Te=1)=>h.push({c:O.c,i:O.i,s:O.s,x:H+Math.sin(re)*O.s.lift,y:Z-Math.cos(re)*O.s.lift,r:re,w:ae,k:Te}),w=0;_.forEach((O,H)=>{if(y){let{n:U}=y,K=i.along[0].closed,ne=(i.align==="left"?0:i.align==="right"?U-O.width:(U-O.width)/2)+(i.start||0)*U;return O.chars.forEach((ce,he)=>{let Pe=ne+O.at[he]+O.widths[he]/2;K&&(Pe=(Pe%U+U)%U);let[at,we,et]=y.at(Pe),ut=(i.side||0)-H*i.line;S(ce,at+Math.sin(et)*ut,we-Math.cos(et)*ut,et,O.widths[he])})}if(i.shape==="vertical")return O.chars.forEach((U,K)=>S(U,H*1.15,K*(i.line*.98+i.spacing),0,O.widths[K]));if(i.shape==="none"){let U=i.fit&&O.width?v/O.width:1;i.fit&&(w=H?w+Math.max(.1,gp(c).cap*U*u+i.line-.82):0);let K=i.fit||i.align==="left"?0:i.align==="right"?v-O.width:(v-O.width)/2;return O.chars.forEach((ne,ce)=>S(ne,K+(O.at[ce]+O.widths[ce]/2)*U,i.fit?w:H*i.line,0,O.widths[ce]*U,U))}let Z=i.shape==="circle"?Math.PI*2*(v/(v+.35)):Math.PI*1.25*i.bend/100,re=i.shape==="valley"?-1:1,ae=v/Z,Te=Math.max(.15,ae-re*H*i.line);O.chars.forEach((U,K)=>{let ne=(O.at[K]+O.widths[K]/2-O.width/2)/ae;S(U,Math.sin(ne)*Te,-Math.cos(ne)*Te*re,ne*re,O.widths[K])})});let b=i.stroke*.12+i.shadow*.12+(i.outline?.03:0)+.02,M=1e9,R=1e9,T=-1e9,P=-1e9,L=i.caps?i.value.toUpperCase():i.lower?i.value.toLowerCase():i.value,D=i.caps||!/[^A-Z0-9\s.,:&#'"!?/+-]/.test(i.value),k=/[^A-Z0-9\s.:&#'"!?/+-]/.test(L),z=(O,H)=>{let Z=H.lean.get(O.c);if(!Z){ps.font=Xa(O.s);let re=ps.measureText(O.c),ae=re.width/Tt/2;H.lean.set(O.c,Z=[Math.min(-ae,.015-re.actualBoundingBoxLeft/Tt-ae),Math.max(ae,re.actualBoundingBoxRight/Tt-ae-.015)])}return Z};for(let O of h){let H=gp(O.s),Z=O.s.size*O.k,re=(D?H.cap:H.up)*Z*u,ae=(k?H.down:.02)*Z*u+(O.s.under?.06:0);for(let[Te,U]of z(O,H).flatMap(K=>[[K*Z*l+(O.s.italic?re*mp:0),-re],[K*Z*l-(O.s.italic?ae*mp:0),ae]])){let K=O.x+Te*Math.cos(O.r)-U*Math.sin(O.r),ne=O.y+Te*Math.sin(O.r)+U*Math.cos(O.r);M=Math.min(M,K),T=Math.max(T,K),R=Math.min(R,ne),P=Math.max(P,ne)}}h.length||(M=R=0,T=1,P=1),i.box&&i.shape==="none"&&!y&&(M=Math.min(M,0),T=Math.max(T,i.box));let j={x:M,y:R,w:T-M,h:P-R};if(i.ground){let O=i.pad??.25;M-=O,R-=O,T+=O,P+=O}if(i.repeat){let{count:O,x:H,y:Z}=i.repeat,re=H*(O-1),ae=Z*(O-1);M+=Math.min(0,re),T+=Math.max(0,re),R+=Math.min(0,ae),P+=Math.max(0,ae)}let W={glyphs:h,core:j,wide:v,x:M-b,y:R-b,w:T-M+b*2,h:P-R+b*2};return vc.size>300&&vc.clear(),vc.set(o,W),W}function Eb(i,e,t,n){let s=dA(e),r=e.wide||1,a=e.tall||1;if(i.save(),i.scale(t/s.w/Tt,n/s.h/Tt),i.translate(-s.x*Tt,-s.y*Tt),i.font=Xa(e),i.textAlign="center",i.lineJoin="round",e.ground){let{x:f,y:d,w:p,h:x}=s.core,m=e.pad??.25;i.fillStyle=e.ground,i.fillRect((f-m)*Tt,(d-m)*Tt,(p+m*2)*Tt,(x+m*2)*Tt)}let o=f=>{let d=null;for(let p of s.glyphs){(p.s.font!==d?.font||p.s.weight!==d?.weight)&&(i.font=Xa(p.s),d=p.s);let x=p.s.size*p.k;i.save(),i.translate(p.x*Tt,p.y*Tt),p.r&&i.rotate(p.r),(x!==1||r!==1||a!==1)&&i.scale(x*r,x*a),p.s.italic&&i.transform(1,0,-mp,1,0,0),f(p.c,p),i.restore()}},c=(f=0,d=0,p=!1)=>{for(let x of s.glyphs)if(x.s.under||x.s.strike){let m=x.s.size*x.k,g=.065*m*Tt*a,_=(x.w/2+Math.max(0,x.s.spacing)/2+.012)*Tt;i.save(),i.translate(x.x*Tt+f,x.y*Tt+d),x.r&&i.rotate(x.r);for(let v of[x.s.under&&.1*m*a,x.s.strike&&-.36*gp(x.s).cap*m*a*1.25])v&&(p?i.strokeRect(-_,v*Tt-g/2,_*2,g):i.fillRect(-_,v*Tt-g/2,_*2,g));i.restore()}},l=e.stroke*.24*Tt,u=f=>{let d=Ab(e,f.i)?.color;i.fillStyle=i.strokeStyle=d||e.color};if(e.shadow){let f=e.shadow*.12*Tt;i.fillStyle=i.strokeStyle=e.shadowColor,i.lineWidth=Math.max(l,1);for(let d=1;d<=8;d++)o(p=>{l&&i.strokeText(p,f*d/8,f*d/8),i.fillText(p,f*d/8,f*d/8)}),c(f*d/8,f*d/8)}let h=f=>{l&&!f&&(i.strokeStyle=e.strokeColor,i.lineWidth=l,o(d=>i.strokeText(d,0,0)),c(0,0,!0)),f?(i.strokeStyle=e.color,i.lineWidth=Math.max(l,.035*Tt),o((d,p)=>{e.parts&&u(p),i.strokeText(d,0,0)}),c(0,0,!0)):(i.fillStyle=e.color,o((d,p)=>{e.parts&&u(p),i.fillText(d,0,0)}),i.fillStyle=e.color,c())};if(e.repeat){let{count:f,x:d,y:p,fade:x,hollow:m}=e.repeat,g=i.globalAlpha;for(let _=f-1;_;_--)i.save(),i.translate(d*_*Tt,p*_*Tt),i.globalAlpha=g*(1-x*_/f),h(m||e.outline),i.restore()}h(e.outline),i.restore()}var Rb=(i,e,t=-Math.PI/2)=>n=>{for(let s=0;s<i*2;s++){let r=s%2?e:1,a=t+s*Math.PI/i;n.lineTo(.5+Math.cos(a)*r/2,.5+Math.sin(a)*r/2)}},Cb=i=>e=>i.forEach(([t,n])=>e.lineTo(t,n)),pA={rect:["Rectangle",i=>i.rect(0,0,1,1)],round:["Rounded",(i,e,t)=>{let n=Math.min(e,t)*.18;i.roundRect(0,0,1,1,[{x:n/e,y:n/t}])}],ellipse:["Ellipse",i=>i.ellipse(.5,.5,.5,.5,0,0,7)],triangle:["Triangle",Cb([[.5,0],[1,1],[0,1]])],star:["Star",Rb(5,.42)],burst:["Burst",Rb(16,.72)],line:["Line",i=>i.rect(0,0,1,1)],ring:["Ring",i=>{i.ellipse(.5,.5,.5,.5,0,0,Math.PI*2),i.moveTo(.92,.5),i.ellipse(.5,.5,.42,.42,0,0,Math.PI*2,!0)}],bolt:["Bolt",Cb([[.62,0],[.08,.58],[.44,.58],[.34,1],[.92,.38],[.54,.38]])],sigil:["Sigil",i=>{let e=[];for(let t=0;t<8;t++){let n=t*Math.PI/4-Math.PI/2,s=n+Math.PI/8,r=t%2?.6:1;e.push([n-.09,.34],[n,r],[n+.09,.34],[s,.16])}for(let[t,n]of e)i.lineTo(.5+Math.cos(t)*n/2,.5+Math.sin(t)*n/2)}]};function mA(i,e,t,n){i.save(),i.scale(t,n),i.beginPath(),pA[e.shape][1](i,t,n),i.closePath(),i.fillStyle=e.color,i.fill("evenodd"),i.restore()}function gA(i,e,t,n,s){let r=e.scale*s;if(i.fillStyle=i.strokeStyle=e.color,e.texture==="halftone"){let a=Math.max(2,r*.5);i.beginPath();for(let o=0,c=a/2;c<n+a;c+=a*.866,o++)for(let l=o%2?a/2:0;l<t+a;l+=a){let u=a*.62*Math.min(1,Math.max(0,c/n*1.05));u>.2&&(i.moveTo(l+u,c),i.arc(l,c,u,0,7))}i.fill()}else if(e.texture==="stripes")for(let a=0;a<n;a+=r*2)i.fillRect(0,a,t,r);else if(e.texture==="checker")for(let a=0,o=0;a<n;a+=r,o++)for(let c=o%2?r:0;c<t;c+=r*2)i.fillRect(c,a,r,r);else if(e.texture==="grid"){let a=Math.max(1,r*.06);for(let o=0;o<=t;o+=r)i.fillRect(o,0,a,n);for(let o=0;o<=n;o+=r)i.fillRect(0,o,t,a)}else{let a=i.createPattern(yr(e.texture==="grain"?"grain":"crack",e.texture==="grain"?.5:.35),"repeat"),o=(e.texture==="grain"?5:14)*r/512;a.setTransform(new DOMMatrix(e.texture==="grain"?[o,0,0,o,0,0]:[o*.12,0,o*.3,o*2.4,0,0])),i.fillStyle=a,i.fillRect(0,0,t,n),i.globalCompositeOperation="source-in",i.fillStyle=e.color,i.fillRect(0,0,t,n)}}var zr=new Map,nh=0,bA=i=>{let{x:e,y:t,r:n,opacity:s,blend:r,visible:a,locked:o,group:c,name:l,panel:u,flipX:h,flipY:f,ratio:d,id:p,...x}=i;return JSON.stringify(x)};function xA(i,e,t,n=4096){let s=Math.min(1,n/(i.w*e),n/(i.h*e)),r=Math.max(1,Math.round(i.w*e*s)),a=Math.max(1,Math.round(i.h*e*s)),o=null;if(i.type==="art"&&!(o=t(i.art)))return null;let c=i.type==="design",l=c?t.stamp?.(i.design):0;if(c&&!(o=t(i.design)))return null;let u=bA(i)+"|"+r+"|"+a,h=zr.get(u);if(h&&h.stamp!==l&&(zr.delete(u),nh-=h.art.width*h.art.height,h=null),h)return zr.delete(u),zr.set(u,h),h;let f=Xt(r,a),d=f.getContext("2d",{willReadFrequently:["embroidery","puff","metallic","reflective","chenille","patch","flock","applique","wornstitch"].includes(i.effect.type)||!!i.inks});if(d.imageSmoothingQuality="high",i.type==="art"||c){let p=o,x=o.width,m=o.height;for(;x>r*2&&m>a*2;){let g=Xt(x/2,m/2),_=g.getContext("2d");_.imageSmoothingQuality="high",_.drawImage(p,0,0,g.width,g.height),p=g,x=g.width,m=g.height}d.drawImage(p,0,0,r,a),i.inks&&_b(d,r,a,i.inks),i.tint&&(d.globalCompositeOperation="source-in",d.fillStyle=i.tint,d.fillRect(0,0,r,a),d.globalCompositeOperation="source-over")}else i.type==="text"?Eb(d,i.text,r,a):i.type==="shape"?mA(d,i,r,a):i.type==="fill"?(d.fillStyle=i.color,d.fillRect(0,0,r,a)):gA(d,i,r,a,r/i.w);h={...vb(f,i.effect,r/i.w),stamp:l},zr.set(u,h),nh+=r*a;for(let[p,x]of zr){if(nh<4e7||p===u)break;zr.delete(p),nh-=x.art.width*x.art.height}return h}function _A(i){let e=1e9,t=1e9,n=-1e9,s=-1e9;for(let r of i){let a=r.r*Math.PI/180,o=Math.abs(Math.cos(a)),c=Math.abs(Math.sin(a)),l=(r.w*o+r.h*c)/2,u=(r.w*c+r.h*o)/2;e=Math.min(e,r.x-l),n=Math.max(n,r.x+l),t=Math.min(t,r.y-u),s=Math.max(s,r.y+u)}return{x0:e,y0:t,x1:n,y1:s}}var Pb=[4,6,8,10,13,16,20,25,32,40,50,64,80,100,128,160,200];function Ib(i,e,t){let n=_A(i),s=Math.max(e.x0,n.x0)-.3,r=Math.min(e.x1,n.x1)+.3,a=Math.max(e.y0,n.y0)-.3,o=Math.min(e.y1,n.y1)+.3;if(r<=s+.6||o<=a+.6)return null;let c=t/Math.max(r-s,o-a),l=Pb.filter(u=>u<=c).at(-1)||Pb[0];return{ppcm:l,x0:Math.floor(s*l)/l,y1:Math.ceil(o*l)/l}}var ja=null;function Lb(i,e,t,n,s,r){let a=i.getContext("2d"),o=e?.getContext("2d"),{ppcm:c}=n,l=i.width,u=i.height;a.setTransform(1,0,0,1,0,0),a.clearRect(0,0,l,u),o&&(o.setTransform(1,0,0,1,0,0),o.globalAlpha=1,o.fillStyle="#000",o.fillRect(0,0,l,u));let h=0;for(let f of t){let d=xA(f,c,r);if(!d){h++;continue}let p=(x,m)=>{x.save(),x.setTransform(1,0,0,1,(f.x-n.x0)*c,(n.y1-f.y)*c),x.rotate(f.r*Math.PI/180),x.scale(f.flipX?-1:1,f.flipY?-1:1),x.imageSmoothingQuality="high",x.drawImage(m,-f.w*c/2,-f.h*c/2,f.w*c,f.h*c),x.restore()};if(f.blend==="normal")a.globalAlpha=f.opacity,p(a,d.art),a.globalAlpha=1;else{(!ja||ja.width!==l||ja.height!==u)&&(ja=Xt(l,u));let x=ja.getContext("2d");x.setTransform(1,0,0,1,0,0),x.globalCompositeOperation="source-over",x.globalAlpha=1,x.fillStyle=s,x.fillRect(0,0,l,u),x.drawImage(i,0,0),x.globalCompositeOperation=f.blend,p(x,d.art),x.globalCompositeOperation="destination-in",p(x,d.art),x.globalCompositeOperation="source-over",a.globalAlpha=f.opacity,a.drawImage(ja,0,0),a.globalAlpha=1}o&&(o.globalAlpha=f.opacity,p(o,d.fx),o.globalAlpha=1)}return h}var yA={inked:{id:"inked",garment:"tee",look:"Model with tattooed arms",cloth:"mockup-person-inked-tee.glb",body:"mockup-person-inked.glb",height:1.18,width:1.06,middle:.05,floor:-1.215,poses:{pocket:"Hand in pocket",relaxed:"Relaxed",open:"Arms out"}}},vA={},SA=(i,e)=>vA[i.id+e]||=e==="open"?{...i,pose:e}:{...i,pose:e,cloth:i.cloth.replace("-tee","-"+e+"-tee"),shape:i.body.replace(".glb","-"+e+".glb")},Fb=i=>{let e=yA[i.scene.person];return e&&e.garment===i.garment?SA(e,e.poses[i.scene.pose]?i.scene.pose:"open"):null};function MA(){let i=new gn({roughness:.62,metalness:0,specularIntensity:.45});return i.normalScale.set(.8,.8),i}var Db=.42;function Ob(i,e,t,n){let s=n(new Fe(e.sky[0]).multiplyScalar(e.sky[1]*1.1*t.ambient).add(new Fe(e.ground[0]).multiplyScalar(e.ground[1]*.35*t.ambient)).add(new Fe(e.key[0]).multiplyScalar(e.key[1]*.17*t.intensity)),t.temp);for(let{material:r,cloth:a}of i)a||(r.emissive.copy(s).multiplyScalar(Db),r.color.setScalar(1-Db))}function Ub(i,e,t){for(let n of i)n.cloth&&n.material.color.set(e.colors[t(n.cloth)]).multiplyScalar(.5)}var bp={low:!1},Nb={},kb=i=>i==="neck"||i==="hair"?"head":i;async function Bb(i,e,t){let n=new zs,s=async(l,u)=>{let h=await n.loadAsync(t+l);return h.flipY=!1,h.anisotropy=8,u&&(h.colorSpace=tn),h},r=i.body.replace(".glb",""),a=await e.loadAsync(t+(i.shape||i.body)),o=[];a.scene.updateMatrixWorld(!0),a.scene.traverse(l=>{if(l.isMesh){let u=l.geometry.attributes.position,h=new Float32Array(u.count*3);for(let d=0;d<u.count;d++)h[d*3]=u.getX(d),h[d*3+1]=u.getY(d),h[d*3+2]=u.getZ(d);let f=l.quaternion.clone();l.quaternion.identity(),l.updateMatrix(),l.geometry.setAttribute("position",new pn(h,3)),l.geometry.applyMatrix4(l.matrix),l.geometry.computeBoundingSphere(),o.push({name:l.name,geometry:l.geometry,turn:f})}});let c=bp.low?"-small":"";for(let l of o){if(l.name.startsWith("cloth-")){l.cloth=l.name.slice(6),l.material=new gn({roughness:.95,side:Wn});continue}let u=kb(l.name),h=Nb[i.id]||=new Map;h.has(u)||h.set(u,(async()=>{let[f,d]=await Promise.all([s(r+"-"+u+c+".webp",!0),s(r+"-"+u+"-normal"+c+".webp")]),p=MA();return p.map=f,p.normalMap=d,u==="head"&&(p.normalMapType=zu),p.emissiveMap=f,p})())}for(let l of o)l.cloth||(l.material=await Nb[i.id].get(kb(l.name)));return o}var xp={soft:{name:"Soft studio",sky:["#dfe3ea",.62],ground:["#8d8f96",.42],key:["#fffaf5",2.1],panels:[["key",-42,30,5,6,"#fffaf4",5],["fill",55,8,4,6,"#eaf1ff",1.6],["rim",160,35,5,3,"#ffffff",4],["fill",0,85,7,7,"#ffffff",1.4]]},bright:{name:"Bright catalog",sky:["#ffffff",.95],ground:["#d9dade",.75],key:["#ffffff",1.5],panels:[["key",-35,25,7,7,"#ffffff",4],["fill",35,25,7,7,"#ffffff",3.4],["fill",0,85,8,8,"#ffffff",2.4],["rim",180,30,6,4,"#ffffff",2]]},dark:{name:"Dark streetwear",sky:["#2b2f38",.42],ground:["#131417",.3],key:["#eef3ff",2.7],panels:[["key",-58,36,3,6,"#eef4ff",9],["rim",140,24,2,7,"#d8e6ff",14],["rim",-145,22,2,7,"#d8e6ff",9],["fill",40,0,4,5,"#7f8ea8",.9]]},daylight:{name:"Daylight",sky:["#bcd6f5",.95],ground:["#a59c8e",.5],key:["#fff2dc",3],panels:[["key",-50,50,3,3,"#fff0d6",12],["fill",60,40,8,6,"#d4e6ff",1.4]]},golden:{name:"Golden hour",sky:["#f0b98a",.55],ground:["#6b4a3c",.45],key:["#ffb469",3.4],panels:[["key",-72,14,4,4,"#ffb061",13],["fill",70,20,6,6,"#9db4e8",1],["rim",165,16,5,3,"#ffc890",7]]},industrial:{name:"Industrial",sky:["#7b8a8c",.4],ground:["#33383a",.35],key:["#dcefe9",2.3],panels:[["key",-20,72,1,8,"#e4fff4",11],["fill",25,72,1,8,"#e4fff4",9],["rim",150,40,1,7,"#cfe9ff",9],["fill",-80,5,3,6,"#8fb0a8",1]]},underground:{name:"Underground",sky:["#1d2622",.4],ground:["#0c0f0e",.25],key:["#c9ffdf",2.2],panels:[["key",10,78,3,3,"#d7ffe6",14],["rim",-150,12,1,7,"#7dffb8",7],["rim",155,12,1,7,"#ffd27d",8]]},neon:{name:"Neon",sky:["#241a38",.5],ground:["#0c0a18",.4],key:["#cfe0ff",1.4],panels:[["key",-65,10,1.6,8,"#ff2fa0",15],["fill",65,10,1.6,8,"#1f8cff",17],["rim",160,25,2,7,"#8a5bff",11],["fill",0,60,4,3,"#ffffff",2.4]]},editorial:{name:"High contrast",sky:["#3a3b3e",.32],ground:["#0f1012",.2],key:["#ffffff",4.2],panels:[["key",-66,28,3,5,"#ffffff",12],["rim",125,30,2,6,"#ffffff",7]]},flash:{name:"Product flash",sky:["#777b82",.45],ground:["#4a4c50",.35],key:["#ffffff",3.4],front:!0,flash:1.7,panels:[["key",0,8,2.4,2.4,"#ffffff",14],["fill",0,80,6,6,"#ffffff",1]]}},Ka=(i,e)=>{let t=i.clone();return t.r*=1+.28*e,t.g*=1+.04*e,t.b*=1-.34*e,t};function zb(i,{ambient:e=1,fill:t=1,rim:n=1,temp:s=0}){let r=xp[i],a=new Pr,o=new Ko(20,24,16),c=new Float32Array(o.attributes.position.count*3),l=Ka(new Fe(r.sky[0]).multiplyScalar(r.sky[1]*e),s),u=Ka(new Fe(r.ground[0]).multiplyScalar(r.ground[1]*e),s),h=new Fe;for(let f=0;f<c.length/3;f++){let d=o.attributes.position.getY(f)/20;h.lerpColors(u,l,Math.min(1,Math.max(0,d*.9+.5))),h.toArray(c,f*3)}o.setAttribute("color",new jt(c,3)),a.add(new It(o,new $n({vertexColors:!0,side:Sn})));for(let[f,d,p,x,m,g,_]of r.panels){let v=new It(new ks(x,m),new $n({color:Ka(new Fe(g).multiplyScalar(_*(f==="fill"?t:f==="rim"?n:1)),s),side:2})),y=d*Math.PI/180,S=p*Math.PI/180;v.position.set(Math.sin(y)*Math.cos(S)*8,Math.sin(S)*8,Math.cos(y)*Math.cos(S)*8),v.lookAt(0,0,0),a.add(v)}return a}var Gb=i=>i.traverse(e=>{e.isMesh&&(e.geometry.dispose(),e.material.dispose())});var Ya=Math.pow(2,-24),Sc=Symbol("SKIP_GENERATION"),ih={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[Sc]:!1};function zt(i,e,t){return t.min.x=e[i],t.min.y=e[i+1],t.min.z=e[i+2],t.max.x=e[i+3],t.max.y=e[i+4],t.max.z=e[i+5],t}function Mc(i){let e=-1,t=-1/0;for(let n=0;n<3;n++){let s=i[n+3]-i[n];s>t&&(t=s,e=n)}return e}function _p(i,e,t){for(let n=0;n<3;n++){let s=e[i+2*n],r=e[i+2*n+1],a=s-r,o=s+r;a<t[n]&&(t[n]=a),o>t[n+3]&&(t[n+3]=o)}}function sh(i){let e=i[3]-i[0],t=i[4]-i[1],n=i[5]-i[2];return 2*(e*t+t*n+n*e)}function xt(i,e){return e[i+15]===65535}function Lt(i,e){return e[i+6]}function Ft(i,e){return e[i+14]}function At(i){return i+8}function Et(i,e){let t=e[i+6];return i+t*8}function Ja(i,e){return e[i+7]}function rh(i,e,t,n,s){let r=1/0,a=1/0,o=1/0,c=-1/0,l=-1/0,u=-1/0,h=1/0,f=1/0,d=1/0,p=-1/0,x=-1/0,m=-1/0,g=i.offset||0;for(let _=(e-g)*6,v=(e+t-g)*6;_<v;_+=6){let y=i[_+0],S=i[_+1],w=y-S,b=y+S;w<r&&(r=w),b>c&&(c=b),y<h&&(h=y),y>p&&(p=y);let M=i[_+2],R=i[_+3],T=M-R,P=M+R;T<a&&(a=T),P>l&&(l=P),M<f&&(f=M),M>x&&(x=M);let L=i[_+4],D=i[_+5],k=L-D,z=L+D;k<o&&(o=k),z>u&&(u=z),L<d&&(d=L),L>m&&(m=L)}n[0]=r,n[1]=a,n[2]=o,n[3]=c,n[4]=l,n[5]=u,s[0]=h,s[1]=f,s[2]=d,s[3]=p,s[4]=x,s[5]=m}var gs=8,vp=8,yp=new Int32Array(gs),ms=new Float32Array(gs*6),Za=new Float32Array(gs*6),Hi=new Float32Array(6),ah=new Float32Array(6),lr=new Int32Array(vp),Vb=new Float32Array(vp*6);function AA(i,e,t,n){for(let s=0;s<3;s++){let r=e[i+2*s],a=e[i+2*s+1],o=r-a,c=r+a;o<t[n+s]&&(t[n+s]=o),c>t[n+s+3]&&(t[n+s+3]=c)}}function Wb(i,e){let t=i[e+3]-i[e],n=i[e+4]-i[e+1],s=i[e+5]-i[e+2];return 2*(t*n+n*s+s*t)}function qb(i,e,t,n,s,r){let a=-1,o=0;if(r===0)a=Mc(e),a!==-1&&(o=(e[a]+e[a+3])/2);else if(r===1)a=Mc(i),a!==-1&&(o=EA(t,n,s,a));else if(r===2){let c=sh(i),l=1.25*s,u=t.offset||0,h=(n-u)*6,f=(n+s-u)*6;for(let d=0;d<3;d++){let p=e[d],g=(e[d+3]-p)/gs;if(s<vp){for(let _=0;_<s;_++){let v=h+_*6,y=t[v+2*d],S=_;for(;S>0&&t[lr[S-1]+2*d]>y;)lr[S]=lr[S-1],S--;lr[S]=v}for(let _=0;_<3;_++)Hi[_]=1/0,Hi[_+3]=-1/0,ah[_]=1/0,ah[_+3]=-1/0;for(let _=s-1;_>=0;_--)_p(lr[_],t,ah),Vb.set(ah,_*6);for(let _=0;_<s-1;_++){_p(lr[_],t,Hi);let v=t[lr[_+1]+2*d];if(t[lr[_]+2*d]===v)continue;let y=_+1,S=s-y,w=sh(Hi)/c,b=Wb(Vb,y*6)/c,M=1+1.25*(w*y+b*S);M<l&&(a=d,l=M,o=v)}}else{for(let y=0;y<gs;y++){yp[y]=0;for(let S=0;S<3;S++)ms[y*6+S]=1/0,ms[y*6+S+3]=-1/0}for(let y=h;y<f;y+=6){let b=~~((t[y+2*d]-p)/g);b>=gs&&(b=gs-1),yp[b]++,AA(y,t,ms,b*6)}let _=(gs-1)*6;for(let y=0;y<6;y++)Za[_+y]=ms[_+y];for(let y=gs-2;y>=0;y--){let S=y*6,w=S+6;for(let b=0;b<3;b++)Za[S+b]=Math.min(ms[S+b],Za[w+b]),Za[S+b+3]=Math.max(ms[S+b+3],Za[w+b+3])}let v=0;for(let y=0;y<gs-1;y++){let S=y*6,w=yp[y];if(w!==0)for(let P=0;P<3;P++)v===0?(Hi[P]=ms[S+P],Hi[P+3]=ms[S+P+3]):(Hi[P]=Math.min(Hi[P],ms[S+P]),Hi[P+3]=Math.max(Hi[P+3],ms[S+P+3]));v+=w;let b=0,M=0;v!==0&&(b=sh(Hi)/c);let R=s-v;R!==0&&(M=Wb(Za,S+6)/c);let T=1+1.25*(b*v+M*R);T<l&&(a=d,l=T,o=p+g+y*g)}}}}else typeof r=="function"?{axis:a,pos:o}=r(i,e,t,n,s,t.offset):console.warn(`BVH: Invalid build strategy value ${r} used.`);return{axis:a,pos:o}}function EA(i,e,t,n){let s=0,r=i.offset;for(let a=e,o=e+t;a<o;a++)s+=i[(a-r)*6+n*2];return s/t}function Xb(i,e,t,n,s,r){let a=n,o=n+s-1,c=r.pos,l=r.axis*2,u=t.offset||0;for(;;){for(;a<=o&&t[(a-u)*6+l]<c;)a++;for(;a<=o&&t[(o-u)*6+l]>=c;)o--;if(a<o){for(let h=0;h<e;h++){let f=i[a*e+h];i[a*e+h]=i[o*e+h],i[o*e+h]=f}for(let h=0;h<6;h++){let f=a-u,d=o-u,p=t[f*6+h];t[f*6+h]=t[d*6+h],t[d*6+h]=p}a++,o--}else return a}}var RA=Math.pow(2,32),$a=new Float32Array(6),oh=new Float32Array(6);function CA(i,e,t,n,s,r){let{maxDepth:a,verbose:o,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:u,onProgress:h,useSharedArrayBuffer:f=!1}=s,d=i.primitiveBuffer,p=i.primitiveBufferStride,x=f?SharedArrayBuffer:ArrayBuffer,m=new x(32*Math.max(1,2*Math.ceil(n)-1)),g=new Float32Array(m),_=new Uint32Array(m),v=new Uint16Array(m),y=0,S=!1;return rh(e,t,n,$a,oh),M(t,n,0),m.slice(0,y*32);function w(R){h&&h((R-r.offset)/r.count)}function b(R,T,P){let L=R*2;_[R+6]=T,v[L+14]=P,v[L+15]=65535,w(T+P)}function M(R,T,P){let L=y++,D=L*8;g.set($a,D),!S&&P>=a&&(S=!0,o&&console.warn(`BVH: Max depth of ${a} reached when generating BVH. Consider increasing maxDepth.`));let k=T>l;if(T<=c&&!k||P>=a){b(D,R,T);return}let z=qb($a,oh,e,R,T,u),j=z.axis===-1?-1:Xb(d,p,e,R,T,z);if(z.axis===-1||j===R||j===R+T){if(!k){b(D,R,T);return}z.axis=Math.max(0,Mc($a)),j=R+Math.max(1,Math.floor(T/2))}_[D+7]=z.axis;let W=j-R;rh(e,R,W,$a,oh),M(R,W,P+1);let O=y-L;if(O>RA)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");_[D+6]=O;let H=T-W;rh(e,j,H,$a,oh),M(j,H,P+1)}}function jb(i,e){let t=i.getRootRanges(e.range),n=t[0],s=t[t.length-1],r={offset:n.offset,count:s.offset+s.count-n.offset},a=new Float32Array(6*r.count);a.offset=r.offset,i.computePrimitiveBounds(r.offset,r.count,a),i._roots=t.map(o=>CA(i,a,o.offset,o.count,e,r))}var ur=class{constructor(e){this._getNewPrimitive=e,this._primitives=[]}getPrimitive(){let e=this._primitives;return e.length===0?this._getNewPrimitive():e.pop()}releasePrimitive(e){this._primitives.push(e)}};var Sp=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let e=[],t=null;this.setBuffer=n=>{t&&e.push(t),t=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{t=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,e.length!==0&&this.setBuffer(e.pop())}}},bt=new Sp;var hr,eo,Qa=[],ch=new ur(()=>new vt);function Kb(i,e,t,n,s,r){hr=ch.getPrimitive(),eo=ch.getPrimitive(),Qa.push(hr,eo),bt.setBuffer(i._roots[e]);let a=Mp(0,i.geometry,t,n,s,r);bt.clearBuffer(),ch.releasePrimitive(hr),ch.releasePrimitive(eo),Qa.pop(),Qa.pop();let o=Qa.length;return o>0&&(eo=Qa[o-1],hr=Qa[o-2]),a}function Mp(i,e,t,n,s=null,r=0,a=0){let{float32Array:o,uint16Array:c,uint32Array:l}=bt,u=i*2;if(xt(u,c)){let f=Lt(i,l),d=Ft(u,c);return zt(i,o,hr),n(f,d,!1,a,r+i/8,hr)}else{let T=function(L){let{uint16Array:D,uint32Array:k}=bt,z=L*2;for(;!xt(z,D);)L=At(L),z=L*2;return Lt(L,k)},P=function(L){let{uint16Array:D,uint32Array:k}=bt,z=L*2;for(;!xt(z,D);)L=Et(L,k),z=L*2;return Lt(L,k)+Ft(z,D)},f=At(i),d=Et(i,l),p=f,x=d,m,g,_,v;if(s&&(_=hr,v=eo,zt(p,o,_),zt(x,o,v),m=s(_),g=s(v),g<m)){p=d,x=f;let L=m;m=g,g=L,_=v}_||(_=hr,zt(p,o,_));let y=xt(p*2,c),S=t(_,y,m,a+1,r+p/8),w;if(S===2){let L=T(p),k=P(p)-L;w=n(L,k,!0,a+1,r+p/8,_)}else w=S&&Mp(p,e,t,n,s,r,a+1);if(w)return!0;v=eo,zt(x,o,v);let b=xt(x*2,c),M=t(v,b,g,a+1,r+x/8),R;if(M===2){let L=T(x),k=P(x)-L;R=n(L,k,!0,a+1,r+x/8,v)}else R=M&&Mp(x,e,t,n,s,r,a+1);return!!R}}var wc=new bt.constructor,lh=new bt.constructor,fr=new ur(()=>new vt),to=new vt,no=new vt,Tp=new vt,Ap=new vt,Ep=!1;function Yb(i,e,t,n){if(Ep)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");Ep=!0;let s=i._roots,r=e._roots,a,o=0,c=0,l=new ze().copy(t).invert();for(let u=0,h=s.length;u<h;u++){wc.setBuffer(s[u]),c=0;let f=fr.getPrimitive();zt(0,wc.float32Array,f),f.applyMatrix4(l);for(let d=0,p=r.length;d<p&&(lh.setBuffer(r[d]),a=Vi(0,0,t,l,n,o,c,0,0,f),lh.clearBuffer(),c+=r[d].byteLength/32,!a);d++);if(fr.releasePrimitive(f),wc.clearBuffer(),o+=s[u].byteLength/32,a)break}return Ep=!1,a}function Vi(i,e,t,n,s,r=0,a=0,o=0,c=0,l=null,u=!1){let h,f;u?(h=lh,f=wc):(h=wc,f=lh);let d=h.float32Array,p=h.uint32Array,x=h.uint16Array,m=f.float32Array,g=f.uint32Array,_=f.uint16Array,v=i*2,y=e*2,S=xt(v,x),w=xt(y,_),b=!1;if(w&&S)u?b=s(Lt(e,g),Ft(e*2,_),Lt(i,p),Ft(i*2,x),c,a+e/8,o,r+i/8):b=s(Lt(i,p),Ft(i*2,x),Lt(e,g),Ft(e*2,_),o,r+i/8,c,a+e/8);else if(w){let M=fr.getPrimitive();zt(e,m,M),M.applyMatrix4(t);let R=At(i),T=Et(i,p);zt(R,d,to),zt(T,d,no);let P=M.intersectsBox(to),L=M.intersectsBox(no);b=P&&Vi(e,R,n,t,s,a,r,c,o+1,M,!u)||L&&Vi(e,T,n,t,s,a,r,c,o+1,M,!u),fr.releasePrimitive(M)}else{let M=At(e),R=Et(e,g);zt(M,m,Tp),zt(R,m,Ap);let T=l.intersectsBox(Tp),P=l.intersectsBox(Ap);if(T&&P)b=Vi(i,M,t,n,s,r,a,o,c+1,l,u)||Vi(i,R,t,n,s,r,a,o,c+1,l,u);else if(T)if(S)b=Vi(i,M,t,n,s,r,a,o,c+1,l,u);else{let L=fr.getPrimitive();L.copy(Tp).applyMatrix4(t);let D=At(i),k=Et(i,p);zt(D,d,to),zt(k,d,no);let z=L.intersectsBox(to),j=L.intersectsBox(no);b=z&&Vi(M,D,n,t,s,a,r,c,o+1,L,!u)||j&&Vi(M,k,n,t,s,a,r,c,o+1,L,!u),fr.releasePrimitive(L)}else if(P)if(S)b=Vi(i,R,t,n,s,r,a,o,c+1,l,u);else{let L=fr.getPrimitive();L.copy(Ap).applyMatrix4(t);let D=At(i),k=Et(i,p);zt(D,d,to),zt(k,d,no);let z=L.intersectsBox(to),j=L.intersectsBox(no);b=z&&Vi(R,D,n,t,s,a,r,c,o+1,L,!u)||j&&Vi(R,k,n,t,s,a,r,c,o+1,L,!u),fr.releasePrimitive(L)}}return b}var uh=new class{constructor(){let i=null,e=null,t=null,n=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(r,a)=>{if(n)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=a,this.buffer=i=r._roots[a],this.uint16Array=t=new Uint16Array(i),this.uint32Array=e=new Uint32Array(i)},this.reset=()=>{this.root=null,this.buffer=i=null,this.uint16Array=t=null,this.uint32Array=e=null},this.getRangeStart=r=>{let a=r*2;for(;!xt(a,t);)r=At(r),a=r*2;return Lt(r,e)},this.getRangeEnd=r=>{let a=r*2;for(;!xt(a,t);)r=Et(r,e),a=r*2;return Lt(r,e)+Ft(a,t)};let s=(r,a,o)=>{let c=a*2,l=xt(c,t);if(!r(o,l,a)&&!l){let h=At(a),f=Et(a,e);s(r,h,o+1),s(r,f,o+1)}};this.traverseBuffer=r=>{if(n)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");n=!0;try{s(r,0,0)}finally{n=!1}},this.traverse=r=>{this.traverseBuffer((a,o,c)=>{if(o){let l=c*2,u=e[c+6],h=t[l+14];return r(a,o,new Float32Array(i,c*4,6),u,h)}else{let l=Ja(c,e);return r(a,o,new Float32Array(i,c*4,6),l)}})}}};var Jb="0.10.1";var Zb=new vt,io=new Float32Array(6);typeof window<"u"&&(window.__THREE_MESH_BVH__?console.warn("three-mesh-bvh: Multiple instances of three-mesh-bvh being imported."):window.__THREE_MESH_BVH__=Jb);var hh=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(e){e={...ih,...e},jb(this,e)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(e,t,n,s){let r=1/0,a=1/0,o=1/0,c=-1/0,l=-1/0,u=-1/0;for(let h=e,f=e+t;h<f;h++){this.writePrimitiveBounds(h,io,0);let[d,p,x,m,g,_]=io;d<r&&(r=d),m>c&&(c=m),p<a&&(a=p),g>l&&(l=g),x<o&&(o=x),_>u&&(u=_)}return n[s+0]=r,n[s+1]=a,n[s+2]=o,n[s+3]=c,n[s+4]=l,n[s+5]=u,n}computePrimitiveBounds(e,t,n){let s=n.offset||0;for(let r=e,a=e+t;r<a;r++){this.writePrimitiveBounds(r,io,0);let[o,c,l,u,h,f]=io,d=(o+u)/2,p=(c+h)/2,x=(l+f)/2,m=(u-o)/2,g=(h-c)/2,_=(f-l)/2,v=(r-s)*6;n[v+0]=d,n[v+1]=m+(Math.abs(d)+m)*Ya,n[v+2]=p,n[v+3]=g+(Math.abs(p)+g)*Ya,n[v+4]=x,n[v+5]=_+(Math.abs(x)+_)*Ya}return n}shiftPrimitiveOffsets(e){let t=this._indirectBuffer;if(t){if(t.BYTES_PER_ELEMENT===2&&t.some(n=>n+e>=2**16)){let n=t.buffer.constructor;t=new Uint32Array(new n(4*t.length)),t.set(this._indirectBuffer),this._indirectBuffer=t}for(let n=0,s=t.length;n<s;n++)t[n]+=e}else{let n=this._roots;for(let s=0;s<n.length;s++){let r=n[s],a=new Uint32Array(r),o=new Uint16Array(r),c=r.byteLength/32;for(let l=0;l<c;l++){let u=8*l,h=2*u;xt(h,o)&&(a[u+6]+=e)}}}}traverse(e,t=0){uh.setBVH(this,t),uh.traverse(e),uh.reset()}refit(){let e=this._roots;for(let t=0,n=e.length;t<n;t++){let s=e[t],r=new Uint32Array(s),a=new Uint16Array(s),o=new Float32Array(s),c=s.byteLength/32;for(let l=c-1;l>=0;l--){let u=l*8,h=u*2;if(xt(h,a)){let d=Lt(u,r),p=Ft(h,a);this.writePrimitiveRangeBounds(d,p,io,0),o.set(io,u)}else{let d=At(u),p=Et(u,r);for(let x=0;x<3;x++){let m=o[d+x],g=o[d+x+3],_=o[p+x],v=o[p+x+3];o[u+x]=m<_?m:_,o[u+x+3]=g>v?g:v}}}}}getBoundingBox(e){return e.makeEmpty(),this._roots.forEach(n=>{zt(0,new Float32Array(n),Zb),e.union(Zb)}),e}shapecast(e){let{boundsTraverseOrder:t,intersectsBounds:n,intersectsRange:s,intersectsPrimitive:r,scratchPrimitive:a,iterate:o}=e;if(s&&r){let h=s;s=(f,d,p,x,m)=>h(f,d,p,x,m)?!0:o(f,d,this,r,p,x,a)}else s||(r?s=(h,f,d,p)=>o(h,f,this,r,d,p,a):s=(h,f,d)=>d);let c=!1,l=0,u=this._roots;for(let h=0,f=u.length;h<f;h++){let d=u[h];if(c=Kb(this,h,n,s,t,l),c)break;l+=d.byteLength/32}return c}bvhcast(e,t,n){let{intersectsRanges:s}=n;return Yb(this,e,t,s)}};function $b(){return typeof SharedArrayBuffer<"u"}function Rp(i){return i.index?i.index.count:i.attributes.position.count}function dr(i){return Rp(i)/3}function IA(i,e=ArrayBuffer){return i>65535?new Uint32Array(new e(4*i)):new Uint16Array(new e(2*i))}function Qb(i,e){if(!i.index){let t=i.attributes.position.count,n=e.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,s=IA(t,n);i.setIndex(new jt(s,1));for(let r=0;r<t;r++)s[r]=r}}function LA(i,e,t){let n=Rp(i)/t,s=e||i.drawRange,r=s.start/t,a=(s.start+s.count)/t,o=Math.max(0,r),c=Math.min(n,a)-o;return{offset:Math.floor(o),count:Math.floor(c)}}function DA(i,e){return i.groups.map(t=>({offset:t.start/e,count:t.count/e}))}function Cp(i,e,t){let n=LA(i,e,t),s=DA(i,t);if(!s.length)return[n];let r=[],a=n.offset,o=n.offset+n.count,c=Rp(i)/t,l=[];for(let f of s){let{offset:d,count:p}=f,x=d,m=isFinite(p)?p:c-d,g=d+m;x<o&&g>a&&(l.push({pos:Math.max(a,x),isStart:!0}),l.push({pos:Math.min(o,g),isStart:!1}))}l.sort((f,d)=>f.pos!==d.pos?f.pos-d.pos:f.type==="end"?-1:1);let u=0,h=null;for(let f of l){let d=f.pos;u!==0&&d!==h&&r.push({offset:h,count:d-h}),u+=f.isStart?1:-1,h=d}return r}function NA(i,e){let t=i[i.length-1],n=t.offset+t.count>2**16,s=i.reduce((l,u)=>l+u.count,0),r=n?4:2,a=e?new SharedArrayBuffer(s*r):new ArrayBuffer(s*r),o=n?new Uint32Array(a):new Uint16Array(a),c=0;for(let l=0;l<i.length;l++){let{offset:u,count:h}=i[l];for(let f=0;f<h;f++)o[c+f]=u+f;c+=h}return o}var fh=class extends hh{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(e){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(e){}constructor(e,t={}){if(e.isBufferGeometry){if(e.index&&e.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(t.useSharedArrayBuffer&&!$b())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=e,this.resolvePrimitiveIndex=t.indirect?n=>this._indirectBuffer[n]:n=>n,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,t={...ih,...t},t[Sc]||this.init(t)}init(e){let{geometry:t,primitiveStride:n}=this;if(e.indirect){let s=Cp(t,e.range,n),r=NA(s,e.useSharedArrayBuffer);this._indirectBuffer=r}else Qb(t,e);super.init(e),!t.boundingBox&&e.setBoundingBox&&(t.boundingBox=this.getBoundingBox(new vt))}getRootRanges(e){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:Cp(this.geometry,e,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var Mi=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(e,t){let n=1/0,s=-1/0;for(let r=0,a=e.length;r<a;r++){let c=e[r][t];n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}setFromPoints(e,t){let n=1/0,s=-1/0;for(let r=0,a=t.length;r<a;r++){let o=t[r],c=e.dot(o);n=c<n?c:n,s=c>s?c:s}this.min=n,this.max=s}isSeparated(e){return this.min>e.max||e.min>this.max}};Mi.prototype.setFromBox=(function(){let i=new N;return function(t,n){let s=n.min,r=n.max,a=1/0,o=-1/0;for(let c=0;c<=1;c++)for(let l=0;l<=1;l++)for(let u=0;u<=1;u++){i.x=s.x*c+r.x*(1-c),i.y=s.y*l+r.y*(1-l),i.z=s.z*u+r.z*(1-u);let h=t.dot(i);a=Math.min(h,a),o=Math.max(h,o)}this.min=a,this.max=o}})();var kA=(function(){let i=new N,e=new N,t=new N;return function(s,r,a){let o=s.start,c=i,l=r.start,u=e;t.subVectors(o,l),i.subVectors(s.end,s.start),e.subVectors(r.end,r.start);let h=t.dot(u),f=u.dot(c),d=u.dot(u),p=t.dot(c),m=c.dot(c)*d-f*f,g,_;m!==0?g=(h*f-p*d)/m:g=0,_=(h+g*f)/d,a.x=g,a.y=_}})(),Tc=(function(){let i=new Ve,e=new N,t=new N;return function(s,r,a,o){kA(s,r,i);let c=i.x,l=i.y;if(c>=0&&c<=1&&l>=0&&l<=1){s.at(c,a),r.at(l,o);return}else if(c>=0&&c<=1){l<0?r.at(0,o):r.at(1,o),s.closestPointToPoint(o,!0,a);return}else if(l>=0&&l<=1){c<0?s.at(0,a):s.at(1,a),r.closestPointToPoint(a,!0,o);return}else{let u;c<0?u=s.start:u=s.end;let h;l<0?h=r.start:h=r.end;let f=e,d=t;if(s.closestPointToPoint(h,!0,e),r.closestPointToPoint(u,!0,t),f.distanceToSquared(h)<=d.distanceToSquared(u)){a.copy(f),o.copy(h);return}else{a.copy(u),o.copy(d);return}}}})(),ex=(function(){let i=new N,e=new N,t=new Jn,n=new Qn;return function(r,a){let{radius:o,center:c}=r,{a:l,b:u,c:h}=a;if(n.start=l,n.end=u,n.closestPointToPoint(c,!0,i).distanceTo(c)<=o||(n.start=l,n.end=h,n.closestPointToPoint(c,!0,i).distanceTo(c)<=o)||(n.start=u,n.end=h,n.closestPointToPoint(c,!0,i).distanceTo(c)<=o))return!0;let x=a.getPlane(t);if(Math.abs(x.distanceToPoint(c))<=o){let g=x.projectPoint(c,e);if(a.containsPoint(g))return!0}return!1}})();var FA=["x","y","z"],Ws=1e-15,tx=Ws*Ws;function Di(i){return Math.abs(i)<Ws}var On=class extends vi{constructor(...e){super(...e),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new N),this.satBounds=new Array(4).fill().map(()=>new Mi),this.points=[this.a,this.b,this.c],this.plane=new Jn,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Qn,this.needsUpdate=!0}intersectsSphere(e){return ex(e,this)}update(){let e=this.a,t=this.b,n=this.c,s=this.points,r=this.satAxes,a=this.satBounds,o=r[0],c=a[0];this.getNormal(o),c.setFromPoints(o,s);let l=r[1],u=a[1];l.subVectors(e,t),u.setFromPoints(l,s);let h=r[2],f=a[2];h.subVectors(t,n),f.setFromPoints(h,s);let d=r[3],p=a[3];d.subVectors(n,e),p.setFromPoints(d,s);let x=l.length(),m=h.length(),g=d.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,x<Ws?m<Ws||g<Ws?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(n)):m<Ws?g<Ws?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(e)):g<Ws&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(t)),this.plane.setFromNormalAndCoplanarPoint(o,e),this.needsUpdate=!1}};On.prototype.closestPointToSegment=(function(){let i=new N,e=new N,t=new Qn;return function(s,r=null,a=null){this.needsUpdate&&this.update();let{start:o,end:c}=s,l=this.points,u,h=1/0,f=this.plane.distanceToPoint(o),d=this.plane.distanceToPoint(c);if(f*d<0&&this.plane.intersectLine(s,i)!==null&&this.containsPoint(i))return r&&r.copy(i),a&&a.copy(i),0;for(let p=0;p<3;p++){let x=(p+1)%3;t.start.copy(l[p]),t.end.copy(l[x]),Tc(t,s,i,e),u=i.distanceToSquared(e),u<h&&(h=u,r&&r.copy(i),a&&a.copy(e))}return this.closestPointToPoint(o,i),u=o.distanceToSquared(i),u<h&&(h=u,r&&r.copy(i),a&&a.copy(o)),this.closestPointToPoint(c,i),u=c.distanceToSquared(i),u<h&&(h=u,r&&r.copy(i),a&&a.copy(c)),Math.sqrt(h)}})();On.prototype.intersectsTriangle=(function(){let i=new On,e=new Mi,t=new Mi,n=new N,s=new N,r=new N,a=new N,o=new Qn,c=new Qn,l=new N,u=new Ve,h=new Ve;function f(v,y,S,w){let b=n;!v.isDegenerateIntoPoint&&!v.isDegenerateIntoSegment?b.copy(v.plane.normal):b.copy(y.plane.normal);let M=v.satBounds,R=v.satAxes;for(let L=1;L<4;L++){let D=M[L],k=R[L];if(e.setFromPoints(k,y.points),D.isSeparated(e)||(a.copy(b).cross(k),e.setFromPoints(a,v.points),t.setFromPoints(a,y.points),e.isSeparated(t)))return!1}let T=y.satBounds,P=y.satAxes;for(let L=1;L<4;L++){let D=T[L],k=P[L];if(e.setFromPoints(k,v.points),D.isSeparated(e)||(a.crossVectors(b,k),e.setFromPoints(a,v.points),t.setFromPoints(a,y.points),e.isSeparated(t)))return!1}return S&&(w||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),S.start.set(0,0,0),S.end.set(0,0,0)),!0}function d(v,y,S,w,b,M,R,T,P,L,D){let k=R/(R-T);L.x=w+(b-w)*k,D.start.subVectors(y,v).multiplyScalar(k).add(v),k=R/(R-P),L.y=w+(M-w)*k,D.end.subVectors(S,v).multiplyScalar(k).add(v)}function p(v,y,S,w,b,M,R,T,P,L,D){if(b>0)d(v.c,v.a,v.b,w,y,S,P,R,T,L,D);else if(M>0)d(v.b,v.a,v.c,S,y,w,T,R,P,L,D);else if(T*P>0||R!=0)d(v.a,v.b,v.c,y,S,w,R,T,P,L,D);else if(T!=0)d(v.b,v.a,v.c,S,y,w,T,R,P,L,D);else if(P!=0)d(v.c,v.a,v.b,w,y,S,P,R,T,L,D);else return!0;return!1}function x(v,y,S,w){let b=y.degenerateSegment,M=v.plane.distanceToPoint(b.start),R=v.plane.distanceToPoint(b.end);return Di(M)?Di(R)?f(v,y,S,w):(S&&(S.start.copy(b.start),S.end.copy(b.start)),v.containsPoint(b.start)):Di(R)?(S&&(S.start.copy(b.end),S.end.copy(b.end)),v.containsPoint(b.end)):v.plane.intersectLine(b,n)!=null?(S&&(S.start.copy(n),S.end.copy(n)),v.containsPoint(n)):!1}function m(v,y,S){let w=y.a;return Di(v.plane.distanceToPoint(w))&&v.containsPoint(w)?(S&&(S.start.copy(w),S.end.copy(w)),!0):!1}function g(v,y,S){let w=v.degenerateSegment,b=y.a;return w.closestPointToPoint(b,!0,n),b.distanceToSquared(n)<tx?(S&&(S.start.copy(b),S.end.copy(b)),!0):!1}function _(v,y,S,w){if(v.isDegenerateIntoSegment)if(y.isDegenerateIntoSegment){let b=v.degenerateSegment,M=y.degenerateSegment,R=s,T=r;b.delta(R),M.delta(T);let P=n.subVectors(M.start,b.start),L=R.x*T.y-R.y*T.x;if(Di(L))return!1;let D=(P.x*T.y-P.y*T.x)/L,k=-(R.x*P.y-R.y*P.x)/L;if(D<0||D>1||k<0||k>1)return!1;let z=b.start.z+R.z*D,j=M.start.z+T.z*k;return Di(z-j)?(S&&(S.start.copy(b.start).addScaledVector(R,D),S.end.copy(b.start).addScaledVector(R,D)),!0):!1}else return y.isDegenerateIntoPoint?g(v,y,S):x(y,v,S,w);else{if(v.isDegenerateIntoPoint)return y.isDegenerateIntoPoint?y.a.distanceToSquared(v.a)<tx?(S&&(S.start.copy(v.a),S.end.copy(v.a)),!0):!1:y.isDegenerateIntoSegment?g(y,v,S):m(y,v,S);if(y.isDegenerateIntoPoint)return m(v,y,S);if(y.isDegenerateIntoSegment)return x(v,y,S,w)}}return function(y,S=null,w=!1){this.needsUpdate&&this.update(),y.isExtendedTriangle?y.needsUpdate&&y.update():(i.copy(y),i.update(),y=i);let b=_(this,y,S,w);if(b!==void 0)return b;let M=this.plane,R=y.plane,T=R.distanceToPoint(this.a),P=R.distanceToPoint(this.b),L=R.distanceToPoint(this.c);Di(T)&&(T=0),Di(P)&&(P=0),Di(L)&&(L=0);let D=T*P,k=T*L;if(D>0&&k>0)return!1;let z=M.distanceToPoint(y.a),j=M.distanceToPoint(y.b),W=M.distanceToPoint(y.c);Di(z)&&(z=0),Di(j)&&(j=0),Di(W)&&(W=0);let O=z*j,H=z*W;if(O>0&&H>0)return!1;s.copy(M.normal),r.copy(R.normal);let Z=s.cross(r),re=0,ae=Math.abs(Z.x),Te=Math.abs(Z.y);Te>ae&&(ae=Te,re=1),Math.abs(Z.z)>ae&&(re=2);let K=FA[re],ne=this.a[K],ce=this.b[K],he=this.c[K],Pe=y.a[K],at=y.b[K],we=y.c[K];if(p(this,ne,ce,he,D,k,T,P,L,u,o))return f(this,y,S,w);if(p(y,Pe,at,we,O,H,z,j,W,h,c))return f(this,y,S,w);if(u.y<u.x){let et=u.y;u.y=u.x,u.x=et,l.copy(o.start),o.start.copy(o.end),o.end.copy(l)}if(h.y<h.x){let et=h.y;h.y=h.x,h.x=et,l.copy(c.start),c.start.copy(c.end),c.end.copy(l)}return u.y<h.x||h.y<u.x?!1:(S&&(h.x>u.x?S.start.copy(c.start):S.start.copy(o.start),h.y<u.y?S.end.copy(c.end):S.end.copy(o.end)),!0)}})();On.prototype.distanceToPoint=(function(){let i=new N;return function(t){return this.closestPointToPoint(t,i),t.distanceTo(i)}})();On.prototype.distanceToTriangle=(function(){let i=new N,e=new N,t=["a","b","c"],n=new Qn,s=new Qn;return function(a,o=null,c=null){let l=o||c?n:null;if(this.intersectsTriangle(a,l,!0))return(o||c)&&(o&&l.getCenter(o),c&&l.getCenter(c)),0;let u=1/0;for(let h=0;h<3;h++){let f,d=t[h],p=a[d];this.closestPointToPoint(p,i),f=p.distanceToSquared(i),f<u&&(u=f,o&&o.copy(i),c&&c.copy(p));let x=this[d];a.closestPointToPoint(x,i),f=x.distanceToSquared(i),f<u&&(u=f,o&&o.copy(x),c&&c.copy(i))}for(let h=0;h<3;h++){let f=t[h],d=t[(h+1)%3];n.set(this[f],this[d]);for(let p=0;p<3;p++){let x=t[p],m=t[(p+1)%3];s.set(a[x],a[m]),Tc(n,s,i,e);let g=i.distanceToSquared(e);g<u&&(u=g,o&&o.copy(i),c&&c.copy(e))}}return Math.sqrt(u)}})();var rn=class{constructor(e,t,n){this.isOrientedBox=!0,this.min=new N,this.max=new N,this.matrix=new ze,this.invMatrix=new ze,this.points=new Array(8).fill().map(()=>new N),this.satAxes=new Array(3).fill().map(()=>new N),this.satBounds=new Array(3).fill().map(()=>new Mi),this.alignedSatBounds=new Array(3).fill().map(()=>new Mi),this.needsUpdate=!1,e&&this.min.copy(e),t&&this.max.copy(t),n&&this.matrix.copy(n)}set(e,t,n){this.min.copy(e),this.max.copy(t),this.matrix.copy(n),this.needsUpdate=!0}copy(e){this.min.copy(e.min),this.max.copy(e.max),this.matrix.copy(e.matrix),this.needsUpdate=!0}};rn.prototype.update=(function(){return function(){let e=this.matrix,t=this.min,n=this.max,s=this.points;for(let l=0;l<=1;l++)for(let u=0;u<=1;u++)for(let h=0;h<=1;h++){let f=1*l|2*u|4*h,d=s[f];d.x=l?n.x:t.x,d.y=u?n.y:t.y,d.z=h?n.z:t.z,d.applyMatrix4(e)}let r=this.satBounds,a=this.satAxes,o=s[0];for(let l=0;l<3;l++){let u=a[l],h=r[l],f=1<<l,d=s[f];u.subVectors(o,d),h.setFromPoints(u,s)}let c=this.alignedSatBounds;c[0].setFromPointsField(s,"x"),c[1].setFromPointsField(s,"y"),c[2].setFromPointsField(s,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();rn.prototype.intersectsBox=(function(){let i=new Mi;return function(t){this.needsUpdate&&this.update();let n=t.min,s=t.max,r=this.satBounds,a=this.satAxes,o=this.alignedSatBounds;if(i.min=n.x,i.max=s.x,o[0].isSeparated(i)||(i.min=n.y,i.max=s.y,o[1].isSeparated(i))||(i.min=n.z,i.max=s.z,o[2].isSeparated(i)))return!1;for(let c=0;c<3;c++){let l=a[c],u=r[c];if(i.setFromBox(l,t),u.isSeparated(i))return!1}return!0}})();rn.prototype.intersectsTriangle=(function(){let i=new On,e=new Array(3),t=new Mi,n=new Mi,s=new N;return function(a){this.needsUpdate&&this.update(),a.isExtendedTriangle?a.needsUpdate&&a.update():(i.copy(a),i.update(),a=i);let o=this.satBounds,c=this.satAxes;e[0]=a.a,e[1]=a.b,e[2]=a.c;for(let f=0;f<3;f++){let d=o[f],p=c[f];if(t.setFromPoints(p,e),d.isSeparated(t))return!1}let l=a.satBounds,u=a.satAxes,h=this.points;for(let f=0;f<3;f++){let d=l[f],p=u[f];if(t.setFromPoints(p,h),d.isSeparated(t))return!1}for(let f=0;f<3;f++){let d=c[f];for(let p=0;p<4;p++){let x=u[p];if(s.crossVectors(d,x),t.setFromPoints(s,e),n.setFromPoints(s,h),t.isSeparated(n))return!1}}return!0}})();rn.prototype.closestPointToPoint=(function(){return function(e,t){return this.needsUpdate&&this.update(),t.copy(e).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),t}})();rn.prototype.distanceToPoint=(function(){let i=new N;return function(t){return this.closestPointToPoint(t,i),t.distanceTo(i)}})();rn.prototype.distanceToBox=(function(){let i=["x","y","z"],e=new Array(12).fill().map(()=>new Qn),t=new Array(12).fill().map(()=>new Qn),n=new N,s=new N;return function(a,o=0,c=null,l=null){if(this.needsUpdate&&this.update(),this.intersectsBox(a))return(c||l)&&(a.getCenter(s),this.closestPointToPoint(s,n),a.clampPoint(n,s),c&&c.copy(n),l&&l.copy(s)),0;let u=o*o,h=a.min,f=a.max,d=this.points,p=1/0;for(let m=0;m<8;m++){let g=d[m];s.copy(g).clamp(h,f);let _=g.distanceToSquared(s);if(_<p&&(p=_,c&&c.copy(g),l&&l.copy(s),_<u))return Math.sqrt(_)}let x=0;for(let m=0;m<3;m++)for(let g=0;g<=1;g++)for(let _=0;_<=1;_++){let v=(m+1)%3,y=(m+2)%3,S=g<<v|_<<y,w=1<<m|g<<v|_<<y,b=d[S],M=d[w];e[x].set(b,M);let T=i[m],P=i[v],L=i[y],D=t[x],k=D.start,z=D.end;k[T]=h[T],k[P]=g?h[P]:f[P],k[L]=_?h[L]:f[L],z[T]=f[T],z[P]=g?h[P]:f[P],z[L]=_?h[L]:f[L],x++}for(let m=0;m<=1;m++)for(let g=0;g<=1;g++)for(let _=0;_<=1;_++){s.x=m?f.x:h.x,s.y=g?f.y:h.y,s.z=_?f.z:h.z,this.closestPointToPoint(s,n);let v=s.distanceToSquared(n);if(v<p&&(p=v,c&&c.copy(n),l&&l.copy(s),v<u))return Math.sqrt(v)}for(let m=0;m<12;m++){let g=e[m];for(let _=0;_<12;_++){let v=t[_];Tc(g,v,n,s);let y=n.distanceToSquared(s);if(y<p&&(p=y,c&&c.copy(n),l&&l.copy(s),y<u))return Math.sqrt(y)}}return Math.sqrt(p)}})();var Pp=class extends ur{constructor(){super(()=>new On)}},ti=new Pp;var Ac=new N,Ip=new N;function nx(i,e,t={},n=0,s=1/0){let r=n*n,a=s*s,o=1/0,c=null;if(i.shapecast({boundsTraverseOrder:u=>(Ac.copy(e).clamp(u.min,u.max),Ac.distanceToSquared(e)),intersectsBounds:(u,h,f)=>f<o&&f<a,intersectsTriangle:(u,h)=>{u.closestPointToPoint(e,Ac);let f=e.distanceToSquared(Ac);return f<o&&(Ip.copy(Ac),o=f,c=h),f<r}}),o===1/0)return null;let l=Math.sqrt(o);return t.point?t.point.copy(Ip):t.point=Ip.clone(),t.distance=l,t.faceIndex=c,t}var dh=parseInt("188")>=169,OA=parseInt("188")<=161,Gr=new N,Hr=new N,Vr=new N,ph=new Ve,mh=new Ve,gh=new Ve,ix=new N,sx=new N,rx=new N,Ec=new N;function UA(i,e,t,n,s,r,a,o){let c;if(r===Sn?c=i.intersectTriangle(n,t,e,!0,s):c=i.intersectTriangle(e,t,n,r!==Wn,s),c===null)return null;let l=i.origin.distanceTo(s);return l<a||l>o?null:{distance:l,point:s.clone()}}function ax(i,e,t,n,s,r,a,o,c,l,u){Gr.fromBufferAttribute(e,r),Hr.fromBufferAttribute(e,a),Vr.fromBufferAttribute(e,o);let h=UA(i,Gr,Hr,Vr,Ec,c,l,u);if(h){if(n){ph.fromBufferAttribute(n,r),mh.fromBufferAttribute(n,a),gh.fromBufferAttribute(n,o),h.uv=new Ve;let d=vi.getInterpolation(Ec,Gr,Hr,Vr,ph,mh,gh,h.uv);dh||(h.uv=d)}if(s){ph.fromBufferAttribute(s,r),mh.fromBufferAttribute(s,a),gh.fromBufferAttribute(s,o),h.uv1=new Ve;let d=vi.getInterpolation(Ec,Gr,Hr,Vr,ph,mh,gh,h.uv1);dh||(h.uv1=d),OA&&(h.uv2=h.uv1)}if(t){ix.fromBufferAttribute(t,r),sx.fromBufferAttribute(t,a),rx.fromBufferAttribute(t,o),h.normal=new N;let d=vi.getInterpolation(Ec,Gr,Hr,Vr,ix,sx,rx,h.normal);h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1),dh||(h.normal=d)}let f={a:r,b:a,c:o,normal:new N,materialIndex:0};if(vi.getNormal(Gr,Hr,Vr,f.normal),h.face=f,h.faceIndex=r,dh){let d=new N;vi.getBarycoord(Ec,Gr,Hr,Vr,d),h.barycoord=d}}return h}function ox(i){return i&&i.isMaterial?i.side:i}function so(i,e,t,n,s,r,a){let o=n*3,c=o+0,l=o+1,u=o+2,{index:h,groups:f}=i;i.index&&(c=h.getX(c),l=h.getX(l),u=h.getX(u));let{position:d,normal:p,uv:x,uv1:m}=i.attributes;if(Array.isArray(e)){let g=n*3;for(let _=0,v=f.length;_<v;_++){let{start:y,count:S,materialIndex:w}=f[_];if(g>=y&&g<y+S){let b=ox(e[w]),M=ax(t,d,p,x,m,c,l,u,b,r,a);if(M)if(M.faceIndex=n,M.face.materialIndex=w,s)s.push(M);else return M}}}else{let g=ox(e),_=ax(t,d,p,x,m,c,l,u,g,r,a);if(_)if(_.faceIndex=n,_.face.materialIndex=0,s)s.push(_);else return _}return null}function Kt(i,e,t,n){let s=i.a,r=i.b,a=i.c,o=e,c=e+1,l=e+2;t&&(o=t.getX(o),c=t.getX(c),l=t.getX(l)),s.x=n.getX(o),s.y=n.getY(o),s.z=n.getZ(o),r.x=n.getX(c),r.y=n.getY(c),r.z=n.getZ(c),a.x=n.getX(l),a.y=n.getY(l),a.z=n.getZ(l)}function cx(i,e,t,n,s,r,a,o){let{geometry:c,_indirectBuffer:l}=i;for(let u=n,h=n+s;u<h;u++)so(c,e,t,u,r,a,o)}function lx(i,e,t,n,s,r,a){let{geometry:o,_indirectBuffer:c}=i,l=1/0,u=null;for(let h=n,f=n+s;h<f;h++){let d;d=so(o,e,t,h,null,r,a),d&&d.distance<l&&(u=d,l=d.distance)}return u}function ux(i,e,t,n,s,r,a){let{geometry:o}=t,{index:c}=o,l=o.attributes.position;for(let u=i,h=e+i;u<h;u++){let f;if(f=u,Kt(a,f*3,c,l),a.needsUpdate=!0,n(a,f,s,r))return!0}return!1}function hx(i,e=null){e&&Array.isArray(e)&&(e=new Set(e));let t=i.geometry,n=t.index?t.index.array:null,s=t.attributes.position,r,a,o,c,l=0,u=i._roots;for(let f=0,d=u.length;f<d;f++)r=u[f],a=new Uint32Array(r),o=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(f,d,p=!1){let x=f*2;if(xt(x,o)){let m=Lt(f,a),g=Ft(x,o),_=1/0,v=1/0,y=1/0,S=-1/0,w=-1/0,b=-1/0;for(let M=3*m,R=3*(m+g);M<R;M++){let T=n[M],P=s.getX(T),L=s.getY(T),D=s.getZ(T);P<_&&(_=P),P>S&&(S=P),L<v&&(v=L),L>w&&(w=L),D<y&&(y=D),D>b&&(b=D)}return c[f+0]!==_||c[f+1]!==v||c[f+2]!==y||c[f+3]!==S||c[f+4]!==w||c[f+5]!==b?(c[f+0]=_,c[f+1]=v,c[f+2]=y,c[f+3]=S,c[f+4]=w,c[f+5]=b,!0):!1}else{let m=At(f),g=Et(f,a),_=p,v=!1,y=!1;if(e){if(!_){let T=m/8+d/32,P=g/8+d/32;v=e.has(T),y=e.has(P),_=!v&&!y}}else v=!0,y=!0;let S=_||v,w=_||y,b=!1;S&&(b=h(m,d,_));let M=!1;w&&(M=h(g,d,_));let R=b||M;if(R)for(let T=0;T<3;T++){let P=m+T,L=g+T,D=c[P],k=c[P+3],z=c[L],j=c[L+3];c[f+T]=D<z?D:z,c[f+T+3]=k>j?k:j}return R}}}function Xn(i,e,t,n,s){let r,a,o,c,l,u,h=1/t.direction.x,f=1/t.direction.y,d=1/t.direction.z,p=t.origin.x,x=t.origin.y,m=t.origin.z,g=e[i],_=e[i+3],v=e[i+1],y=e[i+3+1],S=e[i+2],w=e[i+3+2];return h>=0?(r=(g-p)*h,a=(_-p)*h):(r=(_-p)*h,a=(g-p)*h),f>=0?(o=(v-x)*f,c=(y-x)*f):(o=(y-x)*f,c=(v-x)*f),r>c||o>a||((o>r||isNaN(r))&&(r=o),(c<a||isNaN(a))&&(a=c),d>=0?(l=(S-m)*d,u=(w-m)*d):(l=(w-m)*d,u=(S-m)*d),r>u||l>a)?!1:((l>r||r!==r)&&(r=l),(u<a||a!==a)&&(a=u),r<=s&&a>=n)}function fx(i,e,t,n,s,r,a,o){let{geometry:c,_indirectBuffer:l}=i;for(let u=n,h=n+s;u<h;u++){let f=l?l[u]:u;so(c,e,t,f,r,a,o)}}function dx(i,e,t,n,s,r,a){let{geometry:o,_indirectBuffer:c}=i,l=1/0,u=null;for(let h=n,f=n+s;h<f;h++){let d;d=so(o,e,t,c?c[h]:h,null,r,a),d&&d.distance<l&&(u=d,l=d.distance)}return u}function px(i,e,t,n,s,r,a){let{geometry:o}=t,{index:c}=o,l=o.attributes.position;for(let u=i,h=e+i;u<h;u++){let f;if(f=t.resolveTriangleIndex(u),Kt(a,f*3,c,l),a.needsUpdate=!0,n(a,f,s,r))return!0}return!1}function mx(i,e,t,n,s,r,a){bt.setBuffer(i._roots[e]),Xn(0,bt.float32Array,n,r,a)&&Lp(0,i,t,n,s,r,a),bt.clearBuffer()}function Lp(i,e,t,n,s,r,a){let{float32Array:o,uint16Array:c,uint32Array:l}=bt,u=i*2;if(xt(u,c)){let f=Lt(i,l),d=Ft(u,c);cx(e,t,n,f,d,s,r,a)}else{let f=At(i);Xn(f,o,n,r,a)&&Lp(f,e,t,n,s,r,a);let d=Et(i,l);Xn(d,o,n,r,a)&&Lp(d,e,t,n,s,r,a)}}var BA=["x","y","z"];function gx(i,e,t,n,s,r){bt.setBuffer(i._roots[e]);let a=null;return Xn(0,bt.float32Array,n,s,r)&&(a=Dp(0,i,t,n,s,r)),bt.clearBuffer(),a}function Dp(i,e,t,n,s,r){let{float32Array:a,uint16Array:o,uint32Array:c}=bt,l=i*2;if(xt(l,o)){let h=Lt(i,c),f=Ft(l,o);return lx(e,t,n,h,f,s,r)}else{let h=Ja(i,c),f=BA[h],p=n.direction[f]>=0,x,m;p?(x=At(i),m=Et(i,c)):(x=Et(i,c),m=At(i));let _=Xn(x,a,n,s,r)?Dp(x,e,t,n,s,r):null;if(_){let S=_.point[f];if(p?S<=a[m+h]:S>=a[m+h+3])return _}let y=Xn(m,a,n,s,r)?Dp(m,e,t,n,s,r):null;return _&&y?_.distance<=y.distance?_:y:_||y||null}}var bh=new vt,ro=new On,ao=new On,Rc=new ze,bx=new rn,xh=new rn;function xx(i,e,t,n){bt.setBuffer(i._roots[e]);let s=Np(0,i,t,n);return bt.clearBuffer(),s}function Np(i,e,t,n,s=null){let{float32Array:r,uint16Array:a,uint32Array:o}=bt,c=i*2;if(s===null&&(t.boundingBox||t.computeBoundingBox(),bx.set(t.boundingBox.min,t.boundingBox.max,n),s=bx),xt(c,a)){let u=e.geometry,h=u.index,f=u.attributes.position,d=t.index,p=t.attributes.position,x=Lt(i,o),m=Ft(c,a);if(Rc.copy(n).invert(),t.boundsTree)return zt(i,r,xh),xh.matrix.copy(Rc),xh.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:_=>xh.intersectsBox(_),intersectsTriangle:_=>{_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let v=x*3,y=(m+x)*3;v<y;v+=3)if(Kt(ao,v,h,f),ao.needsUpdate=!0,_.intersectsTriangle(ao))return!0;return!1}});{let g=dr(t);for(let _=x*3,v=(m+x)*3;_<v;_+=3){Kt(ro,_,h,f),ro.a.applyMatrix4(Rc),ro.b.applyMatrix4(Rc),ro.c.applyMatrix4(Rc),ro.needsUpdate=!0;for(let y=0,S=g*3;y<S;y+=3)if(Kt(ao,y,d,p),ao.needsUpdate=!0,ro.intersectsTriangle(ao))return!0}}}else{let u=At(i),h=Et(i,o);return zt(u,r,bh),!!(s.intersectsBox(bh)&&Np(u,e,t,n,s)||(zt(h,r,bh),s.intersectsBox(bh)&&Np(h,e,t,n,s)))}}var _h=new ze,kp=new rn,Cc=new rn,zA=new N,GA=new N,HA=new N,VA=new N;function _x(i,e,t,n={},s={},r=0,a=1/0){e.boundingBox||e.computeBoundingBox(),kp.set(e.boundingBox.min,e.boundingBox.max,t),kp.needsUpdate=!0;let o=i.geometry,c=o.attributes.position,l=o.index,u=e.attributes.position,h=e.index,f=ti.getPrimitive(),d=ti.getPrimitive(),p=zA,x=GA,m=null,g=null;s&&(m=HA,g=VA);let _=1/0,v=null,y=null;return _h.copy(t).invert(),Cc.matrix.copy(_h),i.shapecast({boundsTraverseOrder:S=>kp.distanceToBox(S),intersectsBounds:(S,w,b)=>b<_&&b<a?(w&&(Cc.min.copy(S.min),Cc.max.copy(S.max),Cc.needsUpdate=!0),!0):!1,intersectsRange:(S,w)=>{if(e.boundsTree)return e.boundsTree.shapecast({boundsTraverseOrder:M=>Cc.distanceToBox(M),intersectsBounds:(M,R,T)=>T<_&&T<a,intersectsRange:(M,R)=>{for(let T=M,P=M+R;T<P;T++){Kt(d,3*T,h,u),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let L=S,D=S+w;L<D;L++){Kt(f,3*L,l,c),f.needsUpdate=!0;let k=f.distanceToTriangle(d,p,m);if(k<_&&(x.copy(p),g&&g.copy(m),_=k,v=L,y=T),k<r)return!0}}}});{let b=dr(e);for(let M=0,R=b;M<R;M++){Kt(d,3*M,h,u),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let T=S,P=S+w;T<P;T++){Kt(f,3*T,l,c),f.needsUpdate=!0;let L=f.distanceToTriangle(d,p,m);if(L<_&&(x.copy(p),g&&g.copy(m),_=L,v=T,y=M),L<r)return!0}}}}}),ti.releasePrimitive(f),ti.releasePrimitive(d),_===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=_,n.faceIndex=v,s&&(s.point?s.point.copy(g):s.point=g.clone(),s.point.applyMatrix4(_h),x.applyMatrix4(_h),s.distance=x.sub(s.point).length(),s.faceIndex=y),n)}function yx(i,e=null){e&&Array.isArray(e)&&(e=new Set(e));let t=i.geometry,n=t.index?t.index.array:null,s=t.attributes.position,r,a,o,c,l=0,u=i._roots;for(let f=0,d=u.length;f<d;f++)r=u[f],a=new Uint32Array(r),o=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(f,d,p=!1){let x=f*2;if(xt(x,o)){let m=Lt(f,a),g=Ft(x,o),_=1/0,v=1/0,y=1/0,S=-1/0,w=-1/0,b=-1/0;for(let M=m,R=m+g;M<R;M++){let T=3*i.resolveTriangleIndex(M);for(let P=0;P<3;P++){let L=T+P;L=n?n[L]:L;let D=s.getX(L),k=s.getY(L),z=s.getZ(L);D<_&&(_=D),D>S&&(S=D),k<v&&(v=k),k>w&&(w=k),z<y&&(y=z),z>b&&(b=z)}}return c[f+0]!==_||c[f+1]!==v||c[f+2]!==y||c[f+3]!==S||c[f+4]!==w||c[f+5]!==b?(c[f+0]=_,c[f+1]=v,c[f+2]=y,c[f+3]=S,c[f+4]=w,c[f+5]=b,!0):!1}else{let m=At(f),g=Et(f,a),_=p,v=!1,y=!1;if(e){if(!_){let T=m/8+d/32,P=g/8+d/32;v=e.has(T),y=e.has(P),_=!v&&!y}}else v=!0,y=!0;let S=_||v,w=_||y,b=!1;S&&(b=h(m,d,_));let M=!1;w&&(M=h(g,d,_));let R=b||M;if(R)for(let T=0;T<3;T++){let P=m+T,L=g+T,D=c[P],k=c[P+3],z=c[L],j=c[L+3];c[f+T]=D<z?D:z,c[f+T+3]=k>j?k:j}return R}}}function vx(i,e,t,n,s,r,a){bt.setBuffer(i._roots[e]),Xn(0,bt.float32Array,n,r,a)&&Fp(0,i,t,n,s,r,a),bt.clearBuffer()}function Fp(i,e,t,n,s,r,a){let{float32Array:o,uint16Array:c,uint32Array:l}=bt,u=i*2;if(xt(u,c)){let f=Lt(i,l),d=Ft(u,c);fx(e,t,n,f,d,s,r,a)}else{let f=At(i);Xn(f,o,n,r,a)&&Fp(f,e,t,n,s,r,a);let d=Et(i,l);Xn(d,o,n,r,a)&&Fp(d,e,t,n,s,r,a)}}var WA=["x","y","z"];function Sx(i,e,t,n,s,r){bt.setBuffer(i._roots[e]);let a=null;return Xn(0,bt.float32Array,n,s,r)&&(a=Op(0,i,t,n,s,r)),bt.clearBuffer(),a}function Op(i,e,t,n,s,r){let{float32Array:a,uint16Array:o,uint32Array:c}=bt,l=i*2;if(xt(l,o)){let h=Lt(i,c),f=Ft(l,o);return dx(e,t,n,h,f,s,r)}else{let h=Ja(i,c),f=WA[h],p=n.direction[f]>=0,x,m;p?(x=At(i),m=Et(i,c)):(x=Et(i,c),m=At(i));let _=Xn(x,a,n,s,r)?Op(x,e,t,n,s,r):null;if(_){let S=_.point[f];if(p?S<=a[m+h]:S>=a[m+h+3])return _}let y=Xn(m,a,n,s,r)?Op(m,e,t,n,s,r):null;return _&&y?_.distance<=y.distance?_:y:_||y||null}}var yh=new vt,oo=new On,co=new On,Pc=new ze,Mx=new rn,vh=new rn;function wx(i,e,t,n){bt.setBuffer(i._roots[e]);let s=Up(0,i,t,n);return bt.clearBuffer(),s}function Up(i,e,t,n,s=null){let{float32Array:r,uint16Array:a,uint32Array:o}=bt,c=i*2;if(s===null&&(t.boundingBox||t.computeBoundingBox(),Mx.set(t.boundingBox.min,t.boundingBox.max,n),s=Mx),xt(c,a)){let u=e.geometry,h=u.index,f=u.attributes.position,d=t.index,p=t.attributes.position,x=Lt(i,o),m=Ft(c,a);if(Pc.copy(n).invert(),t.boundsTree)return zt(i,r,vh),vh.matrix.copy(Pc),vh.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:_=>vh.intersectsBox(_),intersectsTriangle:_=>{_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let v=x,y=m+x;v<y;v++)if(Kt(co,3*e.resolveTriangleIndex(v),h,f),co.needsUpdate=!0,_.intersectsTriangle(co))return!0;return!1}});{let g=dr(t);for(let _=x,v=m+x;_<v;_++){let y=e.resolveTriangleIndex(_);Kt(oo,3*y,h,f),oo.a.applyMatrix4(Pc),oo.b.applyMatrix4(Pc),oo.c.applyMatrix4(Pc),oo.needsUpdate=!0;for(let S=0,w=g*3;S<w;S+=3)if(Kt(co,S,d,p),co.needsUpdate=!0,oo.intersectsTriangle(co))return!0}}}else{let u=At(i),h=Et(i,o);return zt(u,r,yh),!!(s.intersectsBox(yh)&&Up(u,e,t,n,s)||(zt(h,r,yh),s.intersectsBox(yh)&&Up(h,e,t,n,s)))}}var Sh=new ze,Bp=new rn,Ic=new rn,qA=new N,XA=new N,jA=new N,KA=new N;function Tx(i,e,t,n={},s={},r=0,a=1/0){e.boundingBox||e.computeBoundingBox(),Bp.set(e.boundingBox.min,e.boundingBox.max,t),Bp.needsUpdate=!0;let o=i.geometry,c=o.attributes.position,l=o.index,u=e.attributes.position,h=e.index,f=ti.getPrimitive(),d=ti.getPrimitive(),p=qA,x=XA,m=null,g=null;s&&(m=jA,g=KA);let _=1/0,v=null,y=null;return Sh.copy(t).invert(),Ic.matrix.copy(Sh),i.shapecast({boundsTraverseOrder:S=>Bp.distanceToBox(S),intersectsBounds:(S,w,b)=>b<_&&b<a?(w&&(Ic.min.copy(S.min),Ic.max.copy(S.max),Ic.needsUpdate=!0),!0):!1,intersectsRange:(S,w)=>{if(e.boundsTree){let b=e.boundsTree;return b.shapecast({boundsTraverseOrder:M=>Ic.distanceToBox(M),intersectsBounds:(M,R,T)=>T<_&&T<a,intersectsRange:(M,R)=>{for(let T=M,P=M+R;T<P;T++){let L=b.resolveTriangleIndex(T);Kt(d,3*L,h,u),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let D=S,k=S+w;D<k;D++){let z=i.resolveTriangleIndex(D);Kt(f,3*z,l,c),f.needsUpdate=!0;let j=f.distanceToTriangle(d,p,m);if(j<_&&(x.copy(p),g&&g.copy(m),_=j,v=D,y=T),j<r)return!0}}}})}else{let b=dr(e);for(let M=0,R=b;M<R;M++){Kt(d,3*M,h,u),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let T=S,P=S+w;T<P;T++){let L=i.resolveTriangleIndex(T);Kt(f,3*L,l,c),f.needsUpdate=!0;let D=f.distanceToTriangle(d,p,m);if(D<_&&(x.copy(p),g&&g.copy(m),_=D,v=T,y=M),D<r)return!0}}}}}),ti.releasePrimitive(f),ti.releasePrimitive(d),_===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=_,n.faceIndex=v,s&&(s.point?s.point.copy(g):s.point=g.clone(),s.point.applyMatrix4(Sh),x.applyMatrix4(Sh),s.distance=x.sub(s.point).length(),s.faceIndex=y),n)}function zp(i,e,t){return i===null?null:(i.point.applyMatrix4(e.matrixWorld),i.distance=i.point.distanceTo(t.ray.origin),i.object=e,i)}var Mh=new rn,wh=new is,Ax=new N,Ex=new ze,Rx=new N,Gp=["getX","getY","getZ"],Th=class i extends fh{static serialize(e,t={}){t={cloneBuffers:!0,...t};let n=e.geometry,s=e._roots,r=e._indirectBuffer,a=n.getIndex(),o={version:1,roots:null,index:null,indirectBuffer:null};return t.cloneBuffers?(o.roots=s.map(c=>c.slice()),o.index=a?a.array.slice():null,o.indirectBuffer=r?r.slice():null):(o.roots=s,o.index=a?a.array:null,o.indirectBuffer=r),o}static deserialize(e,t,n={}){n={setIndex:!0,indirect:!!e.indirectBuffer,...n};let{index:s,roots:r,indirectBuffer:a}=e;e.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(r));let o=new i(t,{...n,[Sc]:!0});if(o._roots=r,o._indirectBuffer=a||null,n.setIndex){let l=t.getIndex();if(l===null){let u=new jt(e.index,1,!1);t.setIndex(u)}else l.array!==s&&(l.array.set(s),l.needsUpdate=!0)}return o;function c(l){for(let u=0;u<l.length;u++){let h=l[u],f=new Uint32Array(h),d=new Uint16Array(h);for(let p=0,x=h.byteLength/32;p<x;p++){let m=8*p,g=2*m;xt(g,d)||(f[m+6]=f[m+6]/8-p)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}shiftTriangleOffsets(e){return super.shiftPrimitiveOffsets(e)}writePrimitiveBounds(e,t,n){let s=this.geometry,r=this._indirectBuffer,a=s.attributes.position,o=s.index?s.index.array:null,l=(r?r[e]:e)*3,u=l+0,h=l+1,f=l+2;o&&(u=o[u],h=o[h],f=o[f]);for(let d=0;d<3;d++){let p=a[Gp[d]](u),x=a[Gp[d]](h),m=a[Gp[d]](f),g=p;x<g&&(g=x),m<g&&(g=m);let _=p;x>_&&(_=x),m>_&&(_=m),t[n+d]=g,t[n+d+3]=_}return t}computePrimitiveBounds(e,t,n){let s=this.geometry,r=this._indirectBuffer,a=s.attributes.position,o=s.index?s.index.array:null,c=a.normalized;if(e<0||t+e-n.offset>n.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let l=a.array,u=a.offset||0,h=3;a.isInterleavedBufferAttribute&&(h=a.data.stride);let f=["getX","getY","getZ"],d=n.offset;for(let p=e,x=e+t;p<x;p++){let g=(r?r[p]:p)*3,_=(p-d)*6,v=g+0,y=g+1,S=g+2;o&&(v=o[v],y=o[y],S=o[S]),c||(v=v*h+u,y=y*h+u,S=S*h+u);for(let w=0;w<3;w++){let b,M,R;c?(b=a[f[w]](v),M=a[f[w]](y),R=a[f[w]](S)):(b=l[v+w],M=l[y+w],R=l[S+w]);let T=b;M<T&&(T=M),R<T&&(T=R);let P=b;M>P&&(P=M),R>P&&(P=R);let L=(P-T)/2,D=w*2;n[_+D+0]=T+L,n[_+D+1]=L+(Math.abs(T)+L)*Ya}}return n}raycastObject3D(e,t,n=[]){let{material:s}=e;if(s===void 0)return;Ex.copy(e.matrixWorld).invert(),wh.copy(t.ray).applyMatrix4(Ex),Rx.setFromMatrixScale(e.matrixWorld),Ax.copy(wh.direction).multiply(Rx);let r=Ax.length(),a=t.near/r,o=t.far/r;if(t.firstHitOnly===!0){let c=this.raycastFirst(wh,s,a,o);c=zp(c,e,t),c&&n.push(c)}else{let c=this.raycast(wh,s,a,o);for(let l=0,u=c.length;l<u;l++){let h=zp(c[l],e,t);h&&n.push(h)}}return n}refit(e=null){return(this.indirect?yx:hx)(this,e)}raycast(e,t=ei,n=0,s=1/0){let r=this._roots,a=[],o=this.indirect?vx:mx;for(let c=0,l=r.length;c<l;c++)o(this,c,t,e,a,n,s);return a}raycastFirst(e,t=ei,n=0,s=1/0){let r=this._roots,a=null,o=this.indirect?Sx:gx;for(let c=0,l=r.length;c<l;c++){let u=o(this,c,t,e,n,s);u!=null&&(a==null||u.distance<a.distance)&&(a=u)}return a}intersectsGeometry(e,t){let n=!1,s=this._roots,r=this.indirect?wx:xx;for(let a=0,o=s.length;a<o&&(n=r(this,a,e,t),!n);a++);return n}shapecast(e){let t=ti.getPrimitive(),n=super.shapecast({...e,intersectsPrimitive:e.intersectsTriangle,scratchPrimitive:t,iterate:this.indirect?px:ux});return ti.releasePrimitive(t),n}bvhcast(e,t,n){let{intersectsRanges:s,intersectsTriangles:r}=n,a=ti.getPrimitive(),o=this.geometry.index,c=this.geometry.attributes.position,l=ti.getPrimitive(),u=e.geometry.index,h=e.geometry.attributes.position;if(r){if(!(e instanceof i))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let f=(d,p,x,m,g,_,v,y)=>{for(let S=x,w=x+m;S<w;S++){let b=e.resolveTriangleIndex(S);Kt(l,b*3,u,h),l.a.applyMatrix4(t),l.b.applyMatrix4(t),l.c.applyMatrix4(t),l.needsUpdate=!0;for(let M=d,R=d+p;M<R;M++){let T=this.resolveTriangleIndex(M);if(Kt(a,T*3,o,c),a.needsUpdate=!0,r(a,l,T,b,g,_,v,y))return!0}}return!1};if(s){let d=s;s=function(p,x,m,g,_,v,y,S){return d(p,x,m,g,_,v,y,S)?!0:f(p,x,m,g,_,v,y,S)}}else s=f}return super.bvhcast(e,t,{intersectsRanges:s})}intersectsBox(e,t){return Mh.set(e.min,e.max,t),Mh.needsUpdate=!0,this.shapecast({intersectsBounds:n=>Mh.intersectsBox(n),intersectsTriangle:n=>Mh.intersectsTriangle(n)})}intersectsSphere(e){return this.shapecast({intersectsBounds:t=>e.intersectsBox(t),intersectsTriangle:t=>t.intersectsSphere(e)})}closestPointToGeometry(e,t,n={},s={},r=0,a=1/0){return(this.indirect?Tx:_x)(this,e,t,n,s,r,a)}closestPointToPoint(e,t={},n=0,s=1/0){return nx(this,e,t,n,s)}};var dL=parseInt("188")>=166,lo={Mesh:It.prototype.raycast,Line:ss.prototype.raycast,LineSegments:tr.prototype.raycast,LineLoop:nr.prototype.raycast,Points:ir.prototype.raycast,BatchedMesh:Wo.prototype.raycast},Un=new It,Ah=[];function Cx(i,e){if(this.isBatchedMesh)YA.call(this,i,e);else{let{geometry:t}=this;if(t.boundsTree)t.boundsTree.raycastObject3D(this,i,e);else{let n;if(this instanceof It)n=lo.Mesh;else if(this instanceof tr)n=lo.LineSegments;else if(this instanceof nr)n=lo.LineLoop;else if(this instanceof ss)n=lo.Line;else if(this instanceof ir)n=lo.Points;else throw new Error("BVH: Fallback raycast function not found.");n.call(this,i,e)}}}function YA(i,e){if(this.boundsTrees){let t=this.boundsTrees,n=this._drawInfo||this._instanceInfo,s=this._drawRanges||this._geometryInfo,r=this.matrixWorld;Un.material=this.material,Un.geometry=this.geometry;let a=Un.geometry.boundsTree,o=Un.geometry.drawRange;Un.geometry.boundingSphere===null&&(Un.geometry.boundingSphere=new mn);for(let c=0,l=n.length;c<l;c++){if(!this.getVisibleAt(c))continue;let u=n[c].geometryIndex;if(Un.geometry.boundsTree=t[u],this.getMatrixAt(c,Un.matrixWorld).premultiply(r),!Un.geometry.boundsTree){this.getBoundingBoxAt(u,Un.geometry.boundingBox),this.getBoundingSphereAt(u,Un.geometry.boundingSphere);let h=s[u];Un.geometry.setDrawRange(h.start,h.count)}Un.raycast(i,Ah);for(let h=0,f=Ah.length;h<f;h++){let d=Ah[h];d.object=this,d.batchId=c,e.push(d)}Ah.length=0}Un.geometry.boundsTree=a,Un.geometry.drawRange=o,Un.material=null,Un.geometry=null}else lo.BatchedMesh.call(this,i,e)}function Px(i={}){let{type:e=Th}=i;return this.boundsTree=new e(this,i),this.boundsTree}function Ix(){this.boundsTree=null}var uo=2,Eh=class{constructor(e){this.p=e.attributes.position,this.n=e.attributes.normal,this.cm=e.attributes.cm,this.i=e.index.array,this.grid=new Map;let t=this.cm,n=1e9,s=1e9,r=-1e9,a=-1e9;for(let o=0;o<t.count;o++){let c=t.getX(o),l=t.getY(o);n=Math.min(n,c),r=Math.max(r,c),s=Math.min(s,l),a=Math.max(a,l)}this.box={x0:n,y0:s,x1:r,y1:a};for(let o=0;o<this.i.length;o+=3){let c=[0,1,2].map(u=>t.getX(this.i[o+u])),l=[0,1,2].map(u=>t.getY(this.i[o+u]));for(let u=Math.floor(Math.min(...c)/uo);u<=Math.floor(Math.max(...c)/uo);u++)for(let h=Math.floor(Math.min(...l)/uo);h<=Math.floor(Math.max(...l)/uo);h++){let f=u*4096+h,d=this.grid.get(f);d||this.grid.set(f,d=[]),d.push(o)}}}at(e,t,n,s){let r=this.cm,a=this.i;for(let o of this.grid.get(Math.floor(e/uo)*4096+Math.floor(t/uo))||[]){let c=a[o],l=a[o+1],u=a[o+2],h=r.getX(c),f=r.getY(c),d=r.getX(l)-h,p=r.getY(l)-f,x=r.getX(u)-h,m=r.getY(u)-f,g=d*m-x*p;if(!g)continue;let _=((e-h)*m-x*(t-f))/g,v=(d*(t-f)-(e-h)*p)/g;if(_<-.001||v<-.001||_+v>1.001)continue;let y=1-_-v,S=(w,b)=>b.set(w.getX(c)*y+w.getX(l)*_+w.getX(u)*v,w.getY(c)*y+w.getY(l)*_+w.getY(u)*v,w.getZ(c)*y+w.getZ(l)*_+w.getZ(u)*v);return S(this.p,n),s&&S(this.n,s).normalize(),!0}return!1}outline(){if(this.edges)return this.edges;let e=new Map,t=n=>Math.round(this.cm.getX(n)*200)+","+Math.round(this.cm.getY(n)*200);for(let n=0;n<this.i.length;n+=3)for(let s=0;s<3;s++){let r=this.i[n+s],a=this.i[n+(s+1)%3],o=t(r)<t(a)?t(r)+"|"+t(a):t(a)+"|"+t(r);e.has(o)?e.set(o,null):e.set(o,[r,a])}return this.edges=[...e.values()].filter(Boolean).map(([n,s])=>[this.cm.getX(n),this.cm.getY(n),this.cm.getX(s),this.cm.getY(s)])}rim(){if(this.lines)return this.lines;let e=(l,u)=>Math.round(l*200)+","+Math.round(u*200),t=new Map,n=new Set,s=this.outline(),r=[],a=[];s.forEach((l,u)=>{for(let h of[e(l[0],l[1]),e(l[2],l[3])])t.has(h)?t.get(h).push(u):t.set(h,[u])});for(let l=0;l<s.length;l++){if(n.has(l))continue;n.add(l);let u=s[l],h=[[u[0],u[1]],[u[2],u[3]]];for(;;){let[f,d]=h.at(-1),p=e(f,d),x=t.get(p).find(g=>!n.has(g));if(x===void 0)break;n.add(x);let m=s[x];h.push(e(m[0],m[1])===p?[m[2],m[3]]:[m[0],m[1]])}a.push(h)}let o=(l,u)=>Math.hypot(l[0]-u[0],l[1]-u[1]),c=l=>o(l[0],l.at(-1))<.01;for(;;){let l=a.filter(x=>!c(x)),u=null;for(let x of l)for(let m of l)if(x!==m)for(let[g,_]of[[0,x.at(-1)],[1,x[0]]])for(let[v,y]of[[0,m[0]],[1,m.at(-1)]]){let S=o(_,y);S<Math.min(2,o(x[0],x.at(-1)),o(m[0],m.at(-1)))&&S<(u?.d??1e9)&&(u={a:x,b:m,turnA:g,turnB:v,d:S})}if(!u)break;let{a:h,b:f,turnA:d,turnB:p}=u;d&&h.reverse(),p&&f.reverse(),h.push(...f),a.splice(a.indexOf(f),1)}for(let l of a){c(l)||l.push(l[0]);let u=l.map((y,S)=>S?Math.hypot(y[0]-l[S-1][0],y[1]-l[S-1][1]):0),h=u.reduce((y,S)=>y+S,0);if(h<12)continue;let f=Math.round(h/.25),d=[],p=1,x=0;for(let y=0;y<f;y++){let S=y*h/f;for(;p<l.length-1&&x+u[p]<S;)x+=u[p++];let w=u[p]?Math.min(1,(S-x)/u[p]):0;d.push([l[p-1][0]+(l[p][0]-l[p-1][0])*w,l[p-1][1]+(l[p][1]-l[p-1][1])*w])}let m=9,g=Array.from({length:m*2+1},(y,S)=>Math.exp(-(((S-m)/4.5)**2)/2)),_=g.reduce((y,S)=>y+S),v=d;for(let y=0;y<2;y++){let S=v;v=S.map((w,b)=>{let M=0,R=0;return g.forEach((T,P)=>{let L=S[(b+P-m+f)%f];M+=L[0]*T,R+=L[1]*T}),[M/_,R/_]})}r.push(v)}return this.lines=r}};function Lx(i){i.computeBoundsTree=Px,i.disposeBoundsTree=Ix,i.computeBoundsTree({indirect:!0})}It.prototype.raycast=Cx;var Dx=()=>{let i=new tc;return i.firstHitOnly=!0,i},Hp=()=>new N;var Nx=20,Lc=Math.PI/180,Rh=new Map;function JA(i,e=null,t="/"){let n=i+(e?"+"+e.id+e.pose:"");if(!Rh.has(n)){let s=e?{...Vs[i],model:e.cloth,normal:null,height:e.height,width:e.width}:Vs[i],r=new Ju;r.setMeshoptDecoder(pb);let a=Promise.all([r.loadAsync(t+s.model),s.normal?new zs().loadAsync(t+s.normal):null,e?Bb(e,r,t):[]]).then(([o,c,l])=>{c&&(c.flipY=!1,c.anisotropy=8);let u=[];return o.scene.updateMatrixWorld(!0),o.scene.traverse(h=>{if(h.isMesh){let f=h.geometry;f.applyMatrix4(h.matrixWorld),f.setAttribute("cm",f.attributes.uv1),f.setAttribute("shade",f.attributes.color),f.deleteAttribute("uv1"),f.deleteAttribute("color"),f.computeBoundingSphere(),u.push({name:h.name,geometry:f})}}),{id:i,key:n,person:e,body:l,config:s,pieces:u,normal:c,surfaces:Object.fromEntries(u.filter(h=>s.panels[h.name]).map(h=>[h.name,new Eh(h.geometry)]))}});a.catch(()=>Rh.delete(n)),Rh.set(n,a)}return Rh.get(n)}var kx=i=>{let e=new Ds(i);return e.colorSpace=hi,e.premultiplyAlpha=!0,e.minFilter=li,e.magFilter=cn,e.anisotropy=8,e},Vp=null,ZA=()=>{if(!Vp){let i=Xt(256),e=i.getContext("2d"),t=e.createRadialGradient(128,128,0,128,128,128);t.addColorStop(0,"rgba(0,0,0,1)"),t.addColorStop(.35,"rgba(0,0,0,.55)"),t.addColorStop(.7,"rgba(0,0,0,.12)"),t.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=t,e.fillRect(0,0,256,256),Vp=new Ds(i)}return Vp},Ch=class{constructor(e,{pictures:t=()=>null,low:n=!1,onChange:s=()=>{}}={}){this.canvas=e,this.pictures=t,this.low=n,this.onChange=s;let r=this.renderer=new ju({canvas:e,antialias:!0,alpha:!0,powerPreference:"high-performance"});r.toneMapping=nc,r.outputColorSpace=tn,r.shadowMap.enabled=!0,r.shadowMap.type=Nr,r.setClearColor(0,0),r.autoClear=!1,bp.low=!!n,this.size=n?1024:2048,this.textures=new Map,this.materials=new Map,this.scene=new Pr,this.camera=new yn(Nx,1,.05,30),this.bodies=[new ri,new ri],this.bodies.forEach(o=>this.scene.add(o)),this.bodies[1].visible=!1;let a=this.key=new Dr(16777215,2);a.castShadow=!0,a.shadow.mapSize.set(n?1024:2048,n?1024:2048),Object.assign(a.shadow.camera,{left:-1.5,right:1.5,top:1.1,bottom:-1.1,near:.5,far:9}),a.shadow.bias=-4e-4,a.shadow.normalBias=.012,this.scene.add(a,a.target),this.floors=[0,1].map(()=>{let o=new It(new ks(1,1),new $n({map:ZA(),transparent:!0,opacity:.4,depthWrite:!1,toneMapped:!1}));return o.rotation.x=-Math.PI/2,this.scene.add(o),o}),this.pmrem=new Ba(r),this.view={yaw:0,pitch:0,zoom:1,x:0,y:0},this.width=this.height=1,this.lost=!1,this.ray=Dx(),this.a=Hp(),this.b=Hp(),this.flat=null,this.onLost=o=>{o.preventDefault(),this.lost=!0,s("lost")},this.onBack=()=>{this.lost=!1,this.room=null;for(let o of this.textures.values())o.art.needsUpdate=o.fx.needsUpdate=!0;this.project&&this.sync(this.project),s("restored")},e.addEventListener("webglcontextlost",this.onLost),e.addEventListener("webglcontextrestored",this.onBack)}async setGarment(e,t=null){let n=await JA(e,t);if(!(this.model===n||this.gone)){for(let s of this.bodies)s.clear();for(let s of this.materials.values())s.dispose();for(let s of this.textures.values())s.art.dispose(),s.fx.dispose();this.materials.clear(),this.textures.clear(),this.model=n,this.flat=null,this.flats&&(this.flats=null);for(let s of n.pieces){let r=bb({normalMap:n.normal,simple:this.low});r.userData.u.uWorn.value=t?1:0,this.materials.set(s.name,r);for(let a of this.bodies){let o=new It(s.geometry,r);o.name=s.name,o.castShadow=o.receiveShadow=!0,a.add(o)}}for(let s of n.body)for(let r of this.bodies){let a=new It(s.geometry,s.material);a.name=s.name,a.quaternion.copy(s.turn),a.castShadow=a.receiveShadow=!0,r.add(a)}Object.assign(this.key.shadow.camera,t?{top:1.35,bottom:-1.35}:{top:1.1,bottom:-1.1}),this.key.shadow.camera.updateProjectionMatrix(),this.renderer.shadowMap.needsUpdate=!0}}resize(e,t,n=1){this.width=Math.max(1,e),this.height=Math.max(1,t),this.ratio=n,this.renderer.setPixelRatio(n),this.renderer.setSize(this.width,this.height,!1)}sync(e,{colorway:t=Mm(e),size:n=this.size}={}){if(this.project=e,this.colorway=t,!this.model||this.model.id!==e.garment||this.model.person!==Fb(e))return 0;let s=this.model.config,r=Sm(e,t).filter(l=>l.visible&&l.opacity>0),a=0;Ub(this.model.body,t,qa);for(let[l,u]of this.materials){let h=qa(l),f=s.cloths?.[l]==="metal",d=f?"polyester":s.cloths?.[l]||(s.ribs.includes(h)?"rib":h==="cords"?"cotton":t.fabric),p=[t.colors[h],d,t.finish,t.finishAmount].join();u.userData.key!==p&&(u.userData.key=p,xb(u,{color:t.colors[h],fabric:d,finish:t.finish,amount:t.finishAmount,simple:this.low,metal:f}))}for(let l in s.panels){let u=r.filter(v=>v.panel===l),h=this.materials.get(l),f=h.userData.u,d=t.colors[qa(l)],p=u.length?JSON.stringify([u,u.some(v=>v.blend!=="normal")?d:0,n,u.map(v=>v.design?this.pictures.stamp?.(v.design):0)]):"";if(h.userData.art===p)continue;h.userData.art=p;let x=u.length&&Ib(u,this.model.surfaces[l].box,n);if(!x){f.uHasArt.value=0;continue}let m=this.textures.get(l);m&&m.art.image.width!==n&&(m.art.dispose(),m.fx.dispose(),m=null),m||(m={art:kx(Xt(n)),fx:kx(Xt(n))},this.textures.set(l,m),f.uArt.value=m.art,f.uFx.value=m.fx);let g=Lb(m.art.image,m.fx.image,u,x,d,this.pictures);g&&(a+=g,h.userData.art=null),m.art.needsUpdate=m.fx.needsUpdate=!0;let _=n/x.ppcm;f.uRegion.value.set(x.x0,x.y1-_,1/_,1/_),f.uHasArt.value=1}let o=this.materials.get("frontStitch")?.userData.u,c=this.materials.get("front")?.userData.u;if(o&&c){for(let l of["uArt","uFx","uHasArt"])o[l].value=c[l].value;o.uRegion.value.copy(c.uRegion.value)}return this.light(e.scene.light),this.place(e.scene),a}light(e){let t=[e.preset,e.ambient,e.fill,e.rim,e.temp].join();if(this.room!==t){this.room=t;let a=zb(e.preset,e),o=this.envMap;this.envMap=this.pmrem.fromScene(a,.02),Gb(a),this.scene.environment=this.envMap.texture,o?.dispose()}let n=xp[e.preset],s=(e.angle+e.turn)*Lc,r=Math.min(88,e.height)*Lc;this.scene.environmentRotation=new zi(0,e.turn*Lc,0),this.scene.environmentIntensity=.85*Math.min(1.6,.6+.4*e.intensity),this.key.color=Ka(new Fe(n.key[0]),e.temp),this.key.intensity=n.key[1]*e.intensity,n.front?this.key.position.set(Math.sin(e.turn*Lc)*.4,.5,4):this.key.position.set(Math.sin(s)*Math.cos(r)*4,Math.sin(r)*4,Math.cos(s)*Math.cos(r)*4),this.key.shadow.radius=1+e.softness*9,this.key.shadow.intensity=Math.min(1,.35+e.shadow*.65),this.floors.forEach(a=>a.material.opacity=e.shadow*.75),this.renderer.toneMappingExposure=e.exposure,Ob(this.model.body,n,e,Ka);for(let a of this.materials.values())a.userData.u.uFlash.value=n.flash||.04}place(e){let t=this.model.config,n=e.mode==="pair",s=e.pair,r=s.layout==="row",a=(r?t.width:t.height)*(1+s.gap)*s.scale;this.pair=n,this.bodies.forEach((l,u)=>{l.visible=n||!u;let h=n?s.scale:1,f=n?u?.5:-.5:0;l.scale.setScalar(h),l.position.set(r?f*a:0,r?0:-f*a,0),l.userData.turn=n&&u===1!==s.flip?Math.PI:0;let d=this.floors[u];d.visible=l.visible,d.scale.set(t.width*1.25*h,.62*h,1),d.position.set(l.position.x,l.position.y+(this.model.person?this.model.person.floor:t.floor??-t.height/2-.1/h)*h,0),this.model.person?d.scale.set(1.25*h,.6*h,1):t.deep&&d.scale.set(t.width*1.25*h,t.deep*1.25*h,1)}),this.across=n?r?a+t.width*s.scale:t.width*s.scale:t.width,this.tall=n?r?t.height*s.scale:a+t.height*s.scale:t.height;let o=this.key.shadow.camera,c=t.deep?Math.max(this.across,this.tall,t.deep)/1.7:1;this.fine!==c&&(this.fine=c,Object.assign(o,{left:-1.5*c,right:1.5*c,top:1.1*c,bottom:-1.1*c}),o.updateProjectionMatrix())}aim(e=this.view,t=this.width/this.height,n=1.24){let s=this.camera,r=Math.max(this.tall,this.across/t)*n,a=r/2/Math.tan(Nx*Lc/2),o=e.y+(this.model?.person&&!this.pair?this.model.person.middle:0);return s.aspect=t,s.zoom=e.zoom,s.near=Math.max(.05,a-2.5),s.far=a+16,s.position.set(e.x,o+Math.sin(e.pitch)*a,Math.cos(e.pitch)*a),s.lookAt(e.x,o,0),s.updateProjectionMatrix(),s.updateMatrixWorld(),this.bodies.forEach(c=>{c.rotation.y=e.yaw+(c.userData.turn||0),c.updateMatrixWorld(!0)}),a}draw(e={x:0,y:0,w:this.width,h:this.height},t=this.view){if(this.lost||!this.model)return;let n=this.renderer;this.area=e,this.aim(t,e.w/e.h),n.setScissorTest(!0),n.setViewport(e.x,this.height-e.y-e.h,e.w,e.h),n.setScissor(e.x,this.height-e.y-e.h,e.w,e.h),n.clear(),n.render(this.scene,this.camera),n.setScissorTest(!1)}ndc(e,t){let n=this.area||{x:0,y:0,w:this.width,h:this.height};return new Ve((e-n.x)/n.w*2-1,1-(t-n.y)/n.h*2)}pick(e,t,n){if(!this.model)return null;if(!this.model.ready){this.model.ready=!0;for(let b of this.model.pieces)Lx(b.geometry)}this.ray.setFromCamera(this.ndc(e,t),this.camera);let s=null;if(this.bodies.forEach((b,M)=>{if(b.visible)for(let R of b.children){let T=this.ray.intersectObject(R,!1)[0];T&&(!s||T.distance<s.h.distance)&&(s={h:T,body:M,name:R.name})}}),!s||!this.model.config.panels[s.name]||n&&s.name!==n)return s?{part:qa(s.name),body:s.body}:null;let{a:r,b:a,c:o}=s.h.face,c=s.h.object.geometry.attributes.cm,l=s.h.object.geometry.attributes.position,u=s.h.object.worldToLocal(s.h.point.clone()),h=new N().fromBufferAttribute(l,r),f=new N().fromBufferAttribute(l,a).sub(h),d=new N().fromBufferAttribute(l,o).sub(h),p=u.sub(h),x=f.dot(f),m=f.dot(d),g=d.dot(d),_=p.dot(f),v=p.dot(d),y=x*g-m*m||1e-12,S=(g*_-m*v)/y,w=(x*v-m*_)/y;return{panel:s.name,part:qa(s.name),body:s.body,x:c.getX(r)*(1-S-w)+c.getX(a)*S+c.getX(o)*w,y:c.getY(r)*(1-S-w)+c.getY(a)*S+c.getY(o)*w}}toPage(e,t,n,s){let r=this.model?.surfaces[e];if(!r||!r.at(t,n,this.a,this.b))return null;let a=null;for(let o of s===void 0?[0,1]:[s]){let c=this.bodies[o];if(!c.visible)continue;let l=this.a.clone().applyMatrix4(c.matrixWorld),u=this.b.clone().transformDirection(c.matrixWorld),h=u.dot(this.camera.position.clone().sub(l).normalize()),f=l.project(this.camera),d=this.area,p={x:d.x+(f.x+1)/2*d.w,y:d.y+(1-f.y)/2*d.h,facing:h,body:o};(!a||h>a.facing)&&(a=p)}return a}async render({width:e,height:t,view:n=this.view,shadow:s=!0,step:r=async()=>{},samples:a=2}){let o=this.renderer,c=Math.min(2048,o.capabilities.maxTextureSize),l=Xt(e,t),u=l.getContext("2d"),h={w:this.width,h:this.height,ratio:this.ratio,area:this.area},f=e*t*a*a>9e7?1:a,d=Math.floor(c/f),p=this.floors.map(x=>x.visible);s||this.floors.forEach(x=>x.visible=!1),this.busy=!0;try{u.imageSmoothingQuality="high";let x=Math.ceil(e/d)*Math.ceil(t/d),m=0;for(let g=0;g<t;g+=d)for(let _=0;_<e;_+=d){let v=Math.min(d,e-_),y=Math.min(d,t-g);o.setPixelRatio(1),o.setSize(v*f,y*f,!1),o.setViewport(0,0,v*f,y*f),this.aim(n,e/t),this.camera.setViewOffset(e,t,_,g,v,y),o.clear(),o.render(this.scene,this.camera),u.drawImage(o.domElement,0,0,v*f,y*f,_,g,v,y),this.camera.clearViewOffset(),await r(++m/x)}}finally{this.camera.clearViewOffset(),this.floors.forEach((x,m)=>x.visible=p[m]),o.setPixelRatio(h.ratio||1),o.setSize(h.w,h.h,!1),this.area=h.area,this.busy=!1}return l}dispose(){this.gone=!0,this.canvas.removeEventListener("webglcontextlost",this.onLost),this.canvas.removeEventListener("webglcontextrestored",this.onBack);for(let e of this.materials.values())e.dispose();for(let e of this.textures.values())e.art.dispose(),e.fx.dispose();this.envMap?.dispose(),this.pmrem.dispose(),this.floors.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),this.key.shadow.map?.dispose(),this.renderer.dispose()}};function Fx(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}var Ox=(i,e,t)=>i>e/t?{w:e,h:e/i}:{w:t*i,h:t};var Ph={gothic:["/mockup-art-gothic.webp",1356,1700],tokyo:["/mockup-art-tokyo.webp",1347,1700],racing:["/mockup-art-racing.webp",1692,1667],desert:["/mockup-art-desert.webp",1396,1472]};async function HL(i,{garment:e="tee",color:t="#1b1b1d",art:n="gothic"}={}){if(!Fx())return null;let s=document.createElement("canvas");s.setAttribute("role","img"),s.setAttribute("aria-label","3D garment with sample artwork. Drag to turn it.");let r=!0,a=!1,o=0,c=!0,l=null,u=0,h=null,f=matchMedia("(prefers-reduced-motion: reduce)").matches,d=new Zc(()=>v()),p=new Ch(s,{pictures:d.get,low:innerWidth<700,onChange:()=>{r=!0}}),x={yaw:-.35,pitch:.04,zoom:1.08,x:0,y:0},m={garment:e,color:t,art:n,own:null},g,_=()=>{let R=g=vm({garment:m.garment,color:m.color}),T=m.art==="own"?m.own:Ph[m.art]&&{name:"Sample",type:"image/webp",src:Ph[m.art][0],w:Ph[m.art][1],h:Ph[m.art][2],size:0,alpha:!0};if(T){let P=m.art==="own"?m.ownId:ji();R.art[P]=T;for(let L of["front","back"]){let D=Vs[m.garment].places.find(z=>z.id==="full-"+L),k=Ox(T.w/T.h,D.w,D.h);R.layers.push({id:ji(),type:"art",art:P,panel:L,name:"Artwork",x:D.x,y:D.y,...k,r:0,ratio:!0,flipX:!1,flipY:!1,opacity:1,blend:"normal",visible:!0,locked:!1,group:null,tint:null,effect:{type:"screen",amount:.5,crack:0,fade:0,wear:0,grain:0,depth:.5,density:.5,angle:35,gloss:.3,metal:"silver",texture:.5}})}}R.scene.light.preset="soft",d.info=R.art},v=()=>{!a&&p.model&&(p.sync(g),r=!0)},y=()=>{let R=i.getBoundingClientRect();R.width&&(p.resize(R.width,R.height,Math.min(2,devicePixelRatio||1)),r=!0)};if(_(),await p.setGarment(e),await d.all(Object.keys(g.art)),!i.isConnected)return p.dispose(),null;i.append(s);let S=new ResizeObserver(y),w=new IntersectionObserver(R=>{c=R.at(-1).isIntersecting});S.observe(i),w.observe(i),y(),v(),s.onpointerdown=R=>{l=[R.clientX,R.clientY],h=null,s.setPointerCapture(R.pointerId)},s.onpointermove=R=>{l&&(x.yaw+=(R.clientX-l[0])*.009,R.pointerType==="mouse"&&(x.pitch=Math.min(.6,Math.max(-.4,x.pitch+(R.clientY-l[1])*.004))),l=[R.clientX,R.clientY],u=performance.now()+3500,r=!0)},s.onpointerup=s.onpointercancel=()=>{l=null};let b=R=>{if(a)return;if(!i.isConnected)return M.dispose();requestAnimationFrame(b);let T=Math.min(.05,(R-o)/1e3);if(o=R,!(!c||document.hidden)){if(h!==null){let P=h-x.yaw;x.yaw=f||Math.abs(P)<.005?h:x.yaw+P*Math.min(1,T*7),x.yaw===h&&(h=null),u=R+3500,r=!0}else!f&&!l&&R>u&&(x.yaw+=T*.32,r=!0);r&&(r=!1,p.draw(void 0,x))}},M={color(R){m.color=R,_(),v()},art(R){m.art=R,_(),v()},async garment(R){m.garment=R,_(),await p.setGarment(R),v()},side(R){let T=R==="back"?Math.PI:0,P=Math.round((x.yaw-T)/(Math.PI*2));h=T+P*Math.PI*2,x.pitch=.04},async own(R){let{info:T,blob:P}=await Xm(R);return m.ownId=await d.keep(P),m.own=T,m.art="own",_(),v(),M.side("front"),T},dispose(){a||(a=!0,S.disconnect(),w.disconnect(),p.dispose(),s.remove())}};return requestAnimationFrame(b),M}export{HL as mount};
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
