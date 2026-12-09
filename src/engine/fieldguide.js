/* Converted from the original OpenPID js/fieldguide.js into an ES module. */
import { A } from './kernel.js';
/* Field guide page (#field-guide) and links from the existing libraries. Data: data/fieldguide.js */
{
const D = A.data, esc = A.esc, ui = A.ui, FG = D.fieldGuide;
const F = A.fieldGuide = {};

/* ---------- incident drawings (original illustrations), built from connection points (drawkit.js) ----------
   Every pipe ends on a nozzle, valve or vessel wall; instruments meet the process through thin solid process
   connections; signals are dashed with an arrow; red and green rings and text are annotations, not connections. */
const R3 = v => Math.round(v * 1000) / 1000;
const T = (x, y, t, c = '', a = '') => `<text x="${x}" y="${y}" class="ft ${c}"${a ? ` text-anchor="${a}"` : ''}>${t}</text>`;
const BAD = (x, y, r, t, tx, ty) => `<circle cx="${x}" cy="${y}" r="${r}" class="fbad"/>${t ? T(tx ?? x + r + 4, ty ?? y, t, 'bad') : ''}`;
const GOOD = (x, y, r, t, tx, ty) => `<circle cx="${x}" cy="${y}" r="${r}" class="fgood"/>${t ? T(tx ?? x + r + 4, ty ?? y, t, 'good') : ''}`;
const ARROW = (x, y, d) => `<path d="${{ r: `M${x} ${y} l-7 -3.5 v7 z`, l: `M${x} ${y} l7 -3.5 v7 z`, u: `M${x} ${y} l-3.5 7 h7 z`, d: `M${x} ${y} l-3.5 -7 h7 z` }[d]}" class="fdot"/>`;
/** instruments: a field bubble, a function in the control system (circle in a square) or a logic diamond */
const inst = (K, id, x, y, tag, role = 'field', r = 15) => {
  const [a, b] = tag.split(' '), txt = `<text x="${x}" y="${y - (b ? 1 : -3)}" text-anchor="middle">${a}</text>${b ? `<text x="${x}" y="${y + 9}" text-anchor="middle" class="n">${b}</text>` : ''}`;
  const svg = role === 'logic' ? `<g class="fi"><path d="M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y} z"/><text x="${x}" y="${y + 4}" text-anchor="middle">${a}</text></g>`
    : role === 'dcs' ? `<g class="fi"><rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}"/><circle cx="${x}" cy="${y}" r="${r}"/><path d="M${x - r} ${y} h${2 * r}" class="mid"/>${txt.replace(`y="${y - 1}"`, `y="${y - 3}"`).replace(`y="${y + 9}"`, `y="${y + 10}"`)}</g>`
    : `<g class="fi"><circle cx="${x}" cy="${y}" r="${r}"/>${txt}</g>`;
  return K.inst(id, x, y, r, role, { svg });
};
/** a point on the straight wall of a vertical vessel or column drawn from eq_column (its wall runs y 37–179 in its own units) */
const colWall = (h, side, y) => { const py = 108 + (y - h.cy) / h.s; if (py < 37 || py > 179) throw new Error(`${y} is off the straight wall of ${h.id}`); return h.at(side > 0 ? 87.5 : 8.5, py); };
/** a point on the wall of the cone-roof tank symbol (walls x 10 and 110, y 32–104 in its own units) */
const tankWall = (h, side, y) => { const py = 55 + (y - h.cy) / h.s; if (py < 32 || py > 104) throw new Error(`${y} is off the tank wall`); return h.at(side > 0 ? 110 : 10, py); };
/** a point on the straight wall of the jacketed reactor symbol (walls x 18 and 78, y 60–164 in its own units) */
const reactorWall = (h, side, y) => { const py = 100 + (y - h.cy) / h.s; if (py < 60 || py > 164) throw new Error(`${y} is off the reactor wall`); return h.at(side > 0 ? 78 : 18, py); };
/** a horizontal shell-and-tube reboiler, U-tube bundle, channel at the left; extra ports on its outline */
const shell = (K, id, cx, cy, ports, need) => {
  const w = 110, h = 36, r = h / 2, x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - r, y1 = cy + r, ts = x0 + r, chan = dy => [R3(x0 + r - Math.sqrt(r * r - dy * dy)), cy + dy];
  const P = { IN: [cx + 25, y1], OUT: [cx - 20, y0], HWI: chan(Math.sqrt(r * r - 100)), HWO: chan(-Math.sqrt(r * r - 100)), TOP: [cx + 10, y0], ...ports };
  return K.shape(id, 'equipment', P, `<g class="feq"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${r}"/><path d="M${ts} ${y0} V${y1} M${ts} ${cy - 9} H${x1 - r - 2} A9 9 0 0 1 ${x1 - r - 2} ${cy + 9} H${ts}"/></g>`, { need });
};
const sheetFor = (id, on) => A.drawkit.sheet(`field guide: ${id} (${on ? 'corrected' : 'as found'})`, { pipe: 'fp', conn: 'fp conn', elec: 'fsig', head: 'fah', arrow: [6, 2.6], dash: [5, 3] });

const DRAW = {
 williams: (K, on) => {
  const C = K.sym('C-1', 'eq_column', 62, 120, 56, 126), psv = K.sym('PSV-1', 'r_psv', 62, 30, 24, 24);
  K.line('pipe', C.p('N'), psv.p('S')); K.line('pipe', psv.p('E'), K.open(104, 33.5, 'flare header'));
  K.put(ARROW(104, 33.5, 'r') + T(108, 37, 'TO FLARE', 'sm') + T(80, 16, 'PSV: the only relief'));
  const ra = shell(K, 'REB-A', 330, 60, {}, on ? ['IN', 'OUT', 'TOP'] : ['IN', 'OUT']), rb = shell(K, 'REB-B', 330, 160, {}, on ? ['IN', 'OUT', 'HWI', 'HWO', 'TOP'] : ['IN', 'OUT', 'HWI', 'HWO']);
  /* liquid from the column bottom to both reboiler shells; vapour back to the column */
  const vai = K.sym('V-A1', 'eq_valve', 0, 0, 18, 9, 0, { pin: [24, 12, 390, 100] }), vbi = K.sym('V-B1', 'eq_valve_nc', 0, 0, 18, 9, 90, { pin: [24, 12, 355, 196] });
  const sup = K.line('pipe', C.p('S'), vai.p('E'), { steps: 'V214 H420 V100' }); K.line('pipe', vai.p('W'), ra.p('IN'), { steps: 'H355' });
  K.line('pipe', K.on(sup, 355, 214), vbi.p('E')); K.line('pipe', vbi.p('W'), rb.p('IN'));
  const cso = K.sym('V-A2', 'st_cso', 0, 0, 20, 20, 0, { pin: [24, 36, 262, 24] }), vbo = K.sym('V-B2', 'eq_valve_nc', 0, 0, 18, 9, 0, { pin: [24, 12, 262, 122] });
  K.line('pipe', ra.p('OUT'), cso.p('E'), { steps: 'V24' }); const ret = K.line('pipe', cso.p('W'), colWall(C, 1, 122), { steps: 'H200 V122' });
  K.line('pipe', rb.p('OUT'), vbo.p('E'), { steps: 'V122' }); K.line('pipe', vbo.p('W'), K.on(ret, 200, 122));
  /* the standby reboiler's hot-water side stays in service */
  K.line('pipe', K.open(240, 200, 'hot water supply'), rb.p('HWI'), { steps: 'H283' }); K.line('pipe', rb.p('HWO'), K.open(240, 132, 'hot water return'), { steps: 'V132' });
  K.put(ARROW(262, 200, 'r') + ARROW(240, 132, 'l') + T(236, 203, 'hot water', 'sm', 'end') + T(236, 135, 'out', 'sm', 'end')
    + T(392, 57, 'REBOILER A') + T(392, 69, '(running)', 'sm') + T(288, 227, 'REBOILER B') + T(350, 227, '(standby)', 'sm'));
  if (!on) return K.put(`<ellipse cx="330" cy="160" rx="64" ry="25" class="fbad"/>` + T(100, 150, 'blocked in + heated:', 'bad') + T(100, 162, 'no path to the PSV', 'bad'));
  /* corrected: each shell that can be blocked in has its own relief valve */
  for (const [r, y] of [[ra, 24], [rb, 124]]) {
    const pv = K.sym(r.id + ' PSV', 'r_psv', 340, y, 18, 18); K.line('pipe', r.p('TOP'), pv.p('S')); K.line('pipe', pv.p('E'), K.open(366, R3(y + 2.625), 'flare header'));
    K.put(ARROW(366, R3(y + 2.625), 'r') + T(370, y + 6, 'FLARE', 'sm') + GOOD(340, y + 4, 14));
  }
  K.put(T(100, 150, 'relief valve on each shell,', 'good') + T(100, 162, 'CSO valves on a register', 'good'));
 },
 kuraray: (K, on) => {
  const R = K.sym('R-1', 'reactor', 100, 140, 70, 140), psv = K.sym('PSV-1', 'r_psv', 87.4, 48, 26, 26);   // above the agitator drive
  K.line('pipe', R.p('N'), psv.p('S'));
  K.put(T(28, 30, 'REACTOR RELIEF'));
  if (!on) {
    K.line('pipe', psv.p('E'), K.open(330, psv.p('E').y, 'atmosphere'));
    const y = psv.p('E').y;
    return K.put(`<path d="M330 ${y - 6} L344 ${y} L330 ${y + 6} z" class="fdot"/><rect x="350" y="40" width="96" height="70" class="fzone"/>` + T(356, 60, 'WORK AREA', 'bad') + T(356, 74, 'people present', 'sm') + BAD(337, y, 13) + T(140, 22, 'horizontal discharge to atmosphere', 'bad'));
  }
  const op = K.sym('OP-1', 'l_offpage', 0, 0, 84, 28, 0, { pin: [4, 16, 300, psv.p('E').y] });
  K.line('pipe', psv.p('E'), op.p('W'));
  K.put(T(300, 86, 'TO FLARE / KO DRUM', 'good') + T(150, 42, 'to a closed system', 'good') + T(160, 140, 'or: vent at a safe location,', 'sm') + T(160, 152, 'dispersion checked and recorded', 'sm') + `<ellipse cx="${op.cx}" cy="${op.cy}" rx="50" ry="21" class="fgood"/>`);
 },
 valero: (K, on) => {
  K.put(T(150, 46, '10" LIQUID PROPANE HEADER'));
  if (!on) {
    const H = K.line('pipe', K.open(10, 56, 'header from the tank farm'), K.open(450, 56, 'header continues'), { cls: 'fp thick' });
    const b1 = K.sym('V-1', 'eq_valve_nc', 0, 0, 20, 10, 0, { pin: [24, 12, 190, 150] }), cv = K.sym('FV-1', 'v_globe_diaph', 0, 0, 26, 26, 0, { pin: [24, 36, 240, 150], free: ['A'] }), b2 = K.sym('V-2', 'eq_valve_nc', 0, 0, 20, 10, 0, { pin: [24, 12, 290, 150] });
    K.line('pipe', K.on(H, 150, 56), b1.p('W'), { steps: 'V150' }); K.line('pipe', b1.p('E'), cv.p('W')); K.line('pipe', cv.p('E'), b2.p('W')); K.line('pipe', b2.p('E'), K.on(H, 330, 56), { steps: 'H330' });
    return K.put(T(170, 190, 'control station "out of service" but still connected', 'bad') + BAD(150, 150, 16) + T(30, 212, 'water collects, freezes, the elbow cracks', 'bad') + T(30, 224, 'no remote isolation on the header', 'bad'));
  }
  /* corrected: remotely operated isolation on the header, worked from a switch in the control room; the dead leg removed and blinded */
  const xv = K.sym('ROSOV', 'esdv', 0, 0, 26.4, 28.6, 0, { pin: [24, 40, 60, 56] }), hs = inst(K, 'HS-1', 22, 20, 'HS 1', 'dcs', 13);
  K.line('pipe', K.open(10, 56, 'header from the tank farm'), xv.p('W'), { cls: 'fp thick' });
  const H = K.line('pipe', xv.p('E'), K.open(450, 56, 'header continues'), { cls: 'fp thick' });
  K.line('elec', hs.p('E'), xv.p('A'), { steps: 'H60' });
  for (const x of [150, 330]) { const bl = K.sym('BLIND-' + x, 'b_blindflg', 0, 0, 22, 11, 90, { pin: [2, 12, x, 66] }); K.line('pipe', K.on(H, x, 56), bl.p('W')); }
  K.put(`<path d="M150 84 V150 H330 V84" class="fghost"/>` + T(222, 140, 'REMOVED', 'sm') + T(74, 44, 'ROSOV', 'good') + GOOD(150, 70, 17) + GOOD(330, 70, 17)
    + T(170, 190, 'dead leg removed and blinded at the header', 'good') + T(170, 204, 'low points traced and insulated, status shown', 'good'));
 },
 bp: (K, on) => {
  const C = K.sym('T-1', 'eq_column', 70, 120, 56, 126), psv = K.sym('PSV-1', 'r_psv', 70, 32, 24, 24);
  K.line('pipe', C.p('N'), psv.p('S'));
  K.put(T(70, 196, 'SPLITTER', '', 'middle'));
  if (!on) {
    const bd = K.shape('BLOWDOWN', 'equipment', { IN: [330, 110], STACK: [345, 110] }, `<rect x="300" y="110" width="60" height="70" rx="10" class="fp"/>`, { need: ['IN', 'STACK'] });
    K.line('pipe', psv.p('E'), bd.p('IN'), { steps: 'H330' }); K.line('pipe', bd.p('STACK'), K.open(345, 14, 'atmosphere'));
    const lt = inst(K, 'LT-1', 145, 149, 'LT 1'), lah = inst(K, 'LAH-1', 205, 149, 'LAH 1', 'dcs'), lsh = inst(K, 'LSH-2', 150, 100, 'LSH 2'), lah2 = inst(K, 'LAH-2', 215, 100, 'LAH 2', 'dcs');
    const ta = K.line('conn', colWall(C, 1, 140), lt.p('W'), { steps: 'H112 V149' }); K.line('conn', colWall(C, 1, 158), K.on(ta, 112, 149), { steps: 'H112' });
    K.line('elec', lt.p('E'), lah.p('W')); K.line('conn', colWall(C, 1, 100), lsh.p('W')); K.line('elec', lsh.p('E'), lah2.p('W'));
    return K.put(`<path d="M38 140 V158" class="fbr"/>` + T(22, 153, 'LT 1', 'sm', 'end') + T(296, 196, 'BLOWDOWN DRUM') + T(354, 60, 'open stack', 'bad') + T(354, 72, 'to atmosphere', 'bad') + BAD(345, 16, 12)
      + BAD(150, 100, 19) + BAD(38, 149, 14) + T(110, 186, 'LT 1 covers the bottom only;', 'bad') + T(110, 198, 'the separate LSH 2 failed', 'bad'));
  }
  const op = K.sym('OP-1', 'l_offpage', 0, 0, 80, 26, 0, { pin: [4, 16, 300, psv.p('E').y] });
  K.line('pipe', psv.p('E'), op.p('W'));
  const lt = inst(K, 'LT-1', 145, 127, 'LT 1'), lah = inst(K, 'LAH-1', 205, 127, 'LAH 1', 'dcs'), lz = inst(K, 'LZT-2', 150, 84, 'LZT 2'), il = inst(K, 'I-2', 215, 84, 'I', 'logic', 13);
  const ta = K.line('conn', colWall(C, 1, 96), lt.p('W'), { steps: 'H112 V127' }); K.line('conn', colWall(C, 1, 158), K.on(ta, 112, 127), { steps: 'H112' });
  K.line('elec', lt.p('E'), lah.p('W')); K.line('conn', colWall(C, 1, 84), lz.p('W')); K.line('elec', lz.p('E'), il.p('W'));
  K.put(`<path d="M38 96 V158" class="fbr"/>` + T(34, 128, 'LT 1', 'sm', 'end') + T(300, 62, 'TO FLARE', 'good') + T(234, 88, 'to the SIS: trips the feed', 'sm') + GOOD(150, 84, 20)
    + T(110, 186, 'full-range LT + independent', 'good') + T(110, 198, 'high-high level on its own tap', 'good'));
 },
 capeco: (K, on) => {
  const tk = K.sym('TK-1', 'tank', 170, 135, 140, 128);
  K.put(T(4, 130, 'FROM SHIP') + ARROW(36, 150, 'r'));
  if (!on) {
    K.line('pipe', K.open(4, 150, 'ship unloading'), tankWall(tk, -1, 150));
    const lg = inst(K, 'LG-1', 262, 125, 'LG 1'); K.line('conn', tankWall(tk, 1, 125), lg.p('W'));
    return K.put(T(288, 129, 'float-and-tape gauge only', 'bad') + BAD(262, 125, 20) + T(230, 211, 'no independent high-high level,', 'bad') + T(230, 223, 'no automatic stop', 'bad'));
  }
  /* corrected: a normal level transmitter tapped near the bottom (hydrostatic, so it reads the full height), and an
     independent high-high level on its own tap at the high-high level that closes the fill valve */
  const xv = K.sym('XV-1', 'esdv', 0, 0, 26.4, 28.6, 0, { pin: [24, 40, 80, 150] });
  K.line('pipe', K.open(4, 150, 'ship unloading'), xv.p('W')); K.line('pipe', xv.p('E'), tankWall(tk, -1, 150));
  const lz = inst(K, 'LZT-2', 262, 115, 'LZT 2'), il = inst(K, 'I-2', 322, 115, 'I', 'logic', 13), lt = inst(K, 'LT-1', 262, 182, 'LT 1'), li = inst(K, 'LI-1', 322, 182, 'LI 1', 'dcs');
  K.line('conn', tankWall(tk, 1, 115), lz.p('W')); K.line('elec', lz.p('E'), il.p('W')); K.line('elec', il.p('N'), xv.p('A'), { steps: 'V40 H80' });
  K.line('conn', tankWall(tk, 1, 182), lt.p('W')); K.line('elec', lt.p('E'), li.p('W'));
  K.put(T(340, 119, 'trip', 'sm') + T(342, 186, 'normal level', 'sm') + GOOD(262, 115, 20) + GOOD(80, 141, 18) + T(230, 211, 'independent high-high level', 'good') + T(230, 223, 'closes the fill valve', 'good'));
 },
 formosa: (K, on) => {
  /* two look-alike reactors; each bottom valve is held shut by an interlock on reactor pressure */
  const valves = [100, 300].map((x, i) => {
    const R = K.sym(`D-${i}`, 'reactor', x, 92, 61.44, 128), v = K.sym(`XV-${i}`, 'v_ball_piston', 0, 0, 26, 26, 90, { pin: [24, 36, x, 175] });
    K.line('pipe', R.p('S'), v.p('W')); K.line('pipe', v.p('E'), K.open(x, 214, 'to the stripper'));
    const ps = inst(K, `PSH-${i}`, x + 80, 100, `PSH ${i + 1}`, 'field', 14), il = inst(K, `I-${i}`, x + 80, 175, 'I', 'logic', 12);
    K.line('conn', reactorWall(R, 1, 100), ps.p('W')); K.line('elec', ps.p('S'), il.p('N')); K.line('elec', il.p('W'), v.p('A'));
    K.put(T(x - 30, 196, 'FC', 'sm'));
    return { R, v, il };
  });
  if (!on) return K.put(T(85, 16, 'D3__') + T(285, 16, 'D3__') + `<path d="M346 214 C346 200 330 194 313 182" class="fhose"/>` + T(352, 212, 'emergency air hose', 'bad') + BAD(312, 175, 14)
    + T(110, 224, 'look-alike reactors, look-alike labels', 'bad'));
  const hs = inst(K, 'HS-3', 430, 175, 'HS 3', 'field', 12); K.line('elec', hs.p('W'), valves[1].il.p('E'));
  K.put(T(66, 16, 'D306 (GROUP A)') + T(266, 16, 'D310 (GROUP B)') + T(421, 155, 'KL', 'good') + GOOD(430, 175, 17) + T(110, 212, 'override only by a key-locked switch', 'good') + T(110, 224, 'that acts through the interlock', 'good'));
 },
};
/** The drawing for a case, with its netlist (the unit tests audit every case in both states). */
F.drawing = (id, on) => { const K = sheetFor(id, on); DRAW[id](K, on); return { svg: `<svg viewBox="0 0 460 230" class="fgsvg" role="img" aria-label="${esc(id + (on ? ' corrected' : ' as found'))}">${K.svg()}</svg>`, net: K.net }; };
F.cases = Object.keys(DRAW);
const caseSVG = (id, on) => F.drawing(id, on).svg;

/* ---------- page ---------- */
const SEC = F.sections = [['fg-cases', 'Incidents → P&ID lessons'], ['fg-edge', 'Edge cases'], ['fg-traps', 'Terminology traps'], ['fg-pack', 'Package checklists'], ['fg-ed', 'Editions'], ['fg-sym', 'Symbol systems'], ['fg-lib', 'Books and free PDFs']];
const CONF = {primary:['Primary source', 'good'], secondary:['Secondary source: verify', 'warn'], practice:['Industry practice: project-specific', 'blue'], concept:['Concept summary: consult the standard', '']};
const srcList = s => s && s.length ? `<p class="small fgsrc">Sources: ${s.map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join(' · ')}</p>` : '';
const groups = [...new Set(FG.topics.map(t => t.group))];
let checks = {}; try { checks = JSON.parse(localStorage.getItem('pea-fg-checks') || '{}'); } catch (e) { checks = {}; }
const saveChecks = () => { try { localStorage.setItem('pea-fg-checks', JSON.stringify(checks)); } catch (e) {} };

F.page = () => ui.sheet({title:'Field guide: edge cases and incident lessons', desc:'What experienced reviewers look for, and why', number:'LIB-FG-001'}, `<header class="phead"><h1>Field guide: edge cases and incident lessons</h1><p class="lead">The details that tutorials skip and design reviews catch. Each lesson is tied to a published incident investigation, a free regulator guide or a standard, and each item says how firmly it is sourced.</p></header>
 <nav class="toc" aria-label="Sections">${SEC.map(s => `<a href="#${s[0]}" data-jump="${s[0]}">${s[1]}</a>`).join('')}</nav>
 <div class="note warn"><b>Teaching material.</b> Drawings are simplified, original illustrations of the lesson, not reproductions of the plants involved. Standard requirements are paraphrased; verify against the current purchased edition and your project procedures. This page does not give isolation or bypass instructions for real plant.</div>

 <section class="lesson" id="fg-cases"><h2>Incidents → P&amp;ID lessons</h2><p>Investigations by the US Chemical Safety Board (CSB) keep finding the same P&amp;ID-level problems: relief paths a valve can block, abandoned branches, overfill protection that depends on the gauge it is meant to back up, relief discharged where people are, and interlocks that can be defeated in the field. For the drawn cases, switch between <b>as found</b> and <b>corrected</b>.</p>
 <div class="fgcases">${FG.cases.map(c => `<article class="fgcase" id="case-${c.id}"><header><h3>${esc(c.name)}</h3><p class="small">${c.year}${c.deaths ? ` · ${c.deaths} killed` : ''}${c.injured ? ` · ${c.injured} injured` : ''}</p></header>
  ${c.drawn ? `<div class="fgdraw"><div class="seg" role="group" aria-label="Drawing state"><button type="button" class="on" data-case="${c.id}" data-on="0">As found</button><button type="button" data-case="${c.id}" data-on="1">Corrected</button></div><div class="fgfig" data-fig="${c.id}">${caseSVG(c.id, false)}</div></div>` : ''}
  <dl class="kv"><dt>What happened</dt><dd>${esc(c.what)}</dd><dt>P&amp;ID lesson</dt><dd><b>${esc(c.lesson)}</b></dd><dt>Review check</dt><dd>${esc(c.check)}</dd></dl>${srcList(c.src)}</article>`).join('')}</div></section>

 <section class="lesson" id="fg-edge"><h2>Edge cases reviewers look for</h2><div class="libbar"><label class="sr" for="fg-q">Search edge cases</label><input id="fg-q" class="search" placeholder="Search: car seal, DIB, tube rupture, seal plan…" autocomplete="off"><label class="sr" for="fg-g">Topic group</label><select id="fg-g" class="libsel"><option value="">All topics (${FG.topics.length})</option>${groups.map(g => `<option>${esc(g)}</option>`).join('')}</select></div><div class="fgtopics"></div></section>

 <section class="lesson" id="fg-traps"><h2>Terminology traps: test yourself</h2><p>Ten questions on the words and tags that mislead even experienced readers.</p><div class="fgquiz"></div></section>

 <section class="lesson" id="fg-pack"><h2>Equipment package checklists</h2><p>What a complete P&amp;ID around common equipment shows. Tick items as you check a drawing; ticks are kept on this device only. Items marked with an incident or topic link back to the reason.</p><div class="fgpacks">${FG.packages.map(p => `<details class="fgpack" id="pack-${p.id}"><summary><b>${esc(p.name)}</b> <span class="pill" data-pc="${p.id}"></span></summary>${p.verify ? '<p class="small note warn">Practice-based list (burner management and heater standards not reviewed here): confirm against your company standard.</p>' : ''}<ul class="chk">${p.items.map((it, i) => `<li><label><input type="checkbox" data-ck="${p.id}:${i}"> ${esc(it[0])}</label>${it[1] ? ` <span class="pill">${esc(it[1])}</span>` : ''}</li>`).join('')}</ul>${p.eq ? `<p class="small"><a href="#equipment-${p.eq}">Equipment lesson</a></p>` : ''}<button type="button" class="btn ghost sm" data-reset="${p.id}">Clear ticks</button></details>`).join('')}</div></section>

 <section class="lesson" id="fg-ed"><h2>Edition awareness</h2><p>Drawings and design bases cite editions. Knowing what changed stops you applying today's rule to yesterday's drawing, or the reverse.</p><div class="scroll"><table class="tbl stack"><thead><tr><th>Document</th><th>What changed</th><th>Why it matters</th></tr></thead><tbody>${FG.editions.map(e => `<tr><td><b>${esc(e[0])}</b></td><td>${esc(e[1])}</td><td>${esc(e[2])}</td></tr>`).join('')}</tbody></table></div></section>

 <section class="lesson" id="fg-sym"><h2>Symbol systems around the world</h2><p>The standards are layered rather than competing: ISO 10628 covers diagram types and equipment, valve and piping symbols; instruments come from ISA-5.1 in US practice, or ISO 14617 and IEC 62424 in European practice. Company legends then deviate from all of them.</p><div class="scroll"><table class="tbl stack"><thead><tr><th>System</th><th>Where</th><th>Covers</th><th>Watch out</th></tr></thead><tbody>${FG.symsys.map(s => `<tr><td><b>${esc(s[0])}</b></td><td>${esc(s[1])}</td><td>${esc(s[2])}</td><td>${esc(s[3])}</td></tr>`).join('')}</tbody></table></div>
 <h3>The same item, drawn differently</h3><ul>${FG.symdiff.map(d => `<li>${esc(d)}</li>`).join('')}</ul><p class="small">Reported by symbol-comparison sites; verify against the purchased standards before drawing to them. Your project legend always governs.</p></section>

 <section class="lesson" id="fg-lib"><h2>Books and free PDFs</h2><h3>Free and legal</h3><div class="scroll"><table class="tbl stack"><thead><tr><th>Resource</th><th>Publisher</th><th>Good for</th></tr></thead><tbody>${FG.free.map(f => `<tr><td><a href="${esc(f[3])}" target="_blank" rel="noopener"><b>${esc(f[0])}</b></a></td><td>${esc(f[1])}</td><td>${esc(f[2])}</td></tr>`).join('')}</tbody></table></div>
 <h3>Books worth buying or borrowing</h3><p class="small">None of these has a legal free copy. PDFs on file-sharing sites are pirated; use a library, the publisher, or your employer's engineering library subscription.</p><div class="scroll"><table class="tbl stack"><thead><tr><th>Title</th><th>Author</th><th>Edition</th><th>Uniquely good for</th></tr></thead><tbody>${FG.books.map(b => `<tr><td>${b[5] ? `<a href="${esc(b[5])}" target="_blank" rel="noopener"><b>${esc(b[0])}</b></a>` : `<b>${esc(b[0])}</b>`}</td><td>${esc(b[1])}</td><td>${esc(b[2])}</td><td>${esc(b[3])}</td></tr>`).join('')}</tbody></table></div>
 <p class="small">Standards themselves (ISA-5.1, PIP PIC001, NORSOK, API, ASME, ISO) are paid. Shell DEP and Saudi Aramco standards are proprietary; copies circulating online are not authorised.</p></section>`);

const topicHTML = t => `<details class="fgtopic" id="topic-${t.id}"><summary><span><b>${esc(t.title)}</b><span class="small">${esc(t.group)}</span></span><span class="pill ${CONF[t.conf][1]}">${CONF[t.conf][0]}</span></summary><div class="fgtb"><ul>${t.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><p class="fgcheck"><b>On the drawing:</b> ${esc(t.check)}</p>${t.verify ? `<p class="small note warn">${esc(t.verify)}</p>` : ''}${srcList(t.src)}<button type="button" class="ask" data-ask="${esc('Explain this P&ID review point with an example: ' + t.title)}">Ask the assistant about it</button></div></details>`;

F.init = root => {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-case]'); if (b) { A.$$(`[data-case="${b.dataset.case}"]`, root).forEach(x => x.classList.toggle('on', x === b)); A.$(`[data-fig="${b.dataset.case}"]`, root).innerHTML = caseSVG(b.dataset.case, b.dataset.on === '1'); }
    const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); const el = A.$('#' + j.dataset.jump, root); el && el.scrollIntoView({block:'start'}); }
    const r = e.target.closest('[data-reset]'); if (r) { Object.keys(checks).filter(k => k.startsWith(r.dataset.reset + ':')).forEach(k => delete checks[k]); saveChecks(); A.$$(`[data-ck^="${r.dataset.reset}:"]`, root).forEach(c => c.checked = false); counts(); }
  });
  const q = A.$('#fg-q', root), g = A.$('#fg-g', root), out = A.$('.fgtopics', root);
  const draw = () => { const t = q.value.trim().toLowerCase(), gv = g.value; const list = FG.topics.filter(x => (!gv || x.group === gv) && (!t || [x.title, x.group, x.check, ...x.points].join(' ').toLowerCase().includes(t)));
    out.innerHTML = groups.filter(gg => list.some(x => x.group === gg)).map(gg => `<h3>${esc(gg)}</h3>${list.filter(x => x.group === gg).map(topicHTML).join('')}`).join('') || '<p>No topic matches.</p>'; };
  q.addEventListener('input', draw); g.addEventListener('change', draw); draw();
  const counts = () => FG.packages.forEach(p => { const n = p.items.filter((_, i) => checks[p.id + ':' + i]).length; A.$(`[data-pc="${p.id}"]`, root).textContent = `${n} / ${p.items.length}`; });
  A.$$('[data-ck]', root).forEach(c => { c.checked = !!checks[c.dataset.ck]; c.addEventListener('change', () => { if (c.checked) checks[c.dataset.ck] = 1; else delete checks[c.dataset.ck]; saveChecks(); counts(); }); }); counts();
  const qz = A.$('.fgquiz', root); let score = 0, done = 0;
  qz.innerHTML = FG.traps.map((t, i) => `<fieldset class="fgq" data-qi="${i}"><legend><b>${i + 1}.</b> ${esc(t[0])}</legend>${t[1].map((o, k) => `<button type="button" class="qo" data-k="${k}">${esc(o)}</button>`).join('')}<p class="fgexp" hidden></p></fieldset>`).join('') + '<p class="fgscore" aria-live="polite"></p>';
  qz.addEventListener('click', e => { const o = e.target.closest('.qo'); if (!o) return; const fs = o.closest('.fgq'), t = FG.traps[+fs.dataset.qi], ok = +o.dataset.k === t[2];
    A.$$('.qo', fs).forEach(x => { x.disabled = true; if (+x.dataset.k === t[2]) x.classList.add('right'); }); if (!ok) o.classList.add('wrong');
    const ex = A.$('.fgexp', fs); ex.hidden = false; ex.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${esc(t[3])}`; done++; if (ok) score++;
    A.$('.fgscore', qz).textContent = `${score} of ${done} answered correctly${done === FG.traps.length ? ' — all done' : ''}.`; });
};

/* ---------- links from the existing libraries ---------- */
const VALVE_TOPICS = {'dbb-valve':['dbb', 'cavity'], 'ball-trunnion':['dbb', 'cavity'], 'ball-floating':['cavity'], 'gate':['cavity'], 'gate-wedge':['cavity'], 'gate-parallel':['cavity'], 'psv':['relief-path', 'relief-dest'], 'psv-conv':['relief-path', 'relief-dest'], 'psv-bellows':['relief-path', 'relief-dest'], 'psv-pilot':['relief-path', 'relief-dest'], 'tsv':['thermal'], 'rd':['relief-dest'], 'prv-reducing':['spec-break'], 'cv-globe':['valvespecs', 'hydraulics', 'isolation'], 'check-swing':['hydraulics'], 'check-dualplate':['hydraulics'], 'esdv':['deadleg', 'interlock'], 'sdv':['interlock'], 'cv-level':['blowby'], 'minflow':['relief-path'], 'firesafe':['valvespecs']};
const EQ_PACK = {pump:'pump', comp:'recip', hx:'hx', column:'column', fired:'heater', tank:'tank', sep:'sep', vessel:'sep'};
const tlink = id => { const t = FG.topics.find(x => x.id === id); return t ? `<a href="#field-guide" data-anchor="topic-${id}">${esc(t.title)}</a>` : ''; };
if (A.lib) {
  const vi = A.lib.vItem; A.lib.vItem = v => { const h = vi(v), ts = VALVE_TOPICS[v.id]; return ts ? h.replace('<nav class="pn" aria-label="Previous and next">', `<section class="lesson fglink"><h2>Field notes</h2><p>Edge cases and incident lessons for this valve: ${ts.map(tlink).join(' · ')}</p></section><nav class="pn" aria-label="Previous and next">`) : h; };
  const ei = A.lib.eqItem; A.lib.eqItem = e => { const h = ei(e), p = EQ_PACK[e.fam]; const pk = p && FG.packages.find(x => x.id === p); return pk ? h.replace('<nav class="pn" aria-label="Previous and next">', `<section class="lesson fglink"><h2>Complete P&amp;ID package</h2><p>What a complete P&amp;ID around this kind of equipment shows: <a href="#field-guide" data-anchor="pack-${pk.id}">${esc(pk.name)} checklist</a>.</p></section><nav class="pn" aria-label="Previous and next">`) : h; };
}
document.addEventListener('click', e => { const a = e.target.closest('a[data-anchor^="topic-"],a[data-anchor^="pack-"]'); if (a) setTimeout(() => { const d = document.getElementById(a.dataset.anchor); if (d && d.tagName === 'DETAILS') d.open = true; }, 300); });

const dyn0 = A.dynRoute;
A.dynRoute = r => r === 'field-guide' ? {html:F.page(), init:F.init, title:'Field guide: edge cases and incident lessons'} : dyn0(r);
}
{ if (A.lib && A.lib.pipingPage) { const pp = A.lib.pipingPage; A.lib.pipingPage = () => pp()
  .replace(/(<section class="lesson" id="pblind"><h2>[^<]*<\/h2>)/, '$1<p class="note">Field guide: <a href="#field-guide" data-anchor="topic-isolation">isolation hierarchy (HSG253)</a> · <a href="#field-guide" data-anchor="topic-dbb">the DBB / DIB-1 / DIB-2 trap</a> · <a href="#field-guide" data-anchor="topic-deadleg">dead legs and abandoned piping</a></p>')
  .replace(/(<section class="lesson" id="pclass"><h2>[^<]*<\/h2>)/, '$1<p class="note">Field guide: <a href="#field-guide" data-anchor="topic-spec-break">spec breaks and pressure letdown</a> · <a href="#field-guide" data-anchor="topic-b313cat">B31.3 fluid service categories</a> · <a href="#field-guide" data-anchor="topic-valvespecs">hydrotest vs flange rating</a></p>')
  .replace(/(<section class="lesson" id="pcodes"><h2>[^<]*<\/h2>)/, '$1<p class="note">Edition changes for ISA-5.1, API 521, PIP PIC001 and DEXPI, and the free documents among these, are in the <a href="#field-guide" data-anchor="fg-ed">field guide</a>.</p>'); } }
