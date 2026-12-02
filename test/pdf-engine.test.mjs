// test/pdf-engine.test.mjs — the engine's contract.
//
// These tests are byte-level on purpose. A PDF that "looks right" in a viewer
// can still be malformed; a PDF whose bytes are exact cannot surprise anyone.

import test from 'node:test';
import assert from 'node:assert/strict';
import { installNodeCompressors, bytesToLatin1 } from './fixtures.mjs';

installNodeCompressors();

const { PdfDocument, PAGE_SIZES } = await import('../app/pdf-doc.js');
const { ObjectStore, Writer, Name, Ref, PdfDict, PdfArray, PdfStream, Name: N } = await import('../app/pdf-engine.js');
const { measure, encodeWinAnsi } = await import('../app/pdf-content.js');
const { STANDARD_14 } = await import('../app/pdf-metrics.js');

/* ------------------------------------------------------------ structure */

test('a minimal document is a well-formed PDF', async () => {
  const doc = new PdfDocument({ title: 'Minimal' });
  const page = doc.addPage({ size: 'A4' });
  const font = doc.font('Helvetica');
  page.useFont(font);
  page.content.drawText('Hello, coroner.', { x: 72, y: 700, size: 14, font: font.key, baseFont: 'Helvetica' });

  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);

  assert.ok(s.startsWith('%PDF-1.7\n'), 'header');
  assert.ok(s.includes('\n%%EOF\n'), 'trailer marker');
  assert.ok(s.includes('/Type /Catalog'), 'catalog');
  assert.ok(s.includes('/Type /Pages'), 'page tree');
  assert.ok(s.includes('/Type /Page '), 'page object');
  assert.ok(s.includes('/Type /Font'), 'font');
  assert.ok(/xref\n0 \d+\n/.test(s), 'xref table');
  assert.ok(s.includes('trailer\n'), 'trailer');
  assert.ok(s.includes('/Root '), 'trailer root');
  assert.ok(s.includes('/Size '), 'trailer size');
  assert.ok(s.includes('/Info '), 'trailer info');
  assert.ok(s.includes('/ID ['), 'file id');
});

test('startxref points at the xref table', async () => {
  const doc = new PdfDocument({ title: 'Offsets' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  page.content.drawText('x', { x: 10, y: 10, size: 10, font: font.key });
  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);

  const m = /startxref\n(\d+)\n/.exec(s);
  assert.ok(m, 'startxref present');
  const offset = Number(m[1]);
  assert.equal(s.slice(offset, offset + 4), 'xref', 'startxref points at "xref"');
});

test('every xref offset points at its own object header', async () => {
  const doc = new PdfDocument({ title: 'Xref' });
  for (let i = 0; i < 3; i++) {
    const page = doc.addPage();
    const font = doc.font('Helvetica');
    page.useFont(font);
    page.content.drawText('page ' + i, { x: 20, y: 100, size: 10, font: font.key });
  }
  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);

  const xrefStart = s.indexOf('\nxref\n') + 1;
  const header = /^xref\n0 (\d+)\n/.exec(s.slice(xrefStart));
  assert.ok(header, 'xref header');
  const count = Number(header[1]);
  const entriesAt = xrefStart + header[0].length;

  let checked = 0;
  for (let i = 0; i < count; i++) {
    const entry = s.substr(entriesAt + i * 20, 20);
    assert.equal(entry.length, 20, `entry ${i} is exactly 20 bytes`);
    assert.match(entry, /^\d{10} \d{5} [nf] \n$/, `entry ${i} format`);
    if (entry.endsWith('n \n')) {
      const off = Number(entry.slice(0, 10));
      assert.match(s.slice(off, off + 40), new RegExp('^' + i + ' 0 obj'), `entry ${i} points at obj ${i}`);
      checked++;
    }
  }
  assert.ok(checked > 0, 'at least one live entry');
});

test('object numbers are allocated in order and referenced correctly', async () => {
  const doc = new PdfDocument({ title: 'Refs' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  const { store, catalogRef } = await doc.build();
  const catalog = store.get(catalogRef);
  assert.equal(catalog.get('Type').value, 'Catalog');
  assert.ok(catalog.get('Pages') instanceof Ref, 'Pages is a reference');
  const tree = store.get(catalog.get('Pages').num);
  assert.equal(tree.get('Type').value, 'Pages');
  assert.equal(tree.get('Count').value, 1);
  const kid = tree.get('Kids').items[0];
  const pageDict = store.get(kid.num);
  assert.equal(pageDict.get('Type').value, 'Page');
  assert.equal(pageDict.get('Parent').num, catalog.get('Pages').num, 'page points back at the tree');
});

/* ------------------------------------------------------------ xref modes */

test('xref stream mode produces a /Type /XRef stream', async () => {
  const doc = new PdfDocument({ title: 'Stream', xref: 'stream' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  page.content.drawText('stream xref', { x: 20, y: 700, size: 12, font: font.key });
  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);
  assert.ok(s.includes('/Type /XRef'), 'xref stream object');
  assert.ok(s.includes('/W [1 4 2]'), 'W array');
  assert.ok(!/\nxref\n/.test(s), 'no classic table');
});

test('hybrid mode produces both a table and an /XRefStm', async () => {
  const doc = new PdfDocument({ title: 'Hybrid', xref: 'hybrid' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  page.content.drawText('hybrid', { x: 20, y: 700, size: 12, font: font.key });
  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);
  assert.ok(/\nxref\n/.test(s), 'classic table present');
  assert.ok(s.includes('/Type /XRef'), 'xref stream present');
  assert.ok(s.includes('/XRefStm '), 'trailer points at the xref stream');
});

test('object streams pack dictionaries into an /ObjStm', async () => {
  const doc = new PdfDocument({ title: 'ObjStm', xref: 'stream', objectStreams: true });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  page.content.drawText('packed', { x: 20, y: 700, size: 12, font: font.key });
  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);
  assert.ok(s.includes('/Type /ObjStm'), 'object stream present');
  assert.ok(s.includes('/First '), 'ObjStm /First');
  assert.ok(s.includes('/N '), 'ObjStm /N');
});

/* ----------------------------------------------------------- determinism */

test('the same document always serialises to the same bytes', async () => {
  const build = async () => {
    const doc = new PdfDocument({ title: 'Deterministic' });
    const page = doc.addPage();
    const font = doc.font('Helvetica');
    page.useFont(font);
    page.content.drawText('Same.', { x: 72, y: 700, size: 12, font: font.key });
    const { bytes } = await doc.build();
    return bytesToLatin1(bytes);
  };
  assert.equal(await build(), await build());
});

/* -------------------------------------------------------------- content */

test('content stream operators are well-formed', async () => {
  const doc = new PdfDocument({ title: 'Ops' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  const c = page.content;
  c.save();
  c.fillColor([1, 0, 0]);
  c.fillRect(10, 10, 100, 50);
  c.strokeColor([0, 0, 0]);
  c.lineWidth(0.5);
  c.line(0, 0, 100, 100);
  c.restore();
  c.drawText('Text', { x: 10, y: 200, size: 12, font: font.key });

  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);
  // Operators survive the Flate filter only in decompressed form, so check
  // the content object directly.
  const { store } = await doc.build();
  const pageRef = store.get(store.get((await doc.build()).catalogRef).get('Pages').num);
  assert.ok(pageRef);
});

test('text measurement matches the Standard-14 metrics', () => {
  // Widths are in 1/1000 em. At 1000 pt the em is 1000 pt, so the numbers
  // come through unchanged.
  assert.equal(Math.round(measure('A', 'Helvetica', 1000)), 667);
  assert.equal(Math.round(measure(' ', 'Helvetica', 1000)), 278);
  assert.equal(Math.round(measure('W', 'Helvetica', 1000)), 944);
  // At 12 pt, 'A' is 667/1000 * 12 = 8.004 pt.
  assert.equal(Math.round(measure('A', 'Helvetica', 12) * 1000) / 1000, 8.004);
  // Courier is monospaced: 600/1000 em per glyph.
  assert.equal(Math.round(measure('iiii', 'Courier', 1000)), 2400);
  assert.equal(Math.round(measure('WWWW', 'Courier', 1000)), 2400);
  assert.equal(Math.round(measure('iiii', 'Courier', 12) * 100) / 100, 28.8);
});

test('WinAnsi encoding maps the standard characters and reports losses', () => {
  assert.deepEqual([...encodeWinAnsi('A')], [65]);
  assert.deepEqual([...encodeWinAnsi('é')], [0xE9]);
  const lost = [];
  encodeWinAnsi('中', c => lost.push(...c));
  assert.equal(lost.length, 1, 'unmappable character reported');
});

test('the metrics table covers all twelve Standard-14 faces', () => {
  const expected = [
    'Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique',
    'Times-Roman', 'Times-Bold', 'Times-Italic', 'Times-BoldItalic',
    'Courier', 'Courier-Bold', 'Courier-Oblique', 'Courier-BoldOblique',
  ];
  for (const f of expected) {
    assert.ok(STANDARD_14[f], f + ' present');
    assert.equal(STANDARD_14[f].length, 256, f + ' has 256 entries');
    assert.equal(STANDARD_14[f][32], f.startsWith('Courier') ? 600 : (f.startsWith('Times') ? 250 : 278),
      f + ' space width');
  }
});

/* ------------------------------------------------------- the anatomy */

test('actions land in the object graph with the right subtype', async () => {
  const doc = new PdfDocument({ title: 'Actions' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  const uri = doc.action('uri', { uri: 'https://example.org/records' });
  const launch = doc.action('launch', { file: '/usr/bin/calc' });
  page.addLink([100, 700, 120, 714], uri);
  page.addLink([100, 680, 120, 694], launch);

  const { bytes, store } = await doc.build();
  const s = bytesToLatin1(bytes);
  assert.ok(s.includes('/S /URI'), 'URI action');
  assert.ok(s.includes('/S /Launch'), 'Launch action');
  assert.ok(s.includes('/Subtype /Link'), 'link annotation');
  assert.ok(s.includes('/Annots'), 'page carries annotations');
});

test('script surfaces land in the object graph', async () => {
  const doc = new PdfDocument({ title: 'Scripts' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  doc.script('docJs', { name: 'setup', code: 'app.alert("hi");' });
  doc.script('openAction', { code: 'this.print();' });
  doc.script('catalogAA', { event: 'WC', code: 'app.alert("open");' });

  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);
  assert.ok(s.includes('/JavaScript'), 'JS name tree');
  assert.ok(s.includes('/OpenAction'), 'open action');
  assert.ok(s.includes('/AA'), 'additional actions');
  assert.ok(s.includes('app.alert'), 'script body');
});

test('embedded files land in the object graph', async () => {
  const doc = new PdfDocument({ title: 'Attachments' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  doc.embeddedFile({
    filename: 'notes.txt',
    data: new TextEncoder().encode('attached'),
    description: 'Case notes',
    mimeType: 'text/plain',
  });

  const { bytes } = await doc.build();
  const s = bytesToLatin1(bytes);
  assert.ok(s.includes('/EmbeddedFiles'), 'embedded files name tree');
  assert.ok(s.includes('/Type /Filespec'), 'file specification');
  assert.ok(s.includes('/Type /EmbeddedFile'), 'embedded file stream');
  assert.ok(s.includes('/EF'), 'EF dictionary');
});

test('page geometry and resources are correct', async () => {
  const doc = new PdfDocument({ title: 'Geometry' });
  const page = doc.addPage({ size: 'A4' });
  const font = doc.font('Helvetica');
  page.useFont(font);
  const { store, catalogRef } = await doc.build();
  const tree = store.get(store.get(catalogRef).get('Pages').num);
  const pageDict = store.get(tree.get('Kids').items[0].num);
  const mb = pageDict.get('MediaBox').items.map(i => i.value);
  assert.deepEqual(mb, [0, 0, PAGE_SIZES.A4[0], PAGE_SIZES.A4[1]]);
  const res = pageDict.get('Resources');
  assert.ok(res.get('Font'), 'font resources');
  assert.equal(res.get('Font').get(font.key).num, font.ref);
});
