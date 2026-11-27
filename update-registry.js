const fs = require("fs");
const path = require("path");

const registryPath = path.join(__dirname, "library", "documents.json");
const existing = JSON.parse(fs.readFileSync(registryPath, "utf8"));

const mchEntries = [
  { code: "MCH-01", title: "JD 2550 Greens Mower", risk: "Medium", applies: "Operators", read_seconds: 300, summary: "Safe operation of the John Deere 2550 Precision Cut triplex greens mower — pre-start checks, reel hazards, greens mowing procedures and post-operational care." },
  { code: "MCH-02", title: "JD 7700A/8000A Fairway Mower", risk: "Medium", applies: "Operators", read_seconds: 300, summary: "Safe operation of the John Deere 7700A and 8000A fairway reel mowers — slope safety, ROPS, clipping fire prevention and bystander exclusion." },
  { code: "MCH-03", title: "JD Z977R Zero Turn Mower", risk: "Medium", applies: "Operators", read_seconds: 300, summary: "Safe operation of the John Deere Z977R zero-turn mower — unique rollover risks from dual-lever steering, debris ejection and slope handling." },
  { code: "MCH-04", title: "Toro Greenmaster 3150 Tees Mower", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Toro Greenmaster 3150 triplex tees mower — tee complex hazards, reel safety and golfer interaction." },
  { code: "MCH-05", title: "Toro 4000D Rough Mower", risk: "Medium", applies: "Operators", read_seconds: 300, summary: "Safe operation of the Toro 4000D rough mower — rotary blade debris ejection, rollover risk on slopes and clipping fire prevention." },
  { code: "MCH-06", title: "Greensmaster eTriFlex 3370", risk: "Medium", applies: "Operators", read_seconds: 300, summary: "Safe operation of the Toro eTriFlex 3370 electric-hybrid greens mower — lithium battery safety, quiet operation awareness and charging procedures." },
  { code: "MCH-07", title: "Toro Greensmaster eFlex 2120", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Toro eFlex 2120 walk-behind electric greens mower — reel hazards, battery safety and quiet operation golfer awareness." },
  { code: "MCH-08", title: "Walk-Behind Mower (Masport/Victa)", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of petrol walk-behind rotary mowers — blade contact prevention, debris ejection, refuelling and noise hazards." },
  { code: "MCH-09", title: "Husqvarna LC347IVX Battery Mower", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Husqvarna LC347IVX battery mower — rotary blade hazards, lithium battery safety and quiet operation precautions." },
  { code: "MCH-10", title: "Toro Hover Pro 450", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Toro Hover Pro 450 hover mower — slope control, loss-of-control risks and physically demanding operation on steep banks." },
  { code: "MCH-11", title: "Kress KR233 Robotic Mower", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe deployment of the Kress KR233 robotic mower — autonomous operation supervision, obstacle detection verification and golfer safety." },
  { code: "MCH-12", title: "Turf Troniq / RMS Autonomous Mower", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the Turf Troniq/RMS autonomous fairway mower — GNSS navigation, manual and autonomous modes, supervision requirements and emergency remote." },
  { code: "MCH-13", title: "JD HPX815E Gator", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the John Deere HPX815E Gator utility vehicle — rollover prevention, load securing, speed limits and golfer interaction." },
  { code: "MCH-14", title: "Yamaha UMX Heavy Duty", risk: "Medium", applies: "Operators", read_seconds: 180, summary: "Safe operation of the Yamaha UMX Heavy Duty utility vehicle — driving rules, load securing and course speed limits." },
  { code: "MCH-15", title: "Toro GTX Lithium Workman", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Toro GTX Lithium electric utility vehicle — quiet operation awareness, battery safety and charging procedures." },
  { code: "MCH-16", title: "Mitsubishi Triton Ute", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Mitsubishi Triton ute — road rules compliance, load securing, towing and on-course driving procedures." },
  { code: "MCH-17", title: "JD 3520 / Kubota L5740 Tractor", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the JD 3520 and Kubota L5740 tractors — PTO entanglement prevention, rollover, hitching implements and hydraulic safety." },
  { code: "MCH-18", title: "Massey Ferguson FL2850 Front Loader", risk: "High", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Massey Ferguson FL2850 front loader — tip-over prevention, load management, visibility and hydraulic hazards." },
  { code: "MCH-19", title: "New Holland C227 Track Loader", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the New Holland C227 track loader — turf protection, golf course-specific procedures, hydraulic safety and environmental care." },
  { code: "MCH-20", title: "Titan Bucket Loader", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Titan bucket loader attachment — hitching, load management, tip-over prevention and dumping procedures." },
  { code: "MCH-21", title: "JD HD 200 Boom Sprayer", risk: "High", applies: "Spray", read_seconds: 300, summary: "Safe operation of the John Deere HD200 greens sprayer — chemical safety, label compliance, mixing, calibration, drift control, valve positions and Spray Diary records." },
  { code: "MCH-22", title: "Toro Multi-Pro 5800 Sprayer", risk: "High", applies: "Spray", read_seconds: 300, summary: "Safe operation of the Toro 5800 fairway sprayer — GPS-guided application, chemical safety, drift prevention and record keeping." },
  { code: "MCH-23", title: "Handheld Sprayers (BA Pumps/Milwaukee)", risk: "High", applies: "Spray", read_seconds: 240, summary: "Safe use of handheld and backpack sprayers — close-contact chemical exposure risks, ergonomic strain, nozzle safety and decontamination." },
  { code: "MCH-24", title: "Redexim Verti-Drain 7007/7215", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the Redexim Verti-Drain — PTO entanglement prevention, underground services awareness and tine-strike hazards." },
  { code: "MCH-25", title: "1st Product UA60 Aera-Vator Seeder", risk: "High", applies: "Operators", read_seconds: 240, summary: "Safe operation of the UA60 Aera-Vator — PTO safety, vibrating tine hazards, seed handling and manual handling during loading." },
  { code: "MCH-26", title: "Toro ProCore 648s", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Toro ProCore 648 walk-behind aerator — coring tine hazards, foot protection and hydraulic safety." },
  { code: "MCH-27", title: "Turfco 1550 WS Top Dresser", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Turfco WideSpin 1550 top dresser — spinning mechanism hazards, conveyor safety and dust inhalation." },
  { code: "MCH-28", title: "TrenchMaster 150", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the TrenchMaster 150 trencher — rotating chain hazards, underground services identification and trench collapse prevention." },
  { code: "MCH-29", title: "Wiedenmann Terra Rake 2.3m", risk: "High", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Wiedenmann Terra Rake — PTO entanglement, rotating tine hazards and debris ejection." },
  { code: "MCH-30", title: "Kanga 1.5m Landscape Rake", risk: "Medium", applies: "Operators", read_seconds: 180, summary: "Safe operation of the Kanga 1.5m landscape rake — hitching safety, debris ejection and tractor handling with implements." },
  { code: "MCH-31", title: "Sod Cutter", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the sod cutter — oscillating blade hazards, vibration management and work area preparation." },
  { code: "MCH-32", title: "Tru Turf RE50 Electric Roller", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Tru Turf RE50 electric green roller — rollover prevention on slopes, battery safety and towing procedures." },
  { code: "MCH-33", title: "Tru Turf RB70 Petrol Roller", risk: "Medium", applies: "Operators", read_seconds: 180, summary: "Safe operation of the Tru Turf RB70 petrol roller — same as RE50 plus fuel safety and increased noise hazards." },
  { code: "MCH-34", title: "JD 1200A Bunker Rake", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the John Deere 1200A bunker rake — rollover on bunker faces, sand debris and golfer interaction." },
  { code: "MCH-35", title: "Toro Sand Pro 5040 / Bunker Rake", risk: "Medium", applies: "Operators", read_seconds: 180, summary: "Safe operation of the Toro Sand Pro 5040 bunker rake — same bunker hazards as JD 1200A with Toro-specific controls." },
  { code: "MCH-36", title: "Toro 3040 Bunker Rake", risk: "Medium", applies: "Operators", read_seconds: 180, summary: "Safe operation of the Toro Sand Pro 3040 smaller bunker rake — same hazards as larger bunker rakes despite smaller size." },
  { code: "MCH-37", title: "Backpack Blower", risk: "Medium", applies: "Operators", read_seconds: 300, summary: "Safe operation of backpack blowers (combustion and battery) — noise restrictions, debris ejection, ergonomic strain and EPA compliance." },
  { code: "MCH-38", title: "Toro ProForce 44552 Blower", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Toro ProForce 44552 stand-on blower — extreme debris ejection, 20-metre exclusion zone and rollover risk." },
  { code: "MCH-39", title: "Whipper Snipper — Stihl FS420", risk: "Medium", applies: "Operators", read_seconds: 300, summary: "Safe operation of the Stihl FS420 brush cutter — cutting head hazards, debris ejection, vibration management and harness use." },
  { code: "MCH-40", title: "Hedge Trimmers (Husqvarna/Stihl)", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of powered hedge trimmers — exposed blade hazards, working at height, vibration and falling branch risks." },
  { code: "MCH-41", title: "Chainsaws (Milwaukee/Husqvarna)", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of chainsaws — kickback prevention, mandatory chainsaw PPE, falling limb hazards and competency requirements." },
  { code: "MCH-42", title: "Pole Saw (Husqvarna/Milwaukee)", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of pole saws — overhead cutting hazards, falling branch strikes, fatigue management and exclusion zones." },
  { code: "MCH-43", title: "Kobelco 3.6t Excavator", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the Kobelco 3.6t excavator — rollover, underground services, crush zones, hydraulic injection and DBYD compliance." },
  { code: "MCH-44", title: "10 Tonne Hydrema", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the Hydrema 10 tonne articulated dumper — massive machine weight, tipping hazards, ground stability and visibility." },
  { code: "MCH-45", title: "9 Tonne Front Dumper / Moxy", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the 9 tonne Moxy front dumper — forward tipping zone awareness, spotter requirements and ground stability." },
  { code: "MCH-46", title: "Welder (Cigweld)", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of welding equipment — arc eye prevention, fire controls, fume extraction, electrical safety and hot work permits." },
  { code: "MCH-47", title: "Air Compressor (McMillan CP19)", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the air compressor — pressurised air penetration hazard, hose whip, tank inspection and tyre inflation safety." },
  { code: "MCH-48", title: "Drop Saw (Ozito)", risk: "High", applies: "Operators", read_seconds: 240, summary: "Safe operation of the drop saw — blade contact prevention, kickback, dust hazards and workpiece securing." },
  { code: "MCH-49", title: "Compactor Plate (Wacker Neuson VPH70)", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of the compactor plate — extreme hand-arm vibration, foot crush risk and exhaust fumes in confined spaces." },
  { code: "MCH-50", title: "Earth Auger (Stihl BT131-Z)", risk: "High", applies: "Operators", read_seconds: 240, summary: "Safe operation of the earth auger — torque reaction and spin hazard, underground services and vibration management." },
  { code: "MCH-51", title: "Honda Water Pump", risk: "Medium", applies: "Operators", read_seconds: 180, summary: "Safe operation of the Honda water pump — drowning risk near water, exhaust fumes in low areas and discharge management." },
  { code: "MCH-52", title: "Silvan Slasher", risk: "High", applies: "Operators", read_seconds: 240, summary: "Safe operation of the Silvan slasher — PTO entanglement, lethal debris ejection at distance and hidden hazards in long grass." },
  { code: "MCH-53", title: "Trailers (Dean/Roshar)", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe towing of trailers — hitching procedures, safety chains, load securing, road rules and towing stability." },
  { code: "MCH-54", title: "Manual Fork Stacker (BIS FSR001)", risk: "Medium", applies: "Operators", read_seconds: 180, summary: "Safe operation of the manual fork stacker — load capacity, tip-over prevention, pinch points and flat-surface-only operation." },
  { code: "MCH-55", title: "Fertiliser Spreaders (KSAB/Gamberini)", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe operation of fertiliser spreaders — chemical exposure, dust inhalation, calibration and waterway protection." },
  { code: "MCH-56", title: "FJDynamics Autonomous Ball Picker", risk: "Medium", applies: "Operators", read_seconds: 240, summary: "Safe deployment of the FJDynamics autonomous ball picker — driving range collision hazards, golf ball impacts and GNSS navigation." },
  { code: "MCH-57", title: "Chainsaw Sharpener (Tecomec 350W)", risk: "Medium", applies: "Operators", read_seconds: 180, summary: "Safe operation of the chainsaw chain sharpener — grinding wheel contact, sparks, metal fragment eye hazards." },
  { code: "MCH-58", title: "Karcher S6 Push Sweeper", risk: "Low", applies: "All", read_seconds: 180, summary: "Safe operation of the Karcher S6 manual push sweeper — ergonomic strain, dust management and hopper emptying." },
  { code: "MCH-59", title: "Diesel Heater (Lavor PT70)", risk: "High", applies: "All", read_seconds: 240, summary: "Safe operation of the diesel heater — carbon monoxide ventilation requirement, fire prevention and burn hazards." },
  { code: "MCH-60", title: "Molnar SM440-A 4-Post Hoist", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of the 4-post vehicle hoist — vehicle fall prevention, safety lock verification, capacity limits and emergency procedures." },
  { code: "MCH-61", title: "Elevated Work Platform (EWP)", risk: "High", applies: "Operators", read_seconds: 300, summary: "Safe operation of elevated work platforms — fall from height prevention, harness requirements, power line clearance and wind limits." },
  { code: "MCH-62", title: "Lithium-Ion Batteries & Equipment", risk: "High", applies: "All", read_seconds: 300, summary: "Safe handling, charging, storage and disposal of all lithium-ion battery equipment — thermal runaway prevention, charging area requirements and emergency response." },
];

// Build the full MCH entries
const newEntries = mchEntries.map(e => ({
  code: e.code,
  title: e.title,
  category: "Machinery & Equipment",
  risk: e.risk,
  applies: e.applies,
  read_seconds: e.read_seconds,
  summary: e.summary,
  held: false,
  file: `${e.code}.docx`,
}));

// Merge: keep existing, add MCH entries
const merged = [...existing, ...newEntries];

fs.writeFileSync(registryPath, JSON.stringify(merged, null, 1) + "\n");
console.log(`Registry updated: ${existing.length} existing + ${newEntries.length} MCH = ${merged.length} total entries.`);
