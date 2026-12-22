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
for(const f of ['atlas-preview','base','plantings','botanical','drawing',...Array.from({length:5},(_,i)=>'reference-'+i)])assert.ok(fs.statSync('public/'+f+'.webp').size>0)
console.log({zones:zones.length,plantRecords:plants.length,vines:plants.filter(p=>p.optional).length,mapped:new Set(groups.map(g=>g.code)).size,groups:groups.length,objects:objects.length,features:places.length})

