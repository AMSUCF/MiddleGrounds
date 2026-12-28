// One footprint for the site drawing, rigid panels, soil, foliage,
// camera clearances and paws. Angles are clockwise in the plan's x,z plane.
export type Bed={
  id:string,kind:string,x:number,z:number,turn:number,
  length:number,width:number,arm:number,height:number
}

// The upper brace ties the six curved ribs together partway up the
// flare. Use the same curve for the steel, the wire and the live vines.
export const stemRadius=3.08,waist=15.5,brace=29.2,topRing=36.6,topRadius=20.2
export const perchHeight=topRing+.25
export function ribRadius(y:number){
  const t=Math.min(1,Math.max(0,(y-waist)/(topRing-waist)))
  return stemRadius+(topRadius-stemRadius)*(1-(1-t)**.657)**2.138
}

// The low hoops run at a slight angle to the edge of the brick path.
// Fractional indices follow their shared baseline between the feet.
export function archAt({x,z,width,drift}:{x:number,z:number,width:number,drift:number},i:number):[number,number]{
  return [x+drift*i,z+width*i]
}

// Tubing lies on the inside of the curve. The small round lights sit
// opposite each other at the second stone, just below the taller lamp.
export function stoneBorder(stones:number[][],size:number){
  const offset=([x,z,deg]:number[],d:number)=>{
    const a=deg*Math.PI/180
    return [x+Math.sin(a)*d,z-Math.cos(a)*d] as const
  }
  const hose=stones.map((stone,i)=>offset(stone,size/2+1.46+.45*Math.sin(i*1.62)))
  const lights=[-1,1].map(s=>offset(stones[1],s*(size/2+1.98)))
  return {hose,lights}
}

// Looking up the aisle from the street, the left grid follows the
// near lip. The right grid is on the back lip, by the dry grasses.
// On each bed the center post is in line with both end posts.
export function wireGrid(b:Bed){
  const tomato=b.kind==='tomato'
  const half=(b.length-(tomato?7.92:10.56))/2
  const middle=tomato?1.26:1.05
  return {middle,half,v:(tomato?1:-1)*(b.width/2-2.06),height:tomato?16.26:17.46}
}

export function planterEdge([u,v,w,d]:number[],turn:number){
  const c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180)
  return (x:number,z:number)=>{
    const a=x-u-w/2,b=z-v-d/2
    // Allow for the small wheels which project beyond the long sides.
    return Math.hypot(Math.max(0,Math.abs(c*a+s*b)-w/2-1.65),Math.max(0,Math.abs(c*b-s*a)-d/2))
  }
}

export function footprint(b:Bed){
  const angle=b.turn*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
  const a=b.length/2,d=b.width/2,t=b.arm
  const r=t?5.83:(b.kind==='row'||b.kind==='bean')?4.09:4.48
  const world=(u:number,v:number):[number,number]=>[b.x+c*u-s*v,b.z+s*u+c*v]
  function rounded(u:number,v:number,w:number,h:number){
    const dx=Math.abs(u)-w+r,dz=Math.abs(v)-h+r
    return Math.sqrt(Math.max(dx,0)**2+Math.max(dz,0)**2)+Math.min(0,Math.max(dx,dz))-r
  }
  // Signed distance to the union of the two arms. The inside of the
  // elbow is walkable up to the rim, including the rounded outer ends.
  function distance(x:number,z:number){
    const u=c*(x-b.x)+s*(z-b.z),v=c*(z-b.z)-s*(x-b.x)
    return t?Math.min(rounded(u,v+d-t/2,a,t/2),rounded(u+a-t/2,v,t/2,d)):
      rounded(u,v,a,d)
  }
  const contour:{u:number,v:number,nx:number,nz:number}[]=[]
  function corner(x:number,z:number,q:number,inside=false){
    const radius=inside?.65:r,n=inside?5:10
    for(let i=0;i<=n;i++){
      const theta=(q+(inside?-1:1)*i/n)*Math.PI/2
      const nx=Math.cos(theta),nz=Math.sin(theta),side=inside?-1:1
      contour.push({u:x+radius*nx,v:z+radius*nz,nx:nx*side,nz:nz*side})
    }
  }
  corner(r-a,r-d,2)
  corner(a-r,r-d,3)
  if(t){
    corner(a-r,t-d-r,0)
    corner(t-a+.65,t-d+.65,-1,true)
    corner(t-a-r,d-r,0)
  }else corner(a-r,d-r,0)
  corner(r-a,d-r,1)
  function outline(inset=0){
    const points=contour.map(({u,v,nx,nz})=>world(u-inset*nx,v-inset*nz))
    return 'M'+points.map(([x,z])=>x.toFixed(2)+' '+z.toFixed(2)).join('L')+'Z'
  }
  return {bed:b,world,distance,contour,outline,radius:r}
}
export type Footprint=ReturnType<typeof footprint>
