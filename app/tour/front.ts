import {raisedBed,sprays} from './copper'
import {winter} from './winter'
import {stoneBases} from './stone'
import {front} from '../model'
import type {Parts,XYZ} from './batch'

// Front walk 0:02–2:05, then the reverse view in garden loop 19:41–20:02.
export function frontBorder(parts:Parts){
  const {part,bar,beam,frame}=parts
  parts.seeded(728,()=>stoneBases(parts))
  const bronze=0x434344,red=0xbd2c36,white=0xf3edde,pi=Math.PI
  parts.seeded(2312,()=>winter(parts))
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
  // The coontie overhangs a shallow, weathered pedestal bath. There is
  // a second raised ring and a seam in the central dry insert.
  part('pot',0x928d82,695,4.74,924,1.84,9.47,1.84)
  part('basin',0x978572,695,9.976,924,6.34,2.611,6.34)
  part('water',0x7a7362,695,10.41,924,5.46,.235,5.46)
  part('rim',0x8a7567,695,10.784,924,1.822,1.822,2.14,0,pi/2)
  part('disc',0x685543,695,10.566,924,1.79,.316,1.79)
  part('disc',0xa18c72,695,10.721,924,1.647,.071,1.647)
  bar(0x584938,[693.62,10.759,923.199],[696.29,10.759,924.874],.033)
  bar(0x584938,[694.889,10.759,924.031],[695.082,10.759,923.701],.035)
  parts.leaf(0xbf844c,696.135,10.538,927.411,.513,1.412,-.064,1.547)
  bar(0x8a603f,[696.151,10.561,927.275],[696.031,10.594,928.684],.021)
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
        part('pinna',k?0x617d27:0x456918,u,h,v,len*.201,len,len*.481,side===1?2.895:1.064,
          (i<4?.596:1.121)+.074*k,side*.097)
      }
    }
  })
  frame('bowl',695,10.873,924,20.869,.21,1.069,.531)
  // Long black neck, layered metal wing feathers, pointed bill.
  for(const x of [731,733])bar(bronze,[x,0,935],[x,11,935],.24)
  part('iron',0xffffff,732,0,935,1,1,1,.083)
  frame('heron',734.6,14.875,935,31.74,.354,.077)
}

export function kitchenBeds(parts:Parts){
  const {part,bar,ball,box,leaf,rand}=parts
  parts.seeded(170206,()=>sprays(parts))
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
    if(light){
      layer(0xaca99b,4,8,.47)
      for(let j=0;j<5;j++)layer(white,.74+j*1.55,1.06,0)
      layer(0xd4d3c4,8.02,.42,-.12)
    }else parts.seeded(x+z,()=>raisedBed(parts,x,z,w,d))
    layer(0x493327,8.27,.16,.53)
    for(let j=0;j<125;j++)ball(j%2?0x36281e:0x805841,a+3+rand()*(w-6),8.33,b+3+rand()*(d-6),.24,.14,.29)
    if(bed.kind==='tray'){
      // Flats with round seed cells, two short nursery labels and loose
      // starter pots at the far end. Specks of perlite sit in the soil.
      for(const s of [-1,1]){
        bar(rail,[x+s*w/2,8.34,b+4.75],[x+s*w/2,8.34,b+d-4.75],.157)
        for(let k=0;k<5;k++)for(const q of [14,32])part('bud',0x83827e,x+s*(w/2+.03),.942+k*1.55,b+q,.154,.19,.196)
      }
      parts.seeded(230716,()=>{
        function cell(u:number,v:number,loose=false){
          part('pot',0x302d2c,u,9.733,v,1.57,2.418,1.57)
          part('disc',0x1b1916,u,10.941,v,1.413,.081,1.413)
          part('disc',0x443026,u,10.976,v,1.265,.045,1.265)
          for(let k=0;k<36;k++){
            const a=k*2.4,r=Math.sqrt(rand())*1.196
            part('round',[0xdad1b9,0x66412e,0xa5896a,0x41291d,0x322119,0xb09e87][k%6],
              u+r*Math.cos(a),11.01,v+r*Math.sin(a),.044+rand()*.098,.051+rand()*.071,.066+rand()*.099,a)
          }
          if(loose)part('disc',rail,u,8.577,v,1.089,.458,1.089)
        }
        for(let i=0;i<3;i++){
          const n=i===2?2:3,m=i===2?3:4,c=b+7.88+i*11.44
          box(0x232226,x,8.681,c,m*3.51,.39,n*3.51)
          box(0x383535,x,10.602,c,m*3.51,.691,n*3.51)
          for(let k=0;k<m;k++)for(let j=0;j<n;j++)cell(x+(k-(m-1)/2)*3.51,c+(j-(n-1)/2)*3.51)
          for(const s of [-1,1]){
            const u=x+s*(m-1)*1.72,v=c+s*(n-1)*1.644
            part('brick',0xe8e7dd,u,11.398,v,2.062,.849,.086,.131*s,-.3)
            box(0xe8e7dd,u,11.187,v+.121,.433,1.039,.083,.131*s,-.3)
          }
        }
        cell(x+1.8,b+37,true);cell(x-1.8,b+38.4,true)
        for(let j=0;j<4;j++){
          const a=j*1.571,tip:XYZ=[x+Math.cos(a)*5,14+j*2,b+43+Math.sin(a)*4]
          bar(0x765737,[x,10,b+42],tip,.111,true)
          for(let n=0;n<8;n++)leaf([0x648336,0x427033,0x375128][n%3],tip[0],tip[1]-n*.613,tip[2],1.678,2.871,a+n*2.4,1.22,'leaf')
        }
      })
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
          const yaw=a+(k-1)*1.17,h=n===6?3.7:1.88
          const tip:XYZ=[u+Math.sin(yaw)*3.02,y+3.55+rand()*h,v+Math.cos(yaw)*3.02]
          bar(0x607939,[u,y+3.53,v],tip,.076,true)
          for(let l=-1;l<=1;l++)leaf([0x3e682e,0x4a762e,0x779238][l+1],...tip,l?1.611:1.924,l?2.15:2.48,yaw+1.137*l,1.02+rand()*1.18,'strawberry')
        }
      }
    }
  }
  parts.frame('hoop',353,17.69,817,54.22,1.44,-.137,.59)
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
