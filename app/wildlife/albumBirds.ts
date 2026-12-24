import * as T from 'three'
import {articulated,featherMaterial} from '../birds/plumage'
import {sculpt,type ShapeBank} from '../birds/shape'

type Pt=[number,number,number]
const umber=0x37302f,bark=0x5c514c,cream=0xe5dfd5,ink=0x211d20
// One contour from tail to crown. The yard pigeon has a heavy pale
// breast and a violet-and-green throat with a much finer feather texture.
function rockPigeon(fine:boolean,bank?:ShapeBank){
  const p=sculpt(fine,bank)
  const profile=[
    [-1.982,1.326,-1.969,1.314,.012],[-1.472,1.815,-1.317,1.088,.39],
    [-.863,2.173,-.747,.845,.728],[-.49,2.358,.026,.705,.905],
    [-.127,2.427,.664,.864,.986],[.069,2.541,1.216,1.183,.956],
    [.193,2.673,1.431,1.721,.852],[.284,2.832,1.495,2.192,.698],
    [.383,3.034,1.423,2.623,.56],[.418,3.278,1.586,3.072,.512],
    [.479,3.482,1.69,3.273,.498],[.608,3.678,1.599,3.556,.417],
    [.808,3.783,1.409,3.723,.258],[1.044,3.828,1.063,3.828,.004]
  ]
  const rings=fine?143:52
  const sections=Array.from({length:rings+1},(_,i)=>{
    const d=13*i/rings,k=Math.min(Math.floor(d),12),f=d-k
    return profile[k].map((b,j)=>{
      const a=profile[Math.max(0,k-1)][j],c=profile[k+1][j],q=profile[Math.min(k+2,13)][j]
      return b+.5*f*(c-a+f*(2*a-5*b+4*c-q+f*(3*(b-c)+q-a)))
    })
  })
  const {cos,sin}=Math
  const tint=new T.Color(),c=new T.Color(),fade=T.MathUtils.smoothstep
  p.surface(rings,fine?134:48,(t,u,v)=>{
    const [x1,h1,x2,h2,w]=sections[Math.round(t*rings)]
    const s=(u+1)*.5
    const y=h1*s+h2*(1-s)
    return [x1*s+x2*(1-s),y,w*v+.374*fade(y,1.991,3.325)]
  },(_,u,v,x,y,z)=>{
    const a=Math.atan2(z,.907-x)
    const grain=cos(41*a+sin(23*y))*.072+.061*sin(76*y+cos(37*a+3*x))
    const flicker=sin(29*a+7*y)*cos(51*y-3*x)+.622*sin(57*a+18*x)
    const shine=fade(y+.24*grain,1.803,2.492)*(1-fade(y+.094*flicker,2.888,3.217))
    tint.setHex(0x969fa7).lerp(c.setHex(0x535e68),fade(y+.12*flicker,1.113,2.657)*.879+.082*u)
    if(y>1.65){
      const violet=fade(y+.142*v+.091*flicker,2.28,2.74)
      tint.lerp(c.setHex(0x28594d),shine*.944)
      tint.lerp(c.setHex(0x593e59),shine*violet)
      if(flicker>.28)tint.lerp(c.setHex(violet>.59?0xa194b3:0x8eae94),shine*(flicker-.28)*.624)
      tint.lerp(c.setHex(0x6b717a),fade(y,3.24,3.86))
    }
    // The breast is mottled in diffuse blue-gray patches. Short,
    // more sharply scalloped tracts cross the iridescent throat.
    const patch=sin(x*14.7+1.426*sin(y*6.72+z*10.29))+cos(y*16.12-1.439*cos(x*11.65)+z*13.71)
    return tint.multiplyScalar(1+grain+.137*flicker+.107*patch).getHex()
  },{count:fine?9860:542,length:.071,width:.006,lift:.344,reverse:true})
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.648})
  // Only the neck iridesces. Shade the glancing edges, leaving the
  // powder-blue crown, white cere, belly and leg bands unchanged.
  material.onBeforeCompile=program=>{
    program.vertexShader='varying float sheenBand;\n'+program.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsheenBand=smoothstep(1.87,2.33,position.y)*(1.-smoothstep(2.75,3.18,position.y));')
    program.fragmentShader='varying float sheenBand;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
      float facing=abs(dot(normal,normalize(vViewPosition)));
      vec3 hue=mix(vec3(.087,.018,.101),vec3(.008,.128,.073),smoothstep(.23,.846,facing));
      outgoingLight+=hue*sheenBand*(.109+.457*sin(3.14159*facing));
      #include <opaque_fragment>`)
  }
  return articulated(p.geometry(),material,[1.058,3.33,.374],.554)
}


export function albumBird(owl:boolean,fine:boolean,bank?:ShapeBank){
  const root=new T.Group(),body=sculpt(fine,bank),head=sculpt(fine,bank),bill=sculpt(fine,bank)
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.753})
  const quills=featherMaterial(fine,material)
  const y=owl?2.533:3.33
  const bar=(t:number,u:number)=>Math.cos(39*t+.66*u*u)>.415?cream:Math.sin(39*t)>0?bark:umber
  for(let i=-4;i<=4;i++){
    const a=i/4
    body.feather([-.41,1.6,a*.24],[owl?-2.1+.14*a*a:-3.08+.15*a*a,owl?.25:.86,a*.562],.142,.139,
      owl?bar:t=>t>.79&&t<.94?0x262935:0x535965)
  }
  if(owl){
    const quill=(n:number,length:number)=>({count:fine?n:Math.ceil(.13*n),length,width:length*.104,lift:.31,reverse:true})
    const {sin,cos,PI}=Math
    body.oval([-.16,1.711,0],[1.716,1.151,1.104],(_,u,v,x,h,z)=>{
      const brush=.071*sin(29*x+16*v)+.063*sin(34*z-4*h)
      if(u>.59||x<-.7){
        const d=cos(26*h+v*5+cos(17*v))+.58*cos(21*v)
        return d>1.134?cream:d<-.39?umber:bark
      }
      if(h>1.91+brush)return cos(31*h+u+v+brush*14)>.12?umber:0xdfd7c9
      return cos(24*v+.5*cos(h*6)+brush*11)>.37?bark:cream
    },.822,79,quill(3800,.103))
    // A short ruff links the horizontal bars of the throat to the breast.
    for(let i=0;i<3;i++)for(let j=0;j<32;j++){
      const a=(j+i*.51)*Math.PI/16,r=.967+.052*i
      const x=cos(a)*r,z=sin(a)*r,y=2.927-.128*i+.034*sin(j*17)
      body.feather([.249+x*.717,y+.114,z*.816],[.16+x*.91,y-.245,z*.997],.091,.078+.015*sin(17*j+i),
        (t,u)=>t+.077*u*u>.86?umber:t>.49+.117*u?0xd3c6af:0x49392d,.012,.013)
    }
    head.oval([0,0,0],[.945,1.027,1.144],(_,u,v,x,y,z)=>{
      const m=cos(32*z-6*x+sin(13*y))+cos(23*x+sin(9*z))*.49+sin(62*y-71*v)*.22
      return m>.715?0xb8a78a:m<-.28?0x392d27:0x5e5248
    },0,77,quill(3600,.106))
    for(const side of [-1,1]){
      // Light and dark rings follow the feather tracts around each eye.
      // Narrow the upper inside corner and ruffle the outline at the chin.
      head.surface(fine?58:34,fine?160:72,(t,u,v)=>{
        const l=PI*(t-.5),r=cos(l)*(1+.014*sin(21*u+7*v))
        return [.66+.355*sin(l)-.051*r*v,.013+.801*u*r+.057*v*r,
          side*.409+.667*r*v*(1-.082*u)]
      },(t,u,v)=>{
        const a=Math.atan2(u,v),r=Math.hypot(u,v)*cos((t-.5)*PI)
        const grain=sin(a*51+2*r)+.46*sin(a*78+5*r)+.57*cos(a*24+3*r)
        const f=r+.023*grain+.021*sin(39*u+4*v)
        if(f>.948)return 0x4a392d
        if(f>.853)return 0x21191c
        if(f>.803)return grain>.35?0xefe2c9:0xb4a38c
        if(f>.705)return 0x44342b
        if(f<.253)return 0x372e2a
        if(f<.38)return grain>.08?0xaaa49c:0x908478
        return grain>.38?0xd9d6d2:grain<-.5?0xa8a098:0xbdb7ae
      },quill(1630,.058))
      for(let j=0;j<52;j++){
        const a=j*PI/26,z=cos(a),h=sin(a),r=.62+.036*sin(45*j)
        if(z<-.605)continue
        head.feather([1.022,.004+.282*h,side*(.418+.223*z)],[.836,.012+r*h,side*(.414+r*.78*z)],
          .012,.009,[0x979188,0xb5ab9b,0x8b7f74,0xc4bbae][j%4],.003,.011)
      }
      // Oval, deep-set eyes and heavy sloping upper lids seen on the lawn.
      head.oval([1.012,.084,.39*side],[.103,.196,.214],0x2a201c,-.046,25)
      head.oval([1.083,.076,.383*side],[.095,.158,.163],0x181014,0,21)
      head.oval([1.141,.087,.384*side],[.054,.128,.133],0x0d0a0e,0,17)
      head.oval([1.191,.145,.344*side],[.011,.019,.016],0xfff8e6,0,7)
      head.oval([1.193,.128,.374*side],[.008,.008,.009],0x99958e,0,6)
      head.surface(30,22,(t,u,v)=>{
        const r=sin(t*PI)**.57
        return [1.048+.088*r+.061*u*r*side,.112+.179*t+.025*sin(t*2.726)+.053*v*r,side*(.046+.598*t)]
      },(t,_u,v)=>v<-.31?0x21171b:v<.11?0x4c352d:t<.211?0x605344:0x8d8071,quill(210,.04))
      for(let j=0;j<11;j++){
        const z=.11+j*.012
        head.feather([1.066,.32-j*.03,side*.087],[1.125,-.096-j*.03,side*z],.029,.039,
          j%3===0?0xb3a18b:0xdfd5bf,-side*.026,-.068)
      }
      head.feather([.971,.622,.101*side],[1.073,.235,.042*side],.034,.047,0x423329)
    }
    head.loft([[.906,-.187,.074,.075],[1.063,-.202,.197,.113],[1.181,-.243,.164,.094],
      [1.249,-.351,.102,.068],[1.224,-.507,.009,.009]],(t,u)=>t<.36?0xcb9640:u<-.546?0x9a631f:0xf0bf41,30,8,1)
    bill.loft([[1,-.198,.136,.075],[1.08,-.221,.162,.088],[1.167,-.293,.116,.072],[1.208,-.405,.014,.012]],0xbc8734,20,6,-1)
  }else{
    head.loft([[.427,-.086,.092,.156],[.712,-.145,.138,.106],[.916,-.211,.076,.052],[1.028,-.295,.015,.014]],0x373541,22,5,1)
    bill.loft([[.454,-.089,.076,.127],[.699,-.146,.082,.102],[.908,-.214,.056,.051],[1.019,-.29,.007,.009]],0x262430,22,5,-1)
    for(const side of [-1,1]){
      head.oval([.658,-.021,.057*side],[.172,.086,.082],0xf1efe9,-.334)
      head.oval([.175,.074,.462*side],[.115,.107,.056],0xd0c9bc,-.128,19)
      head.oval([.178,.074,.499*side],[.094,.091,.042],0x492b28,-.093,18)
      head.oval([.187,.072,.523*side],[.067,.066,.023],0x120e12,0,15)
      head.oval([.209,.113,.543*side],[.013,.014,.008],0xfffdf6)
      head.feather([.09,.061,.5*side],[-.114,.002,.506*side],.018,.009,0xdce2e1,side*.012,-.021)
    }
  }

  for(const side of [-1,1]){
    const p=(x:number,h:number,z:number):Pt=>[x,h,z*side]
    const toe=owl?0xb89762:0xc78494
    body.taper(p(-.11,.872,.321),p(-.177,.495,.357),owl?.226:.109,owl?.142:.078,owl?cream:0xc2c2bd)
    if(owl)body.oval(p(-.071,.538,.355),[.277,.393,.23],(_,u,v)=>Math.cos(24*v+3*u)>.63?0xb3a393:cream,-.26,18)
    body.taper(p(-.177,.512,.357),p(.041,.077,.376),.079,.064,toe)
    if(!owl){
      const hue=side>0?0x9de535:0x254482
      body.taper(p(-.154,.471,.36),p(-.045,.234,.37),.129,.126,hue)
      for(let i=0;i<2;i++){
        const a=.446-.167*i,b=-.14+.084*i
        body.taper(p(b,a,.36),p(b+.008,a-.015,.36),.125,.126,side>0?0xc7e873:0x456797)
      }
      body.oval(p(-.056,.824,.341),[.239,.326,.179],(_,u)=>u>-.047?0x91979f:0xf3eff4,.164,16,
        {count:fine?494:27,width:.008,length:.068,lift:.442})
    }
    for(const a of [-.57,.221,.823,2.96]){
      const dx=Math.cos(a),dz=Math.sin(a)
      const start=p(.04,.074,.376),bend=p(.046+.26*dx,.062,.376+.26*dz)
      const end=p(.052+.452*dx,.052,.376+.452*dz)
      body.taper(start,bend,.064,.051,toe);body.taper(bend,end,.051,.033,toe)
      if(!owl&&fine)for(let k=0;k<8;k++){
        const t=.041+.048*k
        body.oval(p(.048+t*dx,.098-t*.078,.376+t*dz),[.033,.047-t*.036,.031],k%3?0xdaacb9:0xbd8997,.074,6)
      }
      body.taper(end,p(.047+.566*dx,.001,.376+.566*dz),.039,.003,owl?ink:0x493f43)
    }
    for(let i=0;i<9;i++){
      const a=i/8
      body.feather(p(owl?.322:.095,(owl?2.491:2.236)-.746*a,.578),p(owl?-1.8+.55*a:-2.708+.61*a,owl?.265+.084*a:1.205-.217*a,.49+.097*a),
        .16,owl?.118:.069,owl?bar:t=>t>.79?0x414756:0x505866,side*(owl?.338:.184),owl?.313:.165)
    }
    if(!owl){
      // Tuck the leading edge into the breast, and lay short coverts
      // flush against a tapered shoulder. The tail is visible from behind.
      const c=new T.Color(),grey=new T.Color()
      const paint=(_t:number,_u:number,_v:number,x:number,h:number,z:number)=>{
        const grain=Math.sin(64*h-23*x+17*z)+Math.cos(29*h+Math.sin(16*x)*2)
        const shoulder=T.MathUtils.smoothstep(x,-1.318,.496)
        const pale=T.MathUtils.smoothstep(h,1.097,2.462)
        return c.setHex(0x4d5461).lerp(grey.setHex(0x949ca9),shoulder*.644+pale*.258).multiplyScalar(1+.098*grain).getHex()
      }
      body.oval(p(-.428,1.739,.647),[1.224,.651,.321],paint,.286,48,
        {count:fine?2740:231,length:.057,width:.006,lift:.238})
      for(let j=0;j<10;j++)for(let k=0;k<4;k++){
        const u=(j-4.5)/5.99
        const n=Math.sin(j*3.15+4.13*k)
        const v=.446-.267*k+.019*n
        const sample=(a:number,b:number,offset:number)=>{
          const r=Math.sqrt(Math.max(.01,1-a*a-b*b))
          return p(-.428+1.176*a-.183*b,1.739+.345*a+.624*b,.647+.321*r+offset)
        }
        body.feather(sample(v,u,-.015),sample(v-.373,u-.067,.011),.088,.017,
          (t,u,_v,x,y,z)=>k===3&&t>.667+.091*u*u?0x494f5b:paint(t,u,_v,x,y,z),side*.014,.029)
      }
      continue
    }
    body.oval(p(-.42,1.811,.734),[1.24,.703,.324],(_,u,v,x,h)=>{
      const d=Math.cos(22*h-8*x+2*v+Math.sin(26*x)*.8)+.64*Math.cos(13*x+4*h)
      return d>1.09?cream:d<-.22?umber:bark
    },.864,56)
    for(let i=0;i<5;i++)for(let j=0;j<7;j++){
      const n=Math.sin(5.33*j+2.917*i),x=.43-.261*i-.065*j+.049*n,h=2.666-.17*j-.211*i+.051*Math.cos(j+4*i)
      const z=.824+.192*Math.sin(.535*j)+.026*Math.sin(i*2)-.026*i
      body.feather(p(x,h,z),p(x-.564+.062*n,h-(.55-.074*n),z-.069),.141,.078,
        (t,u)=>t>.49+.112*n&&t<.781-.159*u*u+.096*n&&Math.abs(u)<.857?cream:t>.939?0x715c4f:(i+j)%3?umber:bark,side*.06,.058)
    }
  }
  const face=head.mesh(quills)
  const jaw=bill.mesh(material),hinge=owl?1:.454,y0=owl?-.198:-.089
  jaw.geometry.translate(-hinge,-y0,0)
  jaw.position.set(hinge,y0,0);face.add(jaw)
  face.position.set(owl?.371:1.058,y,owl?0:.374)
  const bodyMesh=body.mesh(quills)
  if(owl){bodyMesh.scale.y=.743;face.scale.setScalar(.858)}
  root.add(bodyMesh,face)
  const pigeon=owl?null:rockPigeon(fine,bank)
  if(pigeon)root.add(pigeon.skinMesh)
  function animate(t:number,call=0){
    jaw.rotation.z=-call*(owl?.46:.26)
    // In both lawn photographs the owl looks back across its shoulder.
    face.rotation.y=(owl?2.298:-.866)+Math.sin(t*.713)*(owl?.193:.143)+.108*Math.tanh(Math.sin(t*1.85)*5)
    face.rotation.z=(owl?-.062:0)+.043*Math.cos(t*1.38)+.13*call
    face.position.y=y+.031*Math.sin(t*1.386)
    if(pigeon){pigeon.neck.rotation.copy(face.rotation);pigeon.neck.position.copy(face.position)}
  }
  animate(0)
  const bounds=new T.Box3().setFromObject(root)
  return {root,bounds,length:owl?4.35:5.11,animate,face}
}
