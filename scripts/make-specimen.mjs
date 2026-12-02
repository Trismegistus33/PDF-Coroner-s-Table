#!/usr/bin/env node
// scripts/make-specimen.mjs — write the specimens to disk.
//
// The engine is meant to produce files other tools agree with, so the
// specimens are written out and checked with qpdf, pdftotext and Ghostscript.
// The output goes to .tmp/, which is where the tests expect to find it.

import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '.tmp');

const { setCompressors } = await import(path.join(ROOT, 'app/pdf-engine.js'));
setCompressors(
  bytes => new Uint8Array(zlib.deflateSync(Buffer.from(bytes))),
  bytes => new Uint8Array(zlib.inflateSync(Buffer.from(bytes))),
);

const { buildSpecimenBytes } = await import(path.join(ROOT, 'app/pdf-specimen.js'));

const MODES = [
  { variant: 'clean', xref: 'table', objectStreams: false, label: 'clean-table' },
  { variant: 'clean', xref: 'stream', objectStreams: false, label: 'clean-stream' },
  { variant: 'clean', xref: 'hybrid', objectStreams: true, label: 'clean-hybrid-objstm' },
  { variant: 'loaded', xref: 'table', objectStreams: false, label: 'loaded-table' },
  { variant: 'loaded', xref: 'stream', objectStreams: true, label: 'loaded-stream-objstm' },
];

await mkdir(OUT, { recursive: true });

let failures = 0;
for (const m of MODES) {
  const { bytes } = await buildSpecimenBytes({
    variant: m.variant, xref: m.xref, objectStreams: m.objectStreams,
  });
  const file = path.join(OUT, `specimen-${m.label}.pdf`);
  await writeFile(file, Buffer.from(bytes));

  const problems = [];
  try {
    const out = execFileSync('qpdf', ['--check', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    if (/WARNING|ERROR/.test(out)) problems.push('qpdf: ' + out.trim().split('\n')[0]);
  } catch (e) {
    problems.push('qpdf: ' + String(e.stdout || e.message).trim().split('\n')[0]);
  }

  let text = '';
  try {
    text = execFileSync('pdftotext', [file, '-'], { encoding: 'utf8' });
  } catch (e) {
    problems.push('pdftotext failed');
  }
  if (!/CORONER/.test(text)) problems.push('pdftotext: no text recovered');

  try {
    execFileSync('gs', ['-q', '-dNOPAUSE', '-dBATCH', '-sDEVICE=nullpage', file], { stdio: 'ignore' });
  } catch {
    problems.push('gs: failed');
  }

  const status = problems.length ? 'FAIL  ' : 'ok    ';
  if (problems.length) failures++;
  console.log(`${status}${m.label.padEnd(22)} ${String(bytes.length).padStart(6)} B  ${problems.join('; ')}`);
}

console.log(failures ? `${failures} specimen(s) failed` : 'every specimen passed qpdf, pdftotext and ghostscript');
process.exit(failures ? 1 : 0);
