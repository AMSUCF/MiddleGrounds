import {plumage} from './plumage'
import * as T from 'three'
import {sculpt,type Sculpt} from './shape'

const ivory=0xfff8e6, black=0x151822
// Back, breast, flight feathers, coverts, edging, tail, feet.
const colors:Record<string,number[]>={
  // Yard photographs, with the gray visitor and pied bird intentionally
  // described by their visible markings while their IDs remain open.
  dove:[0xa7907c,0xe9bd94,0x554c4b,0x907c70,0xcab098,0x72665c,0xce7065],
  grackle:[0x302832,0x2c2529,0x221e23,0x292329,0x413947,0x211e2a,0x20212a],
  gray:[0x787269,0xa09a8f,0x514e49,0x615f59,0x8b8276,0x575454,0x44474b],
  pied:[0x1c1a20,0xede6ce,0x17181e,0x201e25,0xeae5d6,0x201e24,0x767572],
  carwre:[0x845336,0xd6b593,0x573c2a,0x875a3b,0xba8c64,0x83512c,0x9c765a],
  norcar:[0xbc3427,0xd32b1b,0x682525,0x93382e,0xbf492e,0x932a21,0x88453b],
  fiscro:[0x1b222b,0x191d24,0x10111c,0x212839,0x343e4c,0x171a26,0x272831],
  rebwoo:[0x222126,0xe7d8bc,0x24242b,0x2b2928,0xf2f0da,0x1c1e24,0x707170],
  blujay:[0x577daa,0xf3f1eb,0x265aaa,0x3373ba,0x8bbce5,0x437ac4,0x44414b],
  tuftit:[0x717986,0xf1eddf,0x36353d,0x717780,0x8d9197,0x687786,0x484853],
  reshaw:[0x694733,0xc5723e,0x2c251f,0x5d4536,0xbf7950,0x302826,0xe9aa31]
}

function feet(body:Sculpt,leg:number,hawk:boolean,wood:boolean,crow:boolean,pied:boolean){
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
    const r=hawk?.087:crow?.06:.041
    body.oval([.005,.63,z],[hawk?.27:.19,hawk?.38:.22,hawk?.218:.14],hawk?0x985333:leg,.3)
    body.taper([-.075,.53,z],[.066,.074,z*1.22],r,r*.81,leg)
    if(hawk||crow)for(let j=0;j<5;j++){
      const f=(j+1)/6
      body.oval([-.075+.141*f,.53-.456*f,z*(1+.22*f)],[r*1.03,.018,r*.982],hawk?0xe19a28:0x32333a,.29,7)
    }
    body.oval([.06,.066,z*1.22],[r*1.3,r,r],leg,0,8)
    for(const i of [-2,-1,0,1]){
      const rear=i===-2||pied&&i===-1
      const x=rear?(i===-2?-.201:-.144):i===0?.386:.303
      const side=pied?(i%2===0?-.067:.064):rear?0:i*.118
      const k=z*1.22+side
      const half=.066+(x-.066)*.49
      const w=r*.713
      body.taper([.066,.059,z*1.22],[half,.038,z*1.22+side*.49],w,w*.87,leg)
      body.taper([half,.038,z*1.22+side*.49],[x,.018,k],w*.87,w*.681,leg)
      body.oval([half,.039,z*1.22+side*.49],[w*1.149,w*.937,w*.946],leg,0,5)
      // A raised joint before the hooked claw. The two rear toes of a
      // woodpecker grasp the opposite side of the feeder.
      const nail=(rear?-1:1)*(hawk?.163:.083)
      body.taper([x,.018,k],[x+nail*.47,.006,k],w*.791,w*.695,black)
      body.taper([x+nail*.47,.006,k],[x+nail*.948,-.034,k],w*.695,w*.507,black)
      body.taper([x+nail*.948,-.034,k],[x+nail*.863,hawk?-.147:-.08,k],w*.507,0,black)
    }
  }
}

export function birdModel(bird:{code:string},fine=false){
  const {code}=bird
  const wren=code==='carwre',card=code==='norcar',crow=code==='fiscro',wood=code==='rebwoo'
  const dove=code==='dove',grackle=code==='grackle',gray=code==='gray',pied=code==='pied'
  const jay=code==='blujay',tit=code==='tuftit',hawk=code==='reshaw'
  const [back,chest,primaries,wing,edge,rump,leg]=colors[code]
  const body=sculpt(fine),head=sculpt(fine),bill=sculpt(fine),tail=sculpt(fine)
  const angle=dove?.112:pied?.526:gray?.426:grackle?.255:wood?.88:hawk?.536:card?.348:wren?.316:jay?.136:crow?.145:tit?.119:.039
  const pivot=hawk?1.35:wood?1.43:1.21
  const rot=(x:number,y:number):[number,number,number]=>[
    x*Math.cos(angle)-(y-1.21)*Math.sin(angle),pivot+x*Math.sin(angle)+(y-1.21)*Math.cos(angle),0]
  const mount=new T.Group()
  const torso=sculpt(fine)
  const size=dove?.978:grackle?.886:gray?.957:pied?.948:hawk?1.11:wood?.915:crow?.975:jay?.93:card?.961:tit?1.05:1.034
  const bodyPattern=(t:number,u:number,v:number,x:number,y:number)=>{
    const speckle=.017*Math.cos(57*t+v*18)+.009*Math.sin(39*v+18*t)
    if(pied&&u>.66&&t<.73)return ivory
    if(dove&&u<-.35&&t<.52)return 0xf5d1a7
    if(jay&&Math.abs(t-(.556-.041*u+speckle))<.029)return black
    if(wood&&t>.31&&t<.462+speckle&&u<-.78)return u<-.92?0xeb8971:0xe2b3a1
    if(tit&&u<-.16&&Math.abs(v)>.44){
      const flank=((t-.414)/.214)**2+((u+.419+speckle+.08*Math.sin(18*t))/.274)**2
      if(flank<1.12)return flank<.338?0xe8a578:flank<.624?0xeeb787:flank<.849?0xeacaa6:0xf3deca
    }
    if(wood&&t>.545)return chest
    if(u>.28&&t<.695){
      if(wood&&Math.sin(78*t+u*3)>.1)return ivory
      return back
    }
    if(hawk){
      // Bar the breast across the bird’s standing posture.
      const height=x*Math.sin(angle)+(y-1.21)*size*Math.cos(angle)
      const band=Math.sin(31*height+.21*Math.cos(v*17))
      if(height>.8)return 0xa66945
      return band>.126+.684*height?0xf5e2c5:height<-.23?0xdd9a67:chest
    }
    if(t>.78&&u>.36&&!wood)return back
    if(wren){
      const plume=Math.sin(23*v+2*x+1.5*Math.cos(y*31))+Math.cos(19*y-7*v)+speckle
      if(t>.711-.114*u+.011*plume+speckle)return plume>1.47?0xd3b297:0xf1e1c9
      if(u<.133&&t>.41)return plume< -1.425?0xa38367:plume>.613?0xe2cab2:0xd2b594
    }
    if(wren&&t<.49+speckle&&u<-.44)return Math.sin(58*t+3*v)>.81?0xaa7f56:0xc09c75
    if(card&&t>.629+.024*(-u)+speckle&&u<-.692)return 0x1b1719
    return chest
  }
  if(crow)for(let j=-5;j<=5;j++){
    const a=j*.19
    const x=Math.cos(a),z=Math.sin(a)
    torso.feather([.596+.437*x,1.715,z*.46],[.339+.654*x,1.245+.067*Math.sin(j*4),z*.581],
      .057,.109,j%2?0x1c222b:0x171c23,0,-.024)
  }
  // Folded wings. The lowest primaries reach the tail, with two tiers of
  // shorter coverts lying over them. Patterns run across individual vanes.
  for(const s of [-1,1]){
    const tip=dove?2.17:pied?2.01:grackle?2.24:wren?1.39:hawk?2.252:crow?2.42:jay?2.1:wood?1.96:1.84
    torso.oval([-.421,1.324,s*.431],[.983,.411,.313],wing,.182,20)
    if(!wood&&!hawk&&!wren){
      torso.feather([.04,1.48,s*.48],[-tip+.079,.961,s*.219],.213,.137,primaries,s*.196,.045)
    }
    for(let i=0;i<8;i++){
      const y=.876+i*.093
      const z=.51+.08*Math.sin(i*.58)
      torso.feather([.18,y+.26,s*z],[-tip+i*(crow?.166:.122),.982+i*.029,s*(.189+i*.022)],
        .119,.088,(t,u)=>{
          if(pied&&t>.33&&Math.sin(t*33+i*.26)>.32&&Math.abs(u)<.76)return ivory
          if(jay&&t>.91)return ivory
          if(wood||hawk)return t>.26&&Math.sin(t*(hawk?39:45)+i*(hawk?2.127:1.45))>.18&&Math.abs(u)<.86?ivory:primaries
          if(wren&&Math.sin(t*60+i*1.31)>.25)return 0x431e14
          if(jay&&t>.35&&Math.sin(t*39+i*1.31)>.1)return black
          return u<-.61?edge:primaries
        },s*(.238-i*.014),-.027)
    }
    // Each layer overlaps the next. Staggered lesser coverts round off
    // the shoulder, with separate edges and shafts on the longer feathers.
    for(let row=0;row<3;row++){
      const n=[8,7,6][row]
      for(let i=0;i<n;i++){
        const r=(i+.5)*2/n-1,h=1.34+r*(.372-.024*row)+.022*Math.sin(i*2.73+row)
        const z=.681-r*r*.163+.014*Math.sin(9*i+row),x=[-.017,.312,.49][row]-.123*r*r+.036*Math.cos(i*23+row)
        const length=[1.275,.909,.549][row]*(1-.202*r*r-.117*r)*(crow?1.151:wren?.88:1)
        torso.feather([x,h+.104,s*(z-.108)],[x-length,h-.15-.032*r+.019*row,s*(z+.022*row)],
          .108+.008*row,.048,(t,u)=>{
            const tip=t+.067*Math.abs(u)
            if(pied){
              const spotA=((t-(.828+.057*Math.cos(i*1.46)))/.096)**2+(u/.751)**2
              const spotB=((t-.623)/.076)**2+(u/.675)**2
              if((row<2&&i%3!==0&&spotA<1)||(row===0&&i%2===0&&spotB<1))return ivory
              return u<-.81?0x37323a:wing
            }
            if(dove)return tip>.942?0xc5af95:row?0x9f8a79:wing
            if(grackle)return u>.71?0x3b3c50:t<.484?(row>0?0x292e41:0x302738):wing
            if(wood)return Math.sin((t-r*.087)*[32,24,14][row])>.024?ivory:wing
            if(hawk&&row>0&&i>1)return tip>.812?0xcc6431:i%2?0x9b4021:0xaf5027
            if(hawk)return Math.sin(t*19.2+i*2.25)>.498&&Math.abs(u)<.77?ivory:0x392d29
            if(jay&&row===0)return tip>.832?ivory:Math.cos(24*t+r*3)>.32?black:0x2c6abe
            if(jay&&row===1)return tip>.825?ivory:tip>.722?0x14243b:wing
            if(wren&&row<2&&tip>.732)return tip>.91?0xf3d4a1:0x582b19
            if(card&&row===0)return u<-.42||t>.91?0xc4331f:0x82241f
            if(crow&&Math.abs(u)<.16)return 0x2d3848
            return tip>.922||u<-.81?edge:wing
          },s*(.172-.011*row),.035)
      }
    }
    // The side-on dove on the hook shows a few distinct ink-black spots
    // across the secondaries, with a much smaller spot behind the eye.
    if(dove)for(const [x,y,z,r] of [[-.99,1.19,.78,.053],[-.78,1.29,.85,.082],[-.58,1.15,.84,.074],[-.45,1.37,.871,.069],[-.31,1.53,.827,.047]]){
      torso.oval([x,y,s*z],[r*1.36,r,.058],0x221f20,-.28)
    }
  }
  feet(body,leg,hawk,wood,crow,pied)
  const tailLength=dove?2.54:gray?1.81:pied?1.69:grackle?2.64:wren?1.64:card?2.67:jay?2.54:hawk?2.35:wood?2.49:tit?2.03:1.94
  for(let i=-3;i<=3;i++){
    const d=Math.abs(i)
    tail.feather([.31,0,i*.067],[-tailLength+d*(dove?.257:grackle?.134:wood?.13:crow?.009:.054),-.037*d,i*(wood?.069:hawk?.152:crow?.14:.117)],
      .077,.126,(t,u)=>{
        if(dove&&d>=2&&t>.696)return t>.842?ivory:black
        if(pied&&d===3)return t>.52&&Math.sin(t*39)>.45?black:ivory
        if((jay&&d>0||hawk)&&t>.903)return ivory
        if(hawk&&Math.cos(26*t+d*.26)>.685)return ivory
        if(jay&&t>.31&&Math.sin(38*t+d*.71)>.21)return black
        if(wren&&Math.cos(t*51+d)>.29)return 0x54291a
        if(wood&&d===3&&Math.sin(t*36)>.18)return ivory
        return u<-.63?primaries:rump
      },0,.063)
  }
  const hr=dove?.411:gray?.483:grackle?.468:pied?.49:hawk?.543:wood?.533:crow?.519:tit?.649:wren?.589:jay?.574:.581
  const hx=hr*(grackle?1.223:pied?1.235:crow?1.186:wood?1.14:wren?1.17:1.087),hz=hr*.941
  const facePattern=(x:number,y:number,v:number)=>{
    y+=.018*Math.sin(x*47+v*13)+.019*Math.sin(23*v+5*x)
    if(dove)return y>.63?0xa79586:y<-.32?0xe4b690:0xcba78c
    if(gray)return y<-.28?0xbcb9b2:y>.58?0xa39f99:0x93908a
    if(grackle)return y>.43+.041*Math.sin(19*x)?0x2a3842:y<-.41?0x2c2536:0x242436
    if(pied){
      const brow=y+.158*x+.048*x*x
      if(brow>.553||Math.abs(brow-.094)<.143&&x<.774)return black
      if(Math.abs(y+.39-.124*x)<.094&&x<.796)return black
      return ivory
    }
    if(card){
      const cheek=.241+.407*y*y+.34*y-.036*Math.sin(9*y)
      return x>cheek-.482*Math.max(0,-y)&&y<.439-.201*x?0x1b1719:y>.439?0xe92918:0xdb2417
    }
    if(wren){
      const brow=y-.105*x+.108*x*x
      if(brow>.207+.021*Math.cos(26*x)&&brow<.395+.026*Math.sin(31*x)&&x>-.916)return ivory
      if(brow>-.001&&brow<=.215&&x>-.777)return 0x341d17
      if(y<-.333+.056*Math.sin(14*x)&&x>-.296)return 0xf5e7d5
      if(y<-.041&&x<.384){
        const mark=Math.sin(y*29+x*2.43+Math.cos(x*17.55))+.432*Math.sin(52*v+22*x)
        return mark>.27?0xdabda1:mark<-.74?0x604536:0xa57957
      }
      return y<-.12?0xa76742:back
    }
    if(crow)return y>.36?0x222a36:0x181c25
    if(wood)return y>.417+.34*x||x<-.58?0xec2718:y>.15?0xe0b6a0:0xeadbc3
    if(jay){
      const line=Math.abs(y-.07+.112*x+.055*x*x)
      if(x<-.671+.21*y||line<.051+.051*Math.max(0,x)||Math.abs(x-.493+y*.47)<.073&&y>-.315&&y<.55)return black
      return y>.434-.053*x?0x507cb4:ivory
    }
    if(tit){
      if(x>.851-.074*y&&y>-.065&&y<.516)return black
      return x<-.527+.223*y||y>.306+.14*x?back:0xf1f0e8
    }
    if(y<-.37&&x>.23)return 0xf4ddbb
    if(y<.21&&x>.18&&y>-.082)return 0x4c3529
    return Math.sin(x*39+v*16+y*12)>.638&&y<.614?0xa67852:y<-.18?0xa87858:0x91694c
  }
  if(card||jay||tit){
    const tall=card?.837:tit?.805:.837,lean=jay?.746:tit?.481:.708
    const crown=card?0xda3521:jay?0x3974bc:0x757d8c
    head.loft([[-lean,tall,.002,.004],[-lean*.73,tall*(card?.799:.791),card?.071:.125,.109],
      [-lean*.407,card?.513:.544,card?.148:.172,.261],[.112,.424,.163,.34],[.362,.36,.086,.231],
      [.5,.345,.006,.005]],(t,u)=>u<-.22?back:crown,36,6,0,{count:fine?1150:103,length:.059,width:.006,lift:.36,reverse:true})
    for(const s of [-1,1])for(let j=0;j<8;j++){
      const f=j/8
      head.feather([.228-.045*j,.39-f*.129,s*(.204+f*.178)],
        [-lean*(1.055-.23*f+.04*Math.sin(j*9)),tall-.049-(card?.411:.495)*f,s*(.024+.283*f)],
        .054,.052,j%2?back:crown,s*.089,-.029)
    }
  }
  for(const s of [-1,1]){
    const x=hx*(hawk?.531:.382),y=hr*(hawk?.079:.1),z=hz*(hawk?.811:.899)
    if(dove)head.oval([-.114,-.071,s*(hz*.96)],[.049,.038,.02],0x392f2c,.29)
    const eye=dove?.069:grackle?.073:tit?.109:hawk?.094:crow?.071:wood?.076:.082
    head.oval([x,y,s*z],[eye*1.25,eye*1.26,eye*.73],dove?0x9fbec8:grackle?0xdad9a8:wood?0xa17752:hawk?0x723c1b:wren?0xf0d3a2:tit?0xbfc4bb:0x262020)
    const pupil=grackle?eye*.533:hawk?eye*.784:wood?eye*.863:eye
    head.oval([x+.012,y,s*(z+.023)],[pupil,pupil,eye*.78],0x100e0d)
    head.oval([x+eye*.356,y+eye*.384,s*(z+eye*.991)],[eye*.193,eye*.196,eye*.118],0xfffcf5,0,8)
    head.oval([x+eye*.06,y+eye*.375,s*(z+eye*.99)],[eye*.076,eye*.084,eye*.106],0xc4d8e9,0,6)
    if(fine)for(let j=-7;j<8;j++){
      const a=j*.173
      head.oval([x+Math.sin(a)*eye*1.06,y+Math.cos(a)*eye*1.068,s*(z+.022-.016*Math.sin(a))],
        [eye*.177,eye*.12,eye*.133],hawk||dove?0x614739:wren?0xc09569:crow?0x3f4049:0x2d2120,-a,5)
    }
    if(hawk)head.feather([x-.218,y+.137,s*(z+.029)],[x+.237,y+.071,s*(z-.042)],.058,.07,0xc79f70)
  }
  // Both mandibles meet along one curved cutting edge. The lower bill
  // turns around the hinge behind the nostrils when a station clip plays.
  const hinge=hx*.754
  if(hawk){
    head.loft([[.35,-.133,.06,.102],[.52,-.13,.232,.178],[.668,-.13,.216,.154],
      [.79,-.147,.149,.095],[.849,-.24,.159,.049],[.832,-.33,.023,.005]],
      (t,u)=>u<0?0x301f13:t<.354?0xe7b538:t<.62?0x414043:0x201f25,32,6,1)
    bill.loft([[hinge,-.13,.068,.111],[.54,-.132,.122,.139],[.714,-.135,.082,.083],
      [.794,-.151,.012,.009]],(t,u)=>u>0?0x251714:0x44352e,28,5,-1)
    for(const s of [-1,1])head.oval([.576,-.027,s*.149],[.039,.022,.015],0x583919,-.2,8)
  }else{
    const long=dove?.407:gray?.389:pied?.587:grackle?.702:wood?.807:crow?.785:wren?.541:tit?.34:card?.343:.547
    const wide=dove?.061:gray?.164:grackle?.119:pied?.105:card?.197:crow?.152:wood?.107:wren?.059:tit?.103:.089
    const tip=hx+long,drop=dove?-.089:grackle?-.104:wren?-.095:crow?-.086:wood?.016:card?.019:-.017
    const ridge=card?0xff6020:wood?0x262629:crow?0x1b1e27:wren?0x50362a:0x24252b
    const under=card?0xd74013:wren?0xcba779:wood?0x474445:0x24232a
    head.loft([[hinge,-.086,wide*.85,wide*.68],[hx-.054,-.094,wide*1.17,wide],
      [hx+long*.39,-.09+drop*.16,wide*(crow?.98:.78),wide*.68],
      [tip-.08,-.092+drop*.72,wide*(crow?.48:.31),wide*.225],
      [tip,-.096+drop,.005,.005]],(t,u)=>u<.065?0x211718:u>.94&&crow?0x353944:ridge,32,6,1)
    bill.loft([[hinge,-.087,wide*.64,wide*.72],[hx-.045,-.094,wide*.88,wide],
      [hx+long*.39,-.09+drop*.16,wide*.59,wide*.685],
      [tip-.079,-.092+drop*.72,wide*.214,wide*.21],
      [tip-(crow?.04:.009),-.096+drop,.005,.004]],(t,u)=>u>-.09?0x381a13:under,32,6,-1)
    for(const s of [-1,1])head.oval([hx+.037,-.086+wide*.39,wide*.876*s],[.032,.016,.014],card?0x983924:0x13121a,0,7)
  }

  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:crow||grackle?.51:.84})
  const breast=torso.mesh(material),face=head.mesh(material),train=tail.mesh(material)
  const jaw=bill.mesh(material)
  jaw.geometry.translate(-hinge,.09,0)
  jaw.position.set(hinge,-.09,0)
  face.add(jaw)
  breast.geometry.translate(0,-1.21,0)
  breast.scale.set(1,size,size);breast.rotation.z=angle;breast.position.y=pivot
  const center=rot(dove?.829:wood?.849:hawk?.846:crow?.804:wren?.691:.706,
    dove?2.112:gray?2.099:wood?2.16:hawk?1.984:crow?2.037:wren?2.10:2.049)
  const {skinMesh,neck}=plumage(fine,material,code,angle,pivot,size,center,[hx,hr,hz],bodyPattern,facePattern)
  face.position.set(...center)
  train.position.set(...rot(-1.07,1.174))
  const tilt=dove?.178:gray?.473:pied?.6:grackle?.286:wren?-.799:wood?2.371:hawk?.657:card?.493:tit?.014:crow?.18:.108
  train.rotation.z=tilt
  mount.add(skinMesh,breast,face,train,body.mesh(material))
  if(wood)mount.position.set(-1.124,-.76,0)
  const root=new T.Group()
  root.add(mount)
  root.updateMatrixWorld(true)
  const bounds=new T.Box3().setFromObject(root)
  const length=Math.hypot(bounds.max.x-bounds.min.x,wood?bounds.max.y-bounds.min.y:0)+(wren?.66:0)
  function animate(t:number,call=0){
    const time=t*(hawk?.73:wren||tit?1.45:1)
    face.rotation.y=(wren?-.209:0)+.37*Math.tanh(3*Math.sin(time*1.2+Math.cos(time*.71)))
    jaw.rotation.z=-call*(hawk?.34:wood?.16:card?.29:.26)
    // The feeder photograph catches the titmouse peering down over
    // its toes. Keep the crest, mask and mandibles together as it dips.
    const dip=tit?.901*Math.max(0,Math.sin(time*.839+.29))**4:
      grackle?.293*Math.max(0,Math.cos(time*1.22))**5:dove?.321*Math.max(0,Math.sin(time))**8:0
    face.rotation.z=(wood?-.038:wren?.193:card?.112:.02)-dip*(1-call)+.058*Math.sin(time*2.32)+.054*Math.sin(time*.84)+call*(wood?.025:.095)
    neck.quaternion.copy(face.quaternion)
    skinMesh.scale.y=1+.006*Math.sin(time*3.3)+call*(crow?.026:.009)
    face.position.y=center[1]*skinMesh.scale.y
    train.rotation.z=tilt+(wood?.005:wren?.1:.034)*Math.sin(time*2.48)
    breast.scale.y=size*(1+.009*Math.sin(time*3.3)+call*(crow?.046:.018))
  }
  return {root,bounds,length,animate}
}
