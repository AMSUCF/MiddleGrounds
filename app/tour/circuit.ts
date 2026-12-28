// Walking coordinates are distinct from the subject and the close-up lens.
// One continuous path. The dock has a single entrance, so make a small
// turn by the bench, come back over the boards and continue around the house.
type Mark=[number,number,...string[]]
const route:Mark[]=[
  [642,844],[642,858,'stone-post'],[642,901,'purple-stars'],
  [640,920,'figure'],[603,920,'camellia','camellia-frog'],[559,920,'rock'],[507,934],
  [478,971],[452,1065],[428,1135],[405,1157],[365,1178],[350,1187,'sandhill'],
  [334,1197,'pair'],[315,1209,'sunshine-mimosa','owl'],[299,1219,'rebwoo'],
  [282,1228,'ginger'],[263,1211],[258,1180],[281,1160],[285,1137,'gulf'],
  [289,1121,'fruit-truss'],[301,1118,'metal'],[318,1114],[333,1125,'monarch'],
  [341,1133,'lobed','peacock'],[349,1134,'rosemary'],[333,1125],[320,1113],
  [318,1093,'ripe-berry'],[318,1073],[326,1061],[333,1056,'tower-berries'],
  [357,1053],[358.5,1024],[358.5,987,'tiger'],
  // Cross the six loose stones. Turn back into the mulched aisle
  // between the umbrellas and come out beside the tap and the bins.
  [359,969.5],[362,957],[368,945,'sage','banded','daisy'],[383,932],[397,929],
  // Leave the last square on the bed side of the lamp. The row of
  // metal hoops is continuous along the bricks beyond this point.
  [393,917],[381,911],[362,912],[337,907],[329,904],[319,899],[320,880,'trailing'],
  [319,899],[329,905],[346.75,905],[345.5,887],[343.5,875,'white-bed'],
  [344,866],[350,861],[360,857],[369,851.5],[378,846],[388,844,'blujay'],
  // Come out on the drive side of the loose coils before turning
  // onto the bricks. The tap is on the other side of the hose.
  [389,851],[395,860],[406,861],[414,857],[414,809],[414,791],[440,791,'service'],
  [414,791],[399,789,'white-rabbit','canopy-oak','hoop'],
  [383,785,'porterweed','white-spire'],[364,772],[354,757],[353,747,'trays'],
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
  // Follow the worktable end, turn between shed and house, and
  // come back into view of the doors from the fruit-tree side.
  [820,599.8,'nursery'],[807,600.7],[793,601,'racks'],[786,604.5],[780,605.2,'potting'],
  [772,605.7],[767,611],[766,620],[766,673],[770,689],[780,697],
  [795,700],[822,701],[838,697],[849,687],[853,671],[853,650,'store'],
  [854,609,'reshaw','red-pots'],[860,637],[858,661,'banana'],[852,682],[839,727,'carambola'],[829,763,'beautyberry'],
  [822,787,'cherry'],[809,826,'spike'],[800,870,'arch'],[798,895,'rabbit'],
  [829,919],[847,966],[831,1033],[783,1058],[726,1067,'heron-bird','pigeon'],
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
  // Hold the view along each cross aisle. Turning as soon as the dog
  // turns swings the lens through the trough or the seedling shelves.
  function aisle(id:string,first:number,last:number,begin:number,end:number,until=Infinity){
    const leg=legs.findIndex(l=>l.id===id),start=legs[leg-1].end,finish=legs[leg].arrive
    for(let i=Math.round((start-1.28)*hz);i<(finish+1.26)*hz;i++){
      const t=(i/hz-start)/(finish-start)
      if(t>until)break
      const bearing=first+(last-first)*ease((t-begin)/(end-begin))
      raw[i]+=angleBetween(raw[i],bearing)
    }
  }
  aisle('tiger',1.1,0,.255,.71)
  // Follow the gap past the lawn figure, then round the end of the
  // shorter planting row without turning across the sprinkler.
  aisle('white-bed',3.15,.12,.307,.992)
  // Keep the lens in the passage as she threads the gap between
  // nursery trays and low stacks of pots at the end of the shed.
  aisle('racks',-1.564,-1.567,0,1)
  aisle('potting',-1.594,-1.822,.05,.69)
  aisle('store',-1.822,-Math.PI,.047,.22,.272)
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
  const base=25.7*(mobile?1.094:.892)
  const ramp=(v:number,a:number,b:number)=>ease((v-a)/(b-a))
  // Ease over the rim and shorten the lead around the tower planters.
  if(x<460&&z>732&&z<1190){
    const garden=ramp(z,732,779)*ramp(z,1190,1158)
    const patio=ramp(z,1001,1040)*ramp(z,1120,1085)
    // Follow the widening mouth of the aisle. Lift slightly to see
    // over the near rolled lip as Figment turns past the long row.
    const row=ramp(x,315,339)*ramp(x,371,351)*ramp(z,850,874)*ramp(z,932,898)
    const tight=(mobile?20.4:18.7)-5*patio
    const lead=mobile?4:9
    return {distance:base+garden*(tight-base),pitch:.357+garden*(.191+.106*patio+.106*row),
      ahead:lead+garden*(4.296-lead-1.12*patio)}
  }
  if(x>732&&x<871&&z>557&&z<735){
    const work=ramp(z,557,590)*ramp(z,735,697)*ramp(x,732,762)*ramp(x,871,855)
    const passage=ramp(x,844,819)
    const turn=work*passage
    const close=mobile?17.9:16.5
    return {distance:base+turn*(close-base),pitch:.357+.146*work+.097*turn,
      ahead:mobile?4:9-4.96*turn}
  }
  // Clear the fan palm and the hedge.
  if(next==='fan')return {distance:mobile?23:20.631,pitch:.523,ahead:5.217}
  const bend=ramp(x,652,681)*ramp(x,756,718)*ramp(z,286,323)*ramp(z,375,343)
  const steps=ramp(x,670,707)*ramp(x,763,724)*ramp(z,211,254)*ramp(z,391,346)
  const raised=steps*(1-bend)
  // As she steps off the last riser the near board can hide both
  // hind paws. Lift across the lip, easing down again along the pier.
  const threshold=ramp(z,216,245)*ramp(z,284,254)*ramp(x,700,712)*ramp(x,736,721)
  return {distance:base+(19.63-base)*bend,
    pitch:.357+.397*bend+.141*raised+.232*threshold,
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
