import * as T from 'three'
import {sculpt} from '../birds/shape'

type Pt=[number,number,number]
const umber=0x3f332e,bark=0x604e43,cream=0xe5dbca,slate=0x66717d,ink=0x211d20
export function albumBird(owl:boolean,fine:boolean){
  const root=new T.Group(),body=sculpt(fine),head=sculpt(fine)
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
  const y=owl?3.45:3.33
  const bar=(t:number,u:number)=>Math.cos(39*t+.66*u*u)>.415?cream:Math.sin(39*t)>0?bark:umber
  for(let i=-4;i<=4;i++){
    const a=i/4
    body.feather([-.41,1.6,a*.24],[owl?-2.1+.14*a*a:-3.08+.15*a*a,owl?.25:.86,a*.562],.142,.139,
      owl?bar:t=>t>.79&&t<.94?0x262935:0x535965)
  }
  if(owl){
    body.oval([-.204,1.731,0],[1.683,1.077,1.019],(_,u,v,x,h)=>{
      if(u>.59||x<-.7){
        const d=Math.cos(26*h+v*5+Math.cos(17*v))+.58*Math.cos(21*v)
        return d>1.016?cream:d<-.39?umber:bark
      }
      if(h>1.81)return Math.cos(32*h+u+v)>.05?umber:cream
      return Math.cos(24*v+.5*Math.cos(h*6))>.48?bark:cream
    },.822,76)
    head.oval([0,0,0],[.946,1.035,1.15],(_,u,v,x)=>Math.cos(47*v+u+11*x)>.56?0xafa393:0x695b50,0,58)
    // Paired facial discs are ruffed near their outer edges. The bill emerges
    // between them, below the inner corners of the eyes.
    for(const side of [-1,1]){
      head.oval([.681,-.04,.421*side],[.38,.825,.653],(t,u,v)=>{
        const r=Math.hypot(u,v)*Math.cos((t-.5)*Math.PI)
        return r>.907?0x382e2a:r>.822?0xad9f8c:r>.783?0x63574e:r>.51?0xd3c9ba:0x807770
      },0,54)
      for(let j=0;j<48;j++){
        const a=j*Math.PI/24,z=Math.cos(a),h=Math.sin(a)
        if(z<-.624)continue
        head.feather([1,-.047+.426*h,side*(.426+.361*z)],[.866,-.048+.717*h,side*(.426+.563*z)],.029,.024,j%3?0xbeb4a4:0xe2d7c3)
      }
      head.oval([1.01,.036,.38*side],[.131,.267,.253],0x3b302b)
      head.oval([1.096,.037,.381*side],[.133,.215,.201],0x120e11,0,22)
      head.oval([1.216,.101,.332*side],[.023,.031,.027],0xf6eee8)
      head.feather([1.11,.255,.568*side],[1.118,.163,.041*side],.066,.076,0xd4c7ae,0,.056)
    }
    head.oval([1.092,-.244,0],[.142,.245,.102],0xe1b551,.33)
    head.taper([1.173,-.301,0],[1.16,-.58,0],.092,.009,0xd49a38)
  }else{
    body.loft([[-1.97,1.33,.06,.05],[-1.13,1.511,.524,.58],[-.14,1.58,.898,.853],[.654,1.71,.964,.822],
      [1.244,1.993,.73,.599],[1.495,2.061,0,0]],(_,u)=>u<-.33?0x818b96:slate,48,9)
    body.oval([.779,2.53,0],[.978,.639,.646],(_,u,v,x,h)=>{
      if(h<2.19)return slate
      const grain=Math.cos(74*h+23*x)*Math.cos(39*v-8*u)
      if(h+.076*grain>2.766+.086*v||u>.826)return grain>.12?0x595467:0x4e465c
      return grain>.26?0x5b887e:grain>-.41?0x37665b:0x324e51
    },1.303,74)
    head.oval([0,0,0],[.654,.563,.562],(_,u)=>u<-.2?0x525b67:slate,0,24)
    head.loft([[.427,-.086,.092,.156],[.712,-.145,.138,.106],[.916,-.211,.076,.052],[1.028,-.295,.015,.014]],0x373541,22)
    for(const side of [-1,1]){
      head.oval([.658,-.021,.057*side],[.172,.086,.082],0xf1efe9,-.334)
      head.oval([.175,.068,.511*side],[.144,.138,.052],0xd8bda6)
      head.oval([.179,.068,.549*side],[.119,.118,.049],0x783729)
      head.oval([.182,.074,.58*side],[.079,.074,.028],ink)
      head.oval([.213,.117,.604*side],[.018,.021,.009],0xffffff)
      head.feather([.083,.016,.539*side],[-.141,-.011,.53*side],.03,.012,0xe7e2dc)
    }
  }

  for(const side of [-1,1]){
    const p=(x:number,h:number,z:number):Pt=>[x,h,z*side]
    const toe=owl?0xb89762:0xcb8388
    body.taper(p(-.11,.872,.321),p(-.177,.495,.357),owl?.226:.109,owl?.142:.078,owl?cream:0xc2c2bd)
    if(owl)body.oval(p(-.071,.538,.355),[.277,.393,.23],(_,u,v)=>Math.cos(24*v+3*u)>.63?0xb3a393:cream,-.26,18)
    body.taper(p(-.177,.512,.357),p(.041,.077,.376),.079,.064,toe)
    if(!owl)body.taper(p(-.154,.471,.36),p(-.045,.254,.37),.124,.12,side>0?0x98da32:0x254482)
    for(const a of [-.57,.221,.823,2.96]){
      const dx=Math.cos(a),dz=Math.sin(a)
      const start=p(.04,.074,.376),bend=p(.046+.26*dx,.062,.376+.26*dz)
      const end=p(.052+.452*dx,.052,.376+.452*dz)
      body.taper(start,bend,.064,.051,toe);body.taper(bend,end,.051,.033,toe)
      body.taper(end,p(.047+.566*dx,.001,.376+.566*dz),.039,.003,owl?ink:0x735c60)
    }
    for(let i=0;i<9;i++){
      const a=i/8
      body.feather(p(.322,2.491-.746*a,.578),p(owl?-1.8+.55*a:-2.708+.61*a,owl?.265+.084*a:1.205-.217*a,.49+.097*a),
        .16,.118,owl?bar:t=>t>.79?0x414756:0x505866,side*.338,.313)
    }
    body.oval(p(-.42,owl?1.811:1.757,.734),[1.24,.703,.324],owl?(_,u,v,x,h)=>{
      const d=Math.cos(22*h-8*x+2*v)+.64*Math.cos(13*x+4*h)
      return d>1.09?cream:d<-.22?umber:bark
    }:slate,owl?.864:.277,owl?56:28)
    for(let i=0;i<4;i++)for(let j=0;j<7;j++){
      const x=.43-.279*i-.065*j,h=(owl?2.666:2.42)-.17*j-(owl?.211:.119)*i
      const z=.824+.192*Math.sin(.535*j)+.026*Math.sin(i*2)-.026*i
      body.feather(p(x,h,z),p(x-.567,h-(owl?.59:.21),z-.069),.136,.063,
        owl?(t,u)=>t>.39+.043*Math.sin(i+j)&&t<.687-.09*u*u&&Math.abs(u)<.93?cream:i%2?bark:umber:i>1?0x4a535e:0x717a85,side*.06,.058)
    }
  }
  const face=head.mesh(material)
  face.position.set(owl?.371:1,y,0)
  root.add(body.mesh(material),face)
  function animate(t:number){
    // In both lawn photographs the owl looks back across its shoulder.
    face.rotation.y=(owl?2.298:-.677)+Math.sin(t*.713)*.193+.132*Math.tanh(Math.sin(t*1.85)*5)
    face.rotation.z=(owl?-.062:0)+.066*Math.cos(t*1.38)
    face.position.y=y+.031*Math.sin(t*1.386)
  }
  animate(0)
  const bounds=new T.Box3().setFromObject(root)
  return {root,bounds,length:owl?4.35:5.11,animate}
}
