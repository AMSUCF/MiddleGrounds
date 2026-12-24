import * as T from 'three'
import {playerSpace} from '../app/tour/lens.ts'
import {guide,duration,clockText} from '../app/tour/circuit.ts'

// Compare Figment's silhouette with and without the depth of the rendered
// garden. The real camera, distance tiers, alpha cutouts and foreground
// masking are active during each sample. This extra pass only runs when
// requested in the local contact sheet.
function mask(width,height){
  const buffer=new T.WebGLRenderTarget(width,height)
  const pixels=new Uint8Array(4*width*height)
  const solid=new T.MeshBasicMaterial({side:T.DoubleSide})
  // A clean view of the dog can still have the camera threading a
  // leaf across the frame. Also test the first third of the view frustum.
  const plane=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({depthWrite:false}))
  const clear=new T.Color()
  function area(renderer,root,camera){
    renderer.render(root,camera)
    renderer.readRenderTargetPixels(buffer,0,0,width,height,pixels)
    let n=0
    for(let j=0;j<pixels.length;j+=4)if(pixels[j]>128)n++
    return n
  }
  function check(renderer,scene,camera,root){
    const auto=renderer.autoClear,old=renderer.getRenderTarget()
    const alpha=renderer.getClearAlpha()
    renderer.getClearColor(clear)
    const restore=[]
    try{
      root.visible=false
      renderer.setRenderTarget(buffer)
      renderer.render(scene,camera)
      root.visible=true
      root.traverse(o=>{
        if(!o.isMesh)return
        const {material,visible}=o
        restore.push(()=>{o.material=material;o.visible=visible})
        if(material.depthWrite===false)o.visible=false
        else o.material=solid
      })
      renderer.autoClear=false
      renderer.setClearColor(0,1)
      renderer.clear(true,false,false)
      const distance=.357*camera.position.distanceTo(root.position)
      plane.position.copy(camera.position)
      plane.quaternion.copy(camera.quaternion)
      plane.translateZ(-distance)
      plane.scale.setScalar(distance*4)
      const near=1-area(renderer,plane,camera)/(width*height)
      renderer.clear(true,false,false)
      const seen=area(renderer,root,camera)
      let edge=0
      while(edge<pixels.length&&pixels[edge]<=128)edge+=4
      const foot=Math.floor(edge/(4*width))/height
      renderer.clear()
      const all=area(renderer,root,camera)
      return {ratio:all?seen/all:0,near,foot}
    }finally{
      root.visible=true
      for(const putBack of restore)putBack()
      renderer.autoClear=auto
      renderer.setClearColor(clear,alpha)
      renderer.setRenderTarget(old)
    }
  }
  return {check,dispose(){buffer.dispose();solid.dispose();plane.geometry.dispose();plane.material.dispose()}}
}

export function sightlines({canvas,input,sheet,progress,vertical,button,active,done,enlarge}){
  const width=vertical?144:352,height=vertical?304:198
  canvas.style.width=width+'px'
  canvas.style.height=height+'px'
  sheet.classList.remove('pairs')
  sheet.classList.toggle('vertical',vertical)
  sheet.replaceChildren()
  const sample=mask(width,height),walk=guide()
  const {bottom}=playerSpace(width/height*input.previewHeight,input.previewHeight)
  let tightest=Infinity,where
  const frames=[],worst=[],close=[]
  for(let t=0;t<duration;t+=.2){
    const step=walk(0,{hold:true,pace:1,scrub:t})
    if(!step.showing)frames.push(step)
  }
  let i=0,cancel=false,below=0
  const stop=()=>{cancel=true}
  const finish=()=>{
    delete input.auditFrame
    button.textContent='Check sightlines'
    button.removeEventListener('click',stop)
    sample.dispose()
    if(!active())return
    input.paused=true
    done()
    progress.textContent=i?i+' walking views · '+below+' under 95% · '+(worst[0].ratio*100).toFixed(1)+'% minimum · '+(close[0].near*100).toFixed(1)+'% foreground peak · '+tightest.toFixed(1)+' px above tray at '+clockText(where):'Check stopped'
    for(const {frame,step,ratio,near} of worst.concat(close)){
      const item=document.createElement('article'),label=document.createElement('span')
      const {time,x,z}=step
      label.textContent=clockText(time)+' · '+time.toFixed(1)+' s · '+Math.round(x)+', '+Math.round(z)+' · '+(ratio*100).toFixed(1)+'% visible · '+(near*100).toFixed(1)+'% near'
      frame.onclick=()=>enlarge(frame,label)
      item.append(frame,label);sheet.append(item)
    }
  }
  button.textContent='End check'
  button.addEventListener('click',stop)
  const proceed=()=>{
    if(!active()||cancel||i===frames.length){finish();return}
    const step=frames[i]
    input.playback={hold:true,pace:1,scrub:step.time}
    input.paused=false
    progress.textContent='Checking '+(i+1)+' of '+frames.length+' · '+clockText(step.time)+' · '+below+' under 95%'
    input.auditFrame=(...args)=>{
      delete input.auditFrame
      if(!active()){finish();return}
      const {ratio,near,foot}=sample.check(...args)
      const gap=foot*input.previewHeight-bottom
      if(gap<tightest){tightest=gap;where=step.time}
      if(ratio<.95)below++
      // Keep one representative image per obstruction.
      for(const list of [worst,close]){
        const score=list===worst?ratio:1-near
        const k=list.findIndex(f=>step.time-f.step.time<1.29)
        if(k>=0&&list[k].score<=score)continue
        if(k>=0)list.splice(k,1)
        if(list.length===6&&score>=list.at(-1).score)continue
        const frame=document.createElement('canvas')
        frame.width=canvas.width;frame.height=canvas.height
        frame.getContext('2d').drawImage(canvas,0,0)
        list.push({frame,step,score,ratio,near})
        list.sort((a,b)=>a.score-b.score)
        if(list.length>6)list.pop()
      }
      i++
      proceed()
    }
  }
  proceed()
}
