'use strict';
// PDF Coroner's Table, Electron main process.
//
// The sibling ODT Coroner's Table runs with no network at all. This app does
// the same: a PDF authoring tool that talks to the filesystem is a tool that
// should not also talk to the internet.
//
// Offline guarantees, enforced here rather than trusted to the page:
//   * The page is served from app://bundle/ by a protocol handler. Nothing is
//     loaded over file:// or http(s).
//   * Every request that is not app:// (or a blob:/data: URL created by the
//     page) is cancelled and logged.
//   * No permissions (camera, geolocation, notifications, ...) are ever granted.
//   * Navigation, new windows and <webview> are refused.
//   * Downloads go through a native save dialog; nothing is written silently.
//   * Chromium's background network features are switched off.
//   * Anything that slips past webRequest (browser-process fetches such as
//     spellcheck dictionaries) is routed into a dead proxy, and host
//     resolution is disabled.

const { app, BrowserWindow, protocol, session, Menu, dialog, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const os = require('node:os');

const APP_DIR = path.join(__dirname, 'app');
const SCHEME = 'app';
const HOST = 'bundle';
const ENTRY = `${SCHEME}://${HOST}/pdf-coroners-table.dc.html`;
const SMOKE = process.env.PDF_SMOKE === '1';
// System-Electron installs run as `electron /usr/lib/pdf-coroners-table`, where
// app.isPackaged is false (it only checks the executable name). Treat anything
// installed under /usr/lib as a release build.
const DEV = !app.isPackaged && !__dirname.startsWith('/usr/lib/');
const blocked = [];

if (SMOKE) app.setPath('userData', fsSync.mkdtempSync(path.join(os.tmpdir(), 'pdf-smoke-')));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
};

// Applied to every app:// response. 'unsafe-eval' is required by the in-page
// Babel transform and by the dc runtime's script evaluation.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

protocol.registerSchemesAsPrivileged([{
  scheme: SCHEME,
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true },
}]);

// Chromium background traffic is not wanted in a forensic tool.
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-domain-reliability');
app.commandLine.appendSwitch('no-pings');

// Network-layer backstop. An explicit --proxy-server (a capture proxy, say)
// wins; otherwise everything goes to the discard port.
if (!app.commandLine.hasSwitch('proxy-server')) {
  app.commandLine.appendSwitch('proxy-server', 'http://127.0.0.1:9');
}
app.commandLine.appendSwitch('proxy-bypass-list', '<-loopback>');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');

function forbidden() {
  return new Response('forbidden', { status: 403, headers: { 'content-type': 'text/plain' } });
}

function registerAppProtocol() {
  protocol.handle(SCHEME, async (request) => {
    const url = new URL(request.url);
    if (url.host !== HOST) return new Response('not found', { status: 404 });
    let rel;
    try { rel = decodeURIComponent(url.pathname); } catch { return forbidden(); }
    if (rel === '' || rel === '/') rel = '/pdf-coroners-table.dc.html';
    const abs = path.normalize(path.join(APP_DIR, rel));
    if (!abs.startsWith(APP_DIR + path.sep)) return forbidden();
    try {
      const body = await fs.readFile(abs);
      return new Response(body, {
        headers: {
          'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
          'content-security-policy': CSP,
          'x-content-type-options': 'nosniff',
          'cache-control': 'no-store',
        },
      });
    } catch {
      return new Response('not found', { status: 404 });
    }
  });
}

function lockDownSession(ses) {
  ses.setSpellCheckerEnabled(false);
  ses.webRequest.onBeforeRequest((details, callback) => {
    const u = details.url;
    const ok = u.startsWith(`${SCHEME}://${HOST}/`) || u.startsWith('blob:') || u.startsWith('data:') ||
      u.startsWith('devtools://');
    if (!ok) blocked.push(u);
    callback({ cancel: !ok });
  });

  ses.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  ses.setPermissionCheckHandler(() => false);
}

let win = null;

// The window size can be forced for a verification screenshot: a headless
// Ozone backend otherwise clamps the window to the virtual display's size,
// which makes the graph unreadable in the capture. An offscreen window is not
// bound by the display at all, so it can be any size.
const WIN_W = Number(process.env.PDF_WINDOW_W) || 1440;
const WIN_H = Number(process.env.PDF_WINDOW_H) || 900;
const OFFSCREEN = process.env.PDF_OFFSCREEN === '1';

function createWindow() {
  win = new BrowserWindow({
    width: WIN_W,
    height: WIN_H,
    show: !OFFSCREEN,
    minWidth: OFFSCREEN ? 200 : 900,
    minHeight: OFFSCREEN ? 200 : 620,
    backgroundColor: '#0e0f11',
    title: "PDF Coroner's Table",
    icon: path.join(__dirname, 'packaging', 'pdf-coroners-table.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false,
      devTools: DEV,
      ...(OFFSCREEN ? { offscreen: true } : {}),
    },
  });

  win.loadURL(ENTRY);
  if (OFFSCREEN) {
    // Offscreen windows ignore the initial size unless it is set again.
    win.setSize(WIN_W, WIN_H);
    win.setContentSize(WIN_W, WIN_H);
  }

  // The page may not navigate away, open windows or embed webviews.
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(`${SCHEME}://${HOST}/`)) e.preventDefault();
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-attach-webview', (e) => e.preventDefault());

  if (SMOKE) {
    win.webContents.once('did-finish-load', async () => {
      const report = await runSmoke(win);
      console.log('SMOKE ' + JSON.stringify(report));
      app.exit(report.ok ? 0 : 1);
    });
  }

  return win;
}

/**
 * The smoke test. It checks four things:
 *   1. the engine booted and the fonts loaded;
 *   2. the page can author a PDF end to end;
 *   3. the page cannot reach the network;
 *   4. the session cannot reach the network either (the page's CSP cannot
 *      stop a main-process request, so the filter must).
 */
async function runSmoke(win) {
  const wc = win.webContents;
  const deadline = Date.now() + 30000;
  let engineReady = false;
  let fontsLoaded = 0;
  let faceReport = null;

  while (Date.now() < deadline) {
    try {
      const state = await wc.executeJavaScript(`({
        text: document.body ? document.body.innerText : '',
        fonts: [...document.fonts].filter(f => f.status === 'loaded').length,
        faces: [...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.status),
      })`);
      fontsLoaded = state.fonts;
      faceReport = { faces: state.faces };
      if (/engine ready/.test(state.text)) { engineReady = true; break; }
    } catch { /* page still booting */ }
    await new Promise(r => setTimeout(r, 250));
  }

  // 1. Author a document through the page's own code path — the same button
  //    a person would press — and look for the resulting graph and findings.
  //    This exercises the engine, the reader and the checks together.
  let authored = false;
  let findingsText = '';
  if (engineReady) {
    try {
      // Press "Specimen B — loaded": the surface that carries every action,
      // script and attachment surface the four checks look for.
      await wc.executeJavaScript(`(() => {
        const btn = [...document.querySelectorAll('div')].find(d =>
          d.textContent.trim() === 'Specimen B — loaded');
        if (btn) { btn.click(); return 'clicked'; }
        return 'not found';
      })()`);
      const until = Date.now() + 40000;
      while (Date.now() < until) {
        const state = await wc.executeJavaScript(`({
          text: document.body ? document.body.innerText : '',
          nodes: document.querySelectorAll('[data-sc-name] div').length,
        })`);
        findingsText = state.text;
        // The findings table lists all four checks with their results.
        if (/href check/.test(findingsText) && /scripts check/.test(findingsText) &&
            /manifest check/.test(findingsText) && /objects check/.test(findingsText) &&
            !/Authoring/.test(findingsText)) {
          authored = true;
          break;
        }
        await new Promise(r => setTimeout(r, 300));
      }
    } catch (err) { faceReport = { ...faceReport, authorError: String(err) }; }
  }

  // 2. Egress probe: the page tries a real outbound request. The session
  //    filter must cancel it.
  const before = blocked.length;
  const probe = await wc.executeJavaScript(
    `fetch('https://example.com/egress-probe').then(() => 'reached', () => 'refused')`);
  const pageProbeBlocked = blocked.length > before;

  // Session-layer probe from the main process, which the page's CSP cannot
  // stop. It must still be cancelled.
  const mainBefore = blocked.length;
  const mainProbe = await session.defaultSession.fetch('https://example.com/egress-probe').then(
    () => 'reached', () => 'refused');
  const probeBlocked = blocked.length > mainBefore;

  // 3. Silent egress: requests that never pass through webRequest leave no
  //    trace in `blocked`, but a downloaded spellcheck dictionary lands in the
  //    (fresh) profile. Any file there means traffic got out.
  const dictionaries = await fs.readdir(path.join(app.getPath('userData'), 'Dictionaries')).catch(() => []);
  const silentEgress = dictionaries.length > 0;

  const result = {
    engineReady, fontsLoaded, authored, probe, pageProbeBlocked, mainProbe, probeBlocked,
    silentEgress, dictionaries, userData: app.getPath('userData'),
    blockedRequests: blocked.length, blocked: blocked.slice(0, 10), faceReport,
  };
  const ok = engineReady && fontsLoaded > 0 && authored && probeBlocked &&
    mainProbe === 'refused' && probe !== 'reached' && !silentEgress;

  if (process.env.PDF_SCREENSHOT) {
    // PDF_TAB selects which bottom-drawer tab to show in the capture.
    if (process.env.PDF_TAB) {
      await wc.executeJavaScript(`(() => {
        const want = ${JSON.stringify(process.env.PDF_TAB)};
        const tab = [...document.querySelectorAll('div')].find(d =>
          d.textContent.trim().startsWith(want) && d.children.length <= 2 &&
          d.closest('[data-tabstrip]'));
        if (tab) tab.click();
      })()`);
      await new Promise(r => setTimeout(r, 600));
    }
    await new Promise(r => setTimeout(r, 900));
    const img = await wc.capturePage();
    await fs.writeFile(process.env.PDF_SCREENSHOT, img.toPNG());
  }
  return { ok, ...result };
}

/* ------------------------------------------------------------- the menu */

function buildMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        { label: 'Open .pdf…', accelerator: 'CmdOrCtrl+O', click: () => win && win.webContents.send('menu', 'open') },
        { label: 'Author document', accelerator: 'CmdOrCtrl+R', click: () => win && win.webContents.send('menu', 'author') },
        { type: 'separator' },
        { label: 'Save As…', accelerator: 'CmdOrCtrl+S', click: () => win && win.webContents.send('menu', 'save') },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Keyboard shortcuts', accelerator: 'CmdOrCtrl+/', click: () => win && win.webContents.send('menu', 'help') },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

/* ------------------------------------------------------------ lifecycle */

// A native save dialog for the page's download request.
ipcMain.handle('pdf:save', async (_e, { name, bytes }) => {
  if (!win) return { ok: false, reason: 'no window' };
  const res = await dialog.showSaveDialog(win, {
    title: 'Save PDF',
    defaultPath: path.join(app.getPath('documents'), name || 'coroners-table.pdf'),
    filters: [{ name: 'PDF document', extensions: ['pdf'] }],
  });
  if (res.canceled || !res.filePath) return { ok: false, reason: 'cancelled' };
  await fs.writeFile(res.filePath, Buffer.from(bytes));
  return { ok: true, path: res.filePath };
});

app.whenReady().then(() => {
  registerAppProtocol();
  lockDownSession(session.defaultSession);
  buildMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
