import * as T from 'three'
import type {Footing} from './footing'
import {vest} from './harness'
import {sculpt,type Sculpt} from '../birds/shape'
import {cord,cream,fawn,finish,headSculpt,honey,section,smooth,tau,tint,toast,upright,type Point,type Profile} from './coat'

const {sin,cos,PI,abs,max,min}=Math

function torso(s:Sculpt){
  const ribs:Profile=[
    [-2.06,2.984,.046,.066],[-1.94,2.847,.419,.677],[-1.698,2.77,.738,.955],
    [-1.31,2.76,.84,1.016],[-.804,2.744,.885,1.083],[-.23,2.765,.855,.926],
    [.276,2.839,.763,.793],[.796,2.892,.666,.634],[1.306,2.863,.746,.721],
    [1.658,2.779,.783,.794],[1.98,2.684,.621,.691],[2.182,2.648,.347,.471],[2.256,2.676,.016,.054]
  ]
  s.surface(70,63,(t,u,v)=>{
    const [z,y,w,h]=section(ribs,t)
    return [u*w,y+v*h,z]
  },(t,u,v)=>{
    const belly=smooth((-.25-v)*1.52),spine=Math.exp(-u*u*8)*max(v,0)
    let color=tint(fawn,toast,v*.46+spine*.187+.18*t)
    color=tint(color,cream,belly*.76+smooth((t-.72)*3.36)*.35)
    return color
  },{count:11100,width:.0098,length:.102,lift:.29})
  upright(s,[[2.611,-1.444,.493,.539],[3.144,-1.433,.729,.742],[3.538,-1.59,.697,.742],
    [3.886,-1.803,.623,.705],[4.398,-2.059,.644,.569],[4.651,-2.098,.498,.481]],
    (t,_u,v)=>tint(tint(honey,fawn,t*.51),cream,smooth((v-.107)*1.5)*.88),
    {count:3110,length:.103,width:.0087,lift:.35,reverse:true},47)
}
function pawPad(s:Sculpt,front:boolean){
  const w=front?1:.917
  s.oval([0,.168,-.082],[.217*w,.168,.297],(t,_u,v)=>tint(0xd59e61,0xf2c894,t*.52-v*.237),0,14)
  s.oval([0,.057,-.073],[.163*w,.046,.126],0x885e4e,0,11)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.109*w, d=abs(i-1.5)
    const z=-.303+.064*d
    s.oval([x,.127,z],[.083*w,.116,.154],(_t,u,v)=>tint(0xeec88f,0xc38a54,(v+.807)*.418+.12*d-.11*u),0,12)
    cord(s,[[x,.107,z-.107],[x,.092,z-.151],[x,.052,z-.18]],t=>.027*(1-t)+.003,0x77513f,5,6)
  }
}
// Each joint is solved from the contact point. During the supporting part
// of the stride the foot moves back by the distance the body travels.
function makeLeg(body:T.Group,fur:T.MeshStandardMaterial,front:boolean,side:number){
  const hip=new T.Group(),knee=new T.Group(),ankle=new T.Group(),paw=new T.Group()
  body.add(hip);hip.add(knee);knee.add(ankle);ankle.add(paw)
  const x=side*(front?.50:.525),z=front?-1.347:1.502,y=front?2.849:2.854
  hip.position.set(x,y,z)
  const upper=sculpt(true),lower=sculpt(true),foot=sculpt(true)
  const a=front?1.055:1.243,b=front?1.209:1.176,c=front?.468:.649
  knee.position.y=-a;ankle.position.y=-b
  upright(upper,front?[
    [-a-.136,0,.134,.179],[-a+.091,0,.194,.233],[-.66,.026,.238,.313],[-.29,.063,.27,.413],
    [.035,.042,.274,.384],[.316,.084,.226,.272],[.46,.096,.042,.07]
  ]:[
    [-a-.122,0,.132,.166],[-a+.1,-.013,.231,.327],[-.824,.078,.307,.42],
    [-.515,.157,.366,.524],[-.178,.115,.385,.564],[.179,.051,.361,.469],[.476,-.044,.217,.277],[.605,-.075,.018,.039]
  ],(t,_u,v)=>tint(tint(0xf0c288,honey,smooth(t*1.1)),0xffe1b2,(1-t)*.53+max(-v,0)*.19),
  {count:1210,length:.082,width:.008,lift:.23,reverse:true})
  upright(lower,[[-b-.116,.016,.113,.135],[-b+.036,.025,.144,.168],[-b*.773,-.011,.129,.147],
    [-b*.46,-.028,front?.155:.182,front?.19:.242],[-.134,-.007,.187,.245],[.074,.012,.185,.202],[.196,.014,.103,.116]],
    (t,u,v)=>tint(0xf1c995,0xc78755,.132+t*.634+.12*u-.189*v),{count:867,length:.075,width:.008,lift:.26,reverse:true},19)
  upright(foot,[[.103,-.031,.169,.178],[.235,-.021,.181,.199],[.251+c*.362,.022,.154,.175],
    [.179+c*.727,.04,.137,.154],[.18+c,.031,.144,.17],[.317+c,.003,.082,.107]],
    (t,_u,v)=>tint(0xf4ca95,0xc58751,.137+.617*t-.127*v),{count:416,length:.058,width:.007,lift:.29,reverse:true},19)
  pawPad(foot,front)
  paw.position.y=-c-.169
  finish(hip,upper,fur);finish(knee,lower,fur);finish(paw,foot,fur)
  const bend=front?-1:1
  const stepFoot=(phase:number,stride:number,amount:number,bob:number,run:number,support?:Footing)=>{
    const q=(phase+(side===1?.5:0)+(front?0:.5-.104*run))%1
    const climb=support?.incline??0
    const stance=.357-run*.115+.077*climb
    const swing=max(0,(q-stance)/(1-stance)),flex=sin(PI*swing)
    const step=q<stance?q/stance-.5:.5-smooth(swing)
    const back=step*stride*stance*amount
    const lift=flex*flex*amount*(.507+.318*run+.258*climb)
    const ground=support?.contact(x,z+back+(front?-.071:.165))??0
    const shift=back*(front?.296:.226)
    hip.position.z=z+shift
    const angle=(front?-.21:.13)+back*.31+flex*(front?.652:-.311)*amount
    const reach=back-shift+(front?-.071:.165)-c*sin(angle)
    const drop=y+bob-.169-lift-c*cos(angle)-ground
    const d=min(a+b-.001,max(abs(a-b)+.001,Math.hypot(max(.218,drop),reach)))
    const angleA=Math.acos(min(1,(a*a+d*d-b*b)/(2*a*d)))
    const angleB=Math.acos(min(1,(b*b+d*d-a*a)/(2*b*d)))
    hip.rotation.x=-Math.atan2(reach,max(.218,drop))+bend*angleA
    knee.rotation.x=-bend*(angleA+angleB)
    ankle.rotation.x=-angle-hip.rotation.x-knee.rotation.x
    paw.rotation.x=angle+flex*(front?.552:-.308)*amount-climb*(support?.slope??0)*.827
    paw.position.z=-.169*sin(angle)
    paw.position.y=-c-.169*cos(angle)
  }
  return {stepFoot,paw}
}

export function figment(){
  const root=new T.Group(),body=new T.Group(),head=new T.Group(),tail=new T.Group()
  const fur=new T.MeshStandardMaterial({roughness:.91,vertexColors:true})
  const gloss=new T.MeshStandardMaterial({roughness:.22,vertexColors:true})
  root.add(body);body.add(head,tail)
  head.position.set(0,4.507,-2.11)
  head.scale.z=.967
  tail.position.set(0,3.19,1.977)
  const main=sculpt(true),curl=sculpt(true)
  torso(main)
  finish(body,main,fur)
  const print=new T.Group(),mesh=new T.Group()
  body.add(print,mesh)
  vest(print,fur)
  vest(mesh,fur,true)
  mesh.visible=false
  function harness(purple:boolean){
    print.visible=!purple
    mesh.visible=purple
  }
  const {lids,ears,pant}=headSculpt(head,fur,gloss)
  const arc:Point[]=[[0,-.117,-.15],[.074,.312,.313],[.338,.816,.398],
    [.664,1.063,.128],[.878,1.066,-.341],[.94,.943,-.785],[.834,.757,-1.119],[.63,.586,-1.245]]
  cord(curl,arc,t=>(.158+.051*sin(t*PI))*(1-.985*t**5),
    (t,u)=>tint(0xcf884b,0xffe7bd,smooth((t+.138*u-.163)*1.84)),52,27,
    {count:2570,width:.0098,length:.179,lift:.42})
  finish(tail,curl,fur)
  const legs=[true,false].flatMap(front=>[-1,1].map(side=>makeLeg(body,fur,front,side)))
  let phase=0,amount=0,breath=0
  function animate(t:number,speed:number,dt:number,slope=0,portrait=false,azimuth=0,tilt=0,support?:Footing){
    const look=portrait?1:0
    // Match the support phase to the ground speed, including the
    // shorter deliberate steps along the five-unit stair treads.
    const run=smooth((abs(speed)-38)/34)
    const stride=5.018+2.922*smooth((abs(speed)-9.4)/13.6)+run*5.408
    amount+=(min(1,abs(speed)/10)-amount)*(1-Math.exp(-dt*19))
    phase=(phase+speed*dt/stride+1)%1
    const step=phase*tau,beat=sin(step*2)
    const bob=amount*(.021+(.093+.074*run)*cos(step*2+.44))+.017*sin(t*2.631)
    body.position.y=bob
    body.rotation.x=slope
    body.rotation.z=.008*sin(t*2.53)+.019*amount*cos(step)
    for(const leg of legs)leg.stepFoot(phase,stride,amount,bob,run,support)
    const idle=1-amount
    const sniff=idle*max(0,sin(t*1.024-.423))**5*(1-look)
    const excited=max(amount*(.537+.463*run),look*smooth(.63+.746*cos(.775*t)))
    breath+=(excited-breath)*(1-Math.exp(-dt*6.36))
    pant(breath*(.956+.042*sin(8.901*t)),t)
    head.position.y=4.507-.203*sniff-.146*amount
    head.rotation.order='YXZ'
    head.rotation.y=idle*(.217*sin(t*1.498)+.176*sin(t*.759))*(1-look*.8)-.035*amount*sin(step)-look*.45*sin(azimuth)
    head.rotation.x=.016-.348*sniff+idle*.048*sin(t*2.093)+.05*amount*beat+look*min(.82,-.135+tilt*.811)
    head.rotation.z=.052*idle*cos(t*1.22)+.083*look
    tail.rotation.y=.078+.137*sin(t*5.01)+.034*sin(t*9.31)+.111*amount*sin(step)
    tail.rotation.x=.073*cos(t*3.11)+.12*amount*beat
    const blink=Math.max(0,Math.cos(t*1.722-.871+.215*sin(t*1.314)))**146
    for(const [i,ear] of ears.entries()){
      const side=i*2-1
      ear.rotation.z=-side*(.56+.062*amount*beat+.071*sin(t*2.69+i)+.147*max(0,sin(t*2.235+i))**13+.021*look)
      ear.rotation.x=.093+.165*amount+.078*sin(t*1.76+i)-.19*look
      lids[i].scale.y=1-.903*blink
    }
  }
  animate(0,0,0)
  return {root,animate,harness,head,paws:legs.map(leg=>leg.paw)}
}
