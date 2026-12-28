# Mapping Middle Grounds

## Sources

The current garden illustration supplies the house, pool, deck, shed, dock, driveway, lot outline and graphic scale. The map and 3D tour use the same seven areas. The [reference folder](reference/) contains selected illustrations and planting notes. Keep the original plan sheets, source photographs and walkthrough videos local.

Two portrait videos from December 22, 2026 establish the current walking routes.

| Walk | Local recording | Coverage | Records |
| --- | --- | --- | --- |
| Front walk | `PXL_20261222_154520694.mp4` | Front border, driveway, street trees, raised beds and Trellis patio | [Front walk](../app/front-walk.json) |
| Garden loop | `PXL_20261222_152443256.mp4` | Side door, Habitat, bench, deck, dock, Woodland, Food Forest and return to the front border | [Garden loop](../app/garden-loop.json) |

Times in records are elapsed seconds in these files. The still may show a detail a few frames before or after the spoken name. Three December 23 dock photographs supply the far shore. The other December 23 photographs supply 27 new views and 15 texture samples including pine bark, needles, turf, timber, brick and wet stone. The checked-in WebPs contain only re-encoded pixels. The camera originals stay local.

## Interpreting the map

Counts include the walks, [December close-ups](../app/closeups.ts) and [dated album views](../app/album.ts). The album supplies eight mapped plant observations and seven features. The rest of the [plant photographs and labels](../app/album-plants.ts) add 19 guide records with no assigned coordinates. They are excluded from this table. A date records when something was photographed. The tour combines seasons, so flowers and fruit visible together in 3D may have appeared months apart.

| Area | Plants | Features | Landmarks used for placement |
| --- | ---: | ---: | --- |
| Japanese Garden | 7 | 9 | Front door, curve of the drive, heron, birdbath, square stones |
| Meadow | 11 | 4 | Sidewalk, oak verge, copper-colored beds |
| Trellis Garden | 13 | 13 | Two planting towers, three umbrella frames, five pale beds and red side door |
| Habitat Garden | 18 | 14 | Fence, house windows, leaf bin, blue basin, grate and pool screen |
| Lakeside | 11 | 12 | Bench, deck stairs, landing, boardwalk, covered slip and ladder |
| Woodland | 11 | 11 | Boundary fence, pump, pole, blue line and rear corner of the pool screen |
| Food Forest | 8 | 5 | Nursery shelves, potting table, shed passage, ramp, banana and vine arch |

A plant record describes a visible plant or group at a location. Repeated observations can share a name. **Identified** means visible features, a nursery label or the spoken identification support the displayed level, sometimes only a family or genus. **Likely ID** is tentative. **ID open** keeps a recognizable plant in the guide without assigning an unsupported botanical name. Native labels refer to the indicated species, including candidates where marked. An unmarked record carries no conclusion about origin.

The model uses the recorded sequence and positions relative to structures. A walking video does not determine individual stem counts, underground routes, exact heights or construction dimensions. The map follows the bench visible on the lakeside walk and places the copper-colored beds by the Meadow. See the [infrastructure register](infrastructure.md) for what is known about water, light and drainage.

## Front paths and work area

The earlier drawing locates the house corners, entrance, paving, shed and street frontage. The beds were placed from the overlapping yard photos and forward and reverse walks. The drawing gives an approximate scale. Camera angles, distances across the lawn and the extent of obscured beds are estimates.

- In the Meadow, follow the front walk from 3:03 to 4:31. Four copper beds stand at angles to the paving. Two wire grids frame the opening toward the towers and the bench. The black hose, pots and bin can move.
- In the Trellis Garden, compare 4:56 through 6:25 with the beginning of the garden loop. Six separate stones connect the terrace to the brick return beside the weeping tree. Three L-shaped beds surround the bases of the umbrellas. Two long beds run nearer the lawn. At the red door the short brick walk turns toward the drive. Five separate stones curve toward Habitat.
- At the shed, compare the garden loop around 15:24 and 16:48 with the December 23 views. The table stands on the pool end under the window. The passage runs between the house and the high back wall. The ramp projects from the opposite face below the double doors. The shed depth and roof slope follow the photographed siding, trim, windows and door proportions.

[Bed outlines](../app/tour/bed-layout.ts) keep the drawing, mesh, crops and walking clearances together. In the [local viewer](geometry.html#copper), use the six photo dividers to check the projected outlines and fixed points. [View checks](check-angles.mjs) measure distances to hand-marked points in the same crops at a common width of 640 pixels. This is a regression check on those views. It cannot establish physical dimensions or hidden geometry.

## Geometry

Coordinates use the upright source image. The origin is at upper left. X increases to the right and Y toward the street. The photographed scale is about 98 units per 20 feet. Folds and perspective limit its precision.

- The landscape artwork uses `(1400 − y, x − 100)` in a 1525 by 900 frame. Portrait display uses `(x − 100, y + 125)`.
- The tour uses `(x, height, y)` with the same drawing units. The [guided route](../app/tour/circuit.ts) follows the paths around the house. The flight from the walkable pool deck drops four risers to the turning platform. One more leads to a run of boards, then two steps lead down to a brick crossing. The last two drop from the lower boardwalk onto the dock. The interior of the house and the screened pool remain outside the walking area.
- The two JSON files supply the filmed stops, starting views, walks, current path curves, bed footprints and front paving. The two photo collections supply the other pins. [Grounds](../app/tour/grounds.ts) defines boundaries and collision tests. [Structures](../app/tour/structures.ts) and [vegetation](../app/tour/vegetation.ts) describe the main forms. Small leaves and stems within groups use a repeatable distribution.
- The height mesh follows the curved shore on both sides of the landing. It also includes the shallow Woodland and Habitat hollows, the rise at the oak roots and the drop toward the street. The paths, stems, animals and camera sample the same triangles. Dock boards, buildings and the pool deck have separate levels. Relative slopes follow visual evidence. No elevations have been surveyed.
- The [seasonal details](../app/tour/album.ts) include the wire tomato support, hook and mesh feeder, path hoops, stone frog, deck pots, dock box and low flowers along the verge. Some details come from older visits. In particular the timber-mounted box has visible pipes of unknown purpose.
- Keep IDs stable. Set the source time, x, y, area, note, identification status and crop for each new observation. Crop is the normalized vertical center of the frame. A feature may reuse a photograph via its photo field. Use the same feature ID in both views.

## Checking the 3D tour against the walks

These are source times in the original recordings. Front refers to the 6:32 walk and Loop to the 20:06 circuit. The starts and individual camera stops are viewing positions for Figment. They are separate from plant and structure coordinates.

| Area | Footage | Details used for the model |
| --- | --- | --- |
| Japanese Garden | Front 0:00–2:11, Loop 19:34–20:05 | Lawn edging and canes below the heron, paired coontie leaflets, blue-green clumps, the seated figure at 0:28, the carving against blue brick at 1:12, paired windows and offset gables at Loop 19:46, mixed pavers, gravel joints and worn square stones |
| Meadow | Front 2:19–4:07 | Groundcover on the street side of the sidewalk, moss at the oak, grass plumes, ginger and rounded metal beds with mesh and irrigation |
| Trellis Garden | Front 4:08–6:30, Loop 0:00–0:54 | Offset planting pockets, loose hose across paving, trailing canopy, shoots in the pale elbow, flared steel frame and red trays at the side entry |
| Habitat Garden | Loop 0:54–4:42 | Nursery trays along the vinyl fence, open leaf bin, ferns, equipment, pale blue basin on a hoop base, silver fans and orange flower whorls |
| Lakeside | Loop 4:43–10:14 | Lattice seat, screen, raised deck and cable rails, threshold and lower boards, bend and single handrail, lift cables, swim ladder and corner bench |
| Woodland | Loop 10:15–15:18 | Bark and pine straw, low markers, flat hose beside the pots, pole guard, ti foliage, pump, metal fence and coils by the water |
| Food Forest | Loop 15:15–19:31 | Nursery racks, stacked pots, boards and soil bags at the shed, banana bract, fruit along branches, the Grumichama nursery tag at 17:08, bare vines on the arch, rabbit and blueberries |

The garden outline constrains the house, water and walking area. The recordings show relative placement, foliage and visible surfaces. They do not supply a height survey, exact plant counts or a complete drainage diagram. The hose between glimpses is interpolated. Its purpose and endpoints are unconfirmed. Small plants, leaf litter and colors vary within repeatable groups.

[Front structures](../app/tour/front.ts), [window bed](../app/tour/window-bed.ts), [front wall](../app/tour/facade.ts), [carvings](../app/tour/stone.ts), [edible plants](../app/tour/edible.ts), [lakeside structures](../app/tour/lakeside.ts) and [dock and water](../app/tour/lake.ts) contain the section-specific details. The [bank](../app/tour/bank.ts), [overhead branches](../app/tour/canopy.ts) and [shed](../app/tour/shed.ts) use the additional views from December 23. The tall Buddha stands in the recess between the garage and the front window. The smaller carving cradling a bowl sits beside the camellias. The pavers end at the sidewalk, where a concrete apron continues to the curb.

## Rebuilding

Run these from the project root. Ordinary builds use the checked-in media.

| Command | Result |
| --- | --- |
| `node cartography/stills.mjs` | Extract public WebPs with FFmpeg from local originals. Append IDs to regenerate selected frames. |
| `node cartography/december.mjs` | Rebuild the selected December 23 photographs from local originals. |
| `node cartography/materials.mjs` | Project the reviewed surface patches onto tiles and prepare WebP textures. |
| `node cartography/foliage.mjs` | Extract two small sprays from the pine canopies for the outer twigs. |
| `node cartography/water.mjs` | Align the lake panorama and prepare the wet stone in the birdbath. |
| `node cartography/register.mjs` | Rebuild the infrastructure register from the walk data. |
| `node cartography/draw.mjs --current` | Repaint the current overlay with Sharp. |
| `node cartography/draw.mjs --data` | Export just the site geometry and area boundaries used by the map and tour. |
| `node cartography/draw.mjs` | Rebuild the data, base and current art. A combined preview goes to outputs/v2. |
| `npm run check` | Check types, IDs, coordinates, guided playback at all speeds, image presence, botanical references, station data, recordings and the register. |

Review any new photos for people, cats, addresses, signs and private information before adding them to the public directory. Use the local route check described in the [project README](../README.md) after geometry changes.
