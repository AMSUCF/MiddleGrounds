'use client'
import {useState,useRef,useLayoutEffect,useEffect,type PointerEvent as PE} from 'react'
import {Layers,Map as MapIcon,Scan,Plus,Minus,Maximize2,Minimize2,Camera,LocateFixed,MapPin,ScrollText,Check,Eye,ChevronDown} from 'lucide-react'
import {zones,places,groups,findPlant,findZone,related,mean,asPoint,type Entry,type Focus,type Point} from './model'
type Props={sheet:boolean;focus:Focus|null; entries:Entry[];choose:(f:Focus|null)=>void;expand:boolean;toggle:()=>void;placing?:Point|null;place:(p:Point)=>void;done:()=>void;reset:number}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const chart=(p:Point)=>({x:1400-p.y,y:p.x-100})
const allPoints=groups.flatMap(g=>g.points.map(([x,y])=>({x,y,g})))
const oriented=(p:Point,m:boolean)=>m?{x:p.x-100,y:p.y+125}:chart(p)
const unit=(x:number,y:number,m:boolean)=>m?{x:x+100,y:y-125}:{x:y+100,y:1400-x}
const defaultCenter={x:555,y:655}
const fromPoint=(p:Point,b:number)=>[p.x-b,p.y-b,p.x+b,p.y+b]
const inPath=(d:string,p:Point,line=false)=>{
const context=document.createElement('canvas').getContext('2d')!
context.lineWidth=18
return line?context.isPointInStroke(new Path2D(d),p.x,p.y):context.isPointInPath(new Path2D(d),p.x,p.y)}
function getBounds(f:Focus|null,entries:Entry[]){
if(!f)return null
if(f.type==='zone')return findZone(f.id)?.bounds
if(f.type==='plant'){
let pts=related(f.id).filter(g=>!f.group||g.id===f.group).flatMap(g=>g.points)
if(!pts.length)return
const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return [Math.min(...xs)-72,Math.min(...ys)-72,Math.max(...xs)+72,Math.max(...ys)+72]}
if(f.type==='place'){
const p=places.find(p=>p.id===f.id);if(p)return fromPoint(p,['home','drive','butterfly'].includes(p.id)?205:105)}
if(f.type==='entry'){const r=entries.find(e=>e.id===f.id);if(r)return fromPoint(r,95)}
}
export function Atlas({sheet,focus,entries,choose,expand,toggle,placing,place,done,reset}:Props){
const host=useRef<HTMLDivElement>(null)
const [size,setSize]=useState({w:0,h:0})
const [loaded,setLoaded]=useState(0)
const [view,setView]=useState({p:defaultCenter,k:1})
const [original,setOriginal]=useState(false),[layers,setLayers]=useState(false),[labels,setLabels]=useState(true),[trees,setTrees]=useState(true),[borders,setBorders]=useState(false),[marks,setMarks]=useState(true),[codes,setCodes]=useState(false)
const [hover,setHover]=useState<{p:Point,label:string}|null>(null)
const pointers=useRef(new Map<number,Point>()),hasMoved=useRef(false),last=useRef({x:0,y:0}),pinch=useRef(0)
const {w,h}=size,m=w<h*.92, tiny=w<600
const topPad=m?58:52,bottomPad=m?58:30
const useSheet=sheet&&tiny&&h>450&&!placing
const visibleH=h*(useSheet?.56:1)
const frame={x:w/2,y:(visibleH+topPad-bottomPad)/2}
const base=Math.max(.01,Math.min((w-(m?24:32))/(m?820:1305),(h-topPad-bottomPad)/(m?1315:790)))
const z=base*view.k,ctr=oriented(view.p,m)
function screen(p:Point){let a=oriented(p,m);return {x:frame.x+(a.x-ctr.x)*z,y:frame.y+(a.y-ctr.y)*z}}
function local(p:Point){return unit(ctr.x+(p.x-frame.x)/z,ctr.y+(p.y-frame.y)/z,m)}
function move(x:number,y:number,k:number){const a=unit(x,y,m);setView({p:{x:clamp(a.x,112,975),y:clamp(a.y,-105,1355)},k})}
function zoom(by:number,p=frame,prev=p){
const k=clamp(view.k*by,.7,9)
move(ctr.x+(prev.x-frame.x)/z-(p.x-frame.x)/(k*base),ctr.y+(prev.y-frame.y)/z-(p.y-frame.y)/(k*base),k)
setHover(null)}
const fit=()=>{setView({p:defaultCenter,k:1});setHover(null)}
useLayoutEffect(()=>{
const el=host.current!
el.querySelectorAll<HTMLImageElement>("img.base").forEach((img,i)=>{if(img.complete&&img.naturalWidth)setLoaded(n=>n|(1<<i))})
const obs=new ResizeObserver(()=>{setSize({w:el.clientWidth,h:el.clientHeight})})
obs.observe(el);return ()=>obs.disconnect()},[])
useEffect(()=>{
if(!w)return
const b=getBounds(focus,entries)
if(!b){fit();return}
const a=b[2]-b[0],d=b[3]-b[1]
const k=clamp(Math.min((w-54)/(m?a:d),(visibleH-(useSheet?88:155))/(m?d:a))/base,1,5.5)
setView({k,p:{x:(b[0]+b[2])/2,y:(b[1]+b[3])/2}});setHover(null)
},[focus,reset,m,!!w,!!placing,useSheet])
useEffect(()=>{
const el=host.current!
function wheel(e:WheelEvent){if((e.target as Element).closest('button,.fly'))return
e.preventDefault();const r=el.getBoundingClientRect();zoom(Math.exp(-clamp(e.deltaY,-140,140)*.0028),{x:e.clientX-r.left,y:e.clientY-r.top})}
el.addEventListener('wheel',wheel,{passive:false});return ()=>el.removeEventListener('wheel',wheel)})
function hit(s:Point,click=false){
const p=local(s), dist=(a:Point)=>Math.hypot(p.x-a.x,p.y-a.y)
const near=places.filter(a=>!['home','pool','drive'].includes(a.id)).find(a=>dist(a)<Math.max(9,Math.min(16,10/z))||(a.path&&inPath(a.path,p,['butterfly','stones'].includes(a.id))))
if(near)return {focus:{type:'place',id:near.id} as Focus,label:near.name}
let best=Infinity,bestPoint
if(trees||original)for(let a of allPoints){
const d=dist(a), score=d/(a.g.r+10)
if(d<Math.max(a.g.r,Math.min(15,9/z))&&score<best){bestPoint=a;best=score}}
if(bestPoint){const g=bestPoint.g;return {focus:{type:'plant',id:g.code,group:g.id,anchor:{x:bestPoint.x,y:bestPoint.y}} as Focus,label:findPlant(g.code).name+' · '+g.code}}
const hard=places.find(a=>['home','pool','drive'].includes(a.id)&&inPath(a.path,p))
if(hard)return {focus:{type:'place',id:hard.id} as Focus,label:hard.name}
if(click){let a=zones.find(zone=>inPath(zone.path,p))
if(a)return {focus:{type:'zone',id:a.id} as Focus,label:a.name}}
}
function eventPoint(e:PE){const r=host.current!.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function down(e:PE<HTMLDivElement>){
if(e.button!==0)return
setLayers(false);setHover(null)
e.currentTarget.setPointerCapture(e.pointerId)
const s=eventPoint(e);pointers.current.set(e.pointerId,s)
hasMoved.current=pointers.current.size>1;last.current=s
if(pointers.current.size===2){const [a,b]=[...pointers.current.values()];pinch.current=Math.hypot(a.x-b.x,a.y-b.y);last.current={x:(a.x+b.x)/2,y:(a.y+b.y)/2}}}
function drag(e:PE){
const p=eventPoint(e),pts=pointers.current
if(!pts.has(e.pointerId)){if(e.pointerType==='mouse'&&!placing&&!layers){
const a=hit(p);setHover(a?{p,label:a.label}:null)}return}
pts.set(e.pointerId,p)
if(pts.size>1){const [a,b]=[...pts.values()],delta=Math.hypot(a.x-b.x,a.y-b.y),mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
if(pinch.current>0)zoom(delta/pinch.current,mid,last.current);last.current=mid;pinch.current=delta;return}
const dx=p.x-last.current.x,dy=p.y-last.current.y
if(!hasMoved.current&&Math.hypot(dx,dy)<4)return
hasMoved.current=true;move(ctr.x-dx/z,ctr.y-dy/z,view.k);last.current=p}
function up(e:PE,cancel=false){
if(!pointers.current.delete(e.pointerId))return
if(pointers.current.size){last.current=[...pointers.current.values()][0];return}
if(hasMoved.current||cancel)return
const p=eventPoint(e)
if(placing){const a=local(p);place({x:clamp(+a.x.toFixed(1),100,1000),y:clamp(+a.y.toFixed(1),-125,1400)});return}
const result=hit(p,true);if(result)choose(result.focus);else if(focus)choose(null)}
const pos=(p:Point)=>{let a=screen(p);return {left:a.x,top:a.y}}
const pinRows=entries.filter((e,i)=>!e.track||e.id===focus?.id||entries.findIndex(r=>r.track===e.track)===i).filter(e=>marks||focus?.id===e.id)
const drawnLabels:Point[]=[]
function labelLocation(s:Point,compact:boolean){
const limit=compact?18:59
const x=clamp(s.x,limit,w-limit)
for(const [dx,dy] of [[0,0],[0,-41],[0,41],[0,-79],[0,79],[-85,0],[85,0]]){
const p={x:clamp(x+dx,limit,w-limit),y:s.y+dy}
const intersects=(q:Point,span:number)=>Math.abs(q.x-p.x)<span&&Math.abs(q.y-p.y)<37
if(p.y<24||p.y>visibleH-20||drawnLabels.some(b=>intersects(b,compact?38:119))||pinRows.some(e=>intersects(screen(e),compact?36:75)))continue
drawnLabels.push(p);return p
}
return {x,y:s.y}}
const loc=focus?.type==='place'?places.find(p=>p.id===focus.id):null
const scale=[100,50,40,20,10,5,2,1].find(v=>v*z*4.9<=(tiny?87:113))||1
const world='translate('+ (frame.x-ctr.x*z)+'px,'+(frame.y-ctr.y*z)+'px) scale('+z+')'+(m?' translateY(1525px) rotate(-90deg)':'')
const active=focus?.type==='zone'?focus.id:''
return <section className={'atlas'+(placing?' placing':'')+(useSheet?' raised':'')} ref={host} aria-label="Interactive garden plan">
<div className="surface" aria-label="Drag to pan, scroll or pinch to zoom. Select a planting or structure for details." tabIndex={0} style={{cursor:placing?'crosshair':hover?'pointer':undefined}}
 onPointerDown={down} onPointerMove={drag} onPointerUp={e=>up(e)} onPointerCancel={e=>up(e,true)} onPointerLeave={()=>setHover(null)}
 onKeyDown={e=>{if(e.key==='+')zoom(1.4);else if(e.key==='-')zoom(.7);else if(e.key==='Home')fit();else if(e.key.startsWith('Arrow')){e.preventDefault();move(ctr.x+(e.key==='ArrowLeft'?-60:e.key==='ArrowRight'?60:0)/z,ctr.y+(e.key==='ArrowUp'?-60:e.key==='ArrowDown'?60:0)/z,view.k)}}}>
{(!w||(!original&&trees&&loaded!==3))&&<img className="fallback" alt="" src="/atlas-preview.webp" fetchPriority="high"/>}
<div className="world" style={{transform:world,visibility:w&&(original||!trees||loaded===3)?'visible':'hidden'}}>
{original?<img src="/drawing.webp" alt="2019 landscape drawing" className="tracing" draggable="false"/>:<><img className="base" alt="Illustrated lakeside Florida garden" src="/base.webp" onLoad={()=>setLoaded(n=>n|1)} draggable="false"/>{trees&&<img className="base" alt="" src="/plantings.webp" onLoad={()=>setLoaded(n=>n|2)} draggable="false"/>}</>}
<svg className="base" viewBox="0 0 1525 900">
<g transform="translate(1400 -100) rotate(90)">
{zones.map(a=>(borders||a.id===active)&&<path key={a.id} d={a.path} fill={a.color} fillOpacity={.13} stroke={a.color} strokeWidth={2.3/z} strokeDasharray={a.id===active?'':9/z+' '+4/z}/>)}
{loc&&loc.path&&<path d={loc.path} fill="none" stroke="#fffbe5" strokeWidth={3/z} strokeDasharray={8/z+' '+4/z}/>}
{focus?.type==='plant'&&related(focus.id).map(g=>g.points.map(([x,y],i)=><g key={g.id+i} opacity={!focus.group||focus.group===g.id?1:.55}><circle cx={x} cy={y} r={Math.max(g.r,6/z)} stroke="#183b30" strokeWidth={4.5/z} fill="none"/><circle cx={x} cy={y} r={Math.max(g.r,6/z)} stroke="#fff9cc" strokeWidth={2.5/z} fill="none"/></g>))}
</g></svg></div></div>
{w>0&&!placing&&labels&&!codes&&focus?.type!=='plant'&&focus?.type!=='entry'&&zones.map(a=>{
const s=screen(asPoint(a.at)),compact=(m?w<340||base<.35:w<810)&&view.k<1.3
if(s.x<0||s.x>w||s.y<0||s.y>visibleH)return null
const where=labelLocation(s,compact)
return <button key={a.id} className={'zonepin '+(active===a.id?'chosen ':'')+(compact?'compact':'')} style={{left:where.x,top:where.y}} onClick={()=>choose({type:'zone',id:a.id})} title={a.name} aria-label={a.name}><b style={{backgroundColor:a.color}}>{a.id}</b>{!compact&&a.name}</button>})}
{w>0&&!placing&&codes&&groups.map(g=><button key={g.id} className="codepin" style={pos(asPoint(g.points[0]))} onClick={()=>choose({type:'plant',id:g.code,group:g.id})} title={findPlant(g.code).name}>{g.code}</button>)}
{loc&&!placing&&<span className="target" style={pos(loc)}><MapPin/></span>}
{!placing&&pinRows.slice().reverse().map(e=>(marks||focus?.id===e.id)&&<button key={e.id} title={e.title} style={pos(e)} className={'photoPin '+(focus?.id===e.id?'current':'')} onClick={()=>choose({type:'entry',id:e.id})}>{e.photo?<Camera/>:<MapPin/>}</button>)}
{hover&&!placing&&<span className="tooltip" style={{left:clamp(hover.p.x,120,w-120),top:Math.max(40,hover.p.y-20)}}>{hover.label}</span>}
{placing&&<span className="target placingPin" style={pos(placing)}><MapPin/></span>}
{placing?<div className="pinnotice"><span>Tap the map to move the pin</span><button className="primary" onClick={done}><Check/>Use location</button></div>:<>
<div className="switch float"><button className={!original?'on':''} onClick={()=>setOriginal(false)}><MapIcon/>Illustration</button><button className={original?'on':''} onClick={()=>setOriginal(true)}><ScrollText/>Original plan</button></div>
<div className="tools"><button className="float layerToggle" onClick={()=>{setLayers(!layers);setHover(null)}} aria-expanded={layers} aria-label="Layers"><Layers/><span>Layers</span><ChevronDown size={14}/></button><button className="float square" aria-label={expand?'Exit full map':'Expand map'} title={expand?'Exit full map':'Expand map'} onClick={toggle}>{expand?<Minimize2/>:<Maximize2/>}</button></div>
{layers&&<div className="fly float"><h3>Map layers</h3>{[
 ['Zone labels',labels,setLabels],['Zone boundaries',borders,setBorders],['Plantings',trees,setTrees],['Plant codes',codes,setCodes],['Journal pins',marks,setMarks]
 ].map(([label,on,fn])=><button key={String(label)} role="switch" aria-checked={!!on} disabled={original&&label==='Plantings'} onClick={()=>{(fn as (a:boolean)=>void)(!on);if(label==='Plant codes'&&!on&&view.k<2)zoom(2.5)}}>{String(label)}<i className={on?'toggled':''}/></button>)}<small>Plant codes follow the 2019 drawing.</small></div>}</>}
<div className="zooms"><div className="float"><button className="square" aria-label="Zoom in" onClick={()=>zoom(1.4)}><Plus/></button><button className="square" aria-label="Zoom out" onClick={()=>zoom(1/1.4)}><Minus/></button></div><button className="float square" title="Fit whole garden" aria-label="Fit whole garden" onClick={()=>{fit();if(!placing)choose(null)}}><Scan/></button></div>
<div className="scale"><div style={{width:scale*4.9*z}}><span/></div>≈ {scale} ft</div>
</section>}
