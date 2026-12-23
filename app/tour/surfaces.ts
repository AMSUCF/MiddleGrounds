import * as T from 'three'
import {photo} from '../model'

// Neutral relief samples. The instance colors provide the paint or species.
export function surfaceSamples(){
  const load=new T.TextureLoader()
  const texture=(key:string)=>{
    const map=load.load(photo('surface-'+key))
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    return map
  }
  const wetStone=texture('bath'),vista=load.load(photo('vista'))
  wetStone.colorSpace=vista.colorSpace=T.SRGBColorSpace
  return {woodFiber:texture('timber'),oakFurrows:texture('oak'),brickFace:texture('concrete'),patina:texture('slab'),wetStone,vista}
}

// Seamless value noise at six scales. Keep it local to the garden scene.
// The same grain drives sun gaps on the path, cuticle texture and wood.
export function grainTexture(){
  const n=256,data=new Uint8Array(n*n*4)
  let seed=34761
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const tiles=[4,8,16,32,64,128].map(size=>{
    const field=Float32Array.from({length:size*size},rand)
    const value=(x:number,y:number)=>field[(x%size)+(y%size)*size]
    const fade=(p:number)=>p*p*(3-2*p)
    return (u:number,v:number)=>{
      const x=u*size,y=v*size,i=Math.floor(x),j=Math.floor(y),h=fade(x-i),k=fade(y-j)
      return (1-k)*((1-h)*value(i,j)+h*value(i+1,j))+k*((1-h)*value(i,j+1)+h*value(i+1,j+1))
    }
  })
  for(let i=0;i<n*n;i++){
    const x=(i%n)/n,y=Math.floor(i/n)/n
    const [a,b,c,d,e,f]=tiles.map(t=>t(x,y))
    data[4*i]=255*(a*.339+b*.266+c*.167+d*.114+e*.076+f*.038)
    data[4*i+1]=255*(.28*b+.31*c+.21*d+.12*e+.08*f)
    data[4*i+2]=255*(.27*d+.28*e+.45*f)
    data[4*i+3]=255*rand()
  }
  const map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// Recess the liner and soil inside a rolled rim. The profile also gives
// stacked nursery pots, planter pockets and the stone basin a visible lip.
export function planter(){
  const path=[[.005,-.497],[.676,-.497],[.711,-.474],[.726,-.427],
    [.733,-.388],[.911,.362],[.956,.367],[.97,.392],[.99,.439],[1,.476],
    [.985,.499],[.924,.499],[.902,.476],[.901,.398],[.851,.229],[.719,-.38],[.01,-.387]]
  const g=new T.LatheGeometry(path.map(p=>new T.Vector2(p[0],p[1])),28)
  const color=[]
  for(let i=0;i<g.attributes.position.count;i++){
    const t=[.42,.67,.683,.77,.82,1.02,.57,.7,.98,1.17,1.22,1.07,.78,.64,.48,.238,.184][i%path.length]
    color.push(t,t,t*.992)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  return g
}

const kinds:Record<string,number>={leaf:1,grass:2,banana:3,fan:4,pad:5,ray:6,petal:7,bark:8,limb:8,pot:9,box:10,round:11,crown:12,
  strawberry:13,lance:1,pinna:20,herb:1,iron:14,berry:15,bud:7,lion:7,orchid:17,starfruit:16,tomato:16,pepper:16,coin:5,heart:5,
  lily:6,fall:6,standard:6,spoon:6,star:6,pane:18,shingle:19,plank:21,brick:22,rock:23,basin:24,rim:24,water:25,boulder:26,cinnamon:27,antler:1}
export function coordinates(g:T.BufferGeometry,type:string){
  const a=g.getAttribute('position'),m=[]
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    let u=x,v=y
    if(type==='antler'){
      u=i%3-1;v=z/.706
    }else if(type==='pinna'||type==='leaf'||type==='lance'||type==='herb'||type==='strawberry'){
      u=i%3-1;v=Math.floor(i/3)/(a.count/3-1)
    }else if(type==='grass'){
      u=(i%2)*2-1;v=Math.floor(i/2)/(a.count/2-1)
    }else if(type==='ray'||type==='star'){
      u=(i%5)*.5-1;v=Math.floor(i/5)/(a.count/5-1)
    }else if(kinds[type]===6){
      const steps=type==='lily'||type==='spoon'?9:13
      u=i%steps*2/(steps-1)-1;v=Math.floor(i/steps)/(a.count/steps-1)
    }else if(kinds[type]===8){
      u=g.getAttribute('uv').getX(i);v=g.getAttribute('uv').getY(i)
    }else if(type==='berry')u=g.getAttribute('color').getY(i)
    else if(kinds[type]===5){v=z}
    m.push(u,v,kinds[type]??0)
  }
  g.setAttribute('surfaceKind',new T.Float32BufferAttribute(m,3))
}

export const sunlight=`
uniform sampler2D grain;
uniform float breeze;
float shadeAt(vec3 world){
  vec2 sunward=world.xz+world.y*vec2(.326,-.389);
  vec4 cloud=texture2D(grain,sunward/97.+.0023*sin(breeze*.36));
  float sun=texture2D(grain,sunward/32.+.004*sin(breeze*.77)).g;
  float gap=.41*cloud.r+.33*cloud.g+.26*sun;
  return mix(.72,1.18,smoothstep(.39,.603,gap));
}
`

export function detailMaterial(material:T.MeshLambertMaterial,grain:T.Texture,wind:{value:number},surfaces:ReturnType<typeof surfaceSamples>){
  const previous=material.onBeforeCompile.bind(material)
  material.onBeforeCompile=(shader,renderer)=>{
    previous(shader,renderer)
    for(const [key,value] of Object.entries(surfaces))shader.uniforms[key]={value}
    shader.uniforms.grain={value:grain}
    shader.uniforms.breeze=wind
    shader.vertexShader='attribute vec3 surfaceKind; varying vec4 tissue; uniform float breeze;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      tissue=vec4(surfaceKind,position.y+.5);
      if(surfaceKind.z>20.5 || surfaceKind.z==8.){
        vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 loc=dims*position;
        vec3 offset=instanceMatrix[3].xyz;
        if(surfaceKind.z==8.){
          float repeats=max(1.,floor(.53*dims.x+.5));
          tissue.xy=surfaceKind.xy*vec2(repeats,dims.y*.099);
        }else if(dims.z>max(dims.x,dims.y)){
          tissue.xy=vec2(loc.z,loc.x+loc.y);
        }else if(dims.y>dims.x){
          tissue.xy=vec2(loc.y,loc.x+loc.z);
        }else{
          tissue.xy=vec2(loc.x,loc.z+loc.y);
        }
        tissue.xy+=vec2(offset.x+offset.z*.38,offset.x*.63+offset.y+offset.z);
      }
      if((surfaceKind.z>19.5&&surfaceKind.z<20.5)||surfaceKind.z>0.5&&(surfaceKind.z<5.5||(surfaceKind.z>12.5&&surfaceKind.z<13.5))){
        vec3 p=instanceMatrix[3].xyz;
        float wave=sin(breeze*1.37+p.x*.215+p.z*.168)+.54*sin(breeze*2.14+p.y*.39+p.z*.075);
        if(surfaceKind.z<4.5||surfaceKind.z>12.5){
          transformed.x+=.023*wave*surfaceKind.y*surfaceKind.y;
          transformed.z+=.016*wave*surfaceKind.y;
        }else transformed.y+=.024*wave;
      }
      #include <project_vertex>
    `)
    shader.fragmentShader=sunlight+'uniform sampler2D woodFiber,oakFurrows,brickFace,patina,wetStone; varying vec4 tissue;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float kind=tissue.z;
      vec2 uv=tissue.xy;
      vec2 planar=vec2(gardenPoint.x+.48*gardenPoint.z,gardenPoint.y+.77*gardenPoint.z);
      vec4 mottle=texture2D(grain,planar*.168);
      float glaze=0.;
      float sun=shadeAt(gardenPoint);
      vec3 variations=mix(vec3(.68,.77,.818),vec3(1.19,1.136,1.035),smoothstep(.218,.818,mottle.r));
      if((kind>.5 && kind<5.5)||(kind>12.5&&kind<13.5)){
        // A pale midrib, arcing side veins, finer veins and a darker margin.
        float u=abs(uv.x),v=uv.y;
        float rib=1.-smoothstep(.009,.032+fwidth(u),u);
        float phase=7.8*v-1.43*u+.33*u*u;
        float along=abs(fract(phase)-.5);
        float vein=1.-smoothstep(.009,.045+fwidth(phase),along);
        float grainLight=(mottle.b-.5)*.336+(mottle.a-.5)*.16;
        if(kind<1.5||kind>12.5){
          float veins=(.295*rib+.176*vein*(1.-u))*(1.-smoothstep(.029,.47,fwidth(v)));
          float margin=smoothstep(.871,1.,u);
          float dye=.919+.134*v+grainLight+veins-margin*.189;
          diffuseColor.rgb=diffuseColor.rgb*dye+vec3(.047,.07,.014)*veins;
          diffuseColor.rgb*=mix(vec3(.907,.982,.915),vec3(1.23,1.074,.801),v*v);
        }else if(kind<2.5){
          diffuseColor.rgb*=.926+.177*rib+.106*cos(19.*u)+grainLight;
        }else if(kind<3.5){
          diffuseColor.rgb*=.93+.36*rib+.075*sin(122.*v-26.*u)+grainLight;
        }else if(kind<4.5){
          diffuseColor.rgb*=.939+.095*cos(141.*atan(uv.x,uv.y))+.65*grainLight;
        }else{
          float spoke=abs(sin(atan(uv.y,uv.x)*8.+.11*sin(18.*length(uv))));
          diffuseColor.rgb*=.938+.16*(1.-smoothstep(0.,.123,spoke))+grainLight;
        }
        glaze=.062;
      }else if(kind>5.5&&kind<7.5){
        float groove=sin(33.*uv.x+uv.y*.288);
        diffuseColor.rgb*=.991+.048*groove+.123*(mottle.b-.5);
        glaze=.057;
      }else if(kind>7.5&&kind<8.5){
        float ridge=texture2D(oakFurrows,uv).r;
        diffuseColor.rgb*=(.439+1.17*ridge)*(.716+.51*mottle.g+.119*mottle.a);
        float lichen=smoothstep(.64,.81,mottle.g+.12*(mottle.b-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.311,.347,.221),.51*lichen);
      }else if(kind>8.5&&kind<9.5){
        float ridge=sin(uv.y*147.+.183*mottle.g);
        diffuseColor.rgb*=.969+.048*ridge+.163*(mottle.a-.5)+.164*(mottle.r-.47);
        glaze=.078;
      }else if(kind>9.5&&kind<10.5){
        vec4 stria=texture2D(grain,gardenPoint.xz*vec2(.013,.144)+vec2(0.,gardenPoint.y*.23));
        diffuseColor.rgb*=.908+.21*stria.g+.169*(mottle.a-.5)+.078*(stria.a-.5);
        glaze=.018;
      }else if(kind>26.5){
        // Smooth rusty bark peels in long thin flakes with pale seams.
        vec2 bark=vec2(.337*gardenPoint.x+.431*gardenPoint.z,gardenPoint.y*.034);
        bark.x+=.184*mottle.r+.061*sin(4.782*bark.y);
        vec4 streak=texture2D(grain,bark);
        vec4 pore=texture2D(grain,bark*vec2(2.5,1.37));
        float lost=smoothstep(.531,.643,streak.g+.247*(pore.r-.5));
        diffuseColor.rgb*=.499+.754*streak.b+.288*pore.g+.493*(mottle.a-.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.521,.261,.103),.73*lost);
        diffuseColor.rgb*=1.-.372*(1.-smoothstep(.005,.046,abs(streak.g-.581)));
        glaze=.064;
      }else if(kind>25.5){
        // A broad vein runs up the left side of the rounded stone. Darker
        // stains follow the cracks along its earth line.
        vec3 face=texture2D(patina,planar*.096).rgb;
        float split=abs(gardenPoint.x-569.5+.461*gardenPoint.y+1.93*mottle.r+.28*mottle.b);
        float seam=1.-smoothstep(.015,.127+.067*mottle.b,split);
        float shade=(1.-smoothstep(.27,2.87,split))+.61*(1.-smoothstep(.3,3.6,gardenPoint.y));
        diffuseColor.rgb*=face*1.44*(.64+.71*mottle.r+.634*(mottle.a-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.046,.029,.019),clamp(.727*shade+seam,0.,.951));
      }else if(kind>24.5){
        vec3 sight=normalize(gardenPoint-cameraPosition);
        vec2 ripple=sin(.631*breeze+gardenPoint.zx*7.9+2.23*mottle.r)*.00152;
        vec2 p=gardenPoint.xz-vec2(695.,924.);
        vec2 face=.5+vec2(p.x,-p.y)/11.12;
        vec3 stone=texture2D(wetStone,face+ripple).rgb;
        vec4 canopy=texture2D(grain,face*.51+ripple+.158*sight.xz);
        float gap=smoothstep(.469,.643,.56*canopy.g+.23*canopy.r+.21*canopy.b);
        vec3 reflection=mix(vec3(.026,.041,.016),vec3(.294,.35,.509),gap);
        diffuseColor.rgb=mix(stone*.907,reflection,.083+.43*(1.-abs(sight.y)));
        glaze=.352;
      }else if(kind>23.5){
        vec3 face=texture2D(patina,planar*.274).rgb;
        float bloom=smoothstep(.47,.722,mottle.r+.231*(mottle.a-.5));
        diffuseColor.rgb*=mix(vec3(.52,.597,.681),vec3(1.41,1.342,1.039),bloom)*face*1.56;
        glaze=.112;
      }else if(kind>22.5){
        vec3 face=texture2D(patina,planar*.093).rgb;
        diffuseColor.rgb*=(.55+face*.654)*(.61+.806*mottle.g+.231*(mottle.a-.5));
      }else if(kind>21.5){
        vec3 brick=texture2D(brickFace,uv*.245).rgb;
        float moss=smoothstep(.536,.798,mottle.g);
        diffuseColor.rgb*=brick*1.55*(.824+.36*mottle.b+.21*(mottle.a-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.058,.064,.021),.61*moss);
      }else if(kind>20.5){
        float fiber=texture2D(woodFiber,uv*vec2(.09,.227)).r;
        vec4 stain=texture2D(grain,uv*vec2(.068,.273));
        float pore=smoothstep(.699,.84,stain.g+.22*(mottle.b-.5));
        diffuseColor.rgb*=(.391+1.18*fiber)*(.83+.297*stain.g+.061*stain.a);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.097,.116,.076),.69*pore);
        // The sheltered riser faces and feet of the posts retain green
        // staining. The exposed top of each board stays sun-bleached.
        float low=1.-smoothstep(.008,.49,tissue.w+.037*(mottle.b-.5));
        float damp=low*(1.-smoothstep(-15.,1.,gardenPoint.y));
        float bloom=smoothstep(.435,.739,.72*stain.g+.37*mottle.g+.17*(mottle.a-.5));
        diffuseColor.rgb*=1.-.188*low-.076*damp;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.064,.093,.029),damp*(.121+.529*bloom));
        glaze=.026;
      }else if(kind>19.5){
        // Coontie has longitudinal veins and blunt, leathery pinnae.
        // A highlight follows the length of each leaflet as it twists.
        float stripe=sin(41.*uv.x+1.09*sin(6.283*uv.y));
        float fade=1.-smoothstep(.035,.22,fwidth(uv.x));
        diffuseColor.rgb*=.91+.15*uv.y+.093*stripe*fade+.163*(mottle.b-.5);
        diffuseColor.rgb*=mix(vec3(.863,.963,.966),vec3(1.253,1.135,.834),uv.y);
        glaze=.273;
      }else if(kind>18.5){
        // In staggered courses, the shadows below a tab are stronger
        // than the vertical joints. Filter the joints in the distance.
        float course=gardenPoint.y/.861;
        float tab=(gardenPoint.x+gardenPoint.z)*.186+.5*mod(floor(course),2.);
        vec2 cell=floor(vec2(tab,course));
        float chip=texture2D(grain,(cell*vec2(31.,57.)+.5)/256.).a;
        float edge=1.-smoothstep(.015,.064+.47*fwidth(course),fract(course));
        float slash=1.-smoothstep(.005,.023+.34*fwidth(tab),fract(tab));
        float fade=1.-smoothstep(.086,.73,fwidth(course));
        diffuseColor.rgb*=(.82+.338*chip+.19*(mottle.a-.5))*(1.-fade*(.53*edge+.38*slash));
      }else if(kind>17.5){
        // The window has pale blinds behind a dark screen. A soft
        // reflection shifts across it as the camera passes the hedge.
        vec3 sightline=normalize(gardenPoint-cameraPosition);
        vec2 field=sightline.xy*vec2(.47,-.47)+gardenPoint.xy*.008;
        vec3 branches=texture2D(grain,field).rgb;
        float opening=smoothstep(.49,.628,.31*branches.r+.54*branches.g+.15*branches.b);
        vec3 reflection=mix(vec3(.085,.12,.056),vec3(.419,.555,.649),opening);
        float angle=abs(sightline.z);
        float blind=gardenPoint.y*2.83;
        float line=.184*cos(blind*6.283)*(1.-smoothstep(.19,.695,fwidth(blind)));
        diffuseColor.rgb=mix(diffuseColor.rgb*(1.+line),reflection,.277+.43*(1.-angle));
        glaze=.31;
      }else if(kind>16.5){
        vec2 spots=uv*vec2(12.87,13.47)+.319*sin(uv.yx*vec2(9.7,14.6))+.183*sin(30.7*uv);
        vec2 cell=floor(spots);
        vec4 scatter=texture2D(grain,(cell*vec2(17.,35.)+.5)/256.);
        vec4 spot=texture2D(grain,(cell.yx*vec2(25.,9.)+.5)/256.);
        vec2 local=fract(spots)-.5+.562*(vec2(scatter.a,spot.a)-.5);
        float dist=length(local*vec2(1.,.952+.33*sin(3.17*cell.y)));
        float limit=(.079+.227*smoothstep(.336,.751,spot.g))*smoothstep(.113,.729,uv.y);
        float freckle=(1.-smoothstep(limit*.724,limit+.042+.31*fwidth(dist),dist))*(1.-smoothstep(.118,.731,fwidth(spots.x)));
        freckle*=smoothstep(.296,.5,scatter.g+sin(cell.y)*.113);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.184,.023,.019),.956*freckle);
        glaze=.097;
      }else if(kind>15.5){
        float shoulder=smoothstep(.72,.987,uv.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.242,.251,.034),.287*shoulder);
        diffuseColor.rgb*=.93+.085*mottle.g+.077*mottle.a;
        glaze=.341;
      }else if(kind>14.5){
        float seed=1.-smoothstep(.21,.526,uv.x);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.598,.273,.049),seed*.692);
        glaze=.429;
      }else if(kind>13.5){
        vec4 etch=texture2D(grain,planar*.641);
        float rust=smoothstep(.641,.83,mottle.g+.216*(etch.g-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.271,.133,.086),rust*.741);
        diffuseColor.rgb*=.199+.461*mottle.g+.577*etch.a+.38*etch.b;
        diffuseColor.rgb*=vec3(.897,.911,1.087);
        glaze=.301;
      }else if(kind>10.5){
        diffuseColor.rgb*=.806+.397*mottle.g+.232*(mottle.b-.5);
      }
      diffuseColor.rgb*=mix(variations,vec3(1.),kind>5.5&&kind<7.5?.64:.0)*sun;
    `).replace('#include <opaque_fragment>',`
      if(glaze>0.){
        vec3 viewDir=normalize(vViewPosition);
        vec3 sunDir=normalize(mat3(viewMatrix)*vec3(-.326,1.,.389));
        float sheen=pow(max(0.,dot(normal,normalize(viewDir+sunDir))),22.);
        float rim=pow(1.-clamp(dot(viewDir,normal),0.,1.),3.);
        outgoingLight+=vec3(.98,1.,.808)*(glaze*sun*(.775*sheen+.211*rim));
        if(kind<5.5||(kind>12.5&&kind<13.5))outgoingLight+=diffuseColor.rgb*.31*max(0.,-dot(normal,sunDir));
      }
      #include <opaque_fragment>
    `)
  }
}
