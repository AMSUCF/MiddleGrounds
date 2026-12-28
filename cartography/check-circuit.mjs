import {archAt,footprint,planterEdge} from '../app/tour/bed-layout.ts'
import {darkHose,tableHose,tapHose} from '../app/tour/hoses.ts'
import loop from '../app/garden-loop.json' with {type:'json'}
import front from '../app/front-walk.json' with {type:'json'}
import {circuit,halts,guide,duration,clockText,stopTime,angleBetween,arrivalTime,followView} from '../app/tour/circuit.ts'

// Test the actual animation clock both on Pages builds and in the browser.
// The browser route checks additionally use the scene's terrain and obstacles.
export function checkCircuit(){
  const messages=[]
  const beds=front.beds.map(footprint)
  const planters=[planterEdge(front.trough,front.troughTurn),planterEdge(front.coveredTrough,0)]
  const obstacles=[
    [...front.tap,.57],
    ...front.sprinklers.map(([x,z])=>[x,z,.79]),
    [...front.lawnFigure,3.14],front.nurseryBin,
    ...Object.values(front.towers).map(([x,z])=>[x,z,front.towerRadius]),front.obelisk.slice(0,3)
  ]
  const {walls,table,shelves,storage,ramp,approachPots}=loop.shed
  const [back,pool,depth,span]=walls
  const workyard=[walls,table,...shelves,...storage]
  const blocked=(x,z,gap)=>workyard.some(([u,v,w,d])=>
    Math.hypot(Math.max(0,u-x,x-u-w),Math.max(0,v-z,z-v-d))<gap)||
    approachPots.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+gap)
  if(ramp[0]<back+depth||table[1]+table[3]>pool)messages.push('Ramp or worktable faces the wrong way.')
  let sawGap=false,sawRamp=false
  const oak=loop.plants.find(p=>p.id==='canopy-oak')
  // A rectangular bounding box would reject the inside of an L and
  // would still miss points on the longer diagonal panel ends.
  for(const [i,[x,z]] of front.umbrellas.entries()){
    const b=beds.filter(s=>s.bed.arm)[i]
    if(!b||b.distance(x,z)<5.8||b.distance(x,z)>18)
      messages.push('Check umbrella '+i+' in the elbow of its raised bed.')
  }
  for(const [i,b] of beds.entries()){
    for(const {u,v} of b.contour){
      const [x,z]=b.world(u,v)
      if(beds.slice(i+1).some(other=>other.distance(x,z)<5.8)){
        messages.push('Narrow or overlapping bed aisle at '+b.bed.id)
        break
      }
    }
  }
  for(let s=0;s<circuit.length;s+=.2){
    const {x,z}=circuit.point(s)
    const reaches=([u,,v])=>Math.hypot(x-u,z-v)<2.23
    if((x>750&&x<810&&z>590&&z<612&&tableHose.points.some(reaches))||
        (x>380&&x<415&&z>840&&z<862&&(tapHose.points.some(reaches)||darkHose.points.some(reaches)))){
      messages.push('Figment steps into the coiled hose at '+[x,z].map(Math.round).join(', '))
      break
    }
    if(x>740&&z>535&&z<717){
      if(blocked(x,z,2.5))messages.push('Figment reaches the shed, table or pots.')
      if(x<back&&Math.abs(z-pool-span/2)<2)sawGap=true
      if(x>ramp[0]+ramp[2]&&Math.abs(z-ramp[1]-ramp[3]/2)<2)sawRamp=true
    }
    if(x>455||z<785||z>1182)continue
    const {x:edge,z:start,width,count,drift,lamp}=front.edging
    const index=((x-edge)*drift+(z-start)*width)/(drift*drift+width*width)
    const [u,v]=archAt(front.edging,Math.max(0,Math.min(count,index)))
    if(Math.hypot(x-u,z-v)<2.46||
        Math.hypot(x-lamp[0],z-lamp[1])<2.65){
      messages.push('Figment meets the metal border or its lamp.')
      break
    }
    if(planters.some(edge=>edge(x,z)<2.54)||obstacles.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+2.54)){
      messages.push('Figment brushes a sprinkler, figure or planter by '+[x,z].map(Math.round).join(', '))
      break
    }
    const hit=beds.find(b=>b.distance(x,z)<2.5)
    if(hit){
      messages.push('Figment reaches the rim of '+hit.bed.id)
      break
    }
  }
  if(!sawGap||!sawRamp)messages.push('Walk must pass both sides of the shed.')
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
      if(obstacles.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+1.9))
        messages.push('Camera brushes a sprinkler, figure or planter at '+t)
      if(planters.some(edge=>edge(x,z)<1.9))
        messages.push('Camera reaches the slotted planter at '+t)
      if(x>740&&z>535&&z<718){
        if(x<753||blocked(x,z,1.55))messages.push('Camera reaches an obstruction in the shed aisle at '+t)
      }
      if(x<420&&z>800&&z<1152){
        for(const b of beds){
          if((b.bed.kind==='tomato'||b.bed.kind==='wire')&&b.distance(x,z)<1.6)
            messages.push('Camera reaches the mesh at '+b.bed.id+' at '+t)
        }
        if(front.umbrellas.some(([u,v])=>Math.hypot(x-u,z-v)<5.5))
          messages.push('Camera reaches a steel trellis at '+t)
      }
      if(Math.hypot(x-oak.x,z-oak.y)<8.1)messages.push('Camera inside the forked oak at '+t)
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
