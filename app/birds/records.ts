import station from './station.json'
import {tourPath} from '../model'

// These are interpretive perches on existing geometry, never microphone locations.
// Positions are [x, height, z] in drawing units. The last pair is Figment's start.
export type Perch = {
  area:string, place:string, at:[number,number,number], facing:number, start:[number,number],
  length:number, ink:string, wash:string, fieldMark:string
}
const perches:Record<string,Perch>={
  carwre:{area:'H',place:'Path light',at:[455,10.66,449],facing:-.2,start:[445,472],
    length:13,ink:'#97471e',wash:'#f1dfbd',
    fieldMark:'A white eyebrow stands out against the warm brown head. Watch the short barred tail tilt up above the back.'},
  norcar:{area:'J',place:'Stone basin',at:[689.25,10.94,924],facing:-1.28,start:[665,920],
    length:22,ink:'#ac3227',wash:'#f2dbcc',
    fieldMark:'This adult male has a pointed crest and a black mask around a stout orange-red bill. Females are warm brown with red on the wings and tail.'},
  fiscro:{area:'L',place:'Dock railing',at:[727,11.327,128],facing:1.32,start:[742,134],
    length:38,ink:'#364858',wash:'#d8e2df',
    fieldMark:'Look for a dark bill and a glossy black back. The short, nasal call is a better clue than size for telling a Fish Crow from an American Crow.'},
  rebwoo:{area:'M',place:'Oak trunk',at:[306.94,13,1185.77],facing:3.093,start:[325,1172],
    length:24,ink:'#953d2a',wash:'#e9e1c9',
    fieldMark:'Black and white bars cross the back. On this male the red crown runs down the nape. The faint blush low on the belly is much harder to spot.'},
  blujay:{area:'T',place:'Hanging basket frame',at:[367,34.22,817],facing:-1.1,start:[385,831],
    length:28,ink:'#305d93',wash:'#d8e6ed',
    fieldMark:'Follow the black necklace up to the back of the crest. Black bars and bright white tips break up the blue of the wings and tail.'},
  tuftit:{area:'W',place:'Red tray',at:[800,31.5,493],facing:-2.95,start:[821,480],
    length:15,ink:'#535f6d',wash:'#e8e3d6',
    fieldMark:'A little black patch sits just above the bill. Look below the folded gray wing for a wash of peach along the flank.'},
  reshaw:{area:'F',place:'Blue shed roof',at:[804,47.17,622],facing:-2.9,start:[807,598],
    length:48,ink:'#894120',wash:'#efdfbd',
    fieldMark:'On this adult, rusty shoulders give way to dark wings checkered with white. Narrow pale bands cross a long dark tail.'}
}

export const birds=station.birds.map((record,index)=>({
  ...record,...perches[record.code],rank:index+1,
  guide:'#birds/'+record.code,tour:tourPath(perches[record.code].area,'bird-'+record.code),
  reference:'https://www.allaboutbirds.org/guide/'+record.name.replaceAll(' ','_')+'/id'
}))
export type Species=typeof birds[number]
export const stationURL='https://app.birdweather.com/stations/'+station.id
export const count=(n:number)=>n.toLocaleString('en-US')
const date=(iso:string,options:Intl.DateTimeFormatOptions)=>
  new Date(iso+'T12:00:00Z').toLocaleDateString('en-US',{...options,timeZone:'UTC'})
const fullDate=(iso:string)=>date(iso,{year:'numeric',month:'short',day:'numeric'})
export const range=fullDate(station.start)+' – '+fullDate(station.end)
export const months=station.months.map(ym=>({
  label:date(ym+'-01',{month:'short',year:'numeric'}),missing:station.emptyMonths.includes(ym)
}))
