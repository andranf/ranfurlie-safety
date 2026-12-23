"""Builds library/OHS-36.docx (Two-Way Radios) in the house layout, using OHS-19 as the template. Run: python3 tools/build_ohs36.py"""
import copy, os, re
import docx
from docx.oxml.ns import qn

ROOT = os.path.join(os.path.dirname(__file__), '..', 'library')
d = docx.Document(os.path.join(ROOT, 'OHS-19.docx'))
body = d.element.body
els = list(body.iterchildren())
txt = lambda e: ''.join(t.text or '' for t in e.iter(qn('w:t')))
find = lambda s: next(e for e in els if txt(e).startswith(s))
INFO, KEY, SPACER = els[0], els[2], els[3]
H, P, B = els[4], els[5], els[6]
CALL = next(e for e in els if e.tag == qn('w:tbl') and txt(e).startswith('What to say'))
T2 = next(e for e in els if e.tag == qn('w:tbl') and txt(e).startswith('Law or guidance'))
DOC_H = find('Document control')
sect = els[-1]


def runs(p, text):
    """Replace a paragraph's text; **bold** marks bold runs. Formatting comes from the paragraph's own first plain run."""
    rs = p.findall(qn('w:r'))
    plain = copy.deepcopy(next((r for r in rs if r.find(qn('w:rPr')).find(qn('w:b')) is None), rs[0]))
    keep_bold = all(r.find(qn('w:rPr')).find(qn('w:b')) is not None for r in rs)
    for r in rs:
        p.remove(r)
    for i, part in enumerate(re.split(r'\*\*', text)):
        if not part:
            continue
        r = copy.deepcopy(plain)
        for t in r.findall(qn('w:t'))[1:]:
            r.remove(t)
        t = r.find(qn('w:t')); t.text = part; t.set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
        if i % 2 and not keep_bold:
            pr = r.find(qn('w:rPr')); fonts = pr.find(qn('w:rFonts'))
            for tag in ('w:bCs', 'w:b'):
                fonts.addnext(pr.makeelement(qn(tag), {}))
        p.append(r)
    return p


def table_rows(t, rows):
    t = copy.deepcopy(t)
    trs = t.findall(qn('w:tr'))
    model = trs[1]
    for tr in trs[1:]:
        t.remove(tr)
    for c, s in zip(trs[0].findall(qn('w:tc')), rows[0]):
        runs(c.find(qn('w:p')), s)
    for row in rows[1:]:
        tr = copy.deepcopy(model)
        for c, s in zip(tr.findall(qn('w:tc')), row):
            ps = c.findall(qn('w:p'))
            for x in ps[1:]:
                c.remove(x)
            runs(ps[0], s)
        t.append(tr)
    return t


out = []
h = lambda s: out.append(runs(copy.deepcopy(H), s))
p = lambda s: out.append(runs(copy.deepcopy(P), s))
b = lambda *a: [out.append(runs(copy.deepcopy(B), s)) for s in a]
gap = lambda: out.append(copy.deepcopy(SPACER))


def call(s):
    t = copy.deepcopy(CALL); ps = list(t.iter(qn('w:p')))
    for x in ps[1:]:
        x.getparent().remove(x)
    runs(ps[0], s); out.append(t); gap()


info = copy.deepcopy(INFO)
cells = [c for tr in info.findall(qn('w:tr')) for c in tr.findall(qn('w:tc'))]
new = {'Issue date': 'Issue date: December 2026', 'Next review': 'Next review date: December 2027',
       'NEVER start': 'Your radio is how you get help. Keep it on you, keep it charged, and report a lost or damaged radio STRAIGHT AWAY.'}
after = {'Applies to': 'Everyone in Ranfurlie course maintenance who is issued with a two-way radio or uses a shared one',
         'What’s covered': 'Looking after your radio, using it, charging it, water and knocks, lost or damaged radios, AirTags, and handing it back'}
drop = []
for i, c in enumerate(cells):
    s = txt(c)
    for k, v in new.items():
        if s.startswith(k):
            runs(c.find(qn('w:p')), v)
    if s in after:
        runs(cells[i + 1].find(qn('w:p')), after[s])
rest = [tr for tr in info.findall(qn('w:tr'))][4:]
REST = [[txt(c) for c in tr.findall(qn('w:tc'))] for tr in rest]
for tr in rest:
    k = txt(tr.findall(qn('w:tc'))[0])
    v = {'Why it matters': 'A radio is the fastest way to get help and to warn the crew. They are expensive, and a lost or broken one leaves someone out of contact.',
         'Time needed': 'About 5 minutes to read, then a 4-question knowledge check',
         'Re-sign': 'Every 12 months, when you are given a different radio, and whenever this document is updated'}.get(k)
    if v:
        runs(tr.findall(qn('w:tc'))[1].find(qn('w:p')), v)
out += [info, copy.deepcopy(els[1])]

key = copy.deepcopy(KEY)
cell = key.find('.//' + qn('w:tc')); kp = cell.findall(qn('w:p')); bullet = copy.deepcopy(kp[1])
for x in kp[1:]:
    cell.remove(x)
for s in ['**One radio, one name.** The radio issued to you is your responsibility until you hand it back.',
          '**On you, not in the cup holder.** Wear it on your belt or harness all shift.',
          '**Back on its charger in the shed** at the end of every shift.',
          '**Lost or damaged?** Tell your supervisor and report it on the Radios page straight away.']:
    cell.append(runs(copy.deepcopy(bullet), s))
out.append(key); gap()

h('1. Your radio')
b('Every radio has a label (R01, R02 and so on) and is issued to one person. The register records the label, serial number, who has it and any speaker mic that goes with it.',
  '**Sign this procedure when you’re given a radio, then every year.** Each time, add two photos: the front, and the back with the label showing.',
  'Don’t lend it, swap it or hand it on. If it needs to change hands, your supervisor organises it so the register stays right.',
  'Using a shared radio? The same care applies, and it goes back on its charger when you’re done.',
  'Handing it back or leaving? Give the radio, battery and speaker mic to your supervisor. It stays in your name until the register is changed.')
h('2. Start of shift')
b('Take **your** radio. Check the label.',
  'Check it over: battery locked on, antenna tight, no cracks.',
  'Speaker mic plugged in and its bracket screwed down. No speaker mic? The cap must be screwed on over the socket.',
  'Turn it on, check you’re on the crew channel (your supervisor will show you), and do a radio check with someone.',
  'Flat or faulty? Tell your supervisor **before** you head out. Never start work alone without a way to call for help (OHS-19).')
h('3. Using it')
b('Press the button, wait a second, then talk. Hold it about 3 to 4 cm from your mouth.',
  'Say who you’re calling, who you are, then the message. Keep it short.',
  '**Eyes and hands on the machine first.** If you can’t answer safely, stop, then answer.',
  'Turn it down near golfers, and hold off while someone is playing a shot.',
  'Keep it respectful (OHS-32), and never give out anyone’s personal details over the radio (OHS-35).')
h('4. Emergencies')
b('Say **“emergency”**, then who you are, where you are (hole and feature) and what has happened. Repeat it until someone answers.',
  'No answer? Use your phone. Call **000** for anything serious, then tell your supervisor.',
  'Heard an emergency call? Stay off the channel unless you’re helping.')
h('5. Water, heat and knocks')
b('**The radio is not fully water resistant with a speaker mic plugged in.** Keep it away from hoses, sprinklers and the pressure washer, and don’t lean over water with it loose.',
  'No speaker mic? It is only waterproof with the cap screwed on. Don’t peel off the black sheet on the back, either: it helps keep water out.',
  'If it gets soaked: turn it off, take the battery off, shake the water out gently and tell your supervisor. Don’t charge it until it’s dry.',
  'Don’t leave it in the sun on a dash, on top of a machine or loose in a tray.',
  'Keep chemical off it. Don’t handle it with contaminated gloves, and wipe it down after spraying.')
h('6. Charging')
b('End of shift: turn it off, put it on its charger in the shed and check the charger light comes on. Weekends too.',
  'Use only the Kenwood charger that came with the radios. Radio, battery and contacts must be dry.',
  'Never short the battery contacts, open the battery or put it in a fire.',
  'Swollen, hot, leaking or cracked battery? Don’t use it or charge it. Tell your supervisor (WKS-15).',
  'Don’t charge or change batteries at the fuel bay or near fuel vapour.')
h('7. Lost or damaged')
out.append(table_rows(T2, [['What’s happened', 'What to do'],
  ['You can’t find it', 'Tell your supervisor straight away, then report it on the **Radios page** (linked at the bottom of the Safety page). Andrew, Ben and Neil get an alert. Keep looking.'],
  ['It’s dropped, cracked or playing up', 'Stop relying on it. Report it on the Radios page with a photo and give it to your supervisor.'],
  ['It turns up, or it’s fixed', 'Report it as **Found / fixed** on the Radios page so everyone stops looking.'],
  ['You find someone else’s', 'Check the label and give it back to them or to your supervisor.']]))
gap()
call('**Your responsibility.** Losing a radio, damaging it through misuse, or not reporting loss or damage straight away may result in disciplinary action. Fair wear and tear is not held against you, and reporting it early is always the right call.')
h('8. AirTags')
b('The Club may fit an AirTag to a radio. It is there to find a missing radio, **not** to check where you are. You agree to this when you sign.',
  'Don’t take it off, cover it or cut the cable. If the holder is damaged, tell your supervisor.',
  'If your iPhone says an AirTag is moving with you, check it’s the one on your radio.')
h('9. Supervisors')
b('Label and register every radio before it is handed out. Record every change of hands.',
  'Check the person has signed this procedure, with photos, within 14 days.',
  'When someone leaves, get the radio, battery and speaker mic back by their last day.',
  'Act on a lost or damaged report the same day. Nobody works alone without a way to call for help.')
h('10. The law in brief')
out.append(table_rows(T2, [['Law or guidance', 'What it means for us'],
  ['Occupational Health and Safety Act 2004 (Vic)', 'The Club must provide a safe workplace, so far as is reasonably practicable. You must take reasonable care, and must not intentionally or recklessly misuse anything provided for safety. That includes your radio.'],
  ['Surveillance Devices Act 1999 (Vic)', 'Tracking where someone is generally needs their consent. That is why the AirTag is explained here and agreed to when you sign.']]))
gap()
out.append(runs(copy.deepcopy(DOC_H), 'Document control'))
b('**Document:** OHS-36 Two-Way Radios · **Version:** 1, December 2026 · **Owner:** Course Superintendent',
  '**Review:** every 12 months, or when the radios or chargers change',
  '**Related documents:** OHS-13 · OHS-19 · OHS-32 · OHS-35 · WKS-15',
  '**Based on:** Kenwood NX-1000 series user manual (B5A-3233-00); WorkSafe Victoria – Working alone information sheet.')

for e in els:
    if e is not sect:
        body.remove(e)
for e in out:
    sect.addprevious(e)
for s in d.sections:
    for part in (s.header, s.first_page_header, s.even_page_header):
        for t in part._element.iter(qn('w:t')):
            if 'WORKING ALONE' in (t.text or ''):
                t.text = 'TWO-WAY RADIOS'
            elif 'CHECK-IN' in (t.text or ''):
                t.text = ''
d.core_properties.title = 'OHS-36 Two-Way Radios'
d.save(os.path.join(ROOT, 'OHS-36.docx'))
