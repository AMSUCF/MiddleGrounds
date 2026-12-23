import type {Parts,XYZ} from './batch'
import {trees,allowed,clearPath,inside,hardscape,onWater,onDock} from './grounds'
import {floweringShrub,lowFlowers} from './flowers'
import {cycad,windowBed} from './window-bed'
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
      const len=h*(.65+rand()*.59)
      part('grass',pick(colors),x+jitter(h*.13),y,z+jitter(h*.13),
        w*h,len,len*(.43+rand()*.42),j*2.4,rand()*.64-.25)
    }
  }
  function bush(x:number,z:number,r:number,colors=green,y=0){
    // The longer shoots carry pairs of offset leaves up to their tips,
    // leaving air inside the shrub. Vary habit across groups, keeping the
    // rosettes and strap-leaved plants distinct from the woody growth.
    // Lower companion planting beneath the staked cherry, leaving the
    // young tree, its name tag and tie visible from the path.
    if(y===0)r=Math.min(r,Math.max(3.9,Math.hypot(x-812,z-782)*.881),
      Math.max(3.01,Math.hypot(x-678,z-854)*.653),Math.max(1.976,Math.hypot(x-623,z-940)*.617),
      Math.max(4,Math.hypot(x-358,z-798)*.71),Math.max(2.3,Math.hypot(x-412,z-835)*.588))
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
  function meadowGrass(x:number,z:number,h:number){
    blades(x,0,z,h,.022,[...green,...dry],74)
    for(let k=0;k<22;k++){
      const a=k*2.4,l=rand()*h*.81,b=h*(.89+rand()*.6)
      const end:XYZ=[x+l*Math.sin(a),b,z+l*Math.cos(a)]
      bar(0xa09d51,[x,0,z],end,.044,true)
      part('grass',pick([0xe2c69f,0xc48d79,0xd6b38e]),...end,.28,h*.37,h*.17,a,.36)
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
        for(const side of [0,pi])leaf(pick(green),...at(.095+j*.071),(1.974+rand())*(small?.329:1),(4.44+rand()*2.12)*(small?.321:1),u+side,1+jitter(.554),'herb')
      }
      if(x===773&&!i)parts.frame('spike',...at(.87),10.2,1.45,.284)
      for(let j=0;j<19;j++){
        const yaw=j*2.3999+i,a=at(1-j*.0142)
        const d=.209+.49*j/19+.253*rand(),lift=.337+.38*rand()
        const node:XYZ=[a[0]+d*Math.sin(yaw),a[1]+lift,a[2]+d*Math.cos(yaw)]
        bar(0x9b2526,a,node,.088,true)
        if(j<6)part('petal',color,...node,.091,.153,.102,yaw,.253)
        else{
          const tip:XYZ=[node[0]+.651*Math.sin(yaw),node[1]+.333,node[2]+.651*Math.cos(yaw)]
          bar(color,node,tip,.094)
          part('star',small?color:0xdd351c,...tip,small?.462:.254,.248,.572,yaw,.6)
          part('petal',0xf38449,...tip,.084,.071,.09)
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
  function moss(x:number,y:number,z:number,h:number){
    for(let i=0;i<9;i++){
      const u=x+jitter(2.3),v=z+jitter(2.1)
      const byHare=Math.hypot(u-412,v-836)<8.5
      const length=Math.min(h*(.39+rand()*.7),byHare?Math.max(y-12,2):Infinity)
      const c=pick([0x818473,0xb7b39e,0x949781])
      let prev:XYZ=[u,y,v]
      for(let j=1;j<=5;j++){
        const p:XYZ=[u+jitter(.83),y-length*j/5,v+jitter(.84)]
        bar(c,prev,p,.24-j*.022,true)
        if(j%2)leaf(c,...p,.48,length*.23,rand()*6,2.87)
        prev=p
      }
    }
  }
  for(const [x,z,h,r] of trees){
    const pine=x===462||x===474,cypress=x===494,straight=pine||cypress,multi=x===802
    const bark=pine?0x554136:multi?0x985e3d:0x57493c
    const base=h*(straight?.74:multi?.12:.29)
    for(let j=0;j<8;j++)bar(bark,[x,10,z],[x+Math.cos(j*.79)*9,.26,z+Math.sin(j*.79)*9],1.9,true)
    const girth=multi?3:straight?4.1:5.75
    part('bark',bark,x,base*.49,z,girth,base*1.02,girth,x*.761)
    for(let j=0;j<28;j++){
      const a=j*2.4,radius=multi?2.92:straight?4:5.62
      const at=(t:number):XYZ=>[x+Math.sin(a)*radius*(1-.407*t),base*t,z+Math.cos(a)*radius*(1-.407*t)]
      bar(j%2?bark:0x45372d,at(rand()*.4),at(.52+rand()*.48),.16+rand()*.19,true)
    }
    for(let i=0;i<10;i++){
      const a=i*2.4,d=(.47+rand()*.53)*r
      const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d
      const t=multi?base+26:base+rand()*h*.19,midX=x+(u-x)*(multi?.16:.48),midZ=z+(v-z)*(multi?.16:.48)
      const top=Math.max(t+4,h*(.66+rand()*.34))
      bar(bark,[x,base*.83,z],[midX,t,midZ],straight?1.15:2.55,true)
      bar(bark,[midX,t,midZ],[u,top,v],1.45,true)
      if(!straight&&!multi){
        moss(midX,t,midZ,13+rand()*19)
        if(i%2===0)moss((x+midX)/2,(t+base*.83)/2,(z+midZ)/2,8+rand()*14)
      }
      for(let k=0;k<7;k++){
        const X=u+jitter(.3*r),Z=v+jitter(.3*r),Y=top+jitter(.09*h)
        ball(pick(k%2?dark:green),X,Y,Z,r*.39,r*.22,r*.35)
        for(let j=0;j<12;j++){
          const a=j*2.4
          leaf(pick(j%2?dark:green),X+Math.sin(a)*r*.28,Y-r*.12,Z+Math.cos(a)*r*.28,
            r*.15,r*(.14+rand()*.18),a,1.39+rand())
        }
        if(k%3===0&&!straight)moss(X,Y-r*.14,Z,rand()*24+10)
      }
    }
  }
  // Looping silver filaments and narrow rosettes attached to forks.
  for(const [x,z] of [[388,508],[450,377],[390,837],[866,400],[802,535],[302,1186]]){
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
  const clearings=[[511,325,9],[474,316,7],[412,812,5],[747,248,5],[841,544,6],[417,533,17],[337,984,4],[356,722,12],[413,667,10],[480,323,11],[412,838,8],[443,462,4],[445,472,23],[438,558,20],[872,664,15],[810,606,39],[841,295,23],[815,574,22],[805,841,21]]
  function border(points:number[][],spread:number,dense=false){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i]
      const len=Math.hypot(a-x,b-z)
      for(let j=0;j<len;j+=dense?1.97:3.1)for(const s of [-1,1]){
        const d=s*(10+rand()*spread)
        const X=x+((a-x)*j-(b-z)*d)/len,Z=z+((b-z)*j+(a-x)*d)/len
        if(!allowed(X,Z)||clearPath(X,Z)||(Z>920&&Z<996&&X>681)||clearings.some(([u,v,r])=>(X-u)**2+(Z-v)**2<r*r)||hardscape.some(p=>inside(X,Z,p,4)))continue
        const distance=Math.abs(d)
        if(distance>20&&rand()>.52)bush(X,Z,6+rand()*(dense?13:8),rand()<.6?dark:green)
        else if(rand()<.57)blades(X,0,Z,3.4+rand()*8,rand()<.79?.067:.18,rand()<.18?dry:green,17)
        else for(let k=0;k<24;k++)leaf(pick(green),X+jitter(4),0,Z+jitter(4),1.34,1.4+rand()*2,k*2.4,.33+rand())
      }
    }
  }
  border(loop.route.slice(1,14),35,true)
  border(loop.route.slice(29,44),33,true)
  border(front.route.slice(18,26),32)
  border([[292,1046],[303,940],[309,820],[342,775]],21,true)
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
  for(const [x,z] of [[399,593],[427,644],[434,623],[410,487],[435,442],[445,414],[470,391],[494,420],[459,345],[507,305],[471,236],[485,232],[495,239],[543,256],[581,245],[617,259],[644,263],[678,239],[758,236],[765,254],[795,246]]){
    bush(x,z,11+rand()*11,z>325?green:dark)
  }
  bush(381,616,19,cool)
  for(let i=0;i<460;i++)leaf(pick(green),406+jitter(14),.05,518+jitter(23),1.57,1.8+rand(),rand()*tau,.5+rand())
  for(const [x,z] of [[394,470],[407,453],[426,424],[411,491],[450,414],[461,345],[470,303],[516,233],[563,236],[546,223],[845,256],[824,264],[686,223],[686,244],[760,236],[636,241],[681,214],[865,280],[460,273],[510,245],[422,458],[447,392]])palms(x,z,9+rand()*6)
  for(let i=0;i<15;i++){
    const x=442+jitter(8),z=462+jitter(8)
    const h=4.5+rand()*6
    bar(0x52853a,[x,0,z],[x,h,z],.086,true);blossom(x,h,z,0xfffef1,.52)
    for(let j=0;j<6;j++)leaf(pick(green),x,h*(.14+j*.11),z,.9,2.78,j*2.4,.97)
  }
  // The orange whorls are drawn from the December macro in closeups.ts.
  meadowGrass(516,291,14)
  for(let j=0;j<13;j++)blades(679+jitter(4),0,246+jitter(6),11,.081,dark,17)
  for(const [x,z] of [[640,252],[656,244],[666,254],[679,246],[680,245],[761,258],[767,265],[763,248],[761,274],[471,229],[505,254],[450,556],[456,546]])bush(x,z,9+rand()*6,dark)
  // Low cover also runs beneath the basin, across the clearing and
  // between the periodic clumps of blue-green leaves at the front.
  for(const [a,b,w,d] of [[433,553,22,17],[639,288,42,14],[667,961,72,6],[806,966,39,34],[853,919,17,37],[490,237,30,11],[838,379,21,21]]){
    for(let j=0;j<w*d*1.23;j++){
      const x=a+jitter(w),z=b+jitter(d)
      if(clearPath(x,z)||!allowed(x,z))continue
      leaf(pick(green),x,0,z,1.45,1.3+rand()*1.7,j*2.4,.5+rand())
    }
  }
  for(let j=0;j<17;j++)blades(597+jitter(26),0,218+jitter(7),24,.031,[...dry,...green],29)
  // Woodland and Food Forest.
  bar(0x765c42,[800,0,341],[800,56,341],3)
  for(let i=0;i<21;i++)leaf(0x695039,800,30+i,341,4,6,i*2.4,1.1)
  palms(800,341,17,56,green)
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
  blades(802,0,535,13,.2)
  blades(781,0,525,29,.034,green,83)
  fieldDetails(parts)
  parts.seeded(838,()=>{
    // The white rabbit sits among runners and larger opposite leaves.
    // Keep the paving outside the planting pocket.
    for(let i=0;i<9;i++){
      const a=i*.53-1.96
      const px=412+Math.sin(a)*7,pz=838+Math.cos(a)*6
      bush(px,pz,6+2*rand(),i%3?green:dark)
    }
    for(let j=0;j<4;j++){
      const x=405+j*4,z=843+(j%2)*2
      bar(0x895333,[x,0,z],[x-.67,11,z],.084)
      for(let k=1;k<=8;k++)for(const side of [0,Math.PI])leaf(pick(dark),x-.074*k,k*1.34,z,1.776,3.45,j+k*1.57+side,1.57,'herb')
    }
  })
  // The low potted sage and its counterpart by the terrace have long,
  // widely spaced scarlet lips. The dense firespikes stand farther south.
  for(const [x,z] of [[808,614],[360,934]]){
    const pot=x===808
    for(let i=0;i<(pot?6:10);i++){
      const u=pot?x-4.5+(i%3)*3.66:x+jitter(4.78)
      const v=pot?z-3+Math.floor(i/3)*3.84:z+jitter(4.22),y=pot?2.528:0
      if(pot){
        part('pot',0x2c302a,u,1.4,v,1.741,2.8,1.741)
        part('disc',0x3d291e,u,2.54,v,1.494,.109,1.494)
      }
      for(let j=0;j<3;j++){
        const h=5.931+rand()*6.45,dx=jitter(1.684),dz=jitter(1.719)
        const at=(t:number):XYZ=>[u+dx*t,y+h*t,v+dz*t]
        bar(0x598339,at(0),at(1),.063,true)
        if(j===0||i%2===0&&j===2)continue
        if(i===2&&j===1)parts.frame(pot?'red-pots':'sage',...at(.65),pot?17.74:8.916,pot?2.75:.583,.546)
        for(let m=0;m<6;m++)for(const s of [0,pi]){
          const a=s+j*2.4+m*1.613
          leaf(pick(green),...at(.055+.112*m),1.68-m*.121,2.531-m*.165,a,1.37+jitter(.334),'herb')
        }
        for(let k=0;k<6;k++){
          const f=k/6,a=j*2.4+2.8*k,g=at(.655+.345*f),len=1.165-.376*f
          const lip:XYZ=[g[0]+len*Math.sin(a),g[1]+.39,g[2]+len*Math.cos(a)]
          bar(0xdf2731,g,lip,.069,true)
          part('spoon',0xf33130,...lip,.477,.412,.608,a,.721)
          part('lily',0xe32522,...lip,.263,.411,.352,a,-.816)
        }
      }
    }
  }
  edibleGarden(parts,bush)
  // Front beds and low foliage.
  for(const [x,z] of [[594,949],[583,929],[589,966],[341,960]]){
    bush(x,z,12,dark)
    parts.seeded(x*71,()=>floweringShrub(parts,x,z))
  }
  cycad(parts,711,949,13.88)
  parts.frame('coontie',711,6.777,949,20.892,.17,1.003)
  for(const [x,z] of [[697,952],[720,939],[701,938],[687,952],[722,950]])cycad(parts,x+jitter(2),z+jitter(2),10.7)
  for(let i=0;i<4;i++)cycad(parts,384+jitter(8),1034+jitter(6),11)
  parts.seeded(3724,()=>lowFlowers(parts))
  const bluish=[0x52776e,0x547571,0x779589,0x619381]
  for(let j=0;j<13;j++)blades(714+j*3,0,946+jitter(6),10,.064,bluish,44)
  for(let i=0;i<14;i++)blades(663+i*5,0,911+jitter(7),8,.055,dark,39)
  for(let j=0;j<16;j++)blades(587+jitter(10),0,872+j*5,8,.062,dark,28)
  bush(592,875,11,dark);bush(716,906,9)
  for(const [x,z] of [[681,858],[695,857],[712,861],[728,862],[748,866],[612,852],[608,877],[619,887],[599,883]])bush(x,z,12,dark)
  spikes(747,920,18,0xcd2b39);spikes(639,948,13,0xca3328)
  parts.seeded(22427,()=>windowBed(parts))
  for(let j=0;j<15;j++)meadowGrass(234+jitter(14),1180+jitter(19),11+rand()*5)
  for(let j=0;j<10;j++)meadowGrass(292+jitter(16),1044+jitter(12),10+rand()*7)
  // Silver groundcover follows the street side of the sidewalk.
  for(let i=0;i<3800;i++){
    const x=232+rand()*166,z=1201-.52*(x-232)+rand()*21
    if(allowed(x,z)&&!clearPath(x,z))leaf(pick(cool),x,0,z,1.95,2+rand(),i*2.4,.65+rand())
  }
  bar(0x454439,[317,0,942],[317,32,942],.85)
  for(let j=0;j<34;j++){
    const x=317+jitter(17),z=942+jitter(15)
    bush(x,z,6,green,26)
    for(let k=0;k<5;k++){
      const u=x+jitter(3),v=z+jitter(3),length=8+rand()*18
      bar(0x425027,[u,28,v],[u,28-length,v],.13,true)
      for(let i=0;i<length;i+=1.28)leaf(pick(dark),u,28-i,v,1.86,3.15,k+i*2.4,2.28)
    }
  }
  for(let j=0;j<7;j++){
    const x=345+jitter(5),z=975+jitter(5),h=12+rand()*12
    bar(0x923d32,[345,0,975],[x,h,z],.19,true)
    for(let k=0;k<9;k++)leaf(pick([0x8d9b4c,0x7e8134,0xaa6443]),x,h,z,2.1,5.3,k*2.4,1.65)
  }
  blades(362,0,878,9,.27);meadowGrass(416,881,17)
}
