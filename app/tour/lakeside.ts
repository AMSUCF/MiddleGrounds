import {boards,dockY,waterY} from './grounds'
import type {Parts,XYZ} from './batch'

// Garden loop 6:35–10:13. Heights are estimated from the risers and rails.
// Use the plan outline for both the fascia and the walkable deck.
export function lakeside({box,bar,beam,part,leaf,rand}:Parts){
  const post=0x79624c,wood=0xc4ac8e,pale=0xdecdb5,iron=0x50585d,steel=0xc9ced2
  const pi=Math.PI
  function cables(a:XYZ,b:XYZ){
    beam(post,a,b,1.5,1.05)
    for(let j=1;j<=8;j++)bar(steel,[a[0],a[1]-j*1.57,a[2]],[b[0],b[1]-j*1.57,b[2]],.064)
  }
  // Raised deck on piers, with cable rails continuing down the staircase.
  for(const [x,z,w,d] of [[627,322,115,34],[627,356,59,36]]){
    for(let u=x;u<x+w;u+=3){
      const span=Math.min(3,x+w-u)
      box(0xd4c1a2,u+span/2,8,z+d/2,span-.076,.65,d)
    }
    for(const a of [x+1,x+w-1]){
      box(wood,a,7,z+d/2,1.45,2,d)
      for(const b of [z+1,z+d-1])box(post,a,3.4,b,1.55,6.8,1.55)
    }
    box(wood,x+w/2,7,z,w,1.9,1)
  }
  // Fan-shaped first landing and a low approach from the dock side.
  for(let j=0;j<7;j++){
    const width=16+Math.min(9,j*1.89)
    box(pale,676-width/2,.788,289.67+j*1.81,width,.59,1.76)
  }
  for(let j=0;j<7;j++)box(pale,677.42+2.78*j,.209,296,2.71,.41,13.6)
  box(wood,668,.36,289,16,.721,.46)
  for(const x of [635,648,674,701,731])box(post,x,3.51,322,1.68,7.21,1.67)
  for(let j=0;j<7;j++){
    const z=303+j*2.9,y=(j+1)*1.16
    box(pale,663,y-.32,z,25,.62,2.84)
    box(wood,663,y-.82,z-1.15,25,.96,.4)
  }
  for(const x of [650,676]){
    beam(wood,[x,.1,303],[x,7,322],1.4,2.3)
    box(post,x,7.9,303,1.35,15.8,1.35)
    cables([x,15.8,303],[x,22.8,322])
  }
  for(const [x1,x2] of [[627,650],[676,742]]){
    for(const x of [x1,(x1+x2)/2,x2])box(post,x,15,322,1.3,15,1.3)
    cables([x1,22.8,322],[x2,22.8,322])
  }
  for(const [x,z] of [[627,356],[627,390],[742,356]])box(post,x,15,z,1.4,15,1.4)
  cables([627,22.8,322],[627,22.8,390])
  cables([742,22.8,322],[742,22.8,356])
  for(const x of [687,734])for(let j=0;j<7;j++){
    box(0xad7955,x,1.4,273+j*5,3.3,2.8,4.9)
    box(0xc98f60,x,3.2,273+j*5,3.8,.9,4.92)
  }
  // Threshold, lower step and fascia. The board surface is cut from the
  // same polygon in terrain.ts. Leave the long lake-facing side open.
  for(let i=0;i<4;i++)box(pale,714,-.34,265.25+i*2.5,24,.8,2.4)
  box(wood,714,-2.14,262,24,1.48,3.93)
  box(wood,714,-.94,265,24,1,.55)
  const edge=boards.slice(0,-1)
  edge[0]=[702,260]
  for(let i=1;i<edge.length;i++){
    const [x,z]=edge[i-1],[a,b]=edge[i]
    beam(wood,[x,dockY-1,z],[a,dockY-1,b],1.1,2)
    box(post,x,waterY+1.8,z,1.75,5.2,1.75)
  }
  beam(wood,[702,dockY-1,260],[741,dockY-1,260],.9,2)
  for(let i=1;i<5;i++){
    const [x,z]=edge[i-1],[a,b]=edge[i]
    const n=Math.ceil(Math.hypot(a-x,b-z)/30)
    beam(wood,[x,11,z],[a,11,b],2,.67)
    for(const y of [3.5,9.9])beam(post,[x,y,z],[a,y,b],.75,1.8)
    for(let k=0;k<n;k++){
      const u=x+(a-x)*k/n,v=z+(b-z)*k/n
      box(post,u,2,v,1.55,17.6,1.55)
      for(const y of [3.5,9.9])part('pole',steel,u,y,v,.16,1.85,.16,0,0,pi/2)
    }
  }
  box(post,655,2,89,1.55,17.6,1.55)
  // Dried leaf litter on the planks at the open end of the rail.
  for(let j=0;j<13;j++)leaf(0x95764d,707+rand()*10,dockY+.093,242+rand()*13,.38,1.02,j*2.4,1.43)

  // Slip, suspended lift, guide cables and triangular end bracing.
  for(const x of [763,807]){
    for(const z of [62,105,148]){
      box(iron,x,17,z,2.3,49,2.3)
      if(z<148)beam(iron,[x,31,z],[x,41,z+13],1.3,2.1)
      if(z>62)beam(iron,[x,31,z],[x,41,z-13],1.3,2.1)
    }
    box(iron,x,dockY+.8,105,2,2.5,88)
    box(iron,x,41,105,2,2.5,96)
  }
  for(const z of [62,105,148]){
    box(iron,785,41,z,46,2,1.8)
    for(const s of [-1,1]){
      beam(iron,[785+22*s,32,z],[785+10*s,41,z],1.6,2)
      beam(iron,[785,49,z],[785+24*s,41,z],1.6,1.9)
    }
  }
  for(const z of [76,134]){
    box(0x957d61,785,-4.4,z,39,1.5,2)
    for(const x of [766,804])bar(iron,[x,-4.4,z],[x,41,z],.12)
  }
  for(const x of [774,796]){
    box(0x87674e,x,-2.8,105,2.3,2.1,73)
    box(0x343738,x,-1.6,105,2.6,.47,74)
  }
  for(const s of [-1,1])box(0x5e5853,785+13*s,45.5,105,29,2,98,0,0,-s*.33)
  // Bent silver tube returns over the water. Two planks form each back.
  for(const x of [680,689]){
    box(steel,x,dockY+.19,44.7,1.75,.38,10.5)
    const arch=(a:number):XYZ=>[x,dockY+3.6+5*Math.sin(a),43+5*Math.cos(a)]
    bar(steel,[x,dockY,48],arch(0),.46)
    for(let i=0;i<16;i++)bar(steel,arch(i*pi/16),arch((i+1)*pi/16),.46)
    bar(steel,arch(pi),[x,waterY-1,38],.46)
    for(const z of [41,46])part('disc',iron,x,dockY+.41,z,.34,.12,.34)
  }
  for(const x of [681,695,708]){
    box(post,x,dockY+7.75,83,1.45,15.5,1.45)
    box(post,x,dockY+3.5,77,1.45,7,1.45)
  }
  for(let i=0;i<3;i++){
    box(pale,694,dockY+7,77+i*2.45,30,.83,2.36)
    box(pale,681+i*2.45,dockY+7,70,2.36,.83,11.7)
  }
  for(const y of [10.9,14.8]){
    box(pale,694,dockY+y,82,30,2.56,.85)
    box(pale,681,dockY+y,72.4,.85,2.56,18.7)
  }
  for(const z of [65,75])box(post,680,dockY+7.75,z,1.45,15.5,1.45)
  // The wooden seat at the other end of the path has a lattice back.
  const cedar=0xb88366
  for(let i=0;i<5;i++)box(cedar,481,8,250+i*1.6,29,.8,1.51)
  for(const x of [467,495]){
    box(cedar,x,9.6,249,1.3,19.2,1.3)
    box(cedar,x,6,256,1.3,12,1.3)
    box(cedar,x,12,253,1.6,1,9)
  }
  for(const x of [467,476.3,485.6]){
    box(cedar,x,13.3,249,.8,9,.8)
    for(const k of [0,3.35]){
      beam(cedar,[x+k,9,249],[x+9.3,18-k,249],.84,.82)
      beam(cedar,[x+k,18,249],[x+9.3,9+k,249],.84,.82)
    }
  }
  for(const y of [8.9,18.1])box(cedar,481,y,249,30,1.2,1.2)
}
