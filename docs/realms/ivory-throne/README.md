# Cirrus · The Ivory Throne

[Palace guide](../IVORY-THRONE.md) · [Rebuild the full PNG and PDF set](../../../tools/ivory-workshop/README.md#assemble-the-review-files)

## Drawing register

The first three sheets cover the shared construction. The next twelve follow the chart. All sheets are 3200 × 2000 pixels. The four orthographic views on a single sheet share a scale. Each has its own bar and a 1.8 m figure. The larger assembled view, floor plan and detail photographs use independent scales.

Use [parts.csv](parts.csv) for pivots, materials, bounds and mesh object names. [placements.csv](placements.csv) records the fitted components throughout the rooms, including repeats. [landings.csv](landings.csv) gives the floor centres, stage addresses and landing names.

| Plate | Assembly | Example | At rest in metres | Full travel in metres |
|---|---|---|---:|---:|
| [A](A_guard_plinth.webp) | Guard plinth | The bowed helms | 8 × 3.323 × 4.4 | 8 × 3.323 × 4.4 |
| [B](B_hall_bay.webp) | Hall bay | The threshold | 10.118 × 15 × 3.772 | 10.118 × 15 × 3.772 |
| [C](C_balance_frame.webp) | Balance frame | The crimson chair | 12 × 11 × 4.4 | 12 × 11 × 4.4 |
| [01](01_vacant_canopy.webp) | Vacant canopy | The empty throne | 20.056 × 18.015 × 10.227 | 20.056 × 18.015 × 10.227 |
| [02](02_muster_stand.webp) | Muster stand | The muster square | 11.989 × 6.001 × 5.998 | 11.989 × 6.001 × 5.998 |
| [03](03_reliquary_apse.webp) | Reliquary apse | The reliquary | 17.78 × 19 × 6.518 | 17.78 × 19 × 6.518 |
| [04](04_standard_fan.webp) | Standard fan | Cross of standards | 9.995 × 13.989 × 4.996 | 9.995 × 13.989 × 4.996 |
| [05](05_blade_screen.webp) | Blade screen | The armoury | 15.172 × 14.985 × 4.656 | 15.172 × 14.985 × 5.519 |
| [06](06_tilt_rail.webp) | Tilt rail | The tilting ground | 12.004 × 5 × 3.99 | 12.004 × 5 × 3.99 |
| [07](07_royal_gauge.webp) | Royal gauge | The black square | 19.994 × 15.999 × 6.995 | 19.994 × 15.999 × 6.995 |
| [08](08_great_doors.webp) | Great doors | The great doors | 30 × 22 × 10 | 30 × 22 × 10 |
| [09](09_vacant_rank.webp) | Vacant rank | The royal seal | 16 × 3.758 × 6.15 | 16 × 3.758 × 6.15 |
| [10](10_jury_bench.webp) | Jury bench | The crimson chair | 16 × 9 × 6 | 16 × 9 × 6 |
| [11](11_witness_plinth.webp) | Witness plinth | The three witnesses | 6 × 4.915 × 5 | 6 × 4.915 × 5 |
| [12](12_harness_press.webp) | Harness press | The harness press | 17.983 × 11.998 × 5.997 | 17.983 × 11.998 × 5.997 |

## Reading the figures

- Dimensions use width × height × depth. Groups are measured from their vertices in a straight-on view. The three-quarter and top cameras do not determine those figures. The full-travel box encloses every intermediate angle of the gate leaves, grille, rocking beams and suspended pans.
- Cirrus uses positive Y up, positive X right and positive Z towards the viewer. In Blender the same point is (X, −Z, Y). Yaw is positive from +Z towards +X. The asset browser drops each group on its base centre with its installed orientation. To face the group forward, rotate the instance about Blender Z by the negative of its installed yaw.
- Each floor plan places the indicated approach at the lower edge. Follow the brass arrow in and blue arrows out. The north arrow always points towards decreasing world Z. A pale dashed circle marks the 33 m level floor. Gold shapes show the installed fittings. The blue arcs on 05 and 08 follow the grille and door pivots. A crossed ring marks the empty mount on 09. On 11 the dotted lines lead to the three flush signs. The small blue circles on 03 and 12 show the removable altar and weapon in the Survey scene. These are placement guides, independent of collision shapes.
- The tables use offsets from the unrotated room centre in the game. An arch is positioned by its opening, a gate by its portal and a working screen by its frame. A whole asset has a separate base origin that includes protruding trim, hanging fabric and fittings. Preserve the original pivot when replacing one piece.
- Part coordinates in parts.csv are relative to the asset base with the installed yaw removed. A pivot may lie outside the mesh, for instance when several sets of candles share the room origin. The bounding dimensions include the actual geometry. Room coordinates in placements.csv are global and retain the installed yaw and scale.
- At rest means frame 1 in The palace. The smaller balance starts inclined. Angular signs in parts.csv follow the local positive axis. The pans translate without rotating. The full scene includes playable paths and distant architecture beyond the areas shown.

## Fit checks

1. The same two sockets on A take the detailed kneeler at 0.78× and the sworn guard at 1.056×. The hands, shield chip and embroidered back keep their handedness on the return walk. The eastern gallery on the seal has the only missing guard.
2. Two B arches fit three piers on eight-metre centres. The centre pier is shared. Confirm the spring at 9 m before repeating the bay.
3. Both sizes of C keep the bowls upright at ±0.157 rad. The outer edges clear the sill and piers at both ends of the swing.
4. Both leaves of 08 clear each other through 90°. The opening at full travel is 13.60 m. The crossing is 11.80 m across.

Check the in-game views at 1366 × 768 and 390 × 844. At the Causeway compare the carpet side of the sworn pair with the return side, then inspect the nick. At the royal seal look for the gap and the broken clasp. Frame the paving as well as the silhouette.

## Installation notes

### A · Guard plinth

![A guard plinth](A_guard_plinth.webp)

[Open sheet](A_guard_plinth.webp) · Shared · ivory.arrival · The bowed helms · 32 × 28 m

The plinth stone measures 8 × 0.45 × 4.4 m. The two sockets are at X = ±2 m on the top surface. The fitted height includes two detailed ivory knights at 0.78×. Compare the two sworn guards at 1.056× in Fittings. They face the doors and splay outward by 12°. The bronze wear, mantle folds and missing chip do not turn with the camera.

**At rest** · 8 × 3.323 × 4.4 m<br>
**Including travel** · 8 × 3.323 × 4.4 m

Installed asset origin (-8.45, 0, -8.34) m with yaw 0°. The source room origin is (0, 0, 0) m.

Assemblies, frame 289. Turnarounds, first marker 289. Fittings, 1, 25, 49.

**Fitted pieces** · A · guard plinth · 2 × Ivory guard

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| A · guard plinth | -8.45 | -8.34 | 0° |
| A · guard plinth | -8.45 | 8.34 | 0° |
| A · guard plinth | 8.45 | -8.34 | 0° |
| A · guard plinth | 8.45 | 8.34 | 0° |

### B · Hall bay

![B hall bay](B_hall_bay.webp)

[Open sheet](B_hall_bay.webp) · Shared · ivory.arrival · The threshold · 32 × 28 m

Repeat the arch on an 8 m pitch. Place a pier axis at either end, 4 m from centre, and share the common pier between neighbours. The measured width includes both full clustered piers. The projecting bracket, pennant, brazier and flame are included in the assembly.

**At rest** · 10.118 × 15 × 3.772 m<br>
**Including travel** · 10.118 × 15 × 3.772 m

Installed asset origin (-15.034, 0, 25.941) m with yaw 90°. The source room origin is (0, 0, 34) m.

Assemblies, frame 313. Turnarounds, first marker 313. Fittings, 73.

**Fitted pieces** · 2 × B · clustered pier · B · open arch · Censer · Crown pennant · Ember

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| B · open arch | -15.42 | 8 | 90° |
| B · open arch | -15.42 | 0 | 90° |
| B · open arch | -15.42 | -8 | 90° |
| B · open arch | 15.42 | -8 | -90° |
| B · open arch | 15.42 | 0 | -90° |
| B · open arch | 15.42 | 8 | -90° |

### C · Balance frame

![C balance frame](C_balance_frame.webp)

[Open sheet](C_balance_frame.webp) · Shared · ivory.hunt · The crimson chair · 54 × 56 m

The 11 × 10 m opening carries the Cirrus working scales at 1.23×. The open back leaves both suspension chains visible. The beam turns through ±0.157 rad. The two pan pivots translate independently. The monument in 07 uses the same frame at 1.31×.

**At rest** · 12 × 11 × 4.4 m<br>
**Including travel** · 12 × 11 × 4.4 m

Installed asset origin (96.35, 0.8, 171) m with yaw -90°. The source room origin is (74, 0.8, 171) m.

Assemblies, frame 337. Turnarounds, first marker 337. Fittings, 239, 286.

**Fitted pieces** · C · balance frame · beam · left pan · right pan · spindle

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| C · balance frame | 22.35 | 0 | -90° |

### 01 · Vacant canopy

![01 vacant canopy](01_vacant_canopy.webp)

[Open sheet](01_vacant_canopy.webp) · ivory.arrival · The empty throne · 56 × 62 m

The wings leave a 13 m opening with 14.5 m of headroom. Keep the stepped seat, the open crown, the two strips of silk and the tapers in separate groups. The chair uses the Cirrus seat at full size. The crown and trim project slightly outside the proposed 20 × 18 × 10 m box.

**At rest** · 20.056 × 18.015 × 10.227 m<br>
**Including travel** · 20.056 × 18.015 × 10.227 m

Installed asset origin (0, 1.425, -109.115) m with yaw 0°. The source room origin is (0, 1.44, -85) m.

Assemblies, frame 1. Turnarounds, first marker 1. Fittings, 145.

**Fitted pieces** · 01 · canopy · 01 · empty chair · 2 × Mourning silk · Pricket flames · Tallow and chased brass

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 01 · canopy | 0 | -24 | 0° |

### 02 · Muster stand

![02 muster stand](02_muster_stand.webp)

[Open sheet](02_muster_stand.webp) · ivory.west · The muster square · 56 × 48 m

Five stands carry paired guards on the A plinth. Each has stepped corners, paired lockers, a low shield rack and a checker edge. The three western positions join on a 12 m pitch. The two eastern positions leave the centre free. The plinth sits 1.35 m above the square.

**At rest** · 11.989 × 6.001 × 5.998 m<br>
**Including travel** · 11.989 × 6.001 × 5.998 m

Installed asset origin (-96.499, 1.44, -60) m with yaw 90°. The source room origin is (-74, 1.44, -72) m.

Assemblies, frame 25. Turnarounds, first marker 25.

**Fitted pieces** · 02 · muster stand · A · guard plinth · 2 × Ivory guard

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 02 · muster stand | -22.5 | -12 | 90° |
| 02 · muster stand | -22.5 | 12 | 90° |
| 02 · muster stand | 22.5 | -12 | -90° |
| 02 · muster stand | 22.5 | 12 | -90° |
| 02 · muster stand | -22.5 | 0 | 90° |

### 03 · Reliquary apse

![03 reliquary apse](03_reliquary_apse.webp)

[Open sheet](03_reliquary_apse.webp) · ivory.watch · The reliquary · 48 × 54 m

The three coloured windows have separate panes. The side lights turn in by 34.21°. The altar and its flames can be selected separately. The Survey scene carries the 3.5 m altar guide. Deep reveals and the altar extend the fitted depth to 6.52 m.

**At rest** · 17.78 × 19 × 6.518 m<br>
**Including travel** · 17.78 × 19 × 6.518 m

Installed asset origin (-74, 3.36, 22.894) m with yaw 180°. The source room origin is (-74, 3.36, 0) m.

Assemblies, frame 49. Turnarounds, first marker 49.

**Fitted pieces** · 3 × 03 · glass · 3 × 03 · lancet · 03 · reliquary · altar flames · travelling altar

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 03 · reliquary | 0 | 22.5 | 180° |

### 04 · Standard fan

![04 standard fan](04_standard_fan.webp)

[Open sheet](04_standard_fan.webp) · ivory.a · Cross of standards · 52 × 52 m

Each set of sockets, foot plates, splayed poles, lashings and torn tails is a single fixed asset. Two fans turn towards the rear openings. Their muted cloth stays separate from the isolated breakable standards used in the original combat encounter.

**At rest** · 9.995 × 13.989 × 4.996 m<br>
**Including travel** · 9.995 × 13.989 × 4.996 m

Installed asset origin (-88, 1.44, 90) m with yaw 142°. The source room origin is (-74, 1.44, 72) m.

Assemblies, frame 73. Turnarounds, first marker 73.

**Fitted pieces** · 04 · standard fan

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 04 · standard fan | -14 | 18 | 142° |
| 04 · standard fan | 14 | 18 | -142° |

### 05 · Blade screen

![05 blade screen](05_blade_screen.webp)

[Open sheet](05_blade_screen.webp) · ivory.east · The armoury · 54 × 54 m

Three cases form a staggered screen. The upper gallery and hanging fabric extend the installed width to 15.17 m. Keep the grille pin on its own origin. The sweep includes every point between 0° and 110°. The door swings out on the aisle side, clear of the main crossing.

**At rest** · 15.172 × 14.985 × 4.656 m<br>
**Including travel** · 15.172 × 14.985 × 5.519 m

Installed asset origin (52.328, 1.44, -64) m with yaw 90°. The source room origin is (74, 1.44, -72) m.

Assemblies, frame 97. Turnarounds, first marker 97. Fittings, 97, 115.

**Fitted pieces** · 05 · blade screen · 05 · swinging grille · 20 × Arming sword · 5 × Iron lattice · 19 × Longsword · 2 × Mourning silk

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 05 · blade screen | -22 | 8 | 90° |
| 05 · blade screen | 22 | -12 | -90° |
| 05 · blade screen | -6 | 22 | 180° |

### 06 · Tilt rail

![06 tilt rail](06_tilt_rail.webp)

[Open sheet](06_tilt_rail.webp) · ivory.tide · The tilting ground · 50 × 52 m

Four judge boxes have a rail, cloth return and empty lance rest. A fifth rail runs along the far approach without a box. The physical barriers stay at the edges of the floor. The main axis is a flush seam. The assembly includes one paired rail and box.

**At rest** · 12.004 × 5 × 3.99 m<br>
**Including travel** · 12.004 × 5 × 3.99 m

Installed asset origin (53, 0, -9.719) m with yaw 90°. The source room origin is (74, 0, 0) m.

Assemblies, frame 121. Turnarounds, first marker 121.

**Fitted pieces** · 06 · judge box · 06 · rail and drapes

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 06 · rail and drapes | 0 | -22.574 | 90° |
| 06 · rail and drapes | -20.187 | -7.717 | 90° |
| 06 · judge box | -21 | -13.717 | 90° |
| 06 · rail and drapes | -20.187 | 7.717 | 90° |
| 06 · judge box | -21 | 13.717 | 90° |
| 06 · rail and drapes | 20.187 | -8.44 | -90° |
| 06 · judge box | 21 | -14.44 | -90° |
| 06 · rail and drapes | 20.187 | 8.44 | -90° |
| 06 · judge box | 21 | 14.44 | -90° |

### 07 · Royal gauge

![07 royal gauge](07_royal_gauge.webp)

[Open sheet](07_royal_gauge.webp) · ivory.b · The black square · 52 × 56 m

The gauge encloses a 1.31× frame and the Cirrus scales at 1.61×. The spindle is 23 m from the court centre. The Z-axis beam swings through ±0.157 rad. Each pan follows its own suspension point without inheriting the tilt. The long rule and gable detach from the frame.

**At rest** · 19.994 × 15.999 × 6.995 m<br>
**Including travel** · 19.994 × 15.999 × 6.995 m

Installed asset origin (74, 1.44, 95.002) m with yaw 180°. The source room origin is (74, 1.44, 72) m.

Assemblies, frame 145. Turnarounds, first marker 145.

**Fitted pieces** · 07 · gable · 07 · lance and rule · C · balance frame · beam · left pan · right pan · spindle

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| C · balance frame | 0 | 23 | 180° |

### 08 · Great doors

![08 great doors](08_great_doors.webp)

[Open sheet](08_great_doors.webp) · ivory.gate · The great doors · 58 × 62 m

The opening is 14 × 15 m. Each nominal 7 × 15 m leaf is up to 0.4 m thick. The measured span includes the pivot barrel and the visible height allows a gap at the sill. Their rounded meeting edges clear each other. Both rotate into the reveals and the repaired leaf stays on local −X. They leave a clear 11.8 m path across the final bridge. The controller keys are 169, 181 and 193.

**At rest** · 30 × 22 × 10 m<br>
**Including travel** · 30 × 22 × 10 m

Installed asset origin (0, 0, 109.5) m with yaw 180°. The source room origin is (0, 0, 85) m.

Assemblies, frame 169. Turnarounds, first marker 169. Fittings, 169, 181, 193.

**Fitted pieces** · 2 × 08 · gate tower · 08 · portal · east leaf · bronze splice · west leaf

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 08 · portal | 0 | 24.5 | 180° |

### 09 · Vacant rank

![09 vacant rank](09_vacant_rank.webp)

[Open sheet](09_vacant_rank.webp) · ivory.ruler · The royal seal · 52 × 58 m

Two galleries support four A plinths. Seven detailed knights at 0.78× occupy eight positions. Only the eastern assembly has a gap, at its second mount. The low gallery stays below the 5 m target. The old throne at the far end of the same nave is visible through the doors.

**At rest** · 16 × 3.758 × 6.15 m<br>
**Including travel** · 16 × 3.758 × 6.15 m

Installed asset origin (13.485, 0, 138.06) m with yaw -34°. The source room origin is (0, 0, 158) m.

Assemblies, frame 193. Turnarounds, first marker 193.

**Fitted pieces** · 2 × A · guard plinth · 3 × Ivory guard · eastern rail · the broken clasp

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| western rail | -13.5 | -20 | 34° |
| eastern rail | 13.5 | -20 | -34° |

### 10 · Jury bench

![10 jury bench](10_jury_bench.webp)

[Open sheet](10_jury_bench.webp) · ivory.hunt · The crimson chair · 54 × 56 m

The tiered stalls and central chair form the bench. The 16 m board of 2 m squares occupies the separate corbelled arrival platform. A flush echo crosses the objective floor. The smaller C balance stands on the eastern pier, independent of the bench.

**At rest** · 16 × 9 × 6 m<br>
**Including travel** · 16 × 9 × 6 m

Installed asset origin (74, 0.8, 194) m with yaw 180°. The source room origin is (74, 0.8, 171) m.

Assemblies, frame 217. Turnarounds, first marker 217.

**Fitted pieces** · 10 · the crimson chair · 10 · vaulted stalls

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 10 · vaulted stalls | 0 | 23 | 180° |

### 11 · Witness plinth

![11 witness plinth](11_witness_plinth.webp)

[Open sheet](11_witness_plinth.webp) · ivory.clue · The three witnesses · 54 × 56 m

Three interchangeable bases carry a detailed kneeler at 0.78×. The drawing shows the standard. The two other bases face inward at ±116.565°. The floor signs at (0, −6), (+6, +3) and (−6, +3) respond to a walker and add no raised collision.

**At rest** · 6 × 4.915 × 5 m<br>
**Including travel** · 6 × 4.915 × 5 m

Installed asset origin (0, 1.44, -180) m with yaw 0°. The source room origin is (0, 1.44, -157) m.

Assemblies, frame 241. Turnarounds, first marker 241.

**Fitted pieces** · 11 · standard · Ivory guard

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 11 · standard | 0 | -23 | 0° |
| 11 · lance | 20.6 | 10.3 | -116.565° |
| 11 · helm | -20.6 | 10.3 | 116.565° |

### 12 · Harness press

![12 harness press](12_harness_press.webp)

[Open sheet](12_harness_press.webp) · ivory.secret · The harness press · 52 × 58 m

Oak rails, iron straps, curved banks of spare harness and the backing of the vacant niche are one assembly. Leave the 5 × 8 m central recess clear. The original encounter owns the removable weapon. Nothing in the centre of the Explore floor blocks the crossing.

**At rest** · 17.983 × 11.998 × 5.997 m<br>
**Including travel** · 17.983 × 11.998 × 5.997 m

Installed asset origin (-96.999, 1.44, -157) m with yaw 90°. The source room origin is (-74, 1.44, -157) m.

Assemblies, frame 265. Turnarounds, first marker 265.

**Fitted pieces** · 12 · the empty press

| Anchor on this plan | X | Z | Yaw |
|---|---:|---:|---:|
| 12 · the empty press | -23 | 0 | 90° |
