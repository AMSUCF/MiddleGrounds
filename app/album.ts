import type {Feature,Specimen} from './model'

// Dated views are kept apart from December's walk records. A point marks
// the corresponding garden setting, never an image's camera position.
export const seasonalPlants:Specimen[]=[
  {id:'fruit-truss',zone:'M',x:259,y:1103,walk:'Mar 20, 2025',name:'Cherry tomatoes on wire',latin:'Solanum lycopersicum',status:'Seen',
    note:'The tomato stems hook over a rectangular wire panel tied to black posts. Lower clusters are green. Higher ones are yellow-orange and bright red.'},
  {id:'ripe-berry',zone:'T',x:361,y:1045,walk:'Apr 27, 2025',name:'Strawberry fruit',latin:'Fragaria sp.',status:'Seen',
    note:'A ripe red strawberry hangs over the pale lip on a thin stalk. Above it is a much smaller green berry. The tour shows both stages on the pale tower.'},
  {id:'white-cluster',zone:'H',x:474,y:316,walk:'May 24, 2025',name:'White clusters by the clay face',latin:'',status:'Open',
    note:'Round clusters of white flowers sit just above broad, leathery leaves. The face planter and two pine trunks mark this turn toward the lake.'},
  {id:'purple-fans',zone:'L',x:691,y:255,walk:'Jun 3, 2025',name:'Purple flowers by the dock',latin:'',status:'Open',
    note:'Wide fans of sword-shaped leaves arch over the brick edging. The purple flowers have three broad outer petals around a smaller striped center.'},
  {id:'water-lily',zone:'L',x:720,y:108,walk:'Apr 20, 2025',name:'White water lily',latin:'Nymphaea sp.',status:'Likely',
    note:'The outer petals lie nearly flat on the water. The inner petals stand up around a yellow center. The April view shows white flowers scattered among the notched floating leaves.'},
  {id:'moon-orchid',zone:'L',x:722,y:393,walk:'Apr 11, 2024',name:'Spotted orange orchid',latin:'',status:'Open',
    note:'A hanging plant inside the pool screen carries orange flowers freckled with burgundy. Strap-shaped leaves spread below them, with bare roots dropping from the plant.'},
  {id:'orange-rays',zone:'W',x:841,y:544,walk:'Nov 3, 2024',name:'Orange flowers near the feeder',latin:'',status:'Open',
    note:'Orange ray flowers rise above broad pointed leaves. The red tray and black baffle are visible behind them, with banana leaves beyond.'}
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
