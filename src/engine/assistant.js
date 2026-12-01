/* Converted from the original OpenPID js/ai.js into an ES module. */
import { A } from './kernel.js';
/* Engineering assistant: provider-independent adapter, consent, grounding tools, course-search fallback, chat UI. */
{
const D = A.data, esc = A.esc;
/* Deployment configuration. API keys never live in the browser: a production deployment points mentorEndpoint
   at its own server route, which holds the provider credentials server-side. */
A.config = Object.assign({ mentorEndpoint:null, serverProviderName:'your organisation\'s AI service' }, A.config || {});

/* ---------- knowledge index ---------- */
let INDEX = null;
const strip = h => { const d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<[^>]+>/g, ' $& '); return d.textContent.replace(/\s+/g, ' ').trim(); };
function buildIndex() {
  INDEX = [];
  D.modules.forEach(m => { m.lessons.forEach(l => INDEX.push({where:`Module ${m.no} › ${l.title}`, route:m.id, text:strip((l.html || '') + ' ' + (l.after || ''))})); INDEX.push({where:`Module ${m.no} › Common mistakes`, route:m.id, text:m.mistakes.join(' ')}); });
  D.equipment.forEach(e => INDEX.push({where:'Equipment › ' + e.name, route:'equipment-' + e.id, text:[e.function, e.principle, e.application, e.connections, e.instruments, e.valves, e.onPid, e.recognize, e.mistake, e.example].join(' ')}));
  D.valves.forEach(v => INDEX.push({where:'Valves › ' + v.name, route:'valve-' + v.id, text:[v.mechanism, v.opens, v.function, v.application, v.flowChar, v.clues, v.comparison, v.context, v.mistake, v.example].join(' ')}));
  D.glossary.forEach(g => INDEX.push({where:'Glossary › ' + g[0], route:'glossary', text:g[0] + ': ' + g[1]}));
  D.walkthrough.forEach((w, i) => INDEX.push({where:`Walkthrough step ${i + 1} › ${w.title}`, route:'walkthrough', text:w.inspect + ' ' + w.why}));
  A.pid.ELS.forEach(e => { const x = A.pid.explain(e.id); if (x) INDEX.push({where:'Practice drawing › ' + (e.tag || e.label), route:'drawing', text:strip(x.rows.map(r => r[0] + ': ' + r[1]).join('. ') + ' ' + x.paras.join(' '))}); });
  INDEX.push({where:'Legend › Warning', route:'legend', text:D.legendWarning});
  if (D.draftAudit) { D.draftAudit.implemented.forEach(r => INDEX.push({where:'Drafting studio › ' + r[0], route:'studio', text:r[1] + '. ' + r[2]})); D.draftAudit.differences.forEach(r => INDEX.push({where:'Drafting reference audit › ' + r[0], route:'drafting-reference', text:'Reference document: ' + r[1] + ' Course and studio: ' + r[2]})); D.draftAudit.libraries.forEach(r => INDEX.push({where:'Symbol libraries › ' + r[0], route:'drafting-reference', text:r.join('. ')})); }
  if (D.studioConventions) Object.values(D.studioConventions).forEach(c => INDEX.push({where:'Drafting conventions › ' + c.name, route:'studio', text:c.note + ' Governing: ' + c.governing}));
  (D.eqCatalog || []).forEach(e => INDEX.push({where:'Equipment catalogue › ' + e.name, route:'eqtype-' + e.id, text:e.desc + ' ' + ((D.eqFamilies[e.fam] || {}).label || '')}));
  (D.valveCatalog || []).forEach(v => INDEX.push({where:'Valve catalogue › ' + v.name, route:'vtype-' + v.id, text:[v.construction, v.principle, v.flow, v.app, v.loc, v.pid, v.dist, v.mistake].join(' ')}));
  (D.actuators || []).forEach(a => INDEX.push({where:'Valve actuation › ' + a[1], route:'valves', text:a[3] + ' ' + a[4]}));
  (D.pipingFAQ || []).forEach(f => INDEX.push({where:'Piping FAQ › ' + f[0], route:'piping', text:f[1]}));
  const P = D.piping; if (P) {
    P.codes.forEach(c => INDEX.push({where:'Codes and standards › ' + c[0], route:'piping', text:c[2] + '. ' + c[3] + ' ' + c[4]}));
    P.schedules.forEach(c => INDEX.push({where:'Pipe schedules › ' + c[0], route:'piping', text:c[1]}));
    INDEX.push({where:'Pipe schedule vs pressure class', route:'piping', text:P.scheduleTruths.concat(P.classTruths).join(' ')});
    P.pressureTerms.forEach(t => INDEX.push({where:'Pressure terms › ' + t[0], route:'piping', text:t[1]}));
    P.materials.forEach(m => INDEX.push({where:'Pipe materials › ' + m[1], route:'piping', text:m.slice(2).join(' ')}));
    P.fittings.forEach(f => INDEX.push({where:'Fittings › ' + f.name, route:'piping', text:[f.purpose, f.construction, f.app, f.identify, f.differ, f.mistake].join(' ')}));
    P.flanges.forEach(f => INDEX.push({where:'Flanges › ' + f[1], route:'piping', text:f.slice(3).join(' ')}));
    P.facings.concat(P.joints).forEach(f => INDEX.push({where:'Joints and facings › ' + f[1], route:'piping', text:f.slice(3).join(' ')}));
    P.gaskets.forEach(g => INDEX.push({where:'Gaskets › ' + g[1], route:'piping', text:g.slice(2).join(' ')}));
    P.specialties.forEach(x => INDEX.push({where:'Pipe specialties › ' + x[1], route:'piping', text:x[3] + ' ' + x[4]}));
    P.blinds.forEach(x => INDEX.push({where:'Blinds and isolation › ' + x[1], route:'piping', text:x[3] + ' ' + x[4]}));
    P.insulation.concat(P.tracing).forEach(x => INDEX.push({where:'Insulation and tracing › ' + x[1], route:'piping', text:x.slice(2).join(' ')}));
    ['process', 'utility', 'special'].forEach(k => P.services[k].forEach(x => INDEX.push({where:'Piping services › ' + x[1], route:'piping', text:x[2]})));
  }
  const LNd = D.lineNumbers; if (LNd) {
    INDEX.push({where:'Line numbers › How to read a line number', route:'line-numbers', text:'A line number (line designation) such as 6"-P-1001-B1A-H-ST gives the size, the service (fluid) code, the sequence number, the piping class and the insulation and tracing codes. ' + LNd.note});
    LNd.formats.forEach(f => f.example && INDEX.push({where:'Line numbers › Format: ' + f.name, route:'line-numbers', text:f.example + '. ' + f.note}));
    LNd.service.forEach(r => INDEX.push({where:'Line numbers › Service code ' + r[0], route:'line-numbers', text:r[0] + ' = ' + r[1] + ' (' + r[2] + '). ' + r[3]}));
    LNd.ins.forEach(r => INDEX.push({where:'Line numbers › Insulation or tracing code ' + r[0], route:'line-numbers', text:r[0] + ' = ' + r[1] + '. ' + r[3]}));
    LNd.classSchemes.forEach(s => INDEX.push({where:'Line numbers › Piping class code scheme: ' + s.name, route:'line-numbers', text:s.example + ': ' + s.parts.map(p => p[0] + ' = ' + p[1]).join('; ')}));
    LNd.rules.forEach(r => INDEX.push({where:'Line numbers › ' + r[0], route:'line-numbers', text:r.slice(1).join(' ')}));
    LNd.conflicts.forEach(c => INDEX.push({where:'Line numbers › Disagreement: ' + c[0], route:'line-numbers', text:c[1] + ' ' + c[2]}));
  }
  const FG = D.fieldGuide; if (FG) {
    FG.cases.forEach(c => INDEX.push({where:'Field guide › Incident › ' + c.name, route:'field-guide', text:c.what + ' Lesson: ' + c.lesson + ' Check: ' + c.check}));
    FG.topics.forEach(t => INDEX.push({where:'Field guide › ' + t.title, route:'field-guide', text:t.points.join(' ') + ' On the drawing: ' + t.check}));
    FG.packages.forEach(p => INDEX.push({where:'Field guide › Package checklist › ' + p.name, route:'field-guide', text:p.items.map(i => i[0]).join('; ')}));
    FG.traps.forEach(t => INDEX.push({where:'Field guide › Terminology trap', route:'field-guide', text:t[0] + ' ' + t[1][t[2]] + '. ' + t[3]}));
  }
  (D.abbr || []).forEach(a => INDEX.push({where:'Abbreviation › ' + a[0], route:'abbreviations', text:a[0] + ' = ' + a[1] + (a[3] ? '. ' + a[3] : '')}));
  if (D.studioCatalog) INDEX.push({where:'Drafting studio › Symbol library', route:'studio', text:D.studioCatalog.map(c => c.name).join(', ')});
}
const STOP = new Set('the and what how why does is a an of to in on do i my this it for are be with can you me about there here which when mean means meaning explain tell please whats'.split(' '));
function search(q, n = 5) { if (!INDEX) buildIndex(); const words = String(q).toLowerCase().split(/[^a-z0-9&-]+/).filter(w => w.length > 1 && !STOP.has(w)); if (!words.length) return [];
  return INDEX.map(r => { const t = (r.where + ' ' + r.text).toLowerCase(); let sc = 0; words.forEach(w => { if (t.includes(w)) sc += r.where.toLowerCase().includes(w) ? 3 : 1; }); return {...r, sc}; }).filter(r => r.sc).sort((a, b) => b.sc - a.sc).slice(0, n); }

/* ---------- tools the model can call (grounding) ---------- */
const TOOLS = [
 {name:'search_course', description:'Search all course content: eight modules, equipment and valve libraries and catalogues, piping and ASME reference (codes, schedules, classes, materials, fittings, flanges, blinds, insulation, services), piping FAQ, abbreviations, glossary, walkthrough, legend and the practice drawing. Returns short snippets with where they come from.', inputSchema:{type:'object', properties:{query:{type:'string'}}, required:['query']},
  execute:({query}) => search(query, 6).map(r => ({where:r.where, text:r.text.slice(0, 600)}))},
 {name:'get_drawing_element', description:'Look up an element on the practice drawing PID-TRAIN-001 by tag or id (for example "LT-101", "V-101", "L-1008", "TB"). Use "list" to list all elements.', inputSchema:{type:'object', properties:{tag:{type:'string'}}, required:['tag']},
  execute:({tag}) => { const t = String(tag || '').toUpperCase().trim(); if (t === 'LIST') return A.pid.ELS.map(e => (e.tag || e.id) + ': ' + e.label);
   const e = A.pid.ELS.find(x => x.id.toUpperCase() === t || (x.tag || '').toUpperCase() === t) || A.pid.ELS.find(x => (x.tag || '').toUpperCase().includes(t)); if (!e) throw new Error('Not on PID-TRAIN-001. Use "list".');
   const x = A.pid.explain(e.id); return {id:e.id, tag:e.tag, label:e.label, layers:e.layers, details:x.rows.map(r => r[0] + ': ' + strip(r[1])), explanation:x.paras.map(strip)}; }},
 {name:'decode_tag', description:'Decode an instrument or valve tag with the course decoder (ISA-style letters, company abbreviations, ambiguity notes).', inputSchema:{type:'object', properties:{tag:{type:'string'}}, required:['tag']},
  execute:({tag}) => { const d = A.decoder.decode(tag); if (d.status === 'unknown' || d.status === 'empty') return {status:'unknown', message:A.decoder.UNKNOWN, detail:d.detail}; return {status:d.status, name:d.name, letters:d.parts.map(p => `${p.l}: ${p.role} – ${p.m}`), variable:d.variable, function:d.function, loop:d.loop, location:d.location, related:d.related, context:d.context, ambiguity:d.ambiguity, companyAbbreviation:d.company}; }},
];
const LEVELS = {
 beginner:'LEVEL 1 — BEGINNER: simple language, explain every technical term, avoid unnecessary abbreviations, use everyday comparisons where useful.',
 graduate:'LEVEL 2 — ENGINEERING GRADUATE: use engineering terminology, explain equipment relationships, instrumentation and control logic, assume a basic engineering education.',
 professional:'LEVEL 3 — PROFESSIONAL: more advanced explanations; discuss drawing interpretation, engineering conventions, control philosophy and how documents relate (P&ID, C&E, instrument index, line list). Still an educational explanation, never an engineering approval.',
};
function system() {
  const c = A.ctx, el = c.element ? A.pid.BY[c.element] : null;
  return `You are the Engineering assistant inside "OpenPID", an open P&ID reference and toolkit for engineers and students. Behave like a patient senior process engineer teaching a new graduate, not a generic chatbot.
Explanation level: ${LEVELS[A.store.state.settings.level] || LEVELS.beginner}
Grounding: Prefer OpenPID's own material. Use the tools (search_course, get_drawing_element, decode_tag) before answering questions about the course, the practice drawing PID-TRAIN-001 or a tag, and say when something goes beyond the course. When a symbol or tag is ambiguous, explicitly tell the learner to check the applicable project legend or instrument index. Distinguish standard-style (ISA-5.1-style) identification from company-specific abbreviations.
Strict limits — you must not: give instructions for operating a real plant; recommend real operating setpoints; recommend bypassing safety systems; explain how to defeat alarms or trips; explain how to override interlocks; make equipment sizing decisions; approve engineering designs; treat the course's sample data as real plant data; infer undocumented plant procedures. If asked about real plant operation, say they must consult approved site procedures, the responsible engineering team and authorised personnel, then explain the underlying concept educationally.
Style: plain English, short paragraphs, usually 80–220 words unless asked for more. You may use **bold** and lines starting with "- " for bullets. No headings or tables.
Current context: page "${c.route}"${c.module ? `; module "${c.module}"` : ''}${c.lesson ? `; lesson "${c.lesson}"` : ''}${el ? `; selected drawing element ${el.tag || el.id} (${el.label})` : ''}${c.tag ? `; tag in the decoder "${c.tag}"` : ''}${c.step ? `; ${c.step}` : ''}${c.quiz ? `; activity "${c.quiz}"` : ''}. The practice drawing is PID-TRAIN-001 "Feed separation and liquid transfer system" (educational sample, invented data).`;
}

/* ---------- providers ---------- */
const providers = {
 claude: { id:'claude', label:'Claude (Anthropic)', describe:'Your question, the recent conversation and the page you are on are sent to Claude, made by Anthropic, through the Claude app you are viewing this course in. Nothing is sent until you agree.',
   _s:undefined, async ready() { if (this._s === undefined) { this._s = window.claude?.use ? await window.claude.use('sample').catch(() => null) : null; } return !!this._s; },
   async ask(messages, {onText, signal, images}) { const opts = {cache:false, signal, tools:TOOLS, onText}; if (images?.length) opts.images = images; const r = await this._s(messages, opts); return r; },
   async imagesOK() { try { return !!(await this._s.limits?.())?.images; } catch (e) { return false; } } },
 server: { id:'server', label:A.config.serverProviderName, describe:`Your question, the recent conversation and the page you are on are sent to ${A.config.serverProviderName} configured by the site operator. Nothing is sent until you agree.`,
   async ready() { return !!A.config.mentorEndpoint; },
   async ask(messages, {signal}) { const r = await fetch(A.config.mentorEndpoint, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({messages, context:A.ctx, level:A.store.state.settings.level}), signal}); if (!r.ok) throw {code:'server', message:'Server error'}; const j = await r.json(); return {text:j.text || ''}; } },
};
async function activeProvider() { for (const p of [providers.claude, providers.server]) if (await p.ready()) return p; return null; }

/* ---------- chat state and UI ---------- */
const M = A.mentor = { msgs:[], busy:false, ctrl:null, mounts:new Set(), search, providers, activeProvider, system, TOOLS };
const SUGGEST = ['What does this symbol mean?','Why are two pumps installed?','How does the level control loop work?','What is the difference between an alarm and a trip?','How do I follow this line?','What does LSHH-102 mean?'];
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n{2,}/).map(p => /^- /m.test(p) ? '<ul>' + p.split('\n').map(l => l.replace(/^- /, '')).filter(Boolean).map(l => `<li>${l}</li>`).join('') + '</ul>' : `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
function chatHTML(full) {
  return `<div class="chat ${full ? 'full' : ''}">
   <div class="chead"><div class="avatar" aria-hidden="true"><span>SE</span></div><div><b>Engineering assistant</b><small>Educational assistant · patient senior process engineer</small></div>${full ? '' : '<button type="button" class="cclose" data-mclose="1" aria-label="Close mentor">×</button>'}</div>
   <div class="cmeta"><span>Context: <b class="cctx"></b></span><label>Explain at <select class="clevel"><option value="beginner">Level 1 · Beginner</option><option value="graduate">Level 2 · Graduate</option><option value="professional">Level 3 · Professional</option></select></label></div>
   <div class="cprov small"></div>
   <div class="clog" aria-live="polite"></div>
   <div class="csugg">${SUGGEST.map(s => `<button type="button" class="chip-b" data-sq="${esc(s)}">${esc(s)}</button>`).join('')}</div>
   <form class="cform"><label class="sr">Your question</label><textarea rows="2" placeholder="Ask about a symbol, tag, loop or line…"></textarea><div class="cbtns"><button type="button" class="btn ghost cstop" hidden>Stop</button><button type="submit" class="btn">Ask</button></div></form>
   <p class="cfoot">Educational answers only. AI can be wrong; check anything important against your plant's approved documents.</p></div>`;
}
const welcome = `<div class="msg ai"><p>I'm the OpenPID assistant. Ask about any symbol, tag, valve, loop or line, on the practice drawing or one of your own. I can see which page and drawing element you have open.</p><p class="small">I explain; I never give instructions for operating a real plant or touching safety systems.</p></div>`;
async function renderProv(root) { const p = await activeProvider(); const box = A.$('.cprov', root); if (!box) return;
  const consent = p && A.store.state.settings.consent[p.id];
  box.innerHTML = p ? (consent ? `Answers by ${esc(p.label)}. <button type="button" class="linkbtn" data-revoke="${p.id}">Stop using it</button>` : `Available: ${esc(p.label)}. You'll be asked before anything is sent.`) : 'No AI service is connected here, so the assistant answers from the site content (nothing leaves your device).'; }
function renderLog(root) { const log = A.$('.clog', root); log.innerHTML = welcome + M.msgs.map(m => `<div class="msg ${m.role === 'user' ? 'me' : 'ai'}">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : (m.html || fmt(m.content))}</div>`).join(''); log.scrollTop = 1e9; }
function mount(root, full) {
  root.innerHTML = chatHTML(full); M.mounts.add(root);
  const lv = A.$('.clevel', root); lv.value = A.store.state.settings.level; lv.addEventListener('change', () => { A.store.update(s => s.settings.level = lv.value); M.mounts.forEach(r => { const x = A.$('.clevel', r); if (x) x.value = lv.value; }); });
  const ta = A.$('textarea', root);
  A.$('.cform', root).addEventListener('submit', e => { e.preventDefault(); ask(ta.value); ta.value = ''; });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(ta.value); ta.value = ''; } });
  root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sq) ask(b.dataset.sq);
    if (b.classList.contains('cstop')) M.ctrl?.abort();
    if (b.dataset.revoke) { A.store.update(s => delete s.settings.consent[b.dataset.revoke]); M.mounts.forEach(renderProv); } });
  renderLog(root); renderProv(root); ctxLabel();
}
function ctxLabel() { const c = A.ctx, el = c.element ? A.pid.BY[c.element] : null; const t = [c.module || c.routeTitle || c.route, el ? (el.tag || el.label) : null, c.tag ? 'tag ' + c.tag : null].filter(Boolean).join(' · '); M.mounts.forEach(r => { const x = A.$('.cctx', r); if (x) x.textContent = t; }); }
A.on('ctx', ctxLabel);
function setBusy(b) { M.busy = b; M.mounts.forEach(r => { const s = A.$('.cstop', r); if (s) s.hidden = !b; const sub = A.$('.cform button[type=submit]', r); if (sub) sub.disabled = b; }); }
const renderAll = () => M.mounts.forEach(r => { if (document.body.contains(r)) renderLog(r); else M.mounts.delete(r); });

async function consent(p) {
  if (A.store.state.settings.consent[p.id]) return true;
  return new Promise(res => A.ui.modal(`<h3>Connect the assistant to ${esc(p.label)}?</h3><p>${esc(p.describe)}</p><ul><li>What is sent: your question, up to the last six exchanges, the page and drawing element you have open, and your explanation level.</li><li>What is not sent: your progress data or anything else stored in this browser.</li><li>You can stop at any time in Settings or in the assistant panel.</li></ul><div class="mbtns"><button type="button" class="btn" data-ok="1">Agree and ask</button><button type="button" class="btn ghost" data-no="1">Use course search only</button></div>`,
    root => root.addEventListener('click', e => { if (e.target.closest('[data-ok]')) { A.store.update(s => s.settings.consent[p.id] = Date.now()); A.ui.closeModal(); M.mounts.forEach(renderProv); res(true); } if (e.target.closest('[data-no]')) { A.ui.closeModal(); res(false); } })));
}
async function ask(q) {
  q = String(q || '').trim(); if (!q || M.busy) return;
  M.msgs.push({role:'user', content:q}); renderAll();
  const p = await activeProvider();
  const ok = p ? await consent(p) : false;
  if (!p || !ok) { M.msgs.push({role:'assistant', content:'', html:offline(q, !!p), local:true}); renderAll(); return; }
  setBusy(true); M.ctrl = new AbortController();
  const hist = []; M.msgs.filter(m => !m.local && m.content).slice(-12).forEach(m => { const last = hist[hist.length - 1]; if (last && last.role === m.role) last.content += '\n\n' + m.content; else hist.push({role:m.role, content:m.content}); }); while (hist.length && hist[0].role !== 'user') hist.shift();
  hist[0] = {role:'user', content:system() + '\n\nLearner: ' + hist[0].content};
  const msg = {role:'assistant', content:'', html:'<p class="think">Thinking…</p>'}; M.msgs.push(msg); renderAll();
  try {
    const r = await p.ask(hist, {signal:M.ctrl.signal, onText:({text}) => { msg.html = fmt(text || ''); M.mounts.forEach(root => { const l = A.$('.clog', root); if (l?.lastElementChild) { l.lastElementChild.innerHTML = msg.html; l.scrollTop = 1e9; } }); }});
    msg.content = r.text || ''; msg.html = fmt(msg.content) + (r.truncated ? '<p class="small">(Answer cut short; ask me to continue.)</p>' : '');
  } catch (err) {
    msg.local = true;
    if (err?.code === 'not_granted') { A.store.update(s => delete s.settings.consent[p.id]); msg.html = offline(q, true); }
    else if (err?.name === 'AbortError' || err?.code === 'aborted') msg.html = (err.text ? fmt(err.text) : '') + '<p class="small">Stopped.</p>';
    else msg.html = `<p>${err?.code === 'rate_limited' ? 'The AI service is busy. Please wait a minute and ask again.' : 'The AI service could not be reached.'}</p>` + offline(q, false);
  } finally { setBusy(false); renderAll(); M.mounts.forEach(renderProv); }
}
/* a line number inside a question, e.g. 6"-P-1001-B1A-H: accepted only when a known format reads it cleanly, including a piping class */
function lineNoIn(q) { const LNX = A.lineNumbers; if (!LNX) return null;
  const words = String(q).replace(/[–—]/g, '-').replace(/\s+-\s+/g, '-').split(/\s+/).map(w => w.replace(/^[“"'([]+/, '').replace(/[”"'?.,;:!)\]]+$/, ''));
  for (const w of words) { if ((w.match(/-/g) || []).length < 2 || !/[A-Za-z]/.test(w) || !/\d{3}/.test(w)) continue;
    const b = LNX.auto(w); if (!b) continue; const d = b.d;
    if (!d.missing.length && !d.rows.some(r => !r.f) && d.rows.filter(r => r.ok).length >= 3 && d.rows.some(r => r.f === 'cls' && r.ok)) return {w, f:b.f, d}; }
  return null; }
/* standards bodies, ratings, units, materials and file formats that look like tags but are not */
const NOT_TAG = new Set('PN DN NPS SCH CL SS CS SA LTCS API ASME ASTM ANSI ISA ISO IEC EN BS DIN MSS NFPA PIP NACE AISI UNS AWS UL NEC NEMA ATEX IECEX IP OSHA HSE CSB EPA PSI PSIG PSIA BAR BARG KPA MPA GPM HP LP MP OK UK US USA EU SOP PMI AI ID OD PDF CAD DXF SVG PNG JSON CSV HTML URL FAQ DEXPI'.split(' '));
function tagIn(q, abbrWords) { // the first token that reads as an instrument tag
  for (const m of q.toUpperCase().matchAll(/\b([A-Z]{1,5})-?(\d{2,5})[A-Z]?\b/g)) { // letters + loop number
    if (/^\.\d/.test(q.slice(m.index + m[0].length)) || NOT_TAG.has(m[1])) continue; // B31.3, B16.5, PN16, SCH40
    if (m[1].length === 1) { if (m[0].includes('-') && !/\b(ASME|ASTM|API|EN|BS|DIN)\b/i.test(q)) return {equip:m[0]}; continue; }
    const d = A.decoder.decode(m[0]);
    if (d.status === 'ok' || (d.status === 'partial' && !abbrWords.has(m[1]))) return {d, letters:m[1], kind:'loop'}; }
  if (q === q.toUpperCase()) return null; // a question typed in capitals: tags cannot be told from words
  for (const w of q.split(/[^A-Za-z0-9&/-]+/)) { if (!/^[A-Z]{2,5}$/.test(w) || NOT_TAG.has(w) || abbrWords.has(w)) continue; // bare capitals, e.g. TJR
    const d = A.decoder.decode(w); if (d.status === 'ok') return {d, letters:w, kind:'bare'}; }
  return null; }
function offline(q, declined) {
  const ln = lineNoIn(q), LNd = D.lineNumbers, abbrWords = new Set((D.abbr || []).flatMap(a => a[0].split(/\s*\/\s*/)));
  const res = ln ? search(q.replace(ln.w, ' ') + ' line number', 3) : search(q, 4), t = ln ? null : tagIn(q, abbrWords), dec = t && t.d;
  const qw = new Set(q.split(/[^A-Za-z0-9&/-]+/).flatMap(w => [w, ...w.split('-'), ...(/^(PN|DN|NPS|SCH|SS)\d+$/.test(w) ? [w.replace(/\d+$/, '')] : [])]).filter(w => w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w) && !(dec && dec.status === 'ok' && w === t.letters)));
  const ab = ln ? [] : (D.abbr || []).filter(a => a[0].split(/\s*\/\s*/).some(k => qw.has(k)));
  let h = `<p>${declined ? 'No problem: here is what OpenPID says' : 'The AI service is not connected here, so here is what OpenPID says'}:</p>`, said = false;
  if (ln) { said = true; h += `<p><b class="mono">${esc(ln.w)}</b> reads as a line number in the format <i>${esc(ln.f.name)}</i>:</p><ul>${ln.d.rows.map(r => `<li><b>${esc(LNd.field[r.f][0])}</b> <span class="mono">${esc(r.tok)}</span>: ${esc(r.mean)}</li>`).join('')}</ul><p>Codes differ between projects, so confirm them on the project legend sheet, the line list and the piping class index. <a href="#line-numbers" data-lineno="${esc(ln.w)}">Open it in the line number decoder</a></p>`; }
  if (dec) { said = true; h += `<p><b>${esc(dec.tag)}</b>: ${esc(dec.name)}${t.kind === 'bare' ? ', reading the letters as an ISA-5.1 instrument tag' : ''}. ${dec.status === 'partial' ? esc(dec.ambiguity[0] || '') : esc(dec.context || '')} <a href="#decoder" data-dectag="${esc(dec.tag)}">Open in the decoder</a></p>`; }
  if (t && t.equip) { said = true; h += `<p><b class="mono">${esc(t.equip)}</b> looks like an equipment tag rather than an instrument tag: instrument tags start with two or more letters. Equipment letters come from the project's numbering procedure (P for pumps and V for vessels are common). <a href="#module-3" data-anchor="module-3-l1">How equipment tags work</a></p>`; }
  if (res[0] && /^Piping FAQ/.test(res[0].where) && res[0].sc >= 6) { said = true; h += `<div class="note"><b>${esc(res[0].where.replace('Piping FAQ › ', ''))}</b><p>${esc(res[0].text)}</p><a href="#piping">Piping and ASME reference</a></div>`; }
  if (ab.length) { said = true; h += `<p>${ab.slice(0, 4).map(a => `<b class="mono">${esc(a[0])}</b> = ${esc(a[1])}`).join('<br>')} <a href="#abbreviations">All abbreviations</a></p>`; }
  h += res.length ? `<ul class="hits">${res.map(r => `<li><a href="#${r.route}">${esc(r.where)}</a><span>${esc(r.text.slice(0, 200))}…</span></li>`).join('')}</ul>` : said ? '' : '<p>No section matched. Try a symbol, tag or term, such as "check valve", "LIC" or "trip".</p>';
  return h;
}
M.mount = mount; M.ask = ask; M.offline = offline; M.consent = consent;
}
