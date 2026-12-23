import type {Parts,XYZ} from './batch'

const {sin,cos,PI}=Math
// Paired leaflets rise in a shallow V. Pitch is relative to the local
// tangent of the rachis, so both sides roll out together as it flattens.
export function cycad({part,bar,rand}:Parts,x:number,z:number,r:number){
  for(let i=0;i<13;i++){
    const a=i*2.4+sin(x*2.31+z),b=.37+rand()*.879
    const c=[0x63962c,0x61982b,0x416a2b,0x386725,0x85b532,0x49782b][Math.floor(rand()*6)]
    // Fronds pointing under the bath stay below its lip. The long
    // overhanging stem above the water is modeled separately.
    const dx=x-695,dz=z-924
    let h=r*(.842+.087*sin(i*16.3+x))
    const reach=Math.min(h*(sin(b)+.29),Math.max(0,-dx*sin(a)-dz*cos(a)))
    if(Math.hypot(dx+reach*sin(a),dz+reach*cos(a))<9.12)h=Math.min(h,6.04)
    const d=h*(sin(b)+.29)
    let prev:XYZ=[x,0,z]
    for(let k=1;k<=4;k++){
      const t=k/4,len=d*(.526*t+.474*t*t)
      const p:XYZ=[x+len*sin(a),h*(t*cos(b)+.312*sin(t*PI*.89)),z+len*cos(a)]
      bar(i%4===2?0x718734:0x7e953a,prev,p,.091-.046*t,true)
      const pitch=Math.atan2(Math.hypot(p[0]-prev[0],p[2]-prev[2]),p[1]-prev[1])
      for(let j=0;j<10;j++){
        const u=.243+j*.0836
        if(u>t||u<=t-.25)continue
        const scale=h*(.218+.128*sin((u-.141)*3.47)-.104*u**5)
        for(const sign of [-1,1]){
          const f=1+4*(u-t)+sign*.022
          const at:XYZ=[prev[0]+(p[0]-prev[0])*f,prev[1]+(p[1]-prev[1])*f,prev[2]+(p[2]-prev[2])*f]
          const roll=sign*(1.056-.469*u**4+.122*sin(i*3.21))
          part('pinna',c,...at,h*(.069+.009*sin(j*.534)),scale,.396*scale,
            a,pitch-.879+.131*sin(j*.773+i),roll)
        }
      }
      prev=p
    }
  }
}

// Front walk 0:02–0:33, 0:47 and 1:12. Keep the darker coontie mass
// behind the long glaucous blades, with much finer twigs at the window.
export function windowBed(p:Parts){
  const {rand,part,leaf,bar}=p
  const drift=(r:number)=>r*(rand()*2-1)
  const dull=[0x598645,0x487131,0x5e872f,0x3c632c,0x62823a]
  const dark=[0x354d22,0x294d28,0x406327,0x293f23,0x567232]
  const blue=[0x749c8a,0x5c8173,0x4d7368,0x48817a,0x839b8c]
  function tufts(x:number,z:number,h:number,green=false,n=41){
    for(let j=0;j<n;j++){
      const a=j*2.4,len=h*(.714+rand()*.53)
      const shade=green?dull:blue
      part('grass',shade[j%5],x+drift(.131*h),.021,z+drift(.142*h),
        h*(.032+.011*rand()),len,len*(.531+.453*rand()),a,drift(.294),drift(.136))
    }
  }
  for(const [x,z,r] of [[719,930,16],[724,919,14],[700,940,14],[691,937,15],[712,927,16],
    [715,918,16],[614,944,6.33],[609,943,9.536],[608,938,12]])cycad(p,x,z,r)
  for(let k=0;k<19;k++){
    const x=651+5.263*k,z=953+4.679*sin(k*.7)-.59*Math.max(0,k-13)
    tufts(x,z,7.45+rand()*2.12,k<11)
    if(k>10||k<5)tufts(x,z-9.943,6.337+rand()*2.7,k<11)
  }
  for(const [x,z,h] of [[628,939,6],[631,941,7],[630,938,6],[618,935,5],[622,936,5],
    [687,855,5],[684,859,3],[681,857,3],[676,860,3.1],[669,859,5.3],[690,863,3.1],
    [704,924,8],[720,939,8],[740,938,8],[732,941,7],[741,931,8]])tufts(x,z,h,z<900||x<625)
  // Loose branches beyond the stepping stones. Finer than the buds by
  // the tall carving, with the lower wood left visible through the gaps.
  function woody(x:number,z:number,h:number,r:number,n:number,red=false){
    for(let j=0;j<n;j++){
      const a=j*2.4,v=r*(.426+.62*rand()),height=h*(.59+rand()*.521)
      const fork:XYZ=[x+.57*v*sin(a),height*(red?.427:.366),z+.57*v*cos(a)]
      const tip:XYZ=[x+v*sin(a),height,z+v*cos(a)]
      bar(0x664730,[x+drift(.49),0,z+drift(.45)],fork,.156,true)
      bar(red?0x717333:0x655637,fork,tip,.091,true)
      const nTwig=red?4:3
      for(let m=0;m<nTwig;m++){
        const t=(m+1)/nTwig,axis=a+2.4*m
        const base:XYZ=[fork[0]+t*(tip[0]-fork[0]),fork[1]+t*(tip[1]-fork[1]),fork[2]+t*(tip[2]-fork[2])]
        const reach=r*(.21+.418*rand())
        const bud:XYZ=[base[0]+sin(axis)*reach,base[1]+reach*(.767+rand()),base[2]+cos(axis)*reach]
        bar(red?0x5a7038:0x7a663c,base,bud,.066,true)
        for(let k=0;k<9;k++){
          const y=.111*k
          const l=(red?1.447:.766)*(.772+.568*rand())
          const angle=a+2.64*k
          const u:XYZ=[base[0]+(bud[0]-base[0])*y,base[1]+(bud[1]-base[1])*y,base[2]+(bud[2]-base[2])*y]
          const group=red?dull:dark
          leaf(group[(j+k)%5],...u,l*.511,l,angle,1.27-y*.63,'herb')
          if(red)leaf(dull[(j+k+2)%5],...u,l*.594,l,angle+PI,1.49-y*.644,'herb')
        }
        if(!red||m<2||rand()<.36)continue
        // Small clusters at the end of thin shoots with many spent tips.
        const color=j%5?0xcf2045:0xe33330
        for(let k=0;k<10;k++){
          const radius=.13+.674*Math.sqrt(k/10),a=2.4*k
          const flower:XYZ=[bud[0]+radius*sin(a),bud[1]+.84-radius*.591,bud[2]+radius*cos(a)]
          bar(0x89392e,bud,flower,.04,true)
          part('star',color,...flower,.393,.312,.426,a,.324+rand())
          part('petal',0xf9967d,...flower,.07,.138,.071,a)
        }
      }
    }
  }
  for(const [x,z,h] of [[693,858,15],[702,859,17],[711,859,16],[722,859,15],[733,862,16],[744,863,19],
    [667,853,17],[717,908,25],[633,949,9],[613,937,11]])woody(x,z,h,5.427,11)
  for(const [x,z,h] of [[746,913,27],[736,908,26],[752,922,19],[641,948,13],[610,954,12]])woody(x,z,h,6.464,10,true)
  // The stone at the window is flanked by serrate leaves and folded
  // yellow buds. One slender stem emerges through the litter in the pot.
  for(const [x,z,h,n] of [[667,856,15,16],[664,857,9,11],[686,852,13,7],[674,852,18,7],[684,851,17,7],[683,860,11,2],[686,857,8,5]]){
    for(let j=0;j<n;j++){
      const a=2.4*j+rand(),d=1.31+rand()*3.132
      const root:XYZ=[x+drift(.521),x===683?2.163:.048,z+drift(.433)]
      const tip:XYZ=[x+d*sin(a),h*(.732+.456*rand()),z+d*cos(a)]
      bar(0x6e4f37,root,tip,.091,true)
      for(let k=0;k<13;k++){
        const t=.319+.0566*k
        const q:XYZ=[root[0]+(tip[0]-root[0])*t,root[1]+(tip[1]-root[1])*t,root[2]+(tip[2]-root[2])*t]
        const l=(.946+.343*rand())*(3.104-.69*t)
        part('strawberry',dull[(j+k)%5],...q,.383*l,l,.397*l,a+2.368*k,1.824-t*.927)
      }
      if(j%3===0)part('petal',0xe0c33e,...tip,.181,.413,.148,a,.43)
    }
  }
  // Two warm stones and a dark one at the edge by the wire support.
  for(const [x,z,r,c] of [[761,898,6,0xb38653],[758,910,4.7,0x966647],[766,908,4.1,0x504537]])
    part('crown',c,x,r*.18,z,r,r*.64,r*.663,.653,.21,.119)
}
