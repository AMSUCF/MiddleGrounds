import {birds,type Perch,type Species} from '../birds/records'
import {tourPath} from '../model'

type Sighting=Perch & {code:string,name:string,scientific:string}
function visitor(s:Sighting){
  return {...s,kind:'pollinator' as const,guide:'#pollinators/'+s.code,tour:tourPath(s.area,'pollinator-'+s.code)}
}
// "length" is in cm. For the cranes it measures standing height, and for a
// flower visit it measures one insect, independent of the supporting plant.
// In the garden the flowers attach to stems that extend into the
// same planting beds as the surrounding foliage.
export const sprayAngle=(code:string)=>code==='banded'?.63:code==='tiger'?.811:0
export const bees=[
  visitor({code:'bumble',name:'Bumble bee',scientific:'Bombus sp.',
    area:'H',place:'White ray flowers',at:[443,10,462],start:[445,472],facing:0,length:1.7,
    ink:'#805011',wash:'#f6e7bd',fieldMark:'A black patch breaks up the straw-colored hairs on this bee’s back. Its legs bridge two yellow flower centers. Look through the smoky wingtips to see the dark, fuzzy abdomen.'}),
  visitor({code:'banded',name:'Banded bee',scientific:'Possibly Apis mellifera',
    area:'T',place:'Herb flowers',at:[357,16,931],start:[374,942],facing:.5,length:1.3,
    ink:'#764964',wash:'#f0dfe4',fieldMark:'A slender bee hangs from a spray of pale flowers. Light bands wrap around the tapered abdomen. The bands suggest a honey bee, but the view hides its face and much of the wing venation.'}),
  visitor({code:'pair',name:'Two bees on orange',scientific:'Species undetermined',
    area:'M',place:'Meadow border',at:[322,17,1166],start:[338,1165],facing:.25,length:1.9,
    ink:'#963c1a',wash:'#f8e0c7',fieldMark:'One bee stretches long legs across a petal, with smoky wings folded down its back. Its neighbor has a pale yellow collar and a broad, shiny black abdomen. Both feed on the same orange flower head. The photograph leaves their species unresolved.'})
]
export const butterflies=[
  visitor({code:'monarch',name:'Monarch',scientific:'Danaus plexippus',
    area:'M',place:'Orange zinnia',at:[335,12,1143],start:[341,1132],facing:.1,length:4.1,
    ink:'#8c441b',wash:'#f2e6c9',fieldMark:'Cream spots run along the dark wing margins. Look for the pale underside of the hindwing and the tiny amber beetle sharing the center of the zinnia.'}),
  visitor({code:'zebra',name:'Zebra Longwing',scientific:'Heliconius charithonia',
    area:'H',place:'Orange tubes under the leaves',at:[456,23,413],start:[478,367],facing:.65,length:3.5,
    ink:'#473929',wash:'#e4ead3',fieldMark:'Narrow bands of pale yellow cross very long, dark wings. The close-up catches the butterfly tucked behind leaves. A second view shows how the stripes line up across the open wings.'}),
  visitor({code:'gulf',name:'Gulf Fritillary',scientific:'Dione vanillae',
    area:'M',place:'Magenta zinnia',at:[275,11.2,1116],start:[286,1127],facing:.2,length:3.1,
    ink:'#a34822',wash:'#f4e5d8',fieldMark:'Three black-rimmed white marks break up the bright orange forewing. On the underside, long silver spots shine against copper and russet. Compare the yellow flower in November 2024 with the spent flower head in October 2026. Older guides call this butterfly Agraulis vanillae.'}),
  visitor({code:'spicebush',name:'Spicebush Swallowtail',scientific:'Papilio troilus',
    area:'H',place:'Red pentas',at:[356,16,724],start:[352,708],facing:.64,length:4.3,
    ink:'#33556b',wash:'#d9e7e1',fieldMark:'A powder-blue wash fans across the hindwings, just inside the pale spots and slender tails. In the July 2025 side view, a gap in the inner row of orange spots helps distinguish this visitor from a Black Swallowtail.'}),
  visitor({code:'peacock',name:'White Peacock',scientific:'Anartia jatrophae',
    area:'M',place:'Pink zinnia',at:[317,10,1158],start:[338,1165],facing:1.1,length:2.4,
    ink:'#7d5335',wash:'#d8e3d5',fieldMark:'A dark dot sits on each pale forewing and two smaller ones on each hindwing. A double row of brown and honey-colored crescents follows the scalloped edges.'}),
  visitor({code:'tiger',name:'Eastern Tiger Swallowtail',scientific:'Papilio glaucus',
    area:'T',place:'Red tubular flowers',at:[347,19,952],start:[350,987],facing:.65,length:4.6,
    ink:'#694627',wash:'#e0ebdd',fieldMark:'Black stripes taper across the yellow forewings. Look along the dark hindwing borders for blue scales, orange crescents and a single tail on each side.'})
]
export const pollinators=[...butterflies,...bees]
export const isButterfly=(a:Animal)=>butterflies.some(b=>b.code===a.code)

export type Visitor=typeof pollinators[number]
export type Animal=Species|Visitor
export const wildlife:Animal[]=[...birds,...pollinators]
export const isInsect=(a:Animal):a is Visitor=>'kind' in a
export const photographed=birds.filter(b=>b.hasPhoto)

type Frame=[id:string,alt:string]
const extraFrames:Record<string,Frame[]>={
  owl:[['owl-hollow','Owl peeking over the lip of an oak hollow'],['owl-verge','Owl by the pink powderpuffs along the pavement']],
  norcar:[['cardinal-tray','Cardinal on the black arm above the tray']],
  monarch:[['monarch-top','Open wings over the beetle'],['monarch-pink','Monarch feeding beside a pink zinnia']],
  zebra:[['zebra-open','Bands across the open wings']],
  gulf:[['gulf-silver','Silver underside against a spent flower'],['gulf-yellow','A Gulf Fritillary feeding on a yellow flower, its silvery wing spots in profile']],
  tiger:[['tiger-side','Stripes against a yellow flower']],
  spicebush:[['spicebush-side','Orange markings under the hindwing']]
}
export function photoFrames(a:Animal):Frame[]{
  if('hasPhoto' in a&&!a.hasPhoto)return []
  if(a.code==='sandhill')return [
    ['cranes-beds','Two cranes by a corrugated bed edged in white flowers'],
    ['sandhill','Three cranes foraging between the grass and sidewalk'],
    ['crane-pair','A pair of cranes standing on the front lawn']]
  return [[a.code,a.name+' in the garden'],...extraFrames[a.code]??[]]
}
