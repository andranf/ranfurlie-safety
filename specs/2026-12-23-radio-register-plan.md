# Radio Register Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One name against every two-way radio, with a yearly signed procedure and photos.

**Architecture:** New `backend/Radio.gs` owns the Radios and Radio Log tabs; small hooks in `Code.gs` (routes, `context_`, `itemStatus_`, `sign_`, `me_`, `tick`). The staff page gains a photo step for the radio procedure only. New `docs/radios.html` shows who has what and takes lost / damaged reports.

**Tech Stack:** Google Apps Script, plain JS/HTML/CSS, python-docx for the procedure, Node `vm` harness and Playwright for tests.

**Spec:** specs/2026-12-23-radio-register-design.md

## Global Constraints
- Procedure renews every 12 months; whole crew; holders due 14 days after a radio is issued.
- Two photos per radio (front; back with label showing), saved privately.
- Public page never shows a full serial; assignment only in the private sheet.
- Alerts: Andrew, Ben, Neil. No PINs. No change to how any other document is signed.

## Review Focus
1. Holder typed as a first name ("Brodie") -> corrected to the staff name, or flagged CHECK NAME.
2. Radio moved to someone else -> old photos and sign-off cleared, new holder due.
3. Holder leaves (Active unticked) -> register says so.
4. Staff member with no radio -> signs with no photo step.
5. Photo missing or upload fails -> nothing is recorded as signed.

### Task 1: Backend
**Files:** Create `backend/Radio.gs`; modify `backend/Code.gs`; test `tools/test-radio.js`
**Interfaces (produces):** `setupRadios()`, `radioRows_() -> rows[]`, `radioSync_() -> bool`, `radioStatus_(ctx, st, doc, item) -> item`, `radioForSign_(ctx, st, doc, b) -> held[]|null`, `radioSigned_(ctx, held, x)`, `radioMine_(ctx, st) -> {code, list:[{radio, model, serialEnd, mic}], terms:[{id,text}]}`; GET `radios`; POST `radioReport {name, radio, what: lost|damaged|ok, where, photo}`; `sign` takes `radioPhotos {R01:{front,back}}`, `radioAgree: true`.
- [ ] Write `tools/test-radio.js` covering the spec rules and Review Focus 1-5; run `node tools/test-radio.js`, expect failures
- [ ] Implement; rerun, expect all pass; commit

### Task 2: Photo step and Radios page
**Files:** modify `docs/index.html`, `docs/app.js`, `docs/style.css`, `docs/start.html`; create `docs/radios.html`, `docs/radios.js`
- [ ] Playwright at 390x844 against the mocked backend: holder signs with photos, non-holder signs without, report lost
- [ ] Implement, run, look at the screenshots; commit

### Task 3: Procedure (OHS-36 Two-Way Radios)
**Files:** create `tools/build_ohs36.py`, `library/OHS-36.docx`; modify `library/documents.json`, `library/questions.json`, `README.md`
- [ ] Build in the OHS house layout, render, read every page; commit

### Task 4: Go live
- [ ] Compare the live script with the repo before replacing it; paste, save, run `setupRadios`, import the document, new version, merge to main
- [ ] Check live: Brodie and Flynn due with photos, others without, page loads
