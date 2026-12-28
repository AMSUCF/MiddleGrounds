import * as T from 'three'
import {front,loop,photo,plan} from '../model'
import {grid,relief,shore,pier,trees,habitat,woodland,pavement,rockBed,bedShapes,roundPlanters,hardscape,onDock} from './grounds'
import {sunlight} from './surfaces'
import {lake} from './lake'
import {steppingStones} from './stepping-stones'
import type {Parts} from './batch'

export function terrain(scene:T.Scene,parts:Parts){
  const {rand,leaf}=parts
  // Shadows, edges and the water cutout stay in plan coordinates. Two
  // lower-resolution atlases select the high-resolution yard samples.
  const canvas=document.createElement('canvas')
  const depth=grid.step*grid.nz
  canvas.width=2240;canvas.height=2*depth
  const ctx=canvas.getContext('2d')!
  ctx.scale(2,2);ctx.translate(0,-grid.z0)
  function atlas(){
    const layers=document.createElement('canvas')
    layers.width=1120;layers.height=depth
    const brush=layers.getContext('2d')!
    brush.translate(0,-grid.z0)
    return {brush,map:new T.CanvasTexture(layers)}
  }
  const {brush:weights,map:mask}=atlas(),{brush:understory,map:patches}=atlas()
  const brushes=[ctx,weights,understory]
  const primary:Record<string,string>={turf:'#000',mulch:'#f00',paving:'#0f0',straw:'#00f'}
  const secondary:Record<string,string>={gravel:'#000',creeper:'#f00',litter:'#0f0',slab:'#00f'}
  function paintPath(path:string|Path2D,c:string,w=0){
    const shape=typeof path==='string'?new Path2D(path):path
    for(const brush of brushes){
      brush.save()
      const tile=brush===weights?primary[c]:secondary[c]
      if(brush!==ctx&&!tile)brush.globalCompositeOperation='destination-out'
      brush.strokeStyle=brush.fillStyle=brush===ctx?(primary[c]||secondary[c]?'white':c):(tile||'black')
      if(w){brush.lineWidth=w;brush.stroke(shape)}
      else brush.fill(shape)
      brush.restore()
    }
  }
  function rectangle(x:number,z:number,w:number,h:number,c:string){
    const shape=new Path2D()
    shape.rect(x,z,w,h);paintPath(shape,c)
  }
  // Keep high-frequency detail independent of the plant distribution.
  let patina=17862
  const pick=()=>((patina=Math.imul(patina,1664525)+1013904223>>>0)/4294967296)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const load=new T.TextureLoader()
  // Keep the material boundaries on the plan, but sample each surface
  // again in world units so it stays sharp from Figment's height.
  const surface=(id:string)=>load.load(photo('surface-'+id))
  const surfaces={chips:surface('chips'),grass:surface('grass'),pavers:surface('pavers'),needles:surface('needles'),
    creeper:surface('creeper'),litter:surface('litter'),slab:surface('slab'),gravel:surface('gravel'),concrete:surface('concrete')}
  for(const texture of Object.values(surfaces)){
    texture.colorSpace=T.SRGBColorSpace
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.anisotropy=4
  }
  scene.add(steppingStones(parts,surfaces))
  const soil=new T.MeshLambertMaterial({map,alphaTest:.5})
  soil.onBeforeCompile=shader=>{
    for(const [name,value] of Object.entries(surfaces))shader.uniforms[name]={value}
    shader.uniforms.groundMask={value:mask}
    shader.uniforms.patchMask={value:patches}
    shader.uniforms.grain={value:parts.grain}
    shader.uniforms.breeze=parts.wind
    shader.fragmentShader=sunlight+`
      uniform sampler2D groundMask,patchMask,chips,grass,pavers,needles,creeper,litter,slab,gravel,concrete;
      // Rotate one pass through the material to break up recognizable
      // leaves and stones without rotating the paving joints.
      vec3 bedSample(sampler2D image,vec2 pos,float size,float amount){
        return mix(texture2D(image,pos/size).rgb,
          texture2D(image,vec2(-pos.y,pos.x)/(size*1.21)).rgb,amount);
      }
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 span=vec2(1120.,${depth}.);
      // Anchor the texture repeats to the house even as the visible road extends.
      vec2 pos=vMapUv*span-vec2(0.,${depth+grid.z0-1350}.);
      vec4 soilDetail=texture2D(grain,pos/35.);
      vec4 fine=texture2D(grain,pos/14.);
      float cover=smoothstep(.36,.623,soilDetail.r+.18*(fine.g-.5));
      vec2 drift=.82*(soilDetail.gb-.5);
      vec4 weights=texture2D(groundMask,vMapUv);
      vec4 patches=texture2D(patchMask,vMapUv);
      if(weights.g<.005&&patches.b<.005&&weights.a+patches.a>.99){
        // Fray a trail where clover and small leaves spread over bark.
        vec2 edge=vMapUv+(5.2*drift+.64*(fine.ba-.5))/span;
        vec4 a=texture2D(groundMask,edge),b=texture2D(patchMask,edge);
        if(a.g+b.b<.005&&a.a+b.a>.99){weights=a;patches=b;}
      }
      vec2 soil=pos+drift;
      float grassWeight=max(0.,1.-dot(weights.rgb,vec3(1.)));
      vec3 tile=vec3(0.);
      if(weights.a>0.){
        if(grassWeight>0.)tile+=grassWeight*bedSample(grass,soil,19.,cover)*vec3(.78,.874,.58);
        if(weights.r>0.)tile+=weights.r*bedSample(chips,soil,13.6,cover)*vec3(1.06,.804,.603);
        if(weights.g>0.)tile+=weights.g*texture2D(pavers,pos/43.).rgb*(.74+.38*soilDetail.r+.135*fine.a);
        if(weights.b>0.)tile+=weights.b*bedSample(needles,soil,17.,cover)*vec3(1.,.82,.66);
        tile*=weights.a;
      }
      if(patches.a>0.){
        vec3 second=vec3(0.);
        if(patches.r>0.)second+=patches.r*bedSample(creeper,soil,16.,cover)*vec3(1.52,1.02,.632);
        if(patches.g>0.)second+=patches.g*bedSample(litter,soil,19.,cover)*vec3(1.,.91,.667);
        if(patches.b>0.)second+=patches.b*texture2D(slab,soil/15.).rgb*(.614+.392*soilDetail.g);
        float stoneWeight=max(0.,1.-dot(patches.rgb,vec3(1.)));
        if(stoneWeight>0.)second+=stoneWeight*texture2D(gravel,soil/6.7).rgb;
        tile+=second*patches.a;
      }
      if(weights.a+patches.a<1.){
        vec3 aggregate=texture2D(concrete,pos/18.).rgb;
        tile+=max(0.,1.-weights.a-patches.a)*mix(vec3(.53),aggregate*1.53,.774);
      }
      vec2 site=vec2(pos.x,1350.-pos.y);
      float daylight=shadeAt(vec3(site.x,0.,site.y));
      // In the passage, occlusion falls off away from the two walls.
      vec2 passage=abs(site-vec2(764.7,653.))-vec2(12.7,28.5);
      float contact=(1.-smoothstep(-2.,6.,passage.y))*smoothstep(-11.3,0.,passage.x);
      daylight*=1.-.43*contact*(1.-smoothstep(0.,3.,passage.x));
      vec2 joint=abs(site-vec2(714.,284.));
      float edge=smoothstep(.457,1.,max(joint.x/13.,joint.y/9.));
      float crossing=1.-smoothstep(.957,1.141,max(joint.x/13.,joint.y/9.));
      tile=mix(tile,tile*vec3(.746,.631,.666),crossing*edge);
      // Bounce falls off a few boards inside the open raised deck.
      vec2 rim=abs(site-vec2(657.,357.))-vec2(33.,37.);
      float shelter=1.-smoothstep(-8.,3.,max(rim.x,rim.y));
      daylight*=1.-.762*shelter;
      float heightField=dot(sqrt(tile),vec3(.25,.6,.15))*(.125-.076*weights.g);
      diffuseColor.rgb*=daylight*tile*(.761+.493*texture2D(grain,pos/62.).g);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // A shallow relief reconstructed from the texture in screen space.
      vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
      vec3 ds=cross(dpdy,normal),dt=cross(normal,dpdx);
      float area=dot(dpdx,ds);
      vec3 slope=dFdx(heightField)*ds+dFdy(heightField)*dt;
      normal=normalize(normal-sign(area)*slope/max(.001,abs(area)));
    `)
  }
  const groundMesh=new T.PlaneGeometry(1120,depth,grid.nx,grid.nz)
  for(let i=0;i<relief.length;i++)groundMesh.attributes.position.setZ(i,relief[i])
  groundMesh.computeVertexNormals()
  // Share all vertices, normals and texture coordinates, even across
  // tile boundaries. Cull only the index ranges outside the current
  // camera, including for the reflection pass. Use the original triangle
  // split so the ground and the walking height always agree.
  const indices=groundMesh.index!.array
  for(let row=0;row<grid.nz;row+=50)for(let col=0;col<grid.nx;col+=56){
    const cell=new T.BufferGeometry()
    for(const [name,attr] of Object.entries(groundMesh.attributes))cell.setAttribute(name,attr)
    const width=Math.min(56,grid.nx-col),height=Math.min(50,grid.nz-row)
    const index=new Uint32Array(width*height*6)
    for(let j=0;j<height;j++){
      const offset=((row+j)*grid.nx+col)*6
      index.set(indices.subarray(offset,offset+width*6),j*width*6)
    }
    cell.setIndex(new T.BufferAttribute(index,1))
    const center=new T.Vector3((col+width/2)*grid.step-560,depth/2-(row+height/2)*grid.step,-12)
    cell.boundingSphere=new T.Sphere(center,Math.hypot(width*2,height*2,16))
    const ground=new T.Mesh(cell,soil)
    ground.receiveShadow=true
    ground.rotation.x=-Math.PI/2;ground.position.set(560,0,grid.z0+depth/2);scene.add(ground)
  }
  const water=parts.level(0,()=>lake(scene,parts))
  function paint(){
    rectangle(0,grid.z0,1120,depth,'turf')
    // The street follows the lot curve. There is a grass verge and a
    // separate concrete apron between the walk and the asphalt.
    const rim=[[0,1452],...front.curb,[1120,1096]]
    const curb='M'+rim.map(p=>p.join(' ')).join('L')
    paintPath(curb+[...rim].reverse().map(([x,z])=>'L'+x+' '+(z+116)).join('')+'Z','#736e73')
    paintPath(curb,'#bbb4af',5.2)
    paintPath(curb,'#605b57',.72)
    for(const brush of brushes){brush.save();brush.clip(new Path2D(plan.edge))}
    for(const id of ['H','T','F','W'])paintPath(plan.zones.find(a=>a.id===id)!.path,id==='H'?'creeper':id==='W'?'litter':'mulch')
    paintPath(pavement,'litter',50)
    paintPath('M619 357L612 239L760 235L807 324L761 408Z','creeper')
    paintPath('M456 332Q470 318 500 326L513 361L485 419L447 442Z','straw')
    // The mown strip between the seat and the cable deck is green and
    // uneven. The pine litter stays under the trees at either edge.
    paintPath('M455 262Q563 197 649 283L677 356L491 357Z','creeper')
    paintPath('M488 274Q515 239 581 278T692 278Q719 299 620 298L535 315Q483 323 488 274','turf')
    paintPath('M462 251Q500 224 541 244L576 261L511 256L498 281Z','straw')
    paintPath('M444 464Q372 435 366 526L412 554L470 516Z','creeper')
    paintPath('M474 662L456 713L331 700L306 798L483 840Z','mulch')
    paintPath('M400 716Q410 637 480 663L463 570L370 557L312 748Z','creeper')
    // The canes stand on the lawn edge, inside the garden boundary.
    paintPath('M575 806H745L800 892L765 939Q743 977 668 966L590 961Q573 961 564 923Z','mulch')
    paintPath(front.meadowMulch,'mulch')
    paintPath('M770 326L885 263L900 554L782 559L772 481Z','creeper')
    paintPath('M460 252Q480 233 498 246L509 274Q482 283 461 270Z','mulch')
    for(const d of ['M474 264L476 257L488 257L492 264L487 269L475 270Z',
      'M463 271L472 267L477 274L467 278Z','M483 272L493 268L498 278L485 283Z']){
      paintPath(d,'slab');paintPath(d,'#453b33',.62)
    }
    paintPath('M706 273L685 272L678 225L694 223Z','mulch')
    paintPath(habitat,'mulch',11.8);paintPath(woodland,'mulch',14)
    paintPath('M499 272Q550 282 611 286T700 284','turf',11.6)
    paintPath('M684 284L700 284','creeper',11.4)
    paintPath('M827 430Q820 472 820 504','straw',22)
    paintPath('M466 447Q470 397 478 366','straw',14)
    paintPath(pavement,'#edebe7',front.sidewalkWidth)
    // Keep the expansion joints evenly spaced across the sampled curve.
    let joint=2
    for(let i=1;i<front.sidewalk.length;i++){
      const [x,z]=front.sidewalk[i-1],[a,b]=front.sidewalk[i],len=Math.hypot(a-x,b-z)
      const ux=(a-x)/len,uz=(b-z)/len,r=front.sidewalkWidth/2
      for(;joint<len;joint+=23){
        const px=x+ux*joint,pz=z+uz*joint
        ctx.strokeStyle='#797674';ctx.lineWidth=.25;ctx.beginPath()
        ctx.moveTo(px-r*uz,pz+r*ux);ctx.lineTo(px+r*uz,pz-r*ux);ctx.stroke()
      }
      joint-=len
    }
    paintPath(front.apron,'#e7e3e2')
    paintPath(plan.drive,'paving');paintPath(plan.patio,'#e4e1d9')
    for(const [x,z,w,l] of [...front.paving,front.towerPatio])rectangle(x,z,w,l,'paving')
    // The December closeup shows a small rounded pocket of pine bark
    // past the inside corner of the pavers, under both lamps and the rock.
    paintPath(rockBed,'mulch')
    rectangle(701,275,26,18,'paving')
    // The compacted way behind the shed narrows where the house and
    // back wall meet. Chips accumulate against both walls, leaving
    // finer litter underfoot. The brick pad continues around the corner.
    paintPath(loop.shed.passage,'litter',19)
    paintPath(loop.shed.passage,'mulch',14)
    paintPath(loop.shed.paving,'paving')
    // Put the bark and dark seams back into the corners of the old crossing.
    for(const x of [701,714,727])for(let i=0;i<26;i++){
      const side=x!==714
      const a=side?x+Math.sin(i*3.74)*.736:702+i*.926
      const b=side?275+.71*i:i%2?292.63:275.272
      rectangle(a,b,.37+.33*Math.sin(x+i),.41+.163*Math.sin(7*i),'#534032')
    }
    paintPath('M702 275L704 287L711 293L701 293Z','#5c472b',.32)
    paintPath('M727 278L720 293H727Z','#4c3a22',.284)
    // Pebble strips between porch pavers.
    for(const z of [874,907])rectangle(630,z,24,3,'gravel')
    // The October view below the oaks shows an oval of split stone
    // surrounded by pebbles. Only the service-door run uses square slabs.
    const gravel=new Path2D()
    gravel.ellipse(416,532,17,21,.26,0,2*Math.PI)
    paintPath(gravel,'gravel')
    for(const d of ['M400 533L404 522L413 518L414 531L408 535Z','M416 517L423 515L430 521L426 528L417 529Z',
      'M414 534L428 531L431 538L420 546L413 542Z','M402 538L410 537L414 548L407 549Z','M403 508L408 501L422 502L424 513L408 515Z']){
      paintPath(d,'slab');paintPath(d,'#665d44',.41)
    }
    for(const [x,z] of front.stones){
      for(const brush of brushes){
        brush.save();brush.translate(x,z);brush.rotate(.097*Math.sin(z))
      }
      rectangle(-9.5,-9.5,19,19,'#614f38')
      rectangle(-9.25,-9.25,18.5,18.5,'slab')
      const stain=ctx.createRadialGradient(0,0,1,0,0,12)
      stain.addColorStop(0,'#62483222');stain.addColorStop(.78,'#75533131');stain.addColorStop(1,'#372e3185')
      ctx.fillStyle=stain;ctx.fillRect(-9.5,-9.5,19,19)
      for(const brush of brushes)brush.restore()
    }
    parts.seeded(51781,()=>{
      // Leaf litter collects at the pavement edges, especially below the hedge.
      for(let i=1;i<front.sidewalk.length;i++){
        const [x,z]=front.sidewalk[i-1],[a,b]=front.sidewalk[i]
        const length=Math.hypot(a-x,b-z)
        for(let j=0;j<length*1.5;j++){
          const t=pick(),across=(j%2===0?-1:1)*(9.4-8.8*pick()**4)
          const lx=x+t*(a-x)-(b-z)*across/length,lz=z+t*(b-z)+(a-x)*across/length
          ctx.fillStyle=['#58483781','#815f3b64','#5443329a'][j%3]
          ctx.beginPath();ctx.ellipse(lx,lz,.69,.235,pick()*Math.PI,0,7);ctx.fill()
          if(j%4===0)parts.part('leaf',[0x887050,0x99794e,0x745137][j%3],lx,.094,lz,.419,.92,.287,pick()*6,1.52)
        }
      }
    })
    // Broken shade along the tree lines.
    for(const [x,z,,r] of trees){
      const shade=ctx.createRadialGradient(x,z,0,x,z,1.7*r)
      shade.addColorStop(0,'#10291155');shade.addColorStop(1,'#14351900')
      ctx.fillStyle=shade;ctx.fillRect(x-2*r,z-2*r,4*r,4*r)
    }
    for(const [x,z,w,h] of hardscape){
      ctx.fillStyle='#2c27194a';ctx.fillRect(x-3,z+2,w+2,h+1)
    }
    for(const [x,z,deg] of [...front.terraceStones,...front.doorStones]){
      ctx.save();ctx.translate(x,z);ctx.rotate(deg*Math.PI/180)
      ctx.fillStyle='#29160989'
      const r=front.slabSize*.5+.22
      ctx.fillRect(-r,-r,r*2,r*2)
      ctx.restore()
    }
    for(const [x,z,r] of roundPlanters){
      ctx.fillStyle='#2c27194a';ctx.beginPath();ctx.ellipse(x-2,z+2,r,r,0,0,Math.PI*2);ctx.fill()
    }
    for(const b of bedShapes){
      ctx.save();ctx.translate(-1.31,1.28)
      ctx.fillStyle='#28190f54';ctx.fill(new Path2D(b.outline(-.73)))
      ctx.restore()
    }
    let n=77
    const u=()=>((n=Math.imul(n,16807)>>>0)/4294967296)
    for(let i=0;i<42000;i++){
      const x=186+u()*724,z=200+u()*1020
      ctx.fillStyle=i%2?'#10230d0f':'#ffe5a52b'
      ctx.beginPath();ctx.ellipse(x,z,.6+u()*5,.5+u()*2,u()*6,0,7);ctx.fill()
    }
    for(const brush of brushes)brush.restore()
    ctx.save();ctx.globalCompositeOperation='destination-out'
    ctx.fill(new Path2D(shore))
    ctx.fill(new Path2D(pier))
    ctx.restore()
    patches.needsUpdate=mask.needsUpdate=map.needsUpdate=true
  }
  paint()
  // Small chips stand proud of the path and cast short shadows. Keep
  // them away from the deck and driveway and sunk into the actual bank.
  parts.seeded(34710,()=>{
    for(const [d,w] of [[habitat,11],[woodland,13]] as const){
      const trail=new Path2D(d)
      ctx.save();ctx.resetTransform();ctx.lineWidth=w
      for(let i=0;i<38000;i++){
        const x=(d===habitat?315:706)+rand()*193,z=275+rand()*529
        if(x<730&&z<320||!ctx.isPointInStroke(trail,x,z))continue
        const scale=.11+rand()**2*.396
        parts.part('round',[0x55362c,0x7d4f36,0x6d473d,0x956b4e,0x472d21][i%5],x,.038,z,
          scale,.043+.161*scale,scale*(1.12+rand()),rand()*6.28,.12*rand())
      }
      ctx.restore()
    }
  })
  parts.seeded(261,()=>{
    // Individual blades in the low valley, sparse across the walking line.
    for(let i=0;i<1350;i++){
      const x=509+rand()*187,z=266+rand()*33
      const distance=Math.abs(z-(x<565?277+.11*(x-509):285))
      if(distance<6.4||x>673&&z<275)continue
      const h=.14+rand()**2*Math.min(2.68,.152*distance)
      parts.part('grass',[0x567834,0x5f7b3a,0x8ca34c,0x86a166,0x586639][i%5],
        x,-.043,z,.376,h,h*.718,rand()*6.28,rand()*.49)
    }
    for(let i=0;i<219;i++){
      const x=465+rand()*34,z=249+rand()*27
      parts.part('round',i%2?0x674635:0x7c6345,x,.039,z,.047,.047,1.48*rand()+.5,rand()*6.28)
    }
  })
  // Fallen leaves along the two mulched walks.
  for(const curve of [habitat,woodland]){
    const trail=new Path2D(curve)
    ctx.save();ctx.resetTransform();ctx.lineWidth=19
    for(let i=0;i<12500;i++){
      const x=300+rand()*588,z=243+rand()*700
      if(onDock(x,z)||!ctx.isPointInStroke(trail,x,z))continue
      leaf([0x935936,0xb28256,0x76452e,0xaaa05c][i%4],x,.18,z,.48+rand()*.43,.65+rand()*1.3,rand()*6.28,1.43)
    }
    ctx.restore()
  }
  for(let i=0;i<388;i++){
    const a=i*2.39996,r=Math.sqrt((i+.5)/388),x=416+16*r*Math.sin(a),z=532+20*r*Math.cos(a)
    if((x>403&&x<430&&z>517&&z<547)&&Math.abs(z-532)>1.26&&Math.abs(x-415)>1.21)continue
    parts.part('petal',[0x847664,0xa48b77,0x867969,0x665849][i%4],x,.061,z,.163+rand()*.32,.113,.239+rand()*.359,a)
  }
  return {
    update:water.visible,
    dispose:()=>{mask.dispose();patches.dispose();map.dispose();water.dispose();Object.values(surfaces).forEach(t=>t.dispose())}
  }
}
