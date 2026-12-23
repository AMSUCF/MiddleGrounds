import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {gardenHeron,strawberry,fleshyFruit,carambola,lionTube,orchidPetal} from './specimens'
import {coordinates,detailMaterial,grainTexture,planter,surfaceSamples} from './surfaces'
import {surfaceVariants} from './distance'
import {sprayMesh,leafSprays} from './sprays'
import {grade} from './grounds'
import {antler,blade,fan,bananaLeaf,lilyPad,rayPetal,corolla,leafDisk} from './leaves'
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

function weatheredRock(){
  const g=new T.IcosahedronGeometry(1,9),v=g.getAttribute('position')
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
    const k=.98+.06*Math.cos(5*x+3.4*z)*Math.cos(4.6*z)+.024*Math.cos(x*17+y*18+6*z)
    v.setXYZ(i,x*k+.14*y,Math.min(.853+.09*x+.024*Math.sin(13*z),y)*k,z*k)
  }
  g.computeVertexNormals()
  return g
}

// Batch repeated parts by geometry and region. A small dithered opening
// through foreground foliage keeps the animal visible when turning in place.
export function gardenParts(scene:T.Scene,player:T.Vector3){
  const shapes={
    lion:lionTube(),orchid:orchidPetal(),starfruit:carambola(),iron:gardenHeron(),berry:strawberry(),tomato:fleshyFruit(),pepper:fleshyFruit(true),
    lily:corolla('lily'),fall:corolla('fall'),standard:corolla('standard'),spoon:corolla('spoon'),star:corolla('star'),
    coin:leafDisk(),heart:leafDisk(true),bud:new T.SphereGeometry(1,13,10),
    cinnamon:new T.CylinderGeometry(.842,1,1,16),antler:antler(),
    bough:sprayMesh(),needles:sprayMesh(),fork:sprayMesh(),lichen:sprayMesh(true),
    water:new T.CylinderGeometry(1,1,1,48),
    basin:new T.LatheGeometry([[0,-.5],[.32,-.48],[.68,-.29],[.92,.06],[.983,.334],[1,.443],[.991,.481],
      [.969,.5],[.94,.493],[.921,.458],[.909,.27],[.838,.13],[.74,.089],[.356,.062],[.296,.083],[0,.082]]
      .map(([x,y])=>new T.Vector2(x,y)),48),
    rim:new T.TorusGeometry(1,.119,12,48),boulder:weatheredRock(),
    brick:new RoundedBoxGeometry(1,1,1,1,.052),rock:new T.IcosahedronGeometry(1,1),
    limb:new T.CylinderGeometry(.672,1,1,9,1),plank:new T.BoxGeometry(),pane:new T.BoxGeometry(),shingle:new T.BoxGeometry(),
    bark:trunk(),ray:rayPetal(),box:new T.BoxGeometry(),petal:new T.SphereGeometry(1,7,4),round:new T.IcosahedronGeometry(1,0),
    pole:new T.CylinderGeometry(1,1,1,8),twig:new T.CylinderGeometry(.58,1,1,5,1,true),
    pot:planter(),crown:new T.IcosahedronGeometry(1,1),grass:blade(true),fan:fan(),banana:bananaLeaf(),pad:lilyPad(),
    pinna:blade(false,'pinna'),lance:blade(false,'lance'),herb:blade(false,'herb'),strawberry:blade(false,'strawberry'),
    cone:new T.ConeGeometry(1,1,9),leaf:blade(),disc:new T.CylinderGeometry(1,1,1,16)
  }
  type Shape=keyof typeof shapes
  for(const [name,g] of Object.entries(shapes)){
    coordinates(g,name)
    if(!g.hasAttribute('color'))g.setAttribute('color',new T.BufferAttribute(
      new Float32Array(g.getAttribute('position').count*3).fill(1),3))
  }
  const {clusters,coarse,distant}=surfaceVariants(shapes)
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
      // Deck boards, step risers and retaining blocks must stay solid
      // even when the camera is looking past a higher step downhill.
      bool fixedSurface=tissue.z>20.5 && tissue.z<23.5;
      if(walking && !fixedSurface && t<1.11 && t>0.0 && gardenPoint.y>dog.y+.65){
        float radius=mix(1.8,4.2,min(1.,t*1.27));
        float fade=smoothstep(radius,radius+2.75,length(p-t*sight));
        if(fade < fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984))))discard;
      }`)
  }
  const grain=grainTexture(),wind={value:0}
  const surfaces=surfaceSamples(),sprays=leafSprays(wind)
  detailMaterial(mat,grain,wind,surfaces)
  const temp=new T.Object3D(), up=new T.Vector3(0,1,0), d=new T.Vector3()
  let base:number|undefined
  function level<R>(height:number,build:()=>R){
    const prior=base
    base=height
    try{return build()}finally{base=prior}
  }
  const land=(x:number,z:number)=>base??grade(x,z)
  // One-off curved surfaces (e.g. a printed plant label) share the
  // terrain datum and are disposed during the scene traversal in walk.
  function place(mesh:T.Mesh,x:number,y:number,z:number){
    mesh.position.set(x,land(x,z)+y,z)
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  let seed=61222
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // A close-up can gain hundreds of leaves without rearranging the rest
  // of the grounds on the next visit.
  function seeded(start:number,draw:()=>void){
    const previous=seed
    seed=start
    try{draw()}finally{seed=previous}
  }
  function part(type:Shape,c:number,x:number,y:number,z:number,w:number,h:number,l:number,
    yaw=0,pitch=0,roll=0,aim?:T.Vector3,absolute=false){
    const grid=clusters.has(type)?51:type==='bud'?64:coarse[type]?102:155
    const key=type+Math.floor(x/grid)+'/'+Math.floor(z/grid)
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
    part(Math.max(r,h,l)>.97?'crown':'round',c,x,y,z,r,h,l,rand()*6)
  function bar(c:number,a:XYZ,b:XYZ,r:number,taper=false){
    const ya=a[1]+land(a[0],a[2]),yb=b[1]+land(b[0],b[2])
    d.set(b[0]-a[0],yb-ya,b[2]-a[2])
    const h=d.length()
    part(taper?'twig':'pole',c,(a[0]+b[0])/2,(ya+yb)/2,(a[2]+b[2])/2,r,h,r,0,0,0,d.normalize(),true)
  }
  function limb(c:number,a:XYZ,b:XYZ,r:number){
    const ya=a[1]+land(a[0],a[2]),yb=b[1]+land(b[0],b[2])
    d.set(b[0]-a[0],yb-ya,b[2]-a[2])
    const h=d.length()
    part('limb',c,(a[0]+b[0])/2,(ya+yb)/2,(a[2]+b[2])/2,r,h+r*.53,r,0,0,0,d.normalize(),true)
  }
  function cinnamon(c:number,a:XYZ,b:XYZ,r:number){
    const ya=a[1]+land(a[0],a[2]),yb=b[1]+land(b[0],b[2])
    d.set(b[0]-a[0],yb-ya,b[2]-a[2])
    const h=d.length()
    part('cinnamon',c,(a[0]+b[0])/2,(ya+yb)/2,(a[2]+b[2])/2,r,h+r*.572,r,0,0,0,d.normalize(),true)
  }
  function beam(c:number,a:XYZ,b:XYZ,w:number,h:number){
    const ya=a[1]+land(a[0],a[2]),yb=b[1]+land(b[0],b[2])
    d.set(b[0]-a[0],yb-ya,b[2]-a[2])
    part('box',c,(a[0]+b[0])/2,(ya+yb)/2,(a[2]+b[2])/2,w,h,d.length()+.08,
      Math.atan2(d.x,d.z),-Math.atan2(d.y,Math.hypot(d.x,d.z)),0,undefined,true)
  }
  function leaf(c:number,x:number,y:number,z:number,w:number,h:number,yaw:number,bend:number,shape?:'leaf'|'herb'|'lance'|'strawberry'){
    const profile=shape??(h>3.2*w?'lance':w>.88*h?'herb':'leaf')
    part(profile,c,x,y,z,w,h,h*.52,yaw,bend)
  }
  // Store the exact world center of a photographed subject as it grows.
  // The map still marks its bed, independent of the camera's focal point.
  // Tall, narrow subjects need less horizontal space. Keep the eye
  // inside the surrounding plants instead of backing into a hedge on phones.
  const details=new Map<string,{center:T.Vector3,span:number,yaw:number,pitch:number,clear:number,aspect:number}>()
  function frame(id:string,x:number,y:number,z:number,span:number,yaw=0,pitch=.32,clear=.517,aspect=.81){
    details.set(id,{center:new T.Vector3(x,y+land(x,z),z),span,yaw,pitch,clear,aspect})
  }
  const cells:{mesh:T.InstancedMesh,type:Shape,limit:number,near:number}[]=[]
  function showNearby(x:number,z:number){
    for(const {mesh,type,limit,near} of cells){
      const {center,radius}=mesh.boundingSphere!
      const d=(x-center.x)**2+(z-center.z)**2
      mesh.visible=d<(limit+radius)**2
      if(!mesh.visible)continue
      const far=clusters.has(type)?111:type==='bud'?84:167
      mesh.geometry=distant[type]&&d>far*far?distant[type]:coarse[type]&&d>near*near?coarse[type]:shapes[type]
    }
  }
  function dispose(){
    grain.dispose()
    for(const texture of Object.values(surfaces))texture.dispose()
    for(const g of new Set([...Object.values(shapes),...Object.values(coarse),...Object.values(distant)]))g.dispose()
    for(const spray of Object.values(sprays)){spray.map?.dispose();spray.dispose()}
    mat.dispose()
  }
  function finish(){
    for(const b of batches.values()){
      const surface=b.type==='bough'||b.type==='needles'||b.type==='lichen'||b.type==='fork'?sprays[b.type]:mat
      const m=new T.InstancedMesh(shapes[b.type],surface,b.matrices.length)
      b.matrices.forEach((mx,i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,b.colors[i])})
      m.computeBoundingSphere()
      const limit=['lion','orchid','petal','ray','bud','spoon','lily','fall','standard','star','coin','heart','berry','tomato','pepper'].includes(b.type)?107:
        b.type==='grass'?(m.boundingSphere!.center.z<248?374:116):clusters.has(b.type)?168:b.type==='iron'?151:380
      const near=clusters.has(b.type)?51:b.type==='bud'?53:Math.max(54,m.boundingSphere!.radius+14)
      cells.push({mesh:m,type:b.type,limit,near})
      m.castShadow=b.type!=='pad'
      m.receiveShadow=true
      scene.add(m)
    }
    batches.clear()
  }
  return {dispose,details,frame,place,grain,wind,surfaces,seeded,level,part,box,ball,bar,limb,cinnamon,beam,leaf,rand,finish,showNearby,walking,subject,clearRadius}
}
export type Parts=ReturnType<typeof gardenParts>
