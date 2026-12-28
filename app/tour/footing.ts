import {elevation,inside} from './grounds'
import {loop} from '../model'
import {hoseLift} from './hoses'

const {sin,cos,abs,min,max}=Math
const clamp=(x:number,lo:number,hi:number)=>min(hi,max(lo,x))

// Sample both ends of Figment's stance. A riser is almost as tall as
// her forelegs. The shoulders go over first while the hind feet push
// from the lower board. Keep the lens on its own, much smoother track.
export function footing(x:number,z:number,heading:number){
  const s=sin(heading),c=cos(heading)
  const onSteps=(x>=699&&x<=728&&z>246&&z<325)||(x>684&&x<712&&z>317&&z<346)
  const ramp=inside(x,z,loop.shed.ramp,2)
  const stones=x>347&&x<409&&z>752&&z<980
  const surface=(across:number,along:number,pad:number)=>
    elevation(x+c*across-s*along,z+s*across+c*along,pad)
  const front=surface(0,-1.462,0),rear=surface(0,1.623,0)
  const slope=clamp(Math.atan2(front-rear,3.085),onSteps?-.481:-.27,onSteps?.481:.27)
  const incline=onSteps?min(1,abs(slope)*2.32):0
  const height=onSteps||ramp||stones?(front+rear)*.5+.074*incline:elevation(x,z)
  // Solve in the tilted body frame. The leading edge of a paw is
  // about a third of a drawing unit forward of its ankle. On stairs,
  // round its approach over the nosing before the toes reach the wood.
  function contact(across:number,along:number){
    const reach=onSteps?.774+.144*Math.max(0,slope):0
    // A single paw can land on a coil without tipping the whole body.
    const step=along*cos(slope)
    const ground=surface(across,step,reach)+hoseLift(x+c*across-s*step,z+s*across+c*step)
    return clamp((ground-height+along*sin(slope))/cos(slope),-.212,1.843)
  }
  return {height,slope,contact,incline}
}
export type Footing=ReturnType<typeof footing>
