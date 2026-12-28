import * as T from 'three'
import {front} from '../model'
import {archAt,wireGrid} from './bed-layout'
import {orchidSpray} from './flowers'
import type {Parts,XYZ} from './batch'
import {grade,heights,onDock,onWater,waterY,shoreline} from './grounds'

const tau=Math.PI*2,ink=0x282c2c,stem=0x527333,ochre=0xce8725
const green=[0x3c6536,0x506f31,0x748e45,0x57853b],earth=[0x583927,0x614532,0x3c3322]

// Small dated details share the plant batches and distance culling of
// the rest of the tour. No source photographs are used as geometry.
export function albumDetails(p:Parts){
  const {part,bar,box,rand,leaf,level}=p
  const jitter=(r:number)=>(2*rand()-1)*r
  function flower(x:number,y:number,z:number,r:number,c:number,n=12,eye=0x793f24,tiers=1){
    for(let j=0;j<tiers;j++)for(let k=0;k<n;k++){
      const a=k*tau/n+j*.48
      part('ray',c,x,y+j*.06*r,z,r*(n<7?.92:.52),.44*r,r*(1.04-j*.14),a,.22-j*.19+jitter(.127),jitter(.18))
    }
    part('petal',eye,x,y+.102*r,z,.347*r,.205*r,.347*r)
    for(let k=0;k<9;k++){
      const a=k*tau/9
      part('petal',k%2?ochre:0xf9bf24,x+.274*r*Math.sin(a),y+.224*r,z+.274*r*Math.cos(a),r*.065,r*.087,r*.068)
    }
  }
  function tuft(x:number,y:number,z:number,h:number,n:number,width=.086){
    for(let j=0;j<n;j++){
      const d=h*(.51+rand()*.61),a=j*2.4
      part('grass',j%17===0?0xb99663:green[j%4],x+jitter(.048*h),y,z+jitter(.05*h),d*width,d,d*.88,a,jitter(.38))
    }
  }
  function patch(x:number,z:number,h:number,c:number,n:number,r:number,spread:number){
    for(let j=0;j<n;j++){
      const a=j*2.4,d=Math.sqrt(rand())*spread
      const u=x+d*Math.sin(a),v=z+d*Math.cos(a),k=h*(.52+rand()*.62)
      const baseX=x+(u-x)*.72,baseZ=z+(v-z)*.72
      bar(stem,[baseX,0,baseZ],[u,k,v],.083,true)
      for(let i=0;i<6;i++){
        const t=.19+i*.11
        const px=baseX+(u-baseX)*t,pz=baseZ+(v-baseZ)*t
        const y=(1-t)*grade(baseX,baseZ)+t*(k+grade(u,v))-grade(px,pz)
        const big=c===0xff651a,angle=a+i*2.4,bend=1.245+jitter(.379)
        const len=Math.min(k*.324,big?4.027:4.8)
        leaf(green[i%4],px,y,pz,Math.min(k*.141,big?2.892:2.25),len,angle,bend,
          big?i<4?'heartleaf':'toothed':undefined)
        if(big&&i<4&&i%2===0)p.seeded(j*73+i,()=>{
          for(const side of [-1,1])
            leaf(green[i%4],px,y,pz,len*.31,len*.584,angle+side*.511,bend+.083,'toothed')
        })
      }
      if(c===0xff651a){
        if(!j)p.frame('orange-rays',u+.293,k+.183,v-.07,8.285,.842,.565,.539,.955)
        for(let n=0;n<14;n++)part('spoon',[0xff5b09,0xea490c,0xf9741b,0xfa480c][(j+n)%4],u,k,v,r*(.45+.07*Math.cos(n*7)),.61,r*(.926+.086*Math.sin(n*9)),n*tau/14-.059*Math.sin(j+n),.211+jitter(.208),.191*Math.cos(n*3.38+j))
        part('bud',0xde6b19,u,k+.111,v,.57,.262,.57)
        for(let n=0;n<35;n++){
          const angle=n*2.4,d=.523*Math.sqrt(n/35)
          part('petal',n%3?0xc6560b:0xd87c0e,u+d*Math.sin(angle),k+.339-.54*d*d,v+d*Math.cos(angle),.066,.161,.069)
        }
        p.seeded(84173+j,()=>{
          for(let m=0;m<87;m++){
            const a=m*2.399,d=.53*Math.sqrt(m/87)
            const x=u+d*Math.sin(a),z=v+d*Math.cos(a),y=k+.388-.524*d*d+jitter(.052)
            const tip:XYZ=[x+d*.235*Math.sin(a),y+.131,z+d*.235*Math.cos(a)]
            bar(m<27?0xd9600c:0xff9414,[x,y-.078,z],tip,.022,true)
            part('petal',m<27?0xff9921:0xffc827,...tip,.047,.036,.049,a,.34)
          }
          for(let m=0;m<10;m++)leaf(0x436821,u,k-.418,v,.336,.748,m*.628,.918,'leaf')
        })
      }else flower(u,k,v,r,c,12,0x733714)
    }
  }
  function pot(x:number,y:number,z:number,r:number,c:number){
    level(z<360?heights.pool:grade(x,z),()=>{
      part('pot',c,x,y+r*.721,z,r,r*1.44,r)
      part('disc',c,x,y+r*1.372,z,r*1.058,.187*r,r*1.058)
      part('disc',0x312a1d,x,y+1.473*r,z,r*.937,.05,r*.937)
      for(let i=0;i<20;i++){
        const a=i*2.399,d=rand()*.83*r
        part('petal',earth[i%3],x+d*Math.sin(a),y+r*1.49,z+d*Math.cos(a),r*.1,.082,r*.088)
      }
      tuft(x,y+r*1.49,z,r*3.18,20,.119)
    })
  }

  // The April lake view shows loose groups of flowers among notched
  // pads, several bronze pads and fine stems just below the surface.
  level(0,()=>{
    for(const [x,z] of [[720,108],[714,116],[692,102],[663,131],[619,174],[642,152],[705,27],[737,42],[648,90],[611,159],[577,154],[672,105],[711,172],[700,184],[756,30],[813,188]]){
      if(onDock(x,z)||!onWater(x,z))continue
      if(x===720&&z===108)p.frame('water-lily',x,waterY+.386,z,3.581,3.33,.447,.121,1.131,2.39)
      const y=waterY+.181,r=1.48+rand()*.61
      for(let i=0;i<4;i++)for(let j=0;j<9;j++){
        const a=j*tau/9+i*.398+.059*Math.sin(j*47+i*7)
        const length=r*(1.067-.117*i)*(.983+.059*Math.cos(3.517*j+i))
        const tilt=[.09,-.148,-.514,-.961][i]+(i?.159:.045)*Math.sin(j*11.335+i)
        const base=.073+.053*i
        part('ivory',[0xece9d2,0xfff9ec,0xfffdf9,0xfffff9][i],x+base*Math.sin(a),y+.047*i-(i===0?.11:i===1?.031:0),z+base*Math.cos(a),
          r*(.502-.04*i),r*(i?.671:.479),length,a,tilt,-.073+.169*Math.cos(5.18*j+i))
      }
      for(let i=0;i<31;i++){
        const a=i*2.4,f=Math.sqrt((i+1)/31),u=r*.267*f*Math.sin(a),v=r*.267*f*Math.cos(a)
        const tip:XYZ=[x+u*1.205,y+r*(.546+.051*f+jitter(.068)),z+v*1.205]
        const bent:XYZ=[x+u*.963,tip[1]-.211,z+v*.963]
        bar(0xffb01c,[x+.41*u,y+.085,z+.41*v],bent,.038)
        bar(0xffdc25,bent,tip,.029)
        part('bud',0xffd532,...tip,.032,.086,.036,a,.371)
      }
      if(x===720&&z===108)p.seeded(720108,()=>{
        // A small dark visitor rests along an outer petal in the photograph.
        // Honey-colored filaments sit deep in the cup, only their
        // tips lit. A paler ring of stamens curves in front of them.
        for(let k=0;k<29;k++){
          const a=2.399*k,d=r*.246
          const b:XYZ=[x+d*Math.sin(a),y+.609+jitter(.057),z+d*Math.cos(a)]
          const c:XYZ=[x+d*.801*Math.sin(a),y+.823+jitter(.099),z+d*.801*Math.cos(a)]
          bar(0xe99d0f,[x+.11*Math.sin(a),y+.13,z+.11*Math.cos(a)],b,.035)
          bar(0xffb000,b,c,.033,true)
          part('bud',k%3?0xffce28:0xffb213,...c,.031,.078,.04,a,-.36)
        }
        const dx=x+.846,dz=z-.52,h=y+.527
        part('bud',0x392910,dx,h,dz,.037,.046,.082,.627)
        part('bud',0x292421,dx+.039,h+.027,dz+.057,.03,.033,.039)
        for(const side of [-1,1]){
          part('lily',0x958771,dx,h+.027,dz,.059,.079,.106,3.621+side*.531,-.427)
          for(let i=0;i<3;i++)bar(0x31211a,[dx,h,dz],[dx-.076+.068*i,h-.097,dz+side*.123],.006,true)
        }
      })
      if(onWater(x-4,z+3)&&!onDock(x-4,z+3))
        part('pad',rand()<.3?0x996634:0x778845,x-(x===720?7.39:4),waterY+.039,z+(x===720?12:3),2.74,1,2.51,rand()*tau)
    }
  })
  // Brown waterline, tufts and pale seed stems pick out the two inlets.
  for(let u=492;u<873;u+=3.9){
    if(u>684&&u<755)continue
    // The return of the dock extends over the old waterline. Continue
    // this clump in the inlet along its west edge instead of through it.
    const x=u>=663&&u<=684?u-31:u
    const z=shoreline(x)+rand()*6
    if(u>611&&u<663||u>797&&u<823)continue
    tuft(x,0,z,6+rand()*6,11,.043)
    for(let j=0;j<3;j++){
      const top:XYZ=[x+jitter(2),7+rand()*7,z+jitter(1.73)]
      bar(0x8f8d47,[x,0,z],top,.046,true)
      part('petal',0xbea777,...top,.087,.74,.104)
    }
  }
  // Purple flowers in two ranks of broad leaves left of the dock.
  for(let j=0;j<8;j++){
    const a=j*2.4,d=j?3.31+rand()*2.81:0
    const x=690.1+Math.sin(a)*d,z=257+Math.cos(a)*d,h=14.12+rand()*4.3
    if(!j)p.frame('purple-fans',x,h-.308,z,9.693,-.097,.774,.572,1.017)
    // Flat overlapping blades emerge in two ranks from a common base.
    for(let i=-8;i<=8;i++){
      const dir=i<0?Math.PI:0
      const length=h*(.95-.029*Math.abs(i)+jitter(.109))
      const theta=a+dir+jitter(.171)
      const angle=Math.sin(theta)*length>701-x?-theta:theta
      part('lance',[0x557844,0x4d753a,0x669544,0x446345,0x4d7549][(i+8)%5],x,.1,z,1.38,length,length*.54,
        angle,.106*Math.abs(i)-.11,jitter(.064))
    }
    bar(stem,[x,0,z],[x,h,z],.088,true)
    leaf(0x5a8042,x,h-2,z,.559,2.21,a,.29)
    const next:XYZ=[x+.774,h-.286,z-.218]
    bar(stem,[x,h-2.32,z],next,.06,true)
    part('bud',0x66548c,...next,.216,.607,.227,a,.411)
    p.seeded(4483+j,()=>{
      for(let k=0;k<3;k++){
        part('lily',k%2?0x62804c:0x598138,next[0],next[1]-.41,next[2],.382,.482,.79,a+2.09*k,-1.152,.03)
        part('lance',0x5c793d,x,h-.433,z,.33,1.418,.761,k*2.086,.91)
      }
    })
    for(let k=0;k<3;k++){
      const dir=k*tau/3+j
      part('fall',0xffffff,x,h,z,1.248,.629,1.698,dir,.401,.032)
      part('standard',0xffffff,x,h+.078,z,.842,.733,1.048,dir+.868,-.871,.119)
      part('lily',0xf1cbb5,x,h+.074,z,.234,.285,.785,dir,-.72,.034)
    }
    part('bud',0xedc883,x,h+.107,z,.193,.211,.194)
  }
  // Timber-mounted metal box to the right of the dock. The taller,
  // pale green cabinet by the boundary fence is a separate object.
  level(grade(748,248),()=>{
    box(0x765440,748,13.42,248,1.84,27,1.81)
    box(0x727f81,748,13.14,250,5.07,7.4,2.89)
    box(0xadb6b5,748,16.95,250,5.55,.45,3.12)
    box(0x98a6a7,748,13.09,251.54,4.75,7.03,.27)
    box(ink,749.79,12.51,251.83,.37,.79,.3)
    for(const i of [-1,1]){
      bar(0xd1d0c6,[748+i*.81,-1,249.8],[748+i*.81,9.57,249.8],.346)
      part('pole',0x737876,748+i*.81,8.56,249.8,.48,.42,.48)
    }
  })
  level(heights.pool,()=>{
    for(const [x,z,r,c] of [[630,342,3.4,ink],[636,336,3.46,ink],[631,327,4.44,0x507154],[642,326,3.71,0x337c8d]])
      pot(x,0,z,r,c)
    for(const [x,z] of [[630,342],[636,336],[631,327],[642,326]]){
      const k=x<638?0xcc2738:0xd1b769
      for(let i=0;i<8;i++){
        const y=8+rand()*11,u=x+jitter(3),v=z+jitter(2)
        bar(stem,[x,4,z],[u,y,v],.112)
        for(let j=0;j<5;j++)leaf(green[j%4],u,y-j,v,1.05,2.26,j*2.39,1.03)
        flower(u,y,v,.75,k,5,0xffbd42)
      }
    }
  })
  // Orchid sprays on the inside of the pool screen. The freckled flowers
  // have five rounded segments and a darker protruding lip.
  for(const [x,z] of [[722,396.48],[707,396.03],[693,395.58],[601,392.41]]){
    const gold=x===722||x===601
    bar(ink,[x,39.78,z-1.583],[x,19,z],.064)
    for(let j=0;j<13;j++){
      const a=j*2.399
      part('grass',green[j%4],x,19,z,1.07,6+j%3,7,a,.86)
      let prev:XYZ=[x,19,z]
      for(let k=1;k<=5;k++){
        const end:XYZ=[x+Math.sin(a+k),19-k*(1.52+.05*j),z+Math.cos(a+k*.44)]
        bar(0xb8b6a1,prev,end,.053);prev=end
      }
    }
    orchidSpray(p,x,z,gold)
  }

  // Stabilize each group independently when the size of a spray changes.
  p.seeded(2802687793,()=>{
    // In the April view, small black pots follow the flare of the reddish
    // trunks. Long strap leaves also grow in the tree fork itself.
    for(let i=0;i<12;i++){
      const a=i*.489,r=i%3===0?2.64:1.69,d=8+1.32*Math.sin(3*a)
      pot(802+d*Math.sin(a),0,535+d*Math.cos(a),r,i%2?ink:0x373938)
    }
    for(let i=0;i<6;i++)tuft(802+2.3*Math.sin(i),10+i*2.4,535+2.3*Math.cos(i),9,14,.049)
    patch(841,544,23,0xff651a,21,1.47,8.3)
    patch(785,484,13,0xfbd743,9,1.11,6.2)
    for(const x of [798,802,805])for(let i=0;i<13;i++){
      const u=x+jitter(1.24),z=536+jitter(2.3)
      bar([0xbb7756,0xdbc7a0,0x82442e][i%3],[u,1,z],[u+jitter(1.47),12+rand()*16,z+jitter(1.39)],.137,true)
    }
  })
  p.seeded(269262542,()=>habitatDetails(p,flower,tuft))
  p.seeded(2188341083,()=>frontDetails(p,flower,tuft))
}
type Flower=(x:number,y:number,z:number,r:number,c:number,n?:number,eye?:number,tiers?:number)=>void
type Tuft=(x:number,y:number,z:number,h:number,n:number,width?:number)=>void

function habitatDetails(p:Parts,flower:Flower,tuft:Tuft){
  const {part,bar,box,leaf,rand}=p
  const jitter=(r:number)=>(rand()*2-1)*r
  // White terminal heads on forked gray stems immediately above the
  // terracotta face. The two plants can be seen together in May.
  for(let i=0;i<9;i++){
    const a=i*2.4,h=10+rand()*15,x=474+Math.sin(a)*7,z=316+Math.cos(a)*6
    // Keep the fork behind the open pot. On the low stems, stop the
    // forward reach at the outside of the terracotta rim.
    const base:XYZ=[474,0,316]
    const fork:XYZ=[x,h,Math.min(z,316.14+(h-10)*.583)]
    bar(0x71644a,base,fork,.24,true)
    for(let j=0;j<5;j++){
      const u=x+jitter(3.22),y=h+jitter(2),v=fork[2]+jitter(3)
      bar(0x785c48,fork,[u,y,v],.136,true)
      for(let k=0;k<4;k++)for(const side of [0,Math.PI]){
        const t=k/4
        leaf(k%2?0x497052:0x64865c,x+(u-x)*t,h+(y-h)*t,fork[2]+(v-fork[2])*t,2.265,4.23,k*1.496+side,.943+rand()*.369,'wax')
      }
      if(j%3===1)for(let k=0;k<11;k++){
        const theta=k*2.4,d=Math.sqrt(k/11)*1.283
        const tip:XYZ=[u+Math.sin(theta)*d,y+1.869-d*.481,v+Math.cos(theta)*d]
        bar(0x7d945a,[u,y,v],tip,.056,true)
        if(i===1&&j===1&&!k)p.frame('white-cluster',...tip,5.438,1.253,.769,.516,.782)
        if(k%5===2)part('bud',0xeeeacf,...tip,.263,.393,.261)
        else for(let m=0;m<5;m++){
          const a=m*tau/5+theta
          part('star',0xfffcfa,...tip,.474,.547,.687,a,.498+.138*Math.cos(a))
          part('spoon',0xf4f3e4,...tip,.197,.531,.297,a+.14,-1.126)
          p.seeded(119+m,()=>{
            const q:XYZ=[tip[0]+.141*Math.sin(a),tip[1]+.223,tip[2]+.141*Math.cos(a)]
            part('bud',0xe6d9ba,...q,.066,.143,.069,a,.521)
            if(!m)part('bud',0xb6a367,tip[0],tip[1]+.173,tip[2],.102,.096,.109)
          })
        }
      }
    }
  }
  // Looking down across the folded legs also picks up the yellow flowers
  // behind her right shoulder and the dense low stems on the other side.
  p.frame('frog',511,7.673,325.518,20.971,-1.813,.591,.469,.821)
  p.seeded(510549,()=>{
    for(let i=0;i<5;i++){
      const x=513.747+jitter(1.7),z=329.264+jitter(2.71),h=11.293+rand()*4.137
      const q:XYZ=[x,h,z]
      bar(0x5c8438,[x-.719,0,z+1.34],q,.197)
      for(let j=0;j<6;j++){
        const t=.087+.134*j
        leaf(j%2?0x497461:0x3d6650,x-.719*(1-t),h*t,z+1.34*(1-t),3.174,6.62,j*2.95,.817,'spiral')
      }
      for(let j=0;j<6;j++){
        const a=j*2.396
        const end:XYZ=[x+1.126*Math.sin(a),h+.663*j-1.174,z+1.096*Math.cos(a)]
        bar(0x85a341,[x,h+Math.max(0,.664*j-1.982),z],end,.101,true)
        if(!j)bar(0x6d893a,q,[x,h+2,z],.136,true)
        if(j===5||j===3&&i%2)part('bud',0xc0a128,...end,.249,.881,.251,a,.473)
        else for(let k=0;k<5;k++){
          part('saucer',[0xffce18,0xffbb0e,0xffdf36][k%3],...end,1.17,1.711,1.239,a+k*1.256,-.451+jitter(.57),-.261)
          part('spoon',0xff8f08,...end,.278,.466,.849,a+1.272*k,-.758)
        }
      }
    }
    for(let j=0;j<16;j++){
      const x=512.41+jitter(3.193),z=317.943+jitter(3.191),h=6+rand()*10
      const top:XYZ=[x+jitter(2.54),h,z+jitter(1.261)]
      bar(0x786542,[x,0,z],top,.163,true)
      for(let k=0;k<10;k++){
        const t=.14+k*.093
        for(let v=0;v<4;v++)
          leaf(k%2?0x466733:0x35592c,x+(top[0]-x)*t,h*t,z+(top[2]-z)*t,.59,2.551,k*2.6+1.571*v,.686+rand())
      }
    }
  })
  p.seeded(2318145627,()=>{
    for(let j=0;j<28;j++){
      const a=j*2.4,r=6+rand()*6
      if(Math.sin(a)<-.61)continue
      tuft(511+Math.sin(a)*r,0,325+Math.cos(a)*r,2+rand()*5,18)
    }
    // A low mat creeps up to the pebbles on each side of the irregular stones.
    for(let i=0;i<68;i++){
      const z=493+rand()*69,x=415+(i%2?1:-1)*(12+rand()*8)
      for(let j=0;j<16;j++)leaf(green[j%4],x+jitter(2.4),.12,z+jitter(2.4),1.01,1.76+rand(),j*2.4,rand()+.42)
      if(i%4===0)flower(x,2.34,z,.367,0xe94126,5)
    }
    // Red tubes and deep green leaves behind the zebra longwing.
    for(let i=0;i<14;i++){
      const u=450+jitter(8),z=415+jitter(9),h=15+rand()*12
      // The photographed tip is carried on the flower model. Keep
      // full-sized sprays behind it instead of slicing a tube in half
      // with the macro lens.
      const x=Math.min(u,456-Math.sqrt(Math.max(0,5.32**2-(z-413)**2)))
      bar(0x895345,[450,0,414],[x,h,z],.236,true)
      for(let j=0;j<5;j++)for(const side of [0,Math.PI]){
        const t=(h-j*1.86)/h
        leaf(green[j%4],450+(x-450)*t,h*t,414+(z-414)*t,2.64,4.87,side+j*1.56,.98,'wax')
      }
      for(let j=0;j<9;j++){
        const a=j*2.4,dx=Math.sin(a),dz=Math.cos(a)
        const base:XYZ=[x+dx*2,h-.5+jitter(2),z+dz*2]
        bar(0xb24325,[x,h,z],base,.098)
        const len=1.464+.164*Math.sin(i*6.871+j*2.78)
        part('ember',0xfff5e4,...base,len,len,len,a,-.493+.25*Math.sin(j*4.46+i*.76))
      }
    }
    // Suspended board feeder beside the oak and the pale bed. The block
    // behind its black mesh is visible through the square openings.
    bar(ink,[397,0,770],[397,29,770],.189)
    for(let i=0;i<12;i++){
      const point=(a:number):XYZ=>[397+2.37-2.37*Math.cos(a),29+2.39*Math.sin(a),770]
      bar(ink,point(i*Math.PI/12),point((i+1)*Math.PI/12),.18)
    }
    const x=401.74
    for(const s of [-1,1]){
      bar(ink,[x,29,770],[x+s*3.28,25,770],.057)
      box(0xb1784e,x+s*3.1,21.45,770,.74,6.86,1.91)
    }
    box(0xb88356,x,17.67,769.1,6.89,14.4,.65)
    box(0xd5bc8f,x,21.4,770,5.51,5.62,1.46)
    for(const y of [18.21,24.77])box(0xcd9562,x,y,770.36,8.16,.79,3.84)
    for(let j=-3;j<=3;j++){
      box(ink,x+j*.945,21.42,770.919,.102,6.05,.13)
      box(ink,x,21.42+j*.94,770.92,6.04,.102,.129)
    }
    // The small sign is shown from the back by the feeder. Color and
    // board directions come from the earlier view facing the white fence.
    box(0x825b42,367,6,790,.648,12,.73)
    for(let i=0;i<5;i++){
      const c=i%2?0x779745:0x749ba8,y=3+i*1.91,s=i%2?1:-1
      box(c,367,y,790.53,9,.21+1.5,.38,0,0,.052*s)
      box(c,367+4.51*s,y+.213,790.53,1.24,1.24,.38,0,0,.785)
    }
    for(let i=0;i<17;i++)tuft(363+jitter(3.4),0,820+jitter(10),3.84,10)
  })
}

function frontDetails(p:Parts,flower:Flower,tuft:Tuft){
  const {part,bar,leaf,rand,box}=p
  const jitter=(r:number)=>(rand()*2-1)*r
  // Two stages of strawberry fruit hang below the rims, with a leafy
  // calyx and rows of tiny seeds sunk into the outside of each berry.
  const {pale:[px,pz],red:[rx,rz]}=front.towers
  const rim=front.towerRadius
  for(const [x,z,y,a] of [[px,pz+rim,15.29,0],[px+rim,pz,10.61,1.57],[rx-rim,rz,13.46,-1.56],[rx,rz+rim,19.59,0]]){
    const along=(t:number,d:number,h:number):XYZ=>[x+t*Math.cos(a)+d*Math.sin(a),y+h,z+d*Math.cos(a)-t*Math.sin(a)]
    for(const t of [-1,1]){
      const d=t<0?.684:1.098,h=t<0?-.511:-1.958,r=t<0?(x===px?.345:.423):.787
      if(t===1&&a===0&&x===px)p.frame('ripe-berry',...along(.189,d,-2.064),4.937,.094,.028,.636,1.021,2.282)
      if(t===1&&a===0&&x===rx)p.frame('tower-berries',...along(2.36,d,-5.92),14.61,.106,.237,.569,.969,1.221)
      const offset=x===px&&t<0?.146:t
      const end=along(offset,d,h),c=t<0?0xb6c548:0xe12328
      const lip=along(offset*.878,.526,.372)
      bar(stem,along(0,-1,.12),lip,.067,true)
      const elbow=along(offset*.983,d-.052,h*.226+.285)
      if(x===px)p.seeded(365+t,()=>bar(0x668331,lip,elbow,.045))
      bar(stem,x===px?elbow:lip,end,.042)
      part('berry',t<0?c:0xeb0b29,...end,r,r,r)
      if(x===px)p.seeded(1044+t,()=>{
        // The berries hang clear of the pale, wet pocket. A folded
        // brown leaflet sits on the right of the small green fruit.
        if(t<0){
          const node=along(-.62,.871,.372)
          bar(0x4c7029,along(.114,0,.23),node,.047)
          for(let j=-1;j<=1;j++)leaf([0x285525,0x254e23,0x376129][j+1],...node,1.914,2.484,a-1.287+1.219*j,j===0?2.381:1.649+j*.144,'strawberry')
          const joint=along(1.049,.849,.147)
          bar(0x93582c,lip,joint,.028)
          leaf(0x9b602a,...joint,.572,1.819,a+.836,2.473,'strawberry')
          const third=along(-1.998,.792,-2.116)
          bar(0x738032,node,third,.023,true)
          part('berry',0xd62515,...third,.343,.339,.338,.41,.079,.066)
          const q=along(-1.978,1.438,-1.951)
          bar(0x728a33,along(-1.718,.17,.137),q,.036,true)
          for(let j=0;j<3;j++){
            leaf([0x2b4828,0x355c2c,0x294521][j],...q,1.59,1.953,a-1.36+j*1.449,1.487+j*.182,'strawberry')
          }
        }else{
          const tip=h-2.16*r
          const dew=new T.Mesh(new T.SphereGeometry(.111,18,12),
            new T.MeshPhongMaterial({color:0xffeee0,specular:0xffffff,shininess:98,transparent:true,opacity:.313,depthWrite:false}))
          dew.scale.y=1.218
          p.place(dew,...along(.977,d,tip-.032))
          dew.castShadow=false
          part('round',0xfff6ed,...along(.931,d+.079,tip-.083),.023,.029,.012)
          part('round',0xff9c7c,...along(1,d+.072,tip-.011),.035,.021,.016)
        }
      })
      for(let j=0;j<9;j++)leaf(j%3?0x628332:0x789c48,...end,.348*r,1.221*r,j*tau/9,1.321+.279*Math.sin(j*7))
    }
  }
  // Keep the fruit at the aisle end of its wire panel when the bed turns.
  const tomatoes=front.beds.find(b=>b.kind==='tomato')!
  // Here +x points toward the exposed side of the grid and -z runs
  // along it. Grow the stems inside the rim, loop ties through the mesh.
  const grid=wireGrid(tomatoes)
  const stems=grid.v-2.41
  p.local(tomatoes.x,tomatoes.z,tomatoes.turn+90,()=>{
    for(let i=0;i<6;i++){
      const z=-12.85+i*5.14
      const vigor=[1,.839,.932,.746,.972,.816][i]
      let last:XYZ=[258,8,z]
      // Side shoots behind the fruit keep the mesh and black supports
      // visible between compound, rather irregular leaves.
      p.seeded(108816+i,()=>{
        for(let n=0;n<13;n++){
          const y=10+n*2.191*vigor,a=2.397*n+.621*i
          const shoot=(t:number):XYZ=>[258.5+4.25*t*Math.sin(a),y+1.2*Math.sin(t*4.57),z+6.21*t*Math.cos(a)]
          for(let j=1;j<=6;j++){
            const end=shoot(j/6)
            bar(0x748436,shoot((j-1)/6),end,.064-.004*j,true)
            for(const side of [-1,1]){
              const dir=a+side*(1.72-.13*j)
              const q:XYZ=[end[0]+.63*Math.sin(dir),end[1]+.196,end[2]+.66*Math.cos(dir)]
              bar(0x647834,end,q,.048,true)
              leaf(green[(n+j)%4],...q,.751+rand()*.631,1.979+rand(),dir,1.294+rand()*.679,'toothed')
            }
          }
        }
      })
      for(let j=0;j<10;j++){
        const a=j*2.4+i*1.359,h=9+j*2.97*vigor,end:XYZ=[259+Math.sin(a),h,z+Math.cos(a)*1.27]
        bar(stem,last,end,.217,true);last=end
        const u:XYZ=[end[0]+Math.sin(a)*5,h+1.12,end[2]+Math.cos(a)*5]
        bar(stem,end,u,.113,true)
        for(let k=0;k<6;k++)leaf(green[k%4],u[0]-Math.sin(a)*k*.66,u[1]-k*.174,u[2]-Math.cos(a)*k*.66,1.144,2.08,a+(k%2?1:-1),1.76)
        if((j+i%2)%3!==2||i===3&&j===7)continue
        // Ties, trusses and stages of ripening vary from cane to cane.
        // The cropped truss at the aisle end stays on the sunlit face.
        const side=(!i||(i+j)%3!==2)?1:-1
        const across=[.14,.75,-.88,1.22,-1.13,.317][i]
        const joint:XYZ=[259+side*2.34,h-.28,z+across]
        bar(stem,end,joint,.12,true)
        p.seeded(3100+100*i+j,()=>{
          const postX=259+grid.v-stems
          const col=Math.round((-z-grid.middle)*4/grid.half)
          const tie:XYZ=[postX,h-.32,-grid.middle-col*grid.half/4]
          if(h<grid.height+7.86){
            for(const side of [-1,1])bar(0x337577,[end[0]-.17,h,end[2]+side*.223],
              [tie[0],tie[1],tie[2]+side*.12],.068)
          }
        })
        let previous=joint
        const count=i?3+(i+j)%3:5
        for(let k=0;k<count;k++){
          const s=k%2?1:-1
          const node:XYZ=[joint[0]+.332*Math.sin(k+i),h-.38-.961*k,z+across+.136*k]
          const t:XYZ=[node[0]+side*(.5+.129*k),node[1]-.866,node[2]+s*(.792+.148*k)]
          if(!i&&j===8&&k===2)p.frame('fruit-truss',...t,13.416,.968,.312,.529,1.21)
          bar(0x6c8932,previous,node,.079)
          previous=node
          const top:XYZ=[t[0],t[1]+.792-.044*k,t[2]]
          bar(0x69812d,node,top,.073,true)
          const ripe=i?[0,2.08,4.53,2.32,3.84,1.37][i]-j*.119+.844*Math.sin(j*1.73+i):j*.612
          const stage=Math.min(5,Math.max(0,Math.round(ripe+rand()*1.51-k*.837)))
          const c=[0x80a233,0x98b447,0xc8c536,0xe99415,0xf33c16,0xd4270e][stage]
          part('tomato',c,...t,.814-.047*k,.839-.047*k,.806-.047*k,2.399*k)
          for(let l=0;l<5;l++)leaf(0x617234,...top,.216,.748,l*tau/5,1.317+.203*Math.sin(l*9),'lance')
        }
        for(let n=0;n<4;n++){
          const s=n%2?1:-1,tip:XYZ=[end[0]-.76-n*.617,end[1]+1.14-.81*n,end[2]+3.61*s]
          bar(0x6d8631,end,tip,.085,true)
          for(let k=0;k<7;k++){
            const f=(k+1)/7
            leaf(green[k%4],end[0]+f*(tip[0]-end[0]),end[1]+f*(tip[1]-end[1]),end[2]+f*(tip[2]-end[2]),
              1.281,k===6?2.65:1.856,s*1.32+k*Math.PI,1.031+jitter(.441),'strawberry')
          }
        }
      }
    }
  },259-stems,0,tomatoes.height-8.43)
  // Loop edging at the bend by the vines, blue flowers, fine white
  // sprays and the flat black tubing along the stones.
  const {edging}=front
  for(let j=0;j<edging.count;j++){
    const on=(a:number):XYZ=>{
      const [x,z]=archAt(edging,j+.5+.5*Math.cos(a))
      return [x,3.74*Math.sin(a),z]
    }
    for(let k=0;k<10;k++){
      bar(ink,on(k*Math.PI/10),on((k+1)*Math.PI/10),.114)
    }
  }
  const [lx,lz]=edging.lamp
  bar(ink,[lx,0,lz],[lx,5.943,lz],.214)
  part('cone',0x4d5151,lx,6.211,lz,2.101,.713,2.101)
  p.seeded(399922,()=>{
    part('disc',0x333b3c,lx,5.877,lz,2.1,.093,2.1)
    part('disc',0x424644,lx,6.544,lz,.852,.223,.852)
    part('disc',0x343132,lx,.324,lz,.892,.55,.892)
  })
  for(let j=0;j<12;j++){
    const x=369+jitter(.55),z=1058-j*5
    bar(ink,[x,.22,z],[369,.21,z-5],.187)
    tuft(372,0,z,5.3,17)
  }
  for(let j=0;j<6;j++){
    const z=974-j*6
    for(let k=0;k<7;k++){
      const x=349+j*j*.32+jitter(2),v=z+jitter(2),h=3+rand()*6
      bar(stem,[x,0,v],[x,h,v],.065)
      flower(x,h,v,.68,k%3?0x7862cb:0xfdf7ef,5)
    }
  }
  // Repeated forked twigs on the sidewalk verge, with paired rows of
  // tiny leaflets and spherical, pink powderpuff flowers near the owl.
  for(let i=0;i<26;i++){
    const x=i?294+rand()*46:321,z=i?1255-(x-294)*.522+jitter(4):1241,h=2.5+rand()*2.29
    if(i&&Math.hypot(x-321,z-1241)<3.1)continue
    const end:XYZ=[x+jitter(.52),h,z+jitter(.52)]
    if(!i)p.frame('sunshine-mimosa',...end,4.571,.621,.619,.547)
    bar(stem,[x,0,z],end,.036)
    for(const yaw of [0,2.21,4.43]){
      const along=(d:number):XYZ=>[x+d*Math.sin(yaw),.32+.24*d,z+d*Math.cos(yaw)]
      bar(stem,along(0),along(3.112),.034,true)
      for(let j=0;j<11;j++)for(const s of [-1,1])
        leaf(green[j%4],...along(.621+j*.238),.227,.719,yaw+s*1.19,1.32)
    }
    if(!i)p.seeded(3211176,()=>{
      // Compound foliage immediately below the puff. Each slender
      // primary axis carries several opposite pairs of secondary axes.
      for(let m=0;m<4;m++){
        const b=m*1.633+.354
        const along=(t:number):XYZ=>[x+.83*t*Math.sin(b),h-1.67+t*.54,z+t*.83*Math.cos(b)]
        bar(stem,[x,h-1.7,z],along(1),.035)
        for(let n=0;n<3;n++)for(const sign of [-1,1]){
          const angle=b+sign*(1.49-.261*n),q=along(.187+n*.405)
          const at=(t:number):XYZ=>[q[0]+1.033*t*Math.sin(angle),q[1]+.171*t,q[2]+1.033*t*Math.cos(angle)]
          bar(0x718740,q,at(1),.017,true)
          for(let j=0;j<7;j++)for(const side of [-1,1])
            part('pinna',green[(j+n)%4],...at(.143+.136*j),.106,.289-.052*(j/6)**2,.164,angle+side*1.058,1.263)
        }
      }
    })
    const n=i?76:374
    for(let j=0;j<n;j++){
      const a=j*2.399,hair=1.72*j/n-.721,u=Math.sqrt(1-hair*hair),r=.77+jitter(.087)
      const tip:XYZ=[end[0]+Math.sin(a)*u*r,h+hair*r,end[2]+Math.cos(a)*u*r]
      const bend:XYZ=[end[0]+.626*(tip[0]-end[0])+jitter(.061),h+.59*(tip[1]-h)+.065,end[2]+.608*(tip[2]-end[2])+jitter(.054)]
      bar(j%2?0xe4408b:0xff6cbe,end,bend,i?.025:.017)
      bar(j%2?0xff9bd5:0xff72b7,bend,tip,i?.024:.014,true)
      part('petal',0xffdfcd,...tip,.018,.029,.022)
    }
  }
  // Warm, dark-eyed flowers and white and magenta clusters by the
  // copper beds, as in the photograph of the two cranes.
  for(const [cx,cz] of [[335,1143],[275,1116],[317,1158]]){
    for(let i=0;i<15;i++){
      const x=cx+jitter(4.55),z=cz+jitter(2.93)
      const step=Math.hypot(x-cx,z-cz)
      const h=(4+rand()*7)-(step<2.463?2.684:0)
      bar(stem,[x,0,z],[x,h,z],.083,true)
      for(let j=0;j<6;j++)leaf(green[j%4],x,h*(.134+j*.12),z,1.016,2.45,j*2.4,1.13)
      p.seeded(cx*234+i,()=>{
        for(let j=0;j<4;j++){
          const r=1.53+rand()*.6
          leaf(green[(j+i)%4],x,h-2-.53*Math.floor(j/2),z,r*.44,r,(j%2)*Math.PI+i+j*.343,1.082+jitter(.195),'wax')
        }
      })
      if(i%3===0)flower(x,h,z,.942,0xffb711,9,0x4d2b1d)
      else if(i%3===1)flower(x,h,z,.879,i%2?0xea2787:0xf24626,14,0xd19023,3)
      else for(let j=0;j<6;j++)flower(x+jitter(.78),h+jitter(.37),z+jitter(.78),.474,i%2?0xfff7f3:0xde348c,5)
    }
  }
  // A second run of tall dark posts against the cream privacy panels.
  for(let z=317;z<804;z+=62)box(0x393a36,479-z*.223,14.27,z,1.23,28.67,1.34)
}
