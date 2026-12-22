import * as T from 'three'
type XYZ = [number,number,number]
type Shape = 'box' | 'round' | 'pole' | 'twig' | 'leaf' | 'cone' | 'disc'

function blade(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0, -.5,.35,0, 0,.45,.17, .5,.35,0, -.32,.74,.15, .32,.74,.15, 0,1,.36
  ],3))
  g.setIndex([0,2,1,0,3,2,1,2,4,2,5,4,2,3,5,4,5,6])
  g.computeVertexNormals()
  return g
}

// Batch repeated parts by geometry and region. A small dithered opening
// through foreground foliage keeps the animal visible when turning in place.
export function gardenParts(scene:T.Scene,player:T.Vector3){
  const shapes={
    box:new T.BoxGeometry(),round:new T.IcosahedronGeometry(1,0),
    pole:new T.CylinderGeometry(1,1,1,8),twig:new T.CylinderGeometry(.58,1,1,6),
    cone:new T.ConeGeometry(1,1,9),leaf:blade(),disc:new T.CylinderGeometry(1,1,1,16)
  }
  const batches=new Map<string,{type:Shape,matrices:T.Matrix4[],colors:T.Color[]}>()
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.dog={value:player}
    shader.vertexShader='varying vec3 gardenPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\ngardenPoint=(modelMatrix * instanceMatrix * vec4(transformed,1.0)).xyz;')
    shader.fragmentShader='uniform vec3 dog; varying vec3 gardenPoint;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      vec3 sight=dog+vec3(0.,4.,0.)-cameraPosition;
      vec3 p=gardenPoint-cameraPosition;
      float t=dot(p,sight)/dot(sight,sight);
      if(t<.945 && t>0.0 && gardenPoint.y>0.65){
        float fade=smoothstep(3.,10.,length(p-t*sight));
        if(fade < fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984))))discard;
      }`)
  }
  const temp=new T.Object3D(), up=new T.Vector3(0,1,0), d=new T.Vector3()
  let seed=61222
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function part(type:Shape,c:number,x:number,y:number,z:number,w:number,h:number,l:number,
    yaw=0,pitch=0,roll=0,aim?:T.Vector3){
    const key=type+Math.floor(x/230)+'/'+Math.floor(z/230)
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
  function leaf(c:number,x:number,y:number,z:number,w:number,h:number,yaw:number,bend:number){
    part('leaf',c,x,y,z,w,h,h*.52,yaw,bend)
  }
  function finish(){
    for(const b of batches.values()){
      const m=new T.InstancedMesh(shapes[b.type],mat,b.matrices.length)
      b.matrices.forEach((mx,i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,b.colors[i])})
      m.castShadow=true
      m.receiveShadow=true
      scene.add(m)
    }
    batches.clear()
  }
  return {part,box,ball,bar,leaf,rand,finish}
}
export type Parts=ReturnType<typeof gardenParts>
