import { describe, expect, test } from 'vitest';
import { engine } from './index.ts';

type Row = { f: string | null; tok: string; ok: boolean; mean: string };
const auto = (s: string) => engine.lineNumbers.auto(s) as { f: { id: string; name: string }; d: { rows: Row[]; missing: string[] } };
const means = (s: string) => auto(s).d.rows.map(r => r.mean);

describe('line number decoder', () => {
  test('reads size, service, sequence, class and insulation', () => {
    const m = means('6"-P-1001-B1A-H');
    expect(m[0]).toMatch(/^NPS 6 \(DN 150\)/);
    expect(m).toContain('Line 1001');
    expect(m.some(x => /Heat conservation/i.test(x))).toBe(true);
  });
  test('detects an area-in-sequence format', () => {
    const m = means('24-PG-30123-D1A-P1');
    expect(m).toContain('Area or system 30, line 123');
    expect(m).toContain('Process gas');
  });
  test('reads fractional sizes and PIP-style class codes', () => {
    const m = means('1-1/2"-LPS-2004-3CS1S01-H-ST');
    expect(m[0]).toMatch(/^NPS 1-1\/2/);
    expect(m[3]).toContain('Class 300');
    expect(m.at(-1)).toContain('Steam traced');
  });
  test('flags codes it does not know instead of guessing', () => {
    expect(auto('8"-XYZ-12').d.rows.some(r => !r.ok)).toBe(true);
  });
  test('every format has fields that the decoder knows', () => {
    const formats = (engine.data as unknown as { lineNumbers: { formats: { id: string; fields: string[] }[] } }).lineNumbers.formats;
    const known = new Set(['size', 'service', 'seq', 'areaseq', 'area', 'cls', 'ins', 'insthk', 'trace']);
    for (const f of formats.filter(f => f.id !== 'custom')) expect(f.fields.filter(x => !known.has(x)), f.id).toEqual([]);
  });
});
