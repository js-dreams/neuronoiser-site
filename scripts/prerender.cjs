#!/usr/bin/env node
// Snapshot of the home page into dist/index.html (01.12.2026, SEO). The page's
// text (album, tracks, streaming links, bio) otherwise exists only after the
// app runs, so search engines that don't run JavaScript, and link previews,
// saw an empty page. This renders "/" once in headless Chromium after the
// build and writes the result into #root; the app replaces it as it boots
// (createRoot, no hydration), and since every animated section is captured in
// its starting state (window.__PRERENDER__, see AnimatedSection), the first
// paint does not change. The site has one real address, "/" (HashRouter).
//
// Needs Playwright (NODE_PATH). Without it the build is left as it was and a
// warning is printed, so a build on a machine without it still works.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.warn('prerender: playwright not found (set NODE_PATH); dist/index.html left as built');
  process.exit(0);
}

const DIST = path.resolve(process.env.PRERENDER_DIST || path.join(__dirname, '../dist'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };

async function main() {
  const indexFile = path.join(DIST, 'index.html');
  const shell = fs.readFileSync(indexFile, 'utf8');
  if (!shell.includes('<div id="root"></div>')) {
    console.warn('prerender: no empty #root in dist/index.html (already prerendered?); left as it is');
    return;
  }
  const server = http.createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://x');
    const file = path.join(DIST, decodeURIComponent(pathname));
    const ok = file.startsWith(DIST) && fs.existsSync(file) && fs.statSync(file).isFile();
    if (!ok) { res.writeHead(pathname === '/' ? 200 : 404, { 'Content-Type': 'text/html' }); res.end(pathname === '/' ? shell : ''); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => { window.__PRERENDER__ = true; });
    page.on('pageerror', (error) => { throw error; });
    // Audio is not needed for the text; skip downloading it.
    await page.route(/\.(mp3|wav|ogg|m4a)(\?|$)/, (route) => route.abort());
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const html = await page.evaluate(() => document.getElementById('root').innerHTML);
    if (!html || html.length < 200) throw new Error(`rendered #root is suspiciously small (${html.length} chars)`);
    fs.writeFileSync(indexFile, shell.replace('<div id="root"></div>', `<div id="root">${html}</div>`));
    console.log(`prerender: dist/index.html now carries the rendered page (${(html.length / 1024).toFixed(1)} kB of HTML)`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((error) => { console.error('prerender failed:', error.message); process.exit(1); });
