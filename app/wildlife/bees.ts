import * as T from 'three'
import {sculpt,type Sculpt} from '../birds/shape'

type Point=[number,number,number]
type Coat='straw'|'amber'|'collar'|'dark'
const black=0x1b1721,gold=0xe8ca83,cream=0xf2e1ae,ivory=0xfff8ed
const tau=Math.PI*2
const shell=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.62})

// Local x runs from the abdomen to the head. Each folded pair has a curved
// membrane and a separate network of raised leading edges and cross veins.
function wings(coat:Coat,s:number,fine:boolean){
  const group=new T.Group(),ribs=sculpt(fine),amber=coat==='amber'
  const points=[],index=[]
  const vein=amber?0x986338:0x413542
  const membrane=new T.MeshStandardMaterial({color:amber?0xe4b06b:0x91879d,roughness:.31,
    metalness:.17,side:T.DoubleSide,transparent:true,opacity:amber?.32:.47,depthWrite:false})
  const length=coat==='collar'?1.32:coat==='dark'?1.83:1.6
  for(const back of [true,false]){
    const point=(t:number,v:number):Point=>{
      const f=(back?.72:1)*t
      const spread=Math.sin(t*Math.PI)**.45*(.152+.098*t)
      const d=(v-.5)*2*spread
      return [-length*f,.03+.048*Math.sin(t*Math.PI)-f*(amber?-.18:.19)+d*.61-(back?.068:0),
        s*(.02+f*(amber?.58:coat==='straw'?.055:.079)+d*(back?.68:.86)-(back?.081:0))]
    }
    const base=points.length/3
    for(let i=0;i<=26;i++)for(let j=0;j<=6;j++){
      points.push(...point(i/26,j/6))
      if(i<26&&j<6){const a=base+i*7+j;index.push(a,a+7,a+1,a+7,a+8,a+1)}
    }
    function rib(a:number,u:number,b:number,v:number,r=.006){
      const n=Math.max(1,Math.round((b-a)*24))
      let p=point(a,u)
      for(let i=1;i<=n;i++){
        const q=point(a+(b-a)*i/n,u+(v-u)*i/n)
        ribs.taper(p,q,r,r*.96,vein)
        p=q
      }
    }
    rib(0,0,1,0,.009);rib(0,1,1,1,.011);rib(0,.39,.72,.17)
    if(back)continue
    rib(.01,.58,.53,.71,.011);rib(.53,.71,.7,.96)
    rib(.53,.71,.75,.62);rib(.75,.62,.93,.9)
    rib(.41,.24,.43,.68);rib(.56,.225,.65,.66)
    rib(.64,.67,.64,.88);rib(.64,.88,.7,.94)
    rib(.72,.17,.75,.62);rib(.72,.17,.83,.04)
    rib(.29,.52,.49,.50);rib(.49,.50,.62,.29)
    rib(.75,.61,.92,.36);rib(.92,.36,.94,.09)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(index);g.computeVertexNormals()
  group.add(new T.Mesh(g,membrane),ribs.mesh(shell()))
  group.position.set(.143,.886,s*.224)
  return group
}

function bee(coat:Coat,fine:boolean){
  const root=new T.Group(),body=sculpt(fine),head=sculpt(fine)
  const amber=coat==='amber',dark=coat==='dark',straw=coat==='straw',collar=coat==='collar'
  const fuzz=amber?0xc4965a:dark?0x5a4a43:straw?0xd9bd77:cream
  const chitin=amber?0x563125:0x211d28
  const abdomen=amber?1.57:dark?1.51:1.427
  body.loft([[-abdomen,.418,.007,.007],[-1.29,.423,.207,.224],[-1.02,.465,.346,.348],
    [-.73,.504,.39,.396],[-.48,.53,.329,.343],[-.32,.532,.196,.203],[-.24,.553,.049,.06]],
    (t,u)=>{
      const ring=(t+.036*u)*5.9%1
      if(amber)return ring<.19?0xf2d69e:ring<.58?0x754325:0xae6c35
      if(straw&&t>.61)return ring<.86?gold:0xb39765
      return ring<.154?dark?0x41373a:0x342e31:0x15141c
    },52,20)
  const coatColor=(x:number,y:number,z:number)=>{
    if(dark)return x>.19?cream:y>.15?0x242028:0x493c37
    if(straw&&x*x+(y-.39)**2+z*z<.044)return 0x302728
    return y<-.27?chitin:fuzz
  }
  body.oval([.012,.576,0],[.49,.401,.443],(_,u,v,x,y)=>coatColor(x,y-.576,.443*v),.033,45)
  // Short, individually tapered hairs follow the surface normal. The black
  // abdomen of the right-hand bee stays glossy and nearly bare.
  function hairs(x:number,y:number,rx:number,ry:number,rz:number,n:number,thorax:boolean){
    const count=fine?n:Math.floor(n*.25)
    for(let i=0;i<count;i++){
      const h=1-2*(i+.5)/count,a=i*2.39996,r=Math.sqrt(1-h*h)
      const dx=r*Math.cos(a),dz=r*Math.sin(a),u=dx*rx,v=h*ry
      const c=thorax?coatColor(u,v,dz*rz):straw&&u>.16?fuzz:amber?0xdcb076:black
      const len=(thorax?.074:.049)*(.69+.52*Math.sin(i*7))
      body.taper([x+u*.957,y+v*.957,rz*.957*dz],[x+u+(dx-.38)*len,y+v+len*h,(rz+len)*dz],
        fine?.011:.015,0,i%5===0&&c===fuzz?cream:c)
    }
  }
  hairs(.012,.576,.49,.401,.443,5100,true)
  if(!collar)hairs(-.86,.48,.556,.382,.38,1440,false)
  head.oval([0,0,0],[.283,.289,.329],chitin,-.33,28)
  head.oval([.17,-.081,0],[.121,.174,.19],amber?0x85532f:0x33272a,.32)
  const membranes:T.Group[]=[]
  for(const s of [-1,1]){
    head.oval([.075,.032,.255*s],[.16,.211,.103],0x15131d,.31,21)
    head.oval([.119,.118,.341*s],[.032,.049,.018],0x777584,.35)
    head.oval([.128,.149,.35*s],[.012,.017,.012],ivory)
    head.taper([.225,.077,.101*s],[.379,.236,.194*s],.022,.019,black)
    head.taper([.379,.236,.194*s],[.56,.242,.416*s],.019,.014,black)
    head.taper([.56,.242,.416*s],[.628,.165,.497*s],.015,.006,black)
    head.taper([.15,-.147,.12*s],[.246,-.292,.033*s],.049,.014,chitin)
    for(let j=0;j<3;j++){
      const dx=[.48,.038,-.477][j]
      const reach=(dark?1.19:1)*(j===1?1.067:.926)
      const leg:Point[]=[[.27-.255*j,.446,.174*s],[dx,.341,s*.413],
        [dx+.092,.385,s*.602],[dx*1.53,amber?-.113:.171,s*.896*reach],[dx*1.85,amber?-.27:.095,s*reach],[dx*1.89,amber?-.334:.079,s*(reach+.095)]]
      for(let k=0;k<leg.length-1;k++){
        const radius=[.058,.065,j===2?.081:.051,.027,.013][k]
        body.taper(leg[k],leg[k+1],radius,radius*.76,chitin)
        body.oval(leg[k],[radius,radius,radius],chitin,0,7)
      }
      if(j===2)for(let i=0;i<22;i++){
        const [a,b]=leg.slice(2),d=i/22
        const x=a[0]+(b[0]-a[0])*d,y=a[1]+(b[1]-a[1])*d,z=a[2]+(b[2]-a[2])*d
        body.taper([x,y,z],[x-.123,y+.039*Math.sin(i*3),z+.072*s],.011,0,black)
      }
    }
    const wing=wings(coat,s,fine)
    membranes.push(wing);root.add(wing)
  }
  head.taper([.215,-.194,0],[.338,-.523,0],.032,.009,0x552518)
  const skin=shell(),face=head.mesh(skin)
  face.position.set(.556,.49,0)
  root.add(face,body.mesh(skin))
  function animate(t:number){
    face.rotation.z=-.105+.088*Math.sin(3.61*t)
    face.rotation.y=.112*Math.sin(2.16*t)
    const flick=Math.max(0,Math.sin(t*2.52))**14
    membranes.forEach((w,i)=>{w.rotation.y=(i?1:-1)*(.052+.038*Math.sin(t*2.4)+flick*(.238+.12*Math.sin(43*t)))})
  }
  animate(0)
  return {root,animate}
}

// Fluted rays and a raised disc of curled florets, built into the model so
// all six feet remain at the flower even when the portrait is turned over.
function flower(s:Sculpt,x:number,y:number,z:number,r:number,orange:boolean,fine:boolean){
  const rays=orange?13:8
  for(let i=0;i<rays;i++){
    const a=i*tau/rays+.079*Math.sin(i*8),dx=Math.cos(a),dz=Math.sin(a)
    s.surface(fine?29:16,fine?20:12,(t,u,v)=>{
      const d=r*(.226+t*(.78+.029*Math.sin(i*23))-.024*t**12*Math.cos(v*9))
      const w=r*(orange?.212:.247)*v*Math.sin(t*Math.PI)**.4*(.71+.46*t)
      const h=r*(-.106*t+.079*Math.sin(t*Math.PI)+.084*t*Math.sin(i*2.2)+
        (.028*u+.009*Math.cos(15*v)+.063*v*v)*Math.sin(t*Math.PI)**.41)
      return [x+dx*d-dz*w,y+h,z+dz*d+dx*w]
    },(t,u,v)=>orange?t<.28?0xdd2510:Math.abs(v)>.84?0xff5923:i%3?0xff4211:0xfc3117:
      t<.22?0xffefac:Math.cos(v*15)>.23?0xfffef9:0xeceefa)
  }
  const radius=r*(orange?.407:.306)
  s.oval([x,y+.039*r,z],[radius,.117*r,radius],0xdb8612,0,20)
  const florets=fine?257:151
  for(let i=0;i<florets;i++){
    const a=i*2.39996,f=Math.sqrt((i+.4)/florets),u=Math.cos(a),v=Math.sin(a)
    const px=x+radius*f*u,pz=z+radius*f*v,py=y+r*(.148-.054*f*f+.03*Math.cos(7*i))
    const top:Point=[px+u*r*.013,py+r*.047,pz+v*r*.013]
    s.taper([px,y+.032*r,pz],top,r*.034,r*.017,i%5===1?0xe58411:0xf7aa06)
    s.taper(top,[px+.043*r*u,py+r*.052,pz+.043*r*v],r*.018,r*.013,i%3===0?0xffba0e:0xffd43b)
    s.taper([px+.043*r*u,py+r*.052,pz+.043*r*v],[px+.052*r*u,py+r*.031,pz+.052*r*v],r*.012,.002,0xffbd09)
  }
  s.oval([x,y-.12*r,z],[r*.296,r*.151,r*.296],0x698134)
}

// A loose spike with mauve bracts, buds and pale, two-lipped flowers.
function spike(s:Sculpt){
  for(let j=-3;j<=3;j++){
    const y=j*.605
    for(let k=0;k<7;k++){
      const a=k*tau/7+.637*j,x=Math.cos(a),z=Math.sin(a)
      const point=(d:number,h:number,o=0):Point=>[x*d-z*o,y+h,z*d+x*o]
      s.taper(point(0,-.18),point(.46,.017),.048,.031,0x834963)
      s.oval(point(.449,.054*Math.sin(a*4)),[.179,.238,.178],j>1?0x855465:0xb37894,.4)
      if(j>1||k%3===1)continue
      s.taper(point(.477,0),point(.781,.098),.096,.117,0xe6c8df)
      for(let i=0;i<5;i++){
        const t=i*tau/5
        s.oval(point(.783,.096+Math.cos(t)*.115,Math.sin(t)*.123),[.132,.113,.122],
          i===0?0xfffbfa:0xf9e8f3,-.32,10)
      }
      s.taper(point(.81,.05),point(1.11,.221),.012,.008,0xf5d6e7)
      s.oval(point(1.11,.221),[.026,.021,.025],0xab7758)
    }
  }
  s.taper([0,-2.7,0],[0,2.35,0],.066,.042,0x79384f)
}

export function pollinatorModel(code:string,fine=false){
  const root=new T.Group(),flowers=sculpt(fine),stalks=sculpt(fine)
  const visitors:ReturnType<typeof bee>[]=[]
  const pair=code==='pair',banded=code==='banded'
  const length=2.32
  function place(coat:Coat,p:Point,yaw:number,tilt:number,size:number){
    const model=bee(coat,fine)
    model.root.position.set(...p);model.root.rotation.set(0,yaw,tilt,'YXZ')
    model.root.scale.setScalar(size)
    root.add(model.root);visitors.push(model)
  }
  if(banded){
    spike(flowers)
    place('amber',[1.03,-.12,.06],Math.PI,1.13,.94)
    stalks.taper([0,-5,0],[0,-2.4,0],.056,.055,0x678137)
  }else if(pair){
    flower(flowers,0,0,0,3.31,true,fine)
    place('dark',[-1.61,.31,.45],1.124,.117,1)
    place('collar',[.83,.512,-.57],1.92,-.084,.885)
    stalks.taper([0,-5,0],[0,-.42,0],.148,.125,0x65853b)
  }else{
    for(const [x,y,z] of [[-1.295,0,-.15],[.999,.163,-.866],[.163,-.703,1.936]]){
      flower(flowers,x,y,z,1.667,false,fine)
      stalks.taper([-.03,-4.75,.144],[x,y-.196,z],.053,.04,0x6a862e)
    }
    for(let j=0;j<11;j++){
      const x=.51+.126*j,z=1.025+.043*j,y=-.917+.052*j
      const a=j*2.4,u=Math.cos(a),v=Math.sin(a)
      flowers.oval([x,y,z],[.218,.229,.236],0x423598,.262)
      flowers.feather([x,y,z],[x+.263*u,y+.277,z+.477*v],.187,.158,0x5144be)
      flowers.oval([x+.267*u,y+.278,z+.527*v],[.182,.135,.154],0x6757db,.772)
    }
    stalks.taper([0,-4.7,0],[1.816,-.134,1.85],.056,.052,0x465a2a)
    place('straw',[.051,.239,-.217],2.037,.057,1.093)
  }
  root.add(flowers.mesh(shell()))
  const bounds=new T.Box3().setFromObject(root)
  root.add(stalks.mesh(shell()))
  function animate(t:number){visitors.forEach((bee,i)=>bee.animate(t*1.21+i*4.09))}
  return {root,bounds,length,animate}
}
