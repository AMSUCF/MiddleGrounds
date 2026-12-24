import {sculpt} from '../birds/shape'
import {blend} from '../wildlife/nectar'

const {sin,cos,PI}=Math

// A red tube grows down local +Z. The flared mouth stays hollow. The
// violet-green calyx at the stem end encloses the first fifth of the tube.
export function redFlower(sage:boolean,fine=true,orange=false){
  const s=sculpt(fine)
  const radius=sage?.076:.058
  const base=sage?0x934253:orange?0xb83522:0x9d1722
  const red=sage?0xf9303a:orange?0xff7c21:0xea1d2c
  const pale=sage?0xff7a6e:orange?0xffb346:0xff6853
  const arch=(t:number)=>.132*t-.161*t*t+.04*sin(t*PI)
  s.surface(fine?orange?10:14:6,fine?orange?9:14:7,(t,u,v)=>{
    const r=radius*(.62+.321*t+.543*t**6)
    return [r*u,arch(t)+r*v,t*.837]
  },(t,u,v)=>blend(base,blend(red,pale,.159+.14*v+.118*sin(9*u+t)),.43+t))
  if(!fine)return s.geometry()
  s.surface(orange?4:7,orange?9:16,(t,u,v)=>{
    const r=radius*(1.61-.314*t+.163*cos(5*Math.atan2(u,v)))
    return [r*u,arch(t*.28)+r*v,.017+.186*t+t**4*(.041+.046*cos(5*Math.atan2(u,v)))]
  },(t,u,v)=>blend(sage?0x576033:0x951330,base,.461+.349*t+.14*sin(5*u+3*v)))
  s.oval([0,arch(1),.815],[radius*1.22,radius*1.14,.022],0x770e24,0,10)
  if(sage){
    // One hood above the filaments, two small side tabs and one
    // spreading, notched lower lip folded across its centre.
    s.surface(13,18,(t,u,v)=>{
      const r=sin(PI*t)**.52
      return [.124*v*r,.057+.168*t-.043*t**3+.022*u-.087*v*v*r,.781+.164*t]
    },(t,u)=>blend(red,0xff8173,.286+.212*u+.137*t))
    s.surface(17,24,(t,u,v)=>{
      const w=(.131+.167*t)*sin(PI*t)**.51
      const fold=.045*v*v+.012*sin(13*v+t*2)
      return [v*w,-.086-.378*t**1.287+.017*u+fold+.043*t**5*cos(8*v),.796+.258*t+.063*sin(t*PI)]
    },(t,u,v)=>blend(0xbf0f24,pale,.468+.149*t+.163*u+.123*sin(18*v+2*t)))
    for(const side of [-1,1]){
      s.oval([side*.128,-.081,.877],[.096,.036,.09],red,-.46*side,9)
      s.taper([0,.036,.808],[.018*side,.121,1.146],.009,.006,0xfaa972)
      s.oval([.018*side,.121,1.146],[.011,.013,.034],0xffd8a2,0,5)
    }
  }else{
    for(let j=0;j<5;j++){
      const a=j*2*PI/5,x=sin(a),y=cos(a)
      s.surface(orange?4:7,orange?6:10,(t,u,v)=>{
        const w=.049*v*sin(PI*t)**.582,d=.057+.118*t*t+.009*u
        return [x*d+y*w,arch(1)+y*d-x*w,.791+t*(.213+.038*y)]
      },(t,u)=>blend(red,pale,.163+.147*u+.156*t))
    }
    s.taper([0,-.061,.813],[0,.011,1.175],.007,.003,0xffba83)
  }
  return s.geometry()
}
