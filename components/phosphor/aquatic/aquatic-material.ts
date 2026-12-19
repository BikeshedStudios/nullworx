/**
 * AQUATIC MATERIAL — deterministic pointillist wave field for the Nullworx mark.
 *
 * The wave equations, phase coefficients, six-bin palette, light calculation and
 * point radii are retained from the owner-approved executable reference
 * `phosphor-aquatic-type-01.html` (sha256 0fb7cfd9409e1bcafcca80f32fba6513542685624ecde0694198d8fe1d4be957).
 *
 * The only material substitution is the mask: the reference's approximate Arial
 * fillText mask is replaced with the exact approved `wordmark-paper.svg` geometry.
 * The material is rendered on a transparent Canvas2D layer over the live fish.
 * It does not read back, duplicate or replace the fish's WebGL compositor.
 */

export type AquaticTreatment = "B" | "C";

export type AquaticControls = {
  /** 0–100; reference default 65. */
  water: number;
  /** 60–160; 100 is the reference sampling grid (3 px at a 960 px material width). */
  density: number;
  /** 60–160; 100 is the reference light calculation. */
  brightness: number;
  /** 50–180; 100 is the reference caustic network exponent (5). */
  caustic: number;
};

export const REFERENCE_CONTROLS: AquaticControls = {
  water: 65,
  density: 100,
  brightness: 100,
  caustic: 100,
};

export const CONTROL_LIMITS = {
  water: { min: 0, max: 100, step: 1 },
  density: { min: 60, max: 160, step: 5 },
  brightness: { min: 60, max: 160, step: 5 },
  caustic: { min: 50, max: 180, step: 5 },
} as const;

export const DESIGN_WIDTH = 960;
/** The approved wordmark viewBox is 387 × 49; preserve its proportions exactly. */
export const WORDMARK_VIEWBOX = { width: 387, height: 49 } as const;
export const DESIGN_HEIGHT = (DESIGN_WIDTH * WORDMARK_VIEWBOX.height) / WORDMARK_VIEWBOX.width;

/** Reference palette, in ascending light order. */
export const REFERENCE_PALETTE = [
  "#124251",
  "#1c758a",
  "#309eaf",
  "#64cbd5",
  "#a4f5ed",
  "#e2ffff",
] as const;

/**
 * Treatment C is the same material and the same motion. Only the high-end
 * caustic colour is pushed towards approved paper white, and network ridges gain
 * a little light so they separate from the cyan fish behind the mark.
 */
export const PAPER_PALETTE = [
  "#124251",
  "#1c758a",
  "#309eaf",
  "#6fd4dc",
  "#c7fbf6",
  "#f4f1ea",
] as const;

export const PAPER_WHITE_LIFT = 0.56;

export type AquaticPoint = {
  x: number;
  y: number;
  /** Reference spatial phase coefficients, precomputed once. */
  p: number;
  q: number;
  r: number;
  /** Reference deterministic jitter / light variation. */
  j: number;
  /** Arrival ordering field (0 first, 1 last). */
  order: number;
};

export type WordmarkMask = {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  /** Mask pixels per material design unit. */
  scale: number;
};

export type AquaticSettings = {
  treatment: AquaticTreatment;
  strength: number;
  brightness: number;
  caustic: number;
  paperWhite: number;
};

const MASK_SCALE = 2;
const ALPHA_THRESHOLD = 140;
const REFERENCE_GRID = 3;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function settingsFromControls(
  treatment: AquaticTreatment,
  controls: AquaticControls,
): AquaticSettings {
  return {
    treatment,
    strength: clamp(controls.water / 100, 0, 1),
    brightness: clamp(controls.brightness / 100, 0.4, 2),
    caustic: clamp(controls.caustic / 100, 0.3, 2.6),
    paperWhite: treatment === "C" ? PAPER_WHITE_LIFT : 0,
  };
}

/**
 * Rasterise the exact approved wordmark SVG once at high resolution and read
 * its alpha channel. The SVG is supplied as a data URL derived byte-for-byte
 * from the approved asset; its geometry is never redrawn.
 */
export async function loadWordmarkMask(maskUrl: string): Promise<WordmarkMask> {
  const image = new Image();
  image.decoding = "async";
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("The approved wordmark asset could not be rasterised."));
    image.src = maskUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(DESIGN_WIDTH * MASK_SCALE);
  canvas.height = Math.round(DESIGN_HEIGHT * MASK_SCALE);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("A 2D mask canvas is unavailable.");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  return {
    data: pixels.data,
    width: canvas.width,
    height: canvas.height,
    scale: canvas.width / DESIGN_WIDTH,
  };
}

/**
 * Extract the deterministic point cloud from the wordmark mask.
 *
 * Reference behaviour retained:
 *  - 3 px sampling grid at density 1.0, ±1 px jitter;
 *  - alpha > 140 acceptance on the rasterised mask;
 *  - LCG PRNG seeded 123456, with the per-point light jitter drawn after
 *    acceptance exactly in the reference order;
 *  - phase coefficients p, q, r precomputed from the point position.
 *
 * Density changes only the sampling grid, so the material's spatial structure
 * and wave field stay fixed while point detail scales continuously.
 */
export function extractPoints(mask: WordmarkMask, densityPercent: number): AquaticPoint[] {
  const density = clamp(densityPercent / 100, 0.5, 1.8);
  const step = REFERENCE_GRID / Math.sqrt(density);
  const points: AquaticPoint[] = [];
  let seed = 123456;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = 0; y < DESIGN_HEIGHT; y += step) {
    for (let x = 0; x < DESIGN_WIDTH; x += step) {
      const px = x + random() * 2 - 1;
      const py = y + random() * 2 - 1;
      const mx = Math.floor(px * mask.scale);
      const my = Math.floor(py * mask.scale);
      if (mx < 0 || my < 0 || mx >= mask.width || my >= mask.height) continue;
      if (mask.data[(my * mask.width + mx) * 4 + 3] <= ALPHA_THRESHOLD) continue;
      const j = random();
      // Arrival is a soft bloom from the centre of the mark with a slow
      // cross-field wave and point jitter. It deliberately avoids a left-to-right
      // wipe or per-letter typing rhythm: patches of the whole wordmark light up
      // together, then settle into the exact mask.
      const nx = px / DESIGN_WIDTH;
      const ny = py / DESIGN_HEIGHT;
      const radial = Math.abs(nx - 0.5) * 1.6;
      const wave = 0.5 + 0.5 * Math.sin((nx * 1.45 + ny * 0.95) * Math.PI * 2 + 0.6);
      const order = clamp(0.42 * radial + 0.32 * wave + 0.26 * j, 0, 1);
      points.push({
        x: px,
        y: py,
        p: px * 0.036 + py * 0.023,
        q: -px * 0.019 + py * 0.042,
        r: px * 0.011 - py * 0.052,
        j,
        order,
      });
    }
  }
  return points;
}

const TAU = Math.PI * 2;
const BIN_COUNT = 6;

type DrawOptions = {
  time: number;
  /** 0 → not yet emerged, 1 → resting. */
  arrival: number;
  /** 0 → resting, 1 → fully thinned into the scroll current. */
  exit: number;
  settings: AquaticSettings;
  scaleX: number;
  scaleY: number;
  /** Minimum device-pixel radius for small viewports; 0 disables the floor. */
  minRadius: number;
  dpr: number;
};

/**
 * Reusable renderer. All per-frame storage is preallocated typed arrays; the
 * hot loop allocates no point objects or palette arrays.
 */
export class AquaticMaterial {
  private points: AquaticPoint[] = [];
  private count = 0;
  private binIndices: Int32Array[] = Array.from({ length: BIN_COUNT }, () => new Int32Array(0));
  private binCounts = new Int32Array(BIN_COUNT);
  private xs = new Float32Array(0);
  private ys = new Float32Array(0);
  private rs = new Float32Array(0);
  private g1x = new Float32Array(0);
  private g1y = new Float32Array(0);
  private g2x = new Float32Array(0);
  private g2y = new Float32Array(0);
  private g3x = new Float32Array(0);
  private g3y = new Float32Array(0);

  setPoints(points: AquaticPoint[]) {
    this.points = points;
    this.count = points.length;
    for (let bin = 0; bin < BIN_COUNT; bin += 1) {
      this.binIndices[bin] = new Int32Array(points.length);
    }
    this.xs = new Float32Array(points.length);
    this.ys = new Float32Array(points.length);
    this.rs = new Float32Array(points.length);
    this.g1x = new Float32Array(points.length);
    this.g1y = new Float32Array(points.length);
    this.g2x = new Float32Array(points.length);
    this.g2y = new Float32Array(points.length);
    this.g3x = new Float32Array(points.length);
    this.g3y = new Float32Array(points.length);
  }

  get pointCount() {
    return this.count;
  }

  /**
   * Draw one transparent frame. This is the reference `draw()` body with the
   * same equations and coefficients, extended only by the arrival and scroll
   * exit states, which are inert at arrival=1 / exit=0.
   */
  draw(ctx: CanvasRenderingContext2D, options: DrawOptions) {
    const { time, arrival, exit, settings, scaleX, scaleY, minRadius } = options;
    const { strength, brightness, caustic, paperWhite, treatment } = settings;
    const palette = treatment === "C" ? PAPER_PALETTE : REFERENCE_PALETTE;
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    ctx.clearRect(0, 0, width, height);

    if (this.count === 0) return;

    const arrivalActive = arrival < 0.999;
    const exitActive = exit > 0.001;
    const radiusScale = (scaleX + scaleY) / 2;
    const networkExponent = 5 * caustic;
    const skipBelowJ = exitActive ? exit * 0.3 : 0;
    const trailThinning = 1 - 0.35 * exit;
    const counts = this.binCounts;
    counts.fill(0);

    for (let index = 0; index < this.count; index += 1) {
      const point = this.points[index];

      if (exitActive && point.j < skipBelowJ) continue;

      let local = 1;
      let arrivalOffsetX = 0;
      let arrivalOffsetY = 0;
      if (arrivalActive) {
        const u = clamp((arrival - point.order * 0.72) / 0.28, 0, 1);
        local = u * u * (3 - 2 * u);
        if (local < 0.025) continue;
        const drift = (1 - local) * 18;
        arrivalOffsetX = drift * (0.68 * Math.cos(point.p * 0.75 + point.q * 0.4) - 0.18);
        arrivalOffsetY = drift * (0.55 * Math.sin(point.q * 0.9 - point.p * 0.25) + 0.12);
      }

      // Reference wave field: three coherent phases, not a fluid simulation.
      const a = point.p + time * 0.72;
      const b = point.q - time * 0.91;
      const d = point.r + time * 0.43;
      const wa = Math.sin(a);
      const wb = Math.sin(b);
      const wd = Math.sin(d);
      const sx = Math.cos(a);
      const sy = Math.cos(b);
      const sz = Math.cos(d);

      const xx = 1 - strength * (0.65 * wa + 0.24 * wb + 0.08 * wd);
      const yy = 1 - strength * (0.24 * wa + 0.7 * wb + 0.32 * wd);
      const xy = strength * (0.38 * wa - 0.39 * wb + 0.14 * wd);
      const focus = 1 / (0.25 + Math.abs(xx * yy - xy * xy));

      const rawNetwork = Math.max(
        0,
        1 - Math.abs(Math.sin(a + wb * 0.95) * Math.cos(d + wa * 0.65)),
      );
      const network = Math.pow(rawNetwork, networkExponent);

      let light = Math.min(1, 0.17 + focus * 0.2 + network * 0.31 + point.j * 0.08);
      if (paperWhite > 0) {
        // C only: lift caustic network ridges into paper-white bins.
        light = Math.min(1, light + paperWhite * network * 0.42);
      }
      light = Math.min(1, light * brightness);

      let bin = Math.floor(light * 6);
      if (bin < 0) bin = 0;
      else if (bin > 5) bin = 5;

      // Reference position and radius, scaled to device pixels.
      const baseX = point.x + strength * 2.7 * (sx * 0.7 - sy * 0.45 + sz * 0.2);
      const baseY = point.y + strength * 2.7 * (sx * 0.45 + sy * 0.8 - sz * 0.7);
      const x = (baseX + arrivalOffsetX) * scaleX;
      const y = (baseY + arrivalOffsetY) * scaleY;
      let radius = (0.67 + light * 0.92) * radiusScale * local;
      if (exitActive) radius *= trailThinning;
      if (minRadius > 0 && radius < minRadius) radius = minRadius;

      this.xs[index] = x;
      this.ys[index] = y;
      this.rs[index] = radius;

      if (exitActive) {
        // Coherent current: both direction and length are smooth functions of
        // the same spatial phases, so neighbouring points trail together.
        const dx = sx * 0.8 - sy * 0.25 + sz * 0.1;
        const dy = sx * 0.18 + sy * 0.65 - sz * 0.55;
        const magnitude = Math.sqrt(dx * dx + dy * dy) || 1;
        const length =
          exit * (58 + 72 * (0.5 + 0.5 * Math.sin(point.p * 0.55 + point.q * 0.8 + 0.4)));
        const tx = (dx / magnitude) * length * scaleX;
        const ty = (dy / magnitude) * length * scaleY;
        this.g1x[index] = x + tx * 0.34;
        this.g1y[index] = y + ty * 0.34;
        this.g2x[index] = x + tx * 0.68;
        this.g2y[index] = y + ty * 0.68;
        this.g3x[index] = x + tx;
        this.g3y[index] = y + ty;
      }

      const binCount = counts[bin];
      this.binIndices[bin][binCount] = index;
      counts[bin] = binCount + 1;
    }

    // Scroll exit only: smaller satellite points ahead of each main point.
    if (exitActive) {
      ctx.globalAlpha = 0.58;
      for (let bin = 0; bin < BIN_COUNT; bin += 1) {
        const binCount = counts[bin];
        if (binCount === 0) continue;
        const indices = this.binIndices[bin];
        ctx.fillStyle = palette[bin];
        ctx.beginPath();
        for (let k = 0; k < binCount; k += 1) {
          const i = indices[k];
          const r = this.rs[i];
          const r1 = Math.max(0.4, r * 0.62);
          const r2 = Math.max(0.32, r * 0.42);
          const r3 = Math.max(0.24, r * 0.26);
          ctx.moveTo(this.g1x[i] + r1, this.g1y[i]);
          ctx.arc(this.g1x[i], this.g1y[i], r1, 0, TAU);
          ctx.moveTo(this.g2x[i] + r2, this.g2y[i]);
          ctx.arc(this.g2x[i], this.g2y[i], r2, 0, TAU);
          ctx.moveTo(this.g3x[i] + r3, this.g3y[i]);
          ctx.arc(this.g3x[i], this.g3y[i], r3, 0, TAU);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Main luminous points, grouped into the reference's six colour bins.
    for (let bin = 0; bin < BIN_COUNT; bin += 1) {
      const binCount = counts[bin];
      if (binCount === 0) continue;
      const indices = this.binIndices[bin];
      ctx.fillStyle = palette[bin];
      ctx.beginPath();
      for (let k = 0; k < binCount; k += 1) {
        const i = indices[k];
        const r = this.rs[i];
        ctx.moveTo(this.xs[i] + r, this.ys[i]);
        ctx.arc(this.xs[i], this.ys[i], r, 0, TAU);
      }
      ctx.fill();
    }
  }
}
