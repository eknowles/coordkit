<div align="center">

<img src="public/logo.svg" alt="" width="88" height="88" />

# CoordKit

**Compare a WGS84 position in ten coordinate systems, on a live map.**

[![Deploy](https://github.com/eknowles/coordkit/actions/workflows/pages.yml/badge.svg)](https://github.com/eknowles/coordkit/actions/workflows/pages.yml)
[![Coverage](https://eknowles.github.io/coordkit/badges/coverage.svg)](https://eknowles.github.io/coordkit/coverage/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Effect UI](https://img.shields.io/badge/Effect_UI-Elm_Architecture-111113)](https://effect.website)
[![MapLibre](https://img.shields.io/badge/MapLibre_GL-globe-396cb2?logo=maplibre&logoColor=white)](https://maplibre.org/)
[![PWA](https://img.shields.io/badge/PWA-offline-5a0fc8?logo=pwa&logoColor=white)](#install-and-offline-use)

[**Open the app**](https://eknowles.github.io/coordkit/) · [Coverage report](https://eknowles.github.io/coordkit/coverage/) · [Add a coordinate system](#add-a-coordinate-system)

<img src="docs/demo.gif" alt="A short recording: the cursor moves over London and the readout updates, a click sets the cue and draws range rings, the map zooms in to the MGRS grid, GARS cells turn on, and a search moves the map to the Eiffel Tower" width="100%" />

</div>

## What CoordKit does

- **Cursor and cue.** Move the cross-shaped cursor over the map, and every system shows the cursor position. Click the map to set the cue. The cue stays in place, so you can compare the two positions.
- **Range and bearing.** While a cue is set, a line joins it to the cursor. The line and the **From cue** column give the distance and the bearing, and the column adds the compass point and the back bearing. The back bearing is the bearing from the cursor to the cue. Use the **Range line** button to show or hide the line.

  | Profile  | Distance             | Bearing                                                                                               |
  | -------- | -------------------- | ----------------------------------------------------------------------------------------------------- |
  | Land     | Metres or kilometres | From grid north (`G`), in NATO mils (6400 to a circle) and degrees                                    |
  | Maritime | Nautical miles       | From true north (`T`), in degrees                                                                     |
  | Air      | Nautical miles       | From true north (`T`), in degrees                                                                     |

  To use a different unit, change **Map settings > Distance unit**. CoordKit does not give magnetic bearings.

- **Copy.** Click a value in the readout to copy it.
- **Phones.** The readout is a sheet of cards at the bottom of the map. Swipe left and right to see each system. The sheet opens when you set the cue, and closes when you clear it. A cross marks the centre of the map while there is a cue. On a touch screen, that is the cursor. Move the map to measure from the cue.
- **Grids.** The map can draw UTM zones, the MGRS grid, GARS cells, a latitude and longitude graticule, and a degrees and minutes grid as on a nautical chart. The grid spacing changes with the zoom level. The degrees and minutes grid has minute ticks along the map edges, and outlines the one-minute cell around the cue.
- **MGRS ticks.** As on a nautical chart, MGRS can show as ticks on the map edges, labelled with their grid digits, and crosses at the grid intersections, in place of full lines.
- **Profiles.** Choose **Land**, **Maritime** or **Air** in **Map settings > Profile**. These are the three domains in NATO AGeoP-21. A profile turns on the grids for that domain, sets the distance unit, and puts its systems first in the toolbar and the readout. Its grids also draw on top.

  | Profile  | First in the readout    | Grids that it turns on                |
  | -------- | ----------------------- | ------------------------------------- |
  | Land     | MGRS, UTM               | Graticule, UTM zones, MGRS            |
  | Maritime | DDM, GARS, MGRS         | Degrees and minutes, GARS, MGRS ticks |
  | Air      | GEOREF, GARS, MGRS, DDM | Graticule, GEOREF, GARS               |

- **Datum.** All positions are on WGS 84. The readout shows the datum. ECEF positions are on the ellipsoid, at a height of 0 m.
- **GARS is an area.** A GARS reference names a cell, not a position. The readout and the search status tell you this.
- **Search.** Type a coordinate in any supported format. The map moves to it and sets the cue.
- **Find my location.** The location button asks the browser for your position, then sets the cue there.
- **Plus Codes.** CoordKit reads full codes only, because a short code such as `GV4C+WV` needs a reference location. Codes match Google's reference implementation.
- **Web map tiles.** The readout gives the tile at the zoom level that you set in **Map settings > Map tile zoom**. The map grid shows the tiles one level deeper than the map zoom.
- **Range rings.** The map draws six rings around the cue, in nautical miles or kilometres. Use the **Rings** button to show or hide them.
- **Base maps.** Satellite imagery, a dark map or a light map. Grid colours and label halos change to suit each one.
- **Web Mercator or globe.** Web Mercator shows what most web maps show. The globe shows grids without distortion.
- **Map settings.** The profile, base map, projection, precision and range ring settings are always on screen. On a wide screen, they are in a column to the right of the map. On a phone, they are below the toolbar, two or more to a row. Use the settings button to close or open them.
- **Defaults.** CoordKit starts with the Land profile, on satellite imagery in Web Mercator, with UTM zones, the MGRS grid, the graticule, labels and range rings. MGRS shows 100 kilometre squares and GARS shows 30′ cells. The browser keeps your changes.
- **Install and offline use.** Install CoordKit as an app. After the first visit, it works without a network.
- **Share.** The URL holds the map view and the cue.

## Coordinate systems

| System                                     | Readout | Search | Map grid  | Example                                | Reference                                                                                  |
| ------------------------------------------ | :-----: | :----: | :-------: | -------------------------------------- | ------------------------------------------------------------------------------------------ |
| Decimal degrees (DD)                       |    ✓    |   ✓    | graticule | `51.507351, -0.127758`                 | [Wikipedia](https://en.wikipedia.org/wiki/Decimal_degrees)                                 |
| Degrees, minutes, seconds (DMS)            |    ✓    |   ✓    | graticule | `51° 30′ 26.46″ N, 000° 07′ 39.93″ W`  | [Wikipedia](https://en.wikipedia.org/wiki/Geographic_coordinate_system)                    |
| Degrees, decimal minutes (DDM)             |    ✓    |   ✓    |     ✓     | `51° 30.4411′ N, 000° 07.6655′ W`      | [Wikipedia](https://en.wikipedia.org/wiki/Geographic_coordinate_system)                    |
| Universal Transverse Mercator (UTM)        |    ✓    |   ✓    |   zones   | `30U 699319E 5710158N`                 | [Wikipedia](https://en.wikipedia.org/wiki/Universal_Transverse_Mercator_coordinate_system) |
| Universal Polar Stereographic (UPS)        |    ✓    |   ✓    |   zones   | `UPS N 2000000E 2000000N`              | [Wikipedia](https://en.wikipedia.org/wiki/Universal_polar_stereographic_coordinate_system) |
| Military Grid Reference System (MGRS)      |    ✓    |   ✓    |     ✓     | `30U XC 99319 10158`                   | [Wikipedia](https://en.wikipedia.org/wiki/Military_Grid_Reference_System)                  |
| Global Area Reference System (GARS)        |    ✓    |   ✓    |     ✓     | `360MV48`                              | [Wikipedia](https://en.wikipedia.org/wiki/Global_Area_Reference_System)                    |
| World Geographic Reference System (GEOREF) |    ✓    |   ✓    |     ✓     | `MKQG5230`                             | [Wikipedia](https://en.wikipedia.org/wiki/World_Geographic_Reference_System)               |
| Plus Codes (Open Location Code)            |    ✓    |   ✓    |     ✓     | `9C3XGV4C+WV`                          | [Wikipedia](https://en.wikipedia.org/wiki/Open_Location_Code)                              |
| Geohash                                    |    ✓    |   ✓    |           | `gcpvj0duq`                            | [Wikipedia](https://en.wikipedia.org/wiki/Geohash)                                         |
| Maidenhead Locator System                  |    ✓    |   ✓    |           | `IO91wm41`                             | [Wikipedia](https://en.wikipedia.org/wiki/Maidenhead_Locator_System)                       |
| Web map tiles (XYZ and quadkey)            |    ✓    |   ✓    |     ✓     | `12/2046/1362`, quadkey `031313131130` | [OpenStreetMap wiki](https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames)             |
| Web Mercator (EPSG:3857)                   |    ✓    |        |           | `-14221.99, 6711533.69`                | [Wikipedia](https://en.wikipedia.org/wiki/Web_Mercator_projection)                         |
| Earth-centred, Earth-fixed (ECEF)          |    ✓    |        |           | `3977998.56, -8870.17, 4968871.54`     | [Wikipedia](https://en.wikipedia.org/wiki/Earth-centered,_Earth-fixed_coordinate_system)   |

All positions use the [WGS84](https://en.wikipedia.org/wiki/World_Geodetic_System) datum.

- **UTM and UPS.** The UTM conversion uses the Krüger series. It agrees with [proj4js](https://github.com/proj4js/proj4js) to the millimetre. The Norway and Svalbard zone exceptions apply.
- **MGRS.** CoordKit truncates references and does not round them, as NGA TM 8358.1 specifies. The UTM latitude letter is the MGRS latitude band, not a hemisphere letter.
- **Range rings.** The rings are geodesic circles on WGS84, calculated with [Vincenty's formulae](https://en.wikipedia.org/wiki/Vincenty%27s_formulae). One [nautical mile](https://en.wikipedia.org/wiki/Nautical_mile) is 1852 metres. **Auto** spacing uses a 1, 2, 5 sequence, as a radar range scale does.

- **Range and bearing.** The line is a geodesic on WGS84, so the bearing is the initial bearing. A grid bearing is the true bearing corrected for the UTM or UPS grid convergence where it is measured: at the cue for the bearing, and at the cursor for the back bearing. There is no reading for a point almost opposite the cue on the globe.

### Accepted search formats

| Format     | Example input                                                 |
| ---------- | ------------------------------------------------------------- |
| DD         | `51.5074, -0.1278` or `51.5074 -0.1278` or `51.5074N 0.1278W` |
| DMS        | `51°30'26.5"N 0°07'40"W`                                      |
| DDM        | `51 30.441 N, 0 7.666 W`                                      |
| UTM        | `30U 699319 5710158`                                          |
| UPS        | `UPS N 2000000 2000000`                                       |
| MGRS       | `30UXC9931910158` or `30U XC 993 101`                         |
| GARS       | `361HN37`                                                     |
| Maidenhead | `IO91wm`                                                      |
| GEOREF     | `MKQG5230` or `MKQG`                                          |
| Plus Code  | `9C3XGV4C+WV` or `9C3XGV00+`                                  |
| Map tile   | `12/2046/1362` or `qk:031313131130`                           |
| Geohash    | `gcpvj0duq` or `gh:u4pr`                                      |

## Screenshots

<table>
  <tr>
    <td width="39%"><img src="docs/screenshots/desktop-satellite.png" alt="The default view: satellite imagery over London with the graticule, UTM zones, the MGRS grid and range rings around the cue" /></td>
    <td width="39%"><img src="docs/screenshots/desktop-dark.png" alt="The dark base map over London, with UTM zones, the MGRS grid, range rings and the readout table" /></td>
    <td width="22%" rowspan="4"><img src="docs/screenshots/mobile.png" alt="The phone layout, with the readout turned so that the systems run down the screen" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Satellite imagery (default)</sub></td>
    <td align="center"><sub>Dark map with the MGRS grid</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/desktop-globe.png" alt="The globe with UTM zones and grid zone designations" /></td>
    <td><img src="docs/screenshots/desktop-light-gars.png" alt="The light base map over New York with GARS cells and range rings in nautical miles" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Globe with UTM zones</sub></td>
    <td align="center"><sub>Light map with GARS cells</sub></td>
  </tr>
</table>

## Built with

|                                                                                    | Tool                                                                                                                                       | Use                                                                                             |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| <img src="https://effect.website/favicon.png" width="16" alt="" /> | [Effect](https://effect.website) and its `effect/ui` modules | The Elm Architecture in TypeScript: Models, Messages, an `update` function, Commands and Subscriptions, with Schemas for all of the data |
| <img src="https://maplibre.org/favicon.ico" width="16" alt="" />                   | [MapLibre GL JS](https://maplibre.org)                                                                                                     | The map, the globe projection, and the grid lines and labels                                    |
| <img src="https://vite.dev/logo.svg" width="16" alt="" />                          | [Vite](https://vite.dev)                                                                                                                   | The development server and the build                                                            |
| <img src="https://bun.sh/logo.svg" width="16" alt="" />                            | [Bun](https://bun.sh)                                                                                                                      | Packages, scripts, unit tests, linting and formatting                                           |
| <img src="https://vitest.dev/logo.svg" width="16" alt="" />                        | [Vitest](https://vitest.dev)                                                                                                               | Test API and the coverage report                                                                |
| <img src="https://tailwindcss.com/favicons/favicon-32x32.png" width="16" alt="" /> | [Tailwind CSS](https://tailwindcss.com)                                                                                                    | Styles                                                                                          |
| <img src="https://vite-pwa-org.netlify.app/favicon.svg" width="16" alt="" />       | [Vite PWA](https://vite-pwa-org.netlify.app)                                                                                               | The web app manifest and the Workbox service worker                                             |
| <img src="https://www.jetify.com/favicon.ico" width="16" alt="" />                 | [Devbox](https://www.jetify.com/devbox) and [just](https://just.systems)                                                                   | A repeatable toolchain and the project commands                                                 |
|                                                                                    | [Inter](https://rsms.me/inter/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/)                                                   | Interface text and coordinate values                                                            |
|                                                                                    | [OpenFreeMap](https://openfreemap.org) and [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) | The dark, light and satellite base maps                                                         |

The tests use [proj4js](https://github.com/proj4js/proj4js) and the [mgrs](https://github.com/proj4js/mgrs) package as reference implementations. The application does not include them.

## Tests and coverage

[![Coverage](https://eknowles.github.io/coordkit/badges/coverage.svg)](https://eknowles.github.io/coordkit/coverage/)

The tests are in three groups:

- **Unit tests** for each coordinate system. They compare the results with proj4js, the mgrs package and published reference values.
- **Story tests** for `update`. They send Messages and check the Model and the Commands.
- **Play tests** for the whole application. They find controls by their accessible names and click them, as a user does.

Each deploy runs the tests with coverage. The deploy publishes the badge above and the [full coverage report](https://eknowles.github.io/coordkit/coverage/). The build fails if coverage falls below these values:

| Lines | Statements | Functions | Branches |
| ----- | ---------- | --------- | -------- |
| 96%   | 95%        | 93%       | 89%      |

To see the report on your computer, run `just coverage`, then open `coverage/index.html`.

## Install and offline use

CoordKit is a progressive web app (PWA). Install it from the browser, for example with **Install app** in Chrome or **Add to Home Screen** in Safari on iOS.

After the first visit, CoordKit works offline:

- The service worker stores the application code, styles, icons and fonts when it installs.
- The service worker stores map styles and map tiles when you look at them, for up to 30 days. Offline, you can see the areas and zoom levels that you looked at before.
- All coordinate conversions, grids and range rings work without a network.
- When you deploy a new version, the application updates itself the next time a user opens it.

The tile caches have a size limit: 4000 vector tiles and 2000 satellite tiles. The browser removes the oldest tiles first.

## Get started

You need [Devbox](https://www.jetify.com/devbox). Devbox installs Bun, just and Node.js. You can also use Bun 1.4 or later, just and Node.js 22.22.2 or later without Devbox. The install adds Bun 1.5 to `node_modules`, and the `just` commands use that version.

1. Start a Devbox shell. The shell installs the dependencies.

   ```sh
   devbox shell
   ```

2. Start the development server.

   ```sh
   just dev
   ```

3. Open <http://localhost:5180> in a browser.

The development server also shows the Effect UI DevTools. Use them to see the Model and the Message history.

### Commands

| Command            | Description                                                                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `just dev`         | Starts the Vite development server on port 5180.                                                                                         |
| `just test`        | Runs the tests with `bun test`.                                                                                                          |
| `just coverage`    | Runs the tests in Vitest with a coverage report.                                                                                         |
| `just typecheck`   | Runs the TypeScript compiler without output.                                                                                             |
| `just lint`        | Runs `bun lint`.                                                                                                  |
| `just format`      | Formats the sources with `bun fmt`.                                                                                                      |
| `just check`       | Checks the format, runs the linter and the type check, and runs the tests with coverage.                                                 |
| `just build`       | Builds the static site into `dist/`.                                                                                                     |
| `just preview`     | Builds the site and serves `dist/` on port 4173. Use it to test the service worker, because the development server does not register it. |
| `just icons`       | Makes the favicons and app icons from `public/logo.svg`. Needs `rsvg-convert`.                                                           |
| `just screenshots` | Captures the README screenshots from the preview server. Needs Google Chrome.                                                            |
| `just demo`        | Records the README demo GIF from the preview server. Needs Google Chrome.                                                                |

To run a command without a Devbox shell, use `devbox run -- just <recipe>`.

## Architecture

Each folder in `src/` holds one kind of code.

| Folder           | Kind                | Contents                                                                                                                                                                                                                                 |
| ---------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/` | Root component | The `App` component: its Model, Messages, `update`, Commands, Subscriptions and view, and the start of the application. |
| `src/components/` | Stateful components | `copyCell.ts`, a readout cell that copies its reading and shows the result. |
| `src/settings/` | Part of the root | The saved settings, the changes to them, and their view. |
| `src/goTo/` | Part of the root | Search and "Find my location". |
| `src/views/`     | Views without state | `toolbar/` above the map, `readout/` (a table on wide screens and a sheet of cards on phones), and `ui/` (icons, the select control, the overlay switch and grid colour swatches).                                                       |
| `src/map/`       | Map adapter         | The `<coordkit-map>` custom element, grid overlays, grid labels, the cue marker and range rings. The view sets the element's properties from the Model, so the map always matches the Model, also in DevTools time travel.               |
| `src/core/`      | Plain TypeScript    | `systems/` (one folder for each coordinate system, the capability interfaces and the registry), `geo/` (ellipsoid constants, shared geometry and the WGS84 geodesic) and `domain/` (Schemas that more than one module uses). No Effect UI. |

For a description of how the parts work together, see [How CoordKit uses Effect UI](docs/architecture.md).

Each coordinate system can supply three capabilities:

- A formatter, which gives the readout column.
- A parser, which reads the system in the search box.
- A grid, which draws the system on the map and outlines the cue cell.

The registry in `src/core/systems/registry.ts` lists all of them. The rest of the application reads the registry and does not refer to a system by name.

### Add a coordinate system

1. Create a folder in `src/core/systems/`. Put the conversion code and its tests in the folder.
2. In the folder, add an `index.ts` file. Export a formatter, a parser or a grid, as the system supports.
3. Add each export to the correct list in `src/core/systems/registry.ts`.

## Deploy to GitHub Pages

The workflow `.github/workflows/pages.yml` tests, builds and deploys the site on each push to `main`.

1. Push the repository to GitHub.
2. In the repository, go to **Settings > Pages**.
3. In **Build and deployment > Source**, select **GitHub Actions**.
4. Push to `main`.

The build uses relative asset paths. The site works at a project URL, for example `https://<user>.github.io/coordkit/`.
