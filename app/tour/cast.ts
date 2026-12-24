import * as T from 'three'

// The large sun map is cached while Figment moves. Render just the
// articulated subjects into a small local map, using that same sun.
// Keep the soft contact planes out of both maps.
export function movingSubject(group:T.Object3D){
  group.traverse(child=>{
    if(!(child instanceof T.Mesh)||child.userData.contact)return
    child.castShadow=false
    child.layers.enable(1)
  })
}

export function movingLight(renderer:T.WebGLRenderer,sun?:T.DirectionalLight){
  const pixels=320
  const eye=new T.OrthographicCamera()
  eye.layers.set(1)
  const offset=new T.Vector3(),aim=new T.Vector3()
  const surface=new T.Matrix4()
  const toCaster=new T.Matrix4(),toGarden=new T.Matrix4()
  const depth=new T.DepthTexture(pixels,pixels,T.UnsignedIntType)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const target=new T.WebGLRenderTarget(pixels,pixels,{depthTexture:depth})
  const opaque=new T.MeshDepthMaterial({colorWrite:false,side:T.DoubleSide})
  const uniforms={
    casterDepth:{value:null as T.DepthTexture|null},gardenDepth:{value:null as T.DepthTexture|null},
    localSun:{value:toCaster},gardenSun:{value:toGarden},sunlight:{value:0}
  }
  function update(scene:T.Scene,camera:T.Camera,center?:T.Vector3,r=8){
    const base=sun?.shadow.map?.depthTexture
    uniforms.sunlight.value=0
    if(!sun||!base?.compareFunction||!center)return
    // Fit the map to a wing, a complete bird or the whole dog.
    aim.copy(center)
    offset.subVectors(sun.position,sun.target.position).setLength(3*r)
    eye.position.addVectors(aim,offset)
    eye.lookAt(aim)
    eye.left=eye.bottom=-r
    eye.right=eye.top=r
    eye.near=.08*r
    eye.far=6*r
    eye.updateProjectionMatrix()
    const override=scene.overrideMaterial
    try{
      scene.overrideMaterial=opaque
      renderer.setRenderTarget(target)
      renderer.render(scene,eye)
    }finally{
      scene.overrideMaterial=override
      renderer.setRenderTarget(null)
    }
    // Carry the full inverse projection, including the player's offset
    // and portrait framing, through to both depth lookups.
    surface.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    toCaster.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse).multiply(surface)
    toGarden.multiplyMatrices(sun.shadow.matrix,surface)
    uniforms.casterDepth.value=depth
    uniforms.gardenDepth.value=base
    uniforms.sunlight.value=sun.intensity/3.07
  }
  return {uniforms,update,dispose(){opaque.dispose();target.dispose()}}
}

export const movingShade=`
  uniform sampler2DShadow casterDepth,gardenDepth;
  uniform mat4 localSun,gardenSun;
  uniform float sunlight;
  vec3 movingShadow(vec3 lit,float depth){
    if(sunlight<=0.)return lit;
    vec4 clip=vec4(2.*pos-1.,depth*2.-1.,1.);
    vec4 hit=localSun*clip;
    vec3 q=.5+.5*hit.xyz/hit.w;
    vec3 edge=min(q,1.-q);
    float inside=min(edge.x,min(edge.y,edge.z));
    if(inside<.003)return lit;
    // Depth comparison is bilinear. Five offset taps soften the edge,
    // especially across the grain on the light planks under her feet.
    q.z-=.00287;
    vec3 d=vec3(.00421,.00247,0.);
    float shade=1.-.2*(texture(casterDepth,q)+texture(casterDepth,q+d)+
      texture(casterDepth,q-d)+texture(casterDepth,q+vec3(-d.y,d.x,0.))+
      texture(casterDepth,q+vec3(d.y,-d.x,0.)));
    if(shade<=.001)return lit;
    vec4 ray=gardenSun*clip;
    vec3 p=ray.xyz/ray.w;
    float clear=texture(gardenDepth,p-vec3(0.,0.,.00069));
    // Under tree cover or the eaves, most of the direct beam is
    // already missing. Only a little scattered light is intercepted.
    float loss=(.118+.492*clear*sunlight)*smoothstep(.003,.091,inside)*shade;
    return lit*(1.-loss*vec3(1.037,1.,.909));
  }
`
