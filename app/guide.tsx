import {details,decemberViews} from './closeups'
import {useState} from 'react'
import {ArrowUpRight, BookOpen, Box, ExternalLink, Maximize2, Leaf, MapPin, PawPrint, Search} from 'lucide-react'
import {allPlants, areas, closeupIds, relatedViews, photo, features, inGuide, imageFor, labelFor, mapPath, matches, statusName, tourPath, type GuideItem} from './model'
import {Modal,PhotoView} from './modal'

export function Detail({item,context,close,look}:{item:GuideItem,context:'plants'|'map'|'tour',close?:()=>void,look?:()=>void}){
  const [selected,show]=useState({id:'',index:0})
  const [enlarged,enlarge]=useState(false)
  const choices=[]
  if(decemberViews.has(item.id))choices.push({src:imageFor(item),caption:'Garden photo · Dec 23, 2026',label:'December 23 photo',alt:item.name})
  if(details[item.id])choices.push({src:photo(details[item.id]),caption:'Close-up · Dec 22, 2026',label:'close-up',alt:item.name})
  const original=item.time===undefined?item.walk+(item.walk==='Garden photo'?' · Dec 22, 2026':''):item.walk+' · Dec 22, 2026'
  choices.push({src:photo(item.photo??item.id),caption:original,label:item.time===undefined?'album photo':'walk photo',alt:item.name})
  if(item.id==='metal')choices.push({src:photo('yard-cranes-beds'),caption:'Garden photo · Beside the copper beds',
    label:'crane photo',alt:'Two Sandhill Cranes beside a copper bed spilling over with white flowers'})
  const index=selected.id===item.id?selected.index:0,next=(index+1)%choices.length
  const {src,caption,alt}=choices[index]
  const record = 'latin' in item?item:null
  const archive=item.zone===undefined
  const study=closeupIds.has(item.id)
  const related=(relatedViews[item.id]??[]).map(id=>inGuide(id)!).filter(Boolean)
  const link = record?.source
  const host = link && new URL(link).hostname
  const publisher = !host ? '' : host.endsWith('fnps.org')?'Florida Native Plant Society':
    host.endsWith('ufl.edu')?'UF/IFAS':host.endsWith('ncsu.edu')?'NC State Extension':
    host.endsWith('flawildflowers.org')?'Florida Wildflower Foundation':
    host.endsWith('aos.org')?'American Orchid Society':
    host.endsWith('wisc.edu')?'Wisconsin Extension':
    host.endsWith('kew.org')?'Kew · Plants of the World Online':
    host.endsWith('gingerwoodnursery.com')?'Gingerwood Nursery':'Botanical reference'
  return <article className={archive?'detail album-detail':'detail'}>
    <figure className="record-photo">
      <button className="enlarge-photo" aria-label={'Enlarge '+item.name+' photograph'} onClick={()=>enlarge(true)}>
        <img src={src} alt={alt}/><span><Maximize2/></span>
      </button>
      {choices.length>1&&<button className="switch-photo" onClick={()=>show({id:item.id,index:next})}>See {choices[next].label}</button>}
      {enlarged&&<PhotoView src={src} alt={alt} close={()=>enlarge(false)}/>}
    </figure>
    <div>
      <span className="eyebrow">{archive?<BookOpen/>:<MapPin/>}{labelFor(item)}</span>
      <h2>{item.name}</h2>
      {record?.latin&&<i>{record.latin}</i>}
      <div className="tags">
        <span>{record?statusName[record.status]:'Garden feature'}</span>
        {archive&&item.label&&<span>Plant label</span>}
        {record?.native&&<span><Leaf/>{record.status==='Likely'?'Native candidate':'Florida native'}</span>}
      </div>
      <p>{item.note}</p>
      <small>{caption}</small>
      {item.id==='metal'&&<a className="inline-link" href="#birds/sandhill">Sandhill Crane <ArrowUpRight/></a>}
      {link&&<a className="inline-link" href={link} target="_blank" rel="noreferrer">{publisher} <ExternalLink/></a>}
      {context==='plants'&&related.length>0&&<nav className="related" aria-label="Related photographs">
        {related.map(view=><a key={view.id} href={'#plants/'+view.id}><img src={imageFor(view)} alt=""/>
          <span>{view.name}<small>{labelFor(view)}</small></span></a>)}
      </nav>}
      {archive?<p className="unmapped">The planting spot is unknown.</p>:<div className="actions">
        {context==='tour'&&close&&<button className="btn" onClick={close}><PawPrint/>Back to walk</button>}
        {context!=='map'&&<a className="btn outline" href={mapPath(item.zone,item.id)} onClick={close}><MapPin/>On map</a>}
        {look&&<button className="btn" onClick={look}><Search/>3D close-up</button>}
        {context!=='tour'&&<a className="btn" href={tourPath(item.zone,item.id)} onClick={close}>{study?<><Box/>3D close-up</>:<><PawPrint/>Visit in 3D</>}</a>}
      </div>}
    </div>
  </article>
}

export function Guide({selected}:{selected:string}) {
  const [tab,setTab]=useState(()=>features.some(f=>f.id===selected)?'features':'plants')
  const [studies,showStudies]=useState(false)
  const [area,setArea]=useState('')
  const [q,search]=useState('')
  const [filter,setFilter]=useState('')
  const current=inGuide(selected)
  const botanical=tab==='plants'
  const collection:GuideItem[]=botanical?allPlants:features
  const list = collection.filter(p=>{
    const plant='latin' in p?p:null
    return (!studies||closeupIds.has(p.id))&&(!area||area===(p.zone??'album'))&&matches(q,p.name,plant?.latin,p.note,labelFor(p))
      &&(!filter||filter===plant?.status||(filter==='native'&&plant?.native&&plant.status==='Seen'))
  })
  return <section className="wrap guide">
    <span className="eyebrow">Middle Grounds</span>
    <h1>Plant guide</h1>
    <div className="tabs">{[['plants','Plants',allPlants.length],['features','Garden features',features.length]].map(([key,label,total])=>
      <button key={key} aria-pressed={tab===key} onClick={()=>{setTab(String(key));search('');setArea('');setFilter('')}}>{label} <span>{total}</span></button>
    )}</div>
    <p>{botanical?'Look for a leaf, flower or fruit. Some plants can be identified only to genus or family. The garden album also includes earlier sightings and plant labels without a known spot on the map.':
      'Paths, structures, visible lines, lights and ornaments from the walks and yard photographs.'}</p>
    <div className="filters">
      <label><Search/><input value={q} onChange={e=>search(e.target.value)} type="search" aria-label="Search records" placeholder={botanical?'Search plant names or traits':'Search garden features'}/></label>
      <select value={area} onChange={e=>setArea(e.target.value)} aria-label="Garden area"><option value="">All areas</option>
        {botanical&&<option value="album">Album only</option>}
        {areas.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      {botanical&&<select aria-label="Identification" value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="">All records</option><option value="native">Florida natives</option>
        {Object.entries(statusName).map(([id,value])=><option key={id} value={id}>{value}</option>)}
      </select>}
    </div>
    {!list.length&&<div className="empty">No matching records. <button onClick={()=>{search('');setArea('');setFilter('');showStudies(false)}}>Clear filters</button></div>}
    <div className="catalog-info">
      <p className="guide-count" role="status">{list.length} of {botanical?allPlants.length:features.length} records</p>
      <label><input type="checkbox" checked={studies} onChange={e=>showStudies(e.target.checked)}/><Box/>3D close-ups only</label>
    </div>
    <div className="gallery">{list.map(item=>
      <a key={item.id} href={'#plants/'+item.id}>
        <div className={item.zone?'plant-thumb':'plant-thumb album-thumb'}><img loading="lazy" src={imageFor(item)} alt=""/>{closeupIds.has(item.id)&&<span><Box/>3D</span>}</div>
        <small>{labelFor(item)} {'latin' in item&&' · '+statusName[item.status]}</small>
        <h3>{item.name}<ArrowUpRight/></h3>
        {'latin' in item&&item.latin&&<i>{item.latin}</i>}
      </a>)}</div>
    {current&&<Modal label={current.name} close={()=>location.hash='plants'}><Detail key={current.id} item={current} context="plants"/></Modal>}
  </section>
}
