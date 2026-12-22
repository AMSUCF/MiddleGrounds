import {useEffect,useRef,useState} from 'react'
import {RotateCcw,MoveHorizontal} from 'lucide-react'
import * as T from 'three'
import {modelFor} from '../wildlife/models'
import {callLevel} from './calls'
import {sculpt} from './shape'
import {isButterfly,isInsect,type Animal} from '../wildlife/records'

function support(wood:boolean){
  const branch=sculpt(true)
  if(wood){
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
    branch.taper([-5.8,-1.46,-4],[-.072,-.28,-.386],.387,.293,0x62442f)
    branch.taper([-.072,-.28,-.386],[.139,-.274,.39],.296,.29,0x65452e)
    branch.taper([.139,-.274,.39],[5.45,-.726,4],.283,.157,0x795134)
    branch.oval([-.072,-.28,-.386],[.304,.287,.302],0x60412c)
    branch.oval([.139,-.274,.39],[.296,.289,.311],0x6c462b)
    branch.taper([1.57,-.39,1.39],[2.44,-1.19,1.56],.123,.047,0x76442b)
    branch.taper([-1.92,-.64,-1.55],[-2.82,-.303,-1.03],.111,.04,0x623f28)
    branch.feather([-2.62,-.36,-1.12],[-3.67,.08,-1.49],.168,.078,0x64794a,0,.13)
    branch.feather([-2.81,-.3,-1.03],[-3.81,-.52,-.79],.166,.09,0x40613f,0,.12)
    branch.feather([2.24,-1.01,1.39],[2.97,-1.85,1.64],.19,.09,0x536e3c,0,.06)
  }
  const mesh=branch.mesh(new T.MeshStandardMaterial({vertexColors:true}))
  mesh.receiveShadow=true
  return mesh
}

function dispose(group:T.Object3D){
  const materials=new Set<T.Material>()
  group.traverse(part=>{
    if(part instanceof T.Mesh){
      part.geometry.dispose()
      materials.add(part.material)
    }
  })
  materials.forEach(material=>{
    if(material instanceof T.MeshStandardMaterial)material.map?.dispose()
    material.dispose()
  })
}

function viewer(canvas:HTMLCanvasElement,gl:WebGL2RenderingContext,player:React.RefObject<HTMLAudioElement|null>){
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  const scene=new T.Scene()
  const key=new T.DirectionalLight(0xfff6dc,2.21)
  key.position.set(3,5,4)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  key.shadow.normalBias=.016
  const rim=new T.DirectionalLight(0xfff8ed,1.55)
  rim.position.set(-3,3,-4)
  scene.add(key,rim,new T.HemisphereLight(0xfffcf1,0xe7e1d8,1.81))
  const camera=new T.OrthographicCamera(-4,4,3,-3,.1,40)
  const center=new T.Vector3()
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  let displayed:Animal,folded=false
  let bird:ReturnType<typeof modelFor>,yaw=0,pitch=0,azimuth=0,elevation=0
  let branch:T.Object3D,raf=0,visible=true,width=6,height=4
  function reset(){
    azimuth=displayed.code==='banded'?-.27:displayed.code==='bumble'?-.21:displayed.code==='sandhill'?-.33:displayed.code==='heron'?2.85:.26
    elevation=isInsect(displayed)&&displayed.code!=='banded'?displayed.code==='pair'?.852:1.1:.098
    if(isButterfly(displayed)){
      azimuth=folded?.17:-1.54
      elevation=folded?.18:1.293
    }
    if(displayed.code==='owl')azimuth=-2.349
    if(displayed.code==='pigeon')azimuth=1.966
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
    center.y=value?1.78:.48
    center.x=value?-.93:-.33
    bird.fold(value,instant||media.matches)
    azimuth=value?.17:-1.54
    elevation=value?.18:1.293
    if(instant)reset()
    resize()
  }
  function show(species:Animal){
    if(bird){
      scene.remove(bird.root,branch)
      dispose(bird.root);dispose(branch)
    }
    displayed=species
    bird=modelFor(species,true)
    branch=isInsect(species)||['sandhill','heron','owl','pigeon'].includes(species.code)?new T.Group():support(species.code==='rebwoo')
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
  const initial=['monarch','monarch-pink','zebra','gulf-silver','spicebush-side','tiger','tiger-side'].includes(frame??'')
  const [setting,fold]=useState<{image?:string,closed:boolean}>()
  const folded=setting?.image===frame&&setting?setting.closed:initial
  const current=useRef<string|undefined>(undefined)
  useEffect(()=>{display.current?.show(bird)},[bird])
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
