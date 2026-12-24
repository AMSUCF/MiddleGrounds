import * as T from 'three'
import {photo} from '../model'

// Small branches carry sprays of leaves in many directions. Curve the
// outermost twigs through space, and let light pass between individual
// leaves in both the regular view and the shadow pass.
export function sprayMesh(drape=false,simple=false){
  const mesh=new T.PlaneGeometry(1,1,simple?2:4,drape?simple?4:8:simple?2:3)
  const pos=mesh.getAttribute('position')
  const color=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),t=.5+pos.getY(i)
    const y=drape?t-1:t
    const z=drape?.132*Math.cos(x*8.7+t*9.1):.232*Math.sin(Math.PI*t)-.321*x*x
    if(drape){
      // Converge at the supporting branch and fray into loose ends.
      const d=1-t
      pos.setX(i,x*(.117+.898*Math.min(1,d*4.2))+.044*Math.sin(12*d))
    }
    pos.setXYZ(i,pos.getX(i),y,drape?z*(1-t*t*t):z)
    const v=drape?.79+.37*(1-t):.55+.64*t
    color.push(v,v,v*.987)
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(color,3))
  mesh.computeVertexNormals()
  return mesh
}

export function leafSprays(wind:{value:number},walking:{value:boolean},dog:T.Vector3,clearRadius:{value:number}){
  let seed=666189
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const vary=(w:number)=>w*(random()*2-1)
  function materialFor(map:T.Texture,cutoff=.265,pine=false){
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:cutoff,alphaToCoverage:true})
    material.onBeforeCompile=shader=>{
      shader.uniforms.time=wind
      // Light through a tuft of needles or a veil of moss. Inclination
      // still affects the intensity, even on the underside of a frond.
      shader.uniforms.walking=walking
      shader.uniforms.clearRadius=clearRadius
      shader.uniforms.pine={value:pine}
      shader.uniforms.dog={value:dog}
      // A loose branch can pass between the camera and Figment when a
      // visitor looks around. Thin only nearby leaves along that line.
      shader.fragmentShader='uniform bool walking, pine; uniform vec3 dog; uniform float clearRadius; varying float anchorDistance;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        // Suppress the pale sky retained between needles in the two
        // backlit reference crops. Preserve the darker branch junctions.
        if(pine)diffuseColor.a*=1.-smoothstep(.527,.951,sampledDiffuseColor.r);
      `).replace('#include <alphatest_fragment>',`
        if(walking){
          vec3 eye=(viewMatrix*vec4(dog+vec3(0.,3.57,0.),1.)).xyz;
          float t=dot(eye,-vViewPosition)/max(.01,dot(eye,eye));
          float clearance=length(vViewPosition+t*eye);
          float rad=mix(1.793,4.267,clamp(t,0.,1.));
          float reveal=1.-smoothstep(.994,1.14,t);
          float openLens=smoothstep(2.611,6.833,length(vViewPosition));
          diffuseColor.a*=min(openLens,mix(1.,smoothstep(rad,rad+3.57,clearance),reveal));
        }else if(clearRadius>0.){
          diffuseColor.a*=smoothstep(.918*clearRadius,clearRadius,min(anchorDistance,length(vViewPosition)));
        }
        // Coverage should remain fractional through the mip levels.
        // At a distance a tuft spans a few pixels but still admits sky.
        #ifdef ALPHA_TO_COVERAGE
          if(pine){
            diffuseColor.a=smoothstep(.027,.831,diffuseColor.a);
            if(diffuseColor.a<.029)discard;
          }else{
            #include <alphatest_fragment>
          }
        #else
          #include <alphatest_fragment>
        #endif
      `).replace('#include <opaque_fragment>',`
        float rim=clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
        vec3 sunlight=normalize(mat3(viewMatrix)*vec3(-.511,1.,.627));
        float reach=max(0.,-dot(normal,sunlight));
        outgoingLight+=diffuseColor.rgb*(vec3(.42,.463,.329)*reach+.166*rim+.093);
        #include <opaque_fragment>
      `)
      shader.vertexShader='uniform float time; varying float anchorDistance;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 p=instanceMatrix[3].xyz;
        anchorDistance=distance(cameraPosition,(modelMatrix*instanceMatrix[3]).xyz);
        float wave=sin(time*.92+p.x*.1+p.z*.18+uv.y*3.)+.39*sin(3.1*time+p.y);
        transformed.x+=.01*wave*position.y;
        transformed.z+=.013*wave*position.y;
      `)
    }
    return material
  }
  function make(draw:(c:CanvasRenderingContext2D)=>void,pine=false){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const c=canvas.getContext('2d')!
    c.lineCap='round'
    draw(c)
    return materialFor(new T.CanvasTexture(canvas),.265,pine)
  }
  function leaves(c:CanvasRenderingContext2D){
    // Spreading, jointed lateral branches. Place each spray *on* its
    // twig so the sky shows between the sprays on the way up the oak.
    const twig=(x:number,y:number,a:number,length:number,k:number)=>{
      const u=x+Math.sin(a)*length,v=y-Math.cos(a)*length
      c.lineWidth=.891+.403*k*k
      c.strokeStyle=k>1?'#86715f':'#978875'
      c.beginPath();c.moveTo(x,y)
      c.quadraticCurveTo((x+u)*.5+vary(length*.13),(y+v)*.5+vary(length*.08),u,v)
      c.stroke()
      if(k>0){
        twig(u,v,a+vary(.413),length*(.714+vary(.09)),k-1)
        const side=random()<.5?1:-1
        for(const s of [-1,1]){
          if(k>1&&s===side&&random()<.579)continue
          const t=.713+vary(.213)
          twig(x+(u-x)*t,y+(v-y)*t,a+s*(.69+vary(.364)),length*(.564+vary(.131)),k-1)
        }
        return
      }
      for(let j=0;j<17;j++){
        const dir=a+vary(1.486),d=random()*22
        const f=Math.round(102+random()*142),sz=.49+.71*random()
        c.fillStyle='rgb('+Math.round(f*.963)+','+f+','+Math.round(f*(.873+vary(.091)))+')'
        c.beginPath()
        c.ellipse(u+Math.sin(dir)*d,v-Math.cos(dir)*d,3.7*sz,8.526*sz,dir,0,2*Math.PI)
        c.fill()
      }
    }
    c.translate(256,512)
    c.scale(.777,.916)
    for(const a of [-.751,-.396,.021,.541,.827]){
      twig(0,0,a,130-31*Math.abs(a)+vary(15),4)
    }
  }
  // Small, radiating sprays of pine needles, carried on brown forks.
  function tassels(c:CanvasRenderingContext2D){
    for(const base of [-.584,-.234,.179,.591]){
      let x=256,y=512
      for(let k=0;k<5;k++){
        const a=base+vary(.27)
        const u=x+Math.sin(a)*79,v=y-Math.cos(a)*74
        c.lineWidth=9-1.55*k
        c.strokeStyle='#937964'
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
        x=u;y=v
        if(k<1)continue
        for(const side of [-1,1]){
          const b=a+side*(.961+vary(.38)),d=k===4?39:49+vary(17)
          const X=x+Math.sin(b)*d,Y=y-Math.cos(b)*d
          c.strokeStyle='#7a6a55';c.lineWidth=3.11
          c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
          for(let j=0;j<37;j++){
            const angle=b+vary(1.658),h=55+vary(24)
            const f=Math.round(120+random()*124)
            c.strokeStyle='rgb('+f+','+f+','+Math.round(f*.823)+')'
            c.lineWidth=.696+random()*.709
            c.beginPath();c.moveTo(X,Y)
            c.quadraticCurveTo(X+h*.576*Math.sin(angle),Y-h*.56*Math.cos(angle),
              X+h*Math.sin(angle),Y-h*Math.cos(angle)+13.368)
            c.stroke()
          }
        }
      }
    }
  }
  const loader=new T.TextureLoader()
  const bough=make(leaves),sprig=make(tassels,true)
  sprig.alphaTest=.243
  const needles=materialFor(loader.load(photo('surface-pine-tips')),.316,true)
  const fork=materialFor(loader.load(photo('surface-pine-fork')),.19,true)
  const lichen=make(c=>{
    // Loose curling gray threads, in bundles that fray at different heights.
    for(let k=0;k<14;k++){
      const x=62+29*k,drop=143+random()**1.79*332
      for(let i=0;i<14;i++){
        const u=x+vary(18),h=drop*(.65+random()*.35),phase=6.28*random()
        const anchor=random()**3*drop*.051
        c.strokeStyle=['#666554','#aaa79b','#ddd9c9','#919185','#e2dfcd'][i%5]
        c.lineWidth=.743+random()*.932
        c.beginPath();c.moveTo(u,anchor)
        for(let y=anchor+1;y<h;y+=5){
          const f=y*.129+phase+y*.0015*k
          c.lineTo(u+5.2*Math.sin(f)+vary(5.21)+13.4*Math.sin(y*.027+k*1.93),y+3.2*Math.cos(f)+vary(4))
        }
        c.stroke()
      }
    }
  })
  lichen.alphaTest=.168
  return {bough,needles,fork,lichen,sprig}
}
