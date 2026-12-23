// Run locally with the private camera folders present. All crop coordinates are
// fractions of the upright image, with both spans measured in units of width.
import sharp from 'sharp'
const crops=[
  ['yard-sandhill','PXL_20261022_145557032.jpg',.578,.485,.676,.933],
  ['yard-cranes-beds','work/photo-review/cranes-beds.jpg',.486,.405,.947,.982],
  ['yard-crane-pair','yard-birds/PXL_20260509_124113418.jpg',0.65,0.51,0.64,0.72],
  ['yard-heron','yard-birds/Snapchat-1137993142.jpg',0.4,0.328,0.7,0.49],
  ['yard-dove','yard-birds/PXL_20240427_161315031.jpg',0.69,0.185,0.57,0.39],
  ['yard-grackle','yard-birds/PXL_20230702_120440969.jpg',0.3,0.602,0.35,0.28],
  ['yard-gray','yard-birds/PXL_20230614_152924906.jpg',0.277,0.574,0.47,0.45],
  ['yard-pied','yard-birds/PXL_20230614_200359789.jpg',0.456,0.555,0.38,0.32],
  ['yard-norcar','yard-birds/PXL_20230616_115754705.jpg',0.436,0.546,0.414,0.31],
  ['yard-tuftit','yard-birds/PXL_20250207_164502015.jpg',0.596,0.535,0.47,0.32],
  ['yard-bumble','yard-pollinators/PXL_20211031_130117091.jpg',0.505,0.478,0.66,0.55],
  ['yard-banded','yard-pollinators/PXL_20240224_182545638.jpg',0.565,0.5,0.51,0.357],
  ['yard-pair','yard-pollinators/PXL_20251031_141259447.jpg',0.5,0.355,1,0.72],
  ['porcelain-blue','garden-photos-2026-12-22/PXL_20261222_191439762.jpg',0.5,0.445,0.988,0.89],
  ['planter-face','garden-photos-2026-12-22/PXL_20261222_191536377.jpg',0.5,0.438,0.966,1.1],
  ['white-rabbit','garden-photos-2026-12-22/PXL_20261222_191759800.jpg',0.476,0.501,0.836,1.03],
  ['lion-whorls','garden-photos-2026-12-22/PXL_20261222_191545458.jpg',0.49,0.42,0.91,0.95],
  ['white-spire','garden-photos-2026-12-22/PXL_20261222_191746192.jpg',0.48,0.358,0.85,0.819],
  ['porterweed','garden-photos-2026-12-22/PXL_20261222_191752907.jpg',0.606,0.457,0.657,0.826],
  ['rouge','garden-photos-2026-12-22/PXL_20261222_191635843.MP.jpg',0.499,0.461,0.52,0.478],
  ['lavender-buds','garden-photos-2026-12-22/PXL_20261222_191655952.jpg',0.42,0.45,0.52,0.58],
  ['coral-cup','garden-photos-2026-12-22/PXL_20261222_191706242.jpg',0.633,0.762,0.608,0.61],
  ['scarlet-stars','garden-photos-2026-12-22/PXL_20261222_191725230.jpg',0.51,0.475,0.636,0.646],
  ['cream-pink','garden-photos-2026-12-22/PXL_20261222_191718577.jpg',0.5,0.523,0.613,0.65],
  ['bath-pepper','garden-photos-2026-12-22/PXL_20261222_191624012.jpg',0.483,0.499,0.665,0.64],
  ['bath-nozzle','garden-photos-2026-12-22/PXL_20261222_191626210.jpg',0.53,0.422,0.78,0.69],
  ['vine-moss','garden-photos-2026-12-22/PXL_20261222_191755645.jpg',0.5,0.535,0.985,0.96],
  ['flower-fork','garden-photos-2026-12-22/PXL_20261222_191638622.jpg',0.517,0.544,0.78,0.74],
  ['tray-hooks','yard-birds/PXL_20240427_161315031.jpg',0.52,0.388,0.948,0.95],
]
for(const [id,input,x,y,w,h] of crops){
  if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
  const original=sharp(input)
  const {width,height}=(await original.metadata()).autoOrient
  const dx=Math.round(w*width),dy=Math.round(h*width)
  // Sharp decodes pixels, applies the camera rotation and omits all metadata
  // by default. Never copy a phone container, motion-photo trailer or thumbnail.
  await original.rotate().extract({
    left:Math.max(0,Math.min(Math.round(x*width-dx/2),width-dx)),
    top:Math.max(0,Math.min(Math.round(y*height-dy/2),height-dy)),width:dx,height:dy
  }).resize({width:1060,height:1100,fit:'inside',withoutEnlargement:true})
    .webp({quality:87}).toFile('public/field/'+id+'.webp')
}
