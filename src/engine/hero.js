/* The small interactive P&ID on the home page: feed drum, pump and a level-to-flow cascade. Built from connection points
   (drawkit.js), so every pipe ends on a nozzle or valve port and every instrument line follows ISA-5.1-style
   conventions: solid process connections from the transmitters to the process, dashed wired signals with arrows, a
   software link (line with small circles) between the two controllers in the control system, and the control valve's
   tag balloon tied to the valve with a solid line. */
import { sheet, fitDash, arrowHead } from './drawkit.js';
import { symAt } from './symbols/index.js';

/** Tags that open an explanation when selected: the hero groups carry data-tag. */
const bub = (x, y, tag, dcs = false) => {
  const [a, b] = tag.split('-');
  return `<g class="hz" data-tag="${tag}" tabindex="0" role="button" aria-label="${a} ${b}, explain this tag">${dcs ? `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" class="dcs"/>` : ''}<circle cx="${x}" cy="${y}" r="17"/>${dcs ? `<path d="M${x - 17} ${y}h34" class="mid"/>` : ''}<text x="${x}" y="${y - 4}">${a}</text> <text x="${x}" y="${y + 12}" class="n">${b}</text></g>`;
};
const tagt = (x, y, tag) => `<g class="hz eqt" data-tag="${tag}" tabindex="0" role="button" aria-label="Explain ${tag}"><rect x="${x - 30}" y="${y - 13}" width="60" height="19" rx="2"/><text x="${x}" y="${y + 1}">${tag}</text></g>`;

/** Line key in the corner: the three instrument line types the drawing uses (samples only, not connections). */
function key(x, y) {
  const row = (i, line, text) => `<g transform="translate(${x} ${y + 16 + i * 15})">${line}<text x="34" y="3.5">${text}</text></g>`;
  const sw = `<path d="M0 0 H21" class="sw"/><g class="sm">${[5, 14].map(cx => `<circle cx="${cx}" cy="0" r="2.4"/>`).join('')}</g><path d="${arrowHead([0, 0], [28, 0])}" class="sa"/>`;
  return `<g class="key" aria-hidden="true"><text x="${x}" y="${y + 3}" class="kh">INSTRUMENT LINES</text>`
    + row(0, '<path d="M0 0 H28" class="cn"/>', 'PROCESS CONNECTION')
    + row(1, `<path d="M0 0 H21" class="sig" style="--dash:${fitDash(21).join(' ')}"/><path d="${arrowHead([0, 0], [28, 0])}" class="sa"/>`, 'WIRED SIGNAL')
    + row(2, sw, 'SOFTWARE LINK') + '</g>';
}

/** The hero drawing: SVG markup and the netlist the unit tests audit. */
export function heroDrawing() {
  const S = sheet('home page drawing', { pipe: 'ln', conn: 'cn', tag: 'cn', elec: 'sig', soft: 'sw', head: 'sa', mark: 'sm' });
  /* equipment */
  const drum = S.sym('V-101', 'hdrum', 170, 130, 170, 77), psv = S.sym('PSV-101', 'r_psv', 170, 32, 30, 30);
  const flare = S.sym('FLARE', 'l_offpage', 345, psv.ports.E[1], 90, 30); // level with the PSV outlet: a straight discharge
  /* the pump sits just right of the drum's bottom nozzle, so the suction drops and turns once into the pump's inlet */
  const pump = S.sym('P-101', 'eq_pump', 249, 250, 52, 52);
  /* the orifice plate is drawn without the symbol's small built-in letters; it carries a readable FE-101 tag instead */
  const fe = S.sym('FE-101', 'x_orifice', 330, 250, 26, 26, 0, { draw: false });
  S.put(symAt('x_orifice', 330, 250, 26, 26).replace(/<text[\s\S]*?<\/text>/g, ''));
  /* the control valve, likewise drawn without its small built-in fail-position letters (labelled FC below it instead) */
  const fv = S.sym('FV-101', 'v_globe_diaph_fFC', 0, 0, 36, 36, 0, { pin: [24, 36, 470, 250], draw: false });
  S.put(symAt('v_globe_diaph_fFC', fv.cx, fv.cy, 36, 36).replace(/<text[\s\S]*?<\/text>/g, ''));
  /* pipes: feed into the top nozzle, relief to the flare header, suction, discharge through the orifice and control valve */
  S.line('pipe', S.open(8, 70, 'feed from upstream'), drum.p('N2'));
  S.line('pipe', drum.p('N'), psv.p('S'));
  S.line('pipe', psv.p('E'), flare.p('W'));
  S.line('pipe', drum.p('S'), pump.p('W'), { steps: `V${pump.ports.W[1]}` });
  S.line('pipe', pump.p('E'), fe.p('W'), { steps: 'H290' });
  S.line('pipe', fe.p('E'), fv.p('W'));
  S.line('pipe', fv.p('E'), S.open(580, 250, 'to the column'));
  /* instruments: LT on a top nozzle of the drum (a radar-type transmitter needs only this one process connection; a
     differential-pressure type would need a tap above and a tap below the liquid), FT on the orifice plate, both
     controllers in the control system, and FV's tag balloon */
  const xLT = 215, top = drum.at((xLT - drum.cx) / drum.s + 100, 12); // on the shell's straight top (y 12 in the symbol), between the tangent lines
  const lt = S.inst('LT-101', xLT, 64, 17, 'field', { svg: bub(xLT, 64, 'LT-101') });
  const lic = S.inst('LIC-101', 280, 178, 17, 'dcs', { svg: bub(280, 178, 'LIC-101', true) });
  const ft = S.inst('FT-101', 330, 196, 17, 'field', { svg: bub(330, 196, 'FT-101') });
  const fic = S.inst('FIC-101', 400, 196, 17, 'dcs', { svg: bub(400, 196, 'FIC-101', true) });
  const fvt = S.inst('FV-101 tag', 470, 196, 17, 'balloon', { svg: bub(470, 196, 'FV-101') });
  S.line('conn', top, lt.p('S'));
  S.line('conn', fe.at(24, 2), ft.p('S'));
  S.line('elec', lt.p('E'), lic.p('N'), { steps: `H${lic.x}` });
  S.line('elec', ft.p('E'), fic.p('W'));
  S.line('soft', lic.p('E'), fic.p('N'), { steps: 'H312 V150' });
  S.line('elec', fic.p('E'), fvt.p('W'));
  S.line('tag', fvt.p('S'), fv.p('A'));
  /* labels */
  S.put(`<text x="10" y="60" class="lt">FEED</text><path d="M56 64 l10 6 l-10 6" class="ar"/>`
    + `<g class="hz sym" data-tag="PSV-101" tabindex="0" role="button" aria-label="Explain PSV-101"><rect x="150" y="12" width="40" height="40" fill="transparent" stroke="none"/></g><text x="92" y="40" class="tg">PSV-101</text>`
    + `<g class="hz sym" data-tag="FE-101" tabindex="0" role="button" aria-label="Explain FE-101"><rect x="312" y="238" width="36" height="37" fill="transparent" stroke="none"/></g><text x="330" y="271" class="tg" text-anchor="middle">FE-101</text>`
    + `<text x="306" y="67" class="lt">TO FLARE</text><text x="520" y="240" class="lt">TO COLUMN</text><path d="M566 244 l10 6 l-10 6" class="ar"/>`
    + `<text x="405" y="172" class="sp">SP</text><text x="470" y="268" class="sp" text-anchor="middle">FC</text>`
    + tagt(124, 190, 'V-101') + tagt(249, 296, 'P-101') + key(12, 236));
  return { svg: `<svg viewBox="0 10 600 300" class="herosvg" role="group" aria-label="A small P&amp;ID: feed drum, pump and flow control with a level cascade. Select a tag to read about it.">${S.svg()}</svg>`, net: S.net };
}
