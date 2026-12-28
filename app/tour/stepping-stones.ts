import * as T from 'three'
import {front} from '../model'
import {grade,pathStones,stoneRise} from './grounds'
import {stoneBorder} from './bed-layout'
import {sunlight} from './surfaces'
import type {Parts} from './batch'

// Separate, slightly proud squares. The brick walk, loose stones and
// street sidewalk are three different surfaces in the yard.
export function steppingStones(p:Parts,textures:{slab:T.Texture,concrete:T.Texture}){
  const {hose,lights}=stoneBorder(front.terraceStones,front.slabSize)
  p.seeded(386931,()=>{
    const line=new T.CatmullRomCurve3(hose.map(([x,z])=>new T.Vector3(x,.147,z))).getPoints(38)
    for(let j=1;j<line.length;j++)p.bar(0x27252a,line[j-1].toArray(),line[j].toArray(),.146)
    for(const [x,z] of lights){
      p.part('pole',0x282a2c,x,.46,z,.285,.92,.285)
      p.part('disc',0x202125,x,.927,z,.866,.367,.866)
      p.part('disc',0x575e60,x,1.143,z,.64,.094,.64)
    }
  })
  const positions:number[]=[],uv:number[]=[],colors:number[]=[],faces:number[]=[]
  const r=front.slabSize/2,count=12,n=count*4
  p.seeded(398929,()=>{
    for(const [x,z,deg] of pathStones){
      const angle=deg*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
      const offset=p.rand(),pivot=p.rand()*6.28,co=Math.cos(pivot),si=Math.sin(pivot)
      const grain=(.84+.22*p.rand())*(z<810?.882:1)
      function add(u:number,v:number,h:number,shade:number){
        const a=x+c*u-s*v,b=z+s*u+c*v
        positions.push(a,grade(a,b)+h,b)
        uv.push(offset+(co*u-si*v)/14,offset+(si*u+co*v)/14)
        colors.push(grain*shade,grain*shade*.799,grain*shade*.632)
        return positions.length/3-1
      }
      const core=add(0,0,stoneRise,1)
      // The top is flat all the way to the small abraded bevel. Round
      // off its corners and let uneven chips break the lower edges.
      for(let i=0;i<n;i++){
        const side=Math.floor(i/count)*Math.PI/2,cos=Math.cos(side),sin=Math.sin(side)
        const t=i%count,u=(2*t/count-1)*r
        const wear=(t===0?.133:.021)+.091*p.rand()**3
        const v=r-wear,w=t===0?-v:u
        const a=w*cos+v*sin,b=v*cos-w*sin
        const idx=add(a*.965,b*.965,stoneRise,.905+.069*p.rand())
        add(a,b,stoneRise-.052-wear*.264,.72+.143*p.rand())
        add(a,b,-.16,.271)
        const j=i===n-1?core+1:idx+3
        faces.push(core,idx,j,idx+1,j+1,j,idx+1,j,idx,idx+2,j+2,j+1,idx+2,j+1,idx+1)
        if(i%4===0){
          const mx=x+c*a-s*b,mz=z+s*a+c*b
          p.part('leaf',i%8?0x846241:0x594025,mx,stoneRise+.092,mz,.191,.617,.19,p.rand()*6.28,1.554)
        }
      }
    }
  })
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  const material=new T.MeshLambertMaterial({map:textures.slab,vertexColors:true})
  material.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:p.grain}
    shader.uniforms.breeze=p.wind
    shader.uniforms.concrete={value:textures.concrete}
    shader.vertexShader='varying vec3 slabPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n slabPos=position;')
    shader.fragmentShader=sunlight+'uniform sampler2D concrete; varying vec3 slabPos;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',`
        vec4 flecks=texture2D(grain,slabPos.xz/6.);
        vec3 stone=texture2D(map,vMapUv).rgb;
        vec3 sand=texture2D(concrete,vMapUv*1.721).rgb;
        vec3 patina=mix(stone,sand*1.32,.372+.279*flecks.r);
        diffuseColor.rgb*=patina*shadeAt(slabPos)*(.913+.225*flecks.b);
      `)
  }
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Side walk squares'
  mesh.receiveShadow=true
  return mesh
}
