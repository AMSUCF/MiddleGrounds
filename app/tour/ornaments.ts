import * as T from 'three'
import {sculpt} from '../birds/shape'
import {dockY,grade} from './grounds'

// Both pots have an open lip. The same angular coordinate continues across
// the shoulder, rolled edge and inner wall, including the dips in the glaze.
function vessel(clay:boolean){
  const pot=sculpt(true)
  const profile=clay?
    [[0,2.61],[.6,3.15],[2.34,4.19],[5.32,4.62],[6.54,4.58],[6.65,4.95],[9.22,5.04],[9.33,4.94],
      [9.23,4.67],[7.02,4.46],[5.11,4.27],[3.8,3.78],[3.69,0]]:
    [[0,2.54],[.21,2.83],[1.48,3.65],[3.47,4.47],[5.91,4.98],[8.31,5.16],[8.49,5.07],
      [8.48,4.939],[8.31,4.84],[6.59,4.78],[5.46,4.58],[5.44,0]]
  const last=profile.length-1
  function point(t:number,u:number,v:number){
    const i=Math.min(last-1,Math.floor(t*last)),f=t*last-i
    const [a,b]=profile[i],[c,d]=profile[i+1],y=a+(c-a)*f,r=b+(d-b)*f
    const wave=clay?.49*v+.23*(u*u-v*v):1.27*(u*u-v*v)-.23*u
    const angle=Math.atan2(u,v)
    const noise=.41*Math.sin(33*angle)+.22*Math.cos(46*angle)+.37*Math.sin(11*angle)
    return {i,y:y+wave*(y/(clay?9.33:8.49))**4,r,noise}
  }
  pot.surface(last*14,176,(t,u,v)=>{
    const {y,r}=point(t,u,v)
    return [r*u,y,-r*v]
  },(t,u,v)=>{
    const {i,y,noise}=point(t,u,v)
    const fleck=Math.sin(t*217+u*769+v*107)
    if(i===last-1)return clay?0x895336:fleck>.47?0x74503b:0x684333
    if(clay){
      if(i>7)return 0xad6246
      if(i===4)return 0x9a583b
      return fleck+noise>1.22?0xcca083:y>6.58?0xd59872:0xc58c6a
    }
    const blue=y+noise*.14
    if(blue<2.91)return 0x819960
    if(blue<3.14)return 0x426260
    if(blue<4.27+.36*noise+.132*fleck)return blue<3.62?0x284475:0x325998
    if(i===6)return 0x76c8e3
    if(i===7||i===5||i===8)return fleck+noise>.93?0x19457a:0x2888b5
    return fleck>.91?0x2e86ad:0x329ec9
  })
  if(clay){
    // The brow band overhangs the forehead. Model both eyelids in relief,
    // with a continuous bridge, a flat tip and two small nostrils.
    const terra=0xc68e6c,shade=0x875339,high=0xd49c76
    for(const s of [-1,1]){
      pot.oval([4.533*s,4.76,.14],[.54,1.061,.61],terra,-s*.15,22)
      pot.oval([4.85*s,4.82,.43],[.157,.624,.368],0xaf7454,.11,18)
      for(let i=0;i<25;i++){
        const t=i/25,x=.31+2.656*t,z=Math.sqrt(4.602**2-x*x)
        const arch=Math.sin(Math.PI*t)
        pot.oval([s*x,5.056+.722*arch-.093*t,z-.031],[.158,.183,.189],high,0,7)
        pot.oval([s*x,4.916-.317*arch,z+.005],[.159,.204*arch+.032,.14*arch+.053],terra,0,7)
        pot.oval([s*x,4.91-.549*arch,z+.016],[.11,.045,.067],shade,0,7)
        pot.oval([s*x,4.842-.583*arch,z+.017],[.116,.052,.084],high,0,7)
      }
      pot.oval([.336*s,2.478,4.299],[.289,.187,.306],terra)
      pot.oval([.278*s,2.42,4.546],[.115,.051,.057],shade)
      pot.oval([s*.372,1.716,3.992],[.486,.094,.186],shade,.05*s)
      pot.oval([s*.357,1.803,3.992],[.519,.096,.17],high,.02*s)
    }
    pot.oval([0,1.579,3.84],[.716,.14,.215],terra,0,22)
    pot.taper([0,2.52,4.432],[0,5.446,4.403],.446,.192,high)
    pot.oval([0,2.599,4.466],[.417,.245,.436],terra)
  }
  const mesh=pot.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:clay?.9:.26,side:T.DoubleSide}))
  mesh.castShadow=true;mesh.receiveShadow=true
  return mesh
}

function rabbit(brown=false){
  const figure=sculpt(true)
  const stone=brown?0x925637:0xd3cec0,shade=brown?0x513128:0xa69c89
  figure.oval([0,2.264,0],[1.556,2.4,1.35],stone,.07,28)
  figure.oval([0,4.577,.39],[1.183,1.288,1.18],stone,0,25)
  for(const s of [-1,1]){
    figure.oval([s*.641,6.79,.021],[.382,1.995,.333],stone,s===1?-.448:.276,20)
    figure.oval([s*.682,7.017,.31],[.196,1.489,.061],shade,s===1?-.448:.276,18)
    figure.oval([s*1.187,1.56,-.11],[.698,1.346,1.021],stone,.122*s)
    figure.oval([s*1.188,.454,.619],[.471,.414,.95],stone)
    if(brown){
      figure.oval([s*.633,2.66,1.06],[.413,.894,.488],stone,s*.68,16)
      figure.oval([s*.421,2.255,1.41],[.423,.352,.33],stone)
      figure.oval([s*.65,4.81,1.301],[.282,.218,.19],shade,.12*s)
      figure.oval([s*.64,4.799,1.41],[.144,.147,.112],0xb67c52)
      figure.oval([s*.345,4.138,1.446],[.406,.321,.318],stone)
      for(let j=0;j<3;j++)figure.oval([s*(.269+j*.165),2.261,1.69],[.081,.18,.092],stone)
      continue
    }
    figure.oval([s*.937,3.965,1.196],[.461,1.023,.411],stone,s*.92,18)
    figure.oval([s*.695,4.722,1.27],[.524,.411,.412],stone)
    figure.oval([s*.252,4.32,1.512],[.358,.309,.255],stone)
    figure.oval([s*.562,4.999,1.562],[.143,.079,.104],shade,.041*s)
    for(let j=0;j<3;j++)figure.oval([s*(.513+j*.154),4.702,1.651],[.094,.219,.119],stone)
  }
  figure.oval([0,4.481,1.778],[.158,.113,.089],shade)
  figure.oval([0,1.429,-1.223],[.603,.621,.565],stone)
  const mesh=figure.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
  mesh.castShadow=true;mesh.receiveShadow=true
  return mesh
}

export function ornaments(scene:T.Scene){
  const glazed=vessel(false),face=vessel(true),hare=rabbit()
  glazed.position.set(708,dockY,231);glazed.rotation.y=.68
  face.position.set(480,grade(480,323),323);face.rotation.y=1.186
  hare.position.set(412,grade(412,838),838);hare.rotation.y=2.711
  const rust=rabbit(true)
  rust.position.set(817,grade(817,886),886)
  rust.rotation.y=-.61
  scene.add(glazed,face,hare,rust)
}
