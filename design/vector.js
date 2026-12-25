// Sums with shapes: joining, cutting, offsetting and simplifying. Paper.js does the geometry. It is loaded when it is first needed.
import paper from 'paper'
import {PaperOffset} from 'paperjs-offset'

const scope=new paper.PaperScope();scope.setup(new paper.Size(1,1))
const into=(path,rule='evenodd')=>{
 scope.activate();const c=new paper.CompoundPath({insert:false,fillRule:rule});for(const part of path)c.addChild(new paper.Path({insert:false,closed:part.closed,segments:part.points.map(p=>[[p[0],p[1]],[p[2],p[3]],[p[4],p[5]]])}));return c
}
const back=item=>{
 const out=[];for(const p of item.children||[item]){if(p.children){out.push(...back(p));continue}if(p.segments.length<2)continue
 out.push({closed:p.closed,points:p.segments.map(s=>{const a=s.handleIn,b=s.handleOut,q=[s.point.x,s.point.y,a.x,a.y,b.x,b.y].map(n=>Math.round(n*1000)/1000);if(s.isSmooth()&&(a.length||b.length))q.push(1);return q})})}
 return out
}
export const ways={unite:'Join',subtract:'Cut out',intersect:'Keep the overlap',exclude:'Remove the overlap'}
// Cutting takes everything above away from the lowest one.
export function combine(paths,way,rules=[]){
 let a=into(paths[0],rules[0]);for(let i=1;i<paths.length;i++)a=a[way](into(paths[i],rules[i]),{insert:false});return back(a)
}
export function offset(path,by,join='miter',rule){
 const c=into(path,rule),plain=c.unite(c,{insert:false});return back(PaperOffset.offset(plain,by,{join,insert:false}))
}
// The line around a path becomes a shape of its own.
export function expand(path,width,{join='miter',cap='butt'}={}){
 const c=into(path);let all=null;for(const p of c.children){const o=PaperOffset.offsetStroke(p,width/2,{join,cap:cap==='square'?'butt':cap,insert:false});all=all?all.unite(o,{insert:false}):o}return back(all)
}
export function simplify(path,by){const c=into(path);for(const p of c.children)p.simplify(by);return back(c)}
// The outline that a drawing file describes with letters and numbers.
export function pathOf(text){scope.activate();const c=new paper.CompoundPath({insert:false,pathData:String(text).slice(0,2e6)});return back(c)}
export const areaOf=path=>Math.abs(into(path).area)
