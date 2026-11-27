// Corrections applied on review (28 Nov 2026) before the machinery SWPs went into the Drive Library.
// Each fix mutates the SWP data loaded from mch-data-*.js.

const PRE = "Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.";

const BATTERY_FIRE = "Stop the machine and get clear. If it is safe to, move the machine away from other machines, buildings and fuel. Keep water on it to cool it — lithium battery extinguishers will not stop a lithium fire. Call 000. Stay upwind and keep everyone at least 10 metres back — the smoke is toxic. It can reignite hours later, so keep watching it. Report it in Slack #ohs.";

const NOISE = "No petrol or diesel equipment before 7:00 am or after 8:00 pm on weekdays, or before 9:00 am or after 8:00 pm on weekends and public holidays. Start in the middle of the course and work towards the residential boundaries.";

const HIRED = "If the machine is hired, the hire company is responsible for servicing and repairs — report any fault to the Superintendent straight away so the hire company can be called.";

function walk(v, fn) {
  if (typeof v === "string") return fn(v);
  if (Array.isArray(v)) return v.map(x => walk(x, fn));
  if (v && typeof v === "object") { for (const k of Object.keys(v)) v[k] = walk(v[k], fn); return v; }
  return v;
}

function section(list, heading) { return (list || []).find(s => s.heading === heading); }
function replaceItem(items, from, to) {
  const i = items.indexOf(from);
  if (i < 0) throw new Error("not found: " + from);
  if (to === null) items.splice(i, 1); else items[i] = to;
}
function hazard(d, label) { const h = d.hazards.find(x => x.label === label); if (!h) throw new Error(d.code + " hazard " + label); return h; }

const fixes = {
  "MCH-04": d => {
    d.title = "Safe Operation of Toro Greensmaster 3150-Q Tees Mower";
    d.makeModel = "Toro Greensmaster 3150-Q";
    d.purpose = d.purpose.replace("Toro Greenmaster 3150 triplex reel mower", "Toro Greensmaster 3150-Q triplex reel mower");
    const doc = section(d.preOps, "Documentation").items;
    replaceItem(doc, "Check TurfDog for the day's tee mowing assignment and cutting height (typically 8–12 mm).", "Check TurfDog for the day's tee mowing assignment and cutting height.");
  },
  "MCH-05": d => {
    hazard(d, "Noise & Vibration").desc = "Engine and blade noise is loud enough to damage hearing. Prolonged whole-body vibration on rough terrain causes fatigue and musculoskeletal injury.";
    hazard(d, "Overturning / Rollover").desc = "The machine weighs about 1.9 tonnes. Steep slopes, bunker edges, creek banks and uneven terrain create rollover risk.";
    const mow = section(d.operation, "Mowing").items;
    replaceItem(mow, "Set cutting height per TurfDog instructions (typically 38–65 mm for rough).", "Set cutting height per TurfDog instructions.");
  },
  "MCH-07": d => {
    const s = section(d.preOps, "Safety Systems").items;
    replaceItem(s, "Test the operator presence bail — the reel must stop within 2 seconds of releasing the bail.", "Test the operator presence bail — the reel must stop when the bail is released.");
    replaceItem(s, "Check the emergency stop button.", null);
  },
  "MCH-08": d => { d.makeModel = "Victa / Masport petrol walk-behind mowers"; },
  "MCH-10": d => {
    hazard(d, "Blade Contact").desc = "The cutter (nylon line or blade) spins beneath the deck at high speed with minimal ground clearance. The hovering design means the deck can tilt and expose the cutter more easily than a wheeled mower.";
    hazard(d, "Noise").desc = "The petrol engine is loud — hearing protection is required.";
    hazard(d, "Exhaust Fumes").desc = "Petrol engine exhaust — avoid prolonged use in still air.";
    hazard(d, "Fuel Fire").desc = "Petrol is highly flammable. Never refuel a hot engine.";
    replaceItem(d.ppeMandatory, "Hearing protection — 2-stroke engine noise is severe.", "Hearing protection.");
    const mi = section(d.preOps, "Machine Inspection").items;
    replaceItem(mi, "Check fuel/oil mix level — use the correct 2-stroke ratio as specified by the manufacturer.", "Check fuel and engine oil levels. The HoverPro 450 has a Honda 4-stroke engine — straight unleaded petrol, no 2-stroke mix.");
    replaceItem(mi, "Inspect the blade: sharp, undamaged, securely fastened, balanced.", "Inspect the cutter (nylon line or blade): correctly fitted, undamaged and secure.");
  },
  "MCH-17": d => {
    hazard(d, "Rollover").desc = "Tractors are the leading cause of workplace death in Australian agriculture. Rollover risk on slopes, uneven terrain, near ditches and when towing.";
  },
  "MCH-18": d => {
    d.title = "Safe Operation of Massey Ferguson 2850M Tractor & Front Loader";
    d.makeModel = "Massey Ferguson 2850M with FL front-end loader";
    d.purpose = d.purpose.replace("the Massey Ferguson FL2850 front-end loader", "the Massey Ferguson 2850M tractor and its FL front-end loader");
  },
  "MCH-23": d => {
    replaceItem(d.ppeMandatory, "Respirator or dust mask if required by the label.", "Respirator if required by the label — fitted and seal-checked (CHM-02).");
    const app = section(d.operation, "Application").items;
    replaceItem(app, "Avoid spraying in wind above 10 km/h — handheld sprayers produce fine droplets that drift easily.", "Only spray when the wind is steady between 3 and 15 km/h and blowing away from you and from sensitive areas — follow the label if it is stricter. Do not spray in dead-still conditions.");
    replaceItem(d.postOps, "Dispose of rinse water per label and EPA guidelines.", "Spray the rinse water out over the target area or as the label directs — never into drains or waterways.");
    d.postOps.splice(1, 0, "O-RINGS: WHENEVER A FILTER OR STRAINER IS PULLED OUT, CHECK ITS O-RING IS THERE AND PUT IT BACK IN BEFORE REFITTING. A MISSING O-RING MAKES IT LEAK BADLY.");
    replaceItem(d.maintenance, "Replace O-rings and seals at the first sign of leaking.", "O-RINGS: check every filter O-ring is in place whenever a filter comes out. Replace O-rings and seals at the first sign of leaking.");
  },
  "MCH-28": d => {
    hazard(d, "Noise & Vibration").desc = "Engine and cutting chain noise is extreme — hearing protection is critical.";
  },
  "MCH-29": d => {
    d.purpose = "This procedure covers the safe operation of the Wiedenmann Terra Rake 2.3 m at Ranfurlie Golf Club. The Terra Rake is a tractor-mounted rake with four rows of spring tines, used for dethatching, surface levelling and seedbed preparation. It is not PTO-driven — working depth is set with the castor wheels. Servicing and repairs are logged as work orders in taskTracker.";
    d.hazards = [
      { label: "Tines", desc: "Rows of spring steel tines — puncture and crush injuries when hitching, adjusting depth or clearing the tines." },
      { label: "Hitching / Crush", desc: "Being caught between the tractor and the rake while hitching, unhitching or adjusting the linkage." },
      { label: "Flying Debris", desc: "Stones, thatch and soil clumps thrown by the tines." },
      { label: "Tractor Rollover", desc: "The mounted rake changes the tractor's handling on slopes and when turning." },
      { label: "Noise", desc: "Tractor engine noise during extended operation." },
    ];
    const ins = section(d.preOps, "Inspection").items;
    replaceItem(ins, "Check PTO shaft and guard — guard must cover entire shaft.", "Check the castor wheels and depth setting.");
    replaceItem(ins, "Inspect hydraulic connections for depth adjustment.", "Check the linkage pins and lynch pins are fitted and secure.");
    const tc = section(d.preOps, "Tractor Connection").items;
    replaceItem(tc, "Test PTO at low RPM before engaging on turf.", "Raise and lower the rake once to check it is secure before moving to the work area.");
    const op = section(d.operation, "During Operation").items;
    replaceItem(op, "Engage PTO at low RPM, increase gradually.", "Lower the rake onto the turf while moving slowly.");
    replaceItem(op, "NEVER step over the PTO shaft.", "Never stand between the tractor and the rake while the engine is running.");
    replaceItem(d.postOps, "Disengage PTO. Park safely.", "Lower the rake to the ground. Park safely.");
    replaceItem(d.maintenance, "After each use: Clean, inspect tines, check PTO guard.", "After each use: Clean, inspect tines and tine mountings.");
  },
  "MCH-37": d => {
    const nr = section(d.preOps, "Noise Restrictions").items;
    replaceItem(nr, "Combustion models: Do not operate near boundaries before 7:00 am weekdays or 9:00 am weekends/public holidays (EPA noise regulations).", "Combustion models: " + NOISE);
    replaceItem(d.ppeRecommended, "Chemical-resistant gloves for handling lithium batteries.", null);
  },
  "MCH-38": d => {
    d.title = "Safe Operation of Toro Pro Force Debris Blower";
    d.makeModel = "Toro Pro Force 44552 (tow-behind, wireless remote)";
    d.purpose = "This procedure covers the safe operation of the Toro Pro Force debris blower at Ranfurlie Golf Club. The Pro Force is a tow-behind turbine blower with a Kohler petrol engine. It is towed by a Workman and controlled from the driver's seat with a wireless remote (engine start/stop, throttle and 360° nozzle rotation). It clears leaves, clippings and debris from fairways, paths and car parks and is far more powerful than a backpack blower. Servicing and repairs are logged as work orders in taskTracker.";
    d.hazards = [
      { label: "Extreme Debris Ejection", desc: "The Pro Force produces very high airflow — it throws rocks, sticks and debris much further and faster than a backpack blower. Serious injury to bystanders is a real risk." },
      { label: "Remote Start & Nozzle", desc: "The wireless remote can start the engine and swing the nozzle from the driver's seat — anyone near the blower can be hit by the air blast or debris without warning." },
      { label: "Noise", desc: "Engine and fan noise is very high — hearing protection is critical. EPA noise rules apply." },
      { label: "Towing", desc: "The blower adds weight behind the Workman and changes its handling on slopes, in turns and when reversing. Sharp turns can bring the blower into contact with the vehicle." },
      { label: "Hitching / Crush", desc: "Being caught between the Workman and the blower while hitching or unhitching." },
      { label: "Fuel, Exhaust & Fire", desc: "Petrol engine — hot exhaust and fuel hazards. Leaves and clippings can build up around the engine and catch fire." },
    ];
    replaceItem(d.ppeMandatory, "Long pants.", null);
    d.preOps = [
      { heading: "Machine Inspection", items: [
        "Check engine oil and fuel levels.",
        "Inspect the fan housing, intake screen and nozzle for damage or blockages.",
        "Check tyres and wheels.",
        "Check the hitch pin and clip are fitted correctly to the Workman.",
        "Test the wireless remote: engine start/stop, throttle and nozzle rotation all respond.",
        "Confirm the engine stops from the remote before you start work.",
      ]},
      { heading: "Work Area", items: [
        "Clear the area of large objects that could become projectiles.",
        "Keep people at least 20 metres from the discharge direction.",
        "Noise: " + NOISE,
      ]},
      { heading: "Documentation", items: [PRE, "Check TurfDog for the day's assignment."] },
    ];
    d.operation = [
      { heading: "Towing", items: [
        "Tow with a Workman or another approved utility vehicle only.",
        "Tow at a reduced speed — slower again on slopes and rough ground.",
        "Avoid sharp turns — the blower can swing into the back of the vehicle.",
        "Use a spotter if you need to reverse with the blower attached.",
      ]},
      { heading: "Blowing", items: [
        "Start the engine from the remote only when everyone is clear of the blower and nozzle.",
        "Start at low throttle and increase gradually.",
        "Point the nozzle away from people, buildings, vehicles, windows and golfers.",
        "If anyone walks into the blast zone, drop the throttle or stop the engine from the remote straight away.",
        "Never adjust the nozzle by hand or reach near the intake while the engine is running.",
        "Work with the wind where possible.",
        "Keep the remote with you — never leave it where someone else can start the blower.",
      ]},
    ];
    d.postOps = [
      "Stop the engine from the remote, then turn off the Workman and remove the key.",
      "Let the engine cool before cleaning or refuelling.",
      "Clean leaves and clippings off the engine, housing and intake screen.",
      "Refuel at the fuel bay with the engine cold.",
      "Store the remote with the blower in the shed.",
      "Report any faults or damage in Slack #machinery.",
    ];
    d.maintenance = [
      "Daily: Check oil, clean the intake screen and housing.",
      "Weekly: Inspect the fan, nozzle, tyres and hitch.",
      "Per manufacturer schedule: Full service by the mechanic or Toro dealer. Work orders logged in taskTracker.",
      "Lock out/tag out before maintenance — engine off, spark plug lead off and the remote put away.",
    ];
  },
  "MCH-39": d => {
    const gr = section(d.operation, "Golf Course Rules").items;
    replaceItem(gr, "EPA noise restrictions: combustion trimmers restricted before 7am weekdays, 9am weekends near boundaries.", "EPA noise restrictions: " + NOISE);
  },
  "MCH-42": d => {
    const wa = section(d.preOps, "Work Area").items;
    replaceItem(wa, "Establish exclusion zone: at least TWO tree-lengths.", "Establish an exclusion zone of at least twice the height of the branch being cut.");
  },
  "MCH-44": d => {
    d.purpose = d.purpose.replace("Servicing and repairs are logged as work orders in taskTracker.", HIRED);
    d.maintenance = ["Daily: Check fluids, tyres, articulation, brakes.", HIRED];
  },
  "MCH-45": d => {
    d.purpose = d.purpose.replace("Servicing and repairs are logged as work orders in taskTracker.", HIRED);
    d.maintenance = ["Same daily checks as the 10 Tonne Hydrema SWP.", HIRED];
  },
  "MCH-46": d => {
    const hw = section(d.preOps, "Hot Work Controls").items;
    replaceItem(hw, "On Total Fire Ban days: NO welding outdoors. Indoor welding with permit only.", "On Total Fire Ban days: no welding, grinding or cutting in the open (see OHS-06 Fire Danger Days & Total Fire Bans).");
  },
  "MCH-49": d => {
    hazard(d, "Manual Handling").desc = "The machine is heavy and must be lifted on and off the trailer — use the ramps or a two-person lift.";
  },
  "MCH-55": d => {
    const pc = section(d.preOps, "Product Check").items;
    replaceItem(pc, "Record every product used in the Spray Diary.", null);
  },
  "MCH-58": d => {
    section(d.preOps, "Documentation").items = ["No TurfDog pre-start is needed — check it over before use and report any faults in Slack #machinery."];
  },
  "MCH-61": d => {
    d.purpose = "This procedure covers the safe operation of elevated work platforms (EWPs) at Ranfurlie Golf Club, including scissor lifts and boom lifts. EWPs are used for tree work, building maintenance, sign installation and other tasks at height. Only trained operators may use an EWP, and a High Risk Work Licence is needed for boom-type EWPs with a boom of 11 metres or more. " + HIRED;
    const orq = section(d.preOps, "Operator Requirements").items;
    replaceItem(orq, "Hold valid training certification or High Risk Work Licence (HRWL) for the EWP class (required if platform height exceeds 11 metres).", "Be trained on the type of EWP being used. A High Risk Work Licence (WP class) is required for boom-type EWPs with a boom of 11 metres or more.");
    const wa = section(d.preOps, "Work Area").items;
    replaceItem(wa, "Identify overhead obstructions and powerlines — minimum 6.4 metres clearance from live lines unless specifically authorised.", "Identify overhead obstructions and powerlines. Victorian No Go Zones: stay at least 3 metres from powerlines on poles and 6.4 metres from lines on towers unless a spotter and the required permission are in place.");
    replaceItem(d.ppeMandatory, "Safety harness with lanyard attached to the platform anchor point — MANDATORY when in the platform.", "Safety harness with lanyard attached to the platform anchor point — MANDATORY in boom-type EWPs, and in scissor lifts where the manufacturer requires it.");
    const op = section(d.operation, "During Operation").items;
    replaceItem(op, "Attach your safety harness lanyard to the anchor point before raising.", "Attach your safety harness lanyard to the anchor point before raising (boom-type EWPs, and scissor lifts where required).");
    d.maintenance = ["Daily: Pre-start inspection before every use.", "Annual major inspection is MANDATORY — check the logbook is current before use.", HIRED];
  },
  "MCH-62": d => {
    const ca = section(d.preOps, "Charging Area").items;
    replaceItem(ca, "Ensure a Class D fire extinguisher (or lithium battery-rated extinguisher) is accessible.", "Keep a hose or water supply within reach of the charging area — lithium battery extinguishers will not stop a lithium fire.");
  },
};

module.exports = function applyFixes(all, codeMap) {
  for (const d of all) {
    if (fixes[d.code]) fixes[d.code](d);
    // Battery fires: Andrew's advice from the extinguisher service contractor (Nov 2026)
    if (d.emergency) d.emergency.forEach(e => {
      if (/battery fire/i.test(e.label)) e.text = (/robot|autonomous/i.test(d.title) ? "Press the emergency stop on the machine or in the app. " : "") + BATTERY_FIRE;
    });
    // One pre-start line is enough
    (d.preOps || []).forEach(s => {
      if (s.items.includes(PRE)) s.items = s.items.filter(x => x !== "Complete the TurfDog pre-start before every use.");
    });
    walk(d, s => {
      s = s.replace(/Dial Before You Dig \(DBYD\)/g, "Before You Dig Australia (BYDA)").replace(/\bDBYD\b/g, "BYDA");
      s = s.replace(/\bMCH-(\d{2})\b/g, (m, n) => codeMap["MCH-" + n] || m);
      return s;
    });
  }
};
