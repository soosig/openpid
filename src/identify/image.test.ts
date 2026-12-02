import { describe, expect, test } from 'vitest';
import {
  binarize, bitmap, boundingBox, clean, components, distanceMap, eraseThroughLines, inkCount, lightness, normalize, orient, ORIENTATIONS,
  rotate90, splitEnclosed, thin, trimEdgeLines, type Bitmap,
} from './image.ts';
import { bestOrientation, distance, GRID, prepare } from './match.ts';

/** Draw filled rectangles (x, y, w, h) as ink. */
function draw(w: number, h: number, rects: number[][]): Bitmap {
  const b = bitmap(w, h);
  for (const [x, y, rw, rh] of rects) for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) b.d[yy * w + xx] = 1;
  return b;
}
/** A box outline with the given line weight. */
const outline = (x: number, y: number, w: number, h: number, t = 2) => [[x, y, w, t], [x, y + h - t, w, t], [x, y, t, h], [x + w - t, y, t, h]];
/** Ink as an RGBA picture (dark ink on white paper). */
function picture(b: Bitmap, ink = 20, paper = 245) {
  const data = new Uint8ClampedArray(b.w * b.h * 4);
  for (let i = 0; i < b.w * b.h; i++) { const v = b.d[i] ? ink : paper; data.set([v, v, v, 255], i * 4); }
  return { width: b.w, height: b.h, data };
}
const at = (b: Bitmap, x: number, y: number) => b.d[y * b.w + x];

describe('turning a picture into ink', () => {
  test('dark lines on light paper become ink, paper does not', () => {
    const b = draw(60, 40, [[10, 18, 40, 3]]), out = binarize(lightness(picture(b)), 60, 40);
    expect(inkCount(out)).toBe(inkCount(b));
  });
  test('a blank or uniform picture has no ink', () => {
    expect(inkCount(binarize(lightness(picture(bitmap(30, 30))), 30, 30))).toBe(0);
  });
  test('uneven lighting is not mistaken for ink', () => {
    const b = draw(120, 60, [[10, 28, 100, 3]]), img = picture(b);
    for (let y = 0; y < 60; y++) for (let x = 0; x < 120; x++) if (!at(b, x, y)) { const v = 245 - x; img.data.set([v, v, v], (y * 120 + x) * 4); }
    const out = binarize(lightness(img), 120, 60);
    expect(inkCount(out)).toBeLessThanOrEqual(inkCount(b) + 10);
    expect(at(out, 60, 29)).toBe(1);
  });
  test('transparent areas count as white paper', () => {
    const data = new Uint8ClampedArray(20 * 20 * 4); // fully transparent black
    expect(inkCount(binarize(lightness({ width: 20, height: 20, data }), 20, 20))).toBe(0);
  });
});

describe('cleaning up the ink', () => {
  test('a pipe running in from the edge is removed up to the symbol', () => {
    const b = draw(100, 60, [...outline(40, 10, 40, 40), [0, 29, 40, 3]]);
    const out = trimEdgeLines(b);
    expect(at(out, 5, 30)).toBe(0);
    expect(at(out, 41, 30)).toBe(1); // the box itself stays
  });
  test('a pipe drawn straight through a symbol is removed where nothing crosses it', () => {
    const b = draw(100, 60, [...outline(30, 10, 40, 40), [0, 29, 100, 3]]);
    const out = eraseThroughLines(b)!;
    expect(out).not.toBeNull();
    expect(at(out, 10, 30)).toBe(0); expect(at(out, 50, 30)).toBe(0);
    expect(at(out, 30, 30)).toBe(1); // where the box's side crosses the pipe
  });
  test('specks and a tag written under the symbol are dropped; a dot inside is kept', () => {
    const tag = [0, 1, 2, 3].map(i => [30 + i * 10, 62, 6, 9]);
    const b = draw(100, 80, [...outline(20, 5, 60, 50), [48, 28, 4, 4], [95, 2, 1, 1], ...tag]);
    const out = clean(b);
    expect(at(out, 49, 29)).toBe(1);
    expect(at(out, 95, 2)).toBe(0);
    expect(at(out, 32, 65)).toBe(0);
  });
  test('letters inside a bubble are split from its outline; a dashed location line stays with the outline', () => {
    const letters = [[38, 22, 5, 10], [46, 22, 5, 10]], dashes = [0, 1, 2, 3, 4].map(i => [22 + i * 12, 40, 7, 2]);
    const b = draw(100, 80, [...outline(15, 10, 70, 60), ...letters, ...dashes]);
    const { outline: o, enclosed } = splitEnclosed(b);
    expect(at(enclosed, 39, 25)).toBe(1); expect(at(o, 39, 25)).toBe(0);
    expect(at(o, 24, 40)).toBe(1); expect(at(enclosed, 24, 40)).toBe(0);
  });
  test('connected marks form one component', () => {
    const { stats } = components(draw(30, 30, [[2, 2, 10, 2], [10, 2, 2, 10], [20, 20, 3, 3]]));
    expect(stats.length - 1).toBe(2);
  });
});

describe('normalising shapes', () => {
  test('cropping and scaling fits the ink in the grid with a margin, keeping proportions', () => {
    const n = normalize(draw(300, 100, [[0, 0, 300, 100]]), 64, 4), box = boundingBox(n)!;
    expect(box.x1 - box.x0 + 1).toBe(56);
    expect(Math.abs((box.y1 - box.y0 + 1) - 19)).toBeLessThanOrEqual(1);
  });
  test('thinning leaves lines one pixel wide', () => {
    const t = thin(draw(60, 30, [[5, 10, 50, 7]]));
    for (let x = 10; x < 50; x++) { let n = 0; for (let y = 0; y < 30; y++) n += at(t, x, y); expect(n).toBe(1); }
  });
  test('distances to the nearest ink are close to Euclidean', () => {
    const b = bitmap(40, 40); b.d[20 * 40 + 20] = 1;
    const d = distanceMap(b);
    expect(d[20 * 40 + 20]).toBe(0);
    expect(d[24 * 40 + 23]).toBeCloseTo(5, 0); // 3-4-5 triangle
    expect(d[20 * 40 + 30]).toBeCloseTo(10, 5);
  });
  test('the eight orientations are distinct, and each has an inverse', () => {
    const n = 7, seen = new Set<string>();
    for (let o = 0; o < ORIENTATIONS; o++) {
      const img = Array.from({ length: n * n }, (_, i) => orient(o, i % n, (i - (i % n)) / n, n).join(','));
      expect(new Set(img).size).toBe(n * n); // a bijection of the grid
      seen.add(img.join(';'));
    }
    expect(seen.size).toBe(8);
    expect(orient(1, ...orient(3, 2, 5, n), n)).toEqual([2, 5]);
    for (const o of [4, 5, 6, 7]) expect(orient(o, ...orient(o, 2, 5, n), n)).toEqual([2, 5]);
  });
  test('rotate90 turns a picture a quarter clockwise', () => {
    const r = rotate90(draw(4, 2, [[0, 0, 1, 1]]));
    expect([r.w, r.h]).toEqual([2, 4]); expect(at(r, 1, 0)).toBe(1);
  });
});

describe('matching', () => {
  const symbol = () => draw(120, 80, [...outline(10, 10, 100, 60, 3), [10, 10, 50, 60]]); // a half-filled box
  test('a shape matches itself exactly', () => {
    const p = prepare(picture(symbol()))!;
    expect(p.variants[0].full.grid.w).toBe(GRID);
    expect(distance(p.variants[0].full, p.variants[0].full, 0)).toBe(0);
  });
  test('a turned or mirrored copy is found in its orientation', () => {
    const a = prepare(picture(symbol()))!.variants[0].full, b = prepare(picture(rotate90(symbol())))!.variants[0].full;
    const r = bestOrientation(b, a);
    expect(r.d).toBeLessThan(0.5);
    expect(r.o).not.toBe(0);
  });
  test('different shapes are far apart', () => {
    const a = prepare(picture(symbol()))!.variants[0].full, c = prepare(picture(draw(120, 80, [[10, 38, 100, 4], [58, 5, 4, 70]])))!.variants[0].full;
    expect(bestOrientation(c, a).d).toBeGreaterThan(1.5);
  });
  test('a picture with no ink gives nothing to match', () => {
    expect(prepare(picture(bitmap(40, 40)))).toBeNull();
  });
});
