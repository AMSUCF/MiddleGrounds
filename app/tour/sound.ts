import {birds,type Species} from '../birds/records'
import {callLevel,recording} from '../birds/calls'

export type SoundMode='ready'|'on'|'muted'|'error'
let muted=false // Remember a visitor’s choice across guide and tour navigation.
export const hearingRadius=68 // about fourteen feet on the drawing

export function listenAt(x:number,z:number,yaw:number,watching?:Species){
  if(watching)return {bird:watching,volume:1,pan:0}
  let distance=hearingRadius,bird:Species|undefined
  for(const candidate of birds){
    const d=Math.hypot(candidate.at[0]-x,candidate.at[2]-z)
    if(d<distance){bird=candidate;distance=d}
  }
  if(!bird)return
  const dx=bird.at[0]-x,dz=bird.at[2]-z
  // The listener follows Figment, even when the camera is behind him.
  const pan=.72*(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(distance,8)
  const t=Math.min(1,(hearingRadius-distance)/(hearingRadius-16))
  return {bird,volume:t*t*(3-2*t),pan}
}

type Voice={source:AudioBufferSourceNode,level:GainNode,pan:StereoPannerNode,at:number,volume:number,balance:number}
export type TourAudio=ReturnType<typeof tourAudio>

export function tourAudio(report:(mode:SoundMode)=>void,playing:(bird?:Species)=>void){
  const cache=new Map<string,AudioBuffer>(),pending=new Set<string>()
  const abort=new AbortController()
  let ctx:AudioContext|undefined,voice:Voice|undefined,current:Species|undefined
  let next=0,failed=false,disposed=false
  function status(){
    if(!disposed)report(muted?'muted':failed?'error':ctx?.state==='running'?'on':'ready')
  }
  function stop(){
    if(voice&&ctx){
      const now=ctx.currentTime
      voice.level.gain.setTargetAtTime(0,now,.025)
      voice.source.stop(now+.14)
      voice=undefined
      if(!disposed)playing()
    }
    next=0
    current=undefined
  }
  function unavailable(){
    if(disposed)return
    failed=true;stop();status()
  }
  function enable(){
    if(muted||disposed||failed)return
    try{
      if(!ctx){
        ctx=new AudioContext()
        ctx.onstatechange=status
      }
      if(ctx.state!=='running')void ctx.resume().then(status,unavailable)
      else status()
    }catch{unavailable()}
  }
  function replay(){
    muted=false;failed=false
    stop();enable()
  }
  function toggle(){
    if(ctx?.state==='running'&&!muted&&!failed){
      muted=true;stop();status()
    }else replay()
  }
  async function load(bird:Species,context:AudioContext){
    if(pending.has(bird.code))return
    pending.add(bird.code)
    try{
      const response=await fetch(recording(bird).src,{signal:abort.signal})
      if(!response.ok)throw new Error('Station recording unavailable')
      const audio=await context.decodeAudioData(await response.arrayBuffer())
      if(!disposed)cache.set(bird.code,audio)
    }catch{
      if(current===bird)unavailable()
    }finally{pending.delete(bird.code)}
  }
  function update(x:number,z:number,yaw:number,watching?:Species){
    if(!ctx||ctx.state!=='running'||muted||failed)return
    const heard=listenAt(x,z,yaw,watching)
    if(heard?.bird!==current)stop()
    if(!heard)return
    const {bird,volume,pan}=heard
    current=bird
    const buffer=cache.get(bird.code)
    if(!buffer){void load(bird,ctx);return}
    const now=ctx.currentTime
    if(!voice&&now>=next&&volume>.035){
      const source=ctx.createBufferSource(),level=ctx.createGain(),stereo=ctx.createStereoPanner()
      source.buffer=buffer
      level.gain.value=0
      stereo.pan.value=pan
      source.connect(level).connect(stereo).connect(ctx.destination)
      voice={source,level,pan:stereo,at:now,volume:0,balance:pan}
      source.onended=()=>{
        source.disconnect();level.disconnect();stereo.disconnect()
        if(voice?.source===source){voice=undefined;playing()}
      }
      source.start(now)
      next=now+buffer.duration+10+Math.random()*8
      playing(bird)
    }
    if(!voice)return
    if(volume!==voice.volume){
      voice.level.gain.setTargetAtTime(volume,now,.057)
      voice.volume=volume
    }
    if(pan!==voice.balance){
      voice.pan.pan.setTargetAtTime(pan,now,.06)
      voice.balance=pan
    }
    return {bird,level:callLevel(bird,now-voice.at)}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal:abort.signal})
  // A directly opened link can have its audio blocked until a gesture.
  // Walking and explicit sound controls can unlock it on touch or keyboard.
  queueMicrotask(()=>{
    if(!disposed&&navigator.userActivation?.hasBeenActive)enable()
    status()
  })
  return {update,enable,toggle,replay,stop,dispose(){
    disposed=true;abort.abort();stop();cache.clear()
    if(ctx){ctx.onstatechange=null;void ctx.close()}
  }}
}
