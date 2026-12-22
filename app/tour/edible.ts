import {front} from '../model'
import type {Parts,XYZ} from './batch'

export function edibleGarden({part,bar,ball,leaf,rand}:Parts,
  bush:(x:number,z:number,r:number,colors:number[],y?:number)=>void){
  const green=[0x548532,0x769c3c,0x649838,0x3f7728]
  const jitter=(r:number)=>(rand()-.5)*r*2
  // Spiral ginger, divided leaves, shoots, and clusters along the mesh
  // (front walk 2:48, 3:42, 4:03 and 5:49).
  for(let j=0;j<12;j++){
    const x=275+jitter(10),z=1144+jitter(6),h=12+rand()*14
    bar(0x596736,[x,0,z],[x,h,z],.29,true)
    for(let i=0;i<13;i++)leaf(green[i%4],x,h*(.28+i*.06),z,3.2,9.6,i*2.15,1.3+rand()*.69)
  }
  for(let j=0;j<13;j++){
    const x=344+jitter(5),z=1120+jitter(6),h=10+rand()*9
    bar(0x68863e,[344,0,1120],[x,h,z],.14,true)
    for(let i=-3;i<=3;i++)leaf(0x669537,x,h,z,2.42,8.6-Math.abs(i),j*2.4+i*.44,1.37)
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
          part('petal',tomato?[0xabbb40,0xe95326,0xc3ba37,0xe88529,0xadbc46][k]:0x6da12d,...p,.7,tomato?.72:1.6,.71,rand()*6)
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
    for(let k=0;k<16;k++)part('disc',0x70593b,x-6,h-9-k*.66,z,.54,.22,.54)
    ball(0x752947,x-6,h-22,z,1.91,3.1,1.9)
    for(let k=0;k<7;k++)leaf(0x9d3152,x-6,h-20,z,2.37,5.36,k*.9,2.86)
  }
  // Star fruit, tagged cherry and the weeping yaupon by the drive.
  for(const [x,z,h] of [[789,724,35],[814,782,16],[431,940,25]]){
    bar(0x684732,[x,0,z],[x,h,z],1.22,true)
    for(let j=0;j<10;j++){
      const a=j*2.4,u=x+Math.sin(a)*h*.37,v=z+Math.cos(a)*h*.37,top=h*(.68+rand()*.46)
      bar(0x654736,[x,h*.36,z],[u,top,v],.72,true)
      bush(u,v,h*.23,green,top-3)
      if(x===789){
        for(let k=0;k<8;k++){
          const t=k/8
          for(const s of [-1,1])leaf(green[k%4],x+(u-x)*t,h*.36+(top-h*.36)*t,
            z+(v-z)*t,1.82,4.5,a+s*1.24,1.69)
        }
        if(j%2)for(let k=0;k<2;k++){
          const t=.17+.22*k,px=x+(u-x)*t,pz=z+(v-z)*t,y=h*.36+(top-h*.36)*t-1.9
          for(let l=0;l<5;l++)ball(0xb7c849,px+.41*Math.sin(l*1.257),y,pz+.41*Math.cos(l*1.257),.44,1.88,.44)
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
      for(const s of [-1,1])leaf(green[k%4],px,h*t,pz,2.15,4.7,a+s*1.38,1.47)
      for(let i=0;i<8;i++)ball(0x732b7e,px+.49*Math.sin(i*.79),h*t,pz+.49*Math.cos(i*.79),.27)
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
