# The Silent Sea · Geometry review

This pass covers the 95 rooms and 113 connections in the twelve Cirrus plans under `plans/05-silent-sea`. Each level has a hidden room. The plan files supply the routes, footprints, floor heights and encounter positions. The realm guide and paintings supply landmarks and sightlines. Some older room counts and distances in the guide differ from the plans.

## Walk the plans

Serve the repository root over HTTP. Open [the review](./index.html?sea) for Salt Harbour or [the quarterdeck](./index.html?sea#citadel/7) for the view towards the wheel. The packaged viewer opens directly into the sea catalogue. The URL fragment contains the level slug and the one-based room number. The review starts at a landmark in each level except Salt Harbour. Choose room 01 to start at the entrance.

The water is 0.34 m below the salt flats. Move over exposed salt, causeways, decks and stairs. The channels separate the walking surfaces. Nine shallow pools in Pearl Divers are traversable. The rings mark the start, exit, individual encounters, bosses and reserved fighting space. Use the 1.8 m figure for scale.

| Control | Action |
| --- | --- |
| P or Paintings | [Compare the room with its references](./index.html?sea&paintings). Turn off Follow room to hold a painting. See [private exports](./README.md#private-exports) to include artwork in the viewer. |
| L or the level name | Choose one of twelve levels. Page Up and Page Down step between them. |
| M or Plan | Jump to a viewpoint. Use the number keys or square brackets to change rooms. |
| Orbit | Drag to orbit, scroll or pinch to zoom, and right-drag or Shift-drag to pan. Double-click a surface to centre it. |
| Walk | Move with WASD or the touch pad. Drag to look from a 1.7 m eye height. Hold Shift to run. Press E or tap the prompt at a sealed passage. |
| T | Hide the water to inspect the underside of a deck or the edge of a bank. |
| B | Hide surrounding ships, shores and distant landmarks. |
| V | Fit the route to the screen. B can bring back the surroundings. |
| C or G | Cut 3.8 m above the selected floor, or show the 1 m grid with 5 m divisions. |
| R | Select two surfaces for a straight-line distance. The visible water plane is measurable. |
| N | Pin a note to a surface or revisit it. Export notes as text before sharing them. |
| 0, H or F | Reset the room, hide the controls or switch full screen. |

The viewer keeps notes in the local browser when storage is available. The file export includes the room, surface name and coordinates in metres. Fresh loads reset the sealed passages. In the game, attack or dodge near a panel to open it.

## Review stops

| Level | Link | Rooms | Connections | Check |
| --- | --- | ---: | ---: | --- |
| 01 · Salt Harbour | [Fish market](./index.html?sea#salt-harbour/1) | 8 | 9 | First view of the flagship and the 8 m slot in the slipway. |
| 02 · The Mooring | [Warping ground](./index.html?sea#mooring/7) | 8 | 10 | Clearance under the chain and the rhythm of the iron posts. |
| 03 · Keep It Dark | [Lantern foot](./index.html?sea#keep-it-dark/7) | 8 | 9 | The suspended lantern and the 5 m passage between the anchors. |
| 04 · Anchor Watch | [Capstan court](./index.html?sea#anchor-watch/7) | 8 | 10 | The broken drum and the clear 40 m fighting circle. |
| 05 · Pearl Divers | [Pool bed](./index.html?sea#pearl-divers/7) | 8 | 10 | The fork around the wrecks, the two davits and the bell. |
| 06 · High Water | [Breach](./index.html?sea#high-water/7) | 8 | 10 | The staggered sea wall, wedged timbers and upper approach. |
| 07 · The Breakwater | [Nacre bed](./index.html?sea#breakwater/7) | 8 | 9 | Shell ribs beyond the clear fighting circle. |
| 08 · Admiralty Pier | [Muster yard](./index.html?sea#admiralty-pier/7) | 8 | 10 | View through the crossed guns into the final gangway. |
| 09 · The Citadel | [Quarterdeck](./index.html?sea#citadel/7) | 8 | 10 | Board from the port bow and face the wheel between the stairs. |
| 10 · The Warrant | [Silt basin](./index.html?sea#warrant/7) | 8 | 8 | The hanging hull over the bypass and the spiral on the basin floor. |
| 11 · Three Signs | [Sighting table](./index.html?sea#three-signs/6) | 7 | 9 | Compare the shutter profiles and look through the observation slit. |
| 12 · Behind the Veil | [Foundation raft](./index.html?sea#behind-the-veil/7) | 8 | 9 | The leaning tower seen from both sides of the raft. |

## Geometry decisions

- Keep the coast open. The ropewalk, net quay, chart deck and keeper’s landing are exposed to the sky. Store oil casks and spare lenses outside. Lighthouse towers, broken hulls and their walkable decks remain part of the route. Room IDs in the source plans stay stable for existing links.
- The working copy of a plan extends ten oblique crossings under their landings. Hidden panels span the actual neck of the secret route. Where a rectangular reservation covered a passage, the model blocks only its piers, footings or split rim. The original plans stay unchanged.
- Salt Harbour and Admiralty Pier share a 110 × 50 m stranded flagship with a surviving foremast, a snapped mainmast and a forked stern. The crossed guns stand over a 10 m opening. Two 6 m sterns centred 8 m to either side of the centreline give the specified 22 m gate width.
- In The Citadel the new forecastle and quarterdeck centres are about 125 m apart. The boarding layout preserves those +8 m decks and the broken waist between them. It uses the same stern gallery and 4 m wheel as the distant flagship. The gallery face starts 24 m from the centre of the 40 m fighting circle. The low south rim leaves the stair open.
- The review shows the surface and its reflections. The game uses its own water, spray and lighting. The GLBs include a separate flat Water mesh at −0.34 m. Each model has Rooms, Connections and Distant fleet groups with local origins in metres. The meshes use vertex colours.
- This is a geometry pass. Named Explore visits use these layouts. The campaign generator, encounters, abilities and progression are unchanged.

## Boss placement studies

Open [the Undertow](./bosses/index.html#undertow) or [Admiral Vesper](./bosses/index.html#vesper). Compare the empty room with the proposed placement, orbit the model, or select Melee to check the active target against the 1.8 m figure. Follow the attack to see the four steps and compare the warning lanes with the reserved fighting circle.

The Warrant uses a lowered breathing vent under the wreck. In The Citadel the heart extends from beneath the existing helm. The poses and timings are design proposals. The studies stay separate from campaign combat and the named Explore visits.

Run `node tools/cathedral-review/bosses/models.mjs` to export the rooms, bosses and scale figures in metres. The study viewer also works from the project’s local HTTP server without the exports.

## Build and verify

Open `/?explore=sea&stage=salt-harbour` for the real game camera. For another visit, substitute the slug from a review link. For example, `/?explore=sea&stage=citadel&at=7&look` opens the quarterdeck.

With a current Node.js, run the following from the repository root. The single-file pack step uses esbuild.

```sh
node --test tests/silent_sea.test.js
node tools/cathedral-review/models.mjs handover/silent-sea --sea
node tools/cathedral-review/pack.mjs handover/Silent-Sea.html --sea
```

An optional second positional argument to the pack command accepts a folder of JPEGs, one per room. Use zero-based level and room indices and the plan room id, as in `0-0-fish-market.jpg`. The default embeds them in the standalone page for browsers without WebGL 2. With `--linked`, serve the same JPEGs from `Rooms/` beside the HTML. The hosted chooser can use smaller copies in `Thumbs/` and link to a static gallery at `Views/index.html`.

The [Thousand Lamps review](./README.md) retains its own links and notes.
