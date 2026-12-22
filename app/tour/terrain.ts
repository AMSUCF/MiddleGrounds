import * as T from 'three'
import {front,photo,plan} from '../model'
import {shore,pier,trees,habitat,woodland,pavement,hardscape} from './grounds'
import type {Parts} from './batch'

export function terrain(scene:T.Scene,{rand,part}:Parts){
  // Ground texture in the native plan frame. The grass and bark samples
  // come from unobstructed patches of the front walkthrough.
  const canvas=document.createElement('canvas')
  canvas.width=2240;canvas.height=3000
  const ctx=canvas.getContext('2d')!
  ctx.scale(2,2);ctx.translate(0,150)
  type Paint=string|CanvasPattern|CanvasGradient
  function fill(path:string,c:Paint){
    ctx.fillStyle=c;ctx.fill(new Path2D(path))
  }
  function line(path:string,c:Paint,w:number){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(path))
  }
  function pattern(w:number,h:number,draw:(p:CanvasRenderingContext2D)=>void){
    const tile=document.createElement('canvas')
    tile.width=w*4;tile.height=h*4
    const t=tile.getContext('2d')!;t.scale(4,4);draw(t)
    const pat=ctx.createPattern(tile,'repeat')!
    pat.setTransform(new DOMMatrix().scale(.25))
    return pat
  }
  const pavers=pattern(32,24,p=>{
    p.fillStyle='#887361';p.fillRect(0,0,32,24)
    for(let i=0;i<6;i++)for(let j=-1;j<=4;j++){
      p.fillStyle=['#c39e81','#cfae8c','#b29883','#d6b895','#c5a28a'][Math.floor(rand()*5)]
      p.fillRect(j*8+i%2*4,i*4,7.78,3.78)
    }
  })
  const planks=pattern(18,24,p=>{
    p.fillStyle='#5f5146';p.fillRect(0,0,18,24)
    for(let i=0;i<8;i++){
      p.fillStyle=i%3?'#ccb79f':'#d3bfab'
      p.fillRect(0,i*3+.12,18,2.85)
      p.fillStyle='#766558'
      p.fillRect(2,i*3+1.6,.28,.28)
    }
  })
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const load=new T.TextureLoader()
  const detail=load.load(photo('mulch'))
  detail.wrapS=detail.wrapT=T.RepeatWrapping
  detail.anisotropy=4
  const soil=new T.MeshLambertMaterial({map,alphaTest:.5})
  soil.onBeforeCompile=shader=>{
    shader.uniforms.barkDetail={value:detail}
    shader.fragmentShader='uniform sampler2D barkDetail;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float grain = texture2D(barkDetail,vMapUv*vec2(48.,64.)).g;
      float amount = 1. - smoothstep(0.18,0.38,diffuseColor.g);
      diffuseColor.rgb *= 1.0 + amount * 1.42 * (grain - .4);
    `)
  }
  const ground=new T.Mesh(new T.PlaneGeometry(1120,1500),soil)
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
  const lake=document.createElement('canvas')
  lake.width=1120;lake.height=450
  const water=new T.CanvasTexture(lake)
  water.colorSpace=T.SRGBColorSpace
  const surface=new T.Mesh(new T.PlaneGeometry(1120,450),new T.MeshLambertMaterial({map:water,fog:false}))
  surface.rotation.x=-Math.PI/2;surface.position.set(560,-4,75)
  surface.receiveShadow=true
  scene.add(surface)
  const grass=new Image(), bark=new Image()
  function sample(img:HTMLImageElement,c:string){
    if(!img.naturalWidth)return c
    return pattern(106,106,p=>{
      p.drawImage(img,0,0,106,106)
      p.fillStyle=c+'97';p.fillRect(0,0,106,106)
    })
  }
  function paint(){
    const turf=sample(grass,'#91a65c'), mulch=sample(bark,'#9c7152')
    ctx.fillStyle=turf;ctx.fillRect(0,-150,1120,1500)
    ctx.fillStyle='#9c9c8f';ctx.fillRect(0,1270,1120,100)
    line('M110 1360Q437 1108 630 1093Q888 1057 1100 1067','#939692',57)
    ctx.save();ctx.clip(new Path2D(plan.edge))
    for(const id of ['H','T','F','J'])fill(plan.zones.find(a=>a.id===id)!.path,mulch)
    fill('M244 1114L285 1010L403 1044L393 1116L249 1144Z',mulch)
    fill('M760 300L882 226L900 540L764 580Z','#92804c')
    line(habitat,mulch,20);line(woodland,mulch,22)
    line(pavement,'#c4bca8',17)
    fill(plan.drive,pavers);fill(plan.patio,pavers)
    ctx.fillStyle=pavers
    for(const [x,z,w,l] of front.paving)ctx.fillRect(x,z,w,l)
    ctx.fillRect(686,272,47,36);ctx.fillRect(755,581,83,92)
    for(const [x,z] of [...front.stones,...[[401,800],[387,782],[373,764],[420,550],[415,529],[419,507]]]){
      ctx.fillStyle='#847052';ctx.fillRect(x-9.5,z-9.5,19,19)
      ctx.fillStyle='#ceb089';ctx.fillRect(x-9,z-9,18,18)
    }
    // Broken shade along the tree lines.
    for(const [x,z,,r] of trees){
      const shade=ctx.createRadialGradient(x,z,0,x,z,1.7*r)
      shade.addColorStop(0,'#10291199');shade.addColorStop(1,'#14351900')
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
    ctx.restore()
    const waves=lake.getContext('2d')!
    const g=waves.createLinearGradient(0,0,0,386)
    g.addColorStop(0,'#96bedc');g.addColorStop(.59,'#6e99a8');g.addColorStop(1,'#243e34')
    waves.fillStyle=g;waves.fillRect(0,0,1120,450)
    for(let i=0;i<7500;i++){
      waves.fillStyle=i%2?'#f6fff537':'#2940351f'
      waves.fillRect(u()*1120,u()*400,u()*13,.28+u()*.6)
    }
    water.needsUpdate=true
    ctx.save();ctx.globalCompositeOperation='destination-out';fill(shore,'black');ctx.restore()
    line(pier,'#675748',1.5);fill(pier,planks);fill(plan.deck,planks)
    ctx.clearRect(764,64,42,82)
    fill(plan.pool,'#49a9af');line(plan.pool,'#faf0d7',4)
    map.needsUpdate=true
  }
  paint()
  let active=true
  grass.onload=bark.onload=()=>{if(active)paint()}
  grass.src=photo('turf');bark.src=photo('mulch')
  for(let i=0;i<450;i++){
    const x=416+rand()*469,z=60+rand()*173
    if(ctx.isPointInPath(new Path2D(shore),2*x,2*(z+150))&&!ctx.isPointInPath(new Path2D(pier),2*x,2*(z+150))){
      const r=1.1+rand()*2.8
      part('disc',rand()<.6?0x849547:0x9eaf59,x,-3.89,z,r,.11,r*.94)
    }
  }
  return ()=>{active=false;map.dispose();view.dispose();water.dispose();detail.dispose()}
}
