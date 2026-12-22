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

export function blade(grass=false){
  const g=new Sheet()
  const rows=grass?
    [[0,0,.16],[.23,.018,.41],[.43,.082,.48],[.61,.19,.45],[.72,.34,.39],[.75,.49,.31],[.693,.72,.21],[.51,.93,.013]]:
    [[0,0,.036],[.146,.01,.276],[.347,.025,.45],[.54,.049,.5],[.752,.11,.411],[.914,.228,.189],[1,.36,.01]]
  for(const [i,[y,z,w]] of rows.entries()){
    const light=.49+.77*i/(rows.length-1)
    const a=g.vertex(-w,y,z+Math.sin(7*y)*.044*w,light)
    if(grass){
      g.vertex(w,y,z+.045*w,light+.11)
      if(i)g.quad(a-2,a-1,a,a+1)
    }else{
      g.vertex(0,y+.013,z+.18*w,light+.25)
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
