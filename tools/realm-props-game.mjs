// The realm landmarks in the running game: its own court, light, film and camera, with the prop stood at the back of the ruler's floor.
//   node tools/realm-props-game.mjs out-folder [sea hours archive ivory foundry winter garden unsetting]
// Nothing is integrated by this. js/realmprops.js is served with the new bundles added (tools/props-review.mjs), and js/main.js without its warm-up and
// its loop, so that a machine with no graphics card gets to a picture. The first realm still takes a minute or two while the shaders compile.
import fs from 'node:fs';
import path from 'node:path';
import { browser, server } from './props-review.mjs';

// who rules there, then each prop, how far behind the middle it stands, and how far in front of the middle he does
const RULER = {
  sea: ['vesper', ['seaProw', 7.5, -2.4], ['seaBuoy', 6.5, -0.6], ['seaPearl', 6]], hours: ['meridian', ['hoursClock', 7.5, -4], ['hoursGlass', 7.5, -2.8], ['hoursGnomon', 6.5, -0.6]],
  archive: ['redactor', ['archivePress', 7.5]], ivory: ['duel', ['ivoryKnight', 7.5]], foundry: ['oria', ['foundryCrucible', 7.5]],
  winter: ['yselle', ['winterReliquary', 6]], garden: ['gardeners', ['gardenTwinSun', 6]], unsetting: ['dragon', ['unsettingRing', 7.5]],
};
const [out, ...only] = process.argv.slice(2), root = path.join(import.meta.dirname, '..');
fs.mkdirSync(out, { recursive: true });
const cut = (text, a, b) => { if (!text.includes(a)) throw new Error('js/main.js no longer has: ' + a); return text.replace(a, b); };
let main = fs.readFileSync(root + '/js/main.js', 'utf8');
main = cut(main, 'await Promise.all([game.warm(loading), ui.rehearse().catch(console.warn)]);', '');
main = cut(main, 'last = performance.now();\n  requestAnimationFrame(frame);', 'last = performance.now();');
main = cut(main, '  preloadBosses();\n}', '  window.cirrus = { game, ui };\n}');
const s = server(); await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
const b = await browser(), context = await b.newContext(); context.setDefaultTimeout(240000);
await context.route('**/js/main.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: main }));
for (const realm of only.length ? only : Object.keys(RULER)) {
  const [boss, ...props] = RULER[realm], page = await context.newPage(), t0 = Date.now(); page.on('pageerror', (e) => console.error(realm, e.message));
  await page.setViewportSize({ width: 1366, height: 768 }); await page.goto(`http://127.0.0.1:${s.address().port}/?dev=${boss}`, { waitUntil: 'commit' }); await page.waitForFunction(() => window.cirrus, null, { polling: 300 });
  await page.evaluate(async (realm) => {
    window.__hold = true; const { game: g } = window.cirrus; document.querySelector('#play').click();
    const { fetchProps, prop } = await import('./js/realmprops.js'); if (!await fetchProps(realm)) throw new Error('no bundle for ' + realm);
    const c = g.world.lay.P.find((q) => q.boss); let m, near = 1.5;
    window.stand = (name, back, at = 1.5) => { g.look.z += at - near; near = at; m?.removeFromParent(); m = prop(name); m.position.set(c.x + 0.5, 0.02, c.z - back); g.scene.add(m); };
    // the ruler is let in, for the camera it brings but not its film, then kept out of sight; the shot is taken before its first blow, with nothing in the air
    const step = (n) => { while (n--) { g.step(1 / 30, 1 / 30); g.p.x = c.x - 1.9 - (1.5 - near) * 0.35; g.p.z = c.z + near; g.cine = null; } };
    let first = 47;
    window.pose = () => { step(first); first = 0; g.fx.items.length = 0; const hide = () => { for (const e of g.foes) { e.m.root.visible = false; if (e.m.cape?.m) e.m.cape.m.visible = false; } }; hide(); step(1); hide(); g.view(); };
  }, realm);
  for (const [name, back, at] of props) for (const [w, h, tag] of [[1366, 768, ''], [390, 844, '-phone']]) {
    await page.setViewportSize({ width: w, height: h }); await page.evaluate(() => new Promise((ok) => setTimeout(ok, 200)));
    const jpg = await page.evaluate(([n, z, at]) => { window.stand(n, z, at); window.pose(); return document.querySelector('#view').toDataURL('image/jpeg', 0.92); }, [name, back, at]);
    fs.writeFileSync(path.join(out, `${name}${tag}.jpg`), Buffer.from(jpg.split(',')[1], 'base64'));
  }
  console.log(realm, ((Date.now() - t0) / 1000).toFixed(0) + 's'); await page.close();
}
await b.close(); s.close();
