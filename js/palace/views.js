// The second view stays clear of the tall walls. The default composition
// looks across a room so that the distance between the two aisles reads.
const views = {
  // target offset, range, vertical field, bearing limits, elevation limits
  nave: [[0, 3, -29], 84, 43, [-67, -32, 64], [24, 32, 77]],
  parade: [[-3, 2, 1], 65, 47, [-132, -84, -20], [17, 32, 74]],
  chapel: [[-5, 4, 4], 66, 46, [-157, -119, -29], [25, 33, 74]],
  fan: [[-2, 1, 0], 65, 46, [-151, -117, -36], [18, 37, 81]],
  blades: [[4, 4, -1], 60, 49, [36, 105, 145], [24, 28, 77]],
  lists: [[6, 1, 0], 63, 48, [32, 122, 144], [20, 33, 78]],
  gauge: [[2, 2, 7], 68, 46, [54, 132, 194], [21, 34, 81]],
  doors: [[0, 4, 18], 76, 40, [-46, 34, 59], [26, 33, 76]],
  seal: [[0, 1, -4], 72, 47, [-83, -45, 34], [9, 23, 80]],
  board: [[0, 0, 29], 84, 45, [47, 123, 146], [18, 42, 80]],
  witnesses: [[0, 4, 10], 69, 44, [64, 139, 210], [18, 38, 78]],
  harness: [[-5, 1, -1], 70, 46, [-161, -113, -24], [12, 30, 81]],
};
const radians = Math.PI / 180;
const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
export function overlook(p) {
  const [[u, v, t], radius, fov, a, b] = views[p.role];
  let yaw = a[1],
    pitch = b[1],
    scale = 1;
  return {
    get closer() {
      return scale < 0.8;
    },
    toggleZoom() {
      scale = this.closer ? 1 : 0.55;
    },
    zoom(by) {
      scale = clamp(scale * by, 0.34, 1.4);
    },
    turn(dx, dy) {
      yaw = clamp(yaw + dx * 34 * Math.min(1, scale), a[0], a[2]);
      pitch = clamp(pitch - dy * 38 * Math.min(1, scale), b[0], b[2]);
    },
    frame(cam) {
      const x = p.x + u,
        y = p.y + v,
        z = p.z + t,
        r = radius * Math.cos(pitch * radians);
      if (cam.view?.enabled) cam.clearViewOffset();
      cam.position.set(
        x + r * Math.sin(yaw * radians),
        y + radius * Math.sin(pitch * radians),
        z + r * Math.cos(yaw * radians)
      );
      cam.lookAt(x, y, z);
      const spread = clamp(1.45 / cam.aspect, 1, 1.84);
      cam.fov = (2 * Math.atan(Math.tan(fov * radians * 0.5) * spread * scale)) / radians;
      cam.updateProjectionMatrix();
    },
  };
}
