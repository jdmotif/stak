import {backdrop,locations} from './background.js'
// People who wear the design. Each one is a photo with a blank garment, and the print is bent, lit and inked to match it.
// Everything happens in this browser: the artwork is never sent anywhere and never redrawn.
import {activeColorway,layersIn} from '../mockup-core.mjs'
import {garments} from './garments.js'
import {resize} from './layers.js'
import {canvasOf} from './noise.js'
import {drawPanel,reach} from './raster.js'

// One line for each photo. Its pictures are dist/mockup-model-{id}.webp and -small.webp (see mockup/prepare/model.mjs) and the outline of the shirt is dist/mockup-shirt-{id}.webp (see mockup/prepare/shirt.py).
// series: the person. Lines with the same series are poses of the same person, in the order they are offered. pose: what the button says.
// series and pose also group the previews in the Photoshoot picker.
// quad: the corners of a 34 cm wide print that starts at the top of the print area (top left, top right, bottom right, bottom left), on a photo 1000 wide.
// bow: how far the middle of the chest hangs below the sides. tint: how much of the light's color goes into the ink. dark: a dark garment.
// hem: only for a shirt that ends inside the print area. Nothing is printed below this line.
export const models=[
 {id:'novalive',series:'Nova',pose:'Over shades',name:'Washed black tee',look:'Nova · Over shades',garment:'tee',color:'#25252a',dark:true,quad:[[300,428],[700,428],[688,924],[288,924]],bow:11,tint:.2},
 {id:'nova',series:'Nova',pose:'Front',name:'Stone grey tee',look:'Model with a platinum crop and sunglasses',garment:'tee',color:'#898487',quad:[[334,398],[684,397],[685,838],[329,836]],bow:10,tint:.45},
 {id:'novastep',series:'Nova',pose:'In motion',name:'Stone grey tee',look:'Model with a platinum crop in motion',garment:'tee',color:'#898487',quad:[[287,398],[621,378],[659,768],[321,815]],bow:13,tint:.45},
 {id:'kailive',series:'Kai',pose:'Big laugh',name:'Washed black tee',look:'Kai · Big laugh',garment:'tee',color:'#25252a',dark:true,quad:[[305,444],[710,444],[707,946],[302,946]],bow:11,tint:.2},
 {id:'kai',series:'Kai',pose:'Front',name:'Washed grey tee',look:'Model with wavy hair',garment:'tee',color:'#75757b',quad:[[340,402],[680,402],[677,826],[341,826]],bow:10,tint:.3},
 {id:'kaistep',series:'Kai',pose:'In motion',name:'Washed grey tee',look:'Model with wavy hair in motion',garment:'tee',color:'#75757b',quad:[[302,402],[642,383],[676,796],[322,828]],bow:11,tint:.3},
 {id:'cruzlive',series:'Cruz',pose:'Chin up',name:'Washed black tee',look:'Cruz · Chin up',garment:'tee',color:'#25252a',dark:true,quad:[[280,445],[688,441],[697,947],[289,951]],bow:11,tint:.2},
 {id:'cruz',series:'Cruz',pose:'Front',name:'Washed black tee',look:'Platinum crop and tattoo sleeves',garment:'tee',color:'#302f34',dark:true,quad:[[304,424],[701,424],[705,924],[298,924]],bow:10,tint:.25},
 {id:'cruzstep',series:'Cruz',pose:'Side look',name:'Washed black tee',look:'Platinum crop and tattoo sleeves',garment:'tee',color:'#302f34',dark:true,quad:[[385,433],[660,473],[684,858],[365,833]],bow:10,tint:.25},
 {id:'jadelive',series:'Jade',pose:'Arm raised',name:'Washed black tee',look:'Jade · Arm raised',garment:'tee',color:'#25252a',dark:true,quad:[[355,426],[740,476],[700,953],[315,903]],bow:11,tint:.2},
 {id:'jade',series:'Jade',pose:'Front',name:'Oatmeal tee',look:'Long braids and wrap sunglasses',garment:'tee',color:'#d2c2b1',quad:[[318,437],[677,437],[683,891],[316,891]],bow:10,tint:.25},
 {id:'jadestep',series:'Jade',pose:'Side look',name:'Oatmeal tee',look:'Long braids and wrap sunglasses',garment:'tee',color:'#d2c2b1',quad:[[349,481],[613,438],[623,790],[310,862]],bow:10,tint:.25},
 {id:'zionlive',series:'Zion',pose:'Wide smile',name:'Washed black hoodie',look:'Zion · Wide smile',garment:'hoodie',color:'#25252a',dark:true,quad:[[300,502],[703,491],[718,866],[315,877]],bow:11,tint:.2},
 {id:'zion',series:'Zion',pose:'Front',name:'Black hoodie',look:'Twists and layered chains',garment:'hoodie',color:'#19191f',dark:true,quad:[[306,399],[706,399],[706,907],[300,907]],bow:10,tint:.25},
 {id:'zionstep',series:'Zion',pose:'Side look',name:'Black hoodie',look:'Twists and layered chains',garment:'hoodie',color:'#19191f',dark:true,quad:[[396,399],[721,439],[681,875],[346,835]],bow:10,tint:.25},
 {id:'ryolive',series:'Ryo',pose:'Punk wink',name:'Washed black tee',look:'Ryo · Punk wink',garment:'tee',color:'#25252a',dark:true,quad:[[308,498],[723,498],[723,1013],[308,1013]],bow:11,tint:.2},
 {id:'ryo',series:'Ryo',pose:'Front',name:'Black tee',look:'Spiky hair and lip ring',garment:'tee',color:'#17171a',dark:true,quad:[[326,465],[701,465],[702,935],[320,935]],bow:10,tint:.25},
 {id:'ryostep',series:'Ryo',pose:'Side look',name:'Black tee',look:'Spiky hair and lip ring',garment:'tee',color:'#17171a',dark:true,quad:[[353,477],[674,419],[689,816],[374,870]],bow:10,tint:.25},
 {id:'lexi',series:'Lexi',pose:'Pink shades',name:'Y2K black crop top',look:'Lexi · Pink shades',garment:'tee',color:'#25252a',dark:true,quad:[[377,535],[703,542],[696,946],[370,939]],bow:11,tint:.2},
 {id:'lexistep',series:'Lexi',pose:'Pockets',name:'Y2K black crop top',look:'Lexi · Pockets',garment:'tee',color:'#25252a',dark:true,quad:[[331,519],[655,510],[662,911],[338,920]],bow:11,tint:.2},
 {id:'mina',series:'Mina',pose:'On hips',name:'Y2K black crop top',look:'Mina · On hips',garment:'tee',color:'#25252a',dark:true,quad:[[367,547],[701,555],[694,969],[360,962]],bow:11,tint:.2},
 {id:'minastep',series:'Mina',pose:'Laughing',name:'Y2K black crop top',look:'Mina · Laughing',garment:'tee',color:'#25252a',dark:true,quad:[[326,546],[667,521],[696,944],[354,969]],bow:11,tint:.2},
 {id:'vega',series:'Vega',pose:'On hips',name:'Fitted black tee',look:'Vega · On hips',garment:'tee',color:'#25252a',dark:true,quad:[[352,503],[676,510],[689,911],[365,904]],bow:11,tint:.2},
 {id:'vegastep',series:'Vega',pose:'Laughing',name:'Fitted black tee',look:'Vega · Laughing',garment:'tee',color:'#25252a',dark:true,quad:[[363,492],[692,485],[676,893],[347,900]],bow:11,tint:.2},
 {id:'dante',series:'Dante',pose:'Chin up',name:'Fitted black tee',look:'Dante · Chin up',garment:'tee',color:'#25252a',dark:true,quad:[[315,481],[712,483],[714,975],[317,974]],bow:11,tint:.2},
 {id:'dantestep',series:'Dante',pose:'Smiling',name:'Fitted black tee',look:'Dante · Smiling',garment:'tee',color:'#25252a',dark:true,quad:[[322,476],[714,490],[705,976],[313,962]],bow:11,tint:.2},
 {id:'zaya',series:'Zaya',pose:'Shades',name:'Fitted black tee',look:'Zaya · Shades',garment:'tee',color:'#25252a',dark:true,quad:[[403,460],[714,478],[696,864],[385,846]],bow:11,tint:.2},
 {id:'zayastep',series:'Zaya',pose:'Pockets',name:'Fitted black tee',look:'Zaya · Pockets',garment:'tee',color:'#25252a',dark:true,quad:[[340,458],[657,460],[657,852],[340,851]],bow:11,tint:.2},
 {id:'enzo',series:'Enzo',pose:'Side smile',name:'Fitted black tee',look:'Enzo · Side smile',garment:'tee',color:'#25252a',dark:true,quad:[[345,462],[703,462],[699,905],[342,905]],bow:11,tint:.2},
 {id:'enzostep',series:'Enzo',pose:'Hair back',name:'Fitted black tee',look:'Enzo · Hair back',garment:'tee',color:'#25252a',dark:true,quad:[[349,449],[716,442],[723,897],[356,904]],bow:11,tint:.2},
 {id:'valentina',series:'Valentina',pose:'On hips',name:'Fitted black tee',look:'Valentina · On hips',garment:'tee',color:'#25252a',dark:true,quad:[[312,594],[722,594],[722,1102],[312,1102]],bow:11,tint:.2},
 {id:'valentinastep',series:'Valentina',pose:'Ponytail',name:'Fitted black tee',look:'Valentina · Ponytail',garment:'tee',color:'#25252a',dark:true,quad:[[347,602],[744,621],[735,1113],[338,1094]],bow:11,tint:.2},
 {id:'iman',series:'Iman',pose:'Direct gaze',name:'Fitted black tee',look:'Iman · Direct gaze',garment:'tee',color:'#25252a',dark:true,quad:[[319,588],[728,588],[728,1095],[319,1095]],bow:11,tint:.2},
 {id:'imanstep',series:'Iman',pose:'Big laugh',name:'Fitted black tee',look:'Iman · Big laugh',garment:'tee',color:'#25252a',dark:true,quad:[[360,622],[756,659],[747,1150],[351,1113]],bow:11,tint:.2},
 {id:'ruby',series:'Ruby',pose:'On hips',name:'Fitted black tee',look:'Ruby · On hips',garment:'tee',color:'#25252a',dark:true,quad:[[321,610],[710,613],[716,1095],[327,1092]],bow:11,tint:.2},
 {id:'rubystep',series:'Ruby',pose:'Hair up',name:'Fitted black tee',look:'Ruby · Hair up',garment:'tee',color:'#25252a',dark:true,quad:[[330,640],[720,645],[746,1129],[356,1124]],bow:11,tint:.2},
 {id:'sora',series:'Sora',pose:'Half smile',name:'Fitted black tee',look:'Sora · Half smile',garment:'tee',color:'#25252a',dark:true,quad:[[315,602],[729,606],[729,1119],[315,1115]],bow:11,tint:.2},
 {id:'sorastep',series:'Sora',pose:'Laughing',name:'Fitted black tee',look:'Sora · Laughing',garment:'tee',color:'#25252a',dark:true,quad:[[305,618],[710,659],[748,1161],[343,1120]],bow:11,tint:.2},
 {id:'ponytaillive',series:'Priya',pose:'Laughing',name:'Washed black tee',look:'Priya · Laughing',garment:'tee',color:'#25252a',dark:true,quad:[[344,475],[734,542],[694,1026],[304,959]],bow:11,tint:.2},
 {id:'ponytail',series:'Priya',pose:'Front',name:'Washed grey tee',look:'Model with a high ponytail',garment:'tee',color:'#737274',quad:[[340,492],[660,492],[660,889],[340,889]],bow:10,tint:.3},
 {id:'ponytailstep',series:'Priya',pose:'In motion',name:'Washed grey tee',look:'Model with a high ponytail',garment:'tee',color:'#737274',quad:[[336,495],[654,483],[671,876],[353,892]],bow:11,tint:.3},
 {id:'twistslive',series:'Jalen',pose:'Easy grin',name:'Washed black tee',look:'Jalen · Easy grin',garment:'tee',color:'#25252a',dark:true,quad:[[304,478],[734,492],[734,1025],[304,1011]],bow:11,tint:.2},
 {id:'twists',series:'Jalen',pose:'Front',name:'Washed grey tee',look:'Model with high-top twists',garment:'tee',color:'#656568',quad:[[340,477],[660,477],[660,874],[340,874]],bow:10,tint:.3},
 {id:'twistsstep',series:'Jalen',pose:'In motion',name:'Washed grey tee',look:'Model with high-top twists',garment:'tee',color:'#656568',quad:[[336,486],[654,474],[671,867],[353,883]],bow:11,tint:.3},
 {id:'shaglive',series:'Maeve',pose:'Windblown',name:'Washed black tee',look:'Maeve · Windblown',garment:'tee',color:'#25252a',dark:true,quad:[[316,519],[718,529],[708,1027],[306,1017]],bow:11,tint:.2},
 {id:'shag',series:'Maeve',pose:'Front',name:'Washed grey tee',look:'Model with a ginger shag',garment:'tee',color:'#6c6b6f',quad:[[340,500],[660,500],[660,897],[340,897]],bow:10,tint:.3},
 {id:'shagstep',series:'Maeve',pose:'In motion',name:'Washed grey tee',look:'Model with a ginger shag',garment:'tee',color:'#6c6b6f',quad:[[336,498],[654,486],[671,879],[353,895]],bow:11,tint:.3},
 {id:'jawlive',series:'Jun',pose:'Hair tuck',name:'Washed black tee',look:'Jun · Hair tuck',garment:'tee',color:'#25252a',dark:true,quad:[[269,454],[665,420],[694,911],[298,945]],bow:11,tint:.2},
 {id:'jaw',series:'Jun',pose:'Front',name:'Washed grey tee',look:'Model with jaw-length black hair in a studio',garment:'tee',color:'#6b6b6d',quad:[[340,492],[660,492],[660,889],[340,889]],bow:10,tint:.3},
 {id:'jawstep',series:'Jun',pose:'In motion',name:'Washed grey tee',look:'Model with jaw-length black hair in a studio',garment:'tee',color:'#6b6b6d',quad:[[336,500],[654,488],[671,881],[353,897]],bow:11,tint:.3},
 {id:'hoopslive',series:'Camila',pose:'Head back',name:'Washed black tee',look:'Camila · Head back',garment:'tee',color:'#25252a',dark:true,quad:[[287,470],[697,461],[707,969],[297,978]],bow:11,tint:.2},
 {id:'hoops',series:'Camila',pose:'Front',name:'Washed grey tee',look:'Model with a low bun and big hoops',garment:'tee',color:'#6e6c6c',quad:[[340,492],[660,492],[660,889],[340,889]],bow:10,tint:.3},
 {id:'hoopsstep',series:'Camila',pose:'In motion',name:'Washed grey tee',look:'Model with a low bun and big hoops',garment:'tee',color:'#6e6c6c',quad:[[336,498],[654,486],[671,879],[353,895]],bow:11,tint:.3},
 {id:'fadelive',series:'Younes',pose:'Wide grin',name:'Washed black tee',look:'Younes · Wide grin',garment:'tee',color:'#25252a',dark:true,quad:[[290,480],[698,450],[716,956],[308,986]],bow:11,tint:.2},
 {id:'fade',series:'Younes',pose:'Front',name:'Washed grey tee',look:'Model with a curly fade and tinted sunglasses',garment:'tee',color:'#6c6c6e',quad:[[340,482],[660,482],[660,879],[340,879]],bow:10,tint:.3},
 {id:'fadestep',series:'Younes',pose:'In motion',name:'Washed grey tee',look:'Model with a curly fade and tinted sunglasses',garment:'tee',color:'#6c6c6e',quad:[[336,493],[654,481],[671,874],[353,890]],bow:11,tint:.3},
 {id:'plaitslive',series:'Kaya',pose:'Chin down',name:'Washed black tee',look:'Kaya · Chin down',garment:'tee',color:'#25252a',dark:true,quad:[[290,445],[700,445],[700,953],[290,953]],bow:11,tint:.2},
 {id:'plaits',series:'Kaya',pose:'Front',name:'Washed grey tee',look:'Model with two long braids',garment:'tee',color:'#6b6a6e',quad:[[340,475],[660,475],[660,872],[340,872]],bow:10,tint:.3},
 {id:'plaitsstep',series:'Kaya',pose:'In motion',name:'Washed grey tee',look:'Model with two long braids',garment:'tee',color:'#6b6a6e',quad:[[336,483],[654,471],[671,864],[353,880]],bow:11,tint:.3},
 {id:'blondlive',series:'Nils',pose:'Side glance',name:'Washed black tee',look:'Nils · Side glance',garment:'tee',color:'#25252a',dark:true,quad:[[277,475],[697,475],[697,996],[277,996]],bow:11,tint:.2},
 {id:'blond',series:'Nils',pose:'Front',name:'Washed grey tee',look:'Model with a bleached mullet',garment:'tee',color:'#69686c',quad:[[340,457],[660,457],[660,854],[340,854]],bow:10,tint:.3},
 {id:'blondstep',series:'Nils',pose:'In motion',name:'Washed grey tee',look:'Model with a bleached mullet',garment:'tee',color:'#69686c',quad:[[336,461],[654,449],[671,842],[353,858]],bow:11,tint:.3},
 {id:'cornrowslive',series:'Amara',pose:'Big smile',name:'Washed black tee',look:'Amara · Big smile',garment:'tee',color:'#25252a',dark:true,quad:[[310,483],[717,498],[731,1003],[324,988]],bow:11,tint:.2},
 {id:'cornrows',series:'Amara',pose:'Front',name:'Washed grey tee',look:'Model with cornrows',garment:'tee',color:'#6b6b6d',quad:[[340,477],[660,477],[660,874],[340,874]],bow:10,tint:.3},
 {id:'cornrowsstep',series:'Amara',pose:'In motion',name:'Washed grey tee',look:'Model with cornrows',garment:'tee',color:'#6b6b6d',quad:[[336,480],[654,468],[671,861],[353,877]],bow:11,tint:.3},
 {id:'buzzlive',series:'Rio',pose:'Shades up',name:'Washed black tee',look:'Rio · Shades up',garment:'tee',color:'#25252a',dark:true,quad:[[318,470],[718,483],[706,979],[306,966]],bow:11,tint:.2},
 {id:'buzz',series:'Rio',pose:'Front',name:'Washed grey tee',look:'Model with a pink buzz cut and silver sunglasses',garment:'tee',color:'#69686c',quad:[[340,490],[660,490],[660,887],[340,887]],bow:10,tint:.3},
 {id:'buzzstep',series:'Rio',pose:'In motion',name:'Washed grey tee',look:'Model with a pink buzz cut and silver sunglasses',garment:'tee',color:'#69686c',quad:[[336,498],[654,486],[671,879],[353,895]],bow:11,tint:.3},
 {id:'topbunlive',series:'Sefa',pose:'Laughing',name:'Washed black tee',look:'Sefa · Laughing',garment:'tee',color:'#25252a',dark:true,quad:[[304,548],[714,548],[714,1056],[304,1056]],bow:11,tint:.2},
 {id:'topbun',series:'Sefa',pose:'Front',name:'Washed grey tee',look:'Model with a curly top bun and a gold chain',garment:'tee',color:'#6f6c69',quad:[[340,510],[660,510],[660,907],[340,907]],bow:10,tint:.3},
 {id:'topbunstep',series:'Sefa',pose:'In motion',name:'Washed grey tee',look:'Model with a curly top bun and a gold chain',garment:'tee',color:'#6f6c69',quad:[[336,516],[654,504],[671,897],[353,913]],bow:11,tint:.3},
 {id:'pixielive',series:'Nour',pose:'Low shades',name:'Washed black tee',look:'Nour · Low shades',garment:'tee',color:'#25252a',dark:true,quad:[[299,475],[704,492],[692,994],[287,977]],bow:11,tint:.2},
 {id:'pixie',series:'Nour',pose:'Front',name:'Washed grey tee',look:'Model with slicked-back hair and black sunglasses',garment:'tee',color:'#66676b',quad:[[340,482],[660,482],[660,879],[340,879]],bow:10,tint:.3},
 {id:'pixiestep',series:'Nour',pose:'In motion',name:'Washed grey tee',look:'Model with slicked-back hair and black sunglasses',garment:'tee',color:'#66676b',quad:[[336,493],[654,481],[671,874],[353,890]],bow:11,tint:.3},
 {id:'afrolive',series:'Imara',pose:'Beaming',name:'Washed black hoodie',look:'Imara · Beaming',garment:'hoodie',color:'#25252a',dark:true,quad:[[301,488],[711,507],[702,888],[292,869]],bow:11,tint:.2},
 {id:'afro',series:'Imara',pose:'Front',name:'Washed grey hoodie',look:'Model with a round afro',garment:'hoodie',color:'#747375',quad:[[354,502],[646,502],[646,788],[354,788]],bow:8,tint:.3},
 {id:'afrostep',series:'Imara',pose:'In motion',name:'Washed grey hoodie',look:'Model with a round afro',garment:'hoodie',color:'#717072',quad:[[348,506],[636,498],[645,782],[357,790]],bow:8,tint:.3},
 {id:'beanielive',series:'Luca',pose:'Hat tip',name:'Washed black hoodie',look:'Luca · Hat tip',garment:'hoodie',color:'#25252a',dark:true,quad:[[241,484],[645,439],[655,815],[251,860]],bow:11,tint:.2},
 {id:'beanie',series:'Luca',pose:'Front',name:'Washed grey hoodie',look:'Model in a black beanie',garment:'hoodie',color:'#707072',quad:[[354,502],[646,502],[646,788],[354,788]],bow:8,tint:.3},
 {id:'beaniestep',series:'Luca',pose:'In motion',name:'Washed grey hoodie',look:'Model in a black beanie',garment:'hoodie',color:'#6b6b6f',quad:[[348,506],[636,498],[645,782],[357,790]],bow:8,tint:.3},
 {id:'silverlive',series:'Mei',pose:'Breeze',name:'Washed black hoodie',look:'Mei · Breeze',garment:'hoodie',color:'#25252a',dark:true,quad:[[327,484],[717,464],[705,827],[315,847]],bow:11,tint:.2},
 {id:'silver',series:'Mei',pose:'Front',name:'Washed grey hoodie',look:'Model with long silver hair',garment:'hoodie',color:'#6e6d6f',quad:[[354,512],[646,512],[646,798],[354,798]],bow:8,tint:.3},
 {id:'silverstep',series:'Mei',pose:'In motion',name:'Washed grey hoodie',look:'Model with long silver hair',garment:'hoodie',color:'#6d6c6e',quad:[[348,516],[636,508],[645,792],[357,800]],bow:8,tint:.3},
 {id:'waveslive',series:'Kofi',pose:'Laughing',name:'Washed black hoodie',look:'Kofi · Laughing',garment:'hoodie',color:'#25252a',dark:true,quad:[[302,457],[692,468],[682,831],[292,820]],bow:11,tint:.2},
 {id:'waves',series:'Kofi',pose:'Front',name:'Washed grey hoodie',look:'Model with short waves and yellow glasses',garment:'hoodie',color:'#6c6c6f',quad:[[354,502],[646,502],[646,788],[354,788]],bow:8,tint:.3},
 {id:'wavesstep',series:'Kofi',pose:'In motion',name:'Washed grey hoodie',look:'Model with short waves and yellow glasses',garment:'hoodie',color:'#67686c',quad:[[348,506],[636,498],[645,782],[357,790]],bow:8,tint:.3},
 {id:'wavylive',series:'Dilan',pose:'Laughing',name:'Washed black hoodie',look:'Dilan · Laughing',garment:'hoodie',color:'#25252a',dark:true,quad:[[310,526],[715,502],[696,879],[291,903]],bow:11,tint:.2},
 {id:'wavy',series:'Dilan',pose:'Front',name:'Washed grey hoodie',look:'Model with long wavy hair',garment:'hoodie',color:'#6c6c6f',quad:[[354,502],[646,502],[646,788],[354,788]],bow:8,tint:.3},
 {id:'wavystep',series:'Dilan',pose:'In motion',name:'Washed grey hoodie',look:'Model with long wavy hair',garment:'hoodie',color:'#69696e',quad:[[348,506],[636,498],[645,782],[357,790]],bow:8,tint:.3},
 {id:'spikeslive',series:'Minh',pose:'Wink',name:'Washed black hoodie',look:'Minh · Wink',garment:'hoodie',color:'#25252a',dark:true,quad:[[304,525],[714,510],[701,891],[291,906]],bow:11,tint:.2},
 {id:'spikes',series:'Minh',pose:'Front',name:'Washed grey hoodie',look:'Model with blue spiky hair',garment:'hoodie',color:'#6c6b6e',quad:[[354,502],[646,502],[646,788],[354,788]],bow:8,tint:.3},
 {id:'spikesstep',series:'Minh',pose:'In motion',name:'Washed grey hoodie',look:'Model with blue spiky hair',garment:'hoodie',color:'#66666b',quad:[[348,506],[636,498],[645,782],[357,790]],bow:8,tint:.3},
 {id:'freckleslive',series:'Caio',pose:'Chin up',name:'Washed black hoodie',look:'Caio · Chin up',garment:'hoodie',color:'#25252a',dark:true,quad:[[322,534],[722,516],[704,888],[304,906]],bow:11,tint:.2},
 {id:'freckles',series:'Caio',pose:'Front',name:'Washed grey hoodie',look:'Model with golden curls and freckles',garment:'hoodie',color:'#6d6d70',quad:[[354,502],[646,502],[646,788],[354,788]],bow:8,tint:.3},
 {id:'frecklesstep',series:'Caio',pose:'In motion',name:'Washed grey hoodie',look:'Model with golden curls and freckles',garment:'hoodie',color:'#68686d',quad:[[348,506],[636,498],[645,782],[357,790]],bow:8,tint:.3},
 {id:'knotslive',series:'Thandi',pose:'Side laugh',name:'Washed black hoodie',look:'Thandi · Side laugh',garment:'hoodie',color:'#25252a',dark:true,quad:[[314,504],[703,510],[690,872],[301,866]],bow:11,tint:.2},
 {id:'knots',series:'Thandi',pose:'Front',name:'Washed grey hoodie',look:'Model with bantu knots',garment:'hoodie',color:'#6c6b6e',quad:[[354,502],[646,502],[646,788],[354,788]],bow:8,tint:.3},
 {id:'knotsstep',series:'Thandi',pose:'In motion',name:'Washed grey hoodie',look:'Model with bantu knots',garment:'hoodie',color:'#68686c',quad:[[348,506],[636,498],[645,782],[357,790]],bow:8,tint:.3},
 {id:'braidslive',series:'Zuri',pose:'Off camera',name:'Washed black tee',look:'Zuri · Off camera',garment:'tee',color:'#25252a',dark:true,quad:[[255,501],[669,453],[711,966],[297,1014]],bow:11,tint:.2},
 {id:'braids',series:'Zuri',pose:'Hands in pockets',name:'Off-white tee',look:'Model with long braids',garment:'tee',color:'#e6dfd3',quad:[[362.5,501],[630,495.5],[633.5,830],[366.5,836]],bow:11,tint:.6},
 {id:'braidsstep',series:'Zuri',pose:'Walking',name:'Off-white tee',look:'Model with long braids',garment:'tee',color:'#e6dfd3',quad:[[369,466],[631,466],[631,794],[369,794]],bow:11,tint:.6},
 {id:'renlive',series:'Ren',pose:'Half smile',name:'Washed charcoal tee',look:'Ren with a crooked smile, bleached hair and tattoo sleeves',garment:'tee',color:'#323236',dark:true,quad:[[303,414],[708,409],[688,900],[293,907]],bow:14,tint:.2},
 {id:'inked',series:'Ren',pose:'Front',name:'Faded black tee',look:'Model with tattooed arms',garment:'tee',color:'#2c2b2e',dark:true,quad:[[340,449],[665,451],[657,857],[356,852]],bow:10,tint:.25},
 {id:'inkedstep',series:'Ren',pose:'Side look',name:'Faded black tee',look:'Model with tattooed arms',garment:'tee',color:'#2c2b2e',dark:true,quad:[[344,436],[655,437],[652,825],[349,824]],bow:10,tint:.25},
 {id:'copperlive',series:'Asha',pose:'Dimpled smile',name:'Washed black tee',look:'Asha · Dimpled smile',garment:'tee',color:'#25252a',dark:true,quad:[[322,473],[717,534],[676,1024],[281,963]],bow:11,tint:.2},
 {id:'copper',series:'Asha',pose:'Hand on belt',name:'Sand tee',look:'Model with copper hair',garment:'tee',color:'#cdb9a0',quad:[[366,535],[624,531.5],[620,850],[361,854]],bow:11,tint:.15,hem:[[300,938],[440,904],[500,885],[545,864],[640,844],[720,836]]},
 {id:'copperstep',series:'Asha',pose:'Relaxed',name:'Sand tee',look:'Model with copper hair',garment:'tee',color:'#cdb9a0',quad:[[371,505],[633,505],[633,832],[371,832]],bow:11,tint:.15},
 {id:'curlslive',series:'Mateo',pose:'Looking up',name:'Washed black tee',look:'Mateo · Looking up',garment:'tee',color:'#25252a',dark:true,quad:[[296,503],[719,475],[733,1000],[310,1028]],bow:11,tint:.2},
 {id:'curls',series:'Mateo',pose:'Front',name:'Navy tee',look:'Model with dark curls',garment:'tee',color:'#23233a',dark:true,quad:[[372,478],[647,474],[640,815],[365,819]],bow:10,tint:0},
 {id:'curlsstep',series:'Mateo',pose:'In motion',name:'Navy tee',look:'Model with dark curls',garment:'tee',color:'#23233a',dark:true,quad:[[368,470],[636,470],[636,805],[368,805]],bow:10,tint:0},
 {id:'boblive',series:'Layla',pose:'Smirk',name:'Washed black hoodie',look:'Layla · Smirk',garment:'hoodie',color:'#25252a',dark:true,quad:[[325,511],[719,506],[703,872],[309,877]],bow:11,tint:.2},
 {id:'bob',series:'Layla',pose:'Front',name:'Off-white hoodie',look:'Model with a short bob',garment:'hoodie',color:'#e8e3da',quad:[[373,462],[638,460],[636,721],[371,723]],bow:8,tint:.5},
 {id:'bobstep',series:'Layla',pose:'Side look',name:'Off-white hoodie',look:'Model with a short bob',garment:'hoodie',color:'#e8e3da',quad:[[378,442],[636,442],[636,690],[378,690]],bow:8,tint:.5},
 {id:'locslive',series:'Malik',pose:'Head back',name:'Washed black hoodie',look:'Malik · Head back',garment:'hoodie',color:'#25252a',dark:true,quad:[[326,514],[736,474],[716,855],[306,895]],bow:11,tint:.2},
 {id:'locs',series:'Malik',pose:'Front',name:'Charcoal hoodie',look:'Model with locs',garment:'hoodie',color:'#3f3f42',dark:true,quad:[[339,474],[597,458.5],[607,694],[349,709]],bow:8,tint:.2},
 {id:'locsstep',series:'Malik',pose:'In motion',name:'Charcoal hoodie',look:'Model with locs',garment:'hoodie',color:'#3f3f42',dark:true,quad:[[340,484],[598,484],[598,718],[340,718]],bow:8,tint:.2},
 {id:'mulletlive',series:'Freya',pose:'Playing around',name:'Washed black tee',look:'Freya · Playing around',garment:'tee',color:'#25252a',dark:true,quad:[[307,467],[699,480],[683,966],[291,953]],bow:11,tint:.2},
 {id:'mullet',series:'Freya',pose:'Front',name:'Washed black tee',look:'Model with a red mullet',garment:'tee',color:'#2b2a2d',dark:true,quad:[[387,500],[642,500],[636,842],[381,842]],bow:10,tint:.2},
 {id:'mulletstep',series:'Freya',pose:'Relaxed',name:'Washed black tee',look:'Model with a red mullet',garment:'tee',color:'#2b2a2d',dark:true,quad:[[372,494],[628,494],[628,816],[372,816]],bow:10,tint:.2},
 {id:'rooftoplive',series:'Ash',pose:'Half smile',name:'Washed black tee',look:'Ash · Half smile',garment:'tee',color:'#25252a',dark:true,quad:[[303,482],[707,484],[703,985],[299,983]],bow:11,tint:.2},
 {id:'rooftop',series:'Ash',pose:'Hand in pocket',name:'Black tee',look:'Model with a neck tattoo',garment:'tee',color:'#272324',dark:true,quad:[[385,490],[650,488],[640,822],[375,826]],bow:10,tint:.15},
 {id:'rooftopstep',series:'Ash',pose:'Relaxed',name:'Black tee',look:'Model with a neck tattoo',garment:'tee',color:'#272324',dark:true,quad:[[372,470],[637,470],[637,804],[372,804]],bow:10,tint:.15},
 {id:'slatelive',series:'Yuna',pose:'Hair toss',name:'Washed black tee',look:'Yuna · Hair toss',garment:'tee',color:'#25252a',dark:true,quad:[[302,539],[711,474],[753,981],[344,1046]],bow:11,tint:.2},
 {id:'slate',series:'Yuna',pose:'Side look',name:'Slate blue tee',look:'Model with a wolf cut',garment:'tee',color:'#5c7085',dark:true,quad:[[378,566],[618,564],[618,860],[378,862]],bow:9,tint:0},
 {id:'slatestep',series:'Yuna',pose:'Hand in pocket',name:'Slate blue tee',look:'Model with a wolf cut',garment:'tee',color:'#5c7085',dark:true,quad:[[380,548],[624,548],[624,850],[380,850]],bow:9,tint:0},
 {id:'concretelive',series:'Emir',pose:'Low shades',name:'Washed black hoodie',look:'Emir · Low shades',garment:'hoodie',color:'#25252a',dark:true,quad:[[358,488],[764,452],[727,830],[321,866]],bow:11,tint:.2},
 {id:'concrete',series:'Emir',pose:'Front',name:'Dark brown hoodie',look:'Model with a moustache and sunglasses',garment:'hoodie',color:'#2e2424',dark:true,quad:[[375,482],[609,482],[610,695],[374,695]],bow:7,tint:0},
 {id:'concretestep',series:'Emir',pose:'Side look',name:'Dark brown hoodie',look:'Model with a moustache and sunglasses',garment:'hoodie',color:'#2e2424',dark:true,quad:[[374,464],[610,464],[610,676],[374,676]],bow:7,tint:0},
 {id:'towerslive',series:'Tariq',pose:'Leaning in',name:'Washed black tee',look:'Tariq · Leaning in',garment:'tee',color:'#25252a',dark:true,quad:[[313,561],[713,503],[743,999],[343,1057]],bow:11,tint:.2},
 {id:'towers',series:'Tariq',pose:'Selfie',name:'Forest green tee',look:'Model with bleached twists',garment:'tee',color:'#1f4a38',dark:true,quad:[[381,679],[649,651],[671,952],[435,972]],bow:14,tint:0},
 {id:'towersstep',series:'Tariq',pose:'Standing',name:'Forest green tee',look:'Model with bleached twists',garment:'tee',color:'#1f4a38',dark:true,quad:[[390,572],[645,572],[645,892],[390,892]],bow:14,tint:0},
 {id:'tunnellive',series:'Imani',pose:'Side glance',name:'Washed black tee',look:'Imani · Side glance',garment:'tee',color:'#25252a',dark:true,quad:[[282,440],[686,480],[666,981],[262,941]],bow:11,tint:.2},
 {id:'tunnel',series:'Imani',pose:'Front',name:'White tee',look:'Model with a platinum buzz cut',garment:'tee',color:'#e9e9e6',quad:[[404,416],[582,418],[582,638],[404,636]],bow:7,tint:.4},
 {id:'tunnelstep',series:'Imani',pose:'Walking',name:'White tee',look:'Model with a platinum buzz cut',garment:'tee',color:'#e9e9e6',quad:[[404,413],[586,413],[586,640],[404,640]],bow:7,tint:.4},
 {id:'goldlive',series:'Sari',pose:'Chin lifted',name:'Washed black tee',look:'Sari · Chin lifted',garment:'tee',color:'#25252a',dark:true,quad:[[315,485],[704,540],[665,1022],[276,967]],bow:11,tint:.2},
 {id:'gold',series:'Sari',pose:'Hand up',name:'Burgundy tee',look:'Model with gold jewelry',garment:'tee',color:'#4b1526',dark:true,quad:[[350,556],[632,560],[618,908],[332,902]],bow:11,tint:0},
 {id:'goldstep',series:'Sari',pose:'Hands on hips',name:'Burgundy tee',look:'Model with gold jewelry',garment:'tee',color:'#4b1526',dark:true,quad:[[367,556],[657,556],[657,914],[367,914]],bow:11,tint:0},
 {id:'storelive',series:'Mika',pose:'Big laugh',name:'Washed black tee',look:'Mika · Big laugh',garment:'tee',color:'#25252a',dark:true,quad:[[274,535],[671,470],[707,962],[310,1027]],bow:11,tint:.2},
 {id:'store',series:'Mika',pose:'Drink up',name:'Charcoal tee',look:'Model winking',garment:'tee',color:'#2b2b2e',dark:true,quad:[[357,570],[632,562],[646,902],[372,910]],bow:10,tint:.2},
 {id:'storestep',series:'Mika',pose:'Relaxed',name:'Charcoal tee',look:'Model with a drink',garment:'tee',color:'#2b2b2e',dark:true,quad:[[362,550],[637,550],[637,892],[362,892]],bow:10,tint:.2},
 {id:'courtlive',series:'Tama',pose:'Tousled',name:'Washed black tee',look:'Tama · Tousled',garment:'tee',color:'#25252a',dark:true,quad:[[226,532],[642,477],[678,993],[262,1048]],bow:11,tint:.2},
 {id:'court',series:'Tama',pose:'Laughing',name:'Cream tee',look:'Model laughing',garment:'tee',color:'#e2d3bb',quad:[[318,672],[636,652],[664,1045],[344,1062]],bow:14,tint:.3},
 {id:'courtstep',series:'Tama',pose:'Side look',name:'Cream tee',look:'Model with curls',garment:'tee',color:'#e2d3bb',quad:[[367,570],[623,570],[623,890],[367,890]],bow:14,tint:.3},
 {id:'petrollive',series:'Finn',pose:'Windblown',name:'Washed black hoodie',look:'Finn · Windblown',garment:'hoodie',color:'#25252a',dark:true,quad:[[268,499],[677,491],[701,871],[292,879]],bow:11,tint:.2},
 {id:'petrol',series:'Finn',pose:'Leaning',name:'Grey hoodie',look:'Finn with swept-back hair',garment:'hoodie',color:'#a4a7ad',quad:[[368,492],[580,492],[566,688],[354,684]],bow:7,tint:.4},
 {id:'petrolstep',series:'Finn',pose:'Hand in pocket',name:'Grey hoodie',look:'Finn with swept-back hair',garment:'hoodie',color:'#a4a7ad',quad:[[366,495],[578,493],[570,688],[358,690]],bow:7,tint:.4},
 {id:'hijablive',series:'Amina',pose:'Wink',name:'Washed black tee',look:'Amina · Wink',garment:'tee',color:'#25252a',dark:true,quad:[[308,503],[701,497],[696,984],[303,990]],bow:11,tint:.2},
 {id:'hijab',series:'Amina',pose:'Hands up',name:'Rust tee',look:'Model in a brown hijab',garment:'tee',color:'#8a4630',dark:true,quad:[[362,542],[648,540],[646,892],[362,894]],bow:11,tint:0},
 {id:'hijabstep',series:'Amina',pose:'Relaxed',name:'Rust tee',look:'Model in a brown hijab',garment:'tee',color:'#8a4630',dark:true,quad:[[368,540],[652,540],[652,892],[368,892]],bow:11,tint:0},
 {id:'lanilive',series:'Lani',pose:'Laughing',name:'Black boxy tee',look:'Lani laughing with one arm raised and a silk bandana',garment:'tee',color:'#18181b',dark:true,quad:[[338,482],[758,546],[688,1050],[272,992]],bow:16,tint:.14},
 {id:'bandana',series:'Lani',pose:'Hand up',name:'Jet black tee',look:'Model with a bandana and hoops',garment:'tee',color:'#17171b',dark:true,quad:[[361,500],[712,494],[692,933],[346,939]],bow:11,tint:.1},
 {id:'bandanastep',series:'Lani',pose:'Relaxed',name:'Jet black tee',look:'Model with a bandana and hoops',garment:'tee',color:'#17171b',dark:true,quad:[[339,459],[674,457],[676,875],[340,878]],bow:11,tint:.1},
 {id:'cameralive',series:'Hana',pose:'Snapshots',name:'Washed black tee',look:'Hana · Snapshots',garment:'tee',color:'#25252a',dark:true,quad:[[334,491],[735,503],[715,1000],[314,988]],bow:11,tint:.2},
 {id:'camera',series:'Hana',pose:'Camera up',name:'Bright white tee',look:'Model with spiky hair and a camera',garment:'tee',color:'#ececee',quad:[[383,452],[592,450],[588,708],[379,710]],bow:8,tint:.4},
 {id:'camerastep',series:'Hana',pose:'Camera down',name:'Bright white tee',look:'Model with spiky hair and a small camera',garment:'tee',color:'#ececee',quad:[[400,420],[605,420],[605,674],[400,674]],bow:8,tint:.4},
 {id:'bunslive',series:'Nia',pose:'Head tilt',name:'Washed black tee',look:'Nia · Head tilt',garment:'tee',color:'#25252a',dark:true,quad:[[265,527],[665,470],[697,966],[297,1023]],bow:11,tint:.2},
 {id:'buns',series:'Nia',pose:'Fixing glasses',name:'Baby pink tee',look:'Model with braided space buns and tinted glasses',garment:'tee',color:'#efd5d9',quad:[[371,448],[584,444],[600,712],[386,720]],bow:9,tint:.2},
 {id:'bunsstep',series:'Nia',pose:'Walking',name:'Baby pink tee',look:'Model with braided space buns and tinted glasses',garment:'tee',color:'#efd5d9',quad:[[378,443],[584,443],[584,700],[378,700]],bow:9,tint:.2},
 {id:'visorlive',series:'Diego',pose:'Salute',name:'Washed black tee',look:'Diego · Salute',garment:'tee',color:'#25252a',dark:true,quad:[[322,464],[733,474],[711,984],[300,974]],bow:11,tint:.2},
 {id:'visor',series:'Diego',pose:'Hand up',name:'Sky blue tee',look:'Model with frosted tips and a silver visor',garment:'tee',color:'#b7c9d6',quad:[[395,454],[625,451],[624,741],[392,743]],bow:9,tint:.2},
 {id:'visorstep',series:'Diego',pose:'Hands in pockets',name:'Sky blue tee',look:'Model with frosted tips and a silver visor',garment:'tee',color:'#b7c9d6',quad:[[388,438],[620,438],[620,728],[388,728]],bow:9,tint:.2},
 {id:'headphoneslive',series:'Arjun',pose:'In the groove',name:'Washed black tee',look:'Arjun · In the groove',garment:'tee',color:'#25252a',dark:true,quad:[[348,459],[748,459],[719,955],[319,955]],bow:11,tint:.2},
 {id:'headphones',series:'Arjun',pose:'Listening',name:'Cherry red tee',look:'Model with headphones and shaggy hair',garment:'tee',color:'#ad222f',dark:true,quad:[[384,470],[628,468],[626,775],[382,777]],bow:9,tint:0},
 {id:'headphonesstep',series:'Arjun',pose:'Relaxed',name:'Cherry red tee',look:'Model with headphones and shaggy hair',garment:'tee',color:'#ad222f',dark:true,quad:[[380,452],[626,452],[626,760],[380,760]],bow:9,tint:0},
 {id:'fliplive',series:'Astrid',pose:'Calling',name:'Washed black tee',look:'Astrid · Calling',garment:'tee',color:'#25252a',dark:true,quad:[[350,497],[691,509],[658,932],[317,920]],bow:11,tint:.2},
 {id:'flip',series:'Astrid',pose:'On the phone',name:'Apple green tee',look:'Model laughing on a flip phone',garment:'tee',color:'#3f9a35',dark:true,quad:[[394,494],[633,490],[621,790],[380,796]],bow:9,tint:0},
 {id:'flipstep',series:'Astrid',pose:'Relaxed',name:'Apple green tee',look:'Model with long wavy hair and a flip phone',garment:'tee',color:'#3f9a35',dark:true,quad:[[382,492],[624,492],[624,794],[382,794]],bow:9,tint:0},
 {id:'bucketlive',series:'Sol',pose:'Sly smile',name:'Washed black hoodie',look:'Sol · Sly smile',garment:'hoodie',color:'#25252a',dark:true,quad:[[324,544],[705,532],[693,886],[312,898]],bow:11,tint:.2},
 {id:'bucket',series:'Sol',pose:'Hand up',name:'Lilac hoodie',look:'Model in a fluffy white bucket hat',garment:'hoodie',color:'#dbd2e2',quad:[[376,490],[610,492],[604,702],[368,698]],bow:7,tint:.2},
 {id:'bucketstep',series:'Sol',pose:'Hands in pockets',name:'Lilac hoodie',look:'Model in a fluffy white bucket hat',garment:'hoodie',color:'#dbd2e2',quad:[[390,480],[624,480],[624,692],[390,692]],bow:7,tint:.2}
]
// Every person once, and the poses of one person.
export const cast=[...new Set(models.map(m=>m.series))]
export const posesOf=model=>models.filter(m=>m.series===model.series)
export const modelTitle=m=>m.series+' · '+m.pose
export const modelPhoto=(id,small)=>'/mockup-model-'+id+(small?'-small':'')+'.webp?v=sky1'
const WIDE=34,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))

// The layers of the front or the back, moved to the front of the model's garment. Cloth effects that cover the whole piece stay behind.
export function worn(project,model,face='front'){
 const all=garments[project.garment].panels,a=(all[face]||Object.values(all)[0]).area,b=garments[model.garment].panels.front.area,front=layersIn(project,activeColorway(project)).filter(l=>l.panel===face&&l.visible)
 const cover=l=>['fill','texture'].includes(l.type)&&l.w>=a.w&&l.h>=a.h,layers=front.filter(l=>!cover(l)).map(l=>({...structuredClone(l),panel:'front'}))
 // On another piece the design keeps its distance from the top. It moves up, and then shrinks as a whole, only when it would not fit.
 if(layers.length&&a!==b){
  const r=reach(layers),k=Math.min(1,b.w/(r.x1-r.x0),b.h/(r.y1-r.y0)),mid=clamp((r.x0+r.x1)/2-a.x,(k*(r.x1-r.x0)-b.w)/2,(b.w-k*(r.x1-r.x0))/2)+b.x,top=b.y+b.h/2-clamp(a.y+a.h/2-r.y1,0,b.h-k*(r.y1-r.y0)),x=(r.x0+r.x1)/2
  for(const l of layers){resize(l,l.w*k,l.h*k);l.x=mid+(l.x-x)*k;l.y=top+(l.y-r.y1)*k}
 }
 return {layers,skipped:front.length-layers.length}
}

const toLinear=Float32Array.from({length:256},(_,i)=>{const x=i/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4})
const toScreen=Uint8ClampedArray.from({length:16385},(_,i)=>{const x=i/16384;return Math.round(255*(x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055))})
// A soft blur: three running averages in each direction.
function blur(from,w,h,sigma){
 let a=Float32Array.from(from),b=new Float32Array(w*h);const ideal=Math.sqrt(4*sigma*sigma+1),low=Math.floor((ideal-1)/2),n=low*2+1,few=Math.round((12*sigma*sigma-3*n*n-12*n-9)/(-4*n-4))
 for(let pass=0;pass<3;pass++){
  const r=pass<few?low:low+1,k=1/(r*2+1)
  for(const [count,length,next,step] of [[h,w,w,1],[w,h,1,w]]){
   for(let j=0;j<count;j++){
    const o=j*next,at=i=>a[o+clamp(i,0,length-1)*step];let sum=0;for(let i=-r;i<=r;i++)sum+=at(i)
    for(let i=0;i<length;i++){b[o+i*step]=sum*k;sum+=at(i+r+1)-at(i-r)}
   }
   [a,b]=[b,a]
  }
 }
 return a
}
const rank=(values,part)=>{const v=Float32Array.from(values).sort();return v[Math.min(v.length-1,Math.floor(v.length*part))]}
// From a place on the photo to a place on the print, where the print is 1 by 1.
function flatten(q){
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,d=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/d,k=(dx1*sy-sx*dy1)/d
 const a=x1-x0+g*x1,b=x3-x0+k*x3,c=x0,e=y1-y0+g*y1,f=y3-y0+k*y3,i=y0
 // The inverse of [a b c; e f i; g k 1].
 const A=f-i*k,B=c*k-b,C=b*i-c*f,D=i*g-e,E=a-c*g,F=c*e-a*i,G=e*k-f*g,H=b*g-a*k,I=a*f-b*e
 return {to:(x,y)=>{const w=G*x+H*y+I;return [(A*x+B*y+C)/w,(D*x+E*y+F)/w]},from:(u,v)=>{const w=g*u+k*v+1;return [(a*u+b*v+c)/w,(e*u+f*v+i)/w]}}
}
const span=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// Estimate the illuminant from bright, nearly neutral areas away from the ink.
// A saturated garment or a colored backdrop must not dye a white logo.
function sceneWhite(photo){
 const c=canvasOf(80,100),ctx=c.getContext('2d')
 ctx.drawImage(photo,0,0,80,100)
 const pixels=ctx.getImageData(0,0,80,100).data,white=[0,0,0]
 let total=0
 for(let i=0;i<pixels.length;i+=4){
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b)
  if(lo<145||hi-lo>42||hi>=253)continue
  const weight=((lo-145)/100)**2
  total+=weight
  for(let k=0;k<3;k++)white[k]+=weight*toLinear[pixels[i+k]]
 }
 const mean=(white[0]+white[1]+white[2])/3
 return white.map(v=>clamp(1+.55*(v-mean)/(mean+10),.94,1.06))
}
const kept=new Map()
// Reads the folds, the light and the weave of one photo. The answer is kept, so changing the design is quick.
async function study(model){
 if(kept.has(model.id))return kept.get(model.id)
 const photo=new Image();photo.src=modelPhoto(model.id);await photo.decode()
 const W=photo.naturalWidth,H=photo.naturalHeight,s=W/1000,fine=W/3634,quad=model.quad.map(p=>p.map(v=>v*s)),place=flatten(quad),bow=model.bow*s
 const area=garments[model.garment].panels.front.area,tall=WIDE*(span(quad[0],quad[3])+span(quad[1],quad[2]))/(span(quad[0],quad[1])+span(quad[3],quad[2])),spot=garments[model.garment].places.find(p=>p.id==='full-front'),top=spot.y+spot.h/2
 const corners=[-1,1].flatMap(i=>[-1,1].map(j=>place.from((area.x+i*area.w/2)/WIDE+.5,(top-area.y-j*area.h/2)/tall))),margin=50*s
 const x0=Math.max(0,Math.floor(Math.min(...corners.map(c=>c[0]))-margin)),y0=Math.max(0,Math.floor(Math.min(...corners.map(c=>c[1]))-margin)),w=Math.min(W,Math.ceil(Math.max(...corners.map(c=>c[0]))+margin))-x0,h=Math.min(H,Math.ceil(Math.max(...corners.map(c=>c[1]))+margin))-y0,n=w*h
 const c=canvasOf(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(photo,-x0,-y0);const cloth=x.getImageData(0,0,w,h),d=cloth.data
 const log=new Float32Array(n);for(let i=0;i<n;i++)log[i]=Math.log(toLinear[d[i*4]]*.2126+toLinear[d[i*4+1]]*.7152+toLinear[d[i*4+2]]*.0722+.004)
 // Folds: the slope of the softened light moves the print sideways and up or down.
 const f=blur(blur(log,w,h,14*fine),w,h,22*fine),gx=new Float32Array(n),gy=new Float32Array(n),steep=new Float32Array(n)
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){gx[i]=f[i+(k<w-1?1:0)]-f[i-(k?1:0)];gy[i]=f[i+(j<h-1?w:0)]-f[i-(j?w:0)];steep[i]=Math.hypot(gx[i],gy[i])}
 // Narrow folds run through letters too. Use the local residual only, so a
 // broad falloff across the torso doesn't shift the whole graphic twice.
 const mid=blur(log,w,h,7*fine)
 const delta=(a,b)=>clamp((mid[a]-mid[b]-f[a]+f[b])*fine*13,-1,1)*2.6*fine
 const m=rank(steep,.97)||1;for(let i=0;i<n;i++){const k=7*fine/m/Math.max(1,steep[i]/m);gx[i]*=k;gy[i]*=k}
 const mx=blur(gx,w,h,12*fine),my=blur(gy,w,h,12*fine),low=blur(log,w,h,3*fine),u=new Float32Array(n),v=new Float32Array(n),inside=[],sum=[0,0,0]
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){
  const X=x0+k+mx[i]+delta(i+(k<w-1?1:0),i-(k?1:0))
  const Y=y0+j+my[i]+delta(i+(j<h-1?w:0),i-(j?w:0)),side=clamp(place.to(X,Y)[0]*2-1,-1.2,1.2),[a,b]=place.to(X,Y-bow*(1-side*side)+bow*.5),e=a*2-1
  u[i]=((e-.05*e*(e*e-1))/2)*WIDE;v[i]=top-b*tall
  if(a>0&&a<1&&b>0&&b<1){inside.push(Math.exp(low[i]));for(let q=0;q<3;q++)sum[q]+=toLinear[d[i*4+q]]}
 }
 // Calibrate exposure to the printable chest, not to the background or sleeves.
 // Separate broad illumination, creases and weave. Suppress sensor noise on
 // dark cotton without losing the narrow shadows under folds.
 const ref=rank(inside,.88),range=Math.log(ref/rank(inside,.12))
 const power=clamp((model.dark?.86:1.04)/Math.max(.7,range),model.dark?.54:.73,model.dark?.88:1.12)
 const mean=(sum[0]+sum[1]+sum[2])/3||1,white=sceneWhite(photo)
 const tint=sum.map((t,k)=>clamp((t/mean)**model.tint*white[k],.89,1.1))
 const ridge=new Float32Array(n),light=new Float32Array(n),weave=new Float32Array(n),mask=new Float32Array(n)
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){
  const broad=f[i]-Math.log(ref),crease=low[i]-f[i]
  const exposure=broad*power+crease*(model.dark?.89:1.09)
  // Grazing light on raised fibers is visible even on black ink.
  ridge[i]=clamp((mid[i]-f[i])*2.4,-.38,.8)
  // Roll off sunlit areas so light ink retains detail even at the brightest ridge.
  light[i]=(model.dark?.84:.88)*Math.exp(exposure<0?Math.max(-2.6,exposure):.21*Math.tanh(exposure/.21))
  weave[i]=clamp((log[i]-low[i])*(model.dark?.48:.93),-.21,.19)
  let cover=1
  if(model.hem){const X=(x0+k)/s,Y=(y0+j)/s,p=model.hem,z=Math.max(1,p.findIndex(q=>q[0]>=X)),[a,b]=[p[z-1],p[z]];cover*=clamp((a[1]+(b[1]-a[1])*(X-a[0])/(b[0]-a[0])-Y)/1.5,0,1)}
  mask[i]=cover
 }
 const out={photo,W,H,x0,y0,w,h,cloth,u,v,mask,light,weave,ridge,tint,area,ppcm:Math.round(span(quad[0],quad[1])/WIDE*1.6)}
 kept.set(model.id,out);if(kept.size>3)kept.delete(kept.keys().next().value)
 return out
}
// The finished picture, as large as the photo.
const finishes={
 screen:{grain:1,absorb:.019,sheen:.012,soft:.62},
 dtg:{grain:1.4,absorb:.065,sheen:.008,soft:.85},
 dtf:{grain:.42,absorb:.006,sheen:.028,soft:.5},
 vintage:{grain:1.85,absorb:.16,sheen:.005,soft:.78}
}
export async function wear(project,model,pictures,face,settings={}){
 const {grain,absorb,sheen,soft}=finishes[settings.finish]||finishes.screen
 const amount=clamp(settings.realism??1,0,1)
 const t=await study(model),{layers,skipped}=worn(project,model,face),out=canvasOf(t.W,t.H),x=out.getContext('2d');x.drawImage(t.photo,0,0)
 const moved=await backdrop(x,model,settings.background)
 const grade=()=>{
  // Apply the same ambient cast to the ink and the subject after compositing.
  const key=settings.background
  if(!Object.hasOwn(locations,key))return
  x.save()
  x.globalCompositeOperation='multiply'
  x.fillStyle=key==='scene-3'?'#fff5eb':key==='scene-4'?'#d6e5f6':'#e9eff3'
  x.fillRect(0,0,t.W,t.H)
  // Carry the location's light direction across the finished photograph, including the ink.
  x.globalCompositeOperation='soft-light'
  x.globalAlpha=.24
  x.imageSmoothingEnabled=true
  x.drawImage(moved,0,0,t.W,t.H)
  x.restore()
 }
 if(!layers.length){grade();return {canvas:out,skipped,empty:true}}
 const {area,ppcm,w,h}=t,left=area.x-area.w/2,top=area.y+area.h/2,art=canvasOf(area.w*ppcm,area.h*ppcm),aw=art.width,ah=art.height
 const missing=drawPanel(art,null,layers,{ppcm,x0:left,y1:top},model.color,pictures)
 // Match the focus of the photo before sampling. Blur color and alpha
 // together to avoid a dark outline around transparent artwork.
 if(amount>0){
  const ctx=art.getContext('2d')
  ctx.filter='blur('+(soft*amount*t.W/2400)+'px)'
  ctx.globalCompositeOperation='copy'
  ctx.drawImage(art,0,0)
 }
 const a=art.getContext('2d').getImageData(0,0,aw,ah).data,image=moved?x.getImageData(t.x0,t.y0,w,h):new ImageData(new Uint8ClampedArray(t.cloth.data),w,h),d=image.data
 for(let i=0;i<w*h;i++){
  const px=(t.u[i]-left)*ppcm-.5,py=(top-t.v[i])*ppcm-.5;if(px<=-1||py<=-1||px>=aw||py>=ah)continue
  const ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy;let A=0,R=0,G=0,B=0
  for(let k=0;k<4;k++){
   const X=ix+(k&1),Y=iy+(k>>1);if(X<0||Y<0||X>=aw||Y>=ah)continue
   const o=(Y*aw+X)*4,p=a[o+3]/255*(k&1?fx:1-fx)*(k>>1?fy:1-fy);A+=p;R+=toLinear[a[o]]*p;G+=toLinear[a[o+1]]*p;B+=toLinear[a[o+2]]*p
  }
  if(!A)continue
  const o=i*4,thread=t.weave[i]*grain,L=t.light[i]
  const coverage=t.mask[i]*(1-amount*absorb*clamp(1-thread*5,.25,3))
  const keep=1-A*coverage,diffuse=L*(1+thread)
  // A small neutral reflection keeps black ink responsive to the same light.
  // RGB samples are already premultiplied. Only the reflection needs alpha.
  const shine=sheen*L*L*(.8+t.ridge[i])*(1+thread)**2
  const base=coverage*(1-amount),lit=amount*coverage*(diffuse-shine),glint=A*coverage*amount*shine
  d[o]=toScreen[Math.min(16384,(toLinear[d[o]]*keep+R*(base+lit*t.tint[0])+glint)*16384+.5|0)]
  d[o+1]=toScreen[Math.min(16384,(toLinear[d[o+1]]*keep+G*(base+lit*t.tint[1])+glint)*16384+.5|0)]
  d[o+2]=toScreen[Math.min(16384,(toLinear[d[o+2]]*keep+B*(base+lit*t.tint[2])+glint)*16384+.5|0)]
 }
 x.putImageData(image,t.x0,t.y0);grade();art.width=1
 return {canvas:out,skipped,missing}
}
