import * as T from 'three'

// The two lenses can be on opposite sides of a bed or a screen. Cut
// between their actual lines of sight, keeping the outgoing frame on
// the GPU for a brief dissolve. No readback or second WebGL context.
export function dissolve(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.Camera){
  const size=new T.Vector2()
  const camera2d=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const layer=new T.Scene()
  const material=new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,
    uniforms:{previous:{value:null},alpha:{value:0}},
    vertexShader:`varying vec2 pos;
      void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 pos;
      uniform sampler2D previous;
      uniform float alpha;
      void main(){gl_FragColor=vec4(texture2D(previous,pos).rgb,alpha);}`
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
  quad.frustumCulled=false
  layer.add(quad)
  let start=-Infinity,texture:T.FramebufferTexture|undefined
  function cancel(){
    start=-Infinity
  }
  function capture(t:number,present?:()=>void){
    renderer.getDrawingBufferSize(size)
    if(!texture||texture.image.width!==size.x||texture.image.height!==size.y){
      texture?.dispose()
      texture=new T.FramebufferTexture(size.x,size.y)
      material.uniforms.previous.value=texture
    }
    // Reuse the outgoing color and depth, including focus and contact
    // shadows. Drawing the current garden again can change a moving bird.
    if(present)present()
    else renderer.render(scene,camera)
    renderer.copyFramebufferToTexture(texture)
    start=t
  }
  function blend(t:number){
    const f=(t-start)/.61
    if(f<0||f>=1)return
    material.uniforms.alpha.value=1-f*f*(3-2*f)
    renderer.autoClear=false
    renderer.render(layer,camera2d)
    renderer.autoClear=true
  }
  return {capture,blend,cancel,dispose(){
    texture?.dispose();material.dispose();quad.geometry.dispose()
  }}
}
