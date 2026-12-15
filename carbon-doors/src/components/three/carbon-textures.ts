import * as THREE from "three";

/**
 * Procedural carbon-fibre textures, generated on <canvas> at runtime (no image assets):
 *  - 2×2 twill weave (colour / normal / roughness) — gloss + bronze-infused variants
 *  - forged (chopped-tow) carbon (colour / normal / roughness)
 */

const N = 512;

function hash(x: number, y: number) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function newCanvas() {
  const c = document.createElement("canvas");
  c.width = c.height = N;
  return c;
}

const wrap = (v: number) => (v + N) % N;

function normalFromHeight(h: Float32Array, strength: number) {
  const c = newCanvas();
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = h[y * N + wrap(x + 1)] - h[y * N + wrap(x - 1)];
      const dy = h[wrap(y + 1) * N + x] - h[wrap(y - 1) * N + x];
      let nx = -dx * strength;
      let ny = dy * strength; // canvas y is flipped relative to texture v
      const nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      const i = (y * N + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz / len * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function twill() {
  const cells = 8;
  const cell = N / cells;
  const height = new Float32Array(N * N);
  const color = newCanvas();
  const bronze = newCanvas();
  const rough = newCanvas();
  const cctx = color.getContext("2d")!;
  const bctx = bronze.getContext("2d")!;
  const rctx = rough.getContext("2d")!;
  const ci = cctx.createImageData(N, N);
  const bi = bctx.createImageData(N, N);
  const ri = rctx.createImageData(N, N);

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const cx = Math.floor(x / cell);
      const cy = Math.floor(y / cell);
      const u = (x % cell) / cell;
      const v = (y % cell) / cell;
      const warpTop = (cx + cy) % 4 < 2; // 2/2 twill: vertical tows over two, under two, shifted a step each row
      const across = warpTop ? u : v;
      const along = warpTop ? v : u;
      const profile = Math.pow(Math.sin(Math.PI * across), 0.7);
      const crown = 0.55 + 0.45 * Math.pow(Math.sin(Math.PI * along), 0.5);
      // fibre striations running along the tow
      const fibre =
        (hash(Math.floor(across * cell * 0.5) + cx * 31, cy * 17 + (warpTop ? 1 : 2)) - 0.5) * 0.035 +
        0.01 * Math.sin(across * cell * 1.4);
      const h = profile * crown * 0.8 + fibre;
      const idx = y * N + x;
      height[idx] = h;

      const ao = 0.4 + 0.6 * profile * (0.7 + 0.3 * crown);
      const base = (warpTop ? 0.118 : 0.088) * ao + profile * 0.05 + fibre * 0.35;
      const g = Math.max(0, Math.min(1, base)) * 255;
      const i = idx * 4;
      // graphite colour with a faint cool cast
      ci.data[i] = g * 0.98;
      ci.data[i + 1] = g;
      ci.data[i + 2] = g * 1.08;
      ci.data[i + 3] = 255;

      // bronze-infused: weft tows carry bronze filament
      const bw = warpTop ? 0 : 0.55 * profile * (0.6 + 0.4 * crown);
      bi.data[i] = g * 0.98 * (1 - bw) + 200 * 0.5 * bw + g * 0.2 * bw;
      bi.data[i + 1] = g * (1 - bw) + 169 * 0.42 * bw + g * 0.15 * bw;
      bi.data[i + 2] = g * 1.08 * (1 - bw) + 106 * 0.3 * bw;
      bi.data[i + 3] = 255;

      const r = (warpTop ? 0.28 : 0.36) + (1 - profile) * 0.45 + Math.abs(fibre) * 0.8;
      const rv = Math.max(0.05, Math.min(1, r)) * 255;
      ri.data[i] = rv;
      ri.data[i + 1] = rv;
      ri.data[i + 2] = rv;
      ri.data[i + 3] = 255;
    }
  }
  cctx.putImageData(ci, 0, 0);
  bctx.putImageData(bi, 0, 0);
  rctx.putImageData(ri, 0, 0);
  return { color, bronze, rough, normal: normalFromHeight(height, 13) };
}

function forged() {
  const hc = newCanvas();
  const cc = newCanvas();
  const hx = hc.getContext("2d")!;
  const cx = cc.getContext("2d")!;
  hx.fillStyle = "#101010";
  hx.fillRect(0, 0, N, N);
  cx.fillStyle = "#08090a";
  cx.fillRect(0, 0, N, N);
  const rnd = mulberry32(7);

  for (let k = 0; k < 460; k++) {
    const px = rnd() * N;
    const py = rnd() * N;
    const ang = rnd() * Math.PI;
    const len = 36 + rnd() * 120;
    const wid = 6 + rnd() * 16;
    const level = 0.28 + rnd() * 0.72;
    const shade = 16 + rnd() * 44;
    const cool = rnd() * 8;
    for (const ox of [-N, 0, N]) {
      for (const oy of [-N, 0, N]) {
        const ex = px + ox;
        const ey = py + oy;
        if (ex < -len || ex > N + len || ey < -len || ey > N + len) continue;
        for (const [ctx, lo, hi, tint] of [
          [hx, level * 0.35 * 255, level * 255, 0],
          [cx, shade * 0.55, shade, cool],
        ] as const) {
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(ang);
          const g = ctx.createLinearGradient(0, -wid / 2, 0, wid / 2);
          const a = `rgb(${lo},${lo},${lo + tint})`;
          const b = `rgb(${hi},${hi},${hi + tint})`;
          g.addColorStop(0, a);
          g.addColorStop(0.5, b);
          g.addColorStop(1, a);
          ctx.fillStyle = g;
          ctx.fillRect(-len / 2, -wid / 2, len, wid);
          ctx.strokeStyle = "rgba(0,0,0,0.22)";
          ctx.lineWidth = 0.6;
          for (let j = 1; j < 4; j++) {
            ctx.beginPath();
            ctx.moveTo(-len / 2, -wid / 2 + (wid * j) / 4);
            ctx.lineTo(len / 2, -wid / 2 + (wid * j) / 4);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
  }

  const hd = hx.getImageData(0, 0, N, N).data;
  const height = new Float32Array(N * N);
  const rough = newCanvas();
  const rctx = rough.getContext("2d")!;
  const ri = rctx.createImageData(N, N);
  for (let i = 0; i < N * N; i++) {
    const hv = hd[i * 4] / 255;
    height[i] = hv;
    const rv = (0.5 + (1 - hv) * 0.3) * 255;
    ri.data[i * 4] = rv;
    ri.data[i * 4 + 1] = rv;
    ri.data[i * 4 + 2] = rv;
    ri.data[i * 4 + 3] = 255;
  }
  rctx.putImageData(ri, 0, 0);
  return { color: cc, rough, normal: normalFromHeight(height, 3.2) };
}

export interface CarbonTextureSet {
  map: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
}

export interface CarbonTextures {
  gloss: CarbonTextureSet;
  bronze: CarbonTextureSet;
  forged: CarbonTextureSet;
  all: THREE.Texture[];
}

/** Physical size (metres) one texture tile covers. */
export const TILE = { twill: 0.32, forged: 1.1 } as const;

function tex(canvas: HTMLCanvasElement, srgb: boolean, tile: number, anisotropy: number) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / tile, 1 / tile);
  t.anisotropy = anisotropy;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

export function createCarbonTextures(anisotropy = 8): CarbonTextures {
  const tw = twill();
  const fg = forged();
  const twillNormal = tex(tw.normal, false, TILE.twill, anisotropy);
  const twillRough = tex(tw.rough, false, TILE.twill, anisotropy);
  const gloss: CarbonTextureSet = {
    map: tex(tw.color, true, TILE.twill, anisotropy),
    normal: twillNormal,
    rough: twillRough,
  };
  const bronze: CarbonTextureSet = {
    map: tex(tw.bronze, true, TILE.twill, anisotropy),
    normal: twillNormal,
    rough: twillRough,
  };
  const forgedSet: CarbonTextureSet = {
    map: tex(fg.color, true, TILE.forged, anisotropy),
    normal: tex(fg.normal, false, TILE.forged, anisotropy),
    rough: tex(fg.rough, false, TILE.forged, anisotropy),
  };
  const all = [
    gloss.map,
    bronze.map,
    twillNormal,
    twillRough,
    forgedSet.map,
    forgedSet.normal,
    forgedSet.rough,
  ];
  return { gloss, bronze, forged: forgedSet, all };
}

/**
 * Box-project UVs in metres (+ optional offset so adjacent pieces line up),
 * so one weave scale works on every face of every slab regardless of its size.
 */
export function boxProjectUV(geo: THREE.BufferGeometry, offset: [number, number, number]) {
  const pos = geo.getAttribute("position");
  const nor = geo.getAttribute("normal");
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offset[0];
    const y = pos.getY(i) + offset[1];
    const z = pos.getZ(i) + offset[2];
    const ax = Math.abs(nor.getX(i));
    const ay = Math.abs(nor.getY(i));
    const az = Math.abs(nor.getZ(i));
    if (az >= ax && az >= ay) {
      uv[i * 2] = x;
      uv[i * 2 + 1] = y;
    } else if (ax >= ay) {
      uv[i * 2] = z;
      uv[i * 2 + 1] = y;
    } else {
      uv[i * 2] = x;
      uv[i * 2 + 1] = z;
    }
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}
