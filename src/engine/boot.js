/* Boot order for the engines. ES modules evaluate in import order, which mirrors the original script order:
   kernel → symbols → data → core (store) → engines. */
import { A } from './kernel.js';
import { SYM, symSVG, symAt, SYMGEN, lineStyleSVG, DRAWIO_STENCILS } from './symbols/index.js';
import '../data/index.js';
import './core.js';
import './store-init.js';
import './decoder.js';
import './pid.js';
import './sim.js';
import './ui.js';
import './assistant.js';
import './views.js';
import './studio-core.js';
import './studio.js';
import './drawkit.js';
import './upload.js';
import './library.js';
import './fieldguide.js';
import './linenumbers.js';

/* The symbol library on the kernel, for the browser console and the end-to-end tests. */
A.symbols = { SYM, symSVG, symAt, SYMGEN, lineStyleSVG, DRAWIO_STENCILS };
