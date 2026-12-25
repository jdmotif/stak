// Pens and fingers together: who draws, who moves the view, and how hard a pen has to be pressed. What a pen can do depends on the device
// and the browser, so everything here only acts on what really arrives.
import {button,choice,collect,dialog,h,note,slider,toggle} from '../mockup/ui.js'

export const drawing=['brush','eraser','retouch','pen','area','shape','bucket']
const start={only:false,tail:true,side:'menu',firm:.5}
export const penOf=space=>({...start,...space.set.stylus})
// A light hand gets full strength early, a firm hand late.
export const pressed=(space,v)=>Math.max(.02,Math.min(1,v**(.45+penOf(space).firm*1.1)))
// The resting hand: a finger while the pen is down or was a moment ago, or a contact as wide as a palm.
export const palm=(desk,e)=>e.pointerType==='touch'&&(!!desk.act?.pen||performance.now()-(desk.penAt||-1e9)<350||penOf(desk.app.space).only&&Math.max(e.width||0,e.height||0)>70)
export function penFound(app){
 const {space}=app;if(space.set.penSeen)return;space.keep({penSeen:true});app.tell('A pen is in use. Fingers can be kept for moving the view only.',false,{action:'Only draw with the pen',run:()=>{space.keep({stylus:{...penOf(space),only:true}});app.tell('The pen draws, fingers move the view.')},time:9000})
}
export function penWindow(app){
 const {space}=app,o=()=>penOf(space),set=k=>v=>{space.keep({stylus:{...o(),[k]:v}});parts.refresh()},pad=h('canvas.penPad',{width:'900',height:'280','aria-label':'Try the pen here'}),says=h('p.note',{role:'status'},'Draw in the field above to see what arrives.'),x=pad.getContext('2d');let was=null
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);was=null;pad.onpointermove(e)};pad.onpointerup=pad.onpointercancel=()=>{was=null}
 pad.onpointermove=e=>{if(!e.buttons)return;const r=pad.getBoundingClientRect();for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=[(c.clientX-r.x)*900/r.width,(c.clientY-r.y)*280/r.height],v=c.pointerType==='pen'?pressed(space,c.pressure):.5;if(was){x.lineCap='round';x.strokeStyle='#f5f5f7';x.lineWidth=2+v*26;x.beginPath();x.moveTo(...was);x.lineTo(...p);x.stroke()}was=p}says.textContent=({pen:'Pen',touch:'Finger',mouse:'Mouse'}[e.pointerType]||'Pointer')+(e.pointerType==='pen'?', pressure '+Math.round(e.pressure*100)+'%'+(e.tiltX||e.tiltY?', tilt '+Math.round(Math.hypot(e.tiltX,e.tiltY))+'°':''):'. Pressure only comes from a pen.')}
 const parts=collect(()=>h('div.penBox',{},pad,says,h('h4',{},'Fingers'),choice('Fingers',[['both','Draw, like the pen'],['move','Only move the view']],{get:()=>o().only?'move':'both',set:v=>set('only')(v==='move')}),note('With “Only move the view” one finger moves the artwork and two fingers zoom, whatever tool is in use. It also keeps the side of your hand from drawing.'),h('h4',{},'Pen'),slider('Firm hand',{get:()=>o().firm,set:set('firm'),base:.5}),note('Lower gives full lines with little pressure. Higher asks for more.'),toggle('The back of the pen erases',{get:()=>o().tail,set:set('tail')},'If your pen has one'),h('h4',{},'Button on the side of the pen'),choice('Button on the side of the pen',[['menu','Menu'],['pick','Pick a color'],['hand','Move the view']],{get:()=>o().side,set:set('side')}),note('Not every pen, tablet and browser passes on pressure, tilt or its buttons. The field above shows what yours does.')))
 const d=dialog('Pen and fingers',parts.node,{cls:'slim',actions:[button('Clear the field',()=>x.clearRect(0,0,900,280),{cls:'outline'}),button('Done',()=>d.close(),{cls:'primary'})]})
}
