import {front} from '../model'
import type {Parts,XYZ} from './batch'

// Front walk 0:02–2:05, then the reverse view in garden loop 19:41–20:02.
export function frontBorder({part,bar,ball,box,leaf,rand,beam}:Parts){
  const bronze=0x434344,steel=0x888985,red=0xbd2c36,white=0xf3edde,pi=Math.PI
  part('petal',0xb09873,573,2,962,7,5,6,.6,.18,.09)
  for(let i=0;i<132;i++){
    const a=i*2.4,h=Math.abs(Math.sin(i*527)),d=Math.sqrt(1-h*h)
    part('petal',i%3?0x90835c:0x6a6147,573+6.64*d*Math.sin(a),2+4.71*h,962+5.71*d*Math.cos(a),.412,.226,.27,a)
  }
  for(const x of [566,580])bar(bronze,[x,0,966],[x+(573-x)*.31,2,964],.85)
  box(0xaa946f,702,6,863,4.3,12,4.3)
  for(const y of [1,4,10,13,15])part('disc',0x978467,702,y,863,2.77,.81,2.77)
  ball(0xab9778,702,13,863,2.4,3,2.3)
  part('pot',0xa46240,705,1.44,867,2.86,2.9,2.86)
  part('disc',0x61472c,705,2.92,867,2.42,.2,2.42)

  // Low seasonal figures and spot lights beside the boulder.
  for(const [i,x] of [567,572,577,582].entries()){
    const c=[0x977449,0x8e9371,0xab7c4b,0xe4c990][i]
    ball(c,x,3,955,2.5,3.15,2.22)
    ball(c,x,6.1,955,2.17,2,2.14)
    for(const s of [-1,1]){
      ball(bronze,x+s*.82,6.35,956.89,.22)
      ball(c,x+s*1.3,7.6,955,.72,i===1?1.95:.83,.57)
    }
    if(i===3)part('cone',red,x,9,955,2.38,3.33,2.38)
    if(i===2){
      part('disc',bronze,x,7.9,955,2.94,.4,2.94)
      part('pole',bronze,x,9,955,1.91,2.8,1.91)
    }
    if(i<2)part('disc',red,x,4.64,955,2.42,.76,2.42)
  }
  const border=[[561,936],[566,957],[580,964],[602,966],[624,967],[646,968],[668,968],[690,969],[712,967],[734,962],[752,956],[763,943]]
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
  part('pot',0x969289,695,5,924,1.7,10,1.7)
  part('pot',0x948579,695,10,924,6.3,1.9,6.3)
  part('disc',0x627579,695,10.96,924,5.45,.14,5.45)
  // Long black neck, layered metal wing feathers, pointed bill.
  for(const x of [731,733])bar(bronze,[x,0,935],[x,11,935],.24)
  ball(0x515562,732,12,935,4.55,2.87,3)
  for(const s of [-1,1])for(let j=0;j<5;j++)for(let k=0;k<5;k++){
    const x=734.92-j*1.13,y=14.6-k*1.05
    leaf([0x858483,0x53545a,0x6d6971][(k+j)%3],x,y,935+s*(2.2+.32*Math.sin(k)),
      1.24,2.7+rand(),-pi/2+s*.17,1.87+.04*j)
  }
  const neck:XYZ[]=[[734,12,935],[736,14,935],[736.7,16,935],[736,18.2,935],
    [735.8,20.7,935],[736.65,22.28,935],[738,22.9,935]]
  for(let j=1;j<neck.length;j++)bar(bronze,neck[j-1],neck[j],1.11-j*.094)
  ball(bronze,738,22.9,935,1.62,1,1)
  ball(0xc79f5f,738.4,23,935.93,.24)
  bar(bronze,[739,22.9,935],[742,23.25,935],.58,true)
  bar(0x675643,[742,23.25,935],[744.5,23.62,935],.32,true)
  // Small seated stone figure.
  ball(steel,623,2,940,3.6,2.4);ball(steel,623,5,940,2.2,2.8);ball(steel,623,8,940,1.65)
  for(const s of [-1,1])bar(steel,[623+s*1.69,6,940],[623+s*1.64,3,941.9],.75)
}

export function kitchenBeds({part,bar,ball,box,leaf,rand}:Parts){
  const rail=0x32332e,white=0xe8e4d9,pi=Math.PI
  // A sunken perforated insert and four feet on the terracotta trough.
  box(0x452e24,367,.82,1020,6.6,.57,19.6)
  for(const side of [-1,1]){
    box(0xbd6441,367+side*3.29,2.99,1020,.39,4.78,20,0,0,-.055*side)
    box(0xda8050,367+side*3.45,5.34,1020,.52,.46,20.57)
    box(0xc06b47,367,2.99,1020+side*9.8,6.64,4.78,.39)
    box(0xda8050,367,5.34,1020+side*10,7.29,.46,.52)
    for(const v of [-1,1])part('disc',0x332d29,367+side*2.8,.44,1020+8.7*v,.68,.88,.68)
  }
  for(let i=0;i<31;i++)box(0x352e29,367,2.1,1011+i*.6,6.18,.17,.203)
  for(let j=0;j<=10;j++)box(0x50473e,364+j*.6,2.13,1020,.187,.158,18.55)
  // Rounded corrugated panels. The pale elbow shares its soil level with
  // the long bed. Only the fence-side bed holds propagation trays.
  for(const bed of [...front.beds,{id:'tray',rect:[319,716,18,49],kind:'tray'}]){
    const [a,b,w,d]=bed.rect,x=a+w/2,z=b+d/2
    const light=bed.kind==='shoot'||bed.kind==='tray'
    function layer(c:number,y:number,h:number,inset:number){
      const r=4.75-inset
      box(c,x,y,z,w-9.5,h,d-2*inset)
      box(c,x,y,z,w-2*inset,h,d-9.5)
      for(const i of [-1,1])for(const k of [-1,1])
        part('disc',c,x+i*(w/2-4.75),y,z+k*(d/2-4.75),r,h,r)
    }
    layer(light?0xaca99b:0x975535,4,8,.47)
    for(let j=0;j<5;j++)layer(light?white:0xc47b4d,.74+j*1.55,1.06,0)
    layer(light?0xd4d3c4:0xb8aba0,8.02,.42,-.12)
    layer(0x493327,8.27,.16,.53)
    for(let j=0;j<125;j++)ball(j%2?0x36281e:0x805841,a+3+rand()*(w-6),8.33,b+3+rand()*(d-6),.24,.14,.29)
    if(bed.kind==='tray'){
      for(let i=0;i<3;i++){
        box(rail,x,8.55,b+8+i*11,14,.49,10)
        for(let j=0;j<12;j++){
          const u=x-5.1+(j%4)*3.41,v=b+4.7+i*11+Math.floor(j/4)*3.33
          part('pot',rail,u,9.5,v,1.55,2,1.55)
          part('disc',0x50402d,u,10.53,v,1.31,.14,1.31)
        }
      }
      bar(0x61422d,[x,8,b+41],[x,28,b+41],.34)
      box(0x1e9b81,x,20,b+41,2.42,.74,.8)
    }
    if(bed.kind==='wire'||bed.kind==='tomato'){
      for(let i=0;i<=12;i++)box(i%6?0xb6b5ae:rail,x,21,b+i*d/12,i%6?.14:.5,26,i%6?.14:.5)
      for(let i=0;i<=6;i++)box(0xb6b5ae,x,9+i*4,b+d/2,.14,.14,d)
    }
    if(bed.kind==='herb')for(const dz of [-4,4])box(0x292928,x,8.54,z+dz,w-2,.44,.44)
  }

  // Offset rows of tapered pockets on a black base, with runners spilling
  // out between them. The red tower has seven tiers in the front video.
  for(const x of [323,362]){
    const c=x===323?0xb43e40:white
    part('disc',rail,x,.68,1038,5.7,1.35,5.7)
    for(let n=0;n<7;n++){
      const y=1.25+n*3.45
      part('pot',c,x,y+1.78,1038,4.6,3.64,4.6)
      for(let j=0;j<6;j++){
        const a=j*pi/3+(n%2)*pi/6,u=x+4.38*Math.sin(a),v=1038+4.38*Math.cos(a)
        part('pot',c,u,y+1.72,v,2.31,3.45,2.31)
        part('disc',c,u,y+3.45,v,2.43,.25,2.43)
        part('disc',0x35271c,u,y+3.61,v,2.12,.1,2.12)
        if(n<2&&rand()>.4)continue
        for(let k=0;k<3;k++){
          const yaw=a+(k-1)*1.17,h=n===6?3.2:1.15
          const tip:XYZ=[u+Math.sin(yaw)*2.65,y+3.55+rand()*h,v+Math.cos(yaw)*2.65]
          bar(0x607939,[u,y+3.53,v],tip,.076,true)
          for(let l=-1;l<=1;l++)leaf([0x668b32,0x6d9c3f,0x8fa245][l+1],...tip,1.43,2.15,yaw+l,1.31+rand()*.95)
        }
      }
    }
  }
  // Flared black steel and suspended red trays (garden loop 0:23).
  for(let i=0;i<24;i++){
    const a=i*pi/12,u=Math.cos(a),v=Math.sin(a)
    if(i%4===0){
      bar(rail,[353+u*4,0,817+v*4],[353+u*4,15,817+v*4],.3)
      bar(rail,[353+u*4,15,817+v*4],[353+u*7,27,817+v*7],.32)
      bar(rail,[353+u*7,27,817+v*7],[353+u*14,34,817+v*14],.31)
    }
    for(const [y,r] of [[9,4],[15,4],[34,14]])bar(rail,[353+u*r,y,817+v*r],[353+r*Math.cos(a+pi/12),y,817+r*Math.sin(a+pi/12)],.25)
  }
  for(const x of [339,367]){
    for(const s of [-1,1])bar(rail,[x,34,817],[x+3*s,28,817],.09)
    box(0x964539,x,27.5,817,7.3,1.55,5.7)
    box(0x66372d,x,28.34,817,6.6,.24,5.2)
  }
}
