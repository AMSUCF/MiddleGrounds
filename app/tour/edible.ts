import {front} from '../model'
import {bananaHeart} from './specimens'
import type {Parts,XYZ} from './batch'

export function edibleGarden({part,bar,ball,leaf,rand,frame,place,seeded}:Parts,
  bush:(x:number,z:number,r:number,colors:number[],y?:number)=>void){
  const green=[0x548532,0x769c3c,0x649838,0x3f7728]
  const jitter=(r:number)=>(rand()-.5)*r*2
  // The two December stands have the same rusty, overlapping cone
  // scales and undulating blades which spiral up a single cane.
  for(const [cx,cz] of [[275,1144],[344,1120]]){
    const large=cx===275
    for(let j=0;j<12;j++){
      const a=j*2.4,r=j?(large?3.98:3.34)+rand()*2.47:0
      const x=cx+r*Math.sin(a),z=cz+r*Math.cos(a),h=(large?22:15)*(j?.61+rand()*.423:1.146)
      const stem=(t:number):XYZ=>[x+1.76*Math.sin(t*2.1+a)*t,h*t,z+Math.cos(3.61*t+a)*t]
      for(let i=1;i<=6;i++)bar(0x6f9037,stem((i-1)/6),stem(i/6),.224)
      for(let k=0;k<13;k++){
        const f=k/12,dir=a+2.198*k,len=(large?9.18:7.35)*(.862+rand()*.304)
        leaf(green[k%4],...stem(.14+f*.789),len*.393,len,dir,2.18-f*1.17,'herb')
      }
      if(j%3)continue
      const [u,y,v]=stem(1)
      if(!j)frame(large?'ginger':'lobed',u,y+1.07,v,large?12.42:8.84,large?.5:.462,.418)
      part('bud',0x9f683a,u,y+.906,v,.341,1.301,.347)
      for(let n=0;n<32;n++){
        const theta=n*2.399,f=n/32,d=.619*Math.sin((.162+f*.846)*Math.PI)**.74
        const color=[0x8caa38,0xb9a44a,0x9c6435,0xae5934,0xbd6942][Math.floor(f*5)]
        part('spoon',color,u+d*Math.sin(theta),y-.328+f*2.454,v+d*Math.cos(theta),
          .791,.31,.874,theta,-1.263-.312*f)
      }
    }
  }
  for(const {rect:[x,z,w,d],kind} of front.beds){
    if(kind==='wire')continue
    const spacing=kind==='shoot'?4:kind==='tomato'?12:8
    for(let u=x+4;u<=x+w-3;u+=spacing)for(let v=z+4;v<=z+d-3;v+=spacing){
      if(kind==='shoot'||kind==='herb'){
        const shoot=kind==='shoot'
        for(let k=0;k<(shoot?4:24);k++){
          const h=(shoot?5:7)*(.36+rand()*.65)
          part('grass',green[k%4],u+jitter(1),8,v+jitter(1),shoot?.25:.49,h,.45*h,k*2.4,jitter(.46))
        }
        continue
      }
      const tomato=kind==='tomato',h=(tomato?19:10)*(.65+rand()*.49)
      bar(0x667c33,[u,8,v],[u+1,8+h,v],.17,true)
      for(let j=0;j<8;j++){
        const a=j*2.4,y=9+h*j/8
        const tip:XYZ=[u+Math.sin(a)*4,y+1,v+Math.cos(a)*4]
        bar(0x56702c,[u+j/8,y,v],tip,.11,true)
        for(let i=-1;i<=1;i++)leaf(green[j%4],...tip,1.48,3.57,a+i,1.3+rand()*.79)
        if(j!==4&&j!==6)continue
        for(let k=0;k<(tomato?5:1);k++){
          const p:XYZ=[tip[0]+Math.sin(k*2.4),y-k*.58,tip[2]+Math.cos(k*2.4)]
          bar(0x647937,tip,p,.083,true)
          if(tomato)part('tomato',[0xabbb40,0xe95326,0xc3ba37,0xe88529,0xadbc46][k],...p,.7,.72,.71,rand()*6)
          else{
            const ripe=(u+v+j)%3===0
            part('pepper',ripe?0xbd2018:0x7b9e35,...p,.65,1.05,.626,rand()*6,Math.PI-.175)
            bar(0x588131,tip,[p[0],y+1,p[2]],.064)
          }
        }
      }
    }
  }
  // Banana clump. The hanging maroon bract is below a long exposed stem
  // with small green fruit up against the crown (garden loop 16:03).
  for(let i=0;i<4;i++){
    const x=i?879+jitter(8):872,z=i?669+jitter(10):664,h=i?35+rand()*19:48
    bar(0x8c9454,[x,0,z],[x,h,z],2.57,true)
    for(let j=0;j<14;j++){
      const a=j*2.4,len=19+rand()*16
      const u=x+Math.sin(a)*3,v=z+Math.cos(a)*3
      bar(0x93aa4e,[x,h-10,z],[u,h+2,v],.76,true)
      part('banana',green[j%4],u,h+2,v,len*.3,len,len,a,j*.093-.3,jitter(.26))
      if(j<9)part('banana',j%2?0x775637:0xa8865a,u,h-9-j*2,v,3,12,5,a,2.65)
    }
    if(i)continue
    bar(0x727835,[x,h,z],[x-6,h-4,z],.77)
    bar(0x725836,[x-6,h-4,z],[x-6,h-21,z],.42)
    for(let k=0;k<33;k++){
      const a=k*2.4,y=h-4-Math.floor(k/11)*1.32
      const bend:XYZ=[x-6+2.5*Math.sin(a),y-.71,z+2.5*Math.cos(a)]
      bar(0x91a13b,[x-6,y,z],bend,.5)
      const tip:XYZ=[x-6+3*Math.sin(a),y+1.05,z+3*Math.cos(a)]
      bar(0xa4ae48,bend,tip,.51,true)
      // A small pale corolla and a drying brown style persist on each fruit.
      for(let j=0;j<4;j++)part('ray',j%2?0xf1cfa2:0xd9957d,...tip,.51,.27,.57,j*1.57,-.97)
      bar(0x573125,tip,[tip[0],y+1.79,tip[2]],.106,true)
    }
    for(let k=0;k<25;k++){
      const y=h-8.07-k*.475
      part('disc',k%2?0x53442f:0x49422c,x-6,y,z,.606,.245,.635,k,.137)
      part('disc',0x918462,x-6,y+.092,z,.62,.066,.65,k,.118)
    }
    frame('banana',x-6,h-13.819,z,35.74,-.849,-.412)
    place(bananaHeart(),x-6,h-19.413,z)
  }
  // Star fruit and the weeping yaupon by the drive.
  for(const [x,z,h] of [[789,724,35],[431,940,25]]){
    bar(0x684732,[x,0,z],[x,h,z],1.22,true)
    for(let j=0;j<10;j++){
      const a=j*2.4,u=x+Math.sin(a)*h*.37,v=z+Math.cos(a)*h*.37,top=h*(.68+rand()*.46)
      bar(0x654736,[x,h*.36,z],[u,top,v],.72,true)
      bush(u,v,h*.23,green,top-3)
      if(x===789){
        for(let k=4;k<8;k++){
          const t=k/8
          for(const s of [-1,1])leaf(green[k%4],x+(u-x)*t,h*.36+(top-h*.36)*t,
            z+(v-z)*t,1.82,4.5,a+s*1.24,1.69)
        }
        if(j%2)for(let k=0;k<2;k++){
          const t=.27+.28*k,px=x+(u-x)*t,pz=z+(v-z)*t,y=h*.36+(top-h*.36)*t-1.9
          const end:XYZ=[px+2.216,y-.163,pz+2.576],len=k?1.046:1.71
          if(j===1&&!k)seeded(231289,()=>{
            // The young fruit hang together off red pedicels just below
            // the fork. Place the five keels on each side of its long axis.
            const yaw=1.104,dx=Math.cos(yaw),dz=Math.sin(yaw)
            const pos=(u:number,v:number,w:number):XYZ=>[end[0]+u*dx+w*dz,end[1]+v,end[2]-u*dz+w*dx]
            const knot=pos(-.751,2.331,-.21)
            bar(0x674830,[px,y+1.9,pz],knot,.168,true)
            bar(0x5e432e,knot,pos(1.78,4.45,-.9),.229)
            bar(0x67432e,pos(1.78,4.45,-.9),pos(3.551,-1.3,-1.38),.342)
            for(const [i,[u,v,w,r,tilt]] of [[-1.336,-.063,.093,.897,-.458],[.432,-.217,.244,1.033,.357],
              [1.846,.951,-1.074,1.081,.134],[.309,1.463,-1.306,1.139,-.068],[4.113,.807,-.43,1.067,.185]].entries()){
              const len=r*1.522
              const tip=pos(u-len*Math.sin(tilt),v+len*Math.cos(tilt),w)
              const stem=pos(u-len*Math.sin(tilt)-.096,v+len*Math.cos(tilt)+.339,w-.127)
              bar(0x92502e,i<2?knot:i===4?pos(2.16,3.32,-.91):pos(.796,3.647,-.66),stem,.054,true)
              bar(0x9a5533,stem,tip,.047)
              part('starfruit',i<2?0xfff9dd:0xdde5a8,...pos(u,v,w),r*.825,len,r*.825,yaw,0,tilt)
            }
            const colors=[0x468032,0x5b911f,0x769b33,0x4a7828,0x456327]
            for(let i=0;i<17;i++){
              const side=i%2?1:-1,a=rand()*2.3
              const reach=1.47+rand()*3.91,fall=3+rand()*5
              const root=i<2?knot:i%3?pos(1.748,4.33,-.861):pos(-1.426,3.36,-1.997)
              if(i%3===0)bar(0x654230,knot,root,.097)
              let prev=root
              for(let n=1;n<=5;n++){
                const t=n*.2
                const at:XYZ=[root[0]+dx*reach*t*side-dz*(a+.461)*t,root[1]-t*t*fall+Math.sin(t*3)*1.033,
                  root[2]-dz*reach*t*side-dx*(a+.461)*t]
                bar(0x94482f,prev,at,.037,true)
                const size=1.867+.923*rand()
                for(const s of [-1,1])leaf(colors[(n+i)%5],...at,size*.454,size,yaw+s*1.305+rand()*.343,
                  1.382+t+.61*rand(),'leaf')
                prev=at
              }
            }
            leaf(0x5b8725,...knot,1.2,2.9,yaw-1.12,1.362,'leaf')
            leaf(0x729a3a,...pos(.86,3.321,-.49),1.316,2.337,yaw-1.077,1.941,'leaf')
            frame('carambola',...pos(.472,.283,0),7.323,yaw,.119,.694)
          })
          else{
            bar(0x6b5538,[px,y+1.9,pz],[end[0],end[1]+len,end[2]],.066)
            part('starfruit',0xffffff,...end,k?.627:.933,len,k?.627:.908,a,.122)
          }
        }
      }
      if(x===431)for(let i=0;i<12;i++){
        const px=u+jitter(3),pz=v+jitter(3),length=9+rand()*9
        bar(0x857347,[px,top,pz],[px,top-length,pz],.091,true)
        for(let k=0;k<length;k+=1.25)leaf(0x70813a,px,top-k,pz,.83,1.77,k*2.4,2.1)
      }
    }
  }
  // Small purple fruit in rings around the canes, then the berries beyond the arch.
  for(let j=0;j<7;j++){
    const a=j*2.4,u=882+Math.sin(a)*10,v=778+Math.cos(a)*11,h=12+rand()*14
    bar(0x695032,[882,0,778],[u,h,v],.21,true)
    for(let k=4;k<=10;k++){
      const t=k/10,px=882+(u-882)*t,pz=778+(v-778)*t
      for(const s of [-1,1]){
        const angle=a+s*1.38,tip:XYZ=[px+1.181*Math.sin(angle),h*t+.28,pz+1.181*Math.cos(angle)]
        bar(0x80553e,[px,h*t,pz],tip,.071,true)
        leaf(green[k%4],...tip,2.851,5.27,angle,1.571+.45*Math.sin(k),'herb')
      }
      if(!j&&k===8)frame('beautyberry',px,h*t,pz,9.31,-.34,.328)
      for(let i=0;i<36;i++){
        const theta=i*2.4,d=.441+jitter(.137)
        part('bud',[0x511750,0x641966,0x341437,0x6a2475][i%4],
          px+d*Math.sin(theta),h*t+jitter(.32),pz+d*Math.cos(theta),.183,.182,.192)
      }
    }
  }
  for(const [x,z] of [[890,924],[880,943],[871,961],[856,984]]){
    bush(x,z,11,[0x648571,0x5c7d6b,0x759071])
    for(let i=0;i<6;i++){
      const u=x+jitter(6),v=z+jitter(6),h=12+rand()*10
      bar(0x70543f,[x,0,z],[u,h,v],.22,true)
      for(let j=0;j<7;j++)leaf(0x6e927c,u,h-j*.62,v,1.8,3.1,j*2.4,1.02)
      if(i%3===0)for(let j=0;j<5;j++)ball(0xeee6d5,u+jitter(.85),h-.44,v+jitter(.82),.34,.54,.34)
    }
  }
}
