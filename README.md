# PDF Coroner's Table

An offline desktop app that **writes PDF files from scratch, layer by layer**,
and then reads them back to report what it finds.

It is the sibling of **ODT Coroner's Table**, which dissects OpenDocument
packages. The two share a skeleton and a way of thinking, and nothing else.
The ODT app reads a ZIP full of XML; this one builds and reads a file made of
numbered indirect objects, cross-reference tables and a trailer. The similarity
is stylistic. The engine is a different animal entirely.

```
                     ODT                          PDF
  ────────────────────────────────────────────────────────────────
  outer layer        ZIP package                 revisions → XREF
                     (entries, central dir)      (tables, streams, hybrid
                                                  /XRefStm, /Prev chain)

  inner layer        XML object graph            object graph
                     (elements, attributes)      (indirect objects, generations,
                                                  object streams)

  structure          content.xml, styles.xml     catalog / page tree / pages
                     META-INF/manifest.xml       content streams / fonts / images

  href check         xlink:href targets          actions
                                                  (GoToR, Launch, SubmitForm,
                                                  ImportData, external URIs)

  scripts check      Basic/, Scripts/            script surfaces
                     office:scripts              (doc JS name tree, /OpenAction,
                                                  /AA, field /AA, XFA)

  manifest check     META-INF/manifest.xml       trailer/catalog reconciliation
                     vs. the ZIP                  (orphans, unreferenced objects,
                                                  /Root//Info closure)

  objects check      embedded payloads           embedded files / attachments
                     Object N/, Pictures/         (/Names /EmbeddedFiles, /AF)
```

---

## What it does

**Authors.** `PdfDocument` is the authoring surface: pages, fonts, images,
links, actions, scripts, embedded files. It produces a plain object graph, and
the writer serialises that graph to bytes. Nothing is hidden — the author
controls the object numbering, the cross-reference form, the compression, the
trailer and the file identifier.

```js
import { PdfDocument } from './app/pdf-doc.js';

const doc = new PdfDocument({ title: "Coroner's Table", xref: 'stream' });
const page = doc.addPage({ size: 'A4' });
const helv = doc.font('Helvetica');
page.useFont(helv);
page.content.drawText('Inquests held under the Coroners Act 1987', {
  x: 56, y: 780, size: 9.5, font: helv.key, baseFont: 'Helvetica',
});

const uri = doc.action('uri', { uri: 'https://register.example.org/case' });
page.addLink([56, 770, 300, 785], uri);

const { bytes } = await doc.build();
```

**Reads.** `readPdf()` parses a PDF back: classic cross-reference tables,
cross-reference streams, the hybrid `/XRefStm` form, the `/Prev` chain of
incremental updates, object streams, and the usual stream filters. Objects are
resolved lazily, so a file with ten thousand objects does not cost ten
thousand parses to summarise.

**Checks.** The four ODT checks, pointed at the PDF's own surfaces. Each
returns a finding with the same four columns the ODT table has — check,
observed, result, analyzer — and the same vocabulary: `clean`, `flagged`,
`absent`, `unknown`.

| check | what it looks at |
|---|---|
| href check | every action: `/URI`, `/GoToR`, `/Launch`, `/SubmitForm`, `/ImportData` |
| scripts check | `/Names /JavaScript`, `/OpenAction`, `/AA` on the catalog, a page and a field, XFA |
| manifest check | `/Root`, `/Info`, `/Size`, orphan objects, dangling references |
| objects check | `/Names /EmbeddedFiles`, `/AF` on the catalog, pages and annotations |

---

## The engine

### Lineage

Four projects taught this engine how to be shaped. None of them is a PDF
*authoring* tool in the sense that matters here — they are drawing libraries
that happen to emit PDF — and none of them gives you the anatomy. They are
worth reading because each solved one problem well:

- **[gopdf](https://github.com/signintech/gopdf)** — the object model. A typed
  value tree (`PdfObj` with `PdfDictionary`, `PdfArray`, `PdfStream`) that the
  writer walks. `pdf-engine.js` follows it: the value model is explicit and
  the writer never invents structure the author did not ask for.
- **[maroto](https://github.com/johnfercher/maroto)** — the layering. A
  component sits on top of a core that knows nothing about components, and
  the core knows nothing about bytes. `pdf-doc.js` over `pdf-engine.js` is
  that relationship again.
- **[fpdf](https://github.com/go-pdf/fpdf)** — the page as a sequence of
  drawing operations. `pdf-content.js` is a page: you add operations, and
  they become a content stream.
- **[gpdf](https://github.com/gpdf-dev/gpdf)** — the discipline of a small,
  honest API surface with no hidden state.

What they all lack, and what this engine is for, is **editorial control over
the file's anatomy**. `gopdf` will write you a PDF. This will write you the
PDF you meant: the cross-reference form you chose, the object numbering you
assigned, the compression you decided on, the trailer you dictated.

### `app/pdf-engine.js` — the object model and the writer

The value model is explicit: `Name`, `Ref`, `PdfDict`, `PdfArray`,
`PdfString`, `PdfNumber`, `PdfBool`, `PdfNull`, `PdfStream`. The writer
serialises it three ways:

- **classic table** — `xref` + `trailer`, the format every reader understands.
- **cross-reference stream** — PDF 1.5+, `/Type /XRef` with `/W [1 4 2]`.
- **hybrid** — both at once, the trailer pointing at the stream through
  `/XRefStm`, as PDF 32000-1 §7.5.8.4 describes.

Object streams (`/Type /ObjStm`) pack dictionaries into containers. Because a
classic table cannot point inside a container, the hybrid form splits the
table into subsections and lets the stream carry what the table cannot.

Everything is deterministic. The same document model always serialises to the
same bytes; the file identifier is derived from the content, not from the
clock. That is what makes the byte-level tests meaningful.

### `app/pdf-content.js` — the content stream

A small graphics language: paths, fills and strokes, text, images, the
graphics state. Text is measured with the Standard-14 metrics in
`app/pdf-metrics.js`, so layout is exact without shipping a font program.

### `app/pdf-doc.js` — the document model

Pages, resources, actions, script surfaces, embedded files, outlines. This is
the layer an author works against.

### `app/pdf-reader.js` — the dissector

A tolerant parser. A malformed file should still yield whatever can be read,
because that is the point of a forensic tool.

### `app/pdf-checks.js` — the four checks

### `app/pdf-specimen.js` — the Coroner's Table

Specimen A is an ordinary coroner's table. Specimen B is the same table
carrying every surface the checks look for: a URI action, a `/Launch` action,
a document-level JavaScript name tree, an `/OpenAction`, a catalog `/AA`, and
an embedded file.

---

## Layout

```
main.js                    Electron main process: app:// protocol, network lockdown, menu, downloads
preload.js                 exposes one read-only save dialog to the page
app/
  pdf-coroners-table.dc.html  the page: the component, its template and its logic
  pdf-engine.js            the object model and the writer
  pdf-content.js           content stream construction and text layout
  pdf-doc.js               the document model
  pdf-reader.js            the parser
  pdf-checks.js            the four checks
  pdf-specimen.js          the Coroner's Table specimen
  pdf-metrics.js           Standard-14 metrics and WinAnsi encoding (generated)
  support.js               the dc runtime
  resource-map.js          the CDN → local map (generated)
  vendor/                  React, ReactDOM, Babel
  fonts/                   IBM Plex Sans and Mono
test/                      the tests: node:test
scripts/                   vendor.mjs, make-dist.mjs
packaging/                 launcher, desktop entry, icon
```

## Develop

```sh
npm install
npm run vendor      # only needed after changing versions of React/Babel/fonts
npm start           # run the app
npm test            # the engine tests (node:test)
npm run smoke       # headless check: engine ready, fonts load, a real document is
                    # authored and dissected, egress is refused
```

The smoke test needs a display. On a headless machine:

```sh
PDF_SMOKE=1 electron --no-sandbox --ozone-platform=headless --disable-gpu .
```

`PDF_SCREENSHOT=/tmp/shot.png` writes a capture. `PDF_OFFSCREEN=1` renders
offscreen, which is not bound by the virtual display's size and so can be as
large as `PDF_WINDOW_W` × `PDF_WINDOW_H`.

## Offline guarantees

- Pages load only from `app://bundle/`. The protocol handler refuses path
  traversal.
- The session cancels every request that is not `app://`, `blob:` or `data:`,
  and logs it.
- `Content-Security-Policy` is set on every response.
- All permission requests are denied. `window.open`, navigation away from the
  app and `<webview>` are refused.
- Chromium's background networking is disabled.
- A fixed proxy on the discard port and a resolver rule that fails every
  lookup catch browser-process requests that never pass through `webRequest`.
- Downloads go through a native save dialog. Nothing is written without a
  choice from the user.

`npm run smoke` proves it: it asks the page and the main process to reach
`https://example.com` and fails unless both are refused. It runs on a fresh
temporary profile and also fails if a spellcheck dictionary appears in it,
which would mean a request left without passing the session filter.

## Correctness

The engine's output is checked against real PDF tools, not just against
itself:

```sh
qpdf --check out.pdf      # structural check
pdftotext out.pdf -       # text extraction
gs -o /dev/null -sDEVICE=nullpage out.pdf
```

All three accept the output in every cross-reference mode, with and without
object streams.

## Arch Linux

Install Electron from the official repos, then build the package:

```sh
sudo pacman -S electron nodejs npm
npm install
npm run dist
cd dist && makepkg -si
```

`makepkg` installs to `/usr/lib/pdf-coroners-table`, with a launcher at
`/usr/bin/pdf-coroners-table` and a desktop entry. The launcher uses the
system `electron`.

---

## On the name

The ODT Coroner's Table dissects a package so a coroner can see what is
inside a document that reached them. A PDF needs the same courtesy: a file
that lands on your desk may carry actions that reach outside it, script that
runs on open, and attachments you were not told about. This app shows you
those surfaces — and, because it also writes PDFs, it can show you exactly
what it put there.

PDF Dawgs.
