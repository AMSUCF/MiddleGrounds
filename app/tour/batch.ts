import * as T from 'three'
import {grade} from './grounds'
import {blade,fan,bananaLeaf,lilyPad,rayPetal} from './leaves'
export type XYZ = [number,number,number]

// The oak bases flare around the roots. Broken, overlapping longitudinal
// ridges catch the grazing light, especially at Figment’s eye height.
function trunk(){
  const g=new T.CylinderGeometry(.58,1,1,84,29,true)
  const pos=g.getAttribute('position'),colors=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),a=Math.atan2(x,z),t=pos.getY(i)+.5
    const grain=Math.sin(31*a+2.7*t+Math.cos(a*7+13*t))
    const patch=Math.cos(9*a+Math.sin(t*8))+Math.cos(27*a-33*t)
    const tone=.76+grain*.235+patch*.129+(patch>1.37?.48:0)
    const d=1+.017*grain+.012*patch+(.174+.155*Math.sin(a*7))*Math.pow(1-t,9)
    pos.setXYZ(i,x*d+.043*Math.sin(t*5),t-.5,z*d)
    colors.push(tone,tone*(patch>1.37?1.14:1),tone*1.04)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}

// Batch repeated parts by geometry and region. A small dithered opening
// through foreground foliage keeps the animal visible when turning in place.
export function gardenParts(scene:T.Scene,player:T.Vector3){
  const shapes={
    bark:trunk(),ray:rayPetal(),box:new T.BoxGeometry(),petal:new T.SphereGeometry(1,7,4),round:new T.IcosahedronGeometry(1,0),
    pole:new T.CylinderGeometry(1,1,1,8),twig:new T.CylinderGeometry(.58,1,1,5,1,true),
    pot:new T.CylinderGeometry(1,.72,1,12),grass:blade(true),fan:fan(),banana:bananaLeaf(),pad:lilyPad(),
    cone:new T.ConeGeometry(1,1,9),leaf:blade(),disc:new T.CylinderGeometry(1,1,1,16)
  }
  type Shape=keyof typeof shapes
  for(const g of Object.values(shapes)){
    if(!g.hasAttribute('color'))g.setAttribute('color',new T.BufferAttribute(
      new Float32Array(g.getAttribute('position').count*3).fill(1),3))
  }
  const batches=new Map<string,{type:Shape,matrices:T.Matrix4[],colors:T.Color[]}>()
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const walking={value:true}
  // Only the instanced garden is clipped for macro views. Individual
  // animals and their flowers render with their own, uncut materials.
  const clearRadius={value:0}
  const subject={value:new T.Vector4()}
  mat.onBeforeCompile=shader=>{
    shader.uniforms.walking=walking
    shader.uniforms.clearRadius=clearRadius
    shader.uniforms.subject=subject
    shader.uniforms.dog={value:player}
    shader.vertexShader='varying vec3 gardenPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\ngardenPoint=(modelMatrix * instanceMatrix * vec4(transformed,1.0)).xyz;')
    shader.fragmentShader='uniform vec4 subject; uniform float clearRadius; uniform bool walking; uniform vec3 dog; varying vec3 gardenPoint;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      vec3 sight=dog+vec3(0.,4.,0.)-cameraPosition;
      vec3 p=gardenPoint-cameraPosition;
      if(clearRadius>0. && dot(p,p)<clearRadius*clearRadius)discard;
      if(subject.w>0. && gardenPoint.y>dog.y+.7){
        vec3 view=subject.xyz-cameraPosition;
        float f=dot(view,p)/dot(view,view);
        float stopAt=walking ? 0.77 : 0.92;
        if(f>0. && f<stopAt && length(p-view*f)<subject.w)discard;
      }
      float t=dot(p,sight)/dot(sight,sight);
      if(walking && t<1.17 && t>0.0 && gardenPoint.y>dog.y+.65){
        float fade=smoothstep(4.5,10.,length(p-t*sight));
        if(fade < fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984))))discard;
      }`)
  }
  const temp=new T.Object3D(), up=new T.Vector3(0,1,0), d=new T.Vector3()
  let base:number|undefined
  function level<R>(height:number,build:()=>R){
    const prior=base
    base=height
    try{return build()}finally{base=prior}
  }
  const land=(x:number,z:number)=>base??grade(x,z)
  let seed=61222
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function part(type:Shape,c:number,x:number,y:number,z:number,w:number,h:number,l:number,
    yaw=0,pitch=0,roll=0,aim?:T.Vector3,absolute=false){
    const key=type+Math.floor(x/155)+'/'+Math.floor(z/155)
    if(!batches.has(key))batches.set(key,{type,matrices:[],colors:[]})
    const b=batches.get(key)!
    temp.position.set(x,absolute?y:y+land(x,z),z);temp.scale.set(w,h,l)
    if(aim)temp.quaternion.setFromUnitVectors(up,aim)
    else temp.rotation.set(pitch,yaw,roll,'YXZ')
    temp.updateMatrix()
    b.matrices.push(temp.matrix.clone())
    b.colors.push(new T.Color(c).multiplyScalar(.88+.2*rand()))
  }
  const box=(c:number,x:number,y:number,z:number,w:number,h:number,l:number,yaw=0,pitch=0,roll=0)=>
    part('box',c,x,y,z,w,h,l,yaw,pitch,roll)
  const ball=(c:number,x:number,y:number,z:number,r:number,h=r,l=r)=>
    part('round',c,x,y,z,r,h,l,rand()*6)
  function bar(c:number,a:XYZ,b:XYZ,r:number,taper=false){
    const ya=a[1]+land(a[0],a[2]),yb=b[1]+land(b[0],b[2])
    d.set(b[0]-a[0],yb-ya,b[2]-a[2])
    const h=d.length()
    part(taper?'twig':'pole',c,(a[0]+b[0])/2,(ya+yb)/2,(a[2]+b[2])/2,r,h,r,0,0,0,d.normalize(),true)
  }
  function beam(c:number,a:XYZ,b:XYZ,w:number,h:number){
    const ya=a[1]+land(a[0],a[2]),yb=b[1]+land(b[0],b[2])
    d.set(b[0]-a[0],yb-ya,b[2]-a[2])
    part('box',c,(a[0]+b[0])/2,(ya+yb)/2,(a[2]+b[2])/2,w,h,d.length()+.08,
      Math.atan2(d.x,d.z),-Math.atan2(d.y,Math.hypot(d.x,d.z)),0,undefined,true)
  }
  function leaf(c:number,x:number,y:number,z:number,w:number,h:number,yaw:number,bend:number){
    part('leaf',c,x,y,z,w,h,h*.52,yaw,bend)
  }
  const cells:{mesh:T.InstancedMesh,limit:number}[]=[]
  function showNearby(x:number,z:number){
    for(const {mesh,limit} of cells){
      const {center,radius}=mesh.boundingSphere!
      mesh.visible=(x-center.x)**2+(z-center.z)**2<(limit+radius)**2
    }
  }
  function finish(){
    for(const b of batches.values()){
      const m=new T.InstancedMesh(shapes[b.type],mat,b.matrices.length)
      b.matrices.forEach((mx,i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,b.colors[i])})
      m.computeBoundingSphere()
      const limit=b.type==='petal'||b.type==='ray'?126:b.type==='grass'?133:b.type==='leaf'?195:380
      cells.push({mesh:m,limit})
      m.castShadow=b.type!=='pad'
      m.receiveShadow=true
      scene.add(m)
    }
    batches.clear()
  }
  return {level,part,box,ball,bar,beam,leaf,rand,finish,showNearby,walking,subject,clearRadius}
}
export type Parts=ReturnType<typeof gardenParts>
