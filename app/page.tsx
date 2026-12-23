import {lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore} from 'react'
import {ArrowLeft, ArrowRight, ArrowUpRight, Bird, Box, ChevronLeft, ChevronRight, CirclePlay, Flower2, Map as MapIcon, MapPin, Menu, PawPrint, Play, Sprout, X} from 'lucide-react'
import {areaName, covers, findItem, mapPath, photo, tourOrder, tourPath, zone} from './model'
import {Modal} from './modal'
import {Entrance} from './entrance'
import {Guide} from './guide'
import {Atlas} from './atlas'

const Tour = lazy(()=>import('./tour/tour'))
const Birds = lazy(()=>import('./birds/guide'))
const sections = [['home','Home'],['map','Garden map'],['plants','Plant guide'],['birds','Birds'],['pollinators','Pollinators'],['about','About']]
const subscribe = (listener:()=>void) => {
  window.addEventListener('hashchange',listener)
  return () => window.removeEventListener('hashchange',listener)
}
function Header({page}:{page:string}) {
  const [open,setOpen]=useState(false)
  return <header className="top"><div className="wrap top-in">
    <a className="brand" href="#home"><img src="./favicon.svg" alt="" width="43" height="43"/>Middle Grounds</a>
    <nav className={open?'open':''} aria-label="Main">{sections.map(([id,label])=>
      <a key={id} href={'#'+id} onClick={()=>setOpen(false)} aria-current={page===id?'page':undefined}>{label}</a>)}</nav>
    <a className="btn top-tour" href="#tour"><PawPrint/>3D tour</a>
    <button className="hamburger" aria-expanded={open} aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div></header>
}

const slides=[
  ['yard-gulf-yellow','gulf','The silver-spotted underside of a Gulf Fritillary feeding on a yellow flower'],
  ['walk','H','Figment, a tan Chihuahua in a green harness, following the mulched path'],
  ['heron','J','The metal heron between flowers and the front border'],
  ['beds','M','Copper-colored raised beds below Spanish moss'],
  ['carambola','F','Star fruit ripening beside the house'],
  ['lakeside','L','Palmettos and cypress at the water’s edge'],
  ['back','L','The wooden boardwalk over the lily pads']
]
function Home({film}:{film:()=>void}){
  const [slide,setSlide]=useState(0)
  const [image,id,alt]=slides[slide]
  const strip=useRef<HTMLDivElement>(null)
  function scroll(by:number){
    const el=strip.current!
    const step=(el.children[1] as HTMLElement).offsetLeft-(el.children[0] as HTMLElement).offsetLeft
    const left = by<0 && el.scrollLeft<4 ? el.scrollWidth :
      by>0 && el.scrollLeft+el.clientWidth>=el.scrollWidth-4 ? 0 : el.scrollLeft+step*by
    el.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  return <>
    <section className="hero">
      <img key={image} fetchPriority="high" className="hero-image" src={photo(image)} alt={alt}/>
      <div className="hero-dim"/>
      <div className="wrap hero-in">
        <div className="intro">
          <span className="eyebrow"><Sprout/> A Florida native landscape</span>
          <h1>Middle<br/>Grounds</h1>
          <p>Follow Figment, a little tan Chihuahua, from the front steps to the water’s edge.</p>
          <div className="actions">
            <a className="btn sun" href="#tour"><PawPrint/>Start 3D tour<ArrowRight/></a>
            <button className="watch" onClick={film}><span><Play fill="currentColor"/></span>Watch the walk</button>
          </div>
        </div>
        <div className="slides">
          <a href={id==='gulf'?'#pollinators/gulf/gulf-yellow':mapPath(id)} aria-live="polite">
            {id==='gulf'?<><Flower2/>Gulf Fritillary</>:<><MapPin/>{areaName(id)}</>}
          </a>
          <button className="circle" aria-label="Previous photograph" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}><ChevronLeft/></button>
          <button className="circle" aria-label="Next photograph" onClick={()=>setSlide((slide+1)%slides.length)}><ChevronRight/></button>
        </div>
      </div>
    </section>
    <section className="wrap explore">
      <div className="row-title"><h2>Explore the garden</h2>
        <a className="inline-link" href="#map"><MapIcon/>View full map</a>
        <button className="circle" aria-label="Previous area" onClick={()=>scroll(-1)}><ArrowLeft/></button>
        <button className="circle" aria-label="Next area" onClick={()=>scroll(1)}><ArrowRight/></button>
      </div>
      <div className="rail" ref={strip}>{['L','H','F','J','W','T','M'].map(id=>
        <a className="area-card" key={id} href={mapPath(id)}>
          <img loading="lazy" src={photo(covers[id])} alt=""/>
          <span>{areaName(id)}<ArrowUpRight/></span>
        </a>)}</div>
      <a className="small-map inline-link" href="#map"><MapIcon/>View full map</a>
      <section className="spotlight">
        <div><span className="eyebrow">Plant guide</span><h2>What’s growing here?</h2>
          <p>Find a plant by its leaves, flowers or fruit. Explore mapped plants and dated photographs from the garden album.</p>
          <a className="inline-link" href="#plants">Browse the guide <ArrowRight/></a>
        </div>
        {['coontie','princess','banana'].map(id=>{
          const item=findItem(id)!
          return <a className="plant-intro" key={id} href={tourPath(item.zone,id)} aria-label={'3D close-up of '+item.name}>
            <img src={photo(id)} alt="" loading="lazy"/><span><Box/>{item.name}</span>
          </a>
        })}
      </section>
      <div className="home-guides">
        <a href="#birds">
          <img loading="lazy" src={photo('yard-cranes-beds')} alt="Two Sandhill Cranes beside a raised garden bed"/>
          <div><h2>Birds</h2><p>Listen to calls recorded here and follow the cranes through the Meadow.</p>
            <span className="inline-link"><Bird/>Bird guide <ArrowRight/></span></div>
        </a>
        <a href="#pollinators">
          <img loading="lazy" src={photo('yard-gulf')} alt="A Gulf Fritillary on a bright pink zinnia"/>
          <div><h2>Pollinators</h2><p>Turn a butterfly to see both sides of its wings or watch a bee feed.</p>
            <span className="inline-link"><Flower2/>Pollinator guide <ArrowRight/></span></div>
        </a>
      </div>
    </section>
  </>
}
function About({film}:{film:()=>void}){
  return <article className="wrap about">
    <div><span className="eyebrow">About the garden</span><h1>Middle Grounds</h1>
      <p>Middle Grounds is a lakeside garden in Florida. Native plants grow alongside ornamentals, kitchen herbs and fruit trees. <a href="#tour/H/figment">Meet Figment</a>, the 5½-pound Chihuahua in the avocado-print harness. She knows these paths well.</p>
      <p>Two walks on December 22, 2026 take us from the street to the dock and back. The walks, flower close-ups and photographs of the garden on the same day inform this tour. The <a href="#birds">bird</a> and <a href="#pollinators">pollinator</a> guides also draw on photographs from earlier years.</p>
      <button className="inline-link" onClick={film}><CirclePlay/>Watch the walk · 52 seconds</button>
      <h2>Reading the garden</h2>
      <p>The <a href="#map">garden map</a> and <a href="#tour">3D tour</a> share a drawing of seven areas from the street to the lake. The walks establish the layout. Earlier photographs add seasonal flowers, fruit and visits from wildlife. The slopes, distances and positions of individual plants are estimates.</p>
      <p>The <a href="#plants">plant guide</a> distinguishes identifications, likely matches and open questions. Dated album entries without a known planting spot stay off the map. Follow the links in individual records to compare the garden photographs with descriptions from the Florida Native Plant Society and university extension guides. A Florida native label applies to the species. The origins of individual garden plants can vary.</p>
    </div>
    <figure><img src={photo('dock-dog')} alt="Figment standing beside the dock bench"/><figcaption>Figment on the dock · Garden loop, 9:22</figcaption></figure>
  </article>
}
export default function Garden(){
  const hash=useSyncExternalStore(subscribe,()=>location.hash)
  const [raw,section='',pin='']=hash.slice(1).split('/')
  const page=raw==='tour'||sections.some(([id])=>id===raw)?raw:'home'
  const [film,setFilm]=useState(false)
  useEffect(()=>{
    document.title=(page==='home'?'':page==='tour'?'3D tour with Figment · ':sections.find(([id])=>id===page)![1]+' · ')+'Middle Grounds'
    window.scrollTo(0,0)
  },[page])
  if(page==='tour')return <Suspense fallback={<Entrance area={zone(section)??tourOrder[0]}/>}>
    <Tour area={zone(section)??tourOrder[0]} target={pin}/>
  </Suspense>
  return <><Header page={page} key={page}/><main>
    {page==='map'?<Atlas section={zone(section)?.id??''} pin={pin}/>:
      page==='plants'?<Guide selected={section}/>:
      page==='birds'||page==='pollinators'?<Suspense fallback={<div className="loader">Opening the wildlife guide…</div>}><Birds selected={section} chosen={pin} insects={page==='pollinators'}/></Suspense>:
      page==='about'?<About film={()=>setFilm(true)}/>:<Home film={()=>setFilm(true)}/>}
    {film&&<Modal label="Garden walk highlights" film close={()=>setFilm(false)}>
      <video src="./walk.mp4" controls autoPlay muted playsInline aria-label="Silent highlights of both garden walks"/>
    </Modal>}
  </main>{page!=='map'&&<footer><div className="wrap"><a href="#home">Middle Grounds</a>
    <a href={tourPath('H')}>Walk the garden <ArrowUpRight/></a></div></footer>}</>
}
