import {useEffect,useRef,useState} from 'react'
import {RotateCcw,MoveHorizontal} from 'lucide-react'
import * as T from 'three'
import {modelFor} from '../wildlife/models'
import {callLevel} from './calls'
import {sculpt} from './shape'
import {isButterfly,isInsect,type Animal} from '../wildlife/records'

function groundShade(){
  const art=document.createElement('canvas')
  art.width=art.height=96
  const brush=art.getContext('2d')!
  const fade=brush.createRadialGradient(48,48,0,48,48,48)
  fade.addColorStop(0,'#2b302047');fade.addColorStop(1,'#26352800')
  brush.fillStyle=fade;brush.fillRect(0,0,96,96)
  const shade=new T.Mesh(new T.PlaneGeometry(4.73,2.42),new T.MeshBasicMaterial({
    transparent:true,map:new T.CanvasTexture(art),depthWrite:false,side:T.DoubleSide
  }))
  shade.rotation.x=-Math.PI/2
  shade.position.y=-.039
  return shade
}

function support(code:string){
  const branch=sculpt(true)
  if(code==='rebwoo'){
    branch.taper([.59,-6,0],[.44,6,0],.61,.433,0x675443)
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9
      for(let j=0;j<7;j++){
        const y=j*1.63-5.66+Math.sin(i*2)*.62
        const r=.52-.016*y
        branch.oval([r*(1+Math.cos(a)),y,r*Math.sin(a)],[.076,.91,.113],
          [0x81634a,0x917963,0x78604b,0x64503f][(i+j)%4],.02*Math.sin(i+j))
      }
    }
  }else{
    // Keep the cut ends outside the default portrait, particularly in
    // the nearly front-on view of the wren. The toes rest on the crook.
    const wren=code==='carwre'
    const trunk=new T.CatmullRomCurve3((wren
      ?[[-6.12,-1.571,2.718],[-2.51,-.803,.508],[-1.11,-.447,-.124],[-.084,-.279,-.368],
        [.108,-.286,.341],[.924,-.409,-.132],[2.12,-.553,-1.232],[6.439,-1.672,-4.431]]
      :[[-6.812,-1.92,-4.267],[-2.11,-.67,-1.626],[-.481,-.331,-.815],[-.072,-.28,-.386],
        [.139,-.274,.39],[.741,-.293,.86],[1.932,-.422,1.521],[6.93,-.917,3.873]]).map(p=>new T.Vector3(...p)))
    const n=159,stem=trunk.getSpacedPoints(n),{normals,binormals}=trunk.computeFrenetFrames(n,false)
    branch.surface(n,52,(t,u,v)=>{
      const a=Math.atan2(u,v),i=Math.round(n*t)
      const chink=.017*Math.cos(a*14+3*Math.sin(t*5))+.009*Math.sin(a*32-16*t)+.007*Math.cos(18*a+117*t)
      const r=.404-.225*t+chink
      return stem[i].clone().addScaledVector(normals[i],r*u).addScaledVector(binormals[i],r*v).toArray()
    },(t,u,v,x,y,z)=>{
      const a=Math.atan2(u,v)
      const ridges=Math.cos(a*14+3*Math.sin(t*5))+.723*Math.sin(18*a-41*t)+.36*Math.sin(137*y-38*x)
      const spot=Math.cos(13*y-21*z)+Math.sin(24*x+19*z)+Math.sin(13*z+7*x)
      if(spot>1.966)return ridges>.5?0xa39a84:0x7a7961
      return ridges<-.78?0x49352b:ridges>.94?0x967457:ridges<.21?0x664834:0x795841
    })
    for(const dir of [-1,1]){
      const base=stem[Math.round(n*(.514+dir*.173))]
      const a=base.clone().add(new T.Vector3(dir*.824,dir>0?-.634:.385,-.316*dir))
      branch.taper(base.toArray(),a.toArray(),.113,.037,0x654432)
      for(let i=0;i<3;i++){
        const end=a.clone().add(new T.Vector3(.897*dir,.409-.431*i,dir*(i*.56-.266)))
        branch.feather(a.toArray(),end.toArray(),.192,.051,[0x58743d,0x385936,0x537042][i],.037,.194)
        branch.feather(a.toArray(),end.toArray(),.012,.008,0x7b8a49,.082,.194)
      }
    }
  }
  const mesh=branch.mesh(new T.MeshStandardMaterial({vertexColors:true}))
  mesh.receiveShadow=true
  return mesh
}

function dispose(group:T.Object3D){
  const materials=new Set<T.Material>()
  group.traverse(part=>{
    if(part instanceof T.SkinnedMesh)part.skeleton.dispose()
    if(part instanceof T.Mesh){
      part.geometry.dispose()
      materials.add(part.material)
    }
  })
  materials.forEach(material=>{
    if(material instanceof T.MeshStandardMaterial||material instanceof T.MeshBasicMaterial)material.map?.dispose()
    material.dispose()
  })
}

function viewer(canvas:HTMLCanvasElement,gl:WebGL2RenderingContext,player:React.RefObject<HTMLAudioElement|null>){
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  const scene=new T.Scene()
  const key=new T.DirectionalLight(0xfff3da,2.37)
  key.position.set(3,5,4)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  key.shadow.normalBias=.016
  const rim=new T.DirectionalLight(0xfff8ed,1.79)
  rim.position.set(-3,3,-4)
  scene.add(key,rim,new T.HemisphereLight(0xf2f8ff,0xe0dbcb,1.67))
  const camera=new T.OrthographicCamera(-4,4,3,-3,.1,40)
  const center=new T.Vector3()
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  let displayed:Animal,folded=false,goldCup=false
  let bird:ReturnType<typeof modelFor>,yaw=0,pitch=0,azimuth=0,elevation=0
  let branch:T.Object3D,raf=0,visible=true,width=6,height=4
  function reset(){
    azimuth=displayed.code==='banded'?-.27:displayed.code==='bumble'?-.21:displayed.code==='sandhill'?-.33:displayed.code==='heron'?2.85:.26
    elevation=isInsect(displayed)&&displayed.code!=='banded'?displayed.code==='pair'?.852:1.1:.098
    if(isButterfly(displayed)){
      azimuth=folded?goldCup?-.561:.17:-1.54
      elevation=folded?.18:1.293
    }
    if(displayed.code==='owl'){azimuth=-2.349;elevation=.152}
    if(displayed.code==='carwre'){azimuth=1.031;elevation=-.102}
    if(displayed.code==='norcar'){azimuth=-.19;elevation=-.036}
    if(displayed.code==='pigeon'){azimuth=1.79;elevation=.204}
    yaw=azimuth;pitch=elevation
  }
  function resize(){
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1
    const close=isInsect(displayed)
    const span=isButterfly(displayed)?folded?Math.max(7.88,9.16*h/w):Math.max(6.93,9.85*h/w):Math.max(height*(close?1.24:1.35),width*(close?1.18:1.32)*h/w)
    camera.left=-span*w/(2*h);camera.right=-camera.left
    camera.bottom=-span/2;camera.top=-camera.bottom
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
    renderer.setSize(w,h,false)
  }
  function pose(value:boolean,instant=false){
    if(!bird||!('fold' in bird)||typeof bird.fold!=='function')return
    folded=value
    center.y=value?goldCup?.597:1.78:.48
    center.x=value?goldCup?-.544:-.93:-.33
    bird.fold(value,instant||media.matches)
    azimuth=value?goldCup?-.561:.17:-1.54
    elevation=value?.18:1.293
    if(instant)reset()
    resize()
  }
  function show(species:Animal,frame?:string){
    if(bird){
      scene.remove(bird.root,branch)
      dispose(bird.root);dispose(branch)
    }
    displayed=species;goldCup=frame==='gulf-yellow'
    bird=modelFor(species,true,frame)
    branch=isInsect(species)?new T.Group():['sandhill','heron','owl','pigeon'].includes(species.code)?groundShade():support(species.code)
    bird.bounds.getCenter(center)
    const size=bird.bounds.getSize(new T.Vector3())
    width=Math.max(size.x,size.y*.98,size.z)
    height=Math.max(size.y,width*(isInsect(species)&&species.code!=='banded'?.84:.5))
    scene.add(bird.root,branch)
    reset();resize()
  }
  function render(now:number){
    raf=requestAnimationFrame(render)
    if(!bird||!visible||document.hidden)return
    const k=media.matches?1:.25
    yaw+=(azimuth-yaw)*k;pitch+=(elevation-pitch)*k
    camera.position.setFromSphericalCoords(15,Math.PI/2-pitch,yaw).add(center)
    camera.lookAt(center)
    const clip=player.current
    if(!media.matches)bird.animate(now*.001,clip&&!clip.paused&&'count' in displayed?callLevel(displayed,clip.currentTime):0)
    renderer.render(scene,camera)
  }
  const events=new AbortController(),options={signal:events.signal}
  const move=(x:number,y:number)=>{
    azimuth-=x;elevation=Math.max(-.68,Math.min(1.5,elevation+y))
  }
  let x=0,y=0
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId)
    x=e.clientX;y=e.clientY
  },options)
  canvas.addEventListener('pointermove',e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return
    move((e.clientX-x)*.012,(e.clientY-y)*.009)
    x=e.clientX;y=e.clientY
  },options)
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Home')reset()
    else if(e.key==='ArrowLeft')move(-.25,0)
    else if(e.key==='ArrowRight')move(.25,0)
    else if(e.key==='ArrowUp')move(0,.12)
    else if(e.key==='ArrowDown')move(0,-.12)
    else return
    e.preventDefault()
  },options)
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting})
  visibility.observe(canvas)
  raf=requestAnimationFrame(render)
  return {show,reset,pose,stop:()=>{
    events.abort();cancelAnimationFrame(raf)
    observer.disconnect();visibility.disconnect()
    dispose(scene);key.shadow.dispose();renderer.dispose()
  }}
}

export function Viewer({bird,player,frame}:{bird:Animal,frame?:string,player:React.RefObject<HTMLAudioElement|null>}){
  const ref=useRef<HTMLCanvasElement>(null),display=useRef<ReturnType<typeof viewer>|null>(null)
  const [failed,fail]=useState(false)
  useEffect(()=>{
    const canvas=ref.current!
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
    if(!gl){queueMicrotask(()=>fail(true));return}
    const lost=()=>fail(true)
    canvas.addEventListener('webglcontextlost',lost)
    const view=viewer(canvas,gl,player)
    display.current=view
    return ()=>{canvas.removeEventListener('webglcontextlost',lost);view.stop();display.current=null}
  },[player])
  const initial=['monarch','monarch-pink','zebra','gulf-yellow','gulf-silver','spicebush-side','tiger','tiger-side'].includes(frame??'')
  const [setting,fold]=useState<{image?:string,closed:boolean}>()
  const folded=setting?.image===frame&&setting?setting.closed:initial
  const current=useRef<string|undefined>(undefined)
  useEffect(()=>{display.current?.show(bird,frame)},[bird,frame])
  useEffect(()=>{
    display.current?.pose(folded,current.current!==frame)
    current.current=frame
  },[bird,frame,folded])
  const button=(closed:boolean)=><button aria-pressed={closed===folded}
    onClick={()=>fold({image:frame,closed})}>{closed?'Folded wings':'Open wings'}</button>
  return <><div className="bird-stage" style={{backgroundColor:bird.wash}}>
    <canvas ref={ref} tabIndex={failed?-1:0} aria-label={bird.name+' in 3D. Drag or use arrow keys to rotate. Home resets the view.'}/>
    {failed?<p>WebGL 2 is needed to view the model. {'reference' in bird&&<a href={bird.reference}>See photos at Cornell Lab ↗</a>}</p>:<>
      <span><MoveHorizontal/>Drag to rotate</span>
      <button className="circle" aria-label="Reset model view" title="Reset model view" onClick={()=>display.current?.reset()}><RotateCcw/></button>
    </>}
  </div>
  {isButterfly(bird)&&!failed&&<div className="wing-control">{button(false)}{button(true)}</div>}
  </>
}
