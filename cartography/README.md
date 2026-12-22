# Salter Garden Atlas

## Rebuilding the plan

Work from the repository root. The checked-in illustration is generated, so ordinary site builds do not require regeneration. For changes to legend rows or metadata only, run `node cartography/draw.mjs --data`. For a complete repaint run `node cartography/draw.mjs`. The artwork uses the installed Sharp dependency and deterministic paths and colors. Keep the default detail level of 3 for the released plan.

- `legend.txt` is a pipe-delimited transcription of the December 2019 Hortus Oasis legend. An empty quantity means none was specified. A question mark marks an obscured quantity and v marks the separate optional vine list. Common spelling has been normalized. The supplied photographs are authoritative for checking unclear text.
- `plot.mjs` holds horizontal geometry, zones, features, approximate planting symbols and plant group identifiers. Preserve IDs when adjusting the geometry. If a previously mapped group moves, retain its existing string ID instead of deriving a fresh one from the new position. Append new symbols to existing groups so their ordinal suffixes remain stable.
- `draw.mjs` writes the atlas data and paints registered artwork. Plant symbols and colors suggest a landscape plan. Additional canopy, blooms and grasses represent habitat texture only. The reference drawing layer uses a cropped photograph and the same coordinate transform.
- `app/model.ts` builds independent CSV and JSON exports. Geometry, plant groups and observed plants are separate. A repeated field observation shares its track key with earlier observations of that living plant. Changing the historical plant schedule should not overwrite observations. Photos are private R2 objects and the exported URLs require access to the site.
- `app/api` checks the Sites visitor ID on each journal and photo request. The development preview uses isolated local storage bindings. Production is intended for owner-private access. Review the source images and access policy before considering a public version.

## Coordinates for a future 3D scene

The native plane uses the original photo rotated counterclockwise to read the legend. Its origin is top left. X grows rightward, Y downward. The desktop rendering rotates this plane clockwise. Do not measure from responsive screen pixels. For the registered art canvas, use (1400 − y, x − 100). For portrait display use (x − 100, y + 125).

The graphic scale gives roughly 98 pixels per 20 feet. This is a single scale across a picture of folded paper. Measure several control distances on the ground before surveying or placing permanent geometry. No geographic north, elevation or datum has been assumed. In the JSON export, 3D positions have order [X, Y, Z] in meters, with Y up and null until elevation is known. The origin is near the center of the house at (615,699). Symbol radii are diagram sizes. Model each observed individual from its measurements, species, track and dated history. Do not instance the planned quantity at every mark.

## Checks

Run `node cartography/check.mjs` and `node_modules/.bin/tsc --noEmit` before a site build. Hosting applies the committed D1 migrations. Development preview data is separate from the live garden.
