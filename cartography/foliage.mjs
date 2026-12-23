// Two small sprays on the pines photographed from the lake. Key out
// the blue sky between needles, then attach them to modeled twigs in 3D.
// The left-hand fork is especially open, the right one catches the sun.
import sharp from 'sharp'
import {smooth} from './patch.mjs'

const file='garden-photos-2026-12-23/PXL_20261223_132717982.jpg'
const n=512
async function spray(name,left,top,width,height,edge,project,sky){
  const data=await sharp(file).extract({left,top,width,height}).removeAlpha().raw().toBuffer()
  const pixels=new Uint8ClampedArray(n*n*4)
  // Signed distance to the neighboring branches that were omitted.
  function coverage(x,y){
    let nearest=Infinity,inside=false
    for(let i=0;i<edge.length;i++){
      const [a,b]=edge[i],[c,d]=edge[(i+1)%edge.length]
      if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))inside=!inside
      const t=Math.min(1,Math.max(0,((c-a)*(x-a)+(d-b)*(y-b))/((c-a)**2+(d-b)**2)))
      nearest=Math.min(nearest,(x-a-t*(c-a))**2+(y-b-t*(d-b))**2)
    }
    return inside?smooth(Math.sqrt(nearest)/8):0
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const [u,v]=project(x,y)
    if(u<0||v<0||u>=width||v>=height)continue
    const i=3*(Math.floor(u)+width*Math.floor(v)),j=4*(x+n*y)
    const r=data[i],g=data[i+1],b=data[i+2]
    const k=Math.max(.015,Math.min(1,b/sky[2]))
    const blue=(b-r)-(sky[2]-sky[0])*k
    const leaf=(1-smooth((blue+51)/46)*smooth((b-36)/104))*(1-smooth((g-165)/38))
    const brightness=Math.min(251,79+1.23*(.4*r+.6*g))
    pixels[j]=brightness
    pixels[j+1]=brightness*.995
    pixels[j+2]=brightness*.938
    pixels[j+3]=255*coverage(u,v)*leaf
  }
  await sharp(pixels,{raw:{width:n,height:n,channels:4}}).webp({quality:90,alphaQuality:93,effort:5})
    .toFile('public/field/surface-'+name+'.webp')
}
await spray('pine-fork',500,400,541,626,[
  [267,520],[267,468],[229,440],[201,435],[219,403],[206,347],[123,293],[108,235],
  [114,125],[169,65],[347,40],[455,92],[483,192],[490,298],[438,357],[366,387],
  [336,433],[306,471],[291,514]
],(x,y)=>[x+33,6+y*.97],[156,181,226])
await spray('pine-tips',2041,2048,696,585,[
  [524,340],[527,364],[446,379],[428,439],[379,509],[347,544],[103,531],
  [76,452],[99,385],[37,344],[22,203],[97,123],[209,69],[278,153],
  [328,176],[416,201],[456,254],[434,302],[490,320]
],(x,y)=>[y,590-.94*x],[151,183,229])
