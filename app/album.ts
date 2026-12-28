import type {Feature,Specimen} from './model'

// Dated views are kept apart from December's walk records. A point marks
// the corresponding garden setting, never an image's camera position.
export const seasonalPlants:Specimen[]=[
  {id:'sunshine-mimosa',photo:'yard-owl-verge',zone:'M',x:321,y:1241,walk:'Garden album',name:'Sunshine mimosa',latin:'Mimosa strigillosa',status:'Likely',native:true,
    source:'https://www.fnps.org/plant/mimosa-strigillosa',
    note:'Look below the owl. Pink powderpuffs rise above a low mat of feathery leaves. The creeping habit fits sunshine mimosa. A stem close-up would let us check for the hooked prickles of sensitivebrier.'},
  {id:'fruit-truss',zone:'M',x:309,y:1101,walk:'Garden album',name:'Cherry tomatoes on wire',latin:'Solanum lycopersicum',status:'Seen',
    source:'https://plants.ces.ncsu.edu/plants/solanum-lycopersicum/',
    note:'The tomato stems hook over a rectangular wire panel tied to black posts. Lower clusters are green. Higher ones are yellow-orange and bright red.'},
  {id:'ripe-berry',zone:'T',x:328,y:1076,walk:'Garden album',name:'Strawberry fruit',latin:'Fragaria sp.',status:'Seen',
    source:'https://gardeningsolutions.ifas.ufl.edu/plants/edibles/fruits/strawberries/',
    note:'A ripe red strawberry hangs over the pale lip on a thin stalk. Above it is a much smaller green berry. The tour shows both stages on the pale tower.'},
  {id:'white-cluster',zone:'H',x:474,y:316,walk:'Garden album',name:'Giant milkweed',latin:'Calotropis gigantea',status:'Likely',
    source:'https://blogs.ifas.ufl.edu/orangeco/2021/02/28/giant-milkweed-a-big-milkweed-for-monarch-caterpillars/',
    note:'Clusters of waxy, star-shaped flowers open above pairs of thick, broad leaves beside the clay face. A closer look at the crowns inside the flowers would help separate this plant from the similar Calotropis procera.'},
  {id:'purple-fans',zone:'L',x:691,y:255,walk:'Garden album',name:'Blue walking iris',latin:'Trimezia coerulea',status:'Likely',
    source:'https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/walking-iris/',
    note:'Blue-violet flowers rise above fans of leaves beside the dock. Three broad outer segments frame a striped center. An earlier name for this iris is Neomarica coerulea. Several walking irises have blue forms, so the species is tentative.'},
  {id:'water-lily',zone:'L',x:720,y:108,walk:'Garden album',name:'White water lily',latin:'Nymphaea sp.',status:'Seen',
    source:'https://plants.ces.ncsu.edu/plants/nymphaea/',
    note:'Pointed outer petals rest almost flat on the water. Shorter inner petals stand upright around yellow stamens. The white blooms sit among floating, deeply notched pads.'},
  {id:'moon-orchid',zone:'L',x:722,y:393,walk:'Garden album',name:'Spotted Vanda orchid',latin:'Vanda sp.',status:'Likely',
    source:'https://www.aos.org/explore/vanda',
    note:'Broad, overlapping orange petals and sepals carry hundreds of burgundy freckles. The two ranks of strap leaves and hanging roots suggest a Vanda or a related hybrid.'},
  {id:'orange-rays',zone:'W',x:841,y:544,walk:'Garden album',name:'Mexican sunflower',latin:'Tithonia rotundifolia',status:'Likely',
    source:'https://hort.extension.wisc.edu/articles/mexican-sunflower-tithonia-rotundifolia/',
    note:'Brilliant orange rays ring a yellow disk well above broad, roughly heart-shaped leaves. The tall branching stems rise just in front of the feeder.'}
]
export const seasonalFeatures:Feature[]=[
  {id:'loop-edge',zone:'T',x:402,y:915,walk:'Garden album',name:'Looped path edging',
    note:'A row of low black semicircles separates the pavers from the planting below the vines. A shallow gray lamp stands at the corner.'},
  {id:'oak-feeder',zone:'T',x:397,y:770,walk:'Garden album',name:'Wooden mesh feeder',
    note:'A square wire grid covers the upper half of a wooden board. Two short lines suspend it from a black hook near the oak and the flared trellis.'},
  {id:'stone-cluster',zone:'H',x:416,y:533,walk:'Garden album',name:'Stones in the groundcover',
    note:'Small pebbles fill the gaps between broad, uneven stones on the path below the mossy trees. Low leafy mats crowd the mulched approach from both sides.'},
  {id:'frog',zone:'H',x:511,y:325,walk:'Garden album',name:'Seated stone frog',
    note:'The frog sits cross-legged with both hands on its knees. The yellow flowers behind its shoulder were open on May 24, 2025.'},
  {id:'screen-pots',zone:'L',x:683,y:332,walk:'Garden album',name:'Pots on the raised deck',
    note:'A rounded green planter and smaller dark pots sit behind the horizontal cables. Long, narrow leaves and dry stems spill across the rail.'},
  {id:'switch-post',zone:'L',x:748,y:248,walk:'Garden album',name:'Gray box beside the dock',
    note:'A gray metal box is mounted partway up a timber post beside the dock. Pale pipes run down the post. The photo does not show where they lead.'},
  {id:'pot-circle',zone:'W',x:811,y:538,walk:'Garden album',name:'Nursery pots around the trunks',
    note:'Black nursery pots of several sizes crowd the foot of the reddish multi-trunk tree. Long leaves grow in the fork beneath wisps of moss.'}
]
