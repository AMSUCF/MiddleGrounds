import type {Parts} from './batch'
import {trees,allowed,clearPath,inside,hardscape,onWater,onDock} from './grounds'
import {front,loop} from '../model'

export function vegetation({part,bar,ball,leaf,rand}:Parts){
  const pi=Math.PI,tau=pi*2
  const green=[0x497537,0x5d893e,0x84a94b,0x629449,0x84a359], dark=[0x305432,0x3a653a,0x527436,0x455d2d]
  const cool=[0x638e76,0x8fb398,0x9cb69f,0x729b81],dry=[0xb29753,0xa4a555,0xc6b67c]
  const pick=(colors:number[])=>colors[Math.floor(rand()*colors.length)]
  const jitter=(r:number)=>(rand()-.5)*r*2
  function blades(x:number,y:number,z:number,h:number,w=.12,colors=green,n=16){
    for(let j=0;j<n;j++)leaf(pick(colors),x+jitter(h*.13),y,z+jitter(h*.13),w*h,h*(.56+rand()*.55),j*2.4,rand()*1.29)
  }
  function bush(x:number,z:number,r:number,colors=green,y=0){
    for(let i=0;i<6;i++){
      const a=i*2.4,b=i===0?0:r*.51
      const u=x+Math.cos(a)*b,v=z+Math.sin(a)*b,h=y+r*(i===0?.73:.3+rand()*.3)
      ball(pick(colors),u,h,v,r*.42,r*.43,r*.42)
      for(let j=0;j<21;j++){
        const theta=j*2.4,tilt=rand()*2.4
        const len=r*.29*Math.sin(tilt)
        leaf(pick(colors),u+Math.sin(theta)*len,h+r*.28*Math.cos(tilt),v+Math.cos(theta)*len,
          r*(.18+rand()*.12),r*(.29+rand()*.3),theta,tilt)
      }
    }
  }
  function blossom(x:number,y:number,z:number,color:number,r:number){
    for(let j=0;j<5;j++)ball(color,x+r*.52*Math.cos(j*1.257),y+r*.52*Math.sin(j*1.257),z+jitter(r*.27),r*.49,r*.47,r*.5)
    ball(0xf6bc37,x,y,z,r*.35,r*.4,r*.68)
  }
  function spikes(x:number,z:number,h:number,color:number,n=8){
    for(let i=0;i<n;i++){
      const a=x+jitter(h*.54),b=z+jitter(h*.5),top=h*(.76+rand()*.46)
      bar(0x5a692b,[a,0,b],[a,top,b],.14)
      for(let j=0;j<10;j++){
        const u=j*2.45
        leaf(pick(green),a,top*(.11+j*.06),b,1.5,3.8,u,1.05)
        bar(color,[a,top-j*.37,b],[a+Math.cos(u)*1.1,top+.5-j*.36,b+Math.sin(u)*1.1],.25)
      }
    }
  }
  function palms(x:number,z:number,r:number,y=0,colors=cool){
    for(let i=0;i<15;i++){
      const a=i*2.4,b=.24+rand()*1.28,d=r*(.57+rand()*.52)
      const X=x+Math.sin(a)*d*Math.sin(b),Z=z+Math.cos(a)*d*Math.sin(b),Y=y+d*Math.cos(b)
      bar(0x7d884f,[x,y,z],[X,Y,Z],.22)
      const c=pick(colors)
      for(let k=-6;k<=6;k++){
        const bend=1.1*k/6
        part('leaf',k%3?c:pick(colors),X,Y,Z,r*.122,d*(.85+rand()*.16),d*.48,a,b-.22,bend)
      }
    }
  }
  function fern(x:number,z:number,r:number){
    for(let i=0;i<11;i++){
      const a=i*2.4,b=rand()*.9+.18,c=pick(green)
      const u=Math.sin(a)*r*Math.sin(b),v=Math.cos(a)*r*Math.sin(b)
      bar(c,[x,0,z],[x+u,r*Math.cos(b),z+v],.09,true)
      for(let j=1;j<9;j++)for(const s of [-1,1])
        leaf(c,x+u*j/10,r*Math.cos(b)*j/10,z+v*j/10,.1*r,(10-j)*.041*r,a+s*.95,.95)
    }
  }
  function moss(x:number,y:number,z:number,h:number){
    for(let i=0;i<12;i++){
      const u=x+jitter(1.8),v=z+jitter(1.7),length=h*(.34+rand()*.7)
      leaf(i%2?0x869279:0xa1a592,u,y,v,.49,length,i*2.4,pi-.16+rand()*.09)
    }
  }
  for(const [x,z,h,r] of trees){
    const pine=x===462,cypress=x===494,straight=pine||cypress,multi=x===802
    const bark=pine?0x554136:multi?0x985e3d:0x57493c
    const base=h*(straight?.74:multi?.12:.29)
    for(let j=0;j<8;j++)bar(bark,[x,10,z],[x+Math.cos(j*.79)*9,.26,z+Math.sin(j*.79)*9],1.9,true)
    bar(bark,[x,0,z],[x,base,z],multi?3:straight?4.1:5.75,true)
    for(let i=0;i<10;i++){
      const a=i*2.4,d=(.47+rand()*.53)*r
      const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d
      const t=multi?base+26:base+rand()*h*.19,midX=x+(u-x)*(multi?.16:.48),midZ=z+(v-z)*(multi?.16:.48)
      const top=Math.max(t+4,h*(.66+rand()*.34))
      bar(bark,[x,base*.83,z],[midX,t,midZ],straight?1.15:2.55,true)
      bar(bark,[midX,t,midZ],[u,top,v],1.45,true)
      if(!straight&&!multi){
        moss(midX,t,midZ,8+rand()*18)
        if(i%2===0)moss((x+midX)/2,(t+base*.83)/2,(z+midZ)/2,8+rand()*14)
      }
      for(let k=0;k<7;k++){
        const X=u+jitter(.3*r),Z=v+jitter(.3*r),Y=top+jitter(.09*h)
        ball(pick(k%2?dark:green),X,Y,Z,r*.43,r*.28,r*.4)
        if(k%3===0&&!straight)moss(X,Y-r*.14,Z,rand()*24+10)
      }
    }
  }
  // Group foliage along the edges visible in each walk. Positions within
  // a clump are illustrative, with deterministic variation for repeat visits.
  function border(points:number[][],spread:number,dense=false){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[a,b]=points[i]
      const len=Math.hypot(a-x,b-z)
      for(let j=0;j<len;j+=dense?2.25:3.65)for(const s of [-1,1]){
        const d=s*(10+rand()*spread)
        const X=x+((a-x)*j-(b-z)*d)/len,Z=z+((b-z)*j+(a-x)*d)/len
        if(!allowed(X,Z)||clearPath(X,Z)||hardscape.some(p=>inside(X,Z,p,4)))continue
        if(Math.abs(d)>19&&rand()>.56)bush(X,Z,5+rand()*7,rand()<.6?dark:green)
        else blades(X,0,Z,2.7+rand()*7,rand()<.75?.115:.35,rand()<.18?dry:green,11)
      }
    }
  }
  border(loop.route.slice(1,14),35,true)
  border(loop.route.slice(26,40),29,true)
  border(front.route.slice(18,26),32)
  border([[581,871],[588,953],[640,965],[700,948],[739,910],[731,860],[674,855]],20)
  for(let i=0;i<115;i++){
    const x=456+rand()*405,z=129+rand()*140
    if(!onWater(x,z)&&onWater(x,z-25)&&!onDock(x,z)&&x<696)blades(x,0,z,6+rand()*14,.09,rand()<.3?dry:green)
  }
  // Habitat and shoreline.
  spikes(356,724,14,0xe24835)
  fern(454,650,9)
  for(let j=0;j<6;j++)blossom(697+jitter(5),3+rand()*4,240+jitter(5),0xdc8fb2,.78)
  bush(851,232,8,dark)
  for(let n=0;n<14;n++)fern(421+jitter(19),691+jitter(30),6+rand()*6)
  bush(381,616,14,cool);spikes(416,573,7,0xf06534)
  for(let i=0;i<18;i++)blades(406+jitter(8),0,518+jitter(13),2.5,.53)
  for(const [x,z] of [[394,470],[407,453],[426,424],[411,491],[450,414],[461,345],[470,303],[516,233],[563,236],[546,223],[845,256],[824,264]])palms(x,z,9+rand()*6)
  for(let i=0;i<15;i++){
    const x=442+jitter(8),z=462+jitter(8)
    bar(0x52853a,[x,0,z],[x,8,z],.14);blossom(x,8,z,0xfffef1,.68)
  }
  for(let n=0;n<9;n++){
    const x=496+jitter(6),z=357+jitter(14),h=16+rand()*10
    bar(0x7f6734,[x,0,z],[x,h,z],.13)
    for(let i=0;i<21;i++)leaf(pick(green),x,i*.032*h,z,.88,5,i*2.48,1)
    for(let y=h-8;y<=h;y+=4)for(let j=0;j<14;j++){
      const a=j*tau/14
      bar(0xff781b,[x,y,z],[x+Math.sin(a)*2,y+rand(),z+Math.cos(a)*2],.24)
    }
  }
  blades(516,0,291,14,.066,dry);blades(683,0,257,19,.21)
  // Woodland and Food Forest.
  bar(0x765c42,[800,0,341],[800,56,341],3)
  for(let i=0;i<21;i++)leaf(0x695039,800,30+i,341,4,6,i*2.4,1.1)
  palms(800,341,17,56,green)
  bush(787,413,13)
  for(let j=0;j<13;j++)blossom(787+jitter(9),13+rand()*5,413+jitter(8),0xb437de,1.38)
  for(let j=0;j<11;j++)blades(785+jitter(3),0,451+j*6,5,.15,dark)
  blades(867,0,298,16,.23,[0xa72f57,0xe93c7a,0x6d2543])
  blades(802,0,535,13,.2)
  blades(781,0,525,24,.068,green,42)
  spikes(779,549,16,0xe7bd2f,6)
  spikes(808,614,10,0xee3e29)
  for(let i=0;i<4;i++){
    const x=878+jitter(9),z=669+jitter(11),h=32+rand()*24
    bar(0x94a54c,[x,0,z],[x,h,z],2.3,true)
    blades(x,h-3,z,24,.35,green,10)
    if(i===0){
      bar(0x778035,[x,h,z],[x-6,h-4,z],.87)
      for(let k=0;k<30;k++){
        const a=k*2.4
        bar(0xa0b341,[x-6,h-5-k*.28,z],[x-6+2.6*Math.sin(a),h-4-k*.28,z+2.6*Math.cos(a)],.61,true)
      }
      ball(0x852e50,x-6,h-16,z,1.8,3)
    }
  }
  for(const [x,z,h] of [[789,724,29],[814,782,16],[431,940,25]]){
    bar(0x684732,[x,0,z],[x,h,z],1.68,true)
    for(let j=0;j<8;j++){
      const a=j*2.4,u=x+Math.sin(a)*h*.45,v=z+Math.cos(a)*h*.45
      bar(0x654736,[x,h*.48,z],[u,h,v],.85,true)
      bush(u,v,h*.31,green,h-3)
      if(x===789)for(let k=0;k<3;k++)ball(0xc7cd4f,u+jitter(2),h-3+rand()*3,v+jitter(2),.96,1.9)
      if(x===431)for(let i=0;i<9;i++)leaf(pick(green),u+jitter(3),h,v+jitter(3),1.8,10+rand()*9,i*2,2.88)
    }
  }
  bush(882,778,12)
  for(let i=0;i<40;i++)ball(0x632166,888+jitter(3),11+jitter(1),780+jitter(1),.42)
  spikes(773,818,20,0xd93427,16);bush(890,924,10,cool)
  // Front beds and low foliage.
  for(const [x,z] of [[594,949],[583,929],[589,966],[341,960]]){
    bush(x,z,12,dark)
    for(let j=0;j<14;j++)blossom(x+jitter(10),12+jitter(4),z+jitter(8),0xf57591,1.15)
  }
  for(let i=0;i<7;i++)fern(711+jitter(12),949+jitter(8),11)
  for(let i=0;i<4;i++)fern(384+jitter(8),1034+jitter(6),9)
  for(let i=0;i<4;i++)blossom(666+jitter(2),4+jitter(1),914+jitter(3),0x9560bf,.72)
  blades(344,0,1120,9,.43)
  for(let i=0;i<14;i++)blades(663+i*5,0,911+jitter(7),8,.1,dark)
  bush(592,875,11,dark);bush(716,906,9);bush(345,975,8)
  for(let j=0;j<12;j++)blades(234+jitter(10),0,1180+jitter(14),11,.05,dry)
  for(let j=0;j<6;j++)blades(275+jitter(9),0,1144+jitter(5),13,.31)
  blades(365,0,1127,10,.085,dark)
  for(const {rect:[x,z,w,d],kind} of front.beds){
    const shoot=kind==='shoot'
    if(kind==='wire')continue
    for(let i=x+3;i<x+w;i+=shoot?4:7)for(let j=z+3;j<z+d;j+=shoot?4:7){
      if(shoot)blades(i,8,j,6,.07,green,6)
      else {
        const h=kind==='tomato'?17:kind==='pepper'?9:4
        blades(i,8,j,h,.19)
        if(kind!=='herb')for(let k=0;k<3;k++)ball(k===2?0xaac451:0xe74024,i+jitter(2),8+h*.67,j+jitter(2),.86,kind==='pepper'?1.62:.86)
      }
    }
  }
  bar(0x454439,[317,0,942],[317,32,942],.85)
  for(let j=0;j<22;j++){
    const x=317+jitter(17),z=942+jitter(15)
    bush(x,z,6,green,26)
    for(let k=0;k<9;k++)leaf(pick(green),x+jitter(2),28,z+jitter(2),1.73,10+rand()*15,k*2.4,2.9)
  }
  spikes(360,934,10,0xf34434)
  blades(362,0,878,9,.27);bush(302,893,4);blades(416,0,881,17,.068,dry)
}
