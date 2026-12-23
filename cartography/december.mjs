// Rebuild these crops only with the private December 23 stills present.
// Entries name specific reviewed images. No camera roll or directory scan.
import sharp from 'sharp'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const crops=[
  [133445060,'stone-post',.077,.051,.84,.744],
  [132417491,'figure',.054,.038,.887,.864],
  ['132409823.MP','camellia',.13,.027,.729,.944],
  [132430181,'bowl',.022,.12,.954,.712],
  [132427946,'coontie',.055,.036,.895,.918],
  [133439451,'purple-stars',.197,.169,.533,.575],
  [131356995,'rock',.027,.079,.939,.617],
  [133547259,'canopy-oak',.054,.015,.864,.727],
  [134307535,'hoop',.033,.061,.911,.894],
  [134259706,'trays',.125,.126,.864,.831],
  [134021490,'dish',.319,.305,.361,.426],
  [134202843,'stone-cluster',.06,.274,.84,.676],
  [133857903,'seat',.011,.182,.976,.673],
  [132717982,'pine',.02,.016,.956,.903],
  [132907381,'steps',.06,.073,.907,.774],
  [132633978,'threshold',.024,.23,.769,.738],
  [132858518,'screen',.022,.12,.945,.581],
  [132729824,'pier',.025,.086,.941,.884],
  [132649190,'dock',.057,.125,.892,.792],
  [133209249,'boathouse',.025,.017,.894,.672],
  [133032946,'fan',.012,.012,.976,.945],
  [132540179,'multi',.044,.113,.826,.691],
  ['132532264.MP','store',.032,.013,.911,.934],
  [132530699,'potting',.133,.241,.798,.681],
  [131858112,'carambola',.104,.245,.752,.637],
  ['131958469.MP','camellia-frog',.114,.036,.736,.889],
  [134120107,'gargoyle',.08,.109,.811,.759]
]
const seen=new Set()
for(const [id,record,x,y,w,h] of crops){
  assert.ok(!seen.has(id));seen.add(id)
  const path='garden-photos-2026-12-23/PXL_20261223_'+id+'.jpg'
  const raw=await sharp(readFileSync(path)).rotate().removeAlpha().raw().toBuffer({resolveWithObject:true})
  const {width,height,channels}=raw.info
  const dest='public/field/'+(record==='camellia-frog'||record==='gargoyle'?'':'walk-')+record+'.webp'
  // Only decoded RGB pixels enter the WebP encoder, including on motion photos.
  await sharp(raw.data,{raw:{width,height,channels}})
    .extract({left:Math.floor(width*x),top:Math.floor(height*y),width:Math.floor(width*w),height:Math.floor(height*h)})
    .resize(1120,1120,{fit:'inside',withoutEnlargement:true}).webp({quality:82,effort:5}).toFile(dest)
  const info=await sharp(dest).metadata()
  assert.ok(!info.exif&&!info.xmp&&!info.iptc&&!info.icc,dest)
}
console.log(seen.size+' metadata-free December stills.')
