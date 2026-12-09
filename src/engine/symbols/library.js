import { SYM, baseSymSVG, baseSymAt } from './base.js';
import { DRAWIO_STENCILS } from './drawio-stencils.js';
/* OpenPID: engineering symbol library (drawn for this course).
   Valve symbols are composed from a body + an operator/actuator + optional fail-position or annotation text,
   following common industry drafting practice. Many companies draw these differently: every symbol here is
   classified in the data as "common practice", "ISA-style" or "illustrative / project-specific", and the
   project's own legend sheet always takes precedence.
   Key grammar for generated valve symbols:  v_<body>_<operator>[_f<FAILCODE>][_a<ANNOTATION>]
   e.g. v_globe_diaph_fFC, v_gate_hw, v_ball_mov, v_check_none_aDP */
const SW = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const S = (vb, body, label) => ({vb, body:`<g ${SW}>${body}</g>`, label});
const F = 'fill="currentColor"', PAPER = 'style="fill:var(--paper,#fff)"';
const T = (x, y, t, fs = 9, a = 'middle') => `<text x="${x}" y="${y}" font-size="${fs}" text-anchor="${a}" fill="currentColor" stroke="none" font-family="IBM Plex Sans Condensed,Arial Narrow,Arial,sans-serif" font-weight="700">${t}</text>`;
const BT = `<path d="M5 27 L24 36 L5 45 Z M43 27 L24 36 L43 45 Z"/>`;
/* ---------- valve bodies (centre 24,36 in a 48 x 48 box; pipe enters at x=0 and x=48 on y=36) ---------- */
const BODY = {
  gate: [BT, 'Gate-type (two triangles)'],
  globe: [BT + `<circle cx="24" cy="36" r="3.3" ${F}/>`, 'Globe (dot at the seat)'],
  ball: [BT + `<circle cx="24" cy="36" r="5.6" ${PAPER}/>`, 'Ball (circle)'],
  butterfly: [BT + `<path d="M24 26 V46"/><circle cx="24" cy="36" r="2.4" ${F}/>`, 'Butterfly (disc on a shaft)'],
  plug: [BT + `<rect x="20" y="31.5" width="8" height="9" ${F}/>`, 'Plug (filled block)'],
  diaphragm: [BT + `<path d="M15 28 A9 7 0 0 1 33 28"/>`, 'Diaphragm (arc over the body)'],
  pinch: [`<path d="M5 27 V45 M43 27 V45 M5 27 Q24 40 43 27 M5 45 Q24 32 43 45"/>`, 'Pinch (illustrative)'],
  needle: [BT + `<path d="M19.5 27 H28.5 L24 34 Z" ${F}/>`, 'Needle (pointed stem)'],
  check: [`<path d="M5 27 L24 36 L5 45 Z"/><path d="M43 27 L24 36 L43 45 Z" ${F}/><path d="M24 26 V46"/>`, 'Check (flow from the open side)'],
  angle: [`<path d="M16 47 L24 36 L32 47 Z M43 28 L24 36 L43 44 Z"/>`, 'Angle body'],
  three: [`<path d="M5 28 L24 36 L5 44 Z M43 28 L24 36 L43 44 Z M16 47.5 L24 36 L32 47.5 Z"/>`, 'Three-way body'],
  four: [`<path d="M5 29 L24 36 L5 43 Z M43 29 L24 36 L43 43 Z M17 47.5 L24 36 L31 47.5 Z M17 24.5 L24 36 L31 24.5 Z"/>`, 'Four-way body'],
  nc: [`<path d="M5 27 L24 36 L5 45 Z M43 27 L24 36 L43 45 Z" ${F}/>`, 'Normally closed (filled)'],
};
/* ---------- operators and actuators (above the body) ---------- */
const box = (t, fs = 10) => `<path d="M24 36 V22"/><rect x="13" y="6" width="22" height="16" ${PAPER}/>` + T(24, 18, t, fs);
const ACT = {
  none: ['', 'no operator shown'],
  hw: [`<path d="M24 36 V10 M15 10 H33"/>`, 'handwheel'],
  lever: [`<path d="M24 36 V16 L38 8"/>`, 'lever'],
  gear: [`<path d="M24 36 V21"/><rect x="17" y="13" width="14" height="8" ${PAPER}/><path d="M24 13 V6 M16 6 H32"/>`, 'gear operator'],
  mov: [box('M', 11), 'electric motor actuator'],
  diaph: [`<path d="M24 36 V20"/><path d="M12 20 A12 11 0 0 1 36 20 Z" ${PAPER}/>`, 'pneumatic diaphragm actuator'],
  piston: [`<path d="M24 36 V22"/><rect x="13" y="6" width="22" height="16" ${PAPER}/><path d="M16 14 H32"/>`, 'pneumatic piston actuator'],
  spring: [`<path d="M24 36 V22"/><rect x="13" y="4" width="22" height="18" ${PAPER}/><path d="M15 8 H33"/><path d="M17 12 l2.5 7 l2.5 -7 l2.5 7 l2.5 -7 l2.5 7 l2.5 -7"/>`, 'spring-return actuator'],
  dbl: [`<path d="M24 36 V22"/><rect x="13" y="6" width="22" height="16" ${PAPER}/><path d="M16 14 H32 M6 9 H13 M6 19 H13 M35 9 H42 M35 19 H42"/>`, 'double-acting actuator (ports both sides)'],
  hyd: [box('H', 11), 'hydraulic actuator'],
  eh: [box('EH', 9), 'electro-hydraulic actuator'],
  sol: [box('S', 11), 'solenoid operator'],
  weight: [`<path d="M24 36 V20 L41 13"/><rect x="36" y="7" width="8" height="8" ${F}/>`, 'weighted lever (quick-closing)'],
  float: [`<path d="M24 36 V24 L40 24 V14"/><circle cx="40" cy="9" r="5" ${PAPER}/>`, 'float and lever'],
  bonnet: [`<path d="M24 36 V8 M15 8 H33"/><rect x="20" y="14" width="8" height="18" ${PAPER}/>`, 'extended bonnet (cryogenic)'],
  pilot: [`<path d="M24 36 V20"/><path d="M12 20 A12 11 0 0 1 36 20 Z" ${PAPER}/><path d="M36 15 H44 V36 H43" stroke-dasharray="2.5 2"/>`, 'self-operated (sensing line)'],
};
function genValve(key) {
  const m = /^v_([a-z]+)_([a-z]+)(?:_f([A-Z]+))?(?:_a([A-Za-z0-9\-/.]+))?$/.exec(key); if (!m || !BODY[m[1]] || !ACT[m[2]]) return null;
  const [, b, a, fail, ann] = m; const h = fail ? 58 : 48;
  let body = ACT[a][0] + BODY[b][0];
  if (fail) body += T(24, 57, fail, 9);
  if (ann) body += T(ann.length > 3 ? 7 : 6, a === 'none' ? 20 : 8, ann, ann.length > 3 ? 7.5 : 8.5, 'start');
  return S(`0 0 48 ${h}`, body, `${BODY[b][1]} valve, ${ACT[a][1]}${fail ? ', fail ' + fail : ''}${ann ? ', annotated ' + ann : ''}`);
}
/* ---------- relief devices (angle body: inlet from below, outlet to the right) ---------- */
const AB = `<path d="M17 46 H31 L24 31 Z M40 24 V38 L24 31 Z"/>`;
const SPR = `<path d="M24 31 V25 M24 25 l-5 -2 l10 -4 l-10 -4 l10 -4 l-5 -2 M19 8 H29"/>`;
const own = {
  r_psv: S('0 0 48 48', AB + SPR, 'Spring-loaded pressure relief valve'),
  r_bellows: S('0 0 48 48', AB + SPR + `<path d="M9 18 h6 M9 21 h6 M9 24 h6"/>` + T(12, 13, 'B', 8), 'Balanced bellows relief valve (bellows mark is illustrative)'),
  r_pilot: S('0 0 48 48', AB + `<path d="M24 31 V14"/><path d="M14 14 A10 9 0 0 1 34 14 Z" ${PAPER}/><rect x="2" y="4" width="10" height="9" ${PAPER}/><path d="M7 13 V40 H17" stroke-dasharray="2.5 2"/><path d="M12 8 H17"/>`, 'Pilot-operated relief valve (pilot shown as a box)'),
  r_tsv: S('0 0 48 48', AB + SPR + T(8, 44, 'T', 9), 'Thermal relief valve (small, liquid service)'),
  r_vac: S('0 0 48 48', `<path d="M17 4 H31 L24 19 Z M40 26 V12 L24 19 Z M24 19 V27 M24 27 l-5 2 l10 4 l-10 4 l10 4 l-5 2 M19 44 H29"/>` + T(42, 46, 'V', 9), 'Vacuum relief valve (opens inward; illustrative)'),
  r_pv: S('0 0 48 48', `<path d="M24 46 V34"/><rect x="10" y="12" width="28" height="22" ${PAPER}/><path d="M10 12 L24 4 L38 12"/>` + T(24, 28, 'P/V', 9), 'Pressure-vacuum (breather) valve on a tank nozzle'),
  r_rd: S('0 0 48 24', `<path d="M2 12 H19 M29 12 H46 M19 2 V22 M29 2 V22"/><path d="M21 3 Q30 12 21 21"/>`, 'Rupture (bursting) disc between holders'),
  r_rdangle: S('0 0 48 48', `<path d="M24 46 V30 M16 30 H32 M16 24 H32 M24 24 V12 H44"/><path d="M17 28 Q24 20 31 28"/>`, 'Rupture disc on a relief branch'),
  r_rpin: S('0 0 48 48', AB + `<path d="M24 31 V12 M19 12 H29"/><path d="M21 22 L27 18"/>` + T(10, 18, 'RP', 8), 'Rupture (buckling) pin valve (illustrative)'),
  r_erv: S('0 0 48 48', `<path d="M4 40 H44 M14 40 V30 H34 V40"/><path d="M12 30 L36 22"/><circle cx="12" cy="30" r="1.8" ${F}/>` + T(24, 16, 'ERV', 8), 'Emergency relief vent / hatch on a tank roof (illustrative)'),
  r_srv: S('0 0 48 48', AB + SPR + `<path d="M28 16 L36 12"/>`, 'Safety relief valve with lifting lever'),
  /* ---------- special valves not covered by the generator ---------- */
  x_trap: S('0 0 48 24', `<path d="M2 12 H15 M33 12 H46"/><circle cx="24" cy="12" r="9" ${PAPER}/>` + T(24, 15.5, 'T', 10), 'Steam trap'),
  x_arc: S('0 0 48 48', `<path d="M5 27 L24 36 L5 45 Z"/><path d="M43 27 L24 36 L43 45 Z" ${F}/><path d="M24 26 V46 M24 26 V10 H40"/><path d="M36 6 L40 10 L36 14"/>` + T(14, 16, 'ARC', 7.5), 'Automatic recirculation valve (illustrative: check body with bypass port)'),
  x_flushbtm: S('0 0 48 48', `<path d="M4 6 H44 M4 6 V2 M44 6 V2"/><path d="M15 6 L24 22 L33 6"/><path d="M24 22 V30 L40 30"/><path d="M10 30 H20"/>` + T(10, 44, 'FB', 8, 'start'), 'Flush-bottom tank valve (illustrative)'),
  x_ef: S('0 0 48 48', `<path d="M5 27 L24 36 L5 45 Z"/><path d="M43 27 L24 36 L43 45 Z" ${F}/><path d="M24 26 V46"/>` + T(24, 18, 'EF', 9), 'Excess-flow valve (check-type body, annotated)'),
  x_float: S('0 0 48 48', ACT.float[0] + BT, 'Float valve'),
  x_dbbv: S('0 0 64 48', `<path d="M2 36 H62"/><path d="M6 29 L18 36 L6 43 Z M30 29 L18 36 L30 43 Z M34 29 L46 36 L34 43 Z M58 29 L46 36 L58 43 Z"/><path d="M32 36 V16 M27 16 L32 12 L37 16 Z"/><path d="M32 12 V4"/>` + T(32, 28, '', 7), 'Double block and bleed (single body with bleed)'),
  /* ---------- fittings (single-line representation as on piping drawings) ---------- */
  f_elbow90: S('0 0 48 48', `<path d="M4 42 H28 Q42 42 42 28 V4"/><circle cx="28" cy="42" r="2.2" ${F}/><circle cx="42" cy="28" r="2.2" ${F}/>`, '90° long-radius elbow (dots = butt welds)'),
  f_elbow90sr: S('0 0 48 48', `<path d="M4 42 H34 Q42 42 42 34 V4"/><circle cx="34" cy="42" r="2.2" ${F}/><circle cx="42" cy="34" r="2.2" ${F}/>` + T(20, 32, 'SR', 8), '90° short-radius elbow'),
  f_elbow45: S('0 0 48 48', `<path d="M4 42 H22 L42 22 V4" /><circle cx="22" cy="42" r="2.2" ${F}/><circle cx="34" cy="30" r="2.2" ${F}/>`, '45° elbow'),
  f_return: S('0 0 48 48', `<path d="M4 10 H28 A14 14 0 0 1 28 38 H4"/><circle cx="28" cy="10" r="2.2" ${F}/><circle cx="28" cy="38" r="2.2" ${F}/>`, '180° return bend'),
  f_miter: S('0 0 48 48', `<path d="M4 42 H24 L34 36 L40 26 L42 4"/><path d="M24 38 V46 M30 32 L38 40 M36 24 L46 28"/>`, 'Mitre bend (segments)'),
  f_bend: S('0 0 48 48', `<path d="M4 42 H14 Q42 42 42 14 V4"/>` + T(32, 44, 'R=3D', 7), 'Pipe bend (radius stated, e.g. 3D or 5D)'),
  f_tee: S('0 0 48 32', `<path d="M2 24 H46 M24 24 V2"/><circle cx="14" cy="24" r="2.2" ${F}/><circle cx="34" cy="24" r="2.2" ${F}/><circle cx="24" cy="13" r="2.2" ${F}/>`, 'Equal tee'),
  f_rtee: S('0 0 48 32', `<path d="M2 24 H46"/><path d="M24 24 V2" stroke-width="1"/><circle cx="14" cy="24" r="2.2" ${F}/><circle cx="34" cy="24" r="2.2" ${F}/><circle cx="24" cy="13" r="1.8" ${F}/>` + T(34, 12, 'RT', 8), 'Reducing tee (smaller branch)'),
  f_lateral: S('0 0 48 32', `<path d="M2 26 H46 M18 26 L38 4"/>`, 'Lateral (45° branch)'),
  f_cross: S('0 0 48 48', `<path d="M2 24 H46 M24 2 V46"/>`, 'Cross'),
  f_wye: S('0 0 48 48', `<path d="M24 46 V26 L8 6 M24 26 L40 6"/>`, 'Wye (Y) fitting'),
  f_stubin: S('0 0 48 32', `<path d="M2 26 H46 M24 26 V2"/>` + T(34, 14, 'SI', 8), 'Stub-in (pipe-to-pipe branch, reinforced if required)'),
  f_weldolet: S('0 0 48 32', `<path d="M2 28 H46"/><path d="M17 28 L20 18 H28 L31 28" ${PAPER}/><path d="M24 18 V2"/>` + T(38, 12, 'WOL', 7.5), 'Weldolet (butt-weld branch outlet)'),
  f_sockolet: S('0 0 48 32', `<path d="M2 28 H46"/><path d="M17 28 L20 18 H28 L31 28" ${PAPER}/><path d="M22 18 V8 M26 18 V8 M24 12 V2"/>` + T(38, 12, 'SOL', 7.5), 'Sockolet (socket-weld branch outlet)'),
  f_threadolet: S('0 0 48 32', `<path d="M2 28 H46"/><path d="M17 28 L20 18 H28 L31 28" ${PAPER}/><path d="M24 18 V2 M20 14 H28 M20 10 H28"/>` + T(38, 12, 'TOL', 7.5), 'Threadolet (threaded branch outlet)'),
  f_elbolet: S('0 0 48 48', `<path d="M4 42 H28 Q42 42 42 28 V4"/><path d="M33 36 L38 30 L44 36" ${PAPER}/><path d="M38 32 L28 22"/>` + T(14, 30, 'EOL', 7.5), 'Elbolet (branch on an elbow)'),
  f_latrolet: S('0 0 48 32', `<path d="M2 28 H46"/><path d="M14 28 L20 20 L28 22 L28 28" ${PAPER}/><path d="M24 21 L38 4"/>` + T(10, 12, 'LOL', 7.5), 'Latrolet (45° branch outlet)'),
  f_nipolet: S('0 0 48 32', `<path d="M2 28 H46"/><path d="M19 28 L21 22 H27 L29 28" ${PAPER}/><path d="M24 22 V2 M21 10 H27"/>` + T(38, 12, 'NOL', 7.5), 'Nipolet (outlet with integral nipple)'),
  f_sweepolet: S('0 0 48 32', `<path d="M2 28 H46"/><path d="M10 28 Q20 26 21 16 H27 Q28 26 38 28" ${PAPER}/><path d="M24 16 V2"/>`, 'Sweepolet (contoured branch outlet)'),
  f_conred: S('0 0 48 24', `<path d="M2 12 H10 M38 12 H46 M10 3 L38 8 V16 L10 21 Z"/>`, 'Concentric reducer'),
  f_eccred: S('0 0 48 24', `<path d="M2 12 H10 M38 7.5 H46 M10 3 L38 3 V12 L10 21 Z"/>` + T(24, 22.5, 'FSU', 6.5), 'Eccentric reducer (flat side up shown)'),
  f_eccredfsd: S('0 0 48 24', `<path d="M2 12 H10 M38 16.5 H46 M10 3 L38 12 V21 L10 21 Z"/>` + T(24, 9, 'FSD', 6.5), 'Eccentric reducer (flat side down shown)'),
  f_swage: S('0 0 48 24', `<path d="M2 12 H8 M40 12 H46 M8 4 H18 L32 9 H40 V15 H32 L18 20 H8 Z"/>`, 'Swage nipple (concentric)'),
  f_redflange: S('0 0 48 24', `<path d="M2 12 H22 M30 12 H46 M22 2 V22 M30 4 V20"/>` + T(38, 7, 'R', 8), 'Reducing flange'),
  f_redbush: S('0 0 48 24', `<path d="M2 12 H18 M30 12 H46 M18 4 H30 V20 H18 Z M22 8 H30 M22 16 H30"/>`, 'Reducing bushing / insert'),
  f_cap: S('0 0 48 24', `<path d="M2 12 H30 M30 4 A8 8 0 0 1 30 20 Z"/>`, 'Butt-weld cap'),
  f_plug: S('0 0 48 24', `<path d="M2 12 H30"/><rect x="30" y="7" width="10" height="10" ${F}/>`, 'Threaded plug'),
  f_bullplug: S('0 0 48 24', `<path d="M2 12 H24 M24 6 H32 Q42 6 42 12 Q42 18 32 18 H24 Z"/>`, 'Bull plug'),
  f_coupling: S('0 0 48 24', `<path d="M2 12 H46"/><rect x="18" y="6" width="12" height="12" ${PAPER}/>`, 'Full coupling'),
  f_halfcoupling: S('0 0 48 32', `<path d="M2 28 H46"/><rect x="19" y="16" width="10" height="12" ${PAPER}/><path d="M24 16 V2"/>`, 'Half coupling (small-bore branch)'),
  f_union: S('0 0 48 24', `<path d="M2 12 H46 M20 4 V20 M28 4 V20"/>` + T(24, 3, 'U', 0.1) + `<path d="M20 4 H28 M20 20 H28"/>`, 'Union'),
  f_nipple: S('0 0 48 24', `<path d="M2 12 H46 M16 6 V18 M32 6 V18"/>` + T(24, 9, 'NIP', 7), 'Pipe nipple'),
  f_stubend: S('0 0 48 24', `<path d="M2 12 H24 M24 4 V20 M28 2 V22"/>` + T(38, 9, 'LJ', 8), 'Stub end with lap-joint flange'),
  /* ---------- joints (single-line) ---------- */
  j_bw: S('0 0 48 24', `<path d="M2 12 H46"/><circle cx="24" cy="12" r="3" ${F}/>`, 'Butt weld'),
  j_sw: S('0 0 48 24', `<path d="M2 12 H46 M20 6 V18 M20 6 H28 M20 18 H28"/>`, 'Socket weld'),
  j_thd: S('0 0 48 24', `<path d="M2 12 H46 M20 7 V17 M24 7 V17 M28 7 V17"/>`, 'Threaded joint'),
  j_flg: S('0 0 48 24', `<path d="M2 12 H46 M20 3 V21 M28 3 V21"/>`, 'Flanged joint'),
  j_union: S('0 0 48 24', `<path d="M2 12 H46 M20 4 V20 M28 4 V20 M20 4 H28 M20 20 H28"/>`, 'Union'),
  j_groove: S('0 0 48 24', `<path d="M2 12 H46"/><rect x="18" y="5" width="12" height="14" rx="5" ${PAPER}/>` + T(24, 15, 'G', 8), 'Grooved mechanical coupling'),
  j_comp: S('0 0 48 24', `<path d="M2 12 H46 M18 5 L22 12 L18 19 M30 5 L26 12 L30 19"/>`, 'Compression fitting'),
  j_bell: S('0 0 48 24', `<path d="M2 12 H46 M22 4 Q30 4 30 12 Q30 20 22 20"/>`, 'Bell and spigot joint'),
  j_solvent: S('0 0 48 24', `<path d="M2 12 H46 M20 6 V18 M20 6 H28 M20 18 H28"/>` + T(24, 4.5, 'SC', 6.5), 'Solvent-cemented joint (plastic)'),
  j_fusion: S('0 0 48 24', `<path d="M2 12 H46"/><path d="M21 7 Q24 12 21 17 M27 7 Q24 12 27 17"/>`, 'Fusion-welded joint (thermoplastic)'),
  j_flex: S('0 0 48 24', `<path d="M2 12 H10 q3.5 -8 7 0 t7 0 t7 0 t7 0 H46 M10 4 V20 M38 4 V20"/>`, 'Flexible connector'),
  j_specbreak: S('0 0 48 32', `<path d="M2 16 H46"/><path d="M24 4 V28" stroke-dasharray="3 2"/>` + T(14, 8, 'A1A', 7) + T(34, 8, 'C1A', 7), 'Specification break (class change)'),
  j_insul: S('0 0 48 24', `<path d="M2 12 H46 M20 3 V21 M28 3 V21"/><path d="M22 5 L26 9 M22 10 L26 14 M22 15 L26 19"/>` + T(24, 3, '', 1), 'Insulating flange joint'),
  /* ---------- flange cross-sections (teaching illustrations, not to scale) ---------- */
  gx_wn: S('0 0 80 60', `<path d="M4 18 H34 L48 12 V4 H56 V56 H48 V48 L34 42 H4"/><path d="M4 24 H76 M4 36 H76" stroke-dasharray="3 2"/><path d="M56 30 H76"/><circle cx="34" cy="18" r="2" ${F}/><circle cx="34" cy="42" r="2" ${F}/>`, 'Weld-neck flange (section)'),
  gx_so: S('0 0 80 60', `<path d="M4 22 H60 M4 38 H60 M44 4 V22 M44 38 V56 M44 4 H54 V56 H44"/><path d="M42 22 l2 -3 M42 38 l2 3"/><circle cx="58" cy="22" r="1.6" ${F}/>`, 'Slip-on flange (section)'),
  gx_sw: S('0 0 80 60', `<path d="M4 22 H48 M4 38 H48 M40 8 V22 M40 38 V52 M40 8 H56 V52 H40 M48 22 V26 H56 M48 38 V34 H56"/><circle cx="40" cy="22" r="1.6" ${F}/>`, 'Socket-weld flange (section)'),
  gx_thd: S('0 0 80 60', `<path d="M4 22 H50 M4 38 H50 M40 8 V22 M40 38 V52 M40 8 H54 V52 H40"/><path d="M42 22 l2 -3 l2 3 l2 -3 l2 3 M42 38 l2 3 l2 -3 l2 3 l2 -3"/>`, 'Threaded flange (section)'),
  gx_lj: S('0 0 80 60', `<path d="M4 22 H54 V14 H58 V46 H54 V38 H4"/><path d="M42 12 H52 V48 H42 Z" ${PAPER}/>` + T(66, 33, 'stub', 8), 'Lap-joint flange on a stub end (section)'),
  gx_blind: S('0 0 80 60', `<path d="M4 22 H34 L46 14 V6 H54 V54 H46 V46 L34 38 H4"/><rect x="56" y="6" width="10" height="48" ${F}/>`, 'Blind flange bolted to a weld-neck flange (section)'),
  gx_lwn: S('0 0 80 60', `<path d="M4 20 H62 V6 H70 V54 H62 V40 H4"/><path d="M4 30 H76" stroke-dasharray="3 2"/>` + T(30, 34, 'long neck', 8), 'Long weld-neck flange / nozzle (section)'),
  gx_orifice: S('0 0 80 60', `<path d="M4 22 H32 M4 38 H32 M48 22 H76 M48 38 H76 M32 6 V54 M48 6 V54 M32 6 H36 V54 M48 6 H44 V54"/><path d="M40 4 V22 M40 38 V56" stroke-width="2.4"/><path d="M34 12 H26 M46 12 H54"/>` + T(40, 2.5, '', 1), 'Orifice flange pair with plate and taps (section)'),
  gx_reducing: S('0 0 80 60', `<path d="M4 26 H50 M4 34 H50 M44 4 V26 M44 34 V56 M44 4 H54 V56 H44 M54 18 H76 M54 42 H76"/>`, 'Reducing flange (section)'),
  gx_spectacle: S('0 0 80 60', `<circle cx="22" cy="30" r="14" ${F}/><path d="M36 30 H44"/><circle cx="58" cy="30" r="14"/><circle cx="58" cy="30" r="7"/>`, 'Spectacle blind (face view)'),
  gf_rf: S('0 0 80 60', `<path d="M10 8 H34 V20 H40 V40 H34 V52 H10"/><path d="M70 8 H46 V20 H40 M46 40 V52 H70 M46 20 V40"/><rect x="39" y="20" width="2" height="20" ${F}/>`, 'Raised face (RF) joint with flat gasket'),
  gf_ff: S('0 0 80 60', `<path d="M10 8 H39 V52 H10 M70 8 H41 V52 H70"/><rect x="39" y="8" width="2" height="44" ${F}/>`, 'Flat face (FF) joint with full-face gasket'),
  gf_rtj: S('0 0 80 60', `<path d="M10 8 H37 V52 H10 M70 8 H43 V52 H70"/><path d="M37 24 H34 V32 H37 M43 24 H46 V32 H43"/><path d="M36 25 h8 v6 h-8 Z" ${F}/>`, 'Ring-type joint (RTJ) with metal ring in grooves'),
  gf_tg: S('0 0 80 60', `<path d="M10 8 H38 V24 H42 V36 H38 V52 H10 M70 8 H44 V22 H41 V38 H44 V52 H70"/>`, 'Tongue and groove (T&G) facing'),
  gf_mf: S('0 0 80 60', `<path d="M10 8 H38 V20 H42 V40 H38 V52 H10 M70 8 H44 V18 H41 V42 H44 V52 H70"/>`, 'Male and female (M&F) facing'),
  /* ---------- pipe specialties ---------- */
  x_tstrainer: S('0 0 48 32', `<path d="M2 24 H46 M24 24 V4 M18 4 H30"/><path d="M20 20 V8 M28 20 V8" stroke-dasharray="2.5 2"/>`, 'T-strainer'),
  x_duplex: S('0 0 64 40', `<path d="M2 20 H10 M54 20 H62 M10 20 V8 H54 V20 M10 20 V32 H54 V20"/><rect x="22" y="4" width="8" height="8" ${PAPER}/><rect x="34" y="28" width="8" height="8" ${PAPER}/><path d="M24 6 V10 M36 30 V34" stroke-dasharray="1.5 1.5"/>`, 'Duplex strainer (two baskets, one in service)'),
  x_temp: S('0 0 48 24', `<path d="M2 12 H46 M18 2 V22 M26 2 V22"/><path d="M26 5 L40 12 L26 19" stroke-dasharray="2.5 2"/>` + T(10, 6, 'TS', 7), 'Temporary (cone) strainer between flanges'),
  x_filter: S('0 0 48 40', `<path d="M2 32 H12 M36 32 H46"/><rect x="12" y="4" width="24" height="34" rx="5" ${PAPER}/><path d="M16 34 L32 8" stroke-dasharray="3 2"/>`, 'Inline filter housing'),
  x_sight: S('0 0 48 24', `<path d="M2 12 H14 M34 12 H46"/><circle cx="24" cy="12" r="9" ${PAPER}/><circle cx="24" cy="12" r="4"/>`, 'Sight glass (inline)'),
  x_sfi: S('0 0 48 24', `<path d="M2 12 H14 M34 12 H46"/><circle cx="24" cy="12" r="9" ${PAPER}/><path d="M24 4 V20 M20 8 L24 12 L28 8"/>`, 'Sight flow indicator (flapper or rotor)'),
  x_flame: S('0 0 48 24', `<path d="M2 12 H14 M34 12 H46"/><rect x="14" y="3" width="20" height="18" ${PAPER}/><path d="M14 3 L34 21 M14 21 L34 3 M24 3 V21"/>`, 'Flame arrester'),
  x_det: S('0 0 48 24', `<path d="M2 12 H12 M36 12 H46"/><rect x="12" y="2" width="24" height="20" ${PAPER}/><path d="M12 2 L36 22 M12 22 L36 2 M18 2 V22 M30 2 V22"/>` + T(24, 31, '', 1), 'Detonation arrester'),
  x_expjoint: S('0 0 48 24', `<path d="M2 12 H12 M36 12 H46 M12 4 V20 M36 4 V20 M12 4 L16 20 L20 4 L24 20 L28 4 L32 20 L36 4"/>`, 'Expansion joint (bellows)'),
  x_hose: S('0 0 48 24', `<path d="M2 12 H6 q4.5 -9 9 0 t9 0 t9 0 t9 0 H46"/>`, 'Flexible hose'),
  x_ro: S('0 0 48 24', `<path d="M2 12 H46 M22 2 V9 M22 15 V22 M26 2 V9 M26 15 V22"/>` + T(24, 31, '', 1) + T(38, 7, 'RO', 8), 'Restriction orifice'),
  x_orifice: S('0 0 48 24', `<path d="M2 12 H46 M24 2 V10 M24 14 V22 M16 2 V22 M32 2 V22"/>` + T(10, 7, 'FE', 7), 'Orifice plate assembly (flow element)'),
  x_silencer: S('0 0 48 32', `<path d="M24 30 V22"/><rect x="12" y="2" width="24" height="20" rx="3" ${PAPER}/><path d="M16 8 H32 M16 12 H32 M16 16 H32"/>`, 'Vent silencer'),
  x_samplecooler: S('0 0 48 40', `<path d="M2 6 H14 M34 6 H46"/><rect x="14" y="2" width="20" height="34" rx="4" ${PAPER}/><path d="M18 8 q6 3 12 0 t-12 6 t12 6 t-12 6 t12 6"/>`, 'Sample cooler'),
  x_mixer: S('0 0 48 24', `<path d="M2 12 H10 M38 12 H46"/><rect x="10" y="4" width="28" height="16" ${PAPER}/><path d="M10 20 L18 4 L26 20 L34 4 L38 12"/>`, 'Static mixer'),
  x_eductor: S('0 0 48 32', `<path d="M2 16 H14 M14 10 L22 14 V18 L14 22 M14 10 V22 M22 14 H26 L32 10 H46 M26 18 L32 22 H46 M24 18 V30"/>`, 'Eductor / ejector'),
  x_airrel: S('0 0 48 40', `<path d="M24 38 V28"/><rect x="14" y="10" width="20" height="18" rx="4" ${PAPER}/><circle cx="24" cy="21" r="4"/><path d="M24 10 V4 M20 4 H28"/>`, 'Air release / vacuum breaker valve (float type)'),
  x_hosecon: S('0 0 48 24', `<path d="M2 12 H28 M28 5 V19 M28 7 H38 M28 17 H38 M38 5 V19"/>` + T(43, 15, 'HC', 7, 'middle'), 'Hose connection with cap or coupling'),
  x_qc: S('0 0 48 24', `<path d="M2 12 H18 M30 12 H46"/><path d="M18 5 H26 L30 12 L26 19 H18 Z" ${PAPER}/>`, 'Quick-connect coupling'),
  x_insjoint: S('0 0 48 24', `<path d="M2 12 H46 M20 3 V21 M28 3 V21"/><path d="M22 6 L26 10 M22 11 L26 15 M22 16 L26 20"/>` + T(38, 6, 'IJ', 8), 'Insulating joint / insulating flange kit'),
  x_drainhub: S('0 0 48 40', `<path d="M24 2 V14"/><path d="M12 22 L18 34 H30 L36 22 Z"/><path d="M6 38 H42"/>`, 'Drain hub / funnel to open or oily-water drain'),
  x_tundish: S('0 0 48 40', `<path d="M24 2 V12 M14 18 L20 30 H28 L34 18 Z M24 30 V38"/><path d="M10 15 H38" stroke-dasharray="2 2"/>`, 'Tundish (visible air break into a drain)'),
  x_dampener: S('0 0 48 40', `<path d="M24 38 V26"/><path d="M12 26 H36 V12 A12 10 0 0 0 12 12 Z" ${PAPER}/><path d="M12 18 H36" stroke-dasharray="3 2"/>`, 'Pulsation dampener'),
  x_spray: S('0 0 48 32', `<path d="M24 2 V14 M18 14 H30 L26 20 H22 Z M18 24 L12 30 M24 24 V30 M30 24 L36 30"/>`, 'Spray nozzle'),
  x_dripleg: S('0 0 48 40', `<path d="M2 8 H46 M24 8 V30"/><path d="M18 30 H30"/><circle cx="24" cy="34" r="4" ${PAPER}/>` + T(24, 37, '', 1), 'Drip leg / condensate pocket (to steam trap)'),
  x_sparger: S('0 0 48 32', `<path d="M24 2 V16 M8 16 H40"/><path d="M12 20 V22 M18 20 V22 M24 20 V22 M30 20 V22 M36 20 V22" stroke-dasharray="1 2"/>`, 'Sparger / distributor (inside equipment)'),
  x_straightener: S('0 0 48 24', `<path d="M2 12 H46 M16 4 V20 M32 4 V20 M16 8 H32 M16 12 H32 M16 16 H32"/>`, 'Flow conditioner / straightener'),
  x_utilstation: S('0 0 48 40', `<path d="M6 34 H42 M14 34 V18 M24 34 V18 M34 34 V18"/><circle cx="14" cy="14" r="3"/><circle cx="24" cy="14" r="3"/><circle cx="34" cy="14" r="3"/>` + T(24, 6, 'US', 8), 'Utility (hose) station'),
  x_shower: S('0 0 48 40', `<path d="M10 38 V8 H30 M30 8 V12 M24 12 H36"/><path d="M26 16 V20 M30 16 V22 M34 16 V20"/>` + T(38, 36, 'SS/EW', 7), 'Safety shower and eyewash'),
  /* ---------- blinds and isolation ---------- */
  b_spectacle_c: S('0 0 48 24', `<circle cx="14" cy="12" r="7" ${F}/><path d="M21 12 H27"/><circle cx="34" cy="12" r="7"/>`, 'Spectacle blind, closed (blind side in the line)'),
  b_spectacle_o: S('0 0 48 24', `<circle cx="14" cy="12" r="7"/><path d="M21 12 H27"/><circle cx="34" cy="12" r="7" ${F}/>`, 'Spectacle blind, open (spacer side in the line)'),
  b_spade: S('0 0 48 24', `<path d="M2 12 H46 M20 2 V22 M28 2 V22"/><rect x="22" y="4" width="4" height="16" ${F}/><path d="M24 4 V0"/>` + T(38, 7, 'SB', 8), 'Spade (paddle) blind between flanges'),
  b_spacer: S('0 0 48 24', `<path d="M2 12 H46 M20 2 V22 M28 2 V22"/><rect x="22" y="4" width="4" height="16" ${PAPER}/>` + T(38, 7, 'SP', 8), 'Spacer (paddle spacer / ring spacer)'),
  b_blindflg: S('0 0 48 24', `<path d="M2 12 H24 M24 3 V21"/><rect x="27" y="3" width="5" height="18" ${F}/>`, 'Blind flange'),
  b_lineblind: S('0 0 48 32', `<path d="M2 20 H46 M20 10 V30 M28 10 V30"/><rect x="21" y="2" width="6" height="8" ${PAPER}/><path d="M18 6 H30"/>` + T(38, 9, 'LB', 8), 'Line blind valve (mechanical blind changer, illustrative)'),
  b_spool: S('0 0 64 24', `<path d="M2 12 H14 M50 12 H62 M14 3 V21 M18 3 V21 M46 3 V21 M50 3 V21"/><path d="M18 12 H46" stroke-dasharray="4 3"/>` + T(32, 8, 'RS', 8), 'Removable spool'),
  b_dropout: S('0 0 64 24', `<path d="M2 12 H14 M50 12 H62 M14 3 V21 M18 3 V21 M46 3 V21 M50 3 V21"/><path d="M18 12 H46" stroke-dasharray="4 3"/>` + T(32, 8, 'DOS', 8), 'Drop-out spool (illustrative label)'),
  b_dbb: S('0 0 80 48', `<path d="M2 36 H78"/><path d="M8 29 L20 36 L8 43 Z M32 29 L20 36 L32 43 Z M48 29 L60 36 L48 43 Z M72 29 L60 36 L72 43 Z"/><path d="M40 36 V20"/><path d="M33 13 L40 20 L33 27 Z M47 13 L40 20 L47 27 Z" transform="rotate(90 40 20)"/><path d="M40 13 V6 M35 6 H45"/>` + T(40, 46.5, 'DBB', 7), 'Double block and bleed arrangement (two blocks, bleed between)'),
  b_bleedring: S('0 0 48 32', `<path d="M2 24 H46 M18 14 V32 M30 14 V32"/><rect x="21" y="14" width="6" height="18" ${PAPER}/><path d="M24 14 V4 M20 4 H28"/>`, 'Bleed ring (spacer with a tapped connection)'),
  b_drain: S('0 0 48 40', `<path d="M24 2 V14"/><path d="M17 14 L24 26 L31 14 Z M17 38 L24 26 L31 38 Z" transform="rotate(90 24 26)"/><path d="M24 33 V38 M18 38 H30"/>`, 'Drain connection: valve with cap or plug'),
  b_vent: S('0 0 48 40', `<path d="M24 38 V26"/><path d="M17 26 L24 14 L31 26 Z M17 2 L24 14 L31 2 Z" transform="rotate(90 24 14)"/><path d="M24 7 V2 M18 2 H30"/>`, 'Vent connection: valve with cap or plug'),
  b_purge: S('0 0 48 40', `<path d="M24 38 V26"/><path d="M17 26 L24 14 L31 26 Z M17 2 L24 14 L31 2 Z" transform="rotate(90 24 14)"/><path d="M24 7 V0"/>` + T(36, 36, 'N2', 8), 'Purge connection (for example nitrogen)'),
  b_flush: S('0 0 48 40', `<path d="M24 38 V26"/><path d="M17 26 L24 14 L31 26 Z M17 2 L24 14 L31 2 Z" transform="rotate(90 24 14)"/><path d="M24 7 V0"/>` + T(36, 36, 'FL', 8), 'Flushing connection'),
  b_sample: S('0 0 48 40', `<path d="M24 2 V14"/><path d="M17 14 L24 26 L31 14 Z M17 38 L24 26 L31 38 Z" transform="rotate(90 24 26)"/><path d="M24 33 V38"/>` + T(40, 30, 'SC', 8), 'Sample connection'),
  /* ---------- primary elements and inline meters (letters inside are common practice; projects differ) ---------- */
  pe_venturi: S('0 0 48 24', `<path d="M2 12 H8 M40 12 H46 M8 3 L20 9 H28 L40 3 M8 21 L20 15 H28 L40 21 M8 3 V21 M40 3 V21"/>`, 'Venturi tube (flow element)'),
  pe_nozzle: S('0 0 48 24', `<path d="M2 12 H46 M18 2 V22 M30 2 V22 M18 4 Q26 6 28 9 M18 20 Q26 18 28 15"/>`, 'Flow nozzle between flanges'),
  pe_mag: S('0 0 48 24', `<path d="M2 12 H10 M38 12 H46"/><rect x="10" y="3" width="28" height="18" ${PAPER}/>` + T(24, 15.5, 'MAG', 8), 'Magnetic flowmeter (inline)'),
  pe_coriolis: S('0 0 48 24', `<path d="M2 12 H10 M38 12 H46"/><rect x="10" y="3" width="28" height="18" ${PAPER}/>` + T(24, 15.5, 'COR', 8), 'Coriolis mass flowmeter (inline)'),
  pe_vortex: S('0 0 48 24', `<path d="M2 12 H10 M38 12 H46"/><rect x="10" y="3" width="28" height="18" ${PAPER}/><path d="M17 8 L21 12 L17 16 Z" ${F}/>` + T(30, 15.5, 'VX', 7.5), 'Vortex flowmeter (bluff body)'),
  pe_us: S('0 0 48 24', `<path d="M2 12 H46"/><path d="M14 3 L20 9 M34 21 L28 15" stroke-width="2.4"/><path d="M18 8 L30 16" stroke-dasharray="2 2"/>` + T(42, 6, 'US', 7), 'Ultrasonic flowmeter (transducer pair)'),
  pe_thermal: S('0 0 48 24', `<path d="M2 12 H10 M38 12 H46"/><rect x="10" y="3" width="28" height="18" ${PAPER}/>` + T(24, 15.5, 'TMF', 7.5), 'Thermal mass flowmeter (inline)'),
  pe_rota: S('0 0 32 48', `<path d="M16 46 V40 M16 8 V2 M8 40 L11 8 H21 L24 40 Z"/><path d="M13.5 28 H18.5 L16 32 Z" ${F}/>`, 'Variable-area flowmeter (rotameter)'),
  pe_tw: S('0 0 48 32', `<path d="M2 28 H46 M24 2 V20 M20 6 H28 M21 10 V20 Q24 24 27 20 V10"/>`, 'Thermowell (protective pocket for a temperature element)'),
  pe_pitot: S('0 0 48 32', `<path d="M2 26 H46 M24 2 V26 M24 26 H14"/>` + T(36, 12, 'PT', 7), 'Pitot / averaging pitot tube (illustrative)'),
  /* ---------- more specialties ---------- */
  x_coalescer: S('0 0 64 40', `<path d="M2 20 H8 M56 20 H62"/><rect x="8" y="6" width="48" height="28" rx="14" ${PAPER}/><path d="M20 12 V28 M26 12 V28 M32 12 V28" stroke-dasharray="2 2"/><path d="M44 34 V40"/>`, 'Coalescer (vessel with coalescing elements)'),
  x_whammer: S('0 0 48 40', `<path d="M2 36 H46 M24 36 V28"/><rect x="16" y="6" width="16" height="22" rx="3" ${PAPER}/><path d="M16 18 H32"/><path d="M19 10 l2.5 4 l2.5 -4 l2.5 4 l2.5 -4"/>`, 'Water hammer arrestor'),
  x_flametrap: S('0 0 48 24', `<path d="M2 12 H14 M34 12 H46"/><rect x="14" y="3" width="20" height="18" ${PAPER}/><path d="M18 3 V21 M22 3 V21 M26 3 V21 M30 3 V21"/>`, 'Flame trap / element-type arrester (illustrative)'),
  x_condpot: S('0 0 48 48', `<path d="M24 2 V12 M34 30 H46"/><rect x="14" y="12" width="20" height="30" rx="3" ${PAPER}/><path d="M14 30 H34" stroke-dasharray="2 2"/>` + T(24, 26, 'CP', 7.5), 'Condensate pot (instrument impulse line)'),
  x_sealpot: S('0 0 48 48', `<path d="M24 2 V12 M24 42 V48"/><rect x="14" y="12" width="20" height="30" rx="3" ${PAPER}/><path d="M14 24 H34" stroke-dasharray="2 2"/>` + T(24, 36, 'SP', 7.5), 'Seal pot'),
  x_quill: S('0 0 48 32', `<path d="M2 28 H46 M24 2 V22 Q24 26 30 26"/><path d="M20 8 H28"/>` + T(38, 12, 'Q', 8), 'Chemical injection quill'),
  x_injnozzle: S('0 0 48 32', `<path d="M2 28 H46 M24 2 V20 M20 20 H28 L24 26 Z"/>`, 'Injection nozzle'),
  x_quillasm: S('0 0 48 40', `<path d="M2 36 H46 M24 36 V30 M24 30 V26 Q24 32 30 32"/><path d="M17 22 L24 26 L17 30 Z M31 22 L24 26 L31 30 Z" transform="rotate(90 24 26)"/><path d="M24 19 V4 M20 4 H28"/>` + T(38, 16, 'QA', 7.5), 'Injection quill assembly with isolation valve (illustrative)'),
  /* ---------- more fittings and joints ---------- */
  f_redelbow: S('0 0 48 48', `<path d="M4 42 H28 Q42 42 42 28 V4"/><path d="M38 4 H46" stroke-width="1"/>` + T(18, 34, 'RED', 7), 'Reducing elbow'),
  f_expander: S('0 0 48 24', `<path d="M2 12 H10 M38 12 H46 M10 8 L38 3 V21 L10 16 Z"/>`, 'Expander (reducer used in the enlarging direction)'),
  f_redcoupling: S('0 0 48 24', `<path d="M2 12 H46"/><path d="M16 5 H26 L32 8 V16 L26 19 H16 Z" ${PAPER}/>`, 'Reducing coupling'),
  f_barrel: S('0 0 48 24', `<path d="M2 12 H46 M12 6 V18 M36 6 V18"/>` + T(24, 9, 'BN', 7), 'Barrel nipple (threaded both ends)'),
  f_adapter: S('0 0 48 24', `<path d="M2 12 H46 M18 5 V19 M18 5 H30 V19 H18"/>` + T(24, 15, 'A', 7), 'Adapter (end-type or material change)'),
  f_flgadapter: S('0 0 48 24', `<path d="M2 12 H46 M18 3 V21 M24 6 V18 M24 6 H32 V18 H24"/>`, 'Flange adapter (flanged to plain end, mechanical)'),
  j_braze: S('0 0 48 24', `<path d="M2 12 H46 M20 6 V18 M20 6 H28 M20 18 H28"/>` + T(24, 4.5, 'BR', 6.5), 'Brazed joint (copper)'),
  j_solder: S('0 0 48 24', `<path d="M2 12 H46 M20 6 V18 M20 6 H28 M20 18 H28"/>` + T(24, 4.5, 'SOL', 6.5), 'Soldered joint (copper)'),
  b_specv_c: S('0 0 32 48', `<path d="M0 14 H9 M23 14 H32"/><circle cx="16" cy="14" r="7" ${F}/><path d="M16 21 V27"/><circle cx="16" cy="34" r="7"/>`, 'Spectacle blind, closed (blind side in the line)'),
  b_specv_o: S('0 0 32 48', `<path d="M0 14 H9 M23 14 H32"/><circle cx="16" cy="14" r="7"/><path d="M16 21 V27"/><circle cx="16" cy="34" r="7" ${F}/>`, 'Spectacle blind, open (spacer side in the line)'),
  b_tempspool: S('0 0 64 24', `<path d="M2 12 H14 M50 12 H62 M14 3 V21 M18 3 V21 M46 3 V21 M50 3 V21"/><path d="M18 12 H46" stroke-dasharray="4 3"/>` + T(32, 8, 'TS', 8), 'Temporary spool (illustrative label)'),
  b_maintspool: S('0 0 64 24', `<path d="M2 12 H14 M50 12 H62 M14 3 V21 M18 3 V21 M46 3 V21 M50 3 V21"/><path d="M18 12 H46" stroke-dasharray="4 3"/>` + T(32, 8, 'MS', 8), 'Maintenance spool (illustrative label)'),
  /* ---------- annotations ---------- */
  a_text: S('0 0 48 24', T(24, 16, 'Abc', 12), 'Text note'),
  a_cloud: S('0 0 48 32', `<path d="M8 24 a5 5 0 0 1 0 -9 a6 6 0 0 1 9 -7 a7 7 0 0 1 13 0 a6 6 0 0 1 10 6 a5 5 0 0 1 -1 10 a6 6 0 0 1 -10 3 a7 7 0 0 1 -12 0 a6 6 0 0 1 -9 -3 Z"/>` + T(24, 21, '1', 9), 'Revision cloud with revision triangle number'),
  /* ---------- states ---------- */
  st_lo: S('0 0 48 48', BT + `<path d="M24 36 V12"/>` + T(24, 9, 'LO', 9), 'Locked open (LO)'),
  st_lc: S('0 0 48 48', BODY.nc[0] + `<path d="M24 36 V12"/>` + T(24, 9, 'LC', 9), 'Locked closed (LC)'),
  st_cso: S('0 0 48 48', BT + `<path d="M24 36 V12"/>` + T(24, 9, 'CSO', 8), 'Car-sealed open (CSO)'),
  st_csc: S('0 0 48 48', BODY.nc[0] + `<path d="M24 36 V12"/>` + T(24, 9, 'CSC', 8), 'Car-sealed closed (CSC)'),
  st_no: S('0 0 48 48', BT + T(24, 18, 'NO', 9), 'Normally open (open body)'),
  st_nc: S('0 0 48 48', BODY.nc[0] + T(24, 18, 'NC', 9), 'Normally closed (filled body or NC note)'),
  /* ---------- line boundaries and annotations ---------- */
  l_bl: S('0 0 48 48', `<path d="M24 2 V46" stroke-dasharray="10 3 2 3"/><path d="M2 24 H46"/>` + T(10, 10, 'BL', 8), 'Battery limit (chain line)'),
  l_tiein: S('0 0 48 32', `<path d="M2 20 H46"/><path d="M24 20 m-9 0 l9 -12 l9 12 Z" ${PAPER}/>` + T(24, 18, 'TP', 7), 'Tie-in point (numbered triangle, illustrative)'),
  l_vendor: S('0 0 64 40', `<rect x="4" y="4" width="56" height="32" stroke-dasharray="8 3 2 3"/>` + T(32, 24, 'PKG', 9), 'Vendor package boundary'),
  l_offpage: S('0 0 96 32', `<path d="M4 4 H76 L92 16 L76 28 H4 Z"/>` + T(40, 20, 'DWG', 9), 'Off-page connector'),
  l_nozzle: S('0 0 48 32', `<path d="M4 4 V28"/><path d="M4 16 H30 M30 9 V23"/>` + T(17, 12, 'N1', 8), 'Equipment nozzle with flange and nozzle number'),
  l_arrow: S('0 0 48 24', `<path d="M2 12 H46"/><path d="M34 12 l-10 -5 v10 z" ${F}/>`, 'Flow direction arrow'),
  l_slope: S('0 0 48 24', `<path d="M2 12 H46"/>` + T(24, 8, 'SLOPE', 7) + `<path d="M14 18 L34 14"/>`, 'Slope requirement note (illustrative)'),
  l_nopocket: S('0 0 48 24', `<path d="M2 12 H46"/>` + T(24, 8, 'NO POCKET', 6.5), 'No pockets note (illustrative)'),
  l_fob: S('0 0 48 24', `<path d="M2 12 H46"/>` + T(24, 8, 'FREE DRAIN', 6.5), 'Free-draining note (illustrative)'),
};
/* ---------- line styles (rendered from data, not fixed meanings) ---------- */
export const lineStyleSVG = (st, w = 140, h = 24) => {
  const y = h / 2, x2 = w - 4; const dash = st.dash ? ` stroke-dasharray="${st.dash}"` : '';
  let s = '';
  if (st.double) s = `<path d="M4 ${y-3} H${x2} M4 ${y+3} H${x2}" stroke-width="${st.width || 1.4}"${dash}/>`;
  else s = `<path d="M4 ${y} H${x2}" stroke-width="${st.width || 1.6}"${dash}/>`;
  if (st.trace) s += `<path d="M4 ${y+5} H${x2}" stroke-width="1" stroke-dasharray="${st.trace}"/>`;
  if (st.hatch) for (let x = 14; x < x2 - 6; x += 12) s += `<path d="M${x} ${y-6} l6 12" stroke-width="1"/>`;
  if (st.envelope) s += `<path d="M4 ${y-6} H${x2} M4 ${y+6} H${x2}" stroke-width=".9" stroke-dasharray="${st.envelope}"/>`;
  if (st.cross) for (let x = 24; x < x2 - 6; x += 24) s += `<path d="M${x-4} ${y-5} l8 10 M${x+4} ${y-5} l-8 10" stroke-width="1"/>`;
  if (st.ticks) for (let x = 20; x < x2 - 6; x += 20) s += `<path d="M${x} ${y-5} V${y+5}" stroke-width="1"/>`;
  if (st.circles) for (let x = 20; x < x2 - 6; x += 22) s += `<circle cx="${x}" cy="${y}" r="2.8" style="fill:var(--paper,#fff)" stroke-width="1"/>`;
  if (st.slash) for (let x = 24; x < x2 - 10; x += 26) s += `<path d="M${x - 4} ${y + 5} L${x} ${y - 5} M${x + 2} ${y + 5} L${x + 6} ${y - 5}" stroke-width="1"/>`;
  if (st.arrow) s += `<path d="M${x2} ${y} L${x2 - 8} ${y - 3.5} L${x2 - 8} ${y + 3.5} Z" fill="currentColor" stroke="none"/>`;
  if (st.text) s += `<text x="${w/2}" y="${y-5}" font-size="8" text-anchor="middle" fill="currentColor" stroke="none" font-family="IBM Plex Sans Condensed,Arial,sans-serif" font-weight="700">${st.text}</text>`;
  return `<svg class="sym" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${st.name}"><g fill="none" stroke="currentColor" stroke-linecap="butt">${s}</g></svg>`;
};
Object.assign(SYM, own);
/* draw.io stencils (Apache-2.0), converted at build time: stroke width scaled to the stencil's own units */
Object.entries(DRAWIO_STENCILS).forEach(([k, s]) => {
  const sw = (1.6 * Math.max(s.w, s.h) / 52).toFixed(2);
  SYM[k] = {vb:s.vb, body:`<g fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${s.body}</g>`, label:s.name + ' (draw.io stencil)', ports:s.ports, src:'drawio'};
});
const gen = key => { if (SYM[key]) return SYM[key]; const g = key.startsWith('v_') ? genValve(key) : null; if (g) SYM[key] = g; return g; };
export const SYMGEN = gen;
export const symSVG = (name, w, h, extra = '') => { gen(name); return baseSymSVG(name, w, h, extra); };
export const symAt = (name, cx, cy, w, h, rot = 0) => { if (!gen(name)) return ''; return baseSymAt(name, cx, cy, w, h, rot); };
