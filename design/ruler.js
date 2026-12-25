// The grid over the artboard and the rulers along its edges, in centimeters or inches as it is printed.
import {at,boxOf,corners} from './matrix.js'

const unit=desk=>{const {ppi}=desk.design,inch=desk.app.space.unit==='in';if(desk.app.space.unit==='px')return {px:100,parts:4,name:'px',say:n=>n*100};return inch?{px:ppi,parts:4,name:'in',say:n=>n}:{px:ppi/2.54,parts:2,name:'cm',say:n=>n}}
// Lines never come closer than the eye can use.
const stepOf=(desk,least)=>{const u=unit(desk),k=desk.view.k*u.px;let n=1;for(const s of [1,2,5,10,20,50,100,200,500]){n=s;if(k*s>=least*desk.d)break}return {u,n,k:k*n}}
export function grid(x,desk){
 const d=desk.design,{u,n,k}=stepOf(desk,16),b=boxOf(corners(desk.matrix,{x:0,y:0,w:d.w,h:d.h})),by=u.px*n;x.save();x.lineWidth=1;for(const [c,m] of [['#7fb8ff38',1],['#7fb8ff80',5]]){x.strokeStyle=c;x.beginPath();for(let i=0;i*by<=d.w;i++)if(i%5===0===(m===5)){const v=Math.round(b.x+i*k)+.5;x.moveTo(v,b.y);x.lineTo(v,b.y+b.h)}for(let i=0;i*by<=d.h;i++)if(i%5===0===(m===5)){const v=Math.round(b.y+i*k)+.5;x.moveTo(b.x,v);x.lineTo(b.x+b.w,v)}x.stroke()}x.restore()
}
export function rulers(x,desk){
 const px=desk.d,{u,n,k}=stepOf(desk,44),w=18*px,[ox,oy]=at(desk.matrix,0,0);x.save();x.fillStyle='#1d1f23';x.fillRect(0,0,desk.w,w);x.fillRect(0,0,w,desk.h);x.strokeStyle='#5a5f69';x.fillStyle='#a5a9b2';x.lineWidth=px;x.font=9.5*px+'px "JetBrains Mono",monospace';x.beginPath();x.moveTo(0,w);x.lineTo(desk.w,w);x.moveTo(w,0);x.lineTo(w,desk.h)
 for(let i=Math.ceil((w-ox)/k*2);i<(desk.w-ox)/k*2;i++){const v=ox+i*k/2;x.moveTo(v,w);x.lineTo(v,w-(i%2?4:8)*px);if(!(i%2))x.fillText(String(u.say(i/2*n)),v+3*px,9*px)}
 for(let i=Math.ceil((w-oy)/k*2);i<(desk.h-oy)/k*2;i++){const v=oy+i*k/2;x.moveTo(w,v);x.lineTo(w-(i%2?4:8)*px,v);if(!(i%2)){x.save();x.translate(9*px,v+3*px);x.rotate(-Math.PI/2);x.textAlign='right';x.fillText(String(u.say(i/2*n)),0,0);x.restore()}}
 x.stroke();if(desk.spot){const [a,b]=at(desk.matrix,...desk.spot);x.strokeStyle='#5cacff';x.beginPath();x.moveTo(a,0);x.lineTo(a,w);x.moveTo(0,b);x.lineTo(w,b);x.stroke()}x.fillStyle='#1d1f23';x.fillRect(0,0,w,w);x.fillStyle='#a5a9b2';x.fillText(u.name,2*px,12*px);x.restore()
}
