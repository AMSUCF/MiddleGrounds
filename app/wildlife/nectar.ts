import type {Sculpt} from '../birds/shape'

type P=[number,number,number]
const {sin,cos,PI,sqrt,abs}=Math,tau=PI*2

export function blend(a:number,b:number,t:number){
  t=Math.max(0,Math.min(1,t))
  const c=(j:number)=>Math.round(((a>>j)&255)*(1-t)+((b>>j)&255)*t)
  return (c(16)<<16)|(c(8)<<8)|c(0)
}

// A thin, folded blade. The midrib and its secondary veins rise from the
// same curved surface, so they stay attached in the underside view.
export function blade(s:Sculpt,[x,y,z]:P,a:number,length:number,width:number,lift:number,fine:boolean,base=0x2d5c25,toothed=false){
  const dx=cos(a),dz=sin(a)
  const point=(t:number,v:number,d:number):P=>{
    const edge=toothed&&t>.17?1+.069*((t*16)%1)*v*v:1
    const w=width*sin(t*PI)**.821*v*(1.24-.5*t)*edge
    const h=y+t*lift+length*(.149*sin(PI*t)+.062*v*v*sin(t*PI))+.031*cos(42*t)*v*v
    return [x+dx*t*length-dz*w,h+d,z+dz*t*length+dx*w]
  }
  s.surface(toothed?(fine?96:48):fine?34:15,fine?26:12,(t,u,v)=>point(t,v,.022*u),
    (t,u,v)=>blend(base,u<0?0x87a960:0x6c982e,.33+.23*v+.067*cos(t*22-v*v*4)+.094*sin(t*41)))
  let prev=point(0,0,.022)
  for(let i=1;i<=12;i++){
    const t=i/12,p=point(t,0,.023)
    s.taper(prev,p,.022-.014*t,.02-.014*t,0x94a94f);prev=p
    if(fine&&i%2===0&&i<=9)for(const side of [-1,1]){
      const b=point(t+.095,.462*side,.019),c=point(t+.22,.84*side,.018)
      s.taper(p,b,.008,.005,0x75943a);s.taper(b,c,.006,.002,0x75943a)
    }
  }
}

// The November fritillary shows the projecting stamens and a round green
// fruit. In the July swallowtail view more leaves curl around the flower.
export function goldCup(s:Sculpt,fine:boolean,tiger=false){
  const center=.368
  s.oval([center,-.263,0],[.503,.264,.488],0xdb9507,0,15)
  for(let i=0;i<5;i++){
    const a=i*tau/5+(tiger?.573:.221),x=cos(a),z=sin(a),size=1.927+.119*cos(11*i)
    s.surface(fine?37:17,fine?52:23,(t,u,v)=>{
      const w=1.037*sin(t*PI)**.487*(.531+.889*t)*v
      const d=.19+size*t-.098*t**6*(.34+cos(14*v))+.014*sin(v*46)*t**4
      const rise=-.241+.161*t+.242*t*t+.219*w*w+.041*sin(12*v+1.5*t)*t+.055*u+.061*i*.267+(tiger?.274*x*t*t:0)
      return [center+x*d-z*w,rise,z*d+x*w]
    },(t,u,v)=>blend(0xca7403,blend(0xffc114,0xffef74,.35+.154*sin(v*22+t*2)+.131*cos(v*46)+.166*v*v),
      .416+t*.865+.119*u))
    const stamen:P=[center+.586*x,.608+.25*z,.586*z]
    const bend:P=[center+.288*x,.343+.031*x,.288*z]
    s.taper([center,-.213,0],bend,.029,.023,0xf7a707)
    s.taper(bend,stamen,.023,.016,0xfcc417)
    s.oval(stamen,[.057,.131,.048],0xe89306,-.707*x,10)
    s.oval([stamen[0]+.029*x,stamen[1]+.049,stamen[2]],[.049,.097,.038],0xffdb45,-.96*x,9)
    s.feather([center,-.951,0],[center+.968*x,-.257,.968*z],.193,.155,i%2?0x629136:0x305930,0,-.091)
  }
  for(let i=0;i<3;i++){
    const a=i*tau/3
    const p:P=[center+.24*cos(a),.793+.152*cos(a),.232*sin(a)]
    s.taper([center,-.141,0],p,.018,.012,0xefad03)
    s.oval(p,[.041,.077,.037],0xffdd42,.15,9)
  }
  s.oval([center,-.619,0],[.32,.528,.328],0x357038,0,22)
  s.taper([1.278,-3.231,-.474],[center,-.639,0],.116,.08,0x2d6026)
  if(tiger){
    blade(s,[.602,-1.32,-.126],1.63,2.63,.848,1.06,fine,0x396617,true)
    blade(s,[.688,-1.55,-.166],4.68,2.81,.916,1.24,fine,0x254820,true)
    blade(s,[1.07,-2.64,-.367],3.72,3.54,1.09,.969,fine,0x245320,true)
  }else{
    s.taper([.645,-1.461,-.21],[-.021,-1.96,-.075],.051,.038,0x3a621a)
    s.oval([-.103,-2.039,-.104],[.338,.304,.29],(_,u,v)=>blend(0x183d16,0x54883b,.52+u*.34+v*.15),.193,22)
  }
  blade(s,[.791,-1.832,-.22],.568,3.363,1.138,tiger?.86:.182,fine,0x123a25,true)
  blade(s,[.742,-1.704,-.199],2.814,3.126,1.027,.968,fine,0x244932,true)
}

export function zinnia(s:Sculpt,code:string,fine:boolean,frame?:string){
  const flame=code==='monarch',peacock=code==='peacock',magenta=code==='gulf'
  const spent=frame==='gulf-silver'
  const r=flame?2.09:magenta?2.54:3.03
  const red=frame==='monarch-pink'
  const petals=red?[0x8f0013,0xd70a25,0xf64349]:
    flame?[0xab0614,0xe71c03,0xff511f]:magenta?[0x69013a,0xaf0261,0xee1482]:[0x590231,0xb00b61,0xeb3996]
  const layers=spent?1:flame?2:3,count=peacock?14:13
  for(let j=0;j<layers;j++)for(let i=0;i<count;i++){
    const a=i*tau/count+j*2.35+.067*sin(i*4.23+j*6.734),x=cos(a),z=sin(a),noise=sin(i*8.13+j*4.43)
    const length=r*(1-j*.157+.088*noise)
    s.surface(fine?32:14,fine?40:14,(t,u,v)=>{
      const fold=sin(t*PI)**.48
      const grain=.86*v+.071*sin(3*t+noise)
      const w=r*(spent?.105:peacock?.224:.202)*(.692+.704*t)*sin(t*PI)**(peacock?.337:.401)
      const dist=.361+length*(spent?.32:1)*t+(peacock?.038:.067)*t**9*(sin(grain*11+noise)+.31*cos(grain*27))
      const ribs=.052*cos(13*grain)+.014*cos(31*grain+t*3)+.007*sin(62*grain)
      const wave=(.072+.074*noise)*sin(i*43.14+v*5+t*3.2)
      const curve=spent?-1.11:flame?.284+.36*z+.31*noise:.038+.283*j+.192*noise
      const h=-.432+.104*j+.022*u*fold+(.176*v*v+ribs+wave)*fold
        -.178*sin(t*PI)+t*t*curve+v*t*.16*noise
      return [x*dist-z*v*w,h,z*dist+x*v*w]
    },(t,u,v)=>{
      if(spent)return blend(0x4c251a,0x9e6936,t*.91+v*.098)
      const glow=.259+.167*cos(v*17+.29*t)+.107*sin(v*39-t*2)+.171*noise+.18*t**6+.087*sin(v*75+t*21)
      return blend(petals[0],blend(petals[1],petals[2],glow+.19*abs(v)),(.04+t*1.239)*(.85+.103*u))
    })
  }
  const rr=spent?1.175:r*(flame?.504:peacock?.411:.355)
  s.oval([0,-.244,0],[rr,.279,rr],spent?0x3c1d22:flame?0x991c13:peacock?0x571326:0x6b1525,0,24)
  const florets=fine?262:103
  for(let i=0;i<florets;i++){
    const a=i*2.39996,d=sqrt(i/florets),x=rr*d*cos(a),z=rr*d*sin(a)
    const y=.079-.194*d*d+.067*sin(29*i)+(spent?.086:0)
    s.taper([x,-.241,z],[x,y,z],.071,.052,spent?(i%4===0?0x663232:0x371c20):i%4?flame?0xa8321b:peacock?0x721432:0x8f2543:0x592123)
    if(flame&&fine){
      const c=i%2?0xba3024:0x8c1722
      for(let k=0;k<3;k++){
        const b=a+k*tau/3
        const end:P=[x+.068*cos(b),y+.092+.024*sin(i*3.55),z+.068*sin(b)]
        s.taper([x,y-.042,z],end,.022,.011,c)
        if(z<-.09&&i%3===1)s.oval(end,[.014,.027,.019],0xe18b38,.043,4)
      }
    }
    if(spent){
      s.oval([x,y,z],[.057,.069,.064],i%4?0x36232a:0xad846c,0,5)
    }else if(d>(peacock?.659:.673)&&(peacock?i%4===0:i%3!==1)&&(!flame||z>-.24))for(let j=0;j<5;j++){
      const b=tau*j/5+.457*i
      const h=y+(peacock?.263+.059*sin(2.57*i):.169)+.092*cos(a*3)
      const span=peacock?1.587:1
      const lobe=(r:number,y:number):P=>[x+r*span*cos(b),y,z+r*span*sin(b)]
      const inner=lobe(.069,h),fold=lobe(.109,h+.026)
      s.taper([x,y,z],inner,.038*span,.029*span,0xf8a114)
      s.taper(inner,fold,.029*span,.011*span,j%2?0xffdb34:0xffbb11)
      if(fine)s.taper(fold,lobe(.169,h-.026),.013*span,.004*span,0xe58412)
    }
  }
  s.oval([0,-.57,0],[rr*.89,.333,rr*.89],0x536d29)
  for(let i=0;i<13;i++){
    const a=i*2.4
    s.feather([0,-.82,0],[rr*cos(a),-.353,rr*sin(a)],.157,.092,i%2?0x788e31:0x426326,0,-.114)
  }
  if(!spent)for(const a of [1.963,5.194])blade(s,[0,-3.112,0],a,4.218,.928,1.445,fine)
  if(flame&&!red)amberBeetle(s,fine)
}

// The second view of the monarch shows a small amber beetle in the
// red florets. Its head faces the same way as the butterfly's head.
function amberBeetle(s:Sculpt,fine:boolean){
  const dark=0x5c351c,ochre=0xc6751a
  const at=(x:number,y:number,z:number):P=>[x-.094,y+.137+.043*x,z-.674-.086*x]
  s.oval(at(.061,-.014,0),[.367,.106,.161],dark,.029,13)
  s.oval(at(.384,.026,0),[.104,.085,.119],0x8f4a0f,.06,12)
  s.oval(at(.284,.036,0),[.123,.126,.176],(t,u)=>blend(0xb85b0d,0xffb24d,.289+.48*u+.128*sin(8*t)),.025,19)
  for(const side of [-1,1]){
    // Domed elytra with a recessed suture and thin lengthwise ribs.
    s.surface(fine?34:13,fine?40:14,(t,u,v)=>{
      const envelope=sin(t*PI)**.359
      const width=envelope*(.225-.027*t)
      const z=width*(1+v)*.51
      const rise=sqrt(Math.max(0,1-(z/.215)**2))
      const h=.086+.068*rise+.037*u+.005*cos(167*z)-.028*abs(v)**12
      return at(-.446+.694*t,h*envelope-.007,side*z)
    },(t,u,v)=>{
      const rib=.094*sin(v*16.17)+.028*sin(t*37)
      const amber=blend(0x904409,0xfda829,.487+.46*u-.342*abs(v)**5+rib)
      return blend(amber,0xffebbe,.733*Math.max(0,u)**9*(.441+.53*sin(t*PI)))
    })
    s.oval(at(.414,.062,.094*side),[.036,.034,.038],0x331b0f,0,8)
    for(let j=0;j<3;j++){
      const x=.263-.207*j
      const knee=at(x-.034,.014,.213*side)
      const ankle=at(x+.116*(1-j),-.076,.272*side)
      s.taper(at(x,-.072,.06*side),knee,.022,.016,dark)
      s.taper(knee,ankle,.017,.009,0x814211)
      s.taper(ankle,at(x+.132*(1-j),-.138,.327*side),.01,.006,dark)
    }
    let last=at(.437,.033,side*.042)
    for(let i=1;i<=6;i++){
      const t=i/6,end=at(.437+.167*t,.033+.083*sin(PI*t),side*(.042+.13*t))
      s.taper(last,end,.007,.006,ochre)
      last=end
    }
  }
}

export function cluster(s:Sculpt,code:string,fine:boolean){
  const stars=code==='spicebush',orange=code==='zebra',count=stars?17:orange?15:11
  const stem=orange?0x863831:0x53732a,base=orange?0xb43213:stars?0x9f0334:0x971b15
  const color=orange?0xfa711e:stars?0xcb063a:0xea2c22
  for(let i=0;i<count+6;i++){
    const a=i*2.4,x=cos(a),z=sin(a),d=sqrt(i/count)
    const contact=i-count,leg=contact%3,side=contact<3?-1:1
    if(contact>=0&&leg===2&&orange)continue
    const r=stars?2.286:2.395,h=(stars?-.241*d:-d*.88)+.109*sin(i*6.73)
    const point=(l:number,y:number):P=>[.56+x*d*l,y,z*d*l]
    const mouth:P=contact<0?point(r,h):[-1.14+leg*1.052,-.029,side*(.793-leg*.091)]
    const low:P=contact<0?point(r*.43,h-1.35):[mouth[0]*.77,-1.46,mouth[2]*.727]
    const cup:P=contact<0?point(r*.55,h-1.09):[low[0]*.845+mouth[0]*.155,-1.18,low[2]*.845+mouth[2]*.155]
    s.taper([0,-2.38,0],low,.061,.038,stem)
    s.taper(low,cup,.084,.107,stem)
    const tube=stars?.097:orange?.094:.128
    // Curved corolla, flared lip and a dark central opening.
    s.surface(fine?15:9,14,(t,u,v)=>{
      const rad=tube*(.711+.33*sin(PI*t)+(stars?.27:orange?.38:1.08)*t**6)
      return [cup[0]+(mouth[0]-cup[0])*t+rad*u+.071*x*sin(PI*t),
        cup[1]+(mouth[1]-cup[1])*t+.014*t*v,
        cup[2]+(mouth[2]-cup[2])*t-rad*v+.091*z*sin(PI*t)]
    },(t,u)=>blend(base,color,.34+t*.654+u*.153))
    s.oval(mouth,[tube*.97,.012,tube*.97],stars?0xffc2be:0x812013,0,7)
    for(let j=0;j<5;j++){
      const b=j*tau/5+.54*i,w=stars?.482:orange?.135:.251
      const dx=cos(b),dz=sin(b)
      s.surface(fine?10:6,8,(t,u,v)=>{
        const f=w*(stars?.356:.326)*sin(t*PI)**.8*v,l=tube*.62+t*w
        return [mouth[0]+l*dx-dz*f,mouth[1]+.094*sin(PI*t)+.021*t+.016*u+.035*v*v,
          mouth[2]+l*dz+dx*f]
      },(t,u)=>blend(color,stars?0xff4779:0xff8f47,.097+.071*u+.298*t))
    }
    if(!stars)for(const j of [-1,1]){
      const tip:P=[mouth[0]+x*.119,mouth[1]+.241,mouth[2]+j*.045]
      s.taper(mouth,tip,.008,.006,0xf2ad6c)
      s.oval(tip,[.028,.042,.022],0xebba5c,a,5)
    }
  }
  if(orange){
    // A second flowering shoot is seen through the folded wings.
    // It stays behind the butterfly, leaving the legs and antennae clear.
    const node:P=[-4.903,1.731,2.127]
    s.taper([0,-3.37,0],node,.102,.047,0x653a23)
    for(let i=0;i<7;i++){
      const a=-2.586+i*2.401,b=.378+.598*sin(i*8.23+.883)
      const bud:P=[node[0]+1.168*cos(a),node[1]+b,node[2]+.916*sin(a)]
      const end:P=[bud[0]+1.612*cos(a),bud[1]+1.324*b,bud[2]+.96*sin(a)]
      s.taper(node,bud,.054,.092,0x862824)
      s.surface(fine?15:7,9,(t,u,v)=>{
        const w=.132*(1-.511*t**5)*(.796+.291*sin(t*5.01))
        return [bud[0]+t*(end[0]-bud[0])-w*u*sin(a),bud[1]+t*1.324*b-.087*sin(t*PI)+v*w,
          bud[2]+t*(end[2]-bud[2])+w*u*cos(a)]
      },t=>blend(0xbb343a,0xff972b,.174+.947*t))
      s.oval(end,[.052,.054,.052],0xf18b2c,a,7)
      s.taper(end,[end[0]+.157*cos(a),end[1]+.231*b,end[2]+.201*sin(a)],.02,.012,0xffba64)
    }
    for(const side of [-1,1]){
      const joint:P=[2.886*side,-1.116,4.122]
      s.taper([0,-3.7,0],joint,.091,.053,stem)
      blade(s,joint,side>0?-.42:3.64,6.638,2.746,4.284,fine,0x225224)
      blade(s,joint,side>0?2.617:.888,4.16,2.314,7.84,fine,0x356b26)
      if(side<0){
        // In the yard portrait a second pair of leaves fills the space
        // to the right of the folded hindwing, below the orange shoot.
        blade(s,joint,-2.905,7.21,3.761,2.151,fine,0x347443)
        blade(s,joint,-1.862,3.84,1.85,1.746,fine,0x346530)
      }
    }
    // Large pairs of opposite leaves flank the orange tubes.
    for(const side of [-1,1]){
      const at:P=[-1.57,-1.312,-2.142*side]
      s.taper([0,-3.871,0],at,.082,.055,stem)
      blade(s,at,side*.596,4.79,1.24,1.581,fine,0x153e27)
      blade(s,at,side*3.775,3.63,1.038,2.118,fine,0x285734)
      if(side>0)blade(s,at,3.266,2.761,1.37,2.985,fine,0x48743a)
    }
  }
  for(let i=0;i<4;i++)blade(s,[0,-2.38-i*.12,0],i*2.36+.35,2.67+i*.28,.71+i*.114,1.31+.313*cos(i*3),fine)
}
