import type {Feature,Specimen} from './model'

// The still sequence runs from the dock through Habitat to the red door.
// Positions interpolate between visible landmarks, never camera coordinates.
const walk='Garden photo'
export const closePlants:Specimen[]=[
  {id:'bath-pepper',zone:'H',x:434,y:548,walk,name:'Upright red fruit',latin:'Capsicum sp.',status:'Likely',
    note:'Small glossy fruits point upward beside the blue birdbath. The photograph shows smooth, pointed leaves and several fruits at different stages.'},
  {id:'lavender-buds',zone:'H',x:403,y:630,walk,name:'Lavender buds',latin:'',status:'Open',
    note:'Pale purple buds hang on short stems in a loose circle among long, narrow leaves. Most of the flowers were still closed.'},
  {id:'coral-cup',zone:'H',x:413,y:667,walk,name:'Coral cup flower',latin:'',status:'Open',
    note:'On the approach to the leaf bin, a coral-colored cup surrounds a golden center. A ribbed green bud sits just above it.'},
  {id:'cream-pink',zone:'H',x:365,y:691,walk,name:'Pink flower clusters',latin:'Lantana sp.',status:'Likely',
    note:'Small pink flowers with gold throats form round clusters above textured opposite leaves. The close-up leaves the species open.'},
  {id:'white-spire',zone:'H',x:366,y:779,walk,name:'White flower spikes',latin:'',status:'Open',
    note:'A narrow spike carries tiny white flowers above deeply textured green leaves near the stepping stones. The buds at the tip are still closed.'}
]
export const closeFeatures:Feature[]=[
  {id:'planter-face',zone:'H',x:480,y:323,walk,name:'Terracotta face planter',
    note:'A large clay face with lowered eyelids and a rising rim sits in groundcover between the lakeside turn and the orange flower spikes.'},
  {id:'white-rabbit',zone:'T',x:412,y:838,walk,name:'White rabbit by the side door',
    note:'A pale, weathered rabbit holds both paws up to its face at the edge of the brick path. A second, brown rabbit sits by the arch across the garden.'},
  {id:'tray-hooks',zone:'W',x:786,y:495,walk:'Yard photo · Apr 27, 2024',name:'Hanging feeders',
    note:'Doves gather on curved black hooks above an open tray and a pale green roofed feeder. The tour groups the older feeder arrangement with the pole seen in Woodland in December. Its earlier position is approximate.'}
]
export const details:Record<string,string>={
  'blue-pot':'porcelain-blue',buddha:'flower-fork',tail:'lion-whorls',pentas:'scarlet-stars',dish:'bath-nozzle',hoop:'vine-moss'
}
