import * as T from 'three'
import {details} from '../closeups'
import {findItem,meters,type Item,type Zone} from '../model'
import {allowed,areaAt,nearest,spawn,elevation,grade} from './grounds'
import {gardenParts} from './batch'
import {gardenLens,framePlayer} from './lens'
import {daylight} from './sky'
import {terrain} from './terrain'
import {gardenLayers} from './scene'
import {ornaments} from './ornaments'
import {dissolve} from './dissolve'
import {animalCode,circuit,duration,ease,followView,guide,halts,type Playback,type WalkState} from './circuit'
import {isInsect,wildlife,type Animal} from '../wildlife/records'
import {type TourAudio} from './sound'
import {gardenBirds} from './birds'
import {figment} from './dog'
import {footing} from './footing'
import {movingSubject} from './cast'

export type Input={
  previewHeight?:number
  auditFrame?:(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,root:T.Object3D)=>void
  turn:number,go:number,run:boolean,paused:boolean,portrait?:boolean,leaveBird?:boolean,purple?:boolean,playback:Playback,keepLocation?:boolean,visit:{guided?:boolean,area:Zone,target?:Item,bird?:Animal,meet?:boolean}}
// Exposure compensation in stops for subjects in deep shade or against
// open sky. Apply it to the light hitting the lens before highlight rolloff.
const compensation:Record<string,number>={
  sandhill:.536,owl:.246,rebwoo:.347,blujay:.047,carwre:.074,fiscro:.391,dove:.193,
  gray:.499,tuftit:.077,grackle:.113,pied:.071,reshaw:.164,'heron-bird':.361,pigeon:.516,norcar:.05,
  monarch:.46,zebra:.39,gulf:.156,spicebush:.183,tiger:.298,banded:.33,bumble:-.178,
  'stone-post':.951,figure:.37,camellia:.48,'camellia-frog':.427,rock:-.071,'purple-stars':.31,
  'canopy-oak':.353,pine:.065,fan:.183,hoop:.352,ginger:.551,lobed:.676,rosemary:.639,'ripe-berry':.71,'tower-berries':.468,pentas:.579,'cream-pink':.492,rouge:.455,'coral-cup':.346,'lavender-buds':.71,buddha:.235,
  trays:.265,porterweed:.419,'white-spire':.101,'white-rabbit':.35,banana:.41,beautyberry:.268,spike:.627,sage:.499,'yellow-heads':.59,'red-pots':.963,'bath-pepper':.18,
  gargoyle:.483,'planter-face':.411,tail:.43,'white-cluster':.079,frog:.311,seat:.389,'purple-fans':-.21,
  potting:.634,racks:.846,nursery:.519,store:.361,multi:.379,carambola:.761,'orange-rays':.281,coontie:.667,cherry:.347,'blue-pot':.526,bowl:.271,rabbit:.48,heron:.634,arch:.368,
  'water-lily':.105,boathouse:.242,dock:.163,pier:.114,screen:.027,steps:.111,threshold:.073,'moon-orchid':.382,princess:.764
}
const clamp=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x))

function contactShadow(){
  const paper=document.createElement('canvas')
  paper.width=paper.height=64
  const ctx=paper.getContext('2d')!
  const g=ctx.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#070505aa');g.addColorStop(.56,'#100c0c66');g.addColorStop(1,'#0f090900')
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
  const map=new T.CanvasTexture(paper)
  map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(4.48,8.42),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  m.userData.contact=true
  m.rotation.x=-Math.PI/2;m.position.y=.108
  return m
}
export function start(canvas:HTMLCanvasElement,radar:HTMLDivElement,input:Input,audio:TourAudio,
  update:(a:Zone,near:Item|undefined,bird?:Animal,watching?:Animal,portrait?:boolean,framed?:Item)=>void, inspect:()=>void,failed:()=>void,
  reportWalk:(state?:WalkState)=>void){
  // The outgoing frame copies into an RGBA texture. An RGB-only default
  // framebuffer can return transparent black when that copy is resolved.
  // The background and sky keep the composited image opaque.
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:true})
  if(!gl){failed();return}
  const renderer=new T.WebGLRenderer({canvas,context:gl})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene()
  scene.background=new T.Color(0xc9e2f2)
  const air=new T.FogExp2(0xb3c5c7,.001457)
  scene.fog=air
  const sky=new T.HemisphereLight(0xf3f9ff,0xdcd8b9,1.38)
  const sun=new T.DirectionalLight(0xfff1d9,3.07)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-186,right:186,top:186,bottom:-186,near:2,far:490})
  sun.shadow.normalBias=.19
  sun.shadow.bias=-.00028
  sun.shadow.intensity=.845
  sun.shadow.radius=1.46
  scene.add(sky,sun,sun.target)
  let shadeX=Infinity,shadeZ=Infinity,detailX=Infinity,detailZ=Infinity
  const camera=new T.PerspectiveCamera(57,1,.5,890)
  const {root,animate,paws,harness}=figment()
  movingSubject(root)
  const shadow=contactShadow()
  root.add(shadow);scene.add(root)
  // Soft projected shadows move with her. The close contact on each paw
  // recedes as she lifts that foot. The cached garden shadows stay static.
  const patch=(width:number,length:number,opacity:number)=>{
    const mesh=shadow.clone()
    mesh.material=shadow.material.clone()
    mesh.material.opacity=opacity
    mesh.scale.set(width/4.48,length/8.42,1)
    scene.add(mesh)
    return mesh
  }
  const feet=paws.map(paw=>({paw,mesh:patch(1.16,1.62,.92)}))
  const shadeCenter=new T.Vector3()
  const pawPoint=new T.Vector3()
  function project(mesh:typeof shadow,x:number,z:number,dir:number){
    const f=elevation(x,z),r=.69
    const slope=(a:number,b:number)=>Math.atan2(elevation(x+a,z+b)-elevation(x-a,z-b),2*r)
    const cos=Math.cos(dir)*r,sin=Math.sin(dir)*r
    mesh.position.set(x,f+.049,z)
    mesh.rotation.set(-Math.PI/2-slope(-sin,cos),-dir,slope(cos,sin),'YZX')
    return f
  }
  function stepShadows(dir:number){
    shadeCenter.copy(root.position)
    shadeCenter.y+=2.817
    for(const {paw,mesh} of feet){
      paw.localToWorld(pawPoint.set(0,0,-.112))
      const f=project(mesh,pawPoint.x,pawPoint.z,dir)
      mesh.material.opacity=.918*clamp(1.1-(pawPoint.y-f)*1.42,0,1)
    }
  }
  const parts=gardenParts(scene,root.position)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  daylight(scene,parts)
  const ground=terrain(scene,parts)
  for(const [seed,draw] of gardenLayers)parts.seeded(seed,()=>draw(parts))
  ornaments(scene,parts)
  parts.finish()
  const animals=gardenBirds(scene,shadow)
  const focus:Record<string,string>={J:'heron',M:'pepper',T:'towers',H:'needles',L:'threshold',W:'posts',F:'store'}
  const arrive=({area,target,bird}:Input['visit'])=>({
    ...spawn(area,target,bird),area,featured:bird?undefined:target??findItem(focus[area.id])
  })
  let visit=input.visit,startPoint=arrive(visit)
  let guiding=visit.guided?guide():undefined,lastStep='',lastSubject='',lookOffset=0
  let lastTime=0
  const lens=gardenLens(renderer,sun)
  const cut=dissolve(renderer,scene,camera)
  const sunRay=new T.Vector3(-.511,1,.627).multiplyScalar(210)
  let shadeView='',studyView=''

  // A petal needs a smaller shadow texel than the whole garden. Keep
  // the sun direction fixed and cache the light around each subject.
  const direct=new T.Color(0xfff1d9),overcast=new T.Color(0xfffcfa)
  const blueSky=new T.Color(0xf3f9ff),canopySky=new T.Color(0xddeaff)
  const soil=new T.Color(0xdcd8b9),understory=new T.Color(0x9ca49c)
  function relight(point:T.Vector3,key:string,radius:number){
    // The deck faces away from the light, under a screen and tree cover.
    // Ease from cooler skylight under the branches to open sun beyond
    // the slip. Keep the same light on foot and when looking back uphill.
    const gate=T.MathUtils.smoothstep
    const bank=gate(point.x,461,601)*(1-gate(point.x,729,854))*(1-gate(point.z,338,467))
    const shade=bank*gate(point.z,8,223)
    sun.intensity=3.07-2.411*shade
    sun.color.copy(direct).lerp(overcast,shade)
    sky.color.copy(blueSky).lerp(canopySky,shade)
    sky.groundColor.copy(soil).lerp(understory,shade)
    sky.intensity=1.38+.662*shade
    if(key===shadeView&&Math.hypot(shadeX-point.x,shadeZ-point.z)<(key?radius*.37:46))return
    shadeX=point.x;shadeZ=point.z;shadeView=key
    const view=sun.shadow.camera
    view.left=view.bottom=-radius
    view.top=view.right=radius
    view.updateProjectionMatrix()
    sun.shadow.normalBias=radius*.0012
    sun.shadow.bias=-.00000137*radius
    sun.position.copy(point).add(sunRay)
    sun.target.position.copy(point)
    renderer.shadowMap.needsUpdate=true
  }
  const walkingAim=new T.Vector3()
  let cameraLevel=NaN,firstFrame=true
  // Shift to the side for small photo stops. Keep Figment in frame without
  // hiding a low sculpture behind her ears. Ease out when the visitor moves.
  const detail=(item?:Item)=>item&&(details[item.id]||item.time===undefined)&&!['tray-hooks','moon-orchid'].includes(item.id)?1:0
  let shoulder=detail(visit.target)
  input.portrait=visit.meet
  let watching=visit.bird
  const study=()=>visit.target&&parts.details.get(visit.target.id)
  let framed=study(),orbit=0,elevate=0,magnify=1
  let glide=0,adjusted=false
  let {x,z,yaw,lift}=startPoint
  let distance=lift?32:26,pitch=lift>5?.24:.41,elapsed=0,direction=yaw
  let portrait=false,azimuth=.461,tilt=.586,zoom=10.36
  const fingers=new Map<number,[number,number]>()
  const offset3=new T.Vector3(),sphere=new T.Spherical()
  function changeZoom(scale:number){
    if(watching||framed){magnify=clamp(magnify*scale,.595,1.964);adjusted=true}
    else if(portrait)zoom=clamp(zoom*scale,7.49,16)
    else distance=clamp(distance*scale,16,68)
  }
  const keys=new Set<string>()
  const down=(a:string,b:string)=>+(keys.has(a)||keys.has(b))
  const events=new AbortController(),options={signal:events.signal}
  function clear(){
    fingers.clear();keys.clear()
    input.go=input.turn=0
  }
  window.addEventListener('blur',clear,options)
  window.addEventListener('keydown',e=>{
    if(input.paused||e.metaKey||e.altKey||e.ctrlKey||e.target instanceof HTMLSelectElement)return
    if(e.target instanceof HTMLInputElement&&e.code!=='Escape')return
    if(guiding&&e.code==='Space'&&(e.target===canvas||e.target===document.body)){
      if(!e.repeat){
        if(lastTime===duration){input.playback.scrub=0;input.playback.hold=false}
        else input.playback.hold=!input.playback.hold
        if(!input.playback.hold)audio.enable()
      }
      e.preventDefault();return
    }
    if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){
      if(!e.repeat)audio.enable()
      keys.add(e.code);e.preventDefault()
    }
    if(e.key==='+'||e.key==='=')changeZoom(.904)
    if(e.key==='-')changeZoom(1.101)
    if(e.code==='KeyF'&&!e.repeat)input.portrait=!input.portrait
    if(guiding&&e.code==='Escape')input.playback.exit=true
    if(e.code==='Escape'){input.portrait=false;input.leaveBird=true}
    if(e.code==='KeyE'&&!e.repeat&&!portrait&&!guiding)inspect()
  },options)
  window.addEventListener('keyup',e=>keys.delete(e.code),options)

  canvas.addEventListener('pointerdown',e=>{
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,[e.clientX,e.clientY])
  },options)
  canvas.addEventListener('lostpointercapture',e=>fingers.delete(e.pointerId),options)
  canvas.addEventListener('pointermove',e=>{
    const last=fingers.get(e.pointerId)
    if(!last||!canvas.hasPointerCapture(e.pointerId)||input.paused)return
    const [lastX,lastY]=last
    const dx=e.clientX-lastX,dy=e.clientY-lastY
    fingers.set(e.pointerId,[e.clientX,e.clientY])
    if(fingers.size>1){
      const [,other]=[...fingers].find(([id])=>id!==e.pointerId)!
      const [x,y]=other,span=Math.hypot(e.clientX-x,e.clientY-y)
      if(span>9)changeZoom(clamp(Math.hypot(lastX-x,lastY-y)/span,.78,1.282))
    }else if(framed||watching){
      adjusted=true
      orbit-=dx*.009
      const start=framed?.pitch??0
      elevate=clamp(elevate+dy*.008,watching?-1.47:-.26-start,1.47-start)
    }else if(portrait){
      azimuth-=dx*.011
      tilt=clamp(tilt+dy*.008,-.08,1.13)
    }else{
      if(guiding)lookOffset-=dx*.008
      else yaw-=dx*.008
      pitch=clamp(pitch+dy*.005,-.731,1.13)
    }
  },options)
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    changeZoom(Math.exp(clamp(e.deltaY*.0012,-.48,.48)))
  },{...options,passive:false})
  canvas.addEventListener('webglcontextlost',failed,options)
  let frameHeight=1
  const resize=()=>{
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    frameHeight=h
    camera.aspect=w/h;camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65,Math.sqrt(1860000/(w*h))))
    renderer.setSize(w,h,false)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas);resize()
  let previous=performance.now(),raf=0,info='',moved=false,checkNearby=0
  function render(now:number){
    raf=requestAnimationFrame(render)
    const dt=Math.max(0,Math.min((now-previous)*.001,.067))
    const previousFrame=previous
    previous=now
    if(input.paused||document.hidden){clear();return}
    // A jump changes Figment's position and opening angle. Keep the
    // geometry, textures and renderer alive across all seven sections.
    if(visit!==input.visit){
      audio.stop()
      visit=input.visit;watching=visit.bird;input.leaveBird=false;input.portrait=visit.meet
      guiding=visit.guided?guide():undefined
      lastStep=lastSubject='';lookOffset=0;firstFrame=true;cut.cancel()
      framed=study();orbit=elevate=glide=0;magnify=1;adjusted=false
      if(guiding)input.playback={pace:input.playback.pace,hold:false}
      else reportWalk()
      shoulder=detail(visit.target)
      startPoint=arrive(visit)
      if(!input.keepLocation){
        x=startPoint.x;z=startPoint.z;yaw=direction=startPoint.yaw;lift=startPoint.lift;cameraLevel=NaN
      }else{
        startPoint={...startPoint,x,z,yaw,lift,featured:undefined}
        input.keepLocation=false
      }
      distance=lift?32:26;pitch=lift>5?.24:.41
      info='';moved=false;shadeX=Infinity;clear()
    }
    const moveTime=guiding&&input.playback.hold?0:dt
    elapsed+=moveTime
    parts.wind.value=reduced.matches?0:elapsed
    const go=clamp(input.go+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),-1,1)
    const turn=clamp(input.turn+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),-1,1)
    if(go||turn)input.portrait=false
    if(guiding&&(go||turn||input.playback.exit||input.portrait)){
      guiding=undefined;watching=undefined;framed=undefined;info='';shoulder=0
      input.playback.exit=false
      reportWalk()
    }
    if(portrait!==!!input.portrait){
      portrait=!!input.portrait
      azimuth=.461;tilt=.586;zoom=10.36;info=''
    }
    if((watching||framed)&&(go||turn||input.leaveBird||portrait)){
      watching=undefined;framed=undefined;info=''
      shoulder=0
    }
    const oldX=x,oldZ=z
    const moment=guiding?.(firstFrame?0:Math.min(.16,(Math.max(0,now-previousFrame))*.001),input.playback)
    firstFrame=false
    let guidedItem:Item|undefined
    if(moment){
      const {index,complete,showing,time}=moment
      lastTime=time
      const key=[index,showing,complete,input.playback.hold,input.playback.pace,Math.floor(time*2)].join('/')
      if(key!==lastStep){
        lastStep=key
        reportWalk({time,index,complete,showing,hold:input.playback.hold,pace:input.playback.pace})
      }
      const id=showing?halts[index].id:''
      if(id!==lastSubject||moment.seek){
        if(!moment.seek&&!reduced.matches)cut.capture(time,lens.present)
        else cut.cancel()
        lastSubject=id;info='';orbit=elevate=glide=0;magnify=1;adjusted=false
        framed=parts.details.get(id)
        watching=wildlife.find(b=>b.code===animalCode(id))
        if(watching||showing)audio.stop()
      }
      guidedItem=framed?findItem(id):undefined
      const reset=moment.seek||!moved
      x=moment.x;z=moment.z;lift=shoulder=0;moved=true
      if(reset){
        yaw=moment.look;direction=moment.heading;cameraLevel=NaN
        pitch=.357;distance=25.7;lookOffset=0
      }
      if(!fingers.size&&!input.playback.hold)lookOffset*=Math.exp(-dt*2.5)
      yaw=moment.look+lookOffset
      direction=moment.heading
      if(!adjusted&&showing&&!reduced.matches)glide=ease(moment.viewProgress)
    }
    const next=moment&&halts[moment.index+(moment.showing?1:0)]
    animals.prepare(next&&!input.playback.hold?animalCode(next.id):'')
    yaw+=turn*2.34*dt
    const speed=go*(input.run||down('ShiftLeft','ShiftRight')?74:35)
    const n=Math.ceil(Math.abs(speed)*dt/1.25)
    const sin=Math.sin(yaw),cos=Math.cos(yaw)
    for(let j=0;j<n;j++){
      const a=x+speed*dt/n*sin,b=z-speed*dt/n*cos
      if(allowed(a,z))x=a
      if(allowed(x,b))z=b
    }
    const focusX=framed?.center.x??watching?.at[0]??x,focusZ=framed?.center.z??watching?.at[2]??z
    const studyId=watching?.code==='heron'?'heron-bird':watching?.code??(framed?guidedItem?.id??visit.target?.id??'close':'')
    if(studyId!==studyView||Math.hypot(detailX-focusX,detailZ-focusZ)>8){
      detailX=focusX;detailZ=focusZ;studyView=studyId
      parts.showNearby(focusX,focusZ,!!studyId)
    }
    // Orbit freely while standing. On the next step, face the new heading.
    if(go||turn){
      const delta=yaw-direction
      direction+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-17*dt))
    }
    const y=elevation(x,z)
    const support=footing(x,z,direction)
    root.position.set(x,support.height,z);root.rotation.y=-direction
    const travel=moment?.seek?0:Math.min(74*dt,Math.hypot(x-oldX,z-oldZ))
    const {slope}=support
    shadow.rotation.x=slope-Math.PI/2
    harness(!!input.purple)
    const dogTime=guiding?moveTime*input.playback.pace:dt
    animate(elapsed,dogTime?(moment?1:Math.sign(speed))*travel/dogTime:0,dogTime,slope,portrait,azimuth,tilt,support)
    const walking=!framed&&!watching
    for(const {mesh} of feet)mesh.visible=walking
    if(walking)stepShadows(direction)
    const mobile=camera.aspect<.88
    if(go||turn||input.leaveBird||moved)shoulder*=Math.exp(-dt*5)
    const arrival=moment?.index===halts.length?ease((882-z)/38):0
    const view=moment&&!moment.showing?followView(x,z,halts[moment.index]?.id??'',mobile):undefined
    const range=(view?distance*view.distance/25.7:distance*(mobile?1.094:.892))*(1-.48*shoulder)+arrival*(mobile?4.26:6.3)
    const angle=pitch+(view?view.pitch-.357:0)
    const offset=(mobile?8:12)*shoulder
    const behind=range*Math.cos(angle),ahead=view?.ahead??(mobile?4+11*shoulder:9+6*shoulder)
    // A weighted track across the actual treads softens each riser
    // without changing the contact height of Figment's feet.
    const trackHeight=(s:number)=>{
      const p=circuit.point(s)
      return elevation(p.x,p.z)
    }
    if(moment){
      const s=moment.distance
      cameraLevel=(trackHeight(s-7)+3*trackHeight(s-3.5)+4*y+3*trackHeight(s+3.5)+trackHeight(s+7))/12
    }else if(!Number.isFinite(cameraLevel))cameraLevel=y
    else cameraLevel+=(y-cameraLevel)*(1-Math.exp(-dt*9))
    camera.position.set(x-sin*behind+cos*offset,cameraLevel+4+range*Math.sin(angle)+2*shoulder,z+cos*behind+sin*offset)
    camera.position.y=Math.max(camera.position.y,grade(camera.position.x,camera.position.z)+1.4)
    if(shoulder&&visit.target?.id==='stone-cluster')camera.position.y+=8*shoulder
    if(shoulder&&visit.target?.id==='water-lily')camera.position.y+=12*shoulder
    if(travel||turn)lift*=Math.exp(-dt*3.5)
    const toward=moment?trackHeight(moment.distance+ahead):elevation(x+sin*ahead,z-cos*ahead)
    walkingAim.set(x+sin*ahead,cameraLevel+4.6+lift*(1+.61*shoulder)+clamp((toward-cameraLevel)*.45,-2,2),z-cos*ahead)
    // Come back to the same pavers, raising our gaze to the door.
    walkingAim.y+=(mobile?3.2:4.23)*arrival
    // Looking into the canopy raises the sight line once the follow
    // camera reaches the ground. Otherwise the clamp hides the upper limbs.
    if(angle<-.051)walkingAim.y+=(-angle-.051)*range*1.43
    camera.lookAt(walkingAim)
    ground.update(z)
    parts.walking.value=walking
    root.visible=walking
    const macro=watching&&isInsect(watching)
    const clip=macro?.012:framed?Math.min(.36,framed.span*.054):.5
    // A narrow viewport needs more sky and ground, not a longer
    // dolly through the screen room, foliage or shed. Keep the same
    // camera point and vary the vertical field around the subject.
    const fit=framed?.aspect??(watching?.code==='dove'?1.267:0)
    const projection=fit?Math.min(1,camera.aspect/fit):1
    // A narrow lens seen from farther away preserves framing without
    // the exaggerated near rim of a planter or the front row of petals.
    const focalScale=framed?.tele??(watching?.code==='spicebush'?1.832:watching?.code==='dove'?2.382:1)
    const lensZoom=projection*focalScale
    if(camera.near!==clip||camera.zoom!==lensZoom){
      camera.near=clip;camera.zoom=lensZoom;camera.updateProjectionMatrix()
    }
    if(moment)framePlayer(camera,(import.meta.env.DEV&&input.previewHeight)||frameHeight,walking,projection)
    else if(camera.view?.enabled)camera.clearViewOffset()
    const song=watching&&!('count' in watching)?undefined:audio.update(x,z,yaw,watching,animals.cranePositions)
    animals.show(camera,elapsed,moveTime,x,z,watching,song,moment?.showing?moment.viewProgress:undefined)
    if(watching&&(orbit||elevate||magnify!==1)){
      const c=animals.subject
      sphere.setFromVector3(offset3.subVectors(camera.position,c))
      sphere.phi=clamp(sphere.phi-elevate,.081,1.731)
      sphere.theta+=orbit
      sphere.radius*=magnify
      camera.position.copy(c).add(offset3.setFromSpherical(sphere))
      const {x:px,z:pz}=camera.position
      camera.position.y=Math.max(elevation(px,pz)+(macro?.03:.34),camera.position.y)
      camera.lookAt(c)
    }
    if(portrait){
      const a=direction+azimuth
      const r=zoom*Math.max(1,(.49+.26*Math.abs(Math.sin(azimuth)))/camera.aspect)
      const cx=x+.59*Math.sin(direction),cz=z-.59*Math.cos(direction)
      camera.position.set(cx+r*Math.cos(tilt)*Math.sin(a),y+3.09+r*Math.sin(tilt),cz-r*Math.cos(tilt)*Math.cos(a))
      camera.lookAt(cx,y+3.09,cz)
    }
    if(framed){
      const {center,span}=framed
      const a=framed.yaw+orbit,t=framed.pitch+elevate
      const r=span*magnify*focalScale/(2*Math.tan(camera.fov*Math.PI/360))
      const cx=center.x+Math.sin(a)*r*Math.cos(t),cz=center.z+Math.cos(a)*r*Math.cos(t)
      camera.position.set(cx,Math.max(center.y+r*Math.sin(t),elevation(cx,cz)+.46),cz)
      camera.lookAt(center)
      parts.clearRadius.value=framed.clear*camera.position.distanceTo(center)
    }else if(macro&&watching){
      const [a,b,c]=watching.at
      const eye=camera.position
      parts.clearRadius.value=(watching.code==='zebra'?1.37:1.17)*Math.hypot(a-eye.x,b+elevation(a,c)-eye.y,c-eye.z)
    }else if(watching)parts.clearRadius.value=.614*camera.position.distanceTo(animals.subject)
    else parts.clearRadius.value=0
    if(moment?.showing&&!reduced.matches&&(framed||watching)){
      // A short arc reveals the overlap of petals and wings. Keep the
      // subject on the optical axis, and retain this pose on pointer input.
      const target=framed?.center??animals.subject
      const sweep=macro?.084:watching?.049:framed&&framed.span<20?.068:.031
      const turn=(moment.index%2?-1:1)*(glide-.41)*sweep
      const draw=1.044-.058*glide
      sphere.setFromVector3(offset3.subVectors(camera.position,target))
      sphere.theta+=turn
      sphere.radius*=draw
      camera.position.copy(target).add(offset3.setFromSpherical(sphere))
      camera.lookAt(target)
      parts.clearRadius.value*=draw
    }
    if(framed)parts.subject.value.set(0,0,0,0)
    else if(portrait)parts.subject.value.set(x,y+3.1,z,3.25)
    else if(watching?.code==='sandhill'){
      const c=animals.craneFocus
      parts.subject.value.set(c.x,c.y,c.z,11)
    }else parts.subject.value.set(x+sin*ahead,y+4.6+lift*(1+.61*shoulder),z-cos*ahead,shoulder*6)
    const close=framed?.center??(watching?animals.subject:undefined)
    // The center of a long tail-to-bill box lies well behind the
    // eyes when a bird looks toward us. Focus on the face in view
    // space without changing the frame or following small head turns.
    let focal=close?camera.position.distanceTo(close):portrait?zoom:distance
    if(watching&&!macro){
      const center=animals.subject
      const axis=offset3.subVectors(camera.position,center).normalize()
      focal-=axis.dot(animals.face)*.901
    }
    // On a hollow casting, the eyes are near the surface of the pot.
    // The orbit still turns about the bowl, not the tip of its nose.
    if(studyId==='planter-face')focal-=Math.min(focal*.213,2.411)
    const span=framed?.span??(macro?5:watching?focal:portrait?11:110)
    const iris=(macro?.0176:watching?.code==='dove'?.0062:watching?.0106:framed?Math.min(.0147,Math.max(.001,.162*focalScale/span)):portrait?.012:0)*projection
    // The pines are seen on a clear day from farther down the bank.
    air.density=studyId==='pine'?.000769:.001457
    relight(close??root.position,studyId,close?clamp(span*2.86,14,177):175)
    const reach=watching?.code==='dove'?8.24:watching?watching.length/(100*meters)*1.067:7.763
    lens.render(scene,camera,focal,iris,2**(compensation[studyId]??.035),
      watching?animals.subject:walking?shadeCenter:undefined,reach)
    if(moment){
      if(input.playback.hold||reduced.matches)cut.cancel()
      else cut.blend(moment.time)
    }
    if(import.meta.env.DEV)input.auditFrame?.(renderer,scene,camera,root)
    if(travel||!info||elapsed>=checkNearby){
      // The visiting cranes may walk up to a stationary Figment.
      checkNearby=elapsed+.36
      if(Math.hypot(x-startPoint.x,z-startPoint.z)>7)moved=true
      const {area,featured}=startPoint
      const here=moved?areaAt(x,z):area
      const best=guidedItem??(!moved&&featured?featured:nearest(x,z))
      const near=guidedItem||(!moved&&featured)||Math.hypot(best.x-x,best.y-z)<56?best:undefined
      const bird=animals.nearest(x,z)
      const key=here.id+'/'+near?.id+'/'+bird?.code
      if(info!==key){info=key;update(here,near,bird,watching,portrait,framed?guidedItem??visit.target:undefined)}
      radar.style.transform='translate('+(z-1400)*.56+'px,'+(100-x)*.56+'px)'
    }
    radar.parentElement!.style.setProperty('--heading',(yaw+Math.PI*.5)+'rad')
  }
  raf=requestAnimationFrame(render)
  return ()=>{
    events.abort();cancelAnimationFrame(raf);observer.disconnect();animals.dispose();ground.dispose();cut.dispose();lens.dispose()
    const resources=new Set<T.BufferGeometry|T.Material>()
    scene.traverse(obj=>{
      if(obj instanceof T.SkinnedMesh)obj.skeleton.dispose()
      if(obj instanceof T.InstancedMesh)obj.dispose()
      if(obj instanceof T.Mesh){
        resources.add(obj.geometry)
        for(const mat of [obj.material].flat())resources.add(mat)
      }
    })
    resources.forEach(resource=>{
      if(resource instanceof T.MeshStandardMaterial)resource.map?.dispose()
      resource.dispose()
    })
    shadow.material.map?.dispose()
    parts.dispose();sun.shadow.dispose();renderer.dispose()
  }
}
