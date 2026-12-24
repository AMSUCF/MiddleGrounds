import * as T from 'three'
import {albumBird} from './albumBirds'
import {wader} from './waders'
import {birdModel} from '../birds/model'
import type {ShapeBank} from '../birds/shape'
import {butterflyModel} from './butterflies'
import {pollinatorModel} from './bees'
import type {butterflyWings} from './wings'

export type Subject={code:string,kind:'bird'|'bee'|'butterfly'}
export function rig({code,kind}:Subject,fine:boolean,bank?:ShapeBank,frame?:string,wings?:ReturnType<typeof butterflyWings>){
  if(kind==='butterfly')return butterflyModel(code,fine,frame,bank,wings)
  if(kind==='bee')return pollinatorModel(code,fine,bank)
  if(code==='owl'||code==='pigeon')return albumBird(code==='owl',fine,bank)
  if(code==='sandhill'||code==='heron')return wader(code==='sandhill',fine,bank)
  return birdModel({code},fine,false,bank,frame==='garden')
}

// Only numeric attributes cross the thread boundary. Uses the same rig,
// animation and shader builders for live and background-built models.
export type MeshData={
  position:Float32Array,normal:Float32Array,color:Float32Array,
  vane?:Int16Array,index:Uint16Array|Uint32Array
}
export type Delivery={code:string,surfaces:MeshData[]}
export function unpack(surfaces:MeshData[]):ShapeBank{
  let i=0
  return {load(){
    const {position,normal,color,vane,index}=surfaces[i++]
    const data=new T.BufferGeometry()
    for(const [key,array] of Object.entries({position,normal,color}))
      data.setAttribute(key,new T.BufferAttribute(array,3))
    if(vane)data.setAttribute('vane',new T.BufferAttribute(vane,3,true))
    data.setIndex(new T.BufferAttribute(index,1))
    return data
  }}
}
