/* Converted from the original OpenPID js/library.js into an ES module. */
import { A } from './kernel.js';
import { SYM, symSVG, SYMGEN, lineStyleSVG, DRAWIO_STENCILS } from './symbols/index.js';
/* Engineering library extensions: complete equipment and valve catalogues, piping and ASME reference,
   abbreviations, and the complete symbol legend. Extends the existing Equipment, Valve and Legend pages
   (their original content is kept) and adds new pages. Single source: every symbol resolves to one entry. */
{
const D = A.data, esc = A.esc, ui = A.ui, V = A.views, P = D.piping;
const L = A.lib = {};
const sn = (n) => 'LIB-' + n;

/* ---------- symbol registry: every symbol key -> its reference entry ---------- */
const REG = {};
const reg = (key, o) => { if (key && !REG[key]) REG[key] = o; };
D.eqCatalog.forEach(e => reg(e.key, {name:e.name, desc:e.desc, kind:'Equipment', fam:D.eqFamilies[e.fam].label, href:'#eqtype-' + e.id}));
D.valveCatalog.forEach(v => { reg(v.sym, {name:v.name, desc:v.construction + ' ' + (v.app || ''), kind:'Valve', fam:v.sub, href:'#vtype-' + v.id}); });
D.valveCatalog.forEach(v => reg(v.alt, {name:v.sub.replace(/s$/, '') + ' (draw.io symbol)', desc:'Alternative symbol for ' + v.sub.toLowerCase() + '.', kind:'Valve', fam:v.sub, href:'#vtype-' + v.id}));
D.actuators.forEach(a => reg(a[2], {name:a[1], desc:a[3], kind:'Actuation', fam:'Valve actuation', href:'#valves'}));
P.fittings.forEach(f => reg(f.sym, {name:f.name, desc:f.purpose + ' ' + f.construction, kind:'Fitting', fam:(P.fittingGroups.find(g => g[0] === f.grp) || [])[1] + ' fittings', href:'#piping', anchor:'pf-' + f.id}));
P.specialties.forEach(s => reg(s[2], {name:s[1], desc:s[3] + ' Used for: ' + s[4], kind:s[5] === 'instrument' ? 'Inline instrument' : 'Piping specialty', fam:'Pipe specialties', href:'#piping', anchor:'ps-' + s[0]}));
P.blinds.forEach(b => reg(b[2], {name:b[1], desc:b[3], kind:'Blind / isolation', fam:'Blinds and isolation', href:'#piping', anchor:'pb-' + b[0]}));
P.flanges.forEach(f => reg(f[2], {name:f[1], desc:f[3], kind:'Flange', fam:'Flange types', href:'#piping', anchor:'pfl-' + f[0]}));
P.facings.forEach(f => reg(f[2], {name:f[1], desc:f[3], kind:'Flange facing', fam:'Flange facings', href:'#piping'}));
P.joints.forEach(j => reg(j[2], {name:j[1], desc:j[3], kind:'Joint', fam:'Joints and connections', href:'#piping'}));
(D.studioCatalog || []).forEach(c => { if (!c.key.startsWith('inst:')) reg(c.key, {name:c.name, desc:c.desc || '', kind:c.role, fam:c.cat, href:'#studio'}); });
const DIOFILE = {fittings:'Fittings (draw.io)', piping:'Piping (draw.io)', flow_sensors:'Flow sensors (draw.io)', instruments:'Instruments (draw.io)', valves:'Valves (draw.io)'};
Object.entries(DRAWIO_STENCILS || {}).forEach(([k, s]) => reg(k, {name:s.name, desc:'', kind:'Symbol', fam:DIOFILE[s.cat] || s.cat}));
L.info = key => REG[key] || {name:(SYM[key] || SYMGEN(key) || {}).label || key, desc:'', kind:'Symbol', fam:'Other'};
L.src = key => key.startsWith('dio_') ? 'draw.io P&ID stencil (JGraph Ltd, Apache-2.0)' : key.startsWith('eq_') ? 'Equinor engineering symbols (MIT)' : 'Drawn for OpenPID';
L.symModal = key => { const i = L.info(key); ui.modal(`<div class="symmodal"><div class="symbig">${symSVG(key, 220, 150)}</div><div><p class="eyebrow">${esc(i.kind)} · ${esc(i.fam || '')}</p><h3>${esc(i.name)}</h3>${i.desc ? `<p>${esc(i.desc)}</p>` : ''}<p class="small">Symbol source: ${esc(L.src(key))}. Symbols vary between projects: the project legend is the authority.</p>${i.href ? `<p><a class="btn" href="${i.href}" data-mx="1" ${i.anchor ? `data-anchor="${i.anchor}"` : ''}>Open the reference entry</a></p>` : ''}<button type="button" class="ask" data-ask="Explain the P&ID symbol ${esc(i.name)}: what it is, where it is used and how to tell it from similar symbols." data-mx="1">Ask the assistant about it</button></div></div>`); };
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('div[role=button][data-sym]')) { e.preventDefault(); L.symModal(e.target.dataset.sym); } });
document.addEventListener('click', e => { const t = e.target.closest('[data-sym]'); if (t) { e.preventDefault(); L.symModal(t.dataset.sym); } const an = e.target.closest('[data-anchor]'); if (an) setTimeout(() => { const el = document.getElementById(an.dataset.anchor); if (el) { el.scrollIntoView({block:'center'}); el.classList.add('flash'); } }, 350); });

/* ---------- generic searchable catalogue ---------- */
L.catalog = ({id, title, intro, items, groups, groupOf}) => `<section class="lesson libext" id="${id}"><h2>${title}</h2>${intro || ''}
 <div class="libbar"><label class="sr" for="${id}-q">Search</label><input id="${id}-q" class="search" placeholder="Search by name, use or abbreviation…" autocomplete="off">
 <label class="sr" for="${id}-g">Group</label><select id="${id}-g" class="libsel"><option value="">All groups (${items.length})</option>${groups.map(g => [g, items.filter(x => groupOf(x) === g[0]).length]).filter(x => x[1]).map(([g, k]) => `<option value="${esc(g[0])}">${esc(g[1])} (${k})</option>`).join('')}</select></div>
 <p class="small libcount" aria-live="polite"></p><div class="libgrid catgrid" data-catalog="${id}"></div></section>`;
L.bindCatalog = (root, {id, items, groupOf, search, card}) => {
  const q = A.$(`#${id}-q`, root), g = A.$(`#${id}-g`, root), grid = A.$(`[data-catalog="${id}"]`, root);
  const draw = () => { const t = q.value.trim().toLowerCase(), gv = g.value; const list = items.filter(x => (!gv || groupOf(x) === gv) && (!t || search(x).toLowerCase().includes(t)));
    A.$('.libcount', A.$('#' + id, root)).textContent = `${list.length} of ${items.length} entries`;
    grid.innerHTML = list.length ? list.slice(0, 400).map(card).join('') : '<p>Nothing matches. Try another word or clear the group.</p>'; };
  q.addEventListener('input', draw); g.addEventListener('change', draw); draw();
};

/* ---------- equipment: complete catalogue appended to the existing page ---------- */
const EQF = Object.entries(D.eqFamilies).map(([k, v]) => [k, v.label]);
const eqCard = e => `<a class="libcard" href="#eqtype-${e.id}"><span class="symtile">${symSVG(e.key, 100, 72)}</span><span class="lc"><b>${esc(e.name)}</b><span class="mono small">${esc(D.eqFamilies[e.fam].label)} · ${esc(D.eqFamilies[e.fam].prefix)}</span><span>${esc(e.desc.length > 120 ? e.desc.slice(0, 117) + '…' : e.desc)}</span></span></a>`;
const eqCfg = {id:'eqcat', items:D.eqCatalog, groups:EQF, groupOf:e => e.fam, search:e => [e.name, e.desc, D.eqFamilies[e.fam].label, D.eqFamilies[e.fam].prefix].join(' '), card:eqCard};
const eq0 = V.equipment, eqi0 = V.equipmentInit;
V.equipment = () => eq0().replace('Searchable reference of 14 equipment types', `Searchable reference: 14 detailed lessons and ${D.eqCatalog.length} equipment types`).replace('<p class="lead">Fourteen equipment types in one consistent layout. Open any card for the full explanation.</p>', `<p class="lead">Fourteen core equipment types with full lessons, followed by the complete catalogue of ${D.eqCatalog.length} equipment types in ${EQF.length} families, each with its symbol, typical tag prefix and how it appears on a P&ID.</p><p><a class="btn ghost" href="#eqcat" data-jump="eqcat">Jump to the complete catalogue</a></p>`).replace('<div class="libgrid"></div>', '<h2 class="libh">Core equipment (detailed lessons)</h2><div class="libgrid"></div>' + L.catalog(Object.assign({title:`Complete equipment catalogue: ${D.eqCatalog.length} types`, intro:`<p>Every equipment symbol in the library, from pumps and compressors to centrifuges, crushers, driers and flares. Tag prefixes are common practice only: <b>the project legend and equipment list decide</b>. Symbols come from the draw.io P&amp;ID stencil set (Apache-2.0), Equinor (MIT) and original OpenPID drawings.</p>`}, eqCfg)));
V.equipmentInit = root => { eqi0(root); L.bindCatalog(root, eqCfg); root.addEventListener('click', e => { const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); A.$('#' + j.dataset.jump, root).scrollIntoView({block:'start'}); } }); };
const core = id => D.equipment.find(e => e.id === id);
L.eqItem = e => { const f = D.eqFamilies[e.fam], same = D.eqCatalog.filter(x => x.fam === e.fam && x !== e), c = e.core && core(e.core), i = D.eqCatalog.indexOf(e), p = D.eqCatalog[i - 1], n = D.eqCatalog[i + 1];
  return ui.sheet({title:e.name, desc:'Equipment catalogue entry', number:sn('EQC-' + String(i + 1).padStart(3, '0'))}, `<nav class="crumbs" aria-label="Back to the library"><a href="#equipment">← Equipment library</a></nav>
  <div class="detail"><div class="dsym" data-sym="${esc(e.key)}" role="button" tabindex="0" title="Show symbol details">${symSVG(e.key, 240, 170)}</div><div><p class="eyebrow">${esc(f.label)}</p><h1 class="dh">${esc(e.name)}</h1><p class="lead">${esc(e.desc)}</p>
  <dl class="kv"><dt>Typical tag prefix</dt><dd class="mono">${esc(f.prefix)} <span class="small">(common practice; project-specific)</span></dd><dt>On a P&amp;ID</dt><dd>${esc(f.pid)}</dd><dt>Symbol source</dt><dd>${esc(L.src(e.key))}</dd>${c ? `<dt>Full lesson</dt><dd><a href="#equipment-${c.id}">${esc(c.name)}: function, principle, instruments, valves and common mistakes</a></dd>` : ''}</dl>
  <button type="button" class="ask" data-ask="Explain the ${esc(e.name)} as it appears on a P&ID: what it does, how it is tagged and what instruments and valves usually surround it.">Ask the assistant about this equipment</button></div></div>
  <section class="lesson"><h2>Other ${esc(f.label.toLowerCase())}</h2><div class="minigrid">${same.slice(0, 24).map(x => `<a href="#eqtype-${x.id}" class="mini">${symSVG(x.key, 64, 46)}<span>${esc(x.name)}</span></a>`).join('')}</div></section>
  <nav class="pn" aria-label="Previous and next">${p ? `<a class="btn ghost" href="#eqtype-${p.id}">← ${esc(p.name)}</a>` : '<span></span>'}${n ? `<a class="btn ghost" href="#eqtype-${n.id}">${esc(n.name)} →</a>` : ''}</nav>`); };

/* ---------- valves: complete catalogue, multi-compare, actuation ---------- */
const VF = D.valveCatFamilies;
const vCard = v => `<a class="libcard" href="#vtype-${v.id}"><span class="symtile">${symSVG(v.sym, 84, 64)}</span><span class="lc"><b>${esc(v.name)}</b><span class="small">${esc(VF.find(f => f[0] === v.fam)[1])} · ${esc(v.sub)}</span><span>${esc((v.app || '').length > 110 ? v.app.slice(0, 107) + '…' : v.app || '')}</span></span></a>`;
const vCfg = {id:'vcat', items:D.valveCatalog, groups:VF, groupOf:v => v.fam, search:v => [v.name, v.sub, v.construction, v.app, v.tag, v.pid, v.dist].join(' '), card:vCard};
const famText = `<div class="famgrid"><div class="note"><b>Isolation versus non-return.</b> An isolation valve is operated deliberately to stop flow in either direction. A non-return (check) valve acts on its own to limit reverse flow; it is not an isolation valve and is never relied on for positive isolation.</div><div class="note"><b>Not every valve throttles.</b> Gate and standard ball valves are on/off devices. Globe valves and purpose-designed control valves throttle; even among control valves, the trim, characteristic and rangeability decide which suits a given duty.</div><div class="note"><b>Protection is not control.</b> Relief valves and rupture discs are self-acting overpressure protection, sized for relief cases. A control valve keeps a variable at set point. The two are never interchangeable.</div><div class="note"><b>One symbol, many designs.</b> Many legends draw every check valve, or every gate valve variant, with one symbol and name the design in the valve specification. This catalogue lists the designs; your project legend tells you how it draws them.</div></div>`;
const cmpSel = n => `<label>Valve ${n}<select class="vcmp" data-n="${n}"><option value="">—</option>${VF.map(f => `<optgroup label="${esc(f[1])}">${D.valveCatalog.filter(v => v.fam === f[0]).map(v => `<option value="${v.id}">${esc(v.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
const decor = svg => svg.replace(/ role="img"/, ' aria-hidden="true" focusable="false"').replace(/ aria-label="[^"]*"/, ''); // a drawing inside a named button
const actHTML = `<section class="lesson libext" id="vact"><h2>Valve actuation and fail positions</h2><p>${esc(D.bodyVsActuator)}</p><div class="scroll"><table class="tbl stack"><thead><tr><th>Symbol</th><th>Actuation</th><th>How it works</th><th>What to know</th></tr></thead><tbody>${D.actuators.map(a => `<tr><td><button type="button" class="symbtn" data-sym="${a[2]}">${decor(symSVG(a[2], 54, 54))}<span class="sr">Symbol details: ${esc(a[1])}</span></button></td><td><b>${esc(a[1])}</b></td><td>${esc(a[3])}</td><td>${esc(a[4])}</td></tr>`).join('')}</tbody></table></div></section>`;
const vv0 = V.valves, vvi0 = V.valvesInit;
V.valves = () => vv0().replace(`<p class="lead">${D.valves.length} valve types. `, `<p class="lead">${D.valveCatalog.length} valve designs across isolation, non-return, control, pressure protection and special purpose, with ${D.valves.length} detailed lessons. `).replace('<div class="libgrid"></div>', `<h2 class="libh">Core valves (detailed lessons)</h2><div class="libgrid"></div>`).replace('</section>', `</section>${famText}` + L.catalog(Object.assign({title:`Complete valve catalogue: ${D.valveCatalog.length} designs`, intro:`<p>Each entry gives construction, operating principle, flow-control capability, application, location, end connections, actuation, material and pressure-rating considerations, advantages, limitations, maintenance, P&amp;ID recognition, how to tell it apart, tag, selection considerations and the common beginner mistake. This catalogue is not every valve design in existence: new designs belong under the family they act like.</p>`}, vCfg)) + `<section class="lesson libext" id="vcmp"><h2>Compare up to four valves</h2><p class="small">Qualitative comparison only. Numerical performance (shut-off class, flow coefficient, pressure drop) depends on the manufacturer's design and comes from the data sheet.</p><div class="cmpsel">${[1, 2, 3, 4].map(cmpSel).join('')}</div><div class="vcmpout"></div></section>` + actHTML);
V.valvesInit = root => { vvi0(root); L.bindCatalog(root, vCfg);
  const sels = A.$$('.vcmp', root); sels[0].value = 'gate'; sels[1].value = 'globe'; sels[2].value = 'check-swing'; sels[3].value = 'psv';
  const draw = () => { const vs = sels.map(s => D.valveCatalog.find(v => v.id === s.value)).filter(Boolean); if (vs.length < 2) { A.$('.vcmpout', root).innerHTML = '<p>Choose at least two valves.</p>'; return; }
    A.$('.vcmpout', root).innerHTML = `<div class="scroll"><table class="tbl cmp"><thead><tr><th><span class="sr">Attribute</span></th>${vs.map(v => `<th><a href="#vtype-${v.id}">${esc(v.name)}</a></th>`).join('')}</tr></thead><tbody><tr><th scope="row">Symbol</th>${vs.map(v => `<td>${symSVG(v.sym, 70, 52)}</td>`).join('')}</tr>${D.valveCmpRows.map((r, i) => `<tr><th scope="row">${r}</th>${vs.map(v => `<td>${esc(v.cmp[i])}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">Capability in words</th>${vs.map(v => `<td>${esc(v.flow)}</td>`).join('')}</tr></tbody></table></div>`; };
  sels.forEach(s => s.addEventListener('change', draw)); draw(); };
L.vItem = v => { const i = D.valveCatalog.indexOf(v), p = D.valveCatalog[i - 1], n = D.valveCatalog[i + 1], same = D.valveCatalog.filter(x => x.sub === v.sub && x !== v), legacy = v.legacy && D.valves.find(x => x.id === v.legacy);
  return ui.sheet({title:v.name, desc:'Valve catalogue entry', number:sn('VVC-' + String(i + 1).padStart(3, '0'))}, `<nav class="crumbs" aria-label="Back to the library"><a href="#valves">← Valve library</a></nav>
  <div class="detail"><div class="dsym dsymw"><div class="dsymb" data-sym="${esc(v.sym)}" role="button" tabindex="0" title="Show symbol details">${symSVG(v.sym, 200, 160)}</div>${v.alt && v.alt !== v.sym ? `<div class="altsym" data-sym="${v.alt}" role="button" tabindex="0" title="Alternative (draw.io) symbol">${symSVG(v.alt, 80, 60)}<span class="small">draw.io symbol</span></div>` : ''}</div><div><p class="eyebrow">${esc(VF.find(f => f[0] === v.fam)[1])} · ${esc(v.sub)}</p><h1 class="dh">${esc(v.name)}</h1><p class="lead">${esc(v.flow)}</p>${legacy ? `<p><a href="#valve-${legacy.id}">Detailed lesson: ${esc(legacy.name)}</a></p>` : ''}
  <button type="button" class="ask" data-ask="Explain the ${esc(v.name)}: how it works, when it is used, and how to recognise it on a P&ID compared with similar valves.">Ask the assistant about this valve</button></div></div>
  <section class="lesson"><dl class="kv wide">${D.valveFields.map(([k, l]) => v[k] ? `<dt>${l}</dt><dd>${esc(v[k])}</dd>` : '').join('')}</dl></section>
  ${same.length ? `<section class="lesson"><h2>Related designs: ${esc(v.sub.toLowerCase())}</h2><div class="minigrid">${same.map(x => `<a href="#vtype-${x.id}" class="mini">${symSVG(x.sym, 56, 44)}<span>${esc(x.name)}</span></a>`).join('')}</div></section>` : ''}
  <nav class="pn" aria-label="Previous and next">${p ? `<a class="btn ghost" href="#vtype-${p.id}">← ${esc(p.name)}</a>` : '<span></span>'}${n ? `<a class="btn ghost" href="#vtype-${n.id}">${esc(n.name)} →</a>` : ''}</nav>`); };

/* ---------- piping and ASME reference page ---------- */
const sec = (id, title, body) => `<section class="lesson" id="${id}"><h2>${title}</h2>${body}</section>`;
const tbl = (head, rows, cls = 'stack') => `<div class="scroll"><table class="tbl ${cls}"><thead><tr>${head.map(h => `<th>${h || '<span class="sr">Item</span>'}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const symCell = key => { const svg = symSVG(key, 64, 46), nm = (svg.match(/aria-label="([^"]*)"/) || [])[1]; return `<button type="button" class="symbtn" data-sym="${esc(key)}">${decor(svg)}<span class="sr">Symbol details${nm ? ': ' + nm : ''}</span></button>`; };
const SECS = L.pipingSections = [['pcodes', 'Codes and standards'], ['psize', 'Size and schedule'], ['pclass', 'Pressure class'], ['pvs', 'Class vs schedule'], ['pmat', 'Materials'], ['ppms', 'Material classes'], ['pfit', 'Fittings'], ['pflg', 'Flanges and facings'], ['pjoint', 'Joints, gaskets, bolting'], ['pspec', 'Specialties'], ['pblind', 'Blinds and isolation'], ['pins', 'Insulation and tracing'], ['pprot', 'Protection and supports'], ['psvc', 'Piping services'], ['pcfg', 'Piping configurations'], ['pfaq', 'FAQ'], ['pline', 'Line styles']];
function crossSVG(od, wall) { const R = 70, r = R * (od / 2 - wall) / (od / 2); return `<svg viewBox="0 0 180 160" width="180" height="160" class="xsec" role="img" aria-label="Pipe cross-section"><circle cx="80" cy="80" r="${R}" class="xs-wall"/><circle cx="80" cy="80" r="${r.toFixed(2)}" class="xs-bore"/><path d="M10 80 H150" class="xs-dim"/><path d="M${80 - r} 92 H${80 + r}" class="xs-dim2"/><text x="152" y="84" class="xs-t">OD</text><text x="80" y="106" text-anchor="middle" class="xs-t">ID</text></svg>`; }
L.pipingPage = () => ui.sheet({title:'Piping and ASME reference', desc:'Codes, sizes, schedules, classes, materials, fittings, flanges, specialties, blinds, insulation and services', number:sn('PIP-001')}, `<header class="phead"><h1>Piping and ASME reference</h1><p class="lead">Pipe size, schedule, wall thickness, material, pressure class and piping class are six different things. This reference keeps them apart and covers the fittings, flanges, joints, specialties, blinds, insulation and services you meet on real P&amp;IDs.</p></header>
 <nav class="toc" aria-label="Sections">${SECS.map(s => `<a href="#${s[0]}" data-jump="${s[0]}">${s[1]}</a>`).join('')}</nav>
 <div class="note warn"><b>Teaching reference, not a specification.</b> Values and examples here are for learning. Design uses the project's approved piping material specification, line list, data sheets and the purchased standards.</div>
 ${sec('pcodes', 'Codes and standards', `<p>Editions as listed by publishers and authorised resellers in November 2026; "check current edition" where not verified. Scopes are paraphrased; no standard text is reproduced.</p>${tbl(['Standard', 'Edition', 'Title', 'Scope', 'Where it matters'], P.codes.map(c => `<tr><td class="mono"><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${esc(c[2])}</td><td>${esc(c[3])}</td><td>${esc(c[4])}</td></tr>`))}`)}
 ${sec('psize', 'Nominal size, schedule and wall thickness', `<div class="cols2"><div><h3>NPS, DN, OD, ID and wall</h3><ul><li><b>NPS</b> (nominal pipe size) is a size name in inches; <b>DN</b> is the metric size name in millimetres. Neither is a measured diameter.</li><li><b>OD</b> (outside diameter) is fixed for each NPS so that fittings fit; for NPS 12 and smaller it differs from the nominal size (NPS 4 has OD 4.500 in).</li><li><b>Wall thickness</b> comes from the schedule; <b>ID = OD − 2 × wall</b>, so a heavier schedule means a smaller bore.</li><li><b>Nominal bore</b> is an older name for the size; the actual bore changes with schedule.</li></ul></div>
 <div class="xswidget"><h3>Pipe cross-section</h3><div class="xsrow"><label>NPS <select id="xs-nps">${P.dims.sizes.map(s => `<option value="${s[0]}">${s[0]} (DN ${s[1]})</option>`).join('')}</select></label><label>Schedule <select id="xs-sch"></select></label></div><div class="xsout"></div><div class="xsall"></div></div></div>
 <h3>Example dimensions (inches, with millimetres)</h3>${tbl(['NPS (DN)', 'OD', ...['5', '10', '40', '80', '120', '160', 'XXS'].map(s => 'Sch ' + s)], P.dims.sizes.map(s => `<tr><td><b>${s[0]}</b> (${s[1]})</td><td>${s[2].toFixed(3)} (${(s[2] * 25.4).toFixed(1)})</td>${['5', '10', '40', '80', '120', '160', 'XXS'].map(k => `<td>${s[3][k] ? `${s[3][k].toFixed(3)} <span class="small">(${(s[3][k] * 25.4).toFixed(2)})</span>` : '—'}</td>`).join('')}</tr>`), 'nums')}
 <p class="small">${esc(P.dims.source)} ${P.dims.flags.map(esc).join(' ')}</p>
 <h3>Schedule designations</h3>${tbl(['Schedule', 'Meaning'], P.schedules.map(s => `<tr><td class="mono"><b>${esc(s[0])}</b></td><td>${esc(s[1])}</td></tr>`))}<ul>${P.dims.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
 <div class="note"><b>What a schedule is — and is not.</b><ul>${P.scheduleTruths.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`)}
 ${sec('pclass', 'ASME pressure class', `<div class="cols2"><div>${tbl(['Class', 'Typical use'], P.classes.map(c => `<tr><td class="mono"><b>Class ${c[0]}</b></td><td>${esc(c[1])}</td></tr>`))}</div><div class="note"><ul>${P.classTruths.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></div>
 <figure class="ptcurve"><svg viewBox="0 0 420 200" role="img" aria-label="Shape of a pressure-temperature rating curve: allowable pressure falls as temperature rises"><path d="M50 20 V170 H400" class="ax"/><path d="M52 40 C150 44 220 60 280 95 S370 150 395 160" class="cv"/><path d="M52 70 C150 74 220 90 280 118 S370 158 395 165" class="cv2"/><text x="60" y="16" class="t">Allowable pressure</text><text x="330" y="188" class="t">Temperature →</text><text x="300" y="78" class="t">Material group 1</text><text x="300" y="132" class="t">Material group 2</text></svg><figcaption class="small">Shape only, no values: for the same class, allowable pressure depends on the material group and falls as temperature rises. Values come from the rating tables in ASME B16.5 / B16.34 for the specific material.</figcaption></figure>
 ${tbl(['Term', 'Meaning'], P.pressureTerms.map(t => `<tr><td><b>${esc(t[0])}</b></td><td>${esc(t[1])}</td></tr>`))}`)}
 ${sec('pvs', 'Piping class vs pipe schedule vs pressure class', `<div class="vs3">${P.compare.map((c, i) => `<div class="vsc"><div class="vsic">${[`<svg viewBox="0 0 80 80"><rect x="18" y="8" width="44" height="60" class="d"/><path d="M26 22 H54 M26 32 H54 M26 42 H54 M26 52 H46" class="l"/></svg>`, `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="32" class="d"/><circle cx="40" cy="40" r="22" class="b"/></svg>`, `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="32" class="d"/><circle cx="40" cy="40" r="12" class="b"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${40 + 23 * Math.cos(a * Math.PI / 180)}" cy="${40 + 23 * Math.sin(a * Math.PI / 180)}" r="3" class="h"/>`).join('')}</svg>`][i]}</div><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p><p class="mono small">${esc(c[2])}</p></div>`).join('')}</div>
 <p><b>Example:</b> a line number ending in <span class="mono">CS300</span> names a <i>piping class</i> (project-defined). That class might call for <i>Schedule 80</i> pipe in small sizes and <i>STD</i> in larger sizes, and <i>Class 300</i> flanges and valves. None of these three numbers is the operating pressure.</p>`)}
 ${sec('pmat', 'Pipe materials', `<p>${esc(P.materialNote)}</p>${tbl(['Material', 'Common specifications', 'Properties', 'Corrosion', 'Temperature', 'Notes', 'Typical services', 'Limitations'], P.materials.map(m => `<tr><td><b>${esc(m[1])}</b></td>${m.slice(2).map(x => `<td>${esc(x)}</td>`).join('')}</tr>`))}<p class="small">ASTM titles and editions should be checked on astm.org; the specification families are given for orientation.</p>`)}
 ${sec('ppms', 'Piping material classes (piping specifications)', `<p>A piping material class is the project document section that fixes every component of a piping system for a defined service and pressure-temperature range. A line number carries its class code so that anyone can find the right components.</p><div class="cols2"><div><h3>What a class controls</h3><ul>${P.classContents.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div><div><h3>Illustrative class codes</h3>${tbl(['Code', 'Meaning (illustrative)'], P.illusClasses.map(c => `<tr><td class="mono"><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td></tr>`))}<p class="note warn small">${esc(P.illusNote)}</p></div></div>`)}
 ${sec('pfit', 'Fittings', `<div class="libbar"><label class="sr" for="pf-q">Search fittings</label><input id="pf-q" class="search" placeholder="Search fittings…"><label class="sr" for="pf-g">Fitting group</label><select id="pf-g" class="libsel"><option value="">All groups</option>${P.fittingGroups.map(g => `<option value="${g[0]}">${esc(g[1])}</option>`).join('')}</select></div><div class="fitlist"></div>
 <div class="cols2"><div><h3>Concentric vs eccentric reducer</h3>${tbl(['', 'Concentric', 'Eccentric'], P.fittingCompare.reducers.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`), 'cmp')}</div><div><h3>Equal vs reducing tee</h3>${tbl(['', 'Equal tee', 'Reducing tee'], P.fittingCompare.tees.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`), 'cmp')}</div></div>`)}
 ${sec('pflg', 'Flanges and facings', `${tbl(['Section', 'Flange type', 'Construction', 'Typical use', 'Advantages', 'Limitations'], P.flanges.map(f => `<tr id="pfl-${f[0]}"><td>${symCell(f[2])}</td><td><b>${esc(f[1])}</b></td><td>${esc(f[3])}</td><td>${esc(f[4])}</td><td>${esc(f[5])}</td><td>${esc(f[6])}</td></tr>`))}<h3>Facings</h3>${tbl(['Section', 'Facing', 'Description', 'Where used'], P.facings.map(f => `<tr><td>${symCell(f[2])}</td><td><b>${esc(f[1])}</b></td><td>${esc(f[3])}</td><td>${esc(f[4])}</td></tr>`))}`)}
 ${sec('pjoint', 'Joints, gaskets and bolting', `${tbl(['Symbol', 'Joint', 'Description', 'Typical use'], P.joints.map(j => `<tr><td>${symCell(j[2])}</td><td><b>${esc(j[1])}</b></td><td>${esc(j[3])}</td><td>${esc(j[4])}</td></tr>`))}<div class="cols2"><div><h3>Gaskets</h3>${tbl(['Gasket', 'Construction', 'Typical use'], P.gaskets.map(g => `<tr><td><b>${esc(g[1])}</b></td><td>${esc(g[2])}</td><td>${esc(g[3])}</td></tr>`))}</div><div><h3>Bolting</h3>${tbl(['Item', 'Notes'], P.bolting.map(b => `<tr><td><b>${esc(b[1])}</b></td><td>${esc(b[2])}</td></tr>`))}</div></div><p class="note">${esc(P.jointNote)}</p>`)}
 ${sec('pspec', 'Pipe specialties and inline items', `<p class="note">${esc(P.specialtyNote)}</p>${tbl(['Symbol', 'Item', 'Type', 'What it does', 'Typical use'], P.specialties.map(s => `<tr id="ps-${s[0]}"><td>${symCell(s[2])}</td><td><b>${esc(s[1])}</b></td><td>${s[5] === 'instrument' ? 'Inline instrument / element' : 'Piping specialty'}</td><td>${esc(s[3])}</td><td>${esc(s[4])}</td></tr>`))}`)}
 ${sec('pblind', 'Blinds, isolation and maintenance items', `<p class="note warn">${esc(P.isolationNote)}</p>${tbl(['Symbol', 'Item', 'What it is', 'On the P&amp;ID'], P.blinds.map(b => `<tr id="pb-${b[0]}"><td>${symCell(b[2])}</td><td><b>${esc(b[1])}</b></td><td>${esc(b[3])}</td><td>${esc(b[4])}</td></tr>`))}<h3>Spectacle blind, spade, spacer and blind flange compared</h3>${tbl(['Item', 'Form', 'How it is used', 'Note'], P.blindCompare.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<td><b>${esc(c)}</b></td>`).join('')}</tr>`))}`)}
 ${sec('pins', 'Insulation and heat tracing', `<div class="cols2"><div><h3>Insulation types</h3>${tbl(['Type', 'Purpose', 'How it is identified'], P.insulation.map(i => `<tr><td><b>${esc(i[1])}</b></td><td>${esc(i[2])}</td><td>${esc(i[3])}</td></tr>`))}</div><div><h3>Heat tracing</h3>${tbl(['Type', 'How it works', 'How it is identified'], P.tracing.map(i => `<tr><td><b>${esc(i[1])}</b></td><td>${esc(i[2])}</td><td>${esc(i[3])}</td></tr>`))}<h3>Why tracing is used</h3><ul>${P.tracingWhy.map(t => `<li><b>${esc(t[0])}:</b> ${esc(t[1])}</li>`).join('')}</ul></div></div>`)}
 ${sec('pprot', 'Pipe protection and supports', `${tbl(['Item', 'What it is', 'Where the detail is'], P.protection.map(p => `<tr><td><b>${esc(p[1])}</b></td><td>${esc(p[2])}</td><td>${esc(p[3])}</td></tr>`))}<h3>What the P&amp;ID shows, and what it does not</h3>${tbl(['', 'Information'], P.whereShown.map(w => `<tr><th scope="row">${esc(w[0])}</th><td>${esc(w[1])}</td></tr>`))}`)}
 ${sec('psvc', 'Piping services', `<p class="note">${esc(P.services.why)}</p><div class="cols3"><div><h3>Process piping</h3><dl class="kv">${P.services.process.map(s => `<dt>${esc(s[1])}</dt><dd>${esc(s[2])}</dd>`).join('')}</dl></div><div><h3>Utility piping</h3><dl class="kv">${P.services.utility.map(s => `<dt>${esc(s[1])}</dt><dd>${esc(s[2])}</dd>`).join('')}</dl></div><div><h3>Special service piping</h3><dl class="kv">${P.services.special.map(s => `<dt>${esc(s[1])}</dt><dd>${esc(s[2])}</dd>`).join('')}</dl></div></div>`)}
 ${sec('pcfg', 'Piping configurations', `<div class="cfggrid">${P.config.map(c => `<figure class="cfg">${cfgSVG(c[3], c[0])}<figcaption><b>${esc(c[1])}</b><span>${esc(c[2])}</span></figcaption></figure>`).join('')}</div>`)}
 ${sec('pfaq', 'Frequently asked questions', `<div class="faqs">${D.pipingFAQ.map(f => `<details class="faq"><summary><b>${esc(f[0])}</b></summary><p style="padding:0 14px">${esc(f[1])}</p></details>`).join('')}</div>`)}
 ${sec('pline', 'Line styles and drawing conventions', `<p class="note warn">${esc(P.lineStyleNote)}</p>${tbl(['Example (one common convention)', 'Line', 'Typical representation'], P.lineStyles.map(l => `<tr><td>${lineStyleSVG(LSTY[l[0]] || {name:l[1]}, 150, 26)}</td><td><b>${esc(l[1])}</b></td><td>${esc(l[2])}</td></tr>`))}<p>To configure a project's own line styles, use the Settings tab of the <a href="#studio">drafting studio</a>.</p>`)}`);
const LSTY = {main:{name:'Main process', width:2.8}, sec:{name:'Secondary', width:1.6}, util:{name:'Utility', width:1.3}, inst:{name:'Instrument process connection', width:1}, elec:{name:'Electrical', width:1, dash:'7 4', arrow:true}, pneu:{name:'Pneumatic', width:1, slash:true, arrow:true}, data:{name:'Software or data link', width:1, circles:true, arrow:true}, hyd:{name:'Hydraulic', width:1, ticks:true, arrow:true}, cap:{name:'Capillary', width:1, cross:true}, ug:{name:'Underground', width:1.8, dash:'12 5', text:'UG'}, ins:{name:'Insulated', width:2, envelope:'3 3'}, jack:{name:'Jacketed', width:1.2, double:true}, trace:{name:'Traced', width:2, trace:'6 3'}, fut:{name:'Future', width:1.6, dash:'10 6', text:'FUTURE'}, exist:{name:'Existing', width:1.2, text:'EXISTING'}, demo:{name:'Demolition', width:1.6, hatch:true, text:'REMOVE'}, vendor:{name:'Vendor package', width:1.6, dash:'14 3 2 3'}, inter:{name:'Interconnecting', width:2}, offpage:{name:'Off-page', width:2}, bl:{name:'Battery limit', width:1.2, dash:'14 4 3 4'}};
/* Piping configuration sketches, built from connection points (drawkit.js): valves sit on their pipe in its direction,
   the pipe stops at each valve body, branches end in a flow arrow, pumps' nozzles are connected. */
function cfgDrawing(k, id) {
  const K = A.drawkit.sheet(`${id} configuration`, { pipe: 'cl', elec: 'cl sig', head: 'dot', arrow: [6, 2.6], dash: [4, 3] }), T = (x, y, t) => K.put(`<text x="${x}" y="${y}" class="ct">${t}</text>`);
  const valve = (vid, x, y, rot = 0, key = 'v_gate_none', size = 20) => K.sym(vid, key, 0, 0, size, size, rot, { pin: [24, 36, x, y] });
  const end = (x, y, d) => K.put(`<path d="${{ d: `M${x - 4} ${y - 7} L${x} ${y} L${x + 4} ${y - 7} z`, u: `M${x - 4} ${y + 7} L${x} ${y} L${x + 4} ${y + 7} z`, r: `M${x - 7} ${y - 4} L${x} ${y} L${x - 7} ${y + 4} z` }[d]}" class="dot"/>`);
  const pump = (pid, x, y) => K.shape(pid, 'equipment', { W: [x - 9, y], N: [x, y - 9] }, `<circle cx="${x}" cy="${y}" r="9" class="cl"/><path d="M${x - 5} ${y - 4} L${x + 5} ${y} L${x - 5} ${y + 4}" class="cl" style="stroke-width:1"/>`, { need: [] });
  const HL = {common:['COMMON HEADER (SHARED)', 0], dist:['SUPPLY HEADER → USERS', -1], 'return':['RETURN HEADER ← USERS', 1], venth:['VENT HDR → SAFE LOCATION', 1], drainh:['DRAIN HDR (SLOPED) → DRAIN', 1], flareh:['FLARE HDR → KO DRUM', 1]};
  if (k === 'header') {
    const h = HL[id], dir = h ? h[1] : 0, H = K.line('pipe', K.open(10, 30, 'header'), K.open(190, 30, 'header'), { cls: 'cl thick hl' });
    for (const x of [40, 80, 120, 160]) { const v = valve('V' + x, x, 60, 90); K.line('pipe', K.on(H, x, 30), v.p('W')); K.line('pipe', v.p('E'), K.open(x, 84, dir > 0 ? 'from a user' : 'to a user')); if (dir) end(x, dir > 0 ? 78 : 86, dir > 0 ? 'u' : 'd'); }
    if (id === 'drainh') K.put('<path d="M150 22 l30 6" class="cl"/>');
    T(12, 22, h ? h[0] : 'HEADER');
  }
  if (k === 'branch') {
    const H = K.line('pipe', K.open(10, 40, 'main run'), K.open(190, 40, 'main run'), { cls: `cl thick${id === 'mainrun' ? ' hl' : ''}` });
    K.line('pipe', K.on(H, 100, 40), K.open(100, 90, 'branch'), { cls: `cl${id === 'branch' ? ' hl' : ''}` }); end(100, 92, 'd');
    K.put(`<circle cx="100" cy="40" r="${id === 'branchconn' ? 7 : 2.5}" class="${id === 'branchconn' ? 'cl hl' : 'dot'}"/>`); T(12, 32, 'MAIN RUN'); T(106, 80, 'BRANCH'); if (id === 'branchconn') T(112, 32, 'TEE / OLET');
  }
  if (k === 'manifold') {
    const H = K.line('pipe', K.open(20, 30, 'manifold'), K.open(180, 30, 'manifold'), { cls: 'cl thick hl' });
    for (const x of [40, 65, 90, 115, 140, 165]) { const v = valve('V' + x, x, 52, 90, 'v_gate_none', 18); K.line('pipe', K.on(H, x, 30), v.p('W')); K.line('pipe', v.p('E'), K.open(x, 76, 'connection')); end(x, 78, 'd'); }
    T(20, 22, 'MANIFOLD');
  }
  if (k === 'tiein') { K.line('pipe', K.open(10, 50, 'existing'), K.open(190, 50, 'new')); K.put('<path d="M100 10 V95" class="cl bl"/><path d="M92 50 l8 -12 l8 12 z" class="cl hl" style="fill:var(--paper,#fff)"/>'); T(110, 66, 'TP-01'); T(12, 42, 'EXISTING'); T(140, 42, 'NEW'); }
  if (k === 'nozzle') {
    const ves = K.shape('V-1', 'equipment', { N1: [120, 50] }, '<rect x="120" y="15" width="60" height="75" rx="18" class="cl"/>', { need: ['N1'] });
    const fl = K.shape('FLANGE', 'fitting', { W: [104, 50], E: [110, 50] }, `<path d="M104 42 V58 M110 42 V58" class="cl${id === 'equipconn' ? ' hl' : ''}"/>`, { need: ['W', 'E'] });
    K.line('pipe', K.open(20, 50, 'from the line'), fl.p('W')); K.line('pipe', fl.p('E'), ves.p('N1'), { cls: `cl${id === 'nozzle' ? ' hl' : ''}` });
    T(124, 44, 'N1'); T(20, 42, id === 'equipconn' ? 'FLANGED JOINT' : 'NOZZLE N1');
  }
  if (k === 'bypass') {
    /* main run through the control valve station, bypass below with a normally closed globe valve */
    const b1 = valve('B1', 65, 40), b2 = valve('B2', 135, 40), cv = valve('CV', 100, 40, 0, 'v_globe_diaph', 18), gl = valve('BYP', 100, 82, 0, 'v_globe_none');
    const ic = K.inst('IC', 150, 12, 8, 'dcs', { svg: '<rect x="142" y="4" width="16" height="16" class="cl" style="fill:var(--paper,#fff)"/><circle cx="150" cy="12" r="8" class="cl"/><path d="M142 12 H158" class="cl" style="stroke-width:1"/>' });
    const up = K.line('pipe', K.open(10, 40, 'upstream'), b1.p('W')); K.line('pipe', b1.p('E'), cv.p('W')); K.line('pipe', cv.p('E'), b2.p('W')); const dn = K.line('pipe', b2.p('E'), K.open(190, 40, 'downstream'));
    K.line('pipe', K.on(up, 35, 40), gl.p('W'), { steps: 'V82', cls: 'cl hl' }); K.line('pipe', gl.p('E'), K.on(dn, 165, 40), { steps: 'H165', cls: 'cl hl' });
    K.line('elec', ic.p('W'), cv.p('A'), { steps: 'H100' });
    T(70, 98, 'BYPASS (NC)');
  }
  if (k === 'crossover') {
    const A_ = K.line('pipe', K.open(10, 30, 'train A'), K.open(190, 30, 'train A')), B_ = K.line('pipe', K.open(10, 80, 'train B'), K.open(190, 80, 'train B')), v = valve('X', 100, 55, 90);
    K.line('pipe', K.on(A_, 100, 30), v.p('W'), { cls: 'cl hl' }); K.line('pipe', v.p('E'), K.on(B_, 100, 80), { cls: 'cl hl' });
    T(110, 58, 'CROSSOVER'); T(12, 24, 'TRAIN A'); T(12, 94, 'TRAIN B');
  }
  if (k === 'suction') {
    const H = K.line('pipe', K.open(10, 30, 'from the source'), K.open(190, 30, 'header continues'), { cls: 'cl thick hl' });
    for (const x of [60, 140]) { const p = pump('P' + x, x + 19, 70); K.line('pipe', K.on(H, x, 30), p.p('W'), { steps: 'V70' }); K.line('pipe', p.p('N'), K.open(x + 40, 52, 'to discharge'), { steps: 'V52' }); end(x + 44, 52, 'r'); }
    T(12, 22, 'SUCTION HEADER');
  }
  if (k === 'discharge') {
    const H = K.line('pipe', K.open(10, 25, 'header'), K.open(190, 25, 'to the destination'), { cls: 'cl thick hl' });
    for (const x of [50, 130]) { const p = pump('P' + x, x, 80); K.line('pipe', p.p('N'), K.on(H, x, 25)); K.line('pipe', K.open(x - 30, 80, 'suction'), p.p('W')); end(x - 13, 80, 'r'); }
    end(188, 25, 'r'); T(12, 18, 'DISCHARGE HEADER');
  }
  return { svg: `<svg viewBox="0 0 200 100" class="cfgsvg" role="img" aria-label="${esc(id)} arrangement">${K.svg()}</svg>`, net: K.net };
}
L.cfgDrawing = cfgDrawing;
const cfgSVG = (k, id) => cfgDrawing(k, id).svg;
L.pipingInit = root => {
  const nps = A.$('#xs-nps', root), sch = A.$('#xs-sch', root);
  const fill = () => { const s = P.dims.sizes.find(x => x[0] === nps.value); sch.innerHTML = Object.keys(s[3]).map(k => `<option value="${k}" ${k === '40' ? 'selected' : ''}>${k === 'XXS' ? 'XXS' : 'Sch ' + k}</option>`).join(''); };
  const draw = () => { const s = P.dims.sizes.find(x => x[0] === nps.value), w = s[3][sch.value], od = s[2], id = od - 2 * w;
    A.$('.xsout', root).innerHTML = `${crossSVG(od, w)}<dl class="kv"><dt>NPS / DN</dt><dd>${s[0]} / DN ${s[1]}</dd><dt>Outside diameter</dt><dd>${od.toFixed(3)} in (${(od * 25.4).toFixed(1)} mm)</dd><dt>Wall</dt><dd>${w.toFixed(3)} in (${(w * 25.4).toFixed(2)} mm)</dd><dt>Inside diameter</dt><dd>${id.toFixed(3)} in (${(id * 25.4).toFixed(1)} mm) — calculated as OD − 2 × wall</dd></dl>`;
    A.$('.xsall', root).innerHTML = `<p class="small">All example schedules for NPS ${s[0]}: same OD, thicker wall, smaller bore.</p><div class="xsrowall">${Object.entries(s[3]).map(([k, ww]) => `<figure>${crossSVG(od, ww).replace('width="180" height="160"', 'width="84" height="76"')}<figcaption class="small mono">${k === 'XXS' ? 'XXS' : 'Sch ' + k}<br>ID ${(od - 2 * ww).toFixed(3)}"</figcaption></figure>`).join('')}</div>`; };
  nps.addEventListener('change', () => { fill(); draw(); }); sch.addEventListener('change', draw); nps.value = '4'; fill(); draw();
  const fq = A.$('#pf-q', root), fg = A.$('#pf-g', root), fl = A.$('.fitlist', root);
  const fdraw = () => { const t = fq.value.trim().toLowerCase(), g = fg.value; const list = P.fittings.filter(f => (!g || f.grp === g) && (!t || [f.name, f.purpose, f.app, f.construction].join(' ').toLowerCase().includes(t)));
    fl.innerHTML = P.fittingGroups.filter(gg => list.some(f => f.grp === gg[0])).map(gg => `<h3>${esc(gg[1])} fittings</h3><div class="fitgrid">${list.filter(f => f.grp === gg[0]).map(f => `<details class="fitcard" id="pf-${f.id}"><summary><span class="symtile">${symSVG(f.sym, 70, 52)}</span><span><b>${esc(f.name)}</b><span class="small">${esc(f.purpose)}</span></span></summary><dl class="kv">${[['Construction', f.construction], ['Typical application', f.app], ['Connection method', f.conn], ['How to identify it', f.identify], ['Difference from similar fittings', f.differ], ['Shown on a P&ID?', f.onPid], ['Common beginner mistake', f.mistake]].map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl></details>`).join('')}</div>`).join('') || '<p>No fittings match.</p>'; };
  fq.addEventListener('input', fdraw); fg.addEventListener('change', fdraw); fdraw();
  root.addEventListener('click', e => { const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); const el = A.$('#' + j.dataset.jump, root); el && el.scrollIntoView({block:'start'}); } });
};

/* ---------- abbreviations page ---------- */
L.abbrPage = () => ui.sheet({title:'P&ID abbreviations', desc:`${D.abbr.length} abbreviations and what they stand for`, number:sn('ABR-001')}, `<header class="phead"><h1>P&amp;ID abbreviations</h1><p class="lead">${D.abbr.length} abbreviations used on P&amp;IDs, line lists and piping documents, grouped by topic.</p></header>
 <div class="note warn">${esc(D.abbrNote)}</div>
 <div class="libbar"><label class="sr" for="ab-q">Search abbreviations</label><input id="ab-q" class="search" placeholder="Type an abbreviation or a word: FSU, closed drain, RTJ…" autocomplete="off"><label class="sr" for="ab-c">Abbreviation topic</label><select id="ab-c" class="libsel"><option value="">All topics</option>${D.abbrCats.map(c => `<option value="${c[0]}">${esc(c[1])} (${D.abbr.filter(a => a[2] === c[0]).length})</option>`).join('')}</select></div>
 <p class="small libcount" aria-live="polite"></p><div class="abbrout"></div>`);
L.abbrInit = root => { const q = A.$('#ab-q', root), c = A.$('#ab-c', root);
  const draw = () => { const t = q.value.trim().toLowerCase(), cv = c.value; const list = D.abbr.filter(a => (!cv || a[2] === cv) && (!t || (a[0] + ' ' + a[1] + ' ' + (a[3] || '')).toLowerCase().includes(t)));
    A.$('.libcount', root).textContent = `${list.length} of ${D.abbr.length}`;
    const counts = {}; D.abbr.forEach(a => a[0].split(/\s*\/\s*/).forEach(k => counts[k] = (counts[k] || 0) + 1));
    A.$('.abbrout', root).innerHTML = D.abbrCats.filter(cc => list.some(a => a[2] === cc[0])).map(cc => `<h2 class="libh">${esc(cc[1])}</h2><div class="scroll"><table class="tbl abbr"><tbody>${list.filter(a => a[2] === cc[0]).map(a => `<tr><th scope="row" class="mono">${esc(a[0])}</th><td>${esc(a[1])}${a[3] ? ` <span class="small">${esc(a[3])}</span>` : ''}${/\(also/.test(a[1]) || a[0].split(/\s*\/\s*/).some(k => counts[k] > 1) ? ' <span class="pill">several meanings</span>' : ''}</td></tr>`).join('')}</tbody></table></div>`).join('') || '<p>No abbreviation matches.</p>'; };
  q.addEventListener('input', draw); c.addEventListener('change', draw); draw(); };

/* ---------- complete symbol legend appended to the legend page ---------- */
const LEGCATS = (() => {
  const cats = {};
  const add = (cat, key) => { (cats[cat] = cats[cat] || []).includes(key) || cats[cat].push(key); };
  D.valveCatalog.forEach(v => add('Valves: ' + v.sub, v.sym));
  D.actuators.forEach(a => add('Valve actuators and fail positions', a[2]));
  ['st_no', 'st_nc', 'st_lo', 'st_lc', 'st_cso', 'st_csc'].forEach(k => add('Valve positions', k));
  D.eqCatalog.forEach(e => add('Equipment: ' + D.eqFamilies[e.fam].label, e.key));
  P.fittings.forEach(f => add('Fittings: ' + P.fittingGroups.find(g => g[0] === f.grp)[1], f.sym));
  P.joints.forEach(j => add('Joints and connections', j[2]));
  P.flanges.forEach(f => add('Flanges (sections)', f[2])); P.facings.forEach(f => add('Flange facings (sections)', f[2]));
  P.specialties.forEach(s => add(s[5] === 'instrument' ? 'Primary elements and inline meters' : 'Pipe specialties', s[2]));
  ['pe_rota', 'pe_tw', 'pe_pitot', 'pe_us'].forEach(k => add('Primary elements and inline meters', k));
  P.blinds.forEach(b => add('Blinds, isolation, vents and drains', b[2]));
  ['l_bl', 'l_tiein', 'l_vendor', 'l_offpage', 'l_nozzle', 'l_arrow', 'j_specbreak', 'l_slope', 'l_nopocket', 'l_fob'].forEach(k => add('Boundaries, continuations and notes', k));
  Object.entries(DRAWIO_STENCILS || {}).forEach(([k, s]) => { if (['fittings', 'piping', 'flow_sensors', 'instruments', 'valves'].includes(s.cat)) add('draw.io ' + ({fittings:'fittings', piping:'piping items', flow_sensors:'flow sensors', instruments:'instrument examples', valves:'valves'})[s.cat], k); });
  return Object.entries(cats);
})();
L.legendCats = LEGCATS; // [category, symbol keys][], used by the symbol identifier
const lg0 = V.legend;
V.legend = () => lg0().replace(/<\/div>\s*<footer class="tblock"/, `<section class="lesson libext" id="allsym"><h2>Complete symbol library: ${LEGCATS.reduce((a, c) => a + c[1].length, 0)} entries</h2><p>Every symbol in OpenPID, grouped like the panels of a real legend sheet. Select a symbol for its explanation and its reference entry. Symbols follow common practice, the draw.io P&amp;ID stencils (Apache-2.0) and Equinor (MIT); <b>your project legend decides what a symbol means on your drawings</b>.</p>
 <div class="libbar"><label class="sr" for="lg-q">Search symbols</label><input id="lg-q" class="search" placeholder="Search: check, spectacle, cyclone, RTJ…" autocomplete="off"><label class="sr" for="lg-c">Symbol group</label><select id="lg-c" class="libsel"><option value="">All panels (${LEGCATS.length})</option>${LEGCATS.map(c => `<option>${esc(c[0])}</option>`).join('')}</select></div><p class="small libcount" aria-live="polite"></p><div class="legall"></div></section></div><footer class="tblock"`);
L.legendInit = root => { const q = A.$('#lg-q', root), c = A.$('#lg-c', root), out = A.$('.legall', root);
  if (!q) return;
  const draw = () => { const t = q.value.trim().toLowerCase(), cv = c.value; let n = 0;
    out.innerHTML = LEGCATS.filter(x => !cv || x[0] === cv).map(([cat, keys]) => { const ks = keys.filter(k => !t || (L.info(k).name + ' ' + cat + ' ' + L.info(k).desc).toLowerCase().includes(t)); n += ks.length; return ks.length ? `<div class="legpanel"><h3>${esc(cat)}</h3><div class="legcells">${ks.map(k => `<button type="button" class="legcell" data-sym="${esc(k)}"><span>${symSVG(k, 62, 44)}</span><span class="small">${esc(L.info(k).name)}</span></button>`).join('')}</div></div>` : ''; }).join('') || '<p>No symbol matches.</p>';
    A.$('.libcount', A.$('#allsym', root)).textContent = `${n} symbols shown`; };
  q.addEventListener('input', draw); c.addEventListener('change', draw); draw(); };

/* ---------- routes ---------- */
A.dynRoute = r => {
  if (r.startsWith('eqtype-')) { const e = D.eqCatalog.find(x => 'eqtype-' + x.id === r); if (e) return {html:L.eqItem(e), title:e.name}; }
  if (r.startsWith('vtype-')) { const v = D.valveCatalog.find(x => 'vtype-' + x.id === r); if (v) return {html:L.vItem(v), title:v.name}; }
  if (r === 'piping') return {html:L.pipingPage(), init:L.pipingInit, title:'Piping and ASME reference'};
  if (r === 'abbreviations') return {html:L.abbrPage(), init:L.abbrInit, title:'P&ID abbreviations'};
  if (r === 'legend') return {html:V.legend(), init:L.legendInit, title:'Engineering legend'};
  return null;
};
}
