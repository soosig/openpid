/* Entry point to the engines: boots them in order and exports the kernel with its typed interface. */
import './boot.js';
import { A } from './kernel.js';
import type { Engine } from './types.ts';

export const engine = A as unknown as Engine;
export const D = engine.data;
export const esc = (s: unknown) => engine.esc(s);
export type * from './types.ts';
