import {sculpt} from '../birds/shape'
import {cord} from './coat'
import type {Parts,XYZ} from './batch'

// The small green frog nestled in the camellia is a different ornament
// from both the pale robed frog at the path and the one near the bench.
export function camelliaFrog(p:Parts){
  const s=sculpt(true),jade=0x84968a,dark=0x465647,rust=0x947865,edge=0x9aab9a
  s.oval([0,1.866,-.55],[2.733,1.978,2.157],jade,.049,24)
  s.oval([0,3.319,.16],[3.374,1.722,2.588],jade,.118,31)
  s.oval([0,2.897,.992],[3.16,1.362,2.412],edge,.11,27)
  for(const a of [-1,1]){
    s.oval([a*2.37,1.209,.26],[1.242,1.463,1.682],jade,.511*a,24)
    s.oval([a*2.081,.442,1.34],[.994,.416,1.22],edge,.21*a,17)
    for(let k=0;k<3;k++)
      s.oval([a*(1.462+.36*k),.293,2.128+.213*Math.sin(k*2.3)],[.212,.213,.52],jade,0,12)
    const y=4.374+a*.261
    s.oval([a*1.882,y,.77],[1.052,1.148,1.048],jade,.218*a,26)
    s.oval([a*1.826,y,1.253],[.969,.978,.784],dark,.14,28)
    s.oval([a*1.826,y+.053,1.29],[.926,.933,.824],edge,.14,28)
    s.oval([a*1.77,y+.043,1.727],[.727,.711,.461],a===-1?rust:jade,.14,21)
    s.oval([a*1.77,y+.044,1.766],[.657,.677,.45],jade,.14,21)
    cord(s,[[a*2.261,y,-.568],[a*2.944,y+1.28,-1.131],[a*4.006,y+1.969,-1.628]],
      t=>.632-.591*t,jade,14)
    s.oval([a*.682,3.3+a*.074,3.202],[.148,.096,.081],dark,.19*a)
  }
  const smile:XYZ[]=[]
  for(let i=0;i<19;i++){
    const t=i/9-1
    smile.push([t*3,2.47+.903*t*t+.308*t,.927+2.373*Math.sqrt(1-.881*t*t)])
  }
  cord(s,smile,.058,dark,34)
  cord(s,smile.map(([x,y,z]):XYZ=>[x,y+.093,z]),.084,edge,34)
  cord(s,[[-2.69,1.8,.751],[-2.888,.977,2.317],[-2.593,.823,2.739],[-2.464,2.39,2.861]],
    t=>.477+.17*Math.sin(t*Math.PI),jade,24,14)
  for(let k=0;k<3;k++)cord(s,[[-2.473,2.232,2.84],[-2.074+k*.21,2.638,2.918],[-2.131+k*.31,3.157-k*.209,2.936]],.211,edge)
  const yaw=3.252
  const pos=(x:number,y:number,z:number):XYZ=>[605+x*Math.cos(yaw)+z*Math.sin(yaw),y,943+z*Math.cos(yaw)-x*Math.sin(yaw)]
  const flower=pos(-3.871,2.94,2.901)
  for(let i=0;i<17;i++)
    p.part('spoon',[0xf559a1,0xe33681,0xfa8abe][i%3],...flower,1.27-i*.019,1.21,1.45-i*.052,yaw,i*.358-2.3,i*2.4)
  for(let i=0;i<19;i++)p.part('petal',0xffd433,...pos(-3.87+.21*Math.sin(i*2.4),2.94+.24*Math.cos(i*2.4),3.33),.041,.124,.052,i)
  p.bar(0x30562d,pos(-4,.12,.4),flower,.083)
  p.bar(0x604739,pos(4.92,.034,1.42),pos(.262,5.07,2.283),.062)
  for(let i=0;i<9;i++){
    const stem=pos(4.92-.517*i,.034+.558*i,1.42+.096*i)
    p.leaf(0x436332,...stem,.79,1.81,1.5+i*3.09,1.43)
    if(i>5)p.part('bud',0xc83c1f,...stem,.18,.211,.18)
  }
  p.frame('camellia-frog',605,2.756,943,11.87,3.087,.241,1.042)
  return {s,yaw}
}

// Compact crouching guardian at the corner of the enclosure. Model the
// jutting brow as ridges over the eyes and set the nose clear of the hood.
export function gargoyle(p:Parts){
  const s=sculpt(true),limestone=0xb9b095,high=0xcac3ae,groove=0x6d6756,shade=0x938970
  s.oval([0,2.667,-.68],[2.572,2.869,1.94],shade,0,25)
  s.oval([0,4.4,-.727],[2.416,2.339,1.894],groove,0,26)
  s.oval([0,5.189,.733],[1.947,2.041,1.531],limestone,0,31)
  s.oval([0,3.739,1.044],[1.528,1.755,1.407],limestone,0,29)
  s.oval([0,2.444,1.568],[.918,.781,.933],high,0,24)
  for(const a of [-1,1]){
    cord(s,[[a*2.11,2.802,.27],[a*2.548,4.693,.54],[a*2.063,6.198,-.074],[0,6.742,-.679]],.337,shade)
    cord(s,[[a*1.38,4.962,.767],[a*2.155,5.16,.767],[a*2.85,6.023,.328]],t=>.618-.596*t,high)
    cord(s,[[a*1.573,5.05,1.13],[a*2.097,5.361,1.003],[a*2.444,5.642,.792]],.137,groove)
    s.oval([a*1.096,4.343,1.731],[.694,.602,.479],shade,-a*.587,22)
    s.oval([a*.746,5.197,2.052],[.67,.412,.263],groove,a*.15,20)
    s.oval([a*.743,5.158,2.123],[.48,.288,.29],high,a*.178,22)
    s.oval([a*.668,5.214,2.366],[.176,.182,.081],shade,0)
    s.oval([a*.65,5.226,2.423],[.087,.102,.051],groove,0)
    cord(s,[[a*.127,5.295,2.363],[a*.531,5.538,2.331],[a*1.16,5.727,2.111],[a*1.652,5.871,1.601]],
      t=>.235+.103*Math.sin(t*Math.PI)-.136*t,high)
    cord(s,[[a*.124,5.597,2.317],[a*.309,5.928,2.174],[a*.211,6.336,1.861]],.066,shade)
    cord(s,[[a*.126,4.873,2.256],[a*.754,4.749,2.124],[a*1.122,4.814,2.109],[a*1.583,5.016,1.796]],.128,limestone)
    cord(s,[[a*.515,4.134,2.349],[a*.841,3.794,2.18],[a*.993,3.003,2.013]],.123,shade)
    s.oval([a*.39,4.295,2.581],[.355,.191,.302],high,a*.4)
    s.oval([a*1.782,1.163,-.13],[1.072,1.32,1.245],limestone)
    const arm:XYZ[]=a<0?[[-1.616,3.672,.211],[-2.784,2.723,.682],[-2.93,3.472,1.604],[-2.77,4.162,2.26]]:
      [[1.639,3.871,-.076],[2.306,2.722,.389],[2.167,1.523,1.042],[.291,1.371,1.872]]
    cord(s,arm,t=>.913-.456*t,limestone,28)
    for(let i=0;i<4;i++){
      const y=a<0?3.42+i*.276:.817+i*.271,x=a<0?-2.78:.242
      s.oval([x,y,2.208],[.576,.212,.467],i%2?high:limestone,0,14)
    }
  }
  cord(s,[[0,5.532,2.226],[0,4.965,2.37],[0,4.541,2.829],[0,4.256,3.028],[0,4.034,3.001]],
    t=>.171+.244*Math.sin(t*2.58),high,21,13)
  const pout:XYZ[]=[[-.86,2.91,2.176],[-.453,3.195,2.372],[0,3.251,2.416],[.453,3.195,2.372],[.86,2.91,2.176]]
  cord(s,pout,.094,groove)
  for(const a of [-1,1])cord(s,pout.map(([x,y,z]):XYZ=>[x,y+.126*a,z-.067]),.147,high)
  const yaw=-1.293
  const stem:XYZ=[470-2.8*Math.cos(yaw)+2.26*Math.sin(yaw),4,509+2.26*Math.cos(yaw)+2.8*Math.sin(yaw)]
  p.bar(0x4f3e32,[stem[0]+.6,0,stem[2]],stem,.096)
  p.bar(0x4f3e32,stem,[stem[0]-.468,11,stem[2]-.468],.082)
  for(let j=0;j<4;j++)p.leaf(0x4d7033,stem[0]-.294,5+j*.611,stem[2]-.207,.674,1.59,j*2.41,1.42)
  p.frame('gargoyle',470,3.993,509,10.823,-1.121,.537,.776)
  return {s,yaw}
}
