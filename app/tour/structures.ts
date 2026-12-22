import type {Parts} from './batch'
import {lakeside} from './lakeside'
import {frontBorder,kitchenBeds} from './front'

export function structures(parts:Parts){
  const {part,bar,ball,box,leaf,rand,beam}=parts
  lakeside(parts);frontBorder(parts);kitchenBeds(parts)
  const post=0x735543, rail=0x393c37, white=0xe5e0d0, steel=0x9b9c95, roof=0x69514a
  const pi=Math.PI
  function pot(x:number,y:number,z:number,r=2,c=0x493e35){
    part('pot',c,x,y+r*.7,z,r*.97,r*1.4,r*.97)
    part('disc',c,x,y+r*1.45,z,r,r*.32,r)
    part('disc',0x392e25,x,y+r*1.62,z,r*.86,.1,r*.86)
    for(let j=0;j<5;j++)leaf(0x72924b,x,y+r*1.6,z,r*.6,r*(.5+rand()),j*1.24,.7)
  }
  function building(x:number,z:number,w:number,d:number,h:number,wall:number,trim:number){
    box(wall,x,h/2,z,w,h,d)
    const cross=x===613,span=cross?d:w,length=cross?w:d,a=cross?.33:.42
    const rise=span*.5*Math.tan(a),yaw=cross?pi/2:0
    for(const i of [-1,1]){
      const shift=i*(span/4+1)
      box(roof,x+(cross?0:shift),h+rise*.5,z-(cross?shift:0),(span/2+5)/Math.cos(a),2,length+8,yaw,0,-i*a)
      box(post,x+(cross?0:2*shift),h-1,z-(cross?2*shift:0),1.2,2.4,length+8,yaw)
    }
    const n=Math.ceil(rise/1.75)
    for(let j=0;j<n;j++)box(trim,x,h+(j+.5)*rise/n,z,span*(1-j/n),rise/n-.035,length+.6,yaw)
  }
  building(613,680,274,260,50,0xede6d9,0x779ba9)
  building(525,807,100,144,49,0xe8dfce,0x7696ab)
  building(705,791,94,108,49,0xefe8db,0x7c98ae)
  for(let j=0;j<7;j++){
    box(0x8ba7b7,475,38+j*1.6,689,1.9,1.5,282)
    box(0x8ba7b7,751,38+j*1.6,691,1.9,1.5,284)
    box(0x8caec0,705,38+j*1.6,845,94,1.5,1.9)
  }
  // Blue painted brick flanks the inset window. Trim and red panel
  // doors are visible from the porch and the first frames at the side.
  for(let j=0;j<27;j++){
    for(const side of [-1,1])for(let i=0;i<8;i++){
      const x=705+side*(16.95+i*3.89+(j%2)*1.78)
      box(0x91b5c7,x,.73+j*1.41,845.36,3.79,1.34,.92)
    }
  }
  box(white,642,18,811,22,38,2)
  box(0x973638,642,18,812,19,36,1.2)
  part('disc',white,642,21,812.8,5.65,.6,11,0,pi/2)
  part('disc',0x4b605f,642,21,813.2,5.1,.43,10.5,0,pi/2)
  box(0xa53732,474.54,18,823,1,36,18)
  box(0x374442,473.97,24,823,.5,19,14)
  for(let i=-1;i<=1;i++){
    box(white,473.63,24,823+i*6.9,.38,19,.43)
    box(white,473.63,24+i*9.3,823,.38,.43,14)
  }
  for(const z of [819,827])box(0x8a2926,473.89,7.5,z,.5,11,6.2)
  ball(steel,473.6,14,830,.77)
  for(const z of [836,846,856]){
    const c=z===836?0x285797:0x444847
    box(0x353d42,465,8,z,10,16,8.9)
    box(c,465,16.46,z,10.7,1.31,9.63)
  }
  box(0xc3b8a4,525,17,879.1,83,34,1)
  for(let n=0;n<8;n++)box(0xddd5c6,525,2+n*4.2,880,81,3.95,1)
  for(const [x,z,yaw] of [[597,811,0],[705,846,0],[475,765,1],[475,721,1],[475,667,1],[751,731,1],[751,604,1]]){
    box(white,x,24,z,31,33,1.85,yaw*pi/2)
    box(0x383533,x,24,z,27,29,2,yaw*pi/2)
    for(const s of [-1,1])box(s>0?0x495859:0x363d3c,x,24+s*6.96,z,25,13.12,2.48,yaw*pi/2)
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
    for(let j=1;j<n*6;j++)bar(rail,[x+j*(a-x)/(n*6),0,z+j*(b-z)/(n*6)],[x+j*(a-x)/(n*6),44,z+j*(b-z)/(n*6)],.083)
    for(let j=1;j<44;j+=1.2)bar(0x5f6765,[x,j,z],[a,j,b],.052)
  }
  for(const x of [634,642,694,708,730])pot(x,8.34,334,x===730?5.4:3.5,x===730?0x267394:0x5b6b66)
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
  for(const x of [442,460])for(const z of [686,704])box(rail,x,8,z,1.3,16,1.3)
  for(let n=0;n<7;n++){
    for(const x of [442,460])box(0x554a40,x,1+n*2.34,695,.6,1.39,18)
    for(const z of [686,704])box(0x554a40,451,1+n*2.34,z,19,1.39,.58)
  }
  box(0x675341,451,6.8,695,17,13.6,17)
  for(let j=0;j<140;j++)leaf([0xb37c43,0x8a5632,0x584328][j%3],444+rand()*14,13.47+rand(),688+rand()*14,1.24,2.47,j*2.4,1.07)
  box(0x96978c,461,7,602,17,14,19)
  box(0xdcdac9,461,.5,602,20,1,25)
  box(0x969890,464,8,785,19,16,14)
  box(white,462,7,798,14,14,8)
  part('disc',0x767c75,462,7,802,5.6,.27,5.6,0,pi/2)
  for(let i=0;i<19;i++)box(white,462,7,802.2,11,.099,.3,0,0,i*pi/19)
  for(const z of [594,600,606,610])box(rail,452,7,z,.71,13,.34)
  for(let i=0;i<11;i++)box(rail,454,8,779+i*1.16,.38,13,.48)
  box(0x9a9d97,474,24,791,3,11,7)
  for(const z of [791,795,800])bar(white,[473,0,z],[473,26,z],.38)
  bar(0x503a31,[473,2,613],[473,49,613],.83)
  // Pale blue basin, foot ring and small stone figure.
  const blue=0x9ac7d9
  part('pole',blue,438,6,558,.47,12,.47)
  for(const a of [0,pi/2])box(blue,438,.37,558,7.6,.33,.36,a)
  part('disc',blue,438,12,558,5,1.8,5)
  part('disc',0xbcddeb,438,13,558,5.07,.43,5.07)
  part('disc',0xc2dfe3,438,13,558,4.6,.3,4.6)
  part('disc',rail,438,13.4,558,1.8,.4,1.8)
  ball(0xf5be27,438,13.96,558,.6)
  box(blue,438,14,554,3.1,5,2)
  box(rail,438,16.6,554,3.1,.43,2)
  ball(0x2f3b45,438,15.1,555,.59,.59,.39)
  ball(steel,434,2,573,1.65,2.3);ball(steel,434,4.9,573,1.2)
  for(let n=0;n<10;n++)box(rail,452,1+n*1.26,602,.5,.65,18)
  ball(rail,457,.4,376,4,3,4)
  for(let n=0;n<6;n++)box(steel,457,1.3,376,.4,.4,7,n*.55)
  box(0xaa3e2c,798,31,495,8,1,6)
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
  coil(438,558,blue,4.22,1,.22)
  box(0x8b6447,434,.58,563,4.95,1.17,4,.28)
  coil(846,376,rail,6.5);coil(873,248,rail,5,5)
  coil(805,539,steel,6,4);coil(670,918,post,8);coil(343,1020,rail,8,2)
  coil(354,887,0x87812c,5,3)
  box(white,349,4,888,.83,8,.83)
  bar(0xb66d37,[874,.35,251],[878,.35,299],.26)
  // The flat line lies on the walk. Interpolate between visible stretches,
  // without assuming a connection to plumbing or the lake pump.
  const hose=[[846,382],[842,393],[843,399],[837,415],[834,440],[828,448],[827,471],[823,490],
    [824,506],[826,514],[828,530],[834,542],[837,556],[838,567],[832,580],[820,585],[813,584]]
  for(let i=1;i<hose.length;i++){
    const [x,z]=hose[i-1],[u,v]=hose[i]
    beam(0x2274c7,[x,.22,z],[u,.22,v],1.54,.19)
    beam(0x4b9ce8,[x,.32,z],[u,.32,v],1.01,.082)
    part('disc',0x216fc3,x,.23,z,.78,.2,.78)
  }
  for(const [x,z,c] of [[817,549,0x32638c],[813,556,0xe6e6d8],[817,560,0x879b45]])pot(x,0,z,4.3,c)
  for(const [x,z] of [[835,503],[836,509],[810,524],[812,534],[812,544],[809,571],[805,574]])pot(x,0,z,3.18,0x31332e)
  bar(rail,[328,.34,1040],[337,.34,1026],.44)
  bar(rail,[337,.34,1026],[354,.37,1017],.44)
  bar(rail,[354,.37,1017],[359,.37,1002],.44)
  part('pot',0x474649,312,6.3,1027,6.27,12.6,6.27)
  part('disc',0x353731,312,12.66,1027,5.9,.2,5.9)
  for(const z of [1012,1016,1020,1024,1028])box(rail,367,5.51,z,6,.22,.24)
  for(const [x,z] of [[833,464],[832,479],[815,885],[824,889]]){
    box(rail,x,4,z,.18,8,.18)
    box(0x8daf2d,x+1.3,7,z,2.5,1.6,.13)
  }
  building(804,650,51,51,34,0x94b7c3,white)
  for(const x of [779,829])for(const z of [625,675])box(white,x,17,z,2,35,2)
  for(let j=1;j<16;j++){
    box(0x6e889c,778+j*3.2,16.9,624.36,.19,33,.58)
    box(0x6e889c,829.68,16.9,624+j*3.2,.58,33,.19)
  }
  box(0x7792a5,804,15,623.96,24,30,1.5)
  for(const x of [792,816])box(white,x,15,622.98,1.86,30,.95)
  for(const y of [1,15,30])box(white,804,y,622.84,25,1.77,.92)
  box(rail,814,14,622,1.23,1.74,.76)
  for(const x of [782,785,787])beam(0xb49166,[x,.36,615],[x+2,22+rand()*8,624],1.42,.76)
  for(let j=0;j<6;j++)box([0x466859,0x873739,0xe2d7b3][j%3],819+j%2*3.2,.96+j*1.67,616,12,1.86,7,.083*j)
  for(let j=0;j<7;j++){
    for(let n=0;n<j+2;n++)part('pot',j%3?0x393b37:0xb96949,757+j*4,1.9+n*1.24,608,2.11,3.8,2.11)
  }
  box(0x473e33,769,14,603,27,1.5,18)
  for(const x of [757,781])for(const z of [595,611])box(post,x,19,z,1.5,38,1.5)
  for(let i=0;i<3;i++){
    box(rail,788,2+i*3,603-i*6,14,1,6)
    for(let j=0;j<3;j++)pot(783+j*5,2.5+i*3,603-i*6)
  }
  box(0x756853,769,39,603,32,1,24,0,.09)
  for(let i=0;i<6;i++)pot(759+i*4,15,603,1.8)
  for(let i=0;i<23;i++)pot(791+rand()*18,0,586+rand()*29,1+rand()*.92)
  for(let i=0;i<30;i++)pot(777+3.12*(i%6),0,571+Math.floor(i/6)*3.1,1.52,rail)
  for(let j=0;j<10;j++)pot(830+rand()*7,0,604+rand()*21,2.7,j%3?rail:white)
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
  for(const x of [786,814])for(let i=0;i<23;i++){
    let u=x+rand()*3,v=868+rand()*13
    for(let j=0;j<8;j++){
      const a=x+rand()*6-3,b=867+rand()*15
      bar(i%3?0x6a493c:0x856954,[u,4*j,v],[a,4*j+4,b],.15+rand()*.13,true)
      u=a;v=b
    }
  }
  ball(post,817,2,886,1.8,2.7);ball(post,817,4.5,885,1.3)
  for(const s of [-1,1]){
    ball(post,817+s*.6,6,885,.44,1.5,.54)
    ball(0x433128,817+s*.78,4.7,884.05,.21)
    ball(post,817+s*.94,2.68,884.67,.51,.98,.61)
  }
}
