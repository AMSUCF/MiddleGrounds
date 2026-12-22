'use client'
import {useState,useRef,useEffect,type ReactNode,type FormEvent} from 'react'
import {BookOpen,Camera,Map as MapIcon,Plus,NotebookPen,ChevronRight,ChevronDown,Leaf,Download,X,Info,Search,Flower2,MapPin,Sprout,Trash2,Pencil,MapPinned,FileText,ImagePlus,Check,ExternalLink,Layers,LocateFixed,Image as ImageIcon,ChevronLeft,PanelLeft,TreeDeciduous,BookMarked,CloudOff} from 'lucide-react'
import {zones,places,groups,plants,zoneName,zonePlants,findZone,findPlant,match,related,day,mean,asPoint,exportMap,exportList,type Entry,type Point,type Focus,type Plant,type Draft,type Zone} from './model'
import {Atlas} from './atlas'

const today=()=>{const n=new Date();return new Date(+n-n.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const scopes=[...zones.map(z=>({id:z.id,name:z.name})),{id:'P',name:'House & pool'}]
const areaFor=(a:string)=>asPoint(findZone(a)?.at||[614,523])
const listTitle=(t:string)=>t==='map'?'Garden map':t==='plants'?'Plant list':'Journal'
const nameFor=(r:string|null)=>r?.startsWith('plant:')?findPlant(r.slice(6))?.name:places.find(p=>p.id===r)?.name
function Art({index}:{index:number}){return <span className="art" style={{backgroundPosition:(index%3*50)+'% '+(Math.floor(index/3)*50)+'%'}}/>}
function Badge({zone}:{zone:string}){return <span className="ztag"><i style={{background:findZone(zone)?.color||'#567060'}}/>{zoneName(zone)}</span>}
function Modal({children,close,big=false,label}:{children:ReactNode,close:()=>void,big?:boolean,label:string}){
const el=useRef<HTMLDialogElement>(null)
useEffect(()=>{el.current?.showModal();return ()=>{el.current?.close()}},[])
return <dialog ref={el} className={big?'big':''} onCancel={e=>{e.preventDefault();close()}} aria-label={label} onMouseDown={e=>{if(e.target===el.current)close()}}><div className="dialogin"><button className="close square" aria-label="Close" onClick={close}><X/></button>{children}</div></dialog>}
function SearchBox({value,set,hint}:{value:string,set:(v:string)=>void,hint:string}){return <div className="search"><Search size={18}/><input value={value} aria-label={hint} onChange={e=>set(e.target.value)} placeholder={hint}/>{value&&<button aria-label="Clear search" onClick={()=>set('')}><X size={16}/></button>}</div>}
function Brand(){return <div className="brand"><svg width="47" height="48" viewBox="0 0 56 54" fill="none" aria-hidden><circle cx="36" cy="16" r="10" fill="#d99b45"/><path d="M8 36C0 12 27-2 43 10M45 12Q53 20 48 34" stroke="#396546" strokeWidth="1.3"/><path d="M26 39Q25 17 43 18Q42 33 26 39M23 35Q6 31 9 18Q22 18 23 35M22 22Q13 15 23 4Q29 12 22 22" fill="#1e533b"/><path d="M3 38Q12 33 23 38T51 37M7 44Q14 39 25 44T48 43M15 49Q20 48 27 50T39 49" stroke="#28604b" strokeWidth="2.5" strokeLinecap="round"/></svg><div>Salter Garden</div></div>}

async function picture(file:File){
const img=new Image(),url=URL.createObjectURL(file)
try{img.src=url;await img.decode()
const a=Math.min(1,2400/Math.max(img.naturalWidth,img.naturalHeight))
const c=document.createElement('canvas');c.width=img.naturalWidth*a;c.height=img.naturalHeight*a
const ctx=c.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
return await new Promise<Blob>((yes,no)=>c.toBlob(b=>b?yes(b):no(),'image/jpeg',.9))
}finally{URL.revokeObjectURL(url)}}

export default function Garden(){
const [tracked,setTracked]=useState(false)
const [tab,setTab]=useState('map'),[focus,setFocus]=useState<Focus|null>(null),[history,setHistory]=useState<Focus[]>([])
const [expanded,setExpanded]=useState(false),[drawer,setDrawer]=useState(false),[reset,setReset]=useState(0)
const [query,setQuery]=useState(''),[search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[areaFilter,setAreaFilter]=useState(''),[jfilter,setJfilter]=useState(''),[jq,setJq]=useState('')
const [records,setRecords]=useState<Entry[]>([]),[problem,setProblem]=useState(''),[ready,setReady]=useState(false)
const latest=records.filter((e,i)=>e.track&&records.findIndex(r=>r.track===e.track)===i)
const [draft,setDraft]=useState<Draft|null>(null),[pin,setPin]=useState(false),[file,setFile]=useState<Blob|null>(null),[preview,setPreview]=useState(''),[working,setWorking]=useState(''),[error,setError]=useState('')
const [info,setInfo]=useState(false),[source,setSource]=useState(-1),[enlarge,setEnlarge]=useState(''),[down,setDown]=useState(false),[confirm,setConfirm]=useState(false)
const [message,notify]=useState('')
const panel=useRef<HTMLDivElement>(null)
const load=async()=>{try{const r=await fetch('/api/journal',{cache:'no-store'});if(!r.ok)throw Error();setRecords(await r.json());setProblem('');setReady(true)}catch{setProblem('Journal unavailable. Check your connection.')}} 
useEffect(()=>{load()},[])
useEffect(()=>{panel.current?.scrollTo(0,0)},[focus,query])
useEffect(()=>{if(message){let timer=setTimeout(()=>notify(''),3400);return ()=>clearTimeout(timer)}},[message])
useEffect(()=>{if(!file){setPreview('');return}const url=URL.createObjectURL(file);setPreview(url);return ()=>URL.revokeObjectURL(url)},[file])
useEffect(()=>{
function esc(e:KeyboardEvent){if(e.key!=='Escape'||document.querySelector('dialog[open]'))return
if(pin)setPin(false);else if(down)setDown(false);else if(expanded)setExpanded(false);else if(drawer)setDrawer(false);else if(focus)back()}
document.addEventListener('keydown',esc);return ()=>document.removeEventListener('keydown',esc)})
const z=focus?.type==='zone'?findZone(focus.id):null
const plant=focus?.type==='plant'?findPlant(focus.id):null
const feature=focus?.type==='place'?places.find(p=>p.id===focus.id):null
const record=focus?.type==='entry'?records.find(r=>r.id===focus.id):null
const currentGroup=groups.find(g=>g.id===focus?.group)
const linkedRef=plant?'plant:'+plant.code:feature?.id||null
const q=query.toLowerCase().trim()
function nav(t:string){setTab(t);setDown(false);setExpanded(false);setDrawer(false);setFocus(null);setHistory([]);setQuery('');setReset(n=>n+1)}
function select(f:Focus|null){
setTab('map');setDrawer(!!f);setExpanded(false);setDown(false)
if(focus&&f)setHistory(h=>[...h.slice(-4),focus]);else setHistory([])
setFocus(f);if(!f){setQuery('');setReset(n=>n+1)}}
function back(){setFocus(history.at(-1)??null);setHistory(h=>h.slice(0,-1));setDrawer(true)}
function showPlant(p:Plant,area?:string){
const g=area?related(p.code).find(g=>g.zone===area):undefined
select({type:'plant',id:p.code,group:g?.id})}
function edit(entry?:Entry,newPlant=false){
const group=currentGroup||related(plant?.code||'')[0]
const area=z?.id||(feature?(feature.zone||'P'):null)||group?.zone||record?.area||'L'
const point=feature?{x:feature.x,y:feature.y}:group?focus?.anchor||asPoint(group.points[0]):record?{x:record.x,y:record.y}:areaFor(area)
const track=record?.track||(newPlant||plant?crypto.randomUUID():null)
setDraft(entry||{track,status:track?'Observed':null,title:plant?.name||feature?.name||(record?.track?record.title:''),ref:newPlant?'custom':linkedRef||record?.ref||null,area,notes:'',date:today(),height:null,spread:null,photo:null,...point})
setFile(null);setError('');setConfirm(false);setDown(false)}
function change(obj:Partial<Draft>){setDraft(d=>d?{...d,...obj}:null)}
function closeEdit(){if(!working){setFile(null);setDraft(null);setPin(false);setConfirm(false);setError('')}}
async function save(e?:FormEvent,deleting=false){
e?.preventDefault()
if(!draft||working)return
setWorking(deleting?'Removing…':'Saving…');setError('')
try{
const form=new FormData();form.set('data',JSON.stringify(draft));if(file)form.set('file',file,'garden.jpg')
const res=await fetch('/api/journal',{method:deleting?'DELETE':'POST',body:deleting?JSON.stringify(draft):form,headers:{'x-garden':'1'}})
const result=await res.json() as Entry&{error?:string}
if(!res.ok)throw Error(result.error||'Could not save this entry.')
const rows=records.filter(r=>r.id!==draft.id)
if(!deleting)rows.unshift(result)
setRecords(rows.sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated))
setReady(true);setProblem('');setDraft(null);setFile(null);setConfirm(false)
if(deleting&&focus?.id===draft.id)select(null)
if(!deleting){select({type:'entry',id:result.id});setHistory([])}
notify(deleting?'Entry removed':'Saved to your journal')
}catch(e){setError(e instanceof Error&&!e.message.includes('JSON')?e.message:'Unable to save. Please try again.')}finally{setWorking('')}}
const formPreview=preview||(!draft?.clear&&draft?.photo)||''
const living=latest.filter(e=>(!areaFilter||e.area===areaFilter)&&[e.title,e.notes,e.status,e.ref,nameFor(e.ref),zoneName(e.area)].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
const registry=plants.filter(p=>match(p,search)&&(filter==='all'||filter==='native'&&p.profile||filter==='vines'&&p.optional||filter==='main'&&!p.optional||filter==='seen'&&records.some(r=>r.ref==='plant:'+p.code)||filter==='located'&&related(p.code).length)&&(!areaFilter||related(p.code).some(g=>g.zone===areaFilter)))
const journal=records.filter(e=>(!jfilter||e.area===jfilter)&&[e.title,e.notes,e.status,e.date,nameFor(e.ref),e.ref,zoneName(e.area)].join(' ').toLowerCase().includes(jq.toLowerCase().trim()))
const listRow=(p:Plant,area?:string)=><button key={p.code} className="minor" onClick={()=>showPlant(p,area)}><span className="code">{p.code}</span><span>{p.name}</span><ChevronRight/></button>
const placeRow=(p:typeof places[number])=><button key={p.id} className="minor" onClick={()=>select({type:'place',id:p.id})}><MapPin/>{p.name}<ChevronRight/></button>
const zoneRow=(a:Zone)=><button key={a.id} className="zoneRow" onClick={()=>select({type:'zone',id:a.id})}><Art index={a.art}/><span><strong>{a.name}</strong><small>{zonePlants(a.id).length} plant types on plan</small></span><ChevronRight/></button>
const sections=zones.filter(a=>a.name.toLowerCase().includes(q)||a.id.toLowerCase()===q)
const found=latest.filter(r=>[r.title,r.ref,r.status].join(' ').toLowerCase().includes(q))
const sorted=plants.filter(p=>match(p,q)).sort((a,b)=>Number(b.code.toLowerCase()===q)-Number(a.code.toLowerCase()===q))
const stuff=places.filter(p=>p.name.toLowerCase().includes(q))
const compactJournal=(list:Entry[])=><>{list.map(r=><button key={r.id} className="minor lineEntry" onClick={()=>select({type:'entry',id:r.id})}>{r.photo?<img src={r.photo} alt=""/>:<NotebookPen/>}<span>{r.title}<small>{day(r.date)}{r.status?' · '+r.status:''}</small></span><ChevronRight/></button>)}</>
const panelEntries=records.filter(e=>record?.track?record.id!==e.id&&e.track===record.track:z?e.area===z.id:linkedRef?e.ref===linkedRef:false)
const references=['Plant list · first page','Plant list · continued','Garden elements & ornaments','Optional vines & specifications','Current zone sketch','2019 landscape drawing']
const report=problem?<button className="warning" onClick={load}><CloudOff/> {problem} Retry</button>:null
const panelContent=focus?<div className="inspect">
 <div className="backbar"><button onClick={back}><ChevronLeft/>{history.length?'Back':'All zones'}</button><button aria-label="Close details" onClick={()=>window.innerWidth<=920?setDrawer(false):select(null)}><X/></button></div>
 {z&&<><div className="detailTitle"><Art index={z.art}/><div><small>ZONE {z.id}</small><h2>{z.name}</h2></div></div><p>{z.blurb}</p></>}
 {plant&&<><div className="meta"><span className="code">{plant.code}</span>{plant.optional?'Optional vine':'2019 plant list'}</div><h2>{plant.name}</h2><p className="latin">{plant.latin}</p>
 {plant.code==='ZP'&&<small>The plan uses Zamia pumila. The Florida profile lists coontie as Zamia integrifolia. Confirm the plant from a photo.</small>}{plant.profile&&<a className="profile" href={plant.profile} target="_blank" rel="noreferrer"><Leaf/>Native species profile <ExternalLink/></a>}
 <div className="specs"><small>Original quantity</small><strong>{plant.quantity??(plant.unclear?'Unclear in photo':'Not specified')}</strong><small>Original specification</small>{plant.spec}</div>
 {related(plant.code).length?<><h4>Planned locations</h4>{related(plant.code).map(g=><button key={g.id} className={'minor '+(currentGroup?.id===g.id?'selected':'')} onClick={()=>setFocus({type:'plant',id:g.code,group:g.id})}><LocateFixed/>{zoneName(g.zone)}<ChevronRight/></button>)}</>:<p>No location is marked for this plant. You can pin an observation to any zone.</p>}</>}
 {feature&&<><div className="meta">Plan feature</div><h2>{feature.name}</h2><p>{feature.note}</p>{feature.zone&&<Badge zone={feature.zone}/>}</>}
 {record&&<><div className="meta">{day(record.date)}</div><h2>{record.title}</h2><Badge zone={record.area}/>{record.status&&<span className="state">{record.status}</span>}{record.photo&&<button className="photoBlock" aria-label="View photo" onClick={()=>setEnlarge(record.photo!)}><img src={record.photo} alt={record.title}/></button>}<p className="notes">{record.notes}</p>
 {(record.height!==null||record.spread!==null)&&<div className="specs">{record.height!==null&&<><small>Height</small>{record.height} ft</>}{record.spread!==null&&<><small>Spread</small>{record.spread} ft</>}</div>}
 {record.ref&&record.ref!=='custom'&&<button className="minor" onClick={()=>select(record.ref!.startsWith('plant:')?{type:'plant',id:record.ref!.slice(6)}:{type:'place',id:record.ref!})}><MapPin/>{nameFor(record.ref)}<ChevronRight/></button>}
 <button className="outline wide" onClick={()=>edit(record)}><Pencil/>Edit entry</button></>}
 <button className="primary wide" onClick={()=>edit()}><Plus/>{record?.track?'Log an update':record?'New entry here':'Add entry'}</button>
 {!!panelEntries.length&&<><h4>{record?.track?'Other observations of this plant':'Journal entries'}</h4>{compactJournal(panelEntries)}</>}
 {z&&<>{places.some(p=>p.zone===z.id)&&<><h4>Garden features</h4>{places.filter(p=>p.zone===z.id).map(placeRow)}</>}<h4>Plants on the 2019 plan</h4>{zonePlants(z.id).map(p=>listRow(p,z.id))}</>}
 </div>:<>
 <div className="panelHeading"><h2>Garden zones</h2><span className="count">7</span><button className="square mobile" onClick={()=>setDrawer(false)} aria-label="Close zones"><X/></button></div>
 <SearchBox value={query} set={setQuery} hint="Search zones or plants"/>
 <div className="rows">{sections.map(zoneRow)}
 {q&&<>{!!found.length&&<><h4>Tracked plants</h4>{compactJournal(found)}</>}{!!sorted.length&&<h4>Plant list</h4>}{sorted.map(p=>listRow(p))}{!!stuff.length&&<h4>Features</h4>}{stuff.map(placeRow)}{!sections.length&&!sorted.length&&!stuff.length&&!found.length&&<p>No matches. Try a plant code or a common name.</p>}</>}</div>
 </>
const editor=draft&&!pin?<Modal close={closeEdit} label="Journal entry"><form onSubmit={e=>save(e)}>
<h2>{draft.id?'Edit entry':'New journal entry'}</h2>
<div className="fieldrow"><label>Zone<select value={draft.area} onChange={e=>{const area=e.target.value;const g=draft.ref?.startsWith('plant:')?related(draft.ref.slice(6)).find(g=>g.zone===area):null;change({area,...(g?asPoint(g.points[0]):areaFor(area))})}}>{scopes.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
<label>Date<input type="date" required value={draft.date} onChange={e=>change({date:e.target.value})}/></label></div>
<label>Plant or feature<select value={draft.track&&latest.some(a=>a.track===draft.track&&a.ref===draft.ref)?'track:'+draft.track:draft.ref||''} onChange={e=>{const ref=e.target.value
if(ref.startsWith('track:')){const a=latest.find(v=>v.track===ref.slice(6))!;change({track:a.track,status:'Observed',area:a.area,x:a.x,y:a.y,title:a.title,ref:a.ref});return}
const isPlant=ref==='custom'||ref.startsWith('plant:')
const g=related(ref.slice(6)).find(g=>g.zone===draft.area),a=places.find(a=>a.id===ref)
change({track:isPlant?crypto.randomUUID():null,status:isPlant?'Observed':null,ref:ref||null,title:(!draft.title||draft.title===nameFor(draft.ref))?nameFor(ref)||'':draft.title,...(g?asPoint(g.points[0]):a?{area:a.zone||'P',x:a.x,y:a.y}:{})})}}>
<option value="">General observation</option><option value="custom">New plant · not on plan</option>{!!latest.length&&<optgroup label="Update a tracked plant">{latest.map(r=><option key={r.track} value={'track:'+r.track}>{r.title} · {zoneName(r.area)}</option>)}</optgroup>}<optgroup label="Start tracking from 2019 list">{plants.map(p=><option key={p.code} value={'plant:'+p.code}>{p.code} · {p.name}</option>)}</optgroup><optgroup label="Garden features">{places.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</optgroup></select></label>
<div className="fieldrow"><label>{draft.track?'Plant name or nickname':'Title'}<input required maxLength={100} placeholder={draft.track?'Plant name':'What did you notice?'} value={draft.title} onChange={e=>change({title:e.target.value})}/></label>{draft.track&&<label>Status<select value={draft.status||'Observed'} onChange={e=>change({status:e.target.value})}>{['Observed','Planted','In bloom','Fruiting','Dormant','Needs care','Removed'].map(a=><option key={a}>{a}</option>)}</select></label>}</div>
<div className="fileRow"><label className="upload">{formPreview?<img src={formPreview} alt="Journal attachment"/>:<ImagePlus/>}{formPreview?'Replace photo':'Add a photo'}<input type="file" accept="image/*" onChange={async e=>{let image=e.target.files?.[0];if(!image)return;setWorking('Preparing photo…');setError('');try{setFile(await picture(image));change({clear:false})}catch{setError('This image could not be opened. Try JPEG, WebP or PNG.')}finally{setWorking('')}}}/></label>{formPreview&&<button type="button" className="square" aria-label="Remove photo" onClick={()=>{setFile(null);change({clear:true})}}><X/></button>}
<button type="button" className="outline" onClick={()=>{setFocus({type:'zone',id:draft.area});setTab('map');setExpanded(false);setPin(true)}}><MapPin/>Adjust pin</button></div>
<label>Notes<textarea rows={3} maxLength={4000} placeholder="Growth, blooms, wildlife, changes…" value={draft.notes} onChange={e=>change({notes:e.target.value})}/></label>
<div className="fieldrow">{(['height','spread'] as const).map(k=><label key={k}>{k==='height'?'Height':'Spread'} (ft)<input type="number" min="0" max="500" step="any" placeholder="Optional" value={draft[k]??''} onChange={e=>change({[k]:e.target.value?+e.target.value:null})}/></label>)}</div>
{error&&<p className="error" role="alert">{error}</p>}
<div className="actions">{draft.id&&<button type="button" disabled={!!working} className="delete" onClick={()=>confirm?save(undefined,true):setConfirm(true)} aria-label="Delete entry"><Trash2/>{confirm?'Confirm delete':''}</button>}<button type="button" className="plain" onClick={closeEdit}>Cancel</button><button className="primary" disabled={!!working||!draft.title.trim()}>{working||'Save entry'}</button></div>
</form></Modal>:null
return <main className={expanded||pin?'expanded':''}>
{!expanded&&!pin&&<header><Brand/><nav>{['map','plants','journal'].map((t,i)=><button key={t} className={tab===t?'active':''} onClick={()=>nav(t)}>{i===0?<MapIcon/>:i===1?<Sprout/>:<BookOpen/>}{listTitle(t)}</button>)}</nav>
<div className="headtools"><button className="square" aria-label="Export garden data" title="Export garden data" onClick={()=>setDown(!down)}><Download/></button>
<button className="primary" onClick={()=>edit(undefined,tab==='plants'&&tracked)}><Plus/>{tab==='plants'&&tracked?'Track plant':'Add entry'}</button>
{down&&<><button className="dismiss" aria-label="Close export menu" onClick={()=>setDown(false)}/><div className="downloads float"><button disabled={!ready} onClick={()=>{exportMap(records);setDown(false)}}><MapPinned/>Garden data (.json)</button><button onClick={()=>{exportList();setDown(false)}}><Leaf/>Plant list (.csv)</button><small>Garden data includes map geometry, entries and private photo links.</small>{report}</div></>}
</div></header>}
{tab==='map'?<div className="workspace">
{!expanded&&!pin&&<><aside className={(drawer?'shown':'')+(focus?' detailDrawer':'')}><div ref={panel} className="panel">{panelContent}</div><div className="bottom">{report}<button onClick={()=>{setInfo(true);setSource(-1)}}><Info/>About this plan<ChevronRight/></button></div></aside>
{drawer&&<button className="shade mobile" onClick={()=>setDrawer(false)} aria-label="Hide panel"/>}
<button className="mobile float openZones" onClick={()=>setDrawer(true)}><PanelLeft/>{focus?'Details':'Garden zones'}</button></>}
<Atlas sheet={drawer&&!!focus&&!expanded} focus={focus} choose={select} entries={records} expand={expanded} toggle={()=>setExpanded(!expanded)} placing={pin?draft:null} place={change} done={()=>setPin(false)} reset={reset}/></div>
:tab==='plants'?<section className="library"><div className="contain"><div className="pageHeading"><div><h1>Plant list</h1><p>{tracked?'Latest observation for each plant':'Original landscape legend · December 2019'}</p></div><button className="outline" onClick={()=>{setInfo(true);setSource(0)}}><FileText/>View legend</button></div>
<div className="tabs"><button className={!tracked?'active':''} onClick={()=>{setTracked(false);setSearch('');setAreaFilter('')}}>2019 plan</button><button className={tracked?'active':''} onClick={()=>{setTracked(true);setSearch('');setAreaFilter('')}}>Tracked plants ({latest.length})</button></div>
<div className="filters"><SearchBox hint="Search by name or code" value={search} set={setSearch}/>{!tracked&&<select aria-label="Plant group" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All plants</option><option value="main">Original list</option><option value="vines">Optional vines</option><option value="native">Native species profiles</option><option value="located">Mapped plants</option><option value="seen">With journal entries</option></select>}
<select aria-label="Zone" value={areaFilter} onChange={e=>setAreaFilter(e.target.value)}><option value="">All zones</option>{scopes.map(z=><option key={z.id} value={z.id}>{z.name}</option>)}</select></div>
{tracked?<>{report}{!latest.length?<div className="empty"><Art index={6}/><h2>Track a plant over time</h2><p>Choose a plant from the plan or add a new one. Each update keeps its own date, photo and measurements.</p><button className="primary" onClick={()=>edit(undefined,true)}><Plus/>Track a plant</button></div>:!living.length?<p>No tracked plants match.</p>:<div className="gallery">{living.map(e=><button key={e.id} onClick={()=>select({type:'entry',id:e.id})}>{e.photo?<img src={e.photo} alt={e.title}/>:<Art index={findZone(e.area)?.art??7}/>}<div><Badge zone={e.area}/><small>{day(e.date)}</small></div><h3>{e.title}</h3><p>{e.status} · {records.filter(r=>r.track===e.track).length} {records.filter(r=>r.track===e.track).length===1?'entry':'entries'}</p></button>)}</div>}</>:<><div className="caption">{registry.length} of {plants.length} records · Quantities are for the whole plan. {filter==='native'?'Profiles refer to the species. Cultivar origin and local provenance are unverified.':'A leaf marks entries with a Florida Native Plant Society profile.'}</div>
<div className="table"><div className="tr th"><span>Code</span><span>Common name</span><span>Botanical name</span><span>Qty</span><span>Mapped zones</span><span/></div>
{registry.map(p=><button className="tr" key={p.code} onClick={()=>showPlant(p,areaFilter)}><span className="code">{p.code}</span><strong>{p.name}{p.profile&&<Leaf size={15} aria-label="Species profile"/>}{p.optional&&<small>Optional vine</small>}</strong><em>{p.latin}</em><span className="qty">{p.quantity??(p.unclear?'?':'–')}</span>
<span className="tableZones">{[...new Set(related(p.code).map(g=>g.zone))].map(a=><Badge zone={a} key={a}/>)}{!related(p.code).length&&<small>Unplaced</small>}</span><ChevronRight/></button>)}
{!registry.length&&<p className="empty">No plants match these filters.</p>}</div>
<p className="caption">A question mark means the number is obscured. A dash means no quantity was listed. Unplaced entries have no confident location on the drawing.</p></>}
</div></section>
:<section className="library"><div className="contain"><div className="pageHeading"><div><h1>Garden journal</h1><p>Photos, measurements and notes by zone</p></div></div>{report}
{records.length>0&&<div className="filters"><SearchBox hint="Search your journal" value={jq} set={setJq}/><select aria-label="Filter by zone" value={jfilter} onChange={e=>setJfilter(e.target.value)}><option value="">All zones</option>{scopes.map(z=><option key={z.id} value={z.id}>{z.name}</option>)}</select></div>}
{!records.length&&ready?<div className="empty"><Art index={7}/><h2>Start your garden journal</h2><p>Pin a photo or a field note to a spot in the garden.</p><button className="primary" onClick={()=>edit()}><Plus/>Add first entry</button></div>:!journal.length&&records.length?<p>No entries match your search.</p>:<div className="gallery">{journal.map(e=><button key={e.id} onClick={()=>select({type:'entry',id:e.id})}>{e.photo?<img loading="lazy" src={e.photo} alt={e.title}/>:<Art index={findZone(e.area)?.art??8}/>}<div><Badge zone={e.area}/><small>{day(e.date)}</small></div><h3>{e.title}</h3><p>{e.notes}</p></button>)}</div>}
</div></section>}
{editor}
{enlarge&&<Modal close={()=>setEnlarge('')} big label="Journal photograph"><img className="largepic" src={enlarge} alt={record?.title||'Garden photograph'}/><a className="outline" href={enlarge} download="garden-photo.jpg"><Download/>Save photo</a></Modal>}
{info&&<Modal big={source>=0} label="Plan details and reference images" close={()=>setInfo(false)}>
{source<0?<><h2>About this plan</h2><p>The seven zones follow your current sketch. Their edges and the shoreline are approximate. The planting symbols, pool and paths follow the December 2019 Hortus Oasis landscape plan.</p><p>Colors, flowering, canopy cover and roof details are illustrative. The drawing’s 20-foot bar gives an estimated scale. The map shows the planned garden, with current observations pinned separately.</p><p>Plant names and quantities refer to the original legend. Linked species profiles come from the Florida Native Plant Society. A missing link does not indicate nonnative status.</p><h4>Source drawings</h4>{[4,5,0,1,3,2].map(i=><button className="minor" key={i} onClick={()=>setSource(i)}><FileText/>{references[i]}<ChevronRight/></button>)}</>:<><button className="plain" onClick={()=>setSource(-1)}><ChevronLeft/>All sources</button><h2>{references[source]}</h2><div className="scrollpic"><img src={source===5?'/drawing.webp':'/reference-'+source+'.webp'} alt={references[source]}/></div></>}
</Modal>}
{message&&<div className="toast" role="status"><Check/>{message}</div>}
</main>}
