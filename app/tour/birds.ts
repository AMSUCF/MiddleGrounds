import * as T from 'three'
import {meters} from '../model'
import {birds,type Species} from '../birds/records'
import {birdModel} from '../birds/model'

// Scale to the garden plan. Only the camera moves in for a closer look.
export function gardenBirds(scene:T.Scene){
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const flock=birds.map(bird=>{
    const {root,animate,length,bounds}=birdModel(bird)
    const scale=bird.length/(100*meters*length)
    root.position.set(...bird.at)
    root.scale.setScalar(scale)
    root.rotation.y=bird.facing
    const target=root.localToWorld(bounds.getCenter(new T.Vector3()))
    const eye=new T.Vector3(bird.code==='rebwoo'?-.18:.31,.19,1).applyQuaternion(root.quaternion).normalize()
    const width=bounds.max.x-bounds.min.x,height=bounds.max.y-bounds.min.y
    scene.add(root)
    function closeup(camera:T.PerspectiveCamera){
      const span=Math.max(width*1.59/camera.aspect,height*2.15,width*1.11)
      camera.position.copy(target).addScaledVector(eye,span*scale/(2*Math.tan(camera.fov*Math.PI/360)))
      camera.lookAt(target)
    }
    return {root,bird,animate,closeup}
  })
  return (camera:T.PerspectiveCamera,t:number,x:number,z:number,focus?:Species,call?:{bird:Species,level:number})=>{
    for(const {bird,root,animate,closeup} of flock){
      root.visible=Math.hypot(x-root.position.x,z-root.position.z)<110
      if(!root.visible)continue
      if(!motion.matches)animate(t+bird.rank*2,call?.bird===bird?call.level:0)
      if(focus===bird)closeup(camera)
    }
  }
}
