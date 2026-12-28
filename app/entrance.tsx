import {PhotoDate} from './photo-date'
import {PawPrint} from 'lucide-react'
import {photo,covers,type Zone} from './model'

// Covers module loading as well as the first WebGL render. Do not show
// a percentage when offline caches and GPU compilation times vary.
export function Entrance({area,ready=false}:{area:Zone,ready?:boolean}){
  return <div className={'entrance'+(ready?' ready':'')} role="status" aria-hidden={ready}>
    <img src={photo(covers[area.id])} alt=""/>
    <div><span className="eyebrow"><PawPrint/>Opening the garden</span><strong>{area.name}</strong><PhotoDate id={covers[area.id]}/></div>
  </div>
}
