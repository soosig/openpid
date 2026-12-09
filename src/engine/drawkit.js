/* Drawing kit for the site's fixed teaching drawings: the home page, the lesson loops, the simulator and the field guide.
   A symbol placed with sheet().sym() is drawn exactly as symAt draws it, and its connection points come from the drafting
   studio's port table, so every pipe and signal is drawn between two named connection points instead of loose
   coordinates. Each sheet keeps a netlist of what every line end is attached to; audit() checks it, and the unit tests
   run audit() on every drawing so that a line that stops short of a symbol, or an unused nozzle, fails the build. */
import { A } from './kernel.js';
import { SYM, SYMGEN, symAt } from './symbols/index.js';

/** Round to 0.001 so connection points compare exactly and markup stays short. */
export const R = v => Math.round(v * 1000) / 1000;
/** Cosine and sine of a rotation, exact for quarter turns. */
const cosSin = deg => { const q = ((deg || 0) % 360 + 360) % 360; if (q % 90 === 0) return [[1, 0], [0, 1], [-1, 0], [0, -1]][q / 90]; const r = q * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; };
const vbOf = key => { const s = SYM[key] || SYMGEN(key); if (!s) throw new Error(`Unknown symbol ${key}`); return s.vb.split(/[ ,]+/).map(Number); };

/** Where symAt(key, cx, cy, w, h, rot) puts a point given in the symbol's own viewBox units. symAt fits the viewBox into
    the w × h box without distortion and centres it (SVG's default preserveAspectRatio), then rotates about (cx, cy). */
export function placement(key, cx, cy, w, h, rot = 0) {
  const [vx, vy, vw, vh] = vbOf(key), s = Math.min(w / vw, h / vh), [c, sn] = cosSin(rot);
  const at = (px, py) => { const lx = (px - vx - vw / 2) * s, ly = (py - vy - vh / 2) * s; return [R(cx + lx * c - ly * sn), R(cy + lx * sn + ly * c)]; };
  return { s, at };
}
/** The centre that puts the symbol's own point (px, py) at (x, y): used to sit a valve body exactly on a pipe. */
export function centreFor(key, w, h, rot, px, py, x, y) { const [qx, qy] = placement(key, 0, 0, w, h, rot).at(px, py); return [R(x - qx), R(y - qy)]; }
/* Two valve bodies used on the teaching drawings are not in the studio catalogue: their pipe ends are the bow-tie tips. */
const PORT_FIX = { eq_valve_nc: [['W', 5, 12], ['E', 43, 12]], check: [['W', 5, 12], ['E', 43, 12]] };
/** Connection points of a symbol in its own units, from the drafting studio's port table (one source for both). */
export const portsOf = key => {
  if (PORT_FIX[key]) return PORT_FIX[key].map(([n, px, py]) => ({ n, px, py }));
  const ps = A.studio.ports({ key, x: 0, y: 0, rot: 0, s: 1, flip: false });
  /* a generated valve outside the catalogue: its pipe runs through the body centre (24, 36); keep the actuator port */
  return /^v_/.test(key) && !A.studio.CAT[key] ? [{ n: 'W', px: 5, py: 36 }, { n: 'E', px: 43, py: 36 }, ...ps.filter(p => p.n === 'A')] : ps;
};
const ACTUATED = /^(v_[a-z]+_(diaph|piston|spring|dbl|mov|hyd|eh|sol)|esdv|eq_cv)/;

/* ---------- polyline helpers ---------- */
export const segs = pts => pts.slice(1).map((p, i) => [pts[i], p]);
export const lenOf = pts => segs(pts).reduce((n, [a, b]) => n + Math.hypot(b[0] - a[0], b[1] - a[1]), 0);
/** SVG path data for a polyline, with H and V for straight runs. */
export const pathD = pts => 'M' + R(pts[0][0]) + ' ' + R(pts[0][1]) + segs(pts).map(([a, b]) => Math.abs(a[1] - b[1]) < 1e-6 ? ` H${R(b[0])}` : Math.abs(a[0] - b[0]) < 1e-6 ? ` V${R(b[1])}` : ` L${R(b[0])} ${R(b[1])}`).join('');
/** The polyline with its last `d` units removed (room for an arrowhead whose tip sits on the real end). */
export function trimEnd(pts, d) {
  const out = pts.map(p => p.slice()), [a, b] = [out.at(-2), out.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L <= d) throw new Error(`Last segment (${R(L)}) is too short for an arrowhead of ${d}`);
  out[out.length - 1] = [R(b[0] - (b[0] - a[0]) / L * d), R(b[1] - (b[1] - a[1]) / L * d)];
  return out;
}
/** Point and unit direction at distance t along a polyline. */
export function along(pts, t) {
  for (const [a, b] of segs(pts)) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (t <= L || b === pts.at(-1)) { const u = [(b[0] - a[0]) / (L || 1), (b[1] - a[1]) / (L || 1)]; return { p: [a[0] + u[0] * t, a[1] + u[1] * t], u }; } t -= L; }
}
/** A filled arrowhead with its tip on q, pointing from p to q. */
export function arrowHead(p, q, len = 7, half = 3) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, bx = q[0] - ux * len, by = q[1] - uy * len;
  return `M${R(q[0])} ${R(q[1])} L${R(bx - uy * half)} ${R(by + ux * half)} L${R(bx + uy * half)} ${R(by - ux * half)} Z`;
}
/** Dash and gap scaled so a whole number of dashes fills the length: the line starts and finishes on a dash, so a
    dashed signal never appears to stop short of the bubble or arrowhead it joins. */
export function fitDash(L, dash = 6, gap = 4) {
  const n = Math.max(1, Math.round((L + gap) / (dash + gap))), k = L / (n * dash + (n - 1) * gap);
  return [R(dash * k), R(gap * k)];
}
/** Evenly spaced stations between `from` and `to` along a polyline, about `step` apart. */
function stations(pts, from, to, step) { const n = Math.max(1, Math.round((to - from) / step)); return Array.from({ length: n + 1 }, (_, i) => along(pts, from + (to - from) * i / n)); }

/* ---------- sheets ---------- */
const SIGNALS = ['elec', 'pneu', 'soft'];
/** Line types: pipe (process line), minor (small or utility line), conn (instrument process connection), tag (valve tag
    balloon tied to its valve), elec (electric signal), pneu (pneumatic signal), soft (software or data link). */
export const LINE_TYPES = ['pipe', 'minor', 'conn', 'tag', ...SIGNALS];
const ROLE = { primary: 'element', ctrlvalve: 'ctrlvalve', valve: 'valve', relief: 'relief', equipment: 'equipment', connector: 'connector', fitting: 'fitting' };
/** Nozzles drawn as stubs on the equipment symbols: each must carry a line or be capped, or the drawing shows a loose pipe end. */
export const STUBS = { hdrum: ['N', 'N2', 'S'], shelltube: ['N', 'S', 'N2', 'S2'], eq_pump: ['E'] };

/**
 * A drawing built from connection points.
 * @param {string} name  shown in audit messages
 * @param {object} style CSS classes per line type ({pipe, minor, conn, tag, elec, pneu, soft, head, mark}), the dash
 *   pattern [dash, gap], the arrowhead [length, half-width] and the software-link circle radius and spacing.
 */
export function sheet(name, style = {}) {
  const st = Object.assign({ dash: [6, 4], arrow: [7, 3], softR: 2.3, softStep: 16, pneuStep: 22 }, style);
  const parts = [], syms = {}, insts = {}, lines = [], opens = [];
  const node = (x, y, ref, extra) => Object.assign({ x: R(x), y: R(y), ref }, extra);
  const S = {
    name, syms, insts, lines, opens,
    /** Add markup that is not a connection (labels, highlights). */
    put(svg) { parts.push(svg); return S; },
    /**
     * Place a symbol. o.pin = [px, py, x, y] places it so its own point (px, py) lands on (x, y) instead of centring it on
     * (cx, cy); o.role overrides the catalogue role; o.capped lists stub nozzles deliberately left unused (draw the cap);
     * o.free lists other ports allowed to stay unconnected; o.draw = false records the symbol without drawing it.
     */
    sym(id, key, cx, cy, w, h, rot = 0, o = {}) {
      if (syms[id] || insts[id]) throw new Error(`${name}: duplicate id ${id}`);
      if (o.pin) [cx, cy] = centreFor(key, w, h, rot, ...o.pin);
      const pl = placement(key, cx, cy, w, h, rot), ports = Object.fromEntries(portsOf(key).map(p => [p.n, pl.at(p.px, p.py)]));
      const role = o.role || ROLE[A.studio.CAT[key]?.role] || (ACTUATED.test(key) ? 'ctrlvalve' : /^(v_|eq_valve|check)/.test(key) ? 'valve' : 'equipment');
      const h_ = { id, key, role, cx: R(cx), cy: R(cy), w, h, rot, s: pl.s, ports, capped: o.capped || [], free: o.free || [],
        /** a named connection point */
        p(n) { const q = ports[n]; if (!q) throw new Error(`${name}: ${id} (${key}) has no port ${n}`); return node(q[0], q[1], `${id}.${n}`, { sym: id, port: n }); },
        /** a point of the symbol's own drawing, in its viewBox units (an instrument tap on a vessel wall, say) */
        at(px, py) { const q = pl.at(px, py); return node(q[0], q[1], `${id}@${px},${py}`, { sym: id }); } };
      syms[id] = h_; if (o.draw !== false) parts.push(symAt(key, cx, cy, w, h, rot)); return h_;
    },
    /** An item the page draws itself (a drum showing its liquid level, a hand-drawn valve) with its connection points given
        directly in drawing units: ports = {name: [x, y]}. o.need lists the ports that must carry a line. */
    shape(id, role, ports, svg = '', o = {}) {
      if (syms[id] || insts[id]) throw new Error(`${name}: duplicate id ${id}`);
      const P = Object.fromEntries(Object.entries(ports).map(([n, q]) => [n, [R(q[0]), R(q[1])]]));
      const h_ = { id, key: 'shape', role, ports: P, capped: [], free: o.free || [], need: o.need,
        p(n) { const q = P[n]; if (!q) throw new Error(`${name}: ${id} has no port ${n}`); return node(q[0], q[1], `${id}.${n}`, { sym: id, port: n }); } };
      syms[id] = h_; if (svg) parts.push(svg); return h_;
    },
    /** Register an instrument bubble or a shared (control-system) function: role 'field', 'dcs', 'logic' or 'balloon'
        (a valve's tag balloon). Its markup comes from o.svg; connection points sit on the circle, square or diamond. */
    inst(id, x, y, r, role = 'field', o = {}) {
      if (syms[id] || insts[id]) throw new Error(`${name}: duplicate id ${id}`);
      const h_ = { id, x, y, r, role,
        p(n) { const d = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }[n]; if (!d) throw new Error(`${name}: ${id} has no port ${n}`); return node(x + d[0] * r, y + d[1] * r, `${id}.${n}`, { inst: id, port: n }); } };
      insts[id] = h_; if (o.svg) parts.push(o.svg); return h_;
    },
    /** A deliberate open end: where a line enters or leaves the drawing. `why` says where it goes. */
    open(x, y, why) { const n = node(x, y, 'open:' + why, { open: why }); opens.push(n); return n; },
    /** A point on an existing line: a branch (tee) or an instrument tapping a pipe. */
    on(line, x, y) {
      const hit = segs(line.pts).some(([a, b]) => Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) < 1e-3 * Math.hypot(b[0] - a[0], b[1] - a[1]) && x >= Math.min(a[0], b[0]) - 1e-3 && x <= Math.max(a[0], b[0]) + 1e-3 && y >= Math.min(a[1], b[1]) - 1e-3 && y <= Math.max(a[1], b[1]) + 1e-3);
      if (!hit) throw new Error(`${name}: (${x}, ${y}) is not on line ${line.id}`);
      return node(x, y, line.id + '~', { line: line.id });
    },
    /**
     * Draw a line from connection point a to connection point b.
     * o.steps: 'H258 V210' moves from a before finishing to b with one corner; o.via: explicit corner points;
     * o.arrow: 'end' (signals' default), 'start', 'none'; o.cls: CSS class; o.slope: allow a sloping segment (a tag tie);
     * o.attrs: extra attributes for the drawn path; o.id: name in the netlist.
     */
    line(type, a, b, o = {}) {
      if (!LINE_TYPES.includes(type)) throw new Error(`${name}: unknown line type ${type}`);
      let pts = [[a.x, a.y]];
      if (o.via) pts.push(...o.via.map(p => [R(p[0]), R(p[1])]));
      else if (o.steps) for (const t of o.steps.trim().split(/\s+/)) { const v = +t.slice(1), q = pts.at(-1); pts.push(t[0] === 'H' ? [R(v), q[1]] : [q[0], R(v)]); }
      const q = pts.at(-1);
      if (q[0] !== b.x && q[1] !== b.y && !o.slope) {      // one corner to finish: turn the way the last step did not go
        const lastH = pts.length > 1 && pts.at(-2)[1] === q[1];
        pts.push(lastH ? [q[0], b.y] : [b.x, q[1]]);
      }
      pts.push([b.x, b.y]);
      pts = pts.filter((p, i) => !i || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
      if (!o.slope) for (const [p, r] of segs(pts)) if (p[0] !== r[0] && p[1] !== r[1]) throw new Error(`${name}: ${type} line ${a.ref} → ${b.ref} has a sloping segment`);
      const arrow = o.arrow || (SIGNALS.includes(type) ? 'end' : 'none'), id = o.id || `${type}${lines.length + 1}`;
      const L = { id, type, a, b, pts, arrow };
      lines.push(L); parts.push(S.draw(L, o)); return L;
    },
    /** Markup for a recorded line. */
    draw(L, o = {}) {
      const cls = o.cls || st[L.type] || L.type, [hl, hw] = st.arrow, attrs = o.attrs ? ' ' + o.attrs : '';
      let pts = L.pts, out = '';
      const open = [L.a.open && 'start', L.b.open && 'end'].filter(Boolean).join(' ');
      const tips = [];                                   // where the line really ends: under an arrowhead's tip
      if (L.arrow === 'end' || L.arrow === 'both') { out += `<path d="${arrowHead(pts.at(-2), pts.at(-1), hl, hw)}" class="${st.head || 'ahead'}" data-head=""/>`; tips.push('end:' + pts.at(-1).join(',')); pts = trimEnd(pts, hl); }
      if (L.arrow === 'start' || L.arrow === 'both') { out += `<path d="${arrowHead(pts[1], pts[0], hl, hw)}" class="${st.head || 'ahead'}" data-head=""/>`; tips.push('start:' + pts[0].join(',')); pts = trimEnd(pts.slice().reverse(), hl).reverse(); }
      const d = pathD(pts), Ln = lenOf(pts), data = ` data-line="${L.type}"${open ? ` data-open="${open}"` : ''}${tips.length ? ` data-tip="${tips.join(' ')}"` : ''}`;
      if (L.type === 'elec') { const [da, ga] = fitDash(Ln, ...st.dash); return `<path d="${d}" class="${cls}" style="--dash:${da} ${ga};--per:${R(da + ga)}"${data}${attrs}/>` + out; }
      let marks = '';
      if (L.type === 'soft') marks = stations(pts, st.softR + 4, Ln - st.softR - 4, st.softStep).map(({ p }) => `<circle cx="${R(p[0])}" cy="${R(p[1])}" r="${st.softR}"/>`).join('');
      if (L.type === 'pneu') marks = stations(pts, st.pneuStep / 2, Ln - st.pneuStep / 2, st.pneuStep).map(({ p, u }) => [-2.2, 2.2].map(k => { const x = p[0] + u[0] * k, y = p[1] + u[1] * k, nx = -u[1], ny = u[0]; return `<path d="M${R(x - nx * 4.5 - u[0] * 1.8)} ${R(y - ny * 4.5 - u[1] * 1.8)} L${R(x + nx * 4.5 + u[0] * 1.8)} ${R(y + ny * 4.5 + u[1] * 1.8)}"/>`; }).join('')).join('');
      return `<path d="${d}" class="${cls}"${data}${attrs}/>` + (marks ? `<g class="${st.mark || 'lmark'}">${marks}</g>` : '') + out;
    },
    svg: () => parts.join(''),
    get net() { return { name, syms, insts, lines, opens }; },
  };
  return S;
}

/**
 * Check a sheet's netlist. Returns readable problems (empty when the drawing is sound):
 * every line end is on a connection point, a line or a declared open end; stub nozzles, valve ends and relief valve
 * ends are all used; each line type joins the things it should (pipes join equipment and valves, instruments meet the
 * process through instrument process connections, signals run between instruments, controllers and actuators and carry
 * a direction arrow, software links join functions inside the control system, a tag balloon is tied to its valve).
 */
export function audit(net) {
  const out = [], { name, syms, insts, lines } = net, said = (m) => out.push(`${name}: ${m}`);
  const kind = n => n.open ? 'open' : n.line ? 'line' : n.inst ? insts[n.inst].role : n.sym ? syms[n.sym].role : 'loose';
  const byId = Object.fromEntries(lines.map(l => [l.id, l]));
  for (const l of lines) {
    const [ka, kb] = [kind(l.a), kind(l.b)], ends = [ka, kb], has = (...k) => ends.some(e => k.includes(e)), both = (...k) => ends.every(e => k.includes(e));
    const tag = `${l.type} ${l.id} (${l.a.ref} → ${l.b.ref})`;
    if (ends.includes('loose')) said(`${tag} has an end that is not on a connection point`);
    for (const n of [l.a, l.b]) if (n.line && !byId[n.line]) said(`${tag} meets a line that does not exist`);
    const onPipe = n => n.line && ['pipe', 'minor'].includes(byId[n.line]?.type);
    const process = n => onPipe(n) || (n.sym && ['equipment', 'element', 'valve', 'ctrlvalve', 'relief', 'fitting', 'connector'].includes(syms[n.sym].role) && n.port !== 'A');
    const signalEnd = n => (n.inst && ['field', 'dcs', 'logic', 'balloon'].includes(insts[n.inst].role)) || (n.sym && syms[n.sym].role === 'ctrlvalve' && n.port === 'A') || (n.line && ['elec', 'pneu', 'soft'].includes(byId[n.line]?.type));
    if (['pipe', 'minor'].includes(l.type)) {
      if (has('field', 'dcs', 'logic', 'balloon')) said(`${tag}: a pipe ends on an instrument; instruments meet the process through an instrument process connection`);
      if ([l.a, l.b].some(n => n.port === 'A')) said(`${tag}: a pipe ends on a valve actuator`);
    } else if (l.type === 'conn') {
      /* one end on the process; the other on a field instrument, or on another impulse line leading to one (two taps) */
      const inst = [l.a, l.b].filter(n => (n.inst && insts[n.inst].role === 'field') || (n.line && byId[n.line]?.type === 'conn')).length, proc = [l.a, l.b].filter(process).length;
      if (inst !== 1 || proc !== 1) said(`${tag}: an instrument process connection joins one field instrument to the process (equipment, a pipe or a primary element)`);
    } else if (l.type === 'tag') {
      if (!(has('balloon') && [l.a, l.b].some(n => n.sym && syms[n.sym].role === 'ctrlvalve'))) said(`${tag}: a tag tie joins a valve's tag balloon to that valve`);
      if (l.arrow !== 'none') said(`${tag}: a tag tie has no arrow`);
    } else {
      if (![l.a, l.b].every(signalEnd)) said(`${tag}: a signal runs between instruments, controllers, logic and actuators, never to the process`);
      if (l.arrow === 'none') said(`${tag}: a signal line shows its direction with an arrow`);
      if (l.type === 'soft' && !both('dcs')) said(`${tag}: a software link joins two functions inside the control system`);
      if (l.type === 'elec' && both('dcs')) said(`${tag}: two functions inside the control system are joined by a software link, not a wired signal`);
    }
  }
  const used = new Set(lines.flatMap(l => [l.a, l.b].filter(n => n.port).map(n => `${n.sym || n.inst}.${n.port}`)));
  for (const s of Object.values(syms)) {
    const need = s.need ? s.need : s.role === 'equipment' ? STUBS[s.key] || [] : s.role === 'connector' ? [] : Object.keys(s.ports).filter(n => ['W', 'E'].includes(n) || (s.role === 'relief' && n === 'S'));
    for (const n of need) if (!used.has(`${s.id}.${n}`) && !s.capped.includes(n) && !s.free.includes(n)) said(`${s.id} (${s.key}) port ${n} is not connected`);
    if (s.role === 'connector' && !['W', 'E'].some(n => used.has(`${s.id}.${n}`))) said(`${s.id} (${s.key}) has no line`);
    if (s.role === 'ctrlvalve' && Object.keys(s.ports).includes('A') && !used.has(`${s.id}.A`) && !s.free.includes('A')) said(`${s.id} (${s.key}) has no signal to its actuator`);
  }
  for (const i of Object.values(insts)) if (!lines.some(l => l.a.inst === i.id || l.b.inst === i.id)) said(`${i.id} is not connected to anything`);
  return out;
}

A.drawkit = { R, placement, centreFor, portsOf, segs, lenOf, pathD, trimEnd, along, arrowHead, fitDash, sheet, audit, STUBS, LINE_TYPES };
