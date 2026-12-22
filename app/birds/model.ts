import * as T from 'three'
import {sculpt,type Sculpt} from './shape'
import type {Species} from './records'

const ivory=0xfff8e6, black=0x151822
// Back, breast, flight feathers, coverts, edging, tail, feet.
const colors:Record<string,number[]>={
  carwre:[0x94481e,0xf2bd76,0x753517,0x9d5328,0xd28a46,0x9d5323,0xab704e],
  norcar:[0xc51e19,0xf13d24,0x81191c,0xc12620,0xee4528,0xa8271d,0x88453b],
  fiscro:[0x1b222b,0x191d24,0x10111c,0x212839,0x343e4c,0x171a26,0x272831],
  rebwoo:[0x222126,0xe7d8bc,0x24242b,0x2b2928,0xf2f0da,0x1c1e24,0x707170],
  blujay:[0x4776ac,0xf1f0e5,0x224f8b,0x447dc4,0x77ade2,0x437ac4,0x44414b],
  tuftit:[0x798797,0xf9f6e8,0x576474,0x8490a1,0xa2afba,0x687786,0x484853],
  reshaw:[0x6e4932,0xd6874a,0x332926,0x5d4536,0xbf7950,0x302826,0xe9aa31]
}

function feet(body:Sculpt,leg:number,hawk:boolean,wood:boolean){
  for(const s of [-1,1]){
    const z=s*(hawk?.245:.19)
    if(wood){
      const foot=.76+s*.099
      body.oval([.49,.98,z],[.248,.146,.167],0xd0bfa7,-.45)
      body.taper([.54,.89,z],[.77,foot-.13,z*1.29],.069,.045,leg)
      body.taper([.765,foot-.13,z*1.29],[1.106,foot,z*1.5],.046,.033,leg)
      for(const i of [-1,1])for(const j of [-1,1]){
        body.taper([1.096,foot,z*1.5],[1.095,foot+i*(.31+j*.05),z*1.5+j*.118],.037,.02,leg)
        body.taper([1.095,foot+i*(.31+j*.05),z*1.5+j*.118],[1.168,foot+i*(.394+j*.05),z*1.5+j*.147],.024,0,black)
      }
      continue
    }
    const r=hawk?.088:.045
    body.oval([.005,.63,z],[hawk?.27:.19,hawk?.38:.22,hawk?.218:.14],hawk?0x985333:leg,.3)
    body.taper([-.075,.53,z],[.066,.074,z*1.22],r,r*.8,leg)
    body.oval([.06,.066,z*1.22],[r*1.3,r,r],leg,0,8)
    for(const i of [-2,-1,0,1]){
      const x=i===-2?-.2:i===0?.386:.303,k=z*1.22+(i===-2?0:i*.124)
      body.taper([.066,.07,z*1.22],[x,.042,k],r*.76,r*.56,leg)
      body.taper([x,.042,k],[x+(i===-2?-.066:.079),-.068,k],r*.62,0,black)
    }
  }
}

export function birdModel(bird:Species,fine=false){
  const {code}=bird
  const wren=code==='carwre',card=code==='norcar',crow=code==='fiscro',wood=code==='rebwoo'
  const jay=code==='blujay',tit=code==='tuftit',hawk=code==='reshaw'
  const [back,chest,primaries,wing,edge,rump,leg]=colors[code]
  const body=sculpt(fine),head=sculpt(fine),tail=sculpt(fine)
  const angle=wood?.88:hawk?.49:card?.18:jay?.12:crow?.07:0
  const pivot=hawk?1.35:wood?1.43:1.21
  const rot=(x:number,y:number):[number,number,number]=>[
    x*Math.cos(angle)-(y-1.21)*Math.sin(angle),pivot+x*Math.sin(angle)+(y-1.21)*Math.cos(angle),0]
  const mount=new T.Group()
  const torso=sculpt(fine)
  const size=hawk?1.11:wood?.915:crow?.96:1
  torso.loft([
    [-1.61,1.11,.005,.003],[-1.39,1.13,.195,.21],[-1.04,1.11,.41,.4],
    [-.67,1.14,.585,.54],[-.18,1.18,.722,.662],[.23,1.225,.768,.689],
    [.6,1.32,.666,.587],[.86,1.41,.46,.426],[.99,1.45,.04,.03]
  ],(t,u,v)=>{
    if(jay&&Math.abs(t-(.673-.09*u))<.042)return black
    if(wood&&t>.27&&t<.46&&u<-.78)return 0xe8a280
    if(tit&&u<-.21&&u>-.86&&t>.36&&t<.596-.044*u&&Math.abs(v)>.52)return 0xedac72
    if(t>.78&&u>.36&&!wood)return back
    if(u>.28 && t<.7){
      if(wood&&Math.sin(78*t+u*3)>.1)return ivory
      return back
    }
    if(hawk && t<.87){
      const band=Math.sin(t*88+u*4+Math.sin(v*12)*.64)
      return band>(.35+1.06*(t-.45))?0xffe5b9:t<.58?0xc87a45:chest
    }
    if(wren&&t>.69-.094*u)return 0xffedce
    return chest
  },64,hawk?14:11)
  // Folded wings. The lowest primaries reach the tail, with two tiers of
  // shorter coverts lying over them. Patterns run across individual vanes.
  for(const s of [-1,1]){
    const tip=wren?1.43:hawk?2.14:jay||crow||wood?1.94:1.76
    torso.oval([-.423,1.31,s*.444],[.945,.426,.32],wing,.2,17)
    if(!wood&&!hawk&&!wren){
      torso.feather([.04,1.48,s*.48],[-tip+.079,.961,s*.219],.213,.137,primaries,s*.196,.045)
    }
    for(let i=0;i<7;i++){
      const y=.873+i*.104
      const z=.51+.08*Math.sin(i*.58)
      torso.feather([.18,y+.26,s*z],[-tip+i*.148,.899+i*.038,s*(.202+i*.023)],
        .14,.104,(t,u)=>{
          if(jay&&t>.91)return ivory
          if(wood||hawk)return t>.29&&Math.sin(t*45+i*1.38)>.24&&Math.abs(u)<.9?ivory:primaries
          if(wren&&Math.sin(t*60+i*1.31)>.25)return 0x431e14
          if(jay&&t>.35&&Math.sin(t*43+i*1.33)>.04)return black
          return u<-.45?edge:primaries
        },s*(.238-i*.014),-.027)
    }
    for(let row=0;row<2;row++)for(let i=0;i<6;i++){
      const r=(i-2.5)/3,h=1.315+r*.363,z=.676-r*r*.138
      const x=(row?.51:.06)-.12*r*r
      torso.feather([x,h+.124,s*(z-.144)],[x-1.01-.041*i,h-.186+i*.008,s*(z+.004)],
        .14,.086,(t,u)=>{
          if(wood)return Math.sin((t-r*.065)*29)>.04?ivory:wing
          if(hawk&&row&&i>1)return t>.74?0xba5324:0xa43c1b
          if(hawk)return t>.69&&Math.abs(u)<.91?ivory:wing
          if(jay&&!row)return t>.77?ivory:t>.62?black:wing
          if(wren&&!row&&t>.77)return t>.92?ivory:0x532814
          return t>.86||u<-.69?edge:wing
        },s*.153,.043)
    }
  }
  feet(body,leg,hawk,wood)
  const tailLength=wren?1.48:card?2.6:jay?2.49:hawk?2.25:wood?2.49:tit?1.94:1.97
  for(let i=-3;i<=3;i++){
    const d=Math.abs(i)
    tail.feather([.31,0,i*.067],[-tailLength+d*(wood?.13:.054),-.037*d,i*(wood?.069:hawk?.152:.117)],
      .077,.126,(t,u)=>{
        if((jay||hawk)&&d>0&&t>.89)return ivory
        if(hawk&&Math.cos(28*t+d*.62)>.67)return ivory
        if(jay&&t>.31&&Math.sin(38*t+d*.71)>.21)return black
        if(wren&&Math.cos(t*51+d)>.29)return 0x54291a
        if(wood&&d===3&&Math.sin(t*36)>.18)return ivory
        return u<-.63?primaries:rump
      },0,.063)
  }
  const hr=hawk?.6:wood?.526:crow?.55:tit?.644:.605
  const hx=hr*1.075,hz=hr*.94
  head.oval([0,0,0],[hx,hr,hz],(t,u,v)=>{
    const x=Math.sin((t-.5)*Math.PI),y=Math.cos((t-.5)*Math.PI)*u
    if(card)return x>.184+.32*y*y&&y<.476-.34*x&&y>-.995+x*.16?0x21191a:0xe7301d
    if(wren){
      const brow=y-.142*x
      if(brow>.235&&brow<.41&&x>-.87)return ivory
      if(brow>-.039&&brow<=.235&&x>-.74)return 0x492315
      if(y<-.43&&x>-.27)return 0xffebc8
      return y<-.12?0xb26836:back
    }
    if(crow)return y>.36?0x222a36:0x181c25
    if(wood)return y>.412+.317*x||x<-.57?0xe42318:y>.15?0xc8b298:0xe6d5bc
    if(jay){
      if(x<-.616+.13*y||Math.abs(y-.067+.125*x)<.086||Math.abs(x-.51+y*.46)<.089&&y>-.34&&y<.55)return black
      return y>.5-.05*x?0x4377b6:ivory
    }
    if(tit){
      if(x>.83&&y>-.057&&y<.541)return black
      return x<-.54||y>.297+.15*x?back:0xf1f0e8
    }
    if(y<-.37&&x>.23)return 0xf4ddbb
    if(y<.21&&x>.18&&y>-.082)return 0x4c3529
    return Math.sin(x*21+v*5+y*2)>.71&&y<.57?0xa07554:0x79543e
  },0,114)
  if(card||jay||tit){
    const tall=card?1.09:tit?.917:.87,lean=jay?1.04:tit?.61:.57
    const crown=card?0xf12e1a:jay?0x3974bc:0x8795a5
    head.loft([[-lean,tall,.002,.004],[-lean*.67,tall*.765,.148,.146],
      [-lean*.41,.503,.239,.312],[.112,.447,.19,.396],[.362,.378,.129,.29],
      [.5,.345,.006,.005]],(t,u)=>u<-.22?back:crown,28)
    for(const s of [-1,1])head.feather([.23,.387,s*.198],[-lean*.885,tall-.183,s*.092],.109,.127,back,0,-.052)
  }
  for(const s of [-1,1]){
    const x=hr*(hawk?.541:.384),y=hr*(hawk?.079:.1),z=hz*(hawk?.85:.928)
    const eye=tit?.112:hawk?.098:crow?.077:.086
    head.oval([x,y,s*z],[eye*1.25,eye*1.26,eye*.73],wood?0xb57746:hawk?0x332017:wren?0xe0ae7a:0x262020)
    head.oval([x+.012,y,s*(z+.023)],[eye,eye,eye*.78],0x100e0d)
    head.oval([x+.037,y+.032,s*(z+eye*.96)],[.023,.023,.017],0xfffcf5,0,7)
    if(hawk)head.feather([x-.21,y+.166,s*(z+.029)],[x+.207,y+.085,s*(z-.05)],.061,.065,0xc19a67)
  }
  if(hawk){
    head.loft([[.374,-.06,.135,.128],[.544,-.055,.168,.173],[.74,-.073,.106,.101],
      [.826,-.15,.092,.059],[.84,-.285,.021,.011]],t=>t<.382?0xe3ac35:0x29252a,24)
    head.oval([.547,-.177,0],[.199,.076,.123],0x39312b)
  }else{
    const long=wood?.824:crow?.719:wren?.677:tit?.295:card?.37:.49
    const wide=card?.224:crow?.136:wood?.102:wren?.057:.088
    const base=hx*.793,tip=hx+long
    const slope=wren?-.137:crow?-.095:card?.01:-.019
    head.loft([[base,-.072,wide*.85,wide*.86],[hx-.036,-.069,wide,wide],
      [hx+long*.42,-.058+slope*.18,wide*.635,wide*.6],
      [tip-.073,-.065+slope*.67,wide*.226,wide*.199],[tip,-.076+slope,.006,.004]],
      (t,u)=>Math.abs(u+.23)<.139?0x271918:card?u<-.28?0xcf4114:0xff6726:
        u<-.28?wren?0xc99a6e:0x25242a:wren?0x493729:0x34353a,32)
    if(fine)for(const s of [-1,1])head.oval([hx+.044,-.026,wide*.874*s],[.032,.016,.014],card?0x983924:0x13121a,0,7)
  }

  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:crow?.59:.84})
  const breast=torso.mesh(material),face=head.mesh(material),train=tail.mesh(material)
  breast.geometry.translate(0,-1.21,0)
  breast.scale.set(1,size,size);breast.rotation.z=angle;breast.position.y=pivot
  face.position.set(...rot(wood?.84:hawk?.85:.67,wood?2.16:hawk?1.85:1.966))
  train.position.set(...rot(-1.07,1.174))
  const tilt=wren?-.882:wood?2.371:hawk?.664:card?.269:tit?.017:.12
  train.rotation.z=tilt
  mount.add(breast,face,train,body.mesh(material))
  if(wood)mount.position.set(-1.124,-.76,0)
  const root=new T.Group()
  root.add(mount)
  const bounds=new T.Box3().setFromObject(root)
  const length=Math.hypot(bounds.max.x-bounds.min.x,wood?bounds.max.y-bounds.min.y:0)+(wren?.51:0)
  function animate(t:number){
    const time=t*(hawk?.73:wren||tit?1.45:1)
    face.rotation.y=.37*Math.tanh(3*Math.sin(time*1.2+Math.cos(time*.71)))
    face.rotation.z=(wood?-.04:.02)+.066*Math.sin(time*2.32)+.068*Math.sin(time*.84)
    train.rotation.z=tilt+(wood?.005:wren?.1:.034)*Math.sin(time*2.48)
    breast.scale.y=size*(1+.009*Math.sin(time*3.3))
  }
  return {root,bounds,length,animate}
}
