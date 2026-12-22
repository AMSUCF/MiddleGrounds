import * as T from 'three'
import {sculpt,type Sculpt} from '../birds/shape'
import {butterflyWings} from './wings'

type P=[number,number,number]
const ink=0x241c21,ivory=0xfff7dc,tau=Math.PI*2

function zinnia(s:Sculpt,code:string,fine:boolean){
  const flame=code==='monarch',r=flame?2.09:code==='gulf'?2.54:3.13
  const petals=flame?[0xbd281b,0xff5727,0xe53219]:[0xb52068,0xe33185,0xf358a1]
  for(let j=0;j<3;j++)for(let i=0;i<15;i++){
    const a=i*tau/15+j*2.35,x=Math.cos(a),z=Math.sin(a),length=r*(1-j*.164+.06*Math.sin(43*a))
    // The outer rays turn down at their bases and curl up again at the tips.
    s.surface(fine?18:9,12,(t,u,v)=>{
      const w=r*.192*(1+.33*t)*Math.sin(t*Math.PI)**.42
      const dist=.32+length*t-.093*t*t*Math.cos(v*5)
      return [x*dist-z*v*w,-.405+.085*j+.046*u+.118*v*v-.13*Math.sin(t*3.14)+t*t*(.19+.17*j+.114*Math.cos(7*a)),z*dist+x*v*w]
    },(t,_,v)=>t<.29?petals[0]:Math.cos(v*11)>.47?petals[2]:petals[1])
  }
  s.oval([0,-.222,0],[r*.39,.27,r*.39],0x9e4520)
  for(let i=0;i<(fine?172:79);i++){
    const a=i*2.4,d=Math.sqrt(i/(fine?172:79)),x=r*d*.374*Math.cos(a),z=r*d*.374*Math.sin(a)
    const y=.061-.17*d*d+.032*Math.sin(29*i)
    s.taper([x,-.235,z],[x,y,z],.063,.054,i%3?0xb94b19:0x783224)
    if(d>.72&&i%3!==0)for(let j=0;j<5;j++){
      const b=tau*j/5
      s.taper([x,y,z],[x+.084*Math.cos(b),y+.126,z+.084*Math.sin(b)],.056,.037,j%2?0xffd921:0xffb711)
    }
  }
  s.oval([0,-.59,0],[r*.323,.333,r*.323],0x587135)
  if(flame){
    for(const k of [-1,1]){
      s.oval([.327,.208,.93+.11*k],[.395,.166,.117],0xd1902b,-.07)
      s.oval([.27,.342,.93+.06*k],[.24,.016,.025],0xffdf82,-.07)
      for(let i=0;i<3;i++)s.taper([.093+i*.18,.17,.93],[.044+i*.18,.058,.93+.29*k],.022,.01,ink)
    }
    s.oval([.02,.208,.93],[.145,.129,.137],0x916027)
  }
}

function cluster(s:Sculpt,code:string){
  const stars=code==='spicebush',orange=code==='zebra',count=stars?18:9
  // Several flowers come together directly under the tarsi. Rear tubes
  // connect to the same fork, with the feeding tube under the proboscis.
  const stem=orange?0x9c4837:0x678137,petal=orange?0xf68321:stars?0xe01b52:0xef3328
  for(let i=0;i<count+6;i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a),d=Math.sqrt(i/count)
    const contact=i-count,leg=contact%3,side=contact<3?-1:1
    if(contact>=0&&leg===2&&(orange||stars))continue
    const r=stars?2.37:2.8,h=stars?-.33*d:-d*1.05
    const point=(l:number,y:number):P=>[.56+x*d*l,y,z*d*l]
    const mouth:P=contact<0?point(r,h):[-1.14+leg*1.052,-.029,side*(.793-leg*.091)]
    const low:P=contact<0?point(r*.46,h-1.35):[mouth[0]*.77,-1.46,mouth[2]*.727]
    const cup:P=contact<0?point(r*.55,h-1.09):[low[0]*.845+mouth[0]*.155,-1.18,low[2]*.845+mouth[2]*.155]
    s.taper([0,-2.38,0],low,.064,.043,stem)
    s.taper(low,cup,.109,.153,stem)
    s.taper(cup,mouth,orange?.08:.108,stars?.09:.16,petal)
    for(let j=0;j<5;j++){
      const b=j*tau/5+.54*i,w=stars?.444:orange?.127:.237
      s.feather(mouth,[mouth[0]+w*Math.cos(b),mouth[1]+(stars?.064:.103),mouth[2]+w*Math.sin(b)],.062,w*.297,petal,0,.053)
    }
    s.oval(mouth,[.091,.045,.093],stars?0xffb9be:0x9a301d)
  }
}

export function butterflyModel(code:string,fine:boolean){
  const root=new T.Group(),body=sculpt(fine),wings=butterflyWings(code,fine)
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
  const gulf=code==='gulf',tiger=code==='tiger',peacock=code==='peacock',zebra=code==='zebra'
  const thorax=peacock?0x978676:gulf?0xb35923:ink
  const dots=zebra||tiger?0xffde78:gulf?0xffc075:ivory
  const bloom=sculpt(fine)
  if(tiger||zebra||code==='spicebush')cluster(bloom,code)
  else zinnia(bloom,code,fine)
  bloom.taper([0,-4.7,0],[0,-.4,0],.116,.086,0x567935)
  for(const side of [-1,1]){
    bloom.feather([0,-2.38,0],[side*2.75,-1.38,side*.75],.19,.72,0x658b3b,.21,.214)
    bloom.taper([0,-2.25,0],[side*2.31,-1.24,side*.66],.023,.009,0x9fa659)
  }
  body.loft([[-2.36,.581,.018,.018],[-2.24,.605,.096,.106],[-1.69,.62,.158,.157],
    [-.58,.692,.174,.172],[-.31,.697,.11,.111]],(t,u)=>tiger&&Math.abs(u)<.47?dots:
      u<-.55&&gulf?ivory:t*10%1<.09?0x59423b:thorax,24,22)
  body.oval([0,.704,0],[.493,.293,.259],thorax,0,22)
  body.oval([.56,.693,0],[.235,.234,.258],thorax,0,19)
  for(const side of [-1,1]){
    const p=(x:number,y:number,z:number):P=>[x,y,side*z]
    if(!peacock){
      for(let i=0;i<8;i++)body.oval(p(-.53-.207*i,.657-i*.007,.158),[.063,.038,.022],dots)
      for(let i=0;i<13;i++){
        const a=i*2.39,d=.89*Math.sqrt(i/13)
        body.oval(p(.454*d*Math.cos(a),.71+.274*d*Math.sin(a),.257*Math.sqrt(1-d*d)),[.046,.048,.037],dots,0,7)
      }
    }
    if(tiger||code==='spicebush')for(let i=0;i<3;i++)
      body.feather(p(-.427,.715+i*.042,.182),p(.417,.681+i*.04,.167),.026,.03,dots,.052*side,.066)
    body.oval(p(.613,.713,.193),[.162,.17,.108],peacock?0x694832:0x151318,.22,15)
    body.oval(p(.666,.781,.281),[.024,.026,.016],ivory,0,8)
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
    let prev=p(.664,.829,.099)
    for(let j=1;j<=16;j++){
      const t=j/16,end=p(.664+1.33*t,.829+.42*t+.104*Math.sin(t*Math.PI),.099+.578*t)
      body.taper(prev,end,.012,t>.87?.025:.012,ink);prev=end
    }
    body.oval(prev,[.094,.032,.032],gulf||peacock?0xe9ae65:ink,.23)
  }
  let last:P=[.693,.487,0]
  for(let i=1;i<=18;i++){
    const t=i/18,next:P=[.693-.326*t+.254*Math.sin(t*Math.PI),.487-.55*t,0]
    body.taper(last,next,.017,.014,ink);last=next
  }
  root.add(body.mesh(mat),wings.root,bloom.mesh(mat))
  let closed=code==='monarch'||zebra||tiger
  let angle=closed?1.43:.24
  wings.tilt(angle)
  function fold(value:boolean,instant:boolean){
    closed=value
    if(instant){angle=closed?1.43:.16;wings.tilt(angle)}
  }
  function animate(t:number){
    const beat=Math.sin(2.3*t)*.056+Math.sin(3.67*t)*.016
    angle+=((closed?1.415:.23)+beat-angle)*.113
    wings.tilt(angle)
  }
  // Frame the painted silhouette and flower, excluding the transparent UV
  // border and lower stem. The body is 3.16 units from head to abdomen.
  const bounds=new T.Box3(new T.Vector3(-3.52,-1.44,-4.36),new T.Vector3(2.86,3.55,4.36))
  return {root,bounds,length:3.16,animate,fold}
}
