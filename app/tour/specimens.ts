import * as T from 'three'
import {sculpt} from '../birds/shape'

const {sin,cos,PI,abs}=Math
// The leaning, welded metal figure in the low blue border at the front.
// Keep its silhouette quite separate from the living heron on the post.
export function gardenHeron(){
  const s=sculpt(true)
  const patina=(_t:number,_u:number,_v:number,x:number,y:number,z:number)=>{
    const v=.721*sin(3*x+4*z)+.64*cos(7*y-6*x)+.732*sin(8*y+z*7)
    return v>1.71?0x8a6356:v>1?0x6a676d:v<-1.51?0x272530:0x4a4950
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
      const y=15.484-9.135*(1-cos(a))+.211*x
      const z=4.783*sin(a)-.741*t**3-.065*(x+.9)**2
      return [x+1.642*t**3,y+offset*cos(a),sign*(z+offset*sin(a))]
    }
    s.surface(30,36,(t,u,v)=>panel(t,-.147+u*(2.047-.371*t**5),v*.084),0x302e37)
    for(let i=0;i<14;i++){
      const y=i/13
      for(let k=0;k<2;k++){
        const x=1.798-k*1.412+.133*sin(i*3.348)+.171*Math.sin(k*3.471+i)
        const tone=[0x777780,0x9b8f92,0x74757e,0x666274,0x897c7b,0x686879][(i*7+k*3)%6]
        const c=i<4&&(i+k)%3===2?0x94675c:i>10?0x585560:tone
        s.surface(21,12,(t,u,v)=>{
          const d=Math.pow(sin(PI*t),.319)
          const w=.041+.018*(1-y)
          const h=.136+.149*k+.097*t+.037*cos(37*t+1.79*i)*abs(u)
          return panel(.041+.879*y+w*u*d+.062*t,x-(k?2.388:3.725)*t+.247*y**3,h+.076*d+.057*v*d)
        },(t,u,v)=>{
          if(abs(u)>.921||v<-.684||t>.981)return 0x282634
          const groove=cos(17.1*t-8.14*abs(u)+k*8.11+i*1.9)
          if(abs(u)<.094&&v>.688)return 0xc3b7ac
          if(groove<-.69)return 0x45424e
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
    // Rows of achenes stagger, wander and crowd toward the tip.
    // Perturb in round coordinates so both sides of the seam still meet.
    const row=11*t+.242*sin(3*v+6*u+11*t)+.179*sin(9*v-11*u+19*t)
    const i=Math.round(row),n=Math.round(6+12*sin(PI*(.114+.879*i/11)))
    const col=n*Math.atan2(v,u)/(2*PI)+i*.5+.147*sin(8*v+16*u+i*4.719)
    return ((col-Math.round(col))*1.151)**2+(row-i)**2
  }
  s.surface(80,108,(t,u,v)=>{
    const d=spot(t,u,v),r=sin(PI*t)**.522*(1.198-.668*t+.161*t**4)
    const w=r*(1+.036*cos(5*v+12*t)+.026*sin(5*u-7*v+4*t)-.103*Math.exp(-16*d)+.081*Math.exp(-105*d))
    return [u*w-.033*t,-t*2.16+(.114+.052*u)*sin(PI*t)**.52,v*w]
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
  // A rounded valley, a nearly flat face, then a narrow, very bright
  // keel. Keep one vertex on each crest, even where it twists slightly.
  s.surface(32,125,(t,u,v)=>{
    const angle=Math.atan2(v,u),theta=Math.acos(Math.max(-1,Math.min(1,cos(5*angle))))/5
    const rib=.5+.5*cos(5*angle)
    const face=1.177/(cos(theta)+2.164*sin(theta))
    const curve=.47+.53*rib**1.33
    const r=sin(t*PI)**.723*(.714*face+.286*curve+.024*cos(3*angle+4*t))*(.946+.088*t)
    return [r*cos(angle+.089*t)+.027*sin(3*PI*t),cos(PI*t),r*sin(angle+.089*t)]
  },(t,u,v)=>{
    const keel=cos(5*Math.atan2(v,u))
    if(t<.032||t>.983)return 0x78531c
    return keel>.998?0xe4e66d:keel>.914?0xa6c42c:keel>.386?0x8eae0e:keel>-.394?0x739310:0x5b7913
  })
  return s.geometry()
}


// The curved upper hood is much longer than the little lower lip.
// +Z points outward from the ring of calyces on the lion's ear.
export function lionTube(fine=true){
  const s=sculpt(fine)
  s.surface(fine?21:8,fine?15:6,(t,u,v)=>{
    const angle=1.297-t*1.709,w=.104+.049*t+.019*sin(14*t)
    const lip=Math.max(0,v)*(t**6)*.228
    return [u*w,.137+1.041*sin(t*1.863)+v*w*cos(angle),.321+t*t*.977+lip-v*w*sin(angle)]
  },(t,u,v)=>t>.804&&v<-.093?0x90330a:u>.76?0xfa9027:t<.37?0xc94e0c:0xe06417,
    fine?{count:176,length:.049,width:.007,lift:1.023}:undefined)
  return s.geometry()
}
// Rounded, overlapping sepals bow toward the hanger and curl out again.
// The fine maroon spots are added in the material in local coordinates.
export function orchidPetal(){
  const s=sculpt(true)
  s.surface(32,36,(t,u,v)=>{
    const edge=abs(u)**2,flute=.046*cos(24*t+8*u)+.021*sin(41*t-6*u)
    const f=sin(PI*t)**.49
    return [u*f*(.601+.381*t+.057*cos(t*17))* (1+edge*flute),
      t*1.669-.086*f*u*u+.048*sin(9*u)*t*t*t*f,
      f*(.094-.211*u*u+.033*v+edge*flute*1.464+.041*sin(12*t+4*u))-.251*t*t+.042*sin(t*5.3)]
  },(t,u)=>t<.207?0xffcd62:abs(u)>.85?0xffae59:0xffaf43)
  return s.geometry()
}


// Each small fruit turns up at the end. A hip at the bend and a few
// shallow lengthwise ridges catch light between the dried corollas.
export function bananaFinger(){
  const s=sculpt(false)
  s.surface(24,15,(t,u,v)=>{
    const h=-.816*sin(PI*t)+1.063*t**2.96
    const reach=3.049*sin(1.521*t)
    const a=Math.atan2(-.816*PI*cos(PI*t)+3.148*t**1.96,4.638*cos(1.521*t))
    const width=(.139+.394*sin(PI*t)**.543)*(1+.072*cos(5*Math.atan2(v,u)))
    return [u*width,h+v*width*cos(a),reach-v*width*sin(a)]
  },(t,u)=>t>.954?0x483421:t<.117?0x546329:abs(u)>.831?0x66802a:0x92a143)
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
    const start=i===1?.513:i?i*2.399:-1.044
    s.surface(61,68,(t,u,v)=>{
      const bend=(1.37-.115*i)*sin(PI*t)**.373*(1.17-.439*t)
      const a=start+u*bend-.129*t
      const loose=i===1?1.657*(t**1.142):i===0?.37*t:.01
      const r=sin(PI*t)**.63*(3.131-2.093*t-.049*i)+loose+.041*v+.014*cos(u*43)
      return [r*sin(a),-t*(7.41-.213*i)-.037*i+(i===1?.531*t*t:0),r*cos(a)]
    },(t,u,v)=>{
      const edge=abs(u)>.956
      const light=cos(41*u+t*.124)+.38*cos(87*u+sin(17*t))
      if(edge)return 0x8a4755
      if(i===1||v<-.48)return light>.647?0x9c2a42:0x831e37
      if(t>.794)return 0x3f1e27
      return light>.7?0x654353:light<-.674?0x47232f:0x52313e
    })
  }
  return s.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.523,side:T.DoubleSide}))
}

// Soft potting-mix sacks. Broad flattened faces pucker along two welded
// gussets, with the corners projecting beyond the packed middle.
export function pottingBag(){
  const s=sculpt(true)
  const rounded=(u:number)=>Math.sign(u)*abs(u)**.564
  s.surface(41,42,(t,u,v)=>{
    const x=t-.5,ends=abs(2*x)**5
    const ripple=.021*sin(27*t+13*v)+.042*cos(33*t-8*u+3*v)+.022*sin(8*u+54*v)
    const thick=sin(PI*t)**.278
    const corner=abs(v)**3
    const y=rounded(u)*(.523+ripple)*thick+.038*sin(v*5)+ends*(.108*sin(13*t+5*v)-.041)
    return [x*(1+.061*corner*ends),y,rounded(v)*(.49+.027*ends+.236*ripple)]
  },(t,u,v)=>t<.037||t>.972?0xd7d5d3:abs(v)>.871?0xd0c9c6:abs(u)>.927?0xffffff:0xedece9)
  return s.geometry()
}
