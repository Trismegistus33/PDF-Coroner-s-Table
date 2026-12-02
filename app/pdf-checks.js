// pdf-checks.js — the four checks, translated from ODT to PDF.
//
// The ODT dissector runs four checks over an OpenDocument package:
//
//   href check     -> links and references that reach outside the package
//   scripts check  -> macro code and event listeners that run on open
//   manifest check -> the package manifest vs. what is actually in the ZIP
//   objects check  -> embedded payloads: executables, macros, subdocuments
//
// The PDF has the same four concerns, with the same names, pointed at the
// PDF's own surfaces:
//
//   href check     -> ACTIONS: URI, GoToR, Launch, SubmitForm, ImportData
//   scripts check  -> SCRIPT SURFACES: /Names /JavaScript, /OpenAction, /AA
//                     on the catalog, page and field, XFA
//   manifest check -> trailer/catalog reconciliation: orphans, unreferenced
//                     objects, /Root and /Info closure
//   objects check  -> EMBEDDED FILES: /Names /EmbeddedFiles, /Filespec, /EF
//
// Each check returns findings with the same four columns the ODT table has:
// check, observed, result, analyzer. Results are:
//   clean    - the surface was examined and nothing concerning was found
//   flagged  - something was found that deserves attention
//   absent   - the surface does not exist in this document
//   unknown  - the surface exists but the analyzer could not fully read it
//
// The 'analyzer' column says which implementation produced the row, which is
// how the ODT app distinguishes 'implemented' from 'partial' from 'none'.

import { PdfDict, PdfArray, PdfStream, PdfString, PdfNumber, PdfBool, Name, Ref } from './pdf-engine.js';

export const CHECK_NAMES = ['href check', 'scripts check', 'manifest check', 'objects check'];

const RESULT_COLOURS = {
  clean: '#3fbf8f',
  flagged: '#e05561',
  absent: '#666e78',
  unknown: '#e0a33e',
  partial: '#e0a33e',
};

/* ------------------------------------------------------------- utilities */

function dictGet(d, key) {
  if (!(d instanceof PdfDict)) return undefined;
  return d.get(key);
}

function strValue(v) {
  if (v instanceof PdfString) return v.text;
  if (v instanceof Name) return '/' + v.value;
  if (v instanceof PdfNumber) return String(v.value);
  if (v instanceof PdfBool) return v.value ? 'true' : 'false';
  return undefined;
}

/** Resolve a value that may be an indirect reference. */
function resolve(doc, v) {
  if (v instanceof Ref) return doc.get(v.num);
  return v;
}

/** Walk a name tree, yielding [key, value] pairs. */
function walkNameTree(doc, node, out = [], depth = 0) {
  if (depth > 32) return out;
  const d = resolve(doc, node);
  if (!(d instanceof PdfDict)) return out;
  const names = dictGet(d, 'Names');
  if (names instanceof PdfArray) {
    for (let i = 0; i + 1 < names.items.length; i += 2) {
      out.push([strValue(names.items[i]), names.items[i + 1]]);
    }
  }
  const kids = dictGet(d, 'Kids');
  if (kids instanceof PdfArray) {
    for (const kid of kids.items) walkNameTree(doc, kid, out, depth + 1);
  }
  return out;
}

/* --------------------------------------------------------- the checks */

/**
 * href check -> ACTIONS.
 *
 * Every action in the document is collected and classified. The ones that
 * reach outside the file — a URI, a remote destination, a launched file, a
 * form submission — are the findings.
 */
export function checkActions(doc) {
  const findings = [];
  const actions = [];
  const seen = new Set();

  const collect = (value, where, depth = 0) => {
    if (depth > 24 || value === undefined || value === null) return;
    if (value instanceof Ref) {
      if (seen.has(value.num)) return;
      seen.add(value.num);
      const resolved = doc.get(value.num);
      collect(resolved, `${where} (obj ${value.num})`, depth + 1);
      return;
    }
    if (!(value instanceof PdfDict)) return;
    const s = dictGet(value, 'S');
    const kind = s instanceof Name ? s.value : undefined;
    if (!kind) return;
    actions.push({ kind, dict: value, where });
    // Recurse into the action's own nested actions.
    for (const key of ['Next', 'A']) {
      const nested = dictGet(value, key);
      if (nested) collect(nested, `${where} -> ${key}`, depth + 1);
    }
  };

  // Catalog /OpenAction
  const cat = doc.catalog();
  if (cat) {
    collect(dictGet(cat, 'OpenAction'), '/OpenAction');
    // /AA on the catalog
    const aa = dictGet(cat, 'AA');
    if (aa instanceof PdfDict) {
      for (const [event, action] of aa.map) collect(action, `/AA/${event}`);
    }
  }

  // Page /AA and annotations
  const pages = doc.pages();
  pages.forEach((page, i) => {
    const paa = dictGet(page, 'AA');
    if (paa instanceof PdfDict) {
      for (const [event, action] of paa.map) collect(action, `page ${i + 1} /AA/${event}`);
    }
    const annots = dictGet(page, 'Annots');
    if (annots instanceof PdfArray) {
      annots.items.forEach((a, j) => {
        const ad = resolve(doc, a);
        if (!(ad instanceof PdfDict)) return;
        collect(dictGet(ad, 'A'), `page ${i + 1} annot ${j + 1} /A`);
        const aaa = dictGet(ad, 'AA');
        if (aaa instanceof PdfDict) {
          for (const [event, action] of aaa.map) collect(action, `page ${i + 1} annot ${j + 1} /AA/${event}`);
        }
      });
    }
  });

  // AcroForm fields
  const acro = cat ? dictGet(cat, 'AcroForm') : undefined;
  const acroDict = resolve(doc, acro);
  if (acroDict instanceof PdfDict) {
    const fields = dictGet(acroDict, 'Fields');
    if (fields instanceof PdfArray) {
      fields.items.forEach((f, i) => {
        const fd = resolve(doc, f);
        if (!(fd instanceof PdfDict)) return;
        collect(dictGet(fd, 'A'), `field ${i + 1} /A`);
        const faa = dictGet(fd, 'AA');
        if (faa instanceof PdfDict) {
          for (const [event, action] of faa.map) collect(action, `field ${i + 1} /AA/${event}`);
        }
      });
    }
  }

  // Classify.
  const external = actions.filter(a => {
    switch (a.kind) {
      case 'URI': case 'GoToR': case 'Launch':
      case 'SubmitForm': case 'ImportData': case 'Movie':
        return true;
      default:
        return false;
    }
  });

  const uris = actions.filter(a => a.kind === 'URI');
  const uriList = uris.map(a => {
    const u = strValue(dictGet(a.dict, 'URI')) || '';
    return u;
  });

  const observed = external.length
    ? `${external.length} action(s) reach outside the document: ` +
      external.slice(0, 4).map(a => {
        const target = strValue(dictGet(a.dict, 'URI')) || strValue(dictGet(a.dict, 'F')) || '';
        return `/${a.kind}${target ? ' ' + target : ''}`;
      }).join(', ') + (external.length > 4 ? ', …' : '')
    : 'no external actions found';

  findings.push({
    check: 'href check',
    observed,
    result: external.length ? 'flagged' : 'clean',
    analyzer: 'implemented',
    evidence: external.map(a => {
      const target = strValue(dictGet(a.dict, 'URI')) || strValue(dictGet(a.dict, 'F')) || '';
      return `${a.where}: /${a.kind}${target ? ' -> ' + target : ''}`;
    }).concat(uriList.length ? [`${uriList.length} URI action(s) total`] : []),
    source: 'checkActions() — traverses /OpenAction, /AA, annotation /A, field /A',
  });

  return { findings, actions };
}

/**
 * scripts check -> SCRIPT SURFACES.
 *
 * JavaScript in a PDF runs in more places than the ODT suite's macros do:
 * a document-level name tree, an /OpenAction, /AA on the catalog, a page or
 * a field, and inside XFA. All of them are collected.
 */
export function checkScripts(doc) {
  const findings = [];
  const surfaces = [];
  const cat = doc.catalog();

  // /Names /JavaScript
  const names = cat ? resolve(doc, dictGet(cat, 'Names')) : undefined;
  if (names instanceof PdfDict) {
    const jsTree = dictGet(names, 'JavaScript');
    if (jsTree) {
      for (const [key, value] of walkNameTree(doc, jsTree)) {
        const ad = resolve(doc, value);
        const code = ad instanceof PdfDict ? strValue(dictGet(ad, 'JS')) : undefined;
        surfaces.push({
          kind: 'docJs', label: key, where: '/Names /JavaScript',
          code: code || '', bytes: code ? code.length : 0,
        });
      }
    }
  }

  // /OpenAction with a JavaScript subtype
  if (cat) {
    const oa = resolve(doc, dictGet(cat, 'OpenAction'));
    if (oa instanceof PdfDict) {
      const s = dictGet(oa, 'S');
      if (s instanceof Name && s.value === 'JavaScript') {
        const code = strValue(dictGet(oa, 'JS')) || '';
        surfaces.push({ kind: 'openAction', label: 'OpenAction', where: '/OpenAction', code, bytes: code.length });
      }
    }
    // /AA on the catalog
    const aa = dictGet(cat, 'AA');
    if (aa instanceof PdfDict) {
      for (const [event, action] of aa.map) {
        const ad = resolve(doc, action);
        if (!(ad instanceof PdfDict)) continue;
        const s = dictGet(ad, 'S');
        if (s instanceof Name && s.value === 'JavaScript') {
          const code = strValue(dictGet(ad, 'JS')) || '';
          surfaces.push({ kind: 'catalogAA', label: event, where: `/AA/${event}`, code, bytes: code.length });
        }
      }
    }
  }

  // /AA on pages and fields
  const pages = doc.pages();
  pages.forEach((page, i) => {
    const paa = dictGet(page, 'AA');
    if (!(paa instanceof PdfDict)) return;
    for (const [event, action] of paa.map) {
      const ad = resolve(doc, action);
      if (!(ad instanceof PdfDict)) continue;
      const s = dictGet(ad, 'S');
      if (s instanceof Name && s.value === 'JavaScript') {
        const code = strValue(dictGet(ad, 'JS')) || '';
        surfaces.push({ kind: 'pageAA', label: `page ${i + 1} ${event}`, where: `page ${i + 1} /AA/${event}`, code, bytes: code.length });
      }
    }
  });

  const acro = cat ? resolve(doc, dictGet(cat, 'AcroForm')) : undefined;
  if (acro instanceof PdfDict) {
    const fields = dictGet(acroDictOf(acro), 'Fields');
    if (fields instanceof PdfArray) {
      fields.items.forEach((f, i) => {
        const fd = resolve(doc, f);
        if (!(fd instanceof PdfDict)) return;
        const faa = dictGet(fd, 'AA');
        if (!(faa instanceof PdfDict)) return;
        for (const [event, action] of faa.map) {
          const ad = resolve(doc, action);
          if (!(ad instanceof PdfDict)) continue;
          const s = dictGet(ad, 'S');
          if (s instanceof Name && s.value === 'JavaScript') {
            const code = strValue(dictGet(ad, 'JS')) || '';
            surfaces.push({ kind: 'fieldAA', label: `field ${i + 1} ${event}`, where: `field ${i + 1} /AA/${event}`, code, bytes: code.length });
          }
        }
      });
    }
  }

  // XFA: an XFA form is a packet of XML that can carry script.
  let xfa = null;
  if (acro instanceof PdfDict) {
    const xfaRef = dictGet(acro, 'XFA');
    if (xfaRef) {
      const arr = resolve(doc, xfaRef);
      const packets = arr instanceof PdfArray ? arr.items : [xfaRef];
      const names = [];
      for (const p of packets) {
        const pd = resolve(doc, p);
        if (pd instanceof PdfStream) {
          const nm = strValue(dictGet(pd.dict, 'Name'));
          names.push(nm || 'packet');
        }
      }
      xfa = names;
      if (names.length) {
        surfaces.push({
          kind: 'xfaJs', label: 'XFA', where: '/AcroForm /XFA',
          code: '', bytes: 0, xfaPackets: names,
        });
      }
    }
  }

  const scriptCount = surfaces.filter(s => s.kind !== 'xfaJs').length;
  const observed = scriptCount
    ? `${scriptCount} script surface(s): ${surfaces.map(s => s.label).join(', ')}`
    : (xfa ? 'XFA form present, no JavaScript action found' : 'no script surfaces found');

  findings.push({
    check: 'scripts check',
    observed,
    result: scriptCount ? 'flagged' : (xfa ? 'unknown' : 'clean'),
    analyzer: 'implemented',
    evidence: surfaces.map(s =>
      s.kind === 'xfaJs'
        ? `XFA form: ${(s.xfaPackets || []).join(', ')}`
        : `${s.where}: ${s.bytes} byte(s) of JavaScript — ${preview(s.code)}`),
    source: 'checkScripts() — /Names /JavaScript, /OpenAction, /AA on catalog/page/field, XFA',
  });

  return { findings, surfaces };
}

function acroDictOf(acro) { return acro; }

function preview(code) {
  const t = String(code).replace(/\s+/g, ' ').trim();
  if (!t) return '(empty)';
  return t.length > 90 ? t.slice(0, 89) + '…' : t;
}

/**
 * manifest check -> trailer/catalog reconciliation.
 *
 * The PDF's manifest is its trailer plus the cross-reference table. This
 * check reconciles them:
 *
 *   - is /Root present and does it resolve to a catalog?
 *   - is /Info present and does it resolve?
 *   - does /Size match the highest object number?
 *   - are there objects in the file that nothing references? (orphans)
 *   - are there referenced objects that are not in the file? (dangling)
 */
export function checkManifest(doc) {
  const findings = [];
  const evidence = [];

  const root = doc.trailer.get('Root');
  const info = doc.trailer.get('Info');
  const sizeVal = doc.trailer.get('Size');

  let catalog = null;
  if (root instanceof Ref) {
    catalog = doc.get(root.num);
    if (!(catalog instanceof PdfDict)) {
      evidence.push(`/Root ${root.num} 0 R does not resolve to a dictionary`);
    } else {
      const t = dictGet(catalog, 'Type');
      if (!(t instanceof Name) || t.value !== 'Catalog') {
        evidence.push(`/Root ${root.num} 0 R is not a /Catalog`);
      }
    }
  } else {
    evidence.push('trailer has no /Root');
  }

  if (info instanceof Ref) {
    const i = doc.get(info.num);
    if (!(i instanceof PdfDict)) evidence.push(`/Info ${info.num} 0 R does not resolve`);
  }

  // Object numbering and /Size.
  const nums = doc.allObjectNumbers();
  const highest = nums.length ? nums[nums.length - 1] : 0;
  if (typeof sizeVal?.value === 'number' && sizeVal.value !== highest + 1) {
    evidence.push(`/Size is ${sizeVal.value} but the highest object number is ${highest}`);
  }

  // Reachability from /Root and /Info.
  const reachable = new Set();
  const queue = [];
  const push = v => { if (v instanceof Ref && !reachable.has(v.num)) { reachable.add(v.num); queue.push(v.num); } };
  if (root instanceof Ref) push(root);
  if (info instanceof Ref) push(info);

  const follow = (value, depth) => {
    if (depth > 64 || value === null || value === undefined) return;
    if (value instanceof Ref) { push(value); return; }
    if (value instanceof PdfDict) {
      for (const [, v] of value.map) follow(v, depth + 1);
      return;
    }
    if (value instanceof PdfArray) {
      for (const v of value.items) follow(v, depth + 1);
    }
  };

  while (queue.length) {
    const n = queue.shift();
    const v = doc.get(n);
    if (v === undefined) continue;
    if (v instanceof PdfDict) {
      for (const [, child] of v.map) follow(child, 0);
    } else if (v instanceof PdfArray) {
      for (const child of v.items) follow(child, 0);
    }
  }

  // Orphans: in the file, referenced by nothing.
  const orphans = nums.filter(n => !reachable.has(n) && n !== 0);
  // Dangling: referenced but not in the file.
  const dangling = [...reachable].filter(n => !doc.xref.has(n));

  if (orphans.length) {
    evidence.push(`${orphans.length} unreferenced object(s): ${orphans.slice(0, 12).join(', ')}${orphans.length > 12 ? ', …' : ''}`);
  }
  if (dangling.length) {
    evidence.push(`${dangling.length} referenced object(s) missing from the cross-reference: ${dangling.slice(0, 12).join(', ')}`);
  }

  const problems = [];
  if (!(root instanceof Ref)) problems.push('no /Root');
  if (!catalog) problems.push('/Root does not resolve');
  if (orphans.length) problems.push(`${orphans.length} orphan(s)`);
  if (dangling.length) problems.push(`${dangling.length} dangling reference(s)`);
  if (typeof sizeVal?.value === 'number' && sizeVal.value !== highest + 1) problems.push('/Size mismatch');

  findings.push({
    check: 'manifest check',
    observed: problems.length
      ? problems.join('; ')
      : `trailer and catalog agree: ${nums.length} object(s), all reachable`,
    result: problems.length ? 'flagged' : 'clean',
    analyzer: 'implemented',
    evidence: evidence.length ? evidence : [
      `/Root -> ${root instanceof Ref ? root.num + ' 0 R' : 'absent'}`,
      `/Info -> ${info instanceof Ref ? info.num + ' 0 R' : 'absent'}`,
      `/Size ${sizeVal?.value ?? '—'} vs highest object ${highest}`,
      `${reachable.size} object(s) reachable from /Root and /Info`,
    ],
    source: 'checkManifest() — trailer, /Root, /Info, /Size, reachability sweep',
  });

  return { findings, orphans, dangling, reachable };
}

/**
 * objects check -> EMBEDDED FILES.
 *
 * A PDF can carry files inside it: the /Names /EmbeddedFiles tree, and the
 * newer /AF associated-files mechanism on pages and annotations. Each
 * embedded file is reported with its size and its type.
 */
export function checkObjects(doc) {
  const findings = [];
  const embedded = [];
  const cat = doc.catalog();

  // /Names /EmbeddedFiles
  const names = cat ? resolve(doc, dictGet(cat, 'Names')) : undefined;
  if (names instanceof PdfDict) {
    const tree = dictGet(names, 'EmbeddedFiles');
    if (tree) {
      for (const [filename, value] of walkNameTree(doc, tree)) {
        const spec = resolve(doc, value);
        if (!(spec instanceof PdfDict)) continue;
        const ef = dictGet(spec, 'EF');
        const streams = ef instanceof PdfDict ? ef : null;
        let bytes = 0;
        let subtype = strValue(dictGet(spec, 'Subtype'));
        if (streams) {
          for (const [, s] of streams.map) {
            const sd = resolve(doc, s);
            if (sd instanceof PdfStream) {
              bytes += sd.bytes.length;
              if (!subtype) subtype = strValue(dictGet(sd.dict, 'Subtype'));
            }
          }
        }
        embedded.push({
          filename, bytes, subtype,
          desc: strValue(dictGet(spec, 'Desc')) || '',
          where: '/Names /EmbeddedFiles',
        });
      }
    }
  }

  // /AF (associated files) on the catalog, pages and annotations.
  const scanAf = (dict, where) => {
    const af = dictGet(dict, 'AF');
    if (!(af instanceof PdfArray)) return;
    for (const item of af.items) {
      const spec = resolve(doc, item);
      if (!(spec instanceof PdfDict)) continue;
      const ef = dictGet(spec, 'EF');
      let bytes = 0;
      if (ef instanceof PdfDict) {
        for (const [, s] of ef.map) {
          const sd = resolve(doc, s);
          if (sd instanceof PdfStream) bytes += sd.bytes.length;
        }
      }
      embedded.push({
        filename: strValue(dictGet(spec, 'UF')) || strValue(dictGet(spec, 'F')) || '(unnamed)',
        bytes, subtype: strValue(dictGet(spec, 'Subtype')), desc: '', where,
      });
    }
  };
  if (cat) scanAf(cat, '/AF');
  doc.pages().forEach((p, i) => {
    scanAf(p, `page ${i + 1} /AF`);
    const annots = dictGet(p, 'Annots');
    if (annots instanceof PdfArray) {
      annots.items.forEach((a, j) => {
        const ad = resolve(doc, a);
        if (ad instanceof PdfDict) scanAf(ad, `page ${i + 1} annot ${j + 1} /AF`);
      });
    }
  });

  const totalBytes = embedded.reduce((a, e) => a + e.bytes, 0);

  findings.push({
    check: 'objects check',
    observed: embedded.length
      ? `${embedded.length} embedded file(s), ${totalBytes} byte(s) total: ${embedded.map(e => e.filename).join(', ')}`
      : 'no embedded files',
    result: embedded.length ? 'flagged' : 'clean',
    analyzer: 'implemented',
    evidence: embedded.map(e =>
      `${e.where}: ${e.filename} — ${e.bytes} byte(s)${e.subtype ? ', ' + e.subtype : ''}${e.desc ? ', ' + e.desc : ''}`),
    source: 'checkObjects() — /Names /EmbeddedFiles, /AF on catalog, pages, annotations',
  });

  return { findings, embedded };
}

/* --------------------------------------------------------- the summary */

/**
 * Run all four checks. Returns the findings plus the facts the UI needs.
 */
export function runChecks(doc) {
  const started = Date.now();
  const a = checkActions(doc);
  const s = checkScripts(doc);
  const m = checkManifest(doc);
  const o = checkObjects(doc);

  const findings = [...a.findings, ...s.findings, ...m.findings, ...o.findings];

  return {
    findings,
    actions: a.actions,
    scriptSurfaces: s.surfaces,
    orphans: m.orphans,
    dangling: m.dangling,
    embedded: o.embedded,
    pages: doc.pages().length,
    objects: doc.allObjectNumbers().length,
    revisions: doc.revisions.length,
    elapsed: Date.now() - started,
  };
}

export { RESULT_COLOURS };
