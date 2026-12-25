// Finds the thing under a click. The model runs on this computer: the picture is never sent anywhere.
// This is MediaPipe 0.10.21. Versions from 1.0 on report their use to Google, so do not update it without checking that.
import {FilesetResolver,InteractiveSegmenter} from '@mediapipe/tasks-vision'
let ready=null
const make=()=>FilesetResolver.isSimdSupported().then(ok=>{if(!ok)throw Error('This browser is too old for this.');return InteractiveSegmenter.createFromOptions({wasmLoaderPath:'/subject-engine.js',wasmBinaryPath:'/subject-engine.wasm'},{baseOptions:{modelAssetPath:'/subject-model.tflite',delegate:'CPU'},outputConfidenceMasks:true,outputCategoryMask:false})})
export const prepare=()=>ready||=make().catch(e=>{ready=null;throw e})
// `x` and `y` run from 0 to 1. Returns how sure the model is for every pixel, from 0 to 1.
export async function find(canvas,x,y){
 const s=await prepare(),r=s.segment(canvas,{keypoint:{x,y}});try{const m=r.confidenceMasks[0];return {w:m.width,h:m.height,data:Float32Array.from(m.getAsFloat32Array())}}finally{r.close()}
}
