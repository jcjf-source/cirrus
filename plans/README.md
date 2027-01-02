# Designing a level

This folder holds level plans, drawn by a person in the [level editor](../docs/LEVEL_EDITOR.md) or written by an AI. Both use the same `.cirrus.json` file. James walks every plan in the editor and decides which ones get built.

## For the person asking

Give each level a brief: the realm, which of its twelve levels it is ([the full list, with bosses](LEVELS.md)), the mood, one main idea, and a painting if there is one. For example:

> Read `plans/README.md`, then design The Citadel of the Silent Sea, where Admiral Vesper waits. A wrecked flagship lies across the middle, so you fight round it, then through it. Lonely, wide and open. End on the admiral's deck.

To look at a plan, run `npm run editor` and choose **Open**. Pick the realm, then the level. Pin notes on anything that is wrong. They save to the file as you go, so you can ask for a revision straight away. When the new version is ready, come back to the editor window and it appears.

Each level has its own folder inside its realm's, such as `05-silent-sea/the-citadel/`. Keep the level's concept art in there, under any name. It stays on your computer: git ignores every picture in these folders except the drawn maps, which end in `.map.jpg`. You can link a folder picture to a room or zone by filename (`{ "file": "painting.jpg" }` in `refs`, or from the editor's art gallery) so modellers and the editor show which picture belongs where without copying image data into GitHub. An image attached from elsewhere with **Add** is embedded inside the plan instead.

## For the AI

1. Read the brief. Find the level in [LEVELS.md](LEVELS.md), which says whether it has a boss and what the player does there. From The Thousand Lamps on, read its realm's page in [realms](realms/) too. Look up the realm in [REALMS.md](../docs/realms/REALMS.md), its bosses in [BOSSES.md](../BOSSES.md) and the look of the game in [ART_DIRECTION.md](../ART_DIRECTION.md).
2. Look at every picture in the level's own folder, if it has one. Those are its concept art, and the level should match them closely. Never embed image data into the plan; link each room or zone to its local file by name (`refs: [{ "file": "01_climax.jpg" }]`).
3. Study the plans already here, especially every `.map.jpg` already in the same realm folder (`plans/<realm>/`). Run `npm run plan` to have them described and drawn. Plans by James show what he likes. **Never copy a previous plan's room skeleton, coordinates or layout script and reskin it.**
4. Decide what the player sees, does and remembers in each room before you place anything.
5. Write `plans/<realm>/<level>/<level>.cirrus.json`. The realm's folder has the same name as the realm's page in [realms](realms/), such as `05-silent-sea`. Realms 1 and 2 are `01-halcyon-shelf` and `02-painted-orchards`. The level's folder and file are both its name in small letters with hyphens, such as `the-citadel/the-citadel.cirrus.json`. If that level already has a plan that is not yours, put yours beside it with a number: `the-citadel/the-citadel-2.cirrus.json`. Put the level's chart ID in the plan's `site`, and `Designed by:` with your name in its notes. The editor uses these to list it. A throwaway script is fine for the sums. Keep it out of the repository.
6. Run `npm run plan -- plans/<realm>/<level>/<level>.cirrus.json`. **Look at the map it saves beside the plan**, which ends in `.map.jpg`. Put every problem right, think about every remark, and go round again until you would be glad to walk it.
7. Say in a few lines what the idea is, how the route runs and what you are unsure about. Only James can say whether it is fun, so never claim that it is.

Change only your own plans. Leave James's plans as they are unless he asks. James may have a plan open in the editor, which saves to the same file. So to revise one of yours, read the file again first, and read every note in it, including the pinned **Note** items. Remove a pinned note once you have dealt with it, and say what you did about each.

## What makes a good plan

- **One idea that you could tell a friend.** If two of your levels could swap names, one of them needs a new idea.
- **A silhouette of its own.** No two levels should look alike on the map, in the same realm or in any other. Start each plan from a picture in a few words (a comb, a necklace, open shears) and never from another level's plan. Vary the macro shape (an L-bend or dogleg, a switchback or coiling climb, a hub with wings, a symmetrical twin-aisle nave, a cliff-edge traverse, a straight processional avenue with side terraces), vary room count and height arc (climbing, descending, crossing a ridge), and move loops and secrets around instead of repeating the same left-secret / right-overlook pattern.
- **Let the job and realm route pick the shape.** Match the map to what the place actually is: a winding house coils or switches back; a procession builds toward a long straight crossing; an east-aisle level can enter from the west and turn north instead of always marching straight bottom-to-top.
- **A route that turns.** 250 to 500 m from start to exit, measured straight. The main route bends, climbs or doubles back.
- **Choices.** At least one loop or second way round, and one secret worth finding.
- **Rhythm.** Follow a tight passage with a wide room, a fight with a quiet view, a climb with a look back.
- **Room to fight.** The example gives its fights 42 to 48 m of clear floor and its boss 33 m. Reserve areas for pillars, wrecks and machines. They turn an empty floor into a place.
- **Different shapes.** Mix ovals, octagons and freeform rooms. A row of rectangles looks like an office.
- **Varied connectors.** Mix `stairs`, `corridor` and `bridge` rather than linking every room with the same type, and vary their lengths — pair short thresholds and tight doorways with longer arches, walks and climbs.
- **The right ending.** Only five of a realm's twelve levels have a boss. Give the others a last room that suits their job. The Waxworks example has a boss marker, but Waxworks has no boss in the game.
- **Notes.** Say what stands in each room, where the light comes from and what the player should notice. Whoever builds the level works from these.

## The file

Every item needs an `id`, `type`, `name`, `notes` and `refs`. Leave `refs` as `[]`, or link local concept art in the level's folder with `{ "file": "filename.jpg" }`. Use readable ids of letters, digits, `-` and `_`. This is a whole plan. It has every type except `corridor` and `bridge`, which are written like `stairs`:

```json
{
  "format": "cirrus-plan", "version": 1, "id": "small-example", "name": "Small example", "site": "lamps.arrival",
  "notes": "Realm: The Thousand Lamps. Designed by: Claude. The idea in one sentence.",
  "items": [
    { "id": "quay", "type": "room", "name": "The quay", "notes": "Open sky to the south.", "refs": [], "x": 0, "y": 0, "w": 28, "h": 26, "angle": 0, "shape": "octagon", "role": "quay", "level": 0, "clear": 0 },
    { "id": "court", "type": "room", "name": "The court", "notes": "", "refs": [], "x": 30, "y": -70, "w": 48, "h": 44, "angle": 0, "shape": "polygon", "role": "arena", "level": 3, "clear": 20,
      "points": [{ "x": -0.5, "y": -0.3 }, { "x": -0.2, "y": -0.5 }, { "x": 0.5, "y": -0.5 }, { "x": 0.5, "y": 0.5 }, { "x": -0.5, "y": 0.5 }] },
    { "id": "climb", "type": "stairs", "name": "The climb", "notes": "", "refs": [], "a": { "room": "quay", "x": 0, "y": -0.3 }, "b": { "room": "court", "x": -0.1, "y": 0.3 }, "width": 8, "way": "main", "level": 0, "end": 3 },
    { "id": "screen", "type": "wall", "name": "Screen", "notes": "", "refs": [], "a": { "room": "court", "x": 0.3, "y": -0.5 }, "b": { "room": "court", "x": 0.3, "y": 0.5 }, "width": 0.6, "height": 3 },
    { "id": "screen-door", "type": "door", "name": "Hidden door", "notes": "", "refs": [], "parent": "court", "x": 44.4, "y": -82, "w": 4, "h": 1, "angle": 90, "hidden": true },
    { "id": "font", "type": "zone", "name": "Dry font", "notes": "", "refs": [], "parent": "court", "x": 14, "y": -58, "w": 5, "h": 5, "angle": 0, "kind": "objective", "shape": "round", "solid": true, "height": 2 },
    { "id": "start", "type": "start", "name": "Player start", "notes": "", "refs": [], "parent": "quay", "x": 0, "y": 4 },
    { "id": "watch", "type": "enemy", "name": "The watch", "notes": "", "refs": [], "parent": "court", "x": 28, "y": -80, "enemy": "porter", "count": 3, "radius": 4 },
    { "id": "ambush", "type": "trigger", "name": "Past the font", "notes": "", "refs": [], "parent": "court", "x": 26, "y": -70, "w": 14, "h": 6, "angle": 0 },
    { "id": "first-wave", "type": "enemy", "name": "Up from the vats", "notes": "", "refs": [], "parent": "court", "x": 16, "y": -78, "enemy": "wickrunner", "count": 3, "radius": 3, "trigger": "ambush", "wave": 1 },
    { "id": "second-wave", "type": "enemy", "name": "The heavy guard", "notes": "", "refs": [], "parent": "court", "x": 38, "y": -76, "enemy": "waxknight", "count": 2, "radius": 3, "trigger": "ambush", "wave": 2 },
    { "id": "keeper", "type": "boss", "name": "The keeper", "notes": "", "refs": [], "parent": "court", "x": 32, "y": -66 },
    { "id": "chest", "type": "treasure", "name": "Treasure", "notes": "", "refs": [], "parent": "court", "x": 49, "y": -60 },
    { "id": "exit", "type": "exit", "name": "Exit", "notes": "", "refs": [], "parent": "court", "x": 36, "y": -86 },
    { "id": "view", "type": "note", "name": "Look back here", "notes": "The quay should be in sight.", "refs": [], "parent": "court", "x": 20, "y": -52 }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `site` | The level it is for, by its chart ID in [realms](realms/): the realm, a dot, then `arrival`, `west`, `watch`, `a`, `east`, `tide`, `b`, `gate`, `ruler`, `hunt`, `clue` or `secret`. Realms 1 and 2 are `shelf` and `orchards`. Leave it out if the plan is for no level in particular |
| `x`, `y`, `w`, `h` | Metres. A position is the middle of the item. **`x` runs east and `y` runs south**, so north is negative `y` |
| `angle` | Degrees, clockwise |
| `level` | Height of a room's floor in metres |
| `shape` | `rect`, `round`, `octagon`, or `polygon` with 3 to 128 `points` |
| `points` | Fractions of the room's box from its middle, -0.5 to 0.5. The outline must not cross itself |
| `role` | `quay` entrance, `hall`, `arena` combat, `gallery` side room, `vault` secret, `boss` |
| `clear` | Width of open floor that a fight needs. 0 if there is none |
| Paths | `corridor`, `bridge` or `stairs`. `way` is `main`, `side` (shortcut) or `secret` |
| `a`, `b` | Ends of a path or wall. With a `room`, `x` and `y` are fractions like `points`. Without one, metres |
| `level`, `end` on a path | Heights of its two ends. Linked rooms set these |
| `parent` | The room an item belongs to. Its `x` and `y` are still metres on the plan |
| `enemy`, `count` | An id from [Enemies](#enemies), 1 to 12 in a pack. See [Pack sizes](#pack-sizes) |
| `trigger` item | An area on the floor that calls waves when the player walks into it. Wave 1 comes at once, and each later wave when the one before is beaten |
| `trigger`, `wave` on an enemy or boss | The `id` of its trigger, and which wave it comes in, 1 to 9. Leave both out if it is there from the start. It appears where you place it, so do not drop it on the player |
| `zone` item | Reserved space that is not a room. Its `kind` is `architecture` (piers, kilns, cauldrons, towers), `hazard` (hot wax, water jets, a burning wick), `objective` (fire bowls, lamps, bells, altars, riddles) or `guide` (brass lines and medallions in the floor) |
| `shape`, `solid`, `height` on a `zone` | `rect` or `round`. `solid` blocks the way. Hazards and guides are usually not solid |

## Enemies

The twelve realms in the table below are in campaign order. **Never place an enemy from a later realm in an earlier realm's plan.** Every regional enemy belongs to its own realm first and must not appear before the player reaches it (for example, do not put Choir Stair or Silent Sea enemies in The Thousand Lamps).

Start with the level's own realm, then **Any realm** (and **The Tide, in crowds** where a swarm or Tide belongs). An enemy from an **earlier** realm may only appear as a rare guest with a clear reason in the notes. Those not made yet are described in [ENEMIES.md](../ENEMIES.md). The playtest gives them stand-in strength and speed.

| Realm | Enemies |
| --- | --- |
| Any realm | `wisp`, `choir`, `votary`, `hart`, `candle`, `weaver`, `sentinel`, `solarius`, `seraph`, `bellbearer` |
| The Tide, in crowds | `hound`, `pilgrim`, `fledge` |
| 1. The Halcyon Shelf | `usher`, `keeper`, `runner`, `mason` |
| 2. The Painted Orchards | `cherub`, `gardener`, `maw`, `graft` |
| 3. The Thousand Lamps | `porter`, `wickrunner`, `waxknight`, `lampthief` |
| 4. The Choir Stair | `prefect`, `page`, `imp`, `stall` |
| 5. The Silent Sea (not made yet) | `drownedknight`, `anchorcarrier`, `pearlwidow`, `keelcrab` |
| 6. The Court of Hours (not made yet) | `secondhand`, `clockworkconfessor`, `hourglasswraith`, `timeleech` |
| 7. The Ivory Throne (not made yet) | `ivorypaviser`, `crownlancer`, `mirrorsquire`, `oathsurgeon` |
| 8. The Foundry of Wings (not made yet) | `winglesssmith`, `furnacegolem`, `moltenseraph`, `rivetsaint` |
| 9. The Archive of Names (not made yet) | `inkhound`, `marginscribe`, `namecollector`, `palimpsest` |
| 10. The Winter Basilica (not made yet) | `cathedralwolf`, `frostboundnun`, `icepenitent`, `thawbearer` |
| 11. The Garden of Eclipses (not made yet) | `sunblindmoth`, `prismlily`, `shadegrazer`, `sundialmantis` |
| 12. The Unsetting (not made yet) | `dawnherald`, `horizoncutter`, `suneater`, `vesperferryman` |

## Pack sizes

These numbers come from the twelve Thousand Lamps levels, the first to be filled properly. They are still being playtested, so they may change. Start from them, and say in the notes why a fight needs more or fewer. **The game places what the plan says**, so the counts are the real fight, not a sketch of it.

A full-length level holds **about 150 to 280 enemies** in 25 to 55 groups. Six in ten are Candle Pilgrims, which fall in a hit or two.

There are two kinds of group. Use about five small groups for every three crowds.

- **A small group is 1 to 4 enemies** with some weight to them: a pair of Wick Runners, a Wax Knight alone, or a Porter with a Votary and a Knight.
- **A crowd is 8 to 10 enemies:** one pack of 7 or 8 Candle Pilgrims, often with one or two Votaries, Wick Runners or a Wax Knight among them.

How to place them:

- **One kind to a pack.** For a mixed group, place two or three packs close together. Packs in the same room that are less than 11 m apart wake together and fight as one group.
- **Keep separate groups apart.** The next one is usually 13 to 17 m away.
- **Fill the whole main way**, with a group about every 20 m. That includes the corridors, bridges and stairs between rooms, not only the rooms.
- **Fill rooms by their size:** about one enemy for every 120 m² of floor, and as many as one for every 85 m² where it should feel crowded. A room of 60 by 60 m takes about 30.
- **Few heavy ones.** Place heavy or special enemies, such as Porters, Wax Knights, Lamp Thieves and Candlemothers, one at a time and rarely in twos. Votaries and Wick Runners come in ones and twos.
- **Spread them out.** A `radius` of 1.5 suits one or two enemies, and about 3 suits a crowd.
- **Waves are smaller:** 2 to 6 enemies each, usually in two or three waves. Where the waves are the whole fight, as in The Spindle, each has 12 Pilgrims and one or two others.
- **Leave some rooms empty.** The secret room, the boss’s court and the room with the exit have nobody in them. The first enemy stands 20 to 25 m from the start.

Rooms to copy from:

| Room | Size | Who is there |
| --- | --- | --- |
| Waxworks, The receiving hearth | 62 × 46 m | 15 Pilgrims, 7 Votaries, 4 Porters, 3 Wick Runners, 1 Wax Knight, 1 Lamp Thief |
| The Vigil, Unspoken names | 78 × 46 m | 16 Pilgrims, 6 Votaries, 4 Wick Runners, 1 Porter, 1 Wax Knight, 1 Lamp Thief, 1 Candlemother |
| Waxworks, The wick store | 32 × 40 m | 8 Pilgrims, 3 Votaries, 2 Wick Runners, 1 Wax Knight, 1 Lamp Thief |
| Waxworks, The crane perch (side room) | 26 × 26 m | 8 Pilgrims, 1 Votary |
| The Vigil, Vigil terrace (a quieter room) | 36 × 36 m | 2 Votaries, 1 Porter, 1 Candlemother |
| Waxworks, The Great Casting Hall | 70 × 58 m | Wave 1: 1 Wax Knight, 1 Porter, 1 Wick Runner. Wave 2: 2 Wax Knights, 1 Lamp Thief, 1 Wick Runner |

In another realm, keep these numbers and change who fills them: the realm’s own four for the heavy and special places, lighter ones from **Any realm** beside them, and a small creature from **The Tide** for the crowds.

**Do not copy the counts from the plans for realms 4 to 12.** They were drawn before the Thousand Lamps were filled and hold far fewer enemies, most of them under 25.

## Limits

- One floor at each spot. A path cannot pass over or under another at a different height. Rooms at different heights must not touch: join them with stairs.
- Stairs need at least 1.25 m of length for each metre of climb, and look right with 2 m or more.
- Paths run straight. For a bend, add a small room at the corner.
- A path that runs through a third room opens into it. Go round unless you want that.
- A door cuts an opening in a wall, so place it on one. Make it 1.7 m or wider.
- Never include enemies from a later realm than the level's own (only its own realm, **Any realm** / **The Tide**, or rarely a justified guest from an earlier realm).
- The playtest shows every enemy as the same training figure, sized to fit. Hazards do no damage there. Say in the notes what each one should do.
- One start, one exit and up to 500 items.
- A plan is not a level yet. It does not appear in the game until someone builds it.

## Grey levels

`greybox.html` shows sixteen plans as grey levels to walk through: The Vigil, The Spindle, The Processional and The Snuffer from The Thousand Lamps, and all twelve levels of The Choir Stair. Choose the realm at the top. Serve the folder and open the page on a phone or a computer. The furnishings are drawn in `greybox/sets.js` and placed by `greybox/dress.js`, and `greybox/fit.js` holds the result against [the rules for building a level](../docs/BUILDING_LEVELS.md). Organ pipes, ruby windows, bell frames and stall banks for The Choir Stair are in `greybox/organ.js`, and its great instruments, ruined chapels and works are in `greybox/instruments.js`. Run `node --test tests/greybox*.test.js` after a change. Each level has a file in `greybox/` that says which rooms are a little smaller than planned, what stands in them, and where the plan and the paintings disagree. The plans themselves stay as they are. To see a painting beside the grey version, put the level's concept art in `greybox/art/` (kept out of GitHub) as `vigil-1.jpg` to `vigil-4.jpg`, and likewise for the other levels under the names in their `views`.

Four more Thousand Lamps greyboxes use the Cirrus Explore geometry. Open [The Unlit Nave and The Citadel](../tools/cathedral-review/index.html) or [The Shadow Play and Behind the Veil](../tools/cathedral-review/index.html?finale) on the local server. The [cathedral review guide](../tools/cathedral-review/README.md) covers the Explore links, room views, measurements and model exports.

### Grey levels in Explore

The grey levels also open in the game, from the list of stages in **Explore** or by link, such as `/?explore=lamps&stage=vigil` or `/?explore=stair&stage=open-book`. They are marked **Greybox** in the list. On the public site (`github.io`) they are left out and the realm's usual scenery stands there instead.

To add one:

1. Save the plan as `plans/<realm folder>/<level>/<level>.cirrus.json` and write `greybox/<level>.js`, whose default export is the level.
2. Add a line to `stages` in `js/plan_stages.js`: `'stair/first-breath': grey('04-choir-stair', 'first-breath', 'first-breath', 'organ')`. The key is the realm and the stage's name in the address (its title on the chart in lower case, without "The", with hyphens). After it come the realm folder, the level folder, the file in `greybox/` and the palette (`hall` for The Thousand Lamps, `organ` for The Choir Stair).
3. Add the stage's name to `GREY` in `tests/greybox_explore.test.js`. It checks that every room can be reached on foot and that nothing stands where a jump lands.
4. Run `node tools/preload.mjs`, then the tests.

When a level gets its real models, replace its `grey(...)` line with a full entry like the others. The label goes, and the public site shows it at the next release.
