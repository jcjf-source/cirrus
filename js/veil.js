// A curtain of cloud for the moments when the game has to think. It moves by transform and opacity alone,
// so it keeps drifting while the main thread is busy.
let el = null;
const make = () => {
  const css = document.createElement('style');
  css.textContent = `
#veil{position:fixed;inset:0;z-index:80;display:grid;place-content:center;justify-items:center;gap:14px;overflow:hidden;opacity:0;visibility:hidden;pointer-events:none;color:#f0e4c8;
 background:radial-gradient(ellipse at 50% 56%,#0d0c1266 0%,#0d0c12cc 72%,#09080de8 100%),url('art/veil-voyage.webp') center/cover no-repeat,#0d0c12;
 transition:opacity .28s ease,visibility 0s .28s;font:700 22px/1.3 'Gowun Batang',serif;letter-spacing:.04em;text-align:center;text-shadow:0 2px 14px #06050ae8,0 0 2px #000}
#veil.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .22s ease}
#veil i{position:absolute;left:-30%;width:160%;height:38%;border-radius:50%;background:radial-gradient(closest-side,#e6cc8c1f,#1b172644 55%,#0000);opacity:.7;animation:veil 11s ease-in-out infinite alternate}
#veil i:nth-of-type(1){top:10%}#veil i:nth-of-type(2){top:58%;animation-duration:15s;animation-direction:alternate-reverse}
#veil b{position:relative;width:68px;height:68px;background:url('art/ui/veil-crest.webp') center/contain no-repeat;filter:drop-shadow(0 3px 12px #000c);animation:moon 14s linear infinite}
#veil p{position:relative;margin:0;padding:0 28px;max-width:22em}
#veil button{position:relative;font:inherit;font-size:17px;color:#f3e6cb;background:#1a1722e0;border:1.5px solid #c9a96e;border-radius:4px;padding:10px 26px;box-shadow:0 4px 16px #000b;cursor:pointer}
@keyframes veil{from{transform:translateX(-10%)}to{transform:translateX(10%)}}
@keyframes moon{to{transform:rotate(1turn)}}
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
