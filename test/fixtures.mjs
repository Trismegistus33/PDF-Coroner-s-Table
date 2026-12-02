// test/fixtures.mjs — shared test helpers.
//
// The engine is dependency-free and host-agnostic: compression is injected.
// Node supplies zlib; the browser supplies CompressionStream.

import zlib from 'node:zlib';
import { setCompressors } from '../app/pdf-engine.js';

export function installNodeCompressors() {
  // PDF's /FlateDecode is zlib-framed deflate (RFC 1950), so we use
  // deflateSync/inflateSync and NOT the raw variants.
  setCompressors(
    bytes => new Uint8Array(zlib.deflateSync(Buffer.from(bytes))),
    bytes => new Uint8Array(zlib.inflateSync(Buffer.from(bytes))),
  );
}

export function bytesToLatin1(u8) {
  return Buffer.from(u8).toString('latin1');
}

export function latin1ToBytes(s) {
  return new Uint8Array(Buffer.from(s, 'latin1'));
}

/**
 * A PDF written by something other than this engine: a hand-built file with
 * a classic cross-reference table, a URI action, a JavaScript /OpenAction and
 * an embedded file. It is the test that the reader is not merely reading back
 * its own writer's quirks.
 */
export const EXTERNAL_PDF = (() => {
  const objs = [];
  objs.push(`<< /Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [(ext.txt) 6 0 R] >> >> /OpenAction << /S /JavaScript /JS (app.alert\\(1\\);) >> >>`);
  objs.push(`<< /Type /Pages /Kids [3 0 R] /Count 1 >>`);
  objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R /Annots [7 0 R] >>`);
  const stream = `BT /F1 12 Tf 72 700 Td (external file, not ours) Tj ET`;
  objs.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  objs.push(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`);
  objs.push(`<< /Type /Filespec /F (ext.txt) /UF (ext.txt) /EF << /F 8 0 R >> >>`);
  objs.push(`<< /Type /Annot /Subtype /Link /Rect [72 700 300 720] /A << /S /URI /URI (https://elsewhere.example/x) >> >>`);
  objs.push(`<< /Type /EmbeddedFile /Length 5 >>\nstream\nHELLO\nendstream`);

  let out = Buffer.from('%PDF-1.4\n', 'latin1');
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(out.length);
    out = Buffer.concat([out, Buffer.from(`${i + 1} 0 obj\n`, 'latin1'), Buffer.from(o, 'latin1'), Buffer.from('\nendobj\n', 'latin1')]);
  });
  const xref = out.length;
  let table = Buffer.from(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`, 'latin1');
  for (const off of offsets) {
    table = Buffer.concat([table, Buffer.from(`${String(off).padStart(10, '0')} 00000 n \n`, 'latin1')]);
  }
  out = Buffer.concat([
    out, table,
    Buffer.from(`trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`, 'latin1'),
  ]);
  return new Uint8Array(out);
})();
