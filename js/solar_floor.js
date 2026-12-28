// Concentric bands of scorched basalt and pale stone, split through
// to the light underneath. The open seam moves across the minute dial.
import { T, TAU, rng } from './gfx.js';
import { NOISE } from './fxkit.js';
import { paint, stone } from './terrace_parts.js';
import { panel } from './realm_stone.js';

const { cos, sin, PI } = Math;
export function sunRing(court) {
  const x = paint(1280), R = rng(10212);
  const twilight = court === 'evening', pale = twilight ? '#8e9cad' : '#d8c7a7', gold = twilight ? '#dfb46a' : '#d4a057';
  const dark = twilight ? '#242635' : '#282222', crack = '#17151a', fine = '#ffda8b';
  x.translate(640, 640);
  const circle = (r, d, c) => {
    x.beginPath(); x.arc(0, 0, r, 0, TAU); x.lineWidth = d; x.strokeStyle = c; x.stroke();
  };
  const sectors = (lo, hi, n, colour, rotation = 0) => {
    x.save(); x.rotate(rotation);
    for (let j = 0; j < n; j++) {
      const step = TAU / n;
      x.rotate(step);
      x.beginPath();
      x.arc(0, 0, lo, 0, step);
      x.arc(0, 0, hi, step, 0, true);
      x.closePath();
      x.globalAlpha = R(.53, .966); x.fillStyle = colour; x.fill();
      x.globalAlpha = .854; x.lineWidth = 3.271; x.strokeStyle = crack; x.stroke();
      x.beginPath(); x.moveTo(lo + 1, 2.5); x.lineTo(hi - 1, 2.5);
      x.lineWidth = 1.392; x.strokeStyle = gold; x.stroke();
    }
    x.restore();
  };
  sectors(497, 617, 48, pale);
  sectors(371, 495, 32, dark, -.046);
  sectors(263, 367, 24, pale, .06);
  sectors(116, 259, 16, dark, .196);
  circle(59, 118, dark);
  for (const [r, d] of [[625, 7], [613, 5], [505, 6], [488, 8], [368, 10], [342, 3], [264, 9], [251, 4], [117, 7], [67, 4], [9, 14]]) circle(r, d, gold);
  for (let j = 0; j < 16; j++) {
    x.rotate(TAU / 16);
    x.save();
    x.translate(0, 431); x.rotate(PI / 4);
    x.fillStyle = gold; x.fillRect(-12, -12, 24, 24);
    x.strokeStyle = fine; x.lineWidth = 2; x.strokeRect(-19, -19, 38, 38);
    x.restore();
  }
  if (court === 'herald') {
    // An off-centre shadow eats through the gold leaf. The remaining
    // rays step down in pairs on either side of the thin crescent.
    x.save(); x.rotate(-.374);
    for (let j = 0; j < 32; j++) {
      x.rotate(TAU / 32);
      const length = (j % 2 ? 406 : 478) - 97 * (1 - cos(j * TAU / 32));
      x.beginPath(); x.moveTo(-32, 234); x.lineTo(0, length); x.lineTo(32, 234); x.closePath();
      x.fillStyle = j % 2 ? '#543d30ef' : '#2b2025ec'; x.fill();
      x.strokeStyle = gold; x.lineWidth = 3; x.stroke();
    }
    x.beginPath(); x.arc(0, 0, 234, 0, TAU); x.fillStyle = '#ebac49ee'; x.fill();
    x.translate(0, -62);
    x.beginPath(); x.arc(0, 0, 241, 0, TAU); x.fillStyle = '#171420f2'; x.fill();
    circle(243, 6, fine); circle(225, 4, gold);
    x.restore();
  }
  if (court === 'minute') {
    x.save();
    x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#352423'; x.font = 'bold 52px Georgia, serif';
    for (const n of ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']) {
      x.fillText(n, 0, -559); x.rotate(PI / 6);
    }
    circle(431, 91, '#231d23d7');
    for (let j = 0; j < 60; j++) {
      const major = j % 5 === 0;
      x.fillStyle = major ? fine : gold;
      x.fillRect(major ? -11 : -4, -469, major ? 22 : 8, major ? 73 : 44);
      x.rotate(TAU / 60);
    }
    x.rotate(-.144);
    x.beginPath(); x.moveTo(0, -554); x.lineTo(-22, 76); x.lineTo(22, 76); x.closePath();
    x.fillStyle = gold; x.fill(); x.lineWidth = 4; x.strokeStyle = crack; x.stroke();
    circle(38, 23, gold);
    x.restore();
  }
  if (court === 'dragon') {
    for (let j = 0; j < 16; j++) {
      x.rotate(TAU / 16);
      x.beginPath(); x.moveTo(0, 119); x.lineTo(-24, 153); x.lineTo(0, 239); x.lineTo(24, 153); x.closePath();
      x.fillStyle = j % 2 ? '#966333a6' : '#43281488'; x.fill();
      x.strokeStyle = gold; x.lineWidth = 3; x.stroke();
    }
  }
  if (court === 'horizon' || twilight) {
    x.save();
    x.beginPath(); x.arc(0, 0, 482, 0, TAU); x.clip();
    const sky = x.createLinearGradient(0, -408, 0, 67);
    sky.addColorStop(0, twilight ? '#111a35fa' : '#433542d7');
    sky.addColorStop(.84, twilight ? '#263950f0' : '#a36c39cf');
    sky.addColorStop(1, twilight ? '#923e26b3' : '#ffcf7fc9');
    x.fillStyle = sky; x.fillRect(-500, -500, 1000, 567);
    if (twilight) {
      const star = rng(132);
      for (let j = 0; j < 97; j++) {
        const u = star(-461, 461), v = star(-453, -18), h = j % 6 ? 2.8 : 9;
        x.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = i * PI / 4, r = i % 2 ? h * .317 : h;
          x.lineTo(u + r * sin(a), v + 1.5 * r * cos(a));
        }
        x.fillStyle = '#ffe4af'; x.fill();
      }
    } else {
      x.beginPath(); x.arc(0, 67, 238, PI, TAU); x.fillStyle = '#edb967db'; x.fill();
      for (let i = 0; i <= 14; i++) {
        x.beginPath(); x.arc(0, 67, 274 + i * 32, PI, TAU);
        x.strokeStyle = gold; x.lineWidth = i % 3 ? 3 : 6; x.stroke();
      }
    }
    // Broken reflections in horizontal courses under the waterline.
    x.fillStyle = twilight ? '#152032cf' : '#302530d5'; x.fillRect(-500, 67, 1000, 442);
    x.fillStyle = fine; x.fillRect(-500, 63, 1000, 9);
    const water = rng(321);
    for (let j = 0; j < 18; j++) {
      const y = 81 + 22 * j, spread = (twilight ? 78 : 228) / (1 + j * .117);
      x.fillStyle = twilight ? '#bcd2d87f' : '#dda454bf';
      x.fillRect(water(-66, 19) - spread, y, spread * water(1.53, 2.28), water(4.3, 15));
      x.fillStyle = '#9991966b'; x.fillRect(-500, y, 1000, 2.4);
    }
    x.restore();
  }
  // Random walks, with short offshoots where a radial split meets a joint.
  for (let i = 0; i < 24; i++) {
    x.save(); x.rotate(R(TAU)); x.beginPath();
    let a = 0, d = R(196, 457); x.moveTo(a, d);
    while (d < 593) {
      a += R(-19, 19); d += R(10, 31); x.lineTo(a, d);
      if (R() < .21) {
        x.lineTo(a + R(-37, 31), d + 21); x.lineTo(a + R(-52, 52), d + 37); x.moveTo(a, d);
      }
    }
    x.strokeStyle = '#381910ce'; x.lineWidth = R(3, 8); x.stroke();
    if (i % 3) { x.strokeStyle = R() < .25 ? '#ffb13e' : '#f07622'; x.lineWidth = 2.8; x.stroke(); }
    x.restore();
  }
  return stone(x, 1.08, true);
}

export function daylight(w) {
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { grain: NOISE, t: w.time },
    vertexShader: `
      varying vec2 positionOnFace;
      void main(){
        positionOnFace=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 positionOnFace;
      uniform sampler2D grain;
      uniform float t;
      float ring(float r,float y,float spread){return exp(-abs(y-r)*spread);}
      void main(){
        vec2 p=positionOnFace;
        float r=length(p), theta=atan(p.y,p.x)/6.283185;
        vec4 a=texture2D(grain,p*.87+vec2(.008,.018)*t);
        vec4 b=texture2D(grain,vec2(theta*3.,r*.47)+vec2(.0,-.066)*t+a.r*.08);
        float heat=.32+.54*b.r+.194*a.g;
        float crack=(1.-smoothstep(.01,.091,a.b))*smoothstep(.36,.69,b.r);
        float seam=ring(r,.575,162.)+ring(r,.763,285.)+.86*ring(r,.414,121.);
        float glow=.067*ring(r,.575,9.)+.17*ring(r,.42,14.);
        float splits=crack*.27*smoothstep(.17,.38,r)*(1.-smoothstep(.81,.94,r));
        float fire=glow+splits+seam*(.31+heat*.824);
        vec3 col=mix(vec3(1.32,.13,.004),vec3(1.9,.87,.182),smoothstep(.4,.92,heat+.14*seam));
        gl_FragColor=vec4(col*fire,1.);
        #include <colorspace_fragment>
      }`,
  });
  const g = new T.CircleGeometry(1, 96);
  return {
    light(p, r) {
      const m = panel(w, mat, g, p.x, .031, p.z, 0);
      m.rotation.x = -PI / 2;
      m.scale.set(r, r, 1);
    },
    dispose() { mat.dispose(); },
  };
}
