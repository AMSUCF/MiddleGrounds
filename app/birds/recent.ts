import {birds} from './records'

type Detection={count:number,species:{ebirdCode:string}}
// Always keep the historical list and models available offline. Only query
// BirdWeather when someone asks for a comparison with the last day.
export async function recent(){
  const response=await fetch('https://app.birdweather.com/graphql',{
    method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({query:`{
      station(id:14976){
        id
        topSpecies(period:{count:24,unit:"hour",timezone:"America/New_York"},limit:200){
          count species{ebirdCode}
        }
      }
    }`}),
    signal:AbortSignal.timeout(12000)
  })
  if(!response.ok)throw new Error('BirdWeather unavailable')
  const {data,errors}=await response.json() as {
    data?:{station?:{id:string,topSpecies:Detection[]}}, errors?:unknown[]
  }
  const rows=data?.station?.topSpecies
  if(errors?.length||data?.station?.id!=='14976'||!Array.isArray(rows)||rows.length>=200||
    rows.some(r=>!Number.isSafeInteger(r.count)||r.count<0||!r.species))throw new Error('Incomplete station data')
  const counts=new Map(rows.map(row=>[row.species.ebirdCode,row.count]))
  const ranked=birds.map(b=>({...b,count:counts.get(b.stationCode)??0})).sort((a,b)=>b.count-a.count)
  return {at:Date.now(),ranked,empty:!rows.length}
}
