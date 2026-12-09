/* Converted from the original OpenPID js/studio.js into an ES module. */
import { A } from './kernel.js';
import { symSVG } from './symbols/index.js';
/* P&ID Drafting Studio — user interface: palette, canvas interaction, properties, checks, registers, settings, projects, export. */
{
const D = A.data, esc = A.esc, S = A.studio, ui = A.ui;
const LT = S.LT, CAT = S.CAT;
const V = A.views = A.views || {};
let st = null;                                   // live studio state (one studio page at a time)

/* ---------------- page ---------------- */
V.studio = () => `<div class="studio" data-tool="select">
 <header class="st-top">
  <div class="st-title"><h1>P&amp;ID drafting studio</h1><span class="st-proj mono"></span><span class="st-save small" aria-live="polite"></span></div>
  <div class="st-bar" role="toolbar" aria-label="Drawing tools">
   <div class="seg" role="group" aria-label="Tool">
    <button type="button" data-tool="select" class="on" title="Select and move (V)">Select</button>
    <button type="button" data-tool="line" title="Draw line (L)">Line</button>
    <label class="sr" for="st-ltype">Line type</label><select id="st-ltype" title="Line type for the line tool">${D.studioLineTypes.map(l => `<option value="${l.id}">${esc(l.name)}</option>`).join('')}</select>
    <button type="button" data-tool="pan" title="Pan (H, or hold Space)">Pan</button>
   </div>
   <div class="seg" role="group" aria-label="Edit">
    <button type="button" data-act="undo" title="Undo (Ctrl+Z)">Undo</button><button type="button" data-act="redo" title="Redo (Ctrl+Y)">Redo</button>
    <button type="button" data-act="copy" title="Copy (Ctrl+C)">Copy</button><button type="button" data-act="paste" title="Paste (Ctrl+V)">Paste</button>
    <button type="button" data-act="rotate" title="Rotate 90° (R)">Rotate</button><button type="button" data-act="flip" title="Mirror (F)">Flip</button><button type="button" data-act="delete" title="Delete (Del)">Delete</button>
   </div>
   <div class="seg" role="group" aria-label="View">
    <button type="button" data-act="zoomout" aria-label="Zoom out">−</button><button type="button" data-act="zoomin" aria-label="Zoom in">+</button><button type="button" data-act="fitd">Fit drawing</button><button type="button" data-act="fit">Fit sheet</button>
    <button type="button" data-tg="grid" class="on" aria-pressed="true">Grid</button><button type="button" data-tg="snap" class="on" aria-pressed="true">Snap</button><button type="button" data-tg="ortho" class="on" aria-pressed="true">Ortho</button>
   </div>
   <div class="seg" role="group" aria-label="Project">
    <button type="button" data-menu="project">Project ▾</button><button type="button" data-menu="export">Export ▾</button><button type="button" data-act="registers" aria-pressed="false">Registers</button>
   </div>
  </div>
 </header>
 <div class="st-body">
  <aside class="st-pal" aria-label="Symbol library">
   <label class="sr" for="st-psearch">Search symbols</label><input id="st-psearch" class="search" placeholder="Search symbols: FIC, check, reducer…" autocomplete="off">
   <label class="sr" for="st-pcat">Category</label><select id="st-pcat"><option value="">All categories</option>${D.studioCats.map(c => `<option>${esc(c)}</option>`).join('')}</select>
   <p class="small st-pcount"></p><div class="st-plist"></div>
   <p class="small st-ptip">Drag a symbol onto the sheet, or click it and then click the sheet.</p>
  </aside>
  <div class="st-main">
   <div class="st-canvas" tabindex="0" role="group" aria-label="Drawing canvas. Use the toolbar or keyboard shortcuts.">
    <svg class="st-svg" xmlns="http://www.w3.org/2000/svg">
     <defs><pattern id="st-g1" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0 H0 V10" fill="none" class="st-gminor"/></pattern><pattern id="st-g5" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#st-g1)"/><path d="M50 0 H0 V50" fill="none" class="st-gmajor"/></pattern></defs>
     <g class="st-frame-g"></g><rect class="st-grid" x="${S.AREA.x0}" y="${S.AREA.y0}" width="${S.AREA.x1 - S.AREA.x0}" height="${S.AREA.y1 - S.AREA.y0}" fill="url(#st-g5)"/><g class="st-draw-g"></g><g class="st-over"></g>
    </svg>
    <div class="st-hint" aria-live="polite"></div>
   </div>
   <section class="st-reg" hidden aria-label="Project registers"></section>
  </div>
  <aside class="st-side">
   <div class="st-tabs" role="tablist">${[['props', 'Properties'], ['checks', 'Checks'], ['settings', 'Settings']].map((t, i) => `<button type="button" role="tab" data-side="${t[0]}" aria-selected="${!i}" class="${i ? '' : 'on'}">${t[1]}${t[0] === 'checks' ? ' <span class="st-badge"></span>' : ''}</button>`).join('')}</div>
   <div class="st-sidebody"></div>
  </aside>
 </div>
</div>`;

V.studioInit = root => {
  const host = A.$('.studio', root);
  document.body.classList.add('studio-mode');
  const all = S.loadAll(); let doc = all.current && all.projects[all.current] ? S.migrate(all.projects[all.current]) : null;
  if (!doc) { doc = sample(); all.projects[doc.id] = doc; all.current = doc.id; S.saveAll(all); }
  st = {root:host, all, doc, sel:new Set(), tool:'select', lineType:'process', place:null, drag:null, draft:null, hist:[], fut:[], clip:null, vb:null, grid:true, side:'props', reg:'inst', checks:[], pointers:new Map(), lastDes:{}, checkFilter:''};
  st.svg = A.$('.st-svg', host); st.canvas = A.$('.st-canvas', host);
  fitDrawing(); palette(); bind(); redraw(); side(); title(); scheduleChecks();
  /* Leaving the page removes this studio's host: release its listeners at once, and clear the shared state only if no
     newer studio has started since (opening the studio again, or React mounting the page twice in development). */
  const mine = st;
  const teardown = () => {
    document.removeEventListener('keydown', onkey); document.removeEventListener('keyup', onkeyup); obs.disconnect();
    if (st === mine) { flushSave(); document.body.classList.remove('studio-mode'); st = null; }
  };
  const onkey = e => { if (!document.body.contains(host)) { teardown(); return; } key(e); };
  const onkeyup = e => { if (e.code === 'Space') st && (st.space = false); };
  document.addEventListener('keydown', onkey); document.addEventListener('keyup', onkeyup);
  const obs = new MutationObserver(() => { if (!document.body.contains(host)) teardown(); }); obs.observe(document.getElementById('view'), {childList:true, subtree:true});
};

/* ---------------- sample project (shows every register and check working) ---------------- */
function sample() {
  const d = S.newProject('SAMPLE FEED TANK AND TRANSFER PUMP', 'isa'); d.meta.number = 'PID-STUDIO-SAMPLE'; d.meta.project = 'OpenPID'; d.meta.unit = 'Area 1';
  const it = (key, x, y, extra = {}) => { const o = Object.assign({id:S.uid('i_'), key, x, y, rot:0, s:1, flip:false, tag:'', desc:''}, extra); d.items.push(o); return o; };
  const inst = (x, y, letters, loop, shape = 'discrete', loc = 'field', desc = '') => it('inst', x, y, {inst:{letters, loop, suffix:'', shape, loc}, desc});
  const port = (o, n) => { const p = S.ports(o).find(q => q.n === n) || S.ports(o)[0]; return {id:o.id, px:p.px, py:p.py}; };
  /* lines are routed automatically between their connections, as lines drawn in the studio are */
  const ln = (type, a, b, des = {}, extra = {}) => { const l = Object.assign({id:S.uid('l_'), type, pts:[S.endPoint(d, a), S.endPoint(d, b)], a, b, arrow:LT[type].cat === 'signal' ? 'end' : 'none', des, showLabel:LT[type].cat === 'pipe' && type !== 'procconn', cable:'', props:{}, auto:true}, extra);
    d.lines.push(l); S.autoRoute(d, l); return l; };
  const k = 42 / 48;
  const tk = it('tank', 200, 330, {tag:'TK-101', desc:'Feed tank'});
  const sv = it('v_gate_hw', 320, 520 - 12 * k, {untagged:true}), ys = it('ystrainer', 400, 520 + 7 * k, {desc:'Pump suction strainer'}), p = it('eq_pump', 480, 527, {tag:'P-101', desc:'Transfer pump'});
  const ck = it('v_check_none', 600, 400 - 12 * k, {untagged:true}), dv = it('v_gate_hw', 680, 400 - 12 * k, {untagged:true}), fe = it('x_orifice', 780, 400, {letters:'FE', loop:'101', desc:'Orifice plate'});
  const fv = it('v_globe_diaph_fFC', 920, 400 - 7 * k, {letters:'FV', loop:'101', desc:'Transfer flow control valve'}), op = it('l_offpage', 1130, 400, {tag:'TO PID-STUDIO-002', desc:'Continuation', tagPos:'above'});
  const ft = inst(780, 320, 'FT', '101', 'discrete', 'field', 'Transfer flow transmitter'), fic = inst(920, 250, 'FIC', '101', 'shared', 'primary', 'Transfer flow controller');
  /* the level transmitter is tapped near the bottom (hydrostatic: it reads the liquid above its tap); the high level switch
     sits high on the wall and is wired to its alarm in the control system */
  const lt = inst(310, 366, 'LT', '102', 'discrete', 'field', 'Feed tank level transmitter (hydrostatic, tapped near the bottom)'), li = inst(310, 250, 'LIC', '102', 'shared', 'primary', 'Feed tank level controller: sets the transfer flow (cascade)'), lsh = inst(100, 311, 'LSH', '103', 'discrete', 'field', 'Feed tank high level switch');
  const lah = inst(100, 250, 'LAH', '103', 'shared', 'primary', 'Feed tank high level alarm in the control system');;
  const pi = inst(600, 450, 'PI', '104', 'discrete', 'field', 'Pump discharge pressure gauge');
  const sd = {size:'4', fluid:'CS', class:'1501', ins:'I', seq:'1001'}, dd = {size:'3', fluid:'CS', class:'1501', ins:'I', seq:'1002'};
  ln('process', port(tk, 'S'), port(sv, 'W'), sd); ln('process', port(sv, 'E'), port(ys, 'W'), sd, {showLabel:false}); ln('process', port(ys, 'E'), port(p, 'W'), sd, {showLabel:false});
  const dl = ln('process', port(p, 'E'), port(ck, 'W'), dd);
  ln('process', port(ck, 'E'), port(dv, 'W'), dd, {showLabel:false}); ln('process', port(dv, 'E'), port(fe, 'W'), dd, {showLabel:false});
  ln('process', port(fe, 'E'), port(fv, 'W'), dd, {showLabel:false}); ln('process', port(fv, 'E'), port(op, 'W'), dd, {flowArrow:true});
  ln('procconn', {id:fe.id, px:24, py:2}, port(ft, 'S'));
  ln('electric', port(ft, 'N'), port(fic, 'W'), {}, {cable:'C-101A'}); ln('electric', port(fic, 'S'), port(fv, 'A'), {}, {cable:'C-101B'});
  ln('procconn', {id:tk.id, px:110, py:55 + (366 - 330) * 120 / 110}, port(lt, 'W')); ln('electric', port(lt, 'N'), port(li, 'S'), {}, {cable:'C-102'});
  /* the level controller sets the flow controller's setpoint: both are functions in the control system, so a software link joins them */
  ln('data', port(li, 'E'), port(fic, 'N'));
  ln('procconn', {id:tk.id, px:10, py:55 + (311 - 330) * 120 / 110}, port(lsh, 'E')); ln('electric', port(lsh, 'N'), port(lah, 'S'), {}, {cable:'C-103'});
  /* the pressure gauge taps the pump discharge riser */
  const seg = S.segs(dl.pts).findIndex(([a, b]) => Math.abs(a[0] - b[0]) < .5), A0 = dl.pts[seg], B0 = dl.pts[seg + 1], t = (450 - A0[1]) / (B0[1] - A0[1]);
  ln('procconn', {line:dl.id, seg, t}, port(pi, 'W'));
  it('a_text', 640, 640, {text:'SAMPLE DRAWING — EDIT, CHECK AND EXPORT IT. INVENTED TEACHING DATA.'});
  S.resolve(d); d.legend = [...S.usedKeys(d)];
  return d;
}

/* ---------------- persistence and history ---------------- */
let saveT = null;
function persist() {
  st.doc.modified = Date.now(); st.all.projects[st.doc.id] = st.doc; st.all.current = st.doc.id;
  clearTimeout(saveT); A.$('.st-save', st.root).textContent = 'Saving…';
  const s = st; // the studio instance that made the change, even if the page is left before the save runs
  saveT = setTimeout(() => { saveT = null; const ok = S.saveAll(s.all); if (st === s) A.$('.st-save', s.root).textContent = ok ? 'Saved in this browser' : 'Could not save: browser storage is full or blocked. Export the project as JSON.'; }, 350);
}
/** Write a pending save now (used when the studio is left). */
function flushSave() { if (saveT && st) { clearTimeout(saveT); saveT = null; S.saveAll(st.all); } }
const snap = () => JSON.stringify(st.doc);
function mut(fn, opt = {}) {
  if (!opt.noHist) { st.hist.push(snap()); if (st.hist.length > 120) st.hist.shift(); st.fut = []; }
  fn(); after();
}
function after(opt = {}) {
  S.resolve(st.doc); autoLegend(); persist(); redraw(); if (!opt.keepSide) side(); title(); scheduleChecks();
}
function autoLegend() { const d = st.doc; if (!d.config.autoLegend) return; d.legendOff = d.legendOff || []; S.usedKeys(d).forEach(k => { if (!d.legend.includes(k) && !d.legendOff.includes(k)) d.legend.push(k); }); }
function undo() { if (!st.hist.length) return msg('Nothing to undo.'); st.fut.push(snap()); st.doc = JSON.parse(st.hist.pop()); keepSel(); after(); }
function redo() { if (!st.fut.length) return msg('Nothing to redo.'); st.hist.push(snap()); st.doc = JSON.parse(st.fut.pop()); keepSel(); after(); }
function keepSel() { const ids = new Set([...st.doc.items.map(i => i.id), ...st.doc.lines.map(l => l.id)]); st.sel = new Set([...st.sel].filter(x => ids.has(x))); }
let chkT = null; function scheduleChecks() { clearTimeout(chkT); chkT = setTimeout(() => { if (!st) return; st.checks = S.check(JSON.parse(snap())); badge(); if (st.side === 'checks') side(); }, 250); }
function badge() { const e = st.checks.filter(c => c.sev === 'error').length, w = st.checks.filter(c => c.sev === 'warning').length; const b = A.$('.st-badge', st.root); b.textContent = e || w ? `${e}·${w}` : '✓'; b.className = 'st-badge ' + (e ? 'err' : w ? 'warn' : 'ok'); b.title = `${e} errors, ${w} warnings`; }
function title() { const m = st.doc.meta; A.$('.st-proj', st.root).textContent = `${m.number} · REV ${m.rev} · ${m.title}`; }
function msg(t) { const h = A.$('.st-hint', st.root); h.textContent = t; h.classList.add('show'); clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove('show'), 2600); }

/* ---------------- view ---------------- */
function fit() { const r = st.canvas.getBoundingClientRect(), W = S.SHEET.w, H = S.SHEET.h, ar = (r.width || 1000) / (r.height || 700); let w = W + 40, h = H + 40; if (w / h > ar) h = w / ar; else w = h * ar; st.vb = {x:(W - w) / 2, y:(H - h) / 2, w, h}; applyVB(); }
function fitDrawing() {
  const d = st.doc; if (!d.items.length && !d.lines.length) return fit();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; d.items.forEach(i => { const b = S.bbox(i); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }); d.lines.forEach(l => l.pts.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }));
  const r = st.canvas.getBoundingClientRect(), ar = (r.width || 1000) / (r.height || 700); let w = x1 - x0 + 120, h = y1 - y0 + 120; if (w / h > ar) h = w / ar; else w = h * ar; st.vb = {x:(x0 + x1) / 2 - w / 2, y:(y0 + y1) / 2 - h / 2, w, h}; applyVB();
}
function applyVB() { st.svg.setAttribute('viewBox', `${st.vb.x} ${st.vb.y} ${st.vb.w} ${st.vb.h}`); }
function zoom(f, cx, cy) { const v = st.vb; if (cx === undefined) { cx = v.x + v.w / 2; cy = v.y + v.h / 2; } const nw = Math.min(5000, Math.max(120, v.w * f)), k = nw / v.w; st.vb = {x:cx - (cx - v.x) * k, y:cy - (cy - v.y) * k, w:nw, h:v.h * k}; applyVB(); }
function world(e) { const pt = st.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(st.svg.getScreenCTM().inverse()); return [p.x, p.y]; }
const G = () => st.doc.config.grid || 10;
const snapP = p => st.doc.config.snap ? [Math.round(p[0] / G()) * G(), Math.round(p[1] / G()) * G()] : p;

/* ---------------- render ---------------- */
function redraw() {
  const d = st.doc; A.$('.st-frame-g', st.root).innerHTML = S.renderFrame(d); A.$('.st-draw-g', st.root).innerHTML = S.renderDrawing(d);
  A.$('.st-grid', st.root).style.display = st.grid ? '' : 'none'; overlay();
  A.$$('[data-iid]', st.root).forEach(g => g.classList.toggle('sel', st.sel.has(g.dataset.iid))); A.$$('[data-lid]', st.root).forEach(g => g.classList.toggle('sel', st.sel.has(g.dataset.lid)));
  if (!A.$('.st-reg', st.root).hidden) registers();
}
function overlay(extra = '') {
  const d = st.doc; let s = '';
  st.sel.forEach(id => {
    const it = d.items.find(i => i.id === id); if (it) { const b = S.bbox(it); s += `<rect class="st-selbox" x="${b.x - 4}" y="${b.y - 4}" width="${b.w + 8}" height="${b.h + 8}"/>`; if (st.sel.size === 1 && it.key !== 'a_text') s += `<rect class="st-rs" data-rs="1" x="${b.x + b.w}" y="${b.y + b.h}" width="9" height="9"/>`; return; }
    const l = d.lines.find(x => x.id === id); if (l) l.pts.forEach((p, i) => s += `<circle class="st-vtx ${i === 0 || i === l.pts.length - 1 ? 'end' : ''}" data-vtx="${i}" data-l="${l.id}" cx="${p[0]}" cy="${p[1]}" r="4.5"/>`);
  });
  if (st.tool === 'line' || (st.drag && st.drag.kind === 'endpoint')) d.items.forEach(it => S.ports(it).forEach(p => { const [x, y] = S.toWorld(it, p.px, p.py); s += `<circle class="st-port" cx="${x}" cy="${y}" r="2.6"/>`; }));
  A.$('.st-over', st.root).innerHTML = s + extra;
}

/* ---------------- palette ---------------- */
function palette() {
  const list = A.$('.st-plist', st.root), q = A.$('#st-psearch', st.root), c = A.$('#st-pcat', st.root);
  const draw = () => { const t = q.value.trim().toLowerCase(), cat = c.value; const items = D.studioCatalog.filter(x => (!cat || x.cat === cat) && (!t || [x.name, x.key, x.cat, x.desc, x.letters || '', x.preset?.letters || ''].join(' ').toLowerCase().includes(t)));
    A.$('.st-pcount', st.root).textContent = `${items.length} of ${D.studioCatalog.length} symbols`;
    let last = ''; list.innerHTML = items.map(x => { const head = x.cat !== last ? `<p class="st-pcat">${esc(last = x.cat)}</p>` : '';
      return head + `<button type="button" class="st-ptile" draggable="true" data-key="${esc(x.key)}" title="${esc(x.name + (x.desc ? ' — ' + x.desc : ''))}"><span class="st-pthumb">${thumb(x)}</span><span class="st-pname">${esc(x.name)}</span><span class="st-pcls cls-${x.cls}">${({isa:'ISA-style', common:'Common', drawio:'draw.io', equinor:'Equinor', illus:'Illustr.'})[x.cls]}</span></button>`; }).join(''); };
  q.addEventListener('input', draw); c.addEventListener('change', draw); draw();
  list.addEventListener('dragstart', e => { const b = e.target.closest('.st-ptile'); if (!b) return; e.dataTransfer.setData('text/plain', 'pea-sym:' + b.dataset.key); e.dataTransfer.effectAllowed = 'copy'; });
  list.addEventListener('click', e => { const b = e.target.closest('.st-ptile'); if (!b) return; st.place = b.dataset.key; setTool('select'); A.$$('.st-ptile', st.root).forEach(x => x.classList.toggle('armed', x === b)); msg(`Click on the sheet to place: ${CAT[st.place].name}. Esc cancels.`); st.canvas.focus(); });
}
function thumb(x) {
  if (x.key.startsWith('inst:')) { const p = x.preset || {}; return `<svg viewBox="0 0 48 48" width="40" height="40" class="sym"><g fill="none" stroke="currentColor" stroke-width="1.6">${S.instBody({letters:p.letters || 'XX', loop:'', shape:p.shape || 'discrete', loc:p.loc || 'field'}, st?.doc?.config?.plc || 'diamond')}</g></svg>`; }
  return symSVG(x.key, 44, 34);
}

/* ---------------- placing and editing ---------------- */
/* Symbols snap by their west connection, so a run of valves and fittings sits on one grid line whatever each symbol's
   size; a connection within half a grid square of another symbol's connection lines up with it instead (so a valve
   placed beside a pump's discharge is level with it). Instruments and notes snap by their centre. */
function snapItem(it, skip = new Set()) {
  const d = st.doc; if (!d.config.snap) return;
  const g = G(), ps = it.key === 'a_text' || it.key === 'a_cloud' ? [] : S.ports(it), an = S.isInst(it) ? null : ps.find(p => p.n === 'W') || ps[0];
  const [ax, ay] = an ? S.toWorld(it, an.px, an.py) : [it.x, it.y], lim = g / 2, at = (o, p) => ({w:S.toWorld(o, p.px, p.py), d:S.dirAt(o, p.px, p.py)}), mine = ps.map(p => at(it, p));
  let bx = null, by = null;
  /* only connections that face each other count: they are the ones a straight line would join */
  d.items.forEach(o => { if (o.id === it.id || skip.has(o.id)) return; S.ports(o).forEach(p => { const r = at(o, p); mine.forEach(q => {
    const ex = r.w[0] - q.w[0], ey = r.w[1] - q.w[1];
    if (q.d[0] && r.d[0] === -q.d[0] && Math.sign(ex) === q.d[0] && Math.abs(ey) < lim && Math.abs(ex) < 250 && (by === null || Math.abs(ey) < Math.abs(by))) by = ey;
    if (q.d[1] && r.d[1] === -q.d[1] && Math.sign(ey) === q.d[1] && Math.abs(ex) < lim && Math.abs(ey) < 250 && (bx === null || Math.abs(ex) < Math.abs(bx))) bx = ex; }); }); });
  it.x += bx !== null ? bx : Math.round(ax / g) * g - ax; it.y += by !== null ? by : Math.round(ay / g) * g - ay;
}
const pickR = () => Math.max(8, st.vb.w / 140);
function place(key, at) {
  const c = CAT[key]; if (!c) return; const d = st.doc;
  let it = {id:S.uid('i_'), key, x:at[0], y:at[1], rot:0, s:1, flip:false, tag:'', desc:''};
  if (key.startsWith('inst:')) { const p = c.preset || {}; it.key = 'inst'; it.inst = {letters:p.letters || 'XX', loop:'', suffix:'', shape:p.shape || 'discrete', loc:p.loc || 'field'}; it.inst.loop = p.shape === 'interlock' ? '' : S.nextLoop(d, it); it.desc = c.name.split(': ')[1] || ''; }
  else if (c.letters) { it.letters = c.letters; it.loop = S.nextLoop(d, it); it.desc = c.name; }
  else if (c.role === 'equipment') { it.tag = S.nextEquipTag(d, c.prefix || 'X'); it.desc = c.name.replace(/ \(.*\)$/, ''); }
  else if (key === 'a_text') it.text = 'NOTE TEXT';
  else if (key === 'a_cloud') { it.w = 160; it.h = 90; it.rev = d.meta.rev; }
  else if (key === 'l_offpage') it.tag = 'TO / FROM DWG';
  /* an inline symbol is placed by its body (the point between its pipe connections), not by the middle of its box,
     so a valve lands where it was clicked even with an actuator drawn above it; dropped on a pipe, it goes into it */
  const ip = S.inlinePorts(it); if (ip) { const [w, e] = ip.map(q => S.toWorld(it, q.px, q.py)); it.x += at[0] - (w[0] + e[0]) / 2; it.y += at[1] - (w[1] + e[1]) / 2; }
  const hit = ip ? S.pipeNear(d, at, pickR() * 1.4) : null; let into = '';
  mut(() => { d.items.push(it); if (hit && S.insertInline(d, it, hit, d.config.snap)) into = LT[hit.l.type].cat === 'pipe' && hit.l.type !== 'procconn' ? S.lineNumber(d, hit.l) || 'the line' : 'the connection'; else snapItem(it); });
  st.sel = new Set([it.id]); redraw(); side(); msg(into ? `${c.name} inserted into ${into}: the line is split and both parts are connected.` : `${c.name} placed. Edit it in Properties.`);
}
function selected() { const d = st.doc; return {items:d.items.filter(i => st.sel.has(i.id)), lines:d.lines.filter(l => st.sel.has(l.id))}; }
function del() {
  const {items, lines} = selected(); if (!items.length && !lines.length) return msg('Nothing selected.');
  let joined = 0;
  mut(() => { const d = st.doc, ids = new Set(items.map(i => i.id)), lids = new Set(lines.map(l => l.id));
    items.forEach(it => { if (S.heal(d, it, lids)) joined++; });                 // a deleted valve leaves its pipe whole
    d.items = d.items.filter(i => !ids.has(i.id)); d.lines = d.lines.filter(l => !lids.has(l.id));
    d.lines.forEach(l => ['a', 'b'].forEach(w => { if (l[w] && (ids.has(l[w].id) || lids.has(l[w].line))) l[w] = null; })); });
  st.sel.clear(); redraw(); side(); if (joined) msg(joined === 1 ? 'Deleted. The pipe on both sides is joined into one line again.' : `Deleted. ${joined} pipes were joined up again.`);
}
function copy() { const {items, lines} = selected(); if (!items.length && !lines.length) return msg('Nothing selected.'); st.clip = JSON.parse(JSON.stringify({items, lines})); msg(`Copied ${items.length} symbol(s) and ${lines.length} line(s).`); }
function paste() {
  if (!st.clip) return msg('Clipboard is empty.'); const d = st.doc, map = {}, add = {items:[], lines:[]};
  mut(() => {
    st.clip.items.forEach(o => { const n = JSON.parse(JSON.stringify(o)); n.id = S.uid('i_'); map[o.id] = n.id; n.x += 40; n.y += 40;
      if (n.inst) n.inst.loop = n.inst.shape === 'interlock' ? '' : S.nextLoop(d, n); else if (n.letters) n.loop = S.nextLoop(d, n); else if (S.roleOf(n) === 'equipment') n.tag = S.nextEquipTag(d, (CAT[n.key] || {}).prefix || 'X');
      d.items.push(n); add.items.push(n.id); });
    st.clip.lines.forEach(o => { const n = JSON.parse(JSON.stringify(o)); n.id = S.uid('l_'); n.pts = n.pts.map(p => [p[0] + 40, p[1] + 40]);
      ['a', 'b'].forEach(w => { if (n[w]?.id && map[n[w].id]) n[w].id = map[n[w].id]; else n[w] = null; });
      if (LT[n.type].cat === 'pipe' && n.type !== 'procconn') n.des = Object.assign({}, n.des, {seq:S.nextSeq(d, n.type)});
      d.lines.push(n); add.lines.push(n.id); });
  });
  st.sel = new Set([...add.items, ...add.lines]); redraw(); side(); msg('Pasted. Instrument loops, equipment tags and line sequences were renumbered so they stay unique.');
}
function rotate(dir = 1) { const {items} = selected(); if (!items.length) return msg('Select a symbol to rotate.'); const ids = new Set(items.map(i => i.id)); mut(() => items.forEach(i => { if (!S.isInst(i) && i.key !== 'a_text') { i.rot = ((i.rot || 0) + 90 * dir + 360) % 360; snapItem(i, ids); } })); }
function flip() { const {items} = selected(); if (!items.length) return msg('Select a symbol to mirror.'); const ids = new Set(items.map(i => i.id)); mut(() => items.forEach(i => { if (!S.isInst(i)) { i.flip = !i.flip; snapItem(i, ids); } })); }
function nudge(dx, dy) { const {items, lines} = selected(); if (!items.length && !lines.length) return; mut(() => { items.forEach(i => { i.x += dx; i.y += dy; }); lines.forEach(l => { if (!l.a && !l.b) l.pts.forEach(p => { p[0] += dx; p[1] += dy; }); }); }); }
function align(how) {
  const {items} = selected(); if (items.length < 2) return msg('Select two or more symbols.');
  mut(() => { const bs = items.map(S.bbox), minx = Math.min(...bs.map(b => b.x)), miny = Math.min(...bs.map(b => b.y));
    if (how === 'hc') { const y = items[0].y; items.forEach(i => i.y = y); }
    if (how === 'vc') { const x = items[0].x; items.forEach(i => i.x = x); }
    if (how === 'left') items.forEach((i, k) => i.x += minx - bs[k].x); if (how === 'top') items.forEach((i, k) => i.y += miny - bs[k].y);
    if (how === 'dh') { const s = [...items].sort((a, b) => a.x - b.x), step = (s[s.length - 1].x - s[0].x) / (s.length - 1); s.forEach((i, k) => i.x = snapP([s[0].x + step * k, 0])[0]); }
    if (how === 'dv') { const s = [...items].sort((a, b) => a.y - b.y), step = (s[s.length - 1].y - s[0].y) / (s.length - 1); s.forEach((i, k) => i.y = snapP([0, s[0].y + step * k])[1]); } });
}

/* ---------------- line drawing ---------------- */
/* the point on a symbol's outer outline reached by walking in from the nearest side of its box, level with p */
function wallPoint(it, p) {
  const g = A.$(`[data-iid="${it.id}"]`, st.root); if (!g) return null;
  const inv = st.svg.getScreenCTM().inverse(), els = [...g.querySelectorAll('path, circle, ellipse, rect, polyline, polygon, line')].filter(el => !el.classList.contains('st-hit') && !el.closest('.st-lbl'))
    .map(el => { const m = inv.multiply(el.getScreenCTM()); return {el, mi:m.inverse(), sc:Math.hypot(m.a, m.b), fill:getComputedStyle(el).fill !== 'none'}; });
  const on = (x, y) => els.some(({el, mi, sc, fill}) => { const q = new DOMPoint(x, y).matrixTransform(mi), keep = el.style.strokeWidth; el.style.strokeWidth = String(1.2 / sc); const hit = el.isPointInStroke(q) || (fill && el.isPointInFill(q)); el.style.strokeWidth = keep; return hit; });
  const b = S.bbox(it), gaps = [p[0] - b.x, b.x + b.w - p[0], p[1] - b.y, b.y + b.h - p[1]], k = gaps.indexOf(Math.min(...gaps));
  const [sx, sy, ux, uy] = [[b.x - 1, p[1], 1, 0], [b.x + b.w + 1, p[1], -1, 0], [p[0], b.y - 1, 0, 1], [p[0], b.y + b.h + 1, 0, -1]][k];
  for (let s = 0; s < Math.max(b.w, b.h) + 2; s += .5) { const x = sx + ux * s, y = sy + uy * s; if (on(x, y)) return [x + ux * .6, y + uy * .6]; }
  return null;
}
function target(p, exclude) {
  const d = st.doc, R = pickR(); let best = null;
  d.items.forEach(it => S.ports(it).forEach(pt => { const [x, y] = S.toWorld(it, pt.px, pt.py), dd = Math.hypot(x - p[0], y - p[1]); if (dd < R && (!best || dd < best.dd)) best = {dd, kind:'port', end:{id:it.id, px:pt.px, py:pt.py}, pt:[x, y]}; }));
  if (best) return best;
  d.lines.forEach(l => { if (l.id === exclude) return; S.segs(l.pts).forEach(([a, b], si) => { const q = S.projSeg(p, a, b); if (q.d < R * .7 && q.t > .02 && q.t < .98 && (!best || q.d < best.dd)) { const sp = st.doc.config.snap ? snapAlong(a, b, q) : q; best = {dd:q.d, kind:'line', end:{line:l.id, seg:si, t:sp.t}, pt:[sp.x, sp.y]}; } }); });
  if (best) return best;
  /* on an equipment body away from its connection points: a nozzle on the outline, level with the pointer */
  const it = d.items.find(i => { const b = S.bbox(i); return S.roleOf(i) === 'equipment' && p[0] > b.x && p[0] < b.x + b.w && p[1] > b.y && p[1] < b.y + b.h; });
  if (it) { const q = wallPoint(it, snapP(p)); if (q) { const [px, py] = S.toLocal(it, q[0], q[1]); return {kind:'nozzle', end:{id:it.id, px, py}, pt:q}; } }
  return {kind:'free', end:null, pt:snapP(p)};
}
function snapAlong(a, b, q) { const hz = Math.abs(a[1] - b[1]) < .5, g = G(); if (hz) { const x = Math.round(q.x / g) * g, t = (x - a[0]) / (b[0] - a[0]); return t > 0 && t < 1 ? {x, y:a[1], t} : q; } const y = Math.round(q.y / g) * g, t = (y - a[1]) / (b[1] - a[1]); return t > 0 && t < 1 ? {x:a[0], y, t} : q; }
/** the points the next click adds: an orthogonal route from the draft's last point to the target, leaving the start
    connection and entering the target connection straight, clear of both symbols */
function legTo(t) {
  const dr = st.draft, d = st.doc, last = dr.pts[dr.pts.length - 1]; if (!d.config.ortho) return [t.pt];
  const first = dr.pts.length === 1, ends = new Set([dr.a?.id, t.end?.id]);
  const obstacles = d.items.filter(i => !ends.has(i.id) && i.key !== 'a_text' && i.key !== 'a_cloud').map(S.bbox);
  return S.route(last, first ? S.endDir(d, dr.a, t.pt) : null, t.pt, t.kind !== 'free' ? S.endDir(d, t.end, last) : null,
    {boxA:first ? S.endBox(d, dr.a) : null, boxB:t.kind !== 'free' ? S.endBox(d, t.end) : null, grid:G(), obstacles}).slice(1);
}
function lineDown(p) {
  const t = target(p, null);
  if (!st.draft) { st.draft = {pts:[t.pt], a:t.end, bends:0}; msg('Click to add bends; click a connection point, a line or a symbol to finish. Double-click ends freely. Esc cancels.'); return; }
  const last = st.draft.pts[st.draft.pts.length - 1]; if (Math.hypot(t.pt[0] - last[0], t.pt[1] - last[1]) < 1) return finishLine(null);
  st.draft.pts.push(...legTo(t));
  if (t.kind !== 'free') finishLine(t.end); else st.draft.bends++;
}
function finishLine(bEnd) {
  const dr = st.draft; st.draft = null; overlay(); if (!dr || dr.pts.length < 2) return;
  const pts = S.cleanPts(dr.pts.filter((p, i) => !i || Math.hypot(p[0] - dr.pts[i - 1][0], p[1] - dr.pts[i - 1][1]) > .5));
  if (pts.length < 2) return;
  let type = st.lineType, cat = LT[type].cat; const d = st.doc;
  /* drawn straight from one connection to another (no bends clicked on the way): routed automatically from now on */
  const auto = !!d.config.ortho && dr.bends <= (bEnd ? 0 : 1);
  /* the line type follows from what the line joins: an instrument meets the process through a process connection,
     two functions in the control system through a software link (Settings: pick the line type from what it joins) */
  const fix = d.config.smartLines !== false ? S.lineTypeFor(d, type, dr.a, bEnd) : null;
  if (fix) { type = fix.type; cat = LT[type].cat; }
  const l = {id:S.uid('l_'), type, pts, a:dr.a, b:bEnd, arrow:cat === 'signal' ? 'end' : 'none', des:{}, showLabel:cat === 'pipe' && type !== 'procconn', cable:'', props:{}, auto};
  if (cat === 'pipe' && type !== 'procconn') { const ld = st.lastDes[type] || {}; l.des = {size:ld.size || '2', fluid:ld.fluid || (type === 'utility' ? 'IA' : d.config.codes.fluid[0]?.[0] || 'P'), class:ld.class || d.config.codes.cls[0]?.[0] || '', ins:ld.ins || '', seq:S.nextSeq(d, type)}; }
  mut(() => d.lines.push(l)); st.sel = new Set([l.id]); redraw(); side(); msg(fix ? `Drawn as ${LT[type].name.toLowerCase()}: ${fix.why}.` : `${LT[type].name} drawn${cat === 'pipe' && type !== 'procconn' ? ': ' + S.lineNumber(d, l) : ''}. Edit it in Properties.`);
}

/** re-route the end leg of a hand-shaped line after its end moved: from the end, straight out of its connection, to the next bend */
function rerouteEnd(l, w) {
  const d = st.doc, pts = w === 'a' ? l.pts.map(p => [...p]) : l.pts.map(p => [...p]).reverse(); if (pts.length < 3) return;
  const e = l[w], leg = S.route(pts[0], S.endDir(d, e, pts[1]), pts[1], null, {boxA:S.endBox(d, e), grid:G()});
  const np = S.cleanPts([...leg, ...pts.slice(2)]); l.pts = w === 'a' ? np : np.reverse();
}
/* ---------------- pointer and keyboard ---------------- */
function setTool(t) { st.tool = t; st.root.dataset.tool = t; A.$$('[data-tool]', st.root).forEach(b => b.classList.toggle('on', b.dataset.tool === t)); if (t !== 'line') { st.draft = null; } overlay(); }
function bind() {
  const r = st.root, svg = st.svg;
  r.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !r.contains(b)) return;
    if (b.dataset.tool) { setTool(b.dataset.tool); if (b.dataset.tool === 'line') msg(`Line tool: ${LT[st.lineType].name}. Click a connection point or the grid to start.`); }
    const a = b.dataset.act; if (a) ({undo, redo, copy, paste, rotate:() => rotate(1), flip, delete:del, zoomin:() => zoom(1 / 1.25), zoomout:() => zoom(1.25), fit, fitd:fitDrawing, registers:toggleReg})[a]?.();
    if (b.dataset.tg) { const k = b.dataset.tg; if (k === 'grid') st.grid = !st.grid; else { mut(() => st.doc.config[k] = !st.doc.config[k], {noHist:true}); } const on = k === 'grid' ? st.grid : st.doc.config[k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); redraw(); }
    if (b.dataset.menu) menu(b.dataset.menu);
    if (b.dataset.side) { st.side = b.dataset.side; A.$$('[data-side]', r).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); }); side(); }
  });
  A.$('#st-ltype', r).addEventListener('change', e => { st.lineType = e.target.value; setTool('line'); msg(`Line tool: ${LT[st.lineType].name}.`); });
  st.canvas.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('text/plain')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
  st.canvas.addEventListener('drop', e => { const v = e.dataTransfer.getData('text/plain'); if (!v.startsWith('pea-sym:')) return; e.preventDefault(); place(v.slice(8), world(e)); });
  svg.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = world(e); zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15, x, y); }, {passive:false});
  svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('dblclick', e => { if (st.tool === 'line' && st.draft) { finishLine(null); return; } const g = e.target.closest('[data-iid]'); if (g) { st.side = 'props'; side(); A.$('.st-sidebody input', st.root)?.focus(); } });
  new ResizeObserver(() => { if (st && st.vb) { const r2 = st.canvas.getBoundingClientRect(); if (r2.width) { const ar = r2.width / r2.height; st.vb.h = st.vb.w / ar; applyVB(); } } }).observe(st.canvas);
}
function down(e) {
  st.canvas.focus({preventScroll:true}); const p = world(e); st.pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (st.pointers.size === 2) { const ps = [...st.pointers.values()]; st.drag = {kind:'pinch', d0:Math.hypot(ps[0][0] - ps[1][0], ps[0][1] - ps[1][1]), vb:{...st.vb}}; return; }
  st.svg.setPointerCapture(e.pointerId);
  if (e.button === 1 || st.tool === 'pan' || st.space) { st.drag = {kind:'pan', cx:e.clientX, cy:e.clientY, vb:{...st.vb}}; return; }
  if (st.place) { const k = st.place; if (!e.shiftKey) { st.place = null; A.$$('.st-ptile.armed', st.root).forEach(x => x.classList.remove('armed')); } place(k, p); return; }
  if (st.tool === 'line') { lineDown(p); return; }
  const vt = e.target.closest('[data-vtx]'), rs = e.target.closest('[data-rs]'), gi = e.target.closest('[data-iid]'), gl = e.target.closest('[data-lid]');
  if (rs) { const it = st.doc.items.find(i => st.sel.has(i.id)); st.drag = {kind:'resize', it:it.id, s0:it.s || 1, w0:it.w, h0:it.h, p0:p, before:snap()}; return; }
  if (vt) { const l = st.doc.lines.find(x => x.id === vt.dataset.l), i = +vt.dataset.vtx; st.drag = {kind:i === 0 || i === l.pts.length - 1 ? 'endpoint' : 'vertex', l:l.id, i, before:snap(), moved:false}; overlay(); return; }
  if (gi) { const id = gi.dataset.iid; if (e.shiftKey) { st.sel.has(id) ? st.sel.delete(id) : st.sel.add(id); } else if (!st.sel.has(id)) st.sel = new Set([id]);
    const d = st.doc, ids = new Set([...st.sel]); st.drag = {kind:'move', p0:p, before:snap(), moved:false, primary:id, orig:d.items.filter(i => ids.has(i.id)).map(i => [i.id, i.x, i.y]), lorig:d.lines.filter(l => (ids.has(l.id) && !l.a && !l.b) || (l.a?.id && ids.has(l.a.id) && l.b?.id && ids.has(l.b.id))).map(l => [l.id, l.pts.map(q => [...q])])};
    redraw(); side(); return; }
  if (gl) { const id = gl.dataset.lid; if (e.shiftKey) { st.sel.has(id) ? st.sel.delete(id) : st.sel.add(id); } else st.sel = new Set([id]);
    const l = st.doc.lines.find(x => x.id === id); let seg = -1; S.segs(l.pts).forEach(([a, b], i) => { if (S.projSeg(p, a, b).d < 6) seg = i; });
    st.drag = {kind:'segment', l:id, seg, p0:p, before:snap(), moved:false, pts0:l.pts.map(q => [...q])}; redraw(); side(); return; }
  if (!e.shiftKey) st.sel.clear(); st.drag = {kind:'box', p0:p}; redraw(); side();
}
function move(e) {
  if (st.pointers.has(e.pointerId)) st.pointers.set(e.pointerId, [e.clientX, e.clientY]);
  const p = world(e), dg = st.drag;
  if (st.tool === 'line' && st.draft && !dg) { const t = target(p, null), pv = [...st.draft.pts, ...legTo(t)];
    overlay(`<polyline class="st-draft" points="${pv.map(q => q.join(',')).join(' ')}"/>${t.kind !== 'free' ? `<circle class="st-tgt" cx="${t.pt[0]}" cy="${t.pt[1]}" r="6"/>` : ''}`); return; }
  if (st.tool === 'line' && !dg) { const t = target(p, null); overlay(t.kind !== 'free' ? `<circle class="st-tgt" cx="${t.pt[0]}" cy="${t.pt[1]}" r="6"/>` : ''); return; }
  if (!dg) return;
  if (dg.kind === 'pinch') { const ps = [...st.pointers.values()]; if (ps.length < 2) return; const dd = Math.hypot(ps[0][0] - ps[1][0], ps[0][1] - ps[1][1]); const f = dg.d0 / dd, c = dg.vb; const nw = Math.min(5000, Math.max(120, c.w * f)); st.vb = {x:c.x + (c.w - nw) / 2, y:c.y + (c.h - c.h * nw / c.w) / 2, w:nw, h:c.h * nw / c.w}; applyVB(); return; }
  if (dg.kind === 'pan') { const k = st.vb.w / st.canvas.getBoundingClientRect().width; st.vb.x = dg.vb.x - (e.clientX - dg.cx) * k; st.vb.y = dg.vb.y - (e.clientY - dg.cy) * k; applyVB(); return; }
  if (dg.kind === 'box') { const [x0, y0] = dg.p0; overlay(`<rect class="st-band" x="${Math.min(x0, p[0])}" y="${Math.min(y0, p[1])}" width="${Math.abs(p[0] - x0)}" height="${Math.abs(p[1] - y0)}"/>`); dg.p1 = p; return; }
  const d = st.doc;
  if (dg.kind === 'move') { let dx = p[0] - dg.p0[0], dy = p[1] - dg.p0[1]; if (!dg.moved && Math.hypot(dx, dy) < G() / 2) return; dg.moved = true;
    /* move everything by the pointer, then snap the symbol being dragged by its connection and shift the rest with it */
    dg.orig.forEach(([id, x, y]) => { const it = d.items.find(i => i.id === id); it.x = x + dx; it.y = y + dy; });
    const pr = d.items.find(i => i.id === dg.primary);
    if (pr && d.config.snap) { const x0 = pr.x, y0 = pr.y; snapItem(pr, new Set(dg.orig.map(o => o[0]))); const cx = pr.x - x0, cy = pr.y - y0; dg.orig.forEach(([id]) => { if (id === dg.primary) return; const it = d.items.find(i => i.id === id); it.x += cx; it.y += cy; }); dx += cx; dy += cy; }
    dg.lorig.forEach(([id, pts]) => { const l = d.lines.find(x => x.id === id); if (!l) return; l.pts = pts.map(q => [q[0] + dx, q[1] + dy]); });
    S.resolve(d); A.$('.st-draw-g', st.root).innerHTML = S.renderDrawing(d); A.$$('[data-iid]', st.root).forEach(g => g.classList.toggle('sel', st.sel.has(g.dataset.iid))); overlay(); return; }
  if (dg.kind === 'resize') { const it = d.items.find(i => i.id === dg.it); if (it.key === 'a_cloud') { it.w = Math.max(40, (dg.w0 || 160) + (p[0] - dg.p0[0]) * 2); it.h = Math.max(30, (dg.h0 || 90) + (p[1] - dg.p0[1]) * 2); } else { const b = S.bbox(Object.assign({}, it, {s:dg.s0})), base = Math.max(b.w, b.h) / 2, dist = Math.max(p[0] - it.x, p[1] - it.y); it.s = Math.round(Math.min(4, Math.max(.4, dg.s0 * dist / base)) * 10) / 10; }
    dg.moved = true; S.resolve(d); A.$('.st-draw-g', st.root).innerHTML = S.renderDrawing(d); overlay(); return; }
  if (dg.kind === 'vertex' || dg.kind === 'endpoint') { const l = d.lines.find(x => x.id === dg.l); let q = dg.kind === 'endpoint' ? target(p, l.id).pt : snapP(p); dg.moved = true; l.pts[dg.i] = q; if (dg.kind === 'endpoint') { l[dg.i === 0 ? 'a' : 'b'] = null; dg.tgt = target(p, l.id); }
    A.$('.st-draw-g', st.root).innerHTML = S.renderDrawing(d); overlay(dg.tgt && dg.tgt.kind !== 'free' ? `<circle class="st-tgt" cx="${dg.tgt.pt[0]}" cy="${dg.tgt.pt[1]}" r="6"/>` : ''); return; }
  if (dg.kind === 'segment') { const l = d.lines.find(x => x.id === dg.l), n = l.pts.length; let dx = p[0] - dg.p0[0], dy = p[1] - dg.p0[1]; if (d.config.snap) { dx = Math.round(dx / G()) * G(); dy = Math.round(dy / G()) * G(); } if (!dx && !dy) return;
    if (!l.a && !l.b) { l.pts = dg.pts0.map(q => [q[0] + dx, q[1] + dy]); dg.moved = true; }
    else if (dg.seg > 0 && dg.seg < n - 2) { const [a, b] = [dg.pts0[dg.seg], dg.pts0[dg.seg + 1]], hz = Math.abs(a[1] - b[1]) < .5; l.pts[dg.seg] = hz ? [a[0], a[1] + dy] : [a[0] + dx, a[1]]; l.pts[dg.seg + 1] = hz ? [b[0], b[1] + dy] : [b[0] + dx, b[1]]; dg.moved = true; }
    else return; A.$('.st-draw-g', st.root).innerHTML = S.renderDrawing(d); overlay(); }
}
function up(e) {
  st.pointers.delete(e.pointerId); const dg = st.drag; st.drag = null; if (!dg) return;
  if (dg.kind === 'box' && dg.p1) { const [x0, y0] = dg.p0, [x1, y1] = dg.p1, X0 = Math.min(x0, x1), X1 = Math.max(x0, x1), Y0 = Math.min(y0, y1), Y1 = Math.max(y0, y1);
    st.doc.items.forEach(it => { if (it.x > X0 && it.x < X1 && it.y > Y0 && it.y < Y1) st.sel.add(it.id); }); st.doc.lines.forEach(l => { if (l.pts.every(q => q[0] > X0 && q[0] < X1 && q[1] > Y0 && q[1] < Y1)) st.sel.add(l.id); }); redraw(); side(); return; }
  if (dg.kind === 'box') { overlay(); return; }
  if (['move', 'resize', 'vertex', 'segment', 'endpoint'].includes(dg.kind)) {
    const d = st.doc;
    if (dg.kind === 'endpoint') { const l = d.lines.find(x => x.id === dg.l), w = dg.i === 0 ? 'a' : 'b';
      if (dg.tgt) { l[w] = dg.tgt.end; l.pts[dg.i] = dg.tgt.pt; }
      if (dg.moved && d.config.ortho) { if (l.auto || l.pts.length <= 3) { l.auto = true; S.autoRoute(d, l); } else rerouteEnd(l, w); } }
    if ((dg.kind === 'vertex' || dg.kind === 'segment') && dg.moved) { const l = d.lines.find(x => x.id === dg.l); if (l) l.auto = false; }   // shaped by hand from now on
    if (dg.kind === 'resize' && dg.moved) { const it = d.items.find(i => i.id === dg.it); if (it) snapItem(it); }
    if (dg.kind === 'move' && dg.moved && dg.orig.length === 1) {
      /* a lone, unconnected inline symbol dropped onto a pipe goes into it */
      const it = d.items.find(i => i.id === dg.primary), ports = S.inlinePorts(it);
      if (ports && !d.lines.some(l => l.a?.id === it.id || l.b?.id === it.id)) { const [w, e] = ports.map(q => S.toWorld(it, q.px, q.py)), hit = S.pipeNear(d, [(w[0] + e[0]) / 2, (w[1] + e[1]) / 2], pickR() * 1.4); if (hit && S.insertInline(d, it, hit, d.config.snap)) msg(`${S.catOf(it).name} inserted into the line: the line is split and both parts are connected.`); }
    }
    if (dg.moved) { st.hist.push(dg.before); st.fut = []; after({keepSide:false}); } else redraw();
  }
}
function key(e) {
  if (!st) return; const tag = (e.target.tagName || '').toLowerCase(); if (['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable) return;
  if (!st.root.contains(e.target) && e.target !== document.body) return;
  const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (c && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; } if (c && k === 'y') { e.preventDefault(); redo(); return; }
  if (c && k === 'c') { e.preventDefault(); copy(); return; } if (c && k === 'v') { e.preventDefault(); paste(); return; } if (c && k === 'x') { e.preventDefault(); copy(); del(); return; }
  if (c && k === 'd') { e.preventDefault(); copy(); paste(); return; } if (c && k === 'a') { e.preventDefault(); st.sel = new Set([...st.doc.items.map(i => i.id), ...st.doc.lines.map(l => l.id)]); redraw(); side(); return; }
  if (c) return;
  if (k === 'delete' || k === 'backspace') { e.preventDefault(); del(); }
  else if (k === 'escape') { if (st.draft) { st.draft = null; overlay(); } else if (st.place) { st.place = null; A.$$('.st-ptile.armed', st.root).forEach(x => x.classList.remove('armed')); } else { st.sel.clear(); setTool('select'); redraw(); side(); } }
  else if (k === 'enter' && st.draft) finishLine(null);
  else if (k === 'r') rotate(e.shiftKey ? -1 : 1); else if (k === 'f') flip(); else if (k === 'v') setTool('select'); else if (k === 'l') { setTool('line'); msg(`Line tool: ${LT[st.lineType].name}.`); } else if (k === 'h') setTool('pan');
  else if (e.code === 'Space') { st.space = true; e.preventDefault(); }
  else if (k.startsWith('arrow')) { e.preventDefault(); const s = (e.shiftKey ? 5 : 1) * G(); nudge(k === 'arrowleft' ? -s : k === 'arrowright' ? s : 0, k === 'arrowup' ? -s : k === 'arrowdown' ? s : 0); }
  else if (k === '+' || k === '=') zoom(1 / 1.25); else if (k === '-') zoom(1.25);
}

/* ---------------- side panel ---------------- */
const fld = (label, html, help = '') => `<div class="st-f"><label>${label}</label>${html}${help ? `<p class="small">${help}</p>` : ''}</div>`;
const inp = (k, v, attrs = '') => `<input data-k="${k}" value="${esc(v ?? '')}" ${attrs}>`;
const sel = (k, v, opts) => `<select data-k="${k}">${opts.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v ?? '') ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
function side() {
  /* a fresh panel element each time, so the handlers bound below are the only ones (they act on the current selection) */
  if (!st) return; const old = A.$('.st-sidebody', st.root), body = old.cloneNode(false); old.replaceWith(body);
  if (st.side === 'checks') { body.innerHTML = checksHTML(); return; }
  if (st.side === 'settings') { body.innerHTML = settingsHTML(); bindSettings(body); return; }
  body.innerHTML = propsHTML(); bindProps(body);
}
function propsHTML() {
  const d = st.doc, {items, lines} = selected();
  if (!items.length && !lines.length) { const r = S.registers(d); return `<h2>Drawing</h2><p class="small">${esc(d.meta.number)} rev ${esc(d.meta.rev)} · ${esc((D.studioConventions[d.config.convention] || {}).name || '')}</p>
    <dl class="st-sum"><dt>Symbols</dt><dd>${d.items.length}</dd><dt>Lines</dt><dd>${d.lines.length}</dd><dt>Instruments (index)</dt><dd>${r.inst.length}</dd><dt>Pipe lines (line list)</dt><dd>${r.lines.length}</dd><dt>Equipment</dt><dd>${r.equip.length}</dd><dt>Legend entries</dt><dd>${d.legend.length}</dd></dl>
    <h3>How to</h3><ul class="small st-help"><li><b>Place:</b> drag from the library, or click a symbol then click the sheet (Shift keeps placing).</li><li><b>Connect:</b> Line tool (L), choose the line type, click a connection point, then another point, a symbol's outline or a line (a tee dot is drawn). A line drawn point to point is routed for you and re-routes when the symbols it joins move; click bends on the way to shape it yourself. Control valves take a signal on top of the actuator.</li><li><b>Insert:</b> drop a valve or fitting on a pipe to put it in the line. Delete it and the pipe joins up again.</li><li><b>Edit:</b> drag symbols (lines follow), drag line handles, drag a middle segment to reroute. R rotates, F mirrors, arrows nudge.</li><li><b>Undo/redo:</b> Ctrl+Z / Ctrl+Y. <b>Copy/paste:</b> Ctrl+C / Ctrl+V renumbers tags.</li><li><b>Registers</b> update from the drawing; <b>Checks</b> run after every change.</li></ul><div class="note warn caution small" role="note"><b>Drafts for training and personal use.</b> The rule checks are aids, not proof of compliance with any standard. A drawing used on a real project must be checked and approved by competent engineers under that project's procedures. <a href="#about">Read the full disclaimer</a>.</div>`; }
  if (items.length + lines.length > 1) return `<h2>${items.length + lines.length} selected</h2><p class="small">${items.length} symbols, ${lines.length} lines.</p>
    <div class="st-btns"><button type="button" class="btn ghost sm" data-al="left">Align left</button><button type="button" class="btn ghost sm" data-al="top">Align top</button><button type="button" class="btn ghost sm" data-al="hc">Same centre line (horizontal)</button><button type="button" class="btn ghost sm" data-al="vc">Same centre line (vertical)</button><button type="button" class="btn ghost sm" data-al="dh">Distribute horizontally</button><button type="button" class="btn ghost sm" data-al="dv">Distribute vertically</button></div>
    <p class="small">Equal spacing follows the reference best practice of consistent spacing on a grid.</p>`;
  if (items.length) return itemProps(items[0]);
  return lineProps(lines[0]);
}
function itemProps(it) {
  const d = st.doc, c = S.catOf(it), role = S.roleOf(it), t = S.tag(d, it), dup = t && d.items.filter(i => S.tag(d, i) === t).length > 1;
  let h = `<div class="st-phead"><span class="st-pthumb big">${S.isInst(it) ? `<svg viewBox="0 0 48 48" width="56" height="56" class="sym"><g fill="none" stroke="currentColor" stroke-width="1.6">${S.instBody(it.inst, d.config.plc)}</g></svg>` : symSVG(it.key, 64, 48)}</span><div><h2>${esc(t || c.name)}</h2><p class="small">${esc(c.name)} · ${esc(({isa:'ISA-5.1-style convention', common:'Common practice', drawio:'draw.io stencil (Apache-2.0)', equinor:'Equinor symbol (MIT)', illus:'Illustrative / project-specific'})[c.cls] || '')}</p></div></div>`;
  if (dup) h += `<p class="note warn small">Duplicate tag: ${esc(t)} is used more than once.</p>`;
  const letters = S.isInst(it) ? it.inst.letters : it.letters;
  if (letters !== undefined) {
    const dec = letters ? S.decode(letters) : null, pre = S.isInst(it) ? 'inst.' : '';
    h += fld('Identification letters', inp(pre + 'letters', letters, 'class="mono up" autocapitalize="characters" spellcheck="false"'), `<span class="st-dec">${dec ? esc(dec.status === 'unknown' ? 'Not recognised — check the letters' : dec.name + (dec.ambiguity?.length ? '. ' + dec.ambiguity[0] : '')) : ''}</span>`);
    h += `<div class="st-row">${fld('Loop number', inp(pre + 'loop', S.isInst(it) ? it.inst.loop : it.loop, 'class="mono"'))}${fld('Suffix', inp(pre + 'suffix', S.isInst(it) ? it.inst.suffix : it.suffix, 'class="mono" maxlength="3" placeholder="A, B…"'))}</div>`;
    const loops = [...new Set(d.items.map(i => S.isInst(i) ? i.inst.loop : i.loop).filter(Boolean))].sort();
    h += `<div class="st-btns"><button type="button" class="btn ghost sm" data-do="nextloop">New loop number (${esc(({sequential:'sequential', area:'area/unit', line:'line-based'})[d.config.tag.scheme])})</button>${loops.length ? `<label class="sr" for="st-join">Join an existing loop</label><select id="st-join" data-do="join"><option value="">Join loop…</option>${loops.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : ''}</div>`;
    h += `<p class="small">Tag: <b class="mono">${esc(t || '—')}</b>${d.config.tag.scheme === 'line' ? ` · line-based numbering uses the ${esc(D.studioFields[d.config.tag.lineField || 'seq'].toLowerCase())} of the connected line` : ''}</p>`;
  }
  if (S.isInst(it)) {
    h += `<div class="st-row">${fld('Symbol', sel('inst.shape', it.inst.shape, Object.entries(S.shapeNames)))}</div>${fld('Location', sel('inst.loc', it.inst.loc, Object.entries(S.locNames)), 'The location line is drawn in the symbol itself.')}`;
  } else if (role !== 'annotation') {
    if (letters === undefined) h += fld(role === 'equipment' ? 'Equipment tag' : role === 'connector' ? 'Label / continuation drawing' : 'Tag', inp('tag', it.tag, 'class="mono"') + (role === 'equipment' ? `<button type="button" class="btn ghost sm" data-do="nexteq">Next tag</button>` : ''));
    if (role === 'valve' || role === 'fitting' || role === 'specialty') h += `<label class="st-chk"><input type="checkbox" data-k="untagged" ${it.untagged ? 'checked' : ''}> Untagged by design (manual valve not numbered)</label>`;
    const fm = /^(v_[a-z]+_[a-z]+)_f(FC|FO|FL)$/.exec(it.key); if (fm) h += fld('Fail position', sel('failpos', fm[2], [['FC', 'FC — fail closed'], ['FO', 'FO — fail open'], ['FL', 'FL — fail locked / in place']]), 'On loss of air or signal. The actuator, not the valve body, sets this.');
  }
  if (it.key === 'a_text') h += fld('Text', `<textarea data-k="text" rows="2">${esc(it.text || '')}</textarea>`);
  if (it.key === 'a_cloud') h += `<div class="st-row">${fld('Revision', inp('rev', it.rev, 'class="mono" maxlength="3"'))}${fld('Width', inp('w', Math.round(it.w), 'type="number" min="40"'))}${fld('Height', inp('h', Math.round(it.h), 'type="number" min="30"'))}</div>`;
  if (it.key !== 'a_cloud') h += fld('Description', inp('desc', it.desc) + (letters ? `<button type="button" class="btn ghost sm" data-do="descfromtag">Use the tag meaning</button>` : ''));
  h += `<div class="st-row">${fld('X', inp('x', Math.round(it.x), 'type="number" step="10"'))}${fld('Y', inp('y', Math.round(it.y), 'type="number" step="10"'))}${S.isInst(it) || it.key === 'a_text' ? '' : fld('Rotation', sel('rot', it.rot || 0, [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°']]))}</div>`;
  if (it.key !== 'a_cloud') h += fld(`Size ×${(it.s || 1).toFixed(1)}`, `<input type="range" data-k="s" min="0.4" max="4" step="0.1" value="${it.s || 1}">`);
  if (!S.isInst(it) && role !== 'annotation') h += `<div class="st-row">${fld('Tag position', sel('tagPos', it.tagPos || '', [['', 'Automatic (clear of lines)'], ['above', 'Above'], ['below', 'Below'], ['left', 'Left'], ['right', 'Right']]))}<label class="st-chk"><input type="checkbox" data-k="flip" ${it.flip ? 'checked' : ''}> Mirrored</label></div>`;
  const key = S.isInst(it) ? `inst:${it.inst.shape}:${it.inst.loc}` : it.key;
  if (role !== 'annotation') h += `<label class="st-chk"><input type="checkbox" data-do="legend" ${st.doc.legend.includes(key) ? 'checked' : ''}> Included in the project legend</label>`;
  const conn = d.lines.filter(l => l.a?.id === it.id || l.b?.id === it.id); if (conn.length) h += `<h3>Connections</h3><ul class="small st-conn">${conn.map(l => `<li><button type="button" class="elink" data-goline="${l.id}">${esc(LT[l.type].name)}${LT[l.type].cat === 'pipe' && l.type !== 'procconn' ? ' ' + esc(S.lineNumber(d, l)) : l.cable ? ' ' + esc(l.cable) : ''}</button> → ${esc(S.endTag(d, l.a?.id === it.id ? l.b : l.a))}</li>`).join('')}</ul>`;
  if (letters) h += `<button type="button" class="ask" data-ask="Explain the instrument tag ${esc(t)} on a P&ID: what each letter means, what the device does, and anything project-specific I should check.">Ask the assistant about ${esc(t)}</button>`;
  return h;
}
function lineProps(l) {
  const d = st.doc, cat = LT[l.type].cat, f = d.config.lineFormat, codes = d.config.codes;
  let h = `<h2>${esc(LT[l.type].name)}</h2>` + fld('Line type', sel('type', l.type, D.studioLineTypes.map(x => [x.id, x.name])), esc(LT[l.type].desc) + ' Appearance follows the project convention in Settings.');
  if (cat === 'pipe' && l.type !== 'procconn') {
    const no = S.lineNumber(d, l);
    h += `<p class="st-lnum mono" aria-live="polite">${esc(no || 'No line number')}</p><p class="small">Format: ${f.fields.map(k => '[' + esc(D.studioFields[k]) + ']').join(esc(f.sep))}</p>`;
    const de = l.des || {}, opt = (lib, v) => { const o = lib.map(c => [c[0], `${c[0] || '(blank)'} — ${c[1]}`]); if (v && !lib.some(c => c[0] === v)) o.unshift([v, `${v} — not in library`]); return o; };
    f.fields.forEach(k => {
      if (k === 'fluid') h += fld(D.studioFields[k], sel('des.fluid', de.fluid, opt(codes.fluid, de.fluid)));
      else if (k === 'class') h += fld(D.studioFields[k], sel('des.class', de.class, opt(codes.cls, de.class)), 'Interpret the class only through the project piping material specification.');
      else if (k === 'ins') h += fld(D.studioFields[k], sel('des.ins', de.ins || '', opt(codes.ins, de.ins || '')));
      else if (k === 'seq') h += fld(D.studioFields[k], inp('des.seq', de.seq, 'class="mono"') + `<button type="button" class="btn ghost sm" data-do="nextseq">Next</button>`);
      else h += fld(D.studioFields[k], inp('des.' + k, de[k], 'class="mono"'));
    });
    h += `<label class="st-chk"><input type="checkbox" data-k="showLabel" ${l.showLabel !== false ? 'checked' : ''}> Show line number on the drawing</label><label class="st-chk"><input type="checkbox" data-k="flowArrow" ${l.flowArrow ? 'checked' : ''}> Flow direction arrow</label>`;
    h += `<details class="st-more"><summary>Line list data (entered by you)</summary>${['Design pressure', 'Design temperature', 'Operating pressure', 'Operating temperature', 'Test pressure', 'Remarks'].map(k => fld(k, inp('props.' + k, (l.props || {})[k]))).join('')}<p class="small">These come from the process data and line list. The studio stores them and never calculates them.</p></details>`;
  } else if (cat === 'signal') {
    h += fld('Direction arrow', sel('arrow', l.arrow || 'none', [['end', 'At the end (source → destination)'], ['start', 'At the start'], ['both', 'Both ends'], ['none', 'None']])) + fld('Cable / tubing tag', inp('cable', l.cable, 'class="mono" placeholder="e.g. C-101A"')) + `<label class="st-chk"><input type="checkbox" data-k="showLabel" ${l.showLabel !== false ? 'checked' : ''}> Show cable / tubing tag</label>`;
  } else h += `<p class="small">Instrument process connections carry no line number.</p>`;
  const fwd = l.arrow !== 'start';
  h += `<dl class="st-sum"><dt>${cat === 'signal' ? 'Source' : 'From'}</dt><dd>${esc(S.endTag(d, fwd ? l.a : l.b))}</dd><dt>${cat === 'signal' ? 'Destination' : 'To'}</dt><dd>${esc(S.endTag(d, fwd ? l.b : l.a))}</dd><dt>Vertices</dt><dd>${l.pts.length}</dd></dl>`;
  h += `<p class="small">${l.auto ? 'Routed automatically: it re-routes when the symbols it joins move.' : 'Shaped by hand: its bends stay where you put them.'}</p>`;
  h += `<div class="st-btns"><button type="button" class="btn ghost sm" data-do="reverse">Reverse direction</button>${l.auto ? '' : '<button type="button" class="btn ghost sm" data-do="autoroute">Route automatically</button>'}<button type="button" class="btn ghost sm" data-do="tidy">Tidy to right angles</button><button type="button" class="btn ghost sm" data-do="legendline">${d.legend.includes('line:' + l.type) ? 'Remove type from legend' : 'Add type to legend'}</button></div>`;
  return h;
}
function setPath(o, path, v) { const ks = path.split('.'); let x = o; ks.slice(0, -1).forEach(k => { x[k] = x[k] || {}; x = x[k]; }); x[ks[ks.length - 1]] = v; }
function bindProps(body) {
  const d = st.doc, {items, lines} = selected(), it = items[0], l = lines[0];
  body.addEventListener('change', e => {
    const k = e.target.dataset.k, dk = e.target.dataset.do; if (!k && !dk) return; let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (dk === 'join') { if (!v) return; mut(() => { if (S.isInst(it)) it.inst.loop = v; else it.loop = v; }); return; }
    if (dk === 'legend') { const key = S.isInst(it) ? `inst:${it.inst.shape}:${it.inst.loc}` : it.key; mut(() => legendToggle(key, v)); return; }
    if (!k) return;
    if (/letters$/.test(k)) v = String(v).toUpperCase().replace(/[^A-Z]/g, '');
    if (['x', 'y', 'w', 'h', 's', 'rot'].includes(k)) v = +v;
    if (k === 'failpos') { mut(() => it.key = it.key.replace(/_f(FC|FO|FL)$/, '_f' + v)); return; }
    mut(() => { if (it) { setPath(it, k, v); if (['rot', 's', 'flip'].includes(k)) snapItem(it); } if (l) { setPath(l, k, v); if (k.startsWith('des.')) st.lastDes[l.type] = Object.assign({}, l.des); if (k === 'type') { const cat = LT[v].cat; if (cat === 'signal') { l.arrow = l.arrow && l.arrow !== 'none' ? l.arrow : 'end'; } else if (v !== 'procconn' && !l.des?.seq) l.des = {size:'2', fluid:d.config.codes.fluid[0][0], class:d.config.codes.cls[0][0], ins:'', seq:S.nextSeq(d, v)}; } } });
  });
  body.addEventListener('input', e => { if (/letters$/.test(e.target.dataset.k || '')) { const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); const dec = v ? S.decode(v) : null; const o = A.$('.st-dec', body); if (o) o.textContent = dec ? (dec.status === 'unknown' ? 'Not recognised — check the letters' : dec.name) : ''; } });
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const dk = b.dataset.do, al = b.dataset.al;
    if (al) return align(al);
    if (b.dataset.goline) { st.sel = new Set([b.dataset.goline]); redraw(); side(); return; }
    if (dk === 'nextloop') { const n = S.nextLoop(d, it); if (!n) return msg('Line-based numbering: connect the instrument to a numbered line first (directly or through an instrument process connection).'); mut(() => { if (S.isInst(it)) it.inst.loop = n; else it.loop = n; }); }
    if (dk === 'nexteq') mut(() => it.tag = S.nextEquipTag(d, (CAT[it.key] || {}).prefix || 'X'));
    if (dk === 'descfromtag') { const L = S.isInst(it) ? it.inst.letters : it.letters, dec = S.decode(L); if (dec.status !== 'unknown') mut(() => it.desc = dec.name); }
    if (dk === 'nextseq') mut(() => l.des.seq = S.nextSeq(d, l.type));
    if (dk === 'reverse') mut(() => S.reverseLine(d, l));
    if (dk === 'autoroute') mut(() => { l.auto = true; S.autoRoute(d, l); });
    if (dk === 'tidy') mut(() => { const out = [l.pts[0]]; for (let i = 1; i < l.pts.length; i++) { const p = out[out.length - 1], q = l.pts[i]; if (Math.abs(p[0] - q[0]) > .5 && Math.abs(p[1] - q[1]) > .5) out.push([q[0], p[1]]); out.push(q); } l.pts = out; });
    if (dk === 'legendline') mut(() => legendToggle('line:' + l.type, !d.legend.includes('line:' + l.type)));
  });
}
function legendToggle(key, on) { const d = st.doc; d.legendOff = d.legendOff || []; if (on) { if (!d.legend.includes(key)) d.legend.push(key); d.legendOff = d.legendOff.filter(k => k !== key); } else { d.legend = d.legend.filter(k => k !== key); if (!d.legendOff.includes(key)) d.legendOff.push(key); } }

/* ---------------- checks panel ---------------- */
function checksHTML() {
  const cs = st.checks, n = s => cs.filter(c => c.sev === s).length, f = st.checkFilter;
  const list = cs.filter(c => !f || c.sev === f);
  return `<h2>Engineering checks</h2><p class="small">Run automatically after every change. Errors break the identification rules; warnings need a decision; information notes point at conventions. Project conventions are never reported as errors.</p>
  <div class="seg st-cf" role="group" aria-label="Filter">${[['', `All ${cs.length}`], ['error', `Errors ${n('error')}`], ['warning', `Warnings ${n('warning')}`], ['info', `Info ${n('info')}`]].map(x => `<button type="button" data-cf="${x[0]}" class="${f === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
  ${list.length ? `<ul class="st-chk-list">${list.map(c => `<li class="sev-${c.sev}"><button type="button" data-goto="${c.ref.kind}:${c.ref.id}"><span class="sev">${c.sev === 'error' ? 'Error' : c.sev === 'warning' ? 'Warning' : 'Info'}</span>${esc(c.msg)}</button></li>`).join('')}</ul>` : `<p class="good">${cs.length ? 'Nothing in this category.' : 'No issues found.'}</p>`}`;
}
document.addEventListener('click', e => {
  if (!st) return; const b = e.target.closest('[data-cf],[data-goto]'); if (!b || !st.root.contains(b)) return;
  if (b.dataset.cf !== undefined) { st.checkFilter = b.dataset.cf; side(); return; }
  const [kind, id] = b.dataset.goto.split(':'); st.sel = new Set([id]); const d = st.doc;
  let c = null; if (kind === 'item') { const it = d.items.find(i => i.id === id); if (it) c = [it.x, it.y]; } else { const l = d.lines.find(x => x.id === id); if (l) c = l.pts[Math.floor(l.pts.length / 2)]; }
  if (c) { const w = Math.min(st.vb.w, 700), k = w / st.vb.w; st.vb = {x:c[0] - w / 2, y:c[1] - st.vb.h * k / 2, w, h:st.vb.h * k}; applyVB(); }
  redraw(); msg('Selected on the drawing. Open Properties to fix it.');
});

/* ---------------- settings: conventions, numbering, formats, code libraries ---------------- */
function settingsHTML() {
  const d = st.doc, c = d.config, cv = D.studioConventions[c.convention] || {}, lf = c.lineFormat;
  const patt = st0 => st0.double ? 'double' : !st0.dash ? 'solid' : st0.dash.split(' ').length >= 4 ? 'dashdot' : +st0.dash.split(' ')[0] <= 2 ? 'dotted' : 'dashed';
  return `<h2>Project convention</h2>
  ${fld('Drafting convention preset', sel('convention', c.convention, Object.entries(D.studioConventions).map(([k, v]) => [k, v.name])), esc(cv.note || ''))}
  <button type="button" class="btn sm" data-set="apply">Apply this preset's line styles, line format and tag scheme</button>
  ${fld('Governing standard named on the drawing', inp('governing', c.governing))}
  <p class="small"><a href="#drafting-reference">Reference audit: what was implemented and where the reference document differs</a></p>
  <p class="note small"><b>Implemented conventions are not verified compliance.</b> The studio draws conventions taught in this course and in the reference document. It has not been checked against the purchased text of ISA-5.1, ISO 10628-2, ISO 14617 or PIP PIC001. A client standard, when configured, takes precedence.</p>
  <h3>Line appearance</h3><div class="scroll"><table class="tbl st-lt"><thead><tr><th>Line type</th><th>Pattern</th><th>Marks</th><th>Weight</th><th>Preview</th></tr></thead><tbody>${D.studioLineTypes.map(t => { const s = c.lines[t.id] || {}; return `<tr><td>${esc(t.name)}${s.note ? `<br><span class="small">${esc(s.note)}</span>` : ''}</td><td>${sel('ln.' + t.id + '.pat', patt(s), [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['dashdot', 'Dash-dot'], ['double', 'Double']])}</td><td>${sel('ln.' + t.id + '.marks', s.marks || '', [['', 'None'], ['slash', '// slashes'], ['L', 'L marks'], ['x', 'X marks'], ['o', 'Circles']])}</td><td><input data-k="ln.${t.id}.w" type="number" min="0.4" max="5" step="0.1" value="${s.w || 1}" style="width:4.5em"></td><td><svg viewBox="0 0 90 20" width="90" height="20" class="sym">${prevLine(t.id)}</svg></td></tr>`; }).join('')}</tbody></table></div>
  <p class="small">Line meanings are project-specific: the same dash pattern can mean different things on different projects. The legend on the sheet records what this project uses.</p>
  <h3>Line designation format</h3>
  <ol class="st-fmt">${lf.fields.map((k, i) => `<li><span>${esc(D.studioFields[k])}</span><span class="obtns"><button type="button" data-fmt="up:${i}" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button type="button" data-fmt="down:${i}" aria-label="Move down" ${i === lf.fields.length - 1 ? 'disabled' : ''}>↓</button><button type="button" data-fmt="rm:${i}" aria-label="Remove">×</button></span></li>`).join('')}</ol>
  <div class="st-row">${fld('Add field', sel('fmtadd', '', [['', 'Choose…'], ...Object.entries(D.studioFields).filter(([k]) => !lf.fields.includes(k))]))}${fld('Separator', inp('lf.sep', lf.sep, 'maxlength="2" class="mono" style="width:3em"'))}</div>
  <div class="st-row"><label class="st-chk"><input type="checkbox" data-k="lf.inchMark" ${lf.inchMark ? 'checked' : ''}> Inch mark after size</label>${fld('Sequence style', sel('lf.seqStyle', lf.seqStyle, [['number', 'Numbers (1001, 1002…)'], ['letter', 'Letters (A, B…)']]))}</div>
  <p class="small">Example with this format: <b class="mono">${esc(S.lineNumber(d, {des:{size:'4', fluid:'CS', class:'1501', ins:'I', seq:lf.seqStyle === 'letter' ? 'A' : '1001', area:'10', extra:'X'}}))}</b>. The reference document's format is [Size]-[Fluid code]-[Material class]-[Insulation]-[Line sequence], e.g. 4-CS-1501-I-A.</p>
  <h3>Instrument tag numbering</h3>
  ${fld('Scheme', sel('tag.scheme', c.tag.scheme, [['area', 'Area / unit-based (first digit = area: 101, 201…)'], ['sequential', 'Sequential (001, 002…)'], ['line', 'Line-based (loop number taken from the connected line)']]))}
  <div class="st-row">${fld('Digits', inp('tag.digits', c.tag.digits, 'type="number" min="1" max="6" style="width:4em"'))}${fld('Area / unit code', inp('tag.area', c.tag.area, 'class="mono" style="width:4em"'))}${fld('Start at', inp('tag.start', c.tag.start, 'type="number" min="0" style="width:5em"'))}${fld('Separator', inp('tag.sep', c.tag.sep, 'maxlength="1" class="mono" style="width:3em"'))}</div>
  <div class="st-row">${fld('Maximum tag length', inp('tag.maxLen', c.tag.maxLen, 'type="number" min="0" max="40" style="width:4em"'), 'The reference document gives 16 characters as a typical DCS limit. 0 switches the check off.')}${fld('Line-based field', sel('tag.lineField', c.tag.lineField || 'seq', Object.entries(D.studioFields)))}</div>
  <p class="small">The reference document's line-based example (FT-1501 with line 4-CS-1501-I-A) takes 1501 from the line, but 1501 is the material class in its own line example. The field used is therefore a project choice here.</p>
  <h3>Symbols and drafting</h3>
  ${fld('Programmable logic control symbol', sel('plc', c.plc, [['diamond', 'Diamond inside a square (ISA-style practice taught in the course)'], ['triangle', 'Triangle inside a square (as written in the reference document)']]), 'The two sources differ; the project legend decides.')}
  <div class="st-row">${fld('Grid (units)', inp('grid', c.grid, 'type="number" min="5" max="50" step="5" style="width:4.5em"'))}${fld('Minimum spacing (mm)', inp('minSpacingMm', c.minSpacingMm, 'type="number" min="0" max="50" style="width:4.5em"'), 'Reference document: 10 mm between symbols.')}${fld('Sheet size', sel('meta.size', d.meta.size, [['A1', 'A1'], ['A2', 'A2'], ['A3', 'A3']]))}</div>
  <label class="st-chk"><input type="checkbox" data-k="autoLegend" ${c.autoLegend ? 'checked' : ''}> Add new symbols to the project legend automatically</label>
  <label class="st-chk"><input type="checkbox" data-k="signalArrows" ${c.signalArrows ? 'checked' : ''}> Note signal lines without a direction arrow</label>
  <label class="st-chk"><input type="checkbox" data-k="smartLines" ${c.smartLines !== false ? 'checked' : ''}> Pick the line type from what a new line joins (process connection to an instrument, software link between control-system functions)</label>
  <h3>Code libraries (editable, project-specific)</h3>
  ${['fluid', 'cls', 'ins'].map(lib => `<details class="st-more"><summary>${({fluid:'Fluid / service codes', cls:'Material classes', ins:'Insulation and tracing codes'})[lib]} (${c.codes[lib].length})</summary><table class="tbl st-codes"><tbody>${c.codes[lib].map((r, i) => `<tr><td><input data-code="${lib}:${i}:0" value="${esc(r[0])}" class="mono" style="width:5.5em" aria-label="Code"></td><td><input data-code="${lib}:${i}:1" value="${esc(r[1])}" aria-label="Meaning"></td><td><button type="button" data-codedel="${lib}:${i}" aria-label="Delete code">×</button></td></tr>`).join('')}</tbody></table><button type="button" class="btn ghost sm" data-codeadd="${lib}">Add code</button></details>`).join('')}
  <p class="small">These codes are illustrative teaching examples, not universal codes. Interpret any line number with the project's own legend, line list and piping material specification.</p>`;
}
function prevLine(type) { const l = {id:'p', type, pts:[[4, 10], [86, 10]], des:{}, showLabel:false, arrow:'none'}; return S.renderLine(Object.assign({}, st.doc, {lines:[l]}), l, 0).replace(/<polyline class="st-hit"[^>]*\/>/, ''); }
function bindSettings(body) {
  const d = st.doc, c = d.config;
  body.addEventListener('change', e => {
    const k = e.target.dataset.k, code = e.target.dataset.code; let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (code) { const [lib, i, j] = code.split(':'); mut(() => c.codes[lib][+i][+j] = j === '0' ? v.trim().toUpperCase() : v); return; }
    if (!k) return;
    if (k === 'fmtadd') { if (v) mut(() => c.lineFormat.fields.push(v)); return; }
    if (k.startsWith('ln.')) { const [, id, prop] = k.split('.'); mut(() => { const s = c.lines[id] = c.lines[id] || {}; if (prop === 'pat') { delete s.double; delete s.dash; if (v === 'dashed') s.dash = '8 4'; if (v === 'dotted') s.dash = '1.5 3.5'; if (v === 'dashdot') s.dash = '10 3 2 3'; if (v === 'double') s.double = true; } else if (prop === 'marks') { if (v) s.marks = v; else delete s.marks; } else s.w = +v; delete s.note; }); return; }
    if (k.startsWith('lf.')) { mut(() => c.lineFormat[k.slice(3)] = v); return; }
    if (k.startsWith('tag.')) { mut(() => c.tag[k.slice(4)] = ['digits', 'start', 'maxLen'].includes(k.slice(4)) ? +v : v); return; }
    if (k === 'meta.size') { mut(() => d.meta.size = v); return; }
    mut(() => c[k] = ['grid', 'minSpacingMm'].includes(k) ? +v : v);
  });
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set === 'apply') { const cv = D.studioConventions[c.convention]; ui.modal(`<h3>Apply preset?</h3><p>${esc(cv.name)}</p><p class="small">Replaces the line appearance, line designation format and tag scheme. Your drawing, code libraries and notes are kept.</p><div class="btnrow"><button type="button" class="btn" data-ok="1">Apply</button><button type="button" class="btn ghost" data-mx="1">Cancel</button></div>`, m => m.addEventListener('click', ev => { if (ev.target.dataset.ok) { ui.closeModal(); mut(() => { c.lines = S.clone(cv.lines); c.lineFormat = S.clone(cv.lineFormat); c.tag = Object.assign({}, c.tag, S.clone(cv.tag)); c.plc = cv.plc; c.governing = cv.governing; }); msg('Preset applied.'); } })); }
    if (b.dataset.fmt) { const [op, i] = b.dataset.fmt.split(':'), f = c.lineFormat.fields, n = +i; mut(() => { if (op === 'up') [f[n - 1], f[n]] = [f[n], f[n - 1]]; if (op === 'down') [f[n + 1], f[n]] = [f[n], f[n + 1]]; if (op === 'rm') f.splice(n, 1); }); }
    if (b.dataset.codeadd) mut(() => c.codes[b.dataset.codeadd].push(['NEW', 'Define the meaning']));
    if (b.dataset.codedel) { const [lib, i] = b.dataset.codedel.split(':'); mut(() => c.codes[lib].splice(+i, 1)); }
  });
}

/* ---------------- registers drawer ---------------- */
function toggleReg() { const r = A.$('.st-reg', st.root), b = A.$('[data-act="registers"]', st.root); r.hidden = !r.hidden; b.setAttribute('aria-pressed', String(!r.hidden)); b.classList.toggle('on', !r.hidden); if (!r.hidden) registers(); }
const REGS = [['inst', 'Instrument index'], ['lines', 'Line list'], ['equip', 'Equipment register'], ['valves', 'Valve list'], ['signals', 'Signal list'], ['legend', 'Legend'], ['notes', 'General notes'], ['revs', 'Revision history'], ['meta', 'Drawing data'], ['conv', 'Drafting conventions']];
function registers() {
  const r = A.$('.st-reg', st.root), d = st.doc, R = S.registers(S.clone(d)), t = st.reg;
  const tbl = (head, rows) => `<div class="scroll"><table class="tbl st-rtbl"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}" class="small">Nothing on the drawing yet.</td></tr>`}</tbody></table></div>`;
  const go = (id, txt) => `<button type="button" class="elink" data-goto="${id.startsWith('l_') ? 'line' : 'item'}:${id}">${esc(txt || '—')}</button>`;
  let h = `<div class="st-rtabs" role="tablist">${REGS.map(x => `<button type="button" role="tab" data-reg="${x[0]}" aria-selected="${t === x[0]}" class="${t === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}<button type="button" class="btn ghost sm" data-csv="${t}">Export CSV</button></div>`;
  if (t === 'inst') h += tbl(['Tag', 'Description', 'Classification', 'Measured variable', 'Symbol and location', 'Loop', 'Process line', 'Connected to', 'P&ID'], R.inst.map(x => `<tr class="${x.status === 'unknown' ? 'bad' : ''}"><td class="mono">${go(x.id, x.tag)}</td><td><input data-desc="${x.id}" value="${esc(x.desc)}" aria-label="Description of ${esc(x.tag)}"></td><td>${esc(x.cls)}</td><td>${esc(x.variable)}</td><td>${esc(x.symbol)}</td><td class="mono">${esc(x.loop)}</td><td class="mono">${esc(x.line)}</td><td>${esc(x.conn)}</td><td class="mono">${esc(d.meta.number)}</td></tr>`));
  if (t === 'lines') h += tbl(['Line number', ...d.config.lineFormat.fields.map(k => D.studioFields[k]), 'Type', 'From', 'To', 'Segments', 'Design P', 'Design T', 'Remarks'], R.lines.map(x => `<tr><td class="mono">${go(x.id, x.no || 'unnumbered')}</td>${d.config.lineFormat.fields.map(k => `<td class="mono">${esc(x.des[k] || '')}</td>`).join('')}<td>${esc(x.type)}</td><td>${esc(x.from)}</td><td>${esc(x.to)}</td><td>${x.segs}</td>${['Design pressure', 'Design temperature', 'Remarks'].map(k => `<td><input data-lprop="${x.id}:${k}" value="${esc(x.props[k] || '')}" aria-label="${k}"></td>`).join('')}</tr>`));
  if (t === 'equip') h += tbl(['Tag', 'Description', 'Type', 'Connected lines'], R.equip.map(x => `<tr><td class="mono">${go(x.id, x.tag || 'untagged')}</td><td><input data-desc="${x.id}" value="${esc(x.desc)}" aria-label="Description"></td><td>${esc(x.type)}</td><td class="mono">${esc(x.lines)}</td></tr>`));
  if (t === 'valves') h += tbl(['Tag', 'Type', 'Role', 'On line'], R.valves.map(x => `<tr class="${x.tag ? '' : 'bad'}"><td class="mono">${go(x.id, x.tag || 'NO TAG')}</td><td>${esc(x.type)}</td><td>${esc({valve:'Manual / special', ctrlvalve:'Actuated / control', relief:'Pressure relief'}[x.role])}</td><td class="mono">${esc(x.on)}</td></tr>`));
  if (t === 'signals') h += tbl(['Cable / tubing tag', 'Type', 'Source', 'Destination'], R.signals.map(x => `<tr><td class="mono">${go(x.id, x.cable || '—')}</td><td>${esc(x.type)}</td><td>${esc(x.from)}</td><td>${esc(x.to)}</td></tr>`));
  if (t === 'legend') { const used = S.usedKeys(d); h += `<div class="btnrow"><button type="button" class="btn ghost sm" data-legall="1">Add all symbols used on the drawing</button></div>` + tbl(['Symbol', 'Name', 'Classification', 'Used on drawing', ''], d.legend.map(k => `<tr><td><svg viewBox="0 0 60 30" width="60" height="30" class="sym">${S.legendSym(d, k, 30, 15, 44, 24)}</svg></td><td>${esc(S.legendName(d, k))}</td><td>${esc(S.legendCls(d, k))}</td><td>${used.has(k) ? 'Yes' : 'No'}</td><td><button type="button" class="btn ghost sm" data-legrm="${esc(k)}">Remove</button></td></tr>`)); }
  if (t === 'notes') h += `<ol class="st-notes">${d.notes.map((n, i) => `<li><textarea data-note="${i}" rows="2" aria-label="Note ${i + 1}">${esc(n)}</textarea><button type="button" data-noterm="${i}" aria-label="Delete note">×</button></li>`).join('')}</ol><button type="button" class="btn ghost sm" data-noteadd="1">Add note</button>`;
  if (t === 'revs') h += tbl(['Rev', 'Date', 'Description', 'By', 'Chk', 'App', ''], d.revisions.map((rv, i) => `<tr>${rv.map((c, j) => `<td><input data-rev="${i}:${j}" value="${esc(c)}" aria-label="Revision field"></td>`).join('')}<td><button type="button" data-revrm="${i}" aria-label="Delete revision">×</button></td></tr>`)) + `<button type="button" class="btn ghost sm" data-revadd="1">Add revision (updates the title block)</button><p class="small">Mark changed areas with a revision cloud from the Annotations category.</p>`;
  if (t === 'meta') h += `<div class="st-meta">${[['title', 'Title'], ['number', 'Drawing number'], ['rev', 'Revision'], ['date', 'Date'], ['project', 'Project'], ['client', 'Client'], ['unit', 'Unit / area'], ['sheet', 'Sheet'], ['scale', 'Scale'], ['status', 'Status'], ['drawnBy', 'Drawn'], ['checkedBy', 'Checked'], ['approvedBy', 'Approved']].map(([k, l]) => fld(l, `<input data-meta="${k}" value="${esc(d.meta[k] || '')}">`)).join('')}</div>`;
  if (t === 'conv') { const c = d.config, cv = D.studioConventions[c.convention]; h += `<dl class="st-sum wide"><dt>Convention</dt><dd>${esc(cv.name)}</dd><dt>Governing standard named</dt><dd>${esc(c.governing)}</dd><dt>Line designation</dt><dd class="mono">${c.lineFormat.fields.map(k => '[' + D.studioFields[k] + ']').join(c.lineFormat.sep)}</dd><dt>Tag numbering</dt><dd>${esc(c.tag.scheme)} · ${c.tag.digits} digits · area ${esc(c.tag.area)} · max ${c.tag.maxLen} characters</dd><dt>PLC symbol</dt><dd>${esc(c.plc)}</dd><dt>Minimum spacing</dt><dd>${c.minSpacingMm} mm</dd><dt>Line styles</dt><dd>${D.studioLineTypes.map(t2 => `${t2.name}: ${(c.lines[t2.id] || {}).double ? 'double' : (c.lines[t2.id] || {}).dash ? 'dash ' + c.lines[t2.id].dash : 'solid'}${(c.lines[t2.id] || {}).marks ? ' + ' + c.lines[t2.id].marks : ''}`).join(' · ')}</dd></dl><p class="small">${esc(cv.note)}</p>`; }
  r.innerHTML = h;
  if (!r._bound) { r._bound = true;
    r.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !st) return; const d2 = st.doc;
      if (b.dataset.reg) { st.reg = b.dataset.reg; registers(); }
      if (b.dataset.csv) csvExport(b.dataset.csv);
      if (b.dataset.legall) mut(() => S.usedKeys(d2).forEach(k => legendToggle(k, true)));
      if (b.dataset.legrm) mut(() => legendToggle(b.dataset.legrm, false));
      if (b.dataset.noteadd) mut(() => d2.notes.push('NEW NOTE')); if (b.dataset.noterm) mut(() => d2.notes.splice(+b.dataset.noterm, 1));
      if (b.dataset.revadd) mut(() => { const last = d2.revisions[d2.revisions.length - 1] || ['A']; const nx = /^\d+$/.test(last[0]) ? String(+last[0] + 1) : String.fromCharCode((last[0] || 'A').charCodeAt(0) + 1); d2.revisions.push([nx, new Date().toISOString().slice(0, 10), 'REVISED', '', '', '']); d2.meta.rev = nx; });
      if (b.dataset.revrm) mut(() => { d2.revisions.splice(+b.dataset.revrm, 1); d2.meta.rev = (d2.revisions[d2.revisions.length - 1] || [d2.meta.rev])[0]; }); });
    r.addEventListener('change', e => { if (!st) return; const x = e.target, d2 = st.doc;
      if (x.dataset.desc) mut(() => { const it = d2.items.find(i => i.id === x.dataset.desc); if (it) it.desc = x.value; });
      if (x.dataset.lprop) { const [id, k] = x.dataset.lprop.split(':'), row = S.registers(S.clone(d2)).lines.find(q => q.id === id); mut(() => (row ? row.ids : [id]).forEach(lid => { const l = d2.lines.find(q => q.id === lid); if (l) { l.props = l.props || {}; l.props[k] = x.value; } })); }
      if (x.dataset.note !== undefined) mut(() => d2.notes[+x.dataset.note] = x.value);
      if (x.dataset.rev) { const [i, j] = x.dataset.rev.split(':').map(Number); mut(() => { d2.revisions[i][j] = x.value; if (j === 0 && i === d2.revisions.length - 1) d2.meta.rev = x.value; }); }
      if (x.dataset.meta) mut(() => d2.meta[x.dataset.meta] = x.value); });
  }
}
function csvExport(t) {
  const d = st.doc, R = S.registers(S.clone(d)), base = S.fileBase(d); let rows = null, name = t;
  if (t === 'inst') rows = [['Tag', 'Description', 'Classification', 'Measured variable', 'Symbol and location', 'Loop', 'Process line', 'Connected to', 'P&ID'], ...R.inst.map(x => [x.tag, x.desc, x.cls, x.variable, x.symbol, x.loop, x.line, x.conn, d.meta.number])], name = 'instrument-index';
  if (t === 'lines') rows = [['Line number', ...d.config.lineFormat.fields.map(k => D.studioFields[k]), 'Type', 'From', 'To', 'Design pressure', 'Design temperature', 'Operating pressure', 'Operating temperature', 'Test pressure', 'Remarks'], ...R.lines.map(x => [x.no, ...d.config.lineFormat.fields.map(k => x.des[k] || ''), x.type, x.from, x.to, ...['Design pressure', 'Design temperature', 'Operating pressure', 'Operating temperature', 'Test pressure', 'Remarks'].map(k => x.props[k] || '')])], name = 'line-list';
  if (t === 'equip') rows = [['Tag', 'Description', 'Type', 'Connected lines'], ...R.equip.map(x => [x.tag, x.desc, x.type, x.lines])], name = 'equipment-register';
  if (t === 'valves') rows = [['Tag', 'Type', 'Role', 'On line'], ...R.valves.map(x => [x.tag, x.type, x.role, x.on])], name = 'valve-list';
  if (t === 'signals') rows = [['Cable/tubing tag', 'Type', 'Source', 'Destination'], ...R.signals.map(x => [x.cable, x.type, x.from, x.to])], name = 'signal-list';
  if (t === 'legend') rows = [['Key', 'Name', 'Classification'], ...d.legend.map(k => [k, S.legendName(d, k), S.legendCls(d, k)])], name = 'legend';
  if (t === 'notes') rows = [['No.', 'Note'], ...d.notes.map((n, i) => [i + 1, n])], name = 'general-notes';
  if (t === 'revs') rows = [['Rev', 'Date', 'Description', 'By', 'Chk', 'App'], ...d.revisions], name = 'revisions';
  if (t === 'meta') rows = Object.entries(d.meta).map(([k, v]) => [k, v]), name = 'drawing-data';
  if (t === 'conv') rows = [['Setting', 'Value'], ['Convention', D.studioConventions[d.config.convention].name], ['Governing', d.config.governing], ['Line format', d.config.lineFormat.fields.join(d.config.lineFormat.sep)], ['Tag scheme', d.config.tag.scheme]], name = 'conventions';
  if (rows) { S.download(`${base}_${name}.csv`, '﻿' + S.csv(rows), 'text/csv;charset=utf-8'); msg(`${name} exported.`); }
}

/* ---------------- project and export menus ---------------- */
function menu(which) {
  if (which === 'export') return ui.modal(`<h3>Export ${esc(st.doc.meta.number)}</h3><p class="small">Exports include the border, title block, legend, notes and revision block. All files are created in this browser.</p>
   <div class="st-exp">${[['svg', 'SVG drawing', 'Vector. Keeps symbol geometry, tags, line numbers, line types and the sheet layout.'], ['png', 'PNG image', 'High-resolution picture of the sheet.'], ['pdf', 'PDF', `${S.sizeOf(st.doc)} landscape page (ISO 216) with a high-resolution image of the sheet (raster, not vector).`], ['dxf', 'DXF (AutoCAD R12)', 'Geometry flattened to polylines in millimetres, layered by role (PROCESS, SIGNAL, VALVES, INSTRUMENTS…), with dashed line types and text. Fills are exported as outlines.'], ['json', 'Project file (JSON)', 'Everything needed to reopen and keep editing: drawing, connections, registers, settings.'], ['csvall', 'Registers (CSV)', 'Instrument index, line list, equipment register, valve list and signal list as separate CSV files.']].map(x => `<button type="button" class="st-expb" data-exp="${x[0]}"><b>${x[1]}</b><span class="small">${x[2]}</span></button>`).join('')}</div><p class="st-expmsg small" aria-live="polite"></p><div class="note warn caution small" role="note"><b>Drafts for training and personal use.</b> The rule checks are aids, not proof of compliance with any standard. A drawing used on a real project must be checked and approved by competent engineers under that project's procedures. <a href="#about">Read the full disclaimer</a>.</div>`, m => m.addEventListener('click', e => { const b = e.target.closest('[data-exp]'); if (b) doExport(b.dataset.exp, A.$('.st-expmsg', m)); }));
  const all = st.all, list = Object.values(all.projects).sort((a, b) => b.modified - a.modified);
  ui.modal(`<h3>Projects</h3><p class="small">Projects are saved in this browser only. Export JSON to keep a copy or to move a project to another device.</p>
   <div class="btnrow"><button type="button" class="btn" data-pj="new">New project</button><button type="button" class="btn ghost" data-pj="dup">Duplicate current</button><button type="button" class="btn ghost" data-pj="import">Open a project file (JSON)</button><button type="button" class="btn ghost" data-pj="sample">Add the sample drawing</button></div>
   <input type="file" accept=".json,application/json" class="st-file" hidden>
   <ul class="st-plist2">${list.map(p => `<li class="${p.id === st.doc.id ? 'cur' : ''}"><button type="button" class="elink" data-open="${p.id}"><b>${esc(p.meta.number)}</b> rev ${esc(p.meta.rev)} — ${esc(p.meta.title)}</button><span class="small">${p.items.length} symbols · ${p.lines.length} lines · ${new Date(p.modified).toLocaleString()}</span>${p.id !== st.doc.id ? `<button type="button" class="btn ghost sm" data-delp="${p.id}">Delete</button>` : '<span class="pill">Open</span>'}</li>`).join('')}</ul><p class="st-pjmsg small" aria-live="polite"></p>`, m => {
    m.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.pj === 'new') { const p = S.newProject('NEW P&ID', st.doc.config.convention); p.meta.number = 'PID-' + String(Object.keys(all.projects).length + 1).padStart(3, '0'); openDoc(p); ui.closeModal(); msg('New project created.'); }
      if (b.dataset.pj === 'dup') { const p = S.clone(st.doc); p.id = S.uid('prj_'); p.meta.title += ' (COPY)'; openDoc(p); ui.closeModal(); msg('Duplicated.'); }
      if (b.dataset.pj === 'sample') { openDoc(sample()); ui.closeModal(); }
      if (b.dataset.pj === 'import') A.$('.st-file', m).click();
      if (b.dataset.open) { openDoc(S.migrate(all.projects[b.dataset.open])); ui.closeModal(); }
      if (b.dataset.delp) { if (b.dataset.sure) { delete all.projects[b.dataset.delp]; S.saveAll(all); b.closest('li').remove(); } else { b.dataset.sure = '1'; b.textContent = 'Confirm delete'; } } });
    A.$('.st-file', m).addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const p = S.migrate(JSON.parse(rd.result)); if (all.projects[p.id]) p.id = S.uid('prj_'); openDoc(p); ui.closeModal(); msg(`Opened ${p.meta.number}.`); } catch (err) { A.$('.st-pjmsg', m).textContent = 'Could not open: ' + err.message; } }; rd.readAsText(f); });
  });
}
function openDoc(p) { st.doc = p; st.hist = []; st.fut = []; st.sel.clear(); st.all.projects[p.id] = p; st.all.current = p.id; S.resolve(p); autoLegend(); persist(); redraw(); side(); title(); scheduleChecks(); fitDrawing(); }
async function doExport(kind, out) {
  const d = st.doc, base = S.fileBase(d); out.textContent = 'Preparing…';
  try {
    if (kind === 'svg') S.download(base + '.svg', '<?xml version="1.0" encoding="UTF-8"?>\n' + S.sheetSVG(S.clone(d)), 'image/svg+xml');
    if (kind === 'png') { const c = await S.toCanvas(d, 2); await new Promise(r => c.toBlob(b => { S.download(base + '.png', b); r(); }, 'image/png')); }
    if (kind === 'pdf') S.download(base + '.pdf', await S.pdfBytes(d));
    if (kind === 'dxf') S.download(base + '.dxf', S.dxf(d), 'application/dxf');
    if (kind === 'json') S.download(base + '.pid.json', JSON.stringify(d, null, 1), 'application/json');
    if (kind === 'csvall') ['inst', 'lines', 'equip', 'valves', 'signals'].forEach((t, i) => setTimeout(() => st && csvExport(t), i * 300));
    out.textContent = 'Done. Check your downloads.';
  } catch (e) { out.textContent = 'Export failed: ' + e.message; }
}
V.draftref = () => { const X = D.draftAudit, row = r => `<tr>${r.map((c, i) => `<td>${i === r.length - 1 && /^(studio|decoder)$/.test(c) ? `<a href="#${c}">${c === 'studio' ? 'Drafting studio' : 'Tag decoder'}</a>` : esc(c)}</td>`).join('')}</tr>`, tb = (h, rows) => `<div class="scroll"><table class="tbl stack"><thead><tr>${h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>`;
  return ui.sheet({title:'Drafting standards and reference audit', desc:'How the project reference document was implemented and where it differs', number:'PEA-DRF-001'}, `<header class="phead"><h1>Drafting standards and reference audit</h1><p class="lead">The drafting studio was built against the project reference document <i class="brk">PID_Symbol_Library_Complete_Reference.md</i>. This sheet records what was implemented, where the reference disagrees with the ISA-5.1-style conventions taught in this course, and which open-source symbol libraries were integrated.</p></header>
  <div class="note warn"><b>Conventions, not compliance.</b> The studio implements drafting conventions for training. It has not been verified against the purchased text of any standard, and it is not a substitute for a project's approved legend and drafting standard.</div>
  <section class="lesson"><h2>Implemented from the reference</h2>${tb(['Topic', 'Reference document', 'Implementation', 'Where'], X.implemented)}</section>
  <section class="lesson"><h2>Where the reference differs, and what the app does</h2>${tb(['Topic', 'Reference document says', 'What the app does and why'], X.differences)}</section>
  <section class="lesson"><h2>Open-source symbol libraries</h2>${tb(['Library', 'Licence', 'Status', 'Notes'], X.libraries)}</section>
  <section class="lesson"><h2>Standards named in the studio (editions checked November 2026)</h2>${tb(['Standard', 'Title', 'Relevance'], X.standards)}<p class="small">Editions were checked against publisher and authorised-reseller listings. The standards' full texts were not reviewed.</p></section>
  <p><a class="btn" href="#studio">Open the drafting studio</a></p>`); };
S.ui = {get state() { return st; }, place, undo, redo, copy, paste, del, rotate, align, finishLine, lineDown, setTool, openDoc, sample, doExport, csvExport, registers, side};
}
