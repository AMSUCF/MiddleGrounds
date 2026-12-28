import {albumPlants,type AlbumPlant} from './album-plants'
import {seasonalPlants,seasonalFeatures} from './album'
import {closePlants,closeFeatures,viewsFor} from './closeups'
import {photoMatcher} from './photos'
import {taxa} from './taxa'
import plan from './garden.json'
import front from './front-walk.json'
import loop from './garden-loop.json'

export {front, loop, plan}
export const areas = [...front.areas, ...loop.areas]
export type Zone = typeof areas[number]
export const zone = (id: string) => areas.find(a => a.id === id)
export const areaName = (id: string) => zone(id)?.name ?? 'House & pool'
export const tourOrder = ['H','L','W','F','J','M','T'].map(id => zone(id)!)
export const covers: Record<string,string> = {J:'heron',M:'beds',T:'terrace',H:'habitat',L:'lakeside',W:'woodland',F:'food-forest'}
export const photo = (id: string) => './field/' + id + '.webp'
export const statusName: Record<string,string> = {Seen:'Identified',Likely:'Likely ID',Open:'ID open'}
type Marker = {id:string, photo?:string, zone:string, name:string, x:number, y:number, time?:number, note:string, walk:string}
export type Specimen = Marker & {latin:string, status:string, native?:boolean, source?:string}
export type Feature = Marker
const sourced = <T extends {time:number},>(rows:T[], walk:string) => rows.map(row => ({...row,walk})).sort((a,b)=>a.time-b.time)
export const records: Specimen[] = [...sourced(front.plants,'Front walk'), ...sourced(loop.plants,'Garden loop'),...closePlants,...seasonalPlants]
export const features: Feature[] = [...sourced(front.features,'Front walk'), ...sourced(loop.features,'Garden loop'),...closeFeatures,...seasonalFeatures]
export type Item = Feature | Specimen
export const items: Item[] = [...records,...features]
export const isPlant = (item:Item): item is Specimen => 'latin' in item
export type GuideItem = Item | AlbumPlant
export const allPlants:(Specimen|AlbumPlant)[] = [...records,...albumPlants]
export const inGuide = (id:string):GuideItem|undefined=>findItem(id)??albumPlants.find(item=>item.id===id)
export const labelFor = (item:GuideItem)=>item.zone===undefined?'Garden album':areaName(item.zone)
export const primaryPhoto = (item:GuideItem) => viewsFor(item)[0].id
export function photoResults<T extends GuideItem>(collection:T[],query='',month=''){
  const matchPhoto=photoMatcher(month,query)
  return collection.flatMap(item=>{
    const latin='latin' in item?item.latin:undefined
    const id=matchPhoto(viewsFor(item),item.name,latin,taxa.get(item.id)?.name,item.note,labelFor(item))
    return id?[{item,id}]:[]
  })
}
export const imageFor = (item:GuideItem) => photo(primaryPhoto(item))
export const findItem = (id:string) => items.find(m => m.id===id)
export type Point = {x:number, y:number}
export function matches(query:string, ...terms:(string | undefined)[]) {
  return terms.join(' ').toLowerCase().includes(query.trim().toLowerCase())
}
export const mapPath = (id:string, pin='') => '#map/'+id+(pin?'/'+pin:'')
export const tourPath = (id:string, pin='') => '#tour/'+id+(pin?'/'+pin:'')
export const meters = .3048/plan.crs.unitsPerFoot


// A frame is attached to the model itself. Keep the guide light by listing
// these IDs here and checking the list against the built scene in models.html.
export const closeupIds=new Set([
  'camellia-frog','gargoyle','canopy-oak','pine','fan','multi','bowl','rock','hoop','pier','boathouse','potting',
  'steps','screen','threshold','dock','seat','dish','stone-cluster','trays','store','arch',
  'heron','figure','stone-post','metal','white-bed','service','racks','nursery','spike','red-pots','sage','ginger','lobed','carambola','beautyberry',
  'tail','pentas','cream-pink','buddha','bath-pepper','lavender-buds','coral-cup','white-spire',
  'water-lily','purple-fans','moon-orchid','orange-rays','white-cluster','frog','ripe-berry',
  'tower-berries','fruit-truss','sunshine-mimosa','blue-pot','planter-face','white-rabbit','rabbit',
  'purple-stars','camellia','princess','rosemary','banana','coontie','daisy','cherry','trailing','yellow-heads','porterweed','rouge'
])
export const relatedViews:Record<string,string[]>={
  'pink-rays':['climbing-label'],'climbing-label':['pink-rays'],
  carambola:['arkin'],arkin:['carambola'],
  stokes:['stokes-tag'],'stokes-tag':['stokes'],
  'yellow-alder':['serrated'],serrated:['yellow-alder'],
  'garden-ginger':['myoga','ginger'],myoga:['garden-ginger'],
  'aquatic-milkweed':['white-cluster'],
  service:['side-units','stones','white-rabbit'],stones:['service','trellis-lamp'],
  'white-bed':['hoop','shoots','trellis-tap'],hoop:['white-bed','canopy'],
  'tower-berries':['ripe-berry','towers'],'ripe-berry':['tower-berries','towers'],towers:['ripe-berry','tower-berries'],
  'purple-stars':['lavender-buds'],'lavender-buds':['purple-stars'],
  'purple-fans':['strap'],strap:['purple-fans'],'water-lily':['pads'],pads:['water-lily'],
  'fruit-truss':['tomato','mesh'],tomato:['fruit-truss','mesh'],
  'planter-face':['white-cluster'],'white-cluster':['planter-face'],
  'lobed':['ginger'],ginger:['lobed'],'sage':['red-pots'],'red-pots':['sage'],
  'camellia':['flowering-hedge'],'flowering-hedge':['camellia'],
  'coontie':['terrace-cycad','under-window'],'terrace-cycad':['coontie','under-window'],'under-window':['coontie','terrace-cycad'],
  'white-spire':['porterweed'],porterweed:['white-spire'],rouge:['buddha'],buddha:['rouge'],
  'bath-pepper':['dish'],dish:['bath-pepper'],'racks':['nursery','potting'],nursery:['racks']
}
