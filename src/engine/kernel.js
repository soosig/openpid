/* Engine kernel: the shared registry that the framework-independent engines attach to (store, events, decoders,
   drawing explorer, drafting studio, simulator, assistant). The React app reaches them through the typed facade in
   src/engine/index.ts. Also exposed as window.A for the browser console and the end-to-end tests. */
import { config } from '../config.ts';

export const A = { data: {}, config };
if (typeof window !== 'undefined') window.A = A;
