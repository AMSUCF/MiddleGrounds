import * as T from 'three'
import {sculpt} from '../birds/shape'

const {sin,cos,PI,abs}=Math
// The leaning, welded metal figure in the low blue border at the front.
// Keep its silhouette quite separate from the living heron on the post.
export function gardenHeron(){
  const s=sculpt(true)
  const patina=(_t:number,_u:number,_v:number,x:number,y:number,z:number)=>{
    const v=sin(32*x+19*z)+cos(13*y-16*x)+sin(8*y+z*7)
    return v>1.71?0x9e8b7e:v>1?0x79777d:v<-1.51?0x39363f:0x58575f
  }
  s.loft([[-4.1,10.3,.14,.28],[-3.76,10.97,1.79,1.364],[-2.01,11.83,3.154,2.426],
    [-.476,12.18,3.211,2.668],[1.846,12.61,2.428,2.164],[3.47,13.297,1.699,1.312],[4.293,14.082,.456,.42]],patina)
  const curve=new T.CatmullRomCurve3([[1.644,12.51,0],[3.641,13.94,0],[4.545,15.714,0],[4.11,18.47,0],
    [3.787,20.339,0],[4.053,21.77,0],[4.706,22.56,0],[5.733,22.884,0]].map(v=>new T.Vector3(...v)))
  s.surface(63,23,(t,u,v)=>{
    const c=curve.getPoint(t),d=curve.getTangent(t)
    const r=.478+1.104*(1-t)**4+.069*t+.039*cos(6.3*t)*cos(21*c.x+40*v)
    return [c.x-u*r*d.y,c.y+u*r*d.x,c.z+v*r]
  },patina)
  s.loft([[4.73,22.503,.459,.457],[5.154,22.89,.742,.778],[6.06,23.01,.805,.803],
    [6.98,23.074,.587,.568],[7.297,23.11,.336,.261]],patina,26)
  for(const sign of [-1,1]){
    s.oval([6.36,23.21,sign*.73],[.244,.226,.126],0x302a25,.12,8)
    s.oval([6.374,23.247,sign*.819],[.142,.124,.071],0x986d41,.12,8)
    s.oval([6.405,23.23,sign*.873],[.082,.093,.036],0x1e1a13,0,6)
    // The wing is a separate curved metal sheet. From the reverse walk
    // a gap opens between its leading edge and the black belly. Narrow
    // overlapping stamped scales follow the sheet down and forward.
    const panel=(t:number,x:number,offset:number):[number,number,number]=>{
      const a=t*1.633
      const y=15.567-9.135*(1-cos(a))+.128*x
      const z=4.966*sin(a)-1.161*t**3-.077*(x+.9)**2
      return [x+2.379*t**3,y+offset*cos(a),sign*(z+offset*sin(a))]
    }
    s.surface(30,36,(t,u,v)=>panel(t,-.343+u*(1.934-.614*t**5),v*.104),0x413e48)
    for(let i=0;i<14;i++){
      const y=i/13
      for(let k=0;k<3;k++){
        const x=1.548-k*1.349+.133*sin(i*3.348)
        const tone=[0x777780,0x9b8f92,0x74757e,0x666274,0x897c7b,0x686879][(i*7+k*3)%6]
        const c=i<4&&(i+k)%3===2?0x94675c:i>10?0x585560:tone
        s.surface(22,16,(t,u,v)=>{
          const d=Math.pow(sin(PI*t),.397)
          const w=.057+.019*(1-y)
          const h=.04+.053*k+.062*t
          return panel(.051+.886*y+w*u*d+.042*t,x-2.041*t+.249*y**3,h+.178*d+.058*v*d)
        },(t,u,v)=>{
          if(abs(u)>.921||v<-.684||t>.981)return 0x282634
          const groove=cos(49.1*t-7.34*abs(u)+k*8.11+i*1.9)
          if(abs(u)<.091&&v>.713)return 0xa89c9b
          if(groove<-.493)return 0x413d47
          return groove>.673?i<9?0xa69ea0:0x787276:c
        })
      }
    }
    for(let i=0;i<4;i++){
      const a=3.673-i*.554,h=14.187+.243*i
      s.feather([a,h,.146*sign],[a-1.076,h+.203,sign*(1.101+i*.378)],
        .276,.149,i%3?0x58515a:0x71524d,sign*.13,.149)
    }
    for(let j=0;j<9;j++){
      const u=j/8
      s.feather([3.317,14.049-u*2,sign*(.41+u)],[.61,13.58-u*3.636,sign*(1.513+u*.3)],
        .226,.103,j%2?0x806968:0x595961,sign*.152,.26)
    }
  }
  for(const upper of [true,false]){
    const h=upper?.305:-.243
    s.loft([[6.711,23.053+h,.298,.412],[8.152,23.308+h*.67,.232,.337],
      [10.16,23.766+h*.36,.098,.143],[11.03,24.003,.014,.011]],upper?0x69676a:0x35353b,14)
  }
  return s.geometry()
}

// Seed pits follow the curved skin instead of floating off a cone. The same
// mesh is instanced at two stages of ripeness, with a smaller green calyx.
export function strawberry(){
  const s=sculpt(true)
  const spot=(t:number,u:number,v:number)=>{
    const row=10*t,i=Math.round(row),n=Math.round(6+10*sin(PI*(.147+.842*i/10)))
    const col=n*Math.atan2(v,u)/(2*PI)+i*.5
    return ((col-Math.round(col))*1.22)**2+(row-i+.064*sin(1.47*col+4.9*i))**2
  }
  s.surface(80,108,(t,u,v)=>{
    const d=spot(t,u,v),r=sin(PI*t)**.584*(1.282-.784*t+.239*t**4)
    const w=r*(1+.021*cos(15*v+t)-.096*Math.exp(-23*d)+.062*Math.exp(-172*d))
    return [u*w,-t*2.16+.159*sin(PI*t)**.53,v*w]
  },(t,u,v)=>{
    const d=spot(t,u,v)
    return d<.007?0xffae72:d<.029?0x964a52:d<.074?0xecc2bf:t>.81?0xffd7c2:0xffffff
  })
  return s.geometry()
}


export function fleshyFruit(pepper=false){
  const s=sculpt(true)
  s.surface(26,32,(t,u,v)=>{
    const lobes=1+.023*cos(5*Math.atan2(u,v)+t)
    const a=t*PI,arc=sin(a)
    const w=pepper?lobes*(1.197-.368*t+.042*sin(t*13.6))*arc**.448:lobes*arc
    const y=pepper?-1+2*t:-cos(a)+.149*(Math.exp(-t*24)-Math.exp((t-1)*24))
    return [u*w+(pepper?.221*t*t:0),y,v*w]
  },t=>t>.923?0xd4cba9:0xffffff)
  return s.geometry()
}


// Five folds with a raised, light-catching keel. Keep the young fruit
// green like the tree in both the October and December photographs.
export function carambola(){
  const s=sculpt(true)
  s.surface(28,70,(t,u,v)=>{
    const rib=.5+.5*cos(5*Math.atan2(v,u))
    const r=sin(t*PI)**.619*(.536+.303*rib**1.9+.269*rib**16)*(.96+.087*t)
    return [u*r+.019*cos(3*PI*t),cos(PI*t),v*r]
  },(t,u,v)=>{
    const keel=cos(5*Math.atan2(v,u))
    if(t<.04||t>.975)return 0x8a7824
    return keel>.979?0xd5e86b:keel>.819?0xbaca39:keel>.212?0x9dc00e:keel>-.375?0x83aa0e:0x688c11
  })
  return s.geometry()
}


// The curved upper hood is much longer than the little lower lip.
// +Z points outward from the ring of calyces on the lion's ear.
export function lionTube(){
  const s=sculpt(true)
  s.surface(18,11,(t,u,v)=>{
    const angle=1.32-t*1.598,w=.094+.057*t+.017*sin(14*t)
    const lip=Math.max(0,v)*(t**6)*.228
    return [u*w,.115+1.066*sin(t*1.469)+v*w*cos(angle),.321+t*t*.977+lip-v*w*sin(angle)]
  },(t,u,v)=>t>.777&&v<-.049?0x923607:u>.67?0xffad45:t<.37?0xdc5009:0xef7415)
  return s.geometry()
}
// Rounded, overlapping sepals bow toward the hanger and curl out again.
// The fine maroon spots are added in the material in local coordinates.
export function orchidPetal(){
  const s=sculpt(true)
  s.surface(23,19,(t,u,v)=>{
    const f=Math.sin(PI*t)**.494
    return [u*f*(.536+.516*t),t*1.676,
      f*(.157-.259*u*u+.064*v+.026*sin(18*t+3*u))-.382*t*t]
  },(t,u)=>t<.219?0xfad26a:abs(u)>.792?0xf6a84a:0xf6b54a)
  return s.geometry()
}


// The bracts overlap like sheaths, curving away from the stem at the
// shoulder and tucking back under the heart at the narrow lower tip.
export function bananaHeart(){
  const s=sculpt(true)
  s.surface(64,88,(t,u,v)=>{
    const r=sin(PI*t)**.638*(2.39-1.46*t)
    return [u*r,-6.84*t,v*r]
  },0x421c2a)
  for(let i=0;i<6;i++){
    const start=i*2.399
    s.surface(61,68,(t,u,v)=>{
      const bend=(1.37-.115*i)*sin(PI*t)**.373*(1.17-.439*t)
      const a=start+u*bend-.129*t
      const loose=i<2?.621*(t**1.22):.01
      const r=sin(PI*t)**.63*(2.771-1.718*t-.033*i)+loose+.041*v+.014*cos(u*43)
      return [r*sin(a),-t*(7.41-.213*i)-.037*i,r*cos(a)]
    },(t,u,v)=>{
      const edge=abs(u)>.956
      const light=cos(41*u+t*.124)+.38*cos(87*u+sin(17*t))
      if(edge)return 0x8a4755
      if(i===1||v<-.48)return light>.647?0x9c2a42:0x831e37
      if(t>.794)return 0x4f2030
      return light>.7?0x724658:light<-.674?0x542537:0x643142
    })
  }
  return s.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.523,side:T.DoubleSide}))
}
