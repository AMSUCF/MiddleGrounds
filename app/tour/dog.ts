import * as T from 'three'

// Local forward is -Z. Proportions and the harness are based on the side and
// overhead views at 3:50 and 9:21 of the garden loop.
export function chihuahua(){
  const root=new T.Group(), body=new T.Group()
  root.add(body)
  const tan=0xd89250, honey=0xe7a862, cream=0xffe9c7, brown=0x904a2d, trim=0x314c3c
  const sphere=new T.SphereGeometry(1,18,14)
  const materials=new Map<number,T.MeshStandardMaterial>()
  function mesh(parent:T.Object3D,geo:T.BufferGeometry,color:number,x:number,y:number,z:number){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.84}))
    const obj=new T.Mesh(geo,materials.get(color))
    obj.position.set(x,y,z)
    parent.add(obj)
    return obj
  }
  function oval(parent:T.Object3D,color:number,x:number,y:number,z:number,a:number,b:number,c:number){
    const obj=mesh(parent,sphere,color,x,y,z)
    obj.scale.set(a,b,c)
    return obj
  }
  function limb(parent:T.Object3D,color:number,top:number,bottom:number,height:number,x:number,y:number,z:number){
    return mesh(parent,new T.CylinderGeometry(top,bottom,height,14),color,x,y,z)
  }
  oval(body,tan,0,3.64,.25,1.35,1.41,2.9)
  oval(body,cream,0,3.38,-1.25,1.24,1.36,1.48)
  oval(body,honey,0,3.54,1.91,1.29,1.26,1.37)
  oval(body,cream,0,3.15,2.53,1.01,.93,.76)
  oval(body,honey,0,4.65,-2.15,1.08,1.77,1.09).rotation.x=-.5
  // Dark green binding, pale fabric, circular patch and metal clasp.
  for(const [z,r] of [[-.99,1.48],[-1.96,1.31],[-.12,1.52]]){
    const jacket=limb(body,z===-.99?0xc5d499:trim,r-.05,r,z===-.99?1.92:.19,0,3.65,z)
    jacket.rotation.x=Math.PI/2
  }
  for (const side of [-1,1]){
    oval(body,trim,side*1.36,3.62,-.94,.12,.55,.55)
    oval(body,0x97afa1,side*1.44,3.62,-.94,.08,.37,.37)
    oval(body,0x446060,side*.7,4.88,-.94,.19,.12,.19)
  }
  limb(body,0x234756,.56,.58,.17,0,5.12,-1)
  limb(body,0x91c7cc,.4,.4,.13,0,5.23,-1)
  oval(body,cream,0,5.31,-1,.2,.05,.18)
  mesh(body,new T.TorusGeometry(.28,.065,7,15),0xd3c69d,0,5.19,-.3)
  const head=new T.Group()
  body.add(head)
  head.position.set(0,5.87,-2.86)
  oval(head,honey,0,.02,0,1.53,1.39,1.47)
  oval(head,cream,0,-.56,-.5,1.28,.81,1.16)
  oval(head,cream,0,-.36,-1.4,.82,.61,.91)
  oval(head,0x271c1a,0,-.15,-2.16,.41,.26,.25)
  oval(head,0x62473e,0,-.69,-2.03,.43,.049,.1)
  for(const side of [-1,1]){
    oval(head,0x392019,side*.9,.17,-1.13,.325,.375,.28)
    oval(head,0x171718,side*.91,.18,-1.22,.274,.31,.224)
    oval(head,0xffffff,side*.91-.078,.3,-1.42,.075,.074,.046)
    oval(head,cream,side*.85,.71,-1,.31,.15,.16)
    const ear=new T.Group()
    ear.position.set(side*.9,.75,0)
    ear.rotation.z=-side*.43
    ear.rotation.x=.18
    head.add(ear)
    const cone=limb(ear,tan,.08,.95,2.55,0,.81,0)
    cone.scale.z=.5
    const inner=limb(ear,0xc77963,.02,.66,1.86,0,.85,-.21)
    inner.scale.z=.46
    oval(ear,brown,0,.18,-.31,.47,.46,.08)
  }
  const tail=new T.Group()
  tail.position.set(0,4.16,2.81)
  body.add(tail)
  const path=new T.CatmullRomCurve3([[0,0,0],[.22,.72,.7],[.08,1.54,.77],[-.35,2.01,.32],[-.76,1.96,-.49],[-.55,1.51,-1.18]].map(p=>new T.Vector3(...p)))
  for(let i=0;i<=22;i++){
    const p=path.getPoint(i/22),r=.331+.08*Math.sin(i/7)-.032*Math.max(0,i-15)
    oval(tail,i<9?honey:cream,p.x,p.y,p.z,r,r,r)
  }
  const legs:{thigh:T.Group,ankle:T.Group,front:boolean,offset:number}[]=[]
  for(const front of [true,false])for(const side of [-1,1]){
    const thigh=new T.Group()
    body.add(thigh)
    thigh.position.set(side*.86,3.54,front?-1.65:1.93)
    oval(thigh,honey,0,-.43,0,.55,1,.65)
    limb(thigh,tan,.46,.32,1.48,0,-1,front?.14:-.1).rotation.x=front?-.15:.1
    const ankle=new T.Group()
    thigh.add(ankle)
    ankle.position.set(0,-1.63,front?.19:-.17)
    limb(ankle,honey,.32,.21,1.52,0,-.78,0)
    oval(ankle,cream,0,-1.59,-.18,.345,.3,.5)
    legs.push({thigh,ankle,front,offset:side*(front?1:-1)})
  }
  let phase=0
  function animate(t:number,speed:number,dt:number){
    const amount=Math.min(1,Math.abs(speed)/27)
    phase+=speed*dt*1.15
    body.position.y=.052*Math.sin(t*3)+amount*(.12-.13*Math.cos(phase*2))
    tail.rotation.y=.52*Math.sin(t*(6+amount*4))
    head.rotation.y=(1-amount)*(.33*Math.sin(t*1.5)+.1*Math.sin(t*3))
    head.rotation.x=-.12-.24*(1-amount)*Math.sin(t*1.6)+.054*amount*Math.sin(2*phase)
    for(const {thigh,ankle,front,offset} of legs){
      const flex=amount*Math.max(0,offset*Math.cos(phase))
      thigh.rotation.x=amount*offset*.57*Math.sin(phase)+(front?.41:-.4)*flex
      ankle.rotation.x=(front?-.95:.9)*flex
    }
  }
  return {root,animate}
}
