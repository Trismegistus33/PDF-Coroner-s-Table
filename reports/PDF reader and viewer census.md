# The PDF viewer census: engines, platforms, and the shape of the long tail

**Yes, partially — and the shape of the "no" matters as much as the list.** A census of PDF *readers* (dedicated software whose primary job is rendering a PDF to a human) is finitely enumerable at its core and genuinely open-ended at its tail, and the reason is structural rather than a failure of effort: roughly a dozen rendering engines produce thousands of end-user binaries, while the largest app stores host a clone population no scraper can bound. The underlying research verified this empirically rather than assuming it. The US iOS App Store returns **346 unique app IDs whose title contains "PDF"** for a three-term search, of which about **25** carry essentially all the ratings ([iTunes Search API](https://itunes.apple.com/search?term=pdf&country=us&media=software&entity=software)); Google Play shows three ad-supported "PDF Reader" apps at **100M+ installs** and two more at 50M+ — all from small studios, one publisher running them under three rotating package names ([Play listing](https://play.google.com/store/apps/details?id=alldocumentreader.office.viewer.filereader)); and Tencent's 应用宝 (MyApp) catalogue surfaces **~40 Chinese-store PDF packages**, of which **18 of 20 sampled are absent from Google Play** ([MyApp search](https://sj.qq.com/search?q=PDF%E9%98%85%E8%AF%BB%E5%99%A8)). The reliable part of the census is engine- and platform-shaped: **PDFium, pdf.js, Poppler, MuPDF, PDFKit, Ghostscript, Xpdf and a 2025–26 pure-Rust wave** account for the overwhelming majority of "distinct" readers you will encounter. So a census of *named products* is possible to a few hundred entries; a census of *installations* is not; and any claim of completeness must be scoped to a store, a country, and a date. What follows is that scoped census, sorted by platform with utility as the secondary axis, followed by the corrections, gaps and a practical selection guide.

---

## The scope rule: dedicated readers versus PDF producers

The single most consequential decision in any PDF census is where to draw the line between a **viewer** and something that merely *emits* a PDF. This census uses a strict inclusion test: **a product qualifies only if it renders a PDF file to a human being in a page view**. Everything else is either excluded or labelled in a separate category, because the PDF world is saturated with tools whose primary job is producing the format.

**Included — dedicated readers and viewers.** Standalone desktop reader/editor applications (Acrobat Reader, Foxit Reader, Sumatra PDF, Skim, Okular, Preview); platform viewers (Windows apps, Mac App Store readers, iOS/iPadOS apps, Android apps); browser built-ins and their extension replacements; web-native SaaS viewers; e-reader and e-ink renderers; and PDF-capable embedded surfaces (mail, chat, storage, office suites, AI assistants) — which are counted, but tagged as a **distinct category** because the reader is a feature, not the product.

**Excluded — PDF producers, creators and libraries.** Virtual printers, "Save as PDF" exporters, PDF creator suites (CoolPDF is a printer driver, not a viewer ([CoolPDF](https://www.coolpdf.com/))), converters, and document generators. Adobe's own guidance on Android makes the point bluntly: Android "has limited support for PDFs straight out of the box" and points users to Google PDF Viewer and Google Files ([Adobe: Open PDFs on Android](https://www.adobe.com/acrobat/hub/how-to-read-pdfs-on-android.html)).

**Excluded — SDK-only and engine-only libraries.** iText, PDFBox, PDFsharp, libHaru, OpenPDF, TCPDF, JasperReports, BIRT, Flying Saucer, Poppler, MuPDF, PDF.js and Ghostscript-as-library are development libraries with no end-user surface. Where such a vendor also ships a viewer (Apryse WebViewer, Nutrient's PDF Viewer, Syncfusion, Telerik), the viewer is catalogued and the SDK is noted.

**Explicitly flagged as borderline.** Scanners that also ship a viewer (CamScanner, Adobe Scan), office suites that treat PDF as one format (WPS, MobiOffice, ONLYOFFICE), e-signature platforms that must display a PDF to the signer (DocuSign, Dropbox Sign), AI assistants that *parse* a PDF but never render a page (ChatGPT, Claude), and servers that rasterise PDFs to images (Google Docs views PDFs "as PNG images in the browser" ([List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software))). Each is included with a label, because dropping them would misrepresent how people actually encounter PDFs.

One consequence of the strict rule is worth stating up front: **the popular "PDF editor" is usually a reader too**. The census therefore catalogues most products in both roles, while keeping the producer-only names (CoolPDF, PDFCreator, CutePDF, Bullzip, Solid PDF Creator, Universal Document Converter, Nitro PDF Printer, Foxit PDF Printer) out of the count.

---

## How finite is this, really: methodology and confidence tiers

The honest answer is that **finiteness is a property of the scope, not of the world**. Different questions have different answers:

| Question | Is it finite? | Why |
|---|---|---|
| How many distinct PDF *rendering engines* are there? | **Yes — roughly a dozen** | Each is a licensed codebase with a single upstream: PDFium, pdf.js, Poppler, MuPDF, PDFKit, Ghostscript, Xpdf, PSPDFKit/Nutrient, plus the emerging pure-Rust crates ([ArchWiki engine matrix](https://wiki.archlinux.org/title/PDF,_PS_and_DjVu)) |
| How many named dedicated reader *products* exist per major storefront? | **Yes, with a bound** | US iOS: 346 PDF-titled IDs ([iTunes](https://itunes.apple.com/search?term=pdf&country=us&media=software&entity=software)); macOS App Store: 38 rows verified here ([iTunes `entity=macSoftware`](https://itunes.apple.com/search?term=pdf%20reader&country=us&entity=macSoftware)); Windows: this census counts **at least 30–40** (see the Windows table below, cross-checked against the [List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software) viewer set and three independent roundups); Linux/BSD: **roughly 30–35**, each verified against the [Flathub appstream catalogue](https://dl.flathub.org/repo/appstream/x86_64/appstream.xml.gz) and the distro package APIs |
| How many *distinct codebases* are behind those products? | **No** | The Android clone tier demonstrates it: Simple Design Ltd. alone ships three `documentreader`/`pdf.reader` package variants, each with 50M+ installs ([Play](https://play.google.com/store/apps/details?id=pdf.reader.pdfviewer.pdfeditor)) |
| How many *installations* exist? | **No** | Google's own install bands are coarse ("500M+"), and Chinese Android stores expose no install data at all ([MyApp payload](https://sj.qq.com/appdetail/com.foxit.mobile.pdf.lite)) |
| How many viewers are *embedded* inside apps I did not check? | **No** | One research pass on embedded viewers listed roughly **60 apps** whose PDF behaviour could not be confirmed from a primary source, including Signal, LINE, Viber, Zoom, OneNote, Google Keep, Jira, Confluence, Perplexity and Humata — Signal's is the clearest case, with an open GitHub issue requesting PDF previews ([Signal Desktop issue #1260](https://github.com/signalapp/Signal-Desktop/issues/1260)) |

**Method.** The census was assembled by scraping **primary sources directly** rather than trusting aggregators: Apple's iTunes Lookup/Search API for iOS and macOS ([itunes.apple.com/lookup](https://itunes.apple.com/lookup?id=469337564&country=cn)), live Google Play detail pages for Android ([play.google.com/store/apps/details](https://play.google.com/store/apps/details?id=com.adobe.reader)), Tencent's MyApp `__NEXT_DATA__` payload for Chinese Android ([sj.qq.com/appdetail](https://sj.qq.com/appdetail/com.foxit.mobile.pdf.lite)), the Flathub appstream catalogue and distro package APIs for Linux ([Flathub](https://flathub.org/api/v2/appstream/org.gnome.Papers)), distro package trackers and BSD ports trees for packaging, the Chrome Web Store and AMO APIs for extensions ([CWS](https://chromewebstore.google.com/detail/pdf-viewer/oemmndcbldboiebfnladdacbdfmadadm), [AMO](https://addons.mozilla.org/api/v5/addons/search/?q=pdf%20viewer&type=extension)), and vendor primary documentation for engines and platform behaviour.

**Confidence tiers used throughout this report.** Rows are implicitly graded: **(A) primary-verified** — confirmed against a live store API, vendor page or platform documentation; **(B) corroborated** — confirmed by a secondary source plus a consistent primary artefact (e.g. an archived listing plus a current store absence); **(C) unverified / inferred** — plausible, consistent with the evidence, but not confirmed, and labelled as such in the row.

**Three limits on completeness that no researcher closed.** First, **Chinese OEM app stores are not scrapable**: Huawei AppGallery serves a JS-only SPA whose search endpoints 404, Xiaomi's store returns an identical 85 KB payload for every keyword with zero occurrences of "PDF", and 360 手机助手, OPPO, vivo and 豌豆荚 are anti-bot-gated ([AppGallery attempt](https://appgallery.huawei.com/search/PDF), [Xiaomi attempt](https://app.mi.com/search?keywords=PDF)). Second, **ad-clone long tails are unbounded by design** — publishers rotate package names precisely to defeat enumeration, as documented in the Play listings. Third, **embedded viewers are a property of products rather than listings**, so they can only be found by auditing each app; the researchers explicitly flagged **~60 apps** they could not confirm.

---

## Eight engines explain why the same handful of apps appear everywhere

A census of viewers looks overwhelming until you notice that almost every one of them is a thin shell over a shared engine. This is the single most useful organising principle, because it collapses several hundred products into about a dozen codebases and predicts which platforms a given app can plausibly reach.

| Engine | Licence | Where it does the rendering | Representative front-ends |
|---|---|---|---|
| **PDFium** | BSD-3-clause | All Blink/Chromium browsers: Chrome, Edge, Brave, Vivaldi, Opera, Samsung Internet, UC Browser, QQ Browser, Yandex, Amazon Silk, Android WebView ([Chromium README](https://chromium.googlesource.com/chromium/src/+/main/pdf/README.md), [LICENSE](https://github.com/chromium/pdfium/blob/main/LICENSE)) | Chrome, Edge (which "licenses several Adobe features and branding within its PDF viewer" — [List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software)), PocketBook InkPad 3's "Quick" engine ([PocketBook firmware notes](https://support.pocketbook-int.com/fw/740/u/6.5.765/rn/ww/RN_PB_InkPad_3_EN.pdf)) |
| **pdf.js** | Apache-2.0 | Firefox desktop and Android, Tor Browser, GNOME Web (since 3.36), Thunderbird, Nextcloud/ownCloud, Dropbox, Slack, LinkedIn Learning, Foliate ([mozilla/pdf.js](https://github.com/mozilla/pdf.js), [Wikipedia PDF.js](https://en.wikipedia.org/wiki/PDF.js)) | Firefox, GNOME Web, No Bloat PDF, Foliate |
| **Poppler** | GPL (forked from Xpdf 3.0) | GNOME and KDE desktop stacks plus most Linux viewers ([poppler.freedesktop.org](https://poppler.freedesktop.org/)) | GNOME Papers, Evince, Okular, Atril, Xreader, qpdfview, apvlv, CorePDF, pdfpc |
| **MuPDF** | AGPL-3.0 or commercial | Speed-oriented desktop and e-ink renderers ([MuPDF COPYING](https://raw.githubusercontent.com/ArtifexSoftware/mupdf/master/COPYING)) | Sumatra PDF (Windows), `mupdf-gl`, zathura-pdf-mupdf, Sioyek, llpp, Librera's F-Droid build |
| **PDFKit (Apple)** | Proprietary | Safari, every iOS/iPadOS browser (WKWebView is mandatory), macOS Preview and Books ([Apple PDFKit](https://developer.apple.com/documentation/pdfkit), [MDN Navigator.plugins](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/plugins)) | Safari, Preview, Apple Books, iOS Quick Look |
| **Ghostscript** | AGPL | PostScript and legacy PDF; the `gv`/`gsview` viewer class and Sumatra's PS fallback ([Wikipedia Ghostscript](https://en.wikipedia.org/wiki/Ghostscript)) | `gv`, legacy gsview, Amiga/Atari/RISC OS ports |
| **Xpdf** | GPL v2/v3 dual per vendor | The original open PDF engine; parent of Poppler, and itself ported to Amiga, Palm OS, Windows Mobile and RISC OS ([xpdfreader.com](https://www.xpdfreader.com/download.html), [Glyph & Cog](https://www.glyphandcog.com/opensource.html)) | XpdfReader 4.06, PalmPDF, PocketXpdf, '!PDF', RISC OS "PDF" |
| **PSPDFKit → Nutrient** | Proprietary | Enterprise SDK with a consumer viewer front-end ([Nutrient viewer](https://www.nutrient.io/viewer/)) | Nutrient "PDF Viewer" app (iOS/macOS/Android) |
| **Pure-Rust wave (2025–26)** | Apache-2.0 / MIT | New independent stacks: **PdfCraft** (20,231★, own renderer, macOS/Windows/Linux/FreeBSD/web — [README](https://raw.githubusercontent.com/storytold/pdfcraft/main/README.md)), **stet** (PostScript+PDF, CMYK/spot colour — [crates.io](https://crates.io/api/v1/crates/stet-viewer)), plus `hayro`, `xberg-native-pdf`, `oxpdf`, `pdfrs`, `pdf_oxide`, `rasterrocket` ([crates.io query](https://crates.io/api/v1/crates?q=pdf+renderer)) | PdfCraft desktop + `artcraft-android`, stet-viewer, miro, Zed's in-flight native preview |

Three structural facts follow. **Engine choice tracks licence**: permissive engines (PDFium, pdf.js) dominate the embedded/web tier, which is exactly what proprietary viewers can legally ship; GPL-family engines (Poppler, Ghostscript, AGPL MuPDF) dominate the free-software desktop tier. **Because Poppler is Xpdf-derived**, every Poppler-based viewer inherits Xpdf's parsing semantics and its gaps — most consequentially, incomplete XFA form support, which "is not fully supported by Poppler… and only supported by Adobe Reader and Master PDF Editor" ([ArchWiki](https://wiki.archlinux.org/title/PDF,_PS_and_DjVu)). And **the pure-Rust wave is a genuine fourth tier**, not a curiosity: a 2025–26 cohort of viewers (miro, PdfCraft, stet-viewer) is independent of the Poppler/MuPDF duopoly, and Zed is integrating a native Rust PDF preview ([Zed discussion #47094](https://github.com/zed-industries/zed/discussions/47094)).

---

## The census, platform by platform

### Windows: 30–40 dedicated readers across four licensing tiers

The Windows dedicated-reader market has consolidated around **four free-or-cheap incumbents plus a subscription tier plus a freeware-editor tier**, with a wave of 2025–26 entrants clustered around pdf.js/Tauri/Electron shells and offline-first, no-telemetry positioning — a direct reaction to Acrobat Reader's **426 MB** install and sign-in prompts ([Adobe Reader](https://en.wikipedia.org/wiki/Adobe_Reader)). The table below is the deduplicated enumeration; the enumeration counted "at least **30–40 distinct dedicated Windows PDF reader/viewer applications** still alive in 2026".

**Free / open-source**

| Product | Licence | Current build | Distinguishing trait |
|---|---|---|---|
| **Sumatra PDF** | GPL-3.0 (some BSD) | 3.6.1 stable; 3.7.24556 pre-release; MuPDF 1.28.5 | The only open-source Windows-native, actively maintained, general-purpose reader; the de-facto successor to the whole "small fast reader" category ([Wikipedia](https://en.wikipedia.org/wiki/Sumatra_PDF), [GitHub](https://github.com/sumatrapdfreader/sumatrapdf)) |
| **Xpdf** | GPL (v2/v3 dual per vendor) | **4.06, 14 Nov 2025** | Original open PDF engine; lightweight, no annotations ([xpdfreader.com](https://www.xpdfreader.com/download.html)) |
| **Okular** | GPLv2+ | 26.08 (20 Aug 2026); Windows Store + KDE CDN nightlies | Widest format support; forms, annotations, digital signatures ([okular.kde.org](https://okular.kde.org/)) |
| **Utopia Documents** | GPLv3 since 2 June 2014 | **Maintenance unconfirmed** — site returns Cloudflare 526 | Semantic/scientific reader with public comments and link-outs to databases ([Wikipedia](https://en.wikipedia.org/wiki/Utopia_Documents)) |
| **Qiqqa** | GPLv3 since 2019 | Open-source release; Web Library sync dropped in 2021 | Reference manager with built-in PDF reader ([qiqqa-open-source](https://github.com/jimmejardine/qiqqa-open-source)) |
| **No Bloat PDF** | MIT (pdf.js Apache-2.0; Tauri MIT) | 1.5.1, 2026 entrant | <6 MB, zero telemetry, pdf.js in a native shell ([nobloatpdf.com](https://www.nobloatpdf.com/)) |
| **Stirling PDF Desktop** | Open-source repo (~96.2k★); licence badge not confirmed in README | 2026 desktop release for Windows/macOS/Linux | "Free for individuals"; self-described "#1 PDF Application on GitHub" ([GitHub](https://github.com/Stirling-Tools/Stirling-PDF), [docs](https://docs.stirlingpdf.com/Desktop/)) |
| **Ghostscript / GSview** | AGPL | Ghostscript 10.08.0 (8 Sep 2026) | PostScript + legacy PDF interpreter; the GSview Windows GUI itself is legacy ([Wikipedia](https://en.wikipedia.org/wiki/Ghostscript)) |

*Adjacent, not readers:* **PDF Arranger** (GPL-3.0, page manipulation, [Wikipedia](https://en.wikipedia.org/wiki/PDF_Arranger)), **PDFsam Basic** (AGPLv3, split/merge), **Zotero** (open source, with built-in PDF reader, [zotero.org](https://www.zotero.org/)).

**Freeware / proprietary-but-free**

| Product | Vendor | Current build | Note |
|---|---|---|---|
| **Adobe Acrobat Reader** | Adobe | Continuous 26.002.22031 (14 Oct 2026); classic 2020 20.005.30838 (9 Dec 2025) | 426 MB install; free for view/print/comment/fill/sign ([Wikipedia](https://en.wikipedia.org/wiki/Adobe_Reader)) |
| **Foxit PDF Reader** | Foxit (Fuzhou) | 2026.2.1.39815 | Historically bundled Ask Toolbar/OpenCandy; PDF creation removed after v9.7.2 (May 2020) ([Wikipedia](https://en.wikipedia.org/wiki/Foxit_PDF_Reader)) |
| **Nitro PDF Reader** | Nitro (Melbourne) | 26.2.6.0 | A free build still mirrored on MajorGeeks while the vendor's own product page 404s ([MajorGeeks](https://www.majorgeeks.com/files/details/nitro_pdf_reader.html)) |
| **PDFgear** | PDF Gear Tech (Singapore) | 2026; MAS 2.29 (30 Oct 2026) | "Completely free… no watermarks or mandatory accounts"; ships an AI Copilot layer ([Wikipedia](https://en.wikipedia.org/wiki/PDFgear)) |
| **PDF24 Reader** (in PDF24 Creator) | PDF24 | 11.33.0 (6 Nov 2026) | "The PDF24 Reader is free of charge" ([pdf24.org](https://pdf24.org/en/reader)) |
| **Xelitan PDF Reader** | Xelitan | — | Small freeware reader; export images, page extraction ([xelitan.com](https://xelitan.com/app/xelitan-pdf-reader)) |
| **PDFDocu** | 2026 entrant | 1.x | Offline catalogue/search/annotate your PDF collection; 100% free ([pdf-docu.com](https://pdf-docu.com/)) |
| **SPDF Reader** | spdpdf.com | — | Long-standing multi-format reader; **licence and maintenance status unconfirmed** ([spdpdf.com](http://www.spdpdf.com/reader/index)) |

**Commercial — subscription**

| Product | Vendor | Pricing | Note |
|---|---|---|---|
| **Acrobat Pro / Standard / Studio** | Adobe | $19.99 / $14.99 / $24.99 per month; Pro $239.88/yr prepaid | No perpetual sales since 15 July 2024 ([Adobe plans](https://www.adobe.com/acrobat/plans.html), [Schneider IT](https://www.schneider.im/adobe-acrobat-perpetual-end-of-sales-support/)) |
| **Foxit PDF Editor** | Foxit | $129.99/user/yr; monthly from $10.99 | Every plan includes Foxit DMS and 300 AI credits/month ([Foxit pricing](https://www.foxit.com/pdf-editor/pricing/)) |
| **Nitro PDF** | Nitro | $14.99+/month billed annually, or three-year term | **May 2025: Nitro deactivated pre-v13 perpetual licences**, prompting an **F grade from the BBB** in June 2025 ([Wikipedia](https://en.wikipedia.org/wiki/Nitro_Software)) |
| **UPDF** | Superace | $54.99/$148.99 yearly; AI Assistant $69/yr; lifetime $79.99–$84.99 | One account covers four devices including web ([UPDF pricing](https://updf.com/pricing-individuals/)) |
| **Soda PDF** | LULU Software (Montreal) | Subscription only — "No, we do not offer a perpetual version" | Pro and Team (3–19 seats) tiers ([Soda pricing](https://www.sodapdf.com/pricing/)) |
| **Kofax Power PDF** | Tungsten Automation | Advanced/Standard perpetual; Business subscription | Ex-Nuance Power PDF ([Kofax](https://www.kofax.com/en/products/power-pdf/)) |
| **Drawboard PDF** | Drawboard (Australia) | $83.92/yr, $159.99/3yr, $29–$39/month; students get one-off | "#1 productivity app on the Microsoft Store" ([Drawboard](https://www.drawboard.com/pdf), [Store listing](https://marketplace.microsoft.com/en-us/product/drawboardptyltd.drawboardpdf)) |
| **iLovePDF Desktop** | iLovePDF | $9/month or $60/year | Microsoft Store distribution ([iLovePDF desktop](https://www.ilovepdf.com/desktop)) |
| **Smallpdf Desktop**, **Icecream PDF Editor**, **Systweak PDF Editor**, **PDF Candy**, **DocHub**, **Zoho Office desktop**, **WPS PDF** | various | Subscriptions / freemium | Systweak: $69.95 for 1 year ([Systweak](https://www.systweakpdfeditor.com/)); PDF Candy: $4/$6/$18 per month ([PDF Candy pricing](https://pdfcandy.com/pricing.html)) |

**Commercial — one-time purchase (the shrinking tier)**

| Product | Vendor | Perpetual price | Note |
|---|---|---|---|
| **PDF-XChange Editor** | Tracker Software (UK) | from $62 (Editor) / $79 (Editor Plus) | Maintenance renewals ≈25%/yr; "MS Windows 10 and later" ([Tracker](https://www.tracker-software.com/product/pdf-xchange-editor)) |
| **Master PDF Editor** | Code Industry (Romania) | $69.95 Standard / $99.95 Professional | Demo watermarks output; Windows-only virtual PDF printer ([code-industry.net](https://code-industry.net/masterpdfeditor/)) |
| **PDFelement (Windows)** | Wondershare | $129.99 perpetual / $89.99 yearly | AI add-on $39.99/yr after 1,000 free uses ([Wondershare](https://pdf.wondershare.com/store/mac-individuals.html)) |
| **ONLYOFFICE PDF Editor** | Ascensio System SIA (Latvia) | Free desktop app; AGPLv3 core, commercial enterprise features | Core open source ([ONLYOFFICE](https://www.onlyoffice.com/pdf-editor)) |
| **ABBYY FineReader / FineReader PDF Viewer** | ABBYY | — | OCR-first since 1993; Windows viewer listed in Wikipedia's viewer set ([Wikipedia](https://en.wikipedia.org/wiki/ABBYY_FineReader)) |
| **Sejda, indiPDF** | LULU / Indomitus | — | Desktop editors with free tiers |

**Microsoft Store long tail (partially enumerated).** Two generic Store readers were confirmed live — "**PDF'**" ("a free, fast, and lightweight document reader for Windows", [Store](https://apps.microsoft.com/detail/9mwlgh3zc5kn)) and "**PDF Reader - PDF Editor**" with a "PDF Reader Pro" tier ([Store](https://apps.microsoft.com/detail/9nh5rsgt4h0j)) — but the Store search page is JS-driven, so the full list could not be enumerated.

**Discontinued and legacy on Windows**

| Product | Status | What replaced it |
|---|---|---|
| **Acrobat Reader 2020 / Acrobat 2020** | End of support **30 Nov 2025** (extended from 1 June 2025); perpetual 2020 licences stopped functioning after 30 Nov 2024 | Current continuous-track Acrobat ([Adobe FAQ](https://helpx.adobe.com/acrobat/faq-acrobat-2020.html), [EOL matrix](https://helpx.adobe.com/support/programs/eol-matrix.html)) |
| **Acrobat Reader 3 → XI / Classic 2015** | Reader 3 last for Windows 3.1x (Nov 1996); XI final build 11.0.23 (14 Nov 2017); Classic 2015 ended 7 Apr 2020 | Successive generations ([version history](https://en.wikipedia.org/wiki/Adobe_Acrobat_version_history)) |
| **Adobe Reader Touch** (Windows 8/8.1 tablets) | EOL 13 Oct 2021; removed from the Windows Store | Acrobat Reader desktop ([Adobe KB](https://helpx.adobe.com/acrobat/kb/eol-adobe-reader-touch-version-2016.html)) |
| **Microsoft Reader** (Windows 8 built-in) | Discontinued | Third-party readers; Windows 10+ has no equivalent verified ([List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software)) |
| **STDU Viewer** | Discontinued; last stable 1.6.375 (27 Apr 2015); site now a Wayback snapshot | Sumatra PDF, named as "the best Windows alternative" by AlternativeTo ([Wikipedia](https://en.wikipedia.org/wiki/STDU_Viewer), [AlternativeTo](https://alternativeto.net/software/stdu-viewer/)) |
| **GSview 5** | "No further development planned"; last updated 2012 | Ghostscript core; Sumatra PDF on Windows ([Ghostscript](https://pages.cs.wisc.edu/~ghost/), [GhostGum](https://www.ghostgum.com.au/software/gsview.htm)) |
| **Evince Windows port** | Available only from v2.28 to v2.32 | GNOME Papers on Linux; no Windows successor ([Wikipedia](https://en.wikipedia.org/wiki/Evince)) |
| **PDF-XChange Viewer** | Superseded by PDF-XChange Editor in 2018; final Viewer build 2.5.322.10 (13 Dec 2018) | PDF-XChange Editor ([Wikipedia](https://en.wikipedia.org/wiki/PDF-XChange_Viewer)) |
| **FastStone Reader** | Not on FastStone's download centre; the old product URL 404s. PDF support was **added to FastStone Image Viewer** (v8.4, 29 May 2026) — there was never a standalone "FastStone Reader" | FastStone Image Viewer ([FastStone](https://www.faststone.org/), [softerviews](https://www.softerviews.org/FastStoneViewer.html)) |
| **Foxit Reader 1.x–9.x** | PDF creation removed after v9.7.2 (May 2020); Foxit said in June 2021 the PDF printer would not return | Foxit PDF Reader / PDF Editor ([version history](https://www.foxitsoftware.com/pdf-reader/version-history.php)) |
| **Nitro PDF 6–13, NitroReader** | Perpetual licences deactivated in May 2025 | Nitro PDF subscription or three-year term ([Wikipedia](https://en.wikipedia.org/wiki/Nitro_Software)) |
| **Kindle for PC** | **Discontinued 30 June 2026** | New Kindle app on the Microsoft Store ([The Ebook Reader](https://blog.the-ebook-reader.com/2026/04/16/amazon-pulling-the-plug-on-kindle-for-pc-on-june-30th/), [Epubor](https://www.epubor.com/amazon-to-discontinue-legacy-kindle-for-pc-on-june-30-2026.html)) |
| **Qoppa PDF Studio Viewer** | "Qoppa PDF Studio will no longer be supported" | Xodo PDF Studio ([Qoppa](https://www.qoppa.com/pdfstudioviewer/), [Xodo](https://xodo.com/pdf-studio/free-pdf-reader)) |
| **Adobe Digital Editions (Windows)** | Support and development transferred to **Wipro Engineering – Connected Services** (July 2025); sign-in via ByteBooks | Still shipping as an Adobe-ecosystem e-book/PDF reader ([Wikipedia](https://en.wikipedia.org/wiki/Adobe_Digital_Editions)) |
| **Revo PDF Reader, PDF Architect, Helium PDF, G'day Reader** | **Unverified / likely defunct** — revoapps.com is a parked domain, the others do not resolve | — ([revoapps.com](http://www.revoapps.com/revo-pdf-reader/), [pdfarchitect.com](https://www.pdfarchitect.com/), [heliumpdf.com](https://heliumpdf.com/), [gdayreader.com](https://web.archive.org/web/2016/http://www.gdayreader.com/)) |
| **Aryat Mobile PDF, HyperS, Free PDF Reader, Cove PDF, Stellar PDF** | **Unverified** (403 / TLS mismatch / no PDF-reader description); Stellar's PDF line is repair/conversion only | — ([aryat.com](https://www.aryat.com/mobile-pdf/), [hypers.dev](https://hypers.dev/)) |

**Independent 2026 cross-checks.** TechRadar's Windows roundup names pdfFiller (best overall), Soda PDF (best online), WinZip PDF Pro (low-end PCs), Foxit PDF Editor (budget), Kofax Power PDF (enterprise), Acrobat Reader (beginners) and Perfect PDF Ultimate ([TechRadar](https://www.techradar.com/best/best-pdf-readers-for-windows)); PCMag's 2026 editor picks are ABBYY FineReader, Acrobat Pro, Foxit Reader, Nitro PDF, PDF-XChange Editor and PDFgear ([PCMag](https://www.pcmag.com/picks/the-best-pdf-editor)); TechSupportAlert's still-live list rates PDF-XChange Editor 5/5, Foxit Reader 4/5 and Sumatra PDF 3/5 ([TechSupportAlert](https://www.techsupportalert.com/best-free-non-adobe-pdf-reader.html)).

### macOS: Preview plus a 38-app App Store tail and three Mac-only survivors

macOS has the highest-quality built-in reader of any desktop platform and one of the few genuinely native third-party apps. The OS built-in tier is **Preview** (Preview 11.0 on macOS Tahoe), which gained AutoFill form signing, dark-mode PDF rendering in macOS 26, and continues through macOS 27 "Golden Gate" (released 2026-09-14, Apple-silicon only) with **no successor app** ([Wikipedia](https://en.wikipedia.org/wiki/Preview_(macOS)), [Apple Support](https://support.apple.com/guide/preview/welcome/mac), [Macworld](https://www.macworld.com/article/3139330)); Apple Books can "Import books, audiobooks, or PDFs" ([Apple Support](https://support.apple.com/guide/books/welcome/mac)); and Safari has built-in PDF support ([List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software)).

**Commercial, cross-platform suites (macOS builds verified)**

| Product | Vendor | Price | Maintenance signal |
|---|---|---|---|
| Adobe Acrobat Reader | Adobe | Freeware | Current; 2015/2017 builds unusable on Catalina+; 2020 EOL 30 Nov 2025 ([Adobe](https://www.adobe.com/acrobat/pdf-reader.html)) |
| Acrobat Pro / Standard / Studio | Adobe | $19.99 / $14.99 / $24.99 per month | Studio's macOS availability/price **unverified** |
| Foxit Reader + Foxit PDF Editor: Convert&Sign | Foxit | Editor ≈$129.99/yr (aggregator-sourced, indicative) | Reader 2026.2.1.39815, 23 Sep 2026 ([MAS](https://apps.apple.com/us/app/foxit-pdf-editor-convert-sign/id6502907119)) |
| PDFelement | Wondershare | $79.99/yr · $109.99 (2yr) · **$129.99 perpetual** | MAS v13.0.6, 19 Oct 2026 ([MAS](https://apps.apple.com/us/app/pdfelement-edit-scan-pdf/id1470732135)) |
| UPDF | Superace | $14.99/quarter · $29.99/yr · **$49.99 perpetual** | MAS v2.5.7, 10 Sep 2026 |
| Nitro PDF Pro | Nitro | $15/user/mo ($180/yr); Classic $270 one-time is **Windows-only** | MAS v26.4, 7 Oct 2026 ([MAS](https://apps.apple.com/us/app/nitro-pdf-pro-edit-sign/id6477621772)) |
| Drawboard PDF | Drawboard | Free Basic · $5.99–$18.99/mo · $50–$160/yr | MAS v5.12.0, 2 Nov 2026 ([MAS](https://apps.apple.com/us/app/drawboard-pdf-annotate-markup/id1086503728)) |
| Master PDF Editor | Code Industry | $69.95 / $99.95 perpetual | 5.9.99; ships both Intel and Apple-silicon builds ([Code Industry](https://code-industry.net/get-masterpdfeditor)) |
| PDF Reader Pro | PDF Technologies | Free + IAP $7.99–$79.99/yr | v6.5.0, 26 Oct 2026; claims 90M users ([MAS](https://apps.apple.com/us/app/pdf-reader-pro-read-edit/id919472673)) |
| WPS Office for Mac | Kingsoft | Free + IAP | v12.1.29182, 20 Oct 2026 |
| ONLYOFFICE Desktop Editors | Ascensio (Latvia) | Free/AGPL core | Docs 10.0 ([ONLYOFFICE](https://www.onlyoffice.com/office-suite.aspx)) |
| Zoho Office (Writer/Sheet/Show/PDF Editor) | Zoho | Free for personal use; desktop app for purchase | ([Zoho](https://www.zoho.com/office/)) |

**Mac-native specialists**

| Product | Vendor | Price | Note |
|---|---|---|---|
| **PDF Expert** | Readdle (Ukraine) | $79.99/yr or **$139.99 lifetime (Mac only)** | The de-facto Mac-native pick; MAS v3.13.5, 4 Nov 2026; 30M users ([PDF Expert pricing](https://pdfexpert.com/pricing)) |
| **Highlights** | Jonas Myren Ribe | Free tier; Pro $4.99/mo or $29.99/yr | Reference-research specialist: citation lookup, MathJAX, sidecar export; MAS v2026.3.1, 19 Oct 2026 ([Highlights](https://highlightsapp.net/pro)) |
| **Reader** | The Augmented Text Company | Free | Metadata-first library, copy-as-BibTeX, ⌘-[ link-back, "Ask AI"; **maintenance cadence unclear** — iOS listing dates from 2023 ([augmentedtext.info](https://www.augmentedtext.info/reader)) |
| **Documents** | Readdle | Free + $49.99 "Professional PDF Editor" IAP | Requires macOS 13 + Apple M1 or later ([MAS](https://apps.apple.com/us/app/documents-file-manager-docs/id364901807)) |
| **Skim** | Christiaan Hofman et al. | Free, **BSD** | **The only open-source dedicated Mac PDF reader**, and the first free-software PDF reader for macOS; 1.7.8 (13 Jan 2025) ([Wikipedia](https://en.wikipedia.org/wiki/Skim_(software))) |
| **Papers by ReadCube** | Digital Science | Free | Reference manager; 3.4.20 (Mac), Aug 2026; **consolidated into ReadCube 31 July 2026** ([Wikipedia](https://en.wikipedia.org/wiki/Papers_(software))) |

**The App Store long tail — 38 verified macOS readers** (iTunes `entity=macSoftware`, US storefront, queried 2026-11-10)

| App | Vendor | Price | Ver | Released | minOS |
|---|---|---|---|---|---|
| [PDFgear: PDF Editor & Reader](https://apps.apple.com/us/app/pdfgear-pdf-editor-reader/id6469021132) | PDF GEAR TECH | Free | 2.29 | 2026-10-30 | 12 |
| [PDF Reader Pro: Read & Edit](https://apps.apple.com/us/app/pdf-reader-pro-read-edit/id919472673) | PDF Technologies | Free+IAP | 6.5.0 | 2026-10-26 | 11.0 |
| [PDF Reader Pro: Edit & Sign](https://apps.apple.com/us/app/pdf-reader-pro-edit-sign/id825459243) | PDF Technologies | $79.99 | 6.5.0 | 2026-10-26 | 11.0 |
| [PDF Reader: PDF Editor,Convert](https://apps.apple.com/us/app/pdf-reader-pdf-editor-convert/id6443466990) | Cynoble technova | Free | 2.5 | 2026-01-16 | 10.15 |
| [PDF Reader for Adobe PDF](https://apps.apple.com/us/app/pdf-reader-for-adobe-pdf/id1644669029) | Cristian Gav | Free | 2.1.5 | 2026-09-11 | 12.0 |
| [KDAN PDF Reader: Edit & Sign](https://apps.apple.com/us/app/kdan-pdf-reader-edit-sign/id615956269) | Kdan Mobile Software | Free | 4.2.3 | 2026-11-05 | 12.0 |
| [PDF Reader + Converter](https://apps.apple.com/us/app/pdf-reader-converter/id6496689357) | Hangzhou Yuuan Technology | Free | 3.1.0 | 2026-07-25 | 10.14 |
| [PDF Editor : PDF Reader,Signer](https://apps.apple.com/us/app/pdf-editor-pdf-reader-signer/id6469578160) | AppDash LLC | Free+IAP | 1.4.4 | **2024-10-05 (stale)** | 14.0 |
| [PDF Pro - Reader Editor Forms](https://apps.apple.com/us/app/pdf-pro-reader-editor-forms/id454936656) | Dominic Rodemer | Free+IAP | 6.2.0 | 2026-10-13 | 17.0 |
| [PDF Lite: PDF Editor & Reader](https://apps.apple.com/us/app/pdf-lite-pdf-editor-reader/id6766692782) | Ferda Nahit Fidanci | Free | 1.3.3 | 2026-11-05 | 16.0 |
| [Folio PDF Reader & Editor](https://apps.apple.com/us/app/folio-pdf-reader-editor/id6760593014) | Adel Hashemi | Free | 2.9.5 | 2026-10-27 | 15.0 |
| [PDF Professional-PDF Edit,Read](https://apps.apple.com/us/app/pdf-professional-pdf-edit-read/id1071044671) | Build to Connect | Free | 2.11.0 | 2026-07-09 | 11 |
| [PDF Professional Suite](https://apps.apple.com/us/app/pdf-professional-suite/id725408432) | Build to Connect | $29.99 | 2.11.0 | 2026-07-09 | 11 |
| [Basic PDF Reader](https://apps.apple.com/us/app/basic-pdf-reader/id6758122438) | Joseph Morganelli | $1.99 | 1.90 | 2026-09-05 | 13.0 |
| [PDF Editor ®](https://apps.apple.com/us/app/pdf-editor/id1532638515) | SMM service, s.r.o. | Free+IAP | 3.5.3 | 2026-11-08 | 17.0 |
| [PDF Converter, Editor & Reader](https://apps.apple.com/us/app/pdf-converter-editor-reader/id1459989579) | CONTENT ARCADE DUBAI | Free | 9.0.3 | 2026-06-18 | 12.4 |
| [GoodPDF: PDF Editor & Reader](https://apps.apple.com/us/app/goodpdf-pdf-editor-reader/id684812309) | GoodPDF Limited | Free | 5.2.8 | 2026-10-19 | 12.5 |
| [DartPDF: Edit PDF Documents](https://apps.apple.com/us/app/dartpdf-edit-pdf-documents/id6780083686) | Railway Engineering Solutions | Free | 15.0.0 | 2026-11-05 | 15.0 |
| [PDF Vault - Document App](https://apps.apple.com/us/app/pdf-vault-document-app/id1599303874) | Dmytro Skorokhod | Free | 7.1 | 2026-10-15 | 18.1 |
| [Washidoc: PDF Editor & Scanner](https://apps.apple.com/us/app/washidoc-pdf-editor-scanner/id6784829034) | SoriStory LLC | Free | 1.2.5 | 2026-10-29 | 17.0 |
| [PDFin PDF Edit Convert PDF PNG](https://apps.apple.com/us/app/pdfin-pdf-edit-convert-pdf-png/id6458706761) | 玺章 | Free | 6.5.6 | 2026-09-17 | 15.0 |
| [PDF2box - PDF Editor](https://apps.apple.com/us/app/pdf2box-pdf-editor/id6757252895) | Yung Kei Simon MA | Free | 3.1.1 | 2026-10-24 | 18.1 |
| [Text to Speech PDF Reader](https://apps.apple.com/us/app/text-to-speech-pdf-reader/id1519637964) | Bret Lester | Free | 2.9.12 | 2026-11-03 | 16.0 |
| [Lextra: PDF Text to Speech](https://apps.apple.com/us/app/lextra-pdf-text-to-speech/id1129900267) | Igor Stuglis | Free | 9.0.2 | 2026-11-08 | 26 |
| [Flippy: AI PDF & EPUB Reader](https://apps.apple.com/us/app/flippy-ai-pdf-epub-reader/id6758871767) | Trison Braithwaite | Free | 5.1 | 2026-11-04 | 15.1 |
| [PDF Editor,PDF Book Reader ®](https://apps.apple.com/us/app/pdf-editor-pdf-book-reader/id1354910662) | Milad Fakhr | Free | 15.2 | 2026-11-06 | 17.0 |
| [PDF Toolkit: Scanner & Editor](https://apps.apple.com/us/app/pdf-toolkit-scanner-editor/id6761996589) | Mohammed Yussif | Free | 3 | 2026-10-24 | 17.6 |
| [PDF Editor: Fill, Sign & Edit](https://apps.apple.com/us/app/pdf-editor-fill-sign-edit/id6453159147) | Minham Samuel | Free | 6.0 | 2026-09-04 | 12.0 |
| [PDF Editor: Fill Edit,sign PDF](https://apps.apple.com/us/app/pdf-editor-fill-edit-sign-pdf/id1672899598) | AHAD DURRANI | Free+IAP | 2.8 | 2026-09-13 | 15.0 |
| [PDF Editor: Fill, Edit, e Sign](https://apps.apple.com/us/app/pdf-editor-fill-edit-e-sign/id1591585643) | MK APPS PVT LTD | Free+IAP | 1.1.94 | 2026-10-21 | 15.6 |
| [Ready PDF](https://apps.apple.com/us/app/ready-pdf/id6478390655) | Reboot Computer Services | Free | 2.1 | **2025-02-26 (stale)** | 11.0 |
| [PDF Editor: Scan & Reader](https://apps.apple.com/us/app/pdf-editor-scan-reader/id6751838524) | FREE PDF TECHNOLOGIES | Free | 1.5 | 2026-07-20 | 13.0 |
| [PDF Office: Acrobat Pro Expert](https://apps.apple.com/us/app/pdf-office-acrobat-pro-expert/id1519417627) | Heytopia LLC | Free | 8.7.3 | **2024-09-01 (stale)** | 12.5 |
| [Flyingbee Reader - PDF Reader](https://apps.apple.com/us/app/flyingbee-reader-pdf-reader/id1114430927) | Flyingbee Software | Free | 3.2.6 | **2022-01-14 (stale)** | 10.12 |
| [PDF Scanner - Scanning and OCR](https://apps.apple.com/us/app/pdfscanner-scanning-and-ocr/id410968114) | Felix Rotthowe | $24.99 | 2026.9 | 2026-10-28 | 14.6 |
| [PDF Viewer by Nutrient](https://apps.apple.com/us/app/pdf-viewer-by-nutrient/id1120099014) | PSPDFKit GmbH | Free | 2026.14 | 2026-11-06 | 17.0 |
| [iLovePDF - PDF Editor & Scan](https://apps.apple.com/us/app/ilovepdf-pdf-editor-scan/id1207332399) | ILOVEPDF S.L. | Free | 4.2.3 | 2026-11-06 | 18.0 |
| [WPS Office: AI Doc, PDF, Sheet](https://apps.apple.com/us/app/wps-office-ai-doc-pdf-sheet/id1468073139) | KINGSOFT OFFICE SOFTWARE | Free | 12.1.29182 | 2026-10-20 | 10.13 |

**Subscription-bundled Mac apps (Setapp).** Nitro PDF Pro, PDF Owl (AI reader with on-device TOC generation), PDF Squeezer, PDF Search (AI keyword + OCR search), PDF Pals and PDF Content Search are all included in a Setapp membership from $14.99/mo ([Setapp](https://setapp.com/how-it-works), [PDF Owl](https://setapp.com/apps/pdf-owl)).

**Discontinued and legacy on macOS**

| Product | Status | What replaced it |
|---|---|---|
| **Qoppa PDF Studio** | Final release 2024.0.0 (18 Apr 2024); **support ended April 2026** after the two-year support period | Xodo PDF Studio (Windows/Mac/Linux) ([Wikipedia](https://en.wikipedia.org/wiki/PDF_Studio)) |
| **Smallpdf legacy Mac desktop app** | "Not supported as of October 1, 2021" on Smallpdf's own page | A *new* Smallpdf Mac App Store app (v1.53.83, 17 Oct 2026) — the name retired, the product continued ([Smallpdf](https://smallpdf.com/download/mac), [MAS](https://apps.apple.com/us/app/smallpdf-scanner-pdf-editor/id1485259500)) |
| **PDFpen / PDFpen Pro (OS X)** | Acquired by Nitro in **summer 2021**; the PDFpen names were replaced in the Mac App Store; Nitro ships a "PDFpen → Nitro Migrator" | Nitro PDF Pro ([9to5Mac](https://9to5mac.com/2021/06/28/pdfpen-sold/), [Apple Discussions](https://discussions.apple.com/thread/255377371)) |
| **Bluebeam Revu for Mac** | EOL **28 June 2023**; last update v2.1 (Dec 2019); no native macOS Revu exists — Bluebeam offers only web, iOS or Revu in Parallels | Bluebeam on web / Drawboard PDF as the native Mac markup app ([Bluebeam](https://support.bluebeam.com/bluebeam-cloud/how-to/use-bluebeam-macos.html), [Drawboard](https://www.drawboard.com/compare/drawboardpdf-v-bluebeam)) |
| **Adobe Reader (standalone, pre-2015)** | Gone; Wikipedia's "Adobe Reader" now redirects to "Adobe Acrobat" | Acrobat Reader ([Wikipedia](https://en.wikipedia.org/wiki/Adobe_Reader)) |
| **Kindle for Mac (legacy native app)** | Discontinued October 2023 | New Kindle app on the Mac App Store ([MobileRead](https://www.mobileread.com/forums/showthread.php?t=355976)) |
| **Papers 3 / legacy ReadCube desktop** | Papers consolidated into ReadCube 31 July 2026; legacy ReadCube desktop support ended 31 Aug 2020 | ReadCube ([Wikipedia](https://en.wikipedia.org/wiki/Papers_(software))) |
| **GoodReader on macOS** | No macOS version exists — iPad/iPhone/iPod only | A Mac-reader alternative (Preview, PDF Expert) ([GoodReader](https://goodreader.com/)) |

**macOS products that do not exist (verified absences).** GooPDF (web-only; its "Mac app" is a WebCatalog wrapper — [WebCatalog](https://webcatalog.io/en/apps/gopdf)), Total PDF and CoolPDF/Cool PDF Reader (Windows-only), Bluebeam Revu for Mac, GoodReader for Mac, and no macOS build was found for Lasso, Blue Iris, Voodoo, Easy Foxy, PDF Hero, DevDeduce, Zavy PDF, PDF Editor by Ablebits or PDF Suite — the last two **unverified**.

### Linux and BSD: 30–35 open-source viewers where the engine *is* the product

The Linux/BSD census is the cleanest one to make, because almost everything is open source and every project publishes a machine-readable release record. The researcher who covered it counted **roughly 30–35 distinct dedicated Linux/BSD PDF reader/viewer applications**. The market has consolidated around **two desktop-environment defaults** (GNOME Papers, KDE Okular) plus **MATE's Atril** and **Mint's Xreader** as derivative forks.

**Desktop-environment defaults**

| App | Engine | Licence | Maintenance |
|---|---|---|---|
| **GNOME Papers** | Poppler (assumed from Evince heritage — **flagged as inferred**) | GPL-2.0-or-later | 51.1, 9 Oct 2026; commits 10 Nov 2026; replaced Evince as GNOME's default viewer in **GNOME 49** ([apps.gnome.org](https://apps.gnome.org/Papers/), [GNOME 49 notes](https://release.gnome.org/49/)) |
| **Evince** | Poppler | GPL-2.0 | 48.4 (19 May 2026); commits to 12 Oct 2026 — alive but superseded ([Flathub](https://flathub.org/api/v2/appstream/org.gnome.Evince)) |
| **Okular** | Poppler | GPLv2+ | 26.08 (20 Aug 2026); push 10 Nov 2026; widest format support; first app ever Blue Angel eco-certified ([okular.kde.org/formats](https://okular.kde.org/formats/), [eco](https://okular.kde.org/eco/)) |
| **Atril** | Poppler | GPL-2.0 | 1.28.7; push 19 Oct 2026; fork of Evince ([GitHub](https://github.com/mate-desktop/atril)) |
| **Xreader** | Poppler | GPL-2.0 | 4.6.9; push 22 Sep 2026; Mint/X-Apps project, **no Ubuntu/Debian package** ([GitHub](https://github.com/linuxmint/xreader)) |

**Keyboard-driven and research-focused**

| App | Engine | Licence | Note |
|---|---|---|---|
| **Zathura** | Poppler *or* MuPDF plugins | zlib | 2026.10.23; keyboard-first, SyncTeX, auto-reload; both PDF plugins actively maintained (pushed 8 Nov 2026) ([pwmt.org](https://pwmt.org/projects/zathura/)) |
| **Sioyek** | MuPDF | GPL-3.0 | ★9,995 — the highest-starred dedicated Linux viewer; Smart Jump for references, searchable highlights, SyncTeX; **last tagged release v2.0.0 (21 Aug 2022)**, dev branch active 4 Nov 2026 ([sioyek.info](https://sioyek.info/)) |
| **apvlv** | Poppler | GPL-2.0 | Vim-like keybindings; PDF/EPUB/TXT/FB2/MOBI/CBZ/HTML ([GitHub](https://github.com/naihe2010/apvlv)) |
| **llpp** | MuPDF | GPLv3 | Continuous scrolling; **maintenance status uncertain** — no upstream mirror found ([ArchWiki](https://wiki.archlinux.org/title/PDF,_PS_and_DjVu)) |
| **pdfpc** | Poppler | GPL-3.0 | 4.7.0 — presenter console, not a general reader ([GitHub](https://github.com/pdfpc/pdfpc)) |

**Engine-native and independent**

| App | Engine | Licence | Note |
|---|---|---|---|
| **mupdf / mupdf-gl** | MuPDF (Fitz) | AGPL-3.0 | 1.28.6 (29 Oct 2026); `mutool sign` gives the only first-class GUI digital signing on Linux ([Wikipedia](https://en.wikipedia.org/wiki/MuPDF)) |
| **Xpdf** | own | GPL v2/v3 | 4.06 (14 Nov 2025) — actively maintained, legacy in lineage only ([xpdfreader.com](https://www.xpdfreader.com/download.html)) |
| **qpdfview** | Poppler | GPLv2 | **Maintained but low-velocity**: last release 0.5.0 (Jan 2023), upstream commits through 14 Mar 2026, Debian 0.5.0+ds-7 migrated to testing 29 Aug 2026 ([Launchpad](https://launchpad.net/qpdfview/+download)) |
| **CorePDF** | Poppler | GPL-3.0 | 5.0.1; minimal C-Suite viewer ([Flathub](https://flathub.org/api/v2/appstream/org.cubocore.CorePDF)) |
| **PDF4QT** | own (MIT lib) | MIT | ★1,512; Flathub 1.6.0.0; also runs on Windows ([GitHub](https://github.com/JakubMelka/PDF4QT)) |
| **miro** | own | AGPL-3.0 | 0.12.0 in AUR; native (non-WebView) Wayland/X11 renderer, Vim-like keys, hot reload ([GitHub](https://github.com/vincent-uden/miro)) |
| **PdfCraft** | own (pure Rust) | Apache-2.0 | ★20,231; macOS/Windows/Linux/FreeBSD/web ([README](https://raw.githubusercontent.com/storytold/pdfcraft/main/README.md)) |
| **stet-viewer** | own (pure Rust) | — | v0.10.0; PostScript + PDF with CMYK/spot colour; **experimental**, ~500–950 downloads ([crates.io](https://crates.io/api/v1/crates/stet-viewer)) |

**PDF-capable browsers, e-book and annotation apps on Linux.** Firefox's built-in pdf.js viewer (richest in-browser annotation set — [Mozilla Support](https://support.mozilla.org/en-US/kb/view-pdf-files-firefox-or-choose-another-viewer)); Chromium's PDFium viewer; **Foliate** (e-book reader that bundles pdf.js, Apache-2.0 — [README](https://raw.githubusercontent.com/johnfactotum/foliate/gtk4/README.md)); **Xournal++** (GPLv2, 1.3.8, 26 Sep 2026 — a handwriting annotator, *not* a reader); and a 2024–26 Flathub-only wave: **Readest**, **Scrolex**, **Alexandria**, **jumpdf**, **iText RUPS** (structure viewer) and **PDFedit** ([Flathub catalogue](https://dl.flathub.org/repo/appstream/x86_64/appstream.xml.gz)). **CoolReader 3 does not support PDF** — no PDF module exists in the upstream source and Debian's package description omits it, despite the product being widely listed as a PDF reader ([Debian control file](https://sources.debian.org/data/main/c/coolreader/3.2.59+git20260725+ds-4/debian/control)).

**Framebuffer, terminal and presenter class.** fbpdf (BSD-3), jfbview, fbida, `gv` (Ghostscript, GPLv3, AUR-only), DjView (GPLv2), **TermPDF Viewer** (self-described "(Experimental Project)"), `tdf` and `pdf-cli` (terminal viewers), **Pympress** (GPL-2.0, dual-screen presenter for beamer), and **Emacs `pdf-tools`** (Poppler-backed).

**Proprietary products with Linux builds.** Master PDF Editor 5 (Snap `master-pdf-editor-5` v5.9.99, 12 Aug 2026; Flathub `net.code_industry.MasterPDFEditor`); Sejda (`com.sejda.Sejda` v7.9.10); indiPDF (`com.indomitusgroup.indipdf` v2.4.1); PDFgear (vendor lists Linux but **no official Linux package verified**); **Drawboard PDF has no Linux build** ([Drawboard](https://www.drawboard.com/)).

**Distribution matrix (all rows verified against distro package APIs, Flathub, Snapcraft and the FreeBSD/NetBSD/OpenBSD ports trees on 2026-11-10)**

| Viewer | Engine | Licence | Debian | Ubuntu | Arch | Flathub | Snap | FreeBSD | NetBSD | OpenBSD |
|---|---|---|---|---|---|---|---|---|---|---|
| Papers | Poppler (assumed) | GPL-2.0-or-later | 48.3/49.3 | 51.0 | extra 51.1 | ✅ | ✗ | via evince | print/evince | ✗ |
| Evince | Poppler | GPL-2.0 | 43.1 | 49~alpha | extra 48.4 | ✅ | ✅ | graphics/evince 48.1 | print/evince 48.4 | ✗ |
| Okular | Poppler | GPL-2.0+ | 22.12.3 | 26.08.3 | extra 26.08.3 | ✅ | ✅ | graphics/okular | print/okular | ✗ |
| Atril | Poppler | GPL-2.0 | 1.24.0 | 1.28.4 | extra 1.28.7 | ✗ | ✗ | graphics/atril (+atril-lite) | print/atril | ✗ |
| Xreader | Poppler | GPL-2.0 | ✗ | ✗ | extra 4.6.9 | ✗ | ⚠ snap retired | graphics/xreader 4.6.0 | ✗ | ✗ |
| Zathura | Poppler/MuPDF | zlib | 0.5.2 | 2026.10.23 | extra 2026.10.23 | ✅ | ✗ | graphics/zathura* | print/zathura* | ✗ |
| Sioyek | MuPDF | GPL-3.0 | 2.0.0+dfsg | 2.0.0+dfsg | AUR only | ✅ 2.0.0.fl1 | ✗ | ✗ | ✗ | ✗ |
| apvlv | Poppler | GPL-2.0 | 0.4.0 | 0.7.0 | AUR only | ✗ | ✗ | graphics/apvlv | ✗ | print/apvlv |
| qpdfview | Poppler | GPLv2 | 0.5.0+ds | 0.5.0+ds | AUR only | ✗ | ✗ | ✗ | print/qpdfview 0.5 | ✗ |
| mupdf / mupdf-gl | MuPDF | AGPL-3.0 | 1.21.1 | 1.27.0 | extra 1.28.5 | ✗ | ✗ | graphics/mupdf 1.28.5 | print/mupdf 1.28.5 | ✗ |
| Xpdf | Xpdf | GPL (v2/v3 dual) | 3.04 | 3.04+git | extra 4.06 | ✗ | ✗ | graphics/xpdf4 4.06 | print/xpdf 3.04 | ✗ |
| pdfpc | Poppler | GPL-3.0 | ✗ | ✗ | extra 4.7.0 | ✗ | ✗ | graphics/pdfpc | graphics/pdfpc | ✗ |
| llpp | MuPDF | GPLv3 | ✗ | ✗ | AUR 43 | ✗ | ✗ | ✗ | ✗ | ✗ |
| CorePDF | Poppler | GPL-3.0 | ✗ | ✗ | AUR 5.0.0 | ✅ 5.0.1 | ✗ | ✗ | ✗ | ✗ |
| PDF4QT | own (MIT) | MIT | ✗ | ✗ | AUR 1.7.0.0 | ✅ 1.6.0.0 | ✗ | ✗ | ✗ | print/pdf4qt |
| miro | own | AGPL-3.0 | ✗ | ✗ | AUR miro-pdf 0.12.0 | ✗ | ✗ | ✗ | ✗ | ✗ |
| Xournal++ | Poppler | GPL-2.0 | 1.1.3 | 1.3.8 | extra 1.3.8 | ✅ 1.3.8 | ✅ | graphics/xournalpp | editors/xournalpp | print/xournalpp |
| Foliate | PDF.js | GPL-3.0-or-later | 3.3.0 | 3.3.0 | extra 3.3.0 | ✅ 3.3.0 | ✅ | ✗ | ✗ | ✗ |
| CoolReader 3 | **n/a (no PDF)** | GPL-2.0 | testing only | 3.2.59 | ✗ | ✅ crqt-ng | ✗ | ✗ | ✗ | ✗ |
| PDF Arranger | Poppler | GPL-3.0-or-later | 1.11.1 | 1.13.0 | extra 1.14.0 | ✅ 1.14.0 | ✗ | graphics/pdfarranger | print/pdfarranger | print/pdfarranger |

**Linux/BSD dead or retired.** ePDFView ("Development stopped" — [ArchWiki](https://wiki.archlinux.org/title/PDF,_PS_and_DjVu)); **Foxit Reader for Linux** (releases discontinued **November 2020** — [archived forum](https://web.archive.org/web/20221006020600/https://forums.foxitsoftware.com/forum/portable-document-format-pdf-tools/foxit-reader/180532-linux-how-to-get-automatically-updates-for-foxit-reader-free-version)); **Adobe Reader for Linux** (Flathub build frozen at **9.5.5, 15 May 2013** — [Flathub](https://flathub.org/api/v2/appstream/com.adobe.Reader)); **PDF Shuffler** (predecessor of PDF Arranger, 404s); the **Xreader snap** (published by "Snap Retiring", empty channel map — [Snapcraft API](https://api.snapcraft.io/v2/snaps/info/xreader)); and **GSview**, whose Wikipedia article now redirects to Ghostscript.

### iOS and iPadOS: 346 PDF-titled apps, of which about 25 matter

The US iOS App Store returns **346 unique App Store IDs whose title contains "PDF"** for the search terms `pdf`, `pdf reader`, `pdf viewer` — but the top ~25 take essentially all the ratings: Acrobat 667,516, PDF Expert 216,577, iLovePDF 52,448, Nutrient 9,117, PDFgear 9,052, PDFelement 7,582, Smallpdf 6,897, PDF Pro 6,975 ([iTunes Search API](https://itunes.apple.com/search?term=pdf&country=us&media=software&entity=software)). New 2025–26 entrants show **0–4 ratings**, indicating near-zero share. The live App Store count therefore *overstates* the live market: by this researcher's own reckoning from the sweep, **roughly 70–80% of iOS PDF apps look dead within three years of listing** — an eyeball estimate rather than a measured statistic — because Apple does not delist abandoned apps.

**Apple's built-in system viewers (a distinct category)**

| Surface | What it does | Source |
|---|---|---|
| **Preview** (iPadOS 26+) | Apple added a **dedicated Preview app to iPad** in iPadOS 26 — "a dedicated app to view and edit PDFs, with powerful features like Apple Pencil Markup and AutoFill built in". The iPhone User Guide carries an equivalent Preview section. No App Store listing (it's a built-in OS app). | [Apple Newsroom](https://www.apple.com/newsroom/2025/06/ipados-26-introduces-powerful-new-features-that-push-ipad-even-further/), [iPad User Guide](https://support.apple.com/guide/ipad), [iPhone User Guide](https://support.apple.com/guide/iphone) |
| **Files / Quick Look** | The OS-level fallback: PDFs open in Quick Look with the full Markup toolkit (Markup, fill and sign, add text/shapes/stickers) | [iPhone User Guide — Markup](https://support.apple.com/guide/iphone) |
| **Apple Books** | "Import books, audiobooks, or PDFs"; a "Read PDFs" chapter; 143K ratings, 4.6 | [Books User Guide](https://support.apple.com/guide/books), [App Store](https://apps.apple.com/us/app/apple-books/id364709193) |
| **Freeform** | PDF **export** only ("Send a copy or PDF", "Export a board as a PDF"); a dragged PDF opens in Preview rather than rendering in-canvas | [Freeform User Guide](https://support.apple.com/guide/freeform) |

**Category leaders** (iTunes Lookup, US storefront, 2026-11-10)

| App | Developer | Price | Updated | Ratings | Store ID |
|---|---|---|---|---|---|
| Acrobat Reader: PDF Editor | Adobe Inc. | Free + IAP | 2026-10-30 | 667,516 | 469337564 |
| PDF Expert: Editor & Reader | Readdle Technologies | Free + IAP | 2026-11-09 | 216,577 | 743974925 |
| Documents - File Manager | Readdle Technologies | Free + IAP | 2026-11-06 | 635,000 | 364901807 |
| PDF Viewer by Nutrient | PSPDFKit GmbH | Free + IAP | 2026-11-06 | 9,117 | 1120099014 |
| iLovePDF - PDF Editor & Scan | ILOVEPDF S.L. | Free + IAP | 2026-11-06 | 52,448 | 1207332399 |
| PDFelement | Wondershare Technology Group | Free + IAP | 2026-11-06 | 7,582 | 1516765045 |
| PDF Hero - PDF Editor & Reader | Mosaic S.r.l. | Free + IAP | 2025-09-17 | 10,316 | 1512973255 |
| PDF Gear - PDF Editor & Reader | PDF GEAR TECH PTE. LTD. | Free + IAP | 2026-09-24 | 9,052 | 6465897558 |
| Foxit PDF Editor | FOXIT SOFTWARE INCORPORATED | Free + IAP | 2026-10-28 | 4,763 | 507040546 |
| PDF Reader - Editor & Viewer (KDAN PDF) | Kdan Mobile Software | Free + IAP | 2026-08-16 | 3,818 | 368377690 |
| Smallpdf: Scanner & PDF Editor | Smallpdf GmbH | Free + IAP | 2026-10-17 | 6,897 | 1485259500 |
| PDF Reader & Editor \| Xodo | Xodo Technologies | Free + IAP | 2026-10-29 | 1,710 | 805075929 |
| Drawboard PDF Annotate, Markup | Drawboard Pty Ltd | Free + IAP | 2026-11-02 | 2,023 | 1086503728 |
| PDF Max - Edit, Sign PDFs | Mobeera Co., Ltd | Free + IAP | 2026-10-30 | 1,178 | 540572073 |
| UPDF - AI-Powered PDF Editor | Superace Software | Free + IAP | 2026-07-02 | 704 | 1595826623 |
| DocHub: Simple PDF Form Editor | DocHub LLC | Free + IAP | 2026-10-26 | 487 | 6450960179 |
| GoodReader PDF Editor & Viewer | Good.iWare, Inc. | **$6.99** | 2026-10-01 | 13,811 | 777310222 |
| GoodReader Pro PDF Editor | Good.iWare, Inc. | **$89.99** | 2026-10-01 | 269 | 1451012117 |
| ONLYOFFICE Documents | Ascensio System SIA (Latvia) | Free + IAP | 2026-10-26 | 182 | 944896972 |
| PDF Pro - Reader Editor Forms | Dominic Rodemer | Free | 2026-10-13 | 6,975 | 454936656 |
| Highlights: PDF Reader & Notes | Jonas Myren Ribe | Free | 2026-10-19 | 1,628 | 1498912833 |
| LiquidText | LiquidText, Inc. | Free + IAP | 2026-11-06 | 6,386 | 922765270 |
| BoltPDF: Fill, Sign & Edit PDF | OBZENA LLC | Free + IAP | 2026-03-11 | — | 6748323689 |
| PDFgear OCR PDF Scanner App | PDF GEAR TECH PTE. LTD. | Free + IAP | 2026-05-12 | 2,052 | 6456407785 |

The dominant 2026 pattern is a **freemium reader plus paid-subscription editor** (Acrobat, Foxit, PDFelement, UPDF, Xodo, Drawboard), with a **one-time-purchase legacy tier** still viable for heritage apps (GoodReader $6.99 / $89.99, ComicFlow $2.99, CHMate $1.99, FineReader Pro $59.99, Bluefire Reader $4.99, PDF Ultra $1.99).

**The long tail (name evidence, not individually profiled).** Confirmed live and updated in 2026 among the 346: `PDF Reader - Easy Editor` (SPARK TECH, 4,859 ratings), `PDF Editor - Merge & Split` (Moon Technolabs), `Dark Reader: PDF Viewer`, `ReflowPDF: PDF Reader Mode`, `JustPDF: Offline PDF Reader` (Johanna Hoppe), `PDF Toolkit X`, `PDF Vault`, `Marian — PDF Reader`, `OziReader`, `DraftPlanar: PDF Plan Viewer` (architectural drawings), `PDF Watch Viewer PRO` (Apple Watch), `Aspose.PDF – Converter, Viewer` (an SDK vendor shipping a reference app). One-time-purchase outliers still listed include `TurboScan Pro` $12.99, `PDF Export Pro` $12.99, `My Scans PRO` $10.99, `PDF Reader Auto Scroll` $9.99 (last updated 2024-10-24), `PDF Studio Editor: Scan & Sign` $0.99, `PDF Reader - PDF Viewer, Edit` $0.99, `PDF Viewer - Fast & Intuitive` $0.99 ([iTunes Lookup](https://itunes.apple.com/lookup?id=946930094&country=us) and siblings).

**Niche and vertical iOS layers.** Comics and manga that open PDF alongside CBR/CBZ — **Panels** (12,707 ratings, Panels+ $14.99/yr), **Paperback** (646 ratings, last updated 2025-02-28), **Comic Book Viewer**, **ComiQuest**, **ComicFlow** ($2.99 one-time + $6.99 Pro), **YACReader** (open source, client-server), **CHMate** ($1.99 one-time) ([Applestan roundup](https://applestan.com/blog/posts/best-comic-reader-apps-iphone/)). Medical imaging is **DICOM, not PDF**: IDV, Falcon Mx, LumaDICOM, DICOM Viewer — PDF-specific medical apps are effectively absent. Court and evidence: **TrialPad** (379 ratings) is the clearest. Research managers: **Papers by ReadCube** (558), **Zotero** (436), **Readwise Reader** (592). Sheet music: MuseScore (79,744), Sibelius, Flat, Notation Pad — score editors, not PDF viewers. Accessibility/TTS: **Lextra**, **Text to Speech PDF Reader**, **Read4Me**, **PDF Ultra**, **VT PDF Voice Reader**, **PDF Docs Voice Aloud Reader HD** (last updated 2023-06-19). Enterprise DRM: **FileOpen PDF Viewer** (4 ratings) — the one case needing its own app because the file itself is encrypted. E-signature and forms: Adobe Acrobat Sign, Foxit eSign, DocuSign, pdfFiller, e-taxfiller, Form Filler, DocHub.

**iOS discontinuations and rebrands**

| Product | Status | Successor |
|---|---|---|
| **Adobe Fill & Sign** | **Retired** by Adobe ("The Adobe Fill & Sign app will soon be retired… Select Go to Acrobat Reader"); App Store ID 546812101 returns `resultCount 0` | Acrobat Reader mobile ([Adobe community](https://community.adobe.com/announcements-14/adobe-retires-fill-sign-switch-to-acrobat-reader-6729)) |
| **Foxit Reader Mobile** | Rebranded to Foxit PDF Editor Mobile from v11; legacy ID 490942701 returns `resultCount 0`; **v11 and v12 discontinued 13 Aug 2025** | Foxit PDF Editor (id 507040546) ([Foxit KB](https://kb.foxit.com/s/articles/4405095217044-What-products-are-supported)) |
| **Readdle PDF:Documents / PDF Editor** | IDs 575011558 and 576847049 removed | Documents - File Manager (id 364901807) |
| **Kdan OfficeSuite** | ID 1173724711 removed | KDAN PDF (id 368377690) |
| **PDF Studio Pro for iPad (Qoppa)** | IDs 508600138 / 562796965 removed | Xodo PDF Studio (desktop); Qoppa's iOS-facing products are an SDK and a web viewer ([qoppa.com](https://www.qoppa.com/pdfstudio/)) |
| **Soda PDF (iOS)** | ID 6739693142 removed from the US storefront (some non-US URLs still indexed) | Soda PDF Online / desktop |
| **PDFpen 6 (iOS)** | Lookup returns `resultCount 0` for US/IL/TR/DE/FR/JP — but search snippets still show live IL/TR product pages. **Treat as uncertain — probably a very recent, storefront-dependent delisting** | Nitro PDF Pro |
| **PDF Whiz** | ID 580646795 removed | — |
| **Adobe Reader (legacy iOS)** | ID 326280552 removed | Acrobat Reader |
| **Adobe Digital Editions** | Still listed but **last updated 31 Aug 2020** — de facto abandoned on iOS | Apple Books / Kindle |
| **KyBook (2016), Old PDF Reader (2016), DjVu Reader Pro (2017), QuickSearch (2017), PDF Connect Free (2017), Raedere (2018), PaperShip (2019), Bookview (2020), Feeddler (2020), vBookz (2020)** | Listed but effectively abandoned | — |
| **PDF24 on iOS** | **No App Store presence at all** — PDF24's own FAQ says "Is PDF24 available in the Google Play Store or the App Store? No, not at the moment"; it is a **PWA**, and the apps named "Pdf24" in the store are third-party squatters, not PDF24 GmbH | — ([PDF24 FAQ](https://tools.pdf24.org/en/install-app)) |
| **Sejda on iOS** | **No first-party app** — App Store hits are unrelated look-alikes | Web tools only ([sejda.com](https://www.sejda.com/)) |
| **Marvin 3** | Removed from the App Store; successor BookShelves does not support PDF | — ([BookShelves alternatives](https://getbookshelves.app/alternatives/marvin)) |

### Android: one brand leader, one ad-clone swarm, and no OS-level viewer at all

Android's PDF story has three tiers and one structural oddity: **there is no Android equivalent of macOS Preview or iOS Quick Look**. The OS ships no PDF renderer; every "system" PDF experience on Android is a *vendor app's* renderer (Google's or Samsung's). Adobe's own guidance says Android "has limited support for PDFs straight out of the box" ([Adobe](https://www.adobe.com/acrobat/hub/how-to-read-pdfs-on-android.html)). The Android file picker delegates previews to a configurable "trusted quick viewer" package ([AOSP DocumentsUI](https://source.android.com/docs/core/ota/modular-system/documentsui)).

**Android's built-in and pre-installed viewers**

| Built-in viewer | Package | Installs | Rating / reviews | Updated | Note |
|---|---|---|---|---|---|
| Google Drive ("Drive PDF Viewer") | `com.google.android.apps.docs` | 10B+ | 4.3 / 10.9M | 2026-11-03 | Overlay previewer; Gemini can interact with PDFs inside it from 9 Jan 2025; GA preview of client-side-encrypted PDFs from 15 Oct 2026 ([Workspace Updates](https://workspaceupdates.googleblog.com/2026/10/now-generally-available-preview-client-side-encrypted-PDF-and-image-files-directly-in-google-drive.html)) |
| Files by Google | `com.google.android.apps.nbu.files` | 5B+ | 4.5 / 9.12M | 2026-11-09 | Real PDF viewer with pen/highlighter/eraser annotation ([Files Help](https://support.google.com/files/answer/15949407?hl=en)) |
| Google Chrome | `com.android.chrome` | 10B+ | 4.1 / 49.6M | 2026-11-09 | Built-in PDF viewer; Edit mode with Pen/Highlighter/Eraser requires Android 12+; scanned PDFs auto-OCR **on device** ([Chrome Help](https://support.google.com/chrome/answer/16215622?hl=en&co=GENIE.Platform%3DAndroid)) |
| Samsung Browser | `com.sec.android.app.sbrowser` | 1B+ | 3.6 / 5.92M | 2026-10-30 | Chromium-based PDF viewer |
| Samsung My Files | `com.sec.android.app.myfiles` | 5B+ | 4.1 / 556K | 2026-06-29 | OEM file manager opens PDFs |
| Samsung Notes | `com.samsung.android.app.notes` | 1B+ | 4.8 / 15.5M | **2025-09-23 (stale)** | PDF import + annotate |
| Microsoft Word | `com.microsoft.office.word` | 1B+ | 4.8 / 17.8M | 2026-11-02 | Opens PDFs |
| Microsoft Copilot | `com.microsoft.office.officehubrow` | 1B+ | 4.4 / 9.3M | 2026-11-02 | Lens successor; includes scan |
| OneDrive | `com.microsoft.skydrive` | 5B+ | 4.6 / 7.42M | 2026-11-06 | Scan + PDF preview |
| Google Docs | `com.google.android.apps.docs.editors.docs` | 1B+ | 4.7 / 3M | 2026-11-09 | Opens PDF **by converting to Doc** |
| Nextcloud | `com.nextcloud.client` | 1M+ | 4.7 / 87.4K | 2026-10-28 | Built-in PDF preview |
| Notion / Evernote / Slack / WhatsApp | various | 10M+ / 100M+ / 50M+ / 10B+ | — | Oct–Nov 2026 | Secondary-functionality renderers, not PDF products |

**Tier 1 — first-party, PDF-first apps**

| App | Package | Developer | Rating / reviews | Installs | Updated | Ads / IAP |
|---|---|---|---|---|---|---|
| Acrobat Reader: PDF Converter | `com.adobe.reader` | Adobe | 4.5 / 8.07M | 500M+ | 2026-10-29 | Ads + IAP ($0.99–$299.99/mo) |
| PDF Reader & Editor: Xodo | `com.xodo.pdf.reader` | **Apryse Software Inc.** | 4.2 / 477K | 10M+ | 2026-10-28 | No ads; IAP $2.99–$109.99 |
| Foxit PDF Editor | `com.foxit.mobile.pdf.lite` | Foxit Software | 3.9 / 212K | 10M+ | 2026-10-26 | No ads; IAP |
| iLovePDF | `com.ilovepdf.www` | iLovePDF | 4.6 / 356K | 10M+ | 2026-11-04 | No ads; IAP |
| PDFelement | `com.wondershare.pdfelement` | Wondershare (Hunan) | 4.2 / 36.8K | 5M+ | 2026-11-05 | No ads; IAP |
| Smallpdf | `com.smallpdf.app.android` | Smallpdf AG | 4.4 / 125K | 5M+ | 2026-10-07 | No ads; IAP |
| PDFgear | `com.pdfeditor.pdfeditorandriod` | PDF GEAR TECH | 4.5 / 51.1K | 1M+ | 2026-11-06 | **Free, no ads, no IAP** |
| UPDF | `com.superace.updf` | Superace | 3.5 / 2.32K | 1M+ | **2026-02-06 (stale)** | No ads; IAP |
| PDF Viewer Pro | `com.pspdfkit.viewer` | **Nutrient** (ex-PSPDFKit) | 4.0 / 5.38K | 1M+ | 2026-11-02 | No ads; IAP |
| Desygner PDF Editor | `com.desygner.pdf` | Desygner | 4.4 / 185K | 10M+ | 2026-10-29 | No ads; IAP |
| DocHub | `com.dochub.android` | DocHub | 4.6 / 777 | 100K+ | 2026-11-05 | No ads; IAP |
| Lumin | `com.luminpdfapp` | Lumin PDF | 4.1 / 6.72K | 1M+ | 2026-11-08 | Free, no ads, no IAP |
| SEJDA PDF Editor & Reader | `com.sejda.pdf.tools.editorpdf` | PDF Editor by SEJDA | n/a | 10K+ | 2026-09-11 | Ads |
| Drawboard PDF | `com.drawboard.pdf` | Drawboard | **1.7** / 1.22K | 100K+ | 2026-10-19 | Free — rating collapsing |
| Squid | `com.steadfastinnovation.android.projectpapyrus` | Steadfast Innovation | 4.1 / 70.5K | 10M+ | 2026-10-31 | No ads; IAP |
| PDF Max | `com.mobeera.pdfmax` | Mobeera | **1.9** / 2.19K | 100K+ | 2026-09-24 | No ads; IAP |
| PdfMAX | `com.oklau.pdfmax` | Oklau.Tech | n/a | **5+** | 2026-10-03 | Effectively a shell |
| PDF24 (SoftEdges listing) | `com.pdfeditor24` | **SoftEdges App** (unaffiliated) | **1.1** / 159 | 50K+ | 2026-08-12 | Ads |
| ezPDF Reader | `udk.android.reader` | Unidocs | 2.8 / 25.8K | 500K+ | **2025-11-11 (stale)** | Free |
| PDF Pro | `com.kmo.pdf.editor` | PDF Office Lab | 4.1 / 111K | 10M+ | **2026-01-16 (stale)** | IAP |

*All rows read from live Play listing pages on 2026-11-10; the Play Store URL pattern is `play.google.com/store/apps/details?id=<package>`. Adobe's listing was **renamed** to "Acrobat Reader: PDF Converter" and files free reading/filling/signing while paywalling text editing ([BestAppsForAndroid](https://bestappsforandroid.com/best-pdf-editor-apps-for-android), third-party).*

**Tier 2 — the generic-clone long tail.** These are the install-count leaders, and they are ad-monetised bundleware from small studios:

| Play title | Package | Developer | Rating / reviews | Installs | Updated |
|---|---|---|---|---|---|
| PDF Reader - Easy PDF | `pdf.pdfreader.viewer.editor.free` | QR Code Scanner. | 4.3 / 1.25M | 100M+ | 2026-10-26 |
| PDF Reader App: Read All PDF | `pdfreader.pdfviewer.officetool.pdfscanner` | Trusted PDF Tools | 4.3 / 588K | 100M+ | 2026-10-29 |
| PDF Reader – PDF Viewer | `com.ezt.pdfreader.pdfviewer` | EZTech Apps | 4.1 / 579K | 100M+ | 2026-10-30 |
| Document Reader - PDF Editor | `alldocumentreader.office.viewer.filereader` | Simple Design Ltd. | 4.7 / 907K | 50M+ | 2026-11-06 |
| PDF Reader - PDF Editor | `pdf.reader.pdfviewer.pdfeditor` | Simple Design Ltd. | 4.6 / 782K | 50M+ | 2026-10-13 |
| PDF Reader, Editor & Scanner | `com.pdfviewer.pdfreader.eagle.apps` | Funsol Technologies FZE | 4.3 / 165K | 10M+ | 2026-11-03 |
| PDF Viewer Pro | `com.pdfviewer.prodoc` | Adkins Studio | 3.8 / 14.5K | 10M+ | 2026-09-04 |
| PDF Creator Pro | `com.pdfreader.creatorpro` | Xingying Tech | 3.8 / 6.82K | 5M+ | 2026-10-16 |
| PDF Reader & PDF Book Viewer | `com.pdfviewer.pdflite` | AUS Apps Studios | 4.2 / 1.94K | 500K+ | 2026-10-08 |
| PDF Reader App - PixPDF | `com.eco.pdfreader` | Eco Mobile for Work | 4.3 / 7.36K | 1M+ | 2026-10-19 |
| PDF Reader & PDF Editor | `com.toolboxpro.pdfreader.pdfeditor` | Toolbox Pro | 4.4 / 3.21K | 1M+ | 2026-11-08 |
| PDF Box | `com.wah.pdfreader.boxtool` | Wah Hub | 4.1 / 4.56K | 1M+ | 2026-10-29 |
| PDF Toolbox | `com.wydevteam.pdftoolbox` | wydevteam | 4.4 / 5.1K | 500K+ | 2026-08-05 |
| PDF Reader, Annotate on PDF | `com.ebookpdf.pdfreaderpro.allpdfviewer` | (unlisted) | 4.2 / 902 | 1M+ | 2026-10-02 |
| Fast PDF Reader: Dark Mode | `com.pp.pdfviewer` | Pavel Poley | 4.6 / 564 | 50K+ | 2026-11-06 |
| Dark Mode PDF Reader | `com.btayg.pdfdarkmode` | Bekolomaniac | 3.9 / 227 | 10K+ | 2026-08-17 |
| NightFox: Dark Mode PDF Reader | `com.sherasiya.dark_viewer` | Sherasiya Tech | n/a | 1K+ | 2026-10-07 |
| Dark Mode PDF Reader & Viewer | `com.utility.darkmodepdfreader` | Vexel Labs | n/a | 500+ | 2026-10-09 |
| PDF Studio | `com.alphay.pdfstudio` | AlphaY | n/a | 100+ | 2026-07-18 |
| PDF Studio: Editor and Tools | `com.pdfstudio.editorandtools` | Destiny Studio | n/a | 10+ | 2026-11-04 |
| Banana Studio | `com.bananastudio.app` | Syllab AI Ltd | 4.8 | 100+ | 2026-11-08 |
| PDFly: PDF Reader & Viewer | `com.dowble.pdfly` | Dowble | 4.2 | 500+ | 2026-10-31 |
| myPDF: PDF Editor & Scanner | `com.fss.pdfmaster` | FutureSoftwareSolutions | 4.0 / 59 | 10K+ | 2026-11-05 |
| PDFBox: Edit, Convert & Sign | `com.appzoneinfinity.pdfbox` | appzoneInfinity | n/a | 100+ | 2026-07-15 |

Note the name collisions: **two** apps named "PDF Studio", **two** named "PDF Max", **four** named "Dark Mode PDF Reader" — and Simple Design Ltd.'s three package variants, each with 50M+ installs and different titles, which is a package-rotation strategy typical of ad-driven publishers evading policy enforcement.

**Office-suite and e-book readers where PDF is one format among many.** WPS Office (`cn.wps.moffice_eng`, **500M+**, 4.3 / 6.02M), WPS Office Lite (50M+), MobiOffice (`com.mobisystems.office`, **100M+**, 4.6 / 1.51M), OfficeSuite Pro + PDF (**last updated 2024-07-29**), ONLYOFFICE Documents (AGPL, 1M+), Zoho Writer/Sheet/Workplace, Docs To Go (**last updated 2023-05-05**, still 50M+ installs, 3.0★), Microsoft Word, Goodnotes (**new native Android app**, 5M+, updated 2026-11-03), Noteshelf 3, Squid ([Play listings](https://play.google.com/store/apps/details?id=cn.wps.moffice_eng)). E-book tier: Kindle (100M+, 4.8 / 4.87M), **ReadEra (50M+, 4.9 / 1.6M — the highest-rated large PDF-capable reader on Android)**, Moon+ Reader, FBReader (PDF support ships as a **separate Play-distributed plugin**, `org.geometerplus.fbreader.plugin.pdf`, 5M+), Google Play Books (1B+), PocketBook reader (10M+), BookFusion, Readest, SideBooks (Japanese, 500K+), Aquile, Librera (three separate Play SKUs; its F-Droid build "renders… PDFs with PDFium"), Episteme, 微信读书/WeRead ([Play listings](https://play.google.com/store/apps/details?id=org.readera)).

**FOSS / privacy niche (F-Droid and Play).** MJ PDF (GPLv3, 4.6 / 1.87K, 100K+), MuPDF viewer and **MuPDF mini** (AGPL, read-only, 4.1 / 249), Secure PDF Viewer (GrapheneOS, 4.4 / 937), Episteme (AGPL, also on F-Droid), **PdfCraft** (MIT, Rust-native, beta v0.0.7-beta on F-Droid 27 Oct 2026), **Lector** (GPLv3, TTS with sentence highlighting), Areada ([F-Droid](https://f-droid.org/en/packages/io.github.quantember.lector)). The wider FOSS category index lists Anx Reader, Book Reader, Fossify Documents, KOReader, LxReader, Orion Viewer and others ([offa/android-foss](https://github.com/offa/android-foss)). **KOReader is F-Droid/IszyOnDroid only — all plausible Play package IDs 404.**

**Enterprise-managed viewers (a separate class).** Intelligent Hub / ex-VMware Workspace ONE (Omnissa, 10M+, 2.4★), Intune Company Portal (50M+), Microsoft Intune (1M+), SOTI MobiControl Agent, Jamf Trust (ex-Wandera, 1.9★), Appspace for Devices, eM Client (secure email). Foxit explicitly sells into this environment: "Edit PDFs within a Microsoft Intune-managed environment using Foxit PDF Editor Mobile" ([Foxit mobile](https://www.foxit.com/pdf-editor/mobile/)).

**E-ink companions and the scanner tier.** BOOX's **BooxReader** (50K+), reMarkable mobile (500K+, 2.1★), Kindle on Android (100M+). And the scanners, which are in practice the most-installed "PDF apps" on Android: **CamScanner 500M+** (4.6 / 5.07M) and **Adobe Scan 100M+** (4.6 / 3.04M), plus PDFgear Scan (100K+), Genius Scan and iScanner ([Play](https://play.google.com/store/apps/details?id=com.intsig.camscanner)).

**Android discontinuations**

| App | Package | Status | Evidence |
|---|---|---|---|
| **Microsoft Lens** | `com.microsoft.lens` | **Retired.** Removed from Play. Microsoft's own pages conflict: an Aug 2025 support page says removal from stores 15 Nov 2025; a Learn page updated 30 Jun 2026 says scanning ends 9 Mar 2026 and store removal 9 Feb 2026. Successor: Microsoft 365 Copilot, with **OneDrive** later recommended (it has a built-in scanner) | [Microsoft support](https://support.microsoft.com/en-au/topic/retirement-of-microsoft-lens-fc965de7-499d-4d38-aeae-f6e48271652d), [Microsoft Learn](https://support.microsoft.com/en-us/lens/retirement-of-microsoft-lens), [TechCrunch](https://techcrunch.com/2025/08/08/rip-microsoft-lens-a-simple-little-app-thats-getting-replaced-by-ai/) |
| **Adobe Fill & Sign** | `com.adobe.fill.sign` | Removed (404); no official statement located | Adobe Acrobat Sign (`com.adobe.echosign`, 1M+, 2.4★, updated 2026-05-12) |
| **Foxit Reader / Foxit Cloud / Foxit Mobile Suite** | `com.foxit.reader`, `com.foxit.cloud*`, `com.foxit.mobile.pdf` | Removed/merged into Foxit PDF Editor | — |
| **ABBYY FineReader PDF for Android** | `com.abbyy.*` | **Officially discontinued** — all Play IDs 404; listed by ABBYY under "Discontinued and/or Unsupported Products" | [ABBYY support](https://support.abbyy.com/hc/en-us/articles/4402182910994-How-to-purchase-a-subscription-for-ABBYY-apps-on-Android-Discontinued) |
| **Google's standalone "Google PDF Viewer"** | — | Discontinued **February 2021** — the origin of the app name users still search for | [Yashraj Solutions](https://www.yashrajsolutions.com/lightweight-pdf-reader-android) (secondary) |
| **APDFAll, InstaPDF (original), Files (Geeky Rituals)** | various | Play listings 404 | Direct lookup |
| **PDF Reflow - Book Reader** | `pdf.reader.reflow` | Removed 20 Aug 2026 (was 4 years, 2.29★, 7.1K installs) | [AppBrain](https://www.appbrain.com/app/pdf-reflow-book-reader/pdf.reader.reflow) |
| **oceanofpdf** | `com.oceanreads.app` | Removed 1 Nov 2026 | [AppBrain](https://www.appbrain.com/app/oceanofpdf/com.oceanreads.app) |
| **Readdle Documents for Android** | `com.readdle.docs` | **Never a supported Android product** — Readdle's Documents is iOS/iPadOS/macOS only; a look-alike `com.universal.file.hub` has 100+ installs | [Wikipedia Readdle](https://en.wikipedia.org/wiki/Readdle) |
| **KOReader on Play** | `com.koreader*` | **Never on Google Play** (F-Droid / IzzyOnDroid only) | All five plausible IDs 404 |
| **Still listed but dormant** | — | Docs To Go (2023-05-05), OfficeSuite Pro + PDF (2024-07-29), ezPDF Reader (2025-11-11), PDF Pro (2026-01-16), UPDF (2026-02-06), Adobe Acrobat Sign (2026-05-12), Twobird (2022-03-23) | Play "Updated on" dates |

The pattern is diagnostic: the 2025–26 Android churn is concentrated in **scanners** (Microsoft Lens died because the OS absorbed scanning) and in **vendor consolidation** (Foxit merged Reader into Editor; Adobe merged Fill & Sign into Acrobat Sign). Fewer listings does not mean less functionality — and most removals left no vendor statement at all.

### The web: three engines, ~15 viewer-capable suites, and an extension layer

Browser-native PDF viewing collapsed to **three rendering engine families** after the NPAPI plug-in era. The canonical fingerprint is MDN's `navigator.plugins` list, which hard-codes five standard names — "PDF Viewer", "Chrome PDF Viewer", "Chromium PDF Viewer", "Microsoft Edge PDF Viewer", "WebKit built-in PDF" — and returns an empty list when inline viewing is unsupported ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/plugins)); the modern replacement is `navigator.pdfViewerEnabled` ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/pdfViewerEnabled)).

| Browser family | Engine | Notable detail |
|---|---|---|
| **Chrome, Edge, Brave, Vivaldi, Opera, Samsung Internet, UC Browser, QQ Browser, Yandex, Amazon Silk, Android WebView, Chromium** | **PDFium** (BSD-3-clause) | Chromium's README calls it "the PDF plugin, its Blink-based replacement"; Edge "licenses several Adobe features and branding within its PDF viewer" ([Chromium README](https://chromium.googlesource.com/chromium/src/+/main/pdf/README.md), [List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software)) |
| **Firefox (desktop + Android), Tor Browser, Floorp, Waterfox, LibreWolf** | **pdf.js** (Apache-2.0) | pdf.js shipped in Firefox from v15 (2012), on by default from v19 (2013), and on Firefox for Android from **v111 (14 Mar 2023)**; Firefox also ships a built-in PDF editor ([Firefox](https://www.firefox.com/en-US/features/pdf-editor/), [release notes](https://www.mozilla.org/en-US/firefox/android/111.0/releasenotes/)) |
| **Safari (macOS/iOS), and every third-party iOS browser** | **PDFKit / CoreGraphics** | Apple requires all iOS browsers to use WebKit, so **on iOS there is no browser choice for PDF rendering** — Firefox on iOS is a WKWebView shell and does not run pdf.js ([PDFKit](https://developer.apple.com/documentation/pdfkit)) |
| **GNOME Web (Epiphany)** | **pdf.js** | Native PDF support added in GNOME 3.36 so rendering stays inside the browser sandbox ([Wikipedia](https://en.wikipedia.org/wiki/GNOME_Web)) |
| **Konqueror (KDE)** | **Okular/Poppler via KParts** | The one desktop browser with a third rendering path ([Wikipedia](https://en.wikipedia.org/wiki/Konqueror)) |
| **Text-mode browsers (Lynx, w3m, ELinks, links2); NetSurf, Dillo, Midori** | **No PDF engine documented** | "No built-in PDF engine documented" is the safe statement — absence of a PDF claim on project pages is not proof of incapacity |

Edge's PDF reader is the most functionally detailed of the browser viewers, and the feature list is where Edge differs from plain Chrome: view/print local, online and embedded PDFs from 79.0.309.71; form filling (no JavaScript forms); table of contents from 86.0.622.38; caret mode 87.0.664.41; inking 80.0.361.48; highlight 81.0.416.53; text notes 88.0.705.50; **read aloud** 84.0.522.63; MIP Information Protection 80.0.361.48; IRM-protected files 83.0.478.37 — with **XFA forms unsupported** ([Microsoft Learn](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-pdf)). Chrome's viewer adds on-device OCR for scanned PDFs ("The conversion is completed on your device without sending any data to Google or third parties") ([Chrome Help](https://support.google.com/chrome/answer/16215622)).

**Web-native SaaS viewers.** The market has split into viewer-capable tool suites, cloud-storage previews, and publishing readers. The verified viewer-capable suites: **Adobe Acrobat Web** ([acrobat.adobe.com](https://acrobat.adobe.com/) — *pricing unverified*, Adobe's pricing pages 403'd), **Foxit PDF Editor Web / PDF Reader Free** ([foxit.com](https://www.foxit.com/) — the live web editor host `app.foxit.com` failed DNS), **Smallpdf** ([smallpdf.com](https://smallpdf.com/) — "Over a billion users"; Free/Pro/Team tiers), **iLovePDF** ([ilovepdf.com](https://www.ilovepdf.com/) — Edit, Rotate, Forms, Sign, Redact, Compare, OCR, Repair, AI Summarizer/Translate/PDF→Markdown), **Sejda** ([sejda.com](https://www.sejda.com/)), **DocHub** ([dochub.com](https://www.dochub.com/) — "Over 100 million DocHub users worldwide"), **PDFgear Online** ([pdfgear.com/online-tools](https://www.pdfgear.com/online-tools/) — free, no sign-up, includes a "Read PDF" tool), **PDF24** ([pdf24.org](https://www.pdf24.org/en/), [tools.pdf24.org](https://tools.pdf24.org/en/)), **LightPDF** ([lightpdf.com](https://lightpdf.com/)), **DeftPDF** ([deftpdf.com](https://deftpdf.com/)), **PDFOnline** ([pdfonline.org/pdf-reader](https://www.pdfonline.org/pdf-reader)), **PDF.co** ([pdf.co](https://www.pdf.co/) — Basic $119.88/yr, Personal $299.88/yr), **Soda PDF Online** ([tools.sodapdf.com](https://tools.sodapdf.com/)), **WPS Online** ([wps.com](https://www.wps.com/) — "Read PDF", "Doc Reader"), **Zoho Writer** ([zoho.com/writer](https://www.zoho.com/writer/)), **PDFelement Cloud / Wondershare Free Online Tools** ([wondershare.com](https://www.wondershare.com/)), **pdfFiller / airSlate** ([airslate.com](https://www.airslate.com/)) and **UPDF** (site unreachable — *unverified*).

**Cloud-storage and productivity embedded viewers.** Google Drive previews PDFs in-browser and can preview client-side-encrypted PDFs; **Google Docs views PDFs as PNG images**, i.e. server-side rasterisation rather than a true renderer; Dropbox embeds **pdf.js** and supports in-preview annotations ([Dropbox Tech](https://dropbox.tech/application/annotations-on-document-previews)); Nextcloud's `files_pdfviewer` app "has become part of the Nextcloud Server release packages" and is no longer distributed via the app store ([Nextcloud](https://apps.nextcloud.com/apps/files_pdfviewer)); ownCloud ships the equivalent app; Box Preview and OneDrive/SharePoint previews exist but their documentation could not be loaded in this pass (*flag as needing verification*); Yandex 360 Disk is live ([360.yandex.com/disk](https://360.yandex.com/disk/)) while Yandex Docs URLs 404'd; Slack and LinkedIn Learning integrate pdf.js; **Notion's PDF embed block exists but explicitly supports no annotation** ([Notion](https://www.notion.com/help/embed-and-connect-other-apps), [Docento analysis](https://www.docento.app/blog/note-taking-with-pdfs-in-notion)).

**Publishing / flipbook readers** (viewers in the sense that they render uploaded PDFs, but not document readers): **Issuu**, **Yumpu**, **FlipHTML5** (behind a Cloudflare JS challenge — operating but content unverified), **Heyzine**, **PDFCoffee** ([issuu.com](https://issuu.com/), [yumpu.com](https://www.yumpu.com/en), [heyzine.com](https://heyzine.com/), [pdfcoffee.com](https://pdfcoffee.com/)).

**E-signature services that embed a real PDF viewer** (a distinct bucket, because their primary job is signing but the signing ceremony requires rendering): DocuSign, Adobe Acrobat Sign (formerly EchoSign/eSign/Adobe Sign), Dropbox Sign (formerly HelloSign), SignNow/airSlate SignNow, PandaDoc, Yousign → Youtrust, SignEasy, Zoho Sign, OneSpan Sign, eSignatures ($0.49 per contract, pay-per-use), Foxit eSign, Nitro Sign ([docusign.com](https://www.docusign.com/), [sign.dropbox.com](https://sign.dropbox.com/), [esignatures.com](https://esignatures.com/pricing)).

**Browser extensions.** The extension layer divides into pdf.js-based replacements, vendor redirects, research overlays, and launchers to desktop apps:

| Extension | Publisher | Users | Note |
|---|---|---|---|
| **PDF Viewer** (official PDF.js) | Rob Wu / pdfjs.robwu.nl | **1,000,000** | The official pdf.js Chrome extension; "offers PDF.js as the default PDF viewer in Chrome"; **contains opt-out telemetry since v1.5.285** ([CWS](https://chromewebstore.google.com/detail/pdf-viewer/oemmndcbldboiebfnladdacbdfmadadm)) |
| **Adobe Acrobat: PDF edit, convert, sign tools** | Adobe | **351,000,000** | Redirects into Acrobat Web; the largest "PDF" extension by far ([CWS](https://chromewebstore.google.com/detail/adobe-acrobat-pdf-edit-co/efaidnbmnnnibpcajpcglclefindmkaj)) |
| **Google Scholar PDF Reader** | Google | **2,000,000** | Restyles the PDF surface for papers; "makes no changes other than the presentation of PDFs" ([CWS](https://chromewebstore.google.com/detail/google-scholar-pdf-reader/dahenjhkoodjbpjheillcadbppiidmhp)) |
| **PDF Reader and Editor** | — | 70,000 | pdf.js-based replacement for the default viewer ([CWS](https://chromewebstore.google.com/detail/pdf-reader-and-editor/ieepebpjnkhaiioojkepfniodjmjjihl)) |
| **PDF Viewer** (fastpdfviewer.com) | — | 200,000 | Comments, sticky notes, dark mode, read-aloud ([CWS](https://chromewebstore.google.com/detail/pdf-viewer/jdlkkmamiaikhfampledjnhhkbeifokk)) |
| **DocHub – Sign PDF from Gmail** | DocHub | 400,000 | Vendor redirect ([CWS](https://chromewebstore.google.com/detail/dochub-sign-pdf-from-gmai/mjgcgnfikekladnkhnimljcalfibijha)) |
| **Hypothesis – Web & PDF Annotation** | Annotation Unlimited | 300,000 | Collaborative annotation on web pages, PDFs and EPUBs ([CWS](https://chromewebstore.google.com/detail/hypothesis-web-pdf-annota/bjfhmglciegochdpefhhlphglcehbmek)) |
| **Open in PDF Reader / Open in PDF Viewer** | — | 90,000 / 100,000 | Hand off to an external **desktop** app ([CWS](https://chromewebstore.google.com/detail/open-in-pdf-reader/cehiomcamjpnfmemkmpjadaclohoibgo)) |
| PDF Viewer (pdfwork), Awesome PDF Viewer, Easy PDF Viewer, PDF Dark Mode, Flexi PDF Reader, PDF Native Viewer, PDFgear, SmallPDF Free | various | 3,000–50,000 | Long tail ([CWS search](https://chromewebstore.google.com/search/native%20pdf%20viewer?hl=en)) |
| Zotero Connector, Mendeley Importer/Direct Paper Importer, Diigo | various | — | Reference capture rather than viewing ([CWS](https://chromewebstore.google.com/search/zotero%20connector?hl=en)) |

Firefox's extension market for *viewing* is nearly empty because pdf.js is built in: what survives are launchers ("Open in PDF Reader" 26,710 users; "Open in PDF Viewer" 8,348; "Open in PDF-XChange Viewer" 402; "Soda PDF Viewer" 19) and reading-mode optimisers ("doqment PDF Reader" 3,197; "Print Friendly PDF" 50,536), plus annotation tools ("Web Highlights" 2,327; "Readwise Highlighter" 5,703; "Highlighter + Notes" 6,553) ([AMO API](https://addons.mozilla.org/api/v5/addons/search/?q=pdf%20viewer&type=extension)). The Edge Add-ons catalogue could not be parsed (client-side hydration) and is **unverified**.

### E-readers and e-ink: the native-PDF versus converted-to-KFX distinction

Every mainstream e-reader renders PDF natively as a **fixed-layout** document — pan and zoom, no reflow — with exactly one exception worth knowing about. Amazon's own spec sheets separate the two: Kindle Paperwhite lists "PDF" under formats supported **natively** *and* under formats supported "through conversion" ([Amazon product page](https://www.amazon.com/All-new-Amazon-Kindle-Paperwhite-glare-free/dp/B0CFPJYX7P)). The conversion path is **Send to Kindle**, which can convert a PDF to reflowable Kindle format (KFX) or keep the original layout; a PDF transferred by USB-C is kept as a fixed-layout PDF. Amazon's "Send to Kindle" service documents are now converted to **KFX**, not AZW3 ([Bookfere, translating an Amazon email](https://bookfere.com/post/1072.html)).

| Device / platform | PDF support | Conversion? | Stylus annotation on PDF | Notes |
|---|---|---|---|---|
| **Amazon Kindle** (Basic, Paperwhite, Colorsoft, Scribe, Voyage, Oasis) | Native PDF | **Yes — optional KFX reflow via Send to Kindle** | Kindle Scribe and stylus Android/iOS apps only; **"Handwriting isn't supported in PDF documents loaded via USB-C or previously sent to your library before 11/11/2022"** | Send to Kindle web accepts 200 MB, email/desktop/Chrome 50 MB. Sideloaded PDFs on Kindle Colorsoft render monochrome only ([Amazon notes table](https://www.amazon.com/gp/help/customer/display.html?nodeId=TNtSm13k3txFI4EvDV), [Good e-Reader](https://goodereader.com/blog/kindle/sideloaded-kindle-colorsoft-pdf-files-do-not-show-up-in-color)) |
| **Kobo** (Sage, Elipsa, Elipsa 2E, Libra Colour, Clara Colour) | Native PDF on device; **the Kobo Books app on iOS supports PDF but the Android app does not** ("PDF files cannot be imported") | **No** | Kobo Stylus only on Sage, Elipsa, Elipsa 2E, Libra Colour; notes are written into non-protected PDFs and export with the file | **Kobo cannot highlight text in a PDF.** Reviewers note PDF handling has barely improved in years ([Kobo formats](https://help.kobo.com/hc/en-us/articles/360017763713-File-formats-your-Kobo-eReader-and-Kobo-Books-app-support), [Kobo Stylus](https://help.kobo.com/hc/en-us/articles/1500001927562-Write-notes-in-your-book-with-Kobo-Stylus)) |
| **PocketBook** (InkPad family, InkPad One) | Native PDF (and PDF/DRM) | **No** | InkPad One has an active pen | InkPad 3 firmware added a "faster engine (**Quick based on Pdfium**)" plus continuous scroll for fixed-layout ([PocketBook release notes](https://support.pocketbook-int.com/fw/740/u/6.5.765/rn/ww/RN_PB_InkPad_3_EN.pdf)) |
| **ONYX BOOX** (Note Air series, Tab, Go, Max, Palma 2) | Native PDF via **NeoReader** | **No** | Yes, on stylus models; markups can be **embedded into the original file** | NeoReader adds Contrast tab, Article Mode (4-column reflow), Comic Mode, Split View and OCR for scanned PDFs; some firmware opens PDFs in Boox Notes by default, requiring an explicit app chooser ([BOOX Help](https://help.boox.com/hc/en-us/articles/10701482227732-Take-Notes-on-Books), [BOOX store](https://shop.boox.com/products/palma2)) |
| **reMarkable** (Paper Pro, Paper Pro Move) | PDF import; EPUB import | **"Convert to Notebook"** subscription turns an imported PDF into an editable notebook | Yes — annotations stored as a **layer over** the source; export can flatten or keep the layer; "Adjust view" crops margins to create note space | Document support: "PDF, EPUB (importing) PDF, PNG, SVG (exporting)" ([reMarkable specs](https://remarkable.com/products/remarkable-paper/pro/details/features), [import & annotate](https://remarkable.com/explore/article/5-import-and-annotate)) |
| **KOReader** | PDF, DjVu, EPUB, FB2 and more | **Yes — K2pdfopt reflow of scanned PDFs** | Yes — writes annotations back into the PDF | Runs on Cervantes, Kindle, Kobo, PocketBook, reMarkable, Android and Linux; **not on Google Play or the App Store** — sideloaded iOS builds via GitHub releases ([GitHub](https://github.com/koreader/koreader), [docs](http://koreader.rocks/doc)) |
| **Supernote** | PDF and EPUB reading | — | Yes, but annotations are **not merged into the PDF** — they live in a `.mark` sidecar | Sidecar model: viewing on a computer requires exporting annotations to a new PDF ([Supernote support](https://support.supernote.com/en_US/organizing/contents-bookmarks-and-annotations)) |
| **Barnes & Noble NOOK** | **Discontinued** — all devices retired 2018–2024; sideloading EPUB/PDF/PDB still possible; **NOOK for Web does not support PDFs** | — | — | ([B&N retired devices](https://help.barnesandnoble.com/hc/en-us/sections/26336578607131-Retired-NOOK-Devices), [NOOK for Web](https://help.barnesandnoble.com/hc/en-us/articles/5582527139739-Using-NOOK-for-Web)) |
| **Sony Reader** | **Discontinued** — PRS-T1 (2011) supported EPUB/PDF/TXT; the Reader for PC/Mac downloads have ended | — | — | ([Wikipedia](https://en.wikipedia.org/wiki/Sony_Reader), [Sony support](https://www.sony.com/electronics/support/reader-digital-book-prs-t-series)) |
| **Bigme, Hanvon** | Native PDF + OCR to editable text | No | Yes | Evidence is reviewer teardowns, not vendor documentation ([eWritable](http://ewritable.net/brands/bigme/firmware/5-7)) |

**The three annotation persistence models.** *In-file* (BOOX/NeoReader and Kobo write notes into the PDF itself), *layered* (reMarkable keeps a layer over the source and can "duplicate a PDF with and without edits"), *sidecar* (Supernote's `.mark` file). Only the first produces a PDF a third-party reader sees identically — which matters if you annotate on one device and read on another ([Milad Alizadeh on Supernote + Sioyek](https://mil.ad/blog/2025/supernote-in-sioyek.html)).

### Embedded and ambient viewers: a distinct category, not a viewer market

PDF viewing has become a *feature* of dozens of non-PDF products. These must be counted separately, because the reader is not something a user installs. There are only **three real mechanisms**: the app embeds a browser engine (PDF.js or PDFium) in an iframe; the app ships its own rendering stack; or the app parses the PDF and never renders a page at all.

**Mail clients**

| Client | Mechanism | Verified behaviour |
|---|---|---|
| Outlook (classic, desktop) | Windows preview handlers / Reading Pane | Preview without opening; can be disabled via Trust Center → Attachment Handling → "Turn off Attachment Preview"; third-party engines can integrate (Nitro integrates its viewer into Outlook and Explorer) ([Microsoft Support](https://support.microsoft.com/en-us/office/open-save-and-edit-attachments-received-in-outlook-92f87f3f-1085-425a-87f6-08d43c19b43d), [Nitro guide](https://www.gonitro.com/user-guide/pro/article/preview-pdf-files)) |
| **New Outlook for Windows** | Built-in viewer only | "attachments in New Outlook can be only viewed on the built-in viewer of New Outlook" — you cannot redirect PDFs to Acrobat ([Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/4623392/changing-default-programs-for-viewing-attachments)) |
| **Thunderbird** | **pdf.js** integrated | "Pdf.js is integrated in Thunderbird now"; a "Preview in Thunderbird" action for the PDF content type; add-ons add more viewers ("Att-Hub Attachment Viewer", "Attachment Viewer: view in a tab") ([Mozilla bug 1663033](https://bugzilla.mozilla.org/show_bug.cgi?id=1663033), [Thunderbird add-ons](https://services.addons.thunderbird.net/en-us/thunderbird/tag/attachment?appver=any&atype=1&sort=updated)) |
| Apple Mail (macOS/iOS) | Quick Look / Preview | Tapping a PDF attachment opens it in Preview, which can complete the form ([Apple Support](https://support.apple.com/guide/iphone/open-and-view-pdfs-and-images-iph7a0cdad0c/ios)) |
| Gmail (web/Android) | Browser/OS dependent | No first-party PDF-viewer statement found — **treat as uncertain**; Chrome auto-OCRs on device |
| Fastmail | Office/ODF inline preview **only** | ".docx, .xlsx, .pptx, ODF… RTF, .doc, .xls, .ppt" — **PDF is not in Fastmail's inline-preview list** ([Fastmail Help](https://www.fastmail.help/hc/en-us/articles/360060591253-Sending-and-receiving-attachments)) |
| Proton Drive / Proton Mail | Own preview matrix; escalates to **Apple Quick Look on iOS** | PDF listed among previewable types ([Proton](https://proton.me/support/drive-previewable-file-types)) |
| Samsung Email | **Delegation only** | Attachments are downloaded and "you will be prompted to open it with a suggested app" — no in-app renderer ([Samsung Support](https://www.samsung.com/ph/support/mobile-devices/how-to-use-the-samsung-email-app-and-how-to-open-attachments-on-a-galaxy-phone)) |
| Signal | **No native PDF preview** | Signal Desktop has an open issue requesting PDF previews ([issue #1260](https://github.com/signalapp/Signal-Desktop/issues/1260)) |

**Chat and messaging**

| Client | Mechanism | Verified behaviour |
|---|---|---|
| **WhatsApp (web + Windows)** | **Adobe Acrobat embedded** — "PDF preview and editing is powered by Adobe Acrobat" | Full-screen preview, zoom, page jump, download, markup (Draw, Highlight, Underline, Strikethrough) and "Edit in Acrobat"; password-protected PDFs supported; rolled out globally from July 2026 ([WhatsApp Help](https://faq.whatsapp.com/1042420201520291), [Adobe blog](https://blog.adobe.com/en/publish/2026/07/22/acrobat-brings-powerful-pdf-workflows-to-whatsapp)) |
| Telegram | Own in-app document viewer | "common file formats like **.pdf**, .xls and .docx are opened in separate tabs of the Telegram Browser" ([Telegram FAQ](https://telegram.org/faq)) |
| Slack | pdf.js | Integrates pdf.js to preview PDFs; also link unfurls ([Wikipedia PDF.js](https://en.wikipedia.org/wiki/PDF.js)) |
| **Discord** | **Explicitly not a viewer** | "If you attach non-image files, such as a **PDF**… the files will display as embeds… and will not provide a preview" ([Discord FAQ](https://support.discord.com/hc/en-us/articles/25444343291031-File-Attachments-FAQ)) |

**Office suites, workplace and storage**

| Product | Mechanism | Note |
|---|---|---|
| **Microsoft Word** | Own renderer — **PDF Reflow** | "Word makes a copy of the PDF, converting it to a Word document and attempting to match layout"; bookmarks, tags, comments and tracked changes are lost; Word for the web can edit PDF content ([Microsoft Support](https://support.microsoft.com/en-us/word/opening-pdfs-in-word), [web](https://support.microsoft.com/en-us/office/add-a-pdf-to-your-office-file-74819342-8f00-4ab4-bcbe-0f3df15ab0dc)) |
| **Microsoft Teams** | "File Interactive Previews" — single PDFs preview inline | Thumbnails GA June CY2024; **no preview in chats with external users**; no preview for encrypted/sensitivity-labelled files ([Microsoft Support](https://support.microsoft.com/en-us/office/send-a-file-picture-or-link-in-microsoft-teams-0e930dcd-46fd-42c3-8d7d-15af4f9bcfca)) |
| PowerPoint | Inserts PDF as an OLE object, openable in slideshow | ([Microsoft Support](https://support.microsoft.com/en-us/powerpoint/insert-pdf-file-content-into-a-powerpoint-presentation)) |
| **Notion** | Iframe embed | PDF embed block exists; **"Notion's PDF viewer does not support annotations"** ([Docento](https://www.docento.app/blog/note-taking-with-pdfs-in-notion)) |
| Confluence (Atlassian) | PDF macro | "displays the content of a PDF document on a page" ([Atlassian](https://support.atlassian.com/confluence-cloud/docs/insert-the-pdf-macro/)) |
| Canva | Own import pipeline | "Import and edit PDFs in Canva" ([Canva Help](https://www.canva.com/help/import-and-edit-pdfs-canva/)) |
| Google Drive / Docs / OneDrive / SharePoint / Box / Dropbox / Nextcloud / ownCloud / Yandex Disk | pdf.js or iframe embeds; Google Docs rasterises to PNG | See the web section above |
| Zoom Docs | Opens the document in a **browser window** and screen-shares it | ([Zoom](https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0075023)) |

**OS shells and platform viewers**

| Surface | Note |
|---|---|
| Chrome desktop | View, search, edit, highlight, draw, add text, fill, sign; on-device OCR for scans ([Chrome Help](https://support.google.com/chrome/answer/16215622)) |
| **ChromeOS Gallery app** | View and edit PDFs (fill forms, text annotations, highlights, free-hand signature); "Extract text from PDF" on-device OCR for screen-reader users; PDFs open in Gallery by default but then "you can't add text annotations" ([Chromebook Help](https://support.google.com/chromebook/answer/12453461)) |
| **Android Jetpack PDF viewer (`androidx.pdf`)** | The platform embeddable viewer: open, search, select, zoom, scroll, save annotations; `PdfRenderer` gained form-editing APIs in Android 15 ([Android Developers](https://developer.android.com/develop/ui/views/layout/pdf/pdf-viewer)) |
| Chrome for Android | Inline PDF via Jetpack, behind "Open PDF Inline on Android" flags (Android 15+, and 12–14 with SDK Extension 13) ([Android Authority](https://www.androidauthority.com/open-pdf-files-chrome-android-3505618/), secondary) |
| macOS Preview / Apple Books | See the macOS and iOS sections |
| Edge | See the web section |

**AI assistants — PDF as an input modality, not a rendered view**

| Assistant | Behaviour | Source |
|---|---|---|
| **ChatGPT** | Upload a PDF and ask questions; single file up to 512 MB with a ~2M token cap | [ChatGPT — Use ChatGPT with PDFs](https://chatgpt.com/features/chat-with-pdfs) |
| **Claude** | Documents API with a dedicated "PDF support" section and a Files API upload example (`document.pdf`, MIME `application/pdf`) | [Anthropic docs](https://docs.anthropic.com/en/docs/build-with-claude/files) |
| **Gemini Notebook** (formerly NotebookLM, renamed July 2026) | Up to 50 sources per notebook, ~500,000 words per source; image-only PDFs work, mixed text+image PDFs "may not be processed well" | [aiusebase](https://aiusebase.com/ai-pdf-reader/) (secondary) |
| **Microsoft Copilot** | PDF upload in Windows, Edge and mobile (50 MB cap, one document per session); no native PDF chat inside Word/Excel/Teams | [datastudios](https://www.datastudios.org/post/can-copilot-read-uploaded-pdfs-in-a-chatbot-like-chatgpt-does) (aggregator) |
| **Edge "Ask Copilot"** | Summarises the PDF currently open in Edge's reader | [Microsoft Edge](https://explore.microsoft.com/en-us/edge/features/pdf-reader) |

**Ambient surfaces where PDF is deliberately absent.** CarPlay's 2026 developer guide enumerates eleven app categories — audio, communication, driving task, EV charging, fueling, navigation, parking, public safety, quick food ordering, video, voice-based conversational — and **none of them is document viewing**, so in-car PDF reading is limited to phone projection or audiobooks ([CarPlay guide](https://developer.apple.com/download/files/CarPlay-Developer-Guide.pdf)). Printer and scanner embedded web servers (HP EWS, Brother Web Based Management, Canon Remote UI, Epson Web Config, Lexmark EWS) are **device-management interfaces** whose PDF settings govern *output* format; no manufacturer documentation shows them rendering an arbitrary user PDF ([Lexmark](https://publications.lexmark.com/publications/Embedded_Web_Server/AG/html/en/ews-configuring-scan-settings-group.html)).

### Vertical and enterprise specialists: mostly a viewer inside a system of record

Vertical PDF viewing is rarely a standalone app. It is almost always **PDF rendering embedded in a domain system of record**, which is why a census should list the host platform and its rendering surface rather than inventing a "vertical viewer" product per vertical.

| Vertical | Host platform and PDF surface |
|---|---|
| **Legal / courts** | **PACER + CM/ECF** — the US federal filing system where "Documents filed electronically must be submitted as a PDF"; **CourtListener / RECAP** — free law with millions of opinions rendered inline, RECAP built on browser extensions and originally harvesting scanned PDFs; **Caselaw Access Project**; **Westlaw, Lexis+, Bloomberg Law** — proprietary web applications that deliver documents for viewing and printing; **vLex Justis**, **Justia**. **Casetext is dead** (Thomson Reuters closed the $650M acquisition in August 2023; subscriptions ended 31 March 2025, service ended 1 April 2025) and **FindLaw was sold to Internet Brands** (announced 3 October 2024) ([CM/ECF](https://en.wikipedia.org/wiki/CM/ECF), [PACER](https://pacer.uscourts.gov/), [CourtListener](https://www.courtlistener.com/), [TR/Casetext](https://www.thomsonreuters.com/en/press-releases/2023/august/thomson-reuters-completes-acquisition-of-casetext-inc), [TR/Internet Brands](https://ir.thomsonreuters.com/static-files/a4ccef57-38eb-4d33-99db-334e9247999e)) |
| **Medical / imaging** | The **DICOM standard itself defines PDF viewing**: PS3.3 §A.45 "Encapsulated PDF IOD" and Supplement 104 "DICOM Encapsulation of PDF Documents" ([DICOM PS3.3 §A.45](https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_a.45.html)). Viewers: **OsiriX MD** (imports/exports PDF), **Horos** (free open-source OsiriX fork), **RadiAnt DICOM Viewer** (exports views to PDF), **OHIF** (browser-based), **Weasis**, **MicroDicom**, **3D Slicer** ([Weasis comparison](https://weasis.org/en/dicom-viewer-comparison/), [UCSF CGL](https://www.cgl.ucsf.edu/home/meng/dicom/viewers.html)) |
| **CAD / engineering** | PDF is the *deliverable*, and tools import PDF geometry back into CAD: **DraftSight** ("allows users to Import and refine data from **PDF**, DGN, CATIA"), **AutoCAD/SolidWorks** (insert PDF content as blocks, vector PDF geometry), **eDrawings Viewer** (free), **Autodesk Viewers** ([DraftSight](https://www.draftsight.com/media/import-pdf-drawings), [AutoCAD→DraftSight guide](https://www.solidworks.com/sites/default/files/2021-05/ebook-AutoCAD-to-DraftSight.pdf)) |
| **Construction / AEC** | **Bluebeam Revu 21**, **Bluebeam Max** (AI subscription), **Bluebeam Studio** (live multi-user sessions), **Bluebeam Vu** (free iPad viewer), **Studio Server**; **Bentley ProjectWise** hosts the Bluebeam Studio integration; **Autodesk Forma Build** (formerly PlanGrid → Autodesk Build) — PlanGrid is "no longer available for purchase by net-new customers" ([Autodesk](https://investors.autodesk.com/news-releases/news-release-details/autodesk-completes-plangrid-acquisition), [Bluebeam newsroom](https://press.bluebeam.com/)) |
| **Education / assessment** | **Gradescope** (Turnitin) — students upload PDFs, integrates with Canvas, Blackboard, Brightspace, Moodle and Sakai; LMS PDF submission views ([Turnitin](https://www.turnitin.com/products/gradescope/), [Gradescope guide](https://guides.gradescope.com/hc/en-us/articles/21864315441677-Submitting-a-PDF-for-an-assignment)) |
| **Research / academia** | **Zotero** (open source, iOS app plus community Android apps for reading and annotating PDFs), **Mendeley**, **Paperpile**, **EndNote**, **JabRef**, **Utopia Documents** (semantic scientific reader with public comments and link-outs to scientific databases), **Papers by ReadCube**, **Readwise Reader**, **Qiqqa** |
| **Enterprise DRM** | **Javelin PDF Reader** (Drumlin Security) — **still shipping in 2026** for Windows 8/10/11, macOS 10.13+, Android 7+ and iOS 9+, viewing Drumlin's encrypted PDFs with printing limits, expiry, watermarking and usage tracking ([Wikipedia](https://en.wikipedia.org/wiki/Javelin_PDF_Reader)); **FileOpen PDF Viewer** (iOS) for FileOpen-encrypted documents; **Microsoft Intune app protection** wrapping mainstream readers, and Adobe's "Enroll in Intune in Acrobat on mobile" flow ([Microsoft Learn](https://learn.microsoft.com/en-us/intune/app-management/protection/ref-settings-ios)) |
| **E-signature / workflow** | DocuSign, Adobe Acrobat Sign, Dropbox Sign, OneSpan Sign, SignNow, PandaDoc, Yousign, Zoho Sign, eSignatures, plus open-source **DocuSeal** (self-hostable, with an embedded signing component) and **Documenso** ([DocuSeal](https://www.docuseal.com/), [Documenso](https://documenso.com/)) |
| **SDK-only (no end-user viewer)** | iText, Apache PDFBox, PDFsharp, libHaru, OpenPDF, TCPDF, JasperReports, BIRT, Flying Saucer, Ghostscript-as-library. Vendors that *do* ship a viewer: **Apryse** (formerly PDFTron — `pdftron.com` redirects to `apryse.com`), **Nutrient** (formerly PSPDFKit), **Syncfusion** (.NET MAUI and Blazor viewers), **Telerik** (Blazor, KendoReact, Design System Kit), **EmbedPDF** (Apache-2.0, PDFium-based), **ngx-extended-pdf-viewer** (Angular) ([Apryse WebViewer](https://apryse.com/products/webviewer), [Syncfusion](https://www.syncfusion.com/pdf-viewer-sdk), [EmbedPDF](https://github.com/embedpdf/embed-pdf-viewer)) |

**Accessibility is a vertical of its own.** The de-facto accessible-PDF stack in 2026 is **tagged PDF/UA source → Acrobat Reader/Pro → JAWS or NVDA on Windows**. Acrobat's "Prepare for accessibility" workflow checks PDF/UA and WCAG 2.0 and auto-tags documents; PAC is a free PDF/UA checker; Section508.gov warns that Adobe's read-aloud "does not use any accessibility tags and is therefore unsuitable for a test"; and the PowerMapper matrix (Dec 2025 / Jul 2026) shows browsers failing to convey document structure — NVDA with Chrome 143 "Reads some document text fragments, but no image descriptions", VoiceOver macOS with Safari "Reads partial document text, but no indication of document roles" ([Adobe accessibility](https://www.adobe.com/au/accessibility/products/acrobat.html), [University of Washington](https://www.washington.edu/accesstech/documents/check-pdfs), [Section508.gov](https://www.section508.gov/training/pdfs/aed-cop-pdf02/), [PowerMapper](https://www.powermapper.com/tests/screen-readers/pdf/pdf-untagged)). One consultancy states flatly that "all browsers are unsuitable for testing" and that testing should be done on Windows with NVDA or JAWS ([Netz-barrierefrei](https://netz-barrierefrei.de/en/checking-pdf-nvda.html)) — a claim that should be re-verified against Apple's own documentation before being stated flatly.

### China and Asia: a structurally distinct market, not a variant of the Western one

China has **two structurally distinct PDF-viewing markets that Western store research cannot see**. On iOS 中国区 the installed base is dominated by *suite-with-embedded-viewer* apps: WPS Office at **1,893,225 ratings** and CamScanner 扫描全能王 at **6,700,576 ratings** dwarf every dedicated reader, with 福昕PDF阅读器 (Foxit China, **16,655 ratings**) the only genuinely PDF-first Chinese app with mass adoption ([iTunes Lookup, country=cn](https://itunes.apple.com/lookup?id=599852710&country=cn)). On Android (应用宝) the market is not Foxit-vs-Adobe but a long tail of **~35–40 near-identical small-vendor clones**; of 20 sampled, **18 are absent from Google Play** ([MyApp](https://sj.qq.com/search?q=PDF%E9%98%85%E8%AF%BB%E5%99%A8)).

**The storefront-disjoint pattern.** Three Chinese vendors each ship **two iOS listings with different bundle IDs and disjoint storefront footprints**, so a census keyed on Apple ID double-counts and one keyed on bundle ID wrongly assumes global availability:

| Vendor | Listing A | Listing B | Listing C |
|---|---|---|---|
| **Kingsoft / WPS** | id **599852710**, bundle `com.kingsoft.www.office.wpsoffice`, **CN only** — 1,893,225 ratings | id **1491101673**, bundle `com.kingsoft.office.g.wpsoffice`, **everywhere except CN** — 18,561 US / 32,184 ID / 13,213 VN / 8,470 MY / 4,113 TH / 1,668 JP / 1,531 SG / 649 KR | id **1612425140**, WPS PDF 独立版, **CN only**, 95 ratings, last updated **2024-04-26** (dormant) — a China-only PDF-only product line that exists nowhere else |
| **Foxit** | id **507040546**, bundle `com.foxitcorporation.reader`, live in US/KR/TH/ID/VN — **not CN, not JP** (4,763 US / 1,461 KR) | id **1505441434**, 福昕PDF阅读器, bundle `…reader.fw`, **CN only** — 16,655 ratings | id **6447416569**, Foxit PDF Editor日本語版, bundle `com.foxit.co.jp.editor`, **JP only** — **5 ratings** |
| **Wondershare** | id **1516765045**, bundle `com.wondershare.PDFelement.app` — global, current (v6.1.22, 2026-11-06) | id **1150215996**, bundle `com.wondershare.PDFelement.Lite`, Hunan entity — **dormant** (v6.0.6, last updated 2024-01-08) yet live in **CN (4,370 ratings) and JP (367)** | — |

**The Chinese Android reskin farm.** Package names of the form `com.tencent.pcgame.*`, `com.shamen*.*`, `com.jiangxiak.*`, `com.yuangui.pcapp.*` are **the same binaries resold under many display names**: 极速/元圭/青苹/光速/金舟/闪电/易读/盒子 all share a `…pcapp.<name>pdfyueduqi` package shape. Counting them individually would inflate the Chinese dedicated-reader count by **3–5×** ([MyApp detail pages](https://sj.qq.com/appdetail/com.xundupdf.reader)). Sampling 43 packages from MyApp, only `com.foxit.mobile.pdf.lite` (10M+ on Play) and `com.wondershare.pdfelement` (5M+) are also published on Google Play — roughly **90% of Chinese-store PDF apps are invisible to Western researchers**.

**China iOS, dedicated PDF-first apps (selected, by rating count)**

| App | Developer | Ratings | Notes |
|---|---|---|---|
| 扫描全能王 (CamScanner) | INTSIG | **6,700,576** | The #1 PDF-adjacent app in the CN storefront — and a scanner that also reads |
| 福昕PDF阅读器 (Foxit China) | Fuzhou Foxit | 16,655 | Separate iOS app from the global Foxit PDF Editor |
| PDF 点睛 (PDF Expert, CN title) | Readdle | 109,160 | Same binary as the global app |
| PDF Pro | Dominic Rodemer | 8,332 | Global developer, CN storefront |
| PDF Viewer by Nutrient | PSPDFKit GmbH | 9,027 | |
| PDF Gear | PDF GEAR TECH (Singapore) | 3,877 | |
| iLovePDF | iLovePDF | 18,160 | |
| 夸克扫描王 (Quark Scan) | Guangzhou Dongyue | 29,906 | Scanner/PDF editor inside the Quark super-app |
| PDFelement (Hunan build) | Wondershare Hunan | 4,370 | Dormant since 2024-01-08 |
| 万兴PDF (PDFelement global) | Wondershare Group | 541 | |
| PDF 文档管家 | Shenzhen Miguo Qudong | 951 | |
| PDF Mpjex | Beijing Yima | 4,291 | |
| 迅读PDF | Chengdu Aishang | 328 | |
| WPS PDF 独立版 | Kingsoft | 95 | Dormant; CN-only |
| 傲软PDF编辑 (ApowerPDF CN) | Wangxu | 16 | Last updated 2022-07-20 |

**China iOS, suites with an embedded viewer** (the category that actually dominates Chinese PDF use): WPS Office (1,893,225), 百度网盘 (931,455), 夸克 (659,870), 百度文库 (519,822), 石墨文档 (246,824), 微信 (8,137,279), QQ (2,290,133), 钉钉 (2,869,487), 腾讯文档 (156,191), 阿里云盘 (160,496), 金山文档 (109,715), 企业微信 (175,933), 腾讯微云 (136,442), 中国移动云盘 (13,991), 微信读书 (1,707,982), 百度阅读 (466,236), QQ阅读 (424,270), 多看 (65,684), 360浏览器 (139,315), QQ浏览器 (810,634).

**A national format, not a national reader.** China's PDF competitor is **OFD (Open Fixed Document Format), specified as GB/T 33190-2016**, which is visible in-app — the MyApp listing for PDF+ (`com.maruitech.pdfplus`) advertises "OFD转PDF", and the kkFileView fork family lists OFD among supported types ([MyApp](https://sj.qq.com/appdetail/com.maruitech.pdfplus), [GitHub](https://github.com/gaoxingzaq/kkFileView)). No primary source was found for a "national standard PDF reader" procurement programme — **treat that claim as unverified**.

**Japan.** A mature, incumbent-dominated, **low-growth** market with almost no domestic PDF-first challenger: Acrobat Reader 109,086 JP ratings, PDF Expert 43,807, and beyond that the chart is filled with *scanners* — Adobe Scan 321,483, CamScanner 75,188, iScanner 23,462, Scanner Pro 15,619. The one Japan-specific PDF product, Foxit PDF Editor日本語版, is a **Japanese-localised Foxit build with 5 ratings** — a distribution entity, not an innovator ([iTunes Search, country=jp](https://itunes.apple.com/search?term=pdf&country=jp&entity=software&limit=200)). WPS in Japan has just **1,668** JP ratings against 1,893,225 in China — a ~1,135× gap — and Japanese Wikipedia notes that "日文版则需要付费方可使用" (the Japanese version requires payment) ([Wikipedia zh](https://zh.wikipedia.org/wiki/%E9%87%91%E5%B1%B1%E8%BD%AF%E4%BB%B6)). Xodo, "everywhere" elsewhere, has **111** JP ratings. The JP-specific business tooling — 履歴書作成 (WEBDIA, 11,635), らくらく履歴書 (2,951), netprint (FUJIFILM, 12,463), ScanSnap Home (PFU, 2,794), DocuWorks Viewer Light 10 (97) — is PDF-*adjacent*, not PDF viewers.

**Korea.** The most nationally distinctive Asian market, dominated by **Hangul-native office suites**: **Polaris Office "PDF & Docs" (87,835)** and **Polaris Viewer (12,310)**, with **Acrobat Reader third at 27,435**. Hancom's 한컴오피스 Viewer has 3,852 ratings but a 2.56★ rating. The only Korean-developed dedicated PDF app is **알PDF (ALPDF) by ESTsoft** (4.61 / 283), the one such app with a multi-market rollout (CN/JP/KR/US/ID) ([iTunes Lookup](https://itunes.apple.com/lookup?id=6738806904&country=kr)). The most internationally successful Korean PDF-adjacent product is **ReadMe** (GwangBeom Park), a novel/comic reader — **1,892 KR ratings vs 38 US, 4 JP, 2 CN, 0 ID** — which illustrates the caution against conflating "reads PDFs" with "PDF viewer" ([iTunes Lookup](https://itunes.apple.com/lookup?id=1438616606&country=kr)). Also Korean: Komi Reader (5,900 KR ratings, ₩6,600), Manga Viewer - CBZ(CBR) Reader (2,791), LiBook (44).

**Southeast Asia.** A Western-brand market with one exception. WPS Office's global listing beats Adobe Acrobat in **Indonesia (32,184 vs 19,461)** and **Vietnam (13,213 vs 10,299)**, and loses in the Philippines, Thailand, Malaysia, Singapore, Japan and Korea. CamScanner (Chinese) is the largest PDF-adjacent app in SEA — 438,106 ID ratings, 439,930 VN, 178,793 PH — larger than Adobe Acrobat in both Indonesia and Vietnam. **No SEA-local PDF-viewer champion exists**; the only local names are micro-developer apps in the hundreds of ratings. Two Chinese-developed apps are **more popular in SEA than in China**: Hefei T-Stack's **Kilonotes** (7,622 TH ratings, same binary as 千本笔记) and 俐 马's **Epub阅读器** (2,991 VN / 3,282 PH / 643 ID / 512 TH vs 14,138 CN) ([iTunes](https://itunes.apple.com/lookup?id=1514322479&country=th)).

**Chinese-developed open-source PDF tooling**: **kkFileView** (Java, **14,839★**, the dominant Chinese OSS online document/PDF preview server, widely deployed on Alibaba/Tencent/Huawei Cloud), `axipo/pdfTranslator` (797★), `zstar1003/FreePDF` (394★), `Laomai-codefee/pdfjs-annotation-extension` (330★), `LonelyPluto/PdfViewerDemo` (160★), `smuyyh/BookReader` (任阅, 6,971★), `QDqiaodong/Reader` (111★), `Chenchicheng/file_viewer` (79★) ([GitHub API](https://api.github.com/repos/kekingcn/kkFileView), [search](https://api.github.com/search/repositories?q=PdfCraft+pdf)).

### Defunct platforms and the readers that served them

Across every defunct platform, PDF viewing was served either by **one Adobe port repeated across devices** or by **one Unix-family engine ported to a hobby platform**.

| Platform | Readers that served it | Notes |
|---|---|---|
| **Palm OS** | **Adobe Reader for Palm OS** (v3.05 recommended with Acrobat 6.0) and third-party **PalmPDF** (MetaView), **PocketXpdf** | The Palm build is the **only Adobe mobile build that required a Windows-side converter/transfer client**; every other Adobe mobile version "can read PDF files directly without requiring conversion" ([PalmDB](https://palmdb.net/app/adobe-reader), [TUCOWS archive](https://archive.org/details/tucows_173536_Adobe_Reader), [MobileRead wiki](https://wiki.mobileread.com/wiki/Adobe_Reader)) |
| **Windows CE / Pocket PC / Windows Mobile** | **Adobe Reader for Pocket PC** 1.0 and 2.0 (Oct 2004, free, ~7 MB), **Foxit mobile** (paid), **PocketXpdf** | Adobe's Pocket PC build had Reflow (default, tagged PDFs) and Layout modes; the era's install reality was ActiveSync pushing a desktop .exe ([Adobe help](https://p2infohouse.org/ref/45/44924.pdf), [install reality](https://www.abdevelopment.ca/blog/reading-pdfs-windows-mobile-device/)) |
| **Windows Phone** | **Microsoft PDF Reader** (first-party, Nov 2012, WP8), Adobe Reader (same engine as iOS/Android/BlackBerry) | Windows Phone 7 had **no** first-party PDF viewer; Windows 8's built-in "Microsoft Reader" was discontinued ([Windows Central](https://www.windowscentral.com/pdf-reader-available-windows-phone-8), [List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software)) |
| **BlackBerry OS / BlackBerry 10** | **Adobe Reader** (pre-installed on all BB10 devices; invocation IDs `com.rim.bb.app.adobeReader`), **DataViz Documents To Go / PDF To Go** | Reader modes: single page, continuous scroll, text reflow ([MERLOT](https://www.merlot.org/merlot/viewMaterial.htm?id=819230), [Adobe guide PDF](https://www.fichier-pdf.fr/2016/07/17/prise-en-main-de-adobe-reader/prise-en-main-de-adobe-reader.pdf)) |
| **Symbian / Nokia S60 / Series 80 / Communicator** | **Adobe Reader 1.5 in S60 firmware**, **Adobe Reader 2.5** (Quickoffice-built, ~$20), **Adobe Reader LE** (free, on E-series and Communicator 9210–9500), third-party **PDF+** and **Piscel smart office** | Adobe positioned LE for low-memory handsets, car navigation systems, printers and e-book devices ([All About Symbian](https://allaboutsymbian.com/reviews/item/Adobe_Reader_25.php), [Nokia 9300i guide](https://download-support.webapps.microsoft.com/phones/files/guides/Nokia_9300i_Adobe_Reader_en.pdf)) |
| **Maemo / MeeGo / Nokia N900 / Sailfish** | **Evince** (Wikipedia's only listed mobile PDF viewer for Maemo) | The N900 ran Maemo 5, so PDF came from the Linux desktop stack; Sailfish is a MeeGo/Mer derivative, likewise Qt/Poppler |
| **Java ME / J2ME feature phones** | **130+ PDF Java apps** catalogued for J2ME handsets; a 2007 review of "Reader of Adobe PDF texts on J2ME mobile phones" across Sony Ericsson, Nokia Series 40, Motorola and LG | Complex multi-column documents "do not always" render well ([J2ME catalogue](https://mobile.phoneky.com/java-software/pdf)) |
| **RISC OS / Acorn** | **!PDF v0.73a**, **!Pdf v0.92**, the RISC OS **"PDF" application** (a port of Xpdf developing Leo Smiers' earlier PDF program), **Ghostscript**, **RiScript** | The **only legacy platform with a bespoke PDF lineage** (Smiers → Xpdf port → !PDF) ([mcelroy.com.au](https://mcelroy.com.au/free-pdf-readers/), [iconbar](https://www.pdf.iconbar.com/)) |
| **Amiga** | **XpdfReader** (Cygnix/X11 build), **RNOPDF** (v1.6, ppc-morphos), **gsaview** (Ghostscript 5.1.0), PageStream (DTP) | The Xpdf engine also fronted BePDF (BeOS) and '!PDF (RISC OS) ([Aminet RNOPDF](https://aminet.net/package/gfx/show/RNOPDF), [Aminet gsaview](https://aminet.net/package/text/dtp/gsaview)) |
| **Atari ST/TT/Falcon/Jaguar/Lynx** | **Porthos** (invers Software, 2001), **gemgs**/Ghostscript (ported by 1996) | ([ST-Computer](https://en.st-computer.org/news/2001/10/17/pdf-viewer-for-the-atari/), [Atarimania](https://www.atarimania.com/games/atari-st-utilities-ghostscript-46265)) |
| **Psion EPOC / Series 3/5/7** | **"PDF — EPOC reader for Adobe Portable Document Format documents"** (mBrain Software) | Snippet-only source ([vigay.com](https://www.vigay.com/psion/links.html)) |
| **Early e-ink / e-book (1998–2016)** | **Rocket eBook** (NuvoMedia, proprietary RB format only), **Franklin eBookMan** (1999–2002), **Cybook** (Cytale → Bookeen), **Sony Librié / PRS series**, **Adobe Digital Editions** as the standard PDF engine on dedicated readers | "Most dedicated eBook Readers use Adobe Digital Editions to read PDF files" ([MobileRead wiki](https://wiki.mobileread.com/wiki/Adobe_Reader)) |

**The pre-Adobe landscape.** PDF 1.0 shipped in 1993 with Adobe's reader code-named **Carousel**; Acrobat launched 15 June 1993 at $50/user for DOS/Mac and was distributed free from version 2.0 onwards; the pre-Adobe competitors Adobe had to beat were **Common Ground, Envoy (WordPerfect), Folio Views, Replica, WorldView and DjVu** ([History of PDF](https://en.wikipedia.org/wiki/History_of_PDF), [Adobe Acrobat](https://en.wikipedia.org/wiki/Adobe_Acrobat)). The claim that **Summus Document Processor predated Acrobat in 1991/92 could not be verified** — Wikipedia has no article on it and a full-text search for the exact phrase returns zero hits.

---

## Discontinued, renamed and absorbed: the master cross-platform table

Names outlive products, so a name-keyed census systematically over-counts dead software and under-counts live software. This table is the consolidated rename-and-replacement ledger across every platform covered above.

| Product | Fate | What replaced it | Source |
|---|---|---|---|
| **Adobe Acrobat Reader 2020 / Acrobat 2020** | End of support **30 Nov 2025** (extended from 1 June 2025); perpetual 2020 licences stopped working after 30 Nov 2024 | Current continuous-track Acrobat; perpetual sales ended 15 July 2024 | [Adobe FAQ](https://helpx.adobe.com/acrobat/faq-acrobat-2020.html), [EOL matrix](https://helpx.adobe.com/support/programs/eol-matrix.html), [Schneider IT](https://www.schneider.im/adobe-acrobat-perpetual-end-of-sales-support/) |
| **Acrobat Reader 3→XI, Classic 2015** | Each generation ends at a documented OS milestone (Reader 3 = last for Win 3.1x; 4 = last for NT 3.51; 5 = last for Win 95; 6 = last for Win 98/Me and the renaming to "Adobe Reader"; 7 = first mandatory activation; 8.x support ended Nov 2011; 9.x support ended 26 Jun 2013; 10/X ended 15 Nov 2015; XI ended 15 Oct 2017) | Successive Acrobat generations; Reader 6.0 (July 2003) is where "Acrobat Reader" became "Adobe Reader", reversed in 2015 with DC | [Version history](https://en.wikipedia.org/wiki/Adobe_Acrobat_version_history) |
| **Adobe Reader Touch** (Windows 8/8.1) | EOL **13 Oct 2021**, removed from the Windows Store | Acrobat Reader desktop | [Adobe KB](https://helpx.adobe.com/acrobat/kb/eol-adobe-reader-touch-version-2016.html) |
| **Adobe Fill & Sign** (iOS and Android) | **Retired** — iOS ID 546812101 returns `resultCount 0`; Android package 404s | Acrobat Reader mobile / Adobe Acrobat Sign | [Adobe community](https://community.adobe.com/announcements-14/adobe-retires-fill-sign-switch-to-acrobat-reader-6729) |
| **Adobe Reader Mobile engine branch** (iOS 10.1–16.x, Android 10.0+, BlackBerry, Windows Phone) | Superseded by the current Acrobat Reader; the same engine powered Reader Touch | Modern Acrobat Reader | [Version history](https://en.wikipedia.org/wiki/Adobe_Acrobat_version_history) |
| **Adobe Reader for Linux** | **Frozen at 9.5.5 (2013)** — the last Acrobat/Reader build ever installable on Unix/Linux | Nothing on Linux; use Okular, Papers, Evince | [Flathub](https://flathub.org/api/v2/appstream/com.adobe.Reader) |
| **Adobe Digital Editions** | Support and development **transferred to Wipro Engineering – Connected Services (July 2025)**; sign-in via ByteBooks; iOS listing last updated 31 Aug 2020 | Apple Books, Kindle (on iOS); ADE continues as a desktop e-book+PDF reader | [Wikipedia](https://en.wikipedia.org/wiki/Adobe_Digital_Editions) |
| **Microsoft Lens** (iOS/Android) | **Retired** — store removal dates conflict between two Microsoft pages (15 Nov 2025 vs 9 Feb 2026) | Microsoft 365 Copilot, then OneDrive's built-in scanner | [Microsoft Learn](https://support.microsoft.com/en-us/lens/retirement-of-microsoft-lens) |
| **Microsoft Reader** (Windows 8 built-in) | Discontinued | No modern Windows built-in equivalent verified | [List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software) |
| **Foxit Reader Mobile → Foxit PDF Editor Mobile** | Rebrand from v11; **v11 and v12 discontinued 13 Aug 2025**; legacy IDs removed | Foxit PDF Editor | [Foxit KB](https://kb.foxit.com/s/articles/4405095217044-What-products-are-supported) |
| **Foxit Reader for Linux** | Releases discontinued **Nov 2020** | Okular/Papers; a stale AUR wrapper remains | [ArchWiki](https://wiki.archlinux.org/title/PDF,_PS_and_DjVu) |
| **Foxit PDF Printer (in Reader)** | Removed after v9.7.2, May 2020; Foxit said in June 2021 it will not return | Separate PDF creation products | [Version history](https://www.foxitsoftware.com/pdf-reader/version-history.php) |
| **PDFpen / PDFpen Pro → Nitro** | Acquired by Nitro in **summer 2021**; the PDFpen names were replaced in the Mac App Store; Nitro ships a migrator | Nitro PDF Pro | [9to5Mac](https://9to5mac.com/2021/06/28/pdfpen-sold/) |
| **Qoppa PDF Studio / PDF Studio Viewer → Xodo PDF Studio** | Qoppa acquired by Apryse Aug 2023; final release 2024.0.0 (18 Apr 2024); **support ended April 2026** | Xodo PDF Studio (Windows/Mac/Linux) | [Wikipedia](https://en.wikipedia.org/wiki/PDF_Studio) |
| **PDF-XChange Viewer → PDF-XChange Editor** | Superseded in 2018; final Viewer build 2.5.322.10 (13 Dec 2018) | PDF-XChange Editor | [Version history](https://www.pdf-xchange.com/product/pdf-xchange-viewer/history) |
| **PSPDFKit → Nutrient** | Brand rename (PDFTron → Apryse is a *different* company) | Nutrient PDF Viewer / SDK | [Apryse](https://apryse.com/alternatives/nutrient) |
| **PDFTron → Apryse** | Rebrand 2023; `pdftron.com` redirects to `apryse.com` | Apryse WebViewer | [Apryse](https://apryse.com/blog/news/pdftron-rebrands-as-apryse) |
| **HelloSign → Dropbox Sign** | Dropbox acquired HelloSign Jan 2019 (~$230M, its largest acquisition); rebranded **Oct 2022**; the HelloSign article is now a redirect | Dropbox Sign | [Dropbox Sign FAQ](https://sign.dropbox.com/dropbox-sign-rebrand-faqs) |
| **SignNow → airSlate SignNow** | Sold to PDFfiller Oct 2017 (after Barracuda 2013); "WorkFlow is now **altaFlow**" | airSlate SignNow | [Wikipedia](https://en.wikipedia.org/wiki/SignNow), [airslate.com](https://www.airslate.com/) |
| **Adobe Sign / EchoSign / eSign → Adobe Acrobat Sign** | Renamed effective **5 April 2022** | Adobe Acrobat Sign | [Adobe FAQ](https://helpx.adobe.com/sign/web/get-started/faq.html) |
| **Yousign → Youtrust** | Renamed; site banner "New Yousign becomes Youtrust" | Youtrust | [yousign.com](https://yousign.com/) |
| **Smallpdf PDF Tools → Apryse** | Smallpdf bought PDF Tools for $30M in March 2022, then **sold it to Apryse in July 2026** | Apryse PDF Tools | [Wikipedia](https://en.wikipedia.org/wiki/Smallpdf.com), [Netzwoche](https://www.netzwoche.ch/news/2026-07-15/smallpdf-verkauft-pdf-tools-an-apryse) |
| **Nitro Pro Online (free web editor)** | Retired — all legacy URLs 404; `tools.gonitro.com` unresolvable | Nitro's free conversion tools at `/complimentary-online-pdf-conversion-tools`; Nitro Sign | [gonitro.com](https://www.gonitro.com/) |
| **Soda PDF Anywhere / PDFelement online editor** | Legacy URLs 404 or interstit-redirect; reorganised into `tools.sodapdf.com` and "Free Online Tools" + Cloud | Current web tool hubs | [sodapdf.com](https://www.sodapdf.com/), [wondershare.com](https://www.wondershare.com/) |
| **Acrobat.com → Acrobat Web** | Acrobat.com discontinued when Document Cloud launched (April 2015) | Acrobat Web | [Wikipedia](https://en.wikipedia.org/wiki/Adobe_Acrobat) |
| **PlanGrid → Autodesk Build → Autodesk Forma Build** | Acquired by Autodesk for $875M (2018); no longer sold to net-new customers; merged into BIM 360 then ACC | Autodesk Forma Build | [Autodesk](https://investors.autodesk.com/news-releases/news-release-details/autodesk-completes-plangrid-acquisition) |
| **Casetext** | **Dead** — Thomson Reuters closed the $650M acquisition Aug 2023; subscriptions ended 31 Mar 2025; service ended 1 Apr 2025 | Westlaw, CourtListener, vLex | [Thomson Reuters](https://www.thomsonreuters.com/en/press-releases/2023/august/thomson-reuters-completes-acquisition-of-casetext-inc) |
| **FindLaw** | Sold to Internet Brands (announced 3 Oct 2024) | — | [Thomson Reuters IR](https://ir.thomsonreuters.com/static-files/a4ccef57-38eb-4d33-99db-334e9247999e) |
| **Kindle for PC** | **Discontinued 30 June 2026** | New Kindle app on the Microsoft Store | [Epubor](https://www.epubor.com/amazon-to-discontinue-legacy-kindle-for-pc-on-june-30-2026.html) |
| **Kindle for Mac (legacy native app)** | Discontinued October 2023 | New Mac App Store Kindle | [MobileRead](https://www.mobileread.com/forums/showthread.php?t=355976) |
| **Smallpdf legacy Mac desktop app** | "Not supported as of October 1, 2021" | New Smallpdf Mac App Store app (v1.53.83, 17 Oct 2026) | [Smallpdf](https://smallpdf.com/download/mac) |
| **Bluebeam Revu for Mac** | EOL **28 June 2023**; no native Mac Revu in any edition | Bluebeam on web / iOS / Parallels; Drawboard on Mac | [Bluebeam](https://support.bluebeam.com/bluebeam-cloud/how-to/use-bluebeam-macos.html) |
| **Bluebeam Revu 20** | No new licences after 30 Sep 2023; **End of Support 31 Jul 2026; End of Life 31 Dec 2026** (loses Studio/API access) | Revu 21, Bluebeam Max, Bluebeam Studio | [Bluebeam EOL notice](https://support.bluebeam.com/revu/resources/revu-20-eol.html) |
| **Papers 3 → ReadCube** | Papers consolidated into ReadCube on 31 July 2026; legacy ReadCube desktop support ended 31 Aug 2020 | ReadCube | [Wikipedia](https://en.wikipedia.org/wiki/Papers_(software)) |
| **Readdle PDF:Documents / PDF Editor → Documents** | Legacy App Store IDs removed | Documents - File Manager | [Wikipedia Readdle](https://en.wikipedia.org/wiki/Readdle) |
| **Kdan OfficeSuite → KDAN PDF** | OfficeSuite ID removed | KDAN PDF (id 368377690) | [iTunes Lookup](https://itunes.apple.com/lookup?id=368377690&country=us) |
| **STDU Viewer** | Discontinued; last stable 1.6.375 (27 Apr 2015) | Sumatra PDF | [Wikipedia](https://en.wikipedia.org/wiki/STDU_Viewer) |
| **GSview (Windows GUI)** | "No further development planned"; last updated 2012 | Ghostscript core; Sumatra PDF on Windows | [GhostGum](https://www.ghostgum.com.au/software/gsview.htm) |
| **Evince Windows port** | Available only v2.28–v2.32 | GNOME Papers (Linux only) | [Wikipedia](https://en.wikipedia.org/wiki/Evince) |
| **ePDFView** | "Development stopped" | Okular / qpdfview / CorePDF | [ArchWiki](https://wiki.archlinux.org/title/PDF,_PS_and_DjVu) |
| **PDF Shuffler** | 404s; superseded by PDF Arranger | PDF Arranger | [pdfarranger](https://github.com/pdfarranger/pdfarranger) |
| **Firefox "PDF Viewer" add-on** | **Discontinued** — the AMO listing is literally titled "PDF Viewer(discontinued)" | Firefox's built-in pdf.js | [Archived AMO](https://web.archive.org/web/20151205121858/https://addons.mozilla.org/en-US/firefox/addon/pdfjs/) |
| **Nextcloud PDF viewer app** | No longer distributed via the app store; bundled into Nextcloud Server releases | Server-bundled app | [Nextcloud](https://apps.nextcloud.com/apps/files_pdfviewer) |
| **Chrome "Native PDF Viewer" and "PDF Viewer by Nijoon"** | Removed from the Chrome Web Store (IDs redirect to the store home) | PDF Native Viewer by JonPizza (50 users, May 2026) | [CWS search](https://chromewebstore.google.com/search/native%20pdf%20viewer?hl=en) |
| **sweetshark.com** | Now a domain-sale landing page | — | [sweetshark.com](https://www.sweetshark.com/) |
| **ABBYY FineReader PDF for Android** | Officially discontinued; all Play IDs 404 | ABBYY desktop/OCR products | [ABBYY](https://support.abbyy.com/hc/en-us/articles/4402182910994-How-to-purchase-a-subscription-for-ABBYY-apps-on-Android-Discontinued) |
| **NOK / NOOK** | All devices retired 2018–2024 | Kobo/Kindle/KOReader | [B&N](https://help.barnesandnoble.com/hc/en-us/sections/26336578607131-Retired-NOOK-Devices) |
| **Sony Reader** | PRS line discontinued 2012–2014; Reader for PC/Mac downloads ended | Kindle/Kobo/KOReader | [Sony](https://www.sony.com/electronics/support/reader-digital-book-prs-t-series) |
| **Google's standalone "Google PDF Viewer" (Android)** | Discontinued February 2021 | Files by Google, Chrome | [Yashraj Solutions](https://www.yashrajsolutions.com/lightweight-pdf-reader-android) |

---

## Corrections: myths this research inherited and rejected

The brief behind this census carried several claims that did not survive checking. They are listed here so no reader inherits them.

| Claim | Correction | Evidence |
|---|---|---|
| "Google Photos can open PDFs" | **False.** Google Photos' supported formats contain no PDF. It is a PDF *producer* via the print-to-"Save as PDF" path, never a viewer. | [Google Photos Community](https://support.google.com/photos/thread/347745397/want-to-save-a-photo-as-pdf?hl=en), [FileInfo](https://fileinfo.com/software/google/photos) |
| "Android has a Quick Look equivalent" | **False.** Quick Look is iOS/macOS. Android ships no OS PDF renderer: DocumentsUI delegates to a configurable "trusted quick viewer" package, and every "system" PDF experience is a vendor app (Google Drive, Files by Google, Chrome, Samsung Browser/My Files). | [Android Developers](https://developer.android.com/develop/ui/views/layout/pdf/pdf-viewer), [AOSP DocumentsUI](https://source.android.com/docs/core/ota/modular-system/documentsui), [Adobe](https://www.adobe.com/acrobat/hub/how-to-read-pdfs-on-android.html) |
| "Bluebeam was acquired by Bentley" | **False.** Bluebeam remains part of the **Nemetschek Group** (acquired October 2014 for $100M). Bentley is a *partner* via the Bluebeam Studio integration inside ProjectWise (announced 2012). | [Bluebeam newsroom](https://press.bluebeam.com/), [Wikipedia](https://en.wikipedia.org/wiki/Bluebeam_Software,_Inc.), [PR Newswire](https://www.prnewswire.com/news-releases/bluebeam-software-debuts-new-integration-into-bentley-projectwise--for-real-time-collaboration-151508385.html) |
| "Bluebeam Revu is the current product" | **Outdated.** Revu 21 is current (subscription-led); the flagship is **Bluebeam Max**; Revu 20 is EOL 31 Dec 2026. Revu 2019 and older died 28 June 2023. | [Bluebeam Revu 20 EOL](https://support.bluebeam.com/revu/resources/revu-20-eol.html), [Nemetschek](https://www.nemetschek.com/en/news-media/ngroup-brings-ai-to-aec-with-max-releases) |
| "Acrobat Enterprise is an edition" | **False.** The current line is Reader / Standard / Pro / Studio; "enterprise" is a *deployment and licensing* tier (term licence, VIP), not a product SKU. | [Wikipedia](https://en.wikipedia.org/wiki/Adobe_Acrobat) |
| "PDFTron and PSPDFKit are the same thing" | **False.** PDFTron → **Apryse** (2023); PSPDFKit → **Nutrient**. Two different companies, both of which ship viewers (Apryse WebViewer, Nutrient PDF Viewer). | [Apryse rebrand](https://apryse.com/blog/news/pdftron-rebrands-as-apryse), [Apryse vs Nutrient](https://apryse.com/alternatives/nutrient) |
| "Kobo supports PDFs via 'reGenesis'" | **Unverified.** No Kobo primary source names any such feature; the only match is an unrelated Google Play developer account. The documented third-party Kobo PDF replacement is **KOReader**. | [Google Play developer page](https://play.google.com/store/apps/developer?id=reGenesis%2BAg), [KOReader](https://github.com/koreader/koreader) |
| "Xpdf is abandoned" | **False.** Xpdf **4.06 was released 14 November 2025** and is actively maintained (legacy in lineage only). | [xpdfreader.com](https://www.xpdfreader.com/download.html), [Glyph & Cog news](https://www.glyphandcog.com/news.html) |
| "FastStone Reader is a standalone PDF reader" | **False on both counts.** There was no standalone FastStone Reader; PDF support was **added to FastStone Image Viewer** (v8.4, 29 May 2026). The old product page 404s. | [FastStone](https://www.faststone.org/), [softerviews](https://www.softerviews.org/FastStoneViewer.html) |
| "PdfCraft is a Chinese project" | **False.** PdfCraft is by **ArtCraft** (getartcraft.com), Apache-2.0, pure Rust, 20,231★ — no Chinese-language signal. | [GitHub API](https://api.github.com/repos/storytold/pdfcraft), [getartcraft.com](https://getartcraft.com) |
| "ONLYOFFICE is a Chinese product" | **False.** It is developed by **Ascensio System SIA (Latvia)**, formerly TeamLab, AGPL-3.0, with a Singapore holding company established 2023. | [Wikipedia](https://en.wikipedia.org/wiki/ONLYOFFICE) |
| "Summus Document Processor predated Acrobat (1991/92)" | **Unverified.** Wikipedia has no article on it; full-text search for the exact phrase returns **0 hits**; only unrelated Summus Corporation (DEC storage) material surfaced. | [Wikipedia search](https://en.wikipedia.org/wiki/Special:Search) |
| "CoolReader reads PDFs" | **False for CoolReader 3.** There is no PDF module in the upstream source tree and Debian's package description omits PDF; only the successor `crqt-ng` is on Flathub. Older 2.x had a PDF plugin, unverified. | [Debian control file](https://sources.debian.org/data/main/c/coolreader/3.2.59+git20260725+ds-4/debian/control), [GitHub](https://github.com/buggins/coolreader) |
| "Kobo's Android app opens PDFs" | **False.** The Kobo Books app on iOS lists PDF; the **Android app does not** — "PDF files cannot be imported". | [Kobo Help](https://help.kobo.com/hc/en-us/articles/360017763713-File-formats-your-Kobo-eReader-and-Kobo-Books-app-support) |
| "Every Adobe mobile Reader opened PDFs natively" | **False for Palm OS.** The Palm build needed a Windows-side converter/transfer client; every other Adobe mobile version read PDFs directly. | [MobileRead wiki](https://wiki.mobileread.com/wiki/Adobe_Reader), [TUCOWS archive](https://archive.org/details/tucows_173536_Adobe_Reader) |
| "You can write on any PDF on a Kindle" | **False.** "Handwriting isn't supported in PDF documents loaded via USB-C or previously sent to your library before 11/11/2022." | [Amazon notes table](https://www.amazon.com/gp/help/customer/display.html?nodeId=TNtSm13k3txFI4EvDV) |
| "Google Docs is a PDF viewer" | **Misleading.** It "views PDF documents as **PNG images** in the browser" — server-side rasterisation, not a vector renderer. | [List of PDF software](https://en.wikipedia.org/wiki/List_of_PDF_software) |
| "Tabbles and Kami are PDF-reader browser extensions" | **False.** The Chrome Web Store search for "tabbles" returns "No search results"; "kami" returns an interactive-learning platform and a translator. | [CWS search](https://chromewebstore.google.com/search/native%20pdf%20viewer?hl=en) |
| "SHAREit / UC Browser / TeamViewer are PDF readers" | **False.** SHAREit is file transfer, UC Browser is a browser, TeamViewer is remote desktop. | [Wikipedia](https://en.wikipedia.org/wiki/UC_Browser) |
| "Wikipedia's 'Comparison of PDF software' is a usable census" | **False for modern platforms.** Its Mobile section lists only nine apps with Android support, and its Web-based section still lists A.nnotate and Docstoc as active. "Comparison of PDF software" is a redirect to "List of PDF software". | [Wikipedia](https://en.wikipedia.org/wiki/List_of_PDF_software) |

---

## Gaps and what could not be verified

This census is bounded by access, not by effort. The following were attempted and failed, or remain unresolved, and any claim about them should be treated as open.

**Non-scrapable Chinese OEM app stores (the largest structural gap).** Huawei AppGallery's search endpoints return `{"message":"Not Found"}` and the site is a 3 KB JS shell with no server-rendered data; Xiaomi's store returns an identical 85,680-byte payload for every keyword with **zero occurrences of "PDF"**; 360 手机助手 returns a 3,240-byte SPA; OPPO, vivo and 豌豆荚 are anti-bot-gated or timed out; Baidu 手机助手 is a Vue SPA whose state contains no PDF reader list. The Huawei- and Xiaomi-specific PDF reader lists are therefore **unverified** ([AppGallery attempt](https://appgallery.huawei.com/search/PDF), [Xiaomi attempt](https://app.mi.com/search?keywords=PDF)). The researcher judged MyApp to be the more useful source and believed the OEM-specific delta is likely small — **but that belief is unverified**.

**~60 embedded apps with no verifiable source.** A single embedded-viewer pass produced a non-confirmation list of roughly sixty products: Zoho Mail, Superhuman, eM Client, Foxmail, K-9 Mail, Bluemail, Edison Mail, Yahoo Mail, Hey, Canary Mail, Spark, Samsung Email, Windows Mail (new), Outlook for Mac/iOS/Android/Web, Gmail's first-party behaviour, Google Chat, Mattermost, Webex, WeChat, LINE, Viber, Telegram Desktop, Miro, Whimsical, Confluence, Jira, Linear, Asana, Trello, Basecamp, Google Keep, OneNote, Evernote, Google Docs/Sheets/Slides, OneDrive/SharePoint modern web app, iCloud Drive, Nextcloud desktop client, pCloud, MEGA, Seafile, Egnyte, Autodesk apps, Fusion 360, Bluebeam Studio, Bentley ProjectWise, Procore, Fieldwire, Raken, CoConstruct, Gemini, Microsoft Copilot, Perplexity, NotebookLM, Humata, ChatPDF, PDF.ai, Sider, Merlin, Monica, MaxAI, Readwise Reader, and others. **Figma PDF import is explicitly unverified** — the help URL redirected to an unrelated article.

**Unverified product claims carried in the brief or repeated widely.** Aspose as a viewer component; ActivePDF; Soda PDF as an enterprise SKU; "Nitro PDF Business" as a named product; Nitro Sign's prior name (reportedly "SignRequest"); Foxit Sign as a separate product name; Autotask, Wolters Kluwer, Thomson Reuters UpToDate; "Nuoga", Papyrus Reader, Snowflake, Amberdoc Reader, eDocServer, Mercury, Arconik, Spyder PDF viewer, ScanSoft/PDFCreator Reader, Power PDF, Swift Viewer, Fast PDF, Easy PDF, NiceReader, Aloha PDF, Bolide PDF, Total Viewer, Ricanet, PDFStudio, DocuWorks/PDF Converter, Turbo PDF, Glide; MacVue PDF, Glassbook Reader, CAMT; DocuMaster, aDoc; PalmReader; Mobatek "PDF Viewer", ReGo; BREW apps; GEOS/GeoWorks, Tandy, Sinclair, Handspring Visor, Apple Newton; Sony Data Discman, Everybook Reader, eBook Wise; whether REB 1100/1200 rendered PDF at all; Opera Mini/Mobile as a feature-phone PDF renderer; a native Sailfish OS PDF app; a dedicated Nokia N900 PDF app.

**Product-status uncertainties that change a row's verdict.** Okular's macOS build (historically experimental, download page unreachable); Qiqqa's macOS support (Wikipedia lists it, the vendor ships Windows only); whether Glyph & Cog still ships macOS binaries in Xpdf 4.06; an official Apache PDFBox macOS build; Skim's activity after the January 2025 release and its macOS 26/27 compatibility; whether Smallpdf's new Mac app is native or an iPad app on Apple silicon; the current status of **PDFpen 6 for iOS** (delisted per API, still indexed live in IL/TR); whether Adobe's **Acrobat Studio** has separate macOS or enterprise-deployment behaviour; whether **Bluebeam Max** has distinct enterprise deployment behaviour; whether Nitro still offers any read-only web viewer.

**Pricing and licensing gaps.** Adobe's own Acrobat Web pricing (all Adobe pricing/help pages returned 403); Foxit's Mac editor price and exact iOS subscription tiers; Master PDF Editor, Soda PDF Pro/Team, ONLYOFFICE desktop commercial terms, WPS subscription tiers, Zoho Office desktop purchase price, Drawboard Windows-Store-vs-direct parity; Smallpdf's Pro/Team price points (client-side rendered); Nitro Sign pricing; UPDF's web product (DNS failure); the Foxit web editor (`app.foxit.com` failed DNS); Nitro's legacy web editor is confirmed 404; the licences of SPDF Reader, Xelitan PDF Reader, PDFDocu, PDF Candy and WinZip PDF Pro; whether **PDFgear is FOSS** (Wikipedia says proprietary; EULA unread); Stirling PDF's licence badge (not visible in the README as fetched).

**Store- and market-data gaps.** No Appfigures / Sensor Tower / data.ai / QuestMobile / iiMedia / Statista data was reachable, so **no download counts beyond Play's coarse bands, no revenue figures and no market-share data** exist in these notes. Rating counts are the only cross-storefront comparable metric, and they skew toward long-tenured apps. **No Chinese Android install numbers** (MyApp exposes none). AlternativeTo and Softpedia were inaccessible (Cloudflare 403), so the Windows long tail could not be cross-checked against their filtered lists. The Edge Add-ons catalogue could not be parsed. F-Droid's category URLs returned 404/403, so the FOSS list was assembled from individual package pages plus the offa/android-foss index. **Android and iOS data for Japan and Korea were not collected** (no Play JP/KR or App Store JP/KR Android sweeps). No Korean "PDF 편집기" long tail beyond the top ~50 of ~180 results.

**Web and platform specifics not resolved.** OneDrive/SharePoint and Box preview documentation could not be loaded; Notion's PDF handling (a help URL 404'd, though a PDF embed block is documented by third parties); Yandex Docs (404 at both URLs); Zoho Docs (403/404); FlipHTML5 content (Cloudflare JS challenge); FindThatPDF (self-signed TLS); WKPDFView on iOS (Apple's docs page is JS-gated); the Android WebView PDF plugin history; Safari version floors and the "Safari uses PDFKit" claim (from a vendor blog, not Apple); the **Edge add-ons catalogue**; Chrome extension removal dates and reasons for "Native PDF Viewer" and "PDF Viewer by Nijoon"; Edge-specific policy on accepting Chrome extensions; whether Chrome/Edge expose the PDF tag tree to assistive technology; Apple's own documentation of the VoiceOver tagged-PDF limitation (one consultancy asserts it, dated June 2023).

**Domain-specific absences worth naming.** No Android analogue of desktop apps like Utopia Documents or Qiqqa was found — no medical or legal-specialist Android PDF viewer was verified as a distinct primary product. No scripture-reading PDF app could be confirmed on iOS (Logos/YouVersion lookups failed). No dedicated "PDF/A reader" app surfaced anywhere. No standalone "Foxit PDF Reader" iOS app is confirmed to exist, and no independent "Foxit PDF Editor" macOS app was found in this pass.

---

## How to choose, in one page

The census is only useful if it ends in a decision. The table below maps situations to the product the evidence actually supports.

| Situation | Best-supported choice | Why | Avoid |
|---|---|---|---|
| Read PDFs occasionally on Windows, no subscription wanted | **Sumatra PDF** or **Adobe Acrobat Reader** | Sumatra is the only actively maintained, open-source, Windows-native general reader; Reader is the comparison baseline | Full editors (PDF-XChange Editor's free tier watermarks output) |
| Free and fast on macOS | **Preview** | Zero cost, zero install, OS-lifetime support, AutoFill + markup; macOS 26/27 keep extending it | Anything requiring a subscription for basic reading |
| Fast, keyboard-driven reading on Linux | **Zathura** (Poppler or MuPDF plugin), **Sioyek** for papers, **Okular** for everything else | Okular is the only Linux viewer with forms, annotations and digital signatures; Sioyek's Smart Jump handles citations | qpdfview (low-velocity), ePDFView (stopped) |
| Annotating PDFs for work or study | **Drawboard PDF** (cross-platform), **PDFgear** (free), **Highlights** (research on Apple), **Xournal++** (Linux handwriting) | Drawboard has the best stylus ink and measurement; PDFgear is free with no account; Highlights does citation lookup | Splashy "AI" editors whose free tier watermarks output |
| Signing contracts | **DocuSign / Adobe Acrobat Sign / Dropbox Sign** (web); **DocuSeal** or **Documenso** if self-hosting | All embed a real viewer for the signing ceremony; open-source options are viable for enterprise | Building signing in-house on a general viewer |
| Filling forms and returning PDFs | **Adobe Acrobat Reader** (free tier), **pdfFiller**, **Foxit** | Reader's free tier does fill and sign; Adobe Fill & Sign is retired | Nothing — but note PDF24 on iOS is a PWA and requires network |
| Long PDFs, book-like, on phone | **ReadEra** (Android, 4.9★, 50M+), **Kindle** (iOS/Android), **Apple Books** | E-book ergonomics beat document apps for continuous reading | Document-oriented editors with page-scrub only |
| Reading on an e-ink device | **KOReader** if you want reflow/OCR; **Send to Kindle** if you want handwriting on a Kindle | KFX conversion is the only reflow path; KOReader writes annotations into the PDF | Sideloaded PDFs on Kindle Scribe if you need handwriting |
| Working with PDF inside chat or mail | **WhatsApp** now embeds Acrobat; **Thunderbird** uses pdf.js; **Outlook (classic)** previews inline | PDF viewing in chat is now a platform feature, not an app decision | New Outlook for Windows, which is locked to its built-in viewer |
| Accessibility (tagged PDFs, screen reader) | **Acrobat Reader/Pro + JAWS or NVDA on Windows** | The only stack that preserves document structure; browsers and VoiceOver lose it | Any browser-based "accessible PDF" workflow |
| Reviewing a CAD drawing delivered as PDF | **DraftSight** (imports PDF geometry into DWG), **eDrawings Viewer** (free), **Autodesk Viewers** | These consume PDF as a source format, not just a page image | General readers, which will not show layers |
| Chinese-language documents, or China-region services | **WPS Office** (the actual default in China), **Foxit China** for PDF-first, or **Foxit PDF Editor** on Android | WPS dominates by an order of magnitude in China; WPS's PDF-only China SKU exists nowhere else | Assuming a US App Store listing reflects Chinese availability — Foxit, WPS and PDFelement each have disjoint storefront listings |
| Privacy-first, no telemetry, no account | **No Bloat PDF** (Windows/macOS), **MJ PDF** or **MuPDF mini** (Android), **Skim** (macOS), **PDFgear** | All confirmed ad-free and account-free; the FOSS Android set is small (10K–100K installs) but maintained | Ad-supported clones at 100M+ installs |
| Just need to read one PDF, no install | **Browser built-in** — Chrome/Edge (PDFium), Firefox (pdf.js), Safari (PDFKit) | Every modern browser renders PDFs natively; the plug-in era is over | Nitro Pro Online and similar dead web editors |

---

## Conclusion

The question "what is the finite census of PDF readers and viewers" has a precise answer once it is asked properly. The **finite** part is the engine layer — roughly a dozen rendering codebases that explain why the same dozen app names appear on every platform — and the **platform layer**, where a few hundred named, verifiable products can be enumerated per store with confidence tiers attached. The **infinite** part is the tail: hundreds of App Store titles, ad-clone swarms on Google Play that rotate package names to defeat enumeration, a Chinese reskin farm where one binary appears under forty names, and roughly sixty apps whose embedded PDF behaviour nobody has confirmed. Any census claiming to be complete is either scoped to a single store and a single week, or it is counting the same binary multiple times.

Two implications follow. First, **the useful unit of comparison is the product family, not the listing** — WPS Office, Foxit PDF Editor and PDFelement each ship two storefront-disjoint iOS listings and a China-only PDF-only SKU, so a name-keyed census double-counts them while a bundle-ID-keyed census wrongly assumes global availability. Second, **the interesting differences are not "which app renders text fastest" but "what does this product do that its category does not"**: Preview's AutoFill and macOS 27's continued investment, Okular's digital signatures, MuPDF's `mutool sign`, the Kindle's conversion-versus-sideload split, WhatsApp's Adobe embed, and the fact that Acrobat plus a screen reader on Windows remains the only way to read a tagged PDF with its structure intact. The rest is a very long tail of the same handful of engines wearing different names.
