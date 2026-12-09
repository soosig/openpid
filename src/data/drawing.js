/* Converted from the original OpenPID data/drawing.js into an ES module. */
import { A } from '../engine/kernel.js';
import { R, centreFor, placement } from '../engine/drawkit.js';
/* PID-TRAIN-001: single source of truth for the practice drawing.
   Every interactive element: id, type, tag, label, layers, geom (drawing coordinates), relations and explanation fields.
   Drawing coordinates are offset into the sheet by A.data.sheet.origin. Educational sample, invented data. */
A.data.sheet = {
 number:'PID-TRAIN-001', title:'FEED SEPARATION AND LIQUID TRANSFER SYSTEM', rev:'A', date:'2026-11-30', scale:'NTS', sheet:'1 OF 1',
 status:'EDUCATIONAL SAMPLE — NOT FOR CONSTRUCTION OR OPERATION', preparedBy:'OpenPID', origin:[30,40], viewBox:[0,0,1720,1000],
 notes:[
  'EDUCATIONAL SAMPLE. NOT FOR CONSTRUCTION OR OPERATION.',
  'ALL DESIGN DATA AND SETTINGS ARE INVENTED TEACHING DATA. PSV-101 SET PRESSURE 10 barg IS NOT SUITABLE FOR ANY REAL EQUIPMENT.',
  'LSHH-102 → I-101 → ESDV-101 IS A TEACHING REPRESENTATION OF A TRIP, NOT AN APPROVED SAFETY FUNCTION.',
  'FC / FO = FAIL CLOSED / FAIL OPEN ON LOSS OF INSTRUMENT AIR.',
  'TAG AND LINE NUMBERING CONVENTIONS ARE ILLUSTRATIVE. REAL PROJECTS DEFINE THEIR OWN ON LEGEND SHEETS.',
  'DRAWING NOT TO SCALE.'],
 revisions:[['A','2026-11-30','ISSUED FOR TRAINING','PEA','—','—']],
 callouts:[['V-101 FEED DRUM','2.0 m ID × 6.0 m T/T · DESIGN 12 barg / 90 °C (TEACHING DATA)'],['P-101A/B FEED PUMPS','CENTRIFUGAL · 1 DUTY, 1 STANDBY'],['E-101 PRODUCT COOLER','SHELL AND TUBE · PROCESS SHELL SIDE, COOLING WATER TUBE SIDE']],
};
A.data.layers = [['process','Process'],['valves','Valves'],['control','Control'],['safety','Safety']];
A.data.loops = {
 level:{name:'Level control loop 101', tags:['LT-101','LIC-101','LCV-101'], variable:'Liquid level in V-101',
  explain:'LT-101 measures the liquid level in V-101 and sends a 4–20 mA signal to LIC-101 in the control system. LIC-101 compares the level with its setpoint and adjusts its output to LCV-101 on the pump discharge. Level rising → LCV-101 opens → more liquid leaves → level comes back down. LAH-101 and LAL-101 warn the operator before limits are reached.'},
 pressure:{name:'Pressure control loop 101', tags:['PT-101','PIC-101','PCV-101'], variable:'Gas pressure in V-101',
  explain:'PT-101 measures V-101 pressure on the gas outlet and sends it to PIC-101. PIC-101 moves PCV-101: pressure rising → PCV-101 opens → more gas leaves to the fuel gas system. PCV-101 fails open, so losing instrument air cannot block the gas outlet. PAH-101 alarms on high pressure; PSV-101 is the independent last line of protection.'},
 temperature:{name:'Temperature control loop 101', tags:['TT-101','TIC-101','TCV-101'], variable:'Product temperature leaving E-101',
  explain:'TT-101 measures product temperature after E-101 and sends it to TIC-101. TIC-101 throttles TCV-101 on the cooling water return: product too hot → TCV-101 opens → more cooling water → more cooling. TCV-101 fails open, giving full cooling if air is lost. TAH-101 alarms on high temperature.'},
 trip:{name:'High-high level trip (teaching representation)', tags:['LSHH-102','I-101','ESDV-101'], variable:'High-high liquid level in V-101',
  explain:'LSHH-102 is a level switch independent of the control transmitter LT-101. At high-high level it activates interlock I-101, which closes ESDV-101 on the feed inlet. Feed stops before V-101 can overfill and send liquid into the gas outlet. This is a teaching model of a trip, not an approved safety function.'},
};
/* Connection points, computed from the geometry the viewer draws, so every pipe, instrument connection and signal ends
   exactly on what it joins: the drum and cooler outlines, the pump nozzles, the valve actuators and the relief valve. */
const DRUM = {x:300, y:195, w:300, h:110, rx:30, ry:55}, COOLER = {x:990, y:520, w:160, h:60, r:30};
/** x on the drum's left (side -1) or right (side 1) head at height y */
const drumX = (y, side) => { const cx = side < 0 ? DRUM.x + DRUM.rx : DRUM.x + DRUM.w - DRUM.rx; return R(cx + side * DRUM.rx * Math.sqrt(1 - ((y - DRUM.y - DRUM.h / 2) / DRUM.ry) ** 2)); };
/** y on the cooler's right-hand (channel) end at x: top (side -1) or bottom (side 1) */
const coolerY = (x, side) => R(COOLER.y + COOLER.h / 2 + side * Math.sqrt(COOLER.r ** 2 - (x - (COOLER.x + COOLER.w - COOLER.r)) ** 2));
const pump = x => placement('eq_pump', x, 555, 70, 70), PA = pump(395), PB = pump(595);
const PA_W = PA.at(13, 40.5), PA_E = PA.at(88, 13), PB_W = PB.at(13, 40.5), PB_E = PB.at(88, 13);
/** actuator top of a control valve drawn at (x, y) on its pipe, rotated rot degrees (the body centre sits on the pipe) */
export const cvCentre = (x, y, rot) => centreFor('eq_cv', 36, 36, rot, 24, 31.75, x, y);
const cvTop = (x, y, rot) => placement('eq_cv', ...cvCentre(x, y, rot), 36, 36, rot).at(24, 6.75);
const PSV = placement('eq_psv', 384, 125.8, 40, 40), PSV_IN = PSV.at(19.2, 44), PSV_OUT = PSV.at(39, 24.5);
const ESDV_TOP = placement('esdv', 190, 204.5, 36, 39).at(24, 4);
const LCV_A = cvTop(820, 455, 0), PCV_A = cvTop(800, 90, 0), TCV_A = cvTop(1140, 495, 90);
A.data.sheetGeometry = {DRUM, COOLER, drumX, coolerY};
const P = 'process', V = 'valves', C = 'control', S = 'safety';
A.data.elements = [
 /* ---------- equipment ---------- */
 {id:'V-101', type:'equipment', tag:'V-101', label:'Feed drum', layers:[P], libRef:'feed-drum', geom:{kind:'hdrum', x:300, y:195, w:300, h:110},
  role:'Receives the feed from Unit 100, lets gas separate from liquid, and gives the pumps a steady liquid supply.',
  ifUnavailable:'If V-101 had to be taken out of service, the whole system would stop: there is no bypass around it on this drawing.'},
 {id:'P-101A', type:'equipment', tag:'P-101A', label:'Feed pump (duty)', layers:[P], libRef:'centrifugal-pump', geom:{kind:'pump', x:395, y:555},
  role:'Duty pump: takes liquid from V-101 and pushes it through LCV-101 and E-101 to storage.',
  ifUnavailable:'If P-101A trips, liquid stops leaving V-101 and the level rises. The operator starts P-101B; if level keeps rising, LAH-101 alarms first, and at high-high level LSHH-102 trips ESDV-101.'},
 {id:'P-101B', type:'equipment', tag:'P-101B', label:'Feed pump (standby)', layers:[P], libRef:'centrifugal-pump', geom:{kind:'pump', x:595, y:555},
  role:'Installed spare: identical to P-101A, kept ready to start, with its own isolation and check valves.',
  ifUnavailable:'If P-101B is out for maintenance, the system runs on P-101A alone with no spare; a P-101A trip would then lead straight to rising level in V-101.'},
 {id:'E-101', type:'equipment', tag:'E-101', label:'Product cooler', layers:[P], libRef:'heat-exchanger', geom:{kind:'exchanger', x:990, y:520, w:160, h:60},
  role:'Cools the pumped liquid with cooling water before it goes to storage. Process on the shell side, cooling water in the U-tubes.',
  ifUnavailable:'If E-101 is bypassed or fouled, product would reach TK-201 hotter than intended; TAH-101 would alarm.'},
 /* ---------- off-page connectors ---------- */
 {id:'OP-IN', type:'connector', tag:'UNIT 100', label:'Feed from Unit 100 (manifold)', layers:[P], geom:{kind:'offpage', x:16, y:215, dir:'right', text:'UNIT 100', sub:'FROM MANIFOLD'}, connects:'L-1001', direction:'in', otherDrawing:'Unit 100 manifold drawing (not part of this course)'},
 {id:'OP-GAS', type:'connector', tag:'FUEL GAS', label:'Gas to fuel gas system', layers:[P], geom:{kind:'offpage', x:1170, y:90, dir:'right', text:'FUEL GAS', sub:'TO FUEL GAS SYSTEM'}, connects:'L-1002', direction:'out', otherDrawing:'Fuel gas system drawing (not part of this course)'},
 {id:'OP-OUT', type:'connector', tag:'TK-201', label:'Main process outlet: product to storage TK-201', layers:[P], geom:{kind:'offpage', x:1170, y:650, dir:'right', text:'TK-201', sub:'TO STORAGE'}, connects:'L-1010', direction:'out', otherDrawing:'Tank farm drawing (not part of this course)'},
 {id:'OP-FLARE', type:'connector', tag:'FLARE', label:'Connection to the flare header', layers:[S], geom:{kind:'offpage', x:16, y:40, dir:'left', text:'FLARE', sub:'TO FLARE HEADER'}, connects:'L-1011', direction:'out', otherDrawing:'Flare header drawing (not part of this course)'},
 /* ---------- process lines ---------- */
 {id:'L-1001', type:'line', tag:'6"-P-1001-A1A', label:'Feed inlet line', layers:[P], service:'Process feed (gas and liquid)', from:'OP-IN', to:'V-101', via:['ESDV-101'],
  geom:{kind:'line', pts:[[96,215],[drumX(215, -1),215]], lno:[212,206,'start'], arrows:[[262,215,'r']]}},
 {id:'L-1002', type:'line', tag:'4"-P-1002-A1A', label:'Gas outlet line', layers:[P], service:'Separated gas', from:'V-101', to:'OP-GAS', via:['PCV-101'],
  geom:{kind:'line', pts:[[560,DRUM.y],[560,90],[1170,90]], lno:[1015,82,'middle'], lno2:[570,150,'start'], arrows:[[1120,90,'r'],[560,160,'u']]}},
 {id:'L-1003', type:'line', tag:'6"-P-1003-A1A', label:'Drum liquid outlet and pump suction header', layers:[P], service:'Process liquid', from:'V-101', to:'L-1004, L-1005 (pump suctions)', via:[],
  geom:{kind:'multi', paths:[[[500,DRUM.y + DRUM.h],[500,410]],[[345,410],[545,410]]], lno:[420,402,'middle'], arrows:[[500,368,'d']]}},
 {id:'L-1004', type:'line', tag:'4"-P-1004-A1A', label:'Suction line to P-101A', layers:[P], service:'Process liquid', from:'L-1003', to:'P-101A', via:['SV-A'],
  geom:{kind:'line', pts:[[345,410],[345,PA_W[1]],PA_W], lno:[338,450,'end']}},
 {id:'L-1005', type:'line', tag:'4"-P-1005-A1A', label:'Suction line to P-101B (crosses the discharge header with a hop)', layers:[P], service:'Process liquid', from:'L-1003', to:'P-101B', via:['SV-B'],
  geom:{kind:'path', d:`M545 410 V447 A8 8 0 0 0 545 463 V${PB_W[1]} H${PB_W[0]}`, lno:[538,580,'end']}},
 {id:'L-1006', type:'line', tag:'3"-P-1006-A1A', label:'Discharge line from P-101A', layers:[P], service:'Process liquid', from:'P-101A', to:'L-1008', via:['CHK-A','DV-A'],
  geom:{kind:'line', pts:[PA_E,[460,PA_E[1]],[460,455]]}},
 {id:'L-1007', type:'line', tag:'3"-P-1007-A1A', label:'Discharge line from P-101B', layers:[P], service:'Process liquid', from:'P-101B', to:'L-1008', via:['CHK-B','DV-B'],
  geom:{kind:'line', pts:[PB_E,[660,PB_E[1]],[660,455]]}},
 {id:'L-1008', type:'line', tag:'4"-P-1008-A1A', label:'Pump discharge header through the level control station to E-101', layers:[P], service:'Process liquid', from:'L-1006, L-1007 (pump discharges)', to:'E-101', via:['BLK-1','LCV-101','BLK-2'],
  geom:{kind:'line', pts:[[460,455],[1020,455],[1020,520]], lno:[935,447,'start'], arrows:[[1000,455,'r']]}},
 {id:'L-1009', type:'line', tag:'4"-P-1009-A1A', label:'Bypass around the LCV-101 control station', layers:[P], service:'Process liquid (only when the bypass is in use)', from:'L-1008 upstream of BLK-1', to:'L-1008 downstream of BLK-2', via:['BYP-V'],
  geom:{kind:'line', pts:[[715,455],[715,505],[925,505],[925,455]], lno:[850,521,'start']}},
 {id:'L-1010', type:'line', tag:'4"-P-1010-A1A', label:'Cooled product line to storage (main process outlet)', layers:[P], service:'Cooled process liquid', from:'E-101', to:'OP-OUT', via:[],
  geom:{kind:'line', pts:[[1060,580],[1060,650],[1170,650]], lno:[1050,642,'end'], arrows:[[1132,650,'r']]}},
 {id:'L-CWS', type:'line', tag:'3"-CWS-1201-B1A', label:'Cooling water supply to E-101', layers:[P], service:'Cooling water supply (utility)', from:'Cooling water supply header', to:'E-101 (tube side)', via:[], style:'thin',
  geom:{kind:'line', pts:[[1205,600],[1140,600],[1140,coolerY(1140, 1)]], open:'start', lno:[1172,615,'middle'], arrows:[[1176,600,'l']], tail:['CWS',1212,604]}},
 {id:'L-CWR', type:'line', tag:'3"-CWR-1202-B1A', label:'Cooling water return from E-101', layers:[P], service:'Cooling water return (utility)', from:'E-101 (tube side)', to:'Cooling water return header', via:['TCV-101'], style:'thin',
  geom:{kind:'line', pts:[[1140,coolerY(1140, -1)],[1140,470],[1205,470]], open:'end', lno:[1172,461,'middle'], arrows:[[1198,470,'r']], tail:['CWR',1212,474]}},
 {id:'L-VENT', type:'line', tag:'1"-P-1013-A1A', label:'High-point vent on V-101', layers:[P], service:'Vent (normally closed)', from:'V-101', to:'Atmosphere or closed vent via capped valve', via:['VENT-V'], style:'thin',
  geom:{kind:'line', pts:[[470,DRUM.y],[470,166]], cap:[462,166,478,166]}},
 {id:'L-DRAIN', type:'line', tag:'1"-CD-1014-A1A', label:'Low-point drain from V-101 to closed drain', layers:[P], service:'Drain to closed drain system (normally closed)', from:'V-101', to:'Closed drain (CD) system', via:['DRAIN-V'], style:'thin',
  geom:{kind:'line', pts:[[420,DRUM.y + DRUM.h],[420,338]], open:'end'}},
 /* ---------- valves ---------- */
 {id:'SV-A', type:'valve', tag:'', label:'P-101A suction isolation valve', layers:[V], libRef:'gate', on:'L-1004', normal:'Normally open', geom:{kind:'valve', sym:'eq_valve', x:345, y:500, w:30, h:15, rot:90},
  role:'Isolates P-101A from V-101 for maintenance. Never used to throttle: that would starve the pump.'},
 {id:'SV-B', type:'valve', tag:'', label:'P-101B suction isolation valve', layers:[V], libRef:'gate', on:'L-1005', normal:'Normally open (standby pump kept ready)', geom:{kind:'valve', sym:'eq_valve', x:545, y:500, w:30, h:15, rot:90},
  role:'Isolates P-101B. Kept open so the standby pump is flooded and ready to start.'},
 {id:'CHK-A', type:'valve', tag:'', label:'P-101A discharge check valve', layers:[V], libRef:'check', on:'L-1006', normal:'Self-acting', geom:{kind:'valve', sym:'check', x:460, y:508, w:30, h:15, rot:-90},
  role:'Stops reverse flow through P-101A when it is stopped and P-101B is running.'},
 {id:'CHK-B', type:'valve', tag:'', label:'P-101B discharge check valve', layers:[V], libRef:'check', on:'L-1007', normal:'Self-acting', geom:{kind:'valve', sym:'check', x:660, y:508, w:30, h:15, rot:-90},
  role:'Stops reverse flow through P-101B while P-101A runs.'},
 {id:'DV-A', type:'valve', tag:'', label:'P-101A discharge isolation valve', layers:[V], libRef:'gate', on:'L-1006', normal:'Normally open', geom:{kind:'valve', sym:'eq_valve', x:460, y:477, w:30, h:15, rot:90},
  role:'Isolates P-101A on the discharge side. With the suction valve it lets the pump be removed for maintenance.'},
 {id:'DV-B', type:'valve', tag:'', label:'P-101B discharge isolation valve', layers:[V], libRef:'gate', on:'L-1007', normal:'Normally open', geom:{kind:'valve', sym:'eq_valve', x:660, y:477, w:30, h:15, rot:90},
  role:'Isolates P-101B on the discharge side.'},
 {id:'BLK-1', type:'valve', tag:'', label:'LCV-101 upstream block valve', layers:[V], libRef:'gate', on:'L-1008', normal:'Normally open', geom:{kind:'valve', sym:'eq_valve', x:748, y:455, w:30, h:15},
  role:'With BLK-2, isolates LCV-101 so the control valve can be removed while flow continues through the bypass.'},
 {id:'BLK-2', type:'valve', tag:'', label:'LCV-101 downstream block valve', layers:[V], libRef:'gate', on:'L-1008', normal:'Normally open', geom:{kind:'valve', sym:'eq_valve', x:892, y:455, w:30, h:15},
  role:'Second isolation valve of the control station.'},
 {id:'BYP-V', type:'valve', tag:'', label:'LCV-101 bypass globe valve', layers:[V], libRef:'globe', on:'L-1009', normal:'Normally closed', geom:{kind:'valve', sym:'eq_globe', x:820, y:505, w:30, h:15, label:['BYPASS',0,24]},
  role:'A globe valve so an operator can throttle by hand while LCV-101 is isolated. Using it means level is being controlled manually.'},
 {id:'VENT-V', type:'valve', tag:'', label:'V-101 vent valve', layers:[V], libRef:'gate', on:'L-VENT', normal:'Normally closed, capped', geom:{kind:'valve', sym:'eq_valve', x:470, y:181, w:22, h:11, rot:90, label:['VENT',0,-24]},
  role:'High-point vent used when filling, draining or purging V-101.'},
 {id:'DRAIN-V', type:'valve', tag:'', label:'V-101 drain valve', layers:[V], libRef:'gate', on:'L-DRAIN', normal:'Normally closed', geom:{kind:'valve', sym:'eq_valve', x:420, y:321, w:22, h:11, rot:90, label:['TO CD',12,26,'start']},
  role:'Low-point drain to the closed drain system. Hydrocarbon drains go to closed drain, never to open drain.'},
 {id:'LO-V', type:'valve', tag:'', label:'Locked-open isolation valve under PSV-101', layers:[V,S], libRef:'gate', on:'L-1012', normal:'Locked open (LO)', geom:{kind:'valve', sym:'eq_valve', x:380, y:170, w:28, h:14, rot:90, label:['LO',14,4,'start']},
  role:'Lets PSV-101 be isolated for testing only under formal control. Locked open in operation because closing it would remove the overpressure protection.'},
 /* ---------- control valves ---------- */
 {id:'LCV-101', type:'controlvalve', tag:'LCV-101', label:'Level control valve', layers:[V,C], libRef:'control', loop:'level', on:'L-1008', fail:'FC', signalFrom:'LIC-101', geom:{kind:'cv', x:820, y:455, rot:0, tx:865, ty:430},
  role:'Throttles the pump discharge to hold V-101 level. Installed after the pumps, far from the drum it controls. Fails closed (FC).'},
 {id:'PCV-101', type:'controlvalve', tag:'PCV-101', label:'Pressure control valve', layers:[V,C], libRef:'pcv', loop:'pressure', on:'L-1002', fail:'FO', signalFrom:'PIC-101', geom:{kind:'cv', x:800, y:90, rot:0, tx:845, ty:116},
  role:'Lets gas out of V-101 to the fuel gas system to hold drum pressure. Fails open (FO) so loss of air cannot block the gas outlet.'},
 {id:'TCV-101', type:'controlvalve', tag:'TCV-101', label:'Temperature control valve', layers:[V,C], libRef:'control', loop:'temperature', on:'L-CWR', fail:'FO', signalFrom:'TIC-101', geom:{kind:'cv', x:1140, y:495, rot:90, tx:1098, ty:492},
  role:'Throttles cooling water return from E-101 to hold product temperature. Fails open (FO): full cooling is the safe side.'},
 /* ---------- relief and shutdown ---------- */
 {id:'L-1012', type:'line', tag:'2"-P-1012-A1A', label:'PSV-101 inlet line from V-101', layers:[S], service:'Relief inlet (normally no flow)', from:'V-101', to:'PSV-101', via:['LO-V'], style:'thin',
  geom:{kind:'line', pts:[[380,DRUM.y],PSV_IN]}},
 {id:'PSV-101', type:'safety', tag:'PSV-101', label:'Pressure safety valve', layers:[V,S], libRef:'srv', on:'L-1012', setText:'SET 10 barg (teaching data)', protects:'V-101', dischargesTo:'L-1011 → flare header',
  geom:{kind:'psv', x:384, y:125.8},
  role:'Protects V-101 against overpressure if pressure control fails or a fire heats the drum. Opens at its set pressure and relieves to the flare header. The 10 barg setting is invented teaching data.'},
 {id:'L-1011', type:'line', tag:'3"-FL-1011-A1A', label:'PSV-101 discharge to the flare header', layers:[S], service:'Flare (relief discharge)', from:'PSV-101', to:'OP-FLARE', via:[], style:'flare',
  geom:{kind:'line', pts:[PSV_OUT,[420,PSV_OUT[1]],[420,40],[96,40]], lno:[250,32,'middle'], arrows:[[150,40,'l']]}},
 {id:'ESDV-101', type:'safety', tag:'ESDV-101', label:'Emergency shutdown valve on the feed inlet', layers:[V,S], libRef:'esdv', loop:'trip', on:'L-1001', fail:'FC', signalFrom:'I-101',
  geom:{kind:'esdv', x:190, y:204.5},
  role:'Closes automatically (fail closed) when I-101 trips on high-high level, stopping feed into V-101. Not a control valve: open or closed only.'},
 {id:'LSHH-102', type:'instrument', tag:'LSHH-102', label:'Level switch high-high', layers:[S], loop:'trip', on:'V-101', signalTo:'I-101', location:'On its own top nozzle of V-101, set at the high-high level and separate from the control transmitter LT-101',
  geom:{kind:'bubble', x:340, y:160, bub:'field', letters:'LSHH', num:'102'},
  role:'Detects high-high liquid level independently of LT-101 and activates I-101.'},
 {id:'T-LSHH', type:'tap', tag:'', label:'Process connection to LSHH-102', layers:[S], from:'V-101', to:'LSHH-102', geom:{kind:'line', pts:[[340,DRUM.y],[340,178]]}},
 {id:'I-101', type:'interlock', tag:'I-101', label:'Interlock I-101', layers:[S], loop:'trip', signalFrom:'LSHH-102', signalTo:'ESDV-101',
  geom:{kind:'interlock', x:190, y:130, note:'left'},
  role:'Logic in the safety system: when LSHH-102 trips, close ESDV-101. A cause-and-effect chart would list this line.'},
 {id:'S-LSHH-I', type:'signal', tag:'', label:'Trip signal LSHH-102 → I-101', layers:[S], from:'LSHH-102', to:'I-101', sigType:'electric', geom:{kind:'sig', pts:[[322,160],[265,160],[265,130],[207,130]]}},
 {id:'S-I-ESDV', type:'signal', tag:'', label:'Trip signal I-101 → ESDV-101', layers:[S], from:'I-101', to:'ESDV-101', sigType:'electric', geom:{kind:'sig', pts:[[190,147],ESDV_TOP]}},
 /* ---------- instruments ---------- */
 {id:'PT-101', type:'instrument', tag:'PT-101', label:'Pressure transmitter', layers:[C], loop:'pressure', on:'L-1002', signalTo:'PIC-101', location:'On the gas outlet line of V-101, upstream of PCV-101', geom:{kind:'bubble', x:640, y:40, bub:'field', letters:'PT', num:'101'}},
 {id:'T-PT101', type:'tap', tag:'', label:'Process connection to PT-101', layers:[C], from:'L-1002', to:'PT-101', geom:{kind:'line', pts:[[640,90],[640,58]]}},
 {id:'PIC-101', type:'controller', tag:'PIC-101', label:'Pressure indicating controller', layers:[C], loop:'pressure', signalFrom:'PT-101', signalTo:'PCV-101', location:'In the DCS (control room)', alarms:['PAH-101'], geom:{kind:'bubble', x:720, y:40, bub:'dcs', letters:'PIC', num:'101'}},
 {id:'S-PT-PIC', type:'signal', tag:'', label:'Signal PT-101 → PIC-101', layers:[C], from:'PT-101', to:'PIC-101', sigType:'electric', geom:{kind:'sig', pts:[[658,40],[702,40]]}},
 {id:'S-PIC-PCV', type:'signal', tag:'', label:'Signal PIC-101 → PCV-101', layers:[C], from:'PIC-101', to:'PCV-101', sigType:'electric', geom:{kind:'sig', pts:[[738,40],[800,40],PCV_A]}},
 {id:'LT-101', type:'instrument', tag:'LT-101', label:'Level transmitter', layers:[C], loop:'level', on:'V-101', signalTo:'LIC-101', location:'On a level bridle at the outlet end of V-101, tapped above and below the levels it must measure', geom:{kind:'bubble', x:665, y:257, bub:'field', letters:'LT', num:'101'}},
 {id:'T-LT101', type:'tap', tag:'', label:'Process connections to LT-101', layers:[C], from:'V-101', to:'LT-101', geom:{kind:'multi', paths:[[[drumX(212, 1),212],[625,212],[625,292],[drumX(292, 1),292]],[[625,257],[647,257]]]}},
 {id:'LIC-101', type:'controller', tag:'LIC-101', label:'Level indicating controller', layers:[C], loop:'level', signalFrom:'LT-101', signalTo:'LCV-101', location:'In the DCS (control room)', alarms:['LAH-101','LAL-101'], geom:{kind:'bubble', x:665, y:330, bub:'dcs', letters:'LIC', num:'101'}},
 {id:'S-LT-LIC', type:'signal', tag:'', label:'Signal LT-101 → LIC-101', layers:[C], from:'LT-101', to:'LIC-101', sigType:'electric', geom:{kind:'sig', pts:[[665,275],[665,312]]}},
 {id:'S-LIC-LCV', type:'signal', tag:'', label:'Signal LIC-101 → LCV-101', layers:[C], from:'LIC-101', to:'LCV-101', sigType:'electric', geom:{kind:'sig', pts:[[665,348],[665,395],[820,395],LCV_A]}},
 {id:'TT-101', type:'instrument', tag:'TT-101', label:'Temperature transmitter', layers:[C], loop:'temperature', on:'L-1010', signalTo:'TIC-101', location:'On the product line after E-101, in a thermowell', geom:{kind:'bubble', x:1110, y:622, bub:'field', letters:'TT', num:'101'}},
 {id:'T-TT101', type:'tap', tag:'', label:'Thermowell connection to TT-101', layers:[C], from:'L-1010', to:'TT-101', geom:{kind:'line', pts:[[1110,650],[1110,640]]}},
 {id:'TIC-101', type:'controller', tag:'TIC-101', label:'Temperature indicating controller', layers:[C], loop:'temperature', signalFrom:'TT-101', signalTo:'TCV-101', location:'In the DCS (control room)', alarms:['TAH-101'], geom:{kind:'bubble', x:1225, y:535, bub:'dcs', letters:'TIC', num:'101'}},
 {id:'S-TT-TIC', type:'signal', tag:'', label:'Signal TT-101 → TIC-101', layers:[C], from:'TT-101', to:'TIC-101', sigType:'electric', geom:{kind:'sig', pts:[[1128,622],[1262,622],[1262,535],[1243,535]]}},
 {id:'S-TIC-TCV', type:'signal', tag:'', label:'Signal TIC-101 → TCV-101', layers:[C], from:'TIC-101', to:'TCV-101', sigType:'electric', geom:{kind:'sig', pts:[[1207,535],[1180,535],[1180,495],TCV_A]}},
 {id:'PI-102', type:'instrument', tag:'PI-102', label:'Pressure indicator (local gauge)', layers:[C], on:'L-1008', location:'On the pump discharge header, read locally', geom:{kind:'bubble', x:590, y:415, bub:'field', letters:'PI', num:'102'},
  role:'A local gauge: operators read discharge pressure in the field. It sends no signal anywhere, unlike PT-101.'},
 {id:'T-PI102', type:'tap', tag:'', label:'Gauge connection to PI-102', layers:[C], from:'L-1008', to:'PI-102', geom:{kind:'line', pts:[[590,455],[590,433]]}},
 {id:'LG-103', type:'instrument', tag:'LG-103', label:'Level gauge (gauge glass)', layers:[C], on:'V-101', location:'On the inlet end of V-101', geom:{kind:'lg', x:246, y:228},
  role:'A sight glass so operators can see the level with their own eyes and cross-check LT-101 over the normal operating range.'},
 /* ---------- alarms ---------- */
 {id:'PAH-101', type:'alarm', tag:'PAH-101', label:'High pressure alarm', layers:[S], loop:'pressure', source:'PIC-101', geom:{kind:'alarm', x:720, y:76, text:'PAH', anchor:'middle'}, role:'Warns the operator that V-101 pressure is high so they can act before PSV-101 would lift.'},
 {id:'LAH-101', type:'alarm', tag:'LAH-101', label:'High level alarm', layers:[S], loop:'level', source:'LIC-101', geom:{kind:'alarm', x:688, y:318, text:'LAH', anchor:'start'}, role:'Warns the operator that V-101 level is high, before the high-high trip.'},
 {id:'LAL-101', type:'alarm', tag:'LAL-101', label:'Low level alarm', layers:[S], loop:'level', source:'LIC-101', geom:{kind:'alarm', x:688, y:350, text:'LAL', anchor:'start'}, role:'Warns that V-101 level is low: the pumps could lose suction.'},
 {id:'TAH-101', type:'alarm', tag:'TAH-101', label:'High temperature alarm', layers:[S], loop:'temperature', source:'TIC-101', geom:{kind:'alarm', x:1222, y:569, text:'TAH', anchor:'middle'}, role:'Warns that product going to storage is hotter than it should be.'},
 {id:'LAHH-102', type:'alarm', tag:'LAHH-102', label:'High-high level (trip) annunciation', layers:[S], loop:'trip', source:'LSHH-102', geom:{kind:'alarm', x:318, y:149, text:'LAHH', anchor:'end'}, role:'Tells the operator that the high-high level trip has acted. Unlike LAH-101, it is a trip, not just a warning.'},
];
/* sheet furniture: always visible, interactive, explained from data */
A.data.sheetElements = [
 {id:'TB', type:'sheet', tag:'TITLE BLOCK', label:'Title block', role:'States what this drawing is: number PID-TRAIN-001, revision A, title, scale NTS (not to scale), sheet 1 of 1, issue date, who prepared it, and the status EDUCATIONAL SAMPLE — NOT FOR CONSTRUCTION OR OPERATION. On a real plant you would compare the revision with the document control system before relying on it.'},
 {id:'NOTES', type:'sheet', tag:'NOTES', label:'General notes', role:'Notes qualify the whole drawing. Here they state that all data is invented teaching data, that the trip is a teaching representation, and what FC and FO mean. Real P&IDs use notes for holds, design intent and special requirements.'},
 {id:'LEGEND', type:'sheet', tag:'LEGEND', label:'Legend excerpt', role:'A short legend of the symbols used on this sheet. Real projects keep the full legend on separate legend sheets at the front of the P&ID set, and that legend overrides any general convention.'},
 {id:'REVS', type:'sheet', tag:'REVISIONS', label:'Revision table', role:'Lists every issue of the drawing with date, description and who drew, checked and approved it. Revision A here is the training issue.'},
 {id:'CALLOUTS', type:'sheet', tag:'EQUIPMENT CALLOUTS', label:'Equipment callouts', role:'Summarises each main item with its key data. On real drawings this is where you find design pressure and temperature to compare with relief valve settings. Values here are teaching data.'},
];
