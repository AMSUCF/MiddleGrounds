import * as T from 'three'
import {elevation} from './grounds'
import {meters} from '../model'
import type {Species} from '../birds/records'
import {modelFor} from '../wildlife/models'
import {isButterfly,isInsect,wildlife,type Animal} from '../wildlife/records'
import {wader} from '../wildlife/waders'
import {hearingRadius} from './sound'

// Narrow loops through the photographed aisles and along the lawn edge.
// A resting crane probes for food while its neighbors continue walking.
export const craneTrails=[
  [350,1112,9,25,0],[305,1148,22,6,-.16],[305,1105.5,24,4,0]
]
export function cranePoint(i:number,t:number){
  const [x,z,w,d,slope]=craneTrails[i]
  const dx=w*Math.sin(t),dz=d*Math.cos(t)
  return {x:x+dx,z:z+dz+dx*slope,yaw:Math.atan2(d*Math.sin(t)-w*Math.cos(t)*slope,w*Math.cos(t))}
}

export function gardenBirds(scene:T.Scene,shadow:T.Mesh){
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const leader=wildlife.find(b=>b.code==='sandhill')!
  const flock=wildlife.filter(b=>b!==leader).map((bird,i)=>{
    const {root,animate,length,bounds}=modelFor(bird)
    const scale=bird.length/(100*meters*length)
    root.position.set(...bird.at)
    // The dock rail already uses absolute heights.
    if(bird.code!=='fiscro')root.position.y+=elevation(bird.at[0],bird.at[2])
    root.scale.setScalar(scale)
    root.rotation.y=bird.facing
    const target=root.localToWorld(bounds.getCenter(new T.Vector3()))
    const macro=isInsect(bird)
    const wings=isButterfly(bird),closed=['monarch','tiger','zebra'].includes(bird.code)
    if(wings){
      target.y+=(closed?.777:-.52)*scale
      if(closed)target.add(new T.Vector3(-.61*scale,0,0).applyQuaternion(root.quaternion))
    }
    const eye=(wings?new T.Vector3(closed?.15:-1,closed?.27:2.71,closed?1:.18):
      bird.code==='owl'?new T.Vector3(-1,.31,-1):
      bird.code==='pigeon'?new T.Vector3(1,.245,-.407):
      new T.Vector3(bird.code==='rebwoo'||bird.code==='heron'||bird.code==='bumble'?-.18:.31,macro?bird.code==='banded'?.32:1.85:.19,1))
      .applyQuaternion(root.quaternion).normalize()
    const size=bounds.getSize(new T.Vector3())
    const width=Math.max(size.x,size.z),height=Math.max(size.y,macro?width*.93:0)
    if(bird.code==='pigeon'||bird.code==='owl'){
      const shade=shadow.clone()
      shade.position.set(0,.072,0)
      shade.scale.set(.8,.38,1)
      root.add(shade)
    }
    scene.add(root)
    function closeup(camera:T.PerspectiveCamera){
      const span=wings?Math.max(width*1.24/camera.aspect,height*1.28):Math.max(width*1.59/camera.aspect,height*2.15,width*1.11)
      camera.position.copy(target).addScaledVector(eye,span*scale/(2*Math.tan(camera.fov*Math.PI/360)))
      camera.lookAt(target)
    }
    return {root,bird,animate,closeup,i}
  })
  const cranes=craneTrails.map((_,i)=>{
    const model=wader(true)
    const size=(leader.length/(100*meters*model.length))*[1,.98,.937][i]
    model.root.scale.setScalar(size)
    scene.add(model.root)
    return {...model,size,distance:0,phase:[2.78,3.8,.66][i]}
  })
  // Use the actual moving positions for both discovery and the follow camera.
  function nearest(x:number,z:number){
    let radius=hearingRadius-6,best:Animal|undefined
    function consider(root:T.Group,bird:Animal){
      const d=Math.hypot(root.position.x-x,root.position.z-z)
      if(d<radius){radius=d;best=bird}
    }
    for(const {root,bird} of flock)consider(root,bird)
    for(const crane of cranes)consider(crane.root,leader)
    return best
  }
  const craneFocus=new T.Vector3(),side=new T.Vector3()
  function show(camera:T.PerspectiveCamera,t:number,dt:number,x:number,z:number,focus?:Animal,call?:{bird:Species,level:number}){
    for(const {bird,root,animate,closeup,i} of flock){
      root.visible=focus===bird||Math.hypot(x-root.position.x,z-root.position.z)<110
      if(!root.visible)continue
      if(!motion.matches)animate(t+i*2,call?.bird===bird?call.level:0)
      if(focus===bird)closeup(camera)
    }
    const following=focus===leader
    cranes.forEach((crane,i)=>{
      const {root,size}=crane
      root.visible=following||Math.hypot(x-326,z-1116)<160
      if(!root.visible)return
      const clock=motion.matches?0:t
      const rest=Math.sin(clock*.53+[.73,2.21,4.21][i])
      const pace=motion.matches?0:1-T.MathUtils.smoothstep(rest,-.14,.41)
      const probing=T.MathUtils.smoothstep(rest,.28,.8)
      const step=pace*dt*(3.65+i*.31)
      const [,,w,d]=craneTrails[i]
      crane.phase+=step/Math.hypot(w*Math.cos(crane.phase),d*Math.sin(crane.phase))
      crane.distance+=step
      const pos=cranePoint(i,crane.phase)
      root.position.set(pos.x,elevation(pos.x,pos.z),pos.z)
      root.rotation.y=pos.yaw
      crane.walk(clock+i,crane.distance*2.44/size,pace,probing)
      if(following&&!i){
        craneFocus.set(.34,2.89-.51*probing,0)
        root.localToWorld(craneFocus)
        side.set(-.194,.405,1).applyQuaternion(root.quaternion).normalize()
        camera.position.copy(craneFocus).addScaledVector(side,size*Math.max(10.4,7/camera.aspect))
        camera.lookAt(craneFocus)
      }
    })
  }
  return {show,nearest,craneFocus}
}
