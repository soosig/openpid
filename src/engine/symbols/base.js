import { EQ } from './equinor.js';
/* OpenPID: symbol set.
   Shapes with ids starting "eq_" are adapted from Equinor "Engineering Symbols"
   (https://github.com/equinor/engineering-symbols, MIT License, Copyright (c) 2020 Equinor ASA).
   All other shapes were drawn for this course. Shapes follow common ISA-style teaching conventions;
   a plant's own legend sheet always takes precedence. */
const bt = (dy=0) => `<path d="M5 ${2+dy} L24 ${12+dy} L5 ${22+dy} Z M43 ${2+dy} L24 ${12+dy} L43 ${22+dy} Z"/>`;
const S = (vb, body, label) => ({vb, body:`<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${body}</g>`, label});
const T = (x,y,t,fs=11) => `<text x="${x}" y="${y}" font-size="${fs}" text-anchor="middle" fill="currentColor" stroke="none" font-family="IBM Plex Sans,Arial,sans-serif" font-weight="600">${t}</text>`;
const own = {
  check: S('0 0 48 24', `<path d="M5 2 L24 12 L5 22 Z"/><path d="M43 2 L24 12 L43 22 Z" fill="currentColor"/><path d="M24 1 V23"/>`, 'Check valve'),
  butterfly: S('0 0 48 24', bt()+`<path d="M24 0 V24"/><circle cx="24" cy="12" r="2.6" fill="currentColor"/>`, 'Butterfly valve'),
  plug: S('0 0 48 24', bt()+`<rect x="19.5" y="6" width="9" height="12" fill="currentColor"/>`, 'Plug valve'),
  needle: S('0 0 48 40', bt(16)+`<path d="M24 2 V20"/><path d="M19.5 18 H28.5 L24 27 Z" fill="currentColor"/>`, 'Needle valve'),
  diaphragm: S('0 0 48 40', bt(16)+`<path d="M15 28 A9 9 0 0 1 33 28"/>`, 'Diaphragm valve'),
  solenoid: S('0 0 48 48', bt(24)+`<path d="M24 36 V20"/><rect x="13" y="4" width="22" height="16"/>`+T(24,16.5,'S',11), 'Solenoid valve'),
  esdv: S('0 0 48 52', bt(28)+`<circle cx="24" cy="40" r="5.5"/><path d="M24 34.5 V20"/><rect x="10" y="4" width="28" height="16"/><path d="M14 12 l3 -4 l3 8 l3 -8 l3 8 l3 -8 l3 8 l3 -4"/>`, 'Emergency shutdown valve (actuated on/off)'),
  pcv: S('0 0 64 52', bt(28).replace(/M5 /g,'M13 ').replace(/L5 /g,'L13 ').replace(/M43 /g,'M51 ').replace(/L43 /g,'L51 ').replace(/L24 /g,'L32 ')+`<path d="M32 40 V22"/><path d="M20 22 A12 9 0 0 1 44 22 Z"/><path d="M44 17 H58 V40 H51" stroke-dasharray="3 2.5"/>`, 'Self-acting pressure control valve (sensing line upstream)'),
  prv: S('0 0 64 52', bt(28).replace(/M5 /g,'M13 ').replace(/L5 /g,'L13 ').replace(/M43 /g,'M51 ').replace(/L43 /g,'L51 ').replace(/L24 /g,'L32 ')+`<path d="M32 40 V24"/><path d="M22 24 A10 7 0 0 1 42 24 Z"/><path d="M28 17 l2 -3 l2 6 l2 -6 l2 6 l2 -3"/><path d="M32 13 V5"/><path d="M42 20 H60 V40" stroke-dasharray="3 2.5"/>`, 'Pressure reducing valve (spring and diaphragm, downstream sensing)'),
  reducer: S('0 0 48 24', `<path d="M6 3 L42 8 L42 16 L6 21 Z"/>`, 'Concentric reducer'),
  ecreducer: S('0 0 48 24', `<path d="M6 3 L42 3 L42 14 L6 21 Z"/>`, 'Eccentric reducer (flat side up)'),
  tee: S('0 0 48 32', `<path d="M2 8 H46 M24 8 V30"/>`, 'Tee / branch connection'),
  flange: S('0 0 48 24', `<path d="M2 12 H46 M20 3 V21 M28 3 V21"/>`, 'Flanged joint'),
  spectacle: S('0 0 48 24', `<circle cx="14" cy="12" r="7" fill="currentColor"/><path d="M21 12 H27"/><circle cx="34" cy="12" r="7"/>`, 'Spectacle blind (shown closed)'),
  hose: S('0 0 48 24', `<path d="M2 12 H6 q4.5 -9 9 0 t9 0 t9 0 t9 0 H46"/>`, 'Flexible hose'),
  ystrainer: S('0 0 48 30', `<path d="M2 8 H46 M18 8 L32 24"/><path d="M22 8 L34 21" stroke-dasharray="3 3"/>`, 'Y-strainer'),
  ventdrain: S('0 0 48 40', `<path d="M24 38 V26"/><path d="M14 26 L24 20.5 L14 15 Z M34 26 L24 20.5 L34 15 Z" transform="rotate(90 24 20.5)"/><path d="M24 15 V8 M16 8 H32"/>`, 'Vent or drain valve with cap'),
  hdrum: S('0 0 200 90', `<rect x="8" y="12" width="184" height="66" rx="24" ry="33"/><path d="M32 13 V77 M168 13 V77" stroke-dasharray="3 4"/><path d="M60 12 V2 M140 78 V88 M100 12 V2"/>`, 'Horizontal drum'),
  sep3: S('0 0 200 100', `<rect x="8" y="10" width="184" height="66" rx="24" ry="33"/><path d="M132 76 V40"/><path d="M8 50 H132" stroke-dasharray="5 4"/><rect x="146" y="15" width="24" height="13"/><path d="M150 15 L146 21 M156 15 L148 28 M162 15 L154 28 M168 15 L160 28"/><path d="M60 76 V92 H86 V76"/><path d="M8 64 H60" stroke-dasharray="2 3"/>`, 'Three-phase separator (weir, mist pad, water boot)'),
  pdpump: S('0 0 96 96', `<circle cx="48" cy="40" r="35"/><path d="M24 67 L13 90 H83 L72 67"/><circle cx="38" cy="40" r="11"/><circle cx="58" cy="40" r="11"/>`, 'Positive displacement pump (rotary gear shown)'),
  compressor: S('0 0 96 96', `<path d="M14 12 L82 30 L82 66 L14 84 Z"/><path d="M48 21 V75" stroke-dasharray="2 4"/>`, 'Centrifugal compressor'),
  hx: S('0 0 96 96', `<circle cx="48" cy="48" r="36"/><path d="M4 60 H24 L34 36 L46 62 L58 36 L68 60 H92"/>`, 'Heat exchanger (general)'),
  shelltube: S('0 0 160 72', `<rect x="10" y="16" width="140" height="40" rx="20"/><path d="M32 16 V56"/><path d="M32 27 H132 A9 9 0 0 1 132 45 H32"/><path d="M62 16 V5 M122 56 V67 M20 16 V5 M20 56 V67"/>`, 'Shell-and-tube heat exchanger (U-tube)'),
  aircooler: S('0 0 140 96', `<rect x="10" y="10" width="120" height="34"/><path d="M16 18 H124 M16 27 H124 M16 36 H124" stroke-dasharray="6 3"/><circle cx="70" cy="70" r="18"/><path d="M70 52 L70 88 M52 70 H88"/><path d="M70 44 V52 M2 27 H10 M130 27 H138"/>`+T(100,92,'M',10), 'Air-cooled exchanger (fin-fan)'),
  reactor: S('0 0 96 200', `<rect x="18" y="34" width="60" height="156" rx="26"/><path d="M12 110 V170 Q12 196 48 196 Q84 196 84 170 V110" stroke-dasharray="5 3"/><circle cx="48" cy="14" r="11"/><path d="M48 25 V160 M32 160 H64 M32 154 V166 M64 154 V166 M36 120 H60"/>`+T(48,18,'M',11), 'Agitated, jacketed reactor'),
  tank: S('0 0 120 110', `<path d="M10 32 L60 12 L110 32"/><path d="M10 32 V104 H110 V32"/><path d="M10 80 H110" stroke-dasharray="4 4"/>`, 'Atmospheric storage tank (cone roof)'),
  filter: S('0 0 60 110', `<rect x="10" y="10" width="40" height="90" rx="14"/><path d="M14 92 L46 18" stroke-dasharray="4 3"/>`, 'Filter vessel'),
  basket: S('0 0 60 70', `<path d="M4 20 H18 M42 20 H56"/><rect x="18" y="8" width="24" height="52" rx="6"/><path d="M22 14 V48 Q30 56 38 48 V14" stroke-dasharray="3 2"/>`, 'Basket strainer'),
  furnace: S('0 0 110 160', `<path d="M15 60 L40 40 V8 H70 V40 L95 60 V145 H15 Z"/><path d="M26 130 V76 H38 V130 H50 V76 H62 V130 H74 V76 H86"/><path d="M38 145 q4 -14 8 0 M62 145 q4 -14 8 0"/>`, 'Fired heater (furnace)'),
  dcs: S('0 0 48 48', `<rect x="4" y="4" width="40" height="40"/><circle cx="24" cy="24" r="20"/><path d="M4 24 H44"/>`, 'Shared display / DCS function, control room'),
  plc: S('0 0 48 48', `<rect x="4" y="4" width="40" height="40"/><path d="M24 4 L44 24 L24 44 L4 24 Z"/><path d="M4 24 H44"/>`, 'PLC function, control room'),
  computer: S('0 0 48 48', `<path d="M14 6 H34 L44 24 L34 42 H14 L4 24 Z"/><path d="M4 24 H44"/>`, 'Computer function, control room'),
  interlock: S('0 0 48 48', `<path d="M24 4 L44 24 L24 44 L4 24 Z"/>`+T(24,28,'I',12), 'Interlock (binary logic)'),
  offpage: S('0 0 96 32', `<path d="M4 4 H76 L92 16 L76 28 H4 Z"/>`, 'Off-page connector'),
};
const eqs = {};
for (const k in EQ) { const e = EQ[k]; eqs[k] = {vb:e.vb, body:e.d.map(d=>`<path fill="currentColor" d="${d}"/>`).join(''), label:k}; }
Object.assign(eqs.eq_pump,{label:'Centrifugal pump'}); Object.assign(eqs.eq_vessel,{label:'Vertical pressure vessel'}); Object.assign(eqs.eq_column,{label:'Distillation column (trays dashed)'});
Object.assign(eqs.eq_valve,{label:'Gate valve (plain two-way valve)'}); Object.assign(eqs.eq_valve_nc,{label:'Normally closed valve (filled)'}); Object.assign(eqs.eq_cv,{label:'Control valve with diaphragm actuator'});
Object.assign(eqs.eq_globe,{label:'Globe valve'}); Object.assign(eqs.eq_ball,{label:'Ball valve'}); Object.assign(eqs.eq_psv,{label:'Spring-loaded safety relief valve'});
Object.assign(eqs.eq_bub_field,{label:'Field-mounted instrument'}); Object.assign(eqs.eq_bub_ccr,{label:'Instrument in main control room, operator-accessible'});
Object.assign(eqs.eq_bub_hidden,{label:'Instrument in control room, not normally accessible'}); Object.assign(eqs.eq_bub_local,{label:'Instrument on a local panel'});
export const SYM = Object.assign({}, eqs, own);
export const baseSymSVG = (name, w, h, extra='') => { const s = SYM[name]; if (!s) return ''; return `<svg class="sym" viewBox="${s.vb}" width="${w}" height="${h}" role="img" aria-label="${s.label}" ${extra}>${s.body}</svg>`; };
export const baseSymAt = (name, cx, cy, w, h, rot=0) => { const s = SYM[name]; return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><svg x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" viewBox="${s.vb}" overflow="visible">${s.body}</svg></g>`; };
