/* Converted from the original OpenPID js/fieldguide.js into an ES module. */
import { A } from './kernel.js';
import { symAt } from './symbols/index.js';
/* Field guide page (#field-guide) and links from the existing libraries. Data: data/fieldguide.js */
{
const D = A.data, esc = A.esc, ui = A.ui, FG = D.fieldGuide;
const F = A.fieldGuide = {};

/* ---------- small schematic drawing kit (original drawings) ---------- */
const P = (d, c = '') => `<path d="${d}" class="fp ${c}"/>`;
const S = (k, x, y, w, h, r = 0) => symAt(k, x, y, w, h, r);
const T = (x, y, t, c = '') => `<text x="${x}" y="${y}" class="ft ${c}">${t}</text>`;
const I = (x, y, tag, c = '') => { const [a, b] = tag.split(' '); return `<g class="fi ${c}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y - 1}" text-anchor="middle">${a}</text>${b ? `<text x="${x}" y="${y + 9}" text-anchor="middle" class="n">${b}</text>` : ''}</g>`; };
const BAD = (x, y, r, t, tx, ty) => `<circle cx="${x}" cy="${y}" r="${r}" class="fbad"/>${t ? T(tx ?? x + r + 4, ty ?? y, t, 'bad') : ''}`;
const GOOD = (x, y, r, t, tx, ty) => `<circle cx="${x}" cy="${y}" r="${r}" class="fgood"/>${t ? T(tx ?? x + r + 4, ty ?? y, t, 'good') : ''}`;
const DIAM = (x, y, t) => `<g class="fi"><path d="M${x} ${y - 13} L${x + 13} ${y} L${x} ${y + 13} L${x - 13} ${y} z"/><text x="${x}" y="${y + 4}" text-anchor="middle">${t}</text></g>`;
const SIG = d => `<path d="${d}" class="fsig"/>`;
const svg = (body, label) => `<svg viewBox="0 0 460 230" class="fgsvg" role="img" aria-label="${esc(label)}">${body}</svg>`;

const DRAW = {
 williams: on => {
  const base = S('eq_column', 90, 122, 60, 135) + P('M90 55 V40') + S('r_psv', 90, 26, 26, 26) + T(108, 22, 'PSV: the only relief') +
   S('shelltube', 330, 75, 110, 50) + S('shelltube', 330, 170, 110, 50) + T(278, 112, 'REBOILER A (running)') + T(310, 212, 'REBOILER B (standby)') +
   P('M90 190 V214 H250 V75 H275 M250 170 H275') + P('M385 75 H420 V128 H120 M385 170 H420 V128') +
   P('M290 224 V196', 'thin') + T(296, 226, 'hot water in', 'sm');
  if (!on) return base + S('v_gate_none', 262, 75, 18, 18) + S('st_cso', 402, 75, 24, 24) + T(390, 60, 'CSO', 'sm') +
   S('eq_valve_nc', 262, 170, 20, 12) + S('eq_valve_nc', 402, 170, 20, 12) + `<ellipse cx="330" cy="170" rx="66" ry="31" class="fbad"/>` + T(128, 160, 'blocked in + heated', 'bad') + T(128, 172, 'no path to the PSV', 'bad');
  return base + S('v_gate_none', 262, 75, 18, 18) + S('st_cso', 402, 75, 24, 24) + S('eq_valve_nc', 262, 170, 20, 12) + S('eq_valve_nc', 402, 170, 20, 12) +
   P('M300 147 V140') + S('r_psv', 300, 130, 22, 22) + P('M360 52 V46') + S('r_psv', 360, 36, 22, 22) + GOOD(300, 130, 15) + GOOD(360, 36, 15) + T(128, 150, 'relief on each shell', 'good') + T(128, 162, 'CSO valves registered', 'good');
 },
 kuraray: on => {
  const base = S('reactor', 110, 140, 90, 110) + P('M110 85 V62') + S('r_psv', 110, 50, 26, 26) + T(28, 30, 'REACTOR RELIEF');
  if (!on) return base + P('M123 48 H330') + `<path d="M330 42 L344 48 L330 54 z" class="fdot"/>` + `<rect x="350" y="20" width="96" height="70" class="fzone"/>` + T(356, 40, 'WORK AREA', 'bad') + T(356, 54, 'people present', 'sm') + BAD(336, 48, 13) + T(140, 22, 'horizontal discharge to atmosphere', 'bad');
  return base + P('M123 48 H300') + S('l_offpage', 345, 48, 84, 28) + T(300, 88, 'TO FLARE / KO DRUM', 'good') + T(150, 40, 'to a closed system', 'good') + T(160, 110, 'or: vent at a safe location,', 'sm') + T(160, 122, 'dispersion checked and recorded', 'sm') + `<ellipse cx="345" cy="48" rx="50" ry="21" class="fgood"/>`;
 },
 valero: on => {
  const base = P('M10 40 H450', 'thick') + T(110, 30, '10" LIQUID PROPANE HEADER');
  if (!on) return base + P('M150 40 V150 H330 V40') + S('eq_valve_nc', 190, 150, 20, 12) + S('v_globe_diaph_fFC', 240, 142, 26, 26) + S('eq_valve_nc', 290, 150, 20, 12) +
   T(170, 190, 'control station "out of service" but still connected', 'bad') + BAD(150, 150, 16, 'water collects, freezes, elbow cracks', 30, 212) + T(30, 224, 'no remote isolation on the header', 'bad');
  return base + P('M150 40 V62 M330 40 V62') + S('b_blindflg', 150, 70, 22, 22, 90) + S('b_blindflg', 330, 70, 22, 22, 90) + `<path d="M150 80 V150 H330 V80" class="fghost"/>` + T(200, 140, 'REMOVED', 'sm') +
   S('esdv', 60, 34, 26, 28) + T(40, 70, 'ROSOV', 'good') + GOOD(150, 70, 18) + GOOD(330, 70, 18) + T(170, 190, 'dead leg removed and blinded at the header', 'good') + T(170, 204, 'low points traced/insulated, status shown', 'good');
 },
 bp: on => {
  const base = S('eq_column', 80, 120, 60, 150) + T(20, 20, 'SPLITTER') + P('M80 45 V34') + S('r_psv', 80, 24, 22, 22);
  if (!on) return base + P('M95 190 H130 M95 168 H130', 'thin') + `<path d="M140 166 V192" class="fbr"/>` + I(170, 179, 'LT 1') + I(225, 179, 'LAH 1') + SIG('M185 179 H210') + P('M95 150 H262', 'thin') + I(275, 150, 'LSH 2') + BAD(275, 150, 17) + T(120, 222, 'LT covers the bottom only; separate LSH 2 failed', 'bad') + BAD(150, 179, 26) +
   P('M92 22 H330 V110') + `<rect x="300" y="110" width="60" height="70" rx="10" class="fp"/>` + T(296, 196, 'BLOWDOWN DRUM') + P('M345 110 V12') + T(354, 60, 'open stack', 'bad') + T(354, 72, 'to atmosphere', 'bad') + BAD(345, 14, 12);
  return base + P('M95 190 H130 M95 60 H130 M95 70 H200', 'thin') + `<path d="M140 58 V192" class="fbr"/>` + P('M140 130 H155', 'thin') + I(170, 130, 'LT 1') + I(230, 70, 'LZT 2') + DIAM(290, 70, 'I') + SIG('M245 70 H277 M303 70 H350') + T(355, 74, 'to SIS trip', 'sm') +
   T(150, 214, 'full-range LT + independent high-high level', 'good') + GOOD(230, 70, 20) + P('M92 22 H330') + S('l_offpage', 372, 22, 80, 26) + T(320, 48, 'TO FLARE', 'good');
 },
 capeco: on => {
  const base = S('tank', 140, 135, 140, 128) + P('M0 120 H70') + T(4, 96, 'FROM SHIP');
  if (!on) return base + I(240, 60, 'LG 1') + P('M210 60 H225', 'thin') + T(262, 64, 'float-and-tape gauge only', 'bad') + BAD(240, 60, 22) + T(230, 200, 'no independent high-high level,', 'bad') + T(230, 214, 'no automatic stop', 'bad');
  return base + I(240, 60, 'LT 1') + I(300, 100, 'LZT 2') + P('M210 60 H225 M210 100 H285', 'thin') + DIAM(360, 100, 'I') + SIG('M315 100 H347 M360 113 V190 H45 V136') + S('esdv', 45, 114, 26, 28) +
   T(378, 104, 'trip', 'sm') + T(230, 208, 'independent high-high level', 'good') + T(230, 221, 'closes the fill valve', 'good') + GOOD(300, 100, 21) + GOOD(45, 118, 20);
 },
 formosa: on => {
  const base = S('reactor', 110, 100, 80, 100) + S('reactor', 320, 100, 80, 100) + P('M110 150 V190 M320 150 V190') + S('v_ball_piston_fFC', 320, 172, 26, 26) + S('v_ball_piston_fFC', 110, 172, 26, 26) + DIAM(390, 165, 'I') + SIG('M377 165 H340');
  if (!on) return base + T(85, 30, 'D3__') + T(295, 30, 'D3__') + T(150, 220, 'look-alike reactors, look-alike labels', 'bad') + `<path d="M260 205 C280 215 300 200 310 180" class="fhose"/>` + T(170, 206, 'emergency air hose', 'bad') + BAD(305, 182, 16) + T(400, 190, 'PSH', 'sm');
  return base + T(66, 30, 'D306 (GROUP A)') + T(276, 30, 'D310 (GROUP B)') + `<rect x="250" y="196" width="40" height="18" class="fp"/>` + T(254, 209, 'KL', 'good') + P('M290 205 H310 V190', 'thin') + T(30, 204, 'override only via key-locked,', 'good') + T(30, 216, 'permitted connection', 'good') + GOOD(270, 205, 17) + T(400, 190, 'PSH', 'sm');
 },
};
const caseSVG = (id, on) => svg(DRAW[id](on), id + (on ? ' corrected' : ' as found'));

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
