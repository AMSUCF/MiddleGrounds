import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,AudioLines,ChevronLeft,ChevronRight,PawPrint,Radio} from 'lucide-react'
import {areaName} from '../model'
import {birds,count,months,range,stationURL,type Species} from './records'
import {recent} from './recent'
import {recording} from './calls'
import {Viewer} from './viewer'
import './guide.css'

function Recording({bird,player}:{bird:Species,player:React.RefObject<HTMLAudioElement|null>}){
  const {date,src}=recording(bird)
  const [error,fail]=useState(false)
  useEffect(()=>{
    const clip=player.current!
    const pause=()=>{if(document.hidden)clip.pause()}
    document.addEventListener('visibilitychange',pause)
    return ()=>{clip.pause();document.removeEventListener('visibilitychange',pause)}
  },[player])
  return <div className="station-recording">
    <div><AudioLines/><strong>Station recording</strong><small>{date}</small></div>
    <audio ref={player} aria-label={bird.name+' at Middle Grounds'} controls preload="none"
      src={src} onError={()=>fail(true)}/>
    {error&&<small role="status">This recording couldn’t play. <a href={src}>Open the audio file</a></small>}
  </div>
}

function Chart({bird}:{bird:Species}){
  const peak=Math.max(...bird.monthly)
  const [index,select]=useState(bird.monthly.indexOf(peak))
  return <section className="bird-chart" aria-label={bird.name+' historical sound detections'}>
    <div><strong>Monthly history</strong>
      <span aria-live="polite">{months[index].label} · {months[index].missing?'No station data':count(bird.monthly[index])}</span>
    </div>
    <div className="month-bars">
      {months.map(({label,missing},i)=>{
        const value=missing?'No station data':count(bird.monthly[i])+' detections'
        return <button key={label} aria-pressed={index===i} aria-label={label+', '+value}
          onFocus={()=>select(i)} onClick={()=>select(i)} onPointerEnter={()=>select(i)}>
          <span className={missing?'gap-month':''} style={{height:missing?'100%':(bird.monthly[i]/peak)*100+'%'}}/>
        </button>
      })}
    </div>
    <div className="month-axis">{months.map(({label},i)=><span key={i}>{label[0]}</span>)}</div>
    <div className="month-years">{months.map(({label},i)=>i===0||label.startsWith('Jan')?
      <span key={label} style={{flex:months.filter(m=>m.label.endsWith(label.slice(-4))).length}}>{label.slice(-4)}</span>:null)}</div>
    <small>{range}. Stripes mark months without station data.</small>
  </section>
}

export default function Birds({selected}:{selected:string}){
  const bird=birds.find(b=>b.code===selected)??birds[0]
  const player=useRef<HTMLAudioElement>(null)
  const [day,setDay]=useState<Awaited<ReturnType<typeof recent>>>()
  const [period,choose]=useState<'history'|'loading'|'day'|'error'>('history')
  const current=period==='day'?day:undefined
  const ranking=current?.ranked??birds
  const index=ranking.findIndex(b=>b.code===bird.code)
  async function lastDay(){
    if(day&&Date.now()-day.at<60000){choose('day');return}
    choose('loading')
    try{
      setDay(await recent())
      choose('day')
    }catch{
      choose('error')
    }
  }
  return <article className="wrap bird-guide">
    <header>
      <div><span className="eyebrow"><AudioLines/>BirdWeather · Station 14976</span>
        <h1>Birds of Middle Grounds</h1></div>
      <div><a href={stationURL} className="inline-link" target="_blank" rel="noreferrer">Open BirdWeather <ArrowUpRight/></a>
        <small>{range}</small></div>
    </header>
    <div className="bird-layout">
      <section className="portrait">
        <div className="portrait-title">
          <div aria-live="polite"><h2>{bird.name}</h2><i>{bird.scientific}</i></div>
          <a className="circle" href={ranking[(index+birds.length-1)%birds.length].guide} aria-label="Previous bird"><ChevronLeft/></a>
          <a className="circle" href={ranking[(index+1)%birds.length].guide} aria-label="Next bird"><ChevronRight/></a>
        </div>
        <Viewer bird={bird} player={player}/>
        <Recording key={bird.code} bird={bird} player={player}/>
        <p>{bird.fieldMark} <a className="field-guide" href={bird.reference} target="_blank" rel="noreferrer">Cornell Lab <ArrowUpRight/></a></p>
        <div className="bird-jump">
          <a className="btn" href={bird.tour}><PawPrint/>Find with Figment</a>
          <small>{areaName(bird.area)} · {bird.place}<br/>Illustrative perch in the 3D tour</small>
        </div>
      </section>
      <section className="bird-list">
        <h2>Most often heard</h2>
        <p>The garden’s owner confirmed all seven species. BirdWeather counts sound detections, so one bird can be counted many times.</p>
        <div className="bird-period">
          <button aria-pressed={!current} disabled={period==='loading'} onClick={()=>choose('history')}>Station history</button>
          <button aria-pressed={!!current} disabled={period==='loading'} onClick={lastDay}><Radio/>Last 24 hours</button>
        </div>
        <small role="status">{period==='loading'?'Checking BirdWeather…':
          period==='error'?'BirdWeather is unavailable. Showing the saved history.':
          current?current.empty?'No station data for the last 24 hours.':
          'Among these seven · '+new Date(current.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short',timeZone:'America/New_York'}):
          'Sound detections · '+range}</small>
        <div className="station-list">
          {ranking.map((b,i)=><a href={b.guide} key={b.code} aria-current={bird===b?'true':undefined}
            onClick={()=>{if(matchMedia('(max-width: 800px)').matches)window.scrollTo(0,0)}}>
            <span style={{background:b.wash,color:b.ink}}>{i+1}</span>
            {b.name}<strong>{current?.empty?'—':count(b.count)}</strong>
          </a>)}
        </div>
        <Chart key={bird.code} bird={bird}/>
      </section>
    </div>
  </article>
}
