import * as T from 'three'
import {sculpt} from '../birds/shape'

type Point=[number,number,number]
const vec=(p:Point)=>new T.Vector3(...p)
const midnight=0x181b25,ivory=0xeee8da

// Upright, probing and half-folded poses come from the verge, copper bed
// and oak photos. Local +X points along the bill, Y=0 is the walking plane.
export function wader(crane:boolean,fine=false){
  const root=new T.Group()
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.87})
  const body=sculpt(fine),face=sculpt(fine)
  const dark=crane?0x524946:0x263546,light=crane?0x9d9790:0x526479
  const height=crane?3.18:2.31,leg=crane?0x323039:0x77796a
  body.loft([[-1.72,-.305,.004,.004],[-1.36,-.21,.29,.23],[-.97,-.12,.453,.391],
    [-.42,.016,.644,.547],[.064,.106,.68,.575],[.55,.204,.615,.519],
    [.93,.347,.458,.369],[1.13,.433,.271,.284],[1.254,.54,.02,.025]],
    (t,u)=>u>.44?light:crane?(t>.63?0xa6a19b:0x928c86):0x344354,48,9)
  for(const s of [-1,1]){
    // Tertials droop far below the short tail of the cranes.
    for(let i=0;i<9;i++){
      const f=i/8
      body.feather([-.46,.22,s*(.12+.28*f)],[-1.7+.19*f,crane?-.987+.39*f:-.49+.19*f,s*(.14+.203*f)],
        .155,.137,(t,u)=>u<-.63?dark:t>.56?crane?0x675d58:0x354354:light,s*.15,crane?.474:.16)
    }
    body.oval([-.31,.249,.32*s],[1.135,.453,.284],crane?0x8d837a:0x48586b,.258,20)
    for(let row=0;row<3;row++)for(let j=0;j<10;j++){
      const f=j/9,h=.026+.47*f-.067*row
      const z=.572-.45*(f-.29)**2
      const x=.681-row*.452-.21*f
      body.feather([x,h+.206,s*(z-.163)],[x-.91+.17*f,h-.29-.17*row,s*(z-.052*row)],
        .116,.092,(t,u)=>{
          if(t>.91||u<-.71)return light
          if(crane)return (j+row)%3===0?0x90847c:0x827a76
          return row===2?0x334358:j%3===0?0x4b5c72:0x41536a
        },s*.122,.094)
    }
    // Narrow scalloped scapulars across the shoulder. The crane photo
    // shows dark centers and noticeably lighter feather margins.
    for(let row=0;row<3;row++)for(let j=0;j<11;j++){
      const f=j/10,x=.475-f*1.521+.088*(row%2),y=.505-.166*row-.268*f+.055*Math.sin(j*4.24+row)
      const z=(.562-.371*(f-.53)**2)+.035*row
      body.feather([x,y,s*(z-.039)],[x-.252-.042*row,y-.305-.023*Math.sin(j*4.3),s*z],.095,.056,
        (t,u)=>t>.899||u<-.612?light:crane?(j+row)%3?0x877c74:0x978981:0x40526a,s*.081,.038)
    }
    for(let j=0;j<5;j++){
      body.feather([.74,.53,s*(.26+j*.023)],[.50-j*.136,-.21-.076*j,s*(.423+j*.019)],
        .055,.04,crane?0x9c938c:0x313b52,s*.081)
    }
  }
  const trunk=body.mesh(material)
  trunk.position.y=height
  root.add(trunk)
  const red=0x9d2025,plum=0x442b41
  face.loft([[-.354,-.082,.012,.012],[-.257,-.025,.172,.174],[-.14,.01,.223,.192],
    [.016,.021,.211,.187],[.162,.018,.158,.156],[.294,.01,.087,.083],[.343,0,.015,.017]],
    (t,u,v,x,y)=>{
      if(!crane)return y>.136?0x533750:y<-.123?0x332336:plum
      if(y>.087-.35*x||x>-.032&&y>.008&&x<.195)return y>.17?0xbc3837:red
      return x<-.19?0x989490:y<.021&&x>-.12?ivory:0xd6d0c4
    },64,13)
  const bill=crane?.996:1.26
  for(const s of [-1,1]){
    face.loft([[.135,-.018,.068,.102],[.31,-.01,.099,.086],[.59,-.03,.061,.052],
      [bill-.09,-.072,.026,.019],[bill,-.084,.002,.001]],(t,u)=>s*u<.08?midnight:
      crane?t<.45?0x443536:0x242329:t<.612?s>0?0x7e93a7:0xb0bfd0:midnight,28,8,s===1?1:-1)
    face.oval([.132,.033,s*.138],[.177,.057,.035],crane?0x8d2726:0x8a9a95,-.17)
    face.oval([.065,.053,s*.179],[.057,.056,.021],crane?0x57332b:0xb5b299)
    face.oval([.065,.053,s*.195],[.041,.041,.016],crane?0xdb892f:0xd6d195)
    face.oval([.069,.054,s*.209],[.024,.024,.013],0x151419)
    face.oval([.079,.068,s*.219],[.007,.007,.005],0xffffff,0,6)
    face.oval([.378,.025,s*.07],[.067,.012,.009],0x302934,-.093)
  }
  const head=face.mesh(material)
  root.add(head)

  // Resample rings around the neck's centerline so the throat stays round
  // through the S bend. The face and the bill move together at the last ring.
  const steps=fine?48:26,sides=fine?40:18
  const geometry=new T.BufferGeometry()
  const vertices=new T.BufferAttribute(new Float32Array((steps+1)*sides*3),3)
  vertices.setUsage(T.DynamicDrawUsage)
  const colors=[],indices=[]
  const c=new T.Color()
  for(let i=0;i<=steps;i++)for(let j=0;j<sides;j++){
    const t=i/steps,u=Math.cos(j*Math.PI*2/sides)
    c.setHex(crane?t>.78&&u>.04?0xe0dad1:t>.43?0xa49f9d:0x938c85:
      t<.19?0x354050:t<.42?0x38283b:plum)
    c.multiplyScalar(1+.114*Math.sin(j*32+i*15)+.06*Math.cos(i*31-j*9))
    colors.push(c.r,c.g,c.b)
    if(i===steps)continue
    const a=i*sides+j,b=i*sides+(j+1)%sides
    indices.push(a,a+sides,b,b,a+sides,b+sides)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('position',vertices)
  geometry.setIndex(indices)
  const neck=new T.Mesh(geometry,material)
  neck.castShadow=true
  neck.frustumCulled=false
  root.add(neck)
  const upright:Point[]=crane?[[.64,.31,0],[.95,.61,0],[1.097,1.09,0],[1.145,1.81,0],[1.14,2.46,0],[1.252,2.675,0],[1.38,2.732,0]]:
    [[.58,.26,0],[.993,.47,0],[1.31,.95,0],[1.46,1.38,0],[1.344,1.787,0],[1.472,2.004,0],[1.62,2.068,0]]
  const grazing:Point[]=[[.72,-.29,0],[.988,-.57,0],[1.198,-1.025,0],[1.452,-1.581,0],[1.798,-1.65,0],[2.141,-1.625,0],[2.339,-1.868,0]]
  const curve=new T.CatmullRomCurve3(upright.map(vec))
  const points=upright.map(vec),lowered=grazing.map(vec),center=new T.Vector3(),tangent=new T.Vector3()
  const legs=[-1,1].map(s=>{
    const top=sculpt(fine),bottom=sculpt(fine),foot=sculpt(fine)
    top.taper([0,0,0],[0,-1,0],.058,.037,leg)
    top.oval([0,-.219,0],[.161,.302,.138],crane?0x797470:0x405061,-.01,16)
    top.oval([0,-1,0],[.071,.058,.068],leg)
    bottom.taper([0,0,0],[0,-1,0],.039,.028,leg)
    foot.oval([0,.041,0],[.072,.064,.068],leg)
    for(const j of [-1,0,1,2]){
      const end:Point=[j===2?-.163:j===0?.48:.39,.009,j===2?0:j*.194]
      foot.taper([0,.044,0],end,.033,.012,leg)
      foot.taper(end,[end[0]+(j===2?-.024:.052),.006,end[2]],.014,0,midnight)
    }
    const thigh=top.mesh(material),shin=bottom.mesh(material),toes=foot.mesh(material)
    root.add(thigh,shin,toes)
    return {thigh,shin,toes,s}
  })
  function segment(mesh:T.Mesh,x:number,y:number,z:number,u:number,v:number){
    mesh.position.set(x,y,z)
    mesh.rotation.z=Math.atan2(u-x,y-v)
    mesh.scale.y=Math.hypot(x-u,y-v)
  }
  function animate(time:number,phase=0,stride=0,bend=0){
    const lean=crane?bend:0
    const base=height-lean*.25+Math.cos(phase*2)*stride*.041+Math.sin(time*1.93)*.012
    trunk.position.y=base
    trunk.rotation.z=(crane?.184:.049)*(1-lean)-lean*.79
    curve.points.forEach((p,i)=>{
      p.copy(points[i]).lerp(lowered[i],lean)
      p.y+=base+.049*Math.sin(time*1.46+i*.28)*i/6
      p.x+=i/6*(.076*Math.sin(time*.97)+.14*stride*Math.sin(phase*2))
    })
    for(let i=0;i<=steps;i++){
      const t=i/steps
      curve.getPoint(t,center)
      curve.getTangent(t,tangent)
      const r=(crane?.149:.187)+.311*(1-t)**3.16+.02*t**5
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides,h=Math.cos(a)*r
        vertices.setXYZ(i*sides+j,center.x+tangent.y*h,center.y-tangent.x*h,Math.sin(a)*r)
      }
    }
    vertices.needsUpdate=true
    geometry.computeVertexNormals()
    head.position.copy(center)
    head.rotation.set(0,.294*Math.sin(time*.95)*(1-lean),-.106-lean*1.25+.058*Math.sin(time*2.48),'YXZ')
    for(const {thigh,shin,toes,s} of legs){
      const step=phase+(s<0?Math.PI:0)
      const x=s*(crane?.226:.151)+stride*.64*Math.cos(step),y=stride*.226*Math.max(0,-Math.sin(step)),z=s*.226
      const kneeX=.51*x-.207-.1*lean,kneeY=base*.417+y*.52
      segment(thigh,.04,base-.21,z,kneeX,kneeY)
      segment(shin,kneeX,kneeY,z,x,y)
      toes.position.set(x,y,z)
      toes.rotation.z=-y*.75
    }
  }
  animate(0)
  const bounds=new T.Box3().setFromObject(root)
  return {root,bounds,length:crane?bounds.max.y:5.05,animate:(time:number)=>animate(time),walk:animate}
}
