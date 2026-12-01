/* Loads every data module in dependency order. Each module registers its tables on the engine kernel (A.data);
   later modules extend earlier ones (the field guide adds abbreviations and standards, the studio catalogue
   indexes the equipment and valve catalogues). Typed access for the React app: src/data/types.ts. */
import './reference.js';
import './equipment.js';
import './valves.js';
import './drawing.js';
import './practice.js';
import './modules.js';
import './eq-catalog.js';
import './valve-catalog.js';
import './piping-ref.js';
import './abbreviations.js';
import './fieldguide.js';
import './linenumbers.js';
import './studio-catalog.js';
import './drafting-reference.js';
