/* Shape matching. A picture and every template are reduced to one-pixel lines on a 64 × 64 grid (image.ts); two
   shapes are compared by how far each one's lines lie from the other's (a symmetric, capped chamfer distance),
   trying all eight orientations. Lower is better; 0 means the lines coincide. */
import {
  boundingBox, binarize, clean, crop, distanceMap, eraseThroughLines, inkCount, lightness, normalize, ORIENTATIONS, orient, points, splitEnclosed, thin, trimEdgeLines,
  type Bitmap, type Box,
} from './image.ts';

export const GRID = 80;
const CAP = 5; // px: beyond this, a stray line costs the same however far away it is

export interface Shape { pts: Uint8Array; dist: Float32Array; grid: Bitmap }
export interface Variant {
  full: Shape;              // everything that was kept
  outline: Shape | null;    // the largest shape without the marks it encloses (set when there are such marks)
}
export interface Prepared {
  variants: Variant[];      // as cropped, and with lines running in from the picture's edges removed
  enclosed: Bitmap | null;  // marks enclosed by the outline, at the picture's resolution: e.g. a bubble's tag letters
  box: Box;                 // where the symbol is in the picture
  crop: Bitmap;             // the cleaned ink of the symbol, at the picture's resolution
}

function shapeOf(b: Bitmap): Shape {
  const grid = thin(normalize(b, GRID, 4));
  return { pts: points(grid), dist: distanceMap(grid), grid };
}

function variantOf(b: Bitmap): { v: Variant; c: Bitmap; box: Box; enclosed: Bitmap | null } | null {
  const box = boundingBox(b); if (!box) return null;
  const c = crop(b, box), { outline, enclosed } = splitEnclosed(c), has = enclosed.d.some(x => x);
  return { v: { full: shapeOf(c), outline: has ? shapeOf(outline) : null }, c, box, enclosed: has ? enclosed : null };
}

/** Turn a picture (or a rendered template) into shapes ready for matching. Null when it holds no ink.
    Up to three readings are kept: the picture as cropped; with thin lines running in from its edges removed (pipes
    and signal lines leading to the symbol); and with a pipe drawn straight through the symbol removed. The
    best-matching reading counts, so a symbol whose own lines reach the edge of a tight crop is not cut short. */
export function prepare(img: { width: number; height: number; data: Uint8ClampedArray | Uint8Array }): Prepared | null {
  const ink = clean(binarize(lightness(img), img.width, img.height));
  const a = variantOf(ink); if (!a) return null;
  const trimmed = clean(trimEdgeLines(ink));
  const b = inkCount(trimmed) !== inkCount(ink) ? variantOf(trimmed) : null;
  const through = eraseThroughLines(ink), c = through ? variantOf(clean(trimEdgeLines(through))) : null;
  const main = b ?? a, variants = [a, b, c].filter((x): x is NonNullable<typeof x> => !!x).map(x => x.v);
  return { variants, enclosed: main.enclosed, box: main.box, crop: main.c };
}

/* index maps for the eight orientations, and their inverses (mirrored ones are their own inverse) */
const MAPS: Uint16Array[] = Array.from({ length: ORIENTATIONS }, (_, o) => {
  const m = new Uint16Array(GRID * GRID);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const [u, v] = orient(o, x, y, GRID); m[y * GRID + x] = v * GRID + u; }
  return m;
});
const INVERSE = [0, 3, 2, 1, 4, 5, 6, 7];

/** Distance between two shapes with the template in orientation o (pixels, 0 = identical). */
export function distance(q: Shape, t: Shape, o: number): number {
  if (!q.pts.length || !t.pts.length) return CAP;
  const toT = MAPS[INVERSE[o]], toQ = MAPS[o];
  let a = 0; for (let i = 0; i < q.pts.length; i += 2) a += Math.min(CAP, t.dist[toT[q.pts[i + 1] * GRID + q.pts[i]]]);
  let b = 0; for (let i = 0; i < t.pts.length; i += 2) b += Math.min(CAP, q.dist[toQ[t.pts[i + 1] * GRID + t.pts[i]]]);
  return 0.5 * (a / (q.pts.length / 2) + b / (t.pts.length / 2));
}

export function bestOrientation(q: Shape, t: Shape) {
  let best = Infinity, o = 0;
  for (let k = 0; k < ORIENTATIONS; k++) { const d = distance(q, t, k); if (d < best) { best = d; o = k; } }
  return { d: best, o };
}

export interface Candidate<T> { item: T; d: number; o: number }

/** Rank templates against a prepared picture. Bubble templates are compared with the outline alone (the tag
    letters inside differ on every instrument); all others with everything that was kept. */
export function rank<T extends { shape: Shape; bubble?: boolean }>(p: Prepared, templates: T[]): Candidate<T>[] {
  return templates.map(t => {
    let best = { d: Infinity, o: 0 };
    for (const v of p.variants) {
      const r = bestOrientation(t.bubble && v.outline ? v.outline : v.full, t.shape);
      if (r.d < best.d) best = r;
    }
    return { item: t, ...best };
  }).sort((a, b) => a.d - b.d);
}

/** How closely a distance matches, in words. Thresholds were set by matching perturbed renders and crops of the
    practice drawing against the library (see e2e/identify.spec.ts). */
export const strength = (d: number) => (d <= 0.9 ? 'Close match' : d <= 1.6 ? 'Possible match' : 'Weak match');
