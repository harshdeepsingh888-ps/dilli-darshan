# Dilli Darshan

An open-world, pixel-art Delhi that runs in the browser. Walk the lanes of Chandni Chowk, drive a car or an auto-rickshaw, ride the metro, eat in a langar hall, and collect passport stamps from the Red Fort to India Gate.

![Start screen: Jama Masjid at sunset, a tea stall and an auto-rickshaw](tools/preview.png)

## What is in it

- Central Delhi from real street map data, loaded piece by piece around the player
- Monuments, gurdwaras and other landmarks, each with its own viewpoint and time of day
- 21 metro stations with tickets, gates, platforms and trains you ride in
- Shops you can enter and bargain in, and three langar halls
- Day and night, monsoon rain and winter smog
- A searchable city map with directions

## Run it

Needs [Node.js](https://nodejs.org) 18 or newer. There is nothing to install.

```
npm start
```

Then open http://localhost:4317.

| Key | Does |
| --- | --- |
| W A S D | Walk or drive |
| Shift | Run |
| E | Use, enter, talk |
| B | Get a ride |
| L | Metro |
| M | Map |
| V | Change the view |
| T | Time and weather |
| J | Passport |

## Build the website

```
npm run build
```

This writes a static site to `site/`. On Cloudflare Pages, use the build command `npm run build` and the output directory `site`. Link previews need the full address of the site; set it with the `SITE_URL` environment variable if it is not `https://dilli-darshan.pages.dev`.

## How it works

- `web/js/` draws the city with [three.js](https://threejs.org) at low resolution, then adds outlines and colour in a second pass. The textures and characters are painted in code; there are no image files.
- `web/data/city.json` holds the streets, buildings and places.
- `tools/extract.mjs` and `tools/build-data.mjs` make that file from an OpenStreetMap extract and a building height raster.

## Data and credits

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). `web/data/city.json` is derived from it and is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
- Building heights from [Google Open Buildings](https://sites.research.google/gr/open-buildings/temporal/).

Shop fronts and interiors, traffic, timings and many Old Delhi houses are imagined.
