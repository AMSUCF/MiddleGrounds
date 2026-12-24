import type {Parts,XYZ} from './batch'
import {grade,heights} from './grounds'

// Planting alongside the two board runs and under the cable deck. The low
// cover follows the bank. A shoot, once rooted, keeps one vertical datum.
export function bankPlanting(p:Parts){
  const {part,bar,leaf,level,rand}=p
  const fern=[0x435d37,0x6d8d40,0x294e2b,0x43713c,0x5f7f2f]
  const strap=[0x426334,0x537240,0x274629,0x667d34,0x495c37,0x698143]
  const dry=[0x8f795c,0x917862,0x847653,0xb09c80,0x746450]
  const pick=(a:number[])=>a[Math.floor(rand()*a.length)]
  const vary=(r:number)=>(rand()*2-1)*r
  // Long parallel, folded leaves, fans with straw-colored broken tips,
  // and a ring of last season's flattened blades below the fresh growth.
  for(const [x,z,n,r] of [[673,255,16,14],[691,261,11,9],[649,247,12,14],[632,260,10,9],[735,255,4,6]]){
    for(let j=0;j<n;j++){
      const t=j*2.4,a=x+r*Math.cos(t)*Math.sqrt(rand()),b=z+r*Math.sin(t)*.618
      if(a>=697&&a<730)continue
      const yaw=6.28*rand(),height=12+rand()*10
      for(let k=0;k<25;k++){
        const w=k<8,s=k<4,h=height*(.55+rand()*.63)
        let angle=yaw+(k%2?Math.PI:0)+vary(w?1.49:.31)
        // Keep fans arching along the masonry, with the lower, dry blades
        // lying in the bed. A long leaf must not emerge out of a tread.
        const reach=Math.max(0,Math.min(1,(a<714?700-a:a-728)/h))
        if(Math.sin(angle)*(a<714?1:-1)>reach){
          const along=Math.asin(reach*(.53+.38*Math.sin(j+k)))*(a<714?1:-1)
          angle=Math.cos(angle)<0?Math.PI-along:along
        }
        // The narrow platform extends to the left of the dock. Bend the
        // spreading straws away from the planter and back along the bank.
        if(a<664&&b<252&&h*Math.sin(angle)>663-a)angle=-angle
        if(a>=664&&a<686&&b<263&&Math.cos(angle)*h<244-b)angle=Math.PI-angle
        part(w?'grass':'lance',w?pick(dry):pick(strap),a+vary(.7),-.11,b+vary(.77),
          .49+rand()*.977,h,w?h*.77:h*.32,angle,w?(s?.871:.449)+vary(.154):vary(.56)+.138,vary(.079))
      }
    }
  }
  // Creepers cover the steepest part of the slope and trail over a few
  // board ends. Keep the crossover and the centers of the treads clear.
  for(const [cx,cz,w,d,count] of [[656,310,42,19,710],[696,313,6,18,160],
    [650,272,36,6,162],[729,314,5,21,167],[733,254,3,17,81],[610,319,17,27,154]]){
    for(let i=0;i<count;i++){
      const x=cx+vary(w),z=cz+vary(d)
      if(x>702&&x<726||x>681&&x<703&&z<275||z>320&&x>624&&x<691)continue
      const h=rand()**2*3.8+.51
      level(grade(x,z),()=>{
        let prev:XYZ=[x,-.25,z]
        const yaw=rand()*6.28
        for(let k=1;k<=4;k++){
          const a=yaw+Math.PI*k,r=k*.28
          const point:XYZ=[x+r*Math.cos(yaw),h*k*.25,z+r*Math.sin(yaw)]
          if(h>1.94)bar(0x526739,prev,point,.049,true)
          prev=point
          for(const side of [-1,1])leaf(pick(fern),...point,.566+rand()*.388,.731+rand()*.832,
            a+side*1.01,1.58+vary(.41),'herb')
        }
      })
    }
  }
  // Shrubby growth overhangs the outer bank. Keep a separate silhouette
  // for the small, spreading tree on the open side of the brick crossing.
  for(const [x,z,h,r] of [[740,259,26,11],[734,261,13,9],[746,272,19,9],[738,306,15,10],
    [735,317,14,8],[744,334,31,12],[731,351,27,17],[716,359,18,14],[706,370,31,12],
    [695,350,11,6],[694,363,18,6],[697,382,18,6],[613,367,29,13],[604,304,23,17],
    [644,307,9,7],[679,303,8,7],[687,277,7,4],[608,267,14,8]]){
    level(grade(x,z),()=>{
      const bronze=x===731||x===744
      const shade=bronze?[0x687235,0x7a7935,0xa77537,0xb09143,0x815233]:fern
      for(let k=0;k<10;k++){
        const a=k*2.4,b=r*(.22+rand()*.65),y=h*(.51+.48*rand())
        const fork:XYZ=[x+.48*b*Math.sin(a),.51*y,z+.48*b*Math.cos(a)]
        bar(0x695539,[x,-.36,z],fork,.198+h*.006,true)
        for(let j=0;j<4;j++){
          const u=x+Math.sin(a)*b+vary(r*.38),v=z+Math.cos(a)*b+vary(r*.42),height=y+vary(.19*h)
          bar(0x594b2d,fork,[u,height,v],.114,true)
          for(let n=0;n<13;n++){
            const t=.31+.69*n/12,az=a+n*2.4
            const len=(1+rand()*1.76)*(1.21-.29*t)
            leaf(pick(shade),fork[0]+(u-fork[0])*t,fork[1]+(height-fork[1])*t,fork[2]+(v-fork[2])*t,
              .488*len,len,az,.68+rand()*1.35)
          }
        }
      }
    })
  }
  p.seeded(132740,()=>{
    // Waterside shoots overhang the left edge as seen from the boat
    // lift. Older brown twigs remain visible below the narrow foliage.
    for(const [x,z,h] of [[733,249,28],[739,242,41],[747,241,44],[768,244,33]]){
      level(grade(x,z),()=>{
        for(let i=0;i<11;i++){
          const a=i*2.398,d=6+rand()*12
          const y=h*(.417+rand()*.63)
          const top:XYZ=[Math.max(736,x+d*Math.sin(a)),y,z-d*Math.abs(Math.cos(a))]
          const knee:XYZ=[x+(top[0]-x)*.31,.52*y,z-2.546]
          p.limb(0x695645,[x,-.53,z],knee,i%3?.503:.827)
          p.limb(0x594539,knee,top,.339)
          for(let j=0;j<7;j++){
            const q=j*2.39+a,t=.197+.133*j
            const base:XYZ=[knee[0]+(top[0]-knee[0])*t,knee[1]+(y-knee[1])*t,knee[2]+(top[2]-knee[2])*t]
            const end:XYZ=[Math.max(732.519,base[0]+4.61*Math.sin(q)),base[1]+vary(4.15),base[2]-6.842*Math.abs(Math.cos(q))]
            bar(0x524838,base,end,.069,true)
            for(let k=0;k<11;k++){
              const f=.217+.078*k
              leaf(pick([0x3f652e,0x34572e,0x486c37,0x406037,0x698041]),
                base[0]+f*(end[0]-base[0]),base[1]+f*(end[1]-base[1]),base[2]+f*(end[2]-base[2]),
                .538+rand()*.31,1.84+rand()*1.32,q+2.399*k,1.187+rand()*.917,'lance')
            }
          }
        }
      })
    }
  })
  // Only a few widely separated red sprays rise above the creepers.
  // A very thin, taller shoot leans out beside the lowest stair.
  for(const [a,b,h] of [[634,310,11.71],[642,309,10.63],[674,311,9.66],[698.31,297,10.277]]){
    level(grade(a,b),()=>{
      let prev:XYZ=[a,0,b]
      for(let i=1;i<=9;i++){
        const t=i/9
        const end:XYZ=[a+(a>694?-2.971:1.36)*t+.53*Math.sin(i*.783),t*h,b+Math.sin(i*.636)*.53+1.172*t]
        bar(i<4?0x785833:0x53632e,prev,end,.117-.0076*i,true)
        if(i>3)for(const s of [-1,1]){
          const u=i*2.361+s*1.304
          leaf(pick(fern),...end,.633,1.937,u,1.228)
          if(i>5&&i%2===1){
            const tip:XYZ=[end[0]+Math.sin(u)*2.123,end[1]+1.053,end[2]+Math.cos(u)*2.123]
            bar(0x6d7339,end,tip,.047,true)
            for(let j=0;j<4;j++){
              const az=j*2.397+u
              part('salvia',j%2?0xd63721:0xc52724,tip[0],tip[1]+j*.269,tip[2],
                .754,.781,.974,az,-.46+.163*j)
            }
          }
        }
        prev=end
      }
    })
  }
  p.seeded(274312,()=>{
    // The bank is closely carpeted at the cable stairs. Break up the
    // outline with tiny paired leaves and weeds gathered at board edges.
    for(let j=0;j<619;j++){
      const x=j<491?681+vary(20.95):726.28+rand()*7.53
      const z=291.53+rand()*28.43,h=rand()**2*2.439+.737
      level(grade(x,z),()=>{
        const tip:XYZ=[x+vary(.527),h,z+vary(.393)]
        bar(0x39512f,[x,-.1,z],tip,.039,true)
        for(let n=0;n<5;n++){
          const t=.353+n*.143
          leaf(pick(fern),x+t*(tip[0]-x),h*t,z+t*(tip[2]-z),.619,.789+rand()*.474,n*2.392+j,1.44+vary(.47),'herb')
        }
        if(j%17===0)for(let k=0;k<4;k++)
          part('petal',0xe4e2d3,...tip,.15,.088,.212,k*1.57,.78)
      })
    }
    // Straw and folded blades lean back over the dark cut beside the
    // lower tread. The outer fans have several ochre, bent tips.
    for(let j=0;j<22;j++){
      const x=673+rand()*22.14,z=249.47+rand()*15.36
      for(let i=0;i<17;i++){
        const a=i*2.4+j,dried=i<6
        const reach=dried?9.343:6.754+rand()*5.96
        let az=Math.sin(a)*reach>701-x?-a:a
        if(x<684&&z<260&&Math.cos(az)<0)az=Math.PI-az
        part(dried?'grass':'lance',pick(dried?dry:strap),x,0,z,.437+rand()*.742,
          reach*(dried?.639:1.447),reach,az,dried?.661+vary(.246):vary(.393),vary(.133))
      }
    }
    for(const [x,z,h] of [[727,251,9.11],[735,264,10.37],[745,267,13.21],[739,309,10.64],
      [744,335,21.29],[733,356,20.42],[716,363,17.78],[710,379,21.74],[604,354,32.19],[590,313,24.52],[589,346,39.37]]){
      const bronze=x===744||x===733
      for(let j=0;j<29;j++){
        const a=j*2.3993,u=x+Math.sin(a)*h*.414,v=z+Math.cos(a)*h*.319
        const color=bronze?pick([0x738336,0x867a39,0xa56529,0x686731]):pick([0x355431,0x456237,0x344d36,0x4a5c32])
        if(x>726&&v<343&&u-h*.591<725.5)continue
        if(v>343&&u>660&&u-h*.685<691)continue
        part('bough',color,u,-.741,v,h*1.27,h*(.812+rand()*.426),h*.393,a,.318+rand()*.591,vary(.21))
      }
    }
  })
  for(const [x,z,top] of [[703,313,heights.walk],[725,304,heights.walk],[703,270,heights.brick],[701,297,heights.tread]]){
    level(top,()=>{
      for(let j=0;j<12;j++){
        const a=j*2.39,v=z+vary(1.65)
        bar(0x465125,[x,-3.2,v],[x,.58,v],.048)
        leaf(pick(fern),x,.58,v,.631,1.32,a,1.43+vary(.37))
      }
    })
  }
}
