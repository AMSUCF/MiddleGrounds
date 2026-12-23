import * as T from 'three'
import {elevation,dockY} from './grounds'
import {meters} from '../model'
import type {Species} from '../birds/records'
import {modelFor} from '../wildlife/models'
import {isButterfly,isInsect,wildlife,type Animal} from '../wildlife/records'
import {wader} from '../wildlife/waders'
import {hearingRadius} from './sound'

// Narrow loops through the photographed aisles and along the lawn edge.
// A resting crane probes for food while its neighbors continue walking.
export const craneTrails=[
  [343,1086.5,5.2,13.5,0],[305,1147,22,5.6,-.16],[305,1101.2,24,1.76,0]
]
export function cranePoint(i:number,t:number){
  const [x,z,w,d,slope]=craneTrails[i]
  const dx=w*Math.sin(t),dz=d*Math.cos(t)
  return {x:x+dx,z:z+dz+dx*slope,yaw:Math.atan2(d*Math.sin(t)-w*Math.cos(t)*slope,w*Math.cos(t))}
}

export function gardenBirds(scene:T.Scene,shadow:T.Mesh){
  const subject=new T.Vector3()
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const leader=wildlife.find(b=>b.code==='sandhill')!
  // Build wildlife at the approach to its actual part of the garden.
  // Use the detailed guide model for a close-up, even on a return visit.
  function create(bird:Animal,fine:boolean){
    const {root,animate,length,bounds}=modelFor(bird,fine)
    const scale=bird.length/(100*meters*length)
    root.position.set(...bird.at)
    // The Fish Crow stands on the cap of the raised boardwalk rail.
    if(bird.code==='fiscro')root.position.y=dockY+14.14
    else root.position.y+=elevation(bird.at[0],bird.at[2])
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
      subject.copy(target)
      camera.lookAt(target)
    }
    // Moving animals must not leave silhouettes in the static shadow map.
    root.traverse(child=>{child.castShadow=false})
    function remove(){
      scene.remove(root)
      const assets=new Set<T.Material|T.BufferGeometry|T.Texture>()
      root.traverse(obj=>{
        if(obj instanceof T.SkinnedMesh)obj.skeleton.dispose()
        if(!(obj instanceof T.Mesh)||obj.material===shadow.material)return
        assets.add(obj.geometry)
        for(const m of [obj.material].flat()){
          assets.add(m)
          if(m.map)assets.add(m.map)
        }
      })
      assets.forEach(asset=>asset.dispose())
    }
    return {root,animate,closeup,fine,remove}
  }
  const flock=wildlife.filter(b=>b!==leader).map((bird,i)=>{
    let model:ReturnType<typeof create>|undefined
    function approach(x:number,z:number,focus:boolean){
      const distance=Math.hypot(x-bird.at[0],z-bird.at[2])
      if(!focus&&distance>(isInsect(bird)?68:110)){
        if(model){
          model.root.visible=false
          if(distance>239){model.remove();model=undefined}
        }
        return
      }
      if(focus&&model&&!model.fine){model.remove();model=undefined}
      model??=create(bird,focus)
      model.root.visible=true
      return model
    }
    return {bird,i,approach}
  })
  const phases=[2.78,3.8,.66]
  const cranePositions=craneTrails.map((_,i)=>{
    const {x,z}=cranePoint(i,phases[i])
    return new T.Vector3(x,elevation(x,z),z)
  })
  function trio(){
    return craneTrails.map((_,i)=>{
      const model=wader(true,i===0)
      const size=(leader.length/(100*meters*model.length))*[1,.98,.937][i]
      model.root.scale.setScalar(size)
      model.root.traverse(obj=>{obj.castShadow=false})
      const patch=shadow.clone()
      patch.position.set(.344,.058,0)
      patch.scale.set(1.05,.256,1)
      model.root.add(patch)
      scene.add(model.root)
      return {...model,size,distance:0,phase:phases[i]}
    })
  }
  let cranes:ReturnType<typeof trio>|undefined
  // Use the actual moving positions for discovery and the follow camera.
  function nearest(x:number,z:number){
    let radius=hearingRadius-6,best:Animal|undefined
    function consider(u:number,v:number,bird:Animal){
      const d=Math.hypot(u-x,v-z)
      if(d<radius){radius=d;best=bird}
    }
    for(const {bird} of flock)consider(bird.at[0],bird.at[2],bird)
    for(const position of cranePositions)consider(position.x,position.z,leader)
    return best
  }
  const craneFocus=new T.Vector3(),side=new T.Vector3()
  function show(camera:T.PerspectiveCamera,t:number,dt:number,x:number,z:number,focus?:Animal,call?:{bird:Species,level:number}){
    for(const {bird,approach,i} of flock){
      const model=approach(x,z,focus===bird)
      if(!model)continue
      if(!motion.matches)model.animate(t+i*2,call?.bird===bird?call.level:0)
      if(focus===bird)model.closeup(camera)
    }
    const following=focus===leader
    if(!cranes&&(following||Math.hypot(x-326,z-1116)<160))cranes=trio()
    cranes?.forEach((crane,i)=>{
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
      cranePositions[i].copy(root.position)
      root.rotation.y=pos.yaw
      crane.walk(clock+i,crane.distance*2.44/size,pace,probing,!i&&call?.bird===leader&&!motion.matches?call.level:0)
      if(following&&!i){
        craneFocus.set(.34,2.89-.51*probing,0)
        root.localToWorld(craneFocus)
        side.set(-.194,.405,1).applyQuaternion(root.quaternion).normalize()
        camera.position.copy(craneFocus).addScaledVector(side,size*Math.max(10.4,7/camera.aspect))
        subject.copy(craneFocus)
        camera.lookAt(craneFocus)
      }
    })
  }
  return {subject,show,nearest,craneFocus,cranePositions}
}
