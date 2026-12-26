// Public station aggregates only. A Pages build never needs the API or a token.
import {existsSync} from 'node:fs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'

// Read only on the maintainer's machine. Keep the identifier out of
// client environment variables, generated data and console output.
if(existsSync('.env.birds.local'))process.loadEnvFile('.env.birds.local')
const id=process.env.BIRDWEATHER_STATION_ID
if(!id||!/^[1-9]\d*$/.test(id))throw new Error('Set BIRDWEATHER_STATION_ID in .env.birds.local or in the local environment.')
const timeZone = 'America/New_York'
// Match the species with portraits in the field guide. Detections are acoustic evidence only.
const featured = ['carwre','norcar','fiscro','rebwoo','blujay','tuftit','reshaw',
  'sancra','brdowl','rocpig','moudov','libher','comgra','dowwoo','bnhcow']
async function station(fields) {
  const response = await fetch('https://app.birdweather.com/graphql', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({query:'{station(id:'+id+'){id timezone '+fields+'}}'}),
    signal: AbortSignal.timeout(45000)
  })
  if (!response.ok) throw new Error('BirdWeather returned '+response.status)
  const {data,errors} = await response.json()
  if(errors?.length||data?.station?.id!==id||data.station.timezone!==timeZone)
    throw new Error('No matching BirdWeather station in the expected time zone.')
  return data.station
}
const day = date => new Date(date).toISOString().slice(0,10)
const today = new Intl.DateTimeFormat('sv-SE',{timeZone}).format(new Date())
const end = process.argv[2] ?? day(Date.parse(today)-86400000)
assert.equal(day(end),end)
assert.ok(end<today,'Choose a completed local day')
const start = (await station('earliestDetectionAt')).earliestDetectionAt.slice(0,10)
assert.ok(start<=end)

// For multi-week topSpecies queries the API includes the final local date.
// A bare "to" also includes the following day. Check the sums before writing.
function totals(key,from,to,detail=false) {
  return key+':topSpecies(period:{from:"'+from+'",to:"'+to+'T00:00:00",timezone:"'+timeZone+'"},limit:200)'+
    '{count species{ebirdCode '+(detail?'commonName scientificName classification':'')+'}}'
}
const {history} = await station(totals('history',start,end,true))
assert.ok(history.length<200,'Total ranking might be truncated')
const birds = history.filter(row=>row.species.classification==='avian' && featured.includes(row.species.ebirdCode))
  .map(({count,species:{ebirdCode:code,commonName:name,scientificName:scientific}})=>({code,name,scientific,count,monthly:[]}))
  .sort((a,b)=>b.count-a.count)
assert.deepEqual(birds.map(b=>b.code).sort(),[...featured].sort())
const months = []
const queries = []
const emptyMonths = []
for (let from=start;from<=end;) {
  const next = new Date(from)
  next.setUTCMonth(next.getUTCMonth()+1,1)
  const last = day(next.getTime()-86400000)
  queries.push(totals('m'+months.length,from,last<end?last:end))
  months.push(from.slice(0,7))
  from=day(next)
}
for (let i=0;i<months.length;i+=3) {
  await pause(350)
  const rows = await station(queries.slice(i,i+3).join(' '))
  for (let j=i;j<Math.min(i+3,months.length);j++) {
    const month=rows['m'+j]
    assert.ok(month.length<200,'Monthly ranking might be truncated')
    if (!month.length) emptyMonths.push(months[j])
    for (const bird of birds) bird.monthly.push(month.find(r=>r.species.ebirdCode===bird.code)?.count ?? 0)
  }
}
for(const {name,count,monthly} of birds) {
  const sum=monthly.reduce((a,b)=>a+b,0)
  assert.equal(sum,count,'Inconsistent station data for '+name)
  console.log(name,count)
}
const snapshot={start,end,months,emptyMonths,birds}
await writeFile(new URL('../app/birds/station.json',import.meta.url),JSON.stringify(snapshot,null,2)+'\n')
