import * as THREE from "three";

/**
 * Simplified Ramer-Douglas-Peucker polygon reduction so silhouette contours
 * extrude smoothly without jagged pixel steps or heavy triangle counts.
 */
function rdpSimplify(
  pts: Array<[number, number]>,
  epsilon: number
): Array<[number, number]> {
  if (pts.length < 4) return pts;
  let maxDist = 0;
  let index = 0;
  const [x1, y1] = pts[0];
  const [x2, y2] = pts[pts.length - 1];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    const dist = Math.hypot(px - projX, py - projY);
    if (dist > maxDist) {
      maxDist = dist;
      index = i;
    }
  }

  if (maxDist > epsilon) {
    const left = rdpSimplify(pts.slice(0, index + 1), epsilon);
    const right = rdpSimplify(pts.slice(index), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [pts[0], pts[pts.length - 1]];
}

/**
 * Traces the largest outer foreground silhouette of a transparent PNG/SVG HTMLImageElement
 * using Moore-Neighbor boundary following, and returns a solid, beveled THREE.ExtrudeGeometry
 * with 1:1 UV-mapped front texture and clean Foamex/wood extruded side bevels.
 */
export function buildExtrudedCharmGeometry(
  img: HTMLImageElement,
  w3d: number,
  h3d: number,
  depth = 0.011
): THREE.ExtrudeGeometry | null {
  if (typeof document === "undefined") return null;

  const grid = 76;
  const pad = 3;
  const size = grid + pad * 2;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(img, pad, pad, grid, grid);
  const raw = ctx.getImageData(0, 0, size, size).data;

  // Binary alpha mask + 1px dilation so slim stems/ribbons stay bridged as one clean die-cut shape
  const srcMask = new Uint8Array(size * size);
  for (let i = 0; i < size * size; i++) {
    srcMask[i] = raw[i * 4 + 3] > 38 ? 1 : 0;
  }
  const mask = new Uint8Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = y * size + x;
      if (
        srcMask[idx] ||
        srcMask[idx - 1] ||
        srcMask[idx + 1] ||
        srcMask[idx - size] ||
        srcMask[idx + size]
      ) {
        mask[idx] = 1;
      }
    }
  }

  // Locate highest-most foreground pixel to start outer Moore-Neighbor trace
  let startX = -1;
  let startY = -1;
  outer: for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      if (mask[y * size + x]) {
        startX = x;
        startY = y;
        break outer;
      }
    }
  }
  if (startX === -1) return null;

  // 8-connected clockwise offsets: N, NE, E, SE, S, SW, W, NW
  const dirs = [
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
  ];

  const boundary: Array<[number, number]> = [];
  let cx = startX;
  let cy = startY;
  // Backtrack pixel started above (N = 0 -> backtracked from W = 6 or N = 0)
  let enterDir = 6;
  const maxSteps = size * size * 2;

  for (let step = 0; step < maxSteps; step++) {
    boundary.push([cx, cy]);
    let foundNext = false;
    for (let k = 1; k <= 8; k++) {
      const d = (enterDir + k) % 8;
      const nx = cx + dirs[d][0];
      const ny = cy + dirs[d][1];
      if (nx >= 0 && nx < size && ny >= 0 && ny < size && mask[ny * size + nx]) {
        // Backtrack direction opposite to step into (nx, ny)
        enterDir = (d + 4) % 8;
        cx = nx;
        cy = ny;
        foundNext = true;
        break;
      }
    }
    if (!foundNext) break;
    if (cx === startX && cy === startY && boundary.length > 4) break;
  }

  if (boundary.length < 8) return null;

  const simplified = rdpSimplify(boundary, 0.72);
  if (simplified.length < 4) return null;

  // Map mask pixels in [pad .. pad+grid] -> centered 3D plane [-w3d/2 .. w3d/2, -h3d/2 .. h3d/2]
  const shape = new THREE.Shape();
  simplified.forEach(([px, py], i) => {
    const nx = (px - pad) / grid - 0.5;
    const ny = 0.5 - (py - pad) / grid; // flip Y for 3D space (+Y up)
    const sx = nx * w3d;
    const sy = ny * h3d;
    if (i === 0) shape.moveTo(sx, sy);
    else shape.lineTo(sx, sy);
  });
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.0022,
    bevelSize: 0.0022,
    bevelSegments: 2,
    curveSegments: 2,
  });

  // Shift so back rests cleanly around z = 0 and front protrudes to +depth
  geom.translate(0, 0, -depth * 0.45);

  // Align UVs cleanly onto [0..1] across full charm width/height so front printed face registers 1:1
  const posAttr = geom.attributes.position;
  const uvAttr = geom.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const u = Math.max(0, Math.min(1, vx / w3d + 0.5));
    const v = Math.max(0, Math.min(1, vy / h3d + 0.5));
    uvAttr.setXY(i, u, v);
  }
  uvAttr.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}
