import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {boards,dockY,waterY,shoreline,grade,onDock,onWater} from './grounds'
import {sunlight} from './surfaces'
import {shorelineLight} from './sky'
import type {Parts} from './batch'

export function lake(scene:T.Scene,{part,rand,box,grain,wind,surfaces}:Parts){
  const outline=new T.Shape(boards.map(([x,z])=>new T.Vector2(x,-z)))
  const timber=new T.MeshLambertMaterial({color:0xb3afa4})
  timber.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 board;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n board=position.xy;')
    shader.uniforms.grain={value:grain}
    shader.uniforms.breeze=wind
    shader.uniforms.woodFiber={value:surfaces.woodFiber}
    shader.fragmentShader=sunlight+'uniform sampler2D woodFiber; varying vec2 board;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      // Rows on the long landing run parallel to the first seat.
      vec2 p=board.y > -96.?mat2(.9905,.1373,-.1373,.9905)*board:board;
      vec2 tile = p / vec2(13.86,2.32);
      float row=floor(tile.y);
      // Average the gap over its screen footprint. A point sample aliases
      // into a dotted line on the diagonal approach to the boat lift.
      float delta=min(1.,max(.001,fwidth(tile.y)));
      float gapDist=abs(fract(tile.y+.5)-.5);
      float seam=clamp((.014+.5*delta-gapDist)/delta,0.,min(1.,.028/delta));
      float knots=fract(.618*row);
      vec2 grainUV=p*vec2(.016,.141);
      vec2 fiberUV=p*vec2(.054,.163);
      vec4 fleck=textureGrad(grain,grainUV+vec2(.11*row,0.),dFdx(grainUV),dFdy(grainUV));
      vec4 streak=texture2D(grain,p*vec2(.0062,.293)+vec2(0.,.023*fleck.g));
      vec2 bow=vec2(.384*row,.381*row+.017*fleck.g+.009*sin(p.x*.36+row));
      float fiber=textureGrad(woodFiber,fiberUV+bow,dFdx(fiberUV),dFdy(fiberUV)).r;
      float timberGrain=sin(p.y*28.+.78*sin(p.x*.231+row)+11.*fleck.r)*(1.-smoothstep(.027,.064,delta));
      float groove=smoothstep(.598,.793,streak.b*.88+.24*fleck.g)*(1.-smoothstep(.074,.34,delta));
      float shading=.395+.693*fiber+.091*knots+timberGrain*.038+.175*fleck.g+.126*fleck.a-.317*groove;
      float highlight=(1.-smoothstep(.006,.029,abs(.031-gapDist)))*(1.-smoothstep(.01,.086,delta));
      vec2 local=abs(fract(tile)-.5)*vec2(13.86,2.32);
      float bolt=length(local-vec2(0.,.684));
      float fastener=1.-smoothstep(.013,.113,bolt);
      float ring=1.-smoothstep(.005,.026,abs(bolt-.066));
      float metal=1.-(.741*fastener-.14*ring)*(1.-smoothstep(.04,.146,delta));
      float age=smoothstep(.31,.766,streak.g*fleck.a+.129*knots);
      diffuseColor.rgb*=mix(vec3(1.023,1.,.983),vec3(.743,.782,.791),age);
      diffuseColor.rgb *= (shading+.135*highlight)*(1.-.824*seam)*metal;
      diffuseColor.rgb *= mix(1.,shadeAt(vec3(board.x,0.,-board.y)),.292);
      float relief=.023*fiber-(.021*seam+.014*fastener)*(1.-smoothstep(.036,.136,delta))-.009*groove+.0018*timberGrain;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 u=cross(dy,normal),v=cross(normal,dx);
      float area=dot(dx,u);
      normal=normalize(normal-sign(area)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(area),.0002));
    `).replace('#include <opaque_fragment>',`
      // Morning sky glances off the sealed boards by the water.
      vec3 eye=normalize(vViewPosition);
      vec3 refl=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float damp=.51+.74*streak.b;
      float shine=pow(1.-abs(dot(normal,eye)),2.3);
      float gap=smoothstep(.31,.74,texture2D(grain,refl.xz*vec2(.743,.878)).g);
      outgoingLight+=vec3(.67,.769,.953)*(.03+.207*gap)*damp*shine*(1.-seam);
      #include <opaque_fragment>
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
  box(0x534331,697,dockY-2.58,247,64,5.18,.49)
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
          // Over the lily bed the low viewing height resolves a much
          // smaller patch of ripple. Preserve the reflected white petals
          // and cut the veil of pale sky showing through below the dock.
          float height=cameraPosition.y-(${waterY});
          float closeWater=1.-smoothstep(6.,10.3,height);
          float fresnel=.176+.598*pow(distant,2.75);
          float cove=smoothstep(136.,210.,p.y);
          base*=vec3(1.-.72*cove,1.-.755*cove,1.-.61*cove);
          vec2 roof=abs(p-vec2(785.,105.));
          float slip=(1.-smoothstep(21.,27.,roof.x))*(1.-smoothstep(42.,49.,roof.y));
          vec2 foot=abs(p-vec2(732.,138.));
          float walk=(1.-smoothstep(7.,14.,foot.x))*(1.-smoothstep(37.,47.,foot.y));
          float shade=max(slip,walk);
          base*=1.-.798*shade;
          sky*=mix(1.,.377,shade);
          vec3 still=texture2D(tDiffuse,clamp(uv+d*vec2(.000993,.00178),0.,1.)).rgb;
          vec3 tint=mix(vec3(.015,.035,.067),vec3(.022,.057,.118),distant);
          float petal=smoothstep(.521,.863,still.r);
          vec3 reflectedFlower=mix(tint,still,.049+.344*petal);
          // Preserved dark edge under the sepals and the inverted
          // gable. The posts reflect more clearly than the fine ripples.
          float shadePetals=1.-smoothstep(1.1,1.87,length(p-vec2(720.,108.)));
          reflectedFlower*=1.-.61*shadePetals;
          reflectedFlower*=.896+.23*wakes.g;
          vec3 normal=normalize(vec3(.107*d.x,1.,.14*d.y));
          vec3 sun=normalize(vec3(-.511,1.,.627));
          float glint=pow(max(0.,dot(reflect(-view,normal),sun)),118.);
          vec3 lake=mix(base,sky,fresnel)+.015*d.y+vec3(.85,.76,.63)*glint;
          float covered=1.-smoothstep(.048,.169,dot(still,vec3(.27,.61,.12)));
          float inlet=smoothstep(704.,767.,p.x)*(1.-smoothstep(816.,862.,p.x))*smoothstep(83.,133.,p.y);
          vec3 dark=still*vec3(.218,.287,.376)+vec3(.001,.002,.004);
          lake=mix(lake,dark,covered*inlet*.891);
          lake=mix(lake,reflectedFlower,closeWater);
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
      if(!onWater(x,z)||onDock(x,z)||x>761&&x<811&&z>62&&z<154)continue
      const r=1.166+rand()*2.21
      const slip=x>757&&x<814&&z>137&&z<200
      const cove=x>728&&x<792&&z>173&&z<243
      if(slip||cove||Math.hypot(x-720,z-108)<r+4.391)continue
      part('pad',[0x405935,0x72834c,0x708444,0x546727][j%4],x,waterY+.022+rand()*.038,z,r,1,r*.97,rand()*6.28)
    }
  }
  return {
    visible:(z:number)=>{surface.visible=z<485},
    dispose:()=>surface.dispose()
  }
}
