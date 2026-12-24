import * as T from 'three'

type Point=[number,number,number]
type Paint=number|((t:number,u:number,v:number,x:number,y:number,z:number)=>number)
// Fine hairs follow the surface from the first ring to the last.
type Fibers={count:number,length:number,width:number,lift:number,reverse?:boolean}
type Ring=[number,number,number,number] // center x and y, vertical radius, half width

// A worker can bake the expensive surface sampling ahead of playback.
// Save the local mesh just before the rig applies pivots and skin weights.
export type ShapeBank={save?:(data:T.BufferGeometry)=>void,load?:()=>T.BufferGeometry}

// A single indexed surface batch for each moving part. Paint in surface coordinates
// so the bars wrap around each feather and the face markings move with the head.
export function sculpt(fine:boolean,bank?:ShapeBank){
  const points:number[]=[],colors:number[]=[],index:number[]=[]
  const pigment=new T.Color()
  const vanes:{start:number,length:number,sides:number,span:number}[]=[]
  const coats:{base:number,length:number,sides:number,fibers:Fibers}[]=[]
  function surface(length:number,sides:number,shape:(t:number,u:number,v:number)=>Point,paint:Paint,fibers?:Fibers){
    const base=points.length/3
    if(fibers)coats.push({base,length,sides,fibers})
    for(let i=0;i<=length;i++){
      const t=i/length
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides,u=Math.cos(a),v=Math.sin(a)
        const [x,y,z]=shape(t,u,v)
        points.push(x,y,z)
        pigment.setHex(typeof paint==='number'?paint:paint(t,u,v,x,y,z))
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
  function oval([x,y,z]:Point,[rx,ry,rz]:Point,paint:Paint,tilt=0,n=12,plumage?:Fibers){
    const a=Math.cos(tilt),b=Math.sin(tilt)
    surface(fine?n:Math.max(6,Math.round(n*.58)),fine?n*2:n,(t,u,v)=>{
      const d=Math.PI*(t-.5),r=Math.cos(d),h=Math.sin(d)*rx,k=r*u*ry
      return [x+h*a-k*b,y+k*a+h*b,z+r*v*rz]
    },paint,plumage)
  }
  // Cross sections run from tail to bill. Catmull-Rom interpolation rounds
  // the breast and tapers the transition into the neck.
  function loft(profile:Ring[],paint:Paint,sides=36,steps=5,half:0|-1|1=0,plumage?:Fibers){
    const last=profile.length-1
    surface(last*(fine?steps:Math.max(2,Math.round(steps*.55))),fine?sides:sides/2,(t,u,v)=>{
      const i=Math.min(last-1,Math.floor(t*last)),p=t*last-i
      const ring=profile[i].map((b,j)=>{
        const a=profile[Math.max(0,i-1)][j],c=profile[i+1][j],d=profile[Math.min(last,i+2)][j]
        return b+.5*p*(c-a+p*(2*a-5*b+4*c-d+p*(3*(b-c)+d-a)))
      })
      const h=half?half*Math.max(0,half*u):u
      return [ring[0],ring[1]+h*ring[2],v*ring[3]]
    },paint,plumage)
  }
  // Rachis extends from a to b. Bow the vane along the back of the wing.
  function feather(a:Point,b:Point,width:number,depth:number,paint:Paint,bow=0,curve=0,layer=-1){
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const c=Math.cos(angle),s=Math.sin(angle)
    const start=colors.length
    const length=typeof paint==='number'?(fine?18:7):(fine?45:23),sides=fine?20:12
    if(fine)vanes.push({start:start/3,length,sides,span:Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])})
    surface(length,sides,(t,u,v)=>{
      const r=Math.pow(Math.sin(t*Math.PI),.377)*(1.074-.19*t)*(1+.07*u),arc=4*t*(1-t)
      const x=a[0]+(b[0]-a[0])*t-s*u*width*r
      const y=a[1]+(b[1]-a[1])*t+c*u*width*r+arc*curve
      const thickness=v*depth*r*(1-.39*Math.abs(u))
      if(layer>=0){
        // The coverts lie almost flush on the rounded mantle. Distribute
        // the curve across each whole row. Embed the bases in the wing
        // and lift only the overlapping, paper-thin tips away from it.
        const dx=x+.421,dy=y-1.324
        const along=dx*.98348+dy*.18099,across=dy*.98348-dx*.18099
        const d=1-(along/1.093)**2-(across/.478)**2
        const cap=.428+.316*Math.sqrt(Math.max(.027,d))+.097*Math.min(0,d)
        const vane=.018*layer-.206*(1-t)**3+.059*t-.011*u*u+.009*u+.004*Math.sin(40*y+8*x)
        // Tuck exposed distal barbs under the silhouette where a
        // curved row turns over the trailing edge of the wing.
        const fold=Math.min(.419,Math.max(0,-d+.009))*.39
        return [x-fold*along,y-fold*across,Math.sign(a[2])*(cap+vane)+thickness]
      }
      return [x,y,a[2]+(b[2]-a[2])*t+thickness+arc*bow]
    },paint)
    // Rachis, overlapping vanes, and barbs angled back towards the tip.
    // Use local coordinates so a pale wing bar continues across the shaft.
    for(let i=0;i<=length;i++)for(let j=0;j<sides;j++){
      const t=i/length,u=Math.abs(Math.cos(j*2*Math.PI/sides))
      const barb=Math.cos(i*2.73-u*(6.19+4*t)+a[0]*27)
      const k=start+3*(i*sides+j)
      const light=1-(layer<0?.175:.082)*u*u+.031*barb+.121*(t-.5)+(u<.04?.059:0)
      for(let c=0;c<3;c++)colors[k+c]*=light
    }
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
  function geometry():T.BufferGeometry{
    if(bank?.load)return bank.load()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(index)
    g.computeVertexNormals()
    if(coats.length){
      // Interpolate the root and normal on the same triangles as the skin.
      // A tapered tip follows the local grain, even around a curl or shoulder.
      const normals=Array.from(g.getAttribute('normal').array)
      let seed=31791
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      const n=new T.Vector3(),along=new T.Vector3(),side=new T.Vector3()
      const pos=new T.Vector3(),c=new T.Color()
      for(const {base,length,sides,fibers:f} of coats){
        for(let i=0;i<f.count;i++){
          const a=rand()*length,b=rand()*sides,s=a%1,t=b%1
          const k=base+Math.floor(a)*sides,l=k+Math.floor(b),r=k+(Math.floor(b)+1)%sides
          const blend=(v:number[],j:number)=>s+t<1?
            (1-s-t)*v[l*3+j]+t*v[r*3+j]+s*v[(l+sides)*3+j]:
            (s+t-1)*v[(r+sides)*3+j]+(1-s)*v[r*3+j]+(1-t)*v[(l+sides)*3+j]
          for(let j=0;j<3;j++){
            pos.setComponent(j,blend(points,j))
            along.setComponent(j,points[(l+sides)*3+j]-points[l*3+j])
            n.setComponent(j,blend(normals,j))
          }
          n.normalize()
          along.addScaledVector(n,-along.dot(n)).normalize()
          if(f.reverse)along.negate()
          side.crossVectors(along,n).normalize()
          along.addScaledVector(side,(rand()-.5)*.56)
          const w=f.width*(.45+.72*rand()),h=f.length*(.45+.76*rand())
          const v=points.length/3
          pos.addScaledVector(n,-w*.12)
          points.push(pos.x-side.x*w,pos.y-side.y*w,pos.z-side.z*w,
            pos.x+side.x*w,pos.y+side.y*w,pos.z+side.z*w)
          pos.addScaledVector(along,h).addScaledVector(n,h*f.lift*(.58+rand()*.9))
          points.push(pos.x,pos.y,pos.z)
          c.setRGB(blend(colors,0),blend(colors,1),blend(colors,2)).multiplyScalar(.64+.62*rand())
          for(const scale of [.89,.92,1.16]){
            normals.push(n.x,n.y,n.z)
            colors.push(c.r*scale,c.g*scale,c.b*scale)
          }
          index.push(v,v+1,v+2)
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      g.setIndex(index)
    }
    if(vanes.length){
      // Coordinates along each feather remain attached during a head
      // turn or a tail flick. Zero identifies the skin between feathers.
      const data=new Int16Array(points.length)
      for(const {start,length,sides,span} of vanes){
        for(let i=0;i<=length;i++)for(let j=0;j<sides;j++){
          const k=3*(start+i*sides+j)
          data[k]=32767*Math.cos(j*2*Math.PI/sides)
          data[k+1]=32767*i/length
          data[k+2]=32767*Math.min(1,.04+span/3)
        }
      }
      g.setAttribute('vane',new T.BufferAttribute(data,3,true))
    }
    bank?.save?.(g)
    return g
  }
  function mesh(material:T.Material){
    const part=new T.Mesh(geometry(),material)
    part.castShadow=true
    return part
  }
  const draw={geometry,mesh,oval,loft,feather,taper,surface}
  if(bank?.load){
    const skip=()=>{}
    Object.assign(draw,{oval:skip,loft:skip,feather:skip,taper:skip,surface:skip})
  }
  return draw
}
export type Sculpt=ReturnType<typeof sculpt>
