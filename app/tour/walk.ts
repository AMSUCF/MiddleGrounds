import * as T from 'three'
import {details} from '../closeups'
import {findItem,type Item,type Zone} from '../model'
import {allowed,areaAt,nearest,spawn,elevation,grade} from './grounds'
import {gardenParts} from './batch'
import {terrain} from './terrain'
import {structures} from './structures'
import {vegetation} from './vegetation'
import {ornaments} from './ornaments'
import {albumDetails} from './album'
import {photographedDetails} from './closeups'
import {isInsect,type Animal} from '../wildlife/records'
import {type TourAudio} from './sound'
import {gardenBirds} from './birds'
import {figment} from './dog'

export type Input={turn:number,go:number,run:boolean,paused:boolean,leaveBird?:boolean,visit:{area:Zone,target?:Item,bird?:Animal}}
const clamp=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x))

function contactShadow(){
  const paper=document.createElement('canvas')
  paper.width=paper.height=64
  const ctx=paper.getContext('2d')!
  const g=ctx.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#100900bb');g.addColorStop(.56,'#25120172');g.addColorStop(1,'#1c090000')
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
  const map=new T.CanvasTexture(paper)
  const m=new T.Mesh(new T.PlaneGeometry(7,12),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  m.rotation.x=-Math.PI/2;m.position.y=.16
  return m
}
export function start(canvas:HTMLCanvasElement,radar:HTMLDivElement,input:Input,audio:TourAudio,
  update:(a:Zone,near:Item|undefined,bird?:Animal,watching?:Animal)=>void, inspect:()=>void,failed:()=>void){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!gl){failed();return}
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene()
  scene.background=new T.Color(0xcadfe0)
  scene.fog=new T.FogExp2(0xd6e2d5,.0037)
  const sky=new T.HemisphereLight(0xfffdf1,0xd1d9b8,1.78)
  const sun=new T.DirectionalLight(0xffedcf,1.95)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-186,right:186,top:186,bottom:-186,near:2,far:490})
  sun.shadow.normalBias=.19
  sun.shadow.bias=-.00028
  sun.shadow.intensity=.74
  scene.add(sky,sun,sun.target)
  let shadeX=Infinity,shadeZ=Infinity
  const camera=new T.PerspectiveCamera(57,1,.5,495)
  const {root,animate}=figment()
  const shadow=contactShadow()
  root.add(shadow);scene.add(root)
  const parts=gardenParts(scene,root.position)
  const ground=terrain(scene,parts)
  structures(parts)
  vegetation(parts)
  photographedDetails(parts)
  albumDetails(parts)
  parts.finish()
  ornaments(scene)
  const animals=gardenBirds(scene,shadow)
  const focus:Record<string,string>={J:'heron',M:'pepper',T:'towers',H:'needles',L:'threshold',W:'posts',F:'store'}
  const arrive=({area,target,bird}:Input['visit'])=>({
    ...spawn(area,target,bird),area,featured:bird?undefined:target??findItem(focus[area.id])
  })
  let visit=input.visit,startPoint=arrive(visit)
  // Shift to the side for small photo stops. Keep Figment in frame without
  // hiding a low sculpture behind his ears. Ease out when the visitor moves.
  const detail=(item?:Item)=>item&&(details[item.id]||item.time===undefined)&&!['tray-hooks','moon-orchid'].includes(item.id)?1:0
  let shoulder=detail(visit.target)
  let watching=visit.bird
  let {x,z,yaw,lift}=startPoint
  let distance=lift?32:26,pitch=lift>5?.24:.41,elapsed=0,direction=yaw
  const keys=new Set<string>()
  const down=(a:string,b:string)=>+(keys.has(a)||keys.has(b))
  const events=new AbortController(),options={signal:events.signal}
  function clear(){
    keys.clear()
    input.go=input.turn=0
  }
  window.addEventListener('blur',clear,options)
  window.addEventListener('keydown',e=>{
    if(input.paused||e.metaKey||e.altKey||e.ctrlKey||e.target instanceof HTMLSelectElement)return
    if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){
      if(!e.repeat)audio.enable()
      keys.add(e.code);e.preventDefault()
    }
    if(e.code==='KeyE'&&!e.repeat)inspect()
  },options)
  window.addEventListener('keyup',e=>keys.delete(e.code),options)
  let lastX=0,lastY=0
  canvas.addEventListener('pointerdown',e=>{
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId);lastX=e.clientX;lastY=e.clientY
  },options)
  canvas.addEventListener('pointermove',e=>{
    if(!canvas.hasPointerCapture(e.pointerId)||input.paused)return
    input.leaveBird=true
    yaw-=(e.clientX-lastX)*.008
    pitch=clamp(pitch+(e.clientY-lastY)*.006,.13,1.13)
    lastX=e.clientX;lastY=e.clientY
  },options)
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    input.leaveBird=true
    distance=clamp(distance+e.deltaY*.034,16,68)
  },{...options,passive:false})
  canvas.addEventListener('webglcontextlost',failed,options)
  const resize=()=>{
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    camera.aspect=w/h;camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65,Math.sqrt(2400000/(w*h))))
    renderer.setSize(w,h,false)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas);resize()
  let previous=performance.now(),raf=0,info='',moved=false
  function render(now:number){
    raf=requestAnimationFrame(render)
    const dt=Math.max(0,Math.min((now-previous)*.001,.067))
    previous=now
    if(input.paused||document.hidden){clear();return}
    // A jump changes Figment's position and opening angle. Keep the
    // geometry, textures and renderer alive across all seven sections.
    if(visit!==input.visit){
      audio.stop()
      visit=input.visit;watching=visit.bird;input.leaveBird=false
      shoulder=detail(visit.target)
      startPoint=arrive(visit)
      x=startPoint.x;z=startPoint.z;yaw=direction=startPoint.yaw;lift=startPoint.lift
      distance=lift?32:26;pitch=lift>5?.24:.41
      info='';moved=false;shadeX=Infinity;clear()
    }
    elapsed+=dt
    const go=clamp(input.go+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),-1,1)
    const turn=clamp(input.turn+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),-1,1)
    if(watching&&(go||turn||input.leaveBird)){
      watching=undefined;info=''
    }
    yaw+=turn*2.34*dt
    const speed=go*(input.run||down('ShiftLeft','ShiftRight')?74:35)
    const n=Math.ceil(Math.abs(speed)*dt/1.25)
    const sin=Math.sin(yaw),cos=Math.cos(yaw)
    const oldX=x,oldZ=z
    for(let j=0;j<n;j++){
      const a=x+speed*dt/n*sin,b=z-speed*dt/n*cos
      if(allowed(a,z))x=a
      if(allowed(x,b))z=b
    }
    if(Math.hypot(shadeX-x,shadeZ-z)>48){
      shadeX=x;shadeZ=z
      parts.showNearby(x,z)
      sun.position.set(x-72,221,z+86)
      sun.target.position.set(x,0,z)
      renderer.shadowMap.needsUpdate=true
    }
    // Orbit freely while standing. On the next step, face the new heading.
    if(go||turn){
      const delta=yaw-direction
      direction+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-17*dt))
    }
    const y=elevation(x,z)
    root.position.set(x,y,z);root.rotation.y=-direction
    const travel=Math.hypot(x-oldX,z-oldZ)
    animate(elapsed,dt?Math.sign(speed)*travel/dt:0,dt)
    const mobile=camera.aspect<.88
    if(go||turn||input.leaveBird||moved)shoulder*=Math.exp(-dt*5)
    const range=(mobile?distance*1.23:distance)*(1-.48*shoulder)
    const offset=(mobile?8:12)*shoulder
    const behind=range*Math.cos(pitch),ahead=mobile?4+11*shoulder:9+6*shoulder
    camera.position.set(x-sin*behind+cos*offset,y+4+range*Math.sin(pitch)+2*shoulder,z+cos*behind+sin*offset)
    camera.position.y=Math.max(camera.position.y,grade(camera.position.x,camera.position.z)+1.4)
    if(shoulder&&visit.target?.id==='stone-cluster')camera.position.y+=8*shoulder
    if(shoulder&&visit.target?.id==='water-lily')camera.position.y+=12*shoulder
    if(travel||turn)lift*=Math.exp(-dt*3.5)
    camera.lookAt(x+sin*ahead,y+4.6+lift*(1+.61*shoulder),z-cos*ahead)
    ground.update(z)
    parts.walking.value=!watching
    const macro=watching&&isInsect(watching)
    const clip=macro?.012:.5
    if(camera.near!==clip){camera.near=clip;camera.updateProjectionMatrix()}
    const song=watching&&!('count' in watching)?undefined:audio.update(x,z,yaw,watching)
    animals.show(camera,elapsed,dt,x,z,watching,song)
    if(macro&&watching){
      const [a,b,c]=watching.at
      const eye=camera.position
      parts.clearRadius.value=1.1*Math.hypot(a-eye.x,b+elevation(a,c)-eye.y,c-eye.z)
    }else parts.clearRadius.value=0
    if(watching?.code==='sandhill'){
      const c=animals.craneFocus
      parts.subject.value.set(c.x,c.y,c.z,11)
    }else parts.subject.value.set(x+sin*ahead,y+4.6+lift*(1+.61*shoulder),z-cos*ahead,shoulder*6)
    renderer.render(scene,camera)
    if(travel||!info){
      if(Math.hypot(x-startPoint.x,z-startPoint.z)>7)moved=true
      const {area,featured}=startPoint
      const here=moved?areaAt(x,z):area
      const best=!moved&&featured?featured:nearest(x,z)
      const near=(!moved&&featured)||Math.hypot(best.x-x,best.y-z)<56?best:undefined
      const bird=animals.nearest(x,z)
      const key=here.id+'/'+near?.id+'/'+bird?.code
      if(info!==key){info=key;update(here,near,bird,watching)}
      radar.style.transform='translate('+(z-1400)*.56+'px,'+(100-x)*.56+'px)'
    }
    radar.parentElement!.style.setProperty('--heading',(yaw+Math.PI*.5)+'rad')
  }
  raf=requestAnimationFrame(render)
  return ()=>{
    events.abort();cancelAnimationFrame(raf);observer.disconnect();ground.dispose()
    const resources=new Set<T.BufferGeometry|T.Material>()
    scene.traverse(obj=>{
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
    sun.shadow.dispose();renderer.dispose()
  }
}
