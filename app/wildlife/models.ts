import {albumBird} from './albumBirds'
import {butterflyModel} from './butterflies'
import {birdModel} from '../birds/model'
import {isButterfly,isInsect,type Animal} from './records'
import {wader} from './waders'
import {pollinatorModel} from './bees'

export function modelFor(a:Animal,fine=false,frame?:string){
  if(a.code==='owl'||a.code==='pigeon')return albumBird(a.code==='owl',fine)
  if(isButterfly(a))return butterflyModel(a.code,fine,frame)
  if(isInsect(a))return pollinatorModel(a.code,fine)
  if(a.code==='sandhill'||a.code==='heron')return wader(a.code==='sandhill',fine)
  return birdModel(a,fine)
}
