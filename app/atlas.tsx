import {useEffect,useLayoutEffect,useRef,useState,type PointerEvent as PE} from 'react'
import {ArrowLeft, ArrowUpRight, ChevronRight, Flower2, Landmark, Layers, Leaf, Maximize2, Minimize2, Minus, PawPrint, Plus, Scan, Search} from 'lucide-react'
import {Detail} from './guide'
import {areaName,areas,covers,features,findItem,findPlant,front,groups,imageFor,isPlant,items,loop,mapPath,matches,photo,plan,planPath,plants,records,related,stamp,statusName,tourPath,zone,type Item,type Point} from './model'
import './map.css'

const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(n,b))
const fitAll={x:552,y:655,k:1}
// Group overlapping targets in screen space. The individual links keep
// their source coordinates and remain available in the area list.
function pinGroups(pins:Item[],scale:number){
  const groups:Item[][]=[]
  for(const pin of pins){
    const near=groups.find(([a])=>Math.hypot(a.x-pin.x,a.y-pin.y)*scale<28)
    if(near)near.push(pin)
    else groups.push([pin])
  }
  return groups
}
function safeCode(code:string){
  try{return decodeURIComponent(code)}catch{return ''}
}
function PinList({list}:{list:Item[]}){
  return list.map(item=><a className="pin-row" key={item.id} href={mapPath(item.zone,item.id)}>
    <img src={imageFor(item)} loading="lazy" alt=""/>
    <span>{item.name}<small>{isPlant(item)?statusName[item.status]:item.walk}{item.time!==undefined&&' · '+stamp(item.time)}</small></span>
    <ChevronRight/>
  </a>)
}

function Sidebar({section,pin}:{section:string,pin:string}){
  const [q,search]=useState('')
  const archive=section==='plan'
  const area=zone(section)
  const record=archive?undefined:findItem(pin)
  const entry=archive?findPlant(safeCode(pin)):undefined
  const active=areas.filter(a=>matches(q,a.name))
  const field=records.filter(p=>matches(q,p.name,p.latin,p.plan))
  const built=features.filter(p=>matches(q,p.name))
  if(record)return <><a className="inline-link back" href={mapPath(record.zone)}><ArrowLeft/>{areaName(record.zone)}</a>
    <Detail item={record} context="map"/></>
  if(entry)return <div className="side-content">
    <a className="inline-link back" href="#map/plan"><ArrowLeft/>2019 plan</a>
    <span className="eyebrow">{entry.code} · {entry.optional?'Optional vine':'Proposed planting'}</span>
    <h2>{entry.name}</h2><i>{entry.latin}</i>
    <p>Planned quantity · {entry.quantity??(entry.unclear?'Unclear':'Unspecified')}</p>
    <p>{entry.spec}</p>
    {entry.profile&&<a className="inline-link" target="_blank" rel="noreferrer" href={entry.profile}>Species profile <ArrowUpRight/></a>}
    <h3>On the drawing</h3>
    {related(entry.code).length?[...new Set(related(entry.code).map(g=>g.zone))].map(id=>id==='P'?<p key={id}>{areaName(id)}</p>:<a className="pin-row" key={id} href={mapPath(id)}>{areaName(id)} <ChevronRight/></a>):<p>No position was marked for this entry.</p>}
  </div>
  if(area)return <div className="side-content">
    <a className="inline-link back" href="#map"><ArrowLeft/>All areas</a>
    <img className="area-cover" src={photo(covers[area.id])} alt=""/>
    <h2>{area.name}</h2><p>{area.text}</p><a className="btn" href={tourPath(area.id)}><PawPrint/>Visit in 3D</a>
    <h3>Plants</h3><PinList list={records.filter(p=>p.zone===area.id)}/>
    <h3>Garden features</h3><PinList list={features.filter(p=>p.zone===area.id)}/>
  </div>
  const legend=plants.filter(p=>matches(q,p.name,p.latin,p.code))
  return <div className="side-content">
    <h2>{archive?'2019 plan':'Garden map'}</h2>
    <p>{archive?'The original drawing and planting schedule. Locations and quantities are design estimates.':'Choose an area to see the plants and garden features seen in the walks and close-ups.'}</p>
    <label className="search"><Search/><input aria-label="Search map" type="search" value={q} onChange={e=>search(e.target.value)} placeholder={archive?'Plant name or code':'Area, plant or feature'}/></label>
    {archive?legend.map(p=><a key={p.code} className="pin-row" href={planPath(p.code)}><b>{p.code}</b>{p.name}<ChevronRight/></a>):
      <>
        {active.map(a=><a className="pin-row" key={a.id} href={mapPath(a.id)}>
          <img src={photo(covers[a.id])} alt=""/><span>{a.name}<small>{records.filter(p=>p.zone===a.id).length} plant records</small></span><ChevronRight/></a>)}
        {q&&<><PinList list={field}/><PinList list={built}/></>}
      </>}
    {!(archive?legend.length:active.length+field.length+built.length)&&<p>No matches found.</p>}
    <small className="map-note">Locations are approximate. The garden drawing supplies the building footprints and scale.</small>
  </div>
}

export function Atlas({section,pin}:{section:string,pin:string}){
  const [expanded,expand]=useState(false)
  const [layer,setLayer]=useState('all')
  const [routes,showRoutes]=useState(false)
  const [layers,open]=useState(false)
  const archive=section==='plan'
  const spec=archive?findPlant(safeCode(pin)):undefined
  const selected=archive?undefined:findItem(pin)
  const host=useRef<HTMLDivElement>(null)
  const [size,setSize]=useState({w:0,h:0})
  const [custom,adjust]=useState<{key:string,value:typeof fitAll}>()
  const {w,h}=size, portrait=w<h*.92
  const unit=Math.max(.01,Math.min((w-18)/(portrait?833:1370),(h-124)/(portrait?1350:805)))
  function fit(){
    const area=plan.zones.find(z=>z.id===section)
    let b=area?.bounds
    if(spec){
      const pts=related(spec.code).flatMap(g=>g.points)
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
      if(pts.length)b=[Math.min(...xs)-55,Math.min(...ys)-55,Math.max(...xs)+55,Math.max(...ys)+55]
    }
    if(selected)b=[selected.x-78,selected.y-78,selected.x+78,selected.y+78]
    if(!b || !w)return fitAll
    const [x,y,x2,y2]=b
    const k=Math.min((w-48)/(portrait?x2-x:y2-y),(h-133)/(portrait?y2-y:x2-x))/unit
    return {x:(x+x2)/2,y:(y+y2)/2,k:clamp(k,1.15,7)}
  }
  const key=[section,pin,w,h].join('/')
  const view=custom?.key===key?custom.value:fit()
  function setView(value:typeof fitAll){adjust({key,value})}
  const scale=unit*view.k
  const point=(x:number,y:number)=>portrait?{x:x-100,y:y+125}:{x:1400-y,y:x-100}
  const center=point(view.x,view.y)
  const position=(x:number,y:number)=>{
    const a=point(x,y)
    return {left:w/2+(a.x-center.x)*scale,top:h/2+(a.y-center.y)*scale}
  }
  const move=(dx:number,dy:number,k:number)=>setView({
    x:clamp(view.x+(portrait?dx:dy),125,930),
    y:clamp(view.y+(portrait?dy:-dx),-95,1300),k
  })
  const zoom=(by:number,x=0,y=0)=>{
    const k=clamp(view.k*by,.8,13)
    const diff=1/scale-1/(unit*k)
    move(x*diff,y*diff,k)
  }
  const gestures=useRef(new Map<number,Point>())
  function down(e:PE<HTMLDivElement>){
    open(false)
    e.currentTarget.setPointerCapture(e.pointerId)
    gestures.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
  }
  function drag(e:PE){
    const points=gestures.current, prev=points.get(e.pointerId)
    if(!prev)return
    const other=[...points.values()].find(p=>p!==prev)
    if(other){
      const rect=host.current!.getBoundingClientRect()
      zoom(Math.hypot(e.clientX-other.x,e.clientY-other.y)/Math.max(1,Math.hypot(prev.x-other.x,prev.y-other.y)),
        (e.clientX+other.x-w)/2-rect.left,(e.clientY+other.y-h)/2-rect.top)
    }else move((prev.x-e.clientX)/scale,(prev.y-e.clientY)/scale,view.k)
    points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  }
  useLayoutEffect(()=>{
    const el=host.current!
    const observer=new ResizeObserver(()=>setSize({w:el.clientWidth,h:el.clientHeight}))
    observer.observe(el)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    const el=host.current!
    function wheel(e:WheelEvent){
      if((e.target as Element).closest('.layer-menu'))return
      e.preventDefault()
      const r=el.getBoundingClientRect()
      zoom(Math.exp(-clamp(e.deltaY,-140,140)*.003),e.clientX-r.left-w/2,e.clientY-r.top-h/2)
    }
    function key(e:KeyboardEvent){
      if(e.key==='Escape'){open(false);expand(false)}
    }
    el.addEventListener('wheel',wheel,{passive:false})
    document.addEventListener('keydown',key)
    return ()=>{el.removeEventListener('wheel',wheel);document.removeEventListener('keydown',key)}
  })
  const transform='translate('+(w/2-center.x*scale)+'px,'+(h/2-center.y*scale)+'px) scale('+scale+')'+(portrait?' translateY(1525px) rotate(-90deg)':'')
  const showAreas=!archive&&!selected&&!section&&view.k<1.65&&layer==='all'
  const visible=items.filter(p=>p.id===selected?.id||((layer==='all'||layer===(isPlant(p)?'plants':'features'))&&(!section||section===p.zone)))
  const clusters=showAreas||archive?[]:selected||view.k>=13?visible.map(pin=>[pin]):pinGroups(visible,scale)
  const feet=[100,50,20,10,5,2,1].find(n=>n*4.9*scale<90)??1
  return <div className={'map-page'+(expanded?' expanded':'')}>
    <section className="atlas" aria-label="Interactive garden map" ref={host}>
      <div className="surface" tabIndex={0} aria-label="Drag to pan. Use plus or minus to zoom, arrows to move, Home to reset."
        onPointerDown={down} onPointerMove={drag} onLostPointerCapture={e=>gestures.current.delete(e.pointerId)}
        onKeyDown={e=>{
          if(e.key==='+'||e.key==='=')zoom(1.4)
          if(e.key==='-')zoom(.71)
          if(e.key==='Home')setView(fitAll)
          if(e.key.startsWith('Arrow')){
            e.preventDefault()
            move((e.key==='ArrowRight'?60:e.key==='ArrowLeft'?-60:0)/scale,(e.key==='ArrowDown'?60:e.key==='ArrowUp'?-60:0)/scale,view.k)
          }
        }}>
        <div className="world" style={{transform,visibility:w?'visible':'hidden'}}>
          {archive?<img src="./drawing.webp" className="trace" alt="Hortus Oasis plan from 2019"/>:<>
            <img className="plane" src="./base.webp" alt="Overhead garden plan, street at the left and lake at the right"/>
            <img className="plane" src="./current.webp" alt="Current planting groups, paths and garden features"/>
          </>}
          <svg className="plane" viewBox="0 0 1525 900" aria-hidden="true"><g transform="translate(1400 -100) rotate(90)">
            {plan.zones.map(a=>(section===a.id||routes&&!archive)&&<path key={a.id} d={a.path} fill={a.color} fillOpacity=".08" stroke={a.color} strokeWidth={2/scale}/>)}
            {!archive&&routes&&[front,loop].map((walk,i)=><polyline key={i} points={walk.route.map(p=>p.join(',')).join(' ')} fill="none" stroke={i?'#114e48':'#9f4822'} strokeWidth={3/scale} strokeDasharray={6/scale} strokeLinecap="round"/>)}
            {archive&&groups.filter(g=>!spec||g.code===spec.code).map(g=>g.points.map(([x,y],i)=><circle key={g.id+i} cx={x} cy={y} r={Math.max(g.r,5/scale)} fill="#e5c442" fillOpacity=".3" stroke="#285941" strokeWidth={1.5/scale}/>))}
          </g></svg>
        </div>
      </div>
      {showAreas?areas.map(a=><a key={a.id} style={position(...(a.at as [number,number]))} href={mapPath(a.id)} className="map-label" aria-label={a.name}>
        <b>{a.id}</b>{w>=780&&a.name}</a>):!archive&&clusters.map(cluster=>{
        const item=cluster[0]
        if(cluster.length>1){
          const names=cluster.map(p=>p.name).join(', ')
          return <button key={item.id} style={position(item.x,item.y)}
            className="map-marker clustered" title={names} aria-label={'Zoom to '+names}
            onClick={()=>setView({x:item.x,y:item.y,k:Math.min(13,view.k*2.3)})}>{cluster.length}</button>
        }
        return (
        <a key={item.id} title={item.name} aria-label={item.name} href={mapPath(item.zone,item.id)} style={position(item.x,item.y)}
          onClick={()=>expand(false)} className={'map-marker '+(isPlant(item)?'':'built ')+(selected?.id===item.id?'chosen':selected?'dim':'')}>
          {isPlant(item)?<Leaf/>:<Landmark/>}<span>{item.name}</span></a>)
      })}
      {archive&&view.k>1.5&&!spec&&groups.map(g=><a key={g.id} onClick={()=>expand(false)} className="plan-code" href={planPath(g.code)} style={position(g.points[0][0],g.points[0][1])}>{g.code}</a>)}
      <div className="map-top">
        <div className="map-toggle float"><a href="#map" aria-current={!archive} onClick={()=>{setView(fitAll);setLayer('all');open(false)}}>Garden today</a><a href="#map/plan" aria-current={archive} onClick={()=>{setView(fitAll);open(false);showRoutes(false)}}>2019 plan</a></div>
        {!archive&&<button className="float" aria-label="Layers" aria-expanded={layers} onClick={()=>open(!layers)}><Layers/></button>}
        <button className="float" aria-label={expanded?'Exit full map':'Full map'} onClick={()=>expand(!expanded)}>{expanded?<Minimize2/>:<Maximize2/>}</button>
      </div>
      {layers&&!archive&&<div className="layer-menu float">
        {['all','plants','features'].map((key,i)=><button key={key} aria-pressed={layer===key} onClick={()=>{setLayer(key);open(false)}}>{['All layers','Plants','Garden features'][i]}</button>)}
        <label><input type="checkbox" checked={routes} onChange={e=>showRoutes(e.target.checked)}/>Approximate walks</label>
        {routes&&<small>Brown · Front walk<br/>Green · Garden loop</small>}
      </div>}
      <div className="map-bottom">{!archive&&!showAreas&&<span><Flower2/>Plants <Landmark/>Features</span>}
        <small><i style={{width:feet*scale*4.9}}/>≈ {feet} ft</small>
      </div>
      <div className="zoom float"><button aria-label="Zoom in" onClick={()=>zoom(1.45)}><Plus/></button><button aria-label="Zoom out" onClick={()=>zoom(1/1.45)}><Minus/></button>
        <a aria-label="Fit garden" href={archive?'#map/plan':'#map'} onClick={()=>{setView(fitAll);setLayer('all')}}><Scan/></a></div>
    </section>
    <aside className="side-panel" key={section+pin}><Sidebar section={section} pin={pin}/></aside>
  </div>
}
