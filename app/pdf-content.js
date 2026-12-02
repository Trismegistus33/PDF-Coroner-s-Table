// pdf-content.js — content stream construction and text layout.
//
// A content stream is a small language: operators, operands, and the graphics
// state. This module is the editor for it. It keeps the operator stream as an
// array of parts so that a caller can inspect, reorder or splice operations
// before the stream is handed to the writer.
//
// Coordinates are PDF-native: origin bottom-left, y up. Text layout uses the
// Standard-14 metrics in pdf-metrics.js, so measurement is exact for the
// built-in fonts and never needs a font file.

import { WINANSI_TO_UNICODE, STANDARD_14 } from './pdf-metrics.js';

/* --------------------------------------------------- text encoding */

/** Reverse of WINANSI_TO_UNICODE: Unicode code point -> WinAnsi byte. */
const UNICODE_TO_WINANSI = (() => {
  const m = new Map();
  for (let i = 0; i < WINANSI_TO_UNICODE.length; i++) {
    const u = WINANSI_TO_UNICODE[i];
    if (u && !m.has(u)) m.set(u, i);
  }
  return m;
})();

/**
 * Encode a JS string to WinAnsi bytes. Characters outside the encoding are
 * replaced with '?' and reported, so the caller can warn instead of silently
 * corrupting the text.
 */
export function encodeWinAnsi(text, report = null) {
  const out = [];
  const lost = [];
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const b = UNICODE_TO_WINANSI.get(cp);
    if (b === undefined) {
      lost.push(ch);
      out.push(0x3f);                      // '?'
    } else out.push(b);
  }
  if (lost.length && report) report(lost);
  return Uint8Array.from(out);
}

/* --------------------------------------------------------- font metrics */

/** Width of a string in 1/1000 em for a given Standard-14 base font. */
export function measure(text, baseFont, size) {
  const widths = STANDARD_14[baseFont];
  if (!widths) return text.length * size * 0.5;
  const bytes = encodeWinAnsi(text);
  let total = 0;
  for (const b of bytes) total += widths[b] || 0;
  return total * size / 1000;
}

/* --------------------------------------------------------- colour utils */

export function rgb(r, g, b) {
  return [r / 255, g / 255, b / 255];
}

/* ------------------------------------------------------ content stream */

const f = (v) => {
  // PDF reals: avoid exponent notation, keep up to 3 decimals.
  const s = Math.abs(v) < 1e-6 ? '0' : (Number.isInteger(v) ? String(v) : v.toFixed(3).replace(/0+$/, '').replace(/\.$/, ''));
  return s;
};

/**
 * Builds a content stream. Operations are recorded as text fragments; they are
 * joined with newlines at the end so the raw stream stays readable when
 * inspected in the viewer pane.
 */
export class Content {
  constructor() {
    this.ops = [];
    this.fontKey = null;
    this.fontSize = 0;
    this.fontBase = null;
  }

  raw(s) { this.ops.push(String(s)); return this; }

  /* --- graphics state --- */

  save() { return this.raw('q'); }
  restore() { return this.raw('Q'); }

  /** Set fill colour. Colour is [r,g,b] in 0..1. */
  fillColor(c) { return this.raw(`${f(c[0])} ${f(c[1])} ${f(c[2])} rg`); }
  strokeColor(c) { return this.raw(`${f(c[0])} ${f(c[1])} ${f(c[2])} RG`); }
  gray(g) { return this.raw(`${f(g)} g`); }
  grayStroke(g) { return this.raw(`${f(g)} G`); }
  lineWidth(w) { return this.raw(`${f(w)} w`); }
  lineCap(cap) { return this.raw(`${cap} J`); }
  lineJoin(join) { return this.raw(`${join} j`); }
  dash(pattern, phase = 0) {
    const arr = pattern && pattern.length ? pattern.map(f).join(' ') : '[]';
    return this.raw(`[${arr}] ${f(phase)} d`);
  }

  /* --- path construction and painting --- */

  moveTo(x, y) { return this.raw(`${f(x)} ${f(y)} m`); }
  lineTo(x, y) { return this.raw(`${f(x)} ${f(y)} l`); }
  curveTo(x1, y1, x2, y2, x3, y3) {
    return this.raw(`${f(x1)} ${f(y1)} ${f(x2)} ${f(y2)} ${f(x3)} ${f(y3)} c`);
  }
  close() { return this.raw('h'); }
  rect(x, y, w, h) { return this.raw(`${f(x)} ${f(y)} ${f(w)} ${f(h)} re`); }
  fill(evenOdd = false) { return this.raw(evenOdd ? 'f*' : 'f'); }
  stroke() { return this.raw('S'); }
  fillStroke(evenOdd = false) { return this.raw(evenOdd ? 'B*' : 'B'); }
  clip(evenOdd = false) { return this.raw(evenOdd ? 'W*' : 'W'); }
  endPath() { return this.raw('n'); }

  /** Fill a rectangle in one call. */
  fillRect(x, y, w, h, colour) {
    if (colour) this.fillColor(colour);
    this.rect(x, y, w, h);
    return this.fill();
  }

  /** Stroke a rectangle in one call. */
  strokeRect(x, y, w, h, colour, width = 0.5) {
    if (colour) this.strokeColor(colour);
    this.lineWidth(width);
    this.rect(x, y, w, h);
    return this.stroke();
  }

  /** A straight line from (x1,y1) to (x2,y2). */
  line(x1, y1, x2, y2, colour = [0, 0, 0], width = 0.5) {
    if (colour) this.strokeColor(colour);
    this.lineWidth(width);
    this.moveTo(x1, y1);
    this.lineTo(x2, y2);
    return this.stroke();
  }

  /* --- text --- */

  /**
   * Begin a text object. Returns the content for callers that want to do
   * their own show-text operations.
   */
  beginText() { return this.raw('BT'); }
  endText() { return this.raw('ET'); }

  /** Set the current font. key is the resource name, e.g. 'F1'. */
  setFont(key, size, baseFont) {
    this.fontKey = key;
    this.fontSize = size;
    this.fontBase = baseFont;
    return this.raw(`/${key} ${f(size)} Tf`);
  }

  /** Set the text matrix. */
  textMatrix(a = 1, b = 0, c = 0, d = 1, e = 0, ff = 0) {
    return this.raw(`${f(a)} ${f(b)} ${f(c)} ${f(d)} ${f(e)} ${f(ff)} Tm`);
  }

  /** Move to the next line, offset by leading (-tl) and font size (Tfs). */
  nextLine(leading) {
    return this.raw(`${f(-leading)} T*`);
  }

  /**
   * Show text at an absolute position, honouring the current font.
   * The string is encoded to WinAnsi and escaped as a PDF literal string.
   */
  showText(text) {
    const bytes = encodeWinAnsi(text);
    return this.raw('(' + escapeLiteralBytes(bytes) + ') Tj');
  }

  /** Show text with an explicit text matrix at (x, y). */
  textAt(x, y, text) {
    this.textMatrix(1, 0, 0, 1, x, y);
    return this.showText(text);
  }

  /**
   * Draw a single line of text, choosing the right operator set for the
   * alignment. Returns the advance width.
   */
  drawText(text, { x, y, size = 12, font = 'F1', baseFont = 'Helvetica',
                   colour = null, align = 'left', width = null, leading = null } = {}) {
    const adv = measure(text, baseFont, size);
    let tx = x;
    if (width !== null && width !== undefined) {
      if (align === 'center') tx = x + (width - adv) / 2;
      else if (align === 'right') tx = x + width - adv;
    }
    if (colour) this.fillColor(colour);
    this.beginText();
    this.setFont(font, size, baseFont);
    this.textMatrix(1, 0, 0, 1, tx, y);
    this.showText(text);
    this.endText();
    return adv;
  }

  /**
   * Draw text inside a fixed width, wrapping on word boundaries.
   * Returns the number of lines drawn.
   */
  drawParagraph(text, { x, y, size = 11, font = 'F1', baseFont = 'Helvetica',
                        colour = null, width = 300, leading = null,
                        align = 'left', maxLines = 0 } = {}) {
    const lead = leading === null ? size * 1.25 : leading;
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const probe = cur ? cur + ' ' + w : w;
      if (measure(probe, baseFont, size) > width && cur) {
        lines.push(cur);
        cur = w;
      } else cur = probe;
    }
    if (cur) lines.push(cur);
    const drawn = maxLines > 0 ? lines.slice(0, maxLines) : lines;
    let cy = y;
    for (const ln of drawn) {
      this.drawText(ln, { x, y: cy, size, font, baseFont, colour, align, width });
      cy -= lead;
    }
    return drawn.length;
  }

  /* --- images --- */

  /** Draw an XObject (an image) at x,y with the given width and height. */
  drawImage(key, x, y, w, h) {
    this.save();
    this.raw(`q ${f(w)} 0 0 ${f(h)} ${f(x)} ${f(y)} cm /${key} Do Q`);
    return this;
  }

  /** To the bytes. */
  toBytes() {
    const text = this.ops.join('\n');
    return new TextEncoder().encode(text + (text.endsWith('\n') ? '' : '\n'));
  }

  toString() { return this.ops.join('\n'); }
}

/** Escape bytes for a PDF literal string inside a content stream. */
export function escapeLiteralBytes(bytes) {
  const out = [];
  for (const b of bytes) {
    if (b === 0x28) out.push('\\(');
    else if (b === 0x29) out.push('\\)');
    else if (b === 0x5c) out.push('\\\\');
    else if (b === 0x0d) out.push('\\r');
    else if (b === 0x0a) out.push('\\n');
    else if (b < 0x20 || b > 0x7e) {
      const h = b.toString(8).padStart(3, '0');
      out.push('\\' + h);
    } else out.push(String.fromCharCode(b));
  }
  return out.join('');
}
