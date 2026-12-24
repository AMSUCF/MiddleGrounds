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
  const pale=0xc4bfba,rock=0xaaa5a0,rim=0xd1cdc5,recess=0x7e7970
  // The pale stones are set into a broad circular foot with a worn lip.
  form(s,[[-.235,0,0,0],[-.127,3.491,3.523,0],[.22,3.62,3.659,0],
    [.651,3.46,3.443,0],[.821,2.986,2.987,0],[.872,0,0,0]],rock,.022)
  for(let tier=0;tier<2;tier++){
    for(let k=0;k<9;k++){
      const a=k*2*Math.PI/9+tier*.369,d=tier?2.238:2.443
      s.oval([d*Math.sin(a),.581+tier*.644+.124*Math.sin(k*2.5),d*Math.cos(a)],
        [1.137,.772,.912],k%3===1?rock:0xb9afa8,.3*Math.sin(a*3),12)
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
    // A single folded cuff passes across the other knee. Fade its
    // two fine creases into the stone near the ankle.
    if(sign===1)for(let j=0;j<3;j++){
      const f=j*.176
      const crease:XYZ[]=[[2.058,2.793,1.37],[2.117-f,2.487,1.81+f],
        [1.673-f,2.126-f*.396,2.401+f*.427],[.849-f,1.816-f*.478,2.648],
        [-.393-f,1.882-f,2.559],[-1.036-f,2.168-f*.496,2.306]]
      cord(s,crease,t=>.043*Math.sin(t*Math.PI),recess)
      cord(s,crease.map(([a,b,c])=>[a,b+.083,c-.041]),t=>.091*Math.sin(t*Math.PI),pale)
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
    s.oval([1.165*sign,3.921,1.938],[.642,.367,.148],0x88817d,.147*sign,14)
    cord(s,[[1.923*sign,3.961,1.957],[1.661*sign,4.564,1.972],
      [1.012*sign,4.668,1.9],[.627*sign,4.383,1.864]],.116,pale)
    s.oval([.619*sign,3.927,2.199],[.729,.286,.465],pale,.146*sign,14)
    for(let j=0;j<4;j++)s.oval([sign*(.151+.181*j),3.861+.045*j,2.481],
      [.139,.122,.214],pale,.274*sign,11)
    s.oval([.679*sign,4.09,2.372],[.553,.147,.207],pale,.114*sign)
    cord(s,[[sign*.897,4.028,2.595],[sign*.573,3.984,2.629],[sign*.257,3.969,2.61]],.041,recess)
  }
  for(let j=0;j<3;j++){
    const y=j*.345
    // Dirt stays in the fold behind each raised cloth edge.
    cord(s,[[-1.115,6.615-y,.172],[-1.051,6.356-y,.72],[-.531,5.821-y,1.135],[.333,5.504-y,1.239]],.068,recess)
    cord(s,[[.962,6.887,.129],[1.213-y*.588,6.163,.651],[.723-y*.69,5.64-y*.452,1.137],
      [.171-y*.68,5.055-y,1.304],[-.902-y*.21,4.706-y,1.225],[-1.245,4.739-y,.857]],.066,recess)
    cord(s,[[-1.157,6.726-y,.179],[-1.152,6.441-y,.644],[-.567,5.957-y,1.052],[.471,5.558-y,1.171]],.128,rim)
    cord(s,[[.976,6.931,.167],[1.262-y*.588,6.261,.633],[.804-y*.69,5.686-y*.452,1.131],
      [.231-y*.68,5.169-y,1.279],[-.852-y*.21,4.831-y,1.154],[-1.245,4.833-y,.837]],.137,j===2?rim:pale)
  }
  // Recess the offering between the hands, leaving the turned rim visible.
  form(s,[[3.856,0,0,1.94],[3.929,.335,.337,1.94],[3.921,.462,.451,1.836],
    [4.147,.453,.447,1.813],[4.172,.413,.412,1.815],[4.111,.392,.378,1.798],
    [3.974,.275,.287,1.821],[3.932,0,0,1.819]],0x5e6068)
  // The eyes are shallow grooves on the far edges of the brow.
  // The long muzzle and a low lip overhang the chin below the nostrils.
  form(s,[[6.47,0,0,.091],[6.587,.946,.832,.144],[6.961,1.248,1.142,.151],
    [7.323,1.339,1.209,.192],[7.511,1.352,1.319,.217],
    [7.793,1.386,1.323,.219],[8.161,1.293,1.158,.067],
    [8.484,1.193,1.06,-.086],[8.663,.827,.873,-.124],[8.71,0,0,-.128]],pale)
  for(const sign of [-1,1]){
    s.oval([sign*.897,8.336,-.014],[.443,.438,.64],pale,.136*sign,21)
    const lid:XYZ[]=[[sign*.921,8.368,.887],[sign*1.078,8.412,.778],
      [sign*1.261,8.445,.609],[sign*1.361,8.381,.339]]
    cord(s,lid,.06,recess)
    cord(s,lid.map(([x,y,z])=>[x,y+.079,z-.071]),.084,pale)
    s.oval([sign*.315,7.897,1.473],[.071,.093,.048],0x797268,-.356*sign,14)
  }
  const smile:XYZ[]=[]
  for(let j=-14;j<=14;j++){
    const a=j/12
    smile.push([1.349*Math.sin(a),7.462+.223*(1-Math.cos(a)),.217+1.318*Math.cos(a)])
  }
  cord(s,smile,.032,0x555052,45)
  cord(s,smile.map(([x,y,z])=>[x*.986,y-.083,z-.081]),.092,pale,45)
  s.oval([0,7.219,1.297],[.701,.148,.156],pale,0,21)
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
  frame('figure',622.77,4.187,939.59,11.611,3.413,.558,.948,.729,1.412)
  // Green line runs behind the base in the photograph.
  let a:XYZ=[613.741,.153,940.7]
  for(let i=0;i<=21;i++){
    const b:XYZ=[615+i*.736,.154,943.34-.054*(i-7)**2]
    bar(0x20392d,a,b,.14)
    a=b
  }
  box(0x795e46,588,.333,837,6.19,.94,5.55)
  box(0x997f5e,588,.918,837,5.48,.474,5.039)
  frame('stone-post',588,8.941,837,25.329,1.179,.281,.548,.871,1.158)
  part('pot',0xa75239,600.28,.771,839,3.314,2.36,3.314)
  part('disc',0x453029,600.28,1.624,839,2.812,.191,2.812)
  for(let i=0;i<48;i++){
    const d=Math.sqrt(rand())*2.04,a=i*2.4
    part('herb',[0x80553b,0x9b7454,0x593d2c,0x694437][i%4],600.28+d*Math.sin(a),1.683+rand()*.26,839+d*Math.cos(a),.653,1.014,.499,a,1.414+rand()*.321)
  }
}

// The lower, unrobed frog sits under the yellow canna. Its chin tips
// back, with one foot stretched across the opposite shin.
export function lotusFrog(){
  const frog=sculpt(true)
  const sand=0xb1a180,ridge=0xcabc9a,gold=0xa28d6b,recess=0x64543e
  form(frog,[[-.167,0,0,.05],[.012,3.016,2.25,.05],[.341,3.76,2.521,.21],
    [.743,3.351,2.276,.28],[1.093,1.485,1.46,.09],[1.45,0,0,.09]],gold,.021)
  form(frog,[[.843,0,0,0],[1.129,1.367,1.146,.253],[2.424,1.608,1.494,.071],
    [4.072,1.679,1.352,-.214],[5.375,1.628,1.412,-.039],[6.637,1.538,1.747,.252],
    [7.316,1.76,1.944,.401],[7.903,1.683,1.718,.412],[8.288,1.192,1.201,.618],
    [8.603,.681,.635,.684],[8.667,0,0,.721]],sand,.013)
  for(const side of [-1,1]){
    const st=(x:number,y:number,z:number):XYZ=>[x*side,y,z]
    frog.oval(st(.935,8.137,.526),[.657,.797,.741],sand,side*.071,19)
    const lid:XYZ[]=[st(.441,8.348,1.501),st(.927,8.284,1.264),st(1.32,8.134,1.036),st(1.464,7.976,.682)]
    cord(frog,lid,.068,recess)
    cord(frog,lid.map(([x,y,z]):XYZ=>[x,y+.089,z]),.102,ridge)
    frog.oval(st(.294,7.964,2.018),[.129,.121,.208],gold,.041,14)
    frog.oval(st(.309,8.061,2.127),[.057,.074,.082],recess,0,10)
    // Continuous taper from the upper arm through the wrist.
    cord(frog,[st(1.217,5.768,-.246),st(1.955,4.073,-.244),st(2.964,2.603,.417),
      st(3.482,1.923,1.323)],t=>.646-.29*t+.064*Math.cos(11*t),gold,25,15)
    cord(frog,[st(1.223,1.098,-.87),st(3.42,1.202,-.594),st(4.014,1.01,.751),
      st(3.432,.893,1.482),st(1.328,.792,2.339),st(-.162,.74,2.49)],
      t=>.762+.229*Math.sin(6.29*t),sand,34,18)
    frog.oval(st(3.514,1.923,1.472),[.576,.388,.513],ridge,-side*.333,18)
    for(let k=-1;k<=1;k++){
      const x=3.485+.278*k
      cord(frog,[st(x,2.044,1.447),st(x-.017,1.937,1.84-.092*k),
        st(x-.036,1.674,2.04-.112*k),st(x-.097,1.446,2.041-.142*k)],t=>.159-.039*t,ridge,12,9)
    }
    const y=side>0?.366:.062
    cord(frog,[st(-2.036,.778+y,2.123),st(-.62,.97+y,2.875),st(.513,1.21+y,2.647),
      st(1.696,1.35+y,2.022)],t=>.49-.164*t,sand,26,14)
    for(let k=0;k<4;k++){
      const x=1.028+.139*k
      cord(frog,[st(x,1.11+y,2.346-.184*k),st(x+.319,1.382+y,2.356-.173*k),
        st(x+.876,1.576+y,2.191-.173*k)],t=>.166-.066*t,ridge,13,9)
    }
  }
  const smile:XYZ[]=[]
  for(let i=-13;i<=13;i++){
    const t=i/13
    smile.push([t*1.696,7.252+.311*t*t,.408+1.936*Math.sqrt(1-t*t*.967)])
  }
  cord(frog,smile,.061,recess,31,9)
  cord(frog,smile.map(([x,y,z]):XYZ=>[x,y+.151,z-.004]),.121,sand,31,10)
  return frog
}
