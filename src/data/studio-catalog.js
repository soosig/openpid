/* Converted from the original OpenPID data/studio-catalog.js into an ES module. */
import { A } from '../engine/kernel.js';
import { DRAWIO_STENCILS } from '../engine/symbols/index.js';
/* P&ID Drafting Studio: symbol catalogue (single source for the palette, legend, registers and validation).
   cls = how the symbol's convention is classified. It never claims verified compliance with a standard:
     'isa'    ISA-5.1-style drafting convention (taught from the course's own explanations)
     'common' common industry drafting practice; projects differ
     'drawio' draw.io / diagrams.net P&ID stencil (JGraph Ltd, Apache-2.0), converted to SVG
     'equinor' Equinor engineering-symbols (MIT)
     'illus'  illustrative / project-specific label; define it on the project legend
   role: instrument | ctrlvalve | relief | valve | equipment | fitting | specialty | primary | connector | annotation
   ports: [name, x, y] in the symbol's own viewBox units (draw.io stencils carry their own ports). */
{
const C = [];
const add = (cat, role, cls, list) => list.forEach(([key, name, desc, ports, extra]) => C.push(Object.assign({key, name, cat, role, cls, desc, ports}, extra || {})));
const PV = [['W',5,36],['E',43,36]];                 // generated valve bodies
const P24 = [['W',2,12],['E',46,12]];                // inline items on a 48 x 24 box
const PB = [['W',5,12],['E',43,12]];                 // older 48 x 24 valve bodies
const VV = [['W',8.5,108],['E',87.5,108],['N',48,8.5],['S',48,207.5]]; // Equinor vertical vessel and column outline
/* ---------- instruments (parametric: letters, loop, shape and location are properties) ---------- */
const I = (letters, name, desc) => ['inst:' + letters, `${letters}: ${name}`, desc, null, {preset:{letters}}];
add('Flow instruments', 'instrument', 'isa', [I('FE','Flow element','Primary element in contact with the process (pair it with the element symbol, e.g. orifice plate).'), I('FT','Flow transmitter','Measures flow and transmits a signal.'), I('FI','Flow indicator','Displays flow.'), I('FIC','Flow indicating controller','Controls flow and displays the measurement.'), I('FR','Flow recorder','Records flow.'), I('FQI','Flow totalising indicator','Integrates flow over time.'), I('FY','Flow relay / converter','Computes or converts a flow signal (e.g. I/P).'), I('FSL','Flow switch, low','Discrete low-flow switch.'), I('FAL','Flow alarm, low','Low-flow alarm function.')]);
add('Pressure instruments', 'instrument', 'isa', [I('PT','Pressure transmitter','Measures pressure and transmits a signal.'), I('PI','Pressure indicator','Local or remote pressure display (gauge when field-mounted).'), I('PIC','Pressure indicating controller','Controls pressure.'), I('PDT','Differential pressure transmitter','D modifies P: pressure difference.'), I('PSH','Pressure switch, high','Discrete high-pressure switch.'), I('PAH','Pressure alarm, high','High-pressure alarm function.'), I('PR','Pressure recorder','Records pressure.')]);
add('Temperature instruments', 'instrument', 'isa', [I('TE','Temperature element','Thermocouple or RTD (sits in a thermowell).'), I('TT','Temperature transmitter','Transmits temperature.'), I('TI','Temperature indicator','Displays temperature.'), I('TIC','Temperature indicating controller','Controls temperature.'), I('TW','Thermowell','Protective pocket for a temperature element.'), I('TSH','Temperature switch, high','Discrete high-temperature switch.'), I('TAH','Temperature alarm, high','High-temperature alarm.')]);
add('Level instruments', 'instrument', 'isa', [I('LT','Level transmitter','Transmits level.'), I('LI','Level indicator','Displays level.'), I('LIC','Level indicating controller','Controls level.'), I('LG','Level gauge (glass)','Local sight glass.'), I('LSH','Level switch, high','Discrete high-level switch.'), I('LSHH','Level switch, high-high','Usually initiates a trip.'), I('LAH','Level alarm, high','High-level alarm.'), I('LAL','Level alarm, low','Low-level alarm.')]);
add('Analytical instruments', 'instrument', 'isa', [I('AE','Analysis element','Sensor of an analyser (pH, O₂, conductivity…).'), I('AT','Analysis transmitter','Transmits an analysis value.'), I('AIT','Analysis indicating transmitter','Transmitter with local indication.'), I('AIC','Analysis indicating controller','Controls a composition.'), I('AAH','Analysis alarm, high','High analysis alarm.')]);
add('Controllers, switches and hand stations', 'instrument', 'isa', [I('HS','Hand switch','Operator push-button or selector.'), I('HIC','Hand indicating controller','Manual loading station.'), I('SIC','Speed indicating controller','Controls speed.'), I('ZSO','Position switch, open','Valve open limit switch.'), I('ZSC','Position switch, closed','Valve closed limit switch.'), I('XA','Unclassified alarm','Define the meaning on the legend.'), I('UY','Multivariable relay / compute','Computes from several inputs.')]);
/* instrument shape families (ISA-style geometry). Location is a separate property. */
add('Computer, PLC and shared functions', 'instrument', 'isa', [
 ['inst:shape:shared', 'Shared display / shared control', 'Circle inside a square: a function on a shared display or control system (e.g. DCS).', null, {preset:{letters:'FIC', shape:'shared', loc:'primary'}}],
 ['inst:shape:computer', 'Computer function', 'Hexagon: a function performed in a computer / software.', null, {preset:{letters:'FY', shape:'computer', loc:'primary'}}],
 ['inst:shape:plc', 'Programmable logic control', 'Programmable logic control function. Drawn as a diamond inside a square (ISA-style practice); the reference document describes a triangle inside a square — see Settings.', null, {preset:{letters:'UY', shape:'plc', loc:'primary'}}],
 ['inst:shape:interlock', 'Interlock / binary logic', 'Diamond with I: interlock logic. The cause and effect chart defines what it does.', null, {preset:{letters:'I', shape:'interlock', loc:'field'}}],
]);
/* ---------- control valves and actuators ---------- */
add('Control valves and actuators', 'ctrlvalve', 'common', [
 ['v_globe_diaph_fFC','Control valve, diaphragm actuator, fail closed','Globe-body control valve; FC = closes on loss of air or signal.', PV, {letters:'FV'}],
 ['v_globe_diaph_fFO','Control valve, diaphragm actuator, fail open','FO = opens on loss of air or signal.', PV, {letters:'PV'}],
 ['v_globe_diaph_fFL','Control valve, fail locked (in place)','FL / FI = stays where it is on failure.', PV, {letters:'TV'}],
 ['v_globe_piston','Control valve, piston actuator','Pneumatic cylinder actuator.', PV, {letters:'FV'}],
 ['v_globe_spring','Control valve, spring-return actuator','Spring drives the valve to its fail position.', PV, {letters:'FV'}],
 ['v_globe_dbl','Valve, double-acting actuator','Air drives both directions; fail position needs extra components.', PV, {letters:'HV'}],
 ['v_globe_mov','Motor-operated valve','Electric motor actuator.', PV, {letters:'HV'}],
 ['v_globe_hyd','Hydraulic actuated valve','Hydraulic actuator.', PV, {letters:'HV'}],
 ['v_globe_eh','Electro-hydraulic actuated valve','Electro-hydraulic actuator.', PV, {letters:'HV'}],
 ['v_globe_sol','Solenoid-operated valve','Solenoid operator: on/off.', PV, {letters:'HV'}],
 ['v_ball_diaph_fFC','Rotary (V-port ball) control valve','Rotary control body with pneumatic actuator.', PV, {letters:'FV'}],
 ['v_butterfly_diaph_fFO','Butterfly control valve','Butterfly body with pneumatic actuator.', PV, {letters:'TV'}],
 ['v_angle_diaph_fFC','Angle control valve','Angle body, inlet from below.', [['S',24,47],['E',43,36]], {letters:'LV'}],
 ['v_three_diaph','Three-way control valve','Mixing or diverting duty: check the flow arrows.', [['W',5,36],['E',43,36],['S',24,47.5]], {letters:'TV'}],
 ['v_globe_pilot','Self-operated regulator (sensing line)','Self-acting: no external power. Tag with C as succeeding letter (e.g. PCV).', PV, {letters:'PCV'}],
 ['pcv','Pressure control valve, self-acting (upstream sensing)','Course symbol.', [['W',13,40],['E',51,40]], {letters:'PCV'}],
 ['prv','Pressure-reducing regulator (spring and diaphragm)','Course symbol: reduces downstream pressure.', [['W',13,40],['E',51,40]], {letters:'PCV'}],
 ['eq_cv','Control valve (Equinor symbol)','Diaphragm actuator control valve.', [['W',5,31.75],['E',43,31.75],['A',24,6.75]], {letters:'FV', cls:'equinor'}],
 ['esdv','Emergency shutdown valve (actuated on/off)','Driven by the safety system.', [['W',5,40],['E',43,40],['A',24,4]], {letters:'ESDV', cls:'illus'}],
 ['v_ball_piston_fFO','Blowdown valve (on/off, fail open)','Opens to depressure to flare.', PV, {letters:'BDV', cls:'illus'}],
 ['v_ball_piston_fFC','Shutdown / on-off valve (fail closed)','Automated on/off ball valve.', PV, {letters:'SDV', cls:'illus'}],
]);
/* ---------- relief ---------- */
add('Pressure relief and safety', 'relief', 'common', [
 ['r_psv','Pressure safety / relief valve (spring)','Opens at set pressure; not a control valve.', [['S',24,46],['E',40,31]], {letters:'PSV'}],
 ['r_bellows','Balanced bellows relief valve','Bellows mark is illustrative.', [['S',24,46],['E',40,31]], {letters:'PSV'}],
 ['r_pilot','Pilot-operated relief valve','Pilot shown as a small box.', [['S',24,46],['E',40,31]], {letters:'PSV'}],
 ['r_tsv','Thermal relief valve','Protects blocked-in liquid.', [['S',24,46],['E',40,31]], {letters:'TSV'}],
 ['r_vac','Vacuum relief valve','Opens inward to protect against vacuum.', [['N',24,4]], {letters:'PSV'}],
 ['r_pv','Pressure-vacuum (breather) valve','Tank breather.', [['S',24,46]], {letters:'PVSV', cls:'illus'}],
 ['r_rd','Rupture disc (inline)','Non-reclosing device.', P24, {letters:'PSE'}],
 ['r_rdangle','Rupture disc on a relief branch','Non-reclosing device.', [['S',24,46],['E',44,12]], {letters:'PSE'}],
 ['r_rpin','Rupture pin device','Illustrative.', [['S',24,46],['E',40,31]], {letters:'PSV', cls:'illus'}],
 ['r_erv','Emergency relief vent / hatch','Illustrative.', [['S',24,40]], {letters:'PSV', cls:'illus'}],
 ['eq_psv','Spring-loaded relief valve (Equinor symbol)','', [['S',19.2,44],['E',39,24.5]], {letters:'PSV', cls:'equinor'}],
]);
/* ---------- manual and special valves ---------- */
add('Manual and special valves', 'valve', 'common', [
 ['v_gate_none','Gate valve','Isolation; not for throttling.', PV], ['v_gate_hw','Gate valve with handwheel','', PV], ['v_globe_none','Globe valve','Throttling by hand.', PV],
 ['v_ball_none','Ball valve','Quarter-turn isolation.', PV], ['v_ball_lever','Ball valve with lever','', PV], ['v_butterfly_none','Butterfly valve','', PV], ['v_butterfly_gear','Butterfly valve, gear operator','', PV],
 ['v_plug_none','Plug valve','', PV], ['v_diaphragm_none','Diaphragm valve','', PV], ['v_pinch_none','Pinch valve','Illustrative symbol.', PV, {cls:'illus'}], ['v_needle_none','Needle valve','Fine adjustment, small bore.', PV],
 ['v_check_none','Check valve','Non-return. Flow from the open triangle side. Not an isolation valve.', PV], ['v_angle_none','Angle valve','', [['S',24,47],['E',43,36]]],
 ['v_three_none','Three-way valve','', [['W',5,36],['E',43,36],['S',24,47.5]]], ['v_four_none','Four-way valve','', [['W',5,36],['E',43,36],['S',24,47.5],['N',24,24.5]]],
 ['v_nc_none','Valve, normally closed (filled)','Filled body = normally closed in many legends.', PV],
 ['st_lo','Valve locked open (LO)','', PV], ['st_lc','Valve locked closed (LC)','', PV], ['st_cso','Valve car-sealed open (CSO)','', PV], ['st_csc','Valve car-sealed closed (CSC)','', PV],
 ['x_trap','Steam trap','Discharges condensate, holds steam.', P24], ['x_float','Float valve','', PV], ['x_ef','Excess-flow valve','', PV], ['x_arc','Automatic recirculation valve','Illustrative.', PV, {cls:'illus'}],
 ['v_gate_weight','Quick-closing valve (weighted lever)','', PV], ['v_gate_bonnet','Cryogenic valve (extended bonnet)','', PV], ['b_dbb','Double block and bleed','', [['W',2,36],['E',78,36]]],
 ['eq_valve','Gate valve (Equinor symbol)','', PB, {cls:'equinor'}], ['eq_globe','Globe valve (Equinor symbol)','', PB, {cls:'equinor'}], ['eq_ball','Ball valve (Equinor symbol)','', [['W',9.5,12],['E',38.5,12]], {cls:'equinor'}],
]);
/* ---------- equipment ---------- */
add('Pumps and rotating equipment', 'equipment', 'equinor', [['eq_pump','Centrifugal pump','', [['W',13,40.5],['E',88,13]], {prefix:'P'}]]);
add('Pumps and rotating equipment', 'equipment', 'common', [['pdpump','Positive displacement pump','', [['W',13,40],['E',83,40],['N',48,5]], {prefix:'P'}], ['compressor','Compressor','', [['W',14,48],['E',82,48]], {prefix:'K'}]]);
add('Tanks and vessels', 'equipment', 'equinor', [['eq_vessel','Vertical vessel','', VV, {prefix:'V'}], ['eq_column','Column','', VV, {prefix:'T'}]]);
add('Tanks and vessels', 'equipment', 'common', [['hdrum','Horizontal drum','', [['W',8,45],['E',192,45],['N',100,2],['N2',60,2],['S',140,88]], {prefix:'V'}], ['sep3','Three-phase separator','', [['W',8,43],['E',192,43],['N',100,10],['S',73,92],['S2',162,76]], {prefix:'V'}], ['tank','Atmospheric storage tank','', [['W',10,55],['E',110,55],['N',60,12],['S',60,104]], {prefix:'TK'}], ['reactor','Reactor with agitator','', [['W',18,70],['E',78,70],['N',30,38.1],['S',48,190]], {prefix:'R'}], ['filter','Filter vessel','', [['W',10,55],['E',50,55],['N',30,10],['S',30,100]], {prefix:'F'}]]);
add('Heat exchangers', 'equipment', 'common', [['hx','Heat exchanger (generic)','', [['W',4,60],['E',92,60],['N',48,12],['S',48,84]], {prefix:'E'}], ['shelltube','Shell and tube exchanger','', [['W',10,36],['E',150,36],['N',62,5],['S',122,67],['N2',20,5],['S2',20,67]], {prefix:'E'}], ['aircooler','Air cooler','', [['W',2,27],['E',138,27]], {prefix:'E'}], ['furnace','Fired heater','', [['W',15,100],['E',95,100],['N',55,8],['S',55,145]], {prefix:'H'}]]);
/* draw.io stencils: names, families and tag prefixes come from the equipment catalogue (single source) */
const EQBY = {}; (A.data.eqCatalog || []).forEach(e => EQBY[e.key] = e);
const VALT = {}; (A.data.valveCatalog || []).forEach(v => { if (v.alt && !VALT[v.alt]) VALT[v.alt] = v; });
const dioFileCat = {valves:'Manual and special valves', fittings:'Fittings and piping items (draw.io)', piping:'Fittings and piping items (draw.io)', flow_sensors:'Primary elements'};
const dioRole = (k, s) => s.cat === 'flow_sensors' ? 'primary' : s.cat === 'fittings' || s.cat === 'piping' ? 'fitting' : s.cat === 'valves' ? (/psv|relief|safety|rupture/.test(k) ? 'relief' : /pneumatic|motor|hydraulic|solenoid|regulator|diaphragm_actuat|electro/.test(k) ? 'ctrlvalve' : 'valve') : 'equipment';
Object.entries(DRAWIO_STENCILS || {}).forEach(([k, s]) => {
  if (s.cat === 'instruments') return; /* instruments are placed with the ISA bubble tool, not as stencils */
  const role = dioRole(k, s), e = EQBY[k], fam = e && A.data.eqFamilies[e.fam], v = VALT[k];
  C.push({key:k, name:(e ? e.name : v ? v.name : s.name) + ' (draw.io)', cat:fam ? 'Equipment: ' + fam.label : dioFileCat[s.cat] || s.cat, role, cls:'drawio', desc:e ? e.desc : 'draw.io P&ID stencil converted to SVG; ports come from the stencil\'s connection points.', ports:'stencil', prefix:role === 'equipment' ? ((fam && /^[A-Z]+$/.test(fam.prefix.split(/[ /,]/)[0])) ? fam.prefix.split(/[ /,]/)[0] : 'X') : undefined, letters:role === 'relief' ? 'PSV' : role === 'ctrlvalve' ? 'FV' : role === 'primary' ? 'FE' : undefined});
});
/* a few stencil connection points sit inside the drawing: put them in the middle of the pump suction opening, or on the
   outline of the gear pump's top cap, so a pipe meets the symbol where it should */
const DIO_PORT_FIX = {dio_pumps_centrifugal_pump_1:{W:[0, 30]}, dio_compressors_centrifugal_compressor:{W:[0, 30]}, dio_pumps_centrifugal_pump_3:{E:[70, 30]}, dio_pumps_screw_pump:{W:[0, 29.97]}, dio_pumps_gear_pump:{NW:[12.3, 4.14], NE:[44.7, 4.14]}};
C.forEach(c => { if (DIO_PORT_FIX[c.key]) c.portFix = DIO_PORT_FIX[c.key]; });
/* ---------- primary elements ---------- */
add('Primary elements', 'primary', 'common', [
 ['x_orifice','Orifice plate assembly','Pair with an FE / FT tag.', P24, {letters:'FE'}], ['pe_venturi','Venturi tube','', P24, {letters:'FE'}], ['pe_nozzle','Flow nozzle','', P24, {letters:'FE'}],
 ['pe_mag','Magnetic flowmeter','Letters in the box are common practice; projects differ.', P24, {letters:'FE'}], ['pe_coriolis','Coriolis flowmeter','', P24, {letters:'FE'}], ['pe_vortex','Vortex flowmeter','', P24, {letters:'FE'}],
 ['pe_us','Ultrasonic flowmeter','', P24, {letters:'FE'}], ['pe_thermal','Thermal mass flowmeter','', P24, {letters:'FE'}], ['pe_rota','Variable-area flowmeter (rotameter)','', [['S',16,46],['N',16,2]], {letters:'FI'}],
 ['pe_tw','Thermowell','', [['W',2,28],['E',46,28]], {letters:'TW'}], ['pe_pitot','Pitot / averaging pitot tube','Illustrative.', [['W',2,26],['E',46,26]], {letters:'FE', cls:'illus'}], ['x_ro','Restriction orifice','Fixed restriction; not a measuring device.', P24, {letters:'RO', cls:'illus'}],
]);
/* ---------- piping, fittings, connections ---------- */
add('Pipes, reducers and fittings', 'fitting', 'common', [
 ['f_conred','Concentric reducer','', [['W',2,12],['E',46,12]]], ['f_eccred','Eccentric reducer, flat side up','Flat-side orientation is a project/piping decision shown as a note.', [['W',2,12],['E',46,7.5]]], ['f_eccredfsd','Eccentric reducer, flat side down','', [['W',2,12],['E',46,16.5]]],
 ['f_expander','Expander','', P24], ['f_swage','Swage nipple','', P24], ['f_redcoupling','Reducing coupling','', P24], ['f_tee','Tee','', [['W',2,24],['E',46,24],['N',24,2]]], ['f_rtee','Reducing tee','', [['W',2,24],['E',46,24],['N',24,2]]],
 ['f_lateral','Lateral','', [['W',2,26],['E',46,26],['NE',38,4]]], ['f_cross','Cross','', [['W',2,24],['E',46,24],['N',24,2],['S',24,46]]], ['f_wye','Wye','', [['S',24,46],['NW',8,6],['NE',40,6]]],
 ['f_weldolet','Weldolet','', [['W',2,28],['E',46,28],['N',24,2]]], ['f_sockolet','Sockolet','', [['W',2,28],['E',46,28],['N',24,2]]], ['f_threadolet','Threadolet','', [['W',2,28],['E',46,28],['N',24,2]]],
 ['f_elbow90','90° elbow (long radius)','Elbows are normally shown only on piping drawings, not P&IDs.', [['W',4,42],['N',42,4]]], ['f_elbow45','45° elbow','', [['W',4,42],['N',42,4]]],
 ['f_cap','Cap','', [['W',2,12]]], ['f_plug','Plug','', [['W',2,12]]], ['f_bullplug','Bull plug','', [['W',2,12]]], ['b_blindflg','Blind flange','', [['W',2,12]]], ['f_union','Union','', P24], ['f_coupling','Coupling','', P24],
 ['j_flg','Flanged joint','', P24], ['j_bw','Butt weld','', P24], ['j_sw','Socket weld','', P24], ['j_thd','Threaded joint','', P24], ['j_specbreak','Specification break (class change)','', [['W',2,16],['E',46,16]]], ['j_insul','Insulating joint','', P24], ['x_hose','Flexible hose','', P24], ['x_expjoint','Expansion joint','', P24],
]);
add('Pipes, reducers and fittings', 'fitting', 'illus', [['b_specv_c','Spectacle blind (closed)','Blind side in the line.', [['W',0,14],['E',32,14]]], ['b_specv_o','Spectacle blind (open)','Spacer side in the line.', [['W',0,14],['E',32,14]]], ['b_spade','Spade (paddle) blind','', P24], ['b_spacer','Spacer','', P24], ['b_spool','Removable spool','', [['W',2,12],['E',62,12]]], ['b_bleedring','Bleed ring','', [['W',2,24],['E',46,24]]]]);
/* ---------- specialties ---------- */
add('Inline specialties', 'specialty', 'common', [
 ['ystrainer','Y-strainer','', [['W',2,8],['E',46,8]]], ['x_tstrainer','T-strainer','', [['W',2,24],['E',46,24]]], ['basket','Basket strainer','', [['W',4,20],['E',56,20]]], ['x_duplex','Duplex strainer','', [['W',2,20],['E',62,20]]], ['x_temp','Temporary cone strainer','', P24],
 ['x_filter','Inline filter','', [['W',2,32],['E',46,32]]], ['x_coalescer','Coalescer','', [['W',2,20],['E',62,20]]], ['x_flame','Flame arrester','', P24], ['x_mixer','Static mixer','', P24],
 ['x_sight','Sight glass','', P24], ['x_sfi','Sight flow indicator','', P24], ['x_dampener','Pulsation dampener','', [['S',24,38]]], ['x_whammer','Water hammer arrestor','', [['W',2,36],['E',46,36]]],
 ['x_silencer','Vent silencer','', [['S',24,30]]], ['x_dripleg','Drip leg','', [['W',2,8],['E',46,8]]], ['x_quill','Chemical injection quill','', [['W',2,28],['E',46,28],['N',24,2]]], ['x_eductor','Eductor / ejector','', [['W',2,16],['E',46,16],['S',24,30]]],
 ['b_drain','Drain connection (valve + cap)','', [['N',24,2]]], ['b_vent','Vent connection (valve + cap)','', [['S',24,38]]], ['b_sample','Sample connection','', [['N',24,2]]], ['b_purge','Purge connection','', [['S',24,38]]], ['x_hosecon','Hose connection','', [['W',2,12]]], ['x_drainhub','Drain hub / funnel','', [['N',24,2]]],
]);
/* ---------- connectors and boundaries ---------- */
add('Connectors and boundaries', 'connector', 'common', [['l_offpage','Off-page connector','Tag = continuation drawing number.', [['W',4,16],['E',92,16]]], ['l_bl','Battery limit','', [['W',2,24],['E',46,24]]], ['l_tiein','Tie-in point','Number the tie-in on the tie-in list.', [['W',2,20],['E',46,20]], {cls:'illus'}], ['l_nozzle','Equipment nozzle','Nozzle number from the equipment data sheet.', [['E',30,16]]], ['l_vendor','Vendor package boundary','', [['W',4,20],['E',60,20],['N',32,4],['S',32,36]], {cls:'illus'}], ['l_arrow','Flow arrow','', P24]]);
/* ---------- annotations ---------- */
add('Annotations', 'annotation', 'common', [['a_text','Text note','Free text on the drawing.', null, {annot:'text'}], ['a_cloud','Revision cloud','Marks the area changed in a revision (best practice in the reference document).', null, {annot:'cloud'}]]);
A.data.studioCatalog = C;
A.data.studioCats = [...new Set(C.map(c => c.cat))];

/* ---------- line types (pipe and signal); appearance comes from the active project convention ---------- */
A.data.studioLineTypes = [
 {id:'process', name:'Main process line', cat:'pipe', desc:'Process piping: liquid, gas or steam.'},
 {id:'secondary', name:'Secondary process line', cat:'pipe', desc:'Minor process lines, branches.'},
 {id:'utility', name:'Utility line', cat:'pipe', desc:'Air, nitrogen, steam, cooling water and other utilities.'},
 {id:'procconn', name:'Instrument process connection', cat:'pipe', desc:'Thin solid line from the process to an instrument: the impulse line or tubing it reads through. Not a signal.'},
 {id:'electric', name:'Electrical signal', cat:'signal', desc:'Wired signal (for example 4–20 mA) between a field instrument and the control system, or from the control system to a valve.'},
 {id:'pneumatic', name:'Pneumatic signal', cat:'signal', desc:'Pneumatic control signal.'},
 {id:'hydraulic', name:'Hydraulic power / signal', cat:'signal', desc:'Hydraulic line.'},
 {id:'pneupower', name:'Pneumatic power supply', cat:'signal', desc:'Instrument air supply to a device.'},
 {id:'capillary', name:'Capillary', cat:'signal', desc:'Filled capillary system.'},
 {id:'data', name:'Software / data link', cat:'signal', desc:'Link inside the control system with no wire of its own, such as a cascade from one controller to another; also fieldbus and Ethernet.'},
 {id:'double', name:'Double line (project-defined)', cat:'pipe', desc:'Use only where the project convention defines it (for example jacketed pipe or an equipment envelope).'},
];
/* ---------- drafting convention presets. Each describes conventions, not verified compliance. ---------- */
const RD = {electric:{dash:'8 4'}, pneumatic:{dash:'8 4'}, hydraulic:{dash:'1.5 3.5'}, pneupower:{dash:'1.5 3.5'}, data:{dash:'10 3 2 3'}, capillary:{marks:'x', note:'not covered by the reference document: course ISA-style X marks used'}, double:{double:true}};
const ISA = {electric:{dash:'8 4'}, pneumatic:{marks:'slash'}, hydraulic:{marks:'L'}, pneupower:{marks:'slash', note:'supply shown like a pneumatic line in course style'}, data:{marks:'o'}, capillary:{marks:'x'}, double:{double:true}};
const base = {process:{w:2.6}, secondary:{w:1.6}, utility:{w:1.4}, procconn:{w:1}, electric:{w:1.1}, pneumatic:{w:1.1}, hydraulic:{w:1.1}, pneupower:{w:1.1}, capillary:{w:1.1}, data:{w:1.1}, double:{w:1.2}};
const merge = (o) => Object.fromEntries(Object.keys(base).map(k => [k, Object.assign({}, base[k], o[k] || {})]));
A.data.studioConventions = {
 refdoc:{name:'Reference document baseline (PID_Symbol_Library_Complete_Reference.md)', governing:'ISA-5.1 (cited by the reference document)', lines:merge(RD),
   lineFormat:{fields:['size','fluid','class','ins','seq'], sep:'-', inchMark:false, seqStyle:'letter'}, tag:{scheme:'area', digits:3, sep:'-', maxLen:16}, plc:'diamond',
   note:'Line styles follow the reference document table: solid process, dashed electrical/pneumatic signal, dotted hydraulic/pneumatic power, dash-dot data link, double line project-defined. The reference marks the double line as "not standardized".'},
 isa:{name:'ISA-5.1-style signal graphics (course convention)', governing:'ANSI/ISA-5.1-2024 (conventions taught in this course; not a compliance check)', lines:merge(ISA),
   lineFormat:{fields:['size','fluid','seq','class','ins'], sep:'-', inchMark:true, seqStyle:'number'}, tag:{scheme:'area', digits:3, sep:'-', maxLen:16}, plc:'diamond',
   note:'Signals use distinguishing marks: dashed electrical, double slashes pneumatic, L marks hydraulic, X capillary, small circles for data links. Implemented from the course\'s own explanations; verify against the purchased standard and the project legend.'},
 iso:{name:'ISO 10628-2 project baseline (not verified)', governing:'ISO 10628-1:2014 / ISO 10628-2:2012', lines:merge(RD),
   lineFormat:{fields:['size','fluid','seq','class'], sep:'-', inchMark:false, seqStyle:'number', sizeUnit:'DN'}, tag:{scheme:'area', digits:3, sep:'-', maxLen:16}, plc:'diamond',
   note:'Records that the project adopts ISO 10628 as its baseline. ISO graphical symbols (from ISO 14617) are not reproduced in this app; symbols remain common-practice shapes. Define project specifics in Settings.'},
 pip:{name:'PIP PIC001 baseline (not verified)', governing:'PIP PIC001 (member document; not reviewed)', lines:merge(ISA),
   lineFormat:{fields:['size','fluid','seq','class','ins'], sep:'-', inchMark:true, seqStyle:'number'}, tag:{scheme:'area', digits:3, sep:'-', maxLen:16}, plc:'diamond',
   note:'The reference document recommends PIP PIC001 as a baseline where no client standard exists. PIC001 is a member-access document that was not reviewed: selecting it records the governing document; graphics stay ISA-style course conventions.'},
 client:{name:'Client-specific convention (takes precedence)', governing:'Client standard (enter in notes)', lines:merge(RD), lineFormat:{fields:['size','fluid','class','ins','seq'], sep:'-', inchMark:false, seqStyle:'letter'}, tag:{scheme:'area', digits:3, sep:'-', maxLen:16}, plc:'diamond',
   note:'Start from any preset, then edit every line style, format and code library. When a client convention is configured it overrides the presets.'},
};
/* ---------- default code libraries (illustrative and editable; not universal codes) ---------- */
A.data.studioCodes = {
 fluid:[['CS','Cold service (reference document example)'],['HS','Hot service (implied by the reference document; define for the project)'],['P','Process'],['PG','Process gas'],['PL','Process liquid'],['IA','Instrument air'],['PA','Plant air'],['N','Nitrogen'],['LPS','Low-pressure steam'],['MPS','Medium-pressure steam'],['HPS','High-pressure steam'],['SC','Steam condensate'],['CWS','Cooling water supply'],['CWR','Cooling water return'],['CHW','Chilled water'],['BFW','Boiler feedwater'],['DMW','Demineralised water'],['PW','Potable water'],['SW','Service water'],['FW','Firewater'],['FG','Fuel gas'],['FO','Fuel oil'],['NG','Natural gas'],['FL','Flare'],['VG','Vent gas'],['CD','Closed drain'],['OD','Open drain'],['CH','Chemical']],
 cls:[['1501','Reference example: carbon steel, Sch 40 (a real class also fixes flange rating, fittings, valves, gaskets, bolting and corrosion allowance)'],['A1A','Course example: carbon steel, Class 150 flanges'],['B1A','Course example: carbon steel, cooling water'],['C1A','Course example: utility (nitrogen)'],['CS150','Illustrative: carbon steel, Class 150'],['CS300','Illustrative: carbon steel, Class 300'],['SS150','Illustrative: stainless steel, Class 150'],['LTCS300','Illustrative: low-temperature carbon steel, Class 300'],['DSS600','Illustrative: duplex stainless steel, Class 600']],
 ins:[['','Bare (no code)'],['I','Insulated (reference document)'],['H','Hot / heat conservation'],['C','Cold insulation'],['PP','Personnel protection'],['AC','Acoustic'],['ET','Electric heat tracing'],['ST','Steam tracing'],['HW','Hot-water tracing'],['TF','Thermal-fluid tracing'],['FP','Fireproofing']],
};
A.data.studioFields = {size:'Nominal size', fluid:'Fluid / service code', class:'Material class', ins:'Insulation / tracing', seq:'Line sequence', area:'Area / unit', extra:'Project-specific suffix'};
}
