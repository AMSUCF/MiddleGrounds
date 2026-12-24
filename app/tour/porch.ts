import * as T from 'three'
import {photo} from '../model'
import type {Parts,XYZ} from './batch'

// A painted wooden cutout on a stake. Trace the unobstructed hook and
// the bow in the December 23 close-up. The opposite hook is partly behind
// a shrub. Reflect the visible one across the center of the two canes.
function paintedCanes(p:Parts){
  const print=new T.TextureLoader().load(photo('surface-ribbon'))
  print.colorSpace=T.SRGBColorSpace
  print.anisotropy=4
  const face=new T.MeshStandardMaterial({map:print,roughness:.74})
  const wood=new T.MeshStandardMaterial({color:0xccac8c,roughness:.85})
  const hook=new T.Shape()
  hook.moveTo(186,-314)
  hook.bezierCurveTo(208,-236,278,-108,323,-71)
  hook.bezierCurveTo(371,-26,455,-45,458,-135)
  hook.bezierCurveTo(461,-196,409,-296,373,-277)
  hook.bezierCurveTo(342,-261,403,-201,399,-146)
  hook.bezierCurveTo(396,-113,365,-101,344,-126)
  hook.bezierCurveTo(317,-149,252,-270,223,-323)
  hook.lineTo(186,-314)
  const handle=new T.Shape()
  handle.moveTo(155,-321)
  handle.quadraticCurveTo(191,-519,202,-657)
  handle.bezierCurveTo(204,-684,244,-670,246,-662)
  handle.quadraticCurveTo(229,-467,196,-317)
  handle.lineTo(155,-321)
  const bow=new T.Shape()
  bow.moveTo(72,-282)
  bow.bezierCurveTo(86,-190,91,-147,138,-221)
  bow.lineTo(170,-269)
  bow.quadraticCurveTo(194,-263,211,-280)
  bow.bezierCurveTo(258,-243,296,-211,325,-236)
  bow.bezierCurveTo(320,-273,310,-307,309,-348)
  bow.quadraticCurveTo(309,-370,255,-353)
  bow.lineTo(297,-419)
  bow.bezierCurveTo(296,-442,258,-429,238,-488)
  bow.lineTo(201,-337)
  bow.quadraticCurveTo(177,-343,156,-325)
  bow.lineTo(94,-408)
  bow.quadraticCurveTo(79,-394,58,-350)
  bow.quadraticCurveTo(59,-335,109,-312)
  bow.quadraticCurveTo(61,-304,72,-282)
  for(const side of [-1,1,0]){
    const shape=new T.ExtrudeGeometry(side?[hook,handle]:bow,
      {depth:side?.21:.32,bevelThickness:.61,bevelSize:.48,bevelSegments:2,curveSegments:12})
    const {position,uv}=shape.attributes
    for(let j=0;j<position.count;j++){
      const a=position.getX(j),b=-position.getY(j)
      // Remove the oblique view of the jamb, keeping the paint aligned.
      uv.setXY(j,a/492,1-b/690)
      position.setXYZ(j,(a-188+.182*(b-304))*.0348,
        (673-b+.136*(a-207))*.0318,position.getZ(j)*.215)
    }
    shape.computeVertexNormals()
    const sign=new T.Mesh(shape,[face,wood])
    sign.scale.x=side||1
    sign.rotation.x=-.096
    p.place(sign,627.18,.16,822.83+(side?.348*side:.789))
  }
  p.part('plank',0xae7751,627.18,6.64,821.14,1.33,13.55,.84,0,-.118)
  const tie=(t:number):XYZ=>[623.52+7.32*t,19.47-7.2*t*(1-t),821.32]
  for(let i=0;i<12;i++)p.bar(0xa78b69,tie(i/12),tie((i+1)/12),.055)
}

// Narrow return by the front door, seen from the porch and the walk.
export function porch(p:Parts){
  const {box,bar,part,leaf,rand}=p
  const vary=(n:number)=>n*(rand()*2-1)
  const dark=[0x35552a,0x324720,0x557631,0x466731,0x506a39]
  for(const [x,z,height,r] of [[581,832,19,5],[581,843,14,4],[584,850,12,6],
    [583,859,10,6],[590,825,17,5],[596,828,13,6],[602,828,8,6],
    [614,824,16,5],[590,847,8,4],[581,867,9,4],[618,826,7,2]]){
    for(let j=0;j<12;j++){
      const a=j*2.4,radius=r*Math.sqrt(rand()),h=height*(.51+.63*rand())
      const at=(t:number):XYZ=>[x+t*radius*Math.sin(a)+.36*Math.sin(t*6),
        h*t,z+t*radius*Math.cos(a)+.23*Math.cos(t*6)]
      for(let k=0;k<3;k++)bar(0x887045,at(k/3),at((k+1)/3),.109-.017*k,true)
      for(let k=0;k<7;k++){
        const length=2.81+rand()*1.68,dir=a+1.571*k
        for(const s of [0,Math.PI]){
          const close=x===581&&z<850||x===584||x===590
          leaf(dark[(k+j)%5],...at(.283+.118*k),length*(close?.359:.407),length,dir+s,
            1.87-.16*k+vary(.33),close?'toothed':'leaf')
        }
      }
      if(x===614&&j%3===0){
        for(let k=0;k<5;k++)part('spoon',0xeaba2f,...at(1),.631,.472,1.121,k*1.257,-.39)
        part('bud',0xe2971e,...at(1),.331,.301,.324)
      }
    }
  }
  for(const [x,z] of [[591,862],[602,853],[607,844],[612,837],[620,832],[598,871],[588,937],[599,936],
    [612,939],[634,938],[630,946],[615,934],[632,955]]){
    for(let j=0;j<59;j++){
      const h=4.8+rand()*5.7
      part('grass',dark[j%5],x+vary(1),-.061,z+vary(1),.23+rand()*.217,h,h*.705,
        j*2.4,vary(.413))
    }
  }
  // The emitter takes a shallow loop through the tufts, then along the wall.
  const tube:XYZ[]=[[588,.18,912],[587,.18,871],[607,.18,855],[604,.18,840],[600,.18,835],
    [591,.18,833],[589,.18,824],[615,.18,823]]
  for(let j=1;j<tube.length;j++)bar(0x4a3828,tube[j-1],tube[j],.144)
  const steel=0x413f3c
  for(const [x,z] of [[621.91,825.05],[611,940]]){
    part('pole',steel,x,4.23,z,.343,8.46,.343)
    part('disc',0xc0b695,x,8.32,z,1.513,1.961,1.513)
    part('cone',0x656d71,x,10,z,3.014,1.831,3.014)
    part('disc',steel,x,10.76,z,.814,.63,.814)
  }
  paintedCanes(p)
  // Street-side black mailbox beside the near fork. Omit address markings.
  part('plank',0x262425,551,9,1086,1.94,19,1.94,-.3)
  box(0x282729,551,18,1086,4.17,3.739,8.684,-.3)
  part('disc',0x2d2d2d,551,19.74,1086,2.111,8.61,2.111,-.3,Math.PI/2)
  box(0x363635,549.71,18,1090.223,4.193,3.651,.375,-.3)
  box(0x342f29,549.6,20.72,1090.42,.646,.622,1.454,-.3)
}
