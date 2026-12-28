import type {Feature,Specimen,GuideItem} from './model'

// The still sequence runs from the dock through Habitat to the red door.
// Positions interpolate between visible landmarks, never camera coordinates.
const walk='Garden photo'
export const closePlants:Specimen[]=[
  {id:'bath-pepper',zone:'H',x:434,y:548,walk,name:'Upright red pepper',latin:'Capsicum sp.',status:'Seen',
    source:'https://gardeningsolutions.ifas.ufl.edu/plants/edibles/vegetables/peppers/',
    note:'The short, conical peppers stand upright by the blue birdbath. Each glossy fruit sits in a tiny green cup where it meets the stalk.'},
  {id:'rouge',zone:'H',x:424,y:562,walk,name:'Rougeplant',latin:'Rivina humilis',status:'Likely',native:true,
    source:'https://www.fnps.org/plant/rivina-humilis',
    note:'A spray of tiny pink buds opens to four pale segments above pointed leaves. Red berries show through the foliage in the wider view, but the photo leaves their connection to the stem unclear.'},
  {id:'lavender-buds',zone:'H',x:403,y:630,walk,name:'Spiderwort buds',latin:'Tradescantia sp.',status:'Seen',
    source:'https://plants.ces.ncsu.edu/plants/tradescantia/',
    note:'A leaf-like bract cradles a cluster of lavender buds on pink stalks. Each unfolding bud shows three green sepals wrapped around the petals.'},
  {id:'coral-cup',zone:'H',x:413,y:667,walk,name:'Mauve mallow',latin:'Abutilon hulseanum',status:'Likely',native:true,
    source:'https://www.fnps.org/plant/abutilon-hulseanum',
    note:'The salmon-colored cup, velvety heart-shaped leaves and wheel of ribbed green fruit point to a native Indian mallow. A mature capsule would help confirm the species.'},
  {id:'cream-pink',zone:'H',x:365,y:691,walk,name:'Pink lantana',latin:'Lantana sp.',status:'Seen',
    source:'https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/lantana/',
    note:'Tiny pink tubes with gold throats pack into round flower heads above textured pairs of leaves. Several species and garden hybrids have this form.'},
  {id:'white-spire',zone:'H',x:366,y:779,walk,name:'Scorpionstail',latin:'Heliotropium angiospermum',status:'Likely',native:true,
    source:'https://www.flawildflowers.org/flower-friday-heliotropium-angiospermum/',
    note:'Follow the small white flowers to the bend at the tip of the stalk. The curved row of buds and deeply veined leaves suggest scorpionstail. A sharp view of the fruit would help confirm it.'},
  {id:'porterweed',zone:'H',x:358,y:797,walk,name:'Porterweed',latin:'Stachytarpheta sp.',status:'Seen',
    source:'https://www.floridamuseum.ufl.edu/wildflowers/flowers/blue-porterweed/',
    note:'Just a few violet flowers open at a time along each long, slender green spike. The leaves have deep veins and sharp teeth. The full growth habit would help distinguish Florida’s native porterweed from introduced relatives.'}
]
export const closeFeatures:Feature[]=[
  {id:'gargoyle',zone:'H',x:470,y:509,walk,name:'Gargoyle in the vines',
    note:'Look just outside the side screen. A pointed ear and a furrowed brow peek through the leaves. The little stone figure clasps a thin stem in one hand.'},
  {id:'camellia-frog',zone:'J',x:605,y:943,walk,name:'Frog under the camellia',
    note:'A low green frog rests in the mulch. In the December photograph, a pink camellia brushes its cheek, and a twig with bright berries crosses its head.'},
  {id:'planter-face',zone:'H',x:480,y:323,walk,name:'Terracotta face planter',
    note:'A large clay face with lowered eyelids and a rising rim sits in groundcover between the lakeside turn and the orange flower spikes.'},
  {id:'white-rabbit',zone:'T',x:397,y:804,walk,name:'White rabbit by the side door',
    note:'A pale, weathered rabbit holds both paws up to its face at the edge of the brick path. A second, brown rabbit sits by the arch across the garden.'},
  {id:'tray-hooks',zone:'W',x:786,y:495,walk:'Yard photo',name:'Hanging feeders',
    note:'Doves gather on curved black hooks above an open tray and a pale green roofed feeder. The tour groups the older feeder arrangement with the pole seen in Woodland in December. Its earlier position is approximate.'}
]
export const details:Record<string,string>={
  'blue-pot':'porcelain-blue',buddha:'flower-fork',tail:'lion-whorls',pentas:'scarlet-stars',dish:'bath-nozzle',hoop:'vine-moss'
}

// A second day of stills. Keep the earlier view available in each record.
export const decemberViews=new Set([
  'stone-post','figure','camellia','bowl','coontie','purple-stars','rock','canopy-oak','hoop','trays',
  'dish','stone-cluster','seat','pine','steps','threshold','screen','pier','dock','boathouse','fan',
  'multi','store','potting','carambola'
])

type View = {id:string,source:string,alt:string}
// A photograph can document both a visitor and a plant. Share the same
// image, date and links in both guides without inferring a new map point.
function visit(record:string,guide:string,frame:string,visitor:string,alt:string,source=visitor){
  return {record,id:'yard-'+frame,href:'#'+guide+'/'+frame,visitor,source,alt}
}
export const visits=[
  visit('sunshine-mimosa','birds/owl','owl-verge','Barred Owl','Pink powderpuffs in front of a Barred Owl'),
  visit('metal','birds/sandhill','cranes-beds','Sandhill Crane','Two Sandhill Cranes beside a copper bed spilling over with white flowers'),
  visit('pentas','pollinators/spicebush','spicebush','Spicebush Swallowtail','Spicebush Swallowtail at a cluster of red pentas'),
  visit('pentas','pollinators/spicebush','spicebush-side','Spicebush Swallowtail','The spotted underside of a swallowtail on red pentas'),
  visit('yellow-alder','pollinators/tiger','tiger-side','Eastern Tiger Swallowtail','Black and yellow wings above a yellow flower and sharply toothed leaves'),
  visit('yellow-alder','pollinators/gulf','gulf-yellow','Gulf Fritillary','Silver wing spots beside the yellow stamens and a small green fruit'),
  visit('zinnia','pollinators/peacock','peacock','White Peacock','White Peacock feeding on the yellow center of a pink zinnia'),
  visit('zinnia','pollinators/gulf','gulf','Gulf Fritillary','Gulf Fritillary spread across a magenta zinnia'),
  visit('zinnia','pollinators/monarch','monarch-pink','Monarch','Monarch over adjacent red and pink zinnias'),
  visit('zinnia','pollinators/monarch','monarch','Monarch','Monarch and amber beetle on an orange zinnia','Folded wings'),
  visit('zinnia','pollinators/monarch','monarch-top','Monarch','Orange zinnia and beetle below the monarch’s open wings','Open wings')
]
export function guidePath(item:GuideItem,id:string,context:'plants'|'map'='plants'){
  const base=context==='map'&&item.zone?'#map/'+item.zone:'#plants'
  return base+'/'+item.id+(id===viewsFor(item)[0].id?'':'/'+id)
}

// Primary photographs drive the catalog, map, model comparison and walk.
// Keep alternate evidence with the record without assigning it a new location.
export function viewsFor(item:GuideItem):View[]{
  const {id,name}=item
  const views:View[]=[]
  if(decemberViews.has(id))views.push({id:'walk-'+id,source:'Garden photo',alt:name})
  if(details[id])views.push({id:details[id],source:'Close-up',alt:name})
  const base=item.photo??id
  const related=visits.filter(v=>v.record===id)
  views.push(related.find(v=>v.id===base)??{id:base,source:item.walk,alt:name})
  views.push(...related.filter(v=>v.id!==base))
  return views
}
