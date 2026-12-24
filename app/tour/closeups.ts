import * as T from 'three'
import type {Parts,XYZ} from './batch'
import {oakRoot} from '../birds/records'
import {armRadius,hookPoint,poleX,poleZ,platformEdges} from '../birds/feeder'
import {grade,onPaving} from './grounds'
import {habitatFlowers,floretHead} from './flowers'
import {bees,butterflies,sprayAngle} from '../wildlife/records'
import {meters} from '../model'

const tau=Math.PI*2
// Reconstruct the paired feeder hardware in the yard photos at the Woodland
// pole. The doves and titmouse grip the same arcs as in the photographs.
function feeders({bar,part,ball,box,rand,seeded,place}:Parts){
  const steel=0x424d58,sage=0x9bbdab,cedar=0x995c38
  bar(steel,[798,0,495],[798,42.2,495],.4)
  part('pole',steel,798,16.8,495,2.63,13.4,2.63)
  part('cone',steel,798,24,495,2.62,1.4,2.62)
  for(const s of [-1,1]){
    // A continuous bent tube keeps the highlight and the talon contact
    // smooth at the scale of the seed beside the titmouse.
    const arc=new T.CatmullRomCurve3(Array.from({length:49},(_,i)=>{
      const [x,y,z]=hookPoint(s,i/48)
      return new T.Vector3(x-poleX,y,z-poleZ)
    }))
    const tube=new T.TubeGeometry(arc,144,armRadius,24)
    const tones=Array.from({length:48},()=>.864+rand()*.135)
    const colors=new T.BufferAttribute(new Float32Array(tube.attributes.position.count*3),3)
    for(let i=0;i<colors.count;i++){
      const u=tube.attributes.uv.getX(i)*47,k=Math.floor(u)
      const c=T.MathUtils.lerp(tones[k],tones[Math.min(k+1,47)],u-k)
      colors.setXYZ(i,c,c,c)
    }
    tube.setAttribute('color',colors)
    place(new T.Mesh(tube,new T.MeshStandardMaterial({
      color:steel,vertexColors:true,roughness:.468,metalness:.281
    })),poleX,0,poleZ)
    const prev=hookPoint(s,1)
    bar(steel,prev,[prev[0]-s*.89,37.5,495],.21)
    bar(steel,[prev[0]-s*.89,37.5,495],[prev[0]-s*1.4,38.14,495],.18)
    const x=798+s*14.75
    for(const i of [-1,1])for(const j of [-1,1]){
      const point:XYZ=s>0?[812+i*4,31.15,495+j*3.5]:[786+i*4.38,34.54,495+j*4.81]
      bar(0x8e8d83,[x,37.54,495],point,.069)
    }
  }
  seeded(798495,()=>{
    // Center cap, little attachment loops, pins and the pale bits
    // caught in the tray and on the weathered black arm.
    part('bud',0x282932,798,42.166,495,.402,.451,.402)
    for(const s of [-1,1]){
      const v=798+14.75*s
      for(let i=0;i<14;i++){
        const link=(j:number):XYZ=>[v+.36*Math.cos(j*tau/14),37.73+.78*Math.sin(j*tau/14),495]
        bar(0xa2a29a,link(i),link(i+1),.046)
      }
      part('pole',steel,798,s===1?37.453:38.56,495,.496,.541,.496)
    }
    const crumb=hookPoint(1,.578)
    part('petal',0xcdbd91,crumb[0],crumb[1]+.281,495,.067,.078,.083)
    for(let i=0;i<19;i++){
      const a=rand()*.487+.58
      const [x,y,z]=hookPoint(1,a)
      part('petal',i%4?0x5f605b:0x918b77,x,y+.246,z+rand()*.073,.044,.009,.026)
    }
  })
  // The brown tray shows two recessed screw heads near each corner.
  // A narrow leafy shoot crosses in front of the hanging wires.
  seeded(812498,()=>{
    for(const side of [-1,1]){
      for(const x of [807.882,816.118])for(const y of [30.306,31.05]){
        const z=495+side*3.93
        part('disc',0x57534d,x,y,z,.088,.037,.088,0,1.571)
        part('disc',0xaaa5a1,x,y,z+.021*side,.071,.025,.071,0,1.571)
        box(0x282224,x,y,z+.035*side,.084,.024,.012,0,0,rand()*2)
      }
      for(const x of [781.385,790.615]){
        part('disc',steel,x,26.871,495+side*5.31,.075,.041,.075,0,1.571)
        part('disc',0xb9b7b1,x,26.871,495+side*5.333,.048,.019,.048,0,1.571)
      }
    }
    let last:XYZ=[803,16,505]
    bar(0x5e492e,[800.31,-.275,507.24],[801.891,8.215,506.712],.311,true)
    bar(0x634b2f,[801.891,8.215,506.712],last,.219,true)
    for(let i=1;i<=38;i++){
      const t=i/38
      const tip:XYZ=[803+7.131*t*t+.27*Math.sin(13.4*t),16+19.732*t,505-5.372*t+.193*Math.sin(16*t)]
      bar(i<21?0x655533:0x623d24,last,tip,.163-.143*t,true)
      if(i>18)for(const side of [-1,1])
        part('wax',i%3?0x38623c:0x69834b,...tip,.421,1.48-.613*t,.58,
          side*(1.502+.259*Math.sin(i)),.519+t*.655)
      last=tip
    }
    // Split hulls and kernels lie at different angles in the tray.
    for(const x of [786,812])for(let i=0;i<104;i++){
      const dark=i%4!==0
      const u=x+6.62*(rand()-.5),v=495+6.01*(rand()-.5)
      const y=x===786?26.662:30.635,angle=i*2.399
      part('round',dark?0x2d2927:0xe8c383,u,y,v,.062,.034,.126,angle,.083)
      if(i%5===2)part('round',dark?0xa0977e:0xe6c899,u,y+.027,v,.015,.014,.103,angle,.082)
    }
  })
  const {grackle,gray,pied}=platformEdges
  box(cedar,812,30.1,495,9,1,7.48)
  for(const s of [-1,1]){
    box(cedar,812,grackle.level-.635,poleZ+s*(grackle.middle-poleZ),9,1.27,2*grackle.radius)
    box(cedar,812+s*4.26,30.66,495,.45,1.27,7.39)
    for(const x of [808,816])ball(steel,x,30.68,495+s*3.748,.103)
    const rim=s<0?gray:pied
    box(sage,786,rim.level-.44,rim.middle,10,.88,2*rim.radius)
    box(sage,786+s*4.82,26.76,495,.4,.88,10)
    box(sage,786+s*4.55,30.09,495,.58,7.28,2)
    box(sage,786+s*4.55,33.69,495,.58,1.36,10.41)
    box(sage,786,34.93,495+s*2.98,11.45,.48,6.39,0,s*.307)
    for(const k of [-1,1])bar(sage,[786+s*4.55,31.03,495],[786+s*4.55,33.77,495+k*4.55],.51)
  }
  box(sage,786,26.35,495,10.1,.55,10)
  for(let j=0;j<100;j++){
    const tray=j%2
    ball(j%3===0?0xc49957:0x43342a,(tray?812:786)+rand()*7-3.5,tray?30.67:26.7,492+rand()*6,.09,.072,.141)
  }
}

function heronPost({part,bar,leaf,rand}:Parts){
  // The heron is balanced above a dark post entangled in vines.
  part('pole',0x483831,711,4.84,1035,.954,9.68,.954)
  part('pole',0x504132,711,9.985,1035,1.462,1.01,1.462)
  for(let j=0;j<16;j++){
    let last:XYZ=[711,1,1035]
    for(let i=0;i<9;i++){
      const a=j*2.39+i*.26
      const q:XYZ=[711+Math.sin(a)*(2+rand()),i+.12,1035+Math.cos(a)*(2+rand())]
      bar(0x816650,last,q,.068)
      if(i%3===0)leaf(0x5d842e,...q,1.1,2.24,a,1.11)
      last=q
    }
  }
}

export function photographedDetails(parts:Parts){
  const {part,leaf,bar,box,rand,ball}=parts
  parts.level(grade(poleX,poleZ),()=>feeders(parts))
  parts.level(grade(711,1035),()=>heronPost(parts))
  parts.seeded(7161034,()=>{
    // The banded pigeon stands on exposed bark on the grassy side
    // of the pavement, among short tangles of grass at the oak roots.
    const [x,y,z]=oakRoot
    parts.level(grade(x,z),()=>{
      parts.limb(0x655343,[x+4,.321,z+1.504],[x-4,-.13,z-1.504],1.324)
      parts.limb(0x6c5746,[x+.35,-.218,z+.323],[x-2.74,-.37,z+2.57],.782)
      for(let k=0;k<13;k++){
        const v=.107*(k-6)
        const ridge=(t:number):XYZ=>[x+t,y-1.146+.061*t+1.079*Math.cos(v*1.228),z+t*.376+v]
        parts.limb(k%3?0x695546:0x917359,ridge(-2.07),ridge(2.544),.059+rand()*.049)
      }
    })
    for(let i=0;i<46;i++){
      const a=i*2.399,d=2.23+rand()*3.94
      const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d
      if(onPaving(u,v))continue
      for(let k=0;k<11;k++){
        const l=.57+rand()*2.11
        parts.part('grass',[0x608438,0x53622b,0x75864f,0xbeac73][k%4],
          u,0,v,.114+rand()*.16,l,l*.651,k*2.399+a,rand()*.661)
      }
    }
  })
  parts.seeded(455449,()=>parts.level(grade(455,449),()=>{
    // The wren grips a thin sloping limb in the photographed foliage.
    // Leave the path light below it and the bill clear of crossing stems.
    const stem:XYZ=[450.73,17.346,448.58],tip:XYZ=[459.27,13.328,449.42]
    parts.limb(0x684a36,[449.47,0,447.56],stem,.541)
    parts.seeded(441426,()=>{
      // A second fork and the close wall of glossy leaves behind the bird.
      const fork:XYZ=[453.63,17.747,445.813]
      parts.limb(0x826349,stem,fork,.279)
      for(let j=0;j<15;j++){
        const anchor:XYZ=[fork[0]+rand()*5.971-2,fork[1]+rand()*7.327-4,fork[2]-1.52*rand()]
        parts.limb(0x715642,fork,anchor,.079)
        for(let k=0;k<6;k++)leaf([0x456323,0x5c782c,0x6c8537][k%3],...anchor,
          .884+rand()*.493,1.557+rand()*1.536,j+k*2.4,.873+rand()*1.523,'wax')
      }
    })
    parts.limb(0x735339,stem,tip,.328)
    for(let j=0;j<10;j++){
      const start=j<6?stem:tip
      const to:XYZ=[start[0]+rand()*7-3.5,17+rand()*4.761,443+rand()*4]
      parts.limb(0x674832,start,to,.103)
      for(let i=0;i<9;i++){
        const t=.119*i
        leaf(i%2?0x4f7f27:0x75943e,start[0]+t*(to[0]-start[0]),start[1]+t*(to[1]-start[1]),
          start[2]+t*(to[2]-start[2]),1.105,3.112,i*2.4+j,.75+rand()*1.301,'wax')
      }
    }
  }))
  const green=0x4d7d31,stem=0x628135
  const jitter=(r:number)=>r*(2*rand()-1)
  function sprig(x:number,y:number,z:number,h:number,w=.81,len=2.36){
    bar(stem,[x,y,z],[x,y+h,z],.069,true)
    for(let i=0;i<4;i++)for(const s of [0,Math.PI]){
      leaf(i%2?green:0x477025,x,y+h*(.19+i*.209),z,w,len,i*1.53+s+x,.94)
    }
  }
  // Discrete curved petals rather than a solid orb at the tip of a stem.
  function flower(x:number,y:number,z:number,n:number,r:number,c:number,eye:number,tilt=.12){
    for(let j=0;j<n;j++){
      const a=j*tau/n
      part('petal',c,x+.57*r*Math.sin(a),y+r*.55*tilt,z+.57*r*Math.cos(a),
        r*(n>6?.236:.308),.097*r,.586*r,a,-tilt-.024*j)
    }
    part('petal',eye,x,y+.105*r,z,.352*r,.208*r,.352*r)
  }
  // Join the rotating spray to a fixed stem, including the lean of
  // the herb flowers, offset pink zinnia and the tubular spray.
  for(const insect of [...bees,...butterflies]){
    const {at:[x,h,z],code,length,facing}=insect
    const bee=bees.includes(insect)
    const scale=length/((bee?2.32:3.16)*100*meters)
    const distance=(code==='bumble'?4.73:bee?4.96:4.65)*scale
    const offset=distance*Math.sin(sprayAngle(code))-(code==='peacock'?.85*scale:0)
    const y=h-distance*Math.cos(sprayAngle(code))
    const u=x+Math.cos(facing)*offset,v=z-Math.sin(facing)*offset
    if(bee){
      sprig(u,0,v,y-.53,1.18,2.92)
      bar(stem,[u,y-.56,v],[u,y+.056,v],.027,true)
    }else{
      bar(stem,[u,0,v],[u,y+.044,v],.063,true)
      for(let i=1;i<8;i++)leaf(green,u,y*i/8,v,1.23,3.14,i*2.4,1.2)
    }
    parts.seeded(31483,()=>{
      for(let j=0;j<4;j++)for(const sign of [0,1]){
        const yaw=sign*Math.PI+j*1.538+facing
        leaf(j%2?green:0x426428,u,y*(.987-.12*j),v,bee?.411:.745,bee?1.136:1.948,
          yaw,1.31+jitter(.241),code==='spicebush'?'pentas':code==='zebra'?'wax':'herb')
      }
    })
  }

  // The orange lion's ear has repeated whorls of curved tubular flowers
  // emerging from green calyces, with long paired leaves between the rings.
  for(let i=0;i<10;i++){
    const x=i?495+jitter(5.4):496,z=i?356+jitter(8):357,h=i?12.5+rand()*7.6:26.48
    const lean=jitter(2.5)
    bar(stem,[x,0,z],[x+lean*h/(h+1.6),h+.21,z],.116)
    if(!i)parts.frame('tail',x+lean*.836,h-2.428,z,11.288,-2.913,.421,.494,.711)
    for(let j=0;j<12;j++)for(const s of [0,Math.PI])
      leaf(j%2?0x57743a:0x668e37,x+lean*j/14,h*j/14,z,.67,4.85-j*.216,j*1.44+s,1.33)
    for(let k=0;k<3;k++){
      const y=h-k*3.208,u=x+lean*y/(h+1.6)
      part('bud',0x718c33,u,y,z,.562,.446,.59)
      if(!i)parts.seeded(356672+k,()=>{
        for(let j=0;j<5;j++){
          const yaw=j*2.41+k
          leaf(j%2?0x4b6927:0x739547,u,y-.214,z,.616,2.614+rand()*1.217,yaw,k?1.485+rand()*.466:.197+j*.221,'lance')
        }
      })
      for(let j=0;j<15;j++){
        const a=j*tau/15+k,dx=Math.sin(a),dz=Math.cos(a)
        const r=.788+rand()*.464+k*.099
        const p=(l:number,b:number):XYZ=>[u+dx*l,y+b,z+dz*l]
        bar(0x8ea444,p(.29,-.51),p(.58,.42),.11,true)
        const tilt=jitter(.201)
        if(j%3===1||k===0&&j%2===0){
          part('bud',0xf16b12,...p(.57,.664),.258,.463,.211,a,.546+tilt)
        }else part('lion',0xffffff,...p(.091,.027),1.014,.896+r*.146,r,a,tilt+.174*k)
        if(j%4===0)part('bud',0xf47911,...p(.688,.517),.147,.357,.174,a,.555)
        if(j%3===0)leaf(0x819542,...p(.387,-.244),.298,1.684,a,.843)
      }
    }
  }
  // Branching and star-shaped red heads, pink clusters with yellow eyes.
  for(const [a,b,y,color] of [[356,724,15,0xce0f30],[365,691,12,0xffbad8],[416,573,8,0xf14921]]){
    for(let i=0;i<10;i++){
      const red=b===724,fork=b===573
      const x=a+jitter(4.4)
      // The lantana grows on the path side of the trunk. Keep both
      // outer arms clear of the flare and separate the two pentas heads.
      const z=b+jitter(5.3)+(b===691?10.62:red?-6.491:0),h=y*(i?.64+rand()*.52:1.27)
      const n=fork?9:red?13:19
      if(!i)parts.frame(red?'pentas':fork?'buddha':'cream-pink',x-(red?.484:0),h+.564,z,red?4.937:fork?7.821:5.572,fork?-.293:red?.395:-.344,fork?1.07:red?1.018:.846,fork?.762:.526,.876,red?1.31:fork?1:1.367)
      if(!fork)sprig(x,0,z,h,red?2.138:1.571,red?4.03:2.639)
      else bar(0x8e8f4d,[a,0,b],[x,h,z],.092,true)
      for(let j=0;j<n;j++){
        const f=Math.sqrt(j/n),d=f*(red?1.32:fork?1.74:.706),t=j*2.4
        const u=x+Math.sin(t)*d,v=z+Math.cos(t)*d,k=h+.911-f*.64
        const node:XYZ=[u,k,v]
        if(fork){
          const joint:XYZ=[x+.572*(u-x),h+.038,z+.572*(v-z)]
          bar(0xc36538,[x,h-.217,z],joint,.067)
          bar(0xc05339,joint,node,.048)
          parts.seeded(52347+i*59+j,()=>{
            for(const side of [-1,1]){
              const a=t+.723*side,b=.277+rand()*.405
              const end:XYZ=[u+b*Math.sin(a),k+.117+rand()*.317,v+b*Math.cos(a)]
              bar(0xe84a27,node,end,.044,true)
              part('bud',0xee4822,...end,.097,.176,.111,a,.639)
            }
          })
        }else bar(red?0xbb143d:0x9b985a,[x,h-.267,z],node,red?.066:.032)
        if(fork&&j%5!==0||red&&j%7===3)part('bud',red?0xc20939:color,...node,.124,.227,.119,t,.455)
        else{
          const r=red?.454:fork?.266:.274
          floretHead(parts,node,t,f,r,red,fork,color)
        }
      }
      if(!fork)parts.seeded(7264+47*i,()=>{
        // The head sits close to two pairs of opposing, puckered blades.
        for(let tier=0;tier<2;tier++)for(const side of [0,Math.PI]){
          const theta=side+.075+tier*1.621+rand()*.182
          const end:XYZ=[x+.691*Math.sin(theta),h-.271-tier*.562,z+.691*Math.cos(theta)]
          bar(0x7a9840,[x,h-.438-tier*.642,z],end,.052,true)
          leaf(red?[0x346136,0x386743][tier]:0x577843,...end,
            red?1.79:1.063,red?3.264:1.893,theta,1.503+jitter(.307),red?'pentas':'toothed')
        }
        if(red){
          for(let k=0;k<15;k++){
            const angle=k*2.4,d=.462+rand()*.497
            const tip:XYZ=[x+d*Math.sin(angle),h+.316+rand()*.391,z+d*Math.cos(angle)]
            bar(0x849b49,[x,h-.121,z],tip,.047,true)
            part('bud',k%4?0xd40538:0x9b1f33,...tip,.079,.209,.078,angle,1.067)
          }
          return
        }
        for(const side of [-1,1]){
          const angle=-1.841*side+i
          const shoot:XYZ=[x+Math.sin(angle)*1.956,h+.055,z+Math.cos(angle)*1.954]
          bar(0x83a141,[x,h-.739,z],shoot,.054,true)
          for(let k=0;k<12;k++){
            const yaw=2.4*k,d=.616*Math.sqrt(k/12)
            const tip:XYZ=[shoot[0]+d*Math.sin(yaw),h+.764-.412*d,shoot[2]+d*Math.cos(yaw)]
            bar(0x7c9244,shoot,tip,.037,true)
            if(side<0)part('bud',0x66422a,...tip,.087,.137,.103,yaw,.53)
            else floretHead(parts,tip,yaw,d,.182,false,false,0xf9bbdf)
          }
        }
      })
    }
  }
  for(let i=0;i<8;i++){
    const x=434+jitter(2.41),z=548+jitter(2.33),h=i?6+rand()*5:11.254
    sprig(x,0,z,h,1.33,2.704)
    for(let j=0;j<3;j++){
      const a=j*2.4+i,u=x+Math.sin(a)*1.04,v=z+Math.cos(a)*1.04
      bar(green,[x,h-1.29,z],[u,h,v],.046)
      if(!i&&!j)parts.seeded(548,()=>{
        parts.frame('bath-pepper',x,h-.187,z,6.051,-.915,.737)
        // The bright green plant marker and a few pale curls crossing the branch.
        part('box',0x389424,x+2.448,7,z-1.074,1.594,12.45,.102,.193,-.128,.063)
        for(let k=0;k<5;k++){
          const curve=(i:number):XYZ=>[x-.96+.476*k+1.06*Math.cos(i*.227+k),h-.77+.41*Math.sin(i*.372+k)-.03*i,z+.891*Math.sin(i*.227+k)]
          for(let i=1;i<30;i++)bar(0xa69d85,curve(i-1),curve(i),.018)
        }
        for(let k=0;k<5;k++)leaf(k%2?0x326021:0x497923,x,h-1.14,z,1.196,2.953,k*2.4,1.34,'wax')
        for(let k=0;k<8;k++){
          const t=k*2.4,tip:XYZ=[x+1.47*Math.sin(t),h-.654+.64*Math.cos(k),z+1.633*Math.cos(t)]
          bar(0x4a762d,[x,h-1.596,z],tip,.047)
          for(const d of [-1,1])leaf(0x437627,...tip,.968,2.024,t+d*1.126,1.178+jitter(.44),'wax')
        }
      })
      part('pepper',0xe3101f,u,h+.415,v,.229,.453,.246,a,.139+.11*Math.sin(a))
      for(let k=0;k<5;k++)leaf(0x58762d,u,h-.062,v,.128,.341,k*tau/5,.827)
    }
  }
  for(let i=0;i<8;i++){
    const x=404+jitter(4.12),z=630+jitter(5.42),h=i?7+rand()*4.671:14.71
    sprig(x,0,z,h,.542,4.29)
    if(!i){
      parts.frame('lavender-buds',x,h-.533,z,5.116,.531,.227,.421,.874,1.62)
      parts.seeded(404630,()=>{
        // A reflexed parallel-veined bract folds down just below the
        // crown. It is narrow enough to leave the whole umbel visible.
        const origin:XYZ=[x+.194,h-.592,z+.197]
        bar(0x607e39,[x,h-.766,z],origin,.071)
        leaf(0x385827,...origin,.645,4.928,-.134,2.317,'lance')
        leaf(0x52723a,x,h-1.017,z,.425,3.73,3.18,2.355,'lance')
        bar(0x886d43,[x-1.828,h-2.136,z-1.531],[x-1.137,h+4.317,z-.913],.031)
      })
    }
    parts.seeded(i+630,()=>{
      leaf(0x496632,x,h-.682,z,.671,4.274,-.349,2.019,'spiral')
      leaf(0x6f8c38,x,h-.451,z,.413,2.302,2.927,.983,'lance')
      for(let k=0;k<8;k++){
        const a=k*2.399,d=.157+rand()*.25
        const tip:XYZ=[x+d*Math.sin(a),h-.387+rand()*.214,z+d*Math.cos(a)]
        bar(0x7c7443,[x,h-.511,z],tip,.042,true)
        part('bud',k%3?0x9d9f64:0x716b39,...tip,.124,.292,.127,a,2.517)
      }
    })
    leaf(0x54703a,x,h-1.8,z,.631,3.188,-1.692,.812,'lance')
    for(let j=0;j<8;j++){
      const a=j*2.39+i,d=.774+rand()*1.138,k=h+jitter(.44)-(j%3===0?.496:0)
      const p:XYZ=[x+Math.cos(a)*d,k,z+Math.sin(a)*d]
      bar(0x9c6966,[x,h-.43,z],p,.039)
      part('bud',j%3?0x9a68dc:0xa7a75f,...p,.208,.239,.191,a,.533)
      for(let l=0;l<3;l++){
        const b=Math.PI/2-a+l*tau/3
        part('violet',j%3?[0xb989f7,0x8b63d3,0xb193ea][l]:0x748942,
          p[0],p[1]-.164,p[2],.318,.342,.49,b,-.986,.093)
      }
      parts.seeded(j*211+i,()=>{
        const q:XYZ=[x+Math.cos(a)*(d-.164),k-.126,z+Math.sin(a)*(d-.164)]
        part('bud',0xa3a677,...q,.181,.234,.168,Math.PI/2-a,1.054)
        if(!i)for(let l=0;l<40;l++){
          const theta=l*2.399
          const r=.15*rand(),dx=r*Math.sin(theta),dz=r*Math.cos(theta)
          bar(0xe4daba,[q[0]+dx,q[1],q[2]+dz],[q[0]+dx*1.39,q[1]+.147,q[2]+dz*1.396],.004,true)
        }
      })
    }
  }
  for(let i=0;i<6;i++){
    const x=413+jitter(4.6),z=667+jitter(3.81),h=8+rand()*6.34
    bar(green,[x,0,z],[x,h,z],.056,true)
    if(!i)parts.frame('coral-cup',x,h+.493,z,3.743,-.643,1.194,.602)
    for(let j=0;j<6;j++){
      const dir=j*2.4,s=h*(.209+.127*j),u=x+Math.sin(dir),v=z+Math.cos(dir)
      bar(stem,[x,s,z],[u,s+.53,v],.066,true)
      leaf(0x578139,u,s+.53,v,1.886,2.047,dir,1.463+jitter(.397),'heartleaf')
    }
    for(let k=0;k<5;k++)part('saucer',[0xdf6552,0xf4866e,0xee7860][k%3],
      x,h,z,1.946,1.159,1.437,k*tau/5,-.488+.123*Math.sin(k*7.18),.196)
    parts.seeded(667+i,()=>{
      part('bud',0xd76329,x,h+.12,z,.555,.234,.528)
      for(let j=0;j<5;j++){
        const a=j*tau/5
        part('lily',0x68913c,x,h-.177,z,.537,.328,.849,a,-.347)
        bar(0xe69927,[x,h,z],[x+.174*Math.sin(a),h+.817,z+.131*Math.cos(a)],.032)
      }
    })
    for(let j=0;j<29;j++){
      const a=j*2.4,d=.31*Math.sqrt(j/29)
      const tip:XYZ=[x+d*Math.sin(a),h+.607+jitter(.137),z+d*Math.cos(a)]
      bar(0xe59e38,[x,h,z],tip,.028)
      part('petal',0xffcc4c,...tip,.064,.066,.052)
    }
    bar(green,[x,h-1,z],[x+1.741,h+.58,z],.047)
    for(let n=0;n<13;n++)part('petal',n%2?0x83a94e:0x7e9a46,x+1.766+.327*Math.sin(n*tau/13),h+.739,z+.284*Math.cos(n*tau/13),.094,.379,.139,n*tau/13)
    parts.seeded(1667+i,()=>part('bud',0x658335,x+1.766,h+.739,z,.304,.396,.296))
  }
  habitatFlowers(parts)

  // The separate crane photograph locates drifts of pink, white and
  // yellow rays and a little yellow flag by a copper bed.
  for(const [a,b,c] of [[339,1130,0xf6b714],[335,1132,0xde468a],[312,1142,0xffc118],
    [326,1137,0xfcf3e6],[285,1141,0xf7c736],[343,1094,0xe9598c]]){
    for(let i=0;i<16;i++){
      const x=a+jitter(4.5),z=Math.min(b+jitter(3.55),1126+(352-x)*.526),h=3.36+rand()*4.3
      sprig(x,0,z,h,.66,1.45)
      flower(x,h,z,c===0xde468a?5:9,.54+rand()*.315,c,c===0xde468a?0xffced4:0x562b18)
    }
  }
  for(const [x,z] of [[322,1084],[288,1091],[369,1108],[325,1128]]){
    for(let n=0;n<56;n++){
      const u=x+jitter(4),v=z+jitter(3.5),y=11.41+rand()*4
      bar(stem,[u,8.25,v],[u+.62,y,v],.034)
      leaf(green,u,8.75,v,.676,3.288,n*2.39,.72)
      for(let j=0;j<5;j++)ball(0xfff8e7,u+.61+jitter(.3),y+jitter(.3),v+jitter(.3),.144)
    }
  }
  for(const x of [286,301,320,328])for(const z of [1077.89,1096.1,1114.89,1133.1]){
    for(let i=0;i<5;i++)part('petal',0x5e574c,x,.788+i*1.55,z,.138,.134,.084)
  }
  bar(0x514a40,[334,0,1134],[334,6,1134],.048)
  box(0xe3b522,335,5,1134,2.2,1.71,.08,.18,-.04,-.126)

  // The flared frame is threaded with bare stems, with a curtain of moss
  // and new leaves at its crown. Keep the brick path open by the rabbit.
  for(let i=0;i<19;i++){
    let last:XYZ=[353,0,817]
    const a=i*2.399
    for(let j=0;j<=17;j++){
      const r=j<8?4:j<14?4+.52*(j-8):7+(j-14)*2.25
      const p:XYZ=[353+r*Math.cos(a+.09*j)+jitter(.62),j*2,817+r*Math.sin(a+.09*j)+jitter(.62)]
      if(j)bar(0x675435,last,p,.077)
      if(j>13)leaf(green,...p,1.17,2.151,a,1.4)
      last=p
    }
  }
  parts.seeded(353817,()=>{
    const moss=[0xbdc1b3,0x8e9084,0x999886,0xadb1a0]
    // Grey tails hang from the rim and from the vines below it. Anchor
    // the shorter ones to the smaller radius of the steel waist.
    for(const [theta,count,rise] of [[4.371,8,26],[1.653,4,15],[3.427,4,10],[5.913,3,13]]){
      for(let i=0;i<count;i++){
        const a=theta+jitter(.421),r=i%4===0?5.87:14
        const pos:XYZ=[353+r*Math.cos(a),r<13?26.05:33.968,817+r*Math.sin(a)]
        part('lichen',moss[i%4],...pos,3.938+rand()*3.27,rise*(.57+rand()*.71),2.274,2.46+jitter(1.54),jitter(.071),jitter(.084))
        if(i<3){
          let n=pos
          for(let k=0;k<11;k++){
            const q:XYZ=[n[0]+jitter(.472),n[1]-rise/12,n[2]+jitter(.472)]
            bar(0x999a85,n,q,.023,true)
            n=q
          }
        }
      }
    }
    // Low runners spread between the feet and toward the raised bed.
    for(let k=0;k<141;k++){
      const a=k*2.399,r=3+rand()*15
      const u=353+r*Math.sin(a),v=817+r*Math.cos(a)
      if(u>365.6||v>830&&u<361||u<339&&v>804&&v<821)continue
      const h=2.73+rand()*4.68
      bar(0x486e29,[u,0,v],[u+.61,h,v+.62],.056,true)
      for(let j=0;j<10;j++)leaf(j%2?0x3f662e:0x5d7b38,u+.061*j,h*j*.099,v+.062*j,1.434,2.32,2.41*j+a,1.044+rand()*.3,'herb')
    }
  })
  for(let i=0;i<24;i++){
    const x=346+jitter(1.34),z=822+jitter(1.06)
    for(let j=0;j<10;j++)leaf(0xa3a08e,x+jitter(.56),30-j*1.72,z+jitter(.453),.35,3.12,i*2.397,2.96)
  }
  for(const [x,z] of [[412,838],[480,323],[352,817],[642,309]]){
    for(let i=0;i<330;i++){
      const d=x===480?4.877+rand()*6.23:2.1+rand()*9,a=rand()*tau
      const dz=d*Math.sin(a)
      leaf(i%3?0x507630:0x829637,x+d*Math.cos(a),.05,z+(x===412&&dz<0?dz*.46:dz),1.127,1.113+rand(),a,rand()+.43,
        x===412?'toothed':x===480?'heartleaf':'herb')
    }
  }
}
