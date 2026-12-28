import * as T from 'three'
import {sculpt} from '../birds/shape'
import type {Parts} from './batch'
import {dockY,grade} from './grounds'
import {front} from '../model'
import {camelliaFrog,gargoyle,lawnFigure} from './figures'
import {carving,seated,lotusFrog} from './stone'
import {sunlight} from './surfaces'

// Patina is locked to the sculpture, with the same moving canopy light as
// the surrounding foliage. Use the actual casting surface for the bumps.
function finish(parts:Parts,finish:'stone'|'rust'|'terracotta'|'glaze'|'granite'|'sandstone'|'bronze'|'chalk'|'ochre'){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:finish==='glaze'?.23:.887,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:parts.grain}
    shader.uniforms.breeze=parts.wind
    shader.uniforms.porcelain={value:parts.surfaces.porcelain}
    shader.uniforms.weather={value:parts.surfaces.patina}
    shader.uniforms.finish={value:['stone','rust','terracotta','glaze','granite','sandstone','bronze','chalk','ochre'].indexOf(finish)}
    shader.vertexShader='varying vec3 castP; varying vec3 sunP;\n'+shader.vertexShader.replace(
      '#include <project_vertex>','castP=transformed;sunP=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
    shader.fragmentShader=sunlight+'uniform float finish; uniform sampler2D weather,porcelain; varying vec3 castP; varying vec3 sunP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uv=vec2(castP.x+.613*castP.z,castP.y-.572*castP.z);
      vec4 m=texture2D(grain,uv*.315);
      vec4 fine=texture2D(grain,uv*1.064);
      float height=(m.b-.5)*.007+(m.a-.5)*.0041+(fine.b-.5)*.009;
      if(finish<.5){
        // Flaked whitewash, exposed aggregate on the ear tips and shins.
        float raw=smoothstep(.652,.764,m.g+.234*(fine.b-.5)+.073*smoothstep(7.,8.7,castP.y)
          +.118*(1.-smoothstep(.344,1.988,castP.y)));
        diffuseColor.rgb*=.56+.43*m.g+.37*fine.a+.195*(m.a-.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.128,.094),raw*.931);
        vec3 chips=texture2D(weather,uv*.423).rgb;
        float grains=smoothstep(.67,.78,fine.b+.296*(m.a-.5)+.221*(chips.r-.49));
        diffuseColor.rgb*=vec3(1.124,1.135,1.181)*(.757+.461*chips-.771*grains);
        height=height*2.692-.019*grains-.023*raw;
      }else if(finish<1.5){
        // The rusty casting is cut with rows of short chisel marks.
        // Follow the muzzle toward the nose, the belly in a low arc,
        // and the ear channels vertically. Filter distant grooves.
        float face=smoothstep(3.281,4.104,castP.y);
        float ear=smoothstep(5.372,5.895,castP.y);
        float center=castP.y+.193*castP.z*castP.z-.117*abs(castP.x);
        float cheek=castP.y+.326*castP.z+.069*abs(castP.x)+.053*sin(2.83*castP.y+castP.z);
        float across=mix(mix(center,cheek,face),castP.x+.341*castP.z,ear);
        float along=mix(castP.x+.843*castP.z,castP.y,ear);
        float curl=across*71.+1.837*sin(12.42*along+across*4.217)+m.b*4.61+fine.b*3.844;
        float fade=1.-smoothstep(1.34,5.24,fwidth(curl));
        float score=smoothstep(.26,.94,cos(curl))*fade;
        vec4 rust=texture2D(grain,vec2(along*.237,across*.883));
        float orbit=length((vec3(abs(castP.x),castP.yz)-vec3(.974,4.626,1.229))*vec3(.827,1.319,1.084));
        float cut=score*(.083+.675*rust.a)*smoothstep(.249,.397,orbit)*(.914-.379*face);
        diffuseColor.rgb*=vec3(.931,.941,1.168)*(.561+.396*m.g+.329*fine.a+.548*rust.b-.493*cut);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.023,.016),cut*.443);
        diffuseColor.rgb+=vec3(.125,.081,.06)*smoothstep(.779,.907,rust.b);
        float dimple=smoothstep(.617,.74,rust.g+.228*(m.g-.5));
        diffuseColor.rgb*=.88+.314*m.b-.466*dimple;
        height=height*3.313+.073*(rust.b-.5)-.039*cut-.023*dimple;
      }else if(finish<2.5){
        float moss=smoothstep(.727,.849,m.g+.239*(m.b-.5)+.143*(fine.b-.5)+.137*(1.-smoothstep(.29,2.74,castP.y)));
        diffuseColor.rgb*=.62+.504*m.r+.27*fine.b+.483*(m.b-.5)+.271*(fine.a-.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.122,.124,.069),moss*.789);
        vec3 streak=texture2D(weather,uv*vec2(.22,.118)).rgb;
        float salt=smoothstep(.468,.736,streak.g+.15*(m.b-.5)+.119*(fine.a-.5));
        diffuseColor.rgb*=vec3(1.136,1.176,1.231)*(.714+.624*streak);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.924,.77,.614),.168*salt);
        float lower=1.-smoothstep(.134,4.23,castP.y);
        float lip=1.-smoothstep(.0,.174,abs(castP.y-6.524)+.069*(m.g-.44));
        diffuseColor.rgb*=1.-.347*lower-.239*moss-.393*lip;
        height+=.0071*salt+.022*(streak.r-.493);
      }else if(finish>3.5){
        vec4 quartz=texture2D(grain,uv*1.369);
        float grit=texture2D(grain,uv*.128).a;
        float spots=m.b+.286*(fine.g-.5)+.177*(quartz.a-.5);
        float fleck=smoothstep(.647,.796,spots);
        float damp=1.-smoothstep(.299,2.218,castP.y);
        diffuseColor.rgb*=(.576+.322*m.r+.181*fine.b+.382*quartz.a)*(1.-.353*fleck-.256*damp);
        vec3 stain=texture2D(weather,uv*.162).rgb;
        diffuseColor.rgb*=.55+.712*stain+.202*(quartz.b-.5)+.593*(grit-.491);
        if(finish<4.5){
          float pits=smoothstep(.661,.868,grit+.354*(m.r-.5)+.152*(fine.g-.5));
          float soil=1.-smoothstep(1.027,5.34,castP.y);
          diffuseColor.rgb*=vec3(1.054,1.19,1.338)*(1.109-.659*pits-.236*soil);
          float bib=1.-smoothstep(.82,1.17,abs(castP.x)*.912+abs(castP.y-5.901)*.747);
          float bowl=1.-smoothstep(.29,1.91,length((castP.xy-vec2(0.,4.019))*vec2(.878,1.136)));
          float seams=smoothstep(.487,.836,.712*stain.r+.369*m.r+.348*(quartz.a-.5));
          diffuseColor.rgb*=(1.-.296*bib-.24*bowl)*(1.061-.372*seams);
          height+=.017*(grit-.5)-pits*.023-.011*seams;
        }
        if(finish>6.5){
          // A pale cast under the vines, and a warmer one by the canna.
          // Dirt stays along the lower folds, algal spots reach the knees.
          float lime=smoothstep(.617,.839,.66*stain.g+.42*m.g+.13*(quartz.a-.5));
          float earth=1.-smoothstep(.18,3.08,castP.y);
          float soot=smoothstep(.48,.705,.39*stain.r+.43*m.g+.31*(quartz.b-.5)+.163*earth);
          diffuseColor.rgb*=finish>7.5 ? vec3(1.36,1.347,1.259) : vec3(1.369,1.473,1.611);
          diffuseColor.rgb*=1.+.38*lime-.278*soot-.153*earth;
          if(finish>7.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.126,.087,.031),
            smoothstep(.493,.718,spots+.097*earth-.269*stain.g)*.613);
          height=.013*(m.b-.5)+.017*(stain.r-.51)+.003*(fine.a-.5);
        }else if(finish>5.5){
          // Green oxidation has worn away at the tops of the eyes,
          // bridge of the nose, and around the raised feet.
          float burnish=smoothstep(.511,.811,.601*m.r+.327*m.g+.18*fine.b+
             .088*smoothstep(2.,3.2,castP.z)+.07*damp);
          vec3 verdigris=vec3(.204,.351,.342)*(.619+.943*stain.g);
          vec3 ochre=vec3(.484,.284,.168)*(.708+.523*fine.g);
          diffuseColor.rgb=mix(diffuseColor.rgb, mix(verdigris,ochre,burnish),.53);
          diffuseColor.rgb*=1.12+.583*(m.b-.5)+.397*(quartz.a-.5)-.24*damp;
          height+=.019*(stain.g-.59)+.016*burnish;
        }else if(finish>4.5){
          float base=1.-smoothstep(1.2,11.,castP.y);
          float scuff=smoothstep(.535,.726,spots+.116*(.59-stain.r)+.078*base);
          float coarse=smoothstep(.553,.781,m.b+.312*(fine.g-.5)+.15*(grit-.5));
          float mask=smoothstep(8.8,15.,castP.y);
          float ochre=1.-smoothstep(.159,.662,abs(stain.r-.551)+.091*quartz.g);
          float flakes=smoothstep(.573,.749,quartz.g+.349*(grit-.5)+.242*(stain.g-.5));
          diffuseColor.rgb*=vec3(.827,.947,1.144)*(.432+.609*m.g+.375*fine.a-.296*base);
          diffuseColor.rgb*=1.-.478*coarse+.358*mask*ochre;
          height+=.047*(grit-.5)-.023*coarse+.014*flakes;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.063,.038),.825*scuff);
          diffuseColor.rgb+=vec3(.089,.076,.061)*flakes;
        }
        height+=(finish>6.5?.008:.033)*(stain.r-.61);
        height*=finish<4.5?1.686:2.094;
      }else{
        // Vertical runs in the turquoise, little dark flecks under the
        // rolled edge and a cobalt band above the unglazed green foot.
        float r=length(castP.xz);
        vec2 radial=castP.xz/max(r,.001);
        float y=castP.y;
        float edge=8.49+1.48*(radial.x*radial.x-radial.y*radial.y)-.267*radial.x-y;
        float angle=atan(radial.x,radial.y)/6.2831853;
        vec4 run=texture2D(grain,vec2(5.*angle+.001*m.r,.032*y));
        float pits=smoothstep(.572,.784,.62*run.b+.38*m.a+.079*fine.b+.129*fine.a);
        float rings=.037*sin(y*49.+m.b*1.18);
        float joint=y+.437*(m.g-.5)+.71*(run.g-.5)+.225*(run.a-.5);
        float flow=joint+.539*smoothstep(.56,.778,run.b);
        if(y>2.5&&(y<5.1||diffuseColor.b>diffuseColor.r)){
          vec3 blue=mix(vec3(.023,.061,.219),vec3(.036,.119,.43),m.g);
          vec3 aqua=mix(vec3(.033,.372,.721),vec3(.082,.598,.92),run.r);
          float layer=smoothstep(4.25,4.36,flow);
          vec3 glaze=mix(blue,aqua,layer);
          float stain=smoothstep(.28,.89,run.b+.169*(m.a-.5));
          glaze*=1.-.85*pits*(1.-smoothstep(.19,1.78,edge))-.302*stain;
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
        // Trace the wavy edge, blue glaze run and foot on the visible
        // wall of the 1060 × 955 garden photograph. The unphotographed
        // side and the hollow stay procedural. Colors follow the pot
        // when the camera turns and the reflection moves independently.
        float across=dot(radial,vec2(.968912,.247404));
        float front=dot(radial,vec2(-.247404,.968912));
        float outside=r-smoothstep(4.,5.84,y)*5.239;
        float weight=smoothstep(.294,.619,front)*smoothstep(-.032,.047,outside);
        if(weight>0.){
          float band=clamp((y-2.96)/(edge+y-2.96),0.,1.);
          float foot=clamp(y/2.96,0.,1.);
          float px=mix(469.+across*(152.+127.*foot),528.+389.*across,band);
          float lower=mix(778.-57.*across*across,629.-86.*across*across+14.*across,foot);
          const float rim[13]=float[13](161.,113.,125.,159.,198.,245.,297.,326.,332.,313.,274.,230.,187.);
          float column=clamp(6.+6.*across,0.,11.999);
          int left=int(column);
          float top=mix(rim[left],rim[left+1],fract(column));
          float py=mix(lower,top+7.,band);
          vec3 paint=texture2D(porcelain,vec2(px/1060.,1.-py/955.)).rgb;
          vec3 pigment=pow(paint,vec3(2.2))*vec3(1.17,1.12,1.13);
          weight*=smoothstep(.037,.206,edge);
          diffuseColor.rgb=mix(diffuseColor.rgb,pigment,.977*weight);
          height+=weight*(.0191*paint.b+.0093*paint.r);
        }
        diffuseColor.rgb*=1.04+.483*(1.-smoothstep(2.83,3.15,y));
      }
      diffuseColor.rgb*=shadeAt(sunP);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
      vec3 cu=cross(dv,normal),cv=cross(normal,du);
      float d=dot(du,cu);
      vec3 slope=sign(d)*(dFdx(height)*cu+dFdy(height)*cv);
      normal=normalize(max(abs(d),1.e-10)*normal-slope*.524);
    `).replace('#include <opaque_fragment>',`
      if(finish>2.5&&finish<3.5&&castP.y>2.99){
        vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float gap=texture2D(grain,reflected.xz*vec2(1.241,.833)+castP.y*.0094).b;
        float opening=smoothstep(.52,.734,gap)*smoothstep(.135,.81,reflected.y);
        float fresnel=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=vec3(.63,.84,1.)*opening*(.13+.775*fresnel);
      }
      #include <opaque_fragment>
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
    const wave=clay?.854*v+.28*(u*u-v*v)+.214*Math.cos(3.41*u-1.64*v):1.48*(u*u-v*v)-.267*u
    const angle=Math.atan2(u,v)
    const noise=.41*Math.sin(33*angle)+.22*Math.cos(46*angle)+.37*Math.sin(11*angle)
    return {i,y:y+wave*(y/(clay?9.33:8.49))**4,r,noise}
  }
  pot.surface(last*14,176,(t,u,v)=>{
    const {y,r,i}=point(t,u,v)
    const square=clay?1+.155*Math.pow(2*u*v,2)*Math.min(1,(y/8.992)**3):1.076
    const grit=i===last-1?.066*Math.sin(u*137+v*23+r*8.917)*Math.sin(r*19.262)*Math.min(1,r):0
    return [r*u*square,y+grit,-r*v*square]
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
  const stone=brown?0x865641:0xf1f0ed,dark=brown?0x623726:0xb1a998,pit=brown?0x452318:0x928a7b
  const pi=Math.PI
  // Pear-shaped trunk, broad at the haunches. The white cast leans
  // forward, paws raised. The shorter iron rabbit sits back on its feet.
  f.surface(46,52,(t,u,v)=>{
    const d=Math.sin(pi*t)**(brown?.409:.51)*(1.53-.586*t)*(brown?1.412:.956)
    return [d*u,4.864*t,d*v-.396+t*t*.641]
  },stone)
  f.surface(43,58,(t,u,v)=>{
    const r=Math.sin(pi*t)**(brown?.479:.586)*(1.61-.892*t)
    return [u*r,4.56+v*r-t*t*.674,-.771+t*2.951]
  },stone)
  for(const s of [-1,1]){
    const ear=(t:number,u:number,v:number)=>{
      const w=(.262+.254*Math.sin(t*2.614))*(1-.294*t)*Math.min(1,Math.sqrt(6*(1-t)))
      const reach=brown?(s===1?.967:.187):(s===1?1.378:.521)
      const x=s*(.527+reach*t),y=5.03+(s===1?(brown?3.06:2.407):3.691)*t
      const tilt=brown?.287:s===1?1.235:.696
      return [x+u*w,y-(brown?0:s*reach*u*w*.308),.297-t*tilt+w*v*(v>.1?.737-.341*(1-u*u):.812)]
    }
    f.surface(46,26,(t,u,v)=>{
      const [x,y,z]=ear(t,u,v)
      return [x,y,z]
    },(t,u,v)=>v>.1&&Math.abs(u)<.618&&t<.93&&t>.184?dark:stone)
    f.oval([s*1.029,1.437,-.32],[.623,1.29,.923],stone,.152*s,18)
    f.oval([s*1.116,.399,.557],[.411,.389,.981],stone,.042*s,19)
    for(let j=0;j<3;j++)f.oval([s*(.919+j*.192),.329,1.286],[.158,.21,.34],stone,.08*s,11)
    f.oval([s*.341,4.019,1.788],brown?[.369,.307,.32]:[.407,.336,.359],stone)
    // Recessed eyes under the cast brow line. The white rabbit is
    // unpainted, including the shallow bead inside the socket.
    f.oval([s*(brown?.964:.896),4.61,1.122],brown?[.218,.236,.234]:[.152,.143,.179],brown?pit:dark,-s*.024,17)
    f.oval([s*(brown?1.069:.96),4.603,1.185],brown?[.148,.167,.163]:[.103,.122,.114],stone,-s*.082,18)
    if(brown)f.oval([s*1.176,4.617,1.244],[.077,.094,.089],0x251716,0,14)
    f.oval([s*.912,4.891,1.079],brown?[.181,.113,.435]:[.116,.063,.287],stone,-s*.21,15)
    const path=brown?[[s*.726,3.498,.349],[s*.991,2.918,.659],[s*.869,2.369,1.052],[s*.493,2.243,1.448],[s*.311,1.797,1.591]]:
      s<0?[[-.747,3.428,.594],[-.993,3.82,1.146],[-.799,3.65,1.755],[-.673,3.235,1.962],[-.484,2.937,1.869]]:
      [[.839,3.219,.368],[.979,3.535,1.038],[.786,3.821,1.659],[.422,3.935,1.926]]
    const arm=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)))
    const along=new T.Vector3(),b=new T.Vector3()
    f.surface(44,26,(t,u,v)=>{
      const p=arm.getPoint(t),d=arm.getTangent(t)
      along.set(1,0,0).cross(d).normalize()
      b.crossVectors(d,along)
      const w=(brown?.551-.237*t:.407-.127*t)*Math.min(1,Math.sqrt(7*(1-t)),Math.sqrt(8*t))
      p.addScaledVector(along,u*w).addScaledVector(b,v*w)
      return [p.x,p.y,p.z]
    },stone)
    for(let j=0;j<3;j++)f.oval(brown?[s*(.241+.144*j),1.768,1.708]:s<0?[-.524,3.013,1.793+.118*j]:[.462,4.067-.124*j,1.859],
      brown?[.119,.195,.129]:s<0?[.123,.18,.089]:[.178,.106,.139],stone,.05*s,11)
  }
  f.oval([0,3.987,2.112],[.222,.15,.124],brown?dark:stone)
  f.oval([0,1.429,-1.414],[.562,.617,.571],stone)
  const mesh=f.mesh(finish(parts,brown?'rust':'stone'))
  mesh.scale.set(brown?1.071:1,brown?.943:1,1)
  mesh.receiveShadow=true
  return mesh
}

export function ornaments(scene:T.Scene,parts:Parts){
  parts.seeded(310891,()=>{
    const [x,z]=front.lawnFigure,[u,v,w,d]=front.pottingBag
    const figure=lawnFigure().mesh(finish(parts,'stone'))
    figure.rotation.set(.034,1.18,.069,'YXZ')
    parts.place(figure,x,0,z)
    parts.part('bag',0x80475c,u+w/2,1.092,v+d/2,w,2.311,d,-.173)
    for(let i=0;i<16;i++){
      const a=x-3.04-parts.rand()*4.72,b=z+parts.rand()*7.18-5.42
      const h=2+parts.rand()*4.21
      parts.bar(0x696735,[a,.05,b],[a+.48,h,b+.72],.047,true)
      for(let j=0;j<7;j++){
        const t=(j+1)*.135,k=i*1.6+j*2.74
        parts.leaf(0x497030,a+.48*t,h*.66*t,b+.72*t,.344,.864,k,1.179,'toothed')
        parts.part('scarlet',j%2?0xc72924:0xe34635,a+.44,h*(.621+.376*t),b+.71,.483,.621,.467,k,.833)
      }
    }
  })
  parts.level(dockY,()=>parts.frame('blue-pot',672,4.87,235,13.439,1.588,.321,.293,1.044,2.271))
  parts.frame('planter-face',481.019,4.672,323.967,14.34,.668,.36,.153,.965,1.315)
  parts.frame('white-rabbit',397,4.36,804,11.482,3.11,.454,.765,.787,1.572)
  parts.frame('rabbit',817,3.857,886,10.112,-1.321,.419,.717,.83,1.12)
  parts.seeded(817886,()=>{
    for(let i=0;i<28;i++){
      const a=i*2.399,r=2.087+parts.rand()*4.748,x=817+Math.sin(a)*r,z=886+Math.cos(a)*r
      for(let j=0;j<5;j++){
        const k=j*2.4+a,len=.75+parts.rand()*1.51
        const end:[number,number,number]=[x+Math.sin(k)*len,.25+parts.rand()*.723,z+Math.cos(k)*len]
        parts.bar(0x506826,[x,0,z],end,.023,true)
        for(let b=0;b<5;b++){
          const t=.273+.169*b
          parts.leaf([0x507626,0x749c2f,0x859a3c,0x81a345][(i+b)%4],
            x+(end[0]-x)*t,t*end[1],z+(end[2]-z)*t,b%2?.256:.38,.383+parts.rand()*.493,k+(b%2?1.276:-1.219),1.285,'herb')
        }
      }
      if(i%3===1)parts.bar(0x957754,[x,0,z],[x+1.353*parts.rand(),.547,z+1.711],.029,true)
    }
    for(let i=0;i<14;i++)parts.part('grass',i%3?0x85a63e:0x568334,816.21,0,883.794,.446,3.726+parts.rand()*1.312,3.062,i*2.399,.239)
  })
  const glazed=vessel(parts,false),face=vessel(parts,true),hare=rabbit(parts)
  glazed.position.set(672,dockY,235);glazed.rotation.y=1.85
  face.position.set(480,grade(480,323),323);face.rotation.y=1.186
  hare.position.set(397,grade(397,804),804);hare.rotation.y=2.711
  const rust=rabbit(parts,true)
  rust.position.set(817,grade(817,886),886)
  rust.rotation.y=-.61
  const meditating=lotusFrog().mesh(finish(parts,'ochre'))
  meditating.rotation.y=-1.768
  parts.place(meditating,511,-.174,325)
  const small=seated().mesh(finish(parts,'granite'))
  small.rotation.y=3.39
  parts.place(small,623,0,940)
  const tall=carving().mesh(finish(parts,'sandstone'))
  tall.rotation.y=.146
  parts.place(tall,588,0,837)
  parts.seeded(134120,()=>{
    // Thready stems and tiny opposite leaves reach the planter's left ear.
    for(let i=0;i<13;i++){
      const a=1.018+i*.279,r=6.464+.418*Math.sin(i*3.8)
      const x=480+r*Math.cos(a),z=323+r*Math.sin(a)
      let from:[number,number,number]=[x,-.1,z]
      for(let j=1;j<=5;j++){
        const v=j*.962
        const to:[number,number,number]=[x+.547*Math.sin(v+i),v*(.33+.822*parts.rand()*.12+.819*(i%4)/3),z+.67*Math.cos(v)]
        parts.bar(0x7d684c,from,to,.052,true)
        if(i%4)for(const k of [-1,1])
          parts.leaf(k>0?0x456530:0x739141,...to,.456,.917,i+v+1.56*k,1.247,'toothed')
        from=to
      }
    }
    parts.seeded(480323,()=>{
      // Groundcover across the feet, with the dried stem crossing
      // just in front of the nose. Keep the opening clear.
      for(let i=0;i<35;i++){
        const a=i*2.4,r=4.746+parts.rand()*2.443
        const u=480+r*Math.sin(a),v=323+r*Math.cos(a),h=.281+parts.rand()**2*2.394
        const end:[number,number,number]=[u+.476*Math.sin(1.67*a),h,v+.318*Math.cos(2*a)]
        parts.bar(0x637347,[u,0,v],end,.029,true)
        for(let k=0;k<3;k++){
          parts.leaf(k%2?0x4d7336:0x67812c,...end,.467,.666,k*2.094+a,1.037+.47*parts.rand(),'heartleaf')
        }
      }
      parts.bar(0x685748,[485.771,0,325.555],[485.088,5.07,325.397],.047,true)
    })
    parts.seeded(481329,()=>{
      // A few upright, branched shoots hide the ear and skirt of the
      // pot. The bottom leaves mingle with the groundcover.
      const vines=[[481.061,329.014,7.108],[482.572,328.986,5.584],
        [478.603,329.622,6.811],[486.682,323.836,4.396],[485.792,324.369,2.147],[486.118,321.119,7.613]]
      for(const [i,[a,b,h]] of vines.entries()){
        let last:[number,number,number]=[a,0,b]
        for(let j=1;j<=10;j++){
          const t=j/10
          const end:[number,number,number]=[a+.463*Math.cos(j*.687+i),t*h,b+.371*Math.sin(j*.721)]
          parts.bar(i%2?0x766441:0x665233,last,end,.061-.033*t,true)
          if(j%2===0){
            const dx=.836*Math.sin(i+2.291*j),dz=.716*Math.cos(i+2.291*j)
            const tip:[number,number,number]=[end[0]+dx,end[1]+.488*parts.rand(),end[2]+dz]
            parts.bar(0x7a7340,end,tip,.034,true)
            for(let n=0;n<4;n++)parts.leaf([0x709635,0x467128,0x39682d,0x47742c][n],
              ...tip,.347+.215*parts.rand(),.461+parts.rand()*.542,j*1.21+i+1.512*n,.884+parts.rand()*.606,'toothed')
          }
          last=end
        }
      }
    })
    const frog=camelliaFrog(parts),guardian=gargoyle(parts)
    const green=frog.s.mesh(finish(parts,'bronze'))
    green.rotation.y=frog.yaw
    parts.place(green,605,0,943)
    const stone=guardian.s.mesh(finish(parts,'chalk'))
    stone.rotation.y=guardian.yaw
    parts.place(stone,470,0,509)
  })
  scene.add(glazed,face,hare,rust)
}
