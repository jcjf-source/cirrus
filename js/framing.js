// The camera follows the fight freely until the player's feet approach
// the edge or the controls. Portrait gets room above the pad. Landscape
// gets a lane alongside it, mirrored for the left-hand layout.
const limit = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const radians = Math.PI / 360;
export const SIGHT = 0.8;

export function playFrame(w, h, touch, left, inset = {}) {
  const tall = h > w;
  const floor = touch && tall ? limit(1 - (264 + (inset.bottom || 0)) / h, 0.45, 0.73) : 0.76;
  const margin = touch && !tall ? limit((256 + ((left ? inset.left : inset.right) || 0)) / w, 0.16, 0.5) : 0.16;
  const frame = {
    left: left ? margin : 0.16,
    right: left ? 0.84 : 1 - margin,
    top: limit(((tall ? 218 : 116) + (inset.top || 0)) / h, 0.28, 0.4),
    bottom: floor,
    title: Math.min(0.28, ((h <= 520 && w >= 480 ? 70 : h <= 700 ? 125 : 159) + (inset.top || 0)) / h),
  };
  // The opening line is above the pad on tall phones, to one side on
  // short ones, and over the desktop action bar. Keep the hero clear.
  const entrance = { ...frame };
  if (tall && h >= 780) {
    entrance.bottom = limit(1 - (Math.max(254, h * 0.28) + 72 + (inset.bottom || 0)) / h, 0.45, floor);
  } else if (tall && h >= 521) {
    entrance.left = 0.5;
  } else if (touch) {
    if (left) entrance.right = 0.56;
    else entrance.left = 0.44;
  } else if (w > 1000 || h <= 520) {
    entrance.bottom = limit(1 - ((h <= 520 ? 50 : 150) + 72 + (inset.bottom || 0)) / h, 0.52, floor);
  }
  frame.entrance = entrance;
  return frame;
}

// At the far side of a compact arena, make room for the attacker above
// the player's feet. Limit the pullback so a distant foe stays legible.
export function courtDistance(base, frame, b, p, pitch, fov, aspect) {
  if (!frame || !b || !p || b.dead || b.desc > 0) return base;
  const span = 2 * Math.tan(fov * radians);
  const rise = Math.min(5, (b.m.h || 0) * (b.size || 1));
  const vertical = Math.max(0, p.z - b.z) * Math.sin(pitch) + rise * Math.cos(pitch);
  const length = vertical / (span * (frame.bottom - frame.title));
  const width = (Math.abs(b.x - p.x) + 3.2) / (span * aspect * 0.8);
  return limit(Math.max(length, width), base, base * 1.34);
}

// Follow the dock, not the incoming ship flying above the court. Give the
// hull room on the right even when a mirrored pad keeps the hero central.
// Ease the lead away on a detour without switching at the boarding radius.
export function boardingFrame(frame, p, dock) {
  if (!frame || !dock) return;
  const dx = dock[0] - p.x, dz = dock[2] - p.z;
  const t = limit((17 - Math.hypot(dx, dz)) / 9, 0, 1);
  if (!t || dx <= 0) return;
  const weight = t * t * (3 - 2 * t);
  const hero = Math.max(0.25, frame.left);
  const span = 8.5 / (0.88 - hero);
  return { lead: Math.min(dx * 0.5, (0.5 - hero) * span) * weight, span: span * weight };
}

// The play camera faces north. A locked reverse angle cuts on impact:
// interpolating straight through the subject would flip the view overhead.
// During the handover move around the subject and keep the same direction
// of travel even if an animated angle passes from +π to −π.
export function filmFrame(film, shot, radius) {
  const x = shot[0] - shot[3], z = shot[2] - shot[5];
  film.cut ??= !!film.lock && z < 0;
  const t = limit(Math.min(film.cut ? 1 : film.t / film.tin, (film.dur - film.t) / film.tout), 0, 1);
  const weight = t * t * (3 - 2 * t);
  if (!film.lock || weight === 1) {
    film.angle = undefined;
    return { weight };
  }
  let angle = Math.atan2(x, z);
  const turn = Math.PI * 2;
  if (film.angle != null) angle += turn * Math.round((film.angle - angle) / turn);
  film.angle = angle;
  const r = radius + (Math.hypot(x, z) - radius) * weight;
  return { weight, offset: { x: Math.sin(angle * weight) * r, z: Math.cos(angle * weight) * r } };
}

// Convert a screen boundary back to a ground-plane distance along the
// camera's Z axis. Account for the camera aiming above the floor.
function groundZ(edge, d, tan, sin, cos) {
  const slope = (2 * edge - 1) * tan;
  return (slope * d - SIGHT * cos) / (sin + slope * cos);
}

export function framePlayer(look, p, frame, distance, pitch, fov, aspect) {
  const y = Math.sin(pitch) * distance - SIGHT;
  const z = Math.cos(pitch) * distance;
  const aim = Math.hypot(y, z);
  const sin = y / aim, cos = z / aim, tan = Math.tan(fov * radians);
  const d = aim + SIGHT * sin;
  const dz = limit(p.z - look.z, groundZ(frame.top, d, tan, sin, cos), groundZ(frame.bottom, d, tan, sin, cos));
  const width = 2 * (d - dz * cos) * tan * aspect;
  look.z = p.z - dz;
  look.x = limit(look.x, p.x - (frame.right - 0.5) * width, p.x + (0.5 - frame.left) * width);
}
