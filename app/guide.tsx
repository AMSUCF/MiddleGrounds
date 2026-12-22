import {details} from './closeups'
import {useState} from 'react'
import {ArrowRight, ArrowUpRight, ChevronRight, ExternalLink, Leaf, MapPin, PawPrint, Search} from 'lucide-react'
import {areaName, areas, photo, features, findItem, findPlant, imageFor, isPlant, mapPath, matches, planAreas, planPath, plants, records, stamp, statusName, tourPath, type Item} from './model'
import {Modal} from './modal'

export function Detail({item,context,close}:{item:Item,context:'plants'|'map'|'tour',close?:()=>void}){
  const [alternate,show]=useState('')
  const wide=alternate===item.id
  const record = isPlant(item)?item:null
  const planned = record?.plan ? findPlant(record.plan) : null
  const link = record?.source ?? planned?.profile
  return <article className="detail">
    <img src={wide?photo(item.photo??item.id):imageFor(item)} alt={item.name}/>
    {details[item.id]&&<button className="switch-photo" onClick={()=>show(wide?'':item.id)}>{wide?'See close-up':'See walk photo'}</button>}
    <div>
      <span className="eyebrow"><MapPin/>{areaName(item.zone)}</span>
      <h2>{item.name}</h2>
      {record?.latin&&<i>{record.latin}</i>}
      <div className="tags">
        <span>{record?statusName[record.status]:'Garden feature'}</span>
        {record?.native&&<span><Leaf/>{record.status==='Likely'?'Native candidate':'Florida native'}</span>}
      </div>
      <p>{item.note}</p>
      <small>{item.time===undefined?item.walk:details[item.id]&&!wide?'Close-up':item.walk+' · '+stamp(item.time)}{item.id!=='tray-hooks'&&' · Dec 22, 2026'}</small>
      {link&&<a className="inline-link" href={link} target="_blank" rel="noreferrer">Species reference <ExternalLink/></a>}
      {planned&&<a className="inline-link" href={planPath(planned.code)} onClick={close}>2019 plan · {planned.code} <ArrowRight/></a>}
      <div className="actions">
        {context!=='map'&&<a className="btn outline" href={mapPath(item.zone,item.id)} onClick={close}><MapPin/>On map</a>}
        {context!=='tour'&&<a className="btn" href={tourPath(item.zone,item.id)} onClick={close}><PawPrint/>Visit in 3D</a>}
      </div>
    </div>
  </article>
}

export function Guide({selected}:{selected:string}) {
  const [tab,setTab]=useState('plants')
  const [area,setArea]=useState('')
  const [q,search]=useState('')
  const [filter,setFilter]=useState('')
  const current=findItem(selected)
  const archive=tab==='plan', botanical=tab==='plants'
  const list = (botanical?records:features).filter(p=>{
    const plant=isPlant(p)?p:null
    return (!area||area===p.zone)&&matches(q,p.name,plant?.latin,p.note,areaName(p.zone),plant?.plan)
      &&(!filter||filter===plant?.status||(filter==='native'&&plant?.native))
  })
  const schedule=plants.filter(p=>matches(q,p.name,p.latin,p.code) && (!area||planAreas(p.code).includes(area)))
  const count=archive?schedule.length:list.length
  return <section className="wrap guide">
    <span className="eyebrow">Middle Grounds</span>
    <h1>Plant guide</h1>
    <div className="tabs">{[['plants','Plants',records.length],['features','Garden features',features.length],['plan','2019 plan',plants.length]].map(([key,label,total])=>
      <button key={key} aria-pressed={tab===key} onClick={()=>{setTab(String(key));search('');setArea('');setFilter('')}}>{label} <span>{total}</span></button>
    )}</div>
    <p>{archive?'The original landscape schedule includes optional vines. Quantities are design estimates.':
      botanical?'Plants from the two walks and December close-ups. Likely matches and open identifications are marked.':
      'Paths, structures, visible lines, lights and ornaments from the walks and yard photographs.'}</p>
    <div className="filters">
      <label><Search/><input value={q} onChange={e=>search(e.target.value)} type="search" aria-label="Search records" placeholder={archive?'Name or plan code':botanical?'Search plants or botanical names':'Search garden features'}/></label>
      <select value={area} onChange={e=>setArea(e.target.value)} aria-label="Garden area"><option value="">All areas</option>
        {areas.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}{archive&&<option value="P">House & pool</option>}
      </select>
      {botanical&&<select aria-label="Identification" value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="">All records</option><option value="native">Florida native species</option>
        {Object.entries(statusName).map(([id,value])=><option key={id} value={id}>{value}</option>)}
      </select>}
    </div>
    {!count&&<div className="empty">No matching records. <button onClick={()=>{search('');setArea('');setFilter('')}}>Clear filters</button></div>}
    {archive?<div className="schedule">{schedule.map(p=>
      <a key={p.code} href={planPath(p.code)}><b>{p.code}</b><strong>{p.name}</strong><i>{p.latin}</i>
        <span>{p.optional?'Optional vine':p.quantity?'Qty '+p.quantity:p.unclear?'Qty unclear':'No quantity'}</span><ChevronRight/></a>)}
    </div>:<div className="gallery">{list.map(item=>
      <a key={item.id} href={'#plants/'+item.id}>
        <img loading="lazy" src={imageFor(item)} alt=""/>
        <small>{areaName(item.zone)} {isPlant(item)&&' · '+statusName[item.status]}</small>
        <h3>{item.name}<ArrowUpRight/></h3>
        {isPlant(item)&&item.latin&&<i>{item.latin}</i>}
      </a>)}</div>}
    {current&&<Modal label={current.name} close={()=>location.hash='plants'}><Detail item={current} context="plants"/></Modal>}
  </section>
}
