# MiddleGrounds

MiddleGrounds is an interactive atlas and photo journal for a lakeside garden in Florida. The map follows a 2019 landscape plan, with a second layer for seven current zones. Dated observations let you follow individual plants as the garden changes.

![Illustrated overhead garden plan with the street on the left and the lake on the right](public/atlas-preview.webp)

## Explore the garden

- Pan and zoom the map, compare the drawing with the illustration, and toggle zones, plant codes and journal pins.
- Search the historical legend by plant code, common name or botanical name. Its 76 entries include eight optional vines. A quantity on the plan is a design estimate.
- Open **Plant list** and choose **Tracked plants** to record a new plant. Use **Log an update** to add a photo, growth stage or measurement to that plant’s history.
- Export the plant list as CSV or the garden model as JSON. The model includes map geometry, stable identifiers, measurements and private photo links. It supports future 3D work.

The zones are Lakeside, Woodland, Habitat, Food Forest, Japanese, Trellis and Meadow. The drawing scale, zone boundaries and shoreline are approximate. The illustration includes interpretive vegetation. See the [map and coordinate notes](cartography/README.md) for the distinction between planting symbols and field observations.

## Run locally

Use Node.js 22.13 or later with npm. From the root of a fresh checkout, install dependencies, build the worker configuration and initialize a local database. Run the two migration commands once per new database, in order.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_lowly_lady_mastermind.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_nervous_puppet_master.sql
npm run dev
```

Open the local URL printed by the development server. For a quick data check run `node cartography/check.mjs`. For TypeScript checks use `npx tsc --noEmit`.

## Hosting and privacy

The React interface uses Vinext. The journal uses a Cloudflare Worker with a D1 database named `DB` and an R2 bucket binding named `BUCKET`. GitHub Pages alone cannot run the journal API.

The public source includes artwork and reference materials. The private deployment identity, user observations, photo storage and credentials are separate. Local development uses a preview identity. Keep the development server private. For production, deploy behind trusted authentication that supplies the user ID and strips spoofed identity headers before requests reach the worker.
