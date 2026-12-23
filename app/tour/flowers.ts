import * as T from 'three'
import type {Parts,XYZ} from './batch'

const {sin,cos,PI}=Math,tau=PI*2
const stem=0x5b7434
// Angle a whole corolla toward the path. Individual petals can then
// overlap and curl at the rim without detaching from their receptacle.
function corolla(p:Parts,center:XYZ,lean:number){
  const transform=new T.Euler(0,0,0,'YXZ')
  const axis=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),lean)
  const pos=(x:number,y:number,z:number):XYZ=>{
    const point=new T.Vector3(x,y,z).applyQuaternion(axis)
    return [center[0]+point.x,center[1]+point.y,center[2]+point.z]
  }
  function petal(c:number,r:number,w:number,a:number,tilt:number,h:number){
    const q=new T.Quaternion().setFromEuler(transform.set(tilt,a,.087*sin(4.7*a)))
    transform.setFromQuaternion(q.premultiply(axis),'YXZ')
    p.part('spoon',c,...pos(0,h,0),w,.528*r,r,transform.y,transform.x,transform.z)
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
          fork[2]+(v-fork[2])*t,purple?1.825:1.241,purple?3.62:2.768,dir,1.19+rand()*.417,'herb')
      }
    }
    if(!i&&(purple||x===594))frame(purple?'princess':'camellia',...node,purple?6.97:7.714,purple?-.113:.563,purple?.774:.434,purple?.762:.54)
    if(purple){
      const {petal,pos}=corolla(p,node,.784+.101*sin(a))
      for(let k=0;k<5;k++)petal(k%2?0xc032e1:0xad21d0,1.843,1.842,a+k*tau/5,-.142,.017*k)
      // Ten curved anthers alternate in length and bend to one side.
      for(let j=0;j<10;j++){
        const b=tau*j/10,h=j%2?.578:.767
        const p0=pos(sin(b)*.112,.021,cos(b)*.108)
        const k=pos(.171+.466*sin(b),h*.413,.374*cos(b))
        bar(0xe590dd,p0,k,.026,true)
        let prev=k
        for(let n=1;n<=6;n++){
          const t=n/6
          const q=pos(.171+.466*sin(b)-.421*t*t,h*(.413+.728*sin(1.86*t)),.374*cos(b)+.105*t)
          bar(n<3?0xf8b1d6:0xea78ac,prev,q,n===3?.034:.024,true)
          prev=q
        }
      }
      for(const side of [-1,1]){
        const bud:XYZ=[u+1.677*side,h+.396,v-1.32]
        bar(0xa17562,[u,h-1,v],bud,.053)
        part('bud',0x91446f,...bud,.23,.579,.236,a,-.617)
        for(let k=0;k<3;k++)leaf(0x708551,bud[0],bud[1]-.371,bud[2],.207,.56,k*tau/3,.679)
      }
    }else{
      const {petal,stamens}=corolla(p,node,.716+.519*sin(a))
      for(let k=0;k<12;k++)petal([0xd73f75,0xf380a8,0xe35289,0xed6f99][k%4],
        (k<6?1.451:1.01)+rand()*.167,1.259,k*2.4,-.221-k*.031,k*.024)
      stamens(21,.239,.72,0xffdca7,0xf3bf39)
    }
  }
}

export function lowFlowers(p:Parts){
  const {part,bar,leaf,frame,rand}=p
  // Upright narrow shoots with opposite pairs of short rosemary leaves.
  for(let i=0;i<39;i++){
    const a=i*2.399,d=4.56*Math.sqrt(i/39)
    const x=365+d*sin(a),z=1116+d*cos(a),h=4.83+rand()*6.18
    const at=(t:number):XYZ=>[x+.623*t*sin(a),h*t,z+.72*t*cos(a)]
    bar(0x907346,at(0),at(1),.069,true)
    for(let j=0;j<29;j++)for(const s of [0,PI]){
      const t=.119+.0314*j
      leaf([0x699644,0x4f7031,0x7e9855,0x4f883a][j%4],...at(t),.165,1.358-.314*t,a+s+j*1.617,.939-.512*t,'lance')
    }
  }
  frame('rosemary',365,6.345,1116,17.926,.674,1.056)
  // Three violet petals, yellow anthers and a folded linear bract
  // above the rake of blades beside the brown irrigation line.
  for(let i=0;i<7;i++){
    const a=i*2.414,x=666+sin(a)*1.56,z=914+cos(a)*2.23,h=i?4+rand()*2.19:6.689
    const node:XYZ=[x,h,z]
    bar(stem,[x,0,z],node,.094)
    if(!i)frame('purple-stars',...node,4.71,.713,.803)
    for(let k=0;k<5;k++)leaf(0x577935,x,0,z,.413,4.3+rand()*2.31,k*2.4+a,.174+rand()*.449)
    leaf(0x537837,x,h-.47,z,.644,2.738,a,1.115)
    const {petal,stamens}=corolla(p,node,.423)
    for(let k=0;k<3;k++)petal(k%2?0xb087eb:0x9870d6,.837,1.031,a+tau*k/3,-.213,.01*k)
    stamens(6,.27,.49,0x9774d1,0xedb329)
  }
  // White rays on branching plants beside the red spikes.
  for(let i=0;i<12;i++){
    const x=362+sin(i*2.399)*3,z=878+cos(i*2.399)*3,h=i?3.55+rand()*2.951:7.487
    const end:XYZ=[x,h,z]
    bar(stem,[362,0,878],end,.073,true)
    if(!i)frame('daisy',...end,4.725,.715,.844)
    for(let k=0;k<5;k++)for(const s of [0,PI]){
      const t=k*.124+.174
      leaf(0x619634,362+(x-362)*t,h*t,878+(z-878)*t,1.036,1.89,k*1.57+s,1.23,'herb')
    }
    const {petal,stamens}=corolla(p,end,.39)
    for(let k=0;k<5;k++)petal(0xfffdf8,.715,.539,k*tau/5,.136,.026)
    part('bud',0xecad25,...end,.259,.191,.258)
    stamens(21,.211,.252,0xfac42a,0xffcb30)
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
    const {petal}=corolla(parts,tip,lean)
    for(let k=0;k<5;k++){
      const c=purple?k===0?0xc3acff:0xa792ea:0xfffbf1
      petal(c,r*(k===0?1.157:.876),r*.893,tau*k/5,-.164,.008*k)
    }
    part('petal',purple?0xf1eed4:0xcdb64c,...tip,r*.227,r*.226,r*.226)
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
        leaf(palette[j%4],...petiole,1.156,2.23,dir,1.453,'herb')
      }
      const arc=(t:number):XYZ=>[x+.997*(1-cos(t*2.656)),h+.866*sin(t*2.656),z+.572*t]
      for(let j=0;j<19;j++){
        const t=j/19,p=arc(t)
        bar(0x949450,p,arc((j+1)/19),.035)
        part('petal',j<4?0x876845:0x789947,...p,.083,.074,.117)
        if(j>=4&&j<=12)tube(p,.141+.1*cos(j),.823+.25*sin(5.354*j),.123)
      }
      if(i===0)frame('white-spire',...arc(.448),3.126,.016,.501)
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
          leaf(palette[(j+i)%4],...q,1.446,3.921,theta,1.871-t*.845,'strawberry')
        }
      }
      const len=7.218+rand()*3.16
      const arc=(t:number):XYZ=>[x+len*t*.309*cos(a)+.203*sin(4*t),h+len*t,z+.249*len*t*sin(a)]
      for(let j=0;j<31;j++){
        const t=j/31,p=arc(t)
        bar(0x648331,p,arc((j+1)/31),.133-.056*t)
        const d=2.411*j
        part('petal',j<15?0x4a7128:0x8ca543,p[0]+.087*sin(d),p[1],p[2]+.087*cos(d),.058,.164,.056,d)
        if(j===14||j===15||j===17&&i%3===0)tube(p,j===15?.823:-.788,1.172+(j-15)*.169,.303,true)
      }
      if(!i)frame('porterweed',...arc(.437),6.68,-.46,.296,.682)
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
        leaf(palette[k%4],...q,2.362,4.865,b,1.671,'leaf')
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
      if(!i)frame('rouge',...point(.579),5.554,.153,.725)
    }
  })
}
