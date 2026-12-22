# Middle Grounds

Middle Grounds is a public, read-only tour of a Florida native landscape. Visitors can browse the illustrated map, compare dated yard photographs with two December 2026 walks and explore in 3D as Figment, the tan Chihuahua seen in the recordings.

## Visit

- **Garden map** opens the seven areas. Select an area or zoom in for plant and structure pins. Use Layers to show either group or trace the two walks.
- **Plant guide** contains 76 plant observations and 66 garden features. The **2019 list** keeps proposed plantings separate. Records from the filmed walks have timestamps. Still photographs are marked separately. Several records let you switch between the close-up and the wider view from the walk.
- **Birds** has 15 interactive 3D models. **Station birds** covers seven owner-confirmed species. **Yard photos** pairs 11 portraits with garden photographs, including the Barred Owl and banded Rock Pigeon. The cardinal, wren and titmouse appear in both guides. The Sandhill Crane gallery includes the front lawn, sidewalk and copper beds. Three cranes walk and forage on the Meadow side of the garden.
- **Pollinators** shows six butterflies and four bees across nine flower visits. Open and fold the wings, rotate the model and compare additional views where available. The three bee visits retain their original identification notes. Choose **Find with Figment** to enter a close-up and **Walk with Figment** to return to the path.
- **3D tour** uses WebGL 2. Walk and turn with the arrow keys, WASD or the paw control. Hold Shift or toggle Run. Drag to orbit Figment, scroll to zoom, and use E or the nearby card to inspect a record. The area menu jumps to any garden. The miniature map opens the full plan.
- **Watch the walk** plays a 52-second silent edit from the two original recordings.

The land and building outlines follow the garden drawing. The footage supplies current features, path order and planting groups. The tour combines several seasons. The [dated album records](app/album.ts) distinguish earlier flowers, fruit and structures from what was visible in December. Tree sizes, positions, elevations, routes and Figment’s proportions are approximate. The model simplifies leaves and architecture. The stills provide the source detail.

See the [infrastructure register](cartography/infrastructure.md) for photographs and time references by area, and the [mapping notes](cartography/README.md) for provenance and editing instructions.

## Working with photographs

[The December crop script](cartography/closeups.mjs) covers the first set of close-ups and wildlife portraits. Use `node cartography/closeups.mjs` with the three original folders, the October crane photograph and the supplied crane attachment in `work/photo-review/cranes-beds.jpg`. The original camera files stay local. Sharp applies orientation and crops pixels before encoding the WebPs without camera metadata. The [Pages check](scripts/check-pages.mjs) rejects non-image WebP chunks, including EXIF and XMP, and trailing data. Builds on GitHub use the committed derivatives.

For the additional album photographs, compare stills across all source folders by file content, then check similar frames by eye. Exclude videos, photographs containing people or cats, uncertain yard locations and duplicate views. Keep separate angles only when they add evidence. The selection notes and originals stay local. Only the cropped WebPs are needed to build the tour.

[December close-ups](app/closeups.ts) follow the photographed sequence from the pier to the red side door. The [photo guide](app/wildlife/records.ts) distinguishes photographed individuals from station records. Placements, model dimensions and movement are illustrative. The earlier hanging feeders share the position of the December pole in Woodland. Photos without a clear connection to this yard are excluded.

Identification references include the [University of Florida bumble bee guide](https://ask.ifas.ufl.edu/publication/IN207) and Cornell Lab accounts for the [Barred Owl](https://www.allaboutbirds.org/guide/Barred_Owl/id), [Rock Pigeon](https://www.allaboutbirds.org/guide/Rock_Pigeon/id/), [Sandhill Crane](https://www.allaboutbirds.org/guide/Sandhill_Crane/id), [Little Blue Heron](https://www.allaboutbirds.org/guide/Little_Blue_Heron/id), [Mourning Dove](https://www.allaboutbirds.org/guide/mourning_dove/id/), [Common Grackle](https://www.allaboutbirds.org/guide/Common_Grackle/id), [Downy Woodpecker](https://www.allaboutbirds.org/guide/Downy_woodpecker/id) and [Brown-headed Cowbird](https://www.allaboutbirds.org/guide/brown-headed_cowbird/id). The last three are comparison species. All yard images come from the supplied photographs.

The [wing patterns](app/wildlife/wings.ts) follow the garden photographs. Identification checks used the Florida Museum accounts for the [Monarch](https://www.floridamuseum.ufl.edu/wildflowers/butterfly/monarch/), [Zebra Longwing](https://www.floridamuseum.ufl.edu/100-years/object/zebra-longwing/), [Gulf Fritillary](https://www.floridamuseum.ufl.edu/wildflowers/butterfly/gulf-fritillary/) and [Eastern Tiger Swallowtail](https://www.floridamuseum.ufl.edu/wildflowers/butterfly/tiger-swallowtail-eastern/), the UF/IFAS [Spicebush Swallowtail guide](https://ask.ifas.ufl.edu/publication/IN1107) and the [White Peacock account](https://www.butterfliesandmoths.org/node/5541) in Butterflies and Moths of North America.

## Birds and station records

The garden owner confirmed the seven most frequently detected species at [MiddleGrounds station 14976](https://app.birdweather.com/stations/14976). Confirmation applies to the species' presence in the garden. The sound detection totals come from automated identifications and can count one individual repeatedly. A month with no station records is marked as a gap. Bird activity, microphone uptime and changes to the surrounding soundscape can all affect these counts.

The saved [history](app/birds/station.json) covers June 15, 2025 through December 21, 2026 in America/New_York. To rebuild it with the [public BirdWeather API](https://app.birdweather.com/api/index.html), run `npm run birds:refresh` for the last completed day or `npm run birds:refresh -- 2026-12-21` for that cutoff. The script checks identity, limits records to the owner-confirmed list, and compares all monthly counts with the period totals before writing. Review changes and commit the JSON to update the Pages build. No account, recordings, microphone coordinates or API keys are needed. Only the **Last 24 hours** control contacts BirdWeather from the browser. It ranks just these seven species and leaves the saved history intact.

[Bird models](app/birds/model.ts) share the same plumage and postures in both views. Their reference links lead to the Cornell Lab's All About Birds identification guides. The small movements, individual plumages and [perches](app/birds/records.ts) illustrate each species. The station cannot locate a bird in the garden or identify its sex. Tour sizes use representative lengths and the plan's estimated scale. Portraits are enlarged individually.

### Hearing the garden

The seven [station recordings](public/calls) are short excerpts from BirdWeather station 14976. The [recording notes](app/birds/recordings.json) give the detection ID, local detection time, original soundscape URL and start and end offsets in seconds. Each excerpt was auditioned, filtered to reduce rumble and steady background noise, faded at the edges and levelled before encoding as mono MP3. Timing and pitch are preserved. Other wildlife can still be heard in the background. A detection is an automated species match. The individual heard in the recording may differ from the one illustrated.

The tour loads clips as Figment approaches the perches. Calls become audible within about 13 feet in plan view. The stereo balance follows the view, and close-ups center the sound. Use the speaker to turn calls on or off. If the browser requires interaction, walk or select **Enable sound**. **Listen** plays the current bird on demand. The guide also offers a standalone player. The models use the clip’s amplitude sampled every 25 milliseconds to approximate bill movements. Reduced motion leaves the birds still.

## Run locally

Use Node 24 with npm. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. During development, open `/cartography/verify.html` on that server to check route clearance and connectivity using the browser's own path geometry.

## Check and build

```sh
npm run lint
npm run check
npm run build
npm start -- --base /MiddleGrounds/
```

The last command previews the production files under the project path. Shareable links such as `#map/H/dish`, `#plants/coontie`, `#birds/sandhill`, `#tour/M/bird-sandhill`, `#pollinators/tiger`, `#birds/owl`, `#pollinators/pair` and `#tour/L/bird-fiscro` use hash navigation. Three.js loads when the tour or either wildlife guide opens. The public build is the contents of `dist/`.

## GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) checks and builds the site on pushes to `main` and on manual runs. In the repository’s **Settings → Pages → Build and deployment**, select **GitHub Actions** as the publishing source. See [GitHub’s publishing source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [custom workflows guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Only `dist/` goes into the Pages artifact. The build checks the public file list, relative asset URLs and the silent film. The site has no sign-in, journal, upload endpoint or database requirement. Historical schema files and hosting scaffolding are outside the deployed site. The build performs no operations on previous visitor data.

Keep the original phone videos, audio, transcripts and working files outside `public/`. The repository ignores root-level MP4 and MOV originals and the `work/` folder. Files committed to a public repository may be visible separately from the website.
