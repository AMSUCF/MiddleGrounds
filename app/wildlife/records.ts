import {birds,type Perch,type Species} from '../birds/records'
import {tourPath} from '../model'

type Sighting=Perch & {code:string,name:string,scientific:string,date:string}
function visitor(kind:'bird'|'pollinator',s:Sighting){
  return {...s,kind,guide:'#'+kind+'s/'+s.code,tour:tourPath(s.area,kind+'-'+s.code)}
}
// "length" is in cm. For the cranes it measures standing height, and for a
// flower visit it measures one insect, independent of the supporting plant.
export const photoBirds=[
  visitor('bird',{code:'sandhill',name:'Sandhill Crane',scientific:'Antigone canadensis',date:'October 22, 2026',
    area:'M',place:'Front verge and copper beds',at:[340,0,1123],start:[357,1141],facing:0,length:112,
    ink:'#8c392d',wash:'#e4e6d8',fieldMark:'A pair walks beside the copper beds. In another visit, three cranes work the verge. Look for the red forehead, pale cheek and long, drooping feathers over the tail.'}),
  visitor('bird',{code:'owl',name:'Barred Owl',scientific:'Strix varia',date:'April 10, 2025',
    area:'M',place:'Grass at the oak edge',at:[327,0,1164],start:[325,1172],facing:2.867,length:46,
    ink:'#523d33',wash:'#e3e3d5',fieldMark:'A dark outline frames the pale face and deep brown eyes. Short white bars cross the wings. The photographs show an owl on the lawn, another view beside pink flowers and a small face peering from a tree hollow.'}),
  visitor('bird',{code:'pigeon',name:'Rock Pigeon',scientific:'Columba livia',date:'December 2, 2023',
    area:'J',place:'Roots at the front oak',at:[715,0,1017],start:[704,1007],facing:1.106,length:33,
    ink:'#35585b',wash:'#d9e6df',fieldMark:'Green and violet flash on the neck above a blue-gray breast. This visitor has a white patch at the bill and two different leg bands, one bright green and one blue.'}),
  visitor('bird',{code:'dove',name:'Mourning Dove',scientific:'Zenaida macroura',date:'April 27, 2024',
    area:'W',place:'Curved feeder arm',at:[786,41.27,495],start:[820,489],facing:.08,length:29,
    ink:'#78493d',wash:'#eee1d3',fieldMark:'Three doves balance on the black hooks. The side view shows a fine dark bill, a delicate blue eye ring, rosy feet and distinct black spots on a folded wing.'}),
  visitor('bird',{code:'heron',name:'Little Blue Heron',scientific:'Egretta caerulea',date:'Yard photograph',
    area:'J',place:'Front oak',at:[711,10.49,1025],start:[704,1007],facing:2.85,length:60,
    ink:'#42445e',wash:'#d8e5ec',fieldMark:'The plum-colored neck curves back into slate-blue shoulders. The bill is pale blue at the base and darkens sharply at the tip.'}),
  visitor('bird',{code:'grackle',name:'Grackle',scientific:'Quiscalus sp.',date:'July 2, 2023',
    area:'W',place:'Open feeder tray',at:[812.5,31.3,498.5],start:[828,510],facing:.38,length:30,
    ink:'#303047',wash:'#dfdfeb',fieldMark:'A pale iris stands out against the dark head. The long bill bends slightly at its tip. The light through the leaves makes the exact species hard to settle.'}),
  visitor('bird',{code:'pied',name:'Black-and-white visitor',scientific:'Possible Downy Woodpecker',date:'June 14, 2023',
    area:'W',place:'Green feeder',at:[786,27.2,500],start:[819,503],facing:-.21,length:16,
    ink:'#344235',wash:'#dde6d7',fieldMark:'White stripes across the head and spots on the dark wing are visible under the roof. The feeder hides the tail and part of the bill, so the species is uncertain.'}),
  visitor('bird',{code:'gray',name:'Gray feeder visitor',scientific:'Possible Brown-headed Cowbird',date:'June 14, 2023',
    area:'W',place:'Green feeder',at:[782.9,27.2,490],start:[819,481],facing:-3.12,length:19,
    ink:'#64554a',wash:'#e7e1d8',fieldMark:'The bird beside the dove has a pale gray head, a thick pointed bill and darker wings. The photo leaves the identification open.'})
]
export const bees=[
  visitor('pollinator',{code:'bumble',name:'Bumble bee',scientific:'Bombus sp.',date:'October 31, 2021',
    area:'H',place:'White ray flowers',at:[443,10,462],start:[445,472],facing:0,length:1.7,
    ink:'#805011',wash:'#f6e7bd',fieldMark:'A black patch breaks up the straw-colored hairs on this bee’s back. Its legs bridge two yellow flower centers. Look through the smoky wingtips to see the dark, fuzzy abdomen.'}),
  visitor('pollinator',{code:'banded',name:'Banded bee',scientific:'Likely a honey bee',date:'February 24, 2024',
    area:'T',place:'Herb flowers',at:[357,16,931],start:[374,942],facing:.5,length:1.3,
    ink:'#764964',wash:'#f0dfe4',fieldMark:'A slender bee hangs from a spray of pale flowers. Light bands wrap around the tapered abdomen. One amber wing catches the sun while the face disappears inside a blossom.'}),
  visitor('pollinator',{code:'pair',name:'Two bees on orange',scientific:'Species undetermined',date:'October 31, 2025',
    area:'M',place:'Meadow border',at:[322,17,1144],start:[338,1143],facing:.25,length:1.9,
    ink:'#963c1a',wash:'#f8e0c7',fieldMark:'One bee stretches long legs across a petal, with smoky wings folded down its back. Its neighbor has a pale yellow collar and a broad, shiny black abdomen. Both feed on the same orange flower head.'})
]
export const butterflies=[
  visitor('pollinator',{code:'monarch',name:'Monarch',scientific:'Danaus plexippus',date:'August 23, 2026',
    area:'M',place:'Orange zinnia',at:[335,12,1121],start:[341,1110],facing:.1,length:4.1,
    ink:'#8c441b',wash:'#f2e6c9',fieldMark:'Cream spots run along the dark wing margins. Look for the pale underside of the hindwing and the tiny amber beetle sharing the center of the zinnia.'}),
  visitor('pollinator',{code:'zebra',name:'Zebra Longwing',scientific:'Heliconius charithonia',date:'July 19, 2026',
    area:'H',place:'Orange tubes under the leaves',at:[456,23,413],start:[478,367],facing:.65,length:3.5,
    ink:'#473929',wash:'#e4ead3',fieldMark:'Narrow bands of pale yellow cross very long, dark wings. The close-up catches the butterfly tucked behind leaves. A second view shows how the stripes line up across the open wings.'}),
  visitor('pollinator',{code:'gulf',name:'Gulf Fritillary',scientific:'Agraulis vanillae',date:'July 19, 2026',
    area:'M',place:'Magenta zinnia',at:[282,11.2,1100],start:[271,1114],facing:.2,length:3.1,
    ink:'#a34822',wash:'#f4e5d8',fieldMark:'Three black-rimmed white marks break up the bright orange forewing. Fold the wings to see the silver patches photographed on a spent flower head in October.'}),
  visitor('pollinator',{code:'spicebush',name:'Spicebush Swallowtail',scientific:'Papilio troilus',date:'September 23, 2026',
    area:'H',place:'Red pentas',at:[356,16,724],start:[352,708],facing:.64,length:4.3,
    ink:'#33556b',wash:'#d9e7e1',fieldMark:'A powder-blue wash fans across the hindwings, just inside the pale spots and slender tails. The side view shows a gap in the inner row of orange marks.'}),
  visitor('pollinator',{code:'peacock',name:'White Peacock',scientific:'Anartia jatrophae',date:'June 4, 2025',
    area:'M',place:'Pink zinnia',at:[317,10,1136],start:[338,1143],facing:1.1,length:2.4,
    ink:'#7d5335',wash:'#d8e3d5',fieldMark:'A dark dot sits on each pale forewing and two smaller ones on each hindwing. A double row of brown and honey-colored crescents follows the scalloped edges.'}),
  visitor('pollinator',{code:'tiger',name:'Eastern Tiger Swallowtail',scientific:'Papilio glaucus',date:'November 15, 2026',
    area:'T',place:'Red tubular flowers',at:[347,19,952],start:[350,987],facing:.65,length:4.6,
    ink:'#694627',wash:'#e0ebdd',fieldMark:'Black stripes taper across the yellow forewings. Look along the dark hindwing borders for blue scales, orange crescents and a single tail on each side.'})
]
export const pollinators=[...butterflies,...bees]
export const isButterfly=(a:Animal)=>butterflies.some(b=>b.code===a.code)

export type Visitor=typeof pollinators[number]
export type Animal=Species|Visitor
export const wildlife:Animal[]=[...birds,...photoBirds,...pollinators]
export const isInsect=(a:Animal)=>'kind' in a&&a.kind==='pollinator'
export const photographed:Animal[]=[...photoBirds,...birds.filter(b=>['norcar','tuftit','carwre'].includes(b.code))]
export const photoGuide=(a:Animal)=>'count' in a?'#birds/photos-'+a.code:a.guide
export const taken=(a:Animal)=>'date' in a?a.date:a.code==='carwre'?'June 27, 2025':a.code==='norcar'?'June 16, 2023':'February 7, 2025'


type Frame=[id:string,caption:string,alt:string]
const extraFrames:Record<string,Frame[]>={
  owl:[['owl-hollow','March 20, 2025','Owl peeking over the lip of an oak hollow'],['owl-verge','April 25, 2025','Owl by the pink powderpuffs along the pavement']],
  norcar:[['cardinal-tray','May 1, 2025','Cardinal on the black arm above the tray']],
  monarch:[['monarch-top','August 23, 2026','Open wings over the beetle'],['monarch-pink','July 30, 2026','Monarch feeding beside a pink zinnia']],
  zebra:[['zebra-open','July 7, 2025','Bands across the open wings']],
  gulf:[['gulf-silver','October 25, 2026','Silver underside against a spent flower']],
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
