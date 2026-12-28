import fs from 'node:fs'
import assert from 'node:assert/strict'
import {albumPlants} from '../app/album-plants.ts'
import {seasonalPlants,seasonalFeatures} from '../app/album.ts'
import {closePlants,closeFeatures,details,decemberViews} from '../app/closeups.ts'
import {checkAngles} from './check-angles.mjs'
import {checkRecords} from './check-records.mjs'
import {checkCircuit} from './check-circuit.mjs'
import {halts,clockText,duration} from '../app/tour/circuit.ts'
assert.deepEqual(checkCircuit(),[])
console.log(checkAngles())
console.log({guidedStops:halts.length,walkingTime:clockText(duration)})
const geometry=JSON.parse(fs.readFileSync('app/garden.json'))
const {zones,crs}=geometry
assert.deepEqual(Object.keys(geometry).sort(),['crs','deck','drive','edge','house','patio','pool','version','zones'])
assert.deepEqual(zones.map(z=>z.id).sort(),['F','H','J','L','M','T','W'])
assert.ok(crs.unitsPerFoot>0)
assert.ok(zones.every(z=>z.path&&z.color))
for(const outline of ['deck','drive','edge','house','patio','pool'])assert.ok(geometry[outline]?.length,outline)
for(const f of ['base','current'])assert.ok(fs.statSync('public/'+f+'.webp').size>0)
for(const face of ['bath','chips','concrete','creeper','grass','gravel','litter','needles','oak','pavers','pine-fork','pine-tips','ribbon','slab','timber'])
  assert.ok(fs.statSync('public/field/surface-'+face+'.webp').size>0,face)
assert.ok(fs.statSync('public/field/vista.webp').size>0,'Far shore')
assert.ok(!fs.existsSync('public/drawing.webp'),'Retired diagram in site files')
const walk=JSON.parse(fs.readFileSync('app/front-walk.json'))
const loop=JSON.parse(fs.readFileSync('app/garden-loop.json'))
for(const entry of [walk,loop]){
  for(const [x,y] of entry.route)assert.ok(Number.isFinite(x)&&Number.isFinite(y))
  for (const a of entry.areas) assert.ok(a.look.length===2&&a.start.length===2&&a.at.length===2)
  for (const p of [...entry.features,...entry.plants]) {
    assert.ok(fs.statSync('public/field/'+(p.photo??p.id)+'.webp').size>0,p.id)
    assert.ok(p.note&&p.name,p.id)
    if(p.crop){
      const {crop,width=1080,height=810,cropX=0}=p
      assert.ok(crop>=0&&crop<=1&&width>0&&height>0&&cropX>=0&&cropX+width<=1080&&height<=1920,p.id)
    }
  }
}
for(const key of ['areas','plants','features']) walk[key].push(...loop[key])
assert.deepEqual(walk.areas.map(a=>a.id).sort(),zones.map(a=>a.id).sort())
const mappedPlants=[...walk.plants,...seasonalPlants,...closePlants]
const plants=[...mappedPlants,...albumPlants]
const features=[...walk.features,...seasonalFeatures,...closeFeatures]
const markers=[...features,...mappedPlants]
const catalog=[...features,...plants]
assert.equal(new Set(catalog.map(p=>p.id)).size,catalog.length)
for(const p of albumPlants){
  assert.ok(!('zone' in p||'x' in p||'y' in p||'time' in p),p.id)
  assert.ok(p.walk&&p.name&&p.note&&fs.statSync('public/field/'+(p.photo??p.id)+'.webp').size>0,p.id)
}
for(const id of decemberViews){
  assert.ok(markers.some(p=>p.id===id),id)
  assert.ok(fs.statSync('public/field/walk-'+id+'.webp').size>0,id)
}
for(const [id,detail] of Object.entries(details)){
  assert.ok(markers.some(p=>p.id===id),id)
  assert.ok(fs.statSync('public/field/'+detail+'.webp').size>0,id)
}
for (const a of walk.areas) {
 assert.ok(zones.some(z=>z.id===a.id))
 assert.ok(walk.plants.some(p=>p.zone===a.id))
}
for (const p of markers) {
 assert.ok(walk.areas.some(a=>a.id===p.zone))
 assert.ok(p.x>=190 && p.x<=920 && p.y>=0 && p.y<=1270)
 if(p.time===undefined)assert.ok(p.walk,p.id)
 else assert.ok(p.time>=0 && p.time<(loop.plants.includes(p)||loop.features.includes(p)?1207:392))
 assert.ok(p.note&&p.name&&fs.statSync('public/field/'+(p.photo??p.id)+'.webp').size>0,p.id)
 assert.doesNotMatch(p.note,/original design|2019 (?:list|plan)|owner[- ]verified/i,p.id)
}
for (const p of plants) {
 if(p.status!=='Open')assert.ok(p.latin&&p.source&&new URL(p.source).protocol==='https:',p.id)
 else assert.ok(!p.native&&!p.latin,p.id)
 if(p.native)assert.ok(p.status!=='Open' && p.latin && p.source,p.id)
 assert.ok(['Seen','Likely','Open'].includes(p.status))
 assert.ok(!('plan' in p),p.id)
}
// Validate the published snapshot offline, including months without station data.
const snapshot=JSON.parse(fs.readFileSync('app/birds/station.json'))
assert.deepEqual(Object.keys(snapshot).sort(),['birds','emptyMonths','end','months','start'])
const {start,end,birds,months,emptyMonths}=snapshot
checkRecords(catalog,plants,birds)
assert.ok([start,end].every(s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))))
assert.deepEqual(birds.map(b=>b.code).sort(),['blujay','carwre','fiscro','norcar','rebwoo','reshaw','tuftit','sancra','brdowl','rocpig','moudov','libher','comgra','dowwoo','bnhcow'].sort())
const dates=[]
for(const d=new Date(start.slice(0,7)+'-01');d<=new Date(end);d.setUTCMonth(d.getUTCMonth()+1))
  dates.push(d.toISOString().slice(0,7))
assert.deepEqual(months,dates)
assert.ok(emptyMonths.every(m=>months.includes(m)))
for(const [i,b] of birds.entries()){
  assert.deepEqual(Object.keys(b).sort(),['code','count','monthly','name','scientific'])
  assert.ok(b.name&&b.scientific&&b.count>0,b.code)
  assert.ok(!i||birds[i-1].count>=b.count,b.code)
  assert.equal(b.monthly.length,months.length,b.code)
  assert.ok(b.monthly.every((n,j)=>Number.isSafeInteger(n)&&n>=0&&(!emptyMonths.includes(months[j])||n===0)),b.code)
  assert.equal(b.monthly.reduce((sum,n)=>sum+n,0),b.count,b.code)
}
const clips=JSON.parse(fs.readFileSync('app/birds/recordings.json'))
assert.deepEqual(Object.keys(clips).sort(),birds.map(b=>b.code).sort())
const audio=[]
for(const [code,clip] of Object.entries(clips)){
  // Only the month, clip length and 25 ms animation envelope are public.
  assert.deepEqual(Object.keys(clip).sort(),['durationMs','levels','month'])
  assert.match(clip.month,/^\d{4}-(0[1-9]|1[0-2])$/)
  assert.ok(Number.isSafeInteger(clip.durationMs)&&clip.durationMs>0&&clip.durationMs<=9000,code)
  assert.match(clip.levels,/^\d*9\d*$/)
  assert.ok(Math.abs(clip.levels.length*25-clip.durationMs)<25,code)
  const mp3=fs.readFileSync('public/calls/'+code+'.mp3')
  assert.ok(mp3.length>12000&&mp3.toString('ascii',0,3)==='ID3',code)
  assert.ok(!audio.some(previous=>previous.equals(mp3)),'Duplicate bird call for '+code)
  audio.push(mp3)
}
for(const file of ['public/walk.mp4','cartography/reference/reference-0.webp','cartography/reference/reference-3.webp'])
  assert.ok(!fs.existsSync(file),'Private source in repository '+file)
console.log({birds:birds.length,months:months.length,calls:audio.length})
console.log({areas:walk.areas.length, mapped:mappedPlants.length, album:albumPlants.length, fieldRecords:plants.length, landmarks:features.length})
console.log({identified:plants.filter(p=>p.status==='Seen').length,likely:plants.filter(p=>p.status==='Likely').length,
  open:plants.filter(p=>p.status==='Open').length,referenced:plants.filter(p=>p.source).length})
