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

export function blade(grass=false,profile?:'lance'|'herb'|'strawberry'|'pinna'){
  const g=new Sheet()
  const rows=grass?
    [[0,0,.16],[.23,.018,.41],[.43,.082,.48],[.61,.19,.45],[.72,.34,.39],[.75,.49,.31],[.693,.72,.21],[.51,.93,.013]]:
    profile==='pinna'?
    [[0,0,.049],[.099,.014,.277],[.249,.035,.43],[.552,.081,.5],[.824,.158,.446],[.937,.221,.316],[.982,.244,.186],[1,.257,.019]]:
    profile==='lance'?
    [[0,0,.055],[.12,.026,.211],[.31,.055,.389],[.51,.134,.5],[.672,.262,.441],[.764,.421,.331],[.826,.581,.172],[.843,.778,.012]]:
    profile==='herb'?
    [[0,0,.036],[.052,.085,.255],[.194,.12,.442],[.371,.075,.512],[.536,.064,.447],[.679,.076,.436],[.815,.146,.379],[.912,.211,.274],[1,.341,.018]]:
    profile==='strawberry'?Array.from({length:25},(_,j)=>{
      // Broad serrated leaflets on the fruiting tower, rounded at the tip.
      const t=j/24
      return [t+.028*Math.sin(j*3.141593/2),.28*t*t+.019*Math.sin(17*t),.013+
        Math.pow(Math.sin(t*Math.PI),.57)*(.29+.3*t)*(j%2?1.069:.938)]
    }):
    [[0,0,.036],[.146,.01,.276],[.347,.025,.45],[.54,.049,.5],[.752,.11,.411],[.914,.228,.189],[1,.36,.01]]
  for(const [i,[y,z,w]] of rows.entries()){
    const light=.49+.77*i/(rows.length-1)
    const a=g.vertex(-w,y,z+Math.sin(7*y)*.044*w,light)
    if(grass){
      g.vertex(w,y,z+.045*w,light+.11)
      if(i)g.quad(a-2,a-1,a,a+1)
    }else{
      g.vertex(0,y+.013,z+(profile==='pinna'?.074:.18)*w,light+.25)
      g.vertex(w,y,z-.065*w*Math.cos(6*y),light+.04)
      if(i){
        g.quad(a-3,a-2,a,a+1)
        g.quad(a-2,a-1,a+1,a+2)
      }
    }
  }
  return g.mesh()
}

export function fan(){
  // A pleated palmetto fan with a continuous lower half and forked fingers.
  const g=new Sheet()
  const base=g.vertex(0,0,0,.42)
  for(let k=-10;k<=10;k++){
    const point=(a:number,r:number,fold:number,tone:number)=>
      g.vertex(Math.sin(a)*r,Math.cos(a)*r,r*r*.23+fold,tone)
    const a=k*.134,r=.9+.065*Math.cos(k*1.97)+.045*Math.sin(k*4.3)
    const l=point(a-.067,.55,0,.64),m=point(a,.62,-.04,1.13),h=point(a+.067,.55,0,.73)
    g.indices.push(base,l,m,base,m,h)
    const end=point(a,r,.04*Math.sin(k*5),1.22)
    const lt=point(a-.039,r*.9,.01,.83),rt=point(a+.042,r*.87,.02,.89)
    g.indices.push(l,lt,m,m,lt,end,m,end,rt,m,rt,h)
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
      const w=width*(.77+.27*Math.sin(t*Math.PI))*(end>.9?1-t**4.8:1)
      const x=offset+travel*t**.923
      const y=.147*Math.sin(4*p)-p*p*.562
      const z=.727*p+.09*Math.sin(p*3.81)
      const tone=.48+.791*p
      const i=g.vertex(x-w,y-.034*w,z+.009*Math.sin(p*12),tone)
      g.vertex(x,y+.238*w,z,tone+.116)
      g.vertex(x+w,y+.115*w*Math.cos(p*3),z-.004*Math.sin(p*12),tone-.084)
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
      lobe(.678,r>0?.943:1,.14*s+.018*r*s,(.057+.117*r)*s,.042)
  }
  return g.mesh()
}
