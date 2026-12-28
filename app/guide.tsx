import {guidePath,viewsFor,visits} from './closeups'
import {bloomMonth,monthNames,photoDate} from './photos'
import {Observation,PhotoDate,PhotoStamp} from './photo-date'
import {taxa} from './taxa'
import {TaxonReference} from './taxon-reference'
import {useLayoutEffect,useRef,useState} from 'react'
import {ArrowUpRight, BookOpen, Box, ExternalLink, Maximize2, Leaf, MapPin, PawPrint, Search} from 'lucide-react'
import {allPlants, areas, closeupIds, relatedViews, photo, features, inGuide, imageFor, primaryPhoto, labelFor, photoResults, statusName, tourPath, type GuideItem} from './model'
import {Modal,PhotoView} from './modal'

export function Detail({item,context,close,look,preferred}:{item:GuideItem,preferred?:string,context:'plants'|'map'|'tour',close?:()=>void,look?:()=>void}){
  const [selected,show]=useState({id:'',index:0})
  const [enlarged,enlarge]=useState(false)
  const choices=viewsFor(item)
  const index=selected.id===item.id?selected.index:Math.max(0,choices.findIndex(v=>v.id===preferred))
  function choose(i:number){
    if(context==='tour')show({id:item.id,index:i})
    else location.assign(guidePath(item,choices[i].id,context))
  }
  const next=(index+1)%choices.length
  const {id,source,alt}=choices[index]
  const frame=useRef<HTMLButtonElement>(null)
  useLayoutEffect(()=>{
    // A thumbnail may sit a full screen below the photograph on a phone.
    const panel=frame.current?.closest('dialog,.side-panel')
    if(panel&&panel.scrollTop>0){
      panel.scrollTop=0
      if(document.activeElement?.closest('.record-views'))frame.current?.focus({preventScroll:true})
    }
  },[id])
  const visit=visits.find(v=>v.id===id)
  const record = 'latin' in item?item:null
  const rank=taxa.get(item.id)?.rank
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
      <button ref={frame} className="enlarge-photo" aria-label={'Enlarge '+item.name+' photograph'} onClick={()=>enlarge(true)}>
        <img src={photo(id)} alt={alt}/><span><Maximize2/></span>
      </button>
      {choices.length>1&&<button className="switch-photo" onClick={()=>choose(next)} aria-label={'Next photo · '+choices[next].source+' · '+photoDate(choices[next].id)}>Next photo · {index+1} of {choices.length}</button>}
      {enlarged&&<PhotoView id={id} alt={alt} close={()=>enlarge(false)}/>}
    </figure>
    <div>
      <span className="eyebrow">{archive?<BookOpen/>:<MapPin/>}{labelFor(item)}</span>
      <h2>{item.name}</h2>
      {record?.latin&&<i>{record.latin}</i>}
      <div className="tags">
        <span>{record?statusName[record.status]:'Garden feature'}{rank&&rank!=='species'&&' · '+rank}</span>
        {archive&&item.label&&<span>Plant label</span>}
        {record?.native&&<span><Leaf/>{record.status==='Likely'?'Native candidate':'Florida native'}</span>}
      </div>
      <Observation id={id} source={source}/>
      <p>{item.note}</p>
      {choices.length>1&&<div className="record-views" role="group" aria-label="Photographs by date">
        {choices.map((view,i)=><button type="button" key={view.id} aria-pressed={i===index}
          onClick={()=>choose(i)}>
          <img src={photo(view.id)} alt=""/>
          <span>{view.source}<PhotoDate id={view.id}/></span>
        </button>)}
      </div>}
      {visit&&<a className="inline-link" href={visit.href}>{visit.visitor} in 3D <ArrowUpRight/></a>}
      {item.id==='metal'&&!visit&&<a className="inline-link" href="#birds/sandhill">Sandhill Crane <ArrowUpRight/></a>}
      {link&&<div className="reference-links">
        <a className="inline-link" href={link} target="_blank" rel="noreferrer">{publisher} <ExternalLink/></a>
        <TaxonReference record={item.id}/>
      </div>}
      {context==='plants'&&related.length>0&&<nav className="related" aria-label="Related photographs">
        {related.map(view=><a key={view.id} href={'#plants/'+view.id}><img src={imageFor(view)} alt=""/>
          <span>{view.name}<small>{labelFor(view)}<br/><PhotoDate id={primaryPhoto(view)}/></small></span></a>)}
      </nav>}
      {archive?<p className="unmapped">The planting spot is unknown.</p>:<div className="actions">
        {context==='tour'&&close&&<button className="btn" onClick={close}><PawPrint/>Back to walk</button>}
        {context!=='map'&&<a className="btn outline" href={guidePath(item,id,'map')} onClick={close}><MapPin/>On map</a>}
        {look&&<button className="btn" onClick={look}><Search/>3D close-up</button>}
        {context!=='tour'&&<a className="btn" href={tourPath(item.zone,item.id)} onClick={close}>{study?<><Box/>3D close-up</>:<><PawPrint/>Visit in 3D</>}</a>}
      </div>}
    </div>
  </article>
}

const bloomMonths=monthNames.map((name,i)=>{
  const value=String(i+1).padStart(2,'0')
  return {name,value,observed:allPlants.some(p=>viewsFor(p).some(v=>bloomMonth(v.id)===value))}
})

export function Guide({selected,chosen}:{selected:string,chosen?:string}) {
  const [tab,setTab]=useState(()=>features.some(f=>f.id===selected)?'features':'plants')
  const [studies,showStudies]=useState(false)
  const [area,setArea]=useState('')
  const [q,search]=useState('')
  const [filter,setFilter]=useState('')
  const [month,setMonth]=useState('')
  const current=inGuide(selected)
  const botanical=tab==='plants'
  const collection:GuideItem[]=botanical?allPlants:features
  const list=photoResults(collection,q,month).filter(({item})=>{
    const plant='latin' in item?item:null
    return (!studies||closeupIds.has(item.id))&&(!area||area===(item.zone??'album'))
      &&(!filter||filter===plant?.status||(filter==='native'&&plant?.native&&plant.status==='Seen'))
  })
  return <section className="wrap guide">
    <span className="eyebrow">Middle Grounds</span>
    <h1>Plant guide</h1>
    <div className="tabs">{[['plants','Plants',allPlants.length],['features','Garden features',features.length]].map(([key,label,total])=>
      <button key={key} aria-pressed={tab===key} onClick={()=>{setTab(String(key));search('');setArea('');setFilter('');setMonth('')}}>{label} <span>{total}</span></button>
    )}</div>
    <p>{botanical?'Look for a leaf, flower or fruit. Choose a month to see which plants were photographed in bloom here. Each date records a single sighting. The garden changes from year to year.':
      'Paths, structures, visible lines, lights and ornaments from the walks and yard photographs.'}</p>
    <div className="filters">
      <label><Search/><input value={q} onChange={e=>search(e.target.value)} type="search" aria-label="Search records" placeholder={botanical?'Search by plant, trait or date':'Search garden features'}/></label>
      <select value={area} onChange={e=>setArea(e.target.value)} aria-label="Garden area"><option value="">All areas</option>
        {botanical&&<option value="album">Album only</option>}
        {areas.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      {botanical&&<select aria-label="Photographed in bloom" value={month} onChange={e=>setMonth(e.target.value)}>
        <option value="">All stages</option>
        <option value="any">In bloom · any month</option>
        <optgroup label="Photographed in bloom">
          {bloomMonths.filter(m=>m.observed).map(m=><option key={m.value} value={m.value}>In bloom · {m.name}</option>)}
        </optgroup>
      </select>}
      {botanical&&<select aria-label="Identification" value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="">All records</option><option value="native">Florida natives</option>
        {Object.entries(statusName).map(([id,value])=><option key={id} value={id}>{value}</option>)}
      </select>}
    </div>
    {!list.length&&<div className="empty">No matching records. <button onClick={()=>{search('');setArea('');setFilter('');setMonth('');showStudies(false)}}>Clear filters</button></div>}
    <div className="catalog-info">
      <p className="guide-count" role="status">{list.length} of {botanical?allPlants.length:features.length} records</p>
      <label><input type="checkbox" checked={studies} onChange={e=>showStudies(e.target.checked)}/><Box/>3D close-ups only</label>
    </div>
    <div className="gallery">{list.map(({item,id})=>
      <a key={item.id} href={guidePath(item,id)}>
        <div className={item.zone?'plant-thumb':'plant-thumb album-thumb'}><img loading="lazy" src={photo(id)} alt=""/>{closeupIds.has(item.id)&&<span><Box/>3D</span>}</div>
        <small>{labelFor(item)} {'latin' in item&&' · '+statusName[item.status]}</small>
        <h3>{item.name}<ArrowUpRight/></h3>
        {'latin' in item&&item.latin&&<i>{item.latin}</i>}
        <div className="card-date"><PhotoStamp id={id}/></div>
      </a>)}</div>
    {current&&<Modal label={current.name} close={()=>location.hash='plants'}><Detail key={current.id} item={current} preferred={chosen} context="plants"/></Modal>}
  </section>
}
