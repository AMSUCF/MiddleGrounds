import front from '../app/front-walk.json' with {type:'json'}
import {circuit,halts,guide,duration,clockText,stopTime,angleBetween,arrivalTime,followView} from '../app/tour/circuit.ts'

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
    if(slider.x!==clock.x||slider.z!==clock.z||slider.index!==clock.index||slider.look!==clock.look||slider.heading!==clock.heading||slider.blend!==clock.blend){
      messages.push('Time slider differs from playback at '+clockText(t));break
    }
  }
  for(const scrub of [duration,Number(duration.toFixed(12)),duration-.00001])
    if(!jump(0,{hold:true,pace:1,scrub}).complete)messages.push('End of slider is not the front door')
  // Include tight reversals at the herb towers, pool gate and dock.
  // Track speed is in radians per second of the authored 1x walk.
  let prior=jump(0,{hold:true,pace:1,scrub:0})
  for(let t=1/30;t<duration;t+=1/30){
    const next=jump(0,{hold:true,pace:1,scrub:t})
    if(Math.abs(angleBetween(prior.look,next.look))*30>.77||
       Math.abs(angleBetween(prior.heading,next.heading))*30>2.69){
      messages.push('Fast camera or dog turn at '+clockText(t));break
    }
    if(!next.showing)for(const mobile of [true,false]){
      // The guided camera must physically clear the hard edges, even
      // if a foreground fade could hide the obstruction at this angle.
      const key=halts[next.index]?.id
      const {pitch,distance}=followView(next.x,next.z,key,mobile)
      const d=distance*Math.cos(pitch),x=next.x-d*Math.sin(next.look),z=next.z+d*Math.cos(next.look)
      for(const [u,v] of Object.values(front.towers)){
        if(Math.hypot(x-u,z-v)<8.42)messages.push('Camera grazes a strawberry tower at '+t)
      }
      if(key==='metal'&&(x<267||x>277))messages.push('Camera outside the tomato aisle at '+t)
      if(Math.hypot(x-390,z-837)<8.1)messages.push('Camera inside the forked oak at '+t)
      if(x>680&&x<715&&z>310&&z<352){
        for(const u of [690,705])for(const v of [321,342])
          if(Math.hypot(x-u,z-v)<1.53)messages.push('Camera meets a stair post at '+t)
      }
    }
    if(messages.length)break
    prior=next
  }
  for(let i=1;i<halts.length;i++){
    if(halts[i].distance!==halts[i-1].distance&&arrivalTime(i)-arrivalTime(i-1)<7.17)
      messages.push('Short walking shot before '+halts[i].id)
  }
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
