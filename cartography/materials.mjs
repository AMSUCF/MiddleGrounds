// Optional, local-only asset preparation. Each patch is taken from a reviewed
// still of the garden. Never glob a camera roll or copy source metadata.
import sharp from 'sharp'
import {patch,raw,smooth,cache} from './patch.mjs'

// Join overlapping strips along a low-contrast seam. Unlike a wide dissolve,
// this preserves the outlines of individual pine needles, chips and leaves.
function wrap(data,w,h,pad){
  const cost=new Float64Array(h*pad)
  const pred=new Int32Array(h*pad),out=new Uint8ClampedArray(w*h*3)
  for(let y=0;y<h;y++)for(let x=0;x<pad;x++){
    const j=pad*y+x,i=3*((w+pad)*y+x)
    let best=j-pad
    if(y){
      if(x&&cost[j-pad-1]<cost[best])best=j-pad-1
      if(x<pad-1&&cost[j-pad+1]<cost[best])best=j-pad+1
      cost[j]=cost[best];pred[j]=best
    }
    for(let c=0;c<3;c++)cost[j]+=(data[i+c]-data[i+w*3+c])**2
    cost[j]+=640*((x-pad/2)/(pad/2))**4
  }
  let cut=(h-1)*pad
  for(let i=cut+1;i<h*pad;i++)if(cost[i]<cost[cut])cut=i
  for(let y=h-1;y>=0;y--){
    for(let x=0;x<w;x++){
      const f=smooth(.5+(x-cut%pad)/6)
      for(let c=0;c<3;c++){
        const i=3*((w+pad)*y+x)+c
        out[3*(y+x*h)+c]=f===1?data[i]:f*data[i]+(1-f)*data[i+w*3]
      }
    }
    cut=pred[cut]
  }
  return out // transposed, ready for the other axis
}
async function write(name,pixels,w,h,quality=84){
  await sharp(pixels,raw(w,h)).webp({quality,effort:5}).toFile('public/field/surface-'+name+'.webp')
}
const square=(x,y,d)=>[x,y,x+d,y,x+d,y+d,x,y+d]
async function tile(name,id,quad,n=640,level=.43,gray=false){
  const pad=Math.round(n*.158),m=n+pad
  const data=await patch(id,quad,m,m)
  const blurred=await sharp(data,raw(m,m)).grayscale().blur(m*.058).raw().toBuffer()
  const mean=blurred.reduce((sum,a)=>sum+a,0)/blurred.length
  for(let i=0;i<data.length;i+=3){
    const lum=.24*data[i]+.64*data[i+1]+.12*data[i+2]
    const scale=(mean/Math.max(24,blurred[i/3]))**level
    for(let c=0;c<3;c++)data[i+c]=gray?128*(lum*scale/mean):data[i+c]*scale
  }
  await write(name,wrap(wrap(data,n,m,pad),n,n,pad),n,n)
  cache.delete(id)
}
await tile('grass',132014522,square(1,70,357),768)
await tile('litter',132025451,square(1,20,358))
await tile('creeper',134106910,square(6,33,352),768)
await tile('chips',132557373,square(87,37,296),768,.66)
await tile('needles',132602556,square(13,6,311),768)
await tile('oak',132146637,square(3,54,354),640,.63,true)
await tile('slab',134011609,square(32,23,292),512)
await tile('concrete',132023047,[228,176,358,142,357,303,167,353],512)
await tile('timber',132830105,[163,165,355,7,355,310,163,390],512,.89,true)
await tile('gravel',131530351,[108,126,208,182,159,253,59,194],512)

// Painted face of the seasonal cutout at the porch. The mesh follows
// the clean edge of the right cane and each lobe of the bow.
await write('ribbon',await patch(131941209,[912,624,1404,624,1404,1314,912,1314],738,1035,2160),738,1035,90)
cache.delete(131941209)

// Three different sizes of tumbled pavers, using faces on the porch walk
// and drive. The plan has about 5 units to a foot. Keep the joints continuous
// around the wrap, but turn / stagger the sets to avoid an obvious repeat.
const faces=[
 [132012452,[
  [255,518,463,383,672,649,465,814],[464,382,645,255,797,435,618,576],
  [250,239,379,165,524,336,393,418],[382,164,501,91,643,247,524,332],
  [6,136,189,39,309,197,111,319],[256,852,406,733,586,983,436,1070]]],
 [131530351,[
  [80,654,232,520,442,672,295,822],[185,250,305,158,431,230,317,327],
  [321,326,433,230,573,311,464,410],[466,412,573,311,734,388,622,510],
  [147,120,256,42,371,103,268,181],[480,246,614,133,757,198,629,332]]],
 [132359329,[
  [386,693,494,740,442,845,321,797],[497,744,630,792,581,897,446,845],
  [285,660,382,692,346,750,240,714],[240,716,342,752,295,827,190,787],
  [541,583,660,602,606,690,500,652]]]
]
let seed=1776
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const N=16,size=96,n=N*size,out=new Uint8ClampedArray(n*n*3)
const taken=new Uint8Array(N*N)
for(let row=0;row<N;row++)for(let col=0;col<N;col++){
  const cell=col+row*N
  if(taken[cell])continue
  const wide=col<N-1&&!taken[cell+1]&&random()<.58
  const tall=row<N-1&&!taken[cell+N]&&(!wide||!taken[cell+N+1])&&random()<.58
  const w=size*(1+Number(wide)),h=size*(1+Number(tall))
  if(wide)taken[cell+1]=1
  if(tall)taken[cell+N]=1
  if(wide&&tall)taken[cell+N+1]=1
  const [id,quads]=faces[random()<.19?2:random()<.55?0:1]
  const q=quads[Math.floor(random()*quads.length)]
  const rotate=random()<.5
  const face=await patch(id,q,rotate?h:w,rotate?w:h,1080,.054)
  const light=.915+.14*random(),flip=random()>.5,reverse=random()>.5
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=flip?w-1-x:x,b=reverse?h-1-y:y
    const index=3*(rotate?b+a*h:a+b*w)
    const di=3*((row*size+y)*n+col*size+x)
    const dx=Math.min(x,w-1-x),dy=Math.min(y,h-1-y)
    const corner=Math.hypot(Math.min(dx-6,0),Math.min(dy-6,0))
    const d=Math.min(6-corner,dx,dy)+(random()-.5)*1.62
    const t=smooth((d+.32)/2.03)
    const bevel=(1-smooth((d-1)/3))*(y<h/2&&dy<=dx||x<w/2&&dx<dy?.176:-.267)
    const sand=100+(random()-.5)*87
    const speckle=(random()-.5)*18
    for(let c=0;c<3;c++){
      const dye=[1.073,.976,.862][c]*light*(1+bevel)
      out[di+c]=(1-t)*sand*[.72,.658,.53][c]+t*(dye*face[index+c]+speckle)
    }
  }
}
await write('pavers',out,n,n,88)
