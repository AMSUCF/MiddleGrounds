import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,AudioLines,ChevronLeft,ChevronRight,PawPrint,Radio,Camera,Maximize2,Flower2} from 'lucide-react'
import {areaName,photo} from '../model'
import {photographed,bees,butterflies,isButterfly,photoFrames,photoGuide,taken,type Animal} from '../wildlife/records'
import {Modal} from '../modal'
import {birds,count,months,range,stationURL,type Species} from './records'
import {recent} from './recent'
import {recording} from './calls'
import {Viewer} from './viewer'
import './guide.css'

function Recording({bird,player}:{bird:Species,player:React.RefObject<HTMLAudioElement|null>}){
  const {date,src}=recording(bird)
  const [error,fail]=useState(false)
  useEffect(()=>{
    const clip=player.current!
    const pause=()=>{if(document.hidden)clip.pause()}
    document.addEventListener('visibilitychange',pause)
    return ()=>{clip.pause();document.removeEventListener('visibilitychange',pause)}
  },[player])
  return <div className="station-recording">
    <div><AudioLines/><strong>Station recording</strong><small>{date}</small></div>
    <audio ref={player} aria-label={bird.name+' at Middle Grounds'} controls preload="none"
      src={src} onError={()=>fail(true)}/>
    {error&&<small role="status">This recording couldn’t play. <a href={src}>Open the audio file</a></small>}
  </div>
}

function Chart({bird}:{bird:Species}){
  const peak=Math.max(...bird.monthly)
  const [index,select]=useState(bird.monthly.indexOf(peak))
  return <section className="bird-chart" aria-label={bird.name+' historical sound detections'}>
    <div><strong>Monthly history</strong>
      <span aria-live="polite">{months[index].label} · {months[index].missing?'No station data':count(bird.monthly[index])}</span>
    </div>
    <div className="month-bars">
      {months.map(({label,missing},i)=>{
        const value=missing?'No station data':count(bird.monthly[i])+' detections'
        return <button key={label} aria-pressed={index===i} aria-label={label+', '+value}
          onFocus={()=>select(i)} onClick={()=>select(i)} onPointerEnter={()=>select(i)}>
          <span className={missing?'gap-month':''} style={{height:missing?'100%':(bird.monthly[i]/peak)*100+'%'}}/>
        </button>
      })}
    </div>
    <div className="month-axis">{months.map(({label},i)=><span key={i}>{label[0]}</span>)}</div>
    <div className="month-years">{months.map(({label},i)=>i===0||label.startsWith('Jan')?
      <span key={label} style={{flex:months.filter(m=>m.label.endsWith(label.slice(-4))).length}}>{label.slice(-4)}</span>:null)}</div>
    <small>{range}. Stripes mark months without station data.</small>
  </section>
}

function BirdTabs({photos=false}:{photos?:boolean}){
  return <nav aria-label="Bird guides" className="photo-tabs">
    <a aria-current={!photos?'page':undefined} href="#birds"><AudioLines/>Station birds</a>
    <a aria-current={photos?'page':undefined} href={photoGuide(photographed[0])}><Camera/>Yard photos</a>
  </nav>
}

function PhotoGuide({animal,list,insects}:{animal:Animal,list:Animal[],insects:boolean}){
  const player=useRef<HTMLAudioElement>(null)
  const [enlarge,zoom]=useState(false)
  const [chosen,select]=useState('')
  const index=list.indexOf(animal)
  const frames=photoFrames(animal)
  const frame=Math.max(0,frames.findIndex(([id])=>id===chosen))
  const [image,caption,alt]=frames[frame]
  const previous=list[(index+list.length-1)%list.length],next=list[(index+1)%list.length]
  const section=insects?'pollinator':'bird'
  return <article className="wrap bird-guide">
    <header>
      <div><span className="eyebrow">{insects?<Flower2/>:<Camera/>}Garden photographs</span>
        <h1>{insects?'Garden pollinators':'Birds of Middle Grounds'}</h1></div>
      {insects?<nav className="photo-tabs" aria-label="Pollinator groups">
        <a href={photoGuide(butterflies[0])} aria-current={isButterfly(animal)?'page':undefined}>Butterflies</a>
        <a href={photoGuide(bees[0])} aria-current={!isButterfly(animal)?'page':undefined}>Bees</a>
      </nav>:<BirdTabs photos/>}
    </header>
    <div className={'bird-layout photo-layout'+(isButterfly(animal)?' wing-layout':'')}>
      <section className="portrait">
        <div className="portrait-title">
          <div aria-live="polite"><h2>{animal.name}</h2><i>{animal.scientific}</i></div>
          <a className="circle" href={photoGuide(previous)} aria-label={'Previous '+section}><ChevronLeft/></a>
          <a className="circle" href={photoGuide(next)} aria-label={'Next '+section}><ChevronRight/></a>
        </div>
        <Viewer bird={animal} player={player} frame={image}/>
      </section>
      <section className="bird-list reference-photo">
        <div><h2>In the garden</h2><small>{caption}</small></div>
        <button className={'original '+(animal.code==='sandhill'?'crane':isButterfly(animal)||frames.length>1||animal.code==='pigeon'?'full-frame':'')} aria-label={'Enlarge photo of '+animal.name} onClick={()=>zoom(true)}>
          <img src={photo('yard-'+image)} alt={alt}/><span><Maximize2/></span>
        </button>
        {frames.length>1&&<div className="frame-picker">{frames.map(([id,,description],i)=>
          <button key={id} aria-pressed={i===frame} aria-label={description} title={description} onClick={()=>select(id)}>
            <img src={photo('yard-'+id)} alt=""/>
          </button>)}</div>}
      </section>
      <div className="sighting">
        <p>{animal.fieldMark} {'count' in animal&&<a className="field-guide" href={animal.guide}>Hear the station recording <AudioLines/></a>}</p>
        <div className="bird-jump">
          <a className="btn" href={animal.tour}><PawPrint/>Find with Figment</a>
          <small>{areaName(animal.area)} · {animal.place}<br/>{animal.code==='sandhill'?'Occasional visitors · Illustrative route':'Illustrative location in the tour'}</small>
        </div>
      </div>
    </div>
    <section className="sightings">
      <h2>{insects?isButterfly(animal)?'Butterflies':'Bees':'Photographed in the yard'}</h2>
      <p>{insects?isButterfly(animal)?'Open or fold the wings to compare markings. Select a second photograph where available for a different angle or another visit.':'Four bees, three visits. The models show each visitor with the flowers in the photographs.':'These portraits follow the garden photos. The station guide covers the seven species confirmed by the owner.'}</p>
      <div className={insects?'visits':''}>{list.map(a=>
        <a href={photoGuide(a)} key={a.code} aria-current={a===animal?'page':undefined} onClick={()=>window.scrollTo(0,0)}>
          <img src={photo('yard-'+a.code)} alt=""/><span>{a.name}<small>{taken(a)}</small></span>
        </a>)}</div>
    </section>
    {enlarge&&<Modal label={alt} close={()=>zoom(false)} film>
      <img className="reference-large" src={photo('yard-'+image)} alt={alt}/>
    </Modal>}
  </article>
}

export default function Birds({selected,insects}:{selected:string,insects:boolean}){
  const list=insects?bees.some(a=>a.code===selected)?bees:butterflies:photographed
  const animal=insects?(list.find(a=>a.code===selected)??list[0]):list.find(a=>photoGuide(a)==='#birds/'+selected)
  if(animal)return <PhotoGuide animal={animal} insects={insects} list={list}/>
  return <Station selected={selected}/>
}

function Station({selected}:{selected:string}){
  const bird=birds.find(b=>b.code===selected)??birds[0]
  const player=useRef<HTMLAudioElement>(null)
  const [day,setDay]=useState<Awaited<ReturnType<typeof recent>>>()
  const [period,choose]=useState<'history'|'loading'|'day'|'error'>('history')
  const current=period==='day'?day:undefined
  const ranking=current?.ranked??birds
  const index=ranking.findIndex(b=>b.code===bird.code)
  async function lastDay(){
    if(day&&Date.now()-day.at<60000){choose('day');return}
    choose('loading')
    try{
      setDay(await recent())
      choose('day')
    }catch{
      choose('error')
    }
  }
  return <article className="wrap bird-guide">
    <header>
      <div><span className="eyebrow"><AudioLines/>BirdWeather · Station 14976</span>
        <h1>Birds of Middle Grounds</h1></div>
      <BirdTabs/>
    </header>
    <div className="bird-layout">
      <section className="portrait">
        <div className="portrait-title">
          <div aria-live="polite"><h2>{bird.name}</h2><i>{bird.scientific}</i></div>
          <a className="circle" href={ranking[(index+birds.length-1)%birds.length].guide} aria-label="Previous bird"><ChevronLeft/></a>
          <a className="circle" href={ranking[(index+1)%birds.length].guide} aria-label="Next bird"><ChevronRight/></a>
        </div>
        <Viewer bird={bird} player={player}/>
        {photographed.includes(bird)&&<a href={photoGuide(bird)} className="inline-link photo-link"><Camera/>Compare with our yard photo <ArrowUpRight/></a>}
        <Recording key={bird.code} bird={bird} player={player}/>
        <p>{bird.fieldMark} <a className="field-guide" href={bird.reference} target="_blank" rel="noreferrer">Cornell Lab <ArrowUpRight/></a></p>
        <div className="bird-jump">
          <a className="btn" href={bird.tour}><PawPrint/>Find with Figment</a>
          <small>{areaName(bird.area)} · {bird.place}<br/>Illustrative perch in the 3D tour</small>
        </div>
      </section>
      <section className="bird-list">
        <h2>Most often heard</h2>
        <p>The garden’s owner confirmed all seven species. BirdWeather counts sound detections, so one bird can be counted many times.</p>
        <div className="bird-period">
          <button aria-pressed={!current} disabled={period==='loading'} onClick={()=>choose('history')}>Station history</button>
          <button aria-pressed={!!current} disabled={period==='loading'} onClick={lastDay}><Radio/>Last 24 hours</button>
        </div>
        <small role="status">{period==='loading'?'Checking BirdWeather…':
          period==='error'?'BirdWeather is unavailable. Showing the saved history.':
          current?current.empty?'No station data for the last 24 hours.':
          'Among these seven · '+new Date(current.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short',timeZone:'America/New_York'}):
          'Sound detections · '+range}</small>
        <div className="station-list">
          {ranking.map((b,i)=><a href={b.guide} key={b.code} aria-current={bird===b?'true':undefined}
            onClick={()=>{if(matchMedia('(max-width: 800px)').matches)window.scrollTo(0,0)}}>
            <span style={{background:b.wash,color:b.ink}}>{i+1}</span>
            {b.name}<strong>{current?.empty?'—':count(b.count)}</strong>
          </a>)}
        </div>
        <Chart key={bird.code} bird={bird}/>
        <a href={stationURL} className="inline-link" target="_blank" rel="noreferrer">Open BirdWeather <ArrowUpRight/></a>
      </section>
    </div>
  </article>
}
