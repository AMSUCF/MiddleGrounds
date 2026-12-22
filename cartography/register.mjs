import {readFileSync,writeFileSync} from 'node:fs'

const front=JSON.parse(readFileSync('app/front-walk.json'))
const loop=JSON.parse(readFileSync('app/garden-loop.json'))
const areas=[...front.areas,...loop.areas]
function stamp(t){
  return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
}
const document=[
  '# Middle Grounds garden infrastructure',
  '',
  'Photographed on December 22, 2026. The links open stills from the original walks. Times are measured from the start of each recording. The map uses approximate drawing coordinates. These positions are unsuitable for locating utilities or planning excavation.',
  '',
  'The front walk includes the driveway, front garden and kitchen beds. The garden loop begins at the red door, follows the Habitat path to the lake and returns through Woodland and the Food Forest. Both recordings show parts of the Trellis and Japanese gardens.',
  '',
  '## What the walks leave unresolved',
  '',
  '- **Lighting.** The front discussion around 0:30–1:15 concerns light visibility. The garden loop around 4:15–4:30 mentions a failed light and a possible light by the bench. Additional lighting comes up again around 10:45–11:15. The map records visible fixtures. It leaves replacement lights, transformer connections and buried runs open.',
  '- **Drainage.** A dome at the Habitat bend is visible around 4:19. The low ground and an extension discussed at 14:15–14:32 on the opposite side do not establish a connected drain. Neither an underground route nor the proposed extension is drawn.',
  '- **Water and power.** The exposed pump elbows, blue line, separate coils, utility housing and risers have separate records. Their destinations, power supply, valves and operating condition are unknown.',
  '- **Hardscape.** The original plan supplies the footprints of the house, pool, shed, deck and dock. The videos show the bench, stair runs, landing and covered slip. Heights and widths are estimates. The indoor space and pool enclosure are outside the walk.',
  ''
]
for(const area of areas){
  document.push('## '+area.name,'','| Feature and photo | Walk | Time | Drawing x, y | Visible detail |','| --- | --- | --- | --- | --- |')
  for(const [name,walk] of [['Front',front],['Loop',loop]]){
    for(const f of walk.features.filter(f=>f.zone===area.id).sort((a,b)=>a.time-b.time)){
      document.push('| ['+f.name+'](../public/field/'+(f.photo??f.id)+'.webp) | '+name+' | '+stamp(f.time)+' | '+f.x+', '+f.y+' | '+f.note+' |')
    }
  }
  document.push('')
}
const file='cartography/infrastructure.md',content=document.join('\n')
if(process.argv.includes('--check')){
  if(readFileSync(file,'utf8').replaceAll('\r\n','\n')!==content)throw Error('Rebuild the feature list with node cartography/register.mjs')
}else writeFileSync(file,content)
