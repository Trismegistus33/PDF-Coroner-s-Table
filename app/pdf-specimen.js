// pdf-specimen.js — the Coroner's Table.
//
// The ODT app ships two specimens: an ordinary document and one carrying
// macros, an embedded subdocument and references pointing outside the
// package. They are the thing the dissector is pointed at.
//
// This file ships the PDF equivalents. Specimen A is an ordinary coroner's
// table: a ruled document with a header, rows, a signature block and a
// footer. Specimen B is the same table carrying every surface the four
// checks look for:
//
//   - a URI action and a Launch action          (href check)
//   - a document-level JavaScript name tree      (scripts check)
//   - an /OpenAction and /AA on the catalog      (scripts check)
//   - an embedded file and a /AF association     (objects check)
//
// The specimen is built with the public document API, so it doubles as the
// worked example of how to author a PDF with this engine.

import { PdfDocument, pdfDate } from './pdf-doc.js';
import { measure } from './pdf-content.js';

const INK = [0.09, 0.09, 0.10];
const RULE = [0.55, 0.56, 0.58];
const MUTED = [0.42, 0.44, 0.47];
const ACCENT = [0.11, 0.42, 0.78];
const PAPER = [1, 1, 1];

/* ------------------------------------------------------------- the model */

/**
 * A coroner's table as data. The specimen builder turns this into pages; the
 * app can also let a person edit it.
 */
export function sampleTable() {
  return {
    title: 'CORONER\'S TABLE',
    subtitle: 'Inquests held under the Coroners Act 1987',
    caseRef: '2026/0419',
    court: 'Westminster Coroners Court',
    date: '17 February 2026',
    officer: 'A. Coroner',
    columns: [
      { key: 'no', label: 'No.', width: 34, align: 'right' },
      { key: 'name', label: 'Name of deceased', width: 132 },
      { key: 'when', label: 'Date of death', width: 84 },
      { key: 'cause', label: 'Cause of death as certified', width: 168 },
      { key: 'finding', label: 'Finding', width: 82 },
    ],
    rows: [
      { no: '1', name: 'ELEANOR MARGARET HALLIDAY', when: '14 January 2026', cause: 'Ischaemic heart disease', finding: 'Natural causes' },
      { no: '2', name: 'JAMES ARTHUR WHITLOCK', when: '9 January 2026', cause: 'Multiple injuries, road traffic collision', finding: 'Accident' },
      { no: '3', name: 'SOPHIE ANNE KIERNEY', when: '2 February 2026', cause: 'Pneumonia', finding: 'Natural causes' },
      { no: '4', name: 'OLUAYEMI ADEBAYO', when: '28 January 2026', cause: 'Not established', finding: 'Open' },
    ],
    notes: [
      'All inquests above were heard in open court with no jury.',
      'The coroner invites the relatives of the deceased to write if they believe that any',
      'evidence should be considered in relation to the above findings.',
    ],
    signOff: 'Signed: …………………………………………………',
  };
}

/* ---------------------------------------------------------- the builder */

/**
 * Build the coroner's table document.
 *
 * options:
 *   variant: 'clean' | 'loaded'
 *   xref:    'table' | 'stream' | 'hybrid'
 *   objectStreams: boolean
 *   compress: boolean
 */
export function buildSpecimen(options = {}) {
  const variant = options.variant || 'clean';
  const model = options.model || sampleTable();

  const doc = new PdfDocument({
    title: model.title,
    author: model.officer,
    subject: model.subtitle,
    keywords: 'coroner, inquest, table',
    creator: "PDF Coroner's Table",
    producer: "PDF Coroner's Table",
    // Pinned so two builds of the same specimen are byte-identical.
    creationDate: new Date(Date.UTC(2026, 1, 17, 9, 0, 0)),
    xref: options.xref || 'table',
    objectStreams: !!options.objectStreams,
    compress: options.compress !== false,
  });

  const PAGE_W = 595.276;
  const PAGE_H = 841.89;
  const M = 56;                       // margin
  const CONTENT_W = PAGE_W - M * 2;

  const page = doc.addPage({ width: PAGE_W, height: PAGE_H });
  const c = page.content;

  const F = doc.font('Helvetica');
  const FB = doc.font('Helvetica-Bold');
  const FI = doc.font('Helvetica-Oblique');
  const FM = doc.font('Courier');
  page.useFont(F);
  page.useFont(FB);
  page.useFont(FI);
  page.useFont(FM);

  let y = PAGE_H - M;

  /* --- the rule at the top of the page --- */
  c.strokeColor(RULE);
  c.lineWidth(0.5);
  c.line(M, y + 10, PAGE_W - M, y + 10);

  /* --- title block --- */
  y -= 26;
  c.fillColor(INK);
  c.drawText(model.title, {
    x: M, y, size: 17, font: FB.key, baseFont: 'Helvetica-Bold',
    colour: INK, align: 'center', width: CONTENT_W,
  });

  y -= 18;
  c.fillColor(MUTED);
  c.drawText(model.subtitle, {
    x: M, y, size: 9.5, font: FI.key, baseFont: 'Helvetica-Oblique',
    colour: MUTED, align: 'center', width: CONTENT_W,
  });

  y -= 16;
  c.strokeColor(RULE);
  c.line(M, y + 6, PAGE_W - M, y + 6);

  /* --- metadata block --- */
  y -= 18;
  const metaLeft = `Case reference: ${model.caseRef}`;
  const metaRight = `${model.court} · ${model.date}`;
  c.fillColor(INK);
  c.drawText(metaLeft, { x: M, y, size: 9.5, font: F.key, baseFont: 'Helvetica', colour: INK });
  const w = measure(metaRight, 'Helvetica', 9.5);
  c.drawText(metaRight, { x: PAGE_W - M - w, y, size: 9.5, font: F.key, baseFont: 'Helvetica', colour: INK });

  /* --- the table --- */
  y -= 30;

  // Column x positions.
  let x = M;
  const cols = model.columns.map(col => {
    const c0 = { ...col, x };
    x += col.width;
    return c0;
  });

  // Header row: a filled band with the column labels.
  const HEAD_H = 20;
  c.fillColor([0.94, 0.945, 0.955]);
  c.fillRect(M, y - HEAD_H + 4, CONTENT_W, HEAD_H);
  c.strokeColor(RULE);
  c.lineWidth(0.4);
  c.line(M, y - HEAD_H + 4, PAGE_W - M, y - HEAD_H + 4);
  c.line(M, y + 4, PAGE_W - M, y + 4);

  for (const col of cols) {
    c.fillColor(MUTED);
    const labelW = measure(col.label, 'Helvetica-Bold', 8);
    let tx = col.x + 5;
    if (col.align === 'right') tx = col.x + col.width - 5 - labelW;
    c.drawText(col.label, {
      x: tx, y: y - 8, size: 8, font: FB.key, baseFont: 'Helvetica-Bold', colour: MUTED,
    });
  }

  y -= HEAD_H;

  // Body rows.
  const ROW_H = 26;
  for (let i = 0; i < model.rows.length; i++) {
    const row = model.rows[i];
    const ry = y - ROW_H;

    if (i % 2 === 1) {
      c.fillColor([0.975, 0.978, 0.984]);
      c.fillRect(M, ry, CONTENT_W, ROW_H);
    }

    // Vertical rules.
    c.strokeColor([0.86, 0.87, 0.89]);
    c.lineWidth(0.3);
    for (const col of cols) {
      if (col === cols[0]) continue;
      c.line(col.x, y, col.x, ry);
    }
    // Horizontal rule.
    c.strokeColor([0.82, 0.84, 0.86]);
    c.lineWidth(0.4);
    c.line(M, ry, PAGE_W - M, ry);

    // Cell text.
    for (const col of cols) {
      const value = String(row[col.key] ?? '');
      let size = col.key === 'name' ? 8.6 : 8.4;
      const base = col.key === 'name' ? 'Helvetica-Bold' : 'Helvetica';
      const font = col.key === 'name' ? FB.key : F.key;
      const avail = col.width - 10;
      let text = value;
      // Shrink to fit rather than overflow: the table must stay ruled.
      while (text.length > 1 && measure(text, base, size) > avail) {
        size -= 0.2;
        if (size <= 5.4) { size = 5.4; break; }
      }
      if (measure(text, base, size) > avail) {
        while (text.length > 1 && measure(text + '…', base, size) > avail) text = text.slice(0, -1);
        text += '…';
      }
      const tw = measure(text, base, size);
      let tx = col.x + 5;
      if (col.align === 'right') tx = col.x + col.width - 5 - tw;
      c.fillColor(INK);
      c.drawText(text, { x: tx, y: ry + 9, size, font, baseFont: base, colour: INK });
    }

    y = ry;
  }

  // The closing rule of the table.
  c.strokeColor(INK);
  c.lineWidth(0.7);
  c.line(M, y, PAGE_W - M, y);

  /* --- notes --- */
  y -= 26;
  c.fillColor(MUTED);
  for (const line of model.notes) {
    c.drawText(line, { x: M, y, size: 8.2, font: FI.key, baseFont: 'Helvetica-Oblique', colour: MUTED });
    y -= 12;
  }

  /* --- sign-off --- */
  y -= 18;
  c.fillColor(INK);
  c.drawText(model.signOff, { x: M, y, size: 9, font: F.key, baseFont: 'Helvetica', colour: INK });
  c.drawText(`Officer: ${model.officer}`, {
    x: PAGE_W - M - measure(`Officer: ${model.officer}`, 'Helvetica', 9),
    y, size: 9, font: F.key, baseFont: 'Helvetica', colour: INK,
  });

  /* --- footer --- */
  const footY = M - 14;
  c.strokeColor(RULE);
  c.lineWidth(0.4);
  c.line(M, footY + 12, PAGE_W - M, footY + 12);
  c.fillColor(MUTED);
  c.drawText(`${model.caseRef} — ${model.title}`, {
    x: M, y: footY, size: 7.6, font: F.key, baseFont: 'Helvetica', colour: MUTED,
  });
  const pageLabel = 'Page 1 of 1';
  c.drawText(pageLabel, {
    x: PAGE_W - M - measure(pageLabel, 'Helvetica', 7.6),
    y: footY, size: 7.6, font: F.key, baseFont: 'Helvetica', colour: MUTED,
  });

  /* --- the loaded variant carries every checked surface --- */
  if (variant === 'loaded') {
    // href check: a URI action on the case reference.
    const uri = doc.action('uri', { uri: 'https://register.example.org/inquest/2026-0419' });
    page.addLink([M + 96, PAGE_H - M - 34, M + 96 + measure(model.caseRef, 'Helvetica', 9.5), PAGE_H - M - 24], uri);

    // href check: a Launch action — the dangerous one.
    const launch = doc.action('launch', { file: '/usr/bin/xdg-open', params: model.caseRef });
    page.addLink([M, footY + 6, M + 120, footY + 16], launch);

    // scripts check: a document-level JavaScript name tree.
    doc.script('docJs', {
      name: 'OnOpen',
      code: 'app.alert("This document contains an action surface.");',
    });

    // scripts check: an /OpenAction that runs on open.
    doc.script('openAction', {
      code: 'this.print();',
    });

    // scripts check: /AA on the catalog.
    doc.script('catalogAA', {
      event: 'WC',
      code: 'app.alert("Catalog additional action.");',
    });

    // objects check: an embedded file.
    doc.embeddedFile({
      filename: 'exhibits/registry-notes.txt',
      data: new TextEncoder().encode(
        'Case 2026/0419\nExhibits: three statements, one post-mortem report.\n',
      ),
      description: 'Registry notes for the above inquest',
      mimeType: 'text/plain',
    });
  }

  return { doc, model };
}

/**
 * Build and serialise a specimen. Returns { bytes, doc, model }.
 */
export async function buildSpecimenBytes(options = {}) {
  const { doc, model } = buildSpecimen(options);
  const built = await doc.build();
  return { ...built, doc, model };
}
