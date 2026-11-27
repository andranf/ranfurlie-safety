// MCH-21 through MCH-36: Sprayers, Cultivation, Grounds Equipment

module.exports = [
  // ─── MCH-21: JD HD 200 Boom Sprayer ───
  {
    code: "MCH-21",
    title: "Safe Operation of JD HD 200 Boom Sprayer",
    makeModel: "John Deere HD 200",
    purpose: "This procedure ensures the safe and effective use of the John Deere HD200 sprayer for herbicide, fungicide, insecticide and plant growth regulator applications at Ranfurlie Golf Club. It incorporates Victorian regulatory requirements, label compliance, record-keeping using Spray Diary and work orders in taskTracker. The HD200 is a dedicated greens sprayer — precision application is critical.",
    hazards: [
      { label: "Chemical Exposure", desc: "Skin contact, inhalation or ingestion of pesticides causing irritation, poisoning or long-term health issues. Some products are systemic and absorb rapidly through skin." },
      { label: "Incorrect PPE Usage", desc: "Failure to follow label-specific PPE requirements can result in serious acute or chronic health effects." },
      { label: "Environmental Contamination", desc: "Pesticides can contaminate watercourses, soil or non-target vegetation if misapplied or spilled." },
      { label: "Drift & Runoff", desc: "Spray drift can harm neighbouring properties, waterways and sensitive ecosystems. Runoff carries chemicals into drains." },
      { label: "Equipment Failure", desc: "Faulty or poorly maintained sprayers cause leaks, uneven application or operator exposure." },
      { label: "Slip, Trip & Fall", desc: "Wet or uneven terrain during spraying, slippery tank surfaces during mixing." },
      { label: "Reputation & Legal Risk", desc: "Non-compliance with pesticide laws and poor record-keeping can lead to fines, EPA notices and community complaints." },
    ],
    ppeMandatory: [
      "Chemical-resistant gloves — as specified on the product label.",
      "Long-sleeve shirt and long pants — minimum requirement for all spray operations.",
      "Safety goggles or face shield — eye protection from splashes.",
      "Respirator or dust mask — if indicated on the label or SDS.",
      "Steel-capped boots with slip-resistant soles.",
    ],
    ppeRecommended: [
      "Chemical-resistant apron or coveralls for concentrated products.",
      "Additional PPE as specified on specific product labels — always read the label first.",
    ],
    preOps: [
      { heading: "Read the Label", items: [
        "ALWAYS read the entire label before opening any chemical container.",
        "Note specific PPE requirements, mixing ratios, application rates and restrictions (wind speed, temperature, buffer zones).",
        "The label is the law — follow all label instructions.",
      ]},
      { heading: "Sprayer Inspection", items: [
        "Check hoses, nozzles and tank for leaks, cracks or blockages.",
        "Ensure pressure gauges, valves and nozzles are operational.",
        "Verify that previous chemicals have been fully cleaned from the tank to avoid cross-contamination.",
        "Check the agitation system is working.",
        "Confirm round yellow agitator valve is OPEN for mixing — this valve must be SHUT before spraying.",
        "Confirm red recirculation tap (back right) is SHUT — if left open the JD won't get up to pressure.",
      ]},
      { heading: "Calibration", items: [
        "Calibrate the sprayer based on label specifications for nozzle flow rate, pressure and ground speed.",
        "Use Spray Diary software to record calibration settings.",
        "Perform a small test spray on a non-critical area to verify accuracy.",
      ]},
      { heading: "Weather Conditions", items: [
        "Do not spray in winds above 15 km/h to prevent drift.",
        "Avoid spraying in temperatures above 30°C or during rain unless the label specifies otherwise.",
        "Record weather conditions in Spray Diary.",
      ]},
      { heading: "Chemical Check", items: [
        "Confirm the chemical is approved for use in Victoria and suitable for the target area.",
        "Inspect containers for labels, seals and expiration dates.",
        "Record every product used in the Spray Diary.",
      ]},
    ],
    operation: [
      { heading: "Mixing", items: [
        "Mix ONLY in the designated chemical mixing area with spill containment.",
        "Wear PPE as indicated on the label — put PPE on BEFORE opening any containers.",
        "Fill the tank halfway with water, then add the chemical to reduce splashing.",
        "Agitate the mixture using the HD200's agitation system (yellow valve OPEN).",
        "NEVER mix more chemical than needed for the application.",
        "Triple-rinse all empty containers and add rinse water to the tank.",
        "BEFORE SPRAYING: CLOSE the round yellow agitator valve. CLOSE the red recirculation tap (back right). Both left open and the JD won't get up to pressure.",
      ]},
      { heading: "Application", items: [
        "Adjust boom height and nozzle spacing per the chemical's coverage requirements.",
        "Maintain consistent ground speed and pressure as per calibration.",
        "Spray from the centre of the area outward, avoiding sensitive boundaries (waterways, trees, neighbouring properties).",
        "Overlap passes slightly for consistent coverage — avoid double-spraying to prevent over-application.",
        "Monitor the pressure gauge throughout the application.",
      ]},
      { heading: "Drift Control", items: [
        "Use drift-reduction nozzles where required.",
        "Operate at low pressure to minimise fine droplets.",
        "Apply buffer zones as indicated on the label, particularly near water sources.",
        "If wind picks up during spraying, STOP and wait for conditions to improve.",
      ]},
      { heading: "Record Keeping", items: [
        "Log all spray details in Spray Diary: chemical used, rate, area covered, operator, date, time, weather, calibration settings.",
        "Tell the Superintendent when a product is running low so it can be reordered.",
        "Records must be kept for at least 3 years as required by Victorian legislation.",
      ]},
    ],
    emergency: [
      { label: "Chemical Splash to Skin or Eyes", text: "Immediately flush with clean water for at least 15 minutes. Remove contaminated clothing. Refer to the SDS for specific first aid. Call Poisons Info: 13 11 26. Seek medical attention." },
      { label: "Chemical Spill", text: "Stop the sprayer. Contain the spill with the spill kit in the chemical mixing area. Prevent runoff into drains or waterways. Report to supervisor. Clean up per EPA guidelines." },
      { label: "Inhalation", text: "Move to fresh air immediately. If breathing is difficult, call 000. Refer to SDS for specific first aid." },
      { label: "Equipment Failure During Spraying", text: "Stop the sprayer immediately. Do not attempt field repairs on pressurised systems. Park safely and report." },
    ],
    postOps: [
      "CLEANING IS CRITICAL — rinse the tank, all lines and nozzles with clean water immediately after use.",
      "When cleaning, check that filters are seated correctly with their O-rings in place. A lost O-ring makes the filter leak.",
      "Dispose of rinse water per the product label and EPA Victoria guidelines — never dump on ground or into drains.",
      "Inspect the sprayer for wear or damage: nozzles, hoses, gaskets, boom sections.",
      "Log maintenance actions on the taskTracker work order.",
      "Store the sprayer in the designated area — clean and dry.",
      "Return all unused chemicals to the locked chemical store in their original containers.",
      "Remove and properly dispose of or store PPE. Wash hands and face thoroughly.",
    ],
    maintenance: [
      "After each use: Full rinse of tank, lines, boom and nozzles. Check all connections.",
      "Weekly: Inspect nozzle wear (replace if flow rate has changed), check pressure gauge calibration.",
      "FILTER O-RINGS: Every time a filter is pulled out for cleaning or inspection, CHECK the O-ring is still there and make sure it goes back in before refitting. Lost O-rings make filters leak.",
      "VALVES CHECK: Before and after every use, confirm round yellow agitator valve position and red recirculation tap position.",
      "Per manufacturer schedule: Full sprayer service. Work orders logged in taskTracker.",
      "Nozzle tips should be replaced at least annually or sooner if flow rate testing shows wear.",
    ],
  },

  // ─── MCH-22: Toro Multi-Pro 5800 Sprayer ───
  {
    code: "MCH-22",
    title: "Safe Operation of Toro Multi-Pro 5800 Sprayer",
    makeModel: "Toro Multi-Pro 5800",
    purpose: "This procedure ensures the safe and effective use of the Toro Multi-Pro 5800 sprayer for herbicide, fungicide, insecticide and plant growth regulator applications at Ranfurlie Golf Club. The 5800 is used for fairway, rough and large-area applications with its GPS-based control system for precision application. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Chemical Exposure", desc: "Same chemical exposure risks as MCH-21 — skin contact, inhalation, ingestion of pesticides." },
      { label: "Incorrect PPE", desc: "Failure to follow label-specific PPE requirements." },
      { label: "Environmental Contamination", desc: "Large-area spraying increases the risk of drift and contamination if conditions change." },
      { label: "Drift & Runoff", desc: "The larger boom covers more area but drift risk increases in variable wind conditions." },
      { label: "Equipment Failure", desc: "GPS system failure can cause missed areas or double-application." },
      { label: "Slip, Trip & Fall", desc: "Climbing on and off the machine. Wet, slippery tank surfaces." },
      { label: "Reputation & Legal Risk", desc: "Same as MCH-21." },
    ],
    ppeMandatory: [
      "Chemical-resistant gloves — as specified on the product label.",
      "Long-sleeve shirt and long pants.",
      "Safety goggles or face shield.",
      "Respirator or dust mask — if indicated on the label or SDS.",
      "Steel-capped boots with slip-resistant soles.",
    ],
    ppeRecommended: [
      "Chemical-resistant apron or coveralls for concentrated products.",
      "Additional PPE as specified on specific product labels.",
    ],
    preOps: [
      { heading: "Read the Label", items: [
        "ALWAYS read the entire label before opening any chemical container.",
        "Note PPE requirements, mixing ratios, rates and restrictions.",
        "The label is the law.",
      ]},
      { heading: "Sprayer Inspection", items: [
        "Inspect the boom structure for damage — ensure it is secure and stable.",
        "Check hoses, nozzles and tank for leaks, cracks or blockages.",
        "Verify the GPS-based control system is functioning — this ensures precision and minimises drift.",
        "Ensure pressure gauges, valves and nozzles are operational.",
        "Confirm that previous chemicals have been fully cleaned from the tank.",
      ]},
      { heading: "Calibration", items: [
        "Calibrate using Spray Diary software — boom height, nozzle flow rate, pressure and ground speed.",
        "Test spray using the adjustable boom settings to verify consistent application across all nozzles.",
      ]},
      { heading: "Weather & Chemical Checks", items: [
        "Same weather restrictions as MCH-21: no spray above 15 km/h wind, avoid >30°C unless label permits.",
        "Record weather in Spray Diary.",
        "Confirm chemical approval and check containers.",
        "Record every product used in the Spray Diary.",
      ]},
    ],
    operation: [
      { heading: "Mixing", items: [
        "Mix ONLY in the designated chemical mixing area.",
        "Same mixing procedures as MCH-21.",
        "Use the 5800's built-in agitation system for thorough mixing.",
        "Never mix more than needed.",
      ]},
      { heading: "Application", items: [
        "Adjust boom height and nozzle spacing per chemical requirements.",
        "Use the GPS-based control system to track spray patterns and ensure accurate, even application.",
        "Maintain consistent ground speed and pressure as per calibration.",
        "Spray from the centre outward, avoiding sensitive boundaries.",
        "Overlap passes slightly — the GPS system assists with tracking.",
      ]},
      { heading: "Drift Control & Records", items: [
        "Same drift control measures as MCH-21.",
        "Log all spray details in Spray Diary.",
        "Tell the Superintendent when a product is running low so it can be reordered.",
        "Records kept for at least 3 years.",
      ]},
    ],
    emergency: [
      { label: "Chemical Splash", text: "Flush with water for 15+ minutes. Remove contaminated clothing. Call Poisons Info: 13 11 26. Seek medical attention." },
      { label: "Chemical Spill", text: "Stop sprayer. Contain with spill kit. Prevent drain or waterway contamination. Report to supervisor." },
      { label: "Inhalation", text: "Move to fresh air. Call 000 if breathing is difficult." },
    ],
    postOps: [
      "Use the 5800's self-cleaning system to rinse tank, lines and nozzles immediately after use.",
      "When cleaning, check that all filters are seated correctly with their O-rings in place. A lost O-ring makes the filter leak.",
      "Dispose of rinse water per label and EPA Victoria guidelines.",
      "Inspect for wear or damage.",
      "Maintenance logged as work orders in taskTracker.",
      "Store the sprayer clean and dry.",
      "Return unused chemicals to the locked store.",
      "Remove PPE, wash hands and face.",
    ],
    maintenance: [
      "After each use: Full rinse, check connections, inspect nozzles.",
      "Weekly: Nozzle wear check, pressure gauge calibration, GPS system check.",
      "FILTER O-RINGS: Every time a filter is pulled out, check the O-ring is there and goes back in. Lost O-rings cause leaks.",
      "Per manufacturer schedule: Full service by Toro dealer. Work orders logged in taskTracker.",
      "Replace nozzle tips annually or sooner if flow rate testing shows wear.",
    ],
  },

  // ─── MCH-23: Handheld Sprayers ───
  {
    code: "MCH-23",
    title: "Safe Operation of Handheld Sprayers",
    makeModel: "BA Pumps GK75 / Milwaukee Backpack Sprayer",
    purpose: "This procedure covers the safe use of handheld and backpack sprayers at Ranfurlie Golf Club. These sprayers are used for spot-spraying weeds, treating small areas, applying wetting agents and other targeted chemical applications. Despite being smaller than boom sprayers, the same chemical safety requirements apply. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Chemical Exposure", desc: "Direct contact risk is HIGHER with handheld sprayers because the operator is closer to the spray and the nozzle. Splashback onto hands, arms and face is common." },
      { label: "Ergonomic Strain", desc: "Backpack sprayers weigh 15–25 kg when full. Carrying for extended periods causes back, shoulder and neck strain." },
      { label: "Pressurisation", desc: "Manual pump sprayers build internal pressure. Over-pressurising can cause hose failure or spray-back." },
      { label: "Nozzle Blockage", desc: "Blocked nozzles can cause sudden spray when cleared, directing chemical towards the operator." },
      { label: "Drift", desc: "Even small sprayers produce drift in windy conditions." },
      { label: "Contamination", desc: "Using a sprayer that has not been properly rinsed from a previous chemical can damage non-target turf or plants." },
    ],
    ppeMandatory: [
      "Chemical-resistant gloves — mandatory for ALL handheld spraying.",
      "Safety goggles or face shield — splashback risk is high.",
      "Long-sleeve shirt and long pants.",
      "Steel-capped boots.",
      "Respirator or dust mask if required by the label.",
    ],
    ppeRecommended: [
      "Chemical-resistant apron when mixing concentrated chemicals.",
      "Sunscreen and hat.",
    ],
    preOps: [
      { heading: "Read the Label", items: [
        "Read the label before every application — even if you have used the product before.",
        "Note PPE requirements, application rate and any buffer zone requirements.",
      ]},
      { heading: "Sprayer Inspection", items: [
        "Check the tank for cracks or leaks.",
        "Inspect the hose, wand and nozzle for damage or blockages.",
        "Test the pump mechanism — ensure it builds and holds pressure.",
        "Confirm the sprayer is clean and free of previous chemical residue.",
        "Check the adjustable nozzle for correct spray pattern.",
      ]},
      { heading: "Documentation", items: [
        "Log the chemical, rate and target area in Spray Diary before starting.",
        "Record every product used in the Spray Diary.",
      ]},
    ],
    operation: [
      { heading: "Mixing", items: [
        "Mix in the designated chemical mixing area only.",
        "Wear full PPE before opening any chemical container.",
        "Measure chemicals accurately — use graduated measuring jugs.",
        "Add chemical to water (not water to chemical) to minimise splashing.",
        "Do not over-fill the tank — leave room for agitation and pressure.",
      ]},
      { heading: "Application", items: [
        "Carry the sprayer using both shoulder straps (backpack type) to distribute weight evenly.",
        "Maintain a steady walking pace for even application.",
        "Hold the wand at the correct height above the target — typically 30–50 cm.",
        "Spray downwind where possible to minimise operator exposure.",
        "Avoid spraying in wind above 10 km/h — handheld sprayers produce fine droplets that drift easily.",
        "Do not eat, drink or smoke while spraying.",
        "Take breaks every 30 minutes to manage fatigue from carrying the sprayer.",
      ]},
      { heading: "Records", items: [
        "Log all spray details in Spray Diary after completing the application.",
        "Note any areas missed or issues encountered.",
      ]},
    ],
    emergency: [
      { label: "Chemical Splash to Skin/Eyes", text: "Flush with clean water for 15+ minutes. Remove contaminated clothing. Call Poisons Info: 13 11 26." },
      { label: "Nozzle Blockage", text: "Release pressure before attempting to clear. Never blow into a nozzle. Use a soft brush or needle to clear." },
      { label: "Spill", text: "Contain with absorbent material. Prevent drain contamination. Report to supervisor." },
    ],
    postOps: [
      "Triple-rinse the sprayer tank, hose, wand and nozzle with clean water.",
      "Dispose of rinse water per label and EPA guidelines.",
      "Store the sprayer depressurised, clean and inverted to drain.",
      "Return unused chemicals to the locked store.",
      "Remove PPE. Wash hands, face and any exposed skin thoroughly.",
      "Record the application in the Spray Diary.",
    ],
    maintenance: [
      "After each use: Full rinse, check seals and O-rings, inspect nozzle.",
      "Weekly: Check pump mechanism, replace worn nozzle tips, inspect hose.",
      "Replace O-rings and seals at the first sign of leaking.",
      "All servicing and repairs logged as work orders in taskTracker.",
    ],
  },

  // ─── MCH-24: Redexim Verti-Drain 7007/7215 ───
  {
    code: "MCH-24",
    title: "Safe Operation of Redexim Verti-Drain 7007/7215",
    makeModel: "Redexim Verti-Drain 7007 / 7215",
    purpose: "This procedure covers the safe operation of the Redexim Verti-Drain deep-tine aerator at Ranfurlie Golf Club. The Verti-Drain is a PTO-driven implement towed behind a tractor, used for deep aeration of greens, tees, fairways and other turf areas. Its oscillating tines penetrate deep into the soil profile and create a heaving action to relieve compaction. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "PTO Entanglement", desc: "The Verti-Drain is PTO-driven — same lethal entanglement risks as any PTO implement. The driveshaft spins at 540 RPM and will wrap loose clothing in a fraction of a second." },
      { label: "Crushing / Struck-By Tines", desc: "The tines oscillate rapidly with tremendous force. Being struck by a tine or caught between the machine and the ground is a severe crush/puncture injury." },
      { label: "Flying Debris", desc: "Deep tines can strike buried rocks, pipes, irrigation fittings and old tree roots, ejecting debris at high speed." },
      { label: "Noise & Vibration", desc: "PTO-driven machinery generates significant noise and vibration, transmitted through the tractor to the operator." },
      { label: "Tractor Rollover", desc: "The heavy implement affects the tractor's handling, especially on slopes and when turning." },
      { label: "Underground Services", desc: "Deep tines can penetrate irrigation pipes, electrical conduits, drainage lines and other buried services." },
      { label: "Manual Handling", desc: "Changing tines requires handling heavy, sharp steel components." },
    ],
    ppeMandatory: [
      "Steel-capped boots.",
      "Hearing protection — PTO-driven machinery is very loud.",
      "Safety glasses — flying debris from tine impact.",
      "High-visibility clothing.",
      "Gloves when handling tines.",
    ],
    ppeRecommended: [
      "Dust mask in dry conditions.",
      "Sunscreen and hat.",
    ],
    preOps: [
      { heading: "Implement Inspection", items: [
        "Inspect all tines: straight, sharp, securely mounted. Replace bent or worn tines.",
        "Check tine holders, bolts and locking mechanisms.",
        "Inspect the PTO shaft, guard and driveline — the PTO guard must cover the entire shaft.",
        "Check hydraulic hoses for the depth and tilt adjustment.",
        "Inspect the frame for cracks or damage.",
        "Verify the cam mechanism and eccentric drive are operating smoothly.",
      ]},
      { heading: "Tractor Connection", items: [
        "Follow the tractor hitching procedure in MCH-17.",
        "Ensure the PTO shaft is correctly aligned and locked.",
        "Connect hydraulic lines and test depth adjustment.",
        "Test the PTO at low RPM before engaging on turf.",
      ]},
      { heading: "Work Area", items: [
        "Identify the area to be aerated and confirm with the superintendent.",
        "Walk the area — remove debris, sprinkler head covers, divot tools.",
        "Check for underground services: irrigation lines, drainage pipes, electrical conduits. Consult site maps.",
        "Set the tine depth to avoid known underground hazards.",
        "Establish an exclusion zone — no people within 10 metres of the operating implement.",
      ]},
      { heading: "Documentation", items: [
        "Complete the TurfDog pre-start for both the tractor and the implement before use, including the staff acknowledgement at the end. Any fault found: tag it out and report it in Slack #machinery.",
        "Check TurfDog for the aeration plan: area, tine size, depth, spacing.",
      ]},
    ],
    operation: [
      { heading: "Start-Up", items: [
        "Lower the implement to the ground. Set the depth per TurfDog instructions.",
        "Engage the PTO at low RPM. Increase to operating speed gradually.",
        "Check tine penetration on the first pass — adjust depth if needed.",
      ]},
      { heading: "During Operation", items: [
        "Operate at a consistent ground speed for even spacing.",
        "Raise the implement before turning — NEVER turn with tines in the ground.",
        "Watch for changes in soil resistance that may indicate underground services.",
        "If you hit a hard object, STOP immediately. Raise the implement and investigate.",
        "Keep all people at least 10 metres from the working implement.",
        "NEVER stand behind or beside the Verti-Drain while it is running. Tines can throw debris rearward.",
        "NEVER step over the PTO shaft.",
      ]},
      { heading: "Golf Course Rules", items: [
        "Coordinate aeration with the pro shop — aeration affects playing surfaces.",
        "Mark the aeration area with signage if golfers will be on adjacent holes.",
        "Clean up torn turf and debris after aeration.",
      ]},
    ],
    emergency: [
      { label: "PTO Entanglement", text: "SHUT OFF THE PTO AND ENGINE IMMEDIATELY. Do NOT attempt to free the person. Call 000. This is life-threatening." },
      { label: "Tine Strike Injury", text: "Stop the machine. Apply first aid. Call 000 for puncture or crush injuries." },
      { label: "Underground Service Strike", text: "Stop immediately. If water or electrical lines are hit, isolate the area. Report to the superintendent." },
    ],
    postOps: [
      "Disengage the PTO. Lower the implement to the ground.",
      "Park the tractor and implement safely.",
      "Clean tines and frame — remove soil and debris.",
      "Inspect tines for damage — replace bent tines immediately.",
      "Report any faults or damage in Slack #machinery.",
    ],
    maintenance: [
      "After each use: Clean, inspect tines, check PTO guard.",
      "Replace tines at the first sign of bending, cracking or excessive wear.",
      "Lubricate cam mechanism and bearings per manufacturer schedule.",
      "PTO guard must be checked before EVERY use.",
      "All servicing and repairs logged as work orders in taskTracker.",
    ],
  },

  // ─── MCH-25: 1st Product UA60 Aera-Vator Seeder ───
  {
    code: "MCH-25",
    title: "Safe Operation of 1st Product UA60 Aera-Vator Seeder",
    makeModel: "1st Products UA60 Aera-Vator",
    purpose: "This procedure covers the safe operation of the 1st Products UA60 Aera-Vator combination aerator/seeder at Ranfurlie Golf Club. The Aera-Vator combines vibrating tines with an optional seed or sand hopper to aerate and overseed in one pass. It is PTO-driven and towed behind a tractor. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "PTO Entanglement", desc: "PTO-driven — same lethal hazards as the Verti-Drain. The vibrating mechanism adds complexity." },
      { label: "Vibrating Tines", desc: "The tines vibrate at high frequency — contact causes severe puncture, laceration or crush injuries." },
      { label: "Flying Debris", desc: "Vibrating tines can eject stones and debris." },
      { label: "Dust / Seed Exposure", desc: "Seed treated with fungicide or other coatings is hazardous if inhaled or ingested." },
      { label: "Noise & Vibration", desc: "The vibrating mechanism is loud and transmits significant vibration through the tractor." },
      { label: "Manual Handling", desc: "Loading seed or sand into the hopper involves lifting heavy bags overhead." },
    ],
    ppeMandatory: [
      "Steel-capped boots.",
      "Hearing protection.",
      "Safety glasses.",
      "High-visibility clothing.",
      "Gloves — especially when handling treated seed.",
      "Dust mask when loading seed or operating in dusty conditions.",
    ],
    ppeRecommended: [
      "Sunscreen and hat.",
    ],
    preOps: [
      { heading: "Implement Inspection", items: [
        "Inspect tines for damage and secure mounting.",
        "Check the vibrating mechanism and driveline.",
        "Inspect the PTO shaft and guard — guard must cover entire shaft.",
        "Check the seed/sand hopper and metering mechanism.",
        "Inspect hydraulic connections for the depth adjustment.",
      ]},
      { heading: "Tractor Connection", items: [
        "Follow tractor hitching procedure (MCH-17).",
        "Ensure PTO shaft alignment and locking.",
        "Test all controls before engaging on turf.",
      ]},
      { heading: "Work Area", items: [
        "Walk the area. Remove debris.",
        "Check for underground services.",
        "Establish exclusion zone.",
      ]},
      { heading: "Documentation", items: [
        "Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.",
        "Check TurfDog for the aeration/seeding plan.",
      ]},
    ],
    operation: [
      { heading: "Loading", items: [
        "Load seed or sand into the hopper using correct manual handling: bend at the knees, keep the load close.",
        "Use a step or platform if the hopper is above shoulder height — do not lift bags overhead without assistance.",
        "If using treated seed, wear gloves and a dust mask during loading.",
        "Set the metering rate per TurfDog instructions.",
      ]},
      { heading: "Operation", items: [
        "Engage PTO at low RPM. Increase to operating speed gradually.",
        "Set tine depth per plan.",
        "Operate at a consistent ground speed.",
        "Raise the implement before turning.",
        "Keep people at least 10 metres away.",
        "NEVER step over the PTO shaft.",
      ]},
    ],
    postOps: [
      "Disengage PTO. Lower implement. Park safely.",
      "Empty remaining seed from the hopper — store in a sealed container.",
      "Clean tines, hopper and frame.",
      "Inspect tines for damage.",
      "Report any faults or damage in Slack #machinery.",
    ],
    maintenance: [
      "After each use: Clean thoroughly, check tines, lubricate vibrating mechanism.",
      "Check PTO guard before every use.",
      "Replace worn tines promptly.",
      "All servicing and repairs logged as work orders in taskTracker.",
    ],
  },

  // ─── MCH-26: Toro ProCore 648s ───
  {
    code: "MCH-26",
    title: "Safe Operation of Toro ProCore 648s",
    makeModel: "Toro ProCore 648",
    purpose: "This procedure covers the safe operation of the Toro ProCore 648 walk-behind aerator at Ranfurlie Golf Club. The ProCore 648 is a self-propelled walk-behind machine used for coring greens, tees and other fine turf areas. It produces hollow or solid tine cores and is a critical part of the greens maintenance program. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Crush / Puncture by Tines", desc: "Hydraulically-driven coring tines punch into the ground with significant force. Feet, hands or other body parts caught under the machine will be punctured." },
      { label: "Hydraulic Hazards", desc: "High-pressure hydraulic system for tine drive and depth control — same injection and leak risks." },
      { label: "Noise & Vibration", desc: "Engine and hydraulic noise. Whole-body vibration transmitted through the handles." },
      { label: "Manual Handling", desc: "Walking behind the machine for extended periods on uneven greens. Changing tine assemblies involves heavy components." },
      { label: "Flying Debris", desc: "Cores and debris can be ejected by the tines." },
      { label: "Fuel / Fire", desc: "Petrol or diesel engine — standard refuelling hazards." },
    ],
    ppeMandatory: [
      "Steel-capped boots — critical foot protection from coring tines.",
      "Hearing protection.",
      "Safety glasses.",
      "High-visibility clothing.",
      "Gloves when changing tine assemblies.",
    ],
    ppeRecommended: [
      "Sunscreen and hat.",
      "Dust mask in dry conditions.",
    ],
    preOps: [
      { heading: "Machine Inspection", items: [
        "Check engine oil, fuel and hydraulic fluid levels.",
        "Inspect tine assemblies: correct size, securely mounted, undamaged.",
        "Check hydraulic hoses and fittings for leaks.",
        "Test all controls: tine engagement, depth, ground speed.",
        "Inspect wheels and drive mechanism.",
      ]},
      { heading: "Safety Systems", items: [
        "Test the operator presence bail — tines must disengage when bail is released.",
        "Confirm the tine depth stop is functioning.",
      ]},
      { heading: "Work Area", items: [
        "Walk the green — remove debris, ball markers, broken tees, sprinkler covers.",
        "Identify any areas to skip (disease spots, recent renovation patches).",
        "Confirm core size and spacing with the superintendent per TurfDog.",
      ]},
      { heading: "Documentation", items: [
        "Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.",
        "Check TurfDog for the coring plan.",
      ]},
    ],
    operation: [
      { heading: "Start-Up", items: [
        "Ensure tines are disengaged. Start the engine.",
        "Set the tine depth per TurfDog instructions.",
        "Test on a practice area first if changing to a new tine size.",
      ]},
      { heading: "During Operation", items: [
        "Walk at a steady pace behind the machine.",
        "Keep feet AWAY from the tine area at all times.",
        "Disengage tines before turning at the end of each pass.",
        "Overlap passes slightly for even coverage.",
        "Take breaks every 30–45 minutes to manage fatigue.",
        "Keep bystanders clear of the machine — tines can eject cores.",
      ]},
      { heading: "Golf Course Rules", items: [
        "Coordinate coring with the pro shop — coring temporarily disrupts greens.",
        "Clean up cores promptly after aeration.",
        "Report any tine breakage or unusual resistance to the superintendent.",
      ]},
    ],
    postOps: [
      "Disengage tines. Shut down engine.",
      "Clean the machine — remove soil, cores and debris from tines and frame.",
      "Inspect tines for breakage. Remove any broken tine tips from the green.",
      "Refuel with engine off.",
      "Report any faults or damage in Slack #machinery.",
    ],
    maintenance: [
      "After each use: Clean, inspect tines, check hydraulic hoses.",
      "Replace broken or worn tines immediately.",
      "Grease bearings and moving parts per schedule.",
      "All servicing and repairs logged as work orders in taskTracker.",
    ],
  },

  // ─── MCH-27: Turfco 1550 WS Top Dresser ───
  {
    code: "MCH-27",
    title: "Safe Operation of Turfco 1550 WS Top Dresser",
    makeModel: "Turfco WideSpin 1550",
    purpose: "This procedure covers the safe operation of the Turfco WideSpin 1550 top dresser at Ranfurlie Golf Club. The 1550 is towed behind a Workman and spreads sand, compost or topdressing material evenly over greens and other turf areas. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Rotating Spinner", desc: "The spinning disc mechanism throws material at high speed — impact injury risk to anyone standing in the spread pattern." },
      { label: "Entanglement", desc: "Conveyor belt, spinner and drive mechanism — entanglement risk during maintenance or clearing blockages." },
      { label: "Manual Handling", desc: "Loading sand or topdressing material into the hopper — heavy bags, repetitive lifting, dusty conditions." },
      { label: "Dust Inhalation", desc: "Fine sand and topdressing material creates dust during loading and spreading." },
      { label: "Towing Hazards", desc: "The loaded top dresser is very heavy — affects towing vehicle braking and stability." },
      { label: "Crush / Run-Over", desc: "Reversing with the top dresser attached — limited rear visibility." },
    ],
    ppeMandatory: [
      "Steel-capped boots.",
      "Safety glasses — material ejection.",
      "Dust mask when loading or spreading in dry conditions.",
      "High-visibility clothing.",
      "Hearing protection.",
    ],
    ppeRecommended: [
      "Gloves for loading material.",
      "Sunscreen and hat.",
    ],
    preOps: [
      { heading: "Implement Inspection", items: [
        "Inspect the conveyor belt for wear, tracking and tension.",
        "Check the spinner mechanism for damage and secure mounting.",
        "Inspect the hopper for cracks or damage.",
        "Check the hitch, drawbar and safety chain.",
        "Verify the hydraulic or mechanical drive connections.",
        "Test the spread rate and width controls.",
      ]},
      { heading: "Loading", items: [
        "Load material using a loader where possible — minimise manual shovelling.",
        "If loading by hand, use correct manual handling technique and limit bag weights.",
        "Wear a dust mask during loading.",
        "Do not overload the hopper beyond the rated capacity.",
      ]},
      { heading: "Documentation", items: [
        "Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.",
        "Check TurfDog for the topdressing plan.",
      ]},
    ],
    operation: [
      { heading: "During Operation", items: [
        "Drive at a consistent speed for even application.",
        "Keep all people at least 15 metres from the spread pattern.",
        "Adjust spread rate and width per TurfDog instructions.",
        "Watch for sprinkler heads, ball washers and other obstacles on the green.",
        "If the conveyor jams, STOP. Turn off the spinner and drive mechanism before clearing.",
        "NEVER reach into the hopper or near the conveyor while the machine is running.",
      ]},
    ],
    postOps: [
      "Empty remaining material from the hopper if not needed for the next application.",
      "Clean the conveyor, spinner, hopper and frame thoroughly.",
      "Inspect the conveyor belt for wear or damage.",
      "Report any faults or damage in Slack #machinery.",
    ],
    maintenance: [
      "After each use: Clean thoroughly, check belt tension and tracking.",
      "Weekly: Lubricate bearings and moving parts, inspect spinner.",
      "Per schedule: Replace conveyor belt, full service. Work orders logged in taskTracker.",
    ],
  },

  // ─── MCH-28 through MCH-36: Remaining grounds equipment ───

  // MCH-28: TrenchMaster 150
  {
    code: "MCH-28",
    title: "Safe Operation of TrenchMaster 150",
    makeModel: "TrenchMaster 150",
    purpose: "This procedure covers the safe operation of the TrenchMaster 150 trenching machine at Ranfurlie Golf Club. The TrenchMaster is used for cutting trenches for irrigation pipe, drainage, electrical conduit and other underground services installation. It features a rotating chain or blade that cuts into the ground. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Rotating Chain/Blade", desc: "The cutting chain rotates at high speed with carbide-tipped teeth — severe laceration, amputation and entanglement risk." },
      { label: "Underground Services", desc: "Trenching can strike irrigation lines, electrical cables, gas pipes and telecommunications conduits. Contact with electrical cables is potentially fatal." },
      { label: "Flying Debris", desc: "Rocks, roots and soil are thrown from the trench at high speed." },
      { label: "Trench Collapse", desc: "Open trenches can collapse, especially in sandy or wet soil. Personnel falling into or being buried by a collapsing trench." },
      { label: "Noise & Vibration", desc: "Engine and cutting chain noise is extreme — over 100 dB(A)." },
      { label: "Exhaust / Fuel", desc: "Engine exhaust and fuel refuelling hazards." },
    ],
    ppeMandatory: [
      "Steel-capped boots.",
      "Hearing protection — CRITICAL, noise levels are extreme.",
      "Safety glasses with side shields.",
      "High-visibility clothing.",
      "Gloves.",
      "Long pants and long sleeves.",
    ],
    ppeRecommended: [
      "Dust mask.",
      "Hard hat if working near overhead hazards.",
    ],
    preOps: [
      { heading: "Machine Inspection", items: [
        "Check engine oil, fuel and hydraulic fluid levels.",
        "Inspect the cutting chain: teeth sharp, chain tension correct, no damaged links.",
        "Check hydraulic hoses and controls.",
        "Inspect guards and shields.",
        "Test all controls: chain engagement, depth, ground drive.",
      ]},
      { heading: "Underground Services", items: [
        "Consult Dial Before You Dig (DBYD) plans for the work area.",
        "Consult Ranfurlie's irrigation and drainage as-built drawings.",
        "Hand-dig to expose any services within 500mm of the trench line before machine trenching.",
        "Mark all identified services with paint or flags.",
      ]},
      { heading: "Work Area", items: [
        "Establish an exclusion zone — no people within 5 metres of the operating trencher.",
        "Place warning signs and barricades around the work area.",
        "Plan the trench line and depth.",
      ]},
      { heading: "Documentation", items: [
        "Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.",
        "Complete a risk assessment for the specific trenching task.",
      ]},
    ],
    operation: [
      { heading: "Start-Up", items: [
        "Ensure the cutting chain is disengaged. Start the engine.",
        "Position the machine at the trench start point.",
        "Engage the chain at low RPM. Set the depth gradually.",
      ]},
      { heading: "During Operation", items: [
        "Maintain a firm grip on the controls at all times.",
        "Trench at a steady pace — do not force the machine through hard ground.",
        "If you hit unexpected resistance, STOP. Investigate before continuing — it may be an unmarked service.",
        "Keep all people at least 5 metres from the operating chain.",
        "Never reach near the cutting chain while it is running.",
        "Backfill or barrier-off open trenches before leaving the site — open trenches are a fall hazard.",
      ]},
    ],
    postOps: [
      "Disengage the cutting chain. Shut down the engine.",
      "Clean the machine.",
      "Inspect the chain for damage or wear.",
      "Barrier or backfill any open trenches before leaving.",
      "Report any faults or damage in Slack #machinery.",
    ],
    maintenance: [
      "After each use: Clean, inspect chain teeth and tension, check hydraulics.",
      "Replace worn chain teeth promptly — dull teeth increase force and vibration.",
      "All servicing and repairs logged as work orders in taskTracker.",
    ],
  },

  // MCH-29: Wiedenmann Terra Rake 2.3m
  {
    code: "MCH-29",
    title: "Safe Operation of Wiedenmann Terra Rake 2.3m",
    makeModel: "Wiedenmann Terra Rake 2.3m",
    purpose: "This procedure covers the safe operation of the Wiedenmann Terra Rake at Ranfurlie Golf Club. The Terra Rake is a PTO-driven implement used for surface cultivation, thatch removal, levelling and seedbed preparation. It is towed behind a tractor. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "PTO Entanglement", desc: "PTO-driven — same lethal entanglement risks as all PTO implements." },
      { label: "Rotating Tines / Blades", desc: "The rake mechanism rotates at speed — contact causes severe laceration or entanglement." },
      { label: "Flying Debris", desc: "Material ejected during raking — stones, thatch, soil clumps." },
      { label: "Noise & Vibration", desc: "PTO-driven machinery is loud." },
      { label: "Tractor Rollover", desc: "Heavy implement affects tractor handling on slopes." },
    ],
    ppeMandatory: [
      "Steel-capped boots.", "Hearing protection.", "Safety glasses.", "High-visibility clothing.",
    ],
    ppeRecommended: ["Dust mask.", "Sunscreen and hat.", "Gloves for maintenance."],
    preOps: [
      { heading: "Inspection", items: [
        "Inspect tines/blades for damage and secure mounting.",
        "Check PTO shaft and guard — guard must cover entire shaft.",
        "Inspect hydraulic connections for depth adjustment.",
        "Check frame for cracks.",
      ]},
      { heading: "Tractor Connection", items: ["Follow MCH-17 hitching procedures.", "Test PTO at low RPM before engaging on turf."] },
      { heading: "Work Area", items: ["Walk area, remove debris.", "Check for underground services and sprinkler heads.", "Establish exclusion zone."] },
      { heading: "Documentation", items: ["Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.", "Check TurfDog for the cultivation plan."] },
    ],
    operation: [
      { heading: "During Operation", items: [
        "Engage PTO at low RPM, increase gradually.",
        "Set depth per plan.",
        "Raise implement before turning.",
        "Keep people at least 10 metres away.",
        "NEVER step over the PTO shaft.",
      ]},
    ],
    postOps: ["Disengage PTO. Park safely.", "Clean implement thoroughly.", "Inspect tines for damage.", "Report any faults or damage in Slack #machinery."],
    maintenance: ["After each use: Clean, inspect tines, check PTO guard.", "Lubricate per schedule.", "All work orders logged in taskTracker."],
  },

  // MCH-30: Kanga 1.5m Landscape Rake
  {
    code: "MCH-30",
    title: "Safe Operation of Kanga 1.5m Landscape Rake",
    makeModel: "Kanga 1.5m Landscape Rake",
    purpose: "This procedure covers the safe operation of the Kanga 1.5m landscape rake at Ranfurlie Golf Club. The landscape rake is a tractor-mounted implement used for grading, levelling and seedbed preparation. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Crush / Struck-By", desc: "Being caught between the rake and tractor frame during hitching or operation." },
      { label: "Flying Debris", desc: "Rocks and debris raked up by the tines." },
      { label: "Tractor Rollover", desc: "Heavy implement affects tractor handling, especially on slopes." },
      { label: "Manual Handling", desc: "Hitching and adjusting the rake involves working close to heavy components." },
    ],
    ppeMandatory: ["Steel-capped boots.", "Safety glasses.", "High-visibility clothing.", "Hearing protection."],
    ppeRecommended: ["Gloves for hitching.", "Dust mask.", "Sunscreen and hat."],
    preOps: [
      { heading: "Inspection", items: ["Inspect tines for damage and secure mounting.", "Check hitch points, pins and hydraulic connections.", "Inspect frame for cracks."] },
      { heading: "Tractor Connection", items: ["Follow MCH-17 hitching procedures."] },
      { heading: "Work Area", items: ["Walk area, remove large debris and rocks.", "Check for underground services."] },
      { heading: "Documentation", items: ["Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.", "Check TurfDog for the task."] },
    ],
    operation: [
      { heading: "During Operation", items: [
        "Set rake depth and angle per requirements.",
        "Operate at a steady speed for even results.",
        "Make multiple passes for fine grading rather than trying to do everything in one pass.",
        "Raise the rake before turning.",
        "Keep people clear of the work area.",
      ]},
    ],
    postOps: ["Lower implement. Park safely.", "Clean the rake.", "Inspect tines.", "Report any faults or damage in Slack #machinery."],
    maintenance: ["After each use: Clean, check tines.", "Replace bent tines.", "Work orders logged in taskTracker."],
  },

  // MCH-31: Sod Cutter
  {
    code: "MCH-31",
    title: "Safe Operation of Sod Cutter",
    makeModel: "Ryan Jr Sod Cutter",
    purpose: "This procedure covers the safe operation of the sod cutter at Ranfurlie Golf Club. The sod cutter is a walk-behind machine used for removing sections of turf for renovation, repair or transplanting. It features a horizontal blade that cuts beneath the turf surface. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Blade Contact", desc: "The oscillating horizontal blade cuts beneath the surface — severe laceration risk to feet and hands if they enter the cutting zone." },
      { label: "Vibration", desc: "High hand-arm vibration during operation — white-finger risk with extended use." },
      { label: "Manual Handling", desc: "Walking behind and guiding the machine on uneven ground. Lifting cut sod is physically demanding." },
      { label: "Fuel / Fire", desc: "Petrol engine — refuelling hazards." },
      { label: "Noise", desc: "Engine noise requires hearing protection." },
      { label: "Slip & Trip", desc: "Cut turf, exposed soil and uneven ground create trip hazards." },
    ],
    ppeMandatory: [
      "Steel-capped boots — critical foot protection.",
      "Hearing protection.",
      "Safety glasses.",
      "High-visibility clothing.",
      "Gloves.",
    ],
    ppeRecommended: ["Dust mask.", "Sunscreen and hat.", "Long pants."],
    preOps: [
      { heading: "Machine Inspection", items: [
        "Check for fuel or oil leaks.",
        "Inspect blades for sharpness and secure mounting.",
        "Ensure all guards and shields are in place.",
        "Inspect handles and control cables for smooth operation.",
        "Check throttle and blade engagement mechanism.",
      ]},
      { heading: "Safety Systems", items: [
        "Confirm that the blade engagement mechanism functions correctly.",
        "Test that the machine turns off promptly when the throttle is released.",
      ]},
      { heading: "Work Area", items: [
        "Identify and remove debris, rocks, sprinkler heads.",
        "Confirm ground is firm — avoid slopes or wet areas where traction is poor.",
        "Exclude unauthorised persons from the work area.",
      ]},
      { heading: "Documentation", items: ["Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.", "Check TurfDog for the task."] },
    ],
    operation: [
      { heading: "Start-Up", items: ["Engage choke if cold starting.", "Pull starter cord firmly.", "Warm up engine before engaging blade."] },
      { heading: "During Operation", items: [
        "Maintain firm grip on handles at all times.",
        "Walk behind the machine — do not push or pull aggressively.",
        "Engage blade only when in position to cut.",
        "Operate at walking pace.",
        "Do not operate on slopes greater than 15 degrees.",
        "Be alert to changing surface conditions (loose soil, wet turf).",
      ]},
      { heading: "Fuel Handling", items: [
        "Refuel only when engine is cool.",
        "Use the designated fuel area with spill containment.",
        "Never smoke or use near open flame during fuelling.",
      ]},
    ],
    emergency: [
      { label: "Injury", text: "Stop work immediately. Contact supervisor or first aider." },
      { label: "Blade Jam", text: "Turn off engine. Remove spark plug lead before inspecting or clearing obstruction." },
      { label: "Fire", text: "Shut down engine. Evacuate area. Use fire extinguisher if safe." },
    ],
    postOps: [
      "Turn off engine. Allow it to cool.",
      "Clean soil and turf from the machine.",
      "Inspect and report any damage.",
      "Return to designated storage area.",
      "Refuel if required.",
      "Report any faults or damage in Slack #machinery.",
    ],
    maintenance: [
      "After each use: Clean, inspect blade.", "Sharpen blade regularly.", "Change oil per schedule.", "Work orders logged in taskTracker.",
    ],
  },

  // MCH-32: Tru Turf RE50 Electric Roller
  {
    code: "MCH-32",
    title: "Safe Operation of Tru Turf RE50 Electric Roller",
    makeModel: "Tru Turf RE50",
    purpose: "This procedure covers the safe operation of the Tru Turf RE50 electric golf green roller at Ranfurlie Golf Club. The RE50 is used to smooth and firm putting surfaces by rolling greens at precise speeds and pressures. It is battery-powered and very quiet. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Entanglement", desc: "Drive chains, shafts and rollers can catch clothing, jewellery or fingers." },
      { label: "Impact & Crush", desc: "The machine's weight can tip, pin or roll over feet. The roller drums exert significant ground pressure." },
      { label: "Sprains & Strains", desc: "Improper handling, hitching/unhitching from the tow vehicle, or extended operation without breaks." },
      { label: "Rollover on Slopes", desc: "Steep green surrounds and slopes — especially at excessive speed." },
      { label: "Weather Conditions", desc: "Wet, icy or unstable ground increases slip and loss of control." },
      { label: "Battery Hazards", desc: "Battery acid exposure during maintenance. Electric shock risk from high-voltage components." },
      { label: "Noise", desc: "Quieter than other machinery but prolonged exposure still requires hearing protection." },
      { label: "Manual Handling", desc: "Attaching/detaching from tow vehicle. Moving the roller manually." },
    ],
    ppeMandatory: [
      "Slip-resistant footwear.", "High-visibility clothing.", "Safety glasses during maintenance.", "Hearing protection for extended use.",
    ],
    ppeRecommended: ["Gloves for handling.", "Sunscreen and hat."],
    preOps: [
      { heading: "General Preparation", items: [
        "Familiarise yourself with the operator's manual and controls.",
        "Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.",
      ]},
      { heading: "Worksite Inspection", items: [
        "Examine the green for rocks, debris, sprinkler heads or wet patches.",
        "Assess terrain for steep slopes or soft ground that could cause instability.",
      ]},
      { heading: "Equipment Checks", items: [
        "Tighten all nuts, bolts and grub screws. Replace or reapply Loctite where seals are broken.",
        "Verify batteries are fully charged.",
        "Inspect the steering joystick for looseness. Test the foot pedal returns to neutral.",
        "Confirm the draw bar lock is secure with safety pin in place.",
        "Check tyre pressure (15 psi) — do not over-inflate.",
        "Lubricate bearings and drive chain.",
        "Verify the emergency stop works.",
      ]},
      { heading: "Communication", items: [
        "Notify other staff of planned work locations.",
        "Plan efficient movement between greens.",
      ]},
    ],
    operation: [
      { heading: "Towing", items: [
        "Use a suitable tow vehicle. Attach and lock properly.",
        "Travel at safe towing speed — not exceeding 7 km/h.",
        "Avoid rough terrain at speed when towing.",
      ]},
      { heading: "Rolling Greens", items: [
        "Position the roller on the fringe before setup — never tow directly onto the green.",
        "Start on a stable, level surface and drive gently onto the green.",
        "Roll in any direction, ensuring no crease lines are left.",
        "Use regenerative braking for smooth stopping.",
        "Monitor surroundings continuously — avoid collisions with golfers, staff or obstacles.",
        "Approach slopes perpendicularly to minimise rollover risk.",
        "Avoid use in heavy rain, fog or low-visibility conditions.",
        "Never leave unattended while in operation.",
        "No passengers on the machine.",
      ]},
    ],
    postOps: [
      "Clean grass and debris from rollers. Inspect all components during cleaning.",
      "Check for loosened bolts or damaged decals.",
      "Park in the designated storage area. Connect to the charger.",
      "Report maintenance needs or unusual performance in Slack #machinery.",
    ],
    maintenance: [
      "Daily: Clean rollers, check battery, inspect chain and bearings.",
      "Weekly: Check tyre pressure, grease zerks, inspect all fasteners.",
      "Per schedule: Battery service, full machine inspection. Work orders logged in taskTracker.",
      "Only trained personnel may work on the electrical/battery system.",
    ],
  },

  // MCH-33: Tru Turf RB70 Petrol Roller
  {
    code: "MCH-33",
    title: "Safe Operation of Tru Turf RB70 Petrol Roller",
    makeModel: "Tru Turf RB70",
    purpose: "This procedure covers the safe operation of the Tru Turf RB70 petrol-powered golf green roller at Ranfurlie Golf Club. The RB70 operates similarly to the RE50 but uses a petrol engine instead of electric drive. Same rolling procedures apply, with additional fuel safety requirements. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Same as RE50", desc: "All hazards listed in MCH-32 (Tru Turf RE50) apply." },
      { label: "Fuel / Fire", desc: "Petrol engine — highly flammable fuel vapour during refuelling. Hot exhaust components." },
      { label: "Exhaust Fumes", desc: "Carbon monoxide from the petrol engine. Avoid prolonged operation in still air." },
      { label: "Increased Noise", desc: "Petrol engine is louder than the electric RE50 — hearing protection is mandatory." },
    ],
    ppeMandatory: [
      "Steel-capped boots.", "Hearing protection — mandatory.", "High-visibility clothing.", "Safety glasses during maintenance.",
    ],
    ppeRecommended: ["Gloves.", "Sunscreen and hat."],
    preOps: [
      { heading: "Machine Inspection", items: [
        "Same checks as MCH-32 plus:",
        "Check fuel and engine oil levels.",
        "Inspect the exhaust system for leaks or damage.",
        "Check the pull-cord and engine start mechanism.",
      ]},
      { heading: "Documentation", items: ["Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery."] },
    ],
    operation: [
      { heading: "Operation", items: [
        "Same rolling procedures as MCH-32 (Tru Turf RE50).",
        "Start the engine on level ground. Allow warm-up.",
        "Be aware of increased noise — hearing protection mandatory.",
        "Refuel only with engine off and cool.",
      ]},
    ],
    postOps: ["Same as MCH-32 plus: Refuel at the fuel bay.", "Report any faults or damage in Slack #machinery."],
    maintenance: ["Same as MCH-32 plus: Oil changes, spark plug, air filter per engine schedule.", "Work orders logged in taskTracker."],
  },

  // MCH-34: JD 1200A Bunker Rake
  {
    code: "MCH-34",
    title: "Safe Operation of JD 1200A Bunker Rake",
    makeModel: "John Deere 1200A",
    purpose: "This procedure covers the safe operation of the John Deere 1200A bunker maintenance machine at Ranfurlie Golf Club. The 1200A is used for raking and conditioning bunkers, and can also be used for light utility work with attachments. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Rollover", desc: "Bunker faces, steep lips and uneven bunker floors create significant rollover risk. The 1200A can easily tip on the steep faces of deep bunkers." },
      { label: "Entanglement", desc: "Rotating rake and scarifier attachments — keep hands and feet clear." },
      { label: "Crush / Run-Over", desc: "Limited visibility when reversing. Soft bunker sand can conceal hazards." },
      { label: "Flying Sand / Debris", desc: "The rake throws sand and debris — eye protection essential." },
      { label: "Noise", desc: "Engine noise requires hearing protection." },
      { label: "Golfer Interaction", desc: "Bunkers are active playing areas. Risk of collision with golfers and being hit by golf balls." },
    ],
    ppeMandatory: [
      "Steel-capped boots.", "Hearing protection.", "Safety glasses — sand and debris.", "High-visibility clothing.",
    ],
    ppeRecommended: ["Sunscreen and hat.", "Dust mask in dry conditions."],
    preOps: [
      { heading: "Machine Inspection", items: [
        "Check fuel and oil levels.",
        "Inspect rake and scarifier attachments: secure mounting, tines intact.",
        "Check tyres for pressure and condition.",
        "Test brakes, steering and park brake.",
        "Inspect hydraulic hoses and connections.",
      ]},
      { heading: "Work Area", items: [
        "Assess each bunker before entering: depth, steepness of faces, sand depth, moisture.",
        "Remove any debris, sticks or rocks from the bunker.",
        "Check for golfers on or approaching the hole.",
      ]},
      { heading: "Documentation", items: ["Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.", "Check TurfDog for bunker assignment."] },
    ],
    operation: [
      { heading: "During Operation", items: [
        "Enter bunkers at the shallowest point — avoid driving down steep faces.",
        "Rake in a consistent pattern for even sand distribution.",
        "On steep bunker faces, work up and down — not across.",
        "Be cautious of soft or deep sand that can bog the machine.",
        "If the machine begins to slide on a bunker face, steer downhill to flat sand. Do not try to drive across a slope.",
        "Keep clear of bunker lips and edges — the machine can tip over the edge.",
        "Exit bunkers at the shallowest point. Avoid spinning wheels on the bunker lip.",
        "Smooth any entry/exit marks with a hand rake.",
      ]},
      { heading: "Golf Course Rules", items: [
        "Yield to golfers at all times.",
        "If golfers are approaching, exit the bunker and wait.",
        "Replace any bunker rakes you have moved during maintenance.",
      ]},
    ],
    postOps: [
      "Park on level ground. Engage park brake. Turn off engine.",
      "Clean the machine — remove sand from all components.",
      "Inspect rake attachments.",
      "Refuel at the fuel bay.",
      "Report any faults or damage in Slack #machinery.",
    ],
    maintenance: [
      "Daily: Clean thoroughly (sand is abrasive), check oil, inspect rake.",
      "Weekly: Grease zerks, check tyres, inspect hydraulic hoses.",
      "Per schedule: Full service. Work orders logged in taskTracker.",
    ],
  },

  // MCH-35: Toro Sand Pro 5040 / Bunker Rake
  {
    code: "MCH-35",
    title: "Safe Operation of Toro Sand Pro 5040 / Bunker Rake",
    makeModel: "Toro Sand Pro 5040",
    purpose: "This procedure covers the safe operation of the Toro Sand Pro 5040 bunker maintenance machine at Ranfurlie Golf Club. The Sand Pro is used for raking, conditioning and levelling bunker sand. It operates similarly to the JD 1200A but with Toro-specific controls and features. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Same as MCH-34", desc: "All hazards listed in MCH-34 (JD 1200A Bunker Rake) apply: rollover on bunker faces, entanglement, crush, sand debris, noise, golfer interaction." },
    ],
    ppeMandatory: [
      "Steel-capped boots.", "Hearing protection.", "Safety glasses.", "High-visibility clothing.",
    ],
    ppeRecommended: ["Sunscreen and hat.", "Dust mask in dry conditions."],
    preOps: [
      { heading: "Machine Inspection", items: [
        "Same checks as MCH-34 — fuel, oil, attachments, tyres, brakes, hydraulics.",
        "Check Toro-specific controls and features per the operator's manual.",
      ]},
      { heading: "Documentation", items: ["Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.", "Check TurfDog for bunker assignment."] },
    ],
    operation: [
      { heading: "During Operation", items: [
        "Same operating procedures as MCH-34 (JD 1200A).",
        "Be familiar with the Toro-specific controls: rake lift, scarifier depth, forward/reverse.",
        "Same bunker safety rules: shallow entry/exit, up and down not across slopes, yield to golfers.",
      ]},
    ],
    postOps: ["Same as MCH-34.", "Report any faults or damage in Slack #machinery."],
    maintenance: ["Same as MCH-34.", "Work orders logged in taskTracker."],
  },

  // MCH-36: Toro 3040 Bunker Rake
  {
    code: "MCH-36",
    title: "Safe Operation of Toro 3040 Bunker Rake",
    makeModel: "Toro Sand Pro 3040",
    purpose: "This procedure covers the safe operation of the Toro Sand Pro 3040 bunker maintenance machine at Ranfurlie Golf Club. The 3040 is a smaller bunker rake used for tight bunkers and detail work. Same operating principles as the 5040 but with a narrower profile. Servicing and repairs are logged as work orders in taskTracker.",
    hazards: [
      { label: "Same as MCH-34/35", desc: "All hazards listed in MCH-34 and MCH-35 apply. The 3040's smaller size does not reduce the rollover risk on steep bunker faces." },
    ],
    ppeMandatory: [
      "Steel-capped boots.", "Hearing protection.", "Safety glasses.", "High-visibility clothing.",
    ],
    ppeRecommended: ["Sunscreen and hat."],
    preOps: [
      { heading: "Inspection", items: ["Same checks as MCH-34/35.", "Check the 3040-specific controls."] },
      { heading: "Documentation", items: ["Complete the TurfDog pre-start for this machine before use, including the staff acknowledgement at the end. Any fault found: tag the machine out and report it in Slack #machinery.", "Check TurfDog for assignment."] },
    ],
    operation: [
      { heading: "During Operation", items: [
        "Same as MCH-34/35.",
        "The 3040's narrower width allows access to tighter bunkers but does not reduce rollover risk — same caution on slopes.",
      ]},
    ],
    postOps: ["Same as MCH-34/35.", "Report any faults or damage in Slack #machinery."],
    maintenance: ["Same as MCH-34/35.", "Work orders logged in taskTracker."],
  },
];
