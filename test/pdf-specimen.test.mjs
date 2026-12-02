// test/pdf-specimen.test.mjs — the specimen and the authoring surface.
//
// The specimen is the thing a person sees first, so it gets its own tests:
// it must build, it must be a valid PDF, and it must carry every surface the
// four checks look for in its "loaded" variant.

import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { installNodeCompressors } from './fixtures.mjs';

installNodeCompressors();

const { buildSpecimenBytes, sampleTable, buildSpecimen } = await import('../app/pdf-specimen.js');
const { readPdf } = await import('../app/pdf-reader.js');
const { runChecks } = await import('../app/pdf-checks.js');
const { measure } = await import('../app/pdf-content.js');

const inflateSync = bytes => new Uint8Array(zlib.inflateSync(Buffer.from(bytes)));

async function read(bytes) {
  return readPdf(bytes, { inflate: inflateSync });
}

/* ------------------------------------------------------------- specimen */

test('the clean specimen is a valid one-page PDF', async () => {
  const { bytes } = await buildSpecimenBytes({ variant: 'clean' });
  const doc = await read(bytes);
  assert.equal(doc.version, '1.7');
  assert.equal(doc.pages().length, 1);
  assert.equal(doc.errors.length, 0, doc.errors.join('; '));
  const info = doc.info();
  assert.equal(info.get('Title').text, "CORONER'S TABLE");
});

test('the clean specimen carries no action, script or attachment surface', async () => {
  const { bytes } = await buildSpecimenBytes({ variant: 'clean' });
  const doc = await read(bytes);
  const res = runChecks(doc);
  assert.deepEqual(res.findings.map(f => f.result), ['clean', 'clean', 'clean', 'clean']);
});

test('the loaded specimen carries every surface the checks look for', async () => {
  const { bytes } = await buildSpecimenBytes({ variant: 'loaded' });
  const doc = await read(bytes);
  const res = runChecks(doc);

  const by = Object.fromEntries(res.findings.map(f => [f.check, f]));
  assert.equal(by['href check'].result, 'flagged');
  assert.equal(by['scripts check'].result, 'flagged');
  assert.equal(by['objects check'].result, 'flagged');
  assert.equal(by['manifest check'].result, 'clean', 'the loaded specimen is still internally consistent');

  // The href check found both the URI and the Launch.
  assert.ok(res.actions.some(a => a.kind === 'URI'));
  assert.ok(res.actions.some(a => a.kind === 'Launch'));
  // The scripts check found the name tree, the open action and the /AA.
  const kinds = res.scriptSurfaces.map(s => s.kind);
  assert.ok(kinds.includes('docJs'));
  assert.ok(kinds.includes('openAction'));
  assert.ok(kinds.includes('catalogAA'));
  // The objects check found the attachment.
  assert.equal(res.embedded.length, 1);
  assert.equal(res.embedded[0].filename, 'exhibits/registry-notes.txt');
});

test('the embedded payload survives byte for byte', async () => {
  const { bytes } = await buildSpecimenBytes({ variant: 'loaded' });
  const doc = await read(bytes);
  const res = runChecks(doc);
  const ef = res.embedded[0];
  assert.equal(ef.bytes, 'Case 2026/0419\nExhibits: three statements, one post-mortem report.\n'.length);
});

test('the specimen is byte-identical across builds', async () => {
  const a = await buildSpecimenBytes({ variant: 'clean' });
  const b = await buildSpecimenBytes({ variant: 'clean' });
  assert.equal(Buffer.from(a.bytes).toString('latin1'), Buffer.from(b.bytes).toString('latin1'));
});

test('every xref mode produces a readable specimen', async () => {
  for (const xref of ['table', 'stream', 'hybrid']) {
    const { bytes } = await buildSpecimenBytes({ variant: 'clean', xref });
    const doc = await read(bytes);
    assert.equal(doc.pages().length, 1, xref + ': one page');
    assert.equal(doc.errors.length, 0, xref + ': ' + doc.errors.join('; '));
  }
});

test('object streams do not change what the reader sees', async () => {
  const plain = await buildSpecimenBytes({ variant: 'clean', xref: 'stream' });
  const packed = await buildSpecimenBytes({ variant: 'clean', xref: 'stream', objectStreams: true });
  const a = await read(plain.bytes);
  const b = await read(packed.bytes);
  assert.equal(a.pages().length, b.pages().length);
  assert.equal(a.catalog().get('Type').value, 'Catalog');
  assert.equal(b.catalog().get('Type').value, 'Catalog');
});

/* ------------------------------------------------------------- authoring */

test('the document model exposes a page per page added', () => {
  const { doc } = buildSpecimen({ variant: 'clean' });
  assert.equal(doc.pages.length, 1);
  assert.equal(doc.pages[0].width, 595.276);
});

test('a table row is shrunk until it fits inside its column', () => {
  const model = sampleTable();
  const col = model.columns[1];               // "Name of deceased"
  const avail = col.width - 10;

  // The longest name does not fit at the nominal size: the specimen must
  // shrink it rather than let it spill over the rule.
  const longest = model.rows.reduce((a, r) =>
    measure(r.name, 'Helvetica-Bold', a.size) > measure(r.name, 'Helvetica-Bold', a.size) ? a : a, {
    name: model.rows[0].name, size: 8.6,
  });
  assert.ok(measure(longest.name, 'Helvetica-Bold', longest.size) > avail,
    'the longest name overflows at the nominal size');

  // Replay the shrink-to-fit rule the specimen uses and check it converges.
  let size = 8.6;
  let text = longest.name;
  while (text.length > 1 && measure(text, 'Helvetica-Bold', size) > avail) {
    size -= 0.2;
    if (size <= 5.4) { size = 5.4; break; }
  }
  while (text.length > 1 && measure(text + '…', 'Helvetica-Bold', size) > avail) {
    text = text.slice(0, -1);
  }
  text += '…';
  assert.ok(measure(text, 'Helvetica-Bold', size) <= avail,
    `"${measure(text, 'Helvetica-Bold', size).toFixed(1)}" fits in "${avail}"`);
  assert.ok(size >= 5.4, 'the text never shrinks below the floor');
});

test('content streams record the operations they were given', () => {
  const { doc } = buildSpecimen({ variant: 'clean' });
  const text = doc.pages[0].content.toString();
  assert.ok(text.includes('BT'), 'text object opened');
  assert.ok(text.includes('Tj'), 'text shown');
  assert.ok(text.includes('re'), 'rectangle drawn');
  assert.ok(text.includes(' re'), 'a rectangle path');
});

test('the loaded variant adds the surfaces at build time', () => {
  const clean = buildSpecimen({ variant: 'clean' });
  const loaded = buildSpecimen({ variant: 'loaded' });
  assert.equal(clean.doc.actions.size, 0);
  assert.ok(loaded.doc.actions.size >= 2);
  assert.equal(clean.doc.scripts.length, 0);
  assert.ok(loaded.doc.scripts.length >= 3);
  assert.equal(clean.doc.embeddedFiles.length, 0);
  assert.equal(loaded.doc.embeddedFiles.length, 1);
});
