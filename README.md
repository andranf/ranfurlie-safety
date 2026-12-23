# Ranfurlie Safety

Read-and-sign page for Ranfurlie course maintenance safe work procedures (SWPs) and general OHS documents.

- **Staff page:** https://andranf.github.io/ranfurlie-safety/ (GitHub Pages from `/docs`)
- **Documents:** Google Drive `Ranfurlie Safety / Library` — one sub-folder per category. Drop a file in and it appears on the page within 10 minutes.
- **Register:** Google Sheet `Ranfurlie Safety Register` (private) — Matrix, Register (every signature), Staff, Documents, Reminders, Settings.
- **Backend:** `backend/Code.gs`, an Apps Script bound to the register sheet. Serves the page, records signatures (name picked once and remembered on the phone, or a personal link from Slack; drawn signature + minimum read time + declaration), syncs the Drive library every 10 minutes and tags staff in Slack at 7am when sign-offs are due.

## Renewal by risk

| Risk | Re-sign every | First sign-off due | Minimum read time |
|---|---|---|---|
| High | 6 months | 14 days | 90 s |
| Medium | 12 months | 42 days | 60 s |
| Low | 24 months | 90 days | 30 s |

All values live in the sheet's Settings tab. A document that is updated in Drive must be re-signed by everyone.

## Knowledge checks

Any document can carry a knowledge check: add rows to the sheet's **Questions** tab (Code, No., Question, Options A–D, Answer letter, Why). Staff answer every question correctly before they can sign — a wrong answer shows the explanation and the question comes back round at the end. The Register's *Knowledge check* column records how many they got right first time. OHS-32 Bullying, Harassment & Discrimination ships with 12 questions.

## Shed keys

Weekend spare key register: https://andranf.github.io/ranfurlie-safety/keys.html

- **Wall poster:** `docs/keys/key-poster.pdf` (A4) — **KEY OUT** QR opens `keys.html?out`, **KEY BACK** QR opens `keys.html?in`. QR images: `docs/keys/qr-out.png`, `qr-in.png`. Rebuild with `python3 tools/key_poster.py`.
- **Taking a key:** pick name (remembered on the phone), OHS-34 Handle Keys must be signed and current (button takes them to sign it and back), pick the key, tick the terms and the lost-key responsibility (loss or late return may result in disciplinary action), sign with a finger. Logged in the **Key Log** tab with time, due-back time, SOP status, terms agreed and signature.
- **Returning:** pick the key (anyone can return a key for someone else) and confirm it is back in its spot. After the due time it is logged as *Returned late*.
- **Due back:** 10am on the next Tuesday after the key is taken. The 10-minute sync job posts any key still out to Slack from 10am Tuesday, tagging the holder plus Andrew, Ben and Neil, then again at 10am each weekday until it is back. A "✅ back" post follows when it is returned.
- **Lost or missing key:** reported from the return page; Slack alert goes straight away and the key shows as MISSING until it is returned.
- **Keys tab:** one row per key (name must match the key tag). Status / With / Since / Due back fill in automatically. Settings: `KEY_SWP_CODE`, `KEY_SWP_REQUIRED`, `KEY_DUE_DAY`, `KEY_DUE_TIME`, `KEY_REPEAT_DAILY`, `KEY_ALERT_CC`, `KEY_SLACK_WEBHOOK_URL` (blank = same channel as the safety reminders).

## Two-way radios

One name against every radio. Register: *Radios* and *Radio Log* tabs of the sheet (private). Staff page: https://andranf.github.io/ranfurlie-safety/radios.html (who has which, report lost / damaged / found; no serials or photos shown).

- **Add a radio:** new row on *Radios* with the label (R04...), model and serial number, matching the label on the radio.
- **Give it out / take it back:** type the person's name in *Holder* (a first name is enough if only one crew member has it) and who approved it in *Authorised by*, or clear it. Within 10 minutes the row fills in and *Radio Log* records Issued / Returned. `CHECK NAME` = the name isn't on the Staff tab. `HOLDER LEFT` = that person is no longer active: get the radio back.
- **Sign-off:** OHS-36 Two-Way Radios, everyone, every 12 months. Anyone holding a radio adds two photos (front; back with the label showing) and accepts the responsibility and AirTag terms before they can sign, within 14 days of being given it, then each year with the re-sign. A change of radio makes it due again. The 7am reminders chase it like any other document.
- **Lost or damaged:** the Radios page posts to Slack tagging the holder and `RADIO_ALERT_CC`; the status stays until it's reported found / fixed, or someone clears *Status*. *Retired* takes a radio out of use.
- **Photos** go to the private *Radio photos* folder next to the register.
- **Code:** `backend/Radio.gs`; tests `node tools/test-radio.js` (mocked Google, `tools/gas-mock.js`). Settings: `RADIO_SWP_CODE`, `RADIO_DUE_DAYS`, `RADIO_ALERT_CC`, `RADIO_PHOTO_FOLDER_ID`. Manual run: `setupRadios`. The document is built with `python3 tools/build_ohs36.py`.

## Uniform and running low (Stores)

Andrew, 23 Dec 2026: QR codes in the lunchroom and toilets that send him an email without using the phone's own mail app, and a uniform register in place of the paper one.

- **Uniform:** https://andranf.github.io/ranfurlie-safety/uniform.html. Pick your name, the item, the style and the size. Saves to *Uniform Requests* and emails Andrew only. When it is handed out, the person opens the same page and signs for it on their phone; it goes on *Uniform Register* with the date and signature. Sizes and history are never shown to anyone else.
- **Running low:** https://andranf.github.io/ranfurlie-safety/supplies.html, with `?at=lunchroom` or `?at=toilets` on the posters. Saves to *Supplies Requests* and emails Andrew. The same item reported again while it is still open does not email again unless it is now "All gone".
- **Office view** (what to order, mark it ordered or bought, who has signed for what): the same two pages with the office key from Settings, `STORES_OFFICE_KEY`. The link is in every email. Never commit the key or the hook.
- **Change the lists:** *Uniform Items* (item, styles, sizes) and *Supplies Items* tabs. The pages open on the last lists the phone saw (`docs/stores/lists.js` on a new phone) and swap in the live ones a couple of seconds later. Sign-off wording: Settings `UNIFORM_TERMS`.
- **Email:** Settings `STORES_EMAIL_HOOK` (a Zapier hook, one Zapier task per email, at most 25 a day). Anything not emailed is retried by the 10-minute job.
- **Code:** `backend/Stores.gs`; tests `node tools/test-stores.js`. Manual run: `setupStores`. The posters are made by `automation/lunchroom_posters.py` in the Turf Data folder.

## TurfDog pre-starts and machine SWPs

An hourly Claude scheduled task (6:05am to 2:05pm, every day) opens TurfDog in Chrome on the shed PC, loads `tools/turfdog-prestart.js` into the page and reads:

- today's **whiteboard**, shifts 1 to 3: who is on which task with which machine
- the **pre-check log** (Staff > Safety > Safety Checklists > Pre-Check): today's pre-starts, and which reported a fault (Issues only)

and posts both to the web app (`action: prestart`, with the `PRESTART_KEY` from Settings). The backend:

- logs every pre-start in the **Pre-starts** tab and every person/machine booking in **Machine Bookings** (Pre-start Done / Not done / Not due yet / Not needed, and that machine's SWP status for that person)
- links machines to SWPs on the **Machines** tab (seeded with TurfDog's equipment list; new machines are added the first day they're booked, with the SWP left for you to fill in)
- builds the Slack posts. The task posts them in #safe-work-procedures: the first time each day someone is on a machine with no pre-start, they're tagged in one post (plus anyone booked on a machine whose SWP they haven't signed). Each hour after that, anyone still outstanding is tagged again in that post's thread, with Neil and Ben cc'd from the second reminder. When everyone's done the thread gets "All pre-starts done".
- DMs Andrew straight away when a pre-start reports a fault, and once after 1:30pm with the day's summary (never done, done on a different machine to the board, checklist that doesn't match the machine, booked machines with no SWP linked, names not on the Staff tab).

Settings: `PRESTART_SHIFT_FROM` (when each shift's machines are chased), `PRESTART_ESCALATE_AFTER`, `PRESTART_CC`, `PRESTART_SKIP_TASKS` (e.g. Workshop), `PRESTART_MATCH` (`type`: a pre-start on another machine of the same Type counts; `exact`: only the booked machine), `PRESTART_SWP`, `PRESTART_SUMMARY_AFTER`. TurfDog names are matched to the Staff tab (Josh = Joshua, Michael Kruse = Michael K); use the Staff tab's *TurfDog name* column for anyone who doesn't match.

## One document at a time in #ohs

A Claude scheduled task (weekdays 9:47am and 12:47pm) pushes the documents in Settings `FOCUS_QUEUE` one at a time in Slack #ohs. The first post has the link (`?doc=CODE` opens it straight away) and tags everyone who still has to sign it; every run after that tags the people still outstanding again in a new post in the channel (not a thread reply), with Neil and Ben too from day `FOCUS_CC_FROM`. A missed morning run is caught up after lunch. Nothing moves on until everyone it applies to has signed: then a thank you goes up and the next document; documents everyone has already signed are skipped. Leave someone out for now (e.g. on leave) with `FOCUS_SKIP`. The task calls `focusPlan` / `focusPosted` with the `PRESTART_KEY`.

## New documents: checked before they go live

Katherine (and anyone with access) adds SWPs by dropping the file into the matching Library sub-folder. With Settings `NEW_DOC_REVIEW` TRUE (the default), a new document waits on the Documents tab as **To review**, and a new version of a live document waits as a pending upload while the current version stays live. A weekday Claude scheduled task (7:40am) reads each waiting file against the house SWP format (header, issue/review dates, approved by, description, make/model, hazards, PPE, operator requirements, warnings, pre-operation, operation, emergency, post-operation, storage and maintenance, competent persons), then either:

- **passes it:** sets the title, risk, who it applies to and a summary, writes the knowledge check (Questions tab), links it to its machines on the Machines tab, adds it to the end of `FOCUS_QUEUE` and makes it live; a new version goes live as the next version, so everyone re-signs it; or
- **holds it** with a note saying what needs fixing, and DMs Andrew.

Files dropped outside the Library (e.g. the Ranfurlie Safety folder itself) are moved into the right category folder first. API: `reviewList` (GET), `reviewDone` and `reviewImport` (POST), all with the `PRESTART_KEY`.

## Updating the backend

Copy `backend/Chem.gs`, `backend/Radio.gs` and `backend/Stores.gs` into the sheet's Apps Script editor. **`Code.gs`: do not paste over it.** The live copy also carries the greens clip log (and there is a `Clip.gs`) which is not in this repo: add only the lines that changed. Save, then **Deploy > Manage deployments > Edit > New version** so the web app URL stays the same.

## Source documents

`library/` holds the source .docx for each training module written here (`documents.json` has their settings, `questions.json` their knowledge checks). `library/drafts/` are modules that need site details (assembly points, kit locations, wardens etc.) filled in before they go into the Drive Library. The live copy of every document is the one in Drive.

### Machinery SWPs (SWP-14 to SWP-51, WKS-07 to WKS-15)

Built 28 Nov 2026 from `mch-data-*.js` with `node build-machinery.js` (generator `generate-mch.js`, review corrections in `mch-fixes.js`, codes/categories/groups/machines in the `PLAN` list, knowledge checks in `library/machinery-questions.js`). They went into Drive through `reviewImport` one at a time, so each live code matches the code printed in the document header, then live through `reviewDone` with their knowledge check, Machines tab links and a place in `FOCUS_QUEUE`.

Left out on purpose: machines already covered by a live SWP (JD 2550 = SWP-05, JD 8000A = SWP-04, Z997R = SWP-13, eTriFlex 3370 = SWP-03, track loader = SWP-02, HD200 = SWP-12, 5800 = SWP-09, ProCore 648s = SWP-11, Sand Pro 5040/3040 = SWP-08, Kobelco = SWP-07, Workmans and Yamaha UMX = SWP-01), machines that have left the fleet (Gators, JD 7700A), and the Turf Troniq RMS (written for the 7700A).

To change one: edit the data or `mch-fixes.js`, rebuild, and drop the new .docx into its Drive Library folder as a new version (it waits for review, then everyone re-signs).

## New starter guide

https://andranf.github.io/ranfurlie-safety/start.html (`docs/start.html`, one file, same look as the staff page). The page a new starter is sent by Slack DM on their first morning and comes back to afterwards.

- **Today:** OHS-01 site induction, the walk-around list (OHS-01 section 9), Slack / TurfDog / Tanda, and the "nothing gets operated until you're signed off" rule.
- **This week:** the ten first-week procedures from OHS-01 section 7 that are live (OHS-13, 14, 04, 16, 12, 05, 24, 19, 31, 32). OHS-02 and OHS-03 are named in OHS-01 but are still drafts: add them to the list in `start.html` (the `weekList` rows and the `FIRST` array) when they go live.
- **How do I...:** short answers (jobs, pre-starts, reporting a breakdown in #machinery, hazards and near misses in #ohs plus the form, emergencies, lightning, irrigation / drainage / bunker faults, sick or late, personal concerns), each linking to the full procedure. Every line is taken from the live SWPs: change the SWP first, then this page.
- **Live ticks:** the page reads the name this phone remembers from the staff page (`rs_name`) or lets them pick it, calls `action: me`, and shows Signed / To sign on each procedure with a progress bar. With no signal it still reads as a plain page.
- **Mechanic:** `start.html?role=mechanic` opens the mechanic section (worklist, closing jobs, Log a job, Stock arrived, workshop SWPs). **Supervisors:** `start.html#lead` opens the induction checklist (ticks save on that phone).
- A new starter has to be on the Staff tab (Active, Groups, Start date) before they can pick their name. The whole procedure, with the Slack DM, is `tasks/new-starter-onboarding.md` in Turf Data.

## Staff who leave

Untick *Active* on their Staff row (and note the date in Notes). They drop off the staff page, the Matrix, the 7am reminders and the #ohs push; their signatures stay in the Register.

## Plant (Track Loader, Excavator)

SWP-02 Track Loader and SWP-07 Excavator apply to the `Plant` group. Everyone on the maintenance team has Plant in their Groups except Nicholas Debrincat; add or remove it per person on the Staff tab.

## Guests

Put `Guest` in a person's Groups on the Staff tab to give them access for review only: they get just the documents whose *Applies to* includes `Guest`, and they're never tagged in Slack.

## Monthly H&S inspections

Staff walk-around checklist and register: https://andranf.github.io/ranfurlie-safety/inspection.html
Dashboard: https://andranf.github.io/ranfurlie-safety/inspection-dashboard.html

- **Areas:**
  - **Maintenance compound** (`?site=compound`, poster `docs/inspection/inspection-poster.pdf`, QR `qr-compound.png`): sheds, workshop, chemical sheds, fuel bay, wash-down bay, lunchroom, compound and car park, plus the AEDs and first aid kits at the two course lightning shelters (fitted 23 Oct 2026 by Initial).
  - **Clubhouse & driving range** (`?site=clubhouse`, poster `inspection-poster-clubhouse.pdf`, QR `qr-clubhouse.png`): AEDs and first aid kits, extinguishers, fire blankets, hose reels, hydrants and booster (the monthly AESM check), exits, evacuation diagrams and assembly points, lifts, kitchens and gas, cool rooms, chemicals, the driving range and golf ops, public areas, offices, noticeboards, car park and outside, and the clubhouse service and test dates. Built from the 7 Oct 2026 emergency plan review (monthly checklist, about an hour), the RCW 2026 clubhouse audit and management response, Diamond's ESM reports, Neil Taylor's signage review and first aid / AED logs, the AESM report and the risk register.
  - Rebuild the posters with `python3 tools/inspection_poster.py`.
- **Doing one:** scan the area's poster, pick the area and your name (remembered on the phone, same as the SWP page; whoever does the clubhouse needs to be on the Staff tab, e.g. as a Guest so they get no SWPs). Every line is Yes / No / N/A.
  - **No** needs a description and a photo (or a reason there's no photo), plus a priority; ticking *Fixed on the spot* closes it straight away.
  - **Camera lines** (AED cards, first aid kit contents, fuel bay, chemical shed, range netting, yellow line, gas valve, assembly points) need a photo even when the answer is Yes. Any other Yes line can carry an optional photo, and so can *Anything else?*.
  - **N/A** needs a reason. Some lines can't be N/A (equipment that must be there, checks that are always due), and quarterly items (`months`) can't be N/A in the month they're due.
  - **Dates:** each expiry date says where to find it. *Can't find the date* logs a defect instead of an N/A. A service date that is today's date gets a warning (read it off the tag). Service rows take a note (e.g. booked in).
  - **Add one that's not on the list:** equipment cards can take an extra extinguisher, AED, kit or diagram found on the day; it's inspected like the rest and listed on the inspection record so the checklist can be updated.
  - Answers and photos save on the phone as you go (photos in IndexedDB, so they survive closing the page); with no signal at submit the whole inspection is kept on the phone and sent next time the page opens.
- **Sign-off:** declaration + finger signature. Recorded: start time, every answer's time, submit time, minutes start to finish and *active minutes* (time actually spent on the walk-around, so an inspection done across two days doesn't look like 24 hours), device, signature (private Signatures folder), score = Yes / (Yes + No), equipment added on the day.
- **Register (sheet tabs):** *Inspections* (one row each, plus Superintendent review), *Inspection Defects* (Open until closed out; a line that fails again while still open updates the same row: Times seen / Last seen / Latest note), *Inspection Answers* (every answer, with its evidence photos and any no-photo reason). Photos go to the *Inspection photos* folder next to the register.
- **Dashboard:** last inspection and next due, score trend, pass rate by section, repeat failures, expiries & service dates, defect register with close-out (name, what was done, signature), inspection history (full record with photos, print, *Review & sign*), N/A register, CSV export. Flags inspections with under 15 minutes on the walk-around.
- **Slack:** summary when an inspection is submitted (High defects tag `INSP_ALERT_CC`); 7am weekday reminder when an area is due (31 days after the last one; the first clubhouse one a week after `INSP_GO_LIVE_CLUBHOUSE`), then weekly until it's done. Settings: `INSP_EVERY_DAYS`, `INSP_REMIND`, `INSP_ALERT_CC`, `INSP_SLACK_WEBHOOK_URL` (blank = same channel as the safety reminders).
- **Changing a checklist:** edit `docs/inspect-checklists.js` and bump that area's `version`. Item options: `photo`, `noNA`, `months`; equipment blocks: `photo`, `addable`, date `hint`. Manual runs: `setupInspections`, `previewInspectionReminder`.

## Dangerous goods & hazardous substances register

Part of every monthly inspection (compound section E, clubhouse section D, Amstel section H). One register per area, checked against the shelves each month.

- **On the phone:** every product on that area's register is listed with *Still here* / *Gone* (Gone takes a note). *Add a product that isn't on the list* takes a label photo (or a typed name), where it's kept and how much. The step can't be finished until every product is ticked and either a product was added or *nothing else to add* is ticked.
- **A new product:** if it has been assessed before (any area, matched by name) it goes straight on the register, or is left off if it was assessed as neither. Otherwise it shows as **Checking** until the SDS check runs: a Claude scheduled task (weekdays 1:17pm, `tasks/chem-register-sds-check.md` in Turf Data) reads the label photo, finds the Australian SDS and records dangerous goods class / UN number / packing group, hazardous substance yes or no, poison schedule, the SDS link and the basis. Dangerous good and/or hazardous substance = **On register**. Neither = taken off.
- **Sheet tabs:** *Chem Register* (what is held now: On register or Checking), *Chem Archive* (Removed, and products assessed as neither, kept so nothing is assessed twice), *Chem Log* (every add, removal and determination, with who and which inspection).
- **Slack:** the inspection summary carries a register line (still here / removed / new). Determinations of staff-photographed products are posted when they're made.
- **Code:** `backend/Chem.gs`; the front end is the `register` block type in `docs/inspect-checklists.js`. API: `chemRegister&site=` (GET, public), `chemPending` and `chemAll` (GET), `chemDetermine` and `chemImport` (POST), those four with the `PRESTART_KEY`. Manual runs: `setupChemRegister`, `chemSeedFuel`.

## Contractors

Sign-in, sign-out, induction and register: https://andranf.github.io/ranfurlie-safety/contractors.html (register view: `?view=register`).

Built to the WHS Committee's June 2026 direction: tailored to each site, sign-in **and** sign-out on every visit (it is the emergency roll call), and induction and documents scaled to risk.

- **Sites:** `?site=course` (Ranfurlie course & maintenance compound), `?site=clubhouse` (Ranfurlie clubhouse & driving range), `?site=amstel` (The Amstel Club). Each has its own A4 QR poster in `docs/contractors/` (rebuild with `python3 tools/contractor_poster.py`), and the site's emergency details show at sign-in.
- **Risk levels:**
  - *Delivery or visit* (no tools or work): sign in with name, company, mobile, host and the site rules. No induction.
  - *Medium* (any work on site): induction once every 12 months (`CON_VALID_MONTHS`), public liability insurer + expiry + certificate photo (or "emailed"), WorkCover answer, emergency contact.
  - *High* (any of the ten high-risk activities: hot work, digging, height, electrical, chemicals, plant, trees, confined space, water, roads): as Medium plus licences/tickets (text + photo) and a SWMS. At each sign-in they tick the high-risk work for the day and confirm the SWMS is with their host.
- **Induction:** seven short sections (sign-in rules, emergencies, golfers and the range, weather and fire, site hazards, environment and trees, their duties incl. SWMS for high-risk construction work), minimum read time, 8-question knowledge check (wrong answers come back round), declaration and finger signature. Content is `CON_INDUCTION` in `docs/contractors.js`; the version and answer key must match `CON_INDUCTION_VERSION` / `CON_QUIZ_ANSWERS` in the backend.
- **Checks at sign-in:** work can't be signed in without a current induction; expired insurance is flagged; hot work and digging add a reminder to the record and Slack.
- **Register (sheet tabs):** *Contractors* (one row per induction; latest row counts; set Status to Blocked or Left to stop sign-ins) and *Contractor Visits* (every sign-in and sign-out). Certificates, licence photos and signatures go to the private *Contractor documents* and Signatures folders.
- **Slack:** each induction; high-risk sign-ins (host + `CON_ALERT_CC`, blank = `INSP_ALERT_CC`); once a day after `CON_CHECK_AFTER` (17:30) anyone still signed in. `CON_SLACK_ALL` TRUE posts every sign-in.
- **Monthly inspections** check the register is being used (compound H7, clubhouse G7, Amstel F9).
- Manual runs: `setupContractors` (tabs, settings, and Wayne Hood / Sahil Sahib as clubhouse Guests), `previewContractorCheck`.

## New names on the clubhouse and Amstel inspections

The clubhouse & range and Amstel inspection pages have *My name isn't here…* at the bottom of the name list. The person types their name; when they submit, they're added to the Staff tab as a Guest (Groups `Guest, Clubhouse` or `Guest, Amstel`, with a note to check the name and role), so next time they just pick it. The Slack summary says who was added. The maintenance compound list stays fixed.
