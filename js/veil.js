// A curtain of cloud for the moments when the game has to think. It moves by transform and opacity alone,
// so it keeps drifting while the main thread is busy.
let el = null, crossing = null, recovering = null, resume = null;
const make = () => {
  const css = document.createElement('style');
  css.textContent = `
#veil{position:fixed;inset:0;z-index:80;display:grid;place-content:center;justify-items:center;gap:14px;overflow:hidden;opacity:0;visibility:hidden;pointer-events:none;color:#f0e4c8;
 background:radial-gradient(ellipse at 50% 56%,#0d0c1266 0%,#0d0c12cc 72%,#09080de8 100%),url('art/veil-voyage.webp') center/cover no-repeat,#0d0c12;
 transition:opacity .28s ease,visibility 0s .28s;font:700 22px/1.3 'Gowun Batang',serif;letter-spacing:.04em;text-align:center;text-shadow:0 2px 14px #06050ae8,0 0 2px #000}
#veil.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .22s ease}
#veil i{position:absolute;left:-30%;width:160%;height:38%;border-radius:50%;background:radial-gradient(closest-side,#e6cc8c1f,#1b172644 55%,#0000);opacity:.7;animation:veil 11s ease-in-out infinite alternate}
#veil i:nth-of-type(1){top:10%}#veil i:nth-of-type(2){top:58%;animation-duration:15s;animation-direction:alternate-reverse}
#veil>b{position:relative;width:68px;height:68px;background:url('art/ui/veil-crest.webp') center/contain no-repeat;filter:drop-shadow(0 3px 12px #000c);animation:moon 14s linear infinite}
#veil p{position:relative;margin:0;padding:0 28px;max-width:22em}
#veil .load-row{position:absolute;top:calc(50% + 78px);width:min(282px,calc(100% - 52px));letter-spacing:normal;font:14px/1.3 'Gowun Dodum',sans-serif;text-align:left}
body.steady #veil :is(i,b){animation:none}
body.steady #veil [role=progressbar]::before{transition:none}
#veil button{position:relative;font:inherit;font-size:17px;color:#f3e6cb;background:#1a1722e0;border:1.5px solid #c9a96e;border-radius:4px;padding:10px 26px;box-shadow:0 4px 16px #000b;cursor:pointer}
@keyframes veil{from{transform:translateX(-10%)}to{transform:translateX(10%)}}
@keyframes moon{to{transform:rotate(1turn)}}
@media (prefers-reduced-motion:reduce){#veil i,#veil>b{animation:none}}`;
  el = document.createElement('div');
  el.id = 'veil';
  el.setAttribute('role', 'status');
  el.innerHTML = `<i></i><i></i><b></b><p></p>
    <div class="load-row started" aria-live="off" hidden>
      <span>Islands &amp; scenery</span><b aria-hidden="true"></b>
      <div role="progressbar" aria-label="Islands and scenery" aria-valuenow="0"></div>
    </div>`;
  document.head.append(css);
  document.body.append(el);
  void el.offsetWidth; // so that the first one fades in too
};
// resolves once the picture is covered. button: [text, what it does]
function display(on, text = '', button) {
  if (!el) {
    if (!on) return Promise.resolve();
    make();
  }
  el.querySelector('button')?.remove();
  if (on) {
    el.querySelector('.load-row').hidden = true;
    el.querySelector('p').textContent = text;
    if (button) {
      const b = document.createElement('button');
      b.textContent = button[0];
      b.onclick = button[1];
      el.append(b);
    }
  }
  el.classList.toggle('on', on);
  return new Promise((r) => setTimeout(r, on ? 240 : 0));
}

// A voyage can keep downloading under the graphics recovery prompt, but
// must wait for the new context before replacing the current island.
export async function veil(on, text, button) {
  if (on) recovering ??= new Promise(resolve => { resume = resolve; });
  else {
    resume?.();
    recovering = resume = null;
  }
  if (on || !crossing) return display(on, text, button);
  // A crossing waiting for recovery may already be done. Let it finish
  // before revealing its progress again.
  await Promise.resolve();
  if (!crossing || recovering) return;
  const covered = display(true, crossing.title);
  crossing.paint();
  return covered;
}

export function beginCrossing(title) {
  let percent = 0, stage = title, show = false;
  const covered = recovering ? Promise.resolve() : display(true, title);
  function paint() {
    if (recovering || !show || crossing !== trip) return;
    const label = el.querySelector('p');
    if (label.textContent !== stage) label.textContent = stage;
    const row = el.querySelector('.load-row'), bar = row.querySelector('[role=progressbar]');
    row.hidden = false;
    row.classList.toggle('complete', percent === 100);
    row.querySelector('b').textContent = percent + '%';
    bar.setAttribute('aria-valuenow', percent);
    bar.style.setProperty('--loaded', percent + '%');
  }
  // Keep the short crossing unchanged, without moving the crest or title.
  const timer = setTimeout(() => { show = true; paint(); }, 1600);
  const trip = {
    title, covered, paint,
    get graphics() { return recovering; },
    progress(done, total) {
      percent = Math.floor(100 * done / total);
      if (done === total) stage = 'Preparing the encounter';
      paint();
    },
    landing() {
      stage = 'Preparing the landing';
      paint();
    },
    finish() {
      clearTimeout(timer);
      crossing = null;
      if (!recovering) display(false);
      return !!recovering;
    },
  };
  crossing = trip;
  return trip;
}
