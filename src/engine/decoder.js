/* Converted from the original OpenPID js/decoder.js into an ES module. */
import { A } from './kernel.js';
/* Instrument tag decoder: ISA-style letter parsing, company abbreviations, partial and unknown handling. */
{
const L = A.data.letters;
const mapOf = a => Object.fromEntries(a);
const FIRST = mapOf(L.first), MOD = mapOf(L.mod), SUCC = mapOf(L.succ), LIM = mapOf(L.lim);
const UNKNOWN = 'Tag not confidently recognized. Check the project instrument index and drawing legend.';
const varWord = l => { const m = FIRST[l] || ''; if (m.startsWith('User')) return 'User-defined variable'; return m.split(/[,(]/)[0].trim(); };
const NOUN = {B:'user-defined function',N:'user-defined function',A:'alarm',C:'controller',E:'element (sensor)',G:'gauge',I:'indicator',K:'control station',L:'light',O:'restriction orifice',P:'test point',R:'recorder',S:'switch',T:'transmitter',U:'multifunction device',V:'valve',W:'well',X:'unclassified device',Y:'relay or converter',Z:'actuator'};
const ADJ = {B:'user-defined',N:'user-defined',X:'unclassified',A:'alarm',C:'control',I:'indicating',R:'recording',T:'transmitting',S:'switching',Y:'computing'};
const LIMW = {H:'high',L:'low',M:'middle',HH:'high-high',LL:'low-low'};

function decode(raw){
  const s = String(raw || '').toUpperCase().replace(/\s+/g, '');
  if (!s) return {status:'empty'};
  const m = s.match(/^([A-Z]{1,6})(?:[-_]?(\d{1,6})([A-Z]{0,2}))?$/);
  if (!m) return {status:'unknown', msg:UNKNOWN, detail:'The tag does not follow the letters-then-number pattern (for example LIC-101).'};
  const letters = m[1], num = m[2] || '', suf = m[3] || '';
  const o = {status:'ok', tag: letters + (num ? '-' + num + suf : ''), letters, num, suf, parts:[], notes:[], related:[], ambiguity:[], company:false};
  const sp = A.data.specialTags[letters];
  if (sp && !sp[2]) { // company abbreviation, not ISA letters
    o.company = true; o.name = sp[0]; o.parts = [{l:letters, role:'Company abbreviation', m:'Not built from ISA identification letters', ok:true}];
    o.function = sp[1]; o.variable = '—'; o.ambiguity.push('Abbreviations like this differ between companies. Confirm its meaning in the project legend and instrument or valve index.');
    if (letters === 'ESDV' || letters === 'SDV') { o.location = 'At boundaries of hazardous inventories: unit inlets and outlets, vessel outlets, fuel supplies.'; o.related = [`I-${num||'xxx'} or ESD logic that trips it`, `ZSO-${num||'xxx'} / ZSC-${num||'xxx'} position switches`, 'The solenoid valve on its actuator air supply']; o.context = 'Drawn as an on/off valve with an actuator, a fail position (usually FC) and a link to an interlock diamond or ESD reference.'; }
    else if (letters === 'BDV') { o.location = 'On a line from equipment to the flare header, often with a restriction orifice.'; o.related = ['ESD logic that opens it', 'A restriction orifice (RO) downstream', 'The flare header']; o.context = 'Drawn as an actuated valve, fail open (FO), discharging to flare.'; }
    else o.context = 'Check the legend sheet for how this abbreviation is drawn on your project.';
    addLoop(o); return o;
  }
  if (sp) o.special = sp;
  const f = letters[0];
  if (!FIRST[f]) return {status:'unknown', msg:UNKNOWN, detail:`"${f}" is not a recognised first (measured-variable) letter.`};
  o.parts.push({l:f, role:'Measured or initiating variable', m:FIRST[f], ok:true});
  if (FIRST[f].startsWith('User')) o.ambiguity.push(`${f} is a "user's choice" letter: its meaning is defined on the project legend.`);
  let i = 1, mod = null; const funcs = [], lims = [], bad = [];
  if ('DFJKMQ'.includes(letters[1] || '#') && letters.length > 2) { mod = letters[1]; i = 2; }
  else if ('XY'.includes(letters[1] || '#') && 'VZ'.includes(f) && letters.length > 2) { mod = letters[1]; i = 2; }
  else if (letters[1] === 'S' && 'VE'.includes(letters[2] || '#')) { mod = 'S'; i = 2; }
  if (mod) o.parts.push({l:mod, role:'Variable modifier', m:MOD[mod], ok:true});
  if (letters === 'ZSO' || letters === 'ZSC') {
    o.parts.push({l:'S', role:'Function', m:'Switch', ok:true}, {l:letters[2], role:'Common convention', m:letters[2] === 'O' ? 'Open: valve has reached fully open' : 'Closed: valve has reached fully closed', ok:true});
    o.name = 'Position switch, valve ' + (letters[2] === 'O' ? 'open' : 'closed'); o.variable = 'Position (of a valve stem)'; o.function = 'Switch confirming the valve reached its end position';
    o.location = 'Mounted on an automated valve (ESDV, SDV, XV).'; o.related = [`The valve it is mounted on (for example XV-${num||'xxx'})`, `ZS${letters[2]==='O'?'C':'O'}-${num||'xxx'} for the other end position`]; o.context = 'Shown as small bubbles beside an on/off valve, with signal lines to the control or safety system.';
    o.ambiguity.push('Using O and C after ZS is a widespread convention rather than a letter defined for this purpose; check the legend.');
    addLoop(o); return o;
  }
  if (letters[1] === 'Z' && letters.length > 2 && !mod) { mod = 'Z'; i = 2; o.parts.push({l:'Z', role:'Variable modifier', m:'Safety instrumented system (ISA-5.1-2022)', ok:true});
    o.ambiguity.push('In ISA-5.1-2022 a Z directly after the first letter marks a component of a safety instrumented system (LZT: a level transmitter in an SIS). Drawings to the 2009 edition used this Z for the Z-axis, and some companies have their own conventions: check which edition the legend follows.'); }
  for (; i < letters.length; i++) {
    const c = letters[i], prev = funcs[funcs.length - 1];
    if ('HLM'.includes(c) && (lims.length || prev === 'A' || prev === 'S')) {
      const two = (c === 'H' || c === 'L') && letters[i + 1] === c; const lim = two ? c + c : c; if (two) i++;
      lims.push(lim); o.parts.push({l:lim, role:'Limit', m:LIM[lim], ok:true}); continue;
    }
    if (!SUCC[c]) { bad.push(c); o.parts.push({l:c, role:'Not recognised here', m:'Check the applicable legend for this letter', ok:false}); continue; }
    funcs.push(c); o.parts.push({l:c, role:'Function', m:SUCC[c], ok:true});
  }
  let v = varWord(f).toLowerCase();
  if (mod === 'D') v = 'differential ' + v; else if (mod === 'F') v += ' ratio'; else if (mod === 'K') v += ' rate-of-change'; else if (mod === 'Q') v += ' totalising'; else if (mod === 'S') v += ' safety'; else if (mod === 'J') v += ' scanning'; else if (mod === 'M') v += ' momentary'; else if (mod === 'X') v += ' X-axis'; else if (mod === 'Y') v += ' Y-axis';
  let noun = ''; const uf = funcs.filter((x, j) => funcs.indexOf(x) === j); // a repeated letter is flagged below, not read twice
  if (uf.length) {
    const last = uf[uf.length - 1]; noun = NOUN[last];
    if (mod === 'S' && last === 'E') noun = 'element (rupture disc)';
    if (last === 'W' && f === 'T') noun = 'well (thermowell)';
    noun = [...uf.slice(0, -1).map(x => ADJ[x] || NOUN[x]), noun].filter(Boolean).join(' ');
  }
  o.name = v.charAt(0).toUpperCase() + v.slice(1) + (noun ? ' ' + noun : '') + (lims.length ? ', ' + lims.map(l => LIMW[l]).join(' ') : '') + (mod === 'Z' ? ' (safety instrumented system)' : '');
  o.variable = (mod === 'D' ? 'Differential ' : '') + FIRST[f];
  o.function = uf.length ? uf.map(x => SUCC[x]).join(' + ') : (mod === 'S' ? 'Safety device' : 'Not stated');
  uf.filter(x => x === 'B' || x === 'N').forEach(x => o.ambiguity.push(`${x} after the first letter is a "user's choice" letter: its meaning is defined on the project legend.`));
  if (uf.includes('X')) o.ambiguity.push('X is unclassified: its meaning is given in a note on the drawing or legend.');
  if (bad.length) { o.status = 'partial'; o.ambiguity.unshift(`The letter${bad.length > 1 ? 's' : ''} ${bad.join(', ')} could not be interpreted in this position. Check the applicable legend and instrument index for the remaining portion.`); }
  const rep = [...new Set(funcs.filter((x, j) => funcs.indexOf(x) !== j))]; if (rep.length) { o.status = 'partial'; o.repeated = rep; o.ambiguity.unshift(`The function letter${rep.length > 1 ? 's' : ''} ${rep.join(', ')} appear${rep.length > 1 ? '' : 's'} more than once. ISA-style identification uses each function letter once: check the tag against the instrument index.`); }
  if (!funcs.length && !mod) { o.status = 'partial'; o.ambiguity.unshift('Only the measured variable could be identified; the function letters are missing.'); }
  context(o, f, funcs, lims, mod);
  if (o.special) o.notes.unshift(o.special[1]);
  addLoop(o); return o;
}
function context(o, f, funcs, lims, mod){
  const n = o.num || 'xxx', V = f, last = funcs[funcs.length - 1];
  const has = c => funcs.includes(c);
  if (mod === 'S' && last === 'V') { o.location = 'On the equipment or line it protects, discharging to flare or a safe location.'; o.related = ['The equipment it protects', 'The flare header or vent it discharges to', 'Locked- or car-sealed-open isolation valves, if fitted']; o.context = 'Angle body with a spring on top and a set pressure written beside it; no signal line.'; return; }
  if (mod === 'S' && last === 'E') { o.location = 'On a vessel or line, often under a relief valve.'; o.related = [`${V}SV-${n} if fitted above it`]; o.context = 'Drawn as a disc symbol in the relief path.'; return; }
  if (has('S') && lims.length) { o.location = 'On the process at the measurement point; its signal goes to interlock or safety logic.'; o.related = [`I-${n} or the safety logic it feeds`, 'The shutdown valve or motor it trips', `${V}A${lims.join('')}-${n} annunciation`]; o.context = 'Field bubble (sometimes in a special SIS style) with a signal line to an interlock diamond.'; o.ambiguity.push('Whether a switch is a trip or only an alarm is set by the cause and effect chart, not by the tag alone.'); return; }
  if (has('A') && !has('C')) { o.location = 'Raised in the control system from a transmitter or switch.'; o.related = [`${V}T-${n} or ${V}IC-${n} that generates it`]; o.context = 'Often written as small letters (H, L, HH) beside a DCS bubble rather than as a separate bubble.'; if (lims.some(l => l.length === 2)) o.ambiguity.push('HH and LL are usually trip levels; some plants tag the trip annunciation this way and the trip device separately.'); return; }
  if (has('C') && last !== 'V') { o.location = 'Usually a function in the DCS (circle in a square); older plants may have a panel controller.'; o.related = [`${V}T-${n} provides its measurement`, `${V}V-${n} or ${V}CV-${n} is the valve it moves`, `${V}AH-${n} / ${V}AL-${n} alarms`]; o.context = 'DCS bubble with a signal line in from the transmitter and out to the control valve.'; return; }
  if (last === 'V') { o.location = 'In the process line, usually in a control station with block valves and a bypass.'; o.related = has('C') && !funcs.includes('I') ? [`${V}IC-${n} if a controller drives it`, `${V}T-${n} measures the variable`] : [`${V}IC-${n} drives it`, `${V}T-${n} measures the variable`]; o.context = 'Valve body with an actuator and a signal line arriving from the controller; fail action written beside it.';
    if (has('C') && V === 'P') o.ambiguity.push('PCV with no controller drawn is often a self-acting regulator; with a signal from a PIC it is a controller-driven valve. ISA style would tag the latter PV.');
    else if (has('C')) o.ambiguity.push(`${V}CV is common company style; ISA style writes ${V}V. Both mean the control valve of a ${varWord(V).toLowerCase()} loop.`); return; }
  if (last === 'T') { o.location = 'On the process: on a line or vessel at the measuring point.'; o.related = [`${V}IC-${n} receives its signal`, `${V}V-${n} / ${V}CV-${n} if the loop controls`, `${V}E-${n} primary element, if drawn separately`]; o.context = 'Field bubble with a process connection and a dashed signal line to the control system.'; return; }
  if (last === 'I' || last === 'G') { o.location = 'Locally on the process, read by a person.'; o.related = [`${V}T-${n} if the same variable is also transmitted`]; o.context = 'Field bubble with a process connection and no signal line.'; return; }
  if (last === 'E') { o.location = 'In contact with the process.'; o.related = [`${V}T-${n} the transmitter it feeds`]; o.context = 'Drawn in the line (orifice plate, element) or as a bubble next to it.'; return; }
  if (last === 'W') { o.location = 'In the pipe or vessel wall.'; o.related = [`${V}E-${n} / ${V}T-${n} installed in it`]; o.context = 'Small symbol or bubble at the line.'; return; }
  if (last === 'Y') { o.location = 'Between controller and valve, often on the valve itself.'; o.related = [`${V}V-${n} the valve it drives`]; o.context = 'Bubble beside the control valve.'; return; }
  o.location = 'Depends on the function; see the project instrument index.'; o.context = 'Check the legend for how this function is drawn.';
}
function addLoop(o){
  if (o.num) o.loop = `Loop ${o.num}: every device sharing this number belongs to the same loop.` + (o.num.length >= 3 ? ` In many plants the first digit (${o.num[0]}) is the unit or area.` : '');
  if (o.suf) o.notes.push(`Suffix ${o.suf}: a duplicate or parallel device in the same loop (for example A and B transmitters).`);
}
A.decoder = { decode, UNKNOWN };
}
