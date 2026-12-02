// pdf-reader.js — the PDF dissector.
//
// ODT Coroner's Table reads an OpenDocument package and reports on it. This
// reads a PDF and reports on it, in the same shape: a summary, a file list,
// a set of findings and the evidence behind them.
//
// What it understands:
//
//   REVISIONS -> XREF    classic tables, cross-reference streams, the hybrid
//                        /XRefStm form, and the /Prev chain of incremental
//                        updates. Every revision in the chain is reported.
//   OBJECT GRAPH         indirect objects, generations, object streams.
//   FILTERS              FlateDecode, ASCIIHexDecode, ASCII85Decode,
//                        RunLengthDecode, LZWDecode (as a capability note).
//
// Objects are resolved lazily: the reader parses an object only when it is
// asked for, so a file with ten thousand objects does not cost ten thousand
// parses to summarise.

import {
  Name, Ref, PdfDict, PdfArray, PdfString, PdfNumber, PdfBool, PdfNull, PdfStream,
  name, dict, array, ref, num, bool, nullObj, str,
} from './pdf-engine.js';

const dec = new TextDecoder('latin1');

/* ------------------------------------------------------------- tokenizer */

const WHITESPACE = new Set([0x00, 0x09, 0x0a, 0x0c, 0x0d, 0x20]);
const DELIM = new Set([0x28, 0x29, 0x3c, 0x3e, 0x5b, 0x5d, 0x7b, 0x7d, 0x2f, 0x25]);

function isWhite(c) { return WHITESPACE.has(c); }
function isDelim(c) { return DELIM.has(c); }
function isRegular(c) { return !isWhite(c) && !isDelim(c); }

/**
 * A lexer over PDF syntax. It is deliberately tolerant: a malformed file
 * should still yield whatever can be read, because that is the point of a
 * forensic tool.
 */
class Lexer {
  constructor(bytes, pos = 0) {
    this.b = bytes;
    this.p = pos;
  }
  get eof() { return this.p >= this.b.length; }
  skipWhite() {
    while (this.p < this.b.length) {
      const c = this.b[this.p];
      if (isWhite(c)) { this.p++; continue; }
      if (c === 0x25) {                       // % comment to end of line
        while (this.p < this.b.length && this.b[this.p] !== 0x0a && this.b[this.p] !== 0x0d) this.p++;
        continue;
      }
      break;
    }
  }
  /** Read the next token. Returns null at end of input. */
  next() {
    this.skipWhite();
    if (this.eof) return null;
    const c = this.b[this.p];
    if (c === 0x2f) return this.readName();
    if (c === 0x28) return this.readLiteralString();
    if (c === 0x3c) {
      if (this.b[this.p + 1] === 0x3c) { this.p += 2; return { type: 'dict-open' }; }
      return this.readHexString();
    }
    if (c === 0x3e) {
      if (this.b[this.p + 1] === 0x3e) { this.p += 2; return { type: 'dict-close' }; }
      this.p++; return { type: 'junk' };
    }
    if (c === 0x5b) { this.p++; return { type: 'array-open' }; }
    if (c === 0x5d) { this.p++; return { type: 'array-close' }; }
    if (c === 0x7b) { this.p++; return { type: 'brace-open' }; }
    if (c === 0x7d) { this.p++; return { type: 'brace-close' }; }
    if (c === 0x5b) { this.p++; return { type: 'array-open' }; }
    return this.readRegular();
  }
  readName() {
    this.p++;                                   // consume '/'
    const start = this.p;
    while (this.p < this.b.length && isRegular(this.b[this.p])) this.p++;
    let raw = dec.decode(this.b.slice(start, this.p));
    // Unescape #xx sequences.
    if (raw.includes('#')) {
      raw = raw.replace(/#([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    }
    return { type: 'name', value: raw };
  }
  readLiteralString() {
    this.p++;                                   // consume '('
    const out = [];
    let depth = 1;
    while (this.p < this.b.length) {
      let c = this.b[this.p++];
      if (c === 0x5c) {                        // backslash escape
        if (this.p >= this.b.length) break;
        const e = this.b[this.p++];
        switch (e) {
          case 0x6e: out.push(0x0a); break;    // \n
          case 0x72: out.push(0x0d); break;    // \r
          case 0x74: out.push(0x09); break;    // \t
          case 0x62: out.push(0x08); break;    // \b
          case 0x66: out.push(0x0c); break;    // \f
          case 0x28: out.push(0x28); break;    // \(
          case 0x29: out.push(0x29); break;    // \)
          case 0x5c: out.push(0x5c); break;    // \\
          case 0x0d: if (this.b[this.p] === 0x0a) this.p++; break;  // line continuation
          case 0x0a: break;
          default:
            if (e >= 0x30 && e <= 0x37) {      // octal, up to three digits
              let oct = e - 0x30;
              for (let i = 0; i < 2 && this.p < this.b.length; i++) {
                const d = this.b[this.p];
                if (d < 0x30 || d > 0x37) break;
                oct = oct * 8 + (d - 0x30); this.p++;
              }
              out.push(oct & 0xff);
            } else out.push(e);
        }
        continue;
      }
      if (c === 0x28) { depth++; out.push(c); continue; }
      if (c === 0x29) {
        depth--;
        if (depth === 0) break;
        out.push(c); continue;
      }
      out.push(c);
    }
    return { type: 'string', value: Uint8Array.from(out), hex: false };
  }
  readHexString() {
    this.p++;                                   // consume '<'
    const hexChars = [];
    while (this.p < this.b.length && this.b[this.p] !== 0x3e) {
      const c = this.b[this.p++];
      if (!isWhite(c)) hexChars.push(c);
    }
    this.p++;                                   // consume '>'
    let h = hexChars.join('');
    if (h.length % 2) h += '0';
    const out = new Uint8Array(h.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16) || 0;
    return { type: 'string', value: out, hex: true };
  }
  readRegular() {
    const start = this.p;
    while (this.p < this.b.length && isRegular(this.b[this.p])) this.p++;
    if (this.p === start) { this.p++; return { type: 'junk' }; }
    const word = dec.decode(this.b.slice(start, this.p));
    if (word === 'true') return { type: 'bool', value: true };
    if (word === 'false') return { type: 'bool', value: false };
    if (word === 'null') return { type: 'null' };
    if (/^[+-]?\d+$/.test(word)) return { type: 'int', value: parseInt(word, 10) };
    if (/^[+-]?(\d*\.\d*|\d+)$/.test(word) && word.includes('.')) return { type: 'real', value: parseFloat(word) };
    if (word === 'endobj') return { type: 'endobj' };
    if (word === 'stream') return { type: 'stream' };
    if (word === 'endstream') return { type: 'endstream' };
    if (word === 'xref') return { type: 'xref' };
    if (word === 'trailer') return { type: 'trailer' };
    if (word === 'startxref') return { type: 'startxref' };
    return { type: 'keyword', value: word };
  }
}

/* ------------------------------------------------------------- document */

/**
 * A parsed PDF. Provides lazy object access plus the structural facts the
 * findings are built on.
 */
export class PdfDocument {
  constructor(bytes, opts = {}) {
    this.bytes = bytes;
    this.inflate = opts.inflate || null;      // async (bytes) => bytes
    this.version = null;
    this.headerOffset = 0;
    this.revisions = [];      // oldest first
    this.trailer = new PdfDict();
    this.objects = new Map(); // num -> { gen, value } (materialised)
    this.xref = new Map();    // num -> { type: 1|2, offset, gen, container, index }
    this.errors = [];
    this.warnings = [];
    this.encrypted = false;
    this.encryptDict = null;
    this._objStmCache = new Map();
    this._cache = new Map();
    this._parsed = false;
  }

  err(msg) { this.errors.push(msg); }
  warn(msg) { this.warnings.push(msg); }

  /** Parse the file. */
  async parse() {
    if (this._parsed) return this;
    this._parsed = true;

    // The header may be preceded by junk; find the %PDF- marker.
    const head = dec.decode(this.bytes.slice(0, Math.min(1024, this.bytes.length)));
    const m = /%PDF-(\d+\.\d+)/.exec(head);
    if (!m) {
      this.err('no %PDF- header found');
      return this;
    }
    this.version = m[1];
    this.headerOffset = head.indexOf('%PDF-');

    // Find startxref by scanning backwards from the end.
    const tailStart = Math.max(0, this.bytes.length - 2048);
    const tail = dec.decode(this.bytes.slice(tailStart));
    const sx = /startxref\s+(\d+)/g;
    let last = null, mm;
    while ((mm = sx.exec(tail)) !== null) last = Number(mm[1]);
    if (last === null) {
      this.err('no startxref found');
      return this;
    }

    // Walk the /Prev chain, newest first, then reverse it.
    const chain = [];
    let offset = last;
    const seen = new Set();
    while (offset !== null && offset !== undefined && !seen.has(offset)) {
      seen.add(offset);
      const rev = await this.readXrefSection(offset);
      if (!rev) break;
      chain.push(rev);
      offset = rev.trailer.get('Prev');
      if (typeof offset !== 'number') offset = null;
      if (chain.length > 256) { this.warn('revision chain too long, truncated'); break; }
    }
    chain.reverse();
    this.revisions = chain;

    // Merge xref entries, oldest first, so newer revisions win.
    for (const rev of chain) {
      for (const [n, entry] of rev.entries) this.xref.set(n, entry);
      // The newest trailer is the effective one.
      this.trailer = rev.trailer;
    }

    if (this.trailer.has('Encrypt')) {
      this.encrypted = true;
      const e = this.trailer.get('Encrypt');
      this.encryptDict = e instanceof Ref ? this.get(e.num) : e;
    }
    return this;
  }

  /** Read one cross-reference section (table or stream) at a byte offset. */
  async readXrefSection(offset) {
    const lex = new Lexer(this.bytes, offset);
    lex.skipWhite();
    if (this.bytes[lex.p] === 0x78 /* 'x' */) {
      return this.readXrefTable(lex, offset);
    }
    // Otherwise it should be an indirect object holding a cross-reference stream.
    const save = lex.p;
    const tok = lex.next();
    if (tok && tok.type === 'int') {
      lex.next();  // generation
      const objTok = lex.next();
      if (objTok && objTok.type === 'keyword' && objTok.value === 'obj') {
        const obj = this.readIndirectObject(lex, tok.value, 0, save);
        if (obj && obj.value instanceof PdfStream && obj.value.dict.get('Type') &&
            obj.value.dict.get('Type').value === 'XRef') {
          return this.readXrefStream(obj.value, offset);
        }
      }
    }
    this.warn(`no cross-reference section at offset ${offset}`);
    return null;
  }

  /** Classic 'xref' table. */
  async readXrefTable(lex, offset) {
    lex.next();                                 // consume 'xref'
    const entries = new Map();
    for (;;) {
      lex.skipWhite();
      if (this.bytes[lex.p] === 0x74 /* 't' */) {          // 'trailer'
        lex.next();
        const t = this.readValue(lex);
        const trailer = t instanceof PdfDict ? t : new PdfDict();
        // A hybrid file also carries a cross-reference stream.
        const xrefStm = trailer.get('XRefStm');
        const xrefStmNum = xrefStm instanceof PdfNumber ? xrefStm.value
          : (typeof xrefStm === 'number' ? xrefStm : null);
        if (xrefStmNum !== null) {
          const sub = await this.readXrefSection(xrefStmNum);
          if (sub) {
            // The classic table wins for objects it actually lists; the
            // stream supplies the objects that live inside object streams.
            for (const [n, e] of sub.entries) if (!entries.has(n)) entries.set(n, e);
          }
        }
        return { kind: 'table', offset, entries, trailer };
      }
      const startTok = lex.next();
      if (!startTok || startTok.type !== 'int') break;
      const countTok = lex.next();
      if (!countTok || countTok.type !== 'int') break;
      const start = startTok.value;
      for (let i = 0; i < countTok.value; i++) {
        lex.skipWhite();
        // Each entry is exactly 20 bytes: 10 offset, 5 gen, type, 2 EOL.
        const line = dec.decode(this.bytes.slice(lex.p, lex.p + 20));
        const m = /^(\d{10})\s(\d{5})\s([nf])/.exec(line);
        if (!m) { this.warn(`malformed xref entry at ${lex.p}`); break; }
        lex.p += 20;
        const n = start + i;
        const type = m[3] === 'n' ? 1 : 0;
        const gen = parseInt(m[2], 10);
        const off = parseInt(m[1], 10);
        if (type === 1) entries.set(n, { type: 1, offset: off, gen });
        else if (n !== 0) entries.set(n, { type: 0, offset: 0, gen });
        // Object 0 is the free-list head; it is recorded as free implicitly.
      }
    }
    this.warn('xref table ended without a trailer');
    return { kind: 'table', offset, entries, trailer: new PdfDict() };
  }

  /** Cross-reference stream. */
  async readXrefStream(stream, offset) {
    const d = stream.dict;
    const w = (d.get('W') || array([])).items.map(i => i.value);
    if (w.length < 3) { this.warn('xref stream has no usable /W'); return null; }
    const size = d.get('Size') ? d.get('Size').value : 0;
    let index = d.get('Index');
    if (!index) index = array([num(0), num(size)]);
    const idx = index.items.map(i => i.value);

    const data = await this.decodeStream(stream);
    const rowLen = w.reduce((a, b) => a + b, 0);
    const entries = new Map();
    let pos = 0;
    for (let s = 0; s + 1 < idx.length; s += 2) {
      const start = idx[s], count = idx[s + 1];
      for (let i = 0; i < count; i++) {
        if (pos + rowLen > data.length) break;
        const fields = [];
        for (let f = 0; f < w.length; f++) {
          let v = 0;
          for (let k = 0; k < w[f]; k++) v = (v << 8) | data[pos++];
          fields.push(v);
        }
        const n = start + i;
        const type = fields[0];
        if (type === 1) entries.set(n, { type: 1, offset: fields[1], gen: fields[2] });
        else if (type === 2) entries.set(n, { type: 2, container: fields[1], index: fields[2], gen: 0 });
        else if (n !== 0) entries.set(n, { type: 0, offset: 0, gen: fields[2] });
      }
    }

    // The trailer for a cross-reference stream is the stream's own dictionary.
    const trailer = new PdfDict();
    for (const key of ['Root', 'Info', 'ID', 'Encrypt', 'Prev', 'Size']) {
      if (d.has(key)) trailer.set(key, d.get(key));
    }
    trailer.set('Size', num(size));
    return { kind: 'stream', offset, entries, trailer };
  }

  /** Read an indirect object body (after 'N G obj'). Synchronous by design. */
  readIndirectObject(lex, objNum, gen, startPos) {
    const value = this.readValue(lex);
    // A stream may follow the dictionary.
    const save = lex.p;
    lex.skipWhite();
    if (this.bytes[lex.p] === 0x73 && dec.decode(this.bytes.slice(lex.p, lex.p + 6)) === 'stream') {
      lex.p += 6;
      if (this.bytes[lex.p] === 0x0d) lex.p++;
      if (this.bytes[lex.p] === 0x0a) lex.p++;
      const dataStart = lex.p;
      const lenVal = value instanceof PdfDict ? value.get('Length') : null;
      let len = null;
      if (lenVal instanceof PdfNumber) len = lenVal.value;
      else if (lenVal instanceof Ref) {
        const resolved = this.get(lenVal.num);
        if (resolved instanceof PdfNumber) len = resolved.value;
      }
      let dataEnd;
      if (len !== null && dataStart + len <= this.bytes.length) {
        dataEnd = dataStart + len;
        // Validate: 'endstream' should follow.
        const after = dec.decode(this.bytes.slice(dataEnd, dataEnd + 20));
        if (!/^\s*endstream/.test(after)) {
          this.warn(`stream length for object ${objNum} is wrong; rescanning`);
          dataEnd = this.findEndstream(dataStart);
        }
      } else {
        dataEnd = this.findEndstream(dataStart);
      }
      const raw = this.bytes.slice(dataStart, dataEnd);
      const stm = new PdfStream(value instanceof PdfDict ? value : new PdfDict(), raw);
      lex.p = dataEnd;
      lex.skipWhite();
      if (dec.decode(this.bytes.slice(lex.p, lex.p + 9)) === 'endstream') lex.p += 9;
      return { num: objNum, gen, value: stm };
    }
    lex.p = save;
    return { num: objNum, gen, value };
  }

  findEndstream(from) {
    const needle = 'endstream';
    const idx = dec.decode(this.bytes.slice(from)).indexOf(needle);
    if (idx === -1) return this.bytes.length;
    let end = from + idx;
    // Trim the EOL that precedes 'endstream'.
    if (this.bytes[end - 1] === 0x0a) end--;
    if (this.bytes[end - 1] === 0x0d) end--;
    return end;
  }

  /** Read a PDF value from the lexer. */
  readValue(lex) {
    const tok = lex.next();
    if (!tok) return nullObj();
    switch (tok.type) {
      case 'name': return name(tok.value);
      case 'string': return new PdfString(tok.value, tok.hex);
      case 'int': {
        // Could be 'N G R' — a reference.
        const save = lex.p;
        const g = lex.next();
        if (g && g.type === 'int') {
          const r = lex.next();
          if (r && r.type === 'keyword' && r.value === 'R') return ref(tok.value, g.value);
        }
        lex.p = save;
        return new PdfNumber(tok.value);
      }
      case 'real': return new PdfNumber(tok.value);
      case 'bool': return new PdfBool(tok.value);
      case 'null': return nullObj();
      case 'array-open': {
        const items = [];
        for (;;) {
          lex.skipWhite();
          if (lex.eof) break;
          if (this.bytes[lex.p] === 0x5d) { lex.p++; break; }
          const before = lex.p;
          const v = this.readValue(lex);
          if (lex.p === before) { lex.p++; continue; }   // no progress: skip a byte
          items.push(v);
        }
        return new PdfArray(items);
      }
      case 'dict-open': {
        const d = new PdfDict();
        for (;;) {
          lex.skipWhite();
          if (lex.eof) break;
          if (this.bytes[lex.p] === 0x3e && this.bytes[lex.p + 1] === 0x3e) { lex.p += 2; break; }
          const k = lex.next();
          if (!k) break;
          if (k.type === 'dict-close') break;
          if (k.type !== 'name') { continue; }
          const before = lex.p;
          const v = this.readValue(lex);
          if (lex.p === before) { lex.p++; continue; }
          d.set(k.value, v);
        }
        return d;
      }
      case 'junk': return nullObj();
      default: return nullObj();
    }
  }

  /* --------------------------------------------------------- accessors */

  /** Resolve an object number to its value, or undefined. */
  get(objNum) {
    if (this._cache.has(objNum)) return this._cache.get(objNum);
    const entry = this.xref.get(objNum);
    if (!entry) return undefined;
    let value;
    if (entry.type === 1) {
      value = this.loadFromOffset(objNum, entry);
    } else if (entry.type === 2) {
      value = this.loadFromObjStm(objNum, entry);
    }
    this._cache.set(objNum, value);
    return value;
  }

  loadFromOffset(objNum, entry) {
    if (entry.offset === undefined || entry.offset >= this.bytes.length) {
      this.warn(`object ${objNum} has an out-of-range offset`);
      return undefined;
    }
    const lex = new Lexer(this.bytes, entry.offset);
    const numTok = lex.next();
    if (!numTok || numTok.type !== 'int') {
      this.warn(`object ${objNum} does not start with its number at ${entry.offset}`);
      return undefined;
    }
    const genTok = lex.next();
    const objTok = lex.next();
    if (!objTok || objTok.type !== 'keyword' || objTok.value !== 'obj') {
      this.warn(`object ${objNum} has no 'obj' keyword at ${entry.offset}`);
      return undefined;
    }
    const r = this.readIndirectObject(lex, numTok.value, genTok && genTok.type === 'int' ? genTok.value : 0, entry.offset);
    return r ? r.value : undefined;
  }

  loadFromObjStm(objNum, entry) {
    const container = this.getObjStm(entry.container);
    if (!container) return undefined;
    const { pairs, bodies } = container;
    const found = pairs.find(p => p.num === objNum);
    if (!found) return undefined;
    const lex = new Lexer(bodies, found.offset);
    return this.readValue(lex);
  }

  /** Parse and cache an object stream. */
  getObjStm(containerNum) {
    if (this._objStmCache.has(containerNum)) return this._objStmCache.get(containerNum);
    const stm = this.get(containerNum);
    if (!(stm instanceof PdfStream)) { this._objStmCache.set(containerNum, null); return null; }
    const n = stm.dict.get('N') ? stm.dict.get('N').value : 0;
    const first = stm.dict.get('First') ? stm.dict.get('First').value : 0;
    let decoded;
    try {
      decoded = this.decodeStream(stm);
    } catch (e) {
      this.warn(`object stream ${containerNum} could not be decoded: ${e.message}`);
      this._objStmCache.set(containerNum, null);
      return null;
    }
    const header = dec.decode(decoded.slice(0, first));
    const nums = header.match(/\d+\s+\d+/g) || [];
    const pairs = nums.map(s => {
      const [a, b] = s.split(/\s+/);
      return { num: parseInt(a, 10), offset: parseInt(b, 10) };
    }).slice(0, n);
    const bodies = decoded.slice(first);
    const result = { pairs, bodies };
    this._objStmCache.set(containerNum, result);
    return result;
  }

  /** Decode a stream's data by applying its filters. */
  decodeStream(stm) {
    let data = stm.bytes;
    const filter = stm.dict.get('Filter');
    if (!filter) return data;
    const filters = filter instanceof PdfArray ? filter.items.map(i => i.value) : [filter.value];
    const parms = stm.dict.get('DecodeParms') || stm.dict.get('DP');
    const parmList = parms instanceof PdfArray ? parms.items : (parms ? [parms] : []);
    for (let i = 0; i < filters.length; i++) {
      const p = parmList[i] instanceof PdfDict ? parmList[i] : new PdfDict();
      switch (filters[i]) {
        case 'FlateDecode':
          data = this.inflateSync(data, p);
          break;
        case 'ASCIIHexDecode':
          data = asciiHexDecode(data);
          break;
        case 'ASCII85Decode':
          data = ascii85Decode(data);
          break;
        case 'RunLengthDecode':
          data = runLengthDecode(data);
          break;
        case 'LZWDecode':
          data = lzwDecode(data, p.get('EarlyChange') ? p.get('EarlyChange').value : 1);
          break;
        case 'DCTDecode':
        case 'JPXDecode':
        case 'CCITTFaxDecode':
        case 'JBIG2Decode':
          // Image codecs: leave the bytes encoded.
          return data;
        default:
          this.warn(`unknown stream filter /${filters[i]}`);
          break;
      }
    }
    return data;
  }

  inflateSync(data, parms) {
    if (!this._inflateSync) throw new Error('no inflate function installed');
    const out = this._inflateSync(data);
    const predictor = parms && parms.get('Predictor') ? parms.get('Predictor').value : 1;
    if (predictor > 1) return applyPredictor(out, predictor, parms);
    return out;
  }

  /** Inflate is synchronous in practice: the host injects a sync function. */
  inflateSyncRaw(data) {
    if (!this._inflateSync) throw new Error('no inflate function installed');
    return this._inflateSync(data);
  }

  /** The catalog dictionary. */
  catalog() {
    const r = this.trailer.get('Root');
    if (!(r instanceof Ref)) return null;
    const c = this.get(r.num);
    return c instanceof PdfDict ? c : null;
  }

  /** The /Info dictionary. */
  info() {
    const r = this.trailer.get('Info');
    if (!(r instanceof Ref)) return null;
    const i = this.get(r.num);
    return i instanceof PdfDict ? i : null;
  }

  /** Walk the page tree, returning the page dictionaries in order. */
  pages() {
    const out = [];
    const cat = this.catalog();
    if (!cat) return out;
    const rootRef = cat.get('Pages');
    if (!(rootRef instanceof Ref)) return out;
    const seen = new Set();
    const walk = (nodeRef, depth) => {
      if (!(nodeRef instanceof Ref) || depth > 64 || seen.has(nodeRef.num)) return;
      seen.add(nodeRef.num);
      const node = this.get(nodeRef.num);
      if (!(node instanceof PdfDict)) return;
      const type = node.get('Type');
      const kids = node.get('Kids');
      if (type && type.value === 'Page') { out.push(node); return; }
      if (kids instanceof PdfArray) {
        for (const kid of kids.items) walk(kid, depth + 1);
      } else if (!type) {
        // A node with neither /Type nor /Kids is a leaf page.
        out.push(node);
      }
    };
    walk(rootRef, 0);
    return out;
  }

  /** Every object number in the file's cross-reference. */
  allObjectNumbers() {
    return [...this.xref.keys()].sort((a, b) => a - b);
  }
}

/* --------------------------------------------------------------- filters */

function asciiHexDecode(data) {
  const out = [];
  let hi = -1;
  for (const b of data) {
    if (b === 0x3e) break;                     // '>'
    const c = String.fromCharCode(b);
    if (!/[0-9a-fA-F]/.test(c)) continue;
    const v = parseInt(c, 16);
    if (hi === -1) hi = v;
    else { out.push((hi << 4) | v); hi = -1; }
  }
  if (hi !== -1) out.push(hi << 4);
  return Uint8Array.from(out);
}

function ascii85Decode(data) {
  const out = [];
  let tuple = [];
  for (let i = 0; i < data.length; i++) {
    const c = data[i];
    if (c === 0x7e) break;                     // '~' ends the stream
    if (c === 0x7a && tuple.length === 0) { out.push(0, 0, 0, 0); continue; }  // 'z'
    if (c < 0x21 || c > 0x75) continue;        // whitespace and noise
    tuple.push(c - 0x21);
    if (tuple.length === 5) {
      let v = 0;
      for (const t of tuple) v = v * 85 + t;
      out.push((v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff);
      tuple = [];
    }
  }
  if (tuple.length > 1) {
    const n = tuple.length;
    for (let i = n; i < 5; i++) tuple.push(84);
    let v = 0;
    for (const t of tuple) v = v * 85 + t;
    const bytes = [(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
    out.push(...bytes.slice(0, n - 1));
  }
  return Uint8Array.from(out);
}

function runLengthDecode(data) {
  const out = [];
  let i = 0;
  while (i < data.length) {
    const len = data[i++];
    if (len === 128) break;
    if (len < 128) {
      for (let k = 0; k <= len && i < data.length; k++) out.push(data[i++]);
    } else {
      const b = data[i++];
      for (let k = 0; k < 257 - len; k++) out.push(b);
    }
  }
  return Uint8Array.from(out);
}

function lzwDecode(data, earlyChange = 1) {
  const out = [];
  let dict = [];
  const resetDict = () => {
    dict = new Array(4096);
    for (let i = 0; i < 256; i++) dict[i] = [i];
    dict[256] = [];
    dict[257] = [];
    return 258;
  };
  let codeWidth = 9;
  let next = resetDict();
  let prev = null;
  let bitBuf = 0, bitCount = 0;
  for (let i = 0; i < data.length; i++) {
    bitBuf = (bitBuf << 8) | data[i];
    bitCount += 8;
    while (bitCount >= codeWidth) {
      const code = (bitBuf >> (bitCount - codeWidth)) & ((1 << codeWidth) - 1);
      bitCount -= codeWidth;
      if (code === 256) { next = resetDict(); codeWidth = 9; prev = null; continue; }
      if (code === 257) return Uint8Array.from(out);
      let entry;
      if (code < next && dict[code]) entry = dict[code];
      else if (prev) entry = prev.concat([prev[0]]);
      else break;
      out.push(...entry);
      if (prev) {
        dict[next++] = prev.concat([entry[0]]);
      }
      prev = entry;
      if (next + earlyChange >= (1 << codeWidth) && codeWidth < 12) codeWidth++;
    }
  }
  return Uint8Array.from(out);
}

/** PNG predictors, used by cross-reference streams and some content streams. */
function applyPredictor(data, predictor, parms) {
  const colors = parms.get('Colors') ? parms.get('Colors').value : 1;
  const bpc = parms.get('BitsPerComponent') ? parms.get('BitsPerComponent').value : 8;
  const columns = parms.get('Columns') ? parms.get('Columns').value : 1;
  const bpp = Math.ceil((colors * bpc) / 8);
  const rowLen = Math.ceil((colors * bpc * columns) / 8);
  if (predictor === 2) return data;            // TIFF predictor 2: no transform
  const rows = Math.floor(data.length / (rowLen + 1));
  const out = new Uint8Array(rows * rowLen);
  let prev = new Uint8Array(rowLen);
  for (let r = 0; r < rows; r++) {
    const ft = data[r * (rowLen + 1)];
    const row = data.slice(r * (rowLen + 1) + 1, r * (rowLen + 1) + 1 + rowLen);
    const cur = new Uint8Array(rowLen);
    for (let i = 0; i < rowLen; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let v = row[i];
      switch (ft) {
        case 0: break;
        case 1: v = (v + a) & 0xff; break;
        case 2: v = (v + b) & 0xff; break;
        case 3: v = (v + ((a + b) >> 1)) & 0xff; break;
        case 4: {
          const p = a + b - c;
          const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
          const pr = (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
          v = (v + pr) & 0xff;
          break;
        }
        default: break;
      }
      cur[i] = v;
    }
    out.set(cur, r * rowLen);
    prev = cur;
  }
  return out;
}

/* ------------------------------------------------------------- top-level */

/**
 * Read a PDF from bytes. Returns a parsed PdfDocument.
 * opts.inflate must be a synchronous inflate (bytes) => bytes.
 */
export async function readPdf(bytes, opts = {}) {
  const doc = new PdfDocument(bytes, opts);
  if (opts.inflate) doc._inflateSync = opts.inflate;
  await doc.parse();
  return doc;
}

export { Lexer };
