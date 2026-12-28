import {sculpt} from '../birds/shape'
import {cord} from './coat'
import type {Parts,XYZ} from './batch'

// The little figure at the lawn end of the two pale rows is made
// of two painted balls. The pentagons follow the curved metal, with
// the thin wire face and the folded ears standing proud of it.
export function lawnFigure(){
  const s=sculpt(true),white=0xe6e3d6,black=0x212225,rust=0x704a34
  function panels(y:number,r:number,phase:number){
    s.oval([0,y,0],[r,r,r],white,0,24)
    const step=Math.PI*2/5
    for(const sign of [-1,1])for(let i=0;i<6;i++){
      const a=phase+step*(i+(sign>0?.5:0)),f=Math.sin(a),g=Math.cos(a)
      const h=sign*(i===5?1:1/Math.sqrt(5)),d=Math.sqrt(1-h*h)
      s.surface(4,20,(t,u,v)=>{
        const b=Math.atan2(v,u)
        const width=.31*t/Math.cos(b-step*Math.round(b/step))
        const span=r*1.009/Math.hypot(1,width)
        const x=width*u,z=d-width*v*h
        return [(z*f+x*g)*span,y+(h+width*v*d)*span,(z*g-x*f)*span]
      },black)
    }
  }
  panels(2.62,2.64,.53)
  panels(6.69,1.59,.14)
  for(const q of [-1,1]){
    s.oval([q*.516,6.884,1.49],[.143,.169,.134],black)
    s.oval([q*1.063,7.875,.328],[.741,.211,.503],0xb7ab98,-q*.541)
    s.oval([q*1.28,7.633,.41],[.393,.16,.352],0x88755f,-q*.829)
    s.oval([q*1.512,3.58,1.92],[1.489,.467,.391],white,q*.722)
    s.oval([q*1.648,.381,1.541],[.963,.37,.663],white,q*.183)
    s.oval([q*2.272,1.119,1.031],[.352,1.102,.351],white,q*-.373)
    for(let i=0;i<3;i++)s.taper([q*.273,6.33,1.63],[q*2.048,6.548-i*.356,1.87],.036,.02,0x45413a)
  }
  s.oval([0,6.436,1.6],[.29,.194,.128],black)
  s.taper([-.612,5.38,2.09],[1.11,.034,3.24],.123,.095,rust)
  return s
}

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
    s.oval([a*1.882,y,1.641],[1.184,1.252,1.267],jade,.218*a,26)
    s.oval([a*1.826,y,2.269],[1.112,1.086,.923],dark,.14,28)
    s.oval([a*1.826,y+.053,2.322],[1.041,1.024,.955],edge,.14,28)
    s.oval([a*1.77,y+.043,2.847],[.782,.777,.521],a===-1?rust:jade,.14,21)
    s.oval([a*1.77,y+.044,2.897],[.657,.677,.45],jade,.14,21)
    cord(s,[[a*2.261,y,-.568],[a*2.944,y+1.28,-1.131],[a*4.006,y+1.969,-1.628]],
      t=>.632-.591*t,jade,14)
    s.oval([a*.482,3.247+a*.074,3.452],[.131,.095,.124],dark,.29*a)
    s.oval([a*.344,3.137+a*.064,3.396],[.468,.376,.205],edge,.31*a,18)
    const lid:XYZ[]=[]
    for(let k=0;k<=19;k++){
      const angle=2*Math.PI*k/19,xx=Math.sin(angle),yy=Math.cos(angle)
      lid.push([a*1.823+1.062*xx,y+.093+1.042*yy,2.654-.164*xx*yy])
    }
    cord(s,lid,.073,dark,39,9)
    cord(s,lid.map(([x,y,z]):XYZ=>[x,y+.059,z+.088]),.103,edge,39,11)
  }
  const smile:XYZ[]=[]
  for(let i=0;i<19;i++){
    const t=i/9-1
    smile.push([t*3,2.42+.961*t*t+.268*t,1.043+2.321*Math.sqrt(1-.917*t*t)])
  }
  cord(s,smile,.091,0x3b4036,34)
  cord(s,smile.map(([x,y,z]):XYZ=>[x,y+.093,z]),.084,edge,34)
  cord(s,[[-2.69,1.8,.751],[-2.888,.977,2.317],[-2.731,.823,3.386],[-2.424,2.519,3.664]],
    t=>.477+.17*Math.sin(t*Math.PI),jade,24,14)
  s.oval([-2.096,2.539,3.657],[.729,.517,.46],jade,-.183,19)
  cord(s,[[-2.501,2.126,3.764],[-2.389,2.971,3.681],[-2.076,3.482,3.508],[-1.94,3.347,3.261]],t=>.244+.061*Math.sin(Math.PI*t),edge,21,13)
  for(let k=0;k<2;k++)
    s.oval([-1.881+.243*k,2.452-.046*k,3.848],[.329,.327,.273],edge,-.14,18)
  const yaw=3.252
  const pos=(x:number,y:number,z:number):XYZ=>[605+x*Math.cos(yaw)+z*Math.sin(yaw),y,943+z*Math.cos(yaw)-x*Math.sin(yaw)]
  const flower=pos(-3.868,3.114,2.639)
  for(let i=0;i<11;i++){
    const t=i*2.399
    p.part('camellia',[0xf559a1,0xf34293,0xff9ecd][i%3],...flower,1.275,.922,1.204-i*.018,t,-.381-i*.028+.716*Math.cos(t-yaw),.074*Math.cos(i))
  }
  for(let i=0;i<22;i++)p.part('petal',0xffbd36,...pos(-3.868+.21*Math.sin(i*2.4),3.397,2.82+.24*Math.cos(i*2.4)),.047,.082,.052,i)
  p.bar(0x30562d,pos(-4,.12,.4),flower,.083)
  // The woody spray hooks around the right side of the face. A second
  // fine twig crosses just the crown, above the lids.
  const branch:XYZ[]=[pos(4.92,.034,2.42),pos(3.676,2.36,3.074),pos(3.971,4.004,2.863),
    pos(3.383,5.615,1.527),pos(2.058,6.59,.353)]
  for(let j=1;j<branch.length;j++)p.bar(0xb5a797,branch[j-1],branch[j],.106-.017*j,true)
  const left=pos(-2.882,4.627,-.176),top=pos(-.48,6.136,.658)
  p.bar(0x634b35,left,top,.036)
  for(let i=0;i<9;i++){
    const stem=i<5?pos(-2.882+.542*i,4.627+.34*i,-.176+.188*i):branch[i-5]
    p.leaf(0x436332,...stem,.624,1.191,(i<5?.13:4.18)+i*3.09,1.34,'wax')
    if(i===3||i===7)p.part('bud',0xbc4b25,...stem,.151,.181,.148)
  }
  p.frame('camellia-frog',...pos(-.289,3.051,1.326),9.212,3.311,.464,.787,1.199)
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
    s.oval([a*1.096,4.343,1.68],[.723,.607,.484],limestone,-a*.587,24)
    s.oval([a*.746,5.197,2.052],[.69,.443,.296],0x5d5549,a*.15,20)
    s.oval([a*.743,5.158,2.123],[.484,.336,.322],0xe2ddc1,a*.178,22)
    s.oval([a*.668,5.214,2.366],[.176,.182,.081],shade,0)
    s.oval([a*.65,5.226,2.423],[.087,.102,.051],groove,0)
    cord(s,[[a*.127,5.295,2.363],[a*.531,5.538,2.331],[a*1.16,5.727,2.111],[a*1.652,5.871,1.601]],
      t=>.257+.126*Math.sin(t*Math.PI)-.117*t,high)
    cord(s,[[a*.124,5.597,2.317],[a*.309,5.928,2.174],[a*.211,6.336,1.861]],.066,shade)
    cord(s,[[a*.126,4.873,2.256],[a*.754,4.749,2.124],[a*1.122,4.814,2.109],[a*1.583,5.016,1.796]],.128,limestone)
    cord(s,[[a*.515,4.134,2.349],[a*.841,3.794,2.18],[a*.993,3.003,2.013]],.123,shade)
    s.oval([a*.39,4.295,2.581],[.355,.191,.302],high,a*.4)
    s.oval([a*1.782,1.163,-.13],[1.072,1.32,1.245],limestone)
    const arm:XYZ[]=a<0?[[-1.616,3.672,.211],[-2.784,2.723,.682],[-2.93,3.472,1.604],[-2.77,4.162,2.26]]:
      [[1.639,3.871,-.076],[2.306,2.722,.389],[2.167,1.523,1.042],[.291,1.371,1.872]]
    cord(s,arm,t=>.913-.456*t,limestone,28)
    for(let i=0;i<4;i++){
      const y=a<0?3.161+i*.351:.714+i*.315
      if(a<0){
        // The fingers curl back on themselves around a hollow grip.
        const finger:XYZ[]=[]
        for(let j=0;j<=9;j++){
          const t=-1.476+j*.591
          finger.push([-2.82+.556*Math.sin(t),y+.089*Math.sin(2.35*t),2.23+.522*Math.cos(t)])
        }
        cord(s,finger,.226,high,26,11)
      }else s.oval([.242,y,2.208],[.645,.22,.462],i%2?high:limestone,.046,14)
    }
  }
  cord(s,[[0,5.532,2.226],[0,4.965,2.37],[0,4.541,2.829],[0,4.256,3.028],[0,4.034,3.001]],
    t=>.171+.244*Math.sin(t*2.58),high,21,13)
  const pout:XYZ[]=[[-.86,2.91,2.176],[-.453,3.195,2.372],[0,3.251,2.416],[.453,3.195,2.372],[.86,2.91,2.176]]
  cord(s,pout,.094,groove)
  for(const a of [-1,1])cord(s,pout.map(([x,y,z]):XYZ=>[x,y+.126*a,z-.067]),.147,high)
  const yaw=-1.293
  const pos=(x:number,y:number,z:number):XYZ=>[470+x*Math.cos(yaw)+z*Math.sin(yaw),y,509+z*Math.cos(yaw)-x*Math.sin(yaw)]
  // The vine at the left of the face winds around a straight support
  // through the hand, with two leaves hanging just below the eye.
  const stem=(y:number)=>pos(-2.81-.086*(y-4),y,2.242+.064*(y-4))
  p.bar(0x473732,stem(-.21),stem(13),.108)
  let last=stem(1.7)
  for(let j=0;j<58;j++){
    const h=1.86+.161*j,t=.437*j
    const [x,y,z]=stem(h)
    const next:XYZ=[x+.123*Math.cos(t),y,z+.123*Math.sin(t)]
    p.bar(j<18?0x675130:0xb39878,last,next,.027)
    last=next
  }
  const vine:XYZ[]=[stem(5.02),pos(-2.239,4.73,2.851),pos(-1.942,4.438,2.982),
    pos(-1.864,3.725,2.972),pos(-1.684,2.128,3.147),pos(-2.148,1.268,3.789),pos(-1.237,.194,3.624)]
  for(let i=1;i<vine.length;i++){
    p.bar(0x685230,vine[i-1],vine[i],.041,true)
    const lift=i===2?.227:i===3?2.884:1.991
    p.part('heartleaf',i===3?0x457338:0x56804a,...vine[i],i<2?.51:.907,i===3?1.395:.973,.321,yaw+i*.135,lift,i%2?.46:-.18)
  }
  for(const i of [6.92,7.58,9.11,11.3])
    p.leaf(0x4c7434,...stem(i),.954,1.63,i*4.59,1.671,'heartleaf')
  for(let i=0;i<13;i++){
    const a=1.392+i*.106,h=4.355+p.rand()*8.92,w=5.94+1.873*p.rand()
    const x=470+w*Math.sin(a),z=509+w*Math.cos(a)
    p.bar(0x675537,[x,.062,z],[x+.617,h,z+.13],.066,true)
    for(let k=2;k<=10;k++)
      p.leaf(k%2?0x3e5c32:0x426842,x+.0617*k,h*k/10,z+.013*k,1.138,1.922,i+k*2.464,.917+p.rand(),'toothed')
  }
  p.frame('gargoyle',...pos(-.18,4.03,1.33),9.759,-1.019,.493,.689,.986)
  return {s,yaw}
}
