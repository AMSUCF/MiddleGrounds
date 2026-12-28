import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,AudioLines,ChevronLeft,ChevronRight,PawPrint,Bird,ChevronDown,Maximize2,Flower2} from 'lucide-react'
import {areaName,inGuide,photo} from '../model'
import {guidePath,visits} from '../closeups'
import {bees,butterflies,isButterfly,photoFrames,type Animal,type Visitor} from '../wildlife/records'
import {PhotoView} from '../modal'
import {Observation,PhotoDate} from '../photo-date'
import {photoDate} from '../photos'
import {TaxonReference} from '../taxon-reference'
import {birds,count,months,range,type Species} from './records'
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
    <div><AudioLines/><strong>Garden recording</strong><small>{date}</small></div>
    <audio ref={player} aria-label={bird.name+' at Middle Grounds'} controls preload="metadata"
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


function Reference({animal,select,frame}:{animal:Animal,select:(id:string)=>void,frame:number}){
  const [enlarge,zoom]=useState(false)
  const frames=photoFrames(animal)
  const [image,alt]=frames[frame]
  const id='yard-'+image
  const likely='count' in animal&&animal.tentativePhoto
  return <>
    <section className="bird-list reference-photo">
    <div><h2>{likely?'Possible match':'In the garden'}</h2><small aria-live="polite"><PhotoDate id={id} long/></small></div>
    <button className={'original '+(animal.code==='sandhill'?'crane':isButterfly(animal)||frames.length>1||animal.code==='pigeon'?'full-frame':'')} aria-label={'Enlarge '+(likely?'possible ':'')+animal.name+' photo'} onClick={()=>zoom(true)}>
      <img src={photo('yard-'+image)} alt={likely?'Possible '+alt:alt}/><span><Maximize2/></span>
    </button>
    {frames.length>1&&<div className="frame-picker">{frames.map(([id,description],i)=>
      <button key={id} aria-pressed={i===frame} aria-label={description+' · '+photoDate('yard-'+id)} title={description+' · '+photoDate('yard-'+id)} onClick={()=>select(id)}>
      <img src={photo('yard-'+id)} alt=""/>
      </button>)}</div>}
    </section>

    {enlarge&&<PhotoView id={id} alt={likely?'Possible '+alt:alt} close={()=>zoom(false)}/>}
  </>
}
function Title({animal,previous,next}:{animal:Animal,previous:Animal,next:Animal}){
  const section='count' in animal?'bird':'pollinator'
  return <div className="portrait-title">
    <div aria-live="polite"><h2>{animal.name}</h2><i>{animal.scientific}</i></div>
    <a className="circle" href={previous.guide} aria-label={'Previous '+section}><ChevronLeft/></a>
    <a className="circle" href={next.guide} aria-label={'Next '+section}><ChevronRight/></a>
  </div>
}
function Find({animal}:{animal:Animal}){
  return <div className="bird-jump">
    <a className="btn" href={animal.tour}><PawPrint/>Find with Figment</a>
    <small>{areaName(animal.area)} · {animal.place}<br/>{animal.code==='sandhill'?'Occasional visitors · Illustrative route':'Approximate location in the tour'}</small>
  </div>
}

function VisitLink({frame}:{frame:string}){
  const visit=visits.find(v=>v.id==='yard-'+frame)
  const item=visit&&inGuide(visit.record)
  if(!visit||!item)return null
  return <a className="visit-link" href={guidePath(item,visit.id)}>{item.name}
    {'latin' in item&&item.status==='Likely'?' · Likely ID':''} <ArrowUpRight/></a>
}

function Pollinators({animal,list,chosen}:{animal:Visitor,list:Visitor[],chosen:string}){
  const player=useRef<HTMLAudioElement>(null)
  const index=list.indexOf(animal)
  const frames=photoFrames(animal)
  const frame=Math.max(0,frames.findIndex(([id])=>id===chosen))
  const wings=isButterfly(animal)
  return <article className="wrap bird-guide">
    <header>
      <h1><Flower2/>Pollinators</h1>
      <nav className="photo-tabs" aria-label="Pollinator groups">
        <a href={butterflies[0].guide} aria-current={wings?'page':undefined}>Butterflies</a>
        <a href={bees[0].guide} aria-current={!wings?'page':undefined}>Bees</a>
      </nav>
    </header>
    <div className={'bird-layout photo-layout'+(wings?' wing-layout':'')}>
      <section className="portrait">
        <Title animal={animal} previous={list[(index+list.length-1)%list.length]} next={list[(index+1)%list.length]}/>
        <Viewer bird={animal} player={player} frame={frames[frame][0]}/>
      </section>
      <Reference animal={animal} select={id=>location.hash=animal.guide+'/'+id} frame={frame}/>
      <div className="sighting"><div>
        <Observation id={'yard-'+frames[frame][0]} source="Garden visit"/>
        <p>{animal.fieldMark}</p>
        <VisitLink frame={frames[frame][0]}/>
        <TaxonReference record={animal.code}/>
      </div><Find animal={animal}/></div>
    </div>
    <section className="sightings">
      <h2>{wings?'Butterflies':'Bees'}</h2>
      <p>{wings?'Open or fold the wings to compare markings. Select another photograph for a different angle or another visit.':'Four bees, three visits. The models show each visitor with the flowers in the photographs.'}</p>
      <div className="visits">{list.map(a=>
        <a href={a.guide} key={a.code} aria-current={a===animal?'page':undefined} onClick={()=>window.scrollTo(0,0)}>
          <img src={photo('yard-'+a.code)} alt=""/><span>{a.name}<small><PhotoDate id={'yard-'+a.code} long/></small></span>
        </a>)}</div>
    </section>
  </article>
}

export default function Birds({selected,insects,chosen}:{selected:string,insects:boolean,chosen:string}){
  if(insects){
    const list=bees.some(a=>a.code===selected)?bees:butterflies
    const animal=list.find(a=>a.code===selected)??list[0]
    return <Pollinators key={animal.code} animal={animal} list={list} chosen={chosen}/>
  }
  const key=selected.replace(/^photos-/,'')
  const bird=birds.find(b=>b.code===key||b.stationCode===key)??birds[0]
  return <Station bird={bird} chosen={chosen}/>
}

function Station({bird,chosen}:{bird:Species,chosen:string}){
  const catalog=useRef<HTMLElement>(null)
  const player=useRef<HTMLAudioElement>(null)
  const frames=photoFrames(bird)
  const frame=Math.max(0,frames.findIndex(([id])=>id===chosen))
  const hasPhoto=bird.hasPhoto
  const sparse=bird.count<3
  const [period,choose]=useState(-1)
  const ranking=period<0?birds:birds.map(b=>({...b,count:b.monthly[period]})).sort((a,b)=>b.count-a.count)
  const index=ranking.findIndex(b=>b.code===bird.code)
  return <article className="wrap bird-guide">
    <header>
      <h1><Bird/>Birds</h1>
      <div className="bird-index">
        <button className="inline-link" onClick={()=>{catalog.current?.focus({preventScroll:true});catalog.current?.scrollIntoView({block:'start'})}}>All {birds.length} birds <ChevronDown/></button>
      </div>
    </header>
    <div className={'bird-layout bird-profile'+(hasPhoto?' photo-layout':'')}>
      <section className="portrait">
        <Title animal={bird} previous={ranking[(index+ranking.length-1)%ranking.length]} next={ranking[(index+1)%ranking.length]}/>
        <Viewer bird={bird} player={player}/>
      </section>
      {hasPhoto&&<Reference key={bird.code} animal={bird} select={id=>location.hash=bird.guide+'/'+id} frame={frame}/>}
      <section className="bird-notes">
        <Recording key={bird.code} bird={bird} player={player}/>
        <p>{bird.fieldMark} <a className="field-guide" href={bird.reference} target="_blank" rel="noreferrer">Cornell Lab <ArrowUpRight/></a></p>
        {sparse&&<p className="rare-note">BirdWeather suggested this species {bird.count===1?'once':'twice'} in the station history. The recording is a tentative sound match.</p>}
        {frames[frame]&&<VisitLink frame={frames[frame][0]}/>}
        <TaxonReference record={bird.stationCode}/>
        <Find animal={bird}/>
      </section>
      <section className="bird-activity">
        <div><strong>{count(bird.count)}</strong> {bird.count===1?'detection':'detections'} at Middle Grounds</div>
        <Chart key={bird.code} bird={bird}/>
      </section>
    </div>
    <section className="bird-list station-catalog" tabIndex={-1} ref={catalog}>
      <div className="bird-catalog-head">
        <h2>Listen to the garden</h2>
        <label className="bird-period">Compare detections
          <select value={period} onChange={e=>choose(Number(e.currentTarget.value))}>
            <option value={-1}>All months</option>
            {months.map(({label,missing},i)=>
              <option key={label} value={i} disabled={missing}>{label}{missing?' · No data':''}</option>
            ).reverse()}
          </select>
        </label>
      </div>
      <p role="status">Sound detections · {period<0?range:months[period].label}</p>
      <div className="station-list">
        {ranking.map(b=><a href={b.guide} key={b.code} aria-current={bird.code===b.code?'page':undefined}
          onClick={()=>window.scrollTo(0,0)}>
          {b.hasPhoto?<img src={photo('yard-'+b.code)} loading="lazy" alt=""/>:<span style={{background:b.wash,color:b.ink}}><Bird/></span>}
          <div>{b.name}<small>{b.place}{b.hasPhoto&&<> · <PhotoDate id={'yard-'+b.code}/></>}</small></div><strong>{count(b.count)}</strong>
        </a>)}
      </div>
      <p>BirdWeather counts sounds, so the same bird can register many times. Each clip comes from this garden. Photographs and recordings may be from different visits.</p>
    </section>
  </article>
}
