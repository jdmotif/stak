// The first steps: what an empty artboard offers, and a short tour that points at the real buttons and notices when a step is done.
import {fit} from './touch.js'
import {button,h,icon,tool} from '../mockup/ui.js'
import {openLibrary} from './library.js'

const $=id=>document.getElementById(id),leaves=d=>d?.layers||[],phone=matchMedia('(max-width:900px)')
const steps=[
 {id:'upload',name:'Upload your artwork',text:'A PNG, JPG, SVG, PSD or PDF. You can also drop the file on the artboard.',at:'[data-act=import]',done:s=>leaves(s.design).some(l=>['image','paint','path','shape'].includes(l.type)),go:app=>app.chooseFiles('design')},
 {id:'cut',name:'Remove its background',text:'Select the artwork, then press Remove BG. White, black and photo backgrounds are found by themselves.',at:'[data-act=cutout]',done:s=>leaves(s.design).some(l=>l.mask||l.fx?.some(f=>f.kind==='drop')),go:app=>run(app,'cutout')},
 {id:'contour',name:'Add a contour',text:'A border that follows the shape of your artwork. Color and thickness are on the right.',at:'[data-act=contour]',done:s=>leaves(s.design).some(l=>l.fx?.some(f=>f.kind==='contour')),go:app=>run(app,'contour')},
 {id:'text',name:'Add typography',text:'Click on the artboard and type. The font can be changed any time.',at:'[data-hand=text]',done:s=>leaves(s.design).some(l=>l.type==='text'),go:app=>app.space.use('text')},
 {id:'wear',name:'Preview it on a garment',text:'See the design on a real 3D garment while you keep working.',at:'[data-space=split]',done:s=>s.ui.space!=='design'&&s.project.layers.some(l=>l.design),go:app=>app.space.find('onGarment')?app.space.find('onGarment').run():app.space.go('split')},
 {id:'save',name:'Export your design',text:'For print, for a mockup or as a transparent PNG. The original stays editable.',at:'#top [data-export],[data-act=exportArt]',done:(s,app)=>!!app.lastExport,go:app=>app.space.find('exportArt').run()}
]
const run=(app,id)=>{const s=app.state;if(!s.pick.length){const l=leaves(s.design).findLast(l=>l.visible&&!['fill','adjust'].includes(l.type));if(l)s.choose([l.id])}app.space.find(id)?.run()}
export class Guide{
 constructor(app){this.app=app;this.at=-1;this.box=h('aside.guide',{hidden:true,'aria-label':'First steps'});this.empty=h('div.begin',{hidden:true});$('desk').append(this.empty,this.box)}
 get seen(){return this.app.space.set.guided}
 // Offers the tour once, on a new artboard.
 frame(){
  const {app}=this,s=app.state,none=!!s.design&&!s.design.layers.length&&app.space.tool==='select'&&s.ui.space!=='mockup';if(this.empty.hidden===none){this.empty.hidden=!none;if(none)this.fill()}
  if(this.at<0){const offer=!this.seen&&!!s.design&&s.ui.space==='design'&&!s.wide&&!phone.matches;if(offer!==!this.box.hidden||offer&&!this.box.children.length){this.box.hidden=!offer;if(offer)this.offer()}return}
  const step=steps[this.at];if(step.done(s,app)&&this.held!==this.at){this.held=this.at;setTimeout(()=>{if(this.at===this.held){this.at++;while(this.at<steps.length&&steps[this.at].done(app.state,app))this.at++;this.paint()}},500)}else this.point()
 }
 fill(){
  const {app}=this,way=(name,i,fn)=>h('button',{type:'button',onclick:fn},icon(i),h('span',{},name))
  this.empty.replaceChildren(h('h2',{},'Start creating'),h('div',{},way('Upload artwork','upload',()=>app.chooseFiles('design')),way('Add text','text',()=>app.space.use('text')),way('Start drawing','brush',()=>app.space.use('brush')),way('Choose a template','templates',()=>openLibrary(app))),phone.matches&&!this.seen?h('p',{},'New here? ',button('Show me step by step',()=>this.start(),{cls:'link'})):h('p',{},phone.matches?'Every layer you add stays editable.':'Or drop a file anywhere here.'))
 }
 offer(){this.box.replaceChildren(h('b',{},'New here?'),h('p',{},'Six short steps, from artwork to finished design. You work on your own design while you learn.'),h('div.pair',{},button('Not now',()=>this.end(),{cls:'outline'}),button('Show me',()=>this.start(),{cls:'primary'})))}
 start(){this.app.space.keep({guided:true});this.app.lastExport=null;this.at=steps.findIndex(x=>!x.done(this.app.state,this.app));if(this.at<0)this.at=0;this.held=-1;if(this.app.space.on==='mockup')this.app.space.go('design');this.paint()}
 end(){this.at=-1;this.box.hidden=true;this.box.replaceChildren();this.unpoint();this.app.space.keep({guided:true})}
 paint(){
  const {app}=this,step=steps[this.at];this.box.hidden=false;if(!step){this.unpoint();this.at=-1;this.box.replaceChildren(h('b',{},'That’s the whole way'),h('p',{},'You can open this tour again from Help.'),button('Done',()=>this.end(),{cls:'primary'}));this.app.space.set.guided=true;return}
  this.box.replaceChildren(h('header',{},h('small',{},'Step '+(this.at+1)+' of '+steps.length),h('i.gap'),tool('close','Close the tour',()=>this.end())),h('b',{},step.name),h('p',{},fit(step.text)),h('div.stepBar',{role:'presentation'},steps.map((_,i)=>h('i',{'data-on':i<=this.at||null}))),h('div.pair',{},button('Skip',()=>{this.at++;this.paint()},{cls:'outline'}),button('Do it now',()=>step.go(app),{cls:'primary'})));this.point()
 }
 point(){const on=document.querySelector(steps[this.at]?.at);if(on===this.on)return;this.unpoint();this.on=on;on?.classList.add('pointed')}
 unpoint(){this.on?.classList.remove('pointed');this.on=null}
}
