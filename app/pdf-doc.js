// pdf-doc.js — the document model.
//
// This is the layer above the raw object store. It is the API an author (or the
// app) works against: pages, fonts, images, links, actions, scripts, embedded
// files. Everything it produces is a plain object graph that pdf-engine.js
// serialises, so nothing is hidden from the author — the document model never
// writes bytes itself.
//
// The taxonomy lines it implements, one for one:
//
//   CATALOG / PAGE TREE / PAGES       -> PdfDocument, Page, addPage
//   CONTENT STREAMS / FONTS / IMAGES  -> Content, Font, Image
//   ACTIONS                           -> Action (URI, GoTo, GoToR, Launch,
//                                        SubmitForm, ImportData)
//   SCRIPT SURFACES                   -> ScriptSurface (doc JS tree, OpenAction,
//                                        /AA on catalog and page, field /AA)
//   EMBEDDED FILES / attachments      -> EmbeddedFile (Filespec + /EF stream)

import {
  PdfDict, PdfArray, PdfStream, PdfString,
  name, dict, array, ref, num, bool, pdfString,
} from './pdf-engine.js';
import { Content } from './pdf-content.js';
import { STANDARD_14 } from './pdf-metrics.js';

const enc = new TextEncoder();

/* ------------------------------------------------------------ page sizes */

export const PAGE_SIZES = {
  A4: [595.276, 841.89],
  A3: [841.89, 1190.551],
  A5: [419.528, 595.276],
  LETTER: [612, 792],
  LEGAL: [612, 1008],
  TABLOID: [792, 1224],
};

/* --------------------------------------------------------------- fonts */

/**
 * A font in a page's /Resources /Font dictionary. The Standard-14 fonts need
 * no font program: the reader is required to supply them. A TrueType font is
 * embedded with /FontFile2 and carries its own widths.
 */
export class Font {
  constructor(baseFont, { key = null, embedded = null } = {}) {
    this.baseFont = baseFont;
    this.key = key;
    this.embedded = embedded;       // { bytes, firstChar, lastChar, widths, descriptorRef }
    this.ref = null;
  }

  get isStandard14() {
    return Object.prototype.hasOwnProperty.call(STANDARD_14, this.baseFont);
  }

  /** The font dictionary object. */
  toObject() {
    if (this.isStandard14 && !this.embedded) {
      return new PdfDict([
        ['Type', name('Font')],
        ['Subtype', name('Type1')],
        ['BaseFont', name(this.baseFont)],
        ['Encoding', name('WinAnsiEncoding')],
      ]);
    }
    const e = this.embedded;
    return new PdfDict([
      ['Type', name('Font')],
      ['Subtype', name('TrueType')],
      ['BaseFont', name(this.baseFont)],
      ['FirstChar', num(e.firstChar)],
      ['LastChar', num(e.lastChar)],
      ['Widths', array((e.widths || []).map(w => num(w)))],
      ['Encoding', name('WinAnsiEncoding')],
      ['FontDescriptor', ref(e.descriptorRef)],
    ]);
  }
}

/**
 * An image XObject. JPEG data is passed through untouched with /DCTDecode;
 * raw RGB is stored with /FlateDecode.
 */
export class Image {
  constructor({ key, width, height, data, colorSpace = 'DeviceRGB', bitsPerComponent = 8,
                filter = 'FlateDecode', smask = null, metadata = null } = {}) {
    this.key = key;
    this.width = width;
    this.height = height;
    this.data = data;
    this.colorSpace = colorSpace;
    this.bitsPerComponent = bitsPerComponent;
    this.filter = filter;
    this.smask = smask;
    this.metadata = metadata;
    this.ref = null;
  }

  toObject() {
    const d = new PdfDict([
      ['Type', name('XObject')],
      ['Subtype', name('Image')],
      ['Width', num(this.width)],
      ['Height', num(this.height)],
      ['ColorSpace', name(this.colorSpace)],
      ['BitsPerComponent', num(this.bitsPerComponent)],
      ['Filter', name(this.filter)],
      ['Length', num(this.data.length)],
    ]);
    if (this.smask) d.set('SMask', ref(this.smask));
    if (this.metadata) d.set('Metadata', ref(this.metadata));
    return new PdfStream(d, this.data);
  }
}

/* --------------------------------------------------------------- actions */

/**
 * An action dictionary. The kind decides the /S subtype:
 *
 *   uri          -> external URI (the "href check" surface)
 *   goTo         -> internal destination
 *   goToR        -> destination in another file
 *   launch       -> launch an application or a file
 *   submitForm   -> submit a form to a URL
 *   importData   -> import a data file
 *   javascript   -> run script (the "scripts check" surface)
 *   named        -> a named viewer action
 */
export class Action {
  constructor(kind, opts = {}) {
    this.kind = kind;
    this.opts = opts;
    this.ref = null;
  }

  toObject() {
    const o = this.opts;
    const d = new PdfDict();
    switch (this.kind) {
      case 'uri':
        d.set('Type', name('Action'));
        d.set('S', name('URI'));
        d.set('URI', pdfString(o.uri));
        if (o.newWindow) d.set('NewWindow', bool(true));
        break;
      case 'goTo':
        d.set('Type', name('Action'));
        d.set('S', name('GoTo'));
        d.set('D', o.dest instanceof PdfArray ? o.dest : array([o.dest]));
        break;
      case 'goToR':
        d.set('Type', name('Action'));
        d.set('S', name('GoToR'));
        d.set('F', o.file instanceof PdfString ? o.file : pdfString(o.file));
        d.set('D', o.dest instanceof PdfArray ? o.dest : array([o.dest || 0]));
        break;
      case 'launch':
        d.set('Type', name('Action'));
        d.set('S', name('Launch'));
        d.set('F', o.file instanceof PdfString ? o.file : pdfString(o.file));
        if (o.params) d.set('Win', dict([['P', pdfString(o.params)]]));
        if (o.newWindow) d.set('NewWindow', bool(true));
        break;
      case 'submitForm':
        d.set('Type', name('Action'));
        d.set('S', name('SubmitForm'));
        d.set('F', o.url ? pdfString(o.url) : pdfString('http://localhost/'));
        if (o.method) d.set('Method', name(o.method));
        if (o.flags !== undefined) d.set('Flags', num(o.flags));
        break;
      case 'importData':
        d.set('Type', name('Action'));
        d.set('S', name('ImportData'));
        d.set('F', o.file instanceof PdfString ? o.file : pdfString(o.file));
        break;
      case 'javascript':
        d.set('Type', name('Action'));
        d.set('S', name('JavaScript'));
        d.set('JS', o.code instanceof PdfString ? o.code : pdfString(o.code));
        break;
      case 'named':
        d.set('Type', name('Action'));
        d.set('S', name('Named'));
        d.set('N', name(o.actionName));
        break;
      default:
        throw new Error('unknown action kind: ' + this.kind);
    }
    return d;
  }
}

/* ------------------------------------------------------- script surfaces */

/**
 * A script surface. These are the places JavaScript can run in a PDF:
 *
 *   docJs       -> the /Names /JavaScript name tree
 *   openAction  -> /OpenAction on the catalog
 *   catalogAA   -> /AA on the catalog
 *   pageAA      -> /AA on a page
 *   fieldAA     -> /AA on a form field
 *   xfaJs       -> JavaScript inside an XFA form packet
 */
export class ScriptSurface {
  constructor(kind, { name: scriptName = null, code = '', event = null } = {}) {
    this.kind = kind;
    this.scriptName = scriptName;
    this.code = code;
    this.event = event;         // for /AA: 'WC' | 'WS' | 'DS' | 'WP' | 'DP'
    this.ref = null;
  }

  /** The action dictionary this surface contributes. */
  toActionObject() {
    return new PdfDict([
      ['Type', name('Action')],
      ['S', name('JavaScript')],
      ['JS', pdfString(this.code)],
    ]);
  }
}

/* --------------------------------------------------------- embedded file */

/**
 * An embedded file: a /Filespec dictionary plus the file stream in /EF.
 */
export class EmbeddedFile {
  constructor({ filename, data, description = null, mimeType = null, subtype = null,
                relationship = 'Unspecified', params = null } = {}) {
    this.filename = filename;
    this.data = data;
    this.description = description;
    this.mimeType = mimeType;
    this.subtype = subtype;
    this.relationship = relationship;   // /AFRelationship
    this.params = params;
    this.ref = null;                    // the Filespec object number
    this.streamRef = null;              // the embedded stream object number
  }
}

/* ----------------------------------------------------------------- page */

/**
 * One page: media box, resources, content stream, annotations.
 */
export class Page {
  constructor(doc, { width, height, rotate = 0 } = {}) {
    this.doc = doc;
    this.width = width;
    this.height = height;
    this.rotate = rotate;
    this.content = new Content();
    this.annots = [];             // annotation dictionaries
    this.resources = new Map();    // key -> { kind, obj }
    this.ref = null;
    this.contentsRef = null;
  }

  /**
   * Register a font on this page, returning its resource key ('F1', 'F2', ...).
   * The object number is assigned during buildGraph; until then the resource
   * holds the Font object itself.
   */
  useFont(font) {
    if (!font.key) {
      const used = [...this.resources.values()].filter(r => r.kind === 'font').length;
      font.key = 'F' + (used + 1);
    }
    this.resources.set(font.key, { kind: 'font', obj: font });
    return font.key;
  }

  /** Register an image on this page, returning its resource key ('I1', 'I2', ...). */
  useImage(image) {
    if (!image.key) {
      const used = [...this.resources.values()].filter(r => r.kind === 'image').length;
      image.key = 'I' + (used + 1);
    }
    this.resources.set(image.key, { kind: 'image', obj: image });
    return image.key;
  }

  /**
   * Add a link annotation covering a rectangle.
   * rect: [x, y, w, h] in PDF user space.
   *
   * The action's object number is assigned during buildGraph, so the
   * annotation holds the Action object until then.
   */
  addLink(rect, action, { border = [0, 0, 0], colour = null, highlight = null } = {}) {
    const a = new PdfDict([
      ['Type', name('Annot')],
      ['Subtype', name('Link')],
      ['Rect', array(rect.map(v => num(v)))],
      ['Border', array(border.map(v => num(v)))],
    ]);
    if (colour) a.set('C', array(colour.map(v => num(v))));
    if (highlight) a.set('H', name(highlight));
    if (action) a.__action = action;
    this.annots.push(a);
    return a;
  }

  /** Add a text annotation (a sticky note). */
  addTextAnnotation(rect, contents, { title = null, colour = null, open = false } = {}) {
    const a = new PdfDict([
      ['Type', name('Annot')],
      ['Subtype', name('Text')],
      ['Rect', array(rect.map(v => num(v)))],
      ['Contents', pdfString(contents)],
    ]);
    if (title) a.set('T', pdfString(title));
    if (colour) a.set('C', array(colour.map(v => num(v))));
    if (open) a.set('Open', bool(true));
    this.annots.push(a);
    return a;
  }
}

/* -------------------------------------------------------------- document */

/**
 * The document. Holds pages, resources, actions, scripts and embedded files,
 * and assembles them into an object graph on build().
 */
export class PdfDocument {
  constructor(opts = {}) {
    this.version = opts.version || '1.7';
    this.compress = opts.compress !== false;
    this.xref = opts.xref || 'table';
    this.objectStreams = !!opts.objectStreams;
    this.title = opts.title || 'Untitled';
    this.author = opts.author || '';
    this.subject = opts.subject || '';
    this.creator = opts.creator || "PDF Coroner's Table";
    this.producer = opts.producer || "PDF Coroner's Table";
    this.keywords = opts.keywords || '';
    this.creationDate = opts.creationDate || null;   // Date, pinned for determinism

    this.pages = [];
    this.fonts = new Map();          // key -> Font
    this.images = new Map();         // key -> Image
    this.actions = new Map();        // Action -> null
    this.scripts = [];               // ScriptSurface[]
    this.embeddedFiles = [];
    this.outlines = [];              // { title, children, dest, action }
    this.viewerPreferences = null;

    this._store = null;
    this._catalogRef = null;
    this._pageTreeRef = null;
    this._fontCounter = 0;
    this._imageCounter = 0;
  }

  /* --- authoring surface --- */

  addPage(opts = {}) {
    const size = opts.size || 'A4';
    const dims = PAGE_SIZES[size] || (Array.isArray(size) ? size : PAGE_SIZES.A4);
    const page = new Page(this, {
      width: opts.width || dims[0],
      height: opts.height || dims[1],
      rotate: opts.rotate || 0,
    });
    this.pages.push(page);
    return page;
  }

  /** A Standard-14 font, created on demand and shared across pages. */
  font(baseFont = 'Helvetica') {
    if (!Object.prototype.hasOwnProperty.call(STANDARD_14, baseFont)) {
      throw new Error('not a Standard-14 font: ' + baseFont);
    }
    const key = 'F' + (++this._fontCounter);
    const f = new Font(baseFont, { key });
    this.fonts.set(key, f);
    return f;
  }

  /** An image from raw bytes. */
  image(opts) {
    const key = 'I' + (++this._imageCounter);
    const img = new Image({ ...opts, key });
    this.images.set(key, img);
    return img;
  }

  /** An action; registered immediately so it can be referenced. */
  action(kind, opts = {}) {
    const a = new Action(kind, opts);
    this.actions.set(a, null);
    return a;
  }

  /** A script surface at the document level. */
  script(kind, opts = {}) {
    const s = new ScriptSurface(kind, opts);
    this.scripts.push(s);
    return s;
  }

  /** An embedded file. */
  embeddedFile(opts) {
    const f = new EmbeddedFile(opts);
    this.embeddedFiles.push(f);
    return f;
  }

  /** An outline entry. */
  outline(title, opts = {}) {
    const o = { title, children: [], dest: opts.dest || null, action: opts.action || null };
    this.outlines.push(o);
    return o;
  }

  /* --- assembly --- */

  registerFont(f) {
    const n = this._store.alloc();
    f.ref = n;
    return n;
  }

  registerImage(img) {
    const n = this._store.alloc();
    img.ref = n;
    return n;
  }

  /**
   * Build the object graph. Returns { store, catalogRef, pageTreeRef }.
   * The graph is complete and inspectable; pdf-engine.js serialises it.
   */
  buildGraph() {
    const store = this._store;

    // --- actions ---
    for (const a of this.actions.keys()) {
      if (a.ref === null) a.ref = store.add(a.toObject());
    }

    // --- fonts ---
    // Standard-14 fonts are shared: one object per base font, referenced from
    // every page that uses it. Collect from the registry and from the pages,
    // since a caller may hand a Font to useFont directly.
    const allFonts = new Map();     // Font -> object number
    for (const f of this.fonts.values()) {
      if (!allFonts.has(f)) {
        if (f.ref === null) f.ref = store.add(f.toObject());
        allFonts.set(f, f.ref);
      }
    }
    for (const page of this.pages) {
      for (const r of page.resources.values()) {
        if (r.kind !== 'font') continue;
        const f = r.obj;
        if (!allFonts.has(f)) {
          if (f.ref === null) f.ref = store.add(f.toObject());
          allFonts.set(f, f.ref);
        }
      }
    }

    // --- images ---
    const allImages = new Map();    // Image -> object number
    for (const img of this.images.values()) {
      if (!allImages.has(img)) {
        if (img.ref === null) img.ref = store.add(img.toObject());
        allImages.set(img, img.ref);
      }
    }
    for (const page of this.pages) {
      for (const r of page.resources.values()) {
        if (r.kind !== 'image') continue;
        const img = r.obj;
        if (!allImages.has(img)) {
          if (img.ref === null) img.ref = store.add(img.toObject());
          allImages.set(img, img.ref);
        }
      }
    }

    // --- page tree placeholder ---
    // The tree must exist before the pages (pages point at their parent), so
    // reserve its number first and fill it in once the kids are known.
    this._pageTreeRef = store.alloc();

    // --- pages ---
    const pageRefs = [];
    for (const page of this.pages) {
      const contentBytes = page.content.toBytes();
      page.contentsRef = store.add(new PdfStream(
        new PdfDict([['Length', num(contentBytes.length)]]),
        contentBytes
      ));

      // Resources
      const res = new PdfDict();
      const fontRes = new PdfDict();
      const xobjRes = new PdfDict();
      const gsRes = new PdfDict();
      for (const [key, r] of page.resources) {
        if (r.kind === 'font') fontRes.set(key, ref(allFonts.get(r.obj)));
        else if (r.kind === 'image') xobjRes.set(key, ref(allImages.get(r.obj)));
        else gsRes.set(key, ref(r.obj));
      }
      if (fontRes.size) res.set('Font', fontRes);
      if (xobjRes.size) res.set('XObject', xobjRes);
      if (gsRes.size) res.set('ExtGState', gsRes);
      res.set('ProcSet', array([name('PDF'), name('Text'), name('ImageC')]));

      const pd = new PdfDict([
        ['Type', name('Page')],
        ['Parent', ref(this._pageTreeRef)],
        ['MediaBox', array([num(0), num(0), num(page.width), num(page.height)])],
        ['Resources', res],
        ['Contents', ref(page.contentsRef)],
      ]);
      if (page.rotate) pd.set('Rotate', num(page.rotate));
      if (page.annots.length) {
        const annotRefs = page.annots.map(a => {
          // Actions referenced by an annotation get their object number here.
          if (a.__action && a.__action.ref === null) {
            a.__action.ref = store.add(a.__action.toObject());
          }
          if (a.__action) a.set('A', ref(a.__action.ref));
          if (a.__ref === undefined) a.__ref = store.add(a);
          return ref(a.__ref);
        });
        pd.set('Annots', array(annotRefs));
      }
      page.ref = store.add(pd);
      pageRefs.push(page.ref);
    }

    // Fill in the page tree now that the kids are known.
    const pagesDict = new PdfDict([
      ['Type', name('Pages')],
      ['Kids', array(pageRefs.map(r => ref(r)))],
      ['Count', num(pageRefs.length)],
    ]);
    store.set(this._pageTreeRef, pagesDict);

    // --- outlines ---
    const outlinesRef = this.outlines.length ? this._buildOutlines(this.outlines, null) : null;

    // --- catalog ---
    const catalog = new PdfDict([
      ['Type', name('Catalog')],
      ['Pages', ref(this._pageTreeRef)],
    ]);
    if (outlinesRef !== null) catalog.set('Outlines', ref(outlinesRef));

    // /Names dictionary: the JavaScript name tree and the EmbeddedFiles tree.
    const docJs = this.scripts.filter(s => s.kind === 'docJs');
    if (docJs.length || this.embeddedFiles.length) {
      const nd = new PdfDict();
      if (docJs.length) {
        const pairs = [];
        for (const s of docJs) {
          s.ref = store.add(s.toActionObject());
          pairs.push(pdfString(s.scriptName || 'script' + (pairs.length / 2 + 1)));
          pairs.push(ref(s.ref));
        }
        nd.set('JavaScript', new PdfDict([['Names', array(pairs)]]));
      }
      if (this.embeddedFiles.length) {
        const pairs = [];
        for (const ef of this.embeddedFiles) {
          // The embedded stream keeps the payload verbatim: no compression, so
          // the recipient extracts exactly the bytes that were attached.
          const efStream = new PdfStream(
            new PdfDict([
              ['Type', name('EmbeddedFile')],
              ['Length', num(ef.data.length)],
              ...(ef.params ? [['Params', ef.params]] : []),
              ...(ef.subtype ? [['Subtype', pdfString(ef.subtype)]] : []),
            ]),
            ef.data
          );
          efStream.noCompress = true;
          ef.streamRef = store.add(efStream);
          const spec = new PdfDict([
            ['Type', name('Filespec')],
            ['F', pdfString(ef.filename)],
            ['UF', pdfString(ef.filename)],
            ['EF', new PdfDict([['F', ref(ef.streamRef)]])]
          ]);
          if (ef.description) spec.set('Desc', pdfString(ef.description));
          if (ef.mimeType) spec.set('Subtype', pdfString(ef.mimeType));
          ef.ref = store.add(spec);
          pairs.push(pdfString(ef.filename));
          pairs.push(ref(ef.ref));
        }
        nd.set('EmbeddedFiles', new PdfDict([['Names', array(pairs)]]));
      }
      catalog.set('Names', ref(store.add(nd)));
    }

    // /OpenAction — a script surface or a destination.
    const openAction = this.scripts.find(s => s.kind === 'openAction');
    if (openAction) {
      openAction.ref = store.add(openAction.toActionObject());
      catalog.set('OpenAction', ref(openAction.ref));
    }

    // /AA on the catalog.
    const catalogAA = this.scripts.filter(s => s.kind === 'catalogAA');
    if (catalogAA.length) {
      const aa = new PdfDict();
      for (const s of catalogAA) {
        s.ref = store.add(s.toActionObject());
        aa.set(s.event || 'WC', ref(s.ref));
      }
      catalog.set('AA', aa);
    }

    if (this.viewerPreferences) catalog.set('ViewerPreferences', this.viewerPreferences);

    this._catalogRef = store.add(catalog);
    return { store, catalogRef: this._catalogRef, pageTreeRef: this._pageTreeRef };
  }

  /** Build the outline tree, returning the /Outlines object number. */
  _buildOutlines(items, parentRef) {
    const store = this._store;
    const refs = [];
    for (const item of items) {
      const d = new PdfDict([
        ['Title', pdfString(item.title)],
        ...(parentRef !== null ? [['Parent', ref(parentRef)]] : []),
      ]);
      const n = store.add(d);
      item.ref = n;
      refs.push(n);
    }
    for (let i = 0; i < items.length; i++) {
      const d = store.get(items[i].ref);
      if (i > 0) d.set('Prev', ref(items[i - 1].ref));
      if (i < items.length - 1) d.set('Next', ref(items[i + 1].ref));
      if (items[i].children.length) {
        const childRef = this._buildOutlines(items[i].children, items[i].ref);
        d.set('First', ref(childRef));
        d.set('Last', ref(items[i].children[items[i].children.length - 1].ref));
        d.set('Count', num(items[i].children.length));
      }
      if (items[i].action) {
        if (items[i].action.ref === null) items[i].action.ref = store.add(items[i].action.toObject());
        d.set('A', ref(items[i].action.ref));
      }
      if (items[i].dest) d.set('Dest', items[i].dest);
    }
    const root = new PdfDict([
      ['Type', name('Outlines')],
      ['First', ref(refs[0])],
      ['Last', ref(refs[refs.length - 1])],
      ['Count', num(refs.length)],
    ]);
    return store.add(root);
  }

  /** The /Info dictionary contents. */
  infoObject() {
    const d = new PdfDict([
      ['Title', pdfString(this.title)],
      ['Creator', pdfString(this.creator)],
      ['Producer', pdfString(this.producer)],
    ]);
    if (this.author) d.set('Author', pdfString(this.author));
    if (this.subject) d.set('Subject', pdfString(this.subject));
    if (this.keywords) d.set('Keywords', pdfString(this.keywords));
    if (this.creationDate) {
      d.set('CreationDate', pdfString(pdfDate(this.creationDate)));
      d.set('ModDate', pdfString(pdfDate(this.creationDate)));
    }
    return d;
  }

  /**
   * Serialise the document to bytes.
   * Returns { bytes, store, catalogRef, infoRef, xrefOffset }.
   */
  async build(opts = {}) {
    const { ObjectStore, Writer, sha256 } = await import('./pdf-engine.js');
    this._store = new ObjectStore();
    const { store, catalogRef } = this.buildGraph();

    const infoRef = store.add(this.infoObject());
    const h = await sha256(enc.encode(this.title + '|' + this.author + '|' + this.pages.length));
    const id = [h.slice(0, 32), h.slice(0, 32)];

    const writer = new Writer(store, {
      xref: this.xref,
      objectStreams: this.objectStreams,
      compress: this.compress,
      version: this.version,
      root: catalogRef,
      info: infoRef,
      id,
    });
    const result = await writer.build();
    return { ...result, store, catalogRef, infoRef };
  }
}

/** Format a Date as a PDF date string. */
export function pdfDate(d) {
  const p = (v) => String(v).padStart(2, '0');
  return `D:${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}` +
    `${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
}
