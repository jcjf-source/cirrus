// The second view stays clear of the tall walls. The default composition
// looks across a room so that the distance between the two aisles reads.
const views = {
  // target offset, range, vertical field, bearing limits, elevation limits
  nave: [[0, 6, -32.75], 99.15, 47, [-68, -24, 67], [24, 44, 77]],
  parade: [[-3, 2, 1], 65, 47, [-132, -84, -20], [17, 32, 74]],
  chapel: [[-2, 4, 0], 68, 46, [-213, -161, -43], [21, 34, 74]],
  fan: [[0, 1.7, 0], 73, 46, [-197, -132, -36], [18, 49, 81]],
  blades: [[1, 3, 0], 71, 46, [15, 128, 213], [26, 48, 74]],
  lists: [[1.4, 2, 0], 69, 46, [40, 133, 196], [20, 39, 78]],
  gauge: [[2, 2, 7], 68, 46, [54, 132, 194], [21, 34, 81]],
  doors: [[0, 4, 15], 78, 40, [-69, -27, 68], [24, 30, 76]],
  seal: [[0, 1, -5], 72, 47, [-83, 32, 82], [9, 46, 80]],
  board: [[0, 0, 29], 84, 45, [47, 123, 146], [18, 42, 80]],
  witnesses: [[0, 2.07, -0.79], 70.4, 44, [-78, 25, 76], [28, 43, 78]],
  harness: [[-2, 2, -0.67], 66.47, 45, [18, 64, 166], [29, 46, 81]],
};
// Points of interest use the same geometry as the walk. In particular
// the two views of the guard target exactly the same pair of sockets.
// Each entry gives a target in landing coordinates, a radius in metres,
// and a bearing and elevation in degrees.
const bowed = [8.45, 1.43, 25.66];
export const details = {
  nave: [
    ['mantles', 'From the carpet', bowed, 11.57, -142, 32, 31],
    ['visors', 'From the aisle', bowed, 10.53, 31, 26, 35],
    ['nick', 'The nick in the shield', [10.718, 1.487, 26.546], 2.863, 32, 11, 33],
    ['crown', 'The vacant canopy', [0, 6.935, -75.39], 22.926, 15, 11, 34],
  ],
  parade: [
    ['muster', 'Inspection line', [-22.5, 2.42, 0.04], 14.351, 52, 21, 29],
    ['pikes', 'The spear sockets', [22.471, 3.693, 16.982], 6.893, -109, 14, 32],
  ],
  chapel: [
    ['reliquary', 'Glass and stone', [0.2, 8.8, 22.52], 26.15, 162, 13, 21],
    ['altar', 'The travelling altar', [0, 1.239, 21.526], 5.38, 152, 16, 25],
    ['roll', 'The roll of eight', [38.032, -0.18, -5.47], 3.927, -7, 53, 42],
    ['rose', 'The rose window', [0, 22.39, 21.473], 9.223, 180, 4, 24],
  ],
  fan: [
    ['colours', 'Crossed standards', [14, 6.973, 18], 22.431, -133, 10, 25],
    ['herald', 'The herald’s trumpets', [-48.933, 4.417, 0], 12.793, 72, 10, 40],
    ['roundel', 'The four approaches', [0, 0, 0], 41.34, -109, 65, 57],
  ],
  blades: [
    ['swords', 'Point-down blades', [-21.787, 4.236, 8], 14.81, 66, 16, 31],
    ['sockets', 'The bare sockets', [-22.227, 2.377, 12.475], 6.375, 101, 15, 26],
    ['gallery', 'The upper gallery', [-6, 10.01, 21.1], 16.78, 149, 10, 27],
  ],
  lists: [
    ['judge', 'The judges’ box', [21, 2.462, -14.44], 9.381, -62, 19, 30],
    ['writs', 'Sealed warrants', [-39, 1.769, -5.4], 4.66, 18, 33, 32],
    ['rest', 'The lance rest', [20.187, 1, -8.44], 8.724, -96, 13, 34],
  ],
  gauge: [
    ['beam', 'The royal balance', [0, 7.881, 22.44], 27.055, 172, 10, 36],
    ['rule', 'Marks on the rule', [1.182, 1.23, 19.803], 4.126, -146, 12, 31],
    ['lances', 'The matched lances', [45.284, 1.772, 5.649], 8.934, 153, 17, 39],
  ],
  doors: [
    ['splice', 'The bronze repair', [3.61, 6.44, 21.52], 12.43, 164, 19, 28],
    ['reveal', 'From the seal', [0, 8.317, 23.88], 30, 11, 13, 31],
  ],
  seal: [
    ['gap', 'Seven kneeling', [13, 2.045, -19.81], 17.198, -26, 14, 30],
    ['clasp', 'The broken clasp', [11.334, 0.93, -20.196], 4.35, -29, 48, 29],
    ['axis', 'All the way back', [0, 8, -51.5], 53.2, 0, 4, 8],
  ],
  board: [
    ['verdict', 'The verdict board', [0, 0, 0], 30, 169, 76, 69],
    ['pale', 'The ivory judge', [-28.428, 2.194, -13.503], 6.125, -24, 8, 57],
    ['onyx', 'The onyx judge', [-37.572, 2.193, -4.497], 5.913, 115, 6, 60],
    ['juror', 'The crimson chair', [0, 2.868, 74.924], 16.439, 154, 23, 37],
    ['faces', 'Opposed faces', [0, 6.539, 76.666], 2.709, 170, 9, 49],
  ],
  witnesses: [
    ['standard', 'The folded standard', [0, 1.283, -20.88], 5.213, 20, 12, 29],
    ['lance', 'The lance', [18.95, 1.143, 9.48], 4.943, -109, 13, 29],
    ['helm', 'The empty helm', [-18.95, 1.143, 9.48], 4.943, 98, 13, 29],
  ],
  harness: [
    ['harness', 'The absent suit', [-23.389, 5.878, 0], 20.127, 83, 10, 28],
    ['rack', 'The armour press', [-22.686, 3.519, 6.016], 8.788, 83, 12, 25],
    ['braces', 'Back of the crown', [-25.314, 5.27, 0], 16.416, -108, 11, 27],
  ],
};
const radians = Math.PI / 180;
const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
export function overlook(p, key) {
  const chosen = details[p.role]?.find(([id]) => id === key);
  function inspect([, , target, distance, azimuth, elevation, arc]) {
    return [
      target,
      distance,
      40,
      [azimuth - arc, azimuth, azimuth + arc],
      [2, elevation, Math.min(84, elevation + 33)],
    ];
  }
  const [[u, v, t], radius, fov, a, b] = chosen ? inspect(chosen) : views[p.role];
  let yaw = a[1],
    pitch = b[1],
    scale = 1;
  return {
    detail: chosen?.[0],
    label: chosen?.[1],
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
      const spread = clamp(1.45 / cam.aspect, 1, chosen ? 2.38 : 1.84);
      cam.fov = (2 * Math.atan(Math.tan(fov * radians * 0.5) * spread * scale)) / radians;
      cam.updateProjectionMatrix();
    },
  };
}
