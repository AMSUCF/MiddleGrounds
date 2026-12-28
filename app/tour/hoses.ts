import {CatmullRomCurve3,Vector3} from 'three'
import type {Parts,XYZ} from './batch'

// Heights are measured to the center of the hose at each turn.
// Only the short lengths crossing another part of the same coil rise.
function hose(color:number,radius:number,nodes:XYZ[],steps:number){
  const curve=new CatmullRomCurve3(nodes.map(v=>new Vector3(...v)))
  const points=curve.getPoints(steps).map(p=>p.toArray())
  const x=points.map(p=>p[0]),z=points.map(p=>p[2])
  const left=Math.min(...x)-1,right=Math.max(...x)+1,low=Math.min(...z)-1,high=Math.max(...z)+1
  function draw(p:Parts){
    for(let i=1;i<points.length;i++)p.bar(color,points[i-1],points[i],radius)
  }
  function lift(u:number,v:number){
    if(u<left||u>right||v<low||v>high)return 0
    let y=0
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[2]-a[2]
      const q=u-a[0],r=v-a[2]
      const t=Math.max(0,Math.min(1,(q*dx+r*dz)/(dx*dx+dz*dz)))
      const d2=(q-t*dx)**2+(r-t*dz)**2
      // Include the width of a paw pad to soften the contact at either edge.
      const s=Math.max(0,1-d2/(radius+.399)**2)
      if(s>0)y=Math.max(y,(radius+a[1]+(b[1]-a[1])*t)*s*s*(3-2*s))
    }
    return y
  }
  return {points,draw,lift}
}

// A twist of dark hose between the red tower, bin and low slotted tray.
export const terraceHose=hose(0x393c37,.267,[
  [343,.27,1052],[335,.33,1056],[323,.32,1064],[315,.33,1074],[322,.31,1075],
  [324,.32,1065],[325,.84,1056],[323,.34,1053],[325,.31,1050],[334,.31,1052],
  [339,.81,1059],[335,.38,1061],[330,.39,1058],[329,.32,1053],[337,.87,1054],
  [342,.37,1057],[350,.32,1059],[353,.32,1051],[349,.32,1045]
],117)

// Front walk 5:57. The loop nearest the spigot lies half on the
// paving. A dark wand rests across the yellow-green coils.
export const tapHose=hose(0x8b912d,.227,[
  [391.6,.234,848.4],[393.61,.237,851.35],[397,.23,855.3],[400.7,.227,854.6],[400.2,.227,850.2],
  [396,.233,848.6],[393.8,.684,851.4],[395.47,.71,854.1],[399.13,.732,854.76],
  [401.49,.28,852.37],[399.36,.53,848.84],[401.58,.236,847.82],[404.73,.236,846.69],
  [408.22,.229,846.18],[410.42,.231,848.1],[410.3,.235,851.29],[407.02,.239,852.52]
],113)
export const darkHose=hose(0x3a3733,.211,[
  [391.64,.238,847.74],[394.15,.296,847.8],[399.44,.23,847.03],[401.71,.701,847.8],
  [401.67,.78,851.17],[397.64,.319,853.4],[394.43,.697,853.15],[393.43,.234,849.84],
  [395.04,.24,847.38],[397.8,.24,845.56]
],74)

// The pale hose at the worktable bends back toward the pool screen.
export const tableHose=hose(0x948b76,.236,[
  [795.8,.248,597.9],[787.2,.267,596.57],[778,.335,596.4],[774.1,.251,598.3],[775,.248,601.8],
  [780.86,.261,602.16],[784.74,.247,599.87],[783,.65,596.37],[777,.26,594.82]
],52)

export function hoseLift(x:number,z:number){
  if(z>1040&&z<1080)return terraceHose.lift(x,z)
  if(z>840&&z<860)return Math.max(tapHose.lift(x,z),darkHose.lift(x,z))
  if(z>593&&z<605)return tableHose.lift(x,z)
  return 0
}
