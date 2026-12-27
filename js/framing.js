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
  return {
    left: left ? margin : 0.16,
    right: left ? 0.84 : 1 - margin,
    top: limit(((tall ? 218 : 116) + (inset.top || 0)) / h, 0.28, 0.4),
    bottom: floor,
    title: Math.min(0.28, ((h <= 520 && w >= 480 ? 70 : h <= 700 ? 125 : 159) + (inset.top || 0)) / h),
  };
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
