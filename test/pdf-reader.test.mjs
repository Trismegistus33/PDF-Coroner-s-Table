// test/pdf-reader.test.mjs — reading a PDF back and checking it.
//
// The engine writes; the reader reads; the checks judge. These tests close
// the loop: whatever the writer produces, the reader must understand, and the
// checks must say what they mean.

import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { installNodeCompressors, EXTERNAL_PDF } from './fixtures.mjs';

installNodeCompressors();

const { PdfDocument } = await import('../app/pdf-doc.js');
const { readPdf } = await import('../app/pdf-reader.js');
const { runChecks, checkActions, checkScripts, checkManifest, checkObjects } = await import('../app/pdf-checks.js');
const { Name, PdfDict, PdfArray, PdfString } = await import('../app/pdf-engine.js');

const inflateSync = bytes => new Uint8Array(zlib.inflateSync(Buffer.from(bytes)));

async function buildSample(opts = {}) {
  const doc = new PdfDocument({
    title: 'Sample', xref: opts.xref || 'table',
    objectStreams: !!opts.objectStreams,
  });
  const page = doc.addPage({ size: 'A4' });
  const font = doc.font('Helvetica');
  page.useFont(font);
  page.content.drawText('Sample document', { x: 72, y: 700, size: 12, font: font.key });
  if (opts.uri !== false) {
    const a = doc.action('uri', { uri: 'https://example.org/case' });
    page.addLink([72, 720, 300, 740], a);
  }
  if (opts.js) {
    doc.script('docJs', { name: 'boot', code: 'app.alert("hello");' });
  }
  if (opts.attachment) {
    doc.embeddedFile({
      filename: 'notes.txt',
      data: new TextEncoder().encode('attached payload'),
      description: 'Case notes',
    });
  }
  const { bytes } = await doc.build();
  return bytes;
}

async function read(bytes) {
  return readPdf(bytes, { inflate: inflateSync });
}

/* ------------------------------------------------------------- reading */

test('the reader recovers the document structure', async () => {
  const bytes = await buildSample();
  const doc = await read(bytes);
  assert.equal(doc.version, '1.7');
  assert.equal(doc.revisions.length, 1, 'one revision');
  assert.ok(doc.catalog(), 'catalog found');
  assert.equal(doc.catalog().get('Type').value, 'Catalog');
  assert.equal(doc.pages().length, 1, 'one page');
  assert.equal(doc.errors.length, 0, 'no errors: ' + doc.errors.join('; '));
});

test('the reader finds the info dictionary', async () => {
  const bytes = await buildSample();
  const doc = await read(bytes);
  const info = doc.info();
  assert.ok(info, 'info found');
  assert.equal(info.get('Title').text, 'Sample');
});

test('the reader handles a cross-reference stream', async () => {
  const bytes = await buildSample({ xref: 'stream' });
  const doc = await read(bytes);
  assert.equal(doc.revisions.length, 1);
  assert.equal(doc.revisions[0].kind, 'stream', 'xref stream revision');
  assert.equal(doc.catalog().get('Type').value, 'Catalog');
  assert.equal(doc.pages().length, 1);
  assert.equal(doc.errors.length, 0, doc.errors.join('; '));
});

test('the reader handles object streams', async () => {
  const bytes = await buildSample({ xref: 'stream', objectStreams: true });
  const doc = await read(bytes);
  assert.equal(doc.catalog().get('Type').value, 'Catalog');
  assert.equal(doc.pages().length, 1);
  assert.equal(doc.errors.length, 0, doc.errors.join('; '));
});

test('the reader handles the hybrid form', async () => {
  const bytes = await buildSample({ xref: 'hybrid', objectStreams: true });
  const doc = await read(bytes);
  assert.equal(doc.catalog().get('Type').value, 'Catalog');
  assert.equal(doc.pages().length, 1);
  assert.equal(doc.errors.length, 0, doc.errors.join('; '));
});

test('the reader decodes a Flate-compressed content stream', async () => {
  const bytes = await buildSample();
  const doc = await read(bytes);
  const page = doc.pages()[0];
  const contents = doc.get(page.get('Contents').num);
  const text = new TextDecoder('latin1').decode(doc.decodeStream(contents));
  assert.ok(text.includes('Sample document'), 'text recovered: ' + text);
  assert.ok(text.includes('Tf'), 'font operator present');
});

test('the reader tolerates a truncated file without throwing', async () => {
  const bytes = await buildSample();
  const truncated = bytes.slice(0, Math.floor(bytes.length * 0.6));
  const doc = await read(truncated);
  assert.ok(doc, 'document object returned');
  assert.ok(doc.errors.length > 0, 'errors reported rather than thrown');
});

/* -------------------------------------------------------------- checks */

test('the href check finds external actions', async () => {
  const bytes = await buildSample();
  const doc = await read(bytes);
  const { findings, actions } = checkActions(doc);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].check, 'href check');
  assert.equal(findings[0].result, 'flagged');
  assert.ok(actions.some(a => a.kind === 'URI'));
  assert.ok(findings[0].evidence.some(e => e.includes('https://example.org/case')));
});

test('the href check is clean when there is nothing outside', async () => {
  const bytes = await buildSample({ uri: false });
  const doc = await read(bytes);
  const { findings } = checkActions(doc);
  assert.equal(findings[0].result, 'clean');
});

test('the scripts check finds the document JavaScript name tree', async () => {
  const bytes = await buildSample({ js: true });
  const doc = await read(bytes);
  const { findings, surfaces } = checkScripts(doc);
  assert.equal(findings[0].result, 'flagged');
  assert.ok(surfaces.some(s => s.kind === 'docJs'));
  const js = surfaces.find(s => s.kind === 'docJs');
  assert.equal(js.label, 'boot');
  assert.ok(js.code.includes('app.alert'));
});

test('the scripts check is clean when there is no script', async () => {
  const bytes = await buildSample();
  const doc = await read(bytes);
  const { findings } = checkScripts(doc);
  assert.equal(findings[0].result, 'clean');
});

test('the objects check finds embedded files', async () => {
  const bytes = await buildSample({ attachment: true });
  const doc = await read(bytes);
  const { findings, embedded } = checkObjects(doc);
  assert.equal(findings[0].result, 'flagged');
  assert.equal(embedded.length, 1);
  assert.equal(embedded[0].filename, 'notes.txt');
  assert.equal(embedded[0].bytes, 'attached payload'.length,
    'the payload is stored verbatim, not compressed');
});

test('the manifest check reconciles the trailer against the object graph', async () => {
  const bytes = await buildSample();
  const doc = await read(bytes);
  const { findings, orphans, dangling } = checkManifest(doc);
  assert.equal(findings[0].check, 'manifest check');
  assert.equal(findings[0].result, 'clean', findings[0].observed);
  assert.deepEqual(orphans, [], 'no orphans');
  assert.deepEqual(dangling, [], 'no dangling references');
});

test('the manifest check notices an unreferenced object', async () => {
  const bytes = await buildSample();
  // Append a stray object and give it an xref entry, the way a sloppy
  // producer would: reachable from nothing.
  const doc = new PdfDocument({ title: 'Orphan' });
  const page = doc.addPage();
  const font = doc.font('Helvetica');
  page.useFont(font);
  page.content.drawText('x', { x: 10, y: 10, size: 10, font: font.key });
  const built = await doc.build();
  const stray = new PdfDict([['Type', new Name('OrphanMarker')], ['Note', new PdfString('nobody points here')]]);
  const { Writer } = await import('../app/pdf-engine.js');
  const store = built.store;
  const strayNum = store.alloc();
  store.set(strayNum, stray);
  const writer = new Writer(store, {
    xref: 'table', compress: true, version: '1.7',
    root: built.catalogRef, info: built.infoRef,
  });
  const out = await writer.build();
  const reread = await read(out.bytes);
  const { findings, orphans } = checkManifest(reread);
  assert.ok(orphans.includes(strayNum), 'stray object reported as an orphan');
  assert.equal(findings[0].result, 'flagged');
});

test('runChecks returns exactly the four named checks', async () => {
  const bytes = await buildSample({ js: true, attachment: true });
  const doc = await read(bytes);
  const res = runChecks(doc);
  assert.equal(res.findings.length, 4);
  assert.deepEqual(res.findings.map(f => f.check),
    ['href check', 'scripts check', 'manifest check', 'objects check']);
  assert.equal(res.pages, 1);
  assert.ok(res.objects > 0);
});

test('a document with no external surface reports clean everywhere', async () => {
  const bytes = await buildSample({ uri: false });
  const doc = await read(bytes);
  const res = runChecks(doc);
  const results = res.findings.map(f => f.result);
  assert.deepEqual(results, ['clean', 'clean', 'clean', 'clean']);
});

/* -------------------------------------------------- a third-party file */

/**
 * The reader must not merely understand this engine's own writer. A file
 * assembled by hand — a classic cross-reference table, a URI action, a
 * JavaScript /OpenAction and an embedded file — must dissect the same way.
 */
test('a PDF this engine did not write is dissected correctly', async () => {
  const doc = await read(EXTERNAL_PDF);
  assert.equal(doc.version, '1.4');
  assert.equal(doc.pages().length, 1);
  assert.equal(doc.errors.length, 0, doc.errors.join('; '));
  assert.equal(doc.revisions.length, 1);
  assert.equal(doc.revisions[0].kind, 'table');

  const res = runChecks(doc);
  const by = Object.fromEntries(res.findings.map(f => [f.check, f]));
  assert.equal(by['href check'].result, 'flagged');
  assert.ok(res.actions.some(a => a.kind === 'URI'));
  assert.equal(by['scripts check'].result, 'flagged');
  assert.ok(res.scriptSurfaces.some(s => s.kind === 'openAction'));
  assert.equal(by['objects check'].result, 'flagged');
  assert.equal(res.embedded[0].filename, 'ext.txt');
  assert.equal(res.embedded[0].bytes, 5);
  assert.equal(by['manifest check'].result, 'clean');
});

test('the content stream of a third-party file is recovered', async () => {
  const doc = await read(EXTERNAL_PDF);
  const page = doc.pages()[0];
  const contents = doc.get(page.get('Contents').num);
  const text = new TextDecoder('latin1').decode(doc.decodeStream(contents));
  assert.ok(text.includes('external file, not ours'), text);
});
