import { Frustum, Matrix4 } from './three.js';
import { height } from './lift.js';

// The crowd is one draw per species. Three cannot cull the individual
// creatures because their positions and poses are supplied by the shader.
export class HordeView {
  matrix = new Matrix4();
  frustum = new Frustum();

  set(camera, look) {
    camera.updateMatrixWorld();
    this.frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    // drawHorde runs before lift.look, so use this frame's aim explicitly.
    this.ground = height(look.x, look.z);
  }

  sees(x, y, z, radius) {
    y += height(x, z) - this.ground;
    for (const p of this.frustum.planes) {
      const n = p.normal;
      // As in lift.js, leave room for the ground to rise across the model.
      // Only the vertical component of a plane can be affected by the rise.
      if (n.x * x + n.y * y + n.z * z + p.constant < -radius - 3 * Math.abs(n.y)) return false;
    }
    return true;
  }
}

// The break keeps separate corners on either side of every fracture.
// Share only identical corners, including normals, UVs and launch data.
// The other effects still use the original, unindexed arrays.
export function shardIndex(attributes, skip) {
  const fields = Object.values(attributes), { array, count } = attributes.position;
  const same = (i, j) => {
    for (const { itemSize: n, array: a } of fields)
      for (let k = 0; k < n; k++) if (a[i * n + k] !== a[j * n + k]) return false;
    return true;
  };
  const index = [], seen = new Map();
  for (let i = 0; i < count; i++) {
    if (skip?.[Math.floor(i / 3)]) continue;
    // A cheap lookup by position. Even a collision must match every field.
    const k = i * 3, key = array[k] + 11 * array[k + 1] + 101 * array[k + 2];
    const earlier = seen.get(key);
    if (earlier !== undefined && same(i, earlier)) index.push(earlier);
    else {
      seen.set(key, i);
      index.push(i);
    }
  }
  return index;
}
