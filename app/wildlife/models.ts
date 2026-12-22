import {birdModel} from '../birds/model'
import {isInsect,type Animal} from './records'
import {wader} from './waders'
import {pollinatorModel} from './bees'

export function modelFor(a:Animal,fine=false){
  if(isInsect(a))return pollinatorModel(a.code,fine)
  if(a.code==='sandhill'||a.code==='heron')return wader(a.code==='sandhill',fine)
  return birdModel(a,fine)
}
