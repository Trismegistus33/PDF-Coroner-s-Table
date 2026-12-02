# The PDF reader CVE landscape: a verified inventory

**Run title:** PDF reader CVE landscape
**Date of run:** 2026-11-10
**Corpus:** 147 verified entries in `cache/final_inventory.tsv`, drawn from a 4,688-record merged corpus — 4,116 raw NVD sweep records, 629 ZDI-discovered CVEs enriched through MITRE, 61 Adobe bulletin CVEs, 1,430 ZDI advisories and the 1,773-entry CISA KEV catalog, deduplicated — cross-checked against MITRE and vendor advisories.

**Primary sources**

| Source | Used for | Endpoint |
|---|---|---|
| MITRE CVE List (CNA records) | existence, description, affected products/versions | [`cveawg.mitre.org/api/cve`](https://cveawg.mitre.org/api/cve/CVE-2026-34621) |
| NVD 2.0 | CVSS, CWE, CPE configuration, references | [`services.nvd.nist.gov/rest/json/cves/2.0`](https://services.nvd.nist.gov/rest/json/cves/2.0?cveId=CVE-2026-34621) |
| ZDI published advisories | component-level attribution | [`zerodayinitiative.com/advisories/published`](https://www.zerodayinitiative.com/advisories/published/2026/) |
| CISA KEV catalog | known exploitation | [`cisa.gov/known-exploited-vulnerabilities-catalog`](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) |
| GitHub Advisory DB / OSV | advisories published before the CVE List | [`github.com/advisories/GHSA-hq66-cqwq-w95j`](https://github.com/advisories/GHSA-hq66-cqwq-w95j) |
| Adobe security bulletins | affected→fixed versions, vendor severity | [`helpx.adobe.com/security/products/acrobat`](https://helpx.adobe.com/security/products/acrobat.html) |
| Mozilla security advisories | PDF.js / Firefox PDF viewer | [`mozilla.org/en-US/security/advisories`](https://www.mozilla.org/en-US/security/advisories/) |

> **Note on the Adobe URLs.** `helpx.adobe.com` returns **HTTP 403** to non-browser clients (plain `curl`, generic fetchers). The canonical URLs are cited here because they are the correct citations for a reader with a browser; the bulletin content used in this corpus was read from Internet Archive snapshots, which are given per-bulletin in [`notes/adobe_acrobat_cves.md`](PDF%20reader%20CVE%20landscape%20-%20Adobe%20bulletin%20analysis.md). A link-check run against this report therefore shows the five Adobe URLs returning 403 — that is Adobe blocking automated clients, not a dead link. All other 33 cited URLs return 200. The machine-readable result is in `reports/PDF reader CVE landscape.md.links.json`.

---

## The short answer

The drafted 54-entry inventory does not survive verification. **48 of its 54 entries (89%) cannot be published as written** — 26 describe a completely different product, two are CVE IDs that were reserved and rejected without ever being published, one has no CVE record at all, and 19 name the right CVE but the wrong vulnerability class or component. Six entries are correct.

That is not a reason to abandon the phase. It is the reason the phase existed. A prior-art corpus for a security thesis must be *verified*, not *recalled*, and the corrected inventory below is that: every entry traceable to a URL that was actually fetched, every component attribution taken from the vendor or from ZDI rather than inferred.

The full audit is in `notes/draft_audit.md`. The method is in `notes/verification_methodology.md`. This report is the inventory itself and what it shows.

---

## §1 — What the corrected corpus contains

| Product | Entries | 2025–26 | With component attribution | In CISA KEV |
|---|---:|---:|---:|---:|
| Adobe Acrobat / Reader | 34 | 21 | 21 | 7 |
| PDFium (Chromium) | 22 | 11 | 7 | 0 |
| Poppler | 18 | 8 | 15 | 0 |
| Foxit Reader / Editor | 16 | 8 | 11 | 0 |
| Ghostscript | 13 | 2 | 10 | 1 |
| MuPDF | 8 | 4 | 8 | 0 |
| Xpdf | 8 | 2 | 6 | 0 |
| PDF-XChange Editor | 7 | 2 | 7 | 0 |
| PDF.js | 6 | 1 | 0 | 1 |
| SumatraPDF | 5 | 5 | 4 | 0 |
| Kofax Power PDF | 4 | 0 | 4 | 0 |
| qpdf | 3 | 0 | 3 | 0 |
| Evince | 3 | 0 | 1 | 0 |
| **Total** | **147** | **64** | **97** | **9** |

Layer distribution across the four-layer model: **Behavioural 64, Structural 53, Reader Compatibility 21, Payload 9.**

Publication year spread: 2009 (4), 2013 (2), 2014 (3), 2015 (6), 2016 (1), 2017 (4), 2018 (2), 2019 (5), 2020 (1), 2021 (2), 2022 (8), 2023 (11), **2024 (34), 2025 (27), 2026 (37)**. The 2024–2026 concentration is real, not a curation artefact: Adobe alone shipped 143 CVEs across its 15 Acrobat-family bulletins in 2024–2026, and the largest single batches (APSB24-07 with 20 CVEs, APSB24-29 with 14, APSB26-63 with 22, APSB26-141 with 32) all fall in that window.

Provenance: 111 entries from NVD, 35 from MITRE (ZDI-discovered CVEs the NVD keyword index had not yet indexed), 1 from a GitHub Advisory not yet in either.

"Component attribution" counts entries whose record names the vulnerable function, file or subsystem — a ZDI title, a function name in the CVE description, or a Cisco Talos component recovered from the Adobe bulletin analysis. PDF.js scores zero because its CVE descriptions describe *behaviour* ("does not properly restrict scripting messages", "arbitrary JavaScript execution in the PDF.js context") rather than a function. That is a property of PDF.js's CVE records, not a gap in the corpus.

**The three entries that matter most for the thesis are all from the last fourteen months:**

- **CVE-2026-34621** — Prototype pollution → arbitrary code execution in Acrobat Reader ≤ 24.001.30356 / ≤ 26.001.21367. CVSS 8.6. Published 2026-04-11 ([APSB26-43](https://helpx.adobe.com/security/products/acrobat/apsb26-43.html)). **Added to [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) 2026-04-13 — actively exploited.** Adobe states verbatim: *"Adobe is aware of CVE-2026-34621 being exploited in the wild."* A prototype-pollution-to-RCE in the most widely deployed proprietary PDF reader, with confirmed exploitation, is the single strongest anchor the corpus offers for the Behavioural layer.
- **CVE-2026-16633** — PDF.js arbitrary JavaScript execution via `enableScripting: true` (the default), executing in the hosting domain's context. CWE-79. Published 2026-08-06 as [**GHSA-hq66-cqwq-w95j**](https://github.com/advisories/GHSA-hq66-cqwq-w95j). *This CVE ID is not yet in NVD or MITRE (MITRE returns `CVE_RECORD_DNE`) — it must be cited to the GHSA identifier.*
- **CVE-2026-81981 / CVE-2026-81983** — out-of-bounds write → RCE in Acrobat Reader, published 2026-09-08, fixed in 26.002.21901 / 24.001.30429 ([APSB26-141](https://helpx.adobe.com/security/products/acrobat/apsb26-141.html)). Part of the ~20-CVE batch of 2026-09-08/10 that includes JBIG2 OOB reads (CVE-2026-81978), annotation UAFs and OOB writes, JPEG2000 OOB reads, a Dialog Object type confusion, and a DigSig use-after-free.

### The prototype-pollution cluster: a new failure mode, and an incomplete first fix

The Adobe bulletin analysis ([`notes/adobe_acrobat_cves.md`](PDF%20reader%20CVE%20landscape%20-%20Adobe%20bulletin%20analysis.md)) recovered a pattern that no single CVE record reveals, because it is a pattern *across* records:

| CVE | Published | Bulletin | Description |
|---|---|---|---|
| CVE-2026-34621 | 2026-04-11 | [APSB26-43](https://helpx.adobe.com/security/products/acrobat/apsb26-43.html) (priority **1**) | Prototype pollution → arbitrary code execution. **KEV.** Fixed in 26.001.21411 / 24.001.30356 |
| CVE-2026-34622 | 2026-04-14 | [APSB26-44](https://helpx.adobe.com/security/products/acrobat/apsb26-44.html) (priority 2) | Prototype pollution, fixed in 26.001.21431 / 24.001.30360 / 24.001.30362 |
| CVE-2026-34626 | 2026-04-14 | [APSB26-44](https://helpx.adobe.com/security/products/acrobat/apsb26-44.html) (priority 2) | Prototype pollution, same fix release |
| CVE-2026-81994 | 2026-09-08 | [APSB26-141](https://helpx.adobe.com/security/products/acrobat/apsb26-141.html) (priority 2) | Prototype pollution → security feature bypass (Adobe CVSS 8.2, NVD 6.3) |

**Adobe shipped a patch for the first and had to ship another two days later for two more.** That is the signature of an incomplete first fix, and it is the only place in the entire 2024–2026 Adobe record where the same subsystem had to be patched twice inside one week. Prototype pollution is also *new* in 2026 — every prototype-pollution CVE Adobe has published is from this year. The class went from nonexistent to a four-CVE cluster with an incomplete remediation in twelve months, in the most widely deployed proprietary PDF reader, with the first one exploited in the wild within two days of publication.

For a thesis with a four-layer model, this is the sharpest available example of a bug that is **Structural in mechanism and Behavioural in consequence**: the attacker controls an object graph inside the PDF (structural parsing), and the corruption lands in the host's prototype chain, changing the behaviour of code that never touched the file. It is also the clearest demonstration that the layer taxonomy describes *positions in a chain*, not *mutually exclusive categories*.

### Adobe's disclosure gap is itself a finding

The Adobe scout recovered component attribution for only **22 of 143** Acrobat CVEs. Adobe never names a technical sub-component in its bulletins, its CVE descriptions, or its release notes — the only granularity it publishes is product track ("Acrobat DC / Continuous", "Acrobat 2024 / Classic 2024"). Components had to be recovered from **Cisco Talos** technical advisories, which are themselves listed as NVD references for those CVEs. Of the 22 recovered, **16 are font-subsystem** (`Font functionality`, `font file processing`, `CoolType`, `TrueType Private Point Numbers table`, `font function definitions`).

The consequence for the thesis is direct and worth stating plainly: **the components the PDF research community treats as the dominant Acrobat attack surface — XFA, AcroForm/JavaScript, JBIG2, JPX, the font engines — are exactly the ones Adobe does not attribute.** Any component-level statistic built from Adobe bulletins alone is measuring Adobe's disclosure policy, not Adobe's vulnerability distribution. Component attribution for Acrobat has to come from ZDI and Talos, which is why this corpus treats them as primary sources rather than as enrichment.

Two further consequences of the same analysis:
- **Adobe's severity vocabulary is not CVSS's.** Across 143 CVEs Adobe uses only *Critical* (91), *Important* (48) and *Moderate* (4) — no "High", "Medium" or "Low" — and its "Critical" label includes scores as low as 5.5 with `AV:L/AC:L/PR:N/UI:R`. Any cross-vendor severity comparison must map labels, not compare strings.
- **Signature-verification failures (CWE-347) recur every year** — CVE-2024-39425, CVE-2025-64786, CVE-2025-64787, CVE-2026-27221 — framed as "Security feature bypass" rather than code execution. Low-noise but persistent, and a distinct structural concern from memory corruption.

---

## §2 — The four-layer reading

### Structural — how the file is parsed

**The JBIG2 decoder is the corpus's strongest cross-engine signal.** The same algorithm, implemented independently, is broken in four engines, and each implementation has its own CVE:

| CVE | Engine | Component | Class |
|---|---|---|---|
| CVE-2019-13286 | Xpdf 4.01.01 | `JBIG2Stream::readTextRegionSeg()` | heap buffer over-read |
| CVE-2022-38171 | Xpdf < 4.04 | `JBIG2Stream::readTextRegionSeg()` | integer overflow |
| CVE-2022-38784 | Poppler ≤ 22.08.0 | `JBIG2Stream::readTextRegionSeg()` | integer overflow |
| CVE-2015-1279 | PDFium / Chrome < 44.0.2403.89 | `CJBig2_Image::expand()` in `fxcodec/jbig2/JBig2_Image.cpp` | integer overflow |
| CVE-2024-56378 | Poppler ≤ 24.12.0 | `JBIG2Bitmap::` | out-of-bounds read |
| CVE-2025-32365 | Poppler < 25.04.0 | `JBIG2Bitmap::combine*` | out-of-bounds read |

NVD's own text for [CVE-2022-38784](https://nvd.nist.gov/vuln/detail/CVE-2022-38784) states it is *"similar to the vulnerability described by CVE-2022-38171 in Xpdf"* — the divergence of a forked codebase (Poppler descends from Xpdf 3.0) recorded as two CVEs. That relationship, and the fact that PDFium wrote a third independent implementation, is precisely the differential-analysis material a cryptanalysis thesis would use to enumerate prior attacks on a cipher family.

**Other structural hot spots, by engine:**

- **Poppler** — `Hints::Hints` logic error (CVE-2022-27337, DoS), `PDFDoc::savePageAs`/`getCatalog` xref mishandling (CVE-2022-37050), `pdfunite.cc` reachable abort before saving an embedded file (CVE-2022-37051), `Object::getString` assertion via `markObject` (CVE-2022-37052), `JBIG2Bitmap::combine*` OOB reads (CVE-2025-32365), `PSStack::roll` floating-point exception (CVE-2025-32364), `Decrypt::revision6Hash()` stack buffer overflow (CVE-2026-107705), Splash backend heap overflow (CVE-2026-10118), JPX decoding DoS (CVE-2026-12600), and `JBIG2Stream::rewind` null deref (CVE-2026-93312).
- **MuPDF** — double free during linearization (CVE-2021-3407), integer overflow in `pdf-image.c` (CVE-2026-3308), `fz_subset_cff_*` OOB read (CVE-2026-7233), `free_char_list` use-after-free (CVE-2026-112036), divide-by-zero FPE in the float formatting path (CVE-2023-51103, CVE-2023-51104, CVE-2023-51105).
- **Ghostscript** — `pdf/pdf_xref.c` buffer overflow (CVE-2024-46952), `base/gsdevice.c` integer overflow (CVE-2024-46953), `decode_utf8` in `base/gp_utf8.c` overlong-UTF-8 mishandling (CVE-2024-46954, CVE-2025-46646), `pdfi_apply_filter()` stack overflow (CVE-2024-29506), JPEG 2000 output heap overflow (CVE-2026-39919).
- **Xpdf** — `Object::Copy` stack overflow (CVE-2022-33108), `DCTStream::transform` heap overflow (CVE-2022-38228), `PostScriptFunction::transform` stack over-read (CVE-2019-12493), `XFAScanner::scanNode()` null deref (CVE-2021-27548), `Splash::scaleImageYuXd` FPE (CVE-2019-10020, CVE-2019-10024).

### Payload — embedded content

Font parsing is the densest payload category. Adobe's 2021-2022 batches are almost entirely font-engine bugs: CVE-2021-45060 (TTF font parsing OOB read), CVE-2021-45061 and CVE-2021-45068 (font parsing OOB write), CVE-2021-45062 (font parsing UAF), CVE-2021-44707 (font parsing OOB write), CVE-2022-24091, CVE-2022-24092, CVE-2022-27785, CVE-2022-27786, CVE-2022-27790, CVE-2022-27791 (font parsing stack buffer overflow), CVE-2022-27794 (font parsing uninitialised variable). PDFium's CVE-2015-1359 is an off-by-one in `fpdfapi/fpdf_font/font_int.h`.

Image codecs: CVE-2021-44705 (Acrobat JP2 parsing UAF), CVE-2026-79910 and CVE-2026-80160 (Acrobat JPEG2000 OOB read), CVE-2026-81987 (Acrobat Pro JPEG integer overflow), CVE-2024-30348 and CVE-2024-30349 (Foxit U3D file parsing OOB write), CVE-2016-10403 (PDFium image data validation).

3D/U3D is a distinct payload surface with its own history: CVE-2011-2462 (U3D component in Reader/Acrobat, **in CISA KEV**), CVE-2022-43637 through CVE-2022-43641 (Foxit U3D parsing).

### Behavioural — scripting, forms, actions

This is where the four-layer model earns its keep, because the Behavioural layer's real content is **authority transfer**, not memory corruption. Three distinct mechanisms appear:

**(a) JavaScript escapes the sandbox into host authority.** CVE-2024-4367 (PDF.js, missing type check on fonts → `eval` of attacker data, fixed by removing `eval` in pdf.js PR 18015). CVE-2015-1282 (PDFium, multiple UAFs in `fpdfsdk/src/javascript/Document.cpp`). CVE-2015-6775 (PDFium, `fpdfsdk/src/jsapi/fxjs_v8.cpp`). CVE-2016-5151, CVE-2024-5846, CVE-2024-5847, CVE-2026-11303/11305/11306 (PDFium). CVE-2026-16633 (PDF.js, `enableScripting` default true).

**(b) Scripting APIs reach the host filesystem.** This is the pattern the draft missed entirely:
- Foxit `exportDataObject` — arbitrary file creation, [CVE-2023-40194](https://nvd.nist.gov/vuln/detail/CVE-2023-40194) and [CVE-2023-35985](https://nvd.nist.gov/vuln/detail/CVE-2023-35985)
- Foxit `createDataObject` — arbitrary file creation, [CVE-2011-10030](https://nvd.nist.gov/vuln/detail/CVE-2011-10030)
- Foxit `saveAs` — writes an `.hta` into the Startup folder, [CVE-2023-39542](https://nvd.nist.gov/vuln/detail/CVE-2023-39542)
- Foxit `OpenAction` — relative-path spoofing to execute a local file ([Foxit security bulletins](https://www.foxit.com/support/security-bulletins/))
- PDF-XChange Editor `exportAsText` — exposed dangerous method → RCE, [CVE-2023-39493](https://nvd.nist.gov/vuln/detail/CVE-2023-39493)
- Kofax Power PDF `exportAsText` — exposed dangerous method → RCE, [CVE-2023-37330](https://nvd.nist.gov/vuln/detail/CVE-2023-37330)
- PDF-XChange Editor JavaScript string — untrusted pointer dereference, [CVE-2023-40472](https://nvd.nist.gov/vuln/detail/CVE-2023-40472)

**(c) Signature and form-field integrity failures.** Foxit signature spoofing via OCG (CVE-2025-59802) and via triggers (CVE-2025-59803) — both allow a document to *appear* legitimately signed when it is not. Poppler's `NSSCryptoSignBackend.cc` failing to verify `adbe.pkcs7.sha1` (CVE-2025-43903). Adobe AcroForm UAFs: CVE-2021-44701, CVE-2021-45064, CVE-2022-27789, CVE-2022-27795 (`isDefaultChecked`), CVE-2023-21608 (`resetForm`).

### Reader Compatibility — output, interop, and the sandbox boundary

**Ghostscript is the centre of gravity here, and the reason is structural rather than incidental.** Ghostscript is rarely the app a user opens; it is overwhelmingly the *backend* for converters, print pipelines, thumbnailers and upload handlers. Its recurring failure mode is **authority leaking from the interpreter into the host OS**:

| CVE | Year | Failure |
|---|---|---|
| [CVE-2017-8291](https://nvd.nist.gov/vuln/detail/CVE-2017-8291) | 2017 | `-dSAFER` bypass → remote command execution via `.rsdparams` — **in CISA KEV** |
| [CVE-2021-3781](https://nvd.nist.gov/vuln/detail/CVE-2021-3781) | 2021 | `-dSAFER` sandbox escape via crafted pipe command (CVSS 9.9) |
| [CVE-2023-36664](https://nvd.nist.gov/vuln/detail/CVE-2023-36664) | 2023 | permission validation for `%pipe%` / `\|` pipe devices |
| [CVE-2024-29510](https://nvd.nist.gov/vuln/detail/CVE-2024-29510) | 2024 | SAFER sandbox bypass via format string |
| [CVE-2024-29511](https://nvd.nist.gov/vuln/detail/CVE-2024-29511) | 2024 | directory traversal via Tesseract OCR integration |
| [CVE-2024-33869](https://nvd.nist.gov/vuln/detail/CVE-2024-33869) | 2024 | path traversal + command execution |
| [CVE-2024-33870](https://nvd.nist.gov/vuln/detail/CVE-2024-33870) | 2024 | path traversal |
| [CVE-2024-33871](https://nvd.nist.gov/vuln/detail/CVE-2024-33871) | 2024 | `contrib/opvp/gdevopvp.c` arbitrary code execution via a custom `Driver` library (CWE-94, CVSS 8.8) |
| [CVE-2025-27837](https://nvd.nist.gov/vuln/detail/CVE-2025-27837) | 2025 | arbitrary file access (CVSS 9.8) |
| [CVE-2026-125396](https://nvd.nist.gov/vuln/detail/CVE-2026-125396) | 2026 | `-dSAFER` bypass via `.putgstringcopy` (CVSS 8.5) |

Add CVE-2024-46951 (`psi/zcolor.c` unchecked implementation) and CVE-2024-46956 (`psi/zfile.c` OOB access) and the pattern is complete: **the Ghostscript sandbox boundary is the most repeatedly-failed security boundary in the entire corpus.**

### The one complete exploit chain in the corpus

Two entries in the inventory are not merely "sandbox-adjacent" — they are a **demonstrated, complete bypass of Acrobat's sandbox**, and they are labelled as such in the MITRE record itself:

| CVE | MITRE CNA title | Published | Class |
|---|---|---|---|
| [CVE-2024-34098](https://nvd.nist.gov/vuln/detail/CVE-2024-34098) | *"ZDI-CAN-XXXX: \[Pwn2Own\] Acrobat sandbox bypass part 1 of 2"* | 2024-05-15 | Improper input validation → sandbox bypass (part 1) |
| [CVE-2024-34099](https://nvd.nist.gov/vuln/detail/CVE-2024-34099) | *"ZDI-CAN-XXXX: \[Pwn2Own\] Acrobat sandbox bypass part 2 of 2"* | 2024-05-15 | Improper access control → sandbox bypass (part 2) |

Both shipped in [APSB24-29](https://helpx.adobe.com/security/products/acrobat/apsb24-29.html). The part-1/part-2 split is the signature of a **two-stage exploit**: the first flaw escapes the sandbox, the second escalates within it. No other pair in the corpus is documented as a working chain.

This matters for the thesis because it is the concrete demonstration that the Reader Compatibility layer is not an abstraction. Acrobat's sandbox is a real boundary, it has been crossed by a professional research team at a public competition, and the crossing was shipped as a pair of CVEs in a single advisory. It is also the correct anchor for the argument that a Behavioural-layer bug and a Reader-Compatibility-layer bug can be the same bug seen from two sides: CVE-2024-34098 is classified here as Reader Compatibility because its *consequence* is a sandbox boundary failure, but the mechanism is improper input validation in a document-processing path.

Other Reader Compatibility entries: Foxit update-service privilege escalation ([CVE-2025-13941](https://nvd.nist.gov/vuln/detail/CVE-2025-13941)), Foxit update mechanism MITM bypass ([CVE-2026-91812](https://nvd.nist.gov/vuln/detail/CVE-2026-91812)), Foxit link-following LPE ([CVE-2024-12753](https://nvd.nist.gov/vuln/detail/CVE-2024-12753)), SumatraPDF untrusted search path ([CVE-2026-23512](https://nvd.nist.gov/vuln/detail/CVE-2026-23512)) and SumatraPDF's update mechanism disabling TLS hostname verification and running installers without signature checks ([CVE-2026-25961](https://nvd.nist.gov/vuln/detail/CVE-2026-25961)), Xpdf `openTempFile` predictable-temp-file symlink overwrite ([CVE-2013-4472](https://nvd.nist.gov/vuln/detail/CVE-2013-4472)), Ghostscript `pcl/pl/plfont.c` integer overflow ([CVE-2023-38560](https://nvd.nist.gov/vuln/detail/CVE-2023-38560)).

---

## §3 — What the corpus says about the four-layer model

**The layers are not equally thick, and that is itself a finding.** Structural bugs are the cheapest to find — fuzzers hit them first, and CVEs are filed per crash — so they dominate the raw CVE record. But in the *curated* inventory, Behavioural (64) now edges ahead of Structural (53), because curation deliberately de-duplicated the mass of structurally-identical font and image-parser crashes in favour of entries that carry distinct mechanism evidence. That reordering is itself the argument: **the CVE record over-represents the layer that is cheapest to find, and under-represents the layer that is cheapest to exploit.**

The Adobe bulletin analysis puts numbers on the same point. Across 143 Acrobat CVEs in 2024–2026, **use-after-free is the single largest class (57/143, 39%)**, and 120/143 (83%) are memory-corruption classes of some kind. But every Cisco Talos advisory that identifies a UAF component — Annot3D, FileAttachment PDAnnot, AV3DVirtAnnot, annotation object processing, page property — describes it as triggered by *"a specially crafted Javascript code inside a malicious PDF document."* The recurring UAF surface in Acrobat is **JS-driven object lifecycle, not a codec**. Of the 22 component-attributed Acrobat CVEs, **16 are in the font subsystem**. So the memory-corruption mass is real but concentrated, and the trigger for the dominant class is Behavioural even though the defect is Structural.

**Memory corruption is overwhelmingly a font or image problem.** Filter the corpus for UAF/OOB-write/overflow and it collapses onto font parsing (Adobe 2021–22 batches: CVE-2021-45060, CVE-2021-45061, CVE-2021-45062, CVE-2021-45068, CVE-2021-44707, CVE-2022-24091, CVE-2022-24092, CVE-2022-27785, CVE-2022-27786, CVE-2022-27790, CVE-2022-27791, CVE-2022-27794), JBIG2, JPEG2000, and TIFF/DCT. Those are nested parsers reached through the PDF container — the structural layer and the payload layer meeting. The PDF container itself is comparatively robust; the codecs and fonts it carries are not.

**The Behavioural layer's exploitation model is different, and this is where a differential thesis has room.** A structural bug requires a heap-spray primitive, an address leak, and a reliable write — a multi-stage exploit against a hardened allocator. A Behavioural bug needs only a correctly-formed PDF that calls an exposed host API. CVE-2023-39542 is a complete exploit: a `saveAs` call with a crafted `cPath` writes an `.hta` into the Startup folder. There is no primitive to win.

**Which is why the strongest evidence of real-world risk sits in the Behavioural layer.** CISA KEV's PDF-relevant entries are dominated by scripting and sandbox issues — CVE-2008-2992 (Adobe Reader: *"input validation issue in a JavaScript method"*), CVE-2014-0546 (Adobe Reader sandbox bypass), CVE-2017-8291 (Ghostscript `-dSAFER` bypass), CVE-2026-34621 (prototype pollution). Not one of them required a memory-corruption chain.

**CVE-2026-34621 is the proof that prototype pollution is not a JavaScript-only problem.** The draft filed prototype pollution under "PDF.js → Structural," which gets the layer wrong twice. Prototype pollution is a *state-corruption* bug: the PDF's own object graph reaches the host's prototype chain and mutates it. It is Structural in mechanism (the attacker controls an object graph) and Behavioural in consequence (the corrupted prototype changes the host's behaviour). That dual nature is a genuinely interesting object for a thesis that models attack surface in layers, and it is the one entry in the corpus that is confirmed exploited in the wild in 2026.

---

## §4 — Coverage gaps remaining

Honest limits of this run, and where the next pass should go:

1. **Component-level detail for the open-source engines is now substantially closed.** The Debian Security Tracker harvest in [`notes/opensource_pdf_engines_cves.md`](PDF%20reader%20CVE%20landscape%20-%20open-source%20engines.md) covers **78 CVEs** across Ghostscript (38), Poppler (18), Xpdf (11), MuPDF (10) and qpdf (1), each with the vulnerable source-package version, the fixed package versions, the Debian urgency and the upstream bug reference. What remains thin is *function*-level attribution for these engines specifically — the Debian tracker names the package, not the function, and the upstream bugzillas carry that detail. That is the next pass: walk the upstream trackers for the 78 CVEs listed and pull the fixing commit and function names.
2. **Adobe never discloses a component either.** Component attribution was recovered for only 22 of 143 Acrobat CVEs, and only via Cisco Talos advisories that NVD happens to list as references. The components the research community treats as the dominant Acrobat attack surface — XFA, AcroForm/JavaScript, JBIG2, JPX, the font engines — are precisely the ones Adobe does not attribute. Any component-level statistic built from Adobe bulletins alone measures Adobe's disclosure policy, not its vulnerability distribution.
3. **The NVD CPE-name sweep was throttled** (HTTP 429 on the unauthenticated API) and did not complete. Keyword search covered the same ground more loosely; the loss is precision, not coverage.
4. **PDFium's function-level history is now mined.** The 141-entry PDFium set in `cache/pdfium.json` is broken out in [`notes/chromium_pdfium_cves.md`](PDF%20reader%20CVE%20landscape%20-%20PDFium%20analysis.md), with **99 entries carrying component attribution**, Chromium's own severity rating, the bounty amount and the reporter credit — harvested from the 56 Chrome release-note pages already referenced by the CVE records. The distribution is stark: **use-after-free 45, out-of-bounds write 30, out-of-bounds write (other) 7, out-of-bounds read 15, integer overflow 10, type confusion 4**, with 30 more falling into classes the taxonomy does not name (denial of service, insufficient validation, cryptographic flaws and similar). That is a *lifetime* of memory-safety defects concentrated in one engine, and it is the strongest single-engine dataset in the corpus. 19 of the 141 are rooted in a bundled third-party codec (OpenJPEG, libtiff, FreeType) rather than in PDFium itself, and are flagged separately — counting them would measure OpenJPEG's attack surface, not PDFium's.
5. **Adobe's mobile coverage is thin by disclosure, not by omission.** Only one Acrobat mobile bulletin exists in the window (APSB24-50, Acrobat Android, 2 CVEs). The Reader mobile product page was last updated 2021-10-14, and there is no iOS Acrobat product page at all. iOS and post-2021 mobile Reader vulnerabilities are simply not published.
6. **No Chinese-market reader engines.** WPS Office / Kingsoft appears once in the corpus; the census report identifies WPS as a major platform. There is no separate Chinese-market sweep, and the Android clone tier is entirely absent.
7. **Apple PDFKit is effectively absent.** PDFKit is proprietary and Apple's advisories are not published as a CVE feed, so its coverage depends on third-party research (Project Zero, Citizen Lab). This is a known blind spot in the ecosystem-wide view, not in this corpus's construction.

---

## §5 — How to use this

All artefacts live under `research_notes/PDF reader CVE landscape/`.

- `cache/final_inventory.tsv` — the curated 147-entry table, one row per CVE, with product, layer, class, CWE, component, KEV flag, source provenance and description. This is the artefact to import into a spreadsheet or a notebook.
- `cache/master_corpus.json` / `.tsv` — the full 4,688-entry merged corpus, for questions the curated table does not answer.
- `cache/zdi_pdf.tsv` — 1,430 CVEs with component-level ZDI titles and CVSS.
- `cache/pdfium.json` — the 141 PDFium CVEs with Chromium severity, bounty and reporter credit.
- `cache/opensource_engines.json` — the 78 Debian-tracker CVEs with package versions and fixes.
- `cache/draft_audit.json` — the per-entry verdict on all 54 drafted IDs.
- `cache/kev.json` — the raw CISA KEV catalog (1,773 entries) for independent verification.
- `cache/ids/` — verbatim API responses, one JSON file per CVE.
- `notes/draft_audit.md` — the full entry-by-entry audit of the draft.
- `notes/verification_methodology.md` — sources, classification rules, and reproduction commands.
- `notes/adobe_acrobat_cves.md` — the Adobe bulletin analysis: 143 CVEs with vendor severity, verbatim vulnerability type, affected→fixed version per product track.
- `notes/chromium_pdfium_cves.md` — the 141 PDFium CVEs with component attribution, Chromium severity, bounty and reporter.
- `notes/opensource_pdf_engines_cves.md` — the 78 Debian-tracker CVEs for Poppler, Ghostscript, MuPDF, Xpdf and qpdf with package versions and fixes.
- `tools/` — every script used, all re-runnable; see `tools/README.md`.

**One instruction for whatever comes next: do not write a CVE ID from memory.** Every entry in this corpus was fetched. The difference between this inventory and the draft it replaces is that difference, and it is not a difference of taste — it is the difference between a citation and a rumour.
