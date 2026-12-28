import {planting} from './planting'
import {winter} from './winter'
import {stoneBases} from './stone'
import {grade} from './grounds'
import {front} from '../model'
import type {Parts,XYZ} from './batch'

// Front walk 0:02–2:05, then the reverse view in garden loop 19:41–20:02.
export function frontBorder(parts:Parts){
  const {part,bar,beam,frame}=parts
  parts.seeded(728,()=>stoneBases(parts))
  const bronze=0x434344,red=0xbd2c36,white=0xf3edde,pi=Math.PI
  parts.seeded(2312,()=>winter(parts))
  const border=[[587,958],[585,966],[580,974],[602,966],[624,967],[646,968],[668,968],[690,969],[712,967],[734,962],[752,956],[763,943]]
  for(let i=0;i<border.length;i++){
    const [x,z]=border[i]
    for(let j=0;j<8;j++)bar(j%2?red:white,[x,j*.9,z],[x,.9+j*.9,z],.43)
    const hook=(a:number):XYZ=>[x+1.5-1.5*Math.cos(a),7.2+1.5*Math.sin(a),z]
    for(let j=0;j<12;j++)bar(j%4<2?white:red,hook(j*pi/12),hook((j+1)*pi/12),.45)
    if(!i)continue
    const [a,b]=border[i-1]
    beam(0x4a433b,[a,.24,b-1],[x,.24,z-1],.25,.55)
    bar(white,[a,2.6,b],[(x+a)/2,1.26,(z+b)/2],.097)
    bar(white,[(x+a)/2,1.26,(z+b)/2],[x,2.6,z],.097)
  }
  // The coontie overhangs a shallow, weathered pedestal bath. There is
  // a second raised ring and a seam in the central dry insert.
  part('pot',0x928d82,695,4.74,924,1.84,9.47,1.84)
  part('basin',0x8e827b,695,9.976,924,6.34,2.611,6.34)
  part('water',0x7a7362,695,10.41,924,5.46,.235,5.46)
  part('rim',0x807371,695,10.784,924,1.822,1.822,2.14,0,pi/2)
  part('disc',0x685543,695,10.566,924,1.79,.316,1.79)
  part('insert',0x958579,695,10.721,924,1.647,.071,1.647)
  bar(0x443631,[693.555,10.756,923.245],[696.368,10.756,924.831],.043)
  bar(0x4f4239,[694.871,10.754,923.993],[695.061,10.758,923.621],.028)
  parts.seeded(695924,()=>{
    bar(0x6e6056,[693.578,10.76,923.102],[696.395,10.76,924.657],.023)
    bar(0x736255,[695.061,10.758,923.621],[695.482,10.758,923.294],.018)
    bar(0x6e6056,[695.482,10.758,923.294],[695.789,10.758,923.396],.014)
  })
  // A curled brown leaf touches the rim just above the waterline.
  part('leaf',0xc29667,695.941,10.565,927.474,.723,1.641,.183,-.018,1.537,.021)
  bar(0x7e4b26,[695.938,10.614,927.321],[695.871,10.63,929.093],.021)
  // One frond arches above the near rim, as in the overhead close-up.
  parts.seeded(5811,()=>{
    const stem:XYZ[]=[[685,0,932],[686.3,6.458,931.465],[687.64,10.72,930.27],[689.4,12.03,928.91],
      [690.61,12.19,928.27],[691.96,12.331,927.79],[693.357,12.297,927.46]]
    for(let i=1;i<stem.length;i++){
      const a=stem[i-1],b=stem[i]
      bar(0x808440,a,b,.102-.012*i,true)
      for(const side of [-1,1])for(let k=0;k<2;k++){
        if(i===1)continue
        const t=.31+k*.524+side*.039
        const u=a[0]+t*(b[0]-a[0]),v=a[2]+t*(b[2]-a[2])
        const h=a[1]+t*(b[1]-a[1]),len=(i<5?3.19:2.63)-(i===6?.63:0)-.37*k
        part('pinna',k?0x61883b:0x426321,u,h,v,len*.139,len,len*.362,side===1?2.895:1.064,
          (i<4?.596:1.121)+.074*k,side*.097)
      }
    }
  })
  frame('bowl',695,10.873,924,17.78,.117,1.201,.531,1.049)
  // Long black neck, layered metal wing feathers, pointed bill.
  for(const x of [731,733])bar(bronze,[x,0,935],[x,11,935],.24)
  part('iron',0xffffff,732,0,935,1,1,1,.083)
  frame('heron',734.33,13.811,935,33.891,.118,.216,.524,.844,1.203)
  parts.seeded(131950,()=>{
    // A loose veil of red flowers stands on the wire grid behind
    // the neck. The narrow blue leaves just reach the wing tips.
    const {rand,leaf,ball}=parts
    for(let j=0;j<9;j++){
      const x=718+j*4.76
      bar(0x625d58,[x,.23,918.336],[x,35.8,918.336],.056)
    }
    for(let j=0;j<8;j++)bar(0x6c665d,[718,2.41+j*4.719,918.318],[756,2.41+j*4.719,918.318],.047)
    for(let j=0;j<28;j++){
      const x=719+rand()*37,z=916+rand()*6,h=19+rand()*20
      const dx=(rand()-.5)*12
      let base:XYZ=[x,.32,z]
      for(let k=1;k<=14;k++){
        const t=k/14,a=j*2.417+k*2.694
        const node:XYZ=[x+t*dx+.53*Math.cos(a*.36),h*t,z+1.671*Math.sin(t*5+j)]
        bar(j%4===1?0x795738:0x6d7137,base,node,.079-t*.045,true)
        for(const q of [-1,1]){
          const len=1.657+rand()*2.213
          leaf([0x95aa38,0x667a3a,0x748a3a,0x3f5623][(k+j)%4],...node,
            len*.498,len,a+q*1.641,.801+rand()*1.726,'toothed')
        }
        if(k>=11&&rand()>.69){
          const site:XYZ=[node[0]+1.933*Math.sin(a),node[1]+.62,node[2]+1.963*Math.cos(a)]
          bar(0x6c5c32,node,site,.051,true)
          for(let i=0;i<7;i++){
            const angle=i*2.367
            ball(i%2===0?0xcd1039:0xeb2654,site[0]+.59*Math.cos(angle),site[1]+.561*Math.sin(angle),site[2]+.129*i,
              .473,.44,.424)
          }
        }
        base=node
      }
    }
  })
}

export function kitchenBeds(parts:Parts){
  const {part,bar,leaf,rand}=parts
  const rail=0x32332e,pi=Math.PI
  planting(parts)
  parts.seeded(1071,()=>propagationTray(parts))
  parts.seeded(3461072,()=>{
    rollingPlanter(parts,front.trough,false)
    rollingPlanter(parts,front.coveredTrough,true)
    terraceVine(parts)
  })
  parts.seeded(3201004,()=>patioBench(parts))
  parts.seeded(3751020,()=>patioMargin(parts))
  // Four deep tiers and a capped center on the cream planter, seven
  // short tiers on the red one. Offset successive rings by half a pocket.
  for(const tower of [front.towers.red,front.towers.pale]){
    const [x,z]=tower,red=tower===front.towers.red
    const c=red?0xd0555b:0xd8ccb7
    const size=front.towerRadius/6.81,r=size*2.31,tier=red?3.05:4.68,levels=red?7:4
    part('pole',rail,x,.55,z,5.7*size,1.07,5.7*size)
    if(!red){
      const y=1.05+levels*tier
      part('pole',0xd7cbb8,x,y+.551,z,2.949,1.041,2.949)
      part('pole',0xe8d9ba,x,y+1.066,z,3.11,.321,3.11)
      part('pole',0xcfc4ae,x,y+1.251,z,2.592,.08,2.592)
    }
    for(let n=0;n<levels;n++){
      const y=1.05+n*tier,lip=y+tier,top=n===levels-1
      part('pot',c,x,y+tier*.5,z,4.6*size,tier+.133,4.6*size)
      if(top&&red)part('soil',0x37291f,x,lip-.22,z,4.221*size,.153,4.221*size)
      for(let j=0;j<6;j++){
        const a=j*pi/3+(n%2)*pi/6,u=x+size*4.38*Math.sin(a),v=z+size*4.38*Math.cos(a)
        part('pot',c,u,y+tier*.5,v,r,tier,r)
        part('disc',c,u,lip,v,2.43*size,.137,2.43*size)
        part('soil',0x35271c,u,lip+.091,v,2.198*size,.1,2.198*size)
        parts.seeded(x*1021+n*17+j,()=>{
          if(top&&red){
            for(let i=0;i<9;i++){
              const len=1.973+2.04*rand()
              leaf([0x92b143,0xbbc554,0xd3dc76,0x97ad44][i%4],u,lip+.111,v,
                .767+rand()*.559,len,a+i*2.4,.245+.68*rand(),'toothed')
            }
          }
          for(let i=0;i<24;i++){
            const az=i*2.399,r=Math.sqrt(rand())*2.027*size
            part('round',i%6===0?0xb6b0a7:i%2?0x76462e:0x433329,
              u+r*Math.sin(az),lip+.152,v+r*Math.cos(az),.05+.061*rand(),.053,.083,az)
          }
        })
        if(top&&red||n<2&&rand()>(red?.43:.61))continue
        for(let k=0;k<3;k++){
          const yaw=a+(k-1)*1.17,h=top?3.26:1.94
          const tip:XYZ=[u+Math.sin(yaw)*2.49,lip+.167+rand()*h,v+Math.cos(yaw)*2.49]
          bar(0x607939,[u,lip+.12,v],tip,.053,true)
          if(!k&&(n+j)%3===0)parts.seeded(x*101+n*31+j,()=>{
            // Thin, jointed runners fall between the offset tiers.
            const start:XYZ=[u,lip+.16,v],dx=Math.sin(a),dz=Math.cos(a)
            let last=start
            for(let s=1;s<=9;s++){
              const t=s/9,r=3.127*(1-(1-t)**5)
              const end:XYZ=[u+r*dx+1.131*t*t*dz,lip+.16+1.19*Math.sin(4.1*t)-(n===0?2.36:5.34)*t*t,v+r*dz-.935*t*t*dx]
              bar(0x956035,last,end,.044-.021*t,true)
              if(s===8)for(const q of [-1,0,1])
                leaf(q?0x659431:0x92ba47,...end,1.225,1.771,a+q*1.08,1.08+.29*q,'strawberry')
              last=end
            }
          })
          const lean=red?.214*Math.sin(n*1.687+j*2.26+k*2.661):0
          for(let l=-1;l<=1;l++)leaf((red?[0x73a830,0x92c441,0xc4d355]:[0x305922,0x365b2a,0x627f31])[l+1],
            ...tip,l?1.123:1.411,l?1.857:2.126,yaw+1.137*l,1.02+rand()*1.18+lean,'strawberry')
          if(red&&k===0&&(j===0&&n===4||j===1&&n===2||j===5&&n===3))parts.seeded(513*j+n,()=>{
            const yaw=a+(n===2?.265:-.34),dx=Math.sin(yaw),dz=Math.cos(yaw)
            let last:XYZ=[u,lip+.179,v]
            for(let i=0;i<12;i++){
              const t=(i+1)/12,d=4.076*Math.sin(t*1.94)
              const next:XYZ=[u+d*dx+t*t*.68,lip+.179+1.342*Math.sin(t*3.14)-t*t*5.246,v+d*dz+.421*t]
              bar(0x737533,last,next,.048,true)
              if(i===3||i===8||i===11)for(let s=-1;s<=1;s++)
                leaf([0x9db839,0xacc742,0xc4ce68][1+s],...next,1.227,1.884,
                  yaw+s*1.298,1.441+.651*t+.353*rand(),'strawberry')
              last=next
            }
          })
        }
      }
    }
  }
}

// The open planter at 4:52 has a black perforated floor and casters.
// At the other edge of the brick pad a dark cover fits around live stems.
function rollingPlanter(p:Parts,rect:number[],covered:boolean){
  const {part,bar,box,leaf,rand}=p
  const [x,z,w,d]=rect,a=w/2,b=d/2,clay=0xc26b46
  p.local(x+a,z+b,covered?0:front.troughTurn,()=>{
    box(0x59382a,0,1.244,0,w-.288,.356,d-.442)
    for(const s of [-1,1]){
      box(clay,s*(a-.198),3.06,0,.331,3.93,d-.18,0,0,-.078*s)
      box(0xdc855f,s*a,5.036,0,.46,.319,d+.358)
      box(clay,0,3.063,s*(b-.181),w-.21,3.935,.352,0,.079*s)
      box(0xd97d54,0,5.036,s*b,w+.331,.329,.497)
      for(const k of [-1,1]){
        const u=s*(a+.558),v=k*(b-1.971)
        box(0xcc7044,u,1.449,v,2.769,.883,1.069,0,0,-s*.39)
        part('disc',0x2d2a26,u+s*.849,.599,v,.61,.74,.61,0,0,Math.PI/2)
        part('disc',0x45423b,u+s*1.226,.599,v,.31,.09,.31,0,0,Math.PI/2)
      }
    }
    if(!covered){
      part('pole',0x242424,a-1.31,3.818,b-1.26,.47,3.56,.47)
      part('disc',0x8c8174,a-1.31,5.63,b-1.26,.523,.188,.523)
      part('disc',0x141416,a-1.31,5.744,b-1.26,.349,.132,.349)
      for(let v=-b+.6;v<b-.5;v+=.423)box(0x352e29,0,2.1,v,w-.752,.17,.181)
      for(let u=-a+.6;u<a-.5;u+=.473)box(0x50473e,u,2.132,0,.177,.144,d-.883)
      return
    }
    part('bag',0x282724,0,4.71,0,w+.42,1.33,d+.61)
    for(const i of [-1,1])bar(0x736855,[1.88,4.54,i*(b-1)],[2.15,29.35,i*(b-1)],.119)
    for(let i=0;i<13;i++){
      const u=rand()*4.2-2.1,v=(d-3)*(rand()-.5),high=13+rand()*14
      let last:XYZ=[u,5,v]
      for(let j=1;j<=13;j++){
        const a=j*2.4+i,t=j/13
        const q:XYZ=[u+t*4.77*Math.sin(i)+.396*Math.cos(a),5+high*t,v+t*6.85*Math.cos(i)]
        bar(0x796c40,last,q,.164-.107*t,true)
        const tip:XYZ=[q[0]+3.674*Math.sin(a),q[1]+1.283,q[2]+3.674*Math.cos(a)]
        bar(0x6c8240,q,tip,.059,true)
        if(j>2)for(let k=-1;k<2;k++)leaf([0x456726,0x64832b,0x89ab36][k+1],...tip,
          .911+rand()*.725,1.867+rand()*1.063,a+k*1.473,1.181+rand()*.756,'toothed')
        last=q
      }
    }
    part('pot',0x75746a,-1.16,1.349,b+2.94,1.64,2.73,1.64)
    part('soil',0x493624,-1.16,2.571,b+2.94,1.467,.176,1.467)
    for(let i=0;i<9;i++)leaf(0x649134,-1.16,2.611,b+2.94,.721,2.71,i*2.4,.581+rand(),'herb')
    part('boulder',0xb19b70,-4.76,1.57,b+2.2,2.12,2.937,1.02,.213,.338)
  })
}

// The pointed support seen over the dark fronds when the camera turns
// from the bin toward the lawn is separate from the broad umbrella frames.
function terraceVine({bar,part,leaf,rand}:Parts){
  const [x,z,r,h]=front.obelisk
  const point=(a:number,t:number):XYZ=>{
    const radius=r*(1-Math.max(0,(t-.639)/.361)**2)
    return [x+radius*Math.sin(a),t*h,z+radius*Math.cos(a)]
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    for(let j=0;j<16;j++)bar(0x272425,point(a,j/16),point(a,(j+1)/16),.168)
  }
  for(const k of [.28,.642,.831])for(let i=0;i<28;i++)
    bar(0x302d2e,point(i*Math.PI/14,k),point((i+1)*Math.PI/14,k),.123)
  part('bud',0x34302f,x,h+.23,z,.572,.753,.572)
  for(let j=0;j<22;j++){
    const a=j*2.399
    let last=point(a,0)
    for(let i=1;i<=22;i++){
      const t=i/22,b=a+2.16*t+.132*Math.sin(i+j),tip=point(b,t)
      tip[0]+=.74*Math.sin(i*.62+j)
      bar(j%3?0x4a5629:0x73503c,last,tip,.081-.046*t,true)
      if(t>.53&&rand()<t)for(let s=0;s<2;s++)leaf([0x93aa3e,0x729539,0x536e32][i%3],...tip,
        1.047,1.814+rand(),b+s*2.724,.958+rand()*1.442,'heartleaf')
      last=tip
    }
  }
}

function propagationTray(parts:Parts){
  const {part,bar,box,leaf,rand,ball}=parts
  const rail=0x32332e,white=0xe8e4d9,pi=Math.PI
  const a=319,b=716,w=18,d=49,x=a+w/2,z=b+d/2
  function layer(c:number,y:number,h:number,inset:number,top=false){
    const r=4.75-inset
    part(top?'loam':'box',c,x,y,z,w-9.5,h,d-2*inset)
    part(top?'loam':'box',c,x,y,z,w-2*inset,h,d-9.5)
    for(const i of [-1,1])for(const k of [-1,1])
      part(top?'soil':'disc',c,x+i*(w/2-4.75),y,z+k*(d/2-4.75),r,h,r)
  }
  layer(0xaca99b,4,8,.47)
  for(let j=0;j<5;j++)layer(white,.74+j*1.55,1.06,0)
  layer(0xd4d3c4,8.02,.42,-.12)
  layer(0x493327,8.27,.16,.53,true)
  for(let j=0;j<125;j++)ball(j%2?0x36281e:0x805841,a+3+rand()*(w-6),8.33,b+3+rand()*(d-6),.24,.14,.29)
  // Flats with round seed cells, two short nursery labels and loose
  // starter pots at the far end. Specks of perlite sit in the soil.
  for(const s of [-1,1]){
    bar(rail,[x+s*w/2,8.34,b+4.75],[x+s*w/2,8.34,b+d-4.75],.157)
    for(let k=0;k<5;k++)for(const q of [14,32])part('bud',0x83827e,x+s*(w/2+.03),.942+k*1.55,b+q,.154,.19,.196)
  }
  // Every cell in a flat sits at the same height, including the
  // downstream row on the gently sloping garden floor.
  parts.level(grade(x,z),()=>parts.seeded(230716,()=>{
    for(let j=0;j<426;j++){
      const u=x+(rand()-.5)*(w-1.6),v=b+1.5+rand()*(d-3)
      if(Math.abs(u-x)>5&&(v<b+3.4||v>b+d-3.4))continue
      part('herb',[0x63412b,0xb1845c,0x563c2a,0x84603a,0x48352b][j%5],
        u,8.371+.17*rand(),v,.288+rand()*.704,.331+rand()*1.42,.177+rand()*.498,
        rand()*2*pi,1.419+.225*rand(),(rand()-.5)*.681)
    }
    function cell(u:number,v:number,loose=false){
      part('pot',loose?0x423f39:0x2f2c2e,u,9.741,v,1.57,2.49,1.57)
      part('disc',0x1f2023,u,10.908,v,1.483,.119,1.483)
      part('disc',0x30241e,u,10.97,v,1.322,.042,1.322)
      for(let k=0;k<54;k++){
        const a=k*2.4+rand(),r=Math.sqrt(rand())*1.27
        part('round',[0xede6d5,0x674c37,0x978872,0x41291d,0x322119,0xb69678][k%6],
          u+r*Math.cos(a),10.994+.061*rand(),v+r*Math.sin(a),.026+rand()*.11,.047+rand()*.071,.042+rand()*.128,a)
      }
      if(loose)part('disc',rail,u,8.577,v,1.089,.458,1.089)
    }
    for(let i=0;i<3;i++){
      const n=i===2?2:3,m=i===2?3:4,c=b+7.429+i*12.194
      box(0x232226,x,8.681,c,m*3.51,.39,n*3.51)
      box(0x414043,x,10.654,c,m*3.51,.232,n*3.51)
      for(let k=0;k<m-1;k++)for(let j=0;j<n-1;j++){
        part('disc',0x171617,x+(k-(m-2)/2)*3.51,10.779,c+(j-(n-2)/2)*3.51,.156,.032,.156)
      }
      for(let k=0;k<m;k++)for(let j=0;j<n;j++)cell(x+(k-(m-1)/2)*3.51,c+(j-(n-1)/2)*3.51)
      for(const s of [-1,1]){
        const u=x+s*(m-1)*1.72,v=c+s*(n-1)*1.644
        const yaw=.34*s+.07*i,flat=s>0||i===1
        part('brick',0xeeeae7,u,11.374,v,2.123,.998,.054,yaw,flat?-1.321:-.366)
        box(0xe8e7dd,u,11.084,v+.121,.433,.994,.083,yaw,-.327)
        if(flat)for(let n=0;n<11;n++){
          const d=(n-5)*.107
          box(0x757575,u+d*Math.cos(yaw),11.434,v-d*Math.sin(yaw),.03+rand()*.052,.023,.13+rand()*.16,yaw,.216)
        }
        if(i===1)leaf(0x956c45,u-5*s,11.132,v-1.737*s,1.001,2.146,2.788,1.468,'wax')
      }
    }
    cell(x+2.818,b+37.378,true);cell(x-1.718,b+38.52,true)
    for(let j=0;j<4;j++){
      const a=j*1.571,tip:XYZ=[x+Math.cos(a)*5,14+j*2,b+43+Math.sin(a)*4]
      bar(0x765737,[x,10,b+42],tip,.111,true)
      for(let n=0;n<8;n++)leaf([0x648336,0x427033,0x375128][n%3],tip[0],tip[1]-n*.613,tip[2],1.678,2.871,a+n*2.4,1.22,'leaf')
    }
  }))
  bar(0x61422d,[x,8,b+41],[x,28,b+41],.34)
  box(0x1e9b81,x,20,b+41,2.42,.74,.8)
}

// Behind the bin the side views pick out a low backless red bench,
// partly swallowed by the vine. Its width follows the brick courses.
function patioBench(p:Parts){
  const {box,part,leaf,bar,rand}=p
  const [a,b,w,d]=front.redBench,x=a+w/2,z=b+d/2
  p.level(grade(x,z),()=>{
    const red=0xb12531
    for(const side of [-1,1]){
      box(0x8d202a,x,6.48,z+side*(d*.5-.82),w-2,1.632,.631)
      box(red,x+side*(w*.5-1.71),6.317,z,.722,1.817,d-1.736)
      for(const k of [-1,1]){
        const u=x+side*(w*.5-1.71),v=z+k*(d*.5-1.199)
        box(red,u,3.531,v,1.131,7.12,1.21)
        part('disc',0x833a32,u,6.69,v+k*.67,.099,.064,.099,0,1.57)
      }
    }
    for(let j=0;j<4;j++){
      const h=7.618+.032*Math.sin(j*7.72)
      box(j%2===0?red:0xc9333c,x,h,b+d*(j+.5)/4,w,.749,d/4-.071)
    }
  })
  // Let the mass behind the bench show through the thin runners. The
  // trail to the right stays clear of leaves, legs and hanging stems.
  for(let i=0;i<11;i++){
    const u=298+4.197*i,v=b-8.127+2.6*rand(),h=25.192+rand()*9.83
    const top:XYZ=[u+3.42*rand(),h,v+.367]
    bar(0x5d4930,[u,0,v],top,.249,true)
    for(let j=0;j<6;j++){
      const a=j*2.4,d=4+rand()*5
      const q:XYZ=[top[0]+d*Math.sin(a),h+4*rand(),top[2]+d*Math.cos(a)]
      bar(0x66593a,top,q,.128,true)
      const drop=10.36+rand()*16.2
      let prev=q
      for(let k=0;k<11;k++){
        const t=k/10,az=a+k*2.4
        const next:XYZ=[q[0]+.51*Math.sin(az),q[1]-drop*t,q[2]+.48*Math.cos(az)]
        bar(0x545c26,prev,next,.051,true)
        for(let l=0;l<4;l++)leaf([0x25452b,0x416b23,0x476422,0x688639][(j+k+l)%4],...next,
          1.4+rand()*.819,2.49+rand()*1.63,az+1.571*l,1.366+t*.736+rand()*.364,'heartleaf')
        prev=next
      }
    }
  }
}

// Upright sprays and dry, fine stems to the right of the towers.
// The far edge of the bricks turns toward the elbow bed behind them.
function patioMargin(p:Parts){
  const {leaf,part,bar,rand}=p
  for(let i=0;i<16;i++){
    const x=374+rand()*5,z=1003+i*3.921
    const height=23.182+7.41*rand()-i*.693
    for(let j=0;j<9;j++){
      const a=j*2.4,r=rand()*6.611,h=height*(.533+rand()*.728)
      let prev:XYZ=[x,0,z]
      for(let k=0;k<7;k++){
        const t=(k+1)/7,b=a+k*2.399
        const q:XYZ=[x+r*Math.sin(a)*t+.494*Math.cos(b),h*t,z+r*Math.cos(a)*t+.647*Math.sin(b)]
        bar(j%4===2?0xba915c:0x727036,prev,q,.104-.068*t,true)
        for(let l=0;l<3;l++){
          const dry=j%4===2,angle=b+l*2.094
          if(dry)part('grass',l?0xccb77c:0x998b5e,...q,.143,2.813,3.177,angle,.412+rand()*.881)
          else leaf([0x3c5b25,0x546e25,0x355325,0x6f7c3e][(j+k+l)%4],...q,
            1.140+rand()*.733,1.915+rand()*1.472,angle,.851+rand()*1.132,'leaf')
        }
        prev=q
      }
    }
  }
}
