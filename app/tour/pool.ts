import * as T from 'three'
import type {Parts,XYZ} from './batch'

// One dark aluminum perimeter seen from three different paths. The rear
// doors face the cable deck and the narrow side door faces the habitat beds.
export function enclosure(p:Parts){
  const {part,bar,box,beam,place,rand}=p
  const frame=0x302f30,sill=0x71787d
  const edges=[[479,549],[480,509],[519,495],[524,452],[581,390],[754,396],[754,546]]
  const glass:number[]=[],uv:number[]=[],faces:number[]=[]
  const vertex=([x,y,z]:XYZ,u:number,v:number)=>{
    uv.push(u,v)
    return glass.push(x,y,z)/3-1
  }
  const panel=(a:XYZ,b:XYZ,c:XYZ,d:XYZ)=>{
    const w=Math.hypot(a[0]-b[0],a[2]-b[2]),h=Math.hypot(a[0]-d[0],a[1]-d[1],a[2]-d[2])
    const i=vertex(a,0,0)
    vertex(b,w,0);vertex(c,w,h);vertex(d,0,h)
    faces.push(i,i+1,i+2,i,i+2,i+3)
  }
  // The highest point sits below the white gable seen from the dock.
  const eaves=40,ridge=49.6
  const top=(x:number,z:number):XYZ=>[x*.72+625*.28,ridge,z*.755+545*.245]
  for(let i=1;i<edges.length;i++){
    const [x,z]=edges[i-1],[a,b]=edges[i],length=Math.hypot(a-x,b-z)
    const point=(t:number,y:number):XYZ=>[x+t*(a-x),y,z+t*(b-z)]
    const n=Math.ceil(length/31)
    const divisions=i===1?[0,.2,.647,1]:i===5?[0,.171,.355,.464,.56,.691,.846,1]:
      Array.from({length:n+1},(_,j)=>j/n)
    panel(point(0,0),point(1,0),point(1,eaves),point(0,eaves))
    panel(point(0,eaves),point(1,eaves),top(a,b),top(x,z))
    for(const y of [.57,eaves-.32])beam(frame,point(0,y),point(1,y),1.06,1.06)
    beam(frame,top(x,z),top(a,b),1.3,1.72)
    for(let j=0;j<divisions.length;j++){
      const t=divisions[j],f=divisions[j+1],u=point(t,eaves),v=top(u[0],u[2])
      box(frame,...point(t,eaves/2),1.01,eaves,1.07)
      beam(frame,u,v,1.02,1.46)
      if(j%2===1)beam(frame,point(t,34),[u[0]*.65+v[0]*.35,43.36,u[2]*.65+v[2]*.35],.52,.62)
      if(j===divisions.length-1)continue
      const door=i===1&&j===1||i===5&&(j===2||j===3)
      beam(frame,point(t,door?11.9:15.3),point(f,door?11.9:15.3),.73,1.04)
      if(door){
        for(const y of [1.64,32.5,33.7])beam(sill,point(t,y),point(f,y),1.243,.942)
        for(const k of [t+.941/length,f-.941/length])box(sill,...point(k,17),1.13,31,1.652)
        const k=i===1||j===2?f-1.023/length:t+1.023/length
        const [cx,,cz]=point(k,19)
        const dx=(b-z)/length,dz=(x-a)/length
        const handle=(d:number,y:number):XYZ=>[cx+dx*d,y,cz+dz*d]
        bar(frame,handle(.53,19),handle(1.38,18.9),.412)
        bar(frame,handle(1.38,18.9),handle(1.49,16.64),.297)
        for(const y of [5,24,30])part('pole',0x1d1c1f,...point(t,y),.694,1.38,.694)
      }
    }
  }
  // The last screen bay steps back behind the house corner. Close the
  // return above the tiled recess visible from the potting bench.
  p.seeded(729546,()=>{
    const end:XYZ=[729,eaves,546],corner:XYZ=[729,eaves,581]
    panel([754,0,546],[729,0,546],end,[754,eaves,546])
    panel([729,0,546],[729,0,581],corner,end)
    for(const y of [.6,14.95,39.63]){
      beam(frame,[754,y,546],[729,y,546],1.19,1.12)
      beam(frame,[729,y,546],[729,y,581],1.19,1.12)
    }
    for(const z of [546,565,581])box(frame,729,eaves/2,z,1.17,eaves,1.17)
    beam(frame,end,top(754,546),1.18,1.07)
    panel([754,eaves,546],end,top(729,546),top(754,546))
    panel(end,corner,top(729,581),top(729,546))
  })
  // The paired rear doors have a reflective outside stile and double
  // head rail. Keep these proud of the screen so the weave stays behind.
  p.seeded(132858,()=>{
    const door=(x:number,y:number):XYZ=>[x,y,389.045+(x-581)*6/173]
    for(const y of [1.217,12.012,29.68,32.84])beam(0x747d85,door(642.41,y),door(677.88,y),.61,.782)
    for(const x of [642.41,660.914,662.06,677.88]){
      box(0x596168,...door(x,16.823),.63,33.14,.75,-.035)
      box(0x96999a,...door(x-.285,16.823),.088,33.14,.786,-.035)
    }
  })
  // Close the center of the roof. All panels share one fine screen instead
  // of drawing every wire as a thick bar. The weave averages out at distance.
  const mid:XYZ=[631,ridge,499]
  for(let i=0;i<edges.length;i++){
    const [x,z]=edges[i],[a,b]=edges[(i+1)%edges.length]
    for(const pos of [mid,top(x,z),top(a,b)])faces.push(vertex(pos,pos[0],pos[2]))
  }
  for(let i=0;i<7;i++){
    const x=542+i*29
    const z=425.08+Math.max(0,595-x)*1.07
    beam(frame,[x,ridge,z],[x,ridge,546],1.25,1.65)
    if(i%2===0)beam(sill,[x,ridge-7,z+16],[x,ridge-1,z+53],.49,.56)
  }
  for(const z of [459,492,525])beam(frame,[z===459?563:544,ridge,z],[718,ridge,z],.96,.89)
  const net=new T.BufferGeometry()
  net.setAttribute('position',new T.Float32BufferAttribute(glass,3))
  net.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  net.setIndex(faces);net.computeVertexNormals()
  const screen=new T.MeshBasicMaterial({color:0x1f2834,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,
    forceSinglePass:true})
  screen.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 cloth; varying vec3 point;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n cloth=uv; point=position;')
    shader.fragmentShader='uniform sampler2D grain; varying vec2 cloth; varying vec3 point;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      // Filter the weave to a neutral mesh at distance. At grazing
      // angles the multiple strands obscure more of the patio.
      vec2 f=cloth*5.876;
      vec2 d=abs(fract(f)-.5),aa=fwidth(f)*.5;
      vec2 mesh=1.-smoothstep(.021-aa,.064+aa,d);
      float near=1.-smoothstep(.137,.45,max(aa.x,aa.y));
      float wire=max(mesh.x,mesh.y);
      float shade=texture2D(grain,cloth/34.).g;
      float roof=smoothstep(39.,41.,point.y);
      vec3 eye=normalize(cameraPosition-point);
      vec3 sheet=normalize(cross(dFdx(point),dFdy(point)));
      float oblique=1.-abs(dot(sheet,eye));
      float stretch=near*(.416*wire-.079);
      float speck=texture2D(grain,cloth*vec2(.177,.173)).a;
      float roofStripe=.614+.923*fract(cloth.y/42.);
      outgoingLight*=.671+shade*.849+.39*oblique+.314*roof*roofStripe+.288*(speck-.5);
      // From the shaded pool deck the bright tree canopy is visible
      // through the screen. The exterior faces a much darker interior.
      float outside=clamp(.635+.148*shade+.112*roof+.147*oblique+stretch,.15,.956);
      float inside=clamp(.118+.106*shade+.21*oblique+1.68*stretch,.08,.896);
      float interior=smoothstep(395.,402.,cameraPosition.z)*(1.-smoothstep(545.,551.,cameraPosition.z))
        *smoothstep(579.,591.,cameraPosition.x)*(1.-smoothstep(748.,755.,cameraPosition.x));
      diffuseColor.a=mix(outside,inside,interior);
      #include <opaque_fragment>
    `)
    shader.uniforms.grain={value:p.grain}
  }
  const mesh=new T.Mesh(net,screen)
  place(mesh,0,0,0);mesh.castShadow=false
  // Swooping strings across the upper door rail with spaced bulb sockets.
  for(let i=0;i<6;i++){
    const at=(t:number):XYZ=>[581+(i+t)*28.84,38.62-2.49*Math.sin(Math.PI*t),388.9+i+t]
    for(let j=0;j<8;j++){
      bar(frame,at(j/8),at((j+1)/8),.086)
      if(j%2){
        const [x,y,z]=at(j/8)
        part('pole',frame,x,y-.426,z,.259,.878,.259)
        part('bud',0xe9e2c7,x,y-1.23,z,.483,.605,.483)
      }
    }
  }
  poolPatio(p)
  // Rear gable and triangular white-framed vent above the screen.
  for(let j=0;j<23;j++){
    const w=66-j*2.84
    box(0x7892a2,637,50+j*1.527,548,w,1.546,6.7)
    if(j>10)box(frame,637,50+j*1.527,544.49,w*.629,1.557,.44)
  }
  for(const sign of [-1,1]){
    part('shingle',0x514644,637+17.4*sign,67.261,575,50.927,1.44,66,0,0,-sign*.805)
    beam(0xe0dccd,[637+35*sign,49,541],[637,85.681,541],1.92,2.253)
    beam(0xe7e0d3,[637+16.22*sign,66.423,543],[637,82.935,543],1.55,1.78)
  }
  box(0xf2ebd8,637,74.511,543,1.435,16.626,1.76)
  // The narrow table immediately inside the side screen door.
  box(frame,490,12,520,9,.67,21)
  for(const x of [486,494])for(const z of [511,529])box(frame,x,6,z,.49,12,.49)
  for(const z of [514,520,526]){
    part('pot',0x85583b,490,14.7,z,2.59,4.84,2.59)
    part('disc',0x362620,490,16.86,z,2.29,.22,2.29)
    for(let k=0;k<17;k++)part('grass',k%2?0x406933:0x718441,490,16.82,z,.97,5+rand()*6,4+rand()*4,2.4*k,.135)
  }
}

function poolPatio(p:Parts){
  const {box,bar,beam,part,place}=p
  // Slab, coping, waterline tile and a raised round spa at the far end.
  const rim=new T.Shape()
  rim.moveTo(551,-485)
  rim.quadraticCurveTo(552,-457,583,-453)
  rim.lineTo(663,-456);rim.quadraticCurveTo(697,-458,700,-495)
  rim.quadraticCurveTo(696,-526,675,-527);rim.lineTo(593,-527)
  rim.quadraticCurveTo(582,-525,579,-514)
  rim.quadraticCurveTo(567,-516,563,-506)
  rim.quadraticCurveTo(551,-503,551,-485)
  const deck=new T.Shape([[477,549],[480,509],[519,495],[524,452],[581,390],[754,396],[754,546],[729,546],[729,581],[655,551]]
    .map(([x,z])=>new T.Vector2(x,-z)))
  deck.holes.push(rim)
  const slab=new T.Mesh(new T.ExtrudeGeometry(deck,{bevelEnabled:false,depth:1.92}),
    new T.MeshLambertMaterial({color:0xd3d0c4}))
  slab.rotation.x=-Math.PI/2
  slab.material.onBeforeCompile=shader=>{
    shader.uniforms.granules={value:p.surfaces.brickFace}
    shader.vertexShader='varying vec2 spot;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n spot=position.xy;')
    shader.fragmentShader='uniform sampler2D granules;varying vec2 spot;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      vec2 joints=abs(fract(spot/37.)-.5);
      float gap=smoothstep(.496,.5,max(joints.x,joints.y));
      diffuseColor.rgb*=.368+.313*texture2D(granules,spot/14.).rgb-.19*gap;
    `)
  }
  place(slab,0,-1.54,0)
  const water=new T.Mesh(new T.ShapeGeometry(rim),new T.MeshBasicMaterial({color:0x6ba6bb}))
  water.rotation.x=-Math.PI/2
  water.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 pool;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n pool=position.xy;')
    shader.fragmentShader='varying vec2 pool; uniform sampler2D grain; uniform float clock;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 ripple=texture2D(grain,pool*vec2(.074,.038)+vec2(.011*clock,.007*clock)).gb-.5;
      vec3 view=normalize(vec3(pool.x,0.,-pool.y)-cameraPosition);
      vec2 lines=abs(fract((pool-58.*view.xz/max(.14,abs(view.y))+ripple*12.)/31.)-.5);
      float roof=mix(.74,1.03,smoothstep(.01,.083,min(lines.x,lines.y)));
      outgoingLight=(.89+1.37*ripple.y)*roof*mix(outgoingLight,vec3(.38,.616,.73),pow(1.-abs(view.y),4.));
      #include <opaque_fragment>
    `)
    shader.uniforms.grain={value:p.grain}
    shader.uniforms.clock=p.wind
  }
  place(water,0,.046,0);water.castShadow=false
  const line=rim.getSpacedPoints(114)
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i]
    beam(0xe7e2d9,[a.x,.421,-a.y],[b.x,.421,-b.y],2.72,.42)
    beam(i%3?0x699ab5:0x94b7c8,[a.x,.151,-a.y],[b.x,.151,-b.y],2.41,.229)
  }
  part('disc',0x638698,686,1.83,488,18,3.67,18)
  part('disc',0x7cbbca,686,3.63,488,17,.26,17)
  for(let i=0;i<46;i++){
    const a=i*2*Math.PI/46
    const x=686+Math.sin(a)*17.9,z=488+Math.cos(a)*17.9
    box(0xe1ddd0,x,3.96,z,2.56,.721,3.01,a)
    for(let j=0;j<3;j++)box([0x497891,0x5785a7,0x78a6b8,0x285c81][(i*7+j)%4],
      x,.68+j*1.19,z,2.367,1.117,.653,a)
  }
  for(const [cx,cz,high] of [[616,424,15],[663,421,12],[717,433,12]]){
    const iron=0x3d362f
    part('disc',0x766251,cx,high,cz,9,.781,9)
    for(let j=0;j<4;j++){
      const a=j*Math.PI*.5+.391,ux=Math.sin(a),uz=Math.cos(a),x=cx+13*ux,z=cz+13*uz
      bar(iron,[cx+ux*5,.4,cz+uz*5],[cx+ux*4,high,cz+uz*4],.267)
      box(0xad8862,x,high-5,z,7,.81,6.9,a)
      box(0x996f51,x+3.6*ux,high-.34,z+3.6*uz,6.84,9.5,.42,a,.088)
      for(const s of [-1,1])for(const t of [-1,1]){
        const dx=x+s*ux*2.97+t*uz*3.31,dz=z+s*uz*2.97-t*ux*3.31
        bar(iron,[dx+.67*s*ux,.4,dz+.67*s*uz],[dx,high+(s>0?4.33:-4.7),dz],.258)
      }
    }
  }
}
