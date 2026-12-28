import * as T from 'three'
import {front} from '../model'
import {sculpt} from '../birds/shape'
import type {Parts, XYZ} from './batch'

// A strip of yellow vinyl bends back on itself round the twig. Keep the
// reverse unprinted. Lettering is redrawn from the 17:08 garden-loop label.
function plantLabel(){
  const page=document.createElement('canvas')
  page.width=1024;page.height=192
  const ctx=page.getContext('2d')!
  ctx.fillStyle='#f7c54f';ctx.fillRect(0,0,page.width,page.height)
  ctx.fillStyle='#34251a';ctx.font='bold 43px Arial'
  ctx.fillText('Grumichama / Brazilian Black Cherry',26,62,799)
  ctx.font='italic 34px Georgia';ctx.fillText('Eugenia brasiliensis',26,114)
  ctx.lineWidth=6
  ctx.strokeStyle=ctx.fillStyle
  ctx.beginPath()
  ctx.moveTo(848,84);ctx.quadraticCurveTo(847,47,876,26)
  ctx.quadraticCurveTo(879,72,912,96)
  ctx.stroke()
  for(const [x,y,r] of [[850,105,31],[911,112,24],[883,141,19]]){
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
    ctx.beginPath();ctx.arc(x-8,y-6,r*.79,3.31,4.584);ctx.strokeStyle='#e7bd61';ctx.stroke()
  }
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const shape=new T.BufferGeometry(),p=[],uv=[],indices=[]
  const path=(i:number)=>{
    const t=i/28
    if(i<=28)return [-4.29+4.31*t,.603*(1-t),.293+.181*Math.sin(Math.PI*t)]
    const a=Math.PI*(i-28)/18
    return [.02+Math.sin(a)*.311,0,.293*Math.cos(a)]
  }
  for(let i=0;i<=46;i++){
    const [x,y,z]=path(i),j=2*i
    const a=i/28
    for(const s of [-1,1]){
      p.push(x,y+s*.373,z-s*.112*Math.cos(a*Math.PI))
      uv.push(Math.min(a,.981),s<0?0:1)
    }
    if(i)indices.push(j-2,j,j+1,j+1,j-1,j-2)
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setIndex(indices);shape.computeVertexNormals()
  shape.addGroup(0,indices.length,0);shape.addGroup(0,indices.length,1)
  return new T.Mesh(shape,[new T.MeshStandardMaterial({map,roughness:.6}),
    new T.MeshStandardMaterial({side:T.BackSide,color:0xe2ab31})])
}

function grumichama({frame,part,bar,beam,leaf,limb,rand,seeded,place}:Parts){
  const x=814,z=782
  // The dark support is just behind a mottled, paler fork. Teal tape
  // passes behind both and knots on the viewer's right.
  beam(0x724938,[x-1.9,0,z-.38],[x+.74,17.18,z-.38],.373,.451)
  const trunk=(h:number):XYZ=>[x-.97+(h-7)*.197+.113*Math.sin(h*1.14),h,z]
  for(let k=0;k<19;k++){
    const a=trunk(k),b=trunk(k+1)
    limb(k<8?0x62452f:0x80664e,a,b,.356-k*.0091)
  }
  seeded(814782,()=>{
    const tie=trunk(10.821)
    const fork:XYZ=[tie[0]+2.47,13.231,tie[2]+.64]
    limb(0x66533e,[tie[0]-1.418,9.994,tie[2]+.14],tie,.214)
    limb(0x63523b,tie,fork,.179)
    // Loose gray strands curl round the twig just above the label.
    const base=trunk(13.15)
    for(let j=0;j<16;j++){
      const a=2.399*j,dx=Math.sin(a),dz=Math.cos(a)
      const reach=.223+rand()*.962,length=.628+rand()*.593
      let last=base
      for(let i=1;i<=14;i++){
        const t=i/14
        const k=reach*Math.sin(t*2.09)+.049*Math.sin(13*t)
        const at:XYZ=[base[0]+dx*k+.092*Math.sin(6.8*t+a),base[1]+length*t*(1.691-1.534*t)+.19*Math.cos(j)*t,
          base[2]+dz*k+.162+.158*Math.cos(j*2+t*6.342)]
        bar(j%2?0xd1c6aa:0xb0a181,last,at,.021-.013*t,true)
        last=at
      }
    }
  })
  for(const h of [5.1,10.8]){
    const [a,b,c]=trunk(h)
    for(let i=0;i<14;i++){
      const p=(j:number):XYZ=>[a+.432*Math.sin(j*Math.PI/7),b+.079*Math.cos(j*Math.PI/7),c-.186+.61*Math.cos(j*Math.PI/7)]
      beam(0x0a9797,p(i),p(i+1),.082,.218)
    }
    part('bud',0x118683,a+.408,b,c+.117,.182,.143,.126)
    beam(0x09aeab,[a+.408,b,c+.117],[a+1.35,b-.775,c+.6],.264,.05)
    beam(0x0d7f75,[a+.408,b,c+.117],[a+.926,b+.429,c+.34],.19,.055)
  }
  const hues=[0x477121,0x66822e,0x618527,0x345815,0x87a429]
  for(let j=0;j<16;j++){
    const h=3.21+j*.919,dir=h>6.1&&h<13.9?1.73+(2.4*j)%2.92:j*2.4,[u,y,v]=trunk(h)
    const r=3.25+1.87*rand()
    const node=(t:number):XYZ=>[u+Math.sin(dir)*r*t,y+t*(1.62+2.31*t),v+Math.cos(dir)*r*t]
    for(let i=1;i<=7;i++){
      const p=node(i/7)
      bar(i<4?0x775c39:0x63432a,node((i-1)/7),p,.164-i*.012,true)
      if(i<2||p[2]>780.7&&p[1]>9.8&&p[1]<13.02&&p[0]<815)continue
      for(const s of [-1,1]){
        const a=dir+s*(1.274+.21*Math.cos(i*3.11)),len=2.33+1.145*rand()
        leaf(hues[(j+i)%5],...p,len*.48,len,a,1.933-i*.184,'wax')
      }
    }
  }
  const [u,y,v]=trunk(11.836)
  place(plantLabel(),u,y,v)
  frame('cherry',u-1.884,y+.012,v,5.187,-.066,.228,.524,.987)
}

function beans({bar,leaf,part,rand,frame,place}:Parts){
  // Long bed by the lawn, front walk 5:36. A long petiole ends in three leaflets.
  const center=302,z=893
  const colors=[0x7ba42e,0x518121,0x749434,0x9cb840,0x528939]
  for(let i=0;i<29;i++){
    const a=2.4*i,r=5.8*Math.sqrt(i/29)
    const x=center+r*Math.sin(a),v=z+r*Math.cos(a),h=2.2+rand()*3.48
    const at=(t:number):XYZ=>[x+1.43*Math.sin(a+t*2.71)*t,h*t,v+t*1.53*Math.cos(a+t*2.71)]
    for(let j=0;j<5;j++){
      const t=(j+1)/5,p=at(t),dir=a+2.88*j
      bar(0x71913a,at(j/5),p,.056)
      const end:XYZ=[p[0]+1.26*Math.sin(dir),p[1]+.761,p[2]+1.26*Math.cos(dir)]
      bar(0x74a136,p,end,.051)
      for(const s of [-1,0,1]){
        const len=(s?1.614:2.27)*(.926+rand()*.38)
        leaf(colors[(i+j)%5],...end,len*.761,len,dir+s*1.426,1.61-.432*t+rand()*.662,'herb')
      }
    }
  }
  for(const s of [-1,1]){
    const x=center+(s<0?-2.163:.34),y=s<0?6.87:7.14,v=z+(s<0?-1.1:.381)
    bar(0x829339,[x-.73,y-4.23,v],[x,y,v],.078,true)
    part('bud',0xc77580,x,y,v,.13,.089,.134)
    const pod=sculpt(true)
    // A tapered, slightly squashed cross-section sweeps over the seeds.
    // The purple seam follows one continuous edge right up to the beak.
    pod.surface(86,28,(t,u,w)=>{
      const bulge=.091+.041*(.5-.5*Math.cos(t*54))
      const r=bulge*Math.min(1,Math.sqrt(t*11),((1-t)*6)**.85)
      return [t*3.23-.33*r*w,.435*Math.sin(t*3.66)-1.754*t*t+r*u,t*1.324+r*w*.829]
    },(t,u,w)=>{
      const seam=.57*u+.82*w
      const sun=.47+.34*Math.sin(12*t+u*3.872)+.15*Math.cos(t*73)
      if(t>.953||seam>.986)return 0x62332d
      if(seam>.841+sun*.132)return 0x8c4b37
      return s>0?sun<.23?0xb88752:0xa5ac61:sun>.63?0xe3c875:0xb8b462
    })
    place(pod.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.588,side:T.DoubleSide})),x,y,v)
  }
  frame('trailing',center+.436,6.88,z+.943,7.16,.039,.73)
}

function redStems({part,bar,leaf,frame,rand}:Parts){
  const x=779,z=549
  part('pot',0xc8bdae,x,2.24,z,2.931,4.48,2.931)
  part('disc',0x403329,x,4.032,z,2.562,.212,2.562)
  // The pale rim peeks through at ground level. A weathered stake
  // and loose tie run partway up the fork of the red shoots.
  bar(0x927454,[x,4,z],[x-.084,15.41,z-.95],.246)
  bar(0x9c896e,[x-.24,4,z+.317],[x+.92,12.4,z+1.127],.252)
  for(let i=0;i<13;i++){
    const around=(j:number):XYZ=>[x+.237+.64*Math.sin(j*.484),10.337+j*.04,z+.219+Math.cos(j*.484)*1.02]
    bar(0xc6bfa1,around(i),around(i+1),.104)
  }
  for(let i=0;i<12;i++){
    const a=i*2.395,h=i<5?15.782+rand()*6.927:6+rand()*7
    const at=(t:number):XYZ=>[x+Math.sin(a)*(t*5.296+.51)+.24*Math.sin(t*7+i),4.07+h*t,z+Math.cos(a)*(t*4+.67)]
    for(let k=1;k<=10;k++){
      const p=at(k/10)
      bar(k<3?0x7a573a:k<7?0x965248:0xb85c5c,at((k-1)/10),p,.121-.0048*k)
      for(const b of [-1,1]){
        if(k===10&&i%3===1)continue
        const tone=i===2&&k>=7||i===4&&k===8?0xd6ac34:k>7?0x9ab945:k<4?0x477228:0x6a9a26
        const len=(.811+rand()*.326)*(k>8?1.874:2.771)
        leaf(tone,...p,.563+rand()*.363,len,a+k*1.45+b*1.591,.889+.647*rand(),k>7?'leaf':'wax')
      }
    }
  }
  // Fine straw and soft new blades behind the bare red tips.
  // Set the crowns behind, clear of the pot and its stems.
  for(const [u,v,h] of [[771,539,25],[768,546,22],[782,535,26],[772,554,11],[785,541,12]]){
    for(let i=0;i<57;i++){
      const a=i*2.4,r=h*(.593+.732*rand()),d=rand()*2.74
      const c=[0x678048,0x4d6d3c,0x949251,0xa99561,0x758545,0xb6a377,0x588950][i%7]
      part('grass',c,u+d*Math.sin(a),0,v+d*Math.cos(a),r*(.009+.014*rand()),r,r*(.379+.318*rand()),a,rand()*.486-.184)
    }
  }
  frame('yellow-heads',x+.145,17.751,z-.476,22.492,.698,.667,.541,.845)
}
export function fieldDetails(parts:Parts){
  parts.seeded(102889,()=>grumichama(parts))
  // The bright green row is on the right looking out across the
  // lawn. The pods hang over the last pocket, near the small figure.
  const row=front.beds.find(b=>b.kind==='bean')!
  const a=row.turn*Math.PI/180
  parts.seeded(336,()=>parts.local(row.x+11*Math.cos(a),row.z+11*Math.sin(a),
    row.turn-90,()=>beans(parts),302,893,row.height-.47))
  parts.seeded(896,()=>redStems(parts))
}
