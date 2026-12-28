import type {Parts,XYZ} from './batch'
import {plantable,clearPath,aisleCenter,onPaving,onStone,bedShapes,inside,hardscape,onWater,onDock,grade,shoreline} from './grounds'
import {floweringShrub,lowFlowers} from './flowers'
import {cycad,windowBed} from './window-bed'
import {topRadius,topRing} from './bed-layout'
import {edibleGarden} from './edible'
import {fieldDetails} from './field-details'
import {front,loop} from '../model'

export function vegetation(parts:Parts){
  const {part,bar,ball,leaf,rand}=parts
  const pi=Math.PI,tau=pi*2
  const green=[0x456f2d,0x548733,0x84ac3c,0x689738,0x89a340], dark=[0x305432,0x3a653a,0x527436,0x455d2d]
  const cool=[0x638e76,0x8fb398,0x9cb69f,0x729b81],dry=[0xb29753,0xa4a555,0xc6b67c]
  const pick=(colors:number[])=>colors[Math.floor(rand()*colors.length)]
  const jitter=(r:number)=>(rand()-.5)*r*2
  function blades(x:number,y:number,z:number,h:number,w=.12,colors=green,n=22){
    for(let j=0;j<n;j++){
      const len=h*(.65+rand()*.59),tone=pick(colors),u=x+jitter(h*.13),v=z+jitter(h*.13)
      const az=j*2.4
      // Keep long reeds in the inlet on the water side of the rail.
      const overDeck=u>618&&u<665&&v>206&&v<254&&u+len*Math.sin(az)>664
      part('grass',tone,u,y,v,w*h,len,len*(.43+rand()*.42),overDeck?-az:az,rand()*.64-.25)
    }
  }
  function bush(x:number,z:number,r:number,colors=green,y=0){
    // The longer shoots carry pairs of offset leaves up to their tips,
    // leaving air inside the shrub. Vary habit across groups, keeping the
    // rosettes and strap-leaved plants distinct from the woody growth.
    // Lower companion planting beneath the staked cherry, leaving the
    // young tree, its name tag and tie visible from the path.
    if(y===0)r=Math.min(r,Math.max(3.9,Math.hypot(x-812,z-782)*.881),
      Math.max(2.21,Math.hypot(x-588,z-837)*.519),Math.max(2.17,Math.hypot(x-605,z-943)*.55),Math.max(1.976,Math.hypot(x-623,z-940)*.617),
      Math.max(4,Math.hypot(x-358,z-798)*.71),Math.max(2.3,Math.hypot(x-397,z-801)*.588))
    const habit=Math.sin(x*15.22+z*21.481),thin=habit<-.38
    const style=thin?'lance':habit>.7?'herb':'leaf'
    const lean=rand()*tau,tall=1.07+.29*habit
    for(let i=0;i<7;i++){
      const a=lean+i*2.4,b=i===0?0:r*(.37+rand()*.39)
      const u=x+Math.cos(a)*b,v=z+Math.sin(a)*b,h=y+r*tall*(i===0?1.04:.457+rand()*.54)
      const base:XYZ=[x+(u-x)*.627,h-(h-y)*.391,z+(v-z)*.627]
      bar(0x67472e,[x,y,z],base,r*.022,true)
      for(let k=0;k<3;k++){
        const theta=a+k*2.094,top:XYZ=[u+Math.sin(theta)*r*.264,h+r*jitter(.188),v+Math.cos(theta)*r*.264]
        bar(0x6d6532,base,top,r*.012,true)
        for(let n=0;n<9;n++){
          const t=.107+.11*n,angle=theta+n*2.945
          const len=Math.min(5.41,r*(.189+.146*rand())*(1.13-.291*t))
          const hue=n<3?pick(dark):pick(colors)
          leaf(hue,base[0]+(top[0]-base[0])*t,base[1]+(top[1]-base[1])*t,base[2]+(top[2]-base[2])*t,
            len*(thin?.222:.413+.095*habit),len,angle,1.87-1.306*t+jitter(.236),style)
        }
      }
    }
  }
  function meadowGrass(x:number,z:number,h:number,plumes=false){
    blades(x,0,z,h,.022,[...green,...dry],74)
    for(let k=0;k<22;k++){
      const a=k*2.4,l=rand()*h*(plumes?.376:.81),b=h*(.89+rand()*.6)
      const end:XYZ=[x+l*Math.sin(a),b,z+l*Math.cos(a)]
      bar(0xa09d51,[x,0,z],end,.044,true)
      part('grass',pick([0xe2c69f,0xc48d79,0xd6b38e]),...end,.28,h*.37,h*.17,a,.36)
      if(plumes)parts.seeded(k+881,()=>{
        // Narrow, coppery seed heads on the upright stems by the drive.
        const straw=[0xbc8368,0xd9a885,0xba957c,0xf0d2b6]
        for(let j=0;j<6;j++){
          const ang=a+j*2.4,u=j/6,at:XYZ=[x+(end[0]-x)*(1-.218*u),b*(1-.218*u),z+(end[2]-z)*(1-.218*u)]
          const top:XYZ=[at[0]+Math.sin(ang)*.578,at[1]+1.28+rand()*.982,at[2]+Math.cos(ang)*.578]
          bar(0x986847,at,top,.027,true)
          for(let m=0;m<4;m++)part('grass',pick(straw),top[0],top[1]-.213*m,top[2],
            .196+rand()*.104,.876+rand()*.817,.701,ang+m*1.571,.143)
        }
      })
    }
  }
  function blossom(x:number,y:number,z:number,color:number,r:number){
    for(let j=0;j<5;j++)ball(color,x+r*.52*Math.cos(j*1.257),y+r*.52*Math.sin(j*1.257),z+jitter(r*.27),r*.49,r*.47,r*.5)
    ball(0xf6bc37,x,y,z,r*.35,r*.4,r*.68)
  }
  function spikes(x:number,z:number,h:number,color:number,n=8){
    const small=x!==773
    for(let i=0;i<n;i++){
      const a=x+jitter(h*.54),b=z+jitter(h*.5),top=h*(.66+rand()*.576)
      const dx=jitter(2.7),dz=jitter(2.7)
      const at=(t:number):XYZ=>[a+dx*t,top*t,b+dz*t]
      bar(small?0x5d633b:0x864127,at(0),at(1),small?.064:.122,true)
      for(let j=0;j<9;j++){
        const u=j*1.63
        for(const side of [0,pi])leaf(pick(green),...at(.095+j*.071),(1.974+rand())*(small?.329:1),(4.44+rand()*2.12)*(small?.321:1),u+side,1.241+jitter(.525),small?'herb':'wax')
      }
      if(x===773&&!i){
        parts.frame('spike',...at(.739),18.662,1.442,.799,.479,.874,1.164)
        parts.seeded(773818,()=>{
          // Tall, leafier stems and a few dry seed heads rise behind the
          // red tubes. Narrow the leaf pairs gradually towards each tip.
          for(let m=0;m<13;m++){
            const x=a-9.274+rand()*4.2,z=b+jitter(12.352),lean=jitter(5)
            const height=top*(.973+rand()*.419)
            const stem=(t:number):XYZ=>[x+1.16*t,height*t,z+t*lean+.712*Math.sin(t*4)]
            const dry=m%5===1
            for(let k=0;k<12;k++){
              const t=k/12
              bar(dry?0x574032:0x675d36,stem(t),stem(t+1/12),.111-.068*t,true)
              if(dry)continue
              const l=3.11+rand()*2.542
              for(const s of [0,pi]){
                const yaw=m*1.371+k*1.638+s
                leaf(pick(green),...stem(t+.034),l*.434,l,yaw,.968+jitter(.69),'pentas')
              }
            }
            if(!dry)continue
            for(let k=0;k<18;k++){
              const t=.761+k*.013,theta=k*2.399+m
              const start=stem(t)
              const end:XYZ=[start[0]+.83*Math.sin(theta),start[1]+1.839,start[2]+.83*Math.cos(theta)]
              bar(0x583e2a,start,end,.039,true)
              part('bud',0x70412a,...end,.08,.196,.064,theta,.29)
            }
          }
        })
      }
      for(let j=0;j<19;j++){
        const yaw=j*2.3999+i,a=at(1-j*.0142)
        const d=.209+.49*j/19+.253*rand(),lift=.337+.38*rand()
        const node:XYZ=[a[0]+d*Math.sin(yaw),a[1]+lift,a[2]+d*Math.cos(yaw)]
        bar(small?0x9b2526:0x9b1524,a,node,small?.084:.043,true)
        if(!small){
          parts.seeded(783521+31*i+j,()=>{
            // Tiny pairs of tapered buds share the short lateral stalk.
            for(const side of [-1,1]){
              const angle=yaw+side*.764,k=.144+rand()*.145
              const tip:XYZ=[node[0]+k*Math.sin(angle),node[1]+.122+k*.3,node[2]+k*Math.cos(angle)]
              bar(0x891428,node,tip,.024,true)
              part('bud',j%4?0xac1023:0xdc2533,...tip,.067,.177,.061,angle,.838)
            }
          })
        }
        if(j<6)part('petal',color,...node,.091,.153,.102,yaw,.253)
        else{
          const tip:XYZ=[node[0]+.651*Math.sin(yaw),node[1]+.333,node[2]+.651*Math.cos(yaw)]
          if(small){
            bar(color,node,tip,.094)
            part('star',color,...tip,.462,.248,.572,yaw,.6)
            part('petal',0xf38449,...tip,.084,.071,.09)
          }else{
            const size=1.161+.327*Math.sin(.977*j+i)
            part('scarlet',0xffefef,...node,size,size,size,yaw,-.381+.42*Math.sin(7.211*j))
            part('bud',0x981b25,...node,.081,.113,.101,yaw,1.154)
            part('bud',0xf03f48,...a,.091,.096,.083)
          }
        }
      }
    }
  }
  function palms(x:number,z:number,r:number,y=0,colors=cool){
    for(let i=0;i<19;i++){
      const a=i*2.4,b=.27+i*.073,d=r*(.64+rand()*.61)
      const X=x+Math.sin(a)*d*Math.sin(b),Z=z+Math.cos(a)*d*Math.sin(b),Y=y+d*Math.cos(b)
      bar(0x7b864f,[x,y,z],[X,Y,Z],.27,true)
      const scale=r*(.61+rand()*.28)
      part('fan',i===18?0x907756:pick(colors),X,Y,Z,scale,scale,scale,a,b-.19,jitter(.37))
    }
  }
  function fern(x:number,z:number,r:number){
    for(let i=0;i<13;i++){
      const a=i*2.4,b=.27+rand()*.88,c=pick(green)
      let prev:XYZ=[x,0,z]
      // Arching, delicate fronds around the leaf bin.
      for(let j=1;j<=12;j++){
        const t=j/12,len=r*(t*Math.sin(b)+.22*t*t)
        const p:XYZ=[x+len*Math.sin(a),r*(t*Math.cos(b)+.28*Math.sin(t*pi)),z+len*Math.cos(a)]
        if(j%3===0){bar(0x758449,prev,p,.104,true);prev=p}
        if(j<3)continue
        for(const s of [-1,1]){
          leaf(c,...p,r*.052,r*(.08+.24*Math.sin(t*2.84)),a+s*1.24,b+.47*t)
        }
      }
    }
  }
  // Looping silver filaments and narrow rosettes attached to forks.
  for(const [x,z] of [[388,508],[450,377],[390,755],[866,400],[802,535],[302,1255]]){
    for(let j=0;j<7;j++){
      const a=j*2.4,h=11+j*3.7,u=x+4.17*Math.sin(a),v=z+4.17*Math.cos(a)
      for(let n=0;n<11;n++)part('grass',cool[n%4],u,h,v,.396,4+rand()*4,4.53,n*2.4,.41)
      for(let n=0;n<5;n++){
        let prev:XYZ=[u,h,v]
        for(let k=1;k<=9;k++){
          const d=k*1.6+n*2.38
          const next:XYZ=[u+.52*Math.sin(d),h-k*(.54+.16*n),v+.42*Math.cos(d)]
          bar(n%2?0x979780:0xadaf9d,prev,next,.055)
          prev=next
        }
      }
    }
  }
  // Fine, drooping side branches reach in from the right of the dock,
  // leaving gaps around the gray box visible in the October view.
  for(const [x,z] of [[754,252],[758,243],[760,259]]){
    for(let j=0;j<5;j++){
      const a=j*2.4,h=16+j*4,u=x+Math.sin(a)*5,v=z+Math.cos(a)*5
      bar(0x614d31,[x,0,z],[u,h,v],.24,true)
      for(let k=0;k<5;k++){
        const b=a+k*2.4
        const tip:XYZ=[u+Math.sin(b)*5,h+jitter(3.56),v+Math.cos(b)*5]
        bar(0x615233,[u,h-4,v],tip,.134,true)
        for(let n=0;n<6;n++)leaf(green[n%4],...tip,1.14,2.54,b+n*2.4,n*.43)
      }
    }
  }
  // Group foliage along the edges visible in each walk. Positions within
  // a clump are illustrative, with deterministic variation for repeat visits.
  const clearings=[[511,325,9],[474,316,7],[399,770,6],[747,248,5],[841,544,6],[417,533,17],[401,921,6],[356,722,12],[413,667,10],[480,323,11],[397,804,10.8],[443,462,4],[445,472,23],[438,558,20],[872,664,15],[860,624,9],[810,606,39],[841,295,23],[815,574,22],[805,841,21]]
  function border(points:number[][],spread:number,dense=false){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i]
      const len=Math.hypot(a-x,b-z)
      for(let j=0;j<len;j+=dense?1.97:3.1)for(const s of [-1,1]){
        const d=s*(10+rand()*spread)
        const X=x+((a-x)*j-(b-z)*d)/len,Z=z+((b-z)*j+(a-x)*d)/len
        if(!plantable(X,Z)||clearPath(X,Z)||(Z>920&&Z<996&&X>681)||clearings.some(([u,v,r])=>(X-u)**2+(Z-v)**2<r*r)||hardscape.some(p=>inside(X,Z,p,4)))continue
        // Along the clipped beds keep woody stems and large fans out
        // of the two narrow cross paths. Runners fill the edges below.
        let span=20
        if(X<474&&Z>752&&Z<1125){
          for(let i=0;i<8;i++){
            const dx=Math.cos(i*pi/4),dz=Math.sin(i*pi/4)
            for(let r=3;r<span;r+=3){
              const u=X+r*dx,v=Z+r*dz
              if(clearPath(u,v)||!plantable(u,v)){span=r;break}
            }
          }
        }
        if(X>338&&X<373&&Z>1082&&Z<1111)span=Math.min(span,6.33)
        const distance=Math.abs(d)
        if(distance>20&&rand()>.52)bush(X,Z,Math.min(span,6+rand()*(dense?13:8)),rand()<.6?dark:green)
        else if(rand()<.57)blades(X,0,Z,Math.min(span*1.28,3.4+rand()*8),rand()<.79?.067:.18,rand()<.18?dry:green,17)
        else for(let k=0;k<24;k++){
          // Reflect a stray shoot back into its own patch. Don't move
          // the whole clump or change the layout farther along the walk.
          const color=pick(green),dx=jitter(4),dz=jitter(4)
          const edge=onPaving(X+dx,Z+dz)||onStone(X+dx,Z+dz)?-.434:1
          leaf(color,X+dx*edge,0,Z+dz*edge,1.34,1.4+rand()*2,k*2.4,.33+rand())
        }
      }
    }
  }
  border(loop.route.slice(1,14),35,true)
  border(loop.route.slice(29,44),33,true)
  // Start at the bin on the paved terrace, leaving the copper beds open.
  const terrace=front.route.findIndex(p=>inside(p[0],p[1],front.towerPatio))
  border(front.route.slice(terrace),32)
  border([[271,1068],[284,948],[293,914],[313,818],[342,775]],16,true)
  // Low shrubs separate the two short driveway spurs. The west edge
  // is a narrow curve of individual squares, clear of both canopies.
  for(const [u,v,h] of [[435,828,9],[444,842,13],[452,847,9],[435,866,8],[450,883,13],[460,909,11],
    [390,817,12],[383,828,9],[382,803,8],[394,836,6],[395,952,7],[415,959,8],[432,954,11],[386,969,6],[369,923,6]]){
    bush(u,v,h,dark)
    for(let j=0;j<3;j++)blades(u+jitter(4),0,v+jitter(3),3+rand()*4,.15,green,12)
  }
  // Keep the remaining beds independent of adjustments to this terrace.
  parts.reseed(3394216882)
  border([[581,871],[594,942],[640,937],[691,927],[731,890],[731,860],[674,855]],15)
  for(let i=0;i<115;i++){
    const x=456+rand()*405,z=129+rand()*140
    if(!onWater(x,z)&&onWater(x,z-25)&&!onDock(x,z)&&x<696)blades(x,0,z,6+rand()*14,.09,rand()<.3?dry:green)
  }
  // Habitat and shoreline.
  cycad(parts,454,650,12)
  for(let j=0;j<6;j++)blossom(697+jitter(5),3+rand()*4,240+jitter(5),0xdc8fb2,.78)
  bush(851,232,8,dark)
  for(let n=0;n<14;n++)fern(421+jitter(19),691+jitter(30),6+rand()*6)
  for(const [x,z] of [[399,593],[427,644],[434,623],[410,487],[435,442],[445,414],[470,391],[494,420],[459,345],[507,305],[471,236],[485,232],[495,239],[543,256],[581,245],[617,259],[644,256],[652,246],[758,236],[765,254],[795,246]]){
    bush(x,z,11+rand()*11,z>325?green:dark)
  }
  bush(381,616,19,cool)
  for(let i=0;i<460;i++)leaf(pick(green),398+jitter(6.25),.05,518+jitter(23),1.57,1.8+rand(),rand()*tau,.5+rand())
  for(const [x,z] of [[394,470],[407,453],[426,424],[411,491],[450,414],[461,345],[470,303],[516,233],[563,236],[546,223],[845,256],[824,264],[649,239],[674,261],[760,236],[636,241],[660,265],[865,280],[454,278],[518,248],[422,458],[447,392]])palms(x,z,9+rand()*6)
  for(let i=0;i<15;i++){
    const x=442+jitter(8),z=462+jitter(8)
    const h=4.5+rand()*6
    bar(0x52853a,[x,0,z],[x,h,z],.086,true);blossom(x,h,z,0xfffef1,.52)
    for(let j=0;j<6;j++)leaf(pick(green),x,h*(.14+j*.11),z,.9,2.78,j*2.4,.97)
  }
  // The orange whorls are drawn from the December macro in closeups.ts.
  meadowGrass(516,291,14)
  for(let j=0;j<13;j++)blades(679+jitter(4),0,256+jitter(5),11,.081,dark,17)
  for(const [x,z] of [[640,252],[656,244],[665,255],[679,258],[680,262],[761,258],[767,265],[763,248],[761,274],[471,229],[512,252],[450,556],[456,546]])bush(x,z,9+rand()*6,dark)
  // Low cover also runs beneath the basin, across the clearing and
  // between the periodic clumps of blue-green leaves at the front.
  for(const [a,b,w,d] of [[433,553,22,17],[639,288,42,14],[667,961,72,6],[806,966,39,34],[853,919,17,37],[490,237,30,11],[838,379,21,21]]){
    for(let j=0;j<w*d*1.23;j++){
      const x=a+jitter(w),z=b+jitter(d)
      if(clearPath(x,z)||!plantable(x,z))continue
      leaf(pick(green),x,0,z,1.45,1.3+rand()*1.7,j*2.4,.5+rand())
    }
  }
  for(let j=0;j<17;j++)blades(597+jitter(26),0,218+jitter(7),24,.031,[...dry,...green],29)
  parts.seeded(231223,()=>{
    // The view back from the bench shows two screens of foliage. Broad
    // palmetto fans are interspersed with ash-green rushes by the pines.
    for(const [x,z,height] of [[451,139,19],[474,145,24],[490,161,22],[510,172,18],[528,190,26],
      [543,191,22],[549,200,25],[570,209,21],[619,226,22],[643,239,26],[652,236,26],
      [777,249,23],[802,253,26],[823,237,22],[845,222,24],[867,197,21]]){
      for(let j=0;j<7;j++)blades(x+jitter(8),0,z+jitter(5),height+jitter(6),.024,
        [0x758066,0x55724f,0x6c8472,0x94a089,0x7f825b,0xad9066],25)
      if(x<610||x>770)palms(x,z+5,height*.857)
    }
    // Long descending leaflets hang almost down to the blue planter.
    const hanging=[0x3d5630,0x4d653a,0x78835a,0x46633b,0x5d763d]
    parts.level(grade(659,234),()=>{
      for(let j=0;j<18;j++){
        const a=2.4*j,r=10+rand()*8,top=29+jitter(4)
        const u=659+r*Math.sin(a),v=234+r*Math.cos(a)
        bar(0x636547,[659,33,234],[u,top,v],.339,true)
        for(let k=-13;k<=13;k++){
          const len=Math.min(14+9*rand()-Math.abs(k)*.476,top-(Math.hypot(u-672,v-235)<9?15:3))
          const b=a+k*.066
          part('grass',pick(hanging),u+1.2*Math.sin(b),top+rand(),v+1.2*Math.cos(b),
            .638,len,len*.894,b,1.337+.271*rand(),k*.049)
        }
      }
    })
  })
  // Vertical reed clumps and the taller feather palm behind them are
  // especially clear looking over the corner of the built-in bench.
  parts.seeded(132707,()=>{
    for(const x of [397,413,434,463,505,513,534,548,562,604,610,617,846,867,873,886,899,921,942]){
      const z=shoreline(x)
      for(let i=0;i<3;i++){
        const u=x+jitter(4),v=z+.194+jitter(1.63),h=15+rand()*16
        for(let j=0;j<29;j++){
          const a=2.4*j,height=h*(.571+rand()*.54)
          part('grass',pick([0x6b8b75,0x6b8475,0x8a9d8e,0x8d855e,0x4f7159]),
            u+jitter(1.9),-.27,v+jitter(1.267),.42+rand()*.323,
            height,height*(.15+.597*rand()),a,jitter(.316)-.14)
        }
      }
    }
    const x=455,z=158
    parts.level(grade(x,z),()=>{
      part('bark',0x836958,x,30,z,3.21,65,3.33)
      for(let j=0;j<18;j++){
        const a=j*2.4,reach=17+rand()*11,lift=rand()*18-4
        const center=(t:number):XYZ=>[x+reach*t*Math.sin(a),61+lift*t+6*Math.sin(pi*t),z+reach*t*Math.cos(a)]
        for(let k=0;k<6;k++)bar(0x6f7944,center(k/6),center((k+1)/6),.517-.068*k,true)
        for(let k=1;k<28;k++){
          const t=k/28,len=(8+5*rand())*(1.02-.47*t)
          for(const s of [-1,1])part('grass',pick([0x2c4a2b,0x285135,0x4f6d40,0x76803f]),
            ...center(t),.89,len,len*.684,a+s*(1.4-.49*t),.52+1.05*t+.56*j/18,jitter(.16))
        }
      }
    })
  })
  // Woodland and Food Forest.
  // Crossing leaf bases persist as boots up the cabbage palm. A skirt
  // of dry fronds hangs below the green fan, with vines through the forks.
  parts.seeded(190,()=>{
    for(const [x,z,h,r] of [[800,341,56,17],[659,234,37,12]]){
      parts.level(grade(x,z),()=>{
        part('bark',0x76695c,x,h*.49,z,3.986,h*1.032,3.986)
        const boots=[0x978e85,0xaca69c,0x675a52,0x9b928a,0xb2aca3]
        for(let j=0;j<76;j++){
          const a=2.4*j,y=h*j/81,d=3.811-1.33*(y/h)
          const foot:XYZ=[x+d*Math.sin(a),y,z+d*Math.cos(a)]
          for(const s of [-1,1]){
            const l=3.51+rand()*4.742
            part('boot',pick(boots),...foot,2.226+rand(),l,1.31+rand()*.62,a,.121+rand()*.229,.475*s+jitter(.184))
            if(j%4===1){
              const tip:XYZ=[x+(d+.841)*Math.sin(a),y-2.47-rand()*3.16,z+(d+.841)*Math.cos(a)]
              bar(pick(boots),foot,tip,.171+rand()*.162,true)
            }
          }
        }
        // A single climber follows the side of the trunk into the crown.
        const vine=(t:number):XYZ=>{
          const a=1.953+.919*Math.sin(t*6.33),d=4.121-1.02*t
          return [x+Math.sin(a)*d,h*t,z+Math.cos(a)*d]
        }
        for(let k=1;k<34;k++){
          const point=vine(k/35)
          bar(0x536038,vine((k-1)/35),point,.081,true)
          for(let j=0;j<4;j++)leaf(pick(green),...point,1.17,2.46+rand(),k+j*1.77,.517+rand(),'wax')
        }
        if(x===800)parts.seeded(800341,()=>{
          // A drying skirt below the fresh crown and a spray of fruit
          // stalks are silhouetted against the sky in the close view.
          for(let j=0;j<11;j++){
            const a=2.399*j,worn=Math.cos(a-.293)>.744
            const dt=(9.364+rand()*6.62)*(worn?.624:1)
            const u=Math.sin(a),v=Math.cos(a)
            const shoulder:XYZ=[x+3*u,h-5.57+rand()*3.16,z+3*v]
            const elbow:XYZ=[x+u*dt*.737,shoulder[1]+1.363+rand()*2.443,z+v*dt*.737]
            const base:XYZ=[x+dt*u,h-5.116-rand()*5.851,z+dt*v]
            bar(pick(boots),shoulder,elbow,.349,true)
            bar(pick(boots),elbow,base,.243,true)
            part('palm',pick([0x4c4639,0x736145,0x3e4935]),...base,worn?1.56:7.19,
              (10.618+rand()*3.014)*(worn?.336:1),worn?2.017:9,a,2.323+rand()*.493,jitter(.421))
          }
          const start:XYZ=[x,h,z]
          // A lateral strand on the right climbs out along a petiole.
          // Cluster opposite glossy leaves on either side of the shoot.
          parts.seeded(341661,()=>{
            const a=1.36,from=vine(.651)
            let node=from
            for(let k=1;k<=21;k++){
              const r=.786*k,t=k/21
              const n:XYZ=[from[0]+Math.sin(a)*r,from[1]+22.627*t+.919*Math.sin(t*6.727),
                from[2]+Math.cos(a)*r+1.771*Math.sin(k*.487)]
              bar(0x70623f,node,n,.098,true)
              for(const s of [-1,1]){
                const b=2.32+s*1.378+jitter(.591)
                const l=1.823+rand()*2.236
                leaf(pick([0x486431,0x507925,0x7c9438,0x5e712e]),...n,l*.391,l,b,1.696+jitter(.631),'wax')
              }
              node=n
            }
          })
          for(let k=0;k<3;k++){
            const a=k*2.4+.34
            const tip:XYZ=[x+Math.sin(a)*14.84,h+14.83,z+Math.cos(a)*14.84]
            bar(0x675f38,start,tip,.248,true)
            for(let j=0;j<16;j++){
              const b=a+j*2.398,t=.533+rand()*.459
              const base:XYZ=[x+(tip[0]-x)*t,h+(tip[1]-h)*t,z+(tip[2]-z)*t]
              const end:XYZ=[base[0]+Math.sin(b)*4.161,base[1]+rand()*3.468,base[2]+Math.cos(b)*4.161]
              bar(0x646039,base,end,.076,true)
              for(let i=0;i<7;i++)ball(0x413832,end[0]+jitter(.33),end[1]-.206*i,end[2]+jitter(.23),.126)
            }
          }
        })
        const fans=[0x304738,0x3a5141,0x4f5a32,0x2d4532,0x2c3b33,0x354f3c]
        const fronds=[0x5b4f40,0x746451,0x877863]
        for(let j=0;j<39;j++){
          const a=j*2.398+jitter(.189),skirt=j>34
          const b=.214+1.827*(j/36)**.83+jitter(.13)
          const d=r*(.861+rand()*.363)*(skirt?.825:1)
          const p:XYZ=[x+2.14*Math.sin(a),h+1.413-.123*j,z+2.14*Math.cos(a)]
          const mid:XYZ=[x+.548*d*Math.sin(a)*Math.sin(b),p[1]+.55*d*Math.cos(b)+1.891,z+.548*d*Math.cos(a)*Math.sin(b)]
          const tip:XYZ=[x+d*Math.sin(a)*Math.sin(b),p[1]+d*Math.cos(b),z+d*Math.cos(a)*Math.sin(b)]
          bar(pick(boots),p,mid,.548,true)
          bar(skirt?pick(fronds):0x68634c,mid,tip,.338,true)
          if(x===800)parts.seeded(51131+j,()=>{
            // The fibrous old bases split on the outside of the bend.
            const n=Math.cos(a),m=Math.sin(a)
            for(const sign of [-1,1]){
              const r=sign*(1.343+rand()*.388)
              bar(pick(boots),[p[0]+r*n,p[1]-2.738,p[2]-r*m],mid,.29,true)
            }
            const older=j>25
            const shaft=(t:number):XYZ=>[mid[0]+(tip[0]-mid[0])*t,mid[1]+(tip[1]-mid[1])*t,
              mid[2]+(tip[2]-mid[2])*t]
            for(let k=0;k<(older?11:4);k++){
              const start=shaft(rand()),length=(older?1.6:.78)+rand()*(older?6.891:1.716)
              const root:XYZ=[start[0]+m*.49+n*jitter(.45),start[1]-length*.545,start[2]+n*.49-m*jitter(.45)]
              const end:XYZ=[root[0]+jitter(.673),start[1]-length,root[2]+jitter(.54)]
              bar(pick(boots),start,root,.056,true)
              bar(pick(boots),root,end,.023,true)
            }
          })
          const size=r*(.64+rand()*.329)*(skirt?.79:1)
          part('palm',pick(skirt?fronds:fans),...tip,size,size*(.94+rand()*.17),size,
            a+jitter(.364),b+(skirt?.731:-.402)+jitter(.289),jitter(.57))
        }
      })
    }
  })
  bush(787,413,13)
  parts.seeded(2412,()=>floweringShrub(parts,787,413,true))
  for(let j=0;j<11;j++)blades(785+jitter(3),0,451+j*6,5,.15,dark)
  for(const [x,z,h] of [[867,298,17],[871,291,11],[866,306,7]]){
    bar(0x77412c,[x,0,z],[x,h,z],.42)
    for(let i=0;i<24;i++){
      const a=i*2.4,b=.36+i*.062,y=h-.36*i
      leaf(i<6?0xed2863:0x78334b,x,y,z,2.9,10,a,b)
      leaf(0xd53458,x,y+.17,z,1.2,9.9,a,b)
    }
  }
  for(const [x,z] of [[794,375],[858,426],[854,463],[859,505],[774,447],[783,472],[772,562],[876,710],[789,783],[779,827],[851,825],[868,867]]){
    bush(x,z,12+rand()*7,dark)
  }
  spikes(773,818,20,0xd93427,16)
  blades(802,0,535,12,.094)
  blades(781,0,525,29,.016,[0x487044,0x5e773e,0x939462,0x7c8f6b,0x687e56],83)
  fieldDetails(parts)
  parts.seeded(838,()=>{
    // Low runners meet a bank of larger paired leaves behind the rabbit.
    // Keep the short entrance path open all the way to the brick turn.
    for(let i=0;i<9;i++){
      const a=i*.462-2.16
      const x=397+Math.sin(a)*6.2,z=804+Math.cos(a)*6.23
      bush(x,z,6+2*rand(),i%3?green:dark)
    }
    for(let k=0;k<166;k++){
      const a=k*2.399,d=1.497+rand()**.736*6.593
      const u=397+Math.sin(a)*d,v=804+Math.cos(a)*d
      if(v<798.22||v>808.647)continue
      const h=.476+rand()*.847
      bar(0x758341,[u,.024,v],[u,h,v],.031,true)
      for(let i=0;i<4;i++){
        const az=1.572*i+a,l=.438+.471*rand()
        leaf(pick([0x416028,0x648934,0x7d9c46,0x668531]),u,h-.118*Math.floor(i/2),v,l*.719,l,az,1.193+jitter(.432),'toothed')
      }
    }
    for(let k=0;k<7;k++){
      const x=395.53+1.197*k,v=811+jitter(2.341)
      const point=(t:number):XYZ=>[x+t*.946,13.71*t,v+t*k*.37]
      bar(0x674e39,point(0),point(1),.086,true)
      for(let j=1;j<9;j++)for(const s of [0,Math.PI]){
        const a=s+j*1.618+k
        leaf(pick(dark),...point(j/8),1.934+jitter(.412),3.794+jitter(.479),a,1.227+jitter(.437),'toothed')
      }
    }
    for(let j=0;j<4;j++){
      const x=389+j*4,z=809+(j%2)*2
      bar(0x895333,[x,0,z],[x-.67,11,z],.084)
      for(let k=1;k<=8;k++)for(const side of [0,Math.PI])leaf(pick(dark),x-.074*k,k*1.34,z,1.776,3.45,j+k*1.57+side,1.57,'herb')
    }
    bar(0x746040,[401.2,0,797.71],[401.34,5.01,797.65],.044)
    parts.box(0xd8567d,401.28,4.4,797.26,.063,1.04,1.72,-.386,.13,.168)
  })
  // The low potted sage and its counterpart by the terrace have long,
  // widely spaced scarlet lips. The dense firespikes stand farther south.
  for(const [x,z] of [[876,601],[360,934]]){
    const pot=x===876
    for(let i=0;i<(pot?6:10);i++){
      const u=pot?x-4.5+(i%3)*3.66:x+jitter(6.517)
      const v=pot?z-3+Math.floor(i/3)*3.84:z+jitter(6.14),y=pot?2.528:0
      if(pot){
        part('pot',0x2c302a,u,1.4,v,1.741,2.8,1.741)
        part('soil',0x402c21,u,2.54,v,1.494,.109,1.494)
      }
      for(let j=0;j<3;j++){
        const h=6.17+rand()*5.51+(i===2&&j===1?1.874:0),dx=jitter(2.194),dz=jitter(2.149)
        const at=(t:number):XYZ=>[u+dx*t,y+h*t,v+dz*t]
        bar(0x557a39,at(0),at(.699),.052,true)
        parts.seeded(i*43+j+611,()=>{
          const top=j===0||i%2===0&&j===2?.747:1
          bar(0x7c4435,at(.678),at(top),.029,true)
          for(let k=0;k<7;k++){
            const f=k/7,node=at(top-(top-.623)*f),angle=k*2.41+j
            const point:XYZ=[node[0]+.187*Math.sin(angle),node[1]+.145,node[2]+.187*Math.cos(angle)]
            bar(0x814838,node,point,.023,true)
            part('bud',k<2?0xb53a48:0x764851,...point,.062,.121,.058,angle,.913)
          }
        })
        if(j===0||i%2===0&&j===2){
          if(pot)parts.seeded(i*29+j+7,()=>{
            for(let m=0;m<6;m++)for(const s of [0,pi])
              leaf(pick([0x659a34,0x7ead3a,0x91bb55]),...at(.057+.128*m),1.328-m*.141,1.932-m*.16,s+j*2.4+m*1.613,1.113+jitter(.435),'toothed')
          })
          continue
        }
        if(i===2&&j===1)parts.frame(pot?'red-pots':'sage',...at(pot?.513:.754),pot?13.744:11.111,pot?2.045:1.091,pot?.918:.788,.619)
        for(let m=0;m<6;m++)for(const s of [0,pi]){
          const a=s+j*2.4+m*1.613
          leaf(pick(green),...at(.055+.112*m),1.58-m*.161,2.212-m*.147,a,1.151+jitter(.47),'toothed')
        }
        for(let k=0;k<6;k++){
          const f=k/6,a=j*2.4+2.82*k,g=at(.638+.362*f),len=1.295-.381*f
          const lip:XYZ=[g[0]+.24*Math.sin(a),g[1]+.139,g[2]+.24*Math.cos(a)]
          bar(0x8a3a43,g,lip,.039,true)
          part('bud',k===5?0xae3247:0x813c46,...lip,.085,.113,.091,a,.872)
          if(k===5||(k+i)%5===0)part('bud',0xe82342,...lip,.082,.236,.089,a,1.078)
          else part('salvia',0xfff2f2,...lip,len,len,len,a,-.131+.316*Math.sin(k*7.95+i),.224*Math.cos(k*8+j))
        }
      }
    }
  }
  edibleGarden(parts,bush)
  // Front beds and low foliage.
  for(const [x,z] of [[594,949],[585,943],[596,953],[341,960]]){
    bush(x,z,12,dark)
    parts.seeded(x*71,()=>floweringShrub(parts,x,z))
  }
  cycad(parts,711,949,13.88)
  parts.frame('coontie',710.561,10.327,948.27,19.941,-.215,.624,.531,.923)
  for(const [x,z] of [[687,934],[681,918],[707,916],[697,952],[720,939],[701,938],[687,952],[722,950]])cycad(parts,x+jitter(2),z+jitter(2),10.7)
  for(let i=0;i<4;i++)cycad(parts,384+jitter(8),1056+jitter(6),11)
  parts.seeded(2871063,()=>{
    for(const [x,z,r] of [[285,1054,10.8],[290,1063,9.23],[281,1072,10.4],[290,1079,8.531]])cycad(parts,x,z,r)
  })
  parts.seeded(3724,()=>lowFlowers(parts))
  const bluish=[0x52776e,0x547571,0x779589,0x619381]
  for(let j=0;j<13;j++)blades(721+j*2.5,0,943+jitter(6),10,.064,bluish,44)
  for(let i=0;i<14;i++)blades(663+i*5,0,911+jitter(7),8,.055,dark,39)
  for(let j=0;j<16;j++){
    const x=587+jitter(10),z=872+j*5
    blades(x,0,z>=905&&z<=935?937+(z-905)*.37:z,8,.062,dark,28)
  }
  bush(592,875,11,dark);bush(716,906,9)
  for(const [x,z] of [[681,858],[695,857],[712,861],[728,862],[748,866],[612,852],[608,877],[619,887],[599,883]])bush(x,z,12,dark)
  spikes(747,920,18,0xcd2b39);spikes(639,948,13,0xca3328)
  parts.seeded(22427,()=>windowBed(parts))
  for(let j=0;j<15;j++)meadowGrass(234+jitter(14),1208+jitter(14),11+rand()*5)
  for(let j=0;j<10;j++)meadowGrass(284+jitter(15),1063+jitter(10),10+rand()*7)
  // Between the candy canes and the pavement Figment walks on short,
  // patchy turf. Small groups of blades and dry runners catch side light.
  parts.seeded(231046,()=>{
    const grass=[0x748638,0x557134,0x8f993d,0x8ba242,0xa4ab5c,0x687d3c,0xb9a86c]
    for(let j=0;j<3207;j++){
      const x=661+rand()*220,z=933+rand()*132
      if(z<958&&x<761||z>1050+.00172*(x-852)**2||!plantable(x,z)||clearPath(x,z))continue
      const vigor=.51+.327*Math.sin(x*.209+z*.06)*Math.cos(z*.153)+.242*rand()
      const h=.226+vigor*.675
      for(let k=0;k<4;k++){
        const a=k*2.399+j*1.961
        part('grass',pick(grass),x+.17*Math.sin(a),-.031,z+.17*Math.cos(a),
          .083+.097*rand(),h*(.623+.579*rand()),h*.642,a,.161+rand()*.831)
      }
      if(j%8===0)leaf(pick(dry),x,.056,z,.249,.741+rand()*.707,j*1.433,1.49,'lance')
    }
  })
  // Silver groundcover follows the street side of the sidewalk.
  for(let i=0;i<3800;i++){
    const x=232+rand()*166,z=1280-.617*(x-232)+rand()*26
    if(plantable(x,z)&&!clearPath(x,z)){
      if(Math.hypot(x-327,z-1229)<8.972)
        part('grass',pick(green),x,0,z,.246,.748+rand(),.68,i*2.4,.222+rand()*.27)
      else leaf(pick(cool),x,0,z,1.95,2+rand(),i*2.4,.65+rand())
    }
  }
  parts.seeded(3271164,()=>{
    // Short turf around the owl, with the two green marking flags
    // and a few prostrate shoots in the background of the close-up.
    for(let i=0;i<264;i++){
      const a=i*2.399,r=1.03+6.784*rand(),x=327+Math.sin(a)*r,z=1229+Math.cos(a)*r
      if(clearPath(x,z))continue
      for(let j=0;j<11;j++){
        const len=.984+rand()*1.591
        part('grass',pick([0x739440,0x557c34,0xa2b056,0x709245]),x,0,z,.088+rand()*.116,
          len,len*(.166+.204*rand()),a+2.399*j,-.414+rand()*.481)
      }
    }
    for(const x of [333.171,331.42]){
      const y=x>332?7.037:6.334,z=1226.074
      bar(0x204334,[x,0,z],[x+.78,y,z],.054)
      part('cone',0x2c9671,x+.68,y-.954,z,.444,1.938,.138,.206,-.016,-.131)
      part('cone',0x67b79b,x+.524,y-.754,z+.031,.207,1.505,.134,.21,-.049,-.332)
    }
    for(let i=0;i<23;i++){
      const x=328.35+6.33*rand(),z=1223.964+rand()*2.181
      if(clearPath(x,z))continue
      const a=i*2.399
      for(let j=0;j<5;j++)leaf(pick([0x769a43,0xa7b54f,0x537635]),x,.058,z,
        .714,1.198+rand(),a+j*1.32,1.069+rand()*.44,'herb')
    }
  })
  const [vineX,vineZ]=front.umbrellas[2]
  for(let j=0;j<57;j++){
    const a=j*2.4,r=topRadius*Math.sqrt((j+1)/57)
    const x=vineX+r*Math.sin(a),z=vineZ+r*Math.cos(a)
    bush(x,z,6,green,topRing-3)
    // Leaves cluster in cascades at the rim. Allow glimpses of the
    // iron waist through the thinner interior shoots.
    for(let k=0;k<(r>15?5:2);k++){
      const u=x+jitter(1.71),v=z+jitter(1.71),length=(r>15?9:4)+rand()**1.25*20
      const tilt=jitter(2.7),curl=jitter(1.27),s=Math.sin(a),c=Math.cos(a)
      let last:XYZ=[u,topRing-1,v]
      for(let i=0;i<length;i+=1.32){
        const t=(i+1.32)/length,d=t*tilt+curl*Math.sin(t*6.7)+.44*Math.sin(3.86*i)
        const end:XYZ=[u+s*d+c*t,topRing-2.32-i,v+c*d-s*t]
        bar(0x4e5427,last,end,.117-.051*t,true)
        leaf(pick(k%3?dark:green),...end,1.849-.515*t,2.56+rand()*.981,k+i*2.4+a,1.998+jitter(.633),'heartleaf')
        last=end
      }
    }
  }
  for(let j=0;j<7;j++){
    const x=345+jitter(5),z=975+jitter(5),h=12+rand()*12
    bar(0x923d32,[345,0,975],[x,h,z],.19,true)
    for(let k=0;k<9;k++)leaf(pick([0x8d9b4c,0x7e8134,0xaa6443]),x,h,z,2.1,5.3,k*2.4,1.65)
  }
  blades(371,0,928,6.929,.104)
  // The tall clump borders the outer edge of the side-door path.
  meadowGrass(399,898,17,true)
  parts.seeded(401881,()=>{
    for(let i=0;i<153;i++){
      const u=390+rand()*13.6,v=871+rand()*41
      if((v>905&&u<398)||bedShapes.some(b=>b.distance(u,v)<.75))continue
      for(let k=0;k<5;k++)leaf(pick(green),u,0,v,.821+rand()*.44,1.197+rand()*2.135,k*2.4+i,.382+rand())
    }
  })
  // Along both sets of squares the low mat almost covers the margins,
  // leaving brown bark in the gaps. Reject roots on the actual slabs.
  parts.seeded(398789,()=>{
    function patch(x:number,z:number,w:number,d:number,count:number,height:number){
      for(let j=0;j<count;j++){
        const u=x+jitter(w),v=z+jitter(d)
        if(onStone(u,v)||onPaving(u,v)||!plantable(u,v))continue
        const a=j*2.399,b=.52+.32*Math.sin(.754*u+.335*v)+rand()*.374
        const h=.181+height*b*(aisleCenter(u,v)?.056:1)
        const tip:XYZ=[u+.69*Math.sin(a),h,v+.72*Math.cos(a)]
        bar(0x6e813b,[u,.012,v],tip,.041,true)
        for(let m=0;m<4;m++){
          const r=.228+m*.256,az=a+m*2.72
          const len=.958+rand()*.839
          leaf(pick(m<2?dark:green),u+(tip[0]-u)*r,h*r,v+(tip[2]-v)*r,len*(j%7?.59:.293),len,az,
            1.54-r*.367+jitter(.349),j%7?'toothed':'lance')
        }
      }
    }
    for(const chain of [front.terraceStones,front.doorStones]){
      for(const [x,z,deg] of chain){
        const a=deg*pi/180
        for(const side of [-1,1])patch(x-side*Math.sin(a)*8,z+side*Math.cos(a)*8,4.611,4.633,47,z>900?2.674:2.212)
      }
    }
    for(const [x,z,w,d,n,h] of [[446,807,21,6,182,3.94],[435,776,18,5,167,2.69],
      [430,863,6,55,322,3.86],[402,829,4,13,78,2.28],[385,922,6,4,55,1.87],
      [385,983,16,13,186,3.38],[344,952,6,20,81,3.34],[371,966,6,10,67,2.71],
      [370,882,11,16,98,2.15],[389,861,12,5,56,2.4],[339,807,13,8,83,3.7],
      [376,812,9,11,136,4.38],[349,842,8,7,84,2.49]])patch(x,z,w,d,n,h)
    parts.seeded(392892,()=>{
      // From the path the raised corner shows through a mass of low
      // runners. Taller stems and violet sprays sit behind the hoops.
      for(const [x,z,w,d,count,h] of [[377,921,11,3,151,2.66],[393,901,9,10,116,4.11],
        [364,916,8,6,156,2.68],[378,901,6,6,92,3.91],[395,879,6,11,144,3.54],
        [370,869,9,5,101,2.47],[357,842,13,17,156,3.78],[332,901,8,4,67,2.7]]){
        patch(x,z,w,d,count,h)
      }
      for(let i=0;i<88;i++){
        const x=393+jitter(9),z=890+jitter(15)
        if(!plantable(x,z)||clearPath(x,z))continue
        const a=i*2.399,h=9+rand()*14.66,lean=rand()*5.38
        let last:XYZ=[x,0,z]
        for(let j=1;j<=8;j++){
          const t=j/8,theta=a+.72*Math.sin(j)
          const u=x+t*lean*Math.cos(theta),y=h*t,v=z+t*lean*Math.sin(theta)
          bar(i%5?0x65532f:0xb39368,last,[u,y,v],.087-.052*t,true)
          if(i%5&&j%5)for(const side of [0,pi]){
            const len=.914+rand()*2.04
            leaf(pick(j<4?dark:green),u,y,v,len*.477,len,a+side+1.57*j,1.176+jitter(.67),'toothed')
          }
          if(i%4===1&&j>6)for(let k=0;k<5;k++){
            const phi=k*tau/5
            part('petal',k%2?0x9045a2:0x783585,u+.207*Math.sin(phi),y+.122*Math.sin(phi),v+.231*Math.cos(phi),
              .137,.171,.215,phi,.415)
          }
          last=[u,y,v]
        }
      }
      for(const [x,z,h] of [[354,872,3.21],[348,873,3.92],[342,853,2.88],[336,847,3.7]]){
        if(plantable(x,z))blades(x,0,z,h,.083,green,63)
      }
    })
    // Tiny blue flowers spread between the last pale elbow and the
    // inside of the bend. The dark hose still shows against the bark.
    parts.seeded(358928,()=>{
      for(let i=0;i<253;i++){
        const a=i*2.4,r=Math.sqrt(rand()),u=11.21*r*Math.sin(a),v=4.67*r*Math.cos(a)
        const x=356.47+u+.49*v,z=928.84+v-.47*u
        if(!plantable(x,z)||onStone(x,z)||clearPath(x,z))continue
        const h=1.18+(1-r*r)*2.13+rand()*1.09
        const top:XYZ=[x+.83*Math.sin(a),h,z+.71*Math.cos(a)]
        bar(0x4e6436,[x,0,z],top,.055,true)
        for(let n=0;n<8;n++){
          const t=.16+n*.118,az=a+n*2.387
          leaf(pick([0x284e3a,0x395c36,0x4e743c,0x698648]),x+t*(top[0]-x),h*t,z+t*(top[2]-z),
            .463+rand()*.253,.82+rand()*.65,az,1.184+rand()*.589,'herb')
        }
        if(i%3===0)continue
        const c=pick([0x6985d2,0x7e93ef,0x6188de,0x8d9dee])
        for(let j=0;j<5;j++){
          const phi=a+j*tau/5
          part('petal',c,top[0]+.149*Math.sin(phi),h+.072,top[2]+.149*Math.cos(phi),.161,.075,.188,phi,-.224)
        }
        part('disc',0xf4edcc,...top,.106,.18,.106)
      }
    })
    // Low meadow stems fade out into the sidewalk bend. The interior
    // at the feet of the wire panels remains exposed, pine-strewn mulch.
    for(const [x,z,h] of [[241,1152,9],[254,1169,6],[245,1178,8],[290,1171,5],[305,1166,4],
      [330,1155,4],[376,1129,6],[383,1115,10],[370,1086,9],[277,1076,7],[281,1048,11],
      [243,1227,7],[284,1195,6],[300,1188,7],[320,1172,8],[336,1167,6],[357,1157,7]]){
      meadowGrass(x,z,h)
      patch(x,z,h,h,36,2.45)
    }
  })
}
