import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector2,Vector3} from 'three'
import {archAt,footprint,wireGrid} from '../app/tour/bed-layout.ts'
import front from '../app/front-walk.json' with {type:'json'}
import loop from '../app/garden-loop.json' with {type:'json'}
import {angles,lineUp} from './yard-angles.mjs'

// Control points on visible edges of the reviewed yard crops. All
// measurements are in image pixels at 640 across. They constrain the
// relative layout in these views only and do not establish absolute scale.
export function checkAngles(){
  const camera=new PerspectiveCamera(57,1.5,.5,890)
  const shapes=Object.fromEntries(front.beds.map(b=>[b.id,footprint(b)]))
  const errors=[]
  function project(view,[x,z],y){
    lineUp(camera,view)
    const p=new Vector3(x,y,z).project(camera)
    return new Vector2(320*(1+p.x),view.height*(1-p.y)/2)
  }
  function marker(view,name,world,y,u,v,limit=15){
    const error=project(view,world,y).distanceTo(new Vector2(u,v))
    assert.ok(error<limit,name+' offset by '+error.toFixed(1)+' pixels in '+view.photo)
    errors.push(error)
  }
  function rim(view,id,coords,base=false){
    const {bed,contour,world}=shapes[id]
    const edge=contour.map(p=>project(view,world(p.u,p.v),base?0:bed.height))
    const offsets=coords.map(([x,y])=>{
      const p=new Vector2(x,y)
      return Math.min(...edge.map((a,i)=>{
        const d=edge[(i+1)%edge.length].clone().sub(a)
        const t=p.clone().sub(a).dot(d)/d.lengthSq()
        return p.distanceTo(d.multiplyScalar(Math.min(1,Math.max(0,t))).add(a))
      }))
    }).sort((a,b)=>a-b)
    const median=offsets[Math.floor(offsets.length/2)]
    // The older oblique view only exposes a short part of the far arm
    // through the foliage. Its outline is clearer in the summer photos.
    const obscured=view===angles.Lamp&&id==='vine-elbow'
    assert.ok(median<(obscured?12:8)&&offsets.at(-1)<(obscured?18:13),
      id+' edge in '+view.photo+' displaced by '+median.toFixed(1)+' pixels (median), '+offsets.at(-1).toFixed(1)+' (max)')
    errors.push(...offsets)
  }
  const {Copper,Wire,Elbow,Lamp,Doors,Table}=angles
  rim(Copper,'center',[[0,459],[33,459],[90,448],[178,418],[290,372],[350,345],[379,334],[375,324],[334,316],[298,312]])
  rim(Copper,'center',[[235,478],[282,450],[337,425],[381,394]],true)
  rim(Copper,'wire',[[336,251],[366,244],[411,241],[459,244],[514,252],[548,261],[339,258],[405,268],[473,278],[510,286]])
  rim(Copper,'wire',[[336,302],[398,315],[469,331],[527,345]],true)
  rim(Copper,'tomatoes',[[1,261],[36,259],[85,256],[113,255]])
  marker(Copper,'Bin rim',front.nurseryBin,12.41,237,160)
  marker(Copper,'Pale tower',front.towers.pale,20.78,323,101)
  marker(Copper,'Red tower',front.towers.red,22.4,362,97)
  const {bed,world}=shapes.wire,{middle,half,v,height}=wireGrid(bed)
  const top=bed.height-.34+height
  marker(Wire,'Short stake',world(middle-half,v),top-4.47,227,211)
  marker(Wire,'Center wire',world(middle,v),top,493,74)
  marker(Wire,'Red tower',front.towers.red,22.4,102,100)
  marker(Wire,'Red planter base',front.towers.red,.67,133,355)
  rim(Elbow,'pale',[[0,302],[38,246],[74,191],[126,114],[172,47],[188,16],[214,0],[461,1],[456,46],[446,112],[435,184],[426,256],[432,269],[493,271],[563,274],[633,276]])
  rim(Lamp,'pale',[[265,251],[269,259],[276,260],[304,257],[335,249],[368,229],[358,200]])
  rim(Lamp,'vine-elbow',[[59,288],[114,278],[142,260],[173,227],[165,223]])
  rim(Lamp,'middle',[[255,211],[309,186],[354,177]])
  marker(Lamp,'Lamp',front.edging.lamp,6.211,228,404)
  marker(Lamp,'Lamp base',front.edging.lamp,.17,251,482)
  for(const [i,u,v] of [[7,329,439],[6,402,400],[5,468,369],[4,526,340],[3,582,315],[2,630,290]]){
    marker(Lamp,'Hoop '+i,archAt(front.edging,i),0,u,v)
  }
  const {ramp,walls,table,roof}=loop.shed
  marker(Doors,'Eave',[walls[0]+walls[2],walls[1]],roof[0]-.59,223,126)
  marker(Doors,'Shed latch',[ramp[0]+.48,ramp[1]+ramp[3]/2],18.027,187,497)
  marker(Doors,'Ramp toe',[ramp[0]+ramp[2],ramp[1]+ramp[3]],.17,92,743)
  const [a,b,w,d]=table
  marker(Doors,'Front of table',[a+w,b],13.44,589,384)
  marker(Table,'Corner of table',[a+w,b],13.44,276,249)
  marker(Table,'Back of table',[a,b+d],15.38,295,185)
  errors.sort((a,b)=>a-b)
  return {yardViews:Object.keys(angles).length,points:errors.length,medianPixels:+errors[Math.floor(errors.length/2)].toFixed(1),maxPixels:+errors.at(-1).toFixed(1)}
}
