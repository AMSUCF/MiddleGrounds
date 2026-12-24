// One datum for the two suspended feeders. Heights are measured from
// the foot of the pole, even though the ground slopes across both trays.
export const poleX=798,poleZ=495,armRadius=.253
// The narrow lips have different cross sections. Coordinates in the
// feeder, before applying the grade at the foot of the pole.
export const platformEdges:Record<string,{middle:number,radius:number,level:number}>={
  grackle:{middle:498.54,radius:.3715,level:31.295},
  gray:{middle:490,radius:.288,level:27.2},
  pied:{middle:500,radius:.288,level:27.2}
}
export const suspended=new Set(['tuftit','dove','grackle','gray','pied'])
export function hookPoint(side:number,t:number):[number,number,number]{
  const a=Math.PI*t
  return [poleX+side*(8-8*Math.cos(a)),38.1+3.39*Math.sin(a),poleZ]
}
export function railSurface(x:number,z:number){
  const t=(Math.abs(x-poleX)-8)/8
  const slope=(3.39/8)*t/Math.sqrt(Math.max(.001,1-t*t))
  const above=Math.sqrt(Math.max(0,armRadius*armRadius-(z-poleZ)**2))
  return 38.1+3.39*Math.sqrt(Math.max(0,1-t*t))+above*Math.hypot(1,slope)
}
export const onArm=(x:number):[number,number,number]=>[x,railSurface(x,poleZ),poleZ]
