import data from './garden.json'
export const {zones,places,groups,plants}=data
export type Zone=typeof zones[number]
export type Plant=typeof plants[number]
export type Place=typeof places[number]
export type Point={x:number,y:number}
export type Entry=Point&{id:string,area:string,track?:string|null,status?:string|null,ref:string|null,title:string,notes:string,photo:string|null,height:number|null,spread:number|null,updated:number,date:string}
export type Draft=Omit<Entry,'id'|'updated'>&{id?:string,updated?:number,clear?:boolean}
export type Focus={type:'zone'|'plant'|'place'|'entry',id:string,group?:string,anchor?:Point}
export const findPlant=(id:string)=>plants.find(p=>p.code===id)!
export const findZone=(id:string)=>zones.find(z=>z.id===id)
export const related=(id:string)=>groups.filter(g=>g.code===id)
export const zoneName=(id:string)=>findZone(id)?.name||'House & pool'
export const zonePlants=(id:string)=>plants.filter(p=>groups.some(g=>g.zone===id&&g.code===p.code))
export const day=(d:string)=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
export const match=(p:Plant,q:string)=>(p.name+' '+p.latin+' '+p.code).toLowerCase().includes(q.trim().toLowerCase())
export const asPoint=([x,y]:number[])=>({x,y})
export const mean=(pts:number[][]):Point=>({x:pts.reduce((n,p)=>n+p[0],0)/pts.length,y:pts.reduce((n,p)=>n+p[1],0)/pts.length})
export const tag=(id:string)=>id==='P'?'Home':id
export function exportMap(rows:Entry[]){
const point=(x:number,y:number)=>[+(0.3048*(x-615)/4.9).toFixed(3),null,+(0.3048*(y-699)/4.9).toFixed(3)]
const frame={...data,exported:new Date().toISOString(),datum:'Approximate drawing scale. Zones interpreted from sketch. Symbols mark planned locations, not live counts. Linked photos require garden access.',
 objects:groups.flatMap(g=>g.points.map(([x,y],i)=>({id:g.id+'-'+(i+1),plant:g.code,group:g.id,zone:g.zone,positionMeters:point(x,y),heightMeters:null,spreadMeters:null,asset:null}))),
 features:places.map(p=>({...p,positionMeters:point(p.x,p.y)})),
 observations:rows.map(r=>({...r,positionMeters:point(r.x,r.y),heightMeters:r.height===null?null:r.height*.3048,spreadMeters:r.spread===null?null:r.spread*.3048,photo:r.photo?new URL(r.photo,location.href).href:null}))}
 download('salter-garden.json',JSON.stringify(frame,null,2),'application/json')
}
function download(filename:string,body:string,type:string){
const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([body],{type}));link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)}
export function exportList(){
const csv=[['Code','Common name','Botanical name','Quantity','2019 specification','Group','Mapped zones','Species profile'],...plants.map(p=>[p.code,p.name,p.latin,p.quantity??(p.unclear?'Unclear':''),p.spec,p.optional?'Optional vine':'Original list',[...new Set(related(p.code).map(g=>zoneName(g.zone)))].join(', '),p.profile||''])].map(a=>a.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
download('salter-2019-plant-list.csv','\ufeff'+csv,'text/csv;charset=utf-8')
}
