import fs from 'node:fs'
import assert from 'node:assert/strict'
const {zones,groups,places,plants}=JSON.parse(fs.readFileSync('app/garden.json'))
for(const [rows,key] of [[zones,'id'],[groups,'id'],[places,'id'],[plants,'code']]){
 assert.equal(new Set(rows.map(r=>r[key])).size,rows.length)
}
assert.deepEqual(zones.map(z=>z.id).sort(),['F','H','J','L','M','T','W'])
const objects=[]
for(const g of groups){
 assert.ok(plants.some(p=>p.code===g.code))
 assert.ok(g.zone==='P'||zones.some(z=>z.id===g.zone))
 for(const [i,[x,y]] of g.points.entries()){
   assert.ok(100<=x&&x<=1000&&y>=-125&&y<=1400)
   objects.push(g.id+'-'+(i+1))
 }
}
assert.equal(objects.length,new Set(objects).size)
for(const f of ['base','current','drawing'])assert.ok(fs.statSync('public/'+f+'.webp').size>0)
const walk=JSON.parse(fs.readFileSync('app/front-walk.json'))
const loop=JSON.parse(fs.readFileSync('app/garden-loop.json'))
for(const entry of [walk,loop]){
  for(const [x,y] of entry.route)assert.ok(Number.isFinite(x)&&Number.isFinite(y))
  for (const a of entry.areas) assert.ok(a.look.length===2&&a.start.length===2&&a.at.length===2)
  for (const p of [...entry.features,...entry.plants]) {
    assert.ok(fs.statSync('public/field/'+(p.photo??p.id)+'.webp').size>0,p.id)
    assert.ok(p.note&&p.name,p.id)
    if(p.source)assert.ok(new URL(p.source).protocol==='https:',p.id)
  }
}
for(const key of ['areas','plants','features']) walk[key].push(...loop[key])
assert.deepEqual(walk.areas.map(a=>a.id).sort(),zones.map(a=>a.id).sort())
const markers=[...walk.features,...walk.plants]
assert.equal(new Set(markers.map(p=>p.id)).size, markers.length)
for (const a of walk.areas) {
 assert.ok(zones.some(z=>z.id===a.id))
 assert.ok(walk.plants.some(p=>p.zone===a.id))
}
for (const p of markers) {
 assert.ok(walk.areas.some(a=>a.id===p.zone))
 assert.ok(p.x>=190 && p.x<=920 && p.y>=0 && p.y<=1270)
 assert.ok(p.time>=0 && p.time<(loop.plants.includes(p)||loop.features.includes(p)?1207:392))
}
for (const p of walk.plants) {
 if(p.native)assert.ok(p.status!=='Open' && p.latin && (p.source || p.plan),p.id)
 assert.ok(['Seen','Likely','Open'].includes(p.status))
 if(p.plan)assert.ok(groups.some(g=>g.zone===p.zone && g.code===p.plan))
}
console.log({areas:walk.areas.length, fieldRecords:walk.plants.length, landmarks:walk.features.length})
console.log({zones:zones.length,plantRecords:plants.length,vines:plants.filter(p=>p.optional).length,mapped:new Set(groups.map(g=>g.code)).size,groups:groups.length,objects:objects.length,features:places.length})
