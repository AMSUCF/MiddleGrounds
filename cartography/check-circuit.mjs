import {circuit,halts,guide,duration,clockText,stopTime} from '../app/tour/circuit.ts'

// Test the actual animation clock both on Pages builds and in the browser.
// The browser route checks additionally use the scene's terrain and obstacles.
export function checkCircuit(){
  const messages=[]
  const first=circuit.point(0),end=circuit.point(circuit.length)
  if(first.x!==end.x||first.z!==end.z)messages.push('Guided walk does not return to front door.')
  if(new Set(halts.map(h=>h.id)).size!==halts.length)messages.push('Duplicate tour stop.')
  if(!Number.isFinite(duration)||duration<=0)return ['Invalid walk duration.']
  const jump=guide(),stroll=guide()
  for(let t=0;t<duration;t+=.375){
    const slider=jump(0,{hold:true,pace:1,scrub:t})
    const clock=stroll(t===0?0:.375,{hold:false,pace:1})
    if(![clock.x,clock.z,clock.heading,clock.look].every(Number.isFinite)){
      messages.push('Invalid walk position at '+clockText(t));break
    }
    if(slider.x!==clock.x||slider.z!==clock.z||slider.index!==clock.index||slider.blend!==clock.blend){
      messages.push('Time slider differs from playback at '+clockText(t));break
    }
  }
  for(const scrub of [duration,Number(duration.toFixed(12)),duration-.00001])
    if(!jump(0,{hold:true,pace:1,scrub}).complete)messages.push('End of slider is not the front door')
  for(const pace of [1,1.5,2]){
    const tick=guide(),controls={pace,hold:false}
    let next=0,finished=false
    for(let i=0;i<=Math.ceil(duration/(.047*pace));i++){
      const v=tick(.047,controls)
      if(v.index===next&&v.showing&&v.blend===1)next++
      if(v.complete){finished=true;break}
    }
    if(!finished||next!==halts.length)messages.push('Playback speed '+pace+' missed a stop.')
    for(let n=0;n<halts.length;n++){
      const arrival=tick(0,{hold:true,pace,seek:n}),pause=tick(2,{hold:true,pace})
      if(arrival.index!==n||pause.index!==n||arrival.time!==stopTime(n)||arrival.progress!==pause.progress||pause.blend!==1)
        messages.push('Seek or pause failed at '+n)
    }
  }
  return messages
}
