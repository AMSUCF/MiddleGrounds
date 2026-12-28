import * as T from 'three'
import type {Parts,XYZ} from './batch'

import type {Footprint} from './bed-layout'

// Both finishes have four deep waves. Roll one continuous sheet around
// the outside and back through the notch, with no internal partition.
export function raisedBed(p:Parts,shape:Footprint){
  const {bed,contour}=shape
  const {length:w,width:d,arm,height}=bed
  const pale=bed.z<1000
  const points:number[]=[],colors:number[]=[],faces:number[]=[]
  const count=contour.length
  const paint=new T.Color(pale?0xe5e3d9:0xc58867),rim=new T.Color(pale?0xc2c4c1:0xb9b2a8)
  const wave=(height-.24)/4
  const profile=Array.from({length:49},(_,i)=>{
    const y=-.08+wave*i/12,a=2*Math.PI*(y/wave-.45)
    return {y,offset:-.194+.194*Math.cos(a),color:paint,light:.931+.102*Math.cos(a)}
  })
  for(const [dy,offset,light] of [[-.23,-.06,.56],[-.14,.069,.8],[-.045,.04,.92],[0,-.117,1.01],
    [-.02,-.26,.84],[-.12,-.392,.61],[-.23,-.419,.49],[-.57,-.531,.43]])
    profile.push({y:height+dy,offset,color:rim,light})
  for(const [k,{y,offset,color,light}] of profile.entries()){
    for(const [j,{u,v,nx,nz}] of contour.entries()){
      const shade=light+.018*Math.sin(j*7.98+k*.29)
      const a0=points.length/3,a1=j===count-1?a0-count+1:a0+1
      points.push(u+nx*offset,y,v+nz*offset)
      colors.push(color.r*shade,color.g*shade,color.b*shade)
      if(k)faces.push(a0-count,a0,a1-count,a1-count,a0,a1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces);g.computeVertexNormals()
  const metal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.529,metalness:.264})
  // A thin powder coat with fine streaks below the rolled lip. Splash
  // marks collect around the first corrugation at mulch level.
  metal.onBeforeCompile=shader=>{
    shader.uniforms.coat={value:p.grain}
    shader.vertexShader='varying vec3 corrugation;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n corrugation = position;')
    shader.fragmentShader='uniform sampler2D coat; varying vec3 corrugation;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 axis=vec2(corrugation.x-.817*corrugation.z,corrugation.y);
        vec4 rain=texture2D(coat,axis*vec2(.119,.029));
        vec4 paint=texture2D(coat,axis*vec2(.257,.461));
        float dirt=1.-smoothstep(.13,1.41,axis.y-.625*(rain.g-.357));
        float flake=smoothstep(.772,.88,paint.b+.245*(paint.a-.51));
        diffuseColor.rgb*=(.871+.162*rain.g+.097*paint.b+.09*(paint.a-.5))*(1.-dirt*(.131+.612*rain.r));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.326,.229,.174),flake*.351);
      `)
  }
  const panel=new T.Mesh(g,metal)
  p.place(panel,0,0,0)
  // Each straight panel ends with a column of exposed fasteners. The
  // heads sit on the crests and face outwards, even in the inside bend.
  for(const [i,a] of contour.entries()){
    const b=contour[(i+1)%count],run=Math.hypot(a.u-b.u,a.v-b.v)
    if(run<2)continue
    const n=arm&&run>w*.62?3:Math.ceil(run/14)
    // Each long panel is overlapped at the column of bolts. Keep a
    // hairline seam down the wavy face, including the troughs.
    for(let k=1;k<n;k++){
      const s=k/n,u=a.u+s*(b.u-a.u),v=a.v+s*(b.v-a.v)
      const seam=(j:number):XYZ=>{
        const {y,offset}=profile[j]
        return [u+a.nx*(offset+.011),y,v+a.nz*(offset+.011)]
      }
      for(let j=1;j<49;j++)p.bar(pale?0x9c9386:0x75533b,seam(j-1),seam(j),.016)
    }
    for(let k=0;k<=n;k++)for(let j=0;j<4;j++){
      const s=run<6?.5:(.366+(run-.732)*k/n)/run
      if(k&&run<6)continue
      const x=a.u+s*(b.u-a.u),z=a.v+s*(b.v-a.v),y=wave*(j+.45)
      const yaw=Math.atan2(a.nx,a.nz)
      p.part('disc',0x796c5d,x,y,z,.138,.14,.138,yaw,Math.PI/2)
      p.part('disc',0xbab4a7,x+a.nx*.082,y,z+a.nz*.082,.097,.104,.097,yaw,Math.PI/2)
    }
  }
  // Fill to just below the roll. Join both arms under the surface.
  const soil=(x:number,z:number,l:number,b:number,drop=0)=>{
    const r=shape.radius
    const y=height-.51-drop
    p.part('loam',0x59423a,x,y,z,l-2*r,.34,b-.77)
    p.part('loam',0x59423a,x,y-.009,z,l-.77,.34,b-2*r)
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=x+i*(l/2-r),v=z+j*(b/2-r)
      if(drop&&j<0)continue
      p.part('soil',0x554039,u,y-.021,v,r-.385,.34,r-.385)
    }
  }
  if(arm){
    soil(0,(arm-d)/2,w,arm)
    soil((arm-w)/2,0,arm,d,.014)
  }else soil(0,0,w,d)
  const open=bed.kind==='wire'||bed.kind==='shoot'
  for(let j=0;j<w*d*(open?1.08:.62);j++){
    const u=(p.rand()-.5)*w,v=(p.rand()-.5)*d
    if(shape.distance(...shape.world(u,v))>-.89)continue
    p.part('herb',[0x78513d,0x634128,0x332822,0xb47b49,0x493426,0x624739][j%6],u,height-.35+p.rand()*.07,v,
      .217+.488*p.rand(),.31+p.rand()*.89,.13+.247*p.rand(),p.rand()*6.28,1.44+.235*p.rand(),(p.rand()-.5)*.656)
    if(j%3===1)p.ball(j%2?0x36281e:0x805841,u,height-.32,v,.142,.069,.196)
    // At the elbow, tan leaf backs, dark husks and perlite stand out
    // among the young blades. Lay the curls just proud of the finer mix.
    if(open&&j%7===0){
      const len=.239+p.rand()*.778
      p.part('leaf',[0x905939,0xc27a41,0x835235,0xb08a66,0x9d6739][j%5],u,height-.284,v,
        len*.47,len,.192,j*2.409,1.584+(p.rand()-.5)*.384,.102)
    }
    if((arm||open)&&j%2===1)p.part('petal',j%3?0xc3ad89:0xe7dfc3,u,height-.294,v,
      .044+p.rand()*.063,.064,.091,j*2.4,p.rand()*.48)
  }
}

// The photograph with the two cranes shows billowing clusters of white
// flowers, a few dry shoots hanging over the rim and tall hollow blades.
// Keep this seasonal layer away from the drip lines visible in December.
export function sprays({part,leaf,bar,rand}:Parts,kind:string){
  const drift=(r:number)=>r*(2*rand()-1)
  const olive=[0x748843,0x79963d,0x6d8038,0x94a64e]
  const patch=kind==='herb'?[[10,-4,37],[13,2,42],[6,5,25],[1,-4,26]]:
    [[-8,-5,29]]
  for(const [cx,cz,num] of patch){
    for(let j=0;j<num;j++){
      const x=cx+drift(2.719),z=cz+drift(1.93)
      const a=2.399*j,d=1.8+rand()*3.61,h=9.883+rand()*5.213
      const basal:XYZ=[x,8.314,z]
      const stalk:XYZ=[x+d*.543*Math.sin(a),8.752+(h-8.752)*.384,z+d*.543*Math.cos(a)]
      const crown:XYZ=[x+d*Math.sin(a),h,z+d*Math.cos(a)]
      bar(0x857b4d,basal,stalk,.053,true)
      bar(olive[j%4],stalk,crown,.041,true)
      for(let i=0;i<7;i++){
        const t=.137*i
        const q:XYZ=[stalk[0]+t*(crown[0]-stalk[0]),stalk[1]+t*(h-stalk[1]),stalk[2]+t*(crown[2]-stalk[2])]
        leaf(olive[(j+i)%4],...q,.291,.854+.281*rand(),i*2.4+a,1.316-.557*t,'lance')
      }
      // Rounded sprays of little florets on the ends of slender stems.
      for(let k=0;k<8;k++){
        const g=k*2.398,d=.199*Math.sqrt(k),u=crown[0]+Math.sin(g)*d,v=crown[2]+Math.cos(g)*d
        const y=h+.137+.387*(1-k/8)
        part('petal',[0xfffdf0,0xfbfbeb,0xf3ebd7,0xdedec7][k%4],u,y,v,.216,.174,.201,g,drift(.199))
        if(k%3===1)part('petal',0xbdb45e,u,y+.131,v,.073,.067,.082)
      }
    }
  }
  if(kind==='pepper')return
  for(const [x,z] of [[1,0],[7,0]]){
    for(let j=0;j<28;j++){
      const h=6.183+rand()*6.473
      part('grass',[0x49846b,0x57745b,0x628663,0x609375][j%4],x+drift(1.7),8.244,z+drift(1.602),
        .452,h,h*.38,j*2.4,drift(.193)-.188)
    }
  }
  if(kind!=='herb')return
  for(let i=0;i<34;i++){
    const x=6+drift(3.91),h=8.724+rand()*1.471
    const a:XYZ=[x,h,8.95+rand()*.464]
    bar(0x87764d,[x+drift(.587),9.094,6],a,.044,true)
    let prev=a
    for(let j=0;j<5;j++){
      const next:XYZ=[prev[0]+drift(.724),prev[1]-.466-rand()*.888,prev[2]+drift(.391)]
      const c=i%5===0?0x68843a:0xb49975
      bar(c,prev,next,.031,true)
      if(j%2)bar(c,prev,[next[0]+drift(.818),next[1]+drift(.46),next[2]+.298],.024,true)
      prev=next
    }
  }
}
