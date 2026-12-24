import {birds,type Perch,type Species} from '../birds/records'
import {tourPath} from '../model'

type Sighting=Perch & {code:string,name:string,scientific:string,date:string}
function visitor(s:Sighting){
  return {...s,kind:'pollinator' as const,guide:'#pollinators/'+s.code,tour:tourPath(s.area,'pollinator-'+s.code)}
}
// "length" is in cm. For the cranes it measures standing height, and for a
// flower visit it measures one insect, independent of the supporting plant.
// In the garden the flowers attach to stems that extend into the
// same planting beds as the surrounding foliage.
export const sprayAngle=(code:string)=>code==='banded'?.63:code==='tiger'?.811:0
export const bees=[
  visitor({code:'bumble',name:'Bumble bee',scientific:'Bombus sp.',date:'October 31, 2021',
    area:'H',place:'White ray flowers',at:[443,10,462],start:[445,472],facing:0,length:1.7,
    ink:'#805011',wash:'#f6e7bd',fieldMark:'A black patch breaks up the straw-colored hairs on this bee’s back. Its legs bridge two yellow flower centers. Look through the smoky wingtips to see the dark, fuzzy abdomen.'}),
  visitor({code:'banded',name:'Banded bee',scientific:'Likely a honey bee',date:'February 24, 2024',
    area:'T',place:'Herb flowers',at:[357,16,931],start:[374,942],facing:.5,length:1.3,
    ink:'#764964',wash:'#f0dfe4',fieldMark:'A slender bee hangs from a spray of pale flowers. Light bands wrap around the tapered abdomen. One amber wing catches the sun while the face disappears inside a blossom.'}),
  visitor({code:'pair',name:'Two bees on orange',scientific:'Species undetermined',date:'October 31, 2025',
    area:'M',place:'Meadow border',at:[322,17,1144],start:[338,1143],facing:.25,length:1.9,
    ink:'#963c1a',wash:'#f8e0c7',fieldMark:'One bee stretches long legs across a petal, with smoky wings folded down its back. Its neighbor has a pale yellow collar and a broad, shiny black abdomen. Both feed on the same orange flower head.'})
]
export const butterflies=[
  visitor({code:'monarch',name:'Monarch',scientific:'Danaus plexippus',date:'August 23, 2026',
    area:'M',place:'Orange zinnia',at:[335,12,1121],start:[341,1110],facing:.1,length:4.1,
    ink:'#8c441b',wash:'#f2e6c9',fieldMark:'Cream spots run along the dark wing margins. Look for the pale underside of the hindwing and the tiny amber beetle sharing the center of the zinnia.'}),
  visitor({code:'zebra',name:'Zebra Longwing',scientific:'Heliconius charithonia',date:'July 19, 2026',
    area:'H',place:'Orange tubes under the leaves',at:[456,23,413],start:[478,367],facing:.65,length:3.5,
    ink:'#473929',wash:'#e4ead3',fieldMark:'Narrow bands of pale yellow cross very long, dark wings. The close-up catches the butterfly tucked behind leaves. A second view shows how the stripes line up across the open wings.'}),
  visitor({code:'gulf',name:'Gulf Fritillary',scientific:'Agraulis vanillae',date:'July 19, 2026',
    area:'M',place:'Magenta zinnia',at:[282,11.2,1100],start:[271,1114],facing:.2,length:3.1,
    ink:'#a34822',wash:'#f4e5d8',fieldMark:'Three black-rimmed white marks break up the bright orange forewing. On the underside, long silver spots shine against copper and russet. Compare the November visit to the yellow flower with the October visit to a spent flower head.'}),
  visitor({code:'spicebush',name:'Spicebush Swallowtail',scientific:'Papilio troilus',date:'September 23, 2026',
    area:'H',place:'Red pentas',at:[356,16,724],start:[352,708],facing:.64,length:4.3,
    ink:'#33556b',wash:'#d9e7e1',fieldMark:'A powder-blue wash fans across the hindwings, just inside the pale spots and slender tails. The side view shows a gap in the inner row of orange marks.'}),
  visitor({code:'peacock',name:'White Peacock',scientific:'Anartia jatrophae',date:'June 4, 2025',
    area:'M',place:'Pink zinnia',at:[317,10,1136],start:[338,1143],facing:1.1,length:2.4,
    ink:'#7d5335',wash:'#d8e3d5',fieldMark:'A dark dot sits on each pale forewing and two smaller ones on each hindwing. A double row of brown and honey-colored crescents follows the scalloped edges.'}),
  visitor({code:'tiger',name:'Eastern Tiger Swallowtail',scientific:'Papilio glaucus',date:'November 15, 2026',
    area:'T',place:'Red tubular flowers',at:[347,19,952],start:[350,987],facing:.65,length:4.6,
    ink:'#694627',wash:'#e0ebdd',fieldMark:'Black stripes taper across the yellow forewings. Look along the dark hindwing borders for blue scales, orange crescents and a single tail on each side.'})
]
export const pollinators=[...butterflies,...bees]
export const isButterfly=(a:Animal)=>butterflies.some(b=>b.code===a.code)

export type Visitor=typeof pollinators[number]
export type Animal=Species|Visitor
export const wildlife:Animal[]=[...birds,...pollinators]
export const isInsect=(a:Animal):a is Visitor=>'kind' in a
export const photographed=birds.filter(b=>b.date)
export const taken=(a:Animal)=>a.date??'Yard photograph'

type Frame=[id:string,caption:string,alt:string]
const extraFrames:Record<string,Frame[]>={
  owl:[['owl-hollow','March 20, 2025','Owl peeking over the lip of an oak hollow'],['owl-verge','April 25, 2025','Owl by the pink powderpuffs along the pavement']],
  norcar:[['cardinal-tray','May 1, 2025','Cardinal on the black arm above the tray']],
  monarch:[['monarch-top','August 23, 2026','Open wings over the beetle'],['monarch-pink','July 30, 2026','Monarch feeding beside a pink zinnia']],
  zebra:[['zebra-open','July 7, 2025','Bands across the open wings']],
  gulf:[['gulf-silver','October 25, 2026','Silver underside against a spent flower'],['gulf-yellow','November 16, 2024','A Gulf Fritillary feeding on a yellow flower, its silvery wing spots in profile']],
  tiger:[['tiger-side','July 17, 2024','Stripes against a yellow flower']],
  spicebush:[['spicebush-side','July 22, 2025','Orange markings under the hindwing']]
}
export function photoFrames(a:Animal):Frame[]{
  if(a.code==='sandhill')return [
    ['cranes-beds','Beside the copper beds','Two cranes by a corrugated bed edged in white flowers'],
    ['sandhill',taken(a),'Three cranes foraging between the grass and sidewalk'],
    ['crane-pair','May 9, 2026','A pair of cranes standing on the front lawn']]
  return [[a.code,taken(a),a.name+' in the garden'],...extraFrames[a.code]??[]]
}
