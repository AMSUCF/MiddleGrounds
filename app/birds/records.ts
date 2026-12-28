import station from './station.json'
import {front,tourPath} from '../model'
import {perchHeight,topRadius} from '../tour/bed-layout'
import {onArm,platformEdges} from './feeder'

// These are interpretive perches on existing geometry, never microphone locations.
// Positions are [x, height, z] in drawing units. The last pair is Figment's start.
export type Perch = {
  area:string, place:string, at:[number,number,number], facing:number, start:[number,number],
  length:number, ink:string, wash:string, fieldMark:string
}
// The pigeon and the raised bark ridges use the same contact point.
export const oakRoot:[number,number,number]=[714.688,1.236,1093.298]
// Keep the original gallery links even where the eBird code differs.
const perches:Record<string,Perch & {code?:string,date?:string}>={
  sancra:{code:'sandhill',date:'October 22, 2026',
    area:'M',place:'Front verge and copper beds',at:[340,0,1145],start:[357,1183],facing:0,length:112,
    ink:'#8c392d',wash:'#e4e6d8',fieldMark:'A pair walks beside the copper beds. In another visit, three cranes work the verge. Look for the red forehead, pale cheek and long, drooping feathers over the tail.'},
  brdowl:{code:'owl',date:'April 10, 2025',
    area:'M',place:'Grass at the oak edge',at:[327,0,1229],start:[325,1203],facing:2.867,length:46,
    ink:'#523d33',wash:'#e3e3d5',fieldMark:'A dark outline frames the pale face and deep brown eyes. Short white bars cross the wings. The photographs show an owl on the lawn, another view beside pink flowers and a small face peering from a tree hollow.'},
  rocpig:{code:'pigeon',date:'December 2, 2023',
    area:'J',place:'Roots at the front oak',at:oakRoot,start:[704,1069],facing:1.106,length:33,
    ink:'#35585b',wash:'#d9e6df',fieldMark:'Green and violet flash on the neck above a blue-gray breast. This visitor has a white patch at the bill and two different leg bands, one bright green and one blue.'},
  moudov:{code:'dove',date:'April 27, 2024',
    area:'W',place:'Curved feeder arm',at:onArm(795.609),start:[820,489],facing:.121,length:29,
    ink:'#78493d',wash:'#eee1d3',fieldMark:'Three doves balance on the black hooks. The side view shows a fine dark bill, a delicate blue eye ring, rosy feet and distinct black spots on a folded wing.'},
  libher:{code:'heron',date:'Yard photograph',
    area:'J',place:'Front oak',at:[711,10.49,1095],start:[704,1069],facing:2.85,length:60,
    ink:'#42445e',wash:'#d8e5ec',fieldMark:'The plum-colored neck curves back into slate-blue shoulders. The bill is pale blue at the base and darkens sharply at the tip.'},
  comgra:{code:'grackle',date:'July 2, 2023',
    area:'W',place:'Open feeder tray',at:[812.5,platformEdges.grackle.level,498.49],start:[828,510],facing:.38,length:30,
    ink:'#303047',wash:'#dfdfeb',fieldMark:'A pale iris stands out against the dark head. The long bill bends slightly at its tip. The tail is partly hidden. Both Common and Boat-tailed Grackles have been detected here.'},
  dowwoo:{code:'pied',date:'June 14, 2023',
    area:'W',place:'Green feeder',at:[786,platformEdges.pied.level,500.017],start:[819,503],facing:.897,length:16,
    ink:'#344235',wash:'#dde6d7',fieldMark:'White stripes across the head and spots on the dark wing are visible under the roof. The compact shape suggests a Downy, though the feeder hides the tail and much of the bill.'},
  bnhcow:{code:'gray',date:'June 14, 2023',
    area:'W',place:'Green feeder',at:[783.68,platformEdges.gray.level,490.041],start:[819,481],facing:-2.453,length:19,
    ink:'#64554a',wash:'#e7e1d8',fieldMark:'The bird beside the dove has a pale gray head, a thick pointed bill and darker wings. Its size beside the dove and stout bill suggest a female Brown-headed Cowbird.'},
  carwre:{date:'June 27, 2025',area:'H',place:'Twig by the path light',at:[455,15.612,449],facing:-.586,start:[445,472],
    length:13,ink:'#97471e',wash:'#f1dfbd',
    fieldMark:'A white eyebrow stands out against the warm brown head. Watch the short barred tail tilt up above the back.'},
  norcar:{date:'June 16, 2023',area:'J',place:'Stone basin',at:[688.94,11.25,924],facing:-1.28,start:[665,920],
    length:22,ink:'#ac3227',wash:'#f2dbcc',
    fieldMark:'This adult male has a pointed crest and a black mask around a stout orange-red bill. Females are warm brown with red on the wings and tail.'},
  fiscro:{area:'L',place:'Dock railing',at:[721.291,11.327,128],facing:1.32,start:[742,134],
    length:38,ink:'#364858',wash:'#d8e2df',
    fieldMark:'Look for a dark bill and a glossy black back. The short, nasal call is a better clue than size for telling a Fish Crow from an American Crow.'},
  rebwoo:{area:'M',place:'Oak trunk',at:[307.421,13,1254.77],facing:3.093,start:[325,1203],
    length:24,ink:'#953d2a',wash:'#e9e1c9',
    fieldMark:'Black and white bars cross the back. On this male the red crown runs down the nape. The faint blush low on the belly is much harder to spot.'},
  blujay:{area:'T',place:'Hanging basket frame',at:[front.umbrellas[0][0]+topRadius,perchHeight,front.umbrellas[0][1]],facing:-1.1,start:[385,831],
    length:28,ink:'#305d93',wash:'#d8e6ed',
    fieldMark:'Follow the black necklace up to the back of the crest. Black bars and bright white tips break up the blue of the wings and tail.'},
  tuftit:{date:'February 7, 2025',area:'W',place:'Curved feeder arm',at:onArm(808.41),facing:3.094,start:[821,480],
    length:15,ink:'#535f6d',wash:'#e8e3d6',
    fieldMark:'A little black patch sits just above the bill. Look below the folded gray wing for a wash of peach along the flank.'},
  reshaw:{area:'F',place:'Blue shed roof',at:[822.3,42.98,634],facing:2.03,start:[855,607],
    length:48,ink:'#894120',wash:'#efdfbd',
    fieldMark:'On this adult, rusty shoulders give way to dark wings checkered with white. Narrow pale bands cross a long dark tail.'}
}

export const birds=station.birds.map(record=>{
  const perch=perches[record.code],code=perch.code??record.code
  return {
    ...record,...perch,code,stationCode:record.code,
    tentativePhoto:['pied','gray','grackle'].includes(code),
    guide:'#birds/'+code,tour:tourPath(perch.area,'bird-'+code),
    reference:'https://www.allaboutbirds.org/guide/'+record.name.replaceAll(' ','_')+'/id'
  }
})
export type Species=typeof birds[number]
export const count=(n:number)=>n.toLocaleString('en-US')
const date=(iso:string,options:Intl.DateTimeFormatOptions)=>
  new Date(iso+'T12:00:00Z').toLocaleDateString('en-US',{...options,timeZone:'UTC'})
const fullDate=(iso:string)=>date(iso,{year:'numeric',month:'short',day:'numeric'})
export const range=fullDate(station.start)+' – '+fullDate(station.end)
export const months=station.months.map(ym=>({
  label:date(ym+'-01',{month:'short',year:'numeric'}),missing:station.emptyMonths.includes(ym)
}))
