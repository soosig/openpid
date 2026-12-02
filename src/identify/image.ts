/* Image processing for the symbol identifier. Everything here works on plain arrays, so it runs the same in the
   browser and in unit tests:
     photo or scan → ink mask → pipe stubs and specks removed → cropped, scaled to a fixed grid → thinned to
     one-pixel lines → distance map.
   Templates (the site's own symbols) and the visitor's picture go through the same steps, so they can be compared. */

/** A binary image: 1 = ink, 0 = paper. */
export interface Bitmap { w: number; h: number; d: Uint8Array }
export interface Box { x0: number; y0: number; x1: number; y1: number } // inclusive

export const bitmap = (w: number, h: number): Bitmap => ({ w, h, d: new Uint8Array(w * h) });
export const inkCount = (b: Bitmap) => { let n = 0; for (const v of b.d) n += v; return n; };

/** Lightness 0–255 of each pixel, with transparent areas treated as white paper. */
export function lightness(img: { width: number; height: number; data: Uint8ClampedArray | Uint8Array }): Float32Array {
  const { width: w, height: h, data } = img, out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3] / 255;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    out[i] = 255 - a * (255 - lum);
  }
  return out;
}

/** Otsu's threshold of a lightness image. */
export function otsu(L: Float32Array): number {
  const hist = new Float64Array(256);
  for (const v of L) hist[Math.max(0, Math.min(255, v | 0))]++;
  const total = L.length; let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0, wB = 0, best = 0, t = 128;
  for (let i = 0; i < 256; i++) {
    wB += hist[i]; if (!wB) continue;
    const wF = total - wB; if (!wF) break;
    sumB += i * hist[i];
    const mB = sumB / wB, mF = (sum - sumB) / wF, between = wB * wF * (mB - mF) ** 2;
    if (between > best) { best = between; t = i; }
  }
  return t;
}

/** Ink mask. A pixel is ink when it is darker than the global (Otsu) threshold and either clearly darker than its
    surroundings or very dark. The local test ignores shadows and uneven lighting in photos; the "very dark" test
    keeps solid fills, whose middles look like background to a local test. */
export function binarize(L: Float32Array, w: number, h: number): Bitmap {
  const out = bitmap(w, h);
  let min = 255, max = 0; for (const v of L) { if (v < min) min = v; if (v > max) max = v; }
  if (max - min < 24) return out; // a blank or uniform picture
  const T = otsu(L), dark = min + 0.45 * (T - min);
  // integral image for local means
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += L[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
  const r = Math.max(6, Math.round(Math.max(w, h) / 20)), C = Math.max(8, 0.12 * (max - min));
  for (let y = 0; y < h; y++) {
    const ya = Math.max(0, y - r), yb = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const v = L[y * w + x]; if (v > T) continue; // Otsu: values up to T are the dark class
      const xa = Math.max(0, x - r), xb = Math.min(w, x + r + 1);
      const mean = (I[yb * (w + 1) + xb] - I[ya * (w + 1) + xb] - I[yb * (w + 1) + xa] + I[ya * (w + 1) + xa]) / ((yb - ya) * (xb - xa));
      if (v < mean - C || v <= dark) out.d[y * w + x] = 1;
    }
  }
  return out;
}

/** Connected ink components (8-connected): a label per pixel (0 = paper) and each component's size and box. */
export function components(b: Bitmap) {
  const { w, h, d } = b, label = new Int32Array(w * h), stats: { n: number; box: Box }[] = [{ n: 0, box: { x0: 0, y0: 0, x1: -1, y1: -1 } }];
  const stack: number[] = [];
  for (let i = 0; i < w * h; i++) {
    if (!d[i] || label[i]) continue;
    const id = stats.length, box = { x0: w, y0: h, x1: -1, y1: -1 }; let n = 0;
    label[i] = id; stack.push(i);
    while (stack.length) {
      const p = stack.pop()!, x = p % w, y = (p - x) / w; n++;
      if (x < box.x0) box.x0 = x; if (x > box.x1) box.x1 = x; if (y < box.y0) box.y0 = y; if (y > box.y1) box.y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx; if (d[q] && !label[q]) { label[q] = id; stack.push(q); }
      }
    }
    stats.push({ n, box });
  }
  return { label, stats };
}

export function boundingBox(b: Bitmap): Box | null {
  let x0 = b.w, y0 = b.h, x1 = -1, y1 = -1;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

export function crop(b: Bitmap, box: Box): Bitmap {
  const w = box.x1 - box.x0 + 1, h = box.y1 - box.y0 + 1, out = bitmap(w, h);
  for (let y = 0; y < h; y++) out.d.set(b.d.subarray((y + box.y0) * b.w + box.x0, (y + box.y0) * b.w + box.x0 + w), y * w);
  return out;
}

/** Rotate a quarter turn clockwise. */
export function rotate90(b: Bitmap): Bitmap {
  const out = bitmap(b.h, b.w);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) out.d[x * b.h + (b.h - 1 - y)] = b.d[y * b.w + x];
  return out;
}

/** Remove thin straight lines that run in from the left edge (pipes and signal lines leading to the symbol),
    stopping where the line meets something wider than itself. */
function trimFromLeft(b: Bitmap, maxThick: number): void {
  const { w, h, d } = b, at = (x: number, y: number) => (y >= 0 && y < h && d[y * w + x] === 1);
  let y = 0;
  while (y < h) {
    if (!at(0, y)) { y++; continue; }
    let y1 = y; while (y1 + 1 < h && at(0, y1 + 1)) y1++;
    if (y1 - y + 1 <= maxThick) {
      let top = y, bot = y1;
      for (let x = 0; x < w; x++) {
        // the run of ink in this column that overlaps the current band
        let a = -1; for (let yy = Math.max(0, top - 1); yy <= Math.min(h - 1, bot + 1); yy++) if (at(x, yy)) { a = yy; break; }
        if (a < 0) break;
        let ra = a, rb = a; while (at(x, ra - 1)) ra--; while (at(x, rb + 1)) rb++;
        if (rb - ra + 1 > maxThick || ra < top - 1 || rb > bot + 1) break; // reached the symbol
        for (let yy = ra; yy <= rb; yy++) d[yy * w + x] = 0;
        top = ra; bot = rb;
      }
    }
    y = y1 + 1;
  }
}

/** Remove lines running in from all four edges. (The matcher also keeps the untrimmed picture, for symbols that
    are themselves lines.) */
export function trimEdgeLines(b: Bitmap, maxThick = Math.max(3, Math.round(Math.min(b.w, b.h) * 0.25))): Bitmap {
  let r: Bitmap = { w: b.w, h: b.h, d: b.d.slice() };
  for (let k = 0; k < 4; k++) { trimFromLeft(r, maxThick); r = rotate90(r); }
  return r;
}

/** Remove a straight line that runs right through the picture from edge to edge (a pipe drawn continuously under
    an inline valve or fitting), keeping the pixels where other strokes cross it. Null when there is no such line. */
function eraseThroughRows(b: Bitmap): Bitmap | null {
  const { w, h, d } = b, maxThick = Math.max(3, Math.round(h * 0.35)); let found = false; const out = d.slice();
  const row = (y: number) => { let n = 0; for (let x = 0; x < w; x++) n += d[y * w + x]; return n; };
  for (let y = 0; y < h; y++) {
    if (row(y) < 0.85 * w || !d[y * w] || !d[y * w + w - 1]) continue;
    let y1 = y; while (y1 + 1 < h && row(y1 + 1) >= 0.85 * w) y1++;
    if (y1 - y + 1 <= maxThick) {
      found = true;
      for (let x = 0; x < w; x++) {
        const above = y > 0 && d[(y - 1) * w + x], below = y1 < h - 1 && d[(y1 + 1) * w + x];
        if (!above && !below) for (let yy = y; yy <= y1; yy++) out[yy * w + x] = 0;
      }
    }
    y = y1;
  }
  return found ? { w, h, d: out } : null;
}

/** The picture with any edge-to-edge horizontal or vertical line removed, or null when there is none. */
export function eraseThroughLines(b: Bitmap): Bitmap | null {
  const a = eraseThroughRows(b) ?? b;
  const r = rotate90(a), c = eraseThroughRows(r);
  if (!c && a === b) return null;
  const back = rotate90(rotate90(rotate90(c ?? r)));
  return inkCount(back) < 0.05 * inkCount(b) ? null : back;
}

/** Drop everything that is not part of the symbol:
    - specks;
    - parts of neighbouring symbols cut by the edge of the picture;
    - lines of text outside the symbol, such as a tag or a label (two or more marks of similar height in a row);
    - other small marks outside the symbol's box.
    Marks centred within the symbol's box are kept (a valve's seat dot, the letters in a bubble), as are separate
    parts of a comparable size. */
export function clean(b: Bitmap): Bitmap {
  const { label, stats } = components(b);
  if (stats.length <= 1) return b;
  let main = 1; for (let i = 2; i < stats.length; i++) if (stats[i].n > stats[main].n) main = i;
  const M = stats[main], mb = M.box, mw = mb.x1 - mb.x0 + 1, mh = mb.y1 - mb.y0 + 1;
  const total = stats.reduce((a, s) => a + s.n, 0), keep = new Uint8Array(stats.length);
  const H = (i: number) => stats[i].box.y1 - stats[i].box.y0 + 1, W = (i: number) => stats[i].box.x1 - stats[i].box.x0 + 1;
  const outside: number[] = [];
  for (let i = 1; i < stats.length; i++) {
    const s = stats[i]; if (i !== main && s.n < Math.max(3, total * 0.002)) continue;
    const cx = (s.box.x0 + s.box.x1) / 2, cy = (s.box.y0 + s.box.y1) / 2;
    if (i === main || (cx >= mb.x0 - 1 && cx <= mb.x1 + 1 && cy >= mb.y0 - 1 && cy <= mb.y1 + 1)) { keep[i] = 1; continue; }
    // a piece cut by the edge of the picture, smaller than the symbol and set apart from it, is part of a
    // neighbouring symbol
    const gap = Math.max(0, s.box.x0 - mb.x1, mb.x0 - s.box.x1, s.box.y0 - mb.y1, mb.y0 - s.box.y1);
    const cut = (s.box.x0 === 0 || s.box.y0 === 0 || s.box.x1 === b.w - 1 || s.box.y1 === b.h - 1) && s.n < 0.5 * M.n && gap > 0.08 * Math.max(b.w, b.h);
    if (!cut && (H(i) >= 0.6 * mh || W(i) >= 0.6 * mw)) { keep[i] = 1; outside.push(i); }
  }
  // a large part clear of the symbol's box that sits in a row with similar marks is text, not symbol
  for (const i of outside) {
    const a = stats[i].box;
    if (a.x0 <= mb.x1 && a.x1 >= mb.x0 && a.y0 <= mb.y1 && a.y1 >= mb.y0) continue; // overlaps the symbol's box
    const rowmates = stats.some((s, j) => j !== i && j !== main && j > 0 && s.n >= 3 && Math.abs(H(j) - H(i)) <= 0.5 * Math.max(H(i), H(j))
      && Math.min(a.y1, s.box.y1) - Math.max(a.y0, s.box.y0) >= 0.6 * Math.min(H(i), H(j))
      && Math.max(s.box.x0 - a.x1, a.x0 - s.box.x1) <= 1.5 * Math.max(H(i), H(j)));
    if (rowmates && W(i) <= 3 * H(i)) keep[i] = 0;
  }
  const out = bitmap(b.w, b.h);
  for (let i = 0; i < out.d.length; i++) if (label[i] && keep[label[i]]) out.d[i] = 1;
  return out;
}

/** Split off the marks enclosed by the outline of the largest shape, such as the tag letters inside an instrument
    bubble. Returns the outline (with any flat dashes, which are part of the symbol) and the enclosed marks. */
export function splitEnclosed(b: Bitmap): { outline: Bitmap; enclosed: Bitmap } {
  const { label, stats } = components(b);
  const out = { outline: { w: b.w, h: b.h, d: b.d.slice() }, enclosed: bitmap(b.w, b.h) };
  if (stats.length <= 2) return out;
  let main = 1; for (let i = 2; i < stats.length; i++) if (stats[i].n > stats[main].n) main = i;
  // paper reachable from the edge without crossing the main shape
  const { w, h } = b, outside = new Uint8Array(w * h), q: number[] = [];
  const push = (i: number) => { if (!outside[i] && label[i] !== main) { outside[i] = 1; q.push(i); } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (q.length) {
    const p = q.pop()!, x = p % w, y = (p - x) / w;
    if (x > 0) push(p - 1); if (x < w - 1) push(p + 1); if (y > 0) push(p - w); if (y < h - 1) push(p + w);
  }
  const inHole = new Float64Array(stats.length);
  for (let i = 0; i < w * h; i++) if (label[i] && label[i] !== main && !outside[i]) inHole[label[i]]++;
  // flat horizontal marks (the dashes of a "behind the panel" line) belong to the outline, not to the text
  const mainH = stats[main].box.y1 - stats[main].box.y0 + 1;
  const isText = stats.map((s, c) => {
    const bw = s.box.x1 - s.box.x0 + 1, bh = s.box.y1 - s.box.y0 + 1;
    return c > 0 && c !== main && inHole[c] >= 0.9 * s.n && !(bh <= Math.max(2, 0.07 * mainH) && bw >= 2.5 * bh);
  });
  for (let i = 0; i < w * h; i++) if (isText[label[i]]) { out.outline.d[i] = 0; out.enclosed.d[i] = 1; }
  return out;
}

/** Crop to the ink and scale into an n × n grid (keeping proportions, centred, with a margin). Shrinking keeps any
    ink in each cell, so thin lines survive. */
export function normalize(b: Bitmap, n = 64, margin = 4): Bitmap {
  const out = bitmap(n, n), box = boundingBox(b);
  if (!box) return out;
  const bw = box.x1 - box.x0 + 1, bh = box.y1 - box.y0 + 1, s = (n - 2 * margin) / Math.max(bw, bh);
  const tw = Math.max(1, Math.round(bw * s)), th = Math.max(1, Math.round(bh * s)), ox = Math.floor((n - tw) / 2), oy = Math.floor((n - th) / 2);
  for (let ty = 0; ty < th; ty++) {
    const sy0 = box.y0 + Math.floor(ty / s), sy1 = Math.max(sy0, box.y0 + Math.min(bh, Math.ceil((ty + 1) / s)) - 1);
    for (let tx = 0; tx < tw; tx++) {
      const sx0 = box.x0 + Math.floor(tx / s), sx1 = Math.max(sx0, box.x0 + Math.min(bw, Math.ceil((tx + 1) / s)) - 1);
      let ink = 0;
      for (let sy = sy0; sy <= sy1 && !ink; sy++) for (let sx = sx0; sx <= sx1; sx++) if (b.d[sy * b.w + sx]) { ink = 1; break; }
      out.d[(oy + ty) * n + ox + tx] = ink;
    }
  }
  return out;
}

/** Thin every line to one pixel (Zhang–Suen), so line weight no longer matters. */
export function thin(b: Bitmap): Bitmap {
  const { w, h } = b, d = b.d.slice(), del: number[] = [];
  const P = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]);
  for (let changed = true, pass = 0; changed && pass < 100; pass++) {
    changed = false;
    for (const step of [0, 1]) {
      del.length = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!d[y * w + x]) continue;
        const p2 = P(x, y - 1), p3 = P(x + 1, y - 1), p4 = P(x + 1, y), p5 = P(x + 1, y + 1), p6 = P(x, y + 1), p7 = P(x - 1, y + 1), p8 = P(x - 1, y), p9 = P(x - 1, y - 1);
        const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9; if (B < 2 || B > 6) continue;
        const seq = [p2, p3, p4, p5, p6, p7, p8, p9, p2]; let A = 0; for (let i = 0; i < 8; i++) if (!seq[i] && seq[i + 1]) A++;
        if (A !== 1) continue;
        if (step === 0 ? (p2 * p4 * p6 || p4 * p6 * p8) : (p2 * p4 * p8 || p2 * p6 * p8)) continue;
        del.push(y * w + x);
      }
      if (del.length) { changed = true; for (const i of del) d[i] = 0; }
    }
  }
  return { w, h, d };
}

/** Distance from every pixel to the nearest ink pixel, in pixels (two-pass 3-4 chamfer, close to Euclidean). */
export function distanceMap(b: Bitmap): Float32Array {
  const { w, h } = b, INF = 1e6, D = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) D[i] = b.d[i] ? 0 : INF;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let v = D[i];
    if (x > 0) v = Math.min(v, D[i - 1] + 3);
    if (y > 0) { v = Math.min(v, D[i - w] + 3); if (x > 0) v = Math.min(v, D[i - w - 1] + 4); if (x < w - 1) v = Math.min(v, D[i - w + 1] + 4); }
    D[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; let v = D[i];
    if (x < w - 1) v = Math.min(v, D[i + 1] + 3);
    if (y < h - 1) { v = Math.min(v, D[i + w] + 3); if (x < w - 1) v = Math.min(v, D[i + w + 1] + 4); if (x > 0) v = Math.min(v, D[i + w - 1] + 4); }
    D[i] = v;
  }
  for (let i = 0; i < w * h; i++) D[i] /= 3;
  return D;
}

/** The eight ways a symbol can appear on a drawing: four quarter turns, each optionally mirrored. Maps a point of an
    n × n grid to where it lands after the transform. */
export const ORIENTATIONS = 8;
export function orient(o: number, x: number, y: number, n: number): [number, number] {
  const m = n - 1;
  if (o >= 4) x = m - x; // mirror first
  switch (o & 3) {
    case 1: return [m - y, x];
    case 2: return [m - x, m - y];
    case 3: return [y, m - x];
    default: return [x, y];
  }
}
export const ORIENTATION_NAMES = ['as drawn', 'turned 90°', 'turned 180°', 'turned 270°', 'mirrored', 'mirrored, turned 90°', 'mirrored, turned 180°', 'mirrored, turned 270°'];

/** Ink pixels as a flat list of x, y pairs. */
export function points(b: Bitmap): Uint8Array {
  const pts: number[] = [];
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) pts.push(x, y);
  return Uint8Array.from(pts);
}
