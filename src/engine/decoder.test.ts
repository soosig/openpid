import { describe, expect, test } from 'vitest';
import { engine } from './index.ts';

const decode = (t: string) => engine.decoder.decode(t) as { status: string; name?: string; company?: boolean; ambiguity?: string[] };

describe('instrument tag decoder (ISA-5.1 identification letters)', () => {
  test.each([
    ['LT-101', 'Level transmitter'],
    ['LIC-101', 'Level indicating controller'],
    ['LSHH-305', 'Level switch, high-high'],
    ['PDT-110', 'Differential pressure transmitter'],
    ['PSV-101', 'Pressure safety valve'],
    ['LCV-101', 'Level control valve'],
    ['PCV-101', 'Pressure control valve'],
    ['TJR', 'Temperature scanning recorder'],
    ['VXT', 'Vibration X-axis transmitter'],
    ['TZ', 'Temperature actuator'],
  ])('%s reads as %s', (tag, name) => {
    const d = decode(tag);
    expect(d.status).toBe('ok');
    expect(d.name).toBe(name);
  });
  test('lower case and spaces are accepted', () => { expect(decode(' lshh-305 ').name).toBe('Level switch, high-high'); });
  test('company abbreviations are labelled as such', () => {
    for (const t of ['ESDV-101', 'BDV-101']) expect(decode(t).company).toBe(true);
  });
  test('a repeated function letter is flagged, not read twice', () => {
    expect(decode('FICC-101')).toMatchObject({ status: 'partial', name: 'Flow indicating controller' });
  });
  test('letters that cannot form a tag are not guessed', () => {
    expect(decode('123').status).toBe('unknown');
    expect(decode('B-#').status).toBe('unknown');
    expect(decode('').status).toBe('empty');
  });
  test("user's choice letters point to the project legend", () => {
    for (const t of ['LBI-2', 'FNC-4']) expect(decode(t).ambiguity!.join(' ')).toContain('project legend');
  });
});
