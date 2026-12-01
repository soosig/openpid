/* Converted from the original OpenPID js/linenumbers.js into an ES module. */
import { A } from './kernel.js';
/* Line number decoder (#line-numbers): reads a line designation field by field, with format presets, a custom format,
   code tables, numbering rules, worked examples and a quiz. Data: data/linenumbers.js */
{
const D = A.data, esc = A.esc, LN = D.lineNumbers;
const LNX = A.lineNumbers = {};
const SVC = Object.fromEntries(LN.service.map(r => [r[0], r])), INS = Object.fromEntries(LN.ins.map(r => [r[0], r]));
const NPS = LN.nps, DN2NPS = Object.fromEntries(NPS.map(r => [String(r[1]), r[0]])), NPSSET = new Set(NPS.map(r => r[0]));
const COLOR = {size:'c1', service:'c2', seq:'c3', areaseq:'c3', area:'c6', cls:'c4', ins:'c5', insthk:'c5', trace:'c7'};
const OD = () => Object.fromEntries(((D.piping || {}).dims || {sizes:[]}).sizes.map(s => [s[0], s[2]]));

/* ---------- field decoders ---------- */
const normNps = t => t.replace(/["”″]|in$|inch$/i, '').replace(/^(\d+)[._](\d\/\d)$/, '$1-$2').trim();
function decSize(tok) {
  const raw = tok.trim(); let m;
  if ((m = raw.match(/^DN\s?(\d+)$/i))) { const n = DN2NPS[m[1]]; return {ok:!!n, mean:`DN ${m[1]}${n ? ` (NPS ${n})` : ''}`, note:n ? '' : 'Not a standard DN size.'}; }
  const quoted = /["”″]|in$|inch$/i.test(raw), v = normNps(raw);
  const asNps = NPSSET.has(v), asDn = DN2NPS[v];
  if (asNps && (quoted || !asDn)) { const dn = NPS.find(r => r[0] === v)[1], od = OD()[v]; return {ok:true, mean:`NPS ${v} (DN ${dn})`, note:`Nominal pipe size, not a measured bore.${od ? ` Outside diameter ${od.toFixed(3)} in; the inside diameter depends on the schedule.` : ''}`, link:od ? '#piping' : null}; }
  if (asDn && !quoted) return {ok:true, mean:`DN ${v} (NPS ${asDn})`, note:`Read as millimetres (DN). ${asNps ? `It could also be NPS ${v} if the project writes sizes in inches without a symbol: check the legend.` : ''}`};
  return {ok:false, mean:'Not a standard pipe size', note:'Check whether this field really is the size in this project\'s format.'};
}
function decService(tok) { const t = tok.toUpperCase(), r = SVC[t];
  if (r) return {ok:true, mean:r[1], note:`Group: ${r[2].toLowerCase()}.${r[3] ? ' ' + r[3] : ''}`};
  return {ok:false, mean:'Not in the common code list', note:'Service codes are project-specific: look it up in the legend sheet or line list key.'}; }
function decSeq(tok) { const m = tok.match(/^(\d+)([A-Z]?)$/i); if (!m) return {ok:false, mean:'Expected a number', note:''};
  const n = m[1]; return {ok:true, mean:`Line ${n}${m[2] ? `, suffix ${m[2].toUpperCase()}` : ''}`, note:`Unique within the unit or plant.${n.length >= 4 ? ` Many projects allocate numbers in blocks, so the leading digit(s) (${n.slice(0, n.length - 2)}) often point to an area, unit or system.` : ''}${m[2] ? ' Some practices forbid suffixes; others use them for parallel trains.' : ''}`}; }
function decAreaSeq(tok) { const m = tok.match(/^(\d{2})(\d{2,4})$/); if (!m) return decSeq(tok); return {ok:true, mean:`Area or system ${m[1]}, line ${m[2]}`, note:'The leading digits identify the area or system; the rest is the line\'s own number.'}; }
function decArea(tok) { return {ok:/^[A-Z0-9]{1,4}$/i.test(tok), mean:`Area / unit ${tok}`, note:'Lets the same sequence numbers be reused in different areas.'}; }
function decClass(tok) { const t = tok.toUpperCase(), S = LN.classSchemes, out = []; let m;
  if ((m = t.match(/^(1|3|4|6|9|15|25|12|13)([A-Z]{2})(\d)([A-Z])(\d{2})$/))) { const p = S.find(s => s.id === 'pip');
    return {ok:true, mean:`${p.rating[m[1]]}, material ${m[2]}${m[2] === 'CS' ? ' (carbon steel)' : ''}, corrosion allowance ${m[3]} × 1/16 in, construction ${m[4]}${m[4] === 'S' ? ' (socket-weld small bore)' : ''}, class ${m[5]}`, note:'Read with the PIP-style designator. Confirm in the project piping class index.'}; }
  if ((m = t.match(/^([A-Z])(\d)([A-Z])$/))) { const rf = S.find(s => s.id === 'rating-first');
    out.push(`Rating-letter scheme: ${rf.ratingLetters[m[1]] || `rating letter ${m[1]}`}, material group ${m[2]}, variant ${m[3]}`);
    out.push(`Material-letter scheme: material group ${m[1]}${m[1] === 'A' ? ' (often carbon steel)' : ''}, rating ${m[2]}${m[2] === '1' ? ' (often Class 150)' : m[2] === '3' ? ' (often Class 300)' : ''}, variant ${m[3]}`);
    return {ok:true, mean:'Piping class ' + t, note:out.join('. ') + '. The same three characters mean different things in different companies: the project piping class index decides.'}; }
  if ((m = t.match(/^([A-Z]{2,4})(\d{3,4})$/))) return {ok:true, mean:`${{CS:'Carbon steel', SS:'Stainless steel', LTCS:'Low-temperature carbon steel', DSS:'Duplex stainless steel', AS:'Alloy steel'}[m[1]] || m[1]}, Class ${m[2]}`, note:'Readable class code. The full class still sets schedules, fittings, gaskets and valves.'};
  if (/^[A-Z0-9]{2,8}$/.test(t)) return {ok:true, mean:'Piping class ' + t, note:'Look it up in the project piping class index (piping material specification).'};
  return {ok:false, mean:'Not a recognisable class code', note:''}; }
function decIns(tok) { const t = tok.toUpperCase(), r = INS[t]; if (r) return {ok:true, mean:r[1], note:r[3]}; return {ok:false, mean:'Not in the common code list', note:'Insulation codes are set by the project insulation specification.'}; }
function decInsThk(tok) { const m = tok.toUpperCase().match(/^([A-Z]{1,3})(\d+(?:\.\d+)?)$/); if (!m) return decIns(tok); const r = INS[m[1]], th = +m[2];
  return {ok:!!r, mean:`${r ? r[1] : 'Insulation type ' + m[1]}, thickness ${m[2]} ${th >= 10 ? 'mm' : 'in'}`, note:`Unit assumed from the value (${th >= 10 ? 'millimetres' : 'inches'}); the legend states it.`}; }
function decTrace(tok) { const t = tok.toUpperCase(), r = INS[t]; if (r && r[2] === 'tracing') return {ok:true, mean:r[1], note:r[3]}; if (r) return {ok:true, mean:r[1], note:r[3]}; return {ok:false, mean:'Not in the common code list', note:''}; }
const DEC = {size:decSize, service:decService, seq:decSeq, areaseq:decAreaSeq, area:decArea, cls:decClass, ins:decIns, insthk:decInsThk, trace:decTrace};

/* ---------- tokenising and format matching ---------- */
LNX.tokens = (str, sep) => { let s = String(str).trim().replace(/[–—]/g, '-');
  s = s.replace(/(\d+)-(\d\/\d)/g, '$1_$2').replace(/(\d+)\.(\d\/\d)/g, '$1_$2');
  const parts = sep === ' ' ? s.split(/\s+/) : s.split(sep).map(x => x.trim());
  return parts.filter(Boolean).map(x => x.replace(/_/g, '-')); };
LNX.decode = (str, fmt) => { const toks = LNX.tokens(str, fmt.sep || '-'); const rows = [];
  toks.forEach((t, i) => { const f = fmt.fields[i]; if (!f) { rows.push({f:null, tok:t, ok:false, mean:'Extra field', note:'This format has no field here: check the format, or the project adds a field (for example a paint or test code).'}); return; } rows.push(Object.assign({f, tok:t}, DEC[f](t))); });
  const missing = fmt.fields.slice(toks.length).filter(f => !['ins', 'insthk', 'trace'].includes(f));
  const score = rows.reduce((a, r) => a + (r.ok ? 2 : -1), 0) - missing.length * 2 - rows.filter(r => !r.f).length * 2;
  return {rows, missing, score}; };
LNX.auto = str => { let best = null; LN.formats.filter(f => f.id !== 'custom').forEach(f => { const d = LNX.decode(str, f); if (!best || d.score > best.d.score) best = {f, d}; }); return best; };

/* ---------- drawings ---------- */
const anatomy = () => { const segs = [['6"', 'size'], ['P', 'service'], ['1001', 'seq'], ['B1A', 'cls'], ['H', 'ins'], ['ST', 'trace']];
  let x = 200, out = ''; const W = {size:34, service:20, seq:50, cls:42, ins:18, trace:28};
  const pos = segs.map(([t, f]) => { const w = W[f], p = {t, f, x, w}; x += w + 12; return p; });
  const labels = ['Size', 'Service', 'Sequence', 'Piping class', 'Insulation', 'Tracing'], lx = [70, 190, 310, 430, 550, 670];
  pos.forEach((p, i) => { out += `<text x="${p.x + p.w / 2}" y="62" class="an-t ${COLOR[p.f]}" text-anchor="middle">${esc(p.t)}</text>${i < pos.length - 1 ? `<text x="${p.x + p.w + 6}" y="62" class="an-s" text-anchor="middle">-</text>` : ''}
   <path d="M${p.x + p.w / 2} 70 V96 L${lx[i]} 150 V160" class="an-l ${COLOR[p.f]}"/><rect x="${lx[i] - 52}" y="160" width="104" height="44" rx="4" class="an-b ${COLOR[p.f]}"/><text x="${lx[i]}" y="178" text-anchor="middle" class="an-bt">${labels[i]}</text><text x="${lx[i]}" y="195" text-anchor="middle" class="an-bs">${['NPS 6 / DN 150', 'Process', 'Line 1001', 'Class B1A', 'Heat conserv.', 'Steam traced'][i]}</text>`; });
  return `<svg viewBox="0 0 740 215" class="lnanat" role="img" aria-label="Anatomy of the line number 6 inch P 1001 B1A H ST: size, service, sequence, piping class, insulation and tracing">
   <path d="M20 84 H720" class="an-pipe"/><path d="M700 78 L716 84 L700 90" class="an-arr"/><path d="M40 92 H720" class="an-trace"/>${out}</svg>`; };

/* ---------- page ---------- */
const SEC = LNX.sections = [['ln-anat', 'Anatomy'], ['ln-dec', 'Decoder'], ['ln-fields', 'Field by field'], ['ln-rules', 'When the number changes'], ['ln-where', 'Where it appears'], ['ln-ex', 'Worked examples'], ['ln-quiz', 'Test yourself']];
const tbl = (head, rows, cls = 'stack') => `<div class="scroll"><table class="tbl ${cls}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const fmtOpts = () => `<option value="auto">Detect the format automatically</option>${LN.formats.map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}`;
const FIELDS = Object.keys(LN.field);
LNX.page = () => A.ui.sheet({title:'Line number decoder', desc:'Read a line designation: size, service, sequence, piping class, insulation and tracing', number:'TLS-LN-001', module:'Tools'}, `<header class="phead"><h1>Line number decoder</h1><p class="lead">Every pipe on a P&amp;ID carries a line number such as <span class="mono">6"-P-1001-B1A-H</span>. It packs the size, what the line carries, its own number, its piping class and its insulation into one string. Type one in to read it field by field, or learn how the parts work.</p></header>
 <nav class="toc" aria-label="Sections">${SEC.map(s => `<a href="#${s[0]}" data-jump="${s[0]}">${s[1]}</a>`).join('')}</nav>
 <div class="note warn">${esc(LN.note)}</div>
 <section class="lesson" id="ln-anat"><h2>Anatomy of a line number</h2><figure class="lnfig">${anatomy()}<figcaption class="small">The most common order. Fields appear only when needed: an uninsulated line has no insulation or tracing field.</figcaption></figure></section>
 <section class="lesson" id="ln-dec"><h2>Decoder</h2>
  <div class="lnform"><label>Line number<input id="ln-in" class="mono" value="6&quot;-P-1001-B1A-H-ST" autocomplete="off" spellcheck="false"></label>
   <label>Format<select id="ln-fmt">${fmtOpts()}</select></label></div>
  <div class="lncustom" hidden><p class="small">Set the fields in the order your project legend lists them.</p><div class="lncrow">${[0, 1, 2, 3, 4, 5, 6].map(i => `<label>Field ${i + 1}<select data-cf="${i}"><option value="">—</option>${FIELDS.map(f => `<option value="${f}">${esc(LN.field[f][0])}</option>`).join('')}</select></label>`).join('')}<label>Separator<select id="ln-sep"><option value="-">Hyphen ( - )</option><option value=" ">Space</option><option value="/">Slash ( / )</option></select></label></div></div>
  <div class="lnout" aria-live="polite"></div></section>
 <section class="lesson" id="ln-fields"><h2>Field by field</h2>
  <h3>Size</h3><p>${esc(LN.field.size[1])} Some projects write inches with the inch mark (6"), others millimetres without a unit (150). See the <a href="#piping" data-anchor="psize">pipe size and schedule tables</a> for diameters.</p>
  <div class="npsgrid" role="list" aria-label="NPS and DN equivalents">${LN.nps.map(r => `<span role="listitem"><b class="mono">${r[0]}"</b><span class="mono">DN ${r[1]}</span></span>`).join('')}</div>
  <h3>Service (fluid) code</h3><div class="libbar"><label class="sr" for="ln-sq">Search service codes</label><input id="ln-sq" class="search" placeholder="Search service codes: steam, drain, CWS…" autocomplete="off"></div><div class="lnsvc"></div>
  <h3>Sequence number</h3><p>${esc(LN.field.seq[1])} Projects often reserve blocks of numbers for areas or systems (for example 1000s for one unit, 2000s for the next) or put an area code in front.</p>
  <h3>Piping class</h3><p>${esc(LN.field.cls[1])} The class code is the key into the <a href="#piping" data-anchor="ppms">piping material specification</a>. Its structure is company-specific; four common schemes:</p>
  <div class="lnschemes">${LN.classSchemes.map(s => `<div class="lnsch"><p class="lnsch-h"><b>${esc(s.name)}</b><span class="mono">${esc(s.example)}</span></p><dl class="kv">${s.parts.map(p => `<dt>${esc(p[0])}</dt><dd>${esc(p[1])}</dd>`).join('')}</dl></div>`).join('')}</div>
  <p class="note warn">The same code, <span class="mono">A1A</span>, reads as "Class 150, carbon steel" in one company and as "carbon steel, Class 150, a different variant" in another, and as something else entirely in a third. Never decode a class from memory: use the project piping class index.</p>
  <h3>Insulation and tracing codes</h3>${tbl(['Code', 'Meaning', 'Kind', 'Notes'], LN.ins.map(r => `<tr><td class="mono"><b>${r[0]}</b></td><td>${esc(r[1])}</td><td>${r[2]}</td><td>${esc(r[3])}</td></tr>`))}
  <p class="small">Insulation purposes follow the PIP-style type codes (heat conservation, process stabilisation, personnel protection, freeze prevention, cold conservation, condensation prevention). Single-letter forms are common on P&amp;IDs; some formats add a thickness, for example <span class="mono">P1</span> or <span class="mono">H50</span>.</p></section>
 <section class="lesson" id="ln-rules"><h2>When the number changes, and when it does not</h2>
  <div class="cols2">${LN.rules.map(r => `<div><h3>${esc(r[0])}</h3><ul>${r.slice(1).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
  <h3>Where published practices disagree</h3>${tbl(['Situation', 'The disagreement', 'What to do'], LN.conflicts.map(c => `<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`))}</section>
 <section class="lesson" id="ln-where"><h2>Where the line number appears, and what it leaves out</h2><ul>${LN.placement.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
  <figure class="lnchain"><ol><li><b>P&amp;ID</b><span>shows the line number on the line</span></li><li><b>Line list</b><span>one row per line: conditions, test, insulation</span></li><li><b>Piping class</b><span>materials, rating, schedules, fittings, valves</span></li><li><b>Isometric</b><span>the fabricated line, with the same number in the title</span></li></ol><figcaption class="small">The line number is the key that connects these documents.</figcaption></figure>
  <h3>Not in the line number</h3>${tbl(['Information', 'Where to find it'], LN.notOnNumber.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`))}</section>
 <section class="lesson" id="ln-ex"><h2>Worked examples</h2><p>Select one to load it into the decoder.</p><div class="lnex">${LN.examples.map(e => `<button type="button" class="lnexb" data-ex="${esc(e[0])}" data-exf="${e[1]}"><span class="mono">${esc(e[0])}</span><span>${esc(e[2])}</span></button>`).join('')}</div></section>
 <section class="lesson" id="ln-quiz"><h2>Test yourself</h2><div class="fgquiz lnq"></div></section>
 <section class="lesson"><h2>Sources</h2><p class="small">Summarised in original wording from: ${LN.sources.map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(' · ')}. The class designator and insulation type code systems are paid PIP practices; only their structure is described here.</p></section>`);

const render = (root) => { const inp = A.$('#ln-in', root), sel = A.$('#ln-fmt', root), out = A.$('.lnout', root), cust = A.$('.lncustom', root);
  let fmt, d, note = ''; const v = inp.value.trim();
  cust.hidden = sel.value !== 'custom';
  if (!v) { out.innerHTML = '<p>Type a line number, for example <span class="mono">4"-P-1002-A1A</span>.</p>'; return; }
  if (sel.value === 'auto') { const b = LNX.auto(v); fmt = b.f; d = b.d; note = `Detected format: <b>${esc(fmt.name)}</b>. If that is wrong, choose the format above.`; }
  else if (sel.value === 'custom') { const fields = A.$$('[data-cf]', root).map(s => s.value).filter(Boolean); fmt = {id:'custom', name:'Custom', sep:A.$('#ln-sep', root).value, fields:fields.length ? fields : ['size']}; d = LNX.decode(v, fmt); }
  else { fmt = LN.formats.find(f => f.id === sel.value); d = LNX.decode(v, fmt); }
  out.innerHTML = `${note ? `<p class="small">${note}</p>` : ''}<p class="lnchips">${d.rows.map(r => `<span class="lnchip ${r.f ? COLOR[r.f] : 'cx'} ${r.ok ? '' : 'bad'}"><b class="mono">${esc(r.tok)}</b><small>${r.f ? esc(LN.field[r.f][0]) : 'Extra'}</small></span>`).join('')}</p>
   <div class="scroll"><table class="tbl stack lntab"><thead><tr><th>Field</th><th>Value</th><th>Reads as</th><th>Notes</th></tr></thead><tbody>${d.rows.map(r => `<tr class="${r.ok ? '' : 'warnrow'}"><td><span class="lndot ${r.f ? COLOR[r.f] : 'cx'}"></span>${r.f ? esc(LN.field[r.f][0]) : 'Extra field'}</td><td class="mono"><b>${esc(r.tok)}</b></td><td>${esc(r.mean)}</td><td>${esc(r.note || '')}${r.link ? ` <a href="${r.link}" data-anchor="psize">Pipe dimensions</a>` : ''}</td></tr>`).join('')}</tbody></table></div>
   ${d.missing.length ? `<p class="note warn">Missing for this format: ${d.missing.map(f => esc(LN.field[f][0])).join(', ')}.</p>` : ''}
   ${fmt.note ? `<p class="small">${esc(fmt.note)}</p>` : ''}
   <p class="small">To confirm: the project legend sheet (format and codes), the line list (conditions for this number) and the piping class index (what the class contains).</p>`; };
LNX.init = root => { const inp = A.$('#ln-in', root), sel = A.$('#ln-fmt', root);
  if (A.site && A.site.lineNo) { inp.value = A.site.lineNo; A.site.lineNo = null; }
  const cf = A.$$('[data-cf]', root); ['size', 'service', 'seq', 'cls', 'ins'].forEach((f, i) => cf[i].value = f);
  const go = () => render(root); inp.addEventListener('input', go); sel.addEventListener('change', go); A.$$('.lncustom select', root).forEach(s => s.addEventListener('change', go)); go();
  root.addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) { inp.value = b.dataset.ex; sel.value = b.dataset.exf; go(); A.$('#ln-dec', root).scrollIntoView({block:'start'}); }
    const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); A.$('#' + j.dataset.jump, root).scrollIntoView({block:'start'}); } });
  const sq = A.$('#ln-sq', root), sv = A.$('.lnsvc', root), groups = [...new Set(LN.service.map(r => r[2]))];
  const sdraw = () => { const t = sq.value.trim().toLowerCase(); const list = LN.service.filter(r => !t || (r[0] + ' ' + r[1] + ' ' + r[2] + ' ' + r[3]).toLowerCase().includes(t));
    sv.innerHTML = list.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>Code</th><th>Service</th><th>Group</th><th>Notes</th></tr></thead><tbody>${groups.flatMap(g => list.filter(r => r[2] === g).map(r => `<tr><td class="mono"><b>${r[0]}</b></td><td>${esc(r[1])}</td><td>${esc(g)}</td><td>${esc(r[3])}</td></tr>`)).join('')}</tbody></table></div><p class="small">Common codes only; projects define their own, and some codes (DW, PW, SW, NG) mean different things in different industries.</p>` : '<p>No code matches.</p>'; };
  sq.addEventListener('input', sdraw); sdraw();
  const qz = A.$('.lnq', root); let score = 0, done = 0;
  qz.innerHTML = LN.quiz.map((t, i) => `<fieldset class="fgq" data-qi="${i}"><legend><b>${i + 1}.</b> ${esc(t[0])}</legend>${t[1].map((o, k) => `<button type="button" class="qo" data-k="${k}">${esc(o)}</button>`).join('')}<p class="fgexp" hidden></p></fieldset>`).join('') + '<p class="fgscore" aria-live="polite"></p>';
  qz.addEventListener('click', e => { const o = e.target.closest('.qo'); if (!o) return; const fs = o.closest('.fgq'), t = LN.quiz[+fs.dataset.qi], ok = +o.dataset.k === t[2];
    A.$$('.qo', fs).forEach(x => { x.disabled = true; if (+x.dataset.k === t[2]) x.classList.add('right'); }); if (!ok) o.classList.add('wrong');
    const ex = A.$('.fgexp', fs); ex.hidden = false; ex.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${esc(t[3])}`; done++; if (ok) score++;
    A.$('.fgscore', qz).textContent = `${score} of ${done} answered correctly${done === LN.quiz.length ? ' — all done' : ''}.`; });
};
document.addEventListener('click', e => { const a = e.target.closest('[data-lineno]'); if (a && A.site) A.site.lineNo = a.dataset.lineno; });
const dyn0 = A.dynRoute;
A.dynRoute = r => r === 'line-numbers' ? {html:LNX.page(), init:LNX.init, title:'Line number decoder'} : dyn0(r);
}
{ if (A.lib && A.lib.pipingPage) { const pp = A.lib.pipingPage; A.lib.pipingPage = () => pp()
  .replace(/(<section class="lesson" id="ppms"><h2>[^<]*<\/h2>)/, '$1<p class="note">How the class code appears inside a line number, and four common class-code schemes: <a href="#line-numbers" data-anchor="ln-fields">line number decoder</a>.</p>'); } }
