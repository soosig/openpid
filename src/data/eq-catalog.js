/* Converted from the original OpenPID data/eq-catalog.js into an ES module. */
import { A } from '../engine/kernel.js';
/* Equipment catalogue: one entry per equipment symbol (draw.io P&ID stencils, Apache-2.0, and course symbols).
   Descriptions are original teaching text. Tag prefixes are common practice only: the project legend and equipment list decide. */
A.data.eqFamilies = {
"pump": {
"label": "Pumps",
"prefix": "P",
"pid": "On a P&ID a pump is tagged P-xxx, with A/B suffixes for duty and spare. Suction enters at the side or eye, discharge leaves at the top or side; the discharge usually carries a check valve, a block valve and a pressure gauge. The driver may be omitted or shown separately."
},
"comp": {
"label": "Compressors, blowers and fans",
"prefix": "K / C / B (project)",
"pid": "Tagged with a project prefix such as K-, C- or B-. Expect suction and discharge isolation, a discharge check valve, anti-surge or recycle control on dynamic machines, and suction knock-out drums for wet gas."
},
"drive": {
"label": "Drivers and power transmission",
"prefix": "M / KT / ST / G / GB (project)",
"pid": "Drivers are often drawn only on equipment that matters to the process (large compressors, turbine-driven pumps). Motors may be shown as a simple M symbol; electrical details belong on the single-line diagram."
},
"vessel": {
"label": "Pressure vessels and drums",
"prefix": "V / D (project)",
"pid": "Tagged V- or D-. Nozzles, manways, internals that affect the process (demisters, weirs, boots, coils) and level, pressure and temperature instruments are shown; supports and dimensions are not to scale."
},
"column": {
"label": "Columns and towers",
"prefix": "T / C (project)",
"pid": "Tagged T- or C-. Trays or packing are indicated schematically; feed, reflux, draw-offs, reboiler and condenser connections are shown with their nozzles."
},
"tank": {
"label": "Storage tanks and containers",
"prefix": "TK / T (project)",
"pid": "Tagged TK-. Roof type, vents and breathers, overfill protection, level instruments and bund or containment notes are typical. Atmospheric tanks are not pressure vessels."
},
"reactor": {
"label": "Reactors and mixing vessels",
"prefix": "R (project)",
"pid": "Tagged R-. Agitator, heating or cooling jacket or coil, feed points, temperature control and relief are the key items to read."
},
"hx": {
"label": "Heat exchangers and heaters",
"prefix": "E (exchangers) / H or F (fired) (project)",
"pid": "Tagged E-xxx. Shell side and tube side streams, temperature control, vents and drains, and relief for blocked-in or tube-rupture cases are shown. The exchanger type is confirmed on the data sheet."
},
"cooling": {
"label": "Cooling towers and air coolers",
"prefix": "CT / E (project)",
"pid": "Cooling towers belong to the cooling water system (supply and return headers, make-up and blowdown). Air coolers are tagged like exchangers; fans and louvres may be shown."
},
"fired": {
"label": "Furnaces, boilers and combustion",
"prefix": "H / F / B (project)",
"pid": "Fired equipment carries burner management and fuel trips, often on a separate P&ID or vendor package. Read the fuel, air, flue gas and steam connections and the safety shutdowns."
},
"agit": {
"label": "Agitators and mixers",
"prefix": "A / AG / MX (project)",
"pid": "Agitators are drawn inside the vessel they stir; the impeller type indicates the duty. The motor and gearbox are usually a vendor item."
},
"centr": {
"label": "Centrifuges",
"prefix": "CF / Z (project)",
"pid": "Usually a vendor package. The P&ID shows feed, solids and liquid outlets, flushing and purge connections and interlocks."
},
"sep": {
"label": "Separators, scrubbers and dust collectors",
"prefix": "S / V / F (project)",
"pid": "Shows the inlet, clean-gas or liquid outlet and the separated phase outlet, with differential pressure or level instruments."
},
"filter": {
"label": "Filters and filter presses",
"prefix": "F / FL (project)",
"pid": "Shows inlet, outlet, drain and vent, often duplex arrangements with changeover valves and a differential pressure gauge or transmitter across the element."
},
"screen": {
"label": "Screens and sieves",
"prefix": "SC (project)",
"pid": "Solids classification equipment, common in water treatment and bulk solids handling."
},
"crush": {
"label": "Crushers and mills",
"prefix": "CR / ML (project)",
"pid": "Size-reduction equipment in solids handling. P&IDs show feed, product, dust extraction and the main drive."
},
"dry": {
"label": "Driers",
"prefix": "DR / D (project)",
"pid": "Remove moisture from solids or slurries. Heating medium, air or gas flow, solids feed and discharge, and dust handling are shown."
},
"feed": {
"label": "Feeders and dosing",
"prefix": "FD (project)",
"pid": "Meter solids or liquids into a process at a controlled rate; often driven by a speed or weight controller."
},
"convey": {
"label": "Conveyors and elevators",
"prefix": "CV / EL (project)",
"pid": "Bulk solids transport. Usually on solids-handling P&IDs or process flow diagrams; drive motors and interlocks (speed switches, belt alignment) may be shown."
},
"solids": {
"label": "Bins, silos and packaging",
"prefix": "BN / SL / PK (project)",
"pid": "Storage and packaging of bulk solids. Level detection, vents with filters and discharge devices are typical."
},
"shape": {
"label": "Extruders, presses and shaping",
"prefix": "X / PR (project)",
"pid": "Polymer, food and materials processing machinery, usually vendor packages."
},
"mixer": {
"label": "Mixers",
"prefix": "MX (project)",
"pid": "In-line or batch mixing devices."
},
"flare": {
"label": "Flares, stacks and vents",
"prefix": "FL / ST (project)",
"pid": "Disposal of relieved or vented gas. The flare header, knock-out drum, seal and purge connections and pilot are typical items."
},
"logistics": {
"label": "Transport, loading and handling",
"prefix": "\u2014",
"pid": "Logistics items appear mainly on overall flow diagrams and loading-facility drawings; they are rarely tagged on process P&IDs."
},
"apparatus": {
"label": "Vessel apparatus elements",
"prefix": "\u2014",
"pid": "Construction details of vessels. P&IDs show manways and process nozzles; supports such as skirts, legs and saddles appear only to show the vessel type."
},
"misc": {
"label": "Other process equipment",
"prefix": "(project)",
"pid": "Check the project legend for the tag prefix."
}
};
A.data.eqCatalog = [
{
"id": "pumps_cavity_pump",
"key": "dio_pumps_cavity_pump",
"name": "Progressive cavity pump",
"fam": "pump",
"desc": "Progressive cavity pump: a helical rotor turning inside a stator moves sealed cavities of liquid. Handles viscous, shear-sensitive and solids-laden liquids at steady flow.",
"src": "pumps",
"core": "pd-pump"
},
{
"id": "pumps_din_centrifugal",
"key": "dio_pumps_din_centrifugal",
"name": "Centrifugal (DIN-style symbol)",
"fam": "pump",
"desc": "Centrifugal pump: a rotating impeller adds velocity that the casing converts into pressure. The most common process pump for low- to medium-viscosity liquids; flow falls as discharge pressure rises.",
"src": "pumps_din"
},
{
"id": "core-eq_pump",
"key": "eq_pump",
"name": "Centrifugal pump (Equinor symbol)",
"fam": "pump",
"desc": "Centrifugal pump (Equinor symbol), as used on the sample drawing PID-TRAIN-001: an impeller adds velocity that the casing converts into pressure.",
"src": "course",
"core": "centrifugal-pump"
},
{
"id": "pumps_centrifugal_pump_1",
"key": "dio_pumps_centrifugal_pump_1",
"name": "Centrifugal pump, variant 1",
"fam": "pump",
"desc": "Centrifugal pump: a rotating impeller adds velocity that the casing converts into pressure. The most common process pump for low- to medium-viscosity liquids; flow falls as discharge pressure rises.",
"src": "pumps",
"core": "centrifugal-pump"
},
{
"id": "pumps_centrifugal_pump_2",
"key": "dio_pumps_centrifugal_pump_2",
"name": "Centrifugal pump, variant 2",
"fam": "pump",
"desc": "Centrifugal pump: a rotating impeller adds velocity that the casing converts into pressure. The most common process pump for low- to medium-viscosity liquids; flow falls as discharge pressure rises.",
"src": "pumps",
"core": "centrifugal-pump"
},
{
"id": "pumps_centrifugal_pump_3",
"key": "dio_pumps_centrifugal_pump_3",
"name": "Centrifugal pump, variant 3",
"fam": "pump",
"desc": "Centrifugal pump: a rotating impeller adds velocity that the casing converts into pressure. The most common process pump for low- to medium-viscosity liquids; flow falls as discharge pressure rises.",
"src": "pumps",
"core": "centrifugal-pump"
},
{
"id": "pumps_din_diaphragm",
"key": "dio_pumps_din_diaphragm",
"name": "Diaphragm (DIN-style symbol)",
"fam": "pump",
"desc": "Diaphragm pump: a flexing diaphragm and check valves move the liquid. Seal-less, so used for corrosive, toxic or abrasive liquids and for chemical dosing.",
"src": "pumps_din",
"core": "pd-pump"
},
{
"id": "pumps_din_eccentric_worm",
"key": "dio_pumps_din_eccentric_worm",
"name": "Eccentric worm (DIN-style symbol)",
"fam": "pump",
"desc": "Progressive cavity pump: a helical rotor turning inside a stator moves sealed cavities of liquid. Handles viscous, shear-sensitive and solids-laden liquids at steady flow.",
"src": "pumps_din"
},
{
"id": "pumps_din_electromagnetic",
"key": "dio_pumps_din_electromagnetic",
"name": "Electromagnetic (DIN-style symbol)",
"fam": "pump",
"desc": "Electromagnetic pump: moves electrically conductive liquids (such as liquid metals) with magnetic forces and no moving parts.",
"src": "pumps_din"
},
{
"id": "pumps_feed_pump",
"key": "dio_pumps_feed_pump",
"name": "Feed pump",
"fam": "pump",
"desc": "Feed pump: a pump that supplies a process unit or boiler; boiler feed pumps are high-pressure multistage machines.",
"src": "pumps"
},
{
"id": "pumps_din_gear",
"key": "dio_pumps_din_gear",
"name": "Gear (DIN-style symbol)",
"fam": "pump",
"desc": "Gear pump: a positive displacement rotary pump in which meshing gears carry liquid from suction to discharge. Suited to viscous liquids and metering; needs relief protection because flow does not fall off against a closed outlet.",
"src": "pumps_din"
},
{
"id": "pumps_gear_pump",
"key": "dio_pumps_gear_pump",
"name": "Gear pump",
"fam": "pump",
"desc": "Gear pump: a positive displacement rotary pump in which meshing gears carry liquid from suction to discharge. Suited to viscous liquids and metering; needs relief protection because flow does not fall off against a closed outlet.",
"src": "pumps",
"core": "pd-pump"
},
{
"id": "pumps_horizontal_pump",
"key": "dio_pumps_horizontal_pump",
"name": "Horizontal pump",
"fam": "pump",
"desc": "Horizontal pump: pump and driver mounted on a horizontal baseplate, the usual arrangement for process centrifugal pumps.",
"src": "pumps"
},
{
"id": "pumps_din_hydraulic",
"key": "dio_pumps_din_hydraulic",
"name": "Hydraulic (DIN-style symbol)",
"fam": "pump",
"desc": "Hydraulic pump: supplies pressurised oil to hydraulic systems such as actuators and presses.",
"src": "pumps_din"
},
{
"id": "pumps_injector",
"key": "dio_pumps_injector",
"name": "Injector",
"fam": "pump",
"desc": "Jet pump (ejector or injector): a motive fluid jet entrains and pumps a second fluid. No moving parts; used for vacuum, priming and mixing.",
"src": "pumps"
},
{
"id": "pumps_iso_jet_pump_liquid",
"key": "dio_pumps_iso_jet_pump_liquid",
"name": "Jet pump (liquid) (ISO-style symbol)",
"fam": "pump",
"desc": "Jet pump (ejector or injector): a motive fluid jet entrains and pumps a second fluid. No moving parts; used for vacuum, priming and mixing.",
"src": "pumps_iso"
},
{
"id": "pumps_din_liquid_jet",
"key": "dio_pumps_din_liquid_jet",
"name": "Liquid jet (DIN-style symbol)",
"fam": "pump",
"desc": "Jet pump (ejector or injector): a motive fluid jet entrains and pumps a second fluid. No moving parts; used for vacuum, priming and mixing.",
"src": "pumps_din"
},
{
"id": "pumps_peristaltic",
"key": "dio_pumps_peristaltic",
"name": "Peristaltic",
"fam": "pump",
"desc": "Peristaltic (hose) pump: rollers squeeze a flexible tube so the liquid only touches the tube. Used for dosing, slurries and sterile service.",
"src": "pumps",
"core": "pd-pump"
},
{
"id": "core-pdpump",
"key": "pdpump",
"name": "Positive displacement pump (OpenPID symbol)",
"fam": "pump",
"desc": "Positive displacement pump: traps a fixed volume of liquid and pushes it into the discharge, so flow stays nearly constant as pressure rises. It needs relief protection on the discharge because it will not stop delivering against a closed valve.",
"src": "course",
"core": "pd-pump"
},
{
"id": "pumps_iso_pump_centrifugal",
"key": "dio_pumps_iso_pump_centrifugal",
"name": "Pump (centrifugal) (ISO-style symbol)",
"fam": "pump",
"desc": "Centrifugal pump: a rotating impeller adds velocity that the casing converts into pressure. The most common process pump for low- to medium-viscosity liquids; flow falls as discharge pressure rises.",
"src": "pumps_iso"
},
{
"id": "pumps_iso_pump_diaphragm",
"key": "dio_pumps_iso_pump_diaphragm",
"name": "Pump (diaphragm) (ISO-style symbol)",
"fam": "pump",
"desc": "Diaphragm pump: a flexing diaphragm and check valves move the liquid. Seal-less, so used for corrosive, toxic or abrasive liquids and for chemical dosing.",
"src": "pumps_iso",
"core": "pd-pump"
},
{
"id": "pumps_iso_pump_gear",
"key": "dio_pumps_iso_pump_gear",
"name": "Pump (gear) (ISO-style symbol)",
"fam": "pump",
"desc": "Gear pump: a positive displacement rotary pump in which meshing gears carry liquid from suction to discharge. Suited to viscous liquids and metering; needs relief protection because flow does not fall off against a closed outlet.",
"src": "pumps_iso"
},
{
"id": "pumps_iso_pump_liquid",
"key": "dio_pumps_iso_pump_liquid",
"name": "Pump (liquid) (ISO-style symbol)",
"fam": "pump",
"desc": "Liquid pump (generic symbol): used where the pump type is not yet chosen or not relevant.",
"src": "pumps_iso"
},
{
"id": "pumps_iso_pump_positive_displacement",
"key": "dio_pumps_iso_pump_positive_displacement",
"name": "Pump (positive displacement) (ISO-style symbol)",
"fam": "pump",
"desc": "Positive displacement pump (generic): traps a fixed volume and forces it into the discharge. Delivers near-constant flow regardless of pressure, so it needs overpressure protection and is not throttled at the discharge.",
"src": "pumps_iso",
"core": "pd-pump"
},
{
"id": "pumps_iso_pump_progressive_cavity",
"key": "dio_pumps_iso_pump_progressive_cavity",
"name": "Pump (progressive cavity) (ISO-style symbol)",
"fam": "pump",
"desc": "Progressive cavity pump: a helical rotor turning inside a stator moves sealed cavities of liquid. Handles viscous, shear-sensitive and solids-laden liquids at steady flow.",
"src": "pumps_iso",
"core": "pd-pump"
},
{
"id": "pumps_iso_pump_reciprocating_piston",
"key": "dio_pumps_iso_pump_reciprocating_piston",
"name": "Pump (reciprocating piston) (ISO-style symbol)",
"fam": "pump",
"desc": "Reciprocating piston or plunger pump: positive displacement, high pressure at low flow. Produces pulsating flow, so pulsation dampeners and relief valves are common.",
"src": "pumps_iso",
"core": "pd-pump"
},
{
"id": "pumps_iso_pump_screw",
"key": "dio_pumps_iso_pump_screw",
"name": "Pump (screw) (ISO-style symbol)",
"fam": "pump",
"desc": "Screw pump: positive displacement pump using one or more intermeshing screws. Smooth, low-pulsation flow of viscous liquids such as fuel oils and lube oils.",
"src": "pumps_iso"
},
{
"id": "pumps_din_reciprocating",
"key": "dio_pumps_din_reciprocating",
"name": "Reciprocating (DIN-style symbol)",
"fam": "pump",
"desc": "Reciprocating piston or plunger pump: positive displacement, high pressure at low flow. Produces pulsating flow, so pulsation dampeners and relief valves are common.",
"src": "pumps_din",
"core": "pd-pump"
},
{
"id": "pumps_din_rotary_piston",
"key": "dio_pumps_din_rotary_piston",
"name": "Rotary piston (DIN-style symbol)",
"fam": "pump",
"desc": "Rotary piston (rotary lobe) pump: positive displacement pump with rotating lobes or pistons; gentle handling, common in hygienic service.",
"src": "pumps_din"
},
{
"id": "pumps_din_screw",
"key": "dio_pumps_din_screw",
"name": "Screw (DIN-style symbol)",
"fam": "pump",
"desc": "Screw pump: positive displacement pump using one or more intermeshing screws. Smooth, low-pulsation flow of viscous liquids such as fuel oils and lube oils.",
"src": "pumps_din"
},
{
"id": "pumps_screw_pump",
"key": "dio_pumps_screw_pump",
"name": "Screw pump",
"fam": "pump",
"desc": "Screw pump: positive displacement pump using one or more intermeshing screws. Smooth, low-pulsation flow of viscous liquids such as fuel oils and lube oils.",
"src": "pumps",
"core": "pd-pump"
},
{
"id": "pumps_screw_pump_2",
"key": "dio_pumps_screw_pump_2",
"name": "Screw pump, variant 2",
"fam": "pump",
"desc": "Screw pump: positive displacement pump using one or more intermeshing screws. Smooth, low-pulsation flow of viscous liquids such as fuel oils and lube oils.",
"src": "pumps",
"core": "pd-pump"
},
{
"id": "pumps_submersible_pump",
"key": "dio_pumps_submersible_pump",
"name": "Submersible pump",
"fam": "pump",
"desc": "Submersible pump: pump and sealed motor installed below the liquid surface, used in wells, sumps and tanks.",
"src": "pumps"
},
{
"id": "pumps_sump_pump",
"key": "dio_pumps_sump_pump",
"name": "Sump pump",
"fam": "pump",
"desc": "Sump pump: vertical pump that empties a pit or sump, often with level-switch start and stop.",
"src": "pumps"
},
{
"id": "pumps_vacuum_pump",
"key": "dio_pumps_vacuum_pump",
"name": "Vacuum pump",
"fam": "pump",
"desc": "Vacuum pump: removes gas from a system to create and hold sub-atmospheric pressure (vacuum distillation, filters, condensers).",
"src": "pumps"
},
{
"id": "pumps_vertical_pump",
"key": "dio_pumps_vertical_pump",
"name": "Vertical pump",
"fam": "pump",
"desc": "Vertical pump: pump with a vertical shaft, such as a vertical in-line or can-type pump; saves floor space or suits low-NPSH suction from a sump.",
"src": "pumps"
},
{
"id": "compressors_ac_air_compressor",
"key": "dio_compressors_ac_air_compressor",
"name": "AC air compressor",
"fam": "comp",
"desc": "Air compressor package: supplies plant and instrument air, usually with an after-cooler, receiver and dryer.",
"src": "compressors",
"core": "compressor"
},
{
"id": "compressors_iso_blower_fan",
"key": "dio_compressors_iso_blower_fan",
"name": "Blower, fan (ISO-style symbol)",
"fam": "comp",
"desc": "Blower or fan: moves large gas volumes with a small pressure rise (combustion air, ventilation, flue gas).",
"src": "compressors_iso"
},
{
"id": "compressors_centrifugal_compressor",
"key": "dio_compressors_centrifugal_compressor",
"name": "Centrifugal compressor",
"fam": "comp",
"desc": "Centrifugal (turbo) compressor: dynamic machine for large gas flows; needs anti-surge protection (a recycle valve driven by a surge controller).",
"src": "compressors",
"core": "compressor"
},
{
"id": "compressors_centrifugal_compressor_turbine_driven",
"key": "dio_compressors_centrifugal_compressor_turbine_driven",
"name": "Centrifugal compressor - turbine driven",
"fam": "comp",
"desc": "Centrifugal (turbo) compressor: dynamic machine for large gas flows; needs anti-surge protection (a recycle valve driven by a surge controller).",
"src": "compressors",
"core": "compressor"
},
{
"id": "compressors_compressor",
"key": "dio_compressors_compressor",
"name": "Compressor",
"fam": "comp",
"desc": "Compressor (generic symbol): raises gas pressure. Use the specific symbol once the type is selected.",
"src": "compressors",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_centrifugal",
"key": "dio_compressors_iso_compressor_centrifugal",
"name": "Compressor (centrifugal) (ISO-style symbol)",
"fam": "comp",
"desc": "Centrifugal (turbo) compressor: dynamic machine for large gas flows; needs anti-surge protection (a recycle valve driven by a surge controller).",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "core-compressor",
"key": "compressor",
"name": "Compressor (OpenPID symbol)",
"fam": "comp",
"desc": "Raises the pressure of a gas or vapour for transport or processing. Drawn as a trapezoid narrowing from the suction side to the discharge; the full lesson covers centrifugal and reciprocating machines and the instruments around them.",
"src": "course",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_diaphragm",
"key": "dio_compressors_iso_compressor_diaphragm",
"name": "Compressor (diaphragm) (ISO-style symbol)",
"fam": "comp",
"desc": "Diaphragm compressor: a hydraulically driven diaphragm compresses gas without contamination; used for high-purity and hazardous gases at small flows.",
"src": "compressors_iso",
"core": "pd-pump"
},
{
"id": "compressors_iso_compressor_ejector",
"key": "dio_compressors_iso_compressor_ejector",
"name": "Compressor (ejector) (ISO-style symbol)",
"fam": "comp",
"desc": "Ejector: a motive steam or gas jet entrains and compresses suction gas; common for vacuum systems.",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_piston",
"key": "dio_compressors_iso_compressor_piston",
"name": "Compressor (piston) (ISO-style symbol)",
"fam": "comp",
"desc": "Reciprocating compressor: positive displacement machine with pistons, used for high pressure ratios at modest flow; pulsation bottles, interstage coolers and knock-out drums are typical.",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_ring",
"key": "dio_compressors_iso_compressor_ring",
"name": "Compressor (ring) (ISO-style symbol)",
"fam": "comp",
"desc": "Liquid ring compressor or vacuum pump: an eccentric impeller turns in a ring of liquid that seals and compresses the gas; tolerant of wet and dirty gas.",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_roller_vane",
"key": "dio_compressors_iso_compressor_roller_vane",
"name": "Compressor (roller vane) (ISO-style symbol)",
"fam": "comp",
"desc": "Rotary vane compressor: sliding vanes in an eccentric rotor trap and compress gas; small air and vacuum duties.",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_rotary",
"key": "dio_compressors_iso_compressor_rotary",
"name": "Compressor (rotary) (ISO-style symbol)",
"fam": "comp",
"desc": "Rotary compressor: rotary positive displacement machine (vane, lobe or screw type).",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_screw",
"key": "dio_compressors_iso_compressor_screw",
"name": "Compressor (screw) (ISO-style symbol)",
"fam": "comp",
"desc": "Screw compressor: rotary positive displacement compressor with intermeshing rotors, common for air, refrigeration and fuel gas boosting.",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_turbo",
"key": "dio_compressors_iso_compressor_turbo",
"name": "Compressor (turbo) (ISO-style symbol)",
"fam": "comp",
"desc": "Centrifugal (turbo) compressor: dynamic machine for large gas flows; needs anti-surge protection (a recycle valve driven by a surge controller).",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "compressors_compressor_and_silencers",
"key": "dio_compressors_compressor_and_silencers",
"name": "Compressor and silencers",
"fam": "comp",
"desc": "Compressor with suction and discharge silencers to limit noise.",
"src": "compressors",
"core": "compressor"
},
{
"id": "compressors_iso_compressor_vacuum_pump",
"key": "dio_compressors_iso_compressor_vacuum_pump",
"name": "Compressor, vacuum pump (ISO-style symbol)",
"fam": "comp",
"desc": "Vacuum pump or compressor: compresses gas from vacuum to atmospheric or higher pressure.",
"src": "compressors_iso",
"core": "compressor"
},
{
"id": "misc_fan",
"key": "dio_misc_fan",
"name": "Fan",
"fam": "comp",
"desc": "Fan: moves air or gas with a small pressure rise (ventilation, combustion air, air coolers, cooling towers).",
"src": "misc"
},
{
"id": "misc_fan_2",
"key": "dio_misc_fan_2",
"name": "Fan, variant 2",
"fam": "comp",
"desc": "Fan: moves air or gas with a small pressure rise (ventilation, combustion air, air coolers, cooling towers).",
"src": "misc"
},
{
"id": "pumps_gas_blower",
"key": "dio_pumps_gas_blower",
"name": "Gas blower",
"fam": "comp",
"desc": "Gas blower: moves large gas volumes at low pressure rise.",
"src": "pumps"
},
{
"id": "pumps_gas_compressor",
"key": "dio_pumps_gas_compressor",
"name": "Gas compressor",
"fam": "comp",
"desc": "Gas compressor: raises gas pressure for transport or process.",
"src": "pumps",
"core": "compressor"
},
{
"id": "compressors_liquid_ring_compressor",
"key": "dio_compressors_liquid_ring_compressor",
"name": "Liquid ring compressor",
"fam": "comp",
"desc": "Liquid ring compressor or vacuum pump: an eccentric impeller turns in a ring of liquid that seals and compresses the gas; tolerant of wet and dirty gas.",
"src": "compressors",
"core": "compressor"
},
{
"id": "compressors_reciprocating_compressor",
"key": "dio_compressors_reciprocating_compressor",
"name": "Reciprocating compressor",
"fam": "comp",
"desc": "Reciprocating compressor: positive displacement machine with pistons, used for high pressure ratios at modest flow; pulsation bottles, interstage coolers and knock-out drums are typical.",
"src": "compressors",
"core": "pd-pump"
},
{
"id": "compressors_reciprocating_compressor_2",
"key": "dio_compressors_reciprocating_compressor_2",
"name": "Reciprocating compressor, variant 2",
"fam": "comp",
"desc": "Reciprocating compressor: positive displacement machine with pistons, used for high pressure ratios at modest flow; pulsation bottles, interstage coolers and knock-out drums are typical.",
"src": "compressors",
"core": "pd-pump"
},
{
"id": "compressors_rotary_compressor",
"key": "dio_compressors_rotary_compressor",
"name": "Rotary compressor",
"fam": "comp",
"desc": "Rotary compressor: rotary positive displacement machine (vane, lobe or screw type).",
"src": "compressors",
"core": "compressor"
},
{
"id": "engines_electric_motor",
"key": "dio_engines_electric_motor",
"name": "Electric motor",
"fam": "drive",
"desc": "Electric motor (generic): driver for rotating equipment. Tagged per the electrical numbering; P&IDs often show only the driven machine.",
"src": "engines"
},
{
"id": "engines_electric_motor_ac",
"key": "dio_engines_electric_motor_ac",
"name": "Electric motor (AC)",
"fam": "drive",
"desc": "AC electric motor: the usual driver for pumps, fans and compressors.",
"src": "engines"
},
{
"id": "engines_electric_motor_dc",
"key": "dio_engines_electric_motor_dc",
"name": "Electric motor (DC)",
"fam": "drive",
"desc": "DC electric motor: used where wide speed control or battery supply is needed.",
"src": "engines"
},
{
"id": "engines_gear",
"key": "dio_engines_gear",
"name": "Gear",
"fam": "drive",
"desc": "Gearbox: changes speed and torque between a driver and a machine.",
"src": "engines"
},
{
"id": "engines_generator",
"key": "dio_engines_generator",
"name": "Generator",
"fam": "drive",
"desc": "Generator: converts mechanical shaft power into electrical power.",
"src": "engines"
},
{
"id": "engines_generator_ac",
"key": "dio_engines_generator_ac",
"name": "Generator (AC)",
"fam": "drive",
"desc": "AC generator (alternator): converts shaft power to alternating current.",
"src": "engines"
},
{
"id": "engines_generator_dc",
"key": "dio_engines_generator_dc",
"name": "Generator (DC)",
"fam": "drive",
"desc": "A direct-current generator: converts shaft power into DC electricity. On P&IDs it appears mainly on utility and package drawings; the electrical single-line diagram carries the detail.",
"src": "engines"
},
{
"id": "engines_turbine",
"key": "dio_engines_turbine",
"name": "Turbine, variant 1",
"fam": "drive",
"desc": "Turbine: steam, gas or expansion turbine that drives a pump, compressor or generator.",
"src": "engines"
},
{
"id": "pumps_turbine",
"key": "dio_pumps_turbine",
"name": "Turbine, variant 2",
"fam": "drive",
"desc": "Turbine-driven pump or turbine driver: a steam or gas turbine used where electric power is unavailable or for critical spares.",
"src": "pumps"
},
{
"id": "vessels_drum_or_condenser",
"key": "dio_vessels_drum_or_condenser",
"name": "Drum or condenser",
"fam": "vessel",
"desc": "Horizontal drum: a pressure vessel used as a reflux drum, accumulator or condenser shell.",
"src": "vessels",
"core": "feed-drum"
},
{
"id": "core-hdrum",
"key": "hdrum",
"name": "Horizontal drum (OpenPID symbol)",
"fam": "vessel",
"desc": "Horizontal drum used as a feed drum, surge drum or two-phase separator: gives liquid residence time and lets vapour disengage. Level control, a pressure connection and a relief valve are usually shown with it.",
"src": "course",
"core": "feed-drum"
},
{
"id": "vessels_knock_out_drum",
"key": "dio_vessels_knock_out_drum",
"name": "Knock-out drum",
"fam": "vessel",
"desc": "Knock-out drum: removes liquid from a gas stream, for example upstream of a compressor or in a flare system.",
"src": "vessels",
"core": "feed-drum"
},
{
"id": "vessels_pressurized_vessel",
"key": "dio_vessels_pressurized_vessel",
"name": "Pressurized vessel",
"fam": "vessel",
"desc": "Pressurised vessel (bullet): horizontal or vertical pressure vessel, e.g. for LPG storage.",
"src": "vessels",
"core": "feed-drum"
},
{
"id": "core-sep3",
"key": "sep3",
"name": "Three-phase separator (OpenPID symbol)",
"fam": "vessel",
"desc": "Three-phase separator: lets gas, oil and water separate by gravity, with a weir or boot so oil and water leave separately. It needs gas pressure control plus separate liquid level and oil/water interface level control.",
"src": "course",
"core": "separator"
},
{
"id": "core-eq_vessel",
"key": "eq_vessel",
"name": "Vertical vessel (Equinor symbol)",
"fam": "vessel",
"desc": "Vertical pressure vessel (Equinor symbol): used where plan area is limited or where vapour-liquid separation needs height, such as knock-out drums and scrubbers.",
"src": "course",
"core": "pressure-vessel"
},
{
"id": "vessels_vessel_different_diameters",
"key": "dio_vessels_vessel_different_diameters",
"name": "Vessel (different diameters)",
"fam": "vessel",
"desc": "Vessel with sections of different diameters, for example a wider section to slow vapour down or a narrower section to hold a small liquid inventory.",
"src": "vessels"
},
{
"id": "vessels_vessel_dished_bottom_surface_indication",
"key": "dio_vessels_vessel_dished_bottom_surface_indication",
"name": "Vessel (dished bottom, surface indication)",
"fam": "vessel",
"desc": "Vessel with dished bottom and liquid surface indicated.",
"src": "vessels"
},
{
"id": "vessels_vessel_dished_ends_brackets",
"key": "dio_vessels_vessel_dished_ends_brackets",
"name": "Vessel (dished ends, brackets)",
"fam": "vessel",
"desc": "Vessel with dished ends, shown with its support type.",
"src": "vessels"
},
{
"id": "vessels_vessel_dished_ends_legs",
"key": "dio_vessels_vessel_dished_ends_legs",
"name": "Vessel (dished ends, legs)",
"fam": "vessel",
"desc": "Vessel with dished ends, shown with its support type.",
"src": "vessels"
},
{
"id": "vessels_vessel_dished_ends_ring",
"key": "dio_vessels_vessel_dished_ends_ring",
"name": "Vessel (dished ends, ring)",
"fam": "vessel",
"desc": "Vessel with dished ends, shown with its support type.",
"src": "vessels"
},
{
"id": "vessels_vessel_dished_ends_skirts",
"key": "dio_vessels_vessel_dished_ends_skirts",
"name": "Vessel (dished ends, skirts)",
"fam": "vessel",
"desc": "Vessel with dished ends, shown with its support type.",
"src": "vessels"
},
{
"id": "vessels_vessel_dished_ends_thermal_insulation",
"key": "dio_vessels_vessel_dished_ends_thermal_insulation",
"name": "Vessel (dished ends, thermal insulation)",
"fam": "vessel",
"desc": "A pressure vessel with dished heads, drawn with its thermal insulation. The insulation type and thickness are given on the equipment data sheet and insulation specification.",
"src": "vessels"
},
{
"id": "vessels_vessel_dome",
"key": "dio_vessels_vessel_dome",
"name": "Vessel (dome)",
"fam": "vessel",
"desc": "Vessel with a dome (vapour space or boiler steam drum).",
"src": "vessels"
},
{
"id": "core-eq_column",
"key": "eq_column",
"name": "Column (Equinor symbol)",
"fam": "column",
"desc": "Column (Equinor symbol): a tall vessel with trays or packing for distillation, absorption or stripping; feed, overhead, bottoms, reflux and reboiler connections surround it.",
"src": "course",
"core": "column"
},
{
"id": "vessels_tower",
"key": "dio_vessels_tower",
"name": "Tower",
"fam": "column",
"desc": "Tower or column: tall vessel for distillation, absorption, stripping or extraction.",
"src": "vessels",
"core": "column"
},
{
"id": "vessels_tower_with_packing",
"key": "dio_vessels_tower_with_packing",
"name": "Tower with packing",
"fam": "column",
"desc": "Packed tower: random or structured packing provides contact area for distillation, absorption or stripping.",
"src": "vessels",
"core": "column"
},
{
"id": "core-tank",
"key": "tank",
"name": "Atmospheric storage tank (OpenPID symbol)",
"fam": "tank",
"desc": "Atmospheric storage tank with a fixed roof: stores liquids near atmospheric pressure. Venting, level instruments and overfill protection are the key items around it.",
"src": "course",
"core": "storage-tank"
},
{
"id": "vessels_concrete_tank",
"key": "dio_vessels_concrete_tank",
"name": "Concrete tank",
"fam": "tank",
"desc": "Concrete tank or basin, common in water and effluent treatment, where large volumes are held at atmospheric pressure.",
"src": "vessels"
},
{
"id": "vessels_container_solids_liquids_gases",
"key": "dio_vessels_container_solids_liquids_gases",
"name": "Container (solids, liquids, gases)",
"fam": "tank",
"desc": "Generic container symbol for solids, liquids or gases, used where the storage type is not shown in detail.",
"src": "vessels"
},
{
"id": "vessels_container_tank_cistern",
"key": "dio_vessels_container_tank_cistern",
"name": "Container, tank, cistern",
"fam": "tank",
"desc": "Container, tank or cistern (generic open or closed tank).",
"src": "vessels"
},
{
"id": "vessels_container_tank_cistern_boot",
"key": "dio_vessels_container_tank_cistern_boot",
"name": "Container, tank, cistern (boot)",
"fam": "tank",
"desc": "Container, tank or cistern (generic open or closed tank), with a boot to collect water or heavy liquid.",
"src": "vessels"
},
{
"id": "vessels_container_tank_cistern_bottom",
"key": "dio_vessels_container_tank_cistern_bottom",
"name": "Container, tank, cistern (bottom)",
"fam": "tank",
"desc": "Container, tank or cistern (generic open or closed tank), with a sloped or conical bottom.",
"src": "vessels"
},
{
"id": "vessels_container_tank_cistern_legs",
"key": "dio_vessels_container_tank_cistern_legs",
"name": "Container, tank, cistern (legs)",
"fam": "tank",
"desc": "Container, tank or cistern (generic open or closed tank).",
"src": "vessels"
},
{
"id": "vessels_double_concrete_tank",
"key": "dio_vessels_double_concrete_tank",
"name": "Double concrete tank",
"fam": "tank",
"desc": "Double-wall concrete tank or basin (secondary containment).",
"src": "vessels"
},
{
"id": "vessels_gas_bottle",
"key": "dio_vessels_gas_bottle",
"name": "Gas bottle",
"fam": "tank",
"desc": "Gas cylinder (bottle): portable compressed gas supply, e.g. for calibration or purge.",
"src": "vessels"
},
{
"id": "vessels_gas_holder",
"key": "dio_vessels_gas_holder",
"name": "Gas holder",
"fam": "tank",
"desc": "Gas holder: low-pressure gas storage with a floating bell or membrane.",
"src": "vessels"
},
{
"id": "vessels_settling_tank",
"key": "dio_vessels_settling_tank",
"name": "Settling tank",
"fam": "tank",
"desc": "Settling tank (clarifier): solids settle by gravity.",
"src": "vessels"
},
{
"id": "vessels_storage_sphere",
"key": "dio_vessels_storage_sphere",
"name": "Storage sphere",
"fam": "tank",
"desc": "Storage sphere: pressurised storage for liquefied gases.",
"src": "vessels"
},
{
"id": "vessels_tank",
"key": "dio_vessels_tank",
"name": "Tank",
"fam": "tank",
"desc": "Generic tank or vessel symbol, used where the exact type is not distinguished; the equipment list and data sheet define it.",
"src": "vessels"
},
{
"id": "vessels_tank_boot",
"key": "dio_vessels_tank_boot",
"name": "Tank (boot)",
"fam": "tank",
"desc": "Tank or vessel (generic), with a boot to collect water or heavy liquid.",
"src": "vessels"
},
{
"id": "vessels_tank_concrete_base",
"key": "dio_vessels_tank_concrete_base",
"name": "Tank (concrete base)",
"fam": "tank",
"desc": "Tank standing on a concrete base or ring foundation; the base is shown for completeness and has no process function.",
"src": "vessels"
},
{
"id": "vessels_tank_conical_bottom",
"key": "dio_vessels_tank_conical_bottom",
"name": "Tank (conical bottom)",
"fam": "tank",
"desc": "Tank with conical bottom: for complete draining or solids discharge.",
"src": "vessels"
},
{
"id": "vessels_tank_conical_roof_and_bottom",
"key": "dio_vessels_tank_conical_roof_and_bottom",
"name": "Tank (conical roof and bottom)",
"fam": "tank",
"desc": "Tank with conical roof and conical bottom: allows complete draining.",
"src": "vessels",
"core": "storage-tank"
},
{
"id": "vessels_tank_conical_roof",
"key": "dio_vessels_tank_conical_roof",
"name": "Tank (conical roof)",
"fam": "tank",
"desc": "Cone roof tank: fixed-roof atmospheric storage tank for low-volatility liquids.",
"src": "vessels",
"core": "storage-tank"
},
{
"id": "vessels_tank_covered",
"key": "dio_vessels_tank_covered",
"name": "Tank (covered)",
"fam": "tank",
"desc": "Covered tank: closed roof over an open-top tank, for odour or contamination control.",
"src": "vessels"
},
{
"id": "vessels_tank_covered_boot",
"key": "dio_vessels_tank_covered_boot",
"name": "Tank (covered, boot)",
"fam": "tank",
"desc": "Covered tank: closed roof over an open-top tank, for odour or contamination control.",
"src": "vessels"
},
{
"id": "vessels_tank_dished_roof",
"key": "dio_vessels_tank_dished_roof",
"name": "Tank (dished roof)",
"fam": "tank",
"desc": "Tank with a dome-shaped (dished) roof, which carries a little more pressure or vacuum than a cone roof.",
"src": "vessels",
"core": "storage-tank"
},
{
"id": "vessels_tank_dished_roof_conical_bottom",
"key": "dio_vessels_tank_dished_roof_conical_bottom",
"name": "Tank (dished roof, conical bottom)",
"fam": "tank",
"desc": "Tank with a dished roof and a conical bottom, so it can be drained completely or discharge settled solids.",
"src": "vessels",
"core": "storage-tank"
},
{
"id": "vessels_tank_false_bottom",
"key": "dio_vessels_tank_false_bottom",
"name": "Tank (false bottom)",
"fam": "tank",
"desc": "Tank with a false (perforated) bottom that holds solids while liquid drains through, as in a brewing lauter tun or a filter tank.",
"src": "vessels"
},
{
"id": "vessels_tank_floating_roof",
"key": "dio_vessels_tank_floating_roof",
"name": "Tank (floating roof)",
"fam": "tank",
"desc": "Floating roof tank: the roof floats on the liquid to reduce vapour losses; used for volatile liquids such as crude and gasoline.",
"src": "vessels",
"core": "heat-exchanger"
},
{
"id": "vessels_tank_floating_roof_boot",
"key": "dio_vessels_tank_floating_roof_boot",
"name": "Tank (floating roof, boot)",
"fam": "tank",
"desc": "Floating roof tank: the roof floats on the liquid to reduce vapour losses; used for volatile liquids such as crude and gasoline.",
"src": "vessels",
"core": "heat-exchanger"
},
{
"id": "vessels_tank_vessel",
"key": "dio_vessels_tank_vessel",
"name": "Tank, vessel",
"fam": "tank",
"desc": "Generic tank or vessel symbol for storage or process duty; the data sheet defines its design pressure and type.",
"src": "vessels"
},
{
"id": "vessels_vessel_pit",
"key": "dio_vessels_vessel_pit",
"name": "Vessel (pit)",
"fam": "tank",
"desc": "Pit or sump below grade that collects drainage or effluent, usually emptied by a sump pump on level control.",
"src": "vessels"
},
{
"id": "vessels_half_pipe_mixing_vessel",
"key": "dio_vessels_half_pipe_mixing_vessel",
"name": "Half pipe mixing vessel",
"fam": "reactor",
"desc": "Mixing vessel with half-pipe jacket: heating or cooling medium flows in a half-pipe coil welded to the shell.",
"src": "vessels"
},
{
"id": "vessels_jacketed_mixing_vessel",
"key": "dio_vessels_jacketed_mixing_vessel",
"name": "Jacketed mixing vessel",
"fam": "reactor",
"desc": "Jacketed mixing vessel: heating or cooling jacket around an agitated vessel.",
"src": "vessels"
},
{
"id": "vessels_mixing_reactor",
"key": "dio_vessels_mixing_reactor",
"name": "Mixing reactor",
"fam": "reactor",
"desc": "Reactor: vessel in which the chemical reaction takes place, with agitation, temperature control and relief.",
"src": "vessels",
"core": "reactor"
},
{
"id": "vessels_reactor",
"key": "dio_vessels_reactor",
"name": "Reactor",
"fam": "reactor",
"desc": "Reactor: vessel in which the chemical reaction takes place, with agitation, temperature control and relief.",
"src": "vessels",
"core": "reactor"
},
{
"id": "core-reactor",
"key": "reactor",
"name": "Reactor with agitator (OpenPID symbol)",
"fam": "reactor",
"desc": "A vessel in which a chemical reaction takes place, here with an agitator to keep the contents mixed and at a uniform temperature. Temperature, pressure and feed control dominate its instrumentation.",
"src": "course",
"core": "reactor"
},
{
"id": "vessels_vessel_dished_ends_electrical_heating",
"key": "dio_vessels_vessel_dished_ends_electrical_heating",
"name": "Vessel (dished ends, electrical heating)",
"fam": "reactor",
"desc": "Vessel with electrical heating elements; over-temperature protection and the heater power supply are shown with it.",
"src": "vessels"
},
{
"id": "vessels_vessel_dished_ends_heating_cooling_jacket",
"key": "dio_vessels_vessel_dished_ends_heating_cooling_jacket",
"name": "Vessel (dished ends, heating-cooling jacket)",
"fam": "reactor",
"desc": "Vessel with an external jacket through which steam, hot oil or coolant flows to heat or cool the contents.",
"src": "vessels"
},
{
"id": "vessels_vessel_full_tube_heating_cooling_coil",
"key": "dio_vessels_vessel_full_tube_heating_cooling_coil",
"name": "Vessel (full-tube heating-cooling coil)",
"fam": "reactor",
"desc": "Vessel with an internal coil (full tube) carrying a heating or cooling medium to control the contents temperature.",
"src": "vessels"
},
{
"id": "vessels_vessel_semi_tube_heating_cooling_coil",
"key": "dio_vessels_vessel_semi_tube_heating_cooling_coil",
"name": "Vessel (semi-tube heating-cooling coil)",
"fam": "reactor",
"desc": "Vessel with a half-pipe (semi-tube) coil welded to the outside of the shell for heating or cooling; stronger and better for high pressures than a plain jacket.",
"src": "vessels"
},
{
"id": "heat_exchangers_condenser",
"key": "dio_heat_exchangers_condenser",
"name": "Condenser",
"fam": "hx",
"desc": "Condenser: removes heat to condense a vapour, typically at the top of a column or on a turbine exhaust.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_double_pipe_heat_exchanger",
"key": "dio_heat_exchangers_double_pipe_heat_exchanger",
"name": "Double pipe heat exchanger",
"fam": "hx",
"desc": "Double-pipe exchanger: one pipe inside another; small duties and high pressures.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_electric_heater",
"key": "dio_heat_exchangers_electric_heater",
"name": "Electric heater",
"fam": "hx",
"desc": "Electric heater: immersion or flanged heater; heating elements need over-temperature protection.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_fixed_straight_tubes_heat_exchanger",
"key": "dio_heat_exchangers_fixed_straight_tubes_heat_exchanger",
"name": "Fixed straight tubes heat exchanger",
"fam": "hx",
"desc": "Fixed tubesheet shell and tube exchanger: tubes fixed at both ends; shell side cannot be mechanically cleaned, so it suits clean shell-side fluids.",
"src": "heat_exchangers",
"core": "heat-exchanger"
},
{
"id": "heat_exchangers_hairpin_exchanger",
"key": "dio_heat_exchangers_hairpin_exchanger",
"name": "Hairpin exchanger",
"fam": "hx",
"desc": "Hairpin exchanger: double-pipe or multitube exchanger bent in a U; handles thermal expansion and true counterflow.",
"src": "heat_exchangers"
},
{
"id": "driers_heat_consumer",
"key": "dio_driers_heat_consumer",
"name": "Heat consumer",
"fam": "hx",
"desc": "Generic heat consumer: any item that takes heat from a heating medium, used where the actual equipment is not drawn in detail.",
"src": "driers"
},
{
"id": "heat_exchangers_heat_exchanger_coil_tubes",
"key": "dio_heat_exchangers_heat_exchanger_coil_tubes",
"name": "Heat exchanger (coil tubes)",
"fam": "hx",
"desc": "Coil exchanger: a coil in a vessel or tank heats or cools the contents.",
"src": "heat_exchangers"
},
{
"id": "core-hx",
"key": "hx",
"name": "Heat exchanger (OpenPID symbol)",
"fam": "hx",
"desc": "Transfers heat between two fluids without mixing them. This generic symbol is used when the exchanger type is not distinguished; the data sheet and legend give the actual construction.",
"src": "course",
"core": "heat-exchanger"
},
{
"id": "heat_exchangers_heat_exchanger_finned_tubes",
"key": "dio_heat_exchangers_heat_exchanger_finned_tubes",
"name": "Heat exchanger (finned tubes)",
"fam": "hx",
"desc": "Finned-tube exchanger: fins on the tubes increase the area on the gas side.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_heat_exchanger_floating_head",
"key": "dio_heat_exchangers_heat_exchanger_floating_head",
"name": "Heat exchanger (floating head)",
"fam": "hx",
"desc": "Floating head shell and tube exchanger: one tubesheet floats to absorb expansion; the bundle can be pulled for cleaning.",
"src": "heat_exchangers",
"core": "heat-exchanger"
},
{
"id": "heat_exchangers_heat_exchanger_plate",
"key": "dio_heat_exchangers_heat_exchanger_plate",
"name": "Heat exchanger (plate)",
"fam": "hx",
"desc": "Plate (plate and frame) exchanger: corrugated plates; compact and efficient, limited in pressure and temperature by the gaskets.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_heat_exchanger_spiral",
"key": "dio_heat_exchangers_heat_exchanger_spiral",
"name": "Heat exchanger (spiral)",
"fam": "hx",
"desc": "Spiral exchanger: two spiral channels; handles fouling fluids and slurries.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_heat_exchanger_straight_tubes",
"key": "dio_heat_exchangers_heat_exchanger_straight_tubes",
"name": "Heat exchanger (straight tubes)",
"fam": "hx",
"desc": "Shell and tube exchanger with straight tubes, drawn generically; the TEMA type on the data sheet tells whether it has a fixed or floating tubesheet.",
"src": "heat_exchangers",
"core": "heat-exchanger"
},
{
"id": "heat_exchangers_plate_and_frame_heat_exchanger",
"key": "dio_heat_exchangers_plate_and_frame_heat_exchanger",
"name": "Plate and frame heat exchanger",
"fam": "hx",
"desc": "Plate (plate and frame) exchanger: corrugated plates; compact and efficient, limited in pressure and temperature by the gaskets.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_reboiler",
"key": "dio_heat_exchangers_reboiler",
"name": "Reboiler",
"fam": "hx",
"desc": "Reboiler: supplies heat at the bottom of a column (kettle, thermosiphon or forced circulation).",
"src": "heat_exchangers"
},
{
"id": "core-shelltube",
"key": "shelltube",
"name": "Shell and tube exchanger (OpenPID symbol)",
"fam": "hx",
"desc": "Shell and tube exchanger: one fluid flows inside a tube bundle and the other through the shell around it. The common workhorse of process heat transfer.",
"src": "course",
"core": "heat-exchanger"
},
{
"id": "heat_exchangers_shell_and_tube_heat_exchanger_1",
"key": "dio_heat_exchangers_shell_and_tube_heat_exchanger_1",
"name": "Shell and tube heat exchanger, variant 1",
"fam": "hx",
"desc": "Shell and tube exchanger: one fluid in the tubes, one in the shell. The common workhorse of process heat transfer.",
"src": "heat_exchangers",
"core": "heat-exchanger"
},
{
"id": "heat_exchangers_shell_and_tube_heat_exchanger_2",
"key": "dio_heat_exchangers_shell_and_tube_heat_exchanger_2",
"name": "Shell and tube heat exchanger, variant 2",
"fam": "hx",
"desc": "Shell and tube exchanger: one fluid in the tubes, one in the shell. The common workhorse of process heat transfer.",
"src": "heat_exchangers",
"core": "heat-exchanger"
},
{
"id": "heat_exchangers_shell_and_tube_heat_exchanger_3",
"key": "dio_heat_exchangers_shell_and_tube_heat_exchanger_3",
"name": "Shell and tube heat exchanger, variant 3",
"fam": "hx",
"desc": "Shell and tube exchanger: one fluid in the tubes, one in the shell. The common workhorse of process heat transfer.",
"src": "heat_exchangers",
"core": "heat-exchanger"
},
{
"id": "heat_exchangers_single_pass_heat_exchanger",
"key": "dio_heat_exchangers_single_pass_heat_exchanger",
"name": "Single pass heat exchanger",
"fam": "hx",
"desc": "Exchanger in which each fluid passes through once (one tube pass, one shell pass), giving close to true countercurrent or co-current flow.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_spiral_heat_exchanger",
"key": "dio_heat_exchangers_spiral_heat_exchanger",
"name": "Spiral heat exchanger",
"fam": "hx",
"desc": "Spiral exchanger: two spiral channels; handles fouling fluids and slurries.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_thin_film_evaporator",
"key": "dio_heat_exchangers_thin_film_evaporator",
"name": "Thin-film evaporator",
"fam": "hx",
"desc": "Thin-film evaporator: wipers spread liquid on a heated wall for short-residence evaporation of heat-sensitive products.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_u_shaped_tubes_heat_exchanger",
"key": "dio_heat_exchangers_u_shaped_tubes_heat_exchanger",
"name": "U shaped tubes heat exchanger",
"fam": "hx",
"desc": "U-tube exchanger: tubes bent in a U, one tubesheet; absorbs expansion; tube interiors are harder to clean.",
"src": "heat_exchangers"
},
{
"id": "heat_exchangers_u_tube_heat_exchanger",
"key": "dio_heat_exchangers_u_tube_heat_exchanger",
"name": "U-tube heat exchanger",
"fam": "hx",
"desc": "U-tube exchanger: tubes bent in a U, one tubesheet; absorbs expansion; tube interiors are harder to clean.",
"src": "heat_exchangers",
"core": "heat-exchanger"
},
{
"id": "misc_air_cooler",
"key": "dio_misc_air_cooler",
"name": "Air cooler",
"fam": "cooling",
"desc": "Air-cooled heat exchanger: fans blow or draw air across finned tubes to cool process fluid where cooling water is scarce.",
"src": "misc",
"core": "air-cooler"
},
{
"id": "core-aircooler",
"key": "aircooler",
"name": "Air cooler (OpenPID symbol)",
"fam": "cooling",
"desc": "Air-cooled heat exchanger (fin-fan): fans move air over finned tubes carrying the process fluid; louvres or variable-speed fans control the outlet temperature.",
"src": "course",
"core": "air-cooler"
},
{
"id": "misc_chiller",
"key": "dio_misc_chiller",
"name": "Chiller",
"fam": "cooling",
"desc": "Chiller: refrigeration package that produces chilled water or coolant.",
"src": "misc"
},
{
"id": "misc_cooler",
"key": "dio_misc_cooler",
"name": "Cooler",
"fam": "cooling",
"desc": "Removes heat from a process stream, usually with cooling water or air. Drawn generically when the type of cooler is not shown.",
"src": "misc"
},
{
"id": "misc_cooling_tower",
"key": "dio_misc_cooling_tower",
"name": "Cooling tower",
"fam": "cooling",
"desc": "Cooling tower: cools circulating cooling water by evaporating part of it into air. Make-up water and blowdown control the water chemistry.",
"src": "misc",
"core": "column"
},
{
"id": "misc_cooling_tower_dry_forced_draught",
"key": "dio_misc_cooling_tower_dry_forced_draught",
"name": "Cooling tower (dry, forced draught)",
"fam": "cooling",
"desc": "Dry cooling tower with forced draught: closed-circuit air cooling, fans push air.",
"src": "misc",
"core": "column"
},
{
"id": "misc_cooling_tower_dry_induced_draught",
"key": "dio_misc_cooling_tower_dry_induced_draught",
"name": "Cooling tower (dry, induced draught)",
"fam": "cooling",
"desc": "Dry cooling tower with induced draught: fans pull air through the coil.",
"src": "misc",
"core": "column"
},
{
"id": "misc_cooling_tower_dry_natural_draught",
"key": "dio_misc_cooling_tower_dry_natural_draught",
"name": "Cooling tower (dry, natural draught)",
"fam": "cooling",
"desc": "Dry natural-draught cooling tower: a tall shell creates the air flow by buoyancy and water is cooled inside closed finned coils, with no evaporation.",
"src": "misc",
"core": "column"
},
{
"id": "misc_cooling_tower_wet_forced_draught",
"key": "dio_misc_cooling_tower_wet_forced_draught",
"name": "Cooling tower (wet, forced draught)",
"fam": "cooling",
"desc": "Wet cooling tower with forced draught: fans at the base push air up through the falling water, cooling it by evaporation.",
"src": "misc",
"core": "column"
},
{
"id": "misc_cooling_tower_wet_induced_draught",
"key": "dio_misc_cooling_tower_wet_induced_draught",
"name": "Cooling tower (wet, induced draught)",
"fam": "cooling",
"desc": "Wet cooling tower with induced draught (the common mechanical-draught type).",
"src": "misc",
"core": "column"
},
{
"id": "misc_cooling_tower_wet_natural_draught",
"key": "dio_misc_cooling_tower_wet_natural_draught",
"name": "Cooling tower (wet, natural draught)",
"fam": "cooling",
"desc": "Wet natural-draught (hyperbolic) cooling tower: the tall shell draws air up by buoyancy; used for very large cooling duties such as power stations.",
"src": "misc",
"core": "column"
},
{
"id": "misc_cooling_tower_wet_dry_natural_draught",
"key": "dio_misc_cooling_tower_wet_dry_natural_draught",
"name": "Cooling tower (wet-dry, natural draught)",
"fam": "cooling",
"desc": "Hybrid wet-dry natural-draught cooling tower (plume abatement).",
"src": "misc",
"core": "column"
},
{
"id": "misc_forced_flow_air_cooler",
"key": "dio_misc_forced_flow_air_cooler",
"name": "Forced flow air cooler",
"fam": "cooling",
"desc": "Forced-draught air cooler: fans below the tube bundle push air up through it.",
"src": "misc",
"core": "air-cooler"
},
{
"id": "vessels_forced_draft_cooling_tower",
"key": "dio_vessels_forced_draft_cooling_tower",
"name": "Forced-draft cooling tower",
"fam": "cooling",
"desc": "Cooling tower: cools circulating water by evaporation into air.",
"src": "vessels",
"core": "column"
},
{
"id": "heat_exchangers_heat_exchanger_finned_tubes_fan",
"key": "dio_heat_exchangers_heat_exchanger_finned_tubes_fan",
"name": "Heat exchanger (finned tubes, fan)",
"fam": "cooling",
"desc": "Finned-tube air-cooled exchanger with fan: air cools process fluid in finned tubes.",
"src": "heat_exchangers",
"core": "air-cooler"
},
{
"id": "misc_induced_flow_air_cooler",
"key": "dio_misc_induced_flow_air_cooler",
"name": "Induced flow air cooler",
"fam": "cooling",
"desc": "Induced-draught air cooler: fans above the tube bundle pull air through it, giving more even air flow and less hot-air recirculation.",
"src": "misc",
"core": "air-cooler"
},
{
"id": "vessels_induced_draft_cooling_tower",
"key": "dio_vessels_induced_draft_cooling_tower",
"name": "Induced-draft cooling tower",
"fam": "cooling",
"desc": "Cooling tower: cools circulating water by evaporation into air.",
"src": "vessels",
"core": "column"
},
{
"id": "misc_spray_cooler",
"key": "dio_misc_spray_cooler",
"name": "Spray cooler",
"fam": "cooling",
"desc": "Cools a gas by spraying water or another liquid directly into it, so heat is removed by evaporation and direct contact.",
"src": "misc"
},
{
"id": "misc_boiler_dome",
"key": "dio_misc_boiler_dome",
"name": "Boiler (dome)",
"fam": "fired",
"desc": "Boiler (with steam dome): generates steam from water.",
"src": "misc"
},
{
"id": "misc_boiler_dome_hot_liquid",
"key": "dio_misc_boiler_dome_hot_liquid",
"name": "Boiler (dome, hot liquid)",
"fam": "fired",
"desc": "Boiler (with steam dome): generates steam from water.",
"src": "misc"
},
{
"id": "misc_combustion_chamber",
"key": "dio_misc_combustion_chamber",
"name": "Combustion chamber",
"fam": "fired",
"desc": "An enclosed space in which fuel is burned to release heat, for example in a gas turbine, incinerator or thermal oxidiser.",
"src": "misc"
},
{
"id": "core-furnace",
"key": "furnace",
"name": "Fired heater (OpenPID symbol)",
"fam": "fired",
"desc": "A fired heater: burns fuel in a firebox to heat process fluid flowing through tubes. Pass flow, fuel, draft and burner management instruments surround it.",
"src": "course",
"core": "fired-heater"
},
{
"id": "misc_firing_system_burner",
"key": "dio_misc_firing_system_burner",
"name": "Firing system, burner",
"fam": "fired",
"desc": "Burner or firing system: mixes fuel and air and burns them in a furnace or boiler. Fuel shut-off valves and flame detection belong to its burner management system.",
"src": "misc"
},
{
"id": "vessels_furnace",
"key": "dio_vessels_furnace",
"name": "Furnace",
"fam": "fired",
"desc": "Furnace or fired heater: burners heat process fluid in tubes (radiant and convection sections).",
"src": "vessels",
"core": "fired-heater"
},
{
"id": "vessels_furnace2",
"key": "dio_vessels_furnace2",
"name": "Furnace, variant 2",
"fam": "fired",
"desc": "Furnace or fired heater: burners heat process fluid in tubes (radiant and convection sections).",
"src": "vessels",
"core": "fired-heater"
},
{
"id": "heat_exchangers_heater",
"key": "dio_heat_exchangers_heater",
"name": "Heater",
"fam": "fired",
"desc": "Heater: raises the temperature of a process stream, by firing fuel, steam, hot oil or electricity, depending on the type given in the data sheet.",
"src": "heat_exchangers"
},
{
"id": "agitators_agitator_anchor",
"key": "dio_agitators_agitator_anchor",
"name": "Agitator (anchor)",
"fam": "agit",
"desc": "Anchor agitator: close-clearance blade that sweeps the vessel wall; for viscous liquids and heat transfer at the wall.",
"src": "agitators"
},
{
"id": "agitators_agitator_cross_beam",
"key": "dio_agitators_agitator_cross_beam",
"name": "Agitator (cross-beam)",
"fam": "agit",
"desc": "Paddle or gate agitator: slow-speed agitator with flat blades for gentle mixing.",
"src": "agitators"
},
{
"id": "agitators_agitator_disc",
"key": "dio_agitators_agitator_disc",
"name": "Agitator (disc)",
"fam": "agit",
"desc": "Disc agitator or disperser: high-shear dispersion of solids and liquids.",
"src": "agitators"
},
{
"id": "agitators_agitator_flate_blade_paddle",
"key": "dio_agitators_agitator_flate_blade_paddle",
"name": "Agitator (flat-blade paddle)",
"fam": "agit",
"desc": "Paddle or gate agitator: slow-speed agitator with flat blades for gentle mixing.",
"src": "agitators"
},
{
"id": "agitators_agitator_gat_paddle",
"key": "dio_agitators_agitator_gat_paddle",
"name": "Agitator (gate paddle)",
"fam": "agit",
"desc": "Paddle or gate agitator: slow-speed agitator with flat blades for gentle mixing.",
"src": "agitators"
},
{
"id": "agitators_agitator_helical",
"key": "dio_agitators_agitator_helical",
"name": "Agitator (helical)",
"fam": "agit",
"desc": "Helical ribbon agitator: for very viscous liquids and pastes.",
"src": "agitators"
},
{
"id": "agitators_agitator_impeller",
"key": "dio_agitators_agitator_impeller",
"name": "Agitator (impeller)",
"fam": "agit",
"desc": "Impeller agitator drawn generically; the impeller type (turbine, propeller, anchor) is set by the mixing duty and given on the data sheet.",
"src": "agitators"
},
{
"id": "agitators_agitator_propeller",
"key": "dio_agitators_agitator_propeller",
"name": "Agitator (propeller)",
"fam": "agit",
"desc": "Propeller agitator: axial flow at high speed for low-viscosity blending.",
"src": "agitators"
},
{
"id": "agitators_agitator_turbine",
"key": "dio_agitators_agitator_turbine",
"name": "Agitator (turbine)",
"fam": "agit",
"desc": "Turbine agitator (e.g. Rushton disc turbine): radial flow, gas dispersion and high shear.",
"src": "agitators"
},
{
"id": "agitators_agitator_stirrer",
"key": "dio_agitators_agitator_stirrer",
"name": "Agitator, stirrer",
"fam": "agit",
"desc": "Agitator or stirrer (generic): mechanical mixer inside a vessel.",
"src": "agitators"
},
{
"id": "vessels_mixer",
"key": "dio_vessels_mixer",
"name": "Mixer, variant 1",
"fam": "agit",
"desc": "Vessel with an agitator (mixing vessel): blends, suspends solids or keeps a reaction mixture uniform.",
"src": "vessels"
},
{
"id": "vessels_prop_agitator",
"key": "dio_vessels_prop_agitator",
"name": "Prop agitator",
"fam": "agit",
"desc": "Propeller agitator shown in its vessel: axial-flow blending of low-viscosity liquids.",
"src": "vessels"
},
{
"id": "vessels_turbine_agitator",
"key": "dio_vessels_turbine_agitator",
"name": "Turbine agitator",
"fam": "agit",
"desc": "Turbine agitator shown in its vessel: radial flow and gas dispersion.",
"src": "vessels"
},
{
"id": "centrifuges_centrifuge_high_speed",
"key": "dio_centrifuges_centrifuge_high_speed",
"name": "Centrifuge (high speed)",
"fam": "centr",
"desc": "High-speed centrifuge: separates fine solids or emulsions.",
"src": "centrifuges"
},
{
"id": "centrifuges_centrifuge_perforated_shell",
"key": "dio_centrifuges_centrifuge_perforated_shell",
"name": "Centrifuge (perforated shell)",
"fam": "centr",
"desc": "Basket (perforated-shell) centrifuge: filtering centrifuge; liquid passes through the screen, solids remain.",
"src": "centrifuges"
},
{
"id": "centrifuges_centrifuge_pusher",
"key": "dio_centrifuges_centrifuge_pusher",
"name": "Centrifuge (pusher)",
"fam": "centr",
"desc": "Pusher centrifuge: continuous filtering centrifuge for crystalline solids.",
"src": "centrifuges"
},
{
"id": "centrifuges_centrifuge_screw_perforated_shell",
"key": "dio_centrifuges_centrifuge_screw_perforated_shell",
"name": "Centrifuge (screw, perforated shell)",
"fam": "centr",
"desc": "Screen-scroll centrifuge: perforated bowl with a conveyor screw, for dewatering coarse solids.",
"src": "centrifuges"
},
{
"id": "centrifuges_centrifuge_separator_disc",
"key": "dio_centrifuges_centrifuge_separator_disc",
"name": "Centrifuge (separator disc)",
"fam": "centr",
"desc": "Disc-stack separator: high-speed centrifuge for clarifying liquids or separating two liquid phases.",
"src": "centrifuges"
},
{
"id": "centrifuges_centrifuge_skimmer",
"key": "dio_centrifuges_centrifuge_skimmer",
"name": "Centrifuge (skimmer)",
"fam": "centr",
"desc": "Peeler or skimmer centrifuge: batch centrifuge that removes the cake with a knife or skimmer pipe.",
"src": "centrifuges"
},
{
"id": "centrifuges_centrifuge_solid_shell",
"key": "dio_centrifuges_centrifuge_solid_shell",
"name": "Centrifuge (solid shell)",
"fam": "centr",
"desc": "Solid-bowl centrifuge: sedimenting centrifuge with an imperforate bowl.",
"src": "centrifuges"
},
{
"id": "centrifuges_centrifuge_decanter_screw_solid_shell",
"key": "dio_centrifuges_centrifuge_decanter_screw_solid_shell",
"name": "Centrifuge, decanter (screw, solid shell)",
"fam": "centr",
"desc": "Decanter centrifuge: a solid-bowl centrifuge with a scroll that continuously discharges settled solids; separates slurries.",
"src": "centrifuges"
},
{
"id": "misc_aerator_with_sparger",
"key": "dio_misc_aerator_with_sparger",
"name": "Aerator with sparger",
"fam": "sep",
"desc": "Aerator with sparger: air is bubbled into liquid (wastewater treatment, fermentation).",
"src": "misc"
},
{
"id": "misc_air_separator",
"key": "dio_misc_air_separator",
"name": "Air separator",
"fam": "sep",
"desc": "Air separator (classifier): uses an air stream to separate fine particles from coarse ones in a powder.",
"src": "misc"
},
{
"id": "misc_belt_skimmer",
"key": "dio_misc_belt_skimmer",
"name": "Belt skimmer",
"fam": "sep",
"desc": "Belt oil skimmer: a moving belt picks up floating oil from a tank or pond surface and scrapes it off for recovery.",
"src": "misc"
},
{
"id": "misc_cyclone",
"key": "dio_misc_cyclone",
"name": "Cyclone",
"fam": "sep",
"desc": "Separates solids or droplets from a gas by centrifugal force: the gas spins inside a cone, particles are thrown to the wall and fall out of the bottom.",
"src": "misc"
},
{
"id": "separators_gravity_separator_settling_chamber",
"key": "dio_separators_gravity_separator_settling_chamber",
"name": "Gravity separator, settling chamber",
"fam": "sep",
"desc": "Gravity separator or settling chamber: solids or droplets settle out of a slowly moving stream.",
"src": "separators"
},
{
"id": "separators_impact_separator",
"key": "dio_separators_impact_separator",
"name": "Impact separator",
"fam": "sep",
"desc": "Impact separator: baffles knock droplets or particles out of a gas stream.",
"src": "separators"
},
{
"id": "separators_separator_cyclone",
"key": "dio_separators_separator_cyclone",
"name": "Separator (cyclone)",
"fam": "sep",
"desc": "Cyclone: centrifugal separation of particles or droplets from gas.",
"src": "separators"
},
{
"id": "separators_separator_electromagnetic",
"key": "dio_separators_separator_electromagnetic",
"name": "Separator (electromagnetic)",
"fam": "sep",
"desc": "Magnetic separator: removes ferrous material from a solids stream.",
"src": "separators"
},
{
"id": "separators_separator_electrostatic_precipitator",
"key": "dio_separators_separator_electrostatic_precipitator",
"name": "Separator (electrostatic precipitator)",
"fam": "sep",
"desc": "Electrostatic precipitator: removes dust from flue gas with high-voltage electrodes.",
"src": "separators"
},
{
"id": "separators_separator_electrostatic_precipitator_wet",
"key": "dio_separators_separator_electrostatic_precipitator_wet",
"name": "Separator (electrostatic precipitator, wet)",
"fam": "sep",
"desc": "Wet electrostatic precipitator: charged droplets and particles are collected on wetted plates.",
"src": "separators"
},
{
"id": "separators_separator_permanent_magnet",
"key": "dio_separators_separator_permanent_magnet",
"name": "Separator (permanent magnet)",
"fam": "sep",
"desc": "Magnetic separator: removes ferrous material from a solids stream.",
"src": "separators"
},
{
"id": "separators_separator_venturi_scrubber",
"key": "dio_separators_separator_venturi_scrubber",
"name": "Separator (venturi scrubber)",
"fam": "sep",
"desc": "Venturi scrubber: high-velocity throat atomises scrubbing liquid to capture fine particles.",
"src": "separators"
},
{
"id": "separators_separator_wet_scrubber",
"key": "dio_separators_separator_wet_scrubber",
"name": "Separator (wet scrubber)",
"fam": "sep",
"desc": "Wet or spray scrubber: liquid contacts the gas to absorb or capture contaminants.",
"src": "separators"
},
{
"id": "separators_separator_sifter",
"key": "dio_separators_separator_sifter",
"name": "Separator, sifter",
"fam": "sep",
"desc": "Sifter: separates dry solids by particle size through vibrating or rotating screens.",
"src": "separators"
},
{
"id": "separators_solidifier_closed",
"key": "dio_separators_solidifier_closed",
"name": "Solidifier (closed)",
"fam": "sep",
"desc": "Solidifier (crystalliser or prilling unit): converts a melt or solution into solid form.",
"src": "separators"
},
{
"id": "separators_solidifier_open",
"key": "dio_separators_solidifier_open",
"name": "Solidifier (open)",
"fam": "sep",
"desc": "Solidifier (crystalliser or prilling unit): converts a melt or solution into solid form.",
"src": "separators"
},
{
"id": "separators_spray_scrubber",
"key": "dio_separators_spray_scrubber",
"name": "Spray scrubber",
"fam": "sep",
"desc": "Wet or spray scrubber: liquid contacts the gas to absorb or capture contaminants.",
"src": "separators"
},
{
"id": "misc_air_filter",
"key": "dio_misc_air_filter",
"name": "Air filter",
"fam": "filter",
"desc": "Air filter on an intake or ventilation system, protecting equipment such as compressors and turbines from dust.",
"src": "misc"
},
{
"id": "core-basket",
"key": "basket",
"name": "Basket strainer (OpenPID symbol)",
"fam": "filter",
"desc": "A strainer with a removable basket that catches debris in a liquid line, typically ahead of pumps and meters. Differential pressure across it shows when it needs cleaning.",
"src": "course",
"core": "strainer"
},
{
"id": "filters_filter",
"key": "dio_filters_filter",
"name": "Filter, variant 1",
"fam": "filter",
"desc": "Removes solid particles or droplets from a fluid by passing it through a filter medium. This generic symbol does not show the filter type.",
"src": "filters",
"core": "filter"
},
{
"id": "misc_filter",
"key": "dio_misc_filter",
"name": "Filter, variant 2",
"fam": "filter",
"desc": "Removes solid particles from a fluid by passing it through a filter medium. An alternative generic filter symbol; the project legend sets which style is used.",
"src": "misc",
"core": "filter"
},
{
"id": "misc_filter_2",
"key": "dio_misc_filter_2",
"name": "Filter, variant 3",
"fam": "filter",
"desc": "Removes solids or droplets from a fluid through a filter medium. A third generic filter drawing style; the legend and data sheet give the actual type.",
"src": "misc"
},
{
"id": "core-filter",
"key": "filter",
"name": "Filter vessel (OpenPID symbol)",
"fam": "filter",
"desc": "A pressure vessel holding filter elements or cartridges that remove solids from a liquid or gas. Differential pressure across it shows when the elements need changing.",
"src": "course",
"core": "filter"
},
{
"id": "filters_gas_filter",
"key": "dio_filters_gas_filter",
"name": "Gas filter",
"fam": "filter",
"desc": "Gas filter drawn generically: removes dust or droplets from a gas stream; differential pressure shows when it needs cleaning.",
"src": "filters"
},
{
"id": "filters_gas_filter_bag_candle_cartridge",
"key": "dio_filters_gas_filter_bag_candle_cartridge",
"name": "Gas filter (bag, candle, cartridge)",
"fam": "filter",
"desc": "Bag, candle or cartridge gas filter (baghouse): dust collection from gas.",
"src": "filters"
},
{
"id": "filters_gas_filter_belt_roll",
"key": "dio_filters_gas_filter_belt_roll",
"name": "Gas filter (belt, roll)",
"fam": "filter",
"desc": "Belt or roll gas filter: moving filter media for air handling.",
"src": "filters"
},
{
"id": "filters_gas_filter_fixed_bed",
"key": "dio_filters_gas_filter_fixed_bed",
"name": "Gas filter (fixed bed)",
"fam": "filter",
"desc": "Fixed-bed gas filter or adsorber (e.g. activated carbon).",
"src": "filters"
},
{
"id": "filters_gas_filter_hepa",
"key": "dio_filters_gas_filter_hepa",
"name": "Gas filter (HEPA)",
"fam": "filter",
"desc": "HEPA gas filter: high-efficiency particulate filtration for clean air and containment.",
"src": "filters"
},
{
"id": "filters_liquid_filter",
"key": "dio_filters_liquid_filter",
"name": "Liquid filter",
"fam": "filter",
"desc": "Liquid filter drawn generically: removes suspended solids from a liquid; differential pressure shows when elements need changing.",
"src": "filters",
"core": "filter"
},
{
"id": "filters_liquid_filter_bag_candle_cartridge",
"key": "dio_filters_liquid_filter_bag_candle_cartridge",
"name": "Liquid filter (bag, candle, cartridge)",
"fam": "filter",
"desc": "Bag, candle or cartridge liquid filter: removes fine solids from liquids; elements are replaceable.",
"src": "filters",
"core": "filter"
},
{
"id": "filters_liquid_filter_belt_roll",
"key": "dio_filters_liquid_filter_belt_roll",
"name": "Liquid filter (belt, roll)",
"fam": "filter",
"desc": "Belt filter: continuous filtration of slurries on a moving cloth.",
"src": "filters",
"core": "filter"
},
{
"id": "filters_liquid_filter_biological",
"key": "dio_filters_liquid_filter_biological",
"name": "Liquid filter (biological)",
"fam": "filter",
"desc": "Biological filter (biofilter or trickling filter): microorganisms on a medium treat water or air.",
"src": "filters",
"core": "filter"
},
{
"id": "filters_liquid_filter_fixed_bed",
"key": "dio_filters_liquid_filter_fixed_bed",
"name": "Liquid filter (fixed bed)",
"fam": "filter",
"desc": "Fixed-bed liquid filter (sand, media or carbon filter).",
"src": "filters",
"core": "filter"
},
{
"id": "filters_liquid_filter_ion_exchanger",
"key": "dio_filters_liquid_filter_ion_exchanger",
"name": "Liquid filter (ion exchanger)",
"fam": "filter",
"desc": "Ion exchanger: resin bed exchanges ions to soften or demineralise water.",
"src": "filters",
"core": "filter"
},
{
"id": "filters_liquid_filter_rotary_drum_or_disc",
"key": "dio_filters_liquid_filter_rotary_drum_or_disc",
"name": "Liquid filter (rotary, drum or disc)",
"fam": "filter",
"desc": "Rotary drum or disc filter: continuous vacuum filtration.",
"src": "filters",
"core": "filter"
},
{
"id": "filters_liquid_filter_rotary_drum_or_disc_scraper",
"key": "dio_filters_liquid_filter_rotary_drum_or_disc_scraper",
"name": "Liquid filter (rotary, drum or disc, scraper)",
"fam": "filter",
"desc": "Rotary drum or disc filter with scraper: continuous vacuum filtration with cake discharge.",
"src": "filters",
"core": "filter"
},
{
"id": "filters_press_filter",
"key": "dio_filters_press_filter",
"name": "Press filter",
"fam": "filter",
"desc": "Filter press: plates and frames hold filter cloths; batch dewatering of slurries.",
"src": "filters"
},
{
"id": "filters_suction_filter",
"key": "dio_filters_suction_filter",
"name": "Suction filter",
"fam": "filter",
"desc": "Suction (Nutsche) filter: vacuum filtration through a flat medium.",
"src": "filters"
},
{
"id": "misc_rotary_screen",
"key": "dio_misc_rotary_screen",
"name": "Rotary screen",
"fam": "screen",
"desc": "Rotary screen (trommel): a rotating perforated drum separates solids by size as material tumbles through it.",
"src": "misc"
},
{
"id": "misc_screening_device_sieve_strainer",
"key": "dio_misc_screening_device_sieve_strainer",
"name": "Screening device, sieve, strainer",
"fam": "screen",
"desc": "Screening device, sieve or strainer for solids: separates oversize material from a solids or slurry stream.",
"src": "misc"
},
{
"id": "misc_screening_device_sieve_strainer_basket_reel",
"key": "dio_misc_screening_device_sieve_strainer_basket_reel",
"name": "Screening device, sieve, strainer (basket reel)",
"fam": "screen",
"desc": "Screening device, sieve or strainer for solids, basket-reel type.",
"src": "misc"
},
{
"id": "misc_screening_device_sieve_strainer_coarse_and_fine_screens",
"key": "dio_misc_screening_device_sieve_strainer_coarse_and_fine_screens",
"name": "Screening device, sieve, strainer (coarse and fine screens)",
"fam": "screen",
"desc": "Screening device, sieve or strainer for solids, coarse and fine screens.",
"src": "misc"
},
{
"id": "misc_screening_device_sieve_strainer_coarse_rake",
"key": "dio_misc_screening_device_sieve_strainer_coarse_rake",
"name": "Screening device, sieve, strainer (coarse rake)",
"fam": "screen",
"desc": "Screening device, sieve or strainer for solids, coarse bar rake.",
"src": "misc"
},
{
"id": "misc_screening_device_sieve_strainer_fine_rake",
"key": "dio_misc_screening_device_sieve_strainer_fine_rake",
"name": "Screening device, sieve, strainer (fine rake)",
"fam": "screen",
"desc": "Screening device, sieve or strainer for solids, fine bar rake.",
"src": "misc"
},
{
"id": "misc_screening_device_sieve_strainer_rotating_drum",
"key": "dio_misc_screening_device_sieve_strainer_rotating_drum",
"name": "Screening device, sieve, strainer (rotating drum)",
"fam": "screen",
"desc": "Screening device, sieve or strainer for solids, rotating drum type.",
"src": "misc"
},
{
"id": "misc_screening_device_sieve_strainer_vibrating",
"key": "dio_misc_screening_device_sieve_strainer_vibrating",
"name": "Screening device, sieve, strainer (vibrating)",
"fam": "screen",
"desc": "Screening device, sieve or strainer for solids, vibrating type.",
"src": "misc"
},
{
"id": "crushers_grinding_crusher",
"key": "dio_crushers_grinding_crusher",
"name": "Crusher",
"fam": "crush",
"desc": "Crusher or grinding machine (generic): size reduction of solids.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_crusher_cone",
"key": "dio_crushers_grinding_crusher_cone",
"name": "Crusher (cone)",
"fam": "crush",
"desc": "Cone crusher: gyrating cone crushes against a concave; secondary crushing.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_crusher_hammer",
"key": "dio_crushers_grinding_crusher_hammer",
"name": "Crusher (hammer)",
"fam": "crush",
"desc": "Hammer crusher or mill: swinging hammers shatter friable material.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_crusher_impact",
"key": "dio_crushers_grinding_crusher_impact",
"name": "Crusher (impact)",
"fam": "crush",
"desc": "Impact crusher or mill: material is thrown against breaker plates.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_crusher_jaw",
"key": "dio_crushers_grinding_crusher_jaw",
"name": "Crusher (jaw)",
"fam": "crush",
"desc": "Jaw crusher: compresses material between a fixed and a moving jaw; primary crushing.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_crusher_roller",
"key": "dio_crushers_grinding_crusher_roller",
"name": "Crusher (roller)",
"fam": "crush",
"desc": "Roller crusher or mill: material is nipped between rolls.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_crushing_grinding_machine",
"key": "dio_crushers_grinding_crushing_grinding_machine",
"name": "Crushing, grinding machine",
"fam": "crush",
"desc": "Crusher or grinding machine (generic): size reduction of solids.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_mill_roller",
"key": "dio_crushers_grinding_mill_roller",
"name": "Mill (roller)",
"fam": "crush",
"desc": "Roller crusher or mill: material is nipped between rolls.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_mill_vibration",
"key": "dio_crushers_grinding_mill_vibration",
"name": "Mill (vibration)",
"fam": "crush",
"desc": "Vibration mill: grinding media vibrate to produce fine powders.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_mill_pulverizer",
"key": "dio_crushers_grinding_mill_pulverizer",
"name": "Mill, pulverizer",
"fam": "crush",
"desc": "Mill or pulveriser: grinds solids to a fine powder, for example coal for burners or minerals for processing.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_mill_pulverizer_hammer",
"key": "dio_crushers_grinding_mill_pulverizer_hammer",
"name": "Mill, pulverizer (hammer)",
"fam": "crush",
"desc": "Hammer crusher or mill: swinging hammers shatter friable material.",
"src": "crushers_grinding"
},
{
"id": "crushers_grinding_mill_pulverizer_impact",
"key": "dio_crushers_grinding_mill_pulverizer_impact",
"name": "Mill, pulverizer (impact)",
"fam": "crush",
"desc": "Impact crusher or mill: material is thrown against breaker plates.",
"src": "crushers_grinding"
},
{
"id": "driers_drier",
"key": "dio_driers_drier",
"name": "Drier",
"fam": "dry",
"desc": "Drier drawn generically: removes moisture or solvent from solids, usually with hot gas or a heated surface.",
"src": "driers"
},
{
"id": "driers_drier_fluidized_bed",
"key": "dio_driers_drier_fluidized_bed",
"name": "Drier (fluidized bed)",
"fam": "dry",
"desc": "Fluidised bed drier: hot gas suspends and dries granular solids.",
"src": "driers"
},
{
"id": "driers_drier_roller_conveyor_belt",
"key": "dio_driers_drier_roller_conveyor_belt",
"name": "Drier (roller conveyor belt)",
"fam": "dry",
"desc": "Belt (conveyor) drier: solids travel on a belt through hot air.",
"src": "driers"
},
{
"id": "misc_dryer",
"key": "dio_misc_dryer",
"name": "Dryer",
"fam": "dry",
"desc": "Removes moisture or solvent from solids, liquids or gases, by heating, by contact with dry gas, or by adsorption.",
"src": "misc"
},
{
"id": "driers_drying_oven_drying_chamber_shelf_dryer",
"key": "dio_driers_drying_oven_drying_chamber_shelf_dryer",
"name": "Drying oven, drying chamber, shelf dryer",
"fam": "dry",
"desc": "Tray or shelf drier, drying oven: batch drying on trays.",
"src": "driers"
},
{
"id": "driers_rotary_drum_drier_tumbling_drier",
"key": "dio_driers_rotary_drum_drier_tumbling_drier",
"name": "Rotary drum drier, tumbling drier",
"fam": "dry",
"desc": "Rotary drum drier: a rotating inclined drum tumbles solids through hot gas.",
"src": "driers"
},
{
"id": "driers_spray_drier",
"key": "dio_driers_spray_drier",
"name": "Spray drier, variant 1",
"fam": "dry",
"desc": "Spray drier: atomises a liquid feed into hot gas to produce powder.",
"src": "driers"
},
{
"id": "vessels_spray_drier",
"key": "dio_vessels_spray_drier",
"name": "Spray drier, variant 2",
"fam": "dry",
"desc": "Dries a liquid feed by atomising it into hot gas, producing a powder collected at the bottom or in a downstream cyclone.",
"src": "vessels"
},
{
"id": "driers_turbo_drier_disc_drier_moving_shelf_drier",
"key": "dio_driers_turbo_drier_disc_drier_moving_shelf_drier",
"name": "Turbo drier, disc drier, moving shelf drier",
"fam": "dry",
"desc": "Turbo, disc or moving-shelf drier: solids pass over rotating heated shelves or discs.",
"src": "driers"
},
{
"id": "feeders_feeder_rotary_table",
"key": "dio_feeders_feeder_rotary_table",
"name": "Feeder (rotary table)",
"fam": "feed",
"desc": "Rotary table feeder: a rotating table and scraper deliver solids at a set rate.",
"src": "feeders"
},
{
"id": "feeders_proportional_feeder",
"key": "dio_feeders_proportional_feeder",
"name": "Proportional feeder",
"fam": "feed",
"desc": "Proportional feeder drawn generically: delivers bulk solids or liquid additive at a rate proportional to a control signal or another flow.",
"src": "feeders"
},
{
"id": "feeders_proportional_feeder_metering",
"key": "dio_feeders_proportional_feeder_metering",
"name": "Proportional feeder (metering)",
"fam": "feed",
"desc": "Metering (proportional) feeder: delivers a controlled volumetric or gravimetric rate.",
"src": "feeders"
},
{
"id": "feeders_proportional_feeder_rotary_valve",
"key": "dio_feeders_proportional_feeder_rotary_valve",
"name": "Proportional feeder (rotary valve)",
"fam": "feed",
"desc": "Rotary valve (rotary airlock) feeder: a bladed rotor meters solids while sealing between different pressures.",
"src": "feeders"
},
{
"id": "feeders_spray_nozzle",
"key": "dio_feeders_spray_nozzle",
"name": "Spray nozzle",
"fam": "feed",
"desc": "Spray nozzle: breaks a liquid into droplets or distributes it evenly, for example in scrubbers, quench systems and coating.",
"src": "feeders"
},
{
"id": "misc_spraying_device",
"key": "dio_misc_spraying_device",
"name": "Spraying device",
"fam": "feed",
"desc": "A nozzle or spray assembly that breaks a liquid into droplets, for cooling, washing, humidifying or coating.",
"src": "misc"
},
{
"id": "misc_bucket_elevator",
"key": "dio_misc_bucket_elevator",
"name": "Bucket elevator",
"fam": "convey",
"desc": "Bucket elevator: buckets on a chain or belt lift bulk solids vertically between process levels.",
"src": "misc"
},
{
"id": "misc_conveyor",
"key": "dio_misc_conveyor",
"name": "Conveyor",
"fam": "convey",
"desc": "Moves bulk solids or packages along a fixed path between process steps. Drawn generically when the conveyor type is not shown.",
"src": "misc"
},
{
"id": "misc_conveyor_belt",
"key": "dio_misc_conveyor_belt",
"name": "Conveyor (belt)",
"fam": "convey",
"desc": "Carries bulk solids on a moving belt running over rollers; common for ores, grain, coal and aggregates.",
"src": "misc"
},
{
"id": "misc_conveyor_belt_closed",
"key": "dio_misc_conveyor_belt_closed",
"name": "Conveyor (belt, closed)",
"fam": "convey",
"desc": "Enclosed belt conveyor: a covered belt keeps dust in and weather out while moving bulk solids.",
"src": "misc"
},
{
"id": "misc_conveyor_belt_closed_reversible",
"key": "dio_misc_conveyor_belt_closed_reversible",
"name": "Conveyor (belt, closed, reversible)",
"fam": "convey",
"desc": "Reversible enclosed belt conveyor: the belt can run in either direction to feed two destinations.",
"src": "misc"
},
{
"id": "misc_conveyor_chain_closed",
"key": "dio_misc_conveyor_chain_closed",
"name": "Conveyor (chain, closed)",
"fam": "convey",
"desc": "Enclosed chain conveyor: chain-driven flights drag bulk solids along a closed casing; handles hot or abrasive material.",
"src": "misc"
},
{
"id": "misc_conveyor_screw_closed",
"key": "dio_misc_conveyor_screw_closed",
"name": "Conveyor (screw, closed)",
"fam": "convey",
"desc": "Screw conveyor: a rotating helix moves bulk solids in an enclosed trough.",
"src": "misc"
},
{
"id": "misc_conveyor_vibrating_closed",
"key": "dio_misc_conveyor_vibrating_closed",
"name": "Conveyor (vibrating, closed)",
"fam": "convey",
"desc": "Enclosed vibrating conveyor: vibration moves bulk solids along a trough; gentle on the material and easy to seal.",
"src": "misc"
},
{
"id": "misc_elevator_bucket",
"key": "dio_misc_elevator_bucket",
"name": "Elevator (bucket)",
"fam": "convey",
"desc": "Bucket elevator: buckets on a chain or belt lift bulk solids vertically.",
"src": "misc"
},
{
"id": "misc_elevator_bucket_z_form",
"key": "dio_misc_elevator_bucket_z_form",
"name": "Elevator (bucket, z-form)",
"fam": "convey",
"desc": "Z-form bucket elevator: carries solids horizontally, up and horizontally again in one closed loop.",
"src": "misc"
},
{
"id": "misc_roller_conveyor",
"key": "dio_misc_roller_conveyor",
"name": "Roller conveyor",
"fam": "convey",
"desc": "Moves packages or unit loads over a row of rollers, either by gravity or with powered rollers.",
"src": "misc"
},
{
"id": "vessels_bag",
"key": "dio_vessels_bag",
"name": "Bag",
"fam": "solids",
"desc": "Bag or sack of packaged solids, shown where products or chemicals are received or dispatched in bags.",
"src": "vessels"
},
{
"id": "vessels_bag_iso",
"key": "dio_vessels_bag_iso",
"name": "Bag (ISO)",
"fam": "solids",
"desc": "Bag or sack of packaged solids, drawn in ISO 10628 style.",
"src": "vessels"
},
{
"id": "misc_bag_filling_machine",
"key": "dio_misc_bag_filling_machine",
"name": "Bag filling machine",
"fam": "solids",
"desc": "Bag filling machine: weighs product into bags and closes them at the end of a solids handling line.",
"src": "misc"
},
{
"id": "vessels_barrel_drum",
"key": "dio_vessels_barrel_drum",
"name": "Barrel, drum",
"fam": "solids",
"desc": "Barrel or drum of packaged liquid or solid, for example chemical additives dosed from drums.",
"src": "vessels"
},
{
"id": "vessels_barrel_drum_iso",
"key": "dio_vessels_barrel_drum_iso",
"name": "Barrel, drum (ISO)",
"fam": "solids",
"desc": "Barrel or drum (packaged liquids or solids), drawn in ISO style.",
"src": "vessels"
},
{
"id": "misc_bin",
"key": "dio_misc_bin",
"name": "Bin",
"fam": "solids",
"desc": "Bin or hopper: holds bulk solids and feeds them by gravity to the next step.",
"src": "misc"
},
{
"id": "vessels_bunker_conical_bottom",
"key": "dio_vessels_bunker_conical_bottom",
"name": "Bunker (conical bottom)",
"fam": "solids",
"desc": "Bunker or hopper with conical bottom: bulk solids storage with gravity discharge.",
"src": "vessels"
},
{
"id": "vessels_open_bulk_storage",
"key": "dio_vessels_open_bulk_storage",
"name": "Open bulk storage",
"fam": "solids",
"desc": "Open bulk storage pile (stockpile) of solids such as ore, coal or aggregate.",
"src": "vessels"
},
{
"id": "misc_palletizer",
"key": "dio_misc_palletizer",
"name": "Palletizer",
"fam": "solids",
"desc": "Palletiser: stacks bags or boxes onto pallets at the end of a packing line.",
"src": "misc"
},
{
"id": "misc_protective_palette_covering",
"key": "dio_misc_protective_palette_covering",
"name": "Pallet covering machine",
"fam": "solids",
"desc": "Pallet covering or wrapping machine: wraps loaded pallets in film to protect and stabilise them.",
"src": "misc"
},
{
"id": "misc_rolling_bin",
"key": "dio_misc_rolling_bin",
"name": "Rolling bin",
"fam": "solids",
"desc": "Rolling bin: a mobile container for moving solids or waste around the plant.",
"src": "misc"
},
{
"id": "shaping_machines_extruder_piston",
"key": "dio_shaping_machines_extruder_piston",
"name": "Extruder (piston)",
"fam": "shape",
"desc": "Piston (ram) extruder: a ram forces material through a die in batches.",
"src": "shaping_machines"
},
{
"id": "shaping_machines_extruder_screw",
"key": "dio_shaping_machines_extruder_screw",
"name": "Extruder (screw)",
"fam": "shape",
"desc": "Screw extruder: melts and forces material through a die (polymers, food).",
"src": "shaping_machines"
},
{
"id": "shaping_machines_pelletizing_disc",
"key": "dio_shaping_machines_pelletizing_disc",
"name": "Pelletizing disc",
"fam": "shape",
"desc": "Pelletising disc: agglomerates fine powders into pellets.",
"src": "shaping_machines"
},
{
"id": "shaping_machines_press_piston",
"key": "dio_shaping_machines_press_piston",
"name": "Press (piston)",
"fam": "shape",
"desc": "A press in which a piston applies force to shape, compact or squeeze material, for example in forming, tabletting or dewatering.",
"src": "shaping_machines"
},
{
"id": "shaping_machines_press_roller",
"key": "dio_shaping_machines_press_roller",
"name": "Press (roller)",
"fam": "shape",
"desc": "Roller press or compactor: squeezes powder between two rolls into sheets, briquettes or flakes.",
"src": "shaping_machines"
},
{
"id": "shaping_machines_shaping_machine_horizontal",
"key": "dio_shaping_machines_shaping_machine_horizontal",
"name": "Shaping machine (horizontal)",
"fam": "shape",
"desc": "Shaping machine (horizontal): forms or moulds material into a set shape.",
"src": "shaping_machines"
},
{
"id": "shaping_machines_shaping_machine_vertical",
"key": "dio_shaping_machines_shaping_machine_vertical",
"name": "Shaping machine (vertical)",
"fam": "shape",
"desc": "Shaping machine (vertical): forms or moulds material into a set shape.",
"src": "shaping_machines"
},
{
"id": "mixers_in_line_rotary_mixer",
"key": "dio_mixers_in_line_rotary_mixer",
"name": "In-line rotary mixer",
"fam": "mixer",
"desc": "In-line rotary (dynamic) mixer: a motor-driven rotor mixes streams in a pipe.",
"src": "mixers"
},
{
"id": "mixers_in_line_static_mixer",
"key": "dio_mixers_in_line_static_mixer",
"name": "In-line static mixer",
"fam": "mixer",
"desc": "In-line static mixer: fixed elements in the pipe split and recombine flow; no moving parts.",
"src": "mixers"
},
{
"id": "mixers_kneader",
"key": "dio_mixers_kneader",
"name": "Kneader",
"fam": "mixer",
"desc": "Kneader: a heavy-duty mixer with sigma or Z-blades for pastes, doughs and highly viscous materials.",
"src": "mixers"
},
{
"id": "misc_mixer",
"key": "dio_misc_mixer",
"name": "Mixer, variant 2",
"fam": "mixer",
"desc": "Mixer for liquids, pastes or solids drawn generically; the type is given on the data sheet.",
"src": "misc"
},
{
"id": "mixers_mixing_path",
"key": "dio_mixers_mixing_path",
"name": "Mixing path",
"fam": "mixer",
"desc": "Mixing section in a pipe or channel where streams are brought together and blended.",
"src": "mixers"
},
{
"id": "misc_covered_gas_vent",
"key": "dio_misc_covered_gas_vent",
"name": "Covered gas vent",
"fam": "flare",
"desc": "Gas vent with a cover: an atmospheric outlet shaped to keep rain out; its location must be safe for what it releases.",
"src": "misc"
},
{
"id": "misc_curved_gas_vent",
"key": "dio_misc_curved_gas_vent",
"name": "Curved gas vent",
"fam": "flare",
"desc": "Curved (goose-neck) gas vent: an atmospheric outlet turned down to keep rain out; its location must be safe for what it releases.",
"src": "misc"
},
{
"id": "misc_gas_flare",
"key": "dio_misc_gas_flare",
"name": "Gas flare",
"fam": "flare",
"desc": "Flare: burns relieved and vented gas safely at height, with pilot and purge.",
"src": "misc"
},
{
"id": "misc_stack_chimney",
"key": "dio_misc_stack_chimney",
"name": "Stack, chimney",
"fam": "flare",
"desc": "Stack or chimney: discharges flue gas at height so it disperses safely; emissions analysers are often mounted on it.",
"src": "misc"
},
{
"id": "vessels_vent_bent",
"key": "dio_vessels_vent_bent",
"name": "Vent (bent)",
"fam": "flare",
"desc": "Vent (atmospheric outlet with cover or bend to keep rain out).",
"src": "vessels"
},
{
"id": "vessels_vent_cover",
"key": "dio_vessels_vent_cover",
"name": "Vent (cover)",
"fam": "flare",
"desc": "Vent (atmospheric outlet with cover or bend to keep rain out).",
"src": "vessels"
},
{
"id": "misc_box_truck",
"key": "dio_misc_box_truck",
"name": "Box truck",
"fam": "logistics",
"desc": "Truck: road transport of packaged or bulk goods to and from the plant.",
"src": "misc"
},
{
"id": "misc_crane",
"key": "dio_misc_crane",
"name": "Crane",
"fam": "logistics",
"desc": "Lifting equipment for materials handling or maintenance. Shown on P&IDs mainly where it forms part of the process or a package scope.",
"src": "misc"
},
{
"id": "misc_forklift_manual",
"key": "dio_misc_forklift_manual",
"name": "Forklift (manual)",
"fam": "logistics",
"desc": "Manual (hand) pallet truck or forklift: moves drums and pallets over short distances.",
"src": "misc"
},
{
"id": "misc_forklift_truck",
"key": "dio_misc_forklift_truck",
"name": "Forklift (truck)",
"fam": "logistics",
"desc": "Forklift truck: moves packaged goods, drums and pallets around the plant.",
"src": "misc"
},
{
"id": "misc_industrial_truck",
"key": "dio_misc_industrial_truck",
"name": "Industrial truck",
"fam": "logistics",
"desc": "Industrial truck: road transport of packaged or bulk goods.",
"src": "misc"
},
{
"id": "misc_lift",
"key": "dio_misc_lift",
"name": "Lift",
"fam": "logistics",
"desc": "Lift (goods elevator): moves materials or containers between floors.",
"src": "misc"
},
{
"id": "misc_loading_arm",
"key": "dio_misc_loading_arm",
"name": "Loading arm",
"fam": "logistics",
"desc": "Loading arm: articulated pipe arm that transfers liquid or gas to or from road tankers, rail cars or ships; often with an emergency release coupling.",
"src": "misc"
},
{
"id": "misc_ship",
"key": "dio_misc_ship",
"name": "Ship",
"fam": "logistics",
"desc": "Ship or barge: marine loading and unloading at a jetty.",
"src": "misc"
},
{
"id": "misc_tank_car_tank_wagon",
"key": "dio_misc_tank_car_tank_wagon",
"name": "Tank car, tank wagon",
"fam": "logistics",
"desc": "Rail tank car (tank wagon): transport of bulk liquids; loading and unloading facilities appear on terminal P&IDs.",
"src": "misc"
},
{
"id": "apparatus_elements_manhole",
"key": "dio_apparatus_elements_manhole",
"name": "Manhole",
"fam": "apparatus",
"desc": "Manhole (manway): access opening for inspection and maintenance; shown on vessels and tanks.",
"src": "apparatus_elements"
},
{
"id": "apparatus_elements_socket_connection_nozzle",
"key": "dio_apparatus_elements_socket_connection_nozzle",
"name": "Socket, connection nozzle",
"fam": "apparatus",
"desc": "Connection nozzle: a process or instrument connection on equipment, numbered N1, N2… from the data sheet.",
"src": "apparatus_elements"
},
{
"id": "apparatus_elements_support_bracket",
"key": "dio_apparatus_elements_support_bracket",
"name": "Support bracket",
"fam": "apparatus",
"desc": "Support bracket (lug) welded to a vessel to carry it on a structure. A mechanical detail with no process function.",
"src": "apparatus_elements"
},
{
"id": "apparatus_elements_support_leg",
"key": "dio_apparatus_elements_support_leg",
"name": "Support leg",
"fam": "apparatus",
"desc": "Legs that carry a vessel or equipment item on its foundation. A mechanical detail shown on some symbols; it has no process function.",
"src": "apparatus_elements"
},
{
"id": "apparatus_elements_support_ring",
"key": "dio_apparatus_elements_support_ring",
"name": "Support ring",
"fam": "apparatus",
"desc": "A ring welded to a vessel shell to support it on a structure or skirt. A mechanical detail with no process function.",
"src": "apparatus_elements"
},
{
"id": "apparatus_elements_support_skirt",
"key": "dio_apparatus_elements_support_skirt",
"name": "Support skirt",
"fam": "apparatus",
"desc": "Support skirt for tall vertical vessels and columns.",
"src": "apparatus_elements"
}
];
