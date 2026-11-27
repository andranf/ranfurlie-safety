const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  WidthType, AlignmentType, BorderStyle, HeadingLevel,
  TableLayoutType, VerticalAlign, ShadingType, PageBreak } = require("docx");
const fs = require("fs");
const path = require("path");

// ─── Colour tokens ───
const NAVY = "1B3A5C";
const DARK_GREY = "333333";
const LIGHT_GREY = "F2F2F2";
const WHITE = "FFFFFF";
const RED_ACCENT = "C0392B";
const AMBER = "E67E22";

// ─── Shared border style ───
const thinBorder = { style: BorderStyle.SINGLE, size: 1, color: "BBBBBB" };
const noBorder = { style: BorderStyle.NONE, size: 0, color: WHITE };
const cellBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };
const noCellBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function makeHeaderTable(swpCode, title, makeModel, issueDate, reviewDate, nextReview, authorisedBy) {
  return new Table({
    width: { size: 10464, type: WidthType.DXA },
    columnWidths: [2616, 2616, 2616, 2616],
    layout: TableLayoutType.FIXED,
    rows: [
      // Row 1: Title row
      new TableRow({
        children: [
          new TableCell({
            width: { size: 5232, type: WidthType.DXA },
            columnSpan: 2,
            shading: { type: ShadingType.CLEAR, color: "auto", fill: NAVY },
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [
                new TextRun({ text: "RANFURLIE GOLF CLUB", bold: true, color: WHITE, size: 28, font: "Calibri" }),
              ]}),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [
                new TextRun({ text: "Safe Work Procedure", bold: true, color: WHITE, size: 22, font: "Calibri" }),
              ]}),
            ],
          }),
          new TableCell({
            width: { size: 2616, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: "auto", fill: LIGHT_GREY },
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({ alignment: AlignmentType.LEFT, children: [
                new TextRun({ text: "Document: ", bold: true, size: 18, font: "Calibri" }),
                new TextRun({ text: swpCode, size: 18, font: "Calibri" }),
              ]}),
              new Paragraph({ alignment: AlignmentType.LEFT, children: [
                new TextRun({ text: "Issue Date: ", bold: true, size: 18, font: "Calibri" }),
                new TextRun({ text: issueDate, size: 18, font: "Calibri" }),
              ]}),
            ],
          }),
          new TableCell({
            width: { size: 2616, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, color: "auto", fill: LIGHT_GREY },
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({ alignment: AlignmentType.LEFT, children: [
                new TextRun({ text: "Last Reviewed: ", bold: true, size: 18, font: "Calibri" }),
                new TextRun({ text: reviewDate, size: 18, font: "Calibri" }),
              ]}),
              new Paragraph({ alignment: AlignmentType.LEFT, children: [
                new TextRun({ text: "Next Review: ", bold: true, size: 18, font: "Calibri" }),
                new TextRun({ text: nextReview, size: 18, font: "Calibri" }),
              ]}),
            ],
          }),
        ],
      }),
      // Row 2: Description / Make-Model
      new TableRow({
        children: [
          new TableCell({
            width: { size: 2616, type: WidthType.DXA },
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ children: [
              new TextRun({ text: "Description of Work:", bold: true, size: 20, font: "Calibri" }),
            ]})],
          }),
          new TableCell({
            width: { size: 2616, type: WidthType.DXA },
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ children: [
              new TextRun({ text: title, bold: true, size: 20, font: "Calibri", color: NAVY }),
            ]})],
          }),
          new TableCell({
            width: { size: 2616, type: WidthType.DXA },
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ children: [
              new TextRun({ text: "Make / Model:", bold: true, size: 20, font: "Calibri" }),
            ]})],
          }),
          new TableCell({
            width: { size: 2616, type: WidthType.DXA },
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ children: [
              new TextRun({ text: makeModel, bold: true, size: 20, font: "Calibri", color: NAVY }),
            ]})],
          }),
        ],
      }),
      // Row 3: Authorised By
      new TableRow({
        children: [
          new TableCell({
            width: { size: 2616, type: WidthType.DXA },
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ children: [
              new TextRun({ text: "Authorised By:", bold: true, size: 20, font: "Calibri" }),
            ]})],
          }),
          new TableCell({
            width: { size: 7848, type: WidthType.DXA },
            columnSpan: 3,
            borders: cellBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ children: [
              new TextRun({ text: authorisedBy, size: 20, font: "Calibri" }),
            ]})],
          }),
        ],
      }),
    ],
  });
}

function warningParagraph() {
  return new Paragraph({
    spacing: { before: 200, after: 200 },
    shading: { type: ShadingType.CLEAR, color: "auto", fill: "FFF3CD" },
    children: [
      new TextRun({ text: "⚠ DO NOT ", bold: true, size: 22, font: "Calibri", color: RED_ACCENT }),
      new TextRun({ text: "use equipment unless you have been trained in its safe use and operation, have read the user manual and conducted a risk assessment.", bold: true, size: 22, font: "Calibri", color: DARK_GREY }),
    ],
  });
}

function sectionHeading(text) {
  return new Paragraph({
    spacing: { before: 300, after: 100 },
    shading: { type: ShadingType.CLEAR, color: "auto", fill: NAVY },
    children: [
      new TextRun({ text: "  " + text, bold: true, size: 24, font: "Calibri", color: WHITE }),
    ],
  });
}

function subHeading(text) {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({ text: text, bold: true, size: 22, font: "Calibri", color: NAVY }),
    ],
  });
}

function bulletItem(label, description) {
  const children = [];
  if (label) {
    children.push(new TextRun({ text: label + ": ", bold: true, size: 20, font: "Calibri" }));
  }
  children.push(new TextRun({ text: description, size: 20, font: "Calibri" }));
  return new Paragraph({
    spacing: { before: 40, after: 40 },
    indent: { left: 360 },
    children,
  });
}

function numberedItem(num, label, description) {
  const children = [];
  children.push(new TextRun({ text: `${num}. `, bold: true, size: 20, font: "Calibri", color: NAVY }));
  if (label) {
    children.push(new TextRun({ text: label + ": ", bold: true, size: 20, font: "Calibri" }));
  }
  children.push(new TextRun({ text: description, size: 20, font: "Calibri" }));
  return new Paragraph({
    spacing: { before: 40, after: 40 },
    indent: { left: 360 },
    children,
  });
}

function subBullet(text) {
  return new Paragraph({
    spacing: { before: 20, after: 20 },
    indent: { left: 720 },
    children: [
      new TextRun({ text: "• " + text, size: 19, font: "Calibri" }),
    ],
  });
}

function bodyText(text) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [
      new TextRun({ text, size: 20, font: "Calibri" }),
    ],
  });
}

function competentPersonsTable() {
  const headerRow = new TableRow({
    children: ["Name", "Position", "Signature", "Date"].map(h =>
      new TableCell({
        width: { size: 2616, type: WidthType.DXA },
        shading: { type: ShadingType.CLEAR, color: "auto", fill: NAVY },
        borders: cellBorders,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
          new TextRun({ text: h, bold: true, size: 20, font: "Calibri", color: WHITE }),
        ]})],
      })
    ),
  });

  const emptyRows = [];
  for (let i = 0; i < 8; i++) {
    emptyRows.push(new TableRow({
      children: [0, 1, 2, 3].map(() =>
        new TableCell({
          width: { size: 2616, type: WidthType.DXA },
          borders: cellBorders,
          children: [new Paragraph({ children: [new TextRun({ text: "", size: 20, font: "Calibri" })] })],
        })
      ),
    }));
  }

  return new Table({
    width: { size: 10464, type: WidthType.DXA },
    columnWidths: [2616, 2616, 2616, 2616],
    layout: TableLayoutType.FIXED,
    rows: [headerRow, ...emptyRows],
  });
}

function legislationSection() {
  return [
    sectionHeading("RELEVANT LEGISLATION & STANDARDS"),
    bulletItem("Occupational Health and Safety Act 2004 (Vic)", "Employer and employee duties, risk management, consultation requirements."),
    bulletItem("Occupational Health and Safety Regulations 2017 (Vic)", "Specific duties for plant, hazardous substances, noise, manual handling."),
    bulletItem("AS/NZS 4024.1 Safety of Machinery", "General principles for design, risk assessment, and safeguarding of machinery."),
    bulletItem("Dangerous Goods (Storage and Handling) Regulations 2012 (Vic)", "Requirements for fuels, oils, hydraulic fluids and other dangerous goods on site."),
    bulletItem("Environment Protection Act 2017 (Vic)", "General environmental duty: prevent harm to human health and the environment from pollution and waste."),
    bulletItem("Environment Protection Regulations 2021 (Vic) — noise", "No combustion-engine equipment before 7:00am or after 8:00pm on weekdays, or before 9:00am or after 8:00pm on weekends and public holidays. Start in the middle of the course and work towards the residential boundaries."),
  ];
}

function recordKeepingSection() {
  return [
    sectionHeading("RECORD KEEPING"),
    bulletItem("Pre-Start Checks", "Completed in TurfDog before each use, ending with the staff acknowledgement. Faults found are tagged out and reported in Slack #machinery."),
    bulletItem("Maintenance & Repairs", "All servicing and repairs logged as work orders in taskTracker. Report faults in Slack #machinery so they reach the mechanic's worklist."),
    bulletItem("Training Records", "This SWP is read and signed on Ranfurlie Safety. Operator competency sign-off is recorded in the Competent Persons table below."),
    bulletItem("Incident Reports", "Any incidents, near-misses or hazards reported immediately via Slack #ohs channel and the incident report form."),
    bulletItem("TurfDog", "Daily job assignments reference machine allocation — confirm your assignment in TurfDog each morning."),
  ];
}

function emergencySection(specificProcedures) {
  const items = [
    sectionHeading("EMERGENCY PROCEDURES"),
    bodyText("Site Address: 825 Cranbourne-Frankston Rd, Cranbourne VIC 3977"),
    bodyText("Emergency: 000 | Poisons Info: 13 11 26 | WorkSafe: 1800 136 089"),
    new Paragraph({ spacing: { before: 60 }, children: [] }),
  ];
  specificProcedures.forEach((p, i) => {
    items.push(numberedItem(i + 1, p.label, p.text));
    if (p.subs) p.subs.forEach(s => items.push(subBullet(s)));
  });
  items.push(bulletItem("All Incidents", "Report immediately to your supervisor. Complete an incident report form. Post in Slack #ohs. Do not resume operation until the machine has been inspected and cleared."));
  return items;
}

// ─── Main doc builder ───
function buildSWP(data) {
  const sections = [];

  // Header table
  sections.push(makeHeaderTable(
    data.code, data.title, data.makeModel,
    "November 2026", "November 2026", "November 2027", "Andrew Anderson"
  ));

  // Warning
  sections.push(warningParagraph());

  // Purpose
  if (data.purpose) {
    sections.push(sectionHeading("PURPOSE"));
    sections.push(bodyText(data.purpose));
  }

  // Potential Hazards
  sections.push(sectionHeading("POTENTIAL HAZARDS"));
  data.hazards.forEach(h => {
    sections.push(bulletItem(h.label, h.desc));
  });

  // PPE
  sections.push(sectionHeading("PERSONAL PROTECTIVE EQUIPMENT (PPE)"));
  if (data.ppeMandatory) {
    sections.push(subHeading("Mandatory"));
    data.ppeMandatory.forEach(p => sections.push(bulletItem(null, p)));
  }
  if (data.ppeRecommended) {
    sections.push(subHeading("Recommended"));
    data.ppeRecommended.forEach(p => sections.push(bulletItem(null, p)));
  }

  // Pre-Operational Checks
  sections.push(sectionHeading("PRE-OPERATIONAL CHECKS"));
  if (data.preOps) {
    data.preOps.forEach(section => {
      sections.push(subHeading(section.heading));
      section.items.forEach((item, i) => {
        sections.push(numberedItem(i + 1, null, item));
      });
    });
  }

  // Operation Guidelines
  sections.push(sectionHeading("OPERATION GUIDELINES"));
  if (data.operation) {
    data.operation.forEach(section => {
      sections.push(subHeading(section.heading));
      section.items.forEach((item, i) => {
        sections.push(numberedItem(i + 1, null, item));
      });
    });
  }

  // Emergency Procedures
  sections.push(...emergencySection(data.emergency || [
    { label: "Fire", text: "Shut down the engine/motor immediately. Move to a safe distance. Use fire extinguisher only if safe to do so. Call 000 for larger fires." },
    { label: "Rollover or Tip", text: "Stay in the seat with seatbelt fastened. Do not attempt to jump clear. Call for help immediately." },
    { label: "Injury", text: "Stop all work. Administer first aid. Call 000 if serious. Do not move a seriously injured person unless they are in immediate danger." },
    { label: "Hydraulic Leak", text: "Shut down immediately. Do not touch pressurised fluid — hydraulic injection injuries are life-threatening. Seek medical attention even for minor skin breaks near hydraulic lines." },
    { label: "Chemical Spill", text: "Contain the spill using the nearest spill kit. Prevent runoff into drains or waterways. Report to supervisor." },
  ]));

  // Post-Operational Procedures
  sections.push(sectionHeading("POST-OPERATIONAL PROCEDURES"));
  if (data.postOps) {
    data.postOps.forEach((item, i) => {
      sections.push(numberedItem(i + 1, null, item));
    });
  }

  // Maintenance and Servicing
  sections.push(sectionHeading("MAINTENANCE & SERVICING"));
  if (data.maintenance) {
    data.maintenance.forEach((item, i) => {
      sections.push(numberedItem(i + 1, null, item));
    });
  }

  // Legislation
  sections.push(...legislationSection());

  // Record Keeping
  sections.push(...recordKeepingSection());

  // Competent Persons
  sections.push(sectionHeading("COMPETENT PERSONS — READ & SIGN"));
  sections.push(bodyText("By signing below, I confirm that I have read and understood this Safe Work Procedure, have been trained in the safe operation of this equipment, and will comply with all requirements."));
  sections.push(competentPersonsTable());

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: { top: 720, bottom: 720, left: 720, right: 720 },
        },
      },
      children: sections,
    }],
  });

  return doc;
}

async function generateSWP(data, outputDir) {
  const doc = buildSWP(data);
  const buffer = await Packer.toBuffer(doc);
  const filePath = path.join(outputDir, `${data.code}.docx`);
  fs.writeFileSync(filePath, buffer);
  console.log(`  ✓ ${data.code} — ${data.title}`);
  return filePath;
}

module.exports = { generateSWP, buildSWP };
