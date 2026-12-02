# Verification methodology — how every CVE in this inventory was checked

**Run title:** PDF reader CVE landscape
**Date of run:** 2026-11-10
**Scope:** CVEs whose root cause lies inside a PDF *reader/rendering engine*, across the major implementations.

---

## 1. The problem this method solves

A CVE inventory compiled from memory is not an inventory. It is a list of plausible-looking identifiers. The only way a prior-art corpus earns the right to be called prior art is if **every entry resolves to a real record whose description actually matches the claim attached to it**.

The draft this work started from contained 54 entries. Verification found that **29 of the 54 failed on product attribution alone** — the CVE ID was real, but it described a completely different piece of software, or was a reserved ID that was never published at all. A further pass on the 25 survivors found that most also had the wrong vulnerability *class* and/or the wrong *component*.

Two failure modes were present, and they are worth naming because they are the standard way an LLM-generated CVE list goes wrong:

| Failure mode | Example from the draft | Reality |
|---|---|---|
| **ID drift** — a plausible CVE ID attached to a real vulnerability in the right product family, but a different ID | "CVE-2023-37270 — Foxit annotation UAF" | CVE-2023-37270 is **Piwigo** SQL injection |
| **Adjacency drift** — a CVE ID that *is* in the right vendor but a different product | "CVE-2023-26368 — Acrobat TrueType OOB write" | CVE-2023-26368 is **Adobe InCopy** OOB read |
| **Near-miss class** — right product and ID, wrong mechanism | "CVE-2022-27337 — Poppler OOB read in Hints::Hints" | It is a **logic error → DoS**, and the component (Hints::Hints) was right |

A third class matters for a thesis that wants to reason about *layers*: entries that name a component but whose root cause actually lives in a **bundled third-party codec**. PDFium's OpenJPEG and TIFF CVEs are the canonical case. These are real and worth counting, but they are not PDFium bugs, and conflating them inflates the apparent attack surface of the engine itself.

## 2. Sources of truth

Ranked by authority, used in this order:

1. **MITRE CVE List** (`https://cveawg.mitre.org/api/cve/CVE-XXXX-YYYY`) — the authoritative CNA record. Existence, description, affected products, version ranges. No rate limit. This is the source that *settles* whether an ID exists.
2. **NVD 2.0** (`https://services.nvd.nist.gov/rest/json/cves/2.0`) — adds CVSS scores/vectors, CWE, CPE configuration, and reference URLs. Public API without a key: 5 requests / 30 seconds, so all clients throttle to a 6.5 s interval.
3. **Vendor advisories** — Mozilla MFSA pages (`mozilla.org/en-US/security/advisories/`), Adobe APSB bulletins (`helpx.adobe.com/security/products/acrobat/apsb*.html`), Foxit security bulletins, Chromium/Chrome release blog posts. These are authoritative for *affected versions* and for the product-component split that the CNA records omit.
4. **GitHub Advisory Database / OSV** (`api.github.com/advisories`, `api.osv.dev/v1/query`) — needed because **a CVE ID can be published on GitHub months before it lands in NVD**. This is how CVE-2026-16633 was verified as real.
5. **CISA KEV catalog** (`cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json`) — the only reliable ground truth for "exploited in the wild." 1,773 entries; 33 tagged in the merged corpus, of which 25 are PDF-reader vulnerabilities; 9 in the curated inventory.
6. **ZDI published advisories** (`zerodayinitiative.com/advisories/published/<year>/`) — the highest-value source in this collection, because ZDI titles name the **exact vulnerable component** ("AcroForm Signature Use-After-Free", "JBIG2 File Parsing Out-Of-Bounds Read"). Component-level attribution is what makes differential analysis possible; CNA records frequently stop at "use-after-free in Acrobat".

## 3. The sweep

Two live sweeps were run, both on 2026-11-10:

- **NVD keyword + CPE sweep** — 20 keywords (`pdf.js`, `poppler`, `mupdf`, `foxit`, `acrobat`, `ghostscript`, `xpdf`, `pdfium`, `evince`, `sumatra`, `okular`, `jbig2`, `qpdf`, `pdf parser`, `pdf reader`, `wps office pdf`, `pdf javascript`, …) plus 9 CPE-name queries, with full pagination → **4,116 unique records**, of which 4,002 carry a usable CPE vendor/product.
- **ZDI sweep** — published-advisory tables for 2019–2026 → **1,430 unique CVEs** carrying component-level titles.

The two sweeps fail differently, and the difference is instructive:

- The NVD keyword sweep is *complete for descriptions* but **blind to recently-published CVEs** that carry no CPE match yet. It found almost no 2026 Adobe entries.
- The ZDI sweep is *complete for component attribution* but only covers the vendors ZDI researches, and its own publication date can lag the CVE date by up to a year.

Neither alone is sufficient. The merged corpus is what the inventory is built from.

## 4. Classification rules

**Product** — assigned from NVD CPE vendor/product pairs, normalised from `vendor/product` to `vendor:product`, with the ZDI title as a fallback signal. A downstream application that merely *uploads* PDFs (WordPress plugins, Moodle, XWiki macros, jsPDF) is excluded: the root cause is not in a reader engine.

**Engine-subject test** — an entry survives only if the engine is the *subject* of the record, not merely a trigger. Either the description opens with the engine name (`"Artifex Ghostscript through 10.01.2…"`, `"An issue was discovered in Xpdf 4.04…"`, `"In Poppler 22.07.0…"`) or it uses an explicit embedded construction (`"…in PDFium in Google Chrome…"`, `"…as used in Poppler…"`). This is what removed the false positives where a PDF was merely the delivery vehicle for a bug in some other product.

**Vulnerability class** — derived from the CNA description first, then overridden by the ZDI title when it is more specific (ZDI consistently distinguishes *use-after-free* from *double free*, and *out-of-bounds read* from *out-of-bounds write*, which CNA prose frequently flattens).

**Four-layer model** — each entry is tagged with the layer of the project's inventory model that it exercises:
- **Structural** — object/xref/stream/filter parsing, recursion, hint tables, linearisation
- **Payload** — embedded content: images, fonts, ICC profiles, attachments, 3D/U3D
- **Behavioural** — scripting and event machinery: JavaScript, `/OpenAction`, AcroForm, XFA, annotations, signatures
- **Reader Compatibility** — output and interop paths: printers, converters, sandbox/`-dSAFER` boundaries, command injection

## 5. Reproducing

All tools live in `tools/` (with their own `tools/README.md`) and all raw data in `cache/`, inside this notes directory.

```bash
python3 tools/fetch.py ids      # authoritative record for every drafted ID (NVD + MITRE fallback)
python3 tools/fetch.py sweep    # NVD keyword sweep
python3 tools/fetch_zdi.py      # ZDI published advisories -> cache/zdi_pdf.json
python3 tools/enrich_mitre.py   # NVD/MITRE metadata for ZDI-discovered CVEs
python3 tools/add_ghsa.py       # GitHub-Advisory-only CVEs
python3 tools/add_extra.py      # extra CVEs from the vendor-advisory scout passes
python3 tools/build_master.py   # merge -> cache/master_corpus.{json,tsv}
python3 tools/audit_draft.py    # product-level audit of the 54 drafted entries
python3 tools/audit_classes.py  # class/component audit of the survivors
python3 tools/curate.py         # final curated inventory -> cache/final_inventory.{json,tsv}
python3 tools/verify_repro.py   # asserts the deterministic steps are byte-identical
```

`mitre_dump.py <CVE-ID>...` prints the authoritative CNA record for ad-hoc checks. `check_links.py <report.md>` verifies every cited URL and writes the `.links.json` sidecar.

**Verification status of every artefact in `cache/`:** the `ids/` and `mitre/` directories hold verbatim API responses. `master_corpus.json` and `final_inventory.json` are derived by the scripts above and are **byte-identical on re-run** — `tools/verify_repro.py` asserts this by SHA-256 comparison of all four output files, and currently prints `REPRODUCIBLE`.

**Final counts:** 4,688 records in the merged master corpus; 147 in the curated inventory; 1,430 ZDI advisories harvested; 699 CVEs fetched through MITRE's CNA API; 1,773 KEV entries scanned (33 tagged in the master corpus, 9 in the curated inventory).

## 6. Known limits of this run

- The NVD public API without an API key is rate-limited to 5 req/30 s, so the CPE-name sweep (which would be more precise than keyword search) partially failed with HTTP 429. The keyword sweep covers the same ground more loosely; the gap is in *precision*, not *coverage*. Enrichment of ZDI-discovered CVEs was therefore done against MITRE's `cveawg` API, which has no published rate limit and carries the CNA `affected` product/version detail.
- ZDI does not research every engine. Ghostscript, Poppler, MuPDF and Xpdf entries in this corpus come almost entirely from NVD/MITRE and distro trackers, so they carry **less component-level detail** than the Adobe/Foxit/PDF-XChange entries. For those engines, the distro bug trackers (Debian Security Tracker, Ubuntu CVE pages, upstream bugzillas) are the better source and are the recommended next step.
- Adobe publishes no technical component attribution for Acrobat CVEs at all. Of 143 Acrobat CVEs in 2024–2026, component information was recoverable for only 22, and only via Cisco Talos advisories that NVD lists as references. **Any component-level statistic derived from Adobe bulletins alone measures Adobe's disclosure policy, not its vulnerability distribution.**
- `helpx.adobe.com` returns HTTP 403 to non-browser clients, so bulletin content was read from Internet Archive snapshots. The canonical Adobe URLs are cited in the reports because they are the correct citations for a reader with a browser; a link-check will show them returning 403, which is bot-blocking rather than a dead link.
- CVSS scores for very recent CVEs are frequently NVD's *primary* score, which is computed by NVD rather than the vendor; vendor-severity labels may differ. Adobe's own severity vocabulary is *Critical / Important / Moderate* and is not a CVSS re-bucketing — its "Critical" includes scores as low as 5.5. Where ZDI supplies its own CVSS (as in `cache/zdi_pdf.tsv`), that is the vendor's assessment.
- The MITRE records for the four forward-referenced 2026 IDs were fetched on 2026-11-10; CVE records continue to be added and re-scored, so the "not in NVD" status for a given ID is a statement about that date, not a permanent fact. CVE-2026-16633 in particular is published as a GitHub Advisory but has no CVE record yet, and will become citable as a CVE once MITRE publishes one.
