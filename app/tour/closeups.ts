import type {Parts,XYZ} from './batch'
import {bees,butterflies} from '../wildlife/records'
import {meters} from '../model'

const tau=Math.PI*2
// Reconstruct the paired feeder hardware in the yard photos at the Woodland
// pole. The red tray in the December walk remains the titmouse's perch.
function feeders({bar,part,ball,box,leaf,rand}:Parts){
  const steel=0x272c31,sage=0xabc095,cedar=0xad7356
  bar(steel,[798,0,495],[798,42.2,495],.4)
  part('pole',steel,798,16.8,495,2.63,13.4,2.63)
  part('cone',steel,798,24,495,2.62,1.4,2.62)
  for(const s of [-1,1]){
    let prev:XYZ=[798,38.1,495]
    for(let i=0;i<=21;i++){
      const a=Math.PI*i/21
      const p:XYZ=[798+s*(8-8*Math.cos(a)),38.1+3.39*Math.sin(a),495]
      if(i)bar(steel,prev,p,.253)
      prev=p
    }
    bar(steel,prev,[prev[0]-s*.89,37.5,495],.21)
    bar(steel,[prev[0]-s*.89,37.5,495],[prev[0]-s*1.4,38.14,495],.18)
    const x=798+s*14.75
    for(const i of [-1,1])for(const j of [-1,1]){
      const point:XYZ=s>0?[812+i*4,31.15,495+j*3.5]:[786+i*4.38,34.54,495+j*4.81]
      bar(0xc4c1b3,[x,37.54,495],point,.056)
    }
  }
  box(cedar,812,30.1,495,9,1,7.48)
  for(const s of [-1,1]){
    box(cedar,812,30.66,495+s*3.54,9,1.27,.4)
    box(cedar,812+s*4.26,30.66,495,.45,1.27,7.39)
    for(const x of [808,816])ball(steel,x,30.68,495+s*3.77,.103)
    box(sage,786,26.76,495+s*5,10,.88,.39)
    box(sage,786+s*4.82,26.76,495,.4,.88,10)
    box(sage,786+s*4.55,30.09,495,.58,7.28,2)
    box(sage,786+s*4.55,33.69,495,.58,1.36,10.41)
    box(sage,786,34.93,495+s*2.98,11.45,.48,6.39,0,s*.307)
    for(const k of [-1,1])bar(sage,[786+s*4.55,31.03,495],[786+s*4.55,33.77,495+k*4.55],.51)
  }
  box(sage,786,26.35,495,10.1,.55,10)
  for(let j=0;j<100;j++){
    const tray=j%2
    ball(j%3===0?0xc49957:0x43342a,(tray?812:786)+rand()*7-3.5,tray?30.67:26.7,492+rand()*6,.09,.072,.141)
  }
  // The heron is balanced above a dark post entangled in vines.
  part('pole',0x483831,711,4.84,1025,.91,9.68,.91)
  part('cone',0x594336,711,9.52,1025,1.23,1.96,1.23)
  for(let j=0;j<16;j++){
    let last:XYZ=[711,1,1025]
    for(let i=0;i<9;i++){
      const a=j*2.39+i*.26
      const q:XYZ=[711+Math.sin(a)*(2+rand()),i+.12,1025+Math.cos(a)*(2+rand())]
      bar(0x816650,last,q,.068)
      if(i%3===0)leaf(0x5d842e,...q,1.1,2.24,a,1.11)
      last=q
    }
  }
}

export function photographedDetails(parts:Parts){
  const {part,leaf,bar,box,rand,ball}=parts
  feeders(parts)
  const green=0x4d7d31,stem=0x628135
  const jitter=(r:number)=>r*(2*rand()-1)
  function sprig(x:number,y:number,z:number,h:number,w=.81,len=2.36){
    bar(stem,[x,y,z],[x,y+h,z],.069,true)
    for(let i=0;i<4;i++)for(const s of [0,Math.PI]){
      leaf(i%2?green:0x477025,x,y+h*(.19+i*.209),z,w,len,i*1.53+s+x,.94)
    }
  }
  // Discrete curved petals rather than a solid orb at the tip of a stem.
  function flower(x:number,y:number,z:number,n:number,r:number,c:number,eye:number,tilt=.12){
    for(let j=0;j<n;j++){
      const a=j*tau/n
      part('petal',c,x+.57*r*Math.sin(a),y+r*.55*tilt,z+.57*r*Math.cos(a),
        r*(n>6?.236:.308),.097*r,.586*r,a,-tilt-.024*j)
    }
    part('petal',eye,x,y+.105*r,z,.352*r,.208*r,.352*r)
  }
  for(const {at:[x,h,z],length} of bees){
    const end=h-4.58*length/(2.32*100*meters)
    sprig(x,0,z,end-.53,1.18,2.92)
    bar(stem,[x,end-.56,z],[x,end+.096,z],.027,true)
  }

  for(const {at:[x,h,z],length} of butterflies){
    const end=h-4.58*length/(3.16*100*meters)
    bar(stem,[x,0,z],[x,end+.12,z],.088,true)
    for(let i=1;i<8;i++)leaf(green,x,end*i/8,z,1.23,3.14,i*2.4,1.2)
  }

  // The orange lion's ear has repeated whorls of curved tubular flowers
  // emerging from green calyces, with long paired leaves between the rings.
  for(let i=0;i<10;i++){
    const x=495+jitter(5.4),z=356+jitter(8),h=17+rand()*9
    const lean=jitter(2.5)
    bar(stem,[x,0,z],[x+lean,h+1.6,z],.135)
    for(let j=0;j<12;j++)for(const s of [0,Math.PI])
      leaf(j%2?0x57743a:0x668e37,x+lean*j/14,h*j/14,z,.67,4.85-j*.216,j*1.44+s,1.33)
    for(let k=0;k<3;k++){
      const y=h-k*3.89,u=x+lean*y/h
      part('petal',0x798632,u,y,z,.66,.59,.66)
      for(let j=0;j<13;j++){
        const a=j*tau/13+k,dx=Math.cos(a),dz=Math.sin(a)
        const r=.85+rand()*.55+k*.14
        const p=(l:number,b:number):XYZ=>[u+dx*l,y+b,z+dz*l]
        bar(0x8ea444,p(.29,-.51),p(.58,.42),.11,true)
        bar(0xe96e0d,p(.45,0),p(.78,.84),.164)
        bar(0xf87511,p(.78,.84),p(r,1.11),.162)
        bar(0xff9124,p(r,1.11),p(r+.31,1.023),.156,true)
        if(j%3===0)ball(0xff8e1a,...p(.71,.62),.24,.365,.242)
      }
    }
  }
  // Branching and star-shaped red heads, pink clusters with yellow eyes.
  for(const [a,b,y,color] of [[356,724,15,0xce0f30],[365,691,12,0xffbad8],[416,573,8,0xf14921]]){
    for(let i=0;i<10;i++){
      const x=a+jitter(4.4),z=b+jitter(5.3),h=y*(.64+rand()*.52),red=b===724
      sprig(x,0,z,h,red?1.99:1.29,red?3.74:2.79)
      for(let j=0;j<13;j++){
        const f=Math.sqrt(j/13),d=f*(red?1.32:.83),t=j*2.4
        const u=x+Math.sin(t)*d,v=z+Math.cos(t)*d,k=h+.91-f*.64
        bar(color,[x,h-.27,z],[u,k,v],.058)
        if(b===573&&j%5!==0)part('petal',0xee4c2b,u,k,v,.139,.261,.138)
        else flower(u,k,v,5,red?.491:.31,color,red?0xf78c6f:0xffb628,.22)
      }
    }
  }
  for(let i=0;i<8;i++){
    const x=434+jitter(2.41),z=548+jitter(2.33),h=6+rand()*5
    sprig(x,0,z,h,1.33,2.704)
    for(let j=0;j<3;j++){
      const a=j*2.4+i,u=x+Math.sin(a)*1.04,v=z+Math.cos(a)*1.04
      bar(green,[x,h-1.29,z],[u,h,v],.046)
      part('petal',0xc91e16,u,h+.37,v,.24,.501,.222,0,.21)
      part('cone',0xf02f1c,u,h+.791,v+.06,.18,.46,.18,0,.25)
    }
  }
  for(let i=0;i<8;i++){
    const x=404+jitter(4.12),z=630+jitter(5.42),h=7+rand()*7
    sprig(x,0,z,h,.542,4.29)
    for(let j=0;j<8;j++){
      const a=j*2.39+i,d=.59+rand()*.83,k=h+jitter(.46)
      const p:XYZ=[x+Math.cos(a)*d,k,z+Math.sin(a)*d]
      bar(0x755744,[x,h-.43,z],p,.051)
      part('petal',j%3?0xa97cce:0x77833b,...p,.261,.372,.254,a,.54)
    }
  }
  for(let i=0;i<6;i++){
    const x=413+jitter(4.6),z=667+jitter(3.81),h=8+rand()*6.34
    sprig(x,0,z,h,2.22,2.99)
    flower(x,h,z,5,.926,0xe26b52,0xffaf1b,.743)
    bar(green,[x,h-1,z],[x+.95,h+.58,z],.047)
    ball(0x89a347,x+1,h+.73,z,.322,.472,.322)
  }
  for(let i=0;i<15;i++){
    const x=366+jitter(3.63),z=779+jitter(2.71),h=6+rand()*4
    sprig(x,0,z,h,1.37,2.46)
    for(let j=0;j<12;j++){
      const k=h+.163*j
      ball(0xfff9e8,x+.18*Math.sin(j*2.4),k,z+.18*Math.cos(j*2.4),.247-.011*j)
    }
  }

  // The separate crane photograph locates drifts of pink, white and
  // yellow rays and a little yellow flag by a copper bed.
  for(const [a,b,c] of [[339,1130,0xf6b714],[335,1137,0xde468a],[319,1151,0xffc118],
    [328,1149,0xfcf3e6],[285,1141,0xf7c736],[343,1094,0xe9598c]]){
    for(let i=0;i<16;i++){
      const x=a+jitter(4.5),z=b+jitter(3.55),h=3.36+rand()*4.3
      sprig(x,0,z,h,.66,1.45)
      flower(x,h,z,c===0xde468a?5:9,.54+rand()*.315,c,c===0xde468a?0xffced4:0x562b18)
    }
  }
  for(const [x,z] of [[322,1084],[288,1091],[369,1108],[325,1128]]){
    for(let n=0;n<56;n++){
      const u=x+jitter(4),v=z+jitter(3.5),y=11.41+rand()*4
      bar(stem,[u,8.25,v],[u+.62,y,v],.034)
      leaf(green,u,8.75,v,.676,3.288,n*2.39,.72)
      for(let j=0;j<5;j++)ball(0xfff8e7,u+.61+jitter(.3),y+jitter(.3),v+jitter(.3),.144)
    }
  }
  for(const x of [286,301,320,328])for(const z of [1077.89,1096.1,1114.89,1133.1]){
    for(let i=0;i<5;i++)part('petal',0x5e574c,x,.788+i*1.55,z,.138,.134,.084)
  }
  bar(0x514a40,[334,0,1134],[334,6,1134],.048)
  box(0xe3b522,335,5,1134,2.2,1.71,.08,.18,-.04,-.126)

  // The flared frame is threaded with bare stems, with a curtain of moss
  // and new leaves at its crown. Keep the brick path open by the rabbit.
  for(let i=0;i<19;i++){
    let last:XYZ=[353,0,817]
    const a=i*2.399
    for(let j=0;j<=17;j++){
      const r=j<8?4:j<14?4+.52*(j-8):7+(j-14)*2.25
      const p:XYZ=[353+r*Math.cos(a+.09*j)+jitter(.62),j*2,817+r*Math.sin(a+.09*j)+jitter(.62)]
      if(j)bar(0x675435,last,p,.077)
      if(j>13)leaf(green,...p,1.17,2.151,a,1.4)
      last=p
    }
  }
  for(let i=0;i<24;i++){
    const x=346+jitter(1.34),z=822+jitter(1.06)
    for(let j=0;j<10;j++)leaf(0xa3a08e,x+jitter(.56),30-j*1.72,z+jitter(.453),.35,3.12,i*2.397,2.96)
  }
  for(const [x,z] of [[412,838],[480,323],[352,817],[642,309]]){
    for(let i=0;i<330;i++){
      const d=2.1+rand()*9,a=rand()*tau
      leaf(i%3?0x668736:0x7d9c3d,x+d*Math.cos(a),.05,z+d*Math.sin(a),1.36,1.142+rand(),a,rand()+.43)
    }
  }
}
