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
export const pollinators=[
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
export type Visitor=typeof pollinators[number]
export type Animal=Species|Visitor
export const wildlife:Animal[]=[...birds,...photoBirds,...pollinators]
export const isInsect=(a:Animal)=>'kind' in a&&a.kind==='pollinator'
export const photographed:Animal[]=[...photoBirds,...birds.filter(b=>b.code==='norcar'||b.code==='tuftit')]
export const photoGuide=(a:Animal)=>'count' in a?'#birds/photos-'+a.code:a.guide
export const taken=(a:Animal)=>'date' in a?a.date:a.code==='norcar'?'June 16, 2023':'February 7, 2025'
