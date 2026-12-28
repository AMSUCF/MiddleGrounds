import * as T from 'three'
import {front,photo} from '../model'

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
  // Sample tissue inside the published yard portraits. The full pictures
  // stay in the guide. Only a vein or a petal is mapped onto a surface.
  const tissue=(key:string)=>{
    const sample=load.load(photo(key))
    sample.anisotropy=4
    return sample
  }
  return {fragaria:tissue('ripe-berry'),vanda:tissue('moon-orchid'),stamping:tissue('heron'),porcelain:tissue('porcelain-blue'),shedFinish:tissue('walk-store'),fieldstone:tissue('walk-rock'),veined:tissue('scarlet-stars'),rose:tissue('walk-camellia'),violet:tissue('walk-purple-stars'),
    woodFiber:texture('timber'),oakFurrows:texture('oak'),brickFace:texture('concrete'),patina:texture('slab'),wetStone,vista}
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
export function planter(simple=false){
  const path=[[.005,-.497],[.676,-.497],[.711,-.474],[.726,-.427],
    [.733,-.388],[.911,.362],[.956,.367],[.97,.392],[.99,.439],[1,.476],
    [.985,.499],[.924,.499],[.902,.476],[.901,.398],[.851,.229],[.719,-.38],[.01,-.387]]
  const steps=simple?[0,1,5,6,9,11,14,15,16]:path.map((_,i)=>i)
  const g=new T.LatheGeometry(steps.map(k=>new T.Vector2(...path[k])),simple?13:28)
  const color=[]
  for(let i=0;i<g.attributes.position.count;i++){
    const t=[.42,.67,.683,.77,.82,1.02,.57,.7,.98,1.17,1.22,1.07,.78,.64,.48,.238,.184][steps[i%steps.length]]
    color.push(t,t,t*.992)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  return g
}

// Tapered open bin by the bench. The rolled edge catches the light,
// then turns down into the much darker inner wall.
export function openBin(){
  const profile=[[.002,-.5,.42],[.716,-.5,.64],[.764,-.486,.8],[.917,.192,.93],
    [.94,.203,1.12],[.982,.47,1],[1,.486,1.22],[.998,.497,1.26],[.958,.5,1.21],
    [.945,.492,.86],[.895,.21,.55],[.721,-.462,.284],[.001,-.466,.22]]
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),48),color=[]
  for(let i=0;i<g.attributes.position.count;i++){
    const c=profile[i%profile.length][2]
    color.push(c,c,c)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  return g
}

const kinds:Record<string,number>={leaf:1,grass:2,banana:3,fan:4,palm:4,boot:27.5,pad:5,ray:6,petal:7,bark:8,limb:8,bin:9,pot:9,box:10,round:11,crown:12,
  pentas:1.1,toothed:1.18,wax:1.26,velvet:1.34,spiral:1.4,heartleaf:1.46,
  camellia:6.125,violet:6.25,princess:6.375,saucer:6.47,scarlet:7,salvia:7,ember:7,sheath:6.49,
  strawberry:13,lance:1,pinna:20,raffia:28,plaid:29,bag:30,siding:31,galvanized:32,soil:33,loam:33,painted:34,herb:1,iron:14,berry:15,bud:7,lion:7,orchid:17,drupe:16.38,finger:16.118,starfruit:16.25,tomato:16,pepper:16,coin:5,heart:5,
  ivory:6.664,lily:6,fall:6,standard:6,spoon:6,star:6,pane:18,shingle:19,hip:19,plank:21,brick:22,rock:23,basin:24,rim:24,insert:24,water:25,boulder:26,cinnamon:27,antler:1}
export function coordinates(g:T.BufferGeometry,type:string){
  const a=g.getAttribute('position'),m=[]
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    let u=x,v=y
    if(g.userData.columns){
      const w=g.userData.columns
      u=i%w*2/(w-1)-1
      v=Math.floor(i/w)/(a.count/w-1)
      if(type==='violet'||type==='princess'||type==='saucer')v=.5-.5*Math.cos(Math.PI*v)
    }else if(type==='antler'){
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
    }else if(type==='siding'){
      const tex=g.getAttribute('uv')
      u=tex.getX(i);v=tex.getY(i)
    }else if(type==='bag'){
      u=x+.5;v=z+.5
    }else if(type==='pot'||type==='bin'){
      u=g.getAttribute('uv').getX(i)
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
  vec2 sunward=world.xz+world.y*vec2(.511,-.627);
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
      if(surfaceKind.z==14.)tissue.w=abs(position.z);
      if(surfaceKind.z==15.)tissue.w=position.x;
      if(surfaceKind.z==17.)tissue.w=normalize(instanceMatrix[1].xyz).y;
      if((surfaceKind.z>20.5&&surfaceKind.z<29.5) || surfaceKind.z==8.){
        vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 loc=dims*position;
        vec3 offset=instanceMatrix[3].xyz;
        if(surfaceKind.z==8.){
          float repeats=max(1.,floor(1.134*dims.x+.5));
          tissue.xy=surfaceKind.xy*vec2(repeats,dims.y*.148);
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
          float t=surfaceKind.y;
          float sway=.5+fract(dot(p,vec3(.128,.769,.553)));
          transformed.x+=(.021*wave+.061*sin(p.x+p.y))*sway*t*t;
          // Roll a blade through the middle. The two margins must
          // meet again at the pointed tip, even in strong gusts.
          float roll=t*(1.-smoothstep(.61,.931,t));
          if(surfaceKind.z==2.){
            float aspect=length(instanceMatrix[0].xyz)/max(.01,length(instanceMatrix[2].xyz));
            roll*=min(1.,4.617*aspect);
            transformed.y+=(sway-1.)*.261*t*t;
            transformed.x+=.768*(sway-1.)*t*t;
          }
          transformed.z+=.144*(sway-.96)*surfaceKind.x*roll;
          transformed.z+=.016*wave*surfaceKind.y;
        }else transformed.y+=.024*wave;
      }
      #include <project_vertex>
    `)
    shader.fragmentShader=sunlight+'uniform sampler2D fragaria,stamping,shedFinish,fieldstone,woodFiber,oakFurrows,brickFace,patina,wetStone,veined,rose,violet,vanda; varying vec4 tissue;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float kind=tissue.z;
      vec2 uv=tissue.xy;
      vec2 planar=vec2(gardenPoint.x+.48*gardenPoint.z,gardenPoint.y+.77*gardenPoint.z);
      vec4 mottle=texture2D(grain,planar*.168);
      float glaze=0.,heightField=0.,beadLight=0.;
      float sun=shadeAt(gardenPoint);
      vec3 variations=mix(vec3(.68,.77,.818),vec3(1.19,1.136,1.035),smoothstep(.218,.818,mottle.r));
      if((kind>.5 && kind<5.5)||(kind>12.5&&kind<13.5)){
        float u=abs(uv.x),v=clamp(uv.y,.0,1.);
        float aa=fwidth(uv.x)+fwidth(v);
        float fine=1.-smoothstep(.027,.166,aa);
        float rib=1.-smoothstep(.006,.027+.56*fwidth(u),u);
        float grainLight=(mottle.b-.5)*.298+(mottle.a-.5)*.086;
        glaze=.049;
        if(kind<1.5||kind>12.5){
          float phase=(7.94+.16*sign(uv.x))*v-1.39*u+.26*u*u+.056*sin(12.*v);
          float along=abs(fract(phase)-.5);
          float vein=(1.-smoothstep(.003,.052+fwidth(phase)*.45,along))*(1.-u*u);
          float veins=(.343*rib+.167*vein)*fine;
          float margin=smoothstep(.933,1.,u);
          float dye=.898+.177*v+grainLight+veins-margin*.13;
          float tissueHeight=.41*rib-.255*vein+.157*mottle.b;
          if(kind>1.04&&kind<1.5&&fine>.002){
            // Follow the large leaf to the left of the red pentas, from
            // the petiole out to the tip. Sample on each side of its
            // curved midrib. Remove the left-to-right exposure gradient.
            vec2 px=vec2(501.-482.*v,534.-151.*v+29.*sin(3.1416*v));
            float breadth=13.+89.*pow(max(.001,sin(3.1416*v)),.876)*(1.274-.749*v);
            px.y+=uv.x*breadth;
            float cells=texture2D(veined,vec2(px.x/1060.,1.-px.y/1077.)).g;
            float relief=clamp(cells-(.274+.592*v),-.42,.377);
            float strength=kind<1.21||kind>1.44?1.:.254;
            if(kind>1.36&&kind<1.44){
              // Parallel, gently arching veins on the spiral ginger.
              float phase=266.*v-21.*u+8.*u*u+1.7*sin(61.*v)+mottle.b;
              float parallel=sin(phase)*(1.-smoothstep(.78,3.,fwidth(phase)));
              relief=.022*parallel+.137*relief+.096*(mottle.r-.5);
              dye+=.103+.109*(1.-u)+.153*v;
              veins=.42*fine*rib;
              strength=1.;
            }
            if(kind>1.3&&kind<1.36){
              float stripe=abs(u-.649*pow(1.-v,.41));
              veins+=.446*(1.-smoothstep(.003,.032+aa,stripe));
              dye+=veins;
            }
            dye+=fine*strength*(1.58*relief-.115*vein);
            tissueHeight=mix(tissueHeight,relief*2.27+.173*rib,strength);
            glaze=kind<1.14?.264:kind>1.21&&kind<1.29?.316:kind>1.36&&kind<1.44?.24:.159;
          }
          if(kind<1.04&&fine>.001){
            // Fine lateral venation inside the larger arches. Dampen
            // the secondary ridges once they project below a pixel.
            float offset=.271*vein+.079*(mottle.g-.5);
            float finer=abs(fract(phase*4.+offset+1.478*u*u)-.5);
            float capillary=(1.-smoothstep(.01,.086+.673*fwidth(phase),finer))*(1.-smoothstep(.04,.226,fwidth(phase)));
            tissueHeight+=.127*capillary;
            dye+=fine*(.065*capillary+.213*(mottle.g-.5)+.219*(mottle.b-.5));
            glaze=.104;
          }
          if(kind>12.5){
            // Trace the midrib of the lower, wet leaflet in ripe-berry.
            float w=107.*pow(max(0.,sin(3.14159*v)),.661);
            vec2 pos=vec2(253.+242.*v-11.*uv.x,619.+44.*v+w*uv.x);
            vec3 cells=texture2D(fragaria,vec2(pos.x/1015.,1.-pos.y/1080.)).rgb;
            float relief=clamp(cells.g-.258,-.317,.299);
            dye+=relief*1.74*fine;
            tissueHeight+=relief*2.15;
            diffuseColor.rb+=.173*max(vec2(0.),cells.rb-cells.g)*fine;
            glaze=.422;
          }
          heightField=.0141*fine*tissueHeight;
          diffuseColor.rgb=diffuseColor.rgb*max(.27,dye)+vec3(.052,.082,.025)*veins;
          diffuseColor.rgb*=mix(vec3(.862,.969,.952),vec3(1.229,1.104,.777),v*v);
        }else if(kind<2.5){
          float fiber=cos(17.*u+.85*mottle.g)*fine;
          float straw=smoothstep(.846,1.072,v+.163*(mottle.g-.51));
          diffuseColor.rgb*=.962+.137*rib+.068*fiber+grainLight;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.237,.171,.064),straw*.571);
          heightField=.0016*fiber+.0043*rib;
          glaze=.099;
        }else if(kind<3.5){
          float fold=sin(161.*v-24.*u+1.319*sin(8.*v));
          diffuseColor.rgb*=.938+.42*rib+.077*fold*fine+grainLight;
          heightField=(.133*rib+.021*fold)*fine;
          glaze=.119;
        }else if(kind<4.5){
          diffuseColor.rgb*=.939+.095*cos(141.*atan(uv.x,uv.y))+.65*grainLight;
        }else{
          float spoke=abs(sin(atan(uv.y,uv.x)*8.+.11*sin(18.*length(uv))));
          diffuseColor.rgb*=.938+.16*(1.-smoothstep(0.,.123,spoke))+grainLight;
          glaze=.108;
        }
      }else if(kind>5.5&&kind<7.5){
        float lines=sin(61.*uv.x+2.33*sin(uv.y*4.91+uv.x*10.3));
        float fade=1.-smoothstep(.029,.11,fwidth(uv.x));
        float pigment=.993+.017*lines*fade+.176*(mottle.b-.5);
        if(kind>6.637&&kind<6.723){
          float stem=1.-smoothstep(.14,.58,uv.y);
          float groove=1.-smoothstep(.0,.179,abs(uv.x));
          pigment+=.045*lines*fade-.057*groove*stem;
          diffuseColor.rgb*=mix(vec3(.96,.797,.496),vec3(1.02,1.025,1.09),1.-stem);
          heightField=.00043*lines*fade+.001*(mottle.a-.5)-.006*groove*stem;
        }
        if(kind>6.48&&kind<6.51){
          float cell=texture2D(grain,planar*2.64).a-.5;
          pigment+=.309*(mottle.g-.5)+cell*.577;
          heightField=.007*(cell+.261*lines);
        }
        if(kind>6.05&&kind<6.44){
          // Striations of a single unoccluded petal, registered to the
          // curved blade from the throat out to the ruffled margin.
          float t=clamp(uv.y,.006,.992),u=uv.x;
          float w=pow(sin(3.14159*t),.66);
          float fibers;
          if(kind<6.19){
            vec2 pt=vec2(650.,249.)+vec2(63.,-136.)*t+u*w*vec2(69.,25.);
            fibers=texture2D(rose,vec2(pt.x/1120.,1.-pt.y/1088.)).g-.51;
          }else{
            vec2 pt=vec2(551.,451.)+vec2(93.,157.)*t+u*w*vec2(69.,-28.);
            fibers=texture2D(violet,vec2(pt.x/1120.,1.-pt.y/906.)).g-.661;
          }
          pigment+=fibers*1.721+.143*(mottle.a-.5);
          diffuseColor.rgb*=mix(vec3(.74,.517,.636),vec3(1.17,1.167,1.06),smoothstep(.025,.7,t));
          heightField=(.008*fibers+.00016*lines)*fade;
        }
        diffuseColor.rgb*=max(.216,pigment);
        glaze=.041;
      }else if(kind>7.5&&kind<8.5){
        vec2 grainUV=uv+vec2(.094*mottle.g+.037*sin(uv.y*6.7),.041*mottle.r);
        float ridge=texture2D(oakFurrows,grainUV).r;
        float split=texture2D(oakFurrows,grainUV*2.884).r;
        heightField=.122*ridge+.051*split+.033*mottle.b;
        diffuseColor.rgb*=(.233+1.14*ridge+.416*split)*(.679+.597*mottle.g+.136*mottle.a);
        float lichen=smoothstep(.64,.81,mottle.g+.12*(mottle.b-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.311,.347,.221),.51*lichen);
      }else if(kind>8.5&&kind<9.5){
        float ridge=sin(uv.y*147.+.183*mottle.g);
        heightField=.0031*ridge+.008*mottle.b;
        diffuseColor.rgb*=.969+.021*ridge+.163*(mottle.a-.5)+.164*(mottle.r-.47);
        glaze=.078;
      }else if(kind>9.5&&kind<10.5){
        vec4 stria=texture2D(grain,gardenPoint.xz*vec2(.013,.144)+vec2(0.,gardenPoint.y*.23));
        diffuseColor.rgb*=.908+.21*stria.g+.169*(mottle.a-.5)+.078*(stria.a-.5);
        glaze=.018;
      }else if(kind>33.5){
        // Same paint over the mortar lines. Uneven brick faces under
        // the paint make a faint relief, especially at grazing angles.
        vec2 side=vec2(gardenPoint.x+gardenPoint.z,gardenPoint.y);
        vec4 pores=texture2D(grain,side*.711);
        vec3 clay=texture2D(brickFace,side*.132+.017*pores.r).rgb;
        float dip=smoothstep(.661,.857,mottle.g+.069*pores.r);
        diffuseColor.rgb*=.81+.317*clay.g+.276*(pores.g-.5)+.206*(pores.b-.5)-.093*dip;
        heightField=.092*clay.r+.016*pores.b-.027*dip;
        glaze=.052;
      }else if(kind>32.5){
        // Two sizes of perlite, dark grains and irregular chips. Sample in
        // world space so the two arms and curved ends blend into one bed.
        vec2 pos=gardenPoint.xz;
        vec4 chips=texture2D(grain,pos*.0291);
        vec4 fines=texture2D(grain,vec2(pos.x+.613*pos.y,pos.y-.613*pos.x)*.0697);
        float fragments=texture2D(oakFurrows,pos.yx*.058+.062*chips.rg).r;
        float peat=.27+.74*fragments+.78*chips.b+.62*(fines.b-.5)+.53*(chips.a-.5);
        float bark=smoothstep(.629,.793,chips.b+.093*(fines.a-.5)+.119*(chips.g-.5));
        float grit=.67*smoothstep(.738,.86,chips.a+.207*(fines.g-.5))
          +.93*smoothstep(.716,.843,fines.a+.158*(chips.r-.5));
        // Once the flecks fall below a pixel retain the average pale cast.
        float detail=1.-smoothstep(.028,.14,length(fwidth(pos)));
        diffuseColor.rgb*=vec3(1.,1.035,1.081)*max(.193,peat);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.263,.147,.087),bark);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.768,.697,.592),mix(.056,min(1.,grit),detail));
        heightField=.044*chips.b+.022*fines.b+.009*grit+.023*bark;
      }else if(kind>31.5){
        vec4 brushed=texture2D(woodFiber,gardenPoint.xz*vec2(.526,.032));
        float wear=.066*brushed.g+.221*(mottle.a-.5)+.192*(mottle.g-.5);
        diffuseColor.rgb*=vec3(.886,.948,1.061)+wear;
        glaze=.817;
        heightField=.006*brushed.r+.003*mottle.a;
      }else if(kind>30.5){
        float lip=abs(uv.x-.5);
        float seam=smoothstep(.467,.498,lip);
        float worn=1.-smoothstep(.003,.036,abs(lip-.446));
        float fiber=texture2D(woodFiber,uv.yx*vec2(1.789,.86)+.071*mottle.r).g;
        // Read down one uninterrupted blue panel on the front,
        // under the eave. Remove its daylight gradient before use.
        vec2 px=vec2(233.,262.)+vec2(19.,-20.)*uv.x+vec2(162.,350.)*(1.-uv.y);
        float chip=texture2D(shedFinish,vec2(px.x/819.,1.-px.y/1120.)).g;
        float tooth=clamp(chip-.496,-.109,.125);
        diffuseColor.rgb*=(.828+.376*fiber+1.91*tooth+.071*(mottle.b-.5))*(1.-.721*seam+.117*worn);
        heightField=.009*fiber-.019*seam+.024*tooth;
        glaze=.104;
      }else if(kind>29.5){
        vec2 page=abs(uv-.5);
        float seam=smoothstep(.45,.467,page.x);
        float edge=smoothstep(.358,.385,page.y);
        float label=(1.-smoothstep(.26,.278,page.x))*(1.-smoothstep(.238,.259,page.y));
        vec3 tint=diffuseColor.rgb;
        bool blue=tint.b>tint.g && tint.r<.08;
        bool white=min(tint.r,tint.b)>.375;
        vec2 st=uv-.5;
        vec2 printPos=blue?vec2(517.,840.)+vec2(104.,-71.)*st:vec2(286.,1058.)+vec2(64.,-51.)*st;
        vec3 printedFilm=texture2D(shedFinish,vec2(printPos.x/819.,1.-printPos.y/1120.)).rgb;
        float labelEdge=smoothstep(.236,.331,page.x+.158*page.y);
        vec3 ink=tint.g>tint.r?vec3(.641,.659,.577):vec3(.416,.331,.232);
        if(blue||gardenPoint.x<790.&&tint.g>tint.r)ink=pow(printedFilm,vec3(1.541));
        float weight=blue?.935:tint.g>tint.r?.77:.264;
        diffuseColor.rgb=mix(tint,ink,white?.026:.54*edge+weight*max(label,1.-labelEdge));
        diffuseColor.rgb*=(1.-.217*seam)*(.81+.343*mottle.g+.274*(mottle.a-.5));
        glaze=.31;
        heightField=.007*mottle.a+.026*seam;
      }else if(kind>27.8){
        vec2 fibers=vec2(gardenPoint.x+.36*gardenPoint.z,gardenPoint.y-.511*gardenPoint.z);
        vec4 fleck=texture2D(grain,fibers*.796);
        float sisal=.61*fleck.b+.39*fleck.a;
        heightField=.054*sisal+.022*fleck.g;
        if(kind>28.5){
          vec2 check=abs(fract(fibers*.852+.114*mottle.rg)-.5);
          vec2 bands=1.-smoothstep(.09,.157,check);
          float bar=max(bands.x,bands.y);
          float thread=1.-smoothstep(.012,.05,abs(min(check.x,check.y)-.238));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.027,.016,.019),.788*bar+.193*bands.x*bands.y);
          diffuseColor.rgb*=1.-.73*thread;
        }
        diffuseColor.rgb*=.168+sisal*1.624;
        float spark=smoothstep(.779,.945,fleck.a*fleck.g+.271*fleck.b);
        diffuseColor.rgb+=vec3(.655,.602,.541)*spark;
        glaze=.128;
      }else if(kind>27.31){
        vec2 strip=vec2((gardenPoint.x+.64*gardenPoint.z)*1.054,gardenPoint.y*.17);
        vec4 fibers=texture2D(grain,strip+vec2(.178*mottle.r,.061*mottle.g));
        float crease=smoothstep(.574,.762,fibers.g+.184*(fibers.a-.5));
        diffuseColor.rgb*=(.419+.897*fibers.g+.423*mottle.b+.363*(fibers.a-.5))*(1.-.511*crease);
        vec4 flakes=texture2D(grain,strip*vec2(.297,2.869));
        float lichen=smoothstep(.619,.704,flakes.g+.317*(mottle.a-.5)+.148*(fibers.r-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.517,.529,.459),lichen*.751);
        heightField=.051*fibers.b+.087*crease+.018*lichen;
      }else if(kind>26.5){
        // Smooth rusty bark peels in long thin flakes with pale seams.
        vec2 bark=vec2(.128*gardenPoint.x+.164*gardenPoint.z,gardenPoint.y*.041);
        bark.x+=.077*mottle.r+.035*sin(4.782*bark.y);
        vec4 streak=texture2D(grain,bark);
        vec4 pore=texture2D(grain,bark*vec2(2.78,1.39));
        float lost=smoothstep(.531,.643,streak.g+.247*(pore.r-.5));
        diffuseColor.rgb*=.499+.754*streak.b+.288*pore.g+.493*(mottle.a-.5);
        float patchiness=smoothstep(.537,.722,.69*mottle.r+.31*streak.g+.229*(pore.a-.5));
        float fissure=1.-smoothstep(.004,.036,abs(streak.g-.567));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.677,.357,.161),.637*lost);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.417,.389,.328),.918*patchiness);
        diffuseColor.rgb*=1.-.454*fissure;
        heightField=.019*(pore.b-.5)+.007*lost-.012*fissure+.012*patchiness;
        glaze=.064;
      }else if(kind>25.5){
        // A tight crop of the rock in the winter photograph. Coordinates
        // point into the stone, away from the lamps, cord, soil and plants.
        vec3 q=gardenPoint-vec3(574.23,1.949,964.671);
        vec2 projected=vec2(.979*q.x+.146*q.z,.135*q.x+.746*q.y-.627*q.z);
        vec2 cropUV=vec2(.562,.329)+vec2(.0248,.0277)*projected;
        // Compress near the elliptical perimeter to keep pixels moving
        // around the shoulder. A hard UV clamp streaks at a grazing angle.
        vec2 radial=(cropUV-vec2(.559,.325))/vec2(.167,.146);
        float dist=length(radial);
        float edge=max(.0,dist-.639);
        radial*=1.-edge*(1.-1./(1.+3.34*edge))/max(dist,.001);
        cropUV=vec2(.557,.325)+radial*vec2(.162,.143);
        vec3 photo=texture2D(fieldstone,cropUV).rgb;
        vec3 fine=texture2D(patina,q.xy*.317+q.z*.127).rgb;
        float value=dot(photo,vec3(.31,.581,.109));
        float split=1.-smoothstep(.143,.361,value);
        float crag=fine.r-.477;
        float foot=smoothstep(-1.91,-.921,q.y);
        heightField=.084*crag+.035*mottle.b+.071*value-.029*split;
        diffuseColor.rgb=mix(pow(photo,vec3(2.032)),diffuseColor.rgb,.065)
          *(.646+foot*.409+.391*crag+.394*(mottle.a-.46));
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
        heightField=.021*face.g+.026*mottle.b;
        diffuseColor.rgb*=mix(vec3(.52,.597,.681),vec3(1.41,1.342,1.039),bloom)*face*1.56;
        glaze=.112;
      }else if(kind>22.5){
        vec3 face=texture2D(patina,planar*.093).rgb;
        heightField=.047*face.g+.024*mottle.b;
        diffuseColor.rgb*=(.55+face*.654)*(.61+.806*mottle.g+.231*(mottle.a-.5));
      }else if(kind>21.5){
        vec3 brick=texture2D(brickFace,uv*.245).rgb;
        float moss=smoothstep(.536,.798,mottle.g);
        heightField=.043*brick.g+.019*mottle.b;
        diffuseColor.rgb*=brick*1.55*(.824+.36*mottle.b+.21*(mottle.a-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.058,.064,.021),.61*moss);
      }else if(kind>20.5){
        float fiber=texture2D(woodFiber,uv*vec2(.09,.227)).r;
        vec4 stain=texture2D(grain,uv*vec2(.068,.273));
        float pore=smoothstep(.699,.84,stain.g+.22*(mottle.b-.5));
        heightField=.024*fiber-.013*pore;
        diffuseColor.rgb*=(.391+1.18*fiber)*(.83+.297*stain.g+.061*stain.a);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.097,.116,.076),.69*pore);
        // The sheltered riser faces and feet of the posts retain green
        // staining. The exposed top of each board stays sun-bleached.
        float low=1.-smoothstep(.008,.49,tissue.w+.037*(mottle.b-.5));
        float damp=low*(1.-smoothstep(-15.,1.,gardenPoint.y));
        float bloom=smoothstep(.435,.739,.72*stain.g+.37*mottle.g+.17*(mottle.a-.5));
        diffuseColor.rgb*=1.-.188*low-.076*damp;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.064,.093,.029),damp*(.121+.529*bloom));
        // Vertical weather marks in raw supports. The composite caps
        // and treads have a much finer grain than the wood below them.
        if(gardenPoint.z<398. && gardenPoint.x>610. && gardenPoint.x<816.){
          float faded=smoothstep(.27,.48,diffuseColor.g);
          float gray=smoothstep(.378,.63,stain.b+.28*(fiber-.5));
          float age=(1.-faded)*smoothstep(.061,.41,diffuseColor.r);
          float green=smoothstep(.407,.768,bloom+.165*(mottle.b-.41));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.167,.198,.111),age*.353*green);
          diffuseColor.rgb+=age*gray*vec3(.057,.064,.077);
          diffuseColor.rgb*=.837+.236*stain.r+.126*gray;
        }
        glaze=.062;
      }else if(kind>19.5){
        // Coontie has longitudinal veins and blunt, leathery pinnae.
        // A highlight follows the length of each leaflet as it twists.
        float stripe=sin(32.*uv.x+.714*sin(6.283*uv.y)+.59*mottle.g);
        float fade=1.-smoothstep(.035,.22,fwidth(uv.x));
        float margin=smoothstep(.861,.991,abs(uv.x));
        diffuseColor.rgb*=.891+.164*uv.y+.093*stripe*fade+.136*(mottle.b-.5)+.21*margin;
        diffuseColor.rgb*=mix(vec3(.736,.814,.887),vec3(1.138,1.131,1.014),uv.y);
        heightField=.0034*stripe*fade+.0031*(mottle.b-.5);
        glaze=.52;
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
        float lip=1.-smoothstep(-.88,.52,tissue.w);
        float rim=smoothstep(.533,.916,abs(uv.x)+.17*uv.y);
        vec2 spots=uv*vec2(9.72,9.36)+.319*sin(uv.yx*vec2(9.7,14.6))+.183*sin(30.7*uv)+2.079*tissue.w;
        vec2 cell=floor(spots);
        vec4 scatter=texture2D(grain,(cell*vec2(17.,35.)+.5)/256.);
        vec4 spot=texture2D(grain,(cell.yx*vec2(25.,9.)+.5)/256.);
        vec2 local=fract(spots)-.5+.562*(vec2(scatter.a,spot.a)-.5);
        float dist=length(local*vec2(1.,.952+.33*sin(3.17*cell.y)));
        float limit=(.104+.212*smoothstep(.32,.751,spot.g)+.139*lip)
          *smoothstep(.074,.47,uv.y)*(1.-.784*rim)*(1.-smoothstep(1.24,1.732,uv.y));
        float freckle=(1.-smoothstep(limit*.724,limit+.042+.31*fwidth(dist),dist))*(1.-smoothstep(.118,.731,fwidth(spots.x)));
        freckle*=smoothstep(.247,.421,scatter.g+sin(cell.y)*.114+lip*.071)*smoothstep(.035,.121,limit);
        diffuseColor.rgb*=.934+.221*(mottle.g-.5)+.22*(mottle.b-.5)-.131*lip;
        heightField=.0067*(mottle.a-.5)+.001*freckle;
        // Follow the separate spot fields on the two upper petals and
        // lower sepals of the photographed Vanda. Keep all the throat,
        // curled margins and the back of the lip on the sculpted surface.
        float t=clamp(uv.y/1.669,0.,1.),u=uv.x;
        vec2 dorsal=vec2(295.,227.)+t*vec2(-43.,-73.)+u*vec2(42.,-23.);
        vec2 sepal=vec2(350.,494.)+t*vec2(16.,88.)+u*vec2(37.,-8.);
        vec2 tile=tissue.w<-.38?sepal:dorsal;
        vec3 sampleColor=texture2D(vanda,vec2(tile.x/612.74,1.-tile.y/652.)).rgb;
        float fleck=1.-smoothstep(.109,.359,sampleColor.g);
        float region=smoothstep(.039,.148,t)*(1.-smoothstep(.803,1.,t));
        freckle=mix(freckle,fleck,region*.862);
        float shade=sampleColor.r+.417*fleck;
        diffuseColor.rgb*=mix(1.,.517+.658*shade,region);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.187,.012,.017),.919*freckle);
        glaze=.103;
      }else if(kind>16.06){
        vec4 speckle=texture2D(grain,planar*1.276);
        float pores=speckle.b+.252*(speckle.a-.5);
        float freckles=smoothstep(.796,.96,pores);
        diffuseColor.rgb*=(.84+.294*speckle.g+.212*(pores-.5))*(1.-.44*freckles);
        heightField=(.0031*(pores-.5)+.0063*speckle.g+.003*mottle.b)*(kind>16.314?.215:1.);
        glaze=kind>16.314?.716:kind>16.18?.898:.227;
      }else if(kind>15.5){
        float shoulder=smoothstep(.72,.987,uv.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.242,.251,.034),.287*shoulder);
        diffuseColor.rgb*=.93+.085*mottle.g+.077*mottle.a;
        glaze=.341;
      }else if(kind>14.5){
        float seed=1.-smoothstep(.21,.526,uv.x);
        // Use only skin between the sepals and the drop, wrapping
        // the detail over both faces of the hollowed berry mesh.
        vec2 skinUV=vec2(709.+tissue.w*104.,677.-uv.y*103.);
        vec3 skin=texture2D(fragaria,vec2(skinUV.x/1015.,1.-skinUV.y/1080.)).rgb;
        float ripe=smoothstep(.124,.437,diffuseColor.r-diffuseColor.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.415,.207,.041),seed*(.48-.357*ripe));
        diffuseColor.rgb*=1.+ripe*(skin.r-.852);
        heightField=.009*(mottle.b-.5)-.004*seed+.013*(skin.r-.856)*ripe;
        glaze=.196+.139*ripe;
        beadLight=ripe*max(.0,skin.b-.289)*.431;
      }else if(kind>13.5){
        vec4 etch=texture2D(grain,planar*.641);
        float rust=smoothstep(.641,.83,mottle.g+.216*(etch.g-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.271,.133,.086),rust*.741);
        diffuseColor.rgb*=.199+.461*mottle.g+.577*etch.a+.38*etch.b;
        diffuseColor.rgb*=vec3(.897,.911,1.087);
        // Only the exposed face of the curved wing is stamped. Follow
        // the run of feathers in the reviewed 1080 × 810 heron portrait,
        // keeping clear of the stem crossing the left and lower edges.
        float slope=uv.y-.211*uv.x;
        float depth=clamp((15.42-slope)/9.39,0.,1.);
        float shift=uv.x-1.642*pow(depth,.53)*depth;
        float outside=smoothstep(2.34,3.19,tissue.w);
        float tips=1.-smoothstep(.596,.923,depth);
        float upper=smoothstep(13.94,15.51,slope);
        float panel=(1.-smoothstep(1.59,2.72,abs(shift+.35)))*smoothstep(5.91,8.18,slope)
          *(1.-smoothstep(15.427,15.788,slope))*max(outside,upper);
        float px=562.+16.7*shift+16.*depth-9.*upper+11.*exp(-69.*(depth-.34)*(depth-.34));
        float py=438.+147.*pow(depth,.77)-5.31*shift;
        vec3 pressed=texture2D(stamping,vec2(px/1080.,1.-py/810.)).rgb;
        float spot=smoothstep(.62,.718,etch.g+.121*mottle.a);
        float scallop=cos(69.*shift-21.*slope+etch.b*6.);
        float crack=smoothstep(.821,.983,scallop)*panel;
        vec3 alloy=pow(pressed,vec3(2.2))*vec3(1.39,1.394,1.414);
        diffuseColor.rgb=mix(diffuseColor.rgb,alloy,panel*(.378+.241*tips));
        diffuseColor.rgb*=1.-.36*crack+.226*spot;
        heightField=.026*(etch.b-.5)+panel*.048*(pressed.r-.4)-.008*crack;
        glaze=.189+.135*spot;
      }else if(kind>10.5){
        diffuseColor.rgb*=.806+.397*mottle.g+.232*(mottle.b-.5);
      }
      // Rain beads are part of each wetted surface. Their raised
      // meniscus, dark foot and bright pin reflection move with it.
      if((kind>8.5&&kind<9.5||kind>12.5&&kind<13.5||kind>14.5&&kind<15.5)
        &&abs(gardenPoint.x-${front.towers.pale[0].toFixed(1)})<8.&&abs(gardenPoint.z-${front.towers.pale[1].toFixed(1)})<11.){
        vec2 coord=kind<9.5?vec2(uv.x*61.,uv.y*17.):kind<13.5?
          vec2(uv.x*5.,uv.y*10.):vec2(gardenPoint.x+.41*gardenPoint.z,gardenPoint.y-.28*gardenPoint.z)*6.86;
        float aa=length(fwidth(coord));
        vec4 spot=texelFetch(grain,ivec2(mod(floor(coord)*vec2(47.,73.),256.)),0);
        vec4 offset=texelFetch(grain,ivec2(mod(floor(coord.yx)*vec2(19.,53.)+21.,256.)),0);
        vec2 q=fract(coord)-.5+.685*(vec2(offset.a,spot.a)-.5);
        float r=.037+.161*smoothstep(.374,.719,spot.b);
        float d=length(q*vec2(1.,.911));
        float bead=(1.-smoothstep(r-.015,r+.011+aa*.32,d))*smoothstep(.533,.71,spot.g)
          *(1.-smoothstep(.123,.524,aa));
        heightField+=.047*bead*sqrt(max(0.,1.-d*d/(r*r)));
        diffuseColor.rgb*=1.+bead*(.183-.414*d/r);
        float shine=length(q+vec2(.32,-.43)*r);
        beadLight+=bead*(.012+.423*(1.-smoothstep(.072*r,.378*r+.256*aa,shine)));
        glaze+=bead*.52;
      }
      diffuseColor.rgb*=mix(variations,vec3(1.),kind>5.5&&kind<7.5?.64:.0)*sun;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Surface gradient in world units, also on mirrored back faces.
      // Derivatives are evaluated before branching on the amount of relief.
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 bitan=cross(dy,normal),tanVec=cross(normal,dx);
      float det=dot(dx,bitan);
      vec3 grad=(bitan*dFdx(heightField)+tanVec*dFdy(heightField))*sign(det)/max(1.e-11,abs(det));
      normal=normalize(normal-grad*inversesqrt(1.+dot(grad,grad)*2.6));
    `).replace('#include <opaque_fragment>',`
      if(glaze>0.){
        vec3 viewDir=normalize(vViewPosition);
        vec3 sunDir=normalize(mat3(viewMatrix)*vec3(-.511,1.,.627));
        float sheen=pow(max(0.,dot(normal,normalize(viewDir+sunDir))),kind>14.5&&kind<15.5?74.:22.);
        float rim=pow(1.-clamp(dot(viewDir,normal),0.,1.),3.);
        float direct=clamp(length(reflectedLight.directDiffuse)/max(.019,length(diffuseColor.rgb)),0.,1.);
        float through=max(0.,-dot(normal,sunDir));
        outgoingLight+=vec3(.963,.995,1.)*((.31+.69*direct)*glaze*sun*(.775*sheen+.211*rim)+beadLight);
        if(kind>14.5&&kind<15.5||kind>16.18&&kind<16.5||kind>19.5&&kind<20.5||kind<1.5||kind>12.5&&kind<13.5){
          // Dappled skylight on the waxy ridges is visible even in shade.
          vec3 refl=transformDirectionByInverseViewMatrix(reflect(-viewDir,normal),viewMatrix);
          vec4 sky=texture2D(grain,refl.xz*vec2(.116,.171));
          float gap=smoothstep(.499,.767,sky.g+.33*(sky.b-.5));
          float gleam=pow(max(dot(normal,normalize(viewDir+sunDir)),0.),117.);
          vec3 skyTint=kind<14.?vec3(.787,.921,1.):vec3(.977,1.,.924);
          float reflected=(.027+.201*gap)*smoothstep(.341,.966,refl.y)*(.47+.53*sun);
          outgoingLight+=skyTint*glaze*(.571*gleam*direct+reflected);
        }
        if(kind<5.5||(kind>12.5&&kind<13.5))outgoingLight+=diffuseColor.rgb*vec3(.58,.56,.211)*through;
        if(kind>5.5&&kind<7.5)outgoingLight+=diffuseColor.rgb*(.213+.429*through);
        if(kind==17.)outgoingLight+=diffuseColor.rgb*(.149+.318*through);
      }
      #include <opaque_fragment>
    `)
  }
}
