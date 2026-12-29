// Exterior views of the instrument. Each target is relative to its
// landing. Angles are [minimum, opening, maximum] in degrees. Restrict
// the arc to the open side of the stage, clear of neighbouring galleries.
const angles = {
  foot: { at: [0, 0, 3], radius: 66, fov: 38, yaw: [-51, -22, 23], pitch: [4, 21, 74] },
  stalls: { at: [-1, 2, -4], radius: 55, fov: 39, yaw: [-108, -66, -46], pitch: [-7, 23, 74] },
  pages: { at: [0, 2, -11], radius: 64, fov: 42, yaw: [-106, -64, -36], pitch: [29, 44, 80] },
  precentor: { at: [0, -5, -5], radius: 60, fov: 44, yaw: [-109, -67, -55], pitch: [-25, 5, 69] },
  near: { at: [2.5, -5, -9.5], radius: 53, fov: 43, yaw: [52, 84, 114], pitch: [-14, 6, 66] },
  yoke: { at: [0, 2, -3], radius: 41, fov: 41, yaw: [2, 36, 71], pitch: [27, 29, 71] },
  belfry: { at: [0, -3, 0], radius: 68, fov: 42, yaw: [42, 57, 79], pitch: [-24, -2, 66] },
  apron: { at: [0, 1, -15], radius: 63, fov: 45, yaw: [-51, 0, 51], pitch: [28, 39, 78] },
  evensong: { at: [0, 0, -8.67], radius: 71, fov: 48, yaw: [166, 208, 218], pitch: [-28, 1, 65] },
  solo: { at: [-6, -5, 0], radius: 69, fov: 44, yaw: [-114, -51, -38], pitch: [-26, 5, 70] },
  keys: { at: [-2, -2, 13], radius: 55, fov: 41, yaw: [44, 77, 119], pitch: [13, 32, 77] },
  rest: { at: [0, -5, -5], radius: 60, fov: 44, yaw: [51, 72, 120], pitch: [-26, 7, 72] },
};

const { cos, sin, tan, atan, min, max, PI } = Math;
const rad = PI / 180;
const limit = (v, [lo, , hi]) => min(hi, max(lo, v));

// Keep the walking lens intact. An optical zoom can inspect a distant
// pipe without taking the camera through the bracket in front of it.
export function overlook(p) {
  const { at, yaw, pitch, radius, fov } = angles[p.role];
  const x = p.x + at[0],
    y = p.y + at[1],
    z = p.z + at[2];
  let bearing = yaw[1],
    elevation = pitch[1],
    scale = 1;
  return {
    get closer() {
      return scale < 0.83;
    },
    toggleZoom() {
      scale = this.closer ? 1 : 0.57;
    },
    zoom(by) {
      scale = min(1.32, max(0.4, scale * by));
    },
    turn(dx, dy) {
      bearing = limit(bearing + dx * 32 * min(scale, 1), yaw);
      elevation = limit(elevation - dy * 36 * min(scale, 1), pitch);
    },
    frame(cam) {
      const a = bearing * rad,
        h = elevation * rad,
        flat = radius * cos(h);
      if (cam.view?.enabled) cam.clearViewOffset();
      cam.position.set(x + flat * sin(a), y + radius * sin(h), z + flat * cos(a));
      cam.lookAt(x, y, z);
      const portrait = min(1.78, max(1, 1.43 / cam.aspect));
      cam.fov = (2 * atan(tan((fov * rad) / 2) * portrait * scale)) / rad;
      cam.updateProjectionMatrix();
    },
  };
}
