import * as T from 'three'
import {lionTube} from './specimens'
import {redFlower} from './tubular'
import {coordinates,planter} from './surfaces'
import {fan} from './leaves'
import {sprayMesh} from './sprays'

// Preserve the same midrib, outline and vertex colors in distant groupings.
// Take a few samples from the full blade to avoid a change in pose.
function bladeSilhouette(g:T.BufferGeometry,grass=false,distant=false){
  const coarse=new T.BufferGeometry()
  const width=grass?2:(g.userData.columns??3),mid=Math.floor(width/2),edge=width-1
  const last=g.getAttribute('position').count-width
  const middle=Math.round(last/width*.51)*width
  const upper=Math.round(last/width*.81)*width
  const indices=distant?
    (grass?[0,middle,middle+1,upper,upper+1,last]:[mid,middle,middle+edge,last+mid]):
    grass?[0,1,middle,middle+1,upper,upper+1,last]:
    [mid,middle,middle+mid,middle+edge,upper,upper+edge,last+mid]
  for(const name of ['position','color','normal','surfaceKind']){
    const attribute=g.getAttribute(name)
    const data=indices.flatMap(i=>[attribute.getX(i),attribute.getY(i),attribute.getZ(i)])
    coarse.setAttribute(name,new T.Float32BufferAttribute(data,3))
  }
  coarse.setIndex(distant?(grass?[0,2,1,1,2,3,3,2,4,3,4,5]:[0,2,1,1,2,3]):
    grass?[0,1,2,2,1,3,2,3,4,4,3,5,4,5,6]:
    [0,2,1,0,3,2,1,2,4,2,3,5,4,2,6,2,5,6])
  return coarse
}
// Sample whole rows and columns of the actual surface. Petals keep
// their curl, the bract stays upright, and an iris keeps its colored
// throat. On fruit, wrap the last vertex back to the first in each ring.
function sampled(g:T.BufferGeometry,columns:number,rows:number,across:number,wrap=false){
  const last=g.attributes.position.count/columns-1
  const width=wrap?across:across+1
  const ids:number[]=[],index:number[]=[]
  for(let y=0;y<=rows;y++){
    const base=Math.round(last*y/rows)*columns
    for(let x=0;x<width;x++){
      const u=ids.length,v=u+1===width*(y+1)?u+1-width:u+1
      ids.push(base+Math.round(x*(wrap?columns:columns-1)/across))
      if(y<rows&&x<across)index.push(u,v,u+width,v,v+width,u+width)
    }
  }
  const result=new T.BufferGeometry()
  for(const [name,a] of Object.entries(g.attributes)){
    const data=new Float32Array(ids.length*a.itemSize)
    for(let j=0;j<ids.length;j++)for(let c=0;c<a.itemSize;c++)data[j*a.itemSize+c]=a.getComponent(ids[j],c)
    result.setAttribute(name,new T.BufferAttribute(data,a.itemSize))
  }
  result.setIndex(index)
  return result
}
export function surfaceVariants(shapes:Record<string,T.BufferGeometry>){
  const clusters=new Set(['leaf','lance','herb','strawberry','pinna','grass','pentas','toothed','wax','velvet','spiral','heartleaf'])
  const coarse:Record<string,T.BufferGeometry>={
    fan:fan(false,true),palm:fan(true,true),pot:planter(true),twig:new T.CylinderGeometry(.58,1,1,3,1,true),
    lion:lionTube(false),salvia:redFlower(true,false),scarlet:redFlower(false,false),ember:redFlower(false,false,true),
    pole:new T.CylinderGeometry(1,1,1,5),disc:new T.CylinderGeometry(1,1,1,9),
    soil:new T.CylinderGeometry(1,1,1,12),
    drupe:new T.IcosahedronGeometry(1,1),bud:new T.IcosahedronGeometry(1,1),petal:new T.IcosahedronGeometry(1,0)
  }
  const distant:Record<string,T.BufferGeometry>={
    drupe:new T.IcosahedronGeometry(1,0),bud:new T.IcosahedronGeometry(1,0),limb:new T.CylinderGeometry(.672,1,1,5,1),
    pot:new T.CylinderGeometry(1,.71,1,10),pole:new T.CylinderGeometry(1,1,1,4,1,true)
  }
  for(const [name,g] of [...Object.entries(coarse),...Object.entries(distant)]){
    coordinates(g,name)
    if(!g.getAttribute('color'))g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3))
  }
  const medium:Record<string,T.BufferGeometry>={}
  for(const name of clusters){
    const g=shapes[name]
    const cols=g.userData.columns??(name==='grass'?2:3)
    medium[name]=sampled(g,cols,cols===7?9:cols===2?7:4,cols===2?1:2)
    coarse[name]=bladeSilhouette(shapes[name],name==='grass')
    distant[name]=bladeSilhouette(shapes[name],name==='grass',true)
  }
  for(const name of ['sheath','ivory','lily','spoon','star','fall','standard','camellia','violet','princess','saucer','ray']){
    const g=shapes[name]
    const cols=g.userData.columns??(name==='lily'||name==='spoon'?9:name==='ray'||name==='star'?5:13)
    coarse[name]=sampled(g,cols,4,2)
    if(cols>5)medium[name]=sampled(g,cols,8,6)
  }
  for(const [name,cols] of Object.entries({berry:108,tomato:32,pepper:32,starfruit:125,bag:42})){
    const g=shapes[name]
    coarse[name]=sampled(g,cols,8,name==='starfruit'?15:10,true)
    medium[name]=sampled(g,cols,name==='berry'?30:16,name==='starfruit'?35:name==='berry'?36:18,true)
  }
  for(const name of ['bough','sprig','needles','fork','lichen']){
    const g=sprayMesh(name==='lichen',true)
    coordinates(g,name)
    distant[name]=g
  }
  return {clusters,coarse,distant,medium}
}
