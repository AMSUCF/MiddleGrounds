# Mapping Middle Grounds

## Sources

The December 2019 Hortus Oasis drawing supplies the house, pool, deck, shed, dock, driveway, lot outline and graphic scale. The annotated sketch names seven areas. The original drawing and planting schedule remain available in the map’s **2019 plan** view. The earlier illustration and source photographs are preserved under [reference](reference/) outside the published files.

Two portrait videos from December 22, 2026 supply the current evidence.

| Walk | Local recording | Coverage | Records |
| --- | --- | --- | --- |
| Front walk | `PXL_20261222_154520694.mp4` | Front border, driveway, street trees, raised beds and Trellis patio | [Front walk](../app/front-walk.json) |
| Garden loop | `PXL_20261222_152443256.mp4` | Side door, Habitat, bench, deck, dock, Woodland, Food Forest and return to the front border | [Garden loop](../app/garden-loop.json) |

Times in records are elapsed seconds in these files. The still may show a detail a few frames before or after the spoken name. The short film has its own timeline. Photographs are cropped from the recordings. The far shore, mulch and turf in the 3D tour use samples from these walks.

## Interpreting the map

| Area | Plants | Features | Landmarks used for placement |
| --- | ---: | ---: | --- |
| Japanese Garden | 7 | 8 | Front door, curve of the drive, heron, birdbath, square stones |
| Meadow | 9 | 4 | Sidewalk, oak verge, copper-colored beds |
| Trellis Garden | 12 | 10 | Pocket planters, paving, pale bed, steel trellis and side door |
| Habitat Garden | 10 | 10 | Fence, house windows, leaf bin, blue basin, grate and pool screen |
| Lakeside | 8 | 10 | Bench, deck stairs, landing, boardwalk, covered slip and ladder |
| Woodland | 10 | 9 | Boundary fence, pump, pole, blue line and rear corner of the pool screen |
| Food Forest | 8 | 5 | Nursery shelves, shed, banana, star fruit and vine arch |

A plant record describes a visible plant or group at a location. Repeated observations can share a name. **Identified** means the visible features or spoken identification support the displayed level, sometimes only a genus. **Likely ID** is tentative. **ID open** keeps a recognizable plant in the guide without assigning an unsupported botanical name. Native labels refer to the indicated species, including candidates where marked. An unmarked record carries no conclusion about origin.

The model uses the recorded sequence and positions relative to structures. A walking video does not determine individual stem counts, underground routes, exact heights or construction dimensions. The 2019 schedule includes proposals and optional vines. A plan match is supporting context. The current map shows a bench where a swing was proposed and puts the visible copper-colored beds by the Meadow. See the [infrastructure register](infrastructure.md) for what is known about water, light and drainage.

## Geometry

Coordinates use the upright source image. The origin is at upper left. X increases to the right and Y toward the street. The photographed scale is about 98 units per 20 feet. Folds and perspective limit its precision.

- The landscape artwork uses `(1400 − y, x − 100)` in a 1525 by 900 frame. Portrait display uses `(x − 100, y + 125)`.
- The tour uses `(x, height, y)` with the same drawing units. Figment follows the ground and descends two low risers to the dock. The pool enclosure, house and raised pool deck remain outside the walking route. The dock, steps and water levels are estimates.
- The two JSON files supply all pin locations, starting views, walks, current path curves, bed footprints and front paving. [Grounds](../app/tour/grounds.ts) defines boundaries and collision tests. [Structures](../app/tour/structures.ts) and [vegetation](../app/tour/vegetation.ts) describe the main forms. Small leaves and stems within groups use a repeatable distribution.
- Keep IDs stable. Set the source time, x, y, area, note, identification status and crop for each new observation. Crop is the normalized vertical center of the frame. A feature may reuse a photograph via its photo field. Use the same feature ID in both views.

## Checking the 3D tour against the walks

These are source times in the original recordings. Front refers to the 6:32 walk and Loop to the 20:06 circuit. The starts and individual camera stops are viewing positions for Figment. They are separate from plant and structure coordinates.

| Area | Footage | Details used for the model |
| --- | --- | --- |
| Japanese Garden | Front 0:00–2:11, Loop 19:34–20:05 | Lawn edging and canes below the heron, coontie and blue-green clumps, brick wall, mixed pavers, gravel joints and worn square stones |
| Meadow | Front 2:19–4:07 | Groundcover on the street side of the sidewalk, moss at the oak, grass plumes, ginger and rounded metal beds with mesh and irrigation |
| Trellis Garden | Front 4:08–6:30, Loop 0:00–0:54 | Offset planting pockets, loose hose across paving, trailing canopy, shoots in the pale elbow, flared steel frame and red trays at the side entry |
| Habitat Garden | Loop 0:54–4:42 | Nursery trays along the vinyl fence, open leaf bin, ferns, equipment, pale blue basin on a hoop base, silver fans and orange flower whorls |
| Lakeside | Loop 4:43–10:14 | Lattice seat, screen, raised deck and cable rails, threshold and lower boards, bend and single handrail, lift cables, swim ladder and corner bench |
| Woodland | Loop 10:15–15:18 | Bark and pine straw, low markers, flat hose beside the pots, pole guard, ti foliage, pump, metal fence and coils by the water |
| Food Forest | Loop 15:15–19:31 | Nursery racks, stacked pots, boards and soil bags at the shed, banana bract, fruit along branches, bare vines on the arch, rabbit and blueberries |

The plan constrains the house, water and walking area. The recordings show relative placement, foliage and visible surfaces. They do not supply a height survey, exact plant counts or a complete drainage diagram. The hose between glimpses is interpolated. Its purpose and endpoints are unconfirmed. Small plants, leaf litter and colors vary within repeatable groups.

[Front structures](../app/tour/front.ts), [edible plants](../app/tour/edible.ts), [lakeside structures](../app/tour/lakeside.ts) and [dock and water](../app/tour/lake.ts) contain the section-specific details. The background across the lake, bark and turf are sampled from the walks. The nearby cards use the original frames listed in the observation records.

## Rebuilding

Run these from the project root. Ordinary builds use the checked-in media.

| Command | Result |
| --- | --- |
| `node cartography/stills.mjs` | Extract public WebPs with FFmpeg from local originals. Append IDs to regenerate selected frames. |
| `node cartography/film.mjs` | Rebuild the silent highlights with FFmpeg. |
| `node cartography/register.mjs` | Rebuild the infrastructure register from the walk data. |
| `node cartography/draw.mjs --current` | Repaint the current overlay with Sharp. |
| `node cartography/draw.mjs --data` | Rebuild the historical schedule and groups from legend.txt and plot.mjs. |
| `node cartography/draw.mjs` | Rebuild the data, base and current art. A combined preview goes to outputs/v2. |
| `npm run check` | Check types, IDs, coordinates, image presence, original plan links and the register. |

Review any new photos and film cuts for people, addresses, signs and private information before adding them to the public directory. Use the local route check described in the [project README](../README.md) after geometry changes.
