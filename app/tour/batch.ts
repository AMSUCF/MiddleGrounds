import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {redFlower} from './tubular'
import {bananaFinger,gardenHeron,pottingBag,strawberry,fleshyFruit,carambola,lionTube,orchidPetal} from './specimens'
import {coordinates,detailMaterial,grainTexture,openBin,planter,surfaceSamples} from './surfaces'
import {surfaceVariants} from './distance'
import {sprayMesh,leafSprays} from './sprays'
import {grade} from './grounds'
import {houseRoof} from './facade'
import {antler,blade,palmBoot,gingerBract,specimenLeaf,broadPetal,type DetailLeaf,fan,bananaLeaf,lilyPad,rayPetal,corolla,leafDisk,waterPetal} from './leaves'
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
    salvia:redFlower(true),scarlet:redFlower(false),ember:redFlower(false,true,true),sheath:gingerBract(),lion:lionTube(),orchid:orchidPetal(),finger:bananaFinger(),drupe:new T.SphereGeometry(1,13,10),starfruit:carambola(),iron:gardenHeron(),berry:strawberry(),tomato:fleshyFruit(),pepper:fleshyFruit(true),
    ivory:waterPetal(),lily:corolla('lily'),fall:corolla('fall'),standard:corolla('standard'),spoon:corolla('spoon'),star:corolla('star'),
    pentas:specimenLeaf('pentas'),toothed:specimenLeaf('toothed'),wax:specimenLeaf('wax'),
    velvet:specimenLeaf('velvet'),spiral:specimenLeaf('spiral'),heartleaf:specimenLeaf('heartleaf'),
    camellia:broadPetal('camellia'),violet:broadPetal('violet'),princess:broadPetal('princess'),saucer:broadPetal('saucer'),
    coin:leafDisk(),heart:leafDisk(true),bud:new T.SphereGeometry(1,13,10),
    cinnamon:new T.CylinderGeometry(.842,1,1,16),antler:antler(),
    bough:sprayMesh(),sprig:sprayMesh(),needles:sprayMesh(),fork:sprayMesh(),lichen:sprayMesh(true),
    insert:new T.CylinderGeometry(1,1,1,48),water:new T.CylinderGeometry(1,1,1,48),
    basin:new T.LatheGeometry([[0,-.5],[.32,-.48],[.68,-.29],[.92,.06],[.983,.334],[1,.443],[.991,.481],
      [.969,.5],[.94,.493],[.921,.458],[.909,.27],[.838,.13],[.74,.089],[.356,.062],[.296,.083],[0,.082]]
      .map(([x,y])=>new T.Vector2(x,y)),48),
    loam:new T.BoxGeometry(),soil:new T.CylinderGeometry(1,1,1,24),bag:pottingBag(),siding:new T.BoxGeometry(),galvanized:new T.BoxGeometry(),
    raffia:new T.SphereGeometry(1,18,13),plaid:new T.SphereGeometry(1,22,14),
    rim:new T.TorusGeometry(1,.119,12,48),boulder:weatheredRock(),
    painted:new RoundedBoxGeometry(1,1,1,1,.048),brick:new RoundedBoxGeometry(1,1,1,1,.052),rock:new T.IcosahedronGeometry(1,1),
    limb:new T.CylinderGeometry(.672,1,1,9,1),plank:new T.BoxGeometry(),pane:new T.BoxGeometry(),shingle:new T.BoxGeometry(),hip:houseRoof(),
    bark:trunk(),ray:rayPetal(),box:new T.BoxGeometry(),petal:new T.SphereGeometry(1,7,4),round:new T.IcosahedronGeometry(1,0),
    pole:new T.CylinderGeometry(1,1,1,8),twig:new T.CylinderGeometry(.58,1,1,5,1,true),
    bin:openBin(),pot:planter(),crown:new T.IcosahedronGeometry(1,1),grass:blade(true),fan:fan(),palm:fan(true),boot:palmBoot(),banana:bananaLeaf(),pad:lilyPad(),
    pinna:blade(false,'pinna'),lance:blade(false,'lance'),herb:blade(false,'herb'),strawberry:specimenLeaf('strawberry'),
    cone:new T.ConeGeometry(1,1,9),leaf:blade(),disc:new T.CylinderGeometry(1,1,1,16)
  }
  type Shape=keyof typeof shapes
  for(const [name,g] of Object.entries(shapes)){
    coordinates(g,name)
    if(!g.hasAttribute('color'))g.setAttribute('color',new T.BufferAttribute(
      new Float32Array(g.getAttribute('position').count*3).fill(1),3))
  }
  const {clusters,coarse,distant,medium}=surfaceVariants(shapes)
  const delicate=new Set(['bud','petal','drupe','salvia','scarlet','ember','berry','tomato','pepper','starfruit','pot','bag'])
  const batches=new Map<string,{type:Shape,matrices:T.Matrix4[],colors:T.Color[]}>()
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const walking={value:true}
  // Only the instanced garden is clipped for macro views. Individual
  // animals and their flowers render with their own, uncut materials.
  const clearRadius={value:0}
  // Vector4 defaults to w = 1. Start with zero clearance so a camera
  // facing the map origin cannot cut a hole through the scene.
  const subject={value:new T.Vector4(0,0,0,0)}
  mat.onBeforeCompile=shader=>{
    shader.uniforms.walking=walking
    shader.uniforms.clearRadius=clearRadius
    shader.uniforms.subject=subject
    shader.uniforms.dog={value:player}
    shader.vertexShader='varying vec3 gardenPoint; varying float clippedRoot; uniform float clearRadius;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      gardenPoint=(modelMatrix * instanceMatrix * vec4(transformed,1.0)).xyz;
      // A leaf tip or a split palm boot must never hang in midair after
      // its attachment point has passed through the close-up clearance.
      clippedRoot=0.;
      if(clearRadius>6. && ((surfaceKind.z>.5&&surfaceKind.z<5.5)||surfaceKind.z==27.5)){
        vec3 anchor=(modelMatrix*instanceMatrix[3]).xyz-cameraPosition;
        clippedRoot=1.-step(clearRadius*clearRadius,dot(anchor,anchor));
      }
    `)
    shader.fragmentShader='varying float clippedRoot; uniform vec4 subject; uniform float clearRadius; uniform bool walking; uniform vec3 dog; varying vec3 gardenPoint;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      vec3 sight=dog+vec3(0.,4.,0.)-cameraPosition;
      vec3 p=gardenPoint-cameraPosition;
      if(clippedRoot>.5 || (clearRadius>0. && dot(p,p)<clearRadius*clearRadius))discard;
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
        // A blade grazing the lens can fill half of a wide frame while
        // the dog is still visible. Include the whole front of the lens
        // only for the nearby foliage, leaving the rail and ground intact.
        bool flexible=(tissue.z>.5&&tissue.z<5.5)||tissue.z==13.||tissue.z==20.;
        if(flexible)fade=min(fade,smoothstep(7.164,9.747,length(p)));
        if(fade < fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984))))discard;
      }`)
  }
  const grain=grainTexture(),wind={value:0}
  const surfaces=surfaceSamples(),sprays=leafSprays(wind,walking,player,clearRadius)
  detailMaterial(mat,grain,wind,surfaces)
  const temp=new T.Object3D(), up=new T.Vector3(0,1,0), d=new T.Vector3()
  let base:number|undefined
  function level<R>(height:number,build:()=>R){
    const prior=base
    base=height
    try{return build()}finally{base=prior}
  }
  // Work in the object's own drawing plane, then batch in world space.
  // A positive plan angle turns +x toward +z (opposite Three's y rotation).
  // Bars, loose meshes, macro cameras and their focus points travel together.
  type Placement={u:number,v:number,c:number,s:number,turn:number,rise:number}
  let site:Placement|undefined
  function local(x:number,z:number,degrees:number,build:()=>void,fromX=0,fromZ=0,rise=0){
    const prior=site,a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
    const u=x-c*fromX+s*fromZ,v=z-s*fromX-c*fromZ
    site=prior?{u:prior.u+prior.c*u-prior.s*v,v:prior.v+prior.s*u+prior.c*v,
      c:Math.cos(a+prior.turn),s:Math.sin(a+prior.turn),turn:a+prior.turn,rise:prior.rise+rise}:
      {u,v,c,s,turn:a,rise}
    try{build()}finally{site=prior}
  }
  const land=(x:number,z:number)=>site?(base??grade(site.u+site.c*x-site.s*z,site.v+site.s*x+site.c*z))+site.rise:base??grade(x,z)
  function position(dest:T.Vector3,x:number,y:number,z:number){
    if(site)dest.set(site.u+site.c*x-site.s*z,y,site.v+site.s*x+site.c*z)
    else dest.set(x,y,z)
    return dest
  }
  // One-off curved surfaces (e.g. a printed plant label) share the
  // terrain datum and are disposed during the scene traversal in walk.
  function place(mesh:T.Mesh,x:number,y:number,z:number){
    position(mesh.position,x,land(x,z)+y,z)
    if(site)mesh.rotateOnWorldAxis(up,-site.turn)
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  let seed=61222
  function reseed(start:number){seed=start}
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
    const grid=delicate.has(type)?42:clusters.has(type)?46:coarse[type]?91:155
    const pos=position(temp.position,x,absolute?y:y+land(x,z),z)
    const key=type+Math.floor(pos.x/grid)+'/'+Math.floor(pos.z/grid)
    if(!batches.has(key))batches.set(key,{type,matrices:[],colors:[]})
    const b=batches.get(key)!
    temp.scale.set(w,h,l)
    if(aim){
      temp.quaternion.setFromUnitVectors(up,aim)
      if(site)temp.rotateOnWorldAxis(up,-site.turn)
    }else temp.rotation.set(pitch,yaw-(site?.turn??0),roll,'YXZ')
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
  function leaf(c:number,x:number,y:number,z:number,w:number,h:number,yaw:number,bend:number,shape?:'leaf'|'herb'|'lance'|'strawberry'|DetailLeaf){
    const profile=shape??(h>3.2*w?'lance':w>.88*h?'herb':'leaf')
    part(profile,c,x,y,z,w,h,h*.52,yaw,bend)
  }
  // Store the exact world center of a photographed subject as it grows.
  // The map still marks its bed, independent of the camera's focal point.
  // Tall, narrow subjects need less horizontal space. Keep the eye
  // inside the surrounding plants instead of backing into a hedge on phones.
  const details=new Map<string,{center:T.Vector3,span:number,yaw:number,pitch:number,clear:number,aspect:number,tele:number}>()
  function frame(id:string,x:number,y:number,z:number,span:number,yaw=0,pitch=.32,clear=.517,aspect=.81,tele=1){
    details.set(id,{center:position(new T.Vector3(),x,y+land(x,z),z),span,yaw:yaw-(site?.turn??0),pitch,clear,aspect,tele})
  }
  const cells:{mesh:T.InstancedMesh,type:Shape,limit:number,near:number}[]=[]
  function showNearby(x:number,z:number,study=false){
    for(const {mesh,type,limit,near} of cells){
      const {center,radius}=mesh.boundingSphere!
      const d=(x-center.x)**2+(z-center.z)**2
      mesh.visible=d<(limit+radius)**2
      if(!mesh.visible)continue
      const far=clusters.has(type)?113:delicate.has(type)?81:164
      // Preserve the measured outlines while walking. Small crimps in
      // a petal or pits on a strawberry only resolve in the macro view.
      const fine=study?near:near*.641
      mesh.geometry=distant[type]&&d>far*far?distant[type]:
        coarse[type]&&d>near*near?coarse[type]:
        medium[type]&&(!study&&shapes[type].userData.columns||d>fine*fine)?medium[type]:shapes[type]
    }
  }
  function dispose(){
    grain.dispose()
    for(const texture of Object.values(surfaces))texture.dispose()
    for(const g of new Set([...Object.values(shapes),...Object.values(medium),...Object.values(coarse),...Object.values(distant)]))g.dispose()
    for(const spray of Object.values(sprays)){spray.map?.dispose();spray.dispose()}
    mat.dispose()
  }
  // Thin only blades that grow through an open flower or fruit. Do this
  // once, in world space. The same outline then casts the shadow and
  // remains intact as the visitor orbits or passes the plant on foot.
  const envelopes:[string,number,number,number][]=[
    ['yellow-heads',3.345,-.813,5.338],['gargoyle',4.32,-.153,4.441],['camellia-frog',5.17,.13,4.049],['figure',3.45,-1.57,3.643],
    ['camellia',1.78,.28,1.44],['purple-stars',.861,.174,.427],
    ['daisy',3.697,-.16,1.867],['pentas',1.4,-.136,.729],['cream-pink',.818,-.14,.48],
    ['purple-fans',2.32,.154,1.713],['princess',2.318,.514,1.632],
    ['beautyberry',.96,.083,.91],['fruit-truss',1.34,.01,1.73],
    ['ripe-berry',.898,-.813,.955],['lobed',.879,.29,1.53],['ginger',.79,.241,1.36],['buddha',2.321,.421,1.609],
    ['moon-orchid',1.31,.132,1.594],['white-cluster',1.683,.077,.96],['lavender-buds',.849,.534,.348]
  ]
  function finish(){
    const blooms=envelopes.flatMap(([id,r,lift,h])=>{
      const center=details.get(id)?.center
      return center?[{x:center.x,y:center.y+lift,z:center.z,r,h}]:[]
    })
    const camellia=details.get('camellia')?.center
    if(camellia)blooms.push({x:camellia.x+.841,y:camellia.y-2.264,z:camellia.z+1.215,r:1.391,h:1.387})
    const fruit=details.get('ripe-berry')?.center
    if(fruit)blooms.push({x:fruit.x+.811,y:fruit.y-1.039,z:fruit.z,r:.83,h:.764})
    // The five star fruits lean away from each other. Keep nearby
    // foliage outside the actual cluster, including the ones behind it.
    for(const b of batches.values())if(b.type==='starfruit'){
      for(const {elements:m} of b.matrices){
        const r=Math.hypot(m[0],m[1],m[2]),h=Math.hypot(m[4],m[5],m[6])
        blooms.push({x:m[12],y:m[13],z:m[14],r:r*1.31,h:h*1.054})
      }
    }
    const sample=new T.Vector3()
    function shorten(matrix:T.Matrix4,blade:T.BufferAttribute|T.InterleavedBufferAttribute,columns:number){
      const m=matrix.elements
      const radius=Math.hypot(m[4],m[5],m[6])+Math.hypot(m[8],m[9],m[10])+3
      for(const {x,y,z,r,h} of blooms){
        if(Math.abs(m[12]-x)>radius||Math.abs(m[14]-z)>radius||Math.abs(m[13]-y)>radius)continue
        for(let j=columns;j<blade.count;j++){
          sample.fromBufferAttribute(blade,j).applyMatrix4(matrix)
          if(((sample.x-x)**2+(sample.z-z)**2)/(r*r)+(sample.y-y)**2/(h*h)>1)continue
          const scale=Math.max(.108,(Math.floor(j/columns)-.61)/(blade.count/columns-1))
          matrix.scale(sample.setScalar(scale))
          break
        }
      }
    }
    for(const b of batches.values()){
      if(clusters.has(b.type)){
        const shape=shapes[b.type]
        const columns=b.type==='grass'?2:shape.userData.columns??3
        for(const matrix of b.matrices){
          const v=matrix.elements
          // The small climber is intentionally wound through the hand.
          if(b.type==='heartleaf'&&Math.hypot(v[12]-470,v[14]-509)<7.672)continue
          if((b.type==='wax'||b.type==='leaf')&&Math.hypot(v[12]-779,v[14]-549)<6.804)continue
          shorten(matrix,shape.attributes.position,columns)
        }
      }
      const surface=b.type==='bough'||b.type==='sprig'||b.type==='needles'||b.type==='lichen'||b.type==='fork'?sprays[b.type]:mat
      const m=new T.InstancedMesh(shapes[b.type],surface,b.matrices.length)
      m.name=b.type
      b.matrices.forEach((mx,i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,b.colors[i])})
      m.computeBoundingSphere()
      // Clipping a trunk before its crown (or vice versa) exposes the
      // horizon behind the curve of the street. Keep these low-detail
      // silhouettes through the haze. Interior beds still cull locally.
      const center=m.boundingSphere!.center
      const skyline=b.type==='hip'||b.type==='shingle'||(b.type==='bough'||b.type==='limb'||b.type==='lichen'||b.type==='box')&&
        (center.z>1174||center.x<213||center.x>947)
      const limit=skyline?784:['raffia','plaid','lion','orchid','salvia','scarlet','ember','sheath','petal','ray','bud','spoon','ivory','lily','fall','standard','star','camellia','violet','princess','saucer','coin','heart','berry','tomato','pepper'].includes(b.type)?107:
        b.type==='grass'?(m.boundingSphere!.center.z<248?374:116):clusters.has(b.type)?168:b.type==='iron'?151:380
      const near=clusters.has(b.type)?46:delicate.has(b.type)?41:
        b.type==='twig'?58:b.type==='pole'?69:b.type==='fan'?63:Math.max(58,m.boundingSphere!.radius+11)
      cells.push({mesh:m,type:b.type,limit,near})
      m.castShadow=b.type!=='pad'
      m.receiveShadow=true
      scene.add(m)
    }
    batches.clear()
  }
  return {dispose,details,frame,place,grain,wind,surfaces,seeded,reseed,level,local,part,box,ball,bar,limb,cinnamon,beam,leaf,rand,finish,showNearby,walking,subject,clearRadius}
}
export type Parts=ReturnType<typeof gardenParts>
