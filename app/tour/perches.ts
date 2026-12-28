import * as T from 'three'
import {armRadius,poleZ,railSurface,platformEdges} from '../birds/feeder'
import type {ShapeBank} from '../birds/shape'
import {front} from '../model'
import {perchHeight,topRadius} from './bed-layout'
import {birdModel} from '../birds/model'

type Songbird=Pick<ReturnType<typeof birdModel>,'claws'|'root'>

// Bend just the toes around the round support in world units after
// scaling each bird. Blend into the leg below the feathers, leaving
// the skeleton and the posed body independent of the foot contact.
export function grip({root,claws}:Songbird,code='dove'){
  const rim=platformEdges[code]
  const branch=code==='carwre',hoop=code==='blujay'
  const shape=claws.geometry
  const pos=shape.getAttribute('position')
  root.updateMatrixWorld(true)
  const inverse=root.matrixWorld.clone().invert(),p=new T.Vector3()
  const radius=branch?.274:hoop?.25:armRadius
  const mid=branch?449:poleZ
  const top=branch?15.612:hoop?perchHeight:railSurface(root.position.x,poleZ)
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i)
    if(p.y>.512)continue
    const strength=1-T.MathUtils.smoothstep(p.y,.074,.512)
    p.applyMatrix4(root.matrixWorld)
    if(rim){
      // Toes crouch on the flat lip. Allow the nail to curl down
      // only where it has reached the outside edge of the board.
      const over=Math.abs(p.z-rim.middle)-rim.radius
      const relative=p.y-root.position.y,scale=root.scale.y
      const nail=Math.max(.004,relative/scale*.832)
      const curl=T.MathUtils.smoothstep(over,-.009,.047)
      p.y+=strength*scale*(nail-relative/scale)*(1-curl)
      p.applyMatrix4(inverse)
      pos.setXYZ(i,p.x,p.y,p.z)
      continue
    }
    const line=hoop?front.umbrellas[0][0]+topRadius-.04366*Math.abs(p.z-front.umbrellas[0][1]):mid+(branch?.0984*(p.x-455):0)
    const s=((hoop?p.x:p.z)-line)/radius
    const a=T.MathUtils.clamp(s,-1.992,1.992)
    const height=branch?top-.47*(p.x-455):hoop?top:railSurface(p.x,line)
    p.y+=strength*(height-top-radius*(1-Math.cos(a)))
    if(hoop)p.x+=strength*radius*(Math.sin(a)-s)
    else p.z+=strength*radius*(Math.sin(a)-s)
    p.applyMatrix4(inverse)
    pos.setXYZ(i,p.x,p.y,p.z)
  }
  pos.needsUpdate=true
  shape.computeVertexNormals()
  shape.computeBoundingSphere()
}

// The two upright birds and the bird seen in profile are a single
// observation. They share a stop, sound source and disposal lifetime.
export function companions(lead:T.Group,bank?:ShapeBank){
  const group=[] as ReturnType<typeof birdModel>[]
  for(const [x,facing,size] of [[792.191,-1.095,.986],[801.218,-1.463,.962]]){
    const bird=birdModel({code:'dove'},false,true,bank)
    const height=railSurface(x,poleZ)-railSurface(lead.position.x,poleZ)
    bird.root.position.set(x,lead.position.y+height,poleZ)
    bird.root.rotation.y=facing
    bird.root.scale.copy(lead.scale).multiplyScalar(size)
    grip(bird)
    lead.attach(bird.root)
    group.push(bird)
  }
  return (time:number)=>{
    group[0].animate(time*.867+1.191)
    group[1].animate(time*.719+3.826)
  }
}
