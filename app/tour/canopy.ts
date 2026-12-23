import type {Parts,XYZ} from './batch'
import {grade,shoreline,trees} from './grounds'

// The two street forks are open through the middle. Along the side fence,
// older limbs spread at a lower angle and carry curtains of Spanish moss.
// The two pines at the shore carry most of their foliage in the top third.
export function canopy(p:Parts){
  const {part,limb,bar,rand,level}=p
  const tau=2*Math.PI
  const vary=(r:number)=>(rand()*2-1)*r
  const pick=(colors:number[])=>colors[Math.floor(rand()*colors.length)]
  const forest=[0x51713a,0x7d9348,0x476032,0x95aa57,0x4e7737,0x708b42]
  const pine=[0x546337,0x6c7c46,0x9c9958,0x86944e,0x536239]
  const copper=[0x695e36,0xaf8a3c,0x94803b,0x71552c]
  const moss=[0xb2b09a,0x929980,0xc2c0ad,0xb5b59c]

  function point([x,y,z]:XYZ,a:number,r:number,h:number):XYZ{
    return [x+r*Math.sin(a),y+h,z+r*Math.cos(a)]
  }
  function hang(base:XYZ,h:number){
    const max=Math.min(h,base[1]-13)
    if(max<2.8)return
    for(let j=0;j<2;j++){
      const a=j*2.4
      part('lichen',pick(moss),...point(base,a,.51,0),2.33+rand()*3.7,
        max*(.49+rand()*.51),1.76,a+rand()*.38,vary(.09),vary(.062))
    }
    if(max>20){
      for(let j=0;j<4;j++){
        let prev=base
        const h=max*rand()
        for(let k=1;k<7;k++){
          const tip:XYZ=[base[0]+vary(1.5),base[1]-h*k/6,base[2]+vary(1.5)]
          bar(pick(moss),prev,tip,.076,true);prev=tip
        }
      }
    }
  }
  function crown(base:XYZ,a:number,n:number,h:number,colors:number[],open=false){
    for(let j=0;j<n;j++){
      const t=a+j*2.4,w=h*(.72+rand()*.457)
      part(colors===pine?(open||j%3===2?'fork':'needles'):'bough',pick(colors),...base,
        w*(.83+rand()*.39),w,w,t,j===0?.39:1.031+vary(.68),vary(.46))
    }
  }
  for(const [x,z,h,r] of trees)level(grade(x,z),()=>{
    const tall=x===462||x===487,bronze=x===494,multi=x===802,split=x===584||x===723
    const color=tall?0x7c6550:multi?0xaf6b41:bronze?0x6b6358:0x6d6054
    const base=h*(tall?(x===462?.557:.611):bronze?.46:multi?.074:split?.116:.286)
    const radius=multi?3.1:tall?(x===462?3.06:3.39):bronze?4.6:split?6.16:6.57
    const leaves=tall?pine:bronze?copper:forest
    part('bark',color,x,base*.481,z,radius,base*1.082,radius,x*.733)
    for(let j=0;j<9;j++){
      const a=j*2.4,d=radius*(1.27+rand()*.71)
      const u=x+d*Math.sin(a),v=z+d*Math.cos(a)
      limb(color,[x+radius*.381*Math.sin(a),radius*.581,z+radius*.381*Math.cos(a)],
        [u,grade(u,v)-grade(x,z)-.32,v],radius*.239)
    }
    if(tall){
      const open=x===462,n=open?14:19
      const axis=(t:number):XYZ=>[x+2.11*t*Math.sin(t*4.1),base+(h*.931-base)*t,z+.94*t]
      for(let j=0;j<5;j++)limb(color,axis(j/5),axis((j+1)/5),radius*(.968-.159*j))
      for(let j=0;j<n;j++){
        const a=j*2.4+vary(.42),t=(j+.51)/n,d=r*(1-t**2*.84)*(.52+.406*rand())
        const root=axis(t),turn=a+vary(.39)
        let s=root
        for(let k=0;k<5;k++){
          const b=turn+vary(.35),q=point(s,b,d*.208,d*(k===0?.047:.148)+vary(1.66))
          limb(color,s,q,(1.074-.169*k)*(1-.343*t))
          if(k===1&&j%4===1)hang(q,12+rand()*19)
          if(k>=2){
            const yaw=b+(k%2?1:-1)*1.26
            const side=point(q,yaw,3.46+rand()*3.99,2.71+rand()*3.37)
            limb(color,q,side,.216)
            crown(side,yaw,open?2:3,8+rand()*5.76,pine,open)
          }
          s=q
        }
        crown(s,turn,open?2:4,10.3+rand()*4.57,pine,open)
      }
      crown(axis(1),x,4,13.15,pine,open)
      // Short dead branches below the first live whorl.
      for(let k=0;k<4;k++){
        const a=2.4*k+vary(.53),root:XYZ=[x,base-4-k*5.2,z],stub=point(root,a,5.77+rand()*6,vary(4.51))
        limb(color,root,stub,.77)
        if(k===0||!open&&k===1)hang(stub,24)
      }
      return
    }
    if(bronze){
      const tip:XYZ=[x+vary(2.6),h*.851,z+vary(2.6)]
      limb(color,[x,base*.91,z],tip,radius*.659)
      limb(color,tip,point(tip,x,2,h*.113),radius*.39)
      for(let j=0;j<19;j++){
        const a=j*2.4+vary(.24),t=j/19,d=r*(1-t*.593)*(.581+.371*rand())
        let prev:XYZ=[x+(tip[0]-x)*t,base*(.86-.86*t)+h*.903*t,z+(tip[2]-z)*t]
        for(let k=0;k<4;k++){
          const b=a+vary(.41),q=point(prev,b,d*.251,d*(k===0?.021:.172)+vary(1.75))
          limb(color,prev,q,1.28-.287*k)
          if(k===1&&j%4===1)hang(q,22+rand()*22)
          if(k>0){
            const side=point(q,b+1.21,4.91,3.42)
            limb(color,q,side,.29)
            crown(side,b,3,7+rand()*4,leaves)
          }
          prev=q
        }
        crown(prev,a,5,12,leaves)
      }
      return
    }
    const count=multi?8:split?2:5
    for(let i=0;i<count;i++){
      const a=split?Math.PI*.48+i*Math.PI:i*tau/count+vary(.31)
      const extent=(multi?.212:split?.32:.366)*r
      const flat=split?.41:multi?.49:.195
      let start:XYZ=multi?point([x,.47,z],a,1.863,0):[x,base*.78,z]
      // A leader divides again several times. Offset each joint so the
      // trunk does not read as a set of spokes meeting at one point.
      for(let j=0;j<3;j++){
        const main=point(start,a+vary(.58),extent*(.23+rand()*.277),flat*h*(.251+.165*rand()))
        const thick=(split?3.87:multi?1.64:2.93)*(1-.145*j)
        if(multi)p.cinnamon([0xa84624,0x944023,0x9c5834,0x853724][i%4],start,main,thick)
        else limb(color,start,main,thick)
        if(!multi&&!split&&j===1)hang(main,11+rand()*18)
        if(multi){
          for(let k=0;k<4;k++){
            const t=.126+k*.214,ang=a+.718*k
            const q:XYZ=[start[0]+(main[0]-start[0])*t,start[1]+(main[1]-start[1])*t,start[2]+(main[2]-start[2])*t]
            const tip=point(q,ang,thick*(1.02-.11*t),.064)
            p.part('petal',k%2?0x85371b:0xd1935c,...tip,.21,.92+.281*k,.063,ang,.137,.112)
          }
        }
        for(let k=0;k<(split?3:1);k++){
          const branch=a+(j%2?1:-1)*(k+1)*.728+vary(.227)
          const length=r*(.429+.288*rand()),rise=Math.max(9,h*(.714+.273*rand())-main[1])
          let fork=main
          for(let s=0;s<4;s++){
            const yaw=branch+vary(.51),end=point(fork,yaw,.25*length,.25*rise+vary(h*.037))
            limb(color,fork,end,(thick*.626)*(1-.204*s))
            for(const sign of [-1,1]){
              const b=yaw+sign*(.672+rand()*.829)
              const u=point(end,b,length*(.173+rand()*.184),vary(5.34)+s*2.1)
              limb(color,end,u,.576-.071*s)
              if(!multi&&s<3&&rand()<(split?.064:.129))hang(u,13+rand()*27)
              if(s>0||!split||j===2)crown(u,b,4,r*(.158+rand()*.09),leaves)
              if(s===2||s===3){
                const v=point(u,b+vary(.51),6,6)
                limb(color,u,v,.286)
                crown(v,b,3,r*.169,leaves)
              }
            }
            fork=end
          }
          crown(fork,branch,6,r*.284,leaves)
        }
        start=main
      }
    }
    if(multi)p.seeded(2388,()=>{
      // The large staghorn sits on the lake side of the fork. Include the
      // older brown shields beneath the green growth and a veil of moss.
      for(let k=0;k<7;k++){
        const u=x+3.247+vary(.951),v=z-4.17+vary(1.52),y=13.457+vary(2.081)
        part('bud',k%3?0x725038:0xa88b5c,u,y,v,2.136,2.471,2.093,.36*k,.381)
        for(let j=0;j<10;j++){
          const a=.652+j*.361+vary(.197)
          const len=6.526+rand()*8.031
          part('antler',pick([0x668379,0x95a188,0x758775,0x567969,0x8dada2]),
            u+.803,y+.608,v-1,len*.763,len,len,a,j%5?.48+vary(.23):-.714+vary(.3),vary(.492))
        }
        hang([u+1.108,y+4.46,v-1.42],12.33)
      }
    })
  })
  p.frame('canopy-oak',390,42,837,76,.273,-.521,.568)
  p.frame('pine',474.5,132,220,143.6,.362,-1.061,.309)
  p.frame('fan',800,41,341,66.1,1.973,-.59,.754)
  p.frame('multi',803,14.72,533.3,38.52,1.659,.087,.477)
  // Soft tree line beyond the road and side fences. Keep the lake horizon
  // clear for the actual view photographed from the end of the dock.
  for(let i=0;i<118;i++){
    const x=i<38?60+i*28:i<81?363-6.14*(i-38)+vary(12):968+vary(22)
    const z=i<38?1196+Math.max(0,742-x)*.43+vary(24):208+(i<81?(i-38)*25:(i-81)*21.5)
    const h=62+rand()*67
    const base:XYZ=[x,-2.36,z],axis=i*2.4
    const knee=point(base,axis,2+rand()*3.4,h*(.21+rand()*.139))
    const tip=point(knee,axis+vary(.9),4.6+rand()*7,h*(.11+rand()*.182))
    limb(0x6b604e,base,knee,4.39)
    limb(0x625646,knee,tip,3.46)
    for(let j=0;j<4;j++){
      const bearing=j*2.4+axis+vary(.53),start=j===0?knee:tip
      const b=point(start,bearing,9+rand()*14,h*(.128+rand()*.092))
      const top=point(b,bearing+vary(.92),9+rand()*14,h*(.035+rand()*.113))
      limb(0x625646,start,b,1.818+rand()*.467)
      limb(0x615144,b,top,1.381)
      crown(b,bearing,2,h*.23,forest)
      crown(top,j,4,h*.369,forest)
      if(j%3===0)hang(b,h*.412)
    }
    crown(base,i,5,46,forest)
    for(let j=0;j<4;j++)crown(point(base,2.4*j,17,1),j,4,31+rand()*16,forest)
  }
  // From the bench, the water disappears behind low shrubs and a line
  // of rushes. Carry those silhouettes around both bends of the shore.
  const waterEdge=[0x345238,0x435639,0x465640,0x4b6633,0x597142,0x658454]
  for(const [from,to] of [[245,461],[858,1060]]){
    for(let x=from;x<to;x+=8+rand()*8){
      const z=shoreline(x)
      for(let k=0;k<3;k++){
        const v=z+3+k*12+vary(4)
        const height=10+8*k+rand()*14
        crown([x,-4.3,v],x+k,6,height,waterEdge)
      }
      if(rand()>.47)continue
      const base:XYZ=[x,-2,z+44+rand()*28]
      const tip=point(base,x,5,31+rand()*25)
      limb(0x56493d,base,tip,3.89)
      for(let j=0;j<5;j++){
        const a=x+j*2.4,b=point(tip,a,11+rand()*13,13+rand()*17)
        limb(0x695848,tip,b,1.67)
        crown(b,a,6,31+rand()*24,forest)
        if(j%2===0)hang(b,43)
      }
    }
  }
}
