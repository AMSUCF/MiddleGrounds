import * as T from 'three'

// Local forward is -Z. Proportions and the harness are based on the side and
// overhead views at 3:50 and 9:21 of the garden loop.
export function figment(){
  const root=new T.Group(), body=new T.Group()
  root.add(body)
  const tan=0xce8547, honey=0xdb9b5d, cream=0xffe9c7, brown=0x904a2d, trim=0x314c3c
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
  oval(body,tan,0,3.64,.25,1.31,1.43,3.12)
  oval(body,cream,0,3.38,-1.25,1.24,1.36,1.48)
  oval(body,honey,0,3.54,1.91,1.29,1.26,1.37)
  oval(body,cream,0,3.11,2.46,1.01,.93,.78)
  oval(body,honey,0,4.65,-2.15,1.08,1.77,1.09).rotation.x=-.5
  // Dark green binding, pale fabric, circular patch and metal clasp.
  for(const [z,r] of [[-.99,1.48],[-1.96,1.31],[-.12,1.52]]){
    const jacket=limb(body,z===-.99?0xe4e6b0:trim,r-.05,r,z===-.99?1.92:.19,0,3.65,z)
    jacket.rotation.x=Math.PI/2
  }
  for (const side of [-1,1]){
    oval(body,trim,side*1.36,3.62,-.94,.12,.55,.55)
    oval(body,0x97afa1,side*1.44,3.62,-.94,.08,.37,.37)
    oval(body,0x446060,side*.7,4.88,-.94,.19,.12,.19)
  }
  // Pale printed fabric, dark piping and circular patch on the back.
  for(const side of [-1,1])for(const z of [-1.57,-.55]){
    const x=side*.96
    for(const [color,y,r] of [[0x506135,4.79,.26],[0xb8c448,4.84,.19],[0x8b5633,4.89,.1]]){
      oval(body,color,x,y,z,r,.083,r*1.28).rotation.z=-side*.68
    }
  }
  limb(body,0x234756,.59,.61,.17,0,5.12,-1)
  limb(body,0x91c7cc,.4,.4,.13,0,5.23,-1)
  oval(body,0x294551,0,5.31,-1,.31,.05,.3)
  oval(body,cream,0,5.36,-1,.084,.04,.092)
  mesh(body,new T.TorusGeometry(.28,.065,7,15),0x68aaaa,0,5.19,-.3)
  const head=new T.Group()
  body.add(head)
  head.position.set(0,5.78,-2.96)
  const ears:T.Group[]=[]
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
    ear.rotation.z=-side*.75
    ears.push(ear)
    ear.rotation.x=.18
    head.add(ear)
    const cone=limb(ear,tan,.11,.96,2.25,0,.72,0)
    cone.scale.z=.5
    const inner=limb(ear,0xc77963,.02,.66,1.78,0,.75,-.21)
    inner.scale.z=.46
    oval(ear,brown,0,.18,-.31,.47,.46,.08)
  }
  const tail=new T.Group()
  tail.position.set(0,4.16,2.81)
  body.add(tail)
  const path=new T.CatmullRomCurve3([[0,0,0],[.45,.64,.63],[1.1,1.13,.32],
    [1.34,1.22,-.53],[1.11,1.03,-1.5],[.64,.78,-2.05]].map(p=>new T.Vector3(...p)))
  const curl=new T.TubeGeometry(path,32,1,10,false)
  const pos=curl.getAttribute('position'),colors=[],v=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    const t=Math.floor(i/11)/32,p=path.getPointAt(t)
    v.fromBufferAttribute(pos,i).sub(p).multiplyScalar(.35-.22*t**3).add(p)
    pos.setXYZ(i,v.x,v.y,v.z)
    const color=new T.Color(tan).lerp(new T.Color(cream),Math.min(1,t*2.9))
    colors.push(color.r,color.g,color.b)
  }
  curl.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  curl.computeVertexNormals()
  tail.add(new T.Mesh(curl,new T.MeshStandardMaterial({vertexColors:true})))
  const tip=path.getPoint(1)
  oval(tail,cream,tip.x,tip.y,tip.z,.13,.13,.13)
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
    phase+=speed*dt*(Math.abs(speed)>45?.49:.68)
    body.position.y=.052*Math.sin(t*3)+amount*(.12-.13*Math.cos(phase*2))
    tail.rotation.y=.23*Math.sin(t*(6+amount*4))
    tail.rotation.x=.14*Math.cos(t*5)
    for(const [i,ear] of ears.entries()){
      ear.rotation.z=(1-i*2)*(.76+.057*Math.sin(2*phase)*amount+.14*Math.sin(3*t+i)**11)
    }
    head.rotation.y=(1-amount)*(.33*Math.sin(t*1.5)+.1*Math.sin(t*3))
    head.rotation.x=-.12-.17*(1-amount)*Math.sin(t*1.6)+.054*amount*Math.sin(2*phase)
    for(const {thigh,ankle,front,offset} of legs){
      const flex=amount*Math.max(0,offset*Math.cos(phase))
      thigh.rotation.x=amount*offset*.57*Math.sin(phase)+(front?.41:-.4)*flex
      ankle.rotation.x=(front?-.95:.9)*flex
    }
  }
  return {root,animate}
}
