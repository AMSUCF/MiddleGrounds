import type {Parts,XYZ} from './batch'

const {sin,cos,PI}=Math
// Paired leaflets rise in a shallow V. Pitch is relative to the local
// tangent of the rachis, so both sides roll out together as it flattens.
export function cycad(p:Parts,x:number,z:number,r:number){
  const {part,bar,rand}=p
  function frond(i:number,young=false){
    // A low arch around a more upright flush. Rotate the leaflet pair
    // about the segment tangent, giving each new blade a separate base.
    const a=i*2.4+sin(x*2.31+z),b=young?.125+rand()*.388:.29+rand()*.828
    const shades=young?[0x81b335,0x669c2f,0x689931]:[0x406c24,0x395c29,0x305423,0x356329,0x557d27,0x427627]
    const c=shades[Math.floor(rand()*shades.length)]
    const dx=x-695,dz=z-924
    let h=r*((young?1.017:.879)+.094*sin(i*16.3+x))
    const extent=sin(b)+(young?.032:.188)
    const reach=Math.min(h*extent,Math.max(0,-dx*sin(a)-dz*cos(a)))
    if(Math.hypot(dx+reach*sin(a),dz+reach*cos(a))<9.12)h=Math.min(h,5.131)
    const toward=Math.max(0,(605-x)*sin(a)+(943-z)*cos(a))
    if(Math.hypot(x-605+toward*sin(a),z-943+toward*cos(a))<5.46)h=Math.min(h,Math.max(1.34,toward-5.46))
    const d=h*extent,arch=young?.119:.267
    let prev:XYZ=[x,0,z]
    const count=young?12:10
    for(let k=1;k<=4;k++){
      const t=k/4,len=d*(.583*t+.417*t*t)
      const bend=a+.087*t*sin(5*i)
      const tip:XYZ=[x+len*sin(bend),h*(t*cos(b)+arch*sin(t*PI*.89)),z+len*cos(bend)]
      bar(young?0xb0b544:i%2?0x8e9c36:0x788d29,prev,tip,.102-.061*t,true)
      const pitch=Math.atan2(Math.hypot(tip[0]-prev[0],tip[2]-prev[2]),tip[1]-prev[1])
      for(let j=0;j<count;j++){
        const u=.232+j*(.742/(count-1))
        if(u>t||u<=t-.25)continue
        const scale=h*(.196+.156*sin((u-.108)*3.233)-.091*u**7)
        for(const sign of [-1,1]){
          const f=1+4*(u-t)+sign*.038
          const at:XYZ=[prev[0]+(tip[0]-prev[0])*f,prev[1]+(tip[1]-prev[1])*f,prev[2]+(tip[2]-prev[2])*f]
          const fold=young?.571:.839
          const roll=sign*(fold+.173*sin(2.97*u)-.359*u**3+.072*sin(3.27*i+u))
          const length=scale*(.979+.06*sin(i+3.71*j+sign))
          part('pinna',c,...at,h*(.044+.004*sin(j*.534)-.011*u**6),length,.315*length,
            bend,pitch*(young?.824:.716)-.124+.047*sin(j*.741+i),roll)
        }
      }
      prev=tip
    }
  }
  for(let i=0;i<13;i++)frond(i)
  if(x>675&&x<735)p.seeded(Math.floor(61*x+42*z),()=>{
    for(let i=13;i<17;i++)frond(i,true)
  })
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
    [715,918,16],[615,945,6.33],[610,950,7.536],[612,944,6.93]])cycad(p,x,z,r)
  for(let k=0;k<19;k++){
    const x=651+5.263*k,z=953+4.679*sin(k*.7)-.59*Math.max(0,k-13)
    tufts(x,z,7.45+rand()*2.12,k<11)
    if(k>10||k<5)tufts(x,z-9.943,6.337+rand()*2.7,k<11)
  }
  for(const [x,z,h] of [[628,941,5.55],[631,941,7],[630,939,5.7],[618,935,4.2],[618,940,4],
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
  // Wiry, angled stems around the carving, with widely separated pairs
  // of toothed leaves. Keep the gaps through which the hands are visible.
  p.seeded(588837,()=>{
    for(let i=0;i<17;i++){
      // Leave an opening between the angled stems at eye level.
      const forward=Math.cos(i*2.398-.937)>.876
      const a=i*2.398+(forward?1.163:0),tall=4.934+rand()*(forward?7.867:14.526)
      const x=588+4.12*sin(a),z=837+4.215*cos(a)
      const dx=3.47*sin(a+.13)+drift(1.65),dz=3.95*cos(a)+drift(1.63)
      const point=(t:number):XYZ=>[x+dx*t+.476*t*sin(i+7*t),tall*t,z+dz*t+.38*sin(4*t)]
      for(let j=1;j<=10;j++){
        const t=j/10
        bar(j<4?0x7f6439:0x83934a,point(t-.1),point(t),.069-.035*t,true)
        if(j<4||!(j%2))continue
        for(const sign of [-1,1]){
          const az=a+1.45*sign+.13*j
          leaf([0x5e972e,0x36844a,0x397247,0x456e33][(j+i)%4],...point(t),
            .944+rand()*.36,1.76+rand()*1.56,az,1.871-.69*t+drift(.16),'toothed')
        }
      }
    }
  })
  p.seeded(588839,()=>{
    // A dry vine and darker foliage against the blue masonry behind
    // the head. Newer shoots trail over the low square plinth.
    for(let i=0;i<21;i++){
      const a=i*2.399,h=9.3+rand()*9.878
      const u=584.286+drift(1.251),v=835.539+drift(1.171)
      const node=(j:number):XYZ=>[u+1.363*sin(a+j*.573),j*h/11,v+1.651*cos(a+j*.447)]
      for(let j=1;j<=11;j++){
        bar(i%3?0x755636:0x9a995d,node(j-1),node(j),.069-.003*j,true)
        if(i%4&&j%2)leaf([0x416c3a,0x364a25,0x65824a][j%3],...node(j),1.497,2.853,
          a+j*1.772,1.218+rand()*.663,'toothed')
      }
    }
    for(let i=0;i<5;i++){
      const x=591+1.24*i,z=841-.669*i,h=3.06+rand()*2.65
      const top:XYZ=[x-.419,h,z+.717]
      bar(0x817037,[x,0,z],top,.073,true)
      for(let k=0;k<5;k++)leaf([0x52834a,0x557139,0x487854][k%3],...top,1.257,2.731,
        i+.12+1.257*k,1.212+rand()*.623,'toothed')
    }
  })
  p.seeded(588842,()=>{
    // A spray crosses the shoulder. The bark is still visible between
    // the lower nodes and the opposite leaves at the growing tips.
    for(let i=0;i<11;i++){
      const a=i*2.399,dx=1.157*sin(a),dz=1.863*cos(a)
      const h=[11.613,14.824,8.443,17.188,7.241,9.1,10.619,11.722,5.824,6.175,8.542][i]
      const node=(t:number):XYZ=>[592.731+dx*t-.741*sin(t*3+i),t*h,
        841.397+dz+1.57*t*cos(i+2.7*t)-(i>6?6.21:0)]
      for(let j=1;j<=8;j++){
        bar(j<6?0x806839:0x98a934,node((j-1)/8),node(j/8),.053-.0031*j,true)
        if(j<=5||j===7)continue
        for(let k=0;k<(j<8?2:4);k++){
          const b=1.127+i*1.74+j*.697+k*(j<8?3.14:1.571)
          leaf(j<8?0x3e7550:k===3?0x6c9a3c:0x4f8342,...node(j/8),.793+rand()*.457,
            1.634+rand()*1.386,b,1.184+.573*rand(),'toothed')
        }
      }
    }
  })
  // Two warm stones and a dark one at the edge by the wire support.
  for(const [x,z,r,c] of [[761,898,6,0xb38653],[758,910,4.7,0x966647],[766,908,4.1,0x504537]])
    part('crown',c,x,r*.18,z,r,r*.64,r*.663,.653,.21,.119)
}
