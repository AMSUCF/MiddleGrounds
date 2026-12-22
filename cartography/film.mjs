// Selections from the two source walks, in route order. Local inputs never
// enter the web build. Render without speech, geotags or identifying titles.
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const parts = []
mkdirSync('work/film',{recursive:true})
function encode(args) {
  const r=spawnSync('ffmpeg',['-v','error','-y',...args],{stdio:'inherit'})
  if(r.status!==0) throw r.error ?? new Error('Encoding failed')
}
for(const [stamp,segments] of [
  ['154520694',[[0,3.7],[30.3,33.7],[53.5,55.45],[181,185.5],[241.6,244.4],[296,298.7],[375,377.5]]],
  ['152443256',[[219,223],[228.3,230.4],[274.4,277.5],[498.1,500.4],[531.8,535.4],[537.3,539.9],[560.6,562.4],[677,679.7],[963.4,965.5],[1005.6,1007.35],[1041.1,1043.7],[1181.8,1184.2]]]
]) {
  for(const [start, end] of segments){
    const file=parts.length+'.mp4'
    encode(['-ss',String(start),'-noautorotate','-i','PXL_20261222_'+stamp+'.mp4','-t',String(end-start),
      '-map','0:v:0','-an','-map_metadata','-1','-vf','transpose=clock,scale=480:854,fps=24,setsar=1',
      '-c:v','libx264','-crf','27','-maxrate','2100k','-bufsize','2400k','-preset','medium','-pix_fmt','yuv420p','work/film/'+file])
    parts.push("file '"+file+"'")
  }
}
writeFileSync('work/film/parts.txt',parts.join('\n'))
encode(['-f','concat','-i','work/film/parts.txt','-map_metadata','-1','-c','copy','-movflags','faststart','public/walk.mp4'])
