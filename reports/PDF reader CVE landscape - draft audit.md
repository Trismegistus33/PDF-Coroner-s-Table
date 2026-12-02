# Audit of the drafted 54-entry inventory

**Run date:** 2026-11-10
**Method:** see `verification_methodology.md`. Every ID was resolved against [MITRE](https://cveawg.mitre.org/api/cve/) and [NVD](https://services.nvd.nist.gov/rest/json/cves/2.0); every product and class claim was re-checked against the authoritative description.

**Per-entry verdicts:** `cache/draft_audit.json` (machine-readable, 54 rows).

---

## Verdict

| | Count | Share |
|---|---|---|
| **Entries that survive verification** (correct product **and** correct class) | **6** | 11% |
| Correct product, wrong or unverifiable class/component | 19 | 35% |
| Wrong product entirely | 26 | 48% |
| ID reserved and rejected (never published) | 2 | 4% |
| ID does not exist | 1 | 2% |

**48 of 54 entries (89%) cannot be published in the thesis as written.** Not one of the four forward-referenced `CVE-2026-*` IDs needs the caveat the draft gave them — three are fully verified, and the fourth needs a different kind of caveat entirely (§4).

---

## 1. The four `CVE-2026-*` forward references

The draft flagged all four as "beyond training-data cutoff — verify against NVD/MITRE." That caution was correct, and the verification produced three different outcomes.

| ID | Draft's assumption | Verified reality |
|---|---|---|
| **CVE-2026-34621** | unverified | **Real.** Acrobat Reader ≤ 24.001.30356 / ≤ 26.001.21367. Prototype pollution (Improper Control of Object Prototype Attributes) → arbitrary code execution. CVSS 8.6. **Published 2026-04-11** ([APSB26-43](https://helpx.adobe.com/security/products/acrobat/apsb26-43.html)). **In CISA KEV** (added 2026-04-13) — actively exploited. |
| **CVE-2026-16633** | unverified | **Real, but not yet in NVD or MITRE.** It is GitHub advisory [**GHSA-hq66-cqwq-w95j**](https://github.com/advisories/GHSA-hq66-cqwq-w95j), published 2026-08-06, *"PDF.js: Arbitrary JavaScript execution upon opening a malicious PDF"*, CWE-79, severity high. PDF.js with `enableScripting: true` (the default) executes attacker-controlled JS in the hosting domain's context. Fix: set `enableScripting: false` or apply a CSP. **CVE_RECORD_DNE at MITRE as of 2026-11-10** — the CVE record itself has not been published yet. |
| **CVE-2026-87585** | unverified | **Real.** Double free in PDFium in Chrome on Windows prior to 153.0.8010.36 → arbitrary code execution inside the sandbox. CVSS 8.8. Published 2026-09-09. |
| **CVE-2026-81983** | unverified | **Real.** Acrobat Reader out-of-bounds write → arbitrary code execution. CVSS 7.8. Published 2026-09-08. [APSB26-141](https://helpx.adobe.com/security/products/acrobat/apsb26-141.html). |

**The correct caveat is the opposite of the draft's.** Three of these are fully verifiable today and need no flag at all — they belong in the main inventory, not an appendix. The one that needs a flag (CVE-2026-16633) is not unverifiable, it is *ahead of the CVE List*; it must be cited to its GHSA identifier rather than to a CVE record that does not exist yet. Citing it as "CVE-2026-16633" against NVD will produce a dead link for a reader who checks.

Note also that CVE-2026-34621 is the single most important entry in the entire set: it is a **prototype-pollution-to-RCE in the world's most widely deployed proprietary PDF reader, confirmed exploited in the wild**. It is a far stronger anchor for the thesis's Behavioural-layer argument than most of the entries the draft chose to foreground.

---

## 2. Wrong product — the ID describes something else entirely (26 entries)

These are the entries that would have been visible to any reviewer who opened the CVE in a browser. Each is a real CVE; none is about the product claimed.

| Draft row | Draft claims | Actually is |
|---|---|---|
| 2 | CVE-2024-50603 — PDF.js prototype pollution | **Aviatrix Controller** OS command injection (CVSS 10.0, in CISA KEV) |
| 3 | CVE-2019-17017 — PDF.js type confusion | **Firefox** type confusion in object-type handling (Bug 1574505) |
| 4 | CVE-2024-3852 — PDF.js CMap OOB read | **Firefox/SpiderMonkey** JIT `GetBoundName` type confusion |
| 10 | CVE-2023-26368 — Acrobat TrueType glyf OOB write | **Adobe InCopy** OOB read |
| 11 | CVE-2023-26367 — Acrobat TIFF predictor OOB read | **Adobe Commerce/Magento** improper input validation |
| 13 | CVE-2022-28840 — Acrobat XFA layout UAF | **Adobe Bridge** OOB write |
| 14 | CVE-2022-28841 — Acrobat JPXDecode OOB write | **Adobe Bridge** OOB write |
| 15 | CVE-2022-28842 — Acrobat xref incremental-update OOB read | **Adobe Bridge** use-after-free |
| 16 | CVE-2022-28843 — Acrobat AcroForm field-value UAF | **Adobe Bridge** OOB write |
| 22 | CVE-2018-15982 — Acrobat JS DelayedTimer UAF, exploited in the wild | **Adobe Flash Player** UAF. (The real Acrobat double-free exploited in the wild is **CVE-2018-4990**, which *is* in KEV.) |
| 23 | CVE-2023-37270 — Foxit annotation appearance UAF | **Piwigo** SQL injection |
| 24 | CVE-2023-37271 — Foxit embedded-file OOB write | **RestrictedPython** sandbox escape |
| 25 | CVE-2023-37272 — Foxit JBIG2 symbol dict OOB read | **JS7 / JOC Cockpit** XSS |
| 26 | CVE-2022-30328 — Foxit JS doc-close UAF | **TRENDnet TEW-831DR** router — password change without auth |
| 27 | CVE-2022-30329 — Foxit XFA parser OOB write | **TRENDnet TEW-831DR** router — OS injection (CVSS 9.8) |
| 28 | CVE-2021-34981 — Foxit 3D content handler UAF | **Linux kernel** Bluetooth CMTP module double free |
| 33 | CVE-2022-37053 — Poppler JBIG2 generic region OOB read | **TRENDnet TEW733GR** router — command injection |
| 34 | CVE-2021-30853 — Poppler JBIG2Stream::readTextRegionSeg OOB read | **macOS Big Sur 11.6** Gatekeeper bypass |
| 36 | CVE-2023-35004 — MuPDF stack overflow, recursive resolution | **GTKWave** VZT integer overflow |
| 37 | CVE-2023-35005 — MuPDF JBIG2 arithmetic decoder heap overflow | **Apache Airflow** sensitive-value disclosure |
| 38 | CVE-2022-1856 — MuPDF annotation widget UAF | **Chrome** User Education UAF |
| 44 | CVE-2022-38684 — Xpdf Object::fetch stack overflow | **Unisoc SC9863A** SoC — contacts service missing permission check |
| 46 | CVE-2023-4354 — PDFium form field validation | **Chrome/Skia** heap buffer overflow |
| 47 | CVE-2023-2136 — PDFium annotation coordinate integer overflow | **Chrome/Skia** integer overflow |
| 48 | CVE-2022-4262 — PDFium JS bridge type confusion | **Chrome/V8** type confusion |
| 50 | CVE-2020-35448 — libtiff TIFFReadDirectory OOB read | **GNU Binutils libbfd** heap over-read (`bfd_getl_signed_32`) |

### Two reserved IDs that were never published (2 entries)

These are not misattributed to another product — they were never published at all. MITRE returned a rejection for each.

| Draft row | Draft claims | Actually is |
|---|---|---|
| 5 | CVE-2023-44369 — Acrobat XFA UAF | **Rejected.** "Reserved ID never published and not linked to any VULN ticket — quota reclaim 2026-11-05" |
| 6 | CVE-2023-44370 — Acrobat ICC OOB write | **Rejected.** Same quota-reclaim rejection |

### Two structural observations

**The Foxit and Poppler sections are wholesale wrong.** All six Foxit IDs and four of the seven Poppler IDs point at unrelated software. The draft appears to have generated a plausible *pattern* — "Acrobat has a cluster of `CVE-2023-443xx`," "Foxit has a cluster of `CVE-2023-372xx`," "Poppler has four JBIG2 CVEs in the same release" — and filled the pattern with whatever IDs occupied those numeric ranges. The resulting fiction is internally coherent and completely unfounded.

**The "four JBIG2 variants in the same release cycle" claim is false.** The real Poppler JBIG2 integer overflow is a single CVE: **CVE-2022-38784** (`JBIG2Stream::readTextRegionSeg()` in `JBIG2Stream.cc`, Poppler ≤ 22.08.0), which the NVD text explicitly flags as *"similar to the vulnerability described by CVE-2022-38171 in Xpdf."* That is one bug in two engines — a **shared-codebase divergence**, which is a far better finding for a differential-analysis thesis than four invented sibling CVEs. The same JBIG2 line of attack also appears in Xpdf as **CVE-2019-13286** (heap over-read, 4.01.01) and in PDFium as **CVE-2015-1279** (`CJBig2_Image::expand` integer overflow) — three independent implementations of the same decoder, three separate CVEs, one shared weakness.

---

## 3. Right product, wrong mechanism (19 entries)

These need the description rewritten but the ID kept. ZDI's component titles were the decisive evidence in most cases.

| Row | ID | Draft claims | Authoritative reality |
|---|---|---|---|
| 1 | CVE-2024-4367 | PDF.js arbitrary JS via font rendering | ✅ **Correct.** Missing type check in font handling → arbitrary JS in PDF.js context. Firefox < 126 / ESR < 115.11 / Thunderbird < 115.11. Fixed by removing `eval` (pdf.js PR 18015). |
| 7 | CVE-2023-44371 | Acrobat JBIG2 OOB read | Acrobat **Font Parsing** heap buffer overflow → RCE (ZDI-23-1748) |
| 8 | CVE-2023-44372 | Acrobat RichMedia annotation UAF | Acrobat **Annotation** UAF → RCE. Class right, component wrong. |
| 9 | CVE-2023-26369 | Acrobat JS-engine-bridge UAF | Acrobat **out-of-bounds write** → RCE. **In CISA KEV** (2023-09-14). Class wrong, impact right. |
| 12 | CVE-2023-21608 | Acrobat 3D/RichMedia UAF | Acrobat **resetForm** UAF → RCE. **In CISA KEV** (2023-10-10). |
| 17 | CVE-2021-21086 | Acrobat multimedia/Rendition UAF | Acrobat **CoolType** library OOB write → RCE |
| 18 | CVE-2021-21038 | Acrobat DCT decoder OOB write | ✅ **Correct** — OOB write parsing a crafted JPEG. |
| 19 | CVE-2021-21037 | Acrobat JS bridge `app.launchURL()` UAF | Acrobat **path traversal** → code execution |
| 20 | CVE-2020-9715 | Acrobat font substitution UAF | Acrobat **ESObject** UAF → RCE. **In CISA KEV** (added 2026-04-13). |
| 21 | CVE-2020-9716 | Acrobat PCLm printer driver OOB write | Acrobat **out-of-bounds read** → information disclosure. Class inverted. |
| 29 | CVE-2022-27337 | Poppler OOB read in `Hints::Hints` | Poppler **logic error → DoS** in `Hints::Hints`. Function right, class wrong. |
| 30 | CVE-2022-37050 | Poppler JBIG2 segment header OOB read | Poppler **DoS** — `PDFDoc::savePageAs` / `getCatalog` xref mishandling. |
| 31 | CVE-2022-37051 | Poppler JBIG2 symbol dict OOB read | Poppler **DoS** — `pdfunite.cc` reachable abort, missing stream check before saving an embedded file. |
| 32 | CVE-2022-37052 | Poppler JBIG2 text region OOB read | Poppler **DoS** — `Object::getString` assertion failure via `markObject`. |
| 35 | CVE-2020-27778 | Poppler `FoFiType1C::cvtGlyph` OOB read | Poppler **DoS** — `pdftohtml` crash on PDF-to-HTML conversion. |
| 39 | CVE-2021-3407 | MuPDF xref-stream parser UAF | MuPDF **double free** during linearization (1.18.0). Class close, component wrong. |
| 40 | CVE-2023-36664 | Ghostscript command injection via pipe device | ✅ **Correct** — permission validation for `%pipe%` / `|` pipe devices. Ghostscript < 10.01.2. |
| 41 | CVE-2023-28879 | Ghostscript `gdev_pdf_devn_setup` heap overflow | Ghostscript buffer overflow in **`base/sbcp.c`** (`BCPEncode`/`BCPDecode`/`TBCPEncode`/`TBCPDecode`). Class right, function wrong. |
| 42 | CVE-2022-2085 | Ghostscript `tiffsep1_prn_close` heap overflow | Ghostscript **NULL pointer dereference** in `mem_x_device` for bpp > 64. Class wrong. |
| 43 | CVE-2021-3781 | Ghostscript `sample_unpack_12` heap overflow | Ghostscript **`-dSAFER` sandbox escape** via a crafted pipe command. Class wrong — and the truth is *far* more significant for the thesis: this is a sandbox escape, not a memory bug. |
| 45 | CVE-2022-41842 | Xpdf `Gfx::doImage` inline image OOB read | Xpdf **crash in `gfseek()`** in `goo/gfile.cc` (4.04). |
| 49 | CVE-2019-11459 | Evince/libfontforge `cff_parser_run` integer overflow | Evince **TIFF document backend** — `tiff_document_render()` / `tiff_document_get_thumbnail()` uninitialised memory use. |

### The Ghostscript finding is worth dwelling on

Three of the four Ghostscript entries had the wrong class, and the corrections move them in one direction: **the real Ghostscript risk in this corpus is the sandbox boundary, not memory corruption.** CVE-2021-3781 is a `-dSAFER` escape. CVE-2023-36664 is permission validation for pipe devices. CVE-2017-8291 is a `-dSAFER` bypass with remote command execution. The draft filed all three as "heap overflow" and thereby missed the thesis-relevant point entirely: Ghostscript's recurring failure mode is **authority leakage from the interpreter into the host OS**, and it is the mechanism by which "a PDF viewer" becomes "arbitrary command execution on the server."

That matters directly for the Reader Compatibility layer, because Ghostscript is overwhelmingly used *not* as a viewer but as a **backend** for converters, print pipelines, thumbnailers and upload handlers. The 2024 batch makes this explicit: CVE-2024-33869 (path traversal + command execution), CVE-2024-33870, CVE-2024-33871 (`contrib/opvp/gdevopvp.c` arbitrary file write), CVE-2024-29510 (SAFER sandbox bypass via format string), CVE-2024-29511 (directory traversal via Tesseract OCR). The 2025 batch adds CVE-2025-27837 (arbitrary file access, CVSS 9.8). Any threat model that treats "PDF reader" as "the app the user opens" and stops there misses this entire class.

---

## 4. What survives, and what to do with it

**Fully verified as written (6):** CVE-2024-4367, CVE-2021-21038, CVE-2023-36664, CVE-2026-34621, CVE-2026-87585, CVE-2026-81983.

**Survivable with a rewritten description (19):** rows 7, 8, 9, 12, 17, 19, 20, 21, 29, 30, 31, 32, 35, 39, 41, 42, 43, 45, 49.

**Must be replaced (26 wrong product + 2 rejected + 1 nonexistent).** For each, the corrected inventory supplies a verified replacement that occupies the same conceptual slot in the four-layer model — e.g. the JBIG2 slot the draft wanted is filled by CVE-2022-38784 (Poppler) / CVE-2022-38171 (Xpdf) / CVE-2015-1279 (PDFium) / CVE-2024-56378 (Poppler `JBIG2Bitmap`) / CVE-2025-32365 (Poppler `JBIG2Bitmap`), and the "exploited in the wild" slot is filled by CVE-2018-4990 (Acrobat double free, KEV) rather than the Flash Player CVE.

The corrected inventory in `cache/final_inventory.tsv` contains **147 verified entries** with component-level attribution and four-layer tagging — drawn from the corrected corpus, not from the draft.

---

## 5. Gaps in the draft that no amount of fixing would close

Correcting the 54 entries is necessary but not sufficient. The draft's coverage had structural holes:

1. **PDFium was entirely absent as a distinct engine.** The three entries filed under "Chromium PDFium" (§8, rows 46–48) are all Chrome CVEs whose root cause is Skia or V8. A sweep of NVD + the Chrome release blog finds **141 CVEs whose root cause is in PDFium itself**, 28 of them from 2026 alone, each naming the exact function (`CPDF_Parser::IsLinearizedFile`, `CJBig2_Image::expand`, `fpdfsdk/src/jsapi/fxjs_v8.cpp`, `fpdfsdk/src/javascript/Document.cpp`). This is the single largest gap in the draft.

2. **PDF.js was represented by three entries, two of them belonging to Firefox/SpiderMonkey rather than PDF.js.** PDF.js has a small set of CVEs of its own — six survive into the corrected inventory: CVE-2013-5598 (IFRAME handling, allowing arbitrary file reads), CVE-2015-4495 (Firefox PDF reader same-origin bypass, in KEV), CVE-2018-5158 (PostScript calculator functions in the PDF viewer, Firefox < 60 / ESR < 52.8), CVE-2024-4367, CVE-2024-9393 (multipart-response `resource://pdf.js` script injection), and CVE-2026-16633. The draft missed CVE-2018-5158 entirely. A small, complete set is a better foundation than a large, partly-fabricated one.

3. **The 2025–2026 window was almost empty.** The draft's newest entries were three 2026 IDs flagged as unverifiable. Verified data shows: 8 Ghostscript CVEs in the 2025-03-25 batch alone (CVE-2025-27830 through -27837, four of them CVSS 9.8); the entire 2026-09-08 Adobe batch (CVE-2026-79907 … CVE-2026-82001, 32 CVEs); 31 Foxit CVEs on 2026-09-23; Foxit's CVE-2025-59802/59803 **signature-spoofing via OCG and via triggers**; Poppler's CVE-2026-107705 (`Decrypt::revision6Hash()` stack buffer overflow).

4. **Entire product lines were missing.** **PDF-XChange Editor** — 280 ZDI-attributed CVEs, a major commercial reader entirely absent. **Kofax Power PDF** — 100 ZDI-attributed CVEs, including `exportAsText` "exposed dangerous method" RCE. **SumatraPDF** — the most popular open-source Windows reader, absent despite being MuPDF-based. **qpdf** — the structural tool used to linearise and repair PDFs in server pipelines.

5. **The most thesis-relevant vulnerability class was missing.** The draft's Behavioural layer is dominated by memory corruption. But the Behavioural layer's real content is *authority transfer*: `exportAsText` exposed dangerous method (PDF-XChange, Kofax), `createDataObject()` arbitrary file creation (Foxit, CVE-2011-10030), Foxit's `_exportDataObject_` arbitrary file creation (CVE-2023-40194, CVE-2023-35985), Foxit's `saveAs` writing an `.hta` into the Startup folder (CVE-2023-39542), Foxit `OpenAction` path spoofing, SumatraPDF untrusted search path (CVE-2026-23512), SumatraPDF update mechanism disabling TLS verification and running installers without signature checks (CVE-2026-25961). These are **not** sandbox escapes in the traditional sense; they are scripting APIs that reach the host filesystem. That is precisely the "sandbox boundary" question the draft gestured at with CVE-2024-4367 — but the evidence for it is much stronger in Foxit and PDF-XChange than in PDF.js.

6. **Exploit-in-the-wild evidence was thin and partly misattributed.** CISA KEV contains **25 PDF-relevant entries** among the 33 records in this corpus that KEV tags. The draft cited one (as CVE-2018-15982 — which is Flash Player). The verified KEV set for PDF readers proper: CVE-2018-4990, CVE-2020-9715, CVE-2021-21017, CVE-2021-28550, CVE-2023-26369, CVE-2023-21608, CVE-2026-34621 (all Acrobat); CVE-2017-8291 (Ghostscript); plus historical Adobe Reader entries CVE-2013-0640, CVE-2013-0641, CVE-2013-2729, CVE-2013-3346, CVE-2014-0496, CVE-2014-0546, CVE-2009-0927, CVE-2009-1862, CVE-2009-3459, CVE-2009-3953, CVE-2009-4324, CVE-2010-0188, CVE-2010-2883, CVE-2011-2462, CVE-2008-2992, CVE-2008-0655, CVE-2007-5659. That is the empirical backbone the "historically significant" requirement was asking for.

---

## 6. The honest bottom line

The draft is not a slightly-outdated inventory that needs refreshing. It is a plausible-looking artefact whose entries mostly do not survive contact with the CVE List, and whose *shape* — coverage of each reader, a mix of vulnerability classes, a spread of years — is what makes it read as though it were real. The numeric ranges cluster where a real vulnerability database would put them, and the prose is precise enough to be persuasive.

The most likely explanation is that the entries were generated by pattern rather than lookup: pick a product, pick a CVE-ID block, write a plausible mechanism. The three tell-tale signs are all present in the text — an asserted JBIG2 quartet with no such quartet in existence, two Rejected CVE IDs presented as live Acrobat vulnerabilities, and a "wildly exploited in the wild" claim attached to a Flash Player CVE that no reader ever touched.

None of this is a reason to abandon the phase. It is a reason to insist that the corpus be **verified rather than recalled**, and the corrected 147-entry inventory — built from NVD, MITRE, vendor advisories, ZDI and CISA KEV, with every entry traceable to a URL that was actually fetched — is the artifact that can carry the argument.
