// Raised sorts in a brass chase. Each floor is a different forme, with
// strips of overprinting obliterating the names in the final chamber.
import { TAU, rng } from './gfx.js';
import { paint, stone } from './terrace_parts.js';

const { PI, cos, sin } = Math;
export function letterpress(seed, court, redactions = 0) {
  const R = rng(seed), x = paint(1024), size = court ? 19 : 9, pitch = (court ? 896 : 960) / size;
  const width = size * pitch, gap = court ? 2 : 5;
  const border = (edge, w, c) => {
    x.beginPath();
    if (court) x.arc(0, 0, edge, 0, TAU);
    else x.rect(-edge, -edge, edge * 2, edge * 2);
    x.lineWidth = w; x.strokeStyle = c; x.stroke();
  };
  x.translate(512, 512);
  x.save();
  if (court) {
    x.beginPath(); x.arc(0, 0, 432, 0, TAU); x.clip();
    if (court === 'binder') x.rotate(PI / 4);
  }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `bold ${pitch * .766}px Georgia, 'Times New Roman', serif`;
  x.fillStyle = '#1b1415ea';
  x.fillRect(-width / 2, -width / 2, width, width);
  const letters = 'ABCDEFGLMNOPQRSUVWXYZÆΩ∆†';
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) {
    const X = (i + .5 - size * .5) * pitch, Y = (j + .5 - size * .5) * pitch;
    const r = pitch * .5 - gap, red = court === 'errata' && (j + i * 2) % 7 === 0;
    x.save(); x.translate(X, Y);
    x.fillStyle = red ? '#732621' : R.pick(['#564132', '#66503d', '#473b33', '#635241', '#54463b', '#59483b']);
    x.fillRect(-r, -r, r * 2, r * 2);
    x.strokeStyle = '#ad8959'; x.lineWidth = .025 * pitch;
    x.strokeRect(-r + 1, -r + 1, r * 2 - 2, r * 2 - 2);
    x.strokeStyle = '#342722';
    x.strokeRect(-r + 4, -r + 4, r * 2 - 8, r * 2 - 8);
    if (R() < .68) x.scale(-1, 1);
    if (court !== 'unwritten' && R() < .96) {
      const c = R.pick(letters);
      x.fillStyle = '#241b17'; x.fillText(c, 0, pitch * .103);
      x.fillStyle = '#bd9f71'; x.fillText(c, 0, pitch * .049);
      x.fillStyle = R() < .67 ? '#8a7356' : '#796345'; x.fillText(c, 0, pitch * .071);
    }
    x.restore();
  }
  for (let j = 0; j < redactions; j++) {
    x.save(); x.translate(R(-130, 130), (j + .44 - redactions * .5) * 752 / redactions);
    x.rotate(R(-.117, .085));
    const len = R(375, 805);
    x.fillStyle = '#110f11ef';
    x.fillRect(-len / 2, -29, len, 58);
    for (let i = 0; i < 110; i++) {
      x.fillStyle = R() < .8 ? '#100e117e' : '#61504449';
      x.fillRect(-len / 2 + R(-56, 65), R(-39, 38), len + R(-59, 71), R(.6, 4));
    }
    x.restore();
  }
  x.restore();
  if (court) {
    for (const [r, w, c] of [[462, 87, '#201a18ef'], [482, 35, '#71583a'], [497, 5, '#e2bc80'], [463, 4, '#ce9c55'], [438, 7, '#996d3e'], [419, 3, '#d3a566']]) border(r, w, c);
    for (let i = 0; i < 112; i++) {
      const a = TAU * i / 112;
      x.beginPath(); x.arc(479 * cos(a), 479 * sin(a), i % 4 ? 3 : 8, 0, TAU);
      x.fillStyle = i % 4 ? '#251f22' : '#dfb974'; x.fill();
    }
    if (court === 'index' || court === 'binder') {
      border(165, 23, '#27201d'); border(161, 5, '#cbab73');
      x.fillStyle = '#30231f'; x.beginPath(); x.arc(0, 0, 152, 0, TAU); x.fill();
      x.fillStyle = '#c8ae80'; x.font = 'italic bold 187px Georgia, serif';
      const glyph = court === 'index' ? 'Æ' : '&', box = x.measureText(glyph);
      x.fillText(glyph, (box.actualBoundingBoxLeft - box.actualBoundingBoxRight) / 2,
        (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
    }
    x.globalCompositeOperation = 'destination-in';
    x.fillStyle = '#000c';
    x.fillRect(-512, -512, 1024, 1024);
  } else for (const [r, w, c] of [[489, 33, '#332421'], [500, 6, '#bc9858'], [481, 6, '#b08a53']]) border(r, w, c);
  return stone(x, 1.09, true);
}
