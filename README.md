# Middle Grounds

Middle Grounds is a public, read-only tour of a Florida native landscape. Visitors can browse the illustrated map, compare dated yard photographs with the modeled garden and explore in 3D as Figment, the tan Chihuahua seen in the recordings.

## Visit

- **Garden map** opens the seven areas. Select an area or zoom in for plant and structure pins. Use Layers to show either group or trace the two walks.
- **Plant guide** has 99 plant records and 68 garden features. The map shows 79 plant records. Another 20 have photographs or labels without a reliable planting location. Filter by the month a bloom was photographed, search by name or date, or open a record to compare visits.
- **Birds** brings together 15 interactive models, station recordings and yard photographs for 11 species or possible matches. The Sandhill Crane gallery includes the front lawn, sidewalk and copper beds. Three cranes wander and forage on the Meadow side of the garden.
- **Pollinators** shows six butterflies and four bees across nine flower visits. Open and fold the wings, rotate the model and compare additional views where available. The three bee visits retain their original identification notes. Choose **Find with Figment** to enter a close-up and **Walk with Figment** to return to the path.
- **3D tour** uses WebGL 2. Walk and turn with the arrow keys, WASD or the paw control. Hold Shift or toggle Run. Drag to orbit, scroll or pinch to zoom, and use E or the nearby card to inspect a record. F opens Figment’s portrait with a choice of her two photographed harnesses. Select **Close-ups** for 71 detailed views of plants and garden objects. The area menu jumps to any garden. The miniature map opens the full map.
- [**Guided walk**](https://amsucf.github.io/MiddleGrounds/#tour/guided) follows Figment from the front door through all seven areas and back in about 13¼ minutes. The loop visits the 71 garden close-ups, 15 birds and nine pollinator encounters. Pause, skip a stop, scrub the timeline or set the pace to 1×, 1.5× or 2×. **All stops** lets you search by name, species or area. Open the stop card for photographs and notes. Choose **Free walk** or use the movement keys to take over on the spot.

The land and building outlines follow the garden drawing. Two local walks and the December 23 yard photos supply the current features, path order, stair layout and planting groups. The ground and wood surfaces use rectified samples from the garden. The camera follows the turns in the path, lets Figment take the steps one paw at a time and settles into a closer view at each stop. Dappled sunlight falls across the paths. Shallow focus picks out individual flowers and feather markings. The tour combines several seasons. The [dated album records](app/album.ts) distinguish earlier flowers, fruit and structures from what was visible in December. Tree sizes, positions, elevations, routes and Figment’s proportions are approximate. The model simplifies leaves and architecture. The stills provide the source detail.

The [guided walk review](cartography/walk-review.md) follows the garden in stop order and records what the pictures show and where the model uses estimates. See the [infrastructure register](cartography/infrastructure.md) for photographs and time references by area, and the [mapping notes](cartography/README.md) for provenance and editing instructions.

## Dates in the garden

The [photo calendar](app/photos.ts) covers 238 views, including frames from the walks. Of these, 237 have a capture date across 50 days from October 31, 2021 through December 23, 2026. The Little Blue Heron copy has no reliable date. The captions use the local day from the original photograph or recording. The files on the site contain no camera metadata.

The bloom filter covers 31 plant records with open flowers. Each month represents a photographed visit. Buds, spent heads, fruit and nursery labels are recorded separately. Try [pentas in July 2025](https://amsucf.github.io/MiddleGrounds/#plants/pentas/yard-spicebush-side), [pentas in September 2026](https://amsucf.github.io/MiddleGrounds/#plants/pentas/yard-spicebush) or the [zinnias](https://amsucf.github.io/MiddleGrounds/#plants/zinnia). The photos document individual days and may show different plants of the same kind.

When adding a view, record its day and any visible stage under the published image ID. Use the capture day only. Keep original files, location data and exact times private. [Record checks](cartography/check-records.mjs) verify date coverage, links between sightings, bloom searches and the scientific names used for comparison.

## Identification review

On December 28, 2026, we used the [iNaturalist MCP server](https://github.com/cvsouth/inaturalist-mcp) to check active names, taxonomic groups and similar species. We compared Florida records where available and reviewed the photographs locally. Searches used taxon names, public identifiers and a statewide filter. No garden photos or coordinates were sent to iNaturalist. The [reference list](app/taxa.ts) links 90 plant records, 15 birds and nine pollinator visits to 95 distinct taxa. The site uses public taxon links and works without the server.

An identification can be as broad as a genus or family. Of the plants, 54 are identified at the stated level, 36 are likely matches and nine remain open. A comparison link is independent of confidence. For example, the spotted orchid links to the genus *Vanda*, the banded bee links to a possible honey bee and the two bees on one flower link to bees as a group. The photos have no iNaturalist community identifications attached here.

Some references use different names. Compare [Kew’s walking iris](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A441647-1) with [UF/IFAS](https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/walking-iris/), [scarlet hibiscus at FNPS](https://www.fnps.org/plant/muenchhusia-coccinea) with [iNaturalist](https://www.inaturalist.org/taxa/163763), and the [Florida Museum’s Gulf Fritillary](https://www.floridamuseum.ufl.edu/exhibits/butterflies/gulf-fritillary/) with [iNaturalist](https://www.inaturalist.org/taxa/49150).

## Working with photographs

[The December crop script](cartography/closeups.mjs) covers the first set of close-ups and wildlife portraits. Use `node cartography/closeups.mjs` with the three original folders, the October crane photograph and the supplied crane attachment in `work/photo-review/cranes-beds.jpg`. The original camera files stay local. Sharp applies orientation and crops pixels before encoding the WebPs without camera metadata. The [Pages check](scripts/check-pages.mjs) rejects non-image WebP chunks, including EXIF and XMP, and trailing data. Builds on GitHub use the committed derivatives.

For the additional album photographs, compare stills across all source folders by file content, then check similar frames by eye. Exclude videos, photographs containing people or cats, uncertain yard locations and duplicate views. Keep separate angles only when they add evidence. The selection notes and originals stay local. Only the cropped WebPs are needed to build the tour.

[December close-ups](app/closeups.ts) follow the photographed sequence from the pier to the red side door. The [photo guide](app/wildlife/records.ts) distinguishes photographed individuals from station records. Placements, model dimensions and movement are illustrative. The earlier hanging feeders share the position of the December pole in Woodland. Photos without a clear connection to this yard are excluded.

Identification references include the [University of Florida bumble bee guide](https://ask.ifas.ufl.edu/publication/IN207) and Cornell Lab accounts for the [Barred Owl](https://www.allaboutbirds.org/guide/Barred_Owl/id), [Rock Pigeon](https://www.allaboutbirds.org/guide/Rock_Pigeon/id/), [Sandhill Crane](https://www.allaboutbirds.org/guide/Sandhill_Crane/id), [Little Blue Heron](https://www.allaboutbirds.org/guide/Little_Blue_Heron/id), [Mourning Dove](https://www.allaboutbirds.org/guide/mourning_dove/id/), [Common Grackle](https://www.allaboutbirds.org/guide/Common_Grackle/id), [Downy Woodpecker](https://www.allaboutbirds.org/guide/Downy_woodpecker/id) and [Brown-headed Cowbird](https://www.allaboutbirds.org/guide/brown-headed_cowbird/id). The last three are comparison species. All yard images come from the supplied photographs.

The [botanical review](app/album-plants.ts) uses photographed nursery labels, visible features, spoken names and comparative references, including the [Florida Native Plant Society](https://www.fnps.org/plants), [UF/IFAS](https://gardeningsolutions.ifas.ufl.edu/) and [NC State Extension](https://plants.ces.ncsu.edu/). A label records the plant’s name on that date. It does not prove later establishment in a particular bed. Native origin is recorded separately from certainty of identification.

The [wing patterns](app/wildlife/wings.ts) follow the garden photographs. The close models [fit visible portions of the yard photos to moving wing surfaces](app/wildlife/wing-samples.ts). Painted details fill in the margins and faces hidden from the camera. Identification checks used the Florida Museum accounts for the [Monarch](https://www.floridamuseum.ufl.edu/wildflowers/butterfly/monarch/), [Zebra Longwing](https://www.floridamuseum.ufl.edu/100-years/object/zebra-longwing/), [Gulf Fritillary](https://www.floridamuseum.ufl.edu/wildflowers/butterfly/gulf-fritillary/) and [Eastern Tiger Swallowtail](https://www.floridamuseum.ufl.edu/wildflowers/butterfly/tiger-swallowtail-eastern/), the UF/IFAS [Spicebush Swallowtail guide](https://ask.ifas.ufl.edu/publication/IN1107) and the [White Peacock account](https://www.butterfliesandmoths.org/node/5541) in Butterflies and Moths of North America.

## Birds and station records

BirdWeather recorded sound matches in the garden for all 15 birds. Each detection is an automated suggestion. Multiple detections can come from one individual. A month with no station records is marked as a gap. Bird activity, microphone uptime and changes to the surrounding soundscape can all affect these counts. A sound match supports the presence of a species in the vicinity. It cannot authenticate a photograph, locate a particular bird or identify the individual in the picture. The Rock Pigeon and Little Blue Heron clips have particularly sparse support and are marked tentative.

The [monthly counts](app/birds/station.json) cover June 15, 2025 through December 21, 2026. The guide compares all months or one month at a time from the saved data. Visitors can listen and explore without connecting to the station.

To refresh the counts locally, set `BIRDWEATHER_STATION_ID` in your shell or in the ignored `.env.birds.local` file. Run `npm run birds:refresh` for the last completed day or `npm run birds:refresh -- 2026-12-21` for that cutoff. The script checks the species list and monthly totals before saving the counts. Review the JSON before committing. Keep station links, recording IDs, exact times and source notes local. The site and Pages build need no station configuration.

[Bird models](app/birds/model.ts) share the same plumage and postures in both views. Their reference links lead to the Cornell Lab's All About Birds identification guides. The small movements, individual plumages and [perches](app/birds/records.ts) illustrate each species. The station cannot locate a bird in the garden or identify its sex. Tour sizes use representative lengths and the plan's estimated scale. Portraits are enlarged individually.

### Hearing the garden

The 15 [bird calls](public/calls) are short excerpts recorded in the garden with BirdWeather. The [playback data](app/birds/recordings.json) includes the month, clip duration and sound levels for the animation. Each excerpt was auditioned, filtered to reduce rumble and steady background noise, faded at the edges and levelled before encoding as mono MP3. Timing and pitch are preserved. Other wildlife can still be heard in the background. A detection is an automated species match. The individual heard in the recording may differ from the one illustrated.

The tour loads clips as Figment approaches the perches. Calls become audible within about 14 feet in plan view. The stereo balance follows the view, and close-ups center the sound. Use the speaker to turn calls on or off. If the browser requires interaction, walk or select **Enable sound**. **Listen** plays the current bird on demand. The guide also offers a standalone player. The models use the clip’s amplitude sampled every 25 milliseconds to approximate bill movements. Reduced motion leaves the birds still.

## Run locally

Use Node 24 with npm. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. During development, use these pages on that server. They stay outside the public build.

- `/cartography/player.html` checks the live controls against the scene at five fixed phone, tablet and desktop sizes.
- `/cartography/verify.html` checks walking routes, guided playback, photo URLs, perch audio, moving cranes and connected stops.
- `/cartography/geometry.html` opens fixed views of the raised beds, paths, side door and shed. Drag the divider across a photo to check how the model lines up with the yard. Use the arrow keys to move between views.
- `/cartography/contact.html` renders stops, transitions and views along the path. Select **Photo pairs** to compare the same subjects in the tour and the approved yard photographs. Click a render to enlarge it. Check **Portrait** to repeat the comparison on a narrow screen. **Check sightlines** samples how much of Figment is visible along the path. **Profile playback** measures frame times on a selection of transitions.
- `/cartography/models.html` checks model geometry, camera positions, guide links, focus, moving shadows, foot contact, plant roots at the paving, wildlife geometry transferred from the worker and render cost by area.
- `/cartography/portraits.html` shows the character poses and both harnesses for side-by-side inspection.

## Check and build

```sh
npm run lint
npm run check
npm run build
npm start -- --base /MiddleGrounds/
```

The last command previews the production files under the project path. Shareable links such as `#tour/guided`, `#map/H/dish`, `#plants/coontie`, `#tour/H/figment`, `#pollinators/gulf/gulf-yellow`, `#birds/sandhill`, `#tour/M/bird-sandhill`, `#pollinators/tiger`, `#birds/owl`, `#pollinators/pair` and `#tour/L/bird-fiscro` use hash navigation. Three.js loads when the tour or either wildlife guide opens. The public build is the contents of `dist/`.

## GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) checks and builds the site on pushes to `main` and on manual runs. In the repository’s **Settings → Pages → Build and deployment**, select **GitHub Actions** as the publishing source. See [GitHub’s publishing source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [custom workflows guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Only `dist/` goes into the Pages artifact. The build checks the public file list, relative asset URLs and image metadata. It rejects video files. The site has no sign-in, journal, upload endpoint or database requirement. Historical schema files and hosting scaffolding are outside the deployed site. The build performs no operations on previous visitor data.

Keep the original phone videos, audio, transcripts and working files outside `public/`. The repository ignores root-level MP4 and MOV originals and the `work/` folder. Files committed to a public repository may be visible separately from the website.
