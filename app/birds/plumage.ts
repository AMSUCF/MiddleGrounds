import * as T from 'three'
import {sculpt,type ShapeBank} from './shape'

// Fine diagonal barbs leave a lighter shaft down each separate feather.
// Resolve them only when the vane covers several screen pixels. At a
// distance its averaged albedo is already present in the vertex colors.
export function featherMaterial(fine:boolean,skin:T.MeshStandardMaterial){
  if(!fine)return skin
  const material=skin.clone()
  material.onBeforeCompile=program=>{
    program.vertexShader='attribute vec3 vane; varying vec3 vanePos;\n'+program.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nvanePos=vane;')
    program.fragmentShader='varying vec3 vanePos;\n'+program.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float width=abs(vanePos.x);
      float along=vanePos.y;
      float span=vanePos.z;
      float arch=width*(.139-.068*along+.041*width)+.008*sin(27.*along+width*5.6);
      float phase=(along-arch)*(97.+572.*span)+2.1*sin(99.*span+27.*along);
      float fine=1.-smoothstep(.701,3.24,fwidth(phase));
      float ridge=cos(phase)+.41*cos(phase*1.237+vanePos.x);
      float shaft=1.-smoothstep(.017,.067+.267*fwidth(width),width);
      float fringe=smoothstep(.684,.989,width);
      float down=sin(137.*vanePos.x+65.*along+sin(phase*.23));
      float filament=(.102*ridge+.054*down+.128*shaft)*fine;
      float edge=smoothstep(.83,.994,along+.113*width);
      if(span>.004){
        diffuseColor.rgb*=1.+filament-.077*fringe-.083*edge+.028*cos(12.*along+1.37*vanePos.x);
      }
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      if(span>.004)roughnessFactor=clamp(roughnessFactor-.099*shaft-.293*filament,.34,1.);
    `)
  }
  return material
}

type Pt=[number,number,number]
type Ring=[number,number,number,number,number] // back x/y, breast x/y, half breadth
type Pattern=(t:number,u:number,v:number,x:number,y:number)=>number

// Each ring follows both silhouettes. At the tail its axis is almost
// horizontal, at the throat it rises through the skull. Skinning the neck
// avoids the sliding edge between an independent head and breast.
export function plumage(fine:boolean,material:T.Material,code:string,angle:number,pivot:number,size:number,
  center:Pt,radii:Pt,bodyPattern:Pattern,facePattern:(x:number,y:number,v:number)=>number,bank?:ShapeBank){
  const [cx,cy]=center,[hx,hy,hz]=radii
  const {sin,cos,max,min,abs}=Math
  const c=cos(angle),s=sin(angle)
  const r=(x:number,y:number):[number,number]=>[x*c-(y-1.21)*s*size,pivot+x*s+(y-1.21)*c*size]
  const row=(x:number,y:number,v:number,h:number,w:number):Ring=>[...r(x,y),...r(v,h),w*size]
  const wood=code==='rebwoo',hawk=code==='reshaw',dove=code==='dove',wren=code==='carwre'
  const [bx,by]=r(-.172,1.908),[px,py]=r(.233,.466)
  const [lx,ly]=r(.706,.754)
  const crown=hawk?.943:dove?.983:wood||code==='pied'?.935:1
  const backX=cx-hx*(hawk?1.1:.972),chin=cx+hx*(hawk?.893:.828)
  const shoulder:Ring=[bx,by,px,py,.66*size]
  const profile:Ring[]=[
    row(-1.616,1.118,-1.609,1.108,.006),row(-1.408,1.313,-1.369,.929,.218),
    row(-1.063,1.532,-1.026,.701,.416),row(-.711,1.728,-.654,.542,.554),
    row(-.438,1.849,-.191,.457,.631),shoulder,
    [bx*.47+backX*.53,by*.68+(cy-.182*hy)*.32,lx,ly,.669*size],
    [backX-.023,by*.294+(cy-.168*hy)*.706,
      .493*lx+.507*chin+.096,.37*ly+.63*(cy-.88*hy),hz*.446+.324*size],
    [backX,cy-.082*hy,chin,cy-.636*hy,hz*.94],
    [cx-.991*hx,cy+.163*hy,cx+.969*hx,cy-.252*hy,hz],
    [cx-.814*hx,cy+.555*hy*crown,cx+.962*hx,cy+.154*hy,hz*.929],
    [cx-.483*hx,cy+.852*hy*crown,cx+.748*hx,cy+.564*hy*crown,hz*.694],
    [cx-.107*hx,cy+.993*hy*crown,cx+.434*hx,cy+.872*hy*crown,hz*.358],
    [cx+.113*hx,cy+hy*crown,cx+.124*hx,cy+.996*hy*crown,hz*.004]
  ]
  const rings=fine?145:62,around=fine?142:58
  const sections=Array.from({length:rings+1},(_,idx)=>{
    const u=idx/rings*13,k=min(12,Math.floor(u)),t=u-k
    return profile[k].map((b,j)=>{
      const a=profile[max(0,k-1)][j],c=profile[k+1][j],d=profile[min(13,k+2)][j]
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
    })
  })
  const skin=sculpt(fine,bank)
  const primary=new T.Color(),secondary=new T.Color()
  skin.surface(rings,around,(t,u,v)=>{
    const [dx,dy,vx,vy,width]=sections[Math.round(t*rings)]
    const a=(u+1)*.5
    return [dx*a+vx*(1-a),dy*a+vy*(1-a),v*width]
  },(t,u,v,x,y,z)=>{
    const X=x*c+(y-pivot)*s,Y=(c*(y-pivot)-s*x)/size+1.21
    const base=bodyPattern(min(.996,1.155*t),u,v,X,Y)
    const a=(x-cx)/hx,b=(y-cy)/hy
    const wash=.041*sin(53*x+7*y)*cos(23*z)+.022*cos(39*z-17*y)
    const q=T.MathUtils.smoothstep(t*13+wash,6.93,8.83)
    const cheek=facePattern(a,b,v)
    primary.setHex(base)
    const roll=cos(29*z+4*x)+.64*sin(39*y+sin(18*x))
    let shade=1+.057*roll+wash
    if(q>0)primary.lerp(secondary.setHex(cheek),q)
    if(code==='blujay'&&t>.532&&t<.669&&u>-.13&&x<.35+.11*y-.23*u)primary.setHex(0x23242a)
    if(q>.1&&q<1)shade-=.083*(1-abs(q*2-1))
    if(wren){
      // Uneven, dark-edged throat feathers just below the ear stripe.
      const arc=(y-cy)/hy-.344*a-.256*abs(z)
      const scallop=.096*sin(17*z+3*a)+.054*sin(21*x-7*z)+.09*wash
      const beard=1-T.MathUtils.smoothstep(abs(arc+.846-scallop),.024,.13)
      const chin=1-T.MathUtils.smoothstep(abs(arc+1.18-.69*scallop),.018,.097)
      const flecks=T.MathUtils.smoothstep(z*.653+sin(23*x+19*z)+.813*cos(27*y),.28,1.6)
      if(t>.446&&t<.749)shade*=1-(.691*beard+.632*chin)*(.667+.331*flecks)
      shade+=.096*roll+.067*sin(47*y+sin(22*x))
    }
    return primary.multiplyScalar(shade).getHex()
  },{count:fine?8670:685,length:dove?.048:wren?.087:.068,width:.0068,lift:.283,reverse:true})
  return articulated(skin.geometry(),material,center,hy)
}

// Share the smooth transition from breast to head across the songbirds
// and the banded pigeon, including the fine down at the neck.
export function articulated(data:T.BufferGeometry,material:T.Material,center:Pt,hy:number){
  const [cx,cy]=center
  const positions=data.getAttribute('position')
  const ids=new Uint16Array(positions.count*4),weights=new Float32Array(positions.count*4)
  for(let i=0;i<positions.count;i++){
    const y=positions.getY(i),x=positions.getX(i)
    const w=T.MathUtils.smoothstep(y+.16*(x-cx),cy-hy*1.36,cy-hy*.22)
    ids[4*i+1]=1
    weights[4*i]=1-w;weights[4*i+1]=w
  }
  data.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
  data.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
  const skinMesh=new T.SkinnedMesh(data,material)
  const spine=new T.Bone(),neck=new T.Bone()
  neck.position.set(...center)
  spine.add(neck)
  skinMesh.add(spine)
  skinMesh.bind(new T.Skeleton([spine,neck]))
  skinMesh.castShadow=true
  return {skinMesh,neck}
}
