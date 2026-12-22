# Middle Grounds

Middle Grounds is a public, read-only tour of a Florida native landscape. Visitors can compare the garden with its 2019 Hortus Oasis plan, browse photographs from the two December 2026 walks and explore in 3D as Figment, the tan Chihuahua seen in the recordings.

## Visit

- **Garden map** opens the seven areas. Select an area or zoom in for plant and structure pins. Use Layers to show either group or trace the two walks. The 2019 plan has its own planting schedule.
- **Plant guide** contains 64 plant observations, including repeat sightings and plants awaiting identification. Garden features has 56 records. Each record includes a frame, a time in its original recording and links to the corresponding location.
- **3D tour** uses WebGL 2. Walk and turn with the arrow keys, WASD or the paw control. Hold Shift or toggle Run. Drag to orbit Figment, scroll to zoom, and use E or the nearby card to inspect a record. The area menu jumps to any garden. The miniature map opens the full plan.
- **Watch the walk** plays a 52-second silent edit from the two original recordings.

The land and building outlines follow the photographed plan. The footage supplies current features, path order and planting groups. Tree sizes, positions, elevations, routes and Figment’s proportions are approximate. The model simplifies leaves and architecture. The stills provide the source detail.

See the [infrastructure register](cartography/infrastructure.md) for photographs and time references by area, and the [mapping notes](cartography/README.md) for provenance and editing instructions.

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

The last command previews the production files under the project path. Shareable links such as `#map/H/dish`, `#plants/coontie` and `#tour/L` use hash navigation. Three.js loads when the tour opens. The public build is the contents of `dist/`.

## GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) checks and builds the site on pushes to `main` and on manual runs. In the repository’s **Settings → Pages → Build and deployment**, select **GitHub Actions** as the publishing source. See [GitHub’s publishing source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [custom workflows guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Only `dist/` goes into the Pages artifact. The build checks the public file list, relative asset URLs and the silent film. The site has no sign-in, journal, upload endpoint or database requirement. Historical schema files and hosting scaffolding are outside the deployed site. The build performs no operations on previous visitor data.

Keep the original phone videos, audio, transcripts and working files outside `public/`. The repository ignores root-level MP4 and MOV originals and the `work/` folder. Files committed to a public repository may be visible separately from the website.
