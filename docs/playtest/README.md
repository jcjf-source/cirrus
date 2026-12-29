# Cirrus playtest kit

[Run the game locally](../../README.md#run-it) and open [Sandbox](http://localhost:8000/?dev=lab). Select **Open file** and choose any of the 37 JSON setups below. On a phone, look under **Sheet**. You can edit the draft before you spawn.

## First comparison

1. In [Learn the sets](01%20Learn%20the%20sets/), open file **09**, Glass of the Meridian. Spawn the dummy. Stay beyond seven metres and shoot twice. Hold the third shot and release on the gold flash.
2. Open **Report → Timeline → Four-piece effects**. Look for the second arrow, then check the hit log to see when it landed.
3. Press **G** or tap **Sandbox** and open file **10**, The Fox’s Wedding. Stand within five metres and tap the third shot early to spend two sparks.

The [drill cards](Drill%20cards.md) cover all 18 outfits. Each subclass gets an A set that enhances its signature mechanic and a B set that changes how it plays.

## Matched fights

The [Pascal comparisons](02%20Compare%20against%20Pascal/) give each subclass two level 40 setups. Save them to **A** and **B**. Both use the same skills, stars, item level, opponent and rules. Swapping the shared slot gives one set four pieces and the other three.

Start with invulnerability and repeatable player rolls. Enemy actions can still vary. Turn off invulnerability to test survivability.

The [level 200 Marksman](03%20Level%20200/) uses a +6 level 161 bow with opposite damage rolls. Use the dummy first. When switching to a boss, set a gear reference under **Encounter**. Campaign heroes still cap at level 40.

## Build the offline armoury

From the repository root, run the following command with Node.js. No package installation is needed.

```sh
node tools/armoury/build.mjs
```

Open `Cirrus-armoury.html` from the repository root in a modern browser. It includes the outfit views, chart, skill and equipment editors, drill instructions and field tests. **Save file** exports a build and encounter for Sandbox. **Open game** uses the local server on port 8000.

The [CSV](field-tests.csv) records 1,080 scripted comparisons across nine subclasses, two levels, four encounters, five outfits and three seeds. Another 108 fights enable player damage and 90 allow extra time. The guide reads this fixed snapshot when built. See [reproduction steps](../../PATH_SETS.md#reproduce-a-comparison) to run a new benchmark.
