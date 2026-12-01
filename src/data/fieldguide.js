/* Converted from the original OpenPID data/fieldguide.js into an ES module. */
import { A } from '../engine/kernel.js';
/* Field guide: edge cases, incident lessons, terminology traps, package checklists, editions, symbol systems and resources.
   Original teaching text paraphrasing public sources (CSB, HSE, NRC, ISA, PIP, DEXPI, trade and OEM explanations).
   CSB reports are US government works; no standard text is reproduced. Each item lists its sources and how far it was verified. */
A.data.fieldGuide = {
 "cases": [
  {
   "id": "williams",
   "name": "Williams Geismar olefins plant",
   "year": 2013,
   "deaths": 2,
   "drawn": true,
   "what": "Two reboilers served a propylene fractionator whose only relief valve was on top of the column. Block valves added years earlier allowed either reboiler to be isolated from the column. Only the outlet valve of the operating reboiler was car-sealed open. The standby reboiler was blocked in, then heated by its hot-water side; the trapped liquid propane expanded and the shell ruptured.",
   "lesson": "Any valve that can sit between a piece of equipment and its only relief device is a review finding. A car seal is an administrative safeguard that depends on people; a relief device on each item that can be blocked in is the more robust design. Every CSO/LO valve should also appear on a CSO/LO register.",
   "check": "Trace from every vessel, exchanger shell and blockable liquid segment to a relief device. If the path crosses a valve, the valve must be CSO/LO with a register entry, or the item needs its own relief.",
   "src": [
    [
     "CSB case study: Williams Geismar reboiler rupture",
     "https://www.csb.gov/assets/1/6/williams_case_study_2016-10-19.pdf"
    ]
   ]
  },
  {
   "id": "kuraray",
   "name": "Kuraray, Pasadena (ethylene release)",
   "year": 2018,
   "deaths": 0,
   "injured": 23,
   "drawn": true,
   "what": "A reactor emergency relief system discharged ethylene through horizontally aimed piping into an area where contractors were working. CSB reports more than 2,300 lb released in about three minutes. CSB also recommended making the lower design pressure of this reactor clear in operator training, procedures and the control system.",
   "lesson": "The destination of every relief discharge is a P&ID decision, not a piping detail. Ask first whether atmosphere is an acceptable destination at all (flare, scrubber, catch tank); if it is, the discharge point must be at a demonstrably safe location.",
   "check": "No PSV outlet should end in an unexplained open arrow. Each outlet goes to a named header, treatment unit or a vent location justified by dispersion analysis.",
   "src": [
    [
     "CSB news release: Kuraray final report",
     "https://www.csb.gov/csb-releases-final-report-and-incident-animation-for-kuraray-investigation-/"
    ],
    [
     "CSB safety alert: emergency pressure relief discharges",
     "https://www.csb.gov/assets/1/6/csb_eprs_alert.pdf"
    ],
    [
     "CSB recommendation status: Kuraray R6 (lower reactor design pressure)",
     "https://www.csb.gov/assets/recommendation/Status_Change_Summary_Kuraray_(Kuraray_R6)_C-AA.pdf"
    ]
   ]
  },
  {
   "id": "alert",
   "name": "CSB relief-discharge alert (four incidents)",
   "year": 2023,
   "deaths": 19,
   "injured": 207,
   "drawn": false,
   "what": "CSB grouped Kuraray (2018), DuPont La Porte (2014), Veolia West Carrollton (2009) and BP Texas City (2005): emergency relief discharges to atmosphere that reached people or ignition sources. Together they account for 19 deaths and 207 injuries.",
   "lesson": "Relief disposal belongs in the design basis. Follow good-practice guidance, challenge atmospheric discharge, and where it is used make sure the release reaches a safe place.",
   "check": "On a review, list every relief device and its disposal route as a table; atmospheric routes need a documented justification.",
   "src": [
    [
     "CSB safety alert: emergency pressure relief discharges",
     "https://www.csb.gov/assets/1/6/csb_eprs_alert.pdf"
    ]
   ]
  },
  {
   "id": "veolia",
   "name": "Veolia, West Carrollton",
   "year": 2009,
   "deaths": 0,
   "drawn": false,
   "what": "Flammable tetrahydrofuran vapour vented from relief valves to atmosphere, accumulated and exploded.",
   "lesson": "Flammable relief to atmosphere needs dispersion analysis or a closed disposal system.",
   "check": "Flammable or toxic service PSVs discharging to atmosphere: is there a recorded basis?",
   "src": [
    [
     "Inspectioneering summary of the CSB relief-discharge alert",
     "https://inspectioneering.com/news/2023-03-06/10491/csb-issues-new-safety-alert-focused-on-the-potentional-hazards-of-emergency-disc"
    ],
    [
     "CSB safety alert: emergency pressure relief discharges",
     "https://www.csb.gov/assets/1/6/csb_eprs_alert.pdf"
    ]
   ]
  },
  {
   "id": "valero",
   "name": "Valero McKee refinery (Sunray) propane fire",
   "year": 2007,
   "deaths": 0,
   "injured": 4,
   "drawn": true,
   "what": "A propane-mix control station believed to have been out of service since the early 1990s was left connected, forming a dead leg. Water leaked past a closed block valve that debris had stopped from closing fully, collected in the idle piping, froze and cracked an elbow on 10-inch liquid propane piping. CSB estimated an initial release of about 4,500 lb/min; the fire shut the refinery for about two months. CSB found that Valero had no corporate requirement for written freeze-protection programmes, and no remotely operated shut-off valves were installed in the unit.",
   "lesson": "Remove or positively blind abandoned branches and show their status on the P&ID. Show winterisation (tracing, insulation) on low points that can collect water. Provide remotely operated emergency isolation on large hydrocarbon inventories.",
   "check": "Look for branches with no flow in normal operation (spare stations, old bypasses, future connections) and ask how each is drained, protected from freezing or isolated.",
   "src": [
    [
     "CSB final report: Valero McKee (Sunray) propane fire",
     "https://www.csb.gov/assets/1/20/csbfinalreportvalerosunray.pdf?13739="
    ],
    [
     "CSB recommendation status: Valero McKee R6 (freeze protection)",
     "https://csb.gov/assets/recommendation/status_change_summary_mckee_r6.pdf"
    ]
   ]
  },
  {
   "id": "bp",
   "name": "BP Texas City refinery",
   "year": 2005,
   "deaths": 15,
   "drawn": true,
   "what": "During start-up the 170 ft raffinate splitter was filled to about 158 ft of liquid. The level transmitter only covered the bottom of the tower and was calibrated for a specific gravity of 0.8 from a 1975 data sheet; as the hot liquid (about 0.55) got lighter, it showed the level falling. A redundant high-level alarm did not sound. The relief valves discharged to a blowdown drum with an atmospheric stack; liquid overflowed the stack and the vapour cloud exploded.",
   "lesson": "Instrument range must cover credible abnormal conditions, not only normal operation. A high-high level function must be independent of the control transmitter. Relief disposal of light hydrocarbons should go to a closed system or flare, not an atmospheric blowdown stack.",
   "check": "For each level instrument, compare its range with the vessel height and the start-up and upset cases; check that LAHH/LSHH has its own tap and transmitter.",
   "src": [
    [
     "CSB final report: BP Texas City",
     "https://www.csb.gov/assets/1/20/csbfinalreportbp.pdf"
    ]
   ]
  },
  {
   "id": "capeco",
   "name": "CAPECO tank farm, Puerto Rico",
   "year": 2009,
   "deaths": 0,
   "drawn": true,
   "what": "A storage tank overflowed for about 26 minutes before the vapour ignited; the vapour cloud covered about 107 acres. According to CSB, operators relied on the tank's float-and-tape gauge (its transmitter was not sending data that night), the tank had no independent high-level alarm, and the site had a history of earlier overfills.",
   "lesson": "Overfill protection must be independent of the level gauge used for normal operation: an independent high-high level that acts automatically on the filling line (the concept in API 2350).",
   "check": "On every tank fill: normal level indication, an independent high level alarm, and an independent high-high level that closes the fill valve or stops transfer.",
   "src": [
    [
     "CSB final report: CAPECO tank farm",
     "https://www.csb.gov/assets/1/20/capeco_final_report__10.21.2015.pdf"
    ]
   ]
  },
  {
   "id": "formosa",
   "name": "Formosa Plastics, Illiopolis (VCM explosion)",
   "year": 2004,
   "deaths": 5,
   "drawn": true,
   "what": "An operator cleaning reactor D306 went instead to D310, an operating reactor in the same position in another group of four. When its bottom valve would not open because of a pressure interlock, an emergency air hose was used to bypass the interlock. Vinyl chloride was released and exploded. In 2003 an operator at the company's Baton Rouge site had opened the wrong reactor in the same way (that release did not ignite).",
   "lesson": "Interlock bypass and override hardware is a P&ID item: show it, and control it by key, lock or permit. Make similar equipment easy to tell apart.",
   "check": "Find every way an interlock can be defeated in the field (air connections, manual overrides, bypass valves) and confirm each is shown and administratively controlled.",
   "src": [
    [
     "CSB final report: Formosa Plastics, Illiopolis",
     "https://www.csb.gov/assets/1/20/formosa_il_report.pdf?13838="
    ]
   ]
  },
  {
   "id": "loylange",
   "name": "Loy-Lange Box Company",
   "year": 2017,
   "deaths": 4,
   "drawn": false,
   "what": "A semi-closed condensate receiver (CSB initial estimate: about 330 °F, 100 psig) failed at its bottom head. CSB found chronic corrosion, a poor earlier repair, no regular inspection, and that the vessel was run while known to be leaking. It was launched out of the building and through the roof of a nearby business: one employee and three members of the public died.",
   "lesson": "Condensate receivers and flash tanks are pressure vessels: show their relief protection and treat them as inspectable pressure equipment.",
   "check": "Steam and condensate systems: every receiver, flash drum and blowdown tank has a pressure rating, relief and inspection basis.",
   "src": [
    [
     "CSB investigation update: Loy-Lange Box",
     "https://www.csb.gov/update-on-the-csb-investigation-into-loy-lange-box-company-explosion/"
    ],
    [
     "CSB news release: Loy-Lange final report",
     "https://csb.gov/csb-releases-final-report-into-2017-pressure-vessel-explosion-at-loy-lange-box-company-in-st-louis-mo"
    ]
   ]
  },
  {
   "id": "mgpi",
   "name": "MGPI Processing (\"Mixed Connection, Toxic Result\")",
   "year": 2016,
   "deaths": 0,
   "drawn": false,
   "what": "A truck delivery was connected to the wrong fill line, mixing incompatible chemicals and producing a toxic gas release (CSB video).",
   "lesson": "Unloading connections need distinct, labelled and ideally physically incompatible couplings, and the P&ID should show them as separate, identified connections.",
   "check": "Tank unloading points: one connection per product, clearly tagged, with locked or keyed access where mix-ups are possible.",
   "src": [
    [
     "CSB safety videos (including \"Mixed Connection, Toxic Result\")",
     "https://www.csb.gov/videos/"
    ]
   ]
  }
 ],
 "topics": [
  {
   "id": "relief-path",
   "group": "Relief and overpressure",
   "title": "Relief paths, car seals and valves under PSVs",
   "conf": "primary",
   "points": [
    "A relief device protects only what it can \"see\". Every block valve between the protected item and its relief device can defeat the protection.",
    "API 521 treats inadvertent closure of a block valve on the outlet of an operating vessel as a credible overpressure case.",
    "Pressure-vessel codes do not allow a relief device to be isolated from the vessel unless specific administrative and design conditions are met. Where block valves are used (for example to change a PSV on line), they are car-sealed or locked open and listed on a CSO/LO register.",
    "CSB ranks the options: a dedicated relief device on each item that can be blocked in is more robust than relying on a car-sealed-open valve.",
    "Spare and standby equipment is the classic trap: the item that is not running is the one most likely to be blocked in and forgotten."
   ],
   "check": "Mark each relief device, then trace to every item it protects. Every valve in that path: CSO/LO symbol, register entry, or a separate relief.",
   "src": [
    [
     "CSB case study: Williams Geismar reboiler rupture",
     "https://www.csb.gov/assets/1/6/williams_case_study_2016-10-19.pdf"
    ]
   ]
  },
  {
   "id": "relief-dest",
   "group": "Relief and overpressure",
   "title": "Where the relief goes",
   "conf": "primary",
   "points": [
    "The P&ID must show the destination of every PSV and rupture disc outlet: flare header, closed vent system, scrubber, catch tank, or atmosphere at a safe location.",
    "Atmospheric discharge of flammable or toxic material needs a documented basis (dispersion, location away from people and ignition sources).",
    "Horizontal or downward-pointing discharges, discharges near platforms and walkways, and liquid carry-over from blowdown stacks recur in incident reports.",
    "Relief header design (back pressure, liquid knock-out) is part of the same decision."
   ],
   "check": "Make a disposal table: device tag, set pressure, destination. Question every \"to atmosphere\".",
   "src": [
    [
     "CSB safety alert: emergency pressure relief discharges",
     "https://www.csb.gov/assets/1/6/csb_eprs_alert.pdf"
    ],
    [
     "CSB news release: Kuraray final report",
     "https://www.csb.gov/csb-releases-final-report-and-incident-animation-for-kuraray-investigation-/"
    ]
   ]
  },
  {
   "id": "tube-rupture",
   "group": "Relief and overpressure",
   "title": "Exchanger tube rupture: 2/3, 10/13 and the corrected hydrotest",
   "conf": "secondary",
   "points": [
    "Older API 521 editions said a tube rupture need not be considered if the low-pressure side design pressure was at least two-thirds of the high-pressure side. That ratio reflected a hydrotest at 1.5 times design pressure.",
    "When ASME Section VIII Division 1 moved to a 1.3 times hydrotest, the equivalent ratio became 10/13 (about 0.77).",
    "Current API 521 states the principle instead: loss of containment of the low-pressure side is unlikely if its corrected hydrotest pressure is not exceeded, and this applies to the connected upstream and downstream low-pressure systems, not only the exchanger shell.",
    "Raising only the exchanger low-pressure design pressure does not protect downstream low-pressure piping and equipment.",
    "Rupture flow is conventionally taken as a full break of one tube, with flow from both ends. A liquid-full low-pressure side sees fast transients that a simple steady calculation can miss."
   ],
   "check": "For every exchanger, note the design pressure of both sides and of the systems connected to the low-pressure side; where the ratio is not met, look for relief or a rupture disc sized for the tube-rupture case.",
   "src": [
    [
     "CheCalc: heat exchanger tube rupture (secondary)",
     "https://checalc.com/tube_rupture_article.html"
    ],
    [
     "Eng-Tips discussion: two-thirds rule and tube rupture (forum)",
     "https://www.eng-tips.com/threads/heat-exchangers-tube-rupture-two-thirds-rule-and-location.299307/"
    ]
   ],
   "verify": "Concept from secondary sources; check against the purchased current API 521."
  },
  {
   "id": "thermal",
   "group": "Relief and overpressure",
   "title": "Thermal relief and blocked-in liquid",
   "conf": "primary",
   "points": [
    "A liquid-full segment that can be closed at both ends and then heated (by sun, tracing, a hot utility or the other side of an exchanger) can reach very high pressure; liquids barely compress.",
    "Such segments need a thermal relief valve (TRV/TSV) or a documented, controlled operating rule that prevents blocking in.",
    "The same physics acts inside valves: liquid trapped in the body cavity of a closed gate or ball valve can overpressure or lock it (see the valve-cavity topic)."
   ],
   "check": "Look for two valves on a liquid line with heat input between them: cooling-water sides of exchangers, traced lines, long exposed pipelines.",
   "src": [
    [
     "CSB case study: Williams Geismar reboiler rupture",
     "https://www.csb.gov/assets/1/6/williams_case_study_2016-10-19.pdf"
    ]
   ]
  },
  {
   "id": "spec-break",
   "group": "Piping classes",
   "title": "Spec breaks and pressure letdown",
   "conf": "practice",
   "points": [
    "A piping class break (spec break) is drawn where the class changes. In common practice the boundary valve and everything up to the break belong to the higher-rated class.",
    "Downstream of a control valve, pressure-reducing valve or letdown station, lower-rated piping is acceptable only if it can withstand the upstream pressure (settle-out or blocked-outlet case) or is protected by relief sized for the reducing valve failing wide open.",
    "Where full-flow relief is impractical, a high-integrity pressure protection system (HIPPS) can act as the protective barrier; it is a safety instrumented function with its own requirements.",
    "A closed block valve downstream of a letdown makes the whole segment between it and the letdown \"upstream pressure\" territory. Reviewers check the class flag on both sides of every pressure-reducing element."
   ],
   "check": "At each class break: which side is the higher class, what is the worst-case pressure on the lower side, and what protects it?",
   "src": [],
   "verify": "Company and project practice; the exact placement rule comes from the project piping-class standard, not from ASME B31.3."
  },
  {
   "id": "blowby",
   "group": "Relief and overpressure",
   "title": "Gas blowby across a level control valve",
   "conf": "practice",
   "points": [
    "If the liquid level in a high-pressure separator is lost while the level control valve is open (or fails open), gas flows through the liquid outlet into the downstream vessel.",
    "The downstream vessel or its relief must cope with that gas flow, which can be far larger than the liquid flow the valve was sized for.",
    "Typical protections: a low-low level trip that closes an independent shutdown valve, and relief on the downstream vessel sized for the blowby case."
   ],
   "check": "High-pressure to low-pressure liquid letdowns: is there an LALL/LSLL-initiated shutdown valve, and is the downstream relief sized for gas blowby?",
   "src": [],
   "verify": "Standard relief-case practice (API 521 scenario family); confirm with the purchased standard."
  },
  {
   "id": "isolation",
   "group": "Isolation",
   "title": "Isolation hierarchy (HSG253)",
   "conf": "primary",
   "points": [
    "New plant should be designed with facilities for positive isolation: complete physical separation by spade, spectacle blind or removal of a spool.",
    "Valved isolations rank below that. A proved isolation (for example two valves with a bleed between them, the bleed monitored) ranks above a single valve that cannot be proved.",
    "Isolation identifiers on valves, bleeds and spades should match the line diagrams used in isolation procedures.",
    "Long-term isolations (for example mothballed plant) should be marked on the plant P&IDs.",
    "A tight-shut-off control valve, even FCI 70-2 Class VI, is not an isolation for maintenance."
   ],
   "check": "At every equipment boundary that will be opened for maintenance: is there a blind or spool position, a bleed and a vent, and are they tagged?",
   "src": [
    [
     "HSE HSG253 The safe isolation of plant and equipment (free PDF)",
     "https://books.hse.gov.uk/gempdf/hsg253.pdf"
    ]
   ]
  },
  {
   "id": "dbb",
   "group": "Isolation",
   "title": "The DBB terminology trap: two valves or one body?",
   "conf": "secondary",
   "points": [
    "In operations and HSG253, \"double block and bleed\" means two separate valves with a bleed between them.",
    "In API 6D, a \"DBB valve\" is a single valve body with two seats and a body-cavity bleed that seals against pressure from both ends. It does not give double isolation when only one side is pressurised.",
    "DIB-1 (double isolation and bleed, type 1): both seats are bi-directional, so either can hold pressure from the cavity side. It gives true double isolation, but liquid can be trapped in the cavity, so an external cavity relief is required, especially in liquid service.",
    "DIB-2: one bi-directional seat and one self-relieving seat. The valve becomes directional, so the P&ID must show its orientation or preferred pressure side.",
    "When a specification just says \"DBB\", ask which meaning is intended."
   ],
   "check": "Find every \"DBB\" on the drawing. Is it two valves and a bleed, or a single API 6D valve? If single, is it DBB, DIB-1 or DIB-2, and is the orientation and cavity relief shown?",
   "src": [
    [
     "Valve World Americas: understanding DBB, DIB-1 and DIB-2 (trade article)",
     "https://valve-world-americas.com/understanding-dbb-dib-1-dib-2/"
    ],
    [
     "Australian Pipeline Valve: API 6D double block and bleed ball valves (vendor)",
     "https://australianpipelinevalve.com.au/the-american-petroleum-institute-api-6d-standard-double-block-and-bleed-ball-valves/"
    ]
   ],
   "verify": "Trade and vendor explanations of API 6D; the normative definitions are in the purchased API 6D."
  },
  {
   "id": "deadleg",
   "group": "Isolation",
   "title": "Dead legs, abandoned piping and freezing",
   "conf": "primary",
   "points": [
    "A dead leg is a branch with no flow in normal operation. Water and corrosion products collect there; in winter the water freezes and splits the pipe.",
    "Abandoned control stations, old bypasses and spare connections left in place are the commonest dead legs.",
    "The P&ID should show the status of such branches (removed, blinded, isolated) rather than leaving them looking live.",
    "Low points that can collect water need draining provisions and winterisation (tracing, insulation) shown on the P&ID.",
    "Large hydrocarbon inventories benefit from remotely operated emergency isolation valves (ROSOV/EIV) so a leak can be stopped without approaching it."
   ],
   "check": "Ask of every branch: does it flow in normal operation? If not, why is it still connected?",
   "src": [
    [
     "CSB final report: Valero McKee (Sunray) propane fire",
     "https://www.csb.gov/assets/1/20/csbfinalreportvalerosunray.pdf?13739="
    ]
   ]
  },
  {
   "id": "level",
   "group": "Instrumentation",
   "title": "Level range, independence and overfill",
   "conf": "primary",
   "points": [
    "A level transmitter only knows its range. A tower overfilled far above the transmitter span can read \"normal\" or even falling.",
    "Calibration depends on the density used; start-up and upset densities can differ from design.",
    "High-high level protection should have its own tap and instrument, independent of the control loop.",
    "For tanks, separate the functions: level monitoring for operation, an independent high-level alarm, and automatic overfill prevention that acts on the fill line."
   ],
   "check": "For each level instrument, write down the range against vessel height. Check that LAHH/LSHH is independent and that it actually does something (alarm and trip).",
   "src": [
    [
     "CSB final report: BP Texas City",
     "https://www.csb.gov/assets/1/20/csbfinalreportbp.pdf"
    ],
    [
     "CSB final report: CAPECO tank farm",
     "https://www.csb.gov/assets/1/20/capeco_final_report__10.21.2015.pdf"
    ]
   ]
  },
  {
   "id": "interlock",
   "group": "Instrumentation",
   "title": "Interlocks on the P&ID, and how they get defeated",
   "conf": "primary",
   "points": [
    "A P&ID shows an interlock symbolically (the interlock diamond with a number) and refers to the logic diagram or cause-and-effect chart for detail; it does not draw the logic.",
    "Anything that can bypass an interlock in the field is a P&ID item: air or hydraulic connections that can drive an actuator directly, manual overrides, maintenance bypass switches.",
    "Bypass hardware should be key-locked or permit-controlled, and its existence visible to reviewers.",
    "Identical-looking equipment in a row (reactors, tanks, pumps) needs clear, distinct identification; wrong-equipment errors recur."
   ],
   "check": "For each interlock: what would an operator have to do to defeat it, and is that path shown and controlled?",
   "src": [
    [
     "CSB final report: Formosa Plastics, Illiopolis",
     "https://www.csb.gov/assets/1/20/formosa_il_report.pdf?13838="
    ],
    [
     "PIP: P&ID and process discipline (PIC001, PIE001, PIE002)",
     "https://pip.org/disciplines/pid-and-process/"
    ]
   ]
  },
  {
   "id": "isa-traps",
   "group": "Instrumentation",
   "title": "ISA-5.1 reading traps",
   "conf": "secondary",
   "points": [
    "Letter meaning depends on position. In PDIT the D modifies the first letter: differential pressure, indicating transmitter.",
    "FQ is flow totalising (quantity), not a flow controller.",
    "KY is a time- or schedule-based relay or compute function; UY is a multivariable relay or compute function.",
    "XV and HV are named from the initiating variable (X unclassified, H hand). SDV, ESDV and BDV are company or NORSOK-style names, not ISA first-letter logic.",
    "Safety instrumented system components are distinguished with the letter Z as a variable modifier in the 2022 edition (for example LZT, a level transmitter in a safety instrumented function). S stays reserved for self-acting safety devices such as PSVs and is not used for SIS components; a bare TZ still reads as a temperature actuator.",
    "The 2022 revision corrected two binary logic symbols so the diamond reads AND and OR. The 2022 and 2024 editions reorganised and corrected the standard but did not change the identification rules, so a mixed-edition drawing set tags instruments the same way.",
    "ISA-5.1-2024 is titled \"Instrumentation and Control Symbols and Identification\"; guideline material moved to technical reports ISA-TR5.1.02 and TR5.1.03."
   ],
   "check": "Decode every tag in a review aloud. Anything that does not decode with the project legend is a query, not a guess.",
   "src": [
    [
     "Automation.com: ISA-5.1 symbols standard updated (2022)",
     "https://www.automation.com/en-us/articles/august-2022/isa-symbols-standard-isa-5-1-updated"
    ],
    [
     "ANSI webstore: ANSI/ISA-5.1-2022 record",
     "https://webstore.ansi.org/standards/isa/ansiisa2022"
    ]
   ]
  },
  {
   "id": "sealplans",
   "group": "Rotating equipment",
   "title": "Pump seal plans (API 682) on the P&ID",
   "conf": "secondary",
   "points": [
    "Plan 11: flush from pump discharge through an orifice to the seal chamber; the default for clean service.",
    "Plan 23: closed loop circulated by a pumping ring through a seal cooler; hot services such as boiler feed water.",
    "Plan 52: unpressurised buffer fluid for a dual seal (Arrangement 2), reservoir vented to vapour recovery.",
    "Plans 53A, 53B and 53C: pressurised barrier fluid above seal-chamber pressure (Arrangement 3). 53A pressurises the reservoir directly with nitrogen; 53B uses a bladder accumulator; 53C uses a piston accumulator that follows seal-chamber pressure. Vendors commonly limit 53A to modest pressures because gas dissolves into the barrier fluid.",
    "Plan 54: external circulating barrier system. Plan 62: external quench (steam, water or nitrogen) on the atmospheric side. Plan 65: leakage collection with level or flow detection and alarm.",
    "Most P&IDs show the plan number with a reference to the seal-system drawing, plus the interface connections and alarms (reservoir level and pressure).",
    "Secondary websites contradict each other on some plans; check against API 682 or seal manufacturers."
   ],
   "check": "Each pump: seal plan number shown, reservoir alarms shown for 52/53, and where leakage goes.",
   "src": [
    [
     "John Crane: API 682 piping plans (OEM)",
     "https://www.johncrane.com/en/api-682/piping-plans"
    ]
   ]
  },
  {
   "id": "cavity",
   "group": "Valves",
   "title": "Pressure locking, thermal binding and valve cavities",
   "conf": "primary",
   "points": [
    "Pressure locking: fluid trapped in the bonnet or body cavity of a closed gate valve is heated or pressurised so the disc cannot be unseated.",
    "Thermal binding: a wedge closed hot is gripped by the seats as the body cools.",
    "The US NRC required nuclear plants to screen safety-related power-operated gate valves for both (Generic Letter 95-07).",
    "Typical fixes are a bonnet-to-upstream equalising line or a hole drilled in the upstream disc. Both make the valve directional, so the P&ID must show the orientation and any equalising line.",
    "Ball valves trap liquid in the cavity too: self-relieving seats or a cavity relief valve are used. A DIB-1 valve in liquid service needs external cavity relief."
   ],
   "check": "Gate valves in hot or liquid service that must open reliably, and DIB ball valves: is directionality or cavity relief shown?",
   "src": [
    [
     "US NRC Generic Letter 95-07 documents (pressure locking and thermal binding)",
     "https://www.nrc.gov/docs/ML1004/ML100471516.pdf"
    ],
    [
     "Valve World Americas: understanding DBB, DIB-1 and DIB-2 (trade article)",
     "https://valve-world-americas.com/understanding-dbb-dib-1-dib-2/"
    ]
   ]
  },
  {
   "id": "b313cat",
   "group": "Piping classes",
   "title": "ASME B31.3 fluid service categories",
   "conf": "secondary",
   "points": [
    "The owner assigns the fluid service; it drives the piping class and is usually recorded in the line list or class index rather than drawn.",
    "Category D: non-flammable, non-toxic, not damaging to human tissue, with low design pressure (up to 150 psig, 1035 kPa) and moderate design temperature (about −29 to 186 °C).",
    "Category M: fluids where a single exposure to a very small quantity can cause serious irreversible harm. Extra examination and a sensitive leak test apply.",
    "High Pressure: designated by the owner to use the high-pressure chapter; generally beyond the Class 2500 ratings.",
    "Severe cyclic conditions: high displacement stress combined with many cycles; leads to more examination of welds.",
    "Normal fluid service is the default. Category M and severe cyclic lines usually get their own piping classes."
   ],
   "check": "Toxic services: is the line in a Category M class, and is that visible in the line list?",
   "src": [
    [
     "ISPE glossary: fluid service categories and Category D limits (secondary)",
     "https://ispe.org/index.php/glossary/f?page=7"
    ],
    [
     "Little P.Eng.: ASME B31.3 fluid service, owner selects the category (secondary)",
     "https://www.littlepeng.com/single-post/2017/07/10/ASME-B313-Fluid-Service"
    ],
    [
     "LANL engineering standards: B31.3 reference section (secondary)",
     "https://engstandards.lanl.gov/esm/pressure_safety/Section%20REF-3-R0.pdf"
    ]
   ],
   "verify": "Paraphrased from course notes; values and definitions must be confirmed in the purchased B31.3 edition."
  },
  {
   "id": "valvespecs",
   "group": "Valves",
   "title": "Valve requirements that show up as notes",
   "conf": "concept",
   "points": [
    "Sour service (NACE MR0175 / ISO 15156) limits materials and hardness; on a P&ID it usually appears as a sour or NACE note in the piping class.",
    "Fire-tested (\"fire-safe\") valves are qualified to API 607 or API 6FA; required for hydrocarbon isolation in many specifications.",
    "Fugitive-emission qualification (ISO 15848-1/-2, API 624 for rising-stem valves, API 641 for quarter-turn valves) is a specification requirement, not a symbol.",
    "Control valve seat leakage classes (ANSI/FCI 70-2, Class II to VI): Class VI is the soft-seated, bubble-tight class. It is still not a maintenance isolation.",
    "ASME B16.34 Standard Class vs Special Class: Special Class requires additional examination and allows higher ratings.",
    "Hydrotest pressure (typically 1.5 times design, temperature-corrected, under B31.3) can exceed a flange or valve rating; test blinds and test limits must be planned.",
    "Bolted joint assembly (ASME PCC-1) and repair of pressure equipment (PCC-2) are maintenance-side standards that reference the same flanged joints."
   ],
   "check": "Read the valve and class notes: sour, fire-tested, fugitive-emission class, leakage class. They change what can be bought.",
   "src": [],
   "verify": "Concept summary only; consult the standards."
  },
  {
   "id": "hydraulics",
   "group": "Valves",
   "title": "Flashing, cavitation, check-valve slam and surge",
   "conf": "concept",
   "points": [
    "Flashing: liquid pressure falls below vapour pressure across a valve and stays there; outlet is two-phase. Cavitation: vapour bubbles form and then collapse as pressure recovers, eroding trim and body.",
    "On the P&ID these appear indirectly: anti-cavitation trim or a downstream expansion noted on the control-valve data sheet, a hardened trim note, a larger outlet line.",
    "Check-valve slam happens when reverse flow builds before the disc closes. Non-slam designs (spring-assisted, nozzle or dual-plate) are chosen in the valve specification.",
    "Long liquid lines need surge analysis; results show up as surge vessels, slow-closing actuators or closing-time notes on shutdown valves."
   ],
   "check": "Long liquid pipelines and pump discharges: any surge protection or closing-time requirements noted?",
   "src": [],
   "verify": "Concept summary (valve-selection literature)."
  },
  {
   "id": "connections",
   "group": "Operations",
   "title": "Unloading connections and look-alike equipment",
   "conf": "primary",
   "points": [
    "Chemical unloading points need one dedicated, labelled connection per product, ideally with couplings that physically cannot be mated with the wrong hose.",
    "The P&ID should show them as separate, tagged connections, with locks or keyed access where mix-ups are possible.",
    "The same principle applies to rows of identical equipment: distinct tags and field identification reduce wrong-item errors."
   ],
   "check": "At each unloading or transfer point: could the wrong product reach this line?",
   "src": [
    [
     "CSB safety videos (including \"Mixed Connection, Toxic Result\")",
     "https://www.csb.gov/videos/"
    ],
    [
     "CSB final report: Formosa Plastics, Illiopolis",
     "https://www.csb.gov/assets/1/20/formosa_il_report.pdf?13838="
    ]
   ]
  },
  {
   "id": "format",
   "group": "Drafting",
   "title": "Drafting conventions behind a readable P&ID",
   "conf": "secondary",
   "points": [
    "PIP PIC001 sets out documentation criteria for P&IDs. Earlier editions specified 22 × 34 in sheets, heavier primary process lines, minimum spacing between lines, few dog-legs, and flow arrows at corners and intersections.",
    "Later editions frame the P&ID as a life-cycle document that balances completeness against legibility: details held elsewhere are left off (for example, valve sizes only where they cannot be inferred).",
    "PIC001 was revised in May 2026 to apply to hygienic industries (pharmaceutical, food and beverage) as well.",
    "Companion practices: PIE001 for PFDs and block flow diagrams, PIE002 for document mark-up and drawing management of change (clouds, holds, revision triangles).",
    "Norwegian practice (NORSOK I-005) puts control and safety logic on System Control Diagrams, so a NORSOK P&ID can look under-instrumented to an ISA-trained reader."
   ],
   "check": "Can a reader find every detail the P&ID deliberately omits (logic, sizes, seal systems, vendor internals) through a reference on the sheet?",
   "src": [
    [
     "PIP: P&ID and process discipline (PIC001, PIE001, PIE002)",
     "https://pip.org/disciplines/pid-and-process/"
    ],
    [
     "PIP PIC001:2026 listing (current edition, May 2026)",
     "https://shop.standards.ie/en-ie/standards/pip-pic001-2026-919808_saig_pip_pip_4019546/"
    ],
    [
     "Standards Norway: NORSOK",
     "https://standard.no/en/sectors/petroleum/norsok/"
    ]
   ]
  }
 ],
 "traps": [
  [
   "A specification says \"DBB valve\" for a pipeline isolation. What should you ask?",
   [
    "Nothing: DBB always means two valves and a bleed",
    "Whether it means two separate valves with a bleed, or a single API 6D valve body (and if so, DBB, DIB-1 or DIB-2)",
    "Whether the valve is fire-safe",
    "Which actuator it has"
   ],
   1,
   "In operations DBB means two valves and a bleed; in API 6D it can mean one body with two seats. A single-body DBB does not give double isolation with pressure on one side only."
  ],
  [
   "A DIB-2 ball valve is installed in a liquid line. What must the P&ID make clear?",
   [
    "Its colour",
    "Its orientation or preferred pressure side",
    "That it can throttle",
    "Nothing, it is symmetrical"
   ],
   1,
   "DIB-2 has one self-relieving seat, so it is directional."
  ],
  [
   "A PSV can be isolated from the vessel it protects by a block valve. Which statement is right?",
   [
    "That is always forbidden",
    "Allowed only under specific code conditions, with the valve car-sealed or locked open and registered; a dedicated PSV on each item is more robust",
    "Allowed if the valve is a gate valve",
    "Allowed if the operator is trained"
   ],
   1,
   "Codes allow it only under defined administrative and design conditions; CSB ranks a dedicated relief above relying on a car seal."
  ],
  [
   "A tag reads PDIT. What is it?",
   [
    "Pressure, differential indicator, temperature",
    "Differential pressure indicating transmitter",
    "Pressure display and interlock transmitter",
    "A pressure detector"
   ],
   1,
   "D after P modifies the first letter: differential pressure; I and T are readout and function letters."
  ],
  [
   "FQ on a P&ID most likely means…",
   [
    "Flow quality analyser",
    "Flow totaliser (quantity)",
    "Frequency controller",
    "Flow quick-close valve"
   ],
   1,
   "Q as a modifier means integrate or totalise."
  ],
  [
   "Which letter distinguishes an SIS function in the ISA-5.1-2022 identification tables?",
   [
    "S",
    "Z",
    "X",
    "E"
   ],
   1,
   "In the 2022 edition Z after the first letter marks SIS components (for example LZT); S is reserved for self-acting safety devices such as PSVs."
  ],
  [
   "A Class VI control valve is fully closed. Is it a maintenance isolation?",
   [
    "Yes, Class VI is bubble-tight",
    "No: a control valve is not an isolation for maintenance; use proper isolation (blinds, block valves, bleeds)",
    "Yes if it fails closed",
    "Only for water"
   ],
   1,
   "Leakage class describes control-valve seat tightness, not isolation for opening equipment."
  ],
  [
   "An exchanger LP side design pressure is raised to meet the 10/13 ratio. Is tube rupture now covered?",
   [
    "Yes",
    "Only if the connected LP upstream and downstream systems are also protected",
    "Only for gas",
    "Only if the tubes are stainless"
   ],
   1,
   "Current API 521 applies the principle to the whole LP system, not just the shell."
  ],
  [
   "What does a car seal (CSO) provide?",
   [
    "An engineered barrier that cannot fail",
    "An administrative safeguard that depends on procedures being followed",
    "Overpressure protection",
    "A fire-safe rating"
   ],
   1,
   "Car seals show and control a required position; they depend on people."
  ],
  [
   "Why is a gate valve with a drilled upstream disc a P&ID issue?",
   [
    "It changes the valve size",
    "It makes the valve directional, so its orientation must be shown",
    "It needs a bigger actuator",
    "It is not, the change is internal only"
   ],
   1,
   "Pressure-locking fixes (drilled disc, equalising line) make the valve one-way for sealing."
  ]
 ],
 "packages": [
  {
   "id": "pump",
   "name": "Centrifugal pump",
   "eq": "centrifugal-pump",
   "items": [
    [
     "Suction block valve",
     ""
    ],
    [
     "Suction strainer: temporary cone (commissioning, removal noted) or permanent",
     ""
    ],
    [
     "Suction pressure gauge",
     ""
    ],
    [
     "Discharge check valve upstream of the discharge block valve",
     ""
    ],
    [
     "Discharge pressure gauge",
     ""
    ],
    [
     "Minimum-flow recirculation (orifice, control valve or automatic recirculation valve) returned to the suction vessel, not the suction line",
     ""
    ],
    [
     "Casing vent and drain",
     ""
    ],
    [
     "Warm-up bypass around the discharge check valve for hot standby pumps",
     ""
    ],
    [
     "Seal plan number and seal-system reference; reservoir alarms for Plans 52/53",
     "API 682"
    ],
    [
     "Class break at the discharge block valve; suction piping rated for settle-out or protected",
     "Spec breaks"
    ],
    [
     "Motor, local start/stop and running indication as required",
     ""
    ]
   ]
  },
  {
   "id": "recip",
   "name": "Reciprocating compressor",
   "eq": "compressor",
   "items": [
    [
     "Suction knock-out drum with high-high level trip",
     ""
    ],
    [
     "Suction and discharge pulsation dampeners (bottles)",
     ""
    ],
    [
     "Relief valve on each stage discharge (positive displacement machine dead-heads against a closed valve)",
     ""
    ],
    [
     "Discharge check valve",
     ""
    ],
    [
     "Capacity control: unloaders, clearance pockets or recycle",
     ""
    ],
    [
     "Distance-piece and packing vents routed to a safe location",
     "CSB relief alert"
    ],
    [
     "Inter-stage coolers and separators with drains",
     ""
    ]
   ]
  },
  {
   "id": "hx",
   "name": "Shell-and-tube exchanger",
   "eq": "heat-exchanger",
   "items": [
    [
     "Tube-rupture assessment recorded (ratio or corrected-hydrotest basis, including the LP system)",
     "Tube rupture"
    ],
    [
     "Thermal relief on any side that can be blocked in and heated",
     "Williams"
    ],
    [
     "Vents and drains on both sides",
     ""
    ],
    [
     "Isolation on both sides for maintenance, with bleeds",
     "HSG253"
    ],
    [
     "Bypass shown together with its isolation where used",
     ""
    ],
    [
     "Temperature indication on inlets and outlets as needed for monitoring",
     ""
    ]
   ]
  },
  {
   "id": "column",
   "name": "Distillation column with reboiler, condenser and reflux drum",
   "eq": "column",
   "items": [
    [
     "Relief that cannot be isolated from any reboiler, or relief on each reboiler",
     "Williams"
    ],
    [
     "Level instrument ranges cover abnormal fill, not only normal level",
     "BP Texas City"
    ],
    [
     "Independent high-high level on the column bottom",
     "BP Texas City"
    ],
    [
     "Relief disposal to flare or closed system, not an atmospheric blowdown stack for light hydrocarbons",
     "BP Texas City"
    ],
    [
     "Reflux drum pressure control or blanketing",
     ""
    ],
    [
     "Reflux and product flow control, reboiler heat-input control",
     ""
    ]
   ]
  },
  {
   "id": "heater",
   "name": "Fired heater",
   "eq": "fired-heater",
   "items": [
    [
     "Flow measurement on each pass with low-flow trip",
     ""
    ],
    [
     "Fuel gas double block and vent on the burner header; burner management logic by reference",
     ""
    ],
    [
     "Snuffing steam",
     ""
    ],
    [
     "Firebox purge provisions",
     ""
    ],
    [
     "Stack damper and its position",
     ""
    ],
    [
     "Combustion analysers (oxygen, combustibles)",
     ""
    ]
   ],
   "verify": true
  },
  {
   "id": "tank",
   "name": "Atmospheric storage tank",
   "eq": "storage-tank",
   "items": [
    [
     "Level gauge for operation",
     ""
    ],
    [
     "Independent high level alarm",
     "CAPECO"
    ],
    [
     "Independent high-high level with automatic overfill prevention on the fill line",
     "CAPECO"
    ],
    [
     "Normal venting (pressure/vacuum breather) and emergency venting per API 2000",
     ""
    ],
    [
     "Flame arrestors where required",
     ""
    ],
    [
     "Nitrogen blanketing regulator where blanketed",
     ""
    ],
    [
     "Each fill or unloading connection distinct and tagged",
     "MGPI"
    ]
   ]
  },
  {
   "id": "sep",
   "name": "Separator or knock-out drum",
   "eq": "separator",
   "items": [
    [
     "Level control with gas-blowby assessment for the downstream system",
     "Blowby"
    ],
    [
     "Independent LAHH and LALL to the safety system",
     ""
    ],
    [
     "Relief to flare or closed system",
     ""
    ],
    [
     "Drains with double valves on hazardous service",
     ""
    ],
    [
     "Pressure control on the gas outlet",
     ""
    ]
   ]
  },
  {
   "id": "steam",
   "name": "Steam and condensate",
   "eq": null,
   "items": [
    [
     "Steam traps with strainers, isolation and test or bypass arrangements",
     ""
    ],
    [
     "Drip legs at low points and ends of headers",
     ""
    ],
    [
     "Condensate receivers and flash drums treated as pressure vessels, with relief",
     "Loy-Lange"
    ],
    [
     "Dead legs on infrequently used steam or water lines removed or winterised",
     "Valero"
    ],
    [
     "Pressure-reducing stations protected by relief sized for regulator failure",
     "Spec breaks"
    ]
   ]
  }
 ],
 "editions": [
  [
   "ANSI/ISA-5.1",
   "2009 → 2022 (corrections, new symbols, corrected AND/OR logic diamonds) → 2024 (retitled \"Instrumentation and Control Symbols and Identification\"; guidelines moved to ISA-TR5.1.02 and TR5.1.03)",
   "Identification rules unchanged; the sheet legend still governs."
  ],
  [
   "API 521 tube rupture",
   "2/3 rule (1.5× hydrotest era) → 10/13 rule (1.3× hydrotest) → principle based on the LP system corrected hydrotest pressure",
   "Check which edition a project design basis cites."
  ],
  [
   "PIP PIC001",
   "June 2023 edition now historical → May 2026 edition adds hygienic industries (pharmaceutical, food and beverage)",
   "Paid PIP practice."
  ],
  [
   "DEXPI",
   "Specification 1.0 (2016) → DEXPI 2.0 (October 2025, with P&ID specification 1.4) → 2.0.1 (September 2026)",
   "Free under CC BY 4.0; includes a reference P&ID."
  ],
  [
   "HSE HSG253",
   "2nd edition, 2006",
   "Free from HSE."
  ],
  [
   "NORSOK",
   "Z-DP-002 coding system (Rev. 3, 1996), I-005 System Control Diagram, L-001 piping and valves, P-002 process design, Z-004/Z-005 CAD",
   "Paid from Standards Norway; a free overview poster exists."
  ]
 ],
 "symsys": [
  [
   "ANSI/ISA-5.1",
   "USA and widely worldwide",
   "Instrument identification letters, bubbles, signal lines, functions",
   "Does not define equipment symbols; PIP or company legends do."
  ],
  [
   "ISO 10628-1 / -2",
   "International",
   "-1: diagram types and content; -2: equipment, valve and piping symbols with registration numbers",
   "No instrument tagging method."
  ],
  [
   "ISO 14617-5 / -6",
   "International",
   "Measurement and control device and function symbols",
   "Used with ISO 10628 in European practice."
  ],
  [
   "IEC 62424",
   "Europe",
   "Process control engineering (PCE) requests; drawn as ovals rather than ISA circles",
   "Also the basis for data exchange."
  ],
  [
   "DIN 28004 / DIN 19227",
   "Germany (legacy)",
   "Former flow-diagram symbols and instrument letters, superseded by DIN EN ISO 10628",
   "Brownfield German drawings still use them: read the legend."
  ],
  [
   "NORSOK I-005, Z-DP-002",
   "Norway",
   "Control and safety logic on System Control Diagrams; NORSOK tag coding",
   "P&IDs look lighter on instrumentation."
  ],
  [
   "PIP PIC001",
   "USA (member companies)",
   "P&ID content and format criteria; uses ISA symbols by agreement",
   "Paid."
  ],
  [
   "Company legends (Shell DEP, Saudi Aramco and others)",
   "Company",
   "Own symbol and tagging rules",
   "Proprietary: learn them from the project legend sheet, not from copies circulating online."
  ]
 ],
 "symdiff": [
  "Gate valve: ISO 10628-2 style draws a bar in the valve body where ISA-style legends show plain triangles.",
  "Check valve: ISO-style legends mark the direction with a dot or variant shape; ISA-style legends often use a filled triangle or arrow.",
  "Control valve: ISO-style shows an arrow through the body; ISA-style shows a body with an actuator symbol on top.",
  "Pumps: ISO-style is a circle with a chevron; legacy and company styles differ.",
  "Instruments: IEC 62424 requests are ovals; ISA instruments are circles with location bars."
 ],
 "books": [
  [
   "Piping and Instrumentation Diagram Development",
   "Moe Toghraei",
   "Wiley / AIChE, 2019",
   "The only book that teaches how a P&ID is developed step by step: why each valve and instrument is there.",
   null,
   "https://www.wiley.com/en-us/Piping+and+Instrumentation+Diagram+Development-p-9781119329336"
  ],
  [
   "Chemical Engineering Design (3rd ed.)",
   "Towler and Sinnott",
   "Elsevier, 2021",
   "Design basis around the P&ID: relief, control structures, codes.",
   null,
   "https://shop.elsevier.com/books/chemical-engineering-design/towler/978-0-12-821179-3"
  ],
  [
   "Process Plant Layout and Piping Design",
   "Bausbacher and Hunt",
   "Prentice Hall, 1993",
   "How a P&ID becomes a layout: pumps, exchangers, columns, racks.",
   null,
   "https://openlibrary.org/books/OL18010892M/Process_plant_layout_and_piping_design"
  ],
  [
   "Piping Design for Process Plants",
   "Howard F. Rase",
   "Wiley 1963; Krieger reprint 1990",
   "Classic reasoning behind piping arrangements (codes dated).",
   null,
   null
  ],
  [
   "Piping Handbook (7th ed.)",
   "Mohinder Nayyar (ed.)",
   "McGraw-Hill, 2000",
   "Encyclopaedic reference: materials, codes, valves, supports.",
   null,
   "https://www.accessengineeringlibrary.com/content/book/9780070471061"
  ],
  [
   "Valve Selection Handbook (5th ed.)",
   "Smith and Zappe",
   "Gulf / Elsevier, 2004",
   "Valve types, sealing, check-valve behaviour, selection logic.",
   null,
   "https://www.sciencedirect.com/book/9780750677172/valve-selection-handbook"
  ],
  [
   "Lees' Loss Prevention in the Process Industries (4th ed.)",
   "Mannan (ed.)",
   "Butterworth-Heinemann, 2012",
   "Hazards and relief reference (a 5th edition is in preparation).",
   null,
   "https://www.sciencedirect.com/book/9780123971890/lees-loss-prevention-in-the-process-industries"
  ],
  [
   "What Went Wrong? (6th ed.)",
   "Kletz and Amyotte",
   "Butterworth-Heinemann, 2019",
   "Case histories that map directly to P&ID review questions.",
   null,
   "https://books.google.com/books/about/What_Went_Wrong.html?id=zvabDwAAQBAJ"
  ],
  [
   "Distillation Troubleshooting",
   "Henry Kister",
   "Wiley-AIChE, 2006",
   "Over a thousand case histories of column, reboiler and condenser failures.",
   null,
   "https://aiche.org/publications/books/distillation-troubleshooting"
  ],
  [
   "Facility Piping Systems Handbook (3rd ed.)",
   "Michael Frankel",
   "McGraw-Hill, 2010",
   "Utility, steam and condensate and building piping systems.",
   null,
   "https://www.mheducation.com/highered/mhp/product/facility-piping-systems-handbook.html"
  ]
 ],
 "free": [
  [
   "HSG253 The safe isolation of plant and equipment",
   "UK HSE, 2nd ed. 2006",
   "Isolation hierarchy and isolation on P&IDs",
   "https://books.hse.gov.uk/gempdf/hsg253.pdf"
  ],
  [
   "CSB investigation reports and videos",
   "US Chemical Safety Board",
   "Real incidents with P&ID-level causes",
   "https://www.csb.gov/videos/"
  ],
  [
   "OSHA 29 CFR 1910.119 Process Safety Management",
   "US OSHA",
   "Process safety information requirements that P&IDs feed",
   "https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.119"
  ],
  [
   "OSHA process safety publications (including OSHA 3132)",
   "US OSHA",
   "PSM booklet and compliance guidance",
   "https://www.osha.gov/publications/bytopic/process-safety-management-(psm)"
  ],
  [
   "CCPS Process Safety Beacon",
   "AIChE CCPS",
   "Monthly one-page incident lessons",
   "https://ccps.aiche.org/process-safety-beacon"
  ],
  [
   "DEXPI Specification 2.0.1 and Reference P&ID",
   "DEXPI, 2026, CC BY 4.0",
   "P&ID information model and a legal sample drawing",
   "https://dexpi.org/specifications/"
  ],
  [
   "Chemical Process Dynamics and Controls, chapter 4 (P&IDs)",
   "University of Michigan / LibreTexts",
   "Control placement, common pitfalls, safety features",
   "https://eng.libretexts.org/Bookshelves/Industrial_and_Systems_Engineering/Chemical_Process_Dynamics_and_Controls_(Woolf)/04%3A_Piping_and_Instrumentation_Diagrams/4.03%3A_Piping_and_Instrumentation_Diagrams-_Location_of_Controls_and_Standard_Control_Structures"
  ],
  [
   "Chemical Process Dynamics and Controls (full PDF)",
   "University of Michigan Open",
   "The whole open textbook",
   "https://open.umich.edu/sites/default/files/downloads/chemical_process_dynamics_and_controls-book_1.pdf"
  ],
  [
   "Process Control by Design (10.492-1)",
   "MIT OpenCourseWare, CC BY-NC-SA",
   "Control-structure exercises",
   "https://ocw.mit.edu/courses/10-492-1-integrated-chemical-engineering-topics-i-process-control-by-design-fall-2004/"
  ],
  [
   "NRC Generic Letter 95-07 documents",
   "US NRC",
   "Pressure locking and thermal binding of gate valves",
   "https://www.nrc.gov/docs/ML1004/ML100471516.pdf"
  ],
  [
   "NORSOK standards overview poster",
   "Standards Norway",
   "Map of the NORSOK standards (the standards themselves are paid)",
   "https://test.standard.no/globalassets/fagomrader-sektorer/petroleum/norsok-standards-plansje-a2---april-2024.pdf"
  ]
 ]
};
(() => { const P = A.data.piping; if (P && P.codes) A.data.fieldGuide.codesAdd = [["ASME B16.10", "check current edition", "Face-to-face and end-to-end dimensions of valves", "Valve installation lengths", "Not on the P&ID; matters when a valve type is changed in an existing line."], ["ASME B16.21", "check current edition", "Nonmetallic flat gaskets for pipe flanges", "Dimensions of nonmetallic gaskets", "Gasket type is set by the piping class."], ["ASME B16.36", "check current edition", "Orifice flanges", "Flanges with pressure taps for orifice plates", "Behind the FE orifice-plate symbol."], ["ASME B31J", "check current edition", "Stress intensification and flexibility factors", "Factors for piping flexibility analysis", "Stress analysis, not drawn."], ["ASME B31T", "check current edition", "Toughness requirements for piping", "Low-temperature toughness rules", "Behind low-temperature piping classes."], ["ASME PCC-1", "check current edition", "Pressure boundary bolted flange joint assembly", "Assembly of bolted flanged joints", "Maintenance and construction practice."], ["ASME PCC-2", "check current edition", "Repair of pressure equipment and piping", "Repair methods", "Maintenance practice."], ["API 570", "check current edition", "Piping inspection code", "In-service inspection, repair and alteration of piping", "Inspection circuits often follow P&ID line numbers."], ["API 682", "check current edition", "Pump shaft sealing systems", "Mechanical seals and seal piping plans", "Seal plan numbers on pump P&IDs."], ["API 607 / API 6FA", "check current edition", "Fire testing of valves", "Fire-type testing of quarter-turn and other valves", "Fire-tested requirement in valve specifications."], ["API 624 / API 641", "check current edition", "Fugitive emission testing of valves", "Type testing of rising-stem (624) and quarter-turn (641) valves", "Valve specification requirement."], ["ISO 15848-1 / -2", "check current edition", "Industrial valves: measurement, test and qualification of fugitive emissions", "Emission classes and production testing", "Valve specification requirement."], ["ANSI/FCI 70-2", "check current edition", "Control valve seat leakage", "Leakage classes II to VI", "Control valve data sheets."], ["NACE MR0175 / ISO 15156", "check current edition", "Materials for use in H2S-containing environments", "Sour-service material requirements", "Sour or NACE notes in piping classes."], ["API 2350", "check current edition", "Overfill prevention for storage tanks", "Overfill prevention systems", "Tank level instrumentation and high-high level trips."], ["ISO 14617", "check current edition", "Graphical symbols for diagrams", "Symbol library including measurement and control", "European instrument symbols."], ["IEC 62424", "check current edition", "Representation of process control engineering requests", "PCE requests on P&IDs and data exchange", "Oval PCE symbols in European practice."], ["PIP PIC001", "May 2026", "Piping and instrumentation diagram documentation criteria", "P&ID content and format", "Directly governs P&ID content in member companies."], ["HSE HSG253", "2nd ed., 2006", "The safe isolation of plant and equipment", "Isolation principles and hierarchy", "Blinds, bleeds and isolation facilities shown on P&IDs."], ["OSHA 29 CFR 1910.119", "current regulation", "Process safety management of highly hazardous chemicals", "Requires process safety information including P&IDs", "Keeps P&IDs accurate and up to date under MOC."], ["DEXPI", "2.0.1, September 2026", "Data exchange in the process industry", "Vendor-neutral P&ID information model (XML)", "Machine-readable P&IDs."]];
 const ab = [["DIB-1", "Double isolation and bleed, type 1 (both seats bi-directional)", "valve", "API 6D term; needs cavity relief in liquid service"], ["DIB-2", "Double isolation and bleed, type 2 (one bi-directional and one self-relieving seat)", "valve", "Directional valve"], ["ROSOV", "Remotely operated shut-off valve", "valve", ""], ["EIV", "Emergency isolation valve", "valve", ""], ["HIPPS", "High-integrity pressure protection system", "safety", "A safety instrumented function used where full-flow relief is impractical"], ["SCD", "System control diagram", "doc", "NORSOK I-005"], ["PCE", "Process control engineering (request)", "inst", "IEC 62424"], ["BMS", "Burner management system", "safety", ""], ["LAHH", "Level alarm high-high", "inst", ""], ["LALL", "Level alarm low-low", "inst", ""], ["PSI", "Process safety information (also: pounds per square inch)", "safety", "OSHA PSM term"], ["PSM", "Process safety management", "safety", "OSHA 29 CFR 1910.119"], ["CSB", "US Chemical Safety and Hazard Investigation Board", "safety", ""], ["HSE", "Health and Safety Executive (UK) (also: health, safety and environment)", "safety", ""], ["KO", "Knock-out (drum)", "eq", ""], ["FCI", "Fluid Controls Institute", "valve", "FCI 70-2 leakage classes"], ["TRV", "Thermal relief valve", "valve", "Also TSV"], ["ARC", "Automatic recirculation (valve)", "valve", "Pump minimum flow"], ["PIC001", "PIP P&ID documentation criteria", "doc", ""], ["DEXPI", "Data exchange in the process industry", "doc", ""]];
 if (A.data.abbr) { const have = new Set(A.data.abbr.map(a => a[0])); ab.forEach(a => { if (!have.has(a[0])) A.data.abbr.push(a[3] ? a : a.slice(0, 3)); }); }
 if (P && P.codes) { const have = new Set(P.codes.map(c => c[0])); A.data.fieldGuide.codesAdd.forEach(c => { if (!have.has(c[0])) P.codes.push(c); }); }
})();
