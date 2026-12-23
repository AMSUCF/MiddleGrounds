import * as T from 'three'
import {coordinates} from './surfaces'

// Preserve the same midrib, outline and vertex colors in distant groupings.
// Take a few samples from the full blade to avoid a change in pose.
function bladeSilhouette(g:T.BufferGeometry,grass=false,distant=false){
  const coarse=new T.BufferGeometry()
  const width=grass?2:3
  const last=g.getAttribute('position').count-width
  const middle=Math.round(last/width*.51)*width
  const upper=Math.round(last/width*.81)*width
  const indices=distant?
    (grass?[0,middle,middle+1,upper,upper+1,last]:[1,middle,middle+2,last+1]):
    grass?[0,1,middle,middle+1,upper,upper+1,last]:
    [1,middle,middle+1,middle+2,upper,upper+2,last+1]
  for(const name of ['position','color','normal','surfaceKind']){
    const attribute=g.getAttribute(name)
    const data=indices.flatMap(i=>[attribute.getX(i),attribute.getY(i),attribute.getZ(i)])
    coarse.setAttribute(name,new T.Float32BufferAttribute(data,3))
  }
  coarse.setIndex(distant?(grass?[0,1,2,1,2,3,2,3,4,3,4,5]:[0,2,1,1,2,3]):
    grass?[0,1,2,2,1,3,2,3,4,4,3,5,4,5,6]:
    [0,2,1,0,3,2,1,2,4,2,3,5,4,2,6,2,5,6])
  return coarse
}
export function surfaceVariants(shapes:Record<string,T.BufferGeometry>){
  const clusters=new Set(['leaf','lance','herb','strawberry','pinna','grass'])
  const coarse:Record<string,T.BufferGeometry>={
    pot:new T.CylinderGeometry(1,.71,1,11),twig:new T.CylinderGeometry(.58,1,1,3,1,true),
    pole:new T.CylinderGeometry(1,1,1,5),disc:new T.CylinderGeometry(1,1,1,9),
    berry:new T.SphereGeometry(.876,9,7).scale(1,1.189,1).translate(0,-1.068,0),
    starfruit:new T.SphereGeometry(1,9,6),tomato:new T.SphereGeometry(1,9,6),pepper:new T.SphereGeometry(1,8,6),
    bud:new T.IcosahedronGeometry(1,1),petal:new T.IcosahedronGeometry(1,0)
  }
  const distant:Record<string,T.BufferGeometry>={
    bud:new T.IcosahedronGeometry(1,0),limb:new T.CylinderGeometry(.672,1,1,5,1),
    twig:new T.CylinderGeometry(.58,1,1,3,1,true),pole:new T.CylinderGeometry(1,1,1,4)
  }
  for(const [name,g] of [...Object.entries(coarse),...Object.entries(distant)]){
    coordinates(g,name==='berry'?'bud':name)
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3))
  }
  for(const name of clusters){
    coarse[name]=bladeSilhouette(shapes[name],name==='grass')
    distant[name]=bladeSilhouette(shapes[name],name==='grass',true)
  }
  for(const name of ['lily','spoon','star','fall','standard'])coarse[name]=shapes.ray
  return {clusters,coarse,distant}
}
