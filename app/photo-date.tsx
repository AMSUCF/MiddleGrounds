import {Flower2} from 'lucide-react'
import {photoDate,photoDays,stages,type Stage} from './photos'

export function PhotoDate({id,long=false}:{id:string,long?:boolean}){
  const day=photoDays.get(id)
  return day?<time dateTime={day}>{photoDate(id,long?'long':'short')}</time>:<>Date unknown</>
}

// Short enough to read while the guided walk is moving.
export function PhotoStamp({id,stage=true}:{id:string,stage?:boolean}){
  const label=stage&&stages.get(id)
  return <>{label&&<>{label} · </>}<PhotoDate id={id}/></>
}

const descriptions:Record<Stage,string>={
  'In bloom':'In bloom here on',
  'In bud':'Buds photographed on',
  'Fruit and bud':'Green bananas and a hanging flower bud on',
  'In fruit':'In fruit here on',
  'Seed pods':'Seed pods visible on',
  'Seed heads':'Seed heads visible on',
  'Bracts':'Closed cones of bracts on',
  'Spent flower':'Spent flower head on',
  'Foliage':'Leaves photographed on'
}
const subjects:Record<string,string>={
  'yard-owl-verge':'Pink powderpuffs were open beside the owl on',
  'yard-cranes-beds':'White flowers spilled over the copper rim on',
  'camellia-frog':'The pink camellia was in bloom on',
  'yard-spicebush':'Red pentas were in bloom on',
  'yard-spicebush-side':'Red pentas were in bloom on',
  'yard-bumble':'White ray flowers were open on',
  'yard-banded':'The bee visited pale herb flowers on',
  'yard-pair':'Both bees visited this orange bloom on',
  'yard-monarch':'The monarch shared an orange zinnia with a beetle on',
  'yard-monarch-top':'The monarch spread its wings over an open zinnia on',
  'yard-monarch-pink':'Pink and red zinnias were in bloom on',
  'yard-zebra':'Orange tubular flowers were visible on',
  'yard-gulf':'This magenta zinnia was in bloom on',
  'yard-gulf-yellow':'The butterfly visited this yellow bloom on',
  'yard-tiger':'Red tubular flowers were open on',
  'yard-tiger-side':'The swallowtail visited this yellow bloom on',
  'yard-peacock':'This pink zinnia was in bloom on'
}

export function Observation({id,source}:{id:string,source:string}){
  const stage=stages.get(id)
  if(!stage)return <small className="record-source" aria-live="polite">{source} · <PhotoDate id={id} long/></small>
  return <p className="observation" aria-live="polite">
    {stage==='In bloom'&&<Flower2 aria-hidden="true"/>}
    <span>{subjects[id]??descriptions[stage]} <PhotoDate id={id} long/>.</span>
  </p>
}
