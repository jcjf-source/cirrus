// Some embedded web views disable WebGL entirely. Keep the walk test
// available there: draw the same Three scene into an RGBA + depth buffer.
// Perspective-correct planar UVs and one prelit colour per triangle suffice
// for the blockout. The character is CPU-skinned with its real skeleton.
import * as T from '../three.js';

const lut = Uint8Array.from({ length: 4096 }, (_, i) =>
  Math.round(255 * (i < 13 ? (12.92 * i) / 4095 : 1.055 * (i / 4095) ** (1 / 2.4) - 0.055)),
);
const srgb = c => lut[Math.min(4095, Math.max(0, (c * 4095) | 0))];
const near = 0.15;
const stride = 9; // view x,y,depth, screen x,y, 1/depth, world x,z,y

export function software(canvas) {
  const ctx = canvas.getContext('2d');
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4(),
    vertex = new T.Vector3();
  let width = 0,
    height = 0,
    fx,
    fy,
    depth,
    frame,
    pixels;
  let v = new Float32Array(16384 * stride);
  let texture, texels, mask, side, colour, plain, shadow, rr, gg, bb;
  function project(i) {
    const z = v[i + 2] >= near ? 1 / v[i + 2] : 0;
    v[i + 3] = width * 0.5 + v[i] * fx * z;
    v[i + 4] = height * 0.5 - v[i + 1] * fy * z;
    v[i + 5] = z;
  }
  // Intersections occupy two scratch vertices immediately after the mesh.
  function cut(i, a, b) {
    const f = (near - v[a + 2]) / (v[b + 2] - v[a + 2]);
    for (let k = 0; k < stride; k++) v[i + k] = v[a + k] + (v[b + k] - v[a + k]) * f;
    v[i + 2] = near;
    project(i);
    return i;
  }
  function paint(a, b, c) {
    // Scan a clipped triangle in horizontal spans. Interpolate 1/z,
    // world x/z and world depth/z in screen space.
    let i = a,
      j = b,
      k = c;
    if (v[i + 4] > v[j + 4]) {
      const t = i;
      i = j;
      j = t;
    }
    if (v[j + 4] > v[k + 4]) {
      const t = j;
      j = k;
      k = t;
    }
    if (v[i + 4] > v[j + 4]) {
      const t = i;
      i = j;
      j = t;
    }
    const x = v[i + 3],
      y = v[i + 4],
      x2 = v[j + 3],
      y2 = v[j + 4],
      x3 = v[k + 3],
      y3 = v[k + 4];
    const start = Math.max(0, Math.ceil(y - 0.5)),
      stop = Math.min(height, Math.ceil(y3 - 0.5));
    if (stop <= start || Math.max(x, x2, x3) < 0 || Math.min(x, x2, x3) > width) return;
    const u = x2 - x,
      r = x3 - x,
      s = y2 - y,
      t = y3 - y;
    const area = u * t - r * s;
    if (Math.abs(area) < 0.01) return;
    const l0 = r / t,
      l1 = s ? u / s : 0,
      l2 = t > s ? (x3 - x2) / (t - s) : 0;
    const z = v[i + 5],
      z2 = v[j + 5],
      z3 = v[k + 5];
    const dz = ((z2 - z) * t - (z3 - z) * s) / area,
      dy = ((z3 - z) * u - (z2 - z) * r) / area;
    let U = 0,
      V = 0,
      du = 0,
      dv = 0,
      uy = 0,
      vy = 0;
    if (!plain) {
      const scale = side * 0.1;
      U = v[i + 6] * z * scale;
      V = v[i + 7] * z * scale;
      const a = v[j + 6] * z2 * scale - U,
        b = v[k + 6] * z3 * scale - U;
      const c = v[j + 7] * z2 * scale - V,
        d = v[k + 7] * z3 * scale - V;
      du = (a * t - b * s) / area;
      uy = (b * u - a * r) / area;
      dv = (c * t - d * s) / area;
      vy = (d * u - c * r) / area;
    }
    for (let row = start; row < stop; row++) {
      const py = row + 0.5,
        yy = py - y,
        left = x + l0 * yy,
        right = py < y2 ? x + l1 * yy : x2 + l2 * (py - y2);
      const from = Math.max(0, Math.ceil(Math.min(left, right) - 0.5));
      const to = Math.min(width, Math.ceil(Math.max(left, right) - 0.5));
      let at = width * row + from;
      const end = width * row + to,
        xx = from + 0.5 - x;
      let d = z + dz * xx + dy * yy;
      if (plain) {
        for (; at < end; at++, d += dz) {
          if (d <= depth[at]) continue;
          depth[at] = d;
          if (shadow) {
            const under = pixels[at];
            pixels[at] = 0xff000000 | (((under & 0xfefefe) >>> 1) + ((under & 0xf8f8f8) >>> 3) + 0x090706);
          } else pixels[at] = colour;
        }
      } else {
        let a = U + du * xx + uy * yy,
          b = V + dv * xx + vy * yy;
        for (; at < end; at++, d += dz, a += du, b += dv) {
          if (d <= depth[at]) continue;
          depth[at] = d;
          const j = ((Math.floor(b / d) & mask) * side + (Math.floor(a / d) & mask)) * 4;
          // Fade out individual seams at grazing angles.
          const m = Math.min(1, 24 * d);
          const red = ((139 + (texels[j] - 139) * m) * rr) | 0;
          const green = ((147 + (texels[j + 1] - 147) * m) * gg) | 0;
          const blue = ((155 + (texels[j + 2] - 155) * m) * bb) | 0;
          pixels[at] = 0xff000000 | red | (green << 8) | (blue << 16);
        }
      }
    }
  }
  function draw(mesh, camera) {
    const geo = mesh.geometry,
      mat = mesh.material;
    if (!geo?.attributes.position || !mat.visible || geo.drawRange.count === 0) return;
    const block = mesh.userData.blockout;
    if (block && !frustum.intersectsObject(mesh)) return;
    const { position, color } = geo.attributes,
      n = position.count,
      extra = n * stride;
    if (v.length < extra + 2 * stride) v = new Float32Array(extra + 2 * stride);
    const m = camera.matrixWorldInverse.elements;
    for (let i = 0, k = 0; i < n; i++, k += stride) {
      vertex.fromBufferAttribute(position, i);
      if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, vertex);
      vertex.applyMatrix4(mesh.matrixWorld);
      const { x, y, z } = vertex;
      v[k] = m[0] * x + m[4] * y + m[8] * z + m[12];
      v[k + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      v[k + 2] = -(m[2] * x + m[6] * y + m[10] * z + m[14]);
      v[k + 6] = x;
      v[k + 7] = z;
      v[k + 8] = y;
      project(k);
    }
    if (mat.map && block && texture !== mat.map) {
      texture = mat.map;
      side = texture.image.width;
      mask = side - 1;
      texels = texture.image.getContext('2d').getImageData(0, 0, side, side).data;
    }
    plain = !(block && mat.map);
    shadow = block && mat.transparent;
    const indices = geo.index?.array;
    const end = Math.min(indices?.length ?? n, geo.drawRange.start + geo.drawRange.count);
    for (let l = geo.drawRange.start; l + 2 < end; l += 3) {
      const index = indices ? indices[l] : l;
      const a = index * stride,
        b = (indices ? indices[l + 1] : l + 1) * stride,
        c = (indices ? indices[l + 2] : l + 2) * stride;
      const da = v[a + 2],
        db = v[b + 2],
        dc = v[c + 2];
      const bits = (da < near ? 1 : 0) + (db < near ? 2 : 0) + (dc < near ? 4 : 0);
      if (bits === 7 || Math.min(da, db, dc) > camera.far) continue;
      if (!bits) {
        const ax = v[a + 3],
          ay = v[a + 4],
          bx = v[b + 3],
          by = v[b + 4],
          cx = v[c + 3],
          cy = v[c + 4];
        if (Math.max(ax, bx, cx) < 0 || Math.min(ax, bx, cx) > width || Math.max(ay, by, cy) < 0 || Math.min(ay, by, cy) > height)
          continue;
        if (!block && (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) > -0.024) continue;
      }
      let shade = 1;
      if (!block) {
        const x = v[b + 6] - v[a + 6],
          y = v[b + 8] - v[a + 8],
          z = v[b + 7] - v[a + 7];
        const X = v[c + 6] - v[a + 6],
          Y = v[c + 8] - v[a + 8],
          Z = v[c + 7] - v[a + 7];
        const nx = y * Z - z * Y,
          ny = z * X - x * Z,
          nz = x * Y - y * X;
        shade = 0.52 + 1.25 * Math.max(0, (-0.6 * nx + 0.7 * ny + 0.38 * nz) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1));
      }
      let red = srgb(mat.color.r * shade * (color ? color.getX(index) : 1));
      let green = srgb(mat.color.g * shade * (color ? color.getY(index) : 1));
      let blue = srgb(mat.color.b * shade * (color ? color.getZ(index) : 1));
      // Painted suits encode masks in these channels, not display RGB.
      // Give the software figure a steel finish with a warm rim instead.
      if (mesh.isSkinnedMesh && geo.attributes.paint) {
        const steel = 42 + shade * 54;
        const bronze = color.getZ(index) > 0.11;
        red = steel * (bronze ? 1.31 : 1.01);
        green = steel * (bronze ? 1.01 : 0.94);
        blue = steel * (bronze ? 0.68 : 1.05);
      }
      const fog = clampFog((da + db + dc) / 3);
      if (plain) {
        red += (113 - red) * fog;
        green += (133 - green) * fog;
        blue += (156 - blue) * fog;
        colour = 0xff000000 | (red | 0) | (green << 8) | (blue << 16);
      } else {
        rr = (red + (193 - red) * fog) / 255;
        gg = (green + (214 - green) * fog) / 255;
        bb = (blue + (240 - blue) * fog) / 255;
      }
      if (!bits) paint(a, b, c);
      else {
        // Rotate so vertex p is the only one on its side of the near plane.
        const p = bits === 1 || bits === 6 ? a : bits === 2 || bits === 5 ? b : c;
        const q = p === a ? b : p === b ? c : a,
          r = p === a ? c : p === b ? a : b;
        const u = cut(extra, p, q),
          w = cut(extra + stride, p, r);
        if (v[p + 2] < near) {
          paint(u, q, r);
          paint(u, r, w);
        } else paint(p, u, w);
      }
    }
  }
  function render(scene, camera) {
    if (canvas.width !== width || canvas.height !== height) {
      width = canvas.width;
      height = canvas.height;
      depth = new Float32Array(width * height);
      frame = ctx.createImageData(width, height);
      pixels = new Uint32Array(frame.data.buffer);
    }
    pixels.fill(0);
    depth.fill(1 / camera.far);
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    const projection = camera.projectionMatrix;
    fx = width * 0.5 * projection.elements[0];
    fy = height * 0.5 * projection.elements[5];
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(projection, camera.matrixWorldInverse));
    const translucent = [];
    scene.traverseVisible(o => {
      if (!o.isMesh) return;
      if (o.material.transparent) translucent.push(o);
      else draw(o, camera);
    });
    for (const m of translucent) draw(m, camera);
    ctx.putImageData(frame, 0, 0);
  }
  return { render };
}
const clampFog = distance => Math.min(0.9, Math.max(0, distance - 40) * 0.008);
