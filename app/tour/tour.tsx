import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {ArrowLeft,ListOrdered,Play,Pause,SkipBack,SkipForward,Bird,Dog,Flower2,Box,Image as PhotoIcon,X,Binoculars,ChevronDown,ChevronRight,CircleHelp,Map as MapIcon,MapPin,Navigation2,PawPrint,RotateCcw,Volume2,VolumeX,AudioLines} from 'lucide-react'
import {closeupIds,items,areaName,photo,findItem,imageFor,primaryPhoto,isPlant,mapPath,tourOrder,tourPath,type Item,type Zone} from '../model'
import {birds,count,range,type Species} from '../birds/records'
import {photoFrames,wildlife,butterflies,bees,type Animal} from '../wildlife/records'
import {Detail} from '../guide'
import {PhotoDate,PhotoStamp} from '../photo-date'
import {photoDate} from '../photos'
import {Entrance} from '../entrance'
import {Modal} from '../modal'
import {tourAudio,type SoundMode,type TourAudio} from './sound'
import {start,type Input} from './walk'
import {clockText,duration,type WalkState} from './circuit'
import {AnimalStop,Itinerary,stops} from './itinerary'
import './tour.css'

export default function Tour({area,target,guided=false}:{area:Zone,target:string,guided?:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null),radar=useRef<HTMLDivElement>(null)
  const bird=wildlife.find(b=>b.tour===tourPath(area.id,target))
  const [portrait,showDog]=useState(false)
  const [framed,frame]=useState<Item>()
  const [purple,setPurple]=useState(false)
  const [watching,watch]=useState(bird)
  const audio=useRef<TourAudio|null>(null)
  const [mode,report]=useState<SoundMode>('ready')
  const [playing,singing]=useState<Species>()
  const [perch,locateBird]=useState<Animal>()
  const [walk,setWalk]=useState<WalkState>()
  const input=useRef<Input>({go:0,turn:0,run:false,paused:false,playback:{hold:false,pace:1},visit:{guided,area,target:findItem(target),bird,meet:target==='figment'}})
  const [modal,open]=useState<Item|Animal|'itinerary'|'help'|'stops'|'birds'|'pollinators'|null>(null)
  const [reset,restart]=useState(0)
  const [error,fail]=useState(false)
  const [ready,rendered]=useState(false)
  const [here,locate]=useState(area)
  const [nearby,setNearby]=useState(findItem(target))
  const [run,setRun]=useState(false)
  useEffect(()=>{
    input.current.paused=!!modal
    if(modal)audio.current?.stop()
  },[modal])
  useEffect(()=>{
    input.current.visit={guided,area,target:findItem(target),bird,meet:target==='figment'}
  },[area,target,bird,reset,guided])
  useEffect(()=>{
    if(error)return
    let focus:Item|undefined,position=''
    const calls=tourAudio(report,singing)
    audio.current=calls
    const cleanup=start(canvas.current!,radar.current!,input.current,calls,(zone,near,close,view,dog,detail)=>{
      rendered(true);showDog(!!dog);frame(detail)
      position=zone.id;locate(zone);focus=view?undefined:near;setNearby(near);locateBird(close);watch(view)
    },()=>{if(focus)open(focus)},()=>fail(true),state=>{
      setWalk(state)
      if(!state&&input.current.visit.guided){
        input.current.keepLocation=true
        location.replace(tourPath(position))
      }
    })
    return ()=>{calls.dispose();audio.current=null;cleanup?.()}
  },[error])
  function study(item:Item){
    open(null)
    const path=tourPath(item.zone,item.id)
    if(location.hash===path)restart(i=>i+1)
    else location.hash=path
  }
  // The camera can look into the next bed while Figment waits on
  // the other side of its boundary. Label the area being shown.
  const shownArea=framed?.zone??watching?.area??here.id
  const reference=watching&&photoFrames(watching)[0]
  const comparison=framed?primaryPhoto(framed):reference?'yard-'+reference[0]:undefined
  function seek(index:number){
    input.current.playback.seek=index
    open(null)
  }
  function scrub(time:number){
    input.current.playback.scrub=time
  }
  function press(action:'pause'|'pace'|'back'|'next'|'exit'){
    const p=input.current.playback
    if(!walk)return
    if(action==='exit')p.exit=true
    if(action==='pace')p.pace=p.pace===1?1.5:p.pace===1.5?2:1
    if(action==='pause'){
      if(walk.complete)restart(i=>i+1)
      else p.hold=!p.hold
    }
    if(action==='back')p.seek=walk.index-1
    if(action==='next')p.seek=walk.index+Number(walk.showing)
    if(action==='pause'&&!p.hold)audio.current?.enable()
  }
  function jumpTo(b:Animal){
    audio.current?.enable()
    open(null)
    if(location.hash===b.tour)restart(i=>i+1)
    else location.hash=b.tour
  }
  function steer(e:PointerEvent<HTMLButtonElement>){
    if(!e.currentTarget.hasPointerCapture(e.pointerId))return
    const {left,top,width,height}=e.currentTarget.getBoundingClientRect()
    const x=e.clientX-left-width/2,y=e.clientY-top-height/2
    const d=Math.max(width*.3,Math.hypot(x,y))
    input.current.turn=x/d;input.current.go=-y/d
    e.currentTarget.firstElementChild!.setAttribute('style','transform: translate('+x/d*30+'px,'+y/d*30+'px)')
  }
  if(error)return <main className="loader"><div className="tour-help">
    <h1>3D tour unavailable</h1><p>The tour needs WebGL 2. You can explore the same seven areas, photographs and records on the garden map.</p>
    <div className="actions"><a className="btn" href={mapPath(area.id,target)}><MapIcon/>Open map</a>
    <button className="inline-link" onClick={()=>{rendered(false);fail(false)}}>Try again</button></div>
  </div></main>
  return <main className={walk?"tour guided":"tour"}>
    <Entrance area={area} ready={ready}/>
    <canvas ref={canvas} onPointerUp={()=>audio.current?.enable()} tabIndex={0} aria-label={guided?"Guided walk with Figment. Space pauses or resumes. Escape to walk freely.":"3D garden tour with Figment. Walk with W and S, turn with A and D. Shift to run. E to inspect. F to meet Figment."}/>
    <div className="tour-head">
      <a href="#home" className="tour-btn" aria-label="Leave tour"><ArrowLeft/><span>Middle Grounds</span></a>
      <label className="area-select"><MapPin/>{areaName(shownArea)}<ChevronDown/>
        <select aria-label="Jump to a garden area" value={shownArea} onChange={e=>{
          audio.current?.enable()
          const path=tourPath(e.target.value)
          if(location.hash===path)restart(i=>i+1)
          else location.hash=path
          e.target.blur()
        }}>{tourOrder.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
      </label>
      <div>
        {walk?<button className="tour-btn walk-mode" aria-label="Walk freely from here" title="Walk freely from here (Esc)" onClick={()=>press('exit')}><PawPrint/><span>Free walk</span></button>:
          <a className="tour-btn walk-mode" aria-label="Guided walk" href="#tour/guided" title="Guided walk"><Play/><span>Guided walk</span></a>}
        {!walk&&<button className="tour-btn" onClick={()=>restart(i=>i+1)} aria-label="Return to starting point" title="Return to starting point"><RotateCcw/></button>}
        <button className="tour-btn" onClick={()=>open('help')} aria-label="Tour controls"><CircleHelp/></button>
      </div>
    </div>
    <div className="bird-tools">
      {walk&&<button className="tour-btn all-stops" onClick={()=>open('itinerary')} aria-label="All stops"><ListOrdered/>All stops</button>}
      {!walk&&<><button className="tour-btn meet" aria-label="Meet Figment" aria-pressed={portrait} title="Meet Figment (F)" onClick={()=>{input.current.portrait=!portrait}}><Dog/><span>Figment</span></button>
      <button className="tour-btn" onClick={()=>open('birds')}><Bird/>Birds</button>
      <button className="tour-btn insects" onClick={()=>open('pollinators')}><Flower2/>Pollinators</button>
      <button className="tour-btn stops" title="Garden close-ups" aria-label="Garden close-ups" onClick={()=>open('stops')}><Box/><span>Close-ups</span></button></>}
      <button className="tour-btn sound-switch" aria-label="Bird calls" aria-pressed={mode==='on'}
        title={mode==='on'?'Mute bird calls':'Enable nearby bird calls'} onClick={()=>audio.current?.toggle()}>
        {mode==='on'?<Volume2/>:<VolumeX/>}
        {mode==='on'?'Sound on':mode==='error'?'Retry audio':mode==='muted'?'Muted':'Enable sound'}
      </button>
      {!walk&&perch&&!watching&&!portrait&&!framed&&<button className="tour-btn near-animal" onClick={()=>jumpTo(perch)}>{playing===perch?<AudioLines/>:<Binoculars/>}{perch.name}</button>}
    </div>
    {mode==='error'&&<span className="sound-error" role="status">Recording unavailable. Tap Retry audio to try again.</span>}
    <a className="radar" href={mapPath(here.id)} aria-label="Open garden map" title="Open garden map">
      <div ref={radar}><img src="./base.webp" alt=""/><img src="./current.webp" alt=""/></div>
      <Navigation2 fill="currentColor"/>
    </a>
    {comparison&&<Compare key={comparison} id={comparison} name={(framed??watching)!.name} likely={!!(watching&&"count" in watching&&watching.tentativePhoto)}/>}
    {walk?<GuidedTray state={walk} press={press} inspect={open} scrub={scrub}/>:portrait?<div className="bird-watch dog-watch">
      <div><small>Your guide · Chihuahua · 5½ lb</small><strong>Figment</strong>
        <small>Drag to turn. Pinch or scroll to zoom.</small></div>
      <div className="call-actions">
        <button className="tour-btn hear harness" onClick={()=>{input.current.purple=!purple;setPurple(!purple)}}
          aria-pressed={purple} aria-label="Purple mesh harness" title={purple?'Switch to avocado print':'Switch to purple mesh'}>
          <span/>{purple?'Purple mesh':'Avocado print'}</button>
        <button className="tour-btn" onClick={()=>{input.current.portrait=false}}><PawPrint/>Back to walk</button>
      </div>
    </div>:framed?<div className="bird-watch subject-watch">
      <button className="study-photo" onClick={()=>open(framed)}>
        <img src={imageFor(framed)} alt=""/><span>
        <small>{isPlant(framed)?'Plant':'Garden feature'} · Drag to rotate</small>
        <strong>{framed.name} <ChevronRight/></strong>
        <small className="study-date"><PhotoStamp id={primaryPhoto(framed)}/></small></span></button>
      <button className="tour-btn" onClick={()=>{input.current.leaveBird=true}}><PawPrint/>Walk with Figment</button>
    </div>:watching?<div className="bird-watch">
      <a href={watching.guide}><small>{'count' in watching?'BirdWeather history · '+count(watching.count)+(watching.count===1?' detection':' detections'):<PhotoStamp id={'yard-'+watching.code}/>}</small>
        <strong>{watching.name} <ChevronRight/></strong><small>{watching.place} · {watching.code==='sandhill'?'Wandering trio':'Illustrative location'}</small></a>
      <div className="call-actions">
        {'count' in watching&&<button className="tour-btn hear" onClick={()=>audio.current?.replay()} aria-label={'Play '+watching.name+' recording'}>
          <AudioLines/>{playing===watching?'Replay':watching.count<=2?'Possible call':'Listen'}
        </button>}
        <button className="tour-btn" onClick={()=>{audio.current?.enable();input.current.leaveBird=true}}><PawPrint/>Walk with Figment</button>
      </div>
    </div>:nearby&&<button className="nearby" onClick={()=>open(nearby)}>
      <img src={imageFor(nearby)} alt=""/><span><small>{areaName(nearby.zone)} · <PhotoDate id={primaryPhoto(nearby)}/></small>{nearby.name}</span>
      <ChevronRight/>
    </button>}
    {!walk&&!watching&&!portrait&&!framed&&<><div className="instructions"><span><kbd>W</kbd><kbd>S</kbd> Walk</span><span><kbd>A</kbd><kbd>D</kbd> Turn</span>
      <span><kbd>Shift</kbd> Run with Figment</span><span><kbd>E</kbd> Inspect</span></div>
    <button aria-pressed={run} className="run tour-btn" onClick={()=>{audio.current?.enable();input.current.run=!run;setRun(!run)}}><PawPrint/>{run?'Running':'Run'}</button>
    <button className="stick" aria-label="Drag to walk and turn as Figment" onPointerDown={e=>{audio.current?.enable();e.currentTarget.setPointerCapture(e.pointerId);steer(e)}}
      onPointerMove={steer} onPointerUp={()=>audio.current?.enable()} onLostPointerCapture={e=>{
        input.current.turn=input.current.go=0;e.currentTarget.firstElementChild!.removeAttribute('style')
      }}><span><PawPrint/></span></button>
    </>}
    {modal&&<Modal label={modal==='itinerary'?'Guided walk stops':modal==='help'?'Tour controls':modal==='stops'?'Garden close-ups':modal==='birds'?'Birds of Middle Grounds':modal==='pollinators'?'Garden pollinators':modal.name} close={()=>open(null)}>
      {modal==='itinerary'?<Itinerary current={walk?.index??0} seek={seek}/>:modal==='stops'?<GardenStops here={here} study={study}/>:modal==='pollinators'?<div className="tour-birds">
        <span className="eyebrow"><Flower2/>Garden photographs</span>
        <h2>Pollinators</h2>
        <p>Each visitor is shown with the flower in its photograph. Locations are approximate.</p>
        <small>Butterflies</small>
        <VisitorList animals={butterflies} jump={jumpTo}/>
        <small>Bees</small>
        <VisitorList animals={bees} jump={jumpTo}/>
        <div><a className="inline-link" href="#pollinators">Pollinator guide <ChevronRight/></a></div>
      </div>:modal==='birds'?<div className="tour-birds">
        <span className="eyebrow"><Bird/>BirdWeather</span>
        <h2>Garden birds</h2>
        <p>Follow the cranes through the Meadow or stop by the feeders. Walk closer to hear recordings from the garden.</p>
        <small>Station detections · {range}</small>
        {birds.map(b=><button key={b.code} onClick={()=>jumpTo(b)}>
          {b.hasPhoto?<img src={photo('yard-'+b.code)} alt=""/>:<Bird style={{color:b.ink,backgroundColor:b.wash}}/>}
          <span>{b.name}<small>{b.place}{b.hasPhoto&&<> · <PhotoDate id={'yard-'+b.code}/></>}</small></span>
          <span>{count(b.count)}</span><ChevronRight/>
        </button>)}
        <div><a className="inline-link" href="#birds">Bird guide <ChevronRight/></a></div>
      </div>:modal==='help'?<div className="tour-help">
        <span className="eyebrow">Middle Grounds</span><h2>Walking with Figment</h2>
        <p>Follow Figment from the front door around the garden in about {Math.round(duration/60)} minutes. Pause with Space, change the pace or choose All stops to jump to a close-up. Tap a name for photographs and field notes. Choose Free walk, press Escape or use a movement key to take over where Figment is standing.</p>
        <p>Drag the paw to walk and turn. Tap Run to change pace. Drag to look around. Pinch, scroll or use + and − to zoom.</p>
        <p>Use the arrow keys or WASD to move. Hold Shift to run. Press E or tap a nearby record to see it in the walk.</p>
        <p>Choose Figment or press F to see her up close. Tap the harness swatch to change between her two vests. Start walking or press Escape to return.</p>
        <p>Choose an area at the top to jump there. Tap the small map to explore the garden map.</p>
        <p>Open Close-ups for plants and garden features. Drag to turn the view. Choose Photo to keep the garden photograph in sight while you rotate.</p>
        <p>Choose Birds or Pollinators for a close-up. Drag to look around an animal. Tap its name to see the guide.</p>
        <p>These bird calls were recorded in the garden with BirdWeather. Walk closer to hear each bird, or tap Listen in a close-up. Use the speaker to mute or enable calls.</p>
        <small>This model follows the garden map, photographs and two filmed walks. Planting groups, sizes and positions are approximate.</small>
      </div>:'code' in modal?<AnimalStop animal={modal} close={()=>open(null)}/>:<Detail context="tour" item={modal}
        close={walk?()=>open(null):undefined}
        look={!walk&&closeupIds.has(modal.id)&&!framed&&modal===nearby?()=>study(modal):undefined}/>}
    </Modal>}
  </main>
}


function GuidedTray({state,press,inspect,scrub}:{state:WalkState,scrub:(time:number)=>void,press:(key:'pause'|'pace'|'next'|'back'|'exit')=>void,inspect:(item:Item|Animal)=>void}){
  const {index,showing,hold,pace,complete,time}=state
  const slider=useRef<HTMLInputElement>(null)
  const dragging=useRef(false)
  useEffect(()=>{
    if(slider.current&&!dragging.current)slider.current.value=String(time)
  },[time])
  const {id,item,animal,thumb,image}=stops[index]??{}
  const caption=complete?'Back at the front door':!id?'Returning to the front door':item?.name??animal?.name
  const label=complete?'Replay guided walk':hold?'Resume guided walk':'Pause guided walk'
  const body=<>{thumb?<img src={thumb} alt=""/>:animal?<Bird/>:<PawPrint/>}
    <span><small>{complete?'Walk complete':(hold?'Paused':showing||!id?'Guided walk':'Up next')+' · '+Math.min(index+1,stops.length)+' of '+stops.length}</small>
    <strong>{caption}</strong>
    {image&&<small className="stop-date"><PhotoStamp id={image} stage={!!item||!!(animal&&'kind' in animal)}/></small>}</span>{(item||animal)&&<ChevronRight/>}</>
  return <section className="guided-tray" aria-label="Guided walk">
    <div className="guided-stop" aria-live="polite" aria-atomic="true">
      {item||animal?<button onClick={()=>inspect((item??animal)!)}>{body}</button>:<div>{body}</div>}
    </div>
    <div className="guided-controls">
      <button disabled={index===0} onClick={()=>press('back')} aria-label="Previous stop" title="Previous stop"><SkipBack/></button>
      <button className="play-walk" onClick={()=>press('pause')} aria-label={label} title={label}>{complete?<RotateCcw/>:hold?<Play fill="currentColor"/>:<Pause fill="currentColor"/>}</button>
      <button disabled={index+Number(showing)>=stops.length} onClick={()=>press('next')} aria-label="Next stop" title="Next stop"><SkipForward/></button>
      <button onClick={()=>press('pace')} aria-label={'Walking speed, '+pace+' times'} title="Change walking speed">{pace}×</button>
      <button className="manual" onClick={()=>press('exit')}><PawPrint/>Free walk</button>
    </div>
    <label className="walk-clock">
      <span>{clockText(time)}</span>
      <input type="range" min="0" max={duration} step="any" aria-label="Guided walk time"
        aria-valuetext={clockText(time)+' of '+clockText(duration)} ref={slider} defaultValue={time}
        style={{backgroundImage:'linear-gradient(to right,var(--green) '+(time/duration*100)+'%,#d4dccf 0)'}}
        onPointerDown={e=>{dragging.current=true;e.currentTarget.setPointerCapture(e.pointerId)}}
        onLostPointerCapture={e=>{dragging.current=false;scrub(e.currentTarget.valueAsNumber)}}
        onChange={e=>scrub(e.target.valueAsNumber)}/>
      <span>{clockText(duration)}</span>
    </label>
  </section>
}

function VisitorList({animals,jump}:{animals:Animal[],jump:(a:Animal)=>void}){
  return animals.map(a=><button key={a.code} onClick={()=>jump(a)}>
    <img src={photo('yard-'+a.code)} alt="" width="42" height="42"/>
    <span>{a.name}<small>{a.place} · <PhotoDate id={'yard-'+a.code}/></small></span><ChevronRight/>
  </button>)
}



function Compare({id,name,likely}:{id:string,name:string,likely:boolean}){
  const [open,show]=useState(false)
  return <button className={'tour-btn pin-photo'+(open?' visible':'')} aria-pressed={open}
      aria-label={(open?'Hide':'Show')+(likely?' possible match for ':' garden photo of ')+name+' · '+photoDate(id)} onClick={()=>show(!open)}>
    {open?<><img src={photo(id)} alt={likely?'Possible '+name:name}/><small>{likely&&'Possible match · '}<PhotoDate id={id}/></small><span><X/></span></>:<><PhotoIcon/>Photo</>}
  </button>
}

function GardenStops({here,study}:{here:Zone,study:(item:Item)=>void}){
  const [area,choose]=useState('')
  const stops=items.filter(p=>closeupIds.has(p.id)&&(!area||p.zone===area))
  const ordered=[here,...tourOrder.filter(a=>a.id!==here.id)]
  return <div className="tour-birds garden-stops">
    <span className="eyebrow"><Box/>In the garden</span>
    <h2>Close-ups</h2>
    <p>Turn a flower or look behind a garden ornament. Choose Photo to compare the model with the garden. Dates show when each photo was taken.</p>
    <select aria-label="Filter close-ups by area" value={area} onChange={e=>choose(e.target.value)}>
      <option value="">All areas · {closeupIds.size} close-ups</option>
      {ordered.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
    </select>
    {ordered.map(({id})=>{
      const group=stops.filter(p=>p.zone===id)
      if(!group.length)return null
      return <section key={id}>
        <h3>{areaName(id)}{id===here.id&&<small>You’re here</small>}</h3>
        <div>{group.map(item=><button key={item.id} onClick={()=>study(item)}>
          <img loading="lazy" src={imageFor(item)} alt=""/><span>{item.name}<small><PhotoStamp id={primaryPhoto(item)}/></small></span>
        </button>)}</div>
      </section>
    })}
    <div><a className="inline-link" href="#plants">Plant guide <ChevronRight/></a></div>
  </div>
}
