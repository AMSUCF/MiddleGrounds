import takes from './recordings.json'
import type {Species} from './records'

export function recording(bird:Species){
  const take=takes[bird.stationCode as keyof typeof takes]
  const date=new Date(take.detectedAt).toLocaleString('en-US',{
    month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/New_York'
  })
  return {src:'./calls/'+bird.stationCode+'.mp3',date,levels:take.levels}
}

// RMS envelope from the published audio, one sample per 25 ms. Use the
// playback clock so an idle bird keeps its bill closed between phrases.
export function callLevel(bird:Species,time:number){
  const {levels}=takes[bird.stationCode as keyof typeof takes]
  const frame=time*40,i=Math.floor(frame),mix=frame-i
  const at=(n:number)=>Number(levels[n]||0)
  return Math.max(0,((1-mix)*at(i)+mix*at(i+1)+.32*(at(i-1)+at(i+1))-1.7)/13.06)
}
