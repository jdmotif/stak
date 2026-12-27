// Send for review: makes finished pictures of artboards and garments and puts them on a private link for a client.
import {renderShot,Stopped,toBlob,viewsOf} from '../mockup/export.js'
import {clearPictures} from '../mockup/raster.js'
import {reviews} from '../mockup/storage.js'
import {ask,button,dialog,h,icon,note,section,toggle,tool} from '../mockup/ui.js'
import {canvasOf} from '../mockup/noise.js'
import {fontsOf} from './painter.js'

export const terms=[[7,'1 week'],[30,'1 month'],[90,'3 months'],[0,'No end']]
const local=()=>/^(localhost|127\.|\[::1\])/.test(location.hostname),day=t=>new Date(t).toLocaleDateString([],{day:'numeric',month:'short',year:'numeric'})
const copy=async(app,link)=>{try{await navigator.clipboard.writeText(link);app.tell('Link copied. Paste it in a message to your client.')}catch{prompt('Copy this link',link)}}
export const stateOf=r=>r.closed?'Closed':r.ended?'Ended':r.answer?(r.answer.kind==='yes'?'Approved by ':'Changes asked by ')+r.answer.name:r.notes?r.notes+(r.notes===1?' open note':' open notes'):'No answer yet'
// Large letters across the picture. They keep a design from being used before it is agreed on.
export function stamp(c,word){const x=c.getContext('2d'),{width:w,height:t}=c,s=Math.min(w,t)*.11;x.save();x.translate(w/2,t/2);x.rotate(-.45);x.font='800 '+s+'px Archivo, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=s*.03;for(let j=-6;j<=6;j++)for(let i=-3;i<=3;i++){const X=i*s*8.5+(j&1?s*4.2:0),Y=j*s*2.6;x.globalAlpha=.2;x.fillStyle='#fff';x.fillText(word,X,Y);x.globalAlpha=.22;x.strokeStyle='#000';x.strokeText(word,X,Y)}x.restore()}
export async function clientReview(app,shots=[],team=false){
 let all;try{all=await reviews.list()}catch(e){return app.tell(e.message,true)}
 if(!all.account)return dialog('Send for review',h('p',{},'A review link is a page on STAK that only you and the people you send it to can open. Log in on STAK first, then come back here.'),{cls:'small',actions:[h('a.primary',{href:'/',target:'_blank',rel:'noopener'},'Open STAK')]})
 const p=app.state.project,cw=new Set([p.active]),views=new Set(),boards=new Set(),o={to:'',title:p.name,message:'',days:30,stamp:false,ground:'cloth'},used=(p.designs||[]).filter(d=>p.layers.some(l=>l.design===d.id)),has3D=app.stage.engine&&app.stage.model;for(const d of used.length?used:(p.designs||[]).slice(0,1))boards.add(d.id)
 if(has3D&&p.layers.some(l=>l.visible))views.add(p.layers.some(l=>l.panel==='front'&&l.visible)?'front':'current');if(has3D&&p.layers.some(l=>l.panel==='back'&&l.visible))views.add('back')
 if(shots.length){boards.clear();views.clear()}
 const info=h('p.note',{role:'status'}),bar=h('progress',{max:'1',value:'0',hidden:true}),stop=new AbortController(),go=button('Make the link',()=>run(),{cls:'primary'}),body=h('div'),links=h('div')
 const count=()=>shots.length+boards.size+views.size*cw.size,paint=()=>{const n=count(),room=30-(all.items.find(r=>r.id===o.to)?.pictures||0);go.disabled=!n||n>30;go.querySelector('span').textContent=o.to?'Add to the link':'Make the link';info.textContent=!n?'Choose at least one picture.':n>30?'One link holds up to 30 pictures.':n+(n===1?' picture':' pictures')+(o.to?'. One with the same name goes on as a new round.'+(n>room?' The link has room for '+room+' new ones.':''):'')}
 const pick=(label,on,set)=>h('label.pick',{},h('input',{type:'checkbox',checked:on,onchange:e=>{set(e.target.checked);paint()}}),h('span',{},label)),opened=()=>all.items.filter(r=>!r.ended)
 const field=(label,node)=>h('label.field',{},h('span',{},label),node),form=()=>{
  body.replaceChildren(...[opened().length>0&&field('Link',h('select',{onchange:e=>{o.to=e.target.value;form()}},h('option',{value:''},'A new link'),opened().map(r=>h('option',{value:r.id,selected:o.to===r.id},r.title)))),
   ...(o.to?[]:[field('Title',h('input',{type:'text',maxlength:'80',value:o.title,oninput:e=>{o.title=e.target.value}})),field(team?'Message to your team':'Message to your client',h('textarea',{rows:'3',maxlength:'1000',oninput:e=>{o.message=e.target.value}},o.message)),field('The link works for',h('select',{onchange:e=>{o.days=Number(e.target.value)}},terms.map(([n,t])=>h('option',{value:String(n),selected:o.days===n},t))))]),
   shots.length>0&&note(shots.length===1?"One campaign photo":"Selected campaign photos ("+shots.length+")"),
   !shots.length&&p.designs?.length>0&&section('Artwork',h('div.picks',{},p.designs.map(d=>pick(d.name,boards.has(d.id),v=>v?boards.add(d.id):boards.delete(d.id)))),field('Behind transparent artwork',h('select',{onchange:e=>{o.ground=e.target.value}},[['cloth','The color of the garment'],['#ffffff','White'],['#1d1d1f','Dark'],['none','Keep it transparent']].map(([v,t])=>h('option',{value:v,selected:o.ground===v},t))))),
   ...(shots.length?[]:has3D?app.pickViews(views,cw):[note('Pictures of the garment need 3D graphics, which are not ready in this browser.')]),section('',toggle('Write “For review” across the pictures',{get:()=>o.stamp,set:v=>{o.stamp=v}})),bar].filter(Boolean));paint()}
 const listing=()=>links.replaceChildren(...(all.items.length?[section('Your links',h('ul.where.links',{},all.items.map(r=>h('li',{},h('a',{href:'/review/'+r.key,target:'_blank',rel:'noopener'},r.cover?h('img',{src:'/api/review-picture?'+new URLSearchParams({key:r.key,id:r.cover}),alt:'',width:'44',height:'44'}):h('i'),h('span',{},h('b',{},r.title,r.fresh>0&&h('em',{},r.fresh+' new')),h('small',{},stateOf(r)+' · '+r.pictures+(r.pictures===1?' picture':' pictures')+(r.until&&!r.ended?' · until '+day(r.until):'')))),tool('link','Copy the link of '+r.title,()=>copy(app,reviews.link(r))),tool('trash','Delete '+r.title,async()=>{if(!await ask('Delete this review link?','The link stops working, and its pictures and notes are deleted. Your project stays as it is.',{yes:'Delete',danger:true}))return;try{await reviews.remove(r.id);all.items=all.items.filter(x=>x!==r);if(o.to===r.id)o.to='';listing();form()}catch(e){app.tell(e.message,true)}})))))]:[]))
 app.refreshPick=paint;form();listing()
 const d=dialog('Send for review',h('div.sendReview',{},h('p',{},team?'Your team can leave notes, approve photos or request changes without an account.':'Your client gets a private page. There they can put notes on the pictures, approve them or ask for changes, without an account.'),h('ul.plain',{},h('li',{},icon('check'),'Only the finished pictures you pick here are on the page.'),h('li',{},icon('lock'),'Your project, layers and files stay private. Anyone who has the link can open the page.')),body,links),{cls:'wide',onclose:()=>{stop.abort();app.refreshPick=null},actions:[info,button('Cancel',()=>d.close(),{cls:'outline'}),go]})
 async function run(){
  if(!o.to&&!o.title.trim()){info.textContent='Give the link a title.';return}
  go.disabled=true;bar.hidden=false;app.busy=true;let link=all.items.find(r=>r.id===o.to),fresh=false,n=0;const total=count(),put=async(name,c)=>{if(o.stamp)stamp(c,'FOR REVIEW');const blob=await toBlob(c,'webp',.92).catch(()=>toBlob(c,'png'));c.width=1;if(stop.signal.aborted)throw new Stopped();link=await reviews.add(link.id,name,blob,link.names.find(x=>x.name===name)?.id);bar.value=++n/total}
  try{
   await app.ready();const paints=p.colorways.find(c=>c.id===p.active)?.colors||{},cloth=x=>paints[p.layers.find(l=>l.type==='design'&&l.design===x.id)?.panel]||Object.values(paints)[0]||'#ffffff',list=(p.designs||[]).filter(x=>boards.has(x.id));await Promise.all([app.sources.all(list),fontsOf(list)]);if(!link){link=await reviews.change({title:o.title,message:o.message,days:o.days});fresh=true}
   for(const shot of shots){
    const bitmap=await createImageBitmap(shot.blob),c=canvasOf(bitmap.width,bitmap.height)
    c.getContext('2d').drawImage(bitmap,0,0);bitmap.close()
    await put(shot.name,c)
   }
   for(const x of list){info.textContent='Making “'+x.name+'”';const pic=app.painter.picture(x,2200),c=canvasOf(pic.width,pic.height),y=c.getContext('2d');if(o.ground!=='none'){y.fillStyle=o.ground==='cloth'?cloth(x):o.ground;y.fillRect(0,0,c.width,c.height)}y.drawImage(pic,0,0);await put(x.name,c)}
   const ways=p.colorways.filter(c=>cw.has(c.id));if(views.size)for(const c of ways)for(const v of viewsOf([...views],app.stage.view,p)){const name=[p.name,ways.length>1||p.colorways.length>1?c.name:'',v.name].filter(Boolean).join(', ').slice(0,80);info.textContent='Making '+name;const start=n;await put(name,await renderShot(app.stage.engine,p,{colorway:c,view:v.view,mode:v.mode,width:1760,height:2200,backdrop:app.backdrop(p.scene.background),signal:stop.signal,step:q=>{bar.value=(start+q)/total}}))}
   d.close();ready(app,link,fresh)
  }catch(e){if(fresh&&!n)await reviews.remove(link.id).catch(()=>{});if(e instanceof Stopped){if(n)app.tell('Stopped. '+n+(n===1?' picture is':' pictures are')+' on the link already.');return}console.warn(e);info.textContent=e.message||'The pictures could not be made.';bar.hidden=true;go.disabled=false}
  finally{clearPictures();app.relax()}
 }
}
function ready(app,r,fresh){
 const link=reviews.link(r),d=dialog(fresh?'Your review link is ready':'The link has the new pictures',h('div',{},h('input.linkField',{type:'text',readonly:true,value:link,'aria-label':'Review link',onfocus:e=>e.target.select()}),h('p',{},r.until?'It works until '+day(r.until)+'. You can close it earlier on the page itself.':'It works until you close it on the page itself.'),local()&&note('This STAK runs on your own computer, so the link opens only there. Once STAK is online, links work for everyone you send them to.')),{cls:'small',actions:[h('a.outline',{href:link,target:'_blank',rel:'noopener'},'Open the page'),button('Copy link',()=>copy(app,link),{cls:'primary'})]});return d
}
