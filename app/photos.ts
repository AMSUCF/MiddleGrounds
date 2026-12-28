// Local calendar days, transcribed from the original stills and filmed walks.
// Key by the actual published crop. A plant, photograph and 3D stop need not
// share a name, and different views of a single subject can be years apart.
// The heron is an undated copy. Never substitute the import or export date.
const sessions: [string | null, string][] = [
  ['2021-10-31','yard-bumble'],
  ['2023-06-14','yard-gray yard-pied'],
  ['2023-06-16','yard-norcar'],
  ['2023-07-02','yard-grackle'],
  ['2023-12-02','yard-pigeon'],
  ['2024-02-04','oak-feeder'],
  ['2024-02-24','yard-banded'],
  ['2024-04-11','moon-orchid'],
  ['2024-04-13','screen-pots'],
  ['2024-04-21','pot-circle'],
  ['2024-04-23','loop-edge'],
  ['2024-04-27','tray-hooks yard-dove'],
  ['2024-07-17','yard-tiger-side'],
  ['2024-07-20','yellow-alder'],
  ['2024-08-20','arkin emperor garden-ginger myoga tagetes'],
  ['2024-09-13','culantro'],
  ['2024-10-05','stokes'],
  ['2024-10-10','switch-post'],
  ['2024-10-29','stone-cluster'],
  ['2024-11-03','orange-rays'],
  ['2024-11-16','yard-gulf-yellow'],
  ['2025-02-07','yard-tuftit'],
  ['2025-03-20','fruit-truss yard-owl-hollow'],
  ['2025-04-10','yard-owl'],
  ['2025-04-20','water-lily'],
  ['2025-04-25','yard-owl-verge'],
  ['2025-04-27','ripe-berry'],
  ['2025-05-01','yard-cardinal-tray'],
  ['2025-05-24','frog white-cluster'],
  ['2025-06-02','passionflower'],
  ['2025-06-03','purple-fans'],
  ['2025-06-04','scarlet-hibiscus yard-peacock'],
  ['2025-06-27','yard-carwre'],
  ['2025-07-04','goldenaster water-hyssop'],
  ['2025-07-07','beggarticks ticktrefoil yard-zebra-open'],
  ['2025-07-18','aquatic-milkweed'],
  ['2025-07-22','yard-spicebush-side'],
  ['2025-07-27','climbing-label hammock heath-aster stokes-tag'],
  ['2025-10-31','yard-pair'],
  ['2026-04-02','yard-cranes-beds'],
  ['2026-05-09','yard-crane-pair'],
  ['2026-07-19','yard-gulf yard-zebra'],
  ['2026-07-30','yard-monarch-pink'],
  ['2026-08-23','yard-monarch yard-monarch-top'],
  ['2026-09-23','yard-spicebush'],
  ['2026-10-22','yard-sandhill'],
  ['2026-10-25','yard-gulf-silver'],
  ['2026-11-15','yard-tiger'],
  ['2026-12-22',`
    arch back banana bank-leaves bath-nozzle bath-pepper beautyberry beds berries birdbath
    blue-pot boathouse box buddha camellia canopy-moss canopy-oak carambola cherry coil
    compost coontie coral-cup cream-pink cypress daisy dish dock dock-dog edge-grass
    equipment fan fence fern figure flower-fork flowering-hedge food-forest footway
    front-cover front-lines ginger goldenrod grate gray-hose guide habitat heron hoop hose
    irrigation ladder lakeside lamp landing lavender-buds lawn light lilyturf lines
    lion-whorls lobed mat meadow moss muhly mulch multi needles nose nursery oak oak-moss
    pads palmetto pathlight patio-lines pentas pepper pine pink-rays planter-face plumes
    porcelain-blue porterweed posts potting princess pump purple-stars rabbit racks
    red-pots rock rosemary rouge rush sage scarlet-stars screen screen-grass seat serrated
    service shoots shore-palm side-units sidewalk silver spike sprinkler stepping-stones
    steps stone-animal stone-post stones store strap tail terrace terrace-cycad threshold
    ti tomato tower tower-berries trailing trays trellis-lamp trellis-tap tub turf
    under-window verge vine vine-moss walk weeping white-rabbit white-spire whorls
    wood-fans woodland yaupon yellow-heads
  `],
  ['2026-12-23',`
    camellia-frog gargoyle walk-boathouse walk-bowl walk-camellia walk-canopy-oak
    walk-carambola walk-coontie walk-dish walk-dock walk-fan walk-figure walk-hoop
    walk-multi walk-pier walk-pine walk-potting walk-purple-stars walk-rock walk-screen
    walk-seat walk-steps walk-stone-cluster walk-stone-post walk-store walk-threshold
    walk-trays
  `],
  [null,'yard-heron']
]
export const photoDays = new Map<string, string | null>()
for (const [day, photos] of sessions) {
  for (const id of photos.trim().split(/\s+/)) {
    if (photoDays.has(id)) throw new Error('Duplicate photograph '+id)
    photoDays.set(id,day)
  }
}

// Use UTC for both reading and formatting a calendar day. A visitor's
// browser time zone should never turn a Florida morning into the day before.
const formats = {
  short: new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}),
  long: new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})
}
export function photoDate(id:string,style:keyof typeof formats='short'){
  const day=photoDays.get(id)
  return day ? formats[style].format(new Date(day+'T00:00:00Z')) : 'Date unknown'
}

// Record only what is visible in that frame. A label, a cone, a bud or a
// spent head by itself cannot establish a flowering date.
const evidence={
  'In bloom': `
    purple-stars walk-purple-stars camellia walk-camellia flowering-hedge camellia-frog
    sage daisy pink-rays pentas scarlet-stars buddha flower-fork needles tail lion-whorls
    princess red-pots spike berries rouge coral-cup cream-pink white-spire porterweed
    yard-owl-verge white-cluster purple-fans water-lily moon-orchid orange-rays
    aquatic-milkweed scarlet-hibiscus stokes yellow-alder passionflower
    yard-spicebush yard-spicebush-side yard-monarch yard-monarch-top yard-monarch-pink
    yard-zebra yard-gulf yard-gulf-yellow yard-tiger yard-tiger-side yard-peacock
    yard-bumble yard-banded yard-pair yard-cranes-beds`,
  'In bud': 'lavender-buds serrated',
  'Fruit and bud': 'banana',
  'In fruit': 'tomato pepper bath-pepper ripe-berry fruit-truss carambola walk-carambola beautyberry',
  'Seed pods': 'trailing',
  'Seed heads': 'muhly plumes',
  'Bracts': 'ginger lobed',
  'Spent flower': 'yard-gulf-silver',
  'Foliage': 'strap pads tower-berries yellow-heads'
}
export type Stage=keyof typeof evidence
export const stages=new Map<string,Stage>()
for (const label of Object.keys(evidence) as Stage[]) {
  for (const id of evidence[label].trim().split(/\s+/)) {
    if (stages.has(id)||!photoDays.get(id)) throw new Error('Check dated evidence for '+id)
    stages.set(id,label)
  }
}

export function bloomMonth(id:string){
  return stages.get(id)==='In bloom'?photoDays.get(id)?.slice(5,7):undefined
}
const keywords=new Map<string,string>()
export function photoKeywords(id:string){
  if(!keywords.has(id)){
    const full=photoDate(id,'long'),short=photoDate(id)
    keywords.set(id,[stages.get(id),full,short,photoDays.get(id),
      full.replace(/ \d+,/,''),short.replace(/ \d+,/,'')].join(' '))
  }
  return keywords.get(id)!
}

export const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December']
const calendarWords=new Set(monthNames.map(name=>name.toLowerCase()))

// Match all date and stage terms to the same frame. For example, a search for
// “pentas July 2025” should open the swallowtail visit, even in a new tab.
export function photoMatcher(month:string,query:string){
  const words=query.toLowerCase().split(/[\s,]+/).filter(Boolean)
  const dateTerm=(word:string)=>calendarWords.has(word)||/^\d/.test(word)
  return (views:{id:string,source?:string,alt?:string,visitor?:string}[],...fields:(string|undefined)[])=>{
    if(!words.length&&!month)return views[0]?.id
    const description=fields.join(' ').toLowerCase()
    const needed=words.filter(w=>dateTerm(w)||!description.includes(w)
      ||views.some(v=>v.visitor?.toLowerCase().includes(w)))
    return views.find(({id,source,alt,visitor})=>{
      const bloom=bloomMonth(id)
      if(month&&(!bloom||month!=='any'&&month!==bloom))return false
      if(!needed.length)return true
      const text=[photoKeywords(id),source,alt,visitor].join(' ').toLowerCase()
      return needed.every(w=>/^\d{1,2}$/.test(w)
        ?Number(w)===Number(photoDays.get(id)?.slice(-2))
        :text.includes(w))
    })?.id
  }
}
