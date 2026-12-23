// Texture preparation from four December 23 stills. Each corner is
// measured on a rotated reference image, in units of its long side.
import sharp from 'sharp'
import {patch,raw,smooth,cache} from './patch.mjs'

// Follow the same tree line in three different views taken on the dock.
// Level each view at the waterline, cropping out the roof and the bench.
// The projecting trees and the small open slip locate the first join.
// The second is a short blend between the more distant stands of trees.
const views=[
  [132705006,492,449,1026,438,855],
  [132639532,53,343,989,336,1498],
  [132823299,3,311,1074,269,1714]
]
const overlap=96,w=views.reduce((n,v)=>n+v[5]-overlap,overlap),h=320
const bank=new Uint8ClampedArray(3*w*h)
let left=0
for(const [id,a,b,c,d,width] of views){
  const pixels=await patch(id,[a,b-152,c,d-152,c,d+48,a,b+48],width,h,1440)
  for(let y=0;y<h;y++)for(let x=0;x<width;x++){
    const t=left&&x<overlap?smooth(x/overlap):1
    for(let i=0;i<3;i++){
      const k=3*(y*w+x+left)+i
      bank[k]=(1-t)*bank[k]+t*pixels[3*(y*width+x)+i]
    }
  }
  left+=width-overlap
  cache.delete(id)
}
await sharp(bank,raw(w,h)).webp({quality:90,effort:5}).toFile('public/field/vista.webp')

// Weathering on the wet stone. Take the mineral deposits and reflections
// from the unobstructed side. The frond, center ring and floating leaf
// are separate 3D objects, so exclude their silhouettes from this sample.
const n=640
const bowl=await patch(132430181,[111,291,637,291,720,784,22,784],n,n,1080)
const wet=new Uint8ClampedArray(bowl.length)
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n*2-1,v=(y+.5)/n*2-1
  const angle=Math.atan2(v,u),r=Math.hypot(u,v)
  const fx=1-smooth((u+.31)/.21),fy=smooth((v+.423)/.224)*(1-smooth((v-.525)/.122))
  const leaf=smooth((v-.627)/.086)*(1-smooth((Math.abs(u-.036)-.116)/.116))
  const reach=r<.454?.908-r:r>.93?1.86-r:r
  for(let i=0;i<3;i++){
    const sample=t=>bowl[3*(Math.floor(n*.5*(1+Math.cos(t)*reach))+n*Math.floor(n*.5*(1+Math.sin(t)*reach)))+i]
    let c=sample(angle)
    c+=fx*fy*(sample(Math.PI-angle+.195)-c)
    wet[3*(x+n*y)+i]=c+leaf*(sample(angle-.441)-c)
  }
}
await sharp(wet,raw(n,n)).webp({quality:89,effort:5}).toFile('public/field/surface-bath.webp')
