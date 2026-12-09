/* Converted from the original OpenPID js/pid.js into an ES module. */
import { A } from './kernel.js';
import { SYM, symSVG, symAt } from './symbols/index.js';
import { arrowHead, centreFor, fitDash, lenOf, placement, trimEnd } from './drawkit.js';
/* PID-TRAIN-001: renderer (from structured data), explanation builder and interactive viewer. */
{
const D = A.data, esc = A.esc;
const ELS = [...D.elements, ...D.sheetElements];
const BY = Object.fromEntries(ELS.map(e => [e.id, e]));
const EQUIP = Object.fromEntries(D.equipment.map(e => [e.id, e]));
const VALV = Object.fromEntries(D.valves.map(v => [v.id, v]));
const P = pts => pts.map(p => p.join(',')).join(' ');
const arrow = (x, y, d) => ({r:`M${x} ${y} l-9 -4.5 v9 z`, l:`M${x} ${y} l9 -4.5 v9 z`, d:`M${x} ${y} l-4.5 -9 h9 z`, u:`M${x} ${y} l-4.5 9 h9 z`})[d];
/* Valve bodies are filled with paper so the pipe they sit on does not show through them: the line appears to stop at
   the body, as it does on a drafted P&ID. Triangles in each symbol's own units. */
const BT = [[5, 2], [24, 12], [5, 22], [43, 2], [24, 12], [43, 22]], BODY = {eq_valve:BT, eq_globe:BT, check:BT, eq_cv:BT.map(([x, y]) => [x, y + 19.75]), esdv:BT.map(([x, y]) => [x, y + 28])};
const bodyFill = (key, pl) => { const q = BODY[key].map(([x, y]) => pl.at(x, y)); return `<path class="vfill" d="M${q[0]} L${q[1]} L${q[2]} Z M${q[3]} L${q[4]} L${q[5]} Z"/>`; };
/* instrument bubbles are drawn with an 18-unit radius, the radius every instrument line on the sheet ends at */
const BUB = 43.2, IL = 40.8;
const nameOf = id => { const e = BY[id]; if (!e) return esc(id); return `<button type="button" class="elink" data-goto="${e.id}">${esc(e.tag || e.label)}</button>`; };
const label = id => { const e = BY[id]; return e ? (e.tag ? e.tag + ' ' : '') + e.label : id; };

/* ---------------- rendering ---------------- */
function lineParts(g, extraClass = '') {
  const segs = g.kind === 'line' ? [g.pts] : g.kind === 'multi' ? g.paths : null;
  const open = cls => cls.startsWith('pipe') && g.open ? ` data-open="${g.open}"` : '';   // a deliberate open end (to a utility header or drain system)
  const draw = cls => segs ? segs.map(s => `<polyline class="${cls}" points="${P(s)}"${open(cls)}/>`).join('') : `<path class="${cls}" d="${g.d}"${open(cls)}/>`;
  let s = draw('under') + draw('pipe ' + extraClass) + draw('hit');
  (g.arrows || []).forEach(a => s += `<path class="arrow" d="${arrow(...a)}"/>`);
  if (g.cap) s += `<path class="pipe thinp" d="M${g.cap[0]} ${g.cap[1]} H${g.cap[2]}" data-open="start end"/>`;   // the cap closing a vent
  if (g.tail) s += `<text class="lbl b" x="${g.tail[1]}" y="${g.tail[2]}">${esc(g.tail[0])}</text>`;
  return s;
}
function renderEl(e) {
  const g = e.geom; if (!g) return '';
  const attrs = `class="el t-${e.type}${e.style ? ' s-' + e.style : ''}" data-id="${e.id}" data-layers="${e.layers.join(' ')}" tabindex="0" role="button" aria-label="${esc((g.kind === 'bubble' ? g.letters + ' ' + g.num + ', ' : e.tag ? e.tag + ', ' : '') + e.label)}"`;
  let s = '';
  switch (g.kind) {
    case 'line': case 'multi': case 'path':
      s = lineParts(g, e.style === 'thin' || e.type === 'tap' ? 'thinp' : e.style === 'flare' ? 'flarep' : '');
      if (g.lno && e.tag) s += `<text class="lno" x="${g.lno[0]}" y="${g.lno[1]}" text-anchor="${g.lno[2]}">${esc(e.tag)}</text>`;
      if (g.lno2 && e.tag) s += `<text class="lno" x="${g.lno2[0]}" y="${g.lno2[1]}" text-anchor="${g.lno2[2]}">${esc(e.tag)}</text>`;
      break;
    case 'sig': { const body = trimEnd(g.pts, 8), [d, gp] = fitDash(lenOf(body));   // dashes fitted to the length; arrowhead tip on the destination
      s = `<polyline class="sigl" points="${P(body)}" style="--dash:${d} ${gp}" data-tip="end:${g.pts.at(-1).join(',')}"/><path class="sarrow" d="${arrowHead(g.pts.at(-2), g.pts.at(-1), 8, 3.5)}" data-head=""/><polyline class="hit" points="${P(g.pts)}"/>`; break; }
    case 'hdrum': s = `<rect class="bg" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="30" ry="55"/><rect class="eqo" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="30" ry="55"/><path class="eqo" d="M${g.x+30} ${g.y+2} V${g.y+g.h-2} M${g.x+g.w-30} ${g.y+2} V${g.y+g.h-2}" stroke-dasharray="3 4"/><text class="eqt" x="${g.x+g.w/2}" y="${g.y+g.h/2-4}" text-anchor="middle">${esc(e.tag)}</text><text class="lbl" x="${g.x+g.w/2}" y="${g.y+g.h/2+13}" text-anchor="middle">FEED DRUM</text><rect class="hit" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}"/>`; break;
    case 'pump': s = `<circle class="bg" cx="${g.x}" cy="${g.y-7}" r="26"/>${symAt('eq_pump', g.x, g.y, 70, 70)}<text class="eqt sm" x="${g.x}" y="${g.y+53}" text-anchor="middle">${esc(e.tag)}</text><rect class="hit" x="${g.x-37}" y="${g.y-37}" width="74" height="96"/>`; break;
    case 'exchanger': s = `<rect class="bg" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="30"/><rect class="eqo" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="30"/><path class="eqo" d="M${g.x+135} ${g.y} V${g.y+g.h} M${g.x+135} ${g.y+15} H${g.x+25} A15 15 0 0 0 ${g.x+25} ${g.y+45} H${g.x+135}"/><text class="eqt sm" x="${g.x+78}" y="${g.y+35}" text-anchor="middle">${esc(e.tag)}</text><rect class="hit" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}"/>`; break;
    case 'offpage': { const x = g.x, y = g.y, r = g.dir === 'right';
      const pts = r ? `${x},${y-12} ${x+66},${y-12} ${x+80},${y} ${x+66},${y+12} ${x},${y+12}` : `${x+80},${y-12} ${x+14},${y-12} ${x},${y} ${x+14},${y+12} ${x+80},${y+12}`;
      s = `<polygon class="opbox" points="${pts}"/><text class="opt" x="${x+40+(r?-4:4)}" y="${y+3.5}" text-anchor="middle">${esc(g.text)}</text><text class="lbl sm" x="${x<600?x:x+80}" y="${y-17}" text-anchor="${x<600?'start':'end'}">${esc(g.sub)}</text><rect class="hit" x="${x}" y="${y-14}" width="80" height="28"/>`; break; }
    case 'valve': { const m = Math.max(g.w, g.h);
      s = `${bodyFill(g.sym, placement(g.sym, g.x, g.y, g.w, g.h, g.rot || 0))}${symAt(g.sym, g.x, g.y, g.w, g.h, g.rot || 0)}${g.label ? `<text class="lbl" x="${g.x+g.label[1]}" y="${g.y+g.label[2]}" text-anchor="${g.label[3]||'middle'}">${esc(g.label[0])}</text>` : ''}<rect class="hit" x="${g.x-m/2-4}" y="${g.y-m/2-4}" width="${m+8}" height="${m+8}"/>`; break; }
    case 'cv': { const [cx, cy] = centreFor('eq_cv', 36, 36, g.rot, 24, 31.75, g.x, g.y);   // body centre on the pipe
      s = `${bodyFill('eq_cv', placement('eq_cv', cx, cy, 36, 36, g.rot))}${symAt('eq_cv', cx, cy, 36, 36, g.rot)}<text class="lbl b" x="${g.tx}" y="${g.ty}" text-anchor="middle">${esc(e.tag)}</text><text class="lbl sm" x="${g.tx}" y="${g.ty+12}" text-anchor="middle">${esc(e.fail)}</text><rect class="hit" x="${g.x-20}" y="${g.y-24}" width="40" height="44"/>`; break; }
    case 'psv': s = `${symAt('eq_psv', g.x, g.y, 40, 40)}<text class="lbl b" x="${g.x-38}" y="${g.y-14}" text-anchor="end">${esc(e.tag)}</text><text class="lbl sm" x="${g.x-38}" y="${g.y-1}" text-anchor="end">SET 10 barg *</text><rect class="hit" x="${g.x-22}" y="${g.y-22}" width="42" height="42"/>`; break;
    case 'esdv': s = `${bodyFill('esdv', placement('esdv', g.x, g.y, 36, 39))}${symAt('esdv', g.x, g.y, 36, 39)}<text class="lbl b" x="${g.x}" y="${g.y+44}" text-anchor="middle">${esc(e.tag)}</text><text class="lbl sm" x="${g.x}" y="${g.y+56}" text-anchor="middle">FC</text><rect class="hit" x="${g.x-22}" y="${g.y-22}" width="44" height="80"/>`; break;
    case 'bubble': { const name = {field:'eq_bub_field', dcs:'dcs'}[g.bub], inl = g.bub !== 'field';
      s = `<circle class="bg" cx="${g.x}" cy="${g.y}" r="18"/>${symAt(name, g.x, g.y, BUB, BUB)}<text class="tagt${g.letters.length>3?' tight':''}" x="${g.x}" y="${g.y + (inl ? -3.5 : -1)}" text-anchor="middle">${esc(g.letters)}</text> <text class="tagn" x="${g.x}" y="${g.y+10}" text-anchor="middle">${esc(g.num)}</text><rect class="hit" x="${g.x-20}" y="${g.y-20}" width="40" height="40"/>`; break; }
    case 'interlock': { /* the tag and its one-line description sit under the diamond, or beside it (note: 'left') where a signal leaves from below */
      const L = g.note === 'left', tx = L ? g.x - 26 : g.x, ty = L ? g.y - 5 : g.y + 30, an = L ? 'end' : 'middle';
      s = `${symAt('interlock', g.x, g.y, IL, IL)}<text class="lbl b" x="${tx}" y="${ty}" text-anchor="${an}">${esc(e.tag)}</text><text class="lbl sm" x="${tx}" y="${ty + 14}" text-anchor="${an}">LSHH-102 CLOSES</text><text class="lbl sm" x="${tx}" y="${ty + 25}" text-anchor="${an}">ESDV-101</text>`
        + (L ? `<rect class="hit" x="${g.x - 112}" y="${g.y - 20}" width="132" height="40"/>` : `<rect class="hit" x="${g.x-20}" y="${g.y-20}" width="40" height="56"/>`); break; }
    case 'lg': { const X = D.sheetGeometry.drumX; s = `<polyline class="pipe thinp" points="${X(236, -1)},236 ${g.x + 12},236"/><polyline class="pipe thinp" points="${X(282, -1)},282 ${g.x + 12},282"/><rect class="bg" x="${g.x}" y="${g.y}" width="12" height="62"/><rect class="eqo" x="${g.x}" y="${g.y}" width="12" height="62"/><path class="eqo" d="M${g.x+6} ${g.y+4} V${g.y+58}" stroke-dasharray="2 3"/><text class="lbl b" x="${g.x-6}" y="${g.y+34}" text-anchor="end">LG</text><text class="lbl" x="${g.x-6}" y="${g.y+46}" text-anchor="end">103</text><rect class="hit" x="${g.x-24}" y="${g.y-2}" width="40" height="66"/>`; break; }
    case 'alarm': { const w = g.text.length * 9 + 6, hx = g.anchor === 'start' ? g.x - 2 : g.anchor === 'end' ? g.x - w + 2 : g.x - w / 2;
      s = `<text class="alm" x="${g.x}" y="${g.y}" text-anchor="${g.anchor}">${esc(g.text)}</text><rect class="hit" x="${hx}" y="${g.y-12}" width="${w}" height="16"/>`; break; }
  }
  return `<g ${attrs}>${s}</g>`;
}
function sheetSVG() {
  const S = D.sheet, [W, H] = [S.viewBox[2], S.viewBox[3]];
  let s = `<rect x="0" y="0" width="${W}" height="${H}" class="paper"/><rect x="6" y="6" width="${W-12}" height="${H-12}" class="frame1"/><rect x="20" y="20" width="${W-40}" height="${H-40}" class="frame2"/><g class="hlLayer"></g>`;
  for (let i = 0; i < 8; i++) { const x = 20 + (W - 40) / 8 * (i + .5); s += `<text class="zone" x="${x}" y="16" text-anchor="middle">${i+1}</text><text class="zone" x="${x}" y="${H-9}" text-anchor="middle">${i+1}</text>`; if (i) { const xl = 20 + (W - 40) / 8 * i; s += `<path class="zl" d="M${xl} 6 V20 M${xl} ${H-20} V${H-6}"/>`; } }
  'ABCDE'.split('').forEach((c, i) => { const y = 20 + (H - 40) / 5 * (i + .5); s += `<text class="zone" x="13" y="${y+4}" text-anchor="middle">${c}</text><text class="zone" x="${W-13}" y="${y+4}" text-anchor="middle">${c}</text>`; if (i) { const yl = 20 + (H - 40) / 5 * i; s += `<path class="zl" d="M6 ${yl} H20 M${W-20} ${yl} H${W-6}"/>`; } });
  // drawing
  const [ox, oy] = S.origin;
  s += `<g class="drawing" transform="translate(${ox} ${oy})">${D.elements.map(renderEl).join('')}</g>`;
  // legend
  const lx = 1316, ly = 30, lw = 380, LH = 545;
  const leg = [['line','<line x1="0" y1="0" x2="54" y2="0" class="lg-pipe"/>','MAIN PROCESS LINE'],['line','<line x1="0" y1="0" x2="54" y2="0" class="lg-thin"/>','UTILITY LINE OR INSTRUMENT CONNECTION'],['line',`<line x1="0" y1="0" x2="46" y2="0" class="lg-sig" style="--dash:${fitDash(46).join(' ')}"/><path d="${arrowHead([0, 0], [54, 0], 8, 3.5)}" class="arrow"/>`,'ELECTRIC SIGNAL, ARROW SHOWS DIRECTION'],['line','<path d="M0 0 H22 A6 6 0 0 1 34 0 H54" class="lg-thin"/><line x1="28" y1="-12" x2="28" y2="12" class="lg-thin"/>','CROSSING, NOT CONNECTED (HOP)'],
    ['sym','eq_valve','GATE VALVE'],['sym','eq_globe','GLOBE VALVE'],['sym','check','CHECK VALVE'],['sym','eq_cv','CONTROL VALVE (FC / FO)'],['sym','eq_psv','SAFETY RELIEF VALVE'],['sym','esdv','ESD VALVE (ACTUATED ON/OFF)'],['sym','eq_bub_field','FIELD-MOUNTED INSTRUMENT'],['sym','dcs','DCS FUNCTION (CONTROL ROOM)'],['sym','interlock','INTERLOCK'],['sym','offpage','OFF-PAGE CONNECTOR'],['txt','PAH','ALARM (RED TEXT)']];
  let li = `<rect class="box" x="${lx}" y="${ly}" width="${lw}" height="${LH}"/><text class="boxh" x="${lx+12}" y="${ly+22}">LEGEND (EXCERPT)</text><line class="rule" x1="${lx}" x2="${lx+lw}" y1="${ly+32}" y2="${ly+32}"/>`;
  leg.forEach((r, i) => { const y = ly + 56 + i * 32;
    const sym = r[0] === 'line' ? `<g transform="translate(${lx+16} ${y})">${r[1]}</g>` : r[0] === 'txt' ? `<text class="alm" x="${lx+43}" y="${y+4}" text-anchor="middle">${r[1]}</text>` : symAt(r[1], lx+43, y, r[1]==='offpage'?54:r[1].startsWith('eq_bub')||r[1]==='dcs'||r[1]==='interlock'?28:34, r[1]==='offpage'?18:r[1]==='eq_cv'||r[1]==='eq_psv'||r[1]==='esdv'?34:r[1].startsWith('eq_bub')||r[1]==='dcs'||r[1]==='interlock'?28:17);
    li += sym + `<text class="lgt" x="${lx+86}" y="${y+4}">${r[2]}</text>`; });
  li += `<text class="lgs" x="${lx+12}" y="${ly+LH-10}">FULL LEGEND: PROJECT LEGEND SHEETS TAKE PRECEDENCE</text>`;
  s += `<g class="el t-sheet" data-id="LEGEND" data-layers="" tabindex="0" role="button" aria-label="Legend excerpt">${li}<rect class="hit" x="${lx}" y="${ly}" width="${lw}" height="${LH}"/></g>`;
  // notes
  const ny = 583, NH = 195; let nt = `<rect class="box" x="${lx}" y="${ny}" width="${lw}" height="${NH}"/><text class="boxh" x="${lx+12}" y="${ny+20}">NOTES</text><line class="rule" x1="${lx}" x2="${lx+lw}" y1="${ny+28}" y2="${ny+28}"/>`;
  let yy = ny + 42; S.notes.forEach((n, i) => { const words = n.split(' '); let line = ''; const lines = []; words.forEach(w => { if ((line + ' ' + w).length > 58) { lines.push(line); line = w; } else line = line ? line + ' ' + w : w; }); lines.push(line);
    lines.forEach((ln, j) => { nt += `<text class="nt" x="${lx+(j?28:12)}" y="${yy}">${j?'':(i+1)+'. '}${esc(ln)}</text>`; yy += 11.5; }); yy += 3; });
  s += `<g class="el t-sheet" data-id="NOTES" data-layers="" tabindex="0" role="button" aria-label="General notes">${nt}<rect class="hit" x="${lx}" y="${ny}" width="${lw}" height="${NH}"/></g>`;
  // callouts
  const cy = 786; let co = `<rect class="box" x="30" y="${cy}" width="1270" height="62"/>`;
  S.callouts.forEach((c, i) => { const x = 46 + i * 420; co += `<text class="boxh sm" x="${x}" y="${cy+24}">${esc(c[0])}</text><text class="nt" x="${x}" y="${cy+42}">${esc(c[1])}</text>`; });
  s += `<g class="el t-sheet" data-id="CALLOUTS" data-layers="" tabindex="0" role="button" aria-label="Equipment callouts">${co}<rect class="hit" x="30" y="${cy}" width="1270" height="62"/></g>`;
  // revisions
  const ry = 858, cols = [30, 90, 200, 820, 940, 1060, 1180, 1300]; let rv = `<rect class="box" x="30" y="${ry}" width="1270" height="114"/>`;
  const hd = ['REV','DATE','DESCRIPTION','BY','CHK','APP'];
  hd.forEach((h, i) => rv += `<text class="boxh sm" x="${cols[i]+10}" y="${ry+20}">${h}</text>`);
  rv += `<line class="rule" x1="30" x2="1300" y1="${ry+28}" y2="${ry+28}"/>`;
  S.revisions.forEach((r, k) => r.forEach((c, i) => rv += `<text class="nt" x="${cols[i]+10}" y="${ry+46+k*16}">${esc(c)}</text>`));
  [90,200,820,940,1060].forEach(x => rv += `<line class="rule" x1="${x}" x2="${x}" y1="${ry}" y2="${ry+114}"/>`);
  s += `<g class="el t-sheet" data-id="REVS" data-layers="" tabindex="0" role="button" aria-label="Revision table">${rv}<rect class="hit" x="30" y="${ry}" width="1270" height="114"/></g>`;
  // title block
  const tx = lx, ty = 786, tw = lw, th = 186;
  let tb = `<rect class="box tbk" x="${tx}" y="${ty}" width="${tw}" height="${th}"/>`;
  tb += `<text class="tbsm" x="${tx+10}" y="${ty+16}">PREPARED BY</text><text class="tbv" x="${tx+10}" y="${ty+32}">${esc(S.preparedBy.toUpperCase())}</text><line class="rule" x1="${tx}" x2="${tx+tw}" y1="${ty+40}" y2="${ty+40}"/>`;
  tb += `<text class="tbsm" x="${tx+10}" y="${ty+56}">TITLE</text><text class="tbt" x="${tx+10}" y="${ty+74}">FEED SEPARATION AND</text><text class="tbt" x="${tx+10}" y="${ty+92}">LIQUID TRANSFER SYSTEM</text><line class="rule" x1="${tx}" x2="${tx+tw}" y1="${ty+100}" y2="${ty+100}"/>`;
  const cells = [['DWG NO.', S.number, 140],['REV', S.rev, 40],['SCALE', S.scale, 52],['SHEET', S.sheet, 62],['DATE', S.date, 0]];
  let cx = tx; cells.slice(0,4).forEach(c => { tb += `<text class="tbsm" x="${cx+8}" y="${ty+114}">${c[0]}</text><text class="tbv mono" x="${cx+8}" y="${ty+130}">${esc(c[1])}</text>`; cx += c[2]; tb += `<line class="rule" x1="${cx}" x2="${cx}" y1="${ty+100}" y2="${ty+138}"/>`; });
  tb += `<text class="tbsm" x="${cx+6}" y="${ty+114}">DATE</text><text class="tbv mono" x="${cx+6}" y="${ty+130}" font-size="12">${S.date}</text><line class="rule" x1="${tx}" x2="${tx+tw}" y1="${ty+138}" y2="${ty+138}"/>`;
  tb += `<text class="tbsm" x="${tx+10}" y="${ty+152}">STATUS</text><text class="tbst" x="${tx+10}" y="${ty+168}">EDUCATIONAL SAMPLE —</text><text class="tbst" x="${tx+10}" y="${ty+181}">NOT FOR CONSTRUCTION OR OPERATION</text>`;
  s += `<g class="el t-sheet" data-id="TB" data-layers="" tabindex="0" role="button" aria-label="Title block">${tb}<rect class="hit" x="${tx}" y="${ty}" width="${tw}" height="${th}"/></g>`;
  s += `<text class="nt sm" x="1290" y="842" text-anchor="end">* INVENTED TEACHING DATA</text>`;
  return `<svg class="pidsvg" viewBox="${S.viewBox.join(' ')}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Practice P&amp;ID ${S.number}: ${S.title}">${s}</svg>`;
}

/* ---------------- explanations from structured data ---------------- */
const LINE_SVC = {P:'Process', CWS:'Cooling water supply', CWR:'Cooling water return', FL:'Flare', CD:'Closed drain'};
function parseLine(tag) { const m = String(tag).match(/^([\d.]+)"-([A-Z]+)-(\d+)-([A-Z0-9]+)$/); return m ? {size:m[1] + ' inch', svc:`${m[2]} (${LINE_SVC[m[2]] || 'see legend'})`, seq:m[3], cls:m[4]} : null; }
const linesOf = id => D.elements.filter(e => e.type === 'line' && (e.from === id || e.to === id));
function explain(id) {
  const e = BY[id]; if (!e) return null;
  const rows = [], paras = [];
  const loop = e.loop ? D.loops[e.loop] : null;
  const dec = e.tag && /\d/.test(e.tag) && !['equipment','line','connector'].includes(e.type) ? A.decoder.decode(e.tag) : null;
  if (e.type === 'equipment') {
    const lib = EQUIP[e.libRef], ins = linesOf(id).filter(l => l.to === id), outs = linesOf(id).filter(l => l.from === id);
    rows.push(['Equipment', `${esc(e.tag)}: ${esc(e.label)}`], ['Type', `<a href="#equipment-${lib.id}">${esc(lib.name)}</a> (${esc(lib.abbr)})`], ['Function', esc(lib.function)], ['Working principle', esc(lib.principle)]);
    if (e.libRef === 'centrifugal-pump') { const ref = x => BY[x] ? nameOf(x) : esc(String(x)); rows.push(['Suction connection', ins.map(l => `${nameOf(l.id)} from ${ref(l.from)} (suction header from V-101), through ${(l.via||[]).map(nameOf).join(', ')}`).join('<br>')], ['Discharge connection', outs.map(l => `${nameOf(l.id)} through ${(l.via||[]).map(nameOf).join(' then ')} into ${ref(l.to)}`).join('<br>')]); }
    else { rows.push(['Inlets', ins.map(l => `${nameOf(l.id)} (${esc(l.label)})`).join('<br>') || '—'], ['Outlets', outs.map(l => `${nameOf(l.id)} (${esc(l.label)})`).join('<br>') || '—']); }
    const vs = [...new Set(linesOf(id).flatMap(l => l.via || []))].filter(v => BY[v]);
    rows.push(['Associated valves', vs.map(nameOf).join(', ') || '—']);
    const lineIds = linesOf(id).map(l => l.id);
    const insts = D.elements.filter(x => ['instrument','controller'].includes(x.type) && (x.on === id || lineIds.includes(x.on)));
    rows.push(['Associated instruments', insts.map(x => nameOf(x.id)).join(', ') || '—']);
    if (e.id === 'E-101') rows.push(['Utilities', `${nameOf('L-CWS')} in, ${nameOf('L-CWR')} out through ${nameOf('TCV-101')}`]);
    rows.push(['Process role', esc(e.role)], ['If it is unavailable (educational scenario)', esc(e.ifUnavailable)]);
  } else if (e.type === 'instrument') {
    rows.push(['Instrument', `${esc(e.tag)}: ${esc(e.label)}`], ['Measured variable', esc(dec?.variable || '') + (loop ? ` — ${esc(loop.variable)}` : '')], ['Measurement location', esc(e.location || '')]);
    if (loop) { const ctl = loop.tags.find(t => /IC-|^I-/.test(t)), fv = loop.tags[loop.tags.length - 1];
      rows.push(['Associated loop', esc(loop.name)], ['Signal destination', e.signalTo ? nameOf(e.signalTo) : 'None: read locally'], ['Related controller', ctl ? nameOf(ctl) : '—'], ['Related final element', nameOf(fv)]);
      paras.push(esc(loop.explain)); }
    else rows.push(['Signal destination', 'None: read locally in the field']);
    if (e.role) paras.push(esc(e.role));
  } else if (e.type === 'controller') {
    rows.push(['Instrument', `${esc(e.tag)}: ${esc(e.label)}`], ['Location', esc(e.location)], ['Input from', nameOf(e.signalFrom)], ['Output to', nameOf(e.signalTo)], ['Alarms', (e.alarms || []).map(nameOf).join(', ') || '—'], ['Associated loop', esc(loop.name)]);
    paras.push(esc(loop.explain));
  } else if (e.type === 'controlvalve') {
    const lib = VALV[e.libRef];
    rows.push(['Valve', `${esc(e.tag)}: ${esc(e.label)}`], ['Installed on', `${nameOf(e.on)} (${esc(BY[e.on].label)})`], ['Driven by', nameOf(e.signalFrom)], ['Fail action', e.fail === 'FC' ? 'FC: closes on loss of air or signal' : 'FO: opens on loss of air or signal'], ['Associated loop', esc(loop.name)], ['Valve type', `<a href="#valve-${lib.id}">${esc(lib.name)}</a>`]);
    if (e.id === 'LCV-101') rows.push(['Control station', `${nameOf('BLK-1')} and ${nameOf('BLK-2')} block valves, bypass ${nameOf('L-1009')} with ${nameOf('BYP-V')}`]);
    paras.push(esc(e.role), esc(loop.explain));
  } else if (e.type === 'valve') {
    const lib = VALV[e.libRef];
    rows.push(['Valve', esc(e.label)], ['Type', `<a href="#valve-${lib.id}">${esc(lib.name)}</a>`], ['Installed on', `${nameOf(e.on)} (${esc(BY[e.on].label)})`], ['Normal position', esc(e.normal)], ['How it works', esc(lib.mechanism) + ' ' + esc(lib.opens)]);
    paras.push(esc(e.role));
  } else if (e.type === 'line' || e.type === 'tap') {
    const pl = parseLine(e.tag);
    rows.push(['Line', e.tag ? `<span class="mono">${esc(e.tag)}</span>` : 'Instrument process connection: a thin solid line, not line-numbered'], ['Description', esc(e.label)]);
    if (pl) rows.push(['Line number decoded', `Size ${esc(pl.size)} · service ${esc(pl.svc)} · sequence ${esc(pl.seq)} · piping class ${esc(pl.cls)} (illustrative format) <a href="#line-numbers" data-lineno="${esc(e.tag)}">Decode in detail</a>`]);
    if (e.service) rows.push(['Service', esc(e.service)]);
    rows.push(['Flow direction', `From ${BY[e.from] ? nameOf(e.from) : esc(e.from)} to ${BY[e.to] ? nameOf(e.to) : esc(e.to)}`]);
    if (e.via && e.via.length) rows.push(['Valves on this line', e.via.map(nameOf).join(', ')]);
    const eq = [e.from, e.to].filter(x => BY[x] && BY[x].type === 'equipment');
    rows.push(['Associated equipment', eq.map(nameOf).join(', ') || '—']);
  } else if (e.type === 'signal') {
    rows.push(['Signal', esc(e.label)], ['Type', 'Electric signal (dashed line), for example 4–20 mA or a discrete trip signal'], ['From', nameOf(e.from)], ['To', nameOf(e.to)], ['Direction', 'The arrowhead points the way the signal travels: from the measurement to the controller, from the controller to the valve.']);
    paras.push('Signal lines carry information, not fluid. They connect instruments, controllers and actuators and never connect to the pipes they cross. Instruments meet the process through solid instrument process connections instead.');
  } else if (e.type === 'safety') {
    const lib = VALV[e.libRef];
    rows.push(['Device', `${esc(e.tag)}: ${esc(e.label)}`], ['Type', `<a href="#valve-${lib.id}">${esc(lib.name)}</a>`], ['Installed on', nameOf(e.on)]);
    if (e.id === 'PSV-101') rows.push(['Set pressure', esc(e.setText)], ['Protects', nameOf(e.protects)], ['Discharges to', `${nameOf('L-1011')} → ${nameOf('OP-FLARE')}`], ['Isolation', `${nameOf('LO-V')} locked open`]);
    if (e.id === 'ESDV-101') { rows.push(['Fail action', 'FC: closes on loss of air or on a trip'], ['Tripped by', `${nameOf('LSHH-102')} through ${nameOf('I-101')}`]); paras.push(esc(loop.explain)); }
    paras.unshift(esc(e.role));
  } else if (e.type === 'interlock') {
    rows.push(['Interlock', esc(e.tag)], ['Cause', `${nameOf(e.signalFrom)} at high-high level`], ['Effect', `Close ${nameOf(e.signalTo)}`]);
    paras.push(esc(e.role), esc(loop.explain));
  } else if (e.type === 'alarm') {
    rows.push(['Alarm', `${esc(e.tag)}: ${esc(e.label)}`], ['Generated by', nameOf(e.source)], ['Associated loop', esc(loop.name)], ['Alarm or trip?', e.id === 'LAHH-102' ? 'Annunciates a trip that acts automatically' : 'Alarm: asks the operator to respond; it does not act on its own']);
    paras.push(esc(e.role));
  } else if (e.type === 'connector') {
    rows.push(['Connector', esc(e.label)], ['Direction', e.direction === 'in' ? 'Material enters this drawing here' : 'Material leaves this drawing here'], ['Line', nameOf(e.connects)], ['Continues on', esc(e.otherDrawing)]);
    paras.push('On a real P&ID set the connector carries the other drawing number, and often a zone reference, so you can follow the line onto the next sheet.');
  } else if (e.type === 'sheet') { paras.push(esc(e.role)); }
  if (dec && dec.ambiguity?.length && e.type !== 'line') paras.push(`<span class="small">Tag note: ${esc(dec.ambiguity[0])}</span>`);
  return {title: e.tag && e.type !== 'line' ? `${e.tag} · ${e.label}` : e.label, kind: e.type, rows, paras, id};
}
const explainHTML = x => !x ? '' : `<small class="kind">${esc(x.kind === 'controlvalve' ? 'control valve' : x.kind)}</small><h3 class="h4">${esc(x.title)}</h3>${x.rows.length ? `<dl class="kv">${x.rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>` : ''}${x.paras.map(p => `<p>${p}</p>`).join('')}<button type="button" class="ask" data-ask-el="${x.id}">Ask the assistant about this</button>`;

/* ---------------- viewer ---------------- */
const FULL = D.sheet.viewBox, DRAW = [10, 10, 1310, 770];
class Viewer {
  constructor(root, opts = {}) {
    this.root = root; this.mode = opts.mode || 'explore'; this.opts = opts;
    this.layers = new Set(['process','valves','control','safety']);
    root.classList.add('viewer'); root.dataset.mode = this.mode;
    root.innerHTML = `<div class="vtool" role="toolbar" aria-label="Drawing controls">
      <div class="seg" role="group" aria-label="Layers">${D.layers.map(l => `<button type="button" class="lay on" data-layer="${l[0]}" aria-pressed="true">${l[1]}</button>`).join('')}<button type="button" class="lay-all" data-all="1">Show all</button></div>
      <div class="seg" role="group" aria-label="Zoom"><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="fit">Fit drawing</button><button type="button" data-z="sheet">Whole sheet</button><button type="button" data-z="reset">Reset</button></div>
      <div class="vsearch"><label class="sr" for="vs-${opts.uid||'a'}">Find a tag or element</label><input id="vs-${opts.uid||'a'}" list="vl-${opts.uid||'a'}" placeholder="Find tag, e.g. LT-101" autocomplete="off"><datalist id="vl-${opts.uid||'a'}">${ELS.map(e => `<option value="${esc(e.tag || e.label)}">${esc(e.label)}</option>`).join('')}</datalist></div>
      <button type="button" class="legbtn" data-legend="1" aria-pressed="false">Legend</button></div>
      ${this.mode !== 'explore' ? '<div class="vtask" aria-live="polite"></div>' : ''}
      <div class="vcanvas">${sheetSVG()}<aside class="vinfo" hidden aria-live="polite"></aside><aside class="vlegend" hidden></aside><p class="vhint">Drag to pan · Ctrl + scroll or pinch to zoom · Tab to move between symbols</p></div>`;
    this.svg = A.$('svg', root); this.hl = A.$('.hlLayer', root); this.info = A.$('.vinfo', root); this.task = A.$('.vtask', root);
    this.vb = DRAW.slice(); this.apply(); this.bind(); this.legend();
    requestAnimationFrame(() => { if (root.clientWidth < 640) { const r = this.svg.getBoundingClientRect(), ar = r.width / (r.height || 1); this.set([70, 150, 470, 470 / ar]); } else this.fit(DRAW); });
    if (this.mode === 'walk') { this.step = A.store.state.walkthrough.step || 0; this.renderStep(); }
    if (this.mode === 'drill') this.startDrill();
    if (this.mode === 'tasks') { this.ti = 0; this.results = []; this.renderTask(); }
  }
  apply() { this.svg.setAttribute('viewBox', this.vb.map(n => +n.toFixed(1)).join(' ')); }
  scale() { const r = this.svg.getBoundingClientRect(); return Math.min(r.width / this.vb[2], r.height / this.vb[3]) || 1; }
  toUser(cx, cy) { const m = this.svg.getScreenCTM(); return m ? new DOMPoint(cx, cy).matrixTransform(m.inverse()) : {x:0, y:0}; }
  zoom(f, px, py) {
    const [x, y, w, h] = this.vb; const nw = Math.min(FULL[2] * 1.3, Math.max(180, w / f)), k = nw / w;
    const cx = px ?? x + w / 2, cy = py ?? y + h / 2;
    this.vb = [cx - (cx - x) * k, cy - (cy - y) * k, w * k, h * k]; this.apply();
  }
  set(vb) { this.vb = vb.slice(); this.apply(); }
  fit(region) { const r = this.svg.getBoundingClientRect(); const ar = r.width && r.height ? r.width / r.height : region[2] / region[3]; let [x, y, w, h] = region;
    if (w / h < ar) { const nw = h * ar; x -= (nw - w) / 2; w = nw; } else { const nh = w / ar; y -= (nh - h) / 2; h = nh; } this.set([x, y, w, h]); }
  bind() {
    const r = this.root, svg = this.svg, pts = new Map(); let pan = null, pinch = null; this.moved = false;
    svg.addEventListener('pointerdown', ev => { pts.set(ev.pointerId, ev); this.moved = false;
      if (pts.size === 1) pan = {x:ev.clientX, y:ev.clientY, vb:this.vb.slice(), id:ev.pointerId};
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = {d:Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), vb:this.vb.slice(), c:this.toUser((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2)}; pan = null; } });
    svg.addEventListener('pointermove', ev => { if (!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, ev);
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); this.vb = pinch.vb.slice(); this.zoom(d / pinch.d, pinch.c.x, pinch.c.y); this.moved = true; return; }
      if (pan) { const dx = ev.clientX - pan.x, dy = ev.clientY - pan.y;
        if (!this.moved && Math.hypot(dx, dy) > 6) { this.moved = true; try { svg.setPointerCapture(ev.pointerId); } catch (e) {} svg.classList.add('panning'); }
        if (this.moved) { const s = this.scale(); this.vb = [pan.vb[0] - dx / s, pan.vb[1] - dy / s, pan.vb[2], pan.vb[3]]; this.apply(); } } });
    const end = ev => { pts.delete(ev.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { pan = null; svg.classList.remove('panning'); } };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    svg.addEventListener('wheel', ev => { if (!(ev.ctrlKey || ev.metaKey)) return; ev.preventDefault(); const p = this.toUser(ev.clientX, ev.clientY); this.zoom(ev.deltaY < 0 ? 1.15 : 1 / 1.15, p.x, p.y); }, {passive:false});
    svg.addEventListener('click', ev => { if (this.moved) { this.moved = false; return; } const g = ev.target.closest('g.el'); if (g && !g.classList.contains('ghost')) this.pick(g.dataset.id); });
    svg.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('g.el')) { ev.preventDefault(); this.pick(ev.target.closest('g.el').dataset.id); } });
    svg.addEventListener('focusin', ev => { const g = ev.target.closest('g.el'); if (g) this.ensureVisible(g); });
    r.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b || !r.contains(b)) return;
      if (b.dataset.layer) { const l = b.dataset.layer; this.layers.has(l) ? this.layers.delete(l) : this.layers.add(l); this.applyLayers(); }
      if (b.dataset.all) { this.layers = new Set(D.layers.map(l => l[0])); this.applyLayers(); }
      if (b.dataset.z === 'in') this.zoom(1.3); if (b.dataset.z === 'out') this.zoom(1 / 1.3);
      if (b.dataset.z === 'fit') this.fit(DRAW); if (b.dataset.z === 'sheet') this.fit(FULL);
      if (b.dataset.z === 'reset') { this.fit(DRAW); this.layers = new Set(D.layers.map(l => l[0])); this.applyLayers(); this.clear(); this.closeInfo(); }
      if (b.dataset.legend) { const L = A.$('.vlegend', r); L.hidden = !L.hidden; b.setAttribute('aria-pressed', String(!L.hidden)); b.classList.toggle('on', !L.hidden); }
      if (b.dataset.goto) { this.pick(b.dataset.goto, true); }
      if (b.dataset.close) this.closeInfo();
      if (b.dataset.wstep) this.walk(+b.dataset.wstep); if (b.dataset.wgo) { this.step = +b.dataset.wgo; this.renderStep(); }
      if (b.dataset.wexit) { this.opts.onExit ? this.opts.onExit() : A.navigate('drawing'); }
      if (b.dataset.wrestart) { this.step = 0; this.renderStep(); }
      if (b.dataset.dnext) this.nextDrill(); if (b.dataset.drestart) this.startDrill();
    });
    const inp = A.$('.vsearch input', r);
    const go = () => { const v = inp.value.trim().toLowerCase(); if (!v) return; const e = ELS.find(x => (x.tag || '').toLowerCase() === v) || ELS.find(x => (x.tag || '').toLowerCase().includes(v) || x.label.toLowerCase().includes(v)); if (e) { this.pick(e.id, true); inp.value = ''; } else { this.showInfo(`<h3 class="h4">Not found</h3><p>No element matches "${esc(inp.value)}" on this drawing.</p>`); } };
    inp.addEventListener('change', go); inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } });
  }
  applyLayers() {
    A.$$('.lay', this.root).forEach(b => { const on = this.layers.has(b.dataset.layer); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    A.$$('g.el', this.svg).forEach(g => { const ls = g.dataset.layers ? g.dataset.layers.split(' ') : []; const vis = !ls.length || ls.some(l => this.layers.has(l)); g.classList.toggle('ghost', !vis); vis ? g.setAttribute('tabindex', '0') : g.setAttribute('tabindex', '-1'); });
    this.clear(); if (this.lastHL) this.highlight(this.lastHL.ids, this.lastHL.cls);
  }
  legend() { const L = A.$('.vlegend', this.root);
    L.innerHTML = `<div class="vlh"><b>Legend</b><button type="button" data-legend="1" aria-label="Close legend">×</button></div><div class="note warn">${esc(D.legendWarning)}</div>
      <h5>Lines</h5>${['process', 'utility', 'procconn', 'electric', 'data'].map(k => D.lineTypes.find(l => l.id === k)).map(l => `<div class="lrow"><svg viewBox="0 0 140 24" width="84" height="16" aria-hidden="true">${l.svg}</svg><span>${esc(l.name)}</span></div>`).join('')}
      <h5>Valves</h5>${['eq_valve','eq_globe','check','eq_cv','eq_psv','esdv'].map(k => `<div class="lrow">${symSVG(k, 44, 22)}<span>${esc(SYM[k].label)}</span></div>`).join('')}
      <h5>Instruments</h5>${['eq_bub_field','dcs','interlock'].map(k => `<div class="lrow">${symSVG(k, 26, 26)}<span>${esc(SYM[k].label)}</span></div>`).join('')}
      <p class="small"><a href="#legend">Open the full engineering legend</a></p>`; }
  ensureVisible(g) { const r = g.getBoundingClientRect(), c = this.svg.getBoundingClientRect(); if (r.left < c.left || r.right > c.right || r.top < c.top || r.bottom > c.bottom) this.center(g.dataset.id); }
  center(id, zoomIn) { const g = A.$(`g.el[data-id="${CSS.escape(id)}"]`, this.svg); if (!g) return; const r = g.getBoundingClientRect(); const p = this.toUser(r.left + r.width / 2, r.top + r.height / 2);
    let [, , w, h] = this.vb; if (zoomIn && w > 900) { w = 900; h = w * this.vb[3] / this.vb[2]; } this.set([p.x - w / 2, p.y - h / 2, w, h]); }
  clear() { this.hl.innerHTML = ''; A.$$('g.el.hl', this.svg).forEach(g => g.classList.remove('hl', 'ok', 'bad')); }
  highlight(ids, cls = 'hl') { this.clear(); this.lastHL = {ids, cls}; const inv = this.svg.getScreenCTM()?.inverse(); if (!inv) return;
    ids.forEach(id => A.$$(`g.el[data-id="${CSS.escape(id)}"]`, this.svg).forEach(g => { if (g.classList.contains('ghost')) return; g.classList.add('hl'); if (cls !== 'hl') g.classList.add(cls);
      if (g.classList.contains('t-line') || g.classList.contains('t-tap') || g.classList.contains('t-signal')) return;
      const r = g.getBoundingClientRect(); if (!r.width) return; const a = new DOMPoint(r.left, r.top).matrixTransform(inv), b = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
      this.hl.insertAdjacentHTML('beforeend', `<rect class="hlbox ${cls}" x="${a.x-6}" y="${a.y-6}" width="${b.x-a.x+12}" height="${b.y-a.y+12}" rx="6"/>`); })); }
  showInfo(html) { this.info.hidden = false; this.info.innerHTML = `<button type="button" class="vclose" data-close="1" aria-label="Close explanation">×</button>` + html; this.info.scrollTop = 0; }
  closeInfo() { this.info.hidden = true; if (this.mode === 'explore') this.clear(); A.setCtx({element:null}); }
  pick(id, center) {
    if (this.mode === 'drill') return this.answerDrill(id);
    if (this.mode === 'tasks') return this.answerTask(id);
    const x = explain(id); if (!x) return;
    if (this.mode === 'walk') { const s = D.walkthrough[this.step]; this.highlight([...new Set([...s.hl, id])]); }
    else this.highlight([id]);
    this.showInfo(explainHTML(x)); A.setCtx({element:id});
    if (center) { const g = A.$(`g.el[data-id="${CSS.escape(id)}"]`, this.svg); if (g?.classList.contains('ghost')) { this.layers = new Set(D.layers.map(l => l[0])); this.applyLayers(); } this.center(id, true); this.highlight(this.mode === 'walk' ? [...D.walkthrough[this.step].hl, id] : [id]); }
    this.opts.onPick?.(id);
  }
  /* walkthrough */
  walk(d) { const n = D.walkthrough.length; if (this.step === n - 1 && d > 0) { A.store.update(s => { s.walkthrough.done = true; s.walkthrough.completedAt = Date.now(); s.walkthrough.step = 0; }); A.log('Completed the 11-step walkthrough', 'walkthrough'); this.task.innerHTML = `<div class="wdone"><h3 class="h4">Walkthrough complete</h3><p>You read PID-TRAIN-001 from title block to outlet. Next, test yourself in <a href="#findit">Find-it practice</a>, or restart to go through it again.</p><div class="wnav"><button type="button" class="btn" data-wrestart="1">Restart walkthrough</button><a class="btn ghost" href="#findit">Find-it practice</a></div></div>`; this.clear(); return; }
    this.step = Math.max(0, Math.min(n - 1, this.step + d)); this.renderStep(); }
  renderStep() { const s = D.walkthrough[this.step], n = D.walkthrough.length; A.store.update(st => st.walkthrough.step = this.step); A.setCtx({step:`Walkthrough step ${this.step + 1}: ${s.title}`});
    this.task.innerHTML = `<div class="whead"><small>Step ${this.step + 1} of ${n}</small><div class="wbar" role="progressbar" aria-label="Walkthrough progress" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${this.step + 1}"><i style="width:${(this.step + 1) / n * 100}%"></i></div></div>
      <h2 class="h4">${esc(s.title)}</h2><div class="wgrid"><div><b>Inspect</b><p>${esc(s.inspect)}</p></div><div><b>Why it matters</b><p>${esc(s.why)}</p></div></div>
      <p class="wrel"><b>Related components:</b> ${s.related.map(nameOf).join(' ')}</p>
      <div class="wnav"><button type="button" class="btn ghost" data-wstep="-1" ${this.step ? '' : 'disabled'}>Previous step</button><button type="button" class="btn" data-wstep="1">${this.step === n - 1 ? 'Finish walkthrough' : 'Next step'}</button><button type="button" class="btn ghost" data-wrestart="1">Restart</button><button type="button" class="btn ghost" data-wexit="1">Exit walkthrough</button></div>
      <ol class="wdots" aria-label="Steps">${D.walkthrough.map((x, i) => `<li><button type="button" data-wgo="${i}" class="${i === this.step ? 'on' : i < this.step ? 'done' : ''}" aria-label="Step ${i + 1}: ${esc(x.title)}">${i + 1}</button></li>`).join('')}</ol>`;
    this.info.hidden = true; requestAnimationFrame(() => { this.highlight(s.hl); if (s.hl.length) this.fitTo(s.hl); }); }
  fitTo(ids) { const inv = this.svg.getScreenCTM()?.inverse(); if (!inv) return; let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    ids.forEach(id => A.$$(`g.el[data-id="${CSS.escape(id)}"]`, this.svg).forEach(g => { const r = g.getBoundingClientRect(); if (!r.width) return; const a = new DOMPoint(r.left, r.top).matrixTransform(inv), b = new DOMPoint(r.right, r.bottom).matrixTransform(inv); x1 = Math.min(x1, a.x); y1 = Math.min(y1, a.y); x2 = Math.max(x2, b.x); y2 = Math.max(y2, b.y); }));
    if (x1 > x2) return; const pad = 60; let w = Math.max(x2 - x1 + pad * 2, 520), h = Math.max(y2 - y1 + pad * 2, 320); const ar = this.vb[2] / this.vb[3]; if (w / h > ar) h = w / ar; else w = h * ar;
    if (w >= this.vb[2] * .98 && x1 >= this.vb[0] && x2 <= this.vb[0] + this.vb[2] && y1 >= this.vb[1] && y2 <= this.vb[1] + this.vb[3]) return;
    this.set([(x1 + x2) / 2 - w / 2, (y1 + y2) / 2 - h / 2, w, h]); requestAnimationFrame(() => this.highlight(this.lastHL.ids, this.lastHL.cls)); }
  /* drill */
  startDrill() { this.order = A.shuffle(D.drill.map((_, i) => i)); this.qi = 0; this.score = 0; this.byCat = {}; this.tries = 0; this.answered = false; this.layers = new Set(D.layers.map(l => l[0])); this.applyLayers(); this.fit(DRAW); this.renderDrill(); }
  renderDrill() { const d = D.drill[this.order[this.qi]]; this.clear(); this.info.hidden = true; this.answered = false; this.tries = 0; A.setCtx({quiz:'Find-it: ' + d.q});
    this.task.innerHTML = `<div class="whead"><small>Question ${this.qi + 1} of ${D.drill.length} · ${esc(d.cat)} · score ${this.score}</small><div class="wbar"><i style="width:${this.qi / D.drill.length * 100}%"></i></div></div><h2 class="h4">${esc(d.q)}</h2><p class="dfb">Click or tap the drawing. Use Tab and Enter if you prefer the keyboard.</p>`; }
  answerDrill(id) { if (this.answered) return; const d = D.drill[this.order[this.qi]], ok = d.a.includes(id), fb = A.$('.dfb', this.task), cat = this.byCat[d.cat] = this.byCat[d.cat] || {right:0, total:0}; this.tries++;
    const sel = BY[id];
    if (ok) { this.answered = true; if (this.tries === 1) { this.score++; cat.right++; } cat.total++; this.highlight(d.a, 'ok');
      const x = explain(d.a.includes(id) ? id : d.a[0]); fb.innerHTML = `<b class="good">Correct${this.tries > 1 ? ' (on attempt ' + this.tries + ')' : ''}.</b> ${esc(sel.tag ? sel.tag + ', ' : '')}${esc(sel.label)}. ${x.paras[0] || esc(x.rows[2]?.[1] || '')}<div class="wnav"><button type="button" class="btn" data-dnext="1">${this.qi === D.drill.length - 1 ? 'See results' : 'Next question'}</button></div>`; }
    else { this.highlight([id], 'bad'); fb.innerHTML = `<b class="bad">Not this one.</b> You selected ${esc(sel?.tag ? sel.tag + ', ' : '')}${esc(sel?.label || 'an element')}${sel?.role ? ': ' + esc(sel.role.split('. ')[0]) + '.' : '.'} <span class="hint">Hint: ${esc(d.hint)}</span> Try again.`; }
  }
  nextDrill() { if (this.qi < D.drill.length - 1) { this.qi++; this.renderDrill(); return; }
    const pct = A.pct(this.score, D.drill.length); A.store.update(s => { s.drill.runs.unshift({score:this.score, total:D.drill.length, byCat:this.byCat, t:Date.now()}); s.drill.runs = s.drill.runs.slice(0, 10); s.drill.best = Math.max(s.drill.best ?? 0, pct); }); A.log(`Find-it drill: ${this.score}/${D.drill.length} first time`, 'findit');
    this.clear(); this.task.innerHTML = `<h2 class="h4">Find-it results: ${this.score} of ${D.drill.length} first time (${pct}%)</h2><div class="scroll"><table class="tbl"><thead><tr><th>Category</th><th class="num">First-time correct</th></tr></thead><tbody>${Object.entries(this.byCat).map(([c, v]) => `<tr><td>${esc(c)}</td><td class="num">${v.right} / ${v.total}</td></tr>`).join('')}</tbody></table></div><p>${pct >= 80 ? 'You can find your way around this sheet.' : 'Run the guided walkthrough once more, then try again. Questions come in a new order each time.'}</p><div class="wnav"><button type="button" class="btn" data-drestart="1">Try again</button><a class="btn ghost" href="#walkthrough">Guided walkthrough</a></div>`; }
  /* assessment tasks */
  renderTask() { const t = D.finalAssessment.tasks[this.ti]; this.clear(); this.task.innerHTML = `<div class="whead"><small>Drawing task ${this.ti + 1} of ${D.finalAssessment.tasks.length}</small></div><h3 class="h4">${esc(t.q)}</h3><p class="dfb">Your first click is recorded.</p>`; }
  answerTask(id) { const t = D.finalAssessment.tasks[this.ti]; if (!t) return; const ok = t.a.includes(id); this.results.push({q:t.q, ok, picked:id}); this.highlight([id], ok ? 'ok' : 'bad');
    if (this.ti < D.finalAssessment.tasks.length - 1) { this.ti++; setTimeout(() => this.renderTask(), 350); } else { this.task.innerHTML = `<h3 class="h4">Drawing tasks recorded</h3><p>Continue to the written explanation below.</p>`; this.opts.onTasksDone?.(this.results); } }
}
A.pid = { Viewer, explain, explainHTML, sheetSVG, BY, ELS, label };
}
