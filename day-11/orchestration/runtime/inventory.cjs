'use strict';
const fs = require('node:fs');
const path = require('node:path');
const candidates = {
  chromium: [path.join(process.env.PROGRAMFILES || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'), path.join(process.env['PROGRAMFILES(X86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe')],
  firefox: [path.join(process.env.PROGRAMFILES || 'C:/Program Files', 'Mozilla Firefox/firefox.exe')],
};
const caches = [path.join(process.env.LOCALAPPDATA, 'ms-playwright'), path.join(process.env.USERPROFILE, '.cache/ms-playwright')];
const packages = ['playwright', 'playwright-core', '@playwright/test'].map(name => {
  try { return {name, entry: require.resolve(name)}; } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; return {name, available: false}; }
});
console.log(JSON.stringify({at: new Date().toISOString(), node: process.version, platform: process.platform, webSocket: typeof WebSocket,
  packages, browsers: Object.fromEntries(Object.entries(candidates).map(([engine, paths]) => [engine, paths.map(file => ({file, exists: fs.existsSync(file)}))])),
  playwrightCaches: caches.map(directory => ({directory, exists: fs.existsSync(directory), entries: fs.existsSync(directory) ? fs.readdirSync(directory) : []})),
  limits: ['Only workspace/ancestor Node resolution and standard installed browser/cache paths inventoried.', 'No installs, downloads, API calls or real devices. WebKit is not bundled by Windows.']}, null, 2));
