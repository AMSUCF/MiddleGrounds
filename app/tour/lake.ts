import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {boards,dockY,waterY,shoreline,grade,onDock,onWater} from './grounds'
import {sunlight} from './surfaces'
import {shorelineLight} from './sky'
import type {Parts} from './batch'

export function lake(scene:T.Scene,{part,rand,box,grain,wind,surfaces}:Parts){
  const outline=new T.Shape(boards.map(([x,z])=>new T.Vector2(x,-z)))
  // Open water runs through the middle of the covered slip.
  outline.holes.push(new T.Path([new T.Vector2(764,-64),new T.Vector2(806,-64),
    new T.Vector2(806,-146),new T.Vector2(764,-146)]))
  const timber=new T.MeshLambertMaterial({color:0xd1bfb5})
  timber.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 board;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n board=position.xy;')
    shader.uniforms.grain={value:grain}
    shader.uniforms.breeze=wind
    shader.uniforms.woodFiber={value:surfaces.woodFiber}
    shader.fragmentShader=sunlight+'uniform sampler2D woodFiber; varying vec2 board;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p = board.y > -96. ? board.yx : board;
      vec2 tile = p / vec2(13.86,2.32);
      float row=floor(tile.y);
      float edge=abs(fract(tile.y)-.5);
      vec4 fleck=texture2D(grain,p*vec2(.016,.141)+vec2(.11*row,0.));
      vec4 streak=texture2D(grain,p*vec2(.0082,.328)+vec2(0.,.013*fleck.g));
      float timberGrain=sin(p.y*28.+.78*sin(p.x*.231+row)+11.*fleck.r);
      float groove=smoothstep(.624,.802,streak.b*.88+.24*fleck.g);
      float fiber=texture2D(woodFiber,p*vec2(.059,.162)+vec2(.384*row,.381*row)).r;
      float shading=.54+.448*fiber+.135*fract(row*.618)+timberGrain*.023+.168*fleck.g+.102*fleck.a-.238*groove;
      float aa=min(.079,fwidth(tile.y)*.5);
      float seam=smoothstep(.471-aa,.492+aa,edge);
      float highlight=.164*(1.-smoothstep(.0,.029+aa,abs(.455-edge)));
      vec2 local=abs(fract(tile)-.5)*vec2(13.86,2.32);
      float bolt=length(local-vec2(0.,.684));
      float rim=1.-smoothstep(.02,.043,abs(bolt-.088));
      float metal=.318+.682*smoothstep(.06,.083+fwidth(bolt)*.43,bolt);
      diffuseColor.rgb *= (shading+highlight+.18*rim)*(1.-.836*seam)*metal;
      diffuseColor.rgb *= mix(1.,shadeAt(vec3(board.x,0.,-board.y)),.48);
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
    const high=shoreline(x),n=vertices.length/3
    vertices.push(x,grade(x,high+1.6),high+1.6,x,waterY-.29,high-1.8)
    if(n&&!onDock(x,high))indices.push(n-2,n-1,n,n-1,n+1,n)
  }
  lip.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  lip.setIndex(indices)
  lip.computeVertexNormals()
  const bank=new T.Mesh(lip,new T.MeshLambertMaterial({color:0x56472e,side:T.DoubleSide}))
  bank.receiveShadow=true
  scene.add(bank)
  box(0x534331,703,dockY-2.58,247,76,5.18,.49)
  const surface=new Reflector(new T.PlaneGeometry(2650,1630),{
    textureWidth:512,textureHeight:384,multisample:0,
    shader:{
      name:'Lake',
      uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},clock:wind,textureGrain:{value:null},vista:{value:null}},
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
        ${shorelineLight}
        uniform sampler2D tDiffuse, textureGrain;
        uniform float clock;
        varying vec4 reflected;
        varying vec3 world;
        void main(){
          vec2 p=world.xz;
          vec4 swells=texture2D(textureGrain,p*vec2(.009,.037)+vec2(.005,-.011)*clock);
          vec4 wakes=texture2D(textureGrain,p*vec2(-.018,.081)+vec2(-.012,.013)*clock);
          vec2 undulation=sin(p*vec2(.65,2.4)+clock*.7+sin(p.yx*vec2(.42,.21)+clock));
          vec2 d=undulation*.44+3.*(swells.gb-.5)+1.98*(wakes.gb-.5);
          vec2 uv=reflected.xy/reflected.w;
          vec3 sky=texture2D(tDiffuse,clamp(uv+d*vec2(.0026,.0054),0.,1.)).rgb;
          vec3 view=normalize(cameraPosition-world);
          float distant=1.-abs(view.y);
          float blue=1.-smoothstep(-30.,198.,p.y);
          vec3 base=mix(vec3(.013,.023,.02),vec3(.027,.061,.123),blue);
          float fresnel=.235+.509*pow(distant,2.75);
          vec3 normal=normalize(vec3(.107*d.x,1.,.14*d.y));
          vec3 sun=normalize(vec3(-.326,1.,.389));
          float glint=pow(max(0.,dot(reflect(-view,normal),sun)),118.);
          vec3 lake=mix(base,sky,fresnel)+.015*d.y+vec3(.85,.76,.63)*glint;
          float travel=length(cameraPosition.xz-world.xz);
          vec3 farView=acrossLake(-view,farWater);
          lake=mix(lake,farView,smoothstep(179.,791.,travel));
          gl_FragColor=vec4(lake,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }
  })
  const waterMaterial=surface.material as T.ShaderMaterial
  waterMaterial.uniforms.textureGrain.value=grain
  waterMaterial.uniforms.vista.value=surfaces.vista
  waterMaterial.uniforms.clock=wind
  surface.getRenderTarget().texture.type=T.UnsignedByteType
  surface.rotation.x=-Math.PI/2
  surface.position.set(560,waterY,-535)
  scene.add(surface)
  // Reflections are only needed near the bank. Reuse the last projection
  // between updates instead of rendering the garden twice on every frame.
  const reflect=surface.onBeforeRender.bind(surface)
  let last=-Infinity
  const lastEye=new T.Vector3(),rotation=new T.Quaternion()
  surface.onBeforeRender=(...args)=>{
    const now=performance.now()
    const lens=args[2]
    if(now-last<90&&lastEye.distanceToSquared(lens.position)<5&&rotation.angleTo(lens.quaternion)<.073)return
    last=now;lastEye.copy(lens.position);rotation.copy(lens.quaternion)
    reflect(...args)
  }
  for(let i=0;i<179;i++){
    const a=455+rand()*436,b=-51+rand()*302
    for(let j=0;j<11;j++){
      const x=a+rand()*28,z=b+rand()*22
      if(!onWater(x,z)||onDock(x,z))continue
      const r=1.166+rand()*2.21
      part('pad',[0x4a693f,0x789551,0x7f994e,0x638348][j%4],x,waterY+.04+rand()*.08,z,r,1,r*.97,rand()*6.28)
    }
  }
  return {
    visible:(z:number)=>{surface.visible=z<485},
    dispose:()=>surface.dispose()
  }
}
