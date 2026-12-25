// Eighteen pictures to try background removal on, all drawn here, so nobody else has rights in them and the right answer is known
// to the pixel. Each fixture draws its artwork on nothing and its background on a second sheet. The artwork alone is the answer.
// `drawFixture` runs inside a browser page (page.evaluate), because letters and soft edges need a canvas.
export const fixtures=[
 ['black-logo','Black logo on white','logo'],['white-logo','White logo on black','logo'],['bolt-badge','Blue badge with a white bolt and ring','logo'],['ring-logo','Round logo with a white ring inside','logo'],
 ['counters','Letters with closed counters','logo'],['many-colors','Logo in many colors','logo'],['worn-type','Worn lettering','illustration'],['halftone','Fine halftone','illustration'],['garment','Garment with white and black print','photo'],
 ['person','Person in front of a room (drawn)','photo'],['product','Product with a soft shadow','photo'],['parts','Many loose parts','logo'],['clear','PNG that is already transparent','clear'],['half-clear','Artwork that is partly see-through','clear'],
 ['gradient','Illustration with gradients','illustration'],['tiny','Low resolution logo','logo'],['touching','Illustration that touches the border','illustration'],['white-on-white','White parts on a white background','logo']
].map(([id,name,kind])=>({id,name,kind}))
export function drawFixture(id){
 const W=id==='tiny'?150:900,H=W,make=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},art=make(),ground=make(),x=art.getContext('2d',{willReadFrequently:true}),g=ground.getContext('2d',{willReadFrequently:true})
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},fill=(c,q=x)=>{q.fillStyle=c;q.fill()},disc=(X,Y,r,c,q=x)=>{q.beginPath();q.arc(X,Y,r,0,7);fill(c,q)},poly=(p,c,q=x)=>{q.beginPath();p.forEach(([a,b],i)=>i?q.lineTo(a,b):q.moveTo(a,b));q.closePath();fill(c,q)}
 const type=(t,X,Y,size,c,q=x)=>{q.font='900 '+size+'px "Arial Black", Arial, "DejaVu Sans", sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText(t,X,Y)},paper=c=>{g.fillStyle=c;g.fillRect(0,0,W,H)}
 const bolt=(X,Y,s,c,q=x)=>poly([[.12,-1],[-.55,.12],[-.06,.12],[-.2,1],[.55,-.22],[.06,-.22],[.32,-1]].map(([a,b])=>[X+a*s,Y+b*s]),c,q),star=(X,Y,r,c,n=5,q=x)=>poly(Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n-Math.PI/2,k=i%2?.42*r:r;return [X+Math.cos(a)*k,Y+Math.sin(a)*k]}),c,q)
 const hole=run=>{x.globalCompositeOperation='destination-out';run();x.globalCompositeOperation='source-over'},noise=(q,by,only=false)=>{const i=q.getImageData(0,0,W,H),d=i.data;for(let o=0;o<d.length;o+=4){if(only&&!d[o+3])continue;const n=(rnd()+rnd()-1)*by;d[o]+=n;d[o+1]+=n;d[o+2]+=n}q.putImageData(i,0,0)}
 if(id==='black-logo'){paper('#fff');star(450,330,230,'#111');type('NORTH',450,700,170,'#111');x.fillStyle='#111';x.fillRect(150,820,600,6)}
 else if(id==='white-logo'){paper('#000');star(450,330,230,'#fff',6);type('EASTERN',450,700,150,'#fff');x.fillStyle='#fff';x.fillRect(150,820,600,8)}
 else if(id==='bolt-badge'){paper('#fff');disc(450,450,360,'#0b4fd6');disc(450,450,318,'#fff');disc(450,450,290,'#0b4fd6');bolt(450,450,220,'#fff')}
 else if(id==='ring-logo'){paper('#fff');disc(450,450,370,'#c21f2e');disc(450,450,325,'#fff');disc(450,450,300,'#14213d');type('88',450,455,260,'#ffffff')}
 else if(id==='counters'){paper('#fff');type('ABDO',450,300,270,'#101318');type('PQR8',450,610,270,'#101318')}
 else if(id==='many-colors'){paper('#f2efe6');disc(300,360,190,'#e4572e');disc(600,360,190,'#17a398');x.save();x.beginPath();x.arc(300,360,190,0,7);x.clip();disc(600,360,190,'#ffc914');x.restore();type('BOROUGH',450,690,150,'#2e282a')}
 else if(id==='worn-type'){paper('#fff');type('DUSTY',450,330,230,'#16181d');type('ROADS',450,590,230,'#16181d');hole(()=>{for(let i=0;i<1500;i++){const r=.8+rnd()**3*7;disc(60+rnd()*780,190+rnd()*520,r,'#000')}for(let i=0;i<60;i++){x.lineWidth=1+rnd()*2;x.beginPath();const a=60+rnd()*780,b=200+rnd()*500;x.moveTo(a,b);x.lineTo(a+rnd()*90-45,b+rnd()*90-45);x.stroke()}})}
 else if(id==='halftone'){paper('#fff');for(let r=0;r<62;r++)for(let c=0;c<62;c++){const X=60+c*12.7+(r%2)*6.3,Y=60+r*12.7,k=1-Math.hypot(X-450,Y-450)/400;if(k>.06)disc(X,Y,Math.min(8.4,1.2+k*9),'#1a1a1a')}}
 else if(id==='garment'){
  const i=g.createLinearGradient(0,0,0,H);i.addColorStop(0,'#c9c4bb');i.addColorStop(1,'#b3ada2');g.fillStyle=i;g.fillRect(0,0,W,H);noise(g,10)
  const shirt=q=>{q.beginPath();q.moveTo(320,140);q.quadraticCurveTo(450,215,580,140);q.lineTo(690,185);q.lineTo(830,370);q.lineTo(715,440);q.lineTo(672,385);q.lineTo(680,800);q.lineTo(220,800);q.lineTo(228,385);q.lineTo(185,440);q.lineTo(70,370);q.lineTo(210,185);q.closePath()}
  const s=x.createLinearGradient(200,0,700,0);s.addColorStop(0,'#7a1420');s.addColorStop(.45,'#a81f30');s.addColorStop(1,'#701019');shirt(x);x.fillStyle=s;x.fill();x.save();shirt(x);x.clip();for(let i=0;i<9;i++){x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=10+rnd()*16;x.beginPath();x.moveTo(240+i*55,400+rnd()*80);x.quadraticCurveTo(250+i*50+rnd()*40,600,230+i*58,800);x.stroke()}x.restore();noise(x,14,true);disc(450,420,95,'#f7f7f5');bolt(450,420,75,'#0d0d0f');type('SPEED',450,590,90,'#f7f7f5');type('CLUB 94',450,665,48,'#0d0d0f')
 }
 else if(id==='person'){
  const i=g.createLinearGradient(0,0,W,H);i.addColorStop(0,'#8ea4a8');i.addColorStop(1,'#4d5d57');g.fillStyle=i;g.fillRect(0,0,W,H);for(let k=0;k<7;k++){g.fillStyle='rgba('+[40,50,60].map(v=>v+rnd()*120|0)+',.55)';g.fillRect(rnd()*860-60,rnd()*500,80+rnd()*160,90+rnd()*260)}g.fillStyle='#5b4a3b';g.fillRect(0,760,W,140);noise(g,16);g.filter='blur(5px)';g.drawImage(ground,0,0);g.filter='none'
  const skin='#b97f5e',grad=(a,b,X0,X1)=>{const s=x.createLinearGradient(X0,0,X1,0);s.addColorStop(0,a);s.addColorStop(.5,b);s.addColorStop(1,a);return s};x.beginPath();x.ellipse(450,235,112,130,0,0,7);x.fillStyle='#1c1412';x.fill();for(let i=0;i<150;i++){const a=-Math.PI*(.02+rnd()*.96);x.strokeStyle='#1c1412';x.lineWidth=1.5+rnd()*2.5;x.beginPath();x.moveTo(450+Math.cos(a)*95,235+Math.sin(a)*112);x.lineTo(450+Math.cos(a+rnd()*.3-.15)*(118+rnd()*16),235+Math.sin(a)*(134+rnd()*14));x.stroke()}
  x.fillStyle=grad('#8f5c40','#a86f50',400,500);x.fillRect(405,330,90,90);x.beginPath();x.ellipse(450,262,84,108,0,0,7);x.fillStyle=grad('#a06a4b',skin,366,534);x.fill();x.fillStyle='#241814';for(const X of [418,482]){x.beginPath();x.ellipse(X,250,12,7,0,0,7);x.fill()}x.fillStyle='#7d3f38';x.beginPath();x.ellipse(450,322,26,8,0,0,7);x.fill();x.fillStyle='#8f5c40';x.beginPath();x.ellipse(450,288,11,17,0,0,7);x.fill()
  x.beginPath();x.moveTo(400,385);x.quadraticCurveTo(450,430,500,385);x.lineTo(640,430);x.quadraticCurveTo(705,470,722,900);x.lineTo(178,900);x.quadraticCurveTo(195,470,260,430);x.closePath();x.fillStyle=grad('#23252b','#4a4e58',190,710);x.fill();type('RIDE',450,610,110,'#f1f1ee');noise(x,14,true)
 }
 else if(id==='product'){
  const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#eceae6');b.addColorStop(1,'#dedbd5');g.fillStyle=b;g.fillRect(0,0,W,H);g.save();g.filter='blur(26px)';g.fillStyle='rgba(20,18,16,.55)';g.beginPath();g.ellipse(480,742,250,34,0,0,7);g.fill();g.restore();noise(g,5)
  const s=x.createLinearGradient(290,0,610,0);s.addColorStop(0,'#1f4b3a');s.addColorStop(.35,'#3b8a6a');s.addColorStop(1,'#173a2d');x.fillStyle=s;x.beginPath();x.roundRect(290,250,320,490,42);x.fill();x.strokeStyle='#2c6b52';x.lineWidth=44;x.beginPath();x.arc(584,470,92,-1.25,1.25);x.stroke();type('MUG',450,500,96,'#f4f1ea');noise(x,8,true)
 }
 else if(id==='parts'){paper('#fff');const c=['#d7263d','#1b998b','#2e294e','#f46036'];for(let i=0;i<30;i++){const X=110+(i%6)*136,Y=130+Math.floor(i/6)*160;if(i%3===0)star(X,Y,46,c[i%4]);else if(i%3===1)disc(X,Y,6+i,c[i%4]);else{x.fillStyle=c[i%4];x.fillRect(X-40,Y-3,80,6)}}}
 else if(id==='clear'){star(450,400,300,'#e0457b',7);type('ALREADY',450,790,110,'#222')}
 else if(id==='half-clear'){const r=x.createRadialGradient(450,450,60,450,450,400);r.addColorStop(0,'rgba(0,122,255,1)');r.addColorStop(1,'rgba(0,122,255,0)');x.fillStyle=r;x.fillRect(0,0,W,H);bolt(450,450,260,'#fff')}
 else if(id==='gradient'){
  paper('#ffffff');const s=x.createLinearGradient(0,150,0,650);s.addColorStop(0,'#ff3d7f');s.addColorStop(.5,'#ff9e2c');s.addColorStop(1,'#ffe66d');x.beginPath();x.arc(450,420,300,0,7);x.fillStyle=s;x.fill();x.save();x.beginPath();x.arc(450,420,300,0,7);x.clip();poly([[100,760],[330,420],[470,600],[600,380],[860,760]],'#3a1c71');poly([[100,760],[250,590],[420,760]],'#241046');x.restore();for(let i=0;i<40;i++)disc(180+rnd()*540,170+rnd()*160,1.6+rnd()*2.6,'#ffffff');type('SUNDOWN',450,800,104,'#3a1c71')
 }
 else if(id==='tiny'){paper('#fff');disc(75,75,60,'#0a7d4f');disc(75,75,49,'#fff');disc(75,75,43,'#0a7d4f');type('R',75,77,60,'#fff')}
 else if(id==='touching'){paper('#fff');poly([[0,560],[180,380],[330,520],[520,260],[720,500],[900,330],[900,900],[0,900]],'#1f3b4d');poly([[520,260],[590,344],[540,372],[500,338],[462,340]],'#cfe0ea');poly([[0,700],[260,600],[560,730],[900,620],[900,900],[0,900]],'#e07a3f');disc(700,150,80,'#d7263d')}
 else if(id==='white-on-white'){paper('#fff');for(const [q,o,c] of [[x,16,'#15171c'],[x,0,'#ffffff']]){q.lineJoin='round';q.font='900 200px "Arial Black", Arial, "DejaVu Sans", sans-serif';q.textAlign='center';q.textBaseline='middle';if(o){q.strokeStyle=c;q.lineWidth=o*2;q.strokeText('SNOW',450,300)}q.fillStyle=c;q.fillText('SNOW',450,300)}star(450,620,170,'#15171c');star(450,622,138,'#ffffff')}
 // What the picture looks like, and how much of every pixel is artwork. A picture that is clear already keeps its own see-through parts.
 const both=make(),b=both.getContext('2d',{willReadFrequently:true}),bare=['clear','half-clear'].includes(id);if(!bare)b.drawImage(ground,0,0);b.drawImage(art,0,0);return {id,w:W,h:H,png:both.toDataURL('image/png'),truth:art.toDataURL('image/png')}
}
// Compares a cutout with the right answer. `got` and `want` are RGBA, both of the same size.
export function score(got,want,w,h){
 const n=w*h;let kept=0,ink=0,left=0,empty=0,rim=0,rimAll=0,color=0,colored=0;const edge=i=>{const x=i%w,a=want[i*4+3];for(const j of [x?i-1:i,x<w-1?i+1:i,i>=w?i-w:i,i<n-w?i+w:i])if(Math.abs(want[j*4+3]-a)>24)return true;return a>8&&a<247}
 for(let i=0,o=0;i<n;i++,o+=4){const a=want[o+3],b=got[o+3];if(edge(i)){rim+=Math.abs(a-b);rimAll++}else if(a>247){ink++;if(b>200)kept++;if(b>200){color+=Math.abs(got[o]-want[o])+Math.abs(got[o+1]-want[o+1])+Math.abs(got[o+2]-want[o+2]);colored++}}else if(a<8){empty++;if(b<24)left++}}
 let alpha=0;for(let o=3;o<n*4;o+=4)alpha+=Math.abs(want[o]-got[o]);const round=v=>Math.round(v*1e4)/1e4
 return {kept:round(ink?kept/ink:1),removed:round(empty?left/empty:1),edge:round(rimAll?1-rim/rimAll/255:1),alpha:round(1-alpha/n/255),color:round(colored?color/colored/3:0)}
}
