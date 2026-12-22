import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {boards,dockY,waterY,onDock,onWater} from './grounds'
import type {Parts} from './batch'

export function lake(scene:T.Scene,{part,rand,box}:Parts){
  const outline=new T.Shape(boards.slice(0,-1).map(([x,z])=>new T.Vector2(x,-Math.min(260,z))))
  // Open water runs through the middle of the covered slip.
  outline.holes.push(new T.Path([new T.Vector2(764,-64),new T.Vector2(806,-64),
    new T.Vector2(806,-146),new T.Vector2(764,-146)]))
  const timber=new T.MeshLambertMaterial({color:0xdcc9b5})
  timber.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 board;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n board=position.xy;')
    shader.fragmentShader='varying vec2 board;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p = board.y > -96. ? board.yx : board;
      vec2 tile = p / vec2(14.,2.32);
      float row=floor(tile.y);
      float edge=abs(fract(tile.y)-.5);
      float grain=sin(p.y*25.+sin(p.x*.37+row));
      float shading=.93+.12*fract(row*.618)+grain*.018;
      float seam=smoothstep(.47-fwidth(tile.y)*.5,.49+fwidth(tile.y)*.5,edge);
      float bolt=length((fract(tile)-.5)*vec2(14.,2.32));
      diffuseColor.rgb *= shading*(1.-.77*seam)*(.48+.52*smoothstep(.055,.105,bolt));
    `)
  }
  const planks=new T.Mesh(new T.ShapeGeometry(outline),timber)
  planks.rotation.x=-Math.PI/2;planks.position.y=dockY
  planks.receiveShadow=true
  scene.add(planks)

  // Close the exposed edge of the ground between the bank and the water.
  // Trace the same shoreline used for collision and the ground cutout.
  const lip=new T.BufferGeometry(),vertices:number[]=[],indices:number[]=[]
  for(let x=0;x<=1120;x+=2){
    let low=0,high=275
    for(let j=0;j<11;j++){
      const mid=(low+high)/2
      if(onWater(x,mid))low=mid
      else high=mid
    }
    const n=vertices.length/3
    vertices.push(x,0,high+.1,x,waterY-.2,low-1.9)
    if(n&&!onDock(x,high))indices.push(n-2,n-1,n,n-1,n+1,n)
  }
  lip.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  lip.setIndex(indices)
  lip.computeVertexNormals()
  const bank=new T.Mesh(lip,new T.MeshLambertMaterial({color:0x56472e,side:T.DoubleSide}))
  bank.receiveShadow=true
  scene.add(bank)
  for(const x of [702,741])box(0x594532,x,-3.5,249,.62,7,22)
  box(0x594532,722,-4.9,260,39,4.4,.42)

  const surface=new Reflector(new T.PlaneGeometry(1120,460),{
    textureWidth:512,textureHeight:384,multisample:0,
    shader:{
      name:'Lake',
      uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},clock:{value:0}},
      vertexShader:`
        uniform mat4 textureMatrix;
        varying vec4 reflected;
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          reflected=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform float clock;
        varying vec4 reflected;
        varying vec3 world;
        void main(){
          vec2 p=world.xz;
          vec2 undulation=sin(p*vec2(.65,2.4)+clock*.7+sin(p.yx*vec2(.42,.21)+clock));
          vec2 uv=reflected.xy/reflected.w;
          vec3 sky=texture2D(tDiffuse,clamp(uv+undulation*vec2(.0014,.0022),0.,1.)).rgb;
          float distant=1.-abs(normalize(cameraPosition-world).y);
          float blue=1.-smoothstep(-80.,130.,p.y);
          vec3 base=mix(vec3(.021,.035,.023),vec3(.13,.28,.4),blue);
          float fresnel=.21+.57*pow(distant,3.);
          gl_FragColor=vec4(mix(base,sky,fresnel)+.008*undulation.y,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }
  })
  surface.getRenderTarget().texture.type=T.UnsignedByteType
  surface.rotation.x=-Math.PI/2
  surface.position.set(560,waterY,70)
  scene.add(surface)
  // Reflections are only needed near the bank. Reuse the last projection
  // between updates instead of rendering the garden twice on every frame.
  const reflect=surface.onBeforeRender.bind(surface)
  let last=-Infinity
  surface.onBeforeRender=(...args)=>{
    const now=performance.now()
    if(now-last<90)return
    last=now
    const material=surface.material as T.ShaderMaterial
    material.uniforms.clock.value=now*.001
    reflect(...args)
  }
  for(let i=0;i<152;i++){
    const a=455+rand()*436,b=-51+rand()*302
    for(let j=0;j<11;j++){
      const x=a+rand()*28,z=b+rand()*22
      if(!onWater(x,z)||onDock(x,z))continue
      const r=.84+rand()*2.07
      part('pad',[0x738643,0x889b50,0xadb666,0x92a45f][j%4],x,waterY+.04+rand()*.08,z,r,1,r*.97,rand()*6.28)
    }
  }
  return {
    visible:(z:number)=>{surface.visible=z<485},
    dispose:()=>surface.dispose()
  }
}
