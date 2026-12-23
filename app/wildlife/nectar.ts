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
export function blade(s:Sculpt,[x,y,z]:P,a:number,length:number,width:number,lift:number,fine:boolean,base=0x2d5c25){
  const dx=cos(a),dz=sin(a)
  const point=(t:number,v:number,d:number):P=>{
    const w=width*sin(t*PI)**.821*v*(1.24-.5*t)
    const h=y+t*lift+length*(.149*sin(PI*t)+.062*v*v*sin(t*PI))+.031*cos(42*t)*v*v
    return [x+dx*t*length-dz*w,h+d,z+dz*t*length+dx*w]
  }
  s.surface(fine?34:15,fine?26:12,(t,u,v)=>point(t,v,.022*u),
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

// The November Gulf Fritillary is feeding on a broad, five-petalled
// yellow flower. Its stamens project from a shallow cup. The green bud
// and the two veined leaves are visible just behind the right petal.
export function goldCup(s:Sculpt,fine:boolean){
  const center=.368
  s.oval([center,-.263,0],[.503,.264,.488],0xdb9507,0,15)
  for(let i=0;i<5;i++){
    const a=i*tau/5+.221,x=cos(a),z=sin(a),size=1.927+.119*cos(11*i)
    s.surface(fine?37:17,fine?52:23,(t,u,v)=>{
      const w=1.037*sin(t*PI)**.487*(.531+.889*t)*v
      const d=.19+size*t-.098*t**6*(.34+cos(14*v))+.014*sin(v*46)*t**4
      const rise=-.241+.161*t+.242*t*t+.219*w*w+.041*sin(12*v+1.5*t)*t+.055*u+.061*i*.267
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
  s.taper([.645,-1.461,-.21],[-.021,-1.96,-.075],.051,.038,0x3a621a)
  s.oval([-.103,-2.039,-.104],[.338,.304,.29],(_,u,v)=>blend(0x183d16,0x54883b,.52+u*.34+v*.15),.193,22)
  blade(s,[.791,-1.832,-.22],.568,3.363,1.138,.182,fine,0x123a25)
  blade(s,[.742,-1.704,-.199],2.814,3.126,1.027,.968,fine,0x244932)
}

export function zinnia(s:Sculpt,code:string,fine:boolean,frame?:string){
  const flame=code==='monarch',peacock=code==='peacock',magenta=code==='gulf'
  const yellow=frame==='tiger-side',spent=frame==='gulf-silver'
  const r=flame?2.09:magenta?2.54:yellow?2.69:3.03
  const red=frame==='monarch-pink'
  const petals=yellow?[0xd18705,0xfddc27,0xffef9d]:red?[0x8f0013,0xd70a25,0xf64349]:
    flame?[0xa42012,0xed3511,0xff672a]:magenta?[0x860746,0xcb0873,0xfa409c]:[0x83123c,0xc72168,0xf77cb3]
  const layers=spent?1:flame||yellow?2:3,count=yellow?10:peacock?14:13
  for(let j=0;j<layers;j++)for(let i=0;i<count;i++){
    const a=i*tau/count+j*2.35,x=cos(a),z=sin(a),noise=sin(i*8.13+j*4.43)
    const length=r*(1-j*.149+.077*noise)
    s.surface(fine?27:14,fine?26:14,(t,u,v)=>{
      const fold=sin(t*PI)**.48
      const w=r*(spent?.105:.173)*(1+.429*t)*sin(t*PI)**.435
      const dist=.306+length*(spent?.32:1)*t-.038*t**11*cos(v*10)
      const h=-.382+.071*j+.021*u*fold+(.133*v*v+.026*cos(10*v))*fold
        -.13*sin(t*PI)+t*t*(spent?-1.11:yellow?.37+noise*.427:.135+.13*j+.169*noise)+v*t*.089*noise
      return [x*dist-z*v*w,h,z*dist+x*v*w]
    },(t,u,v)=>{
      if(spent)return blend(0x4c251a,0x9e6936,t*.91+v*.098)
      const glow=.37+.12*cos(v*17+.29*t)+.056*sin(v*39-t*2)+.149*noise
      return blend(petals[0],blend(petals[1],petals[2],glow+.19*abs(v)),(.18+t*1.41)*(.897+.086*u))
    })
  }
  const rr=spent?1.175:r*.38
  s.oval([0,-.244,0],[rr,.279,rr],spent?0x3c1d22:0x8e391d,0,24)
  const florets=fine?262:103
  for(let i=0;i<florets;i++){
    const a=i*2.39996,d=sqrt(i/florets),x=rr*d*cos(a),z=rr*d*sin(a)
    const y=.079-.194*d*d+.047*sin(29*i)+(spent?.086:0)
    s.taper([x,-.241,z],[x,y,z],.071,.052,spent?(i%4===0?0x663232:0x371c20):i%4?0xa8431c:0x682123)
    if(spent){
      s.oval([x,y,z],[.057,.069,.064],i%4?0x36232a:0xad846c,0,5)
    }else if(d>(peacock?.653:.72)&&i%3!==1)for(let j=0;j<5;j++){
      const b=tau*j/5+.457*i
      const h=y+.116+.045*cos(a*3)
      const inner:P=[x+.069*cos(b),h,z+.069*sin(b)]
      s.taper([x,y,z],inner,.038,.029,0xf8a114)
      s.taper(inner,[x+.109*cos(b),h+.026,z+.109*sin(b)],.029,.011,j%2?0xffdb34:0xffbb11)
    }
  }
  s.oval([0,-.57,0],[rr*.89,.333,rr*.89],0x536d29)
  for(let i=0;i<13;i++){
    const a=i*2.4
    s.feather([0,-.82,0],[rr*cos(a),-.353,rr*sin(a)],.119,.103,i%2?0x788e31:0x426326,0,-.114)
  }
  if(flame&&!red){
    for(const k of [-1,1]){
      s.oval([.327,.208,.93+.11*k],[.395,.166,.117],0xd1902b,-.07)
      s.oval([.27,.342,.93+.06*k],[.24,.016,.025],0xffdf82,-.07)
      for(let i=0;i<3;i++)s.taper([.093+i*.18,.17,.93],[.044+i*.18,.058,.93+.29*k],.022,.01,0x422617)
    }
    s.oval([.02,.208,.93],[.145,.129,.137],0x916027)
  }
}

export function cluster(s:Sculpt,code:string,fine:boolean){
  const stars=code==='spicebush',orange=code==='zebra',count=stars?33:orange?15:11
  const stem=orange?0x863831:0x53732a,base=orange?0xb43213:stars?0x9f0334:0x971b15
  const color=orange?0xfa711e:stars?0xe40f55:0xea2c22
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
    const tube=stars?.067:orange?.094:.128
    // Curved corolla, flared lip and a dark central opening.
    s.surface(fine?15:9,14,(t,u,v)=>{
      const rad=tube*(.711+.33*sin(PI*t)+(stars?.27:orange?.38:1.08)*t**6)
      return [cup[0]+(mouth[0]-cup[0])*t+rad*u+.071*x*sin(PI*t),
        cup[1]+(mouth[1]-cup[1])*t+.014*t*v,
        cup[2]+(mouth[2]-cup[2])*t-rad*v+.091*z*sin(PI*t)]
    },(t,u)=>blend(base,color,.34+t*.654+u*.153))
    s.oval(mouth,[tube*.97,.012,tube*.97],stars?0xffc2be:0x812013,0,7)
    for(let j=0;j<5;j++){
      const b=j*tau/5+.54*i,w=stars?.402:orange?.135:.251
      const dx=cos(b),dz=sin(b)
      s.surface(fine?10:6,8,(t,u,v)=>{
        const f=w*(stars?.239:.326)*sin(t*PI)**.8*v,l=tube*.62+t*w
        return [mouth[0]+l*dx-dz*f,mouth[1]+.094*sin(PI*t)+.021*t+.016*u+.035*v*v,
          mouth[2]+l*dz+dx*f]
      },(t,u)=>blend(color,stars?0xff70a2:0xff8f47,.097+.071*u+.298*t))
    }
    if(!stars)for(const j of [-1,1]){
      const tip:P=[mouth[0]+x*.119,mouth[1]+.241,mouth[2]+j*.045]
      s.taper(mouth,tip,.008,.006,0xf2ad6c)
      s.oval(tip,[.028,.042,.022],0xebba5c,a,5)
    }
  }
  for(let i=0;i<4;i++)blade(s,[0,-2.38-i*.12,0],i*2.36+.35,2.67+i*.28,.71+i*.114,1.31+.313*cos(i*3),fine)
}
