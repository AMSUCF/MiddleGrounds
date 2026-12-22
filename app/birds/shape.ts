import * as T from 'three'

type Point=[number,number,number]
type Paint=number|((t:number,u:number,v:number,x:number,y:number)=>number)
type Ring=[number,number,number,number] // center x and y, vertical radius, half width

// A single indexed surface batch for each moving part. Paint in surface coordinates
// so the bars wrap around each feather and the face markings move with the head.
export function sculpt(fine:boolean){
  const points:number[]=[],colors:number[]=[],index:number[]=[]
  const pigment=new T.Color()
  function surface(length:number,sides:number,shape:(t:number,u:number,v:number)=>Point,paint:Paint){
    const base=points.length/3
    for(let i=0;i<=length;i++){
      const t=i/length
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides,u=Math.cos(a),v=Math.sin(a)
        const [x,y,z]=shape(t,u,v)
        points.push(x,y,z)
        pigment.setHex(typeof paint==='number'?paint:paint(t,u,v,x,y))
        // Break up solid patches along the grain of the contour feathers.
        if(length>32&&sides>24){
          const grain=Math.sin(172*z+56*y+15*x)*.044+Math.sin(114*y-6*x+42*z)*.048
          pigment.multiplyScalar(1+grain)
        }
        colors.push(pigment.r,pigment.g,pigment.b)
        if(i===length)continue
        const k=base+i*sides+j,l=base+i*sides+(j+1)%sides
        index.push(k,l,k+sides,l,l+sides,k+sides)
      }
    }
  }
  function oval([x,y,z]:Point,[rx,ry,rz]:Point,paint:Paint,tilt=0,n=12){
    const a=Math.cos(tilt),b=Math.sin(tilt)
    surface(fine?n:Math.max(6,Math.round(n*.58)),fine?n*2:n,(t,u,v)=>{
      const d=Math.PI*(t-.5),r=Math.cos(d),h=Math.sin(d)*rx,k=r*u*ry
      return [x+h*a-k*b,y+k*a+h*b,z+r*v*rz]
    },paint)
  }
  // Cross sections run from tail to bill. Catmull-Rom interpolation rounds
  // the breast and tapers the transition into the neck.
  function loft(profile:Ring[],paint:Paint,sides=36,steps=5,half:0|-1|1=0){
    const last=profile.length-1
    surface(last*(fine?steps:Math.max(2,Math.round(steps*.55))),fine?sides:sides/2,(t,u,v)=>{
      const i=Math.min(last-1,Math.floor(t*last)),p=t*last-i
      const ring=profile[i].map((b,j)=>{
        const a=profile[Math.max(0,i-1)][j],c=profile[i+1][j],d=profile[Math.min(last,i+2)][j]
        return b+.5*p*(c-a+p*(2*a-5*b+4*c-d+p*(3*(b-c)+d-a)))
      })
      const h=half?half*Math.max(0,half*u):u
      return [ring[0],ring[1]+h*ring[2],v*ring[3]]
    },paint)
  }
  // Rachis extends from a to b. Bow the vane along the back of the wing.
  function feather(a:Point,b:Point,width:number,depth:number,paint:Paint,bow=0,curve=0){
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const c=Math.cos(angle),s=Math.sin(angle)
    surface(typeof paint==='number'?(fine?12:7):(fine?44:27),fine?16:12,(t,u,v)=>{
      const r=Math.pow(Math.sin(t*Math.PI),.38)*(1.1-.24*t),arc=4*t*(1-t)
      return [a[0]+(b[0]-a[0])*t-s*u*width*r,a[1]+(b[1]-a[1])*t+c*u*width*r+arc*curve,
        a[2]+(b[2]-a[2])*t+v*depth*r*(1-.22*Math.abs(u))+arc*bow]
    },paint)
  }
  function taper(a:Point,b:Point,r:number,end:number,paint:number){
    const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
    const p=new T.Vector3(0,0,1)
    if(Math.abs(axis.z)>.99)p.set(0,1,0)
    p.cross(axis).normalize()
    const q=new T.Vector3().crossVectors(axis,p)
    surface(1,fine?10:6,(t,u,v)=>{
      const w=r+t*(end-r)
      return [a[0]+t*(b[0]-a[0])+w*(u*p.x+v*q.x),
        a[1]+t*(b[1]-a[1])+w*(u*p.y+v*q.y),
        a[2]+t*(b[2]-a[2])+w*(u*p.z+v*q.z)]
    },paint)
  }
  function mesh(material:T.Material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(index)
    g.computeVertexNormals()
    const part=new T.Mesh(g,material)
    part.castShadow=true
    return part
  }
  return {mesh,oval,loft,feather,taper,surface}
}
export type Sculpt=ReturnType<typeof sculpt>
