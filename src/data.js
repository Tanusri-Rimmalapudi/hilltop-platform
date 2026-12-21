/* HillTOP District — baseline dataset.
   Every figure here is transcribed from the Nov 26 2026 source documents and carries an
   assumptions-register id (a: "A-xxx"). Nothing here is a new market estimate. */
window.HT_SOURCES = {
  SRS: "HillTOP Market Intelligence Platform SRS v1.0 (Nov 26 2026)",
  MASTER: "HTD-RFP-2026-V1 Master Requirements, Data Guide & Advisory (Nov 26 2026)",
  APN: "Hilltop District APN & Zoning Summary (Nov 26 2026)",
  RFP: "Hilltop District Market Intelligence RFP, draft (Nov 26 2026)"
};

window.HT_BASE = {
  assumptions: [
    // id, label, value, unit, source_doc, model, as_of, status, owner
    ["A-001","Surveyed gross site area",105.19,"gross ac","MASTER","ALTA survey (per Document Control)","2026-11-26","VERIFIED PROJECT FACT","Legacy PM"],
    ["A-002","Acquisition reference site area",106.0,"gross ac","MASTER","Acquisition reference","2026-11-26","HISTORICAL / SUPERSEDED","Legacy PM"],
    ["A-003","County APN summary area (9 APNs) — wrong, superseded by 105.19 ac survey",103.33,"gross ac","APN","APN & Zoning Summary","2026-11-26","HISTORICAL / SUPERSEDED","Legacy PM"],
    ["A-004","RFP planning-basis site area (Aug 2026)",108,"gross ac","RFP","Aug 2026 reference program","2026-08-14","HISTORICAL / SUPERSEDED","Hoffman"],
    ["A-005","Civil net envelope (high)",90.5,"net ac","MASTER","10-parcel civil master","2026-11-26","CURRENT OWNERSHIP INPUT","Civil engineer"],
    ["A-006","Net saleable development acres",59.0,"net ac","MASTER","Part III disposition model","2026-11-26","OWNERSHIP ASSUMPTION","Legacy"],
    ["A-010","Land acquisition basis",46995020,"$","MASTER","Budget (DS-14)","2026-11-26","VERIFIED PROJECT FACT","Legacy CFO"],
    ["A-011","Entitlement cost basis",9115200,"$","MASTER","Budget (DS-14)","2026-11-26","CURRENT OWNERSHIP INPUT","Legacy CFO"],
    ["A-012","Months 1-18 net proceeds target",22000000,"$","MASTER","Ownership target","2026-11-26","CURRENT OWNERSHIP INPUT","Legacy"],
    ["A-013","Months 1-36 cumulative net target",42000000,"$","MASTER","Ownership target","2026-11-26","CURRENT OWNERSHIP INPUT","Legacy"],
    ["A-020","Near-term modeled retail GLA",267195,"SF","SRS","Ground Review Commercial Master Model","2026-11-26","CONSULTANT INPUT","Ground Review"],
    ["A-021","Retail GLA, sum of categories",242389,"SF","SRS","Ground Review Commercial Master Model","2026-11-26","CONSULTANT INPUT","Ground Review"],
    ["A-022","Total annual base rent",12605000,"$/yr","SRS","Ground Review Commercial Master Model","2026-11-26","CONSULTANT INPUT","Ground Review"],
    ["A-023","Weighted base rent",52.00,"$/SF/yr","SRS","Ground Review Commercial Master Model","2026-11-26","CALCULATED","Ground Review"],
    ["A-024","Broader market opportunity (retail)",350000,"SF","SRS","Ground Review (347k-352k)","2026-11-26","CONSULTANT INPUT","Ground Review"],
    ["A-025","Long-term entitlement ceiling (low)",455000,"SF","SRS","Ground Review","2026-11-26","OWNERSHIP ASSUMPTION","Legacy"],
    ["A-026","Long-term entitlement ceiling (high)",500000,"SF","SRS","Ground Review (500k+)","2026-11-26","OWNERSHIP ASSUMPTION","Legacy"],
    ["A-027","Actionable Menifee retail leakage",752700000,"$/yr","SRS","Ground Review","2025","CONSULTANT INPUT","Ground Review"],
    ["A-028","Total Menifee retail leakage (2025)",2240000000,"$/yr","SRS","Ground Review","2025","CONSULTANT INPUT","Ground Review"],
    ["A-029","Creative office (outside retail GLA)",10000,"SF","SRS","Ground Review","2026-11-26","CONSULTANT INPUT","Ground Review"],
    ["A-030","Small manufacturing & showroom",5000,"SF","SRS","Ground Review","2026-11-26","CONSULTANT INPUT","Ground Review"],
    ["A-040","On-site residential units (platform)",2150,"DU","SRS","Platform baseline","2026-11-26","REQUIRES VALIDATION","Legacy"],
    ["A-041","Residential units (RFP hypothesis)",2500,"DU","RFP","Aug 2026 reference program","2026-08-14","HISTORICAL / SUPERSEDED","Hoffman"],
    ["A-042","Residential CEQA envelope (advisory)",1000,"DU","MASTER","Part III §7.3","2026-11-26","REQUIRES VALIDATION","Hoffman"],
    ["A-043","Reference program FAR",1.0,"FAR","RFP","Aug 2026 reference program","2026-08-14","HISTORICAL / SUPERSEDED","Hoffman"],
    ["A-050","Brokerage commission",0.035,"% of gross","MASTER","FIN-03 default","2026-11-26","MARKET ASSUMPTION","Legacy"],
    ["A-051","Closing costs",0.0075,"% of gross","MASTER","FIN-03 default","2026-11-26","MARKET ASSUMPTION","Legacy"],
    ["A-052","Riverside County transfer tax + recording",0.0011,"% of gross","MASTER","FIN-03 default","2026-11-26","VERIFIED PROJECT FACT","Legacy"],
    ["A-060","Conservative blended land price",23.25,"$/net SF","MASTER","Table 3.1","2026-11-26","MARKET ASSUMPTION","Hoffman"],
    ["A-061","Base blended land price",28.25,"$/net SF","MASTER","Table 3.1","2026-11-26","MARKET ASSUMPTION","Hoffman"],
    ["A-062","Optimistic blended land price",34.50,"$/net SF","MASTER","Table 3.1","2026-11-26","MARKET ASSUMPTION","Hoffman"],
    ["A-070","Infrastructure register gross (stated) — superseded by A-072",43350000,"$","MASTER","Table 3.4 heading","2026-11-26","HISTORICAL / SUPERSEDED","Civil engineer"],
    ["A-071","Infrastructure register total (stated elsewhere) — superseded by A-072",39600000,"$","MASTER","Module inventory / Q3.1","2026-11-26","HISTORICAL / SUPERSEDED","Civil engineer"],
    ["A-072","Infrastructure total, adopted (sum of 16 register line items)",46150000,"$","MASTER","Table 3.4 line items; adopted by Legacy Dec 21 2026","2026-12-21","CURRENT OWNERSHIP INPUT","Legacy"]
  ],

  // Commercial Intelligence categories (FR-15). SF / rent values are not given in the SRS.
  retailCategories: ["Full-Service Restaurants","Quick-Service/F&B + Specialty Food","Grocery","Apparel & Gifts","Lifestyle & Home","Service","Wellness & Health","Recreation & Experience","Makers & Craft"],

  parcels: [
    // apn, name, zoning (master spec), zoning (county summary), gross, net, flags
    ["360-350-006","Parcel 01 — Commercial Gateway / Multifamily","EDC-CC","EDC",17.94,16.50,"Gentle / standard grading"],
    ["360-350-011","Parcel 02 — Main Street / Town Square / Retail","EDC-CC","EDC (not split)",19.23,18.50,"Gentle / standard grading"],
    ["360-350-017","Parcel 03 — North Commercial / Hospitality / Office","EDC-CC","EDC (38.46 ac combined w/ 011)",19.23,17.00,"Gentle / standard grading"],
    ["360-350-007","Parcel 04 — Creek Parkway / South Mixed-Use","EDC-CC","EDC (17.79 inferred)",17.79,15.00,"~4 ac creek/flood (hydrology recon)"],
    ["360-350-004","Parcel 05 — East Residential / Townhomes","LDR-2","LDR",4.81,4.50,"~10% slope (terraced)"],
    ["360-350-005","Parcel 06 — East Central Residential","LDR-2 & RR5","LDR",4.80,4.00,"~10% slope (terraced)"],
    ["360-350-009","Parcel 07 — Hillside View Enclave North","LDR-2 & RR5","LDR",4.80,2.50,"~40% slope (low efficiency)"],
    ["360-350-010","Parcel 08 — Hillside View Enclave South","LDR-2 & RR5","LDR",4.80,2.50,"~40% slope (low efficiency)"],
    ["360-350-016","Parcel 09 — Northeast Ridge Residential","LDR-2 & RR5","LDR",9.93,9.00,"~20% slope (terraced)"],
    ["360-350-023","Parcel 10 — South Entrance Gateway / Buffer","LDR-2","— not in county summary",1.86,1.00,"~60% slope (low efficiency)"]
  ],

  // Table 3.2 — base case block schedule. netSpec = spec's net cash for each block.
  blocks: [
    {id:"R-1",phase:"1A",apn:"360-350-004 / 005",use:"For-sale attached townhomes (~140 units)",group:"Residential",ac:8.50,psf:23.50,netSpec:7.77,structure:"Fee-simple sale",timing:"Mkt Mo 2 · PSA Mo 6 · Close Mo 12-15",core:false},
    {id:"R-2",phase:"1A",apn:"360-350-016",use:"Townhomes / small-lot paired (~130 units)",group:"Residential",ac:8.00,psf:23.00,netSpec:7.15,structure:"Fee-simple sale",timing:"Mkt Mo 3 · PSA Mo 8 · Close Mo 14-18",core:false},
    {id:"C-1",phase:"1A",apn:"360-350-006 frontage",use:"Highway gateway pads (QSR, coffee, carwash)",group:"Retail pads",ac:3.20,psf:34.00,netSpec:4.29,structure:"Fee-simple sale",timing:"Mkt Mo 1 · LOIs Mo 4 · Close Mo 10-16",core:false},
    {id:"C-2",phase:"1A",apn:"360-350-006 west",use:"Daily-needs grocery superpad (35-38k SF)",group:"Retail pads",ac:3.30,psf:25.00,netSpec:3.19,structure:"Sale or cash-out JV",timing:"RFP Mo 2 · PSA Mo 9 · Close Mo 15-18",core:false},
    {id:"R-3",phase:"2",apn:"360-350-007 south",use:"Active adult 55+ cottages (~105-120 units)",group:"Residential",ac:6.50,psf:27.50,netSpec:7.02,structure:"Fee-simple sale",timing:"RFP Mo 16 · PSA Mo 21 · Close Mo 26-30",core:false},
    {id:"M-1",phase:"2",apn:"360-350-017 north",use:"Medical outpatient / wellness campus (35-45k SF)",group:"Medical / office",ac:4.50,psf:30.00,netSpec:5.29,structure:"Sale or cash-out JV",timing:"RFP Mo 15 · PSA Mo 22 · Close Mo 28-34",core:false},
    {id:"R-4",phase:"2",apn:"360-350-009 / 010",use:"Hillside view executive lots (~65-75 units)",group:"Residential",ac:4.50,psf:28.00,netSpec:4.93,structure:"Fee-simple sale",timing:"RFP Mo 20 · PSA Mo 26 · Close Mo 30-36",core:false},
    {id:"C-3",phase:"2",apn:"360-350-017 frontage",use:"Arterial casual dining / service pads",group:"Retail pads",ac:2.00,psf:36.00,netSpec:2.85,structure:"Fee-simple sale",timing:"Mkt Mo 22 · PSA Mo 27 · Close Mo 32-36",core:false},
    {id:"Core-1",phase:"Core",apn:"360-350-011",use:"Main Street promenade / Town Square mixed-use",group:"Retained core",ac:6.50,psf:33.00,netSpec:9.34,structure:"Retain / JV yrs 4-7",timing:"Phase 3-4",core:true},
    {id:"Core-2",phase:"Core",apn:"360-350-007 creek",use:"Creekside restaurant village / food hall",group:"Retained core",ac:3.50,psf:35.00,netSpec:5.34,structure:"Retain / 99-yr ground lease",timing:"Phase 3-4",core:true},
    {id:"Core-3",phase:"Core",apn:"360-350-017 overlook",use:"120-key boutique hotel (reserve)",group:"Retained core",ac:3.00,psf:30.00,netSpec:3.92,structure:"Retain / 99-yr ground lease",timing:"Reserve to yr 3; GL yrs 4-6",core:true},
    {id:"Core-4",phase:"Core",apn:"360-350-011 / 006",use:"High-density multifamily reserve (250-350 units)",group:"Retained core",ac:5.50,psf:28.00,netSpec:6.71,structure:"Hold / timed release",timing:"Sell ~5 ac yrs 5-8 if YOC pencils",core:true}
  ],

  phaseTriggers: {
    "1A":["Specific Plan & EIR adoption (target Mo 12-16)","Builder / pad RFPs launched by Mo 2-3","Entitlement-contingent PSAs by Mo 6-9","Primary spine RD-01 + signal at gateway"],
    "2":["Phase 1A rooftops delivered (270+ units)","Grocery anchor open / pre-leased","Northern connector RD-03 + regional storm basin","CFD formation for backbone reimbursement"],
    "Core":["Apartment YOC pencils (rents ≥ $2,800/mo or rates ≤ 5.75%)","Main Street pre-leasing threshold met","Hotel ground lease executed (yrs 4-6)","$42M cumulative net target cleared"]
  },

  scenarios: {
    Conservative:{psf:23.25,retainedAc:10.8,yr5:13.8,yr10:16.9,yr15:20.6,acFor22:26.8,acFor42:48.2,gross:59.75,net:50.90},
    Base:{psf:28.25,retainedAc:18.5,yr5:32.2,yr10:42.5,yr15:55.7,acFor22:23.0,acFor42:40.5,gross:72.65,net:65.20},
    Optimistic:{psf:34.50,retainedAc:26.2,yr5:54.8,yr10:78.7,yr15:112.9,acFor22:18.2,acFor42:32.8,gross:88.67,net:81.57}
  },

  infrastructure: [
    ["RD-01","Primary access spine & regional intersection signalization","1",4200000,"Eligible"],
    ["RD-02","Main Street festival corridor & internal street grid","1",3150000,"Private / JV"],
    ["RD-03","Northern perimeter connector & off-site arterial widening","2",2650000,"Eligible"],
    ["UT-01","Gravity sewer trunk & regional lift station upsizing","1",2850000,"Eligible"],
    ["UT-02","High-pressure water main loop & dual 12-inch feed","1",1950000,"Private / JV"],
    ["UT-03","Master storm drain retention basin & bioswales","1",2400000,"Private / JV"],
    ["UT-04","Underground dry utility joint trench","1",2100000,"Private / JV"],
    ["GR-01","District master mass grading (380,000 CY)","1",3600000,"Private / JV"],
    ["GR-02","Architectural retaining walls & grade transitions","1",1750000,"Private / JV"],
    ["CK-01","Creekside riparian restoration & nature trails","1",1850000,"Eligible"],
    ["PR-01","Central Town Square, water feature & pavilion","1",2500000,"Eligible"],
    ["PR-02","District signage, monuments & wayfinding","1",750000,"Private / JV"],
    ["PK-01","District mixed-use parking structure (380 stalls)","1",9500000,"Private / JV"],
    ["PK-02","Permeable surface parking & landscaped medians","2",2250000,"Private / JV"],
    ["RD-04","Medical Innovation Parkway & hillside access loop","3",3200000,"Private / JV"],
    ["UT-05","Hillside water booster pump station","4",1450000,"Private / JV"]
  ],

  // FR-30..42 consultant modules: what each needs from the Task 1-3 package.
  modules: [
    {fr:"FR-30",name:"Trade Area",task:"1B",entity:"GIS + MarketMetric",fields:"Primary / secondary / regional draw polygons (I-215 corridor); population, households, income"},
    {fr:"FR-31",name:"Demographics & Segmentation",task:"1B",entity:"MarketMetric",fields:"Projections 2031 / 2036 / 2041; lifestyle segments, spending behaviour, price points"},
    {fr:"FR-32",name:"Demand & Spending",task:"1B",entity:"MarketMetric",fields:"Spending potential by category for residents, daytime workers, overnight guests; leakage realistic vs. aspirational"},
    {fr:"FR-33",name:"Competitive Supply",task:"1B",entity:"Competitor",fields:"Competitors with rents, occupancy, absorption, sales/SF, ADR/RevPAR; saturated / underserved flags"},
    {fr:"FR-34",name:"Residential",task:"1D / 2",entity:"ProgramLine + MarketMetric",fields:"Inventory vs. pipeline vs. growth; gap by segment; unit mix, rents; 1,500 / 2,000 / 2,500-unit scenarios"},
    {fr:"FR-35",name:"Retail & Entertainment",task:"1D",entity:"ProgramLine",fields:"Supportable SF by category: market-supported vs. aspirational vs. entitlement reserve; grocery size; sales/SF"},
    {fr:"FR-36",name:"Hospitality",task:"1D",entity:"MarketMetric",fields:"Keys, format, ADR, occupancy, RevPAR, stabilization, competitive set"},
    {fr:"FR-37",name:"Office & Employment",task:"1D",entity:"MarketMetric",fields:"Demand by sector / employer; supportable SF; rents and vacancy"},
    {fr:"FR-38",name:"Residual Land Value",task:"1D / 2",entity:"Parcel",fields:"RLV by use per acre; by parcel (Task 2); price floors; low / base / high"},
    {fr:"FR-39",name:"Phase 1 Economics",task:"1D",entity:"ProgramLine",fields:"ROM revenue, NOI, implied value, return on cost; feasibility rating per use"},
    {fr:"FR-40",name:"Consolidated Recommendation",task:"1D",entity:"ProgramLine",fields:"One row per use: acres, units/keys/SF, rents, RLV, phase, feasibility"},
    {fr:"FR-41",name:"Land Disposition",task:"2",entity:"Parcel",fields:"Hold / sell / JV status; buyer type; timing; price floor; funding link"},
    {fr:"FR-42",name:"Fiscal & Economic Impact (optional)",task:"Optional",entity:"MarketMetric",fields:"Jobs, output, sales / property / TOT tax; EIFD increment by phase"}
  ],

  templates: {
    ProgramLine:["use","phase","scenario","sf","units","keys","acres","rent","rlv_per_acre","feasibility","status","source_id"],
    MarketMetric:["module","metric","geography","year","value","unit","source_id"],
    Competitor:["name","type","lat","long","sf","units","keys","rent","occupancy","absorption","adr","revpar","flag","source_id"],
    Parcel:["apn","acres","net_acres","use","phase","hold_sell","buyer_type","price_floor","rlv","source_id"],
    Assumption:["id","label","value","unit","source_doc","model","as_of","status","owner"],
    Deliverable:["task","title","version","file","upload_date","accepted"]
  },
  numericFields:["sf","units","keys","acres","rent","rlv_per_acre","year","value","lat","long","occupancy","absorption","adr","revpar","net_acres","price_floor","rlv"],

  // settled by Legacy (Balaram), Dec 21 2026: [topic, decision, register, what was wrong]
  resolved: [
    ["Site area","105.19 gross acres (ALTA survey, 10 APNs) is the site area everywhere","A-001","The 103.33 ac county APN summary figure was wrong and is no longer used (A-003 superseded)"],
    ["Parcel count","10 APNs, including 360-350-023 (1.86 ac, south entrance gateway / buffer)","A-001","The county summary left out APN 023"],
    ["Infrastructure total","$46.15M, the sum of the 16 register line items","A-072","The $43.35M table heading and $39.6M elsewhere were wrong (A-070, A-071 superseded). Phase split still comes from the civil OPCC"]
  ],
  conflicts: [
    ["Residential units","2,150 on-site (platform) · ~2,500 (RFP hypothesis) · up to 1,000 (advisory CEQA envelope)","A-040…A-042","Consultant Task 2 to test 1,500 / 2,000 / 2,500"],
    ["Zoning","County summary: LDR / EDC · master spec: EDC-CC, LDR-2, RR5","—","City zoning verification letter"],
    ["Retail GLA","KPI 267,195 SF vs. category total 242,389 SF (Δ 24,806 SF), no explanation in source","A-020, A-021","Ground Review to explain the difference (FR-19)"],
    ["User roles","SRS: 5 roles (Admin, Analyst, Consultant, Partner viewer, City viewer) · master spec: 2 roles (ADMIN, USER)","—","This build follows the SRS 5-role model"]
  ]
};

/* ===== Dec 19 2026 Google Drive download (drive-download-20261219T233739Z-1-001.zip) =====
   New figures from the Dec 6 Scope of Work, Hoffman's Step 11 retail model, the Esri Business Analyst
   reports and three hotel studies. They are ADDED next to the spec figures above, never written over them.
   HT_BASE.evidence.variances lists every place where the new evidence and the spec disagree. */
Object.assign(window.HT_SOURCES, {
  SOW: "HillTOP District Scope of Work: Market, Economic Feasibility & Real Estate Strategy (Legacy / Bala, Dec 6 2026)",
  HOFF: "Hoffman Strategy Group, Hilltop Step 11 Retail Sales & Phase 1 Backsolve (xlsx, Aug 2026)",
  ESRI: "Esri Business Analyst reports: Hilltop District 5/10/20-min drive times and Menifee City (2026 / 2031)",
  KOS: "Kosmont Companies, Menifee Hotel Analysis (2020)",
  HVS_M: "HVS Feasibility Study, proposed limited-service hotel, Murrieta CA (May 11 2022)",
  HVS_LE: "HVS Demand & Feasibility Study, proposed extended-stay hotel, Lake Elsinore CA (Oct 7 2024)"
});

window.HT_BASE.assumptions.push(
  // spec figures that the new evidence is compared against (MASTER Part III data-basis notes)
  ["A-031","Spec: 10-min retail / F&B demand","960000000","$/yr","MASTER","Commercial & Specialty suite description","2026-11-26","REQUIRES VALIDATION","Legacy"],
  ["A-032","Spec: existing hotel rooms in Menifee",173,"rooms","MASTER","Q7.5 data basis","2026-11-26","REQUIRES VALIDATION","Legacy"],
  ["A-033","Spec: existing Menifee hotel ADR",148.50,"$/night","MASTER","Q7.5 data basis (71.2% occ.)","2026-11-26","REQUIRES VALIDATION","Legacy"],
  ["A-034","Spec: Hilltop 120-key hotel target ADR",185,"$/night","MASTER","Q7.5 data basis ($125.80 RevPAR)","2026-11-26","OWNERSHIP ASSUMPTION","Legacy"],
  ["A-035","Spec: arterial traffic at grocery / QSR pads (low)",24000,"ADT","MASTER","Q6 data basis (24,000-38,000 ADT)","2026-11-26","REQUIRES VALIDATION","Legacy"],
  ["A-036","Spec: retail & dining program (low end)",155000,"SF","MASTER","Q7.3 balanced program (155k-267k SF)","2026-11-26","OWNERSHIP ASSUMPTION","Legacy"],
  // Dec 6 Scope of Work
  ["A-100","SOW: site area under discussion",108,"gross ac","SOW","Project background","2026-12-06","CURRENT OWNERSHIP INPUT","Legacy"],
  ["A-101","SOW: development target FAR (on gross acres)",1.0,"FAR","SOW","Project background","2026-12-06","CURRENT OWNERSHIP INPUT","Legacy"],
  ["A-102","SOW: gross building area at FAR 1.0",4700000,"GSF","SOW","Project background (about 4.7M GSF)","2026-12-06","CURRENT OWNERSHIP INPUT","Legacy"],
  ["A-103","SOW: working residential program",2500,"DU","SOW","Project background (roughly 2,500 DU)","2026-12-06","CURRENT OWNERSHIP INPUT","Legacy"],
  // Hoffman Step 11 retail model
  ["A-110","Hoffman: supportable retail SF, base case",115066,"SF","HOFF","Capture_Model (Base)","2026-08-08","CONSULTANT INPUT","Hoffman"],
  ["A-111","Hoffman: supportable retail SF, low case",67436,"SF","HOFF","Recalculated from Assumptions tab (Low)","2026-08-08","CALCULATED","Hoffman"],
  ["A-112","Hoffman: supportable retail SF, high case",200974,"SF","HOFF","Recalculated from Assumptions tab (High)","2026-08-08","CALCULATED","Hoffman"],
  ["A-113","Hoffman: Phase 1 retail target",215000,"SF","HOFF","Phase1_Backsolve","2026-08-08","CONSULTANT INPUT","Hoffman"],
  ["A-114","Hoffman: captured retail sales, base case",67320185,"$/yr","HOFF","Capture_Model (Base)","2026-08-08","CONSULTANT INPUT","Hoffman"],
  ["A-115","Hoffman: sales needed to support Phase 1 target",118500000,"$/yr","HOFF","Phase1_Backsolve","2026-08-08","CONSULTANT INPUT","Hoffman"],
  // Esri demographics & spending (2026 unless noted)
  ["A-116","Esri: 5-min retail & F&B spending potential (9 categories)",41516387,"$/yr","ESRI","Retail Demand by Industry","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-117","Esri: 10-min retail & F&B spending potential (9 categories)",601643414,"$/yr","ESRI","Retail Demand by Industry","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-118","Esri: 20-min retail & F&B spending potential (9 categories)",3332323150,"$/yr","ESRI","Retail Demand by Industry","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-120","Esri: population, 5-min drive",5499,"persons","ESRI","Executive Summary","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-121","Esri: population, 10-min drive",88868,"persons","ESRI","Executive Summary","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-122","Esri: population, 20-min drive",505762,"persons","ESRI","Executive Summary","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-123","Esri: median household income, 5-min",135531,"$","ESRI","Executive Summary","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-124","Esri: median household income, 10-min",116738,"$","ESRI","Executive Summary","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-125","Esri: median household income, 20-min",109324,"$","ESRI","Executive Summary","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-126","Esri: Menifee City population",121205,"persons","ESRI","Executive Summary, Menifee City","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-127","Esri: employees (daytime workers), 5-min",1669,"jobs","ESRI","Business Summary","2026","ESRI / ARCGIS DATA","Hoffman"],
  ["A-128","Esri: employees (daytime workers), 10-min",15094,"jobs","ESRI","Business Summary","2026","ESRI / ARCGIS DATA","Hoffman"],
  // Esri / Kalibrate traffic counts
  ["A-140","Traffic: I-215 near site (2018 count)",121000,"ADT","ESRI","Traffic Count Profile (113k-121k)","2018","ESRI / ARCGIS DATA","Hoffman"],
  ["A-141","Traffic: Scott Rd at Antelope Rd (highest arterial count)",23300,"ADT","ESRI","Traffic Count Profile","2008","ESRI / ARCGIS DATA","Hoffman"],
  ["A-142","Traffic: Haun Rd at Zeiders Rd",7849,"ADT","ESRI","Traffic Count Profile","2009","ESRI / ARCGIS DATA","Hoffman"],
  // hotel studies
  ["A-150","Kosmont: added rooms Menifee can support near term (high)",250,"rooms","KOS","Conclusions (125-250, beyond Fairfield Inn)","2020","CONSULTANT INPUT","Kosmont"],
  ["A-151","Kosmont: hotel rooms in Menifee (2019) + Fairfield Inn",228,"rooms","KOS","129 rooms (3 hotels) + 99-room Fairfield Inn","2020","CONSULTANT INPUT","Kosmont"],
  ["A-152","HVS Murrieta: stabilized occupancy (120 rooms)",0.77,"%","HVS_M","Forecast of occupancy and ADR","2022-05-11","CONSULTANT INPUT","HVS"],
  ["A-153","HVS Murrieta: stabilized ADR (2027)",177.72,"$/night","HVS_M","Forecast of occupancy and ADR","2022-05-11","CONSULTANT INPUT","HVS"],
  ["A-154","HVS Lake Elsinore: stabilized occupancy (120 rooms)",0.75,"%","HVS_LE","Projection of occupancy and ADR","2024-10-07","CONSULTANT INPUT","HVS"],
  ["A-155","HVS Lake Elsinore: stabilized ADR (2030)",177.85,"$/night","HVS_LE","Projection of occupancy and ADR","2024-10-07","CONSULTANT INPUT","HVS"]
);
// A-031 is stored as a number like every other register value
window.HT_BASE.assumptions.forEach(a=>{ if(typeof a[2]==="string") a[2]=Number(a[2]); });

window.HT_BASE.evidence = {
  // Hoffman Step 11: Esri 2026 drive-time demand by ring + Hoffman's editable capture rates and sales productivity
  retail: {
    rings:["0-5 min","5-10 min","10-20 min"],
    // category, [demand 0-5, 5-10, 10-20], sales $/SF/yr, capture {Low,Base,High} by ring, Phase 1 target SF
    cats:[
      ["Grocery Stores",[11601857,157374313,770951064],650,{Low:[.20,.03,.005],Base:[.30,.05,.01],High:[.40,.08,.02]},40000],
      ["Restaurants & Eating Places",[10727766,143708783,700829658],650,{Low:[.25,.05,.01],Base:[.35,.08,.02],High:[.45,.12,.04]},50000],
      ["General Merchandise",[9686931,130672880,636345993],450,{Low:[.08,.02,.004],Base:[.12,.03,.0075],High:[.18,.05,.015]},25000],
      ["Clothing & Accessories",[2888302,38523800,186989005],500,{Low:[.08,.02,.004],Base:[.12,.03,.0075],High:[.18,.05,.015]},20000],
      ["Furniture & Home Furnishings",[2153522,29101493,140582779],400,{Low:[.05,.015,.003],Base:[.08,.02,.005],High:[.12,.035,.01]},10000],
      ["Health & Personal Care",[1748906,23976565,116337247],600,{Low:[.08,.02,.004],Base:[.12,.03,.0075],High:[.18,.05,.015]},15000],
      ["Sporting / Hobby / Books",[1043531,13900601,66897100],450,{Low:[.08,.02,.004],Base:[.12,.03,.0075],High:[.18,.05,.015]},15000],
      ["Specialty Food Stores",[398296,5409276,26591557],550,{Low:[.15,.03,.005],Base:[.20,.05,.01],High:[.25,.08,.02]},10000],
      ["Miscellaneous Retail",[1267276,17459316,85155333],450,{Low:[.08,.02,.004],Base:[.12,.03,.0075],High:[.18,.05,.015]},30000]
    ],
    occCost:{"Grocery Stores":.04,"Restaurants & Eating Places":.08,"General Merchandise":.06,"Clothing & Accessories":.10,"Furniture & Home Furnishings":.07,"Health & Personal Care":.08,"Sporting / Hobby / Books":.08,"Specialty Food Stores":.07,"Miscellaneous Retail":.08},
    notes:[
      "Capture rates and sales $/SF are Hoffman's illustrative, editable planning assumptions, not measured results.",
      "Esri demand is resident household spending potential, not actual store sales. It leaves out daytime workers and overnight guests, which the Dec 6 Scope of Work asks to be counted separately.",
      "The workbook's Dashboard chart table points at the wrong rows (for example it shows Grocery supportable 3,003 SF, which is the Health & Personal Care figure). The Capture_Model and Phase1_Backsolve tabs are consistent and are what this platform uses.",
      "The workbook only holds Base results. Low and High here are recalculated from its Assumptions tab."
    ]
  },
  // Esri Executive Summary / Business Summary. [metric, 5-min, 10-min, 20-min, Menifee City]
  demographics:[
    ["Population 2020 (Census)",4368,80510,458123,null],
    ["Population 2026",5499,88868,505762,121205],
    ["Population 2031",5900,92857,529043,128746],
    ["Pop. growth 2026-31, % / yr",1.42,0.88,0.90,null],
    ["Households 2026",1741,27871,160281,41046],
    ["Average household size 2026",3.16,3.19,3.15,null],
    ["Median age 2026",35.0,36.8,36.9,40.0],
    ["Median household income 2026",135531,116738,109324,101982],
    ["Median household income 2031",151698,131043,122925,null],
    ["Average household income 2026",153599,139569,134504,null],
    ["Per capita income 2026",48632,44466,42858,null],
    ["Housing units 2026",1919,29194,168564,43448],
    ["Owner-occupied units 2026",1315,20767,115695,32534],
    ["Renter-occupied units 2026",426,7104,44586,null],
    ["Hispanic origin, % 2026",41.7,38.4,43.1,null],
    ["Businesses",184,1972,16611,2005],
    ["Employees (daytime workers)",1669,15094,122711,14353]
  ],
  demoFmt:{"Pop. growth 2026-31, % / yr":"pct","Average household size 2026":"dec","Median age 2026":"dec","Hispanic origin, % 2026":"pct"},
  demoMoney:["Median household income 2026","Median household income 2031","Average household income 2026","Per capita income 2026"],
  demoNotes:"Median home value (20-min) $616,565 in 2026, projected $667,895 in 2031; Menifee City $573,536. Spec figures for 5/10/20-min population and median income match these Esri reports exactly.",
  // Esri / Kalibrate traffic counts nearest the site: [dist mi, street, cross street, year, ADT]
  traffic:[
    [0.40,"Antelope Rd","Garbani Rd",2003,10637],[0.60,"Haun Rd","Zeiders Rd",2009,7849],[0.60,"Antelope Rd","Garbani Rd",2009,9159],
    [0.80,"Scott Rd","Howard Way",2002,8710],[0.80,"I-215","(near site)",2018,113000],[0.80,"I-215","Newport Rd",2012,85000],
    [0.80,"Scott Rd","I-215",2009,17693],[0.90,"I-215 (Escondido Fwy)","",2022,115000],[0.90,"Scott Rd","Antelope Rd",2008,23300],
    [1.10,"Scott Rd","Little Reb Pl",2019,21600],[1.10,"Antelope Rd","Scott Rd",2019,7600],[1.40,"I-215","",2018,121000],[1.50,"Scott Rd","Menifee Rd",2005,14374]
  ],
  // hotel evidence: [study, subject, rooms, stabilized occ, stabilized ADR, RevPAR, other]
  hotels:[
    ["Kosmont Menifee Hotel Analysis (2020)","Menifee citywide market","129 in city (3 midscale hotels) + 99 Fairfield Inn","Weekend: Fri >80%, Sat >90% (comp set 1, 2019)","Fri >$130, Sat >$150","Revenue per room in City $50.65 (2019)","Supports 125-250 more rooms near term beyond the Fairfield Inn; more longer term. Menifee had 0.5 room nights per capita vs 1.8 regional average."],
    ["HVS Murrieta (May 2022)","Upper-midscale limited-service, opening 2025","120","77% (2027 on)","$177.72 (2027), $188.54 (2029)","about $137 at stabilization","Present value at opening $25.1M; all-in cost must stay below that to be feasible."],
    ["HVS Lake Elsinore (Oct 2024)","Extended-stay, opening 2028","120","75% (2030)","$177.85 (2030)","$133.39 (2030)","Development cost $26.78M; 11.7% unlevered IRR, 18.0% equity IRR over 10 years."]
  ],
  // Dec 6 Scope of Work: what changed against the Nov 26 RFP draft and the FR-30..42 modules
  sow:{
    background:["About 108 gross acres under discussion","FAR 1.0 on gross acres, about 4.7 million gross SF","Working program of roughly 2,500 dwelling units, balance non-residential","Legacy is a long-term holder that sells selected parcels to fund what it keeps","Residual land value by use is the key measure: it sets price floors, buyer types and sell / hold"],
    tasks:[
      ["Task 1","Discovery & Market Foundation","1A kick-off (confirm boundary, acreage, City FAR convention incl. structured parking); 1B market & consumer research (corridor trade area, not rings; projections 2031 / 2036 / 2041; residents, daytime workers, overnight guests separately); 1C site & district analysis; 1D feasibility by use carried to residual land value; reference Phase 1 ROM (excluding infrastructure)","FR-30 to FR-40","Project Discovery Conclusion, 20-40 pp PDF"],
      ["Task 2","Program Scenario Testing & Phasing Economics","Supportable program ranges by use; 1,500 / 2,000 / 2,500-unit test; hotel keys, ADR, RevPAR; Phase 1-3 program with triggers; RLV by use and parcel; hold vs sell with price floors; low / base / high with cross-use effects","FR-34, FR-38, FR-39, FR-41","Market-Driven Plan, 20-40 pp PDF + Excel model"],
      ["Task 3","Real Estate Strategy & Design Participation","2 video sessions + 1 in-person day with the design team; positioning; tenant mix framework and anchors; Specific Plan flexibility; acreage and SF per hotel; partner presentation; City meetings","FR-40","Live presentation to Legacy partners"],
      ["Optional","Priced separately","Fiscal & economic impact (record for redesignating the western edge from 2.1-5R / RR5 to EDC-CC); EIFD feasibility; space-by-space merchandising; named grocery / entertainment operator study; extra sessions; hourly advisory","FR-42","Separate"]
    ],
    outOfScope:["Appraisal / opinions of market value","Municipal advisory: bonding capacity, debt sizing, CFD formation and sizing","Parking demand and ratios","Civil, traffic and infrastructure design and cost estimating","Impact-fee credit analysis and grant pursuit","Leasing, negotiation, brokerage and transaction execution","Entitlement processing, Specific Plan, CEQA","Legal services and financing placement"]
  },
  // Where the Drive evidence and the Nov 26 spec disagree. [topic, spec says, new evidence says, size of gap, register ids, what it means]
  variances:[
    ["Supportable retail, near term","267,195 SF near-term program (A-020); 155k-267k SF balanced program (A-036); Ground Review 215k SF","Hoffman: 115,066 SF base (67k low, 201k high) from Esri resident demand","Base is 57% below 267k; even the High case is 66k SF short of 267k","A-020, A-036, A-110, A-111, A-112","Biggest gap. Hoffman counts residents only, so daytime workers, hotel guests and I-215 pass-through demand could close part of it. Do not quote 267k SF as market-supported until Task 1 measures those."],
    ["Phase 1 retail target","Spec Phase 1A pads: QSR / coffee pads + 35-38k SF grocery superpad","Hoffman Phase 1 target 215,000 SF needs $118.5M sales; base captures $67.3M (57% coverage)","99,934 SF gap at base","A-113, A-114, A-115, A-110","Hoffman's own backsolve says 215k SF is not supportable today in any of its three cases."],
    ["Grocery size","35-38k SF daily-needs grocery superpad (C-2)","Hoffman base supports 29,321 SF of grocery (target 40,000)","about 6-9k SF short of the spec superpad","A-110","A 29-30k SF format (specialty / small-format grocer) fits the base case; a 35-38k SF store needs the High capture rates."],
    ["10-min retail / F&B demand","$960M (A-031)","Esri: $601.6M across the 9 categories in Hoffman's model (A-117)","Spec is $358M (60%) higher","A-031, A-117","The spec probably uses a wider definition (all of NAICS 44-45 incl. autos, gas). Confirm the definition before reusing $960M."],
    ["Residential units","2,150 on-site units (A-040); advisory CEQA envelope up to 1,000 (A-042)","Dec 6 Scope of Work: working program of roughly 2,500 DU (A-103)","+350 vs platform baseline; +1,500 vs CEQA envelope","A-040, A-041, A-042, A-103","Legacy restated 2,500 on Dec 6, so it is no longer only a superseded RFP hypothesis. Task 2 tests 1,500 / 2,000 / 2,500."],
    ["Site area","105.19 ac survey (A-001) is the working basis","Dec 6 Scope of Work: about 108 gross acres (A-100)","+2.81 ac","A-001, A-004, A-100","Legacy still uses 108 ac with consultants. Task 1A is to confirm the boundary."],
    ["Development capacity","No FAR target in the Nov 26 SRS / master spec","FAR 1.0 on gross acres, about 4.7M GSF (A-101, A-102)","new figure","A-101, A-102","4.7M GSF is far above the spec program (about 0.3M SF commercial + housing). The study must say what has to be true for that capacity to hold."],
    ["Existing hotel rooms in Menifee","173 rooms at 71.2% occupancy, $148.50 ADR (A-032, A-033)","Kosmont 2020: 129 rooms in 3 hotels + 99-room Fairfield Inn = 228 (A-151)","55 rooms more than the spec","A-032, A-151","Spec figure has no source date. Use a current STR report (DS-07) to settle it."],
    ["Hotel keys","120-key boutique hotel (Core-3)","Kosmont: market supports 125-250 more rooms near term; HVS comps are both 120 rooms","consistent","A-150","Evidence supports the 120-key size."],
    ["Hotel ADR","Target $185 ADR, $125.80 RevPAR (A-034)","HVS stabilized ADR about $178 at 75-77% occupancy, RevPAR about $133-137 (A-153, A-155)","ADR target about $7 (4%) above HVS stabilized; RevPAR target below HVS","A-034, A-153, A-155","Roughly in line. $185 matches HVS Murrieta about 2028-29. The comps are limited-service / extended-stay, not boutique."],
    ["Arterial traffic","24,000-38,000 ADT at grocery / QSR pads (A-035)","Esri / Kalibrate: highest nearby arterial count 23,300 (Scott at Antelope, 2008); Haun Rd 7,849; Antelope at Garbani 9,159-10,637; I-215 113k-121k","Arterial counts are at or below the spec's low end","A-035, A-140, A-141, A-142","Most counts are 2002-2009. Commission new counts (or StreetLight) before using 24k-38k ADT with pad buyers."],
    ["Demographics","5/10/20-min population 5,499 / 88,868 / 505,762; median HH income $135.5k / $116.7k / $109.3k","Esri Executive Summary: same figures","none","A-120 to A-125","Spec matches the Esri reports."],
    ["Consultant scope","Nov 26 RFP draft, Tasks 1-3 + optional","Dec 6 Scope of Work: same three tasks, adds 2041 projections, corridor (not ring) trade area, three consumer groups, FAR convention check; excludes brokerage, appraisal, CFD sizing, parking, cost estimating","scope refinement","—","Modules FR-30 to FR-42 still cover every Task 1-3 item. Add a 2041 year to FR-31 imports."]
  ]
};

window.HT_BASE.conflicts.push(
  ["Supportable retail (Dec 19 data)","Spec near-term program 267,195 SF · Hoffman Step 11 supportable 115,066 SF base (67k low / 201k high) · Hoffman Phase 1 target 215k SF","A-020, A-110…A-113","Task 1 to add daytime-worker, hotel-guest and pass-through demand; see Market Evidence"],
  ["Residential units (Dec 6 SOW)","Dec 6 Scope of Work restates ~2,500 DU as the working program","A-040, A-103","Legacy to confirm which figure the platform publishes"],
  ["Hotel rooms in Menifee","Spec 173 rooms · Kosmont 2020: 129 + 99 Fairfield Inn = 228","A-032, A-151","Current STR report (DS-07)"],
  ["Arterial traffic","Spec 24,000-38,000 ADT · Esri / Kalibrate counts 7,600-23,300 ADT on nearby arterials (mostly 2002-2009)","A-035, A-141","New traffic counts"]
);
