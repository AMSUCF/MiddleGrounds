import {rig,type Delivery,type MeshData,type Subject} from './rig'
import {birdModel} from '../birds/model'
import type {ShapeBank} from '../birds/shape'

self.onmessage=({data}:MessageEvent<Subject>)=>{
  const {code}=data
  const surfaces:MeshData[]=[],transfer:Transferable[]=[]
  const bank:ShapeBank={save(g){
    // Copy before the rig translates the breast and mandible to their
    // pivots. Positions, indices and skin weights are mutable per animal.
    const a=g.attributes
    const surface={
      position:a.position.array.slice() as Float32Array,
      normal:a.normal.array.slice() as Float32Array,
      color:a.color.array.slice() as Float32Array,
      index:g.index!.array.slice() as Uint16Array|Uint32Array,
      vane:a.vane?.array.slice() as Int16Array|undefined
    }
    for(const array of Object.values(surface))if(array)transfer.push(array.buffer)
    surfaces.push(surface)
  }}
  // Wing paintings need a canvas and the garden portraits. Everything
  // else, including the hairs and flowers, is sampled on this thread.
  rig(data,true,bank,'garden')
  for(let i=0;i<2;i++){
    if(code==='sandhill')rig(data,false,bank)
    if(code==='dove')birdModel({code},false,true,bank)
  }
  const result:Delivery={code,surfaces}
  self.postMessage(result,{transfer})
}
