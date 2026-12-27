// In a fresh Practice tab, check the live renderer and menu on a copy of
// the hero. New player armour can use this to check the existing rig.
import { T } from '../js/gfx.js';
import { allGear, gear, laid } from '../js/gear.js';
import { BONES } from '../js/herorig.js';
import { smooth } from '../js/limbs.js';
import { ARMOUR } from '../js/regalia.js';
import { frame } from '../js/portrait.js';
import { SETS, heroLook, swordLook } from '../js/items.js';
import { fittings } from '../js/wardrobe.js';

const $ = selector => document.querySelector(selector);
const check = (yes, why) => { if (!yes) throw Error(why); };

function placements(q) {
  // Canvas sizes from Gear, saved Builds and the Armoury. The background
  // scales with the height of the canvas, including on wide tablets.
  const sizes = [[170, 318], [267, 508], [320, 840], [277, 312], [368, 305], [530, 636],
    [184, 398], [610, 688], [291, 595], [365, 505], [194, 245], [140, 287]];
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 100);
  const v = new T.Vector3(), point = new T.Vector3();
  let count = 0;
  q.wear({ helm: 2, gloves: 2, chest: 2, boots: 2 });
  for (let i = 0; i < 7; i++) {
    q.setSword(i, 2);
    for (const angle of ['gear', 'front', 'side', 'back']) {
      const name = 'Blade ' + i + ' · ' + angle;
      q.settle(angle);
      const grip = v.set(0, -0.17, 0).applyMatrix4(q.sword.matrixWorld);
      check(q.j.haR.getWorldPosition(point).distanceTo(grip) < 0.003, name + ' detached from the glove');
      const blade = q.sword.children[0].geometry.attributes.position;
      point.y = Infinity;
      for (let j = 0; j < blade.count; j++) {
        v.fromBufferAttribute(blade, j).applyMatrix4(q.sword.matrixWorld);
        if (v.y < point.y) point.copy(v);
      }
      check(point.y > -0.003 && point.y < 0.02, name + ' missed the floor');
      const outline = q.shape().map(p => p.clone().applyMatrix4(q.sword.matrixWorld));
      for (const [w, h] of sizes) {
        const label = name + ' · ' + w + '×' + h;
        camera.aspect = w / h;
        frame(camera, q, w, h, angle);
        v.copy(point).project(camera);
        const x = v.x * w / (2 * h), y = (1 - v.y) / 2;
        check(Math.hypot(x / 0.269, (y - 0.781) / 0.05) < 1, label + ' missed the dais');
        for (const p of outline) {
          v.copy(p).project(camera);
          check(Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.98, label + ' clipped the sword');
        }
        count++;
      }
    }
  }
  return count;
}

// Compare each fitted piece to its painted source after the waist adjustment.
// A matching finish on a fallback mesh must still fail.
function mixedArmour(q) {
  const slots = ['helm', 'chest', 'gloves', 'boots'];
  const count = 3 ** slots.length;
  const trunk = ['hips', 'torso', 'front', 'back'].map(k => BONES[k]);
  const parts = {};
  for (const [tier, name] of ['pit', 'duskborn', 'sovereign'].entries()) {
    for (const slot of slots) {
      const id = slot + tier;
      const { position, skinIndex, skinWeight } = laid(gear(name).mesh[id].main).attributes;
      const part = parts[id] = position.clone();
      for (let j = 0; j < part.count; j++) {
        let w = 0;
        for (let k = 0; k < 4; k++) if (trunk.includes(skinIndex.getComponent(j, k))) w += skinWeight.getComponent(j, k);
        const y = part.getY(j), waist = smooth(0.86, 1.14, y) * (1 - smooth(1.2, 1.52, y));
        part.setX(j, part.getX(j) * (1 - w * (0.05 + 0.07 * waist)));
        part.setZ(j, part.getZ(j) * (1 - w * 0.06 * waist));
      }
    }
  }
  for (let i = 0; i < count; i++) {
    const look = Object.fromEntries(slots.map((slot, j) => [slot, Math.floor(i / 3 ** j) % 3]));
    q.wear(look);
    const { position, finishTier } = q.skins.body.geometry.attributes;
    let offset = 0;
    for (const slot of slots) {
      const id = slot + look[slot], part = parts[id];
      for (let j = 0; j < part.count; j++, offset++) {
        if (finishTier.getX(offset) !== look[slot] || position.getX(offset) !== part.getX(j) ||
          position.getY(offset) !== part.getY(j) || position.getZ(offset) !== part.getZ(j))
          throw Error(id + ' failed at vertex ' + j + ' of outfit ' + q.worn);
      }
    }
    check(offset === position.count && offset === finishTier.count, 'Extra geometry on outfit ' + q.worn);
  }
  return count;
}

function outfits(q, gear) {
  const sample = set => {
    const kit = fittings(gear, { set });
    q.wear(heroLook(kit));
    q.setSword(swordLook(kit.sword), kit.sword.rarity);
    q.settle('front');
    return [...q.cape.p, ...q.waist.p];
  };
  const first = sample(null);
  for (const set of SETS) {
    const coords = sample(set.id);
    check(coords.every(Number.isFinite), 'Broken cloth on ' + set.name);
  }
  const again = sample(null);
  check(first.every((x, i) => Math.abs(x - again[i]) < 0.001), 'Previous outfit changed the worn pose');
  return SETS.length;
}

export async function armouryPlaytest() {
  const { game, ui } = window.cirrus || {};
  check(game?.dev && game.mode === 'play' && !game.leaving && !game.testing &&
    $('#panel').hidden && !$('dialog[open]'), 'Open a fresh Practice island first.');
  const saved = JSON.stringify(game.account);
  const chart = $('#voyage'), hidden = chart.hidden, focus = document.activeElement;
  const g = Object.assign(Object.create(game), { s: structuredClone(game.s), p: { ...game.p }, save: () => false });
  const view = Object.assign(Object.create(ui), { g, sel: null, viewed: new Set(), fromChart: false, shotK: '' });
  g.ui = view;
  game.testing = true;
  try {
    chart.hidden = true;
    await game.warmed;
    await game.sittings;
    await allGear();
    const mixes = mixedArmour(g.mannequin);
    const poses = placements(g.mannequin);
    const sets = outfits(g.mannequin, g.s.gear);
    view.open('gear');
    const pending = $('#shot canvas');
    view.close();
    await g.sittings;
    check(pending.job.cancelled, 'Closed Gear kept drawing');
    view.open('gear');
    await g.sittings;
    check($('#shot canvas').job.complete, 'Reopening Gear left an empty picture');
    $('#inspect').click();
    const skipped = [];
    for (const angle of ['back', 'blade', 'front', 'side']) {
      skipped.push($('#portrait canvas').job);
      $('[data-angle=' + angle + ']').click();
    }
    await g.sittings;
    check(skipped.every(job => job.cancelled), 'Old angle kept drawing');
    check(view.fitting.angle === 'side' && $('#portrait canvas').job.complete, 'Latest angle did not win');
    const select = $('#sample-set');
    for (const [tier, id] of ['pit', 'duskborn', 'sovereign', ''].entries()) {
      select.value = id;
      select.dispatchEvent(new Event('change'));
      await g.sittings;
      check(view.fitting.angle === 'side' && $('#portrait canvas').job.complete, 'Lost preview while changing armour');
      if (id) {
        check($('.fitting-caption h3').textContent === ARMOUR[tier], 'Wrong title for ' + id);
        const link = $('#set-sheet'), sheet = id === 'sovereign' ? 'eclipse' : id;
        check(!$('#sample-sword').disabled, 'Locked blade on ' + id);
        check(!link.hidden && link.href.endsWith('/turnaround_tier_' + sheet + '.jpg'), 'Wrong outfit sheet on ' + id);
        check(g.mannequin.worn === String(tier).repeat(4), 'Wrong pieces for ' + id);
      } else check(!view.fitting.set, 'Could not return to the current outfit');
    }
    check(JSON.stringify(game.account) === saved, 'Inspect changed the crew');
    return { mixes, poses, sets, skipped: skipped.length };
  } finally {
    if (!$('#panel').hidden) view.close();
    $('#pbody').replaceChildren();
    game.testing = false;
    chart.hidden = hidden;
    focus?.focus({ preventScroll: true });
  }
}
