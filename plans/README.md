# Designing a level

This folder holds level plans, drawn by a person in the [level editor](../docs/LEVEL_EDITOR.md) or written by an AI. Both use the same `.cirrus.json` file. James walks every plan in the editor and decides which ones get built.

## For the person asking

Give each level a brief: the realm, which of its twelve levels it is ([the full list, with bosses](LEVELS.md)), the mood, one main idea, and a painting if there is one. For example:

> Read `plans/README.md`, then design The Citadel of the Silent Sea, where Admiral Vesper waits. A wrecked flagship lies across the middle, so you fight round it, then through it. Lonely, wide and open. End on the admiral's deck.

To look at a plan, run `npm run editor` and drop the file onto the page. Pin notes on anything that is wrong, choose **Export**, and put the file back here under the same name. Then ask for a revision.

## For the AI

1. Read the brief. Find the level in [LEVELS.md](LEVELS.md), which says whether it has a boss and what the player does there. From The Thousand Lamps on, read its realm's page in [realms](realms/) too. Look up the realm in [REALMS.md](../docs/realms/REALMS.md), its bosses in [BOSSES.md](../BOSSES.md) and the look of the game in [ART_DIRECTION.md](../ART_DIRECTION.md).
2. Study the plans already here. Run `npm run plan` to have them described and drawn. Plans by James show what he likes.
3. Decide what the player sees, does and remembers in each room before you place anything.
4. Write `plans/<name>.cirrus.json`, where the file name is the level's name in small letters with hyphens. Many levels share a name, so put the realm in it: "The Citadel, Silent Sea" is `the-citadel-silent-sea`. A throwaway script is fine for the sums. Keep it out of the repository.
5. Run `npm run plan -- plans/<name>.cirrus.json`. **Look at the picture it saves beside the plan.** Put every problem right, think about every remark, and go round again until you would be glad to walk it.
6. Say in a few lines what the idea is, how the route runs and what you are unsure about. Only James can say whether it is fun, so never claim that it is.

Change only your own plans. Leave James's plans as they are unless he asks. To revise one of yours, read every note in it, including the pinned **Note** items. Remove a pinned note once you have dealt with it, and say what you did about each.

## What makes a good plan

- **One idea that you could tell a friend.** If two of your levels could swap names, one of them needs a new idea.
- **A route that turns.** 400 to 500 m from start to exit, measured straight. The main route bends, climbs or doubles back.
- **Choices.** At least one loop or second way round, and one secret worth finding.
- **Rhythm.** Follow a tight passage with a wide room, a fight with a quiet view, a climb with a look back.
- **Room to fight.** The example gives its fights 42 to 48 m of clear floor and its boss 33 m. Reserve areas for pillars, wrecks and machines. They turn an empty floor into a place.
- **Different shapes.** Mix ovals, octagons and freeform rooms. A row of rectangles looks like an office.
- **The right ending.** Only five of a realm's twelve levels have a boss. Give the others a last room that suits their job. The Waxworks example has a boss marker, but Waxworks has no boss in the game.
- **Notes.** Say what stands in each room, where the light comes from and what the player should notice. Whoever builds the level works from these.

## The file

Every item needs an `id`, `type`, `name`, `notes` and `refs`. Leave `refs` as `[]`. Use readable ids of letters, digits, `-` and `_`. This is a whole plan. It has every type except `corridor` and `bridge`, which are written like `stairs`:

```json
{
  "format": "cirrus-plan", "version": 1, "id": "small-example", "name": "Small example",
  "notes": "Realm: The Thousand Lamps. Designed by: Claude. The idea in one sentence.",
  "items": [
    { "id": "quay", "type": "room", "name": "The quay", "notes": "Open sky to the south.", "refs": [], "x": 0, "y": 0, "w": 28, "h": 26, "angle": 0, "shape": "octagon", "role": "quay", "level": 0, "clear": 0 },
    { "id": "court", "type": "room", "name": "The court", "notes": "", "refs": [], "x": 30, "y": -70, "w": 48, "h": 44, "angle": 0, "shape": "polygon", "role": "arena", "level": 3, "clear": 20,
      "points": [{ "x": -0.5, "y": -0.3 }, { "x": -0.2, "y": -0.5 }, { "x": 0.5, "y": -0.5 }, { "x": 0.5, "y": 0.5 }, { "x": -0.5, "y": 0.5 }] },
    { "id": "climb", "type": "stairs", "name": "The climb", "notes": "", "refs": [], "a": { "room": "quay", "x": 0, "y": -0.3 }, "b": { "room": "court", "x": -0.1, "y": 0.3 }, "width": 8, "way": "main", "level": 0, "end": 3 },
    { "id": "screen", "type": "wall", "name": "Screen", "notes": "", "refs": [], "a": { "room": "court", "x": 0.3, "y": -0.5 }, "b": { "room": "court", "x": 0.3, "y": 0.5 }, "width": 0.6, "height": 3 },
    { "id": "screen-door", "type": "door", "name": "Hidden door", "notes": "", "refs": [], "parent": "court", "x": 44.4, "y": -82, "w": 4, "h": 1, "angle": 90, "hidden": true },
    { "id": "font", "type": "zone", "name": "Dry font", "notes": "", "refs": [], "parent": "court", "x": 14, "y": -58, "w": 5, "h": 5, "angle": 0, "solid": true, "height": 2 },
    { "id": "start", "type": "start", "name": "Player start", "notes": "", "refs": [], "parent": "quay", "x": 0, "y": 4 },
    { "id": "watch", "type": "enemy", "name": "The watch", "notes": "", "refs": [], "parent": "court", "x": 28, "y": -80, "enemy": "porter", "count": 3, "radius": 4 },
    { "id": "keeper", "type": "boss", "name": "The keeper", "notes": "", "refs": [], "parent": "court", "x": 32, "y": -66 },
    { "id": "chest", "type": "treasure", "name": "Treasure", "notes": "", "refs": [], "parent": "court", "x": 49, "y": -60 },
    { "id": "exit", "type": "exit", "name": "Exit", "notes": "", "refs": [], "parent": "court", "x": 36, "y": -86 },
    { "id": "view", "type": "note", "name": "Look back here", "notes": "The quay should be in sight.", "refs": [], "parent": "court", "x": 20, "y": -52 }
  ]
}
```

| Field | Meaning |
| --- | --- |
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
| `enemy`, `count` | `porter`, `wickrunner`, `waxknight` or `lampthief`, 1 to 12 in a pack |

## Limits

- One floor at each spot. A path cannot pass over or under another at a different height. Rooms at different heights must not touch: join them with stairs.
- Stairs need at least 1.25 m of length for each metre of climb, and look right with 2 m or more.
- Paths run straight. For a bend, add a small room at the corner.
- A path that runs through a third room opens into it. Go round unless you want that.
- A door cuts an opening in a wall, so place it on one. Make it 1.7 m or wider.
- The editor has only the four enemies of the Thousand Lamps. For other realms use the nearest one, and name the enemy you mean in the pack's notes.
- One start, one exit and up to 500 items.
- A plan is not a level yet. It does not appear in the game until someone builds it.
