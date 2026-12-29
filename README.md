# Cirrus

A dark baroque action RPG prototype among floating islands. Fight the creatures of light with the Gladiator’s greatsword, the Huntsman’s war bow or the [Penitent’s funeral bell](#the-penitent).

Each class has three paths. Try any of the [nine subclasses](PATHS.md) in **Characters → Practise a path**. The campaign caps heroes at level 40. **Stars → Plan** lets you build ahead to level 200.

Each path has [two four-piece sets](PATH_SETS.md). Hunt the pieces in the campaign or open **Sandbox** on the title screen. You can [test a build](SANDBOX.md) against any boss, assemble an enemy pack or time a run on a training dummy. **Characters → Test a copy** starts with your active hero’s gear, stars and skills.

To compare builds, save **A**, switch outfits or change a roll, then save **B**. Choose the same timed dummy test for both builds. **Report → Timeline** shows when each build dealt damage and triggered set effects. **Load setup** restores an attempt to the editor.

The [playtest kit](docs/playtest/README.md) includes 37 setups you can open in Sandbox, an offline build planner and the results of 1,278 scripted trials.

See the [development roadmap](ROADMAP.md), [enemy concepts by realm](ENEMIES.md), [boss roster and encounter ideas](BOSSES.md) and [existing art references](ART_DIRECTION.md).

## Development and releases

Start work from `main` and target `main` in pull requests. It includes the second wave of development from `second`. The [realm guide](docs/realms/REALMS.md) lists the selected designs, model briefs and checklists.

Only `live` publishes the [public game](https://jcjf-source.github.io/cirrus/). For a release, review the changes from `main` into `live`, test that build, then merge into `live`. [The Pages workflow](.github/workflows/pages.yml) publishes the runtime files on that push. To retry a deployment manually, select `live` in GitHub Actions. Check the build ID in the game’s menu against the tested build.

The game, tests and Pages build work from a clean checkout. Published images live under `art/`. The Armoury uses the game’s models and textures for every preview. Run `node tools/preload.mjs` after changing scripts, styles or the asset index, then `node --test "tests/*.test.js"`.

The original paintings and review images live in a separate archive. To rebuild a model that needs one, place the relevant files under the ignored `concept-art/` directory at the project root, preserving their archive paths. Keep an independent backup. For equipment, the skin tools read armour and set sheets from `concept-art/hero/` and sword sheets from `concept-art/items/`.

## Run it

Start a web server in the project root. There is no build step.

```
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, use `python -m http.server 8000 --bind 127.0.0.1`. Open http://localhost:8000. The local server now works without internet access. It serves the same Three.js 0.170.0 and Gowun font faces as the Pages build. Opening `index.html` directly cannot load browser modules.

With Node installed, `npx serve . -l 8000` also works from this folder. Use the same browser, host and port each time to see your local saves. The build ID at the bottom of **Menu** also appears in combat report exports and on startup errors. Compare it with the ID printed by `node tools/preload.mjs` when checking for an older copy.

The title tracks game files, islands and scenery, characters, and lighting and effects. Each bar counts completed files or preparation steps. The caption names the current task. Play becomes available once the starting scene is ready. Other bosses and music can load in the background. If a required file or the 3D renderer fails, **Try again** reloads the page.

The title music starts when the menu is ready. If the browser needs a gesture, choose **Play theme** beside the speaker. The speaker and the Music slider keep their saved settings.

## Explore the twelve realms

Choose **Explore realms** on the title screen to walk through any of the twelve landscapes. Explore uses a temporary character. There are no enemies, locked gates, rewards or changes to your crew. The campaign still ends in the Painted Orchards.

Move with **WASD** or the **arrow keys** and roll with **Space**. Drag to turn and tilt the camera, then scroll to zoom. The **eye** or **L** switches between a low view and the usual camera. **O** switches between wide and close views. On a touchscreen, drag to move and tap the eye to look around with the other thumb. The steering side follows your control settings.

Open **Map** with **G**. Choose a numbered stop or any of the five boss arenas. The blue marker shows your position and viewing direction. **Hide controls** or **H** clears the screen for a screenshot. Click, tap or press **H** to bring the controls back. Select the realm name or press **Esc** to change realms or return to the main menu.

The address updates when you select a stop, arena or view. Try [the ship graveyard](http://localhost:8000/?explore=sea&at=5), [the Anchorite’s circle from above](http://localhost:8000/?explore=sea&court=anchorite&at=arena&wide) or [the Lighthouse from ground level](http://localhost:8000/?explore=sea&court=lighthouse&at=arena&look). The link recalls the camera mode. You can drag and zoom again after opening it. Use the same query on a deployed copy. The [realm concept index](docs/realms/REALMS.md) lists the chosen paintings.

| Local walk | Look for |
| --- | --- |
| [The Halcyon Shelf](http://localhost:8000/?explore=shelf) | Staggered quays, porticoes and projecting gardens |
| [The Painted Orchards](http://localhost:8000/?explore=orchards) | Two paths through the blossom trellises |
| [The Thousand Lamps](http://localhost:8000/?explore=lamps) | A continuous candlelit nave with a side chapel |
| [The Choir Stair](http://localhost:8000/?explore=stair&stage=first-breath&look) | Climb through a pipe organ to a broken rose window |
| [The Silent Sea](http://localhost:8000/?explore=sea) | Tidal pools, stranded ships and exposed salt flats |
| [The Court of Hours](http://localhost:8000/?explore=hours) | A clockwork plaza, a choice of routes past the pendulum, and a landmark of its own round the last floor of each of the twelve stages |
| [The Ivory Throne](http://localhost:8000/?explore=ivory&stage=causeway) | Follow the worn carpet to the empty throne and come back through either aisle |
| [The Foundry of Wings](http://localhost:8000/?explore=foundry) | A network of hot and cold channels beneath iron gratings |
| [The Archive of Names](http://localhost:8000/?explore=archive) | Stacks of books, a working press and pools of ink |
| [The Winter Basilica](http://localhost:8000/?explore=winter) | A frozen nave with two transepts and a hidden ember |
| [The Garden of Eclipses](http://localhost:8000/?explore=garden) | Curved paths around a central glasshouse |
| [The Unsetting](http://localhost:8000/?explore=unsetting) | Split approaches to a scorched solar ring |

The [landmark guide](docs/realms/landmarks/README.md#where-to-find-them) links directly to the twelve new models on these walks.

### Climb the Choir Stair

At **First Breath**, follow the brass lines from the compass. The pipe seals lead left to the choir stalls. The bell seals lead right to the [viaduct](http://localhost:8000/?explore=stair&stage=bell-walk&look). Both routes meet at the fan stair. Follow the roses up to [Evensong](http://localhost:8000/?explore=stair&stage=evensong&look) or the wing west to [The Glass Soloist](http://localhost:8000/?explore=stair&stage=glass-soloist&look). Behind the organ, look for a keyboard and a broken comb on the way to [The Rest](http://localhost:8000/?explore=stair&stage=rest&look).

The [twelve stages](docs/realms/lamps-and-choir/README.md#j--the-twelve-stages-of-the-choir-stair) share a single landscape. Use **Map** to find the side passages, or select a stage name to jump to its opening view. **The original walk** and the [original arenas](http://localhost:8000/?explore=stair) are still available.

Choose **Overlook** beside the stage name to see the climb from outside. Try [the open bell](http://localhost:8000/?explore=stair&stage=belfry&look=overlook) and drag down to look up into its mouth. Change stages to compare the vaults. Use the eye button to reset the angle. Move or press **Return** to resume your walk.

### Walk the Ivory Throne

Start at [the threshold](http://localhost:8000/?explore=ivory&stage=causeway&at=1) and follow the gold stitching. At the throne, turn around. Take the west aisle through [the chapel](http://localhost:8000/?explore=ivory&stage=keep-it-dark) or the east aisle through [the sword gallery](http://localhost:8000/?explore=ivory&stage=sword-rack). Both return to [Audience Court](http://localhost:8000/?explore=ivory&stage=audience-court). Walk up to the bronze seam to open the doors.

Use **Inspect** to orbit a detail or **Overlook** to see the whole court. Move to return to the same spot. **Map → All 27** shows every landing. For directions on foot, choose **Guide me** before picking a destination. The stage list also includes **The original walk**, and **Map → Mission layout** opens the original rooms for this chart site. See [the twelve stages and their modelling guide](docs/realms/IVORY-THRONE.md) for camera links, measurements and the Blender workshop.

For a [single-file walk](tools/ivory-workshop/README.md#make-the-playable-walk) without a game server, run `node tools/ivory-workshop/visit/build.mjs ../Cirrus-Ivory-Throne-Walk.html`. Open the HTML in a browser with WebGL 2. This edition is silent and keeps progress only until you leave the page.

### Try the Thousand Lamps walk prototype

Run `node tools/lamps-walk/serve.mjs` from the repository root and open [the Tithe Door](http://127.0.0.1:43175/). The prototype connects eleven experimental layouts to the original approach to Ignace. Its local server keeps the painted stages in the regular game intact.

Choose either door, or select the stage name to jump to any of the twelve sites. **Map** moves you to a stop. **Vista**, **Plan** and **Walk** cycle through the camera views. Try [the Vigil as the Penitent](http://127.0.0.1:43175/?explore=lamps&stage=vigil&class=penitent&look) or [the Waxworks as the Huntsman](http://127.0.0.1:43175/?explore=lamps&stage=waxworks&class=huntsman). The walk uses a temporary crew. Stop the server with **Ctrl+C**.

Run `node --test tools/lamps-walk/route.test.mjs` to check the routes and server. The optional [browser review](tools/lamps-walk/review.mjs) uses Playwright and Chrome. Set `CHROME_PATH` to use a local Chromium executable. Check the paths and sightlines with `node tools/lamps-walk/review.mjs arrival all --sight`, or test candle and flame visibility with `node tools/lamps-walk/review.mjs --firelight`.

## Try the campaign

The player campaign has **two realms, 24 sites and 10 bosses**. Florimond, ruler of the Painted Orchards, ends the campaign. Both realms stay open for unfinished paths, bounties, secrets and rematches. A crew saved beyond the Orchards boards the ship. Autosave and export keep its previous voyage until you choose a new one.

**Set sail** starts a fresh crew with the Gladiator. Open **Characters** on the title screen to recruit a **New Huntsman** or **New Penitent** and switch between your heroes. Follow the gold tip at your feet across the bridges. The island counter and the pause menu show what to do next. A side trip to a vault is optional. Open its chest and return across the same bridge.

Defeat Aurelienne to steal **Second Verse**. Board the airship and choose **Equip fragment** to open the Reliquary in Skills. Each hero has one socket. Second Verse fits Earthsplitter or Eclipse Leap on a Gladiator, Recall or Phantom Step on a Huntsman, and Last Rites or Pallbearer on a Penitent.

Open **The Firmament** with **G**, from the pause menu or by boarding the ship after a victory. Select a destination to see its objective, approach length, omens, gear level, rewards and the routes it opens. With a destination focused, the arrow keys move around the chart. A locked destination can show the next available step. After a clear, **Spoils** reviews the rewards and **Back** lets you collect missed gear. Setting sail abandons the current encounter. Returning to a cleared boss skips the intervening islands.

- **The Halcyon Shelf** splits after the opening voyage. Fountain Court leads through the Last Fountain to Pascal and The Condemned. Honour Guard leads through the Spillway to the Nine Doves and Regalia of the Storm. Either duel opens the way to Aurelienne. Win both to hunt Dame Parasol. Finish Still Water after the ruler to find the Other Guest.
- **The Painted Orchards** teach fruit and hedge interactions before the Orchard Widow and Pippin. Win both duels to race the Gleaner. Defeat Florimond and set the table at A Place for Three to find the Guest Beneath the Table.
- **Voyage length** — The Shelf has three approach islands for a mission, four for a first duel and five for its ruler. The Orchards add one to each. Hunts, secrets and boss rematches go straight to the arena. Voyages already in a save keep their original length.
- **Hidden packs** wait on the first approach island of both realms. Break all three blue urns or golden boughs to summon the guardians. Urns stun nearby enemies. The pears from cut boughs can restore Umbra. Direct rematches skip the approach.
- **Altar defence** begins when you stand beside the altar after clearing its guards. In a mandatory defence, leaving the court pauses the defence and its timer. Return to continue. If the altar falls you can try again on the same island.
- **Threat** rises as you cross realms. Gates, rulers, hunts and secrets add a level. Your tier raises it further. The chart previews the resulting gear level. Winning at your highest tier unlocks the next one, and **Try Tier** jumps to it. Rematches start one tier above your best on that boss. New missions keep the tier you last chose.
- **Champions** stand 50–100% taller than regular members of the same pack. The winged helm marks their plate. Swift champions attack sooner, Hallowed champions renew their shields and Radiant champions fire bursts of bolts. Fill the thin gold bar, then face the broken champion up close and press Attack. See [Compare champions](#compare-champions) to rehearse a pair.
- **Menu → Field guide** opens the attacks and counters for the current voyage. Use **Nearby** during a fight, or follow a hit in the combat report to see the warning for that move. Search by creature, champion name, trait or attack. Search **lethal** to bring up moves that can kill at full life. Practice includes the courts of the Thousand Lamps and the Choir Stair.
- **Gear → Inspect** shows the worn outfit. Select **Try on** on a bag item and use **Show worn** to compare at the same angle. Swipe or drag across the portrait, select a view, or focus a view button and use the arrow keys. On a phone, **Bag ↓** and **Worn ↑** jump between equipment and inventory.
- **Bag search** accepts several words together, including stats, slots, sets, powers, saved builds and the boss that awarded a trophy. Press **/** to search. Down enters the results. Use arrows, Home or End to choose a piece, then Enter to focus its action. Review **Wear best** and **Scrap** against the filtered selection before confirming.
- **Skills → Path** shows the five talents of each subclass. Change freely. **Equip suggested skills** also replaces the forms on your unlocked abilities. Leave it clear to keep your choices. **Arrange bar** swaps two positions, including the second position used by right-click.
- **Stars** highlights the path to a selected star and shows how many points it costs. Drag to pan, pinch or scroll to zoom, or focus the map and use the arrow keys. Home returns to the centre. Press Enter to move to the next action. **Fit** shows all 312 stars. **Plan** offers a route for your path and separate level 40 and 200 previews.
- **Reassign stars** appears when you can reach a star by moving points. Pick stars to give up. The preview lists disconnected branches, names any keystones at risk and lets you compare stats. Review the route and apply it in one step. **Undo** restores the previous chart. Saved builds stay intact.
- **Gear → Stats** breaks each bonus down by source. **Compare stats and powers** on a bag item or saved build previews its effect on skills, active sets and powers. Tick **Changes only** to focus on the difference.
- **Gear → Manage gear** compares [duplicate mythics and set pieces](LOOT.md#managing-duplicate-gear) across the bag and hold. Review spare rolls, learn several powers together or equip straight from the hold. You can send spare copies there automatically under Gear’s pickup rules.
- **Gear → Wanted rolls** lets each hero [save up to six rules](LOOT.md#wanted-rolls). Pick a named mythic or set piece, copy a selected item’s affixes, protect matches from automatic scrap and look for upgrades that meet any one rule. **Where to hunt** lets you pin a source and count matching copies on the Firmament.
- **Gear → Builds** saves six named configurations per hero. Copy a build or edit its gear, stars, skill forms and fragment without equipping it. **Replace** updates just the selected section. **Use in builds** on an item card lets you update several [builds](LOOT.md#saved-builds) at once.
- **Firmament → Builds** shows the outfit you’re wearing before you sail. Choose a saved build, compare it and select **Equip & return** to keep the same destination, sun and tier.
- **Plan upgrades** previews forge costs for one item or a whole outfit. [Set a shard limit](LOOT.md#planning-upgrades) and compare a suggested plan with your current gear before spending.
- **Better rolls** checks for [stronger copies of the same mythics and set pieces](LOOT.md#finding-better-rolls). Compare the whole outfit for a particular skill or stat. Apply the swaps to worn gear or one saved build.
- **Gear → Find loot** shows the [ten signature rares and regional pools](LOOT.md#carry-rewards). Carry the sun to hunt a boss power. Four misses against the same boss guarantee it on the next Carry victory. Pin a reward to follow its route from the Firmament, even while unlocking the source. Filter your bag, lock favourites, or graft one line between rares at the forge.
- **Deathless trophies** are available from all ten campaign bosses. In **Gear**, select any item, then **Find trophies**. Choose a base and **Show on chart**. Clear the Relit voyage without dying to trade a random rare for the displayed trophy. [Equipment and art coverage](LOOT.md) lists the shared shapes and the four sets.
- **Ship’s hold** opens from Gear or the Firmament when you have items waiting. Compare a piece, claim it individually or filter the list and claim as many as fit. Uncollected [champion prizes](LOOT.md#champion-prizes), set pieces and mythics follow you to the ship.
- **Review drops** on the Firmament lets you collect ordinary equipment left on a cleared island. Claim individual items or filter the list and take the highest rarities that fit. The remaining drops disappear when you sail or reload.
- **Farming sets** — The crew’s first win in each branch duel guarantees a featured set piece with either sun choice. Ordinary duel rematches have a 40% chance. All other Relit clears, including rematches, have a 60% chance. Missing pieces come first. The Firmament counts equipped items, the bag and the ship’s hold.
- **Carry sun** grants a miracle on a perfectly released third blow. Select a defeated ruler as patron to change the miracle. **Relight** adds an omen and offers the featured set bonus. If the bag is full, the ship’s hold stores the bonus and any trophy.

All ten campaign bosses have individual fights, models, portraits and arena layouts. All eight regional enemies have their own models too. The [court decorations](ART_DIRECTION.md#models-for-the-first-two-realms) include banners, braziers, seed pods and Florimond’s antlers. Across the full roster, 22 bosses have original models and 44 use borrowed rigs. Timing, rewards and balance are provisional.

### The Gladiator

The **Castellan** braces during a wind-up and spends seals on a counterattack. The **Bloodletter** stacks sword cuts to harvest with a hook or spin. The **Revenant** leaves spectral blades behind and calls them across the battlefield. [Take a level 40 Revenant into the Proving Ring](http://localhost:8000/?dev=revenant&level=40&target=rounds) to try the crossing attack.

### The Huntsman

Open **Characters → Try chained arrows** or [enter the Chain Yard](http://localhost:8000/?dev=chains). Click **Practice** for a level 8 Gaoler with all six skills and invulnerability. Aim at the front row and press **F** to hang them, **E** to throw a net past them and **Q** to reel them into a sweep. Try **C** on a straggler. Use **Menu → Exit practice** to return to the title. This leaves your crew untouched.

Hold left mouse or **J** to shoot. Aim at a foe to pierce it or at the ground to set up a return. Touch controls aim for you. The last three ordinary arrows stay planted. Step back to pull the chains taut, then move sideways to cut through enemies. Each chain cuts each foe once. Press **Q** to rip the arrows home along the floor guides. Returning arrows drag lesser foes with them. Champions, heavy enemies and bosses hold their ground and take extra guard damage.

| Key | Level | Skill | How to use it |
| --- | --- | --- | --- |
| Q | 1 | Recall | Pull every arrow back through the pack. The number on the button counts available arrows. |
| E or right mouse | 1 | In Flight | Fire three arrows in a fan. Try Folded Wings against a single foe. |
| R | 2 | Phantom Step | Shoot from your old position and slip in the direction of travel. Stand still to sidestep. Your regular dodge stays ready. |
| F | 3 | Fowler’s Knot | Stretch a wire across the approach. Recall removes it. |
| C | 4 | Draw Dead | Fire a guard-breaking broadhead and gain Umbra and Focus. |
| X | 5 | The Royal Hunt | Drop a crown of arrows beyond your target. Recall them alongside your ordinary shots. |

For the original bow skills, choose **Characters → Practise as the Huntsman** or [practise against Pascal](http://localhost:8000/?dev=huntsman). This build uses **False Home**. Aim at Pascal, press **E**, step aside with **R**, then press **Q** within two seconds. The arrows converge on the feather where you were standing. With **Deep Quiver** you can keep five ordinary arrows at the cost of 20% basic shot damage. **The Empty Perch** adds one ghost arrow to your next Recall if three ordinary returns hit the same foe.

In **Skills**, pick a technique in place of a regular form. It keeps the same button, level requirement, Umbra cost and gear bonuses. Mix techniques from any path.

| Key | Technique | What to try |
| --- | --- | --- |
| Q | Reaper’s Sweep | Keep enemies close. Ordinary arrows spin around you before coming home. |
| E | Dragnet | Fire a fan past the pack. Recall while the enemies are between the outer chains. |
| E | The Lost Falcon | Send a bird through three marks. Against one foe it circles back for another pass. |
| R | Grapnel | Aim at a planted arrow to reel yourself up to 10 metres along its chain. Save your dodge for the next attack. |
| F | The Gallows | Hang lesser foes on a wire, then slam them down. |
| C | The Harpoon | Haul a target back with an oversized hook. It reels itself in and grants Focus. |
| X | Iron Maiden | Trap the pack in eight chains. Wait for the cage to close before recalling its arrows. |
| X | The Great Hunt | Rain 24 arrows over the court. They retract automatically, or you can call them early. |

Choose a path from **Stars** or **Skills**. The first talent is active immediately. The others unlock at 3, 8, 18 and 32 charted stars. Switching is free and saved builds remember the path with their stars.

- [The Gaoler](http://localhost:8000/?dev=chains) starts with stronger pulls and guard damage. Cut foes to make them bleed, then land three ordinary returns on one target for an explosion.
- [The Marksman](http://localhost:8000/?dev=marksman) rewards distance and timing. Fight beyond 7 metres and release the third shot on the gold diamond for two ghost arrows.
- [The Falconer](http://localhost:8000/?dev=falconer) calls a familiar every third shot. Let the Lost Falcon finish its flight, then Recall three ordinary arrows to summon three hawks.

Add `&class=huntsman` to other practice and exploration links. Try [a live rematch](http://localhost:8000/?dev=pascal&class=huntsman), [a full bag](http://localhost:8000/?dev=gear&class=huntsman) or [an empty realm](http://localhost:8000/?explore=shelf&class=huntsman).

### The Penitent

*She once rang the bell for the condemned. Three still answer.*

The **Cantor** sends singers with each bell swing, the **Martyr** shatters relics and the **Inquisitor** gathers proof against one witness. [Try the Cantor in the Proving Ring](http://localhost:8000/?dev=cantor&level=40&target=rounds).

Open **Characters → Practise as the Penitent** or [face Pascal](http://localhost:8000/?dev=penitent). Click **Practice** for a level 8 hero with three lit masks. Press **E** to send a shade, **C** to replace its mask with a red one, then **Q** for two blasts. This practice crew is invulnerable to enemy damage. Blood Tithe still costs life. **Menu → Exit practice** returns you to your saved crew.

Choose **Characters → New Penitent** for the campaign. You start each attempt with one ivory mask. Hold left mouse or **J** to swing, or hold the bell on touch. Every third swing that connects earns one ivory soul, up to three. Each swing counts once even in a crowd. You can earn all three against one boss. Release the third blow on the gold gleam for a heavy toll.

| Key | Level | Skill | How to use it |
| --- | --- | --- | --- |
| Q | 1 | Last Rites | Spend all lit masks on the cursed foe or your target. Three souls ring twice at full strength. |
| E or right mouse | 1 | Pallbearer | Spend one soul to call a shade for a single heavy swing. Red goes first. |
| R | 2 | Absolution | Spend one ivory soul to heal 20% of maximum life and push foes back. |
| F | 3 | False Witness | Curse a foe for eight seconds. The next bell swing to hit it counts twice and repeats on nearby enemies. |
| C | 4 | Blood Tithe | Give 25% of maximum life for a red soul, Umbra and Fervour. Only Last Rites and Pallbearer can spend a red soul. |
| X | 5 | Vespers | Stand still through three peals. Each peal that hits earns one ivory soul. Dodge to stop early. |

Choose one of three forms per skill in **Skills**. **The Fourth Voice** reserves a quarter of your life for a permanent mask on the bell. It repeats your last bell strike once per soul spent, even on a heal. Echoes never earn souls. With **The Bell Without a Tongue**, each departing Pallbearer hits a wider circle.

Add `&class=penitent` to practice and exploration links. Try [the Tide](http://localhost:8000/?dev=shelf.tide&class=penitent&kit=choir), [a full bag](http://localhost:8000/?dev=gear&class=penitent) or [a walk on the Shelf](http://localhost:8000/?explore=shelf&class=penitent).

### Crown Runs

After defeating a realm ruler, choose **Crown Runs** in the Firmament. Beat both branch duellists and the ruler to open that realm’s three-court run. Choose **Show next step** on a locked run to find the first missing victory. Defeat every boss in both realms to unlock **Ten Crowns**, which alternates between the Shelf and the Orchards. All fights are direct rematches.

Choose one tier and sun for the run. **One life and three drinks** must last the whole route. The Broken Oath spends a drink too. The percentage of life left when a court falls carries to the next one. Automatic healing between fights is off. Healing from gear and skills still works. The usual drops, trophies, XP and Carry progress apply to each victory. A death ends the run. Rise to continue that court as a normal rematch.

The game saves completed stops. **Resume run** on the title screen restores your place, life and drinks. The next departure consumes that stop once the court loads. Reloading mid-fight or switching to an ordinary voyage ends the run. Each hero records separate Carry and Relight victories, fastest time at the highest cleared tier, highest tier without drinking and highest tier without taking a hit. Practice keeps no records.

**Leaderboards** sit under each route in the Crown Runs panel, with separate Carry and Relight boards. They rank by tier, then time, and keep each player's best run. Starting a run sends a random player key, the route and the tier to the leaderboard server. Nothing appears publicly until the player saves a leaderboard name. A run started without a connection still counts as a personal record, but is not ranked. Finished runs that could not be sent wait in the browser and go out when Crown Runs is next opened.

### Leaderboard server

The boards run on a Cloudflare Worker with a D1 database, in [server/](server/). Pages does not publish that folder. The address is `SERVER` in [js/leaderboard.js](js/leaderboard.js). Leave it empty to turn the boards off. Run these from `server/`:

```sh
npx wrangler d1 execute cirrus-scores --local --file=schema.sql   # once, for a local test database
npx wrangler dev                                                  # local server on port 8787
npx wrangler deploy                                               # publish changes to the server
```

On `localhost` and `127.0.0.1` the game always uses the local server, so test runs never reach the public boards. Deploy again after changing `server/` or [js/player_name.js](js/player_name.js). If a Crown Run route changes in `js/crown.js`, update `ROUTES` in [server/scores.js](server/scores.js) too. A test compares them.

To remove a player from every board, set `hidden` to 1 on their row in the `players` table in the Cloudflare dashboard. The server refuses impossible runs, but the game runs in the browser, so a determined cheat can still post a false time.

### Combat playtest

**Voyage spoils** tracks drops through the bag, equipped slots and ship’s hold for the last six attempts. Open a piece to review it where it is now. **Manage voyage gear** opens only the stored finds from the selected attempt. You can compare them with your other gear, check a saved build for better rolls and review the spares before scrapping. Items already scrapped or left behind stay in the record.

Aurelienne has 21,812 HP on the opening voyage. At the first three threat levels, campaign bosses start with four times their base life after threat and omens. The multiplier eases to 3.6, 3.2 and then 2.8 at higher threats.

Choosing **Tier 3 or higher** on the chart adds life for late builds. The extra starts at 6% at Tier 3, reaches 54% at Tier 5 and peaks at 216% at Tier 8. Above threat 10, this bonus tapers while total life continues to rise. Timed shields, breakable parts and interrupts keep their original damage requirements. Gear upgrades never raise an enemy’s stats.

**Watch for LETHAL on the boss bar.** A direct hit from one of these attacks kills even at full life. Roll through it, move clear, reach shelter or break the halo as indicated. Armour and wards cannot save you from a lethal impact. A ready Empty Cuirass can. Two ordinary direct boss hits will usually kill. Smaller projectiles, lingering hazards and beam ticks deal less. Armour, active defences and well-timed healing can buy another chance.

**Riposte** appears after a perfect dodge. Land a basic attack on the boss within three seconds for bonus damage capped at 1.2% of boss life. The Combat report tracks ripostes separately. A scripted opening increases damage by 50%. Dread grants its own 35% bonus and cannot force open a guarded phase.

During a boss fight, regeneration and direct hit healing share a reserve of 5% of maximum life. It refills by 2% of maximum life per second. Duskwater and healing on kills are separate. Reflected hits and sword echoes cannot trigger life on hit. [Combat scaling](js/realms.js) also increases warned attacks from ordinary enemies and the Tide. Champions have 5.6 times normal life. Break their guard and press Attack to execute.

Open **Combat report** from Pause, defeat or the Firmament. The last six attempts are available in the current tab. Reviving to continue a fight starts another attempt. If your last hit or a lingering effect kills the boss as you fall, the report keeps the death and the victory together. That win still costs you the deathless trophy.

Select a previous attempt to compare damage sources, time, incoming hits, dodges and healing. The opening build is captured at first contact. A change mid-fight leaves earlier damage in the same report.

Watch for your keystone crests during combat. **One Perfect Blow** marks the third swing with **III** through its charge. **Severance** marks Black Chain when a bleeding target is in reach with time for another tick. Aim, movement and guards can still change the outcome. **Midnight Toll** shows the seconds taken off Nightfall and **Bottled Thunder** shows the time added to Roar, including partial gains near the cap.

Open **Combat report → Stars** to see up to three **Keystones to try**. A suggestion points to something you did during the selected attempt, such as landing perfect dodges or hooking a bleeding enemy. Select **View path** to see the cost and trade-off before spending any points. **Stars → Keystones** puts suggestions from your last completed fight first. The game skips stars you already have or used in that fight. Suggestions stay in this tab.

After you equip a keystone, compare the effects of two attempts, including life spent on Blood Price, dodges refunded by Thread the Needle, Nightfall cooldown saved and bleeds consumed by Black Chain. **How it works** shows the trade-off. The star chart also shows the leading measurement from the last completed attempt with that keystone.

Each damage figure counts actual hits while that effect applied. One sword strike may qualify for several keystones, so the numbers overlap. The critical hit counter for Perpetual Motion skips swings already guaranteed by a perfect dodge or perfectly timed release. Cooldown totals count only the remaining time on the affected skills. The tab keeps the same six attempts as the rest of the report.

DPS uses elapsed time in control of the character. Menus and cinematics are excluded. Enemy shields count towards damage, overkill and protected phase health do not. Life lost caps each hit at the life available. Recent hits show the full blow after defences. The boss timer starts on the first playable frame in the ring. It records boss damage, life lost and the lowest boss health reached. Boss spoils include direct rewards and every floor roll, including items left behind. In Practice the report also includes active frame times and the peak Tide crowd.

**Export** downloads the selected attempt and comparison as JSON. **Export last attempts** at the bottom includes up to six attempts for this hero. These files include build names, gear, stars and skill choices. They omit crew data and item IDs.

### Comparing paths

See [Testing the paths](PATHS.md#testing-the-paths) for the repeatable single-target, pack, Proving Ring and Pascal runs. They use the live combat engine, including animation timing, resources and cooldowns.

### Damage bot

Use this to tune damage by hand. It plays real fights through the game's own code in Node, without a browser, and prints DPS and what each source contributed. It needs Node 22.15 or newer.

```sh
node tools/damage-bot.mjs          # run it
node tools/damage-bot.mjs --list   # every target, skill, power, star and stat you can name
```

Edit [damage-bot.settings.mjs](tools/damage-bot.settings.mjs) to choose the target, hero, gear, skill order and conditions. To keep several setups, copy the file and pass its name: `node tools/damage-bot.mjs my-settings.mjs`.

- **`tune`** tries a new value for any number in the game's tables, such as `'skills.fissure.mult': 2.5`. **`damage`** multiplies one source, such as `heavy: 1.2`. Neither changes the game. Copy a number you like into `js/`.
- **`compare`** plays each idea against the settings above it, using the same seeds. The ± is how much of the change could be luck. Raise `runs` to shrink it.
- Changes made directly in `js/` show up on the next run, including rules in `combat.js` that no table holds.
- `dummy` is one still target under boss rules. `crowd` is several enemies standing still. Packs and bosses move and fight back. The bot cannot be hurt unless you set `invulnerable: false`.
- The bot presses skills in list order and walks at its target. It doesn't solve boss mechanics, so compare its numbers with each other and not with a player's.

### Reviewing playtests

The short [playtester handout](PLAYTEST.md) covers controls, protecting a crew, things to try and how to share a combat report without giving away the fights.

Open [Court records](http://localhost:8000/tools/reports.html) on your local server. The [viewer](tools/reports.html) is a development tool, excluded from the Pages deployment. Drop one or more combat report files onto it. It reads them in memory. Refresh or choose **Clear reports** to start over.

- Choose the play mode first. Campaign, Practice, invulnerable runs, scripted checks and older files with unknown mode stay separate. Repeated exports count once. A completed result replaces a snapshot taken mid-fight.
- Sort by **Fastest boss kills**, choose the Nine Doves, then filter to hero level 11 and zero stars to check the gear-only case. The level and stars come from entering the ring or, for missions and deaths on the approach, the opening build. Expand a row to inspect individual attempts. **Split by loadout** groups named builds or weapon names, the fragment and keystones. Compare the gear itself before attributing a difference to a power.
- Under **More filters**, choose **Keystone** to find the attempts that used it. **Keystone effects** totals the measured effects across clears and defeats. Older exports can identify stars in the opening build but lack counters, so those attempts stay out of the totals.
- Outcomes include clears and deaths. Boss timing uses the median among victories with a measured boss fight. Defeats before the ring count against the overall clear rate and stay out of boss health figures.
- Under **Rematch rewards**, compare counts, observed rates, active play time and attempts per item with the [simulated rates](LOOT.md#measuring-rematch-rewards). Timed costs include earlier deaths on the same completed voyage. They exclude abandoned voyages and any time a previous session could not supply.

### Comparing gear and dodge timing

In a fresh [Practice](http://localhost:8000/?dev) session, choose Practice and run this in the browser console to compare the same tempered rare kit with and without rolls. Change `weapon` and `armour` from 0 to 6 to try different forge levels. This equips a temporary kit without spending campaign shards.

```js
const { pressurePlaytest } = await import('./tools/pressure-playtest.mjs')
const paired = await pressurePlaytest({ boss: 'pascal', level: 10, weapon: 4, armour: 2, runs: 3, compareDodges: true })
console.table(paired.summary)
```

Add `kit: 'thread', tier: 8, level: 40` to test a full keystone path. Use a fixed kit ID from [Practice and artwork](#practice-and-artwork) and the tier number printed on the chart. The default is `plain` at tier 1. Each row includes incoming hit count and the name of the fatal move when available. Summaries keep different kits and tiers separate.

The dodge driver reads the filling floor marks and uses real dodge charges. It cannot interpret moving cover, projectiles or every scripted mechanic. Set `missChance: 0.3` to skip roughly three in ten threatening marks. Each mark gets a single decision using a separate, repeatable sequence per boss and run. Both strategies use skills and flasks. Results compare specific tactics and gear. They do not predict human win rates.

### Endgame balance check

Five level 40 builds with seven mythics, 40 spent stars and +6 equipment ran four rematches apiece against each of the ten campaign bosses. Four builds used Tier 8 and the fifth used Tier 13. These were custom builds, including a defensive Night build, a double dodge build and two different greatsword paths.

| Driver | Before tier tuning | After tier tuning | After keystone changes | Latest median winning time |
| --- | ---: | ---: | ---: | ---: |
| Skills and flasks, no dodge | 101/200 | 21/200 | 37/200 | 17s |
| React to floor warnings, skip about 30% | — | 89/200 | 98/200 | 28s |
| React to every readable floor warning when able | 198/200 | 170/200 | 175/200 | 32s |

The last two runs include the Gleaner’s lethal first swing and the Banquet lid appearing a short step away. The latest run also includes the changes to Midnight Toll, Severance and Bottled Thunder. The Nightfall build wore the Empty Cuirass and took at most two boss hits in each of its 20 wins without dodging. The Stillwater Plate build won another 13. Gear rolls and fight sequences vary. These results compare batches of fights and cannot isolate a single talent’s effect.

Four other loadouts ran three rematches per boss at levels 11, 22, 35 and 40, on tiers 1, 4, 6 and 8 respectively. They used +0, +3, +4 and +0 equipment. They cleared 0/120 without dodging, 40/120 when skipping some warnings and 97/120 when responding to every readable one. A player can learn mechanics the driver misses. The driver can time rolls with unusual precision.

### Historical baseline without a dodge

The [combat check](tools/pressure-playtest.mjs) asks a narrow question. Can a level 11 Gladiator chase targets, ignore warnings and still win? Start a fresh [Practice](http://localhost:8000/?dev) tab, select **Practice** and run the command in the browser console. This replaces the temporary Practice equipment. Keep the tab open for the run.

```js
const { pressurePlaytest } = await import('./tools/pressure-playtest.mjs')
const sample = await pressurePlaytest({ runs: 10, limit: 180 })
console.table(sample.summary)
```

On build `157fbf5125`, ten trials per court per strategy gave 200 attempts. Every fight was a direct Carry rematch at tier 1. **Rares only** gives three midpoint rolls per piece, no stars, no skill modifiers and no fragment. Gear level follows the court’s threat. The check pairs layouts and leaves critical hits and other chance rolls alone.

- **Sword** closes to melee range and holds attack. It never drinks and lost all 100 fights.
- **Skills** adds Crowd’s Roar, Nightfall, Black Chain, Eclipse Leap and Earthsplitter as range, cooldowns and Umbra allow. It drinks at 42% life or lower. The script never presses dodge. Leap can still avoid damage.
- Both use ordinary targeting, movement and damage at 30 simulation steps per second. The driver steers towards the game’s preferred target, which can include a boss counter. It never edits life or forces a kill. These are scripted behaviours. Use players to judge how clear, fair or enjoyable an attack feels.

Times are medians in the ring, split by outcome. The final column is the median lowest boss life on failed Skills attempts. No fight in this sample reached the three-minute limit.

| Boss | Sword defeat | Skills wins | Skills clear | Skills defeat | Boss life on loss |
|---|---:|---:|---:|---:|---:|
| Pascal | 18.0 s | 0 / 10 | – | 57.6 s | 53.4% |
| The Nine Doves | 23.3 s | 1 / 10 | 59.7 s | 52.0 s | 7.8% |
| Dame Parasol | 11.4 s | 0 / 10 | – | 32.6 s | 61.5% |
| The Other Guest | 20.6 s | 0 / 10 | – | 31.7 s | 67.0% |
| Aurelienne | 13.1 s | 0 / 10 | – | 32.8 s | 80.7% |
| The Orchard Widow | 42.1 s | 10 / 10 | 118.5 s | – | – |
| Pippin | 26.8 s | 0 / 10 | – | 78.0 s | 48.7% |
| The Gleaner | 16.5 s | 0 / 10 | – | 33.9 s | 70.4% |
| The Guest Beneath the Table | 11.0 s | 0 / 10 | – | 34.1 s | 70.2% |
| Florimond | 12.3 s | 0 / 10 | – | 30.1 s | 81.3% |

**The Nine Doves.** The one winning Skills run used all three drinks. Compare player exports at the same level, tier and star count. Check weapon level and individual powers before changing health again.

**The Orchard Widow.** In a separate test of the Skills strategy, steering to the preferred target won five of five and cut a median of 24 strands. Chasing the body lost all five and cut 19. Leaving the stick neutral lost all five and cut 18. Attack aim stayed enabled in every case. Watch where players try to move after each cut. To repeat, pass `{ boss: 'widow', runs: 5, steer: 'target' }`, then change `steer` to `'body'` or `'neutral'`. Use a fresh Practice tab for each check.

### Sandbox

Open [Sandbox](http://localhost:8000/?dev=lab) to build a character at levels 1–200 and start a fight without an approach island. Only the simulation goes beyond level 40. Use **Build** for paths, outfits and stars, **Gear** for individual rolls, **Skills** for the action bar and **Encounter** for the opponent and rules. Press **G** between attempts. **Save A** and **Save B** keep the encounter fixed. **Copy link** and **Save file** include the full setup.

Choose **Build → Learn** on a set to try its three-step drill. For an outfit well above the current campaign range, **Encounter → Gear reference → Use weapon Lv** scales the enemy to the selected item level. You can then swap weapons and compare their effects against the same opponent.

Enable **Encounter → Frame controls** to freeze the fight with **P** and advance one frame with **.** when those keys are free. Check **Report → Timeline → Hit log** to follow the damage and set effects on each target. You can export a comparison as a CSV.

Try [a close-range Marksman against Pascal](http://localhost:8000/?dev=lab&set=foxfire&mix=1&boss=pascal) or [a moving Cantor against five dummies](http://localhost:8000/?dev=lab&set=wayfarer&enemy=dummy&count=5&timer=30). The [Sandbox guide](SANDBOX.md) covers comparison reports and the roster checks.

### Practice and artwork

Open [practice](http://localhost:8000/?dev) and click **Practice** for a temporary level 8 crew with the chart, fragments and both faces unlocked. Select a practice kit for your next departure, or choose **Keep gear** to retain upgrades. **Invulnerable** lets you watch attacks. Practice cannot write to the campaign save.

To try [endgame inventory management](http://localhost:8000/?dev=gear), choose **Practice**. You start in **Copies** at level 40 with all 23 mythics learned, a full bag, 104 items in the hold and four saved builds. Try **Better rolls**, pick the Horizon rule and swap swords. **Undo** restores the original. Close the manager and Gear to take a build out on the Firmament. Reload the page to start over.

Use **Test builds** in the Firmament to set a starting level from 1 to 40, pick a fixed outfit, temper its weapon and armour up to +6 and choose the Light or Eclipse face. When the selected pack and chart destination have different threat levels, **Preview gear for** switches between their rolls. This only changes the preview. Changes to your build apply on departure. Fixed levels pause XP. Choose **Earn XP** to resume. The level determines how many stars are assigned and which skills can be used. The rare builds spend up to 12 points. The mythic builds have a full 40-point path. Lowering the level removes excess stars and skill choices from the active setup. Saved builds stay intact.

Fixed pieces are on loan. Changing outfits returns unmodified loan gear you are wearing. Lock a favourite, modify it at the forge or save it in a build to keep it. **Keep gear** leaves your worn equipment and its temper levels alone.

**Test builds → One keystone** lets you swap just one point. Start with [no keystone](http://localhost:8000/?dev=doves&level=21&kit=solo-none&temper=4). Replay the same encounter with [Perpetual Motion](http://localhost:8000/?dev=doves&level=21&kit=solo-tK&temper=4) or any of the other 11 choices. The controls start at level 21 because twenty supporting stars put every keystone within reach. At higher levels both builds take the same extra stars. **No keystone** always leaves one point unused. Both outfits use identical mythic rolls, skills and a fragment. The ring, Kiss of Ash, lets you try Severance immediately.

For a comparison within one session, switch the keystone from the Firmament between attempts and keep the same encounter, tier, level, temper and fragment face. Open **Combat report → Stars** to compare the results. Normal combat rolls still vary.

For a scripted check in an isolated Practice tab, run this after entering the island. Pass `true` for `compareKeystones` to check all twelve, or list IDs to test a subset. Each sample includes the same build with one spare point. The bot tries to dodge marked attacks and misses a proportion set by `missChance`. Effects and timing can change the sequence of later rolls, even with the same starting seed.

```js
const { pressurePlaytest } = await import('./tools/pressure-playtest.mjs')
const test = await pressurePlaytest({
  boss: 'doves', level: 21, tier: 4, runs: 3, weapon: 4, armour: 4,
  compareKeystones: ['tK', 'dK2'], missChance: 0.3
})
console.table(test.summary)
console.table(test.rows.map(({ kit, sample, result, effects }) => ({ kit, sample, result, ...effects })))
```

These four links use seven mythics with four fixed affixes each. Change `level=40` or `temper=6` to compare the same rolls at a different level of investment.

| Practice link | What to try |
|---|---|
| [Severance](http://localhost:8000/?dev=widow&level=40&kit=sever&temper=6) | Swing to start a bleed. Cash it in with Black Chain. Use Encore for another chain. |
| [Midnight Toll](http://localhost:8000/?dev=pascal&level=40&kit=toll&temper=6) | Cast Nightfall, then pay for skills with life to shorten its cooldown. |
| [Bottled Thunder](http://localhost:8000/?dev=stag&level=40&kit=thunder&temper=6) | Drink before attacking. The Broken Oath trades flask healing for double damage. |
| [Thread the Needle](http://localhost:8000/?dev=doves&level=40&kit=thread&temper=6) | Time a perfect roll to recover your only dodge and shorten skill cooldowns. |

These links start the Nine Doves at level 11. All six use the same gear scaling and three midpoint rolls per item. Encounters and critical hits still vary.

| Practice link | What to try |
|---|---|
| [Rares only](http://localhost:8000/?dev=doves&level=11&kit=plain) | A baseline with no stars, skill choices or fragment. |
| [Perfect finishers](http://localhost:8000/?dev=doves&level=11&kit=finish) | Time the third blow for Borrowed Hands and The Broken Hour. |
| [Leap and split](http://localhost:8000/?dev=doves&level=11&kit=quake) | Trigger four lines on landing. Cast Earthsplitter yourself to echo it. |
| [Whirlwind](http://localhost:8000/?dev=doves&level=11&kit=spin) | Use Black Chain and Silken Vow to set up a long spin. |
| [Bleeding chains](http://localhost:8000/?dev=doves&level=11&kit=bleed) | Link the flock and hit bleeding enemies to regain life spent on skills. |
| [Nightfall](http://localhost:8000/?dev=doves&level=11&kit=night) | Use critical hits to shorten the wait between double sword drops. |

Change `dev=doves` to `dev=fountain` for a mixed pack, or append `&face=eclipse` to test the other face. Only URLs with `dev` activate these controls. Practice crews cannot be imported into the campaign through these settings.

The full prototype remains available here, including 12 realms, 144 sites and all 66 bosses. The following modes are exclusive to Practice in this build.

- **The Descent** takes you to the Thousand Lamps. Steal the procession’s fire, clear the Tide and decide whether to defend the altar for 28 seconds. At half life, Ignace reclaims unbound fire. Victory earns loot and an available Eclipse face. Finishing within six minutes opens the next depth. Each hero keeps their own times.
- **Beyond** contains six optional trials. All six are unlocked for testing.

The Thousand Lamps and the Choir Stair are available in Practice. Visit [Sister Wick](http://localhost:8000/?dev=wick), [the Wax Bailiff](http://localhost:8000/?dev=bailiff) or [Ignace](http://localhost:8000/?dev=lamp) to see the candle galleries. Compare [the Precentor](http://localhost:8000/?dev=precentor), [the Bell Without a Tongue](http://localhost:8000/?dev=clapper) and [Evensong](http://localhost:8000/?dev=choir) on the organ steps. The generators for the [scenery packs](docs/realms/lamps-and-choir/README.md) include hinge and wick positions. Run `node tools/dress_night.mjs` after updating those measurements or either floor study, then `node tools/preload.mjs` to refresh the game build.

Each of the eight lesser courts changes at half life. A **LETHAL** warning means a direct hit can kill at full health.

| The Thousand Lamps | The Choir Stair |
| --- | --- |
| [Sister Wick](http://localhost:8000/?dev=wick) lights a fuse in your footsteps. Walk in a wide curve. | [The Precentor](http://localhost:8000/?dev=precentor) counts to a downbeat. Land the third sword swing before the count ends. |
| [The Wax Bailiff](http://localhost:8000/?dev=bailiff) charges through his own wax. Aim the gold line and step away when it turns red. | [The Bell Without a Tongue](http://localhost:8000/?dev=clapper) can block its own clapper. Get behind it before the shot locks in. |
| [The Snuffer](http://localhost:8000/?dev=snuffer) threatens the last flame. Grab it before the snuffer falls. Watch for a second one. | [The Glass Soloist](http://localhost:8000/?dev=soloist) raises three panes. Stand in the violet shadow until the glass breaks. |
| [The Uncounted Soul](http://localhost:8000/?dev=uncounted) takes extra damage when you stand in gold. Leave as soon as the lamp goes dark. | [The Rest](http://localhost:8000/?dev=rest) answers every attack it hears. Stop swinging while it listens. You can still move and roll. |

The two regions have 14 missions of their own in Practice. Use [the Tithe Door](http://localhost:8000/?dev=lamps.arrival) to learn how to carry a flame. [First Breath](http://localhost:8000/?dev=stair.arrival) introduces the bells. The same gestures can interrupt an escort, repair an altar or soften up a champion. Both riddles have visual cues and work with muted sound.

| Mission | The Thousand Lamps | The Choir Stair |
| --- | --- | --- |
| Two waves | [Waxworks](http://localhost:8000/?dev=lamps.west) | [The Rehearsal](http://localhost:8000/?dev=stair.west) |
| Altar | [The Last Taper](http://localhost:8000/?dev=lamps.watch) | [The Open Book](http://localhost:8000/?dev=stair.watch) |
| Procession | [The Vigil](http://localhost:8000/?dev=lamps.east) | [The Bell Walk](http://localhost:8000/?dev=stair.east) |
| The Tide | [The Spindle](http://localhost:8000/?dev=lamps.tide) | [The Pendulum](http://localhost:8000/?dev=stair.tide) |
| Champions | [The Unlit Nave](http://localhost:8000/?dev=lamps.gate) | [Final Refrain](http://localhost:8000/?dev=stair.gate) |
| Riddle | [The Shadow Play](http://localhost:8000/?dev=lamps.clue) | [The Silent Keys](http://localhost:8000/?dev=stair.clue) |

**Wide view** in the Firmament keeps the whole court in frame during a fight. Press **O** to switch cameras while playing, or add `&wide` to a Practice link such as [the Nine Doves](http://localhost:8000/?dev=doves&wide) or [the banquet](http://localhost:8000/?dev=banquet&wide). Both views use the same controls, timings and collision.

To inspect the [Gladiator's equipment](LOOT.md), open [Pascal practice](http://localhost:8000/?dev=pascal), click **Practice**, then **I** → **Inspect**. Front, side, back and blade views use a separate mannequin.

- Set **Practice blade** to Arena Slab. Under **Practice outfit**, switch between Pit Gladiator, Duskborn Champion and Eclipse Sovereign to compare all three at the same angle. **Current outfit** restores the original preview.
- Choose **Blade** to inspect Bellringer, Headsman’s Argument or Moonhook on its own.
- All four realm sets can mix on one Gladiator. Try a Condemned helm, Vigil chest, Storm gloves and Butcher boots. The complete Storm set adds a ring. All 14 realm pieces have individual inventory icons. **Gear → Path sets** adds six more sets for each class, with a crest for each suit and a separate icon for every piece. The Condemned has moving chains and its own sword, Condemned Man’s Answer.
- On a normal crew, select a bag item and press **Try on** to compare without equipping it.

Choose an enemy pack at the foot of the Firmament and click **Fight pack**. This takes you straight to the citadel at the selected tier with your current kit and no omens. Press **G** to replay or switch packs. These direct links start with invulnerability enabled.

| Practice link | Current model | What to try |
|---|---|---|
| [Marble Usher](http://localhost:8000/?dev=usher) | Painted Usher | Step behind the bow to avoid the sweep. |
| [Basin Keeper](http://localhost:8000/?dev=keeper) | Painted Keeper | Bait a rush into the rim, then strike before the basin reforms. |
| [Dovecote Runner](http://localhost:8000/?dev=runner) | Painted Runner | Watch the crown rise from the Runner’s hand. Each nearby Wisp can intercept a sword blow. Try Whirlwind. |
| [Fountain Mason](http://localhost:8000/?dev=mason) | Painted Mason | Cross the gap before the jet fires or smash a panel. |
| [Fountain Court](http://localhost:8000/?dev=fountain) | Mixed pack | Lead the Keeper into one of the Mason’s panels. |
| [Rotten Cherub](http://localhost:8000/?dev=cherub) | Painted Cherub | Move once the pear stops tracking. Collect the fallen fruit. |
| [Thornbound Gardener](http://localhost:8000/?dev=gardener) | Painted Gardener | Cut one gold stake while the Gardener raises both tools. |
| [Orchard Maw](http://localhost:8000/?dev=maw) | Painted Maw | Escape its bite or give it something to chew on. |
| [Grafting Hart](http://localhost:8000/?dev=graft) | Painted Hart | Steal its graft or step inside the antler swing. |
| [The Trellis](http://localhost:8000/?dev=trellis) | Mixed pack | Make a Cherub bomb the Gardener. Lure the Gardener into the Maw. |
| [Tallow Porter](http://localhost:8000/?dev=porter) | Painted Porter | Circle behind the vat. Stagger it to tip the wax back. |
| [Wick Runner](http://localhost:8000/?dev=wickrunner) | Painted Runner | Cross the wick before the spark or interrupt it. |
| [Wax Knight](http://localhost:8000/?dev=waxknight) | Painted Knight | Lead it through fire, then land a heavy blow on the soft shield. |
| [Lamp Thief](http://localhost:8000/?dev=lampthief) | Painted Thief | Stop the handoff and walk over the dropped flame. |
| [Waxworks](http://localhost:8000/?dev=waxworks) | Mixed pack | Let the Wick Runner light the Porter’s pool under the Knight. |
| [Choir Prefect](http://localhost:8000/?dev=prefect) | Painted Prefect | Stagger it during the count or step across the volley. |
| [Echo Page](http://localhost:8000/?dev=page) | Painted Page | Double back once the copied attack lands. |
| [Clapper Imp](http://localhost:8000/?dev=imp) | Painted Imp | Get inside the swing or lead it into something large. |
| [Choir Stall](http://localhost:8000/?dev=stall) | Painted Stall | Flank it while planted. Strike the legs as it steps. |
| [The Rehearsal](http://localhost:8000/?dev=rehearsal) | Mixed pack | Lead the Imp’s weight across the Stall. |

#### Compare champions

Watch the ring on the champion’s plate. **Dodge bolts** shows the ten paths of an incoming volley. **Shield soon** warns that a ward is about to return. Breaking a champion’s guard interrupts the warning and gives you a fresh second to react on recovery.

In the same pack selector, scroll to **Champions with regulars** and choose **Fight pair**. The champion stands on the left with a special plate and is 50–100% larger than the regular on the right. Move or attack to begin. Until then, the pair hold position and the combat clock waits. Open the Field guide to read the champion’s trait. Each comparison uses a fixed trait so you can repeat it with another build.

| Trait | Shared enemies | Halcyon Shelf | Painted Orchards |
|---|---|---|---|
| Hallowed | [Gilded Votary](http://localhost:8000/?dev=champion-votary), [Weeping Sentinel](http://localhost:8000/?dev=champion-sentinel), [Bellbearer](http://localhost:8000/?dev=champion-bellbearer) | [Basin Keeper](http://localhost:8000/?dev=champion-keeper) | [Thornbound Gardener](http://localhost:8000/?dev=champion-gardener) |
| Radiant | [Choirling](http://localhost:8000/?dev=champion-choir), [Candlemother](http://localhost:8000/?dev=champion-candle), [Solarius Champion](http://localhost:8000/?dev=champion-solarius) | [Fountain Mason](http://localhost:8000/?dev=champion-mason) | [Rotten Cherub](http://localhost:8000/?dev=champion-cherub) |
| Swift | [Dawnhart](http://localhost:8000/?dev=champion-hart), [Halo Weaver](http://localhost:8000/?dev=champion-weaver), [Stained Seraph](http://localhost:8000/?dev=champion-seraph) | [Marble Usher](http://localhost:8000/?dev=champion-usher) | [Grafting Hart](http://localhost:8000/?dev=champion-graft) |

#### Missions and bosses

Use `?dev=<realm>.<site>` for a mission without the approach. The seven site IDs are `arrival`, `west`, `watch`, `east`, `tide`, `gate` and `clue`. Try [Still Water](http://localhost:8000/?dev=shelf.clue), [the Grafting Stone](http://localhost:8000/?dev=orchards.watch) and [A Place for Three](http://localhost:8000/?dev=orchards.clue). Sail from the chart to include the approach.

Keep the regular enemy IDs and fallback bodies in [shelf.js](js/shelf.js) and [orchard.js](js/orchard.js). [Local models](js/locals.js) load with a voyage. If a painting fails to load, the enemy still uses the same attacks with its fallback body. The next voyage retries the painting.

To jump straight to a boss arena, use the encounter ID from [roster.js](js/roster.js). Try [Pascal](http://localhost:8000/?dev=pascal), [the Nine Doves](http://localhost:8000/?dev=doves), [Dame Parasol](http://localhost:8000/?dev=parasol), [the Other Guest](http://localhost:8000/?dev=guest), [the Orchard Widow](http://localhost:8000/?dev=widow), [Pippin](http://localhost:8000/?dev=pippin), [the Gleaner](http://localhost:8000/?dev=gleaner), [the Guest Beneath the Table](http://localhost:8000/?dev=banquet), [Florimond](http://localhost:8000/?dev=stag) or [the First Night](http://localhost:8000/?dev=nightfall). Click **Practice** on the title screen. Remove the query string to return to your crew.

For the [Shelf](BOSSES.md#playing-the-shelf) and [Orchard branches](BOSSES.md#playing-the-orchard-branches), `node tools/shelf-preview.mjs` serves the current checkout at [127.0.0.1 on port 8011](http://127.0.0.1:8011/?dev=guest). At half life, the Other Guest leaves the basin. Move off the mark before he lands. An optional first argument points to an artist’s checkout. The server reads its Shelf meshes, textures and rigs. It also reads the Orchard and local enemy groups when each group is complete. The preview uses outside enemy art only for the approved roster with a matching skeleton file. If a new creature is still under review or an asset is missing, the preview keeps the gameplay checkout’s enemy group. Restart the preview after a delivery to check the group again. The encounter loader, Shelf poses and Guest’s vault come from the gameplay checkout. It writes to neither folder.

Keep the encounter ID when replacing assets. Add a portrait as `art/ui/boss-<id>.webp`, then run `node tools/preload.mjs` to register the new [icons](ART_DIRECTION.md#boss-and-equipment-icons). For a custom body, add a lazy loader to `FETCH` in [bosses.js](js/bosses.js). Returning just `{ model }` keeps the current attack script and switches to the new model’s shatter geometry. The model sets `M.h` and `M.update` and can supply `M.drop` for cleanup. Realm palettes and enemy packs live in [realms.js](js/realms.js).

## Controls

**Menu → Controls** lets you change the primary and alternate keys for movement, combat and menus. Assigning an occupied key swaps the two assignments when both have a key. Delete or Backspace clears an alternate. Escape cancels a pending edit. **Defaults** prepares the original layout and **Apply** saves it.

For touch, choose **Left thumb** or **Right thumb** to put the action buttons on that side. Use the open side to move. These settings belong to this browser and stay separate from character saves. The table shows the defaults.

| | Mouse and keyboard | Touch |
| --- | --- | --- |
| Move | WASD or arrow keys | Drag on the open screen |
| Attack | Hold left mouse or J | Hold the sword, bow or bell |
| Skills | Q E R F C X or 1–6 (right mouse uses position 2) | Skill buttons in the saved order |
| Heavy finisher | Keep holding through the third attack, let go on the gleam | The same |
| Dodge | Space | Dodge button |
| Heal | V | Flask button |
| Gear, talents, skills | I, T, K | Top buttons |
| The Firmament, or the editor in Sandbox | G | Menu → The Firmament, or Sandbox |
| Pause or return | Escape | Menu or Back |

## Where things are

- [Path sets](js/set_catalogue.js) collect the Gladiator, Huntsman and Penitent designs. [Hunts](js/set_hunts.js) pair each item with a stop. The [collection](js/set_book.js) uses those same routes.
- [Sandbox](js/lab_panel.js) edits a [temporary setup](js/lab_model.js). Its [equipment](js/lab_gear.js) and [encounters](js/lab_targets.js) feed the [game runtime](js/lab_runtime.js). [Portable setups](js/lab_exchange.js) include only the recipe.

| File | What it holds |
| --- | --- |
| `js/three.js`, `js/vendor/`, `art/fonts/` | Local [Three.js 0.170.0](js/vendor/three.LICENSE.txt) module from the three npm package. Fontsource 6.0.0 supplies the Latin and Latin Extended subsets of [Gowun Batang 700](art/fonts/gowun-batang.OFL.txt) and [Gowun Dodum 400](art/fonts/gowun-dodum.OFL.txt). Keep the notices alongside the files |
| `js/loading.js`, `js/main.js` | Title progress, starting the saved voyage, graphics recovery and background downloads |
| `js/data.js` | Everything to tune: skills, modifiers, enemies, island palettes. Also hands on the three files below |
| `js/items.js` | Bases, affixes, mythics, sets, forge prices and how gear adds up |
| `js/stars.js`, `js/star_panel.js`, `js/star_exchange.js` | Star routes, point costs, branch exchanges, zoom and keyboard navigation |
| `js/skill_panel.js`, `js/discovery.js`, `discovery.css` | Skill forms, fragment choices, first pickups and unread unlocks |
| `js/field_guide.js`, `js/guide_entries.js`, `js/attack_notes.js`, `field_guide.css` | Searchable attacks, nearby enemies and advice after a hit |
| `js/scenery_load.js` | Shared scenery downloads and per-file progress before the island is assembled |
| `js/realms.js`, `js/atlas.js` | Realms, omens, scaling, persistent sites, unlock conditions and clear records |
| `js/firmament.js`, `js/chart_routes.js`, `firmament.css` | Chart navigation, unlock previews, boss shortcuts and patron selection |
| `js/framing.js` | Camera framing for touch controls, arena entrances and boarding |
| `js/roster.js`, `js/bosses.js` | Encounter IDs, portraits, temporary bodies and lazy model loaders |
| `js/boss_court.js`, `js/court_moves.js`, `js/court_patterns.js` | Shared boss behaviour, attack cues and individual encounter scripts |
| `js/court_fights.js`, `js/fight_*.js`, `js/guest_echo.js` | Branch fights, bounties, secrets and reflected player moves in the first two realms |
| `js/court_stage.js`, `js/court_rules.js`, `js/telegraph.js`, `js/court_feedback.js` | Attack timing, warning geometry, camera, impact and death effects |
| `js/arena_plans.js`, `js/court_floor.js`, `js/court_props.js`, `js/court_gallery.js` | Floor patterns, arena landmarks and attachment positions |
| `js/sites.js`, `js/site_events.js`, `js/secret_sites.js`, `js/relics.js` | Early missions, hazards, hidden packs and riddle courts |
| `js/shelf_ai.js`, `js/partitions.js`, `js/orchard_ai.js`, `js/harvest.js` | Local attacks, breakables, hedges, bites and harvests |
| `js/polish.js` | The polish on the white marble of the Painted Orchards: a mirrored pass of the scene on the best picture setting, a painted sky on the others |
| `js/stain.js` | The black oil the Gladiator drips in the Painted Orchards: puddles, creeping veins, falling drops and drying. Visual only. `DRY` and `LIFE` set how long it lasts |
| `js/locals.js`, `js/locals_night.js`, `js/localrig.js`, `art/foe/` | Painted regional enemies, the nine big ones met everywhere (`js/local_<name>.js` has how each moves), and fallback selection |
| `js/lamplit.js`, `js/lamplit_ai.js`, `js/stairway.js`, `js/stairway_ai.js` | Rules and behaviour of the Thousand Lamps and Choir Stair enemies |
| `js/boss_shelf.js`, `js/shelfcues.js`, `js/shelfrig.js`, `js/shelfmaps.js` | Painted models, poses and rig attachments for the four Shelf bosses |
| `js/boss_widow.js`, `js/boss_pippin.js`, `js/orchard*.js`, `js/trellis.js` | Widow and Pippin, breakable trellises, strands and the detachable seed |
| `js/boss_gleaner.js`, `js/boss_banquet.js`, `js/local_maw.js` | The Gleaner’s harvest, the Guest’s jaws and the Maw’s bite and chew poses |
| `js/boss_lamps.js`, `js/boss_stair.js` | Bodies and attack poses for the eight painted bosses of the Thousand Lamps and the Choir Stair |
| `js/fight_lamps.js`, `js/fight_stair.js`, `js/night_duels.js`, `js/night_duel_rules.js` | Fights, counters, props and safe positions in those eight Practice courts |
| `js/night_sites.js`, `js/night_traps.js`, `js/night_riddles.js`, `js/night_rules.js`, `js/ritual_props.js` | Lamps, bells, hazards and riddle courts for the two Practice regions |
| `js/realmprops.js`, `js/mesh/props_*.js`, `art/prop/` | Scenery loaded per realm, shared materials, batched placements and animated water |
| `js/stands.js`, `js/mesh/stand_*.js`, `art/prop/stand_*.webp` | The saint, the guardian angel, the haetae, the hart, the elder tree and the altar of the old dark, each sculpted to its own painting. Loaded only for the islands that show them |
| `js/weeper.js`, `js/mesh/weeper.js` | The colossal weeping marble head in the Hall of Thank-Yous, with the stones and the length of gold ring that broke off with it. Loaded only for a voyage that passes it |
| `js/saves.js`, `js/save_store.js`, `js/characters.js` | Save compatibility, tab checks, recovery, character selection and import |
| `js/game.js` | The frame, islands, camera, travel, saving |
| `js/combat.js` | Damage, movement, player actions and Gladiator skills |
| `js/hunting_skills.js`, `js/falconry.js`, `js/arrow_paths.js`, `js/arrow_view.js` | Huntsman abilities and forms, targeting, projectile simulation and return guides |
| `js/chain_rules.js`, `js/chain_combat.js`, `js/chain_view.js` | Chain tension, crossing hits, pulls, grappling and linked iron animations |
| `js/paths.js`, `js/path_panel.js`, `js/path_art.js`, `js/action_bar.js`, `js/bar_panel.js` | Subclasses, talent milestones, heraldry, replacements and saved ability layouts |
| `js/arena_paths.js`, `js/arena_combat.js`, `js/arena_techniques.js`, `js/arena_crowns.js`, `js/arena_view.js` | Gladiator schools, weapons, crowns and visual effects |
| `js/hunting_birds.js`, `js/royal_chains.js`, `js/hunt_mastery.js` | Hunting birds, cage, arrow storm, links, marks and flocks |
| `js/bell_paths.js`, `js/penance_rites.js`, `js/penance_vows.js` | Penitent vows, rites, summons, relics and proof |
| `js/outer_stars.js`, `js/outer_powers.js`, `js/star_guides.js`, `js/star_planner.js` | Outer constellations, crowns, suggested routes and planning |
| `js/path_coach.js`, `js/path_record.js`, `tools/path-benchmark.mjs` | Practice cues, per-path results and repeatable combat trials |
| `js/falconer.js`, `js/chasing.js`, `js/warbow.js`, `js/hunt_icons.js` | Huntsman equipment, archery poses, bowstring and skill symbols |
| `js/penitent_skills.js`, `js/penance.js`, `js/bell_view.js` | Penitent skills and forms, soul costs, curses, timed strikes and apparitions |
| `js/vestments.js`, `js/funeral_bell.js`, `js/bell_icons.js` | Mourning clothes, chained bell, masks, poses and skill symbols |
| `js/ai.js`, `js/bossfight.js` | How enemies and the boss fight |
| `js/encounter.js` | Who waits on each island, the waves that follow, the altar and the procession |
| `js/swarm.js` | Draws every wisp from one instanced model |
| `js/tide.js`, `js/horde.js` | The horde: hundreds of hounds, pilgrims and fledglings, how they move and fall, and the Tide; how they are drawn |
| `js/combat_report.js`, `js/report_book.js` | Per-attempt damage, defeat advice, comparisons, performance sampling and report export |
| `js/star_record.js`, `js/star_results.js` | Keystone events, per-attempt effects and suggestions for unused bonuses |
| `js/star_cues.js` | Keystone readiness and time gains on the combat controls |
| `js/star_suggestions.js` | Evidence from a single attempt for paths to consider |
| `js/voyage_spoils.js` | Drop history and current item locations for report links |
| `tools/reports.html`, `tools/reports.mjs`, `tools/reports.css`, `tools/report-data.mjs` | Local playtest viewer, encounter comparisons and rematch costs |
| `js/skill_rules.js`, `js/sheet.js`, `js/stat_panel.js` | Shared combat rules, stat sources and comparisons for gear, skills and builds |
| `js/champions.js`, `js/champion_plates.js` | Champion sizes, reach and onscreen plates |
| `js/practice.js`, `js/trials.js`, `js/trial_panel.js` | Practice links, enemy packs, champion comparisons, fixed builds and previews |
| `js/loadouts.js`, `js/build_book.js` | Six build slots, full and partial equip, stat comparisons and outfit previews |
| `js/build_draft.js`, `js/build_editor.js`, `js/build_assign.js` | Gear edits, missing pieces and shared items across multiple saved builds |
| `js/crown.js`, `js/crown_panel.js` | Two-realm rematch routes, stop recovery, personal records and next-court previews |
| `js/leaderboard.js`, `js/leaderboard_panel.js`, `js/player_name.js` | Online Crown Run boards: tickets, unsent runs, the player's name and the table |
| `js/hold.js`, `js/hold_panel.js` | Recovery of missed equipment, hold filters, item previews and claims |
| `js/loot.js`, `js/inventory.js`, `js/gear_actions.js` | Drops, equipping, lock and salvage rules, filters and forge transfers |
| `js/drop_table.js`, `tools/loot-audit.mjs` | Shared reward rolls and repeatable [boss payout measurements](LOOT.md#measuring-rematch-rewards) |
| `js/bag_plan.js`, `js/bag_review.js` | Review equipment swaps and bulk salvage, including set thresholds and power changes |
| `js/bag_panel.js`, `js/bag_query.js` | Bag filters, search, sorting, keyboard selection and the single-column shortcut |
| `js/gear_copies.js`, `js/gear_scrap.js` | Compare rolls at equal level, identify spares, review and undo scrap |
| `js/forge_plan.js`, `js/forge_budget.js`, `js/forge_book.js` | Price, compare and review single-piece or outfit upgrades under a shard limit |
| `js/gear_manager.js`, `js/gear_compare.js`, `js/gear_review.js` | Manage gear across the bag and hold |
| `js/gear_family.js`, `js/gear_rolls.js`, `js/roll_finder.js` | Original items, duplicate identity and better copies across current and saved builds |
| `js/wanted.js`, `js/wanted_panel.js` | Affix ranges, slot compatibility, exact pieces and each hero’s preferred rolls |
| `forge.css` | Forge layouts and comparisons for each possible transfer |
| `gear_sort.css` | Shared bag and hold manager, roll comparisons and scrap review |
| `builds.css` | Build slots, gear edits and shared item comparisons |
| `js/spoils.js`, `js/signature_powers.js`, `js/hunts.js`, `js/loot_pin.js` | Regional pools, signature rewards, combat triggers and pinned loot routes |
| `js/trophies.js`, `js/trophy_list.js` | Deathless rewards, trade-offs and the boss finder |
| `js/wardrobe.js`, `js/regalia.js`, `js/gear.js` | The Armoury, practice outfits, set colours and armour shapes |
| `js/world.js` | Island generation, where you can walk, lawns, drifting petals |
| `js/land.js` | Turf, paving, cliffs, vines, grass and flowers, and their paint |
| `js/sky.js` | The sky, sun and moon, the sea of cloud, the storm under the Halcyon Terraces |
| `js/cloudscape.js` | The clouds themselves: ray-marched once on the graphics card into three pictures that `js/sky.js` colours and moves |
| `js/powers.js` | What mythics, sets, keystones, third modifiers and omens do in play |
| `js/campaign.js`, `js/fragments.js` | Clear rewards, patrons, fragment effects and passive stars |
| `js/missions.js`, `js/mission_status.js` | Court objectives, approach directions, mandatory altar defence and Descent events |
| `js/hero.js`, `js/herorig.js`, `js/sword.js` | The gladiator, his bones, animation poses, the swords. He is never seen: every helm is shut and no look shows skin. His three base suits follow `concept-art/hero/turnaround_tier_*.jpg`: the Pit Gladiator (`tools/pit.mjs`), the Duskborn Champion (`tools/duskborn.mjs`) and the Eclipse Sovereign (`tools/sovereign.mjs`), over the shared `tools/tierkit.mjs`. `js/mesh/hero.js`, from `tools/hero.mjs`, is the plain suit he stands in until a painted one has been fetched. Each visible slot has three base looks and can use a set model. `heroLook` in `js/items.js` selects each piece independently |
| `js/portrait.js` | Standing poses and camera framing for both heroes in Gear and the Armoury. Each weapon is measured from its mesh. |
| `art/ui/armoury.webp`, `art/gear/gladiator-thread.webp` | The armoury backdrop and embroidered crest on the simulated mantle and waistcloth |
| `js/darkroom.js` | Portrait lighting, soft shadows, reflections and surface detail. Combines several exposures for each view, including Blade. Sword thumbnails still use `studio()` in `js/game.js`. |
| `js/cloth.js` | Cloth that is really cloth: the gladiator's torn mantle and waistcloth, which stream out behind him in a blow (after `concept-art/hero/gladiator_03_isometric_combat_poses.png`), and the duellist's cape |
| `js/moves.js` | How he runs and turns right round at a run: two motion-capture clips fitted to his proportions, as numbers. Written by `tools/moves.py`, which needs Blender and the two clips from mixamo.com (Great Sword Run, Great Sword 180 Turn). The clips are not kept here, as their licence does not allow handing them on |
| `js/filigree.js` | The scrollwork, grooves and glowing cracks engraved in armour, his and theirs, and the mended cracks in the Dawnhart, drawn into two textures |
| `js/scenery.js` | Plazas, gates, bridges, and what makes each kind of island itself |
| `js/halcyon.js` | The first realm, the Halcyon Terraces: marble floors, balustrades, gates, fires, fountains, side gardens |
| `js/cloister.js` | The Thousand Lamps, after the Cloister of Candles painting: arcades, an apse with its altar, candles everywhere |
| `js/porcelain.js` | The Painted Orchards, after the Blossom Trellis painting: white glaze, gold-mended cracks and pale court inlays over the same buildings |
| `js/reliquary.js` | The Choir Stair, after the Rose Window Reliquary painting: stained glass and the light it throws, shrines, lilac trees |
| `js/gothic.js` | What those two share: candles, wax, candelabra, hanging lamps, censers, pointed arches, pinnacles, altars |
| `js/lift.js` | Islands at different heights with stairs between them: the game is played flat, and only what is drawn is raised |
| `js/citadel.js` | The arena every realm ends in: its floor, tiers, arcades, statues (`tools/citadel.mjs`), chains and rain |
| `js/cherry.js` | Its cherry trees: painted sprigs of blossom hung on sculpted boughs; the leaves of its hedges, cypresses and beds |
| `js/props.js`, `js/galleon.js` | The kit all of it is built from (painted atlas, roofs, columns, trees, lanterns), and the ship |
| `js/shelf.js`, `js/shelf_ai.js` | Shelf enemy stats, packs, drill definitions and attacks |
| `js/flock.js`, `js/partitions.js` | Orbiting Wisp guards and the Mason’s breakable cover |
| `js/foes.js`, `js/bossmodel.js` | The creatures of light, how they shatter, and their leader |
| `js/painted.js` | The skin of a boss whose painting is laid over the sculpt: one sheet, and porcelain where nobody painted |
| `js/host.js`, `js/hostrig.js`, `js/limbs.js` | Those with hands (Choirling, Gilded Votary, Candlemother, Weeping Sentinel, Halo Weaver, Solarius Champion, Stained Seraph, Bellbearer): one skeleton and one way of moving; springs, feet that stay where they are put, and arms that reach are shared with the gladiator |
| `js/wisp.js`, `js/swarm.js`, `js/hart.js` | The Lumen Wisp and how a crowd of them is drawn; the Dawnhart |
| `js/bolts.js` | What the foes throw |
| `js/thrift.js` | Gives large scenery plainer figures to cast its shadows |
| `js/fx.js`, `js/fxkit.js` | Particles, stone, shattering, attack warnings; the shared effect shaders and their batches |
| `js/fxblows.js` | The brushes every blow is painted with: arcs, crests, lances, claws, blasts, spills, broken ground |
| `js/fxskills.js` | How each skill, blow and reward looks |
| `js/ruler_fx.js` | What each ruler's blows are made of, and how each one ends |
| `js/post.js` | Bloom, contact shade, tone curve and colour grade (`GRADE`; a palette in `js/data.js` can override it), shockwaves, then edge smoothing and a sharp enlargement to the size of the screen |
| `js/ui.js` | HUD, menus, input |
| `js/controls.js`, `js/control_panel.js` | Device settings, keyboard shortcuts and touch layout |
| `js/audio.js` | Every sound effect, by name, and its level in the mix |
| `js/pause_panel.js`, `js/comfort_panel.js`, `js/control_panel.js` | Paused voyage, sound settings, motion and flash preferences and button assignments |
| `js/footsteps.js`, `sfx/boots.wav` | The planted boot picks marble, turf, rough paving, timber or shallow water. The mono WAV holds six quarter-second takes per surface in that order. The effects mixer uses synthesised steps while it loads or if it is unavailable. |
| `sfx/greatsword.wav` | Eight half-second slots hold the player’s three swings, two Whirlwind passes, two blade hits and a short Whirlwind hit. The overhead waits for release. Execution and Fissure use the same downswing. |
| `sfx/blades.wav`, `js/bake.js` | Enemy swings and the fallback for the player’s greatsword. Filtered air fills in while the recordings load. |
| `sfx/thunder.wav` | The third sword strike cracks at impact. A longer hold gives it a deeper, louder roll. |
| `sfx/champions.wav` | Radiant volley and Hallowed shield cues, each with its own warning and release |
| `sfx/victory.wav` | Guard breaks, executions, champion prizes, set pieces, mythics and medals |
| `js/ambience.js`, `sfx/islands.wav` | Water, leaves, wicks, arches, ship timber and the wind across the islands |
| `js/endings.js`, `music/` | Mission and boss clears shuffle four organ endings, Cathedral, Vespers, Vault and Halo. Each has a matching score for offline play and uses the Music slider. Drop chimes stay short and a simultaneous level-up skips its melody. |
| `js/tracks.js`, `music/` | The Cathedral of Ash plays on the title, in Characters and on the Firmament between fights. The Uncrowned Crown plays on quiet islands and Ostination of Steel plays in ordinary fights. |
| Boss music | The Organist’s Boss 1, The Organist’s Boss 2 and The Glass Cathedral play in shuffled order. Each encounter streams one theme, keeps it across phases and fades it out for the victory organ. |
| `js/score.js` | The written score fills in when recordings are unavailable. The Choir keeps its own attack timing while a recording plays. |
| `js/bossmusic.js`, `js/players.js` | A theme for each of the other bosses; how a line or a chord is played |
| `js/bake.js`, `js/synth.js` | Rendering the instruments and impacts in a worker; mixing, echo and limiter |
| `js/firelight.js` | The lamps that follow the camera from fire to fire, and the pools of light they lay on the floor |
| `js/eclipse.js` | The ring of ink smoke under the gladiator; its gold tip points to the next goal |
| `js/veil.js` | The curtain of cloud while an island is made |
| `js/icons.js` | Selects paintings for items, skills, menus, omens, buffs, stages and bosses. Stages without a painting use the original SVG islands. |
| `art/ui/` | Skill and item icons, menu glyphs, omen seals, buffs, rarity frames, the boss bar, the sun round the level, the painting behind the main menu, and the menu kit (panel frame, buttons, dividers, plaque, seals, medallions), cut from `concept-art/` by `tools/uikit.py` (needs Python with Pillow) |
| `js/shadow.js` | The sun's shadow: what stands still is kept in a depth picture, only what moves is drawn each frame, and the picture moves in whole points so that no edge crawls |
| `js/parcel.js` | Big still meshes and instanced props laid out in lots, so that the camera leaves out what it does not see |
| `js/standin.js` | Plain copies of the big figures that only the shadow pass draws |
| `js/gfx.js` | Shared rendering helpers and the one physically based material: stone grain, gold and iron, soft shadows, the sky metal mirrors |
| `js/mesh/`, `js/mesh.js` | Sculpted models, packed, and the code that unpacks them |
| `art/boss/` | Aurelienne's skin, cut from `concept-art/mobs/mob_06_aurelienne_boss.png` and its turnaround by `tools/saint.py` (needs Python with Pillow and NumPy). Run it before `tools/boss.mjs`, which lays the painting on her |
| `art/boss/evensong.webp` | Evensong's skin, cut from `concept-art/bosses/evensong_option_b_shattered_unison.jpg` by `tools/evensong.py`. Run it before `tools/boss_choir.mjs`, which sculpts all of Evensong; name some of its parts (`calm laugh weep arm leg gown necks small`) to remake only those. `tools/painted.py` and `tools/wings.mjs` are what both bosses share |
| `art/boss/ignace.webp` | Ignace's skin, cut from both of his paintings, `concept-art/bosses/ignace_option_a_tending.jpg` and `ignace_option_b_open.jpg`, by `tools/ignace.py`. Run it before `tools/boss_lamp.mjs`, which sculpts him twice: as he starts, and as he is once he opens |
| `art/boss/sorrel.webp` | Sorrel's skin, cut from `concept-art/bosses/turnaround_sorrel_cracked_champion.png` by `tools/sorrel.py`. Run it before `tools/boss_duel.mjs`, which sculpts him standing as he is painted, so that the front, the side and the back of the painting can be laid on him at once (`js/duelrig.js` knows where each lies) |
| `art/boss/florimond.webp` | Florimond's skin, cut from `concept-art/bosses/turnaround_florimond_bare_hands.png` by `tools/florimond.py`, with the gold on his forehead from `florimond_option_a_in_blossom.jpg`. `tools/boss_stag.mjs` sculpts him standing as he is painted and says where on the sheet each part lies, and `js/boss_stag.js` lays it on him |
| `art/boss/pascal.webp`, `doves.webp`, `parasol.webp`, `guest.webp` | Cut the Halcyon Shelf skins from the roster turnarounds with `tools/shelf.py <name>`, then run `node tools/<name>.mjs`. The shared mesh tools are in `tools/turnaround.mjs`. |
| `art/boss/widow.webp`, `pippin.webp`, `trellis.webp` | Run `tools/orchard.py <name>` on the Painted Orchards paintings before `node tools/<name>.mjs`. The shared mesh tools are in `tools/orchard.mjs`. |
| `art/boss/gleaner.webp`, `banquet.webp` | Run `tools/skin_gleaner.py` or `tools/skin_banquet.py` on the corresponding turnaround, then `node tools/gleaner.mjs` or `node tools/banquet.mjs`. |
| `art/foe/` | The Keeper, Mason, Usher, Runner and Gardener use `tools/locals.py <name>`. The others use `tools/skin_maw.py`, `tools/skin_cherub.py` or `tools/skin_graft.py`. The eight from the Thousand Lamps and Choir Stair, and the thirteen older ones, use `tools/pages.py <name>`; most share `tools/mobkit.mjs`. Run the corresponding `node tools/<name>.mjs` after painting (`hart_painted` for the Dawnhart, `foe_wisp` for the Lumen Wisp, and `pages.py horde` with `tide` for the Tide). |
| `art/gear/` | Use `tools/gear.py <name>` for Bellringer, Answer and Condemned, `tools/skin_storm.py` for Headsman, Moonhook and Storm, `tools/skin_butcher.py` for Butcher, and `tools/skin_tiers.py` for the three base suits. Run `node tools/<name>.mjs` afterwards. `ROUGH=1.5` in front of a base suit makes a quick draft. For Vigil, run `node tools/vigil.mjs bake`, then `tools/skin_vigil.py`, then `node tools/vigil.mjs`. |
| `art/prop/` | `tools/skin_props.py` prepares the scenery paintings for `tools/props.mjs`. Later batches use `tools/props_shelf2.mjs`, `tools/props_shelf3.mjs`, `tools/props_orchards2.mjs` and `tools/props_orchards3.mjs`. |
| `art/prop/weeper.webp`, `weeper_n.webp` | Run `python tools/skin_weeper.py`. It sculpts the head in `tools/weeper.py`, carves it until it matches the turnaround under the painter’s light, bakes both sheets, and calls `tools/weeper.mjs` to pack the mesh. Allow about five minutes. |
| `tools/statue_kit.py`, `tools/stand_*.py`, `tools/stand.mjs` | What makes the statues of `js/stands.js` from the turnarounds in `concept-art/props/`: a sculpt, trimmed to the painted outlines and coloured from the painting. `tools/skin_unlit.py` does the same for the airship (`js/mesh/unlit.js`) |
| `tools/` | The sculpting scripts that make `js/mesh/`. Only needed to change a model: `cd tools && npm install`, then `node <model>.mjs`. `raw.mjs`, `sculpt.mjs`, `armour.mjs` and `many.mjs` are shared by the others. `hero.mjs` and `host.mjs` hold many pieces: name some after the command to remake only those |

After editing game scripts, styles or recordings in `sfx/` or `music/`, run `node tools/preload.mjs` before sharing the build. It updates the module list and gives each changed file a new URL in `index.html`. This keeps imported files, including on-demand bosses, in sync for returning players. Only the startup modules are preloaded.

The game lowers its resolution, then its effects, then the size of the crowd, when a device struggles, and climbs back when it recovers. Menu, Picture sets this by hand. Where it settled is kept in `cirrus.pace` in local storage, and the next visit starts there.

The current boss loads first. The six original fights also load in idle time. The new courts share an on-demand module.

## Saves and checks

The game reads the old `cirrus.save.v1` key when no `cirrus.save.v2` crew exists. It leaves the old key intact. A crew shares the chart, patrons and fragment unlocks. Each hero keeps individual gear, skills, equipped fragment, tier and Descent records. An unfinished voyage restarts on load. The save uses `job` to identify the class. All three classes keep the original weapon slot and six skill keys so switching heroes preserves existing builds and controls.

**Playtest saves** stay in the current browser profile and site. Use the regular game URL. Practice (`?dev`) never saves. To keep a backup or move from localhost to GitHub Pages, choose **Characters → Export crew** on the title or pause screen. Keep `cirrus-crew.json` and use **Characters → Import copy** at the destination. Review the whole crew or select a single hero. Confirm to add a copy and merge the strongest shared records. Importing the same hero twice creates two copies.

**Local recovery** keeps one copy in `cirrus.backup.v1`. On the first changed save of an existing crew, the game tries to keep its previous contents if the recovery slot is empty. A hero reset backs up the crew first and replaces that slot. Open **Characters → Review recovery copy** to add back a hero, export the backup or replace it with the current crew. Clearing browser data can remove both copies. Keep a separate exported file before changing devices or clearing storage.

**If another tab saves**, earlier tabs stop saving when they detect a change. Choose **Characters → Export session** to keep unsaved progress, then **Reload saved crew**. Import the exported hero separately if needed. An unreadable or newer save opens a temporary session. **Export original** downloads its untouched contents.

If **Unsaved** appears on Menu, open it to read what happened. A storage failure leaves the previous crew on disk. Export this session before closing the tab if you want to keep your latest changes. A successful write removes the warning.

The [playtest compatibility checks](tests/playtest-compatibility.test.js) use a [fixed example crew](tests/playtest-v2.json) exported after clearing both realms. Keep that sample for future migration tests. A [longer inventory check](tests/loot_lifecycle.test.js) carries the same crew through 70 rematches, reloads with rewards still falling, swaps builds and checks every item ID after salvage. Existing items need their original slot and base, power IDs and trophy rolls to remain readable when new drops change.

Run `node --test "tests/*.test.js"` from the root to check routes, unlocks, save migration, items and fragment triggers. This keeps temporary test copies under `handover/` out of the run. No package installation is needed.

After changing `charMat`, `paints` or `rags`, open **Gear** and select **Inspect**. Check the armour, cloth and Blade view, then close the panel and check the world lighting. The portrait renderer extends these shaders when it first draws the mannequin. A missing shader line raises a `darkroom` error in the browser console.

For the scenery check, open a fresh local [Explore session](http://localhost:8000/?explore=shelf) and run the following in the browser console after `window.cirrus` is ready. It jumps to every stop, walks each link both ways and visits all 60 arenas. It also checks that the crew and chart are unchanged. Pass `{ realms: ['garden', 'winter'] }` to check specific realms.

```js
console.table(await (await import('./tools/realm-playtest.mjs')).realmPlaytest())
```

To check just the new climb, open [First Breath](http://localhost:8000/?explore=stair&stage=first-breath) in Explore. The following visits every landing using **Map → Landings → All 28** and walks all 29 crossings in both directions. It checks all twelve Overlook views, the walking camera, footing, stage address and campaign save. The full realm check above includes this walk.

```js
await (await import('./tools/choir-playtest.mjs')).choirPlaytest()
```

For a browser smoke test, start a fresh [practice](http://localhost:8000/?dev) session, click **Practice** and run the following in the browser console after `window.cirrus` is ready.

```js
await (await import('./tools/playtest.mjs')).playtest()
```

This runs all 66 fights, 30 missions and both Descent routes using scripted movement and damage. Reload Practice between runs. Use ordinary play to judge pacing, readability and balance.

| Check | Browser console |
|---|---|
| Three subclass kits, bar order, a 200-point pin and a 40-point purchase and refund | Start any [path practice](PATHS.md), then run `await (await import('./tools/path-playtest.mjs')).pathPlaytest()` |
| Regular sword, skill and flask inputs against the ten early bosses without dodging or invulnerability | `console.table((await (await import('./tools/pressure-playtest.mjs')).pressurePlaytest({ boss: 'doves', runs: 5, limit: 180 })).summary)` |
| Both ten-court routes, shared life, drinks and deathless rewards | `await (await import('./tools/crown-playtest.mjs')).crownPlaytest()` |
| 23 fixed kits against Fountain Court and the Nine Doves with real skill inputs | `await (await import('./tools/trial-playtest.mjs')).trialPlaytest()` and again with `{ eclipse: true }` |
| Huntsman kits against Fountain Court and Pascal with mouse and touch targeting | Start [Huntsman practice](http://localhost:8000/?dev=huntsman), then run `await (await import('./tools/huntsman-playtest.mjs')).huntsmanPlaytest()` |
| Penitent masks, life costs and echoes with mouse and touch targeting | Start [Penitent practice](http://localhost:8000/?dev=penitent), then run `await (await import('./tools/penitent-playtest.mjs')).penitentPlaytest({ targets: ['pascal', 'yard', 'shelf.tide'] })` |
| All 23 champion comparisons, correct traits, inspection before combat and release by movement or attack | `await (await import('./tools/champion-playtest.mjs')).championPlaytest()` |
| All 81 armour combinations across the first three tiers, sword placement in 336 views, outfit changes and interrupted previews | `await (await import('./tools/armoury-playtest.mjs')).armouryPlaytest()` |
| Gear navigation, unique mythic art, build edits, Graft, star routes and skill forms | `(await import('./tools/menu-playtest.mjs')).menuPlaytest()` |
| Six build slots, missing items, partial equip, shared gear, forge budgets and stale payments | `await (await import('./tools/build-playtest.mjs')).buildPlaytest()` |
| Field guide search, report history and returning to the right control | `await (await import('./tools/guide-playtest.mjs')).guidePlaytest()` |
| Carry rewards, deathless trophies, full bags and save checks for the ten campaign courts | `(await import('./tools/loot-playtest.mjs')).lootPlaytest()` |
| Mark a drop for collection during automatic scrap, fill a bag and reload the hold | `(await import('./tools/wanted-playtest.mjs')).wantedPlaytest()` |
| Deathless rewards for all courts, including overflow into the hold | `await (await import('./tools/playtest.mjs')).playtest({ relight: true })` |
| Review new gear, preserve unseen markers and return to a selected Relight court | `(await import('./tools/loot-playtest.mjs')).reviewPlaytest()` |
| All 14 campaign missions, the 14 Lamps and Stair missions and two later sites | `await (await import('./tools/playtest.mjs')).playtest({ sitesOnly: true })` |
| Eight local enemies, the eight early branch, hunt and secret bosses, touch aiming, interruptions and cleanup | `await (await import('./tools/shelf-playtest.mjs')).shelfPlaytest()` |
| The eight Thousand Lamps and Choir Stair enemies. Pass an enemy ID to check just one | `await (await import('./tools/lamps-stair-playtest.mjs')).lampsStairPlaytest()` |
| Both phases, counters, lethal wounds, reporting and rewards in the eight Practice courts | `await (await import('./tools/night-duel-playtest.mjs')).nightDuelPlaytest()` |
| Ignace and Evensong under Tailwind, including lamps, breakable hands, timing and lethal counters | `await (await import('./tools/night-ruler-playtest.mjs')).nightRulerPlaytest()` |
| Read the rendered warning lanes over a solid floor at three aspect ratios and two camera pitches | `(await import('./tools/warning-playtest.mjs')).warningPlaytest()` |
