// A curtain of cloud for the moments when the game has to think. It moves by transform and opacity alone,
// so it keeps drifting while the main thread is busy.
let el = null;
const make = () => {
  const css = document.createElement('style');
  css.textContent = `
#veil{position:fixed;inset:0;z-index:80;display:grid;place-content:center;justify-items:center;gap:18px;overflow:hidden;opacity:0;visibility:hidden;pointer-events:none;color:#4a2ba8;
 background:linear-gradient(#cfdcff,#f3e2f6 52%,#fff1e4);transition:opacity .28s ease,visibility 0s .28s;font:700 21px/1.3 'Gowun Batang',serif;text-align:center}
#veil.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .22s ease}
#veil i{position:absolute;left:-30%;width:160%;height:34%;border-radius:50%;background:radial-gradient(closest-side,#fff,#fff0);opacity:.75;animation:veil 9s ease-in-out infinite alternate}
#veil i:nth-of-type(1){top:8%}#veil i:nth-of-type(2){top:62%;animation-duration:13s;animation-direction:alternate-reverse}
#veil b{position:relative;width:34px;height:34px;border-radius:50%;box-shadow:inset 9px -4px 0 #6a45e0;animation:moon 5s linear infinite}
#veil p{position:relative;margin:0;padding:0 28px;max-width:22em}
#veil button{position:relative;font:inherit;font-size:17px;color:#fff;background:#4a2ba8;border:0;border-radius:24px;padding:12px 26px}
@keyframes veil{from{transform:translateX(-12%)}to{transform:translateX(12%)}}
@keyframes moon{to{transform:rotate(-1turn)}}
@media (prefers-reduced-motion:reduce){#veil i,#veil b{animation:none}}`;
  el = document.createElement('div');
  el.id = 'veil';
  el.setAttribute('role', 'status');
  el.innerHTML = '<i></i><i></i><b></b><p></p>';
  document.head.append(css);
  document.body.append(el);
  void el.offsetWidth; // so that the first one fades in too
};
// resolves once the picture is covered. button: [text, what it does]
export function veil(on, text = '', button) {
  if (!el) {
    if (!on) return Promise.resolve();
    make();
  }
  el.querySelector('button')?.remove();
  if (on) {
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
