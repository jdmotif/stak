// Light setups. Each builds a small room of glowing panels for reflections, plus one main light that throws shadows.
import {BackSide,BufferAttribute,Color,Mesh,MeshBasicMaterial,PlaneGeometry,Scene,SphereGeometry} from 'three'
// panels: [kind, left-right angle, height angle, width, height, color, strength]. Angles are in degrees from the camera.
export const lightLooks={
 soft:{name:'Soft studio',sky:['#dfe3ea',.62],ground:['#8d8f96',.42],key:['#fffaf5',2.1],panels:[['key',-42,30,5,6,'#fffaf4',5],['fill',55,8,4,6,'#eaf1ff',1.6],['rim',160,35,5,3,'#ffffff',4],['fill',0,85,7,7,'#ffffff',1.4]]},
 bright:{name:'Bright catalog',sky:['#ffffff',.95],ground:['#d9dade',.75],key:['#ffffff',1.5],panels:[['key',-35,25,7,7,'#ffffff',4],['fill',35,25,7,7,'#ffffff',3.4],['fill',0,85,8,8,'#ffffff',2.4],['rim',180,30,6,4,'#ffffff',2]]},
 dark:{name:'Dark streetwear',sky:['#2b2f38',.42],ground:['#131417',.3],key:['#eef3ff',2.7],panels:[['key',-58,36,3,6,'#eef4ff',9],['rim',140,24,2,7,'#d8e6ff',14],['rim',-145,22,2,7,'#d8e6ff',9],['fill',40,0,4,5,'#7f8ea8',.9]]},
 daylight:{name:'Daylight',sky:['#bcd6f5',.95],ground:['#a59c8e',.5],key:['#fff2dc',3],panels:[['key',-50,50,3,3,'#fff0d6',12],['fill',60,40,8,6,'#d4e6ff',1.4]]},
 golden:{name:'Golden hour',sky:['#f0b98a',.55],ground:['#6b4a3c',.45],key:['#ffb469',3.4],panels:[['key',-72,14,4,4,'#ffb061',13],['fill',70,20,6,6,'#9db4e8',1],['rim',165,16,5,3,'#ffc890',7]]},
 industrial:{name:'Industrial',sky:['#7b8a8c',.4],ground:['#33383a',.35],key:['#dcefe9',2.3],panels:[['key',-20,72,1,8,'#e4fff4',11],['fill',25,72,1,8,'#e4fff4',9],['rim',150,40,1,7,'#cfe9ff',9],['fill',-80,5,3,6,'#8fb0a8',1]]},
 underground:{name:'Underground',sky:['#1d2622',.4],ground:['#0c0f0e',.25],key:['#c9ffdf',2.2],panels:[['key',10,78,3,3,'#d7ffe6',14],['rim',-150,12,1,7,'#7dffb8',7],['rim',155,12,1,7,'#ffd27d',8]]},
 neon:{name:'Neon',sky:['#241a38',.5],ground:['#0c0a18',.4],key:['#cfe0ff',1.4],panels:[['key',-65,10,1.6,8,'#ff2fa0',15],['fill',65,10,1.6,8,'#1f8cff',17],['rim',160,25,2,7,'#8a5bff',11],['fill',0,60,4,3,'#ffffff',2.4]]},
 editorial:{name:'High contrast',sky:['#3a3b3e',.32],ground:['#0f1012',.2],key:['#ffffff',4.2],panels:[['key',-66,28,3,5,'#ffffff',12],['rim',125,30,2,6,'#ffffff',7]]},
 flash:{name:'Product flash',sky:['#777b82',.45],ground:['#4a4c50',.35],key:['#ffffff',3.4],front:true,flash:1.7,panels:[['key',0,8,2.4,2.4,'#ffffff',14],['fill',0,80,6,6,'#ffffff',1]]}
}
export const warmth=(color,t)=>{const c=color.clone();c.r*=1+.28*t;c.g*=1+.04*t;c.b*=1-.34*t;return c}
export function roomFor(name,{ambient=1,fill=1,rim=1,temp=0}){
 const look=lightLooks[name],room=new Scene(),ball=new SphereGeometry(20,24,16),colors=new Float32Array(ball.attributes.position.count*3)
 const sky=warmth(new Color(look.sky[0]).multiplyScalar(look.sky[1]*ambient),temp),ground=warmth(new Color(look.ground[0]).multiplyScalar(look.ground[1]*ambient),temp),c=new Color()
 for(let i=0;i<colors.length/3;i++){const t=ball.attributes.position.getY(i)/20;c.lerpColors(ground,sky,Math.min(1,Math.max(0,t*.9+.5)));c.toArray(colors,i*3)}
 ball.setAttribute('color',new BufferAttribute(colors,3))
 room.add(new Mesh(ball,new MeshBasicMaterial({vertexColors:true,side:BackSide})))
 for(const [kind,yaw,pitch,w,h,color,strength] of look.panels){
  const p=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:warmth(new Color(color).multiplyScalar(strength*(kind==='fill'?fill:kind==='rim'?rim:1)),temp),side:2})),a=yaw*Math.PI/180,b=pitch*Math.PI/180
  p.position.set(Math.sin(a)*Math.cos(b)*8,Math.sin(b)*8,Math.cos(a)*Math.cos(b)*8);p.lookAt(0,0,0);room.add(p)
 }
 return room
}
export const emptyRoom=room=>room.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
