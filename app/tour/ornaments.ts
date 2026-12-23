import * as T from 'three'
import {sculpt} from '../birds/shape'
import type {Parts} from './batch'
import {dockY,grade} from './grounds'
import {camelliaFrog,gargoyle} from './figures'
import {carving,seated} from './stone'
import {sunlight} from './surfaces'

// Patina is locked to the sculpture, with the same moving canopy light as
// the surrounding foliage. Use the actual casting surface for the bumps.
function finish(parts:Parts,finish:'stone'|'rust'|'terracotta'|'glaze'|'granite'|'sandstone'){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:finish==='glaze'?.23:.887,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:parts.grain}
    shader.uniforms.breeze=parts.wind
    shader.uniforms.weather={value:parts.surfaces.patina}
    shader.uniforms.finish={value:['stone','rust','terracotta','glaze','granite','sandstone'].indexOf(finish)}
    shader.vertexShader='varying vec3 castP; varying vec3 sunP;\n'+shader.vertexShader.replace(
      '#include <project_vertex>','castP=transformed;sunP=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
    shader.fragmentShader=sunlight+'uniform float finish; uniform sampler2D weather; varying vec3 castP; varying vec3 sunP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uv=vec2(castP.x+.613*castP.z,castP.y-.572*castP.z);
      vec4 m=texture2D(grain,uv*.315);
      vec4 fine=texture2D(grain,uv*1.064);
      float height=(m.b-.5)*.007+(m.a-.5)*.0041+(fine.b-.5)*.009;
      if(finish<.5){
        // Flaked whitewash, exposed aggregate on the ear tips and shins.
        float raw=smoothstep(.646,.827,m.g+.272*(fine.b-.5)+.177*smoothstep(7.,8.7,castP.y));
        diffuseColor.rgb*=.56+.43*m.g+.37*fine.a+.195*(m.a-.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.128,.094),raw*.931);
        height*=1.938;
      }else if(finish<1.5){
        float face=smoothstep(3.37,4.22,castP.y);
        float direction=mix(castP.y,.19*castP.x+castP.y*.7,face);
        float tooth=texture2D(grain,vec2(uv.x*.209,direction*1.966+castP.z*.272+.19*m.b)).b-.5;
        diffuseColor.rgb*=.395+.829*m.g+.386*fine.a+.694*tooth+.263*(m.b-.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.376,.227,.165),.361*smoothstep(.652,.812,m.b));
        height=1.641*height+.0097*tooth;
      }else if(finish<2.5){
        float moss=smoothstep(.727,.849,m.g+.239*(m.b-.5)+.143*(fine.b-.5)+.137*(1.-smoothstep(.29,2.74,castP.y)));
        diffuseColor.rgb*=.62+.504*m.r+.27*fine.b+.483*(m.b-.5)+.271*(fine.a-.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.122,.124,.069),moss*.789);
      }else if(finish>3.5){
        vec4 quartz=texture2D(grain,uv*1.369);
        float spots=m.b+.286*(fine.g-.5)+.177*(quartz.a-.5);
        float fleck=smoothstep(.647,.796,spots);
        float damp=1.-smoothstep(.299,2.218,castP.y);
        diffuseColor.rgb*=(.576+.322*m.r+.181*fine.b+.382*quartz.a)*(1.-.353*fleck-.256*damp);
        vec3 stain=texture2D(weather,uv*.162).rgb;
        diffuseColor.rgb*=.53+.732*stain+.202*(quartz.b-.5);
        if(finish>4.5){
          float base=1.-smoothstep(1.2,11.,castP.y);
          float scuff=smoothstep(.535,.726,spots+.116*(.59-stain.r)+.078*base);
          diffuseColor.rgb*=vec3(.862,.879,.921)*(.523+.519*m.g+.263*fine.a-.25*base);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084,.092,.041),.79*scuff);
        }
        height+=.033*(stain.r-.61);
        height*=2.241;
      }else{
        // Vertical runs in the turquoise, little dark flecks under the
        // rolled edge and a cobalt band above the unglazed green foot.
        float r=length(castP.xz);
        vec2 radial=castP.xz/max(r,.001);
        float y=castP.y;
        float edge=8.49+1.27*(radial.x*radial.x-radial.y*radial.y)-.23*radial.x-y;
        float angle=atan(radial.x,radial.y)/6.2831853;
        vec4 run=texture2D(grain,vec2(5.*angle+.001*m.r,.032*y));
        float pits=smoothstep(.63,.83,.62*run.b+.38*m.a+.079*fine.b);
        float rings=.037*sin(y*49.+m.b*1.18);
        float joint=y+.437*(m.g-.5)+.71*(run.g-.5)+.225*(run.a-.5);
        float flow=joint+.539*smoothstep(.56,.778,run.b);
        if(y>2.5&&(y<5.1||diffuseColor.b>diffuseColor.r)){
          vec3 blue=mix(vec3(.023,.061,.219),vec3(.036,.119,.43),m.g);
          vec3 aqua=mix(vec3(.033,.372,.721),vec3(.082,.598,.92),run.r);
          float layer=smoothstep(4.25,4.36,flow);
          vec3 glaze=mix(blue,aqua,layer);
          float stain=smoothstep(.28,.89,run.b+.169*(m.a-.5));
          glaze*=1.-.72*pits*(1.-smoothstep(.01,1.35,edge))-.24*stain;
          glaze*=.982+rings+.184*(fine.a-.5)+.18*(m.b-.5);
          float lip=1.-smoothstep(.015,.101,edge);
          float base=y+.113*(m.g-.5)+.053*(run.b-.5);
          vec3 foot=vec3(.22,.319,.117)*(.914+.118*m.g+.22*(run.b-.5)+rings);
          glaze=mix(vec3(.042,.105,.086),glaze,smoothstep(3.083,3.16,base));
          glaze=mix(foot,glaze,smoothstep(2.928,3.021,base));
          diffuseColor.rgb=mix(glaze,vec3(.38,.753,.946),lip*.906);
          height=.0024*(run.b-.5)-.0028*pits+.006*layer;
        }else if(y>=5.1){
          // The exposed soil shows through below the glaze on the inside.
          float soil=.61+.52*m.g+.486*(fine.b-.5)+.32*(m.a-.5);
          diffuseColor.rgb=vec3(.164,.082,.044)*soil;
          height+=.045*(fine.g-.5);
        }else{
          diffuseColor.rgb*=.914+.118*m.g+.22*(run.b-.5)+rings;
          height*=.46;
        }
      }
      diffuseColor.rgb*=shadeAt(sunP);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
      vec3 cu=cross(dv,normal),cv=cross(normal,du);
      float d=dot(du,cu);
      vec3 slope=sign(d)*(dFdx(height)*cu+dFdy(height)*cv);
      normal=normalize(max(abs(d),1.e-10)*normal-slope*.524);
    `)
  }
  return mat
}

// Both pots have an open lip. The same angular coordinate continues across
// the shoulder, rolled edge and inner wall, including the dips in the glaze.
function vessel(parts:Parts,clay:boolean){
  const pot=sculpt(true)
  const profile=clay?
    [[0,2.61],[.6,3.15],[2.34,4.19],[5.32,4.62],[6.54,4.58],[6.65,4.95],[9.22,5.04],[9.33,4.94],
      [9.23,4.67],[7.02,4.46],[5.11,4.27],[3.8,3.78],[3.69,0]]:
    [[0,2.54],[.21,2.83],[1.48,3.65],[3.47,4.47],[5.91,4.98],[8.31,5.16],[8.49,5.07],
      [8.48,4.939],[8.31,4.84],[6.59,4.78],[5.46,4.58],[5.44,0]]
  const last=profile.length-1
  function point(t:number,u:number,v:number){
    const i=Math.min(last-1,Math.floor(t*last)),f=t*last-i
    const [a,b]=profile[i],[c,d]=profile[i+1],y=a+(c-a)*f,r=b+(d-b)*f
    const wave=clay?.854*v+.28*(u*u-v*v)+.214*Math.cos(3.41*u-1.64*v):1.27*(u*u-v*v)-.23*u
    const angle=Math.atan2(u,v)
    const noise=.41*Math.sin(33*angle)+.22*Math.cos(46*angle)+.37*Math.sin(11*angle)
    return {i,y:y+wave*(y/(clay?9.33:8.49))**4,r,noise}
  }
  pot.surface(last*14,176,(t,u,v)=>{
    const {y,r}=point(t,u,v)
    const square=clay?1+.155*Math.pow(2*u*v,2)*Math.min(1,(y/8.992)**3):1
    return [r*u*square,y,-r*v*square]
  },(t,u,v)=>{
    const {i,y,noise}=point(t,u,v)
    const fleck=Math.sin(t*217+u*769+v*107)
    if(i===last-1)return clay?0x895336:fleck>.47?0x74503b:0x684333
    if(clay){
      if(i>7)return 0xad6246
      if(i===4)return 0x9a583b
      return fleck+noise>1.22?0xcca083:y>6.58?0xd59872:0xc58c6a
    }
    const blue=y+noise*.14
    if(blue<2.91)return 0x819960
    if(blue<3.14)return 0x426260
    if(blue<4.27+.36*noise+.132*fleck)return blue<3.62?0x284475:0x325998
    if(i===6)return 0x76c8e3
    if(i===7||i===5||i===8)return fleck+noise>.93?0x19457a:0x2888b5
    return fleck>.91?0x2e86ad:0x329ec9
  })
  if(clay){
    // The brow band overhangs the forehead. Model both eyelids in relief,
    // with a continuous bridge, a flat tip and two small nostrils.
    const terra=0xc68e6c,shade=0x875339,high=0xd49c76
    for(const s of [-1,1]){
      pot.oval([4.533*s,4.76,.14],[.54,1.061,.61],terra,-s*.15,22)
      pot.oval([4.85*s,4.82,.43],[.157,.624,.368],0xaf7454,.11,18)
      // Continuous eyelids taper at both corners, with a crease below.
      for(let j=0;j<4;j++)pot.surface(59,16,(t,u,v)=>{
        const x=.218+2.627*t,z=Math.sqrt(4.623**2-x*x)
        const arch=Math.sin(Math.PI*t),r=arch**.47
        const y=j===0?5.221+.436*arch+.01*t:j===1?5.055-.059*arch:j===2?4.97-.28*arch:4.907-.324*arch
        const span=j===0?.159:j===1?.244:j===2?.048:.062
        const depth=j===0?.273:j===1?.216:j===2?.096:.119
        return [s*x,y+span*r*u,z-.006+r*depth*v]
      },[high,terra,shade,high][j])
      pot.oval([.336*s,2.478,4.299],[.289,.187,.306],terra)
      pot.oval([.278*s,2.42,4.546],[.115,.051,.057],shade)
      pot.oval([s*.372,1.716,4.114],[.486,.094,.186],shade,.05*s)
      pot.oval([s*.357,1.803,4.174],[.519,.096,.17],high,.02*s)
    }
    pot.oval([0,5.89,4.578],[.141,.168,.112],high)
    pot.oval([0,1.579,4.11],[.716,.14,.215],terra,0,22)
    pot.taper([0,2.52,4.432],[0,5.446,4.403],.446,.192,high)
    pot.oval([0,2.599,4.466],[.417,.245,.436],terra)
  }
  const mesh=pot.mesh(finish(parts,clay?'terracotta':'glaze'))
  mesh.castShadow=true;mesh.receiveShadow=true
  return mesh
}

function rabbit(parts:Parts,brown=false){
  const f=sculpt(true)
  const stone=brown?0xa0644a:0xe2ded2,dark=brown?0x623726:0xb1a998,pit=brown?0x452318:0x928a7b
  const pi=Math.PI
  // Pear-shaped trunk, broad at the haunches. The white cast leans
  // forward, paws raised. The shorter iron rabbit sits back on its feet.
  f.surface(46,52,(t,u,v)=>{
    const d=Math.sin(pi*t)**.51*(1.53-.586*t)*(brown?1.218:.956)
    return [d*u,4.864*t,d*v-.396+t*t*.641]
  },stone)
  f.surface(43,58,(t,u,v)=>{
    const r=Math.sin(pi*t)**.586*(1.61-.892*t)
    return [u*r,4.56+v*r-t*t*.674,-.771+t*2.951]
  },stone)
  for(const s of [-1,1]){
    const ear=(t:number,u:number,v:number)=>{
      const w=(.262+.254*Math.sin(t*2.614))*(1-.294*t)*Math.min(1,Math.sqrt(6*(1-t)))
      const x=s*(.527+(s===1?.967:.187)*t)
      const y=5.03+(s===1?3.06:3.691)*t
      return [x+u*w,y,.297-t*.287+w*v*(v>.1?.737-.341*(1-u*u):.812)]
    }
    f.surface(46,26,(t,u,v)=>{
      const [x,y,z]=ear(t,u,v)
      return [x,y,z]
    },(t,u,v)=>v>.1&&Math.abs(u)<.618&&t<.93&&t>.184?dark:stone)
    f.oval([s*1.029,1.437,-.32],[.623,1.29,.923],stone,.152*s,18)
    f.oval([s*1.116,.399,.557],[.411,.389,.981],stone,.042*s,19)
    for(let j=0;j<3;j++)f.oval([s*(.919+j*.192),.329,1.286],[.158,.21,.34],stone,.08*s,11)
    f.oval([s*.341,4.019,1.788],[.407,.336,.359],stone)
    // Recessed eyes under the cast brow line. The white rabbit is
    // unpainted, including the shallow bead inside the socket.
    f.oval([s*.872,4.61,1.122],[.184,.216,.21],brown?pit:dark,-s*.024,17)
    f.oval([s*.964,4.603,1.185],[.137,.169,.17],stone,-s*.082,18)
    if(brown)f.oval([s*1.069,4.617,1.244],[.061,.088,.088],pit,0,14)
    f.oval([s*.912,4.891,1.079],[.181,.113,.435],stone,-s*.21,15)
    const path=brown?[[s*1.05,3.53,.425],[s*.874,2.367,1.043],[s*.459,2.248,1.417],[s*.36,1.676,1.664]]:
      [[s*.853,3.431,.494],[s*1.043,3.213,1.249],[s*.923,3.931,1.678],[s*.411,4.156,1.686]]
    const arm=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)))
    const along=new T.Vector3(),b=new T.Vector3()
    f.surface(44,26,(t,u,v)=>{
      const p=arm.getPoint(t),d=arm.getTangent(t)
      along.set(1,0,0).cross(d).normalize()
      b.crossVectors(d,along)
      const w=(.497-.186*t)*Math.min(1,Math.sqrt(7*(1-t)))
      p.addScaledVector(along,u*w).addScaledVector(b,v*w)
      return [p.x,p.y,p.z]
    },stone)
    for(let j=0;j<3;j++)f.oval(brown?[s*(.241+.144*j),1.768,1.708]:[s*.536,4.226-.142*j,1.823],
      brown?[.119,.195,.129]:[.208,.121,.139],stone,.05*s,11)
  }
  f.oval([0,3.987,2.112],[.222,.15,.124],brown?dark:stone)
  f.oval([0,1.429,-1.414],[.562,.617,.571],stone)
  const mesh=f.mesh(finish(parts,brown?'rust':'stone'))
  mesh.scale.set(brown?1.145:1,brown?.889:1,1)
  mesh.receiveShadow=true
  return mesh
}

export function ornaments(scene:T.Scene,parts:Parts){
  parts.level(dockY,()=>parts.frame('blue-pot',672,4.62,235,17.55,1.60,.367,.378,.736))
  parts.frame('planter-face',480,4.71,323,18.29,.761,.335,.413,.755)
  parts.frame('white-rabbit',412,4.27,838,15.61,3.298,.427,.78)
  parts.frame('rabbit',817,3.57,886,14.714,-1.391,.353,.712)
  const glazed=vessel(parts,false),face=vessel(parts,true),hare=rabbit(parts)
  glazed.position.set(672,dockY,235);glazed.rotation.y=1.85
  face.position.set(480,grade(480,323),323);face.rotation.y=1.186
  hare.position.set(412,grade(412,838),838);hare.rotation.y=2.711
  const rust=rabbit(parts,true)
  rust.position.set(817,grade(817,886),886)
  rust.rotation.y=-.61
  const small=seated().mesh(finish(parts,'granite'))
  small.rotation.y=3.39
  parts.place(small,623,0,940)
  const tall=carving().mesh(finish(parts,'sandstone'))
  tall.rotation.y=.29
  parts.place(tall,588,0,837)
  parts.seeded(134120,()=>{
    const frog=camelliaFrog(parts),guardian=gargoyle(parts)
    const green=frog.s.mesh(finish(parts,'granite'))
    green.rotation.y=frog.yaw
    parts.place(green,605,0,943)
    const stone=guardian.s.mesh(finish(parts,'granite'))
    stone.rotation.y=guardian.yaw
    parts.place(stone,470,0,509)
  })
  scene.add(glazed,face,hare,rust)
}
