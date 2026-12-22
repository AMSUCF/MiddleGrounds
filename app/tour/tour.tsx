import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {ArrowLeft,Bird,Flower2,Binoculars,ChevronDown,ChevronRight,CircleHelp,Map as MapIcon,MapPin,Navigation2,PawPrint,RotateCcw,Volume2,VolumeX,AudioLines} from 'lucide-react'
import {photo,findItem,imageFor,isPlant,mapPath,stamp,tourOrder,tourPath,type Item,type Zone} from '../model'
import {birds,count,range,stationURL,type Species} from '../birds/records'
import {photoBirds,wildlife,butterflies,bees,taken,type Animal} from '../wildlife/records'
import {Detail} from '../guide'
import {Modal} from '../modal'
import {tourAudio,type SoundMode,type TourAudio} from './sound'
import {start,type Input} from './walk'
import './tour.css'

export default function Tour({area,target}:{area:Zone,target:string}){
  const canvas=useRef<HTMLCanvasElement>(null),radar=useRef<HTMLDivElement>(null)
  const bird=wildlife.find(b=>b.tour===tourPath(area.id,target))
  const [watching,watch]=useState(bird)
  const audio=useRef<TourAudio|null>(null)
  const [mode,report]=useState<SoundMode>('ready')
  const [playing,singing]=useState<Species>()
  const [perch,locateBird]=useState<Animal>()
  const input=useRef<Input>({go:0,turn:0,run:false,paused:false,visit:{area,target:findItem(target),bird}})
  const [modal,open]=useState<Item|'help'|'birds'|'pollinators'|null>(null)
  const [reset,restart]=useState(0)
  const [error,fail]=useState(false)
  const [here,locate]=useState(area)
  const [nearby,setNearby]=useState(findItem(target))
  const [run,setRun]=useState(false)
  useEffect(()=>{
    input.current.paused=!!modal
    if(modal)audio.current?.stop()
  },[modal])
  useEffect(()=>{
    input.current.visit={area,target:findItem(target),bird}
  },[area,target,bird,reset])
  useEffect(()=>{
    if(error)return
    let focus:Item|undefined
    const calls=tourAudio(report,singing)
    audio.current=calls
    const cleanup=start(canvas.current!,radar.current!,input.current,calls,(zone,near,close,view)=>{
      locate(zone);focus=view?undefined:near;setNearby(near);locateBird(close);watch(view)
    },()=>{if(focus)open(focus)},()=>fail(true))
    return ()=>{calls.dispose();audio.current=null;cleanup?.()}
  },[error])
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
    <button className="inline-link" onClick={()=>fail(false)}>Try again</button></div>
  </div></main>
  return <main className="tour">
    <canvas ref={canvas} onPointerUp={()=>audio.current?.enable()} tabIndex={0} aria-label="3D garden tour with Figment. Walk with W and S, turn with A and D. Shift to run. E to inspect."/>
    <div className="tour-head">
      <a href="#home" className="tour-btn" aria-label="Leave tour"><ArrowLeft/><span>Middle Grounds</span></a>
      <label className="area-select"><MapPin/>{here.name}<ChevronDown/>
        <select aria-label="Jump to a garden area" value={here.id} onChange={e=>{
          audio.current?.enable()
          const path=tourPath(e.target.value)
          if(location.hash===path)restart(i=>i+1)
          else location.hash=path
          e.target.blur()
        }}>{tourOrder.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
      </label>
      <div>
        <button className="tour-btn" onClick={()=>restart(i=>i+1)} aria-label="Return to starting point" title="Return to starting point"><RotateCcw/></button>
        <button className="tour-btn" onClick={()=>open('help')} aria-label="Tour controls"><CircleHelp/></button>
      </div>
    </div>
    <div className="bird-tools">
      <button className="tour-btn" onClick={()=>open('birds')}><Bird/>Birds</button>
      <button className="tour-btn insects" onClick={()=>open('pollinators')}><Flower2/>Pollinators</button>
      <button className="tour-btn sound-switch" aria-label="Bird calls" aria-pressed={mode==='on'}
        title={mode==='on'?'Mute bird calls':'Enable nearby bird calls'} onClick={()=>audio.current?.toggle()}>
        {mode==='on'?<Volume2/>:<VolumeX/>}
        {mode==='on'?'Sound on':mode==='error'?'Retry audio':mode==='muted'?'Muted':'Enable sound'}
      </button>
      {perch&&!watching&&<button className="tour-btn" onClick={()=>jumpTo(perch)}>{playing===perch?<AudioLines/>:<Binoculars/>}{perch.name}</button>}
    </div>
    {mode==='error'&&<span className="sound-error" role="status">Recording unavailable. Tap Retry audio to try again.</span>}
    <a className="radar" href={mapPath(here.id)} aria-label="Open garden map" title="Open garden map">
      <div ref={radar}><img src="./base.webp" alt=""/><img src="./current.webp" alt=""/></div>
      <Navigation2 fill="currentColor"/>
    </a>
    {watching?<div className="bird-watch">
      <a href={watching.guide}><small>{'count' in watching?'BirdWeather history · '+count(watching.count)+' detections':taken(watching)}</small>
        <strong>{watching.name} <ChevronRight/></strong><small>{watching.place} · {watching.code==='sandhill'?'Wandering trio':'Illustrative location'}</small></a>
      <div className="call-actions">
        {'count' in watching&&<button className="tour-btn hear" onClick={()=>audio.current?.replay()} aria-label={'Play '+watching.name+' recording'}>
          <AudioLines/>{playing===watching?'Replay':'Listen'}
        </button>}
        <button className="tour-btn" onClick={()=>{audio.current?.enable();input.current.leaveBird=true}}><PawPrint/>Walk with Figment</button>
      </div>
    </div>:nearby&&<button className="nearby" onClick={()=>open(nearby)}>
      <img src={imageFor(nearby)} alt=""/><span><small>{isPlant(nearby)?'Plant':'Feature'} nearby · {nearby.time===undefined?nearby.walk:stamp(nearby.time)}</small>{nearby.name}</span>
      <ChevronRight/>
    </button>}
    {!watching&&<><div className="instructions"><span><kbd>W</kbd><kbd>S</kbd> Walk</span><span><kbd>A</kbd><kbd>D</kbd> Turn</span>
      <span><kbd>Shift</kbd> Run with Figment</span><span><kbd>E</kbd> Inspect</span></div>
    <button aria-pressed={run} className="run tour-btn" onClick={()=>{audio.current?.enable();input.current.run=!run;setRun(!run)}}><PawPrint/>{run?'Running':'Run'}</button>
    <button className="stick" aria-label="Drag to walk and turn as Figment" onPointerDown={e=>{audio.current?.enable();e.currentTarget.setPointerCapture(e.pointerId);steer(e)}}
      onPointerMove={steer} onPointerUp={()=>audio.current?.enable()} onLostPointerCapture={e=>{
        input.current.turn=input.current.go=0;e.currentTarget.firstElementChild!.removeAttribute('style')
      }}><span><PawPrint/></span></button>
    </>}
    {modal&&<Modal label={modal==='help'?'Tour controls':modal==='birds'?'Birds of Middle Grounds':modal==='pollinators'?'Garden pollinators':modal.name} close={()=>open(null)}>
      {modal==='pollinators'?<div className="tour-birds">
        <span className="eyebrow"><Flower2/>Garden photographs</span>
        <h2>Pollinators</h2>
        <p>Each visitor is shown with the flower in its photograph. Locations are approximate.</p>
        <small>Butterflies</small>
        <VisitorList animals={butterflies} jump={jumpTo}/>
        <small>Bees</small>
        <VisitorList animals={bees} jump={jumpTo}/>
        <div><a className="inline-link" href="#pollinators">Pollinator guide <ChevronRight/></a></div>
      </div>:modal==='birds'?<div className="tour-birds">
        <span className="eyebrow"><Bird/>BirdWeather · 14976</span>
        <h2>Garden birds</h2>
        <p>Follow the cranes by the copper beds or visit the feeders. The seven station birds also have recordings you can hear as Figment approaches.</p>
        <small>From the yard photos</small>
        <VisitorList animals={photoBirds} jump={jumpTo}/>
        <small>Station detections · {range}</small>
        {birds.map(b=><button key={b.code} onClick={()=>jumpTo(b)}>
          <Bird style={{color:b.ink,backgroundColor:b.wash}}/>
          <span>{b.name}<small>{b.place}</small></span>
          <span>{count(b.count)}</span><ChevronRight/>
        </button>)}
        <div><a className="inline-link" href="#birds">Bird guide <ChevronRight/></a>
          <a href={stationURL} rel="noreferrer" target="_blank">Station 14976 ↗</a></div>
      </div>:modal==='help'?<div className="tour-help">
        <span className="eyebrow">Middle Grounds</span><h2>Walking with Figment</h2>
        <p>Drag the paw to walk and turn. Tap Run to change pace. Drag the view to look around Figment and scroll to zoom.</p>
        <p>Use the arrow keys or WASD to move. Hold Shift to run. Press E or tap a nearby record to see it in the walk.</p>
        <p>Choose an area at the top to jump there. Tap the small map to explore the full plan.</p>
        <p>Choose Birds or Pollinators for a close-up. Tap a name to see the guide and walk to return to Figment.</p>
        <p>Bird calls come from BirdWeather station 14976. Walk closer to hear each bird, or tap Listen in a close-up. Use the speaker to mute or enable calls.</p>
        <small>This model follows the garden map, photographs and two filmed walks. Planting groups, sizes and positions are approximate.</small>
      </div>:<Detail context="tour" item={modal}/>}
    </Modal>}
  </main>
}


function VisitorList({animals,jump}:{animals:Animal[],jump:(a:Animal)=>void}){
  return animals.map(a=><button key={a.code} onClick={()=>jump(a)}>
    <img src={photo('yard-'+a.code)} alt="" width="42" height="42"/>
    <span>{a.name}<small>{a.place}</small></span><ChevronRight/>
  </button>)
}
