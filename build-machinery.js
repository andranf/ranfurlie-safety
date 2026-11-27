// Builds the reviewed machinery SWPs with their live codes (SWP-14+ machinery, WKS-07+ workshop).
// Codes follow the order they are imported into the Drive Library (nextCode_ in backend/Code.gs).
const fs = require("fs");
const path = require("path");
const { generateSWP } = require("./generate-mch.js");
const applyFixes = require("./mch-fixes.js");

const all = [
  ...require("./mch-data-01-mowers.js"),
  ...require("./mch-data-02-vehicles.js"),
  ...require("./mch-data-03-sprayers-cultivation.js"),
  ...require("./mch-data-04-hand-tools-workshop.js"),
];

// [MCH code, category, applies, machines on the Machines tab]
const PLAN = [
  ["MCH-04", "M", "Crew", ["Toro Tees Mower 1", "Toro Greensmaster 3150-Q 1"]],
  ["MCH-05", "M", "Crew", ["Toro Groundsmaster 4000-D 1"]],
  ["MCH-07", "M", "Crew", ["Greens Mower - Walk Behind 1", "Greens Mower - Walk Behind 2", "Greens Mower - Walk Behind 3", "Greens Mower - Walk Behind 4", "Greens Mower - Walk Behind 5", "Greens Mower - Walk Behind 6", "Toro Flex 2120 Greens Mower 2"]],
  ["MCH-08", "M", "Crew", ["Mower - Walk Behind 1"]],
  ["MCH-09", "M", "Crew", []],
  ["MCH-10", "M", "Crew", ["Fly Mow 1"]],
  ["MCH-11", "M", "Crew", ["Robotic mower 1"]],
  ["MCH-16", "M", "Crew", ["Ute 1", "Mitsubishi Triton GLX Ute 1"]],
  ["MCH-17", "M", "Plant", ["Tractor 1", "Tractor 2", "L5740 1", "JD 3520 Tractor 1", "JD 3520 Tractor 2", "Kubota L5740 Tractor 1"]],
  ["MCH-18", "M", "Plant", ["Massey FL 2850 1", "Massey Ferguson 2850M Tractor 1"]],
  ["MCH-20", "M", "Plant", ["Bucket Loader 1"]],
  ["MCH-23", "M", "Spray", ["Backpack Sprayer 15L 1", "Backpack Sprayer 15L 2", "Backpack Sprayer 15L 3", "Backpack Sprayer 15L 4", "Handheld Sprayer 7L 1", "Green Sprayer 1"]],
  ["MCH-24", "M", "Plant", ["Verti Drain 1", "Verti Drain 2", "Small Verti-Drain 1", "Redexim Verti-Drain 7215 Aerator 1", "Redexim Verti-Drain 7215 Aerator 2"]],
  ["MCH-25", "M", "Plant", ["Seeder 1", "1st Products AerA-vator UA60 Seeder 1"]],
  ["MCH-27", "M", "Crew", ["Top Dresser 1", "Turfco WideSpin 1550 Top Dresser 1"]],
  ["MCH-28", "M", "Crew", ["Trenching Machine 1"]],
  ["MCH-29", "M", "Plant", ["Terra Rake 2.3m 1"]],
  ["MCH-30", "M", "Plant", []],
  ["MCH-31", "M", "Crew", ["Sod Cutter 1"]],
  ["MCH-32", "M", "Crew", ["Greens Roller 1", "Greens Roller 2", "Tru-Turf RE50 Greens Roller 1", "Tru-Turf RE50 Greens Roller 2"]],
  ["MCH-33", "M", "Crew", ["Petrol Roller 1", "Tru-Turf Petrol Greens Roller 1"]],
  ["MCH-34", "M", "Crew", []],
  ["MCH-37", "M", "Crew", ["Backpack Blower 1", "Backpack Blower 2", "Kress Backpack Blower 1", "Electric Blower 1", "Electric Blower 2", "Electric Blower Single 1", "Electric Blower Single 2"]],
  ["MCH-38", "M", "Crew", ["Blower 1", "Blower 2", "Toro Pro Force Blower 1", "Toro Pro Force Blower 2"]],
  ["MCH-39", "M", "Crew", ["Whipper Snipper 1", "Whipper Snipper 2", "Whipper Snipper 3", "Whipper Snipper 4", "Whipper Snipper 5", "Whipper Snipper 6", "Electric Whipper Snipper 1"]],
  ["MCH-40", "M", "Crew", ["Hedge Trimmer 1", "Hedge Trimmer 24\" 1"]],
  ["MCH-41", "M", "Chainsaw", ["Milwaukee Chainsaw 1"]],
  ["MCH-42", "M", "Chainsaw", ["Pole Saw Attachment 1"]],
  ["MCH-44", "M", "Plant", []],
  ["MCH-45", "M", "Plant", []],
  ["MCH-49", "M", "Crew", ["Petro Vibratory Compactor 1", "Wacker Neuson Plate Compactor 1"]],
  ["MCH-50", "M", "Crew", []],
  ["MCH-51", "M", "Crew", ["Water Pump 1", "Honda Water Pump 1"]],
  ["MCH-52", "M", "Plant", ["Slasher VIN 1831 1"]],
  ["MCH-53", "M", "Crew", ["Trailer 1", "Trailer 2", "Trailer 3", "Greensmower Trailers 1", "Greensmower Trailers 2"]],
  ["MCH-55", "M", "Crew", ["Fert Spreader 1", "Gamberini Fertiliser Spreader 1"]],
  ["MCH-56", "M", "Crew", ["Autonomous picker 1"]],
  ["MCH-61", "M", "Plant", []],
  ["MCH-46", "W", "Workshop", ["Welder 1"]],
  ["MCH-47", "W", "Crew", ["Air Compressor 1"]],
  ["MCH-48", "W", "Workshop", ["Drop saw 1"]],
  ["MCH-54", "W", "Crew", []],
  ["MCH-57", "W", "Chainsaw", ["350W 1"]],
  ["MCH-58", "W", "Crew", []],
  ["MCH-59", "W", "Crew", []],
  ["MCH-60", "W", "Workshop", ["Hoist"]],
  ["MCH-62", "W", "Crew", []],
];

const CAT = { M: "Machinery & Plant SWPs", W: "Workshop & Tools" };
let swp = 13, wks = 6;
const codeMap = {};
PLAN.forEach(([mch, c]) => { codeMap[mch] = c === "M" ? "SWP-" + (++swp) : "WKS-" + String(++wks).padStart(2, "0"); });

const reg = JSON.parse(fs.readFileSync("library/documents.json", "utf8"));
const meta = Object.fromEntries(reg.filter(r => r.code.startsWith("MCH-")).map(r => [r.code, r]));

const byCode = Object.fromEntries(all.map(d => [d.code, d]));
const keep = PLAN.map(p => byCode[p[0]]);
applyFixes(keep, codeMap); // also rewrites d.code to the live code

(async () => {
  const manifest = [];
  for (const [i, [mch, c, applies, machines]] of PLAN.entries()) {
    const d = keep[i];
    const code = codeMap[mch];
    if (d.code !== code) throw new Error("code mismatch " + mch);
    await generateSWP(d, "library");
    const short = d.title.replace(/^Safe (Operation|Use) of /, "");
    manifest.push({ mch, code, category: CAT[c], title: short, file: code + ".docx", upload: "SOP " + short.replace(/[\/\\:]/g, "-") + ".docx",
      risk: meta[mch].risk, applies, readSeconds: meta[mch].read_seconds, summary: meta[mch].summary, machines });
  }
  fs.writeFileSync("library/machinery-manifest.json", JSON.stringify(manifest, null, 1));
  const left = JSON.stringify(keep).match(/MCH-\d{2}/g);
  console.log(manifest.length, "built; leftover MCH refs:", left);
})();
