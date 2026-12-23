import type {Specimen} from './model'

// A legible plant label is evidence of a garden record on that date.
// It does not establish where the pot was planted, or that a later
// photograph shows the same individual. These entries have no map point.
export type AlbumPlant=Omit<Specimen,'zone'|'x'|'y'|'time'> & {
  zone?:undefined
  time?:undefined
  label?:boolean
}
const fnps='https://www.fnps.org/plant/'
const extension='https://plants.ces.ncsu.edu/plants/'
const edible='https://gardeningsolutions.ifas.ufl.edu/plants/edibles/vegetables/'
const summer='Aug 20, 2024',pots='Jul 27, 2025'
export const albumPlants:AlbumPlant[]=[
  {id:'aquatic-milkweed',walk:'Jul 18, 2025',label:true,name:'Aquatic milkweed',latin:'Asclepias perennis',native:true,status:'Seen',
    source:fnps+'asclepias-perennis',
    note:'The black marker identifies this milkweed. Follow the slender stems up to the small white flower clusters. A striped caterpillar clings to a narrow leaf just below the flowers.'},
  {id:'scarlet-hibiscus',walk:'Jun 4, 2025',name:'Scarlet hibiscus',latin:'Muenchhusia coccinea',native:true,status:'Seen',
    source:fnps+'muenchhusia-coccinea',
    note:'Five separate scarlet petals form a star around a long red column of stamens. The leaves below divide into slender, pointed lobes. Many garden guides use the name Hibiscus coccineus.'},
  {id:'stokes',walk:'Oct 5, 2024',name:'Stokes’ aster',latin:'Stokesia laevis',native:true,status:'Seen',
    source:fnps+'stokesia-laevis',
    note:'The lavender flower head has a pale center surrounded by a fringe of deeply divided florets. The strap-shaped leaves form a low rosette. Another photograph shows a nursery pot of this species the following summer.'},
  {id:'yellow-alder',walk:'Jul 20, 2024',name:'Yellow alder',latin:'Turnera ulmifolia',status:'Likely',
    source:'https://ask.ifas.ufl.edu/publication/fp593',
    note:'A bee rests on one of five broad yellow petals. Deeply impressed veins and saw-toothed leaves fit yellow alder. Other yellow-flowered species of Turnera are also cultivated in Florida.'},
  {id:'passionflower',walk:'Jun 2, 2025',name:'Purple passionflower vine',latin:'Passiflora sp.',status:'Seen',
    source:extension+'passiflora-incarnata/',
    note:'A ring of curling purple filaments surrounds five yellow anthers and three raised stigmas. A tendril coils beside the lobed leaves. Compare the native maypop in the linked guide. Cultivated hybrids can have similar purple flowers.'},
  {id:'arkin',walk:summer,label:true,name:'‘Arkin’ star fruit',latin:'Averrhoa carambola ‘Arkin’',status:'Seen',
    source:'https://ask.ifas.ufl.edu/publication/MG269',
    note:'The tag at the staked trunk reads “Arkin” carambola. The food forest walk shows the ridged green fruit of a carambola, but the fruit alone cannot establish the cultivar.'},
  {id:'myoga',walk:summer,label:true,name:'Japanese ginger',latin:'Zingiber mioga',status:'Seen',
    source:extension+'zingiber-mioga/',
    note:'Narrow, pointed leaves alternate along the upright shoot behind the handwritten label. Myoga is a different ginger from the one usually grown for its rhizomes.'},
  {id:'garden-ginger',walk:summer,label:true,name:'Culinary ginger',latin:'Zingiber officinale',status:'Seen',
    source:edible+'ginger/',
    note:'A new blade is beginning to unroll beside the black garden marker. The label gives the botanical name for common ginger. The broad leaves and red cones of the Meadow’s spiral ginger look quite different.'},
  {id:'emperor',walk:summer,label:true,name:'‘Emperor’ turmeric',latin:'Curcuma ‘Emperor’',status:'Seen',
    source:'https://gingerwoodnursery.com/product/curcuma-sp-emperor-variegated-hidden-ginger/',
    note:'Wide ivory streaks run out from the midrib of the folded green blades. The tag names the cultivar. This variegated ginger is also sold as ‘Emperor’ hidden ginger.'},
  {id:'tagetes',walk:summer,label:true,name:'Mexican tarragon',latin:'Tagetes lucida',status:'Seen',
    source:edible+'mexican-tarragon/',
    note:'The label names Tagetes lucida, a marigold with narrow leaves in opposite pairs. The thin shoots rise through the mulch behind the marker.'},
  {id:'culantro',walk:'Sep 13, 2024',label:true,name:'Culantro',latin:'Eryngium foetidum',status:'Seen',
    source:edible+'culantro/',
    note:'Long leaves with saw-toothed margins spread in a rosette across the pine straw. The partly covered tag reads culantro, also called sawtooth coriander.'},
  {id:'water-hyssop',walk:'Jul 4, 2025',label:true,name:'Water hyssop',latin:'Bacopa monnieri',native:true,status:'Likely',
    source:fnps+'bacopa-monnieri',
    note:'Small, fleshy leaves grow in pairs along the trailing stems. The tag reads water hyssop and Bacopa. Its last letters have faded, and no flowers are visible.'},
  {id:'goldenaster',walk:'Jul 4, 2025',label:true,name:'Maryland goldenaster',latin:'Chrysopsis mariana',native:true,status:'Seen',
    source:fnps+'chrysopsis-mariana',
    note:'The white marker below the new growth identifies this goldenaster. Sand still clings to the lower leaves. This July photograph shows the plant before flowering.'},
  {id:'ticktrefoil',walk:'Jul 7, 2025',label:true,name:'Florida ticktrefoil',latin:'Desmodium floridanum',native:true,status:'Seen',
    source:'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A491742-1',
    note:'The white marker names this small legume. Each leaf has three broad leaflets. Look at the foremost leaf to see how the larger end leaflet meets the pair below it.'},
  {id:'beggarticks',walk:'Jul 7, 2025',label:true,name:'Smallfruit beggarticks',latin:'Bidens mitis',native:true,status:'Seen',
    source:fnps+'bidens-mitis',
    note:'The long, narrow blades cross in pairs above the white label. The marker gives a species name for this young Bidens before its flowers open.'},
  {id:'stokes-tag',walk:pots,label:true,name:'Stokes’ aster in a nursery pot',latin:'Stokesia laevis',native:true,status:'Seen',
    source:fnps+'stokesia-laevis',
    note:'A rosette of fresh leaves rises just above the black pot. Its label gives the species. See the earlier flower photograph for the fringed lavender florets.'},
  {id:'hammock',walk:pots,label:true,name:'Hammock snakeroot',latin:'Ageratina jucunda',native:true,status:'Seen',
    source:fnps+'ageratina-jucunda',
    note:'Opposite, scallop-edged leaves rise from short stems in a one-gallon pot. The nursery label records the plant as hammock snakeroot.'},
  {id:'heath-aster',walk:pots,label:true,name:'Heath aster',latin:'Symphyotrichum ericoides',status:'Seen',
    source:extension+'symphyotrichum-ericoides/',
    note:'Here the nursery label provides the identification. A single spoon-shaped leaf hangs over the rolled rim among tufts of much narrower leaves.'},
  {id:'climbing-label',walk:pots,label:true,name:'Climbing aster nursery label',latin:'Ampelaster carolinianus',native:true,status:'Seen',
    source:fnps+'symphyotrichum-carolinianum',
    note:'The nursery used the name Symphyotrichum carolinianum. The label records the plant in July. The lakeside stems in the December walk are a separate, tentative sighting.'}
]
