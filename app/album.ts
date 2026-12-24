import type {Feature,Specimen} from './model'

// Dated views are kept apart from December's walk records. A point marks
// the corresponding garden setting, never an image's camera position.
export const seasonalPlants:Specimen[]=[
  {id:'sunshine-mimosa',photo:'yard-owl-verge',zone:'M',x:321,y:1176,walk:'Apr 25, 2025',name:'Sunshine mimosa',latin:'Mimosa strigillosa',status:'Seen',native:true,
    source:'https://www.fnps.org/plant/mimosa-strigillosa',
    note:'Look below the owl. Pink powderpuffs rise on long stalks above a low carpet of feathery leaves. Each leaf divides again into paired rows of tiny leaflets.'},
  {id:'fruit-truss',zone:'M',x:259,y:1103,walk:'Mar 20, 2025',name:'Cherry tomatoes on wire',latin:'Solanum lycopersicum',status:'Seen',
    source:'https://plants.ces.ncsu.edu/plants/solanum-lycopersicum/',
    note:'The tomato stems hook over a rectangular wire panel tied to black posts. Lower clusters are green. Higher ones are yellow-orange and bright red.'},
  {id:'ripe-berry',zone:'T',x:325,y:1040,walk:'Apr 27, 2025',name:'Strawberry fruit',latin:'Fragaria sp.',status:'Seen',
    source:'https://gardeningsolutions.ifas.ufl.edu/plants/edibles/fruits/strawberries/',
    note:'A ripe red strawberry hangs over the pale lip on a thin stalk. Above it is a much smaller green berry. The tour shows both stages on the pale tower.'},
  {id:'white-cluster',zone:'H',x:474,y:316,walk:'May 24, 2025',name:'Giant milkweed',latin:'Calotropis gigantea',status:'Likely',
    source:'https://blogs.ifas.ufl.edu/orangeco/2021/02/28/giant-milkweed-a-big-milkweed-for-monarch-caterpillars/',
    note:'Clusters of waxy, star-shaped flowers open above pairs of thick, broad leaves beside the clay face. The shape of each small central crown would help confirm the species.'},
  {id:'purple-fans',zone:'L',x:691,y:255,walk:'Jun 3, 2025',name:'Blue walking iris',latin:'Neomarica caerulea',status:'Likely',
    source:'https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/walking-iris/',
    note:'Three large blue-violet outer segments frame a smaller, upright, striped center. The flowers rise out of broad, flat fans of leaves beside the dock. Several walking irises have blue forms.'},
  {id:'water-lily',zone:'L',x:720,y:108,walk:'Apr 20, 2025',name:'White water lily',latin:'Nymphaea sp.',status:'Seen',
    source:'https://plants.ces.ncsu.edu/plants/nymphaea/',
    note:'Pointed outer petals rest almost flat on the water. Shorter inner petals stand upright around yellow stamens. The white blooms sit among floating, deeply notched pads.'},
  {id:'moon-orchid',zone:'L',x:722,y:393,walk:'Apr 11, 2024',name:'Spotted Vanda orchid',latin:'Vanda sp.',status:'Likely',
    source:'https://www.aos.org/explore/vanda',
    note:'Broad, overlapping orange petals and sepals carry hundreds of burgundy freckles. The two ranks of strap leaves and hanging roots suggest a Vanda or a related hybrid.'},
  {id:'orange-rays',zone:'W',x:841,y:544,walk:'Nov 3, 2024',name:'Mexican sunflower',latin:'Tithonia rotundifolia',status:'Likely',
    source:'https://hort.extension.wisc.edu/articles/mexican-sunflower-tithonia-rotundifolia/',
    note:'Brilliant orange rays ring a yellow disk well above broad, roughly heart-shaped leaves. The tall branching stems rise just in front of the feeder.'}
]
export const seasonalFeatures:Feature[]=[
  {id:'loop-edge',zone:'T',x:336,y:984,walk:'Apr 23, 2024',name:'Looped path edging',
    note:'A row of low black semicircles separates the pavers from the planting below the vines. A shallow gray lamp stands at the corner.'},
  {id:'oak-feeder',zone:'T',x:408,y:812,walk:'Feb 4, 2024',name:'Wooden mesh feeder',
    note:'A square wire grid covers the upper half of a wooden board. Two short lines suspend it from a black hook near the oak and the flared trellis.'},
  {id:'stone-cluster',zone:'H',x:416,y:533,walk:'Oct 29, 2024',name:'Stones in the groundcover',
    note:'Small pebbles fill the gaps between broad, uneven stones on the path below the mossy trees. Low leafy mats crowd the mulched approach from both sides.'},
  {id:'frog',zone:'H',x:511,y:325,walk:'May 24, 2025',name:'Seated stone frog',
    note:'The frog sits cross-legged with both hands on its knees. Broad leaves and yellow flowers rise behind one shoulder in the lakeside planting.'},
  {id:'screen-pots',zone:'L',x:683,y:332,walk:'Apr 13, 2024',name:'Pots on the raised deck',
    note:'A rounded green planter and smaller dark pots sit behind the horizontal cables. Long, narrow leaves and dry stems spill across the rail.'},
  {id:'switch-post',zone:'L',x:748,y:248,walk:'Oct 10, 2024',name:'Gray box beside the dock',
    note:'A gray metal box is mounted partway up a timber post beside the dock. Pale pipes run down the post. The photo does not show where they lead.'},
  {id:'pot-circle',zone:'W',x:811,y:538,walk:'Apr 21, 2024',name:'Nursery pots around the trunks',
    note:'Black nursery pots of several sizes crowd the foot of the reddish multi-trunk tree. Long leaves grow in the fork beneath wisps of moss.'}
]
for(const item of [...seasonalFeatures,...seasonalPlants])item.walk='Garden album · '+item.walk
