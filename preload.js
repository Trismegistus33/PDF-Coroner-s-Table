'use strict';
// Preload for PDF Coroner's Table.
//
// The page gets exactly one thing: a save dialog that writes bytes the page
// already holds. No filesystem, no Node, no ipcRenderer. contextIsolation is
// on and the sandbox is on, so the page cannot reach past this bridge.

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pdfDesktop', {
  /** Save a PDF through the native dialog. Returns { ok, path }. */
  save: (name, bytes) => ipcRenderer.invoke('pdf:save', { name, bytes }),

  /** Menu commands from the native menu bar. */
  onMenu: (fn) => {
    const handler = (_e, cmd) => fn(cmd);
    ipcRenderer.on('menu', handler);
    return () => ipcRenderer.removeListener('menu', handler);
  },
});
