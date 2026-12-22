import type {Parts} from './batch'
import {front} from '../model'

export function structures({part,bar,ball,box,leaf,rand}:Parts){
  const wood=0xb68968, post=0x735543, rail=0x393c37, white=0xe5e0d0, steel=0x9b9c95, roof=0x69514a
  const pi=Math.PI
  function pot(x:number,y:number,z:number,r=2,c=0x493e35){
    part('pole',c,x,y+r*.7,z,r*.87,r*1.4,r*.87)
    part('disc',c,x,y+r*1.45,z,r,r*.32,r)
    part('disc',0x392e25,x,y+r*1.62,z,r*.86,.1,r*.86)
    for(let j=0;j<5;j++)leaf(0x72924b,x,y+r*1.6,z,r*.6,r*(.5+rand()),j*1.24,.7)
  }
  function building(x:number,z:number,w:number,d:number,h:number,wall:number,trim:number){
    box(wall,x,h/2,z,w,h,d)
    const a=.42
    for(const i of [-1,1]){
      box(roof,x+i*(w/4+1),h+w*.111,z,(w/2+4)/Math.cos(a),2,d+7,0,0,-i*a)
      box(post,x+i*(w/2+2),h-1,z,1.2,2.4,d+7)
    }
    for(let j=0;j<10;j++)box(trim,x,h+j*w*.022,z,w*(1-j*.1),w*.022,d+.2)
  }
  building(613,680,274,260,50,0xede6d9,0x77949f)
  building(525,807,100,144,49,0xe8dfce,0x7696ab)
  building(705,791,94,108,49,0xefe8db,0x7c98ae)
  for(let j=0;j<7;j++){
    box(0x8ba7b7,475,38+j*1.6,689,1.9,1.5,282)
    box(0x8ba7b7,751,38+j*1.6,691,1.9,1.5,284)
    box(0x8caec0,705,38+j*1.6,845,94,1.5,1.9)
  }
  box(0x8b3031,642,18,811,19,36,2)
  ball(0x574f43,642,20,812,5.1,11,1)
  box(0x943434,474.7,18,823,1,36,18)
  box(0xc3b8a4,525,17,879.1,83,34,1)
  for(let n=0;n<8;n++)box(0xddd5c6,525,2+n*4.2,880,81,3.95,1)
  for(const [x,z,yaw] of [[597,811,0],[705,846,0],[475,765,1],[475,721,1],[475,667,1],[751,731,1],[751,604,1]]){
    box(0x383533,x,24,z,27,29,2,yaw*pi/2)
    for(const s of [-1,1])box(0x526460,x+s*(1-yaw)*6.45,24,z+s*yaw*6.45,12,27,2.3,yaw*pi/2)
  }
  // Screen enclosure, sloped roof and posts follow the pool perimeter.
  const cage=[[479,549],[480,509],[519,495],[524,452],[581,390],[754,396],[754,546]]
  for(let i=1;i<cage.length;i++){
    const [x,z]=cage[i-1],[a,b]=cage[i]
    const n=Math.ceil(Math.hypot(a-x,b-z)/30)
    for(const y of [1,15,44])bar(rail,[x,y,z],[a,y,b],.55)
    for(let j=0;j<=n;j++){
      const u=x+j*(a-x)/n,v=z+j*(b-z)/n
      box(rail,u,22,v,1,44,1)
      bar(rail,[u,44,v],[u*.63+625*.37,61,v*.6+213],.53)
    }
    bar(rail,[x*.63+625*.37,61,z*.6+213],[a*.63+625*.37,61,b*.6+213],.68)
    for(let j=1;j<44;j+=1.2)bar(0x5f6765,[x,j,z],[a,j,b],.052)
  }
  box(wood,684.5,4,339,115,8,34)
  box(wood,656,4,374,59,8,36)
  for(let j=0;j<7;j++)box(0xd4c1a2,663,.58+j*.57,303+j*2.9,25,1.16+j*1.14,3)
  for(const x of [650,676])bar(post,[x,13,303],[x,21,323],.6)
  for(const [x1,x2] of [[627,650],[676,742]]){
    for(const x of [x1,(x1+x2)/2,x2])box(post,x,14,322,1.3,14,1.3)
    for(let i=1;i<=6;i++)box(i===6?post:steel,(x1+x2)/2,8+i*2.2,322,x2-x1,i===6?.9:.14,.5)
  }
  for(const x of [634,642,694,708,730])pot(x,8,334,3.5,0x5b6b66)
  for(const x of [687,734])for(let j=0;j<7;j++)box(0xa27555,x,1.4,273+j*5,2.6,2.8,4.9)
  // A single handrail follows the bend. Leave the open dock edge clear.
  const handrail=[[703,270],[703,202],[728,179],[728,102],[657,90]]
  const edging=[[702,251],[702,201],[727,178],[727,99],[655,89],[660,39],[811,59],[809,153],[761,151],[762,170],[741,190],[741,249]]
  for(let i=1;i<edging.length;i++){
    const [x,z]=edging[i-1],[a,b]=edging[i]
    box(0x9b846a,(a+x)/2,-1.15,(b+z)/2,1.2,2.35,Math.hypot(a-x,b-z)+.5,Math.atan2(a-x,b-z))
    box(post,x,-2.3,z,1.75,4.8,1.75)
  }
  for(let j=1;j<handrail.length;j++){
    const [x,z]=handrail[j-1],[a,b]=handrail[j]
    const n=Math.ceil(Math.hypot(a-x,b-z)/30)
    bar(wood,[x,13,z],[a,13,b],1)
    bar(post,[x,5,z],[a,5,b],.5)
    for(let k=0;k<=n;k++)box(post,x+(a-x)*k/n,4,z+(b-z)*k/n,1.45,17,1.45)
  }
  for(const x of [763,807]){
    for(const z of [62,105,148])box(0x595c5d,x,19,z,2.3,47,2.3)
    box(0x616568,x,3,105,1.2,1.8,88)
    bar(0x5c6062,[x,30,105],[x,41,121],.96)
    bar(0x5c6062,[x,30,105],[x,41,89],.96)
  }
  box(0x625d56,798,-1,105,7,1.6,87)
  for(let i=0;i<3;i++)part('pole',[0x8f9e41,0x2d62a3,0x36b2c3][i],708,1.25+2.5*i,231,3+i*.48,2.5,3+i*.48)
  part('disc',0x785742,708,7.5,231,3.5,.1,3.5)
  for(let j=0;j<3;j++)box(white,714,.13,271+j*1.3,23,.26,1.16)
  for(const s of [-1,1])box(roof,785+13*s,45.5,105,29,2,98,0,0,-s*.33)
  for(const x of [680,688]){
    bar(steel,[x,0,48],[x,7,47],.52)
    bar(steel,[x,7,47],[x,7,39],.52)
    bar(steel,[x,7,39],[x,-1,38],.52)
  }
  function bench(x:number,z:number,sign:number){
    for(let i=0;i<5;i++)box(wood,x,8,z+sign*(i-2)*1.55,29,.8,1.43)
    for(const side of [-1,1]){
      box(post,x+side*14,9,z-4*sign,1.3,18,1.3)
      box(post,x+side*14,6,z+3*sign,1.3,12,1.3)
      box(post,x+side*14,12,z,1.6,1,9)
      bar(wood,[x+side*13.6,9,z-4*sign],[x,17,z-4*sign],.6)
      bar(wood,[x+side*13.6,17,z-4*sign],[x,9,z-4*sign],.6)
    }
    box(post,x,17.5,z-4*sign,30,1.1,1)
  }
  bench(481,253,1)
  for(const x of [681,695,708]){
    box(rail,x,7.5,83,1.05,15,1.05)
    box(rail,x,3.5,77,1.05,7,1.05)
  }
  for(let i=0;i<5;i++)box(wood,694,7,77+i*1.35,30,.72,1.27)
  for(let i=0;i<4;i++)box(wood,694,10+i*1.4,82,30,1.22,.8)
  for(let i=0;i<5;i++)box(wood,681+i*1.35,7,71,1.27,.72,13)
  for(let i=0;i<4;i++)box(wood,681,10+i*1.4,71,.8,1.22,13)
  for(const z of [65,75])box(rail,681,7,z,1,14,1)
  // The privacy fence follows the slanted edge on the plan.
  for(let z=296;z<=810;z+=5)box(0xe5dbc9,478-z*.223,14,z,.9,28,5,-.22)
  for(let z=296;z<=810;z+=35)box(white,478-z*.223,14,z,1.7,29,1.7)
  for(let z=252;z<849;z+=3)box(rail,866+z*.046,12,z,.38,24,.38)
  for(const y of [3,21])bar(rail,[877,y,252],[905,y,850],.43)
  for(const [x,z] of [[660,887],[581,963],[413,613],[455,449],[395,810]]){
    box(rail,x,4,z,.64,8,.64)
    part('disc',0xe3d4af,x,8,z,1.3,1.5,1.3)
    part('cone',0x61676c,x,9.5,z,3,1.7,3)
    ball(0x505960,x,10.4,z,.56,.32,.56)
  }
  for(const [x,z] of [[396,538],[416,613],[470,244],[450,798]]){
    box(0xd6799b,x,2,z,.6,4,.6);box(rail,x,6,z,.68,4,.68);box(0xed8aa1,x,8.5,z,1,1.5,1)
  }
  for(let n=0;n<8;n++)box(post,451,1+n*2,695,19,1.7,20)
  box(0x96978c,461,7,602,17,14,19)
  box(0xdcdac9,461,.5,602,20,1,25)
  box(0x969890,464,8,785,19,16,14)
  box(white,462,7,798,14,14,8)
  part('disc',0x767c75,462,7,802,5.6,.27,5.6,0,pi/2)
  for(let i=0;i<10;i++)box(white,462,7,802.2,11,.18,.3,0,0,i*.314)
  // Pale blue basin, foot ring and small stone figure.
  const blue=0x9ac7d9
  box(blue,438,6,558,.9,12,.9)
  part('disc',blue,438,12,558,5,1.8,5)
  part('disc',0xc2dfe3,438,13,558,4.6,.3,4.6)
  part('disc',rail,438,13.4,558,1.8,.4,1.8)
  ball(0xf5be27,438,13.96,558,.6)
  box(blue,438,14,554,3.1,5,2)
  box(rail,438,16.6,554,3.1,.43,2)
  ball(steel,434,2,573,1.65,2.3);ball(steel,434,4.9,573,1.2)
  for(let n=0;n<10;n++)box(rail,452,1+n*1.26,602,.5,.65,18)
  ball(rail,457,.4,376,4,3,4)
  for(let n=0;n<6;n++)box(steel,457,1.3,376,.4,.4,7,n*.55)
  box(rail,798,16,495,.75,32,.75)
  part('pole',steel,798,17,495,2,13,2);box(0xaa3e2c,798,31,495,8,1,6)
  part('pole',0x3f779a,855,4,278,3.6,10,3.6,0,pi/2)
  bar(white,[849,0,278],[849,12,278],.81)
  bar(white,[849,12,278],[855,12,278],.81)
  bar(white,[855,12,278],[855,7,278],.81)
  box(0xa5bca3,868,7,238,6,14,6);box(0xbdcebd,868,14,238,6.7,1,6.7)
  function coil(x:number,z:number,c:number,r:number,loops=1,y=.33){
    for(let k=0;k<loops;k++)for(let j=0;j<20;j++){
      const p=(a:number):[number,number,number]=>[x+(r+k*.6)*Math.cos(a),y+k*.1,z+r*Math.sin(a)]
      bar(c,p(j*pi/10),p((j+1)*pi/10),.32)
    }
  }
  coil(438,558,blue,3.7);coil(846,376,rail,6.5);coil(873,248,rail,5,5)
  coil(805,539,steel,6,4);coil(670,918,post,8);coil(343,1020,rail,8,2)
  coil(354,887,0x87812c,5,3)
  box(white,349,4,888,.83,8,.83)
  bar(0xb66d37,[874,.35,251],[878,.35,299],.26)
  for(let n=0;n<23;n++){
    const x=(i:number)=>826+i*.65+2*Math.sin(i*.53)
    bar(0x3784ac,[x(n),.18,511+n*3],[x(n+1),.18,514+n*3],.42)
  }
  for(const [x,z] of [[833,464],[832,479],[815,885],[824,889]]){
    box(rail,x,4,z,.18,8,.18)
    box(0x8daf2d,x+1.3,7,z,2.5,1.6,.13)
  }
  building(804,650,51,51,34,0x94b7c3,white)
  for(const x of [779,829])for(const z of [625,675])box(white,x,17,z,2,35,2)
  box(white,804,15,624,24,30,1.5)
  box(0x473e33,769,14,603,27,1.5,18)
  for(const x of [757,781])for(const z of [595,611])box(post,x,19,z,1.5,38,1.5)
  for(let i=0;i<3;i++){
    box(rail,788,2+i*3,603-i*6,14,1,6)
    for(let j=0;j<3;j++)pot(783+j*5,2.5+i*3,603-i*6)
  }
  box(0x756853,769,39,603,32,1,24,0,.09)
  for(let i=0;i<6;i++)pot(759+i*4,15,603,1.8)
  for(let i=0;i<23;i++)pot(789+rand()*26,0,586+rand()*33,1+rand()*.92)
  for(const z of [870,880]){
    for(const x of [786,814])box(rail,x,14,z,.85,28,.85)
    for(let j=0;j<16;j++){
      const a=j*pi/16,b=(j+1)*pi/16
      bar(rail,[800+14*Math.cos(a),28+14*Math.sin(a),z],[800+14*Math.cos(b),28+14*Math.sin(b),z],.53)
      for(let k=0;k<5;k++){
        const r=13+rand()*5
        bar(0x634531,[800+r*Math.cos(a),28+r*Math.sin(a),z-2+rand()*5],[800+r*Math.cos(b+.23),28+r*Math.sin(b+.23),z-3+rand()*7],.24)
      }
    }
  }
  for(const x of [786,814])for(let j=1;j<=6;j++)box(rail,x,4*j,875,.55,.65,10)
  ball(post,817,2,886,1.8,2.7);ball(post,817,4.5,885,1.3)
  for(const s of [-1,1])ball(post,817+s*.6,6,885,.44,1.5,.54)
  // Front border ornaments.
  ball(0xb09873,573,2,962,7,5,6)
  for(const x of [566,580])bar(rail,[x,0,966],[x+(573-x)*.31,2,964],.85)
  box(0xaa946f,702,6,863,4.3,12,4.3)
  ball(0xab9778,702,13,863,2.4,3,2.3)
  box(0xc3744e,367,2.6,1020,7,5.2,20)
  box(0x4d392d,367,5.3,1020,6,.15,19)
  for(let i=0;i<6;i++){
    const x=590+30*i,z=964+i*.6
    for(let j=0;j<8;j++)bar(j%2?0xc93537:white,[x,j*.9,z],[x,.9+j*.9,z],.43)
    for(let j=0;j<8;j++)bar(j%2?white:0xc93537,
      [x+1.5-1.5*Math.cos(j*pi/8),7.2+1.5*Math.sin(j*pi/8),z],
      [x+1.5-1.5*Math.cos((j+1)*pi/8),7.2+1.5*Math.sin((j+1)*pi/8),z],.45)
  }
  part('pole',0x969289,695,5,924,1.7,10,1.7)
  part('disc',0x948579,695,10,924,6.3,1.25,6.3)
  part('disc',0x627579,695,10.64,924,5.45,.14,5.45)
  for(const x of [731,733])bar(rail,[x,0,935],[x,10,935],.24)
  ball(0x636965,732,11,935,2.8,2.7,4.6)
  bar(rail,[732,11,937],[732,15,939],.64)
  bar(rail,[732,15,939],[732,20,936],.55)
  ball(rail,732,20,937,1,1,1.75);bar(0xa07736,[732,20,938],[732,20,942],.45,true)
  ball(steel,623,2,940,3.6,2.4);ball(steel,623,5,940,2.2,2.8);ball(steel,623,8,940,1.65)
  for(const bed of [...front.beds,{rect:[319,716,18,49],kind:'tray'}]){
    const [a,b,w,d]=bed.rect,x=a+w/2,z=b+d/2
    const light=bed.kind==='shoot'||bed.kind==='tray'
    for(let i=0;i<8;i++)box(light?white:0xb96c46,x,.5+i,z,w-i%2*.58,1,d-i%2*.58)
    box(0x543724,x,7.95,z,w-1,.3,d-1)
    if(bed.kind==='tray')for(let i=0;i<14;i++)pot(a+4+i%2*6,8,b+4+Math.floor(i/2)*6)
    if(bed.kind==='wire'||bed.kind==='tomato'){
      for(let i=0;i<=10;i++)box(steel,x,20,b+i*d/10,.2,27,.2)
      for(let i=0;i<=6;i++)box(steel,x,9+i*4,b+d/2,.2,.2,d)
    }
    if(bed.kind==='herb')for(const dz of [-4,4])box(0x292928,x,8.3,z+dz,w-1,.52,.52)
  }
  for(const x of [323,362])for(let n=0;n<6;n++){
    const c=x===323?0xb8453c:white
    part('pole',c,x,2.2+n*4,1038,4.3,4.4,4.3)
    for(let j=0;j<4;j++)pot(x+3.8*Math.cos(j*pi/2+n),n*4,1038+3.8*Math.sin(j*pi/2+n),1.86,c)
  }
  for(let i=0;i<8;i++){
    const a=i*pi/4,u=Math.cos(a),v=Math.sin(a)
    bar(rail,[353+u*4,0,817+v*4],[353+u*4,15,817+v*4],.3)
    bar(rail,[353+u*4,15,817+v*4],[353+u*11,32,817+v*11],.3)
    for(const y of [9,15])bar(rail,[353+u*4,y,817+v*4],[353+4*Math.cos(a+pi/4),y,817+4*Math.sin(a+pi/4)],.25)
  }
}
