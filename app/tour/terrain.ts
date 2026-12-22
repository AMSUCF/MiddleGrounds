import * as T from 'three'
import {front,photo,plan} from '../model'
import {grid,relief,shore,pier,trees,habitat,woodland,pavement,hardscape,onDock} from './grounds'
import {lake} from './lake'
import type {Parts} from './batch'

export function terrain(scene:T.Scene,parts:Parts){
  const {rand,leaf}=parts
  // Ground texture in the native plan frame. The grass and bark samples
  // come from unobstructed patches of the front walkthrough.
  const canvas=document.createElement('canvas')
  canvas.width=2240;canvas.height=3000
  const ctx=canvas.getContext('2d')!
  ctx.scale(2,2);ctx.translate(0,150)
  // RGB weights keep bark, pavers and straw separate from the light map.
  // Black is turf. Untiled surfaces cut holes in the mask.
  const layers=document.createElement('canvas')
  layers.width=1120;layers.height=1500
  const weights=layers.getContext('2d')!
  weights.translate(0,150)
  const mask=new T.CanvasTexture(layers)
  const materials={turf:'#000',mulch:'#f00',paving:'#0f0',straw:'#00f'}
  function paintPath(path:string|Path2D,c:string,w=0){
    const shape=typeof path==='string'?new Path2D(path):path
    const tile=materials[c as keyof typeof materials]
    for(const brush of [ctx,weights]){
      brush.save()
      if(brush===weights&&!tile)brush.globalCompositeOperation='destination-out'
      brush.strokeStyle=brush.fillStyle=brush===ctx?(tile?'white':c):(tile||'black')
      if(w){brush.lineWidth=w;brush.stroke(shape)}
      else brush.fill(shape)
      brush.restore()
    }
  }
  function rectangle(x:number,z:number,w:number,h:number,c:string){
    const shape=new Path2D()
    shape.rect(x,z,w,h);paintPath(shape,c)
  }
  function pattern(w:number,h:number,draw:(p:CanvasRenderingContext2D)=>void){
    const tile=document.createElement('canvas')
    tile.width=w*10;tile.height=h*10
    const t=tile.getContext('2d')!;t.scale(10,10);draw(t)
    return new T.CanvasTexture(tile)
  }
  // Interlocking sets of three sizes, front walk 2:11 and 6:13.
  const pavers=pattern(40,40,p=>{
    p.fillStyle='#65534b';p.fillRect(0,0,40,40)
    const tiles=[[0,0,10,5],[10,0,5,10],[15,0,5,5],[0,5,5,5],[5,5,5,5],
      [15,5,5,10],[0,10,5,10],[5,10,10,10],[15,15,5,5]]
    for(let i=0;i<4;i++){
      p.save();p.translate(10+20*(i%2),10+20*Math.floor(i/2));p.rotate(i*Math.PI/2)
      for(const [x,y,w,h] of tiles){
        p.beginPath();p.roundRect(x-9.89,y-9.89,w-.22,h-.22,.28)
        p.fillStyle=['#c39e81','#cfae8c','#b29883','#d6b895','#c5a28a','#b99c81'][Math.floor(rand()*6)]
        p.fill()
      }
      p.restore()
    }
    for(let i=0;i<5400;i++){
      p.fillStyle=i%3?'#40270f26':'#fff7d73a'
      p.fillRect(rand()*40,rand()*40,.3,.35)
    }
  })
  const needles=pattern(43,43,p=>{
    p.fillStyle='#6e482d';p.fillRect(0,0,43,43)
    for(let j=0;j<2400;j++){
      const x=rand()*48-2,z=rand()*48-2,a=rand()*6.28
      p.strokeStyle=['#a46236','#cb8750','#e0a379','#674028'][j%4]
      p.lineWidth=.13;p.beginPath();p.moveTo(x,z);p.lineTo(x+4*Math.cos(a),z+4*Math.sin(a));p.stroke()
    }
  })
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const load=new T.TextureLoader()
  // Keep the material boundaries on the plan, but sample each surface
  // again in world units so it stays sharp from Figment's height.
  const bark=load.load(photo('mulch')),grass=load.load(photo('turf'))
  const surfaces={bark,grass,pavers,needles}
  for(const texture of Object.values(surfaces)){
    texture.colorSpace=T.SRGBColorSpace
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.anisotropy=4
  }
  const soil=new T.MeshLambertMaterial({map,alphaTest:.5})
  soil.onBeforeCompile=shader=>{
    for(const [name,value] of Object.entries(surfaces))shader.uniforms[name]={value}
    shader.uniforms.groundMask={value:mask}
    shader.fragmentShader='uniform sampler2D groundMask,bark,grass,pavers,needles;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 pos=vMapUv*vec2(1120.,1500.);
      vec4 weights=texture2D(groundMask,vMapUv);
      vec3 bed=texture2D(bark,pos/21.).rgb;
      vec3 moss=texture2D(grass,pos/28.).rgb;
      vec3 paving=texture2D(pavers,pos/40.).rgb;
      vec3 straw=texture2D(needles,pos/43.).rgb;
      vec3 chips=mix(bed*vec3(.89,.81,.68),vec3(.18,.09,.05),.24);
      vec3 blades=mix(moss,vec3(.17,.24,.055),.38);
      float grassWeight=max(0.,1.-dot(weights.rgb,vec3(1.)));
      vec3 tile=grassWeight*blades+weights.r*chips+weights.g*paving+weights.b*straw;
      // Small aggregate and weathering on the exposed stones, concrete
      // and brick edging. The filtered image alone blurs at paw height.
      vec3 rock=texture2D(bark,pos/8.7).rgb;
      float speckle=dot(rock,vec3(.21,.41,.22));
      diffuseColor.rgb*=mix(vec3(.812+.33*bed.g+.76*speckle),tile,weights.a);
    `)
  }
  const groundMesh=new T.PlaneGeometry(1120,1500,grid.nx,grid.nz)
  for(let i=0;i<relief.length;i++)groundMesh.attributes.position.setZ(i,relief[i])
  groundMesh.computeVertexNormals()
  const ground=new T.Mesh(groundMesh,soil)
  ground.receiveShadow=true
  ground.rotation.x=-Math.PI/2;ground.position.set(560,0,600);scene.add(ground)
  // Only the far shore is a backdrop. Crop out the nearby roof post.
  const view=load.load(photo('vista'))
  view.colorSpace=T.SRGBColorSpace
  view.repeat.set(.893,.48);view.offset.set(.015,.52)
  const skyPhoto=new T.MeshBasicMaterial({map:view,fog:false,transparent:true,depthWrite:false})
  skyPhoto.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.a *= smoothstep(.015,.135,vMapUv.x)*(1.-smoothstep(.78,.908,vMapUv.x))
        * (1.-smoothstep(.85,1.,vMapUv.y));
    `)
  }
  const horizon=new T.Mesh(new T.PlaneGeometry(802,135),skyPhoto)
  horizon.position.set(692,28,-146)
  scene.add(horizon)
  const water=parts.level(0,()=>lake(scene,parts))
  function paint(){
    rectangle(0,-150,1120,1500,'turf')
    rectangle(0,1270,1120,100,'#9c9c8f')
    paintPath('M110 1360Q437 1108 630 1093Q888 1057 1100 1067','#939692',57)
    for(const brush of [ctx,weights]){brush.save();brush.clip(new Path2D(plan.edge))}
    for(const id of ['H','T','F'])paintPath(plan.zones.find(a=>a.id===id)!.path,'mulch')
    // The canes stand on the lawn edge, inside the 2019 garden boundary.
    paintPath('M575 806H745L800 892L765 939Q743 977 668 966L590 961Q573 961 564 923Z','mulch')
    paintPath('M244 1114L285 1010L403 1044L393 1116L249 1144Z','mulch')
    paintPath('M760 300L882 226L900 540L764 580Z','turf')
    paintPath('M465 250Q493 259 502 247L515 282L461 280Z','mulch')
    paintPath('M706 273L685 272L678 225L694 223Z','mulch')
    paintPath(habitat,'mulch',16);paintPath(woodland,'mulch',18)
    paintPath('M827 430Q820 472 820 504','straw',22)
    paintPath('M466 447Q470 397 478 366','straw',14)
    paintPath(pavement,'#c4bca8',17)
    for(let i=1;i<front.sidewalk.length;i++){
      const [x,z]=front.sidewalk[i-1],[a,b]=front.sidewalk[i]
      const len=Math.hypot(a-x,b-z)
      for(let j=2;j<len;j+=23){
        const px=x+(a-x)*j/len,pz=z+(b-z)*j/len,ux=8.6*(a-x)/len,uz=8.6*(b-z)/len
        ctx.strokeStyle='#928b7d';ctx.lineWidth=.39;ctx.beginPath()
        ctx.moveTo(px-uz,pz+ux);ctx.lineTo(px+uz,pz-ux);ctx.stroke()
      }
    }
    paintPath(plan.drive,'paving');paintPath(plan.patio,'paving')
    for(const [x,z,w,l] of front.paving)rectangle(x,z,w,l,'paving')
    rectangle(686,272,47,36,'paving');rectangle(755,581,60,44,'paving')
    // Pebble strips between porch pavers.
    for(const z of [874,907]){
      rectangle(630,z,24,3,'#695341')
      for(let j=0;j<72;j++){
        ctx.beginPath();ctx.fillStyle=['#a49175','#927f6e','#beb7a4','#686459'][j%4]
        ctx.arc(630+(j%24)+.5,z+Math.floor(j/24)+.55,.48,0,Math.PI*2);ctx.fill()
      }
    }
    // The October view below the oaks shows an oval of split stone
    // surrounded by pebbles. Only the service-door run uses square slabs.
    const gravel=new Path2D()
    gravel.ellipse(416,532,17,21,.26,0,2*Math.PI)
    paintPath(gravel,'#504339')
    for(let i=0;i<670;i++){
      const a=i*2.39996,r=Math.sqrt((i+.5)/670)
      ctx.fillStyle=['#a59984','#89877e','#605038','#56493a','#8a7764'][i%5]
      ctx.beginPath();ctx.ellipse(416+16*r*Math.sin(a),532+20*r*Math.cos(a),.78,.52,a,0,7);ctx.fill()
    }
    for(const d of ['M400 533L404 522L413 518L414 531L408 535Z','M416 517L423 515L430 521L426 528L417 529Z',
      'M414 534L428 531L431 538L420 546L413 542Z','M402 538L410 537L414 548L407 549Z','M403 508L408 501L422 502L424 513L408 515Z']){
      paintPath(d,'#ab9776');paintPath(d,'#75654b',.67)
    }
    for(const [x,z] of [...front.stones,...[[401,800],[387,782],[373,764]]]){
      for(const brush of [ctx,weights]){
        brush.save();brush.translate(x,z);brush.rotate(x<480?-.57:.097*Math.sin(z))
      }
      rectangle(-9.5,-9.5,19,19,'#614f38');weights.restore()
      const stain=ctx.createRadialGradient(0,0,1,0,0,11)
      stain.addColorStop(0,'#836b49');stain.addColorStop(.64,'#aa875f');stain.addColorStop(1,'#c09e71')
      ctx.fillStyle=stain;ctx.fillRect(-9,-9,18,18);ctx.restore()
    }
    // Broken shade along the tree lines.
    for(const [x,z,,r] of trees){
      const shade=ctx.createRadialGradient(x,z,0,x,z,1.7*r)
      shade.addColorStop(0,'#10291155');shade.addColorStop(1,'#14351900')
      ctx.fillStyle=shade;ctx.fillRect(x-2*r,z-2*r,4*r,4*r)
    }
    for(const [x,z,w,h] of hardscape){
      ctx.fillStyle='#2c27194a';ctx.fillRect(x-3,z+2,w+2,h+1)
    }
    let n=77
    const u=()=>((n=Math.imul(n,16807)>>>0)/4294967296)
    for(let i=0;i<42000;i++){
      const x=186+u()*724,z=200+u()*1020
      ctx.fillStyle=i%2?'#10230d0f':'#ffe5a52b'
      ctx.beginPath();ctx.ellipse(x,z,.6+u()*5,.5+u()*2,u()*6,0,7);ctx.fill()
    }
    ctx.restore();weights.restore()
    ctx.save();ctx.globalCompositeOperation='destination-out'
    ctx.fill(new Path2D(shore))
    ctx.beginPath();ctx.rect(0,-150,1120,414);ctx.clip();ctx.fill(new Path2D(pier))
    ctx.restore()
    paintPath(plan.pool,'#49a9af');paintPath(plan.pool,'#faf0d7',4)
    mask.needsUpdate=map.needsUpdate=true
  }
  paint()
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
    dispose:()=>{mask.dispose();map.dispose();view.dispose();water.dispose();Object.values(surfaces).forEach(t=>t.dispose())}
  }
}
