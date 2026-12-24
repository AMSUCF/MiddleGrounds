import * as T from 'three'
import {sculpt,type Sculpt,type ShapeBank} from '../birds/shape'
import {blend} from './nectar'

type Point=[number,number,number]
type Coat='straw'|'amber'|'collar'|'dark'
const black=0x1b1721,gold=0xe8ca83,cream=0xf2e1ae,ivory=0xfff8ed
const tau=Math.PI*2
const shell=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.62})

// Local x runs from the abdomen to the head. Each folded pair has a curved
// membrane and a separate network of raised leading edges and cross veins.
function wings(coat:Coat,s:number,fine:boolean,bank?:ShapeBank){
  const group=new T.Group(),ribs=sculpt(fine,bank),amber=coat==='amber'
  const points=[],index=[]
  const vein=amber?0x986338:0x413542
  const membrane=new T.MeshStandardMaterial({color:amber?0xf5c783:0x746d87,roughness:.31,
    metalness:.1,side:T.DoubleSide,transparent:true,opacity:amber?.36:.508,depthWrite:false})
  const length=coat==='collar'?1.32:coat==='dark'?1.83:1.6
  for(const back of [true,false]){
    const point=(t:number,v:number):Point=>{
      const f=(back?.72:1)*t
      const spread=Math.sin(t*Math.PI)**.49*(.172+.109*t)
      const d=(v-.5)*2*spread
      return [-length*f,.03+.058*Math.sin(t*Math.PI)-f*(amber?-.151:.13)+d*.61-(back?.068:0),
        s*(.02+f*(amber?.563:coat==='straw'?-.171:.079)+d*(back?.68:.86)-(back?.081:0))]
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
    rib(.65,.174,.704,.11,.009);rib(.703,.114,.841,.117,.011)
    rib(.26,.21,.29,.51,.004);rib(.371,.072,.47,.291,.004)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(index);g.computeVertexNormals()
  group.add(new T.Mesh(g,membrane),ribs.mesh(shell()))
  group.position.set(.143,.886,s*.224)
  return group
}

function bee(coat:Coat,fine:boolean,bank?:ShapeBank){
  const root=new T.Group(),body=sculpt(fine,bank),head=sculpt(fine,bank)
  const amber=coat==='amber',dark=coat==='dark',straw=coat==='straw',collar=coat==='collar'
  const fuzz=amber?0xbd955f:dark?0x5a4a43:straw?0xbca369:cream
  const chitin=amber?0x563125:0x211d28
  const abdomen=amber?1.57:dark?1.51:1.427
  body.loft([[-abdomen,.418,.007,.007],[-1.29,.423,.207,.224],[-1.02,.465,.346,.348],
    [-.73,.504,.39,.396],[-.48,.53,.329,.343],[-.32,.532,.196,.203],[-.24,.553,.049,.06]],
    (t,u)=>{
      const ring=(t+.031*u+.002*Math.cos(u*31))*5.9%1
      if(amber)return blend(ring<.236?0xe4d3b8:0x41241e,0xac652f,ring<.214?.16:.362+.208*Math.sin(6*ring+1.3*u)+.079*Math.sin(81*t+28*u))
      if(straw&&t>.61)return ring<.86?gold:0xb39765
      return ring<.154?dark?0x41373a:0x342e31:0x15141c
    },52,20,0,{count:fine?780:175,length:.047,width:.004,lift:.54,reverse:true})
  const coatColor=(x:number,y:number,z:number)=>{
    if(dark)return x>.19?cream:y>.15?0x242028:0x493c37
    if(straw){
      const radius=x*x+(y-.39)**2+z*z
      const grain=Math.sin(z*81+17*y-x*6)+.81*Math.cos(y*49-x*64)
      return blend(0x1a1419,blend(0x876b45,0xffed9d,.673+.294*grain),
        .943*Math.min(1,(radius-.021)/.051)+.124*grain)
    }
    return y<-.27?chitin:fuzz
  }
  body.oval([.012,.576,0],[.49,.401,.443],(_,u,v,x,y)=>coatColor(x,y-.576,.443*v),.033,45,{count:fine?8600:450,length:amber?.074:straw?.123:.094,width:.008,lift:.77,reverse:true})
  // Short, individually tapered hairs follow the surface normal. The black
  // abdomen of the right-hand bee stays glossy and nearly bare.
  function hairs(x:number,y:number,rx:number,ry:number,rz:number,n:number,thorax:boolean){
    if(bank?.load)return
    const count=fine?n:Math.floor(n*.25)
    for(let i=0;i<count;i++){
      const h=1-2*(i+.5+.43*Math.cos(i*59.527))/count,a=i*2.39996+.302*Math.sin(107*i),r=Math.sqrt(1-h*h)
      const dx=r*Math.cos(a),dz=r*Math.sin(a),u=dx*rx,v=h*ry
      const c=thorax?coatColor(u,v,dz*rz):straw&&u>.072?fuzz:black
      const len=(thorax?straw?.114:.074:.049)*(.785+.47*Math.sin(i*7)+.181*Math.sin(i*34.36))
      body.taper([x+u*.957,y+v*.957,rz*.957*dz],[x+u+(dx-.38)*len,y+v+len*h,(rz+len)*dz],
        fine?.008:.012,0,i%5===0&&c===fuzz?cream:c)
    }
  }
  hairs(.012,.576,.49,.401,.443,3300,true)
  if(amber&&fine)for(let k=0;k<1140;k++){
    const t=Math.sin(k*791.53)*.92,r=Math.sqrt(1-t*t),a=2.4*k,d=.389*r*(1+.188*t)
    const x=-.875+.601*t,y=.461+.078*t+d*Math.cos(a),z=d*Math.sin(a)
    body.taper([x+.015,y-.012,z*.92],[x-.075,y+.033*Math.cos(a),z+.036*Math.sin(a)],.006,0,k%3?0xc89f6f:0xdfcdaa)
  }
  if(!collar&&!amber)hairs(-.86,.48,.556,.382,.38,1080,false)
  head.oval([0,0,0],[.283,.289,.329],chitin,-.33,28,{count:fine?1040:150,length:.066,width:.005,lift:.75,reverse:true})
  head.oval([.17,-.081,0],[.121,.174,.19],amber?0x85532f:0x33272a,.32)
  const membranes:T.Group[]=[]
  for(const s of [-1,1]){
    head.oval([.075,.032,.255*s],[.16,.211,.103],0x15131d,.31,21)
    head.oval([.119,.118,.341*s],[.032,.049,.018],0x777584,.35)
    head.oval([.128,.149,.35*s],[.012,.017,.012],ivory)
    if(fine)for(let i=0;i<171;i++){
      const a=i*2.4,r=.96*Math.sqrt(i/171),x=r*Math.cos(a),y=r*Math.sin(a)
      head.oval([.075+.143*x-.051*y,.032+.198*y+.043*x,s*(.255+.104*Math.sqrt(1-r*r))],
        [.008,.008,.005],i%3===1?0x343344:0x272432,0,4)
    }
    head.taper([.225,.077,.101*s],[.379,.236,.194*s],.022,.019,black)
    head.taper([.379,.236,.194*s],[.56,.242,.416*s],.019,.014,black)
    head.taper([.56,.242,.416*s],[.628,.165,.497*s],.015,.006,black)
    head.taper([.15,-.147,.12*s],[.246,-.292,.033*s],.049,.014,chitin)
    for(let j=0;j<3;j++){
      const dx=[.48,.038,-.477][j]
      const reach=(dark?1.19:1)*(j===1?1.067:.926)
      const leg:Point[]=[[.27-.255*j,.446,.174*s],[dx,.341,s*.413],
        [dx+.092,.385,s*.602],[dx*1.53,amber?-.113:.171,s*.896*reach],[dx*1.85,amber?-.27:.095,s*reach],[dx*1.89,amber?-.334:.079,s*(reach+.095)]]
      if(amber){
        // In the side view the middle and hind feet brace on the calyces
        // below the upper flower. End each tarsus against the spike.
        leg[2]=[dx+.046,.19,s*.33]
        leg[3]=[.20-.475*j,-.235-.15*j,s*.424]
        leg[4]=[j===2?-.608:.223-.302*j,-.462-.177*j,s*.359]
        leg[5]=j===2?[-.473,-1.037,s*.317]:[.276-.273*j,-.496-.219*j,s*.287]
      }
      for(let k=0;k<leg.length-1;k++){
        const radius=[.038,.045,j===2?.055:.036,.018,.009][k]
        if(fine&&k<4){
          const a=leg[k],b=leg[k+1]
          for(let h=0;h<38;h++){
            const t=(h+.5)/38,yaw=h*2.397
            const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t
            const len=radius*(1.754+.386*Math.sin(h*1.556))
            body.taper([x,y,z],[x+len*Math.cos(yaw),y+len*Math.sin(yaw),z+len*s*.73],.005,0,h%11===0?fuzz:chitin)
          }
        }
        body.taper(leg[k],leg[k+1],radius,radius*.76,chitin)
        body.oval(leg[k],[radius,radius,radius],chitin,0,7)
      }
      const tip=leg[5]
      for(let k=0;k<4;k++){
        const t=k/4
        body.oval([tip[0]+t*.084*dx,tip[1]-.029*t,tip[2]+s*t*.069],[.017,.012,.018],chitin,0,5)
      }
      for(const k of [-1,1])body.taper([tip[0]+.063*dx,tip[1]-.021,tip[2]+s*.049],
        [tip[0]+.088*dx+k*.016,tip[1]-.046,tip[2]+s*.081],.008,0,black)
      if(j===2)for(let i=0;i<22;i++){
        const [a,b]=leg.slice(2),d=i/22
        const x=a[0]+(b[0]-a[0])*d,y=a[1]+(b[1]-a[1])*d,z=a[2]+(b[2]-a[2])*d
        body.taper([x,y,z],[x-.123,y+.039*Math.sin(i*3),z+.072*s],.011,0,black)
      }
    }
    const wing=wings(coat,s,fine,bank)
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
  const rays=orange?12:6
  for(let i=0;i<rays;i++){
    const a=i*tau/rays+.079*Math.sin(i*8),dx=Math.cos(a),dz=Math.sin(a)
    s.surface(fine?29:16,fine?20:12,(t,u,v)=>{
      // The white rays spread like a fan and break into shallow lobes.
      // Push their corners outward, scoring a notch on either side.
      const tip=orange?-.024*t**12*Math.cos(v*9):
        t**6*(.039+.037*v*v-.073*Math.exp(-((Math.abs(v)-.36)**2)*108)+.011*Math.cos(19*v+i))
      const d=r*(.226+t*(.762+.061*Math.sin(i*23))+tip)
      const w=r*(orange?.212:.289)*v*Math.sin(t*Math.PI)**(orange?.4:.26)*(.71+.46*t)
      const h=r*(-.106*t+.079*Math.sin(t*Math.PI)+.117*t*Math.sin(i*2.2)+
        (.019*u+.021*Math.cos(15*v)+.008*Math.sin(32*v+1.5*t)+.076*v*v)*Math.sin(t*Math.PI)**.41)
      return [x+dx*d-dz*w,y+h,z+dz*d+dx*w]
    },(t,u,v)=>{
      const stripe=.145*Math.cos(v*15+.31*t)+.087*Math.sin(v*31-t*1.91)+.073*Math.sin(i*2)
      if(orange)return blend(0xb81b08,0xff4314,.36+.46*t+stripe+.159*Math.sin(i*8)+.124*u)
      return blend(0xd3a961,blend(0x8298bc,0xf2faff,.424+.205*u+stripe),.17+2.87*t)
    })
  }
  const radius=r*(orange?.407:.306)
  s.oval([x,y+.039*r,z],[radius,.117*r,radius],0xdb8612,0,20)
  const florets=orange?fine?243:131:fine?129:77
  for(let i=0;i<florets;i++){
    const a=i*2.39996,f=Math.sqrt((i+.4)/florets),u=Math.cos(a),v=Math.sin(a)
    const px=x+radius*f*u,pz=z+radius*f*v,py=y+r*(.148-.054*f*f+.03*Math.cos(7*i))
    if(!orange){
      const tilt=(.019+.038*Math.sin(i*4.19))
      const rise=py+r*(.038+.037*Math.cos(i*1.69))
      const top:Point=[px+r*tilt*u,rise,pz+r*tilt*v]
      s.taper([px,y+.043*r,pz],top,r*.032,r*.023,i%4?0xbb6905:0x934010)
      // Curved lobes fan away from each dark centre.
      for(let j=0;j<(fine?3:2);j++){
        const dir=a*.693+j*2.0944
        const xx=r*Math.sin(dir),zz=r*Math.cos(dir)
        const base:Point=[top[0]+.006*xx,rise-.013*r,top[2]+.006*zz]
        const bend:Point=[top[0]+.019*xx,rise+.037*r,top[2]+.019*zz]
        const tip:Point=[top[0]+.034*xx,rise+.024*r,top[2]+.034*zz]
        s.taper(base,bend,.012*r,.016*r,j===0?0xe78404:0xe5990b)
        s.taper(bend,tip,.016*r,.003*r,i%3===1?0xffb806:0xffc437)
      }
      continue
    }
    const top:Point=[px+u*r*.013,py+r*.047,pz+v*r*.013]
    s.taper([px,y+.032*r,pz],top,r*.034,r*.017,i%5===1?0xe58411:0xcb7408)
    s.taper(top,[px+.043*r*u,py+r*.052,pz+.043*r*v],r*.018,r*.013,i%3===0?0xf89c0e:0xffbe31)
    s.taper([px+.043*r*u,py+r*.052,pz+.043*r*v],[px+.052*r*u,py+r*.031,pz+.052*r*v],r*.012,.002,0xffbd09)
  }
  s.oval([x,y-.12*r,z],[r*.296,r*.151,r*.296],0x698134)
}

// A loose spike with mauve bracts, buds and pale, two-lipped flowers.
function spike(s:Sculpt,fine:boolean){
  for(let j=-3;j<=3;j++){
    const y=j*.573
    for(let k=0;k<7;k++){
      const a=k*tau/7+.637*j,x=Math.cos(a),z=Math.sin(a)
      const point=(d:number,h:number,o=0):Point=>[x*d-z*o,y+h,z*d+x*o]
      const curl=.087*Math.cos(a*2+j),rise=.051*Math.sin(13*a)
      s.taper(point(0,-.18),point(.417,rise),.047,.031,0x834963)
      // Ribbed violet calyces, fine hairs and irregular projecting lobes.
      s.surface(fine?14:8,18,(t,u,v)=>{
        const r=.177*Math.sin(t*Math.PI)**.652*(1+.105*Math.cos(Math.atan2(v,u)*5))
        return point(.238+.364*t,rise+.107*t+v*r,u*r)
      },(t,u)=>blend(0x643b55,0xdc94b5,t*.73+.25*u),
      {count:fine?86:11,width:.004,length:.055,lift:.545})
      for(let l=0;l<5;l++){
        const r=l*tau/5
        s.taper(point(.463,rise+.073+.127*Math.cos(r),.127*Math.sin(r)),
          point(.651,rise+.115+.151*Math.cos(r),.149*Math.sin(r)),.045,.002,0xa16684)
      }
      if(j>1||k%3===1)continue
      // A long lower lip and paired upper lobes frame the throat.
      s.surface(12,16,(t,u,v)=>{
        const r=.084+.065*t**3
        return point(.452+.333*t,rise+.084+.032*t+curl*t*t+r*v,r*u)
      },(t,u)=>blend(0xd5a4bd,0xfff2f5,.023+.93*t+.217*u))
      for(let i=0;i<5;i++){
        const phi=i*tau/5+.49,dx=Math.cos(phi),dz=Math.sin(phi)
        const shade=i===2?0xfdf4ed:0xf5dce9
        s.surface(11,10,(t,u,v)=>{
          const p=.087+.167*t,w=.146*Math.sin(t*Math.PI)**.72
          return point(.734+(.155-.083*dx)*t+.027*u,rise+.143+curl+dx*p-dz*v*w,dz*p+dx*v*w)
        },(t,u)=>blend(0xd6acc6,shade,t*1.5+.17*u))
      }
      for(const l of [-1,1]){
        const tip=point(1.183,rise+.202+curl,.048*l)
        s.taper(point(.793,rise+.074+curl),tip,.012,.008,0xf7d7e7)
        s.oval(tip,[.021,.018,.025],0x9c624a,0,6)
      }
    }
  }
  s.taper([0,-2.7,0],[0,1.993,0],.066,.042,0x79384f)
}

export function pollinatorModel(code:string,fine=false,bank?:ShapeBank){
  const root=new T.Group(),flowers=sculpt(fine,bank),stalks=sculpt(fine,bank)
  const visitors:ReturnType<typeof bee>[]=[]
  const pair=code==='pair',banded=code==='banded'
  const length=2.32
  function place(coat:Coat,p:Point,yaw:number,tilt:number,size:number){
    const model=bee(coat,fine,bank)
    model.root.position.set(...p);model.root.rotation.set(0,yaw,tilt,'YXZ')
    model.root.scale.setScalar(size)
    root.add(model.root);visitors.push(model)
  }
  if(banded){
    spike(flowers,fine)
    place('amber',[1.096,-.055,.06],Math.PI,.932,.914)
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
      flowers.oval([x,y,z],[.147,.166,.161],0x353478,.262)
      const bud:Point=[x+.261*u,y+.275,z+.492*v]
      flowers.taper([x,y,z],bud,.078,.109,0x4033a1)
      for(let k=0;k<4;k++){
        const b=k*Math.PI*.5+a
        flowers.feather(bud,[bud[0]+.17*Math.cos(b),bud[1]+.162,bud[2]+.193*Math.sin(b)],.068,.081,k%2?0x5352cb:0x4840b1)
      }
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
