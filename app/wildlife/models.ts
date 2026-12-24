import {rig,type Subject} from './rig'
import type {ShapeBank} from '../birds/shape'
import {butterflyWings} from './wings'
import {isButterfly,isInsect,type Animal} from './records'

export function subjectFor(a:Animal):Subject{
  return {code:a.code,kind:isButterfly(a)?'butterfly':isInsect(a)?'bee':'bird'}
}

export function modelFor(a:Animal,fine=false,frame?:string,bank?:ShapeBank){
  const subject=subjectFor(a)
  const wings=subject.kind==='butterfly'?butterflyWings(a.code,fine):undefined
  return rig(subject,fine,bank,frame,wings)
}
