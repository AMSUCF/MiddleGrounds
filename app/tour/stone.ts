import {sculpt} from '../birds/shape'
import {cord} from './coat'
import type {Parts,XYZ} from './batch'

type Stone=ReturnType<typeof sculpt>
// Horizontal cross sections of the carving, from the bottom up. A more
// prominent jaw, one rounded shoulder or a fold can vary independently.
function form(s:Stone,profile:[number,number,number,number][],color:number,fold=0){
  const n=profile.length-1
  s.surface(n*5,42,(t,u,v)=>{
    const i=Math.min(n-1,Math.floor(t*n)),p=t*n-i
    const [y,w,d,z]=profile[i].map((b,j)=>{
      const a=profile[Math.max(0,i-1)][j],c=profile[i+1][j],e=profile[Math.min(n,i+2)][j]
      return b+.5*p*(c-a+p*(2*a-5*b+4*c-e+p*(3*(b-c)+e-a)))
    })
    const r=1+fold*(.61*Math.cos(12*Math.atan2(u,v)-2.93*t)+.39*Math.sin(19*Math.atan2(u,v)+t))
    return [w*u*r,y,z-d*v*r]
  },color)
}

// Front walk 0:28. The little figure rests on two courses of rounded
// stones. Its eyes rise above its head and the hands meet over its knees.
export function seated(){
  const s=sculpt(true)
  const pale=0xc6c1bc,rock=0xaaa6a2,rim=0xd7d1c8,recess=0x817c7a
  for(let tier=0;tier<2;tier++){
    for(let k=0;k<9;k++){
      const a=k*2*Math.PI/9+tier*.369,d=tier?2.238:2.443
      s.oval([d*Math.sin(a),.486+tier*.779+.132*Math.sin(k*2.5),d*Math.cos(a)],
        [1.088,.677,1.093],k%3===1?rock:0xb3b0ab,.3*Math.sin(a*3),12)
    }
    s.oval([0,.48+tier*.692,0],[2.898,.672,2.56],rock)
  }
  form(s,[[1.582,0,0,0],[1.84,1.97,1.626,.103],[2.553,2.08,1.58,.08],
    [3.103,1.717,1.372,-.018],[4.14,1.474,1.36,-.217],[5.67,1.684,1.366,-.33],
    [6.498,1.56,1.086,-.431],[6.905,.946,.902,-.297],[7.14,0,0,-.21]],pale,.028)
  for(const sign of [-1,1]){
    s.oval([sign*1.257,2.284,.779],[1.226,.869,1.674],pale,-.091*sign,21)
    // One shin overlaps the other beneath the small dark bowl.
    cord(s,[[sign*1.969,2.433,.729],[sign*1.63,2.334,1.724],[.641*sign,2.044+.202*sign,2.2],
      [-sign*.729,2.01+.251*sign,2.104]],t=>.728-.207*t,pale,24,14)
    for(let j=0;j<3;j++){
      const d=.156*j
      cord(s,[[1.92*sign,2.73,.978+d],[sign*(1.726-.159*j),2.957-d,1.762+d],
        [sign*.791,2.777-d,2.353+d],[.037,2.719-d+.085*sign,2.454+d]],.075,rim)
    }
    // Cuffs flare around the forearms. Recesses at their ends leave
    // room for a thumb and a row of little fingers on each cupped hand.
    cord(s,[[1.15*sign,6.31,-.101],[1.634*sign,5.381,.034],[1.756*sign,4.093,.485],
      [1.458*sign,3.984,1.481],[1.182*sign,3.995,1.943]],
      t=>.628+.161*Math.pow(t,4)+.052*Math.cos(t*19),pale,44,17)
    for(let j=0;j<3;j++){
      const h=4.785+j*.297
      cord(s,[[2.32*sign,h,-.152],[2.174*sign,h-.3,.673],[1.826*sign,h-.462,.9],
        [1.326*sign,h-.5,.951]],.083,rim)
    }
    s.oval([1.165*sign,3.972,1.95],[.726,.547,.185],recess,.181*sign,14)
    cord(s,[[1.923*sign,3.961,1.957],[1.661*sign,4.564,1.972],
      [1.012*sign,4.668,1.9],[.627*sign,4.383,1.864]],.116,pale)
    s.oval([.619*sign,3.849,2.202],[.699,.258,.441],pale,.146*sign,14)
    for(let j=0;j<4;j++)s.oval([sign*(.169+.194*j),3.743+.059*j,2.511],
      [.112,.184,.244],rim,.307*sign,8)
    s.oval([.732*sign,4.023,2.156],[.398,.154,.17],rim,.293*sign)
  }
  for(let j=0;j<3;j++){
    const y=j*.29
    cord(s,[[-1.157,6.726-y,.179],[-1.152,6.441-y,.644],[-.567,5.957-y,1.052],[.471,5.558-y,1.171]],.128,rim)
    cord(s,[[.976,6.931,.167],[1.262-y*.588,6.261,.633],[.804-y*.69,5.686-y*.452,1.131],
      [.231-y*.68,5.094-y,1.239],[-.852-y*.21,4.772-y,1.145],[-1.245,4.833-y,.837]],.113,j===2?rim:pale)
  }
  // Recess the offering between the hands, leaving the turned rim visible.
  form(s,[[3.856,0,0,1.94],[3.929,.335,.337,1.94],[4.282,.544,.545,1.94],
    [4.454,.547,.548,1.94],[4.489,.493,.493,1.94],[4.347,.452,.453,1.94],
    [4.153,.318,.319,1.94],[4.066,0,0,1.94]],0x413d3b)
  form(s,[[6.624,0,0,.19],[6.773,.879,.834,.245],[7.267,1.249,1.176,.244],
    [7.673,1.337,1.252,.165],[8.209,1.237,1.078,-.05],[8.541,.864,.87,-.085],[8.68,0,0,-.089]],pale)
  for(const sign of [-1,1]){
    s.oval([sign*.811,8.381,.385],[.503,.528,.557],pale,.184*sign,18)
    cord(s,[[sign*.454,8.407,.789],[sign*.72,8.348,.953],[sign*.931,8.398,.94],[sign*1.152,8.526,.737]],.036,recess)
    s.oval([sign*.263,7.947,1.36],[.076,.052,.047],recess)
  }
  cord(s,[[-1.105,7.663,.864],[-.657,7.41,1.303],[0,7.315,1.438],[.657,7.41,1.303],[1.105,7.663,.864]],.036,recess,32)
  return s
}

// Front walk 1:12. The tall figure is partly screened by serrated
// foliage. Follow the carved hair coils over the separate upper knot.
export function carving(){
  const s=sculpt(true),stone=0xb09770,edge=0xc1a37d,dark=0x856e53,crease=0x604e3c
  form(s,[[.74,0,0,0],[.924,2.188,1.897,.064],[1.537,2.508,2.07,.102],
    [2.178,2.493,2.184,.166],[3.867,2.168,1.999,.379],[4.718,1.926,1.868,.19],
    [5.785,1.609,1.346,-.122],[7.467,1.67,1.644,-.16],[8.9,1.894,1.682,-.067],
    [9.992,1.98,1.621,-.057],[10.641,1.544,1.439,-.24],[11.132,1.061,1,-.275],
    [12.424,1.034,.89,-.267],[12.787,0,0,-.208]],stone,.025)
  for(const sign of [-1,1]){
    s.oval([sign*1.266,3.824,.944],[1.185,1.216,1.972],stone,0,16)
    s.oval([sign*.874,3.563,2.33],[1.482,.738,.64],stone,sign*.16,16)
    cord(s,[[sign*1.599,9.871,.097],[sign*1.952,9.387,.113],[sign*2.068,7.916,.161],
      [sign*2.037,6.253,.424],[sign*1.774,5.662,1.131],[sign*1.322,5.317,1.954],
      [sign*.45,5.153,2.072]],t=>.606+.22*Math.cos(t*Math.PI*1.291),stone,37,16)
    s.oval([sign*.376,5.164+.13*sign,2.211],[.864,.299,.506],edge,.082*sign)
    for(let j=0;j<4;j++)s.oval([sign*(.824+j*.151),4.924+.095*sign,2.37-j*.097],[.168,.398,.172],edge,-sign*.273,9)
    for(let j=0;j<4;j++){
      const d=j*.186
      cord(s,[[sign*(1.03+d),10.721-d,-.836],[sign*(1.369+d),10.536-d,.073],
        [sign*(1.453+d*.68),10.079-d,.812],[sign*(1.288+d*.51),9.118-d,1.429],
        [sign*(.674+d*.575),8.467-d,1.62],[sign*.32,6.03,1.294]],.103,edge)
    }
  }
  form(s,[[10.947,0,0,.725],[11.061,.742,.896,.65],[11.709,1.254,1.224,.494],
    [12.634,1.501,1.529,.254],[13.576,1.524,1.544,.072],[14.411,1.349,1.29,0],[14.543,0,0,0]],edge)
  for(const sign of [-1,1]){
    s.oval([sign*1.43,12.426,.09],[.41,1.238,.529],stone,.053*sign,18)
    s.oval([sign*1.609,12.633,.458],[.16,.674,.137],dark,.064*sign)
    cord(s,[[.085*sign,12.973,1.772],[.396*sign,13.143,1.705],
      [.814*sign,13.151,1.521],[1.189*sign,12.951,1.179]],.095,stone)
    cord(s,[[.183*sign,12.645,1.769],[.549*sign,12.521,1.689],
      [.798*sign,12.542,1.541],[1.082*sign,12.681,1.346]],.053,crease)
    s.oval([sign*.201,11.897,1.846],[.213,.157,.179],stone)
  }
  cord(s,[[0,13.019,1.635],[0,12.714,1.79],[0,12.192,1.881],[0,11.984,1.944]],t=>.121+.129*t,stone)
  s.oval([0,11.96,1.989],[.222,.169,.198],edge)
  for(const i of [-1,1])s.oval([0,11.596+.077*i,1.841],[.451,.101,.123],i===1?stone:edge)
  cord(s,[[-.454,11.68,1.731],[0,11.589,1.974],[.454,11.68,1.731]],.026,crease)
  s.oval([0,14.204,-.119],[1.779,1.343,1.837],dark,0,24)
  s.oval([0,15.858,-.096],[1.124,1.133,1.13],dark,0,18)
  for(const [i,[y,radius,n]] of [[13.611,1.649,20],[14.096,1.769,21],[14.618,1.704,20],
    [15.04,1.388,17],[15.397,.98,13],[15.778,1.112,14],[16.238,1.028,14],
    [16.621,.803,10],[16.918,.516,7],[17.064,.232,4]].entries()){
    for(let j=0;j<n;j++){
      const a=2*Math.PI*(j+i*.46)/n,x=Math.sin(a),z=Math.cos(a),r=i<5?.337:.285
      const h=y-(i<5?.349*(1-z):0)
      s.oval([x*radius,h,z*radius-.104],[r,r,r],stone,0,6)
      if(z<-.15)continue
      const coil:XYZ[]=[]
      for(let k=0;k<=13;k++){
        const t=k/13,b=8.932*t,rho=r*(.126+.736*t),d=radius+Math.sqrt(r*r-rho*rho),u=rho*Math.sin(b)
        coil.push([x*d+z*u,h+rho*Math.cos(b),z*d-x*u-.104])
      }
      cord(s,coil,.042,edge,14,5)
    }
  }
  s.oval([0,17.281,-.102],[.234,.446,.245],stone)
  return s
}

export function stoneBases({box,bar,part,frame,rand}:Parts){
  frame('figure',623,4.321,940,15.62,-.384,.931,.733)
  // Green line runs behind the base in the photograph.
  let a:XYZ=[613.741,.153,939.3]
  for(let i=0;i<=21;i++){
    const b:XYZ=[615+i*.736,.154,936.66+.054*(i-7)**2]
    bar(0x20392d,a,b,.14)
    a=b
  }
  box(0x795e46,678,.333,854,6.19,.94,5.55)
  box(0x997f5e,678,.918,854,5.48,.474,5.039)
  frame('stone-post',678,9.074,854,31.87,-.081,.246,.612)
  part('pot',0xa75239,682.379,1.476,860,2.857,2.992,2.857)
  part('disc',0x453029,682.379,2.127,860,2.31,.191,2.31)
  for(let i=0;i<48;i++){
    const d=Math.sqrt(rand())*2.04,a=i*2.4
    part('herb',[0x80553b,0x9b7454,0x593d2c,0x694437][i%4],682.379+d*Math.sin(a),2.189+rand()*.26,860+d*Math.cos(a),.653,1.014,.499,a,1.414+rand()*.321)
  }
}
