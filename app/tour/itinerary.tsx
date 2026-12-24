import {useEffect,useRef,useState} from 'react'
import {Bird,Flower2,ListOrdered,Maximize2,PawPrint,Search} from 'lucide-react'
import {areaName,findItem,imageFor,isPlant,matches,photo} from '../model'
import {recording} from '../birds/calls'
import {photographed,photoFrames,wildlife,type Animal} from '../wildlife/records'
import {PhotoView} from '../modal'
import {animalCode,halts} from './circuit'

export const stops=halts.map(({id},index)=>{
  const animal=wildlife.find(b=>b.code===animalCode(id)),item=findItem(id)
  const hasPhoto=animal&&(!('count' in animal)||photographed.includes(animal))
  return {id,index,animal,item,name:item?.name??animal?.name,
    zone:areaName(item?.zone??animal?.area??''),
    kind:item?isPlant(item)?'Plant':'Garden feature':animal&&'count' in animal?'Bird':'Pollinator',
    thumb:item?imageFor(item):hasPhoto?photo('yard-'+photoFrames(animal)[0][0]):undefined}
})

export function Itinerary({current,seek}:{current:number,seek:(index:number)=>void}){
  const [search,type]=useState('')
  const active=useRef<HTMLButtonElement>(null)
  const results=stops.filter(stop=>matches(search,String(stop.index+1),stop.name,
    stop.zone,stop.kind,stop.animal?.scientific,stop.item&&isPlant(stop.item)?stop.item.latin:undefined))
  useEffect(()=>{
    if(!search)active.current?.scrollIntoView({block:'center',behavior:'instant'})
  },[search])
  return <section className="itinerary">
    <header>
      <span className="eyebrow"><ListOrdered/>Guided walk</span>
      <h2>All stops</h2>
      <p>Follow Figment around the garden in about 12 minutes, or pick a stop to start there.</p>
      <label><Search/><input type="search" placeholder="Search stops" aria-label="Find a stop" value={search} onChange={e=>type(e.target.value)}/>
        <small aria-live="polite">{results.length} {results.length===1?'stop':'stops'}</small>
      </label>
    </header>
    <ol>
      {results.map(({id,index,name,thumb,zone,animal})=><li key={id}>
        <button ref={index===current?active:undefined} aria-current={index===current?'step':undefined} onClick={()=>seek(index)}>
          <span>{index+1}</span>
          {thumb?<img src={thumb} alt="" loading="lazy"/>:<Bird style={{color:animal?.ink,backgroundColor:animal?.wash}}/>}
          <span>{name}<small>{zone}</small></span>
        </button>
      </li>)}
    </ol>
    {!results.length&&<p>No matching stops. <button className="inline-link" onClick={()=>type('')}>Show all</button></p>}
  </section>
}

// Keep the scene in place while visitors inspect a photograph or listen
// to a whole recording. The modal pauses both the route and proximity sound.
export function AnimalStop({animal,close}:{animal:Animal,close:()=>void}){
  const [i,next]=useState(0),[large,enlarge]=useState(false)
  const bird='count' in animal?animal:undefined
  const frames=!bird||photographed.includes(bird)?photoFrames(animal):[]
  const image=frames[i],sound=bird&&recording(bird)
  const tentative=bird?.tentativePhoto
  return <article className={'detail animal-stop'+(!image?' audio-only':'')}>
    {image&&<figure className="record-photo">
      <button className="enlarge-photo" aria-label="Enlarge garden photo" onClick={()=>enlarge(true)}>
        <img src={photo('yard-'+image[0])} alt={tentative?'Possible '+animal.name:image[2]}/><span><Maximize2/></span>
      </button>
      {frames.length>1&&<button className="switch-photo" onClick={()=>next((i+1)%frames.length)}>Next photo · {i+1} of {frames.length}</button>}
      {large&&<PhotoView src={photo('yard-'+image[0])} alt={tentative?'Possible '+animal.name:image[2]} close={()=>enlarge(false)}/>}
    </figure>}
    <div>
      <span className="eyebrow">{bird?<Bird/>:<Flower2/>}{areaName(animal.area)}</span>
      <h2>{animal.name}</h2>
      <i>{animal.scientific}</i>
      <p>{animal.fieldMark}</p>
      {image&&<small>{tentative?'Possible photo match · ':''}{image[1]}</small>}
      {sound&&<section>
        <small>BirdWeather 14976 · {sound.date}{bird.count<=2?' · Possible call':''}</small>
        <audio controls preload="metadata" aria-label={animal.name+' station recording'} src={sound.src}/>
      </section>}
      <div className="actions">
        <button className="btn" onClick={close}><PawPrint/>Back to walk</button>
        <a className="inline-link" href={animal.guide}>{bird?'Bird':'Pollinator'} guide</a>
      </div>
    </div>
  </article>
}
