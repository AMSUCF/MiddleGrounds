import type {Animal} from '../wildlife/records'
import {front,loop,plan,items,zone,type Zone,type Item} from '../model'

// The original drawing's x,y axes become x,z on the ground. The player,
// overhead map, and cameras all use these same drawing units.
export const shore='M0 103Q210 144 302 105C405 53 441 85 471 118C529 169 534 187 605 218C670 244 708 230 777 243C840 251 864 200 885 161C931 99 986 168 1120 152V-250H0Z'
export const {pier,habitat}=loop.paths
export const woodland=loop.paths.woodland+' '+loop.paths.branch
export const pavement='M'+front.sidewalk.map(p=>p.join(' ')).join('L')
export const trees=[
  [390,837,84,53],[363,686,92,52],[388,508,96,49],[450,377,107,57],
  [462,231,138,41],[494,154,132,43],[866,400,115,65],[802,535,83,41],
  [302,1186,110,80],[723,1030,107,71]
]
export const hardscape=[
  [476,319,8,8],[410,836,4,4],[797,494,2,2],[710,1024,2,2],[778,625,51,51],[466,248,30,11],[442,684,19,20],
  [319,716,18,49],[754,594,28,18],[452,587,20,30],[848,273,14,11],
  [317,1032,12,12],[356,1032,12,12],[475,548,275,84],
  [454,777,20,25],[436,555,5,6],[865,235,6,6],[705,228,6,6],
  [568,957,10,10],[784,868,4,14],[812,868,4,14],[730,932,4,6],[690,919,10,10],[364,1010,6,20],[680,65,7,12],[651,303,24,18],
  [460,832,10,28],[306,1021,12,12],[787,589,9,17],[814,613,13,7],[678,77,32,7],
  ...front.beds.map(b=>b.rect)
]
export const paths=plan.zones.map(a=>({id:a.id,path:new Path2D(a.path)}))
const ctx=document.createElement('canvas').getContext('2d')!
const test=(path:string)=>{
  const area=new Path2D(path)
  return (x:number,z:number)=>ctx.isPointInPath(area,x,z)
}
const stroked=(path:string,width:number)=>{
  const line=new Path2D(path)
  return (x:number,z:number)=>{ctx.lineWidth=width;return ctx.isPointInStroke(line,x,z)}
}
export const onDock=test(pier), onWater=test(shore), inYard=test(plan.edge)
// Two low risers separate the brick walk from the dock (loop 7:49 and 8:10).
export const dockY=-2.8,waterY=-7
export const boards=(pier.match(/\d+ \d+/g)??[]).map(p=>p.split(' ').map(Number))
export function elevation(x:number,z:number){
  if(z>=265||!onDock(x,z))return 0
  return dockY*Math.min(1,(265-z)/6)
}
const dockRim=stroked(pier,5)
const house=test(plan.house),drive=test(plan.drive),pool=test(plan.patio),deck=test(plan.deck)
const side=stroked(pavement,21), trail=stroked(habitat+' '+woodland,21)
export function inside(x:number,z:number,rect:number[],pad=0){
  return x>=rect[0]-pad&&x<=rect[0]+rect[2]+pad&&z>=rect[1]-pad&&z<=rect[1]+rect[3]+pad
}
export function clearPath(x:number,z:number){
  return inside(x,z,[687,255,52,52],6)||trail(x,z)||side(x,z)||drive(x,z)||onDock(x,z)||deck(x,z)||pool(x,z)||house(x,z)||
    front.paving.some(b=>inside(x,z,b,2))||front.stones.some(([a,b])=>Math.hypot(x-a,z-b)<12)
}
export function allowed(x:number,z:number){
  if(!onDock(x,z)&&(!inYard(x,z)||onWater(x,z)))return false
  if(onWater(x,z)&&dockRim(x,z))return false
  if(z>=296&&z<810&&x<480-z*.223)return false
  if(z>=252&&z<849&&x>864+z*.046)return false
  if(x>699&&x<705&&z>197&&z<255)return false
  if(house(x,z)||pool(x,z)||deck(x,z)||hardscape.some(b=>inside(x,z,b,2)))return false
  if(x>761&&x<813&&z>60&&z<147)return false // covered boat slip
  if(trees.some(([a,b])=>Math.hypot(a-x,b-z)<6))return false
  return true
}
export function locationAt(x:number,z:number){
  if(onDock(x,z)||z<215||(z<=315&&x>457&&x<=735))return 'L'
  return paths.find(a=>ctx.isPointInPath(a.path,x,z))?.id ??
    (z<345?'L':z<600?'W':z<810?'F':x>780?'F':x>530?'J':z>1060?'M':'T')
}
export function nearest(x:number,z:number,all:Item[]=items) {
  let dist=Infinity, best=all[0]
  for(const item of all){
    const d=(item.x-x)**2+(item.y-z)**2
    if(d<dist){dist=d;best=item}
  }
  return best
}
// Approach tall or one-sided features from the side seen on the walk.
// Each entry sets a camera stop on the plan, separate from the observation.
// The optional third number raises the sightline for a taller subject.
const views:Record<string,number[]>={
  'planter-face':[495,330,1],'white-rabbit':[420,823],'tray-hooks':[811,513,8],
  'bath-pepper':[416,550], buddha:[427,584], 'lavender-buds':[418,626,1],
  'coral-cup':[400,676,2], 'cream-pink':[356,704,2], 'white-spire':[384,774],
  pentas:[352,708,3],
  heron:[734,984,4],bowl:[665,920],coontie:[702,973],camellia:[610,922],
  'stone-post':[686,873],figure:[597,920],rock:[548,965],
  metal:[341,1110],mesh:[349,1085,5],tomato:[271,1114,4],pepper:[337,1142],
  towers:[348,1052,5],'tower-berries':[345,1054,5],canopy:[350,987,5],vine:[350,987,5],
  'white-bed':[375,916],shoots:[375,885],hoop:[380,838,6],
  service:[440,824,5],'side-units':[432,809,3],trays:[351,728],compost:[411,674,3],
  dish:[418,571,1],'stone-animal':[417,588],equipment:[421,611,2],
  palmetto:[426,486,3],tail:[478,367,6],seat:[494,283,3],
  screen:[604,294,6],steps:[660,286,4],landing:[685,294],threshold:[714,297],
  pier:[740,159],dock:[714,56,2],ladder:[695,62],boathouse:[744,106,6],
  'blue-pot':[715,247,1],pads:[674,85],pump:[843,298,2],coil:[830,399],
  pole:[829,469,5],hose:[820,492],ti:[848,318,2],racks:[815,585],
  potting:[797,579,5],store:[816,581,6],banana:[850,609,9],
  carambola:[828,720,5],arch:[807,823,8],rabbit:[802,901],berries:[858,925,2]
}
export function spawn(area:Zone,target?:Item,bird?:Animal){
  if(bird){
    const [x,z]=bird.start,[tx,y,tz]=bird.at
    return {x,z,yaw:Math.atan2(tx-x,z-tz),lift:Math.min(9,y*.43)}
  }
  let [x,z]=area.start
  let [tx,tz]=area.look
  if(target){
    tx=target.x;tz=target.y
    const view=views[target.id]
    if(view){
      const [x,z,lift=0]=view
      return {x,z,lift,yaw:Math.atan2(tx-x,z-tz)}
    }
    // Find a reachable viewing point, favoring the walking surface.
    let score=Infinity
    for(let r=14;r<=112;r+=4)for(let i=0;i<36;i++){
      const a=tx+Math.sin(i*Math.PI/18)*r,b=tz+Math.cos(i*Math.PI/18)*r
      const cost=Math.abs(r-21)+(clearPath(a,b)?0:15)+(locationAt(a,b)===area.id?0:8)
      if(cost<score&&allowed(a,b)&&allowed((a*3+tx)/4,(b*3+tz)/4)){
        score=cost;x=a;z=b
      }
    }
  }
  const lift=area.id==='J'?4:area.id==='T'?3:0
  return {x,z,lift:target?0:lift,yaw:Math.atan2(tx-x,z-tz)}
}
export function areaAt(x:number,z:number){
  return zone(locationAt(x,z))!
}
