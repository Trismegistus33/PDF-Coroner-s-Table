// pdf-engine.js — the PDF authoring engine.
//
// Direction of travel: ODT -> PDF.
//
// ODT Coroner's Table dissects an OpenDocument package: it reads a ZIP, parses XML,
// and reports on the structure it finds. This engine inverts that. It BUILDS a PDF
// from nothing, layer by layer, with editorial control over every object in the
// anatomy, and it can also read a PDF back so the same inspection UI works on
// files this app made and files it did not.
//
// The layering is deliberate and mirrors the ODT taxonomy:
//
//   ZIP LAYER   ->  REVISIONS -> XREF (tables, streams, hybrid /XRefStm, /Prev chain)
//   XML LAYER   ->  OBJECT GRAPH (indirect objects, generations, object streams)
//   (no zip)    ->  CATALOG / PAGE TREE / PAGES
//   (no zip)    ->  CONTENT STREAMS / FONTS / IMAGES
//   href check  ->  ACTIONS  (GoToR, Launch, SubmitForm, ImportData, external URIs)
//   scripts chk ->  SCRIPT SURFACES (doc JS name tree, /OpenAction, /AA, field /AA)
//   manifest ch ->  trailer/catalog reconciliation (orphans, unreferenced, /Root closure)
//   objects chk ->  EMBEDDED FILES / attachments
//
// Everything is byte-exact and deterministic. The same document model always
// serialises to the same bytes, which is what makes the byte-level tests in
// test/pdf-engine.test.mjs meaningful.
//
// No dependencies. Runs in the browser and in Node (tests inject zlib).

export const VERSION = '1.0.0';

/* ------------------------------------------------------------------ names */

/** A PDF name object. Kept distinct from strings: /Type vs (Type). */
export class Name {
  constructor(value) { this.value = value; }
  toString() { return '/' + this.value; }
}

export class Ref {
  constructor(num, gen = 0) { this.num = num; this.gen = gen; }
  get key() { return this.num + ' ' + this.gen; }
  toString() { return `${this.num} ${this.gen} R`; }
}

export class PdfDict {
  constructor(entries = []) {
    this.map = new Map();
    for (const [k, v] of entries) this.map.set(k, v);
  }
  set(k, v) { this.map.set(k, v); return this; }
  get(k) { return this.map.get(k); }
  has(k) { return this.map.has(k); }
  delete(k) { this.map.delete(k); return this; }
  get size() { return this.map.size; }
  *entries() { yield* this.map.entries(); }
  keys() { return this.map.keys(); }
  values() { return this.map.values(); }
}

export class PdfArray {
  constructor(items = []) { this.items = items; }
  push(v) { this.items.push(v); return this; }
  get length() { return this.items.length; }
}

export class PdfString {
  /** bytes: Uint8Array. hex: write as <hex> rather than (literal). */
  constructor(bytes, hex = false) { this.bytes = bytes; this.hex = hex; }
  get text() { return new TextDecoder('latin1').decode(this.bytes); }
}

export class PdfNumber {
  constructor(value) { this.value = value; }
}

export class PdfBool {
  constructor(value) { this.value = !!value; }
}

export class PdfNull {}

export class PdfStream {
  constructor(dict, bytes) {
    this.dict = dict instanceof PdfDict ? dict : new PdfDict();
    this.bytes = bytes;
    // Streams that carry a payload the reader must get back byte for byte
    // (embedded files) opt out of compression. Compressing them would change
    // the bytes the recipient extracts.
    this.noCompress = false;
  }
}

/* --------------------------------------------------------------- helpers */

export const name = v => new Name(v);
export const dict = entries => new PdfDict(entries);
export const array = items => new PdfArray(items);
export const ref = (num, gen = 0) => new Ref(num, gen);
export const num = v => new PdfNumber(v);
export const bool = v => new PdfBool(v);
export const nullObj = () => new PdfNull();
export const str = (s, hex = false) => new PdfString(
  s instanceof Uint8Array ? s : new TextEncoder().encode(s), hex);

/**
 * A text string. PDF allows either a literal (foo) or a hex <foo> form.
 * Printable ASCII becomes a literal so the file stays readable — a reviewer
 * opening the bytes should be able to read the script source — and anything
 * else falls back to hex, which is always safe.
 */
export const pdfString = (s) => {
  const bytes = s instanceof Uint8Array ? s : new TextEncoder().encode(s);
  let printable = bytes.length > 0;
  for (const b of bytes) {
    if (b < 0x20 || b > 0x7e) { printable = false; break; }
  }
  return new PdfString(bytes, !printable);
};

const enc = new TextEncoder();

/* ------------------------------------------------------------ serialising */

/** Escape a string for a PDF literal string object. */
function escapeLiteral(bytes) {
  const out = [];
  for (const b of bytes) {
    if (b === 0x28) out.push(0x5c, 0x28);           // \(
    else if (b === 0x29) out.push(0x5c, 0x29);      // \)
    else if (b === 0x5c) out.push(0x5c, 0x5c);      // \\
    else if (b === 0x0d) out.push(0x5c, 0x72);      // \r
    else if (b === 0x0a) out.push(0x5c, 0x6e);      // \n
    else if (b === 0x09) out.push(0x5c, 0x74);      // \t
    else if (b === 0x08) out.push(0x5c, 0x62);      // \b
    else if (b === 0x0c) out.push(0x5c, 0x66);      // \f
    else if (b < 0x20 || b > 0x7e) out.push(0x5c, 0x30 + ((b >> 6) & 7), 0x30 + ((b >> 3) & 7), 0x30 + (b & 7));
    else out.push(b);
  }
  return Uint8Array.from(out);
}

const HEX = '0123456789ABCDEF';

/** Serialise a name object, escaping non-regular characters as #xx. */
function serializeName(value) {
  const bytes = enc.encode(value);
  const out = [0x2f];
  for (const b of bytes) {
    if (b < 0x21 || b > 0x7e || b === 0x23 /* # */ || b === 0x25 /* % */ ||
        b === 0x28 || b === 0x29 || b === 0x2f || b === 0x3c || b === 0x3e ||
        b === 0x5b || b === 0x5d || b === 0x7b || b === 0x7d || b === 0x7e) {
      out.push(0x23, HEX[(b >> 4) & 15], HEX[b & 15]);
    } else out.push(b);
  }
  return Uint8Array.from(out);
}

function fmtNumber(v) {
  if (Number.isInteger(v)) return String(v);
  // Trim float noise: PDF tolerates up to 5 decimals; keep it short and stable.
  let s = v.toFixed(5).replace(/0+$/, '').replace(/\.$/, '');
  if (s === '-0') s = '0';
  return s;
}

/** Serialise any PDF object to bytes (no surrounding whitespace). */
export function serialize(obj) {
  if (obj === null || obj === undefined) return enc.encode('null');
  if (obj instanceof Name) return serializeName(obj.value);
  if (obj instanceof Ref) return enc.encode(`${obj.num} ${obj.gen} R`);
  if (obj instanceof PdfNumber) return enc.encode(fmtNumber(obj.value));
  if (obj instanceof PdfBool) return enc.encode(obj.value ? 'true' : 'false');
  if (obj instanceof PdfNull) return enc.encode('null');
  if (obj instanceof PdfString) {
    if (obj.hex) {
      let s = '<';
      for (const b of obj.bytes) s += HEX[(b >> 4) & 15] + HEX[b & 15];
      return enc.encode(s + '>');
    }
    const esc = escapeLiteral(obj.bytes);
    const out = new Uint8Array(esc.length + 2);
    out[0] = 0x28; out[out.length - 1] = 0x29;
    out.set(esc, 1);
    return out;
  }
  if (obj instanceof PdfArray) {
    const parts = [enc.encode('[')];
    obj.items.forEach((it, i) => {
      if (i) parts.push(enc.encode(' '));
      parts.push(serialize(it));
    });
    parts.push(enc.encode(']'));
    return concat(parts);
  }
  if (obj instanceof PdfDict || obj instanceof PdfStream) {
    const d = obj instanceof PdfStream ? obj.dict : obj;
    const parts = [enc.encode('<<')];
    for (const [k, v] of d.map) {
      parts.push(enc.encode(' /' + k + ' '));
      parts.push(serialize(v));
    }
    parts.push(enc.encode(' >>'));
    if (obj instanceof PdfStream) {
      parts.push(enc.encode(' stream\n'));
      parts.push(obj.bytes);
      parts.push(enc.encode('\nendstream'));
    }
    return concat(parts);
  }
  if (typeof obj === 'number') return serialize(new PdfNumber(obj));
  if (typeof obj === 'boolean') return serialize(new PdfBool(obj));
  if (typeof obj === 'string') return serialize(new PdfString(enc.encode(obj)));
  throw new Error('cannot serialize ' + Object.prototype.toString.call(obj));
}

export function concat(chunks) {
  let total = 0;
  for (const c of chunks) total += c.length;
  const out = new Uint8Array(total);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

/* ------------------------------------------------------- object container */

/**
 * Holds the indirect objects of a document. Object numbers are allocated
 * explicitly so the author controls the layout of the file — that is the
 * "editorial control over each file in its anatomy" the brief asks for.
 */
export class ObjectStore {
  constructor() {
    this.objects = new Map();   // num -> { gen, value }
    this.next = 1;
  }
  alloc() { return this.next++; }
  add(value, num = null) {
    const n = num === null ? this.alloc() : num;
    this.objects.set(n, { gen: 0, value });
    if (n >= this.next) this.next = n + 1;
    return n;
  }
  set(num, value, gen = 0) {
    this.objects.set(num, { gen, value });
    if (num >= this.next) this.next = num + 1;
    return num;
  }
  get(num) { const e = this.objects.get(num); return e ? e.value : undefined; }
  has(num) { return this.objects.has(num); }
  get size() { return this.objects.size; }
  *entries() { yield* this.objects.entries(); }
}

/* ---------------------------------------------------------------- writer */

/**
 * Serialises an ObjectStore into PDF bytes.
 *
 * Options:
 *   xref:          'table' (classic) | 'stream' (PDF 1.5+) | 'hybrid' (both)
 *   objectStreams: pack non-stream objects into /ObjStm containers
 *   compress:      apply /FlateDecode to streams
 *   version:       '1.4' | '1.5' | '1.7' ...
 *   id:            [hex1, hex2] file identifier
 */
export class Writer {
  constructor(store, opts = {}) {
    this.store = store;
    this.xref = opts.xref || 'table';
    this.objectStreams = !!opts.objectStreams;
    this.compress = opts.compress !== false;
    this.version = opts.version || '1.7';
    this.id = opts.id || null;
    this.info = opts.info || null;
    this.root = opts.root || null;
    this.encrypt = opts.encrypt || null;
    this.binaryComment = opts.binaryComment !== false;
    this.trailerExtra = opts.trailerExtra || null;
    if (this.xref !== 'table' && !this.objectStreams) {
      // A cross-reference stream is legal without object streams.
    }
  }

  /** Build the trailer dictionary (Size/XRefStm are added by the caller). */
  buildTrailer() {
    const t = new PdfDict();
    if (this.root !== null) t.set('Root', ref(this.root));
    if (this.info !== null) t.set('Info', ref(this.info));
    if (this.id) {
      t.set('ID', new PdfArray([
        new PdfString(enc.encode(this.id[0]), true),
        new PdfString(enc.encode(this.id[1]), true),
      ]));
    }
    if (this.encrypt !== null) t.set('Encrypt', ref(this.encrypt));
    if (this.trailerExtra) for (const [k, v] of this.trailerExtra.map) t.set(k, v);
    return t;
  }

  /**
   * Serialise. Returns { bytes, offsets, xrefOffset, trailer, objStmIndex }.
   * offsets: Map objnum -> byte offset in the file.
   */
  async build() {
    const chunks = [];
    let offset = 0;
    const push = bytes => { chunks.push(bytes); offset += bytes.length; };

    // Header. The binary comment tells transfer agents the file is binary.
    push(enc.encode(`%PDF-${this.version}\n`));
    if (this.binaryComment) push(Uint8Array.from([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

    const offsets = new Map();
    const nums = [...this.store.objects.keys()].sort((a, b) => a - b);

    // Which objects go into object streams? Streams never do. The catalog,
    // page tree root and trailer targets stay loose so hybrid files and
    // simple readers always find them.
    const loose = new Set();
    if (this.root !== null) loose.add(this.root);
    if (this.info !== null) loose.add(this.info);
    if (this.encrypt !== null) loose.add(this.encrypt);

    const packable = [];
    for (const n of nums) {
      const e = this.store.objects.get(n);
      const v = e.value;
      if (v instanceof PdfStream) continue;          // streams are always top-level
      if (!(v instanceof PdfDict)) continue;         // only dicts are legal in an ObjStm
      if (loose.has(n)) continue;
      packable.push(n);
    }

    // objStmIndex: objnum -> { container, index }
    const objStmIndex = new Map();
    const objStmContainers = [];
    if (this.objectStreams && this.xref !== 'table' && packable.length) {
      const CHUNK = 200;   // bound the size of any one container
      for (let i = 0; i < packable.length; i += CHUNK) {
        const group = packable.slice(i, i + CHUNK);
        const headerParts = [];
        const bodyParts = [];
        let bodyLen = 0;
        group.forEach((n, idx) => {
          const e = this.store.objects.get(n);
          const b = serialize(e.value);
          headerParts.push(enc.encode(`${n} ${bodyLen} `));
          bodyParts.push(b);
          bodyLen += b.length;
        });
        const headerBytes = concat(headerParts);
        const payload = concat([headerBytes, ...bodyParts]);
        const compressed = this.compress ? await deflate(payload) : payload;
        const stm = new PdfStream(
          new PdfDict([
            ['Type', name('ObjStm')],
            ['N', num(group.length)],
            ['First', num(headerBytes.length)],
            ...(this.compress ? [['Filter', name('FlateDecode')]] : []),
            ['Length', num(compressed.length)],
          ]),
          compressed
        );
        const stmNum = this.store.alloc();
        this.store.objects.set(stmNum, { gen: 0, value: stm });
        objStmContainers.push(stmNum);
        group.forEach((n, idx) => objStmIndex.set(n, { container: stmNum, index: idx }));
      }
    }

    // Write the loose objects in number order, skipping anything packed.
    for (const n of nums) {
      if (objStmIndex.has(n)) continue;
      const e = this.store.objects.get(n);
      offsets.set(n, offset);
      push(enc.encode(`${n} ${e.gen} obj\n`));
      push(await this.serializeForOutput(e.value));
      push(enc.encode('\nendobj\n'));
    }

    // Write the object streams.
    for (const n of objStmContainers) {
      const e = this.store.objects.get(n);
      offsets.set(n, offset);
      push(enc.encode(`${n} ${e.gen} obj\n`));
      push(await this.serializeForOutput(e.value));
      push(enc.encode('\nendobj\n'));
    }

    const maxNum = Math.max(this.store.next - 1, ...nums, ...objStmContainers);
    let size = maxNum + 1;

    let xrefOffset;
    let trailer;

    // A cross-reference stream is itself an object, so its number must exist
    // before /Size is computed. Reserve it now; it is written below.
    const xrefNum = this.xref === 'table' ? null : this.store.alloc();
    if (xrefNum !== null) size = this.store.next;

    if (this.xref === 'table') {
      xrefOffset = offset;
      push(this.buildXrefTable(offsets, objStmIndex, size));
      trailer = this.buildTrailer();
      trailer.set('Size', num(size));
    } else {
      // The cross-reference stream is written at the current offset, and its
      // own entry points there.
      const xrefOffsetHere = offset;
      offsets.set(xrefNum, xrefOffsetHere);

      const rows = this.buildXrefRows(offsets, objStmIndex, size);
      const raw = encodeXrefRows(rows);
      const payload = this.compress ? await deflate(raw) : raw;
      const stm = new PdfStream(this.buildXrefDict(size, payload.length), payload);
      push(enc.encode(`${xrefNum} 0 obj\n`));
      push(serialize(stm));
      push(enc.encode('\nendobj\n'));

      if (this.xref === 'stream') {
        xrefOffset = xrefOffsetHere;
        trailer = this.buildTrailer();
        trailer.set('Size', num(size));
      } else {
        // Hybrid: a classic cross-reference table plus an /XRefStm stream.
        // Per PDF 32000-1 7.5.8.4 the table omits the objects that live inside
        // object streams; the stream carries those. The table still needs an
        // entry for the stream object itself.
        xrefOffset = offset;
        push(this.buildXrefTable(offsets, objStmIndex, size));
        trailer = this.buildTrailer();
        trailer.set('Size', num(size));
        trailer.set('XRefStm', num(xrefOffsetHere));
      }
    }

    push(enc.encode('trailer\n'));
    push(serialize(trailer));
    push(enc.encode(`\nstartxref\n${xrefOffset}\n%%EOF\n`));

    return { bytes: concat(chunks), offsets, xrefOffset, trailer, objStmIndex };
  }

  /**
   * Serialise a value for output, applying /FlateDecode to any stream that
   * does not already declare a filter. Streams with an explicit /Filter (a
   * JPEG passthrough, say) are left exactly as the author supplied them.
   */
  async serializeForOutput(value) {
    if (!(value instanceof PdfStream)) return serialize(value);
    if (value.dict.has('Filter') || !this.compress || value.noCompress) return serialize(value);
    const packed = await deflate(value.bytes);
    const d = new PdfDict();
    for (const [k, v] of value.dict.map) d.set(k, v);
    d.set('Filter', name('FlateDecode'));
    d.set('Length', num(packed.length));
    return serialize(new PdfStream(d, packed));
  }

  /** Dictionary for the cross-reference stream object. */
  buildXrefDict(size, length) {
    const d = new PdfDict([
      ['Type', name('XRef')],
      ['Size', num(size)],
      ['W', array([num(1), num(4), num(2)])],
      ['Root', ref(this.root)],
      ...(this.info !== null ? [['Info', ref(this.info)]] : []),
      ...(this.id ? [['ID', array([
        new PdfString(enc.encode(this.id[0]), true),
        new PdfString(enc.encode(this.id[1]), true),
      ])]] : []),
      ['Length', num(length)],
    ]);
    if (this.compress) d.set('Filter', name('FlateDecode'));
    return d;
  }

  /** Cross-reference rows with W = [1 4 2]: type, offset-or-container, gen-or-index. */
  buildXrefRows(offsets, objStmIndex, size) {
    const rows = [[0, 0, 65535]];
    for (let n = 1; n < size; n++) {
      const packed = objStmIndex.get(n);
      if (packed) {
        rows.push([2, packed.container, packed.index]);
        continue;
      }
      const off = offsets.get(n);
      if (off === undefined) { rows.push([0, 0, 65535]); continue; }
      const e = this.store.objects.get(n);
      rows.push([1, off, e ? e.gen : 0]);
    }
    return rows;
  }

  /**
   * Classic cross-reference table.
   *
   * Objects that live inside an object stream have no file offset, so they
   * cannot appear in the classic table at all — PDF 32000-1 7.5.8.4 says the
   * table omits them and the cross-reference stream carries them. Omitting
   * them splits the table into subsections, which is why this emits a
   * subsection header per run rather than one header for the whole range.
   */
  buildXrefTable(offsets, objStmIndex, size) {
    const parts = [enc.encode('xref\n')];
    let run = null;

    const flush = () => {
      if (!run) return;
      parts.push(enc.encode(`${run.start} ${run.count}\n`));
      for (const t of run.texts) parts.push(enc.encode(t));
      run = null;
    };

    for (let n = 0; n < size; n++) {
      if (n !== 0 && objStmIndex.has(n)) { flush(); continue; }   // omitted
      const off = offsets.get(n);
      let text;
      if (n === 0) {
        text = '0000000000 65535 f \n';                          // free-list head
      } else if (off === undefined) {
        text = '0000000000 65535 f \n';                          // never allocated
      } else {
        const e = this.store.objects.get(n);
        text = String(off).padStart(10, '0') + ' ' +
          String(e ? e.gen : 0).padStart(5, '0') + ' n \n';
      }
      if (!run) run = { start: n, count: 0, texts: [] };
      run.texts.push(text);
      run.count++;
    }
    flush();
    return concat(parts);
  }
}

/** Encode cross-reference rows with W = [1 4 2]. */
function encodeXrefRows(rows) {
  const out = new Uint8Array(rows.length * 7);
  let o = 0;
  for (const [t, a, b] of rows) {
    out[o++] = t & 0xff;
    out[o++] = (a >>> 24) & 0xff;
    out[o++] = (a >>> 16) & 0xff;
    out[o++] = (a >>> 8) & 0xff;
    out[o++] = a & 0xff;
    out[o++] = (b >>> 8) & 0xff;
    out[o++] = b & 0xff;
  }
  return out;
}

/* ---------------------------------------------------------- compression */

// Deflate is injected by the host: the browser has CompressionStream, Node has
// zlib. The indirection keeps this module dependency-free in both.
//
// IMPORTANT: PDF's /FlateDecode is zlib-framed deflate (RFC 1950), NOT raw
// deflate (RFC 1951). The ZIP readers use raw; PDF does not. So the injected
// compressor must add the two-byte zlib header and the Adler-32 trailer.
//   browser: CompressionStream('deflate')
//   node:    zlib.deflateSync
let _deflate = null;
let _inflate = null;

export function setCompressors(deflateFn, inflateFn) {
  _deflate = deflateFn; _inflate = inflateFn;
}

export async function deflate(bytes) {
  if (!_deflate) throw new Error('pdf-engine: no deflate compressor installed (call setCompressors)');
  return _deflate(bytes);
}

export async function inflate(bytes) {
  if (!_inflate) throw new Error('pdf-engine: no inflate decompressor installed (call setCompressors)');
  return _inflate(bytes);
}

export const hasCompressor = () => !!_deflate;

/* -------------------------------------------------------------- SHA-256 */

// A tiny SHA-256 so file identifiers are derived from content, not from the
// clock. Determinism beats entropy here: the same document must hash the same.
export async function sha256(bytes) {
  const K = new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  const H = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,
    0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const ml = bytes.length;
  const withPad = new Uint8Array((((ml + 9) >> 6) + 1) << 6);
  withPad.set(bytes);
  withPad[ml] = 0x80;
  const dv = new DataView(withPad.buffer);
  dv.setUint32(withPad.length - 8, Math.floor(ml / 0x100000000));
  dv.setUint32(withPad.length - 4, ml >>> 0);
  const w = new Uint32Array(64);
  for (let i = 0; i < withPad.length; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(w[t-15],7) ^ rotr(w[t-15],18) ^ (w[t-15] >>> 3);
      const s1 = rotr(w[t-2],17) ^ rotr(w[t-2],19) ^ (w[t-2] >>> 10);
      w[t] = (w[t-16] + s0 + w[t-7] + s1) >>> 0;
    }
    let a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
    }
    H[0]=(H[0]+a)>>>0; H[1]=(H[1]+b)>>>0; H[2]=(H[2]+c)>>>0; H[3]=(H[3]+d)>>>0;
    H[4]=(H[4]+e)>>>0; H[5]=(H[5]+f)>>>0; H[6]=(H[6]+g)>>>0; H[7]=(H[7]+h)>>>0;
  }
  let out = '';
  for (let i = 0; i < 8; i++) out += H[i].toString(16).padStart(8, '0');
  return out;
}

function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }
