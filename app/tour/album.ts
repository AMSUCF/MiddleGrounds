import type {Parts,XYZ} from './batch'
import {grade,onDock,onWater,waterY,shoreline} from './grounds'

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
      bar(stem,[x+d*.72*Math.sin(a),0,z+d*.72*Math.cos(a)],[u,k,v],.083,true)
      for(let i=0;i<6;i++)leaf(green[i%4],u,k*(.19+i*.11),v,Math.min(k*.141,2.25),Math.min(k*.324,4.8),a+i*2.4,1.24+jitter(.37))
      flower(u,k,v,r,c,12,0x733714,c===0xff651a?2:1)
    }
  }
  function pot(x:number,y:number,z:number,r:number,c:number){
    level(grade(x,z),()=>{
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
      const y=waterY+.164,r=1.48+rand()*.61
      for(let i=0;i<3;i++)for(let j=0;j<9;j++){
        const a=j*tau/9+i*.365
        part('ray',i===0?0xf1e7c7:0xfffdf0,x,y+i*.1,z,r*.48,r*.7,r*(1.05-.121*i),a,-.462*i,-.08)
      }
      for(let i=0;i<19;i++){
        const u=.286*Math.sin(i*2.4),v=.286*Math.cos(i*2.4)
        bar(0xf0b524,[x+u,y+.24,z+v],[x+u*1.38,y+.95+jitter(.22),z+v*1.38],.064,true)
      }
      if(onWater(x-4,z+3)&&!onDock(x-4,z+3))
        part('pad',rand()<.3?0x996634:0x8b9c4c,x-4,waterY+.116,z+3,2.74,1,2.51,rand()*tau)
    }
  })
  // Brown waterline, tufts and pale seed stems pick out the two inlets.
  for(let x=492;x<873;x+=3.9){
    if(x>684&&x<755)continue
    const z=shoreline(x)+rand()*6
    if(x>611&&x<663||x>797&&x<823)continue
    tuft(x,0,z,6+rand()*6,11,.043)
    for(let j=0;j<3;j++){
      const top:XYZ=[x+jitter(2),7+rand()*7,z+jitter(1.73)]
      bar(0x8f8d47,[x,0,z],top,.046,true)
      part('petal',0xbea777,...top,.087,.74,.104)
    }
  }
  // Purple flowers in two ranks of broad leaves left of the dock.
  for(let j=0;j<8;j++){
    const x=691+jitter(5.71),z=257+jitter(3.46),h=14.12+rand()*4.3
    tuft(x,0,z,h*.755,23,.099)
    bar(stem,[x,0,z],[x,h,z],.123,true)
    for(let k=0;k<3;k++){
      const a=k*tau/3+j
      part('ray',0xb18afb,x,h,z,1.35,.78,1.54,a,.635)
      part('ray',0x6c42a1,x,h,z,.68,.43,1.13,a+.88,-.828)
      for(let m=0;m<4;m++)part('ray',0xf9e2d3,x,h+.05,z,.103,.24,.72,a+.73+m*.107,-.974)
    }
    part('petal',0x9a441c,x,h+.087,z,.391,.2,.334)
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
  for(const [x,z,r,c] of [[634,334,3.4,ink],[642,334,3.46,ink],[682,330,4.64,0x507154],[692,329,3.45,ink],[705,329,2.71,ink],[730,334,4.9,0x337c8d]])
    pot(x,8.34,z,r,c)
  for(const [x,z] of [[636,330],[645,333],[684,329],[692,329]]){
    const k=x<660?0xcc2738:0xd1b769
    for(let i=0;i<8;i++){
      const y=16+rand()*11,u=x+jitter(3),v=z+jitter(2)
      bar(stem,[x,12,z],[u,y,v],.112)
      for(let j=0;j<5;j++)leaf(green[j%4],u,y-j,v,1.05,2.26,j*2.39,1.03)
      flower(u,y,v,.75,k,5,0xffbd42)
    }
  }
  // Orchid sprays on the inside of the pool screen. The freckled flowers
  // have five rounded segments and a darker protruding lip.
  for(const [x,z] of [[722,394],[707,394],[693,394],[601,391]]){
    const gold=x===722||x===601
    bar(ink,[x,44,z],[x,19,z],.064)
    for(let j=0;j<13;j++){
      const a=j*2.399
      part('grass',green[j%4],x,19,z,1.07,6+j%3,7,a,.86)
      let prev:XYZ=[x,19,z]
      for(let k=1;k<=5;k++){
        const end:XYZ=[x+Math.sin(a+k),19-k*(1.52+.05*j),z+Math.cos(a+k*.44)]
        bar(0xb8b6a1,prev,end,.053);prev=end
      }
    }
    for(let j=0;j<7;j++){
      const u=x+2*Math.sin(2.4*j),h=21+j*1.38,v=z-2-Math.cos(j)
      bar(stem,[x,19,z],[u,h,v],.066)
      for(let k=0;k<5;k++){
        const a=k*tau/5,dx=Math.sin(a),dy=Math.cos(a)
        part('petal',gold?0xffad37:0xffefeb,u+dx*.78,h+dy*.78,v,.77,1.02,.332,0,.082,-a)
        if(gold)for(let i=0;i<14;i++)part('petal',0x933120,u+dx*.78+jitter(.46),h+dy*.78+jitter(.46),v-.32,.045,.052,.034)
      }
      part('petal',gold?0xac4223:0xc1276a,u,h-.37,v-.52,.44,.608,.511)
      part('petal',0xffc547,u,h,v-.79,.231,.227,.172)
    }
  }

  // In the April view, small black pots follow the flare of the reddish
  // trunks. Long strap leaves also grow in the tree fork itself.
  for(let i=0;i<12;i++){
    const a=i*.489,r=i%3===0?2.64:1.69,d=8+1.32*Math.sin(3*a)
    pot(802+d*Math.sin(a),0,535+d*Math.cos(a),r,i%2?ink:0x373938)
  }
  for(let i=0;i<6;i++)tuft(802+2.3*Math.sin(i),10+i*2.4,535+2.3*Math.cos(i),9,14,.096)
  patch(841,544,23,0xff651a,21,1.47,8.3)
  patch(785,484,13,0xfbd743,9,1.11,6.2)
  for(const x of [798,802,805])for(let i=0;i<13;i++){
    const u=x+jitter(1.24),z=536+jitter(2.3)
    bar([0xbb7756,0xdbc7a0,0x82442e][i%3],[u,1,z],[u+jitter(1.47),12+rand()*16,z+jitter(1.39)],.137,true)
  }
  habitatDetails(p,flower,tuft)
  frontDetails(p,flower,tuft)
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
    bar(0x71644a,[474,0,316],[x,h,z],.24,true)
    for(let j=0;j<5;j++){
      const u=x+jitter(3.22),y=h+jitter(2),v=z+jitter(3)
      bar(0x785c48,[x,h,z],[u,y,v],.136,true)
      for(let k=0;k<7;k++)leaf(k%2?0x436638:0x6b8b4a,u,y,v,2.02,2.54,k*2.4,.59+rand())
      if(j%3===1)for(let k=0;k<15;k++){
        const theta=k*2.4
        part('petal',k%4?0xffffeb:0xdce1b9,u+Math.sin(theta)*.917,y+1.433+rand()*.64,v+Math.cos(theta)*.916,.38,.386,.347)
      }
    }
  }
  // Seated, cross-legged stone frog. Front is toward the trail.
  const sand=0xb4a17a
  p.level(grade(511,325),()=>{
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,roll=0,c=sand)=>
      part('petal',c,511+x,y,325+z,w,h,d,0,0,roll)
    oval(0,1,0,3.72,1.14,4.06)
    oval(.29,3.45,0,2.23,3.35,2.18,.073)
    oval(-.96,3.3,0,1.32,2.63,1.85,0,0xd2bea1)
    oval(-.23,6.67,0,2.66,1.77,2.22)
    oval(-1.17,6.32,0,1.95,.52,2.04,.02,0x887350)
    oval(-1.26,6.64,0,1.99,.542,2.035)
    for(const s of [-1,1]){
      oval(-.32,7.8,s*1.37,.96,.97,.812)
      oval(-1.12,7.92,s*1.39,.193,.132,.54,0,0x5a4c39)
      oval(-2.97,6.97,s*.45,.141,.107,.119,0,0x705b42)
      const elbow:XYZ=[511.37,3.44,325+s*3.01]
      bar(sand,[511,5.48,325+s*1.47],elbow,.725,true)
      bar(sand,elbow,[509,2.13,325+s*3.58],.6)
      oval(-2.24,2.12,s*3.6,.78,.412,.56,.41)
      oval(-.66,1.46,s*2.88,2.72,1,.985)
      oval(-2.61,1.02,s*1.17,.93,.954,2.59)
      for(let i=-1;i<=1;i++)oval(-2.63,1.84,s*3.55+i*.249,.5,.258,.142,.46)
    }
  })
  for(let i=0;i<4;i++){
    const x=516.9+jitter(2),z=321+jitter(2.29),h=14+rand()*6
    bar(stem,[x,0,z],[x,h,z],.21)
    for(let j=0;j<6;j++)leaf(j%2?0x497461:0x3d6650,x,h*(.1+.134*j),z,3.57,7.45,j*2.65,.73)
    for(let j=0;j<5;j++)flower(x+jitter(1),h+jitter(1.2),z+jitter(1),1.24,0xffce12,4,0xe98909)
  }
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
    const x=450+jitter(8),z=415+jitter(9),h=15+rand()*12
    bar(0x895345,[450,0,414],[x,h,z],.236,true)
    for(let j=0;j<5;j++)for(const side of [0,Math.PI])
      leaf(green[j%4],x,h-j*1.86,z,2.64,4.87,side+j*1.56,.98)
    for(let j=0;j<9;j++){
      const a=j*2.4,dx=Math.sin(a),dz=Math.cos(a)
      const base:XYZ=[x+dx*2,h-.5+jitter(2),z+dz*2]
      bar(0xb24325,[x,h,z],base,.098)
      bar(0xf46c1f,base,[base[0]+1.31*dx,base[1]+.77,base[2]+1.31*dz],.184,true)
    }
  }
  // Suspended board feeder beside the oak and the pale bed. The block
  // behind its black mesh is visible through the square openings.
  bar(ink,[408,0,812],[408,29,812],.189)
  for(let i=0;i<12;i++){
    const point=(a:number):XYZ=>[408+2.37-2.37*Math.cos(a),29+2.39*Math.sin(a),812]
    bar(ink,point(i*Math.PI/12),point((i+1)*Math.PI/12),.18)
  }
  const x=412.74
  for(const s of [-1,1]){
    bar(ink,[x,29,812],[x+s*3.28,25,812],.057)
    box(0xb1784e,x+s*3.1,21.45,812,.74,6.86,1.91)
  }
  box(0xb88356,x,17.67,811.1,6.89,14.4,.65)
  box(0xd5bc8f,x,21.4,812,5.51,5.62,1.46)
  for(const y of [18.21,24.77])box(0xcd9562,x,y,812.36,8.16,.79,3.84)
  for(let j=-3;j<=3;j++){
    box(ink,x+j*.945,21.42,812.919,.102,6.05,.13)
    box(ink,x,21.42+j*.94,812.92,6.04,.102,.129)
  }
  // The small sign is shown from the back by the feeder. Color and
  // board directions come from the earlier view facing the white fence.
  box(0x825b42,367,6,790,.648,12,.73)
  for(let i=0;i<5;i++){
    const c=i%2?0x779745:0x749ba8,y=3+i*1.91,s=i%2?1:-1
    box(c,367,y,790.53,9,.21+1.5,.38,0,0,.052*s)
    box(c,367+4.51*s,y+.213,790.53,1.24,1.24,.38,0,0,.785)
  }
  for(let i=0;i<17;i++)tuft(374+jitter(9),0,822+jitter(8),3.84,10)
}

function frontDetails(p:Parts,flower:Flower,tuft:Tuft){
  const {part,bar,leaf,rand,box}=p
  const jitter=(r:number)=>(rand()*2-1)*r
  // Two stages of strawberry fruit hang below the rims, with a leafy
  // calyx and rows of tiny seeds sunk into the outside of each berry.
  for(const [x,z,y,a] of [[362,1044.76,18.68,0],[355.54,1038,11.78,-1.56],[329.44,1038,15.23,1.57],[323,1044.78,22.13,0]]){
    const along=(t:number,d:number,h:number):XYZ=>[x+t*Math.cos(a)+d*Math.sin(a),y+h,z+d*Math.cos(a)-t*Math.sin(a)]
    for(const t of [-1,1]){
      const d=t<0?1.32:2.04,h=t<0?-.48:-2.18,r=t<0?.423:.787
      const end=along(t,d,h),c=t<0?0xb6c548:0xe12328
      bar(stem,along(0,-1,.12),along(t,.84,.56),.073,true)
      bar(stem,along(t,.84,.56),end,.048)
      part('petal',c,...along(t,d,h-.57*r),r,.774*r,r)
      part('cone',c,...along(t,d,h-1.24*r),r*.907,1.54*r,r*.907,0,Math.PI)
      for(let j=0;j<7;j++)leaf(stem,...end,.347,.87,j*tau/7,1.79)
      for(let j=0;j<37;j++){
        const f=j/37,q=j*2.39996,w=r*(1-f*.65)
        part('petal',0xe3b958,end[0]+w*Math.cos(q),end[1]-r*(.43+1.46*f),end[2]+w*Math.sin(q),.046,.077,.046)
      }
    }
  }
  // Upright tomato grid, ties, trailing branches and unevenly ripening fruit.
  for(let j=0;j<=11;j++)bar(j%5?0x969990:ink,[259,8,1083+j*4.48],[259,34,1083+j*4.48],j%5?.088:.235)
  for(let j=0;j<7;j++)bar(0x949792,[259,10+j*4,1083],[259,10+j*4,1132.28],.093)
  for(let i=0;i<6;i++){
    const z=1088+i*7.26
    let last:XYZ=[258,8,z]
    for(let j=0;j<10;j++){
      const a=j*2.4,h=9+j*2.97,end:XYZ=[259+Math.sin(a),h,z+Math.cos(a)*1.27]
      bar(stem,last,end,.217,true);last=end
      const u:XYZ=[end[0]+Math.sin(a)*5,h+1.12,end[2]+Math.cos(a)*5]
      bar(stem,end,u,.113,true)
      for(let k=0;k<6;k++)leaf(green[k%4],u[0]-Math.sin(a)*k*.66,u[1]-k*.174,u[2]-Math.cos(a)*k*.66,1.144,2.08,a+(k%2?1:-1),1.76)
      if(j%3!==2)continue
      for(let k=0;k<5;k++){
        const t:XYZ=[261.56+Math.cos(k*2.4),h-.81-k*.69,z+Math.sin(k*2.4)+1.6]
        bar(0x6d8741,end,t,.058)
        const c=[0x91a83a,0x90a436,0xc2c34d,0xe89117,0xf33c16,0xcf2811][Math.min(5,Math.floor(j*.54+rand()*1.5))]
        part('petal',c,...t,.711,.815,.713)
        for(let l=0;l<4;l++)leaf(0x4b6829,t[0],t[1]+.671,t[2],.162,.577,l*1.57,1.61)
      }
    }
  }
  // Loop edging at the bend by the vines, blue flowers, fine white
  // sprays and the flat black tubing along the stones.
  for(let j=0;j<7;j++){
    const z=954+6*j
    for(let k=0;k<10;k++){
      const on=(a:number):XYZ=>[337,3.1*Math.sin(a),z+3.04*Math.cos(a)]
      bar(ink,on(k*Math.PI/10),on((k+1)*Math.PI/10),.114)
    }
  }
  bar(ink,[337,0,986],[337,7.82,986],.248)
  part('cone',0x4a504d,337,8.57,986,2.58,1.38,2.58)
  for(let j=0;j<8;j++){
    const x=358+jitter(.55),z=1036-j*5
    bar(ink,[x,.22,z],[358,.21,z-5],.187)
    tuft(363,0,z,5.3,17)
  }
  for(let j=0;j<6;j++){
    const z=982-j*6
    for(let k=0;k<7;k++){
      const x=362+jitter(2),v=z+jitter(2),h=3+rand()*6
      bar(stem,[x,0,v],[x,h,v],.065)
      flower(x,h,v,.68,k%3?0x7862cb:0xfdf7ef,5)
    }
  }
  // Repeated forked twigs on the sidewalk verge, with paired rows of
  // tiny leaflets and spherical, pink powderpuff flowers near the owl.
  for(let i=0;i<26;i++){
    const x=294+rand()*46,z=1190-(x-294)*.522+jitter(4),h=2.5+rand()*2.29
    const end:XYZ=[x+jitter(1),h,z+jitter(1)]
    bar(stem,[x,0,z],end,.046)
    for(let j=0;j<11;j++)for(const s of [-1,1])
      leaf(green[j%4],x+j*.183,.8,z,.296,.85,s*1.14,1.32)
    for(let j=0;j<20;j++){
      const a=j*2.399,u=Math.sqrt(j/20)
      bar(j%2?0xf9aacf:0xe173a4,end,[end[0]+Math.sin(a)*u*.8,h+1.04-u*u*.816,end[2]+Math.cos(a)*u*.8],.058,true)
    }
  }
  // Warm, dark-eyed flowers and white and magenta clusters by the
  // copper beds, as in the photograph of the two cranes.
  for(const [cx,cz] of [[335,1121],[282,1101],[317,1136]]){
    for(let i=0;i<15;i++){
      const x=cx+jitter(4.55),z=cz+jitter(2.93),h=4+rand()*7
      bar(stem,[x,0,z],[x,h,z],.083,true)
      for(let j=0;j<6;j++)leaf(green[j%4],x,h*(.134+j*.12),z,1.016,2.45,j*2.4,1.13)
      if(i%3===0)flower(x,h,z,1.21,0xffb711,9,0x4d2b1d)
      else if(i%3===1)flower(x,h,z,1.37,i%2?0xea2787:0xf24626,14,0xd19023,3)
      else for(let j=0;j<6;j++)flower(x+jitter(.78),h+jitter(.37),z+jitter(.78),.474,i%2?0xfff7f3:0xde348c,5)
    }
  }
  // A second run of tall dark posts against the cream privacy panels.
  for(let z=317;z<804;z+=62)box(0x393a36,479-z*.223,14.27,z,1.23,28.67,1.34)
}
