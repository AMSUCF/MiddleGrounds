import {seasonalPlants,seasonalFeatures} from './album'
import {closePlants,closeFeatures,details} from './closeups'
import plan from './garden.json'
import front from './front-walk.json'
import loop from './garden-loop.json'

export const {groups, plants, places} = plan
export {front, loop, plan}
export const areas = [...front.areas, ...loop.areas]
export type Zone = typeof areas[number]
export const zone = (id: string) => areas.find(a => a.id === id)
export const areaName = (id: string) => zone(id)?.name ?? 'House & pool'
export const tourOrder = ['H','L','W','F','J','M','T'].map(id => zone(id)!)
export const covers: Record<string,string> = {J:'heron',M:'beds',T:'terrace',H:'habitat',L:'lakeside',W:'woodland',F:'food-forest'}
export const photo = (id: string) => './field/' + id + '.webp'
export const stamp = (secs?: number) => secs===undefined?'Photo':Math.floor(secs/60) + ':' + String(Math.floor(secs%60)).padStart(2,'0')
export const statusName: Record<string,string> = {Seen:'Identified',Likely:'Likely ID',Open:'ID open'}
type Marker = {id:string, photo?:string, zone:string, name:string, x:number, y:number, time?:number, note:string, walk:string}
export type Specimen = Marker & {latin:string, status:string, native?:boolean, plan?:string, source?:string}
export type Feature = Marker
const sourced = <T extends {time:number},>(rows:T[], walk:string) => rows.map(row => ({...row,walk})).sort((a,b)=>a.time-b.time)
export const records: Specimen[] = [...sourced(front.plants,'Front walk'), ...sourced(loop.plants,'Garden loop'),...closePlants,...seasonalPlants]
export const features: Feature[] = [...sourced(front.features,'Front walk'), ...sourced(loop.features,'Garden loop'),...closeFeatures,...seasonalFeatures]
export type Item = Feature | Specimen
export const items: Item[] = [...records,...features]
export const isPlant = (item:Item): item is Specimen => 'latin' in item
export const imageFor = (item:Item) => photo(details[item.id] ?? item.photo ?? item.id)
export const findItem = (id:string) => items.find(m => m.id===id)
export const findPlant = (code:string) => plants.find(p => p.code===code)
export const related = (code:string) => groups.filter(g => g.code===code)
export const planAreas = (code:string) => [...new Set(related(code).map(g=>g.zone))]
export type Point = {x:number, y:number}
export function matches(query:string, ...terms:(string | undefined)[]) {
  return terms.join(' ').toLowerCase().includes(query.trim().toLowerCase())
}
export const mapPath = (id:string, pin='') => '#map/'+id+(pin?'/'+pin:'')
export const planPath = (code:string) => '#plants/plan/'+encodeURIComponent(code)
export const tourPath = (id:string, pin='') => '#tour/'+id+(pin?'/'+pin:'')
export const meters = .3048/plan.crs.unitsPerFoot
