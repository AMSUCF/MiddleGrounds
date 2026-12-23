import * as T from 'three'
import {photo} from '../model'

// Small branches carry sprays of leaves in many directions. Curve the
// outermost twigs through space, and let light pass between individual
// leaves in both the regular view and the shadow pass.
export function sprayMesh(drape=false){
  const mesh=new T.PlaneGeometry(1,1,4,3)
  const pos=mesh.getAttribute('position')
  const color=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),t=.5+pos.getY(i)
    const y=drape?t-1:t
    const z=drape?.067*Math.cos(x*11+t*6):.167*Math.sin(Math.PI*t)-.377*x*x
    pos.setXYZ(i,x,y,z)
    const v=drape?.79+.37*(1-t):.55+.64*t
    color.push(v,v,v*.987)
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(color,3))
  mesh.computeVertexNormals()
  return mesh
}

export function leafSprays(wind:{value:number}){
  let seed=666189
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const vary=(w:number)=>w*(random()*2-1)
  function materialFor(map:T.Texture,pine=false){
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=2
    const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:pine?.199:.289})
    material.onBeforeCompile=shader=>{
      shader.uniforms.time=wind
      shader.vertexShader='uniform float time;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 p=instanceMatrix[3].xyz;
        float wave=sin(time*.92+p.x*.1+p.z*.18+uv.y*3.)+.39*sin(3.1*time+p.y);
        transformed.x+=.01*wave*position.y;
        transformed.z+=.013*wave*position.y;
      `)
    }
    return material
  }
  function make(draw:(c:CanvasRenderingContext2D)=>void){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const c=canvas.getContext('2d')!
    c.lineCap='round'
    draw(c)
    return materialFor(new T.CanvasTexture(canvas))
  }
  function leaves(c:CanvasRenderingContext2D){
    c.translate(256,512)
    c.scale(.805,.919)
    c.translate(-256,-512)
    // Draw from the darker center of the branch toward the sunlit tips.
    for(let j=0;j<15;j++){
      const a=(j%2?1:-1)*(.036+Math.floor(j/2)*.146+vary(.077))
      const len=367-176*Math.abs(a)+vary(43)
      const x=256+Math.sin(a)*len*1.08,y=452-Math.cos(a)*len
      c.strokeStyle='#7a7664'
      c.lineWidth=3.2
      c.beginPath();c.moveTo(256,512);c.quadraticCurveTo(256+vary(59),399,x,y);c.stroke()
      for(let i=0;i<11;i++){
        const t=.389+.062*i
        const u=x-(x-256)*(1-t)+vary(21),v=466-(466-y)*t+vary(16)
        const b=a+(i%2?1:-1)*(.74+vary(.49)),h=43+random()*29
        const xf=u+h*Math.sin(b),yf=v-h*Math.cos(b)
        c.lineWidth=1.81;c.beginPath();c.moveTo(u,v);c.lineTo(xf,yf);c.stroke()
        for(let n=0;n<14;n++){
          const angle=b+vary(1.79)
          const tone=Math.floor(95+random()*139+14*t)
          const s=random()*1.297
          c.fillStyle='rgb('+tone+','+tone+','+Math.floor(tone*.89)+')'
          c.beginPath();c.ellipse(u+(xf-u)*s+vary(16),v+(yf-v)*s+vary(16),
            3.6+random()*4.66,7.8+random()*6.36,angle,0,2*Math.PI);c.fill()
        }
      }
    }
  }
  const loader=new T.TextureLoader()
  const bough=make(leaves)
  const needles=materialFor(loader.load(photo('surface-pine-tips')),true)
  const fork=materialFor(loader.load(photo('surface-pine-fork')),true)
  const lichen=make(c=>{
    // Loose curling gray threads, in bundles that fray at different heights.
    for(let k=0;k<16;k++){
      const x=51+27*k,drop=157+random()*294
      for(let i=0;i<24;i++){
        const u=x+vary(22),h=drop*(.65+random()*.35),phase=6.28*random()
        const anchor=random()**2*drop*.24
        c.strokeStyle=['#666554','#aaa79b','#ddd9c9','#919185','#e2dfcd'][i%5]
        c.lineWidth=.76+random()*2
        c.beginPath();c.moveTo(u,anchor)
        for(let y=anchor+1;y<h;y+=5){
          const f=y*.129+phase+y*.0015*k
          c.lineTo(u+5.2*Math.sin(f)+vary(5.21)+13.4*Math.sin(y*.027+k*1.93),y+3.2*Math.cos(f)+vary(4))
        }
        c.stroke()
      }
    }
  })
  return {bough,needles,fork,lichen}
}
