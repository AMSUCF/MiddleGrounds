import * as T from 'three'
import {movingSubject} from './cast'
import {elevation,dockY,grade} from './grounds'
import {platformEdges,poleX,poleZ,suspended} from '../birds/feeder'
import {companions,grip} from './perches'
import {meters} from '../model'
import type {Species} from '../birds/records'
import {unpack,type Delivery} from '../wildlife/rig'
import type {ShapeBank} from '../birds/shape'
import {modelFor,subjectFor} from '../wildlife/models'
import {isButterfly,isInsect,sprayAngle,wildlife,type Animal} from '../wildlife/records'
import {wader} from '../wildlife/waders'
import {hearingRadius} from './sound'

// Narrow loops through the photographed aisles and along the lawn edge.
// A resting crane probes for food while its neighbors continue walking.
export const craneTrails=[
  [339.75,1086.5,4.18,13.5,0],[305,1147,22,5.6,-.16],[305,1100.13,22,1.26,0]
]
export function cranePoint(i:number,t:number){
  const [x,z,w,d,slope]=craneTrails[i]
  const dx=w*Math.sin(t),dz=d*Math.cos(t)
  return {x:x+dx,z:z+dz+dx*slope,yaw:Math.atan2(d*Math.sin(t)-w*Math.cos(t)*slope,w*Math.cos(t))}
}

export function gardenBirds(scene:T.Scene,shadow:T.Mesh){
  const subject=new T.Vector3(),face=new T.Vector3()
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const leader=wildlife.find(b=>b.code==='sandhill')!
  // Build wildlife at the approach to its actual part of the garden.
  // Use the detailed guide model for a close-up, even on a return visit.
  function create(bird:Animal,fine:boolean,bank?:ShapeBank){
    const model=modelFor(bird,fine,'garden',bank)
    const {root,length,bounds}=model
    const scale=bird.length/(100*meters*length)
    root.position.set(...bird.at)
    // The Fish Crow stands on the cap of the raised boardwalk rail.
    if(bird.code==='fiscro')root.position.y=dockY+14.14
    else if(suspended.has(bird.code))root.position.y+=grade(poleX,poleZ)
    else root.position.y+=elevation(bird.at[0],bird.at[2])
    if(bird.code==='rebwoo'){
      // The deeply fluted bark varies even across the span of two feet.
      // Cast from the garden toward the stem at the level of the claws.
      const from=root.position.clone()
      from.x+=3.26
      const ray=new T.Raycaster(from,new T.Vector3(-1,0,0),0,8)
      const hit=ray.intersectObjects(scene.children.filter(m=>m.name==='bark'),false)[0]
      if(hit)root.position.x=hit.point.x+.031
    }
    root.scale.setScalar(scale)
    // The herb spike leans across the frame. The swallowtail hangs
    // sideways at the end of a red tubular spray.
    const incline=sprayAngle(bird.code)
    root.rotation.set(0,bird.facing,incline,'YXZ')
    const curved=bird.code==='dove'||bird.code==='tuftit'||bird.code==='carwre'||bird.code==='blujay'
    if((curved||platformEdges[bird.code])&&'claws' in model&&model.claws instanceof T.Mesh)grip({claws:model.claws,root},bird.code)
    const neighbors=bird.code==='dove'?companions(root,bank):undefined
    const animate=(time:number,call:number)=>{
      model.animate(time,call)
      neighbors?.(time)
    }
    const target=root.localToWorld(bounds.getCenter(new T.Vector3()))
    const macro=isInsect(bird)
    const wings=isButterfly(bird),closed=['monarch','tiger','zebra'].includes(bird.code)
    if(wings){
      const center=bird.code==='spicebush'?[-1.033,1.486,-.721]:bird.code==='tiger'?[-.97,2.023,0]:
        bird.code==='peacock'?[-.836,.427,0]:bird.code==='monarch'?[-.827,2.117,0]:closed?[-1,2.241,0]:[-.338,.436,0]
      target.copy(root.localToWorld(new T.Vector3(...center)))
    }
    if(bird.code==='bumble')target.copy(root.localToWorld(new T.Vector3(-.126,.45,-.28)))
    if(bird.code==='banded')target.copy(root.localToWorld(new T.Vector3(.74,.071,0)))
    const eye=(bird.code==='monarch'?new T.Vector3(-.078,.568,-1):
      bird.code==='gulf'?new T.Vector3(-1,1.061,-.281):
      bird.code==='peacock'?new T.Vector3(-1,1.081,.033):
      bird.code==='zebra'?new T.Vector3(.148,.29,-1):
      bird.code==='spicebush'?new T.Vector3(-.812,1,.448):
      wings?new T.Vector3(closed?.149:-1,closed?.224:3.29,closed?1:.198):
      bird.code==='pair'?new T.Vector3(-.097,1.234,1):
      bird.code==='bumble'?new T.Vector3(-.379,3.412,1):
      bird.code==='banded'?new T.Vector3(.352,.236,1):
      bird.code==='carwre'?new T.Vector3(1.153,-.061,1):
      bird.code==='tuftit'?new T.Vector3(.174,.163,-1):
      bird.code==='gray'?new T.Vector3(-.628,-.063,1):
      bird.code==='pied'?new T.Vector3(-.404,.077,1):
      bird.code==='grackle'?new T.Vector3(.514,-.016,1):
      bird.code==='norcar'?new T.Vector3(.534,.014,1):
      bird.code==='heron'?new T.Vector3(-.284,.104,-1):
      bird.code==='rebwoo'?new T.Vector3(-.416,.011,1):
      bird.code==='owl'?new T.Vector3(-.474,.497,-1):
      bird.code==='pigeon'?new T.Vector3(1,.131,-.218):
      new T.Vector3(.31,.164,1))
      .applyAxisAngle(new T.Vector3(0,1,0),bird.facing).normalize()
    const size=bounds.getSize(new T.Vector3())
    const width=Math.max(size.x,size.z),height=size.y
    // Use the photographed pose. Folded wings occupy a narrow vertical
    // rectangle, and the bee is a small fraction of its flower's width.
    const field=wings?(bird.code==='tiger'?[7.241,8.512]:bird.code==='zebra'?[6.331,7.462]:bird.code==='monarch'?[6.537,8.535]:closed?[6.669,8.06]:
      bird.code==='spicebush'?[5.228,7.292]:[10.18,7.592]):
      bird.code==='pair'?[7.619,6.594]:bird.code==='banded'?[4.627,5.086]:
      bird.code==='bumble'?[4.738,4.457]:undefined
    if(!macro&&!curved&&bird.code!=='rebwoo'&&bird.code!=='blujay'){
      const shade=shadow.clone()
      shade.position.set(0,.025,0)
      const onGround=bird.code==='owl'||bird.code==='pigeon'
      shade.scale.set(onGround?.8:.272,onGround?.38:bird.code==='fiscro'?.114:.081,1)
      root.add(shade)
    }
    scene.add(root)
    function closeup(camera:T.PerspectiveCamera){
      if(neighbors){
        subject.set(797.411,root.position.y+1.249,poleZ)
        const span=Math.max(6.183,12.13/camera.aspect)*camera.zoom
        camera.position.set(.917,-.202,1).normalize()
          .multiplyScalar(span/(2*Math.tan(camera.fov*Math.PI/360))).add(subject)
        camera.lookAt(subject)
        return
      }
      const span=field?Math.max(field[0]/camera.aspect,field[1])*camera.zoom:
        Math.max(width*1.246/camera.aspect,height*(bird.code==='heron'?1.312:bird.code==='owl'?1.766:1.436),width*.918)
      camera.position.copy(target).addScaledVector(eye,span*scale/(2*Math.tan(camera.fov*Math.PI/360)))
      subject.copy(target)
      if(!macro&&'face' in model&&model.face instanceof T.Object3D)model.face.getWorldPosition(face).sub(subject)
      camera.lookAt(target)
    }
    // Moving animals must not leave silhouettes in the static shadow map.
    movingSubject(root)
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
          if(distance>239&&upcoming!==bird.code){model.remove();model=undefined}
        }
        return
      }
      if(focus&&model&&!model.fine){model.remove();model=undefined}
      model??=create(bird,focus)
      model.root.visible=true
      return model
    }
    function prepare(bank?:ShapeBank){
      if(model?.fine)return
      // Warm only the upcoming subject. Leave it hidden until Figment
      // is near enough for the same visibility test as in a free walk.
      const visible=model?.root.visible??false
      model?.remove()
      model=create(bird,true,bank)
      model.root.visible=visible
    }
    return {bird,i,approach,prepare,ready:()=>model?.fine}
  })
  let upcoming='',cancel=()=>{}
  let worker:Worker|undefined,canBake=typeof Worker!=='undefined'
  function place(code:string,bank?:ShapeBank){
    if(code!==upcoming)return
    if(code===leader.code)cranes??=trio(bank)
    else flock.find(b=>b.bird.code===code)?.prepare(bank)
  }
  function prepare(code:string){
    if(upcoming===code)return
    cancel()
    upcoming=code
    const entry=flock.find(({bird})=>bird.code===code)
    if(code===leader.code?!!cranes:!entry||entry.ready())return
    // Build only one stop ahead and ignore late deliveries after a
    // seek. Keep the live renderer usable without module workers.
    if(canBake){
      try{
        if(!worker){
          worker=new Worker(new URL('../wildlife/prepare.worker.ts',import.meta.url),{type:'module'})
          worker.onmessage=({data}:MessageEvent<Delivery>)=>place(data.code,unpack(data.surfaces))
          worker.onerror=()=>{
            worker?.terminate()
            worker=undefined
            canBake=false
          }
        }
        worker.postMessage(subjectFor(entry?.bird??leader))
        return
      }catch{canBake=false}
    }
    if(typeof window.requestIdleCallback==='function'){
      const job=window.requestIdleCallback(()=>place(code),{timeout:582})
      cancel=()=>window.cancelIdleCallback(job)
    }else{
      const job=window.setTimeout(()=>place(code),41)
      cancel=()=>window.clearTimeout(job)
    }
  }
  function dispose(){
    cancel()
    worker?.terminate()
  }
  const phases=[2.78,3.8,.66]
  const cranePositions=craneTrails.map((_,i)=>{
    const {x,z}=cranePoint(i,phases[i])
    return new T.Vector3(x,elevation(x,z),z)
  })
  function trio(bank?:ShapeBank){
    return craneTrails.map((_,i)=>{
      const model=wader(true,i===0,bank)
      model.root.visible=false
      const size=(leader.length/(100*meters*model.length))*[1,.98,.937][i]
      model.root.scale.setScalar(size)
      movingSubject(model.root)
      const patch=shadow.clone()
      patch.position.set(.344,.058,0)
      patch.scale.set(1.05,.256,1)
      model.root.add(patch)
      scene.add(model.root)
      return {...model,size,distance:0,phase:phases[i],bend:0}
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
  function show(camera:T.PerspectiveCamera,t:number,dt:number,x:number,z:number,focus?:Animal,call?:{bird:Species,level:number},study?:number){
    face.set(0,0,0)
    for(const {bird,approach,i} of flock){
      const model=approach(x,z,focus===bird)
      if(!model)continue
      const pose=focus===bird&&study!==undefined&&(bird.code==='tuftit'||bird.code==='grackle')?study*5.04:t+i*2
      if(!motion.matches)model.animate(pose,call?.bird===bird?call.level:0)
      if(focus===bird)model.closeup(camera)
    }
    const following=focus===leader
    if(!cranes&&(following||Math.hypot(x-326,z-1116)<160))cranes=trio()
    cranes?.forEach((crane,i)=>{
      const {root,size}=crane
      root.visible=(following||Math.hypot(x-326,z-1116)<160)&&!(focus&&isInsect(focus)&&camera.position.distanceTo(root.position)<size*5.25)
      if(!root.visible)return
      const clock=motion.matches?0:t
      const rest=Math.sin(clock*.53+[.73,2.21,4.21][i])
      // The leading crane pauses to look up while Figment watches.
      // Keep its feet at the actual stopping point on the same trail.
      const alert=following&&!i
      const pace=motion.matches||alert?0:1-T.MathUtils.smoothstep(rest,-.14,.41)
      const bend=alert||motion.matches?0:T.MathUtils.smoothstep(rest,.28,.8)
      crane.bend+=(bend-crane.bend)*(1-Math.exp(-dt*3.8))
      const probing=crane.bend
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
        craneFocus.set(.418,3.101-.314*probing,0)
        root.localToWorld(craneFocus)
        // Favor the sightline across the copper walls. Stay broadside
        // and keep the wingtips and end of the bill inside the frame.
        side.set(-.095,.199,Math.sin(pos.yaw)>.0?1:-1).applyQuaternion(root.quaternion).normalize()
        camera.position.copy(craneFocus).addScaledVector(side,size*Math.max(7.499,6.733/camera.aspect))
        subject.copy(craneFocus)
        camera.lookAt(craneFocus)
      }
    })
  }
  return {subject,face,show,nearest,craneFocus,cranePositions,prepare,dispose}
}
