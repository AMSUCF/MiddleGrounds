// Rebuild only from the local, reviewed Pixel source. Skip GPS, audio and metadata.
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'

const front = JSON.parse(readFileSync('app/front-walk.json'))
const loop = JSON.parse(readFileSync('app/garden-loop.json'))
mkdirSync('public/field', {recursive:true})
const views = [
  ['heron', 2.35, 0.292], ['stepping-stones',53.8,0.57],
  ['birdbath',55.2,0.388], ['meadow',194.1,0.61],
  ['beds',183.8,0.411], ['terrace',297.2,0.655],
  ['guide',376.28,0.789], ['lawn',0.86,0.747],
  ['tower',231.3,0.428], ['figure',28,0.515], ['sidewalk',149.1,0.525],
  ['mulch',219,0.738,650,650,0], ['turf',0,0.886,380,380,680],
  ['light',44.4,0.62], ['irrigation',220,0.46]
]
const loopViews = [
  ['walk',232.35,0.668],['nose',230.1,0.663],['back',537.65,0.614],
  ['lakeside',534.2,0.602],['habitat',265,0.55],['woodland',738,0.528],
  ['food-forest',1006.25,0.47],['dock-dog',562,0.71],['vista',516,0.355],
  ['hoop',23,0.45],['trays',60,0.52],['compost',99,0.32],
  ['lamp',108,0.36],['equipment',149,0.43],['sprinkler',176,0.51],['pathlight',235,0.64],
  ['grate',259,0.43],['seat',299.1,0.624],['screen',401,0.405],['steps',459,0.45],
  ['landing',447,0.578],['dock',526,0.42],['ladder',544,0.63],['boathouse',550,0.5],
  ['posts',636,0.64],['fence',750,0.35],['pump',822.45,0.735],['hose',888,0.542],
  ['potting',924,0.512],['store',1008,0.42],['arch',1056,0.39],['rabbit',1068.9,0.53],['footway',1146,0.57]
]
for(const [file,walk,photos] of [['154520694',front,views],['152443256',loop,loopViews]]) {
for (const {id, time, crop, width=1080, height=810, cropX=0, size=720} of [
  ...walk.plants, ...walk.features.filter(item=>item.crop), ...photos.map(([id,time,crop,width,height,x])=>({id,time,crop,width,height,cropX:x,size:width?512:1080}))
]) {
  if(process.argv.length>2 && !process.argv.slice(2).includes(id))continue
  const y = Math.max(0,Math.min(1920-height,Math.round(1920 * crop - height/2)))
  const {status, error} = spawnSync('ffmpeg', [
    '-v', 'error', '-ss', String(time), '-noautorotate', '-i', 'PXL_20261222_'+file+'.mp4',
    '-map_metadata', '-1', '-an', '-frames:v', '1',
    '-vf', `transpose=clock,crop=${width}:${height}:${cropX}:${y},scale=${size}:-2`,
    '-quality', size>720?'90':'83', '-y', 'public/field/' + id + '.webp'
  ], {stdio:'inherit'})
  if (error || status !== 0) throw error ?? new Error(id)
}
}
