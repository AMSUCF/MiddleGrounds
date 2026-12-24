import * as T from 'three'
import {photo} from '../model'

// Chord endpoints traced inside individual wings in the published, square
// yard portraits, on a 512-unit grid. Each row runs from the hinge towards
// the outer margin. Keep antennae, bodies, flowers and overlapping leaves
// out of the sample. An unphotographed face keeps its drawn scales.
type Chord=[number,number,number,number]
type Face={id:string,fore?:Chord[],hind?:Chord[]}
const panels:Record<string,[Face,Face?]>={
  monarch:[{
    id:'monarch-top',
    fore:[[143,257,153,273],[155,216,191,262],[175,178,224,254],[206,144,257,241],
      [235,124,290,230],[259,116,318,217],[282,133,297,183]],
    hind:[[172,286,172,301],[209,269,209,302],[245,254,245,303],[282,241,282,311],
      [317,230,317,317],[354,248,354,321],[389,274,389,314]]
  },{
    id:'monarch',
    fore:[[237,282,244,284],[237,226,267,239],[243,175,289,211],[256,132,314,191],
      [273,88,343,168],[295,62,371,155],[321,48,362,116],[341,51,352,76]],
    hind:[[249,279,252,294],[269,241,286,312],[295,204,330,318],[326,183,375,319],
      [360,170,412,317],[396,179,449,314],[430,201,466,292],[455,218,475,268]]
  }],
  peacock:[{
    id:'peacock',
    fore:[[275,179,275,186],[301,164,306,207],[330,165,330,235],[359,172,359,239],
      [391,180,391,231],[421,189,421,224],[441,201,441,215]],
    hind:[[270,196,265,282],[286,207,278,278],[296,217,292,280],[309,224,305,279],
      [320,232,320,279],[332,239,330,270],[345,244,344,259]]
  }],
  gulf:[{
    id:'gulf',
    fore:[[245,226,244,236],[272,207,268,244],[305,192,297,249],[338,183,329,252],
      [375,174,369,252],[405,170,400,214],[432,174,430,195]],
    hind:[[239,251,239,266],[263,253,272,286],[284,254,288,336],[309,257,310,331],
      [331,260,330,319],[353,261,351,303],[372,264,364,282]]
  },{
    id:'gulf-silver',
    fore:[[214,153,225,171],[182,172,205,197],[145,201,177,231],[116,238,151,268],
      [87,281,146,313],[68,314,109,334],[64,337,83,340]],
    hind:[[226,181,238,188],[202,202,252,216],[182,231,255,243],[166,258,260,262],
      [157,288,259,292],[153,311,253,315]]
  }],
  spicebush:[{
    id:'spicebush',
    // Turn each chord toward the scallops. The row of cream spots
    // stays inset from the black trailing edge on the curved forewing.
    fore:[[323,192,312,215],[316,179,301,221],[308,168,291,222],[301,159,281,223],
      [292,149,268,225],[281,142,253,226],[268,134,237,225],[257,126,218,225],
      [245,119,206,216],[236,114,196,201],[226,108,186,182],[213,103,181,162],
      [202,99,172,145],[190,96,165,130],[178,96,158,118],[162,97,160,105]],
    hind:[[309,235,286,312],[292,234,264,332],[269,232,247,353],[248,231,226,361],
      [224,233,213,344],[210,244,202,301]]
  },{
    id:'spicebush-side',
    fore:[[365,253,359,270],[352,213,335,254],[330,182,308,242],[301,157,278,247],
      [271,135,251,266],[245,125,232,247],[232,135,228,195]],
    hind:[[347,283,349,299],[319,259,322,322],[292,255,294,340],[270,269,268,378],
      [248,302,244,399],[233,331,228,389]]
  }],
  tiger:[{id:'tiger-side'},{
    id:'tiger-side',
    fore:[[242,277,250,311],[229,242,216,280],[215,211,187,264],[202,184,162,252],
      [183,150,155,208],[164,119,151,162],[151,104,147,122]],
    hind:[[244,309,249,346],[225,286,228,376],[196,267,209,375],[175,266,180,393],
      [156,276,161,394],[148,302,142,364]]
  }],
  zebra:[{
    id:'zebra-open',
    fore:[[248,259,251,277],[222,235,221,273],[191,210,192,273],[165,189,165,270],
      [137,172,135,249],[113,164,107,220],[98,170,98,199]],
    hind:[[252,286,243,356],[238,282,233,354],[225,279,219,348],[212,278,204,334],
      [192,278,189,321],[170,277,175,302]]
  },{
    id:'zebra',
    fore:[[183,286,213,313],[197,253,235,286],[214,212,258,261],[231,182,283,227],
      [256,155,309,194],[282,128,303,168],[294,123,297,136]]
  }]
}

// Fit each cross section to the outline of the curved membrane. Sample
// neither the background nor the adjoining panel. Leave thin tails,
// scallops and the extreme outer fringe to the existing edge pattern.
function register(g:T.BufferGeometry,attribute:string,chords:Chord[],outline:Path2D,tails:boolean){
  const context=document.createElement('canvas').getContext('2d')!
  context.canvas.width=context.canvas.height=512
  context.fill(outline)
  const pixels=context.getImageData(0,0,512,512).data
  const top=new Int16Array(512).fill(512),bottom=new Int16Array(512)
  let first=511,last=0
  for(let y=0;y<(tails?373:512);y++)for(let x=0;x<512;x++){
    if(pixels[(y*512+x)*4+3]<114)continue
    first=Math.min(first,x);last=Math.max(last,x)
    top[x]=Math.min(top[x],y);bottom[x]=Math.max(bottom[x],y)
  }
  const weights=[]
  const uv=g.attributes.uv,clamp=(v:number)=>T.MathUtils.clamp(v,0,1)
  for(let i=0;i<uv.count;i++){
    const x=Math.min(last,Math.max(first,Math.round(512*uv.getX(i)))),y=(1-uv.getY(i))*512
    const t=(x-first)/(last-first),step=t*(chords.length-1),j=Math.min(chords.length-2,Math.floor(step))
    const [a,b,c,d]=chords[j].map((n,k)=>T.MathUtils.lerp(n,chords[j+1][k],step-j))
    const h=Math.max(1,bottom[x]-top[x]),v=clamp((y-top[x])/h)
    const border=Math.min(y-top[x],bottom[x]-y,x-first,last-x)
    weights.push((a+(c-a)*v)/512,1-(b+(d-b)*v)/512,T.MathUtils.smoothstep(border,-4,14))
  }
  g.setAttribute(attribute,new T.Float32BufferAttribute(weights,3))
}

export function wingSamples(code:string){
  const samples=new Map<string,T.Texture>()
  return (mat:T.MeshStandardMaterial,g:T.BufferGeometry,edge:Path2D,back:boolean,under:boolean)=>{
    const panel=panels[code]?.[+under]
    const map=panel?.[back?'hind':'fore']
    if(!panel||!map)return
    let sample=samples.get(panel.id)
    if(!sample){
      sample=new T.TextureLoader().load(photo('yard-'+panel.id))
      sample.colorSpace=T.SRGBColorSpace
      sample.anisotropy=4
      samples.set(panel.id,sample)
      const field=sample
      mat.addEventListener('dispose',()=>field.dispose())
    }
    const attribute=under?'lowerWing':'upperWing'
    register(g,attribute,map,edge,back&&(code==='tiger'||code==='spicebush'))
    mat.customProgramCacheKey=()=>attribute
    mat.onBeforeCompile=shader=>{
      shader.uniforms.panel={value:sample}
      shader.vertexShader='attribute vec3 '+attribute+';varying vec3 wingCell;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nwingCell='+attribute+';')
      shader.fragmentShader='uniform sampler2D panel;varying vec3 wingCell;\n'+shader.fragmentShader.replace(
        '#include <map_fragment>',`
          #include <map_fragment>
          vec3 scaleColor=texture2D(panel,wingCell.xy).rgb;
          // Keep a little local pigment under the sampled scales. This
          // also preserves the dark border and veins near the hinge.
          diffuseColor.rgb=mix(diffuseColor.rgb,scaleColor*1.092,textureSize(panel,0).x>1?.916*wingCell.z:0.);
        `)
    }
  }
}
