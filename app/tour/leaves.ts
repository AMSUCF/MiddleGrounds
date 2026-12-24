import * as T from 'three'

// Unit leaves start at their stem. Model the crease, droop and splits here so
// every instance shares the same mesh, even in large drifts of grass.
class Sheet {
  points:number[]=[]
  indices:number[]=[]
  colors:number[]=[]
  vertex(x:number,y:number,z:number,tone:number){
    this.colors.push(tone,tone,tone*.97)
    return this.points.push(x,y,z)/3-1
  }
  quad(a:number,b:number,c:number,d:number){
    this.indices.push(a,b,c,c,b,d)
  }
  mesh(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    return g
  }
}

export function blade(grass=false,profile?:'lance'|'herb'|'pinna'){
  const g=new Sheet()
  const rows=grass?
    [[0,0,.16],[.117,.006,.291],[.23,.018,.41],[.335,.043,.47],[.43,.082,.48],[.526,.124,.468],
      [.61,.19,.45],[.676,.262,.421],[.72,.34,.39],[.747,.421,.351],[.75,.49,.31],
      [.736,.611,.259],[.693,.72,.21],[.622,.828,.137],[.51,.93,.009]]:
    profile==='pinna'?
    [[0,0,.071],[.064,-.009,.184],[.139,-.022,.379],[.314,-.013,.472],[.58,.037,.508],
      [.752,.078,.49],[.883,.143,.406],[.951,.168,.319],[.987,.188,.228],[1,.184,.093],[1.003,.182,.012]]:
    profile==='lance'?
    [[0,0,.055],[.12,.026,.211],[.31,.055,.389],[.51,.134,.5],[.672,.262,.441],[.764,.421,.331],[.826,.581,.172],[.843,.778,.012]]:
    profile==='herb'?
    [[0,0,.036],[.052,.085,.255],[.194,.12,.442],[.371,.075,.512],[.536,.064,.447],[.679,.076,.436],[.815,.146,.379],[.912,.211,.274],[1,.341,.018]]:
    [[0,0,.036],[.146,.01,.276],[.347,.025,.45],[.54,.049,.5],[.752,.11,.411],[.914,.228,.189],[1,.36,.01]]
  for(const [i,[y,z,w]] of rows.entries()){
    const light=.49+.77*i/(rows.length-1)
    const twist=profile==='pinna'?Math.sin(y*3.74)*.124*w:.044*w*Math.sin(7*y)
    const a=g.vertex(-w,y,z+twist,light)
    if(grass){
      g.vertex(w,y,z+twist+.006*w*Math.cos(y*5),light+.11)
      if(i)g.quad(a-2,a-1,a,a+1)
    }else{
      g.vertex(0,y+.013,z+(profile==='pinna'?.042:.18)*w,light+.25)
      g.vertex(w,y,z-(profile==='pinna'?twist:.065*w*Math.cos(6*y)),light+.04)
      if(i){
        g.quad(a-3,a-2,a,a+1)
        g.quad(a-2,a-1,a+1,a+2)
      }
    }
  }
  return g.mesh()
}

// Broad leaves seen from a few inches away. Curve each side across
// the secondary veins, with a rolled margin, a short petiole and a
// channel at the midrib. The effective width varies with the species.
export type DetailLeaf='pentas'|'toothed'|'wax'|'velvet'|'spiral'|'heartleaf'|'strawberry'
export function specimenLeaf(shape:DetailLeaf){
  const g=new Sheet(),{abs,sin,cos,PI}=Math
  const ginger=shape==='spiral',gloss=shape==='wax',rough=shape==='toothed',cordate=shape==='heartleaf'
  const berry=shape==='strawberry'
  const n=berry?30:rough?34:gloss?32:ginger?31:24
  for(let i=0;i<=n;i++){
    const t=i/n,wide=sin(PI*t)**(ginger?.607:berry?.524:cordate?.57:gloss?.731:.807)
    const tooth=rough||gloss||cordate||berry?(i%2?1:-1)*(berry?.076:rough?.051:gloss?.019:.036):0
    const width=.012+wide*(.5+(.46-t)*(berry?-.344:gloss?-.228:cordate?.41:.145))
    for(let j=0;j<=6;j++){
      const u=(j-3)/3,s=abs(u),edge=s**4
      const line=(ginger?14:shape==='pentas'?7:9)*t-1.11*s+.21*s*s
      const roll=ginger?.136*sin(15*t+2*u+.6*sin(31*t)):.037*cos(2*PI*line)
      const kink=.013*sin(9*t)+.024*t*t
      const x=width*u*(1+edge*tooth+.029*u+(ginger?.058*sin(18*t+u):0))+kink
      const y=t-(ginger?.159*t**4:0)+.011*s*s*sin(5.1*t)+tooth*(berry?.217:.264)*edge*wide-
        (cordate?.149*Math.exp(-((t-.136)**2)/.009)*s:0)
      const z=t*t*(ginger?.906:.322)+width*(.159*s**1.3-.05*edge+
        roll*s+.077*sin(4*t)*u+.013*cos(5*PI*u))
      const shade=.653+.429*t+(ginger?.023:.089)*cos(2*PI*line)+.047*u
      const k=g.vertex(x,y,z,shade*(1-.063*edge))
      if(i&&j)g.quad(k-8,k-7,k-1,k)
    }
  }
  const mesh=g.mesh()
  mesh.userData.columns=7
  return mesh
}

// A single overlapping bract. Its edges wrap the cane and its
// shallow summit hugs the curved cone rather than pointing outwards.
export function gingerBract(){
  const g=new Sheet()
  for(let i=0;i<=9;i++){
    const t=i/9
    for(let j=0;j<=8;j++){
      const u=j*.25-1,w=Math.sin(Math.PI*t)**.63
      const edge=Math.abs(u)**2
      const k=g.vertex(.629*u*w,t-.136*edge*w,
        .102*Math.sin(2.67*t)-.37*edge*w*w+.027*u*t+.021*Math.sin(12*u+t),
        .503+.741*t-.166*edge+.047*Math.cos(17*u))
      if(i&&j)g.quad(k-10,k-9,k-1,k)
    }
  }
  const mesh=g.mesh()
  mesh.userData.columns=9
  return mesh
}

// The scallops of the camellia and the thin, creased spiderwort petals
// have different outlines. Both start on the receptacle at +Z = 0.
export function broadPetal(style:'camellia'|'violet'|'princess'|'saucer'){
  const g=new Sheet(),{sin,cos,abs,PI}=Math
  const violet=style==='violet',cup=style==='saucer',fold=style==='camellia'
  const n=fold?18:24,m=16
  for(let i=0;i<=n;i++){
    const t=fold?i/n:.5-.5*cos(PI*i/n)
    for(let j=0;j<=m;j++){
      const u=j*2/m-1,k=abs(u)
      const seam=cos(13*u+1.87*t)+.41*cos(24*u-2.42*t)+.22*cos(51*u+3*t)
      const ruffle=fold?.039:violet?.014:.021
      const arc=sin(PI*t)**(cup?.59:.486)
      const width=(.0011+arc)*((violet?.248:.307)+(violet?.481:.413)*t)*(1+ruffle*.58*seam)
      // The camellia has a broad, ruffled end. Carry the chord to the
      // edge so the last row curves around the lobes in one surface.
      const blade=fold?(sin(.691*PI*t)**.791)*(.363+.344*t)*(1+.013*seam):width
      const x=u*blade+.026*sin(4*t)
      const y=(cup?.51:fold?.09:.082)*t*t+.046*t+.072*sin(t*PI)+
        blade*((cup?.38:.133)*k*k+.077*u+ruffle*(fold?1.307:2.41)*seam*(.16+.95*t*t))
      // On the rounder, closed outlines the lobes must converge in
      // depth too. Otherwise the final row folds back through the blade.
      const z=fold?t*(1-.309*k*k+.038*u)+t**4*(ruffle*.68*seam-.029*cos(6*u)):
        t+arc*arc*(-.066*k*k+.021*u+ruffle*.47*t*seam)+.032*x
      const v=g.vertex(x,y,z,(.748+.411*t+.067*seam*(fold?1:arc))*(1-.071*k))
      if(i&&j)g.quad(v-m-2,v-m-1,v-1,v)
    }
  }
  const mesh=g.mesh()
  mesh.userData.columns=m+1
  return mesh
}

// Fibrous leaf boots on the trunk flare at the broken upper edge.
export function palmBoot(){
  const g=new Sheet()
  for(let j=0;j<=6;j++){
    const t=j/6
    for(let k=0;k<8;k++){
      const a=(k-3.5)/3.5
      const i=g.vertex(a*(.493-.178*t),t-.194*t**5*Math.sin(k*1.96),a*a*.298+.291*t**3+.041*Math.cos(k*3.14),
        (.41+.84*t)*(k%2?.79:1.113))
      if(j&&k)g.quad(i-9,i-8,i-1,i)
    }
  }
  return g.mesh()
}

export function fan(tall=false,simple=false){
  // Look along the costa. Adjacent pleats meet low down, then separate
  // into narrow, bent V-shaped segments with ragged, bifid tips.
  const g=new Sheet(),{sin,cos,PI,abs}=Math
  const n=tall?21:12,theta=(tall?1.583:1.393)/n
  const rows=simple?2:tall?9:5
  const base=g.vertex(0,0,0,.37)
  for(let k=-n;k<=n;k++){
    const angle=k*theta+.017*sin(k*.821),s=abs(k/n),noise=sin(41*k+4.1)*.064+.074*cos(9.31*k)
    const reach=(1.048-.264*s*s+noise)*(tall&&k%13===4?.781:1)
    const broken=.43+.098*sin(171.21*k)
    const bend=.14-.21*s+.093*sin(k*3.01)
    const pt=(t:number,d:number)=>{
      const width=t<broken?.524:.502-.448*((t-broken)/(1-broken))**1.72
      const a=angle+theta*d*width+(tall?.052:.031)*sin(k*7.176)*t**3
      const r=reach*t
      const lower=tall?.184*s*t*t+.116*t**6*(1+cos(k*4)):.023*t*t
      const shade=(1.09+.103*sin(k*31))*(d<0?.623:d>0?.833:1.109)*(.573+.53*t)
      const z=r*r*bend-(d===0?.022:.002)*sin(t*PI)+.072*t*t*sin(k*.844)+.147*t**3
      return g.vertex(sin(a)*r,r*cos(a)-lower,z,shade)
    }
    for(let j=1;j<=rows;j++){
      const t=j/rows
      const l=pt(t,-1),m=pt(t,0),r=pt(t,1)
      if(j===1)g.indices.push(base,l,m,base,m,r)
      else{
        g.quad(l-3,m-3,l,m)
        g.quad(m-3,r-3,m,r)
      }
      if(j===rows&&tall&&!simple){
        for(const side of [-1,1]){
          const a=angle+side*.018
          const t=reach+.093+.071*sin(6.17*k+side*2.8)
          const i=g.vertex(t*sin(a),t*cos(a)-.28*s-.091,t*t*bend+.281+.061*side,.926)
          g.indices.push(m,side>0?r:l,i)
        }
      }
    }
  }
  return g.mesh()
}

export function bananaLeaf(){
  const g=new Sheet()
  for(const side of [-1,1])for(let j=0;j<14;j++){
    const at=(t:number,s:number)=>{
      const w=Math.sin(t*Math.PI)**.53
      return g.vertex(w*side*s*.5, t-.16*t*t-.08*s*s*w,
        t*t*.66+s*w*(.13+.067*Math.cos(t*30+side)),.7+t*.38+(s===0?.32:0))
    }
    const a=j/14,b=(j+1)/14,split=.002+(j%4===0?.023:0)
    g.quad(at(a,0),at(b,0),at(a+split,1),at(b,1))
  }
  return g.mesh()
}

export function lilyPad(){
  const g=new Sheet()
  const heart=g.vertex(0,0,.14,.76)
  for(let j=0;j<=24;j++){
    const a=.18+j*(Math.PI-.18)/12
    const s=Math.sin(a),c=Math.cos(a)
    const i=g.vertex(s*.61,.016,c*.6,1.08+(j%2)*.13)
    g.vertex(s,.03+.024*Math.cos(a*6),c,.68+(j%2)*.19)
    if(j){
      g.indices.push(heart,i,i-2)
      g.quad(i-2,i,i-1,i+1)
    }
  }
  return g.mesh()
}

// A broad petal with a curved base, cupped edges, a crease and a
// shallow notch. Local +Z is the ray direction and +Y is up.
export function rayPetal(){
  const mesh=new Sheet()
  for(let i=0;i<=5;i++){
    const t=i/5
    for(let j=-2;j<=2;j++){
      const s=j/2,k=mesh.vertex(s*(.11+.39*Math.sin(t*2.58)**.87),
        .15*t+.32*t*t+.184*s*s*t+.04*Math.cos(s*8),
        t*(1-.104*s*s-.09*Math.cos(s*5)*t*t),.59+.42*t+(j%2)*.039)
      if(i&&j>-2)mesh.quad(k-6,k-5,k-1,k)
    }
  }
  return mesh.mesh()
}


// Local +Z runs from the throat of the flower to the petal tip. The
// coloring of the standards follows the striped folds on the June iris.
export function corolla(kind:'lily'|'fall'|'standard'|'spoon'|'star'){
  const g=new Sheet()
  const folded=kind==='standard',iris=folded||kind==='fall',point=kind==='star',lily=kind==='lily'
  const n=iris?22:point?8:13,steps=iris?12:point?4:8
  for(let i=0;i<=n;i++){
    const t=i/n
    for(let j=0;j<=steps;j++){
      const u=2*j/steps-1,k=Math.abs(u)
      const ripple=Math.cos(17*u+4*t)*k*k
      const width=Math.sin(Math.PI*t)**(point?.85:lily?.67:iris?.59:.474)
      const shape=point?.672-.374*t:lily?.511-.006*t:.216+.512*t
      const w=.009+width*shape*(1+.07*ripple)
      const center=(folded?.94:iris?.47:lily?.143:.21)*Math.sin(Math.PI*t)
      const edge=iris?.152*ripple*t*t+.064*Math.cos(11*t)*k*k:.014*ripple
      const y=center+(.264*k*k+.061*edge)*width+edge+(lily?.29:.104)*t*t
      const idx=g.vertex(u*w,y,t,.826+.28*t-.118*k*k)
      if(iris){
        const stripe=Math.sin(25*u+14*t+.96*Math.sin(13*t-4*u))
        const throat=folded?t<.63:t<.395&&k<.74
        const c=throat?(k<.17&&t<.5?0xe49d44:stripe>.08?0x6d3653:0xffecd9):
          (folded?0x8252be:0xb490f6)
        const p=new T.Color(c).multiplyScalar(.827+.18*t+.093*k+.09*stripe)
        g.colors.splice(g.colors.length-3,3,p.r,p.g,p.b)
      }
      if(j&&i)g.quad(idx-steps-2,idx-steps-1,idx-1,idx)
    }
  }
  return g.mesh()
}

// Long ivory water-lily petals. The outer row opens flat against the
// surface. A rolled lip catches light on the shorter upright inner ring.
export function waterPetal(){
  const g=new Sheet(),{sin,PI,cos}=Math
  const rows=17,n=10
  for(let i=0;i<=rows;i++){
    const t=i/rows,f=sin(t*PI)**.59
    for(let j=0;j<=n;j++){
      const u=2*j/n-1
      const w=.001+f*(.349+.258*t)*(.963+.035*sin(17*t))
      const tip=.108*t**4
      const y=.161*f*(.956*u*u-.61)+.081*sin(2.14*t)+tip+.046*u*t*f+.006*cos(18*u)*f
      const k=g.vertex(u*w,y,t-.037*u*u*f,(.707+.425*t+.036*cos(18*u))*(1-.039*u*u))
      if(j&&i)g.quad(k-n-2,k-n-1,k-1,k)
    }
  }
  const mesh=g.mesh()
  mesh.userData.columns=n+1
  return mesh
}

// A radiating, shallowly scalloped blade, with the central petiole just
// below the leaf surface. The mallow has a deep notch at its base.
export function leafDisk(heart=false){
  const g=new Sheet()
  const center=g.vertex(0,.022,0,.86)
  const spokes=56
  for(let j=0;j<=spokes;j++){
    const t=(j/spokes-.5)*2*Math.PI*(heart?.93:1)
    const l=heart?1+.619*Math.cos(t):1
    const r=l*(.927+.034*Math.cos(7*t)+.041*Math.cos(21*t))
    for(let k=1;k<=4;k++){
      const a=k/4
      const y=.141*a-.263*a*a+.084*a*Math.cos(7*t)
      const i=g.vertex(Math.sin(t)*r*a,y,Math.cos(t)*r*a,.923+.12*Math.cos(t*7)+.12*a)
      if(!j)continue
      if(k===1)g.indices.push(center,i,i-4)
      else g.quad(i-5,i-4,i-1,i)
    }
  }
  return g.mesh()
}

// Branching, slightly blue antler fronds on the reddish trunks beside
// the screen. Flatten the forks in the same plane before bending down.
export function antler(){
  const g=new Sheet()
  function lobe(start:number,end:number,offset:number,travel:number,width:number){
    for(let j=0;j<=12;j++){
      const t=j/12,p=start+(end-start)*t
      const w=width*(.77+.27*Math.sin(t*Math.PI))*(end>.9?1-t**3.31:1)
      const x=offset+travel*t**.923
      const y=.147*Math.sin(4*p)-p*p*.562
      const z=.771*p+.098*Math.sin(p*3.81)
      const tone=.48+.791*p
      const crease=.027*Math.sin(p*12)*w
      const i=g.vertex(x-w,y-.034*w,z+crease,tone)
      g.vertex(x,y+.238*w,z,tone+.116)
      g.vertex(x+w,y+.115*w*Math.cos(p*3),z-.72*crease,tone-.084)
      if(j>0){
        g.quad(i-3,i-2,i,i+1)
        g.quad(i-2,i-1,i+1,i+2)
      }
    }
  }
  lobe(0,.426,0,0,.078)
  for(const s of [-1,1]){
    lobe(.413,.695,.034*s,.11*s,.055)
    for(const r of [-1,1])
      lobe(.678,r>0?.935:1,.141*s+.018*r*s,(.084+.193*r)*s,.039)
  }
  return g.mesh()
}
