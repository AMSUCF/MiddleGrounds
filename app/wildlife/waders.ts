import * as T from 'three'
import {featherMaterial} from '../birds/plumage'
import {sculpt,type ShapeBank} from '../birds/shape'

type Point=[number,number,number]
const vec=(p:Point)=>new T.Vector3(...p)
const midnight=0x181b25,ivory=0xeee8da

// Upright, probing and half-folded poses come from the verge, copper bed
// and oak photos. Local +X points along the bill, Y=0 is the walking plane.
export function wader(crane:boolean,fine=false,bank?:ShapeBank){
  const root=new T.Group()
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.87})
  const body=sculpt(fine,bank),face=sculpt(fine,bank),lowerBill=sculpt(fine,bank)
  const dark=crane?0x484039:0x263546,light=crane?0xaea399:0x526479
  const height=crane?3.18:2.31,leg=crane?0x323039:0x77796a
  const washColor=new T.Color(),lit=new T.Color(light)
  body.loft([[-1.72,-.305,.004,.004],[-1.36,-.21,.29,.23],[-.97,-.12,.453,.391],
    [-.42,.016,.644,.547],[.064,.106,.68,.575],[.55,.204,.615,.519],
    [.93,.347,.458,.369],[1.13,.433,.271,.284],[1.254,.54,.02,.025]],
    (t,u,v,x,y,z)=>{
      const streak=.047*Math.cos(32*z+11*x)+.068*Math.sin(y*29+Math.cos(x*21))+.031*Math.cos(54*v+15*t)
      const high=T.MathUtils.smoothstep(u,.025,.968)
      return washColor.setHex(crane?0x8d8079:0x303f51).lerp(lit,high*.736+.158*t).multiplyScalar(1+streak).getHex()
    },74,12,0,{count:fine?3180:220,length:.06,width:.006,lift:.38,reverse:true})
  for(const s of [-1,1]){
    // Tertials droop far below the short tail of the cranes.
    for(let i=0;i<9;i++){
      const f=i/8
      body.feather([-.46,.22,s*(.12+.28*f)],[-1.7+.19*f,crane?-.987+.39*f:-.49+.19*f,s*(.14+.203*f)],
        .155,.137,(t,u)=>u<-.63?dark:t>.56?crane?0x675d58:0x354354:crane?0x756859:0x354456,s*.15,crane?.474:.16)
    }
    if(crane)for(let k=0;k<13;k++){
      const a=k/12,tip=.193*Math.sin(k*43.21)
      body.feather([-.641,-.014+.37*a,s*(.19+.179*a)],[-1.736+.233*a+tip,-1.051+.42*a+tip,s*(.118+.337*a)],
        .069,.076,(t,u)=>t>.882?0x665953:Math.abs(u)>.77?0x9b8d83:k%3?0x564943:0x6f5f55,s*.116,.461)
    }
    // Wrap separate rows of coverts around the same ellipsoid. Leaving
    // the leading edge tucked into the breast prevents a raised shoulder
    // seam, and the lowest rows overlap the long trailing tertials.
    const length=crane?1.242:1.176,thick=crane?.277:.251,high=crane?.601:.497
    const angle=crane?.245:.173,c=Math.cos(angle),d=Math.sin(angle)
    const shade=new T.Color(),blend=new T.Color(),base=new T.Color(crane?0x85776c:0x364456),edge=new T.Color(light)
    const dye=(_t:number,_u:number,_v:number,x:number,y:number,z:number)=>{
      const m=Math.cos(35*z+14*x)+.72*Math.sin(31*y-9*x)+.417*Math.sin(38*z+48*y)
      const patch=.32*Math.sin(16*y+Math.sin(x*7.73))+.31*Math.cos(9*y+x*10)
      return shade.copy(base).lerp(edge,.28+.187*patch+.146*y).multiplyScalar(1+.081*m).getHex()
    }
    body.oval([-.292,.132,.348*s],[length,high,thick],dye,angle,47,
      {count:fine?2163:225,length:.079,width:.0067,lift:.236,reverse:true})
    const surface=(a:number,b:number,lift:number):Point=>{
      const r=Math.sqrt(Math.max(.002,1-a*a-b*b))
      return [-.292+c*length*a-d*high*b,.132+d*length*a+c*high*b,s*(.348+thick*r+lift)]
    }
    const n=fine?12:8
    for(let row=0;row<4;row++)for(let j=0;j<n;j++){
      const u=(j+.5+.33*(row%2))/n*1.656-.873
      const h=Math.sqrt(1-u*u)
      const stagger=.033*Math.cos(j*23+row*12.797)
      const x=h*(.77-.352*row)+stagger
      const a=h*(.416+.016*row)+.043*Math.cos(55*j)
      const top=surface(x,u,-.026),tip=surface(x-a,u-.149*h,.019+.007*Math.sin(j*2.4))
      const grey=[0x918579,0x82746b,0x7f766f,0x918479,0x796862][(13*j+row)%5]
      const cool=[0x384a62,0x394b60,0x43556c,0x39485d,0x39485b][(13*j+row)%5]
      body.feather(top,tip,.997/n,.027,(t,u,_v,x,y,z)=>{
        const line=Math.abs(u),f=t+.161*line+.012*Math.sin(u*7+j)
        const tooth=.037*Math.cos(t*49-9*line+row)
        const margin=T.MathUtils.smoothstep(f+tooth,.873,1.049)
        const down=dye(t,u,_v,x,y,z)
        return shade.setHex(crane?grey:cool).lerp(blend.setHex(down),.363).lerp(edge,margin*(crane?.68:.342))
          .multiplyScalar(.94+tooth+(line<.068?.131:0)).getHex()
      },s*(.042+.014*h),.013)
    }
  }
  const trunk=body.mesh(featherMaterial(fine,material))
  trunk.position.y=height
  root.add(trunk)
  const red=0x9d2025,plum=0x41273e
  face.loft([[-.354,-.082,.012,.012],[-.257,-.025,.172,.174],[-.14,.01,.223,.192],
    [.016,.021,.211,.187],[.162,.018,.158,.156],[.294,.01,.087,.083],[.343,0,.015,.017]],
    (t,u,v,x,y)=>{
      if(!crane)return y>.136?0x533750:y<-.123?0x332336:plum
      if(y>.087-.35*x+.013*Math.sin(73*x)||x>-.032&&y>.008&&x<.195)return y>.17?0xc3433c:red
      return x<-.19?0x989490:y<.021&&x>-.12?ivory:0xd6d0c4
    },64,13,0,{count:fine?880:122,length:.018,width:.0018,lift:.24,reverse:true})
  const bill=crane?.996:1.311
  for(const s of [-1,1]){
    const mandible=s>0?face:lowerBill
    mandible.loft([[.135,-.018,.068,.102],[.31,-.01,.099,.086],[.59,-.03,.061,.052],
      [bill-.09,-.072,.026,.019],[bill,-.084,.002,.001]],(t,u)=>s*u<.08?midnight:
      crane?t<.45?0x443536:0x242329:t<.612?s>0?0x789fc5:0xb5cee1:midnight,28,8,s===1?1:-1)
    face.oval([.132,.033,s*.138],[.177,.057,.035],crane?0x8d2726:0x8a9a95,-.17)
    face.oval([.065,.053,s*.179],[.057,.056,.021],crane?0x57332b:0xb5b299)
    face.oval([.065,.053,s*.195],[.041,.041,.016],crane?0xdb892f:0xb3bc9a)
    face.oval([.069,.054,s*.209],[.024,.024,.013],0x151419)
    face.oval([.079,.068,s*.219],[.007,.007,.005],0xffffff,0,6)
    face.oval([.378,.025,s*.07],[.067,.012,.009],0x302934,-.093)
  }
  const head=face.mesh(material)
  const jaw=lowerBill.mesh(material)
  jaw.geometry.translate(-.173,.018,0)
  jaw.position.set(.173,-.018,0)
  head.add(jaw)
  root.add(head)

  // Resample rings around the neck's centerline so the throat stays round
  // through the S bend. The face and the bill move together at the last ring.
  const steps=fine?48:26,sides=fine?40:18
  const geometry=new T.BufferGeometry()
  const vertices=new T.BufferAttribute(new Float32Array((steps+1)*sides*3),3)
  vertices.setUsage(T.DynamicDrawUsage)
  const colors=[],indices=[]
  const c=new T.Color(),wash=new T.Color()
  for(let i=0;i<=steps;i++)for(let j=0;j<sides;j++){
    const t=i/steps,u=Math.cos(j*Math.PI*2/sides)
    if(crane){
      c.setHex(0x958780).lerp(wash.setHex(0xb1a8a1),T.MathUtils.smoothstep(t,.34,.88))
      c.lerp(wash.setHex(0xe2dcd2),T.MathUtils.smoothstep(t+.055*u,.807,1)*Math.max(0,u))
    }else{
      c.setHex(0x354050).lerp(wash.setHex(plum),T.MathUtils.smoothstep(t,.044,.38))
    }
    const grain=.084*Math.sin(j*26.216+i*1.91)+.072*Math.sin(i*31-j*9)+.073*Math.cos(j*21.5+i*.42)
    c.multiplyScalar(1+grain)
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
  const upright:Point[]=crane?[[.64,.31,0],[.95,.61,0],[1.097,1.09,0],[1.191,1.81,0],[1.248,2.43,0],[1.32,2.609,0],[1.449,2.685,0]]:
    [[.58,.26,0],[.993,.47,0],[1.31,.95,0],[1.46,1.38,0],[1.344,1.787,0],[1.472,2.004,0],[1.62,2.068,0]]
  const grazing:Point[]=[[.72,-.29,0],[.988,-.57,0],[1.198,-1.025,0],[1.452,-1.581,0],[1.798,-1.65,0],[2.141,-1.625,0],[2.339,-1.868,0]]
  const curve=new T.CatmullRomCurve3(upright.map(vec))
  const points=upright.map(vec),lowered=grazing.map(vec),center=new T.Vector3(),tangent=new T.Vector3()
  const legs=[-1,1].map(s=>{
    const top=sculpt(fine,bank),bottom=sculpt(fine,bank),foot=sculpt(fine,bank)
    top.taper([0,0,0],[0,-1,0],.058,.037,leg)
    top.oval([0,-.219,0],[.161,.302,.138],crane?0x797470:0x405061,-.01,16)
    top.oval([0,-1,0],[.071,.058,.068],leg)
    bottom.taper([0,0,0],[0,-1,0],.039,.028,leg)
    if(fine)for(let j=1;j<15;j++){
      const f=j/15,r=.039-.011*f
      bottom.oval([0,-f,0],[r*1.025,.013,r*1.025],crane?0x433f44:0x868a75,0,5)
    }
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
  function animate(time:number,phase=0,stride=0,bend=0,call=0){
    jaw.rotation.z=-call*(crane?.207:.148)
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
      const r=((crane?.155:.18)+.314*(1-t)**3.11)*(1-.746*T.MathUtils.smoothstep(t,.854,1))
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides,h=Math.cos(a)*r
        vertices.setXYZ(i*sides+j,center.x+tangent.y*h,center.y-tangent.x*h,Math.sin(a)*r)
      }
    }
    vertices.needsUpdate=true
    geometry.computeVertexNormals()
    head.position.copy(center)
    head.rotation.set(0,.294*Math.sin(time*.95)*(1-lean),-.106-lean*1.25+call*(crane?.186:.103)+.058*Math.sin(time*2.48),'YXZ')
    for(const {thigh,shin,toes,s} of legs){
      const step=phase+(s<0?Math.PI:0)
      const x=s*(crane?.407:.151)+stride*.64*Math.cos(step),y=stride*.226*Math.max(0,-Math.sin(step)),z=s*.226
      const kneeX=.51*x-.207-.1*lean,kneeY=base*.417+y*.52
      segment(thigh,.04,base-.21,z,kneeX,kneeY)
      segment(shin,kneeX,kneeY,z,x,y)
      toes.position.set(x,y,z)
      toes.rotation.z=-y*.75
    }
  }
  animate(0)
  const bounds=new T.Box3().setFromObject(root)
  return {root,bounds,face:head,length:crane?bounds.max.y:5.05,animate:(time:number,call=0)=>animate(time,0,0,0,call),walk:animate}
}
