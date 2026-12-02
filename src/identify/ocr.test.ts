import { describe, expect, test } from 'vitest';
import { parseTag } from './ocr.ts';

describe('reading a tag from recognised text', () => {
  test.each([
    ['FIC\n101', 'FIC-101'],
    ['LSHH\n305', 'LSHH-305'],
    ['PT-101', 'PT-101'],
    ['TT101', 'TT-101'],
    ['F1C\n1O1', 'FIC-101'],     // a 1 in the letters is an I, an O in the number is a 0
    ['LT\n101A', 'LT-101A'],     // suffix letters are kept
    ['PI\n10B', 'PI-10B'],
    ['PI\n1S5', 'PI-155'],       // an S in the number is a 5
    ['LIC', 'LIC'],              // letters alone (no loop number in the picture)
    ['  fic \n 101 ', 'FIC-101'],
  ])('%j reads as %s', (raw, tag) => { expect(parseTag(raw)).toBe(tag); });
  test.each(['', '---', '1234', 'ABCDEFGH\n1'])('%j gives no tag', raw => { expect(parseTag(raw)).toBeNull(); });
});
