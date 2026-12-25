// The effects a layer can wear, as a list of plain facts: a name, a group, and the numbers each one takes. The server checks projects
// with this list, the panel builds its controls from it, and design/fx.js holds the sums. Lengths in px count pixels of the artboard and
// start out right for one of about 4500 pixels: a smaller artboard gets smaller ones.
const px=(name,start,max,min=0)=>({name,t:'num',min,max,start,unit:'px'}),part=(name,start,min=0,max=1)=>({name,t:'num',min,max,start,unit:'%'}),deg=(name,start,min=-180,max=180)=>({name,t:'num',min,max,start,unit:'°'}),
 count=(name,start,min,max)=>({name,t:'num',min,max,start,unit:'',whole:true}),flag=(name,start=false)=>({name,t:'flag',start}),color=(name,start)=>({name,t:'color',start}),ink=(name,start)=>({name,t:'ink',start}),stops=(name,start)=>({name,t:'stops',start}),one=(name,options,start=Object.keys(options)[0])=>({name,t:'pick',options,start}),seed={name:'Shuffle',t:'seed',min:0,max:9999,start:1,whole:true}
const black='#1d1d1f',white='#f5f5f7',toInk={ink:color('Ink color',black),paper:flag('Paper behind it'),ground:color('Paper color',white)}
export const fxGroups={wear:'Vintage and wear',print:'Halftone and print',digital:'Chrome and digital',drawn:'Illustration',focus:'Blur, sharpen and light',color:'Color',bend:'Distortion',style:'Layer styles'}
const tones={dark:'Dark parts',light:'Light parts',clear:'Transparency'}
export const patterns={stripes:'Stripes',checker:'Checker',dots:'Dots',grid:'Grid',zigzag:'Zigzag',scales:'Scales',weave:'Weave',houndstooth:'Houndstooth',camo:'Camouflage',carbon:'Carbon',crackle:'Crackle',grain:'Grain'}
export const fxKinds={
 // ----- Vintage and wear
 fade:{name:'Vintage fade',group:'wear',set:{amount:part('Fading',.5),warmth:part('Warmth',.25,-1),lift:part('Lift the blacks',.35)}},
 worn:{name:'Worn ink',group:'wear',set:{amount:part('Wear',.35),size:px('Size',700,3000,20),soft:part('Softness',.15),fine:part('Fine detail',.45),seed}},
 cracks:{name:'Cracked ink',group:'wear',set:{amount:part('Cracks',.4),size:px('Size',1100,4000,60),patchy:part('Patches',.5),seed}},
 edges:{name:'Distressed edges',group:'wear',grow:0,set:{depth:px('Depth',36,300,1),size:px('Roughness size',90,800,4),amount:part('Roughness',.8),seed}},
 washed:{name:'Washed print',group:'wear',set:{amount:part('Washing',.45),size:px('Size',420,2000,20),fade:part('Fading',.3),seed}},
 weather:{name:'Weathered texture',group:'wear',set:{amount:part('Weather',.45),size:px('Size',900,4000,60),angle:deg('Direction',78),streak:part('Streaks',.6),seed}},
 erode:{name:'Ink erosion',group:'wear',set:{depth:px('Eaten away',18,120),rough:part('Roughness',.6),holes:part('Pinholes',.25),size:px('Grain size',40,400,4),seed}},
 grain:{name:'Vintage grain',group:'wear',set:{amount:part('Grain',.35),size:px('Size',5,60,1),mono:flag('One color',true),cut:flag('Cut into the ink'),seed}},
 paper:{name:'Paper transfer',group:'wear',set:{amount:part('Missing ink',.35),size:px('Fiber size',240,1500,20),crease:part('Creases',.4),seed}},
 oldcopy:{name:'Aged photocopy',group:'wear',set:{level:part('Darkness',.5),noise:part('Dirt',.4),streak:part('Streaks',.3),size:px('Dirt size',10,80,1),...toInk,seed}},
 // ----- Halftone and print
 halftone:{name:'Halftone',group:'print',set:{size:px('Dot distance',54,300,3),dot:part('Dot size',1,.3,1.7),angle:deg('Angle',45,-90,90),shape:one('Dots',{round:'Round',square:'Square',diamond:'Diamond',oval:'Oval',line:'Lines',cross:'Cross'}),of:one('Ink goes on',tones),contrast:part('Contrast',.25,-1),light:part('Lightness',0,-1),detail:part('Keep fine detail',.1),cut:part('Leave out faint tones',0,0,.6),own:flag('Keep the colors'),...toInk}},
 colorhalf:{name:'Color halftone',group:'print',set:{size:px('Dot distance',36,300,3),dot:part('Dot size',1,.3,1.7),angle:deg('Turn',0,-90,90),contrast:part('Contrast',.1,-1),light:part('Lightness',0,-1),detail:part('Keep fine detail',.1),strength:part('Ink strength',.9),paper:flag('Paper behind it'),ground:color('Paper color','#ffffff')}},
 hatch:{name:'Crosshatch',group:'print',set:{size:px('Line distance',34,240,4),angle:deg('Angle',45,-90,90),levels:count('Directions',3,1,4),dot:part('Line width',1,.3,2),of:one('Ink goes on',tones),contrast:part('Contrast',.2,-1),light:part('Lightness',0,-1),detail:part('Keep fine detail',.1),cut:part('Leave out faint tones',0,0,.6),wobble:part('Hand-drawn',.35),own:flag('Keep the colors'),...toInk}},
 stipple:{name:'Stipple',group:'print',set:{size:px('Dot distance',20,160,4),dot:part('Dot size',.55,.1,1),of:one('Ink goes on',tones),contrast:part('Contrast',.25,-1),light:part('Lightness',0,-1),detail:part('Keep fine detail',.1),cut:part('Leave out faint tones',0,0,.6),own:flag('Keep the colors'),...toInk,seed}},
 dither:{name:'Dither',group:'print',set:{size:px('Pixel size',12,120,1),way:one('Pattern',{spread:'Diffusion',cross:'Ordered',noise:'Random'}),of:one('Ink goes on',{dark:'Dark parts',light:'Light parts'}),contrast:part('Contrast',.1,-1),light:part('Lightness',0,-1),own:flag('Keep the colors'),steps:count('Steps per color',2,2,6),...toInk}},
 bitmap:{name:'Bitmap',group:'print',set:{level:part('Threshold',.5),smooth:px('Smoothing',4,60),invert:flag('Swap light and dark'),...toInk}},
 bleed:{name:'Ink bleed',group:'print',grow:'spread',set:{spread:px('Spread',14,120),rough:part('Roughness',.35),pool:part('Darker rim',.25),size:px('Grain size',60,400,4),seed}},
 screen:{name:'Screen-print texture',group:'print',set:{mesh:px('Mesh size',9,60,3),amount:part('Mesh',.3),uneven:part('Uneven ink',.3),holes:part('Pinholes',.15),seed}},
 // ----- Chrome and digital
 chrome:{name:'Chrome',group:'digital',set:{look:one('Finish',{mirror:'Mirror',dark:'Dark',sky:'Blue sky',liquid:'Liquid',gold:'Gold',rose:'Rose'}),depth:px('Edge size',90,600,4),shine:part('Contrast',.6),bands:part('Reflections',.5),wave:part('Ripples',.25),angle:deg('Light from',-90),seed}},
 metal:{name:'Metallic',group:'digital',set:{metal:one('Metal',{silver:'Silver',gold:'Gold',copper:'Copper',steel:'Dark steel'}),brush:part('Brushed',.4),angle:deg('Direction',0,-90,90),shine:part('Shine',.55),size:px('Shine size',1600,6000,100),seed}},
 holo:{name:'Holographic',group:'digital',set:{amount:part('Strength',.85),size:px('Size',1500,6000,60),angle:deg('Direction',35),fold:part('Folds',.35),soft:part('Pastel',.55),seed}},
 split:{name:'RGB separation',group:'digital',grow:'by',set:{by:px('Distance',70,400),angle:deg('Direction',0)}},
 fringe:{name:'Chromatic aberration',group:'digital',grow:'by',set:{by:px('Strength',60,300)}},
 glitch:{name:'Glitch',group:'digital',grow:'by',set:{by:px('Shift',160,900),size:px('Slice height',110,900,4),amount:part('How often',.45),split:px('Color split',24,200),seed}},
 pixels:{name:'Pixelation',group:'digital',set:{size:px('Pixel size',60,500,2),shape:one('Shape',{square:'Square',round:'Round',brick:'Bricks'}),gap:part('Gap',0,0,.6)}},
 scan:{name:'Scanlines',group:'digital',set:{size:px('Line distance',24,200,2),width:part('Line width',.45,.05,.95),amount:part('Strength',.55),angle:deg('Angle',0,-90,90),cut:flag('Cut through')}},
 blocks:{name:'Digital distortion',group:'digital',grow:'by',set:{by:px('Shift',140,900),size:px('Block size',260,1500,10),amount:part('How many',.4),seed}},
 lens:{name:'Lens distortion',group:'digital',set:{amount:part('Bulge',.4,-1)}},
 trails:{name:'Motion trails',group:'digital',grow:'by',set:{by:px('Length',420,3000),angle:deg('Direction',0),count:count('Copies',12,2,60),fade:part('Fading',.8),behind:flag('Behind the artwork',true)}},
 thermal:{name:'Thermal mapping',group:'digital',set:{turn:part('Shift',0,-1),smooth:px('Smoothing',12,200),flip:flag('Swap hot and cold')}},
 // ----- Illustration
 cutout:{name:'Cutout',group:'drawn',set:{levels:count('Tones',4,2,10),smooth:px('Smoothing',18,150),color:part('Color strength',1,0,2)}},
 outline:{name:'Ink outline',group:'drawn',set:{width:px('Line width',12,100,1),detail:part('Detail',.55),only:flag('Lines only'),ink:color('Ink color',black)}},
 engrave:{name:'Engraving',group:'drawn',set:{size:px('Line distance',26,200,4),angle:deg('Angle',20,-90,90),flow:part('Follow the shape',.5),contrast:part('Contrast',.2,-1),light:part('Lightness',0,-1),own:flag('Keep the colors'),...toInk}},
 woodcut:{name:'Woodcut',group:'drawn',set:{size:px('Cut distance',52,300,6),angle:deg('Angle',-20,-90,90),rough:part('Rough hand',.55),contrast:part('Contrast',.45,-1),light:part('Lightness',0,-1),own:flag('Keep the colors'),...toInk,seed}},
 comic:{name:'Comic print',group:'drawn',set:{size:px('Dot size',38,240,4),levels:count('Tones',3,2,8),width:px('Line width',12,80),color:part('Color strength',1.3,0,2)}},
 photocopy:{name:'Photocopy',group:'drawn',set:{detail:px('Detail',26,200,2),level:part('Darkness',.5),noise:part('Toner grain',.2),...toInk}},
 silhouette:{name:'High-contrast silhouette',group:'drawn',set:{ink:ink('Color',black),smooth:px('Smoothing',0,100)}},
 duotone:{name:'Duotone',group:'drawn',set:{dark:color('Dark parts','#10204a'),light:color('Light parts','#f3e2c7'),contrast:part('Contrast',.2,-1)}},
 stencil:{name:'Stencil',group:'drawn',set:{level:part('Threshold',.5),smooth:px('Smoothing',16,120),bridge:px('Bridge width',0,200),every:px('Bridge distance',700,3000,40),angle:deg('Bridge angle',90,-90,90),invert:flag('Swap light and dark'),...toInk}},
 poster:{name:'Poster art',group:'drawn',set:{stops:stops('Inks',[[0,'#1d1d1f',1],[.35,'#0d3b8c',1],[.65,'#007aff',1],[1,'#f3e2c7',1]]),smooth:px('Smoothing',12,150),grain:part('Grain between inks',.15)}},
 trace:{name:'Edge detection',group:'drawn',set:{width:px('Line width',8,60,1),gain:part('Strength',.5),own:flag('Keep the colors'),...toInk}},
 sewn:{name:'Stitched or molded',group:'drawn',set:{way:one('Made of',{sewn:'Embroidery',woven:'Woven label',rubber:'Soft rubber'}),colors:count('Thread colors',6,1,12),size:px('Thread width',16,80,3),depth:part('Relief',.6),angle:deg('Direction',18,-90,90),smooth:px('Smoothing',10,80)}},
 // ----- Blur, sharpen and light
 soften:{name:'Soft blur',group:'focus',grow:s=>s.size*1.6,set:{size:px('Blur',60,900)}},
 motion:{name:'Motion blur',group:'focus',grow:s=>s.by*(s.side==='both'?.5:1),set:{by:px('Length',300,2400,1),angle:deg('Direction',0),side:one('Goes to',{both:'Both sides',one:'One side'}),keep:flag('Sharp artwork on top')}},
 zoomblur:{name:'Zoom blur',group:'focus',grow:'by',set:{by:px('Length at the edge',420,2400,1),x:part('Middle, across',.5),y:part('Middle, down',.5),keep:flag('Sharp artwork on top')}},
 spinblur:{name:'Spin blur',group:'focus',grow:s=>s.by*.5,set:{by:px('Length at the edge',420,2400,1),x:part('Middle, across',.5),y:part('Middle, down',.5),keep:flag('Sharp artwork on top')}},
 lensblur:{name:'Lens blur',group:'focus',grow:'size',set:{size:px('Size of the spots',50,300,1),light:part('Bright spots',.5),turn:deg('Turn',0,-60,60)}},
 sharpen:{name:'Sharpen',group:'focus',set:{amount:part('Strength',.8,0,3),size:px('Size',6,60,1),least:part('Leave soft parts alone',.05)}},
 pure:{name:'Clean edges',group:'focus',set:{way:one('Soft edges get',{near:'The colors next to them',mix:'Their color without the old background'}),from:color('Old background','#ffffff'),size:px('Reach',10,80,1)}},
 tidy:{name:'Tidy edges',group:'focus',set:{specks:px('Remove specks up to',0,120),gaps:px('Close gaps up to',0,120),smooth:px('Smooth steps',0,40),crisp:part('Edge hardness',0),haze:part('Remove faint haze',0),white:flag('Remove white rim'),black:flag('Remove black rim'),pure:flag('Clean the edge colors',true),reach:px('Width of the rim',10,60,1)}},
 clarity:{name:'Clarity',group:'focus',set:{amount:part('Strength',.5,-1),size:px('Size',130,600,10)}},
 calm:{name:'Reduce noise',group:'focus',set:{size:px('Size',14,80,1),amount:part('Strength',.5),color:part('Color spots',.7)}},
 bloom:{name:'Glow in light parts',group:'focus',set:{amount:part('Strength',.6,0,2),level:part('Starts at',.6),size:px('Size',120,900,1),tint:color('Color','#ffffff')}},
 vignette:{name:'Vignette',group:'focus',set:{amount:part('Strength',.6,-1),size:part('Size',.7,.1,1.5),soft:part('Softness',.6,.02),color:color('Color','#000000')}},
 relief:{name:'Relief',group:'focus',set:{size:px('Height',16,120,1),angle:deg('Light from',-135),amount:part('Strength',.6,0,2),own:flag('Keep the colors')}},
 // ----- Color
 swap:{name:'Recolor',group:'color',set:{pairs:{name:'Colors',t:'pairs',start:[]},near:part('Tolerance',.6,.02),shade:part('Keep light and shadow',1),grain:flag('Keep texture',true)}},
 drop:{name:'Remove colors',group:'color',set:{colors:{name:'Colors',t:'colors',start:['#ffffff']},near:count('Tolerance',8,0,60),inside:flag('Keep closed-in areas',true)}},
 contrast:{name:'Contrast',group:'color',set:{amount:part('Contrast',.35,-1),light:part('Lightness',0,-1),color:part('Color strength',1,0,2)}},
 recolor:{name:'Replace color',group:'color',set:{from:color('This color','#d8352a'),to:color('Becomes','#007aff'),reach:part('Tolerance',.2,.01),soft:part('Soft edge',.35),shade:flag('Keep light and shadow',true)}},
 reduce:{name:'Reduce colors',group:'color',set:{colors:{name:'Colors',t:'colors',start:['#1d1d1f','#f5f5f7','#007aff','#d8352a']},smooth:px('Smoothing',6,100),mix:part('Dots between colors',0),dot:px('Dot size',12,60,1)}},
 // ----- Distortion
 wave:{name:'Wave',group:'bend',grow:'by',set:{by:px('Height',60,600),size:px('Length',900,4000,20),angle:deg('Direction',0),shift:deg('Start',0),shape:one('Form',{round:'Round',sharp:'Zigzag',step:'Steps'})}},
 ripple:{name:'Ripple',group:'bend',grow:'by',set:{by:px('Height',40,400),size:px('Length',320,2000,20),x:part('Middle, across',.5),y:part('Middle, down',.5)}},
 twirl:{name:'Twirl',group:'bend',set:{turn:deg('Turn',140,-720,720),reach:part('Reach',.9,.05,1.5),x:part('Middle, across',.5),y:part('Middle, down',.5)}},
 pinch:{name:'Pinch',group:'bend',set:{amount:part('Pull in',.5,-1),reach:part('Reach',.9,.05,1.5),x:part('Middle, across',.5),y:part('Middle, down',.5)}},
 displace:{name:'Displacement',group:'bend',grow:'by',set:{by:px('Strength',70,600),size:px('Size',500,3000,10),rough:part('Roughness',.3),seed}},
 smear:{name:'Pixel stretch',group:'bend',grow:'by',set:{by:px('Length',900,4000),at:part('Starts at',.5),angle:deg('Direction',0),fade:part('Fading',.2)}},
 // ----- Layer styles
 shadow:{name:'Drop shadow',group:'style',style:'under',grow:s=>s.by+s.spread+s.blur*1.6,set:{color:color('Color','#000000'),angle:deg('Falls to',45),by:px('Distance',50,1000),spread:px('Spread',0,300),blur:px('Blur',50,600)},opacity:.6},
 inshadow:{name:'Inner shadow',group:'style',style:'over',set:{color:color('Color','#000000'),angle:deg('Falls to',45),by:px('Distance',30,500),spread:px('Spread',0,200),blur:px('Blur',40,400)},opacity:.6},
 glow:{name:'Outer glow',group:'style',style:'under',grow:s=>s.spread+s.blur*1.6,set:{color:color('Color','#5aa9ff'),spread:px('Spread',10,300),blur:px('Blur',110,800)},opacity:.9},
 inglow:{name:'Inner glow',group:'style',style:'over',set:{color:color('Color','#ffffff'),from:one('Starts at',{edge:'The edge',middle:'The middle'}),spread:px('Spread',0,200),blur:px('Blur',80,600)},opacity:.7},
 stroke:{name:'Stroke',group:'style',style:'line',grow:s=>s.side==='inside'?0:s.width+2,set:{width:px('Width',36,400,1),side:one('Side',{outside:'Outside',center:'Center',inside:'Inside'}),ink:ink('Color',white),soft:px('Soft edge',0,80)}},
 contour:{name:'Contour',group:'style',style:'line',grow:s=>s.side==='inside'?s.soft:(s.gap+s.width/(s.side==='center'?2:1))*(s.corner==='sharp'?2.6:1)+s.soft*1.6+(s.push||0)+2,set:{ink:ink('Color',white),width:px('Thickness',36,600,1),gap:px('Distance',0,600),side:one('Position',{outside:'Outside',center:'Center',inside:'Inside'}),corner:one('Corners',{round:'Rounded',sharp:'Sharp',bevel:'Beveled'}),holes:one('Holes in the artwork',{both:'Follow them too',none:'Outside only',fill:'Fill them'}),smooth:px('Smoothness',0,300),soft:px('Feather',0,200),look:one('Made of',{plain:'Ink',satin:'Satin stitch',dash:'Running stitch'}),join:flag('Merge borders that meet',true),tiny:flag('Keep small details',true),least:px('Ignore parts smaller than',0,200,0),push:px('Push to one side',0,600),turn:deg('Direction',45)}},
 paint:{name:'Color overlay',group:'style',style:'over',set:{color:color('Color','#007aff')}},
 blendin:{name:'Gradient overlay',group:'style',style:'over',set:{ink:ink('Gradient',{kind:'linear',angle:90,stops:[[0,'#f5f5f7',1],[1,'#007aff',1]]}),scale:part('Size',1,.1,3)}},
 pattern:{name:'Pattern overlay',group:'style',style:'over',set:{look:one('Pattern',patterns),color:color('Color',black),second:flag('Second color'),ground:color('Second color',white),size:px('Size',160,2000,6),angle:deg('Angle',0),line:part('Thickness',.5,.05,.95)}},
 bevel:{name:'Bevel and emboss',group:'style',style:'over',grow:s=>s.kind==='inner'?0:s.size+2,set:{kind:one('Kind',{inner:'Bevel',outer:'Emboss',pillow:'Pillow'}),form:one('Form',{round:'Round',chisel:'Chisel',step:'Step'}),size:px('Size',50,400,1),depth:part('Depth',.6),soft:px('Softness',4,100),angle:deg('Light from',-135),light:color('Light','#ffffff'),shade:color('Shade','#000000')}},
 extrude:{name:'Extrusion',group:'style',style:'back',grow:'by',set:{by:px('Depth',160,1500),angle:deg('Direction',60),color:color('Color','#0d3b8c'),shade:part('Darker at the end',.4),line:px('Outline',0,100),lineColor:color('Outline color',black)}},
 long:{name:'Long shadow',group:'style',style:'under',grow:'by',set:{by:px('Length',1400,6000),angle:deg('Falls to',45),color:color('Color','#000000'),fade:part('Fading',.6)},opacity:.45}
}
export const fxLimit=16
