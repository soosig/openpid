/* Converted from the original OpenPID js/studio-core.js into an ES module. */
import { A } from './kernel.js';
import { SYM, SYMGEN } from './symbols/index.js';
/* P&ID Drafting Studio — model, geometry, rendering, tag and line logic, registers, validation and export.
   The drawing data (items + lines) is the single source: registers, legend, checks and exports are derived from it. */
{
const D = A.data, esc = A.esc;
const S = A.studio = A.studio || {};
const CAT = Object.fromEntries(D.studioCatalog.map(c => [c.key, c]));
const LT = Object.fromEntries(D.studioLineTypes.map(l => [l.id, l]));
const SCHEMA = 'pea-studio/1';
const SHEET = {w:1680, h:1188, mmW:{A1:841, A2:594, A3:420}, mmH:{A1:594, A2:420, A3:297}};
const sizeOf = doc => SHEET.mmW[doc.meta.size] ? doc.meta.size : 'A1'; // unknown sizes in imported files fall back to A1
const AREA = {x0:30, y0:30, x1:1250, y1:1158};          // drawing area (right column holds legend, notes, revisions, title block)
const uid = p => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
const clone = o => JSON.parse(JSON.stringify(o));
const today = () => new Date().toISOString().slice(0, 10);
S.CAT = CAT; S.LT = LT; S.SHEET = SHEET; S.sizeOf = sizeOf; S.AREA = AREA; S.uid = uid; S.clone = clone;

/* ---------------- project model ---------------- */
S.newProject = (title = 'NEW P&ID', conv = 'isa') => {
  const cv = D.studioConventions[conv];
  return {schema:SCHEMA, id:uid('prj_'), created:Date.now(), modified:Date.now(),
    meta:{title:title.toUpperCase(), number:'PID-STUDIO-001', rev:'A', date:today(), project:'', client:'', unit:'', sheet:'1 OF 1', scale:'NTS', size:'A1', status:'DRAFT — FOR TRAINING, NOT FOR CONSTRUCTION', drawnBy:'', checkedBy:'', approvedBy:''},
    config:{convention:conv, governing:cv.governing, lines:clone(cv.lines), lineFormat:clone(cv.lineFormat), tag:Object.assign({area:'1', start:1, lineField:'seq'}, clone(cv.tag)), plc:cv.plc,
      grid:10, snap:true, ortho:true, minSpacingMm:10, autoLegend:true, signalArrows:true, smartLines:true, codes:clone(D.studioCodes)},
    items:[], lines:[], legend:[],
    notes:['DRAFTING CONVENTION: SEE SETTINGS. CONVENTIONS ARE IMPLEMENTED FOR TRAINING AND ARE NOT A VERIFIED COMPLIANCE STATEMENT.', 'INSTRUMENT IDENTIFICATION USES ISA-5.1-STYLE LETTERS. USER\'S-CHOICE LETTERS ARE DEFINED ON THE LEGEND.', 'LINE NUMBERS FOLLOW THE PROJECT LINE DESIGNATION FORMAT. THE LINE LIST IS THE CONTROLLING RECORD.', 'ALL VALVES ARE TAGGED OR MARKED UNTAGGED.', 'EDUCATIONAL DRAWING. NOT FOR CONSTRUCTION.'],
    revisions:[['A', today(), 'ISSUED FOR REVIEW', '', '', '']]};
};
/* compatibility: older or imported projects are upgraded field by field, never discarded */
S.migrate = p => {
  if (!p || typeof p !== 'object' || !Array.isArray(p.items) || !Array.isArray(p.lines)) throw new Error('Not a P&ID Studio project file.');
  const d = S.newProject(p.meta?.title || 'IMPORTED P&ID', p.config?.convention || 'refdoc');
  const out = Object.assign(d, p, {schema:SCHEMA});
  out.meta = Object.assign(d.meta, p.meta || {}); out.meta.size = sizeOf(out); out.config = Object.assign(d.config, p.config || {});
  out.config.codes = Object.assign(clone(D.studioCodes), p.config?.codes || {}); out.config.tag = Object.assign(d.config.tag, p.config?.tag || {});
  out.config.lines = Object.assign(d.config.lines, p.config?.lines || {}); out.config.lineFormat = Object.assign(d.config.lineFormat, p.config?.lineFormat || {});
  out.items = p.items.filter(i => i && i.key && (CAT[i.key] || i.key.startsWith('inst') || SYMGEN(i.key))).map(i => Object.assign({rot:0, s:1, flip:false, tag:'', desc:''}, i));
  out.lines = p.lines.filter(l => l && Array.isArray(l.pts) && l.pts.length >= 2).map(l => Object.assign({type:'process', arrow:'none', des:{}, showLabel:true, cable:'', props:{}}, l));
  if (!Array.isArray(out.legend)) out.legend = []; if (!Array.isArray(out.notes)) out.notes = d.notes; if (!Array.isArray(out.revisions)) out.revisions = d.revisions;
  /* Equipment used to connect at the edges of the symbol's box rather than its outline. Ends saved on one of those old
     points move to the port of the same name, so older drawings no longer show pipes stopping short. */
  const byId = Object.fromEntries(out.items.map(i => [i.id, i]));
  for (const l of out.lines) for (const end of [l.a, l.b]) {
    const it = end && end.id && byId[end.id]; if (!it || isInst(it) || !Array.isArray(CAT[it.key]?.ports)) continue;
    const [vx, vy, vw, vh] = vbOf(it.key), old = {W:[vx, vy + vh / 2], E:[vx + vw, vy + vh / 2], N:[vx + vw / 2, vy], S:[vx + vw / 2, vy + vh]};
    const n = Object.keys(old).find(k => Math.abs(old[k][0] - end.px) < .01 && Math.abs(old[k][1] - end.py) < .01), q = n && S.ports(it).find(x => x.n === n);
    if (q && (q.px !== end.px || q.py !== end.py)) { end.px = q.px; end.py = q.py; }
  }
  return out;
};

/* ---------------- symbols, size and ports ---------------- */
const vbOf = key => (SYM[key] || SYMGEN(key) || {vb:'0 0 48 48'}).vb.split(/[ ,]+/).map(Number);
const isInst = it => it.key.startsWith('inst');
S.isInst = isInst;
S.catOf = it => isInst(it) ? {key:'inst', name:`Instrument ${it.inst?.letters || ''}`.trim(), role:'instrument', cls:'isa', cat:'Instruments'} : CAT[it.key] || {key:it.key, name:(SYM[it.key] || {}).label || it.key, role:'specialty', cls:'illus', cat:'Other'};
const roleOf = it => isInst(it) ? 'instrument' : S.catOf(it).role;
S.roleOf = roleOf;
function kOf(it) {                                   // drawing units per symbol viewBox unit
  if (isInst(it)) return 36 / 48;
  const [, , vw, vh] = vbOf(it.key), m = Math.max(vw, vh), r = roleOf(it);
  if (it.key === 'l_offpage') return 84 / 96;
  if (it.key === 'l_vendor') return 220 / 64;
  if (r === 'equipment') return (m >= 150 ? 140 : m >= 100 ? 110 : 90) / m;
  if (r === 'annotation') return 1;
  if (/^(v_|st_|r_)/.test(it.key)) return 42 / 48;
  return 42 / m;
}
S.box = it => {                                       // unrotated box (w, h) in drawing units
  if (it.key === 'a_text') { const t = String(it.text || 'TEXT'); return {w:Math.max(20, t.length * 6.2 * (it.s || 1)), h:14 * (it.s || 1)}; }
  if (it.key === 'a_cloud') return {w:it.w || 160, h:it.h || 90};
  const [, , vw, vh] = isInst(it) ? [0, 0, 48, 48] : vbOf(it.key), k = kOf(it) * (it.s || 1);
  return {w:vw * k, h:vh * k};
};
/* top of each powered actuator drawn by the valve generator: a controller's signal attaches there (port A) */
const ACT_TOP = {diaph:9, piston:6, spring:4, dbl:6, mov:6, hyd:6, eh:6, sol:6};
S.ports = it => {
  if (isInst(it)) return [['N', 24, 6], ['S', 24, 42], ['W', 6, 24], ['E', 42, 24]].map(p => ({n:p[0], px:p[1], py:p[2]}));
  if (it.key === 'a_text' || it.key === 'a_cloud') return [];
  const c = CAT[it.key], sym = SYM[it.key] || SYMGEN(it.key), [vx, vy, vw, vh] = vbOf(it.key);
  let ps;
  if (c && c.ports === 'stencil' && sym?.ports) ps = sym.ports.filter(p => p[0] !== 'center').map(p => { const f = c.portFix?.[p[0]]; return {n:p[0] || '·', px:f ? f[0] : p[1] * (vw - 4), py:f ? f[1] : p[2] * (vh - 4)}; });
  else if (c && Array.isArray(c.ports)) ps = c.ports.map(p => ({n:p[0], px:p[1], py:p[2]}));
  else ps = [['W', vx, vy + vh / 2], ['E', vx + vw, vy + vh / 2], ['N', vx + vw / 2, vy], ['S', vx + vw / 2, vy + vh]].map(p => ({n:p[0], px:p[1], py:p[2]}));
  const op = /^v_[a-z]+_([a-z]+)/.exec(it.key);
  if (op && ACT_TOP[op[1]] !== undefined && !ps.some(p => p.n === 'A')) ps.push({n:'A', px:24, py:ACT_TOP[op[1]]});
  return ps;
};
/* local viewBox coordinates -> world */
/* cosine and sine of a rotation, exact for quarter turns so connection points do not drift by rounding */
const cosSin = deg => { const q = ((deg || 0) % 360 + 360) % 360; if (q % 90 === 0) return [[1, 0], [0, 1], [-1, 0], [0, -1]][q / 90]; const r = q * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; };
S.toWorld = (it, px, py) => {
  const [vx, vy, vw, vh] = isInst(it) ? [0, 0, 48, 48] : vbOf(it.key), k = kOf(it) * (it.s || 1);
  let lx = (px - vx - vw / 2) * k, ly = (py - vy - vh / 2) * k;
  if (it.flip) lx = -lx; const [c, s] = cosSin(it.rot);
  return [it.x + lx * c - ly * s, it.y + lx * s + ly * c];
};
S.toLocal = (it, x, y) => {
  const [vx, vy, vw, vh] = isInst(it) ? [0, 0, 48, 48] : vbOf(it.key), k = kOf(it) * (it.s || 1), [c, s] = cosSin(-(it.rot || 0));
  const dx = x - it.x, dy = y - it.y; let lx = dx * c - dy * s, ly = dx * s + dy * c;
  if (it.flip) lx = -lx; return [lx / k + vx + vw / 2, ly / k + vy + vh / 2];
};
S.bbox = it => { const b = S.box(it), r = Math.abs(((it.rot || 0) % 180)) === 90; const w = r ? b.h : b.w, h = r ? b.w : b.h; return {x:it.x - w / 2, y:it.y - h / 2, w, h}; };

/* ---------------- line geometry ---------------- */
const segs = pts => pts.slice(1).map((p, i) => [pts[i], p]);
S.segs = segs;
const projSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1; let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L; t = Math.max(0, Math.min(1, t)); return {t, x:a[0] + t * dx, y:a[1] + t * dy, d:Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)}; };
S.projSeg = projSeg;
S.endPoint = (doc, end) => {
  if (!end) return null;
  if (end.id) { const it = doc.items.find(i => i.id === end.id); return it ? S.toWorld(it, end.px, end.py) : null; }
  if (end.line) { const l = doc.lines.find(x => x.id === end.line); if (!l) return null; const s = segs(l.pts)[Math.min(end.seg, l.pts.length - 2)]; if (!s) return null; return [s[0][0] + (s[1][0] - s[0][0]) * end.t, s[0][1] + (s[1][1] - s[0][1]) * end.t]; }
  return null;
};
/* ---------------- what a line joins, and the line type that follows from it ----------------
   An instrument meets the process through an instrument process connection (thin solid line); signals run between
   instruments, controllers, logic and actuators, with an arrow; two functions inside the control system are joined by a
   software or data link, because no wire runs between them. */
S.endKind = (doc, e) => {
  if (!e) return 'free';
  if (e.line) { const l = doc.lines.find(x => x.id === e.line); return !l ? 'free' : LT[l.type]?.cat === 'signal' ? 'signal' : l.type === 'procconn' ? 'conn' : 'process'; }
  const it = doc.items.find(i => i.id === e.id); if (!it || it.key === 'a_text' || it.key === 'a_cloud') return 'free';
  if (isInst(it)) {
    const i = it.inst || {}, L = i.letters || '';
    if (i.shape === 'interlock') return 'logic';
    if (['shared', 'computer', 'plc'].includes(i.shape) && i.loc !== 'field') return 'function';
    if (/(E|W)$/.test(L)) return 'element';
    /* a field instrument that reads a process variable (transmitter, gauge, switch, local indicator or controller) */
    return i.loc === 'field' && /^[A-GIJL-TVW]/.test(L) && /[TGISRC]/.test(L.slice(1)) ? 'sensor' : 'device';
  }
  if (portNameAt(it, e.px, e.py) === 'A') return 'actuator';
  const r = roleOf(it);
  return r === 'primary' ? 'element' : r === 'equipment' ? 'equipment' : 'process';
};
/** The line type a connection from a to b should be drawn with, when the type given cannot be right: {type, why}. */
S.lineTypeFor = (doc, type, a, b) => {
  const cat = LT[type]?.cat, k = [S.endKind(doc, a), S.endKind(doc, b)], has = (...x) => k.some(v => x.includes(v));
  if (cat === 'signal' && has('sensor') && has('equipment', 'process', 'element', 'conn')) return {type:'procconn', why:'a measuring instrument meets the process through an instrument process connection (thin solid line), not a signal'};
  if (cat === 'pipe' && type !== 'procconn' && has('sensor', 'device', 'function', 'logic')) return {type:'procconn', why:'a pipe does not run into an instrument: it meets the process through an instrument process connection'};
  if (type === 'procconn' && k.every(v => ['sensor', 'device', 'function', 'logic', 'actuator', 'signal'].includes(v))) return {type:'electric', why:'instruments exchange a signal, not process fluid'};
  if (type === 'electric' && k[0] === 'function' && k[1] === 'function') return {type:'data', why:'two functions inside the control system are joined by a software link (line with small circles), not a wire'};
  return null;
};
/* ---------------- connection directions and orthogonal routing ---------------- */
/* Every connection has an outward direction: a pipe leaves a valve's west port heading west, a transmitter's top port
   heading up. Routes start and finish along those directions and keep clear of the symbols they join. */
const NAMED_DIR = {W:[-1, 0], E:[1, 0], N:[0, -1], S:[0, 1], A:[0, -1]};
const portNameAt = (it, px, py) => (S.ports(it).find(p => Math.abs(p.px - px) < .01 && Math.abs(p.py - py) < .01) || {}).n;
S.dirAt = (it, px, py) => {
  const n = CAT[it.key]?.ports === 'stencil' ? null : portNameAt(it, px, py); /* draw.io stencil port names are not reliable: use where the point is */
  let d = n ? NAMED_DIR[n] || (/^[NSWE]\d+$/.test(n) ? NAMED_DIR[n[0]] : null) : null;
  if (!d) { const [vx, vy, vw, vh] = isInst(it) ? [0, 0, 48, 48] : vbOf(it.key), rx = (px - vx - vw / 2) / (vw / 2), ry = (py - vy - vh / 2) / (vh / 2); d = Math.abs(rx) >= Math.abs(ry) ? [rx < 0 ? -1 : 1, 0] : [0, ry < 0 ? -1 : 1]; }
  let [dx, dy] = d; if (it.flip && !isInst(it)) dx = -dx;
  const q = isInst(it) ? 0 : Math.round(((it.rot || 0) % 360 + 360) % 360 / 90) % 4;
  for (let i = 0; i < q; i++) [dx, dy] = [-dy, dx];
  return [dx || 0, dy || 0];
};
/** outward direction at a line end: the port's direction, or square off a tee towards `toward`; null for a free end */
S.endDir = (doc, end, toward) => {
  if (!end) return null;
  if (end.id) { const it = doc.items.find(i => i.id === end.id); return it && it.key !== 'a_text' && it.key !== 'a_cloud' ? S.dirAt(it, end.px, end.py) : null; }
  if (end.line) {
    const l = doc.lines.find(x => x.id === end.line), s = l && segs(l.pts)[Math.min(end.seg, l.pts.length - 2)]; if (!s) return null;
    const p = S.endPoint(doc, end), hz = Math.abs(s[1][0] - s[0][0]) >= Math.abs(s[1][1] - s[0][1]);
    return hz ? [0, toward && toward[1] < p[1] ? -1 : 1] : [toward && toward[0] < p[0] ? -1 : 1, 0];
  }
  return null;
};
S.endBox = (doc, end) => { const it = end?.id && doc.items.find(i => i.id === end.id); return it && it.key !== 'a_text' && it.key !== 'a_cloud' ? S.bbox(it) : null; };
const EPS = .5;
const dirOf = (p, q) => Math.abs(p[0] - q[0]) < EPS ? [0, Math.sign(q[1] - p[1])] : Math.abs(p[1] - q[1]) < EPS ? [Math.sign(q[0] - p[0]), 0] : null;
/** drop repeated points and merge straight runs */
const cleanPts = pts => {
  const out = [];
  pts.forEach(p => { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > .01) out.push([p[0], p[1]]); });
  for (let i = out.length - 2; i > 0; i--) { const a = out[i - 1], b = out[i], c = out[i + 1]; if ((Math.abs(a[0] - b[0]) < EPS && Math.abs(b[0] - c[0]) < EPS) || (Math.abs(a[1] - b[1]) < EPS && Math.abs(b[1] - c[1]) < EPS)) out.splice(i, 1); }
  return out;
};
S.cleanPts = cleanPts;
/** does the axis-aligned segment p–q pass through the inside of box b (grown by pad)? Touching an edge does not count. */
const hitsBox = (p, q, b, pad = 0) => Math.max(p[0], q[0]) > b.x - pad + .01 && Math.min(p[0], q[0]) < b.x + b.w + pad - .01 && Math.max(p[1], q[1]) > b.y - pad + .01 && Math.min(p[1], q[1]) < b.y + b.h + pad - .01;
/** Orthogonal route from a (leaving along da) to b (arriving against db, the outward direction at b). da or db may be
    null for a free end. boxA and boxB are the symbols at each end: the route leaves them straight and does not cut back
    through them. Candidate L, Z and U shapes are scored by length, bends and any symbol in `obstacles` they cross. */
S.route = (a, da, b, db, o = {}) => {
  const g = o.grid || 10, m = o.margin ?? 8, boxA = o.boxA, boxB = o.boxB, obs = o.obstacles || [], keep = o.keep || [];
  const out = (p, d, box) => { if (!d) return p; let t = m; if (box) t += Math.max(0, d[0] > 0 ? box.x + box.w - p[0] : d[0] < 0 ? p[0] - box.x : d[1] > 0 ? box.y + box.h - p[1] : p[1] - box.y); return [p[0] + d[0] * t, p[1] + d[1] * t]; };
  const A1 = out(a, da, boxA), B1 = out(b, db, boxB), sn = v => Math.round(v / g) * g;
  const xs = new Set([A1[0], B1[0]]), ys = new Set([A1[1], B1[1]]);
  const mid = (u, v, set) => { const c = (u + v) / 2, s = sn(c); set.add(Math.abs(u - v) > 2 * g && s > Math.min(u, v) && s < Math.max(u, v) ? s : c); };
  mid(A1[0], B1[0], xs); mid(A1[1], B1[1], ys);
  const bxs = [boxA, boxB].filter(Boolean);
  if (bxs.length) {
    xs.add(Math.floor((Math.min(...bxs.map(q => q.x)) - m) / g) * g); xs.add(Math.ceil((Math.max(...bxs.map(q => q.x + q.w)) + m) / g) * g);
    ys.add(Math.floor((Math.min(...bxs.map(q => q.y)) - m) / g) * g); ys.add(Math.ceil((Math.max(...bxs.map(q => q.y + q.h)) + m) / g) * g);
  }
  const cands = [[A1, B1], [A1, [B1[0], A1[1]], B1], [A1, [A1[0], B1[1]], B1]];
  xs.forEach(x => cands.push([A1, [x, A1[1]], [x, B1[1]], B1]));
  ys.forEach(y => cands.push([A1, [A1[0], y], [B1[0], y], B1]));
  xs.forEach(x => ys.forEach(y => { cands.push([A1, [A1[0], y], [x, y], [x, B1[1]], B1]); cands.push([A1, [x, A1[1]], [x, y], [B1[0], y], B1]); }));
  const nd = db ? [-db[0], -db[1]] : null; let best = null;
  for (const c of cands) {
    const raw = [a, ...c, b].filter((p, i, arr) => !i || Math.hypot(p[0] - arr[i - 1][0], p[1] - arr[i - 1][1]) > .01);
    if (raw.length < 2) continue;
    let ok = true, prev = null, len = 0;
    for (let i = 1; i < raw.length; i++) { const d = dirOf(raw[i - 1], raw[i]); if (!d || (prev && d[0] === -prev[0] && d[1] === -prev[1])) { ok = false; break; } prev = d; len += Math.abs(raw[i][0] - raw[i - 1][0]) + Math.abs(raw[i][1] - raw[i - 1][1]); }
    if (!ok) continue;
    const p = cleanPts(raw);
    if (da) { const d = dirOf(p[0], p[1]); if (!d || d[0] !== da[0] || d[1] !== da[1]) continue; }
    if (nd) { const d = dirOf(p[p.length - 2], p[p.length - 1]); if (!d || d[0] !== nd[0] || d[1] !== nd[1]) continue; }
    let pen = 0;
    for (let i = 1; i < p.length; i++) {
      const s0 = p[i - 1], s1 = p[i];
      if (boxA && i > 1 && hitsBox(s0, s1, boxA)) pen += 1e4;
      if (boxB && i < p.length - 1 && hitsBox(s0, s1, boxB)) pen += 1e4;
      obs.forEach(q => { if (hitsBox(s0, s1, q)) pen += 400; });
    }
    for (let i = 1; i < p.length - 1; i++) pen += (Math.abs(p[i][0] / g - Math.round(p[i][0] / g)) > .01 ? 1 : 0) + (Math.abs(p[i][1] / g - Math.round(p[i][1] / g)) > .01 ? 1 : 0); // prefer bends on the grid
    keep.forEach(k => { if (!segs(p).some(([s0, s1]) => projSeg(k, s0, s1).d < .5 && Math.min(Math.hypot(k[0] - s0[0], k[1] - s0[1]), Math.hypot(k[0] - s1[0], k[1] - s1[1])) >= 10)) pen += 60; }); // prefer routes that keep tees where they are, clear of bends
    const score = len + (p.length - 2) * 25 + pen;
    if (!best || score < best.score) best = {score, p};
  }
  return best ? best.p : cleanPts([a, [b[0], a[1]], b]);
};
/** route a line between its two ends (attached ends follow their symbols; a free end stays where it is) */
S.autoRoute = (doc, l, keep = []) => {
  const n = l.pts.length, pa = S.endPoint(doc, l.a) || l.pts[0], pb = S.endPoint(doc, l.b) || l.pts[n - 1], ends = new Set([l.a?.id, l.b?.id]);
  const obstacles = doc.items.filter(i => !ends.has(i.id) && i.key !== 'a_text' && i.key !== 'a_cloud').map(S.bbox);
  l.pts = S.route(pa, S.endDir(doc, l.a, pb), pb, S.endDir(doc, l.b, pa), {boxA:S.endBox(doc, l.a), boxB:S.endBox(doc, l.b), grid:doc.config.grid || 10, obstacles, keep});
  return l;
};
/* tees (line ends attached part-way along another line) are kept at the same place when that line changes shape */
const clampT = t => Math.min(.98, Math.max(.02, t));
const projectOnto = (pts, p) => { let best = null; segs(pts).forEach(([a, b], seg) => { const q = projSeg(p, a, b); if (!best || q.d < best.d) best = {seg, t:q.t, d:q.d}; }); return best; };
const pointOn = (pts, e) => { const s = segs(pts)[Math.min(e.seg, pts.length - 2)]; return s && [s[0][0] + (s[1][0] - s[0][0]) * e.t, s[0][1] + (s[1][1] - s[0][1]) * e.t]; };
/* a tee that lands near a bend is moved along its run, so a branch never starts on a corner */
const offCorner = (pts, q) => { const s = segs(pts)[q.seg], L = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]) || 1, m = Math.min(15, L / 2) / L; return Math.min(1 - m, Math.max(m, q.t)); };
const retargetTees = (doc, l, oldPts) => doc.lines.forEach(m => ['a', 'b'].forEach(w => {
  const e = m[w]; if (!e || e.line !== l.id) return; const p = pointOn(oldPts, e); if (!p) return; const q = projectOnto(l.pts, p); if (q) { e.seg = q.seg; e.t = q.d > .5 ? offCorner(l.pts, q) : clampT(q.t); }
}));
const teePoints = (doc, l, pts) => { const out = []; doc.lines.forEach(m => ['a', 'b'].forEach(w => { const e = m[w]; if (e?.line === l.id) { const p = pointOn(pts, e); if (p) out.push(p); } })); return out; };
S.retargetTees = retargetTees;
/* keep attached ends on their ports. Lines routed automatically are re-routed when an end moves; lines the user shaped
   by hand keep their bends, with the neighbouring segment kept orthogonal by moving interior vertices only. */
S.resolve = doc => {
  for (let pass = 0; pass < 3; pass++) doc.lines.forEach(l => {
    const old = l.pts.map(p => [p[0], p[1]]); let moved = false;
    ['a', 'b'].forEach(w => {
      const e = l[w]; if (!e) return; const np = S.endPoint(doc, e); if (!np) { l[w] = null; return; }
      const n = l.pts.length, i = w === 'a' ? 0 : n - 1, j = w === 'a' ? 1 : n - 2, cur = l.pts[i];
      if (Math.abs(cur[0] - np[0]) < .01 && Math.abs(cur[1] - np[1]) < .01) return;
      moved = true;
      if (!l.auto && n > 2 && j > 0 && j < n - 1) { const nb = l.pts[j]; if (Math.abs(cur[1] - nb[1]) < .5) nb[1] = np[1]; else if (Math.abs(cur[0] - nb[0]) < .5) nb[0] = np[0]; }
      l.pts[i] = [np[0], np[1]];
    });
    if (moved && l.auto && doc.config.ortho) S.autoRoute(doc, l, teePoints(doc, l, old));
    else if (l.pts.length === 2) { const [p, q] = l.pts; if (Math.abs(p[0] - q[0]) > .5 && Math.abs(p[1] - q[1]) > .5 && doc.config.ortho) l.pts.splice(1, 0, [q[0], p[1]]); }
    if (l.pts.length !== old.length || (moved && l.auto)) retargetTees(doc, l, old);
  });
};

/* ---------------- inline symbols: drop one on a pipe to insert it; delete it and the pipe joins up again ---------------- */
S.inlinePorts = it => {
  if (!it || isInst(it) || ['equipment', 'instrument', 'annotation', 'connector'].includes(roleOf(it))) return null;
  const ps = S.ports(it), w = ps.find(p => p.n === 'W'), e = ps.find(p => p.n === 'E');
  return w && e && Math.abs(w.py - e.py) < .01 ? [w, e] : null;
};
/** the straight pipe segment nearest p, within R */
S.pipeNear = (doc, p, R) => {
  let best = null;
  doc.lines.forEach(l => { if (LT[l.type]?.cat !== 'pipe') return; segs(l.pts).forEach(([a, b], si) => { if (Math.abs(a[0] - b[0]) > .5 && Math.abs(a[1] - b[1]) > .5) return; const q = projSeg(p, a, b); if (q.d < R && (!best || q.d < best.d)) best = {l, si, q:[q.x, q.y], d:q.d}; }); });
  return best;
};
/** Put an inline symbol (valve, fitting, flow element…) into a pipe: it turns to the pipe's direction with its west
    port upstream, sits on the pipe, and the pipe is split in two, both attached. False if it does not fit there. */
S.insertInline = (doc, it, hit, snap = true) => {
  const ports = S.inlinePorts(it); if (!ports) return false;
  const [w, e] = ports, l = hit.l, a = l.pts[hit.si], b = l.pts[hit.si + 1], hz = Math.abs(a[1] - b[1]) < .5, g = doc.config.grid || 10, keep = {x:it.x, y:it.y, rot:it.rot, flip:it.flip};
  it.rot = hz ? 0 : b[1] > a[1] ? 90 : 270; it.flip = hz && b[0] < a[0];
  it.x = 0; it.y = 0; const W0 = S.toWorld(it, w.px, w.py), E0 = S.toWorld(it, e.px, e.py);
  const k = hz ? 0 : 1, lo = Math.min(a[k], b[k]), hi = Math.max(a[k], b[k]), half = Math.abs(E0[k] - W0[k]) / 2;
  let c = hit.q[k]; if (snap) c = Math.round(c / g) * g;
  if (c - half < lo + 1 || c + half > hi - 1) c = hit.q[k];                     // keep the exact drop point if the grid point does not fit
  if (c - half < lo + 1 || c + half > hi - 1) { Object.assign(it, keep); return false; }
  const q = hz ? [c, a[1]] : [a[0], c]; it.x = q[0] - (W0[0] + E0[0]) / 2; it.y = q[1] - (W0[1] + E0[1]) / 2;
  const W = S.toWorld(it, w.px, w.py), E = S.toWorld(it, e.px, e.py), old = l.pts.map(p => [p[0], p[1]]), dn = clone(l);
  dn.id = uid('l_');
  l.pts = cleanPts([...old.slice(0, hit.si + 1), W]); l.b = {id:it.id, px:w.px, py:w.py};
  dn.pts = cleanPts([E, ...old.slice(hit.si + 1)]); dn.a = {id:it.id, px:e.px, py:e.py};
  const longest = pts => Math.max(0, ...segs(pts).map(([p, r]) => Math.hypot(r[0] - p[0], r[1] - p[1])));
  const upKeeps = longest(l.pts) >= longest(dn.pts);                            // one line number and one flow arrow, on the longer part
  if (l.showLabel !== false) (upKeeps ? dn : l).showLabel = false;
  if (l.flowArrow) (upKeeps ? dn : l).flowArrow = false;
  doc.lines.splice(doc.lines.indexOf(l) + 1, 0, dn);
  doc.lines.forEach(m => ['a', 'b'].forEach(s => {
    const en = m[s]; if (!en || en.line !== l.id || m === l || m === dn) return; const p = pointOn(old, en); if (!p) return;
    const pu = projectOnto(l.pts, p), pd = projectOnto(dn.pts, p), [to, q2] = pu.d <= pd.d ? [l, pu] : [dn, pd];
    en.line = to.id; en.seg = q2.seg; en.t = clampT(q2.t);
  }));
  return true;
};
/** When an inline symbol is deleted, join the two pipes on its west and east ports back into one line, if they are
    the same line (same type and designation). Returns true when the pipe was joined. */
S.heal = (doc, it, gone = new Set()) => {
  const ports = S.inlinePorts(it); if (!ports) return false;
  const [w, e] = ports, at = (l, p) => ['a', 'b'].find(s => l[s]?.id === it.id && Math.abs(l[s].px - p.px) < .01 && Math.abs(l[s].py - p.py) < .01);
  const pick = p => doc.lines.filter(l => !gone.has(l.id) && LT[l.type]?.cat === 'pipe' && at(l, p));
  const lw = pick(w), le = pick(e); if (lw.length !== 1 || le.length !== 1 || lw[0] === le[0]) return false;
  const P = lw[0], Q = le[0]; if (P.type !== Q.type || JSON.stringify(P.des || {}) !== JSON.stringify(Q.des || {})) return false;
  const tees = []; doc.lines.forEach(m => ['a', 'b'].forEach(s => { const en = m[s]; if (en && (en.line === P.id || en.line === Q.id)) tees.push([en, S.endPoint(doc, en)]); }));
  if (at(P, w) === 'a') { P.pts.reverse(); [P.a, P.b] = [P.b, P.a]; }            // P now ends at the symbol…
  if (at(Q, e) === 'b') { Q.pts.reverse(); [Q.a, Q.b] = [Q.b, Q.a]; }            // …and Q starts there
  const pa = P.pts[P.pts.length - 1], pb = Q.pts[0], bridge = Math.abs(pa[0] - pb[0]) > .5 && Math.abs(pa[1] - pb[1]) > .5 ? [[pb[0], pa[1]]] : [];
  P.pts = cleanPts([...P.pts, ...bridge, ...Q.pts]); P.b = Q.b;
  P.showLabel = P.showLabel !== false || Q.showLabel !== false; P.flowArrow = !!(P.flowArrow || Q.flowArrow); P.auto = !!(P.auto && Q.auto);
  doc.lines.splice(doc.lines.indexOf(Q), 1);
  tees.forEach(([en, p]) => { if (!p) return; const q = projectOnto(P.pts, p); en.line = P.id; en.seg = q.seg; en.t = clampT(q.t); });
  return true;
};
/** reverse a line's direction; tees on it keep their place */
S.reverseLine = (doc, l) => {
  const n = l.pts.length; l.pts.reverse(); [l.a, l.b] = [l.b, l.a];
  doc.lines.forEach(m => ['a', 'b'].forEach(s => { const en = m[s]; if (en?.line === l.id) { en.seg = n - 2 - Math.min(en.seg, n - 2); en.t = 1 - en.t; } }));
};
/* polyline offset for double lines (mitred joins) */
function offsetPoly(pts, d) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[i - 1], b = pts[i + 1];
    const n1 = a ? norm(a, p) : null, n2 = b ? norm(p, b) : null;
    if (!n1) out.push([p[0] + n2[0] * d, p[1] + n2[1] * d]); else if (!n2) out.push([p[0] + n1[0] * d, p[1] + n1[1] * d]);
    else { const mx = n1[0] + n2[0], my = n1[1] + n2[1], ml = Math.hypot(mx, my) || 1, dot = (mx / ml) * n1[0] + (my / ml) * n1[1] || 1; out.push([p[0] + mx / ml * d / dot, p[1] + my / ml * d / dot]); }
  }
  return out;
}
const norm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
S.offsetPoly = offsetPoly;

/* ---------------- tags ---------------- */
const tagFull = (doc, it) => { const sep = doc.config.tag.sep ?? '-'; if (isInst(it) || it.letters !== undefined) { const L = isInst(it) ? it.inst.letters : it.letters, n = isInst(it) ? it.inst.loop : it.loop, sf = isInst(it) ? it.inst.suffix : it.suffix; return (L || '') + (n ? sep + n : '') + (sf || ''); } return it.tag || ''; };
S.tag = tagFull;
const loopNums = doc => doc.items.map(i => isInst(i) ? i.inst.loop : i.loop).filter(Boolean);
/* next loop number by the configured scheme: sequential, area/unit-based or line-based */
S.nextLoop = (doc, it) => {
  const t = doc.config.tag, digits = +t.digits || 3, used = new Set(loopNums(doc).map(String));
  if (t.scheme === 'line') {
    const l = it ? S.linkedLine(doc, it) : null; const v = l ? (l.des || {})[t.lineField || 'seq'] : '';
    return v ? String(v) : '';
  }
  if (t.scheme === 'sequential') { let n = +t.start || 1; while (used.has(String(n).padStart(digits, '0'))) n++; return String(n).padStart(digits, '0'); }
  const area = String(t.area || '1'), w = Math.max(1, digits - area.length); let n = +t.start || 1;
  const fmt = k => area + String(k).padStart(w, '0'); while (used.has(fmt(n))) n++; return fmt(n);
};
S.linkedLine = (doc, it) => doc.lines.find(l => (l.a?.id === it.id || l.b?.id === it.id) && LT[l.type]?.cat === 'pipe' && l.type !== 'procconn')
  || (() => { const pc = doc.lines.find(l => l.type === 'procconn' && (l.a?.id === it.id || l.b?.id === it.id)); if (!pc) return null; const o = pc.a?.id === it.id ? pc.b : pc.a; return o?.line ? doc.lines.find(l => l.id === o.line) : o?.id ? doc.lines.find(l => LT[l.type]?.cat === 'pipe' && l.type !== 'procconn' && (l.a?.id === o.id || l.b?.id === o.id)) : null; })();
S.nextEquipTag = (doc, prefix) => { const area = String(doc.config.tag.area || '1'); let n = 1; const used = new Set(doc.items.map(i => i.tag)); const f = k => `${prefix}-${area}${String(k).padStart(2, '0')}`; while (used.has(f(n))) n++; return f(n); };
S.decode = letters => A.decoder.decode(`${letters}-1`);

/* ---------------- line designation ---------------- */
S.lineNumber = (doc, l) => {
  const f = doc.config.lineFormat, d = l.des || {}, parts = [];
  f.fields.forEach(k => { let v = d[k]; if (v === undefined || v === null || String(v).trim() === '') return; v = String(v).trim(); if (k === 'size' && f.inchMark && /^[\d./\s½¼¾]+$/.test(v)) v += '"'; parts.push(v); });
  return parts.join(f.sep ?? '-');
};
S.nextSeq = (doc, type) => {
  const f = doc.config.lineFormat, seqs = doc.lines.map(l => (l.des || {}).seq).filter(Boolean).map(String);
  if (f.seqStyle === 'letter') { const toN = s => s.split('').reduce((a, c) => a * 26 + (c.charCodeAt(0) - 64), 0), toS = n => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
    const max = seqs.filter(s => /^[A-Z]+$/.test(s)).map(toN).reduce((a, b) => Math.max(a, b), 0); return toS(max + 1); }
  const nums = seqs.filter(s => /^\d+$/.test(s)).map(Number); const start = type === 'utility' ? 2001 : 1001;
  return String(nums.length ? Math.max(...nums) + 1 : start);
};
/* parse a typed line number back into fields using the active format (used by the decoder panel and checks) */
S.parseLineNumber = (doc, str) => {
  const f = doc.config.lineFormat, parts = String(str).trim().split(f.sep || '-').filter(x => x !== '');
  const res = {}, opt = new Set(['ins', 'extra', 'area']);
  const need = f.fields.filter(k => !opt.has(k)).length;
  if (parts.length < need || parts.length > f.fields.length) return {ok:false, msg:`Expected ${need}–${f.fields.length} segments in the format ${f.fields.map(k => '[' + D.studioFields[k] + ']').join(f.sep)}, found ${parts.length}.`};
  let skip = f.fields.length - parts.length; let pi = 0;
  f.fields.forEach(k => { if (skip > 0 && opt.has(k) && k !== 'area') { skip--; return; } res[k] = (parts[pi++] || '').replace(/"$/, ''); });
  return {ok:true, des:res};
};

/* ---------------- rendering ---------------- */
const PAPER = 'style="fill:var(--paper,#fff)"';
const TX = (x, y, t, fs, a = 'middle', w = 600, extra = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs}" text-anchor="${a}" font-weight="${w}" ${extra}>${esc(t)}</text>`;
S.instBody = (inst, plc) => {
  const sh = inst.shape || 'discrete', loc = inst.loc || 'field'; let s = '';
  if (sh === 'discrete') s += `<circle cx="24" cy="24" r="18" ${PAPER}/>`;
  if (sh === 'shared') s += `<rect x="6" y="6" width="36" height="36" ${PAPER}/><circle cx="24" cy="24" r="18"/>`;
  if (sh === 'computer') s += `<path d="M5 24 L14.5 7.5 H33.5 L43 24 L33.5 40.5 H14.5 Z" ${PAPER}/>`;
  if (sh === 'plc') s += `<rect x="6" y="6" width="36" height="36" ${PAPER}/>` + (plc === 'triangle' ? `<path d="M8 40 L24 8 L40 40 Z"/>` : `<path d="M24 6 L42 24 L24 42 L6 24 Z"/>`);
  if (sh === 'interlock') s += `<path d="M24 3 L45 24 L24 45 L3 24 Z" ${PAPER}/>`;
  const x1 = sh === 'interlock' ? 13.5 : sh === 'plc' ? 13 : 6, x2 = 48 - x1;
  if (loc === 'primary') s += `<path d="M${x1} 24 H${x2}"/>`;
  if (loc === 'aux') s += `<path d="M${x1} 22.4 H${x2} M${x1} 25.6 H${x2}"/>`;
  if (loc === 'behind') s += `<path d="M${x1} 24 H${x2}" stroke-dasharray="3 2"/>`;
  if (loc === 'auxbehind') s += `<path d="M${x1} 22.4 H${x2} M${x1} 25.6 H${x2}" stroke-dasharray="3 2"/>`;
  const L = inst.letters || '', N = (inst.loop || '') + (inst.suffix || ''), fs = L.length >= 4 ? 8.2 : L.length === 3 ? 9.6 : 11;
  const ly = loc === 'field' ? 22 : 20.5, ny = loc === 'field' ? 33.5 : 35;
  s += `<g stroke="none" fill="currentColor" font-family="IBM Plex Sans Condensed,Arial Narrow,Arial,sans-serif">${TX(24, ly, L, fs, 'middle', 700)}${N ? TX(24, ny, N, N.length > 5 ? 6.8 : 8, 'middle', 600) : ''}</g>`;
  return s;
};
S.locNames = {field:'Field-mounted (no line)', primary:'Primary location, operator-accessible (single solid line)', aux:'Auxiliary location, operator-accessible (double line)', behind:'Primary location, behind panel / not normally accessible (dashed line)', auxbehind:'Auxiliary location, not normally accessible (double dashed line)'};
S.shapeNames = {discrete:'Discrete instrument (circle)', shared:'Shared display / shared control (circle in square)', computer:'Computer function (hexagon)', plc:'Programmable logic control (diamond in square)', interlock:'Interlock / binary logic (diamond)'};
function symMarkup(it, doc) {
  if (isInst(it)) return `<g transform="scale(0.75) translate(-24 -24)" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round">${S.instBody(it.inst, doc.config.plc)}</g>`;
  if (it.key === 'a_text') return '';
  if (it.key === 'a_cloud') { const b = S.box(it); return cloudPath(-b.w / 2, -b.h / 2, b.w, b.h); }
  const b = S.box(it); const s = SYM[it.key] || SYMGEN(it.key); if (!s) return '';
  return `<svg x="${(-b.w / 2).toFixed(2)}" y="${(-b.h / 2).toFixed(2)}" width="${b.w.toFixed(2)}" height="${b.h.toFixed(2)}" viewBox="${s.vb}" overflow="visible">${s.body}</svg>`;
}
function cloudPath(x, y, w, h) {
  const r = 9; const nx = Math.max(2, Math.round(w / (r * 1.8))), ny = Math.max(2, Math.round(h / (r * 1.8)));
  let d = `M${x} ${y}`; const arc = (x2, y2) => d += ` A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  for (let i = 1; i <= nx; i++) arc(x + w * i / nx, y); for (let i = 1; i <= ny; i++) arc(x + w, y + h * i / ny);
  for (let i = nx - 1; i >= 0; i--) arc(x + w * i / nx, y + h); for (let i = ny - 1; i >= 0; i--) arc(x, y + h * i / ny);
  return `<path d="${d} Z" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
}
/* ---------------- label placement ---------------- */
/* Tags and line numbers go where they clear lines, symbols and other labels: a valve's tag moves beside its actuator
   when a signal arrives from above, a tank's tag moves above it when its outlet leaves from the bottom, a line number
   moves along its pipe away from tappings. A position chosen in Properties is always kept. */
const textW = (t, fs) => String(t).length * fs * .58 + 2;
const labelRows = (it, doc) => { const r = roleOf(it), t = tagFull(doc, it), rows = []; if (t) rows.push([t, r === 'equipment' ? 11 : 9, 700]); if (r === 'equipment' && it.desc) rows.push([it.desc.toUpperCase(), 8, 500]); return rows; };
const labelSpots = it => { const r = roleOf(it), q = Math.round(((it.rot || 0) % 360 + 360) % 360 / 90) % 4; return r === 'equipment' ? ['below', 'above', 'right', 'left'] : q % 2 ? ['right', 'left', 'above', 'below'] : ['above', 'upright', 'below', 'right', 'left']; };
const labelAt = (it, pos, rows) => {
  const b = S.bbox(it), lh = 12, n = rows.length; let x = it.x, y, a = 'middle';
  if (pos === 'below') y = b.y + b.h + 11; else if (pos === 'above') y = b.y - 4 - (n - 1) * lh;
  else if (pos === 'left') { x = b.x - 5; a = 'end'; y = it.y + 3 - (n - 1) * lh / 2; }
  else if (pos === 'upright') { x = it.x + b.w * .3; a = 'start'; y = b.y + 14; }
  else { x = b.x + b.w + 5; a = 'start'; y = it.y + 3 - (n - 1) * lh / 2; }
  const w = Math.max(...rows.map(r => textW(r[0], r[1]))), x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x;
  return {x, y, a, rows, box:{x:x0, y:y - rows[0][1] * .85, w, h:(n - 1) * lh + rows[0][1]}};
};
S.labelPlan = doc => {
  const plan = {items:{}, lines:{}}, all = doc.lines.map(l => ({id:l.id, s:segs(l.pts)})), syms = doc.items.filter(i => i.key !== 'a_text' && i.key !== 'a_cloud').map(i => ({id:i.id, b:S.bbox(i)})), taken = [];
  const area = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  /* 0 when the label is clear; otherwise a penalty for each line it sits on and for the area it covers of symbols and other labels */
  const cost = (box, ownItem, ownLine, ownSeg) => all.reduce((c, {id, s}) => c + s.filter(([p, q], k) => !(id === ownLine && k === ownSeg) && hitsBox(p, q, box, 1.5)).length * 40, 0)
    + syms.reduce((c, o) => c + (o.id === ownItem ? 0 : area(box, o.b) * .3), 0) + taken.reduce((c, t) => c + area(box, t), 0);
  const best = cands => cands.reduce((m, c) => !m || c.cost < m.cost ? c : m, null);
  doc.items.forEach(it => {
    if (isInst(it) || roleOf(it) === 'annotation') return; const rows = labelRows(it, doc); if (!rows.length) return;
    const pick = it.tagPos ? labelAt(it, it.tagPos, rows) : (labelSpots(it).map(s => labelAt(it, s, rows)).find(L => (L.cost = cost(L.box, it.id, null, -1)) === 0) || best(labelSpots(it).map(s => Object.assign(labelAt(it, s, rows), {cost:cost(labelAt(it, s, rows).box, it.id, null, -1)}))));
    plan.items[it.id] = pick; taken.push(pick.box);
  });
  doc.lines.forEach(l => {
    const cat = LT[l.type]?.cat, txt = cat === 'pipe' && l.type !== 'procconn' ? S.lineNumber(doc, l) : l.cable || ''; if (!txt || l.showLabel === false) return;
    const fs0 = cat === 'pipe' ? 8.6 : 7.6;
    const ss = segs(l.pts).map((s, i) => ({s, i, L:Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1])})).filter(x => x.L >= 20).sort((x, y) => y.L - x.L);
    if (!ss.length || ss[0].L < 50) return;                                       // too short to carry a number (as before)
    /* a label beside segment x at fraction t, on one side (-1 above or left, 1 below or right), gap d from the line */
    const mk = (x, t, side, fs = fs0, d = 5) => {
      const w = textW(txt, fs), [a, b] = x.s, hz = Math.abs(a[1] - b[1]) < Math.abs(a[0] - b[0]), mx = a[0] + (b[0] - a[0]) * t + (l.labelDx || 0), my = a[1] + (b[1] - a[1]) * t + (l.labelDy || 0);
      if (hz) { const y = side < 0 ? my - d : my + d + fs * .8; return {hz, x:mx, y, txt, fs, seg:x.i, box:{x:mx - w / 2, y:y - fs * .8, w, h:fs}, fits:x.L - w > 8}; }
      const xx = side < 0 ? mx - d : mx + d + fs * .8; return {hz, x:xx, y:my, txt, fs, seg:x.i, box:{x:xx - fs * .8, y:my - w / 2, w:fs, h:w}, fits:x.L - w > 8};
    };
    let pick;
    if (l.labelDx || l.labelDy) pick = mk(ss[0], .5, -1);
    else {
      /* nearest the line at full size first; then a row further out; then a slightly smaller size for long numbers on short runs */
      const cands = [], tries = [[fs0, 5, 0], [fs0, 5 + fs0 + 3, 4], [fs0 * .85, 5, 8]];
      for (const [fs, d, extra] of tries) ss.slice(0, 4).forEach(x => [.5, .35, .65, .25, .75, .15, .85].forEach(t => [-1, 1].forEach(side => { const c = mk(x, t, side, fs, d); c.raw = cost(c.box, null, l.id, x.i) + (c.fits ? 0 : 30); c.cost = c.raw + extra; cands.push(c); })));
      pick = cands.find(c => c.raw === 0) || best(cands);            // the first clear spot in order of preference, else the least bad
    }
    plan.lines[l.id] = pick; taken.push(pick.box);
  });
  return plan;
};
function itemLabel(it, doc, plan) {
  const r = roleOf(it), b = S.bbox(it);
  if (isInst(it) || r === 'annotation') { if (it.key === 'a_text') return `<text class="st-note" x="${it.x}" y="${it.y + 4}" font-size="${(11 * (it.s || 1)).toFixed(1)}" text-anchor="middle">${esc(it.text || 'TEXT')}</text>`; if (it.key === 'a_cloud') return it.rev ? `<g class="st-revtri"><path d="M${b.x + b.w - 4} ${b.y - 18} l9 15 h-18 z" fill="none" stroke="currentColor" stroke-width="1.2"/>${TX(b.x + b.w - 4, b.y - 6, it.rev, 8)}</g>` : ''; return ''; }
  const rows = labelRows(it, doc); if (!rows.length) return '';
  const L = plan?.items?.[it.id] || labelAt(it, it.tagPos || (r === 'equipment' ? 'below' : 'above'), rows), lh = 12;
  return `<g class="st-lbl">${L.rows.map((q, i) => TX(L.x, L.y + i * lh, q[0], q[1], L.a, q[2])).join('')}</g>`;
}
function decorate(pts, st, arrow = 'none') {
  if (!st.marks) return ''; let s = '', acc = 14, run = 0;
  const total = segs(pts).reduce((n, [a, b]) => n + Math.hypot(b[0] - a[0], b[1] - a[1]), 0);
  const lo = ['start', 'both'].includes(arrow) ? 16 : 0, hi = total - (['end', 'both'].includes(arrow) ? 16 : 0);   // keep marks off the arrowheads
  segs(pts).forEach(([a, b]) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) return; const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy, ny = ux;
    for (let d = acc; d < L - 6; d += 30) { if (run + d < lo || run + d > hi) continue; const x = a[0] + ux * d, y = a[1] + uy * d;
      if (st.marks === 'slash') [-2.5, 2.5].forEach(o => { const bx = x + ux * o, by = y + uy * o; s += `<path d="M${bx - nx * 5 - ux * 2} ${by - ny * 5 - uy * 2} L${bx + nx * 5 + ux * 2} ${by + ny * 5 + uy * 2}"/>`; });
      if (st.marks === 'x') s += `<path d="M${x - 4 * ux - 4 * nx} ${y - 4 * uy - 4 * ny} l${8 * ux + 8 * nx} ${8 * uy + 8 * ny} M${x - 4 * ux + 4 * nx} ${y - 4 * uy + 4 * ny} l${8 * ux - 8 * nx} ${8 * uy - 8 * ny}"/>`;
      if (st.marks === 'L') s += `<path d="M${x - 7 * nx} ${y - 7 * ny} L${x} ${y} L${x + 6 * ux} ${y + 6 * uy}" />`;
      if (st.marks === 'o') s += `<circle cx="${x}" cy="${y}" r="3" ${PAPER}/>`;
    }
    run += L; acc = 14;
  });
  return `<g class="st-marks">${s}</g>`;
}
function arrowHead(p, q) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; const bx = q[0] - ux * 10, by = q[1] - uy * 10; return `<path class="st-arrow" d="M${q[0]} ${q[1]} L${bx - uy * 4.5} ${by + ux * 4.5} L${bx + uy * 4.5} ${by - ux * 4.5} Z" fill="currentColor" stroke="none"/>`; }
/* crossing hops: drawn on the later line where two pipe lines (or two signal lines) cross without a junction */
function hopsFor(doc, li) {
  const l = doc.lines[li], cat = LT[l.type]?.cat, hops = segs(l.pts).map(() => []);
  for (let j = 0; j < li; j++) { const m = doc.lines[j]; if (LT[m.type]?.cat !== cat) continue;
    segs(l.pts).forEach(([a, b], si) => segs(m.pts).forEach(([c, d]) => {
      const h1 = Math.abs(a[1] - b[1]) < .5, v2 = Math.abs(c[0] - d[0]) < .5, v1 = Math.abs(a[0] - b[0]) < .5, h2 = Math.abs(c[1] - d[1]) < .5;
      let x, y; if (h1 && v2) { x = c[0]; y = a[1]; } else if (v1 && h2) { x = a[0]; y = c[1]; } else return;
      const inside = (v, p, q) => v > Math.min(p, q) + 7 && v < Math.max(p, q) - 7;
      if ((h1 ? inside(x, a[0], b[0]) && inside(y, c[1], d[1]) : inside(y, a[1], b[1]) && inside(x, c[0], d[0]))) hops[si].push(h1 ? x : y);
    })); }
  return hops;
}
function linePath(pts, hops) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  segs(pts).forEach(([a, b], i) => {
    const hs = (hops && hops[i]) || [], hz = Math.abs(a[1] - b[1]) < .5, dir = hz ? Math.sign(b[0] - a[0]) : Math.sign(b[1] - a[1]);
    hs.sort((p, q) => (p - q) * dir).forEach(v => { if (hz) d += ` H${v - 5 * dir} A5 5 0 0 ${dir > 0 ? 1 : 0} ${v + 5 * dir} ${a[1]}`; else d += ` V${v - 5 * dir} A5 5 0 0 ${dir > 0 ? 0 : 1} ${a[0]} ${v + 5 * dir}`; });
    d += ` L${b[0]} ${b[1]}`;
  });
  return d;
}
function lineLabel(doc, l, plan) {
  const P = plan?.lines?.[l.id];
  if (P) return P.hz ? `<text class="st-lno" x="${P.x}" y="${P.y}" font-size="${P.fs}" text-anchor="middle">${esc(P.txt)}</text>` : `<text class="st-lno" x="${P.x}" y="${P.y}" font-size="${P.fs}" text-anchor="middle" transform="rotate(-90 ${P.x} ${P.y})">${esc(P.txt)}</text>`;
  if (plan) return '';
  const cat = LT[l.type]?.cat, txt = cat === 'pipe' && l.type !== 'procconn' ? S.lineNumber(doc, l) : l.cable || ''; if (!txt || l.showLabel === false) return '';
  let best = null; segs(l.pts).forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!best || L > best.L) best = {a, b, L}; });
  if (!best || best.L < 50) return ''; const hz = Math.abs(best.a[1] - best.b[1]) < Math.abs(best.a[0] - best.b[0]);
  const mx = (best.a[0] + best.b[0]) / 2 + (l.labelDx || 0), my = (best.a[1] + best.b[1]) / 2 + (l.labelDy || 0);
  const fs = cat === 'pipe' ? 8.6 : 7.6;
  return hz ? `<text class="st-lno" x="${mx}" y="${my - 5}" font-size="${fs}" text-anchor="middle">${esc(txt)}</text>` : `<text class="st-lno" x="${mx - 5}" y="${my}" font-size="${fs}" text-anchor="middle" transform="rotate(-90 ${mx - 5} ${my})">${esc(txt)}</text>`;
}
S.renderLine = (doc, l, li, plan) => {
  const st = doc.config.lines[l.type] || {w:1.2}, cat = LT[l.type]?.cat, hops = hopsFor(doc, li);
  let s = '';
  const dash = st.dash ? ` stroke-dasharray="${st.dash}"` : '';
  if (st.double) { const o1 = offsetPoly(l.pts, 2.6), o2 = offsetPoly(l.pts, -2.6); s += `<polyline points="${o1.map(p => p.join(',')).join(' ')}" class="st-pipe" stroke-width="${st.w}"${dash}/><polyline points="${o2.map(p => p.join(',')).join(' ')}" class="st-pipe" stroke-width="${st.w}"${dash}/>`; }
  else s += `<path d="${linePath(l.pts, hops)}" class="${cat === 'pipe' ? 'st-pipe' : 'st-sig'}" stroke-width="${st.w}"${dash}/>`;
  s += decorate(l.pts, st, l.arrow);
  const n = l.pts.length; if (l.arrow === 'end' || l.arrow === 'both') s += arrowHead(l.pts[n - 2], l.pts[n - 1]); if (l.arrow === 'start' || l.arrow === 'both') s += arrowHead(l.pts[1], l.pts[0]);
  if (l.flowArrow) { let best = null; segs(l.pts).forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!best || L > best.L) best = {a, b, L}; }); if (best && best.L > 40) { const t = .3, m = [best.a[0] + (best.b[0] - best.a[0]) * t, best.a[1] + (best.b[1] - best.a[1]) * t]; s += arrowHead(best.a, m); } }
  ['a', 'b'].forEach(w => { if (l[w]?.line) { const p = l.pts[w === 'a' ? 0 : n - 1]; s += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="currentColor" stroke="none"/>`; } });
  s += lineLabel(doc, l, plan);
  s += `<polyline class="st-hit" points="${l.pts.map(p => p.join(',')).join(' ')}"/>`;
  return `<g class="st-line t-${l.type}" data-lid="${l.id}" data-layer="${cat === 'pipe' ? (l.type === 'utility' ? 'UTILITY' : 'PROCESS') : 'SIGNAL'}">${s}</g>`;
};
S.renderItem = (doc, it, plan) => {
  const b = S.box(it), role = roleOf(it);
  const tf = `translate(${it.x} ${it.y})${isInst(it) || it.key === 'a_text' ? '' : ` rotate(${it.rot || 0})${it.flip ? ' scale(-1 1)' : ''}`}`;
  return `<g class="st-item r-${role}" data-iid="${it.id}" data-layer="${role === 'instrument' ? 'INSTRUMENTS' : role === 'equipment' ? 'EQUIPMENT' : /valve|relief/.test(role) ? 'VALVES' : 'SYMBOLS'}"><g transform="${tf}">${symMarkup(it, doc)}<rect class="st-hit" x="${-b.w / 2 - 3}" y="${-b.h / 2 - 3}" width="${b.w + 6}" height="${b.h + 6}"/></g>${itemLabel(it, doc, plan)}</g>`;
};
S.renderDrawing = doc => { const plan = S.labelPlan(doc); return doc.lines.map((l, i) => S.renderLine(doc, l, i, plan)).join('') + doc.items.map(it => S.renderItem(doc, it, plan)).join(''); };

/* ---------------- sheet frame: border, zones, legend, notes, revisions, title block ---------------- */
S.legendEntries = doc => {
  const used = S.usedKeys(doc), set = new Set(doc.legend), out = [];
  [...set].forEach(k => out.push({k, used:used.has(k)}));
  return out;
};
S.usedKeys = doc => {
  const u = new Set();
  doc.items.forEach(it => { if (it.key === 'a_text' || it.key === 'a_cloud') return; u.add(isInst(it) ? `inst:${it.inst.shape || 'discrete'}:${it.inst.loc || 'field'}` : it.key); });
  doc.lines.forEach(l => u.add('line:' + l.type)); return u;
};
S.legendName = (doc, k) => {
  if (k.startsWith('line:')) { const t = LT[k.slice(5)]; return t ? t.name : k; }
  if (k.startsWith('inst:')) { const [, sh, loc] = k.split(':'); return `${(S.shapeNames[sh] || sh).replace(/ \(.*\)/, '')}, ${(S.locNames[loc] || loc).split(' (')[0].toLowerCase()}`; }
  return (CAT[k] || {}).name || (SYM[k] || {}).label || k;
};
S.legendCls = (doc, k) => k.startsWith('line:') ? 'Project line convention' : k.startsWith('inst:') ? 'ISA-5.1-style' : ({isa:'ISA-5.1-style', common:'Common practice', drawio:'draw.io stencil (Apache-2.0)', equinor:'Equinor symbol (MIT)', illus:'Illustrative / project-specific'})[(CAT[k] || {}).cls] || 'Illustrative';
S.legendSym = (doc, k, cx, cy, w = 40, h = 22) => {
  if (k.startsWith('line:')) { const l = {id:'lg', type:k.slice(5), pts:[[cx - w / 2, cy], [cx + w / 2, cy]], des:{}, showLabel:false, arrow:'none'}; const tmp = Object.assign({}, doc, {lines:[l]}); return S.renderLine(tmp, l, 0).replace(/<polyline class="st-hit"[^>]*\/>/, ''); }
  if (k.startsWith('inst:')) { const [, sh, loc] = k.split(':'); return `<g transform="translate(${cx - 12} ${cy - 12}) scale(0.5)" fill="none" stroke="currentColor" stroke-width="2">${S.instBody({shape:sh, loc, letters:'XX'}, doc.config.plc)}</g>`; }
  const s = SYM[k] || SYMGEN(k); if (!s) return ''; const [, , vw, vh] = s.vb.split(/[ ,]+/).map(Number), sc = Math.min(w / vw, h / vh);
  return `<svg x="${cx - vw * sc / 2}" y="${cy - vh * sc / 2}" width="${vw * sc}" height="${vh * sc}" viewBox="${s.vb}" overflow="visible">${s.body}</svg>`;
};
S.renderFrame = doc => {
  const W = SHEET.w, H = SHEET.h, m = doc.meta; let s = '';
  s += `<rect x="0" y="0" width="${W}" height="${H}" class="st-paper"/><rect x="10" y="10" width="${W - 20}" height="${H - 20}" class="st-frame" stroke-width="2"/><rect x="24" y="24" width="${W - 48}" height="${H - 48}" class="st-frame" stroke-width="1"/>`;
  for (let i = 0; i < 8; i++) { const x = 24 + (W - 48) / 8 * (i + .5); s += TX(x, 20, String(i + 1), 9, 'middle', 600, 'class="st-zone"') + TX(x, H - 13, String(i + 1), 9, 'middle', 600, 'class="st-zone"'); }
  'ABCDEF'.split('').forEach((c, i) => { const y = 24 + (H - 48) / 6 * (i + .5); s += TX(17, y + 3, c, 9, 'middle', 600, 'class="st-zone"') + TX(W - 17, y + 3, c, 9, 'middle', 600, 'class="st-zone"'); });
  const rx = 1262, rw = W - 24 - rx;
  // legend
  const ents = S.legendEntries(doc), ly = 24, lh = 640; s += `<g data-layer="LEGEND"><rect x="${rx}" y="${ly}" width="${rw}" height="${lh}" class="st-frame"/>${TX(rx + 10, ly + 18, 'LEGEND (PROJECT SYMBOLS USED ON THIS SHEET)', 10, 'start', 700)}<path d="M${rx} ${ly + 26} H${rx + rw}" class="st-frame"/>`;
  const cols = 2, cw = rw / cols, rows = Math.floor((lh - 46) / 24); ents.slice(0, rows * cols).forEach((e, i) => { const c = Math.floor(i / rows), r = i % rows, x = rx + c * cw, y = ly + 44 + r * 24;
    s += S.legendSym(doc, e.k, x + 26, y - 4, 38, 18) + TX(x + 52, y, S.legendName(doc, e.k).toUpperCase().slice(0, 34), 6.6, 'start', 500); });
  if (ents.length > rows * cols) s += TX(rx + 10, ly + lh - 8, `+${ents.length - rows * cols} MORE: SEE LEGEND REGISTER`, 7, 'start', 600);
  s += '</g>';
  // notes
  const ny = ly + lh + 8, nh = 206; s += `<g data-layer="NOTES"><rect x="${rx}" y="${ny}" width="${rw}" height="${nh}" class="st-frame"/>${TX(rx + 10, ny + 17, 'GENERAL NOTES', 10, 'start', 700)}<path d="M${rx} ${ny + 24} H${rx + rw}" class="st-frame"/>`;
  let yy = ny + 38; doc.notes.forEach((n, i) => { const words = String(n).toUpperCase().split(' '); let line = ''; const lines = []; words.forEach(w => { if ((line + ' ' + w).length > 66) { lines.push(line); line = w; } else line = line ? line + ' ' + w : w; }); lines.push(line);
    lines.forEach((t, j) => { if (yy < ny + nh - 6) s += TX(rx + (j ? 22 : 10), yy, (j ? '' : `${i + 1}. `) + t, 7, 'start', 500); yy += 10; }); yy += 2; });
  s += '</g>';
  // revisions
  const vy = ny + nh + 8, vh = 120, vc = [0, 32, 104, 270, 304, 338]; s += `<g data-layer="REVISIONS"><rect x="${rx}" y="${vy}" width="${rw}" height="${vh}" class="st-frame"/>`;
  ['REV', 'DATE', 'DESCRIPTION', 'BY', 'CHK', 'APP'].forEach((h, i) => s += TX(rx + vc[i] + 5, vy + 14, h, 7, 'start', 700)); s += `<path d="M${rx} ${vy + 20} H${rx + rw}" class="st-frame"/>`;
  doc.revisions.slice(-8).forEach((r, k) => r.forEach((c, i) => s += TX(rx + vc[i] + 5, vy + 32 + k * 11, String(c || '').toUpperCase().slice(0, i === 2 ? 30 : 10), 6.8, 'start', 500)));
  vc.slice(1).forEach(x => s += `<path d="M${rx + x} ${vy} V${vy + vh}" class="st-frame"/>`); s += '</g>';
  // title block
  const ty = vy + vh + 8, th = H - 24 - ty; s += `<g data-layer="TITLEBLOCK"><rect x="${rx}" y="${ty}" width="${rw}" height="${th}" class="st-frame" stroke-width="1.6"/>`;
  s += TX(rx + 8, ty + 12, 'PROJECT / CLIENT', 6.5, 'start', 600) + TX(rx + 8, ty + 25, `${m.project || '—'}${m.client ? ' · ' + m.client : ''}`.toUpperCase().slice(0, 52), 8.5, 'start', 700);
  s += `<path d="M${rx} ${ty + 31} H${rx + rw}" class="st-frame"/>` + TX(rx + 8, ty + 43, 'TITLE', 6.5, 'start', 600);
  const tl = String(m.title || '').toUpperCase(); const t1 = tl.slice(0, 40), t2 = tl.slice(40, 80); s += TX(rx + 8, ty + 58, t1, 11.5, 'start', 700) + (t2 ? TX(rx + 8, ty + 72, t2, 11.5, 'start', 700) : '');
  s += `<path d="M${rx} ${ty + 80} H${rx + rw}" class="st-frame"/>`;
  const cells = [['DWG NO.', m.number, 140], ['REV', m.rev, 36], ['SCALE', m.scale, 46], ['SIZE', m.size, 36], ['SHEET', m.sheet, 56], ['DATE', m.date, 0]]; let cx = rx;
  cells.forEach(c => { s += TX(cx + 5, ty + 91, c[0], 6.3, 'start', 600) + TX(cx + 5, ty + 105, String(c[1] || ''), 8.6, 'start', 700, 'font-family="IBM Plex Mono,monospace"'); cx += c[2]; if (c[2]) s += `<path d="M${cx} ${ty + 80} V${ty + 112}" class="st-frame"/>`; });
  s += `<path d="M${rx} ${ty + 112} H${rx + rw}" class="st-frame"/>` + TX(rx + 8, ty + 124, `DRAWN ${m.drawnBy || '—'}   CHECKED ${m.checkedBy || '—'}   APPROVED ${m.approvedBy || '—'}`.toUpperCase(), 6.8, 'start', 600);
  s += TX(rx + 8, ty + 138, String(m.status || '').toUpperCase().slice(0, 60), 7.6, 'start', 700, 'class="st-status"') + TX(rx + 8, ty + th - 6, `CONVENTION: ${(D.studioConventions[doc.config.convention] || {}).name || ''}`.toUpperCase().slice(0, 70), 5.8, 'start', 500);
  s += '</g>';
  return s;
};
S.sheetSVG = (doc, opts = {}) => {
  S.resolve(doc);
  const W = SHEET.w, H = SHEET.h;
  const style = `<style>.st-paper{fill:#fff}.st-frame{fill:none;stroke:#111}.st-zone{fill:#111}.st-pipe{fill:none;stroke:#111;stroke-linejoin:round}.st-sig{fill:none;stroke:#111}.st-hit{display:none}text{font-family:"IBM Plex Sans Condensed","Arial Narrow",Arial,sans-serif;fill:#111}.st-lno{font-family:"IBM Plex Mono",monospace;font-weight:500}.st-status{fill:#b3261e}</style>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${opts.w || W}" height="${opts.h || H}" style="color:#111;--paper:#fff">${style}<g data-layer="BORDER">${S.renderFrame(doc)}</g><g class="st-draw">${S.renderDrawing(doc)}</g></svg>`;
};

/* ---------------- registers (derived from the drawing) ---------------- */
const endTag = (doc, e) => { if (!e) return 'Open end'; if (e.line) { const l = doc.lines.find(x => x.id === e.line); return l ? `Junction on ${S.lineNumber(doc, l) || 'unnumbered line'}` : 'Junction'; } const it = doc.items.find(i => i.id === e.id); return it ? (tagFull(doc, it) || S.catOf(it).name) : '—'; };
S.endTag = endTag;
S.registers = doc => {
  S.resolve(doc);
  const conn = it => doc.lines.filter(l => l.a?.id === it.id || l.b?.id === it.id);
  const inst = doc.items.filter(it => isInst(it) || ['ctrlvalve', 'relief', 'primary'].includes(roleOf(it)) && it.letters !== undefined).map(it => {
    const t = tagFull(doc, it), L = isInst(it) ? it.inst.letters : it.letters, dec = L ? S.decode(L) : null, ll = S.linkedLine(doc, it);
    return {id:it.id, tag:t, desc:it.desc || '', cls:dec && dec.status !== 'empty' ? dec.name : '', variable:dec?.variable || '', status:dec?.status || 'empty',
      symbol:isInst(it) ? `${S.shapeNames[it.inst.shape || 'discrete'].split(' (')[0]} · ${S.locNames[it.inst.loc || 'field'].split(' (')[0]}` : S.catOf(it).name,
      loop:(isInst(it) ? it.inst.loop : it.loop) || '', line:ll ? S.lineNumber(doc, ll) : '', conn:[...new Set(conn(it).map(l => endTag(doc, l.a?.id === it.id ? l.b : l.a)))].join(', ')};
  });
  /* one line-list row per line number: segments split by inline items are grouped; internal ends cancel out */
  const groups = new Map();
  doc.lines.filter(l => LT[l.type]?.cat === 'pipe' && l.type !== 'procconn').forEach(l => { const no = S.lineNumber(doc, l); const k = no || l.id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(l); });
  const lines = [...groups.values()].map(ls => {
    const ends = []; ls.forEach(l => ['a', 'b'].forEach(w => ends.push({e:l[w], key:l[w]?.id ? 'i:' + l[w].id : l[w]?.line ? 'l:' + l[w].line + ':' + l.id + w : 'o:' + l.id + w})));
    const cnt = {}; ends.forEach(x => cnt[x.key] = (cnt[x.key] || 0) + 1); const outer = ends.filter(x => cnt[x.key] === 1);
    const fl = ls[0], fwd = outer.length ? outer : ends.slice(0, 2);
    return {id:fl.id, ids:ls.map(l => l.id), segs:ls.length, no:S.lineNumber(doc, fl), des:fl.des || {}, type:LT[fl.type].name, from:endTag(doc, fwd[0]?.e), to:fwd.length > 1 ? fwd.slice(1).map(x => endTag(doc, x.e)).join(', ') : '—', props:fl.props || {}};
  });
  const equip = doc.items.filter(it => roleOf(it) === 'equipment').map(it => ({id:it.id, tag:it.tag || '', desc:it.desc || '', type:S.catOf(it).name, lines:[...new Set(conn(it).map(l => S.lineNumber(doc, l)).filter(Boolean))].join(', ')}));
  const valves = doc.items.filter(it => ['valve', 'ctrlvalve', 'relief'].includes(roleOf(it))).map(it => ({id:it.id, tag:tagFull(doc, it) || (it.untagged ? 'UNTAGGED' : ''), type:S.catOf(it).name, role:roleOf(it), on:[...new Set(conn(it).filter(l => LT[l.type]?.cat === 'pipe').map(l => S.lineNumber(doc, l) || 'unnumbered'))].join(', ')}));
  const signals = doc.lines.filter(l => LT[l.type]?.cat === 'signal').map(l => { const fwd = l.arrow !== 'start'; return {id:l.id, cable:l.cable || '', type:LT[l.type].name, from:endTag(doc, fwd ? l.a : l.b), to:endTag(doc, fwd ? l.b : l.a)}; });
  return {inst, lines, equip, valves, signals};
};
S.csv = rows => rows.map(r => r.map(c => { const s = String(c ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\r\n');

/* ---------------- engineering checks ---------------- */
const USER_CHOICE = new Set(['C', 'D', 'G', 'M', 'N', 'O']);
S.check = doc => {
  S.resolve(doc);
  const out = [], add = (sev, msg, ref, code) => out.push({sev, msg, ref, code});
  const cfg = doc.config, maxLen = +cfg.tag.maxLen || 0;
  const tagged = doc.items.map(it => ({it, t:tagFull(doc, it)})).filter(x => x.t);
  const count = {}; tagged.forEach(x => count[x.t] = (count[x.t] || 0) + 1);
  doc.items.forEach(it => {
    const r = roleOf(it), ref = {kind:'item', id:it.id}, t = tagFull(doc, it), name = t || S.catOf(it).name;
    if (t && count[t] > 1) add('error', `Duplicate tag ${t} (${count[t]} items share it).`, ref, 'dup-tag');
    if (t && maxLen && t.length > maxLen && (isInst(it) || it.letters !== undefined)) add('warning', `Tag ${t} is ${t.length} characters; the project limit is ${maxLen} (the reference document gives 16 as a typical DCS limit).`, ref, 'tag-len');
    const letters = isInst(it) ? it.inst.letters : it.letters;
    if (isInst(it) || ['ctrlvalve', 'relief'].includes(r)) {
      if (!letters) add('error', `${S.catOf(it).name}: no identification letters.`, ref, 'no-letters');
      else if (!(isInst(it) ? it.inst.loop : it.loop) && it.inst?.shape !== 'interlock') add('error', `${letters}: no loop number — tag incomplete.`, ref, 'no-loop');
      if (letters && !(isInst(it) && it.inst.shape === 'interlock')) {
        const d = S.decode(letters);
        if (d.status === 'unknown' && !D.specialTags[letters]) add('error', `${letters}: letters not recognised by ISA-5.1-style identification rules (incorrect classification?).`, ref, 'bad-class');
        else if (d.status === 'partial' && ((d.parts || []).some(q => !q.ok) || d.repeated)) add('error', `${letters}: incorrect classification — ${d.ambiguity?.[0] || 'check the letters'}`, ref, 'bad-class');
        else if (d.status === 'partial') add('warning', `${letters}: only partly recognised — ${d.ambiguity?.[0] || 'check the legend'}`, ref, 'partial-class');
        else if (d.status === 'ok' && D.specialTags[letters] && D.specialTags[letters][2] === false) add('info', `${letters} is a company abbreviation, not an ISA letter combination: define it on the legend.`, ref, 'company-abbr');
        if (USER_CHOICE.has(letters[0])) add('info', `${letters}: first letter ${letters[0]} is a user's-choice letter in ISA-5.1; define its meaning on the project legend.`, ref, 'user-choice');
      }
    }
    if (r === 'valve' && !it.tag && !it.untagged) add('warning', `${S.catOf(it).name} has no tag and is not marked "untagged".`, ref, 'untagged-valve');
    if (r === 'equipment' && !it.tag) add('warning', `${S.catOf(it).name} has no equipment tag.`, ref, 'no-eq-tag');
    if (r === 'ctrlvalve' && !doc.lines.some(l => LT[l.type]?.cat === 'signal' && (l.a?.id === it.id || l.b?.id === it.id))) add('warning', `${name}: control valve has no signal connected to its actuator.`, ref, 'cv-nosignal');
    if (isInst(it) && !doc.lines.some(l => l.a?.id === it.id || l.b?.id === it.id)) add('info', `${name}: instrument is not connected to the process or to any signal.`, ref, 'inst-floating');
    if (isInst(it) && /C$|IC$/.test(letters || '') && it.inst.loc === 'field' && it.inst.shape === 'discrete') add('info', `${name}: controller shown field-mounted. Confirm the location against the project convention.`, ref, 'ctl-field');
    const key = isInst(it) ? `inst:${it.inst.shape || 'discrete'}:${it.inst.loc || 'field'}` : it.key;
    if (it.key !== 'a_text' && it.key !== 'a_cloud' && !doc.legend.includes(key)) add('warning', `${name}: symbol is not in the project legend.`, ref, 'not-in-legend');
    const b = S.bbox(it); if (b.x < AREA.x0 || b.y < AREA.y0 || b.x + b.w > AREA.x1 || b.y + b.h > AREA.y1) add('warning', `${name}: outside the drawing area (overlaps the border, legend or title block column).`, ref, 'off-area');
  });
  /* spacing and overlaps between equipment and instruments (inline fittings on a line are allowed to sit close) */
  const mmPer = SHEET.mmW[sizeOf(doc)] / SHEET.w, minU = (+cfg.minSpacingMm || 0) / mmPer;
  const big = doc.items.filter(it => ['equipment', 'instrument'].includes(roleOf(it)));
  for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length; j++) {
    const a = S.bbox(big[i]), b = S.bbox(big[j]), gx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)), gy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h)), gap = Math.max(gx, gy);
    if (gx < 0 && gy < 0) add('warning', `${tagFull(doc, big[i]) || S.catOf(big[i]).name} overlaps ${tagFull(doc, big[j]) || S.catOf(big[j]).name}.`, {kind:'item', id:big[i].id}, 'overlap');
    else if (minU && gap < minU) add('info', `${tagFull(doc, big[i]) || S.catOf(big[i]).name} and ${tagFull(doc, big[j]) || S.catOf(big[j]).name} are closer than the ${cfg.minSpacingMm} mm minimum spacing.`, {kind:'item', id:big[i].id}, 'spacing');
  }
  const lineNos = {};
  doc.lines.forEach(l => {
    const cat = LT[l.type]?.cat, ref = {kind:'line', id:l.id}, no = S.lineNumber(doc, l), d = l.des || {}, codes = cfg.codes;
    if (!doc.legend.includes('line:' + l.type)) add('warning', `${LT[l.type]?.name || l.type} is used but not in the project legend.`, ref, 'line-not-in-legend');
    if (cat === 'pipe' && l.type !== 'procconn') {
      const req = cfg.lineFormat.fields.filter(k => !['ins', 'extra', 'area'].includes(k)), miss = req.filter(k => !String(d[k] ?? '').trim());
      if (miss.length === req.length) add('warning', 'Pipe line has no line number.', ref, 'no-line-no');
      else if (miss.length) add('warning', `Line ${no || ''}: incomplete designation — missing ${miss.map(k => D.studioFields[k].toLowerCase()).join(', ')}.`, ref, 'line-incomplete');
      if (d.size && !/^\d+(\.\d+)?([ -]?\d\/\d)?$|^[½¼¾]$|^\d+[½¼¾]$/.test(String(d.size).replace(/"$/, ''))) add('warning', `Line ${no}: size "${d.size}" is not a nominal size.`, ref, 'bad-size');
      if (d.fluid && !codes.fluid.some(c => c[0] === d.fluid)) add('warning', `Line ${no}: fluid code ${d.fluid} is not in the project service library.`, ref, 'bad-fluid');
      if (d.class && !codes.cls.some(c => c[0] === d.class)) add('warning', `Line ${no}: material class ${d.class} is not in the project class library.`, ref, 'bad-class-code');
      if (d.ins && !codes.ins.some(c => c[0] === d.ins)) add('warning', `Line ${no}: insulation code ${d.ins} is not in the project library.`, ref, 'bad-ins');
      if (no && cfg.lineFormat.fields.every(k => ['ins', 'extra', 'area'].includes(k) || d[k])) (lineNos[no] = lineNos[no] || []).push(l);
      ['a', 'b'].forEach(w => { if (!l[w]) add('warning', `Line ${no || '(unnumbered)'}: ${w === 'a' ? 'start' : 'end'} is not connected. Terminate it at equipment, a connector, cap or off-page connector.`, ref, 'open-end'); });
      ['a', 'b'].forEach(w => { const e = l[w]; if (e?.id) { const it = doc.items.find(i => i.id === e.id); if (it && isInst(it)) add('warning', `Line ${no || ''}: process line connected straight to instrument ${tagFull(doc, it)}. Use an instrument process connection line.`, ref, 'pipe-to-inst'); } });
    }
    if (l.type === 'procconn') {
      const k = [S.endKind(doc, l.a), S.endKind(doc, l.b)], fix = S.lineTypeFor(doc, l.type, l.a, l.b);
      if (fix) add('warning', `Instrument process connection between ${k.join(' and ')}: ${fix.why}. Use ${LT[fix.type].name.toLowerCase()}.`, ref, 'line-type');
      else if (l.a && l.b && !k.some(v => ['sensor', 'device', 'element', 'conn'].includes(v))) add('warning', 'Instrument process connection that joins no instrument. Use a pipe line, or connect it to the instrument it serves.', ref, 'conn-no-inst');
    }
    if (cat === 'signal') {
      if (!l.a && !l.b) add('error', `${LT[l.type].name}${l.cable ? ' ' + l.cable : ''}: no source and no destination.`, ref, 'sig-unconnected');
      else if (!l.a || !l.b) add('warning', `${LT[l.type].name}${l.cable ? ' ' + l.cable : ''}: missing ${!l.a ? 'source' : 'destination'}.`, ref, 'sig-open');
      const fix = S.lineTypeFor(doc, l.type, l.a, l.b), nm = `${LT[l.type].name}${l.cable ? ' ' + l.cable : ''}`;
      if (fix) add(fix.type === 'data' ? 'info' : 'warning', `${nm}: ${fix.why}. Use ${LT[fix.type].name.toLowerCase()}.`, ref, 'line-type');
      else ['a', 'b'].forEach(w => { const e = l[w], k = S.endKind(doc, e);
        if (e?.line && k === 'process') add('warning', `${nm} is connected to process piping. Signals connect to instruments, actuators or logic.`, ref, 'sig-to-pipe');
        else if (e?.id && ['process', 'element'].includes(k)) { const it = doc.items.find(i => i.id === e.id); add('warning', `${nm} ends on ${tagFull(doc, it) || S.catOf(it).name} away from an actuator. Signals connect to instruments, controllers, logic, actuators and drivers.`, ref, 'sig-to-process'); } });
      if (cfg.signalArrows && (!l.arrow || l.arrow === 'none')) add('info', `${nm}: no direction arrow. Show the direction on every signal line, from source to destination.`, ref, 'sig-arrow');
    }
  });
  /* same line number on separate, unconnected line objects */
  Object.entries(lineNos).forEach(([no, ls]) => { if (ls.length < 2) return; const ids = new Set(ls.map(l => l.id)); const linked = ls.every(l => ls.some(m => m !== l && (l.a?.line && ids.has(l.a.line) || l.b?.line && ids.has(l.b.line) || m.a?.line === l.id || m.b?.line === l.id || shareItem(l, m)))); if (!linked) add('warning', `Line number ${no} is used on ${ls.length} unconnected line segments. Confirm they are the same line in the line list.`, {kind:'line', id:ls[1].id}, 'dup-line'); });
  /* size changes at items that do not change size */
  const REDUCING = /red|expander|swage|f_rtee/;
  doc.items.forEach(it => { const ls = doc.lines.filter(l => LT[l.type]?.cat === 'pipe' && l.type !== 'procconn' && (l.a?.id === it.id || l.b?.id === it.id) && (l.des || {}).size); const sizes = [...new Set(ls.map(l => String(l.des.size)))];
    if (sizes.length > 1 && roleOf(it) !== 'equipment' && !REDUCING.test(it.key)) add('warning', `Size changes (${sizes.join(' / ')}) at ${tagFull(doc, it) || S.catOf(it).name}, which is not a reducing item. Add a reducer or check the line sizes.`, {kind:'item', id:it.id}, 'size-change'); });
  return out;
};
const shareItem = (l, m) => [l.a?.id, l.b?.id].filter(Boolean).some(x => x === m.a?.id || x === m.b?.id);

/* ---------------- exports ---------------- */
S.download = (name, data, type) => { const blob = data instanceof Blob ? data : new Blob([data], {type}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
S.fileBase = doc => (doc.meta.number || 'PID').replace(/[^A-Za-z0-9_-]+/g, '_') + '_REV' + (doc.meta.rev || '');
S.toCanvas = (doc, scale = 2) => new Promise((res, rej) => {
  const svg = S.sheetSVG(S.clone(doc)), img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = SHEET.w * scale; c.height = SHEET.h * scale; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); res(c); };
  img.onerror = () => rej(new Error('The drawing could not be rasterised.'));
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
});
/* minimal single-page PDF with the sheet as a high-resolution JPEG (page size = sheet size in mm) */
S.pdfBytes = async (doc) => {
  const c = await S.toCanvas(doc, 2.5), jpg = atob(c.toDataURL('image/jpeg', .93).split(',')[1]);
  const sz = sizeOf(doc), pw = SHEET.mmW[sz] / 25.4 * 72, ph = SHEET.mmH[sz] / 25.4 * 72; // exact ISO 216 page; the sheet is scaled uniformly and centred
  const k = Math.min(pw / SHEET.w, ph / SHEET.h), iw = SHEET.w * k, ih = SHEET.h * k, ox = (pw - iw) / 2, oy = (ph - ih) / 2;
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const img = new Uint8Array(jpg.length); for (let i = 0; i < jpg.length; i++) img[i] = jpg.charCodeAt(i);
  const content = `q ${iw.toFixed(2)} 0 0 ${ih.toFixed(2)} ${ox.toFixed(2)} ${oy.toFixed(2)} cm /Im0 Do Q`;
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
  obj(4, () => { push(`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`); push(img); push('\nendstream'); });
  obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  const title = String(doc.meta.title || '').replace(/[()\\]/g, ''); obj(6, () => push(`<< /Title (${title} ${doc.meta.number} rev ${doc.meta.rev}) /Producer (OpenPID Studio) >>`));
  const xref = len; push(`xref\n0 7\n0000000000 65535 f \n${[1, 2, 3, 4, 5, 6].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, {type:'application/pdf'});
};
/* DXF (AutoCAD R12 ASCII): geometry flattened from the rendered SVG, layers by drawing role, units = millimetres */
S.dxf = doc => {
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-99999px;top:0;width:1680px;height:1188px;visibility:hidden';
  host.innerHTML = S.sheetSVG(S.clone(doc)); document.body.appendChild(host);
  const svg = host.querySelector('svg'), rootInv = svg.getScreenCTM().inverse(), mm = SHEET.mmW[sizeOf(doc)] / SHEET.w, H = SHEET.h;
  const out = [], LAYERS = new Set(['0']); const P = (x, y) => [(x * mm).toFixed(3), ((H - y) * mm).toFixed(3)];
  const layerOf = el => { const g = el.closest('[data-layer]'); return g ? g.dataset.layer : 'DRAWING'; };
  const ltOf = el => { let n = el; while (n && n !== svg) { const da = n.getAttribute && n.getAttribute('stroke-dasharray'); if (da) { const v = da.split(/[ ,]+/).map(Number); return v.length >= 4 ? 'DASHDOT' : v[0] <= 2 ? 'DOTTED' : 'DASHED'; } n = n.parentNode; } return 'CONTINUOUS'; };
  const toUser = (el, x, y) => { const m = rootInv.multiply(el.getScreenCTM()); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
  const rdp = (pts, eps) => { if (pts.length < 3) return pts; let dmax = 0, idx = 0; const [a, b] = [pts[0], pts[pts.length - 1]]; for (let i = 1; i < pts.length - 1; i++) { const d = projSeg(pts[i], a, b).d; if (d > dmax) { dmax = d; idx = i; } } return dmax > eps ? rdp(pts.slice(0, idx + 1), eps).slice(0, -1).concat(rdp(pts.slice(idx), eps)) : [a, b]; };
  const poly = (pts, layer, lt, closed) => { if (pts.length < 2) return; LAYERS.add(layer); out.push('0', 'POLYLINE', '8', layer, '6', lt, '66', '1', '70', closed ? '1' : '0'); pts.forEach(p => { const [x, y] = P(p[0], p[1]); out.push('0', 'VERTEX', '8', layer, '10', x, '20', y); }); out.push('0', 'SEQEND', '8', layer); };
  const geo = el => {
    let L = 0; try { L = el.getTotalLength(); } catch (e) { return; } if (!L || !isFinite(L)) return;
    const n = Math.min(800, Math.max(2, Math.ceil(L / 1.5))), pts = []; for (let i = 0; i <= n; i++) { const q = el.getPointAtLength(L * i / n); pts.push(toUser(el, q.x, q.y)); }
    const closed = /^(rect|circle|ellipse|polygon)$/.test(el.tagName) || /z\s*$/i.test(el.getAttribute('d') || '');
    poly(rdp(pts, .08), layerOf(el), ltOf(el), closed);
  };
  svg.querySelectorAll('path,line,polyline,polygon,rect,circle,ellipse').forEach(el => {
    if (el.classList.contains('st-hit') || el.closest('style')) return;
    const d = el.tagName === 'path' ? el.getAttribute('d') || '' : '', subs = d.split(/(?=M)/).filter(x => x.trim());
    if (subs.length > 1 && !/m/.test(d)) subs.forEach(sd => { const c = el.cloneNode(); c.setAttribute('d', sd); el.parentNode.insertBefore(c, el); geo(c); c.remove(); });
    else geo(el);
  });
  svg.querySelectorAll('text').forEach(el => {
    const t = el.textContent.trim(); if (!t) return; const fs = parseFloat(el.getAttribute('font-size') || 10), m = rootInv.multiply(el.getScreenCTM()), sc = Math.hypot(m.a, m.b);
    const x = +el.getAttribute('x') || 0, y = +el.getAttribute('y') || 0, [ux, uy] = toUser(el, x, y), rot = -Math.atan2(m.b, m.a) * 180 / Math.PI, anc = el.getAttribute('text-anchor'), hj = anc === 'middle' ? 1 : anc === 'end' ? 2 : 0;
    const layer = layerOf(el) === 'DRAWING' ? 'TEXT' : layerOf(el); LAYERS.add(layer); const [px, py] = P(ux, uy);
    out.push('0', 'TEXT', '8', layer, '10', px, '20', py, '40', (fs * sc * mm * .72).toFixed(3), '1', t.replace(/[^\x20-\x7E]/g, '?'), '50', rot.toFixed(2), '72', String(hj)); if (hj) out.push('11', px, '21', py);
  });
  host.remove();
  const lt = [['CONTINUOUS', 'Solid line', []], ['DASHED', 'Dashed', [3, -2]], ['DOTTED', 'Dotted', [.5, -1.5]], ['DASHDOT', 'Dash dot', [4, -1.5, .5, -1.5]]];
  const hdr = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$EXTMIN', '10', '0', '20', '0', '9', '$EXTMAX', '10', (SHEET.w * mm).toFixed(1), '20', (H * mm).toFixed(1), '0', 'ENDSEC'];
  const tables = ['0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LTYPE', '70', String(lt.length)];
  lt.forEach(([n, d, pat]) => { tables.push('0', 'LTYPE', '2', n, '70', '0', '3', d, '72', '65', '73', String(pat.length), '40', pat.reduce((a, b) => a + Math.abs(b), 0).toFixed(2)); pat.forEach(v => tables.push('49', v.toFixed(2))); });
  tables.push('0', 'ENDTAB', '0', 'TABLE', '2', 'LAYER', '70', String(LAYERS.size)); [...LAYERS].forEach(n => tables.push('0', 'LAYER', '2', n, '70', '0', '62', '7', '6', 'CONTINUOUS')); tables.push('0', 'ENDTAB', '0', 'ENDSEC');
  return [...hdr, ...tables, '0', 'SECTION', '2', 'ENTITIES', ...out, '0', 'ENDSEC', '0', 'EOF'].join('\r\n');
};

/* ---------------- storage (this browser only; nothing is uploaded) ---------------- */
const KEY = 'pea-studio-v1';
S.loadAll = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.projects ? v : {projects:{}, current:null}; } catch (e) { return {projects:{}, current:null}; } };
S.saveAll = all => { try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch (e) { return false; } };
}
