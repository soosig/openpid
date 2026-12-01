/* Converted from the original OpenPID data/linenumbers.js into an ES module. */
import { A } from '../engine/kernel.js';
/* Line numbers (line designations): formats, field meanings, service and insulation codes, piping class schemes, numbering rules,
   worked examples and a quiz. Original wording summarising public industry guidance (sources listed in A.data.lineNumbers.sources).
   Codes are common practice, not a standard: every project defines its own. */
A.data.lineNumbers = {
 "formats": [
  {
   "id": "common",
   "name": "Size – service – sequence – class – insulation – tracing",
   "sep": "-",
   "fields": [
    "size",
    "service",
    "seq",
    "cls",
    "ins",
    "trace"
   ],
   "example": "6\"-P-1001-B1A-H-ST",
   "note": "The structure most often quoted in industry guidance. Insulation and tracing fields appear only when the line needs them.",
   "src": [
    [
     "Project Materials: what is a line designation",
     "https://blog.projectmaterials.com/quick-answers/epc/what-is-line-designation/"
    ],
    [
     "AIChE presentation \"The Art of the P&ID\" (Ford, Bacon & Davis)",
     "https://www.aiche.org/sites/default/files/community/262801/aiche-community-site-event/514546/artofthepid-aiche-rbt11-15-19.pdf"
    ]
   ]
  },
  {
   "id": "area-in-seq",
   "name": "Size – service – area + number – class – insulation and thickness",
   "sep": "-",
   "fields": [
    "size",
    "service",
    "areaseq",
    "cls",
    "insthk"
   ],
   "example": "24-PG-30123-D1A-P1",
   "note": "A textbook-style format: the first digits of the number give the plant area or system (here 30), and the insulation field carries a type letter and a thickness (P1: personnel protection, 1 inch).",
   "src": []
  },
  {
   "id": "area-prefix",
   "name": "Area – size – service – sequence – class – insulation",
   "sep": "-",
   "fields": [
    "area",
    "size",
    "service",
    "seq",
    "cls",
    "ins"
   ],
   "example": "20-6\"-HC-1001-BC1-H",
   "note": "Some owners lead with the plant area or unit, so the same sequence number can be reused in different areas.",
   "src": []
  },
  {
   "id": "service-first",
   "name": "Service – sequence – size – class",
   "sep": "-",
   "fields": [
    "service",
    "seq",
    "size",
    "cls"
   ],
   "example": "P-1001-6\"-A1A",
   "note": "Not every company leads with the size. When a format looks unfamiliar, find the field that is a pipe size and the field that matches the piping class index.",
   "src": []
  },
  {
   "id": "custom",
   "name": "Custom format (build your own)",
   "sep": "-",
   "fields": [
    "size",
    "service",
    "seq",
    "cls",
    "ins"
   ],
   "example": "",
   "note": "Choose the fields in the order your project legend lists them.",
   "src": []
  }
 ],
 "field": {
  "size": [
   "Size",
   "Nominal pipe size: NPS in inches or DN in millimetres. A size name, not a measured diameter."
  ],
  "service": [
   "Service (fluid) code",
   "What the line carries, from the project's list of service codes."
  ],
  "seq": [
   "Sequence number",
   "The line's own number, unique within the unit or plant. Often grouped in blocks by area or system."
  ],
  "areaseq": [
   "Area and sequence",
   "Leading digits identify the plant area or system; the rest is the line's own number."
  ],
  "area": [
   "Area / unit",
   "The plant area, unit or system the line belongs to."
  ],
  "cls": [
   "Piping class",
   "The piping material class (pipe specification): sets material, pressure-temperature rating, corrosion allowance, schedules, fittings, flanges, gaskets, bolting and valves."
  ],
  "ins": [
   "Insulation code",
   "Why and how the line is insulated, if at all."
  ],
  "insthk": [
   "Insulation type and thickness",
   "A type letter followed by a thickness value (inches or millimetres, per the project)."
  ],
  "trace": [
   "Tracing code",
   "Heat tracing on the line, if any."
  ]
 },
 "service": [
  [
   "P",
   "Process",
   "Process",
   "The broadest code: process fluid in general. Many projects split it further (PL, PG, PV)."
  ],
  [
   "PL",
   "Process liquid",
   "Process",
   ""
  ],
  [
   "PG",
   "Process gas",
   "Process",
   ""
  ],
  [
   "PV",
   "Process vapour",
   "Process",
   ""
  ],
  [
   "PS",
   "Process slurry",
   "Process",
   ""
  ],
  [
   "HC",
   "Hydrocarbon",
   "Process",
   "Common in oil and gas; some projects split into HCL/HCG."
  ],
  [
   "VG",
   "Vent gas",
   "Relief and drains",
   ""
  ],
  [
   "V",
   "Vent",
   "Relief and drains",
   ""
  ],
  [
   "FL",
   "Flare",
   "Relief and drains",
   "Also written FLR or F."
  ],
  [
   "HF",
   "High-pressure flare",
   "Relief and drains",
   ""
  ],
  [
   "LF",
   "Low-pressure flare",
   "Relief and drains",
   ""
  ],
  [
   "CD",
   "Closed drain",
   "Relief and drains",
   "Hydrocarbon drains routed to a closed system."
  ],
  [
   "OD",
   "Open drain",
   "Relief and drains",
   ""
  ],
  [
   "OW",
   "Oily water",
   "Relief and drains",
   ""
  ],
  [
   "OWS",
   "Oily water sewer",
   "Relief and drains",
   ""
  ],
  [
   "D",
   "Drain",
   "Relief and drains",
   ""
  ],
  [
   "LPS",
   "Low-pressure steam",
   "Steam and condensate",
   "Pressure bands are set per project."
  ],
  [
   "MPS",
   "Medium-pressure steam",
   "Steam and condensate",
   ""
  ],
  [
   "HPS",
   "High-pressure steam",
   "Steam and condensate",
   ""
  ],
  [
   "S",
   "Steam",
   "Steam and condensate",
   ""
  ],
  [
   "LPC",
   "Low-pressure condensate",
   "Steam and condensate",
   ""
  ],
  [
   "MPC",
   "Medium-pressure condensate",
   "Steam and condensate",
   ""
  ],
  [
   "HPC",
   "High-pressure condensate",
   "Steam and condensate",
   ""
  ],
  [
   "C",
   "Condensate",
   "Steam and condensate",
   "Short code; some projects use C for chemicals instead."
  ],
  [
   "BFW",
   "Boiler feed water",
   "Steam and condensate",
   ""
  ],
  [
   "CW",
   "Cooling water",
   "Water",
   "Often split into supply and return."
  ],
  [
   "CWS",
   "Cooling water supply",
   "Water",
   "In building services CWS/CWR can mean condenser water supply/return."
  ],
  [
   "CWR",
   "Cooling water return",
   "Water",
   ""
  ],
  [
   "CHWS",
   "Chilled water supply",
   "Water",
   ""
  ],
  [
   "CHWR",
   "Chilled water return",
   "Water",
   ""
  ],
  [
   "RW",
   "Raw water",
   "Water",
   ""
  ],
  [
   "DW",
   "Demineralised water (also: drinking water)",
   "Water",
   "Ambiguous: check the legend."
  ],
  [
   "PW",
   "Potable water (also: produced water)",
   "Water",
   "Ambiguous: produced water in oil and gas, potable water elsewhere."
  ],
  [
   "UW",
   "Utility water",
   "Water",
   ""
  ],
  [
   "SW",
   "Sea water (also: service water)",
   "Water",
   "Ambiguous: check the legend."
  ],
  [
   "FW",
   "Fire water",
   "Water",
   ""
  ],
  [
   "TW",
   "Treated water",
   "Water",
   ""
  ],
  [
   "IA",
   "Instrument air",
   "Air and gases",
   ""
  ],
  [
   "PA",
   "Plant air",
   "Air and gases",
   ""
  ],
  [
   "UA",
   "Utility air",
   "Air and gases",
   ""
  ],
  [
   "A",
   "Air",
   "Air and gases",
   ""
  ],
  [
   "N",
   "Nitrogen",
   "Air and gases",
   "Also N2 or NG."
  ],
  [
   "N2",
   "Nitrogen",
   "Air and gases",
   ""
  ],
  [
   "FG",
   "Fuel gas",
   "Air and gases",
   ""
  ],
  [
   "NG",
   "Natural gas (also: nitrogen gas)",
   "Air and gases",
   "Ambiguous: check the legend."
  ],
  [
   "H2",
   "Hydrogen",
   "Air and gases",
   ""
  ],
  [
   "CO2",
   "Carbon dioxide",
   "Air and gases",
   ""
  ],
  [
   "EX",
   "Exhaust",
   "Air and gases",
   ""
  ],
  [
   "FO",
   "Fuel oil",
   "Oils and chemicals",
   ""
  ],
  [
   "LO",
   "Lube oil (also: locked open, on valves)",
   "Oils and chemicals",
   "As a service code it means lube oil."
  ],
  [
   "SO",
   "Seal oil",
   "Oils and chemicals",
   ""
  ],
  [
   "HO",
   "Hot oil",
   "Oils and chemicals",
   ""
  ],
  [
   "CH",
   "Chemical",
   "Oils and chemicals",
   ""
  ],
  [
   "CI",
   "Corrosion inhibitor",
   "Oils and chemicals",
   ""
  ],
  [
   "MEG",
   "Monoethylene glycol",
   "Oils and chemicals",
   ""
  ],
  [
   "GL",
   "Glycol",
   "Oils and chemicals",
   ""
  ],
  [
   "AM",
   "Amine",
   "Oils and chemicals",
   ""
  ],
  [
   "CA",
   "Caustic",
   "Oils and chemicals",
   ""
  ],
  [
   "AC",
   "Acid",
   "Oils and chemicals",
   ""
  ],
  [
   "KE",
   "Kerosene",
   "Oils and chemicals",
   ""
  ]
 ],
 "ins": [
  [
   "H",
   "Heat conservation",
   "insulation",
   "Keeps heat in to save energy or hold process temperature."
  ],
  [
   "HC",
   "Heat conservation",
   "insulation",
   "Two-letter form, used in PIP insulation type codes."
  ],
  [
   "C",
   "Cold conservation / cold insulation",
   "insulation",
   "Keeps heat out of cold lines; usually with a vapour barrier."
  ],
  [
   "CC",
   "Cold conservation",
   "insulation",
   ""
  ],
  [
   "P",
   "Personnel protection",
   "insulation",
   "Only to stop burns (hot or cold) where people can touch the pipe."
  ],
  [
   "PP",
   "Personnel protection",
   "insulation",
   ""
  ],
  [
   "PS",
   "Process stabilisation",
   "insulation",
   "Keeps a process fluid within a temperature range (for example against solidifying or thickening)."
  ],
  [
   "PF",
   "Freeze prevention",
   "insulation",
   ""
  ],
  [
   "CP",
   "Condensation prevention (anti-sweat)",
   "insulation",
   "Stops moisture condensing on cold surfaces."
  ],
  [
   "A",
   "Acoustic insulation",
   "insulation",
   "Noise control; often combined with thermal insulation."
  ],
  [
   "AC",
   "Acoustic insulation",
   "insulation",
   ""
  ],
  [
   "F",
   "Fire protection",
   "insulation",
   "Passive fire protection on some projects."
  ],
  [
   "N",
   "Not insulated",
   "insulation",
   "Some formats write N (no) or leave the field out."
  ],
  [
   "Y",
   "Insulated",
   "insulation",
   "Simple yes/no notation used in some teaching material."
  ],
  [
   "I",
   "Insulated (type in the line list)",
   "insulation",
   ""
  ],
  [
   "T",
   "Traced",
   "tracing",
   "Type of tracing given in the line list or as a further code."
  ],
  [
   "ST",
   "Steam traced",
   "tracing",
   ""
  ],
  [
   "ET",
   "Electrically traced",
   "tracing",
   ""
  ],
  [
   "HT",
   "Hot-water or heat-transfer-fluid traced",
   "tracing",
   ""
  ],
  [
   "GT",
   "Glycol traced",
   "tracing",
   ""
  ],
  [
   "SJ",
   "Steam jacketed",
   "tracing",
   ""
  ],
  [
   "J",
   "Jacketed",
   "tracing",
   ""
  ],
  [
   "IST",
   "Insulated and steam traced",
   "tracing",
   ""
  ],
  [
   "IET",
   "Insulated and electrically traced",
   "tracing",
   ""
  ]
 ],
 "nps": [
  [
   "1/2",
   15
  ],
  [
   "3/4",
   20
  ],
  [
   "1",
   25
  ],
  [
   "1-1/4",
   32
  ],
  [
   "1-1/2",
   40
  ],
  [
   "2",
   50
  ],
  [
   "2-1/2",
   65
  ],
  [
   "3",
   80
  ],
  [
   "3-1/2",
   90
  ],
  [
   "4",
   100
  ],
  [
   "5",
   125
  ],
  [
   "6",
   150
  ],
  [
   "8",
   200
  ],
  [
   "10",
   250
  ],
  [
   "12",
   300
  ],
  [
   "14",
   350
  ],
  [
   "16",
   400
  ],
  [
   "18",
   450
  ],
  [
   "20",
   500
  ],
  [
   "22",
   550
  ],
  [
   "24",
   600
  ],
  [
   "26",
   650
  ],
  [
   "28",
   700
  ],
  [
   "30",
   750
  ],
  [
   "32",
   800
  ],
  [
   "36",
   900
  ],
  [
   "40",
   1000
  ],
  [
   "42",
   1050
  ],
  [
   "48",
   1200
  ]
 ],
 "classSchemes": [
  {
   "id": "rating-first",
   "name": "Rating letter + material + variant",
   "example": "A1A",
   "parts": [
    [
     "1st letter",
     "Flange rating class: for example A = Class 150, B = Class 300, D = Class 600, E = Class 900 in one published scheme"
    ],
    [
     "Middle digit",
     "Material group (for example 1 = carbon steel)"
    ],
    [
     "Last letter",
     "Variant: corrosion allowance, service (sour, low temperature) or inspection level"
    ]
   ],
   "ratingLetters": {
    "A": "Class 150",
    "B": "Class 300",
    "D": "Class 600",
    "E": "Class 900"
   },
   "src": [
    [
     "EPCLand: piping material specification",
     "https://epcland.com/?p=50032"
    ]
   ]
  },
  {
   "id": "material-first",
   "name": "Material letter + rating digit + variant",
   "example": "A1A",
   "parts": [
    [
     "1st letter",
     "Material group: for example A = carbon steel"
    ],
    [
     "Middle digit",
     "Pressure rating: for example 1 = Class 150, 3 = Class 300"
    ],
    [
     "Last letter",
     "Variant: corrosion allowance, sour service, temperature range"
    ]
   ],
   "src": [
    [
     "Project Materials: pipe class vs pipe specification",
     "https://blog.projectmaterials.com/pipe-class-vs-pipe-specification/"
    ]
   ]
  },
  {
   "id": "pip",
   "name": "PIP-style designator (rating number + material + corrosion allowance + construction + sequence)",
   "example": "3CS1S01",
   "parts": [
    [
     "Rating number",
     "1 = Class 150, 3 = 300, 4 = 400, 6 = 600, 9 = 900, 15 = 1500, 25 = 2500 (12 and 13: cast iron Class 125 and 250)"
    ],
    [
     "Material (2 letters)",
     "For example CS = carbon steel"
    ],
    [
     "Corrosion allowance (1 digit)",
     "In multiples of 1/16 inch"
    ],
    [
     "Construction (1 letter)",
     "For example S = socket-weld small bore with butt-weld and flanged large bore"
    ],
    [
     "Sequence (2 digits)",
     "Distinguishes classes that share the fields before it"
    ]
   ],
   "rating": {
    "1": "Class 150",
    "3": "Class 300",
    "4": "Class 400",
    "6": "Class 600",
    "9": "Class 900",
    "15": "Class 1500",
    "25": "Class 2500",
    "12": "Class 125 (cast iron)",
    "13": "Class 250 (cast iron)"
   },
   "src": [
    [
     "PIP: P&ID and process discipline practices (PIC001, PNSM0001 and others)",
     "https://pip.org/disciplines/pid-and-process/"
    ]
   ]
  },
  {
   "id": "plain",
   "name": "Readable codes",
   "example": "CS150 / SS300",
   "parts": [
    [
     "Letters",
     "Material (CS carbon steel, SS stainless steel, LTCS low-temperature carbon steel, DSS duplex)"
    ],
    [
     "Number",
     "Pressure class"
    ]
   ],
   "src": [
    [
     "Project Materials: pipe class vs pipe specification",
     "https://blog.projectmaterials.com/pipe-class-vs-pipe-specification/"
    ]
   ]
  }
 ],
 "rules": [
  [
   "A new line number starts at…",
   "Equipment connections: sequence numbers typically start and end at equipment.",
   "Branches that end at different equipment or lines get their own numbers.",
   "A change of service code.",
   "Relief valve inlet and outlet: the inlet line and the discharge line have different numbers."
  ],
  [
   "The number stays the same through…",
   "Valves, instruments and piping specialty items (strainers, flow elements).",
   "Control-valve and relief-valve bypasses: they usually carry the main line's number.",
   "Changes of insulation: shown instead with a point-of-change symbol.",
   "Size changes, in the common \"function\" method (see below)."
  ]
 ],
 "conflicts": [
  [
   "Piping class break",
   "One published practice keeps the same sequence number through a class break; another company procedure starts a new number at every material specification change.",
   "Check the project line-numbering procedure."
  ],
  [
   "Size change",
   "In the \"function\" method the number follows the line's purpose and survives size changes. In the \"size\" method the number changes wherever the size changes, so a pump suction might carry several numbers.",
   "Most process projects use the function method."
  ],
  [
   "Suffixes",
   "Some practices forbid suffixes on the sequence number (no 1001A, 1001B); others use them for parallel trains.",
   "Read the legend sheet."
  ]
 ],
 "placement": [
  "Line numbers are written along the line, usually above it and on horizontal runs where possible.",
  "Every line entering or leaving a P&ID sheet shows its line number, so it can be followed onto the next sheet.",
  "Class breaks and insulation changes are marked with their own symbols on the line, so the reader knows where each part of the number stops applying.",
  "Units of the size field (inches or millimetres) are set by the project; some projects write 6\" and others 150."
 ],
 "notOnNumber": [
  [
   "Design pressure and temperature",
   "Line list"
  ],
  [
   "Operating pressure and temperature",
   "Line list"
  ],
  [
   "Test pressure and test medium",
   "Line list"
  ],
  [
   "Fluid phase and density",
   "Line list or process data"
  ],
  [
   "Pipe schedule and wall thickness",
   "Piping material specification (via the class)"
  ],
  [
   "Exact materials of every component",
   "Piping material specification"
  ],
  [
   "Insulation thickness (if not in the number)",
   "Line list / insulation specification"
  ],
  [
   "Inspection and NDE level",
   "Line list / piping class"
  ],
  [
   "Routing, elevations and supports",
   "Piping plans and isometrics"
  ]
 ],
 "examples": [
  [
   "6\"-P-1001-B1A-H-ST",
   "common",
   "6-inch process line number 1001 in class B1A, insulated for heat conservation and steam traced."
  ],
  [
   "4\"-P-1002-A1A",
   "common",
   "The sample drawing's vessel overhead gas line: 4-inch process, class A1A, not insulated."
  ],
  [
   "3\"-CWS-1201-B1A",
   "common",
   "Cooling water supply to the sample exchanger, class B1A."
  ],
  [
   "1\"-CD-1014-A1A",
   "common",
   "A 1-inch closed drain line."
  ],
  [
   "24-PG-30123-D1A-P1",
   "area-in-seq",
   "24-inch process gas line, area 30, number 123, class D1A, 1-inch personnel-protection insulation."
  ],
  [
   "20-6\"-HC-1001-BC1-H",
   "area-prefix",
   "Area 20, 6-inch hydrocarbon line 1001, class BC1, heat conservation."
  ],
  [
   "P-1001-6\"-A1A",
   "service-first",
   "The same information as the common format, with the service leading."
  ],
  [
   "2\"-IA-5003-A1A",
   "common",
   "Instrument air distribution line."
  ]
 ],
 "quiz": [
  [
   "In 6\"-P-1001-B1A-H, what does B1A identify?",
   [
    "The pipe schedule",
    "The piping material class (pipe specification)",
    "The design pressure",
    "The fluid"
   ],
   1,
   "The class code points to a section of the piping material specification; schedule, rating and materials come from there."
  ],
  [
   "Does the \"6\"\" in a line number mean the pipe has a 6-inch bore?",
   [
    "Yes, always",
    "No: it is the nominal pipe size; the actual bore depends on the schedule",
    "Only for steel pipe",
    "Only in metric projects"
   ],
   1,
   "NPS 6 has an outside diameter of 6.625 in; the inside diameter depends on wall thickness."
  ],
  [
   "A line passes through a control valve. In most practices, does its number change?",
   [
    "Yes, at every valve",
    "No: the number stays the same through valves, instruments and specialty items",
    "Only if the valve is closed",
    "Only for gas lines"
   ],
   1,
   "Numbers usually change at equipment, branches to other destinations and service changes, not at in-line items."
  ],
  [
   "Where would you find the design pressure of line 4\"-P-1002-A1A?",
   [
    "In the line number itself",
    "In the line list",
    "On the isometric title only",
    "In the instrument index"
   ],
   1,
   "The line number is the key; the line list holds the design and operating conditions."
  ],
  [
   "In two different companies, does class \"A1A\" mean the same thing?",
   [
    "Yes, it is an ASME code",
    "Not necessarily: class codes are project or company specific",
    "Only in the USA",
    "Yes, if both use ASME B31.3"
   ],
   1,
   "One scheme reads the first letter as rating, another as material. Always use the project piping class index."
  ],
  [
   "What does an H or HC insulation code usually mean?",
   [
    "High pressure",
    "Heat conservation",
    "Hydrocarbon",
    "Heat traced"
   ],
   1,
   "Heat conservation keeps heat in; tracing has its own codes (ST, ET)."
  ],
  [
   "A relief valve sits on a vessel. How are its inlet and outlet lines usually numbered?",
   [
    "Same number",
    "Different numbers for the inlet and the discharge line",
    "No numbers",
    "Only the outlet is numbered"
   ],
   1,
   "The inlet belongs to the protected system; the discharge belongs to the relief system."
  ]
 ],
 "sources": [
  [
   "Project Materials: what is a line designation",
   "https://blog.projectmaterials.com/quick-answers/epc/what-is-line-designation/"
  ],
  [
   "Project Materials: what is a line list",
   "https://blog.projectmaterials.com/quick-answers/epc/what-is-line-list/"
  ],
  [
   "Project Materials: pipe class vs pipe specification",
   "https://blog.projectmaterials.com/pipe-class-vs-pipe-specification/"
  ],
  [
   "AIChE presentation \"The Art of the P&ID\" (Ford, Bacon & Davis)",
   "https://www.aiche.org/sites/default/files/community/262801/aiche-community-site-event/514546/artofthepid-aiche-rbt11-15-19.pdf"
  ],
  [
   "EPCLand: piping material specification",
   "https://epcland.com/?p=50032"
  ],
  [
   "PIP: P&ID and process discipline practices (PIC001, PNSM0001 and others)",
   "https://pip.org/disciplines/pid-and-process/"
  ],
  [
   "Insulation Outlook (NIA): specifying industrial insulation systems",
   "https://insulation.org/io/?p=7392"
  ],
  [
   "Engineering ToolBox: pipe and equipment identification",
   "https://www.engineeringtoolbox.com/piping-equipment-identification-d_1442.html"
  ],
  [
   "LibreTexts: P&ID standard notation (line labels)",
   "https://eng.libretexts.org/Bookshelves/Industrial_and_Systems_Engineering/Chemical_Process_Dynamics_and_Controls_(Woolf)/04%3A_Piping_and_Instrumentation_Diagrams/4.02%3A_Piping_and_Instrumentation_Diagram_Standard_Notation"
  ]
 ],
 "note": "Every element of a line number, its order, its separators and its code lists are set by the project or company line-numbering procedure. These tables show common practice for learning and for decoding unfamiliar drawings; the legend sheet and line list of your project always govern."
};
