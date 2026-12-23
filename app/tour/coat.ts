import * as T from 'three'
import {sculpt,type Sculpt} from '../birds/shape'

export type Point=[number,number,number]
export type Profile=[number,number,number,number][]
type Paint=Parameters<Sculpt['surface']>[3]
type Fur=Parameters<Sculpt['surface']>[4]
const {PI,cos,sin,abs,exp}=Math
export const tau=PI*2
export const smooth=(v:number)=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)}
export function tint(a:number,b:number,t:number){
  t=Math.min(1,Math.max(0,t))
  const channel=(i:number)=>Math.round(((a>>i)&255)*(1-t)+((b>>i)&255)*t)
  return (channel(16)<<16)|(channel(8)<<8)|channel(0)
}
// Four controls per ring. Interpolate each separately so placement,
// width and depth can all change at the brow, waist and hocks.
export function section(profile:Profile,t:number){
  const top=profile.length-1, k=Math.min(Math.floor(top*t),top-1), f=top*t-k
  const aa=profile[Math.max(0,k-1)],bb=profile[k],cc=profile[k+1],dd=profile[Math.min(k+2,top)]
  const at=(j:number)=>{
    const a=aa[j],b=bb[j],c=cc[j],d=dd[j]
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
  }
  return [at(0),at(1),at(2),at(3)]
}
export function upright(s:Sculpt,p:Profile,paint:Paint,fur?:Fur,n=26){
  s.surface((p.length-1)*4,n,(t,u,v)=>{
    const [y,z,w,r]=section(p,t)
    return [w*u,y,z-r*v]
  },paint,fur)
}
export function cord(s:Sculpt,points:Point[],radius:number|((t:number)=>number),color:Paint,steps=18,around=8,fur?:Fur){
  const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
  const {normals,binormals}=curve.computeFrenetFrames(steps,false)
  const centers=curve.getSpacedPoints(steps)
  s.surface(steps,around,(t,u,v)=>{
    const idx=Math.round(t*steps),n=normals[idx],b=binormals[idx],c=centers[idx]
    const r=typeof radius==='number'?radius:radius(t)
    return [c.x+r*(u*n.x+v*b.x),c.y+r*(u*n.y+v*b.y),c.z+r*(u*n.z+v*b.z)]
  },color,fur)
}
export function finish(parent:T.Object3D,skin:Sculpt,material:T.Material){
  const obj=skin.mesh(material)
  // The tour caches static shadows. Moving parts receive sunlight but
  // must never bake a second dog onto the path when the cache updates.
  obj.castShadow=false
  obj.receiveShadow=true
  parent.add(obj)
  return obj
}

export const honey=0xcf874e, fawn=0xe4a96b, cream=0xffebc8, toast=0xaa6536
export function headSculpt(head:T.Group,fur:T.MeshStandardMaterial,gloss:T.MeshStandardMaterial){
  const s=sculpt(true)
  // Short nose bridge, cheek, stop and domed crown in a single surface.
  const skull:Profile=[
    [-1.51,-.26,.014,.02],[-1.48,-.3,.233,.151],[-1.39,-.29,.38,.268],
    [-1.2,-.25,.46,.32],[-1.005,-.183,.518,.39],[-.866,-.105,.606,.47],
    [-.76,.012,.716,.664],[-.575,.055,.851,.777],[-.265,.099,.926,.875],
    [.074,.115,.955,.902],[.39,.12,.871,.82],[.655,.13,.669,.63],
    [.824,.134,.363,.39],[.886,.12,.012,.016]
  ]
  const face=(t:number,u:number,v:number):Point=>{
    const [z,h,w,r]=section(skull,t)
    const x=w*u
    const y=h+r*v+.109*smooth((-v-.13)*1.422)*smooth((-z-.655)*4.51)
    const socket=exp(-(((abs(x)-.535)/.236)**2+((y-.095)/.206)**2+((z+.72)/.36)**2))
    const brow=exp(-(((abs(x)-.50)/.285)**2+((y-.35)/.118)**2+((z+.725)/.3)**2))
    return [x*(1-.031*socket),y,z+.082*socket-.049*brow]
  }
  s.surface(81,96,face,(_t,_u,_v,x,y,z)=>{
    const a=abs(x)
    const patch=(xx:number,yy:number,zz:number,w:number,h:number,l:number)=>
      exp(-(((a-xx)/w)**2+((y-yy)/h)**2+((z-zz)/l)**2))
    let c=tint(0xd78e52,0xf2bc79,.43+patch(.8,.49,-.31,.26,.48,.52)*.59)
    c=tint(c,toast,patch(.05,.38,-.82,.237,.75,.493)*.53)
    c=tint(c,cream,smooth((-.13-y)*2.53)*.78)
    c=tint(c,0xfad699,patch(.567,.355,-.736,.242,.135,.273)*.909)
    c=tint(c,0x6c412c,patch(.53,.072,-.727,.268,.219,.348)*1.18)
    c=tint(c,0x874923,patch(.38,-.047,-.99,.11,.26,.15)*.83)
    c=tint(c,0xffdfad,patch(.31,-.263,-1.325,.23,.225,.31))
    c=tint(c,0x74564b,patch(.04,-.224,-1.48,.267,.224,.185)*1.13)
    c=tint(c,0x664638,patch(.171,-.407,-1.389,.222,.093,.129)*.653)
    c=tint(c,0x865635,patch(.286,-.064,-1.152,.191,.158,.217)*.518)
    return c
  },{count:14700,length:.071,width:.0069,lift:.267})
  const pant=muzzle(head,fur)
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const u=(i%4)/4,v=Math.floor(i/4)
      const x=side*(.236+.104*u+.012*v),y=-.302-.046*v+.082*u,z=-1.461+.193*u+.008*v
      s.oval([x,y,z],[.014,.012,.012],0x7e5640,0,6)
      if(i%2===0)cord(s,[[x,y,z],[x+side*.19,y+.056,z+.023],[x+side*(.421+.073*v),y+.018-v*.058,z+.155]],
        t=>.005*(1-t)+.0012,0xf8e5c3,8,4)
    }
  }
  // Rounded triangular brown nose pad, dark wings and paired slits.
  const nose=sculpt(true)
  nose.surface(44,56,(t,u,v)=>{
    const k=PI*(t-.5),w=cos(k)
    return [.229*u*w*(1+.229*v*w),-.153+.183*v*w,-1.464+.159*sin(k)]
  },(_t,u,v)=>tint(0x2b1c21,0xb0897e,smooth(.466+v*.729-abs(u)*.32+.07*sin(136*u)*cos(v*231))))
  cord(nose,[[0,-.267,-1.565],[0,-.318,-1.531],[0,-.44,-1.474]],.012,0x422b29,9)
  const lids:T.Group[]=[]
  for(const side of [-1,1]){
    nose.oval([side*.109,-.162,-1.604],[.072,.049,.023],0x170f10,side*.64,10)
    cord(nose,[[side*.117,-.175,-1.604],[side*.174,-.173,-1.577],[side*.213,-.145,-1.535]],.014,0x2d1919,8)
    // Shape both lids around a dark limbal ring. The inner corners are lower.
    const eye=new T.Group()
    eye.position.set(side*.516,.076,-.684)
    eye.rotation.order='YXZ'
    eye.rotation.y=-side*.55
    eye.rotation.z=side*.165
    head.add(eye);lids.push(eye)
    const iris=sculpt(true)
    iris.oval([0,0,0],[.25,.204,.173],0x301b18,0,19)
    iris.oval([0,-.001,-.022],[.222,.186,.169],(_t,_u,_v,x,y)=>tint(0x110e10,0x795138,Math.max(0,-y*6.9)+.065*sin(66*Math.atan2(y,x))),0,20)
    iris.oval([0,.016,-.089],[.153,.142,.119],0x0e0c0f,0,19)
    for(const top of [true,false]){
      const pts:Point[]=[]
      for(let i=0;i<=10;i++){
        const a=PI*i/10
        pts.push([.224*cos(a),(top?.157:-.158)*sin(a),-.051-(top?.06:.049)*sin(a)])
      }
      cord(iris,pts,t=>(top?.018:.012)+.009*sin(PI*t),top?0x211414:0x432727,22)
    }
    finish(eye,iris,gloss)
    const light=sculpt(true)
    light.oval([-.053,.075,-.192],[.023,.018,.008],0xfff7e1,.22,8)
    light.oval([-.015,.061,-.205],[.009,.01,.006],0xfffce7,0,6)
    light.oval([.088,-.077,-.163],[.027,.007,.004],0xaeb9bb,.34,6)
    finish(eye,light,new T.MeshBasicMaterial({vertexColors:true}))
  }
  finish(head,s,fur)
  finish(head,nose,new T.MeshStandardMaterial({roughness:.52,vertexColors:true}))
  // Thin, cupped ears with a darker fold at the base and a pale hairy rim.
  const ears:T.Group[]=[]
  for(const side of [-1,1]){
    const ear=new T.Group(),e=sculpt(true)
    head.add(ear);ears.push(ear)
    ear.position.set(side*.649,.506,.12)
    ear.scale.set(1.084,1.061,1)
    ear.rotation.order='YXZ'
    ear.rotation.y=-side*.401
    const rings:Profile=[[-.244,-.03,.243,.16],[.0,-.034,.408,.193],
      [.276,.022,.447,.154],[.566,.078,.375,.105],[.816,.144,.28,.075],
      [1.11,.208,.154,.058],[1.295,.24,.057,.037],[1.326,.255,.009,.008]]
    e.surface(41,58,(t,u,v)=>{
      const [y,z,r,d]=section(rings,t)
      return [r*u+side*(.107*y-.072*sin(t*PI)),y,z-v*d-u*u*r*.682]
    },(t,u,v)=>{
      const edge=smooth((abs(u)-.73)*4.3)
      if(v<0)return tint(tint(honey,0xebaf6e,.46*t),toast,.28+.39*edge)
      const inner=tint(0x623831,0xd89382,.23+.72*smooth((t-.18)*2.5))
      return tint(inner,0xf7c788,Math.max(edge,smooth((t-.823)*6.4),smooth((.20-t)*6)))
    },{count:1870,length:.089,width:.0068,lift:.3})
    e.oval([-side*.198,.081,-.19],[.126,.232,.067],0xc69371,side*.25,12,{count:307,length:.156,width:.007,lift:.32})
    finish(ear,e,fur)
  }
  return {lids,ears,pant}
}

// Anchor the lower jaw just behind the mouth corners. Its lining joins
// the muzzle to the moving chin. The tongue curls over the lower lip
// when she pants, and tucks away completely with her mouth closed.
function muzzle(head:T.Group,fur:T.Material){
  const jaw=new T.Group(),pink=new T.Group()
  const hinge=new T.Vector3(0,-.324,-.699)
  head.add(jaw,pink)
  jaw.position.copy(hinge)
  pink.position.set(0,-.45,-1.06)
  const seam:Profile=[
    [-1.468,-.464,.01,.02],[-1.422,-.485,.213,.048],[-1.32,-.48,.312,.076],
    [-1.183,-.444,.387,.088],[-1.032,-.389,.456,.104],[-.898,-.329,.517,.111],
    [-.801,-.267,.566,.08],[-.706,-.231,.588,.014]
  ]
  const chin=sculpt(true),lip=sculpt(true),tongue=sculpt(true)
  chin.surface(50,40,(t,u,v)=>{
    const [z,y,w,h]=section(seam,t)
    return [u*w*(.934-.412*smooth((t-.468)*2.47)),y-h*.817+v*h*1.137,z]
  },(t,_u,v)=>tint(tint(0xf8dcb6,0xd9b889,t),0x472931,smooth((v-.275)*3.71)),
  {count:540,length:.056,width:.0058,lift:.32})
  const mandible=finish(jaw,chin,fur)
  mandible.position.copy(hinge).negate()
  for(const side of [-1,1]){
    const line:Point[]=seam.map(([z,y,w])=>[side*w,y,z])
    cord(lip,line,t=>.007+.019*sin(PI*t),t=>tint(0x654038,0x251622,t*1.412),28)
    for(let i=0;i<4;i++){
      const [z,y,w]=section(seam,.394+i*.095)
      const x=side*w*.908
      const length=i===1?.096:.049
      lip.taper([x,y-.004,z],[x-.009*side,y-length,z+.015],.026,.005,0xeddec1)
    }
  }
  const upper=finish(head,lip,fur)
  const palate=sculpt(true)
  palate.oval([0,-.618,-.979],[.376,.224,.174],0x341623,0,16)
  const throat=finish(head,palate,fur)
  const axis=new T.Vector3(1,0,0)
  const edge:number[]=[],moved:number[]=[],ix:number[]=[]
  for(let i=0;i<=34;i++){
    const [z,y,w,h]=section(seam,.412+.588*i/34)
    for(let j=0;j<=24;j++){
      const a=j*tau/24,f=(1-cos(a))*.5
      const shift=.723+.277*abs(cos(a))
      const vertex=new T.Vector3(w*sin(a)*shift,y+.036-f*(.037+1.341*h),z+.11*cos(a)**2)
      edge.push(...vertex.toArray())
      const v=vertex.clone().sub(hinge).applyAxisAngle(axis,-.603).add(hinge)
      moved.push(...vertex.lerp(v,f).toArray())
      if(i<34&&j<24){
        const k=i*25+j
        ix.push(k,k+1,k+25,k+25,k+1,k+26)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(edge,3))
  g.morphAttributes.position=[new T.Float32BufferAttribute(moved,3)]
  g.setIndex(ix);g.computeVertexNormals()
  const inside=new T.Mesh(g,new T.MeshStandardMaterial({color:0x341623,roughness:.74,side:T.DoubleSide}))
  head.add(inside)
  const curl:Profile=[
    [-.677,-.624,.008,.01],[-.653,-.602,.117,.04],[-.581,-.554,.224,.064],
    [-.453,-.438,.257,.085],[-.372,-.353,.243,.091],[-.259,-.294,.223,.099],
    [-.122,-.246,.21,.088],[.174,-.164,.132,.031]
  ]
  tongue.surface(43,39,(t,u,v)=>{
    const [z,y,w,h]=section(curl,t)
    return [w*u-.068*(1-t)**2,y+h*v-.013*exp(-u*u*104),z+.08*u*u*h]
  },(t,u)=>tint(0xf28a94,0x722f49,.096+smooth((t-.164)*1.432)*.82+.202*exp(-u*u*103)))
  finish(pink,tongue,new T.MeshStandardMaterial({vertexColors:true,roughness:.47}))
  return (open:number,time:number)=>{
    const r=smooth(open)
    jaw.rotation.x=-.603*r
    inside.visible=r>.003
    inside.morphTargetInfluences![0]=r
    upper.visible=r>.19
    throat.visible=r>.14
    throat.position.y=-.441*(1-r)
    throat.scale.y=r
    const out=smooth((r-.04)*1.146)
    pink.visible=out>.003
    pink.scale.set(.687+.313*out,.811*r,.589+.447*out)
    pink.rotation.z=-.051+.03*sin(7.2*time)
    pink.rotation.x=.051*sin(9.5*time)*out
  }
}
