import * as T from 'three'
import type {Parts,XYZ} from './batch'

// Front walk 3:03–3:39. A single corrugated sheet wraps all four ends,
// with a narrow silver safety strip over the dark rolled upper edge.
export function raisedBed(p:Parts,x:number,z:number,w:number,d:number,pale=false){
  const points:number[]=[],colors:number[]=[],faces:number[]=[]
  const corner=4.75,m=w/2-corner,n=d/2-corner
  const row=12,count=row*4
  const paint=new T.Color(pale?0xe5e3d9:0xc58867),rim=new T.Color(pale?0xa49d8b:0xb9b2a8)
  const profile=Array.from({length:66},(_,i)=>{
    const y=-.07+i*.128,a=2*Math.PI*(y-.738)/1.557
    return {y,r:corner-.237+.237*Math.cos(pale?a*.621:a),color:paint,light:.931+.102*Math.cos(pale?a*.621:a)}
  })
  for(const [y,inset,c] of [[8.314,.437,.47],[8.478,.312,.63],[8.585,.137,.89],[8.621,.043,1.07],
    [8.598,-.172,.89],[8.493,-.323,.693],[8.312,-.512,.542],[8.013,-.69,.434]])
    profile.push({y,r:corner-.183+inset,color:rim,light:c})
  for(const [k,{y,r,color,light}] of profile.entries()){
    for(let j=0;j<4;j++)for(let i=0;i<row;i++){
      const a=(j+i/(row-1))*Math.PI/2,shade=light+.018*Math.sin(j*87+i*7.98+k*.29)
      const u=j===0||j===3?m:-m,v=j<2?n:-n
      const a0=points.length/3,a1=i===row-1&&j===3?a0-count+1:a0+1
      points.push(u+Math.cos(a)*r,y,v+Math.sin(a)*r)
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
  if(pale)panel.scale.y=.644
  p.place(panel,x,0,z)
  // Two vertical lines of screws plus fasteners at the seams in long runs.
  for(const sign of [-1,1])for(let i=0;i<(pale?3:5);i++){
    const y=(pale?.475:.738)+1.557*i
    for(const u of (w>24?[-m,.125*m,m]:[0])){
      const at:XYZ=[x+u,y,z+sign*d/2]
      p.part('disc',0x685047,...at,.173,.133,.173,0,Math.PI/2)
      p.part('disc',0xa79f93,x+u,y,z+sign*(d/2+.073),.126,.117,.126,0,Math.PI/2)
    }
    for(const v of (d>24?[-n,.125*n,n]:[0])){
      p.part('disc',0x786454,x+sign*w/2,y,z+v,.159,.153,.159,0,0,Math.PI/2)
      p.part('disc',0xbab4a7,x+sign*(w/2+.086),y,z+v,.107,.115,.107,0,0,Math.PI/2)
    }
  }
}

// The photograph with the two cranes shows billowing clusters of white
// flowers, a few dry shoots hanging over the rim and tall hollow blades.
// Keep this seasonal layer away from the drip lines visible in December.
export function sprays({part,leaf,bar,rand,frame}:Parts){
  frame('metal',331.7,12.36,1078.3,48.4,-.303,.286,.212,.996,1.306)
  const drift=(r:number)=>r*(2*rand()-1)
  const olive=[0x748843,0x79963d,0x6d8038,0x94a64e]
  for(const [cx,cz,num] of [[326,1083,37],[327,1090,42],[316,1093,25],[311,1081,26],
    [376,1107,45],[372,1099,31],[379,1085,43],[321,1117,29]]){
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
  for(const [x,z] of [[372,1087],[378,1097],[314,1088],[320,1088]]){
    for(let j=0;j<28;j++){
      const h=6.183+rand()*6.473
      part('grass',[0x49846b,0x57745b,0x628663,0x609375][j%4],x+drift(1.7),8.244,z+drift(1.602),
        .452,h,h*.38,j*2.4,drift(.193)-.188)
    }
  }
  for(let i=0;i<34;i++){
    const x=317+drift(3.91),h=8.724+rand()*1.471
    const a:XYZ=[x,h,1096.65+rand()*.614]
    bar(0x87764d,[x+drift(.587),9.094,1094],a,.044,true)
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
