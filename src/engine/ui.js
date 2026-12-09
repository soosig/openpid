/* Converted from the original OpenPID js/ui.js into an ES module. */
import { A } from './kernel.js';
import { symSVG } from './symbols/index.js';
import { heroDrawing } from './hero.js';
/* Shared UI: sheets, modal, cards, quizzes, exercises and lesson widgets. */
{
const D = A.data, esc = A.esc;
const ui = A.ui = {};
let uid = 0; ui.uid = () => 'u' + (++uid);

/* ---------- drawing sheet wrapper ---------- */
ui.sheet = (tb, inner, cls = '') => `<article class="sheet ${cls}"><div class="sheet-in">${inner}</div>
 <footer class="tblock" aria-label="Title block"><div class="tb-title"><small>Drawing title</small><b>${esc(tb.title)}</b><span>${esc(tb.desc || '')}</span></div>
 ${[['Drawing no.', tb.number], ['Section', tb.module || '—'], ['Rev', tb.rev || 'B'], ['Issue date', tb.date || '2026-11-30'], ['Status', tb.status || 'Issued for reference'], ['Scale', tb.scale || 'NOT TO SCALE'], ['Prepared by', 'OpenPID'], ['Page', tb.page || '1 of 1']].map(([k, v]) => `<div><small>${k}</small><b class="${k === 'Prepared by' || k === 'Status' ? '' : 'mono'}">${esc(v)}</b></div>`).join('')}</footer></article>`;

/* ---------- modal ---------- */
ui.modal = (html, onMount) => { const m = A.$('#modal'); m.innerHTML = `<div class="mback" data-mx="1"></div><div class="mbox" role="dialog" aria-modal="true"><button type="button" class="mclose" data-mx="1" aria-label="Close">×</button>${html}</div>`; m.hidden = false; ui._last = document.activeElement; onMount?.(A.$('.mbox', m)); setTimeout(() => { if (!m.hidden) (A.$('.mbox button:not(.mclose), .mbox a, .mbox input', m) || A.$('.mclose', m))?.focus(); }, 20); }; // the modal may already be closed
ui.closeModal = () => { const m = A.$('#modal'); m.hidden = true; m.innerHTML = ''; ui._last?.focus?.(); };
document.addEventListener('click', e => { if (e.target.closest('[data-mx]')) ui.closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !A.$('#modal').hidden) ui.closeModal(); });

/* ---------- symbols for quizzes ---------- */
ui.symbol = (key, w = 120, h = 60) => { if (key.startsWith('line:')) { const l = D.lineTypes.find(x => x.id === key.slice(5)); return `<svg viewBox="0 0 140 24" width="${w * 1.4}" height="${h * .4}" role="img" aria-label="line pattern" class="sym">${l.svg}</svg>`; } return symSVG(key, w, h); };

/* ---------- equipment and valve cards ---------- */
const EQF = e => [['Abbreviation', e.abbr], ['Typical tag', `<span class="mono">${esc(e.tag)}</span>`], ['Function', esc(e.function)], ['Working principle', esc(e.principle)], ['Process application', esc(e.application)], ['Main connections (inlet and outlet)', esc(e.connections)], ['Associated instruments', esc(e.instruments)], ['Associated valves', esc(e.valves)], ['How it appears on a P&ID', esc(e.onPid)], ['How to recognise it', esc(e.recognize)]];
ui.equipmentDetail = e => `<div class="detail"><div class="symtile big">${symSVG(e.sym, 220, 150)}</div><div><h3>${esc(e.name)}</h3><dl class="kv">${EQF(e).map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><p class="redline"><b>Common beginner mistake:</b> ${esc(e.mistake)}</p><div class="example"><b>Practical example.</b> ${esc(e.example)}</div><div class="btnrow"><button type="button" class="ask" data-ask="Explain the ${esc(e.name.toLowerCase())}: how I recognise it on a P&ID, what is usually connected to it, and a beginner mistake to avoid.">Ask the assistant</button><a class="btn ghost" href="#module-3">Lesson: Module 03</a></div></div></div>`;
ui.equipmentFold = e => `<details class="fold" data-eq="${e.id}"><summary><span class="ftile">${symSVG(e.sym, 64, 46)}</span><span><b>${esc(e.name)}</b><small>${esc(e.function)}</small></span></summary>${ui.equipmentDetail(e)}</details>`;
const VF = v => [['Typical tag', esc(v.tag)], ['Operating mechanism', esc(v.mechanism)], ['How it opens and closes', esc(v.opens)], ['Function', esc(v.function)], ['Typical applications', esc(v.application)], ['Flow-control characteristics', esc(v.flowChar)], ['Visual identification clues', esc(v.clues)], ['Difference from similar valves', esc(v.comparison)], ['Manual or automatic', esc(v.actuation)], ['Installation context', esc(v.context)]];
ui.valveDetail = v => `<div class="detail"><div class="symtile big">${symSVG(v.sym, 160, v.sym.match(/^(eq_valve|eq_globe|eq_ball|check|butterfly|plug)$/) ? 80 : 140)}</div><div><h3>${esc(v.name)}</h3><dl class="kv">${VF(v).map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><p class="redline"><b>Common beginner mistake:</b> ${esc(v.mistake)}</p><div class="example"><b>Practical example.</b> ${esc(v.example)}</div><div class="btnrow"><button type="button" class="ask" data-ask="How do I tell a ${esc(v.name.toLowerCase())} apart from similar valves on a P&ID, and where is it typically installed?">Ask the assistant</button><a class="btn ghost" href="#module-4">Lesson: Module 04</a></div></div></div>`;
ui.valveFold = v => `<details class="fold" data-vv="${v.id}"><summary><span class="ftile">${symSVG(v.sym, 56, 40)}</span><span><b>${esc(v.name)}</b><small>${esc(v.function)}</small></span></summary>${ui.valveDetail(v)}</details>`;
document.addEventListener('toggle', e => { const d = e.target; if (!d.open || !d.matches?.('details.fold')) return; if (d.dataset.eq) markViewed('equipment', d.dataset.eq); if (d.dataset.vv) markViewed('valves', d.dataset.vv); }, true);
function markViewed(kind, id) { if (A.store.state.viewed[kind][id]) return; A.store.update(s => s.viewed[kind][id] = Date.now()); }
ui.markViewed = markViewed;

/* ---------- quiz ---------- */
ui.quiz = (root, {questions, title = 'Check yourself', onDone, intro}) => {
  const ans = {}; let submitted = false, reviewOnly = false;
  const render = () => {
    const done = Object.keys(ans).length;
    root.innerHTML = `<div class="quiz"><h3>${esc(title)}</h3><p class="small">${intro || `Answer all ${questions.length} questions, then submit. Answers are shown only after you submit. 70% or more passes.`}</p>
    ${questions.map((q, i) => { const right = submitted && ans[i] === q.a, wrong = submitted && ans[i] !== q.a; if (reviewOnly && right) return '';
      return `<fieldset class="qq ${right ? 'is-right' : ''} ${wrong ? 'is-wrong' : ''}" data-i="${i}"><legend><span class="qtype">${({mcq:'Multiple choice', tf:'True or false', symbol:'Symbol identification', tag:'Tag interpretation', drawing:'Drawing interpretation', practical:'Practical application'})[q.t] || 'Question'}</span>${i + 1}. ${esc(q.q)}</legend>${q.sym ? `<div class="qsym">${ui.symbol(q.sym, 110, 70)}</div>` : ''}
      <div class="qopts" role="radiogroup">${q.o.map((o, j) => `<button type="button" role="radio" aria-checked="${ans[i] === j}" class="qo ${ans[i] === j ? 'sel' : ''} ${submitted && j === q.a ? 'right' : ''} ${submitted && ans[i] === j && j !== q.a ? 'wrong' : ''}" data-j="${j}" ${submitted ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
      ${submitted ? `<p class="qe"><b>${right ? 'Correct.' : 'Not quite.'}</b> ${esc(q.e)} <span class="small">Objective: ${esc(q.obj)}</span></p>` : ''}</fieldset>`; }).join('')}
    <div class="qfoot">${submitted ? '' : `<button type="button" class="btn" data-submit="1" ${done < questions.length ? 'disabled' : ''}>Submit answers (${done}/${questions.length})</button>`}<div class="qres" aria-live="polite"></div></div></div>`;
    if (submitted) { const sc = questions.filter((q, i) => ans[i] === q.a).length, pct = A.pct(sc, questions.length);
      A.$('.qres', root).innerHTML = `<p class="score"><b>${sc} of ${questions.length} (${pct}%).</b> ${pct >= 70 ? '<span class="good">Passed.</span>' : 'Review the lessons and try again.'}</p><div class="btnrow">${sc < questions.length ? `<button type="button" class="btn ghost" data-review="1">${reviewOnly ? 'Show all questions' : 'Review incorrect answers only'}</button>` : ''}<button type="button" class="btn ghost" data-retake="1">Retake</button></div>`; }
  };
  root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.classList.contains('qo') && !submitted) { ans[+b.closest('.qq').dataset.i] = +b.dataset.j; A.setCtx({quiz:title + ': ' + questions[+b.closest('.qq').dataset.i].q}); render(); A.$(`.qq[data-i="${b.closest('.qq')?.dataset.i}"] .qo[data-j="${b.dataset.j}"]`, root)?.focus(); }
    if (b.dataset.submit) { submitted = true; const sc = questions.filter((q, i) => ans[i] === q.a).length; render(); onDone?.(sc, questions.length, questions.map((q, i) => ans[i] === q.a)); root.scrollIntoView({block:'start', behavior:A.reducedMotion() ? 'auto' : 'smooth'}); }
    if (b.dataset.review) { reviewOnly = !reviewOnly; render(); }
    if (b.dataset.retake) { for (const k in ans) delete ans[k]; submitted = false; reviewOnly = false; render(); }
  });
  render();
};

/* ---------- exercises ---------- */
ui.exercise = (root, ex) => {
  const save = (score, total) => { A.store.update(s => s.exercises[ex.id] = {done:true, score, total, t:Date.now()}); A.log(`Exercise: ${ex.title} (${score}/${total})`); };
  const prev = A.store.state.exercises[ex.id];
  const head = `<h3>${esc(ex.title)}</h3><p>${esc(ex.intro)}</p>${prev ? `<p class="small">Last result: ${prev.score} of ${prev.total}.</p>` : ''}`;
  if (ex.type === 'match' || ex.type === 'symbol') {
    root.innerHTML = `<div class="exer">${head}<div class="${ex.type === 'symbol' ? 'symgrid' : 'matchlist'}">${ex.items.map((it, i) => `<div class="mrow" data-i="${i}">${ex.type === 'symbol' ? `<div class="msym">${ui.symbol(it[0], 90, 56)}</div>` : `<p>${esc(it[0])}</p>`}<label class="sr" for="${ex.id}-${i}">Answer ${i + 1}</label><select id="${ex.id}-${i}"><option value="">Choose…</option>${ex.options.map(o => `<option>${esc(o)}</option>`).join('')}</select><span class="mres" aria-live="polite"></span></div>`).join('')}</div><div class="btnrow"><button type="button" class="btn" data-check="1">Check answers</button><button type="button" class="btn ghost" data-clear="1">Clear</button></div><p class="exres" aria-live="polite"></p></div>`;
    root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.check) { let sc = 0; A.$$('.mrow', root).forEach(r => { const it = ex.items[+r.dataset.i], v = A.$('select', r).value, ok = v === it[1]; if (ok) sc++; r.classList.toggle('ok', ok); r.classList.toggle('no', !ok); A.$('.mres', r).textContent = ok ? '✓ Correct' : v ? `✗ It is: ${it[1]}` : `✗ Answer: ${it[1]}`; });
        A.$('.exres', root).innerHTML = `<b>${sc} of ${ex.items.length}.</b> ${sc === ex.items.length ? 'All correct.' : 'Look at the corrections, then clear and try again.'}`; save(sc, ex.items.length); }
      if (b.dataset.clear) { A.$$('.mrow', root).forEach(r => { A.$('select', r).value = ''; r.classList.remove('ok', 'no'); A.$('.mres', r).textContent = ''; }); A.$('.exres', root).textContent = ''; } });
  }
  if (ex.type === 'order') {
    let order = A.shuffle(ex.items.map((_, i) => i), 7);
    const draw = () => { A.$('.olist', root).innerHTML = order.map((k, p) => `<li data-k="${k}"><span class="onum">${p + 1}</span><span class="otxt">${esc(ex.items[k])}</span><span class="obtns"><button type="button" data-up="${p}" aria-label="Move up" ${p ? '' : 'disabled'}>↑</button><button type="button" data-down="${p}" aria-label="Move down" ${p === order.length - 1 ? 'disabled' : ''}>↓</button></span></li>`).join(''); };
    root.innerHTML = `<div class="exer">${head}<ol class="olist"></ol><div class="btnrow"><button type="button" class="btn" data-check="1">Check order</button></div><p class="exres" aria-live="polite"></p></div>`; draw();
    root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.up) { const p = +b.dataset.up; [order[p - 1], order[p]] = [order[p], order[p - 1]]; draw(); A.$(`[data-up="${p - 1}"]`, root)?.focus(); }
      if (b.dataset.down) { const p = +b.dataset.down; [order[p + 1], order[p]] = [order[p], order[p + 1]]; draw(); A.$(`[data-down="${p + 1}"]`, root)?.focus(); }
      if (b.dataset.check) { const sc = order.filter((k, p) => k === p).length; A.$$('.olist li', root).forEach((li, p) => li.classList.toggle('ok', +li.dataset.k === p)); A.$('.exres', root).innerHTML = `<b>${sc} of ${order.length} in the right place.</b> ${sc === order.length ? 'That is the signal path: measure, transmit, compare, act, and the process responds.' : 'Items in the right place are marked. Keep moving the others.'}`; save(sc, order.length); } });
  }
  if (ex.type === 'explain') {
    root.innerHTML = `<div class="exer">${head}<label class="sr" for="${ex.id}-t">Your explanation</label><textarea id="${ex.id}-t" class="explain" rows="9" placeholder="Feed from … enters …">${esc(prev?.text || '')}</textarea><div class="btnrow"><button type="button" class="btn" data-check="1">Submit explanation</button><a class="btn ghost" href="#drawing">Open the practice drawing</a></div><div class="exres" aria-live="polite"></div></div>`;
    root.addEventListener('click', async e => { const b = e.target.closest('[data-check]'); if (!b) return; const txt = A.$('textarea', root).value; const r = ui.rubric(ex, txt);
      A.store.update(s => s.exercises[ex.id] = {done:true, score:r.score, total:r.total, text:txt, t:Date.now()}); A.log(`Drawing interpretation submitted (${r.score}/${r.total})`);
      A.$('.exres', root).innerHTML = ui.rubricHTML(ex, r); });
  }
};
ui.rubric = (ex, txt) => { const t = ' ' + String(txt).toLowerCase() + ' '; const hits = ex.rubric.map(([name, keys]) => ({name, ok:keys.some(k => t.includes(k))})); return {hits, score:hits.filter(h => h.ok).length, total:hits.length, words:String(txt).trim().split(/\s+/).filter(Boolean).length}; };
ui.inert = svg => svg.replace(/ tabindex="0"/g, '').replace(/ role="button"/g, '').replace(/ aria-label="[^"]*"/g, '').replace(/<svg\b/, '<svg aria-hidden="true" focusable="false"');
ui.rubricHTML = (ex, r) => `<h3 class="h4">${r.score} of ${r.total} key points mentioned</h3><p class="small">This is a transparent keyword check, not a judgement of quality: it looks for words linked to each key point. Compare your explanation with the model answer below.</p><ul class="rubric">${r.hits.map(h => `<li class="${h.ok ? 'ok' : 'no'}">${h.ok ? '✓' : '○'} ${esc(h.name)}</li>`).join('')}</ul><details open><summary>Model answer</summary><p>${esc(ex.model)}</p></details>`;

/* ---------- lesson widgets ---------- */
const W = ui.widgets = {};
W.pfdcompare = () => `<div class="compare"><figure><figcaption>PFD (process flow diagram)</figcaption><svg viewBox="0 0 420 230" class="mini" role="img" aria-label="Simple PFD of feed drum, pump and cooler"><rect x="60" y="60" width="120" height="56" rx="24" class="eqo"/><text x="120" y="93" class="lbl b" text-anchor="middle">V-101</text><path d="M10 80 H${(84 - Math.sqrt(24 ** 2 - 4 ** 2)).toFixed(3)} M150 60 V30 H400 M120 116 V170 H190" class="pipe"/><circle cx="210" cy="170" r="20" class="eqo"/><text x="210" y="205" class="lbl" text-anchor="middle">P-101</text><path d="M230 170 H280" class="pipe"/><circle cx="300" cy="170" r="20" class="eqo"/><path d="M284 178 l8 -16 l8 16 l8 -16" class="eqo"/><text x="300" y="205" class="lbl" text-anchor="middle">E-101</text><path d="M320 170 H400" class="pipe"/>${[[30,80,1],[300,30,2],[255,170,3],[370,170,4]].map(([x,y,n]) => `<g><polygon points="${x-9},${y-21} ${x+9},${y-21} ${x+9},${y-9} ${x},${y-4} ${x-9},${y-9}" class="stream"/><text x="${x}" y="${y-11}" text-anchor="middle" class="lbl sm">${n}</text></g>`).join('')}</svg>
 <table class="tbl small"><thead><tr><th>Stream</th><th class="num">1</th><th class="num">2</th><th class="num">3</th><th class="num">4</th></tr></thead><tbody><tr><td>Flow, m³/h*</td><td class="num">52</td><td class="num">—</td><td class="num">30</td><td class="num">30</td></tr><tr><td>Temp., °C*</td><td class="num">70</td><td class="num">70</td><td class="num">70</td><td class="num">40</td></tr><tr><td>Press., barg*</td><td class="num">8.5</td><td class="num">8.0</td><td class="num">14</td><td class="num">12</td></tr></tbody></table><p class="small">* invented sample numbers. One pump, no valves, stream data linked to a balance.</p></figure>
 <figure><figcaption>P&ID of the same system (PID-TRAIN-001)</figcaption><a href="#drawing" class="thumb">${ui.inert(A.pid.sheetSVG().replace('viewBox="0 0 1720 1000"', 'viewBox="20 40 1290 720"'))}<span class="sr">Open the practice P&amp;ID</span></a><p class="small">Two pumps, every valve, three control loops, relief to flare, a high-high level trip, line numbers and a title block. Open it to explore.</p></figure></div>`;
const TB = [['Drawing number','PID-TRAIN-001','The unique identifier. Every reference to this drawing uses it; off-page connectors on other sheets point to it.'],['Revision','A','Which issue this is. Compare with document control before relying on it. Changes are listed in the revision table and often clouded on the sheet.'],['Title','FEED SEPARATION AND LIQUID TRANSFER SYSTEM','What part of the plant the sheet covers.'],['Status','EDUCATIONAL SAMPLE — NOT FOR CONSTRUCTION OR OPERATION','What the drawing is fit for. Real statuses include issued for review, issued for construction and as-built.'],['Scale','NTS','Not to scale. P&IDs are schematic; never measure distances from them.'],['Sheet','1 OF 1','Position in a multi-sheet set.'],['Date','2026-11-30','Issue date of this revision.'],['Prepared by','P&ID ENGINEERING ACADEMY','Who produced it. Real title blocks also show checked and approved signatures.']];
W.titleblock = () => `<div class="tbdemo"><div class="tbgrid">${TB.map((f, i) => `<button type="button" class="tbf" data-tbf="${i}"><small>${f[0]}</small><b>${esc(f[1])}</b></button>`).join('')}</div><p class="tbexp" aria-live="polite">Tap a field to see what it tells you.</p></div>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-tbf]'); if (!b) return; const f = TB[+b.dataset.tbf], box = b.closest('.tbdemo'); A.$$('.tbf', box).forEach(x => x.classList.toggle('on', x === b)); A.$('.tbexp', box).innerHTML = `<b>${esc(f[0])}:</b> ${esc(f[2])}`; });
W.linetypes = () => `<div class="ltypes">${D.lineTypes.map(l => `<div class="lt"><svg viewBox="0 0 140 24" width="140" height="24" aria-hidden="true">${l.svg}</svg><div><b>${esc(l.name)}</b><span>${esc(l.d)}</span></div></div>`).join('')}</div>`;
W.crossings = () => `<div class="xgrid">${[
 ['Connected (tee)','<path d="M10 40 H110 M60 40 V90" class="pipe"/>'],['Connected (dot)','<path d="M10 40 H110 M60 0 V90" class="pipe"/><circle cx="60" cy="40" r="5" class="dot"/>'],
 ['Crossing (hop)','<path d="M10 40 H50 A10 10 0 0 1 70 40 H110 M60 0 V90" class="pipe"/>'],['Crossing (gap)','<path d="M10 40 H110 M60 0 V32 M60 48 V90" class="pipe"/>'],['Plain cross: ambiguous','<path d="M10 40 H110 M60 0 V90" class="pipe"/><text x="96" y="80" class="alm">?</text>']].map(c => `<figure><svg viewBox="0 0 120 90" class="mini" aria-hidden="true">${c[1]}</svg><figcaption>${c[0]}</figcaption></figure>`).join('')}</div>`;
W.fittings = () => `<div class="minis">${[['reducer','Concentric reducer','Size change, symmetric.'],['ecreducer','Eccentric reducer','Flat side up at pump suctions so vapour cannot collect.'],['tee','Tee / branch','Drawn as a simple T-junction.'],['flange','Flanged joint','Shown where it matters: blinds, spec breaks, removable spools.'],['spectacle','Spectacle blind','Solid side blocks the line for positive isolation; ring side lets flow through.'],['hose','Flexible connection','Hoses and flexible joints, for example at loading points.'],['ystrainer','Y-strainer','In-line strainer catching debris.'],['ventdrain','Vent or drain','Small valve with a cap at high or low points.'],['offpage','Off-page connector','Line continues on another drawing.']].map(f => `<div class="mini-c">${symSVG(f[0], 72, f[0] === 'ventdrain' ? 60 : f[0] === 'tee' ? 48 : 36)}<b>${f[1]}</b><span>${f[2]}</span></div>`).join('')}</div>`;
W.nozzles = () => `<div class="nozfig"><svg viewBox="0 0 320 260" class="mini" role="img" aria-label="Vessel with labelled nozzles"><rect x="110" y="30" width="100" height="200" rx="40" class="eqo"/><path d="M160 30 V8 M110 90 H60 M210 70 H260 M210 150 H260 M160 230 V252 M110 190 H70" class="pipe thinp"/>${[[160,6,'N1','Gas outlet'],[56,88,'N2','Inlet'],[264,68,'N3','Relief (PSV)'],[264,148,'N4','Level instrument'],[160,256,'N5','Liquid outlet'],[66,188,'N6','Level instrument']].map(n => `<text x="${n[0]}" y="${n[1]}" class="lbl b" text-anchor="${n[0] < 110 ? 'end' : n[0] > 210 ? 'start' : 'middle'}" dy="${n[1] < 20 ? 0 : n[1] > 240 ? 0 : 4}">${n[2]} ${n[3]}</text>`).join('')}<text x="160" y="135" class="eqt" text-anchor="middle">V-110</text></svg><p class="small">Nozzle numbers match the equipment data sheet, which lists each nozzle's size and rating.</p></div>`;
W.bubbles = () => `<div class="minis">${D.bubbles.map(b => `<div class="mini-c">${symSVG(b[0], 48, 48)}<b>${esc(b[1])}</b><span>${esc(b[2])}</span></div>`).join('')}</div>`;
W.eqgroup = cat => `<div class="folds">${D.equipment.filter(e => e.cat === cat).map(ui.equipmentFold).join('')}</div>`;
W.valvegroup = fams => `<div class="folds">${D.valves.filter(v => fams.split(',').includes(v.family)).map(ui.valveFold).join('')}</div>`;
/* the control valve station, built from connection points: the controller's wired signal reaches the actuator, the
   pipe stops at every valve body, the drains end in caps */
ui.cvStation = () => {
  const K = A.drawkit.sheet('control valve station', { pipe: 'pipe', minor: 'pipe thinp', elec: 'sig', head: 'arrowf', arrow: [7, 3] });
  const vb = (id, key, x, y, w, h, rot = 0) => K.sym(id, key, 0, 0, w, h, rot, { pin: [24, 12, x, y] });
  const b1 = vb('BLOCK-1', 'eq_valve', 120, 70, 34, 17), b2 = vb('BLOCK-2', 'eq_valve', 400, 70, 34, 17), by = vb('BYPASS', 'eq_globe', 260, 140, 34, 17);
  const cv = K.sym('CV', 'eq_cv', 0, 0, 44, 44, 0, { pin: [24, 31.75, 260, 70] }), fic = K.inst('FIC', 196, 24, 14, 'dcs', { svg: '<rect x="182" y="10" width="28" height="28" class="bub"/><circle cx="196" cy="24" r="14" class="bub"/><line x1="182" x2="210" y1="24" y2="24" class="bubl"/><text x="196" y="21" class="tagt" text-anchor="middle">FIC</text><text x="196" y="35" class="tagn" text-anchor="middle">1</text>' });
  const up = K.line('pipe', K.open(10, 70, 'upstream'), b1.p('W')), mid1 = K.line('pipe', b1.p('E'), cv.p('W')), mid2 = K.line('pipe', cv.p('E'), b2.p('W')), dn = K.line('pipe', b2.p('E'), K.open(510, 70, 'downstream'));
  K.line('pipe', K.on(up, 60, 70), by.p('W'), { steps: 'V140' }); K.line('pipe', by.p('E'), K.on(dn, 460, 70), { steps: 'H460' });
  for (const [x, l] of [[180, mid1], [340, mid2]]) { const d = vb('DRAIN-' + x, 'eq_valve', x, 92, 18, 9, 90); K.line('minor', K.on(l, x, 70), d.p('W')); K.line('minor', d.p('E'), K.open(x, 108, 'capped drain')); K.put(`<path d="M${x - 6} 108 H${x + 6}" class="pipe thinp"/>`); }
  K.line('elec', fic.p('E'), cv.p('A'), { steps: 'H260' });
  K.put('<text x="120" y="52" class="lbl" text-anchor="middle">Block</text><text x="400" y="52" class="lbl" text-anchor="middle">Block</text><text x="272" y="22" class="lbl b">Control valve</text><text x="272" y="36" class="lbl sm">signal from the controller</text><text x="260" y="164" class="lbl" text-anchor="middle">Bypass (globe, normally closed)</text><text x="180" y="124" class="lbl sm" text-anchor="middle">drain</text><text x="340" y="124" class="lbl sm" text-anchor="middle">drain</text>');
  return { svg: `<svg viewBox="0 0 520 170" class="mini loopsvg" role="img" aria-label="Control valve station with block valves, bypass and drains">${K.svg()}</svg>`, net: K.net };
};
W.cvstation = () => `<figure class="cvs">${ui.cvStation().svg}</figure>`;
W.letters = () => `<div class="lettergrid"><div><h3>First letter: measured or initiating variable</h3><table class="ltab"><tbody>${D.letters.first.map(r => `<tr><td class="L">${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div><div><h3>Modifier after the first letter</h3><table class="ltab"><tbody>${D.letters.mod.map(r => `<tr><td class="L">${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table><h3>Succeeding letters: function</h3><table class="ltab"><tbody>${D.letters.succ.map(r => `<tr><td class="L">${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table><h3>Limits on alarms and switches</h3><table class="ltab"><tbody>${D.letters.lim.map(r => `<tr><td class="L">${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div></div><p class="small">Original summary written with ANSI/ISA-5.1-2024 as a reference point; it does not reproduce the standard's tables. "User's choice" letters are defined on each project's legend.</p>`;
W.decoder = (val = 'LIC-101') => `<div class="decoder" data-decoder="1"><label for="dec-${uid + 1}">Instrument or valve tag</label><div class="decrow"><input id="dec-${++uid}" class="decin" value="${esc(val)}" autocomplete="off" spellcheck="false"><button type="button" class="btn ghost" data-ask-tag="1">Ask the assistant</button></div><div class="presets">${['LT-101','LIC-101','LSHH-305','PDT-110','FT-101','FIC-101A','TT-201','PIC-301','LSH-401','FCV-101','PSV-501','AIT-601','ESDV-101','BDV-101','ZSC-101','LZT-5'].map(p => `<button type="button" class="pre" data-pre="${p}">${p}</button>`).join('')}</div><div class="decout" aria-live="polite">${ui.decodedHTML(A.decoder.decode(val))}</div></div>`;
ui.decodedHTML = d => {
  if (d.status === 'empty') return '<p class="small">Type a tag such as LIC-101.</p>';
  if (d.status === 'unknown') return `<div class="decunk"><b>${esc(d.msg)}</b>${d.detail ? `<p class="small">${esc(d.detail)}</p>` : ''}</div>`;
  return `${d.status === 'partial' ? '<p class="pill warn">Partly recognised</p>' : d.company ? '<p class="pill warn">Company-specific abbreviation</p>' : '<p class="pill good">Recognised (ISA-style identification)</p>'}<div class="dec-name">${esc(d.name)}</div>
  <div class="chips">${d.parts.map(p => `<div class="chip ${p.ok ? '' : 'bad'}"><b>${esc(p.l)}</b><span>${esc(p.role)}</span><small>${esc(p.m)}</small></div>`).join('')}${d.num ? `<div class="chip num"><b>${esc(d.num + d.suf)}</b><span>Loop number</span><small>Links devices in one loop</small></div>` : ''}</div>
  <dl class="kv">${[['Measured or initiating variable', d.variable], ['Function', d.function], ['Loop', d.loop], ['Typical location or purpose', d.location], ['Related instruments', (d.related || []).join('; ')], ['Likely drawing context', d.context]].filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>
  ${[...d.notes, ...d.ambiguity].length ? `<div class="note warn"><b>Ambiguity and notes:</b><ul>${[...d.notes, ...d.ambiguity].map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}`; };
document.addEventListener('input', e => { if (!e.target.classList.contains('decin')) return; const d = A.decoder.decode(e.target.value); e.target.closest('.decoder').querySelector('.decout').innerHTML = ui.decodedHTML(d); A.setCtx({tag:e.target.value.toUpperCase()}); });
document.addEventListener('click', e => { const p = e.target.closest('[data-pre]'); if (!p) return; const box = p.closest('.decoder'), inp = A.$('.decin', box); inp.value = p.dataset.pre; inp.dispatchEvent(new Event('input', {bubbles:true})); });
const TAGS = ['PT-101','PI-101','PIC-101','TT-101','TI-101','TIC-101','LT-101','LI-101','LIC-101','FT-101','FI-101','FIC-101','PSV-101','LSH-101','LSHH-101','LSLL-101','PDT-101'];
const TAGNOTE = {'PI-101':'A local gauge: read by a person standing at it; sends no signal.','PT-101':'Sends a 4–20 mA (or digital) signal; may have no local display.','PIC-101':'Usually a DCS function, not a box on the wall.','TI-101':'Local thermometer, usually in a thermowell.','LI-101':'Level indication; a gauge glass is tagged LG in many plants.','FI-101':'Could be a local rotameter or a DCS display; check the bubble.','PSV-101':'Self-acting: no signal line. Set pressure written beside it.','LSH-101':'Usually feeds an alarm. Whether it trips anything is set by the cause and effect chart.','LSHH-101':'Usually a trip initiator, often in the SIS. Verify against project documents.','LSLL-101':'Usually a trip initiator protecting pumps from running dry.','PDT-101':'Two process connections: across a filter, exchanger or orifice plate.'};
W.taglist = () => `<div class="taglist">${TAGS.map(t => { const d = A.decoder.decode(t); return `<div class="tagrow"><span class="tg">${t}</span><span><b>${esc(d.name)}</b><small>${esc(TAGNOTE[t] || d.context || '')}</small></span></div>`; }).join('')}</div>`;
const LOOPS = {
 flow:{title:'Flow control loop', t:['FT','201'], c:['FIC','201'], v:'FCV-201', fail:'FC', item:'orifice', line:'Process line', steps:[
  ['t','FE-201 (orifice plate) and FT-201 measure the flow: 42 m³/h.'],['s1','FT-201 sends its signal to FIC-201: 42 of a 0–80 m³/h range ≈ 12.4 mA.'],['c','FIC-201 compares 42 m³/h with its setpoint of 50 m³/h: the flow is 8 m³/h low.'],['s2','FIC-201 (direct acting with this fail-closed valve) raises its output from 45% to 53%.'],['v','FCV-201 opens further. Flow rises to 50 m³/h and the loop settles. Flow loops are fast: seconds.']]},
 pressure:{title:'Pressure control loop', t:['PT','301'], c:['PIC','301'], v:'PCV-301', fail:'FO', item:'vessel', line:'Gas outlet', steps:[
  ['t','PT-301 measures the vessel pressure: 8.6 barg.'],['s1','PT-301 sends its signal to PIC-301: 8.6 of a 0–16 barg range ≈ 12.6 mA.'],['c','PIC-301 compares 8.6 barg with its setpoint of 8.0 barg: 0.6 bar high.'],['s2','PCV-301 is fail open (air to close), so to open it the controller must reduce its output: PIC-301 (reverse acting) lowers output from 55% to 48%.'],['v','PCV-301 opens further, more gas leaves, and pressure falls back to 8.0 barg.']]},
 temperature:{title:'Temperature control loop', t:['TT','401'], c:['TIC','401'], v:'TCV-401', fail:'FO', item:'exchanger', line:'Cooling water in', steps:[
  ['t','TT-401, in a thermowell after the cooler, measures product temperature: 46 °C.'],['s1','TT-401 sends its signal to TIC-401: 46 of a 0–100 °C range ≈ 11.4 mA.'],['c','TIC-401 compares 46 °C with its setpoint of 40 °C: 6 °C too hot.'],['s2','TCV-401 is fail open, so TIC-401 (reverse acting) lowers its output from 50% to 38% to open it.'],['v','More cooling water flows, the product cools toward 40 °C. Temperature loops are slow: minutes.']]},
 level:{title:'Level control loop', t:['LT','501'], c:['LIC','501'], v:'LCV-501', fail:'FC', item:'drum', line:'Liquid outlet', steps:[
  ['t','LT-501, a differential-pressure transmitter tapped above and below the liquid, measures the drum level: 62%.'],['s1','LT-501 sends its signal to LIC-501: 62% of range ≈ 13.9 mA.'],['c','LIC-501 compares 62% with its setpoint of 50%: 12% high.'],['s2','LCV-501 is fail closed (air to open), so LIC-501 (direct acting) raises its output from 40% to 52%.'],['v','LCV-501 opens, more liquid leaves, and the level returns to 50%.']]},
};
/* Each loop is drawn from connection points (drawkit.js): the transmitter meets the process through a solid process
   connection, wired signals are dashed with an arrow, and the valve's actuator receives the controller's signal. */
const loopValve = (S, x, y, L) => S.shape('V', 'ctrlvalve', { W: [x - 14, y], E: [x + 14, y], A: [x, y - 29] }, `<g data-part="v" transform="translate(${x} ${y})"><path d="M-14 -8 L0 0 L-14 8 Z M14 -8 L0 0 L14 8 Z" class="vb"/><path d="M0 0 V-20 M-12 -20 A12 9 0 0 1 12 -20 Z" class="vb"/><text x="0" y="24" class="lbl b" text-anchor="middle">${esc(L.v)} ${L.fail}</text></g>`);
const flowEnd = (S, x, y, dir = 1) => S.put(`<path d="M${x} ${y} l${-9 * dir} -4.5 v9 z" class="arrowf"/>`);
function loopDrawing(k) {
  const L = LOOPS[k], S = A.drawkit.sheet(`${L.title} diagram`, { pipe: 'pipe', conn: 'thinl', elec: 'sig', head: 'arrowf', arrow: [8, 3.5] });
  /* the level transmitter sits between its two taps, so that loop's instrument row is lower */
  const ty = k === 'level' ? 84 : 40, T = S.inst('T', 200, ty, 18, 'field'), C = S.inst('C', 320, ty, 18, 'dcs');
  let taps, V, ly;
  if (k === 'flow') {
    ly = 120;
    /* orifice plate between two flanges; the transmitter's impulse line starts on the plate */
    const fe = S.shape('FE', 'element', { W: [195, 120], E: [205, 120], T: [200, 104] }, `<path d="M195 120 H205" class="pipe"/><path d="M195 104 V136 M205 104 V136 M200 104 V115 M200 125 V136" class="eqo"/><text x="200" y="152" class="lbl sm" text-anchor="middle">FE-201</text>`);
    V = loopValve(S, 420, ly, L);
    S.line('pipe', S.open(20, ly, 'from upstream'), fe.p('W')); S.line('pipe', fe.p('E'), V.p('W')); S.line('pipe', V.p('E'), S.open(540, ly, 'downstream')); flowEnd(S, 540, ly);
    taps = [[fe.p('T'), 'S']];
  } else if (k === 'pressure') {
    /* a gas receiver: the gas leaves through a top nozzle, and the transmitter has a top tap of its own */
    ly = 95;
    const ves = S.shape('V-301', 'equipment', { F: [70, 162], O: [225, 112], T: [200, 112] }, `<rect x="20" y="112" width="240" height="50" rx="25" class="eqo"/><text x="120" y="142" class="lbl b" text-anchor="middle">V-301</text><text x="78" y="176" class="lbl sm">Feed</text>`, { need: ['F', 'O', 'T'] });
    V = loopValve(S, 420, ly, L);
    S.line('pipe', S.open(70, 178, 'feed'), ves.p('F')); S.line('pipe', ves.p('O'), V.p('W'), { steps: 'V' + ly }); S.line('pipe', V.p('E'), S.open(540, ly, 'gas outlet')); flowEnd(S, 540, ly);
    taps = [[ves.p('T'), 'S']];
  } else if (k === 'temperature') {
    /* product (shell side) is measured after the cooler; the valve throttles the cooling water (tube side) */
    ly = 152;
    const ex = S.sym('E-401', 'shelltube', 105, 103, 150, 72);
    V = loopValve(S, 420, ly, L);
    const prod = S.line('pipe', ex.p('S'), S.open(360, 143, 'product to storage'), { steps: 'V143' }); flowEnd(S, 360, 143);
    S.line('pipe', S.open(540, ly, 'cooling water supply'), V.p('E')); flowEnd(S, 531, ly, -1);
    S.line('pipe', V.p('W'), ex.p('S2'), { steps: 'H' + ex.p('S2').x });
    S.line('pipe', S.open(ex.p('N').x, 18, 'hot product'), ex.p('N')); S.line('pipe', ex.p('N2'), S.open(ex.p('N2').x, 18, 'cooling water return'));
    S.put(`<path d="M${ex.p('N').x} 60 l-4.5 -9 h9 z" class="arrowf"/><path d="M${ex.p('N2').x} 18 l-4.5 9 h9 z" class="arrowf"/><text x="${ex.p('N').x + 8}" y="24" class="lbl sm">Hot product</text><text x="${ex.p('N2').x - 7}" y="24" class="lbl sm" text-anchor="end">CW out</text><text x="120" y="80" class="lbl b">E-401</text><text x="300" y="136" class="lbl sm" text-anchor="middle">Product</text>`);
    taps = [[S.on(prod, 200, 143), 'S']];
  } else {
    /* a differential-pressure transmitter: the low-pressure side is tapped in the vapour space, the high-pressure side
       below the lowest level it must measure */
    ly = 150;
    const drum = S.shape('V-501', 'equipment', { F: [50, 30], O: [65, 136], LP: [120, 54], HP: [120, 114] }, `<clipPath id="lc-${k}"><rect x="10" y="30" width="110" height="106" rx="30" ry="22"/></clipPath><rect x="10" y="82" width="110" height="54" clip-path="url(#lc-${k})" class="liqs"/><rect x="10" y="30" width="110" height="106" rx="30" ry="22" class="eqo"/><text x="65" y="70" class="lbl b" text-anchor="middle">V-501</text><text x="58" y="20" class="lbl sm">Feed</text>`, { need: ['F', 'O', 'LP', 'HP'] });
    V = loopValve(S, 420, ly, L);
    S.line('pipe', S.open(50, 12, 'feed'), drum.p('F')); S.line('pipe', drum.p('O'), V.p('W'), { steps: 'V' + ly }); S.line('pipe', V.p('E'), S.open(540, ly, 'liquid outlet')); flowEnd(S, 540, ly);
    taps = [[drum.p('LP'), 'N'], [drum.p('HP'), 'S']];
  }
  for (const [tap, port] of taps) S.line('conn', tap, T.p(port), tap.x === 200 ? {} : { steps: 'H200' });
  S.put(`<g data-part="t"><circle cx="200" cy="${ty}" r="18" class="bub"/><text x="200" y="${ty - 2}" class="tagt" text-anchor="middle">${L.t[0]}</text><text x="200" y="${ty + 10}" class="tagn" text-anchor="middle">${L.t[1]}</text></g>`);
  S.put('<g data-part="s1">'); S.line('elec', T.p('E'), C.p('W')); S.put('</g>');
  S.put(`<g data-part="c"><rect x="302" y="${ty - 18}" width="36" height="36" class="bub"/><circle cx="320" cy="${ty}" r="18" class="bub"/><line x1="302" x2="338" y1="${ty}" y2="${ty}" class="bubl"/><text x="320" y="${ty - 4}" class="tagt" text-anchor="middle">${L.c[0]}</text><text x="320" y="${ty + 12}" class="tagn" text-anchor="middle">${L.c[1]}</text></g>`);
  S.put('<g data-part="s2">'); S.line('elec', C.p('E'), V.p('A'), { steps: 'H420' }); S.put('</g>');
  S.put(`<text x="490" y="${ly - 8}" class="lbl sm" text-anchor="middle">${esc(L.line)}</text>`);
  return { svg: `<svg viewBox="0 0 560 180" class="mini loopsvg" role="img" aria-label="${esc(L.title)}">${S.svg()}</svg>`, net: S.net };
}
ui.loopDrawing = loopDrawing;
const loopSVG = k => loopDrawing(k).svg;
W.loops = () => `<div class="loops">${Object.entries(LOOPS).map(([k, L]) => `<div class="loopdemo" data-loop="${k}" data-s="0"><h3 class="h4">${esc(L.title)}</h3>${loopSVG(k)}<div class="lstep" aria-live="polite"></div><div class="btnrow"><button type="button" class="btn ghost" data-lprev="1">Back</button><button type="button" class="btn" data-lnext="1">Next</button></div></div>`).join('')}</div><p class="small">All values are simulated teaching numbers.</p>`;
const showLoop = box => { const L = LOOPS[box.dataset.loop], s = +box.dataset.s, st = L.steps[s]; A.$$('[data-part]', box).forEach(g => g.classList.toggle('lit', g.dataset.part === st[0])); A.$('.lstep', box).innerHTML = `<small>Step ${s + 1} of ${L.steps.length}</small> ${esc(st[1])}`; A.$('[data-lprev]', box).disabled = !s; A.$('[data-lnext]', box).textContent = s === L.steps.length - 1 ? 'Start again' : 'Next'; };
document.addEventListener('click', e => { const b = e.target.closest('[data-lnext],[data-lprev]'); if (!b) return; const box = b.closest('.loopdemo'), n = LOOPS[box.dataset.loop].steps.length; let s = +box.dataset.s; s = b.dataset.lnext ? (s + 1) % n : Math.max(0, s - 1); box.dataset.s = s; showLoop(box); });
ui.initLoops = root => A.$$('.loopdemo', root).forEach(showLoop);
/* the home page cascade, drawn as the lesson describes, without its click targets */
W.loopdraw = () => `<figure class="loopdraw">${ui.inert(heroDrawing().svg)}<figcaption class="small">LT-101 and FT-101 meet the process through solid lines; their wired signals (dashed, with arrows) go to LIC-101 and FIC-101 in the control system; LIC-101 sets FIC-101's setpoint over a software link; FIC-101's signal goes to FV-101, whose tag balloon is tied to the valve.</figcaption></figure>`;
W.simlink = () => `<a class="tool" href="#simulator"><b>Control loop simulator</b><span>Drive the V-101 level loop yourself: change feed and setpoint, switch to manual, see the high-high trip. Four guided scenarios.</span></a>`;
W.drilllink = () => `<div class="tools2"><a class="tool" href="#findit"><b>Find-it practice</b><span>Fourteen questions in random order, answered by clicking the drawing. Scored by category.</span></a><a class="tool" href="#final"><b>Final assessment</b><span>Questions from all eight modules, drawing tasks and a written interpretation.</span></a></div>`;
W.layers = () => { const L = [['Inherent design','Equipment and piping designed for the conditions: design pressure, materials.',''],['Basic process control (DCS)','Control loops keep the process in its normal window.','LIC-101, PIC-101, TIC-101'],['Alarms and operator response','H and L alarms ask the operator to act in time.','PAH-101, LAH-101, LAL-101, TAH-101'],['Safety instrumented system (trips)','HH and LL trips act automatically.','LSHH-102 → I-101 → ESDV-101'],['Relief devices','Self-acting relief to flare.','PSV-101'],['Containment and emergency response','Dikes, gas detection, fire protection, emergency plans: mostly outside the P&ID.','']];
  return `<div class="onion">${L.map((l, i) => `<div class="ol ${i >= 3 ? 'prot' : ''}" style="--i:${i}"><b>${i + 1}. ${l[0]}</b><span>${l[1]}</span>${l[2] ? `<em class="mono">${l[2]}</em>` : ''}</div>`).join('')}</div><p class="small">Examples in monospace are on PID-TRAIN-001. Layers 1–3 are control and response; layers 4–6 are protection.</p>`; };
W.ce = () => `<div class="scroll"><table class="tbl ce"><thead><tr><th>Cause</th><th>Close ESDV-101</th><th>Annunciate LAHH-102</th><th>Stop P-101A/B</th></tr></thead><tbody><tr><td><span class="mono">LSHH-102</span> V-101 level high-high</td><td class="x">X</td><td class="x">X</td><td></td></tr><tr class="exrow"><td><span class="mono">LSLL-1xx</span> V-101 level low-low <i>(example only, not on PID-TRAIN-001)</i></td><td></td><td></td><td class="x">X</td></tr></tbody></table></div><p class="small">Teaching example. A real cause and effect chart is an approved safety document for its plant.</p>`;
W.walk = () => `<div class="walkhost" data-walk="1"></div>`;
ui.renderWidget = (name) => { const [w, arg] = name.split(':'); return W[w] ? W[w](arg) : ''; };
ui.initWidgets = root => { ui.initLoops(root); A.$$('[data-walk]', root).forEach(h => new A.pid.Viewer(h, {mode:'walk', uid:ui.uid(), onExit:() => h.scrollIntoView()})); };
}
