import * as T from 'three'
import {blade,fan,bananaLeaf,lilyPad} from './leaves'
export type XYZ = [number,number,number]

// Batch repeated parts by geometry and region. A small dithered opening
// through foreground foliage keeps the animal visible when turning in place.
export function gardenParts(scene:T.Scene,player:T.Vector3){
  const shapes={
    box:new T.BoxGeometry(),petal:new T.SphereGeometry(1,7,4),round:new T.IcosahedronGeometry(1,0),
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
  let seed=61222
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function part(type:Shape,c:number,x:number,y:number,z:number,w:number,h:number,l:number,
    yaw=0,pitch=0,roll=0,aim?:T.Vector3){
    const key=type+Math.floor(x/155)+'/'+Math.floor(z/155)
    if(!batches.has(key))batches.set(key,{type,matrices:[],colors:[]})
    const b=batches.get(key)!
    temp.position.set(x,y,z);temp.scale.set(w,h,l)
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
    d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const h=d.length()
    part(taper?'twig':'pole',c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,h,r,0,0,0,d.normalize())
  }
  function beam(c:number,a:XYZ,b:XYZ,w:number,h:number){
    d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    box(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,d.length()+.08,
      Math.atan2(d.x,d.z),-Math.atan2(d.y,Math.hypot(d.x,d.z)))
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
      const limit=b.type==='petal'?105:b.type==='grass'?133:b.type==='leaf'?195:380
      cells.push({mesh:m,limit})
      m.castShadow=b.type!=='pad'
      m.receiveShadow=true
      scene.add(m)
    }
    batches.clear()
  }
  return {part,box,ball,bar,beam,leaf,rand,finish,showNearby,walking,subject,clearRadius}
}
export type Parts=ReturnType<typeof gardenParts>
