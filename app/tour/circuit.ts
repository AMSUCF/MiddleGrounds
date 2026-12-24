// Walking coordinates are distinct from the subject and the close-up lens.
// One continuous path. The dock has a single entrance, so make a small
// turn by the bench, come back over the boards and continue around the house.
type Mark=[number,number,...string[]]
const route:Mark[]=[
  [642,844],[642,858,'stone-post'],[642,901,'purple-stars'],
  [640,920,'figure'],[603,920,'camellia','camellia-frog'],[559,920,'rock'],[507,934],
  [478,971],[452,1051],[435,1099],[383,1124],[354,1138,'sandhill'],
  [334,1148,'pair'],[315,1159,'sunshine-mimosa','owl'],[299,1167,'rebwoo'],
  [280,1173,'ginger'],[260,1160,'gulf'],[260,1144],[271.6,1136],[271.6,1110,'fruit-truss'],
  [274,1106.6],[289,1106.6,'metal'],[333,1106.6],[352,1106.6,'monarch'],
  [356,1112,'lobed','peacock'],[356,1121,'rosemary'],[359,1111],
  [350,1060,'ripe-berry'],[350,1042,'tower-berries'],[350,988,'tiger'],
  [377,986],[377,940,'sage','banded'],[377,904,'trailing'],[377,879,'daisy'],
  [377,831,'blujay'],[399,823,'white-rabbit','canopy-oak','hoop'],[402,802],
  [383,783,'porterweed','white-spire'],[353,747,'trays'],
  [348,720,'pentas','spicebush'],[349,688,'cream-pink'],[353,675],[379,658,'coral-cup'],
  [414,631,'lavender-buds'],[426,599],[426,579,'buddha'],[424,564,'rouge','dish'],
  [417,548,'bath-pepper'],[415,532,'stone-cluster'],[418,505,'gargoyle'],
  [440,478,'bumble'],[465,459,'carwre'],[474,418,'zebra'],
  [478,367,'tail'],[491,333,'white-cluster','planter-face'],[496,313,'frog'],
  [494,280,'seat','pine'],[519,279],[564,285],[614,288],[660,286],[691,285],
  [712,285,'steps'],[714,306],[714,331],[679,331],[663,354],
  [667,373,'screen','moon-orchid'],[647,355],[663,332],[714,332],[714,303],[714,274,'purple-fans'],
  [714,247,'threshold'],[715,232,'blue-pot'],[715,207,'pier'],[733,185],
  [743,159,'fiscro','boathouse'],[743,107,'water-lily'],[742,82],[727,61],[701,57,'dock'],
  [717,65],[740,90],[742,142],[736,181],[714,207],[714,250],
  [714,285],[759,293],[792,314],[817,351,'fan'],[826,402,'princess'],
  [826,447],[821,476,'dove','gray'],[819,491,'tuftit','grackle'],
  [820,507,'pied'],[825,534,'yellow-heads','multi','orange-rays'],[823,565],
  [809,578,'nursery','racks','potting'],[817,586,'reshaw','red-pots'],[842,594],
  [849,622,'store'],[852,673,'banana'],[839,727,'carambola'],[829,763,'beautyberry'],
  [822,787,'cherry'],[809,826,'spike'],[800,870,'arch'],[798,895,'rabbit'],
  [829,919],[847,953],[831,982],[782,997],[726,1006,'heron-bird','pigeon'],
  [696,987,'coontie','bowl'],[747,977,'heron'],[777,947],[776,895],
  [753,890],[731,883],[709,876,'norcar'],[687,873],[665,873],[642,873],[642,844]
]
export type Halt={id:string,distance:number}
export type Location={x:number,z:number}
// Round each corner inside the adjacent legs. A global cubic spline can
// overshoot the dock rail. Resample by length for a steady walking pace.
function trace(){
  const samples:(Location&{distance:number})[]=[],stops:Halt[]=[]
  let length=0
  function append(x:number,z:number){
    const prev=samples.at(-1)
    if(prev){
      const d=Math.hypot(x-prev.x,z-prev.z)
      if(d<.00001)return
      length+=d
    }
    samples.push({x,z,distance:length})
  }
  for(let i=0;i<route.length;i++){
    const [x,z,...ids]=route[i]
    if(i===0||i===route.length-1){append(x,z);continue}
    const [a,b]=route[i-1],[c,d]=route[i+1]
    const left=Math.hypot(a-x,b-z),right=Math.hypot(c-x,d-z)
    const radius=Math.min(13,.42*left,.42*right)
    const steps=2*Math.ceil(radius)
    for(let j=0;j<=steps;j++){
      const t=j/steps,u=radius*(1-t)**2/left,v=radius*t*t/right
      append(x+(a-x)*u+(c-x)*v,z+(b-z)*u+(d-z)*v)
      if(j===steps/2)for(const id of ids)stops.push({id,distance:length})
    }
  }
  function point(s:number){
    let lo=0,hi=samples.length-1
    while(lo+1<hi){
      const mid=(lo+hi)>>1
      if(samples[mid].distance<s)lo=mid
      else hi=mid
    }
    const a=samples[lo],b=samples[hi]
    const f=Math.min(1,Math.max(0,(s-a.distance)/(b.distance-a.distance)))
    return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}
  }
  function tangent(s:number,r=2){
    const a=point(s-r),b=point(s+r)
    return Math.atan2(b.x-a.x,a.z-b.z)
  }
  return {stops,length,point,tangent}
}
export const circuit=trace()
export const halts=circuit.stops
export const animalCode=(id:string)=>id==='heron-bird'?'heron':id==='heron'?'':id
const still=5.3,blend=1.23
export interface Playback {
  hold:boolean
  pace:number
  seek?:number
  scrub?:number
  exit?:boolean
}
export type WalkState={time:number,index:number,showing:boolean,hold:boolean,complete:boolean,pace:number}
export const ease=(v:number)=>v<0?0:v>=1?1:v*v*(3-2*v)
export const angleBetween=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))

// Build a clock once from the route. Propagate braking limits back from
// turns, steps and stops, so a scrub and an uninterrupted walk agree even
// on a slow device. Distances are measured along the rounded polyline.
function schedule(){
  let time=1.8,from=0
  const accel=33
  return [...halts,{id:'',distance:circuit.length}].map(({distance,id})=>{
    const n=Math.max(2,Math.ceil((distance-from)*1.6)),ds=(distance-from)/n
    const start=time
    const speeds=Array.from({length:n+1},(_,i)=>{
      if(!i||i===n)return 0
      const s=from+i*ds,{x,z}=circuit.point(s)
      const bend=Math.abs(angleBetween(circuit.tangent(s-5),circuit.tangent(s+5)))
      return z<345&&z>244&&x>677&&x<731?9.4:Math.max(10.5,23-8*bend)
    })
    for(let i=1;i<=n;i++)speeds[i]=Math.min(speeds[i],Math.sqrt(speeds[i-1]**2+2*accel*ds))
    for(let i=n-1;i>=0;i--)speeds[i]=Math.min(speeds[i],Math.sqrt(speeds[i+1]**2+2*accel*ds))
    const times=[start]
    for(let i=0;i<n;i++){
      if(ds)time+=2*ds/(speeds[i]+speeds[i+1])
      times.push(time)
    }
    // Leave a readable stretch of walking between fades, even in the
    // short aisles. Consecutive studies at the same spot cut directly.
    const stretch=ds?Math.max(1,1.89/(time-start)):1
    time=start+(time-start)*stretch
    const arrive=time,origin=from
    if(id)time+=still
    from=distance
    function at(seconds:number){
      if(seconds>=arrive)return distance
      if(seconds<=start)return origin
      seconds=start+(seconds-start)/stretch
      let left=0,right=n
      while(left+1<right){
        const m=(left+right)>>1
        if(times[m]<seconds)left=m
        else right=m
      }
      const dt=seconds-times[left],a=(speeds[right]-speeds[left])/(times[right]-times[left])
      return origin+left*ds+dt*(speeds[left]+.5*a*dt)
    }
    return {id,arrive,end:time,at}
  })
}
const legs=schedule()
export const duration=legs.at(-1)!.end
export const arrivalTime=(index:number)=>legs[Math.min(halts.length-1,Math.max(0,index))].arrive
export const stopTime=(index:number)=>arrivalTime(index)+blend+.001
export const clockText=(t:number)=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

// Work in time, not distance. At a switchback the chord through the
// rounded corner can be almost zero. Unwrap the angle first, spread a
// reversal across the rest at the bench and ease into it on both sides.
// The same track drives a slow device, 2x playback and a direct seek.
function bearings(){
  const hz=24,n=Math.ceil(duration*hz)
  const raw=new Float64Array(n+1)
  let k=0
  for(let i=0;i<=n;i++){
    const t=i/hz
    while(t>=legs[k].end&&k<legs.length-1)k++
    const s=legs[k].at(t),a=circuit.tangent(s,1.65)
    raw[i]=i?raw[i-1]+angleBetween(raw[i-1],a):a
  }
  // A paused dog can turn around while the close-up is on screen.
  // Extend the entry and exit bearings into the pause to avoid swinging
  // across a bed just before a cut, or looking backwards on departure.
  for(let i=0;i<halts.length;i++){
    const a=Math.round(legs[i].arrive*hz)
    while(i+1<halts.length&&halts[i+1].distance===halts[i].distance)i++
    const b=Math.round(legs[i].end*hz)
    const enter=raw[a-9],exit=raw[b+9]
    for(let j=a-9;j<=b+9;j++)raw[j]=enter+(exit-enter)*ease((j-a)/(b-a))
  }
  function smooth(values:Float64Array,r:number){
    const result=new Float64Array(values.length)
    let sum=values[0]*(r+1)
    for(let i=1;i<=r;i++)sum+=values[i]
    for(let i=0;i<=n;i++){
      result[i]=sum/(2*r+1)
      sum+=values[Math.min(n,i+r+1)]-values[Math.max(0,i-r)]
    }
    return result
  }
  function limited(input:Float64Array,speed:number){
    const max=speed/hz
    const out=input.slice(),back=input.slice()
    const cap=(from:number,to:number)=>from+Math.max(-max,Math.min(max,to-from))
    for(let i=1;i<=n;i++)out[i]=cap(out[i-1],input[i])
    for(let i=n-1;i>=0;i--)back[i]=cap(back[i+1],input[i])
    for(let i=0;i<=n;i++)out[i]=(out[i]+back[i])*.5
    return out
  }
  const dog=smooth(limited(smooth(raw,2),2.68),2)
  // The camera cannot swing through the tall tomatoes or the rolled
  // steel rim as the dog leaves the wire trellis. Pan down the aisle
  // from the last open corner and turn later than Figment on this bend.
  const metal=legs.findIndex(l=>l.id==='metal')
  const enter=legs[metal-1].end,leave=legs[metal].arrive
  const forward=Math.round(raw[Math.round(enter*hz)]/(2*Math.PI))*2*Math.PI
  for(let i=Math.floor((enter-1.5)*hz);i<=(leave+1.5)*hz;i++){
    const angle=.027+.996*ease((i/hz-enter-.21)/(leave-enter))
    raw[i]=forward+angle
  }
  // Sight along the middle of the gap between the copper beds as the
  // cranes forage on the north side. The small offset keeps the lens
  // clear of their backs as well as the leaves on the opposite rim.
  const crossing=legs.findIndex(l=>l.id==='monarch')
  const from=legs[crossing-1].end,to=legs[crossing].arrive
  for(let i=Math.floor((from-.67)*hz);i<=(to+1.1)*hz;i++){
    const t=i/hz
    raw[i]-=.081*ease((t-from+.67)/.921)*ease((to+1.1-t)/.963)
  }
  // Keep the lens in the brick aisle until the tower has passed.
  // Beginning the pan with Figment puts it inside the red pockets,
  // particularly with the longer camera distance on narrow screens.
  const terrace=legs.find(l=>l.id==='tiger')!.arrive
  for(let i=Math.floor((terrace-3.81)*hz);i<=(terrace+1.68)*hz;i++){
    const home=Math.round(raw[i]/(2*Math.PI))*2*Math.PI
    raw[i]=home-.038+.187*ease((i/hz-terrace-.128)/1.673)
  }
  // From the opposite side of the trunk, keep looking toward the
  // driveway until the rabbit comes into view.
  const rabbit=legs.find(l=>l.id==='white-rabbit')!.arrive
  for(let i=Math.floor((rabbit-2.75)*hz);i<=(rabbit+1.641)*hz;i++){
    const home=Math.round(raw[i]/(2*Math.PI))*2*Math.PI
    raw[i]=home+.806+.518*ease((i/hz-rabbit+2.25)/1.818)
  }
  // Start on the door side of the oak after the trellis study. Turning
  // the camera behind the dog here would pass through the forked trunk.
  const oak=legs.find(l=>l.id==='hoop')!.end
  for(let i=Math.floor((oak-1.87)*hz);i<=(oak+1.651)*hz;i++){
    const a=i/hz-oak
    const home=Math.round(raw[i]/(2*Math.PI))*2*Math.PI
    raw[i]=home-.414-.329*ease((a-.616)/1.576)
  }
  const lens=smooth(smooth(limited(smooth(raw,13),.76),9),8)
  function sample(values:Float64Array,time:number){
    const f=Math.max(0,Math.min(n,time*hz)),i=Math.min(n-1,Math.floor(f))
    return values[i]+(f-i)*(values[i+1]-values[i])
  }
  return (t:number)=>({heading:sample(dog,t),look:sample(lens,t+.157)})
}
const bearing=bearings()

// On tight treads the outside of a normal following arc runs straight
// through the rail cap. Raise the camera gently and shorten its reach
// before the turn, using the same physical clearance on narrow screens.
export function followView(x:number,z:number,next:string,mobile:boolean){
  if(next==='metal'||next==='fruit-truss')return {distance:18.82,pitch:.555,ahead:4.29}
  // Come a little higher in the confined gaps between the oak and
  // the two hanging feeders, and between the fan palm and the hedge.
  if(next==='white-rabbit'||next==='porterweed')return {distance:mobile?22.3:20.26,pitch:.571,ahead:4.813}
  if(next==='fan'||next==='tower-berries')return {distance:mobile?23:20.631,pitch:.523,ahead:5.217}
  const base=25.7*(mobile?1.094:.892)
  const ramp=(v:number,a:number,b:number)=>ease((v-a)/(b-a))
  const bend=ramp(x,652,681)*ramp(x,756,718)*ramp(z,286,323)*ramp(z,375,343)
  const steps=ramp(x,670,707)*ramp(x,763,724)*ramp(z,211,254)*ramp(z,391,346)
  const raised=steps*(1-bend)
  return {distance:base+(19.63-base)*bend,
    pitch:.357+.397*bend+.141*raised,
    ahead:mobile?4:9-4.635*bend-2.026*raised}
}

export function guide(){
  let time=0
  return (dt:number,controls:Playback)=>{
    const {seek,scrub}=controls
    if(seek!==undefined)time=stopTime(seek)
    // HTML range inputs round max to decimal precision. Snap the last
    // millisecond so End and dragging to the right also offer Replay.
    else if(scrub!==undefined)time=scrub>duration-.001?duration:Math.max(0,scrub)
    else if(!controls.hold)time=Math.min(duration,time+dt*controls.pace)
    controls.seek=controls.scrub=undefined
    const complete=time>=duration
    const index=complete?halts.length:legs.findIndex(leg=>time<leg.end)
    const leg=legs[index],s=leg.at(time)
    const showing=!!leg.id&&time>=leg.arrive
    const blendIn=showing?ease(Math.min(time-leg.arrive,leg.end-time)/blend):0
    return {viewProgress:showing?(time-leg.arrive)/still:0,...circuit.point(s),...bearing(time),distance:s,
      time,index,showing,complete,blend:blendIn,seek:seek!==undefined||scrub!==undefined,
      progress:time/duration}
  }

}
