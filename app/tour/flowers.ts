import * as T from 'three'
import type {Parts,XYZ} from './batch'

const {sin,cos,PI}=Math,tau=PI*2
const stem=0x5b7434
// Angle a whole corolla toward the path. Individual petals can then
// overlap and curl at the rim without detaching from their receptacle.
function corolla(p:Parts,center:XYZ,lean:number,yaw=0){
  const transform=new T.Euler(0,0,0,'YXZ')
  const axis=new T.Quaternion().setFromEuler(new T.Euler(lean,yaw,0,'YXZ'))
  const pos=(x:number,y:number,z:number):XYZ=>{
    const point=new T.Vector3(x,y,z).applyQuaternion(axis)
    return [center[0]+point.x,center[1]+point.y,center[2]+point.z]
  }
  function petal(c:number,r:number,w:number,a:number,tilt:number,h:number,style:'camellia'|'violet'|'spoon'|'princess'|'saucer'|'star'='spoon'){
    const q=new T.Quaternion().setFromEuler(transform.set(tilt,a,.087*sin(4.7*a)))
    transform.setFromQuaternion(q.premultiply(axis),'YXZ')
    p.part(style,c,...pos(0,h,0),w,(style==='spoon'?.528:.74)*r,r,transform.y,transform.x,transform.z)
  }
  function stamens(count:number,spread:number,length:number,c:number,anther:number,bent=.032){
    for(let i=0;i<count;i++){
      const a=i*2.399,r=spread*Math.sqrt((i+.5)/count)
      const x=sin(a)*r,z=cos(a)*r,h=length*(.775+.246*p.rand())
      const k=pos(x*.594,h*.811,z*.638),tip=pos(x+bent,h,z)
      p.bar(c,pos(x*.189,.018,z*.181),k,.023,true)
      p.bar(c,k,tip,.017)
      p.part('petal',anther,...tip,.048,.053,.037,a)
    }
  }
  return {pos,petal,stamens}
}

function teaFlower(p:Parts,node:XYZ,a:number,full:boolean,lower=false){
  const {petal,pos,stamens}=corolla(p,node,lower?1.561:full?.786:.84+.488*sin(a),lower?.837:full?.38:sin(3*a)*1.242)
  const deep=!full&&cos(3.24*a)<-.11
  const radius=full?1.676:lower?1.308:1.018+.413*cos(a*2.35)
  for(let k=0;k<11;k++){
    const outer=k<6
    const pink=deep?[0xb91656,0xe72e72,0xe34783]:[0xff65b6,0xff8acf,0xff66b6]
    const color=outer?pink[k%3]:pink[(k+1)%3]
    const length=radius*(outer?1.018:full?.846:.927)*(.96+.096*p.rand())
    petal(color,length,radius*(outer?1.217:full?1.08:1.302),a+.157*sin(7*k)+(outer?k*tau/6:.56+(k-6)*tau/5),
      (outer?.109:full?-.121:.037)+.083*sin(7*k+a)-(deep?.34:0),k*.0116,'camellia')
  }
  if(!full){stamens(13,.19,.57,0xffba81,0xe7a220);return}
  // Peach filaments bend outwards in a ring, with split pollen sacs.
  p.part('bud',0xe69d52,...pos(0,.176,0),.215,.191,.212)
  for(let j=0;j<40;j++){
    const f=j/40,b=j*2.4,r=.061+.461*Math.sqrt(f)+.087*sin(18*b)
    const y=.546+.184*p.rand()-.12*f
    const at=(t:number):XYZ=>pos(sin(b)*r*t+.081*sin(t*PI)*cos(b*4),.214+(y-.214)*t,cos(b)*r*t+.127*sin(t*PI)*sin(4*b))
    const elbow=at(.71),tip=at(1)
    p.bar(0xffb789,at(.13),elbow,.019)
    p.bar(0xffcf97,elbow,tip,.013)
    for(const side of [-1,1]){
      const u=r+side*.021
      p.part('bud',side>0?0xea9e2b:0xffc644,...pos(sin(b)*u,y,cos(b)*u),.054,.029,.024,b,b*.16)
    }
  }
}

export function floweringShrub(p:Parts,x:number,z:number,purple=false){
  const {leaf,bar,frame,rand,part}=p
  for(let i=0;i<(purple?14:21);i++){
    const a=2.399*i,d=i?3.5+rand()*6:8
    const u=x+sin(a)*d,v=z+cos(a)*d,h=i?(purple?13:9)+rand()*8:purple?21:16.3
    const node:XYZ=[u,h,v],fork:XYZ=[x+sin(a)*4,h*.53,z+cos(a)*3.3]
    bar(purple?0x796044:0x63402c,[x,0,z],fork,.224,true)
    bar(purple?0x74634c:0x634939,fork,node,.091,true)
    for(let k=0;k<8;k++){
      const t=.142+.091*k
      for(let j=0;j<(purple?2:1);j++){
        const dir=a+j*PI+k*(purple?1.57:2.4)
        leaf(purple?[0x578438,0x648e41][j]:0x33582c,fork[0]+(u-fork[0])*t,fork[1]+(h-fork[1])*t,
          fork[2]+(v-fork[2])*t,purple?1.928:1.5,purple?4.28:2.93,dir,1.19+rand()*.417,purple?'velvet':'wax')
      }
    }
    if(!i&&(purple||x===594))frame(purple?'princess':'camellia',...node,purple?8.886:5.181,purple?.271:.381,purple?.331:.748,purple?.788:.639,1.014,purple?1:1.28)
    if(purple){
      const {petal,pos}=corolla(p,node,(i?.948:1.196)+.221*sin(a),i?.84*sin(a):.12)
      for(let k=0;k<5;k++)petal(k%2?0xbf24e1:0xa31ade,1.827+.167*sin(4*a+k),1.617+.109*sin(2.35*k),a+k*tau/5+.024*cos(4*k),-.158+.164*sin(4*k),.017*k,'princess')
      // Ten curved anthers alternate in length and bend to one side.
      for(let j=0;j<10;j++){
        const b=tau*j/10,h=(j%2?.631:.947)+.08*sin(3.91*j)
        const p0=pos(sin(b)*.112,.021,cos(b)*.108)
        const k=pos(.137+.329*sin(b),h*.536,.318*cos(b))
        bar(0xe590dd,p0,k,.026,true)
        let prev=k
        for(let n=1;n<=6;n++){
          const t=n/6
          const q=pos(.137+(.329+t*.154)*sin(b)-.622*t*(1.834-.834*t),h*(.536+.534*sin(2.061*t)),
            .318*cos(b)-.478*t*t*t+.138*t*t+.044*sin(j)*t)
          bar(n<3?0xffcfeb:0xf3acd6,prev,q,.016+.015*sin(PI*t),false)
          prev=q
        }
      }
      for(const side of [-1,1]){
        const bud:XYZ=[u+1.677*side,h+.396,v-1.32]
        bar(0xa17562,[u,h-1,v],bud,.053)
        part('bud',0x91446f,...bud,.23,.579,.236,a,-.617)
        for(let k=0;k<3;k++)leaf(0x708551,bud[0],bud[1]-.371,bud[2],.207,.56,k*tau/3,.679)
      }
      if(!i)p.seeded(413,()=>{
        // The flower is carried beside a spray of paired, ribbed
        // leaves and opposite pointed buds on diverging pedicels.
        for(const s of [-1,1]){
          const knot=pos(s*1.49,-2.111,.063),high=pos(s*4.13,-.94,-2.473)
          bar(0x83654b,[u,h-3,v],knot,.069)
          bar(0x6f7739,knot,high,.061,true)
          for(let j=0;j<6;j++){
            const t=.18+j*.156,bud=pos(s*(2.34+t*2.637),-.541,-1.053-3*t-.547*cos(4.11*j))
            const start:XYZ=[knot[0]+(high[0]-knot[0])*t,knot[1]+(high[1]-knot[1])*t,knot[2]+(high[2]-knot[2])*t]
            bar(0x7c713a,start,bud,.022)
            for(let k=0;k<2;k++)leaf(j%2?0x849626:0x50802c,...start,.714+rand()*.391,1.684+rand()*.89,s*1.116+PI*k+j*.403,.88+.614*rand(),'velvet')
            part('bud',j%2?0xa4458a:0x7e494d,...bud,.138,.395,.149,s*1.416,.932)
          }
        }
      })
    }else{
      const hero=!i&&x===594
      if(!hero&&i%3===1){
        // A closed bud nestled between the thick glossy bracts.
        part('bud',0xab3c5a,...node,.417,.646,.411,a,.36)
        for(let k=0;k<4;k++)leaf(0x506233,u,h-.448,v,.551,.787,k*1.57,.282,'wax')
      }else teaFlower(p,node,a,hero)
      if(hero)p.seeded(594,()=>{
        const lower:XYZ=[u+.841,h-2.264,v+1.215]
        bar(0x855744,[u,h-2,v-.5],lower,.078)
        teaFlower(p,lower,2.837,false,true)
        for(let k=0;k<7;k++)leaf(k%2?0x273e26:0x486437,u,h-1.057,v-.57,1.324,2.84,
          .861*k,.61+.144*k,'wax')
      })
    }
  }
}

export function lowFlowers(p:Parts){
  const {part,bar,leaf,frame,rand}=p
  // Upright narrow shoots with opposite pairs of short rosemary leaves.
  for(let i=0;i<39;i++){
    const a=i*2.399,d=4.56*Math.sqrt(i/39)
    const x=365+d*sin(a),z=1116+d*cos(a),h=4.83+rand()*6.18
    const at=(t:number):XYZ=>[x+1.67*t*sin(a)+.192*sin(4*t),h*t,z+1.56*t*cos(a)]
    bar(0x907346,at(0),at(1),.069,true)
    for(let j=0;j<29;j++)for(const s of [0,PI]){
      const t=.129+.0293*j+.0104*sin(j*23+a)
      leaf([0x76a539,0x557f37,0x94ae4f,0x619d40][j%4],...at(t),.144,1.226-.33*t+.149*cos(a*7+j),a+s+j*1.617+.217*sin(i*3.4+j),1.05-.491*t+.287*cos(j+2*a),'lance')
    }
  }
  frame('rosemary',365,7.241,1116,11.362,.508,1.118)
  // Three violet petals, yellow anthers and a folded linear bract
  // above the rake of blades beside the brown irrigation line.
  for(let i=0;i<7;i++){
    const a=i*2.414,x=666+sin(a)*1.56,z=914+cos(a)*2.23,h=i?3+rand()*1.655:8.621
    const node:XYZ=[x,h,z]
    bar(stem,[x,0,z],[x,h-.041,z],.047)
    if(!i)frame('purple-stars',...node,3.162,.745,1.103,.62,1.31)
    for(let k=0;k<5;k++)leaf(0x577935,x,0,z,.413,4.2+rand()*1.87,k*2.4+a,.174+rand()*.449)
    leaf(0x537837,x,h-.78,z,.437,3.613,a,1.115)
    // The photograph shows one open bloom and a bud against a long
    // folded bract. The neighboring tufts are mostly still in bud.
    if(i&&i!==2&&i!==5){
      part('bud',0x758644,...node,.19,.351,.181,a,.423)
      continue
    }
    const {petal,pos}=corolla(p,node,.491,.29)
    for(let k=0;k<3;k++){
      const angle=1.011+tau*k/3
      petal([0xb698ef,0xc2a4f8,0xc5a5ed][k],.883-.068*sin(k*2)+(k===0?.042:0),.927,angle,-.007+.074*sin(k*4.2),.004*k,'violet')
      part('spoon',0x6c784c,...pos(0,-.132,0),.28,.078,.311,angle+.79,.331)
    }
    for(let j=0;j<6;j++){
      const b=j*tau/6-.39+.246*sin(8*j),d=.124+rand()*.122
      const point=(f:number)=>pos(f*d*sin(b),f*(.331+.024*sin(j)),f*d*cos(b))
      bar(0x7453a9,point(.06),point(1),.011)
      for(const sign of [-1,1])part('bud',sign>0?0xffdc28:0xffbd1c,
        ...pos(d*sin(b)+.021*sign*cos(b),.331+.024*sin(j),d*cos(b)-.021*sign*sin(b)),
        .027,.024,.041,b,.511)
      if(!i)for(let m=0;m<15;m++){
        const t=.127+rand()*.496,l=.034+.049*rand(),theta=6.28*rand()
        const source=point(t)
        bar(0xc9b1ff,source,[source[0]+l*sin(theta),source[1]+l*.41,source[2]+l*cos(theta)],.0029,true)
      }
    }
    if(!i){
      const bud=pos(.871,-.034,.023)
      p.seeded(572,()=>{
        // Two folded bracts cross below the bloom at the same node.
        const bract=pos(0,-.379,0)
        leaf(0x688330,...bract,.194,2.317,1.793,2.064,'lance')
        leaf(0x537230,...bract,.194,2.723,4.033,2.064,'lance')
      })
      bar(0x626543,pos(0,-.246,0),bud,.068)
      part('bud',0x919763,...bud,.189,.131,.141,1.21)
      for(let j=0;j<3;j++)part('violet',[0x8053ba,0x9264ca,0xc29af8][j],...bud,
        .277,.251,.448,1.741+j*.119,-.387,j*2.095)
      leaf(0x4f7332,x,h-.16,z,.414,3.685,4.697,1.539,'lance')
    }
  }
  // White rays on branching plants beside the red spikes.
  for(let i=0;i<12;i++){
    const x=362+sin(i*2.399)*3,z=878+cos(i*2.399)*3,h=i?5.524+rand()*3.123:8.846
    const end:XYZ=[x,h,z]
    bar(stem,[362,0,878],end,.073,true)
    if(!i)frame('daisy',...end,6.265,-.691,1.027,.676,.81,1.275)
    for(let k=0;k<5;k++)for(const s of [0,PI]){
      const t=k*.124+.174
      leaf(0x619634,362+(x-362)*t,h*t,878+(z-878)*t,.876,1.97,k*1.57+s,1.26,'toothed')
    }
    p.seeded(87642+i,()=>{
      for(const dir of [0,Math.PI]){
        const node:XYZ=[362+(x-362)*.739,h*.739,878+(z-878)*.739]
        const yaw=i*.345+dir
        const b:XYZ=[node[0]+.882*sin(yaw),node[1]+.32,node[2]+.882*cos(yaw)]
        bar(0x669344,node,b,.035,true)
        for(let j=-1;j<=1;j++)leaf(j===0?0x79b436:0x5f972d,...b,j?.72:.977,j?1.176:1.59,yaw+.98*j,1.124+.31*j,'toothed')
      }
    })
    const {petal,stamens}=corolla(p,end,.39)
    for(let k=0;k<5;k++)petal(k%2?0xfffcf7:0xfffef0,.715+.083*sin(9*k+i*.78),.485+.061*sin(8*k+i*.412),
      .106*sin(k+i*.647)+k*tau/5+i*.538,.091+.197*sin(k*4+i*.713),.026)
    part('bud',0xecad25,...end,.259,.191,.258)
    stamens(31,.24,.241,0xc9791c,0xffc32c)
  }
}


// Three successive Habitat Garden details. Each spike carries a short
// group of open flowers, with spent flowers and buds along the same stem.
export function habitatFlowers(parts:Parts){
  const {bar,leaf,part,frame,rand}=parts
  const {sin,cos}=Math
  const palette=[0x47703a,0x67944c,0x395d38,0x497931]
  function tube(base:XYZ,angle:number,lean:number,r:number,purple=false){
    const d=sin(lean)*r*.851
    const tip:XYZ=[base[0]+sin(angle)*d,base[1]+cos(lean)*r*.85,base[2]+cos(angle)*d]
    bar(purple?0xbda2f6:0xfffbdc,base,tip,r*.19)
    const {petal,pos}=corolla(parts,tip,lean,angle)
    for(let k=0;k<5;k++){
      const c=purple?k===0?0xc3acff:0xa792ea:0xfffbf1
      petal(c,r*(k===0?1.11:.823),r*(k===0?.991:.769),tau*k/5+.092*sin(4.77*k),-.169+.115*cos(k),.058*k*r)
    }
    part('bud',purple?0xf1eed4:0xdca641,...pos(0,.087*r,0),r*.218,r*.131,r*.217)
    part('petal',purple?0x6c4c87:0x997340,...pos(0,.209*r,0),r*.106,r*.05,r*.118)
  }
  parts.seeded(1746,()=>{
    for(let i=0;i<12;i++){
      const a=2.392*i,r=i?2.2+rand()*3.64:0
      const x=366+r*sin(a),z=779+r*cos(a),h=i?4.29+rand()*4:8.59
      bar(0x638641,[366,0,779],[x,h,z],.072,true)
      for(let j=2;j<=7;j++){
        const t=j/8
        const u=366+r*sin(a)*t,v=779+r*cos(a)*t,dir=a+j*2.86
        const petiole:XYZ=[u+.55*sin(dir),h*t+.16,v+.55*cos(dir)]
        bar(0x678843,[u,h*t,v],petiole,.04)
        leaf(palette[j%4],...petiole,1.396,2.446,dir,1.037+.279*sin(j*2.1),'pentas')
      }
      const arc=(t:number):XYZ=>[x+1.054*(1-cos(t*2.585)),h+.793*sin(t*2.585),z+.61*t]
      const top:XYZ=[x,h-.458,z]
      for(const yaw of [a-.98,a+1.475]){
        const q:XYZ=[x+.617*sin(yaw),h-.116,z+.617*cos(yaw)]
        bar(0x759654,top,q,.045,true)
        leaf(0x598644,...q,1.277,2.151,yaw,1.251,'pentas')
      }
      for(let j=0;j<19;j++){
        const t=j/19,p=arc(t)
        bar(0x949450,p,arc((j+1)/19),.035)
        const d=.076*(1-.67*t)
        part('bud',j<4?0x876845:0x749542,p[0],p[1]+.038,p[2],d,d*1.147,d)
        if(j>=5&&j<=10)tube(p,.233+.52*cos(j),.698+.325*sin(5.354*j),.117-.024*t)
        else if(j<17&&j>10)part('petal',0xb8cc81,p[0],p[1]+.077,p[2]-.036,d,d,d)
      }
      if(i===0)frame('white-spire',...arc(.394),4.167,.599,1.019,.511)
    }
  })
  parts.seeded(1752,()=>{
    for(let i=0;i<13;i++){
      const a=2.399*i,r=i?3.34+rand()*5.14:0,h=i?6.64+rand()*5.81:13.37
      const x=358+r*sin(a),z=797+r*cos(a),base:XYZ=[x,h,z]
      bar(0x537238,[358,0,797],base,.14,true)
      for(let j=2;j<=9;j++){
        const t=j/9
        for(const s of [0,PI]){
          const theta=a+1.501*j+s
          const p:XYZ=[358+r*sin(a)*t,h*t,797+r*cos(a)*t]
          const q:XYZ=[p[0]+.826*sin(theta),p[1]+.341,p[2]+.826*cos(theta)]
          bar(0x739640,p,q,.071,true)
          leaf(palette[(j+i)%4],...q,1.633,4.435,theta,1.742-t*.838,'toothed')
        }
      }
      const len=7.218+rand()*3.16
      const arc=(t:number):XYZ=>[x+len*t*.309*cos(a)+.203*sin(4*t),h+len*t,z+.249*len*t*sin(a)]
      for(let j=0;j<31;j++){
        const t=j/31,p=arc(t)
        bar(0x648331,p,arc((j+1)/31),.091-.049*t)
        const d=2.411*j
        part('petal',j<15?0x456c26:0x7e9b3c,p[0]+.072*sin(d),p[1],p[2]+.072*cos(d),.044,.159,.051,d,.153)
        if(j===14||j===15||j===17&&i%3===0)tube(p,j===15?.838:-.547,1.111+(j-15)*.168,.299,true)
      }
      if(!i)frame('porterweed',...arc(.371),8.254,-.194,.497,.481)
    }
  })
  parts.seeded(1635,()=>{
    for(let i=0;i<6;i++){
      const a=i*2.391,r=i?3.26+rand()*2.69:0,x=424+r*cos(a),z=562+r*sin(a),h=i?9+rand()*4:13.42
      bar(0x6f763b,[424,0,562],[x,h,z],.098,true)
      for(let k=2;k<11;k++){
        const t=k/10,b=a+2.441*k
        const p:XYZ=[424+r*cos(a)*t,h*t,562+r*sin(a)*t]
        const q:XYZ=[p[0]+1.193*sin(b),p[1]+.472,p[2]+1.193*cos(b)]
        bar(0x816245,p,q,.044,true)
        leaf(palette[k%4],...q,2.362,4.865,b,1.363,'wax')
      }
      for(const angle of [-.13,1.511,3.634,5.211]){
        const p:XYZ=[x+.51*sin(angle),h-.026,z+.57*cos(angle)]
        bar(0x698246,[x,h-.421,z],p,.048,true)
        leaf(0x427447,...p,1.927,3.29,angle,1.423+.143*cos(angle),'wax')
      }
      const point=(t:number):XYZ=>[x+.39*sin(t*1.57),h+2.015*t-.08*t*t,z+.928*t]
      for(let k=0;k<21;k++){
        const t=k/21,b=k*2.4,p=point(t)
        bar(0xcb9c8d,p,point((k+1)/21),.043-.023*t)
        const q:XYZ=[p[0]+.319*sin(b),p[1]+.09,p[2]+.319*cos(b)]
        bar(0xd7a69c,p,q,.023,true)
        if(k>14||k%4===1)part('bud',0xf5afc9,...q,.067,.132,.079,b,.84)
        else{
          const {petal,stamens}=corolla(parts,q,.978+.077*cos(b))
          for(let l=0;l<4;l++)petal(l%2?0xffeff4:0xffced8,.182,.117,b+PI*l*.5,-.214,0)
          stamens(4,.068,.151,0xfed6d1,0xfff2dc)
        }
      }
      if(!i)frame('rouge',...point(.433),5.619,.514,1.121)
    }
  })
}

// The peripheral flowers tilt out from the dome. Keep the five pointed
// pentas lobes distinct from the curved, uneven lobes of the lantana.
export function floretHead(p:Parts,node:XYZ,angle:number,d:number,r:number,red:boolean,fork:boolean,color:number){
  const lean=(red?.313:.245)+d*(red?.839:.731)+.14*sin(angle*3)
  const {pos,petal}=corolla(p,node,lean,angle)
  for(let k=0;k<5;k++){
    const pigment=red?(sin(angle*3.64+k)>.237?0xd50845:0xeb0743):
      fork?color:k===1?0xf6b7dd:sin(2*angle+k)>.451?0xffe3f2:0xef9ac9
    const phi=angle+k*tau/5
    const tilt=-.157+(p.rand()-.5)*.463
    const cup=red||fork?0:.46
    petal(pigment,r*(1+.116*cos(k+angle)),red?r*.727:r*.907,phi,tilt-cup,.005*k,red?'star':'spoon')
  }
  p.part('bud',red?0xad0f37:0xe59b34,...pos(0,.064*r,0),r*.224,r*.094,r*.224,angle,lean)
  if(!red){
    p.part('petal',0xfdd474,...pos(0,.132*r,0),r*.153,r*.041,r*.162,angle,lean)
    if(!fork)p.seeded(365,()=>{
      p.part('bud',0xf1a21c,...pos(0,.128*r,0),r*.24,r*.187,r*.237,angle,lean)
      p.part('petal',0x663827,...pos(0,.276*r,0),r*.136,r*.041,r*.128,angle,lean)
    })
  }
  if(red)p.seeded(11472,()=>{
    for(let k=0;k<4;k++){
      const a=angle+k*1.57
      const q=pos(.06*cos(a),.054+.035*cos(a),.06*sin(a))
      p.bar(0xee6393,node,q,.011,true)
      p.part('petal',0xff94bb,...q,.017,.027,.018)
    }
  })
}

// Vanda seen from the path behind the pool. The raceme faces out from
// the mesh, with side flowers in profile and a stack of smaller buds.
export function orchidSpray(p:Parts,x:number,z:number,spotted:boolean){
  const angle=new T.Euler(0,0,0,'YXZ')
  const {part,bar}=p
  let from:XYZ=[x,19,z]
  const flowers=[
    [-1.19,23.133,-2.626,-.917,.17,.778],[1.037,24.61,-2.946,.653,-.436,.733],
    [-.394,24.243,-4.457,.063,-.114,.949],[1.959,25.584,-3.736,-.832,.133,.889],
    [-2.218,25.674,-3.511,.887,.313,.857],[-.158,26.917,-4.477,.314,-.317,1.013],
    [-.968,28.291,-2.914,.338,-.195,.853]
  ]
  for(let j=0;j<flowers.length;j++){
    const [dx,h,dz,yaw,slope,r]=flowers[j]
    // The picture looks outward through the enclosure, with a roof
    // member crossing the branches behind the raceme. The hanging roots
    // and the entire flower spike are on the inside of the mesh.
    const base:XYZ=[x-.19*cos(1.7*j),h-.823,z+1.073+.143*j]
    const pivot:XYZ=[x-dx,h,z-dz]
    bar(0x718731,from,base,.097-.006*j);from=base
    const axis=new T.Quaternion().setFromEuler(angle.set(slope-.143,PI+yaw+.124*sin(x),.148*cos(j*2.35)))
    const at=(a:number,b:number,c:number):XYZ=>{
      const v=new T.Vector3(a*r,b*r,c*r).applyQuaternion(axis)
      return [v.x+pivot[0],v.y+pivot[1],v.z+pivot[2]]
    }
    const end=at(0,-.067,.374)
    bar(0x859346,base,end,.07,true)
    bar(0xbec660,end,pivot,.101)
    const turn=(lean:number,spin:number,roll:number)=>{
      const q=new T.Quaternion().setFromEuler(angle.set(lean,spin,roll))
      return angle.setFromQuaternion(q.premultiply(axis),'YXZ')
    }
    for(let k=0;k<5;k++){
      const a=k*tau/5+.091*sin(j*3.14+k*2.366),odd=k%2===1
      if(spotted){
        const rot=turn(.073*cos(a)+.039*sin(j),.141*sin(a),-a)
        part('orchid',0xffffff,...at(0,0,odd?-.203:-.036),
          r*(odd?1.024:.919),r*(k===0?1.052:.927+.119*cos(7.7*j+k)),r,rot.y,rot.x,rot.z)
      }else{
        const rot=turn(.112,0,-a)
        part('bud',0xffefeb,...at(.787*sin(a),.787*cos(a),-.081),.817*r,.998*r,.31*r,rot.y,rot.x,rot.z)
      }
    }
    // Small rolled throat and folded burgundy lip below the yellow column.
    const lip=spotted?0x92203d:0xbe2159
    for(const side of [-1,1]){
      const rot=turn(.583,PI+side*.373,-side*.518)
      part('spoon',lip,...at(0,-.081,-.341),.348*r,.516*r,.565*r,rot.y,rot.x,rot.z)
      part('bud',spotted?0xfaad1d:0xffdbc1,...at(.121*side,.021,-.367),.139*r,.199*r,.273*r)
    }
    const c=turn(.71,PI,.069)
    part('saucer',spotted?0x7c1528:lip,...at(0,-.227,-.434),.529*r,.308*r,.701*r,c.y,c.x,c.z)
    part('bud',0xffc353,...at(0,.078,-.524),.184*r,.204*r,.237*r)
    part('bud',0xffefbd,...at(0,.126,-.711),.083*r,.077*r,.078*r)
    part('bud',0x9c4025,...at(0,-.073,-.724),.083*r,.043*r,.031*r)
    if(x===722&&j===5)p.seeded(722,()=>{
      for(let i=0;i<4;i++){
        const from:XYZ=[x,19.31,z]
        const bud:XYZ=[x+(i%2-.5)*1.711,22.637-.138*i,z+2.733+.215*i]
        bar(0x647d2d,from,bud,.176,true)
        p.leaf(i%2?0x435313:0x56651d,...bud,.977,5.179,i%2?-1.136:1.654,1.302+i*.097,'lance')
      }
    })
    if(x===722&&j===5)p.frame('moon-orchid',x,25.896,z+3.827,8.865,.211,-.398,.311,1.009,1.231)
  }
}
