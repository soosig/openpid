/* Converted from the original OpenPID js/sim.js into an ES module. */
import { A } from './kernel.js';
/* Educational level-control simulator for V-101. Explicit, simplified mass-balance model; not an industrial simulator. */
{
const esc = A.esc;
const M = { area:6.0, height:2.0, fmax:60, dt:1, Kc:2.0, Ti:60, lah:75, lal:20, trip:85, pumpLoss:2 };
const SCEN = {
 A:{title:'A · Normal operation', set:{fin:30, sp:50, auto:true, fail:'FC', act:'D'}, watch:'The controller holds the level near 50%. Notice the output settles where outflow equals feed (30 of 60 m³/h → about 50% open).', done:'Completed when the loop has held level within 3% of setpoint for two simulated minutes.'},
 B:{title:'B · Increased feed', set:{fin:30, sp:50, auto:true, fail:'FC', act:'D'}, after:{at:20, fin:45}, watch:'After 20 simulated seconds the feed jumps to 45 m³/h. Level rises first, then the controller opens LCV-101 further and brings it back.', done:'Completed when level returns within 3% of setpoint after the step.'},
 C:{title:'C · Incorrect manual output', set:{fin:30, sp:50, auto:false, op:15, fail:'FC', act:'D'}, watch:'The controller is in manual with an output of 15%, too low for this feed. Nobody is correcting it: the level drifts away from setpoint.', done:'Completed when level moves more than 15% away from setpoint in manual.'},
 D:{title:'D · Educational high-high trip', set:{fin:50, sp:50, auto:false, op:10, fail:'FC', act:'D'}, watch:'High feed and a nearly closed valve in manual. Watch LAH at 75%, then the teaching trip at 85%: LSHH-102 acts through I-101 and ESDV-101 stops the feed.', done:'Completed when the simulated trip occurs.'},
};
/* The simulator's drawing, built from connection points (drawkit.js): pipes end on the drum, pump and valves; the
   transmitters meet the drum through solid process connections; signals are dashed with arrows. The trip chain
   LSHH-102 → I-101 → ESDV-101 is drawn as on the practice drawing. */
function drawing() {
  const K = A.drawkit.sheet('simulator drawing', { pipe: 'sp', conn: 'thinl', elec: 'sig', head: 'sah', arrow: [8, 3.5] });
  const fx = 200 - 40 * Math.sqrt(1 - (30 / 60) ** 2);   // where the feed meets the drum's left-hand head at y = 110
  const drum = K.shape('V-101', 'equipment', { F: [fx, 110], O: [280, 200], T: [352, 80], H: [205, 80] }, `<clipPath id="drumclip"><rect x="162" y="82" width="236" height="116" rx="38" ry="58"/></clipPath>
   <rect id="s-liq" x="160" y="150" width="240" height="50" clip-path="url(#drumclip)" class="liq"/>
   <rect x="160" y="80" width="240" height="120" rx="40" ry="60" class="tank"/>
   <line id="s-spl" x1="166" x2="394" class="spline"/><line id="s-lah" x1="166" x2="394" class="almline"/><line id="s-trip" x1="166" x2="394" class="tripline"/>
   <text id="s-laht" x="406" class="lbl sm">LAH 75%</text><text id="s-tript" x="406" class="lbl sm red">LSHH 85%</text>
   <text x="280" y="70" class="lbl b" text-anchor="middle">V-101</text><text id="s-pvt" x="280" y="56" class="lbl b" text-anchor="middle"></text>`, { need: ['F', 'O', 'T', 'H'] });
  const esdv = K.shape('ESDV-101', 'ctrlvalve', { W: [96, 110], E: [124, 110], A: [110, 80] }, `<g id="s-esdv"><path d="M96 102 L110 110 L96 118 Z M124 102 L110 110 L124 118 Z" class="vb"/><path d="M110 110 V92" class="thinl"/><rect x="100" y="80" width="20" height="12" class="vb"/></g><text x="110" y="136" class="lbl sm" text-anchor="middle">ESDV-101</text>`);
  const pump = K.shape('P-101A', 'equipment', { W: [314, 250], E: [346, 250] }, `<circle cx="330" cy="250" r="16" class="bub"/><path d="M320 244 l20 6 l-20 6" class="thinl" fill="none"/><text x="330" y="282" class="lbl sm" text-anchor="middle">P-101A</text>`, { need: ['W', 'E'] });
  const lcv = K.shape('LCV-101', 'ctrlvalve', { W: [416, 250], E: [444, 250], A: [430, 221] }, `<g id="s-lcv" transform="translate(430 250)"><path d="M-14 -8 L0 0 L-14 8 Z M14 -8 L0 0 L14 8 Z" class="vb"/><path d="M0 0 V-20 M-12 -20 A12 9 0 0 1 12 -20 Z" class="vb"/></g><text x="430" y="276" class="lbl b" text-anchor="middle">LCV-101</text><text id="s-fail" x="430" y="290" class="lbl sm" text-anchor="middle">FC</text>`);
  K.put('<text x="20" y="96" class="lbl">FEED</text>');
  K.line('pipe', K.open(20, 110, 'feed'), esdv.p('W')); K.line('pipe', esdv.p('E'), drum.p('F')); K.put(`<path class="arrowf" d="M${A.drawkit.R(fx)} 110 l-9 -4.5 v9 z"/>`);
  K.line('pipe', drum.p('O'), pump.p('W'), { steps: 'V250' }); K.line('pipe', pump.p('E'), lcv.p('W')); K.line('pipe', lcv.p('E'), K.open(500, 250, 'to storage')); K.put('<path class="arrowf" d="M510 250 l-10 -5 v10 z"/>');
  /* LT-101 on a top nozzle (a radar-type transmitter, one process connection) so it reads the whole 0–100% range */
  const lt = K.inst('LT-101', 352, 50, 18, 'field', { svg: '<circle cx="352" cy="50" r="18" class="bub"/><text x="352" y="48" class="tagt" text-anchor="middle">LT</text><text x="352" y="60" class="tagn" text-anchor="middle">101</text>' });
  const lic = K.inst('LIC-101', 524, 140, 18, 'dcs', { svg: '<rect x="506" y="122" width="36" height="36" class="bub"/><circle cx="524" cy="140" r="18" class="bub"/><line x1="506" x2="542" y1="140" y2="140" class="bubl"/><text x="524" y="136" class="tagt" text-anchor="middle">LIC</text><text x="524" y="152" class="tagn" text-anchor="middle">101</text><text id="s-mode" x="500" y="144" class="lbl b" text-anchor="end">AUTO</text>' });
  const lsh = K.inst('LSHH-102', 205, 50, 16, 'field', { svg: '<circle cx="205" cy="50" r="16" class="bub"/><text x="205" y="48" class="tagt tight" text-anchor="middle">LSHH</text><text x="205" y="59" class="tagn" text-anchor="middle">102</text>' });
  const il = K.inst('I-101', 150, 50, 12, 'logic', { svg: '<path d="M150 38 L162 50 L150 62 L138 50 Z" class="bub"/><text x="150" y="54" class="tagt" text-anchor="middle">I</text><text x="150" y="76" class="lbl sm" text-anchor="middle">I-101</text>' });
  K.line('conn', drum.p('T'), lt.p('S')); K.line('conn', drum.p('H'), lsh.p('S'));
  K.line('elec', lt.p('E'), lic.p('N'), { steps: 'H524' }); K.line('elec', lic.p('S'), lcv.p('A'), { steps: 'V200' });
  K.put('<g id="s-tripsig">'); K.line('elec', lsh.p('W'), il.p('E'), { cls: 'sig trip' }); K.line('elec', il.p('W'), esdv.p('A'), { cls: 'sig trip' }); K.put('</g>');
  K.put('<text id="s-banner" x="280" y="24" class="lbl b red" text-anchor="middle"></text>');
  return { svg: `<svg class="simsvg" viewBox="0 0 560 300" role="img" aria-label="Feed drum V-101 with level control loop and the teaching high-high trip">${K.svg()}</svg>`, net: K.net };
}
function html() {
  return `<div class="sim">
  <div class="simtop"><div class="seg" role="group" aria-label="Scenarios">${Object.entries(SCEN).map(([k, s]) => `<button type="button" data-scen="${k}">${esc(s.title)}</button>`).join('')}</div>
   <div class="seg" role="group" aria-label="Run controls"><button type="button" data-run="1" class="on">Pause</button><button type="button" data-reset="1">Reset</button><button type="button" data-speed="1">Speed 10×</button></div></div>
  <div class="scenbox" aria-live="polite"></div>
  <div class="simgrid"><div class="simfig">${drawing().svg}</div>
  <div class="simctl">
   <div class="readouts"><div><small>Feed in</small><b id="r-fin"></b></div><div><small>Flow out</small><b id="r-fout"></b></div><div><small>Level (PV)</small><b id="r-pv"></b></div><div><small>Setpoint (SP)</small><b id="r-sp"></b></div><div><small>Output (OP)</small><b id="r-op"></b></div><div><small>Mode · time</small><b id="r-mode"></b></div></div>
   <label class="rng" for="s-fin">Feed flow <output id="o-fin"></output></label><input type="range" id="s-fin" min="0" max="60" step="1">
   <label class="rng" for="s-sp">Level setpoint <output id="o-sp"></output></label><input type="range" id="s-sp" min="20" max="75" step="1">
   <div class="optrow"><span>Controller mode</span><div class="seg"><button type="button" data-mode="auto">Automatic</button><button type="button" data-mode="man">Manual</button></div></div>
   <label class="rng" for="s-op">Manual controller output <output id="o-op"></output></label><input type="range" id="s-op" min="0" max="100" step="1">
   <details class="adv"><summary>Advanced: valve fail action and controller action</summary>
    <div class="optrow"><span>LCV-101 fails</span><div class="seg"><button type="button" data-fail="FC">Closed (air to open)</button><button type="button" data-fail="FO">Open (air to close)</button></div></div>
    <div class="optrow"><span>LIC-101 action</span><div class="seg"><button type="button" data-act="D">Direct</button><button type="button" data-act="R">Reverse</button></div></div></details>
   <p class="simmsg" aria-live="polite"></p><button type="button" class="btn ghost" data-ttrip="1" hidden>Reset teaching trip</button>
  </div></div>
  <div class="trend"><div class="trendfig"><svg class="trendsvg" role="img" aria-label="Trend of level, setpoint, controller output and feed flow"></svg></div>
   <div class="legend"><span class="k pv">Level %</span><span class="k sp">Setpoint %</span><span class="k op">Controller output %</span><span class="k fd">Feed flow m³/h (right axis)</span></div></div>
  <details class="assume" open><summary>Model and assumptions (teaching model)</summary>
   <ul><li>Liquid balance: rate of accumulation = feed in − flow out. Level change per second = (F<sub>in</sub> − F<sub>out</sub>) ÷ 3600 ÷ A, with an equivalent cross-sectional area A = ${M.area} m² and a level range of 0–${M.height} m shown as 0–100%. A real horizontal drum has a varying area; it is kept constant here for clarity.</li>
   <li>Flow out = ${M.fmax} m³/h × valve opening. The pump is assumed to deliver constant head, so flow depends only on LCV-101 opening (linear valve). Below ${M.pumpLoss}% level the pump loses suction and flow out is zero.</li>
   <li>LIC-101 is a PI controller: output = K<sub>c</sub> × (error + (1/T<sub>i</sub>) ∫ error dt), K<sub>c</sub> = ${M.Kc}, T<sub>i</sub> = ${M.Ti} s, with anti-windup. Error = PV − SP for direct action.</li>
   <li>Fixed 1-second time step, no random noise: the same inputs always give the same result. The simulation runs at 10× or 30× real time.</li>
   <li>LAH at ${M.lah}%, LAL at ${M.lal}%. The trip at ${M.trip}% is a clearly labelled teaching model of LSHH-102 closing ESDV-101, not an approved safety function. All numbers are invented teaching data.</li></ul></details></div>`;
}
function init(root) {
  root.innerHTML = html();
  const q = s => A.$(s, root);
  const S = {}; let timer = null, speed = 10, scen = null;
  const reset = (set = SCEN.A.set) => { Object.assign(S, {h:M.height * 0.5, fin:30, sp:50, op:50, I:50, auto:true, fail:'FC', act:'D', trip:false, t:0, hist:[], running:true, after:null, scenStart:0, okSince:null}, set); if (set.op !== undefined) S.I = S.op; else { S.op = 50; S.I = 50; } sync(); };
  const pv = () => S.h / M.height * 100;
  const opening = () => (S.fail === 'FC' ? S.op : 100 - S.op) / 100;
  const fout = () => pv() <= M.pumpLoss ? 0 : M.fmax * opening();
  const step = () => {
    if (S.after && S.t - S.scenStart >= S.after.at) { S.fin = S.after.fin; S.after = null; sync(); }
    const fin = S.trip ? 0 : S.fin;
    if (S.auto && !S.trip) { const e = S.act === 'D' ? pv() - S.sp : S.sp - pv(); const raw = S.I + M.Kc * e; if (!((raw > 100 && e > 0) || (raw < 0 && e < 0))) S.I += M.Kc * e * M.dt / M.Ti; S.op = Math.min(100, Math.max(0, S.I + M.Kc * e)); }
    S.h = Math.min(M.height, Math.max(0, S.h + (fin - fout()) / 3600 / M.area * M.dt * 1));
    S.t += M.dt;
    if (pv() >= M.trip && !S.trip) { S.trip = true; A.log('Simulator: teaching high-high trip reached', 'simulator'); }
    if (S.t % 2 === 0) { S.hist.push([pv(), S.sp, S.op, S.trip ? 0 : S.fin]); if (S.hist.length > 300) S.hist.shift(); }
    checkScenario();
  };
  const checkScenario = () => { if (!scen) return; const k = scen, st = A.store.state.sim, dev = Math.abs(pv() - S.sp);
    let ok = false;
    if (k === 'A') { if (S.auto && dev < 3) { S.okSince ??= S.t; if (S.t - S.okSince >= 120) ok = true; } else S.okSince = null; }
    if (k === 'B') { if (!S.after && S.fin >= 45 && S.auto && dev < 3 && S.t - S.scenStart > 120) ok = true; }
    if (k === 'C') { if (!S.auto && dev > 15) ok = true; }
    if (k === 'D') { if (S.trip) ok = true; }
    if (ok && !st[k]) { A.store.update(s => s.sim[k] = Date.now()); A.log(`Simulator scenario ${k} completed`, 'simulator'); scenBox(true); } };
  const scenBox = (justDone) => { const s = SCEN[scen]; if (!s) { q('.scenbox').innerHTML = `<p>Choose a scenario above, or experiment freely: change the feed, the setpoint or the mode and watch the trend. Completed: ${['A','B','C','D'].filter(k => A.store.state.sim[k]).join(', ') || 'none yet'}.</p>`; return; }
    const done = !!A.store.state.sim[scen]; q('.scenbox').innerHTML = `<h3 class="h4">${esc(s.title)} ${done ? '<span class="pill good">Completed</span>' : ''}</h3><p>${esc(s.watch)}</p><p class="small">${esc(s.done)}${justDone ? ' <b class="good">Scenario complete.</b>' : ''}</p>`; };
  const tick = () => { if (!document.body.contains(root)) { clearInterval(timer); ro.disconnect(); return; } if (!S.running) return; for (let i = 0; i < speed / 10; i++) step(); paint(); };
  const sync = () => { q('#s-fin').value = S.fin; q('#s-sp').value = S.sp; q('#s-op').value = Math.round(S.op); q('#s-op').disabled = S.auto;
    A.$$('[data-mode]', root).forEach(b => b.classList.toggle('on', (b.dataset.mode === 'auto') === S.auto));
    A.$$('[data-fail]', root).forEach(b => b.classList.toggle('on', b.dataset.fail === S.fail)); A.$$('[data-act]', root).forEach(b => b.classList.toggle('on', b.dataset.act === S.act));
    A.$$('[data-scen]', root).forEach(b => b.classList.toggle('on', b.dataset.scen === scen));
    q('[data-run]').textContent = S.running ? 'Pause' : 'Start'; q('[data-run]').classList.toggle('on', S.running); paint(); };
  const Y = p => 198 - p / 100 * 116;
  const paint = () => { const p = pv(), fo = fout();
    q('#s-liq').setAttribute('y', Y(p)); q('#s-liq').setAttribute('height', 200 - Y(p));
    [['#s-spl', S.sp], ['#s-lah', M.lah], ['#s-trip', M.trip]].forEach(([id, v]) => { q(id).setAttribute('y1', Y(v)); q(id).setAttribute('y2', Y(v)); });
    q('#s-laht').setAttribute('y', Y(M.lah) + 4); q('#s-tript').setAttribute('y', Y(M.trip) - 2);
    q('#s-pvt').textContent = `Level ${p.toFixed(0)}%`; q('#s-mode').textContent = S.auto ? 'AUTO' : 'MAN'; q('#s-fail').textContent = S.fail;
    q('#s-lcv').classList.toggle('shut', opening() < 0.03); q('#s-esdv').classList.toggle('shut', S.trip); q('#s-tripsig').classList.toggle('on', S.trip);
    q('#s-banner').textContent = S.trip ? 'TEACHING TRIP: LSHH-102 → I-101 → ESDV-101 CLOSED' : p >= M.lah ? 'LAH-101: HIGH LEVEL ALARM' : p <= M.lal ? 'LAL-101: LOW LEVEL ALARM' : '';
    q('#r-fin').textContent = (S.trip ? 0 : S.fin).toFixed(0) + ' m³/h'; q('#r-fout').textContent = fo.toFixed(1) + ' m³/h'; q('#r-pv').textContent = p.toFixed(1) + '%'; q('#r-sp').textContent = S.sp + '%'; q('#r-op').textContent = S.op.toFixed(0) + '%';
    const mm = Math.floor(S.t / 60), ss = String(S.t % 60).padStart(2, '0'); q('#r-mode').textContent = `${S.auto ? 'Auto' : 'Manual'} · ${mm}:${ss}`;
    q('#o-fin').textContent = S.fin + ' m³/h'; q('#o-sp').textContent = S.sp + '%'; q('#o-op').textContent = Math.round(S.op) + '%'; if (!S.auto) q('#s-op').value = Math.round(S.op);
    q('[data-ttrip]').hidden = !S.trip;
    const right = (S.fail === 'FC' && S.act === 'D') || (S.fail === 'FO' && S.act === 'R');
    q('.simmsg').innerHTML = S.trip ? '<b class="bad">Teaching trip.</b> The simulated LSHH-102 reached its trip point and ESDV-101 closed, so feed is now zero. In a plant, a trip is reset only after the cause is understood and under site procedures. Here you can reset it once level is below 75%.'
      : !S.auto ? 'Manual (open loop): the output stays where you put it. If feed and outflow do not match, the level drifts and nothing corrects it.'
      : right ? 'Automatic (closed loop): LIC-101 compares level with setpoint and moves LCV-101 to correct any difference.'
      : '<b class="bad">Mismatch.</b> With this valve fail action the controller pushes the wrong way: rising level closes the outlet.';
    drawTrend(); };
  const tsvg = q('.trendsvg');
  const drawTrend = () => { const W = tsvg.clientWidth, H = tsvg.clientHeight; if (!W) return; const padL = 34, padR = 40, n = 300;
    const X = i => padL + (W - padL - padR) * i / (n - 1), Yp = v => 10 + (H - 32) * (1 - v / 100), Yf = v => Yp(v / 60 * 100);
    const off = n - S.hist.length, path = (k, f) => S.hist.map((h, i) => `${i ? 'L' : 'M'}${X(i + off).toFixed(1)} ${f(h[k]).toFixed(1)}`).join(' ');
    tsvg.innerHTML = [0, 50, 100].map(v => `<line x1="${padL}" x2="${W - padR}" y1="${Yp(v)}" y2="${Yp(v)}" class="grid"/><text x="${padL - 6}" y="${Yp(v) + 4}" text-anchor="end" class="ax">${v}</text>`).join('')
      + [0, 30, 60].map(v => `<text x="${W - padR + 6}" y="${Yf(v) + 4}" class="ax">${v}</text>`).join('')
      + `<line x1="${padL}" x2="${W - padR}" y1="${Yp(M.trip)}" y2="${Yp(M.trip)}" class="tripg"/><text x="${padL + 4}" y="${Yp(M.trip) - 4}" class="ax red">trip ${M.trip}%</text>`
      + `<path d="${path(3, Yf)}" class="tfd"/><path d="${path(1, Yp)}" class="tsp"/><path d="${path(2, Yp)}" class="top"/><path d="${path(0, Yp)}" class="tpv"/><text x="${W - padR}" y="${H - 6}" text-anchor="end" class="ax">last 10 simulated minutes</text>`; };
  const ro = new ResizeObserver(drawTrend); ro.observe(tsvg);
  root.addEventListener('input', e => { const id = e.target.id;
    if (id === 's-fin') { S.fin = +e.target.value; S.after = null; } if (id === 's-sp') S.sp = +e.target.value;
    if (id === 's-op') { S.op = +e.target.value; S.I = S.op; } paint(); });
  root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.dataset.scen) { scen = b.dataset.scen; const s = SCEN[scen]; reset(s.set); S.scenStart = 0; S.after = s.after ? {...s.after} : null; A.setCtx({quiz:'Simulator ' + s.title}); scenBox(); sync(); }
    if (b.dataset.run) { S.running = !S.running; sync(); }
    if (b.dataset.reset) { scen = null; reset(); scenBox(); }
    if (b.dataset.speed) { speed = speed === 10 ? 30 : 10; b.textContent = `Speed ${speed}×`; }
    if (b.dataset.mode) { const auto = b.dataset.mode === 'auto'; if (auto && !S.auto) { const e2 = S.act === 'D' ? pv() - S.sp : S.sp - pv(); S.I = S.op - M.Kc * e2; } S.auto = auto; sync(); }
    if (b.dataset.fail) { S.fail = b.dataset.fail; sync(); } if (b.dataset.act) { S.act = b.dataset.act; sync(); }
    if (b.dataset.ttrip) { if (pv() < M.lah) { S.trip = false; paint(); } else q('.simmsg').innerHTML = 'Level is still above 75%. In this teaching model the trip can only be reset once level is back below the high alarm.'; }
  });
  reset(); scenBox(); timer = setInterval(tick, 100);
  root._sim = {S, step, pv, reset};
}
A.sim = { init, M, SCEN, drawing };
}
