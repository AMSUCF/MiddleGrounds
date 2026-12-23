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
  for(const [a,b] of [[633,311],[645,314],[671,310],[681,304],[691,308],[696,302]]){
    for(let i=0;i<9;i++){
      const x=a+vary(4),z=b+vary(3),h=6+rand()*7
      bar(0x688244,[x,0,z],[x,h,z],.061)
      for(let j=0;j<9;j++)leaf(pick(fern),x,h*(.23+.061*j),z,.945,2.625,j*2.4,.84+j*.101)
      for(let j=0;j<7;j++){
        const yaw=i+j*2.4
        part('petal',j%3?0xbd3018:0xf43d22,x+.34*Math.sin(yaw),h-j*.422,z+.34*Math.cos(yaw),.203,.692,.21,yaw,.788)
      }
    }
  }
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
