import * as T from 'three'
import {sculpt,type Sculpt} from '../birds/shape'
import {cord,finish,section,smooth,tau,type Point,type Profile} from './coat'

const {PI,sin,cos,abs}=Math
const olive=0x496043

// The garden vest has an ivory ground, olive binding and a staggered
// print. Make the repeat in cloth coordinates, so the faces and pits
// stay sharp even on the small curved bib. No camera pixels are needed.
function avocadoPrint(){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=512
  const c=canvas.getContext('2d')!
  c.fillStyle='#fffde6';c.fillRect(0,0,512,512)
  function oval(x:number,y:number,w:number,h:number,color:string){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
  }
  for(let j=-1;j<3;j++)for(let i=-1;i<3;i++){
    c.save()
    c.translate(256*i+(j%2===0?126:251),256*j+126)
    c.rotate([-.19,.36,.53,-.42][(i&1)+2*(j&1)])
    c.beginPath();c.moveTo(0,-105)
    c.bezierCurveTo(56,-105,56,-52,79,-7)
    c.bezierCurveTo(112,59,64,104,0,104)
    c.bezierCurveTo(-64,104,-112,59,-79,-7)
    c.bezierCurveTo(-56,-52,-56,-105,0,-105)
    c.closePath()
    c.fillStyle='#d7e39f';c.fill()
    c.lineWidth=9;c.strokeStyle='#395438';c.stroke()
    oval(0,19,63,68,'#eee9ae')
    oval(0,30,44,47,'#683127')
    oval(4,34,40,42,'#793b2a')
    oval(-13,14,12,9,'#c48b70')
    oval(-21,9,5,5,'#f6dcc3')
    for(const side of [-1,1]){
      oval(30*side,-40,6,7,'#29191c')
      oval(40*side,-29,7,4,'#e0a574')
    }
    c.lineCap='round';c.strokeStyle='#3e2b25';c.lineWidth=5
    c.beginPath();c.moveTo(-10,-35);c.quadraticCurveTo(0,-19,10,-35);c.stroke()
    c.restore()
    oval(256*i+(j%2===0?7:132),256*j+81,9,11,'#668368')
    oval(256*i+(j%2===0?7:132),256*j+81,5,6,'#d1e89e')
  }
  // Alternating slubs in the cream knit also soften the solid ink.
  c.fillStyle='#8a613123'
  for(let y=0;y<512;y+=4)for(let x=(y%8)/2;x<512;x+=4)c.fillRect(x,y,2,2)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.87,side:T.DoubleSide})
}

// An open strip, with its own two-dimensional fabric coordinates. The
// underside of the breast piece is visible between the forelegs.
type PanelPoint=(height:number,side:number)=>Point
function panel(body:T.Group,material:T.Material,point:PanelPoint,
  uv:(t:number,s:number)=>[number,number],rows:number,cols:number){
  const positions:number[]=[],coords:number[]=[],idx:number[]=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const t=i/rows,s=2*j/cols-1
    positions.push(...point(t,s));coords.push(...uv(t,s))
    if(i===rows||j===cols)continue
    const k=i*(cols+1)+j,l=k+cols+1
    idx.push(k,l,k+1,l,l+1,k+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const obj=new T.Mesh(g,material)
  obj.receiveShadow=true
  body.add(obj)
}

// Each row specifies chest height, depth at the centre, half width and
// the rise of the binding. The edge swings out over the shoulder at the
// top, narrows at the sternum and runs back under the belly.
const bib:Profile=[
  [1.743,-.509,.196,.015],[1.642,-1.035,.205,.025],[1.729,-1.528,.209,.053],
  [1.916,-1.869,.225,.051],[2.237,-2.051,.243,.049],[2.515,-2.128,.278,.058],
  [2.767,-2.182,.379,.088],[3.021,-2.235,.548,.121],[3.204,-2.278,.814,.169],
  [3.354,-2.318,.831,.191],[3.433,-2.347,.736,.23]
]
const roll=[0,0,.043,.064,.071,.073,.116,.205,.68,.707,.636]
function chest(t:number,s:number):Point{
  const [y,z,width,rise]=section(bib,t)
  const k=t*(roll.length-1),i=Math.min(roll.length-2,Math.floor(k))
  const fold=roll[i]+(k-i)*(roll[i+1]-roll[i])
  const angle=.24+1.16*smooth((t-.54)*3.6)
  return [width*sin(s*angle)/sin(angle),y+rise*s*s,z+s*s*fold]
}

function nameplate(parent:T.Group,stitch:Sculpt){
  // Two short white webbing tabs supporting a brushed plate over the
  // black seam label. Only her public first name appears on the plate.
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=146
  const c=canvas.getContext('2d')!
  c.fillStyle='#292623';c.fillRect(0,0,384,146)
  const band=c.createLinearGradient(0,0,384,75)
  for(const [k,col] of [[0,'#6b6761'],[.28,'#c9c9c0'],[.73,'#9d9e9c'],[1,'#cccac1']] as const)band.addColorStop(k,col)
  c.fillStyle=band;c.fillRect(0,0,384,107)
  c.fillStyle='#ffffff38'
  for(let y=1;y<106;y+=5)c.fillRect(0,y,384,1)
  c.textAlign='center';c.font='600 55px sans-serif'
  c.fillStyle='#eeebe4';c.fillText('FIGMENT',192,75)
  c.fillStyle='#44413f';c.fillText('FIGMENT',192,72)
  c.fillStyle='#cfbb83'
  for(let i=-3;i<=3;i++)c.fillRect(187+18*i,120,9,11)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const metal=new T.MeshStandardMaterial({map,roughness:.41,metalness:.26,side:T.DoubleSide})
  const at=(t:number,s:number,d:number):Point=>{
    return [.324*s,3.033+.236*t+.014*s*s,-2.239-.067*t+.034*s*s-d]
  }
  panel(parent,metal,(t,s)=>at(t,s,.071),(t,s)=>[(1-s)*.5,t],9,25)
  for(const side of [-1,1]){
    const pts:Point[]=[]
    for(let i=0;i<=14;i++){
      const a=tau*i/14
      pts.push(at(.584+.41*cos(a),side*(1.177+.206*sin(a)),.033))
    }
    cord(stitch,pts,.043,0xf9f6e7,20,9)
    cord(stitch,[at(.287,side*.963,.034),at(.56,side*1.128,.041),at(.858,side*1.052,.023)],.048,0xeae9df,8)
  }
}

function chestPanel(parent:T.Group,trim:Sculpt,cloth:T.Material,purple=false){
  const edgeColor=purple?0x733594:olive
  function fit(t:number,s:number):Point{
    const [x,y,z]=chest(t,s)
    if(!purple)return [x,y,z]
    return [x*(1.13-.082*t),y-.164*t*t*(1-s*s),z-.139*t*t*(1-.2*s*s)]
  }
  panel(parent,cloth,fit,(t,s)=>{
    const width=section(bib,t)[2]
    return [.264+s*width*(1+.43*smooth((t-.54)*3.5)),.214+3.203*t+.097*s*s]
  },53,44)
  const rim:Point[]=[]
  for(let i=0;i<=44;i++)rim.push(fit(1,(i-22)/22))
  cord(trim,rim,purple?.11:.064,edgeColor,48,13)
  for(const side of [-1,1]){
    const edge:Point[]=[]
    for(let i=0;i<=40;i++)edge.push(fit(i/40,side))
    cord(trim,edge,purple?.09:.057,edgeColor,55,12)
    // Raised seam where the neckline turns over each shoulder.
    cord(trim,[fit(1,side),[side*.686,3.756,-1.76],[side*.549,3.949,-1.791]],purple?.112:.059,edgeColor,11,11)
  }
  if(!purple)nameplate(parent,trim)
}

// The dock views show a pale avocado print, olive piping, a small round
// back patch and two rings. Fit the vest around the rib cage and leave
// openings over the front legs. Its forward edge rises onto the neck.
export function vest(body:T.Group,cloth:T.MeshStandardMaterial,purple=false){
  const fabric=sculpt(true),metal=sculpt(true),trim=purple?0x643391:olive
  const outline=(t:number,u:number,v:number,gap=0):Point=>{
    const cut=smooth((.56-v)*1.1)
    const z=-1.786+(purple?1.913:1.782)*t+(1-t)*(purple?1.163:.975)*cut
    const y=2.803+.137*(1-t)
    const h=1.119-.26*t*t+.106*(1-t)*smooth((v-.3)*1.6)
    const w=.966-.115*t*t+(purple?.057:0)
    return [u*(w+gap),y+v*(h+gap),z]
  }
  if(purple){
    // Purple dock harness. The honeycomb mesh sits between rolled
    // bindings, with the dark webbing visible through the knit.
    const knit=sculpt(true)
    knit.surface(43,93,outline,(t,_u,v)=>t<.061||t>.937||v<-.68?0x6c3391:0x8140a5)
    const weave=cloth.clone()
    weave.onBeforeCompile=program=>{
      program.vertexShader='varying vec3 stitch;\n'+program.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nstitch=position-vec3(0.,2.83,0.);')
      program.fragmentShader='varying vec3 stitch;\n'+program.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float angle=atan(stitch.x,stitch.y);
        vec2 coord=vec2(angle*12.096,stitch.z*12.4);
        float tiny=1.-smoothstep(.157,.86,fwidth(coord.y));
        coord.x+=.5*mod(floor(coord.y),2.);
        vec2 local=fract(coord)-.5;
        float gap=1.-smoothstep(.164,.431,length(local));
        diffuseColor.rgb*=.793+tiny*(.377-.872*gap+.067*sin(57.*local.x));
      `)
    }
    finish(body,knit,weave)
    const bibKnit=new T.MeshStandardMaterial({color:0x8140a5,roughness:.92,side:T.DoubleSide})
    bibKnit.onBeforeCompile=(shader,renderer)=>{
      weave.onBeforeCompile(shader,renderer)
      shader.fragmentShader=shader.fragmentShader.replace('angle*12.096,stitch.z*12.4','stitch.x*11.2,stitch.y*11.2')
    }
    chestPanel(body,fabric,bibKnit,true)
    for(const side of [-1,1]){
      cord(fabric,[[side*.632,3.513,-1.409],[side*.742,3.686,-1.094],[side*.649,3.676,-.238],
        [side*.394,3.684,-.044]],.091,trim,32)
      cord(fabric,[[side*.917,2.556,-.584],[side*.732,2.166,-.627],[side*.263,1.936,-.571]],.107,trim,19)
    }
  }else{
    const print=avocadoPrint()
    panel(body,print,(t,s)=>outline(t,sin(s*PI),cos(s*PI)),
      (t,s)=>[s*PI*.95,.269+t*1.694],38,87)
    chestPanel(body,fabric,print)
  }
  for(const t of [0,.994]){
    const ring:Point[]=[]
    for(let i=0;i<=45;i++){
      const a=i*tau/45
      ring.push(outline(t,cos(a),sin(a),.021))
    }
    cord(fabric,ring,.055,trim,82)
  }
  for(const side of [-1,1]){
    cord(fabric,[[side*.141,4.13,-1.766],[side*.149,4.09,-1.479],[side*.145,3.981,-.95],
      [side*.143,3.858,-.48],[side*.144,3.687,-.02]],.056,trim)
    const ring:Point[]=[]
    for(let i=0;i<=23;i++){
      const a=i*tau/23
      ring.push([side*.083+.115*cos(a),4.083+.159*sin(a),-1.337+.199*cos(a)])
    }
    cord(metal,ring,.034,side===1?0x5ba4a8:0xa8a292,30)
  }
  if(purple){
    cord(fabric,[[0,4.044,-1.356],[0,4.021,-1.077],[0,3.752,-.005]],.141,trim)
    for(let i=0;i<4;i++)fabric.oval([(i%2-.5)*.282,3.98-.141*Math.floor(i/2),-.928+.387*Math.floor(i/2)],
      [.068,.059,.074],0x442054)
  }else{
    fabric.oval([0,3.974,-.889],[.416,.068,.425],trim,0,17)
    fabric.oval([0,4.028,-.892],[.34,.046,.352],0xccdbcc,0,17)
    fabric.oval([0,4.061,-.908],[.288,.04,.296],0x263445,0,17)
    fabric.oval([0,4.103,-.847],[.091,.012,.076],0xe4efdd)
    for(let i=0;i<3;i++)fabric.oval([(i-1)*.089,4.101,-.985+.022*abs(i-1)],[.035,.009,.036],0xf4eadc)
  }
  finish(body,fabric,cloth)
  finish(body,metal,new T.MeshStandardMaterial({vertexColors:true,metalness:.39,roughness:.22}))
}
