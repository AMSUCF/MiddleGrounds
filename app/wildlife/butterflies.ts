import * as T from 'three'
import {sculpt,type ShapeBank} from '../birds/shape'
import {blade,blend,cluster,goldCup,zinnia} from './nectar'
import type {butterflyWings} from './wings'

type P=[number,number,number]
const ink=0x241c21,ivory=0xfff7dc

export function butterflyModel(code:string,fine:boolean,frame?:string,bank?:ShapeBank,wings?:ReturnType<typeof butterflyWings>){
  const root=new T.Group(),body=sculpt(fine,bank)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
  const gulf=code==='gulf',tiger=code==='tiger',peacock=code==='peacock',zebra=code==='zebra'
  const thorax=peacock?0x9e8969:gulf?0x935022:ink
  const dots=zebra||tiger?0xffde78:gulf?0xffc075:ivory
  const bloom=sculpt(fine,bank)
  const yellow=frame==='gulf-yellow',cup=yellow||frame==='tiger-side'
  const tubes=tiger||zebra||code==='spicebush'
  if(cup)goldCup(bloom,fine,tiger)
  else if(tubes)cluster(bloom,code,fine)
  else zinnia(bloom,code,fine,frame)
  if(!cup)bloom.taper([0,-4.7,0],[0,-.4,0],.116,.086,0x567935)
  if(!tubes&&!cup)for(const a of [.379,3.49])blade(bloom,[0,-2.38,0],a,2.84,.751,.955,fine)
  // The abdomen has overlapping plates, paired rows of dull spots
  // and a much paler underside. At this scale the sutures are visible.
  const warm=peacock||gulf
  const tip=peacock?-1.925:gulf?-2.153:-2.36
  body.loft([[tip,.548,.018,.018],[tip+.15,.58,.095,.098],[-1.593,.62,.126,.134],
    [-.76,.662,.157,.148],[-.31,.685,.111,.111]],(t,u,v,x)=>{
      const plate=(10*t+.162*u+.044*v)%1
      if(tiger&&Math.abs(u)<.45)return dots
      if(warm){
        const gold=gulf?0xd4884e:0xcabda2
        if(u<-.46)return ivory
        const streak=Math.cos(22*t-7*v)+.5*Math.cos(67*t+v*35)+.39*Math.sin(119*x+12*u)
        const band=plate<.078?.082:u>.983?.25:.58
        return blend(gulf?0x4a2c1c:0x796147,gold,band+.253*streak+.32*Math.abs(v))
      }
      return plate<.072?0x43312e:thorax
    },48,27,0,{count:fine?3040:160,length:.065,width:.008,lift:.38,reverse:true})
  body.oval([0,.704,0],[.493,.283,.243],warm?(t,u,v)=>blend(gulf?0x582912:0x4f483e,
    gulf?0xc68147:0xbcac8b,.449+.255*Math.cos(t*36+v*5+u*3)+.15*Math.cos(t*131+v*31)+.194*Math.cos(v*14)):
    thorax,0,38,{count:fine?3710:210,length:.085,width:.008,lift:.686,reverse:true})
  body.oval([.56,.693,0],[.235,.234,.258],thorax,0,24,{count:fine?540:60,length:.04,width:.003,lift:.42,reverse:true})
  for(const side of [-1,1]){
    const p=(x:number,y:number,z:number):P=>[x,y,side*z]
    if(warm&&fine)for(let i=0;i<8;i++){
      const length=.53+(1.285-(peacock?.18:0))*i/7
      const width=.154-.037*(length/1.74)**2
      const y=.704-.064*length
      body.oval(p(-length,y+width*.61,width*.765),[.044,.026,.025],i%2?0x523525:0xffd6a3,0,6)
      body.oval(p(-length+.018,y+.007,width),[.072,.035,.017],gulf?0xffe2b8:0xebe2cc,0,6)
      if(gulf)body.oval(p(-length-.046,y+width*.856,width*.48),[.034,.024,.022],ink,0,6)
    }
    if(gulf){
      for(let j=0;j<3;j++){
        const h=.514+j*.141
        body.feather(p(-.446,h,.138),p(.313,h+.066,.181),.027,.026,ivory,.085*side,j===0?-.067:.035)
      }
    }else if(!peacock){
      for(let i=0;i<8;i++)body.oval(p(-.53-.207*i,.657-i*.007,.158),[.063,.038,.022],dots)
      for(let i=0;i<13;i++){
        const a=i*2.39,d=.89*Math.sqrt(i/13)
        body.oval(p(.454*d*Math.cos(a),.71+.274*d*Math.sin(a),.257*Math.sqrt(1-d*d)),[.046,.048,.037],dots,0,7)
      }
    }
    if(tiger||code==='spicebush')for(let i=0;i<3;i++)
      body.feather(p(-.427,.715+i*.042,.182),p(.417,.681+i*.04,.167),.026,.03,dots,.052*side,.066)
    body.oval(p(.613,.713,.193),[.162,.17,.108],peacock||gulf?0x694832:0x151318,.22,15)
    body.oval(p(.666,.781,.281),[.017,.019,.012],ivory,0,8)
    if(fine)for(let i=0;i<113;i++){
      const a=i*2.4,r=Math.sqrt(i/113),x=r*Math.cos(a),y=r*Math.sin(a)
      body.oval(p(.613+.154*x,.713+.157*y,.191+.11*Math.sqrt(1-r*r)),[.009,.009,.006],
        peacock||gulf?0xa07c53:i%3?0x343039:0x242028,0,4)
    }
    body.oval(p(.693,.546,.069),[.13,.076,.082],dots,-.6)
    // Three articulated pairs. Brush-footed butterflies tuck the short front legs in.
    for(let i=0;i<3;i++){
      const short=i===2&&!tiger&&code!=='spicebush'
      const hip=p(-.278+i*.249,.55,.11)
      const knee=p(-.418+i*.49,short?.447:.69,short?.213:.37)
      const ankle=p(short?.42:-.94+i*.864,short?.352:.169,short?.153:.727-i*.08)
      const disc=code==='monarch'||gulf||peacock
      const foot=p(short?.59:disc?-.875+i*.752:-1.14+i*1.052,short?.333:disc&&i===0?-.214:.041,short?.11:disc?.58:.793-i*.091)
      body.taper(hip,knee,.036,.026,thorax)
      body.taper(knee,ankle,.026,.017,ink)
      body.taper(ankle,foot,.019,.009,ink)
    }
    if(warm)for(let k=0;k<4;k++){
      body.oval(p(.423+.076*k,.862+.056*Math.sin(k*.84),.121),[.034,.026,.024],ivory,.22,6)
    }
    let prev=p(.664,.829,.099)
    for(let j=1;j<=16;j++){
      const t=j/16,end=p(.664+(warm?1.702:1.43)*t,.829+.482*t+.132*Math.sin(t*Math.PI),
        .099+(.65+(warm?.427:.17))*t**1.32)
      body.taper(prev,end,t>.875?.024:.012,t>.87?.025:.012,peacock&&j%2?0xe9d8b9:ink);prev=end
    }
    body.oval(prev,[.073,.023,.025],gulf||peacock?0xf9cd83:ink,.168)
  }
  let last:P=[.693,.487,0]
  for(let i=1;i<=18;i++){
    const t=i/18,next:P=[.693-.326*t+.254*Math.sin(t*Math.PI),.487-.55*t,0]
    body.taper(last,next,.017,.014,ink);last=next
  }
  const corolla=bloom.mesh(mat)
  if(peacock){corolla.position.x=-.85;corolla.scale.set(1.021,.932,1.138)}
  root.add(body.mesh(mat),corolla)
  if(wings)root.add(wings.root)
  const resting=frame==='garden'&&code==='spicebush'?1.282:peacock?.126:gulf?.14:.226
  let closed=code==='monarch'||zebra||tiger
  let angle=closed?1.43:resting
  wings?.tilt(angle)
  function fold(value:boolean,instant:boolean){
    closed=value
    if(instant){angle=closed?1.43:resting;wings?.tilt(angle);root.rotation.z=yellow&&closed?.937:0}
  }
  function animate(t:number){
    if(yellow)root.rotation.z+=((closed?.937:0)-root.rotation.z)*.137
    const beat=Math.sin(2.3*t)*.056+Math.sin(3.67*t)*.016
    angle+=((closed?1.415:resting)+beat-angle)*.113
    wings?.tilt(angle)
  }
  // Frame the painted silhouette and flower, excluding the transparent UV
  // border and lower stem. The body is 3.16 units from head to abdomen.
  const bounds=new T.Box3(new T.Vector3(-3.52,-1.44,-4.36),new T.Vector3(2.86,3.55,4.36))
  return {root,bounds,length:3.16,animate,fold}
}
