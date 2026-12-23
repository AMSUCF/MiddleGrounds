import sharp from 'sharp'
import {existsSync} from 'node:fs'

const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const raw=(width,height)=>({raw:{width,height,channels:3}})
const cache=new Map()
async function still(id){
  if(!cache.has(id)){
    const file='garden-photos-2026-12-23/PXL_20261223_'+id+'.jpg'
    if(!existsSync(file))throw new Error('The original yard still is missing. '+id)
    cache.set(id,await sharp(file).rotate().resize(2160,2160,{fit:'inside'})
      .removeAlpha().raw().toBuffer({resolveWithObject:true}))
  }
  return cache.get(id)
}

// Map a square to a measured quadrilateral on a flat surface. Correct for
// perspective before laying out the boards and the individual paver faces.
async function patch(id,corners,w,h,unit=480,inset=0){
  const {info,data}=await still(id)
  const [x,y,bx,by,cx,cy,dx,dy]=corners.map(v=>v*Math.max(info.width,info.height)/unit)
  const det=(bx-cx)*(dy-cy)-(dx-cx)*(by-cy)
  const g=((x-bx+cx-dx)*(dy-cy)-(y-by+cy-dy)*(dx-cx))/det
  const k=((y-by+cy-dy)*(bx-cx)-(x-bx+cx-dx)*(by-cy))/det
  const out=new Uint8ClampedArray(w*h*3)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=inset+(1-2*inset)*(i+.5)/w,v=inset+(1-2*inset)*(j+.5)/h,r=1/(1+g*u+k*v)
    const xx=r*(x+(bx*(1+g)-x)*u+(dx*(1+k)-x)*v)
    const yy=r*(y+(by*(1+g)-y)*u+(dy*(1+k)-y)*v)
    const ix=Math.floor(xx),iy=Math.floor(yy),a=xx-ix,b=yy-iy
    if(ix<0||ix>info.width-2||iy<0||iy>info.height-2)throw new Error('Patch outside '+id)
    for(let c=0;c<3;c++){
      const p=3*(ix+iy*info.width)+c,q=p+3*info.width
      out[3*(i+j*w)+c]=(1-b)*((1-a)*data[p]+a*data[p+3])+b*((1-a)*data[q]+a*data[q+3])
    }
  }
  return out
}
export {patch,raw,smooth,cache}
