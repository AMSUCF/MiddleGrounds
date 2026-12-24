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
      for(let j=0;j<3;j++){
        let prev=base
        const h=max*(.39+.503*rand())
        for(let k=1;k<7;k++){
          const tip:XYZ=[base[0]+vary(.68),base[1]-h*k/6,base[2]+vary(.725)]
          bar(pick(moss),prev,tip,.033,true);prev=tip
        }
      }
    }
  }
  function crown(base:XYZ,a:number,n:number,h:number,colors:number[],open=false){
    for(let j=0;j<n;j++){
      const t=a+j*2.4,w=h*(.72+rand()*.457)
      const tip=colors===pine
      const size=tip?w*(open?.88:.769):w
      const group=tip?(j===0?'fork':j===2&&!open?'needles':'sprig'):'bough'
      part(group,pick(colors),...base,size*(.83+rand()*.39),size,size,
        t,j===0?.39:(tip?.656:1.031)+vary(.68),vary(.46))
    }
  }
  for(const [x,z,h,r] of trees)level(grade(x,z),()=>{
    const forked=x===390,tall=x===462||x===487,bronze=x===494,multi=x===802,split=x===584||x===723
    const color=tall?0x7c6550:multi?0xaf6b41:bronze?0x6b6358:0x6d6054
    const base=h*(tall?(x===462?.557:.611):bronze?.46:multi?.074:split?.116:.286)
    const radius=forked?7.81:multi?3.1:tall?(x===462?3.06:3.39):bronze?4.6:split?6.16:6.57
    const leaves=tall?pine:bronze?copper:forest
    part('bark',color,x,base*.481,z,radius,base*1.082,radius,x*.733)
    for(let j=0;j<9;j++){
      const a=j*2.4,spread=1.27+rand()*.71
      // The pavers cut in close to the old oak on both sides of the
      // corner. Its surface roots dive into the mulch at the bend.
      const d=radius*(forked?1.037+(spread-1.27)*.268:spread)
      const u=x+d*Math.sin(a),v=z+d*Math.cos(a)
      // The next segment of this root, with its bark ridges and
      // pigeon, is modeled separately in photographedDetails.
      if(x===723&&j===7)limb(color,[x,2.041,z],[718.688,.173,1034.802],1.621)
      else limb(color,[x+radius*.381*Math.sin(a),radius*.581,z+radius*.381*Math.cos(a)],
        [u,grade(u,v)-grade(x,z)-.32,v],radius*.239)
    }
    if(forked)p.seeded(837,()=>{
      // The crotch divides into heavy leaders with contrasting ridged
      // bark around old scars and a track of darker wood down the fork.
      for(let k=0;k<13;k++){
        const theta=k*2.399,r=radius*.633,thick=1.14+rand()*1.18
        const a:XYZ=[x+Math.sin(theta)*r,base*.374+vary(2),z+Math.cos(theta)*r]
        const b=point([x,base,z],theta,r+.773,vary(2.3))
        limb(k%3?0x69594f:0x685743,a,b,thick)
      }
      part('bud',0x3e3128,x+2.1,base-.201,z+3.719,2.231,3.03,1.86,.1,-.314)
    })
    if(tall){
      const open=x===462,n=open?13:18
      // Looking up from shore, the left leader opens to the left and
      // the more heavily branched right crown leans away from it.
      const axis=(t:number):XYZ=>{
        const lean=(open?-8.831:6.31)*t
        return [x+2.11*t*Math.sin(t*4.1)+lean*.78,base+(h*(open?.848:.932)-base)*t,z+.94*t-lean*.624]
      }
      for(let j=0;j<5;j++)limb(color,axis(j/5),axis((j+1)/5),radius*(.968-.159*j))
      for(let j=0;j<n;j++){
        const a=j*2.4+vary(.42),t=(j+.51)/n,d=r*(1-t**2*.84)*(.52+.406*rand())
        const root=axis(t),turn=a+vary(.331)
        const away=1-.742*Math.max(0,Math.sin(turn-.723)*(open?1:-1))
        let s=root
        for(let k=0;k<5;k++){
          const b=turn+vary(.438),q=point(s,b,d*(open?.26:.229)*away,d*(k===0?.051:.149)+vary(1.789))
          limb(color,s,q,(1.074-.169*k)*(1-.343*t))
          if(k===1&&j%5===1)hang(q,12+rand()*21)
          if(k>=2){
            const yaw=b+(k%2?1:-1)*1.26
            const side=point(q,yaw,3.46+rand()*3.99,2.71+rand()*3.37)
            limb(color,q,side,.216)
            crown(side,yaw,open?2:3,8+rand()*4.67,pine,open)
            // Fine forks radiate beyond the silhouette of each older limb.
            p.seeded(x*419+j*31+k,()=>{
              for(const s of [-1,1]){
                const b=yaw+.98*s+vary(.436)
                const tip=point(side,b,2.4+rand()*3.92,2.96+vary(2.12))
                limb(color,side,tip,.119)
                part('sprig',pick(pine),...tip,7.91+vary(2),9.84+vary(2),6.706,b,.529+vary(.48),vary(.69))
              }
            })
          }
          s=q
        }
        crown(s,turn,open?2:4,10.3+rand()*3.57,pine,open)
      }
      crown(axis(1),x,4,13.15,pine,open)
      // A finer fan of twigs projects beyond the lit crown, mostly
      // on the fuller of the pair. The other has open sky between limbs.
      p.seeded(x*136,()=>{
        const dark=[0x3b4830,0x505832,0x354530,0x54602e,0x445733]
        for(let j=0;j<(open?13:24);j++){
          const t=.083+.896*(j+.52)/(open?13:24),a=j*2.394+vary(.36)
          const spread=1.-.767*Math.max(0,Math.sin(a-.687)*(open?1:-1))
          const d=r*((open?.823:.752)+rand()*.31)*Math.sqrt(1-.885*t*t)*spread
          const origin=axis(t),knee=point(origin,a,d*.45,1.42+vary(2.617))
          const end=point(knee,a+vary(.69),d*.528,4.713+rand()*5.418+t*4.8)
          limb(color,origin,knee,.577-.286*t)
          limb(color,knee,end,.328-.14*t)
          for(let k=0;k<(open?3:4);k++){
            const theta=a+2.383*k
            const node=point(end,theta,4.91+rand()*5.861,1.628+rand()*5.796)
            limb(color,end,node,.186)
            for(let m=0;m<3;m++){
              const b=theta+(m-1)*1.124
              const tip=point(node,b,3.731+rand()*3.94,1.453+rand()*4.17)
              limb(color,node,tip,.093)
              const len=(open?7.139:10.213)+rand()*4.134
              part(m===0||open&&m===2?'fork':'sprig',pick(dark),...tip,len*.817,len,len*.832,b,.38+vary(.877),vary(.752))
              if(!open&&m===2&&k%2===1)part('needles',pick(dark),...node,len,len*1.289,len,b+.682,.445+vary(.94),vary(.74))
            }
          }
        }
      })
      // The left pine opens out above the bank. On the right, the
      // heavier limbs carry a denser crown and moss along the trunk.
      // Fork each whorl above the last, varying its inclination and reach.
      p.seeded(x*468,()=>{
        const pineShadow=[0x293527,0x3c4d27,0x2d4537,0x455333,0x565c38]
        const tips=open?pine:pineShadow
        const whorls=open?8:16
        for(let j=0;j<whorls;j++){
          const t=.034+j*.903/whorls,a=1.193+(open?-1:1)*(1.54+vary(1.521))
          const d=(open?38.74:31.264)*(1-.481*t)*(.746+rand()*.47)
          const joint=axis(t),elbow=point(joint,a,d*.46,4.73+vary(4))
          limb(color,joint,elbow,(open?1.063:1.298)-t*.816)
          for(const s of [-1,1]){
            const end=point(elbow,a+.487*s+vary(.48),d*.532,6.624+vary(4.75))
            limb(color,elbow,end,.589-.244*t)
            for(let k=0;k<6;k++){
              const b=a+2.398*k
              const root=point(end,b,3.97+rand()*6.18,2.24+rand()*6.791)
              limb(color,end,root,.177)
              const h=(open?7.531:9.17)+rand()*4.272
              part('fork',pick(tips),...root,h,h,h,b,.521+vary(.596),vary(.62))
              if(!open){
                part('sprig',pick(tips),...root,h,h*1.092,h,b+1.384,.541+vary(.623),vary(.741))
                if(k%2===0)part('needles',pick(tips),...root,h,h*1.447,h,b+1.971,.764+vary(.421),vary(.796))
              }
            }
          }
          if(!open&&j<3){
            const end=point(joint,a,d*.286,-1.854)
            limb(color,joint,end,.503)
            for(let k=0;k<6;k++){
              const t=rand()
              hang([joint[0]+(end[0]-joint[0])*t,joint[1]-1.854*t,joint[2]+(end[2]-joint[2])*t],18+rand()*26)
            }
          }
        }
      })
      // Short dead branches below the first live whorl.
      for(let k=0;k<4;k++){
        const a=2.4*k+vary(.53),root:XYZ=[x,base-4-k*5.2,z]
        const elbow=point(root,a,4.914+rand()*2.63,vary(3.413))
        const stub=point(elbow,a+vary(.463),1.66+3.17*rand(),vary(3.11))
        limb(color,root,elbow,.728)
        limb(color,elbow,stub,.409)
        if(k%2===0)bar(color,elbow,point(elbow,a+.71,2.15,1.63),.177,true)
        if(k===0||!open&&k===1)hang(stub,28)
        if(!open&&k<2)p.seeded(k+472,()=>{
          for(let j=0;j<5;j++){
            const t=rand()
            const pos:XYZ=[root[0]+(stub[0]-root[0])*t,root[1]+(stub[1]-root[1])*t,root[2]+(stub[2]-root[2])*t]
            hang(pos,11+rand()*12)
          }
        })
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
      const a=forked?[1.948,4.865,.483,3.738,2.71][i]:split?Math.PI*.48+i*Math.PI:i*tau/count+vary(.31)
      const extent=(multi?.248:split?.32:.366)*r
      const flat=forked?(i<2?.278:.387):split?.41:multi?.49:.195
      let start:XYZ=multi?point([x,.47,z],a,1.863,0):[x,base*.78,z]
      // A leader divides again several times. Offset each joint so the
      // trunk does not read as a set of spokes meeting at one point.
      for(let j=0;j<3;j++){
        // The low multiple fork carries a long stretch of bare, peeling
        // stems below the first lateral growth, well above the fern.
        const riseFactor=multi?[2.214,.871,.718][j]:1
        const main=point(start,a+vary(.58),extent*(.23+rand()*.277)*Math.sqrt(riseFactor),flat*h*(.251+.165*rand())*riseFactor)
        const thick=(forked?(i<2?4.213:3.59):split?3.87:multi?1.396:2.93)*(1-.145*j)
        if(multi)p.cinnamon([0xad5235,0x9e4326,0x8e5c43,0x984832][i%4],start,main,thick)
        else limb(color,start,main,thick)
        if(!multi&&!split&&j===1&&!forked)hang(main,14+rand()*23)
        if(forked&&j===2)p.seeded(38+i,()=>{
          const b=a+vary(.16)
          const outer=point(main,b,9+rand()*14,7+rand()*6)
          limb(color,main,outer,1.736)
          for(let k=0;k<5;k++){
            const tip=point(outer,b+vary(.67),6+rand()*8,5+rand()*7)
            limb(color,outer,tip,.81)
            crown(tip,b,3,10,forest)
            hang(tip,15+rand()*22)
            hang(point(tip,b,1.952,-.342),12+rand()*13)
          }
        })
        if(multi){
          if(j===0)p.seeded(80230+i,()=>{
            hang(main,17.231+rand()*11.98)
            const seat:XYZ=[start[0]*.31+main[0]*.69,start[1]*.31+main[1]*.69,start[2]*.31+main[2]*.69]
            const snag=point(seat,a,1.664,.49)
            p.cinnamon(0x7a5241,seat,snag,.331)
            for(let j=0;j<3;j++){
              const theta=a+j*1.89
              const tuft=point(snag,theta,rand()*.73,-.107)
              part('lichen',pick(moss),...tuft,2.827+rand()*2.887,7.4+rand()*7.283,1.63,theta,.098,vary(.127))
            }
            if(i%2===0)hang(point(main,a,.643,-.197),7.221+rand()*11.81)
            if(i===2||i===7){
              const n:XYZ=[(start[0]+main[0])*.5,(start[1]+main[1])*.5,(start[2]+main[2])*.5]
              const stub=point(n,a,2.727,3.134)
              p.cinnamon(0x734633,n,stub,.664)
              hang(stub,14.787)
            }
          })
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
            limb(color,fork,end,thick*(forked?.527:.626)*(1-.204*s))
            for(const sign of [-1,1]){
              const b=yaw+sign*(.672+rand()*.829)
              const u=point(end,b,length*(.173+rand()*.184),vary(5.34)+s*2.1)
              limb(color,end,u,.576-.071*s)
              if(!multi&&s<3&&rand()<(split?.064:.129))hang(u,13+rand()*27)
              if(forked&&s<2&&j>0)p.seeded(19019+i*710+j*151+s*29+sign,()=>{
                for(let q=0;q<3;q++){
                  const t=.617+vary(.351)
                  hang([end[0]+(u[0]-end[0])*t,end[1]+(u[1]-end[1])*t,end[2]+(u[2]-end[2])*t],12+rand()*24)
                }
              })
              if(forked&&s===0)crown(u,b,1,8,leaves)
              else if(s>0||!split||j===2)crown(u,b,4,r*(.158+rand()*.09),leaves)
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
      for(let k=0;k<4;k++){
        const u=x+3.89+vary(.807),v=z-3.945+vary(1.235),y=12.831+vary(1.782)
        part('bud',k%3?0x725038:0xa88b5c,u,y,v,2.136,2.471,2.093,.36*k,.381)
        for(let j=0;j<8;j++){
          const a=1.365+j*.349+vary(.178)
          const len=6.91+rand()*8.814
          part('antler',pick([0x70998c,0xb6b498,0x809781,0x618877,0x9ca9a1]),
            u+.759,y+.608,v-.768,len*(.401+rand()*.129),len,len,a,j%3?.412+vary(.372):-.461+vary(.391),vary(.555))
        }
        hang([u+1.108,y+4.46,v-1.42],12.33)
        for(let j=0;j<3;j++){
          const a=1.686+j*.931
          part('lichen',pick(moss),u+2.003*Math.sin(a),y+2.21,v+2.307*Math.cos(a),2.241,6.531+rand()*6.439,1.328,a,.044,vary(.159))
        }
      }
      // A toothed vine crosses the peeling stems beside the fork.
      for(const side of [1,-1]){
        let last:XYZ=[x+5.04,0,z+side*2.447]
        for(let j=1;j<=18;j++){
          const a=j*.364
          const q:XYZ=[x+4.693+.846*Math.cos(a+.1),j*(side>0?1.946:.877),z+side*(2.639+Math.sin(a))]
          bar(0x655232,last,q,.058)
          const b=j*2.413
          const end=point(q,b,.543,.292)
          bar(0x6d8041,q,end,.036)
          for(let k=0;k<3;k++){
            p.leaf(pick([0x516d30,0x6b9a37,0x478432,0x5a7839]),...end,
              .554+.492*rand(),1.364+.533*rand(),b+(k-1)*1.29,1.141+rand()*.82,'toothed')
          }
          last=q
        }
      }
    })
  })
  // A moss-draped canopy stands behind the open pine when viewed
  // across the inlet. Its spread and height are estimated from the
  // bench view. Keep its lowest strands high above the waterline.
  p.seeded(411237,()=>level(grade(411,237),()=>{
    const shade=[0x233727,0x2d452d,0x3e523d,0x415639,0x333e2f],wood=0x52483f
    const origin:XYZ=[411,-.37,237],fork:XYZ=[409,34,243]
    limb(wood,origin,fork,4.991)
    for(let j=0;j<8;j++){
      const a=2.396*j,r=16+rand()*19
      const crook=point(fork,a,r*.671,10+rand()*13)
      limb(wood,fork,crook,2.722)
      for(let i=0;i<4;i++){
        const b=a+vary(.86)
        const tip=point(crook,b,r*.654,8.692+rand()*12)
        limb(wood,crook,tip,1.472)
        for(let k=0;k<4;k++){
          const tt=b+k*1.535
          const twig=point(tip,tt,4.234+rand()*6.56,4+rand()*5)
          limb(wood,tip,twig,.521)
          crown(twig,tt,4,11+rand()*14,shade)
          hang(twig,24+rand()*27)
        }
        hang(tip,24+rand()*37)
      }
    }
  }))
  // Looking up from the pier, fine branching stems lean out of the
  // near bank on the left. Behind the screen on the right there is a
  // darker mass of branches with long, loose gray curtains. The high
  // attachment points are estimated from overlapping views of the steps.
  p.seeded(132745,()=>{
    const bank=[0x294735,0x375739,0x46612e,0x395632,0x527039,0x4e6339]
    for(const [x,z,h] of [[735,248,27],[745,244,46],[756,246,39],[742,321,27],[727,359,27],[744,365,35]]){
      level(grade(x,z),()=>{
        for(let i=0;i<6;i++){
          let root:XYZ=[x+vary(1.55),-.42,z+vary(1.64)]
          const bearing=i*2.398
          const dir=z<273&&x<741&&Math.sin(bearing)<-.37?-bearing:bearing
          const tall=h*(.62+rand()*.611)
          for(let k=0;k<4;k++){
            const at=point(root,dir+vary(.25),2.167+rand()*2.439,tall*.248)
            const width=(h>34?.891:.546)*(1-k*.213)
            limb(i%2?0x676050:0x514638,root,at,width)
            if(k>0){
              for(let j=0;j<3;j++){
                const angle=dir+j*2.4+vary(.374)
                const tip=point(at,angle,2.97+rand()*5.68,vary(3.51)+2)
                if(z<273&&tip[0]<733.97&&tip[1]<32.61)tip[0]=734.4+rand()*2
                limb(0x493f33,at,tip,width*.441)
                crown(tip,angle,4,6.71+rand()*5.35,bank)
                if(i%2===1&&k===2&&j===1)hang(tip,16)
              }
            }
            root=at
          }
        }
      })
    }
    // The canopy behind the raised deck opens in a shallow arch over
    // the right side of the room. Leave the door and gable visible.
    level(0,()=>{
      const west:XYZ=[484,63.67,364]
      limb(0x605340,[450,31,377],[466,48,373],5.2)
      limb(0x605340,[466,48,373],west,4.78)
      for(let i=0;i<5;i++){
        const heading=1.155+i*.233
        const lead=point(west,heading,39+rand()*8,2+rand()*24)
        limb(0x675642,west,lead,3.472)
        for(let j=0;j<5;j++){
          const az=heading-.628+j*.27
          const end=point(lead,az,35+rand()*26,2+rand()*12)
          limb(0x625340,lead,end,2.39)
          for(let k=0;k<4;k++){
            const a=az-.98+k*.62
            const tip=point(end,a,9+rand()*14,5+rand()*9)
            limb(0x635a49,end,tip,1.207)
            crown(tip,a,7,23+rand()*11,bank)
            if(k%2===1)hang(tip,26+rand()*36)
          }
          crown(end,az,6,24,bank)
          if(j>0)for(let k=0;k<6;k++){
            const t=.421+.57*rand()
            const base:XYZ=[lead[0]+(end[0]-lead[0])*t,lead[1]+(end[1]-lead[1])*t,lead[2]+(end[2]-lead[2])*t]
            hang(base,17+rand()*42)
          }
        }
      }
    })
  })
  p.frame('canopy-oak',390,39.784,837,50.061,.34,-.826,.49,.808,1.127)
  p.frame('pine',474.5,121.687,220,158.731,1.178,-.671,.802,.881,1.309)
  p.frame('fan',800,52.62,341,57.448,.264,-1.028,.474,.868,1.153)
  p.frame('multi',802.516,18.939,534.941,33.943,1.458,-.142,.364,.923)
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
  p.seeded(2314129,()=>{
    // Through the front beds the yard photos show a run of pale fence,
    // dark forked trees and the roof edge behind them. Keep the background
    // broad and low contrast beyond the opposite verge.
    const fenceZ=(x:number)=>1206+Math.max(0,839-x)*.123
    for(let i=0;i<9;i++){
      const x=618+39*i,z=fenceZ(x)
      p.box(0xc8c9b7,x,12.73,z,39.7,26,1.8,.121)
      p.box(0xede4cf,x,25.87,z,39.7,1.116,2.19,.121)
      p.box(0xdbd9c8,x-19.5,13.27,z+2.41,2.25,28.7,2.72,.121)
    }
    p.box(0xc5af83,788,23.4,1272,134,41,81,.05)
    for(const sign of [-1,1])p.box(0x665c58,788+sign*36.38,47.39,1272,78,3.1,92,.05,0,-sign*.33)
    for(let j=0;j<4;j++){
      const [x,z]=[[338,1341],[516,1242],[721,1187],[907,1176]][j]
      const bottom:XYZ=[x,-2,z]
      const fork=point(bottom,j+.5,3.4,32+rand()*17)
      limb(0x685e54,bottom,fork,6.88)
      for(let n=0;n<5;n++){
        const t=j+2.4*n
        const split=point(fork,t,18+rand()*9,26+rand()*9)
        limb(0x584f41,fork,split,3.79)
        for(const s of [-1,1]){
          const top=point(split,t+.83*s,13+rand()*19,25+rand()*26)
          limb(0x51483e,split,top,2.11)
          crown(top,t,5,54+rand()*29,forest)
          if(rand()<.56)hang(top,31+rand()*35)
        }
      }
    }
    // Carry the canopy around both bends beyond the far edge of
    // the road mesh, even as the camera swings past the driveway.
    for(let i=0;i<50;i++){
      const x=i<32?-127+i*47:i<41?65+vary(41):1145+vary(39)
      const z=i<32?1316+Math.max(0,729-x)*.332+vary(34):898+(i%9)*62+vary(17)
      const origin:XYZ=[x,-6,z]
      const h=81+rand()*76
      const fork=point(origin,i,11,h*.514)
      limb(0x544d40,origin,fork,6.54)
      for(let j=0;j<4;j++){
        const t=i*2.4+j*1.479
        const tip=point(fork,t,21+rand()*23,11+rand()*22)
        limb(0x625646,fork,tip,2.523)
        crown(tip,t,4,h*.521,forest)
        crown(point(origin,t,28,3),t,6,37+rand()*29,forest)
      }
    }
  })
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
