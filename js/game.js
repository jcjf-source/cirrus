// The frame: islands, camera, saving and travel. The rules live in combat, loot, ai and bossfight.
import * as LIFT from './lift.js';
import { HallFights } from './hall_fights.js';
import { playSite } from './hall_plan.js';
import { recordOutfit } from './set_effects.js';
import { combatTime } from './combat_timing.js';
import { feedback, readComfort } from './comfort.js';
import { leaning, readView, roomier } from './camera_view.js';
import { boardingFrame, courtDistance, filmFrame, framePlayer, SIGHT } from './framing.js';
import { T, DAY, DIRECT, glowMat, pbr, mirror, releaseMeshes, setShade, TAU, clamp, lerp, damp, angDiff, rand, pick } from './gfx.js';
import { World, layout, chestMesh, loadSetting } from './world.js';
import { checkpoint, nextEncounter, nextRoom } from './route.js';
import { Hero, pendingOutfit } from './hero.js';
import { Mannequin, frame } from './portrait.js';
import { room, sitting, warmThread } from './darkroom.js';
import { PAINTED, swordGeo } from './sword.js';
import { fetchGear, gear } from './gear.js';
import { absent, bodyOf, fetchLocal, fetchRealm, localHere } from './locals.js';
import { fetchProps, propGeo, propHere } from './realmprops.js';
import { awaitScenery } from './scenery_load.js';
import { foeModel, shatterGeo, propFragments } from './foes.js';
import { fetchTide } from './horde.js';
import { FX, Trail, DANGER } from './fx.js';
import { sfx, setMood, isOn, islandSound } from './audio.js';
import { IslandAmbience } from './ambience.js';
import { Post } from './post.js';
import { FireLight } from './firelight.js';
import { Shade } from './shadow.js';
import { Bolts } from './bolts.js';
import { Eclipse } from './eclipse.js';
import { Stain } from './stain.js';
import { Mirror } from './polish.js';
import { GAIN } from './sky.js';
import { Combat } from './combat.js';
import { Loot } from './loot.js';
import { Ai } from './ai.js';
import { BossFight } from './bossfight.js';
import { Encounters } from './encounter.js';
import { Swarm } from './swarm.js';
import { fetchWisp } from './wisp.js';
import { Tide } from './tide.js';
import { Campaign } from './campaign.js';
import { Missions } from './missions.js';
import { prepareSites } from './site_events.js';
import { Powers } from './powers.js';
import { BOSSES, loadBoss } from './bosses.js';
import { beginCrossing } from './veil.js';
import * as D from './data.js';

import { fresh, newAccount, dockForCampaign, withParkedVoyage } from './saves.js';
import { CrewStore, saveWarnings } from './save_store.js';
import { withHold } from './hold.js';
import { resumeCrown } from './crown.js';
import { actorFocus, entranceDistance } from './telegraph.js';
import { championRadius, championScale } from './champions.js';
import { venue, sceneryRealm } from './arena_plans.js';
import { fetchWeeper } from './weeper.js';
import { fetchStands } from './stands.js';
import { fetchUnlit } from './galleon.js';
import { scatterRelics } from './relics.js';
import { closeSite } from './secret_sites.js';
import { NODES, objectiveText, playableVoyage } from './atlas.js';
import { practiceCrew } from './practice.js';
import { Falconry } from './falconry.js';
import { Penance } from './penance.js';
import { BellView } from './bell_view.js';
import { ArrowView } from './arrow_view.js';
import { swingTargets, strikeScenery } from './partitions.js';
import { walkSite } from './explore.js';
import { arrivalStage, stageNow, stageVoyage } from './realm_stages.js';
import { fetchPlanned, plannedLayout, plannedStage } from './plan_stages.js';

// lets the browser draw, and take a tap, in the middle of long work
const breath = () => new Promise((r) => setTimeout(r)),
  idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 800 }) : setTimeout(r, 200))),
  hurry = (f, ms) => Promise.race([f, new Promise((r) => setTimeout(r, ms))]);
const portraitVisible = canvas => canvas.isConnected &&
  (!document.querySelector('#panel')?.hidden || !!canvas.closest('#lab-fitting[open]'));

const planned = v => v.walk && v.stage && plannedStage(v.realm, v.stage);
function voyageLayout(v) {
  if (planned(v)) return plannedLayout(v, stageNow(v).title);
  const lay = layout(v.seed, v.first, D.PALETTES[v.pal].turn, v.length, venue(v), NODES[v.node], v.walk && !v.stage);
  if (v.stage) lay.walking = true; // a stage in Explore keeps its mission's rooms, with the landmarks of the walk
  return lay;
}

class Core {
  constructor(canvas, input) {
    this.in = input;
    this.ui = null;
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }));
    LIFT.install(r);
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    this.maxPR = Math.min(devicePixelRatio || 1, 2);
    this.pr = Math.min(this.maxPR, input.touch ? 1.6 : 2);
    this.post = new Post(r);
    this.preferences = readComfort();
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.motion.addEventListener?.('change', () => this.applyFeedback());
    this.applyFeedback();
    this.quality = input.touch ? 1 : 2;
    try {
      const q = localStorage.getItem('cirrus.picture');
      if (q !== null && q !== 'auto') {
        this.quality = +q;
        this.fixed = true;
      }
    } catch {
      /* use the default */
    }
    if (!this.fixed) [this.pr, this.quality] = this.guess();
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(42, 1, 0.5, 420);
    this.cam.layers.enable(DIRECT);
    this.look = new T.Vector3();
    this.sight = readView(); // the player's own tilt and zoom, and where the camera has got to on its way there
    this.lean = this.sight.tilt;
    this.span = this.sight.zoom;
    this._c = new T.Vector3();
    this._t = new T.Vector3();
    this._d = new T.Vector3();
    this.shakeV = 0;
    this.hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1.3);
    this.sun = new T.DirectionalLight(0xffffff, 2.45);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar([1024, 1536, 2048][this.quality]);
    // the sun stands low, so its shadows need a little more room before they start
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    this.shade = new Shade(r, this.sun);
    this.sun.target.userData.still = true; // what is marked so finds its own height on a level with storeys (js/hall_fights.js)
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.lamps = new FireLight(this.scene, input.touch ? 3 : 5);
    this.fx = new FX(this.scene);
    this.swarm = new Swarm(this.scene);
    this.trail = new Trail(this.scene);
    this.bolts = [];
    this.shots = new Bolts(this.scene);
    this.eclipse = new Eclipse(this.scene);
    this.stain = new Stain(this.scene, { touch: input.touch, hdr: this.post.hdr });
    this.mirror = new Mirror(this.post.hdr);
    {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d', { willReadFrequently: true }),
        g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
      g.addColorStop(0, 'rgba(8,6,14,.78)');
      g.addColorStop(0.5, 'rgba(8,6,14,.46)');
      g.addColorStop(1, 'rgba(8,6,14,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      this.blob = new T.InstancedMesh(
        new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }),
        420,
      );
      this.blob.frustumCulled = false;
      this.blob.userData.still = true;
      this.scene.add(this.blob);
    }
    this.mode = 'title';
    this.paused = false;
    this.time = 0;
    this.freeze = 0;
    this.slow = 1;
    this.nums = [];
    this.foes = [];
    this.fallers = []; // knocked off the edge, on their way down
    this.loot = [];
    this.tasks = [];
    this.p = null;
    try {
      const params = new URLSearchParams(location.search);
      const walk = walkSite(params.get('explore'), params.get('court'));
      const site = !walk && playSite(params);
      this.exploring = !!walk;
      this.playing = !!site; // a planned level with its enemies in it, for a temporary crew
      this.dev = this.exploring || this.playing || params.has('dev');
      if (walk) {
        this.practice = { ...practiceCrew(walk.boss, new URLSearchParams({ class: params.get('class') || '' })), safe: true, wide: params.has('wide') };
        const { account } = this.practice;
        const arrival = arrivalStage(walk.realm, params.get('court')).slug;
        Object.assign(account.heroes[account.active], stageVoyage(account, walk.realm, params.get('stage')) ?? stageVoyage(account, walk.realm, arrival));
      } else if (site) {
        this.practice = { ...practiceCrew(site.boss || site.id, params), wide: params.has('wide') };
        const { account } = this.practice;
        Object.assign(account.heroes[account.active], stageVoyage(account, site.realm, params.get('stage')));
      } else if (this.dev) this.practice = { ...practiceCrew(params.get('dev'), params), wide: params.has('wide') };
      if (this.practice) this.account = this.practice.account;
      else {
        this.store = new CrewStore(localStorage);
        this.account = this.store.open();
      }
    } catch {
      // An unreadable or newer save must never be replaced by the autosave.
      this.readOnly = true;
      this.saveIssue = this.store?.original != null ? 'protected' : 'unavailable';
      this.account = newAccount();
    }
    this.s = this.account.heroes[this.account.active];
    D.selectClass(this.s);
    this.hero = new Hero(this.scene, false, this.s.job);
    if (this.s.job === 'penitent') this.bell = new Penance(this, new BellView(this), strikeScenery);
    if (this.s.job === 'huntsman') this.quiver = new Falconry(this, new ArrowView(this.scene), { swingTargets, strikeScenery });
    this.parked = dockForCampaign(this.account.chart, this.s);
    if (!this.dev && !this.parked) this.crown = resumeCrown(this.account.chart, this.s);
    this.resize();
  }
  // Only sandbox users switch jobs without returning to the title. Keep
  // at most one live rig and one wardrobe mannequin per class, and detach
  // both pieces of the old character before installing its successor.
  changeLabRig(previous) {
    const rigs=this.labRigs ??= new Map();
    const models=this.labModels ??= new Map();
    const { hero,quiver,bell,mannequin }=this;
    rigs.set(previous,{ hero,quiver,bell });
    if (mannequin) models.set(previous,mannequin);
    this.scene.remove(hero.root,hero.cape.m);
    const job=this.s.job, cached=rigs.get(job);
    this.mannequin=models.get(job) ?? null;
    models.delete(job);
    if (cached) {
      Object.assign(this,cached);
      this.scene.add(this.hero.root,this.hero.cape.m);
    } else {
      this.hero=new Hero(this.scene,false,job);
      this.bell=job==='penitent' ? new Penance(this,new BellView(this),strikeScenery) : null;
      this.quiver=job==='huntsman' ? new Falconry(this,new ArrowView(this.scene),{swingTargets,strikeScenery}) : null;
    }
  }
  /* ---------- save ---------- */
  resetHero(version) {
    const next = { ...this.account, heroes: this.account.heroes.slice() };
    next.heroes[next.active] = fresh(this.s.job);
    if (!this.save(next, this.crewSnapshot(), version)) return;
    this.account = next;
    location.reload();
  }
  crewSnapshot(account = this.account) {
    return withHold(withParkedVoyage(account, this.s, this.parked), this.s);
  }
  saveStatus(issue) {
    if (issue !== (this.saveIssue || '')) {
      this.saveIssue = issue;
      if (issue === 'conflict') this.readOnly = true;
      if (issue) this.ui?.toast(saveWarnings[issue], 6500);
      this.onSaveChange?.();
    }
    return !issue;
  }
  checkSave() {
    if (this.readOnly || this.dev) return;
    const issue = this.store.check();
    if (issue) this.saveStatus(issue);
  }
  save(account = this.account, beforeReset, version) {
    if (this.readOnly || this.dev) return false;
    if (!this.s.finished) this.parked = null;
    const issue = this.store.save(this.crewSnapshot(account), beforeReset, version);
    return this.saveStatus(issue);
  }

  /* ---------- islands ---------- */
  // what an island is made from: the same answer means the same island, ready to be used
  recipe(v = this.s) {
    return JSON.stringify([v.seed, !!v.first, v.pal, v.length, venue(v), v.node, !!v.walk, v.stage]);
  }
  // Both the normal crossing and a direct Practice visit need the same scenery.
  // A failed painting leaves the original props in play until the next visit.
  loadScenery(v, progress) {
    const set = loadSetting(D.PALETTES[v.pal].style);
    if (set) return awaitScenery([set, v.walk && fetchProps(v.realm), planned(v) && fetchPlanned(v), fetchUnlit()], progress);
    // the fallen head lies in the Hall of Thank-Yous, and only where nobody else has furnished it
    const style = D.PALETTES[v.pal].style,
      kinds = voyageLayout(v).P.map((p) => (p.boss ? 'boss' : p.kind)),
      own = ['cloister', 'reliquary'].includes(style),
      hall = !own && kinds.includes('ruins'),
      // the statues that stand on each kind of island; saints and the altar may turn up on any
      of = own ? { boss: 'angel' } : { boss: 'angel', meadow: 'hart', vault: 'haetae', grove: 'elder' },
      stands = ['saint', 'altar', ...new Set(kinds.map((k) => of[k]).filter(Boolean)), ...(style === 'reliquary' ? ['elder'] : [])];
    return awaitScenery([fetchProps(sceneryRealm(venue(v))), hall && fetchWeeper(), fetchStands(stands), fetchUnlit()], progress);
  }
  // makes the next world a little at a time while something else is on the screen. build() then only has to take it
  async raiseWorld(v = this.s, progress) {
    progress?.(0, 1, 'Loading island scenery');
    // The first half of the Islands meter counts files, the second counts construction steps.
    await this.loadScenery(v, progress && ((done, total) => progress(done, total * 2)));
    const building = progress && ((done, total, label) => progress(total + done, total * 2, label));
    const w = new World(this.scene, voyageLayout(v), v.pal, !this.in.touch, true, building);
    let t = performance.now();
    while (!w.work.next().done)
      if (performance.now() - t > 10) {
        await breath();
        t = performance.now();
      }
    this.next?.dispose();
    w.recipe = this.recipe(v);
    this.next = w;
  }
  // is this island already standing, untouched, behind the title?
  staged() {
    return this.mode === 'title' && this.stage === this.scenario();
  }
  scenario() {
    const s = this.s;
    return this.recipe() + JSON.stringify([s.tier, s.omens, s.boss, s.realm, s.node]);
  }
  build() {
    const s = this.s;
    if (this.staged()) return;
    if (this.boss) this.bossHush(this.boss);
    if (this.wall) this.openRing();
    this.nums = [];
    this.outro = null;
    this.ui?.newIsland?.();
    // The embroidery is optional. A lost connection must not delay play.
    // Replace a cached plain preview once the cloth is available again.
    warmThread()?.then(texture => {
      if (texture && this.ui) this.ui.shotK = '';
    });
    closeSite(this, this.objective);
    this.fx.clear();
    for (const e of this.foes) e.m.free();
    for (const l of this.loot) l.g.removeFromParent();
    for (const f of this.fallers) f.e.m.free();
    this.foes = [];
    this.fallers = [];
    this.loot = [];
    this.bolts = [];
    this.tasks = [];
    this.world?.dispose();
    let w = this.next;
    this.next = null;
    if (w?.recipe !== this.recipe()) {
      w?.dispose();
      w = new World(this.scene, voyageLayout(s), s.pal, !this.in.touch);
    }
    this.world = w;
    w.show();
    this.stain.enter(w);
    this.mirror.on = !!(w.glaze || w.setting?.glaze || w.setting?.ocean);
    if (this.mirror.on) this.mirror.light(w.pal, GAIN, w.setting?.ocean?.sharp);
    LIFT.raise(w.zone && w.lay);
    const lay = w.lay,
      pal = w.pal;
    s.isle = s.first || s.length === null ? lay.name : NODES[s.node].name;
    this.hemi.color.set(pal.hemi[0]);
    this.hemi.groundColor.set(pal.hemi[1]);
    this.sun.color.set(pal.sun);
    this.hemi.intensity = pal.light.sky;
    this.sun.intensity = pal.light.sun;
    this.sunAt = pal.light.dir;
    this.hang = pal.view;
    this.shade.open(...(pal.view ? [0.0254, 0.086] : [0.0205, 0.063]), w);
    this.post.grade(w.lay.view?.tone ? { ...pal.grade, ...w.lay.view.tone } : pal.grade); // a painted hall may set its own exposure
    setShade(pal.away);
    DAY.value = pal.bright || pal.pale ? 1 : 0; // pale: a white floor under a dark hall
    this.lightIsland(pal);
    document.body.dataset.pal = s.pal; // the title's ink turns pale at dusk
    this.seen = {};
    this.boss = null;
    this.bossDead = this.atShip = false;
    this.clearBagReminder();
    this.fullNear = this.bagNotice = false;
    this.fullT = 0;
    this.ambience?.stop();
    this.ambience = new IslandAmbience(islandSound);
    this.objective = null;
    this.cleared = {};
    this.check = { x: 0, z: 0 };
    this.populate(lay);
    const v = lay.P.findIndex((p) => p.kind === 'vault');
    this.chest = null;
    if (v > 0 && !this.exploring && !this.paths) {
      const p = lay.P[v],
        g = chestMesh(!!w.pal.plain),
        x = p.x + Math.sin(p.a) * 4.5,
        z = p.z - Math.cos(p.a) * 4.5;
      g.position.set(x, 0, z);
      g.rotation.y = Math.atan2(p.x - x, p.z - z);
      w.g.add(g);
      w.solids.push({ x, z, r: 0.9 });
      this.chest = { x, z, g, v, open: false };
    }
    if (!this.exploring && !this.paths) scatterRelics(this);
    this.stage = this.scenario();
  }
  // the ruler of the island is made beforehand, and so are the pieces it will break into: neither may hold up the fight
  summon() {
    if (this.exploring || !this.s.boss) {
      this.waits?.free();
      this.waits = null;
      this.extras = [];
      return;
    }
    const who = 'boss:' + this.bossWho();
    if (this.waits?.kind === who || !BOSSES[this.bossWho()].model) return;
    this.waits?.free();
    this.waits = foeModel(who);
    shatterGeo(who);
    // and what only this fight will bring out: warm(g) in bosses.js may return meshes with its other materials
    this.extras = BOSSES[this.bossWho()].warm?.(this) || [];
  }
  // A victory must always belong to the named encounter.
  async invite(v = this.s) {
    if (this.exploring) return; // raiseWorld already requests the scenery
    // Only the Usher is in the opening meadow. Direct boss rematches have
    // no approach at all, so keep the other local paintings off both paths:
    // who is standing there from the start, or helps a boss. absentees() has the rest.
    const locals = fetchRealm(v.node, v.first ? ['usher', 'votary', 'choir', 'hart', 'candle'] : v.boss && v.length === 0 ? ['votary', 'choir', 'weaver', 'hart', 'sentinel'] : undefined);
    const [kinds] = await Promise.all([
      locals,
      this.loadScenery(v),
      prepareSites(v),
      v.boss ? loadBoss(v.first ? 'aurelienne' : v.boss) : null,
      fetchWisp().then(() => this.swarm.renew(), console.error), // where these do not come, the plain ones do
      fetchTide().then(() => this.horde.repaint(), console.error),
    ]);
    if (this.swarm.painted) kinds.push('wisp');
    // Cut the painted breakables once, before the first hit.
    if (kinds.includes('mason') && propHere('masonPanel')) propFragments(propGeo('masonPanel'));
    const breakable = v.boss === 'banquet' ? 'cloche' : !v.first && sceneryRealm(venue(v)) === 'shelf' ? 'blueUrn' : null;
    if (breakable && propHere(breakable)) propFragments(propGeo(breakable));
    for (const kind of kinds) this.prepareResident(kind);
  }
  // An optional painting can arrive after its combat type. Prime its
  // shader and matching shatter once, even on a non-boss mission.
  prepareResident(kind) {
    this.residents ??= new Map();
    if (this.residents.has(kind)) return;
    const model = foeModel(kind);
    model.update(0, 0, 0);
    shatterGeo(kind);
    this.residents.set(kind, model.root);
  }
  // whoever the first voyage did not wait for, one at a time while it is under way
  async absentees() {
    for (const kind of absent()) {
      await fetchLocal(kind).catch(console.error);
      await idle();
      if (localHere(kind)) this.prepareResident(kind);
    }
  }
  omen(id) {
    return this.s.omens.includes(id);
  }
  spawn(kind, x, z, plat, pack, elite, alert) {
    const size = elite ? championScale(kind) : 1;
    if (size === 1) elite = false;
    const who = kind === 'boss' && this.bossWho(),
      d = who ? { ...D.FOES.boss, ...BOSSES[who] } : D.FOES[kind],
      m =
        who && this.waits?.kind === 'boss:' + who
          ? this.waits
          : kind === 'wisp' && !elite
            ? this.swarm.model()
            : foeModel(who ? 'boss:' + who : bodyOf(kind, d)),
      t = this.threat,
      radius = elite ? championRadius(kind, d.r) : d.r,
      hp = d.hp * D.scaleHp(t) * (this.labScale ?? 1) * (this.omen('tough') ? 1.35 : 1) * (elite ? D.CHAMPION_LIFE : 1),
      o = { x, z };
    if (m === this.waits) this.waits = null;
    this.world.clampPos(o, radius);
    m.root.position.set(o.x, 0, o.z);
    if (elite) m.root.scale.setScalar(size);
    this.scene.add(m.root);
    const e = {
      kind,
      d,
      m,
      x: o.x,
      z: o.z,
      hx: o.x,
      hz: o.z,
      vx: 0,
      vz: 0,
      hp,
      max: hp,
      r: radius,
      face: rand(TAU),
      st: 'idle',
      t: rand(2),
      cd: rand(0.4, 1.6),
      stun: 0,
      vuln: 0,
      bleed: 0,
      shield: 0,
      flash: 0,
      mv: 0,
      plat,
      pack,
      elite: elite ? D.TRAITS.find(trait => trait.id === elite) ?? pick(D.TRAITS) : null,
      name: elite ? pick(D.ELITE_NAMES) + ', ' + d.name : d.name,
      dmg: d.dmg * D.scaleDmg(t) * (this.omen('glare') ? 1.25 : 1) * (elite ? 1.25 : 1),
      ph: rand(9),
      sp: this.omen('swift') ? 1.2 : 1,
      size,
      kb: 0, // time since a blow of yours sent it flying
      pz: 0, // built up stagger
      guard: elite ? 11 : d.guard || { wisp: 0.1, choir: 1.7, votary: 3.4, candle: 3, weaver: 2.6, hart: 5, sentinel: 7, solarius: 9, seraph: 4, bellbearer: 10 }[kind] || 0,
      broke: 0, // an elite split open, waiting to be finished
      fear: 0,
      emp: 0,
    };
    if (e.elite?.id === 'quick') e.sp *= 1.35;
    if (alert) {
      e.st = 'chase';
      e.born = 0.5;
    }
    this.foes.push(e);
    return e;
  }
  // Prepare the Gladiator and the shared enemies while the level-specific
  // models download. Keep their materials alive so the driver keeps the programs.
  async prepareModels(progress) {
    const kinds = this.exploring ? [] : Object.keys(D.FOES).filter((q) => q !== 'boss' && !D.FOES[q].body);
    const total = kinds.length + 2; // Gladiator, shared enemies, current encounter
    this.keepWarm = [];
    this.dressHero();
    progress(1, total);
    let t = performance.now();
    for (const [i, kind] of kinds.entries()) {
      this.keepWarm.push(foeModel(kind).root);
      shatterGeo(kind);
      progress(i + 2, total);
      if (performance.now() - t < 12) continue;
      await breath();
      t = performance.now();
    }
  }
  // The level and local cast are ready. Warm the encounter and combat effects.
  async warm(loading) {
    if (this.exploring) {
      loading.actors(1, 1, 'Preparing the walk');
      await this.prime(true, loading);
      loading.effects(4, 4);
      return;
    }
    const f = this.fx, g = new T.PlaneGeometry(), k = this.keepWarm;
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(12), 3));
    this.summon();
    loading.actors(1, 1, 'Preparing combat effects');
    await breath();
    const plain = [
      f.beamMat(DANGER), // walls of light
      new T.MeshBasicMaterial(),
      new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false }),
      pbr(),
      pbr({}, 'metal'),
      pbr({ vertexColors: false }),
      pbr({ vertexColors: false }, 'soft'),
    ].map((m) => new T.Mesh(g, m));
    for (const m of plain) m.castShadow = true;
    const many = [new T.MeshBasicMaterial(), new T.MeshBasicMaterial({ side: T.DoubleSide }), new T.MeshBasicMaterial({ vertexColors: true })].map(
        (m) => new T.InstancedMesh(g, m, 1),
      ),
      sh = f.shatter('wisp', new T.Object3D(), 0, 0);
    f.items = f.items.filter((q) => q !== sh);
    sh.mesh.removeFromParent();
    k.push(...plain, ...many, sh.mesh);
    this.horde?.warm(true); // cuts the pieces of the horde
    this.horde?.warm(false);
    loading.effects(2, 4, 'Compiling light and shadow');
    await breath();
    await this.prime(true, loading);
    loading.effects(4, 4);
  }
  warmModels() {
    return [...(this.keepWarm || []), ...(this.residents?.values() || []), ...(this.extras || []), this.waits?.root].filter(o => o && !o.parent);
  }
  // Three's compileAsync keeps polling materials even after a context loss
  // has released them. Wait on the driver's live shader programs instead.
  async compileScene(scene, camera, lights) {
    const r = this.r, gl = r.getContext(), session = this.studioSession;
    r.compile(scene, camera, lights);
    const ext = gl.getExtension('KHR_parallel_shader_compile');
    if (!ext) return;
    let pending = r.info.programs || [];
    const until = performance.now() + 9000;
    while (session === this.studioSession && !gl.isContextLost() && performance.now() < until) {
      // Disposed programs no longer carry a WebGL handle.
      pending = pending.filter(p => p.program && !gl.getProgramParameter(p.program, ext.COMPLETION_STATUS_KHR));
      if (!pending.length) return;
      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }
  // Draws the whole island and everyone on it once, very small, so that no program is compiled and no buffer sent
  // to the graphics chip in the middle of a fight. slowly: let the driver compile on its own threads first
  async prime(slowly, loading) {
    const r = this.r,
      session = this.studioSession,
      S = this.scene,
      set = new T.Group(),
      shown = [],
      small = (this.stamp ??= new T.WebGLRenderTarget(4, 4)),
      on = r.getRenderTarget();
    const guests = this.warmModels();
    for (const o of guests) set.add(o);
    S.add(set);
    if (slowly) {
      // programs differ by where they draw, so compile for the film rather than the canvas
      r.setRenderTarget(small);
      const done = this.compileScene(S, this.cam);
      r.setRenderTarget(on);
      set.removeFromParent();
      set.clear(); // keep guests available if a new context needs to warm them
      const den = (this.warmed ??= this.warmPortraits().catch(console.warn));
      await hurry(Promise.all([done, den]), 9000);
      if (loading) {
        loading.effects(3, 4, 'Drawing the first frame');
        await breath();
      }
      if (session !== this.studioSession || r.getContext().isContextLost()) return;
      for (const o of guests) if (!o.parent) set.add(o);
      S.add(set);
    }
    S.traverse((o) => {
      if (!o.visible || o.frustumCulled) shown.push([o, o.visible, o.frustumCulled]);
      o.visible = true;
      o.frustumCulled = false;
    });
    this.stain.warm(r);
    this.shade.whole();
    r.setRenderTarget(small);
    r.render(S, this.cam);
    r.setRenderTarget(on);
    for (const [o, v, c] of shown) {
      o.visible = v;
      o.frustumCulled = c;
    }
    set.removeFromParent();
    set.clear();
  }
  // only what the title shows: the rest can compile while somebody looks at it
  async unveil() {
    const r = this.r,
      S = this.scene,
      on = r.getRenderTarget();
    if (!r.extensions.has('KHR_parallel_shader_compile')) return;
    r.setRenderTarget((this.stamp ??= new T.WebGLRenderTarget(4, 4)));
    const done = this.compileScene({ traverse: (f) => S.traverseVisible(f), traverseVisible() {} }, this.cam, S);
    r.setRenderTarget(on);
    await hurry(done, 9000);
  }
  begin() {
    this.quiver?.clear();
    // place the player at the start of the current island
    this.build();
    this.p = {
      x: 0,
      z: 2.5,
      vx: 0,
      vz: 0,
      // One opening volley, a step and a Recall cost 44 together.
      um: this.quiver ? 50 : 40,
      act: null,
      cds: {},
      leaps: 2,
      dodge: 0,
      dodges: 2,
      inv: 0,
      combo: 0,
      comboT: 0,
      flasks: 3,
      sip: 0,
      roar: 0,
      dead: 0,
      buf: null,
      bufT: 0,
      rollBuffer: 0,
      moving: 0,
      hold: 0,
      mx: 0,
      mz: 0,
      streak: 0,
      streakT: 0,
      tapT: 0,
    };
    // stats() also binds the current path to this player. Do that before
    // the first HUD read and after replacing the previous voyage's player.
    this.p.hp = this.stats().life;
    this.hero.face = -Math.PI / 2;
    this.hero.spin = 0;
    this.hero.lift = 0;
    this.hero.tumble = 0;
    this.hero.stop();
    this.bell?.begin();
    this.mode = 'play';
    this.slow = 1;
    this.freeze = this.bullet = this.focus = 0;
    this.dressHero();
    setMood(0, { pal: this.s.pal });
    this.save();
    const w = this.world.shipAt,
      x0 = w[0] - 1.1,
      z0 = w[2] + 0.4,
      p = this.p;
    p.x = x0;
    p.z = z0;
    p.act = { id: 'arrive', t: 0, dur: 1.75, x0, z0, x1: 0, z1: 2.6 };
    this.look.set(0, 0, 2.6);
    this.leadX = this.leadZ = 0;
    this.markSpan = 0;
    this.hero.lift = 2.1;
    p.inv = 2.2;
    this.film(
      2.6,
      (k) => {
        const e = k * k * (3 - 2 * k),
          q = this.cam.aspect < 1 ? 1.35 : 1,
          X = p.x,
          Y = this.hero.lift,
          Z = p.z;
        return [lerp(x0 - 5, X - 1.5, e), lerp(2.6, 6.5, e) * q, lerp(z0 + 6.5, Z + 9.5, e) * q, X, Y * 0.75 + 1.2, Z];
      },
      0.001,
      0.9,
    );
  }
  // a scripted shot: at(0..1) gives camera and target; eases in from play and back out again
  film(dur, at, tin = 0.5, tout = 0.7) {
    this.cine = { t: 0, dur, at, tin, tout };
    this.ui.cine(true);
  }
  // the hero shows what he carries
  dressHero() {
    const g = this.s.gear.sword;
    this.hero.wear(D.heroLook(this.s.gear));
    if (g) this.hero.setSword(D.swordLook(g), g.rarity);
    this.trail.u.b.value.set(this.fx.voice(this.s.gear.sword?.base)[2]);
  }
  stats() {
    const s = (this.st = D.statsOf(this.s.gear, this.s.talents, this.s.lvl, this.s));
    if (this.bell) this.hero.fourth = !!s.fourth;
    this.bell?.syncPath?.();
    this.quiver?.syncPath?.();
    this.syncArena?.();
    recordOutfit(this);
    return s;
  }
  enter(i) {
    if (i < 0 || this.seen[i]) return;
    this.seen[i] = 1;
    const p = this.world.lay.P[i],
      node = NODES[this.s.node],
      L = (p.boss && (this.s.boss ? BOSSES[this.bossWho()].lines : [node.name, objectiveText(node)])) || D.LINES[p.kind];
    if (i) this.check = checkpoint(this.world.lay, this.p, i, this.s.boss);
    // A Practice pack has its own instructions in place of the island's.
    if (p.boss && (this.practice?.drill || this.practice?.lab) && !this.s.length) return;
    if (this.s.first) this.ui.banner(...L);
    else if (i === 0)
      this.ui.banner(
        this.s.isle,
        'Threat ' + (this.threat + 1) + (this.s.omens.length ? ' · ' + this.s.omens.map((o) => D.OMENS.find((q) => q.id === o).name).join(', ') : ''),
      );
    else if (p.kind === 'vault' || p.boss) this.ui.banner(...L);
  }

  /* ---------- helpers ---------- */
  after(t, f) {
    this.tasks.push((dt) => {
      t -= dt;
      if (t <= 0) {
        f();
        return false;
      }
      return true;
    });
  }
  shake(v) {
    this.shakeV = Math.min(1.1, Math.max(this.shakeV, v));
  }
  near(x, z, r, f) {
    for (const e of [...this.foes]) if (!e.dead && Math.hypot(e.x - x, e.z - z) < r + e.r) f(e);
  }
  num(e, txt, kind) {
    // rapid ticks on one target add up in a single number
    if (typeof txt === 'number')
      for (const n of this.nums)
        if (n.e === e && n.kind === kind && typeof n.txt === 'number' && n.t < 0.3 && this.rt - n.at < (kind === 'crit' ? 0.12 : 0.7)) {
          n.txt += txt;
          n.t = Math.min(n.t, 0.05);
          return;
        }
    this.nums.push({ x: e.x + rand(-0.4, 0.4), y: (e.m ? Math.min(e.m.h, 3.4) : 2) + 0.2, z: e.z, txt, kind, t: 0, e, at: this.rt });
    if (this.nums.length > 60) this.nums.shift();
  }
  // awake and dangerous, as opposed to grazing or walking in procession
  active(e) {
    return !e.dead && e.st !== 'idle' && e.st !== 'march';
  }
  fighting() {
    return !!this.boss || this.foes.some((e) => this.active(e));
  }
  // The foe you most likely mean: the stick speaks first, then distance. Null when you are clearly pointing elsewhere.
  target(range = 9, candidates = this.boss?.aimPoints ?? this.foes) {
    const p = this.p,
      i = this.in,
      stick = Math.hypot(i.mx, i.my) > 0.25,
      f = stick ? Math.atan2(i.mx, i.my) : this.hero.face,
      w = stick ? 2.6 : 1.1;
    let b = null,
      bs = Infinity;
    for (const e of candidates) {
      if (e.dead || e.born > 0) continue;
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = Math.hypot(dx, dz) - e.r;
      if (d > range) continue;
      const a = Math.abs(angDiff(f, Math.atan2(dx, dz)));
      if (stick && a > 1.75 && d > 2.4) continue;
      let s = d + a * w * Math.min(1, (d + 1) / 2.5);
      if (e === p.tgt) s -= 0.5;
      if (e.broke > 0) s -= 2.5;
      else if (e.kind === 'candle' || e === this.boss) s -= 0.6;
      if (e.st === 'march') s += 3;
      if (s < bs) {
        bs = s;
        b = e;
      }
    }
    return b;
  }
  aim(candidates, remember = true) {
    const p = this.p,
      i = this.in;
    if (!i.touch && i.ground) return Math.atan2(i.ground.x - p.x, i.ground.z - p.z);
    const t = this.target(9, candidates);
    if (remember) p.tgt = t;
    if (t) return Math.atan2(t.x - p.x, t.z - p.z);
    return Math.hypot(i.mx, i.my) > 0.2 ? Math.atan2(i.mx, i.my) : this.hero.face;
  }

  camKick(x, z, v) {
    this.kickX = clamp((this.kickX || 0) + x * v, -0.7, 0.7);
    this.kickZ = clamp((this.kickZ || 0) + z * v, -0.7, 0.7);
  }
  punch(v) {
    this.zv = (this.zv || 0) - v;
  }
  pan(x) {
    return clamp((x - this.look.x) / 11, -0.8, 0.8);
  }
  finish(e) {
    this.bullet = e.elite ? 0.5 : 0.34;
    this.punch(1.1);
    if (e.elite) this.closeT = 0.55;
    this.post.kick = 0.7;
    this.shake(0.4);
    this.buzz(18);
    sfx('finish');
  }

  applyFeedback() {
    this.feedback = feedback(this.preferences, this.motion.matches);
    this.post.steady = this.feedback.steady;
    this.post.dim = this.feedback.dim;
    this.settle = this.feedback.steady ? 0 : 1;
    if (this.feedback.steady) this.post.waves.length = 0;
    document.body.classList.toggle('steady', this.feedback.steady);
    document.body.classList.toggle('dim-flash', this.feedback.dim);
  }
  buzz(ms) {
    if (this.in.touch && this.feedback.vibrate && isOn())
      try {
        navigator.vibrate?.(ms);
      } catch {
        /* not allowed here */
      }
  }

  // the whole crossing: a veil over the picture while the next island is made. No v: the island in the save
  async depart(v, prepared) {
    if (this.leaving || !playableVoyage(this.conquest, v ?? this.s)) return false;
    this.leaving = true;
    this.paused = true;
    const crossing = beginCrossing(v ? 'Under way' : 'Raising the islands');
    try {
      await crossing.covered;
      const next = v ? { ...v, first: false } : this.s;
      // Keep the current island and save intact if the next encounter cannot load.
      const ready = await Promise.allSettled([this.raiseWorld(next, crossing.progress), this.invite(next)]);
      // The graphics recovery prompt takes priority over a retry dialog.
      // Also wait before committing the voyage or drawing on a lost context.
      await crossing.graphics;
      const failure = ready.find((p) => p.status === 'rejected');
      if (failure) {
        console.error(failure.reason);
        this.next?.dispose();
        this.next = null;
        return false;
      }
      crossing.landing();
      if (v) {
        if (prepared?.() === false || this.sail(v) === false) {
          this.next?.dispose();
          this.next = null;
          return false;
        }
      } else this.begin();
      this.paused = true;
      await breath();
      await crossing.graphics;
      this.summon();
      await breath();
      await crossing.graphics;
      await hurry(this.prime(true), 12000);
      await crossing.graphics;
      this.view();
      return true;
    } finally {
      this.leaving = false;
      this.paused = crossing.finish(); // stay paused if the graphics are still unavailable
    }
  }
  /* ---------- where next ---------- */
  guide() {
    const p = this.p,
      w = this.world,
      L = w.lay;
    // During the death pose the ship is still at the departure dock.
    if (this.practice?.lab || this.exploring || (this.bossDead ? !this.s.finished || this.atShip : this.fighting())) return null;
    // A player can turn back for loot even after the ship arrives. Follow
    // the bridges until the court is underfoot, then point at the exact goal.
    let here = w.platformAt(p.x, p.z);
    // Only guide a detour once the player has actually taken it.
    if (!this.bossDead && !this.objective && !this.run) {
      if (here === this.chest?.v && !this.chest.open)
        return this.foes.find(e => !e.dead && e.plat === here) || this.chest;
      if (this.shrine?.on && here === this.shrine.i) return this.shrine;
    }
    const onBridge = here < 0;
    if (onBridge) {
      let b = 1e9;
      L.P.forEach((q, i) => {
        const d = Math.hypot(q.x - p.x, q.z - p.z) - q.r;
        if (d < b) {
          b = d;
          here = i;
        }
      });
    }
    const goal = this.bossDead || this.objective ? this.bossAt : nextEncounter(
      L, p, here, this.seen, this.cleared, i => this.pending(i) || this.foes.some(e => !e.dead && e.plat === i),
    );
    if (here === goal) {
      if (onBridge && goal === this.bossAt) return L.P[goal];
      if (this.bossDead) return { x: w.shipAt[0], z: w.shipAt[2] };
      if (this.objective) return this.objectiveTarget();
      const e = this.foes.filter((f) => f.plat === goal).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
      return e || L.P[goal];
    }
    const n = nextRoom(L, p, here, goal);
    const A = L.P[here],
      C = L.P[n],
      d = Math.hypot(C.x - A.x, C.z - A.z),
      mx = A.x + ((C.x - A.x) / d) * A.r,
      mz = A.z + ((C.z - A.z) / d) * A.r;
    return onBridge || Math.hypot(mx - p.x, mz - p.z) < 3 ? C : { x: mx, z: mz };
  }

  // the bearing of a place, bent round whatever stands in the way of the next few steps
  around(g, dt) {
    const p = this.p,
      f = Math.atan2(g.x - p.x, g.z - p.z),
      far = Math.min(6, Math.hypot(g.x - p.x, g.z - p.z) - 1.2),
      // Route up to the altar itself. Steering around its broad steps
      // alternated between the two sides even when standing still.
      near = this.world.solids.filter((s) => (g !== this.shrine || s.x !== g.x || s.z !== g.z) &&
        Math.hypot(s.x - p.x, s.z - p.z) < far + s.r),
      clear = (a) => {
        const sx = Math.sin(a),
          sz = Math.cos(a);
        return !near.some((s) => {
          const x = s.x - p.x,
            z = s.z - p.z;
          return x * sx + z * sz > 0 && Math.abs(x * sz - z * sx) < Math.min(s.r + 0.5, Math.hypot(x, z) - 0.03);
        });
      };
    let a = f;
    if (near.length)
      for (let k = 0; k < 70; k++) {
        const side = k % 2 ? -(this.bend || 1) : this.bend || 1,
          b = f + side * Math.ceil(k / 2) * 0.05;
        if (!clear(b)) continue;
        // nor round by way of the abyss
        if (k) {
          const q = { x: p.x + Math.sin(b) * 1.5, z: p.z + Math.cos(b) * 1.5 },
            { x, z } = q;
          this.world.clampPos(q, 0.5);
          if (Math.hypot(q.x - x, q.z - z) > 0.3) continue;
        }
        if (k) this.bend = side;
        a = b;
        break;
      }
    this.wayA = (this.wayA ?? a) + angDiff(this.wayA ?? a, a) * (1 - Math.exp(-9 * dt));
    return this.wayA;
  }

  /* ---------- frame ---------- */
  step(dt, elapsed = dt) {
    if (!this.paused) this.post.tick(dt);
    if (this.mode === 'title') {
      this.time += dt;
      this.world.update(this.time, dt, this.cam);
      this.hero.update(dt, this.time, 0);
      this.fx.update(dt);
      return;
    }
    if (this.paused) return;
    const real = dt;
    if (this.run && !this.bossDead && !this.cine) this.run.seconds += elapsed;
    const clock = combatTime(this, real);
    dt = clock.world;
    const pdt = clock.player;
    this.time += dt;
    this.rt = (this.rt || 0) + real;
    this.stT = (this.stT || 0) + real;
    if (this.stT > 12) {
      this.stT = 0;
      this.save();
    }
    if (this.cine) {
      this.cine.t += real;
      if (this.cine.t >= this.cine.dur) {
        this.cine = null;
        this.ui.cine(false);
      }
    }
    this.updatePlayer(pdt);
    // Ease only the camera at a break in slope. Use simulation time so
    // a walk at 30 Hz follows the same vertical path as one at 120 Hz.
    if (this.world.lay.ground) {
      const floor = this.footing;
      const from = this.rise ?? floor;
      this.rise = Math.abs(floor - from) > 2.5 ? floor : damp(from, floor, 16, real);
      if (!floor && Math.abs(this.rise) < .002) this.rise = 0;
    } else this.rise = 0;
    this.quiver?.update(dt);
    this.bell?.update();
    this.stain.update(pdt, this.hero, this.p, this.objective?.pools);
    this.updateEncounter(dt);
    this.updateFoes(dt);
    const fighting = this.fighting();
    if (!this.boss) setMood(fighting ? 1 : 0);
    this.ambience.update(this, real, fighting);
    {
      const f = this.p.hp / this.st.life,
        low = f < 0.32 && !this.p.dead;
      this.post.dark = damp(this.post.dark, this.p.dead ? 1 : low ? (1 - f / 0.32) * 0.7 + 0.2 : 0, 5, real);
      if (low && (this.hb = (this.hb || 0) - real) < 0) {
        this.hb = 0.55 + f * 1.2;
        sfx('heart');
      }
    }
    this.updateBolts(dt);
    const T0 = this.tasks;
    this.tasks = [];
    const keep = T0.filter((f) => f(dt) !== false);
    this.tasks = this.wipeTasks ? [] : [...keep, ...this.tasks];
    this.updatePowers(dt);
    this.updateLoot(dt);
    this.fx.update(dt, this.objective?.lightPuzzle);
    this.world.update(this.time, dt, this.cam, this.ambience, this.feedback.steady);
    for (const n of this.nums) n.t += real;
    this.nums = this.nums.filter((n) => n.t < 0.85);
    const p = this.p,
      g = this.guide();
    if (g) this.wayTo = this.around(g, dt);
    else if (this.bossDead) this.wayA = undefined;
    this.eclipse.update(!p.dead && !this.cine, p.x, p.z, g ? this.wayTo : null, this.time, real, this.world.lay.ground);
    this.shakeV = Math.max(0, this.shakeV - real * 2.4);
    {
      const d = Math.min(0.03, real),
        n = Math.max(1, Math.ceil(d / 0.008));
      for (let i = 0; i < n; i++) {
        const h = d / n;
        this.zv = (this.zv || 0) + (-170 * (this.zp || 0) - 17 * (this.zv || 0)) * h;
        this.zp = clamp((this.zp || 0) + this.zv * h, -0.16, 0.12);
      }
      this.kickX = damp(this.kickX || 0, 0, 11, real);
      this.kickZ = damp(this.kickZ || 0, 0, 11, real);
      this.calm = damp(this.calm ?? 1, this.fighting() ? 1 : this.hang ? 0.93 : 0.86, 1.6, real);
    }
    const port = clamp(1.2 - this.cam.aspect, 0, 0.7),
      k = 1 - Math.exp(-7 * real),
      b = this.boss,
      // A moving objective can take priority over an untargetable body.
      // Allow enough room to read the next landing on a narrow screen.
      mark = actorFocus(b || this.outro, p),
      actor = b?.fight && (!mark || b.m.court.move === 'enter'),
      bias = port * 2.6 + (b ? clamp((b.z - p.z) * 0.42, -4, 3.5) - (1.4 + port * 2 + (b.m.tall || 0)) * clamp(0.6 - (b.z - p.z) / 8, 0, 1) : 0),
      lz = b?.fight && b.z < p.z ? Math.min(bias, (b.z - p.z) * 0.5) : bias;
    this.frameActor = actor;
    // look a little ahead of your feet, and a little towards the crowd
    let cx = 0,
      cz = 0,
      n = 0;
    for (const e of this.foes) {
      if (!this.active(e) || !(e.horde ? !e.enter : e.m.root.visible)) continue;
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = dx * dx + dz * dz;
      if (d > 196) continue;
      cx += dx;
      cz += dz;
      n++;
    }
    const dock = this.bossDead && this.s.finished && !this.cine && !n && this.here === this.bossAt
      ? boardingFrame(this.ui?.playFrame, p, this.world.shipAt)
      : null;
    if (mark) {
      cx = (mark.x - p.x) * 0.53;
      // Blend a mark's lead relative to the ordinary look-ahead. On a
      // release the two offsets must not pull the camera twice at once.
      cz = actor ? 0 : (mark.z - p.z) * 0.46 + port * 3.5 - lz;
    } else if (b) {
      // On a narrow screen share the space with a distant flanking actor.
      const dx = b.x - p.x;
      const side = actor ? port * clamp((Math.abs(dx) - 5) / 8, 0, 1) : 0;
      const reach = 2.2 + side * 4;
      cx = clamp(dx * (0.3 + side * 0.16), -reach, reach);
      cz = 0;
    } else if (n) {
      cx = clamp((cx / n) * 0.22, -1.5, 1.5);
      cz = clamp((cz / n) * 0.22, -1.8, 1.8);
    } else if (dock) cx = dock.lead;
    const follow = mark ? 9 : 2.2;
    this.leadX = damp(this.leadX || 0, p.mx * 0.2 + cx, follow, real);
    this.leadZ = damp(this.leadZ || 0, p.mz * 0.2 + cz, follow, real);
    // Fit the player and the whole gold disc, or the ship after a clear.
    const span = mark ? Math.max(Math.abs(mark.x - p.x) + 6, mark.span || 0) : dock?.span || 0;
    this.markSpan = damp(this.markSpan || 0, span, mark ? 9 : 3.2, real);
    this.crowd = damp(this.crowd || 0, b ? clamp((Math.hypot((b.x - p.x) * (0.6 + port), b.z - p.z) - 7) * 0.03 * Math.max(port, 0.5), 0, 0.2) + (b.m.tall || 0) * port * 0.06 : clamp((n - 4) * 0.011, 0, 0.17) + clamp((n - 24) * 0.003, 0, 0.17), 0.9, real);
    this.close = damp(this.close || 0, this.closeT > 0 ? 0.24 : 0, this.closeT > 0 ? 11 : 3.2, real);
    this.closeT = (this.closeT || 0) - real;
    this.look.x += (p.x + this.leadX - this.look.x) * k;
    this.look.z += (p.z + this.leadZ + lz - this.look.z) * k;
  }
  // the floor under the hero, where the level has storeys
  get footing() {
    return this.hero.root.position.y;
  }
  view() {
    const c = this.cam,
      asp = c.aspect;
    const rise = this.mode === 'play' || (this.paths && this.mode !== 'title') ? this.rise || 0 : 0;
    if (this.mode === 'title') {
      // the gladiator near, the airship behind; tall screens look up to leave the logo its sky
      const t = this.feedback.steady ? 0 : this.time * 0.3,
        s = this.world.shipAt,
        x = s[0] - 13.7,
        z = s[2] - 1.5,
        tall = clamp((1.2 - asp) / 0.6, 0, 1);
      const q = this.settle * Math.exp(-this.time * 0.85);
      c.fov = clamp((Math.atan((0.38 + (1 - tall) * 0.08) / asp) * 360) / Math.PI, 44, 79);
      c.updateProjectionMatrix();
      // tall screens step up close behind the gladiator's shoulder
      c.position.set(x + tall * 1.7 + Math.sin(t) * lerp(0.9, 0.35, tall) - q * 3, 1.9 + Math.sin(t * 0.7) * 0.15 + q * 2, z + lerp(18.5, 14.6, tall) + q * 5);
      c.lookAt(x + lerp(8, 11.9, tall), lerp(5, 6.35, tall) + q * 6, z);
      this.sun.position.set(s[0] - 4 + this.sunAt[0], this.sunAt[1], s[2] + this.sunAt[2]);
      this.sun.target.position.set(s[0] - 4, 0, s[2]);
    } else {
      const port = clamp(1.2 - asp, 0, 0.7),
        V = this.hang,
        // from further off everyone is smaller: a phone on its side cannot afford that, and a duel does not need it
        near = V ? Math.max(this.in.touch ? clamp((620 - innerHeight) / 260, 0, 1) * 0.24 : 0, this.boss ? 0.22 : 0) : 0,
        // Explore has an orbit of its own, and always sets out from the realm's view.
        own = !this.exploring,
        late = clamp((this.rt || 0) - (this.camAt ?? (this.rt || 0)), 0, 0.15),
        lean = (this.lean = damp(this.lean, own ? this.sight.tilt : 0, 12, late)),
        span = (this.span = damp(this.span, own ? this.sight.zoom : 1, 12, late)),
        // from above less of the way ahead fits in, so it rises a little as it leans
        D0 = span * (1 + 0.15 * lean) * roomier(this.in.touch, innerHeight) * (V ? V.dist * (1 - near) + port * ((this.boss && V.duel) || 3.5) : 15.8 + port * 10.5) * (this.boss ? 1.14 * (this.boss.d.zoom || 1) : this.outro ? 1.14 : 1),
        pitch = leaning(V ? V.pitch : 0.9, lean);
      c.fov = (V ? V.fov : 42) + port * 9;
      // Match the old 60 Hz easing at any refresh rate. A turn from
      // landscape to portrait needs the new distance immediately.
      const now = this.rt || 0;
      const elapsed = late;
      const play = this.ui?.playFrame;
      const frame = this.boss?.fight && !this.boss.cycle && this.boss.phase === 1 ? play?.entrance || play : play;
      const room = 1 + (this.crowd || 0) * (V ? 0.4 : 1);
      const base = this.in.touch ? courtDistance(D0, frame, this.boss, this.p, pitch, c.fov, asp) : D0;
      const actor = this.frameActor ? entranceDistance(this.boss, D0, this.p, pitch, c.fov, frame) : D0;
      const minD = this.markSpan > 0.1 ? this.markSpan / (2 * asp * Math.tan(c.fov * Math.PI / 360)) : 0;
      // Track a wider shot while a mark is active so its release eases
      // from the distance the player was actually seeing.
      const desired = Math.max(base, actor / room, minD / ((this.calm ?? 1) * room));
      // The player's zoom has its own, quicker easing above: keep it out of this one.
      const wanted = desired / span;
      const ease = desired > base && wanted > this.camD ? 5.6 : 3.08;
      this.camD = this.lastAspect === asp ? damp(this.camD, wanted, ease, elapsed) : wanted;
      this.camAt = now;
      this.lastAspect = asp;
      c.updateProjectionMatrix();
      const steady = this.feedback.steady,
        q = steady ? 0 : this.shakeV ** 2 * 0.8,
        T1 = (this.rt || 0) * 34,
        sx = steady ? 0 : (Math.sin(T1 * 1.1) + Math.sin(T1 * 2.3 + 1)) * 0.5 * q + (this.kickX || 0),
        sy = (Math.sin(T1 * 1.4 + 2) + Math.sin(T1 * 2.7)) * 0.5 * q,
        sz = steady ? 0 : this.kickZ || 0,
        punch = steady ? 1 : (1 + (this.zp || 0)) * (1 - (this.close || 0)),
        D = Math.max(minD, this.camD * span * punch * (this.calm ?? 1) * room);
      // Ease out to the same safe framing used on the first playable frame.
      if (this.p && !this.p.dead && !this.practice?.wide && frame) {
        framePlayer(this.look, this.p, frame, D, pitch, c.fov, asp);
      }
      c.position.set(this.look.x + sx, Math.sin(pitch) * D + sy + rise, this.look.z + Math.cos(pitch) * D + sz);
      c.lookAt(this.look.x + sx * 0.75, SIGHT + rise, this.look.z + sz * 0.75);
      c.rotateZ(Math.sin(T1 * 0.9) * q * 0.035);
      // a drawn stage can have the camera sink behind him on the way to something worth seeing
      // (whoever looks straight down has chosen to, and stays there)
      const low = (this.p && !this.practice?.wide ? this.world.lay.film?.(this.p) || 0 : 0) * (1 - lean);
      if (low) {
        const a = lerp(pitch, 0.24, low), d = D * (1 + 0.1 * low);
        c.position.set(this.look.x + sx, Math.sin(a) * d + sy + rise + 1.2 * low, this.look.z + Math.cos(a) * d + sz);
        c.lookAt(this.look.x + sx * 0.75, SIGHT + rise + 4.6 * low, this.look.z - 6 * low + sz * 0.75);
        c.fov += 14 * low;
        c.updateProjectionMatrix();
      }
      if (this.cine) {
        const k = this.cine,
          a = k.at(clamp(k.t / k.dur, 0, 1)),
          { weight: w, offset } = filmFrame(k, a, Math.cos(pitch) * D),
          fx = this.look.x,
          fz = this.look.z;
        c.position.lerp(this._c.set(a[0] + sx, a[1] + sy, a[2]), w);
        this._t.set(fx, SIGHT + (this.paths ? rise : 0), fz).lerp(this._d.set(a[3], a[4], a[5]), w);
        if (offset) {
          c.position.x = this._t.x + offset.x + sx;
          c.position.z = this._t.z + offset.z + sz * (1 - w);
        }
        c.up.set(0, 1, 0);
        c.lookAt(this._t);
        c.fov = lerp(c.fov, c.aspect < 1 ? 64 : 47, w);
        c.updateProjectionMatrix();
      } else if (this.exploring && this.ui?.walk?.camera.active) {
        this.ui.walk.camera.frame(c);
      } else if (this.exploring && this.practice.wide) {
        // A high travelling view lets a walker see around turns and over
        // the foreground rail. Keep the normal controls and north bearing.
        c.fov = 55 + port * 14;
        const d = Math.max(40, Math.min(63, 30 / asp));
        c.position.set(this.look.x, rise + 0.88 * d, this.look.z + 0.475 * d);
        c.lookAt(this.look.x, rise, this.look.z);
        c.updateProjectionMatrix();
      } else if (this.practice?.wide) {
        // Keep a fixed view of the whole encounter for checking formations
        // and attack shapes. Approach islands still follow the player.
        const B = (this.boss || this.outro || this.objective)?.B;
        if (B) {
          c.fov = 54 + port * 16;
          const half = Math.max(B.r * 1.65, (B.r + 6.6) / asp);
          const d = half / Math.tan(c.fov * Math.PI / 360);
          const y = 2.7 + LIFT.floorAt(B.x, B.z);
          c.position.set(B.x, y + Math.sin(0.96) * d, B.z - 1 + Math.cos(0.96) * d);
          c.lookAt(B.x, y, B.z - 1);
          c.updateProjectionMatrix();
        }
      }
      this.sun.position.set(this.look.x + this.sunAt[0], this.sunAt[1], this.look.z - (V ? 5 : 2) + this.sunAt[2]);
      this.sun.target.position.set(this.look.x, 0, this.look.z - (V ? 5 : 2));
    }
    this.sun.target.updateMatrixWorld();
    const lt = this.time - (this.lampT ?? this.time);
    this.lampT = this.time;
    this.lamps.update(this.world.lamps, this.mode === 'title' ? c.position.x + 4 : this.look.x, this.mode === 'title' ? c.position.z - 16 : this.look.z - 3, this.time, clamp(lt, 0, 0.1));
    const u = this.world.petal;
    u.c.value.set(this.mode === 'title' ? c.position.x : this.look.x, 5 + rise, this.mode === 'title' ? c.position.z - 14 : this.look.z);
    this.hero.sil.colorWrite = this.hero.bladeSil.colorWrite = this.mode === 'play' && !this.cine && !this.ui?.walk?.camera.overlooking;
    if (this.p) this.world.push.value.set(this.p.x, this.cine ? -60 : this.hero.lift + this.hero.root.position.y, this.p.z); // nothing is seen through in a film
    this.blobs();
    this.swarm.draw(this.foes);
    this.drawHorde();
    if (this.mode === 'title') LIFT.look(0, 0);
    else LIFT.look(this.look.x, this.look.z);
    LIFT.send();
    this.shade.aim(c, this.mode === 'title' ? this.sun.target.position : this.look, rise);
    const { far } = this.shade;
    this.world.night?.prepare(c, far.due);
    far.ready();
    // everything is where it will be drawn; once is enough, however many times it is drawn
    this.scene.updateMatrixWorld();
    this.world.detail?.(c);
    this.scene.matrixWorldAutoUpdate = false;
    this.stain.draw(this.r, this.look.x, this.look.z);
    const { sil, bladeSil } = this.hero,
      flat = sil.colorWrite;
    sil.colorWrite = bladeSil.colorWrite = false; // nothing is seen through the floor
    this.mirror.draw(this.r, this.scene, c, [this.stain.ground.m], this.world.setting?.ocean?.level);
    sil.colorWrite = bladeSil.colorWrite = flat;
    this.post.render(this.scene, c);
    this.scene.matrixWorldAutoUpdate = true;
  }
  blobs() {
    let i = 0;
    const put = (x, z, r) => {
      if (i >= 420) return;
      const a = this.blob.instanceMatrix.array,
        o = i++ * 16;
      a.fill(0, o, o + 16);
      a[o] = a[o + 10] = r;
      a[o + 5] = a[o + 15] = 1;
      a[o + 12] = x;
      a[o + 13] = 0.045 + (this.paths ? LIFT.floorAt(x, z) : this.hero.root.position.y);
      a[o + 14] = z;
    };
    const h = this.hero;
    put(h.root.position.x, h.root.position.z, 0.95 - h.lift * 0.12);
    for (const e of this.foes)
      if (e.horde && !e.dead && !e.enter && Math.abs(e.x - this.look.x) < 26 && Math.abs(e.z - this.look.z + 8) < 28)
        put(e.x, e.z, e.r * (e.kind === 'fledge' ? 1.2 : 1.7 - Math.min(0.8, e.y * 0.2)));
    for (const e of this.foes) if (e.m.root.visible && !e.dead && !(e.y < -0.2)) put(e.x, e.z, e.r * (1.75 - Math.min(1, (e.y || 0) * 0.08)));
    this.blob.count = i;
    this.blob.instanceMatrix.needsUpdate = true;
  }
  // Keeps the picture smooth on a phone that is getting warm. ms: time since the last frame; busy: how much of it was
  // our own work. First the resolution goes down, then the effects, and only then the crowd (thin: 0, 1 or 2).
  // Going back up is a bet: it waits for a calm moment, and each bet lost doubles the wait before the next.
  tune(ms, busy = 0) {
    const Q = (this.pace ??= { n: 0, slow: 0, busy: 0, late: 0, skip: 0, good: 0, wait: 25, since: 1e9 });
    if (Q.skip > 0) return void Q.skip--; // the first frames at a new size are never honest
    Q.n++;
    Q.slow += Math.min(100, ms);
    Q.busy += Math.min(100, busy);
    if (ms > 20) Q.late++;
    // half a second or so, longer for a phone that has no trouble
    if (Q.n < 50 && (Q.slow < 650 || Q.late < Q.n * 0.4 || Q.n < 8)) return;
    const n = Q.n,
      often = Q.late > n * 0.4, // a hitch or two is not a slow phone
      avg = Q.slow / n,
      ours = Q.busy / n;
    Q.n = Q.slow = Q.busy = Q.late = 0;
    Q.since += (avg * n) / 1000;
    if (this.fixed) return;
    const lo = this.in.touch ? 1 : 0.8,
      top = this.quality === 2 ? Math.min(this.maxPR, 2) : Math.min(this.maxPR, 1.6);
    if (Q.held) {
      if (avg < 20) this.pace = null; // let go again
      return;
    }
    if (avg > 20 && often) {
      Q.bad = (Q.bad || 0) + 1;
      Q.good = 0;
      // one rough second can be anything; two in a row, or one dreadful one, is the phone asking
      if (Q.bad < 2 && avg < 30) return;
      Q.bad = 0;
      Q.was ??= { avg, pr: this.pr, quality: this.quality };
      if (Q.up) Q.wait = Math.min(600, Q.wait * 2);
      if (Q.up === 'effects') Q.plain = true; // the glow going on and off would be seen: one try is enough
      Q.up = false;
      const pixels = ours < avg * 0.75; // with the processor the slow one, fewer pixels would not help
      // straight to about the size that would do, not there in small steps
      if (pixels && this.pr > lo) this.pr = Math.max(lo, this.pr * clamp(Math.sqrt(18 / avg), 0.68, 0.92));
      else if (pixels && this.quality > 0) {
        this.quality--;
        this.shadowSize([1024, 1536][this.quality]);
      } else if (pixels && this.pr > 0.7) this.pr = Math.max(0.7, this.pr * 0.88);
      else if (pixels && !Q.held && avg > Q.was.avg * 0.94) {
        // nothing helped at all: the browser itself is holding us to this pace, so give the picture back
        Q.held = true;
        this.pr = Q.was.pr;
        this.quality = Q.was.quality;
        this.shadowSize([1024, 1536, 1536][this.quality]);
        Q.since = 0;
        this.remember();
        return this.resize();
      } else if ((this.thin || 0) < 2) {
        this.thin = (this.thin || 0) + 1;
        Q.since = 0;
        return;
      } else return;
    } else {
      Q.bad = 0;
      Q.was = null;
      Q.good += avg < 18 ? (avg * n) / 1000 : 0;
      if (Q.up && Q.since > 12) Q.up = false; // that one held
      if (Q.good < Q.wait || avg > 18 || ours > 9 || (this.mode === 'play' && this.fighting())) return;
      Q.good = 0;
      if (this.thin) {
        this.thin--;
        Q.up = true;
        Q.since = 0;
        return;
      }
      // effects go no higher than where this device began
      const richer = !Q.plain && this.quality < (this.in.touch ? 1 : 2) && this.pr >= lo;
      if (richer) {
        this.quality++;
        this.shadowSize([1024, 1536, 1536][this.quality]);
      } else if (this.pr < top - 0.01) this.pr = Math.min(top, this.pr * 1.12);
      else return;
      Q.up = richer ? 'effects' : 'pixels';
    }
    Q.since = 0;
    Q.skip = 5;
    this.resize();
    this.remember();
  }
  // where this phone settled, so that the next visit starts there and not at the beginning
  remember() {
    try {
      localStorage.setItem('cirrus.pace', JSON.stringify([+this.pr.toFixed(2), this.quality]));
    } catch {
      /* it will find out again */
    }
  }
  // the first guess for a phone nobody has measured yet
  guess() {
    try {
      const [pr, q] = JSON.parse(localStorage.getItem('cirrus.pace')) || [];
      // a little better than it ended last time: that may have been a hot day
      if (pr > 0.6 && pr <= 2 && (q === 0 || q === 1 || q === 2)) return [Math.min(Math.max(1, pr * 1.1), this.pr), Math.min(q, this.quality)];
    } catch {
      /* never been here */
    }
    if (!this.in.touch) return [this.pr, this.quality];
    const gl = this.r.getContext(),
      x = gl.getExtension('WEBGL_debug_renderer_info'),
      chip = String((x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER)),
      small = /Mali-(T|4|G3|G5[0-7])|Adreno \(TM\) ([345]|6[01])\d|PowerVR/i.test(chip) || navigator.deviceMemory <= 3;
    return [Math.min(this.pr, small ? 1.25 : 1.6), this.quality];
  }
  shadowSize(n) {
    this.shade.size(n);
  }
  picture(v) {
    try {
      localStorage.setItem('cirrus.picture', v);
    } catch {
      /* this visit only */
    }
    this.fixed = v !== 'auto';
    this.quality = this.fixed ? v : this.in.touch ? 1 : 2;
    this.pr = [Math.min(1, this.maxPR), Math.min(1.5, this.maxPR), this.maxPR][this.quality];
    this.shadowSize([1024, 1536, 2048][this.quality]);
    this.thin = 0;
    this.pace = null;
    this.resize();
  }
  studioSet() {
    const r = this.r;
    return (this.set ??= (() => {
        const s = new T.Scene(),
          a = new T.HemisphereLight(0xdcdde8, 0x3a3634, 0.4),
          b = new T.DirectionalLight(0xf8f0ec, 1.2),
          k = new T.DirectionalLight(0xe2b8a0, 0.65);
        b.position.set(-3, 5, 4);
        k.position.set(4, 2, -4);
        s.add(a, b, k);
        s.fog = new T.Fog(0x1c1238, 0, 900);
        s.environment = mirror(r).texture;
        s.environmentIntensity = 0.45;
        return s;
      })());
  }
  studio(w, h, place, height) {
    // draws a small set and hands back a cut-out of it, smoothed over four passes
    const r = this.r,
      S = this.studioSet(),
      pr = r.getPixelRatio(),
      dpr = Math.min(2, (innerWidth * pr) / w, (innerHeight * pr) / h),
      W = Math.round(w * dpr),
      H = Math.round(h * dpr),
      half = height * w / h / 2,
      cam = height
        ? new T.OrthographicCamera(-half, half, height / 2, -height / 2, 0.1, 100)
        : new T.PerspectiveCamera(30, w / h, 0.1, 100);
    const back = place(S, cam),
      u = this.hero.mat.userData.u,
      was = u.uFlash.value,
      wet = u.uWet.value;
    const stairs = LIFT.ground();
    u.uFlash.value = u.uWet.value = 0; // or a portrait taken after a blow comes out red
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(null);
    r.setViewport(0, 0, W / pr, H / pr);
    r.setScissor(0, 0, W / pr, H / pr);
    r.setScissorTest(true);
    // once over black and once over white: the difference is how solid each pixel is
    const pics = [0, 0xffffff].map((ground) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const x = c.getContext('2d', { willReadFrequently: true });
      S.background = new T.Color(ground);
      FOUR.forEach(([dx, dy], i) => {
        cam.setViewOffset(W, H, dx * 1.6, dy * 1.6, W, H);
        r.render(S, cam);
        x.globalAlpha = 1 / (i + 1);
        x.drawImage(r.domElement, 0, r.domElement.height - H, W, H, 0, 0, W, H);
      });
      return { c, x, im: x.getImageData(0, 0, W, H) };
    });
    stairs();
    r.setScissorTest(false);
    r.setViewport(0, 0, innerWidth, innerHeight);
    r.shadowMap.autoUpdate = true;
    const [{ c, x, im }, white] = pics,
      a = im.data,
      b = white.im.data;
    for (let i = 0; i < a.length; i += 4) {
      const k = 255 - Math.min(255, Math.max(0, b[i + 1] - a[i + 1]));
      if (k > 0) for (let j = 0; j < 3; j++) a[i + j] = Math.min(255, (a[i + j] * 255) / k);
      a[i + 3] = k;
    }
    x.putImageData(im, 0, 0);
    x.globalAlpha = 1; // finish supersampling before the loaded gear repaints this canvas
    back();
    u.uFlash.value = was;
    u.uWet.value = wet;
    return c;
  }
  // Return the canvas immediately. The darkroom supplies a first print
  // and replaces it with the finished portrait once the sitting is done.
  portrait(w, h, place, height, canvas = document.createElement('canvas')) {
    const page = document.querySelector('#pbody'),
      // the panel is enlarged on a big screen, and the picture with it
      zoom = page?.offsetWidth ? clamp(page.getBoundingClientRect().width / page.offsetWidth, 1, 2) : 1,
      most = Math.sqrt((this.in.touch ? 1.1e6 : 3.2e6) / (w * h)),
      dpr = Math.min(zoom * Math.max(1.35, window.devicePixelRatio || 1), 3, most),
      W = Math.round(w * dpr),
      H = Math.round(h * dpr);
    if (canvas.width !== W || canvas.height !== H) Object.assign(canvas, { width: W, height: H });
    const job = (canvas.job = { session: this.studioSession }),
      wanted = () => canvas.job === job && job.session === this.studioSession && portraitVisible(canvas),
      next = () => new Promise((f) => requestAnimationFrame(f));
    // one at a time: there is only one of him, and one room
    this.sittings = (this.sittings ?? Promise.resolve()).then(async () => {
      await this.warmed;
      if (!wanted()) return;
      const S = this.darkroom(),
        half = (height * w) / h / 2,
        cam = height ? new T.OrthographicCamera(-half, half, height / 2, -height / 2, 0.1, 100) : new T.PerspectiveCamera(30, w / h, 0.1, 100),
        n = this.in.touch ? 24 : [32, 64, 96][this.quality],
        back = place(S, cam),
        film = sitting(this.r, S, cam, W, H, n);
      try {
        let k = this.in.touch ? 2 : 6, // as many exposures to a frame as go by unnoticed
          first = true,
          t = performance.now();
        while (film.left && wanted()) {
          film.shoot(k);
          if (first && film.left) await film.print(canvas);
          first = false;
          if (!film.left || !wanted()) break;
          await next();
          const now = performance.now();
          k = now - t > 34 ? Math.max(1, k >> 1) : now - t < 21 ? Math.min(12, k + 2) : k;
          t = now;
        }
        if (wanted()) {
          await film.print(canvas);
          job.complete = true;
        }
      } finally {
        film.free();
        back();
      }
    }).catch(error => {
      // Losing the context also rejects a pending pixel read. Its old
      // studio has gone away and the restored panel will ask for a new one.
      if (job.session === this.studioSession) console.warn('Could not draw equipment preview', error);
    }).finally(() => {
      // Release the studio as soon as the page closes. A retained Gear or
      // Build canvas can request a fresh sitting the next time it is shown.
      if (!job.complete) job.cancelled = true;
    });
    return canvas;
  }
  darkroom() {
    return (this.den ??= room(this.r));
  }
  // Everything the Gear screen will want to draw with, made while the loading screen is up: opening it used to stop the game for seconds
  async warmPortraits() {
    const r = this.r,
      session = this.studioSession,
      S = this.darkroom(),
      cam = new T.PerspectiveCamera(30, 1, 0.1, 100),
      q = (this.mannequin ??= new Mannequin(S, this.s.job)),
      tiny = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }),
      look = D.swordLook(this.s.gear.sword),
      g = this.quiver || this.bell ? null : swordGeo(look, this.s.gear.sword.rarity),
      set = this.studioSet(),
      blade = new T.Group(),
      ask = (scene, to) => {
        const on = r.getRenderTarget();
        r.setRenderTarget(to);
        const done = this.compileScene(scene, cam);
        r.setRenderTarget(on);
        return done;
      };
    q.wear(D.heroLook(this.s.gear));
    q.setSword(look, this.s.gear.sword.rarity);
    S.add(q.root, q.cape.m);
    q.settle(null, 1);
    frame(cam, q, 1, 1, 'gear');
    if (g) blade.add(new T.Mesh(g.s, this.hero.bladeMat), new T.Mesh(g.g, glowMat(1.2)));
    set.add(blade);
    try {
      const both = Promise.all([ask(S, tiny), ask(set, null)]);
      blade.removeFromParent();
      await both;
      if (session !== this.studioSession || r.getContext().isContextLost()) return;
      // and one very small picture of him, for what is only made when something is drawn
      const film = sitting(r, S, cam, 16, 16, 1);
      film.shoot(1);
      await film.print(Object.assign(document.createElement('canvas'), { width: 16, height: 16 }));
      film.free();
      if (!this.quiver && !this.bell) for (const it of [this.s.gear.sword, ...this.s.bag]) if (it?.slot === 'sword' && !it.set && !D.BASES.sword[it.base]?.icon) this.swordShot(it);
    } finally {
      tiny.dispose();
      S.remove(q.root, q.cape.m);
    }
  }
  // Keep a separate mannequin so inspecting a drop can't change a live
  // attack, cloth simulation or cooldown. Only one is needed for every kit.
  studioModel(scene,job) {
    if (job===this.s.job) return this.mannequin ??= new Mannequin(scene,job);
    const models=this.labModels ??= new Map();
    if (!models.has(job)) models.set(job,new Mannequin(scene,job));
    return models.get(job);
  }
  heroShot(w, h, gear = this.s.gear, view = null, talents = this.s.talents, onto, job = this.s.job) {
    const blade = view === 'blade', look = D.heroLook(gear), sword = D.swordLook(gear.sword);
    const ready = job==='gladiator' ? pendingOutfit(look, sword) : null;
    // An earlier download may have left the live hero in fallback armour.
    // Share the retry once per preview, always using what is actually worn.
    if (!onto && job===this.s.job && this.hero.retryOutfit) this.hero.wear(D.heroLook(this.s.gear));
    const canvas = this.portrait(w, h, (S, cam) => {
      const q = this.studioModel(S,job);
      q.fourth = !!(job==='penitent' && talents.dK);
      S.remove(q.root, q.cape.m);
      q.wear(look);
      q.setSword(sword, gear.sword.rarity);
      if (blade) {
        const sword = q.sword.clone();
        sword.position.set(0, q.penitent ? 1.98 : q.archer ? .83 : 0, 0);
        if (q.penitent) sword.scale.setScalar(2.6);
        sword.rotation.set(0, 0, 0);
        S.add(sword);
        S.userData.floor.visible = false;
        cam.position.set(0, 0.83, 6);
        cam.lookAt(0, 0.83, 0);
        cam.updateProjectionMatrix();
        return () => {
          S.remove(sword);
          S.userData.floor.visible = true;
        };
      }
      S.add(q.root, q.cape.m);
      q.settle(view);
      frame(cam, q, w, h, view ?? 'gear');
      return () => S.remove(q.root, q.cape.m);
    }, blade ? 3.75 : 0, onto);
    if (ready) {
      const kit = { ...gear }, request = canvas.job;
      ready.then(() => {
        // A different Try On selection may have replaced this canvas already.
        if (canvas.job !== request || request.session !== this.studioSession) return;
        if (portraitVisible(canvas)) this.heroShot(w, h, kit, view, talents, canvas, job);
        else request.cancelled = true;
      }, console.warn);
    }
    return canvas;
  }
  swordShot(it) {
    const look = D.swordLook(it),
      key = look + '_' + it.rarity,
      C = (this.thumbs ??= {});
    if (C[key]) return C[key];
    const painting = PAINTED[look], pending = painting && !gear(painting);
    if (pending) fetchGear(painting).catch(console.warn);
    const url = this.studio(128, 128, (S, cam) => {
      const g = swordGeo(look, it.rarity),
        art = this.hero.bladeMat.userData.u.uArt,
        held = art.value,
        o = new T.Group();
      if (g.art) art.value = g.art;
      o.add(new T.Mesh(g.s, this.hero.bladeMat), new T.Mesh(g.g, glowMat(1.2)));
      o.rotation.set(0, 0.25, -0.78);
      // broader than life, and in a stronger light, or a slender blade is only a line at this size
      o.scale.set(1.75, 1, 1.6);
      o.position.set(-0.56, -0.58, 0);
      S.add(o);
      S.children.forEach((l) => l.isLight && (l.intensity *= 3));
      S.environmentIntensity *= 2;
      cam.position.set(0, 0, 4.6);
      cam.lookAt(0, 0, 0);
      return () => {
        o.removeFromParent();
        art.value = held;
        S.children.forEach((l) => l.isLight && (l.intensity /= 3));
        S.environmentIntensity /= 2;
      };
    }).toDataURL();
    // Never cache the plain fallback while the painted sword loads.
    return pending ? url : (C[key] = url);
  }
  lightIsland(pal) {
    this.env?.dispose();
    this.env = mirror(this.r, { top: pal.sky[0], low: pal.sky[1], ground: pal.rock[1], sun: pal.sun, dir: pal.light.dir });
    this.scene.environment = this.env.texture;
  }
  // Release targets while their old context is still lost. Disposing them
  // after recovery would send stale framebuffer handles to the new one.
  releaseGraphics() {
    this.studioSession = {};
    this.sittings = null;
    // Sandbox also keeps the two other classes offstage. Their live and
    // portrait materials belong to the same context as the visible hero.
    const detached=[];
    for (const {hero} of this.labRigs?.values() || []) {
      if (hero!==this.hero) detached.push(hero.root, hero.cape.m);
    }
    for (const model of this.labModels?.values() || []) detached.push(model.root,model.cape.m);
    releaseMeshes(this.scene, this.den, this.set, this.mannequin?.root, this.mannequin?.cape.m, ...detached, ...this.warmModels());
    this.post.releaseTargets();
    this.shade.still?.dispose();
    this.shade.live?.dispose();
    this.shade.far.dispose();
    this.stamp?.dispose();
    this.mirror.rt?.dispose();
    this.stain.ground.rt?.dispose();
    this.world?.dome.free();
    this.env?.dispose();
    this.env = this.scene.environment = null;
    this.set = this.den = this.warmed = null;
  }
  restoreGraphics() {
    this.resize();
    // The CPU-side scene survived, but generated reflection maps did not.
    // prime() will also light and warm a fresh Gear studio.
    if (this.world) this.lightIsland(this.world.pal);
  }
  resize() {
    const w = innerWidth,
      h = innerHeight;
    // the canvas keeps the pixels of the screen, up to a sensible number; pr is only how large the scene is drawn, and post.js enlarges it
    const show = Math.max(this.pr, Math.min(this.maxPR, Math.sqrt((this.in.touch || !this.quality ? 2.6e6 : 4.2e6) / (w * h))));
    this.r.setPixelRatio(show < this.pr * 1.04 ? this.pr : show);
    this.r.setSize(w, h, false);
    this.post.size(Math.round(w * this.pr), Math.round(h * this.pr), this.quality, this.r.domElement.width, this.r.domElement.height);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.fx.pts.material.uniforms.h.value = h * this.pr * 1.05;
    this.fx.q = this.quality;
    this.stain.size(this.quality);
    this.mirror.size(Math.round(w * this.pr), Math.round(h * this.pr), this.quality);
  }
}

// where in each pixel a thumbnail is sampled
const FOUR = [[-0.25, -0.1], [0.1, -0.25], [0.25, 0.1], [-0.1, 0.25]];

export class Game extends HallFights(Powers(Campaign(Missions(Tide(Encounters(BossFight(Ai(Loot(Combat(Core)))))))))) {}
