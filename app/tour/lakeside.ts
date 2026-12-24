import {boards,dockY,waterY,grade,heights} from './grounds'
import type {Parts,XYZ} from './batch'

// December 23. Looking uphill from the dock, the last flight turns
// right to the pool. Work in the fixed deck datum, including the rails.
export function lakeside(p:Parts){
  const {bar,part,leaf,rand,frame,level}=p
  const beam=(color:number,[x,y,z]:XYZ,[u,v,w]:XYZ,width:number,height:number)=>{
    const across=Math.hypot(u-x,w-z)
    part('plank',color,(x+u)/2,(y+v)/2,(z+w)/2,width,height,Math.hypot(across,v-y)+.072,
      Math.atan2(u-x,w-z),-Math.atan2(v-y,across))
  }
  const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0,b=0,r=0)=>
    part('plank',c,x,y,z,w,h,d,a,b,r)
  const post=0xa29880,wood=0xb5b198,pale=0xd4d5d4,iron=0x52647c,steel=0xd6dbe0
  const pi=Math.PI,{pool,turn,brick,tread,walk,lower}=heights
  function cables(a:XYZ,b:XYZ){
    beam(0xe3e2dc,a,b,2.381,.728)
    for(let j=1;j<=10;j++){
      const u:XYZ=[a[0],a[1]-j*1.37,a[2]],v:XYZ=[b[0],b[1]-j*1.37,b[2]]
      bar(steel,u,v,.083)
      for(const [x,y,z] of [u,v])part('bud',0x6a6d68,x,y,z,.891,.096,.893)
    }
  }
  function baluster(x:number,y:number,z:number){
    box(post,x,y+7.3,z,1.63,15.8,1.63)
    box(wood,x,y+15.09,z,1.81,.4,1.81)
  }
  function boardsAcross(x:number,z:number,w:number,d:number,y:number,n:number){
    const depth=d/n
    for(let j=0;j<n;j++){
      const v=z+(j+.5)*depth
      box(j%5===1?0xd7d5c9:pale,x,y-.253,v,w,.506,depth-.071)
      for(const side of [-1,1])for(const sign of [-1,1])
        part('disc',0x817f77,x+side*(w/2-1.25),y+.009,v+sign*.296*depth,.062,.022,.062)
    }
    for(const side of [-1,1])box(wood,x+side*(w/2-.68),y-1.63,z+d/2,1.19,2.41,d)
  }
  // Cedar support posts continue into the descending bank under the skirt.
  for(const [x,z,w,d] of [[624,320,66,34],[624,354,62,40]]){
    boardsAcross(x+w/2,z,w,d,pool,Math.round(d/2.31))
    for(const side of [x+1,x+w-1])box(wood,side,pool-1.34,z+d/2,1.39,2.15,d)
    for(const u of [x+1,x+w*.34,x+w*.66,x+w-1]){
      const base=grade(u,z+1)-1
      box(post,u,(pool+base)/2-.158,z+1,1.83,pool-base-.316,1.85)
    }
    box(pale,x+w/2,pool-1.2,z,w,2.25,1.02)
  }
  for(const x of [624,646,668,690])baluster(x,pool,321)
  for(const z of [344,368,391])baluster(624,pool,z)
  for(const [x,z] of [[690,342],[686,354],[686,373],[686,392]])baluster(x,pool,z)
  cables([624,pool+15.3,321],[690,pool+15.3,321])
  cables([624,pool+15.3,321],[624,pool+15.3,391])
  cables([690,pool+15.3,342],[686,pool+15.3,354])
  cables([686,pool+15.3,354],[686,pool+15.3,392])

  // Four distinct rises, open cable stringers and the angled corner
  // of the turning platform. A mortised rail cap overhangs each post.
  const rise=(pool-turn)/4
  for(let j=0;j<4;j++){
    const x=705-5*j,y=turn+j*rise
    box(0xa4a49b,x-.1,y+rise*.43,331.5,.76,rise+.214,21)
    // Short overhang and the shadow line beneath each stair nosing.
    part('plank',0xe4e1d3,x+.358,y+rise-.214,331.5,.644,.428,21.216)
    box(0x66594c,x+.305,y+rise-.545,331.5,.152,.22,21)
    if(j<3)for(const d of [1.25,3.75])box(pale,x-d+.25,y+rise-.23,331.5,2.464,.46,21.2)
  }
  for(const z of [321,342]){
    beam(pale,[705,turn-1,z],[689,pool-1.26,z],1.29,2.81)
    baluster(705,turn,z)
    cables([705,turn+15.3,z],[690,pool+15.3,z])
  }
  // The outer edge is cut back toward the end of the fan.
  for(let j=0;j<10;j++){
    const w=20-Math.max(0,j-4)*1.68
    box(pale,705+w/2,turn-.255,321.1+j*2.2,w,.51,2.145)
    for(const x of [706,704+w])part('disc',0x68635e,x,turn+.008,321.1+j*2.2,.076,.018,.076)
  }
  beam(wood,[724.5,turn-1.34,330],[716.2,turn-1.34,342],1.15,2.16)
  box(pale,714,turn-1.28,320,22,2.67,.52)
  box(wood,724.5,turn-1.34,325,1.15,2.16,10)
  boardsAcross(714,298,22,22,walk,10)
  boardsAcross(714,293,22,5,tread,2)
  box(pale,714,(walk+tread)/2,298,22,walk-tread,.61)
  box(pale,714,(tread+brick)/2,293,22,tread-brick,.61)
  // The brick path runs across the slope between two separate board runs.
  function curb(x:number,z:number,y:number,side=false){
    const yaw=(side?pi/2:0)+.019*Math.sin(z*x)
    // The bank falls away under the last blocks. Run the courses down
    // below the soil, including at the outside corners.
    const cap=y+.551*(z-274)/18+.33
    for(let i=0;i<4;i++)part('brick',i?0x775a4c:0x916653,x,cap-1.878-i*2.96,z,4.39,2.956,5.803,yaw)
    part('brick',0xb68772,x,cap+.162,z,4.773,1.31,5.76,yaw)
    for(let i=0;i<17;i++){
      const u=(i%2?1:-1)*2.24,v=rand()*5.55-2.77
      part('round',i%4?0x805241:0x605337,x+(side?v:u),cap-.13+rand()*.671,z+(side?u:v),.162,.113,.139)
    }
  }
  for(let i=0;i<4;i++)for(const x of [700,728])curb(x,258.082+i*5.814,brick)
  for(const x of [694.84,689,683.16])curb(x,275.523,brick,true)
  boardsAcross(714,256,22,19,brick,8)
  boardsAcross(714,251,22,5,lower,2)
  box(pale,714,(brick+lower)/2,256,22,brick-lower,.54)
  box(pale,714,(lower+dockY)/2,251,22,lower-dockY,.54)
  boardsAcross(714,247,22,4,dockY,2)
  // Leaf pieces catch in the seams and at the ends of the boards.
  for(const [z1,z2,y] of [[247,251,dockY],[251,256,lower],[256,275,brick],[275,293,brick],
    [293,298,tread],[298,320,walk]]){
    for(let j=0;j<Math.round((z2-z1)*4.2);j++){
      const x=714+(j%2?1:-1)*10.81*Math.sqrt(rand()),z=z1+.45+(z2-z1-.9)*rand()
      const ground=z1===275?grade(x,z):y
      part('round',[0x403227,0x594e3e,0x897751,0x65472b][j%4],x,ground+.052,z,
        .065+.136*rand(),.046,.084+.338*rand(),rand()*6)
      if(j%11===0)leaf(j%3?0x685032:0x79744c,x,ground+.094,z,.396,.997,j*2.4,1.53)
      if(j%18===0)bar(0x4f4333,[x,ground+.061,z],[x+rand()*3-1.5,ground+.069,Math.min(z2-.13,z+2.7)],.043)
    }
  }
  // Parallel dirt lines below each projecting tread, weathered sides
  // under the deck and twig litter across the turn and the lower boards.
  p.seeded(231526,()=>{
    for(let j=0;j<4;j++){
      const x=705-5*j,y=turn+rise*(j+1)
      box(0x534e44,x+.298,y-.544,331.5,.092,.211,20.944)
      for(const z of [321.1,341.899])
        box(0xc6c7bd,x-2.25,y-rise*.58,z,5.49,rise*.875,.388)
    }
    box(0x675e51,657,pool-2.324,320,65.946,.208,1.064)
    for(const x of [625,646.44,667.56,689]){
      const bottom=grade(x,321)
      const h=pool-bottom
      box(0x786952,x,pool-.573*h,322.476,1.341,.903*h,1.53)
      beam(0x9a886a,[x,pool-h*.725,321.071],[x,pool-1.04,327.461],1.122,1.156)
    }
    for(const [a,b,h] of [[244,251,dockY],[251,256,lower],[256,275,brick],[275,293,brick],
      [293,298,tread],[298,320,walk],[320,328,turn]]){
      for(let j=0;j<(b-a)*.93;j++){
        const x=714+(rand()>.5?1:-1)*(rand()**.5*9.911),z=a+.138+rand()*(b-a-.37)
        const y=h+.083
        const end:XYZ=[x+rand()*2.356-1.178,y,Math.min(b-.139,z+rand()*4.841)]
        bar(j%3?0x41322c:0x93785c,[x,y,z],end,.042+rand()*.029,true)
        if(j%4===1)bar(0x59493d,end,[end[0]-.741,y+.152,end[2]-.645],.033,true)
        if(j%2===0)leaf([0x70452c,0x7b623f,0x717b49,0x94743a][Math.floor(j/2)%4],x,y+.068,z,.376,.896+rand()*.602,2.4*j,1.581)
      }
    }
    for(const [x,z] of [[701,264],[700,270],[695,275],[728,264],[727,271]]){
      for(let j=0;j<44;j++){
        const a=j*2.3984,r=2.14*Math.sqrt(rand())
        const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
        part('round',j%5?0x7f715b:0xbfb999,u,brick+.969+(z-274)*.034,v,.043,.026,.073,a)
      }
    }
  })
  frame('steps',695.8,-1.51,325,50.317,2.671,.179,.157,.953,1.24)
  frame('threshold',711.5,brick+.932,262.674,35.46,3.044,.524,.112,.859,1.196)
  frame('screen',666,6.571,329,98.034,2.70,.048,.058,1.094,1.292)
  frame('pier',716,dockY+3.184,206,72.874,2.868,.312,.072,.85,1.179)
  frame('boathouse',783,dockY+11.427,139,72.275,-.568,.235,.151,.943,1.081)
  frame('dock',684,dockY+4.539,84.111,40.826,1.208,.566,.093,.907,1.132)

  // Landing beside the palm, one-sided handrail, then the bend in
  // the boardwalk. The side landing and the lower walk are one level.
  const edge=[...boards,boards[0]]
  for(let i=1;i<edge.length;i++){
    const [x,z]=edge[i-1],[endX,endZ]=edge[i]
    beam(wood,[x,dockY-1,z],[endX,dockY-1,endZ],1.1,2)
    box(post,x,waterY+1.97,z,1.75,8.75,1.75)
    if(i>4)continue
    // The single rail turns toward the bench, stopping at its first upright.
    const a=i===4?713:endX,b=i===4?97.06:endZ
    const n=Math.ceil(Math.hypot(a-x,b-z)/23)
    const cap=dockY+13.814
    beam(0xcac4b9,[x,cap,z],[a,cap,b],2.731,.675)
    for(const y of [dockY+5.81,cap-1.39])beam(post,[x,y,z],[a,y,b],.76,2.12)
    for(let k=0;k<n;k++){
      const u=x+(a-x)*k/n,v=z+(b-z)*k/n
      box(post,u,dockY+4.09,v,1.55,18.87,1.55)
      for(const y of [dockY+5.81,cap-1.39])part('pole',steel,u,y,v,.167,1.85,.167,0,0,pi/2)
    }
  }
  box(post,713,dockY+4.09,97.06,1.55,18.87,1.55)
  for(let j=0;j<28;j++)leaf(0x95764d,675+rand()*50,dockY+.093,230+rand()*16,.38,1.02,j*2.4,1.43)

  // Water is visible between the submerged crosspieces under the side
  // landing. Their reflections can be seen through the stained railing.
  p.seeded(123132,()=>{
    for(const z of [225.14,217.42,209.7,201.98]){
      beam(0x514633,[670,waterY+.631,z],[704+(226-z)*.197,waterY+.631,z],1.367,1.57)
      box(0x493c31,670,waterY-.141,z,1.689,2.76,1.748)
    }
    for(const [x,z] of [[665,246.62],[665,226],[702,226],[710.333,183.667],[718.667,141.333],[727,99]]){
      for(const y of [dockY+5.81,dockY+12.425]){
        bar(0x555046,[x-.81,y,z],[x+.82,y,z],.317)
        bar(steel,[x-.944,y,z],[x+.91,y,z],.183)
      }
    }
  })
  level(dockY+2.8,()=>{
  // Slip, suspended lift, guide cables and triangular end bracing.
  for(const x of [763,807]){
    for(const z of [62,105,148]){
      box(iron,x,17,z,2.3,49,2.3)
      if(z<148)beam(iron,[x,31,z],[x,41,z+13],1.3,2.1)
      if(z>62)beam(iron,[x,31,z],[x,41,z-13],1.3,2.1)
    }
    box(iron,x,-2,105,2,2.5,88)
    box(iron,x,41,105,2,2.5,96)
  }
  for(const z of [62,105,148]){
    box(iron,785,41,z,46,2,1.8)
    for(const s of [-1,1]){
      beam(iron,[785+22*s,32,z],[785+10*s,41,z],1.6,2)
      beam(iron,[785,49,z],[785+24*s,41,z],1.6,1.9)
    }
  }
  // Housings, spools and paired black cables just inboard of the
  // cross beams. The dark cradles remain suspended above the lake.
  p.seeded(785134,()=>{
    for(const z of [76,134]){
      const steel=0x232930
      box(steel,785,39.007,z,5.28,2.78,2.37)
      bar(0x485159,[766,39.663,z],[804,39.663,z],.411)
      for(const x of [766,804,785]){
        bar(steel,[x-1.18,38.716,z],[x+1.18,38.716,z],1.146)
        for(const s of [-1,1])bar(0x49505c,[x+s*1.193,38.716,z],[x+s*1.317,38.716,z],1.217)
        if(x!==785)bar(0x313233,[x+.723,38.716,z+1],[x+.367,-4.236,z+.367],.076)
      }
    }
  })
  for(const z of [76,134]){
    box(0x606267,785,-4.4,z,39,1.5,2)
    for(const x of [766,804])bar(iron,[x,-4.4,z],[x,41,z],.12)
  }
  for(const x of [774,796]){
    box(0x87674e,x,-2.8,105,2.3,2.1,73)
    box(0x343738,x,-1.6,105,2.6,.47,74)
  }
  // Board-and-batten gables, white fascia and a narrow cleat at the
  // inshore corner. There is no infill below the tie beams.
  for(const z of [60.72,149.28]){
    const sign=Math.sign(z-105)
    for(let i=-12;i<=12;i++){
      const height=7.96-.622*Math.abs(i)
      box(0x57616c,785+i*1.878,41.362+height/2,z,1.927,height+.206,.862)
      box(0x424e5a,785+i*1.878-.913,41.362+height/2,z+sign*.442,.101,height+.212,.134)
    }
    box(0x4d5966,785,41.572,z+.414*sign,48,1.46,.88)
    box(0x536274,785,-1.971,z-sign*.8,46.1,2.722,1.81)
    for(const s of [-1,1]){
      beam(0xcccdc2,[785,49.578,z+4.221*sign],[785+s*27.54,40.152,z+4.221*sign],.638,1.382)
      beam(0x444c58,[785,48.846,z+3.818*sign],[785+s*27.54,39.467,z+3.818*sign],.604,1.213)
    }
  }
  for(const s of [-1,1]){
    part('shingle',0x6a6462,785+13.62*s,45.537,105,29.05,1.499,98.3,0,0,-s*.332)
    box(0x777d7b,785+27.12*s,40.479,105,1.03,1.772,98.68)
    for(let n=0;n<14;n++)box(0x4d5860,785+13.15*s,44.371,59+n*7,27.24,.811,.571,0,0,-s*.332)
  }
  box(0x556371,763,0,105,3.2,.38,87.6)
  })
  // A length of line is tied to the cleat and coils loosely on the boards.
  for(const x of [762.16,763.33])bar(steel,[x,dockY+3,144],[x,dockY+3.82,144],.167)
  bar(steel,[761.17,dockY+3.85,144],[764.49,dockY+3.85,144],.223)
  let previous:XYZ=[762,dockY+3.65,144.11]
  for(let j=0;j<=86;j++){
    const a=j*.254
    const next:XYZ=[756.49+2.464*Math.cos(a)+.843*Math.sin(.62*a)+.648*Math.cos(a*.283),
      dockY+.137+.102*Math.sin(.711*a),146+2.711*Math.sin(a)+.491*Math.cos(a*.423)]
    bar(0xcabfab,previous,next,.116)
    previous=next
  }
  // The near upright carries a short gray pipe and an outdoor faucet.
  p.seeded(130210,()=>{
    const y=dockY+2.836
    bar(0xb3b4af,[761.79,y,148.71],[761.79,y+10.21,148.71],.224)
    bar(0xb2af9d,[761.79,y+10.21,148.71],[760.68,y+10.21,148.71],.289)
    bar(0xbfb697,[760.76,y+10.36,148.71],[760.31,y+9.716,148.71],.241)
    bar(0x87785a,[760.913,y+10.213,148.71],[760.913,y+10.889,148.71],.12)
    bar(0x887047,[760.913,y+10.917,148.088],[760.913,y+10.917,149.337],.142)
    // A single tied line trails toward the diagonal rim.
    let prev:XYZ=[756.53,dockY+.13,146.227]
    for(let j=0;j<21;j++){
      const t=(j+1)/21
      const end:XYZ=[756.53-5.863*t-1.04*Math.sin(t*6.864),dockY+.127,146.227+10.38*t]
      bar(0xabac98,prev,end,.119)
      prev=end
    }
  })
  // Bent silver tube returns over the water. Two planks form each back.
  for(const x of [680,689]){
    box(steel,x,dockY+.19,44.7,1.75,.38,10.5)
    const arch=(a:number):XYZ=>[x,dockY+3.6+5*Math.sin(a),43+5*Math.cos(a)]
    bar(steel,[x,dockY,48],arch(0),.46)
    for(let i=0;i<16;i++)bar(steel,arch(i*pi/16),arch((i+1)*pi/16),.46)
    bar(steel,arch(pi),[x,waterY-1,38],.46)
    for(const z of [41,46])part('disc',iron,x,dockY+.41,z,.34,.12,.34)
  }
  // The L is fixed to the angled outer rim. Set each course parallel to
  // its own fascia and butt the shorter boards up to the long seat.
  function bench(x:number,z:number,u:number,v:number,n:number,backExtension=0){
    const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
    const at=(l:number,h:number,w:number):XYZ=>[x+l*dx+w*dz,dockY+h,z+l*dz-w*dx]
    for(let j=0;j<=n;j++){
      const d=.66+(length-1.32)*j/n
      const [a,,b]=at(d,0,.88)
      box(0x81795f,a,dockY+7.44,b,1.37,15.346,1.397,-Math.atan2(dz,dx))
      const [c,,e]=at(d,0,7.17)
      box(0x928864,c,dockY+3.464,e,1.332,6.93,1.398,-Math.atan2(dz,dx))
      beam(post,at(d,6.174,.78),at(d,6.174,8.615),1.226,1.075)
      for(const h of [11.033,14.387])bar(0x735e4c,at(d,h,1.44),at(d,h,2.518),.093)
      for(const w of [2.882,5.219,7.556]){
        part('disc',0x6e6355,...at(d,7.527,w-.69),.061,.018,.061)
        part('disc',0x655b4e,...at(d,7.527,w+.69),.061,.018,.061)
      }
    }
    for(let j=0;j<3;j++){
      const w=2.882+j*2.337
      beam(pale,at(0,7.129,w),at(length,7.129,w),2.283,.785)
    }
    // The three seat slats end at the return. Both back boards run
    // on past the end of the seat to meet the long side at the corner.
    for(const h of [11.033,14.387])beam(pale,at(0,h,2.011),at(length+backExtension,h,2.011),.883,2.411)
  }
  p.seeded(112125,()=>{
    // Squared end boards on both arms, with uprights recessed behind
    // the backrest and visible from the open water.
    beam(0xbcb8ac,[655.977,dockY+6.033,81.25],[655.977,dockY+6.033,88.84],.943,2.228)
    beam(0xbdb7ae,[663.327,dockY+6.012,44.742],[666.749,dockY+6.012,44.918],.891,2.21)
    for(let j=0;j<8;j++){
      const x=656.956+7.894*j,z=89.122+1.085*j
      box(0x887b6b,x,dockY+8.448,z,1.419,14.74,1.417,-.138)
    }
  })
  bench(656.27,89.038,712.85,96.88,7)
  bench(660.02,44.21,657,80.84,5,5.975)
  // The wooden seat at the other end of the path has a lattice back.
  level(grade(481,253),()=>{
  frame('seat',481,9.05,253,31.16,-.572,.608,.41,1.129)
  const cedar=0x907469
  for(let i=0;i<6;i++)box(cedar,481,8.11,249.976+i*1.467,29.37,.767,1.349)
  for(const x of [467,495]){
    const s=Math.sign(x-481)
    box(cedar,x,9.56,249,1.436,19.26,1.33,0,-.044)
    box(cedar,x,6,256.803,1.636,12.021,1.32)
    box(cedar,x,12.429,253.424,1.777,.889,10.417)
    box(cedar,x,7.177,253.424,1.233,1.571,8.826)
    for(const y of [1.612,6.872,11.524])bar(0x857669,[x+.749*s,y,256.898],[x+.879*s,y,256.898],.121)
    for(let i=0;i<6;i++)part('disc',0x5e5348,x,8.501,249.976+i*1.467,.089,.084,.089)
  }
  box(cedar,481,6.964,257.087,28.235,1.613,.969)
  box(cedar,481,2.06,256.931,28.23,1.392,1.021)
  box(cedar,481,13.171,248.91,1.082,9.026,.927)
  for(const dir of [-1,1]){
    const point=(x:number,y:number,d=0):XYZ=>[481+dir*x,y,249.393-.043*y+d]
    for(const [x,y,u,v,d] of [[.91,9.369,10.233,17.598,.183],[5.862,9.369,13.464,16.142,.17],
      [.688,13.117,5.416,17.557,.16],[.642,17.499,9.714,9.423,-.211],[6.231,17.499,13.485,10.978,-.21],
      [.703,12.874,4.677,9.373,-.214]]){
      beam(cedar,point(x,y,d),point(u,v,d),.571,.773)
    }
    for(const y of [7.111,12.576,18.173])bar(0xc7b7a2,point(14,y,.523),point(14,y,.81),.106)
  }
  p.seeded(481253,()=>{
    // The left end and the bottom lattice rail are speckled with lichen.
    for(let j=0;j<163;j++){
      const u=rand()*26.39-13.2,r=.038+.121*rand()**2
      const y=j<44?6.583+rand()*.98:8.336+rand()*.986
      const z=j<44?257.61:249.382-y*.043+.651
      part('petal',j%4?0xa0a192:0x798572,481+u,y,z,r,r*.736,.034,j*.34)
    }
    for(let k=0;k<21;k++){
      const x=481+(rand()-.5)*22,z=249.74+rand()*7.39
      if(k%4)bar(0x96846a,[x,8.512,z],[x+1.214*rand(),8.522,z+.639*rand()],.023,true)
      else leaf(0x9d7137,x,8.563,z,.287,.628,k*2.578,1.571)
    }
  })
  for(const y of [8.85,17.942])box(cedar,481,y,249.382-y*.043,28.443,1.237,1.253)
  })
}
