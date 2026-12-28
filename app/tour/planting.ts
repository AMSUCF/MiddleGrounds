import {front} from '../model'
import {grade,bedShapes,plantable,clearPath} from './grounds'
import {raisedBed,sprays} from './copper'
import type {Parts,XYZ} from './batch'
import {ribRadius,wireGrid,stemRadius,waist,brace,topRadius,topRing,type Bed,type Footprint} from './bed-layout'

const greens=[0x557b32,0x729443,0x8eac46,0x3e672e]
const wire=0x302f2e,tau=Math.PI*2

export function planting(p:Parts){
  // The plants, irrigation and grid grow in the bed's axes. The rims
  // stay level on the gentle fall toward the public sidewalk.
  for(const [i,shape] of bedShapes.entries()){
    const {x,z,turn,kind,height}=shape.bed
    p.seeded(4117+i*379,()=>p.level(grade(x,z),()=>p.local(x,z,turn,()=>{
      raisedBed(p,shape)
      if(kind==='wire'||kind==='tomato')panel(p,shape.bed)
      if(kind==='herb'||kind==='pepper'){
        p.local(0,0,0,()=>sprays(p,kind),0,0,height-8.62)
      }
      if(z>1000)dripLines(p,shape.bed)
      if(kind==='pepper')peppers(p,height)
      if(kind==='herb'||kind==='row'||kind==='shoot'||kind==='bean')rows(p,shape)
      if(kind==='shoot')trailingHerb(p,shape)
      if(kind==='vine'||kind==='canopy'||kind==='bean')climbers(p,shape)
    })))
  }
  p.seeded(231221,()=>wireMargin(p))
  // Sight across the near rim to both grids, then into the elbow of
  // the pale bed looking along its long arm toward the side walk.
  p.frame('metal',318,9.64,1121,47.3,.151,.311,.325,1.125,1.069)
  p.frame('white-bed',366.48,5.98,872.13,28.66,-1.039,.79,.344,1.025)
  for(const [i,[x,z]] of front.umbrellas.entries()){
    p.seeded(353830+i,()=>p.local(x,z,0,()=>umbrella(p,i)))
  }
}

// Two flat welded grids. In the December walk the end stakes of
// the nearly bare bed stop well short of the topmost squares.
function panel(p:Parts,b:Bed){
  const {bar,box}=p,h=b.height-.34,{middle,half,v,height}=wireGrid(b)
  const bare=b.kind==='wire'
  const zinc=bare?0x999899:0x70716c
  for(const i of [-1,0,1]){
    const u=middle+i*half,y=h+height+(bare&&i?-4.47:.38)
    bar(0x252729,[u,h-.18,v],[u,y,v],.191)
    box(0x333638,u,y-.109,v,.431,.235,.441)
    for(let k=0;k<3;k++){
      const level=h+1.14+k*(y-h-1.84)/2
      bar(k===1&&i===1?0x387776:0x777774,[u-.241,level-.08,v+.247],[u+.241,level+.094,v-.241],.055)
    }
  }
  const a=middle-half-(bare?.849:.261),d=2*half+(bare?1.698:.51)
  for(let i=0;i<=8;i++){
    const u=a+i*d/8
    bar(zinc,[u,h+.08,v-.124],[u,h+height+.186,v-.124],.069)
  }
  for(const j of [0,.17,.34,.51,.66,.788,.903,1]){
    const y=h+.47+(height-.47)*j
    bar(zinc,[a-.053,y,v-.15],[a+d+.08,y,v-.15],.066)
  }
  if(bare){
    const u=middle-4.21
    bar(0x9b7a53,[u,h,v+1.74],[u-.5,h+2.5,v+1.53],.041)
    box(0xef632d,u-.934,h+1.39,v+1.73,1.267,1.93,.062,.19,-.21,.296)
  }
}

// In the December walk the fine, spent stems behind the right-hand
// grid are substantially taller than the panel. Follow the *outside*
// of the rotated bed, leaving the opening up to the towers clear.
function wireMargin({leaf,part,bar,rand}:Parts){
  const shape=bedShapes.find(s=>s.bed.kind==='wire')!
  const straw=[0x946847,0xb99873,0xb8864b,0x988460,0xd1b275]
  const stems=[0x47382b,0x7e6946,0x714e3b,0x7c823d,0x735839]
  for(let i=0;i<174;i++){
    const along=-19+rand()*37
    const [x,z]=shape.world(along,-shape.bed.width/2-2.8-rand()*10.6)
    if(!plantable(x,z)||clearPath(x,z))continue
    const a=i*2.399,dx=Math.sin(a),dz=Math.cos(a)
    const height=13+rand()*16+(i%9===0?8:0)
    const r=2.77+rand()*5.8
    const tip=(t:number):XYZ=>[x+dx*t*r+.67*Math.sin(a+t*6),t*height,z+dz*t*r+.37*Math.cos(t*7+a)]
    let last:XYZ=[x,0,z]
    for(let k=1;k<=7;k++){
      const t=k/7,b=a+k*2.398,crown=tip(t)
      bar(stems[i%5],last,crown,.105-.072*t,true)
      if(k<5&&i%3===0){
        for(let n=0;n<4;n++)part('grass',straw[(k+n)%5],...last,
          .126+rand()*.093,2.971+rand()*4.827,1.78+rand()*2.36,b+n*1.57,-.45+rand()*.84)
      }
      if(k>2){
        const end:XYZ=[crown[0]+2.6*Math.sin(b),crown[1]+rand()*3.6,crown[2]+2.6*Math.cos(b)]
        bar(stems[(i+1)%5],crown,end,.046,true)
        if(i%4===1||k<=4)for(let s=0;s<3;s++)
          leaf(greens[(i+k+s)%4],...end,.47+.52*rand(),1.37+rand()*1.42,b+2.095*s,.75+rand()*1.02,'toothed')
        if(k>5){
          const seed=[0x3a2c24,0x543728,0x775e3e][i%3]
          for(let l=0;l<3;l++){
            const q:XYZ=[end[0]+.763*Math.sin(a+l*2.094),end[1]+.729+rand(),end[2]+.632*Math.cos(a+l*2.094)]
            bar(stems[i%5],end,q,.029,true)
            part('petal',seed,...q,.148,.232,.139,b,rand()*.574)
          }
        }
      }
      last=crown
    }
  }
}

// Loops of half-buried black tubing, including the turns at the ends
// and the small pegs visible against the dark soil in the December walk.
function dripLines({bar,box,rand}:Parts,{length,width,height}:Bed){
  const r=width*.277,w=length/2-r-1.52
  const path=(i:number):XYZ=>{
    const a=i*tau/36
    return [r*Math.cos(a)+(i>9&&i<=27?-w:w),height-.206+.038*Math.sin(7*a),r*Math.sin(a)]
  }
  for(let k=0;k<36;k++)bar(0x2c2928,path(k),path(k+1),.111)
  for(const s of [-1,1])for(const u of [-6,5])box(0x1e1c19,u,height-.237,s*r,.179,.4,.923,rand()*.22)
  bar(0x35302b,[-w-r,height-.242,0],[-w-r,height+.64,.26],.124)
}

function peppers({part,leaf,bar,rand}:Parts,h:number){
  for(let i=0;i<9;i++){
    const x=-13+(i%5)*6.56,z=(i<5?-3.4:3.4)
    const tall=6.77+rand()*5.94
    bar(0x527030,[x,h-.51,z],[x+.73,h+tall,z],.151,true)
    for(let j=0;j<11;j++){
      const a=j*2.4+i,y=h+tall*(j+1)/11
      const tip:XYZ=[x+Math.sin(a)*3.31,y+.94,z+Math.cos(a)*3.31]
      bar(0x56702c,[x+j/12,y,z],tip,.088,true)
      for(let k=-1;k<=1;k++)leaf(greens[j%4],...tip,1.151,2.96,a+k,1.16+rand()*.93,'wax')
      if(j!==4&&j!==8)continue
      part('pepper',(i+j)%3?0x618332:0xbc231b,tip[0],y+.49,tip[2],.611,1.194,.641,rand()*tau,Math.PI-.175)
    }
  }
}

function rows(p:Parts,shape:Footprint){
  const {part,rand,bar,leaf}=p
  const {height:h,length:l,width:d,kind,id}=shape.bed
  const fine=kind==='shoot',feathery=kind==='herb'
  // The long row near the lawn has a deep layer of straw. In the
  // spring photo, young blades stand in two rows. The December walk
  // shows vines draped over this rim and across the lawn end.
  if(kind==='row'||kind==='bean'){
    for(let i=0;i<(id==='fence'?433:237);i++){
      const u=(rand()-.5)*(l-4),v=(rand()-.5)*(d-3.2)
      if(shape.distance(...shape.world(u,v))> -2.29)continue
      const a=rand()*tau,r=.5+rand()*1.88,x=r*Math.sin(a),z=r*Math.cos(a)
      bar([0xad724e,0xa97a4c,0xd29a68,0x885536][i%4],[u-x,h-.264,v-z],[u+x,h-.179+rand()*.167,v+z],.042)
    }
  }
  if(id==='fence'){
    for(let i=0;i<3;i++)for(const side of [-1,1]){
      const x=-14.8+i*4.6+1.046*side,z=2.96*side+rand()-.5,high=8.64+rand()*5.57
      bar(0x829047,[x,h-.418,z],[x+.659,h+high*.819,z-.556],.246,true)
      for(let j=0;j<11;j++){
        const a=i*3.56+.812*side+3.016*j+rand()*.66
        const t=(j+1)/11,len=6.4+rand()*3.4
        part('grass',[0x698c42,0x8da047,0x598245,0x75984a,0x497444][j%5],
          x+t*.602,h-.27+high*.737*t,z-.463*t,1.19+rand()*.51,len*(.62+.43*t),len*(1.18-.657*t),a,.71-.943*t)
      }
    }
    return
  }
  const blueGreen=[0x4a7858,0x58895c,0x648a65,0x528366]
  for(let x=-l/2+3.3;x<l/2-2;x+=3.6)for(let z=-d/2+3.5;z<d/2-2;z+=3.63){
    if(shape.distance(...shape.world(x,z))> -1.48)continue
    // In the other row the shoots occupy only the streetward half.
    // Across the aisle they run down one arm of the elbow, with
    // smaller, widely separated seedlings around the far bend.
    const y=h-.39,green=(feathery?greens:blueGreen)[Math.floor(rand()*4)]
    if((kind==='row'&&x<-1.61)||(fine&&x>-6&&Math.abs(z+12.5)<2)){
      if(rand()<.72)continue
      for(let n=0;n<6;n++)leaf(greens[n%4],x,y+.1,z,.462,.702+rand()*.729,2.4*n,1.146,'herb')
      continue
    }
    for(let k=0;k<(fine?4:feathery?17:9);k++){
      const a=k*2.4+rand(),r=rand()*.7,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
      const high=(fine?3.613:feathery?6.32:9.32)*(.29+rand()*.718)
      if(feathery)part('grass',green,u,y,v,.221,high,.434*high,a,rand()*.871-.42)
      else{
        const lean=.113+rand()**2*.613
        const bent=rand()<.18
        const point=(t:number):XYZ=>[u+Math.cos(a)*high*t*t*lean,
          y+high*t*(1-(bent?.56:.128)*t*t),v+Math.sin(a)*high*t*t*lean]
        for(let j=0;j<3;j++)bar(green,point(j/3),point((j+1)/3),(fine?.093:.121)-.029*j,true)
      }
    }
  }
}

// The short-leaved mound spills over the outside corner beside the
// black sprinkler. Sparse shoots remain visible along the rest of the arm.
function trailingHerb({bar,leaf,rand}:Parts,{bed}:Footprint){
  const x=5.9-bed.length/2,z=5.9-bed.width/2
  const sage=[0x65764a,0x768452,0x778a55,0x8a995e,0x536743]
  for(let i=0;i<113;i++){
    const a=i*2.39996,d=Math.sqrt(rand()),r=2.81+d*4.33
    const u=x-2.27+r*Math.sin(a),v=z-2.93+r*Math.cos(a)
    const h=bed.height+4.19-3.05*d*d-(v<z-6.4?2.86*d:0)
    let tip:XYZ=[x,bed.height-.19,z]
    for(let k=1;k<=6;k++){
      const t=k/6
      const q:XYZ=[x+t*(u-x),bed.height+.22+t*(h-bed.height)+2.25*Math.sin(t*3.12),z+t*(v-z)]
      bar(0x697741,tip,q,.048,true)
      for(let j=0;j<4;j++)leaf(sage[(i+k+j)%5],...q,.172+rand()*.179,.439+rand()*.396,a+k+j*1.56,.75+rand()*.93,'herb')
      tip=q
    }
  }
}

function climbers(p:Parts,shape:Footprint){
  const {leaf,bar,rand}=p
  const {height:h,length:l,width:d,kind}=shape.bed
  const beans=kind==='bean'
  for(let j=0;j<164;j++){
    const x=(rand()-.5)*l,z=(rand()-.5)*d
    if(shape.distance(...shape.world(x,z))> -1.44)continue
    const a=j*2.399,dx=Math.cos(a),dz=Math.sin(a)
    if(beans&&x>6.7)continue // the detailed pods occupy the last pocket
    const high=beans?4.77+8.93*rand():kind==='vine'?5.324+rand()**2*12.34:1.207+rand()*3.43
    let last:XYZ=[x,h-.48,z]
    for(let k=1;k<8;k++){
      const t=k/7,b=a+.697*k+rand()*.511
      const pos:XYZ=[x+t*dx*2.871+.471*Math.sin(b),h-.33+high*t,z+t*dz*2.773+.544*Math.cos(b)]
      bar(0x6a6d35,last,pos,.082-.043*t,true)
      if(beans){
        const green=[0x537629,0x61932d,0x7b9b2f,0x6b8a21,0x89ac38]
        const end:XYZ=[pos[0]+2.23*Math.sin(b),pos[1]+.94,pos[2]+2.23*Math.cos(b)]
        bar(0x78a030,pos,end,.071,true)
        for(const side of [-1,0,1])leaf(green[(j+k+side+1)%5],...end,
          1.37+rand()*.5,(side?2.13:2.93)+rand(),b+side*1.319,.921+rand()*.865,'heartleaf')
      }else for(let s=0;s<2;s++)
        leaf([0x36552c,0x456632,0x708536,0x30533d][(k+j+s)%4],...pos,.74+rand()*.421,1.281+rand()*1.936,
          b+3.14*s,.848+rand()*.96,'herb')
      last=pos
    }
  }
}

// Green growth around the feet of the middle frame and a few loose
// brown runners where the new tips have yet to reach the top ring.
function crownRunners({leaf,bar,part,rand}:Parts){
  const vine=[0x446a2c,0x54792e,0x78983f,0x73984c,0x39592a]
  for(let i=0;i<72;i++){
    let node:XYZ=[0,0,0]
    const a=i*2.4,d=3.22+rand()*6.13,h=5.54+rand()*7.33
    for(let k=1;k<=6;k++){
      const t=k/6,r=d*(1-(1-t)**3)
      const tip:XYZ=[Math.sin(a)*r+.38*Math.sin(k),h*t+.91*Math.sin(4.84*t),Math.cos(a)*r+.36*Math.cos(k)]
      bar(0x5d7033,node,tip,.065,true)
      for(let j=0;j<3;j++)leaf(vine[(j+k+i)%5],...tip,.85+rand()*.64,1.83+rand()*1.38,
        a+k*.631+j*2.091,1.443+(k<=3?.657:.221)+rand()*.41,'heartleaf')
      node=tip
    }
  }
  for(let i=0;i<28;i++){
    const a=i*2.4,spin=(rand()-.5)*2.26,rise=14+rand()*(topRing-16)
    let node:XYZ=[stemRadius*Math.cos(a),2,stemRadius*Math.sin(a)]
    for(let j=1;j<=15;j++){
      const t=j/15,b=a+spin*t,y=2+t*rise
      const r=ribRadius(y)+.949*Math.sin(t*8+i)+.436
      const tip:XYZ=[r*Math.cos(b),y,r*Math.sin(b)]
      bar(i%3?0x5e4a32:0x76722f,node,tip,.093-.052*t,true)
      if(i%3===0||j<7)leaf(vine[j%5],...tip,.787,1.266+rand(),b+j*2.4,1.641+rand()*.573,'heartleaf')
      if(j>11&&j%2===0){
        const u:XYZ=[tip[0]+Math.sin(b)*2.119,y-1.527,tip[2]+2.98*Math.cos(b)]
        bar(0x61432b,tip,u,.049,true)
        if(i%4===1)leaf(0x7e823d,...u,.77,1.733,a,2.391,'lance')
      }
      node=tip
    }
  }
  for(const a of [1.287,1.617,2.91,5.488]){
    part('lichen',0xa09f89,topRadius*Math.cos(a),topRing,topRadius*Math.sin(a),3.67,7.94+rand()*5.71,2.217,a,.041)
  }
}

// Six woody stems twist up the uprights of the mature frame, then
// fan out along its ribs. They meet the hanging shoots below the rim.
function climbingStems({bar,leaf,rand}:Parts){
  const vine=[0x25492c,0x345b30,0x436937,0x508034,0x507333]
  for(let j=0;j<6;j++){
    const a=j*tau/6,phase=rand()*tau
    for(let i=-2;i<=2;i++){
      const theta=a+.228*i,side=2.4*rand()+.5
      const pos=(t:number):XYZ=>{
        const y=topRing*t*(2-t),r=ribRadius(y)
        const angle=a+(theta-a)*t+.148*Math.sin(t*21+phase+i)+.36*(1-t)**3
        const reach=r+side*Math.sin(t*3.42)+.563*Math.cos(t*31+i)
        return [reach*Math.cos(angle),y,reach*Math.sin(angle)]
      }
      let base=pos(0)
      for(let k=1;k<=29;k++){
        const t=k/29,tip=pos(t)
        bar(i?0x62522e:0x503925,base,tip,(i?.143:.28)*(1-.677*t),true)
        if(k>2&&i!==0){
          const b=theta+k*2.39
          const end:XYZ=[tip[0]+1.28*Math.cos(b),tip[1]+.66*Math.sin(k+phase),tip[2]+1.28*Math.sin(b)]
          bar(0x536131,tip,end,.061,true)
          for(let n=-1;n<=1;n++)leaf(vine[(j+k+n)%5],...end,1.37+rand()*.888,1.83+rand()*1.343,
            b+n*1.963,1.493+rand()*.89,'heartleaf')
        }
        base=tip
      }
    }
  }
}

// Three separate flared steel frames. On the door side two red trays
// hang below the upper ring. The third support is deep inside the vine.
function umbrella(p:Parts,index:number){
  const {bar,beam,box}=p
  for(let i=0;i<6;i++){
    const a=i*tau/6
    const point=(r:number,y:number):XYZ=>[r*Math.cos(a),y,r*Math.sin(a)]
    const node=(t:number):XYZ=>{
      const y=waist+(topRing-waist)*(2-t)*t
      return point(ribRadius(y),y)
    }
    beam(wire,point(stemRadius,0),node(0),.45,.322)
    for(let j=0;j<18;j++)beam(wire,node(j/18),node((j+1)/18),.454,.283)
    for(const h of [waist,brace,topRing]){
      const r=ribRadius(h)
      bar(0x99978c,point(r+.171,h),point(r+.34,h),.126)
    }
    if(index){
      let last=node(0)
      for(let j=1;j<=24;j++){
        const q=node(j/24),tip:XYZ=[q[0]+.51*Math.sin(j),q[1]-.47,q[2]+.428*Math.cos(j)]
        bar(0x674731,last,tip,.079,true)
        if(index===2||j%7===1)p.leaf(greens[j%4],...tip,1.24,1.93,j*2.4,1.14,'heartleaf')
        last=tip
      }
    }
  }
  for(const y of [6.6,waist,brace,topRing]){
    const r=ribRadius(y)
    const pos=(j:number):XYZ=>[r*Math.cos(j*tau/72),y,r*Math.sin(j*tau/72)]
    for(let j=0;j<72;j++)beam(wire,pos(j),pos(j+1),.242,y===topRing?.568:.466)
  }
  if(index===2)climbingStems(p)
  if(index===1)crownRunners(p)
  if(index!==0)return
  p.frame('hoop',0,20.36,0,51.12,2.493,-.093,.758,.931,1.159)
  for(const a of [.394,1.451]){
    const x=topRadius*Math.cos(a),z=topRadius*Math.sin(a)
    for(const s of [-1,1])bar(wire,[x,topRing,z],[x+2.417*s,topRing-4.09,z],.043)
    box(0x994849,x,topRing-4.61,z,5.39,1.121,3.76)
    box(0x50372b,x,topRing-4.021,z,4.96,.146,3.281)
  }
}
